---
name: Raithane Daure Chulo
description: Dhaka loom modernism for a food-first Nepali hospitality experience.
colors:
  forest: "#0d3028"
  forest-deep: "#08251f"
  charcoal: "#151917"
  mineral: "#f1f2ed"
  paper: "#fafbf7"
  vermilion: "#d43b2a"
  vermilion-dark: "#af2d20"
  line: "#d7dbd4"
  muted: "#5d6660"
  on-dark: "#f5f6f1"
  on-dark-muted: "#b8c2bc"
  success: "#226b4a"
  danger: "#b52d24"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.35rem, 5vw, 4.8rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  hero:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.85rem, 3.6vw, 4.15rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 600
    lineHeight: 1
  devanagari:
    fontFamily: "Noto Sans Devanagari, Nirmala UI, sans-serif"
    fontSize: "clamp(1.45rem, 2vw, 2.15rem)"
    fontWeight: 600
    lineHeight: 1.48
    letterSpacing: "0"
rounded:
  compact: "0.6rem"
  control: "0.7rem"
  media: "0.9rem"
  panel: "1rem"
  pill: "9999px"
spacing:
  tight: "0.65rem"
  base: "1rem"
  control-x: "1.12rem"
  section-min: "5.5rem"
  section-max: "8rem"
components:
  button-primary:
    backgroundColor: "{colors.vermilion}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0.75rem 1.12rem"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-dark}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1.12rem"
    height: "48px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.vermilion}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0.375rem 0.875rem"
    height: "44px"
---

# Design System: Raithane Daure Chulo

## Overview

**Creative North Star: "The Modern Dhaka Table"**

Raithane Daure Chulo pairs the precision of a contemporary editorial layout with the material warmth of Nepali food, fire, brass, and woven cloth. Deep forest and charcoal establish gravity; mineral whites keep long pages breathable; vermilion appears as a deliberate action and seam color.

The visual story moves from food to chulo to menu and practical action. Woven geometry is structural: it joins fields, marks transitions, and becomes an operable hinge rather than wallpaper.

**Key Characteristics:**

- Food-led photography with dark, restrained copy rails.
- Asymmetric 12-column compositions and generous section rhythm.
- Compact rectangular controls with clear focus and active states.
- Restrained three-dimensional motion with complete reduced-motion and mobile fallbacks.

## Colors

The palette uses forest and charcoal as grounded anchors, mineral and paper as quiet working surfaces, and vermilion as the single high-energy voice.

### Primary

- **Hearth Vermilion** (`vermilion`): primary actions, active states, focus outlines, icons, and narrow woven accents. Its darker companion handles hover and text-link contrast.

### Secondary

- **Deep Chulo Forest** (`forest-deep`): navigation, story panels, footer structure, and the hero's protected copy rail.
- **Loom Forest** (`forest`): woven geometry and subtle tonal mixtures.

### Neutral

- **Charcoal Iron** (`charcoal`): primary ink and the darkest photographic frame.
- **Mineral Wash** (`mineral`): page canvas and broad breathing fields.
- **Rice Paper** (`paper`): menu, input, and elevated working surfaces.
- **Loom Line** (`line`): quiet dividers and field borders.
- **Stone Text** (`muted`): secondary copy on light surfaces.
- **Firelight / Ash Text** (`on-dark`, `on-dark-muted`): primary and secondary content on forest or charcoal.

**The One Ember Rule.** Vermilion identifies action or a narrow structural accent; it does not become a decorative background pattern.

**The Tonal Field Rule.** Separate major regions with forest, charcoal, mineral, paper, or photography before reaching for shadows.

## Typography

**Display Font:** Archivo (with `ui-sans-serif`, `system-ui`, `sans-serif` fallbacks)  
**Body Font:** Manrope (with `ui-sans-serif`, `system-ui`, `sans-serif` fallbacks)  
**Devanagari Font:** Noto Sans Devanagari (with `Nirmala UI`, `sans-serif` fallbacks)

**Character:** Archivo supplies compact, modern authority; Manrope keeps service copy and ordering controls calm and legible. Noto Sans Devanagari receives its own metrics rather than inheriting Latin tracking.

### Hierarchy

- **Hero** (700, fluid `2.85rem–4.15rem`, 0.92): restaurant name in the first viewport; use a deliberate two-line lockup in the protected copy rail.
- **Display** (700, fluid `2.35rem–4.8rem`, 0.98): section and subpage titles, normally capped near 15 characters per line.
- **Title** (700, `1rem–1.25rem`, tight): dishes, cards, and service-note headings.
- **Body** (400, `1rem`, 1.7–1.8): narrative and supporting copy, generally limited to 48–62 characters per line.
- **Label** (600–750, `0.7rem–0.9rem`): navigation, prices, controls, and compact metadata; uppercase tracking is reserved for menu category metadata.
- **Devanagari** (600, fluid `1.45rem–2.15rem`, 1.48): Nepali hero statement with zero letter-spacing.

