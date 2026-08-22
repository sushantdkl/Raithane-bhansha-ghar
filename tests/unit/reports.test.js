/**
 * Reports engine — the guarantees an owner reads the numbers under.
 *
 * A fresh SQLite database is built from the shipped schema, which deliberately
 * has no `bill_corrections` table: that absence is itself one of the cases
 * under test, because it used to take the entire Sales tab down.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { buildReport, CASHIER_REPORT_TABS, ensureReportSchema, REPORT_TABS } from '../../lib/reports.js';

const dbPath = path.join(os.tmpdir(), `reports-test-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(dbPath);

test.after(() => {
  try { db.close(); } catch { /* already closed */ }
  for (const suffix of ['', '-shm', '-wal']) {
    try { fs.unlinkSync(`${dbPath}${suffix}`); } catch { /* already gone */ }
  }
});

/** Nepal is UTC+05:45, so 13:30 UTC is 19:15 the same evening in Kathmandu. */
const DINNER_UTC = '2026-03-10 13:30:00';
/** 21:10 UTC is 02:55 the *next* Nepal day — the case that used to shift a
 *  bill onto the wrong day of the week. */
const LATE_UTC = '2026-03-10 21:10:00';
const RANGE = { start: '2026-03-09', end: '2026-03-12' };

let seeded = false;
async function seed() {
  if (seeded) return;
  seeded = true;

  // The same preparation /api/admin/reports runs, so these tests exercise the
  // state a real request sees. Note that it does not create bill_corrections —
  // that table stays absent on purpose.
  await ensureReportSchema(db);

  await db.run(`INSERT INTO orders (id, order_number, table_number, order_type, status, created_at)
                VALUES (901, 'ORD-901', 'T1', 'dine_in', 'completed', ?)`, [DINNER_UTC]);
  await db.run(`INSERT INTO orders (id, order_number, table_number, order_type, status, created_at)
                VALUES (902, 'ORD-902', 'T2', 'dine_in', 'completed', ?)`, [LATE_UTC]);

  // Bill 901 is settled the simple way (bill_payments only, no allocation rows).
  await db.run(`INSERT INTO bills (id, bill_number, order_id, subtotal, tax, grand_total, status, created_at)
                VALUES (901, 'B-901', 901, 1000, 130, 1130, 'paid', ?)`, [DINNER_UTC]);
  await db.run(`INSERT INTO bill_payments (bill_id, amount, payment_method, created_at)
                VALUES (901, 700, 'cash', ?)`, [DINNER_UTC]);
  await db.run(`INSERT INTO bill_payments (bill_id, amount, payment_method, created_at)
                VALUES (901, 430, 'esewa', ?)`, [DINNER_UTC]);

  // Bill 902 goes through split allocations instead.
  await db.run(`INSERT INTO bills (id, bill_number, order_id, subtotal, tax, grand_total, status, created_at)
                VALUES (902, 'B-902', 902, 500, 65, 565, 'paid', ?)`, [LATE_UTC]);
  await db.run(`INSERT INTO bill_payment_allocations (bill_id, method, amount, settlement_status, idempotency_key, created_at)
                VALUES (902, 'cash', 265, 'received', 'test-alloc-cash', ?)`, [LATE_UTC]);
  await db.run(`INSERT INTO bill_payment_allocations (bill_id, method, amount, settlement_status, idempotency_key, created_at)
                VALUES (902, 'qr', 300, 'received', 'test-alloc-qr', ?)`, [LATE_UTC]);
}

test('every tab builds on a database that has never issued a void or refund', async () => {
  await seed();
  const missing = await db.get(
    `SELECT name FROM sqlite_master WHERE type='table' AND name='bill_corrections'`
  );
  assert.equal(missing, undefined, 'precondition: bill_corrections must not exist');

  for (const tab of REPORT_TABS) {
    const data = await buildReport(db, tab, { ...RANGE }, {});
    assert.ok(Array.isArray(data.kpis), `${tab} returned no KPIs`);
  }
});

test('sales hours and days of week are read in Nepal time, not UTC', async () => {
  await seed();
  const { charts } = await buildReport(db, 'sales', { ...RANGE }, {});

  const hours = charts.byHour.filter((row) => row.value > 0).map((row) => row.label);
  // 13:30 UTC -> 19:00 NPT, 21:10 UTC -> 02:00 NPT. Reading the raw UTC clock
  // would have produced 13:00 and 21:00 instead.
  assert.deepEqual(hours.sort(), ['02:00', '19:00']);

  const days = charts.byDay.filter((row) => row.value > 0).map((row) => row.label);
  // 10 March 2026 is a Tuesday; the late bill lands after midnight, on Wednesday.
  assert.deepEqual(days.sort(), ['Tue', 'Wed']);
});

test('cash plus digital received accounts for the whole billed total', async () => {
  await seed();
  const { kpis } = await buildReport(db, 'sales', { ...RANGE }, {});
  const value = (key) => kpis.find((k) => k.key === key)?.value ?? 0;

  // Both settlement paths counted: bill_payments for 901, allocations for 902.
  assert.equal(value('cash_received'), 965); // 700 + 265
  assert.equal(value('digital_received'), 730); // 430 eSewa + 300 QR
  assert.equal(value('cash_received') + value('digital_received') + value('credit_sales'), value('billed'));
});

test('received totals agree with the payment breakdown shown beside them', async () => {
  await seed();
  const { kpis, charts } = await buildReport(db, 'sales', { ...RANGE }, {});
  const value = (key) => kpis.find((k) => k.key === key)?.value ?? 0;
  const breakdown = charts.byPayment.reduce((sum, row) => sum + row.value, 0);

  assert.equal(value('cash_received') + value('digital_received'), breakdown);
});

test('a business-day filter scopes the expense KPI and the expense ledger alike', async () => {
  await seed();
  await db.run(`INSERT INTO expenses (description, category, amount, purchase_date, business_day_id)
                VALUES ('Gas cylinder', 'utilities', 400, '2026-03-10', 77)`);
  await db.run(`INSERT INTO expenses (description, category, amount, purchase_date, business_day_id)
                VALUES ('Vegetables', 'ingredients', 250, '2026-03-11', 78)`);

  const scoped = await buildReport(db, 'finance', { ...RANGE }, { businessDayId: 77 });
  const total = scoped.kpis.find((k) => k.key === 'expenses').value;
  const ledger = scoped.tables.find((t) => t.id === 'ledger');
  const ledgerSum = ledger.rows.reduce((sum, row) => sum + row.amount, 0);

  assert.equal(total, 400, 'only the selected business day should be totalled');
  assert.equal(ledgerSum, total, 'the ledger under the KPI must list exactly what the KPI counted');
});

test('the cashier tab list is a real subset of the report tabs, and withholds the owner-only ones', () => {
  // A tab renamed in BUILDERS but not here would silently drop off the
  // cashier's page; one added here by mistake would hand over the books.
  for (const tab of CASHIER_REPORT_TABS) {
    assert.ok(REPORT_TABS.includes(tab), `${tab} is not a real report tab`);
  }
  for (const withheld of ['finance', 'employees', 'customers', 'suppliers', 'inventory']) {
    assert.ok(!CASHIER_REPORT_TABS.includes(withheld), `${withheld} must stay admin-only`);
  }
  assert.ok(CASHIER_REPORT_TABS.includes('sales'), 'a cashier must be able to see sales');
});
