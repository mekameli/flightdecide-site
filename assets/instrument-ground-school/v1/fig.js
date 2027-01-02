/* The ground school's figure library, assembled by src/school/build.py from src/school/fig/ and
   content/school/_fig/ (each file in its own block). Edit those files, never this one. */
(function () {
'use strict';
/* ---- src/school/fig/_lib.js ---- */
/* The figure library's shared helpers. fig.js (built by src/school/build.py) is this file, then every kind file of
   src/school/fig/ and then of content/school/_fig/, each in sorted order and each in its own block, all inside one
   function that exports window.FDFig. A kind file defines exactly one kind, named by its file:
     <kind>.js          FIG.<kind> = (spec, lesson, ui) => ({vb: [w, h], body, alt}) or ({html})   a lesson figure
     sketch_<name>.js   SKETCH.<name> = ui => rvSvg(...)        the oral's "Be ready to sketch" figure
     route_<name>.js    ROUTE.<name> = (ms, ui) => rvSvg(...)   the checkride flight's "What the examiner watches"
   A kind defined twice fails G2. The helpers and most kinds come from docs/ground-school/exp/experience_template.html
   and the review figures from docs/ground-school/proto/template.html (the approved app's versions where it had one).
   Airplanes are only the house sprites, sprites/<name>.webp beside fig.js, found by relative path. */
const FIG = {}, SKETCH = {}, ROUTE = {};
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\x22/g, '&quot;').replace(/\x27/g, '&#39;');
const NUMW = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const IC = {
  ok: '<circle cx="10" cy="10" r="9" fill="currentColor" opacity=".18"/><path d="M5.5 10.5 8.5 13.5 14.5 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  no: '<circle cx="10" cy="10" r="9" fill="currentColor" opacity=".18"/><path d="M6.5 6.5 13.5 13.5 M13.5 6.5 6.5 13.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
};
const ic = (n, cls, label) => `<svg viewBox="0 0 20 20"${cls ? ` class="${cls}"` : ''}${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'} focusable="false">${IC[n]}</svg>`;
const rng = seed => { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
/* The sprites sit beside fig.js (sprites/<name>.webp), so a page that loads fig.js by relative path finds them too. */
const FIG_BASE = (() => { try { const s = document.currentScript && document.currentScript.src; return s ? s.slice(0, s.lastIndexOf('/') + 1) : ''; } catch (e) { return ''; } })();
const SPRITE = {
  'c172s-icon': { uri: FIG_BASE + 'sprites/c172s-icon.webp', w: 96, h: 142 },
  'c172s-side': { uri: FIG_BASE + 'sprites/c172s-side.webp', w: 520, h: 176 },
  'c172s-top': { uri: FIG_BASE + 'sprites/c172s-top.webp', w: 480, h: 324 }
};
function sprite(name, cx, cy, len, rot) {
  const s = SPRITE[name], k = len / (name === 'c172s-top' ? s.h : s.w), w = s.w * k, h = s.h * k;
  const r = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
  return `<image class="plane" href="${esc(s.uri)}" x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${r}/>`;
}
const CLOUD = 'M-34 8 C-40 8 -42 -4 -32 -6 C-32 -16 -18 -20 -12 -12 C-8 -22 10 -22 12 -10 C22 -14 32 -6 28 2 C36 4 34 10 28 10 L-32 10 Z';
const f1 = v => String(Math.round(v * 10) / 10);
const T = (x, y, s, cls, extra) => `<text x="${f1(x)}" y="${f1(y)}"${cls ? ` class="${cls}"` : ''}${extra || ''}>${esc(s)}</text>`;
const L = (x1, y1, x2, y2, cls, w, extra) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="${cls}" stroke-width="${w || 2}"${extra || ''}/>`;
const R = (x, y, w, h, cls, rx, extra) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"${rx ? ` rx="${rx}"` : ''} class="${cls}"${extra || ''}/>`;
const Ci = (x, y, r, cls, extra) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" class="${cls}"${extra || ''}/>`;
const P = (d, cls, extra) => `<path d="${d}" class="${cls}"${extra || ''}/>`;
const cloudAt = (x, y, sc, cls) => `<path d="${CLOUD}" class="${cls || 'k-cloud s-line'}" transform="translate(${f1(x)} ${f1(y)})${sc ? ` scale(${sc})` : ''}"/>`;
/* Arrowhead with its tip at (x, y), pointing along deg (0 = right, 90 = down). Polygons, so no marker ids clash. */
function head(x, y, deg, cls, s) {
  s = s || 10; const a = deg * Math.PI / 180, b = s * .55;
  const bx = x - s * Math.cos(a), by = y - s * Math.sin(a), px = -Math.sin(a) * b, py = Math.cos(a) * b;
  return `<path d="M${f1(x)} ${f1(y)} L${f1(bx + px)} ${f1(by + py)} L${f1(bx - px)} ${f1(by - py)} Z" class="${cls}"/>`;
}
function arrow(x1, y1, x2, y2, col, w, s, dash) {
  s = s || 10;
  const deg = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, a = deg * Math.PI / 180;
  return L(x1, y1, x2 - Math.cos(a) * s * .8, y2 - Math.sin(a) * s * .8, 's-' + col, w || 2.4, (dash ? ` stroke-dasharray="${dash}"` : '') + ' stroke-linecap="round"') + head(x2, y2, deg, 'k-' + col, s);
}
function dim(x1, y1, x2, y2, col, w) {
  const a = Math.atan2(y2 - y1, x2 - x1), px = -Math.sin(a) * 6, py = Math.cos(a) * 6, c = 's-' + col;
  return L(x1, y1, x2, y2, c, w || 2) + L(x1 - px, y1 - py, x1 + px, y1 + py, c, w || 2) + L(x2 - px, y2 - py, x2 + px, y2 + py, c, w || 2);
}
const twid = (s, fs, bold) => s.length * fs * (bold ? .6 : .55);
function wrapT(s, maxw, fs, bold) {
  const out = []; let line = '';
  for (const w of String(s).split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (line && twid(t, fs, bold) > maxw) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
function pie(cx, cy, r, frac, cls) {
  let b = Ci(cx, cy, r, 'k-bg s-ink', ' stroke-width="1.6"');
  if (frac >= 1) return b + Ci(cx, cy, r, cls || 'k-ink');
  if (frac <= 0) return b;
  const a = frac * 2 * Math.PI, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
  return b + P(`M${cx} ${cy} L${cx} ${f1(cy - r)} A${r} ${r} 0 ${frac > .5 ? 1 : 0} 1 ${f1(x)} ${f1(y)} Z`, cls || 'k-ink');
}
/* Report groups as chips in rows, each with an optional name under it. */
function chipFlow(items, y0) {
  const CW = 9.1, PAD = 9, H = 30, GAP = 8, MAXW = 344, LFS = 14, LLH = 16, RG = 12;
  const slots = items.map(it => {
    const cw = it.t.length * CW + 2 * PAD;
    const lines = it.lab ? wrapT(it.lab, Math.max(cw, 96), LFS, true) : [];
    const sw = Math.max(cw, ...lines.map(x => twid(x, LFS, true)));
    return { it, cw, lines, sw };
  });
  const rows = []; let row = [], w = 0;
  for (const s of slots) {
    if (row.length && w + GAP + s.sw > MAXW) { rows.push(row); row = []; w = 0; }
    w += (row.length ? GAP : 0) + s.sw; row.push(s);
  }
  if (row.length) rows.push(row);
  let y = y0 || 8, b = '';
  for (const r of rows) {
    const rw = r.reduce((t, s) => t + s.sw, 0) + GAP * (r.length - 1);
    let x = (360 - rw) / 2, lh = 0;
    for (const s of r) {
      const cx = x + s.sw / 2, it = s.it, col = it.col;
      const box = it.hl ? 'k-greenlo s-green' : col ? `k-${col}lo s-${col}` : 'k-card s-line';
      const op = it.dim ? ' opacity=".35"' : '';
      b += `<g${op}>` + R(cx - s.cw / 2, y, s.cw, H, box, 7, ` stroke-width="${it.hl ? 2.4 : 1.4}"`) + T(cx, y + 20, it.t, 'am mono z15 w7');
      s.lines.forEach((ln, i) => { b += T(cx, y + H + 16 + i * LLH, ln, `am z14 w7 ${col ? 'k-' + col : 'k-muted'}`); });
      b += '</g>';
      lh = Math.max(lh, s.lines.length);
      x += s.sw + GAP;
    }
    y += H + (lh ? 6 + lh * LLH : 0) + RG;
  }
  return { body: b, h: y - RG + 8 };
}
function legFig(solved, explain) {
  let b = L(70, 150, 340, 150, 's-ink', 2.2) + Ci(70, 150, 5, 'k-ink') + Ci(340, 150, 5, 'k-ink');
  b += arrow(24, 52, 24, 16, 'muted', 2, 9) + T(34, 30, 'N', 'z15 w8 k-muted');
  b += arrow(220, 18, 172, 66, 'cyan', 3, 12) + T(228, 24, 'wind 045°', 'z14 w8 k-cyan') + T(228, 42, '40 kt', 'z14 w8 k-cyan');
  if (!solved) {
    b += sprite('c172s-top', 70, 150, 104, 90) + T(160, 128, '?', 'am z30 w8 k-amber') + T(340, 176, 'course 090°', 'ae z14 w7');
    return b;
  }
  b += sprite('c172s-top', 70, 150, 104, 76);
  b += explain ? arrow(120.5, 137.4, 295, 93.8, 'green', 2.4) : L(120.5, 137.4, 295, 93.8, 's-green', 2.2, ' stroke-dasharray="6 4"');
  b += T(292, 80, 'heading 076°', 'ae z15 w8 k-green halo');
  b += P('M215.5 113.7 A150 150 0 0 1 220 150', 's-amber', ' stroke-width="2.2"');
  if (explain) b += head(352, 150, 0, 'k-ink', 11) + T(340, 176, 'course and track 090°', 'ae z14 w7') + T(228, 126, '14°', 'z14 w8 k-amber halo') + T(228, 143, 'wind correction', 'z14 w7 k-amber halo');
  else b += T(228, 136, '14°', 'z14 w8 k-amber halo') + T(340, 176, 'track 090°', 'ae z14 w7');
  return b;
}
/* The review figures ("Where this is tested", R2 to R4): a 320-wide viewBox, text sizes in style so a page's figure
   text size never overrides them (review_block.js). Sectional colours: k-/s-smag (magenta), k-/s-sblue (blue). */
const rvSvg = (h, label, body) => ({ vb: [320, h], body, alt: label, rv: 1 });
const rvT = (x, y, t, o = {}) => `<text class="${o.c || 'k-ink'}${o.m ? ' mono' : ''}" x="${x}" y="${y}" style="font-size:${o.s || 13}px"${o.b ? ' font-weight="800"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''}>${esc(t)}</text>`;
const rvDimH = (x1, x2, y, c = 's-ink') => `<path class="k-none ${c}" stroke-width="1.4" d="M${x1} ${y}H${x2}M${x1} ${y - 5}V${y + 5}M${x2} ${y - 5}V${y + 5}"/>`;
const rvDimV = (x, y1, y2, c = 's-ink') => `<path class="k-none ${c}" stroke-width="1.4" d="M${x} ${y1}V${y2}M${x - 5} ${y1}H${x + 5}M${x - 5} ${y2}H${x + 5}"/>`;
const rvCloud = (x, y, s, c = 'k-cloud s-line') => `<path class="${c}" stroke-width="${(1 / s).toFixed(2)}" transform="translate(${x} ${y}) scale(${s})" d="${CLOUD}"/>`;
const rvApt = (x, y) => `<path class="k-none s-sblue" stroke-width="3" stroke-linecap="round" d="M${x - 8} ${y + 5}L${x + 8} ${y - 5}M${x - 4} ${y - 8}L${x + 4} ${y + 8}"/>`;
const rvGround = (y, x2 = 320) => `<path class="k-none s-ink" stroke-width="2" d="M0 ${y}H${x2}"/>`;
const rvLine = d => `<path class="k-none s-ink" stroke-width="1.6" stroke-dasharray="5 4" opacity=".6" d="${d}"/>`;
const rvHatch = (x, y, w, h, c) => { const s = { blue: 's-sblue', mag: 's-smag' }[c] || 's-' + c; return `<rect class="k-none ${s}" x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="2"/><rect class="k-none ${s}" x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" stroke-width="7" stroke-dasharray="1.5 4"/>`; };
/* A watched moment: filled when the examiner watches it on every flight, hollow when only if your route meets it. */
const rvMark = (n, x, y, a) => `<circle class="${a ? 'k-acc' : 'k-card s-acc'}" cx="${x}" cy="${y}" r="9.5" stroke-width="2"/>${rvT(x, y + 4.5, n, { c: a ? 'k-on' : 'k-acc', s: 12.5, b: 1, a: 'middle' })}`;
const rvMarks = (xy, ms) => xy.slice(0, ms.length).map(([x, y], i) => rvMark(i + 1, x, y, ms[i])).join('');
const rvAnd = xs => xs.length === 1 ? xs[0] : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
/* ---- instrument/_air.js ---- */
/* Shared parts for module 5, an airplane ready for IFR. airCard draws a box with a heading, a smaller line and a big value.
   airTag is a small placard. airTick is a green tick or a red cross in a circle. */
const airCard = (x, y, w, h, col, head, sub, val) => R(x, y, w, h, col ? `k-card s-${col}` : 'k-card s-ink', 10, ` stroke-width="${col ? 2.2 : 1.5}"`) + T(x + w / 2, y + 24, head, 'am z14 w8') + (sub ? T(x + w / 2, y + 42, sub, 'am z14 w7 k-muted') : '') + (val ? T(x + w / 2, y + h - 16, val, 'am mono z18 w8' + (col ? ' k-' + col : '')) : '');
const airTag = (x, y, t, col) => R(x - t.length * 4.6 - 8, y - 15, t.length * 9.2 + 16, 22, `k-${col || 'amber'}lo s-${col || 'amber'}`, 3, ' stroke-width="1.6"') + T(x, y + 1, t, `am mono z14 w8 k-${col || 'amber'}`);
const airTick = (x, y, ok) => Ci(x, y, 10, ok ? 'k-greenlo s-green' : 'k-redlo s-red', ' stroke-width="1.6"') + (ok ? P(`M${f1(x - 5)} ${f1(y)} L${f1(x - 1.5)} ${f1(y + 4)} L${f1(x + 5.5)} ${f1(y - 4)}`, 'k-none s-green', ' stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"') : P(`M${f1(x - 4)} ${f1(y - 4)} L${f1(x + 4)} ${f1(y + 4)} M${f1(x + 4)} ${f1(y - 4)} L${f1(x - 4)} ${f1(y + 4)}`, 'k-none s-red', ' stroke-width="2.4" stroke-linecap="round"'));

/* ---- instrument/_appr.js ---- */
/* Approach chart pieces, shared by the approach figures. Every chart drawn here is made up: "Cedar Flats", with a
   touchdown zone at 840 feet, a runway 9 and a 3.00 degree glide slope that meets 2,500 feet 5.1 miles out. */
/* The Maltese cross at the final approach fix on a nonprecision profile. */
const maltese = (x, y, s, cls) => { s = s || 9; const a = s * .5; return P([[0, -1], [1, 0], [0, 1], [-1, 0]].map(([u, v]) => `M${f1(x)} ${f1(y)} L${f1(x + u * s - v * a)} ${f1(y + v * s + u * a)} L${f1(x + u * s + v * a)} ${f1(y + v * s - u * a)} Z`).join(' '), cls || 'k-ink'); };
/* The lightning bolt that points to the glide slope intercept, with its tip at (x, y). */
const bolt = (x, y, cls) => P(`M${f1(x - 26)} ${f1(y - 24)} L${f1(x - 11)} ${f1(y - 15)} L${f1(x - 16)} ${f1(y - 9)} L${f1(x - 3)} ${f1(y - 2)}`, 'k-none ' + (cls || 's-ink'), ' stroke-width="2.4" stroke-linejoin="round"') + head(x + 1, y, 35, (cls || 's-ink').replace('s-', 'k-'), 8);
/* An altitude the way the FAA prints it: 'min' has a line under it, 'max' over it, 'man' both, 'rec' none. */
const altTag = (x, y, t, kind, cls, fs) => { const w = t.length * (fs ? fs * .61 : 9.3), c = (cls || 'k-ink').replace('k-', 's-'); return T(x, y, t, `am mono w8 z${fs || 15} ${cls || ''}`) + (kind === 'min' || kind === 'man' ? L(x - w / 2, y + 4.5, x + w / 2, y + 4.5, c, 2) : '') + (kind === 'max' || kind === 'man' ? L(x - w / 2, y - (fs || 15) + .5, x + w / 2, y - (fs || 15) + .5, c, 2) : ''); };
/* The ground and a runway seen from the side. */
const ground = (y, x1, x2) => L(6, y, 354, y, 's-line', 1.6) + (x1 == null ? '' : R(x1, y - 2, x2 - x1, 5, 'k-ink', 1));
/* The localizer's feather, from the antenna at (x, y) out to the left. */
const feather = (x, y, len, w, cls) => P(`M${f1(x)} ${f1(y)} L${f1(x - len)} ${f1(y - w)} L${f1(x - len + w * .9)} ${f1(y)} Z`, `k-none ${cls || 's-sblue'}`, ' stroke-width="1.4"') + P(`M${f1(x)} ${f1(y)} L${f1(x - len)} ${f1(y + w)} L${f1(x - len + w * .9)} ${f1(y)} Z`, `${(cls || 's-sblue').replace('s-', 'k-')} ${cls || 's-sblue'}`, ' stroke-width="1.4" fill-opacity=".55"');
/* A section of the chart with its name on a tab. */
const chartBox = (y, h, name, on) => R(6, y, 348, h, on === false ? 'k-card s-line' : 'k-card s-ink', 4, ` stroke-width="${on === false ? 1 : 1.6}"`) + (name ? T(14, y + 18, name, 'z14 w8 ' + (on === false ? 'k-muted' : '')) : '');
/* The minimums table. rows: [label, [[text, columns, small line, class] ...]]; the four columns are categories A to D. */
function minsTable(y, rows, o) {
  o = o || {}; const X = 104, W = 62.5; let b = R(6, y, 348, 24, 'k-card s-ink', 0, ' stroke-width="1.2"') + T(12, y + 17, 'CATEGORY', 'z14 w8 k-muted');
  ['A', 'B', 'C', 'D'].forEach((c, i) => { b += T(X + W * (i + .5), y + 17, c, 'am z14 w8') + (i ? L(X + W * i, y, X + W * i, y + 24, 's-line', 1) : ''); }); y += 24;
  rows.forEach(([lab, cells, cls], r) => { const h = cells.some(c => c[2]) ? 46 : 30, sel = o.hl === r; b += R(6, y, 348, h, sel ? 'k-amberlo s-amber' : 'k-bg s-ink', 0, ` stroke-width="${sel ? 2.2 : 1.2}"`); const ls = lab.split('/'); ls.forEach((t, i) => { b += T(12, y + (ls.length > 1 ? 19 + i * 17 : h / 2 + 5), t + (i < ls.length - 1 ? '/' : ''), 'z14 w8 ' + (cls || '')); });
    let c = 0; cells.forEach(([t, n, sm, k]) => { const cx = X + W * (c + n / 2); b += (L(X + W * c, y, X + W * c, y + h, 's-line', 1.2)) + T(cx, y + (sm ? 19 : 20), t, `am ${/[\u00bc-\u00be\u215b-\u215e]/.test(t) ? "" : "mono "}z${t.length > 6 && n === 1 ? 14 : 15} w8 ` + (k || '')) + (sm ? T(cx, y + 37, sm, 'am z14 k-muted') : ''); c += n; }); y += h; });
  return { b, y };
}
/* The final descent seen from the side: FAF at the left, the runway at the right. Returns the points a figure needs. */
const FIN = { fx: 74, fy: 58, tx: 292, gy: 172 };
const finX = q => FIN.fx + (FIN.tx - FIN.fx) * q;
/* A course needle and, when gs is given, a glidepath needle. lat and gs run from -1 to 1, right and up are positive. */
function cdi(cx, cy, r, o) {
  let b = Ci(cx, cy, r, 'k-bg s-ink', ' stroke-width="2"'); const u = r * .72;
  [-1, -.5, .5, 1].forEach(q => { b += Ci(cx + u * q, cy, 2.6, 'k-none s-muted', ' stroke-width="1.4"') + (o.gs == null ? '' : Ci(cx, cy + u * q, 2.6, 'k-none s-muted', ' stroke-width="1.4"')); });
  b += Ci(cx, cy, 3, 'k-ink');
  if (o.lat != null) b += L(cx + u * o.lat, cy - r * .74, cx + u * o.lat, cy + r * .74, 's-' + (o.col || 'green'), 4);
  if (o.gs != null) b += L(cx - r * .74, cy - u * o.gs, cx + r * .74, cy - u * o.gs, 's-' + (o.gcol || o.col || 'green'), 4);
  if (o.src) b += T(cx, cy + r + 18, o.src, 'am mono z14 w8 k-' + (o.scol || 'green'));
  return b;
}
/* A lit annunciation the way an avionics display shows it. */
const annun = (x, y, w, t, col) => R(x, y, w, 26, col ? `k-${col}lo s-${col}` : 'k-card s-line', 4, ' stroke-width="1.4"') + T(x + w / 2, y + 18, t, 'am mono z14 w8' + (col ? ' k-' + col : ' k-muted'));

/* ---- instrument/_fly.js ---- */
/* Module 4's instrument parts (flying on instruments). Every name starts with fl, so none can clash with another module.
   flCase(x, y, r, st): the square case behind a round instrument. st: 'ok', 'ctl' (blue, a control instrument), 'perf'
   (green, a performance instrument), 'look' (amber, where the eyes are), 'bad' (red, with a cross), 'warn' (red, no cross), 'dim'.
   flAI(x, y, r, o): an attitude indicator. o.pitch and o.bank in degrees (bank right is positive), o.span the degrees of
   pitch from the center to the edge (20 unless given), o.ladder to draw pitch lines every 5 degrees, o.st for the case.
   flTC(x, y, r, rate, ball, st): a turn coordinator, rate 1 is a standard rate turn to the right, ball -1 (left) to 1 (right).
   flHI(x, y, r, hdg, st), flASI(x, y, r, kt, st), flAlt(x, y, r, ft, st), flVSI(x, y, r, fpm, st), flRPM(x, y, r, rpm, st).
   flSix(v, st, y0): the usual six at r 32 with their names underneath. v holds asi, ai {pitch, bank}, alt, tc {rate, ball},
   hi, vsi. st holds a case state for any of them, or 'cover'. flPt(x, y, a, q): the point q out from (x, y) at a, 0 up. */
const flPt = (x, y, a, q) => [x + Math.sin(a * Math.PI / 180) * q, y - Math.cos(a * Math.PI / 180) * q];
const flRing = st => ({ ctl: 'k-card s-blue', perf: 'k-card s-green', look: 'k-amberlo s-amber', bad: 'k-redlo s-red', warn: 'k-card s-red' }[st] || 'k-card s-line');
const flCase = (x, y, r, st) => R(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12, flRing(st), 10, ` stroke-width="${!st || st === 'ok' || st === 'dim' ? 1.3 : 2.6}"`);
const flCross = (x, y, r) => L(x - r * .7, y - r * .7, x + r * .7, y + r * .7, 's-red', 3.4) + L(x + r * .7, y - r * .7, x - r * .7, y + r * .7, 's-red', 3.4);
const flRay = (x, y, a, q1, q2, cls, w) => { const p = flPt(x, y, a, q1), q = flPt(x, y, a, q2); return L(p[0], p[1], q[0], q[1], cls, w); };
const flWrap = (st, b) => st === 'dim' ? `<g opacity=".35">${b}</g>` : b;
function flAI(x, y, r, o) {
  o = o || {}; const span = o.span || 20, k = r / span, bank = o.bank || 0;
  const d = Math.max(-r + 1, Math.min(r - 1, (o.pitch || 0) * k)), w = Math.sqrt(r * r - d * d), a = x - w, z = x + w, h = y + d;
  let g = P(`M${f1(a)} ${f1(h)} A${r} ${r} 0 ${d > 0 ? 1 : 0} 1 ${f1(z)} ${f1(h)} Z`, 'k-bluelo s-blue', ' stroke-width="1.2"') + P(`M${f1(a)} ${f1(h)} A${r} ${r} 0 ${d > 0 ? 0 : 1} 0 ${f1(z)} ${f1(h)} Z`, 'k-amberlo s-amber', ' stroke-width="1.2"') + L(a, h, z, h, 's-ink', 2);
  if (o.ladder) for (let p = -20; p <= 20; p += 5) { const yy = h - p * k, half = p % 10 ? r * .14 : r * .26; if (p && Math.abs(yy - y) < r * .8) g += L(x - half, yy, x + half, yy, 's-ink', 1.3); }
  const sp = flPt(x, y, 0, r - 2);
  g += P(`M${f1(sp[0])} ${f1(sp[1])} l-6 10 h12 Z`, 'k-ink');
  let b = flCase(x, y, r, o.st) + Ci(x, y, r + 1, 'k-bg s-ink', ' stroke-width="1.4"') + `<g transform="rotate(${f1(-bank)} ${x} ${y})">${g}</g>`;
  [10, 20, 30, 45, 60].forEach(m => [-m, m].forEach(s => { b += flRay(x, y, s, r + 1, r + (m % 30 ? 5 : 7), 's-ink', m % 30 ? 1.4 : 2.4); }));
  const wt = Math.max(3.4, 2 * k);
  b += L(x - r * .62, y, x - r * .18, y, 's-ink', wt) + L(x + r * .18, y, x + r * .62, y, 's-ink', wt) + Ci(x, y, wt * .6, 'k-ink');
  return flWrap(o.st, b + (o.st === 'bad' ? flCross(x, y, r) : ''));
}
function flTC(x, y, r, rate, ball, st) {
  let b = flCase(x, y, r, st) + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.4"');
  b += flRay(x, y, -90, r - 8, r - 1, 's-ink', 2.2) + flRay(x, y, 90, r - 8, r - 1, 's-ink', 2.2) + flRay(x, y, -110, r - 8, r - 1, 's-ink', 2.2) + flRay(x, y, 110, r - 8, r - 1, 's-ink', 2.2);
  b += `<g transform="rotate(${f1(rate * 20)} ${x} ${y})">` + L(x - r * .68, y, x + r * .68, y, 's-ink', 3.6) + L(x, y, x, y - r * .26, 's-ink', 2.6) + Ci(x, y, 4.4, 'k-ink') + '</g>';
  const by = y + r * .54, bw = r * .62, br = Math.max(3.4, r * .12);
  b += R(x - bw, by - br - 2, 2 * bw, 2 * br + 4, 'k-card s-ink', br + 2, ' stroke-width="1.4"') + L(x - br - 2, by - br - 2, x - br - 2, by + br + 2, 's-ink', 1.4) + L(x + br + 2, by - br - 2, x + br + 2, by + br + 2, 's-ink', 1.4);
  b += Ci(x + Math.max(-1, Math.min(1, ball || 0)) * (bw - br - 3), by, br, 'k-ink');
  return flWrap(st, b + (st === 'bad' ? flCross(x, y, r) : ''));
}
function flHI(x, y, r, hdg, st) {
  let b = flCase(x, y, r, st) + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.4"');
  for (let h = 0; h < 360; h += r >= 44 ? 10 : 30) { const a = h - hdg; b += flRay(x, y, a, r - (h % 30 ? 5 : 9), r - 1, 's-ink', h % 30 ? 1.1 : 2); if (r >= 44 && h % 30 === 0 && (r >= 56 || h % 90 === 0)) { const t = flPt(x, y, a, r - 19); b += T(t[0], t[1] + 5, h % 90 ? String(h / 10) : 'NESW'[h / 90], 'am z14 w8'); } }
  b += sprite('c172s-icon', x, y, r * (r >= 56 ? .7 : r >= 44 ? .6 : .95), 0) + head(x, y - r + 4, 90, 'k-amber', 9);
  return flWrap(st, b + (st === 'bad' ? flCross(x, y, r) : ''));
}
/* A round gauge with a needle: ticks every 30 degrees, numbers when it's big enough. */
function flGauge(x, y, r, ang, nums, st, word) {
  let b = flCase(x, y, r, st) + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.4"');
  for (let a = 0; a < 360; a += 30) b += flRay(x, y, a, r - 6, r - 1, 's-ink', 1.4);
  b += flRay(x, y, ang, 0, r - 7, 's-ink', 3.2) + Ci(x, y, 3.6, 'k-ink');
  if (r >= 44) nums.forEach(([a, t]) => { const p = flPt(x, y, a, r - 17); b += T(p[0], p[1] + 5, t, 'am z14 w8 halo'); });
  if (word && r >= 64) b += T(x, y + r * .42, word, 'am z14 w7 k-muted halo');
  return flWrap(st, b + (st === 'bad' ? flCross(x, y, r) : ''));
}
const flASI = (x, y, r, kt, st) => flGauge(x, y, r, 20 + (Math.max(40, Math.min(200, kt)) - 40) * 300 / 160, [[57.5, '60'], [132.5, '100'], [207.5, '140'], [282.5, '180']], st, 'KNOTS');
const flVSI = (x, y, r, fpm, st) => flGauge(x, y, r, 270 + Math.max(-2000, Math.min(2000, fpm)) * 170 / 2000, [[270, '0'], [312.5, '5'], [355, '10'], [52.5, '20'], [227.5, '5'], [185, '10'], [127.5, '20']], st, r >= 44 ? 'UP / DN' : '');
const flRPM = (x, y, r, rpm, st) => flGauge(x, y, r, -135 + Math.max(0, Math.min(3500, rpm)) * 270 / 3500, [[-135, '0'], [-58, '10'], [19, '20'], [96, '30']], st, 'RPM');
function flAlt(x, y, r, ft, st) {
  let b = flCase(x, y, r, st) + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.4"');
  for (let i = 0; i < 50; i++) b += flRay(x, y, i * 7.2, r - (i % 5 ? 4 : 8), r - 1, 's-ink', i % 5 ? 1 : 1.8);
  b += flRay(x, y, (ft % 10000) / 10000 * 360, 0, r * .5, 's-ink', 5) + flRay(x, y, (ft % 1000) / 1000 * 360, 0, r * .82, 's-ink', 2.8) + Ci(x, y, 3.8, 'k-ink');
  if (r >= 44) for (let n = 0; n < 10; n++) { const p = flPt(x, y, n * 36, r - 18); b += T(p[0], p[1] + 5, String(n), 'am z14 w8 halo'); }
  return flWrap(st, b + (st === 'bad' ? flCross(x, y, r) : ''));
}
const flCover = (x, y, r) => flCase(x, y, r, 'ok') + Ci(x, y, r, 'k-bg s-muted', ' stroke-width="1.6" stroke-dasharray="4 4"') + T(x, y + 5, 'Covered', 'am z14 w7 k-muted');
const FL_POS = { asi: [62, 0], ai: [180, 0], alt: [298, 0], tc: [62, 1], hi: [180, 1], vsi: [298, 1] };
const FL_NAME = { asi: 'Airspeed', ai: 'Attitude', alt: 'Altimeter', tc: 'Turn', hi: 'Heading', vsi: 'Climb rate' };
/* One of the six, by name, at (x, y) and radius r. */
function flOne(k, x, y, r, v, st) {
  v = v || {}; if (st === 'cover') return flCover(x, y, r);
  if (k === 'ai') return flAI(x, y, r, Object.assign({ st }, v.ai));
  if (k === 'tc') return flTC(x, y, r, (v.tc || {}).rate || 0, (v.tc || {}).ball || 0, st);
  if (k === 'hi') return flHI(x, y, r, v.hi || 0, st);
  if (k === 'asi') return flASI(x, y, r, v.asi == null ? 110 : v.asi, st);
  if (k === 'alt') return flAlt(x, y, r, v.alt == null ? 3000 : v.alt, st);
  return flVSI(x, y, r, v.vsi || 0, st);
}
function flSix(v, st, y0) {
  st = st || {}; y0 = y0 || 0; let b = '';
  Object.keys(FL_POS).forEach(k => { const [x, row] = FL_POS[k], y = y0 + 43 + row * 104, s = st[k] || 'ok';
    b += flOne(k, x, y, 32, v, s) + T(x, y + 55, FL_NAME[k], 'am z14 w8' + ({ ctl: ' k-blue', perf: ' k-green', look: ' k-amber', bad: ' k-red', warn: ' k-red', dim: ' k-muted', cover: ' k-muted' }[s] || '')); });
  return b;
}
const flCenter = (k, y0) => [FL_POS[k][0], (y0 || 0) + 43 + FL_POS[k][1] * 104];
/* A numbered dot, for the order the eyes move in. */
const flNum = (x, y, n, col) => Ci(x, y, 11, `k-${col || 'amber'}`) + T(x, y + 5, String(n), 'am z14 w8 k-on');
const flTag = (x, y, w, t, col) => R(x - w / 2, y, w, 26, `k-${col}lo s-${col}`, 13, ' stroke-width="1.4"') + T(x, y + 18, t, `am z14 w8 k-${col}`);
/* A curved arrow around (x, y) at radius r, from angle a1 to a2 (0 up, clockwise positive), with its head at a2. */
function flArc(x, y, r, a1, a2, col, w, s) {
  s = s || 9; const cw = a2 > a1, back = s * .8 / r * 180 / Math.PI, e = cw ? a2 - back : a2 + back;
  const p = flPt(x, y, a1, r), q = flPt(x, y, e, r), tip = flPt(x, y, a2, r), t = a2 * Math.PI / 180;
  const deg = Math.atan2(cw ? Math.sin(t) : -Math.sin(t), cw ? Math.cos(t) : -Math.cos(t)) * 180 / Math.PI;
  return P(`M${f1(p[0])} ${f1(p[1])} A${r} ${r} 0 ${Math.abs(e - a1) > 180 ? 1 : 0} ${cw ? 1 : 0} ${f1(q[0])} ${f1(q[1])}`, `k-none s-${col}`, ` stroke-width="${w || 2.6}" stroke-linecap="round"`) + head(tip[0], tip[1], deg, `k-${col}`, s);
}

/* ---- instrument/_hold.js ---- */
/* Holding pattern geometry, shared by the holding figures. Headings are degrees true to the page: 0 is up, 90 right.
   racetrack(fix x, fix y, inbound course, turns 'R' or 'L', leg length, turn radius) gives the path and its points. */
const hv = h => [Math.sin(h * Math.PI / 180), -Math.cos(h * Math.PI / 180)];
const at = (p, h, d) => { const v = hv(h); return [p[0] + v[0] * d, p[1] + v[1] * d]; };
function racetrack(x, y, inb, turn, leg, r) {
  const s = turn === 'L' ? -90 : 90, sw = turn === 'L' ? 0 : 1, F = [x, y], A = at(F, inb + 180, leg), B = at(F, inb + s, 2 * r), C = at(A, inb + s, 2 * r);
  const p = q => f1(q[0]) + ' ' + f1(q[1]);
  return { F, A, B, C, out: (inb + 180) % 360, side: inb + s, mid: q => at(at(F, inb + 180, leg * q), inb + s, r),
    inbound: `M${p(A)} L${p(F)}`, outbound: `M${p(B)} L${p(C)}`, turns: `M${p(F)} A${r} ${r} 0 0 ${sw} ${p(B)} M${p(C)} A${r} ${r} 0 0 ${sw} ${p(A)}`,
    d: `M${p(A)} L${p(F)} A${r} ${r} 0 0 ${sw} ${p(B)} L${p(C)} A${r} ${r} 0 0 ${sw} ${p(A)} Z` };
}
/* An arrowhead partway along a leg, pointing the way it is flown. */
const legHead = (a, b, q, cls, s) => { const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q; return head(x, y, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, cls, s || 11); };
/* The full pattern: a heavy inbound leg, a lighter outbound leg, arrows and the fix. */
function pattern(k, col, o) {
  o = o || {}; const dash = o.ghost ? ' stroke-dasharray="6 5"' : '';
  return P(k.turns, 'k-none s-' + col, ` stroke-width="2.4"${dash}`) + P(k.outbound, 'k-none s-' + col, ` stroke-width="2.4"${dash}`) + P(k.inbound, 'k-none s-' + col, ` stroke-width="${o.ghost ? 2.4 : 4}"${dash}`)
    + legHead(k.A, k.F, .55, 'k-' + col) + legHead(k.B, k.C, .55, 'k-' + col) + (o.nofix ? '' : fixAt(k.F[0], k.F[1]));
}
const fixAt = (x, y) => `<path d="M${f1(x)} ${f1(y - 8)} L${f1(x + 7.5)} ${f1(y + 5)} L${f1(x - 7.5)} ${f1(y + 5)} Z" class="k-ink"/>`;
const vorAt = (x, y) => `<path d="M${f1(x - 10)} ${f1(y)} L${f1(x - 5)} ${f1(y - 8.6)} L${f1(x + 5)} ${f1(y - 8.6)} L${f1(x + 10)} ${f1(y)} L${f1(x + 5)} ${f1(y + 8.6)} L${f1(x - 5)} ${f1(y + 8.6)} Z" class="k-bg s-sblue" stroke-width="2.2"/>` + Ci(x, y, 2.4, 'k-sblue');
const north = (x, y) => arrow(x, y + 30, x, y, 'muted', 2, 9) + T(x + 8, y + 12, 'N', 'z14 w8 k-muted');
/* Rows of a label and a value, as cards down the page. */
function rowsCard(rows, y0, o) {
  o = o || {}; let y = y0, b = ''; const lx = 18, vx = o.vx || 146, vw = 344 - vx;
  rows.forEach(([k, v, cls]) => { const a = wrapT(k, vx - lx - 8, 14, true), c = wrapT(v, vw, 14, false), h = Math.max(a.length, c.length) * 18 + 14; b += R(6, y, 348, h, cls || 'k-card s-line', 8, ' stroke-width="1.2"'); a.forEach((t, i) => { b += T(lx, y + 21 + i * 18, t, 'z14 w8'); }); c.forEach((t, i) => { b += T(vx, y + 21 + i * 18, t, 'z14'); }); y += h + 7; });
  return { b, y };
}
/* The trap card used by every holding lesson: the right reading in green, the wrong one in red. */
function trapCard(rows, note) {
  let b = '', y = 8;
  rows.forEach(([h, t], i) => { const a = wrapT(t, 292, 14.5, false), hh = 34 + a.length * 19 + 8; b += R(6, y, 348, hh, i ? 'k-redlo s-red' : 'k-greenlo s-green', 10, ' stroke-width="1.4"') + `<g class="${i ? 'k-red' : 'k-green'}" transform="translate(16 ${y + 9}) scale(1)">${IC[i ? 'no' : 'ok'].replace(/currentColor/g, i ? '#EF4444' : '#22C55E')}</g>` + T(44, y + 24, h, 'z15 w8'); a.forEach((s, j) => { b += T(44, y + 46 + j * 19, s, 'z14'); }); y += hh + 8; });
  return { vb: [360, y], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + (note ? ' ' + note : '') };
}

/* ---- instrument/_inst.js ---- */
/* Module 3's instrument parts. inAlt(x, y, r, ft): a three-pointer altimeter. inScale(x, y, h, field, read): field elevation
   with its 75 foot band and what the altimeter reads. inTC(x, y, r, rate, ball): a turn coordinator, rate -1 to 1 (1 is a
   standard rate turn to the right), ball -1 (left) to 1 (right). inRose(x, y, r, hdg): a compass card with hdg at the top.
   inTag(x, y, w, t, col): a small rounded label. inPt(x, y, a, q): the point q out from (x, y) at angle a, 0 up. */
const inPt = (x, y, a, q) => [x + Math.sin(a * Math.PI / 180) * q, y - Math.cos(a * Math.PI / 180) * q];
const inTag = (x, y, w, t, col) => R(x - w / 2, y, w, 24, `k-${col}lo s-${col}`, 12, ' stroke-width="1.4"') + T(x, y + 17, t, `am z14 w8 k-${col}`);
function inAlt(x, y, r, ft) {
  const ray = (a, q1, q2, w) => { const p = inPt(x, y, a, q1), q = inPt(x, y, a, q2); return L(p[0], p[1], q[0], q[1], 's-ink', w); };
  let b = R(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12, 'k-card s-line', 12, ' stroke-width="1.3"') + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.6"');
  for (let i = 0; i < 50; i++) b += ray(i * 7.2, r - 1, r - (i % 5 ? 4 : 9), i % 5 ? 1 : 2);
  for (let n = 0; n < 10; n++) { const p = inPt(x, y, n * 36, r - 19); b += T(p[0], p[1] + 5, String(n), 'am z15 w8 halo'); }
  return b + ray(ft / 100000 * 360, 0, r * .9, 1.4) + ray(ft % 10000 / 10000 * 360, 0, r * .48, 5) + ray(ft % 1000 / 1000 * 360, 0, r * .8, 2.6) + Ci(x, y, 4, 'k-ink');
}
function inScale(x, y, h, field, read) {
  const k = h / 300, yAt = ft => y + h - (ft - field + 150) * k, ok = Math.abs(read - field) < 75;
  let b = R(x, y, 18, h, 'k-card s-line', 4, ' stroke-width="1.2"') + R(x, yAt(field + 75), 18, 150 * k, 'k-greenlo s-green', 4, ' stroke-width="1.2"');
  b += L(x - 8, yAt(field), x + 26, yAt(field), 's-ink', 2) + T(x + 40, yAt(field) + 5, thou(field) + ' field', 'z14 w8');
  b += T(x - 6, yAt(field + 75) + 5, '+75', 'ae z14 w8 k-green') + T(x - 6, yAt(field - 75) + 5, '−75', 'ae z14 w8 k-green');
  const yr = Math.max(y + 4, Math.min(y + h - 4, yAt(read)));
  const yf = yAt(field), ly = Math.abs(yr - yf) < 18 ? (yr < yf ? yf - 20 : yf + 20) : yr;
  return b + head(x + 24, yr, 180, ok ? 'k-green' : 'k-red', 12) + T(x + 40, ly + 5, thou(read) + ' reads', 'z14 w8 ' + (ok ? 'k-green' : 'k-red'));
}
function inTC(x, y, r, rate, ball) {
  const ray = (a, q1, q2, w) => { const p = inPt(x, y, a, q1), q = inPt(x, y, a, q2); return L(p[0], p[1], q[0], q[1], 's-ink', w); };
  let b = R(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12, 'k-card s-line', 12, ' stroke-width="1.3"') + Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.6"');
  b += ray(-90, r - 10, r - 1, 2.4) + ray(90, r - 10, r - 1, 2.4) + ray(-110, r - 10, r - 1, 2.4) + ray(110, r - 10, r - 1, 2.4);
  if (r >= 50) { const pl = inPt(x, y, -135, r * .42), pr = inPt(x, y, 135, r * .42); b += T(pl[0], pl[1] + 5, 'L', 'am z14 w8') + T(pr[0], pr[1] + 5, 'R', 'am z14 w8'); }
  if (r >= 50) b += T(x, y - r * .42, 'NO PITCH', 'am z14 w7 k-muted');
  b += `<g transform="rotate(${f1(rate * 20)} ${x} ${y})">` + L(x - r * .7, y, x + r * .7, y, 's-ink', 4) + L(x, y, x, y - r * .28, 's-ink', 3) + Ci(x, y, 5, 'k-ink') + '</g>';
  const by = y + r * .56, w = r * .66;
  b += R(x - w, by - 10, 2 * w, 20, 'k-card s-ink', 10, ' stroke-width="1.6"') + L(x - 11, by - 10, x - 11, by + 10, 's-ink', 1.6) + L(x + 11, by - 10, x + 11, by + 10, 's-ink', 1.6);
  return b + Ci(x + ball * (w - 10), by, 8, 'k-ink');
}
function inRose(x, y, r, hdg) {
  let b = Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.8"');
  for (let h = 0; h < 360; h += 10) { const a = h - hdg, p = inPt(x, y, a, r - 1), q = inPt(x, y, a, r - (h % 30 ? 6 : 11)); b += L(p[0], p[1], q[0], q[1], 's-ink', h % 30 ? 1.2 : 2); if (h % 30 === 0) { const t = inPt(x, y, a, r - 23); b += T(t[0], t[1] + 5, h % 90 ? String(h / 10) : 'NESW'[h / 90], 'am z15 w8'); } }
  return b;
}
/* inPlumb(o): the pitot-static plumbing, the sources on the left and the three instruments stacked on the right.
   o.pitot, o.drain, o.port: 'ok', 'bad' or 'ask'. o.alt: 'off', 'on' (open) or 'hi' (open it). o.asi, o.ft, o.vsi: the
   airspeed needle angle, the altitude and the climb needle angle. o.st: three [[lines], colour] for the right column. */
function inPlumb(o) {
  const ys = [44, 128, 212], X = 178, r = 30, e = X - r - 5, pb = o.pitot === 'bad', sb = o.port === 'bad', on = o.alt === 'on';
  const sc = sb && !on ? 's-red' : 's-blue', q = (x, y) => Ci(x, y, 10, 'k-amber') + T(x, y + 5, '?', 'am z14 w8 k-on');
  let b = L(126, 52, 126, 212, sc, 3) + L(126, 52, e, 52, sc, 3) + L(126, 128, e, 128, sc, 3) + L(126, 212, e, 212, sc, 3);
  b += L(32, 100, 126, 100, sb ? 's-red' : 's-blue', 3) + L(66, 36, e, 36, pb ? 's-red' : 's-amber', 3);
  b += T(92, 28, 'Ram air', 'z14 w7 k-amber') + T(38, 120, 'Still air', 'z14 w7 k-blue');
  b += R(10, 30, 56, 12, pb ? 'k-redlo s-red' : 'k-card s-ink', 4, ' stroke-width="1.6"') + Ci(13, 36, 2.6, 'k-ink') + Ci(48, 42, 3.4, o.drain === 'bad' ? 'k-red' : 'k-ink');
  if (pb) b += R(3, 26, 14, 20, 'k-cyanlo s-cyan', 5, ' stroke-width="1.6"');
  b += T(10, 20, 'Pitot tube', 'z14 w8' + (pb ? ' k-red' : '')) + T(10, 62, o.drain === 'bad' ? 'Drain: blocked' : 'Drain: open', 'z14 w7 ' + (o.drain === 'bad' ? 'k-red' : 'k-muted'));
  b += (sb ? Ci(24, 100, 12, 'k-cyanlo s-cyan', ' stroke-width="1.6"') : '') + Ci(24, 100, 8, 'k-card ' + (sb ? 's-red' : 's-ink'), ' stroke-width="1.8"') + Ci(24, 100, 3, sb ? 'k-red' : 'k-ink');
  b += T(8, 82, 'Static port', 'z14 w8' + (sb ? ' k-red' : ''));
  if (o.pitot === 'ask') b += q(108, 54); if (o.port === 'ask') b += q(106, 84);
  const ac = o.alt === 'off' ? 'k-card s-line' : on ? 'k-greenlo s-green' : 'k-card s-green';
  b += R(8, 176, 92, 44, ac, 8, ' stroke-width="1.6"' + (o.alt === 'hi' ? ' stroke-dasharray="5 4"' : '')) + T(54, 194, 'Alternate', 'am z14 w8') + T(54, 211, 'static', 'am z14 w8');
  b += on ? L(100, 198, 126, 198, 's-green', 3) : L(100, 198, 126, 198, 's-muted', 2, ' stroke-dasharray="3 3"');
  if (o.alt === 'hi') b += T(54, 240, 'Open it', 'am z15 w8 k-green');
  b += dial('asi', X, ys[0], r, { a: o.asi }) + dial('alt', X, ys[1], r, { a: (o.ft % 1000) / 1000 * 360 }) + dial('vsi', X, ys[2], r, { a: o.vsi });
  ['Airspeed', 'Altimeter', 'Climb rate'].forEach((h, i) => { const [ls, c] = o.st[i]; b += T(220, ys[i] - 8, h, 'z15 w8'); ls.forEach((t, j) => { b += T(220, ys[i] + 12 + j * 17, t, 'z14 w8 k-' + c); }); });
  return b;
}
/* inWet(x, y, w, hdg): the magnetic compass's window, 60 tall, with hdg under the lubber line. The pilot sees the card from
   behind, so the numbers grow to the left: flying north, 33 sits right of N. */
function inWet(x, y, w, hdg) {
  const cx = x + w / 2, half = w / 2 - 8, k = 2;
  let b = R(x, y, w, 60, 'k-card s-ink', 10, ' stroke-width="1.8"') + R(x + 6, y + 6, w - 12, 48, 'k-bg s-line', 6, ' stroke-width="1.2"');
  for (let h = 0; h < 360; h += 5) {
    const d = ((h - hdg) % 360 + 540) % 360 - 180, px = cx - d * k;
    if (Math.abs(px - cx) <= half) b += L(px, y + 6, px, y + (h % 10 ? 14 : 22), 's-ink', h % 10 ? 1.2 : 1.8);
    if (h % 30 === 0 && Math.abs(px - cx) <= half - 14) b += T(px, y + 44, h % 90 ? String(h / 10) : 'NESW'[h / 90], 'am z15 w8');
  }
  return b + L(cx, y + 1, cx, y + 30, 's-amber', 3);
}

/* ---- instrument/_nav.js ---- */
/* Module 9's shared drawing parts: what a VOR shows at a place, a VOR indicator, an HSI, a DME box and a few map pieces.
   Every name starts with nv, so nothing clashes with the other modules' helpers. */
const nvN = h => ((Math.round(h) % 360) + 360) % 360;
const nvDiff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
/* An airplane on radial rad with course crs set: the flag, and the needle in degrees (plus is right of center). */
const nvRead = (rad, crs) => { const d = nvDiff(rad, crs); return Math.abs(d) < 90 ? { flag: 'FROM', defl: -d } : { flag: 'TO', defl: nvDiff(rad, crs + 180) }; };
/* A VOR indicator as the IFH draws it: the edge of the center circle is 2 degrees, each dot 2 more, and the needle stops at 12.
   o: crs (the course set), defl (degrees, plus is right), flag ('TO', 'FROM', 'OFF', or '' for no flag), top (false hides the course readout),
   fl (true puts the flag box left of center, clear of a needle far to the right). */
function nvCdi(cx, cy, r, o) {
  const k = r * .8 / 12, d = Math.max(-12, Math.min(12, o.defl || 0)), x = cx + d * k, off = o.flag === 'OFF';
  let b = Ci(cx, cy, r, 'k-bg s-ink', ' stroke-width="2"') + Ci(cx, cy, 2 * k, 'k-none s-muted', ' stroke-width="1.6"');
  [4, 6, 8, 10].forEach(q => { b += Ci(cx + q * k, cy, 2.6, 'k-muted') + Ci(cx - q * k, cy, 2.6, 'k-muted'); });
  b += head(cx, cy - r + 13, 90, 'k-ink', 10);
  const fx = cx + r * (o.fl ? -.42 : .42); if (o.flag) b += R(fx - 22, cy + r * .3, 44, 22, off ? 'k-redlo s-red' : 'k-card s-line', 4, ' stroke-width="1.2"') + T(fx, cy + r * .3 + 16, o.flag, 'am mono z14 w8' + (off ? ' k-red' : ''));
  b += L(x, cy - r * .72, x, cy + r * .72, 's-ink', 3.6);
  if (o.top !== false) b += R(cx - 46, cy - r - 34, 92, 26, 'k-card s-ink', 5, ' stroke-width="1.4"') + T(cx, cy - r - 15, 'OBS ' + deg3(o.crs), 'am mono z15 w8');
  return b;
}
/* An HSI: the heading card turns, the course arrow points to the course set, and the bar is the needle. The dots carry no
   values here, because they differ between instruments. o: hdg, crs, defl, flag, and lab (true writes TO or FROM beside the
   triangle, on the side away from the bar). */
function nvHsi(cx, cy, r, o) {
  let b = Ci(cx, cy, r, 'k-bg s-ink', ' stroke-width="2"');
  for (let h = 0; h < 360; h += 10) { const a = h - o.hdg, p = at([cx, cy], a, r), q = at([cx, cy], a, r - (h % 30 ? 5 : 9)); b += L(p[0], p[1], q[0], q[1], 's-ink', 1.2); if (h % 30 === 0) { const t = at([cx, cy], a, r - 20); b += T(t[0], t[1] + 5, h % 90 ? String(h / 10) : 'NESW'[h / 90], 'am z14 w8'); } }
  const a = o.crs - o.hdg, k = r * .46 / 12, dd = Math.max(-12, Math.min(12, o.defl || 0)) * k, c = [cx, cy], p1 = at(c, a, r * .48), p2 = at(c, a + 180, r * .58), q1 = at(c, a, r * .3), q2 = at(c, a + 180, r * .3), off = at([0, 0], a + 90, dd), tip = at(c, a, r * .58);
  [-1, -.5, .5, 1].forEach(q => { const p = at(c, a + 90, r * .46 * q); b += Ci(p[0], p[1], 2.6, 'k-none s-muted', ' stroke-width="1.4"'); });
  b += L(p1[0], p1[1], q1[0], q1[1], 's-green', 4) + L(q2[0], q2[1], p2[0], p2[1], 's-green', 4) + head(tip[0], tip[1], a - 90, 'k-green', 13);
  b += L(q1[0] + off[0], q1[1] + off[1], q2[0] + off[0], q2[1] + off[1], 's-green', 4);
  if (o.flag === 'TO' || o.flag === 'FROM') { const fa = o.flag === 'TO' ? a : a + 180, t = at(c, fa, r * .2); b += head(t[0], t[1], fa - 90, 'k-green', 9); if (o.lab) { const l = at(t, a + (dd >= 0 ? -90 : 90), 17); b += T(l[0], l[1] + 5, o.flag, 'am mono z14 w8 k-green'); } }
  b += sprite('c172s-icon', cx, cy, r * .3, 0) + head(cx, cy - r + 1, 90, 'k-amber', 12);
  return b;
}
/* A DME box: the distance, and a second line under it. */
const nvDme = (x, y, w, nm, sub) => R(x, y, w, sub ? 64 : 48, 'k-card s-ink', 6, ' stroke-width="1.6"') + T(x + 10, y + 17, 'DME', 'z14 w8 k-muted') + T(x + w - 10, y + 39, nm, 'ae mono z22 w8') + (sub ? T(x + w - 10, y + 57, sub, 'ae z14 w7 k-muted') : '');
/* Map pieces: a radial line from a station, and an airplane seen from above on a north-up map. */
const nvRadial = (p, rad, len, cls, w, dash) => { const q = at(p, rad, len); return L(p[0], p[1], q[0], q[1], cls || 's-line', w || 1.6, dash ? ` stroke-dasharray="${dash}"` : ''); };
const nvPlane = (x, y, hdg, len) => sprite('c172s-top', x, y, len || 30, hdg);
/* Morse code drawn as dots and dashes from a string like '.- ...- .-..', starting at x. */
const nvMorse = (x, y, code, cls) => { let b = ''; for (const ch of code) { if (ch === '.') { b += Ci(x + 3, y, 2.8, cls || 'k-ink'); x += 9; } else if (ch === '-') { b += R(x, y - 3, 13, 6, cls || 'k-ink', 3); x += 17; } else x += 10; } return b; };
/* An intercept on a north-up map: the airplane on radial mine, d px out from station S and pointed inbound-ish, turns to
   intercept radial want inbound at angle a. Returns the drawing, whether the path meets the course before the station (ok),
   the heading h and the meeting point X. The two lines meet d*sin(a - diff)/sin(a) from the station, so a must beat diff. */
function nvIntMap(S, d, mine, want, a, o = {}) {
  const D = nvDiff(want, mine), side = D >= 0 ? 1 : -1, dd = Math.abs(D), crs = nvN(want + 180), h = nvN(crs - side * a), rad = Math.PI / 180;
  const P = at(S, mine, d), SX = d * Math.sin((a - dd) * rad) / Math.sin(a * rad), ok = a > dd, X = ok ? at(S, want, SX) : null;
  let b = nvRadial(S, mine, d + 26, 's-line', 1.6) + nvRadial(S, want, d + 26, 's-violet', 2.6);
  const lm = at(S, mine, d + 40), lw = at(S, want, d + 40);
  b += T(lm[0], lm[1] + 5, deg3(mine), 'am z14 w8 k-muted') + T(lw[0], lw[1] + 5, deg3(want), 'am z14 w8 k-violet');
  if (ok) { b += L(P[0], P[1], X[0], X[1], 's-green', 3); const m = at(X, crs, Math.min(36, SX * .7)); b += L(X[0], X[1], m[0], m[1], 's-violet', 3) + head(m[0], m[1], crs - 90, 'k-violet', 10) + Ci(X[0], X[1], 4, 'k-green'); }
  else { const e = at(P, h, d * .82); b += L(P[0], P[1], e[0], e[1], 's-red', 2.6, ' stroke-dasharray="7 5"') + head(e[0], e[1], h - 90, 'k-red', 10); }
  b += vorAt(S[0], S[1]) + nvPlane(P[0], P[1], o.plane == null ? h : o.plane, 30);
  return { b, ok, h, X, SX, dd, P };
}
/* A DME arc on a north-up map: the arc r px from station S, drawn clockwise from radial a1 to radial a2. */
const nvArc = (S, r, a1, a2, cls, w, dash) => { const p = at(S, a1, r), q = at(S, a2, r), big = nvN(a2 - a1) > 180 ? 1 : 0; return P(`M${f1(p[0])} ${f1(p[1])} A${f1(r)} ${f1(r)} 0 ${big} 1 ${f1(q[0])} ${f1(q[1])}`, 'k-none ' + (cls || 's-violet'), ` stroke-width="${w || 2.6}"` + (dash ? ` stroke-dasharray="${dash}"` : '')); };
/* An RMI as a small dial: the airplane points up, a tick marks the right wingtip, and the needle points rb degrees right of
   the nose (the relative bearing to the station). The card is left off, so only the needle and the wingtip read. */
function nvRmi(cx, cy, r, rb, o = {}) {
  let b = Ci(cx, cy, r, 'k-bg s-ink', ' stroke-width="2"');
  for (let a = 0; a < 360; a += 30) { const p = at([cx, cy], a, r), q = at([cx, cy], a, r - 6); b += L(p[0], p[1], q[0], q[1], 's-muted', 1.2); }
  const w1 = at([cx, cy], 90, r + 2), w2 = at([cx, cy], 90, r - 12); b += L(w1[0], w1[1], w2[0], w2[1], 's-amber', 3.4);
  const tip = at([cx, cy], rb, r * .78), tail = at([cx, cy], rb + 180, r * .6);
  b += L(tail[0], tail[1], tip[0], tip[1], 's-sblue', 3.2) + head(tip[0], tip[1], rb - 90, 'k-sblue', 10) + sprite('c172s-icon', cx, cy, r * .5, 0);
  return b;
}
/* A satellite: a body with two solar panels. dim draws it grey, for one the receiver can't use. */
const nvSat = (x, y, s, dim) => { s = s || 1; const pc = dim ? 'k-mutedlo s-muted' : 'k-bluelo s-blue', bc = dim ? 'k-mutedlo s-muted' : 'k-card s-ink'; return L(x - 16 * s, y, x + 16 * s, y, dim ? 's-muted' : 's-ink', 1.4) + R(x - 17 * s, y - 4 * s, 10 * s, 8 * s, pc, 1.5, ' stroke-width="1.2"') + R(x + 7 * s, y - 4 * s, 10 * s, 8 * s, pc, 1.5, ' stroke-width="1.2"') + R(x - 5 * s, y - 5 * s, 10 * s, 10 * s, bc, 2, ' stroke-width="1.4"'); };
/* A GPS navigator: a screen with a magenta course and the airplane on it, and a message bar under it when o.msg is set. */
function nvGpsBox(x, y, w, h, o = {}) {
  const sx = x + 10, sy = y + 10, sw = w - 20, sh = h - (o.msg ? 52 : 20), p1 = [sx + sw * .14, sy + sh * .85], p2 = [sx + sw * .88, sy + sh * .17];
  const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], hd = Math.atan2(p2[0] - p1[0], p1[1] - p2[1]) * 180 / Math.PI;
  let b = R(x, y, w, h, 'k-card s-ink', 8, ' stroke-width="1.8"') + R(sx, sy, sw, sh, 'k-bg s-line', 4, ' stroke-width="1.2"');
  b += L(p1[0], p1[1], p2[0], p2[1], 's-pink', 3) + sprite('c172s-icon', m[0], m[1], Math.min(sw, sh) * .34, hd);
  if (o.msg) b += annun(sx, y + h - 36, sw, o.msg, o.col || 'amber');
  return b;
}
/* A small altimeter dial, for baro-aiding. */
function nvAlt(x, y, r) {
  let b = Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.8"');
  for (let a = 0; a < 360; a += 36) { const p = at([x, y], a, r), q = at([x, y], a, r - 4); b += L(p[0], p[1], q[0], q[1], 's-ink', 1.2); }
  const h1 = at([x, y], 40, r * .72), h2 = at([x, y], 250, r * .5);
  return b + L(x, y, h1[0], h1[1], 's-ink', 2.4) + L(x, y, h2[0], h2[1], 's-ink', 3.2) + Ci(x, y, 2.2, 'k-ink');
}

/* ---- instrument/_panel.js ---- */
/* Six round instruments, shared by the failed panel figures. dial(kind, x, y, r, {st, bank, pitch, rate, hdg, a}) draws one:
   st is 'ok', 'bad' (red cross), 'good' (green frame), 'pitch' or 'bank' (what it's used for) or 'cover'. a is a needle angle, 0 up. */
const DIALS = { asi: 'Airspeed', ai: 'Attitude', alt: 'Altimeter', tc: 'Turn', hi: 'Heading', vsi: 'Climb rate', mc: 'Compass' };
function dial(kind, x, y, r, o) {
  o = o || {}; const st = o.st || 'ok', ring = { bad: 's-red', good: 's-green', pitch: 's-blue', bank: 's-violet' }[st] || 's-line', wide = st === 'ok' || st === 'cover' ? 1.3 : 2.4;
  const px = (a, q) => [x + Math.sin(a * Math.PI / 180) * q, y - Math.cos(a * Math.PI / 180) * q], ray = (a, q1, q2, cls, w) => { const p = px(a, q1), q = px(a, q2); return L(f1(p[0]), f1(p[1]), f1(q[0]), f1(q[1]), cls, w); };
  let b = R(x - r - 5, y - r - 5, 2 * r + 10, 2 * r + 10, 'k-card ' + ring, 9, ` stroke-width="${wide}"`);
  if (st === 'cover') return b + Ci(x, y, r, 'k-bg s-muted', ' stroke-width="1.6" stroke-dasharray="4 4"') + T(x, y + 5, 'Covered', 'am z14 w7 k-muted');
  if (kind === 'ai') {
    const d = (o.pitch || 0) * r / 24, w = Math.sqrt(r * r - d * d), a = f1(x - w), z = f1(x + w), h = f1(y + d);
    b += `<g transform="rotate(${-(o.bank || 0)} ${x} ${y})">` + P(`M${a} ${h} A${r} ${r} 0 ${d > 0 ? 1 : 0} 1 ${z} ${h} Z`, 'k-bluelo s-blue', ' stroke-width="1.2"') + P(`M${a} ${h} A${r} ${r} 0 ${d > 0 ? 0 : 1} 0 ${z} ${h} Z`, 'k-amberlo s-amber', ' stroke-width="1.2"') + L(a, h, z, h, 's-ink', 1.8) + '</g>' + L(x - r * .62, y, x - r * .2, y, 's-ink', 3.4) + L(x + r * .2, y, x + r * .62, y, 's-ink', 3.4) + Ci(x, y, 2.6, 'k-ink');
  } else {
    b += Ci(x, y, r, 'k-bg s-ink', ' stroke-width="1.4"');
    if (kind === 'mc') return b + R(x - r * .74, y - 11, r * 1.48, 22, 'k-card s-ink', 3, ' stroke-width="1.4"') + T(x, y + 6, 'N', 'am mono z16 w8') + L(x, y - 15, x, y - 9, 's-amber', 3);
    if (kind === 'tc') b += ray(-90, r - 8, r - 1, 's-ink', 2) + ray(90, r - 8, r - 1, 's-ink', 2) + ray(-110, r - 8, r - 1, 's-ink', 2) + ray(110, r - 8, r - 1, 's-ink', 2) + `<g transform="rotate(${(o.rate || 0) * 20} ${x} ${y})">` + L(x - r * .66, y, x + r * .66, y, 's-ink', 3.2) + L(x, y, x, y - r * .3, 's-ink', 2.4) + Ci(x, y, 4.2, 'k-ink') + '</g>' + P(`M${x - r * .4} ${y + r * .5} Q${x} ${y + r * .68} ${x + r * .4} ${y + r * .5}`, 'k-none s-muted', ' stroke-width="7" stroke-linecap="round"') + Ci(x, y + r * .59, 3.2, 'k-ink');
    else if (kind === 'hi') { for (let a = 0; a < 360; a += 30) b += ray(a - (o.hdg || 0), r - (a % 90 ? 5 : 9), r - 1, 's-ink', a % 90 ? 1.2 : 2); b += sprite('c172s-icon', x, y, r * .95, 0) + head(x, y - r + 3, 90, 'k-amber', 9); }
    else { for (let a = 0; a < 360; a += 30) b += ray(a, r - 5, r - 1, 's-ink', 1.2); b += ray((o.a == null ? { asi: 130, alt: 180, vsi: 270 }[kind] : o.a), 0, r - 8, 's-ink', 3) + Ci(x, y, 3.4, 'k-ink'); }
  }
  if (st === 'bad') b += L(x - r * .72, y - r * .72, x + r * .72, y + r * .72, 's-red', 3.4) + L(x + r * .72, y - r * .72, x - r * .72, y + r * .72, 's-red', 3.4);
  return b;
}
/* The usual six: airspeed, attitude and altimeter on top, turn, heading and climb rate below. */
const sixpack = (st, v, y0) => ['asi', 'ai', 'alt', 'tc', 'hi', 'vsi'].map((k, i) => { const x = [62, 180, 298][i % 3], y = (y0 || 0) + (i < 3 ? 43 : 145), s = st[k] || 'ok'; return dial(k, x, y, 32, Object.assign({ st: s }, v && v[k])) + T(x, y + 53, DIALS[k], 'am z14 w8' + ({ bad: ' k-red', good: ' k-green', pitch: ' k-blue', bank: ' k-violet', cover: ' k-muted' }[s] || '')); }).join('');

/* ---- instrument/_play.js ---- */
/* Drawings a student can change. play(kind, how, draw) makes FIG.<kind>: draw(v) gets the current values and returns
   {vb, body, alt, say, on}. vb never changes size. say is the line under the drawing, on is 1 when the answer is a good one.
   how: ask (what to do), start (the first values), ctl (sliders {k, label, min, max, step, text} and choices {k, label, opts}),
   and for an airplane to drag, at(v) for its place in the drawing and move(x, y) for the values at a place. */
function play(kind, how, draw) { FIG[kind] = f => draw(Object.assign({}, how.start, f && f.v)); Object.assign(FIG[kind], how); }
const deg3 = h => String((Math.round(h) + 359) % 360 + 1).padStart(3, '0') + '\u00b0';
const compass = h => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((h % 360) + 360) % 360) / 45) % 8];
const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const thou = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const zulu = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + String(m % 60).padStart(2, '0') + 'Z';
/* A green or red card with one big line, used for the verdict in the drawing. */
const verdict = (y, t, col, sub) => R(6, y, 348, sub ? 56 : 40, `k-${col}lo s-${col}`, 10, ' stroke-width="1.6"') + T(180, y + 26, t, `am z18 w8 k-${col}`) + (sub ? T(180, y + 46, sub, 'am z14 w7') : '');

