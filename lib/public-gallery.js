/**
 * Curated public-site imagery, drawn from two libraries.
 *
 *   /images/raithane/*   Nepali dishes and the wood-fire kitchen: dal bhat,
 *                        thali, sekuwa, momo, sel roti, gundruk, the chulo.
 *                        Used wherever the subject must read as Nepali.
 *
 *   /images/*            The restaurant's existing photo library: drinks,
 *                        desserts, fried snacks, burgers, coffee. Used for
 *                        everything that is not a specifically Nepali dish.
 *
 * TWO WARNINGS FOR WHOEVER EDITS THIS:
 *
 * 1. File names in /images do NOT describe their contents. `bhatmas-sadheko.jpg`
 *    is a pizza; `black-coffee.jpg` is cocktails; `mutton-soup.jpg` is pumpkin
 *    soup. Only 33 of those 91 files are distinct images. Every pick below was
 *    made by looking at the picture, and the alt text describes the real
 *    subject. Never swap one by file name alone.
 *
 * 2. /images/raithane/* are stand-ins, credited in CREDITS.md. Replace them
 *    with the restaurant's own photographs (same file names) and delete that
 *    file.
 */

const NP = '/images/raithane';   // authentic Nepali subjects
const LIB = '/images';           // the existing photo library

export const STOREFRONT = [
  { src: `${NP}/restaurant-interior.webp`, alt: 'The dining room at Raithane Daure Chulo, Birendranagar' },
  { src: `${NP}/contact-restaurant.webp`, alt: 'The kitchen at work, preparing food to order' },
];

/** Hero composition. Main dish sits inside the roundel; inset floats over it. */
export const HERO = {
  main: { src: `${NP}/hero-food.webp`, alt: 'A Nepali meal of rice, curry, greens and pickle' },
  inset: { src: `${NP}/hero-tea.webp`, alt: 'A glass of hot Nepali milk tea' },
  /** Small circular accents that float around the roundel. */
  accents: [
    { src: `${NP}/gallery-04.webp`, alt: 'Steamed momo with a roasted tomato achar' },
    { src: `${NP}/menu-momo.webp`, alt: 'Steamed momo with tomato achar' },
  ],
};

/** Signature dishes — Nepali plates, plus one from the existing library. */
export const SIGNATURE_ITEMS = [
  { name: 'Dal Bhat Tarkari', img: `${NP}/menu-dal-bhat.webp`, category: 'Nepali Meals' },
  { name: 'Chicken Sekuwa', img: `${NP}/menu-chicken-sekuwa.webp`, category: 'Meat' },
  { name: 'Chicken Momo', img: `${NP}/menu-momo.webp`, category: 'Khaja' },
  { name: 'Chicken Chilly', img: `${LIB}/chicken-chilly.jpg`, category: 'Snacks' },
];

/** Popular categories — Nepali food from /raithane, drinks from the library. */
export const POPULAR_CATEGORIES = [
  { title: 'Nepali Meals', note: 'Dal bhat & thali', img: `${NP}/serve-nepali-meals.webp` },
  { title: 'Meat', note: 'Sekuwa & curry', img: `${NP}/serve-meat.webp` },
  { title: 'Khaja', note: 'Momo & snacks', img: `${NP}/serve-khaja.webp` },
  { title: 'Tea & Coffee', note: 'Hot drinks', img: `${LIB}/black-tea.jpg` },
];

/** Gallery — Nepali food and kitchen first, then the wider library. */
export const GALLERY = [
  `${NP}/gallery-01.webp`,   // thali
  `${NP}/gallery-03.webp`,   // pot over the fire
  `${NP}/gallery-04.webp`,   // momo with achar
  `${NP}/gallery-05.webp`,   // sharing a meal
  `${NP}/gallery-06.webp`,   // grilled meat
  `${NP}/gallery-08.webp`,   // pouring tea
  `${NP}/gallery-10.webp`,   // gundruk
  `${NP}/gallery-11.webp`,   // bread on the tawa
  `${NP}/gallery-14.webp`,   // sel roti
  `${LIB}/chicken-lollipop.jpg`,
  `${LIB}/chicken-manchow-soup.jpg`,
  `${LIB}/coke-fanta-sprite-soda.jpg`,
  `${LIB}/black-forest-1-lb.jpg`,
  `${LIB}/butterscotch-ice-cream.jpg`,
];

/** Cinematic full-width imagery for the Daure Chulo experience section. */
export const EXPERIENCE = {
  src: `${NP}/chulo-fire.webp`,
  alt: '',
};
