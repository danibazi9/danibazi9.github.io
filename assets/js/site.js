(() => {
  'use strict';

  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ----- Theme -----
  const currentTheme = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');

  const toggle = document.querySelector('[data-theme-toggle]');
  const themeColors = document.querySelectorAll('meta[name="theme-color"]');
  const syncTheme = () => {
    if (toggle) {
      toggle.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    // A theme picked on the page also colours the browser's toolbar
    if (root.dataset.theme) {
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      themeColors.forEach((meta) => meta.setAttribute('content', bg));
    }
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      const apply = () => {
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
        syncTheme();
      };
      if (!document.startViewTransition || reducedMotion.matches) { apply(); return; }
      // The new theme spreads out in a circle from the button
      const box = toggle.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const transition = document.startViewTransition(apply);
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => { /* the theme is applied either way */ });
    });
  }
  darkQuery.addEventListener('change', syncTheme);
  syncTheme();

  // ----- Email (assembled here so the address is not in the page source) -----
  document.querySelectorAll('[data-email]').forEach((link) => {
    const address = link.dataset.email.split('').reverse().join('');
    link.href = 'mailto:' + address;
    link.textContent = address;
  });

  // ----- Header border and the back-to-top button, once the page scrolls -----
  const header = document.querySelector('.site-header');
  const toTop = document.querySelector('[data-to-top]');
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-shown', y > window.innerHeight * 0.9);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      // From the keyboard, carry on from the top of the page
      const brand = document.querySelector('.brand');
      if (event.detail === 0 && brand) brand.focus({ preventScroll: true });
      else toTop.blur();
    });
  }

  // ----- Highlight the menu item for the section in view -----
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = document.querySelectorAll('main > section');
  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        // Sections without a menu item (the opening, Education, Contact) clear it
        const id = entry.target.id;
        navLinks.forEach((a) => {
          const on = id !== '' && a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-current', on);
          if (on) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => observer.observe(s));
  }

  // ----- Copy the email address -----
  const copyButton = document.querySelector('[data-copy-email]');
  const emailLink = document.querySelector('.contact__email [data-email]');
  if (copyButton && emailLink && navigator.clipboard && window.isSecureContext) {
    const label = copyButton.querySelector('[data-copy-label]');
    const status = document.querySelector('[data-copy-status]');
    let timer;
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(emailLink.textContent.trim());
        copyButton.classList.add('is-done');
        label.textContent = 'Copied';
        if (status) status.textContent = 'Email address copied.';
        clearTimeout(timer);
        timer = setTimeout(() => {
          copyButton.classList.remove('is-done');
          label.textContent = 'Copy address';
          if (status) status.textContent = '';
        }, 2000);
      } catch (e) {
        if (status) status.textContent = 'Could not copy. Select the address instead.';
      }
    });
  }

  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  // ----- Count the teaching numbers up when they come into view -----
  document.querySelectorAll('.stats dd').forEach((dd) => {
    const target = parseInt(dd.textContent, 10);
    if (!Number.isFinite(target)) return;
    const shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    shown.textContent = String(target);
    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = String(target);
    dd.replaceChildren(shown, spoken);
    const counter = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      counter.disconnect();
      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        shown.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      shown.textContent = '0';
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    counter.observe(dd);
  });

  // ----- Let sections rise into view as they scroll in -----
  const revealTargets = document.querySelectorAll(
    '.section .section__title, .section .section__intro, .section .prose, .research-note, .section .tags,' +
    '.pubs, .timeline > li, .stats > div, .teach__school, .edu > li, .honours li, .beyond__photo,' +
    '.interests li, .verse, .contact__email, .contact__links,' +
    '.cv-section > h2, .cv-section > p, .cv-item, .cv-skills > p, .cv-section > div:not([class]) > *'
  );
  if (!revealTargets.length) return;
  root.classList.add('js-reveal');
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-visible');
      // Drop the stagger once this element has arrived, so hover stays quick
      const settle = (event) => {
        if (event.target !== el) return;
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', settle);
      };
      el.addEventListener('transitionend', settle);
      revealer.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach((el) => {
    const siblings = [...el.parentElement.children];
    el.style.transitionDelay = Math.min(siblings.indexOf(el), 4) * 70 + 'ms';
    el.classList.add('reveal');
    revealer.observe(el);
  });
})();
