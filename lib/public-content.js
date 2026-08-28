/**
 * Server-side bridge that lets the public site show CMS-managed content while
 * keeping lib/restaurant-info.js + lib/public-gallery.js as the guaranteed
 * fallback. If a CMS value is empty or the store is unreachable, the original
 * approved constant is used — so the public site can never render blank because
 * of the CMS.
 *
 * Menu prices are intentionally NOT sourced here; the public menu keeps using
 * the POS menu source.
 */

import Database from '@/lib/db/index';
import { getCmsContent } from '@/lib/cms.js';
import { RESTAURANT } from '@/lib/restaurant-info.js';
import { HERO, GALLERY, SIGNATURE_ITEMS, POPULAR_CATEGORIES, STOREFRONT } from '@/lib/public-gallery.js';

const pick = (cmsVal, fallback) => {
  const v = typeof cmsVal === 'string' ? cmsVal.trim() : cmsVal;
  return v || v === 0 ? v : fallback;
};

async function loadCms() {
  try {
    return await getCmsContent(Database.getInstance());
  } catch {
    return null;
  }
}

/** Full home-page content for the public site. Never throws. */
export async function getPublicHome() {
  const cms = await loadCms();
  const h = cms?.home || {};
  const sec = h.sections || {};

  const popular = (h.popularCategories?.length ? h.popularCategories : POPULAR_CATEGORIES).map((c) => ({
    title: c.title,
    note: c.note || '',
    img: c.img || null,
    href: c.href || '/menu',
  }));

  const signature = (h.signatureItems?.length ? h.signatureItems : SIGNATURE_ITEMS).map((it) => ({
    name: it.name,
    category: it.category || '',
    img: it.img || '',
    href: it.href || '/menu',
  }));

  const steps = (h.howItWorksSteps?.length ? h.howItWorksSteps : [
    { title: 'Cooked on the chulo', text: 'Khana sets, sekuwa and bhutuwa over a real wood fire.' },
    { title: 'Raithane ingredients', text: 'Kodo and makai roti, gundruk achar, local chicken and mutton.' },
    { title: 'Dine-in or takeaway', text: 'Eat with us, or message on WhatsApp to order ahead.' },
  ]);

  return {
    heroHeadingLine1: pick(h.heroHeadingLine1, 'रैथाने स्वाद,'),
    heroHeadingLine2: pick(h.heroHeadingLine2, 'दाउरे चुलोमा.'),
    heroHeadingLine3: pick(h.heroHeadingLine3, 'Cooked over wood fire.'),
    heroDescription: pick(h.heroDescription, RESTAURANT.intro),
    heroImage: pick(h.heroImage, HERO.main.src),
    heroImageAlt: pick(h.heroImageAlt, HERO.main.alt),
    heroInsetImage: pick(h.heroInsetImage, HERO.inset.src),
    heroInsetAlt: pick(h.heroInsetAlt, HERO.inset.alt),
    heroBadgeValue: pick(h.heroBadgeValue, '100+'),
    heroBadgeLabel: pick(h.heroBadgeLabel, 'dishes on the menu'),
    heroEyebrow: pick(h.heroEyebrow, 'Daure chulo kitchen · Dine-in & takeaway · Birendranagar-08, Surkhet'),
    primaryCta: {
      label: pick(h.primaryCta?.label, 'View Menu'),
      href: pick(h.primaryCta?.href, '/menu'),
    },
    secondaryCta: {
      label: pick(h.secondaryCta?.label, 'WhatsApp'),
      href: pick(h.secondaryCta?.href, 'whatsapp'),
    },
    tertiaryCta: {
      label: pick(h.tertiaryCta?.label, 'Call'),
      href: pick(h.tertiaryCta?.href, 'tel'),
    },

    popularTitle: pick(h.popularTitle, 'Popular categories'),
    popularLead: pick(h.popularLead, 'The dishes our kitchen is known for.'),
    popularCategories: popular,

    signatureTitle: pick(h.signatureTitle, 'Signature dishes'),
    signatureLead: pick(h.signatureLead, 'Straight off the daure chulo.'),
    signatureItems: signature,

    howItWorksTitle: pick(h.howItWorksTitle, 'How it works'),
    howItWorksLead: pick(h.howItWorksLead, 'Traditional cooking, served the way it has always been done.'),
    howItWorksSteps: steps,

    menuTitle: pick(h.menuTitle, 'On the menu'),
    menuLead: pick(h.menuLead, 'Live prices, straight from our kitchen.'),
    menuCtaLabel: pick(h.menuCtaLabel, 'Full menu'),
    menuCtaHref: pick(h.menuCtaHref, '/menu'),

    aboutStripTitle: pick(h.aboutStripTitle, 'A daure chulo kitchen in Surkhet'),
    aboutStripText: pick(
      h.aboutStripText,
      'In Birendranagar-08, we cook over a traditional daure chulo — Karnali special thali, kodo and makai roti sets, sekuwa, choila and dhido, alongside momo, pizza, coffee and lassi. Dine in or take away.'
    ),
    aboutStripImage: pick(h.aboutStripImage, STOREFRONT[1]?.src || RESTAURANT.storefront[1]),
    aboutStripImageAlt: pick(h.aboutStripImageAlt, STOREFRONT[1]?.alt || 'Raithane Daure Chulo kitchen'),
    aboutStripCtaLabel: pick(h.aboutStripCtaLabel, 'More about us'),
    aboutStripCtaHref: pick(h.aboutStripCtaHref, '/about'),

    galleryTitle: pick(h.galleryTitle, 'Gallery'),
    galleryCtaLabel: pick(h.galleryCtaLabel, 'See more'),
    galleryCtaHref: pick(h.galleryCtaHref, '/gallery'),
    galleryLimit: Number(h.galleryLimit) > 0 ? Number(h.galleryLimit) : 6,

    findUsTitle: pick(h.findUsTitle, 'Find us'),
    findUsLead: pick(h.findUsLead, 'Birendranagar-08, Surkhet — Karnali Province.'),

    sections: {
      hero: sec.hero !== false,
      popular: sec.popular !== false,
      signature: sec.signature !== false,
      howItWorks: sec.howItWorks !== false,
      menu: sec.menu !== false,
      about: sec.about !== false,
      gallery: sec.gallery !== false,
      findUs: sec.findUs !== false,
    },
  };
}

