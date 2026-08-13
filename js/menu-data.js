/* ==========================================================================
   RAITHANE DAURE CHULO - MENU DATA
   --------------------------------------------------------------------------
   >>> THIS IS EDITABLE DEMO DATA. REPLACE IT WITH THE REAL MENU. <<<

   The dish names below are common Nepali dishes used to show the layout.
   Every `price` is deliberately `null`, so no invented price is ever shown
   to a customer. A null price renders as "Ask in store" instead.

   To publish real prices, replace null with a number, e.g. price: 250

   FIELDS
     name        (string)  English or transliterated name. Required.
     nepaliName  (string)  Devanagari name. Optional, leave '' to hide.
     category    (string)  Must match one of menuCategories below. Required.
     description (string)  One short line. Required.
     price       (number)  In NPR. Use null while the price is not confirmed.
     image       (string)  Path inside assets/images/. Required.
     seed        (string)  Temporary-photo keyword. Delete once real images
                           are in place, it is only used as a fallback.
     spicy       (boolean) Shows a chilli badge.
     veg         (boolean) Shows a vegetarian badge.
     featured    (boolean) Shows this item in the homepage Featured Menu.
   ========================================================================== */

const menuCategories = [
  'All',
  'Nepali Meals',
  'Meat',
  'Khaja',
  'Breakfast',
  'Drinks'
];

