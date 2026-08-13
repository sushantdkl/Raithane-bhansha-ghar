# Raithane Daure Chulo

रैथाने दाउरे चुलो · Birendranagar-08, Surkhet, Nepal

A static website. Plain HTML, CSS and JavaScript, no build step, no Node
server, no framework. Copy the folder onto any host and it runs.

---

## 1. Project structure

```
raithane-daure-chulo/
│
├── index.html              Homepage
├── menu.html               Full menu with category filters
├── about.html              Our Story
├── gallery.html            Photo gallery with lightbox
├── contact.html            Contact details, form and map
│
├── css/
│   ├── style.css           Design tokens, layout, every component
│   ├── responsive.css      All breakpoints, loaded after style.css
│   └── animations.css      Keyframes, scroll reveal, reduced motion
│
├── js/
│   ├── config.js           >>> EDIT THIS for phones, email, social, map
│   ├── menu-data.js        >>> EDIT THIS for dishes and prices
│   ├── main.js             Navigation, gallery, lightbox, form, config binding
│   └── menu.js             Renders and filters the menu from menu-data.js
│
├── assets/
│   ├── images/             >>> PUT PHOTOGRAPHS HERE (see its README.md)
│   ├── icons/              Spare folder for any icon files you add
│   └── logo/               logo-mark.svg, plus your real logo when you have one
│
├── favicon.ico             Browser tab icon, 32x32
├── favicon.svg             Browser tab icon, scalable
├── robots.txt              Search engine instructions
└── sitemap.xml             Page list for Google
```

---

## 2. The important files

**`js/config.js`** is the control panel. Phone numbers, email, address,
WhatsApp, social links and the Google Maps URL all live here and nowhere else.
Every page reads from it at load time. Change a number once and it updates in
the navbar, the hero, the contact section, the footer, the floating button and
the structured data.

**`js/menu-data.js`** is the menu. One JavaScript object per dish. Add,
remove or reorder freely.

**`css/style.css`** starts with a `:root` block of design tokens. Colours,
fonts, spacing, corner radius and shadows are all defined once there. Changing
`--color-accent` restyles every button, link and highlight on the site.

**`js/main.js`** handles everything shared: the sticky navbar, the mobile
drawer, scroll reveals, the hero depth effect, the gallery lightbox, form
validation and the image fallbacks. It never attaches a scroll listener,
which is why the page stays smooth on cheap phones.

---

## 3. Where photographs go

`assets/images/`. That folder has its own **README.md** listing every file
name, the size it should be, and what it should show. Use the exact file names
and nothing else needs changing.

Until real photographs are added, missing images are filled in with temporary
stock photos so the layout can be reviewed. Replace them before the site goes
public.

---

## 4. Editing the menu and prices

Open **`js/menu-data.js`**. Each dish looks like this:

```js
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
}
```

- **`price`** is `null` on every dish right now, because no real prices were
  supplied. A `null` price displays as **"Ask in store"**. It never shows a
  made up number and never shows "undefined".
  To publish a price, replace `null` with a number: `price: 280` renders as
  `Rs. 280`.
- **`category`** must be one of the names in the `menuCategories` list at the
  top of the same file. Those names are also the filter buttons.
- **`featured: true`** puts the dish in the "From the Kitchen" section on the
  homepage. That section shows the first six featured dishes.
- **`spicy`** and **`veg`** add the small badges.
- The dish names currently in the file are **example data** using common Nepali
  dishes. Replace them with what you actually cook.

Once you set real prices, delete the paragraph at the bottom of `menu.html`
that starts "Prices change with the season".

---

## 5. Changing phone numbers

Open **`js/config.js`**:

```js
primaryPhone: '+9779858038225',      // shown in the navbar, hero and CTAs

phones: [                            // the full list on the Contact page
  { number: '+9779858038225', label: 'Primary' },
  { number: '+9779848156659', label: 'Alternate' },
  { number: '+9779814580999', label: 'Alternate' }
],

whatsapp: '9779858038225',           // no plus sign, no spaces
```

Write the number with the country code and no spaces. It is formatted for
display automatically, so `+9779858038225` appears as `+977 9858038225`.

`whatsapp` is separate because wa.me links use a different format. If you
change the primary phone, change the WhatsApp number to match.

---

## 6. Adding social links

Same file, **`js/config.js`**:

```js
facebook: '',
instagram: '',
tiktok: '',
```

Paste the full profile URL between the quotes:

```js
facebook: 'https://www.facebook.com/yourpage',
```

An empty string means that icon is **removed from the page entirely**, so no
dead link is ever shown. While all three are empty, the footer shows a short
line explaining the pages are not live yet. Fill in one and that line
disappears on its own.

---

## 7. Adding the Google Maps location

Same file, **`js/config.js`**:

