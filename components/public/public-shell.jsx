'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, MessageCircle, MapPin, Menu, X, Mail, ArrowUpRight, Lock } from 'lucide-react';
import { RESTAURANT, telHref, whatsappHref, directionsHref, mailtoHref } from '@/lib/restaurant-info';

/**
 * Public site frame — navigation, mobile menu and footer.
 *
 * Uses the `rd-*` design language defined in app/(public)/premium.css, the same
 * system the pages themselves use, so the shell and the content read as one
 * site. On the home page the bar goes transparent over the hero and settles
 * into its solid state once the visitor scrolls past it.
 */

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname?.startsWith(`${href}/`);
}

export default function PublicShell({ children }) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);

  // Away from home the bar is always solid; on home it settles once scrolled.
  const settled = !isHome || scrolled;

  // Escape closes the menu and returns focus to the toggle that opened it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Route changes close the menu; leaving it open across a navigation strands
  // the visitor on a page they cannot see. Adjusted during render rather than
  // in an effect so the menu never paints over the page it just left.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    if (open) setOpen(false);
  }

  // The home bar only needs its solid backing once it stops overlapping the
  // hero. The first reading is taken on the next frame rather than inline, so
  // a page restored mid-scroll still renders correctly without a second pass.
  useEffect(() => {
    if (!isHome) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 24);
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isHome]);

  const navClass = [
    'rd-nav-shell',
    isHome ? 'rd-nav-shell--home' : '',
    settled ? 'rd-nav-shell--settled' : '',
  ].filter(Boolean).join(' ');

  const year = new Date().getFullYear();

  return (
    <div className="rd-site-frame">
      <a href="#main" className="rd-skip-link dsp-focus">Skip to content</a>

      <header className={navClass}>
        <div className="rd-wrap rd-nav-row">
          <Link href="/" className="rd-brand dsp-focus" aria-label={`${RESTAURANT.name} — home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="rd-brand-mark" src={RESTAURANT.logo} alt="" width={40} height={40} />
            <span>{RESTAURANT.shortName}</span>
          </Link>

          <nav className="rd-desktop-nav" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rd-nav-link dsp-focus"
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="rd-nav-actions">
            <a href={telHref()} className="rd-nav-call dsp-focus">
              <Phone aria-hidden="true" />
              <span>{RESTAURANT.phoneDisplay}</span>
            </a>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="rd-button rd-button--accent dsp-focus"
            >
              <MessageCircle aria-hidden="true" />
              WhatsApp
            </a>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="rd-menu-toggle dsp-focus"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>

        {open ? (
          <div className="rd-mobile-menu" id="mobile-menu">
            <div className="rd-wrap">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rd-mobile-link dsp-focus"
                  aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ))}
              <div className="rd-mobile-actions">
                <a href={telHref()} className="rd-button rd-button--light dsp-focus">
                  <Phone aria-hidden="true" />Call
                </a>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rd-button rd-button--accent dsp-focus"
                >
                  <MessageCircle aria-hidden="true" />WhatsApp
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main className="rd-main" id="main">{children}</main>

      <footer className="rd-footer">
        <div className="rd-wrap rd-footer-main">
          <div className="rd-footer-brand">
            <p className="rd-display">{RESTAURANT.name}</p>
            <p lang="ne">{RESTAURANT.tagline}.</p>
          </div>

          <nav className="rd-footer-links" aria-label="Footer">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="dsp-focus">{item.label}</Link>
            ))}
          </nav>

          <div className="rd-footer-contact">
            <a href={telHref()} className="dsp-focus">
              <Phone aria-hidden="true" />{RESTAURANT.phoneDisplay}
            </a>
            {/* Rendered only when configured — an empty mailto: is a dead link. */}
            {RESTAURANT.email ? (
              <a href={mailtoHref()} className="dsp-focus">
                <Mail aria-hidden="true" />{RESTAURANT.email}
              </a>
            ) : null}
            <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="dsp-focus">
              <MapPin aria-hidden="true" />{RESTAURANT.address.full}
            </a>
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="dsp-focus">
              <MessageCircle aria-hidden="true" />WhatsApp
            </a>
            {RESTAURANT.social?.facebook ? (
              <a href={RESTAURANT.social.facebook} target="_blank" rel="noopener noreferrer" className="dsp-focus">
                <ArrowUpRight aria-hidden="true" />Facebook
              </a>
            ) : null}
            {RESTAURANT.social?.tiktok ? (
              <a href={RESTAURANT.social.tiktok} target="_blank" rel="noopener noreferrer" className="dsp-focus">
                <ArrowUpRight aria-hidden="true" />TikTok
              </a>
            ) : null}
          </div>
        </div>

        <div className="rd-wrap rd-footer-bottom">
          <span>© {year} {RESTAURANT.name}. All rights reserved.</span>
          <Link href="/login" className="rd-staff-link dsp-focus">
            <Lock aria-hidden="true" />Staff login
          </Link>
        </div>
      </footer>
    </div>
  );
}
