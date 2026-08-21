/**
 * Website CMS store.
 *
 * Content is persisted in the existing key/value `system_settings` table under
 * `cms_<section>` keys (JSON) — no new content engine. Uploaded image metadata
 * lives in a small `cms_media` table. Menu prices are intentionally NOT managed
 * here; the public menu keeps reading the POS menu source.
 *
 * Defaults are pre-filled from the approved public-site copy + `public/images/`
 * assets so the admin CMS opens with the live site content already populated.
 * Those `/images/...` paths ship with the app (and cPanel deploy); new uploads
 * go to persistent UPLOADS_DIR/cms and are served at `/uploads/cms/...`.
 */

import { ensureSqliteTable } from '@/lib/db/ensure-sqlite-table.js';
import { RESTAURANT } from '@/lib/restaurant-info.js';
import {
  HERO, SIGNATURE_ITEMS, POPULAR_CATEGORIES, GALLERY, STOREFRONT,
} from '@/lib/public-gallery.js';

export const CMS_SECTIONS = ['brand', 'home', 'about', 'gallery', 'contact', 'seo'];

function settingsFallback(db) {
  return db.get(
    `SELECT
       MAX(CASE WHEN setting_key='restaurant_name' THEN setting_value END) AS name,
       MAX(CASE WHEN setting_key='restaurant_address' THEN setting_value END) AS address,
       MAX(CASE WHEN setting_key='restaurant_phone' THEN setting_value END) AS phone,
       MAX(CASE WHEN setting_key='restaurant_email' THEN setting_value END) AS email
     FROM system_settings`
  );
}

/** Deep-merge so older saved CMS JSON still picks up new default fields. */
export function deepMerge(base, override) {
  if (override == null) return base;
  if (Array.isArray(base) || Array.isArray(override)) {
    if (Array.isArray(override) && override.length === 0 && Array.isArray(base) && base.length) return base;
    return override;
  }
  if (typeof base !== 'object' || typeof override !== 'object') {
    if (override === '' && base) return base;
    return override !== undefined && override !== null ? override : base;
  }
  const out = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (k.startsWith('_')) {
      out[k] = v;
      continue;
    }
    out[k] = deepMerge(base[k], v);
  }
  return out;
}

