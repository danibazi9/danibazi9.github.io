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
})();
