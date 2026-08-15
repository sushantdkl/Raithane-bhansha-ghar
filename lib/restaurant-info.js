/**
 * Central factual identity for Raithane Daure Chulo.
 *
 * Client-supplied details only. Do NOT invent opening hours, ratings, GPS
 * coordinates or social URLs — only verified fields belong here. Anything not
 * yet confirmed stays an empty string so the UI can hide it rather than
 * publish a guess.
 */

export const RESTAURANT = {
  name: 'Raithane Daure Chulo',
  shortName: 'Raithane Daure Chulo',
  nepaliName: 'रैथाने दाउरे चुलो',
  tagline: 'Nepali kitchen in Birendranagar, Surkhet',
  intro:
    'Comforting Nepali flavours, freshly prepared food and the warmth of a traditional daure chulo in Birendranagar, Surkhet.',
  address: {
    line: 'Birendranagar-08',
    city: 'Surkhet',
    postalCode: '',
    country: 'Nepal',
    full: 'Birendranagar-08, Surkhet, Nepal',
  },
  // Not surveyed yet. Leave null so directionsHref() falls back to a name
  // search instead of dropping a pin in the wrong place.
  coords: null,
  phoneDisplay: '+977 9858038225',
  phoneE164: '+9779858038225',
  whatsappNumber: '9779858038225',
  /** Every number, for the contact page. The first is the primary. */
  phones: [
    { display: '+977 9858038225', e164: '+9779858038225', label: 'Primary' },
    { display: '+977 9848156659', e164: '+9779848156659', label: 'Alternate' },
    { display: '+977 9814580999', e164: '+9779814580999', label: 'Alternate' },
  ],
  email: 'rawalsabindra@gmail.com',
  social: {
    facebook: '',
    tiktok: '',
  },
  // Paste the Google Maps "Embed a map" src here once confirmed. While empty
  // the contact page shows the address panel instead of a blank iframe.
  mapEmbedSrc: '',
  logo: '/images/logo-mark.svg',
  storefront: ['/images/chicken-roast.jpg', '/images/chicken-chow-mein.jpg'],
};

export function telHref() {
  return `tel:${RESTAURANT.phoneE164}`;
}

export function mailtoHref() {
  return `mailto:${RESTAURANT.email}`;
}

export function whatsappHref(message = `Hello ${RESTAURANT.name}! I'd like to place an order.`) {
  return `https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** External "Open in Google Maps" link. Searches by name when no coords exist. */
export function directionsHref() {
  const q = encodeURIComponent(`${RESTAURANT.name}, ${RESTAURANT.address.full}`);
  const base = `https://www.google.com/maps/search/?api=1&query=${q}`;
  if (!RESTAURANT.coords) return base;
  const { lat, lng } = RESTAURANT.coords;
  return `${base}&center=${lat},${lng}`;
}

/** "Read reviews on Google" — points to the live listing rather than copying reviews. */
export function googleReviewsHref() {
  const q = encodeURIComponent(`${RESTAURANT.name} ${RESTAURANT.address.city}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
