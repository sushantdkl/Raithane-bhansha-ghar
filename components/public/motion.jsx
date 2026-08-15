'use client';

/**
 * Public-site motion layer.
 *
 * Three behaviours, all optional enhancements over a layout that already reads
 * correctly with JavaScript off:
 *
 *   1. Scroll reveals   IntersectionObserver adds .rd-in. No scroll listener.
 *   2. Hero depth       pointer position -> --mx/--my on the roundel stage.
 *   3. Serve preview    a floating image that eases toward the pointer.
 *
 * All three no-op under prefers-reduced-motion, and 2 and 3 additionally
 * require a fine pointer, so touch devices never run them.
 */

import { useEffect, useRef, useState } from 'react';

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const finePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------ reveals */

export function Reveals() {
  useEffect(() => {
    const targets = document.querySelectorAll('[data-rd-reveal], [data-rd-image], [data-rd-rule]');
    if (!targets.length) return;

    if (reduced() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('rd-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('rd-in');
          io.unobserve(e.target);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}

/* --------------------------------------------------------------- hero depth */

export function HeroDepth({ children, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage || reduced() || !finePointer()) return;

    const hero = stage.closest('[data-rd-hero]') || stage;
    let frame = null;

    const onMove = (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const r = hero.getBoundingClientRect();
        const x = ((event.clientX - r.left) / r.width - 0.5) * 2;
        const y = ((event.clientY - r.top) / r.height - 0.5) * 2;
        stage.style.setProperty('--mx', Math.max(-1, Math.min(1, x)).toFixed(3));
        stage.style.setProperty('--my', Math.max(-1, Math.min(1, y)).toFixed(3));
      });
    };

    const onLeave = () => {
      if (frame) { cancelAnimationFrame(frame); frame = null; }
      stage.style.setProperty('--mx', '0');
      stage.style.setProperty('--my', '0');
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={ref} className={`rd-stage ${className}`} data-rd-enter style={{ '--d': 220 }}>{children}</div>;
}

/* ------------------------------------------------ serve list floating image */

export function ServeList({ items }) {
  const wrapRef = useRef(null);
  const floatRef = useRef(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const float = floatRef.current;
    if (!wrap || !float || reduced() || !finePointer()) return;

    let frame = null;
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;

    const tick = () => {
      // Ease toward the pointer so the preview trails rather than snaps.
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      float.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onMove = (event) => {
      const r = wrap.getBoundingClientRect();
      const fw = float.offsetWidth;
      const fh = float.offsetHeight;
      // Keep the preview inside the section and clear of the text column.
      const x = Math.min(Math.max(event.clientX - r.left + 28, 0), Math.max(r.width - fw, 0));
      const y = Math.min(Math.max(event.clientY - r.top - fh / 2, 0), Math.max(r.height - fh, 0));
      tx = x; ty = y;
      if (!running) { running = true; frame = requestAnimationFrame(tick); }
    };

    wrap.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      wrap.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative" onPointerLeave={() => setActive(null)}>
      <div ref={floatRef} className={`rd-serve-float ${active?.img ? 'rd-on' : ''}`} aria-hidden="true">
        {/* Only ever rendered with a real source. An empty src makes the
            browser re-request the whole document. */}
        {active?.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={active.img} alt="" width={560} height={700} />
        ) : null}
      </div>

      {items.map((item, i) => (
        <a
          key={item.title}
          href={item.href}
          className="rd-serve-row dsp-focus"
          onPointerEnter={() => item.img && setActive(item)}
          data-rd-reveal
          style={{ '--d': i * 70 }}
        >
          <span className="rd-serve-num">{String(i + 1).padStart(2, '0')}</span>

          <span className="min-w-0">
            <span className="rd-serve-name block" style={{ color: 'var(--dsp-ink)' }}>{item.title}</span>
            {item.note ? (
              <span className="mt-1 block text-sm" style={{ color: 'var(--dsp-muted)' }}>{item.note}</span>
            ) : null}
          </span>

          <span className="flex items-center gap-4">
            {item.img ? (
              <span className="rd-serve-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.img} alt="" width={300} height={225} loading="lazy" />
              </span>
            ) : null}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                 strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                 style={{ width: 22, height: 22, color: 'var(--rd-clay)' }}>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>
      ))}
    </div>
  );
}
