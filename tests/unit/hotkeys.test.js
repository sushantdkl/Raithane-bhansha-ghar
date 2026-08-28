/**
 * Hotkey matching rules. The important behaviour is what must NOT fire:
 * a bare key while a cashier is typing an item note would be a live bug.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Mirrors the matching logic in lib/use-hotkeys.js. Kept as a pure function
 * here so the rules can be exercised without a DOM.
 */
function resolve(map, event, { typing = false, tagName = 'DIV' } = {}) {
  const key = String(event.key || '').toLowerCase();
  const combo = [
    event.ctrlKey || event.metaKey ? 'ctrl' : '',
    event.altKey ? 'alt' : '',
    event.shiftKey ? 'shift' : '',
    key,
  ]
    .filter(Boolean)
    .join('+');

  const handler = map[combo] || map[key];
  if (!handler) return null;

  const isTyping = typing || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tagName);
  const isEscape = key === 'escape';
  const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
  if (isTyping && !isEscape && !hasModifier) return null;

  return handler;
}

const MAP = {
  '/': 'search',
  'ctrl+k': 'search',
  f2: 'kot',
  f4: 'pay',
  escape: 'clear',
};

test('bare keys fire outside a text field', () => {
  assert.equal(resolve(MAP, { key: 'F2' }), 'kot');
  assert.equal(resolve(MAP, { key: '/' }), 'search');
  assert.equal(resolve(MAP, { key: 'F4' }), 'pay');
});

test('bare keys are suppressed while typing', () => {
  for (const tagName of ['INPUT', 'TEXTAREA', 'SELECT']) {
    assert.equal(resolve(MAP, { key: 'F2' }, { tagName }), null, `F2 fired inside ${tagName}`);
    assert.equal(resolve(MAP, { key: '/' }, { tagName }), null, `/ fired inside ${tagName}`);
  }
});

test('modifier combos still work while typing', () => {
  assert.equal(resolve(MAP, { key: 'k', ctrlKey: true }, { tagName: 'INPUT' }), 'search');
  // Cmd on macOS resolves to the same combo as Ctrl.
  assert.equal(resolve(MAP, { key: 'k', metaKey: true }, { tagName: 'INPUT' }), 'search');
});

test('escape always reaches its handler, even mid-typing', () => {
  assert.equal(resolve(MAP, { key: 'Escape' }, { tagName: 'INPUT' }), 'clear');
  assert.equal(resolve(MAP, { key: 'Escape' }), 'clear');
});

test('unbound keys resolve to nothing', () => {
  assert.equal(resolve(MAP, { key: 'F9' }), null);
  assert.equal(resolve(MAP, { key: 'a' }), null);
});

test('key matching is case-insensitive', () => {
  assert.equal(resolve(MAP, { key: 'f2' }), 'kot');
  assert.equal(resolve(MAP, { key: 'F2' }), 'kot');
});