function defaults(base = {}) {
  return {
    brand: {
      businessName: base.name || RESTAURANT.name,
      shortName: RESTAURANT.shortName,
      tagline: RESTAURANT.tagline,
      logo: RESTAURANT.logo,
      favicon: '/favicon.ico',
      email: base.email || RESTAURANT.email,
      phone: base.phone || RESTAURANT.phoneDisplay,
      whatsapp: base.phone || RESTAURANT.whatsappNumber,
      location: base.address || RESTAURANT.address.full,
      mapEmbed: RESTAURANT.mapEmbedSrc,
      social: {
        facebook: RESTAURANT.social.facebook,
        instagram: '',
        tiktok: RESTAURANT.social.tiktok,
      },
    },
    home: {
      heroHeadingLine1: 'रैथाने स्वाद,',
      heroHeadingLine2: 'दाउरे चुलोको मिठास।',
      heroHeadingLine3: '',
      heroDescription: RESTAURANT.intro,
      heroImage: HERO.main.src,
      heroImageAlt: HERO.main.alt,
      heroInsetImage: HERO.inset.src,
      heroInsetAlt: HERO.inset.alt,
      heroBadgeValue: '103+',
      heroBadgeLabel: 'dishes on the menu',
      heroEyebrow: 'Traditional Nepali kitchen · Dine-in & takeaway · Birendranagar-08, Surkhet',
      primaryCta: { label: 'View Menu', href: '/menu' },
      secondaryCta: { label: 'WhatsApp', href: 'whatsapp' },
      tertiaryCta: { label: 'Call', href: 'tel' },

      popularTitle: 'Popular categories',
      popularLead: 'The dishes our counter is known for.',
      popularCategories: POPULAR_CATEGORIES.map((c) => ({
        title: c.title,
        note: c.note || '',
        img: c.img || '',
        href: '/menu',
      })),

      signatureTitle: 'Signature dishes',
      signatureLead: 'Straight from our counter kitchen.',
      signatureItems: SIGNATURE_ITEMS.map((it) => ({
        name: it.name,
        category: it.category || '',
        img: it.img || '',
        href: '/menu',
      })),

      howItWorksTitle: 'How it works',
      howItWorksLead: 'No table service, no waiting on a waiter — just good food, fast.',
      howItWorksSteps: [
        { title: 'Order at the counter', text: 'Pick your dishes and pay right at the counter.' },
        { title: 'Served ready-to-eat', text: 'Biryani, momo, sekuwa and fast food, freshly prepared.' },
        { title: 'Takeaway & delivery', text: 'Or message on WhatsApp to order ahead.' },
      ],

      menuTitle: 'On the menu',
      menuLead: 'Live prices, straight from our counter system.',
      menuCtaLabel: 'Full menu',
      menuCtaHref: '/menu',

      aboutStripTitle: 'Rooted in the warmth of a traditional chulo',
      aboutStripText:
        'In Birendranagar-08, we serve traditional Nepali meals, meat dishes, khaja, breakfast, tea and coffee with the warmth of a daure chulo. Dine in, take away or order ahead.',
      aboutStripImage: STOREFRONT[1]?.src || RESTAURANT.storefront[1],
      aboutStripImageAlt: STOREFRONT[1]?.alt || 'Traditional food at Raithane Daure Chulo',
      aboutStripCtaLabel: 'More about us',
      aboutStripCtaHref: '/about',

      galleryTitle: 'Gallery',
      galleryCtaLabel: 'See more',
      galleryCtaHref: '/gallery',
      galleryLimit: 6,

      findUsTitle: 'Find us',
      findUsLead: 'Birendranagar-08, Surkhet.',

      sections: {
        hero: true,
        popular: true,
        signature: true,
        howItWorks: true,
        menu: true,
        about: true,
        gallery: true,
        findUs: true,
      },
    },
    about: {
      heading: RESTAURANT.name,
      description: RESTAURANT.intro,
      descriptionExtra:
        'Located in Birendranagar-08, Surkhet, we serve traditional Nepali meals alongside meat dishes, khaja, breakfast, tea and coffee. Dine in, take away or order ahead for a meal prepared with local flavour and warm hospitality.',
      images: [STOREFRONT[0]?.src || RESTAURANT.storefront[0], STOREFRONT[1]?.src || RESTAURANT.storefront[1]],
      features: [
        { title: 'Counter service', text: 'Order and pay at the counter — quick and straightforward.' },
        { title: 'Wide menu', text: '103 dishes across 13 categories, from biryani to coffee.' },
        { title: 'Fresh coffee', text: 'Espresso, cappuccino, cold coffee, tea and more.' },
        { title: 'Dine-in & takeaway', text: 'Eat in, take away, or order online for delivery.' },
      ],
      visitHeading: 'Visit us',
      visible: true,
    },
    gallery: {
      heading: 'Gallery',
      lead: 'Food, fire and dining-room photos from Raithane Daure Chulo.',
      items: GALLERY.map((src, i) => ({
        url: src,
        title: '',
        alt: 'Raithane Daure Chulo',
        order: i,
        visible: true,
      })),
    },
    contact: {
      phone: base.phone || RESTAURANT.phoneDisplay,
      whatsapp: RESTAURANT.whatsappNumber,
      email: base.email || RESTAURANT.email,
      location: base.address || RESTAURANT.address.full,
      mapEmbed: RESTAURANT.mapEmbedSrc,
      social: {
        facebook: RESTAURANT.social.facebook,
        instagram: '',
        tiktok: RESTAURANT.social.tiktok,
      },
    },
    seo: {
      title: 'Raithane Daure Chulo | Traditional Nepali Kitchen | Surkhet',
      description: RESTAURANT.intro,
      ogImage: '/raithane/og-cover.jpg',
      canonical: '',
    },
  };
}

