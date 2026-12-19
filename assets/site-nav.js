/* The site menu's small helpers (2026-12-18). The menu is two <details>
   disclosures (site/components/nav-bar.html.j2): the App dropdown on desktop
   and the Menu sheet on phones and tablets. They open and close without this
   file. It adds what a disclosure menu is expected to do besides:
   - one open at a time;
   - Escape closes it and puts focus back on its button, wherever focus is
     (Safari leaves it on the page after a mouse click);
   - a tap or click outside it, or focus moving out of it, closes it (on
     pointerdown: iOS sends no click for a tap on plain text);
   - following a link inside it closes it (and a page restored by Back never
     comes back with the menu still open);
   - the sheet closes when the window widens to the desktop bar, so it never
     waits hidden;
   - the row of sections under the bar on phones scrolls just far enough to
     show the section you are in, and fades at each edge that has more links
     past it. */
(function () {
  'use strict';
  var nav = document.querySelector('nav.site-nav');
  if (!nav) return;
  var menus = Array.prototype.slice.call(nav.querySelectorAll('details.sn-drop, details.sn-menu'));

  function close(d, focus) {
    if (!d.open) return;
    d.open = false;
    if (focus) {
      var s = d.querySelector('summary');
      if (s) s.focus();
    }
  }
  function closeAll() { menus.forEach(function (d) { close(d, false); }); }

  menus.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) menus.forEach(function (o) { if (o !== d) close(o, false); });
    });
    d.addEventListener('focusout', function (e) {
      // relatedTarget is null when focus leaves the page (another window), so keep it open then
      if (d.open && e.relatedTarget && !d.contains(e.relatedTarget)) close(d, false);
    });
    d.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (a && d.contains(a)) close(d, false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    menus.forEach(function (d) { if (d.open) { e.preventDefault(); close(d, true); } });
  });

  function outside(e) {
    menus.forEach(function (d) { if (d.open && !d.contains(e.target)) close(d, false); });
  }
  document.addEventListener(window.PointerEvent ? 'pointerdown' : 'touchstart', outside, { passive: true });
  document.addEventListener('click', outside);

  window.addEventListener('pageshow', function (e) { if (e.persisted) closeAll(); });

  if (window.matchMedia) {
    var wide = window.matchMedia('(min-width: 960px)');
    var onWide = function () { closeAll(); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  var row = document.querySelector('nav.sn-quick ul');
  if (!row) return;
  var FADE = 28;   // the fade's width in the site-menu CSS (--sn-fade-l / --sn-fade-r)
  var here = row.querySelector('a[aria-current]');
  function place() {
    if (!here || row.scrollWidth <= row.clientWidth) return;
    var r = here.getBoundingClientRect(), u = row.getBoundingClientRect();
    // under the right edge's fade: scroll only until it clears the fade, so the
    // sections before it stay in view (Ground School and Lessons come first)
    if (r.right > u.right - FADE) row.scrollLeft += r.right - (u.right - FADE) + 4;
  }
  function edges() {
    var max = row.scrollWidth - row.clientWidth;
    row.parentNode.style.setProperty('--sn-fade-l', row.scrollLeft > 2 ? FADE + 'px' : '0px');
    row.parentNode.style.setProperty('--sn-fade-r', row.scrollLeft < max - 2 ? FADE + 'px' : '0px');
  }
  row.addEventListener('scroll', edges, { passive: true });
  window.addEventListener('resize', edges);
  // Safari can run this before the stylesheet applies (the row is not a
  // scrolling line yet), so both run again once the page has loaded.
  place();
  edges();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', function () { place(); edges(); });
  }
})();
