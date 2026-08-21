---
version: 1
slug: "app-public-page-jsx"
primary_target: "app/(public)/page.jsx"
related_targets: ["app/(public)/layout.jsx","app/(public)/menu/page.jsx","app/(public)/gallery/page.jsx","app/(public)/about/page.jsx","app/(public)/contact/page.jsx","components/public/public-shell.jsx","components/public/menu-browser.jsx"]
---

# Public site redesign

- Scope: `/`, `/menu`, `/gallery`, `/about`, `/contact`, and the shared public shell.
- Visitor mode: Persuade, with menu ordering remaining an Operate surface.
- Audience: local diners and visitors choosing where and what to eat in Birendranagar, Surkhet.
- Job: establish trust and appetite quickly, then move visitors to online ordering, the live menu, directions, or contact.
- Preserve: every route, CMS field, live menu/order behavior, contact action, metadata, accessibility affordance, and real restaurant identity.
- Direction: Dhaka loom modernism. Deep forest, charcoal, mineral white, and one vermilion accent; modern grotesk typography; restrained woven geometry; authentic food and chulo imagery.
- Approved composition: `.impeccable/mocks/composition-b.png`, combined with the fire story section from `.impeccable/mocks/composition-a.png`.
- Memorable moment: an editorial food-led first viewport with a dark information rail, followed by a quiet full-width fire-and-chulo story passage.
- Mobile: strict single column, persistent ordering access, no clipped display text, no horizontal overflow.

## Fidelity inventory

| Ingredient | Commitment | Medium |
| --- | --- | --- |
| Navigation | One line on desktop, compact mobile drawer, current-route state | Semantic HTML/CSS and Lucide, preserving the project icon family |
| First viewport | Food image occupies the larger field; dark information rail holds name, Nepali headline, short copy, and two actions | Existing/generated raster plus semantic HTML/CSS |
| Dhaka seam | Narrow structural woven edge between major fields, never decorative wallpaper | Authored CSS geometry |
| Fire story | Wide, quiet image-led passage with short CMS-backed story content | Generated raster based on the existing chulo reference plus semantic HTML/CSS |
| Signature dishes | Asymmetric image grid with one dominant item and supporting dishes | Existing real menu photography, responsive CSS grid |
| Remaining home sections | Varied editorial layouts using real CMS content and imagery | Semantic HTML/CSS and existing assets |
| Menu | High-scan live menu and checkout retaining every order state and validation | Existing React behavior with redesigned CSS |
| Gallery | Responsive masonry-like editorial grid, functional image viewing only if already supported | Existing real gallery assets and semantic HTML/CSS |
| About/contact | Same world with strong image fields, readable copy, address and contact actions | Existing assets, CMS data, semantic HTML/CSS |
| Motion | One orchestrated reveal system for hierarchy; tactile control feedback | Existing client motion component and CSS, reduced-motion safe |