/* ---- instrument/_rating.js ---- */
/* Module 2's shared parts: month names, a strip of calendar months, tick and cross marks, and a card with a heading. */
const rtMon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const rtMonth = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* Month number i (0 is January of the first year) as "Jan" or "January 2027". */
const rtM = i => rtMon[((i % 12) + 12) % 12];
const rtMY = (i, y0) => rtMonth[((i % 12) + 12) % 12] + ' ' + (y0 + Math.floor(i / 12));
const rtTick = (x, y, c) => P(`M${x - 7} ${y} L${x - 2} ${y + 6} L${x + 8} ${y - 7}`, 'k-none s-' + (c || 'green'), ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"');
const rtCross = (x, y, c) => P(`M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}`, 'k-none s-' + (c || 'red'), ' stroke-width="3" stroke-linecap="round"');
/* A row of n month cells from month m0, each cw wide. fill(i) gives the cell's classes for month m0 + i, or '' for a plain one. */
function rtStrip(x, y, cw, h, m0, n, fill) {
  let b = '';
  for (let i = 0; i < n; i++) {
    const m = m0 + i, c = fill ? fill(m) : '';
    b += R(x + i * cw, y, cw, h, c || 'k-card s-line', 0, ' stroke-width="1.2"') + T(x + i * cw + cw / 2, y + h / 2 + 5, rtM(m), 'am z14 w7');
    if (m % 12 === 0 && i > 0) b += L(x + i * cw, y - 8, x + i * cw, y + h + 8, 's-ink', 2);
  }
  return b;
}
/* A card: a coloured box, a heading and short lines under it. */
const rtCard = (x, y, w, h, col, head, lines) => R(x, y, w, h, col ? `k-${col}lo s-${col}` : 'k-card s-line', 10, ' stroke-width="1.5"') + T(x + 12, y + 22, head, 'z15 w8' + (col ? ' k-' + col : '')) + lines.map((t, i) => T(x + 12, y + 44 + i * 19, t, 'z14 w7')).join('');

/* ---- instrument/_wx.js ---- */
/* Shared parts for module 6, weather that matters under IFR. wxLayer is a flat layer of cloud, wxHeap a cumulus tower on a
   flat base (with an anvil when asked), wxMtn a ridge of terrain, wxGnd the ground line, wxRain and wxSnow falling precipitation, wxIce a row
   of small ice marks, wxSun the sun, wxCard a box with a heading and a big value, and wxKey a line sample with its name.
   wxFront draws a warm or cold front in cross-section inside a box, moving to the right; wxYou marks where you stand.
   wxFog is a bank of fog from the ground up to a wavy top, and wxHangar a small hangar to judge its depth by.
   wxRidge is a ridge seen from the side, with its top at x 92, the wind blowing left to right across it. wxWaveY gives the
   height of a streamline that starts level at y0 and swings by a: it rises over the ridge, then waves downwind with crests
   at x 200 and 310 and a trough at 255. wxWave draws one, wxLens a lenticular cloud, and wxRotor a rotor's turning arrow. */
const wxLayer = (x, y, w, h) => R(x, y, w, h, 'k-cloud s-line', Math.min(h / 2, 10), ' stroke-width="1.4"');
function wxHeap(cx, base, top, w, anv) {
  const tw = w * .8, k = w > 46 ? 3 : 2, H = Math.max(base - top, 16), r = Math.min(tw / k * .42, H * .3), S = H - r, n = Math.max(1, Math.round(S / 20)), bl = w * .12, yT = base - S;
  const xs = t => (w - tw) / 2 * t; let d = `M${f1(cx - w / 2)} ${f1(base)}`;
  for (let i = 0; i < n; i++) { const t1 = (i + 1) / n, tm = (i + .5) / n; d += ` Q${f1(cx - w / 2 + xs(tm) - bl)} ${f1(base - S * tm)} ${f1(cx - w / 2 + xs(t1))} ${f1(base - S * t1)}`; }
  for (let j = 0; j < k; j++) { const xa = cx - tw / 2 + tw * j / k, xb = cx - tw / 2 + tw * (j + 1) / k; d += ` C${f1(xa - 2)} ${f1(yT - 1.6 * r)} ${f1(xb + 2)} ${f1(yT - 1.6 * r)} ${f1(xb)} ${f1(yT)}`; }
  for (let i = n - 1; i >= 0; i--) { const t1 = i / n, tm = (i + .5) / n; d += ` Q${f1(cx + w / 2 - xs(tm) + bl)} ${f1(base - S * tm)} ${f1(cx + w / 2 - xs(t1))} ${f1(base - S * t1)}`; }
  const a = anv ? P(`M${f1(cx - anv[0])} ${f1(top + 6)} L${f1(cx + anv[1])} ${f1(top)} L${f1(cx + anv[1] + 4)} ${f1(top + 12)} L${f1(cx - anv[0] + 6)} ${f1(top + 18)} Z`, 'k-cloud s-line', ' stroke-width="1.4" stroke-linejoin="round"') : '';
  return P(d + ' Z', 'k-cloud s-line', ' stroke-width="1.4" stroke-linejoin="round"') + a;
}
const wxMtn = pts => P('M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z', 'k-card s-muted', ' stroke-width="1.8" stroke-linejoin="round"');
const wxGnd = (y, x1, x2) => L(x1 == null ? 6 : x1, y, x2 == null ? 354 : x2, y, 's-ink', 2);
const wxRain = (x, y, w, h, col) => { let b = ''; for (let i = 0, n = Math.max(2, Math.round(w / 14)); i < n; i++) { const xx = x + 4 + i * (w - 8) / Math.max(1, n - 1), yy = y + (i % 2) * 6; b += L(xx, yy, xx - 3, yy + h, 's-' + (col || 'blue'), 2, ' stroke-linecap="round"'); } return b; };
const wxSnow = (x, y, w, col) => { let b = ''; for (let i = 0, n = Math.max(2, Math.round(w / 16)); i < n; i++) { const xx = x + 5 + i * (w - 10) / Math.max(1, n - 1), yy = y + (i % 2) * 8; b += L(xx - 4, yy, xx + 4, yy, 's-' + (col || 'blue'), 1.6) + L(xx, yy - 4, xx, yy + 4, 's-' + (col || 'blue'), 1.6); } return b; };
const wxIce = (x, y, w, col) => { let b = ''; for (let i = 0, n = Math.max(1, Math.round(w / 18)); i < n; i++) { const xx = x + 9 + i * 18; b += P(`M${f1(xx)} ${f1(y - 6)} L${f1(xx + 5)} ${f1(y)} L${f1(xx)} ${f1(y + 6)} L${f1(xx - 5)} ${f1(y)} Z`, 'k-bluelo s-' + (col || 'blue'), ' stroke-width="1.6"'); } return b; };
const wxSun = (x, y, r) => { let b = ''; for (let a = 0; a < 360; a += 45) { const q = a * Math.PI / 180; b += L(x + Math.cos(q) * (r + 4), y + Math.sin(q) * (r + 4), x + Math.cos(q) * (r + 11), y + Math.sin(q) * (r + 11), 's-amber', 2.2, ' stroke-linecap="round"'); } return b + Ci(x, y, r, 'k-amber'); };
const wxCard = (x, y, w, h, col, head, val, sub) => R(x, y, w, h, col ? `k-${col}lo s-${col}` : 'k-card s-line', 10, ' stroke-width="1.5"') + T(x + w / 2, y + 22, head, 'am z14 w8') + (val ? T(x + w / 2, y + (sub ? h - 28 : h - 14), val, `am z18 w8${col ? ' k-' + col : ''}`) : '') + (sub ? T(x + w / 2, y + h - 10, sub, 'am z14 w7') : '');
const wxKey = (x, y, col, t, dash) => L(x, y - 5, x + 22, y - 5, 's-' + col, 3, dash ? ` stroke-dasharray="${dash}"` : '') + T(x + 28, y, t, `z14 w8 k-${col === 'ink' ? 'ink' : col}`);
function wxFront(kind, x, y, w, h, o) {
  o = o || {}; const u = f => x + f * w, v = f => y + h - f * h, G = y + h; let b = '';
  if (kind === 'warm') {
    b += P(`M${f1(u(.26))} ${f1(G)} L${f1(u(1))} ${f1(v(.62))} L${f1(u(1))} ${f1(G)} Z`, 'k-bluelo') + L(u(.26), G, u(1), v(.62), 's-blue', 2.4);
    b += R(u(.6), v(.07), .26 * w, .07 * h, 'k-cloud', 4);
    b += wxRain(u(.3), v(.3) + 3, .25 * w, .3 * h - 8) + wxLayer(u(.2), v(.64), .42 * w, .34 * h) + wxLayer(u(.52), v(.79), .32 * w, .12 * h);
    [.8, .88, .96].forEach(f => { b += P(`M${f1(u(f) - 12)} ${f1(v(.9))} q10 -8 24 -6`, 'k-none s-line', ' stroke-width="2" stroke-linecap="round"'); });
    if (o.sc) b += cloudAt(u(.07), v(.42), .42) + cloudAt(u(.17), v(.47), .36);
  } else {
    const nose = `M${f1(u(0))} ${f1(v(.5))} C${f1(u(.36))} ${f1(v(.48))} ${f1(u(.56))} ${f1(v(.36))} ${f1(u(.6))} ${f1(G)}`;
    b += P(nose + ` L${f1(u(0))} ${f1(G)} Z`, 'k-bluelo') + P(nose, 'k-none s-blue', ' stroke-width="2.4"');
    if (o.cb) b += wxRain(u(.56), v(.34) + 3, .15 * w, .34 * h - 8) + wxHeap(u(.64), v(.34), v(.94), .2 * w, [.16 * w, .34 * w]);
    if (o.layer) b += wxRain(u(.26), v(.6) + 3, .3 * w, .6 * h - 8) + wxLayer(u(.1), v(.8), .52 * w, .2 * h);
    if (o.cu) b += cloudAt(u(.14), v(.28), .4) + cloudAt(u(.3), v(.24), .36);
  }
  return b;
}
const wxYou = (x, G) => L(x, G - 16, x, G, 's-acc', 2.4) + Ci(x, G - 20, 6, 'k-acc') + T(x, G + 20, 'You', 'am z14 w8 k-acc');
const wxFog = (x1, x2, top, G, cls) => { let d = `M${f1(x1)} ${f1(G)} L${f1(x1)} ${f1(top + 4)}`; const n = Math.max(2, Math.round((x2 - x1) / 34)), s = (x2 - x1) / n; for (let i = 0; i < n; i++) d += ` q${f1(s / 2)} ${i % 2 ? 7 : -7} ${f1(s)} 0`; return P(d + ` L${f1(x2)} ${f1(G)} Z`, cls || 'k-cloud s-line', ' stroke-width="1.2" opacity=".92"'); };
const wxHangar = (x, G) => P(`M${x} ${G} L${x} ${G - 22} Q${x + 33} ${G - 44} ${x + 66} ${G - 22} L${x + 66} ${G} Z`, 'k-card s-ink', ' stroke-width="1.6"') + R(x + 22, G - 16, 22, 16, 'k-muted');
const wxRidge = g => wxMtn([[6, g], [6, g - 24], [44, g - 46], [76, g - 92], [92, g - 104], [110, g - 92], [140, g - 46], [172, g - 12], [196, g], [354, g]]);
const wxWaveY = (x, y0, a) => { const q = Math.min(1, Math.max(0, (x - 130) / 45)), s = q * q * (3 - 2 * q); return y0 - a * (.9 * Math.exp(-(((x - 92) / 34) ** 2)) + s * .7 * Math.cos(2 * Math.PI * (x - 200) / 110)); };
const wxWave = (y0, a, cls, extra) => { let d = ''; for (let x = 6; x <= 354; x += 6) d += (d ? ' L' : 'M') + f1(x) + ' ' + f1(wxWaveY(x, y0, a)); return P(d, 'k-none ' + (cls || 's-blue'), extra == null ? ' stroke-width="1.8" stroke-dasharray="6 5"' : extra); };
const wxLens = (cx, cy, w, h) => P(`M${f1(cx - w / 2)} ${f1(cy)} Q${f1(cx)} ${f1(cy - h)} ${f1(cx + w / 2)} ${f1(cy)} Q${f1(cx)} ${f1(cy + h * .55)} ${f1(cx - w / 2)} ${f1(cy)} Z`, 'k-cloud s-line', ' stroke-width="1.5"');
const wxRotor = (cx, cy, r) => P(`M${f1(cx - r)} ${f1(cy)} A${f1(r)} ${f1(r)} 0 1 1 ${f1(cx + r * .2)} ${f1(cy + r * .98)}`, 'k-none s-red', ' stroke-width="2.6" stroke-linecap="round"') + head(cx - r * .02, cy + r, 180, 'k-red', 9);

/* ---- instrument/ap_plate.js ---- */
{
/* FIG.ap_plate: the sections of an approach chart, drawn from a made-up chart. Modes: 'ask' and 'solved' (what the line
   under 2500 means), 'strip' (title and briefing strip), 'plan' (the view from above), 'profile' (the view from the side
   with the four kinds of altitude), 'mins' (the minimums table), 'fit' (is it current, and can you fly it). */
FIG.ap_plate = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += T(14, 24, 'Profile view', 'z14 w8 k-muted') + ground(196, 292, 340);
    b += L(16, 66, 96, 66, 's-ink', 3) + L(96, 66, 292, 194, 's-ink', 3) + maltese(96, 66, 9) + L(96, 80, 96, 196, 's-line', 1.4, ' stroke-dasharray="4 4"') + T(96, 214, 'PECAN', 'am z14 w8') + T(316, 214, 'Runway 9', 'am z14 w8');
    b += altTag(96, 44, '2500', 'min', s ? 'k-green' : 'k-amber', 18);
    b += s ? P('M8 60 L62 60 L62 30 L8 30 Z', 'k-greenlo s-green', ' stroke-width="1.4"') + T(35, 50, 'OK', 'am z14 w8 k-green') + P('M8 72 L62 72 L62 118 L8 118 Z', 'k-redlo s-red', ' stroke-width="1.4"') + T(35, 92, 'Too', 'am z14 w8 k-red') + T(35, 109, 'low', 'am z14 w8 k-red') + T(238, 92, 'Line under:', 'am z15 w8 k-green') + T(238, 111, 'at or above', 'am z15 w8 k-green') : T(238, 92, 'What does the', 'am z15 w8 k-amber') + T(238, 111, 'line mean?', 'am z15 w8 k-amber');
    return { vb: [360, 226], body: b, alt: s ? 'The profile view of an approach. The altitude 2500 at PECAN has a line under it, so it is a minimum: at or above 2,500 feet is fine and below it is too low.' : 'The profile view of an approach. The altitude over the fix PECAN is 2500 with a line under it. What does the line mean?' };
  }
  if (mode === 'strip') {
    b += chartBox(6, 40) + T(16, 32, 'ILS or LOC RWY 9', 'z18 w8') + T(344, 31, 'Cedar Flats', 'ae z14 w8 k-muted');
    const C = [[6, 98, 'LOC I-CFT', '110.3'], [104, 98, 'APP CRS', '090\u00b0'], [202, 152, '', '']];
    C.forEach(([x, w, a, v], i) => { b += R(x, 46, w, 62, 'k-card s-ink', 0, ' stroke-width="1.4"'); if (a) b += T(x + w / 2, 66, a, 'am z14 k-muted w7') + T(x + w / 2, 92, v, 'am mono z18 w8'); });
    [['Rwy ldg', '5500'], ['TDZE', '840'], ['Apt elev', '852']].forEach(([a, v], i) => { b += T(212, 64 + i * 18, a, 'z14 k-muted w7') + T(344, 64 + i * 18, v, 'ae mono z14 w8'); });
    b += R(6, 108, 348, 62, 'k-card s-ink', 0, ' stroke-width="1.4"') + T(16, 128, 'MISSED APPROACH', 'z14 w8 k-muted') + T(16, 145, 'Climb to 1500, then climbing left turn', 'z14 w7') + T(16, 162, 'to 3000 direct CFT VOR and hold.', 'z14 w7');
    ['ATIS|124.35', 'Approach|125.1', 'Tower|118.4', 'Ground|121.7'].forEach((s, i) => { const [a, v] = s.split('|'); b += R(6 + i * 87, 170, 87, 44, 'k-card s-ink', 0, ' stroke-width="1.4"') + T(49.5 + i * 87, 188, a, 'am z14 k-muted w7') + T(49.5 + i * 87, 206, v, 'am mono z14 w8'); });
    return { vb: [360, 222], body: b, alt: 'The top of a made-up chart. The title is ILS or LOC runway 9. Below it: localizer 110.3, approach course 090 degrees, 5,500 feet of landing runway, touchdown zone elevation 840 and airport elevation 852. Then the missed approach in words, and the frequencies in the order you will use them.' };
  }
  if (mode === 'plan') {
    b += R(6, 6, 348, 238, 'k-card s-ink', 4, ' stroke-width="1.6"');
    b += feather(330, 150, 150, 11) + L(56, 150, 262, 150, 's-ink', 4) + head(238, 150, 0, 'k-ink', 13) + R(272, 147, 34, 6, 'k-ink', 1);
    b += arrow(74, 66, 74, 140, 'ink', 2, 9) + vorAt(74, 50) + T(74, 32, 'CFT VOR (IAF)', 'am z14 w8 k-sblue') + T(82, 104, '3000', 'z14 w8 mono') + T(82, 121, 'NoPT', 'z14 w8');
    b += fixAt(74, 150) + T(74, 176, 'BRONC', 'am z14 w8') + T(74, 193, '(IF)', 'am z14 w8 k-muted') + fixAt(166, 150) + T(166, 176, 'PECAN', 'am z14 w8') + T(166, 193, '(FAF)', 'am z14 w8 k-muted') + T(214, 140, '090\u00b0', 'am z14 w8 mono');
    b += P('M290 142 C296 104 250 62 98 50', 'k-none s-ink', ' stroke-width="1.8" stroke-dasharray="7 4"') + head(90, 49.4, 184, 'k-ink', 9) + T(270, 98, 'missed', 'z14 k-muted w7');
    b += P('M318 178 L324 164 L330 178', 'k-none s-ink', ' stroke-width="2.4"') + Ci(324, 175, 1.8, 'k-ink') + T(324, 195, '1478', 'am mono z14 w8');
    b += Ci(316, 46, 28, 'k-bg s-ink', ' stroke-width="1.6"') + T(316, 51, '3100', 'am mono z14 w8') + T(278, 24, 'MSA', 'ae z14 w8 k-muted');
    b += L(18, 210, 48, 210, 's-ink', 4) + T(54, 215, 'procedure', 'z14 k-muted w7') + L(136, 210, 166, 210, 's-ink', 2) + T(172, 215, 'route in', 'z14 k-muted w7') + L(240, 210, 270, 210, 's-ink', 1.8, ' stroke-dasharray="7 4"') + T(276, 215, 'missed', 'z14 k-muted w7') + T(180, 235, 'Courses are magnetic, distances in NM', 'am z14 k-muted');
    return { vb: [360, 250], body: b, alt: 'The plan view of a made-up chart. A route from the CFT VOR, an initial approach fix, leads down to BRONC, the intermediate fix, at 3,000 feet with no procedure turn. The thick line runs 090 degrees through PECAN, the final approach fix, to runway 9. A dashed line shows the missed approach back to the VOR. A circle gives the minimum safe altitude, 3,100 feet, and a bold symbol marks the highest obstacle, 1,478 feet.' };
  }
  if (mode === 'profile') {
    const K = [['2500', 'min', 'At or above', 'green'], ['4000', 'max', 'At or below', 'violet'], ['3000', 'man', 'Exactly', 'amber'], ['2600', 'rec', 'A suggestion', 'blue']];
    K.forEach(([t, k, w, c], i) => { const x = 6 + i * 88; b += R(x, 6, 84, 70, `k-${c}lo s-${c}`, 8, ' stroke-width="1.4"') + altTag(x + 42, 38, t, k, '', 18) + wrapT(w, 80, 14, true).map((q, j, a) => T(x + 42, 64 + (a.length > 1 ? j * 14 - 6 : 0), q, 'am z14 w8')).join(''); });
    b += ground(236, 296, 344) + L(12, 118, 60, 118, 's-ink', 2.6) + L(60, 118, 110, 132, 's-ink', 2.6) + L(110, 132, 296, 232, 's-ink', 2.6);
    b += L(60, 118, 60, 236, 's-line', 1.4, ' stroke-dasharray="4 4"') + L(110, 132, 110, 236, 's-line', 1.4, ' stroke-dasharray="4 4"') + altTag(60, 106, '3000', 'min') + altTag(136, 122, '2500', 'min') + bolt(110, 131) + maltese(110, 168, 8);
    b += T(60, 254, 'BRONC', 'am z14 w8') + T(118, 254, 'PECAN', 'am z14 w8') + T(320, 254, 'Rwy 9', 'am z14 w8') + T(262, 170, 'GS 3.00\u00b0', 'am z14 w8') + T(262, 187, 'TCH 50', 'am z14 w8') + T(204, 230, '5.1 NM', 'am z14 w8 k-muted');
    return { vb: [360, 264], body: b, alt: 'Four altitudes: a line under means at or above, a line over means at or below, both lines mean exactly that altitude, and no line means it is a suggestion. Below, the profile: 3,000 feet or higher to BRONC, 2,500 feet or higher at PECAN, where a lightning bolt marks the glide slope intercept, then a 3 degree glide slope over 5.1 miles to runway 9.' };
  }
  if (mode === 'mins') {
    const m = minsTable(8, [['S-ILS 9', [['1040/24', 4, '200 (200-\u00bd)']]], ['S-LOC 9', [['1240/24', 2, '400 (400-\u00bd)'], ['1240/40', 2, '400 (400-\u00be)']]], ['CIRCLING', [['1400-1', 2, '548 (600-1)'], ['1480-1\u00be', 1, '628'], ['1520-2', 1, '668']]]], { hl: 0 });
    b += m.b + T(12, m.y + 26, '1040', 'z15 w8 mono') + T(64, m.y + 26, 'decision altitude, feet MSL', 'z14') + T(12, m.y + 47, '/24', 'z15 w8 mono') + T(64, m.y + 47, 'runway visual range 2,400 feet', 'z14') + T(12, m.y + 68, '200', 'z15 w8 mono') + T(64, m.y + 68, 'feet above the touchdown zone', 'z14') + T(12, m.y + 89, '( )', 'z15 w8 mono') + T(64, m.y + 89, 'military numbers, skip these', 'z14');
    return { vb: [360, m.y + 100], body: b, alt: 'A minimums table with a row for the ILS, a row for the localizer and a row for circling, and a column for each approach category. The ILS row reads 1040 slash 24, 200: a decision altitude of 1,040 feet, a runway visual range of 2,400 feet, and 200 feet above the touchdown zone. The numbers in parentheses are for the military.' };
  }
  if (mode === 'fit') {
    const r = rowsCard([['Dates', 'Today is inside the dates on the side'], ['NOTAMs', 'Nothing changes this procedure'], ['Title', 'You have what guides you on final'], ['Equipment', 'You have what the boxes and notes ask for'], ['Altimeter', 'You can get the setting it\u2019s based on'], ['Time', 'No note says NA at night']], 8, { vx: 116 });
    return { vb: [360, r.y], body: r.b, alt: 'Six checks before you use a chart. The dates include today. No NOTAM changes the procedure. You have the navigation in the title. In the airplane, you have the equipment in the boxes and notes, you can get the altimeter setting it is based on, and no note rules it out at night.' };
  }
  return null;
};

}
/* ---- instrument/av_vor.js ---- */
{
/* FIG.av_vor: VOR and localizer approaches. Modes: 'ask' and 'solved' (finding the missed approach point with a clock),
   'where' (station on the airport, or short of it), 'five' (what to do at the fix), 'wide' (a VOR needle against a localizer
   needle), 'map' (four ways to know you're there), 'kin' (back course, LDA, SDF, circling only). */
FIG.av_vor = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += ground(150, 286, 340) + L(16, 50, 92, 50, 's-ink', 3) + L(92, 50, 212, 112, 's-ink', 3) + L(212, 112, 268, 112, 's-ink', 3) + sprite('c172s-side', 40, 41, 54, 0) + maltese(92, 50, 6) + L(92, 58, 92, 150, 's-line', 1.4, ' stroke-dasharray="4 4"') + L(286, 70, 286, 150, 's-line', 1.4, ' stroke-dasharray="4 4"') + T(92, 172, 'FAF', 'am z14 w8') + T(286, 172, 'MAP', 'am z14 w8') + L(100, 138, 278, 138, 's-amber', 2) + head(98, 138, 180, 'k-amber', 8) + head(280, 138, 0, 'k-amber', 8) + T(160, 130, '5.1 NM', 'am z14 w8 k-amber halo');
    b += T(190, 34, 'Groundspeed 90 knots', 'z14 w8') + T(190, 53, 'No DME, no GPS', 'z14 w7 k-muted');
    b += s ? R(6, 186, 348, 50, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 207, '5.1 miles at 90 knots = 3:24', 'am z15 w8 k-green') + T(180, 226, 'Start the clock at the fix', 'am z14 w7') : T(180, 204, 'How will you know you\u2019re at the MAP?', 'am z15 w8 k-amber');
    return { vb: [360, s ? 244 : 216], body: b, alt: s ? 'From the side: 5.1 miles from the final approach fix to the missed approach point. At 90 knots that takes 3 minutes 24 seconds, so you start the clock at the fix.' : 'From the side: an airplane at 90 knots reaches the final approach fix, 5.1 miles before the missed approach point. It has no DME and no GPS. How will you know you\u2019re at the missed approach point?' };
  }
  if (mode === 'where') {
    b += R(6, 6, 348, 96, 'k-card s-line', 10, ' stroke-width="1.2"') + T(18, 28, 'Station on the airport', 'z14 w8') + L(24, 66, 268, 66, 's-ink', 3) + head(190, 66, 0, 'k-ink', 11) + R(256, 63, 62, 6, 'k-ink', 1) + vorAt(286, 50) + T(286, 90, 'MAP is the station', 'am z14 w8 k-blue') + T(18, 90, 'You fly TO it', 'z14 k-muted');
    b += R(6, 110, 348, 96, 'k-card s-line', 10, ' stroke-width="1.2"') + T(18, 132, 'Station short of the airport', 'z14 w8') + L(24, 170, 268, 170, 's-ink', 3) + head(70, 170, 0, 'k-ink', 11) + head(226, 170, 0, 'k-ink', 11) + R(270, 167, 62, 6, 'k-ink', 1) + vorAt(130, 170) + T(130, 194, 'FAF is the station', 'am z14 w8 k-blue') + T(292, 194, 'You fly FROM it', 'am z14 k-muted');
    b += T(180, 228, 'Close to the station, the needle gets quick', 'am z14 w8');
    return { vb: [360, 238], body: b, alt: 'Two kinds of VOR approach. With the station on the airport, you fly to it and the station is the missed approach point. With the station short of the airport, it is the final approach fix and you fly from it to the runway. Close to the station, the needle gets quick.' };
  }
  if (mode === 'five') {
    [['Turn', 'to the final course', 'blue'], ['Time', 'start the clock', 'violet'], ['Twist', 'set the new course, if it changes', 'amber'], ['Throttle', 'back, and start down', 'green'], ['Talk', 'report, if you\u2019re asked to', 'cyan']].forEach(([h, t, c], i) => { const y = 6 + i * 44; b += R(6, y, 348, 38, 'k-card s-line', 8, ' stroke-width="1.2"') + R(6, y, 6, 38, 'k-' + c, 2) + T(26, y + 25, h, 'z16 w8 k-' + c) + T(108, y + 25, t, 'z14 w7'); });
    return { vb: [360, 228], body: b, alt: 'Five things in order at the final approach fix. Turn to the final course. Time: start the clock. Twist: set the new course if it changes. Throttle back and start down. Talk: report if you are asked to.' };
  }
  if (mode === 'wide') {
    b += T(90, 22, 'VOR', 'am z16 w8 k-blue') + T(270, 22, 'Localizer', 'am z16 w8 k-green') + L(180, 10, 180, 206, 's-line', 1.4);
    b += P('M90 168 L56 40 L124 40 Z', 'k-bluelo s-blue', ' stroke-width="1.4"') + L(90, 40, 90, 168, 's-ink', 1.6, ' stroke-dasharray="5 4"') + vorAt(90, 168) + T(90, 192, '10 to 12\u00b0 each side', 'am z14 w8');
    b += P('M270 168 L261.500 40 L278.500 40 Z', 'k-greenlo s-green', ' stroke-width="1.4"') + L(270, 40, 270, 168, 's-ink', 1.6, ' stroke-dasharray="5 4"') + R(266, 166, 8, 14, 'k-ink', 1) + T(270, 200, '2\u00bd\u00b0 each side', 'am z14 w8');
    b += T(180, 230, 'Same needle, four times as touchy', 'am z15 w8 k-amber');
    return { vb: [360, 240], body: b, alt: 'Two wedges showing how far off course gives a full needle. For a VOR it is 10 to 12 degrees each side. For a localizer it is two and a half degrees each side, so the same needle is about four times as touchy.' };
  }
  if (mode === 'map') {
    const r = rowsCard([['The clock', 'From the FAF, at your groundspeed'], ['DME', 'The distance printed at the MAP'], ['GPS', 'The MAP waypoint, if you can use it here'], ['The station', 'TO changes to FROM over a VOR on the airport'], ['Time table', '60\u00a0kt\u00a05:06, 90\u00a0kt\u00a03:24, 120\u00a0kt\u00a02:33', 'k-greenlo s-green']], 8, { vx: 118 });
    return { vb: [360, r.y], body: r.b, alt: 'Ways to know you are at the missed approach point: a clock started at the final approach fix, a DME distance, a GPS waypoint, or passing a VOR on the airport. The time table for 5.1 miles reads 5:06 at 60 knots, 3:24 at 90 and 2:33 at 120.' };
  }
  if (mode === 'kin') {
    const r = rowsCard([['VOR-A', 'A letter and no runway: circling minimums only'], ['LOC BC', 'The back course. The needle works backward on a plain CDI'], ['LDA', 'As good as a localizer, but not lined up with the runway'], ['SDF', 'Like a localizer, with a course 6\u00b0 or 12\u00b0 wide']], 8, { vx: 104 });
    return { vb: [360, r.y], body: r.b, alt: 'Four relatives. VOR-A: a letter and no runway, so circling minimums only. LOC BC: the back course, where the needle works backward on a plain course indicator. LDA: as good as a localizer but not lined up with the runway. SDF: like a localizer, with a course 6 or 12 degrees wide.' };
  }
  return null;
};

}
/* ---- instrument/ca_missed.js ---- */
{
/* FIG.ca_missed: flying the missed approach at Cedar Flats. "Climb to 1500, then climbing left turn to 3000 direct CFT VOR and
   hold." Modes: 'ask' and 'solved' (missed two miles early), 'when' (what sends you around), 'steps' (power, pitch, climbing,
   clean up), 'path' (the three parts of the chart's words), 'call' (the call, the GPS and the autopilot). */
FIG.ca_missed = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  const nd = (x, y, n, c) => Ci(x, y, 11, 'k-' + c) + T(x, y + 5, n, 'am z14 w8 k-on');
  const plan = () => L(14, 132, 236, 132, 's-ink', 3) + R(252, 128, 62, 8, 'k-ink', 1) + vorAt(56, 44) + T(14, 74, 'CFT VOR', 'z14 w8 k-sblue') + T(294, 154, 'Runway 9', 'am z14 w8') + L(236, 122, 236, 142, 's-ink', 2.4);
  const miss = (cls, w, x0) => P(`M${x0 || 236} 132 H306 A36 36 0 0 0 306 60 L74 45`, 'k-none ' + cls, ` stroke-width="${w}"` + (cls === 's-ink' ? ' stroke-dasharray="7 4"' : ''));
  const chart = y => R(6, y, 348, 46, 'k-card s-ink', 0, ' stroke-width="1.4"') + T(16, y + 19, 'Climb to 1500, then climbing left turn', 'z14 w7') + T(16, y + 37, 'to 3000 direct CFT VOR and hold.', 'z14 w7');
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += plan() + (s ? miss('s-green', 3.4, 140) + head(70, 44.6, 184, 'k-green', 12) + P('M128 118 C126 92 112 74 88 62', 'k-none s-red', ' stroke-width="2.8" stroke-dasharray="6 5"') + head(83, 59, 208, 'k-red', 11) : miss('s-ink', 1.8) + head(70, 44.6, 184, 'k-ink', 9)) + sprite('c172s-top', 126, 132, 34, 90);
    b += s ? T(142, 100, 'Nobody checked', 'z14 w8 k-red') + T(142, 117, 'this for hills', 'z14 w8 k-red') + T(236, 160, 'MAP', 'am z14 w8 k-green') : T(8, 126, '2 miles to go', 'z14 w8') + T(8, 160, '1,530 feet', 'z14 w8') + T(230, 160, 'MAP', 'ae z14 w7 k-muted');
    b += chart(178) + (s ? R(6, 232, 348, 54, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 254, 'Climb now. Turn later.', 'am z16 w8 k-green') + T(180, 275, 'Follow the course to the MAP before you turn', 'am z14 w7') : T(180, 248, 'You go missed here. What do you do?', 'am z16 w8 k-amber'));
    return { vb: [360, s ? 296 : 262], body: b, alt: s ? 'You climb right away and stay on the final course to the missed approach point. Then you fly the climbing left turn to the VOR. A turn two miles early crosses ground that nobody checked for hills.' : 'You are two miles from runway 9 at 1,530 feet and you decide to go missed. The chart says: climb to 1500, then climbing left turn to 3000 direct CFT VOR and hold. What do you do?' };
  }
  if (mode === 'when') {
    const y = x => 36 + (x - 14) * .4342, go = (x, n, dx, dy) => P(`M${x} ${f1(y(x))} Q${x + dx * .5} ${f1(y(x) + 2)} ${x + dx} ${f1(y(x) - dy)}`, 'k-none s-red', ' stroke-width="3"') + head(x + dx + 4, y(x) - dy - 6, -54, 'k-red', 11) + nd(x, y(x), n, 'red');
    b += ground(172, 300, 348) + L(14, 36, 324, y(324), 's-green', 3) + L(14, 129, 346, 129, 's-line', 1.4, ' stroke-dasharray="5 4"') + T(16, 122, '1,040: DA', 'z14 w8') + go(92, '1', 34, 24) + go(228, '2', 32, 26) + go(284, '3', 30, 28);
    b += T(142, 36, 'It isn\u2019t stable', 'z14 w8') + T(346, 78, 'At the DA, nothing in sight', 'ae z14 w8') + T(16, 154, 'Below the DA, it goes wrong', 'z14 w8') + T(180, 198, 'Any one of these, and you climb', 'am z16 w8 k-red');
    return { vb: [360, 210], body: b, alt: 'Final approach from the side, with three places you might go missed. One: on the way down, when the approach is not stable. Two: at the DA with nothing in sight. Three: below the DA, when the landing goes wrong. In each one you climb.' };
  }
  if (mode === 'steps') {
    const box = (i, n, h) => { const x = 6 + (i % 2) * 178, y = 6 + (i > 1 ? 112 : 0); return [x, y, R(x, y, 170, 104, 'k-card s-line', 10, ' stroke-width="1.4"') + nd(x + 20, y + 20, n, 'green') + T(x + 38, y + 25, h, 'z15 w8')]; };
    let [x, y, c] = box(0, '1', 'Power'); b += c + R(x + 24, y + 48, 40, 40, 'k-bg s-ink', 6, ' stroke-width="1.8"') + L(x + 64, y + 68, x + 78, y + 68, 's-ink', 5) + Ci(x + 86, y + 68, 11, 'k-ink') + arrow(x + 150, y + 68, x + 106, y + 68, 'green', 3.4, 12);
    [x, y, c] = box(1, '2', 'Pitch'); { const cx = x + 85, cy = y + 66, r = 32; b += c + Ci(cx, cy, r, 'k-bluelo s-ink', ' stroke-width="2"') + P(`M${f1(cx - 29.7)} ${cy + 12} A${r} ${r} 0 0 0 ${f1(cx + 29.7)} ${cy + 12} Z`, 'k-amberlo s-ink', ' stroke-width="1.6"') + L(cx - 20, cy, cx - 7, cy, 's-amber', 4) + L(cx + 7, cy, cx + 20, cy, 's-amber', 4) + Ci(cx, cy, 2.8, 'k-amber') + arrow(cx + 52, cy + 20, cx + 52, cy - 14, 'green', 3.4, 12); }
    [x, y, c] = box(2, '3', 'Climbing?'); { const g = (cx, a, t) => Ci(cx, y + 62, 24, 'k-bg s-ink', ' stroke-width="2"') + L(cx, y + 62, cx + 17 * Math.cos(a), y + 62 + 17 * Math.sin(a), 's-green', 3.4) + Ci(cx, y + 62, 3, 'k-ink') + T(cx, y + 101, t, 'am z14 w7'); b += c + g(x + 46, -2.4, 'VSI') + g(x + 122, -.7, 'Altimeter'); }
    [x, y, c] = box(3, '4', 'Clean up'); b += c + L(x + 20, y + 56, x + 84, y + 50, 's-ink', 7, ' stroke-linecap="round"') + [[38, 's-line'], [20, 's-line'], [4, 's-green']].map(([a, k]) => { const r = a * Math.PI / 180; return L(x + 90, y + 51, x + 90 + 46 * Math.cos(r), y + 51 + 46 * Math.sin(r), k, k === 's-green' ? 6 : 4, ' stroke-linecap="round"'); }).join('') + P(`M${x + 144} ${y + 84} A54 54 0 0 0 ${x + 150} ${y + 64}`, 'k-none s-green', ' stroke-width="2.6"') + head(x + 150, y + 57, -86, 'k-green', 10);
    return { vb: [360, 230], body: b, alt: 'Four pictures in order. One, power: the throttle goes all the way in. Two, pitch: the attitude indicator shows the nose above the horizon. Three, climbing: the vertical speed needle and the altimeter both show a climb. Four, clean up: the flaps come up in steps.' };
  }
  if (mode === 'path') {
    b += plan() + miss('s-green', 3.2) + head(70, 44.6, 184, 'k-green', 12) + sprite('c172s-top', 190, 132, 32, 90) + nd(236, 132, '1', 'green') + nd(338, 96, '2', 'green') + nd(130, 48, '3', 'green');
    b += T(236, 162, 'MAP', 'am z14 w8') + chart(174) + L(16, 197, 98, 197, 's-green', 2.4) + L(110, 197, 292, 197, 's-green', 2.4) + L(16, 215, 262, 215, 's-green', 2.4);
    return { vb: [360, 228], body: b, alt: 'The missed approach from above, in three parts. One, at the missed approach point: climb straight ahead to 1,500 feet. Two: a climbing left turn. Three: on to 3,000 feet, direct to the CFT VOR, and hold.' };
  }
  if (mode === 'call') {
    b += R(6, 6, 348, 70, 'k-bluelo s-blue', 12, ' stroke-width="1.5"') + P('M46 75 L40 92 L64 75 Z', 'k-bluelo s-blue', ' stroke-width="1.5"') + R(44, 70, 24, 6, 'k-bluelo', 0) + T(18, 29, '\u201cCedar Approach, Skyhawk 45 Bravo,', 'z14 w7') + T(18, 47, 'missed approach, no runway in sight,', 'z14 w7') + T(18, 65, 'climbing to 3,000.\u201d', 'z14 w7');
    b += R(6, 102, 170, 104, 'k-card s-ink', 10, ' stroke-width="1.5"') + T(91, 122, 'GPS', 'am z15 w8') + R(26, 132, 130, 34, 'k-bg s-line', 4, ' stroke-width="1.4"') + T(91, 154, 'SUSP', 'am mono z16 w8 k-amber') + T(91, 190, 'Press to go on', 'am z14 w7');
    b += R(184, 102, 170, 104, 'k-card s-ink', 10, ' stroke-width="1.5"') + T(269, 122, 'Autopilot', 'am z15 w8') + ['GA', 'HDG', 'ALT'].map((t, i) => annun(196 + i * 50, 134, 46, t, i ? '' : 'green')).join('') + T(269, 190, 'Know what GA does', 'am z14 w7');
    return { vb: [360, 214], body: b, alt: 'The call to ATC: Cedar Approach, Skyhawk 45 Bravo, missed approach, no runway in sight, climbing to 3,000. Below it, a GPS that shows SUSP, which you press to go on to the missed approach. Next to it, an autopilot with a go-around mode, and you have to know what that does.' };
  }
  return null;
};

}
/* ---- instrument/da_radio.js ---- */
{
/* FIG.da_radio: the radio quits in the clouds. Modes: 'ask' and 'solved' (on vectors to the VOR), 'fork' (in the clear or in the
   clouds), 'route' (assigned, vectored, expected, filed), 'stray' (when you leave the plan). */
FIG.da_radio = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += R(6, 6, 348, 48, 'k-bluelo s-blue', 10, ' stroke-width="1.5"') + T(18, 26, '\u201cSkyhawk 45 Bravo, fly heading 060,', 'z14 w7') + T(18, 45, 'vectors to Cedar Flats VOR.\u201d', 'z14 w7') + T(18, 78, 'Then the radio goes dead', 'z14 w8 k-red');
    b += cloudAt(322, 108, .8) + cloudAt(44, 114, .8) + L(92, 160, 186, 105.7, s ? 's-red' : 's-ink', 2.4, ' stroke-dasharray="7 5"') + head(196, 100, -30, s ? 'k-red' : 'k-ink', 11) + T(206, 100, s ? 'To where?' : '060\u00b0', 'z14 w8' + (s ? ' k-red' : ''));
    b += (s ? arrow(94, 175.4, 280, 170.6, 'green', 3.4, 13) : '') + vorAt(300, 170) + T(300, 196, 'CFT VOR', 'am z14 w8 k-sblue') + sprite('c172s-top', 64, 176, 44, 60);
    b += s ? verdict(212, 'Straight to the VOR', 'green', 'It\u2019s the place your clearance named') : T(180, 236, 'Where do you go now?', 'am z16 w8 k-amber');
    return { vb: [360, s ? 274 : 248], body: b, alt: s ? 'You turn from heading 060 and go straight to the Cedar Flats VOR, because that is where the vectors were taking you. Heading 060 by itself leads nowhere.' : 'You are in the clouds on heading 060, on vectors to the Cedar Flats VOR, which is off to your right. The radio goes dead. Where do you go now?' };
  }
  if (mode === 'fork') {
    b += R(6, 6, 170, 184, 'k-bluelo s-blue', 10, ' stroke-width="1.5"') + R(184, 6, 170, 184, 'k-card s-ink', 10, ' stroke-width="1.5"') + T(91, 28, 'In the clear', 'am z15 w8 k-blue') + T(269, 28, 'In the clouds', 'am z15 w8');
    b += Ci(36, 56, 11, 'k-amber') + sprite('c172s-side', 88, 72, 56, 0) + P('M112 80 C132 88 138 102 138 120', 'k-none s-green', ' stroke-width="2.8" stroke-dasharray="6 5"') + head(138, 130, 90, 'k-green', 12) + L(16, 138, 166, 138, 's-ink', 2) + R(108, 135, 56, 6, 'k-ink', 1) + T(91, 160, 'Stay VFR, and', 'am z14 w8') + T(91, 178, 'land', 'am z14 w8');
    b += cloudAt(228, 66, 1) + cloudAt(312, 62, 1) + cloudAt(268, 110, 1.3) + arrow(300, 84, 340, 84, 'green', 2.8, 12, '6 5') + sprite('c172s-side', 262, 84, 56, 0) + T(269, 160, 'Route, altitude,', 'am z14 w8') + T(269, 178, 'and time', 'am z14 w8');
    return { vb: [360, 198], body: b, alt: 'Two cases side by side. In the clear, you stay VFR and land. In the clouds, you keep going, and you work out your route, your altitude and your time.' };
  }
  if (mode === 'route') {
    const box = (i, c, h) => { const x = 6 + (i % 2) * 178, y = 6 + (i > 1 ? 106 : 0); return [x, y, R(x, y, 170, 98, 'k-card s-line', 10, ' stroke-width="1.4"') + Ci(x + 20, y + 20, 11, 'k-green') + T(x + 20, y + 25, c, 'am z14 w8 k-on') + T(x + 38, y + 25, h, 'z15 w8')]; };
    let [x, y, c] = box(0, 'A', 'Assigned'); b += c + P(`M${x + 44} ${y + 78} L${x + 86} ${y + 52} L${x + 150} ${y + 66}`, 'k-none s-green', ' stroke-width="3"') + fixAt(x + 86, y + 52) + fixAt(x + 152, y + 67) + sprite('c172s-top', x + 32, y + 84, 24, 58);
    [x, y, c] = box(1, 'V', 'Vectored'); b += c + L(x + 20, y + 48, x + 158, y + 48, 's-ink', 2.2) + T(x + 158, y + 40, 'V12', 'ae mono z14 w8') + arrow(x + 66, y + 74, x + 116, y + 51, 'green', 3, 11) + sprite('c172s-top', x + 50, y + 81, 24, 65);
    [x, y, c] = box(2, 'E', 'Expected'); b += c + L(x + 38, y + 80, x + 70, y + 80, 's-ink', 2.4) + fixAt(x + 78, y + 80) + arrow(x + 90, y + 80, x + 156, y + 80, 'green', 3, 12, '6 5') + sprite('c172s-top', x + 24, y + 80, 24, 90) + T(x + 85, y + 52, '\u201cExpect V8\u201d', 'am z14 w7');
    [x, y, c] = box(3, 'F', 'Filed'); b += c + R(x + 18, y + 40, 40, 50, 'k-bg s-ink', 3, ' stroke-width="1.6"') + [50, 59, 68, 77].map(q => L(x + 25, y + q, x + 51, y + q, 's-muted', 2)).join('') + arrow(x + 72, y + 74, x + 152, y + 74, 'green', 3, 12) + T(x + 112, y + 60, 'V20', 'am mono z14 w8');
    return { vb: [360, 216], body: b, alt: 'Four small maps. A, assigned: the route in your last clearance. V, vectored: straight to the airway that ATC was taking you to. E, expected: the route ATC told you to expect. F, filed: the route in your flight plan.' };
  }
  if (mode === 'stray') {
    b += [[36, 40], [98, 28], [270, 32], [330, 36], [40, 110]].map(([x, y]) => cloudAt(x, y, 1.1)).join('') + arrow(76, 74, 300, 74, 'muted', 2.4, 11, '7 5') + sprite('c172s-top', 52, 74, 38, 90) + rvApt(322, 74) + T(300, 100, 'Destination', 'am z14 w8');
    b += P('M176 78 C196 92 198 112 192 132', 'k-none s-green', ' stroke-width="3.2"') + head(190, 142, 100, 'k-green', 13) + R(164, 148, 52, 6, 'k-ink', 1) + Ci(196, 34, 11, 'k-amber') + T(222, 146, 'You break out here,', 'z14 w8 k-green') + T(222, 163, 'so land here', 'z14 w8 k-green') + T(180, 192, 'Clear air beats a perfect plan', 'am z16 w8');
    return { vb: [360, 204], body: b, alt: 'Your route runs through clouds to your destination. Halfway along it you break out into clear air, with an airport below. You leave the route, stay VFR and land there.' };
  }
  return null;
};

}
/* ---- instrument/ea_craft.js ---- */
{
/* FIG.ea_craft: a departure clearance. Modes: 'ask' and 'solved' (what "as filed" covers), 'craft' (the five parts), 'before'
   (the page you fill in before you call), 'read' (what to read back), 'filed' (what ATC says on its own). */
FIG.ea_craft = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  const nd = (x, y, n, c) => Ci(x, y, 13, 'k-' + c) + T(x, y + 5, n, 'am z15 w8 k-on');
  const say = (h, a, z) => R(6, 6, 348, h, 'k-bluelo s-blue', 10, ' stroke-width="1.5"') + T(18, 27, a, 'z14 w7') + (z ? T(18, 45, z, 'z14 w7') : '');
  const tick = (x, y) => P(`M${x - 7} ${y} L${x - 2} ${y + 6} L${x + 8} ${y - 7}`, 'k-none s-green', ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"');
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += say(52, '\u201cSkyhawk 45 Bravo, cleared to', 'Lakeside Airport as filed\u2026\u201d') + R(6, 70, 348, 108, 'k-card s-ink', 10, ' stroke-width="1.5"') + T(18, 90, 'Your flight plan', 'z14 w8 k-muted');
    [['To', 'Lakeside'], ['Route', 'V12 HANEY V30'], ['Altitude', '7,000']].forEach(([h, t], i) => { const y = 114 + i * 25; b += T(18, y, h, 'z14 w7') + T(100, y, t, 'mono z15 w8' + (s && i === 2 ? ' k-amber' : '')) + (s ? i < 2 ? tick(326, y - 6) : T(342, y, 'Not yet', 'ae z14 w8 k-amber') : ''); });
    b += s ? verdict(188, 'Your route, and that\u2019s all', 'green', 'Your altitude comes separately') : T(180, 204, 'What have you been cleared for?', 'am z16 w8 k-amber');
    return { vb: [360, s ? 250 : 216], body: b, alt: s ? 'Your flight plan with two ticks. The destination and the route are approved. The altitude, 7,000 feet, isn\u2019t approved yet, because your altitude comes separately.' : 'ATC says you\u2019re cleared to Lakeside Airport as filed. Your flight plan shows Lakeside, the route Victor 12, HANEY, Victor 30, and 7,000 feet. What have you been cleared for?' };
  }
  if (mode === 'craft') {
    b += [['C', 'Clearance limit', 'Lakeside'], ['R', 'Route', 'V12 HANEY V30'], ['A', 'Altitude', '3,000'], ['F', 'Frequency', '124.3'], ['T', 'Transponder', '4571']].map(([l, h, t], i) => { const y = 8 + i * 36; return R(6, y, 348, 30, 'k-card s-line', 8, ' stroke-width="1.3"') + nd(26, y + 15, l, 'green') + T(50, y + 20, h, 'z14 w8') + T(344, y + 20, t, 'ae mono z15 w8 k-green'); }).join('');
    return { vb: [360, 190], body: b, alt: 'Five letters, with an example for each. C, the clearance limit: Lakeside. R, the route: Victor 12, HANEY, Victor 30. A, the altitude: 3,000 feet. F, the frequency: 124.3. T, the transponder code: 4571.' };
  }
  if (mode === 'before') {
    b += R(6, 6, 348, 176, 'k-card s-ink', 10, ' stroke-width="1.6"') + T(52, 28, 'Before you call', 'z14 w8 k-muted') + T(200, 28, 'As they read it', 'z14 w8 k-amber') + L(187, 14, 187, 174, 's-line', 1.5);
    [['C', 'Lakeside', ''], ['R', 'V12 HANEY V30', ''], ['A', '7,000', '3,000 EX 7,000'], ['F', '124.3', ''], ['T', '', '4571']].forEach(([l, a, z], i) => { const y = 54 + i * 28; b += T(28, y, l, 'am z16 w8 k-green') + (a ? T(52, y, a, 'mono z15 w7' + (z ? ' k-red' : ''), z ? ' text-decoration="line-through"' : '') : L(52, y + 1, 124, y + 1, 's-muted', 2, ' stroke-dasharray="5 4"')) + (z ? T(200, y, z, 'mono z15 w8 k-amber') : ''); });
    return { vb: [360, 190], body: b, alt: 'A page with C, R, A, F and T down the side. Before the call, everything is filled in but the code. As ATC reads the clearance, 7,000 feet is crossed out and becomes 3,000, expect 7,000. The code 4571 goes in.' };
  }
  if (mode === 'read') {
    const col = (x, h, c, xs) => R(x, 6, 170, 128, `k-card s-${c}`, 10, ' stroke-width="1.6"') + T(x + 85, 29, h, `am z15 w8 k-${c}`) + xs.map((t, i) => T(x + 85, 54 + i * 21, t, 'am z14 w7')).join('');
    b += col(6, 'On the ground', 'green', ['All of it,', 'C to T', 'So they can catch', 'a wrong digit']) + col(184, 'In the air', 'blue', ['Altitudes', 'Headings', 'Runways', 'In the same order']) + R(6, 144, 348, 38, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 168, 'Your call sign, every time', 'am z16 w8 k-green');
    return { vb: [360, 188], body: b, alt: 'What to read back. On the ground, read back the whole clearance. In the air, read back altitudes, headings and runways, in the same order. Give your call sign every time.' };
  }
  if (mode === 'filed') {
    const col = (x, h, c, xs) => R(x, 44, 170, 116, `k-${c}lo s-${c}`, 10, ' stroke-width="1.6"') + T(x + 85, 67, h, `am z15 w8 k-${c}`) + xs.map((t, i) => T(x + 85, 91 + i * 20, t, 'am z14 w7')).join('');
    b += T(180, 26, '\u201cCleared to Lakeside Airport as filed\u201d', 'am z15 w8') + col(6, 'Already in it', 'green', ['The route you filed', 'The STAR you filed']) + col(184, 'They say it', 'amber', ['The SID, by name', 'An altitude, or it\u2019s', 'on the SID chart', 'Any route change']);
    return { vb: [360, 168], body: b, alt: 'What \u201ccleared as filed\u201d covers. The route and the arrival procedure you filed are already in it. ATC says the name of the SID, any change to your route, and an altitude, unless it\u2019s on the SID chart.' };
  }
  return null;
};

}
/* ---- instrument/hc_hold.js ---- */
{
/* FIG.hc_hold: the hold and its clearance. Modes: 'ask' and 'solved' (hold northeast on the 045 radial, which side?),
   'parts' (the names of the legs and sides), 'clearance' (the six parts), 'draw' (three steps from words to picture),
   'limit' (no clearance beyond the fix), 'reports' (the two calls). With the trap's rows it draws the trap. */
FIG.hc_hold = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const V = [96, 196], end = at(V, 45, 214), k = racetrack(V[0], V[1], 225, 'R', 118, 25), g = racetrack(V[0], V[1], 225, 'L', 118, 25);
    b += L(V[0], V[1], end[0], end[1], 's-sblue', 1.6, ' stroke-dasharray="3 4"') + T(262, 34, '045\u00b0 radial', 'z14 w8 k-sblue') + north(20, 14);
    if (mode === 'ask') b += pattern(k, 'muted', { ghost: 1, nofix: 1 }) + pattern(g, 'muted', { ghost: 1, nofix: 1 }) + T(k.mid(.5)[0], k.mid(.5)[1] + 9, '?', 'am z30 w8 k-amber') + T(g.mid(.5)[0], g.mid(.5)[1] + 9, '?', 'am z30 w8 k-amber');
    else b += pattern(g, 'muted', { ghost: 1, nofix: 1 }).replace(/^/, '<g opacity=".35">') + '</g>' + pattern(k, 'green', { nofix: 1 }) + T(16, 82, 'Northwest', 'z15 w8 k-green') + T(16, 100, 'side', 'z15 w8 k-green') + T(236, 128, 'Inbound 225\u00b0', 'z14 w8');
    b += vorAt(V[0], V[1]) + T(V[0] - 14, V[1] + 4, 'VOR', 'ae z14 w8 k-sblue halo');
    b += T(180, 268, mode === 'ask' ? 'Which side is the hold on?' : 'Right turn at the fix, so northwest', 'am z15 w8');
    return { vb: [360, 280], body: b, alt: mode === 'ask' ? 'A VOR with its 045 degree radial running northeast. Two dashed racetracks, one on each side of the radial, each with a question mark.' : 'The hold sits on the northwest side of the 045 degree radial. The inbound course is 225 degrees to the VOR, and the turn at the fix is to the right.' };
  }
  if (mode === 'parts') {
    const k = racetrack(248, 92, 90, 'R', 124, 34);
    b += L(16, 92, 344, 92, 's-line', 1.4, ' stroke-dasharray="4 4"') + pattern(k, 'acc');
    b += T(180, 80, 'Inbound leg', 'am z15 w8') + T(164, 182, 'Outbound leg', 'am z15 w8') + T(186, 131, 'Holding side', 'am z14 k-green w8') + T(180, 36, 'Nonholding side', 'am z14 k-muted w8') + T(262, 80, 'Fix', 'z15 w8') + T(292, 131, 'Fix end', 'z14 k-muted w7') + T(82, 124, 'Outbound', 'ae z14 k-muted w7') + T(82, 141, 'end', 'ae z14 k-muted w7');
    b += Ci(k.B[0], k.B[1], 5, 'k-amber') + T(248, 182, 'Abeam', 'am z14 w8 k-amber');
    b += T(180, 214, 'Standard: right turns. Nonstandard: left turns.', 'am z14 w8');
    return { vb: [360, 226], body: b, alt: 'A racetrack with right turns. The inbound leg ends at the fix, the outbound leg runs back parallel to it, and the abeam point is across from the fix. The racetrack is on the holding side of the inbound course and the other side is the nonholding side.' };
  }
  if (mode === 'clearance') {
    const r = rowsCard([['Direction', 'Hold northeast'], ['Fix', 'of the VOR'], ['Radial or course', 'on the zero four five radial'], ['Leg length', 'five mile legs (DME or RNAV only)'], ['Turns', 'left turns (said only when left)'], ['EFC time', 'expect further clearance one five three zero']], 8);
    return { vb: [360, r.y], body: r.b, alt: 'The six parts of a full holding clearance in order: direction, fix, radial or course, leg length in miles for DME or RNAV, left turns if they are wanted, and the time to expect further clearance.' };
  }
  if (mode === 'draw') {
    const ys = [62, 172, 292], N = ['Fix and radial', 'Arrow to the fix', 'Turn, then close it'], S = ['Hold west, 270\u00b0 radial', 'Inbound course 090\u00b0', 'Right turn: south side'];
    ys.forEach((y, i) => { if (i) b += L(6, y - 58, 354, y - 58, 's-line', 1);
      b += Ci(20, y - 26, 11, 'k-acc') + T(20, y - 21, String(i + 1), 'am z14 w8 k-on') + T(38, y - 28, N[i], 'z15 w8') + T(38, y - 10, S[i], 'z14 k-muted');
      const k = racetrack(322, y - 14 + (i === 2 ? 0 : 6), 90, 'R', 104, 20);
      if (i === 2) b += pattern(k, 'green', { nofix: 1 }); else { b += L(k.A[0], k.A[1], k.F[0], k.F[1], i ? 's-green' : 's-sblue', i ? 4 : 1.8, i ? '' : ' stroke-dasharray="3 4"'); if (i) b += legHead(k.A, k.F, .6, 'k-green'); }
      b += vorAt(k.F[0], k.F[1]); });
    return { vb: [360, 332], body: b, alt: 'Three steps for the clearance hold west on the 270 radial. One, mark the fix and draw the radial out to the west. Two, put an arrow on it toward the fix, which is the 090 inbound course. Three, turn right at the fix and close the racetrack on the south side.' };
  }
  if (mode === 'limit') {
    b += R(60, 8, 240, 48, 'k-card s-ink', 10, ' stroke-width="1.4"') + T(180, 29, 'Nearing the clearance limit,', 'am z14 w8') + T(180, 47, 'nothing beyond it. Ask ATC.', 'am z14 w8');
    b += arrow(180, 56, 180, 80, 'muted', 2, 9) + T(180, 98, 'Still nothing? Is a hold charted there?', 'am z14 w8 k-amber');
    b += arrow(130, 106, 92, 130, 'muted', 2, 9) + arrow(230, 106, 268, 130, 'muted', 2, 9);
    b += R(6, 134, 170, 92, 'k-greenlo s-green', 10, ' stroke-width="1.4"') + T(91, 158, 'Charted', 'am z15 w8 k-green') + T(91, 181, 'Hold exactly as', 'am z14') + T(91, 199, 'the chart shows', 'am z14');
    b += R(184, 134, 170, 92, 'k-bluelo s-blue', 10, ' stroke-width="1.4"') + T(269, 158, 'Not charted', 'am z15 w8 k-blue') + T(269, 181, 'Right turns, on the', 'am z14') + T(269, 199, 'course you came in on', 'am z14');
    b += T(180, 252, 'Either way, keep your last assigned altitude', 'am z14 w8');
    return { vb: [360, 264], body: b, alt: 'Nearing the clearance limit with no clearance beyond it, ask ATC. If you hear nothing and a hold is charted there, fly it as charted. If none is charted, hold with right turns on the course you arrived on. Keep your last assigned altitude either way.' };
  }
  const k = racetrack(196, 70, 90, 'R', 116, 24);
  b += L(10, 70, 350, 70, 's-line', 1.4, ' stroke-dasharray="4 4"') + pattern(k, 'acc') + arrow(206, 70, 330, 70, 'green', 2.6, 11);
  b += Ci(196, 70, 13, 'k-none s-amber', ' stroke-width="2.4"') + T(188, 34, 'Reach the fix', 'am z14 w8 k-amber') + T(300, 56, 'Leave the fix', 'am z14 w8 k-green');
  b += R(6, 144, 170, 76, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(91, 167, 'Report reaching it', 'am z14 w8') + T(91, 188, 'Time and altitude', 'am z14') + T(91, 206, 'or flight level', 'am z14');
  b += R(184, 144, 170, 76, 'k-greenlo s-green', 10, ' stroke-width="1.4"') + T(269, 167, 'Report leaving it', 'am z14 w8') + T(269, 188, 'Every time you', 'am z14') + T(269, 206, 'depart the hold', 'am z14');
  return { vb: [360, 232], body: b, alt: 'Two reports ATC expects without asking. On reaching the holding fix, report the time and the altitude or flight level. On leaving the holding fix, report leaving it.' };
};

}
/* ---- instrument/ia_pitot.js ---- */
{
/* FIG.ia_pitot: the pitot-static system. Modes: 'ask' and 'solved' (climbing in cloud, the altimeter stuck and the climb rate
   at zero), 'parts' (what feeds each instrument), 'static' (a blocked static port), 'set' (the altimeter, its window and the
   75 foot check). With the trap's rows it draws the trap. */
FIG.ia_pitot = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'set') {
    let b = inAlt(92, 100, 80, 2680) + R(70, 128, 44, 20, 'k-card s-ink', 4, ' stroke-width="1.4"') + T(92, 143, '30.12', 'am mono z14 w8');
    b += inScale(206, 22, 156, 2640, 2680);
    b += T(92, 206, 'Set the window', 'am z14 w8') + T(272, 206, 'Check it on the ramp', 'am z14 w8');
    return { vb: [360, 218], body: b, alt: 'An altimeter set to 30.12 in its window reads 2,680 feet. Beside it, the field elevation of 2,640 feet with a band 75 feet above and below. The reading falls inside the band, so the altimeter passes.' };
  }
  const P = {
    parts: { pitot: 'ok', drain: 'ok', port: 'ok', alt: 'off', asi: 130, ft: 6000, vsi: 270, st: [[['Ram and still air'], 'amber'], [['Still air only'], 'blue'], [['Still air only'], 'blue']] },
    ask: { pitot: 'ask', drain: 'ok', port: 'ask', alt: 'off', asi: 100, ft: 6000, vsi: 270, st: [[['Creeping down'], 'amber'], [['Stuck at 6,000'], 'amber'], [['Zero, in a climb'], 'amber']] },
    solved: { pitot: 'ok', drain: 'ok', port: 'bad', alt: 'hi', asi: 100, ft: 6000, vsi: 270, st: [[['Reads low'], 'red'], [['Frozen at 6,000'], 'red'], [['Stuck at zero'], 'red']] },
    static: { pitot: 'ok', drain: 'ok', port: 'bad', alt: 'off', asi: 130, ft: 6000, vsi: 270, st: [[['Low climbing,', 'high descending'], 'red'], [['Frozen where', 'it iced over'], 'red'], [['Stuck at zero'], 'red']] }
  }[mode];
  const A = {
    parts: 'The pitot tube sends ram air to the airspeed indicator only. The static port sends still air to the airspeed indicator, the altimeter and the climb rate. An alternate static source sits inside, closed.',
    ask: 'Climbing in cloud. The airspeed is creeping down, the altimeter is stuck at 6,000 feet and the climb rate shows zero. The pitot tube and the static port each carry a question mark.',
    solved: 'The static port is iced over. The airspeed reads low, the altimeter is frozen at 6,000 feet and the climb rate is stuck at zero. The alternate static source is marked: open it.',
    static: 'The static port is iced over. The altimeter is frozen where it iced, the climb rate is stuck at zero, and the airspeed reads low as you climb and high as you descend.'
  }[mode];
  return { vb: [360, 252], body: inPlumb(P), alt: A };
};

}
/* ---- instrument/ja_scan.js ---- */
{
/* FIG.ja_scan: the cross-check. Modes: 'ask' and 'solved' (eyes stuck on the heading indicator through a turn, and the
   altimeter 150 feet low), 'groups' (control and performance instruments), 'errors' (fixation, omission and emphasis),
   'interp' (the same picture in a small airplane and a jet), 'body' (the IMSAFE checklist). With the trap's rows it draws
   the trap. */
FIG.ja_scan = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  const v = { asi: 112, ai: { pitch: 0, bank: 0 }, alt: 2850, tc: { rate: 0, ball: 0 }, hi: 180, vsi: 0 };
  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += flSix(v, ok ? { hi: 'look', alt: 'warn' } : { hi: 'look' });
    b += R(6, 216, 348, 44, 'k-card s-line', 10, ' stroke-width="1.3"') + T(180, 244, 'Assigned 3,000 feet. Altimeter: 2,850.', 'am z15 w8');
    if (ok) b += T(180, 290, 'Eyes on the heading. Altitude unwatched.', 'am z15 w8 k-red');
    else b += T(180, 290, 'You watched the heading all the way round.', 'am z15 w8 k-amber');
    return { vb: [360, 304], body: b, alt: ok ? 'The six instruments after the turn. The heading indicator is marked as where the eyes stayed. The altimeter, marked red, reads 2,850 feet against an assigned 3,000: it went unwatched.' : 'The six instruments after a 90 degree turn. The heading indicator is marked as where the eyes stayed the whole way round. The altimeter reads 2,850 feet. The assigned altitude is 3,000.' };
  }
  if (mode === 'groups') {
    b += flSix(Object.assign({}, v, { alt: 3000 }), { ai: 'ctl', asi: 'perf', alt: 'perf', vsi: 'perf', tc: 'perf', hi: 'perf' });
    b += flRPM(62, 262, 32, 2400, 'ctl') + T(62, 317, 'Power', 'am z14 w8 k-blue');
    b += flTag(232, 236, 220, 'Control: what you set', 'blue') + flTag(232, 272, 220, 'Performance: what you get', 'green');
    return { vb: [360, 330], body: b, alt: 'The six flight instruments and a tachometer. The attitude indicator and the power gauge are control instruments: they show what you set. The airspeed indicator, altimeter and climb rate are performance instruments: they show what you get. The heading indicator and the turn coordinator, with its ball, are marked as performance too.' };
  }
  if (mode === 'errors') {
    const rows = [['Fixation', 'Stares at one while the rest drift', 'amber'], ['Omission', 'Leaves one out of the scan', 'red'], ['Emphasis', 'Trusts one for everything', 'violet']];
    rows.forEach(([h, t, c], i) => {
      const y = 6 + i * 70; b += R(6, y, 348, 62, `k-${c}lo s-${c}`, 12, ' stroke-width="1.4"');
      [[30, 20], [54, 20], [78, 20], [30, 42], [54, 42], [78, 42]].forEach(([x, dy], j) => {
        let cls = 'k-card s-muted', w = 1.4, extra = '', rr = 9;
        if (i === 0 && j === 4) cls = `k-${c} s-${c}`;
        if (i === 1) { cls = 'k-card s-ink'; if (j === 4) { cls = 'k-none s-red'; extra = ' stroke-dasharray="3 3"'; w = 2; } }
        if (i === 2 && j === 1) { cls = `k-${c} s-${c}`; rr = 11; }
        b += Ci(x, y + dy, rr, cls, ` stroke-width="${w}"${extra}`);
      });
      b += T(110, y + 27, h, `z16 w8 k-${c}`) + T(110, y + 48, t, 'z14 w7');
    });
    return { vb: [360, 216], body: b, alt: 'Three scan errors on a sketch of the six instruments. Fixation: the eyes stay on one instrument while the rest drift. Omission: the eyes visit every instrument but one. Emphasis: one instrument, often the attitude indicator, is trusted for everything.' };
  }
  if (mode === 'interp') {
    [['Small airplane', '500 fpm', '90 knots'], ['Jet', '2,000 fpm', '250 knots']].forEach(([h, a, z], i) => {
      const cx = 90 + i * 180; b += R(cx - 84, 6, 168, 238, i ? 'k-violetlo s-violet' : 'k-bluelo s-blue', 12, ' stroke-width="1.4"');
      b += T(cx, 32, h, `am z16 w8 ${i ? 'k-violet' : 'k-blue'}`) + flAI(cx, 104, 44, { pitch: 4 });
      b += T(cx, 178, 'Two bar widths up', 'am z14 w7') + T(cx, 206, a, 'am z15 w8') + T(cx, 228, z, 'am z15 w8');
    });
    return { vb: [360, 250], body: b, alt: 'Two identical attitude indicators, each showing the miniature airplane two bar widths above the horizon. In a small airplane at full power that gives 500 feet a minute and 90 knots. In a jet the same picture gives 2,000 feet a minute and 250 knots.' };
  }
  [['I', 'Illness'], ['M', 'Medication'], ['S', 'Stress'], ['A', 'Alcohol'], ['F', 'Fatigue'], ['E', 'Emotion']].forEach(([l, w], i) => {
    const x = i < 3 ? 22 : 196, y = 36 + (i % 3) * 46; b += Ci(x + 14, y, 15, 'k-acc') + T(x + 14, y + 6, l, 'am z16 w8 k-on') + T(x + 40, y + 6, w, 'z16 w8');
  });
  b += R(6, 162, 348, 44, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(180, 190, 'Check yourself, like the airplane', 'am z15 w8');
  return { vb: [360, 214], body: b, alt: 'The IMSAFE personal checklist: illness, medication, stress, alcohol, fatigue and emotion. Check yourself before a flight, the way you check the airplane.' };
};

}
/* ---- instrument/ka_vor.js ---- */
{
/* FIG.ka_vor: the VOR, CDI and HSI lesson. Modes: 'ask' and 'solved' (a centered needle with FROM, heading north), 'radials'
   (spokes from the station), 'ident' (what identifies a VOR), 'flag' (TO and FROM come from position), 'hsi' (one position on
   a CDI and on an HSI), and the trap card. */
FIG.ka_vor = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask') {
    b += nvCdi(104, 118, 64, { crs: 90, defl: 0, flag: 'FROM' });
    b += R(206, 52, 146, 132, 'k-card s-line', 10, ' stroke-width="1.2"') + T(279, 78, 'Your heading', 'am z14 w7 k-muted') + T(279, 114, '360°', 'am z30 w8') + sprite('c172s-icon', 279, 148, 30, 0);
    b += T(180, 220, 'Where are you from the station?', 'am z15 w8 k-amber');
    return { vb: [360, 232], body: b, alt: 'A VOR indicator with 090 set, the needle centered and FROM in the window. The heading is 360. Where are you from the station?' };
  }
  if (mode === 'solved') {
    const st = [120, 104];
    b += R(6, 6, 348, 172, 'k-card s-line', 10, ' stroke-width="1.2"') + north(28, 22) + nvRadial(st, 90, 220, 's-violet', 3) + vorAt(st[0], st[1]) + T(st[0], st[1] + 30, 'VOR', 'am z14 w8 k-sblue') + nvPlane(276, 104, 0, 40) + T(196, 92, '090° radial', 'am z14 w8 k-violet halo') + T(276, 150, 'Nose north', 'am z14 w7 k-muted');
    b += verdict(186, 'East of the station', 'green', 'Heading north changes nothing');
    return { vb: [360, 250], body: b, alt: 'A map. The airplane sits on the 090 radial, east of the VOR, with its nose pointed north. It is east of the station, and the heading changes nothing.' };
  }
  if (mode === 'radials') {
    const st = [180, 136];
    for (let h = 0; h < 360; h += 30) { const e = at(st, h, 112), t = at(st, h, 126); b += nvRadial(st, h, 106, h === 210 ? 's-violet' : 's-line', h === 210 ? 3 : 1.4) + head(e[0], e[1], h - 90, h === 210 ? 'k-violet' : 'k-muted', 8) + T(t[0], t[1] + 5, deg3(h).replace('°', ''), 'am z14 w8' + (h === 210 ? ' k-violet' : ' k-muted')); }
    b += vorAt(st[0], st[1]) + nvPlane(at(st, 210, 70)[0], at(st, 210, 70)[1], 300, 30) + north(24, 14);
    return { vb: [360, 272], body: b, alt: 'Radials run out from the VOR every 30 degrees, like spokes of a wheel, each named for its direction from the station. An airplane sits on the 210 radial while pointed northwest.' };
  }
  if (mode === 'ident') {
    b += R(6, 6, 348, 74, 'k-card s-ink', 10, ' stroke-width="1.6"') + T(20, 30, 'NAV 1', 'z14 w8 k-muted') + T(20, 62, '113.70', 'mono z30 w8') + T(206, 30, 'On the chart: AVL', 'z14 w8') + nvMorse(206, 56, '.- ...- .-..');
    const r = rowsCard([['Morse code', 'Matches the chart: use it', 'k-greenlo s-green'], ['Voice ID', '“Airville VOR”: use it', 'k-greenlo s-green'], ['Decoded', 'Your radio shows AVL: use it', 'k-greenlo s-green'], ['T-E-S-T', 'Under maintenance: don’t', 'k-redlo s-red'], ['No code', 'Under maintenance too: don’t', 'k-redlo s-red']], 90, { vx: 128 });
    return { vb: [360, r.y], body: b + r.b, alt: 'NAV 1 tuned to 113.70, and the chart shows the identifier AVL in Morse code. Use it if the Morse code matches, if a recorded voice says Airville VOR, or if the radio decodes AVL. Don’t use it on T-E-S-T, or with no code: either way it is under maintenance.' };
  }
  if (mode === 'flag') {
    const st = [180, 122];
    b += R(6, 6, 348, 116, 'k-bluelo', 10) + R(6, 122, 348, 116, 'k-greenlo', 10) + L(6, 122, 354, 122, 's-ink', 1.4, ' stroke-dasharray="5 4"') + L(180, 14, 180, 230, 's-violet', 2.4) + head(180, 12, 270, 'k-violet', 11) + vorAt(st[0], st[1]);
    b += T(22, 30, 'FROM side', 'z15 w8 k-blue') + T(338, 228, 'TO side', 'ae z15 w8 k-green') + T(338, 30, 'OBS 360°', 'ae mono z14 w8 k-violet');
    b += nvPlane(262, 66, 180, 30) + R(284, 54, 58, 24, 'k-card s-line', 4) + T(313, 71, 'FROM', 'am mono z14 w8') + nvPlane(120, 176, 90, 30) + R(40, 164, 44, 24, 'k-card s-line', 4) + T(62, 181, 'TO', 'am mono z14 w8');
    b += T(262, 100, 'Nose south', 'am z14 w7') + T(120, 210, 'Nose east', 'am z14 w7');
    b += R(6, 250, 348, 170, 'k-card s-line', 10, ' stroke-width="1.2"') + T(20, 276, 'Reverse sensing', 'z15 w8 k-red') + T(20, 300, 'Outbound on 090°, OBS on 270°', 'z14');
    b += vorAt(34, 348) + L(34, 348, 214, 348, 's-violet', 2.4) + head(216, 348, 0, 'k-violet', 10) + T(120, 370, '090° radial', 'am z14 w8 k-violet') + nvPlane(150, 328, 90, 28);
    b += nvCdi(294, 346, 42, { crs: 270, defl: -6, flag: 'TO' }) + T(180, 410, 'Needle left, course right: turn away from it', 'am z14 w8 k-red');
    return { vb: [360, 426], body: b, alt: 'Both VOR indicators have 360 set. The airplane north of the station shows FROM even with its nose south. The airplane south of the station shows TO even with its nose east. Position sets the flag, not heading. Below, reverse sensing: outbound on the 090 radial, a little north of it, with the OBS on 270. The needle points left while the course is to the right, so turn away from the needle.' };
  }
  if (mode === 'hsi') {
    b += T(90, 22, 'CDI', 'am z16 w8') + T(270, 22, 'HSI', 'am z16 w8');
    b += nvCdi(90, 132, 62, { crs: 360, defl: 8, flag: 'TO', fl: true }) + nvHsi(270, 132, 74, { hdg: 30, crs: 360, defl: 8, flag: 'TO', lab: true });
    b += T(270, 228, 'Heading 030°', 'am z14 w7 k-muted') + T(180, 252, 'Same position: the course is to your right', 'am z15 w8');
    return { vb: [360, 262], body: b, alt: 'One position on two instruments. The CDI has 360 set with TO, and the needle is right of center. The HSI shows the same needle as a bar beside the course arrow, laid over a heading card reading 030, with the TO triangle pointing up the course arrow. The course is to the right.' };
  }
  return null;
};

}
/* ---- instrument/la_equip.js ---- */
{
/* FIG.la_equip: is the airplane ready for IFR? Modes: 'ask' and 'solved' (an annual 5 months old, tests 26 months old),
   'who' (the owner and the pilot), 'list' (what IFR adds to the panel: a sensitive altimeter, and no climb-rate indicator needed), 'annual' (the annual and the 100-hour),
   'walk' (what to look at hardest on the walk-around). With the trap's rows it draws the trap. */
FIG.la_equip = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved';
    b += airCard(6, 8, 170, 100, s ? 'green' : '', 'Annual', 'inspection', '5 months ago') + airCard(184, 8, 170, 100, s ? 'red' : '', 'Altimeter, static', 'and transponder', '26 months ago');
    b += s ? verdict(118, 'No IFR in controlled airspace', 'red', 'Get the 24-month tests done first') : T(180, 138, 'Can you file IFR today?', 'am z16 w8 k-amber');
    return { vb: [360, s ? 182 : 150], body: b, alt: s ? 'The annual is 5 months old, which is fine. The altimeter, static and transponder tests are 26 months old, so there is no IFR in controlled airspace until they are done again.' : 'The airplane’s records. The annual inspection was 5 months ago. The altimeter, static and transponder tests were 26 months ago. Can you file IFR today?' };
  }
  if (mode === 'who') {
    b += sprite('c172s-side', 180, 46, 150, 0);
    b += R(6, 100, 170, 76, 'k-violetlo s-violet', 10, ' stroke-width="1.6"') + T(91, 124, 'The owner', 'am z15 w8 k-violet') + T(91, 145, 'Keeps it airworthy', 'am z14 w7') + T(91, 164, 'all the time', 'am z14 w7');
    b += R(184, 100, 170, 76, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(269, 124, 'You, the pilot', 'am z15 w8 k-green') + T(269, 145, 'Is it fit for', 'am z14 w7') + T(269, 164, 'this flight?', 'am z14 w7');
    b += arrow(91, 96, 128, 72, 'violet', 2, 9) + arrow(269, 96, 232, 72, 'green', 2, 9);
    return { vb: [360, 184], body: b, alt: 'Two people answer for the airplane. The owner keeps it airworthy all the time. You, the pilot, decide if it is fit for this flight.' };
  }
  if (mode === 'list') {
    [['asi', 62, 43, 'ok'], ['ai', 180, 43, 'good'], ['alt', 298, 43, 'good', 'Must be sensitive', 'k-green'], ['tc', 62, 165, 'good'], ['hi', 180, 165, 'good'], ['vsi', 298, 165, 'ok', 'Not required', 'k-muted']].forEach(([k, x, y, st, sub, col]) => {
      b += dial(k, x, y, 32, { st }) + T(x, y + 53, DIALS[k], 'am z14 w8' + (st === 'good' ? ' k-green' : sub ? ' k-muted' : '')) + (sub ? T(x, y + 71, sub, `am z14 w7 ${col}`) : '');
    });
    const box = (x, h, z) => R(x, 252, 112, 48, 'k-card s-green', 8, ' stroke-width="2.4"') + T(x + 56, 272, h, 'am z14 w8') + T(x + 56, 291, z, 'am mono z14 w8 k-green');
    b += box(6, 'Clock', '14:32:07') + box(124, 'Alternator', 'enough amps') + box(242, 'Radios', 'COM and NAV');
    b += T(180, 326, 'Green frame: added for IFR', 'am z14 w8 k-green');
    return { vb: [360, 336], body: b, alt: 'A panel of six instruments. Attitude, altimeter, turn and heading have green frames, added for IFR. The altimeter must be a sensitive one. The climb-rate indicator isn’t required. Below, a clock with seconds, an alternator with enough power, and radios, also added for IFR.' };
  }
  if (mode === 'annual') {
    b += T(18, 26, 'Annual', 'z15 w8') + T(342, 26, 'every airplane', 'ae z14 w7 k-muted') + R(18, 36, 324, 22, 'k-greenlo s-green', 4, ' stroke-width="1.6"');
    for (let i = 1; i < 12; i++) b += L(18 + 27 * i, 38, 18 + 27 * i, 56, 's-green', 1.2);
    b += T(180, 80, '12 calendar months', 'am z14 w8 k-green');
    b += T(18, 116, '100-hour', 'z15 w8') + T(342, 116, 'used for hire', 'ae z14 w7 k-muted');
    b += R(18, 126, 150, 22, 'k-greenlo s-green', 4, ' stroke-width="1.6"') + T(93, 142, 'First 100 hours', 'am z14 w8') + R(168, 126, 15, 22, 'k-amberlo s-amber', 2, ' stroke-width="1.6"') + T(192, 142, 'Up to 10 over', 'z14 w8 k-amber');
    b += L(168, 120, 168, 196, 's-ink', 1.4, ' stroke-dasharray="4 4"') + R(168, 174, 150, 22, 'k-card s-green', 4, ' stroke-width="1.6" stroke-dasharray="6 4"') + T(243, 190, 'Next 100 hours', 'am z14 w8') + T(243, 216, 'counts from hour 100', 'am z14 w7 k-muted');
    return { vb: [360, 226], body: b, alt: 'Two clocks. The annual runs 12 calendar months, for every airplane. The 100-hour, for an airplane used for hire, runs 100 hours. It may run up to 10 over to reach a shop, and the next 100 counts from hour 100.' };
  }
  if (mode === 'walk') {
    b += sprite('c172s-side', 180, 104, 290, 0);
    const call = (x, y, tx, ty, t, a) => L(x, y, tx, ty + (ty < y ? 6 : -16), 's-amber', 1.6) + Ci(x, y, 4, 'k-amber') + T(tx, ty, t, `${a || 'am'} z14 w8 k-amber halo`);
    b += call(44, 74, 40, 24, 'Static wicks', '') + call(150, 60, 150, 24, 'Antennas') + call(206, 74, 240, 24, 'Pitot tube') + call(262, 112, 172, 186, 'Static port') + call(318, 108, 346, 186, 'Alternator belt', 'ae');
    return { vb: [360, 198], body: b, alt: 'A Cessna from the side. Look hardest at the antennas, the static wicks on the tail, the alternator belt behind the propeller, the pitot tube under the wing, and the static port on the side.' };
  }
  return null;
};

}
/* ---- instrument/ma_air.js ---- */
{
/* FIG.ma_air: temperature, moisture and stability. Modes: 'ask' and 'solved' (surface air at 18°C, dewpoint 13°C, lifted
   to its cloud base), 'heat' (radiation, conduction, convection), 'lapse' (the standard lapse rate and a night inversion),
   'spread' (three spreads), 'lift' (a worked climb from 20°C and 12.5°C to a 3,000 ft base). The numbers follow one rule:
   rising dry air cools 3°C per 1,000 ft, its dewpoint 0.5°C, and cloud air about 2°C, an estimate (it varies from 1.2 to 3°C). */
FIG.ma_air = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    const s = mode === 'solved', Y = h => 188 - h * 50;
    b += wxGnd(196) + [0, 1, 2, 3].map(h => T(58, Y(h) + 5, h ? thou(h * 1000) + ' ft' : 'Ground', 'ae z14 w7 k-muted') + L(62, Y(h), 68, Y(h), 's-line', 1.4)).join('');
    b += arrow(104, 178, 104, s ? 104 : 60, 'amber', 2.4, 10, '5 5');
    const row = (h, t, d) => Ci(104, Y(h) - 2, 12, 'k-amberlo s-amber', ' stroke-width="1.8"') + T(130, Y(h) + 3, t, 'z15 w8 k-amber') + T(186, Y(h) + 3, 'dewpoint ' + d, 'z14 w8 k-blue');
    b += row(0, '18°C', '13°C');
    if (s) b += row(1, '15°C', '12.5°C') + row(2, '12°C', '12°C') + L(70, Y(2) - 16, 350, Y(2) - 16, 's-blue', 1.6, ' stroke-dasharray="4 4"') + wxLayer(130, Y(2) - 48, 200, 22) + T(230, Y(2) - 58, 'Cloud base, about 2,000 ft', 'am z14 w8 k-blue') + verdict(210, 'About 2,000 feet', 'green', 'The 5°C spread closes 2.5°C per 1,000 ft');
    else b += wxHeap(250, 66, 20, 96) + T(250, 96, 'Where does it start?', 'am z15 w8 k-amber') + T(130, 140, 'Something lifts it', 'z14 w7 k-muted');
    return { vb: [360, s ? 274 : 206], body: b, alt: s ? 'Surface air at 18°C with a dewpoint of 13°C rises. At 1,000 feet it is 15°C with a dewpoint of 12.5°C. At 2,000 feet both are 12°C, and cloud forms there.' : 'Surface air at 18°C with a dewpoint of 13°C is lifted. A cloud sits somewhere above. Where does the cloud start?' };
  }
  if (mode === 'heat') {
    const pan = (x, h, sub) => R(x, 6, 112, 184, 'k-card s-line', 10, ' stroke-width="1.4"') + T(x + 56, 28, h, 'am z15 w8') + R(x + 8, 136, 96, 22, 'k-bg s-ink', 4, ' stroke-width="1.4"') + T(x + 56, 152, 'Ground', 'am z14 w7 k-muted') + T(x + 56, 180, sub, 'am z14 w8 k-amber');
    b += pan(6, 'Radiation', 'Sun to ground') + pan(124, 'Conduction', 'Ground to air') + pan(242, 'Convection', 'Warm air rises');
    b += wxSun(40, 64, 12) + arrow(52, 80, 78, 132, 'amber', 2.2, 9) + arrow(40, 82, 46, 132, 'amber', 2.2, 9);
    b += R(132, 120, 96, 14, 'k-amberlo') + [150, 180, 210].map(x => arrow(x, 134, x, 104, 'red', 2, 8)).join('') + T(180, 70, 'A thin layer', 'am z14 w7') + T(180, 88, 'warms', 'am z14 w7');
    b += [[286, 120, 8], [300, 92, 10], [288, 60, 12]].map(([x, y, r]) => Ci(x, y, r, 'k-none s-red', ' stroke-width="2"')).join('') + arrow(324, 130, 324, 48, 'red', 2.4, 10);
    return { vb: [360, 198], body: b, alt: 'Three panels. Radiation: the sun heats the ground. Conduction: a thin layer of air touching the ground warms. Convection: warm air rises and carries the heat up.' };
  }
  if (mode === 'lapse') {
    const X = t => 70 + (t + 4) * 11, Y = h => 178 - h * 26;
    b += L(70, 30, 70, 178, 's-line', 1.4) + L(70, 178, 350, 178, 's-line', 1.4);
    [0, 2, 4].forEach(h => { b += T(64, Y(h) + 5, h ? thou(h * 1000) : '0', 'ae z14 w7 k-muted'); });
    [0, 10, 20].forEach(t => { b += T(X(t), 196, t + '°C', 'am z14 w7 k-muted'); });
    b += R(71, Y(1), 279, 26, 'k-violetlo') + T(78, Y(1) + 18, 'Inversion', 'z14 w8 k-violet');
    b += L(X(15), Y(0), X(15 - 2 * 5.5), Y(5.5), 's-ink', 2.6);
    b += L(X(4), Y(0), X(9), Y(1), 's-violet', 2.6) + L(X(9), Y(1), X(9 - 2 * 4.5), Y(5.5), 's-violet', 2.6, ' stroke-dasharray="6 4"');
    b += wxKey(14, 222, 'ink', 'Average: 2°C less per 1,000 ft') + wxKey(14, 244, 'violet', 'A clear, calm night: warmer above the ground');
    return { vb: [360, 252], body: b, alt: 'Temperature against height. On average, the air cools 2°C per 1,000 feet. On a clear, calm night, the air near the ground is colder than the air above it. That layer is an inversion.' };
  }
  if (mode === 'spread') {
    const card = (x, t, d, h, c) => { const bar = (bx, v, col) => R(bx, 132 - v * 6, 22, v * 6, 'k-' + col) + T(bx + 11, 148, v + '°', 'am z14 w8 k-' + col); return R(x, 6, 112, 184, `k-${c}lo s-${c}`, 10, ' stroke-width="1.5"') + T(x + 56, 28, 'Spread ' + (t - d) + '°C', 'am z15 w8') + bar(x + 24, t, 'amber') + bar(x + 66, d, 'blue') + T(x + 56, 170, h, 'am z14 w8 k-' + c); };
    b += card(6, 16, 8, 'Far from it', 'green') + card(124, 12, 10, 'Close to it', 'amber') + card(242, 10, 10, 'Saturated', 'red');
    b += wxKey(14, 212, 'amber', 'Temperature') + wxKey(190, 212, 'blue', 'Dewpoint');
    return { vb: [360, 220], body: b, alt: 'Three cards. A spread of 8°C is far from saturation. A spread of 2°C is close to it. A spread of 0°C is saturated, so cloud or fog can form.' };
  }
  if (mode === 'lift') {
    const rows = [[0, 20, 12.5], [1, 17, 12], [2, 14, 11.5], [3, 11, 11], [4, 9, 9]], Y = h => 196 - h * 38;
    b += wxGnd(210, 6, 90) + wxHeap(40, Y(3) + 6, Y(4) - 20, 52) + L(6, Y(3) + 6, 354, Y(3) + 6, 's-blue', 1.4, ' stroke-dasharray="4 4"') + arrow(48, 204, 48, Y(3) + 14, 'amber', 2.4, 10, '5 5');
    b += T(150, 18, 'Temp', 'am z14 w8 k-amber') + T(226, 18, 'Dewpoint', 'am z14 w8 k-blue') + T(306, 18, 'Spread', 'am z14 w8');
    rows.forEach(([h, t, d]) => { const y = Y(h) + 2, c = h >= 3; b += T(112, y, h ? thou(h * 1000) : '0', 'ae z14 w7 k-muted') + T(150, y, t + '°C', 'am z15 w8 k-amber') + T(226, y, d + '°C', 'am z15 w8 k-blue') + T(306, y, c ? (h === 3 ? 'Cloud base' : 'In cloud') : (t - d) + '°C', `am z15 w8${c ? ' k-blue' : ''}`); });
    return { vb: [360, 218], body: b, alt: 'Air at 20°C with a dewpoint of 12.5°C rises. Each 1,000 feet, the spread closes 2.5°C: 7.5, 5, 2.5, then zero at 3,000 feet, the cloud base. Above it, the air cools more slowly, about 2°C per 1,000 feet as an estimate.' };
  }
  return null;
};

}
/* ---- instrument/na_rating.js ---- */
{
/* FIG.na_rating: what the instrument rating takes. Modes: 'ask' and 'solved' (which flight is cross-country time for the
   rating), 'path' (the order of things), 'test' (how long a knowledge test lasts), 'hours' (the two totals), 'devices' (what
   training devices can add). */
FIG.na_rating = f => {
  const mode = f.mode || (f.rows ? 'trap' : 'ask'); let b = '';
  if (mode === 'trap') return trapCard(f.rows);
  if (mode === 'ask' || mode === 'solved') {
    /* 3 pixels a mile. Home is at x 128, so 50 NM in a straight line is at x 278. The rows follow the guess's options. */
    const s = mode === 'solved', hx = 128, X = nm => hx + nm * 3, ys = [48, 126, 204];
    const field = (x, y) => Ci(x, y, 8, 'k-card s-ink', ' stroke-width="2"') + L(x - 5, y + 3, x + 5, y - 3, 's-ink', 2.4);
    const rows = [['Lands 45 NM', 'away, 60 flown'], ['Lands', '55 NM away'], ['Flies 120 NM,', 'no landing']];
    b += T(hx, 16, 'Home', 'am z14 w8 k-muted');
    ys.forEach((y, i) => { b += T(8, y - 4, rows[i][0], 'z14 w8') + T(8, y + 14, rows[i][1], 'z14 w7'); });
    if (s) b += L(X(50), 24, X(50), 226, 's-green', 2, ' stroke-dasharray="6 5"') + T(X(50) + 6, 244, 'More than 50 NM in a straight line', 'ae z14 w8 k-green');
    b += L(hx, ys[1], X(55) - 9, ys[1], 's-blue', 2.6) + field(X(55), ys[1]);
    const y1 = ys[0], a = 29;
    if (s) b += L(hx, y1, X(45) - 9, y1, 's-muted', 1.6, ' stroke-dasharray="4 4"') + T((hx + X(45)) / 2, y1 + 44, '45 NM in a straight line', 'am z14 w7 k-muted');
    b += P(`M${hx} ${y1} L${hx + 45} ${y1 - a} L${hx + 90} ${y1 + a} L${X(45) - 8} ${y1}`, 'k-none s-blue', ' stroke-width="2.6" stroke-linejoin="round"') + field(X(45), y1);
    const y2 = ys[2];
    b += P(`M${hx} ${y2} C${hx + 90} ${y2 - 24} ${X(60)} ${y2 - 24} ${X(60)} ${y2} C${X(60)} ${y2 + 24} ${hx + 90} ${y2 + 24} ${hx + 8} ${y2 + 3}`, 'k-none s-blue', ' stroke-width="2.6"') + head(hx + 6, y2 + 2, 190, 'k-blue', 10);
    ys.forEach(y => { b += Ci(hx, y, 6, 'k-ink'); });
    ys.forEach((y, i) => { b += s ? (i !== 1 ? rtCross(340, y) : rtTick(338, y)) : T(340, y + 8, '?', 'am z22 w8 k-amber'); });
    return { vb: [360, s ? 254 : 226], body: b, alt: s ? 'Three flights from home. Only the one that lands 55 NM away counts. The field reached by a 60 NM zigzag is 45 NM away in a straight line, and the 120 NM loop never lands.' : 'Three flights from home. One zigzags 60 NM to a field 45 NM away. One lands 55 NM away. One flies a 120 NM loop and never lands. Which counts?' };
  }
  if (mode === 'path') {
    const st = [['n', 'Private pilot certificate'], ['n', 'Ground training or home study'], ['e', 'Instructor sign-off'], ['n', 'Knowledge test'], ['n', 'Flight training and the hours'], ['e', 'Instructor sign-off'], ['n', 'Practical test']];
    const y = i => 22 + i * 32; let k = 0;
    b += L(28, y(0), 28, y(6), 's-line', 3);
    st.forEach(([t, s], i) => {
      if (t === 'n') { k++; b += Ci(28, y(i), 11, 'k-green') + T(28, y(i) + 5, String(k), 'am z14 w8 k-on') + T(50, y(i) + 5, s, 'z15 w8'); }
      else b += P(`M28 ${y(i) - 8} L36 ${y(i)} L28 ${y(i) + 8} L20 ${y(i)} Z`, 'k-amber') + R(50, y(i) - 12, 176, 24, 'k-amberlo s-amber', 12, ' stroke-width="1.4"') + T(62, y(i) + 5, s, 'z14 w8 k-amber');
    });
    return { vb: [360, 232], body: b, alt: 'The order: a private pilot certificate, ground training or home study, an instructor sign-off, the knowledge test, flight training and the hours, a second sign-off, then the practical test.' };
  }
  if (mode === 'test') {
    /* 25 months from March 2026 (month 2) to March 2028 (month 26), 13 pixels each. */
    const x0 = 18, cw = 12.8, X = m => x0 + (m - 2) * cw;
    b += R(X(2), 92, X(27) - X(2), 30, 'k-greenlo s-green', 0, ' stroke-width="1.4"');
    for (let m = 2; m <= 27; m++) b += L(X(m), m % 12 === 0 ? 84 : 116, X(m), 122, 's-ink', m % 12 === 0 ? 2 : 1);
    b += R(X(27), 92, 340 - X(27), 30, 'k-redlo s-red', 0, ' stroke-width="1.4"');
    b += T(X(12), 142, '2027', 'am z14 w8') + T(X(24), 142, '2028', 'am z14 w8') + T(X(2) + 2, 142, 'Mar', 'z14 w7');
    b += L(X(2) + 4, 56, X(2) + 4, 92, 's-ink', 2) + T(X(2), 48, 'Passed March 10, 2026', 'z14 w8');
    b += L(X(27), 56, X(27), 92, 's-green', 2.4) + T(X(27), 30, 'Last day for the', 'ae z14 w8 k-green') + T(X(27), 48, 'practical test', 'ae z14 w8 k-green');
    b += dim(X(2), 170, X(26), 170, 'muted', 1.6) + T((X(2) + X(26)) / 2, 192, 'The 24 months before March 2028', 'am z14 w7 k-muted');
    b += T(X(27), 228, 'March 31, 2028', 'ae z16 w8 k-green');
    return { vb: [360, 238], body: b, alt: 'A time line from March 2026 to April 2028. A knowledge test passed March 10, 2026 falls inside the 24 months before March 2028, so the last day for the practical test is March 31, 2028.' };
  }
  if (mode === 'hours') {
    /* 6 pixels an hour. */
    const x0 = 20, X = h => x0 + h * 6;
    b += T(x0, 24, 'Cross-country as PIC: 50 hours', 'z15 w8') + R(x0, 34, 300, 30, 'k-card s-ink', 6, ' stroke-width="1.5"') + R(x0, 34, 60, 30, 'k-bluelo s-blue', 6, ' stroke-width="1.5"') + T(X(5), 54, '10', 'am z15 w8 k-blue') + T(x0, 84, 'At least 10 in an airplane', 'z14 w8 k-blue');
    b += T(x0, 124, 'Instrument time: 40 hours', 'z15 w8') + R(x0, 134, 240, 30, 'k-card s-ink', 6, ' stroke-width="1.5"') + R(x0, 134, 90, 30, 'k-greenlo s-green', 6, ' stroke-width="1.5"') + R(x0, 134, 18, 30, 'k-violetlo s-violet', 4, ' stroke-width="1.5"') + T(X(9), 154, '15', 'am z15 w8 k-green') + T(X(27.5), 154, 'actual or simulated', 'am z14 w7 k-muted');
    b += T(x0, 184, '15 from an instrument instructor', 'z14 w8 k-green') + T(x0, 204, '3 of them in the airplane, within 2', 'z14 w8 k-violet') + T(x0, 222, 'calendar months of the practical test', 'z14 w8 k-violet');
    return { vb: [360, 232], body: b, alt: 'Two bars. Cross-country as pilot in command, 50 hours, with at least 10 in an airplane. Instrument time, 40 hours, with 15 from an instrument instructor, 3 of them in the airplane within 2 calendar months of the test.' };
  }
  if (mode === 'devices') {
    /* 9.5 pixels an hour, against the 20-hour total. */
    const x0 = 150, X = h => x0 + h * 9.5;
    const bar = (y, t, h, col) => T(12, y + 20, t, 'z14 w8') + R(x0, y, h * 9.5, 30, `k-${col}lo s-${col}`, 6, ' stroke-width="1.5"') + T(x0 + 10, y + 20, h + ' hours', 'z14 w8 k-' + col);
    b += T(12, 20, 'The most that can count toward the 40', 'z14 w7 k-muted');
    b += bar(34, 'Basic ATD', 10, 'blue') + bar(74, 'Advanced ATD', 20, 'violet') + bar(114, 'Simulator or FTD', 20, 'green');
    b += L(X(20), 28, X(20), 158, 's-red', 2.4, ' stroke-dasharray="6 4"') + T(X(20), 180, 'All devices together: 20', 'ae z15 w8 k-red') + T(X(20), 198, 'unless the training is under part 142', 'ae z14 w7 k-muted');
    return { vb: [360, 208], body: b, alt: 'The most device time that can count: 10 hours in a basic ATD, 20 in an advanced ATD, 20 in a simulator or FTD, and 20 in all devices together, unless the training is under part 142.' };
  }
  return null;
};

}
/* ---- instrument/pl_block.js ---- */
{
/* FIG.pl_block: choose what's blocked, then climb, level off or descend, and see what the three instruments do. */
play('pl_block', {
  ask: 'Choose what’s blocked. Then climb, level off or descend.', start: { b: 'pd', m: 'up' },
  ctl: [{ k: 'b', label: 'What’s blocked?', wide: 1, opts: [['pd', 'Pitot tube, drain open'], ['pb', 'Pitot tube and drain'], ['st', 'Static port']] },
    { k: 'm', label: 'Then', opts: [['up', 'Climb'], ['lv', 'Level'], ['dn', 'Descend']] }]
}, v => {
  const m = v.m, ft = { up: 6400, lv: 6000, dn: 5600 }[m], vsi = { up: 320, lv: 270, dn: 220 }[m];
  const ok = [{ up: 'Climbing', lv: 'Steady', dn: 'Descending' }[m]], G = 'green';
  let o, say;
  if (v.b === 'pd') {
    o = { pitot: 'bad', drain: 'ok', port: 'ok', asi: 20, ft, vsi, st: [[['Slowly drops', 'to zero'], 'red'], [ok, G], [ok, G]] };
    say = 'The air in the tube leaks out the drain, so the airspeed sinks to zero whatever you do.';
  } else if (v.b === 'pb') {
    const a = { up: [175, 'Rises as', 'you climb'], lv: [130, 'Stuck where', 'it was'], dn: [85, 'Falls as', 'you descend'] }[m];
    o = { pitot: 'bad', drain: 'bad', port: 'ok', asi: a[0], ft, vsi, st: [[[a[1], a[2]], 'red'], [ok, G], [ok, G]] };
    say = m === 'lv' ? 'It looks right in level flight, but it won’t move if your speed changes.' : 'The airspeed acts like an altimeter. It rises as you climb and falls as you descend.';
  } else {
    const a = { up: [95, 'Reads low'], lv: [130, 'Reads right'], dn: [165, 'Reads high'] }[m];
    o = { pitot: 'ok', drain: 'ok', port: 'bad', asi: a[0], ft: 6000, vsi: 270, st: m === 'lv' ? [[[a[1]], G], [['Reads 6,000'], G], [['Reads zero'], G]] : [[[a[1]], 'red'], [['Stuck at 6,000'], 'red'], [['Stuck at zero'], 'red']] };
    say = m === 'lv' ? 'At the altitude where it iced, everything looks right. Climb or descend and it shows.' : 'The altimeter and climb rate freeze, and the airspeed is wrong in the climb or descent.';
  }
  o.alt = 'off';
  const what = { pd: 'The pitot tube is blocked and its drain is open.', pb: 'The pitot tube and its drain are both blocked.', st: 'The static port is blocked.' }[v.b];
  const doing = { up: 'You climb.', lv: 'You hold altitude.', dn: 'You descend.' }[m];
  const read = `Airspeed: ${o.st[0][0].join(' ')}. Altimeter: ${o.st[1][0].join(' ')}. Climb rate: ${o.st[2][0].join(' ')}.`;
  return { vb: [360, 252], body: inPlumb(o), on: 1, say, alt: `${what} ${doing} ${read} ${say}` };
});

}
/* ---- instrument/pl_climb.js ---- */
{
/* FIG.pl_climb: the climb a missed approach asks for, against an airplane that climbs 500 feet a minute today. One nautical
   mile is 150 units across, and 100 feet is 14 units up. */
play('pl_climb', {
  ask: 'Change your groundspeed or the chart, and see if you still clear it.', start: { g: 90, n: 200 },
  ctl: [{ k: 'n', label: 'The chart asks for', wide: 1, opts: [[200, '200 ft/NM'], [270, '270 ft/NM'], [350, '350 ft/NM']] }, { k: 'g', label: 'Groundspeed', min: 60, max: 140, step: 10, text: v => v + ' knots' }]
}, v => {
  const need = Math.round(v.n * v.g / 60), have = 500, per = have * 60 / v.g, go = have >= need, X = d => 24 + d * 150, Y = h => 160 - h * .14, end = 2, ax = 1.15, col = go ? 'green' : 'red', deg = Math.atan2(per * .14, 150) * 180 / Math.PI;
  let b = ground(160) + P(`M${X(1.62)} 160 L${X(2)} ${f1(Y(v.n * 2) + 9)} L${X(2.2)} 160 Z`, 'k-card s-muted', ' stroke-width="1.6"') + L(X(0), Y(0), X(end), Y(v.n * end), 's-amber', 2.6, ' stroke-dasharray="7 5"') + L(X(0), Y(0), X(end), Y(per * end), 's-' + col, 3.2) + sprite('c172s-side', X(ax), Y(per * ax) - 5, 48, -deg);
  b += T(14, 26, 'Dashed: what the chart needs', 'z14 w8 k-amber') + T(14, 44, 'Solid: your climb', 'z14 w8 k-' + col) + T(X(1), 178, '1 NM', 'am z14 w7 k-muted') + T(X(2), 178, '2 NM', 'am z14 w7 k-muted') + L(X(1), 156, X(1), 164, 's-ink', 2) + L(X(2), 156, X(2), 164, 's-ink', 2);
  b += R(6, 188, 170, 50, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(91, 210, need + ' ft/min', 'am mono z16 w8') + T(91, 229, 'needed', 'am z14 w7') + R(184, 188, 170, 50, 'k-card s-line', 10, ' stroke-width="1.4"') + T(269, 210, '500 ft/min', 'am mono z16 w8') + T(269, 229, 'yours today', 'am z14 w7');
  return { vb: [360, 246], body: b, on: go ? 1 : 0, say: go ? `${v.n} feet a mile at ${v.g} knots is ${need} feet a minute. You can climb 500, so you can do it.` : `${v.n} feet a mile at ${v.g} knots is ${need} feet a minute, and you have 500. Use the higher minimums or another approach.`, alt: `The chart needs ${v.n} feet for each nautical mile. At ${v.g} knots over the ground that is ${need} feet a minute. Your airplane climbs 500 feet a minute today, so it ${go ? 'can' : 'cannot'} do it.` };
});

}
/* ---- instrument/pl_cold.js ---- */
{
/* FIG.pl_cold: the IFH's cold temperature table (ICAO). Pick the airport's temperature and your height above it, and see
   how far below the altimeter's reading you could be. The gap is drawn at 1 pixel per 10 feet. */
const HS = [200, 300, 400, 500, 600, 700, 800, 900, 1000, 1500, 2000, 3000, 4000, 5000];
const TB = { 10: [10, 10, 10, 10, 20, 20, 20, 20, 20, 30, 40, 60, 80, 90], 0: [20, 20, 30, 30, 40, 40, 50, 50, 60, 90, 120, 170, 230, 280],
  '-10': [20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 290, 390, 490], '-20': [30, 50, 60, 70, 90, 100, 120, 130, 140, 210, 280, 420, 570, 710],
  '-30': [40, 60, 80, 100, 120, 130, 150, 170, 190, 280, 380, 570, 760, 950], '-40': [50, 80, 100, 120, 150, 170, 190, 220, 240, 360, 480, 720, 970, 1210],
  '-50': [60, 90, 120, 150, 180, 210, 240, 270, 300, 450, 590, 890, 1190, 1500] };
const tc = t => (t < 0 ? '−' + -t : t) + '°C';
play('pl_cold', {
  ask: 'Pick the airport’s temperature and your height above it.', start: { t: -10, h: 3 },
  ctl: [{ k: 't', label: 'Temperature at the airport', min: -50, max: 10, step: 10, text: tc },
    { k: 'h', label: 'Height above the airport', min: 0, max: 13, step: 1, text: i => thou(HS[i]) + ' ft' }]
}, v => {
  const t = +v.t, h = HS[+v.h], e = TB[String(t)][+v.h], ys = 54, yt = ys + e / 10, yT = 196 - (t + 50) / 60 * 150;
  const cold = t <= -20, col = e >= 200 ? 'red' : e >= 60 || cold ? 'amber' : 'green';
  let b = R(24, 40, 12, 160, 'k-card s-ink', 6, ' stroke-width="1.6"') + Ci(30, 210, 13, 'k-blue s-ink', ' stroke-width="1.6"') + R(26.5, yT, 7, 212 - yT, 'k-blue');
  for (let k = -50; k <= 10; k += 10) { const y = 196 - (k + 50) / 60 * 150; b += L(36, y, 42, y, 's-ink', 1.2); }
  b += T(30, 28, tc(t), 'am z15 w8');
  b += L(70, ys, 352, ys, 's-muted', 1.8, ' stroke-dasharray="6 5"') + `<g opacity=".35">${sprite('c172s-side', 318, ys - 9, 56, 0)}</g>` + T(72, ys - 10, `Shown: ${thou(h)} ft`, 'z14 w8 k-muted');
  b += L(70, yt, 352, yt, 's-' + col, 2.4) + sprite('c172s-side', 318, yt - 9, 56, 0) + T(72, yt + 20, `True: about ${thou(h - e)} ft`, 'z14 w8 k-' + col);
  if (e >= 150) b += dim(200, ys, 200, yt, col, 2) + T(208, (ys + yt) / 2 + 5, thou(e) + ' ft', 'z14 w8 halo k-' + col);
  b += verdict(234, `Up to ${thou(e)} feet lower than shown`, col, `${tc(t)} at the airport, ${thou(h)} ft above it`);
  const say = e >= 200 ? 'That’s a lot of lost clearance. Colder air and more height both make it worse.' : e >= 60 ? 'The gap grows the colder it gets and the higher you are above the airport.' : cold ? 'The gap is small this close in, but air this cold makes it grow fast as you climb.' : t <= 0 ? 'Close to the airport the error is small, but it grows with height.' : 'In mild air, the error stays small.';
  return { vb: [360, 296], body: b, on: 1, say, alt: `The airport reports ${tc(t)}. The altimeter shows ${thou(h)} feet above the field. Your true height could be about ${thou(h - e)} feet, up to ${thou(e)} feet lower. ${say}` };
});

}
/* ---- instrument/pl_copy.js ---- */
{
/* FIG.pl_copy: listen to a clearance piece by piece, and see what goes on the page. The shorthand is the FAA's (IFH appendix A). */
play('pl_copy', {
  ask: 'Move through the clearance, and see what to write.', start: { n: 1 },
  ctl: [{ k: 'n', label: 'ATC is reading', min: 1, max: 5, step: 1, text: v => ['The limit', 'The route', 'The altitude', 'The frequency', 'The code'][v - 1] }]
}, v => {
  const S = [['\u201cCleared to Lakeside Airport\u2026\u201d', 'C', 'LAKESIDE A'], ['\u201c\u2026as filed\u2026\u201d', 'R', 'CAF'], ['\u201c\u2026maintain 3,000, expect 7,000', 'A', 'M30 EX 70/10'], ['\u201c\u2026departure frequency 124.3\u2026\u201d', 'F', 'DPC 124.3'], ['\u201c\u2026squawk 4571.\u201d', 'T', 'SQ 4571']], i = v.n - 1, two = i === 2 ? '10 minutes after departure\u2026\u201d' : '';
  let b = R(6, 6, 348, 52, 'k-bluelo s-blue', 10, ' stroke-width="1.5"') + T(180, two ? 27 : 38, S[i][0], 'am z15 w8') + (two ? T(180, 47, two, 'am z15 w8') : '');
  b += R(66, 68, 228, 150, 'k-card s-ink', 8, ' stroke-width="1.6"') + S.map(([, l, w], k) => { const y = 92 + k * 28, on = k === i; return (on ? R(72, y - 19, 216, 27, 'k-greenlo s-green', 6, ' stroke-width="1.4"') : '') + T(90, y, l, 'am z16 w8 ' + (k <= i ? 'k-green' : 'k-muted')) + (k <= i ? T(116, y, w, 'mono z16 w8') : ''); }).join('');
  const say = ['A is short for \u201cairport.\u201d If they name a VOR or a fix, that\u2019s where your clearance ends for now.', 'CAF is \u201ccleared as filed.\u201d If they change part of your route, write that part out.', 'M is \u201cmaintain\u201d and EX is \u201cexpect.\u201d Leave the zeros off: 30 is 3,000 feet.', 'DPC is \u201cdeparture control.\u201d Put this in your standby radio now.', 'SQ is \u201csquawk.\u201d Set the code now, while you\u2019re looking at it.'][i];
  return { vb: [360, 226], body: b, on: 1, say, alt: `ATC reads part ${v.n} of a clearance, and you write ${S[i][2]} next to the letter ${S[i][1]}. ${say}` };
});

}
/* ---- instrument/pl_glong.js ---- */
{
/* FIG.pl_glong: the long IFR cross-country for the instrument-airplane rating (14 CFR 61.65(d)(2)(ii)). Home, two stops and
   home again, with an instructor on an IFR flight plan. It needs 250 NM, an approach at each airport and three kinds. */
play('pl_glong', {
  ask: 'Pick an approach for each airport and set the miles. Does the flight meet the rule?', start: { nm: 220, b: 'ils', c: 'ils', a: 'gps' },
  ctl: [{ k: 'nm', label: 'Miles along airways', min: 180, max: 300, step: 10, text: v => v + ' NM' },
    { k: 'b', label: 'Approach at the first stop', opts: [['ils', 'ILS'], ['gps', 'RNAV (GPS)'], ['vor', 'VOR'], ['none', 'None']] },
    { k: 'c', label: 'Approach at the second stop', opts: [['ils', 'ILS'], ['gps', 'RNAV (GPS)'], ['vor', 'VOR'], ['none', 'None']] },
    { k: 'a', label: 'Approach back home', opts: [['ils', 'ILS'], ['gps', 'RNAV (GPS)'], ['vor', 'VOR'], ['none', 'None']] }]
}, v => {
  const NAME = { ils: 'ILS', gps: 'RNAV (GPS)', vor: 'VOR', none: 'None' }, ap = [v.b, v.c, v.a], kinds = new Set(ap.filter(x => x !== 'none')).size;
  const far = v.nm >= 250, each = ap.every(x => x !== 'none'), three = kinds >= 3, ok = far && each && three;
  const H = [44, 98], F = [176, 26], S = [318, 96], mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
  let b = P(`M${H[0]} ${H[1]} L${F[0]} ${F[1]} L${S[0]} ${S[1]} Z`, 'k-none s-blue', ' stroke-width="2.6" stroke-linejoin="round"');
  [[H, F], [F, S], [S, H]].forEach(([p, q]) => { const [x, y] = mid(p, q, .55); b += head(x, y, ang(p, q), 'k-blue', 11); });
  [H, F, S].forEach(([x, y]) => { b += Ci(x, y, 9, 'k-card s-ink', ' stroke-width="2"') + L(x - 6, y + 3, x + 6, y - 3, 's-ink', 2.6); });
  b += T(H[0], H[1] + 26, 'Home', 'am z14 w8 k-muted') + T(F[0] + 18, F[1] + 5, 'First stop', 'z14 w8 k-muted') + T(354, S[1] + 26, 'Second stop', 'ae z14 w8 k-muted') + T(180, 76, thou(v.nm) + ' NM', 'am z16 w8');
  [['First stop', v.b], ['Second stop', v.c], ['Back home', v.a]].forEach(([t, k], i) => { const x = 6 + i * 118, n = k === 'none'; b += R(x, 136, 112, 46, n ? 'k-redlo s-red' : 'k-bluelo s-blue', 8, ' stroke-width="1.4"') + T(x + 56, 154, t, 'am z14 w7') + T(x + 56, 174, NAME[k], 'am z15 w8 ' + (n ? 'k-red' : 'k-blue')); });
  const chk = [[far, 'At least 250 NM'], [each, 'An approach at each airport'], [three, 'Three different kinds']];
  chk.forEach(([g, t], i) => { const y = 210 + i * 26; b += (g ? rtTick(24, y - 5) : rtCross(24, y - 5)) + T(44, y, t, 'z15 w8 ' + (g ? 'k-green' : 'k-red')); });
  const miss = [far ? '' : `${250 - v.nm} NM short`, kinds === 0 ? 'no approaches at all' : each ? '' : 'an airport with no approach', three || kinds === 0 ? '' : `only ${kinds === 1 ? 'one kind' : kinds + ' kinds'} of approach`].filter(Boolean);
  const say = ok ? 'This flight counts: 250 NM or more, an approach at every airport, and three different kinds.' : 'Not yet: ' + (miss.length > 1 ? miss.slice(0, -1).join(', ') + ' and ' + miss[miss.length - 1] : miss[0]) + '.';
  return { vb: [360, 272], body: b, on: ok ? 1 : 0, say, alt: `A ${v.nm} NM trip from home to two stops and back, with ${ap.map(x => x === 'none' ? 'no approach' : NAME[x]).join(', ')} at the three airports. ${say}` };
});

}
/* ---- instrument/pl_high.js ---- */
{
/* FIG.pl_high: the highest of three altitudes on four legs. Assigned 5,000 feet, and "expect 7,000 at B" if ATC said so. One
   thousand feet is 15.5 units, and each block is as high as the leg's minimum altitude. */
play('pl_high', {
  ask: 'The radio failed between A and B. Move along, and see which altitude wins.', start: { e: 'no', g: 1 },
  ctl: [{ k: 'e', label: 'What ATC told you', wide: 1, opts: [['no', 'Nothing to expect'], ['yes', '\u201cExpect 7,000 at B\u201d']] }, { k: 'g', label: 'Your leg', min: 1, max: 4, step: 1, text: v => ['A to B', 'B to C', 'C to D', 'D to E'][v - 1] }]
}, v => {
  const X = [18, 100, 182, 264, 342], M = [4000, 4000, 9000, 3000], Y = h => 178 - h * .0155, i = v.g - 1, ex = v.e === 'yes', E = [0, 7000, 7000, 7000].map(q => ex ? q : 0), A = M.map((m, k) => Math.max(5000, m, E[k])), N = 'ABCDE';
  let b = M.map((m, k) => R(X[k], Y(m), X[k + 1] - X[k], 178 - Y(m), k === i ? 'k-amberlo s-amber' : 'k-card s-line', 0, ` stroke-width="${k === i ? 2 : 1.2}"`) + T((X[k] + X[k + 1]) / 2, 170, thou(m), 'am mono z14 w8' + (k === i ? '' : ' k-muted'))).join('');
  b += P(`M${X[0]} ${f1(Y(A[0]))} ` + A.map((a, k) => (k && A[k] !== A[k - 1] ? `L${X[k]} ${f1(Y(A[k - 1]))} L${X[k] + 14} ${f1(Y(a))} ` : '') + (k === 3 ? `L${X[4]} ${f1(Y(a))}` : '')).join(''), 'k-none s-green', ' stroke-width="3.4" stroke-linejoin="round"') + sprite('c172s-side', (X[i] + X[i + 1]) / 2 + 6, Y(A[i]) - 6, 46, 0);
  b += X.map((x, k) => T(x, 196, N[k], 'am z15 w8')).join('');
  const cards = [['Assigned', 5000], ['Minimum', M[i]], ['Expected', E[i]]]; cards.forEach(([t, h], k) => { const on = h === A[i], x = 6 + k * 118; b += R(x, 206, 112, 50, on ? 'k-greenlo s-green' : 'k-card s-line', 10, ` stroke-width="${on ? 2 : 1.3}"`) + T(x + 56, 227, h ? thou(h) : ex ? 'not yet' : 'none', 'am mono z16 w8' + (on ? ' k-green' : ' k-muted')) + T(x + 56, 246, t, 'am z14 w7'); });
  const why = A[i] === M[i] ? 'the leg\u2019s minimum is the highest' : A[i] === E[i] ? 'ATC told you to expect it from B' : 'your assigned altitude is the highest';
  return { vb: [360, 264], body: b, on: 1, say: i === 2 ? 'Climb to 9,000 feet at C, or before C if the chart shows an MCA there. The minimum wins here.' : `From ${N[i]} to ${N[i + 1]}, fly ${thou(A[i])} feet, because ${why}.`, alt: `A route from A to E seen from the side. The leg minimums are 4,000, 4,000, 9,000 and 3,000 feet, and you were assigned 5,000. From ${N[i]} to ${N[i + 1]} you fly ${thou(A[i])} feet.` };
});

}
/* ---- instrument/pl_jscan.js ---- */
{
/* FIG.pl_jscan: pick a cross-check pattern and see the path the eyes take (IFH 6-11): radial, inverted-V or rectangular. */
play('pl_jscan', {
  ask: 'Pick a pattern. Follow the path your eyes take.', start: { p: 'rad' },
  ctl: [{ k: 'p', label: 'Pattern', opts: [['rad', 'Radial'], ['inv', 'Inverted-V'], ['rec', 'Rectangular']] }]
}, v => {
  const pos = { asi: [56, 58], ai: [180, 58], alt: [304, 58], tc: [56, 172], hi: [180, 172], vsi: [304, 172] }, r = 26, g = r + 10;
  const name = { asi: 'Airspeed', ai: 'Attitude', alt: 'Altimeter', tc: 'Turn', hi: 'Heading', vsi: 'Climb rate' };
  const vals = { asi: 112, ai: { pitch: 0, bank: 0 }, alt: 3000, tc: { rate: 0, ball: 0 }, hi: 270, vsi: 0 };
  const hub = v.p !== 'rec', used = { rad: ['asi', 'alt', 'tc', 'hi', 'vsi'], inv: ['tc', 'vsi'], rec: [] }[v.p];
  let b = '';
  Object.keys(pos).forEach(k => { const [x, y] = pos[k], st = k === 'ai' && hub ? 'look' : v.p === 'inv' && !used.includes(k) && k !== 'ai' ? 'dim' : 'ok';
    b += flOne(k, x, y, r, vals, st) + T(x, y < 100 ? y - 40 : y + 50, name[k], 'am z14 w8' + (st === 'look' ? ' k-amber' : st === 'dim' ? ' k-muted' : '')); });
  /* the eyes' path, from the edge of one case to the edge of the next: one way (seg) or out and back (both) */
  const ends = (a, z) => { const [x1, y1] = pos[a], [x2, y2] = pos[z], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return [x1 + ux * g, y1 + uy * g, x2 - ux * g, y2 - uy * g, ux, uy]; };
  const seg = (a, z, n) => { const [x1, y1, x2, y2, ux, uy] = ends(a, z); return arrow(x1, y1, x2, y2, 'amber', 3, 11) + flNum((x1 + x2) / 2 + uy * 14, (y1 + y2) / 2 - ux * 14, n); };
  const both = (z, n) => { const [x1, y1, x2, y2, ux, uy] = ends('ai', z), a = Math.atan2(uy, ux) * 180 / Math.PI;
    return L(x1, y1, x2, y2, 's-amber', 3, ' stroke-linecap="round"') + head(x2, y2, a, 'k-amber', 11) + head(x1, y1, a + 180, 'k-amber', 11) + (n ? flNum((x1 + x2) / 2 - uy * 14, (y1 + y2) / 2 + ux * 14, n) : ''); };
  if (v.p === 'rad') used.forEach(k => { b += both(k, 0); });
  if (v.p === 'inv') b += both('tc', 1) + both('vsi', 2);
  if (v.p === 'rec') b += seg('asi', 'ai', 1) + seg('ai', 'alt', 2) + seg('alt', 'vsi', 3) + seg('vsi', 'hi', 4) + seg('hi', 'tc', 5) + seg('tc', 'asi', 6);
  const t = { rad: ['Radial: out and back', 'green', '80 to 90 percent on the attitude indicator'], inv: ['Inverted-V', 'green', 'Attitude, turn, attitude, climb rate, attitude'], rec: ['Rectangular', 'amber', 'Equal weight, so slower back to the key one'] }[v.p];
  b += verdict(244, t[0], t[1], t[2]);
  const say = { rad: 'Your eyes never go straight from one gauge to the next. Each glance comes back through the attitude indicator.', inv: 'Down to the turn coordinator and back up, then down to the climb rate and back up.', rec: 'Across the top three, then the bottom three. Every gauge gets the same time, even the ones that matter less.' }[v.p];
  const nm = { rad: 'radial', inv: 'inverted-V', rec: 'rectangular' }[v.p];
  return { vb: [360, 306], body: b, on: v.p === 'rec' ? 0 : 1, say, alt: `The six flight instruments with the path of the ${nm} cross-check. ${t[2]}. ${say}` };
});

}
/* ---- instrument/pl_kobs.js ---- */
{
/* FIG.pl_kobs: turn the OBS until the needle centers, and read the radial. The airplane sits on the 240 radial and never moves;
   its heading can change, and the VOR doesn't care. The knob steps 20 degrees, so it never sits square across the radial. */
play('pl_kobs', {
  ask: 'Turn the OBS until the needle centers. Then change the heading.', start: { c: 120, h: 330 },
  ctl: [{ k: 'c', label: 'OBS', min: 0, max: 340, step: 20, text: v => deg3(v) }, { k: 'h', label: 'Heading', opts: [[330, '330°'], [60, '060°'], [150, '150°']] }]
}, v => {
  const st = [112, 104], me = at(st, 240, 80), r = nvRead(240, v.c), on = Math.abs(r.defl) < 1, c1 = at(st, v.c, 72), c2 = at(st, v.c + 180, 72), tip = at(st, v.c, 78);
  let b = R(6, 6, 212, 200, 'k-card s-line', 10, ' stroke-width="1.2"') + north(22, 16);
  b += L(c2[0], c2[1], c1[0], c1[1], 's-violet', 2.4, ' stroke-dasharray="7 5"') + head(tip[0], tip[1], v.c - 90, 'k-violet', 11) + vorAt(st[0], st[1]) + nvPlane(me[0], me[1], v.h, 34);
  b += T(112, 196, 'Violet: the course set', 'am z14 w7 k-violet');
  b += nvCdi(290, 112, 58, { crs: v.c, defl: r.defl, flag: r.flag });
  const say = on ? (r.flag === 'FROM' ? 'Centered with FROM: you’re on the 240° radial, whatever the heading.' : 'Centered with TO: 060° leads to the station, so you’re on its reciprocal, the 240° radial.') : `The needle is pinned ${r.defl < 0 ? 'left' : 'right'} with ${r.flag} showing. Keep turning the OBS.`;
  return { vb: [360, 212], body: b, on: on ? 1 : 0, say, alt: `A map with a VOR and an airplane southwest of it, heading ${deg3(v.h)}. The OBS is on ${deg3(v.c)}, the flag shows ${r.flag} and the needle is ${on ? 'centered' : 'pinned ' + (r.defl < 0 ? 'left' : 'right')}.` };
});

}
/* ---- instrument/pl_leave.js ---- */
{
/* FIG.pl_leave: when to leave the clearance limit and when to start the approach. You reach the limit at 1500 and your ETA is
   1525. With an EFC time, it's 1510. */
play('pl_leave', {
  ask: 'Change your clearance limit, then add an EFC time.', start: { l: 'iaf', e: 'no' },
  ctl: [{ k: 'l', label: 'Does an approach begin at your limit?', wide: 1, opts: [['iaf', 'Yes'], ['fix', 'No']] }, { k: 'e', label: 'Your EFC time', wide: 1, opts: [['no', 'None'], ['yes', '1510']] }]
}, v => {
  const same = v.l === 'iaf', efc = v.e === 'yes', leave = same ? '' : efc ? '1510' : '1500', start = same && efc ? '1510' : '1525', wait = same || !efc ? 212 : 100, two = !same && efc;
  let b = T(180, 22, 'You get to your limit at 1500. Your ETA is 1525.', 'am z14 w7') + L(20, 92, 316, 92, 's-ink', 2.2, ' stroke-dasharray="7 5"') + R(312, 89, 38, 6, 'k-ink', 1);
  const hold = x => pattern(racetrack(x, 92, 90, 'R', 30, 10), 'violet', { nofix: 1 }); b += hold(wait) + (two ? hold(212) : '') + fixAt(212, 92) + (same ? '' : fixAt(100, 92)) + sprite('c172s-top', same ? 118 : two ? 34 : 150, 92, 32, 90);
  b += (same ? T(212, 60, 'Your limit, and where', 'am z14 w8') + T(212, 77, 'the approach begins', 'am z14 w8') : T(100, 77, 'Your limit', 'am z14 w8') + T(224, 60, 'Where the', 'am z14 w8') + T(224, 77, 'approach begins', 'am z14 w8')) + T(331, 114, 'Runway', 'am z14 w7 k-muted');
  const card = (x, t, h, col) => R(x, 134, 170, 56, `k-${col}lo s-${col}`, 10, ' stroke-width="1.6"') + T(x + 85, 157, t, `am ${/^\d/.test(t) ? 'mono z18' : 'z15'} w8 k-${col}`) + T(x + 85, 179, h, 'am z14 w7');
  b += card(6, same ? 'It\u2019s the same fix' : leave, same ? 'Wait there' : 'Leave your limit', same ? 'violet' : 'blue') + card(184, start, 'Start the approach', 'green');
  const say = same ? (efc ? 'The approach begins at your limit, and you have an EFC time. Start as close to 1510 as you can.' : 'The approach begins at your limit, and you have no EFC time. Wait there and start as close to your ETA as you can.') : efc ? 'Leave your limit at 1510. Go to where the approach begins, and start at your ETA.' : 'No EFC time, so don\u2019t wait at your limit. Go to where the approach begins, and start at your ETA.';
  return { vb: [360, 198], body: b, on: 1, say, alt: `You reach your clearance limit at 1500 and your ETA is 1525. ${say}` };
});

}
/* ---- instrument/pl_line.js ---- */
{
/* FIG.pl_line: move the airplane up or down at a fix and change the lines beside the altitude on the chart. */
play('pl_line', {
  ask: 'Change your altitude at PECAN, or the lines on the chart.', start: { h: 2500, m: 'min' },
  ctl: [{ k: 'h', label: 'Your altitude at PECAN', min: 2000, max: 3000, step: 100, text: v => thou(v) + ' ft' }, { k: 'm', label: 'Lines around 2500', opts: [['min', 'Under'], ['max', 'Over'], ['man', 'Both'], ['rec', 'None']] }]
}, v => {
  const y = h => 104 - (h - 2500) * .13, d = v.h - 2500, ok = v.m === 'rec' || (v.m === 'min' ? d >= 0 : v.m === 'max' ? d <= 0 : d === 0);
  const W = { min: 'At or above', max: 'At or below', man: 'Exactly', rec: 'A suggestion' }[v.m], zone = (a, z, c) => R(14, a, 176, z - a, `k-${c}lo`, 0);
  let b = '';
  if (v.m === 'min') b += zone(24, 104, 'green') + zone(104, 184, 'red'); if (v.m === 'max') b += zone(24, 104, 'red') + zone(104, 184, 'green'); if (v.m === 'man') b += zone(24, 101, 'red') + zone(107, 184, 'red') + zone(101, 107, 'green');
  b += L(14, 104, 190, 104, 's-ink', 1.6, ' stroke-dasharray="6 4"') + L(102, 24, 102, 200, 's-line', 1.4, ' stroke-dasharray="4 4"') + L(14, 200, 346, 200, 's-line', 1.6) + sprite('c172s-side', 102, y(v.h) - 9, 64, 0) + T(102, 220, 'PECAN', 'am z14 w8');
  b += T(272, 48, 'On the chart', 'am z14 w8 k-muted') + altTag(272, 92, '2500', v.m, ok ? 'k-green' : 'k-red', 30) + T(272, 128, W, 'am z18 w8 ' + (ok ? 'k-green' : 'k-red')) + T(272, 168, v.m === 'rec' ? 'No limit here' : ok ? 'You\u2019re fine' : d > 0 ? 'Too high' : 'Too low', 'am z18 w8');
  const why = { min: 'The line under it makes 2,500 the lowest you can be.', max: 'The line over it makes 2,500 the highest you can be.', man: 'Lines on both sides mean exactly 2,500.', rec: 'With no line, 2,500 is a suggestion. Other minimums still apply.' }[v.m];
  return { vb: [360, 228], body: b, on: ok ? 1 : 0, say: `${thou(v.h)} feet ${v.m === 'rec' ? 'breaks no limit here' : ok ? 'is fine' : d > 0 ? 'is too high' : 'is too low'}. ${why}`, alt: `The chart shows 2500 at PECAN with ${{ min: 'a line under it', max: 'a line over it', man: 'lines above and below it', rec: 'no line' }[v.m]}. The airplane is at ${thou(v.h)} feet, which ${v.m === 'rec' ? 'breaks no limit at this fix' : ok ? 'is fine' : d > 0 ? 'is too high' : 'is too low'}.` };
});

}
/* ---- instrument/pl_qdue.js ---- */
{
/* FIG.pl_qdue: how old is the annual, the altimeter and static test, and the transponder test? Each scale puts its limit at
   the same place: 12 of 16 months for the annual, 24 of 32 for each test. The annual stops every flight, the altimeter and
   static test stops IFR in controlled airspace, and the transponder test stops any use of the transponder. The sliders skip
   the exact limits. */
play('pl_qdue', {
  ask: 'Slide the three dates. When can you file IFR?', start: { a: 13, s: 23, x: 27 },
  ctl: [{ k: 'a', label: 'Annual inspection', min: 1, max: 15, step: 2, text: v => v + (v === 1 ? ' month ago' : ' months ago') },
    { k: 's', label: 'Altimeter and static test', min: 3, max: 31, step: 4, text: v => v + ' months ago' },
    { k: 'x', label: 'Transponder test', min: 3, max: 31, step: 4, text: v => v + ' months ago' }]
}, v => {
  const aOK = v.a < 12, sOK = v.s < 24, xOK = v.x < 24, X0 = 18, W = 324, lim = X0 + W * .75;
  const bar = (y, name, val, max, ok, unit) => {
    const x = X0 + W * val / max, col = ok ? 'green' : 'red';
    return T(X0, y, name, 'z14 w8') + T(342, y, val + (val === 1 ? ' month ago' : ' months ago'), `ae mono z14 w8 k-${col}`) + R(X0, y + 10, W * .75, 18, 'k-greenlo s-green', 3, ' stroke-width="1.2"') + R(lim, y + 10, W * .25, 18, 'k-redlo s-red', 3, ' stroke-width="1.2"')
      + L(lim, y + 4, lim, y + 34, 's-ink', 2) + T(lim, y + 48, unit, 'am z14 w7') + R(x - 3, y + 4, 6, 30, 'k-ink', 2);
  };
  let b = bar(24, 'Annual', v.a, 16, aOK, '12 months') + bar(96, 'Altimeter and static', v.s, 32, sOK, '24 months') + bar(168, 'Transponder', v.x, 32, xOK, '24 months');
  const z = !aOK ? 0 : !sOK && !xOK ? 1 : !sOK ? 2 : !xOK ? 3 : 4;
  b += verdict(228,['No flight, VFR or IFR', 'No IFR in controlled airspace', 'No IFR in controlled airspace', 'Can’t use the transponder', 'The records allow IFR'][z], ['red', 'amber', 'amber', 'amber', 'green'][z],
    ['It needs its annual first', 'And no transponder use at all', 'Get the altimeter and static test done', 'Get its test done first', 'Now check the airplane itself'][z]);
  const say = z === 0 ? `The annual is ${v.a} months old. It needs an inspection, or a special flight permit, before it flies at all.`
    : z === 1 ? 'Both tests are over 24 months old. No IFR in controlled airspace, and you can’t use the transponder.'
    : z === 2 ? `The altimeter and static test is ${v.s} months old. No IFR in controlled airspace until it’s done again.`
    : z === 3 ? `The transponder test is ${v.x} months old. You can’t use the transponder until it’s tested again.`
    : `The annual is ${v.a} ${v.a === 1 ? 'month' : 'months'} old, and both tests are current. The records allow IFR.`;
  return { vb: [360, 292],body: b, on: z === 4 ? 1 : 0, say, alt: `The annual was ${v.a} ${v.a === 1 ? 'month' : 'months'} ago, the altimeter and static test ${v.s} months ago, and the transponder test ${v.x} months ago. ${say}` };
});

}
/* ---- instrument/pl_side.js ---- */
{
/* FIG.pl_side: pick a radial and a turn direction, and see which side the hold is on. */
play('pl_side', {
  ask: 'Move the radial, or switch the turns.', start: { r: 45, t: 'R' },
  ctl: [{ k: 'r', label: 'Hold on this radial', min: 45, max: 360, step: 45, text: v => deg3(v) }, { k: 't', label: 'Turns', opts: [['R', 'Right'], ['L', 'Left']] }]
}, v => {
  const V = [180, 118], inb = (v.r + 180) % 360, k = racetrack(V[0], V[1], inb, v.t, 84, 21), end = at(V, v.r, 110), tag = at(V, inb + (v.t === 'L' ? 40 : -40), 36), side = compass(k.side), turn = v.t === 'L' ? 'left' : 'right';
  const b = north(20, 14) + L(V[0], V[1], end[0], end[1], 's-sblue', 1.6, ' stroke-dasharray="3 4"') + pattern(k, 'green', { nofix: 1 }) + vorAt(V[0], V[1]) + T(tag[0], tag[1] + 5, 'VOR', 'am z14 w8 k-sblue halo')
    + T(180, 250, `Hold ${compass(v.r)}, ${deg3(v.r)} radial${v.t === 'L' ? ', left turns' : ''}`, 'am z15 w8');
  return { vb: [360, 260], body: b, on: 1, say: `You fly ${deg3(inb)} inbound. A ${turn} turn there takes you ${side}, so that\u2019s the holding side.`, alt: `A hold ${compass(v.r)} of a VOR on the ${deg3(v.r)} radial with ${turn} turns. The inbound course is ${deg3(inb)} and the racetrack is on the ${side} side of the radial.` };
});

}
/* ---- instrument/pl_time.js ---- */
{
/* FIG.pl_time: 5.1 miles at 90 knots with some wind. The red mark is where 3:24, the time for 90 knots, runs out. */
play('pl_time', {
  ask: 'Add some wind. Your airspeed stays at 90 knots.', start: { w: 0 },
  ctl: [{ k: 'w', label: 'Wind on final', min: -20, max: 20, step: 5, text: v => v ? `${Math.abs(v)} knots ${v > 0 ? 'on the nose' : 'behind you'}` : 'none' }]
}, v => {
  const gs = 90 - v.w, t = 5.1 / gs * 3600, fly = gs * 204 / 3600, off = fly - 5.1, far = (Math.round(Math.abs(off) * 10 + 1e-6) / 10).toFixed(1), x = d => 60 + d / 5.1 * 184, mx = x(fly);
  let b = ground(150, 254, 300) + L(12, 50, 60, 50, 's-ink', 3) + L(60, 50, 170, 112, 's-ink', 3) + L(170, 112, 244, 112, 's-ink', 3) + sprite('c172s-side', 30, 41, 46, 0) + maltese(60, 50, 6) + L(60, 58, 60, 150, 's-line', 1.4, ' stroke-dasharray="4 4"') + L(244, 74, 244, 150, 's-line', 1.4, ' stroke-dasharray="4 4"') + T(60, 172, 'FAF', 'am z14 w8') + T(152, 172, '5.1 NM', 'am z14 w8 k-muted') + T(244, 172, 'MAP', 'am z14 w8');
  b += T(348, 30, `${gs} knots`, 'ae z22 w8') + T(348, 50, 'over the ground', 'ae z14 w7 k-muted') + L(mx, 132, mx, 158, 's-red', 4) + T(mx, 126, '3:24', 'am mono z14 w8 k-red halo') + verdict(188, `Your time is ${mmss(t)}`, 'green');
  const say = !v.w ? 'With no wind, 5.1 miles takes 3:24. Start the clock at the fix.' : off < 0 ? `At 3:24 you\u2019d still be ${far} miles short. Give it until ${mmss(t)}.` : `At 3:24 you\u2019d be ${far} miles past it. You\u2019re there at ${mmss(t)}.`;
  return { vb: [360, 236], body: b, on: 1, say, alt: `5.1 miles from the final approach fix to the missed approach point, at ${gs} knots over the ground. It takes ${mmss(t)}.${v.w ? ` The time for 90 knots, 3:24, runs out ${far} miles ${off < 0 ? 'before' : 'after'} the point.` : ''}` };
});

}
/* ---- instrument/pl_ylapse.js ---- */
{
/* FIG.pl_ylapse: lift some surface air and compare it with the air around it. The lifted air cools 3°C per 1,000 ft and
   its dewpoint 0.5°C, so a spread closes 2.5°C per 1,000 ft, and the cloud base is where they meet. In the cloud it
   cools 2°C per 1,000 ft, the rate the weather handbook uses for its examples. The surface is 20°C. Around it, the air
   cools 1°C (stable), 2.5°C (conditionally unstable) or 3.5°C (unstable) per 1,000 ft. Where the lifted air is warmer,
   the gap is shaded: there it rises on its own. It opens on the middle case with a 2°C spread, where the low cloud base
   leaves a shaded gap you can see, so stable and unstable are found by sliding. */
play('pl_ylapse', {
  ask: 'Slide the spread and pick the air around it. Where does the cloud form, and does it keep rising?', start: { s: 2, e: 2.5 },
  ctl: [{ k: 's', label: 'Spread on the ground', min: 0, max: 10, step: 1, text: v => v + '°C' },
    { k: 'e', label: 'The air around it cools', wide: 1, opts: [[1, '1°C per 1,000 ft'], [2.5, '2.5°C per 1,000 ft'], [3.5, '3.5°C per 1,000 ft']] }]
}, v => {
  const s = +v.s, e = +v.e, hb = s / 2.5, X = t => 56 + (t + 2) * 11.7, Y = h => 190 - h * 160 / 6, par = h => h <= hb ? 20 - 3 * h : 20 - 3 * hb - 2 * (h - hb), env = h => 20 - e * h, dew = h => 20 - s - .5 * h;
  const lfc = e === 2.5 ? (hb === 0 ? 0 : 2 * hb) : e === 1 ? 99 : 0, ft = h => h === 0 ? 'the ground' : thou(h * 1000) + ' ft';
  let b = L(56, 30, 56, 190, 's-line', 1.4) + L(56, 190, 348, 190, 's-line', 1.4);
  [0, 2, 4, 6].forEach(h => { b += T(50, Y(h) + 5, h ? thou(h * 1000) : '0', 'ae z14 w7 k-muted') + L(52, Y(h), 56, Y(h), 's-line', 1.4); });
  [0, 10, 20].forEach(t => { b += T(X(t), 208, t + '°C', 'am z14 w7 k-muted') + L(X(t), 190, X(t), 194, 's-line', 1.4); });
  const hi = [], lo = []; for (let h = Math.max(lfc, 0); h <= 6.001; h += .1) { if (lfc >= 99) break; hi.push([X(par(h)), Y(h)]); lo.unshift([X(env(h)), Y(h)]); }
  if (hi.length > 1) b += P('M' + hi.concat(lo).map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z', 'k-amberlo');
  b += L(X(env(0)), Y(0), X(env(6)), Y(6), 's-ink', 2.4);
  b += L(X(dew(0)), Y(0), X(dew(hb)), Y(hb), 's-blue', 2.6, ' stroke-dasharray="6 4"');
  b += L(X(par(0)), Y(0), X(par(hb)), Y(hb), 's-amber', 3) + L(X(par(hb)), Y(hb), X(par(6)), Y(6), 's-amber', 3);
  b += L(56, Y(hb), 348, Y(hb), 's-blue', 1.4, ' stroke-dasharray="3 4"') + T(64, Y(hb) - (hb ? 22 : 6), hb ? 'Cloud base' : 'Cloud base at the ground', 'z14 w8 k-blue halo') + (hb ? T(64, Y(hb) - 6, thou(hb * 1000) + ' ft', 'z14 w8 k-blue halo') : '');
  if (e === 2.5 && hb > 0 && lfc <= 6) b += L(X(par(lfc)), Y(lfc), 348, Y(lfc), 's-amber', 1.4, ' stroke-dasharray="3 4"');
  b += wxKey(14, 232, 'amber', 'Lifted air') + wxKey(132, 232, 'blue', 'Its dewpoint', '6 4') + wxKey(254, 232, 'ink', 'Air around');
  const warm = e === 3.5 || (e === 2.5 && hb === 0), cond = e === 2.5 && hb > 0;
  const title = warm ? 'Warmer than the air around it' : cond ? `Stable until lifted past ${thou(lfc * 1000)} ft` : 'Colder than the air around it';
  const sub = warm ? 'It keeps rising and builds heaps of cloud' : cond ? 'Above that, it rises on its own' : 'It sinks back. Pushed up, it makes layers';
  b += verdict(246, title, warm ? 'red' : cond ? 'amber' : 'blue', sub);
  const say = warm ? (hb === 0 ? 'The air is saturated at the ground, so it cools only 2°C per 1,000 ft. The air around it cools faster, so the lifted air stays warmer and keeps rising.' : `The spread closes 2.5°C per 1,000 ft, so the base is near ${ft(hb)}. The air around it cools faster than the lifted air, so the lifted air stays warmer and keeps rising.`)
    : cond ? `The base is near ${ft(hb)}. Below ${ft(lfc)}, the lifted air is colder than the air around it. Lift it past ${ft(lfc)}, and it turns warmer and rises on its own.`
    : `The spread closes 2.5°C per 1,000 ft, so the base is near ${ft(hb)}. The air around it cools only 1°C per 1,000 ft, so the lifted air ends up colder and sinks back.`;
  return { vb: [360, 310], body: b, say, alt: `Surface air at 20°C with a ${s}°C spread is lifted. The air around it cools ${e}°C per 1,000 ft. ${say}` };
});

}
/* ---- instrument/z_airreview.js ---- */
{
/* Module 5's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mid = { b: 1, a: 'middle' }, mut = { c: 'k-muted', s: 12.5, a: 'middle' }, bc = (c, a) => ({ b: 1, c: 'k-' + c, a });
SKETCH.airready = ui => rvSvg(180, 'Four clocks. Annual: 12 calendar months, every airplane. 100-hour: used for hire. Altimeter, static and transponder: 24 calendar months. VOR: 30 days, to use it for IFR.',
  [['12', 'calendar months', 'Annual, every airplane', 'green'], ['100', 'hours', '100-hour, if used for hire', 'violet'], ['24', 'calendar months', 'Altimeter, static, transponder', 'amber'], ['30', 'days', 'VOR check, to use VORs', 'blue']].map(([n, u, t, c], i) => R(8, 8 + i * 42, 304, 36, `k-${c}lo s-${c}`, 8, ' stroke-width="1.6"') + rvT(40, 33 + i * 42, n, { b: 1, a: 'middle', c: 'k-' + c, s: 18 }) + rvT(74, 22 + i * 42, u, { c: 'k-muted', s: 11.5 }) + rvT(74, 38 + i * 42, t, { b: 1 })).join(''));
ROUTE.airready = (ms, ui) => rvSvg(150, 'The preflight on the checkride. The examiner watches you follow the checklist around the airplane and decide if it is fit for IFR.',
  rvGround(112) + sprite('c172s-side', 196, 84, 170, 0) + R(18, 28, 54, 70, 'k-card s-ink', 5, ' stroke-width="1.6"') + [44, 56, 68, 80].map(y => L(28, y, 62, y, 's-green', 2.4)).join('') + rvMarks([[45, 18]], ms) + rvT(160, 138, 'Follow the checklist, then decide', mut));

}
/* ---- instrument/z_apprreview.js ---- */
{
/* The approach modules' review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mid = { b: 1, a: 'middle' }, mut = { c: 'k-muted', s: 12.5, a: 'middle' };
/* The approach from the side: level to the fix, down final, level at the bottom, then the miss. */
const apprSide = (o) => { o = o || {}; return rvGround(118) + R(236, 116, 40, 4, 'k-ink') + `<path class="k-none s-ink" stroke-width="2.4" d="M14 40 H84 L${o.mda ? '182 92 H226' : '222 104'}"/>` + (o.miss === false ? '' : `<path class="k-none s-muted" stroke-width="2" stroke-dasharray="5 4" d="M${o.mda ? '226 92' : '222 104'} C246 ${o.mda ? 92 : 104} 262 70 306 34"/>` + head(308, 32, -42, 'k-muted', 9)) + (o.mda ? maltese(84, 40, 8) : bolt(84, 40)); };
SKETCH.apprplate = ui => rvSvg(176, 'Five boxes down the page: the briefing strip, the plan view, the profile view, the minimums and the airport sketch, each with what you take from it.',
  [['Strip', 'frequency, course, missed'], ['Plan view', 'where you join, which way'], ['Profile', 'how low, and where'], ['Minimums', 'your row, your column'], ['Sketch', 'lights and runways']].map(([a, t], i) => R(10, 6 + i * 33, 300, 28, i % 2 ? 'k-card s-line' : 'k-bg s-ink', 4, ' stroke-width="1.4"') + rvT(20, 25 + i * 33, a, { b: 1 }) + rvT(110, 25 + i * 33, t, { c: 'k-muted' })).join(''));
const apprRoute = (label, xy, ms, foot, o) => rvSvg(158, label, apprSide(o) + sprite('c172s-side', 44, 32, 46, 0) + rvMarks(xy, ms) + rvT(160, 146, foot, mut));
ROUTE.apprplate = (ms, ui) => apprRoute('An approach on the checkride. The examiner watches you read the right numbers from a current chart before you start.', [[44, 60]], ms, 'The chart, read before you start');
SKETCH.apprvor = ui => rvSvg(160, 'The descent from the side, from the final approach fix to the missed approach point, with the distance and the time written between them.',
  rvGround(112) + R(246, 110, 44, 4, 'k-ink') + `<path class="k-none s-green" stroke-width="2.800" d="M12 34 H66 L176 86 H238"/>` + maltese(66, 34, 5) + L(66, 42, 66, 112, 's-line', 1.2, ' stroke-dasharray="4 4"') + L(246, 70, 246, 112, 's-line', 1.2, ' stroke-dasharray="4 4"') + rvT(66, 130, 'FAF', mid) + rvT(246, 130, 'MAP', mid) + rvT(150, 104, '5.1 NM, 3:24', { b: 1, a: 'middle', c: 'k-amber' }) + rvT(92, 34, 'Turn, time, twist, throttle, talk', { b: 1 }) + rvT(160, 154, 'Start the clock every time', mut));
ROUTE.apprvor = (ms, ui) => apprRoute('An approach on the checkride. You fly at least two different nonprecision approaches, and one of them includes a course reversal.', [[110, 66]], ms, 'Nonprecision, two different ones');

}
/* ---- instrument/z_clrreview.js ---- */
{
/* Module 10's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mid = { b: 1, a: 'middle' }, mut = { c: 'k-muted', s: 12.5, a: 'middle' }, bc = (c, a) => ({ b: 1, c: 'k-' + c, a });
SKETCH.clrcraft = ui => rvSvg(176, 'A page with C, R, A, F and T down the side: limit, route, altitude, frequency and transponder.',
  R(8, 6, 304, 164, 'k-card s-ink', 8, ' stroke-width="1.6"') + [['C', 'Limit', 'Your destination'], ['R', 'Route', '\u201cAs filed,\u201d or changes'], ['A', 'Altitude', 'First, and expect'], ['F', 'Frequency', 'Departure control'], ['T', 'Transponder', 'Four digits']].map(([l, h, t], i) => rvT(26, 33 + i * 31, l, { b: 1, a: 'middle', c: 'k-green', s: 17 }) + rvT(46, 32 + i * 31, h, { b: 1 }) + rvT(304, 32 + i * 31, t, { a: 'end', c: 'k-muted' })).join(''));
ROUTE.clrcraft = (ms, ui) => rvSvg(152, 'A clearance on the checkride. The examiner watches you copy it on the ground, read it back, and copy a change in flight.',
  rvGround(108) + sprite('c172s-side', 50, 96, 56, 0) + R(76, 26, 62, 46, 'k-card s-ink', 5, ' stroke-width="1.6"') + [38, 48, 58].map(y => L(86, y, 128, y, 's-green', 2.4)).join('') + `<path class="k-none s-green" stroke-width="2.8" d="M150 106 C186 100 196 52 232 46 H300"/>` + head(308, 46, 0, 'k-green', 11) + rvT(262, 30, 'A change', bc('amber', 'middle')) + rvMarks([[108, 92], [150, 40], [262, 60]], ms) + rvT(160, 140, 'Copy it, read it back, then fly it', mut));

}
/* ---- instrument/z_failreview.js ---- */
{
/* Module 16's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mid = { b: 1, a: 'middle' }, mut = { c: 'k-muted', s: 12.5, a: 'middle' }, bc = (c, a) => ({ b: 1, c: 'k-' + c, a });
SKETCH.faillost = ui => rvSvg(176, 'Three lines of notes. Route: assigned, vectored, expected, filed. Altitude: the highest of assigned, minimum and expected. Time: at an approach fix, the EFC time or the ETA, and at any other fix, leave at the EFC time.',
  [['Route', 'Assigned, vectored,', 'expected, filed', 'green'], ['Altitude', 'Highest of assigned,', 'minimum, expected', 'amber'], ['Time', 'Approach fix: EFC or ETA', 'Other fix: leave at EFC', 'violet']].map(([h, a, z, c], i) => R(8, 8 + i * 54, 304, 46, `k-${c}lo s-${c}`, 8, ' stroke-width="1.6"') + rvT(20, 36 + i * 54, h, { b: 1, c: 'k-' + c, s: 15 }) + rvT(108, 28 + i * 54, a, { b: 1 }) + rvT(108, 45 + i * 54, z, { b: 1 })).join(''));
ROUTE.faillost = (ms, ui) => rvSvg(162, 'A lost radio on the checkride. The examiner watches you decide whether to go on or land somewhere else, and when you start the approach.',
  L(14, 60, 214, 60, 's-green', 2.8) + `<path class="k-none s-amber" stroke-width="2.4" stroke-dasharray="6 5" d="M84 60 C110 66 116 84 116 100"/>` + head(116, 110, 90, 'k-amber', 10) + R(92, 114, 48, 6, 'k-ink') + pattern(racetrack(214, 60, 90, 'R', 32, 11), 'violet', { nofix: 1 }) + fixAt(214, 60) + arrow(224, 62, 274, 78, 'green', 2.6, 10) + R(276, 78, 36, 6, 'k-ink') + sprite('c172s-top', 30, 60, 28, 90) + rvMarks([[84, 60], [196, 34]], ms) + rvT(152, 116, 'Clear here?', bc('amber')) + rvT(160, 150, 'Go on or land? Then: what time?', mut));

}
/* ---- instrument/z_flyreview.js ---- */
{
/* Module 4's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const fmid = { b: 1, a: 'middle' }, fmut = { c: 'k-muted', s: 12.5, a: 'middle' }, fbc = (c, a) => ({ b: 1, c: 'k-' + c, a });
const foral = (h, pic) => rvSvg(h, 'Nothing here is graded in flight by itself. The examiner asks about it in the oral.', pic + rvT(160, h - 14, 'Asked in the oral, not flown', fmut));
const fbox = (x, y, w, t, c) => R(x, y, w, 34, `k-${c}lo s-${c}`, 8, ' stroke-width="1.6"') + rvT(x + w / 2, y + 22, t, fbc(c, 'middle'));
SKETCH.flyscan = ui => rvSvg(150, 'Four boxes in a row with arrows between them: set, trim, check, adjust. Below, three scan errors: fixation, omission and emphasis.',
  [['Set', 'blue'], ['Trim', 'blue'], ['Check', 'green'], ['Adjust', 'amber']].map(([t, c], i) => fbox(8 + i * 78, 10, 70, t, c) + (i < 3 ? arrow(78 + i * 78, 27, 86 + i * 78, 27, 'ink', 1.8, 7) : '')).join('')
  + R(8, 66, 304, 74, 'k-redlo s-red', 8, ' stroke-width="1.6"') + rvT(160, 88, 'Scan errors', fbc('red', 'middle')) + rvT(160, 110, 'Fixation: stares at one', fmid) + rvT(160, 130, 'Omission: skips one. Emphasis: trusts one', fmid));
ROUTE.flyscan = (ms, ui) => rvSvg(140, 'Flight by reference to instruments on the checkride. The examiner watches your cross-check and the corrections you make all the time.',
  rvCloud(60, 40, 1.2) + rvCloud(262, 34, 1) + sprite('c172s-side', 160, 52, 74, 0) + rvMarks([[214, 30]], ms) + rvT(160, 98, 'Cross-check, then correct', fmid) + rvT(160, 124, 'Pitch, bank, power and trim', fmut));

}
/* ---- instrument/z_holdreview.js ---- */
{
/* The holding module's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mini = (x, y, inb, t, leg, r, c) => { const k = racetrack(x, y, inb, t, leg, r); return pattern(k, c || 'acc'); };
SKETCH.holdclear = ui => rvSvg(150, 'A hold drawn from the words hold west on the 270 radial, right turns. The inbound course is 090 to the fix and the racetrack is on the south side.',
  L(20, 56, 300, 56, 's-line', 1.2, ' stroke-dasharray="4 4"') + mini(212, 56, 90, 'R', 120, 24) + rvT(224, 48, 'Fix', { b: 1 }) + rvT(150, 46, 'Inbound 090\u00b0', { b: 1, a: 'middle' }) + rvT(150, 86, 'Holding side', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(160, 24, 'Hold west, 270\u00b0 radial', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(160, 140, 'Right turn at the fix, so south', { b: 1, a: 'middle' }));
const holdRoute = (label, xy, ms, foot) => rvSvg(156, label, L(10, 58, 310, 58, 's-line', 1.2, ' stroke-dasharray="4 4"') + mini(222, 58, 90, 'R', 124, 26) + sprite('c172s-top', 44, 58, 38, 90) + rvMarks(xy, ms) + rvT(160, 148, foot, { c: 'k-muted', s: 12.5, a: 'middle' }));
ROUTE.holdclear = (ms, ui) => holdRoute('The hold on the checkride. The examiner watches you recognize the fix and start the entry, then make the reports.', [[222, 34], [262, 84]], ms, 'Recognize the fix, then report');

}
/* ---- instrument/z_instreview.js ---- */
{
/* Module 3's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const imid = { b: 1, a: 'middle' }, imut = { c: 'k-muted', s: 12.5, a: 'middle' }, ibc = (c, a) => ({ b: 1, c: 'k-' + c, a });
const ioral = (h, pic) => rvSvg(h, 'Nothing here is graded in flight by itself. The examiner asks about it in the oral.', pic + rvT(160, h - 14, 'Asked in the oral, not flown', imut));
const ibox = (x, y, w, t, c) => R(x, y, w, 34, `k-${c}lo s-${c}`, 8, ' stroke-width="1.6"') + rvT(x + w / 2, y + 22, t, ibc(c, 'middle'));
SKETCH.instpitot = ui => rvSvg(160, 'Three boxes: airspeed, altimeter and climb rate. A line from the pitot tube goes to the airspeed only. A line from the static port goes to all three.',
  ibox(8, 8, 96, 'Airspeed', 'amber') + ibox(112, 8, 96, 'Altimeter', 'blue') + ibox(216, 8, 96, 'Climb rate', 'blue') + `<path class="k-none s-amber" stroke-width="2.6" d="M40 124 V42"/>` + `<path class="k-none s-blue" stroke-width="2.6" d="M290 124 V84 H72 V42 M160 84 V42 M264 84 V42"/>` + R(10, 124, 60, 10, 'k-card s-ink', 4, ' stroke-width="1.4"') + Ci(290, 129, 7, 'k-card s-ink', ' stroke-width="1.6"') + rvT(10, 152, 'Pitot tube', ibc('amber')) + rvT(312, 152, 'Static port', ibc('blue', 'end')));
ROUTE.instpitot = (ms, ui) => ioral(130, rvCloud(70, 46, 1.4) + rvCloud(250, 40, 1.1) + sprite('c172s-side', 160, 56, 70, -8) + rvT(160, 98, 'Altimeter stuck? Climb rate at zero?', imid));

}
/* ---- instrument/z_missreview.js ---- */
{
/* Module 15's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mid = { b: 1, a: 'middle' }, mut = { c: 'k-muted', s: 12.5, a: 'middle' };
SKETCH.missfly = ui => rvSvg(168, 'The final course with the missed approach point on it. You start to climb early, stay on the course to the point, and then turn left to the VOR.',
  L(12, 112, 212, 112, 's-ink', 2.6) + R(226, 109, 48, 6, 'k-ink') + L(212, 102, 212, 122, 's-ink', 2.2) + `<path class="k-none s-green" stroke-width="2.8" d="M96 112 H262 A30 30 0 0 0 262 52 L66 38"/>` + head(60, 37.6, 184, 'k-green', 10) + vorAt(46, 36) + Ci(96, 112, 5, 'k-green') + rvT(96, 134, 'Climb from here', { b: 1, a: 'middle', c: 'k-green' }) + rvT(212, 134, 'MAP', mid) + rvT(238, 94, 'Turn after it', { b: 1, a: 'middle', c: 'k-green' }) + rvT(46, 60, 'VOR', { b: 1, a: 'middle', c: 'k-sblue' }) + rvT(160, 160, 'Climb now, turn at the point', mid));
ROUTE.missfly = (ms, ui) => rvSvg(164, 'A missed approach on the checkride. The examiner watches you start it at once, set power and pitch, clean up, run the checklist, follow the procedure, speak up when you can\u2019t, and hold your numbers.',
  rvGround(122) + R(222, 120, 40, 4, 'k-ink') + `<path class="k-none s-ink" stroke-width="2.4" d="M10 30 L104 92"/>` + `<path class="k-none s-green" stroke-width="2.8" d="M104 92 C120 102 136 94 156 82 L262 24 H312"/>` + sprite('c172s-side', 34, 36, 40, 33) + rvMarks([[104, 92], [134, 72], [164, 100], [192, 84], [218, 24], [248, 54], [292, 24]], ms) + rvT(160, 150, 'Climb first, then the chart, then talk', mut));

}
/* ---- instrument/z_navreview.js ---- */
{
/* The navigation module's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const navRoute = (label, body, xy, ms, foot) => rvSvg(156, label, body + rvMarks(xy, ms) + rvT(160, 148, foot, { c: 'k-muted', s: 12.5, a: 'middle' }));
SKETCH.navvor = ui => rvSvg(150, 'A VOR with the 090 radial running east. An airplane on it, pointed back at the station, flies the course 270, which shows TO. The radial itself shows FROM.',
  L(70, 70, 300, 70, 's-violet', 2.4) + vorAt(70, 70) + rvT(70, 100, 'VOR', { b: 1, a: 'middle', c: 'k-sblue' }) + sprite('c172s-top', 166, 70, 30, 270) + rvT(250, 58, '090° radial, FROM', { b: 1, a: 'middle', c: 'k-violet' }) + arrow(190, 96, 110, 96, 'green', 2.2, 9) + rvT(150, 116, 'Course 270°, TO', { b: 1, a: 'middle', c: 'k-green' }) + rvT(160, 142, 'Where you are, then the way back', { b: 1, a: 'middle' }));
ROUTE.navvor = (ms, ui) => navRoute('A VOR and an airplane east of it. The examiner watches you find your position from the station, then set and orient to the course you were given.',
  L(60, 64, 300, 64, 's-line', 1.2, ' stroke-dasharray="4 4"') + vorAt(80, 64) + sprite('c172s-top', 236, 64, 34, 200), [[236, 30], [150, 92]], ms, 'Your position, then the course');

}
/* ---- instrument/z_ratingreview.js ---- */
{
/* Module 2's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const rmid = { b: 1, a: 'middle' }, rmut = { c: 'k-muted', s: 12.5, a: 'middle' }, rbc = (c, a) => ({ b: 1, c: 'k-' + c, a });
const rmut0 = { c: 'k-muted', s: 12.5 };
const rtick = (x, y) => `<path class="k-none s-green" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M${x - 6} ${y} L${x - 2} ${y + 5} L${x + 7} ${y - 6}"/>`;
SKETCH.ratingreq = ui => rvSvg(168, 'Two bars. Cross-country as pilot in command, 50 hours, with 10 in an airplane. Instrument time, 40 hours, with 15 from an instrument instructor.',
  rvT(12, 22, 'Cross-country as PIC: 50 hours', { b: 1 }) + R(12, 30, 280, 26, 'k-card s-ink', 5, ' stroke-width="1.5"') + R(12, 30, 56, 26, 'k-bluelo s-blue', 5, ' stroke-width="1.5"') + rvT(40, 48, '10', rbc('blue', 'middle')) + rvT(76, 48, 'in an airplane', { c: 'k-blue', b: 1 })
  + rvT(12, 90, 'Instrument time: 40 hours', { b: 1 }) + R(12, 98, 224, 26, 'k-card s-ink', 5, ' stroke-width="1.5"') + R(12, 98, 84, 26, 'k-greenlo s-green', 5, ' stroke-width="1.5"') + rvT(54, 116, '15', rbc('green', 'middle')) + rvT(104, 116, 'from an instructor', { c: 'k-green', b: 1 })
  + rvT(160, 154, '3 in the airplane within 2 calendar months', rmut));
ROUTE.ratingreq = (ms, ui) => rvSvg(150, 'Nothing here is graded in flight by itself. Before the flight, the examiner checks your certificate, endorsements, knowledge test report and hours.',
  R(20, 12, 150, 110, 'k-card s-ink', 8, ' stroke-width="1.6"') + ['Certificate', 'Two sign-offs', 'Test report', 'The hours'].map((t, i) => rtick(38, 34 + i * 24) + rvT(54, 38 + i * 24, t, { b: 1 })).join('')
  + L(186, 112, 316, 112, 's-ink', 2) + sprite('c172s-side', 250, 100, 60, 0) + rvT(250, 60, 'Then the flight', rbc('green', 'middle')) + rvT(160, 142, 'Records first', rmut));

}
/* ---- instrument/z_rvtest.js ---- */
{
/* FIG.rv_test: "From the test to the oral" (figure R2 of "Where this is tested"): a code missed on the knowledge test
   comes back on the checkride oral. From review_block.js (the approved app). spec: {kind: "rv_test", codes: [ACS codes]}.
   Up to three codes are listed in the first box; with more, the first two and how many more, so no text leaves it. */
FIG.rv_test = f => {
  const codes = (f && f.codes) || [], cs = codes.map(c => String(c).replace(/^(PA|IR)\./, '')), c0 = cs[0] || '';
  const shown = cs.length > 3 ? [...cs.slice(0, 2), `+${cs.length - 2} more`] : cs;
  const node = (x, a, b) => `<rect class="k-card s-line" x="${x}" y="6" width="92" height="114" rx="10" stroke-width="1.2"/>${rvT(x + 46, 28, a, { b: 1, a: 'middle' })}${rvT(x + 46, 44, b, { b: 1, a: 'middle' })}`;
  const chip = x => `<rect class="k-none s-amb" x="${x + 10}" y="59" width="72" height="21" rx="6" stroke-width="1.6"/>${rvT(x + 46, 74, c0, { c: 'k-amb', m: 1, s: 12.5, a: 'middle' })}`;
  const arrow = x => `<path class="k-none s-muted" stroke-width="1.8" d="M${x} 69H${x + 9}"/><path class="k-muted" d="M${x + 8} 64.5L${x + 14} 69L${x + 8} 73.5Z"/>`;
  const alt = codes.length
    ? `How a missed code moves. The knowledge test covers this lesson's codes, ${rvAnd(codes)}. Your test report lists any you miss, such as ${codes[0]}, and the examiner tests it again on the checkride oral.`
    : 'How a missed code moves. Your test report lists any code you miss, and the examiner tests it again on the checkride oral.';
  return rvSvg(126, alt,
    node(6, 'Knowledge', 'test') + shown.map((c, i) => rvT(52, 68 + 17 * i, c, { m: 1, s: 12.5, a: 'middle' })).join('')
    + arrow(99) + node(114, 'Your test', 'report') + chip(114) + rvT(160, 102, 'if missed', { c: 'k-muted', s: 12.5, a: 'middle' })
    + arrow(207) + node(222, 'Checkride', 'oral') + chip(222) + rvT(268, 102, 'asked again', { c: 'k-muted', s: 12.5, a: 'middle' }));
};

}
/* ---- instrument/z_wxreview.js ---- */
{
/* Module 6's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). Nothing in this
   module is graded in flight by itself, so each ROUTE shows where the weather comes up on the ground. */
const wmid = { b: 1, a: 'middle' }, wmut = { c: 'k-muted', s: 12.5, a: 'middle' }, wbc = (c, a) => ({ b: 1, c: 'k-' + c, a });
const wxDesk = (y, t) => R(8, y, 304, 44, 'k-card s-ink', 8, ' stroke-width="1.6"') + rvT(160, y + 27, t, wmid);
SKETCH.wxstable = ui => rvSvg(176, 'Temperature against height. The lifted air cools 3°C per 1,000 feet and its dewpoint 0.5°C, so they meet at the cloud base. Above it, compare the lifted air with the air around it.',
  `<path class="k-none s-ink" stroke-width="1.6" d="M40 12V150H300"/>` + `<path class="k-none s-amber" stroke-width="2.8" d="M270 150L210 90L170 30"/>` + `<path class="k-none s-blue" stroke-width="2.4" stroke-dasharray="6 4" d="M180 150L210 90"/>` + `<path class="k-none s-ink" stroke-width="2.2" d="M270 150L250 30"/>` + rvLine('M40 90H300') + rvT(46, 84, 'Cloud base', wbc('blue')) + rvT(276, 146, '3°C', wbc('amber')) + rvT(150, 146, '0.5°C', wbc('blue')) + rvT(160, 24, '2°C', wbc('amber', 'end')) + rvT(250, 22, 'Air around', wmid) + rvT(160, 170, 'Spread ÷ 2.5 = base, in thousands of feet', wmut));
ROUTE.wxstable = (ms, ui) => rvSvg(150, 'Nothing here is graded in flight by itself. On the ground, the examiner gives you temperatures and dewpoints and asks what clouds they mean.',
  rvGround(112) + rvCloud(90, 52, .9) + `<rect class="k-cloud s-line" x="180" y="40" width="120" height="18" rx="9" stroke-width="1.4"/>` + rvT(90, 86, 'Unstable: heaps', wbc('red', 'middle')) + rvT(240, 86, 'Stable: layers', wbc('blue', 'middle')) + rvT(160, 140, 'Say where the base is, and what it will do', wmut));

}
window.FDFig = Object.freeze({
  FIG: FIG, SKETCH: SKETCH, ROUTE: ROUTE,
  has: k => Object.prototype.hasOwnProperty.call(FIG, k),
  fig: (spec, l, ui, o) => FIG[spec.kind](spec, l, ui, o),
  sketch: (name, ui) => Object.prototype.hasOwnProperty.call(SKETCH, name) ? SKETCH[name](ui) : null,
  route: (name, ms, ui) => Object.prototype.hasOwnProperty.call(ROUTE, name) ? ROUTE[name](ms, ui) : null,
  kinds: () => ({fig: Object.keys(FIG).sort(), sketch: Object.keys(SKETCH).sort(), route: Object.keys(ROUTE).sort()})
});
})();