**The Script Metrics Rule.** Devanagari always uses the dedicated font and relaxed line-height; never apply Archivo's negative tracking to it.

## Layout

The shared content wrapper is `min(100% - 2rem, 1400px)`, narrowing to `100% - 1.25rem` below 768px. Desktop editorial areas use 12 columns with `0.9rem` gaps; narrative splits favor approximately 36/64 or 40/60 proportions, while menu lists use paired columns.

Section padding scales from `5.5rem` to `8rem`. At 1023px navigation collapses and image grids rebalance. At 767px structural splits become a single column, the hero becomes copy followed by a full-width image, and the fold control disappears. At 430px dense two-column food grids become one column.

**The Food → Fire → Action Rule.** Page hierarchy should first establish appetite, then explain the chulo identity, then expose menu, directions, contact, or ordering actions.

**The Protected Rail Rule.** The desktop hero holds a 56% closed image page plus a 10% folding leaf inside a 66% image field, leaving a protected 34% copy rail. This signature ratio belongs to the hero, not every split layout.

## Elevation & Depth

The system is flat by default and creates depth through tonal fields, photographic overlays, borders, and overlap. Shadows appear only where physicality or hierarchy needs explanation: the folding leaf and draggable seam, the chulo story image, the floating cart, and the cart sheet.

### Shadow Vocabulary

- **Fold leaf** (`-24px 0 44px rgb(0 0 0 / .38)`): describes the hinged image edge.
- **Woven seam** (`-8px 0 26px rgb(0 0 0 / .18), 8px 0 26px rgb(0 0 0 / .22)`): keeps the drag affordance legible across image and copy fields.
- **Story lift** (`0 32px 80px rgb(13 48 40 / .18)`): gives the chulo image one quiet, ambient lift.

**The Physical Cause Rule.** A shadow must communicate folding, floating, or intentional image lift; ordinary cards remain border-defined.

## Shapes

Controls use compact corners (`0.7rem`), major imagery uses restrained soft corners (`0.9rem`), and menu panels reach `1rem`. Pills are limited to filters, count badges, and the floating cart. Woven seams remain square-edged, narrow, and directional; they are not rounded decorative banners.

## Components

### Buttons

- **Shape:** compact rectangle (`0.7rem`) with a minimum 48px target; small navigation actions use 42px.
- **Primary:** vermilion with white type and `0.75rem 1.12rem` padding; hover deepens to dark vermilion and active state compresses slightly.
- **Outline / Light:** transparent with a current-color border; use forest ink on light fields and firelight ink on dark fields.
- **Focus:** a 3px vermilion outline with a 3px offset.

### Chips

- **Style:** 44px minimum pill with a quiet border and paper background.
- **State:** selected chips invert to vermilion with white text and retain `aria-pressed` semantics.

### Cards / Containers

- **Menu cards:** paper surface, `1rem` corners, thin loom-line border, 4:3 food image, and no resting shadow; hover may add a modest shadow.
- **Editorial image cards:** `0.9rem` corners, cover-cropped photography, gradient captions when text overlays an image.
- **Fallback image:** deep forest field with a narrow woven top edge and the dish name; never leave an empty gray panel.

### Inputs / Fields

- **Style:** paper surface, 2px loom-line border, `0.7rem` corners, 44px minimum height, and 16px text on mobile.
- **Focus / Error:** the shared vermilion focus outline remains visible; validation switches the border and message to danger red without relying on color alone.

### Navigation

The sticky 72px forest bar (64px on mobile) uses muted firelight links, a vermilion underline for the current route, and a compact order action. On the homepage desktop hero it overlays the first viewport with a translucent split surface aligned to the image and copy fields, then settles into solid forest when the pinned fold releases. Below 1024px it becomes a 44px menu trigger and a stacked, keyboard-dismissible menu.

### Folding Food Hero

The food image starts as a 56% closed page and 10% folded leaf beside a 34% copy rail. Scroll and an accessible horizontal slider unfold it with restrained perspective; arrow keys adjust the fold. Mobile and reduced-motion modes remove the 3D hinge and preserve all content in a linear composition.

## Do's and Don'ts

### Do:

- **Do** use real food and chulo photography as the dominant visual material.
- **Do** use woven geometry as a seam, hinge, or transition between meaningful fields.
- **Do** keep navigation, controls, and checkout states keyboard accessible with visible focus.
- **Do** preserve single-column mobile flow, persistent ordering access, and reduced-motion behavior.

### Don't:

- **Don't** turn Dhaka motifs into wallpaper, borders around every card, or ornamental filler.
- **Don't** add shadows to ordinary cards; use borders and tonal contrast first.
- **Don't** use vermilion for large passive surfaces except the established visit/action band.
- **Don't** clip display text, force the desktop fold onto mobile, or hide information behind motion.
