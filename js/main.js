/* ==========================================================================
   RAITHANE DAURE CHULO
   main.js - shared behaviour for every page
   --------------------------------------------------------------------------
   Depends on js/config.js, which must be loaded first.

   Modules
     01  Utilities
     02  Config binding
     03  Image fallbacks
     04  Navigation
     05  Mobile drawer
     06  Scroll reveal
     07  Hero depth
     08  Map
     09  Social links
     10  Gallery and lightbox
     11  Contact form
     12  Footer year

   No scroll event listener is registered anywhere in this file. Scroll aware
   behaviour uses IntersectionObserver, and parallax uses CSS scroll-driven
   animation where the browser supports it.
   ========================================================================== */

(function () {
  'use strict';

  /* ======================================================================
     01  UTILITIES
     ====================================================================== */

  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /**
   * matchMedia with a safe fallback. Every browser this site targets has it,
   * but reading it at module level means one missing API would take the whole
   * script down and leave the page without navigation. Not worth the risk.
   */
  function mq(query) {
    if (typeof window.matchMedia === 'function') return window.matchMedia(query);
    return { matches: false, addEventListener() {}, addListener() {} };
  }

  const prefersReducedMotion = mq('(prefers-reduced-motion: reduce)');

  /** Elements that can hold keyboard focus, used by the drawer and lightbox. */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), ' +
                    'textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /** Locks page scroll without letting the layout shift sideways. */
  const scrollLock = {
    count: 0,
    on() {
      this.count += 1;
      document.body.classList.add('is-locked');
    },
    off() {
      this.count = Math.max(0, this.count - 1);
      if (this.count === 0) document.body.classList.remove('is-locked');
    }
  };

  /** Keeps Tab inside a container while it is open. */
  function trapFocus(container, event) {
    const items = $$(FOCUSABLE, container).filter((el) => el.offsetParent !== null);
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ======================================================================
     02  CONFIG BINDING
     ----------------------------------------------------------------------
     Markup declares what it needs, this fills it in. That way phone numbers
     and the email address only ever live in js/config.js.

       data-config="phone"        primary number, formatted for reading
       data-config="phone-raw"    primary number, unformatted
       data-config="email"        email address
       data-config="address"      street address
       data-config="name"         restaurant name
       data-config="nepali-name"  Devanagari name
       data-config-href="tel"     sets href to the tel: link
       data-config-href="mail"    sets href to the mailto: link
       data-config-href="wa"      sets href to the WhatsApp link
       data-config-href="map"     sets href to the directions link
     ====================================================================== */

  function bindConfig() {
    const text = {
      'name': restaurantConfig.name,
      'nepali-name': restaurantConfig.nepaliName,
      'phone': formatPhone(restaurantConfig.primaryPhone),
      'phone-raw': restaurantConfig.primaryPhone,
      'email': restaurantConfig.email,
      'address': restaurantConfig.address,
      'area': restaurantConfig.area
    };

    $$('[data-config]').forEach((el) => {
      const value = text[el.dataset.config];
      if (value) el.textContent = value;
    });

    const hrefs = {
      'tel': siteLinks.tel,
      'mail': siteLinks.mail,
      'wa': siteLinks.whatsapp,
      'map': siteLinks.directions
    };

    $$('[data-config-href]').forEach((el) => {
      const value = hrefs[el.dataset.configHref];
      if (value) el.setAttribute('href', value);
    });

    // The phone list on the Contact page is built from the config array.
    const phoneList = $('[data-phone-list]');
    if (phoneList) {
      phoneList.innerHTML = '';
      restaurantConfig.phones.forEach((entry, index) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = 'tel:' + entry.number;
        a.textContent = formatPhone(entry.number);
        if (index > 0) a.className = 'contact-value-sub';
        li.appendChild(a);
        phoneList.appendChild(li);
      });
    }

    // Opening hours render only when real hours have been added to the config.
    // While the array is empty every hours block removes itself, so no page
    // ever shows an empty panel or invented times.
    $$('[data-hours]').forEach((block) => {
      if (!restaurantConfig.hours.length) {
        block.remove();
        return;
      }

      const list = document.createElement('ul');
      list.className = 'hours-list';

      restaurantConfig.hours.forEach((row) => {
        const li = document.createElement('li');
        const day = document.createElement('span');
        const time = document.createElement('strong');
        day.textContent = row.day;
        time.textContent = row.hours;
        li.append(day, time);
        list.appendChild(li);
      });

      block.appendChild(list);
    });
  }

  /* ======================================================================
     03  IMAGE FALLBACKS
     ----------------------------------------------------------------------
     Every photo points at a local file. Until the restaurant's own images
     are dropped into assets/images/, those files are missing, so a temporary
     photo is substituted using the image's data-seed attribute.

     Once real images exist this code never runs. If a fallback also fails,
     the surrounding frame keeps its warm gradient and shows a caption rather
     than a broken icon.
     ====================================================================== */

  function handleImageError(event) {
    const img = event.target;
    if (img.tagName !== 'IMG') return;

    // Second failure. Give up gracefully.
    if (img.dataset.fallbackApplied === 'true') {
      img.style.display = 'none';
      const frame = img.closest('.frame, .menu-card-media, .serve-card, .gallery-item, ' +
                                '.hero-plate, .hero-cup, .story-media-inset');
      if (frame && !frame.dataset.emptyLabel) {
        frame.classList.add('is-empty');
        frame.dataset.emptyLabel = img.alt || 'Photograph coming soon';
      }
      return;
    }

    if (!imageFallback.enabled || !img.dataset.seed) {
      img.dataset.fallbackApplied = 'true';
      handleImageError(event);
      return;
    }

    img.dataset.fallbackApplied = 'true';
    // srcset would win over src, so it has to go before the swap.
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.src = imageFallback.build(
      img.dataset.seed,
      img.getAttribute('width') || 800,
      img.getAttribute('height') || 600
    );
  }

  // Capture phase, because the error event does not bubble.
  document.addEventListener('error', handleImageError, true);

  /* ======================================================================
     04  NAVIGATION
     ====================================================================== */

  function initNav() {
    const nav = $('.site-nav');
    if (!nav) return;

    // A one pixel sentinel above the nav tells us when the page has scrolled,
    // without registering a scroll listener.
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;height:1px;width:1px;pointer-events:none;';
    document.body.prepend(sentinel);

    const observer = new IntersectionObserver(
      ([entry]) => nav.classList.toggle('is-stuck', !entry.isIntersecting),
      { rootMargin: '-8px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(sentinel);

    // Marks the current page in both the bar and the drawer.
    const path = window.location.pathname.split('/').pop() || 'index.html';
    $$('.nav-link, .nav-drawer-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('tel:')) return;
      if (href === path || (path === 'index.html' && href === './')) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ======================================================================
     05  MOBILE DRAWER
     ====================================================================== */

  function initDrawer() {
    const toggle = $('.nav-toggle');
    const drawer = $('.nav-drawer');
    if (!toggle || !drawer) return;

    let lastFocused = null;

    function open() {
      lastFocused = document.activeElement;
      drawer.classList.add('is-open');
      drawer.removeAttribute('inert');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      scrollLock.on();

      const first = $(FOCUSABLE, drawer);
      if (first) window.setTimeout(() => first.focus(), 60);
    }

    function close(returnFocus) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('inert', '');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      scrollLock.off();
      if (returnFocus !== false && lastFocused) lastFocused.focus();
    }

    // Starts closed and out of the tab order.
    drawer.setAttribute('inert', '');

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      isOpen ? close() : open();
    });

    // Any link inside the drawer closes it, including in-page anchors.
    $$('a', drawer).forEach((link) => {
      link.addEventListener('click', () => close(false));
    });

    document.addEventListener('keydown', (event) => {
      if (!drawer.classList.contains('is-open')) return;
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') trapFocus(drawer, event);
    });

    // Closing the drawer when the viewport grows past the breakpoint keeps
    // the page from being locked on a desktop layout.
    const wide = mq('(min-width: 1181px)');
    const onChange = (e) => { if (e.matches && drawer.classList.contains('is-open')) close(false); };
    wide.addEventListener ? wide.addEventListener('change', onChange)
                          : wide.addListener(onChange);
  }

  /* ======================================================================
     06  SCROLL REVEAL
     ====================================================================== */

  function initReveal() {
    const targets = $$('[data-reveal], [data-reveal-group], .gallery-item');
    if (!targets.length) return;

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    targets.forEach((el) => observer.observe(el));
  }

  /* ======================================================================
     07  HERO DEPTH
     ----------------------------------------------------------------------
     Pointer position is written to two CSS custom properties and the layers
     do the rest in CSS. Values are clamped to roughly -1..1, and each layer
     multiplies them by a few pixels only. Reads are throttled to one frame.
     ====================================================================== */

  function initHeroDepth() {
    const stage = $('.hero-stage');
    if (!stage) return;

    // Depth tracking is pointer work. It is skipped on touch, on coarse
    // pointers and whenever reduced motion is requested.
    const finePointer = mq('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches || prefersReducedMotion.matches) return;

    const hero = stage.closest('.hero') || stage;
    let frame = null;

    function onMove(event) {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        stage.style.setProperty('--mx', Math.max(-1, Math.min(1, x)).toFixed(3));
        stage.style.setProperty('--my', Math.max(-1, Math.min(1, y)).toFixed(3));
      });
    }

    function onLeave() {
      if (frame) { window.cancelAnimationFrame(frame); frame = null; }
      stage.style.setProperty('--mx', '0');
      stage.style.setProperty('--my', '0');
    }

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });
  }

  /* ======================================================================
     08  MAP
     ----------------------------------------------------------------------
     Renders the embed only when a real URL has been supplied. Nothing about
     the location is guessed.
     ====================================================================== */

  function initMap() {
    const band = $('[data-map-band]');
    if (!band) return;

    const placeholder = $('[data-map-placeholder]', band);
    const url = (restaurantConfig.mapEmbedUrl || '').trim();

    if (!url) return;   // The styled address panel stays in place.

    const iframe = document.createElement('iframe');
    iframe.src = url;
    iframe.title = 'Map showing ' + restaurantConfig.name + ' in ' + restaurantConfig.address;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.setAttribute('allowfullscreen', '');

    band.prepend(iframe);
    if (placeholder) placeholder.remove();
  }

  /* ======================================================================
     09  SOCIAL LINKS
     ----------------------------------------------------------------------
     A social icon appears only when its URL is filled in. No profile is ever
     invented, and no dead link is ever rendered.
     ====================================================================== */

  function initSocial() {
    const wrap = $('[data-social]');
    if (!wrap) return;

    let shown = 0;

    $$('[data-social-link]', wrap).forEach((link) => {
      const url = (restaurantConfig[link.dataset.socialLink] || '').trim();
      if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        shown += 1;
      } else {
        link.remove();
      }
    });

    const fallback = $('[data-social-empty]');
    if (fallback) fallback.classList.toggle('is-hidden', shown > 0);
    if (shown === 0) wrap.classList.add('is-hidden');
  }

  /* ======================================================================
     10  GALLERY AND LIGHTBOX
     ====================================================================== */

  function initGallery() {
    const grid = $('[data-gallery]');
    const lightbox = $('[data-lightbox]');
    if (!grid || !lightbox) return;

    const image   = $('[data-lightbox-image]', lightbox);
    const caption = $('[data-lightbox-caption]', lightbox);
    const counter = $('[data-lightbox-count]', lightbox);
    const btnPrev = $('.lightbox-prev', lightbox);
    const btnNext = $('.lightbox-next', lightbox);
    const btnClose = $('.lightbox-close', lightbox);

    let items = [];
    let index = 0;
    let lastFocused = null;

    /** Rebuilt after each filter change so arrows only walk visible photos. */
    function refresh() {
      items = $$('.gallery-item', grid).filter((el) => !el.classList.contains('is-hidden'));
    }

    function show(i) {
      if (!items.length) return;
      index = (i + items.length) % items.length;

      const trigger = items[index];
      const source = trigger.dataset.full || $('img', trigger).currentSrc || $('img', trigger).src;
      const alt = $('img', trigger).alt;

      image.src = source;
      image.alt = alt;
      if (caption) caption.textContent = alt;
      if (counter) counter.textContent = (index + 1) + ' of ' + items.length;

      // Arrows are pointless with a single photo.
      const many = items.length > 1;
      btnPrev.hidden = !many;
      btnNext.hidden = !many;
      if (counter) counter.hidden = !many;
    }

    function open(i) {
      refresh();
      lastFocused = document.activeElement;
      lightbox.classList.add('is-open');
      lightbox.removeAttribute('inert');
      lightbox.setAttribute('aria-hidden', 'false');
      scrollLock.on();
      show(i);
      window.setTimeout(() => btnClose.focus(), 60);
    }

    function close() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('inert', '');
      lightbox.setAttribute('aria-hidden', 'true');
      scrollLock.off();
      if (lastFocused) lastFocused.focus();
    }

    lightbox.setAttribute('inert', '');
    lightbox.setAttribute('aria-hidden', 'true');

    grid.addEventListener('click', (event) => {
      const item = event.target.closest('.gallery-item');
      if (!item) return;
      event.preventDefault();
      refresh();
      open(items.indexOf(item));
    });

    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', () => show(index - 1));
    btnNext.addEventListener('click', () => show(index + 1));

    // Clicking the backdrop, but not the photo, closes the view.
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) close();
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape')     { event.preventDefault(); close(); }
      if (event.key === 'ArrowLeft')  { event.preventDefault(); show(index - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
      if (event.key === 'Tab')        { trapFocus(lightbox, event); }
    });

    /* --- Touch swipe ----------------------------------------------------- */
    let startX = 0;
    let startY = 0;

    lightbox.addEventListener('touchstart', (event) => {
      startX = event.changedTouches[0].clientX;
      startY = event.changedTouches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener('touchend', (event) => {
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      // Horizontal intent only, so a vertical flick never changes the photo.
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(dx < 0 ? index + 1 : index - 1);
      }
    }, { passive: true });

    /* --- Category filters ------------------------------------------------ */
    const filters = $$('[data-gallery-filter]');

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        const value = button.dataset.galleryFilter;

        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));

        $$('.gallery-item', grid).forEach((item) => {
          const match = value === 'All' || item.dataset.category === value;
          item.classList.toggle('is-hidden', !match);
        });

        refresh();
      });
    });

    refresh();
  }

  /* ======================================================================
     11  CONTACT FORM
     ----------------------------------------------------------------------
     This is a static site with no server, so the form does not pretend to
     post anywhere. Submitting opens WhatsApp with the message pre-filled.

     TO SEND REAL EMAILS INSTEAD
       1. Create a free form endpoint at formspree.io or web3forms.com.
       2. Put it on the <form> element:
            <form action="https://formspree.io/f/YOUR_ID" method="POST">
       3. Set data-mode="post" on the form.
          The handler below will let the browser submit normally once the
          fields validate, and WhatsApp is no longer opened.
     ====================================================================== */

  function initForm() {
    const form = $('[data-contact-form]');
    if (!form) return;

    const status = $('[data-form-status]', form);

    const rules = {
      name: {
        test: (v) => v.trim().length >= 2,
        message: 'Please enter your name.'
      },
      phone: {
        test: (v) => /^[0-9+\s()-]{7,20}$/.test(v.trim()),
        message: 'Please enter a phone number we can reach you on.'
      },
      email: {
        // Optional. Only checked when something was typed.
        test: (v) => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        message: 'That email address does not look right.'
      },
      message: {
        test: (v) => v.trim().length >= 5,
        message: 'Please tell us a little about your request.'
      }
    };

    function validateField(input) {
      const rule = rules[input.name];
      if (!rule) return true;

      const field = input.closest('.field');
      const valid = rule.test(input.value);
      const error = $('.field-error', field);

      field.classList.toggle('has-error', !valid);
      input.setAttribute('aria-invalid', String(!valid));
      if (error) error.textContent = valid ? '' : rule.message;

      return valid;
    }

    // Validates on blur, then live once a field has already failed once.
    $$('input, textarea', form).forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.closest('.field').classList.contains('has-error')) validateField(input);
      });
    });

    form.addEventListener('submit', (event) => {
      const inputs = $$('input, textarea', form);
      let firstInvalid = null;

      inputs.forEach((input) => {
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        event.preventDefault();
        firstInvalid.focus();
        if (status) {
          status.textContent = 'Please check the highlighted fields.';
          status.dataset.state = 'error';
        }
        return;
      }

      // A real endpoint is configured, so let the browser post the form.
      if (form.dataset.mode === 'post') return;

      event.preventDefault();

      const data = new FormData(form);
      const lines = [
        'Namaste, this is an enquiry from the ' + restaurantConfig.name + ' website.',
        '',
        'Name: ' + data.get('name'),
        'Phone: ' + data.get('phone')
      ];

      if ((data.get('email') || '').trim()) lines.push('Email: ' + data.get('email'));

      lines.push('', 'Message:', data.get('message'));

      const url = 'https://wa.me/' + restaurantConfig.whatsapp +
                  '?text=' + encodeURIComponent(lines.join('\n'));

      if (status) {
        status.textContent = 'Opening WhatsApp with your message.';
        status.dataset.state = 'ok';
      }

      const opened = window.open(url, '_blank', 'noopener');
      if (!opened) window.location.href = url;   // Popup blocked, go direct.

      form.reset();
    });
  }

  /* ======================================================================
     12  FOOTER YEAR
     ====================================================================== */

  function initYear() {
    $$('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ======================================================================
     BOOT
     ====================================================================== */

  function init() {
    bindConfig();
    initNav();
    initDrawer();
    initReveal();
    initHeroDepth();
    initMap();
    initSocial();
    initGallery();
    initForm();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
