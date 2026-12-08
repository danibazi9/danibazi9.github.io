(() => {
  'use strict';

  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // ----- Theme -----
  const currentTheme = () => root.dataset.theme || (darkQuery.matches ? 'dark' : 'light');

  const toggle = document.querySelector('[data-theme-toggle]');
  const labelToggle = () => {
    if (!toggle) return;
    toggle.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };
  const announceTheme = () => {
    labelToggle();
    document.dispatchEvent(new CustomEvent('themechange', { detail: currentTheme() }));
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
      announceTheme();
    });
  }
  darkQuery.addEventListener('change', () => { if (!root.dataset.theme) announceTheme(); });
  labelToggle();

  // ----- Email (assembled here so the address is not in the page source) -----
  document.querySelectorAll('[data-email]').forEach((link) => {
    const address = link.dataset.email.split('').reverse().join('');
    link.href = 'mailto:' + address;
    link.textContent = address;
  });

  // ----- Header border once the page scrolls -----
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ----- Highlight the section in view -----
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => {
          const on = a.getAttribute('href') === '#' + entry.target.id;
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

  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motionOK || !('IntersectionObserver' in window)) return;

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

  // ----- Let the home page sections rise into view -----
  const revealTargets = document.querySelectorAll(
    '.section .section__title, .section .section__intro, .section .prose, .research-note, .section .tags,' +
    '.pubs, .timeline > li, .stats > div, .teach__school, .edu > li, .honours li, .beyond__photo,' +
    '.interests li, .verse, .contact__email, .contact__links'
  );
  if (!revealTargets.length) return;
  root.classList.add('js-reveal');
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-visible');
      el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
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
