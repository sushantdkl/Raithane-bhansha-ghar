'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { GripVertical } from 'lucide-react';

/**
 * Home hero: one photograph rendered as a folded page.
 *
 * `.rd-hero-photo-base` carries the flat part of the image and
 * `.rd-hero-photo-leaf` the sliver folded away from the viewer — both show the
 * SAME src, scaled by premium.css (117.857% / 660%) so the picture continues
 * across the fold. The woven seam is a drag handle: moving it opens or closes
 * the fold by rewriting `--rd-hero-open`, and the copy panel reflows to match.
 */

// The base panel occupies 84.8485% of the photo, so the fold — and therefore
// the seam — always sits at that fraction of however far the photo is opened.
const FOLD_RATIO = 0.848485;
const MIN_OPEN = 42;
const MAX_OPEN = 84;
const DEFAULT_OPEN = 66;

export default function HeroReveal({
  restaurantName,
  imageSrc = '/raithane/hero-thali-v2.png',
  imageAlt,
  headingLines = [],
  description,
  primaryLabel = 'View Menu',
  primaryHref = '/menu',
  secondaryLabel,
  secondaryHref,
}) {
  const heroRef = useRef(null);
  const [open, setOpen] = useState(DEFAULT_OPEN);
  const [dragging, setDragging] = useState(false);

  const applyFromClientX = useCallback((clientX) => {
    const hero = heroRef.current;
    if (!hero) return;
    const { left, width } = hero.getBoundingClientRect();
    if (!width) return;
    const hingePct = ((clientX - left) / width) * 100;
    const next = Math.min(MAX_OPEN, Math.max(MIN_OPEN, hingePct / FOLD_RATIO));
    setOpen(next);
  }, []);

  // Pointer capture keeps the drag alive when the cursor leaves the seam.
  const onPointerDown = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    applyFromClientX(event.clientX);
  };

  const onPointerMove = (event) => {
    if (!dragging) return;
    applyFromClientX(event.clientX);
  };

  const endDrag = (event) => {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    setDragging(false);
  };

  const onKeyDown = (event) => {
    const step = event.shiftKey ? 8 : 3;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setOpen((v) => Math.max(MIN_OPEN, v - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setOpen((v) => Math.min(MAX_OPEN, v + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setOpen(DEFAULT_OPEN);
    }
  };

  // Below 960px premium.css pins the photo to the full width, so reset the
  // fold rather than leaving a dragged value stranded across a resize.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 959px)');
    const sync = () => { if (mq.matches) setOpen(DEFAULT_OPEN); };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const lines = headingLines.filter(Boolean);
  const nameParts = String(restaurantName || '').split(' ');
  const nameLines = nameParts.length > 2
    ? [nameParts[0], nameParts.slice(1).join(' ')]
    : nameParts;

  return (
    <div className="rd-home-hero-stage">
      <section
        ref={heroRef}
        className={`rd-home-hero${dragging ? ' rd-home-hero--dragging' : ''}`}
        style={{
          ['--rd-hero-open']: `${open}%`,
          ['--rd-hero-hinge']: `${open * FOLD_RATIO}%`,
        }}
      >
        <div className="rd-hero-photo">
          <div className="rd-hero-photo-base">
            <Image src={imageSrc} alt={imageAlt || restaurantName || ''} fill priority sizes="100vw" />
          </div>
          <div className="rd-hero-photo-leaf" aria-hidden="true">
            <Image src={imageSrc} alt="" fill priority sizes="100vw" />
          </div>
        </div>

        <button
          type="button"
          className="rd-woven-seam dsp-focus"
          aria-label="Drag to open or close the hero fold"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
        >
          <span><GripVertical aria-hidden="true" /></span>
        </button>

        <div className="rd-hero-copy">
          <p className="rd-hero-name">
            {nameLines.map((part, i) => <span key={`${part}-${i}`}>{part}</span>)}
          </p>
          {lines.length ? (
            <h1>{lines.map((line, i) => <span key={`${line}-${i}`}>{line}</span>)}</h1>
          ) : null}
          {description ? <p className="rd-hero-description">{description}</p> : null}
          <div className="rd-hero-actions">
            <Link href={primaryHref} className="rd-button rd-button--accent dsp-focus">{primaryLabel}</Link>
            {secondaryLabel && secondaryHref ? (
              /^(https?:|tel:|mailto:)/.test(secondaryHref) ? (
                <a
                  href={secondaryHref}
                  className="rd-button rd-button--light dsp-focus"
                  target={secondaryHref.startsWith('http') ? '_blank' : undefined}
                  rel={secondaryHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {secondaryLabel}
                </a>
              ) : (
                <Link href={secondaryHref} className="rd-button rd-button--light dsp-focus">{secondaryLabel}</Link>
              )
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
