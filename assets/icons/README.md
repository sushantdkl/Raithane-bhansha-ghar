# Icons

This folder is intentionally empty.

Every icon on the site is an inline SVG in the markup, drawn at a consistent
24x24 viewBox with a 1.6 to 1.8 stroke width. Keeping them inline means no
extra network request and no icon font to load, which is why the pages are
small.

Use this folder only if you later add icon files that need to be referenced by
URL, for example an `apple-touch-icon.png` or a PWA manifest icon set.

The restaurant's logo mark lives in `../logo/logo-mark.svg`.
