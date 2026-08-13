/* ==========================================================================
   RAITHANE DAURE CHULO - SITE CONFIGURATION
   --------------------------------------------------------------------------
   This is the only file you need to edit for contact details, social links
   and the Google Maps location. Everything on every page reads from here.

   Menu items live in js/menu-data.js
   ========================================================================== */

const restaurantConfig = {
  /* --- Identity ---------------------------------------------------------- */
  name: 'Raithane Daure Chulo',
  nepaliName: 'रैथाने दाउरे चुलो',
  tagline: 'Authentic Taste of Surkhet',

  /* --- Contact ----------------------------------------------------------- */
  email: 'rawalsabindra@gmail.com',

  // The number shown in the navbar, hero, CTAs and the floating button.
  // Format: full international number, no spaces, no plus sign in `tel` value.
  primaryPhone: '+9779858038225',

  // Every number, listed on the Contact page. Add or remove freely.
  phones: [
    { number: '+9779858038225', label: 'Primary' },
    { number: '+9779848156659', label: 'Alternate' },
    { number: '+9779814580999', label: 'Alternate' }
  ],

  // WhatsApp number in wa.me format (country code + number, no + or spaces).
  whatsapp: '9779858038225',
  whatsappMessage: 'Namaste, I would like to know more about Raithane Daure Chulo.',

  /* --- Location ---------------------------------------------------------- */
  address: 'Birendranagar-08, Surkhet, Nepal',
  area: 'Gurans, Birendranagar-08',   // neighbourhood / tole, shown on Contact
  city: 'Birendranagar',
  region: 'Surkhet',
  country: 'NP',

  /* --- Google Maps -------------------------------------------------------
     BOTH are empty on purpose. Nothing is guessed.
     Until you fill them in, the site shows a styled address card instead of
     an empty iframe, and the "Get Directions" button falls back to a Maps
     search for the address above.

     mapEmbedUrl  -> Google Maps > Share > Embed a map > copy the src="..." URL
     mapLinkUrl   -> Google Maps > Share > Copy link
     ---------------------------------------------------------------------- */
  mapEmbedUrl: '',
  mapLinkUrl: '',

  /* --- Opening hours -----------------------------------------------------
     Left empty because the real hours were not supplied. Add them as
     { day: 'Sunday - Friday', hours: '7:00 AM - 9:00 PM' } and they will
     render automatically on the Contact page. An empty array hides the block.
     ---------------------------------------------------------------------- */
  hours: [],

  /* --- Social links ------------------------------------------------------
     Empty strings stay hidden. Paste the real profile URL to switch one on.
     ---------------------------------------------------------------------- */
  facebook: '',
  instagram: '',
  tiktok: '',

  /* --- Reviews -----------------------------------------------------------
     Paste your Google review link to activate the "Share Your Experience"
     button. While empty, that button opens WhatsApp instead.
     ---------------------------------------------------------------------- */
  reviewUrl: '',

  /* --- Deployment --------------------------------------------------------
     Replace with your live domain before going public. Used for canonical
     URLs and Open Graph tags in the page <head> blocks.
     ---------------------------------------------------------------------- */
  siteUrl: 'https://www.raithanedaurechulo.com'
};

/* ==========================================================================
   IMAGE FALLBACKS
   --------------------------------------------------------------------------
   Every <img> on this site points at a local file in assets/images/.
   Until you drop the restaurant's real photographs in, those files do not
   exist, so main.js swaps in a temporary photo built from the image's
   data-seed / width / height attributes.

   Once you add the real images, this does nothing at all. To disable the
   temporary photos entirely and show the warm placeholder panel instead,
   set `enabled` to false.
   ========================================================================== */

const imageFallback = {
  enabled: true,
  build: function (seed, width, height) {
    return 'https://picsum.photos/seed/' + encodeURIComponent(seed) +
           '/' + width + '/' + height;
  }
};

/* --- Derived helpers (do not edit) ---------------------------------------- */

const siteLinks = {
  tel: 'tel:' + restaurantConfig.primaryPhone,
  mail: 'mailto:' + restaurantConfig.email,
  whatsapp: 'https://wa.me/' + restaurantConfig.whatsapp +
            '?text=' + encodeURIComponent(restaurantConfig.whatsappMessage),
  directions: restaurantConfig.mapLinkUrl ||
              'https://www.google.com/maps/search/?api=1&query=' +
              encodeURIComponent(restaurantConfig.name + ', ' + restaurantConfig.address)
};

/** Formats +9779858038225 as +977 9858038225 for display. */
function formatPhone(raw) {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.startsWith('977') && digits.length === 13) {
    return '+977 ' + digits.slice(3);
  }
  return raw;
}
