'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, LogIn, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { RESTAURANT, directionsHref, telHref, whatsappHref } from '@/lib/restaurant-info';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

function activePath(pathname, href) {
  return href === '/' ? pathname === '/' : pathname === href || pathname?.startsWith(`${href}/`);
}

export default function PublicShell({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [navSettled, setNavSettled] = useState(false);
  const toggleRef = useRef(null);
  const isHome = pathname === '/';

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  useEffect(() => {
    if (!isHome) return undefined;

    let frame = 0;
    const updateNavSurface = () => {
      frame = 0;
      const stage = document.querySelector('.rd-home-hero-stage');
      if (!stage) return;
      const releasePoint = Math.max(stage.offsetTop + stage.offsetHeight - window.innerHeight - 24, 1);
      setNavSettled((current) => {
        const next = window.scrollY >= releasePoint;
        return current === next ? current : next;
      });
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateNavSurface);
    };

    updateNavSurface();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isHome]);

  return (
    <div className="rd-site-frame">
      <a href="#main-content" className="rd-skip-link">Skip to content</a>

      <header className={`rd-nav-shell${isHome ? ' rd-nav-shell--home' : ''}${isHome && navSettled ? ' rd-nav-shell--settled' : ''}`}>
        <div className="rd-wrap rd-nav-row">
          <Link href="/" className="rd-brand dsp-focus" aria-label={`${RESTAURANT.name} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RESTAURANT.logo} alt="" width={52} height={52} className="rd-brand-mark" />
            <span>{RESTAURANT.name}</span>
          </Link>

          <nav className="rd-desktop-nav" aria-label="Primary navigation">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="rd-nav-link dsp-focus" aria-current={activePath(pathname, item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="rd-nav-actions">
            <a href={telHref()} className="rd-nav-call dsp-focus" aria-label={`Call ${RESTAURANT.name}`}>
              <Phone aria-hidden="true" />
              <span>Call</span>
            </a>
            <Link href="/menu" className="rd-button rd-button--small rd-button--accent dsp-focus">
              Order online
            </Link>
          </div>

          <button ref={toggleRef} type="button" className="rd-menu-toggle dsp-focus" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="public-mobile-menu">
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>

        {open && (
          <div id="public-mobile-menu" className="rd-mobile-menu dsp-menu-enter">
            <nav className="rd-wrap" aria-label="Mobile navigation">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="rd-mobile-link dsp-focus" onClick={() => setOpen(false)} aria-current={activePath(pathname, item.href) ? 'page' : undefined}>
                  <span>{item.label}</span><ArrowUpRight aria-hidden="true" />
                </Link>
              ))}
              <div className="rd-mobile-actions">
                <Link href="/menu" onClick={() => setOpen(false)} className="rd-button rd-button--outline dsp-focus"><ArrowUpRight aria-hidden="true" />Order online</Link>
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="rd-button rd-button--accent dsp-focus"><MessageCircle aria-hidden="true" />WhatsApp</a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="rd-main">{children}</main>

      <footer className="rd-footer">
        <div className="rd-wrap rd-footer-main">
          <div className="rd-footer-brand">
            <p className="rd-display">{RESTAURANT.name}</p>
            <p lang="ne">{RESTAURANT.nepaliName}</p>
          </div>

          <div className="rd-footer-links" aria-label="Footer navigation">
            {NAV.slice(1).map((item) => <Link key={item.href} href={item.href} className="dsp-focus">{item.label}</Link>)}
          </div>

          <div className="rd-footer-contact">
            <a href={telHref()} className="dsp-focus"><Phone aria-hidden="true" />{RESTAURANT.phoneDisplay}</a>
            <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="dsp-focus"><MapPin aria-hidden="true" />{RESTAURANT.address.full}</a>
          </div>
        </div>

        <div className="rd-wrap rd-footer-bottom">
          <span>Copyright {new Date().getFullYear()} {RESTAURANT.name}. All rights reserved.</span>
          <Link href="/login" className="rd-staff-link dsp-focus"><LogIn aria-hidden="true" />Staff login</Link>
        </div>
      </footer>
    </div>
  );
}
