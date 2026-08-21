import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PosDatabase } from '../../lib/db/index.js';
import { OrderRepository } from '../../lib/db/repositories/orders.js';
import { openBusinessDay } from '../../lib/business-days.js';
import { getNepaliDateString } from '../../lib/time-utils.js';

const dbPath = path.join(os.tmpdir(), `order-business-day-guard-${process.pid}-${Date.now()}.db`);
const db = new PosDatabase(dbPath);
const orderRepo = new OrderRepository();
orderRepo.db = db;
const actor = { id: 1, full_name: 'Test Admin', role: 'admin' };
const initialOrderCount = Number((await db.get('SELECT COUNT(*) AS count FROM orders'))?.count);

test.after(() => {
  try { db.close(); } catch { /* already closed */ }
  for (const suffix of ['', '-shm', '-wal']) {
    try { fs.unlinkSync(`${dbPath}${suffix}`); } catch { /* already gone */ }
  }
});

async function rejected(promise) {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}

test('caller-provided business_day_id cannot create an order while the store is closed', async () => {
  const error = await rejected(orderRepo.create({ business_day_id: 999999, items: [] }));
  assert.equal(error?.code, 'business_day_required');
  assert.equal(Number((await db.get('SELECT COUNT(*) AS count FROM orders'))?.count), initialOrderCount);
});

let businessDayId;
let orderId;

test('caller-provided business_day_id must equal the live open business day', async () => {
  const day = await openBusinessDay(
    db,
    { business_date: getNepaliDateString(), opening_cash: 0, opening_note: 'Guard test' },
    actor
  );
  businessDayId = day.id;

  const error = await rejected(orderRepo.create({ business_day_id: businessDayId + 1000, items: [] }));
  assert.equal(error?.code, 'business_day_mismatch');
  assert.equal(Number((await db.get('SELECT COUNT(*) AS count FROM orders'))?.count), initialOrderCount);

  const created = await orderRepo.create({ items: [] });
  orderId = created.order_id;
  const order = await db.get('SELECT business_day_id FROM orders WHERE id = ?', [orderId]);
  assert.equal(Number(order.business_day_id), Number(businessDayId));
});

test('order items and stock-related order writes are blocked after the store session closes', async () => {
  await db.run(
    "UPDATE business_day_sessions SET status = 'closed', closed_at = CURRENT_TIMESTAMP WHERE business_day_id = ? AND status = 'open'",
    [businessDayId]
  );

  const error = await rejected(orderRepo.addItems(orderId, [
    { item_name: 'Guard test tea', price: 100, quantity: 1 },
  ]));
  assert.equal(error?.code, 'store_session_required');
  assert.equal(
    Number((await db.get('SELECT COUNT(*) AS count FROM order_items WHERE order_id = ?', [orderId]))?.count),
    0
  );
});
