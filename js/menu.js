/* ==========================================================================
   RAITHANE DAURE CHULO
   menu.js - renders and filters the menu
   --------------------------------------------------------------------------
   Depends on js/config.js and js/menu-data.js, loaded in that order.

   MARKUP CONTRACT
     <div data-menu-filters></div>          filter buttons are generated here
     <div data-menu-grid                    cards are generated here
          data-menu-mode="featured|all"     featured shows only featured items
          data-menu-limit="6"></div>        optional cap on how many render

   The grid is written once on load. Filtering hides and shows the cards that
   are already in the DOM, so nothing is re-fetched and nothing flickers.
   ========================================================================== */

(function () {
  'use strict';

  const grid = document.querySelector('[data-menu-grid]');
  if (!grid || typeof menuItems === 'undefined') return;

  const filterWrap = document.querySelector('[data-menu-filters]');
  const mode  = grid.dataset.menuMode || 'all';
  const limit = parseInt(grid.dataset.menuLimit, 10) || Infinity;

  /* --- Icons ---------------------------------------------------------------
     Two inline glyphs used by the badges. Kept here rather than repeated
     across every card in the markup. */
  const ICON_LEAF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="11" height="11"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>';
  const ICON_FLAME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="11" height="11"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/></svg>';

  /** Escapes text before it goes into innerHTML. */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * A null price is never rendered as a number and never as "undefined".
   * It becomes an honest prompt to ask, until real prices are added to
   * js/menu-data.js.
   */
  function priceMarkup(price) {
    if (typeof price === 'number' && isFinite(price) && price > 0) {
      return '<p class="menu-card-price">Rs. ' + price + '</p>';
    }
    return '<p class="menu-card-price menu-card-price--ask">Ask in store</p>';
  }

  function cardMarkup(item, index) {
    const tags = [];
    if (item.veg)   tags.push('<span class="tag tag--veg">' + ICON_LEAF + 'Veg</span>');
    if (item.spicy) tags.push('<span class="tag tag--spicy">' + ICON_FLAME + 'Spicy</span>');

    const nepali = item.nepaliName
      ? '<span class="deva">' + esc(item.nepaliName) + '</span>'
      : '';

    return [
      '<article class="menu-card" data-category="' + esc(item.category) + '" style="--card-index:' + index + '">',
        '<div class="menu-card-media">',
          '<img src="' + esc(item.image) + '"',
              ' alt="' + esc(item.name) + ', served at Raithane Daure Chulo"',
              ' width="640" height="480" loading="lazy" decoding="async"',
              ' data-seed="' + esc(item.seed || item.name) + '">',
        '</div>',
        '<div class="menu-card-head">',
          '<h3 class="menu-card-name">' + esc(item.name) + nepali + '</h3>',
          priceMarkup(item.price),
        '</div>',
        '<p class="menu-card-desc">' + esc(item.description) + '</p>',
        (tags.length ? '<div class="menu-tags">' + tags.join('') + '</div>' : ''),
      '</article>'
    ].join('');
  }

  /* --- Build the grid ------------------------------------------------------ */

  const source = (mode === 'featured'
    ? menuItems.filter((item) => item.featured)
    : menuItems
  ).slice(0, limit);

  if (!source.length) {
    grid.innerHTML =
      '<div class="menu-empty">' +
        '<h3>The menu is being updated</h3>' +
        '<p>Call us and we will tell you what is cooking today.</p>' +
        '<a class="btn btn--primary" href="' + siteLinks.tel + '">Call the restaurant</a>' +
      '</div>';
    return;
  }

  grid.innerHTML = source.map(cardMarkup).join('');

  /* --- Filters -------------------------------------------------------------
     Only rendered where the markup asks for them, which is menu.html. */

  if (!filterWrap || typeof menuCategories === 'undefined') return;

  // A category is only offered if something in the data actually uses it.
  const available = menuCategories.filter((category) =>
    category === 'All' || source.some((item) => item.category === category)
  );

  filterWrap.innerHTML = available.map((category, i) =>
    '<button type="button" class="menu-filter" data-filter="' + esc(category) + '"' +
    ' aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + esc(category) + '</button>'
  ).join('');

  const buttons = Array.from(filterWrap.querySelectorAll('.menu-filter'));
  const cards = Array.from(grid.querySelectorAll('.menu-card'));

  // Announces the result count to screen readers after each filter change.
  const live = document.querySelector('[data-menu-live]');

  const emptyState = document.createElement('div');
  emptyState.className = 'menu-empty is-hidden';
  emptyState.innerHTML =
    '<h3>Nothing here yet</h3>' +
    '<p>This part of the menu is still being prepared. Try another category.</p>' +
    '<button type="button" class="btn btn--ghost" data-filter-reset>Show the full menu</button>';
  grid.appendChild(emptyState);

  function apply(category) {
    let shown = 0;

    cards.forEach((card) => {
      const match = category === 'All' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !match);
      if (match) {
        card.style.setProperty('--card-index', shown);
        shown += 1;
      }
    });

    emptyState.classList.toggle('is-hidden', shown > 0);

    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });

    if (live) {
      live.textContent = shown + (shown === 1 ? ' dish' : ' dishes') +
                         (category === 'All' ? ' on the menu' : ' in ' + category);
    }
  }

  filterWrap.addEventListener('click', (event) => {
    const button = event.target.closest('.menu-filter');
    if (button) apply(button.dataset.filter);
  });

  grid.addEventListener('click', (event) => {
    if (event.target.closest('[data-filter-reset]')) apply('All');
  });
})();