/** Merged About page content. Never throws. */
export async function getPublicAbout() {
  const cms = await loadCms();
  const a = cms?.about || {};
  const features = (a.features?.length ? a.features : [
    { title: 'Daure chulo cooking', text: 'Wood-fired flavour in every khana set, sekuwa and bhutuwa.' },
    { title: 'Raithane menu', text: 'Karnali thali, kodo–makai roti, dhido, choila and sekuwa.' },
    { title: 'Café counter', text: 'Espresso, cappuccino, iced coffee, lassi and masala tea.' },
    { title: 'Dine-in & takeaway', text: 'Eat in, take away, or order ahead on WhatsApp.' },
  ]);
  return {
    heading: pick(a.heading, RESTAURANT.name),
    description: pick(a.description, RESTAURANT.intro),
    descriptionExtra: pick(
      a.descriptionExtra,
      'Located in Birendranagar-08, Surkhet, we cook the raithane way — over a wood-fired daure chulo. Our menu runs from Karnali special thali, kodo and makai roti breakfast sets and dhido to chicken and mutton sekuwa, choila, momo, chowmein, biryani, pizza and sandwiches, finished with espresso, lassi and masala tea.'
    ),
    image: pick((a.images || [])[0], STOREFRONT[0]?.src || RESTAURANT.storefront[0]),
    images: (a.images?.length ? a.images : RESTAURANT.storefront).filter(Boolean),
    features,
    visitHeading: pick(a.visitHeading, 'Visit us'),
    visible: a.visible !== false,
  };
}

/** Merged Gallery items. Falls back to the built-in gallery when CMS is empty. */
export async function getPublicGallery() {
  const cms = await loadCms();
  const heading = pick(cms?.gallery?.heading, 'Gallery');
  const lead = pick(cms?.gallery?.lead, 'Food, fire and room photos from Raithane Daure Chulo.');
  const items = (cms?.gallery?.items || [])
    .filter((i) => i && i.url && i.visible !== false)
    .sort((x, y) => (x.order || 0) - (y.order || 0))
    .map((i) => ({ url: i.url, alt: i.alt || i.title || 'Raithane Daure Chulo', title: i.title || '' }));
  if (items.length) return { heading, lead, items };
  return {
    heading,
    lead,
    items: GALLERY.map((src) => ({ url: src, alt: 'Raithane Daure Chulo', title: '' })),
  };
}

/** Merged contact block for the public Contact page. Never throws. */
export async function getPublicContact() {
  const cms = await loadCms();
  const c = cms?.contact || {};
  const b = cms?.brand || {};
  const social = c.social || b.social || {};

  const phoneDisplay = pick(c.phone, RESTAURANT.phoneDisplay);
  const email = pick(c.email, RESTAURANT.email);
  const location = pick(c.location, RESTAURANT.address.full);
  const whatsappRaw = pick(c.whatsapp, RESTAURANT.whatsappNumber);
  const whatsappNumber = String(whatsappRaw).replace(/[^0-9]/g, '') || RESTAURANT.whatsappNumber;
  const phoneE164 = phoneDisplay.startsWith('+') ? `+${phoneDisplay.replace(/[^0-9]/g, '')}` : RESTAURANT.phoneE164;

  return {
    phoneDisplay,
    phoneE164,
    email,
    location,
    whatsappNumber,
    mapEmbedSrc: pick(c.mapEmbed || b.mapEmbed, RESTAURANT.mapEmbedSrc),
    social: {
      facebook: pick(social.facebook, RESTAURANT.social.facebook),
      tiktok: pick(social.tiktok, RESTAURANT.social.tiktok),
      instagram: pick(social.instagram, ''),
    },
    hrefs: {
      tel: `tel:${phoneE164}`,
      mailto: `mailto:${email}`,
      whatsapp: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello Raithane Daure Chulo! I'd like to place an order.")}`,
      directions: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${RESTAURANT.name}, ${location}`)}`,
    },
  };
}

/** Brand bits for shell / structured data. */
export async function getPublicBrand() {
  const cms = await loadCms();
  const b = cms?.brand || {};
  return {
    name: pick(b.businessName, RESTAURANT.name),
    shortName: pick(b.shortName, RESTAURANT.shortName),
    tagline: pick(b.tagline, RESTAURANT.tagline),
    logo: pick(b.logo, RESTAURANT.logo),
  };
}
