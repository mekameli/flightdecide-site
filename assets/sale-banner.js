/* The lessons bar on every page that has no app bar of its own: the news,
   compare and aircraft pages, /links/, press, support, demo and the guide
   (each page's `sale_banner` flag says which; 2026-12-18, Mehdi: "for
   the bottom ad, advertise the lessons now in the app and link to the app
   store"). It is the learning pages' bar (site/components/learn-app-bar.html.j2,
   FD-1098) with the same look: the app icon, the lessons in a line, Apple's
   badge to the App Store, and a close that hides it on every page for 14 days.
   It replaced the Learn tab's launch bar (FD-1089), which sent people to the
   homepage instead of the App Store. Before that it was the fall 2026 sale bar
   (FD-595); the file name stays because the pages and their generators load
   it by that name (build_site's `sale_banner` flag).

   Built here rather than in each page because those pages come from several
   generators and the hand-written templates: this one file reaches all of
   them without a rebuild. The link is app_store.site_url("website-lessons-bar");
   scripts/tests/test_build_site.py holds this copy to it.

   The app is for iPhone and iPad, so an Android visitor never gets the bar.
   It names no price and no count (scripts/check_website_prices.sh holds this
   file to zero price figures). */
(function () {
  'use strict';

  // Shared with assets/learn-app-bar.js: one close hides the lessons bar
  // everywhere on the site for two weeks.
  var DISMISS_KEY = 'fd-learn-app-bar-hidden-at';
  var HIDE_FOR = 14 * 24 * 3600 * 1000;
  var APP_STORE = 'https://apps.apple.com/app/flightdecide/id6761793626?ct=website-lessons-bar';
  var CSS = '/assets/learn-app-bar.css';

  if (/Android/i.test(navigator.userAgent || '')) return;

  // Never on the homepage, whose hero already sells the app, nor on /learn/,
  // which carries the bar in its own markup.
  var path = location.pathname;
  if (path === '/' || path === '/index.html' || path === '/learn/' || path === '/learn/index.html') return;

  try {
    var at = +window.localStorage.getItem(DISMISS_KEY);
    if (at && Date.now() - at < HIDE_FOR) return;
  } catch (e) { /* no storage: show it */ }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function build() {
    // A page that already has the bar in its markup keeps that one.
    if (document.querySelector('.learn-app-bar')) return;

    var bar = make('aside', 'learn-app-bar fd-sale-bar');
    bar.setAttribute('aria-label', 'Get the FlightDecide lessons on the App Store');
    bar.hidden = true; // shown once its stylesheet has loaded

    var icon = make('img', 'learn-app-bar-icon');
    icon.src = '/assets/brand/apple-touch-icon.png';
    icon.alt = '';
    icon.width = 40;
    icon.height = 40;
    icon.decoding = 'async';

    var text = make('p', 'learn-app-bar-text');
    // "Pilot lessons" where there is room; "Lessons" on a phone, where the
    // longer line would wrap and grow the bar (learn-app-bar.css).
    var lead = make('strong');
    lead.appendChild(make('span', 'learn-app-bar-wide', 'Pilot lessons'));
    lead.appendChild(make('span', 'learn-app-bar-narrow', 'Lessons'));
    lead.appendChild(document.createTextNode(' in your pocket'));
    lead.appendChild(make('span', 'learn-app-bar-where', ', on your iPhone or iPad'));
    lead.appendChild(document.createTextNode('.'));
    text.appendChild(lead);
    text.appendChild(document.createTextNode(' '));
    text.appendChild(make('span', 'learn-app-bar-long', 'Read them offline, and new ones arrive every week.'));
    text.appendChild(make('span', 'learn-app-bar-short', 'Read offline, new weekly.'));

    var cta = make('a', 'learn-app-bar-cta');
    cta.href = APP_STORE;
    var badge = make('img');
    badge.src = '/assets/brand/app-store-badge.svg';
    badge.alt = 'Download on the App Store';
    badge.width = 120;
    badge.height = 40;
    badge.decoding = 'async';
    cta.appendChild(badge);

    var close = make('button', 'learn-app-bar-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Hide this for two weeks');

    bar.appendChild(icon);
    bar.appendChild(text);
    bar.appendChild(cta);
    bar.appendChild(close);
    document.body.appendChild(bar);

    // Keep the end of the page reachable above the bar.
    var prior = document.body.style.paddingBottom || '';
    function pad() {
      document.body.style.paddingBottom = (bar.offsetHeight + 16) + 'px';
    }
    function show() {
      if (!bar.isConnected) return;
      bar.hidden = false;
      pad();
      window.addEventListener('resize', pad);
    }
    close.addEventListener('click', function () {
      bar.hidden = true;
      window.removeEventListener('resize', pad);
      document.body.style.paddingBottom = prior;
      try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) { /* fine */ }
    });

    // The bar's look lives in learn-app-bar.css. Without it the bar would
    // show as bare text, so it stays hidden unless the sheet loads.
    if (document.querySelector('link[rel="stylesheet"][href="' + CSS + '"]')) {
      show();
    } else {
      var sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = CSS;
      sheet.addEventListener('load', show);
      document.head.appendChild(sheet);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
