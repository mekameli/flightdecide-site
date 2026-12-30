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
/* ---- instrument/z_holdreview.js ---- */
{
/* The holding module's review figures: SKETCH (what to draw at the oral) and ROUTE (what the examiner watches). */
const mini = (x, y, inb, t, leg, r, c) => { const k = racetrack(x, y, inb, t, leg, r); return pattern(k, c || 'acc'); };
SKETCH.holdclear = ui => rvSvg(150, 'A hold drawn from the words hold west on the 270 radial, right turns. The inbound course is 090 to the fix and the racetrack is on the south side.',
  L(20, 56, 300, 56, 's-line', 1.2, ' stroke-dasharray="4 4"') + mini(212, 56, 90, 'R', 120, 24) + rvT(224, 48, 'Fix', { b: 1 }) + rvT(150, 46, 'Inbound 090\u00b0', { b: 1, a: 'middle' }) + rvT(150, 86, 'Holding side', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(160, 24, 'Hold west, 270\u00b0 radial', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(160, 140, 'Right turn at the fix, so south', { b: 1, a: 'middle' }));
const holdRoute = (label, xy, ms, foot) => rvSvg(156, label, L(10, 58, 310, 58, 's-line', 1.2, ' stroke-dasharray="4 4"') + mini(222, 58, 90, 'R', 124, 26) + sprite('c172s-top', 44, 58, 38, 90) + rvMarks(xy, ms) + rvT(160, 148, foot, { c: 'k-muted', s: 12.5, a: 'middle' }));
ROUTE.holdclear = (ms, ui) => holdRoute('The hold on the checkride. The examiner watches you recognize the fix and start the entry, then make the reports.', [[222, 34], [262, 84]], ms, 'Recognize the fix, then report');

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
window.FDFig = Object.freeze({
  FIG: FIG, SKETCH: SKETCH, ROUTE: ROUTE,
  has: k => Object.prototype.hasOwnProperty.call(FIG, k),
  fig: (spec, l, ui, o) => FIG[spec.kind](spec, l, ui, o),
  sketch: (name, ui) => Object.prototype.hasOwnProperty.call(SKETCH, name) ? SKETCH[name](ui) : null,
  route: (name, ms, ui) => Object.prototype.hasOwnProperty.call(ROUTE, name) ? ROUTE[name](ms, ui) : null,
  kinds: () => ({fig: Object.keys(FIG).sort(), sketch: Object.keys(SKETCH).sort(), route: Object.keys(ROUTE).sort()})
});
})();
