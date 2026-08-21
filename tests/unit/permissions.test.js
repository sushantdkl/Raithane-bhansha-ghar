import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { AuthService } from '../../lib/auth/auth.js';
import {
  PERMISSION_CATALOG,
  MANAGED_ROLES,
  ensurePermissionCache,
  invalidatePermissionCache,
  listRolePermissions,
  setRolePermissions,
  permissionAuditHistory,
} from '../../lib/permissions.js';
import { CASHIER_MODULES, cashierPermissionForPath } from '../../lib/cashier-access.js';
import { canPostCorrection, correctionActionPermission } from '../../lib/correction-access.js';

const dbPath = path.join(os.tmpdir(), `permissions-test-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(dbPath);
const hasPermission = AuthService.prototype.hasPermission.bind({ db });
const admin = { id: 1, full_name: 'Admin One' };

test.after(() => {
  invalidatePermissionCache();
  try { db.close(); } catch { /* already closed */ }
  for (const suffix of ['', '-shm', '-wal']) {
    try { fs.unlinkSync(`${dbPath}${suffix}`); } catch { /* already gone */ }
  }
});

test('defaults reproduce today\'s hardcoded behavior before any admin edit', async () => {
  await ensurePermissionCache(db);
  assert.equal(hasPermission('cashier', 'orders.cancel'), true);
  assert.equal(hasPermission('waiter', 'orders.cancel'), true);
  assert.equal(hasPermission('kitchen', 'orders.cancel'), false);
  assert.equal(hasPermission('waiter', 'bills.void'), false);
  assert.equal(hasPermission('cashier', 'bills.void'), true);
  assert.equal(hasPermission('admin', 'bills.void'), true); // admin always allowed
  assert.equal(hasPermission('cashier', 'purchases.view'), false);
  assert.equal(hasPermission('cashier', 'purchases.create'), false);
  assert.equal(hasPermission('cashier', 'purchases.import'), false);
  assert.equal(hasPermission('cashier', 'suppliers.manage'), false);
  assert.equal(hasPermission('cashier', 'payroll.view'), false);
  assert.equal(hasPermission('cashier', 'payroll.advances.create'), false);
  assert.equal(hasPermission('cashier', 'cashier.dashboard'), true);
  assert.equal(hasPermission('cashier', 'cashier.chart_of_accounts'), true);
  assert.equal(hasPermission('waiter', 'cashier.dashboard'), false);
});

test('cashier module catalog includes requested modules and excludes events', () => {
  const keys = new Set(CASHIER_MODULES.map((module) => module.key));
  for (const key of [
    'cashier.dashboard', 'cashier.menu_items', 'cashier.delivery_executives',
    'cashier.inventory_dashboard', 'cashier.savings', 'cashier.finance_dashboard',
    'cashier.chart_of_accounts', 'cashier.general_ledger', 'cashier.bank_reconciliation',
    'cashier.financial_reports', 'cashier.corrections',
  ]) assert.equal(keys.has(key), true, `${key} should be available`);
  assert.equal([...keys].some((key) => key.includes('event')), false);
});

test('cashier routes resolve to the correct module permission', () => {
  assert.equal(cashierPermissionForPath('/cashier'), 'cashier.order_desk');
  assert.equal(cashierPermissionForPath('/cashier/dashboard'), 'cashier.dashboard');
  assert.equal(cashierPermissionForPath('/cashier/inventory/dashboard'), 'cashier.inventory_dashboard');
  assert.equal(cashierPermissionForPath('/cashier/inventory/42'), 'cashier.inventory');
  assert.equal(cashierPermissionForPath('/cashier/delivery/orders/9'), 'cashier.delivery_executives');
  assert.equal(cashierPermissionForPath('/cashier/orders/9'), 'cashier.order_desk');
});

test('admin can revoke one cashier module without changing the others', async () => {
  await setRolePermissions(db, [{ role: 'cashier', key: 'cashier.bank', allowed: false }], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(hasPermission('cashier', 'cashier.bank'), false);
  assert.equal(hasPermission('cashier', 'cashier.bank_book'), true);
  assert.equal(hasPermission('admin', 'cashier.bank'), true);
});

test('corrections require both module access and the matching bill action permission', async () => {
  assert.equal(correctionActionPermission('refund'), 'bills.refund');
  assert.equal(correctionActionPermission('void_bill'), 'bills.void');
  assert.equal(correctionActionPermission('reverse'), null);

  await setRolePermissions(db, [
    { role: 'cashier', key: 'cashier.corrections', allowed: true },
    { role: 'cashier', key: 'bills.refund', allowed: false },
    { role: 'cashier', key: 'bills.void', allowed: false },
  ], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(canPostCorrection('cashier', 'refund', hasPermission), false);
  assert.equal(canPostCorrection('cashier', 'void_bill', hasPermission), false);
  assert.equal(canPostCorrection('cashier', 'reverse', hasPermission), true);
  assert.equal(canPostCorrection('admin', 'refund', hasPermission), true);
});

test('every curated key has a default for every managed role', async () => {
  const { catalog, roles, matrix } = await listRolePermissions(db);
  assert.deepEqual(new Set(catalog.map((c) => c.key)), new Set(PERMISSION_CATALOG.map((c) => c.key)));
  assert.deepEqual(roles, MANAGED_ROLES);
  for (const role of roles) {
    for (const { key } of catalog) {
      assert.equal(typeof matrix[role][key], 'boolean');
    }
  }
});

test('admin can grant a role a previously-blocked action, and it takes effect immediately', async () => {
  invalidatePermissionCache();
  assert.equal(hasPermission('waiter', 'bills.void'), false); // cold-cache fallback matches default

  await setRolePermissions(db, [{ role: 'waiter', key: 'bills.void', allowed: true }], admin);
  await ensurePermissionCache(db);
  assert.equal(hasPermission('waiter', 'bills.void'), true);
});

test('admin can grant purchase access to a cashier without granting destructive actions', async () => {
  await setRolePermissions(db, [
    { role: 'cashier', key: 'purchases.view', allowed: true },
    { role: 'cashier', key: 'purchases.create', allowed: true },
    { role: 'cashier', key: 'purchases.import', allowed: true },
  ], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(hasPermission('cashier', 'purchases.view'), true);
  assert.equal(hasPermission('cashier', 'purchases.create'), true);
  assert.equal(hasPermission('cashier', 'purchases.import'), true);
  assert.equal(hasPermission('cashier', 'purchases.edit'), false);
  assert.equal(hasPermission('cashier', 'purchases.void'), false);
  assert.equal(hasPermission('cashier', 'suppliers.manage'), false);
});

test('admin can revoke a role\'s default access', async () => {
  await setRolePermissions(db, [{ role: 'cashier', key: 'kots.cancel', allowed: false }], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(hasPermission('cashier', 'kots.cancel'), false);
});

test('admin can let a cashier give advances without granting salary payment control', async () => {
  await setRolePermissions(db, [
    { role: 'cashier', key: 'payroll.view', allowed: true },
    { role: 'cashier', key: 'payroll.advances.create', allowed: true },
  ], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(hasPermission('cashier', 'payroll.view'), true);
  assert.equal(hasPermission('cashier', 'payroll.advances.create'), true);
  assert.equal(PERMISSION_CATALOG.some((entry) => entry.key === 'payroll.payments.create'), false);
});

test('every permission change writes an audit row with before/after values', async () => {
  const rows = await permissionAuditHistory(db);
  const grant = rows.find((r) => r.role === 'waiter' && r.permission_key === 'bills.void');
  assert.ok(grant);
  assert.equal(grant.previous_value, 0);
  assert.equal(grant.new_value, 1);
  assert.equal(grant.actor_name, admin.full_name);

  const revoke = rows.find((r) => r.role === 'cashier' && r.permission_key === 'kots.cancel');
  assert.ok(revoke);
  assert.equal(revoke.previous_value, 1); // default was true, no row existed yet
  assert.equal(revoke.new_value, 0);
});

test('saving the same value again does not write a duplicate audit row', async () => {
  const before = (await permissionAuditHistory(db)).length;
  await setRolePermissions(db, [{ role: 'waiter', key: 'bills.void', allowed: true }], admin); // already true
  const after = (await permissionAuditHistory(db)).length;
  assert.equal(after, before);
});

test('invalid role/key updates are silently ignored, valid ones in the same batch still apply', async () => {
  await setRolePermissions(db, [
    { role: 'not_a_role', key: 'bills.void', allowed: true },
    { role: 'waiter', key: 'not_a_key', allowed: true },
    { role: 'waiter', key: 'purchases.view', allowed: true },
    { role: 'kitchen', key: 'kots.cancel', allowed: true },
  ], admin);
  invalidatePermissionCache();
  await ensurePermissionCache(db);
  assert.equal(hasPermission('kitchen', 'kots.cancel'), true);
  assert.equal(hasPermission('waiter', 'purchases.view'), false);
});

test('non-curated permission keys are unaffected by this system (static map still governs them)', async () => {
  assert.equal(hasPermission('cashier', 'business_days.open'), true);
  assert.equal(hasPermission('cashier', 'business_days.force_close'), false);
  assert.equal(hasPermission('kitchen', 'orders.view'), true); // kitchen's static 'orders.view'
});
