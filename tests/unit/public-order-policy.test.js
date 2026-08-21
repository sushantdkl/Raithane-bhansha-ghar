import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLIC_DELIVERY_MINIMUM,
  deliveryMinimumStatus,
  publicOrderingAvailabilityMessage,
} from '../../lib/public-order-policy.js';

test('delivery food subtotal must reach Rs 500', () => {
  assert.equal(PUBLIC_DELIVERY_MINIMUM, 500);
  assert.deepEqual(deliveryMinimumStatus('delivery', 420), {
    applies: true,
    minimum: 500,
    shortfall: 80,
    meetsMinimum: false,
  });
  assert.equal(deliveryMinimumStatus('delivery', 500).meetsMinimum, true);
  assert.equal(deliveryMinimumStatus('delivery', 750).meetsMinimum, true);
});

test('delivery minimum does not apply to pickup orders', () => {
  assert.deepEqual(deliveryMinimumStatus('takeaway', 100), {
    applies: false,
    minimum: 500,
    shortfall: 0,
    meetsMinimum: true,
  });
});

test('business-day internals are replaced with a customer-safe availability message', () => {
  const expected = 'Online ordering is available during restaurant hours. Please try again when we\'re open.';
  assert.equal(publicOrderingAvailabilityMessage('business_day_required'), expected);
  assert.equal(publicOrderingAvailabilityMessage('business_day_stale'), expected);
  assert.equal(publicOrderingAvailabilityMessage('store_session_required'), expected);
  assert.equal(publicOrderingAvailabilityMessage('unrelated'), null);
});
