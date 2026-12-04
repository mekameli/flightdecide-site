/* FlightDecide /tools/ pages: the tool bar's menu, the Classic link that
   carries this page's numbers, and the app bar fixed to the bottom
   (site/components/tool-bar.html.j2 and tools-app-bar.html.j2).
   Loaded with defer on every /tools/ page; it needs nothing else. */
(function () {
  'use strict';

  /* ---------- the tool menu: close on a tap outside, Escape, or a pick ---------- */
  function wireMenu() {
    var menus = document.querySelectorAll('details.tool-menu');
    if (!menus.length) return;
    document.addEventListener('click', function (e) {
      menus.forEach(function (m) {
        if (m.open && !m.contains(e.target)) m.open = false;
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      menus.forEach(function (m) {
        if (!m.open) return;
        m.open = false;
        var s = m.querySelector('summary');
        if (s) s.focus();
      });
    });
  }

  /* ---------- Classic: open the same calculation on the same numbers ----------
     data-classic-seed maps the Classic function's line ids to this page's
     inputs (site/data/tools_nav.json). Canonical units only: the pages enter
     kt, NM, ft, deg C, inHg, US gal, GPH, fpm and minutes. A field the page
     is solving (.is-output) or left empty is not sent, and Classic empties
     every line a link does not fill, so it solves what the page solves and
     shows nothing the page did not have. A select is sent by its value. */
  var P0 = 1013.25 * 29.53 / 1000;                       // inHg, ASA's 1 inHg = 1,000/29.53 mb
  var N = 9.80665 * 0.0289644 / (8.31432 * 0.0065);
  var H = 288.15 / 0.0065 / 0.3048;                      // ft
  function pressureAltitude(alt, baro) { return alt + H * (1 - Math.pow(baro / P0, 1 / N)); }

  function fieldValue(id) {
    var el = document.getElementById(id);
    if (!el || el.disabled) return null;
    if (el.closest && el.closest('.calc-field.is-output')) return null;
    var raw = String(el.value || '').trim();
    if (raw === '' || !isFinite(+raw)) return null;
    return +raw;
  }

  function seedValue(spec) {
    if (typeof spec === 'string') {
      var el = document.getElementById(spec);
      if (el && el.tagName === 'SELECT') return el.value || null;   // a choice, sent by name (the holding turn)
      return fieldValue(spec);
    }
    if (!Array.isArray(spec)) return null;
    if (spec[0] === 'pa') {
      var a = fieldValue(spec[1]), b = fieldValue(spec[2]);
      if (a === null || b === null || b <= 0) return null;
      return Math.round(pressureAltitude(a, b));
    }
    if (spec[0] === 'var') {
      var m = fieldValue(spec[1]);
      var d = document.getElementById(spec[2]);
      if (m === null || !d) return null;
      return (d.value === 'W' ? 1 : -1) * Math.abs(m);   // the E6-B's rule: west plus, east minus
    }
    return null;
  }

  function classicHref(link) {
    var fn = link.getAttribute('data-classic-fn');
    var base = link.getAttribute('href').split('#')[0];
    var parts = [encodeURIComponent(fn)];
    var seed = {};
    try { seed = JSON.parse(link.getAttribute('data-classic-seed') || '{}') || {}; } catch (e) { seed = {}; }
    Object.keys(seed).forEach(function (line) {
      var v = seedValue(seed[line]);
      if (v === null) return;
      if (typeof v === 'string') { parts.push(encodeURIComponent(line) + '=' + encodeURIComponent(v)); return; }
      if (!isFinite(v)) return;
      parts.push(encodeURIComponent(line) + '=' + String(Math.round(v * 1000) / 1000));
    });
    return base + '#' + parts.join('&');
  }

  function wireClassicLinks() {
    document.querySelectorAll('a[data-classic-fn]').forEach(function (link) {
      // Written on the way out (pointerdown, focus, click), so a middle-click
      // or "open in new tab" carries the numbers too.
      function update() { link.setAttribute('href', classicHref(link)); }
      // Classic's Visual link comes back here when the function on screen has
      // no page of its own (the FLT menu from the METAR decoder, review F8),
      // and the computer scrolls into view for a pilot who came from a page.
      // Set on a real activation only, never on focus (code review r2 C4).
      function leaving() {
        update();
        try {
          window.sessionStorage.setItem('fd-classic-from', window.location.pathname);
          window.sessionStorage.setItem('fd-classic-arrive', '1');
        } catch (e) { /* fine */ }
      }
      link.addEventListener('pointerdown', update);
      link.addEventListener('focus', update);
      link.addEventListener('click', leaving);
    });
  }

  /* ---------- the app bar ---------- */
  var DISMISS_KEY = 'fd-tools-app-bar-hidden-at';
  var HIDE_FOR = 14 * 24 * 3600 * 1000;

  function wireAppBar() {
    var bar = document.querySelector('.tools-app-bar');
    if (!bar) return;
    // The app is for iPhone and iPad; an Android visitor gets no bar.
    if (/Android/i.test(navigator.userAgent || '')) return;
    try {
      var at = +window.localStorage.getItem(DISMISS_KEY);
      if (at && Date.now() - at < HIDE_FOR) return;
    } catch (e) { /* no storage: show it */ }
    var prior = document.body.style.paddingBottom || '';
    bar.hidden = false;
    function pad() {
      document.body.style.paddingBottom = (bar.offsetHeight + 16) + 'px';
      document.documentElement.style.setProperty('--fd-app-bar-h', bar.offsetHeight + 'px');
    }
    pad();
    window.addEventListener('resize', pad);
    // The bar steps aside while the Classic E6-B is on screen: the computer needs
    // the whole height of a phone (UX review r1 F1). It comes back below it.
    var face = document.querySelector('[data-app-bar-yields]');
    if (face && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var e = entries[entries.length - 1];
        bar.classList.toggle('is-yielding', e.isIntersecting && e.intersectionRatio > 0.2);
      }, { threshold: [0, 0.2, 0.4] }).observe(face);
    }
    var close = bar.querySelector('.tools-app-bar-close');
    if (close) {
      close.addEventListener('click', function () {
        bar.hidden = true;
        window.removeEventListener('resize', pad);
        document.body.style.paddingBottom = prior;
        document.documentElement.style.removeProperty('--fd-app-bar-h');
        try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) { /* fine */ }
      });
    }
  }

  /* The Classic page points its Visual link at the tool that matches the
     function on screen (assets/classic-e6b.js calls this). */
  window.FDToolsUI = {
    setVisualHref: function (href) {
      if (!href || href === '/tools/') {
        var from = null;
        try { from = window.sessionStorage.getItem('fd-classic-from'); } catch (e) { from = null; }
        if (from && /^\/tools\/[a-z0-9-]+\/$/.test(from)) href = from;
      }
      document.querySelectorAll('a[data-visual-link]').forEach(function (a) { a.setAttribute('href', href || '/tools/'); });
    },
    classicHref: classicHref
  };

  function init() { wireMenu(); wireClassicLinks(); wireAppBar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
