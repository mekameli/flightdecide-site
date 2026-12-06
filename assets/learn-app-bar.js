/* The app bar on the learning pages (FD-1098): /learn/, its guides,
   /explainers/ and every explainer page. The markup is built into the page
   (site/components/learn-app-bar.html.j2) and starts hidden; this shows it,
   keeps the end of the page reachable above it, and hides it for 14 days
   when closed. The app is for iPhone and iPad, so an Android visitor never
   gets it. Same behaviour as the tools bar (assets/tools-ui.js), with its
   own key: closing one doesn't hide the other. */
(function () {
  'use strict';

  var DISMISS_KEY = 'fd-learn-app-bar-hidden-at';
  var HIDE_FOR = 14 * 24 * 3600 * 1000;

  function wire() {
    var bar = document.querySelector('.learn-app-bar');
    if (!bar) return;
    if (/Android/i.test(navigator.userAgent || '')) return;
    try {
      var at = +window.localStorage.getItem(DISMISS_KEY);
      if (at && Date.now() - at < HIDE_FOR) return;
    } catch (e) { /* no storage: show it */ }
    var prior = document.body.style.paddingBottom || '';
    bar.hidden = false;
    function pad() {
      document.body.style.paddingBottom = (bar.offsetHeight + 16) + 'px';
    }
    pad();
    window.addEventListener('resize', pad);
    var close = bar.querySelector('.learn-app-bar-close');
    if (close) {
      close.addEventListener('click', function () {
        bar.hidden = true;
        window.removeEventListener('resize', pad);
        document.body.style.paddingBottom = prior;
        try { window.localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) { /* fine */ }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