const menuItems = [
  /* --- Nepali Meals ------------------------------------------------------ */
  {
    name: 'Dal Bhat Tarkari',
    nepaliName: 'दाल भात तरकारी',
    category: 'Nepali Meals',
    description: 'The everyday Nepali plate. Rice, lentil soup, seasonal vegetable and pickle.',
    price: null,
    image: 'assets/images/menu-dal-bhat.webp',
    seed: 'nepali-dal-bhat-thali',
    spicy: false,
    veg: true,
    featured: true
  },
  {
    name: 'Raithane Special Thali',
    nepaliName: 'रैथाने विशेष थाली',
    category: 'Nepali Meals',
    description: 'A fuller plate built around local grains and slow cooked sides.',
    price: null,
    image: 'assets/images/menu-special-thali.webp',
    seed: 'nepali-special-thali-set',
    spicy: false,
    veg: false,
    featured: true
  },
  {
    name: 'Dhido with Gundruk',
    nepaliName: 'ढिँडो गुन्द्रुक',
    category: 'Nepali Meals',
    description: 'Traditional millet dhido served with fermented leafy gundruk soup.',
    price: null,
    image: 'assets/images/menu-dhido.webp',
    seed: 'nepali-dhido-gundruk-hills',
    spicy: false,
    veg: true,
    featured: false
  },
  {
    name: 'Vegetable Curry Set',
    nepaliName: 'तरकारी सेट',
    category: 'Nepali Meals',
    description: 'Seasonal vegetables cooked in a light home style curry with rice.',
    price: null,
    image: 'assets/images/menu-veg-set.webp',
    seed: 'nepali-vegetable-curry-set',
    spicy: false,
    veg: true,
    featured: false
  },

  /* --- Meat -------------------------------------------------------------- */
  {
    name: 'Chicken Sekuwa',
    nepaliName: 'कुखुरा सेकुवा',
    category: 'Meat',
    description: 'Marinated chicken grilled over open heat and finished with herbs.',
    price: null,
    image: 'assets/images/menu-chicken-sekuwa.webp',
    seed: 'grilled-chicken-skewers-charcoal',
    spicy: true,
    veg: false,
    featured: true
  },
  {
    name: 'Mutton Curry',
    nepaliName: 'खसीको मासु',
    category: 'Meat',
    description: 'Slow cooked mutton in a deep, warming Nepali masala.',
    price: null,
    image: 'assets/images/menu-mutton-curry.webp',
    seed: 'nepali-mutton-curry-bowl',
    spicy: true,
    veg: false,
    featured: true
  },
  {
    name: 'Buff Choila',
    nepaliName: 'छोयला',
    category: 'Meat',
    description: 'Smoked and spiced meat tossed with mustard oil, garlic and chilli.',
    price: null,
    image: 'assets/images/menu-choila.webp',
    seed: 'newari-choila-spiced-meat',
    spicy: true,
    veg: false,
    featured: false
  },
  {
    name: 'Fish Fry',
    nepaliName: 'माछा फ्राई',
    category: 'Meat',
    description: 'Fresh fish, lightly spiced and fried until crisp at the edges.',
    price: null,
    image: 'assets/images/menu-fish-fry.webp',
    seed: 'crispy-fried-fish-plate',
    spicy: false,
    veg: false,
    featured: false
  },

  /* --- Khaja (snacks) ---------------------------------------------------- */
  {
    name: 'Chicken Momo',
    nepaliName: 'कुखुरा मःम',
    category: 'Khaja',
    description: 'Steamed dumplings served with a roasted tomato and sesame achar.',
    price: null,
    image: 'assets/images/menu-momo.webp',
    seed: 'steamed-momo-dumplings-nepal',
    spicy: true,
    veg: false,
    featured: true
  },
  {
    name: 'Chatamari',
    nepaliName: 'चतामरी',
    category: 'Khaja',
    description: 'Thin rice crepe topped and cooked flat on a hot pan.',
    price: null,
    image: 'assets/images/menu-chatamari.webp',
    seed: 'newari-chatamari-rice-crepe',
    spicy: false,
    veg: false,
    featured: false
  },
  {
    name: 'Aloo Chop',
    nepaliName: 'आलु चप',
    category: 'Khaja',
    description: 'Spiced potato fritters, crisp outside and soft in the middle.',
    price: null,
    image: 'assets/images/menu-aloo-chop.webp',
    seed: 'potato-fritters-snack-plate',
    spicy: true,
    veg: true,
    featured: false
  },
  {
    name: 'Chow Mein',
    nepaliName: 'चाउमिन',
    category: 'Khaja',
    description: 'Stir fried noodles with vegetables. Add chicken or egg on request.',
    price: null,
    image: 'assets/images/menu-chowmein.webp',
    seed: 'nepali-street-chowmein-noodles',
    spicy: false,
    veg: true,
    featured: false
  },

  /* --- Breakfast --------------------------------------------------------- */
  {
    name: 'Sel Roti with Aloo',
    nepaliName: 'सेल रोटी',
    category: 'Breakfast',
    description: 'Ring shaped rice bread served warm with a light potato curry.',
    price: null,
    image: 'assets/images/menu-sel-roti.webp',
    seed: 'nepali-sel-roti-ring-bread',
    spicy: false,
    veg: true,
    featured: true
  },
  {
    name: 'Puri Tarkari',
    nepaliName: 'पुरी तरकारी',
    category: 'Breakfast',
    description: 'Puffed fried bread with a simple morning vegetable curry.',
    price: null,
    image: 'assets/images/menu-puri-tarkari.webp',
    seed: 'puri-bhaji-breakfast-plate',
    spicy: false,
    veg: true,
    featured: false
  },
  {
    name: 'Egg and Toast',
    nepaliName: 'अन्डा र टोस्ट',
    category: 'Breakfast',
    description: 'Eggs cooked to your liking with buttered toast.',
    price: null,
    image: 'assets/images/menu-egg-toast.webp',
    seed: 'eggs-and-toast-breakfast',
    spicy: false,
    veg: false,
    featured: false
  },

  /* --- Drinks ------------------------------------------------------------ */
  {
    name: 'Milk Tea',
    nepaliName: 'दूध चिया',
    category: 'Drinks',
    description: 'Boiled the long way, the way tea is meant to be served.',
    price: null,
    image: 'assets/images/menu-milk-tea.webp',
    seed: 'nepali-milk-tea-glass',
    spicy: false,
    veg: true,
    featured: true
  },
  {
    name: 'Masala Tea',
    nepaliName: 'मसला चिया',
    category: 'Drinks',
    description: 'Black tea infused with cardamom, ginger and warm spice.',
    price: null,
    image: 'assets/images/menu-masala-tea.webp',
    seed: 'masala-chai-spiced-tea',
    spicy: false,
    veg: true,
    featured: false
  },
  {
    name: 'Coffee',
    nepaliName: 'कफी',
    category: 'Drinks',
    description: 'Hot coffee, black or with milk.',
    price: null,
    image: 'assets/images/menu-coffee.webp',
    seed: 'hot-coffee-cup-wooden-table',
    spicy: false,
    veg: true,
    featured: false
  },
  {
    name: 'Lassi',
    nepaliName: 'लस्सी',
    category: 'Drinks',
    description: 'Chilled yoghurt drink, plain or sweet.',
    price: null,
    image: 'assets/images/menu-lassi.webp',
    seed: 'sweet-lassi-yogurt-drink',
    spicy: false,
    veg: true,
    featured: false
  }
];
