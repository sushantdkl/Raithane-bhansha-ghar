/**
 * Staff-operational errors must never reach a customer.
 *
 * The business-day guard throws instructions written for a cashier ("continue
 * it or start the next business day"). Those reached the public checkout once
 * because the handler only sanitised 5xx and passed 4xx messages straight
 * through. These tests pin the boundary rather than the wording.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_ROUTES = [
  'app/api/public/orders/route.js',
  'app/api/public/order/[token]/route.js',
];

const STAFF_CODES = ['business_day_stale', 'business_day_required', 'store_session_required'];

// Phrases that only make sense to someone standing at the till.
const STAFF_PHRASES = [
  'business day',
  'Nepal date',
  'store session',
  'drawer',
  'journal',
];

test('public order routes translate every staff-only business-day code', () => {
  for (const rel of PUBLIC_ROUTES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const code of STAFF_CODES) {
      assert.ok(
        src.includes(code),
        `${rel} does not handle the staff-only code "${code}"`
      );
    }
    assert.match(
      src,
      /STAFF_ONLY_CODES\.has\(error\?\.code\)/,
      `${rel} does not check STAFF_ONLY_CODES before responding`
    );
  }
});

test('public order routes never echo a raw thrown message to the customer', () => {
  for (const rel of PUBLIC_ROUTES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // `error.message` in a response body is exactly how the leak happened.
    const inResponse = /NextResponse\.json\(\s*\{[^}]*error:\s*[^}]*error\.message/s.test(src);
    assert.equal(inResponse, false, `${rel} still returns a raw error.message to the customer`);
  }
});

test('customer-facing copy carries no staff vocabulary', () => {
  for (const rel of PUBLIC_ROUTES) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // Only the literals that are actually returned to the browser.
    const returned = [...src.matchAll(/error:\s*(['"`])(.+?)\1/g)].map((m) => m[2]);
    assert.ok(returned.length > 0, `${rel} returned no error strings to inspect`);
    for (const message of returned) {
      for (const phrase of STAFF_PHRASES) {
        assert.ok(
          !message.toLowerCase().includes(phrase.toLowerCase()),
          `${rel} shows staff wording "${phrase}" to a customer: "${message}"`
        );
      }
    }
  }
});
