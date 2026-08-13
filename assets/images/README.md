# Where the restaurant photographs go

Drop the real photographs into **this folder**, using exactly the file names
below. Nothing else needs editing. The moment a file exists, the site uses it
and the temporary photo disappears.

Save as **.webp** (Squoosh.app or `cwebp` will convert a JPG for free).
Quality 78 to 82 is plenty. Keep every file under about 250 KB.

The sizes below are the aspect ratios the layout reserves. Larger is fine,
the browser scales it down. Smaller will look soft.

---

## Priority 1, the pictures people see first

| File | Size | What it should show |
|---|---|---|
| `hero-food.webp` | 900 x 900 | The best looking plate you serve, shot from directly above on a plain surface. This is the first thing a visitor sees, so it is worth doing properly. |
| `hero-tea.webp` | 400 x 400 | A glass of hot tea, close up. Appears as the small floating circle in the hero. |
| `chulo-fire.webp` | 1600 x 1000 | The wood fire or the chulo burning. Used dark and dimmed as a full width background, so it does not need to be perfectly sharp. |
| `og-cover.jpg` | 1200 x 630 | **JPG, not webp.** The picture that appears when someone shares the site link on Facebook, WhatsApp or Viber. |

## Priority 2, the story and category pictures

| File | Size | What it should show |
|---|---|---|
| `about-food.webp` | 800 x 1000 | Several dishes laid out together, portrait orientation. |
| `about-hands.webp` | 500 x 500 | Hands working in the kitchen, shaping or cooking. |
| `daure-chulo.webp` | 500 x 500 | The chulo itself with a pot on it. |
| `restaurant-interior.webp` | 800 x 1000 | The dining room, portrait orientation, ideally with warm light. |
| `serve-nepali-meals.webp` | 700 x 900 | A full Nepali meal. Portrait, this is the large tile. |
| `serve-meat.webp` | 700 x 500 | A meat dish. |
| `serve-khaja.webp` | 700 x 500 | Momo or another afternoon snack. |
| `serve-breakfast.webp` | 700 x 500 | A breakfast plate. |
| `serve-drinks.webp` | 700 x 500 | Tea or coffee being poured. |

Note: the five `serve-*` pictures get a dark gradient over the bottom half so
white text can sit on them. Avoid anything important in the lower third.

## Priority 3, the gallery

`gallery-01.webp` through `gallery-14.webp`, roughly 800px wide.

Mixed heights are good, the gallery is a masonry layout and looks better when
the pictures are not all the same shape. Current assignment:

| File | Size | Category shown in the filter |
|---|---|---|
| `gallery-01.webp` | 800 x 1000 | Food |
| `gallery-02.webp` | 800 x 600 | Restaurant |
| `gallery-03.webp` | 800 x 900 | Kitchen |
| `gallery-04.webp` | 800 x 700 | Food |
| `gallery-05.webp` | 800 x 1000 | Moments |
| `gallery-06.webp` | 800 x 600 | Food |
| `gallery-07.webp` | 800 x 800 | Kitchen |
| `gallery-08.webp` | 800 x 900 | Moments |
| `gallery-09.webp` | 800 x 600 | Restaurant |
| `gallery-10.webp` | 800 x 900 | Food |
| `gallery-11.webp` | 800 x 600 | Kitchen |
| `gallery-12.webp` | 800 x 1000 | Restaurant |
| `gallery-13.webp` | 800 x 700 | Moments |
| `gallery-14.webp` | 800 x 800 | Food |

If a photograph does not match its slot, change the `alt` text and the
`data-category` on that line in `gallery.html`. Both are on the same line.

## Priority 4, the menu

One picture per dish, 640 x 480, named after the dish:

```
menu-dal-bhat.webp        menu-special-thali.webp   menu-dhido.webp
menu-veg-set.webp         menu-chicken-sekuwa.webp  menu-mutton-curry.webp
menu-choila.webp          menu-fish-fry.webp        menu-momo.webp
menu-chatamari.webp       menu-aloo-chop.webp       menu-chowmein.webp
menu-sel-roti.webp        menu-puri-tarkari.webp    menu-egg-toast.webp
menu-milk-tea.webp        menu-masala-tea.webp      menu-coffee.webp
menu-lassi.webp
```

These file names are set in `js/menu-data.js`. If you rename a dish, update
its `image:` line there to match.

---

## While the real photographs are missing

The site is not showing grey boxes. Any picture that fails to load is replaced
with a temporary stock photograph, chosen from the `data-seed` keyword on that
image. Those are placeholders for development only. **Replace them before the
site is handed to customers**, both because they are not your restaurant and
because you should not publish images you do not have rights to.

To turn the temporary photographs off entirely, open `js/config.js` and set:

```js
const imageFallback = {
  enabled: false,
  ...
};
```

Any missing picture then shows a warm textured panel with its caption instead,
which still looks deliberate.

Once every real photograph is in place you can delete every `data-seed`
attribute, though leaving them costs nothing.
