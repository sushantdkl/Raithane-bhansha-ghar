import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Flame, MapPin, Phone } from 'lucide-react';
import { getPublicContact, getPublicGallery, getPublicHome } from '@/lib/public-content';
import { getPublicMenuCategories } from '@/lib/public-menu';
import { formatMenuPrice } from '@/lib/menu-format.js';
import { RESTAURANT } from '@/lib/restaurant-info';
import { Reveals } from '@/components/public/motion';
import DishImage from '@/components/public/dish-image';
import HeroReveal from '@/components/public/hero-reveal';
import { RestaurantSchema } from '@/components/public/structured-data';

export const dynamic = 'force-dynamic';
export const metadata = { alternates: { canonical: '/' } };

function hrefFor(value, contact) {
  if (value === 'whatsapp') return contact.hrefs.whatsapp;
  if (value === 'tel') return contact.hrefs.tel;
  return value || '/menu';
}

function Action({ href, children, variant = 'accent' }) {
  const className = `rd-button rd-button--${variant} dsp-focus`;
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    return <a href={href} className={className} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{children}</a>;
  }
  return <Link href={href} className={className}>{children}</Link>;
}

function SectionHeading({ title, lead, action }) {
  return (
    <div className="rd-section-heading" data-rd-reveal>
      <h2 className="rd-display">{title}</h2>
      {lead ? <p>{lead}</p> : null}
      {action}
    </div>
  );
}

export default async function HomePage() {
  let home;
  let contact;
  try {
    [home, contact] = await Promise.all([getPublicHome(), getPublicContact()]);
  } catch {
    home = null;
  }

  if (!home || !contact) {
    return (
      <section className="rd-wrap rd-page-empty">
        <h1 className="rd-display">{RESTAURANT.name}</h1>
        <p>Our website is being updated. Please call {RESTAURANT.phoneDisplay}.</p>
      </section>
    );
  }

  const [categories, gallery] = await Promise.all([
    getPublicMenuCategories().catch(() => []),
    getPublicGallery().catch(() => ({ items: [] })),
  ]);
  const featured = categories.flatMap((category) => category.items.map((item) => ({ ...item, category: category.name }))).slice(0, 6);
  const galleryItems = gallery.items.slice(0, home.galleryLimit || 6);
  const sections = home.sections;

  return (
    <>
      <RestaurantSchema />
      <Reveals />

      {sections.hero && (
        <HeroReveal
          restaurantName={RESTAURANT.name}
          imageSrc={home.heroImage}
          imageAlt={home.heroImageAlt}
          primaryLabel={home.primaryCta.label}
          primaryHref={hrefFor(home.primaryCta.href, contact)}
          headingLines={[home.heroHeadingLine1, home.heroHeadingLine2, home.heroHeadingLine3]}
          description={home.heroDescription}
          secondaryLabel={home.secondaryCta.label}
          secondaryHref={hrefFor(home.secondaryCta.href, contact)}
        />
      )}

      {sections.about && (
        <section className="rd-story-shell">
          <div className="rd-story rd-wrap">
            <div className="rd-story-copy" data-rd-reveal>
              <h2 className="rd-display">{home.aboutStripTitle}</h2>
              <p>{home.aboutStripText}</p>
              <Link href={home.aboutStripCtaHref} className="rd-text-link dsp-focus">{home.aboutStripCtaLabel}<ArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="rd-story-image" data-rd-image>
              <Image src="/raithane/chulo-story-v2.png" alt="Traditional wood-fired daure chulo with a cooking pot" fill sizes="(max-width: 767px) 100vw, 58vw" />
            </div>
            {sections.howItWorks && home.howItWorksSteps.length ? (
              <div className="rd-service-notes">
                {home.howItWorksSteps.map((step) => (
                  <div key={step.title} data-rd-reveal>
                    <Flame aria-hidden="true" />
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      )}

      {sections.signature && home.signatureItems.length ? (
        <section className="rd-signature">
          <div className="rd-wrap">
            <SectionHeading title={home.signatureTitle} lead={home.signatureLead} action={<Link href="/menu" className="rd-text-link rd-text-link--light dsp-focus">Explore the menu<ArrowRight aria-hidden="true" /></Link>} />
            <div className="rd-signature-grid">
              {home.signatureItems.map((item, index) => (
                <Link href={item.href} key={`${item.name}-${index}`} className={`rd-signature-item rd-signature-item--${index + 1} dsp-focus`} data-rd-reveal>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.img} alt={item.name} loading="lazy" />
                  <span className="rd-signature-caption">
                    <strong>{item.name}</strong>
                    {item.category ? <small>{item.category}</small> : null}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {sections.popular && home.popularCategories.length ? (
        <section className="rd-wrap rd-popular">
          <SectionHeading title={home.popularTitle} lead={home.popularLead} />
          <div className="rd-popular-grid">
            {home.popularCategories.map((item, index) => (
              <Link key={item.title} href={item.href} className={`rd-popular-item rd-popular-item--${index + 1} dsp-focus`} data-rd-reveal>
                {item.img ? <img src={item.img} alt="" loading="lazy" /> : null}
                <span><strong>{item.title}</strong>{item.note ? <small>{item.note}</small> : null}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {sections.menu && featured.length ? (
        <section className="rd-menu-preview">
          <div className="rd-wrap">
            <SectionHeading title={home.menuTitle} lead={home.menuLead} action={<Link href={home.menuCtaHref} className="rd-text-link dsp-focus">{home.menuCtaLabel}<ArrowRight aria-hidden="true" /></Link>} />
            <div className="rd-menu-preview-list">
              {featured.map((item, index) => (
                <article key={item.id || `${item.name}-${index}`} className="rd-menu-preview-item" data-rd-reveal>
                  <DishImage src={item.image} alt={item.name} rounded="rounded-none" className="rd-menu-preview-image" />
                  <div>
                    <p>{item.category}</p>
                    <h3>{item.name}</h3>
                  </div>
                  <strong>{formatMenuPrice(item.price)}</strong>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {sections.gallery && galleryItems.length ? (
        <section className="rd-wrap rd-home-gallery">
          <SectionHeading title={home.galleryTitle} action={<Link href={home.galleryCtaHref} className="rd-text-link dsp-focus">{home.galleryCtaLabel}<ArrowRight aria-hidden="true" /></Link>} />
          <div className="rd-home-gallery-grid">
            {galleryItems.map((item, index) => (
              <div key={`${item.url}-${index}`} className={`rd-home-gallery-item rd-home-gallery-item--${index + 1}`} data-rd-image>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.alt || RESTAURANT.name} loading="lazy" />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {sections.findUs && (
        <section className="rd-visit">
          <div className="rd-wrap rd-visit-grid">
            <div data-rd-reveal>
              <h2 className="rd-display">{home.findUsTitle}</h2>
              <p>{contact.location}</p>
            </div>
            <div className="rd-visit-actions" data-rd-reveal>
              <Action href={contact.hrefs.directions}><MapPin aria-hidden="true" />Get directions</Action>
              <Action href={contact.hrefs.tel} variant="outline"><Phone aria-hidden="true" />{contact.phoneDisplay}</Action>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
