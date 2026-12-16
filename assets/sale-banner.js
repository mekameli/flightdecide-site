/* Launch bar for the Learn tab (FD-1089, release day of 2.4.0), shared by
   every entry page except the homepage, whose hero already leads with Learn.
   It was the fall 2026 sale bar (FD-595); the file name stays because 143
   pages and the page generators load it by that name.

   Fixed to the BOTTOM on purpose. These pages were built at different times
   with different headers, and a top strip would have to be reconciled with
   each one; the bottom edge is free everywhere, so one rule fits all.

   It expires itself. FD-595 recorded the failure mode: "Nothing on the website
   removes the offer copy by itself", leaving a human teardown as the only
   thing standing between a finished campaign and stale copy. Here the window
   is a constant, and after it passes the bar stops rendering on every page at
   once. A missed teardown then costs a dead script tag, not stale news.

   It names no price (scripts/check_website_prices.sh holds it to zero
   figures): the homepage's pricing section is where the prices live. */
(function () {
  'use strict';

  var STORAGE_KEY = 'fd-learn-launch-2026-dismissed';
  var ENDS_AT = Date.UTC(2027, 0, 31, 23, 59, 59); // 2027-01-31: two months after the Learn tab's launch
  var TARGET = '/#learn';

  if (Date.now() > ENDS_AT) return;

  // A viewer who dismissed it stays dismissed. Storage can throw outright in
  // private modes, and a launch bar is not worth a broken page, so any failure
  // here just means the bar shows.
  try {
    if (window.localStorage.getItem(STORAGE_KEY)) return;
  } catch (err) { /* no storage: show the bar */ }

  // Never on the page it links into, nor on the /learn/ hub. The learning
  // pages (/learn/, its guides, the explainers) don't load this file at all:
  // they carry the Learn app bar instead (FD-1098).
  if (location.pathname === '/' || location.pathname === '/index.html'
      || location.pathname === '/learn/' || location.pathname === '/learn/index.html') return;

  function build() {
    // Captured before the bar widens it, so dismissing restores what the
    // page had rather than clearing a value the page set itself.
    var priorPadding = document.body.style.paddingBottom || '';

    // The news is the loudest thing, its one line sits quietly beside it, and
    // exactly one solid green element carries the action. The close button shares the
    // CTA's height and sits in normal flex flow rather than being absolutely
    // positioned, which is what made it drift out of line once the bar
    // wrapped to two lines on a phone.
    var style = document.createElement('style');
    style.textContent = [
      '.fd-sale-bar{position:fixed;left:0;right:0;bottom:0;z-index:9000;',
      'display:flex;align-items:center;justify-content:center;gap:14px;',
      'flex-wrap:wrap;padding:9px 14px;',
      'background:rgba(15,23,42,0.97);border-top:1px solid rgba(34,197,94,0.45);',
      '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);',
      "font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',system-ui,sans-serif;",
      'line-height:1.4;color:#F0F0F5;}',
      '.fd-sale-msg{display:flex;align-items:baseline;gap:9px;',
      'flex-wrap:wrap;justify-content:center;min-width:0;}',
      '.fd-sale-pct{font-size:16px;font-weight:800;letter-spacing:-0.2px;',
      'color:#22C55E;line-height:1;}',
      '.fd-sale-sub{font-size:13px;color:#94A3B8;}',
      '.fd-sale-cta,.fd-sale-close{height:36px;box-sizing:border-box;',
      'display:inline-flex;align-items:center;justify-content:center;',
      'flex:0 0 auto;font-family:inherit;}',
      '.fd-sale-cta{padding:0 16px;border-radius:999px;background:#22C55E;',
      'color:#06240F;font-weight:700;font-size:13px;text-decoration:none;',
      'white-space:nowrap;transition:background 0.2s;}',
      '.fd-sale-cta:hover{background:#4ADE80;}',
      '.fd-sale-close{width:36px;padding:0;background:transparent;border:0;',
      'color:#94A3B8;font-size:20px;line-height:1;cursor:pointer;',
      'border-radius:9px;transition:color 0.2s,background 0.2s;}',
      '.fd-sale-close:hover{color:#F0F0F5;background:rgba(255,255,255,0.07);}',
      '@media (pointer:coarse){.fd-sale-cta,.fd-sale-close{height:44px;}.fd-sale-close{width:44px;}}',
      '@media (max-width:560px){.fd-sale-bar{gap:10px;padding:8px 10px;}',
      '.fd-sale-pct{font-size:15px;}.fd-sale-sub{font-size:12px;}}'
    ].join('');
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.className = 'fd-sale-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'New in the FlightDecide app');

    var msg = document.createElement('span');
    msg.className = 'fd-sale-msg';

    var pct = document.createElement('strong');
    pct.className = 'fd-sale-pct';
    pct.textContent = 'New: the Learn tab';

    var sub = document.createElement('span');
    sub.className = 'fd-sale-sub';
    sub.textContent = 'New pilot lessons in the app every week. Any 3 are free.';

    msg.appendChild(pct);
    msg.appendChild(sub);

    var link = document.createElement('a');
    link.className = 'fd-sale-cta';
    link.href = TARGET;
    link.textContent = 'See the lessons';

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'fd-sale-close';
    close.setAttribute('aria-label', 'Dismiss the Learn tab notice');
    close.textContent = '\u00d7';
    close.addEventListener('click', function () {
      bar.remove();
      document.body.style.paddingBottom = priorPadding;
      try { window.localStorage.setItem(STORAGE_KEY, '1'); } catch (err) { /* fine */ }
    });

    bar.appendChild(msg);
    bar.appendChild(link);
    bar.appendChild(close);
    document.body.appendChild(bar);

    // Keep the footer reachable above the bar rather than pinned under it.
    document.body.style.paddingBottom = (bar.offsetHeight + 16) + 'px';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
