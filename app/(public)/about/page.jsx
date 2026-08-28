import Link from 'next/link';
import { ArrowRight, Coffee, Flame, MapPin, Store, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT, directionsHref, telHref } from '@/lib/restaurant-info';
import { getPublicAbout, getPublicContact } from '@/lib/public-content';
import { Reveals } from '@/components/public/motion';

export const metadata = {
  title: 'About',
  description: `About ${RESTAURANT.name}, a Nepali kitchen in Birendranagar-08, Surkhet.`,
  alternates: { canonical: '/about' },
};

const FEATURE_ICONS = [Flame, UtensilsCrossed, Coffee, Store];

export default async function AboutPage() {
  const [about, contact] = await Promise.all([getPublicAbout(), getPublicContact()]);
  if (about.visible === false) {
    return <div className="rd-wrap rd-page-empty"><p>About page is currently hidden.</p></div>;
  }
  const heroImage = about.images?.[1] || about.image;

  return (
    <div className="rd-wrap rd-subpage">
      <Reveals />
      <section className="rd-subpage-hero">
        <div data-rd-reveal>
          <h1 className="rd-display rd-subpage-title">{about.heading}</h1>
          <div className="rd-subpage-lead">
            <p>{about.description}</p>
            {about.descriptionExtra ? <p className="mt-4">{about.descriptionExtra}</p> : null}
          </div>
          <div className="rd-actions">
            <Link href="/menu" className="rd-button rd-button--accent dsp-focus">View our menu<ArrowRight aria-hidden="true" /></Link>
            <a href={directionsHref()} target="_blank" rel="noopener noreferrer" className="rd-button rd-button--outline dsp-focus"><MapPin aria-hidden="true" />Get directions</a>
          </div>
        </div>
        <div className="rd-subpage-media" data-rd-image>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage} alt={`${RESTAURANT.name} food and hospitality`} />
        </div>
      </section>

      <section className="rd-feature-list" aria-label="What to expect">
        {about.features.map((feature, index) => {
          const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
          return (
            <article key={`${feature.title}-${index}`} className="rd-feature-row" data-rd-reveal>
              <Icon aria-hidden="true" />
              <div><h3>{feature.title}</h3><p>{feature.text}</p></div>
            </article>
          );
        })}
      </section>

      <section className="rd-location-block" data-rd-reveal>
        <div className="rd-location-map">
          {contact.mapEmbedSrc ? (
            <iframe src={contact.mapEmbedSrc} title={`Map to ${about.heading}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          ) : (
            <div className="rd-location-map-empty"><p>{contact.location}</p></div>
          )}
        </div>
        <div className="rd-location-copy">
          <h2>{about.visitHeading}</h2>
          <p>{contact.location}</p>
          <div className="rd-actions">
            <a href={telHref()} className="rd-button rd-button--accent dsp-focus">Call {contact.phoneDisplay}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
