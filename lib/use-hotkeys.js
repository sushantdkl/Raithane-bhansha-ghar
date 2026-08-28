'use client';

import { useEffect, useRef } from 'react';

/**
 * Keyboard shortcuts for the high-frequency counter flows.
 *
 * Two rules keep shortcuts from getting in the way of the people using them:
 * a bare key never fires while someone is typing (only combos and Escape do),
 * and a handler that returns nothing still cancels the browser default, so F2
 * and friends don't trigger the browser's own behaviour mid-service.
 *
 * Keys are written as "f2", "ctrl+k", "shift+?" — order is ctrl, alt, shift.
 *
 * @param {Record<string, (event: KeyboardEvent) => void>} map
 * @param {{ enabled?: boolean }} [options]
 */
export function useHotkeys(map, { enabled = true } = {}) {
  // Keep the latest handlers without re-binding the listener on every render.
  // Written in an effect rather than during render, so a re-render that React
  // throws away cannot leave the ref pointing at handlers that never committed.
  const mapRef = useRef(map);
  useEffect(() => {
    mapRef.current = map;
  });

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event) => {
      const key = String(event.key || '').toLowerCase();
      const combo = [
        event.ctrlKey || event.metaKey ? 'ctrl' : '',
        event.altKey ? 'alt' : '',
        event.shiftKey ? 'shift' : '',
        key,
      ]
        .filter(Boolean)
        .join('+');

      const handler = mapRef.current[combo] || mapRef.current[key];
      if (!handler) return;

      // Typing must win over bare-key shortcuts.
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      const isEscape = key === 'escape';
      const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
      if (typing && !isEscape && !hasModifier) return;

      event.preventDefault();
      handler(event);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}

export default useHotkeys;