```js
mapEmbedUrl: '',
mapLinkUrl: '',
```

**To get `mapEmbedUrl`:** open Google Maps, find the restaurant, click
**Share**, choose the **Embed a map** tab, copy the long link inside
`src="..."` and paste only that link between the quotes.

**To get `mapLinkUrl`:** on the same Share panel use the **Send a link** tab
and copy the short link.

While both are empty the map section shows a styled panel with the address,
and the Get Directions button falls back to a Google Maps search for
"Raithane Daure Chulo, Birendranagar-08, Surkhet, Nepal". Nothing is broken
and no coordinate is guessed.

**Opening hours** work the same way, just below in the same file:

```js
hours: [],
```

becomes

```js
hours: [
  { day: 'Sunday to Friday', hours: '7:00 AM to 9:00 PM' },
  { day: 'Saturday', hours: '8:00 AM to 8:00 PM' }
],
```

While the array is empty the hours block removes itself from the page.

---

## 8. Deploying to cPanel

1. Log in to cPanel and open **File Manager**.
2. Go into **`public_html`**. If there is a default `index.html` or a
   "coming soon" page in there already, delete it.
3. Click **Upload**. Upload the whole project as a single **.zip** file.
   To make the zip: select all the files and folders in this project (not the
   parent folder itself), right click, Send to, Compressed folder.
4. Back in File Manager, right click the uploaded zip and choose **Extract**.
   Make sure `index.html` ends up directly inside `public_html`, not inside a
   sub folder. If it lands in a sub folder, move everything up one level.
5. Delete the zip file.
6. Visit your domain. The site should be live immediately.

**Before you upload, change the domain in five places.** Every page has this
line near the top, and there are matching `og:url` and `twitter` lines:

```html
<link rel="canonical" href="https://www.raithanedaurechulo.com/">
```

Also update the domain in `robots.txt`, in `sitemap.xml`, and in the
`siteUrl` field of `js/config.js`.

**Turn on HTTPS.** In cPanel, find **SSL/TLS Status** and run AutoSSL, which
is free. Then in **Domains**, switch on **Force HTTPS Redirect**.

**Tell Google about the site.** Go to Google Search Console, add the domain,
and submit `https://yourdomain.com/sitemap.xml`. Separately, create a free
Google Business Profile for the restaurant, which matters far more than the
website for local searches in Surkhet.

### Other hosts

The same folder works unchanged on Netlify, Cloudflare Pages and GitHub Pages.
For Netlify or Cloudflare Pages, drag the folder onto their dashboard, leave
the build command empty and set the publish directory to `/`.

---

## 9. Things deliberately left blank

Nothing on this site was invented. These are empty because the real
information was not supplied, and each one degrades gracefully:

| Item | Where to add it |
|---|---|
| Menu prices | `js/menu-data.js`, the `price` field |
| Real dish names | `js/menu-data.js` |
| Opening hours | `js/config.js`, `hours` |
| Google Maps location | `js/config.js`, `mapEmbedUrl` and `mapLinkUrl` |
| Facebook, Instagram, TikTok | `js/config.js` |
| Customer reviews | Not built. See below. |
| Photographs | `assets/images/` |
| Logo image | `assets/logo/`, then swap the text lockup in the navbar |

There are **no invented reviews, no star ratings, no founding year and no
awards** anywhere in the code. The homepage has a section inviting customers
to share their experience instead. When you have genuine reviews with the
customer's permission, that section is the place for them.

Business registration details, PAN, and any government document information
are deliberately not published anywhere on this site.

---

## 10. Notes for whoever maintains this next

- **The navbar and footer are repeated in each HTML file.** That is normal for
  a static site with no build step. If you change a navigation link, change it
  in all five pages. Search for `nav-links` to find them.
- **One accent colour.** `--color-accent` is the burnt clay used for every
  button, link and highlight. Gold (`--color-gold`) is reserved for hairlines
  and a few small details. Adding a third accent will break the look.
- **One corner radius system.** 3px for inputs and badges, 6px for buttons and
  cards, 10px for image frames. Fully round is used only for icon only
  circular controls, which is the lightbox arrows and nothing else.
- **Animations respect `prefers-reduced-motion`.** If a visitor has reduced
  motion switched on, everything snaps to its final state. Test this before
  adding any new animation.
- **No scroll event listeners.** Scroll aware behaviour uses
  IntersectionObserver, and the parallax uses CSS scroll driven animation. If
  you add `window.addEventListener('scroll', ...)` you will undo the smooth
  scrolling on low end phones.
- **Fonts load from Google Fonts.** If the restaurant ever needs the site to
  work without an internet connection to Google, download the three families,
  put them in `assets/fonts/`, and replace the `<link>` in each page head with
  local `@font-face` rules.
