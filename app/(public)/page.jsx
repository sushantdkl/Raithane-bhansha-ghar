/**
 * Raithane Daure Chulo home page.
 *
 * Every field still comes from the existing Website CMS via getPublicHome(),
 * and the menu strip still reads the live POS menu through
 * getPublicMenuCategories(). This file only changes how that data is
 * presented: roundel hero, editorial sections, layered imagery, motion.
 * No data source, API or business rule is touched.
 */

import Link from 'next/link';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getPublicHome, getPublicContact, getPublicGallery } from '@/lib/public-content';
import { getPublicMenuCategories } from '@/lib/public-menu';
import { formatMenuPrice } from '@/lib/menu-format.js';
import { HERO, EXPERIENCE } from '@/lib/public-gallery.js';
import { RESTAURANT } from '@/lib/restaurant-info';
import { Reveals, HeroDepth, ServeList } from '@/components/public/motion';
import DishImage from '@/components/public/dish-image';

export const dynamic = 'force-dynamic';

export const metadata = { alternates: { canonical: '/' } };

const WRAP = 'mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-12';

/** CMS stores 'whatsapp' and 'tel' as tokens rather than literal URLs. */
function ctaHref(href, contact) {
  if (href === 'whatsapp') {
    return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
      `Hello ${RESTAURANT.name}! I'd like to place an order.`
    )}`;
  }
  if (href === 'tel') return contact.hrefs.tel;
  return href || '/menu';
}

const external = (h) => typeof h === 'string' && /^(https?:|tel:|mailto:)/.test(h);

function Cta({ href, children, variant = 'primary' }) {
  const cls = `rd-btn rd-btn--${variant} dsp-focus`;
  return external(href) ? (
    <a href={href} className={cls}
       target={href.startsWith('http') ? '_blank' : undefined}
       rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}

function SectionLabel({ n, children }) {
  return (
    <p className="rd-label" data-rd-reveal>
      <span>{n}</span><span>{children}</span>
    </p>
  );
}

export default async function HomePage() {
  let home = null;
  let contact = null;

  try {
    [home, contact] = await Promise.all([getPublicHome(), getPublicContact()]);
  } catch {
    home = null;
  }

  if (!home || !contact) {
    return (
      <div className={`${WRAP} py-28 text-center`}>
        <h1 className="rd-display rd-section-title">{RESTAURANT.name}</h1>
        <p className="mt-4 text-sm" style={{ color: 'var(--dsp-muted)' }}>
          Our site is being updated. Please call {RESTAURANT.phoneDisplay}.
        </p>
      </div>
    );
  }

  let categories = [];
  let gallery = { items: [] };
  try {
    [categories, gallery] = await Promise.all([
      getPublicMenuCategories().catch(() => []),
      getPublicGallery().catch(() => ({ items: [] })),
    ]);
  } catch { /* both already default */ }

  const s = home.sections;
  const featured = categories.flatMap((c) => c.items.map((i) => ({ ...i, category: c.name }))).slice(0, 6);
  const shots = gallery.items.slice(0, home.galleryLimit || 7);

  return (
    <>
      <Reveals />

      {/* ================================================== 02  HERO */}
      {s.hero ? (
        <section className="relative overflow-hidden" data-rd-hero>
          <div className="rd-pattern" aria-hidden="true" />
          <div className={`${WRAP} relative grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-24`}>

            <div className="relative z-[3]">
              <p className="rd-eyebrow" data-rd-enter style={{ '--d': 60 }}>{home.heroEyebrow}</p>

              <h1 className="rd-display rd-hero-title mt-6" style={{ color: 'var(--dsp-ink)' }}>
                <span className="rd-line"><span style={{ '--d': 140 }}>{home.heroHeadingLine1}</span></span>
                {home.heroHeadingLine2 ? (
                  <span className="rd-line"><span style={{ '--d': 230 }}>{home.heroHeadingLine2}</span></span>
                ) : null}
                {home.heroHeadingLine3 ? (
                  <span className="rd-line"><span style={{ '--d': 320 }}>{home.heroHeadingLine3}</span></span>
                ) : null}
              </h1>

              <p className="mt-7 max-w-lg text-base leading-relaxed" data-rd-enter style={{ '--d': 400, color: 'var(--dsp-muted)' }}>
                {home.heroDescription}
              </p>

              <div className="mt-9 flex flex-wrap gap-3" data-rd-enter style={{ '--d': 480 }}>
                <Cta href={ctaHref(home.primaryCta.href, contact)}>
                  {home.primaryCta.label}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Cta>
                <Cta href={ctaHref(home.secondaryCta.href, contact)} variant="ghost">
                  <MessageCircle className="h-4 w-4" /> {home.secondaryCta.label}
                </Cta>
                <Cta href={ctaHref(home.tertiaryCta.href, contact)} variant="ghost">
                  <Phone className="h-4 w-4" /> {home.tertiaryCta.label}
                </Cta>
              </div>
            </div>

            {/* The roundel. Layers back to front; pointer drives the depth. */}
            <HeroDepth>
              <div className="rd-layer rd-glow" aria-hidden="true" />
              <div className="rd-layer rd-orbit" aria-hidden="true" />
              <div className="rd-layer rd-ring" aria-hidden="true" />
              <div className="rd-layer rd-disc" aria-hidden="true" />
              <div className="rd-contact-shadow" aria-hidden="true" />

              <div className="rd-steam" aria-hidden="true"><span /><span /><span /></div>

              <div className="rd-layer rd-dish">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={home.heroImage} alt={home.heroImageAlt} width={1100} height={1100}
                     fetchPriority="high" decoding="async" />
              </div>

              <div className="rd-accent rd-accent--a">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={home.heroInsetImage} alt={home.heroInsetAlt} width={460} height={460} decoding="async" />
              </div>

              {HERO.accents?.[0] ? (
                <div className="rd-accent rd-accent--b">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={HERO.accents[0].src} alt="" width={360} height={360} loading="lazy" decoding="async" />
                </div>
              ) : null}
            </HeroDepth>
          </div>
        </section>
      ) : null}

      {/* ================================================== 03  MARQUEE */}
      <div className="rd-marquee border-y py-4" style={{ borderColor: 'var(--dsp-border)' }} aria-hidden="true">
        <div className="rd-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-14">
              {['Local flavours', 'दाल भात तरकारी', 'Warm hospitality', 'सेकुवा', 'Traditional taste', 'Birendranagar, Surkhet'].map((w) => (
                <span key={w} className="rd-marquee-item">{w}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ================================================== 04  OUR STORY */}
      {s.about ? (
        <section className={`${WRAP} rd-clip relative py-20 lg:py-28`}>
          <span className="rd-ghost" style={{ top: '4%', right: '-1%' }} aria-hidden="true">Raithane</span>

          <div className="relative grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
            {/* Stacked photography: tall plate, overlapping round detail. */}
            <div className="relative">
              <div className="overflow-hidden rounded-lg" data-rd-image>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={home.aboutStripImage} alt={home.aboutStripImageAlt}
                     width={900} height={1125} loading="lazy" decoding="async"
                     className="aspect-[4/5] w-full object-cover" />
              </div>

              <div className="absolute -bottom-10 -right-4 hidden w-40 overflow-hidden rounded-full border-[6px] sm:block lg:w-52"
                   style={{ borderColor: 'var(--dsp-bg)', boxShadow: 'var(--rd-shadow-lg)' }}
                   data-rd-reveal>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO.accents?.[1]?.src || home.heroImage} alt=""
                     width={420} height={420} loading="lazy" decoding="async"
                     className="aspect-square w-full object-cover" />
              </div>
            </div>

            <div className="lg:pt-6">
              <SectionLabel n="01">Our Story</SectionLabel>

              <h2 className="rd-display rd-section-title mt-6" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
                {home.aboutStripTitle}
              </h2>

              <div className="mt-6 w-16" data-rd-rule style={{ color: 'var(--rd-gold)' }} />

              <p className="mt-7 max-w-xl text-base leading-relaxed" data-rd-reveal style={{ '--d': 80, color: 'var(--dsp-muted)' }}>
                {home.aboutStripText}
              </p>

              <p className="rd-display mt-8 border-l-2 pl-5 text-2xl italic leading-snug"
                 data-rd-reveal style={{ '--d': 140, borderColor: 'var(--rd-clay)', color: 'var(--dsp-ink)' }}>
                Good food does not need to be complicated. It needs to be honest.
                <span className="mt-2 block text-sm not-italic" style={{ color: 'var(--dsp-muted)' }}>
                  {RESTAURANT.nepaliName}
                </span>
              </p>

              <div className="mt-9" data-rd-reveal style={{ '--d': 200 }}>
                <Link href={home.aboutStripCtaHref} className="rd-link dsp-focus">
                  {home.aboutStripCtaLabel}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================== 05  WHAT WE SERVE */}
      {s.popular && home.popularCategories.length ? (
        <section className="py-20 lg:py-28" style={{ background: 'var(--dsp-surface)' }}>
          <div className={WRAP}>
            <SectionLabel n="02">What We Serve</SectionLabel>
            <h2 className="rd-display rd-section-title mt-6 max-w-xl" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
              {home.popularTitle}
            </h2>
            <p className="mt-4 max-w-lg text-sm" data-rd-reveal style={{ '--d': 60, color: 'var(--dsp-muted)' }}>
              {home.popularLead}
            </p>

            <div className="mt-12">
              <ServeList items={home.popularCategories} />
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================== 06  FEATURED MENU */}
      {s.menu && featured.length ? (
        <section className={`${WRAP} py-20 lg:py-28`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel n="03">Menu</SectionLabel>
              <h2 className="rd-display rd-section-title mt-6" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
                {home.menuTitle}
              </h2>
              <p className="mt-4 max-w-lg text-sm" data-rd-reveal style={{ '--d': 60, color: 'var(--dsp-muted)' }}>
                {home.menuLead}
              </p>
            </div>
            <Link href={home.menuCtaHref} className="rd-link dsp-focus" data-rd-reveal>
              {home.menuCtaLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>

          <div className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, i) => (
              <article key={item.id || `${item.name}-${i}`} className="rd-card" data-rd-reveal style={{ '--d': (i % 3) * 80 }}>
                <div className="rd-card-inner">
                  {/* DishImage falls back to a branded, named tile when a dish
                      has no approved photo yet, so the grid never shows a
                      broken image. */}
                  <DishImage src={item.image} alt={item.name}
                             rounded="rounded-lg" className="rd-card-media aspect-[4/3]" />

                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="rd-display text-xl font-semibold" style={{ color: 'var(--dsp-ink)' }}>{item.name}</h3>
                    <span className="text-sm font-bold whitespace-nowrap" style={{ color: 'var(--rd-clay)' }}>
                      {formatMenuPrice(item.price)}
                    </span>
                  </div>
                  {item.category ? (
                    <p className="mt-1 text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--dsp-muted)' }}>{item.category}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* ================================================== 07  DAURE CHULO EXPERIENCE */}
      <section className="rd-dark relative overflow-hidden py-24 lg:py-36" style={{ background: 'var(--dsp-ink)' }}>
        <div className="absolute inset-0" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={EXPERIENCE.src} alt="" width={1600} height={1000} loading="lazy" decoding="async"
               className="h-full w-full object-cover" style={{ opacity: 0.38 }} />
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(105deg, rgba(23,23,20,.95) 0%, rgba(23,23,20,.78) 46%, rgba(23,23,20,.55) 100%)',
          }} />
        </div>
        <div className="rd-pattern" aria-hidden="true" />

        <div className={`${WRAP} relative`}>
          <div className="max-w-2xl">
            <p className="rd-label" data-rd-reveal style={{ color: 'rgba(244,240,230,.6)' }}>
              <span style={{ color: 'var(--rd-gold)', opacity: 1 }}>04</span><span>The Daure Chulo</span>
            </p>

            <h2 className="rd-display mt-7" data-rd-reveal
                style={{ color: '#F4F0E6', fontSize: 'clamp(2.4rem,5.4vw,4.6rem)' }}>
              The warmth of a<br /><em style={{ color: 'var(--rd-gold)' }}>traditional</em> chulo.
            </h2>

            <p className="mt-7 max-w-lg text-base leading-relaxed" data-rd-reveal
               style={{ '--d': 90, color: 'rgba(244,240,230,.76)' }}>
              A daure chulo is more than a way of cooking. It is where the family gathers,
              where tea is poured, where people sit a little longer than they meant to.
              That feeling is what we built this place around.
            </p>

            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {home.howItWorksSteps.map((step, i) => (
                <div key={step.title} data-rd-reveal style={{ '--d': i * 90 }}>
                  <span className="rd-display text-3xl" style={{ color: 'var(--rd-gold)', opacity: 0.6 }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="rd-display mt-3 text-lg font-semibold" style={{ color: '#F4F0E6' }}>{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'rgba(244,240,230,.66)' }}>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================== 08  SIGNATURE */}
      {s.signature && home.signatureItems.length ? (
        <section className={`${WRAP} rd-clip relative py-20 lg:py-28`}>
          <span className="rd-ghost" style={{ bottom: '2%', left: '-2%' }} aria-hidden="true">Flavour</span>

          <div className="relative">
            <SectionLabel n="05">Signature</SectionLabel>
            <h2 className="rd-display rd-section-title mt-6 max-w-xl" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
              {home.signatureTitle}
            </h2>

            {/* Asymmetric: first plate large, the rest stacked beside it. */}
            <div className="mt-12 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
              <Link href={home.signatureItems[0].href} className="rd-card group dsp-focus" data-rd-reveal>
                <div className="rd-card-inner">
                  <div className="rd-card-media aspect-[4/3] lg:aspect-[5/4]" data-rd-image>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={home.signatureItems[0].img} alt={home.signatureItems[0].name}
                         width={900} height={720} loading="lazy" decoding="async" />
                  </div>
                  <h3 className="rd-display mt-4 text-2xl font-semibold" style={{ color: 'var(--dsp-ink)' }}>
                    {home.signatureItems[0].name}
                  </h3>
                  <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--dsp-muted)' }}>
                    {home.signatureItems[0].category}
                  </p>
                </div>
              </Link>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                {home.signatureItems.slice(1).map((it, i) => (
                  <Link key={it.name} href={it.href} className="rd-card group dsp-focus"
                        data-rd-reveal style={{ '--d': (i + 1) * 80 }}>
                    <div className="rd-card-inner flex items-center gap-4">
                      <div className="rd-card-media aspect-square w-24 shrink-0 sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.img} alt={it.name} width={300} height={300} loading="lazy" decoding="async" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="rd-display text-lg font-semibold" style={{ color: 'var(--dsp-ink)' }}>{it.name}</h3>
                        <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--dsp-muted)' }}>{it.category}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================== 09  GALLERY */}
      {s.gallery && shots.length ? (
        <section className="py-20 lg:py-28" style={{ background: 'var(--dsp-surface)' }}>
          <div className={WRAP}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <SectionLabel n="06">Gallery</SectionLabel>
                <h2 className="rd-display rd-section-title mt-6" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
                  {home.galleryTitle}
                </h2>
              </div>
              <Link href={home.galleryCtaHref} className="rd-link dsp-focus" data-rd-reveal>
                {home.galleryCtaLabel}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            </div>

            {/* Asymmetric mosaic: one tall lead image, mixed proportions after. */}
            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {shots.map((img, i) => (
                <Link key={`${img.url}-${i}`} href="/gallery"
                      className={`rd-gallery-item dsp-focus ${i === 0 ? 'col-span-2 row-span-2' : ''}`}
                      data-rd-reveal style={{ '--d': i * 60 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt} loading="lazy" decoding="async"
                       width={800} height={800}
                       className={i === 0 ? 'aspect-square' : i % 3 === 0 ? 'aspect-[4/5]' : 'aspect-square'} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================== 11  LOCATION */}
      {s.findUs ? (
        <section className={`${WRAP} rd-clip relative py-20 lg:py-28`}>
          <span className="rd-ghost" style={{ top: '8%', left: '-2%' }} aria-hidden="true">Surkhet</span>

          <div className="relative">
            <SectionLabel n="07">Visit</SectionLabel>
            <h2 className="rd-display rd-section-title mt-6" data-rd-reveal style={{ color: 'var(--dsp-ink)' }}>
              {home.findUsTitle}
            </h2>

            <div className="mt-12 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
              <div data-rd-reveal>
                <p className="flex items-start gap-3 text-lg" style={{ color: 'var(--dsp-ink)' }}>
                  <MapPin className="mt-1 h-5 w-5 shrink-0" style={{ color: 'var(--rd-clay)' }} />
                  {contact.location}
                </p>
                <p className="mt-3 text-sm" style={{ color: 'var(--dsp-muted)' }}>{home.findUsLead}</p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Cta href={contact.hrefs.tel}><Phone className="h-4 w-4" /> {contact.phoneDisplay}</Cta>
                  <Cta href={contact.hrefs.directions} variant="ghost">Get directions</Cta>
                </div>
              </div>

              {contact.mapEmbedSrc ? (
                <div className="overflow-hidden rounded-lg" data-rd-reveal>
                  <iframe src={contact.mapEmbedSrc} title={`Map showing ${RESTAURANT.name}`}
                          loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                          className="h-[360px] w-full" style={{ border: 0 }} />
                </div>
              ) : (
                /* No map URL configured: a composed address panel, never a blank iframe. */
                <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-lg px-8 text-center"
                     data-rd-reveal
                     style={{ background: 'radial-gradient(circle at 50% 38%, rgba(184,154,99,.18), transparent 62%), var(--dsp-surface)' }}>
                  <div className="rd-pattern" aria-hidden="true" />
                  <MapPin className="relative h-9 w-9" style={{ color: 'var(--rd-clay)' }} />
                  <p className="rd-display relative mt-4 text-2xl font-semibold" style={{ color: 'var(--dsp-ink)' }}>
                    {contact.location}
                  </p>
                  <p className="relative mt-2 max-w-xs text-xs" style={{ color: 'var(--dsp-muted)' }}>
                    Use the directions button to open us in Google Maps.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================== 13  FINAL CTA */}
      <section className="rd-dark relative overflow-hidden py-24 text-center lg:py-32" style={{ background: 'var(--dsp-ink)' }}>
        <div className="rd-pattern" aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(900px,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full"
             style={{ background: 'radial-gradient(circle, rgba(165,75,50,.34) 0%, rgba(184,154,99,.10) 45%, transparent 70%)' }}
             aria-hidden="true" />

        <div className={`${WRAP} relative`}>
          <h2 className="rd-display mx-auto max-w-3xl" data-rd-reveal
              style={{ color: '#F4F0E6', fontSize: 'clamp(2.6rem,6.4vw,5.4rem)' }}>
            Come hungry.<br /><em style={{ color: 'var(--rd-gold)' }}>Leave happy.</em>
          </h2>

          <a href={contact.hrefs.tel} className="rd-display mt-8 inline-block text-3xl font-semibold dsp-focus"
             data-rd-reveal style={{ '--d': 80, color: 'var(--rd-gold)' }}>
            {contact.phoneDisplay}
          </a>

          <div className="mt-9 flex flex-wrap justify-center gap-3" data-rd-reveal style={{ '--d': 140 }}>
            <Cta href={contact.hrefs.tel}><Phone className="h-4 w-4" /> Call for Order</Cta>
            <Cta href="/menu" variant="ghost">Explore Our Menu</Cta>
          </div>
        </div>
      </section>
    </>
  );
}
