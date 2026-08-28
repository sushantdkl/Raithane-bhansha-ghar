'use client';

import { useEffect } from 'react';

/**
 * Scroll reveals for the public site.
 *
 * premium.css hides `[data-rd-reveal]` / `[data-rd-image]` and shows them again
 * once they carry `.rd-in`. This component is the only thing that adds that
 * class, so dropping <Reveals /> onto a page is all a page needs to animate.
 *
 * Elements that share a parent are staggered through the `--d` delay variable.
 * Anything already on screen at mount is revealed immediately (no first-paint
 * flash), and everything is revealed outright when the visitor has asked for
 * reduced motion or the browser has no IntersectionObserver.
 */
export function Reveals() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-rd-reveal], [data-rd-image]'));
    if (!nodes.length) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('rd-in'));
      return;
    }

    // Stagger siblings so a grid resolves as a sequence rather than all at once.
    const seen = new Map();
    nodes.forEach((node) => {
      if (node.dataset.rdDelay) return;
      const parent = node.parentElement;
      const index = seen.get(parent) ?? 0;
      seen.set(parent, index + 1);
      if (index) node.style.setProperty('--d', `${Math.min(index, 6) * 70}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('rd-in');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        node.classList.add('rd-in');
      } else {
        observer.observe(node);
      }
    }

    return () => observer.disconnect();
  }, []);

  return null;
}

export default Reveals;
