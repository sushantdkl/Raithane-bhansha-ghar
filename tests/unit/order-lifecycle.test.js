/**
 * Order lifecycle invariants.
 *
 * pending → preparing → ready → dining → awaiting_payment → completed
 *
 * Every channel (waiter, POS, QR) drives the same status field, so these rules
 * are what stop one channel from doing something the others forbid — adding an
 * item to a bill that is already being paid, or a table staying locked after
 * the order closed.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ORDER_STATUS,
  TABLE_STATUS,
  tableStatusFromOrder,
  normalizeOrderStatus,
  isOpenOrder,
  canAddItems,
  canRequestPayment,
  canCashierBill,
} from '../../lib/restaurant-status.js';

const OPEN = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY,
  ORDER_STATUS.DINING,
  ORDER_STATUS.SERVED,
  ORDER_STATUS.AWAITING_PAYMENT,
];
const CLOSED = [ORDER_STATUS.COMPLETED, ORDER_STATUS.CANCELLED];

test('a closed order is never open', () => {
  for (const status of CLOSED) {
    assert.equal(isOpenOrder(status), false, `${status} reported as open`);
  }
  for (const status of OPEN) {
    assert.equal(isOpenOrder(status), true, `${status} reported as closed`);
  }
});

test('items cannot be added once payment has started or the order has closed', () => {
  for (const status of [...CLOSED, ORDER_STATUS.AWAITING_PAYMENT]) {
    assert.equal(canAddItems(status), false, `${status} still accepts items`);
  }
  // Everything before payment must stay appendable — QR and waiter both rely
  // on adding to a table's running order.
  for (const status of [ORDER_STATUS.PENDING, ORDER_STATUS.PREPARING, ORDER_STATUS.READY, ORDER_STATUS.DINING]) {
    assert.equal(canAddItems(status), true, `${status} refuses items`);
  }
});

test('the deprecated "served" status behaves exactly like "dining"', () => {
  assert.equal(normalizeOrderStatus(ORDER_STATUS.SERVED), ORDER_STATUS.DINING);
  assert.equal(canAddItems(ORDER_STATUS.SERVED), canAddItems(ORDER_STATUS.DINING));
  assert.equal(isOpenOrder(ORDER_STATUS.SERVED), isOpenOrder(ORDER_STATUS.DINING));
  assert.equal(tableStatusFromOrder(ORDER_STATUS.SERVED), tableStatusFromOrder(ORDER_STATUS.DINING));
});

test('a finished order always frees its table', () => {
  for (const status of CLOSED) {
    assert.equal(
      tableStatusFromOrder(status),
      TABLE_STATUS.AVAILABLE,
      `${status} left the table occupied`
    );
  }
});

test('an open order never frees its table', () => {
  for (const status of OPEN) {
    assert.notEqual(
      tableStatusFromOrder(status),
      TABLE_STATUS.AVAILABLE,
      `${status} freed a table that is still in service`
    );
  }
});

test('table status tracks the order through the whole lifecycle', () => {
  assert.equal(tableStatusFromOrder(ORDER_STATUS.PENDING), TABLE_STATUS.OCCUPIED);
  assert.equal(tableStatusFromOrder(ORDER_STATUS.PREPARING), TABLE_STATUS.COOKING);
  assert.equal(tableStatusFromOrder(ORDER_STATUS.READY), TABLE_STATUS.READY);
  assert.equal(tableStatusFromOrder(ORDER_STATUS.DINING), TABLE_STATUS.DINING);
  assert.equal(tableStatusFromOrder(ORDER_STATUS.AWAITING_PAYMENT), TABLE_STATUS.AWAITING_PAYMENT);
});

test('an unknown status falls back to occupied rather than freeing the table', () => {
  // Losing a table to a bad status is recoverable; handing an occupied table
  // to another party is not.
  assert.equal(tableStatusFromOrder('something_unexpected'), TABLE_STATUS.OCCUPIED);
  assert.equal(tableStatusFromOrder(undefined), TABLE_STATUS.OCCUPIED);
});

test('payment cannot be requested twice or on a closed order', () => {
  for (const status of [...CLOSED, ORDER_STATUS.AWAITING_PAYMENT]) {
    assert.equal(canRequestPayment(status), false, `${status} allowed a second payment request`);
  }
  assert.equal(canRequestPayment(ORDER_STATUS.DINING), true);
});

test('a cashier can bill anything from ready through awaiting payment', () => {
  for (const status of [ORDER_STATUS.READY, ORDER_STATUS.DINING, ORDER_STATUS.SERVED, ORDER_STATUS.AWAITING_PAYMENT]) {
    assert.equal(canCashierBill(status), true, `${status} could not be billed`);
  }
  for (const status of CLOSED) {
    assert.equal(canCashierBill(status), false, `${status} could still be billed`);
  }
});
