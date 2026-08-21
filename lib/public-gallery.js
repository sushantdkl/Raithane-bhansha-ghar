/**
 * Curated public-site imagery — client-provided local assets only.
 * Client-provided Raithane Daure Chulo photography from public/raithane/.
 */

export const STOREFRONT = [
  { src: '/raithane/restaurant-interior.webp', alt: 'Dining room at Raithane Daure Chulo in Birendranagar, Surkhet' },
  { src: '/raithane/about-food.webp', alt: 'Traditional Nepali food at Raithane Daure Chulo' },
];

/** Hero imagery (distinct from every other section). */
export const HERO = {
  main: { src: '/raithane/hero-food.webp', alt: 'Traditional Nepali thali served at Raithane Daure Chulo' },
  inset: { src: '/raithane/hero-tea.webp', alt: 'Fresh tea served at Raithane Daure Chulo' },
  accents: [
    { src: '/raithane/chulo-fire.webp', alt: '' },
    { src: '/raithane/about-hands.webp', alt: '' },
  ],
};

export const EXPERIENCE = {
  src: '/raithane/daure-chulo.webp',
  alt: 'Traditional wood-fired daure chulo',
};

/** Signature dishes on the home page — all distinct photos. */
export const SIGNATURE_ITEMS = [
  { name: 'Special Thali', img: '/raithane/menu-special-thali.webp', category: 'Nepali meals' },
  { name: 'Chicken Sekuwa', img: '/raithane/menu-chicken-sekuwa.webp', category: 'From the fire' },
  { name: 'Chatamari', img: '/raithane/menu-chatamari.webp', category: 'Newari' },
  { name: 'Momo', img: '/raithane/menu-momo.webp', category: 'Khaja' },
];

/** Popular categories — distinct photos; `img: null` renders a branded tile. */
export const POPULAR_CATEGORIES = [
  { title: 'Nepali Meals', note: 'Dal bhat, dhido & thali', img: '/raithane/serve-nepali-meals.webp' },
  { title: 'Meat Dishes', note: 'Sekuwa, curry & fry', img: '/raithane/serve-meat.webp' },
  { title: 'Khaja', note: 'Momo, chatamari & choila', img: '/raithane/serve-khaja.webp' },
  { title: 'Breakfast', note: 'Fresh starts, made daily', img: '/raithane/serve-breakfast.webp' },
  { title: 'Drinks', note: 'Tea, coffee & lassi', img: '/raithane/serve-drinks.webp' },
];

/** Gallery grid — room + food photos used by the static landing / CMS defaults. */
export const GALLERY = [
  '/raithane/gallery-01.webp',
  '/raithane/gallery-02.webp',
  '/raithane/gallery-03.webp',
  '/raithane/gallery-04.webp',
  '/raithane/gallery-05.webp',
  '/raithane/gallery-06.webp',
  '/raithane/gallery-07.webp',
  '/raithane/gallery-08.webp',
  '/raithane/gallery-09.webp',
  '/raithane/gallery-10.webp',
  '/raithane/gallery-11.webp',
  '/raithane/gallery-12.webp',
  '/raithane/gallery-13.webp',
  '/raithane/gallery-14.webp',
];
