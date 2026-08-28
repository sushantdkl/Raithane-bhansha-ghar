import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT } from '@/lib/restaurant-info';
import { getPublicContact } from '@/lib/public-content';
import { Reveals } from '@/components/public/motion';
import ContactForm from '@/components/public/contact-form';

export const metadata = {
  title: 'Contact',
  description: `Contact ${RESTAURANT.name} in Birendranagar, Surkhet. Call ${RESTAURANT.phoneDisplay} or message on WhatsApp.`,
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const info = await getPublicContact();
  const rows = [
    { icon: Phone, label: 'Phone', value: info.phoneDisplay, href: info.hrefs.tel },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Message us to order or ask a question', href: info.hrefs.whatsapp, external: true },
    info.email ? { icon: Mail, label: 'Email', value: info.email, href: info.hrefs.mailto } : null,
    { icon: MapPin, label: 'Address', value: info.location, href: info.hrefs.directions, external: true },
  ].filter(Boolean);

  return (
    <div className="rd-wrap rd-subpage">
      <Reveals />
      <div className="rd-contact-layout">
        <section data-rd-reveal>
          <h1 className="rd-display rd-subpage-title">Contact and location</h1>
          <p className="rd-subpage-lead">Call, message, or find us in Birendranagar-08, Surkhet.</p>

          <div className="rd-contact-list">
            {rows.map((row) => (
              <a key={row.label} href={row.href} target={row.external ? '_blank' : undefined} rel={row.external ? 'noopener noreferrer' : undefined} className="rd-contact-row dsp-focus">
                <row.icon aria-hidden="true" />
                <span><strong>{row.label}</strong><span>{row.value}</span></span>
                <ArrowUpRight className="rd-contact-arrow" aria-hidden="true" />
              </a>
            ))}
          </div>

          <h2 className="rd-display" style={{ marginTop: '3rem', fontSize: '1.5rem' }}>Send us a message</h2>
          <ContactForm />
        </section>

        <section className="rd-contact-map" data-rd-image aria-label="Restaurant location">
          {info.mapEmbedSrc ? (
            <iframe src={info.mapEmbedSrc} title={`Map to ${RESTAURANT.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          ) : (
            <div className="rd-contact-map-empty">
              <p>{info.location}</p>
              <a href={info.hrefs.directions} target="_blank" rel="noopener noreferrer" className="rd-button rd-button--accent dsp-focus"><MapPin aria-hidden="true" />Get directions</a>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