export async function ensureCmsSchema(db) {
  await ensureSqliteTable(
    db,
    `CREATE TABLE IF NOT EXISTS cms_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT UNIQUE NOT NULL,
      title TEXT,
      alt TEXT,
      section TEXT,
      width INTEGER,
      height INTEGER,
      size INTEGER,
      uploaded_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  );
}

async function readSetting(db, key) {
  const row = await db.get('SELECT setting_value FROM system_settings WHERE setting_key = ?', [key]);
  if (!row || row.setting_value == null) return null;
  try {
    return JSON.parse(row.setting_value);
  } catch {
    return null;
  }
}

async function writeSetting(db, key, value) {
  const json = JSON.stringify(value);
  const existing = await db.get('SELECT id FROM system_settings WHERE setting_key = ?', [key]);
  if (existing) {
    await db.run('UPDATE system_settings SET setting_value = ?, updated_at = CURRENT_TIMESTAMP WHERE setting_key = ?', [json, key]);
  } else {
    await db.run('INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)', [key, json]);
  }
}

/** Full CMS content with defaults merged in for any unset section. */
export async function getCmsContent(db) {
  const base = (await settingsFallback(db).catch(() => null)) || {};
  const def = defaults(base);
  const out = {};
  for (const section of CMS_SECTIONS) {
    const stored = await readSetting(db, `cms_${section}`);
    out[section] = stored ? deepMerge(def[section], stored) : def[section];
  }

  // Transparently retire the original Kathmandu-era hero copy in existing
  // installations. The normalized values appear in both the website and CMS;
  // the next CMS save persists them without rewriting unrelated content.
  const legacyHero = [
    out.home?.heroHeadingLine1,
    out.home?.heroHeadingLine2,
    out.home?.heroHeadingLine3,
  ].map((value) => String(value || '').trim()).join('|');
  if (legacyHero === 'सस्तो पनि, राम्रो पनि,|छिटो पनि, मिठो पनि.|Cooked with fire, served with heart.') {
    out.home.heroHeadingLine1 = 'रैथाने स्वाद,';
    out.home.heroHeadingLine2 = 'दाउरे चुलोको मिठास।';
    out.home.heroHeadingLine3 = '';
  }
  return out;
}

export async function getCmsSection(db, section) {
  const all = await getCmsContent(db);
  return all[section] || null;
}

export async function setCmsSection(db, section, data, actorId = null) {
  if (!CMS_SECTIONS.includes(section)) {
    throw Object.assign(new Error('Unknown CMS section'), { status: 400 });
  }
  const payload = { ...data, _updatedBy: actorId, _updatedAt: new Date().toISOString() };
  await writeSetting(db, `cms_${section}`, payload);
  return payload;
}

/** Media library ------------------------------------------------------- */
export async function listMedia(db, { section = null } = {}) {
  await ensureCmsSchema(db);
  if (section) {
    return db.all('SELECT * FROM cms_media WHERE section = ? ORDER BY created_at DESC', [section]);
  }
  return db.all('SELECT * FROM cms_media ORDER BY created_at DESC');
}

export async function addMedia(db, { url, title = null, alt = null, section = null, width = null, height = null, size = null, uploaded_by = null }) {
  await ensureCmsSchema(db);
  const res = await db.run(
    `INSERT INTO cms_media (url, title, alt, section, width, height, size, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [url, title, alt, section, width, height, size, uploaded_by]
  );
  return db.get('SELECT * FROM cms_media WHERE id = ?', [res.lastID]);
}

/** True if a media URL is still referenced anywhere in CMS content. */
export async function isMediaReferenced(db, url) {
  const content = await getCmsContent(db);
  return JSON.stringify(content).includes(url);
}

export async function deleteMedia(db, id, { force = false } = {}) {
  await ensureCmsSchema(db);
  const row = await db.get('SELECT * FROM cms_media WHERE id = ?', [id]);
  if (!row) throw Object.assign(new Error('Media not found'), { status: 404 });
  if (!force && (await isMediaReferenced(db, row.url))) {
    throw Object.assign(new Error('This image is still used in published content. Confirm to remove it anyway.'), {
      status: 409,
      referenced: true,
    });
  }
  await db.run('DELETE FROM cms_media WHERE id = ?', [id]);
  return { deleted: true, url: row.url };
}
