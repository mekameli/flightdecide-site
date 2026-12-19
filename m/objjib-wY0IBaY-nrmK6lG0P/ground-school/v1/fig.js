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
/* ---- src/school/fig/agl_msl.js ---- */
{
/* FIG.agl_msl: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.agl_msl = () => {
  const Y = m => 306 - (m - 2000) * .0225, yg = Y(5000), yb = Y(8000);
  let b = T(64, 24, 'MSL', 'am z14 w8 k-muted') + T(296, 24, 'AGL', 'am z14 w8 k-muted');
  b += R(64, yg, 232, 318 - yg, 'k-ground') + T(180, yg + 26, 'Ground, 5,000 ft MSL', 'am z14 k-muted');
  b += L(64, Y(14000), 64, 306, 's-muted', 1.4) + L(296, Y(14000), 296, yg, 's-muted', 1.4);
  for (let m = 2000; m <= 14000; m += 2000) b += L(59, Y(m), 64, Y(m), 's-muted', 1.2) + T(56, Y(m) + 5, m.toLocaleString('en-US'), 'ae z14 k-muted');
  for (let a = 0; a <= 9000; a += 3000) b += L(296, Y(5000 + a), 301, Y(5000 + a), 's-muted', 1.2) + T(304, Y(5000 + a) + 5, a.toLocaleString('en-US'), 'z14 k-muted');
  for (const x of [100, 136, 172, 208, 244]) b += cloudAt(x, yb - 4.2, .42, 'k-cloud');
  b += L(64, yb, 296, yb, 's-ink', 1.4, ' stroke-dasharray="5 4"');
  b += R(70, 116, 176, 28, 'k-card s-line', 7, ' stroke-width="1.2"') + T(158, 135, 'PIREP: base 080, MSL', 'am z14 w7') + L(110, 144, 110, yb - 2, 's-muted', 1.2);
  b += R(130, 186, 162, 28, 'k-card s-line', 7, ' stroke-width="1.2"') + T(211, 205, 'METAR: BKN030, AGL', 'am z14 w7') + L(250, 186, 250, yb + 2, 's-muted', 1.2);
  b += L(64, Y(13000), 296, Y(13000), 's-red', 1.6, ' stroke-dasharray="5 4"') + T(70, Y(13000) - 8, 'PIREP as AGL: 13,000 MSL', 'z14 w7 k-red halo');
  b += L(64, Y(3000), 296, Y(3000), 's-red', 1.6, ' stroke-dasharray="5 4"') + T(70, Y(3000) + 17, 'METAR as MSL: 3,000 MSL', 'z14 w7 k-red');
  return { vb: [360, 318], body: b, alt: 'Two altitude scales side by side, feet MSL on the left and feet AGL on the right, with the ground at 5,000 feet MSL. A cloud base at 8,000 feet MSL is 3,000 feet AGL. The PIREP gives it as 080, in MSL. The METAR gives it as BKN030, in AGL. Read the PIREP as AGL and you would expect the base at 13,000 feet MSL. Read the METAR as MSL and the cloud would sit at 3,000 feet MSL, under the ground.' };
};
}
/* ---- src/school/fig/as_clouds.js ---- */
{
/* FIG.as_clouds: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.as_clouds = f => {
  f = f || {};
  let b = cloudAt(78, 30.1) + cloudAt(78, 197.6) + cloudAt(302, 94.4);
  b += sprite('c172s-side', 64, 86, 104);
  b += dim(78, 74, 78, 40.1, 'green', 2) + T(88, 63, f.lb || '500 ft below', 'z15 w7 k-green halo');
  b += dim(78, 103.6, 78, 175.6, 'green', 2) + T(88, f.lay || 145, f.la || '1,000 ft above', 'z15 w7 k-green halo');
  b += dim(116, 88.4, 260, 88.4, 'green', 2) + T(188, 80, '2,000 ft', 'am z15 w7 k-green halo') + T(188, 106, 'sideways', 'am z14 k-muted');
  b += R(236, 140, 108, 62, 'k-card s-line', 10, ' stroke-width="1.2"') + T(290, 170, '3 SM', 'am z22 w8 k-green') + T(290, 190, 'visibility', 'am z14 k-muted');
  return { vb: [360, 228], body: b, alt: 'Cloud clearance for Class C, D and E below 10,000 feet MSL: 500 feet below clouds, 1,000 feet above them and 2,000 feet from them sideways, with 3 statute miles of visibility.' };
};
}
/* ---- src/school/fig/as_entry.js ---- */
{
/* FIG.as_entry: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
const SW = (cls, dash) => `<svg class="sw" viewBox="0 0 72 16" aria-hidden="true"><path class="${cls}" stroke-width="3"${dash ? ' stroke-dasharray="6 4"' : ''} d="M3 14 A50 50 0 0 1 69 14"/></svg>`;
const SWV = () => `<svg class="sw" viewBox="0 0 72 16" aria-hidden="true">${[.85, .5, .22].map((o, i) => `<path class="s-smag" stroke-width="2.4" opacity="${o}" d="M3 ${f1(11 + i * 2.3)} A60 60 0 0 1 69 ${f1(11 + i * 2.3)}"/>`).join('')}</svg>`;
FIG.as_entry = f => ({ html: `<div class="entry">${f.cards.map(c => `<div class="ecard">${c.sw === 'vignette' ? SWV() : SW(c.sw === 'mag' ? 's-smag' : 's-sblue', c.sw === 'blue-dash')}<div class="cls">${esc(c.cls)}</div><span class="rule">${esc(c.rule)}</span><p>${esc(c.p)}</p><ul>${c.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` });
}
/* ---- src/school/fig/as_hook.js ---- */
{
/* FIG.as_hook: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.as_hook = f => {
  const solved = !!f.solved;
  let b = R(0, 0, 360, 270, 'k-land', 10);
  b += P('M0 222 C40 208 70 236 112 228 C150 221 168 248 214 243 C246 239 268 254 288 270 L10 270 Q0 270 0 260 Z', 'k-water');
  b += Ci(288, 140, 90, 'k-smlo s-smag', ' stroke-width="2.6"') + Ci(288, 140, 45, 'k-smlo s-smag', ' stroke-width="2.6"');
  b += T(288, 69, '48', 'am z16 w8 k-smag') + L(276, 74, 300, 74, 's-smag', 2) + T(288, 90, '20', 'am z16 w8 k-smag');
  b += T(288, 110, '48', 'am z14 w8 k-smag') + L(277, 114, 299, 114, 's-smag', 1.8) + T(288, 129, 'SFC', 'am z14 w8 k-smag');
  b += L(275, 155, 301, 142, 's-sblue', 3.4, ' stroke-linecap="round"') + L(282, 137, 294, 160, 's-sblue', 3.4, ' stroke-linecap="round"');
  b += T(288, 178, 'Airport 800 ft', 'am z14 w7 halo hl');
  b += L(184, 140, 272, 140, 's-ink', 1.6, ' stroke-dasharray="5 5" opacity=".7"');
  b += R(8, 8, 160, 52, 'k-card s-line', 8, ' stroke-width="1.2"') + T(18, 30, '3,500 ft MSL', 'z16 w8') + T(18, 50, '12 NM out, inbound', 'z14 k-muted');
  b += L(104, 60, 118, 76, 's-muted', 1.4);
  b += sprite('c172s-top', 128, 140, 104, 90);
  b += L(305, 258, 350, 258, 's-ink', 2) + L(305, 253, 305, 263, 's-ink', 2) + L(350, 253, 350, 263, 's-ink', 2) + T(327.5, 250, '5 NM', 'am z14 w7 halo hl');
  if (solved) {
    b += P('M210.1 95 A90 90 0 0 0 210.1 185', 's-green', ' stroke-width="5" stroke-linecap="round"');
    b += dim(180, 158, 198.8, 158, 'green', 2) + T(189.4, 178, '2 NM', 'am z15 w8 k-green halo hl');
    b += T(352, 34, 'Shelf starts here', 'ae z14 w8 k-green halo hl') + L(262, 40, 213, 92, 's-green', 1.6);
  }
  return { vb: [360, 270], body: b, alt: solved
    ? 'The same map, solved. The outer magenta ring is 2 nautical miles ahead of the airplane, and the Class C shelf there runs from 2,000 to 4,800 feet MSL.'
    : 'Sectional-style map. Your airplane is 12 nautical miles west of a Class C airport, just outside the outer magenta ring, at 3,500 feet MSL.' };
};
}
/* ---- src/school/fig/as_profile.js ---- */
{
/* FIG.as_profile: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.as_profile = f => {
  f = f || {};
  const [b1, b2] = f.bs || [138, 168];
  let b = R(92, 14, 262, 34, 'k-classa') + R(92, 48, 262, 140, 'k-smlo') + R(92, 188, 262, 28, 'k-classg');
  b += P(`M100.9 104 H198.2 V${b1} H182.3 V${b2} H164.6 V216 H134.5 V${b2} H116.8 V${b1} H100.9 Z`, 'k-sblo s-sblue', ' stroke-width="2.2"');
  b += P('M217.7 148 H281.4 V188 H263.7 V216 H235.4 V188 H217.7 Z', 'k-smmd s-smag', ' stroke-width="2.2"');
  b += P('M304.4 168 H331 V216 H304.4 Z', 'k-sblo s-sblue', ' stroke-width="2" stroke-dasharray="5 3"');
  b += L(92, 216, 354, 216, 's-ink', 2);
  for (const y of [14, 48, 104, 148, 168, 188]) b += L(87, y, 92, y, 's-muted', 1.4);
  b += T(223, 37, 'A', 'am z18 w8') + T(149.5, f.bly || 127, 'B', 'am z18 w8 k-sblue') + T(249.5, 174, 'C', 'am z18 w8 k-smag') + T(317.7, 198, 'D', 'am z18 w8 k-sblue') + T(254.8, 100, 'E', 'am z18 w8 k-smag') + T(200, 208, 'G', 'am z18 w8');
  [['FL 600', 19], ['18,000 MSL', 53], ['10,000 MSL', 109], ['4,000 AGL', 153], ['2,500 AGL', 173], ['1,200 AGL', 193], ['Surface', 221]].forEach(([t, y]) => { b += T(84, y, t, 'ae z14 k-muted'); });
  b += T(354, 244, 'Not to scale', 'ae z14 k-muted');
  return { vb: [360, 252], body: b, alt: 'Side view of the airspace classes, not to scale. Class A from 18,000 feet MSL. Class B shaped like an upside-down wedding cake up to 10,000 feet MSL. Class C with a surface core and a shelf, up to 4,000 feet above its airport. Class D up to 2,500 feet above its airport. Class E fills the controlled airspace in between, and Class G lies underneath it, usually up to 700 or 1,200 feet above ground.' };
};
}
/* ---- src/school/fig/as_radio.js ---- */
{
/* FIG.as_radio: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.as_radio = (f, l) => ({ html: `<div class="radio">${l.trap.radio.map(r => r.verdict
  ? `<div class="verdict ${r.verdict === 'ok' ? 'ok' : 'no'}">${ic(r.verdict === 'ok' ? 'ok' : 'no')}<span>${esc(r.t)}</span></div>`
  : `<div class="bub ${r.who === 'you' ? 'you' : 'atc'}"><span class="who">${esc(r.label)}</span>${esc(r.t)}</div>`).join('')}</div>${l.trap.src ? `<p class="rsrc">${esc(l.trap.src)}</p>` : ''}` });
}
/* ---- src/school/fig/as_symbols.js ---- */
{
/* FIG.as_symbols: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.as_symbols = () => {
  const arc = (y, r) => { const f = r / 60, cy = y + 12 + 45.6; return `M${f1(57 - 39 * f)} ${f1(cy - 45.6 * f)} A${r} ${r} 0 0 1 ${f1(57 + 39 * f)} ${f1(cy - 45.6 * f)}`; };
  let b = R(0, 0, 360, 244, 'k-land', 10);
  for (const [y, cls, w, dash, t, d] of [[30, 's-sblue', 3.2, '', 'Class B', 'solid blue'], [76, 's-smag', 3.2, '', 'Class C', 'solid magenta'], [122, 's-sblue', 2.6, '7 5', 'Class D', 'dashed blue'], [168, 's-smag', 2.6, '7 5', 'Class E to the surface', 'dashed magenta']]) {
    b += P(arc(y, 60), cls, ` stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}`);
    b += T(114, y + 2, t, 'z15 w7') + T(114, y + 19, d, 'z14 k-muted');
  }
  const vy = 214;
  [.8, .55, .36, .2, .09].forEach((o, i) => { b += P(arc(vy, 60 - i * 2.5), 's-smag', ` stroke-width="2.6" opacity="${o}"`); });
  b += T(114, vy + 2, 'Class E from 700 ft AGL', 'z15 w7') + T(114, vy + 19, 'sharp edge outside, fades inward', 'z14 k-muted');
  return { vb: [360, 244], body: b, alt: 'Sectional chart airspace symbols: a solid blue line for Class B, solid magenta for Class C, dashed blue for Class D, dashed magenta for Class E to the surface, and a magenta band with a sharp outer edge that fades inward where Class E starts at 700 feet above ground.' };
};
}
/* ---- src/school/fig/course_heading.js ---- */
{
/* FIG.course_heading: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.course_heading = () => ({ vb: [360, 240], body: legFig(true, true), alt: 'Plan view, north up. With the wind from 045 degrees at 40 knots, the airplane points to a heading of 076 degrees, 14 degrees left of the course, so it tracks along the 090 degree line. Those 14 degrees are the wind correction.' });
}
/* ---- src/school/fig/da_air.js ---- */
{
/* FIG.da_air: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.da_air = () => {
  const r = rng(7311);
  let b = T(94, 22, 'Standard sea level', 'am z14 w7 k-blue') + T(266, 22, 'Hot, high field', 'am z14 w7 k-amber');
  b += R(24, 34, 140, 140, 's-blue', 8, ' stroke-width="1.6"') + R(196, 34, 140, 140, 's-amber', 8, ' stroke-width="1.6"');
  const grid = bx => { const pts = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) pts.push([bx + 10 + i * 13.3 + (r() - .5) * 7, 44 + j * 13.3 + (r() - .5) * 7]); return pts; };
  grid(24).forEach(([x, y]) => { b += Ci(x, y, 2.8, 'k-blue'); });
  const right = grid(196);
  while (right.length > 79) right.splice(Math.floor(r() * right.length), 1);
  right.forEach(([x, y]) => { b += Ci(x, y, 2.8, 'k-amber'); });
  [['Power', 198], ['Thrust', 222], ['Lift', 246]].forEach(([t, c]) => {
    b += T(24, c + 5, t, 'z14 k-muted') + R(80, c - 6, 84, 12, 'k-mutedlo', 6) + R(80, c - 6, 84, 12, 'k-blue', 6);
    b += T(196, c + 5, t, 'z14 k-muted') + R(252, c - 6, 84, 12, 'k-mutedlo', 6) + R(252, c - 6, 66.4, 12, 'k-amber', 6);
  });
  return { vb: [360, 262], body: b, alt: 'Two samples of air the same size. At standard sea level the box is packed with molecules. At a hot, high field it holds fewer, about four fifths as many, and the bars for power, thrust and lift are shorter.' };
};
}
/* ---- src/school/fig/da_chart.js ---- */
{
/* FIG.da_chart: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
/* Density altitude from pressure altitude (ft) and outside air temperature (°F), standard atmosphere. */
const daOf = (pa, f) => { const p = Math.pow(1 - 6.8756e-6 * pa, 5.2559), t = ((f - 32) * 5 / 9 + 273.15) / 288.15; return 145442.16 * (1 - Math.pow(p / t, 0.234969)); };
FIG.da_chart = () => {
  const X = f => 52 + f * 2.2545, Y = d => 262 - d * .018167;
  let b = '';
  for (let d = 0; d <= 12000; d += 2000) b += L(X(0), Y(d), X(110), Y(d), 's-line', 1) + T(47, Y(d) + 5, d.toLocaleString('en-US'), 'ae z14 k-muted');
  for (let f = 0; f <= 100; f += 20) b += L(X(f), Y(0), X(f), Y(12000), 's-line', 1) + T(X(f), 280, String(f), 'am z14 k-muted');
  b += L(X(110), Y(0), X(110), Y(12000), 's-line', 1);
  b += T(4, 16, 'Density altitude, ft', 'z14 k-muted') + T(352, 16, 'Pressure altitude, ft', 'ae z14 k-muted');
  for (let pa = 0; pa <= 8000; pa += 1000) {
    const pts = [];
    for (let f = 0; f <= 110; f++) { const d = daOf(pa, f); if (d >= 0 && d <= 12000) pts.push([X(f), Y(d)]); }
    if (pts.length < 2) continue;
    b += `<polyline points="${pts.map(p => `${f1(p[0])},${f1(p[1])}`).join(' ')}" class="s-muted" stroke-width="1.3"/>`;
    const e = pts[pts.length - 1], lab = pa.toLocaleString('en-US');
    b += e[0] >= X(110) - .5 ? T(305, e[1] + 5, lab, 'z14 k-muted') : T(e[0], e[1] - 7, lab, 'am z14 k-muted');
  }
  const pts = [];
  for (let f = 0; f <= 110; f++) { const d = daOf(5718, f); if (d >= 0 && d <= 12000) pts.push([X(f), Y(d)]); }
  b += `<polyline points="${pts.map(p => `${f1(p[0])},${f1(p[1])}`).join(' ')}" class="s-amber" stroke-width="2" stroke-dasharray="6 4"/>`;
  const x7 = X(70), y7 = Y(daOf(5718, 70));
  b += L(x7, Y(0), x7, y7, 's-amber', 2.6) + arrow(x7, y7, X(0) + 1, y7, 'amber', 2.6) + Ci(x7, y7, 5.5, 'k-amber');
  b += T(x7 + 6, 252, '70 °F', 'z14 w7 k-amber halo') + T(x7 + 8, y7 - 8, '5,718 ft', 'z14 w8 k-amber halo') + T(X(0) + 6, y7 - 10, 'about 7,700 ft', 'z15 w8 k-amber halo');
  b += T(176, 300, 'Outside air temperature, °F', 'am z14 k-muted');
  b += T(4, 318, 'Step 1: pressure altitude', 'z14 w7 k-muted');
  b += R(4, 326, 146, 38, 'k-card s-line', 8, ' stroke-width="1.2"') + T(77, 350, '30.10 → −165 ft', 'am z14 w7');
  b += R(156, 326, 200, 38, 'k-card s-line', 8, ' stroke-width="1.2"') + T(256, 350, '5,883 − 165 = 5,718 ft', 'am z14 w7');
  b += T(4, 388, 'Simplified, for teaching. Use your POH.', 'z14 k-muted');
  return { vb: [360, 398], body: b, alt: 'Simplified density altitude chart. Outside air temperature in °F across the bottom, density altitude up the side, and a line for each 1,000 feet of pressure altitude. Step 1: 30.10 in the altimeter means minus 165 feet, so 5,883 minus 165 gives a pressure altitude of 5,718 feet. Step 2 goes up from 70 °F to the 5,718 foot line and across to about 7,700 feet density altitude.' };
};
}
/* ---- src/school/fig/da_hook.js ---- */
{
/* FIG.da_hook: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.da_hook = f => {
  const solved = !!f.solved, base = 250, k = .02673, yf = base - 5048 * k, yt = base - 7855 * k;
  let b = L(16, base, 344, base, 's-ink', 2) + T(344, base - 6, 'Sea level', 'ae z14 k-muted');
  b += T(16, 22, 'Performs like', 'z14 k-muted');
  b += R(40, yf, 80, base - yf, 'k-bluelo s-blue', 0, ' stroke-width="2"') + T(80, yf + 26, '5,048 ft', 'am z16 w8 k-blue');
  b += L(24, yf, 286, yf, 's-muted', 1.4, ' stroke-dasharray="4 4"');
  if (solved) {
    b += R(190, yt, 80, base - yt, 'k-amberlo s-amber', 0, ' stroke-width="2"') + T(230, yt + 26, '7,855 ft', 'am z16 w8 k-amber');
    b += dim(280, yf, 280, yt, 'amber', 2) + T(287, (yf + yt) / 2 + 5, '2,807 ft', 'z14 w8 k-amber');
  } else {
    b += R(190, 34, 80, base - 34, 's-muted', 0, ' stroke-width="1.6" stroke-dasharray="5 4"') + T(230, 160, '?', 'am z40 w8 k-amber');
  }
  b += T(80, 274, '5 °C', 'am z18 w8 k-blue') + T(80, 293, 'Standard day', 'am z14 k-muted');
  b += T(230, 274, '30 °C', 'am z18 w8 k-amber') + T(230, 293, 'Hot afternoon', 'am z14 k-muted');
  return { vb: [360, 300], body: b, alt: solved
    ? 'Solved: on the 30 °C afternoon the airport at 5,048 feet performs like 7,855 feet, 2,807 feet higher than on a standard 5 °C day.'
    : 'Two columns for one airport at 5,048 feet. On a standard 5 °C day it performs like 5,048 feet. For the 30 °C afternoon, the height is a question mark.' };
};
}
/* ---- src/school/fig/metar.js ---- */
{
/* FIG.metar: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
const MKIND = { 'Type': 'muted', 'Station': 'muted', 'Day and time, UTC': 'muted', 'Remarks': 'muted', 'Wind': 'cyan', 'Visibility': 'blue', 'Weather': 'violet', 'Clouds': 'slate', 'Temp / dew point': 'amber', 'Altimeter': 'pink' };
FIG.metar = f => {
  const hl = new Set(f.highlight || []), dm = new Set(f.dim || []);
  const items = f.groups.map(([t, lab], i) => ({ t, lab: f.labels ? lab : '', col: f.labels ? (MKIND[lab] || 'muted') : '', hl: hl.has(i), dim: dm.has(i) }));
  const r = chipFlow(items, 8);
  let alt = 'The report, group by group: ' + f.groups.map(([t, lab]) => f.labels ? `${t} (${lab})` : t).join(', ') + '.';
  if (hl.size) alt += ' Picked out: ' + [...hl].map(i => f.groups[i][0]).join(', ') + '.';
  if (dm.size) alt += ' Greyed out: ' + [...dm].map(i => f.groups[i][0]).join(', ') + '.';
  return { vb: [360, r.h], body: r.body, alt };
};
}
/* ---- src/school/fig/pirep.js ---- */
{
/* FIG.pirep: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
const PMEAN = { 'UA': ['Routine report', 'muted'], '/OV': ['270° and 15 NM from MKC', 'cyan'], '/TM': ['1820 UTC', 'muted'], '/FL': ['9,500 ft MSL', 'blue'], '/TP': ['Cessna 172', 'muted'], '/SK': ['Broken, base 5,500, top 8,000 MSL', 'slate'], '/TB': ['Light turbulence', 'violet'] };
FIG.pirep = f => {
  const items = f.report.split(/ (?=\/)/).map(t => { const k = t.startsWith('/') ? t.slice(0, 3) : t.split(' ')[0], m = PMEAN[k] || ['', 'muted']; return { t, lab: m[0], col: m[1] }; });
  const r = chipFlow(items, 8);
  return { vb: [360, r.h], body: r.body, alt: 'The PIREP, group by group: ' + items.map(it => it.lab ? `${it.t} (${it.lab})` : it.t).join(', ') + '.' };
};
}
/* ---- src/school/fig/readouts.js ---- */
{
/* FIG.readouts: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.readouts = (f, l) => {
  const rows = l.trap.rows; let y = 8, b = '';
  rows.forEach(([lab, val], i) => {
    const last = i === rows.length - 1, ll = wrapT(lab, 180, 14), h = 46 + 17 * (ll.length - 1);
    b += R(6, y, 348, h, last ? 'k-amberlo s-amber' : 'k-card s-line', 12, ` stroke-width="${last ? 2.2 : 1.2}"`);
    ll.forEach((t, j) => { b += T(20, y + h / 2 + 5 + (j - (ll.length - 1) / 2) * 17, t, 'z14 k-muted'); });
    b += T(340, y + h / 2 + 5, val, `ae z15 w8${last ? ' k-amber' : ''}`);
    y += h + 10;
  });
  return { vb: [360, y - 2], body: b, alt: `${NUMW[rows.length] || rows.length} readouts. ` + rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
};
}
/* ---- src/school/fig/route_classb.js ---- */
{
/* ROUTE.classb: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.classb = (ms, ui) => rvSvg(166, 'Side view of a route at 2,000 feet MSL toward a Class B airport. Mark 1 is just inside the 30 NM Mode C veil, mark 2 is under a shelf whose floor is 5,000 feet MSL, and mark 3 is under the 3,000 foot shelf, just before the surface area. The surface area reaches down to the ground, so there the airplane enters Class B.',
    '<rect class="k-smlo" x="51" y="31" width="280" height="125"/><path class="k-none s-smag" stroke-width="1.4" d="M51 31V156"/>'
    + '<path class="k-sblo s-sblue" stroke-width="2" d="M93.5 31H330V156H221V118.5H136V93.5H93.5Z"/>'
    + rvGround(156) + '<circle class="k-ink" cx="306" cy="156" r="3.5"/>'
    + rvLine('M8 131H300') + rvMarks([[62, 131], [115, 131], [184, 131]], ms) + sprite('c172s-side', 221, 131, 44, 0)
    + rvT(316, 25, '10,000 ft MSL', { s: 12.5, a: 'end' }) + rvT(262, 70, 'Class B', { c: 'k-sblue', b: 1, s: 14, a: 'middle' })
    + rvT(114.75, 88, '5,000', { s: 12.5, a: 'middle' }) + rvT(178.5, 113, '3,000', { s: 12.5, a: 'middle' }) + rvT(270, 151, 'Surface', { s: 12.5, a: 'middle' })
    + rvT(26, 60, 'Mode C', { c: 'k-smag', b: 1, s: 12.5, a: 'middle' }) + rvT(26, 76, 'veil', { c: 'k-smag', b: 1, s: 12.5, a: 'middle' }) + rvT(26, 92, '30 NM', { c: 'k-smag', b: 1, s: 12.5, a: 'middle' }));
}
/* ---- src/school/fig/route_classc.js ---- */
{
/* ROUTE.classc: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html (the approved app version). */
ROUTE.classc = (ms, ui) => rvSvg(172, 'Chart-style map. Your route runs east toward a Class C airport. Mark 1 is early on the route, mark 2 is near a cloud, and mark 3 is just before the outer ring, where the airplane crosses into the Class C.',
    '<rect class="k-land" x="0" y="0" width="320" height="172" rx="10"/>'
    + '<circle class="k-smlo s-smag" cx="276" cy="86" r="60" stroke-width="2.4"/><circle class="k-smlo s-smag" cx="276" cy="86" r="30" stroke-width="2.4"/>'
    + rvApt(276, 86) + rvLine('M14 86H250') + rvCloud(126, 52, .6)
    + rvMarks([[56, 86], [126, 86], [184, 86]], ms) + sprite('c172s-top', 216, 86, 32, 90)
    + rvT(14, 72, ui.flight_fig_route, { s: 12.5 }) + rvT(276, 166, 'Class C', { c: 'k-smag', b: 1, a: 'middle' }));
}
/* ---- src/school/fig/route_classd.js ---- */
{
/* ROUTE.classd: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.classd = (ms, ui) => rvSvg(164, "Chart-style map. Your route runs east toward a Class D airport inside a dashed blue circle. Mark 1 is your first radio call, mark 2 is your readback of the tower's reply, and mark 3 is just before the circle, where the airplane crosses into Class D.",
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<circle class="k-sblo s-sblue" cx="250" cy="80" r="56" stroke-width="2.4" stroke-dasharray="7 5"/>' + rvApt(250, 80)
    + rvLine('M14 80H240') + rvMarks([[56, 80], [110, 80], [164, 80]], ms) + sprite('c172s-top', 194, 80, 30, 90)
    + rvT(14, 66, ui.flight_fig_route, { s: 12.5 }) + rvT(250, 154, 'Class D', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- src/school/fig/route_classeg.js ---- */
{
/* ROUTE.classeg: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.classeg = (ms, ui) => rvSvg(146, 'Side view of a route at 1,000 feet above ground. On the left the Class E floor is 1,200 feet, so the route is in Class G at mark 1. Past the step the floor is 700 feet, and the airplane is in Class E. Mark 2 is under a cloud about 500 feet above the route.',
    '<path class="k-smlo" d="M0 0H320V85H170V50H0Z"/><path class="k-classg" d="M0 50H170V85H320V134H0Z"/>'
    + '<path class="k-none s-smag" stroke-width="1.6" d="M0 50H170V85H320"/>' + rvGround(134)
    + rvCloud(236, 23, .6) + rvLine('M8 64H312') + rvMarks([[126, 64], [236, 64]], ms) + sprite('c172s-side', 172, 64, 44, 0)
    + rvT(60, 28, 'Class E', { c: 'k-smag', b: 1, s: 14, a: 'middle' }) + rvT(316, 46, 'Class E', { c: 'k-smag', b: 1, s: 14, a: 'end' })
    + rvT(60, 104, 'Class G', { b: 1, s: 14, a: 'middle' }) + rvT(250, 122, 'Class G', { b: 1, s: 14, a: 'middle' })
    + rvT(8, 44, '1,200 ft AGL', { s: 12.5 }) + rvT(316, 100, '700 ft AGL', { s: 12.5, a: 'end' }));
}
/* ---- src/school/fig/route_cloudbase.js ---- */
{
/* ROUTE.cloudbase: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.cloudbase = (ms, ui) => rvSvg(146, 'Side view of a cruise at 4,500 feet MSL under cloud bases at 5,200 feet, a 700 foot gap at mark 1. At mark 2 the route starts down to 3,500 feet, before the bases lower to 4,800 feet.',
    '<path class="k-cloud s-line" stroke-width="1" d="M0 0H320V68H200L160 52H0Z"/>'
    + rvT(8, 44, 'Bases 5,200 ft', { c: 'k-cloudink', b: 1, s: 12.5 }) + rvT(316, 60, 'Bases 4,800 ft', { c: 'k-cloudink', b: 1, s: 12.5, a: 'end' })
    + rvLine('M8 80H112L184 120H312') + rvDimV(56, 52, 80, 's-acc') + rvT(62, 70, '700 ft', { c: 'k-acc', b: 1, s: 12.5 })
    + rvMarks([[30, 80], [112, 80]], ms) + sprite('c172s-side', 240, 120, 44, 0)
    + rvT(8, 106, '4,500 ft', { s: 12.5 }) + rvT(316, 138, '3,500 ft', { s: 12.5, a: 'end' }));
}
/* ---- src/school/fig/route_ground.js ---- */
{
/* ROUTE.ground: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.ground = (ms, ui) => rvSvg(150, "The airspace Task on the checkride. Special VFR, element K4, is on the knowledge test and the oral. The flight column lists the Task's three skill elements: VFR weather, airspace and radio, and SUA, TFR and SFRA. None of them is special VFR.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.E.K4', { c: 'k-on', m: 1, s: 12.5, a: 'middle' }) + rvT(x, 82, 'Special VFR', { s: 12.5, a: 'middle' })).join('')
    + [['S1', 'VFR weather'], ['S2', 'Airspace, radio'], ['S3', 'SUA, TFR, SFRA']].map(([c, t], i) => `<text class="k-ink" x="186" y="${54 + 22 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 122, 'None of them is', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'special VFR', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- src/school/fig/route_sfra.js ---- */
{
/* ROUTE.sfra: the checkride flight's figure ("What the examiner watches"), from docs/ground-school/proto/template.html. */
ROUTE.sfra = (ms, ui) => rvSvg(166, 'Chart-style map. A restricted area north of the route is planned around on the ground. The route crosses into a special flight rules area, drawn as a line with square blocks, and mark 1 is inside it.',
    '<rect class="k-land" x="0" y="0" width="320" height="166" rx="10"/>'
    + rvHatch(24, 12, 112, 58, 'blue') + rvT(80, 38, 'R-1234', { c: 'k-sblue', b: 1, a: 'middle' }) + rvT(80, 56, 'planned around', { s: 12.5, a: 'middle' })
    + '<rect class="k-none s-sblue" x="172" y="20" width="136" height="136" stroke-width="2.4"/><rect class="k-none s-sblue" x="175" y="23" width="130" height="130" stroke-width="6" stroke-dasharray="7 12"/>'
    + rvT(240, 70, 'SFRA', { c: 'k-sblue', b: 1, s: 14, a: 'middle' }) + rvT(240, 88, 'part 93 rules', { s: 12.5, a: 'middle' })
    + rvLine('M8 118H312') + rvMarks([[222, 118]], ms) + sprite('c172s-top', 172, 118, 30, 90) + rvT(8, 108, ui.flight_fig_route, { s: 12.5 }));
}
/* ---- src/school/fig/rv_test.js ---- */
{
/* FIG.rv_test: "From the test to the oral" (figure R2 of "Where this is tested"): a code missed on the knowledge test
   comes back on the checkride oral. From review_block.js (the approved app). spec: {kind: "rv_test", codes: [ACS codes]}.
   Up to three codes are listed in the first box; with more, the first two and how many more, so no text leaves it. */
FIG.rv_test = f => {
  const codes = (f && f.codes) || [], cs = codes.map(c => String(c).replace(/^PA\./, '')), c0 = cs[0] || '';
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
/* ---- src/school/fig/sketch_classb.js ---- */
{
/* SKETCH.classb: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.classb = ui => rvSvg(198, 'Side view of one example Class B, shaped like an upside-down wedding cake up to 10,000 feet MSL, with shelf floors at 3,000 and 5,000 feet MSL. The Mode C veil reaches 30 NM from the airport, from the surface to 10,000 feet MSL.',
    '<rect class="k-smlo s-smag" x="10" y="40" width="300" height="100" stroke-width="1.4"/>'
    + '<path class="k-sblo s-sblue" stroke-width="2" d="M50 40H270V90H235V110H200V140H120V110H85V90H50Z"/>'
    + rvGround(140) + '<circle class="k-ink" cx="160" cy="140" r="3.5"/>'
    + rvT(160, 32, '10,000 ft MSL', { s: 12.5, a: 'middle' }) + rvT(160, 70, 'Class B', { c: 'k-sblue', b: 1, s: 14, a: 'middle' })
    + rvT(217.5, 126, '3,000', { s: 12.5, a: 'middle' }) + rvT(252.5, 106, '5,000', { s: 12.5, a: 'middle' })
    + rvT(36, 112, 'Mode C', { c: 'k-smag', b: 1, s: 12.5, a: 'middle' }) + rvT(36, 127, 'veil', { c: 'k-smag', b: 1, s: 12.5, a: 'middle' })
    + rvDimH(160, 310, 156) + rvT(235, 173, '30 NM', { a: 'middle' })
    + rvT(4, 193, 'Floors in ft MSL', { c: 'k-muted', s: 12.5 }) + rvT(316, 193, 'One example', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- src/school/fig/sketch_classc.js ---- */
{
/* SKETCH.classc: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html (the approved app version). */
SKETCH.classc = ui => rvSvg(214, 'Side view of a typical Class C. A core 5 NM around the airport from the surface to 4,000 feet above it, and a shelf out to 10 NM from 1,200 feet to 4,000 feet above the airport. Heights are stretched.',
    '<path class="k-smmd s-smag" stroke-width="2" d="M8 24H248V94H188V124H68V94H8Z"/>'
    + '<path class="k-none s-smag" stroke-width="1" stroke-dasharray="3 3" opacity=".7" d="M68 24V94M188 24V94"/>'
    + rvGround(124, 250) + '<circle class="k-ink" cx="128" cy="124" r="3.5"/>'
    + rvT(128, 78, 'Core', { c: 'k-smag', b: 1, a: 'middle' }) + rvT(38, 64, 'Shelf', { c: 'k-smag', b: 1, a: 'middle' }) + rvT(218, 64, 'Shelf', { c: 'k-smag', b: 1, a: 'middle' })
    + rvT(254, 28.5, '4,000 ft', { s: 12.5 }) + rvT(254, 98.5, '1,200 ft', { s: 12.5 }) + rvT(254, 128.5, 'Surface', { s: 12.5 })
    + rvDimH(128, 188, 146) + rvT(158, 163, '5 NM', { a: 'middle' }) + rvDimH(128, 248, 178) + rvT(188, 195, '10 NM', { a: 'middle' })
    + rvT(4, 210, ui.oral_fig_note, { c: 'k-muted', s: 12.5 }));
}
/* ---- src/school/fig/sketch_classd.js ---- */
{
/* SKETCH.classd: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.classd = ui => rvSvg(178, 'Side view of a Class D around an airport at 800 feet MSL. It reaches 2,500 feet above the field, to 3,300 feet MSL, and the chart shows 33 inside blue corner brackets.',
    '<rect class="k-sblo" x="40" y="65" width="120" height="85"/>'
    + '<path class="k-none s-sblue" stroke-width="2" stroke-dasharray="7 5" d="M40 150V65H160V150"/>'
    + rvGround(150) + '<circle class="k-ink" cx="100" cy="150" r="3.5"/>'
    + rvT(100, 112, 'Class D', { c: 'k-sblue', b: 1, s: 14, a: 'middle' }) + rvT(100, 56, 'Top 3,300 MSL', { b: 1, a: 'middle' })
    + rvDimV(176, 65, 150) + rvT(188, 104, '2,500 ft', { b: 1 }) + rvT(188, 120, 'above the field')
    + rvT(100, 168, 'Field 800 MSL', { s: 12.5, a: 'middle' })
    + '<rect class="k-land s-line" x="230" y="6" width="84" height="58" rx="8" stroke-width="1"/>'
    + '<path class="k-none s-sblue" stroke-width="2" d="M254 21V14H261M283 14H290V21M290 33V40H283M261 40H254V33"/>'
    + rvT(272, 33, '33', { c: 'k-sblue', b: 1, s: 15, a: 'middle' }) + rvT(272, 56, 'On the chart', { s: 12.5, a: 'middle' }));
}
/* ---- src/school/fig/sketch_classeg.js ---- */
{
/* SKETCH.classeg: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.classeg = ui => rvSvg(180, "A magenta band on the chart, and below it a side view. Outside the band's sharp edge Class E starts at 1,200 feet above ground. Inside the band it starts at 700 feet. Class G lies under Class E.",
    '<rect class="k-land" x="0" y="0" width="320" height="40" rx="8"/>'
    + [.8, .55, .35, .2, .09].map((o, i) => `<rect class="k-smag" x="${150 + 5 * i}" y="6" width="5" height="28" opacity="${o}"/>`).join('')
    + rvT(8, 25, 'On the chart', { s: 12.5 }) + rvT(316, 25, 'Magenta band', { c: 'k-smag', b: 1, a: 'end' })
    + '<path class="k-smlo" d="M0 50H320V123H150V90H0Z"/><path class="k-classg" d="M0 90H150V123H320V170H0Z"/>'
    + '<path class="k-none s-smag" stroke-width="1.6" d="M0 90H150V123H320"/><path class="k-none s-muted" stroke-width="1.2" stroke-dasharray="3 3" d="M150 40V90"/>'
    + rvGround(170)
    + rvT(75, 68, 'Class E', { c: 'k-smag', b: 1, s: 14, a: 'middle' }) + rvT(235, 100, 'Class E', { c: 'k-smag', b: 1, s: 14, a: 'middle' })
    + rvT(75, 140, 'Class G', { b: 1, s: 14, a: 'middle' }) + rvT(235, 154, 'Class G', { b: 1, s: 14, a: 'middle' })
    + rvT(8, 85, '1,200 ft AGL', { s: 12.5 }) + rvT(316, 118, '700 ft AGL', { s: 12.5, a: 'end' }));
}
/* ---- src/school/fig/sketch_clouds.js ---- */
{
/* SKETCH.clouds: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.clouds = ui => rvSvg(236, 'Cloud clearance in Class E. At or above 10,000 feet MSL: 5 SM visibility, 1,000 feet above and below clouds, and 1 SM sideways. Below 10,000 feet MSL: 3 SM, 1,000 feet above, 500 feet below and 2,000 feet sideways. Heights are stretched.',
    rvT(4, 18, 'At or above 10,000 ft MSL', { b: 1, s: 12.5 })
    + '<rect class="k-none s-acc" x="2.5" y="26" width="315" height="84.6" stroke-width="1.4" stroke-dasharray="5 4"/>' + rvCloud(161.6, 71.4, .52)
    + rvDimV(160, 26, 60) + rvT(166, 47, '1,000 ft', { s: 12.5 }) + rvDimV(160, 76.6, 110.6) + rvT(166, 97, '1,000 ft', { s: 12.5 })
    + rvDimH(2.5, 139.8, 68) + rvT(71, 86, '1 SM', { s: 12.5, a: 'middle' }) + rvDimH(180.3, 317.5, 68) + rvT(249, 86, '1 SM', { s: 12.5, a: 'middle' })
    + rvT(10, 44, '5 SM', { c: 'k-acc', b: 1, s: 14 }) + rvT(10, 58, 'visibility', { s: 12.5 })
    + '<path class="k-none s-muted" stroke-width="1.2" d="M0 128H320"/>'
    + rvT(4, 150, 'Below 10,000 ft MSL', { b: 1, s: 12.5 })
    + '<rect class="k-none s-acc" x="87.8" y="158" width="144.5" height="67.6" stroke-width="1.4" stroke-dasharray="5 4"/>' + rvCloud(161.6, 203.4, .52)
    + rvDimV(160, 158, 192) + rvT(166, 179, '1,000 ft', { s: 12.5 }) + rvDimV(160, 208.6, 225.6) + rvT(166, 222, '500 ft', { s: 12.5 })
    + rvDimH(87.8, 139.8, 200) + rvT(113.8, 196, '2,000 ft', { s: 12.5, a: 'middle' }) + rvDimH(180.3, 232.3, 200) + rvT(206.3, 196, '2,000 ft', { s: 12.5, a: 'middle' })
    + rvT(8, 184, '3 SM', { c: 'k-acc', b: 1, s: 14 }) + rvT(8, 198, 'visibility', { s: 12.5 })
    + rvT(316, 184, 'Heights', { c: 'k-muted', s: 12.5, a: 'end' }) + rvT(316, 198, 'stretched', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- src/school/fig/sketch_sua.js ---- */
{
/* SKETCH.sua: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.sua = ui => rvSvg(210, "A chart-style example: a restricted area, R-1234, outlined in blue with hatching, and a MOA, LAKE MOA, in magenta. A table lists each one's times of use and controlling agency.",
    '<rect class="k-land" x="0" y="0" width="320" height="124" rx="10"/>'
    + rvHatch(16, 18, 124, 88, 'blue') + rvT(78, 67, 'R-1234', { c: 'k-sblue', b: 1, a: 'middle' })
    + rvHatch(156, 14, 148, 96, 'mag') + rvT(230, 67, 'LAKE MOA', { c: 'k-smag', b: 1, a: 'middle' })
    + '<rect class="k-card s-line" x="8" y="132" width="304" height="72" rx="8" stroke-width="1"/>'
    + rvT(16, 151, 'Area', { c: 'k-muted', s: 12.5, b: 1 }) + rvT(100, 151, 'Times', { c: 'k-muted', s: 12.5, b: 1 }) + rvT(200, 151, 'Agency', { c: 'k-muted', s: 12.5, b: 1 })
    + '<path class="k-none s-line" stroke-width="1" d="M16 158H304"/>'
    + rvT(16, 175, 'R-1234', { c: 'k-sblue', b: 1, s: 12.5 }) + rvT(100, 175, '0800-1800 M-F', { s: 12.5 }) + rvT(200, 175, 'Lakeside Center', { s: 12.5 })
    + rvT(16, 195, 'LAKE MOA', { c: 'k-smag', b: 1, s: 12.5 }) + rvT(100, 195, '0700-2200 M-F', { s: 12.5 }) + rvT(200, 195, 'Lakeside Center', { s: 12.5 }));
}
/* ---- src/school/fig/sketch_svfr.js ---- */
{
/* SKETCH.svfr: the oral's figure ("Be ready to sketch"), from docs/ground-school/proto/template.html. */
SKETCH.svfr = ui => rvSvg(190, 'Side view of a Class D surface area under an 800 foot ceiling. Basic VFR needs a 1,000 foot ceiling, so it is out. An airplane flies below the clouds under special VFR, clear of clouds with 1 SM.',
    '<rect class="k-cloud" x="0" y="24" width="320" height="52"/>' + rvCloud(60, 30, .9, 'k-cloud') + rvCloud(170, 26, .9, 'k-cloud') + rvCloud(275, 30, .9, 'k-cloud')
    + '<path class="k-none s-muted" stroke-width="1.2" d="M0 76H320"/>'
    + '<path class="k-none s-cloudink" stroke-width="1.4" stroke-dasharray="5 4" d="M20 56H300"/>' + rvT(160, 50, 'Basic VFR needs a 1,000 ft ceiling', { c: 'k-cloudink', s: 12.5, a: 'middle' })
    + rvT(26, 70, 'Ceiling 800 ft', { c: 'k-cloudink', b: 1 })
    + '<path class="k-none s-sblue" stroke-width="2" stroke-dasharray="7 5" d="M20 10V156M300 10V156"/>' + rvGround(156)
    + sprite('c172s-side', 110, 116, 44, 0) + rvT(144, 112, 'Special VFR', { c: 'k-acc', b: 1 }) + rvT(144, 128, 'clear of clouds, 1 SM', { s: 12.5 })
    + rvT(160, 176, 'Class D surface area', { c: 'k-sblue', b: 1, s: 12.5, a: 'middle' }));
}
/* ---- src/school/fig/sky.js ---- */
{
/* FIG.sky: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.sky = () => {
  const Y = a => 250 - a * .072;
  let b = L(52, Y(0), 52, Y(3000) - 4, 's-muted', 1.4) + T(8, 16, 'Height, ft AGL', 'z14 k-muted');
  for (let a = 0; a <= 3000; a += 500) b += L(47, Y(a), 52, Y(a), 's-muted', 1.2) + T(44, Y(a) + 5, a.toLocaleString('en-US'), 'ae z14 k-muted');
  b += R(52, Y(0), 196, 12, 'k-ground', 2);
  for (const [name, alt, slots, frac] of [['FEW', 800, [2, 6], 2 / 8], ['SCT', 1500, [0, 1, 4, 5], 4 / 8], ['BKN', 2800, [0, 1, 2, 3, 5, 6, 7], 7 / 8]]) {
    const y = Y(alt);
    for (const s of slots) b += cloudAt(74 + s * 23.4, y - 3.6, .36, 'k-cloud');
    b += pie(270, y - 4, 13, frac) + T(290, y - 6, name, 'z15 w8') + T(290, y + 11, alt.toLocaleString('en-US') + ' ft', 'z14 k-muted');
  }
  const yc = Y(2800);
  b += L(56, yc, 244, yc, 's-green', 2.4, ' stroke-dasharray="6 4"') + T(58, yc + 22, 'Ceiling', 'z15 w8 k-green halo');
  b += pie(70, 284, 11, 1) + T(88, 289, 'OVC: 8 eighths, overcast', 'z14 k-muted');
  return { vb: [360, 300], body: b, alt: 'Cloud layers above the airport, in feet above ground. A few clouds at 800 feet, two eighths of the sky. Scattered at 1,500 feet, four eighths. Broken at 2,800 feet, seven eighths, marked as the ceiling. Overcast is all eight eighths.' };
};
}
/* ---- src/school/fig/std_atmos.js ---- */
{
/* FIG.std_atmos: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.std_atmos = () => {
  const X = c => 64 + c * 7.886, Y = a => 240 - a * .034;
  let b = '';
  for (let c = 0; c <= 35; c += 5) b += L(X(c), Y(0), X(c), Y(6000), 's-line', 1) + T(X(c), 258, String(c), 'am z14 k-muted');
  for (let a = 0; a <= 6000; a += 1000) b += L(X(0), Y(a), X(35), Y(a), 's-line', 1) + T(58, Y(a) + 5, a.toLocaleString('en-US'), 'ae z14 k-muted');
  b += T(202, 282, 'Temperature, °C', 'am z14 k-muted') + T(8, 20, 'Altitude, ft', 'z14 k-muted');
  const std = [[15, 0], [13, 1000], [11, 2000], [9.1, 3000], [7.1, 4000], [5.1, 5000], [3.1, 6000]];
  b += `<polyline points="${std.map(([c, a]) => `${f1(X(c))},${f1(Y(a))}`).join(' ')}" class="s-blue" stroke-width="2.6" stroke-linejoin="round"/>`;
  b += T(156, 172, 'Standard temperature', 'z14 w7 k-blue halo');
  const ya = Y(5048), xa = X(5), xb = X(30);
  b += L(xa, ya, xa, Y(0), 's-blue', 1.4, ' stroke-dasharray="4 4"') + L(xb, ya, xb, Y(0), 's-amber', 1.4, ' stroke-dasharray="4 4"');
  b += arrow(xa + 9, ya, xb - 9, ya, 'amber', 2.2);
  b += Ci(xa, ya, 6.5, 'k-blue') + Ci(xb, ya, 6.5, 'k-amber');
  b += T(xa + 8, ya - 14, 'DA 5,048 ft', 'z14 w8 k-blue halo') + T(346, ya - 14, 'DA 7,855 ft', 'ae z14 w8 k-amber halo');
  b += T(202, ya + 24, 'warmer than standard', 'am z14 w7 k-amber halo');
  return { vb: [360, 292], body: b, alt: 'Temperature against altitude. The standard temperature line falls from 15 °C at sea level to about 5 °C at 5,048 feet. At 5,048 feet, a 5 °C day gives a density altitude of 5,048 feet, and a 30 °C day gives 7,855 feet.' };
};
}
/* ---- src/school/fig/takeoff.js ---- */
{
/* FIG.takeoff: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.takeoff = () => {
  const LEN = 110, H = SPRITE['c172s-side'].h * LEN / SPRITE['c172s-side'].w;
  const panel = (y0, title, col, xL, deg, rollLab, climbLab, lift) => {
    const yr = y0 + 76, a = deg * Math.PI / 180, y2 = yr - (344 - xL) * Math.tan(a);
    let b = T(16, y0 + 18, title, `z14 w7 k-${col}`);
    b += R(16, yr, 328, 10, 'k-ground', 3) + R(24, yr + 16, xL - 24, 6, `k-${col}`, 3) + T((24 + xL) / 2, yr + 40, rollLab, `am z14 w7 k-${col}`);
    b += L(xL, yr, 344, y2, `s-${col}`, 2, ' stroke-dasharray="6 5"') + T(344, y2 - 10, climbLab, `ae z14 w7 k-${col} halo`);
    const wx = xL + lift * Math.cos(a), wy = yr - lift * Math.sin(a), ox = .135 * LEN, oy = H / 2, th = -a;
    const cx = wx - (ox * Math.cos(th) - oy * Math.sin(th)), cy = wy - (ox * Math.sin(th) + oy * Math.cos(th));
    return b + sprite('c172s-side', +cx.toFixed(1), +cy.toFixed(1), LEN, -deg);
  };
  let b = panel(8, 'Cool day at sea level', 'blue', 120, 13, 'Shorter roll', 'Steeper climb', 24);
  b += panel(140, 'Hot day at a high field', 'amber', 206, 6, 'Longer roll', 'Flatter climb', 0);
  b += T(344, 284, 'Not to scale', 'ae z14 k-muted');
  return { vb: [360, 292], body: b, alt: 'Two takeoffs by the same airplane at the same weight. On a cool day at sea level the takeoff roll is shorter and the climb steeper. On a hot day at a high field the roll is longer and the climb flatter. Not to scale.' };
};
}
/* ---- src/school/fig/tdp.js ---- */
{
/* FIG.tdp: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.tdp = () => {
  const X = c => 24 + 20.8 * c;
  let b = L(24, 96, 336, 96, 's-ink', 2);
  for (let c = 0; c <= 15; c++) b += L(X(c), 96, X(c), c % 5 ? 102 : 106, 's-muted', 1.2);
  for (const c of [0, 5, 10, 15]) b += T(X(c), 124, c + ' °C', 'am z14 k-muted');
  b += T(X(11), 40, 'Temperature 11 °C', 'am z15 w8 k-amber') + L(X(11), 46, X(11), 88, 's-amber', 1.4) + Ci(X(11), 96, 7, 'k-amber');
  b += T(X(8), 68, 'Dew point 8 °C', 'am z15 w8 k-amber') + L(X(8), 74, X(8), 88, 's-amber', 1.4) + Ci(X(8), 96, 6, 'k-bg s-amber', ' stroke-width="2.6"');
  b += dim(X(8), 140, X(11), 140, 'amber', 2) + T((X(8) + X(11)) / 2, 160, '3 °C apart', 'am z14 w7 k-amber');
  b += R(24, 172, 70, 30, 'k-pinklo s-pink', 7, ' stroke-width="1.4"') + T(59, 192, 'A2986', 'am mono z15 w7') + arrow(102, 187, 134, 187, 'ink', 2, 8) + T(142, 192, '29.86 inHg', 'z16 w8 k-pink');
  return { vb: [360, 212], body: b, alt: 'Temperature and dew point on a Celsius scale: temperature 11 °C, dew point 8 °C, 3 degrees apart. The altimeter group A2986 means 29.86 inches of mercury.' };
};
}
/* ---- src/school/fig/time_fuel.js ---- */
{
/* FIG.time_fuel: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.time_fuel = () => {
  const X = m => 20 + m * 320 / 180;
  let b = T(20, 22, 'No wind: 220 NM at 120 knots', 'z14 k-muted') + R(20, 30, X(110) - 20, 20, 'k-mutedlo s-muted', 6, ' stroke-width="1.2"') + T(X(110) + 8, 45, '1:50', 'z15 w8');
  b += T(20, 76, 'This wind: 220 NM at 88 knots', 'z14 w7 k-cyan') + R(20, 84, X(150) - 20, 20, 'k-cyanlo s-cyan', 6, ' stroke-width="1.2"') + T(X(150) + 8, 99, '2:30', 'z15 w8 k-cyan');
  b += L(20, 122, 340, 122, 's-line', 1.4);
  for (let m = 0; m <= 180; m += 30) b += L(X(m), 118, X(m), 126, 's-muted', 1.2) + T(X(m), 143, `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, 'am z14 k-muted');
  b += T(20, 176, 'Fuel', 'z14 w7 k-muted') + T(340, 176, '24 gal', 'ae z15 w8');
  b += R(20, 186, X(150) - 20, 20, 'k-slatelo s-slate', 6, ' stroke-width="1.2"') + R(X(150), 186, X(180) - X(150), 20, 'k-amberlo s-amber', 6, ' stroke-width="1.4" stroke-dasharray="4 3"');
  b += T(140, 226, '20 gal, trip', 'am z14') + T(352, 226, '+ 4 gal, day reserve', 'ae z14 k-amber');
  return { vb: [360, 236], body: b, alt: 'Time and fuel for a 220 nautical mile leg. With no wind, at 120 knots, it takes 1 hour 50 minutes. With this wind, at a groundspeed of 88 knots, it takes 2 hours 30 minutes. Fuel: 20 gallons for the trip plus a 4 gallon day reserve makes 24 gallons.' };
};
}
/* ---- src/school/fig/true_mag.js ---- */
{
/* FIG.true_mag: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.true_mag = (f, l) => {
  const cols = l.trap.cols; let b = '', hmax = 0;
  cols.forEach(([h, items], ci) => {
    const x = 8 + ci * 176, mag = ci === 1;
    b += T(x + 2, 22, h, `z15 w8${mag ? ' k-violet' : ''}`);
    let y = 34;
    for (const it of items) {
      const lines = wrapT(it, 144, 14), ht = 16 + 18 * lines.length;
      b += R(x, y, 168, ht, mag ? 'k-violetlo s-violet' : 'k-card s-ink', 10, ' stroke-width="1.3"');
      lines.forEach((ln, j) => { b += T(x + 12, y + 21 + j * 18, ln, 'z14 w6'); });
      y += ht + 8;
    }
    hmax = Math.max(hmax, y);
  });
  return { vb: [360, hmax], body: b, alt: 'Two lists. ' + cols.map(([h, items]) => `${h}: ${items.join(', ')}`).join('. ') + '.' };
};
}
/* ---- src/school/fig/tvmdc.js ---- */
{
/* FIG.tvmdc: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.tvmdc = () => {
  const rows = [['TC 090°', 'true course', 0], ['TH 076°', 'true heading', 1], ['MH 060°', 'magnetic heading', 1], ['CH 057°', 'compass heading', 1]];
  const steps = [['wind correction 14° L', 'amber', 'k-amber'], ['variation 16° E (east is least)', 'muted', ''], ['deviation card: for 060 steer 057', 'muted', '']];
  let b = '';
  rows.forEach(([t, s, g], i) => {
    const y = 8 + 74 * i;
    b += R(20, y, 260, 40, g ? 'k-greenlo s-green' : 'k-card s-ink', 10, ' stroke-width="1.6"') + T(36, y + 27, t, `z18 w8${g ? ' k-green' : ''}`) + T(268, y + 26, s, 'ae z14 k-muted');
    if (i < steps.length) { const [lab, col, tc] = steps[i]; b += arrow(44, y + 44, 44, y + 70, col, 2, 8) + T(58, y + 62, lab, `z14 w7${tc ? ' ' + tc : ''}`); }
  });
  return { vb: [360, 278], body: b, alt: 'From the chart to the compass, for one leg. True course 090. Correct for the wind, 14 degrees left: true heading 076. Correct for variation, 16 degrees east, and east is least: magnetic heading 060. Correct for deviation from the compass card, for 060 steer 057: compass heading 057.' };
};
}
/* ---- src/school/fig/wca_hook.js ---- */
{
/* FIG.wca_hook: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.wca_hook = f => ({ vb: [360, 240], body: legFig(!!f.solved, false), alt: f.solved
  ? 'Solved: the airplane points 14 degrees left of the line, heading 076 degrees, and its track over the ground stays on the 090 degree course.'
  : 'Plan view, north up. A course line runs east, 090 degrees, between two points. The wind blows from 045 degrees at 40 knots. The airplane sits at the start with its nose on the line, and the heading to fly is the question.' });
}
/* ---- src/school/fig/wind.js ---- */
{
/* FIG.wind: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.wind = () => {
  const cx = 110, cy = 112, pt = (deg, r) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
  let b = Ci(cx, cy, 76, 'k-card s-line', ' stroke-width="1.4"');
  for (let d = 0; d < 360; d += 30) { const c = d % 90 === 0, [x1, y1] = pt(d, c ? 62 : 68), [x2, y2] = pt(d, 76); b += L(x1, y1, x2, y2, c ? 's-ink' : 's-muted', c ? 2 : 1.4); }
  [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, d]) => { const [x, y] = pt(d, 92); b += T(x, y + 6, t, 'am z16 w8 k-muted'); });
  const [ax, ay] = pt(290, 98), [bx, by] = pt(290, 14);
  b += arrow(ax, ay, bx, by, 'cyan', 3, 12) + T(8, 60, '290° true', 'z15 w7 k-cyan halo');
  const V = m => 206 - 16 * m;
  b += T(290, 30, 'Visibility', 'am z14 k-muted') + R(282, V(10), 16, 160, 'k-mutedlo s-line', 8, ' stroke-width="1.2"') + R(282, V(6), 16, V(0) - V(6), 'k-blue', 8);
  for (let m = 0; m <= 10; m += 2) b += L(298, V(m), 303, V(m), 's-muted', 1.2) + T(307, V(m) + 5, m === 10 ? '10 SM' : String(m), 'z14 k-muted');
  b += T(276, V(6) + 5, '6 SM', 'ae z15 w8 k-blue');
  const G = k => 24 + 10.4 * k;
  b += T(24, 240, 'Wind 14 knots, gusting to 22', 'z14 k-muted') + R(24, 264, 312, 12, 'k-mutedlo', 6) + R(G(14), 264, G(22) - G(14), 12, 'k-cyan', 6);
  b += T(G(14), 258, '14', 'am z14 w8 k-cyan') + T(G(22), 258, '22', 'am z14 w8 k-cyan');
  for (const k of [0, 10, 20, 30]) b += L(G(k), 278, G(k), 283, 's-muted', 1.2) + T(G(k), 296, k === 30 ? '30 kt' : String(k), 'am z14 k-muted');
  return { vb: [360, 300], body: b, alt: 'Wind and visibility from the report. On a compass, the wind arrow comes from 290 degrees true, west-northwest, toward the center. The wind is 14 knots, gusting to 22. Visibility is 6 statute miles on a scale from 0 to 10.' };
};
}
/* ---- src/school/fig/wind_triangle.js ---- */
{
/* FIG.wind_triangle: from docs/ground-school/exp/experience_template.html (the approved lesson page). One kind per file. */
FIG.wind_triangle = () => {
  let b = arrow(100, 70, 352, 70, 'ink', 2.2) + L(26.5, 143.5, 96.5, 143.5, 's-muted', 1.4, ' stroke-dasharray="4 4"');
  b += arrow(100, 70, 26.5, 143.5, 'cyan', 2.6) + arrow(26.5, 143.5, 329.7, 70, 'green', 2.6);
  b += P('M72.5 143.5 A46 46 0 0 0 71.2 132.7', 's-amber', ' stroke-width="2.2"');
  b += T(100, 58, 'E', 'am z14 w7 k-muted') + T(329.7, 94, 'P', 'am z14 w7 k-muted') + T(352, 58, 'TC 090°', 'ae z14 w7') + T(214.9, 58, 'GS 88', 'am z14 w8');
  b += T(88, 100, 'W 045°/40', 'z14 w8 k-cyan halo');
  b += T(182.3, 124.2, 'TAS 120 · TH 076°', 'am z14 w8 k-green halo', ' transform="rotate(-13.63 182.3 124.2)"');
  b += T(80, 166, 'WCA 14° L', 'z14 w8 k-amber') + T(352, 188, 'Drawn to scale', 'ae z14 k-muted');
  return { vb: [360, 196], body: b, alt: 'The wind triangle, drawn to scale. The true course, 090 degrees, runs east from point E. The wind, from 045 degrees at 40 knots, runs from E to W. The true airspeed, 120 knots, runs from W to point P on the course line, at a true heading of 076 degrees. E to P is the groundspeed, 88 knots, and the angle at W is the wind correction angle, 14 degrees left.' };
};
}
/* ---- content/school/_fig/ab_shelf.js ---- */
{
/* FIG.ab_shelf: one example Class B from the side, with its shelves stepping down toward the airport (lesson
   airspace-overview-class-a-and-b). Modes: 'ask' (the airplane at 4,000 ft MSL under the 5,000 ft shelf, heading in),
   'solved' (the same, with where it would enter and the way under), 'shape' (the cake alone), 'plan' (the way under). */
FIG.ab_shelf = f => {
  f = f || {};
  const mode = f.mode || 'ask', plane = mode !== 'shape';
  const Y = a => 210 - a * .018;
  let b = R(0, 210, 360, 30, 'k-land');
  b += P(`M100 ${Y(10000)} H360 V210 H262 V${Y(3000)} H182 V${Y(5000)} H100 Z`, 'k-sblo s-sblue', ' stroke-width="2.2"');
  b += L(60, 210, 360, 210, 's-ink', 2);
  for (const [a, t] of [[10000, '10,000'], [5000, '5,000'], [3000, '3,000'], [0, 'Surface']]) {
    b += L(60, Y(a), 66, Y(a), 's-muted', 1.4) + T(56, Y(a) + 5, t, 'ae z14 k-muted');
  }
  b += T(44, 20, 'ft MSL', 'am z14 k-muted');
  b += T(312, 80, 'Class B', 'am z18 w8 k-sblue');
  b += T(141, Y(5000) - 7, 'Floor 5,000', 'am z14 w7 k-sblue');
  b += T(222, Y(3000) + 17, 'Floor 3,000', 'am z14 w7 k-sblue');
  b += Ci(318, 210, 4, 'k-ink') + T(318, 230, 'Airport', 'am z14 k-muted');
  if (mode === 'shape') b += T(312, 190, 'Surface area', 'am z14 w7 k-sblue');
  if (plane) {
    b += sprite('c172s-side', 120, Y(4000), 40, 0) + T(120, Y(4000) + 24, '4,000 ft', 'am z14 w8 halo hl');
    if (mode === 'ask') b += L(144, Y(4000), 256, Y(4000), 's-ink', 1.6, ' stroke-dasharray="5 5" opacity=".7"');
    if (mode === 'solved') {
      b += L(144, Y(4000), 180, Y(4000), 's-ink', 1.6, ' stroke-dasharray="5 5" opacity=".7"');
      b += L(182, Y(5000), 182, Y(3000), 's-red', 4, ' stroke-linecap="round"') + T(189, Y(4000) + 5, 'Class B starts here', 'z14 w8 k-red halo hl');
    }
    if (mode === 'solved' || mode === 'plan') {
      b += P(`M144 ${Y(4000)} L170 ${Y(1500)} H256`, 'k-none s-green', ' stroke-width="2.4" stroke-dasharray="6 4"');
      b += T(206, Y(1500) + 16, 'Below the floor', 'am z14 w7 k-green halo');
    }
  }
  b += T(354, 256, 'Not to scale', 'ae z14 k-muted');
  const alts = {
    ask: 'Side view of one example Class B, not to scale. It reaches from the surface to 10,000 feet MSL around the airport. Moving out from the airport, the shelf floors step up to 3,000 and then 5,000 feet MSL. An airplane at 4,000 feet MSL flies under the 5,000 foot shelf, toward the 3,000 foot shelf.',
    solved: 'The same side view, solved. At 4,000 feet MSL the airplane would enter Class B where the floor steps down to 3,000 feet. A green path descends well below 3,000 feet before that point and stays under the shelf.',
    shape: 'Side view of one example Class B, not to scale. A surface area around the airport reaches from the ground to 10,000 feet MSL. Shelves around it start at 3,000 and then 5,000 feet MSL, like an upside-down wedding cake.',
    plan: 'Side view of one example Class B, not to scale. An airplane at 4,000 feet MSL descends well below 3,000 feet MSL before the lower shelf, and stays under the shelf floors on its way in.'
  };
  return { vb: [360, 262], body: b, alt: alts[mode] || alts.ask };
};
}
/* ---- content/school/_fig/ab_veil.js ---- */
{
/* FIG.ab_veil: one example Class B from above, inside its 30 NM Mode C veil (lesson airspace-overview-class-a-and-b). */
FIG.ab_veil = () => {
  const cx = 180, cy = 130;
  let b = R(0, 0, 360, 262, 'k-land', 10);
  b += Ci(cx, cy, 116, 'k-none s-smag', ' stroke-width="2.6"');
  b += Ci(cx, cy, 80, 'k-sblo s-sblue', ' stroke-width="2.2"') + Ci(cx, cy, 55, 'k-sblo s-sblue', ' stroke-width="2.2"') + Ci(cx, cy, 30, 'k-sblo s-sblue', ' stroke-width="2.2"');
  b += Ci(cx, cy, 4, 'k-ink');
  b += T(cx, 34, 'Mode C veil', 'am z15 w8 k-smag halo hl');
  b += T(cx, 70, 'Class B', 'am z16 w8 k-sblue halo hl');
  b += T(cx, cy - 10, 'SFC', 'am z14 w8 k-sblue halo hl');
  b += T(cx + 42, cy + 5, '3,000', 'am z14 w7 k-sblue halo hl') + T(cx - 67, cy + 5, '5,000', 'am z14 w7 k-sblue halo hl');
  b += L(cx, cy, cx + 82, cy + 83, 's-smag', 1.6, ' stroke-dasharray="5 4"') + T(cx + 76, cy + 62, '30 NM', 'z14 w8 k-smag halo hl');
  b += T(8, 254, 'Floors in ft MSL', 'z14 k-muted') + T(352, 254, 'Not to scale', 'ae z14 k-muted');
  return { vb: [360, 262], body: b, alt: 'Top view of one example Class B, not to scale. Three blue rings around the airport: the surface area in the middle, then shelves with floors at 3,000 and 5,000 feet MSL. A solid magenta ring 30 nautical miles from the airport marks the Mode C veil around it all.' };
};
}
/* ---- content/school/_fig/af_air.js ---- */
{
/* FIG.af_air: air masses and fronts (lesson air-masses-and-fronts). Colours: amber warm air, light blue cold air, the
   chart symbols in the chart's own red, blue and purple, the rest ink. Fronts are drawn from the side, not to scale.
   Modes: 'ask' (you fly toward a warm front under cirrus at 15,000 feet: what do the clouds do?), 'solved' (they lower
   and thicken into a 6,000 foot ceiling, then low cloud and rain), 'masses' (polar or tropical by temperature,
   continental or maritime by moisture: the five air masses, and maritime arctic that seldom forms), 'modify' (over
   warmer ground the air turns unstable with cumulus and showers, over colder ground stable with stratus and fog),
   'warm' (a warm front sliding up a gentle slope over the cold air, layered cloud and rain ahead of it), 'cold' (a cold
   front plowing under the warm air on a steep slope, a narrow band of storms), 'chart' (the four front symbols and
   their colours). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   the slow warm front against the fast cold front). */
FIG.af_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  /* The scene shared by 'ask' and 'solved': cold air under a warm front's gentle slope, the airplane flying toward the
     front on the right. */
  const fy = x => 204 - (330 - x) * 0.4161;
  const scene = () => {
    let s = P(`M0 ${f1(fy(0))} L330 204 L0 204 Z`, 'k-sblo');
    s += R(0, 204, 360, 32, 'k-land') + L(0, 204, 360, 204, 's-ink', 1.6);
    s += L(0, fy(0), 330, 204, 's-ink', 2);
    s += P('M20 40 q22 -9 48 -4 M60 50 q22 -9 48 -4 M104 38 q22 -9 48 -4', 'k-none s-line', ' fill="none" stroke-width="1.6"');
    s += T(16, 22, 'Cirrus, 15,000 ft', 'z14 w7');
    s += T(352, 40, 'Warm air', 'ae z15 w8 k-amber');
    s += T(16, 196, 'Cold air', 'z15 w8 k-sblue');
    s += sprite('c172s-side', 92, 162, 56);
    s += arrow(128, 162, 168, 162, 'muted', 2, 8, '4 4');
    return s;
  };

  if (mode === 'ask') {
    b += scene();
    b += T(250, 150, '?', 'am z30 w8 k-amber');
    b += T(180, 228, 'Flying toward a warm front', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'A cross-section of a warm front. Cold air lies under the gentle slope of the front, with warm air above it. An airplane flies under scattered cirrus at 15,000 feet toward the front. A question mark asks what the clouds do ahead.' };
  }

  if (mode === 'solved') {
    b += scene();
    b += P(`M40 76 L330 118 L330 204 L40 ${f1(fy(40))} Z`, 'k-cloud s-line', ' stroke-width="1.2"');
    for (const x of [252, 270, 288, 306, 324]) b += L(x, fy(x) + 4, x - 6, 202, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    b += T(206, 126, 'Ceiling 6,000 ft', 'am z14 w7');
    b += T(352, 96, 'Low cloud, rain', 'ae z14 w7');
    b += T(180, 228, 'Lower and thicker toward the front', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'The same warm front. Toward the front the cloud deepens from cirrus at 15,000 feet into layers with a 6,000 foot ceiling, then low cloud and rain near the front itself.' };
  }

  if (mode === 'masses') {
    b += T(164, 22, 'Continental', 'am z14 w8') + T(164, 40, 'dry', 'am z14 k-muted');
    b += T(292, 22, 'Maritime', 'am z14 w8') + T(292, 40, 'moist', 'am z14 k-muted');
    const rows = [['Arctic', 'very cold'], ['Polar', 'cool to cold'], ['Tropical', 'warm to hot']];
    rows.forEach(([n, sub], i) => {
      const y = 52 + i * 52;
      b += T(12, y + 20, n, 'z14 w8') + T(12, y + 38, sub, 'z14 k-muted');
    });
    const cell = (x, y, code, txt, cls, dash) => R(x, y, 120, 46, cls, 8, ' stroke-width="1.4"' + (dash ? ' stroke-dasharray="5 4"' : ''))
      + T(x + 60, y + 20, code, 'am z15 w8 mono' + (dash ? ' k-muted' : '')) + T(x + 60, y + 38, txt, 'am z14' + (dash ? ' k-muted' : ''));
    b += cell(104, 52, 'cA', 'Cold, dry', 'k-sblo s-sblue') + cell(232, 52, 'mA', 'Seldom forms', 'k-card s-muted', 1);
    b += cell(104, 104, 'cP', 'Cold, dry', 'k-sblo s-sblue') + cell(232, 104, 'mP', 'Cool, moist', 'k-sblo s-sblue');
    b += cell(104, 156, 'cT', 'Hot, dry', 'k-amberlo s-amber') + cell(232, 156, 'mT', 'Warm, moist', 'k-amberlo s-amber');
    b += T(180, 224, 'Named for where the air formed', 'am z14 w7');
    return { vb: [360, 232], body: b, alt: 'A grid of air masses. Rows give the temperature: arctic, polar and tropical. Columns give the moisture: continental is dry and maritime is moist. Continental arctic and continental polar are cold and dry, maritime polar is cool and moist, continental tropical is hot and dry, and maritime tropical is warm and moist. Maritime arctic seldom forms.' };
  }

  if (mode === 'modify') {
    b += R(4, 4, 172, 224, 'k-card s-line', 10, ' stroke-width="1.2"') + R(184, 4, 172, 224, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(90, 26, 'Over warmer ground', 'am z14 w8');
    b += R(12, 150, 156, 16, 'k-amberlo s-amber', 3, ' stroke-width="1.4"');
    b += arrow(30, 146, 30, 104, 'amber', 2.2, 9) + arrow(150, 146, 150, 104, 'amber', 2.2, 9);
    b += cloudAt(90, 76, 1.15);
    for (const x of [76, 90, 104]) b += L(x, 92, x - 4, 140, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    b += T(90, 190, 'Unstable', 'am z15 w8 k-amber') + T(90, 212, 'Cumulus, showers', 'am z14');
    b += T(270, 26, 'Over colder ground', 'am z14 w8');
    b += R(192, 150, 156, 16, 'k-sblo s-sblue', 3, ' stroke-width="1.4"');
    b += R(200, 84, 140, 18, 'k-cloud s-line', 9, ' stroke-width="1.2"');
    b += L(200, 124, 340, 124, 's-muted', 1.6, ' stroke-dasharray="6 5"') + L(206, 136, 334, 136, 's-muted', 1.6, ' stroke-dasharray="6 5"');
    b += T(270, 190, 'Stable', 'am z15 w8 k-sblue') + T(270, 212, 'Stratus, fog', 'am z14');
    return { vb: [360, 232], body: b, alt: 'Two panels. Over warmer ground the air is heated from below and rises, so it turns unstable with cumulus clouds and showers. Over colder ground nothing rises, so the air turns stable with low stratus and fog.' };
  }

  if (mode === 'warm') {
    const sy = x => 200 - (x - 60) * 0.411;
    b += P('M60 200 L352 80 L352 200 Z', 'k-sblo');
    b += R(0, 200, 360, 32, 'k-land') + L(0, 200, 360, 200, 's-ink', 1.6);
    b += P(`M80 ${f1(sy(80))} L352 80 L352 72 L80 150 Z`, 'k-cloud s-line', ' stroke-width="1.2"');
    b += L(60, 200, 352, 80, 's-ink', 2);
    for (const x of [92, 110, 128, 146]) b += L(x, sy(x) + 4, x - 4, 198, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    b += arrow(20, 110, 140, 62, 'amber', 2.4, 10);
    b += T(16, 40, 'Warm air', 'z15 w8 k-amber');
    b += T(340, 186, 'Cold air', 'ae z15 w8 k-sblue');
    b += T(250, 152, 'Gentle slope', 'am z14 w7');
    b += T(352, 56, 'Layered cloud, rain', 'ae z14 w7');
    b += T(16, 222, 'Moves 10 to 25 mph', 'z14 w7') + arrow(178, 217, 214, 217, 'ink', 2, 8);
    return { vb: [360, 232], body: b, alt: 'A cross-section of a warm front moving right. Warm air slides up a gentle slope over the cold air ahead of it. Layered cloud spreads far ahead of the front, with rain falling near it. A warm front moves 10 to 25 miles per hour.' };
  }

  if (mode === 'cold') {
    const nose = 'M0 64 C90 70 170 116 206 200';
    b += P(nose + ' L0 200 Z', 'k-sblo');
    b += R(0, 200, 360, 32, 'k-land') + L(0, 200, 360, 200, 's-ink', 1.6);
    b += P(nose, 'k-none s-ink', ' fill="none" stroke-width="2"');
    b += P('M196 36 L304 30 L286 46 L216 48 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    b += P('M224 152 C214 120 226 80 236 46 L262 46 C272 80 284 120 276 152 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    for (const x of [236, 250, 264]) b += L(x, 158, x - 4, 198, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    b += arrow(330, 188, 300, 100, 'amber', 2.4, 10);
    b += arrow(96, 172, 140, 172, 'sblue', 2.2, 9);
    b += T(16, 24, 'Narrow band of storms', 'z14 w7');
    b += T(352, 76, 'Warm air', 'ae z15 w8 k-amber');
    b += T(100, 124, 'Steep slope', 'am z14 w7');
    b += T(16, 178, 'Cold air', 'z15 w8 k-sblue');
    b += T(16, 222, 'Moves 25 to 30 mph', 'z14 w7') + arrow(178, 217, 214, 217, 'ink', 2, 8);
    return { vb: [360, 232], body: b, alt: 'A cross-section of a cold front moving right. Dense cold air plows under the warm air on a steep slope and forces it up fast. A tall storm cloud with rain stands in a narrow band just ahead of the front. A cold front moves 25 to 30 miles per hour.' };
  }

  if (mode === 'chart') {
    const fronts = [['Warm front', 'Red', 'red'], ['Cold front', 'Blue', 'blue'], ['Stationary front', 'Red and blue', 'red'], ['Occluded front', 'Purple', 'violet']];
    const semi = (x, y, up, cls) => P(`M${x - 9} ${y} A9 9 0 0 ${up ? 1 : 0} ${x + 9} ${y} Z`, cls);
    const tri = (x, y, cls) => P(`M${x - 9} ${y} L${x} ${y - 14} L${x + 9} ${y} Z`, cls);
    fronts.forEach(([name, col, c], i) => {
      const y0 = 12 + i * 50, yl = y0 + 22;
      if (i === 0) b += L(16, yl, 156, yl, 's-red', 3) + [30, 62, 94, 126].map(x => semi(x, yl, 1, 'k-red')).join('');
      if (i === 1) b += L(16, yl, 156, yl, 's-blue', 3) + [30, 62, 94, 126].map(x => tri(x, yl, 'k-blue')).join('');
      if (i === 2) {
        b += L(16, yl, 46, yl, 's-blue', 3) + L(46, yl, 78, yl, 's-red', 3) + L(78, yl, 110, yl, 's-blue', 3) + L(110, yl, 156, yl, 's-red', 3);
        b += tri(30, yl, 'k-blue') + semi(62, yl, 0, 'k-red') + tri(94, yl, 'k-blue') + semi(126, yl, 0, 'k-red');
      }
      if (i === 3) b += L(16, yl, 156, yl, 's-violet', 3) + tri(30, yl, 'k-violet') + semi(62, yl, 1, 'k-violet') + tri(94, yl, 'k-violet') + semi(126, yl, 1, 'k-violet');
      b += T(172, y0 + 20, name, 'z15 w8') + T(172, y0 + 40, col, 'z14 w7 k-' + c);
    });
    return { vb: [360, 214], body: b, alt: 'The four front symbols on a surface chart. A warm front is a red line with semicircles. A cold front is a blue line with triangles. A stationary front alternates blue triangles and red semicircles on opposite sides. An occluded front is a purple line with triangles and semicircles on the same side.' };
  }

  /* 'trap': the slow warm front against the fast cold front. */
  b += R(8, 8, 168, 208, 'k-card s-line', 10, ' stroke-width="1.2"') + R(184, 8, 168, 208, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'Warm front', 'am z15 w8 k-amber');
  b += P('M24 120 L164 80 L164 120 Z', 'k-sblo') + L(20, 120, 164, 120, 's-ink', 1.6) + L(24, 120, 164, 80, 's-ink', 1.8);
  b += R(70, 84, 94, 12, 'k-cloud s-line', 6, ' stroke-width="1"');
  b += T(92, 150, 'Slow, 10 to 25 mph', 'am z14') + T(92, 172, 'Low cloud and rain', 'am z14') + T(92, 194, 'Can last for days', 'am z14');
  b += T(268, 34, 'Cold front', 'am z15 w8 k-sblue');
  b += P('M196 72 C230 74 262 92 276 120 L196 120 Z', 'k-sblo') + L(196, 120, 344, 120, 's-ink', 1.6);
  b += P('M196 72 C230 74 262 92 276 120', 'k-none s-ink', ' fill="none" stroke-width="1.8"');
  b += cloudAt(306, 90, .8);
  b += T(268, 150, 'Fast, 25 to 30 mph', 'am z14') + T(268, 172, 'Storms in a band', 'am z14') + T(268, 194, 'Clears in hours', 'am z14');
  return { vb: [360, 224], body: b, alt: 'Two cards. A warm front moves slowly, 10 to 25 miles per hour, up a gentle slope, with low cloud and rain that can last for days. A cold front moves fast, 25 to 30 miles per hour, on a steep slope, with storms in a narrow band that clear in hours.' };
};
}
/* ---- content/school/_fig/al_air.js ---- */
{
/* FIG.al_air: airport lighting (lesson airport-lighting). Every light keeps its real colour in both themes (inline
   fills) and sits on a dark night panel, so its words carry their own light fills too.
   Modes: 'ask' (a night final with a two-bar VASI showing red over white, and a question), 'solved' (the same, answered:
   on the glide path), 'beacon' (the beacon colours by airport type, and a red-lit obstruction; heli: true gives the airport and heliport flash rates on two lines), 'slope' (the VASI, the
   PAPI, the tri-color and the pulsating indicator, each high, on path and low), 'runway' (top view: green threshold, red
   end, white edges with the yellow caution zone, the centerline lights, REIL, then the taxiway's blue edges, green
   centerline, red stop bar and flashing yellow guard lights), 'pcl' (pilot controlled lighting: 7, 5 or 3 clicks within
   5 seconds, 15 minutes on), 'rwsl' (runway status lights: red RELs at the hold line, red THLs ahead of an airplane in
   position while the runway is occupied). */
FIG.al_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const NIGHT = 'fill:#0B1220', PAVE = 'fill:#1E293B';
  const WH = '#F8FAFC', RD = '#EF4444', GN = '#22C55E', AM = '#F59E0B', YL = '#FACC15', BL = '#3B82F6', INK = '#E2E8F0', DIM = '#94A3B8';
  const night = (x, y, w, h) => R(x, y, w, h, 'k-none', 8, ` style="${NIGHT}"`);
  const tx = (x, y, t, cls, col, fs) => T(x, y, t, cls, ` style="fill:${col || INK}${fs ? `;font-size:${fs}px` : ''}"`);
  const lt = (x, y, col, r) => { r = r || 4; return Ci(x, y, r * 2, 'k-none', ` style="fill:${col}" opacity=".22"`) + Ci(x, y, r, 'k-none', ` style="fill:${col}"`); };
  const pulse = (x, y, col, r) => { r = r || 4; return lt(x, y, col, r) + Ci(x, y, r * 3.2, 'k-none', ` style="fill:none;stroke:${col}" stroke-width="1.2" stroke-dasharray="2 3"`); };
  const flash = (x, y, col, r) => {
    r = r || 3.4;
    let s = lt(x, y, col, r);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { s += L(x + dx * (r + 3), y + dy * (r + 3), x + dx * (r + 8), y + dy * (r + 8), 'k-none', 1.4, ` style="stroke:${col}"`); });
    return s;
  };

  if (mode === 'ask' || mode === 'solved') {
    b += night(0, 0, 360, 250);
    b += P('M120 205 L240 205 L192 100 L168 100 Z', 'k-none', ` style="${PAVE}"`);
    for (let i = 0; i < 8; i++) {
      const t = 1 - Math.pow(1 - i / 8, 1.4), r = 3.2 - 1.8 * t, y = 205 - 105 * t;
      b += lt(120 + 48 * t, y, WH, r) + lt(240 - 48 * t, y, WH, r);
    }
    for (let x = 116; x <= 244; x += 16) b += lt(x, 211, GN, 3);
    [112, 121, 130].forEach(x => { b += lt(x, 150, RD, 3); });
    [84, 96, 108].forEach(x => { b += lt(x, 186, WH, 4); });
    b += tx(76, 155, 'Far bar', 'ae z14 w7', DIM) + tx(74, 191, 'Near bar', 'ae z14 w7', DIM);
    if (mode === 'ask') {
      b += tx(180, 34, 'A two-bar VASI on a night final', 'am z15 w8');
      b += tx(180, 238, 'Red over white. Where are you?', 'am z15 w8');
      return { vb: [360, 250], body: b, alt: 'A night final approach. The runway edge lights run ahead in two white lines, with green threshold lights across the near end. A two-bar VASI sits on the left side of the runway: the far bar shows red and the near bar shows white. Where are you?' };
    }
    b += tx(180, 32, 'Red over white: on the glide path', 'am z15 w8', GN);
    b += tx(180, 56, 'All white: too high. All red: too low.', 'am z14 w7');
    b += tx(180, 238, 'Far bar red, near bar white', 'am z14 w7', DIM);
    return { vb: [360, 250], body: b, alt: 'The same night final, solved. The far VASI bar is red and the near bar is white, so you are on the glide path. Both bars white means you are too high, and both bars red means you are too low.' };
  }

  if (mode === 'beacon') {
    b += night(0, 0, 360, 240);
    b += tx(16, 30, 'Airport beacons', 'z15 w8');
    const rows = [[[WH, GN], 'Land airport'], [[WH, YL], 'Water airport'], [[GN, YL, WH], 'Heliport'], [[WH, WH, GN], 'Military airport']];
    rows.forEach(([cols, t], i) => {
      const y = 70 + i * 36;
      cols.forEach((c, j) => { b += lt(22 + j * 14, y - 5, c, 4.6); });
      b += tx(66, y, t, 'z14 w7');
    });
    if (f.heli) b += tx(16, 204, 'Airports: 24 to 30 a minute', 'z14 w7', DIM) + tx(16, 226, 'Heliports: 30 to 45 a minute', 'z14 w7', DIM);
    else b += tx(16, 214, '24 to 30 flashes a minute', 'z14 w7', DIM);
    b += L(240, 212, 360, 212, 'k-none', 1.4, ` style="stroke:${DIM}"`);
    b += L(282, 210, 297, 70, 'k-none', 2, ` style="stroke:${DIM}"`) + L(318, 210, 303, 70, 'k-none', 2, ` style="stroke:${DIM}"`);
    [100, 140, 180].forEach(y => {
      const dx = (210 - y) * 15 / 140;
      b += L(282 + dx, y, 318 - dx, y, 'k-none', 1.2, ` style="stroke:${DIM}"`);
    });
    b += lt(300, 64, RD, 5) + lt(291, 138, RD, 3.6) + lt(309, 138, RD, 3.6);
    b += tx(300, 40, 'Red at night', 'am z14 w7', RD);
    b += tx(300, 230, 'Obstruction', 'am z14 w8');
    return { vb: [360, 240], body: b, alt: 'Left: airport beacon colors. White and green marks a land airport, white and yellow a water airport, green, yellow and white a heliport. A military airport shows two quick white flashes between the green. Beacons for airports flash 24 to 30 times a minute' + (f.heli ? ', and beacons for heliports 30 to 45 times a minute' : '') + '. Right: a tall tower, an obstruction, lit with red lights at night.' };
  }

  if (mode === 'slope') {
    b += R(0, 0, 360, 304, 'k-none', 10, ' style="fill:#111827"');
    const panel = (x, y, title, draw, note) => {
      let s = night(x, y, 172, 144) + tx(x + 86, y + 24, title, 'am z14 w8');
      ['High', 'On path', 'Low'].forEach((h, i) => { s += tx(x + 29 + i * 57, y + 50, h, 'am w7', DIM, 13); });
      [0, 1, 2].forEach(i => { s += draw(x + 29 + i * 57, y + 92, i); });
      return s + tx(x + 86, y + 130, note, 'am w7', DIM, 12.5);
    };
    const vasi = [[WH, WH], [RD, WH], [RD, RD]];
    b += panel(4, 6, 'VASI', (cx, cy, i) => [-9, 0, 9].map(d => lt(cx + d, cy - 11, vasi[i][0], 3.2) + lt(cx + d, cy + 11, vasi[i][1], 3.2)).join(''), 'Far bar on top');
    const papi = [[WH, WH, WH, WH], [WH, WH, RD, RD], [RD, RD, RD, RD]];
    b += panel(184, 6, 'PAPI', (cx, cy, i) => papi[i].map((c, j) => lt(cx - 16.5 + j * 11, cy, c, 3.4)).join(''), 'Four lights in one row');
    const tri = [AM, GN, RD];
    b += panel(4, 156, 'Tri-color', (cx, cy, i) => lt(cx, cy, tri[i], 6), 'Watch for dark amber');
    b += panel(184, 156, 'Pulsating', (cx, cy, i) => i === 1 ? lt(cx, cy, WH, 5) : pulse(cx, cy, i ? RD : WH, 5), 'Pulsing: well off path');
    return { vb: [360, 304], body: b, alt: 'Four visual glide path systems, each shown high, on path and low. VASI: both bars white when high, the far bar red over the near bar white on path, both red when low. PAPI, four lights in a row: all white when high, two white and two red on path, all red when low. Tri-color: amber when high, green on path, red when low, with a dark amber possible going from green to red. Pulsating: a pulsing white light when high, a steady white on path, and a red that pulses when well below.' };
  }

  if (mode === 'runway') {
    b += night(0, 0, 360, 300);
    b += R(34, 56, 300, 56, 'k-none', 0, ` style="${PAVE}"`);
    b += R(150, 112, 36, 188, 'k-none', 0, ` style="${PAVE}"`);
    for (let y = 58; y <= 110; y += 8.6) { b += lt(30, y, GN, 2.8) + lt(338, y, RD, 2.8); }
    for (let x = 52; x <= 320; x += 22) { const c = x >= 254 ? YL : WH; b += lt(x, 56, c, 2.6) + lt(x, 112, c, 2.6); }
    for (let x = 50, i = 0; x <= 326; x += 12, i++) { b += lt(x, 84, x < 236 ? WH : x < 290 ? (i % 2 ? RD : WH) : RD, 1.8); }
    b += flash(16, 46, WH) + flash(16, 122, WH);
    for (let y = 186; y <= 290; y += 17) { b += lt(146, y, BL, 2.8) + lt(190, y, BL, 2.8); }
    for (let y = 172; y <= 292; y += 14) b += lt(168, y, GN, 2.2);
    for (let x = 153; x <= 183; x += 7.5) b += lt(x, 150, RD, 2.4);
    b += flash(124, 150, YL, 2.8) + flash(212, 150, YL, 2.8);
    b += tx(36, 34, 'Green: threshold', 'z14 w8', GN);
    b += tx(330, 34, 'Red: runway end', 'ae z14 w8', RD);
    b += tx(352, 134, 'Caution zone', 'ae z14 w8', YL) + tx(352, 150, 'last 2,000 ft', 'ae w7', DIM, 13);
    b += tx(8, 140, 'REIL', 'z14 w8') + tx(8, 156, 'flashing white', 'w7', DIM, 13);
    b += tx(136, 186, 'Stop bar', 'ae z14 w8', RD) + tx(204, 186, 'Guard lights', 'z14 w8', YL);
    b += tx(136, 240, 'Blue: edge', 'ae z14 w8', BL) + tx(204, 240, 'Green: centerline', 'z14 w8', GN);
    return { vb: [360, 300], body: b, alt: 'Top view of a lit runway at night, the approach from the left. Green lights mark the threshold and red lights the far end. White edge lights turn yellow over the last stretch, the caution zone. The centerline lights are white, then alternate red and white, then turn all red near the end. Two flashing white REIL lights sit beside the threshold. A taxiway leaves the runway: blue edge lights, green centerline lights, a red stop bar across it and a pair of flashing yellow guard lights on each side.' };
  }

  if (mode === 'pcl') {
    b += R(0, 0, 360, 230, 'k-card s-line', 12, ' stroke-width="1.2"');
    b += T(180, 30, 'Key the mike within 5 seconds', 'am z15 w8');
    [[7, 'Highest'], [5, 'Medium or lower'], [3, 'Lowest']].forEach(([n, t], i) => {
      const y = 76 + i * 46;
      b += T(18, y + 5, `${n} clicks`, 'z15 w8');
      for (let j = 0; j < n; j++) b += R(104 + j * 13, y - 9, 8, 18, 'k-acc', 2);
      b += T(350, y + 5, t, 'ae z15 w8');
    });
    b += T(180, 212, 'Lights stay on 15 minutes', 'am z15 w8 k-green');
    return { vb: [360, 230], body: b, alt: 'Pilot controlled lighting. Key the microphone 7 times within 5 seconds for the highest intensity, 5 times for medium or lower, 3 times for the lowest. The lights stay on 15 minutes from the last activation.' };
  }

  if (mode === 'rwsl') {
    b += night(0, 0, 360, 270);
    b += R(0, 50, 360, 60, 'k-none', 0, ` style="${PAVE}"`);
    b += L(0, 80, 360, 80, 'k-none', 1.6, ` style="stroke:${DIM}" stroke-dasharray="14 10" opacity=".6"`);
    b += R(104, 110, 32, 160, 'k-none', 0, ` style="${PAVE}"`);
    b += L(104, 140, 136, 140, 'k-none', 2, ` style="stroke:${YL}" stroke-dasharray="5 4"`) + L(104, 145, 136, 145, 'k-none', 2, ` style="stroke:${YL}" stroke-dasharray="5 4"`);
    b += L(104, 150, 136, 150, 'k-none', 2.2, ` style="stroke:${YL}"`) + L(104, 155, 136, 155, 'k-none', 2.2, ` style="stroke:${YL}"`);
    [146, 134, 124, 114].forEach(y => { b += lt(120, y, RD, 2.6); });
    b += lt(124, 104, RD, 2.6) + lt(130, 96, RD, 2.6);
    for (let x = 80; x <= 236; x += 12) b += lt(x, 74, RD, 2.4) + lt(x, 86, RD, 2.4);
    b += sprite('c172s-top', 38, 80, 34, 90);
    b += sprite('c172s-top', 300, 80, 34, 0);
    b += sprite('c172s-top', 120, 196, 34, 0);
    b += tx(180, 30, 'THL: red, do not take off', 'am z14 w8', RD);
    b += tx(352, 132, 'Runway occupied', 'ae z14 w7', DIM);
    b += tx(148, 172, 'REL: red, stay stopped', 'z14 w8', RD);
    b += tx(148, 214, 'Lights going out is not', 'z14 w7') + tx(148, 232, 'a clearance', 'z14 w7');
    return { vb: [360, 270], body: b, alt: 'Runway status lights at night, top view. An airplane holds on a taxiway short of the runway. Red runway entrance lights run from its hold line onto the runway: stay stopped. Another airplane is in position on the runway, and two rows of red takeoff hold lights run ahead of it because a third airplane occupies the runway: do not take off. Lights going out is not a clearance.' };
  }

  return FIG.al_air({ mode: 'ask' });
};
}
/* ---- content/school/_fig/ap_air.js ---- */
{
/* FIG.ap_air: the atmosphere, pressure and temperature (lesson atmosphere-pressure-and-temperature). Colours: amber
   warmer air and heat, light blue cooler air and the air column, green the converted answer, the rest ink. Modes:
   'ask' (a station 5,000 feet up reads 24.92 inHg, what sea level pressure does it report?), 'solved' (about 1 inch
   added for each 1,000 feet, so it reports 29.92), 'layers' (the four layers, not to scale, and the gases by volume),
   'column' (a one square inch column weighs 14.7 lb at sea level and 7.4 lb at 18,000 feet), 'warmcold' (a column of
   colder, standard and warmer air over the same surface pressure), 'heat' (radiation from the sun, conduction at the
   ground, convection rising, land heating faster than water), 'lapse' (temperature against height: the average lapse
   rate dashed, and a real sounding with a surface inversion). The trap passes the lesson's trap object, which has
   rows: with no mode it draws 'trap' (two cards, station pressure at a high field and the sea level pressure it
   reports). */
FIG.ap_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  /* The scene shared by 'ask' and 'solved': water at sea level on the left, a plateau 5,000 feet up on the right. */
  const scene = () => {
    let s = R(0, 210, 124, 26, 'k-water');
    s += P('M120 210 C150 210 170 96 210 92 H360 V236 H120 Z', 'k-land s-line', ' stroke-width="1.2"');
    s += L(0, 210, 360, 210, 's-muted', 1.2, ' stroke-dasharray="5 4"');
    s += L(244, 92, 244, 74, 's-ink', 2);
    s += Ci(244, 70, 9, 'k-card s-ink', ' stroke-width="1.6"') + L(244, 70, 249, 65, 's-ink', 1.6);
    s += R(170, 8, 148, 48, 'k-card s-line', 10, ' stroke-width="1.2"');
    s += T(244, 27, 'Measured here', 'am z14 w7 k-muted') + T(244, 47, '24.92 inHg', 'am z15 w8 mono');
    return s;
  };

  if (mode === 'ask') {
    b += scene();
    b += R(10, 132, 108, 56, 'k-amberlo s-amber', 10, ' stroke-width="1.6"');
    b += T(64, 154, 'Sea level', 'am z14 w7') + T(64, 176, 'reports ?', 'am z15 w8 k-amber');
    b += dim(346, 96, 346, 206, 'muted', 1.6);
    b += T(336, 156, '5,000 ft', 'ae z14 w8 halo');
    return { vb: [360, 236], body: b, alt: 'A weather station stands on high ground 5,000 feet above sea level. Its barometer measures 24.92 inches of mercury. A box at sea level asks what sea level pressure the station reports.' };
  }

  if (mode === 'solved') {
    b += scene();
    b += R(10, 132, 108, 56, 'k-greenlo s-green', 10, ' stroke-width="1.6"');
    b += T(64, 154, 'Sea level', 'am z14 w7') + T(64, 176, '29.92 inHg', 'am z15 w8 mono k-green');
    b += arrow(346, 96, 346, 206, 'green', 2, 9);
    for (let i = 0; i < 5; i++) {
      const y = 96 + (i + .5) * 22;
      b += L(338, y, 354, y, 's-green', 1.6) + T(332, y + 5, '+1 inch', 'ae z14 w7 k-green halo');
    }
    b += T(200, 228, 'About 1 inch for every 1,000 feet', 'am z14 w7 halo');
    return { vb: [360, 236], body: b, alt: 'The same station 5,000 feet up measures 24.92 inches of mercury. An arrow down to sea level adds 1 inch for each 1,000 feet, five inches in all, so the station reports 29.92 inches at sea level.' };
  }

  if (mode === 'layers') {
    b += R(8, 10, 212, 38, 'k-slatelo s-line', 0, ' stroke-width="1"');
    b += R(8, 48, 212, 38, 'k-mutedlo s-line', 0, ' stroke-width="1"');
    b += R(8, 86, 212, 54, 'k-card s-line', 0, ' stroke-width="1"');
    b += R(8, 140, 212, 92, 'k-sblo s-line', 0, ' stroke-width="1"');
    b += T(18, 34, 'Thermosphere', 'z14 w7 k-muted') + T(18, 72, 'Mesosphere', 'z14 w7 k-muted');
    b += T(18, 108, 'Stratosphere', 'z14 w7') + T(18, 128, 'stable, little weather', 'z14 k-muted');
    b += L(8, 140, 220, 140, 's-amber', 2.2, ' stroke-dasharray="6 4"');
    b += T(212, 158, 'Tropopause', 'ae z14 w7 k-amber');
    b += T(18, 176, 'Troposphere', 'z15 w8') + T(18, 196, 'almost all weather', 'z14 k-muted');
    b += cloudAt(184, 216, .8);
    b += R(236, 10, 36, 173, 'k-sblo s-sblue', 0, ' stroke-width="1.4"');
    b += R(236, 183, 36, 47, 'k-greenlo s-green', 0, ' stroke-width="1.4"');
    b += R(236, 230, 36, 2, 'k-amber');
    b += T(280, 92, 'Nitrogen', 'z14 w7') + T(280, 112, '78%', 'z15 w8 mono k-sblue');
    b += T(280, 196, 'Oxygen', 'z14 w7') + T(280, 214, '21%', 'z15 w8 mono k-green');
    b += T(280, 232, 'Other 1%', 'z14 k-muted');
    return { vb: [360, 240], body: b, alt: 'The layers of the atmosphere, not to scale. From the ground up: the troposphere, where almost all weather happens, the tropopause, the stable stratosphere with little weather, the mesosphere and the thermosphere. A bar beside them shows the air by volume: 78 percent nitrogen, 21 percent oxygen and 1 percent other gases.' };
  }

  if (mode === 'column') {
    b += P('M0 200 H150 L200 120 H360 V236 H0 Z', 'k-land s-line', ' stroke-width="1.2"');
    b += L(8, 16, 352, 16, 's-muted', 1.2, ' stroke-dasharray="5 4"');
    b += R(40, 16, 70, 184, 'k-sblo s-sblue', 0, ' stroke-width="1.6"');
    b += R(250, 16, 70, 104, 'k-sblo s-sblue', 0, ' stroke-width="1.6"');
    b += T(75, 112, '14.7 lb', 'am z15 w8 mono');
    b += T(285, 74, '7.4 lb', 'am z15 w8 mono');
    b += T(180, 60, '1 square inch', 'am z14 k-muted') + T(180, 80, 'of air each', 'am z14 k-muted');
    b += T(75, 222, 'Sea level', 'am z14 w7');
    b += T(285, 144, '18,000 ft', 'am z14 w7');
    b += T(352, 196, 'About half', 'ae z15 w8 k-amber') + T(352, 216, 'the weight', 'ae z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'Two columns of air, each one square inch, reach to the top of the atmosphere. The column over sea level weighs 14.7 pounds. The shorter column over ground at 18,000 feet weighs 7.4 pounds, about half.' };
  }

  if (mode === 'warmcold') {
    b += R(0, 200, 360, 36, 'k-land');
    b += L(0, 200, 360, 200, 's-ink', 1.6);
    b += R(30, 100, 80, 100, 'k-sblo s-sblue', 0, ' stroke-width="1.6"');
    b += R(140, 70, 80, 130, 'k-card s-line', 0, ' stroke-width="1.6"');
    b += R(250, 40, 80, 160, 'k-amberlo s-amber', 0, ' stroke-width="1.6"');
    b += L(20, 113.6, 340, 26.4, 's-ink', 1.4, ' stroke-dasharray="6 4"');
    b += T(70, 156, 'Colder', 'am z15 w8 k-sblue');
    b += T(180, 140, 'Standard', 'am z15 w8');
    b += T(290, 126, 'Warmer', 'am z15 w8 k-amber');
    b += T(180, 224, 'Same pressure along the dashed line', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'Three columns of air stand on the same surface pressure. The colder column is short, the standard column is in the middle and the warmer column is tallest. A dashed line joins their tops, where the pressure is the same, so a pressure level sits higher in warm air.' };
  }

  if (mode === 'heat') {
    b += R(0, 200, 180, 40, 'k-land') + R(180, 200, 180, 40, 'k-water');
    b += Ci(316, 40, 20, 'k-amberlo s-amber', ' stroke-width="2"');
    b += arrow(298, 58, 196, 190, 'amber', 2, 9) + arrow(318, 64, 282, 190, 'amber', 2, 9);
    b += T(206, 60, 'Radiation', 'z14 w7 k-amber');
    b += P('M20 192 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0', 'k-none s-amber', ' fill="none" stroke-width="2"');
    b += T(12, 176, 'Conduction', 'z14 w7');
    b += arrow(120, 188, 120, 108, 'amber', 2.4, 10);
    b += arrow(160, 108, 160, 186, 'sblue', 2, 9, '4 4');
    b += T(140, 96, 'Convection', 'am z14 w7');
    b += T(90, 225, 'Land heats fast', 'am z14 w8');
    b += T(270, 225, 'Water heats slowly', 'am z14 w8');
    return { vb: [360, 240], body: b, alt: 'The sun radiates heat to the land and the water. At the ground, heat passes by conduction into the air touching it. Warm air rises by convection and cooler air sinks. The land heats fast and the water heats slowly.' };
  }

  if (mode === 'lapse') {
    b += R(40, 176, 300, 44, 'k-amberlo');
    b += L(40, 220, 340, 220, 's-ink', 2) + L(40, 220, 40, 24, 's-ink', 2);
    b += T(48, 38, 'Height', 'z14 w7 k-muted');
    b += T(48, 200, 'Inversion layer', 'z14 w7 k-amber');
    b += L(300, 220, 180, 30, 's-muted', 1.8, ' stroke-dasharray="6 4"');
    b += P('M190 220 L240 176 L147 30', 'k-none s-ink', ' fill="none" stroke-width="2.6" stroke-linejoin="round"');
    b += T(156, 62, 'Real air', 'ae z14 w7');
    b += T(262, 110, 'Average:', 'z14 k-muted') + T(262, 128, '2 °C cooler', 'z14 w8') + T(262, 146, 'per 1,000 ft', 'z14 k-muted');
    b += T(340, 238, 'Warmer to the right', 'ae z14 k-muted');
    return { vb: [360, 244], body: b, alt: 'Temperature against height. A dashed line shows the average, about 2 degrees Celsius cooler for each 1,000 feet. The real air near the ground gets warmer with height through an inversion layer, then cools with height above it.' };
  }

  /* 'trap': station pressure at a high field against the sea level pressure the station reports. */
  b += R(8, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += R(184, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'Station pressure', 'am z15 w8');
  b += T(92, 64, '24.92 inHg', 'am z15 w8 mono');
  b += T(92, 86, 'at a 5,000 ft field', 'am z14 k-muted');
  b += P('M20 200 L66 120 L96 140 L130 104 L164 200 Z', 'k-land s-line', ' stroke-width="1.2"');
  b += Ci(130, 104, 5, 'k-amber');
  b += T(268, 34, 'Sea level pressure', 'am z14 w8');
  b += T(268, 64, '29.92 inHg', 'am z15 w8 mono k-green');
  b += T(268, 86, 'after converting', 'am z14 k-muted');
  b += R(192, 188, 152, 16, 'k-water');
  b += arrow(304, 108, 304, 184, 'green', 2.2, 9);
  b += T(296, 140, '+1 inch per', 'ae z14 w7 k-green') + T(296, 160, '1,000 ft', 'ae z14 w7 k-green');
  return { vb: [360, 220], body: b, alt: 'Two cards. Station pressure: a field 5,000 feet up measures 24.92 inches of mercury. Sea level pressure: the same station adds about 1 inch for each 1,000 feet and reports 29.92 inches.' };
};
}
/* ---- content/school/_fig/ca_air.js ---- */
{
/* FIG.ca_air: Collision avoidance and right-of-way (lesson collision-avoidance-and-right-of-way). Modes: 'ask' (top
   view: another airplane converges from your right at your altitude; who gives way?), 'solved' (the same: it has the
   right-of-way, and you pass well clear behind it), 'where' (where most midair collisions happen: in good weather by
   day, within 5 miles of an airport and near a VOR), 'rules' (the right-of-way ladder: distress, balloon, glider,
   towing or refueling, airship, airplane), 'meet' (three panels: head-on, both alter course to the right; overtaking,
   pass on the right; landing, the aircraft on final and the lower one), 'scan' (the windshield scanned in steps of
   10 degrees, 1 second each, and a target that holds its spot and grows), 'clear' (gentle banks left and right in a
   climb, and the time split of 4 to 5 seconds inside for every 16 seconds outside).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row).
   Options: `clear: 1` in 'solved' draws the other airplane further left, so your green path passes well behind its tail
   and under no label, with Same altitude below the path and Right-of-way in ink above the airplane; `airship` in
   'rules' replaces row 5's line (91.113(d)(3): over all other powered aircraft, except one towing or refueling). */
FIG.ca_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'solved' && f.clear) {
    b += R(0, 0, 360, 214, 'k-land', 10);
    b += L(110, 158, 110, 96, 's-muted', 1.6, ' stroke-dasharray="5 4"');
    b += L(216, 96, 110, 96, 's-muted', 1.6, ' stroke-dasharray="5 4"');
    b += sprite('c172s-top', 110, 180, 40, 0);
    b += sprite('c172s-top', 236, 96, 40, -90);
    b += T(146, 194, 'You', 'z14 w8 halo');
    b += T(236, 62, 'Right-of-way', 'am z14 w8 halo');
    b += T(236, 162, 'Same altitude', 'am z14 w7 halo');
    b += P('M110 158 C112 130 150 126 196 130 C250 134 304 132 318 72', 'k-none s-green', ' stroke-width="2.4" stroke-dasharray="7 4"');
    b += head(320, 64, -77, 'k-green', 11);
    b += T(16, 28, 'It is on your right, so you give way', 'z14 w8 halo');
    b += T(180, 238, 'Pass well clear behind it', 'am z15 w8 k-green');
    return { vb: [360, 250], body: b, alt: 'The same picture, solved. The airplane on your right has the right-of-way, so you give way. Your green path curves to the right and passes well clear behind its tail, never over, under or ahead of it.' };
  }

  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 214, 'k-land', 10);
    b += L(110, 158, 110, 96, 's-muted', 1.6, ' stroke-dasharray="5 4"');
    b += L(268, 96, 110, 96, 's-muted', 1.6, ' stroke-dasharray="5 4"');
    b += sprite('c172s-top', 110, 180, 40, 0);
    b += sprite('c172s-top', 292, 96, 40, -90);
    b += T(146, 194, 'You', 'z14 w8 halo');
    b += T(292, 132, 'Same altitude', 'am z14 w7 halo');
    if (mode === 'ask') {
      b += Ci(110, 96, 9, 'k-none s-amber', ' stroke-width="2.4"');
      b += T(180, 70, '?', 'am z40 w8 k-amber halo');
      b += T(180, 238, 'Who gives way?', 'am z15 w8');
      return { vb: [360, 250], body: b, alt: 'Top view. You fly north. Another airplane flies west toward your path from your right, at your altitude. The two dashed tracks meet ahead of you. Who gives way?' };
    }
    b += P('M110 158 C112 130 150 124 196 128 C246 132 300 124 322 78', 'k-none s-green', ' stroke-width="2.4" stroke-dasharray="7 4"');
    b += head(324, 72, -70, 'k-green', 11);
    b += T(292, 62, 'Right-of-way', 'am z14 w8 k-green halo');
    b += T(16, 28, 'It is on your right, so you give way', 'z14 w8 halo');
    b += T(180, 238, 'Pass well clear behind it', 'am z15 w8 k-green');
    return { vb: [360, 250], body: b, alt: 'The same picture, solved. The airplane on your right has the right-of-way, so you give way. Your green path curves to the right and passes well clear behind it, never over, under or ahead of it.' };
  }

  if (mode === 'where') {
    b += R(0, 0, 360, 200, 'k-land', 10);
    b += Ci(150, 116, 74, 'k-none s-amber', ' stroke-width="1.8" stroke-dasharray="6 4"');
    b += R(122, 111, 56, 10, 'k-slate', 2);
    b += T(150, 30, 'Within 5 miles of an airport', 'am z14 w8 k-amber halo');
    b += L(300, 132, 360, 92, 's-sblue', 1.4) + L(300, 132, 360, 168, 's-sblue', 1.4) + L(300, 132, 250, 200, 's-sblue', 1.4);
    b += P('M300 120 L310 126 L310 138 L300 144 L290 138 L290 126 Z', 'k-card s-sblue', ' stroke-width="2"');
    b += T(300, 172, 'Near a VOR', 'am z14 w8 k-sblue halo');
    b += sprite('c172s-top', 96, 74, 22, 135);
    b += sprite('c172s-top', 206, 158, 22, -60);
    b += sprite('c172s-top', 268, 98, 22, 200);
    b += Ci(30, 30, 11, 'k-amber');
    b += T(180, 222, 'Most happen in good weather, by day', 'am z14 w8');
    return { vb: [360, 232], body: b, alt: 'An airport with a dashed ring 5 miles around it, several airplanes inside the ring, and a VOR nearby where airways meet. Most midair collisions happen in good weather and in daylight, within 5 miles of an airport or near navigation aids.' };
  }

  if (mode === 'rules') {
    const rows = [['Aircraft in distress', 'Over all other air traffic', 'red'], ['Balloon', 'Over any other category', 'acc'],
      ['Glider', 'Over powered aircraft', 'acc'], ['Towing or refueling', 'Over all other powered aircraft', 'acc'],
      ['Airship', f.airship || 'Over the airplanes below it', 'acc'], ['Airplane', 'Gives way to all of the above', 'muted']];
    rows.forEach(([k, v, col], i) => {
      const y = 8 + i * 48;
      b += card(8, y, 344, 42);
      b += Ci(30, y + 21, 12, `k-${col}`) + T(30, y + 26, String(i + 1), 'am z14 w8 k-on');
      b += T(52, y + 18, k, 'z15 w8') + T(52, y + 35, v, 'z14 k-muted');
    });
    b += T(180, 314, 'Same category: the one on the right', 'am z14 w8 k-green');
    return { vb: [360, 324], body: b, alt: `A ladder of six rows, highest right-of-way first. One, an aircraft in distress, over all other air traffic. Two, a balloon, over any other category. Three, a glider, over powered aircraft. Four, an aircraft towing or refueling another, over all other powered aircraft. Five, an airship, ${(f.airship || 'over the airplanes below it').replace(/^O/, 'o')}. Six, an airplane, which gives way to all of the above. In the same category, the aircraft on the right has the right-of-way.` };
  }

  if (mode === 'meet') {
    const pan = (i, title, l1, l2) => {
      const x = 6 + i * 118;
      return card(x, 8, 112, 200) + T(x + 56, 30, title, 'am z15 w8') + T(x + 56, 180, l1, 'am z14') + T(x + 56, 197, l2, 'am z14 w7 k-green');
    };
    b += pan(0, 'Head-on', 'Each one turns', 'to the right');
    b += sprite('c172s-top', 72, 146, 26, 0);
    b += P('M72 128 C72 110 80 100 96 92', 'k-none s-green', ' stroke-width="2.2"') + head(100, 90, -28, 'k-green', 9);
    b += sprite('c172s-top', 52, 62, 26, 180);
    b += P('M52 80 C52 98 44 108 28 116', 'k-none s-green', ' stroke-width="2.2"') + head(24, 118, 152, 'k-green', 9);
    b += pan(1, 'Overtaking', 'The faster one', 'passes right');
    b += sprite('c172s-top', 172, 70, 26, 0);
    b += T(172, 52, 'Has it', 'am z14 w7 k-green halo');
    b += sprite('c172s-top', 172, 150, 26, 0);
    b += P('M172 132 C172 116 192 112 200 96', 'k-none s-green', ' stroke-width="2.2"') + head(202, 92, -64, 'k-green', 9);
    b += pan(2, 'Landing', 'Final, lower', 'land first');
    b += L(250, 156, 334, 156, 's-ink', 3);
    b += sprite('c172s-side', 296, 132, 40, 12);
    b += T(296, 114, 'Has it', 'am z14 w7 k-green halo');
    b += sprite('c172s-side', 268, 72, 40, 6);
    b += T(268, 54, 'Higher', 'am z14 k-muted halo');
    return { vb: [360, 216], body: b, alt: 'Three panels. Head-on: two airplanes meet nose to nose, and each one alters course to the right. Overtaking: the airplane ahead has the right-of-way, and the faster one behind passes on the right. Landing: the airplane on final and lower has the right-of-way over the one above it.' };
  }

  if (mode === 'scan') {
    b += R(8, 8, 344, 72, 'k-bluelo', 10) + R(8, 80, 344, 70, 'k-land', 10);
    b += R(8, 8, 344, 142, 'k-none s-ink', 10, ' stroke-width="2"');
    b += L(8, 80, 352, 80, 's-ink', 1.6);
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 40;
      b += Ci(x, 62, 10, 'k-card s-acc', ' stroke-width="1.8"') + T(x, 67, String(i + 1), 'am z14 w8 k-acc');
      if (i < 7) b += arrow(x + 12, 62, x + 28, 62, 'muted', 1.4, 6);
    }
    b += Ci(246, 34, 4, 'k-red') + Ci(246, 34, 10, 'k-none s-red', ' stroke-width="1.4"');
    b += T(232, 38, 'Holds its spot, grows', 'ae z14 w8 k-red halo');
    b += T(180, 120, 'Start on the left, move right', 'am z14 w7 halo');
    b += T(180, 176, 'Steps of 10° at most, 1 second each', 'am z14 w8');
    b += T(180, 200, 'No motion but growing: act now', 'am z14 w8 k-red');
    return { vb: [360, 212], body: b, alt: 'Your windshield with the horizon across it. Eight numbered stops run from left to right, each step no more than 10 degrees, with at least 1 second on each. A red target holds one spot and grows, so it is likely on a collision course and you take evasive action.' };
  }

  if (mode === 'clear') {
    b += card(8, 8, 344, 116);
    b += T(20, 30, 'Climbing: gentle banks left and right', 'z14 w8');
    b += P('M40 104 C80 104 80 60 120 60 C160 60 160 104 200 104 C240 104 240 60 280 60', 'k-none s-green', ' stroke-width="2.2" stroke-dasharray="6 4"');
    b += sprite('c172s-top', 300, 60, 26, 90);
    b += T(330, 118, 'Look before you turn', 'ae z14 k-muted');
    b += card(8, 134, 344, 74);
    b += R(20, 166, 64, 18, 'k-amber', 4) + R(84, 166, 256, 18, 'k-green', 4);
    b += T(52, 158, 'Inside', 'am z14 w8 k-amber') + T(212, 158, 'Outside, 16 seconds', 'am z14 w8 k-green');
    b += T(20, 200, '4 to 5 seconds', 'z14');
    return { vb: [360, 216], body: b, alt: 'Top: a climbing airplane flies a gentle path banking left and right, so you can see the sky around it, and you look before every turn. Bottom: a time bar. About 4 to 5 seconds inside on the instruments for every 16 seconds outside.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 168);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 202, 'The right-of-way never makes you hold on', 'am z14 w8');
  return { vb: [360, 214], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' The right-of-way never makes you hold on.' };
};
}
/* ---- content/school/_fig/cd_air.js ---- */
{
/* FIG.cd_air: Class C and Class D (lesson class-c-and-d-airspace). Modes: 'ask' (a Class D from above, the airplane on
   a satellite airport with no tower), 'solved' (the same, with the call right after takeoff), 'c' (a Class C from the
   side: core, shelf and the outer area), 'd' (a Class D from the side, with a satellite airport), 'call' (a Class C
   from above, with where to call before the shelf), 'hours' (a part-time Class D, tower open and tower closed). */
FIG.cd_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const apt = (x, y, cls) => L(x - 8, y + 5, x + 8, y - 5, cls || 's-sblue', 3, ' stroke-linecap="round"') + L(x - 4, y - 8, x + 4, y + 8, cls || 's-sblue', 3, ' stroke-linecap="round"');
  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 270, 'k-land', 10);
    b += Ci(230, 135, 105, 'k-sblo s-sblue', ' stroke-width="2.6" stroke-dasharray="8 6"');
    b += T(230, 60, 'Class D', 'am z16 w8 k-sblue');
    b += apt(250, 112) + T(250, 140, 'Tower', 'am z14 w7 halo hl');
    b += Ci(178, 182, 13, 'k-card s-ink', ' stroke-width="1.6"') + L(166, 182, 190, 182, 's-ink', 3, ' stroke-linecap="round"');
    b += T(178, 216, 'Your airport, no tower', 'am z14 w7 halo hl');
    b += sprite('c172s-top', 178, 182, 30, 270);
    if (mode === 'solved') {
      b += arrow(160, 176, 132, 150, 'green', 2.6, 10);
      b += T(180, 258, 'Call ATC right after takeoff', 'am z14 w8 k-green halo hl');
    }
    return { vb: [360, 270], body: b, alt: mode === 'solved'
      ? 'The same map, solved. A green arrow shows the airplane climbing out from the small airport, still inside the Class D, with a note to call ATC right after takeoff.'
      : 'Chart-style map seen from above. A dashed blue circle marks a Class D around an airport with a control tower. Inside the circle, near its edge, a small airport with no tower has an airplane on its runway, ready for takeoff.' };
  }
  if (mode === 'call') {
    b += R(0, 0, 360, 270, 'k-land', 10);
    b += Ci(290, 165, 90, 'k-smlo s-smag', ' stroke-width="2.6"') + Ci(290, 165, 45, 'k-smlo s-smag', ' stroke-width="2.6"');
    b += apt(290, 165, 's-smag') + T(290, 145, 'Class C', 'am z14 w8 k-smag halo');
    b += L(60, 165, 196, 165, 's-ink', 1.6, ' stroke-dasharray="5 5" opacity=".7"');
    b += sprite('c172s-top', 60, 165, 40, 90);
    b += Ci(130, 165, 9, 'k-green') + T(130, 195, 'Call', 'am z14 w8 k-green halo hl');
    b += L(200, 125, 200, 205, 's-red', 3, ' stroke-linecap="round"') + T(200, 225, 'Shelf edge', 'am z14 w8 k-red halo hl');
    b += R(8, 8, 344, 56, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(18, 30, 'Call early, well before the shelf', 'z15 w8') + T(18, 52, 'Enter only after ATC uses your call sign', 'z14 k-muted');
    return { vb: [360, 270], body: b, alt: 'Chart-style map seen from above. An airplane flies east toward a Class C, drawn as two rings around the airport. A green dot marks where to call approach, well before the outer ring, and a red line marks the edge of the shelf, where the airplane must not cross until ATC answers with its call sign.' };
  }
  if (mode === 'hours') {
    b += R(8, 8, 166, 150, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 8, 166, 150, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(91, 34, 'Tower open', 'am z15 w8');
    b += Ci(91, 92, 38, 'k-sblo s-sblue', ' stroke-width="2.4" stroke-dasharray="7 5"') + apt(91, 92);
    b += T(91, 148, 'Class D', 'am z16 w8 k-sblue');
    b += T(269, 34, 'Tower closed', 'am z15 w8');
    b += Ci(269, 92, 38, 'k-none s-muted', ' stroke-width="2.4" stroke-dasharray="3 4"') + apt(269, 92, 's-muted');
    b += T(269, 148, 'Class E or G', 'am z16 w8');
    b += R(8, 172, 344, 62, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(20, 196, 'Chart Supplement listing', 'z14 k-muted') + T(20, 220, 'Other times CLASS E', 'z15 w8');
    return { vb: [360, 242], body: b, alt: 'Two panels side by side. With the tower open, the airport sits inside a dashed blue Class D ring. With the tower closed, the same area becomes Class E or Class G. Below, a sample Chart Supplement line reads Other times CLASS E.' };
  }
  if (mode === 'd') {
    const Y = a => 200 - a * .044;
    b += R(0, 200, 360, 50, 'k-land');
    b += P(`M70 200 V${Y(2500)} H290 V200`, 'k-sblo s-sblue', ' stroke-width="2.2" stroke-dasharray="7 5"');
    b += L(20, 200, 340, 200, 's-ink', 2);
    b += T(180, 112, 'Class D', 'am z18 w8 k-sblue');
    b += T(180, Y(2500) - 10, 'Top charted in MSL', 'am z14 w7 k-sblue');
    b += dim(316, Y(2500), 316, 200, 'ink', 1.6) + T(352, 128, '2,500 ft', 'ae z14 w8') + T(352, 146, 'above', 'ae z14 k-muted') + T(352, 162, 'the field', 'ae z14 k-muted');
    b += Ci(200, 200, 5, 'k-ink') + T(200, 222, 'Towered airport', 'am z14 w7');
    b += Ci(110, 200, 3.5, 'k-muted') + T(110, 240, 'Satellite airport', 'am z14 k-muted') + L(110, 204, 110, 226, 's-muted', 1.2);
    b += T(354, 244, 'Not to scale', 'ae z14 k-muted');
    return { vb: [360, 252], body: b, alt: 'Side view of a Class D, not to scale. A dashed blue outline rises from the surface to 2,500 feet above the towered airport, with its top charted in MSL. A smaller satellite airport sits inside the same Class D.' };
  }
  /* mode 'c' */
  const Y = a => 200 - a * .035;
  b += R(0, 200, 360, 62, 'k-land');
  b += P(`M220 ${Y(4000)} H360 V200 H275 V${Y(1200)} H220 Z`, 'k-smlo s-smag', ' stroke-width="2.2"');
  b += L(110, 40, 110, 200, 's-muted', 1.6, ' stroke-dasharray="5 5"');
  b += L(60, 200, 360, 200, 's-ink', 2);
  for (const [a, t] of [[4000, '4,000'], [1200, '1,200'], [0, 'Surface']]) {
    b += L(60, Y(a), 66, Y(a), 's-muted', 1.4) + T(56, Y(a) + 5, t, 'ae z14 k-muted');
  }
  b += T(8, 20, 'ft above the airport', 'z14 k-muted');
  b += T(290, 48, 'Class C', 'am z18 w8 k-smag');
  b += T(318, 120, 'Core', 'am z15 w8 k-smag');
  b += T(247, 112, 'Shelf', 'am z15 w8 k-smag');
  b += T(165, 112, 'Outer area', 'am z14 w7 k-muted') + T(165, 130, 'not charted', 'am z14 k-muted');
  b += Ci(330, 200, 4, 'k-ink');
  for (const [x, t] of [[275, '5 NM'], [220, '10 NM'], [110, '20 NM']]) b += L(x, 200, x, 208, 's-ink', 1.6) + T(x, 224, t, 'am z14 w7');
  b += T(330, 224, 'Airport', 'am z14 k-muted');
  b += T(354, 254, 'Not to scale', 'ae z14 k-muted');
  return { vb: [360, 262], body: b, alt: 'Side view of a typical Class C, not to scale. A core reaches 5 nautical miles from the airport, from the surface to 4,000 feet above the airport. A shelf reaches out to 10 nautical miles, from 1,200 to 4,000 feet above the airport. Beyond it, the outer area reaches about 20 nautical miles and is not charted.' };
};
}
/* ---- content/school/_fig/cl_cur.js ---- */
{
/* FIG.cl_cur: currency, logbooks and the documents you carry (lesson currency-logbooks-and-required-documents). Modes:
   'ask' (a flight review on March 10, 2025, a 24 calendar month line and a question mark at March 2027), 'solved'
   (good through the end of March 2027, a new review from April 1), 'ninety' (three takeoffs and landings in the
   preceding 90 days, sole manipulator, same category, class and type, full stops in a tailwheel airplane), 'night'
   (sunset, 1 hour after, 1 hour before sunrise, sunrise: position lights all night, night currency in the middle),
   'review' (the hour of ground, the hour of flight, the endorsement, and what counts instead), 'docs' (pilot
   certificate, photo ID, medical certificate, and the four who may ask to see them), 'prof' (current beside proficient,
   then anticipate, act, verify). The trap passes the lesson's trap object, which has rows: with no mode it draws
   'trap' (one card per row). */
FIG.cl_cur = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const rows3 = (items, y0, rh, colOf) => {
    let s = '';
    items.forEach(([h, t], i) => {
      const y = y0 + i * rh, col = colOf ? colOf(i) : 'acc';
      s += card(8, y, 344, rh - 8);
      s += R(8, y, 6, rh - 8, `k-${col}`, 3);
      s += T(24, y + 19, h, `z14 w8 k-${col}`) + T(24, y + 37, t, 'z14');
    });
    return s;
  };
  const line = (x1, x2, y) => L(x1, y, x2, y, 's-line', 2);
  const tick = (x, y) => L(x, y - 7, x, y + 7, 's-line', 2);

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += T(180, 24, 'Flight review signed March 10, 2025', 'am z15 w8');
    b += line(24, 340, 80);
    if (solved) {
      b += R(40, 71, 262, 18, 'k-greenlo s-green', 4, ' stroke-width="1.4"');
      b += R(304, 71, 34, 18, 'k-none s-amber', 4, ' stroke-width="1.4" stroke-dasharray="4 3"');
    }
    b += Ci(40, 80, 7, 'k-greenlo s-green', ' stroke-width="2"');
    b += T(40, 110, 'Mar 2025', 'am z14 w8') + T(170, 110, '24 calendar months', 'am z14 k-muted');
    if (!solved) {
      b += Ci(304, 80, 7, 'k-none s-amber', ' stroke-width="2"') + T(304, 58, '?', 'am z40 w8 k-amber');
      b += T(304, 110, 'Mar 2027', 'am z14 w8');
      b += T(180, 156, 'The last day you may act as PIC?', 'am z15 w8');
      return { vb: [360, 170], body: b, alt: 'A flight review signed on March 10, 2025, and a line of 24 calendar months running to March 2027, with a question mark. What is the last day you may act as pilot in command?' };
    }
    b += tick(302, 80) + T(296, 110, 'Mar 31, 2027', 'am z14 w8 k-green');
    b += T(180, 150, 'Good through the end of March 2027', 'am z15 w8 k-green');
    b += T(180, 174, 'From April 1, 2027, a new review first', 'am z14 k-amber');
    b += T(180, 198, '14 CFR 61.56(c)', 'am z14 k-muted mono');
    return { vb: [360, 210], body: b, alt: 'The flight review signed on March 10, 2025 is good through March 31, 2027, the end of the 24th calendar month. From April 1, 2027, a new review comes first. 14 CFR 61.56(c).' };
  }

  if (mode === 'ninety') {
    b += T(180, 22, 'Within the preceding 90 days', 'am z15 w8');
    [8, 124, 240].forEach((x, i) => {
      b += card(x, 34, 112, 54, 'k-greenlo s-green');
      b += T(x + 56, 56, `Takeoff ${i + 1}`, 'am z14 w8 k-green') + T(x + 56, 76, `and landing ${i + 1}`, 'am z14');
    });
    b += rows3([['Sole manipulator of the controls', 'You fly all three yourself'], ['Same category, class and type', 'Airplane single-engine land for a 172'],
      ['A tailwheel airplane', 'All three to a full stop, in a tailwheel']], 100, 52, i => (i === 2 ? 'amber' : 'acc'));
    b += T(180, 272, 'Then you may carry passengers', 'am z14 w8 k-green');
    return { vb: [360, 284], body: b, alt: 'Three takeoffs and three landings within the preceding 90 days. You are the sole manipulator of the controls. They are in the same category, class and type, airplane single-engine land for a 172. In a tailwheel airplane, all three are to a full stop in a tailwheel airplane. Then you may carry passengers.' };
  }

  if (mode === 'night') {
    b += T(180, 20, 'Carrying passengers after sunset', 'am z15 w8');
    b += R(24, 32, 312, 24, 'k-card s-line', 5, ' stroke-width="1.2"') + T(180, 49, 'Position lights on, sunset to sunrise', 'am z14');
    b += R(16, 64, 84, 42, 'k-greenlo s-green', 5, ' stroke-width="1.2"') + T(58, 81, 'Day', 'am z14 w8 k-green') + T(58, 98, 'currency', 'am z14 k-green');
    b += R(104, 64, 148, 42, 'k-none s-amber', 5, ' stroke-width="1.6"') + T(178, 81, 'Night currency', 'am z14 w8 k-amber') + T(178, 98, 'for passengers', 'am z14 k-amber');
    b += R(256, 64, 88, 42, 'k-greenlo s-green', 5, ' stroke-width="1.2"') + T(300, 81, 'Day', 'am z14 w8 k-green') + T(300, 98, 'currency', 'am z14 k-green');
    b += line(16, 344, 120) + [36, 102, 254, 326].map(x => tick(x, 120)).join('');
    b += T(36, 142, 'Sunset', 'am z14') + T(102, 142, '1 h after', 'am z14') + T(254, 142, '1 h before', 'am z14') + T(326, 142, 'Sunrise', 'am z14');
    b += T(180, 172, '3 takeoffs and 3 full-stop landings', 'am z14 w8') + T(180, 192, 'in that window, within 90 days', 'am z14');
    return { vb: [360, 204], body: b, alt: 'A line from sunset to sunrise. Position lights are on from sunset to sunrise. Day currency covers you until 1 hour after sunset and again from 1 hour before sunrise. In between, carrying passengers needs night currency: 3 takeoffs and 3 full-stop landings in that window, within 90 days.' };
  }

  if (mode === 'review') {
    b += rows3([['1 hour of ground training', 'Part 91 operating and flight rules'], ['1 hour of flight training', 'The maneuvers your instructor picks'],
      ['A logbook endorsement', 'Signed by the instructor who gave it']], 8, 56, i => (i === 2 ? 'green' : 'acc'));
    b += R(8, 180, 344, 46, 'k-none s-line', 8, ' stroke-width="1.4" stroke-dasharray="4 3"');
    b += T(180, 199, 'Also counts: a practical test, or', 'am z14 w8') + T(180, 217, 'a phase of an FAA proficiency program', 'am z14');
    b += T(180, 248, 'Every 24 calendar months, 14 CFR 61.56', 'am z14 k-muted');
    return { vb: [360, 260], body: b, alt: 'The flight review. 1 hour of ground training on the general operating and flight rules of part 91. 1 hour of flight training on the maneuvers your instructor picks. A logbook endorsement signed by the instructor who gave it. A practical test, or a phase of an FAA pilot proficiency program, also counts. Every 24 calendar months, 14 CFR 61.56.' };
  }

  if (mode === 'docs') {
    [['Pilot', 'certificate'], ['Photo', 'ID'], ['Medical', 'certificate']].forEach(([a, c], i) => {
      const x = 8 + i * 116;
      b += card(x, 8, 112, 70);
      b += T(x + 56, 38, a, 'am z15 w8') + T(x + 56, 60, c, 'am z14');
    });
    b += T(180, 100, 'On you, or readily accessible on board', 'am z14 k-muted');
    b += T(180, 132, 'Who may ask to see them', 'am z15 w8');
    ['FAA', 'NTSB', 'Police', 'TSA'].forEach((n, i) => {
      const x = 8 + i * 88;
      b += R(x, 144, 80, 32, 'k-acc', 7) + T(x + 40, 165, n, 'am z14 w8 k-on');
    });
    return { vb: [360, 188], body: b, alt: 'Three documents: your pilot certificate, a photo ID and your medical certificate, on you or readily accessible on board. Who may ask to see them: the FAA, the NTSB, a Federal, State or local police officer, and the TSA.' };
  }

  if (mode === 'prof') {
    b += card(8, 8, 166, 104);
    b += T(91, 34, 'Current', 'am z15 w8 k-acc') + T(91, 58, 'Met the recent', 'am z14') + T(91, 76, 'experience rules', 'am z14') + T(91, 100, 'The legal minimum', 'am z14 k-muted');
    b += card(186, 8, 166, 104, 'k-greenlo s-green');
    b += T(269, 34, 'Proficient', 'am z15 w8 k-green') + T(269, 58, 'Skills sharp for', 'am z14') + T(269, 76, 'the flight ahead', 'am z14') + T(269, 100, 'Your own check', 'am z14 k-muted');
    b += T(180, 140, 'With unfamiliar avionics', 'am z15 w8');
    ['Anticipate', 'Act', 'Verify'].forEach((n, i) => {
      const x = 8 + i * 120;
      b += R(x, 152, 104, 34, 'k-card s-acc', 7, ' stroke-width="1.4"') + T(x + 52, 174, n, 'am z14 w8');
      if (i < 2) b += arrow(x + 106, 169, x + 118, 169, 'muted', 1.6, 6);
    });
    b += T(180, 212, 'Train with an instructor first', 'am z14 k-muted');
    return { vb: [360, 224], body: b, alt: 'Two cards. Current means you met the recent experience rules, the legal minimum. Proficient means your skills are sharp for the flight ahead, your own check. With unfamiliar avionics: anticipate, act, verify. Train with an instructor first.' };
  }

  /* trap: one card per row, [left, right], each wrapped to fit */
  const rows = (f.rows || []).slice(0, 3);
  const cols = ['acc', 'green', 'amber'];
  let y = 8;
  rows.forEach(([h, t], i) => {
    const hl = wrapT(h, 316, 14, true), tl = wrapT(t, 316, 14, false);
    const rh = 16 + (hl.length + tl.length) * 19;
    b += card(8, y, 344, rh) + R(8, y, 6, rh, `k-${cols[i]}`, 3);
    hl.forEach((ln, j) => { b += T(24, y + 22 + j * 19, ln, `z14 w8 k-${cols[i]}`); });
    tl.forEach((ln, j) => { b += T(24, y + 22 + (hl.length + j) * 19, ln, 'z14'); });
    y += rh + 8;
  });
  b += T(180, y + 18, 'Three different nights in the rules', 'am z14 w8');
  return { vb: [360, y + 30], body: b, alt: 'Cards, one per rule. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Three different nights in the rules.' };
};
}
/* ---- content/school/_fig/cm_carb.js ---- */
{
/* FIG.cm_carb: the carburetor, the mixture and carburetor ice (lesson carburetor-mixture-and-carb-ice), built up one
   part at a time. Colours: cyan the incoming air, sblue the fuel, amber the warning and heat, green correct, the ice a
   pale cyan, the rest ink. Modes: 'ask' (a glide at reduced power on a humid 60 °F day, then the throttle goes forward
   and the rpm stays low), 'solved' (ice in the venturi and on the throttle valve, built while the power was low),
   'carb' (PHAK Figure 7-10 laid on its side: air through the filter and the venturi, fuel drawn up the main jet from the
   float chamber, the float's needle valve, the throttle valve), 'mix' (sea level, high altitude and back down: the air
   thins, the fuel does not), 'ice' (Figure 7-11: the venturi cooled up to 70 °F, ice in the throat and on the throttle
   valve, the pack's 100 °F to 30 °F example), 'chart' (Figure 7-12: high icing potential below 70 °F above 80 percent
   humidity, icing possible up to 100 °F and down to 50 percent, and the first sign by propeller), 'heat' (rpm after full
   carburetor heat on a fixed-pitch propeller: with ice it drops and then rises, without ice it drops and stays).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (partial heat, then heat
   taken off while the engine is still rough). */
FIG.cm_carb = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const arcD = (cx, cy, r, d1, d2) => {
    const [x1, y1] = pol(cx, cy, r, d1), [x2, y2] = pol(cx, cy, r, d2);
    return `M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${Math.abs(d2 - d1) > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`;
  };
  /* A tachometer: needle at deg (0 = up, clockwise positive), an optional dashed ghost where it was expected. */
  const dial = (cx, cy, r, deg, label, ghost) => {
    let g = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    g += P(arcD(cx, cy, r - 6, -40, 70), 'k-none s-green', ' fill="none" stroke-width="5"');
    if (ghost != null) { const [gx, gy] = pol(cx, cy, r - 10, ghost); g += L(cx, cy, gx, gy, 's-muted', 2, ' stroke-dasharray="3 3"'); }
    const [nx, ny] = pol(cx, cy, r - 10, deg);
    g += L(cx, cy, nx, ny, 's-ink', 2.6, ' stroke-linecap="round"') + Ci(cx, cy, 3.5, 'k-ink');
    if (label) g += T(cx, cy + r * .55, label, 'am z14 w7 mono k-muted');
    return g;
  };
  /* The carburetor's body laid on its side: air flows left to right, the venturi throat at x 180. */
  const TOP = 'M20 40 H120 C150 40 160 62 180 62 C200 62 210 40 240 40 H340';
  const BOT = 'M20 120 H120 C150 120 160 98 180 98 C200 98 210 120 240 120 H340';
  const body = () => P(TOP, 'k-none s-ink', ' fill="none" stroke-width="2.4"') + P(BOT, 'k-none s-ink', ' fill="none" stroke-width="2.4"');
  const valve = (deg, iced) => {
    const [a, c] = pol(282, 80, 30, deg), [d, e] = pol(282, 80, 30, deg + 180);
    let g = '';
    if (iced) g += L(a, c, d, e, 's-cyan', 10, ' stroke-linecap="round" opacity=".45"');
    return g + L(a, c, d, e, 's-ink', 3, ' stroke-linecap="round"') + Ci(282, 80, 4, 'k-ink');
  };
  const nozzle = (y0) => P(`M200 ${y0} V140 H180 V84`, 'k-none s-sblue', ' fill="none" stroke-width="3"')
    + Ci(188, 80, 2.2, 'k-sblue') + Ci(196, 76, 2, 'k-sblue') + Ci(196, 85, 2, 'k-sblue') + Ci(205, 80, 1.8, 'k-sblue');
  const ice = () => P('M150 52 C160 60 170 66 180 66 C190 66 200 62 210 52 C204 60 194 70 180 70 C166 70 156 62 150 52 Z', 'k-cyanlo s-cyan', ' stroke-width="1.6"')
    + P('M150 108 C160 100 170 94 180 94 C190 94 200 98 210 108 C204 100 194 90 180 90 C166 90 156 98 150 108 Z', 'k-cyanlo s-cyan', ' stroke-width="1.6"');

  if (mode === 'ask') {
    b += P('M20 40 C90 46 170 78 250 112', 'k-none s-muted', ' fill="none" stroke-width="2.4" stroke-dasharray="7 5"') + head(256, 115, 25, 'k-muted', 10);
    b += T(20, 24, 'Long glide at reduced power', 'z14 w7');
    b += R(234, 20, 118, 28, 'k-card s-line', 7, ' stroke-width="1.2"') + T(293, 39, '60 °F', 'am z14 w8 mono');
    b += R(234, 54, 118, 28, 'k-card s-line', 7, ' stroke-width="1.2"') + T(293, 73, 'Humidity 85%', 'am z14 w8 mono');
    b += dial(96, 178, 44, -30, 'RPM') + T(96, 242, 'In the glide', 'am z14 k-muted');
    b += arrow(150, 178, 200, 178, 'muted', 2, 8);
    b += dial(262, 178, 44, -22, 'RPM', 40) + T(262, 242, 'Throttle forward', 'am z14 k-muted');
    b += R(84, 256, 192, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 282, 'Why is the rpm low?', 'am z15 w8');
    return { vb: [360, 304], body: b, alt: 'A long glide at reduced power on a 60 °F day with 85 percent humidity. A tachometer shows the low rpm of the glide. After the throttle goes forward, a second tachometer shows the rpm still low, short of the dashed mark where it should be. A box asks why the rpm is low.' };
  }

  if (mode === 'solved') {
    b += body() + ice() + nozzle(128) + valve(40, true);
    b += arrow(4, 80, 40, 80, 'cyan', 2.4, 9) + arrow(312, 80, 352, 80, 'cyan', 2, 8, '4 4');
    b += T(180, 26, 'Ice in the venturi', 'am z14 w8 k-cyan');
    b += T(282, 140, 'Iced throttle valve', 'am z14 w7 k-cyan');
    b += R(8, 156, 344, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 176, 'Ice built while the power was low', 'am z14 w8');
    b += R(8, 194, 344, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 214, 'Apply full carburetor heat at once', 'am z14 w8');
    return { vb: [360, 232], body: b, alt: 'Inside the carburetor after the glide. Ice lines the venturi throat and coats the throttle valve, so less fuel-air mixture reaches the engine. The ice built while the power was low. The fix is full carburetor heat at once.' };
  }

  if (mode === 'carb') {
    b += body();
    for (let x = 36; x <= 48; x += 4) b += L(x, 42, x, 118, 's-muted', 1.4);
    b += arrow(2, 80, 30, 80, 'cyan', 2.4, 9) + arrow(70, 80, 126, 80, 'cyan', 2, 8) + arrow(306, 80, 352, 80, 'cyan', 2.4, 9);
    b += valve(40, false);
    /* needle 'seat' (the fix of the one review, 2026-12-17): the fuel opening stays at the bottom of the bowl, as PHAK 7
       says, and the needle's cone sits under its seat pointing up, so a rising float pulls it up into the opening. */
    const seat = f.needle === 'seat';
    if (seat) {
      b += R(130, 150, 100, 72, 'k-card s-ink', 6, ' stroke-width="1.8"') + R(132, 176, 96, 44, 'k-sblo', 4);
      b += L(132, 176, 228, 176, 's-sblue', 2);
      b += R(146, 166, 32, 14, 'k-card s-ink', 3, ' stroke-width="1.6"');
      b += R(155, 220, 14, 34, 'k-sblo') + L(155, 222, 155, 254, 's-sblue', 1.6) + L(169, 222, 169, 254, 's-sblue', 1.6);
      b += R(157, 218, 10, 6, 'k-card') + R(157, 218, 10, 6, 'k-sblo');
      b += L(148, 222, 158, 222, 's-ink', 3) + L(166, 222, 176, 222, 's-ink', 3);
      b += L(162, 180, 162, 236, 's-ink', 2) + P('M155 237 L169 237 L162 228 Z', 'k-ink');
      b += arrow(162, 274, 162, 250, 'sblue', 2.4, 8);
    } else {
      b += R(130, 150, 100, 72, 'k-card s-ink', 6, ' stroke-width="1.8"') + R(132, 176, 96, 44, 'k-sblo', 4);
      b += L(132, 176, 228, 176, 's-sblue', 2);
      b += R(146, 166, 32, 14, 'k-card s-ink', 3, ' stroke-width="1.6"');
      b += L(162, 180, 162, 216, 's-ink', 2) + P('M156 216 L168 216 L162 224 Z', 'k-ink');
      b += L(162, 224, 162, 236, 's-sblue', 3) + arrow(162, 254, 162, 238, 'sblue', 2.4, 8);
    }
    b += nozzle(206);
    b += T(42, 30, 'Filter', 'am z14 w7');
    b += T(180, 30, 'Venturi: low pressure', 'am z14 w8');
    b += T(352, 30, 'To the engine', 'ae z14 w7 k-cyan');
    b += T(4, 138, 'Air in', 'z14 w7 k-cyan');
    b += T(176, 144, 'Main jet', 'ae z14 w7 k-sblue halo');
    b += T(282, 140, 'Throttle valve', 'am z14 w7');
    b += T(238, 172, 'Float chamber', 'z14 w7');
    b += T(238, 192, 'Float on the fuel', 'z14 k-muted');
    if (seat) {
      b += T(148, 240, 'Needle valve', 'ae z14 w7');
      b += T(176, 270, 'Fuel in', 'z14 w7 k-sblue');
      return { vb: [360, 282], body: b, alt: 'A float-type carburetor on its side. Outside air comes in at the left through a filter and flows through the venturi, a narrow throat with low pressure. Below it, fuel fills a float chamber. Fuel comes in through an opening at the bottom of the chamber. A float rides on the fuel, and its needle hangs down through the opening with a cone under it. As the fuel rises, the float pulls the cone up into the opening and closes it, so more fuel comes in only when the level drops. The low pressure draws fuel up the main jet into the throat, where it mixes with the air. The throttle valve after the venturi sets how much mixture goes on to the engine.' };
    }
    b += T(152, 252, 'Needle valve', 'ae z14 w7');
    b += T(172, 252, 'Fuel in', 'z14 w7 k-sblue');
    return { vb: [360, 262], body: b, alt:'A float-type carburetor on its side. Outside air comes in at the left through a filter and flows through the venturi, a narrow throat with low pressure. Below it, fuel fills a float chamber, and a float riding on the fuel works a needle valve that lets more fuel in only when the level drops. The low pressure draws fuel up the main jet into the throat, where it mixes with the air. The throttle valve after the venturi sets how much mixture goes on to the engine.' };
  }

  if (mode === 'mix') {
    const C = [['Sea level', 20, 34, 'green', 'Full rich', 'Correct mix'], ['High altitude', 8, 34, 'amber', 'Too rich', 'Lean it'],
      ['Back down', 20, 20, 'amber', 'Too lean', 'Enrich it']];
    const R0 = rng(7);
    C.forEach(([name, dots, fuel, col, s1, s2], i) => {
      const x = 6 + i * 118;
      b += card(x, 6, 112, 232, col === 'green' ? 'k-card s-green' : 'k-card s-line');
      b += T(x + 56, 28, name, 'am z14 w8');
      b += R(x + 10, 42, 56, 96, 'k-card s-cyan', 6, ' stroke-width="1.4"');
      for (let k = 0; k < dots; k++) b += Ci(x + 16 + R0() * 44, 48 + R0() * 84, 3, 'k-cyan');
      b += R(x + 76, 42, 26, 96, 'k-card s-line', 6, ' stroke-width="1.2"') + R(x + 76, 138 - fuel * 2, 26, fuel * 2, 'k-sblo s-sblue', 4, ' stroke-width="1.4"');
      b += T(x + 38, 158, 'Air', 'am z14 k-muted') + T(x + 89, 158, 'Fuel', 'am z14 k-muted');
      b += R(x + 8, 172, 96, 56, `k-${col}lo s-${col}`, 8, ' stroke-width="1.4"');
      b += T(x + 56, 196, s1, 'am z14 w8') + T(x + 56, 216, s2, 'am z14');
    });
    b += arrow(110, 90, 128, 90, 'muted', 1.8, 7) + arrow(228, 90, 246, 90, 'muted', 1.8, 7);
    b += T(180, 260, 'The air thins with height, the fuel does not', 'am z14 w7');
    return { vb: [360, 272], body: b, alt: 'The mixture at three heights. At sea level, dense air and the fuel flow make the correct mix with the mixture at full rich. At high altitude the air is thinner but the fuel is the same, so the mix is too rich and you lean it. Back down low, the air is dense again while the fuel is still leaned, so the mix is too lean and you enrich it.' };
  }

  if (mode === 'ice') {
    b += body() + ice() + nozzle(128) + valve(40, true);
    b += arrow(2, 80, 40, 80, 'cyan', 2.4, 9) + arrow(312, 80, 352, 80, 'cyan', 2, 8, '4 4');
    b += T(180, 26, 'Pressure drops, fuel evaporates', 'am z14 w8');
    b += T(4, 144, 'Outside air 100 °F', 'z14 w7');
    b += T(180, 170, 'In the venturi 30 °F', 'am z15 w8 k-cyan');
    b += T(180, 190, 'Up to 70 °F colder', 'am z14 k-muted');
    b += T(352, 144, 'Ice on the valve', 'ae z14 w7 k-cyan');
    b += R(8, 204, 344, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 224, 'The ice chokes the fuel-air flow', 'am z14 w8');
    return { vb: [360, 242], body: b, alt: 'Ice forming inside a carburetor. The air speeds up in the venturi, its pressure drops and the fuel evaporates, so the throat gets up to 70 °F colder than the outside air. With 100 °F outside, the venturi can be 30 °F. Moisture freezes in the throat and on the throttle valve, and the ice chokes the flow of fuel-air mixture to the engine.' };
  }

  if (mode === 'chart') {
    const X = t => 60 + (t - 20) * 3.5, Y = h => 30 + (100 - h) * 2.8;
    b += R(X(20), Y(100), X(100) - X(20), Y(50) - Y(100), 'k-amberlo');
    b += R(X(20), Y(100), X(70) - X(20), Y(80) - Y(100), 'k-amber', 0, ' opacity=".55"');
    b += L(X(20), Y(50), X(100), Y(50), 's-ink', 1.6) + L(X(20), Y(50), X(20), Y(100), 's-ink', 1.6);
    [[20, '20 °F', 'am'], [32, '32 °F', 'am'], [70, '70 °F', 'am'], [100, '100 °F', 'ae']].forEach(([t, s, a]) => {
      b += L(X(t), Y(50), X(t), Y(50) + 5, 's-ink', 1.4) + T(X(t), Y(50) + 20, s, `${a} z14 mono`);
    });
    [[100, '100%'], [80, '80%'], [50, '50%']].forEach(([h, s]) => { b += L(X(20) - 5, Y(h), X(20), Y(h), 's-ink', 1.4) + T(X(20) - 8, Y(h) + 5, s, 'ae z14 mono'); });
    b += L(X(70), Y(100), X(70), Y(50), 's-muted', 1.2, ' stroke-dasharray="4 4"') + L(X(20), Y(80), X(100), Y(80), 's-muted', 1.2, ' stroke-dasharray="4 4"');
    b += T(X(45), Y(92) - 2, 'High icing', 'am z14 w8 halo') + T(X(45), Y(92) + 14, 'potential', 'am z14 w8 halo');
    b += T(X(85), Y(62), 'Icing possible', 'am z14 w7 halo');
    b += T(4, 18, 'Humidity', 'z14 w7 k-muted') + T(200, Y(50) + 40, 'Outside air temperature', 'am z14 w7 k-muted');
    b += card(6, 240, 170, 52) + card(184, 240, 170, 52);
    b += T(91, 261, 'Fixed pitch', 'am z14 w8') + T(91, 281, 'The rpm drops', 'am z14');
    b += T(269, 261, 'Constant speed', 'am z14 w8') + T(269, 281, 'Manifold pressure drops', 'am z14');
    return { vb: [360, 300], body: b, alt: 'A chart of carburetor icing by outside air temperature, from 20 to 100 °F, and relative humidity, from 50 to 100 percent. The darker area, below 70 °F with humidity above 80 percent, has high icing potential. The whole chart, up to 100 °F and down to 50 percent humidity, is shaded as icing possible. Below it, the first sign: on a fixed-pitch propeller the rpm drops, and on a constant-speed propeller the manifold pressure drops.' };
  }

  if (mode === 'heat') {
    const x0 = 44, x1 = 344, y0 = 24, y1 = 164, hx = 110;
    b += L(x0, y1, x1, y1, 's-ink', 1.6) + L(x0, y0, x0, y1, 's-ink', 1.6);
    b += T(x0 - 6, y0 + 10, 'RPM', 'ae z14 w7 mono k-muted') + T(x1, y1 + 20, 'Time', 'ae z14 k-muted');
    b += L(hx, y0, hx, y1, 's-amber', 1.6, ' stroke-dasharray="5 4"') + T(hx + 6, y0 + 10, 'Full heat on', 'z14 w7 k-amber');
    b += P(`M${x0} 82 H${hx} C${hx + 8} 82 ${hx + 10} 126 ${hx + 20} 126 C${hx + 70} 126 ${hx + 140} 92 ${x1} 84`, 'k-none s-cyan', ' fill="none" stroke-width="3"');
    b += P(`M${x0} 82 H${hx} C${hx + 8} 82 ${hx + 10} 106 ${hx + 20} 106 H${x1}`, 'k-none s-ink', ' fill="none" stroke-width="2.4" stroke-dasharray="7 4"');
    b += L(20, 196, 46, 196, 's-cyan', 3) + T(54, 201, 'Ice: a drop, then a slow rise as it melts', 'z14');
    b += L(20, 220, 46, 220, 's-ink', 2.4, ' stroke-dasharray="7 4"') + T(54, 225, 'No ice: a drop, then steady', 'z14');
    b += R(8, 238, 344, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 258, 'Leave it full hot until power returns', 'am z14 w8');
    return { vb: [360, 276], body: b, alt: 'The rpm on a fixed-pitch propeller after full carburetor heat goes on. With ice present, the rpm drops and then rises slowly as the ice melts. With no ice, the rpm drops and then stays steady. A box says to leave the heat full hot until normal power returns.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const knob = (x, y, frac, col) => R(x, y, 120, 10, 'k-card s-line', 5, ' stroke-width="1.2"') + R(x, y, 120 * frac, 10, `k-${col}lo`, 5)
      + Ci(x + 120 * frac, y + 5, 9, `k-card s-${col}`, ' stroke-width="2.4"') + T(x, y + 30, 'Cold', 'z14 k-muted') + T(x + 120, y + 30, 'Full hot', 'ae z14 k-muted');
    const draw = [
      (x, y) => knob(x + 14, y + 10, .5, 'amber') + T(x + 74, y + 66, 'Ice keeps growing', 'am z14 k-cyan'),
      (x, y) => knob(x + 14, y + 10, 0, 'amber') + arrow(x + 128, y - 4, x + 34, y - 4, 'amber', 2, 8) + T(x + 74, y + 66, 'Too soon: still rough', 'am z14 k-amber')
    ];
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 150 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, 'k-card s-amber');
      wrapT(r[0], 146, 15, true).slice(0, 2).forEach((ln, k) => { b += T(x + 12, 28 + k * 18, ln, 'z15 w8'); });
      b += draw[i](x + 4, 72);
      lines[i].forEach((ln, k) => { b += T(x + 12, 170 + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/da_ias.js ---- */
{
/* FIG.da_ias: for lesson density-altitude. The same indicated airspeed on a standard day at sea level and on a hot,
   high day: the airspeed indicator reads the same, the true airspeed is higher and the climb is weaker (AWH 8-14,
   PHAK 11-8). Bars only, no numbers: the pack gives none for this comparison. */
FIG.da_ias = () => {
  let b = T(94, 22, 'Standard sea level', 'am z14 w7 k-blue') + T(266, 22, 'Hot, high field', 'am z14 w7 k-amber');
  const rows = [['Indicated airspeed', 50, 100, 100], ['True airspeed', 104, 100, 130], ['Climb', 158, 110, 60]];
  rows.forEach(([t, y, a, h]) => {
    b += T(180, y, t, 'am z14 k-muted');
    b += R(24, y + 10, 140, 14, 'k-mutedlo', 7) + R(24, y + 10, a, 14, 'k-blue', 7);
    b += R(196, y + 10, 140, 14, 'k-mutedlo', 7) + R(196, y + 10, h, 14, 'k-amber', 7);
  });
  b += T(180, 214, 'Same reading, faster over the ground', 'am z14 w7 k-ink');
  return { vb: [360, 226], body: b, alt: 'The same airplane at the same indicated airspeed, at standard sea level and at a hot, high field. The indicated airspeed bars match. At the hot, high field the true airspeed bar is longer and the climb bar is shorter.' };
};
}
/* ---- content/school/_fig/dg_air.js ---- */
{
/* FIG.dg_air: drag, glide and ground effect (lesson drag-and-ground-effect). Airplanes fly to the right. Colours: amber
   induced drag and the wingtip vortices that cause it, ink parasite drag, accent the total drag and L/D max, light blue
   lower pressure, green lift, the rest ink. Modes: 'ask' (an airplane flaring with extra speed and the power at idle,
   floating on above the runway: why?), 'solved' (the same flare inside one wingspan, small vortices, less induced drag),
   'parasite' (form, interference and skin friction, and parasite drag rising with the square of the airspeed),
   'induced' (the wing from behind: higher pressure below spills around the tips into vortices, the downwash behind),
   'curve' (parasite, induced and total drag against airspeed, the lowest point L/D max and best glide speed),
   'ground' (the airplane in the flare and the induced drag cut at one span, a quarter and a tenth of the span),
   'leave' (a soft-field takeoff: lift off, stay in ground effect and accelerate, then climb out of it). The trap passes
   the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, in and out of ground effect). */
FIG.dg_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const ground = (y, x1, x2) => R(x1 == null ? 8 : x1, y, (x2 == null ? 352 : x2) - (x1 == null ? 8 : x1), 8, 'k-ground', 3);
  /* A small wingtip vortex: a spiral of radius r about (x, y), turning clockwise (cw) or counterclockwise. */
  const vortex = (x, y, r, cw, cls) => {
    const k = cw ? 1 : -1;
    let d = `M${f1(x + r)} ${f1(y)}`;
    for (let i = 1; i <= 18; i++) {
      const a = i / 18 * Math.PI * 3.2, rr = r * (1 - i / 22);
      d += ` L${f1(x + rr * Math.cos(a))} ${f1(y + k * rr * Math.sin(a))}`;
    }
    return P(d, cls || 'k-none s-amber', ' fill="none" stroke-width="2" stroke-linecap="round"');
  };

  if (mode === 'ask') {
    b += ground(204);
    b += P('M14 40 C70 100 110 156 160 170 C200 180 280 182 344 182', 'k-none s-muted', ' fill="none" stroke-width="2" stroke-dasharray="6 5"');
    b += head(344, 182, 0, 'k-muted', 10);
    b += sprite('c172s-side', 168, 174, 116, -6);
    b += R(14, 120, 112, 30, 'k-card s-line', 8, ' stroke-width="1.2"') + T(70, 140, 'Extra speed', 'am z14 w8');
    b += T(250, 160, 'Power at idle', 'am z14 w7 k-muted');
    b += R(200, 14, 152, 64, 'k-amberlo s-amber', 10, ' stroke-width="1.6"');
    b += T(276, 40, 'Why does it', 'am z15 w8') + T(276, 62, 'keep floating?', 'am z15 w8 k-amber');
    return { vb: [360, 220], body: b, alt: 'An airplane comes down the approach with extra speed and the power at idle. In the flare, just above the runway, its path flattens out and runs on and on along the runway. A box asks why it keeps floating.' };
  }

  if (mode === 'solved') {
    b += ground(204);
    b += sprite('c172s-side', 200, 180, 130, -5);
    b += L(40, 204, 40, 96, 's-amber', 2) + L(32, 96, 48, 96, 's-amber', 2);
    b += T(54, 108, 'One wingspan', 'z14 w8 k-amber halo');
    b += vortex(124, 176, 9, true) + vortex(108, 168, 6, true);
    b += T(150, 140, 'Smaller vortices', 'am z14 w7 k-amber halo');
    b += R(8, 222, 344, 34, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 244, 'Less drag: the speed bleeds off slowly', 'am z14 w8');
    return { vb: [360, 262], body: b, alt: 'The airplane in the flare, a few feet above the runway and well inside one wingspan of it. The ground blocks part of the airflow, so its wingtip vortices are small and its induced drag drops. With less drag and the power at idle, the extra speed bleeds off slowly and the airplane floats.' };
  }

  if (mode === 'parasite') {
    const cols = [['Form', 0], ['Interference', 1], ['Skin friction', 2]];
    cols.forEach(([name, i]) => {
      const x = 6 + i * 118, cx = x + 57;
      b += card(x, 6, 112, 130);
      b += T(cx, 28, name, 'am z14 w8');
      if (i === 0) {
        b += R(cx + 10, 46, 8, 60, 'k-ink');
        for (let k = 0; k < 3; k++) b += arrow(cx + 52, 56 + k * 20, cx + 24, 56 + k * 20, 'cyan', 1.8, 7);
        b += P(`M${cx + 8} 50 q-14 6 -10 18 q4 10 -12 12 M${cx + 8} 102 q-14 -6 -10 -18 q4 -10 -12 -12`, 'k-none s-muted', ' fill="none" stroke-width="1.8" stroke-linecap="round"');
      } else if (i === 1) {
        b += R(x + 14, 66, 84, 18, 'k-card s-ink', 9, ' stroke-width="1.6"');
        b += R(cx - 8, 44, 16, 62, 'k-card s-ink', 4, ' stroke-width="1.6"');
        b += P(`M${cx - 12} 62 q-8 -6 -14 0 q-4 6 4 8 M${cx + 12} 88 q8 6 14 0 q4 -6 -4 -8`, 'k-none s-muted', ' fill="none" stroke-width="1.8" stroke-linecap="round"');
      } else {
        b += R(x + 10, 106, 92, 8, 'k-ink', 2);
        [10, 20, 32, 46, 60].forEach((len, k) => { b += arrow(x + 16, 100 - k * 12, x + 16 + len + 14, 100 - k * 12, 'cyan', 1.6, 6); });
      }
      b += T(cx, 128, ['Shape', 'Wing root', 'Surface'][i], 'am z14 k-muted');
    });
    const x0 = 46, y0 = 246, W = 280, H = 84;
    b += L(x0, y0, x0 + W, y0, 's-ink', 1.4) + L(x0, y0, x0, y0 - H - 4, 's-ink', 1.4);
    let d = '';
    for (let i = 0; i <= 20; i++) { const t = i / 20; d += (i ? ' L' : 'M') + f1(x0 + t * W) + ' ' + f1(y0 - t * t * H); }
    b += P(d, 'k-none s-ink', ' fill="none" stroke-width="3"');
    b += T(x0 + W, y0 + 18, 'Airspeed', 'ae z14 w7');
    b += T(x0 + 8, y0 - H + 4, 'Parasite drag', 'z14 w8');
    b += T(x0 + 8, y0 - H + 22, 'grows with speed squared', 'z14 k-muted');
    return { vb: [360, 270], body: b, alt: 'Three cards show the three kinds of parasite drag. Form drag: air swirls behind a flat plate. Interference drag: eddies where the wing meets the fuselage. Skin friction: the air right on the surface barely moves and each layer above moves faster. Below, a graph shows parasite drag rising with the square of the airspeed.' };
  }

  if (mode === 'induced') {
    const y = 104;
    b += R(36, y - 4, 288, 8, 'k-ink', 4);
    b += Ci(180, y, 15, 'k-card s-ink', ' stroke-width="1.8"');
    b += T(180, y - 52, 'Lower pressure on top', 'am z14 w8 k-sblue');
    b += R(102, y + 26, 156, 26, 'k-amberlo s-amber', 8, ' stroke-width="1.2"') + T(180, y + 44, 'Higher pressure below', 'am z14 w8');
    b += P(`M60 ${y + 18} C40 ${y + 22} 22 ${y + 8} 26 ${y - 10}`, 'k-none s-amber', ' fill="none" stroke-width="2.2"') + head(28, y - 14, -80, 'k-amber', 9);
    b += P(`M300 ${y + 18} C320 ${y + 22} 338 ${y + 8} 334 ${y - 10}`, 'k-none s-amber', ' fill="none" stroke-width="2.2"') + head(332, y - 14, -100, 'k-amber', 9);
    b += vortex(30, y - 34, 16, true) + vortex(330, y - 34, 16, false);
    b += T(14, 30, 'Vortex', 'z14 w8 k-amber') + T(346, 30, 'Vortex', 'ae z14 w8 k-amber');
    for (let i = 0; i < 4; i++) b += arrow(96 + i * 56, y + 74, 96 + i * 56, y + 106, 'ink', 2, 8);
    b += T(180, y + 128, 'Downwash behind the wing', 'am z14 w7');
    b += T(180, 16, 'The wing seen from behind', 'am z14 k-muted');
    return { vb: [360, 244], body: b, alt: 'The wing seen from behind. The pressure is higher under the wing and lower on top, so air spills around each wingtip from below to above. That flow spins into a vortex at each tip, and behind the wing the air is pushed down, the downwash that causes induced drag.' };
  }

  if (mode === 'curve') {
    const x0 = 46, y0 = 214, W = 290, H = 176, t0 = .24, X = t => x0 + (t - t0) / (1 - t0) * W, Y = v => y0 - v / 1.12 * H;
    const par = t => t * t, ind = t => .06 / (t * t), tot = t => par(t) + ind(t);
    const line = (fn, from) => { let d = ''; for (let i = 0; i <= 40; i++) { const t = (from || t0) + i / 40 * (1 - (from || t0)); d += (i ? ' L' : 'M') + f1(X(t)) + ' ' + f1(Y(fn(t))); } return d; };
    b += L(x0, y0, x0 + W, y0, 's-ink', 1.6) + L(x0, y0, x0, y0 - H - 6, 's-ink', 1.6);
    b += T(x0 + W, y0 + 38, 'Airspeed', 'ae z14 w7');
    b += T(x0 - 16, y0 - H / 2, 'Drag', 'am z14 w7', ` transform="rotate(-90 ${x0 - 16} ${y0 - H / 2})"`);
    b += P(line(par), 'k-none s-ink', ' fill="none" stroke-width="2.4" stroke-dasharray="7 5"');
    b += P(line(ind, .25), 'k-none s-amber', ' fill="none" stroke-width="2.4" stroke-dasharray="7 5"');
    b += P(line(tot, .25), 'k-none s-acc', ' fill="none" stroke-width="3.4"');
    const tm = Math.pow(.06, .25);
    b += L(X(tm), Y(tot(tm)), X(tm), y0, 's-acc', 1.8, ' stroke-dasharray="4 4"');
    b += Ci(X(tm), Y(tot(tm)), 5.5, 'k-acc');
    b += T(X(tm), Y(tot(tm)) - 14, 'L/D max', 'am z14 w8 k-acc halo');
    b += T(X(tm), y0 + 20, 'Best glide speed', 'am z14 w8 k-acc');
    b += T(X(.31), Y(ind(.31)) - 8, 'Induced', 'z14 w8 k-amber halo');
    b += T(X(.95), Y(par(.95)) + 26, 'Parasite', 'ae z14 w8 halo');
    b += T(X(.84), Y(tot(.84)) - 14, 'Total', 'ae z14 w8 k-acc halo');
    return { vb: [360, 262], body: b, alt: 'A graph of drag against airspeed. Induced drag is high at low airspeed and falls as airspeed rises. Parasite drag is low at low airspeed and rises with the square of the airspeed. Their sum, the total drag, dips to a minimum at one airspeed: L/D max, where best glide speed lies.' };
  }

  if (mode === 'ground') {
    const gy = 226, span = 160;
    b += ground(gy);
    b += sprite('c172s-side', 96, gy - 22, 110, -4);
    const rows = [[1, '1 span: 1.4%', 's-muted'], [.25, '1/4 span: about 25%', 's-amber'], [.1, '1/10 span: about 50%', 's-amber']];
    rows.forEach(([k, t, c]) => {
      const y = gy - span * k;
      b += L(160, y, 352, y, c, 1.6, ' stroke-dasharray="5 4"');
      b += T(352, y - 6, t, 'ae z14 w8 ' + (k === 1 ? 'k-muted' : 'k-amber') + ' halo');
    });
    b += L(24, gy, 24, gy - span, 's-ink', 1.6) + L(16, gy - span, 32, gy - span, 's-ink', 1.6);
    b += T(14, 36, 'Induced drag cut', 'z14 w8') + T(14, 54, 'at each height', 'z14 k-muted');
    return { vb: [360, 244], body: b, alt: 'An airplane in the flare just above the runway. Dashed lines mark three heights. At one wingspan above the surface, induced drag is only 1.4 percent lower. At a quarter of the span it is about 25 percent lower, and at a tenth of the span about 50 percent lower.' };
  }

  if (mode === 'leave') {
    /* ias: the label on two lines, clear of the climbing airplane, and the fourth change on leaving ground effect
       (the indicated airspeed rises) in the list. */
    const gy = 222, top = 108, ias = !!f.ias;
    b += R(8, top, 344, gy - top, 'k-mutedlo', 6);
    b += ground(gy);
    if (ias) b += T(16, top + 20, 'Ground effect,', 'z14 w7 k-muted') + T(16, top + 38, 'up to one wingspan', 'z14 w7 k-muted');
    else b += T(16, top + 20, 'Ground effect, up to one wingspan', 'z14 w7 k-muted');
    b += P(`M14 ${gy - 8} L84 ${gy - 8} C110 ${gy - 8} 120 ${gy - 26} 150 ${gy - 26} L210 ${gy - 26} C250 ${gy - 26} 290 ${gy - 100} 344 ${gy - 170}`, 'k-none s-muted', ' fill="none" stroke-width="2" stroke-dasharray="6 5"');
    b += head(344, gy - 170, -52, 'k-muted', 10);
    b += sprite('c172s-side', 150, gy - 26, 74, 0);
    b += T(150, gy - 50, 'Stay low, accelerate', 'am z14 w8 halo');
    b += sprite('c172s-side', 268, gy - 108, 74, -18);
    const list = ['More angle of attack', 'More induced drag', 'Pitch-up tendency'].concat(ias ? ['Higher indicated airspeed'] : []);
    const y0 = ias ? 22 : 26, dy = ias ? 19 : 20;
    b += T(14, y0, 'Climbing out of it:', 'z14 w8');
    list.forEach((t, k) => { b += T(14, y0 + dy * (k + 1), t, 'z14 k-amber'); });
    return { vb: [360, 240], body: b, alt: 'A soft-field takeoff. The airplane lifts off at a low airspeed and stays within one wingspan of the runway while it accelerates. Then it climbs out of ground effect, where it needs more angle of attack, has more induced drag and tends to pitch up' + (ias ? ', and its indicated airspeed rises.' : '.') };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => ground(y + 62, x + 8, x + 156) + sprite('c172s-side', x + 84, y + 50, 92, -4) + vortex(x + 30, y + 50, 6, true),
      (x, y) => ground(y + 62, x + 8, x + 156) + sprite('c172s-side', x + 90, y + 14, 92, -8) + vortex(x + 34, y + 20, 13, true)
        + L(x + 150, y + 62, x + 150, y + 22, 's-muted', 1.4, ' stroke-dasharray="3 3"')
    ];
    let h = 0;
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 118 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-amber' : 'k-card s-line');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 40);
      lines[i].forEach((ln, k) => { b += T(x + 12, 132 + k * 18, ln, 'z14'); });
      h = Math.max(h, hh);
    });
    return { vb: [360, h + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/ed_air.js ---- */
{
/* FIG.ed_air: the emergency descent (lesson emergency-descent).
   Modes: 'ask' (smoke in the cabin at 8,000 feet, and a question), 'solved' (the same, answered: a descending turn at
   idle power in a 30 to 45 degree bank, looking below), 'why' (the three classic reasons: fire, severe smoke, a loss of
   cabin pressure), 'bank' (the immediate actions as four cards), 'speed' (the fastest speed the limits allow, below VNE,
   and the gear, flap and turbulence limits), 'recover' (seen from the side: the level-off started above the target
   altitude, with a landing area in view). The trap passes the lesson's trap object, which has rows: with no mode it
   draws 'trap' (two cards, one per row). */
FIG.ed_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const g = 184;
  const smoke = (x, y) => [[0, 0, 7], [-12, -6, 8], [-26, -10, 9]].map(([dx, dy, r]) => Ci(x + dx, y + dy, r, 'k-muted', ' opacity=".5"')).join('');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += L(6, g, 354, g, 's-line', 2);
    b += R(250, g - 5, 90, 7, ok ? 'k-green' : 'k-ground', 2);
    b += sprite('c172s-side', 70, 52, 76, ok ? 14 : 0);
    b += smoke(40, 40);
    b += T(10, 18, '8,000 ft', 'z14 w8 k-amber');
    if (!ok) {
      b += T(250, 60, 'Smoke in the cabin', 'am z14 w8 k-amber');
      b += T(250, 100, 'How do you get', 'am z14') + T(250, 118, 'down fast?', 'am z14');
      return { vb: [360, 214], body: b, alt: 'A small airplane at 8,000 feet with smoke trailing from it. Smoke is filling the cabin, and the pilot needs to get down fast.' };
    }
    b += P(`M96 64 C190 70 230 96 190 118 C150 140 170 160 250 ${g - 8}`, 'k-none s-green', ' stroke-width="2.4"');
    b += T(250, 40, 'Bank 30 to 45°', 'am z14 w8 k-green');
    b += T(250, 58, 'power at idle', 'am z14 k-green');
    b += T(116, 140, 'Look below', 'ae z14 w8 k-acc') + T(116, 158, 'in the turn', 'ae z14 k-acc');
    b += T(296, 128, 'Below VNE', 'am z14 w8 k-amber');
    b += T(296, g + 22, 'Landing area', 'am z14');
    return { vb: [360, 214], body: b, alt: 'The same airplane, answered. It descends in a turn with a 30 to 45 degree bank and the power at idle. The turn lets the pilot look below for traffic, the speed stays below VNE, and a landing area is in view.' };
  }

  if (mode === 'why' || mode === 'bank') {
    const rows = mode === 'why'
      ? [['Fire', 'An uncontrollable fire on board'], ['Severe smoke', 'Smoke filling the cabin'], ['Lost pressure', 'A sudden loss of cabin pressure']]
      : [['Clear the area', 'Turn, and look below for traffic'], ['Bank 30 to 45°', 'Keeps positive G on the airplane'],
        ['Power to idle', 'Propeller to low pitch, as a brake'], ['Gear and flaps', 'As the manufacturer recommends']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, mode === 'why' ? 'k-amber' : (i ? 'k-acc' : 'k-green'), 3);
      b += T(26, y + 15, mode === 'why' ? k : `${i + 1}. ${k}`, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    if (mode === 'why') {
      b += T(180, 146, 'At altitude, hypoxia is the main danger', 'am z14 w8 k-amber');
      return { vb: [360, 158], body: b, alt: 'Three reasons for an emergency descent: an uncontrollable fire on board, severe smoke filling the cabin, and a sudden loss of cabin pressure. At altitude, hypoxia is the main danger.' };
    }
    return { vb: [360, 168], body: b, alt: 'Four immediate actions. One, clear the area: turn and look below for traffic. Two, bank 30 to 45 degrees to keep positive G. Three, power to idle and the propeller to low pitch, so it acts as a brake. Four, gear and flaps as the manufacturer recommends.' };
  }

  if (mode === 'speed') {
    b += R(14, 40, 332, 22, 'k-card s-line', 6, ' stroke-width="1.2"');
    b += R(214, 40, 92, 22, 'k-green', 6, ' opacity=".55"');
    b += L(306, 30, 306, 72, 's-amber', 3);
    b += T(306, 22, 'VNE', 'am z14 w8 mono k-amber');
    b += T(260, 90, 'Fastest the limits allow', 'am z14 w8 k-green');
    b += arrow(40, 51, 200, 51, 'muted', 2, 9);
    b += T(24, 90, 'Airspeed', 'z14 k-muted');
    [['Gear down', 'stay below VLE'], ['Flaps down', 'stay below VFE'], ['Turbulence', 'stay below VA']].forEach(([k, v], i) => {
      const y = 108 + i * 30;
      b += card(8, y, 344, 26);
      b += T(20, y + 18, k, 'z14 w8') + T(340, y + 18, v, 'ae z14 k-acc');
    });
    return { vb: [360, 206], body: b, alt: 'An airspeed bar. The descent is flown at the fastest speed the limits allow, just below the never-exceed speed, VNE. With the gear down, stay below VLE. With the flaps down, stay below VFE. In turbulence, stay below VA.' };
  }

  if (mode === 'recover') {
    const lvl = 132;
    b += L(6, g, 354, g, 's-line', 2);
    b += R(226, g - 5, 110, 7, 'k-green', 2);
    b += T(281, g + 22, 'Landing area in view', 'am z14');
    b += L(6, lvl, 354, lvl, 's-acc', 1.4, ' stroke-dasharray="6 5"');
    b += T(350, lvl - 8, 'Target altitude', 'ae z14 k-acc');
    b += P(`M20 30 C70 60 110 96 140 112 C160 124 180 ${lvl} 220 ${lvl} H330`, 'k-none s-green', ' stroke-width="2.4"');
    b += Ci(140, 112, 5, 'k-amber');
    b += T(150, 92, 'Start the level-off early', 'z14 w8 k-amber');
    b += T(20, 160, 'Level off within 100 ft', 'z14 w8');
    return { vb: [360, 214], body: b, alt: 'The descent seen from the side. The pilot starts the level-off well above the target altitude, so the airplane levels within 100 feet of it, with a landing area in view below.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 86 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Fast, but inside the limits', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Fast, but inside the limits.' };
};
}
/* ---- content/school/_fig/ef_air.js ---- */
{
/* FIG.ef_air: the engine failure and the emergency landing (lesson engine-failure-and-emergency-landing).
   Modes: 'ask' (the engine quits, a near field and a better field that looks just out of reach, and a question),
   'solved' (the same, answered: best glide reaches the near field, a raised nose lands short), 'glide' (the first
   actions: best glide, trim, a field, the checklist), 'compare' (best glide flies farthest, minimum sink stays up
   longest), 'field' (seen from above: wires along the road, smoke for the wind, a final over open ground), 'approach'
   (seen from above: the key position, a base you can move, an aim point past the near edge), 'radio' (the MAYDAY call
   and squawk 7700). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   one per row). */
FIG.ef_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const g = 176;
  const field = (x1, x2, cls) => R(x1, g - 5, x2 - x1, 7, cls || 'k-ground', 2);

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += L(6, g, 354, g, 's-line', 2);
    b += field(168, 236, ok ? 'k-green' : 'k-ground') + field(286, 350);
    b += T(202, g + 22, 'Near field', 'am z14');
    b += T(318, g + 22, 'Better field', 'am z14');
    b += sprite('c172s-side', 64, 46, 76, 6);
    if (!ok) {
      b += P(`M86 56 L236 ${g - 6}`, 'k-none s-line', ' stroke-width="1.6" stroke-dasharray="5 5"');
      b += T(64, 20, 'Engine quits', 'am z14 w8 k-amber');
      b += T(250, 92, 'The better field looks', 'am z14') + T(250, 110, 'just out of reach', 'am z14');
      return { vb: [360, 214], body: b, alt: 'A small airplane gliding after its engine quits. Its glide reaches a near field. A better field lies just beyond it and looks out of reach.' };
    }
    b += P(`M86 56 L228 ${g - 8}`, 'k-none s-green', ' stroke-width="2.4"');
    b += P(`M86 56 C110 44 128 70 150 ${g - 6}`, 'k-none s-amber', ' stroke-width="2" stroke-dasharray="6 4"');
    b += T(276, 92, 'Best glide', 'am z14 w8 k-green') + T(276, 110, 'reaches the field', 'am z14 k-green');
    b += T(124, 128, 'Nose up:', 'ae z14 w8 k-amber') + T(124, 146, 'lands short', 'ae z14 k-amber');
    return { vb: [360, 214], body: b, alt: 'The same glide. Held at best glide speed, the airplane reaches the near field. With the nose raised to stretch the glide, it slows, sinks faster and lands short.' };
  }

  if (mode === 'glide') {
    const rows = [['Pitch for best glide', 'Lower the nose, or slow to it first'], ['Trim', 'Take away the control pressures'],
      ['Pick a field', 'A general area first, then a spot'], ['Checklist', 'The manufacturer’s procedure, if time permits']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, i ? 'k-acc' : 'k-green', 3);
      b += T(26, y + 15, `${i + 1}. ${k}`, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    return { vb: [360, 168], body: b, alt: 'Four first actions. One, pitch for best glide: lower the nose, or slow to it first. Two, trim away the control pressures. Three, pick a field: a general area first, then a spot. Four, the manufacturer’s checklist, if time permits.' };
  }

  if (mode === 'compare') {
    b += L(6, g, 354, g, 's-line', 2);
    b += sprite('c172s-side', 40, 40, 60, 6);
    b += P(`M60 50 L338 ${g - 2}`, 'k-none s-green', ' stroke-width="2.4"');
    b += P(`M60 50 L214 ${g - 2}`, 'k-none s-acc', ' stroke-width="2.4" stroke-dasharray="7 4"');
    b += Ci(338, g - 2, 5, 'k-green') + Ci(214, g - 2, 5, 'k-acc');
    b += T(350, 120, 'Best glide:', 'ae z14 w8 k-green') + T(350, 138, 'the most distance', 'ae z14 k-green');
    b += T(150, 150, 'Minimum sink:', 'ae z14 w8 k-acc') + T(150, 168, 'the most time', 'ae z14 k-acc');
    b += T(180, 204, 'Tailwind: farther. Headwind: shorter.', 'am z14 w8');
    return { vb: [360, 214], body: b, alt: 'Two glides from the same height. At best glide speed the airplane travels the farthest. At the slower minimum sink speed it stays up longer but lands shorter. A tailwind carries a glide farther, and a headwind shortens it.' };
  }

  if (mode === 'field') {
    b += L(8, 30, 352, 30, 's-amber', 1.4);
    [24, 110, 196, 282].forEach(x => { b += Ci(x, 30, 4, 'k-amber'); });
    b += L(8, 46, 352, 46, 's-muted', 9);
    b += T(12, 18, 'Wires often run along a road', 'z14 w8 k-amber');
    b += R(110, 92, 180, 56, 'k-ground s-green', 6, ' stroke-width="2"');
    b += T(200, 125, 'Open field', 'am z14 w8');
    b += arrow(14, 120, 104, 120, 'green', 2.6);
    b += T(58, 106, 'Final', 'am z14 w8 k-green');
    b += R(326, 176, 10, 22, 'k-muted', 1);
    [[318, 166, 6], [302, 160, 7], [284, 156, 8]].forEach(([x, y, r]) => { b += Ci(x, y, r, 'k-muted', ' opacity=".55"'); });
    b += T(276, 194, 'Smoke shows the wind', 'ae z14 k-muted');
    b += T(180, 214, 'Land into the wind, over open ground', 'am z14 w8');
    return { vb: [360, 222], body: b, alt: 'A field seen from above. Power lines run along the road beside it. Smoke drifting from a chimney shows the wind. The final approach comes in over open ground, into the wind.' };
  }

  if (mode === 'approach') {
    b += R(120, 168, 180, 16, 'k-ground s-green', 3, ' stroke-width="1.6"');
    b += P('M316 56 H84 Q44 56 44 96 V136 Q44 176 84 176 H108', 'k-none s-green', ' stroke-width="2.4"');
    b += arrow(96, 176, 140, 176, 'green', 2.4);
    b += Ci(176, 56, 6, 'k-acc');
    b += T(176, 38, 'Key position', 'am z14 w8 k-acc');
    b += Ci(176, 176, 5, 'k-acc');
    b += T(176, 206, 'Aim past the near edge', 'am z14 w8 k-acc');
    b += T(80, 116, 'Base', 'z14 k-muted');
    b += T(208, 98, 'Too high? Slip,', 'z14') + T(208, 116, 'add flaps, or', 'z14') + T(208, 134, 'move the base out', 'z14');
    return { vb: [360, 214], body: b, alt: 'An approach to a field seen from above. The airplane reaches a key position abeam the field, then flies a base and final to an aim point past the near edge. Too high, you can slip, add flaps or move the base farther out.' };
  }

  if (mode === 'radio') {
    b += card(8, 8, 214, 150);
    b += T(115, 34, 'MAYDAY, MAYDAY,', 'am z15 w8 k-amber') + T(115, 54, 'MAYDAY', 'am z15 w8 k-amber');
    ['The problem', 'What you intend', 'The help you want'].forEach((t, i) => {
      b += Ci(28, 84 + i * 26, 4, 'k-acc') + T(40, 89 + i * 26, t, 'z14');
    });
    b += card(232, 8, 120, 150);
    b += T(292, 40, 'Squawk', 'am z14 k-muted');
    b += R(248, 58, 88, 44, 'k-none s-acc', 6, ' stroke-width="2"');
    b += T(292, 89, '7700', 'am z22 w8 mono k-acc');
    b += T(292, 132, 'and keep it set', 'am z14 k-muted');
    b += T(180, 184, 'Frequency in use first, then 121.5 MHz', 'am z14');
    b += T(180, 210, 'Keep flying the airplane first', 'am z15 w8 k-green');
    return { vb: [360, 222], body: b, alt: 'The distress call. Say MAYDAY three times, then the problem, what you intend and the help you want. Squawk 7700 and keep it set. Use the frequency in use first, then 121.5 MHz. Keep flying the airplane first.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Protect the cabin, not the airplane', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Protect the cabin, not the airplane.' };
};
}
/* ---- content/school/_fig/eg_air.js ---- */
{
/* FIG.eg_air: Class E and Class G (lesson class-e-and-g-airspace). Modes: 'ask' (a chart from above, a small airport with
   no tower inside a magenta band, the airplane over it at 1,000 ft AGL), 'solved' (the same place from the side: Class E
   from 700 ft AGL inside the band, the airplane in it), 'floors' (where Class E starts and ends, in most areas and where no
   base is charted), 'chart' (the three chart symbols for a Class E floor), 'forms' (a surface area, an extension, a
   transition area and an airway from the side), 'gear' (where Class E needs a transponder and ADS-B Out), 'pattern'
   (left turns at an airport with no operating tower), 'trap' (a dashed magenta line beside a magenta band). */
FIG.eg_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const band = (cx, cy, r, cls) => [.85, .6, .4, .22, .1].map((o, i) => Ci(cx, cy, r - i * 4, 'k-none ' + cls, ` stroke-width="4.4" opacity="${o}"`)).join('');
  const apt = (x, y) => Ci(x, y, 9, 'k-card s-smag', ' stroke-width="2.4"') + L(x - 6, y + 6, x + 6, y - 6, 's-smag', 3, ' stroke-linecap="round"');
  if (mode === 'ask') {
    b += R(0, 0, 360, 300, 'k-land', 10);
    b += band(180, 186, 96, 's-smag');
    b += apt(180, 186) + T(180, 222, 'Small airport, no tower', 'am z14 w7 halo hl');
    b += sprite('c172s-top', 206, 158, 30, 45);
    b += R(8, 8, 344, 56, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(18, 30, 'You fly over it at 1,000 ft AGL', 'z15 w8') + T(18, 52, 'Nothing else is charted above it', 'z14 k-muted');
    return { vb: [360, 300], body: b, alt: 'Chart-style map seen from above. A magenta shaded band rings a small airport with no tower, and nothing else is charted there. An airplane flies over the airport at 1,000 feet above the ground.' };
  }
  if (mode === 'solved') {
    const Y = a => 220 - a * .1;
    b += R(0, 20, 360, 200, 'k-classg');
    b += P(`M0 20 H360 V${Y(1200)} H270 V${Y(700)} H90 V${Y(1200)} H0 Z`, 'k-smlo');
    b += P(`M0 ${Y(1200)} H90 V${Y(700)} H270 V${Y(1200)} H360`, 'k-none s-smag', ' stroke-width="2"');
    b += R(0, 220, 360, 42, 'k-land') + L(0, 220, 360, 220, 's-ink', 2);
    b += T(180, 44, 'Inside the magenta band', 'am z14 k-muted');
    b += T(300, 70, 'Class E', 'am z16 w8 k-smag');
    b += sprite('c172s-side', 180, Y(1000), 44, 0);
    b += T(180, Y(1000) - 14, 'You, 1,000 ft AGL', 'am z14 w8 k-green halo hl');
    b += T(180, 196, 'Class G', 'am z15 w8') + T(45, 176, 'Class G', 'am z15 w8');
    b += T(8, Y(1200) - 6, '1,200 ft AGL', 'z14 k-muted') + T(262, Y(700) - 6, '700 ft AGL', 'ae z14 k-muted');
    b += Ci(180, 220, 5, 'k-ink') + T(180, 242, 'The airport', 'am z14 w7');
    b += T(354, 256, 'Not to scale', 'ae z14 k-muted');
    return { vb: [360, 262], body: b, alt: 'Side view of the same place, not to scale. Inside the magenta band, Class E starts at 700 feet above the ground, with Class G below it. Outside the band it starts at 1,200 feet. The airplane at 1,000 feet above the ground is in Class E.' };
  }
  if (mode === 'floors') {
    const yS = 262, yG = 236, y145 = 150, y18 = 100, y600 = 40, yTop = 14;
    b += R(96, y600, 256, y18 - y600, 'k-classa');
    b += R(96, yTop, 256, y600 - yTop, 'k-smlo');
    b += R(96, y18, 128, yG - y18, 'k-smlo') + R(96, yG, 128, yS - yG, 'k-classg');
    b += R(232, y18, 120, y145 - y18, 'k-smlo') + R(232, y145, 120, yS - y145, 'k-classg');
    b += L(96, y18, 352, y18, 's-ink', 1.4) + L(96, y600, 352, y600, 's-ink', 1.4);
    b += L(96, yG, 224, yG, 's-smag', 2) + L(232, y145, 352, y145, 's-smag', 2);
    b += L(90, yS, 356, yS, 's-ink', 2);
    for (const [t, y] of [['FL 600', y600], ['18,000 MSL', y18], ['14,500 MSL', y145], ['1,200 AGL', yG], ['Surface', yS]]) {
      b += L(90, y, 96, y, 's-muted', 1.4) + T(86, y + 5, t, 'ae z14 k-muted');
    }
    b += T(224, 32, 'Class E', 'am z15 w8 k-smag') + T(224, 76, 'Class A', 'am z16 w8');
    b += T(160, 172, 'Class E', 'am z16 w8 k-smag') + T(160, 254, 'Class G', 'am z14 w8');
    b += T(292, 130, 'Class E', 'am z16 w8 k-smag') + T(292, 212, 'Class G', 'am z16 w8');
    b += T(160, 284, 'Most areas', 'am z14 w7') + T(292, 284, 'No base shown', 'am z14 w7');
    b += T(8, 284, 'Not to scale', 'z14 k-muted');
    return { vb: [360, 294], body: b, alt: 'Two side-view columns of airspace, not to scale. In most areas Class G runs from the surface to 1,200 feet above the ground, and Class E from there up to 18,000 feet MSL. Where the chart shows no Class E base, Class G reaches up to 14,500 feet MSL and Class E starts there. Class A runs from 18,000 feet MSL to FL 600, and above FL 600 it is Class E again.' };
  }
  if (mode === 'chart') {
    const arc = (y, r) => { const k = r / 60, cy = y + 12 + 45.6; return `M${f1(57 - 39 * k)} ${f1(cy - 45.6 * k)} A${r} ${r} 0 0 1 ${f1(57 + 39 * k)} ${f1(cy - 45.6 * k)}`; };
    b += R(0, 0, 360, 196, 'k-land', 10);
    b += P(arc(30, 60), 's-smag', ' stroke-width="2.6" stroke-dasharray="7 5"');
    b += T(114, 32, 'Class E from the surface', 'z15 w7') + T(114, 51, 'dashed magenta line', 'z14 k-muted');
    [.8, .55, .36, .2, .09].forEach((o, i) => { b += P(arc(88, 60 - i * 2.5), 's-smag', ` stroke-width="2.6" opacity="${o}"`); });
    b += T(114, 90, 'Class E from 700 ft AGL', 'z15 w7') + T(114, 109, 'magenta band', 'z14 k-muted');
    [.8, .55, .36, .2, .09].forEach((o, i) => { b += P(arc(146, 60 - i * 2.5), 's-sblue', ` stroke-width="2.6" opacity="${o}"`); });
    b += T(114, 148, 'Class E from 1,200 ft AGL', 'z15 w7') + T(114, 167, 'blue band, Class G beside it', 'z14 k-muted');
    return { vb: [360, 196], body: b, alt: 'Three sectional chart symbols for the floor of Class E. A dashed magenta line marks Class E that starts at the surface. A magenta shaded band marks Class E that starts at 700 feet above the ground. A blue shaded band marks Class E that starts higher, usually at 1,200 feet, beside Class G.' };
  }
  if (mode === 'forms') {
    b += R(0, 30, 360, 180, 'k-classg');
    b += P('M0 30 H360 V90 H260 V140 H220 V210 H110 V140 H0 Z', 'k-smlo');
    b += P('M0 140 H110 M220 140 H260 V90 H360', 'k-none s-smag', ' stroke-width="2"');
    b += P('M110 140 V210 M170 140 V210 M220 140 V210', 'k-none s-smag', ' stroke-width="2" stroke-dasharray="6 4"');
    b += R(0, 210, 360, 46, 'k-land') + L(0, 210, 360, 210, 's-ink', 2);
    b += T(150, 62, 'Class E', 'am z16 w8 k-smag');
    b += T(55, 108, 'Transition', 'am z14 w8 k-smag') + T(55, 128, 'from 700 ft', 'am z14 k-smag');
    b += T(352, 52, 'Airway', 'ae z14 w8 k-smag') + T(352, 72, 'from 1,200 ft', 'ae z14 k-smag');
    b += T(140, 168, 'Surface', 'am z14 w8 k-smag') + T(140, 186, 'area', 'am z14 w8 k-smag');
    b += Ci(140, 210, 5, 'k-ink');
    b += T(195, 232, 'Extension', 'am z14 w7 k-smag') + L(195, 212, 195, 218, 's-smag', 1.4);
    b += T(55, 185, 'Class G', 'am z14 w8') + T(310, 160, 'Class G', 'am z14 w8');
    b += T(352, 250, 'Not to scale', 'ae z14 k-muted');
    return { vb: [360, 256], body: b, alt: 'Side view, not to scale. Around an airport, a Class E surface area starts at the ground, with an arrival extension beside it that also starts at the ground. Around them a transition area starts at 700 feet above the ground. Farther out, an airway starts at 1,200 feet. Class G lies under every Class E floor.' };
  }
  if (mode === 'gear') {
    b += R(0, 20, 360, 240, 'k-classg');
    b += P('M0 20 H360 V70 H308.8 L290 46 L271.2 70 H0 Z', 'k-smlo');
    b += L(0, 70, 360, 70, 's-ink', 1.6, ' stroke-dasharray="6 4"');
    b += P('M0 174 H180 L240 110 L290 46 L340 110 L360 130', 'k-none s-muted', ' stroke-width="1.4" stroke-dasharray="3 3"');
    b += P('M0 214 H180 L240 150 L290 86 L340 150 L360 170 V260 H0 Z', 'k-land');
    b += P('M0 214 H180 L240 150 L290 86 L340 150 L360 170', 'k-none s-ink', ' stroke-width="2"');
    b += T(130, 46, 'Transponder and ADS-B Out', 'am z14 w8');
    b += T(8, 64, '10,000 ft MSL', 'z14 w7 k-muted');
    b += T(8, 168, '2,500 ft AGL', 'z14 k-muted');
    b += L(290, 62, 290, 186, 's-muted', 1.2, ' stroke-dasharray="2 3"');
    b += T(352, 204, 'Within 2,500 ft AGL,', 'ae z14 w7') + T(352, 222, 'not required', 'ae z14 w7');
    b += T(100, 120, 'Class E below 10,000 MSL', 'am z14 k-muted') + T(100, 138, 'no transponder rule', 'am z14 k-muted');
    b += T(8, 250, 'Not to scale', 'z14 k-muted');
    return { vb: [360, 260], body: b, alt: 'Side view of Class E over flat land and a mountain, not to scale. The shaded area at and above 10,000 feet MSL needs a transponder with altitude reporting and ADS-B Out. Over the mountain peak, the airspace within 2,500 feet of the ground is left out, even above 10,000 feet MSL. Below 10,000 feet MSL there is no such rule in Class E.' };
  }
  if (mode === 'pattern') {
    b += R(0, 0, 360, 250, 'k-land', 10);
    b += R(110, 143, 140, 14, 'k-card s-ink', 2, ' stroke-width="1.6"');
    b += T(180, 182, 'Airport with no operating tower', 'am z14 w7 halo hl');
    b += P('M120 150 H300 V70 H60 V150 H100', 'k-none s-green', ' stroke-width="2.4" stroke-dasharray="7 5"');
    b += head(300, 100, 270, 'k-green', 11) + head(170, 70, 180, 'k-green', 11) + head(60, 120, 90, 'k-green', 11) + head(104, 150, 0, 'k-green', 11);
    b += sprite('c172s-top', 230, 70, 30, 270);
    b += T(180, 58, 'Downwind', 'am z14 w7 k-green halo hl');
    b += R(8, 200, 344, 42, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(180, 226, 'Every turn in the pattern is to the left', 'am z15 w8');
    return { vb: [360, 250], body: b, alt: 'An airport with no operating tower, seen from above, with its traffic pattern drawn in green. The airplane flies downwind and makes every turn to the left: onto base, onto final and to land.' };
  }
  /* mode 'trap' */
  b += R(8, 8, 166, 176, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 8, 166, 176, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += Ci(91, 86, 44, 'k-smlo s-smag', ' stroke-width="2.6" stroke-dasharray="7 5"') + apt(91, 86);
  b += T(91, 156, 'Dashed line', 'am z15 w8 k-smag') + T(91, 174, 'from the surface', 'am z14 k-muted');
  b += band(269, 86, 46, 's-smag') + apt(269, 86);
  b += T(269, 156, 'Magenta band', 'am z15 w8 k-smag') + T(269, 174, 'from 700 ft AGL', 'am z14 k-muted');
  return { vb: [360, 192], body: b, alt: 'Two airports side by side on a chart. On the left, a dashed magenta line marks Class E that starts at the surface. On the right, a magenta shaded band marks Class E that starts at 700 feet above the ground, with Class G below it.' };
};
}
/* ---- content/school/_fig/eh_sys.js ---- */
{
/* FIG.eh_sys: the electrical, hydraulic, landing gear and brake systems (lesson electrical-hydraulic-gear-and-brakes),
   built up one part at a time. Colours: amber the battery and its drain, green charging and the normal side, red a
   failure or an overload, sblue hydraulic pressure, cyan return fluid, acc the alternator, the rest ink. Modes: 'ask'
   (a 25 amp-hour battery: 5 amps for 5 hours, then 10 amps and a question mark), 'solved' (AFH chapter 18's three
   loads: 5 amps about 5 hours, 10 amps about 2 hours, 40 amps about 10 to 15 minutes), 'source' (the battery alone,
   then the engine-driven alternator, the master switch and the ground power plug, with the magnetos off the master),
   'bus' (the bus bar with a breaker for each circuit, the voltage regulator at about 14 volts for a 12-volt battery),
   'fail' (the alternator half of the master switch OFF, the ammeter on the minus side, loads shed), 'hyd' (PHAK
   Figure 7-36 in parts: reservoir, pump, filter, selector valve, relief valve and a double-acting cylinder), 'gear'
   (tricycle against tailwheel gear: where the CG sits against the main gear). The trap passes the lesson's trap object,
   which has rows: with no mode it draws 'trap' (small loads against the gear and flap motors on a weak battery; hl: 3
   lets a heading take three lines). 'source' with clear: 1 brings the wires in under the Master label and sets the
   Charges label clear of its arrow. */
FIG.eh_sys = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const box = (x, y, w, h, cls, label, tcls) => R(x, y, w, h, cls, 8, ' stroke-width="1.6"') + T(x + w / 2, y + h / 2 + 5, label, 'am z14 w8 ' + (tcls || ''));
  /* A battery: a body with two posts. */
  const batt = (x, y, w, label) => R(x, y + 6, w, 40, 'k-amberlo s-amber', 6, ' stroke-width="1.8"')
    + R(x + 10, y, 12, 6, 'k-amber') + R(x + w - 22, y, 12, 6, 'k-amber') + T(x + w / 2, y + 31, label, 'am z14 w8');
  /* A centre-zero ammeter: needle at deg (0 = straight up, minus to the left). */
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const ammeter = (cx, cy, r, deg) => {
    let g = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    for (let d = -60; d <= 60; d += 30) { const [a, c] = pol(cx, cy, r - 2, d), [e, h] = pol(cx, cy, r - 9, d); g += L(a, c, e, h, 's-ink', 1.6); }
    g += T(cx - r + 12, cy + 6, '-', 'am z16 w8') + T(cx + r - 12, cy + 6, '+', 'am z16 w8');
    const [nx, ny] = pol(cx, cy, r - 8, deg);
    g += L(cx, cy, nx, ny, deg < 0 ? 's-red' : 's-ink', 2.6, ' stroke-linecap="round"') + Ci(cx, cy, 3.5, 'k-ink');
    return g + T(cx, cy + r * .55, 'AMP', 'am z14 w7 mono k-muted');
  };
  /* A bar from x0 of length w (one time row). */
  const bar = (x0, y, w, cls) => R(x0, y, Math.max(w, 3), 20, cls, 4, ' stroke-width="1.4"');

  if (mode === 'ask' || mode === 'solved') {
    b += batt(10, 10, 112, '25 amp-hour');
    b += T(140, 38, 'One battery, different loads', 'z14 w7 k-muted');
    const x0 = 96, full = 250;                           /* full = 5 hours */
    const rows = mode === 'ask'
      ? [['5 amps', full, 'k-amberlo s-amber', 'About 5 hours'], ['10 amps', 0, '', '']]
      : [['5 amps', full, 'k-amberlo s-amber', 'About 5 hours'], ['10 amps', full * 2 / 5, 'k-amberlo s-amber', 'Only about 2 hours'],
         ['40 amps', full * 12.5 / 300, 'k-redlo s-red', 'About 10 to 15 minutes']];
    rows.forEach((r, i) => {
      const y = 76 + i * 46;
      b += T(x0 - 10, y + 15, r[0], 'ae z14 w8');
      if (r[1]) {
        b += bar(x0, y, r[1], r[2]);
        b += T(r[1] > 120 ? x0 + 8 : x0 + r[1] + 8, r[1] > 120 ? y + 15 : y + 15, r[3], 'z14 w7');
      } else {
        b += R(x0, y, full, 20, 'k-none s-muted', 4, ' stroke-width="1.4" stroke-dasharray="5 4"');
        b += T(x0 + full / 2, y + 16, '?', 'am z16 w8 k-amber');
      }
    });
    if (mode === 'ask') {
      b += R(40, 176, 280, 36, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 199, 'Twice the load: how long now?', 'am z15 w8');
      return { vb: [360, 220], body: b, alt: 'A 25 amp-hour battery. A bar shows that a 5 amp load lasts about 5 hours. A second, empty bar for a 10 amp load holds a question mark, asking how long the battery lasts at twice the load.' };
    }
    b += T(180, 228, 'Twice the load, well under half the time', 'am z14 w8 k-amber');
    return { vb: [360, 240], body: b, alt: 'Three bars for one 25 amp-hour battery. At 5 amps it lasts about 5 hours. At 10 amps it might last only about 2 hours, well under half the time. At 40 amps it might be fully discharged in about 10 or 15 minutes.' };
  }

  if (mode === 'source') {
    b += box(14, 12, 104, 34, 'k-card s-ink', 'Engine');
    b += arrow(66, 48, 66, 72, 'ink', 2, 8);
    b += T(74, 64, 'drives', 'z14 k-muted');
    b += box(14, 76, 104, 34, 'k-card s-acc', 'Alternator', 'k-acc');
    b += batt(14, 138, 104, 'Battery');
    b += R(14, 196, 104, 26, 'k-card s-line', 6, ' stroke-width="1.2"') + T(66, 214, 'Ground power', 'am z14');
    b += L(66, 186, 66, 196, 's-ink', 2);
    /* wires to the master switch (clear: they come in from the left, under the Master label) */
    b += f.clear
      ? P('M118 93H134V120H150', 'k-none s-acc', ' stroke-width="2.2"') + P('M118 164H134V140H150', 'k-none s-amber', ' stroke-width="2.2"')
      : P('M118 93H150V120', 'k-none s-acc', ' stroke-width="2.2"') + P('M118 164H150V140', 'k-none s-amber', ' stroke-width="2.2"');
    b += R(150, 112, 34, 36, 'k-card s-ink', 6, ' stroke-width="1.6"') + T(167, 135, 'M', 'am z15 w8 mono');
    b += T(167, 104, 'Master', 'am z14 w7');
    b += L(184, 130, 206, 130, 's-ink', 2.2);
    b += card(206, 12, 146, 160);
    ['Lights', 'Radios', 'Fuel gauges', 'Fuel pump', 'Stall warning', 'Starter'].forEach((n, i) => { b += T(220, 38 + i * 24, n, 'z14'); });
    b += R(206, 184, 146, 38, 'k-slatelo s-slate', 8, ' stroke-width="1.2"') + T(279, 200, 'Magnetos: not on', 'am z14 w7') + T(279, 216, 'the master switch', 'am z14 w7');
    b += f.clear
      ? T(150, 192, 'Charges', 'z14 k-green') + arrow(160, 150, 124, 176, 'green', 1.6, 7)
      : T(160, 172, 'Charges', 'am z14 k-green') + arrow(150, 150, 130, 168, 'green', 1.6, 7);
    return { vb: [360, 230], body: b, alt: 'The engine drives the alternator. The alternator and the battery both feed the master switch, and the alternator also charges the battery. Through the master switch they power the lights, radios, fuel gauges, electric fuel pump, stall warning and starter. A ground power plug connects to the battery side for starting. The magnetos are not on the master switch.' };
  }

  if (mode === 'bus') {
    b += box(10, 12, 100, 32, 'k-card s-acc', 'Alternator', 'k-acc');
    b += L(110, 28, 132, 28, 's-acc', 2.2);
    b += box(132, 12, 100, 32, 'k-card s-ink', 'Regulator');
    b += T(206, 66, 'About 14 volts', 'ae z14 w7 k-green');
    b += L(232, 28, 262, 28, 's-ink', 2.2) + L(262, 28, 262, 78, 's-ink', 2.2);
    b += batt(250, 92, 100, '12-volt');
    b += L(262, 78, 300, 78, 's-green', 2.2) + L(300, 78, 300, 92, 's-green', 2.2);
    b += T(318, 72, 'Charges', 'am z14 k-green');
    /* the bus bar */
    b += R(10, 84, 228, 12, 'k-ink', 3) + T(124, 112, 'Bus bar', 'am z14 w8');
    b += L(214, 44, 214, 84, 's-ink', 2.2);
    [['LDG LTS', 38], ['RADIO', 96], ['PITOT', 154], ['FLAP', 212]].forEach(([n, x]) => {
      b += L(x, 96, x, 132, 's-ink', 1.8);
      b += R(x - 13, 132, 26, 16, 'k-card s-amber', 4, ' stroke-width="1.6"') + Ci(x, 140, 3, 'k-amber');
      b += L(x, 148, x, 166, 's-ink', 1.8);
      b += T(x, 182, n, 'am z14 w7 mono');
    });
    b += T(124, 208, 'One breaker for each circuit', 'am z14 w7 k-amber');
    b += T(300, 166, 'Feed is higher', 'am z14 k-muted') + T(300, 182, 'than the battery', 'am z14 k-muted');
    return { vb: [360, 220], body: b, alt: 'The alternator feeds a voltage regulator, which holds its output at about 14 volts. That feeds the bus bar and charges the 12-volt battery, because the feed is higher than the battery voltage. From the bus bar, each circuit, such as the landing lights, radio, pitot heat and flaps, has its own circuit breaker.' };
  }

  if (mode === 'fail') {
    /* the split master switch: ALT half OFF, BAT half ON */
    b += T(70, 22, 'Master switch', 'am z14 w8');
    b += R(16, 32, 52, 56, 'k-redlo s-red', 6, ' stroke-width="1.6"') + T(42, 56, 'ALT', 'am z14 w8 mono') + T(42, 76, 'OFF', 'am z14 w8 mono k-red');
    b += R(72, 32, 52, 56, 'k-greenlo s-green', 6, ' stroke-width="1.6"') + T(98, 56, 'BAT', 'am z14 w8 mono') + T(98, 76, 'ON', 'am z14 w8 mono k-green');
    b += ammeter(70, 150, 40, -55);
    b += T(70, 212, 'Draining the battery', 'am z14 w7 k-red');
    b += card(150, 10, 202, 210);
    b += T(162, 34, 'Shed what you can spare', 'z14 w8');
    ['Landing light', 'Taxi light', 'Interior lights', 'Second radio'].forEach((n, i) => {
      const y = 62 + i * 26;
      b += T(166, y, n, 'z14 k-muted') + L(162, y - 5, 282, y - 5, 's-red', 1.8);
    });
    b += L(162, 164, 340, 164, 's-line', 1.2);
    b += T(162, 186, 'Then plan to land at the', 'z14 w7');
    b += T(162, 206, 'nearest suitable airport', 'z14 w7');
    return { vb: [360, 230], body: b, alt: 'An alternator failure. On the master switch, the alternator half is OFF and the battery half is ON, so the whole load is on the battery. The ammeter needle is on the minus side, draining the battery. A list of loads, the landing light, interior lights, pitot heat and a second radio, is crossed out to shed them. Then plan to land at the nearest suitable airport.' };
  }

  if (mode === 'hyd') {
    b += box(10, 14, 100, 34, 'k-cyanlo s-cyan', 'Reservoir');
    b += L(60, 48, 60, 66, 's-cyan', 2.4);
    b += box(10, 66, 100, 34, 'k-card s-ink', 'Pump');
    b += L(110, 83, 130, 83, 's-sblue', 2.6);
    b += box(130, 66, 80, 34, 'k-card s-ink', 'Filter');
    b += L(210, 83, 220, 83, 's-sblue', 2.6);
    b += box(220, 60, 132, 46, 'k-card s-sblue', 'Selector valve');
    /* relief valve off the pump line, back to the reservoir */
    b += L(120, 83, 120, 132, 's-sblue', 2) + box(70, 132, 100, 30, 'k-amberlo s-amber', 'Relief valve');
    b += P('M70 147H4V31H10', 'k-none s-cyan', ' stroke-width="2" stroke-dasharray="5 4"');
    b += T(120, 182, 'Extra pressure returns', 'am z14 k-amber');
    /* the double-acting cylinder */
    b += L(246, 106, 246, 150, 's-sblue', 2.4) + L(326, 106, 326, 150, 's-cyan', 2.4);
    b += R(196, 150, 156, 34, 'k-card s-ink', 6, ' stroke-width="1.8"');
    b += R(286, 152, 10, 30, 'k-ink') + L(296, 167, 352, 167, 's-ink', 4);
    b += T(268, 204, 'Double-acting cylinder', 'am z14 w8');
    b += T(268, 222, 'Pushes either way', 'am z14 k-muted');
    return { vb: [360, 232], body: b, alt: 'A basic hydraulic system. Fluid from the reservoir goes to the pump, then through a filter that keeps it clean, to a selector valve. The selector valve sends pressure to one side or the other of a double-acting cylinder, so it can push in either direction. A relief valve off the pump line lets extra pressure return to the reservoir.' };
  }

  if (mode === 'gear') {
    const panel = (y, title, gearX, cgX, note, cls) => {
      let g = card(6, y, 348, 104, cls);
      g += T(18, y + 22, title, 'z15 w8');
      const by = y + 46;
      g += L(36, by, 306, by, 's-ink', 4) + T(312, by + 5, 'Nose', 'z14 k-muted');
      gearX.forEach(([x, big]) => { g += L(x, by, x, by + 18, 's-ink', 2.4) + Ci(x, by + 24, big ? 8 : 6, 'k-card s-ink', ' stroke-width="2"'); });
      g += Ci(cgX, by, 8, 'k-amber s-ink', ' stroke-width="1.6"') + T(cgX, by - 12, 'CG', 'am z14 w8 k-amber');
      g += T(18, y + 96, note, 'z14 w7');
      return g;
    };
    b += panel(6, 'Tricycle gear', [[170, 1], [292, 0]], 214, 'CG ahead of the main gear: tracks straight', 'k-card s-green');
    b += panel(118, 'Tailwheel gear', [[56, 0], [250, 1]], 214, 'CG behind the main gear: can swing around', 'k-card s-amber');
    return { vb: [360, 230], body: b, alt: 'Two airplanes in side view as simple lines, nose to the right. With tricycle gear, the nose gear is at the front and the CG sits ahead of the main gear, so the airplane tracks straight. With tailwheel gear, the third point is at the tail and the CG sits behind the main gear, so the airplane can swing around in a ground loop.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    /* hl: heading lines a card may take (2 by default); a third line moves everything below it down one line */
    const hl = f.hl || 2, heads = rows.map(r => wrapT(r[0], 146, 15, true).slice(0, hl));
    const dy = (Math.max(2, ...heads.map(h => h.length)) - 2) * 18;
    const hh = 128 + dy + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-red' : 'k-card s-line');
      heads[i].forEach((ln, k) => { b += T(x + 12, 28 + k * 18, ln, 'z15 w8'); });
      b += batt(x + 14, 58 + dy, 60, 'Weak');
      b += arrow(x + 80, 84 + dy, x + 112, 84 + dy, i ? 'red' : 'amber', i ? 6 : 2, i ? 12 : 8);
      b += R(x + 116, 70 + dy, 44, 28, i ? 'k-redlo s-red' : 'k-card s-line', 6, ' stroke-width="1.6"') + T(x + 138, 89 + dy, i ? 'Motor' : 'Light', 'am z14 w7');
      lines[i].forEach((ln, k) => { b += T(x + 12, 142 + dy + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/ei_eng.js ---- */
{
/* FIG.ei_eng: the engine, ignition and propeller (lesson engine-ignition-and-propeller), built up one part at a time.
   Colours: cyan the fresh air and fuel-air mixture, amber heat, burning and the warning, green the normal range, red a
   red line, acc and sblue the two magnetos' wires, the rest ink. Modes: 'ask' (the run-up: BOTH, then R, then L, and
   the rpm never drops), 'solved' (a small drop on each magneto is normal, no drop at all is not), 'strokes' (the four
   strokes of one cylinder), 'mags' (two magnetos, each firing one of the two plugs in every cylinder, and the ignition
   switch's five positions), 'blade' (the blade at 2,500 rpm: 129, 259 and 389 knots on PHAK Figure 7-7's circles 20, 40 and 60 inches across;
   with from: 'hub' the points are labelled by their distance from the hub, 10, 20 and 30 inches; the angle smaller
   toward the tip), 'pitch' (fixed-pitch against constant-speed: the controls and the gauge that shows power),
   'cool' (air in behind the propeller, baffles over the finned cylinders, hot air out low at the back, the cylinder
   head temperature gauge). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (the
   master switch OFF and a magneto still sparking, then the ignition switch OFF with a broken ground wire). */
FIG.ei_eng = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* A gauge: dial centred (cx, cy), radius r, its needle at deg (0 = straight up, clockwise positive). */
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const arcD = (cx, cy, r, d1, d2) => {
    const [x1, y1] = pol(cx, cy, r, d1), [x2, y2] = pol(cx, cy, r, d2);
    return `M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${Math.abs(d2 - d1) > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`;
  };
  const dial = (cx, cy, r, deg, label, o) => {
    o = o || {};
    let g = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    g += P(arcD(cx, cy, r - 6, o.g1 == null ? -40 : o.g1, o.g2 == null ? 70 : o.g2), 'k-none s-green', ' fill="none" stroke-width="5"');
    if (o.red != null) { const [a, c] = pol(cx, cy, r - 2, o.red), [d, e] = pol(cx, cy, r - 12, o.red); g += L(a, c, d, e, 's-red', 3); }
    if (o.ghost != null) { const [gx, gy] = pol(cx, cy, r - 10, o.ghost); g += L(cx, cy, gx, gy, 's-muted', 2, ' stroke-dasharray="3 3"'); }
    if (o.drop) g += P(arcD(cx, cy, r - 16, deg, o.ghost), 'k-none s-amber', ' fill="none" stroke-width="3"');
    const [nx, ny] = pol(cx, cy, r - 10, deg);
    g += L(cx, cy, nx, ny, 's-ink', 2.6, ' stroke-linecap="round"') + Ci(cx, cy, 3.5, 'k-ink');
    if (label) g += T(cx, cy + r * .55, label, 'am z14 w7 mono k-muted');
    return g;
  };
  /* A small blade section, leading edge to the right, its chord raised deg. */
  const section = (cx, cy, len, deg) => {
    const a = -rad(deg), c = Math.cos(a), s = Math.sin(a);
    const p = (u, v) => [cx + len * (u * c - v * s), cy + len * (u * s + v * c)].map(f1).join(' ');
    return P(`M${p(.5, 0)} C${p(.5, -.09)} ${p(.3, -.13)} ${p(.1, -.12)} C${p(-.15, -.1)} ${p(-.4, -.04)} ${p(-.5, 0)}`
      + ` C${p(-.35, .03)} ${p(0, .05)} ${p(.2, .05)} C${p(.4, .05)} ${p(.5, .04)} ${p(.5, 0)} Z`, 'k-card s-ink', ' stroke-width="1.6"');
  };

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved', top = 26, cy = 92;
    [['BOTH', 66], ['R', 180], ['L', 294]].forEach(([n, x], i) => {
      b += R(x - 30, top - 18, 60, 24, i ? 'k-card s-acc' : 'k-acc', 6, ' stroke-width="1.4"');
      b += T(x, top - 1, n, `am z15 w8 mono ${i ? 'k-acc' : 'k-on'}`);
      b += dial(x, cy, 44, solved && i ? 14 : 30, 'RPM', solved && i ? { ghost: 30, drop: 1 } : {});
      if (i) b += arrow(x - 92, cy, x - 52, cy, 'muted', 2, 8);
    });
    if (!solved) {
      b += T(180, 162, 'The rpm is the same on each magneto', 'am z14 w7');
      b += R(84, 174, 192, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 200, 'Ready to fly?', 'am z15 w8');
      return { vb: [360, 222], body: b, alt: 'The magneto check on the run-up. The ignition switch goes from BOTH to R, then from BOTH to L. The tachometer needle stays in the same place on each, so the rpm never drops. A box asks whether the airplane is ready to fly.' };
    }
    b += T(230, 162, 'A small drop on each magneto', 'am z14 w7 k-amber');
    b += R(8, 176, 344, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 196, 'Small drop within the limit: normal', 'am z14 w8');
    b += R(8, 214, 344, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 234, 'No drop, or too big a drop: do not fly', 'am z14 w8');
    return { vb: [360, 252], body: b, alt: 'A healthy magneto check. On BOTH the tachometer shows the run-up rpm. On R and then on L the needle drops a little below that mark. A small drop within the AFM or POH limit is normal. No drop at all, or too big a drop, means the airplane should not fly.' };
  }

  if (mode === 'strokes') {
    const S = [['1. Intake', 1, ['Piston down', 'Mixture in']], ['2. Compression', 0, ['Piston up', 'Valves shut']],
      ['3. Power', 1, ['Spark fires', 'Pushed down']], ['4. Exhaust', 0, ['Piston up', 'Gases out']]];
    S.forEach(([name, down, lines], i) => {
      const x = 6 + (i % 2) * 178, y = 6 + Math.floor(i / 2) * 170, cx = x + 36, top = y + 44, pis = down ? y + 104 : y + 64;
      b += card(x, y, 170, 162, i === 2 ? 'k-card s-amber' : 'k-card s-line');
      b += T(x + 12, y + 24, name, 'z15 w8' + (i === 2 ? ' k-amber' : ''));
      if (i === 2) b += R(x + 14, top, 44, pis - top, 'k-amberlo');
      if (i === 0 || i === 1) b += R(x + 14, top, 44, pis - top, 'k-cyanlo');
      b += L(x + 12, top - 4, x + 12, y + 132, 's-ink', 2) + L(x + 60, top - 4, x + 60, y + 132, 's-ink', 2) + L(x + 8, top - 4, x + 64, top - 4, 's-ink', 3);
      const valve = (vx, open) => L(vx, top - 16, vx, top - 4 + (open ? 6 : 0), 's-ink', 2) + L(vx - 7, top - 4 + (open ? 6 : 0), vx + 7, top - 4 + (open ? 6 : 0), 's-ink', 3);
      b += valve(x + 24, i === 0) + valve(x + 48, i === 3);
      b += R(cx - 3, top - 20, 6, 14, 'k-ink');
      if (i === 2) for (let k = 0; k < 6; k++) { const [a, c] = pol(cx, top + 6, 4, k * 60), [d, e] = pol(cx, top + 6, 11, k * 60); b += L(a, c, d, e, 's-amber', 2); }
      if (i === 0) b += arrow(x + 4, y + 30, x + 20, top - 10, 'cyan', 2, 7);
      if (i === 3) b += arrow(x + 52, top - 10, x + 68, y + 30, 'muted', 2, 7);
      b += R(x + 14, pis, 44, 16, 'k-ink', 3);
      b += L(cx, pis + 16, cx + (down ? 7 : -7), y + 146, 's-ink', 3) + Ci(cx, y + 146, 8, 'k-none s-ink', ' stroke-width="2"');
      b += down ? arrow(x + 72, y + 66, x + 72, y + 120, 'ink', 2, 8) : arrow(x + 72, y + 120, x + 72, y + 66, 'ink', 2, 8);
      lines.forEach((t, k) => { b += T(x + 82, y + 84 + k * 22, t, 'z14' + (i === 2 && !k ? ' k-amber' : '')); });
    });
    return { vb: [360, 346], body: b, alt: 'One cylinder through its four strokes. Intake: the piston moves down, the intake valve opens and the fuel-air mixture comes in. Compression: both valves shut and the piston moves up. Power: the spark plug fires, and the burning mixture pushes the piston down. Exhaust: the exhaust valve opens and the piston moves up, pushing the burned gases out.' };
  }

  if (mode === 'mags') {
    const xs = [116, 160, 204, 248];
    xs.forEach(x => {
      b += R(x - 18, 34, 36, 80, 'k-card s-ink', 6, ' stroke-width="1.6"');
      b += Ci(x, 48, 5, 'k-acc') + Ci(x, 100, 5, 'k-sblue');
      b += L(x, 18, x, 43, 's-acc', 2) + L(x, 105, x, 124, 's-sblue', 2);
    });
    b += P('M70 140 V18 H248', 'k-none s-acc', ' fill="none" stroke-width="2"') + P('M290 140 V124 H116', 'k-none s-sblue', ' fill="none" stroke-width="2"');
    b += R(10, 140, 120, 32, 'k-card s-acc', 8, ' stroke-width="1.6"') + T(70, 161, 'One magneto', 'am z14 w8');
    b += R(230, 140, 120, 32, 'k-card s-sblue', 8, ' stroke-width="1.6"') + T(290, 161, 'Other magneto', 'am z14 w8');
    b += T(182, 74, 'Four cylinders', 'am z14 k-muted halo');
    b += T(180, 196, 'Each magneto fires one plug per cylinder', 'am z14 w7');
    ['OFF', 'R', 'L', 'BOTH', 'START'].forEach((n, i) => {
      const x = 14 + i * 67, on = n === 'BOTH';
      b += R(x, 210, 61, 28, on ? 'k-acc' : 'k-card s-line', 6, ' stroke-width="1.2"') + T(x + 30.5, 229, n, `am z14 w8 mono${on ? ' k-on' : ''}`);
    });
    b += T(180, 260, 'The ignition switch, five positions', 'am z14 k-muted');
    return { vb: [360, 270], body: b, alt: 'Dual ignition on a four-cylinder engine. Every cylinder has two spark plugs. One magneto is wired to one plug in every cylinder, and the other magneto to the other plug, each by its own wires. Below, the ignition switch has five positions: OFF, R, L, BOTH and START, with BOTH selected.' };
  }

  if (mode === 'blade') {
    const X = inch => 44 + inch * 280 / 60, hub = f.from === 'hub';
    b += P(`M44 70 L${X(10)} 60 C${X(30)} 58 ${X(52)} 62 ${X(60) + 10} 72 C${X(52)} 82 ${X(30)} 86 ${X(10)} 84 L44 82 Z`, 'k-card s-ink', ' stroke-width="1.8"');
    b += Ci(44, 76, 16, 'k-ink');
    [[20, 129, 32], [40, 259, 20], [60, 389, 10]].forEach(([inch, kt, deg]) => {
      const x = X(inch);
      b += L(x, 52, x, 92, 's-muted', 1.4, ' stroke-dasharray="3 3"');
      b += T(x, 44, `${hub ? inch / 2 : inch} in`, 'am z14 w7 mono k-muted');
      b += T(x, 114, `${kt} kt`, 'am z15 w8 mono' + (inch === 60 ? ' k-amber' : ''));
      b += section(x, 158, 60, deg);
    });
    b += T(14, 22, 'One blade at 2,500 rpm', 'z14 w8');
    b += T(180, 200, 'Each section seen end on: the angle shrinks', 'am z14 k-muted');
    b += T(180, 218, 'toward the tip, where the blade is fastest', 'am z14 k-muted');
    return { vb: [360, 228], body: b, alt: (hub ? 'One propeller blade turning at 2,500 rpm. The point 10 inches from the hub moves at 129 knots, the point 20 inches out at 259 knots and the point 30 inches out at 389 knots.' : 'One propeller blade turning at 2,500 rpm. The point 20 inches from the hub moves at 129 knots, the point 40 inches out at 259 knots and the point 60 inches out at 389 knots.') + ' Below each point the blade section is seen end on, and its angle is largest near the hub and smallest near the tip.' };
  }

  if (mode === 'pitch') {
    b += card(6, 6, 170, 232) + card(184, 6, 170, 232, 'k-card s-acc');
    b += T(91, 30, 'Fixed-pitch', 'am z15 w8') + T(269, 30, 'Constant-speed', 'am z15 w8 k-acc');
    b += dial(91, 96, 44, 40, 'RPM');
    b += dial(230, 94, 34, 20, 'MP') + dial(310, 94, 34, 30, 'RPM');
    b += T(91, 164, 'Power shows on', 'am z14 k-muted') + T(91, 182, 'the tachometer', 'am z14 w8');
    b += T(269, 152, 'Power shows on', 'am z14 k-muted') + T(269, 170, 'manifold pressure', 'am z14 w8');
    b += L(18, 196, 164, 196, 's-line', 1) + L(196, 196, 342, 196, 's-line', 1);
    b += T(91, 220, 'Throttle sets rpm', 'am z14');
    b += T(196, 214, 'Throttle: power', 'z14') + T(196, 232, 'Propeller: rpm', 'z14');
    return { vb: [360, 244], body: b, alt: 'Two propellers compared. With a fixed-pitch propeller the throttle sets the rpm, and the tachometer shows the power. With a constant-speed propeller the throttle sets the power, shown on the manifold pressure gauge, and the propeller control sets the rpm, shown on the tachometer.' };
  }

  if (mode === 'cool') {
    b += P('M300 54 H96 C80 54 70 64 70 80 V140 C70 156 80 164 96 164 H300 Z', 'k-card');
    b += P('M286 54 H96 C80 54 70 64 70 80 V136', 'k-none s-ink', ' fill="none" stroke-width="1.8"') + P('M110 164 H300 V54', 'k-none s-ink', ' fill="none" stroke-width="1.8"');
    b += P('M300 54 L336 98 L300 142', 'k-card s-ink', ' stroke-width="1.8"');
    [[120, 170], [196, 246]].forEach(([x1, x2]) => {
      b += R(x1, 88, x2 - x1, 46, 'k-card s-ink', 4, ' stroke-width="1.6"');
      for (let x = x1 + 7; x < x2; x += 7) b += L(x, 88, x, 134, 's-ink', 1);
    });
    b += L(110, 78, 262, 78, 's-ink', 3) + T(186, 72, 'Baffle', 'am z14 w7');
    b += arrow(352, 36, 296, 62, 'cyan', 2.4, 9);
    b += P('M286 66 C260 70 262 82 250 96', 'k-none s-cyan', ' fill="none" stroke-width="2.2"') + head(250, 96, 120, 'k-cyan', 8);
    b += arrow(183, 140, 150, 156, 'amber', 2.2, 8) + arrow(96, 156, 34, 190, 'amber', 2.6, 10);
    b += T(352, 24, 'Air in behind the propeller', 'ae z14 w7 k-cyan');
    b += T(183, 154, 'Fins', 'am z14 w7 halo');
    b += T(14, 212, 'Hot air out, low at the back', 'z14 w7 k-amber');
    b += dial(306, 206, 30, 40, 'CHT', { g1: -60, g2: 40, red: 70 });
    b += T(306, 254, 'Red line', 'am z14 w7 k-red');
    return { vb: [360, 262], body: b, alt: 'A side view of an air-cooled engine under its cowling. Outside air comes in through an inlet behind the propeller. A baffle routes it over the fins of the cylinders, where it takes up the heat. The hot air leaves through an opening in the lower, aft part of the cowling. A cylinder head temperature gauge shows a green arc and a red line at the maximum allowed.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const mag = (x, y) => R(x, y, 64, 30, 'k-card s-acc', 6, ' stroke-width="1.6"') + T(x + 32, y + 20, 'Magneto', 'am z14 w7');
    const spark = (x, y) => { let g = ''; for (let k = 0; k < 6; k++) { const [a, c] = pol(x, y, 4, k * 60), [d, e] = pol(x, y, 11, k * 60); g += L(a, c, d, e, 's-amber', 2); } return g; };
    const draw = [
      (x, y) => R(x + 8, y, 72, 26, 'k-card s-line', 6, ' stroke-width="1.2"') + T(x + 44, y + 18, 'MASTER', 'am z14 w8 mono')
        + T(x + 44, y + 44, 'OFF', 'am z14 w8 mono k-muted') + mag(x + 92, y + 6) + L(x + 124, y + 36, x + 124, y + 62, 's-acc', 2) + spark(x + 124, y + 72),
      (x, y) => mag(x + 8, y + 6) + L(x + 72, y + 21, x + 96, y + 21, 's-acc', 2) + L(x + 104, y + 21, x + 120, y + 21, 's-acc', 2)
        + L(x + 98, y + 13, x + 102, y + 29, 's-amber', 2) + R(x + 120, y + 8, 40, 26, 'k-card s-line', 6, ' stroke-width="1.2"')
        + T(x + 140, y + 26, 'OFF', 'am z14 w8 mono') + T(x + 100, y + 52, 'Wire broken', 'am z14 k-amber') + spark(x + 40, y + 74)
    ];
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 140 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-amber' : 'k-card s-line');
      wrapT(r[0], 146, 15, true).slice(0, 2).forEach((ln, k) => { b += T(x + 12, 28 + k * 18, ln, 'z15 w8'); });
      b += draw[i](x + 4, 56);
      lines[i].forEach((ln, k) => { b += T(x + 12, 160 + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/es_air.js ---- */
{
/* FIG.es_air: engine start and the before-takeoff check (lesson engine-start-and-before-takeoff-check).
   Modes: 'ask' (the engine runs at 1,000 rpm, 30 seconds have passed and the oil pressure has not moved, and a
   question), 'solved' (the same, answered: shut down at once), 'clear' (what you do before you press the starter),
   'start' (the starter's 30-second limit and its cool-down, beside the oil pressure's 30 seconds), 'prop' (the nearly
   invisible propeller arc, and the chocks approached only from behind it at idle), 'runup' (where to do the run-up:
   firm and clean, nose into the wind, clear of traffic, nothing behind), 'brief' (the three engine failure cases of the
   takeoff briefing). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   one per row). */
FIG.es_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const g = 176;

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    /* the oil pressure gauge: an arc with a green band, the needle resting on zero */
    const cx = 100, cy = 120, r = 64;
    const pt = (deg, rr) => [cx + rr * Math.cos(deg * Math.PI / 180), cy + rr * Math.sin(deg * Math.PI / 180)];
    const arc = (a1, a2, rr) => { const [x1, y1] = pt(a1, rr), [x2, y2] = pt(a2, rr); return `M${f1(x1)} ${f1(y1)} A${rr} ${rr} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`; };
    b += Ci(cx, cy, r + 10, 'k-card s-line', ' stroke-width="1.4"');
    b += P(arc(150, 390, r), 'k-none s-line', ' stroke-width="3"');
    b += P(arc(250, 330, r), 'k-none s-green', ' stroke-width="7"');
    [150, 210, 270, 330, 390].forEach(a => { const [x1, y1] = pt(a, r - 10), [x2, y2] = pt(a, r); b += L(x1, y1, x2, y2, 's-line', 2); });
    const [nx, ny] = pt(150, r - 14);
    b += L(cx, cy, nx, ny, ok ? 's-amber' : 's-ink', 3, ' stroke-linecap="round"') + Ci(cx, cy, 6, 'k-ink');
    b += T(cx, cy + 32, 'OIL PRESS', 'am z14 w8');
    b += T(cx, cy - 40, 'normal', 'am z14 k-green');
    /* the clock and the rpm */
    b += card(196, 24, 156, 52) + T(274, 46, '1,000 rpm', 'am z15 w8') + T(274, 66, 'engine running', 'am z14 k-muted');
    b += card(196, 88, 156, 52, ok ? 'k-none s-amber' : 'k-card s-line') + T(274, 110, '30 seconds', `am z15 w8${ok ? ' k-amber' : ''}`) + T(274, 130, 'since the start', 'am z14 k-muted');
    if (!ok) {
      b += T(274, 170, 'Needle still on zero', 'am z14 w8 k-amber');
      b += T(180, 212, 'What do you do now?', 'am z15 w8');
      return { vb: [360, 222], body: b, alt: 'An oil pressure gauge with its needle still on zero. The engine has run at 1,000 rpm for 30 seconds since the start. What do you do now?' };
    }
    b += T(274, 162, 'Shut down now', 'am z15 w8 k-amber') + T(274, 180, 'damage is likely', 'am z14 k-amber');
    b += T(180, 212, 'No oil pressure in 30 s: shut down', 'am z14 w8');
    return { vb: [360, 222], body: b, alt: 'The same gauge, still on zero after 30 seconds at 1,000 rpm. Shut the engine down now, because serious internal engine damage is likely.' };
  }

  if (mode === 'clear') {
    const rows = [['Start checklist', 'From your airplane’s flight manual'], ['Ramp clear', 'No people, equipment or hazards near'],
      ['Look behind', 'The blast can throw debris'], ['Lights on', 'Anti-collision, and position at night'],
      ['Call CLEAR', 'Out of the side window, then wait'], ['Brakes and throttle', 'Brakes held, one hand on the throttle']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, 'k-acc', 3);
      b += T(26, y + 15, k, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    return { vb: [360, 248], body: b, alt: 'Six steps before you press the starter. Use the start checklist from your airplane’s flight manual. The ramp is clear of people, equipment and hazards. Look behind, because the blast can throw debris. Anti-collision lights on, and position lights at night. Call CLEAR out of the side window, then wait for a response. Brakes held and one hand on the throttle.' };
  }

  if (mode === 'start') {
    const x0 = 24, k = 3.4; /* 3.4 px a second */
    const bar = (y, a, w, cls, ex) => R(x0 + a * k, y, w * k, 22, cls, 4, ex);
    b += T(x0, 28, 'Starter', 'z15 w8');
    b += bar(38, 0, 30, 'k-amber') + T(x0 + 15 * k, 76, 'crank', 'am z14 w8 k-amber');
    b += bar(38, 30, 30, 'k-card s-line') + bar(38, 60, 30, 'k-card s-line', ' stroke-dasharray="4 3"');
    b += T(x0 + 60 * k, 76, 'cool down', 'am z14 w8');
    b += T(x0, 102, 'Up to 30 s, then 30 s to 1 min to cool', 'z14');
    b += L(x0, 118, 336, 118, 's-line', 1.2, ' stroke-dasharray="3 4"');
    b += T(x0, 144, 'Oil pressure', 'z15 w8');
    b += bar(154, 0, 30, 'k-green') + T(x0 + 15 * k, 192, 'must rise', 'am z14 w8 k-green');
    b += L(x0 + 30 * k, 148, x0 + 30 * k, 182, 's-amber', 2.4);
    b += T(x0 + 30 * k + 8, 170, 'None by 30 s?', 'z14 w8 k-amber') + T(x0 + 30 * k + 8, 188, 'Shut down at once', 'z14 w8 k-amber');
    b += T(x0, 216, 'Set about 1,000 rpm so the pressure can rise', 'z14 k-muted');
    return { vb: [360, 226], body: b, alt: 'Two timelines. The starter cranks for at most 30 seconds, then cools down for 30 seconds to 1 minute. After the start the oil pressure must rise within 30 seconds, or you shut the engine down at once. Set about 1,000 rpm so the pressure can rise.' };
  }

  if (mode === 'prop') {
    b += L(6, g, 354, g, 's-line', 2);
    b += sprite('c172s-side', 170, g - 38, 220, 0);
    /* the arc in front of the nose, nearly invisible */
    b += R(272, 70, 82, 106, 'k-amberlo s-amber', 8, ' stroke-width="1.4" stroke-dasharray="5 4" opacity=".8"');
    b += T(313, 36, 'Nearly', 'am z14 w8 k-amber') + T(313, 54, 'invisible', 'am z14 w8 k-amber');
    /* the chock at the main gear, approached from behind */
    b += P(`M150 ${g} L162 ${g - 12} L174 ${g} Z`, 'k-acc');
    b += arrow(20, g + 18, 146, g + 18, 'green', 2.4);
    b += T(20, g + 40, 'Approach from behind', 'z14 w8 k-green');
    b += T(16, 30, 'Throttle at idle', 'z14 w8') + T(16, 48, 'before the chocks come out', 'z14');
    b += T(180, g + 64, 'Never from the front or the side', 'am z14 w8 k-amber');
    return { vb: [360, g + 74], body: b, alt: 'A small airplane with its engine running. The propeller arc in front of the nose is nearly invisible. With the throttle at idle, the chocks at the main gear are approached only from behind the propeller, never from the front or the side.' };
  }

  if (mode === 'runup') {
    b += card(8, 8, 150, 190, 'k-none s-line');
    b += sprite('c172s-top', 83, 112, 70, -35);
    b += arrow(20, 30, 50, 62, 'cyan', 2.6, 11) + T(58, 32, 'Wind', 'z14 w8 k-cyan');
    b += T(83, 190, 'Nose into the wind', 'am z14 w8');
    ['Firm, no debris', 'Off the taxiway', 'Away from aircraft', 'Nothing behind', 'Oil warm enough'].forEach((t, i) => {
      b += Ci(178, 32 + i * 36, 5, 'k-green') + T(192, 37 + i * 36, t, 'z14');
    });
    b += T(180, 222, 'Chips in a blade can grow into cracks', 'am z14 w8 k-amber');
    return { vb: [360, 232], body: b, alt: 'The run-up spot. The airplane points its nose into the wind. The spot is firm and free of debris, clear of the taxiway and of other aircraft, with nothing behind it, and the oil temperature is in range before high power. Chips in a propeller blade can grow into cracks.' };
  }

  if (mode === 'brief') {
    b += T(180, 22, 'Say it out loud: if the engine fails', 'am z15 w8');
    const rows = [['Below rotation speed', 'Reject, brake, stop ahead', 'acc'], ['After rotation, runway left', 'Lower pitch, land, stop ahead', 'green'],
      ['After rotation, no runway left', 'Best glide, the most suitable area', 'amber']];
    rows.forEach(([k, v, c], i) => {
      const y = 36 + i * 50;
      b += card(8, y, 344, 42);
      b += R(8, y, 8, 42, 'k-' + c, 3);
      b += T(26, y + 18, k, `z14 w8 k-${c}`) + T(26, y + 35, v, 'z14');
    });
    b += T(180, 208, 'Runway numbers must agree with the compass', 'am z14 k-muted');
    return { vb: [360, 218], body: b, alt: 'The takeoff briefing, said out loud. An engine failure below rotation speed: reject, brake and stop ahead. After rotation with runway left: lower the pitch, land and stop ahead. After rotation with no runway left: best glide to the most suitable area. Then check that the runway numbers agree with the compass.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'One item inside, one look outside', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' One item inside, one look outside.' };
};
}
/* ---- content/school/_fig/fb_books.js ---- */
{
/* FIG.fb_books: the FAA's free books and how to find things in them (lesson start-the-faas-free-books-and-how-to-find).
   Modes: 'ask' (where is the preflight rule written: three books, each with a question mark), 'solved' (the same, 14 CFR
   part 91 lit with section 91.103), 'shelf' (the rules, the AIM, the handbooks and the ACs, each with what it is),
   'cfr' (Title 14, then Chapter I, then a part, then a section), 'aim' (AIM 4-1-9 sends you to the Chart Supplement for
   the CTAF), 'charts' (a sectional: the next edition date on the cover, every 56 days, 0901Z, then NOTAMs), 'trap'
   (what you read it in beside what it is). The trap passes the lesson's trap object, which has rows: with no mode it
   draws 'trap'. */
FIG.fb_books = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const book = (x, y, w, h, t1, t2, cls) => R(x, y, w, h, cls || 'k-card s-line', 8, ' stroke-width="1.4"')
    + R(x, y, 10, h, 'k-acc', 3)
    + T(x + 5 + w / 2, y + 26, t1, 'am z16 w8') + (t2 ? T(x + 5 + w / 2, y + 46, t2, 'am z14 k-muted') : '');
  const gap = (x, y, len) => arrow(x, y, x + (len || 14), y, 'muted', 1.8, 7);
  const down = (x, y) => arrow(x, y, x, y + 12, 'muted', 1.8, 7);

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += T(180, 20, 'Before each flight, learn all', 'am z14 w8') + T(180, 38, 'available information. Whose rule?', 'am z14 w8');
    const books = [['AIM', 'procedures'], ['14 CFR', 'part 91'], ['PHAK', 'handbook']];
    books.forEach(([t1, t2], i) => {
      const x = 10 + i * 116, hit = solved && i === 1;
      b += book(x, 54, 104, 112, t1, t2, hit ? 'k-greenlo s-green' : 'k-card s-line');
      if (!solved) b += T(x + 57, 146, '?', 'am z28 w8 k-amber');
      else if (hit) b += T(x + 57, 140, '§ 91.103', 'am z15 w8 mono k-green');
    });
    if (solved) b += T(180, 192, 'The rule is in the regulations', 'am z14 w8 k-green');
    return solved
      ? { vb: [360, 204], body: b, alt: 'Three books: the AIM, 14 CFR part 91 and the Pilot’s Handbook of Aeronautical Knowledge. 14 CFR part 91 is lit, with section 91.103, Preflight action. The rule is in the regulations.' }
      : { vb: [360, 176], body: b, alt: 'A question: before each flight you must learn all available information, so whose rule is it? Three books, each with a question mark: the AIM, 14 CFR part 91 and the Pilot’s Handbook of Aeronautical Knowledge.' };
  }

  if (mode === 'shelf') {
    const rows = [['14 CFR', 'The rules you must follow', 'green'], ['AIM', 'Flight information and ATC procedures', 'cyan'],
      ['Handbooks', 'Knowledge and skills, by topic', 'acc'], ['ACs', 'Information only, not rules', 'amber']];
    rows.forEach(([n, what, c], i) => {
      const y = 10 + i * 46;
      b += R(6, y, 348, 38, 'k-card s-line', 8, ' stroke-width="1.2"') + R(6, y, 8, 38, `k-${c}`, 3);
      b += T(24, y + 25, n, 'z15 w8') + T(348, y + 25, what, 'ae z14');
    });
    return { vb: [360, 196], body: b, alt: 'Four kinds of FAA publication. 14 CFR: the rules you must follow. The AIM: flight information and ATC procedures. The handbooks: knowledge and skills, by topic. Advisory circulars: information only, not rules.' };
  }

  if (mode === 'cfr') {
    const steps = [['Title 14', 'Aeronautics and Space'], ['Chapter I', 'The FAA'],
      ['Part 91', 'General flight rules'], ['§ 91.103', 'Preflight action']];
    steps.forEach(([n, what], i) => {
      const y = 8 + i * 50, x = 6 + i * 14, last = i === 3;
      b += R(x, y, 354 - x, 36, last ? 'k-greenlo s-green' : 'k-card s-line', 8, ' stroke-width="1.4"');
      b += T(x + 12, y + 24, n, `z15 w8 mono${last ? ' k-green' : ''}`) + T(348, y + 24, what, 'ae z14');
      if (i < 3) b += down(x + 30, y + 37);
    });
    return { vb: [360, 204], body: b, alt: 'Finding a rule, one level at a time. Title 14, Aeronautics and Space. Chapter I, the Federal Aviation Administration. Part 91, general flight rules, VFR and IFR. Section 91.103, Preflight action.' };
  }

  if (mode === 'aim') {
    b += book(6, 10, 150, 130, 'AIM 4-1-9', 'how to do it');
    b += T(86, 92, 'Self-announce', 'am z14') + T(86, 110, 'on the CTAF', 'am z14');
    b += gap(162, 75, 30);
    b += book(204, 10, 150, 130, 'Chart', 'Supplement');
    b += T(284, 92, 'Which frequency', 'am z14') + T(284, 110, 'at this airport', 'am z14');
    b += T(180, 170, 'The AIM tells you how.', 'am z14 w7') + T(180, 190, 'The Chart Supplement tells you what.', 'am z14 w7 k-green');
    return { vb: [360, 202], body: b, alt: 'Two books with an arrow between them. AIM paragraph 4-1-9 tells you how: self-announce on the CTAF. The Chart Supplement tells you which frequency to use at this airport.' };
  }

  if (mode === 'charts') {
    b += R(8, 8, 130, 170, 'k-card s-line', 8, ' stroke-width="1.4"');
    b += T(73, 34, 'Sectional', 'am z16 w8');
    b += R(14, 50, 118, 52, 'k-none s-amber', 6, ' stroke-width="1.6"');
    /* f.next (the review's F5): name the NEXT edition date, the one that says whether the chart is current */
    const lab = f.next ? ['Next edition', 'date on cover'] : ['Edition date', 'on the cover'];
    b += T(73, 72, lab[0], 'am z14 w8 k-amber') + T(73, 90, lab[1], 'am z14 w8 k-amber');
    b += T(73, 132, 'New every', 'am z14') + T(73, 152, '56 days', 'am z16 w8');
    const notes = [['Check the cover date', ''], ['Changeover at 0901Z', ''], ['Then check NOTAMs', 'between cycles']];
    notes.forEach(([t1, t2], i) => {
      const y = 30 + i * 52;
      b += Ci(158, y - 5, 10, 'k-acc') + T(158, y, String(i + 1), 'am z14 w8 k-on');
      b += T(174, y, t1, 'z14 w7') + (t2 ? T(174, y + 18, t2, 'z14 k-muted') : '');
    });
    return { vb: [360, 186], body: b, alt: 'A sectional chart with its next edition date on the cover, new every 56 days. Three steps beside it: check the cover date, know the changeover is at 0901Z, then check NOTAMs for changes between cycles.' };
  }

  /* trap */
  const rows = (f.rows || []).slice(0, 4);
  b += T(90, 20, 'You read it in', 'am z14 w8 k-muted') + T(270, 20, 'What it is', 'am z14 w8 k-muted');
  rows.forEach(([l, r], i) => {
    const y = 32 + i * 46, ll = wrapT(l, 160, 14, true), rl = wrapT(r, 160, 14);
    b += R(6, y, 168, 38, 'k-card s-line', 8, ' stroke-width="1.2"') + R(186, y, 168, 38, 'k-card s-line', 8, ' stroke-width="1.2"');
    ll.slice(0, 2).forEach((s, j) => { b += T(90, y + (ll.length > 1 ? 16 : 24) + j * 16, s, 'am z14 w8'); });
    rl.slice(0, 2).forEach((s, j) => { b += T(270, y + (rl.length > 1 ? 16 : 24) + j * 16, s, 'am z14'); });
  });
  const h = 40 + rows.length * 46;
  return { vb: [360, h], body: b, alt: 'Two columns, what you read it in and what it is. ' + rows.map(([l, r]) => `${l}: ${r}.`).join(' ') };
};
}
/* ---- content/school/_fig/ff_air.js ---- */
{
/* FIG.ff_air: the four forces, lift and angle of attack (lesson four-forces-lift-and-angle-of-attack). Every airplane
   and wing flies to the right, so the relative wind blows from the right. Colours: green lift, amber higher pressure
   and the angle being judged, light blue lower pressure, cyan the relative wind, the rest ink. Modes: 'ask' (a dive at
   100 knots and a sharp pull, can the wing stall?), 'solved' (the wing in that pull: the relative wind from below,
   the angle of attack past critical, the airflow separating), 'forces' (the four forces in level flight, lift and
   weight longer than thrust and drag), 'aoa' (chord line, relative wind and the angle of attack), 'speed' (the angle
   of attack at high, cruise and low speed, 3, 6 and 12 degrees), 'lift' (faster air and lower pressure above, higher
   pressure below, the downwash behind, lift up), 'stall' (lift rising with the angle of attack to the critical angle,
   then falling). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   pitch attitude against the horizon and the angle of attack against the relative wind). */
FIG.ff_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  /* A wing section: leading edge to the right, chord `len`, centred on (cx, cy), the leading edge raised `deg`. */
  const PROF = [[0, 0], [0, -.07, .12, -.12, .3, -.12], [.55, -.12, .85, -.05, 1, 0], [.85, .02, .5, .035, .25, .035], [.08, .035, 0, .02, 0, 0]];
  const pt = (cx, cy, len, deg, x, y) => {
    const u = .5 - x, a = -rad(deg), c = Math.cos(a), s = Math.sin(a);
    return [cx + len * (u * c - y * s), cy + len * (u * s + y * c)];
  };
  const foil = (cx, cy, len, deg, cls) => {
    const p = (x, y) => pt(cx, cy, len, deg, x, y).map(f1).join(' ');
    let d = `M${p(0, 0)}`;
    for (const seg of PROF.slice(1)) d += ` C${p(seg[0], seg[1])} ${p(seg[2], seg[3])} ${p(seg[4], seg[5])}`;
    return P(d + ' Z', cls || 'k-card s-ink', ' stroke-width="1.8"');
  };
  /* The chord line, from a little behind the trailing edge to a little ahead of the leading edge. */
  const chord = (cx, cy, len, deg, ext) => {
    const [x1, y1] = pt(cx, cy, len, deg, 1 + (ext || .15), 0), [x2, y2] = pt(cx, cy, len, deg, -(ext || .15), 0);
    return L(x1, y1, x2, y2, 's-ink', 1.6, ' stroke-dasharray="6 4"');
  };
  /* An arc of radius r about (x, y) from angle a1 to a2 (degrees, 0 = right, positive = up on the page). */
  const arc = (x, y, r, a1, a2, cls, w) => {
    const p1 = [x + r * Math.cos(rad(a1)), y - r * Math.sin(rad(a1))], p2 = [x + r * Math.cos(rad(a2)), y - r * Math.sin(rad(a2))];
    return P(`M${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 0 ${a2 > a1 ? 0 : 1} ${f1(p2[0])} ${f1(p2[1])}`, cls || 's-amber', ` fill="none" stroke-width="${w || 2.4}"`);
  };
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask') {
    b += P('M20 26 C70 96 120 178 196 184 C260 189 310 170 346 144', 'k-none s-muted', ' fill="none" stroke-width="2" stroke-dasharray="6 5"');
    b += head(346, 144, -36, 'k-muted', 10);
    b += sprite('c172s-side', 196, 176, 104, -20);
    b += R(14, 136, 118, 30, 'k-card s-line', 8, ' stroke-width="1.2"') + T(73, 156, '100 knots', 'am z15 w8 mono');
    b += T(196, 222, 'Pull back sharply', 'am z14 w7');
    b += R(214, 18, 138, 64, 'k-amberlo s-amber', 10, ' stroke-width="1.6"');
    b += T(283, 44, 'Can the wing', 'am z15 w8') + T(283, 66, 'stall here?', 'am z15 w8 k-amber');
    return { vb: [360, 234], body: b, alt: 'An airplane dives along a dashed flight path at 100 knots. At the bottom of the dive the pilot pulls back sharply, and the nose rises while the path still points down. A box asks whether the wing can stall here.' };
  }

  if (mode === 'solved') {
    const cx = 190, cy = 120, len = 210, pitch = 14;
    b += foil(cx, cy, len, pitch);
    b += chord(cx, cy, len, pitch, .18);
    const [lx, ly] = pt(cx, cy, len, pitch, 0, 0);
    for (let i = 0; i < 3; i++) {
      const sx = 352, sy = 196 + i * 14, ex = 250 - i * 4, ey = sy - (sx - ex) * Math.tan(rad(12));
      b += arrow(sx, sy - 52, ex, ey - 52, 'cyan', 2.2, 9);
    }
    b += L(lx, ly, lx + 120, ly + 120 * Math.tan(rad(12)), 's-cyan', 1.4, ' stroke-dasharray="3 4"');
    b += arc(lx, ly, 70, pitch, -12, 's-amber', 2.6);
    b += T(lx - 94, ly + 66, 'Angle of attack', 'z14 w8 k-amber halo');
    b += T(lx - 94, ly + 84, 'past critical', 'z14 w8 k-amber halo');
    for (let i = 0; i < 4; i++) {
      const x = 196 - i * 42, y = 74 + i * 9;
      b += P(`M${x} ${y} q-10 -16 -22 -4 q-6 10 -18 -2`, 'k-none s-muted', ' fill="none" stroke-width="1.8" stroke-linecap="round"');
    }
    b += T(124, 30, 'Airflow separates from the top', 'am z14 w7 k-muted');
    b += T(330, 70, 'Relative wind', 'ae z14 w8 k-cyan halo');
    b += R(8, 198, 344, 34, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 220, 'Stalled at 100 knots, far above stall speed', 'am z14 w8');
    return { vb: [360, 240], body: b, alt: 'The wing in the sharp pull. Its chord line points up, but the airplane still moves along a path that points down, so the relative wind comes from ahead and below. The angle between them is past the critical angle of attack, the airflow separates from the top of the wing, and the wing stalls at 100 knots, far above its normal stall speed.' };
  }

  if (mode === 'forces') {
    b += sprite('c172s-side', 180, 126, 176, 0);
    b += arrow(176, 108, 176, 18, 'green', 3.4, 13) + T(188, 34, 'Lift', 'z15 w8 k-green halo');
    b += arrow(184, 146, 184, 236, 'ink', 3.4, 13) + T(196, 228, 'Weight', 'z15 w8 halo');
    b += arrow(274, 126, 342, 126, 'acc', 3.2, 12) + T(346, 112, 'Thrust', 'ae z15 w8 k-acc halo');
    b += arrow(86, 126, 18, 126, 'ink', 3.2, 12) + T(14, 112, 'Drag', 'z15 w8 halo');
    b += T(14, 162, 'Steady flight:', 'z14 k-muted') + T(14, 180, 'each pair cancels', 'z14 k-muted');
    return { vb: [360, 246], body: b, alt: 'An airplane in straight-and-level flight with four arrows. Lift points up and weight points down, and they are drawn the longest. Thrust points forward and drag points back, and they are shorter. In steady flight each opposing pair cancels.' };
  }

  if (mode === 'aoa') {
    const cx = 170, cy = 118, len = 230, deg = 10;
    b += foil(cx, cy, len, deg);
    b += chord(cx, cy, len, deg, .12);
    const [lx, ly] = pt(cx, cy, len, deg, 0, 0), [tx, ty] = pt(cx, cy, len, deg, 1, 0);
    for (let i = 0; i < 3; i++) b += arrow(354, 168 + i * 16, 240, 168 + i * 16, 'cyan', 2.2, 9);
    b += L(lx, ly, lx + 70, ly, 's-cyan', 1.4, ' stroke-dasharray="3 4"');
    b += L(lx, ly, lx + 70 * Math.cos(rad(deg)), ly - 70 * Math.sin(rad(deg)), 's-ink', 1.6, ' stroke-dasharray="6 4"');
    b += arc(lx, ly, 58, 0, deg, 's-amber', 2.6);
    b += T(354, ly + 40, 'Angle of attack', 'ae z14 w8 k-amber halo');
    b += T(354, 228, 'Relative wind', 'ae z14 w8 k-cyan');
    b += T(lx - 10, ly - 26, 'Leading edge', 'ae z14 w7 halo');
    b += T(tx - 4, ty + 34, 'Trailing edge', 'z14 w7 halo');
    b += T(14, 100, 'Chord line', 'z14 w8');
    b += arrow(16, 214, 120, 214, 'muted', 2, 9) + T(16, 236, 'Flight path', 'z14 k-muted');
    return { vb: [360, 246], body: b, alt: 'A wing section flying to the right. A dashed chord line runs from the trailing edge through the leading edge. The relative wind blows from ahead, opposite the flight path. The angle of attack is the angle between the chord line and the relative wind.' };
  }

  if (mode === 'speed') {
    const rows = [['High speed', 3], ['Cruise speed', 6], ['Low speed', 12]];
    rows.forEach(([name, deg], i) => {
      const y = 8 + i * 78, cy = y + 40;
      b += card(6, y, 348, 70);
      b += T(18, y + 24, name, 'z14 w8') + T(18, y + 46, 'Level flight', 'z14 k-muted');
      b += foil(170, cy, 120, deg);
      b += chord(170, cy, 120, deg, .1);
      const [lx, ly] = pt(170, cy, 120, deg, 0, 0);
      b += L(lx, ly, lx + 60, ly, 's-cyan', 1.4, ' stroke-dasharray="3 4"');
      b += L(lx, ly, lx + 60 * Math.cos(rad(deg)), ly - 60 * Math.sin(rad(deg)), 's-ink', 1.4, ' stroke-dasharray="6 4"');
      b += arrow(346, y + 60, 290, y + 60, 'cyan', 2, 8);
      b += T(346, y + 46, `${deg}°`, 'ae z15 w8 k-amber mono');
    });
    b += T(180, 252, 'Slower means a larger angle of attack', 'am z14 w8');
    return { vb: [360, 262], body: b, alt: 'Three wings in level flight. At high speed the angle of attack is about 3 degrees, at cruise speed about 6 and at low speed about 12. Slower flight needs a larger angle of attack to keep lift equal to weight.' };
  }

  if (mode === 'lift') {
    const cx = 196, cy = 124, len = 220, deg = 6;
    for (let i = 0; i < 3; i++) {
      const y = 44 + i * 12;
      b += P(`M354 ${y + 22} C300 ${y + 22} 250 ${y - 4} 196 ${y - 2} C140 ${y} 110 ${y + 18} 70 ${y + 34}`, 'k-none s-sblue', ' fill="none" stroke-width="1.8"');
    }
    b += T(196, 22, 'Faster air, lower pressure', 'am z14 w8 k-sblue');
    b += foil(cx, cy, len, deg);
    b += R(120, 150, 170, 26, 'k-amberlo s-amber', 8, ' stroke-width="1.2"') + T(205, 168, 'Higher pressure below', 'am z14 w8');
    b += arrow(200, 104, 200, 34, 'green', 3.4, 13) + T(212, 82, 'Lift', 'z15 w8 k-green halo');
    for (let i = 0; i < 3; i++) b += arrow(84 - i * 4, 132 + i * 12, 30 - i * 4, 168 + i * 12, 'ink', 2, 8);
    b += T(14, 222, 'Downwash: the wing pushes air down,', 'z14 w7') + T(14, 240, 'and the air pushes the wing up', 'z14 w7');
    return { vb: [360, 250], body: b, alt: 'A wing section with the air flowing over it. Above the wing the air speeds up and its pressure drops. Below the wing the pressure is higher. Behind the wing the air is turned downward, a downwash, and the reaction pushes the wing up. Lift points up from the wing.' };
  }

  if (mode === 'stall') {
    const x0 = 46, y0 = 196, W = 290, H = 160, X = a => x0 + a / 22 * W, Y = c => y0 - c / 1.8 * H;
    b += L(x0, y0, x0 + W, y0, 's-ink', 1.6) + L(x0, y0, x0, y0 - H - 6, 's-ink', 1.6);
    [0, 10, 20].forEach(a => { b += L(X(a), y0, X(a), y0 + 5, 's-ink', 1.4) + T(X(a), y0 + 22, `${a}°`, 'am z14 mono'); });
    b += T(x0 + W, y0 + 40, 'Angle of attack', 'ae z14 w7');
    b += T(x0 - 16, y0 - H / 2, 'Lift', 'am z14 w7 k-green', ` transform="rotate(-90 ${x0 - 16} ${y0 - H / 2})"`);
    const pts = [[0, .2], [4, .62], [8, 1.02], [12, 1.36], [16, 1.6], [18, 1.68], [20, 1.72], [21, 1.5], [22, 1.18]];
    b += P('M' + pts.map(([a, c]) => `${f1(X(a))} ${f1(Y(c))}`).join(' L'), 'k-none s-green', ' fill="none" stroke-width="3" stroke-linejoin="round"');
    b += L(X(20), Y(1.72), X(20), y0, 's-amber', 2, ' stroke-dasharray="5 4"');
    b += Ci(X(20), Y(1.72), 5, 'k-amber');
    b += T(X(20) - 6, Y(1.72) - 12, 'Critical angle of attack', 'ae z14 w8 k-amber halo');
    b += T(354, y0 - 18, 'Stall', 'ae z14 w8 k-amber halo');
    b += T(X(8), Y(.5), 'More angle, more lift', 'am z14 k-muted halo');
    return { vb: [360, 246], body: b, alt: 'A graph of lift against angle of attack for one wing section. Lift rises steadily as the angle of attack grows, peaks at the critical angle of attack, 20 degrees for this wing, and then falls off rapidly: the stall.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => L(x + 8, y + 46, x + 154, y + 46, 's-muted', 1.6) + T(x + 154, y + 64, 'horizon', 'ae z14 k-muted')
        + sprite('c172s-side', x + 88.7, y + 33.5, 92, -12)
        + L(x + 30, y + 46, x + 30 + 124 * Math.cos(rad(12)), y + 46 - 124 * Math.sin(rad(12)), 's-ink', 1.4, ' stroke-dasharray="6 4"')
        + arc(x + 30, y + 46, 40, 0, 12, 's-amber', 2.4),
      (x, y) => foil(x + 80, y + 36, 110, 12) + chord(x + 80, y + 36, 110, 12, .08)
        + arrow(x + 156, y + 50, x + 112, y + 50, 'cyan', 2, 8) + T(x + 156, y + 72, 'relative wind', 'ae z14 k-cyan')
    ];
    let h = 0;
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 118 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-cyan' : 'k-card s-line');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 40);
      lines[i].forEach((ln, k) => { b += T(x + 12, 132 + k * 18, ln, 'z14'); });
      h = Math.max(h, hh);
    });
    return { vb: [360, h + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/fm_deck.js ---- */
{
/* FIG.fm_deck: flight deck management and the passenger briefing (lesson flight-deck-management-and-passenger-briefing).
   Modes: 'ask' (a door pops open just after lift-off, and a question), 'solved' (the same, answered: fly the airplane
   and leave the door alone), 'ramp' (refueling, passengers and baggage on the ramp), 'belts' (what 91.107 asks of the
   pilot in command, and when; optional f.lines, f.foot and f.alt override its rows, footer lines and alt text), 'safety' (the SAFETY list, one letter a row), 'checklist' (the phases that call for a
   checklist, and do then check), 'sterile' (a flight profile with its two sterile stretches). The trap passes the
   lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.fm_deck = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += L(10, 176, 350, 176, 's-line', 2);
    b += P('M20 176 C80 176 120 150 200 110', 'k-none s-line', ' stroke-width="1.6" stroke-dasharray="5 5"');
    b += sprite('c172s-side', 236, 92, 130, -14);
    b += Ci(246, 94, 15, ok ? 'k-none s-green' : 'k-none s-amber', ' stroke-width="2.4"');
    if (!ok) {
      [[-1, -1], [1, -1], [1, 1]].forEach(([dx, dy]) => { b += L(246 + dx * 20, 94 + dy * 20, 246 + dx * 28, 94 + dy * 28, 's-amber', 2.4); });
      b += T(300, 140, 'Door open', 'am z14 w8 k-amber');
      b += T(110, 34, 'Just after lift-off,', 'am z14') + T(110, 53, 'with a friend aboard', 'am z14');
      b += T(180, 202, 'What do you do first?', 'am z15 w8');
      return { vb: [360, 214], body: b, alt: 'A small airplane climbing just after lift-off, with a friend aboard. Its cabin door has popped open. What do you do first?' };
    }
    b += T(300, 140, 'Leave it alone', 'am z14 w8 k-green');
    b += T(16, 26, 'Fly the airplane', 'z15 w8 k-green');
    b += T(16, 46, 'Climb to pattern altitude', 'z14') + T(16, 64, 'Normal pattern, normal landing', 'z14');
    b += T(180, 202, 'Close the door on the ground', 'am z14 w8 k-green');
    return { vb: [360, 214], body: b, alt: 'The same airplane climbing with its door open. Fly the airplane and leave the door alone. Climb to pattern altitude, fly a normal pattern and make a normal landing. Close the door on the ground.' };
  }

  if (mode === 'ramp') {
    const rows = [['Refueling', 'Passengers out, and you watch the fuel go in'], ['Passengers on the ramp', 'Move only as directed, or with an escort'],
      ['Baggage', 'You supervise the loading, and it is secured'], ['Loose or badly loaded bags', 'Can shift the center of gravity']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 52, warn = i === 3;
      b += card(8, y, 344, 46, warn ? 'k-none s-amber' : 'k-card s-line');
      b += T(22, y + 19, k, 'z14 w8') + T(22, y + 37, v, `z14${warn ? ' k-amber' : ' k-muted'}`);
      b += Ci(330, y + 23, 7, warn ? 'k-amber' : 'k-green');
    });
    return { vb: [360, 216], body: b, alt: 'Four rows. Refueling: passengers out, and you watch the fuel go in. Passengers on the ramp move only as directed, or with an escort. You supervise the baggage loading, and it is secured. Loose or badly loaded bags can shift the center of gravity.' };
  }

  if (mode === 'belts') {
    const rows = f.lines || [['Before takeoff', 'Brief each person on how to fasten', 'and unfasten the belt and harness'],
      ['Before taxi, takeoff, landing', 'Tell each person to fasten', 'the belt and harness'],
      ['Taxi, takeoff, landing', 'Each person in an approved seat,', 'belt secured about them']];
    rows.forEach(([k, a, c], i) => {
      const y = 8 + i * 66;
      b += card(8, y, 344, 58);
      b += R(8, y, 8, 58, 'k-acc', 3);
      b += T(26, y + 20, k, 'z14 w8 k-acc') + T(26, y + 38, a, 'z14') + T(26, y + 55, c, 'z14');
    });
    const foot = f.foot || ['The pilot in command makes sure of all three'];
    foot.forEach((t, i) => { b += T(180, 216 + i * 19, t, 'am z14 w8'); });
    return { vb: [360, 207 + foot.length * 19], body: b, alt: f.alt || 'Three rows. Before takeoff, brief each person on how to fasten and unfasten the belt and harness. Before taxi, takeoff and landing, tell each person to fasten the belt and harness. During taxi, takeoff and landing, each person sits in an approved seat with the belt secured. The pilot in command makes sure of all three.' };
  }

  if (mode === 'safety') {
    const rows = [['S', 'Seat belts, harness, seat locked'], ['A', 'Air vents and cabin controls'], ['F', 'Fire extinguisher'],
      ['E', 'Exit doors and the evacuation plan'], ['T', 'Traffic, and when to stay quiet'], ['Y', 'Your questions']];
    rows.forEach(([l, t], i) => {
      const y = 8 + i * 34;
      b += R(10, y, 30, 28, 'k-acc', 6);
      b += T(25, y + 20, l, 'am z15 w8 k-on');
      b += T(52, y + 19, t, 'z14');
      if (i < 5) b += L(52, y + 31, 350, y + 31, 's-line', 1);
    });
    return { vb: [360, 214], body: b, alt: 'The SAFETY list, one letter a row. S: seat belts, shoulder harness and seat locked. A: air vents and cabin controls. F: fire extinguisher. E: exit doors and the evacuation plan. T: traffic, and when to stay quiet. Y: your questions.' };
  }

  if (mode === 'checklist') {
    const ph = ['Preflight inspection', 'Before engine start', 'Engine starting', 'Before taxiing', 'Before takeoff', 'After takeoff',
      'Cruise', 'Descent', 'Before landing', 'After landing', 'Engine shutdown'];
    ph.forEach((t, i) => {
      const col = i < 6 ? 0 : 1, row = i < 6 ? i : i - 6, x = 10 + col * 178, y = 14 + row * 27;
      b += R(x, y, 16, 16, 'k-none s-green', 3, ' stroke-width="1.6"');
      b += P(`M${x + 3} ${y + 8} L${x + 7} ${y + 12} L${x + 13} ${y + 4}`, 'k-none s-green', ' stroke-width="2"');
      b += T(x + 24, y + 13, t, 'z14');
    });
    b += card(188, 150, 164, 30, 'k-none s-acc');
    b += T(270, 170, 'Do it, then check it', 'am z14 w8 k-acc');
    return { vb: [360, 190], body: b, alt: 'The phases that call for a checklist, each ticked: preflight inspection, before engine start, engine starting, before taxiing, before takeoff, after takeoff, cruise, descent, before landing, after landing and engine shutdown. Do it, then check it.' };
  }

  if (mode === 'sterile') {
    const g = 150;
    b += L(10, g, 350, g, 's-line', 2);
    b += R(30, 30, 92, g - 30, 'k-amberlo', 0) + R(244, 30, 92, g - 30, 'k-amberlo', 0);
    b += P(`M30 ${g} L122 84 L244 84 L336 ${g}`, 'k-none s-ink', ' stroke-width="2.4" stroke-linejoin="round"');
    b += T(76, 22, 'Sterile', 'am z14 w8 k-amber') + T(290, 22, 'Sterile', 'am z14 w8 k-amber');
    b += T(183, 30, 'Cruise', 'am z14 w8 k-green');
    b += T(183, 50, 'Talk when the', 'am z14 k-green') + T(183, 68, 'workload is low', 'am z14 k-green');
    b += T(76, g + 20, 'Departure to', 'am z14') + T(76, g + 38, 'the first altitude', 'am z14');
    b += T(290, g + 20, 'First vector or', 'am z14') + T(290, g + 38, 'descent to land', 'am z14');
    return { vb: [360, 200], body: b, alt: 'A flight profile. From departure to the first intermediate altitude the flight deck is sterile. In cruise, talk when the workload is low. From the first radar vector or the descent for the approach to landing, it is sterile again.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Fly first, talk when it is quiet', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Fly first, talk when it is quiet.' };
};
}
/* ---- content/school/_fig/fo_fuel.js ---- */
{
/* FIG.fo_fuel: the fuel and oil systems (lesson fuel-and-oil-systems), built up one part at a time from PHAK chapter 7
   and AFH chapter 2. Colours: sblue the fuel, cyan the air, amber the warning, green correct, the oil slate, the rest
   ink. Modes: 'ask' (both fuel gauges read half on the preflight), 'solved' (the gauge beside the tank's real level:
   gauges need be accurate only at empty), 'feed' (Figure 7-30: tanks above the carburetor feed by gravity, tanks below
   it need an engine-driven pump and an electric one), 'vent' (the tank's vent, and the selector of Figure 7-31 with
   LEFT, RIGHT, BOTH and OFF), 'sump' (water sinks to the sump, the strainer, the sample with beads of water), 'grades'
   (Figure 7-32: 80 red, 100 green, 100LL blue, jet fuel clear or straw), 'oil' (Figure 7-17: the wet sump, the pump,
   the filter and cooler, and the oil pressure gauge's green and red). The trap passes the lesson's trap object, which
   has rows: with no mode it draws 'trap' (jet fuel lets the engine start and run, then it fails after takeoff). */
FIG.fo_fuel = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const arcD = (cx, cy, r, d1, d2) => {
    const [x1, y1] = pol(cx, cy, r, d1), [x2, y2] = pol(cx, cy, r, d2);
    return `M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${Math.abs(d2 - d1) > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`;
  };
  /* A fuel quantity gauge: a top half dial from E (-60 deg) to F (+60 deg), the needle at frac. */
  const gauge = (cx, cy, r, frac, label) => {
    let g = P(arcD(cx, cy, r, -60, 60), 'k-none s-ink', ' fill="none" stroke-width="2.2"');
    for (let k = 0; k <= 4; k++) { const d = -60 + k * 30, [a, c] = pol(cx, cy, r, d), [e, h] = pol(cx, cy, r - 7, d); g += L(a, c, e, h, 's-ink', 1.6); }
    const [ex, ey] = pol(cx, cy, r + 11, -64), [fx, fy] = pol(cx, cy, r + 11, 64);
    g += T(ex, ey + 4, 'E', 'am z14 w8 mono') + T(fx, fy + 4, 'F', 'am z14 w8 mono');
    const [nx, ny] = pol(cx, cy, r - 8, -60 + 120 * frac);
    g += L(cx, cy, nx, ny, 's-sblue', 3, ' stroke-linecap="round"') + Ci(cx, cy, 4, 'k-ink');
    if (label) g += T(cx, cy + 22, label, 'am z14 w7 k-muted');
    return g;
  };
  /* A wing tank seen from the front: an outline with its fuel filled to frac. */
  const tank = (x, y, w, h, frac, cls) => {
    const fh = h * frac;
    return R(x, y + h - fh, w, fh, cls || 'k-sblo', 0) + R(x, y, w, h, 'k-none s-ink', 6, ' stroke-width="2"');
  };
  const box = (x, y, w, h, t, cls) => R(x, y, w, h, cls || 'k-card s-ink', 6, ' stroke-width="1.6"') + T(x + w / 2, y + h / 2 + 5, t, 'am z14 w7');

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += T(180, 24, solved ? 'Look in the tank, then compare' : 'Preflight: both fuel gauges read half', 'am z15 w8');
    if (!solved) {
      b += card(20, 40, 150, 120) + gauge(95, 120, 50, .5, 'LEFT');
      b += card(190, 40, 150, 120) + gauge(265, 120, 50, .5, 'RIGHT');
      b += R(60, 176, 240, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 202, 'Is a visual check needed?', 'am z15 w8');
      return { vb: [360, 226], body: b, alt: 'The preflight inspection. Two fuel quantity gauges, LEFT and RIGHT, each with its needle halfway between E and F. A box asks whether a visual check of the tanks is still needed.' };
    }
    b += card(20, 40, 150, 120) + gauge(95, 120, 50, .5, 'Gauge');
    b += card(190, 40, 150, 120) + tank(215, 62, 100, 60, .18) + T(265, 146, 'In the tank', 'am z14 w7 k-muted');
    b += T(265, 56, '?', 'am z14 w8 k-amber');
    b += R(10, 176, 340, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 196, 'Gauges need be accurate only at empty', 'am z14 w8');
    b += R(10, 214, 340, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 234, 'Check each tank by eye before flight', 'am z14 w8');
    return { vb: [360, 254], body: b, alt: 'The gauge beside the tank. The fuel quantity gauge reads half, but the tank itself holds far less fuel. Certification rules require fuel gauges to be accurate only when they read empty, so check the fuel level in each tank by eye on the preflight and compare it with the gauge.' };
  }

  if (mode === 'feed') {
    b += card(6, 6, 170, 232) + card(184, 6, 170, 232);
    b += T(91, 28, 'High wing', 'am z15 w8') + T(269, 28, 'Low wing', 'am z15 w8');
    /* High wing: the tanks sit above the carburetor, and fuel falls to it. */
    b += P('M20 58 H162', 'k-none s-ink', ' stroke-width="5" stroke-linecap="round"');
    b += tank(28, 44, 44, 22, .7) + tank(110, 44, 44, 22, .7);
    b += P('M50 66 V86 H91 M132 66 V86 H91 V150', 'k-none s-sblue', ' fill="none" stroke-width="3"');
    b += box(56, 150, 70, 28, 'Carb');
    b += arrow(150, 92, 150, 140, 'sblue', 2.4, 9) + T(150, 162, 'Gravity', 'am z14 w7 k-sblue');
    b += T(91, 206, 'Tanks above the', 'am z14') + T(91, 224, 'carburetor', 'am z14');
    /* Low wing: the tanks sit below the carburetor, so pumps push fuel up. */
    b += box(234, 46, 70, 28, 'Carb');
    b += P('M198 196 H340', 'k-none s-ink', ' stroke-width="5" stroke-linecap="round"');
    b += tank(204, 176, 44, 22, .7) + tank(290, 176, 44, 22, .7);
    b += P('M226 176 V160 H269 M312 176 V160 H269 V74', 'k-none s-sblue', ' fill="none" stroke-width="3"');
    /* pumps 'inline' (the fix of the one review, 2026-12-17): both pumps sit in the fuel line, and an arrow shows the
       fuel going up through them to the carburetor. */
    if (f.pumps === 'inline') {
      b += box(213, 118, 112, 24, 'Electric pump', 'k-card s-amber') + box(213, 84, 112, 24, 'Engine pump', 'k-card s-ink');
      b += arrow(338, 150, 338, 82, 'sblue', 2.4, 9);
    } else {
      b += box(196, 112, 66, 26, 'Electric', 'k-card s-amber') + box(276, 86, 70, 26, 'Engine', 'k-card s-ink');
    }
    b += T(269, 226, 'Two pumps', 'am z14');
    if (f.pumps === 'inline') return { vb: [360, 244], body: b, alt: 'Two fuel systems side by side, after PHAK Figure 7-30. On a high-wing airplane the wing tanks sit above the carburetor, and gravity feeds the fuel down to it. On a low-wing airplane the tanks sit below the carburetor, so the fuel goes up through two pumps in the fuel line: an electric pump for starting and for when the engine pump fails, and the engine-driven pump.' };
    return { vb: [360, 244], body: b, alt: 'Two fuel systems side by side, after PHAK Figure 7-30. On a high-wing airplane the wing tanks sit above the carburetor, and gravity feeds the fuel down to it. On a low-wing airplane the tanks sit below the carburetor, so an engine-driven pump moves the fuel, with an electric pump for starting and for when the engine pump fails.' };
  }

  if (mode === 'vent') {
    b += card(6, 6, 170, 226) + card(184, 6, 170, 226);
    b += T(91, 28, 'The tank vent', 'am z15 w8') + T(269, 28, 'The selector', 'am z15 w8');
    b += tank(30, 70, 120, 60, .55);
    b += P('M130 70 V48 H160', 'k-none s-ink', ' fill="none" stroke-width="2.4"') + arrow(170, 48, 140, 48, 'cyan', 2, 8);
    b += T(90, 62, 'Air in', 'am z14 w7 k-cyan');
    b += arrow(90, 130, 90, 162, 'sblue', 2.6, 9) + T(90, 180, 'Fuel out', 'am z14 w7 k-sblue');
    b += T(91, 204, 'Blocked vent:', 'am z14 w7 k-amber') + T(91, 222, 'the engine starves', 'am z14 w7 k-amber');
    const cx = 269, cy = 124;
    b += Ci(cx, cy, 52, 'k-card s-ink', ' stroke-width="2"');
    b += T(cx - 34, cy - 6, 'LEFT', 'am z14 w8 mono') + T(cx + 34, cy - 6, 'RIGHT', 'am z14 w8 mono');
    b += T(cx, cy + 42, 'OFF', 'am z14 w8 mono k-muted') + T(cx, cy - 32, 'BOTH', 'am z14 w8 mono k-green');
    b += P(`M${cx} ${cy - 22} L${cx - 7} ${cy + 14} L${cx + 7} ${cy + 14} Z`, 'k-green') + Ci(cx, cy, 5, 'k-ink');
    b += T(cx, 204, 'Check the placard', 'am z14') + T(cx, 222, 'for each position', 'am z14');
    return { vb: [360, 238], body: b, alt: 'Two parts of the fuel system. On the left, a wing tank with a vent tube: air comes in as fuel goes out to the engine, and a blocked vent starves the engine. On the right, a fuel selector valve after PHAK Figure 7-31, with LEFT, RIGHT, BOTH and OFF, set to BOTH. Placards show any limits on each position.' };
  }

  if (mode === 'sump') {
    b += T(180, 24, 'Water is heavier than fuel', 'am z15 w8');
    b += R(30, 48, 180, 80, 'k-sblo', 0) + R(30, 40, 180, 88, 'k-none s-ink', 8, ' stroke-width="2"');
    b += P('M100 128 H140 V146 H100 Z', 'k-cyanlo s-ink', ' stroke-width="1.6"');
    [[108, 138], [118, 141], [128, 137], [134, 142], [60, 112], [170, 116]].forEach(([x, y]) => { b += Ci(x, y, 3, 'k-cyan'); });
    b += arrow(60, 96, 60, 108, 'cyan', 1.6, 6) + arrow(170, 100, 170, 112, 'cyan', 1.6, 6);
    b += L(120, 146, 120, 162, 's-ink', 3) + T(120, 180, 'Sump drain', 'am z14 w7');
    b += T(120, 70, 'Fuel', 'am z14 w7 k-sblue');
    b += P('M210 84 H246', 'k-none s-sblue', ' stroke-width="3"') + box(246, 70, 76, 28, 'Strainer') + P('M322 84 H350', 'k-none s-sblue', ' stroke-width="3"');
    /* The sample jar: fuel with beads of water at its bottom. */
    b += R(258, 120, 52, 70, 'k-sblo', 6) + R(258, 120, 52, 70, 'k-none s-ink', 6, ' stroke-width="1.8"');
    [[270, 182], [282, 184], [294, 181], [276, 176], [300, 185]].forEach(([x, y]) => { b += Ci(x, y, 3.2, 'k-cyan'); });
    b += T(284, 208, 'Beads of water', 'am z14 w7 k-cyan');
    b += R(10, 222, 340, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 242, 'Keep sampling until no water shows', 'am z14 w8');
    return { vb: [360, 262], body: b, alt: 'A fuel tank with water droplets sinking through the fuel to the sump, the low point, where a drain lets them out. Fuel leaves the tank through a strainer. A sample jar of fuel shows beads of water at its bottom. Keep taking samples until no water shows.' };
  }

  if (mode === 'grades') {
    b += T(180, 24, 'The dye shows the grade', 'am z15 w8');
    const chips = [['80', 'Red', 'k-redlo s-red'], ['100', 'Green', 'k-greenlo s-green'], ['100LL', 'Blue', 'k-bluelo s-blue'], ['Jet A', 'Clear or straw', 'k-amberlo s-amber']];
    chips.forEach(([g, c, cls], i) => {
      const x = 10 + i * 86;
      b += R(x, 40, 78, 86, cls, 8, ' stroke-width="1.6"') + T(x + 39, 76, g, 'am z16 w8 mono') + T(x + 39, 100, c.split(' ')[0] + (c.includes(' ') ? ' or' : ''), 'am z14 w7');
      if (c.includes(' ')) b += T(x + 39, 118, 'straw', 'am z14 w7');
    });
    b += R(10, 138, 248, 30, 'k-card s-line', 8, ' stroke-width="1.2"') + T(134, 158, 'Avgas: gasoline smell', 'am z14 w7');
    b += T(310, 158, 'Kerosene', 'am z14 w7 k-amber');
    b += R(10, 180, 340, 30, 'k-greenlo s-green', 8, ' stroke-width="1.4"') + T(180, 200, 'No proper grade: use the next higher', 'am z14 w8');
    b += R(10, 218, 340, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 238, 'Never a lower grade', 'am z14 w8');
    return { vb: [360, 258], body: b, alt: 'The fuel colour code, after PHAK Figure 7-32. Grade 80 avgas is red, 100 is green and 100LL is blue. Jet A is colorless or straw and smells of kerosene. If the proper grade is not available, use the next higher grade, and never a lower one.' };
  }

  if (mode === 'oil') {
    b += T(180, 24, 'Wet sump: the oil lives in the engine', 'am z15 w8');
    b += box(20, 44, 196, 40, 'Engine moving parts');
    b += box(20, 190, 196, 32, 'Oil sump', 'k-slatelo s-slate');
    /* back 'side' (the fix of the one review, 2026-12-17): the oil drains back to the sump down its own line, clear of
       the pump. */
    if (f.back === 'side') {
      b += box(46, 128, 60, 28, 'Pump') + box(120, 128, 96, 28, 'Filter, cooler');
      b += arrow(76, 190, 76, 160, 'slate', 2.4, 8) + arrow(106, 142, 116, 142, 'slate', 2.4, 8);
      b += arrow(168, 128, 168, 88, 'slate', 2.4, 8) + arrow(30, 84, 30, 186, 'slate', 2, 8, '5 4');
      b += T(38, 112, 'Back', 'z14 k-muted');
    } else {
      b += box(20, 128, 80, 28, 'Pump') + box(120, 128, 96, 28, 'Filter, cooler');
      b += arrow(60, 190, 60, 160, 'slate', 2.4, 8) + arrow(100, 142, 116, 142, 'slate', 2.4, 8);
      b += arrow(168, 128, 168, 88, 'slate', 2.4, 8) + arrow(36, 84, 36, 186, 'slate', 2, 8, '5 4');
      b += T(44, 112, 'Back', 'z14 k-muted');
    }
    const cx = 290, cy = 110, r = 52;
    b += Ci(cx, cy, r + 6, 'k-card s-ink', ' stroke-width="1.8"');
    b += P(arcD(cx, cy, r - 6, -30, 40), 'k-none s-green', ' fill="none" stroke-width="7"');
    b += P(arcD(cx, cy, r - 6, -70, -62), 'k-none s-red', ' fill="none" stroke-width="7"') + P(arcD(cx, cy, r - 6, 62, 70), 'k-none s-red', ' fill="none" stroke-width="7"');
    const [nx, ny] = pol(cx, cy, r - 14, 5);
    b += L(cx, cy, nx, ny, 's-ink', 2.6, ' stroke-linecap="round"') + Ci(cx, cy, 4, 'k-ink');
    b += T(cx, cy + 30, 'OIL PRESS', 'am z14 w8 mono');
    b += T(cx, 196, 'Green: normal', 'am z14 w7 k-green') + T(cx, 214, 'Red: min and max', 'am z14 w7 k-red');
    return { vb: [360, 232], body: b, alt: 'A wet-sump oil system after PHAK Figure 7-17. The pump draws oil from the sump in the engine and sends it through the filter and cooler to the moving parts, and the oil drains back to the sump' + (f.back === 'side' ? ' down its own line, clear of the pump' : '') + '. Beside it, the oil pressure gauge: a green arc for the normal range and red marks for the minimum and maximum pressures.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => R(x + 52, y, 52, 70, 'k-amberlo', 6) + R(x + 52, y, 52, 70, 'k-none s-ink', 6, ' stroke-width="1.8"') + T(x + 78, y + 90, 'Clear or straw', 'am z14 k-amber'),
      (x, y) => P(`M${x + 10} ${y + 70} H${x + 50} L${x + 120} ${y + 20}`, 'k-none s-ink', ' fill="none" stroke-width="2.4"')
        + L(x + 108, y + 14, x + 132, y + 38, 's-amber', 3) + L(x + 132, y + 14, x + 108, y + 38, 's-amber', 3) + T(x + 78, y + 90, 'After takeoff', 'am z14 k-amber')
    ];
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 170 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-amber' : 'k-card s-line');
      wrapT(r[0], 146, 15, true).slice(0, 2).forEach((ln, k) => { b += T(x + 12, 28 + k * 18, ln, 'z15 w8'); });
      b += draw[i](x + 6, 62);
      lines[i].forEach((ln, k) => { b += T(x + 12, 188 + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/fv_air.js ---- */
{
/* FIG.fv_air: fog, haze, smoke and visibility (lesson fog-visibility-and-obstructions). Colours: light blue moist or
   cold air and cold surfaces, amber warm water and what goes wrong, green what stays clear, the fog itself the cloud
   fill, the rest ink. Modes: 'ask' (a breeze carries moist air off cold water toward a coastal airport in daylight: fog?),
   'solved' (advection fog rolls over the coast with a breeze up to about 15 kt, at any time of day), 'spread'
   (temperature falling toward the dew point through the night, fog once the spread is within 2 °C or 4 °F),
   'radiation' (a clear night with light wind, the ground cools and fog pools in the valley, winds up to about 5 kt
   deepen it), 'wind' (advection fog with wind up to about 15 kt, upslope fog with 5 to 15 kt, stronger wind lifts both
   into low stratus), 'other' (frontal, steam and freezing fog), 'haze' (clear air to air above the haze top, a poor
   slant view down through it). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap'
   (what is reported against what the pilot may see). Not to scale. */
FIG.fv_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';

  const coast = () => R(0, 176, 170, 60, 'k-sblo') + R(170, 176, 190, 60, 'k-land') + L(0, 176, 360, 176, 's-ink', 1.6)
    + R(214, 184, 120, 8, 'k-card s-line', 2, ' stroke-width="1.2"')
    + T(85, 216, 'Cold water', 'am z14 w7 k-sblue') + T(274, 216, 'Airport', 'am z14 w7')
    + Ci(312, 34, 14, 'k-amber');

  if (mode === 'ask') {
    b += coast();
    b += arrow(24, 140, 236, 140, 'sblue', 2.6, 11);
    b += T(120, 126, 'Moist air, steady breeze', 'am z14 w7 halo');
    b += T(296, 146, 'Fog?', 'am z15 w8 k-amber halo');
    b += T(312, 68, 'Daytime', 'am z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'A coastal airport in the daytime. A steady breeze carries moist air off cold water toward the airport. A question mark asks whether fog can form.' };
  }

  if (mode === 'solved') {
    b += coast();
    b += P('M0 120 H214 C246 120 262 142 264 176 H0 Z', 'k-cloud s-line', ' stroke-width="1.2" opacity=".94"');
    b += T(110, 154, 'Advection fog', 'am z15 w8');
    b += arrow(30, 96, 236, 96, 'sblue', 2.4, 10);
    b += T(130, 84, 'Breeze up to about 15 kt', 'am z14 w7 halo');
    b += T(348, 68, 'Any time of day', 'ae z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'Advection fog rolls in off the cold water and over the coastal airport. A breeze of up to about 15 knots carries it, and it can move in at any time of day or night.' };
  }

  if (mode === 'spread') {
    b += R(244, 20, 104, 182, 'k-greenlo', 8);
    b += L(40, 202, 348, 202, 's-ink', 2) + L(40, 202, 40, 16, 's-ink', 2);
    b += P('M50 60 C140 70 220 124 336 152', 'k-none s-amber', ' fill="none" stroke-width="2.8" stroke-linecap="round"');
    b += P('M50 172 C150 170 230 166 336 160', 'k-none s-sblue', ' fill="none" stroke-width="2.8" stroke-linecap="round"');
    b += R(250, 168, 92, 16, 'k-cloud s-line', 8, ' stroke-width="1.2"');
    b += T(50, 44, 'Temperature', 'z14 w7 k-amber');
    b += T(50, 192, 'Dew point', 'z14 w7 k-sblue');
    b += T(340, 40, '2 °C (4 °F)', 'ae z14 w8 k-green') + T(340, 58, 'or less', 'ae z14 w8 k-green');
    b += T(340, 80, 'Fog can form', 'ae z14 k-green');
    b += T(44, 224, 'Evening', 'z14 k-muted') + T(348, 224, 'Before sunrise', 'ae z14 k-muted');
    return { vb: [360, 232], body: b, alt: 'Temperature and dew point through the night. The temperature falls toward the dew point. Once the spread between them is 2 degrees Celsius, 4 degrees Fahrenheit, or less, fog can form near the ground.' };
  }

  if (mode === 'radiation') {
    b += R(60, 160, 240, 44, 'k-cloud', 0, ' opacity=".95"');
    b += P('M0 120 C60 120 100 204 180 204 C260 204 300 120 360 120 V236 H0 Z', 'k-land s-line', ' stroke-width="1.2"');
    b += Ci(318, 30, 12, 'k-card s-line', ' stroke-width="1.4"');
    [[24, 24], [70, 46], [292, 62], [342, 74]].forEach(([x, y]) => { b += Ci(x, y, 2, 'k-muted'); });
    b += arrow(30, 116, 30, 82, 'muted', 2, 8, '4 4') + arrow(336, 116, 336, 82, 'muted', 2, 8, '4 4');
    b += T(180, 36, 'Clear sky, light wind', 'am z15 w8');
    b += T(180, 58, 'The ground cools at night', 'am z14 k-muted');
    b += T(180, 186, 'Fog pools in low ground', 'am z14 w7 halo');
    b += T(180, 226, 'Winds up to about 5 kt deepen it', 'am z14 halo');
    return { vb: [360, 236], body: b, alt: 'Radiation fog on a clear night with light wind. The ground cools as it loses heat to the sky, and the air touching it cools to its dew point. Fog pools in the low ground of the valley. Winds up to about 5 knots deepen it.' };
  }

  if (mode === 'wind') {
    b += R(6, 8, 170, 196, 'k-card s-line', 10, ' stroke-width="1.2"') + R(184, 8, 170, 196, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(91, 32, 'Advection fog', 'am z15 w8');
    b += T(91, 58, 'Moist air', 'am z14 k-sblue');
    b += arrow(20, 72, 160, 72, 'sblue', 2.4, 10);
    b += T(91, 104, 'Up to about 15 kt', 'am z14 w8');
    b += R(16, 130, 150, 30, 'k-cloud s-line', 8, ' stroke-width="1.2"') + T(91, 150, 'Fog', 'am z14 w7');
    b += R(16, 164, 150, 26, 'k-sblo', 4) + T(91, 182, 'Colder surface', 'am z14 k-sblue');
    b += T(269, 32, 'Upslope fog', 'am z15 w8');
    b += T(269, 58, '5 to 15 kt', 'am z14 w8');
    b += T(269, 76, 'Moist, stable air', 'am z14 k-muted');
    b += P('M194 194 L300 116 L344 116 V194 Z', 'k-land s-line', ' stroke-width="1.2"');
    b += R(268, 98, 80, 26, 'k-cloud s-line', 12, ' stroke-width="1.2"') + T(308, 116, 'Fog', 'am z14 w7');
    b += arrow(206, 172, 266, 126, 'sblue', 2.4, 10);
    b += T(180, 228, 'Stronger wind lifts it into low stratus', 'am z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'Two fogs that need wind. Advection fog: moist air moves over a colder surface, and winds up to about 15 knots deepen it. Upslope fog: moist, stable air is pushed up a slope by winds of 5 to 15 knots. Stronger wind lifts either one into low stratus.' };
  }

  if (mode === 'other') {
    [4, 124, 244].forEach(x => { b += R(x, 8, 112, 204, 'k-card s-line', 10, ' stroke-width="1.2"'); });
    b += T(60, 32, 'Frontal', 'am z15 w8');
    b += cloudAt(60, 66, .8);
    [30, 48, 66, 84].forEach((x, i) => { b += L(x, 84 + (i % 2) * 6, x - 6, 104 + (i % 2) * 6, 's-sblue', 2, ' stroke-linecap="round"'); });
    b += R(14, 134, 92, 26, 'k-cloud s-line', 8, ' stroke-width="1.2"');
    b += T(60, 186, 'Rain falls', 'am z14') + T(60, 204, 'into cold air', 'am z14');
    b += T(180, 32, 'Steam', 'am z15 w8');
    b += arrow(136, 66, 226, 66, 'sblue', 2.2, 9);
    b += T(180, 56, 'Cold air', 'am z14 k-sblue');
    [146, 166, 186, 206].forEach(x => { b += P(`M${x} 152 C${x - 6} 138 ${x + 6} 124 ${x} 108`, 'k-none s-muted', ' fill="none" stroke-width="2" stroke-linecap="round"'); });
    b += R(134, 152, 92, 16, 'k-amberlo', 4);
    b += T(180, 186, 'Cold air over', 'am z14') + T(180, 204, 'warm water', 'am z14');
    b += T(300, 32, 'Freezing', 'am z15 w8');
    b += T(300, 60, '32 °F or colder', 'am z14');
    b += R(254, 84, 92, 52, 'k-cloud', 12, ' opacity=".8"');
    b += sprite('c172s-side', 300, 112, 86);
    [[266, 92], [334, 96], [276, 132], [326, 130]].forEach(([x, y]) => { b += Ci(x, y, 3, 'k-sblue'); });
    b += T(300, 186, 'Ice can coat', 'am z14') + T(300, 204, 'the airplane', 'am z14');
    return { vb: [360, 220], body: b, alt: 'Three more fogs. Frontal fog: rain falls into cold air near its dew point and saturates it. Steam fog: very cold air moves over warmer water, and rising streamers look like steam. Freezing fog: at 32 degrees Fahrenheit or colder, its droplets freeze on contact, and ice can coat the airplane.' };
  }

  if (mode === 'haze') {
    b += R(0, 110, 360, 96, 'k-mutedlo');
    b += L(0, 110, 360, 110, 's-muted', 1.4, ' stroke-dasharray="5 4"');
    b += R(0, 206, 360, 30, 'k-land') + L(0, 206, 360, 206, 's-ink', 1.6);
    b += R(236, 210, 90, 7, 'k-card s-line', 2, ' stroke-width="1.2"');
    b += T(352, 102, 'Haze top', 'ae z14 w7 k-muted');
    b += sprite('c172s-side', 84, 68, 64);
    b += arrow(126, 66, 336, 66, 'green', 2.2, 9);
    b += T(232, 54, 'Clear air to air', 'am z14 w7 k-green');
    b += arrow(110, 84, 250, 200, 'amber', 2.2, 9, '5 4');
    b += T(214, 148, 'Poor view down', 'z14 w7 k-amber halo');
    b += T(12, 196, 'Haze, smoke or dust', 'z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'An airplane flies just above the top of a haze layer. Looking across, air to air, the view is clear. Looking down at a slant through the haze, toward the runway, the view is poor.' };
  }

  /* 'trap': what the report says against what the pilot may see. */
  b += R(8, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += R(184, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'Reported', 'am z15 w8 k-green');
  b += T(268, 34, 'What you may see', 'am z15 w8 k-amber');
  [[76, '3 SM in dust', 'No airfield in sight'], [128, 'Clear above haze', 'Poor view down'], [180, 'VFR in the valley', 'Fog on the ridges']].forEach(([y, l, r], i) => {
    if (i) { b += L(18, y - 28, 166, y - 28, 's-line', 1) + L(194, y - 28, 342, y - 28, 's-line', 1); }
    b += T(92, y, l, 'am z14 w7') + T(268, y, r, 'am z14 w7');
  });
  return { vb: [360, 220], body: b, alt: 'Two cards. What is reported: 3 miles visibility in dust, clear air above a haze layer, and a VFR ceiling at a valley station. What you may see: no airfield in sight from above, a poor view down through the haze, and fog on the ridges.' };
};
}
/* ---- content/school/_fig/gc_glass.js ---- */
{
/* FIG.gc_glass: glass cockpits, avionics and automation (lesson glass-cockpit-avionics-and-automation), built up one
   part at a time. Colours: green an engaged autopilot mode, white (muted outline) an armed one, sblue the air data
   computer's side, amber the AHRS side and high terrain, magenta (smag) the GPS course line, red a hazard, the rest ink.
   Modes: 'ask' (the autopilot in NAV on GPS, then the navigation source switched to LOC and a question mark), 'solved' (PHAK
   chapter 2: NAV drops out and the lateral mode falls back to ROL, wings level), 'pfd' (six separate gauges become one
   PFD: airspeed tape left, altitude tape and VSI right, attitude across the screen, the HSI below, the tachometer on the
   MFD), 'data' (PHAK chapter 8: pitot, static and OAT into the ADC, which feeds the PFD and the autopilot, and the
   magnetometer into the AHRS with its accelerometers inside), 'mfd' (a moving map with its orientation choice and
   stop, look and read), 'fma' (RMH Figure 7-3: HDG and ALT 9000FT engaged in green, LOC and GS armed in white, then
   anticipate, act and verify), 'levels' (the levels of automation, stepping down when the plan changes). The trap
   passes the lesson's trap object, which has rows: with no mode it draws 'trap' (a straight magenta line through high
   terrain and a prohibited area, against a route checked on a paper log with the VOR backing up the GPS). */
FIG.gc_glass = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const box = (x, y, w, h, cls, label, tcls) => R(x, y, w, h, cls, 8, ' stroke-width="1.6"') + T(x + w / 2, y + h / 2 + 5, label, 'am z14 w8 ' + (tcls || ''));
  /* One mode annunciator cell: on = engaged (green), armed = white outline, off = struck out. */
  const cell = (x, y, w, label, st) => {
    if (st === 'on') return R(x, y, w, 30, 'k-greenlo s-green', 5, ' stroke-width="1.6"') + T(x + w / 2, y + 20, label, 'am z14 w8 mono k-green');
    if (st === 'armed') return R(x, y, w, 30, 'k-card s-muted', 5, ' stroke-width="1.6"') + T(x + w / 2, y + 20, label, 'am z14 w8 mono');
    if (st === 'ask') return R(x, y, w, 30, 'k-amberlo s-amber', 5, ' stroke-width="1.6" stroke-dasharray="5 4"') + T(x + w / 2, y + 21, '?', 'am z16 w8 k-amber');
    return R(x, y, w, 30, 'k-card s-line', 5, ' stroke-width="1.2"') + T(x + w / 2, y + 20, label, 'am z14 w7 mono k-muted') + L(x + 8, y + 15, x + w - 8, y + 15, 's-red', 2);
  };

  if (mode === 'ask' || mode === 'solved') {
    b += T(10, 22, 'Autopilot in NAV, tracking GPS', 'z14 w7 k-muted');
    b += card(6, 32, 348, 46);
    b += cell(16, 40, 54, 'AP', 'on') + cell(78, 40, 70, 'NAV', 'on');
    b += T(338, 60, 'Source: GPS', 'ae z14 w8 mono k-smag');
    b += arrow(60, 84, 60, 116, 'ink', 2.2, 9);
    b += T(76, 104, 'You switch the source to LOC', 'z14 w7');
    b += card(6, 122, 348, 46);
    b += cell(16, 130, 54, 'AP', 'on');
    if (mode === 'ask') {
      b += cell(78, 130, 70, '', 'ask');
      b += T(338, 150, 'Source: LOC', 'ae z14 w8 mono');
      b += R(30, 182, 300, 34, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 204, 'What does the autopilot do now?', 'am z15 w8');
      return { vb: [360, 224], body: b, alt: 'An autopilot annunciator shows AP and NAV engaged in green, tracking the GPS course. An arrow shows the pilot switching the navigation source to LOC. In the second annunciator AP is still green, and the lateral mode is a question mark.' };
    }
    b += cell(78, 130, 70, 'NAV', 'off') + cell(156, 130, 62, 'ROL', 'on');
    b += T(338, 150, 'Source: LOC', 'ae z14 w8 mono');
    b += T(180, 194, 'NAV drops out, and the wings are held level', 'am z14 k-amber');
    b += T(180, 214, 'until you engage NAV again.', 'am z14 k-amber');
    return { vb: [360, 224], body: b, alt: 'With some autopilots, switching the navigation source from GPS to LOC while in NAV makes the NAV mode disengage. The lateral mode falls back to ROL, wings level, until the pilot engages NAV again.' };
  }

  if (mode === 'pfd') {
    b += T(58, 22, 'Six gauges', 'am z14 w7');
    [[26, 46], [58, 46], [90, 46], [26, 80], [58, 80], [90, 80]].forEach(([x, y]) => { b += Ci(x, y, 13, 'k-card s-ink', ' stroke-width="1.6"') + L(x, y, x + 7, y - 7, 's-ink', 1.6); });
    b += arrow(108, 64, 126, 64, 'ink', 2.2, 8);
    b += R(12, 112, 92, 42, 'k-card s-line', 8, ' stroke-width="1.2"') + T(58, 130, 'Tach', 'am z14 w8') + T(58, 147, 'on the MFD', 'am z14 k-muted');
    /* the PFD */
    b += R(130, 10, 222, 178, 'k-card s-ink', 10, ' stroke-width="1.8"');
    b += R(133, 13, 216, 87, 'k-bluelo', 8) + R(133, 100, 216, 85, 'k-amberlo', 8);
    b += L(133, 100, 349, 100, 's-ink', 2);
    b += L(213, 100, 232, 100, 's-amber', 4) + L(250, 100, 269, 100, 's-amber', 4) + Ci(241, 100, 3.5, 'k-amber');
    b += P('M241 24 L235 34 L247 34 Z', 'k-ink') + R(234, 37, 14, 4, 'k-ink', 1);
    /* airspeed tape, altitude tape, VSI */
    b += R(138, 30, 40, 120, 'k-card s-line', 4, ' stroke-width="1.2"') + R(135, 89, 46, 22, 'k-ink', 3) + T(158, 105, '110', 'am z14 w8 mono k-bg');
    b += R(290, 30, 42, 120, 'k-card s-line', 4, ' stroke-width="1.2"') + R(287, 89, 48, 22, 'k-ink', 3) + T(311, 105, '4000', 'am z14 w8 mono k-bg');
    b += R(337, 40, 9, 100, 'k-card s-line', 2, ' stroke-width="1.2"') + L(337, 90, 346, 84, 's-ink', 2);
    for (let i = 0; i < 5; i++) { const y = 40 + i * 24; if (Math.abs(y - 100) > 14) b += L(170, y, 178, y, 's-ink', 1.4) + L(290, y, 298, y, 's-ink', 1.4); }
    /* the HSI below the horizon */
    b += P('M196 188 A48 48 0 0 1 286 188', 'k-card s-ink', ' stroke-width="1.8"');
    b += P('M241 156 L236 147 L246 147 Z', 'k-ink') + T(241, 180, '270', 'am z14 w8 mono');
    b += T(180, 212, 'Airspeed left, altitude right, HSI below', 'am z14 k-muted');
    return { vb: [360, 222], body: b, alt: 'Six separate round gauges become one primary flight display. Airspeed is a tape on the left and altitude a tape on the right, with the vertical speed beside it. The artificial horizon spans the whole screen, and the heading indicator sits below it like an HSI. The tachometer goes on the multi-function display.' };
  }

  if (mode === 'data') {
    const inp = (y, label) => R(4, y, 120, 30, 'k-card s-line', 6, ' stroke-width="1.2"') + T(64, y + 20, label, 'am z14');
    b += inp(12, 'Pitot pressure') + inp(50, 'Static pressure') + inp(88, 'OAT probe') + inp(156, 'Magnetometer');
    b += box(146, 40, 58, 50, 'k-card s-sblue', 'ADC');
    b += R(146, 146, 58, 52, 'k-card s-amber', 8, ' stroke-width="1.6"') + T(175, 176, 'AHRS', 'am z14 w8');
    b += T(175, 214, 'accelerometers inside', 'am z14 k-muted');
    b += arrow(124, 27, 146, 52, 'sblue', 2, 8) + arrow(124, 65, 146, 65, 'sblue', 2, 8) + arrow(124, 103, 146, 78, 'sblue', 2, 8);
    b += arrow(124, 171, 146, 171, 'amber', 2, 8);
    b += box(250, 10, 102, 34, 'k-card s-ink', 'Autopilot');
    b += R(250, 62, 102, 142, 'k-card s-ink', 8, ' stroke-width="1.6"') + T(301, 84, 'PFD', 'am z15 w8');
    [['Airspeed', 'sblue'], ['Altitude', 'sblue'], ['Trends', 'sblue'], ['Attitude', 'amber'], ['Heading', 'amber'], ['Slip, skid', 'amber']].forEach(([n, c], i) => {
      b += Ci(264, 100 + i * 18, 4, 'k-' + c) + T(274, 105 + i * 18, n, 'z14');
    });
    b += arrow(204, 52, 250, 30, 'sblue', 2, 8) + arrow(204, 72, 250, 112, 'sblue', 2, 8);
    b += arrow(204, 172, 250, 160, 'amber', 2, 8);
    return { vb: [360, 222], body: b, alt: 'Pitot pressure, static pressure and the outside air temperature probe feed the air data computer, the ADC. It sends airspeed, altitude and trend vectors to the PFD, and data to the autopilot. The magnetometer feeds the AHRS, which has accelerometers inside. It sends attitude, heading and the slip and skid reference to the PFD.' };
  }

  if (mode === 'mfd') {
    b += R(6, 10, 222, 160, 'k-card s-ink', 10, ' stroke-width="1.8"');
    for (let x = 50; x < 228; x += 44) b += L(x, 12, x, 168, 's-line', 1);
    for (let y = 50; y < 170; y += 40) b += L(8, y, 226, y, 's-line', 1);
    b += P('M40 150 L96 108 L150 92 L204 40', 'k-none s-smag', ' stroke-width="3" stroke-linecap="round"');
    b += P('M96 116 L90 128 L102 128 Z', 'k-ink');
    b += R(14, 18, 78, 24, 'k-card s-line', 6, ' stroke-width="1.2"') + T(53, 35, 'Track up', 'am z14 w7');
    b += T(117, 192, 'Wide scale en route, close', 'am z14 k-muted') + T(117, 210, 'in near the airport', 'am z14 k-muted');
    b += T(294, 26, 'Before you push', 'am z14 w8');
    ['Stop', 'Look', 'Read'].forEach((n, i) => {
      const y = 40 + i * 46;
      b += R(246, y, 96, 30, i === 2 ? 'k-greenlo s-green' : 'k-card s-ink', 8, ' stroke-width="1.6"') + T(294, y + 20, n, 'am z15 w8');
      if (i < 2) b += arrow(294, y + 32, 294, y + 44, 'ink', 1.8, 6);
    });
    return { vb: [360, 220], body: b, alt: 'A moving map on the multi-function display, set to track up, with the course in magenta. The map scale is wide en route and close in near the airport. Beside it, three steps before you push a button: stop, look and read.' };
  }

  if (mode === 'fma') {
    b += card(6, 8, 348, 46);
    b += cell(14, 16, 50, 'HDG', 'on') + cell(68, 16, 50, 'LOC', 'armed') + cell(136, 16, 40, 'AP', 'on') + cell(194, 16, 104, 'ALT 9000FT', 'on') + cell(302, 16, 44, 'GS', 'armed');
    b += R(14, 68, 18, 14, 'k-greenlo s-green', 3, ' stroke-width="1.4"') + T(40, 80, 'Green: engaged', 'z14');
    b += R(170, 68, 18, 14, 'k-card s-muted', 3, ' stroke-width="1.4"') + T(196, 80, 'White: armed', 'z14');
    ['Anticipate', 'Act', 'Verify'].forEach((n, i) => {
      const x = 8 + i * 120;
      b += box(x, 108, 104, 36, i === 2 ? 'k-greenlo s-green' : 'k-card s-ink', n);
      if (i < 2) b += arrow(x + 106, 126, x + 118, 126, 'ink', 1.8, 6);
    });
    b += T(180, 168, 'Know what should happen, then check it did', 'am z14 k-muted');
    return { vb: [360, 178], body: b, alt: 'Flight mode annunciators on the PFD. HDG, AP and ALT 9000FT are green: the autopilot is engaged in heading and altitude mode at 9,000 feet. LOC and GS are white: approach mode is armed but not engaged. Below, three steps: anticipate, act and verify.' };
  }

  if (mode === 'levels') {
    const rows = [['More: coupled NAV or approach', 'k-greenlo s-green'], ['Less: heading and altitude modes', 'k-card s-green'], ['Least: you fly by hand', 'k-card s-ink']];
    rows.forEach(([n, cls], i) => {
      const y = 10 + i * 44;
      b += R(8 + i * 14, y, 300 - i * 14, 34, cls, 8, ' stroke-width="1.6"') + T(20 + i * 14, y + 22, n, 'z14 w8');
    });
    b += arrow(334, 16, 334, 132, 'amber', 3, 11);
    b += T(180, 166, 'Step down when the plan changes', 'am z15 w8 k-amber');
    return { vb: [360, 178], body: b, alt: 'Three levels of automation. Most: a coupled NAV or approach mode. Less: the basic heading and altitude modes. Least: flying by hand. An arrow points down: step down a level when the plan changes or the automation surprises you.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hl = f.hl || 2, heads = rows.map(r => wrapT(r[0], 146, 15, true).slice(0, hl));
    const dy = (Math.max(2, ...heads.map(h => h.length)) - 2) * 18;
    const hh = 140 + dy + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178, y = 50 + dy;
      b += card(x, 6, 170, hh, i ? 'k-card s-green' : 'k-card s-red');
      heads[i].forEach((ln, k) => { b += T(x + 12, 28 + k * 18, ln, 'z15 w8'); });
      b += P(`M${x + 58} ${y + 64} L${x + 80} ${y + 18} L${x + 102} ${y + 64} Z`, 'k-amberlo s-amber', ' stroke-width="1.6"');
      b += R(x + 108, y + 8, 30, 26, 'k-redlo s-red', 4, ' stroke-width="1.6"') + T(x + 123, y + 26, 'P', 'am z14 w8 k-red');
      if (!i) {
        b += L(x + 14, y + 66, x + 156, y + 8, 's-smag', 3, ' stroke-linecap="round"');
      } else {
        b += P(`M${x + 14} ${y + 66} L${x + 46} ${y + 72} L${x + 118} ${y + 72} L${x + 152} ${y + 46} L${x + 156} ${y + 10}`, 'k-none s-green', ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"');
        b += P(`M${x + 34} ${y + 42} l6 -6 h8 l6 6 l-6 6 h-8 Z`, 'k-card s-sblue', ' stroke-width="1.6"');
      }
      lines[i].forEach((ln, k) => { b += T(x + 12, 152 + dy + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/gy_vac.js ---- */
{
/* FIG.gy_vac: the gyroscopic instruments and the vacuum system (lesson gyroscopic-instruments-and-vacuum), built up one
   part at a time. Colours: sblue the sky and the air the vacuum system moves, amberlo the ground on the attitude
   indicator, amber a drift or the question, green a standard-rate mark, the normal suction band, a working instrument
   and the right answer, red a failed instrument, the rest ink (never a white stroke, which vanishes in the light theme).
   Modes: 'ask' (IFH Figure 11-8: the attitude indicator rolls into a left bank while the turn coordinator shows wings
   level and the VSI zero), 'solved' (the same panel with each instrument's power source: only the vacuum gyro is wrong),
   'rigid' (PHAK Figure 8-18: a rotor in gimbal rings keeps its plane while the base tilts), 'drift' (PHAK Figure 8-25:
   the heading indicator set to 060, creeping, up to 15 degrees an hour, set back to the compass), 'ai' (PHAK Figure
   8-23: the horizon bar on the gyro, the miniature aircraft on the case, the bank scale), 'vac' (PHAK Figure 8-20: the
   filter, the two gyros, the relief valve, the pump and the suction gauge), 'tc' (PHAK Figures 8-21 and 8-22: the
   turn coordinator at standard rate, and the ball in a slip, a coordinated turn and a skid). The trap passes the
   lesson's trap object, which has rows: with no mode it draws 'trap' (PHAK Figure 8-24: two attitude indicators in the
   same left bank, one bank pointer moving with the bank and one against it). */
FIG.gy_vac = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  /* A point on a dial: deg clockwise from straight up. */
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const rot = (deg, cx, cy) => ` transform="rotate(${f1(deg)} ${f1(cx)} ${f1(cy)})"`;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.4"');
  const tick = (cx, cy, r0, r1, deg, cls, w) => { const [a, c] = pol(cx, cy, r0, deg), [e, h] = pol(cx, cy, r1, deg); return L(a, c, e, h, cls || 's-ink', w || 1.4); };
  /* The attitude indicator. bank: degrees, left bank positive, so the sky, the ground and the horizon bar turn
     clockwise with the gyro while the miniature aircraft stays on the case. dir: the bank pointer moves with the bank
     (1, most instruments) or against it (-1, some). */
  const att = (cx, cy, r, bank, dir) => {
    let s = Ci(cx, cy, r, 'k-sblo s-ink', ' stroke-width="1.8"');
    s += P(`M${f1(cx - r + 1.5)} ${f1(cy)} A${r - 1.5} ${r - 1.5} 0 0 0 ${f1(cx + r - 1.5)} ${f1(cy)} Z`, 'k-amberlo', rot(bank, cx, cy));
    s += L(cx - r + 2, cy, cx + r - 2, cy, 's-ink', 1.6, rot(bank, cx, cy));
    [-60, -30, -20, -10, 0, 10, 20, 30, 60].forEach(d => { s += tick(cx, cy, r - 2, r - (d % 30 ? 7 : 11), d); });
    const pd = -(dir == null ? 1 : dir) * bank, [tx, ty] = pol(cx, cy, r - 12, pd);
    s += head(tx, ty, pd - 90, 'k-amber', 10);
    const w = r * .58;
    s += L(cx - w, cy, cx - r * .16, cy, 's-ink', 4, ' stroke-linecap="round"') + L(cx + r * .16, cy, cx + w, cy, 's-ink', 4, ' stroke-linecap="round"');
    s += Ci(cx, cy, 3.5, 'k-ink');
    return s;
  };
  /* The turn coordinator: wings-level marks and, 20 degrees lower, the standard-rate marks; the miniature airplane
     banked right by bankR; the inclinometer's curved tube with its ball (ball -1 left to 1 right). */
  const ballAt = (x0, y0, w, sag, ball) => {
    const t = .5 + ball * .4, xs = [x0 - w, x0, x0 + w], ys = [y0, y0 + sag * 2, y0];
    const q = a => (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * a[1] + t * t * a[2];
    return [q(xs), q(ys)];
  };
  const tube = (x0, y0, w, sag, ball) => {
    let s = P(`M${f1(x0 - w)} ${f1(y0)} Q${f1(x0)} ${f1(y0 + sag * 2)} ${f1(x0 + w)} ${f1(y0)}`, 'k-none s-line', ' stroke-width="13" stroke-linecap="round"');
    s += L(x0 - 7, y0 + sag - 8, x0 - 7, y0 + sag + 8, 's-ink', 1.4) + L(x0 + 7, y0 + sag - 8, x0 + 7, y0 + sag + 8, 's-ink', 1.4);
    const [bx, by] = ballAt(x0, y0, w, sag, ball);
    return s + Ci(bx, by, 5, 'k-ink');
  };
  const turn = (cx, cy, r, bankR, ball) => {
    let s = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    [[90, 0], [270, 0], [110, 1], [250, 1]].forEach(([d, std]) => { s += tick(cx, cy, r - 2, r - 13, d, std ? 's-green' : 's-ink', std ? 3.2 : 2.2); });
    const w = r * .6, y = cy - 6;
    s += `<g${rot(bankR, cx, y)}>` + L(cx - w, y, cx + w, y, 's-ink', 3.6, ' stroke-linecap="round"') + Ci(cx, y, 5.5, 'k-ink') + L(cx, y - 5, cx, y - 15, 's-ink', 2.6, ' stroke-linecap="round"') + '</g>';
    return s + tube(cx, cy + r * .42, r * .46, r * .08, ball);
  };
  const vsi = (cx, cy, r) => {
    let s = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    for (let i = 0; i < 8; i++) s += tick(cx, cy, r - 2, r - 8, i * 45);
    const [x, y] = pol(cx, cy, r - 8, 270);
    return s + L(cx, cy, x, y, 's-ink', 2.6, ' stroke-linecap="round"') + Ci(cx, cy, 3.5, 'k-ink');
  };
  /* The heading indicator: the card turns so the heading sits under the lubber line at the top. */
  const hdgInd = (cx, cy, r, hdg) => {
    let s = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    for (let i = 0; i < 36; i++) s += tick(cx, cy, r - 2, r - (i % 3 ? 6 : 10), i * 10 - hdg, 's-ink', i % 3 ? 1 : 1.6);
    ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'].forEach((t, i) => { const [x, y] = pol(cx, cy, r - 23, i * 30 - hdg); s += T(x, y + 5, t, 'am z14 w8'); });
    s += L(cx, cy - r + 1, cx, cy - r + 14, 's-amber', 3);
    s += P(`M${cx} ${cy - 14} L${cx + 3} ${cy - 4} L${cx + 14} ${cy + 2} L${cx + 3} ${cy + 2} L${cx + 2} ${cy + 9} L${cx + 6} ${cy + 13} L${cx - 6} ${cy + 13} L${cx - 2} ${cy + 9} L${cx - 3} ${cy + 2} L${cx - 14} ${cy + 2} L${cx - 3} ${cy - 4} Z`, 'k-ink');
    return s;
  };
  /* The suction gauge: 0 to 10 inches over 240 degrees, the normal band 4.5 to 5.5 in green. */
  const gauge = (cx, cy, r, v) => {
    const ang = x => -120 + x * 24;
    let s = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    const [a1, b1] = pol(cx, cy, r - 7, ang(4.5)), [a2, b2] = pol(cx, cy, r - 7, ang(5.5));
    s += P(`M${f1(a1)} ${f1(b1)} A${r - 7} ${r - 7} 0 0 1 ${f1(a2)} ${f1(b2)}`, 'k-none s-green', ' stroke-width="7"');
    for (let x = 0; x <= 10; x += 2) s += tick(cx, cy, r - 2, r - 6, ang(x));
    const [nx, ny] = pol(cx, cy, r - 9, ang(v));
    return s + L(cx, cy, nx, ny, 's-ink', 2.4, ' stroke-linecap="round"') + Ci(cx, cy, 3, 'k-ink');
  };
  const box = (x, y, w, h, t1, t2, cls) => card(x, y, w, h, cls) + (t2 ? T(x + w / 2, y + h / 2 - 3, t1, 'am z14 w8') + T(x + w / 2, y + h / 2 + 14, t2, 'am z14 w8') : T(x + w / 2, y + h / 2 + 5, t1, 'am z14 w8'));

  if (mode === 'ask' || mode === 'solved') {
    const ask = mode === 'ask';
    b += att(66, 70, 44, 20) + turn(180, 70, 44, 0, 0) + vsi(294, 70, 44);
    b += T(66, 138, 'Attitude', 'am z14 w8') + T(180, 138, 'Turn coordinator', 'am z14 w8') + T(294, 138, 'VSI', 'am z14 w8');
    if (ask) {
      b += T(66, 158, 'Left bank', 'am z14 w8 k-amber') + T(180, 158, 'Wings level', 'am z14') + T(294, 158, 'Zero', 'am z14');
      b += R(8, 172, 344, 34, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 194, 'A real turn, or a failing gyro?', 'am z14 w8');
      return { vb: [360, 214], body: b, alt: 'Three instruments in cloud at 2,000 feet. The attitude indicator shows a left bank. The turn coordinator shows wings level, and the VSI reads zero. A question asks whether this is a real turn or a failing gyro.' };
    }
    b += T(66, 156, 'Vacuum', 'am z14 k-muted') + T(180, 156, 'Electric', 'am z14 k-muted') + T(294, 156, 'Static air', 'am z14 k-muted');
    b += T(66, 174, 'Wanders', 'am z14 w8 k-red') + T(180, 174, 'Level', 'am z14 w8 k-green') + T(294, 174, 'Level', 'am z14 w8 k-green');
    b += R(8, 186, 344, 34, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 208, 'Two say level, so the vacuum failed', 'am z14 w8');
    return { vb: [360, 228], body: b, alt: 'The same three instruments with their power sources. The attitude indicator runs on vacuum and wanders into a false left bank. The turn coordinator runs on electricity and shows level. The VSI runs on static air and shows level. Two of three say level, so the vacuum system has failed.' };
  }

  if (mode === 'rigid') {
    const gyro = (cx, cy, tilt) => {
      let s = `<g${rot(tilt, cx, cy + 66)}>`;
      s += R(cx - 40, cy + 60, 80, 12, 'k-mutedlo s-ink', 4, ' stroke-width="1.4"') + L(cx, cy + 60, cx, cy + 48, 's-ink', 2.4);
      s += Ci(cx, cy, 48, 'k-none s-ink', ' stroke-width="2"') + '</g>';
      s += `<ellipse cx="${cx}" cy="${cy}" rx="40" ry="12" class="k-sblo s-sblue" stroke-width="2.2"/>`;
      s += L(cx, cy - 34, cx, cy + 34, 's-ink', 1.6, ' stroke-dasharray="4 3"');
      s += P(`M${cx - 30} ${cy + 18} Q${cx} ${cy + 30} ${cx + 30} ${cy + 18}`, 'k-none s-green', ' stroke-width="2.4"') + head(cx + 32, cy + 16, -35, 'k-green', 9);
      return s;
    };
    b += gyro(90, 96, 0) + gyro(270, 96, 26);
    b += T(90, 196, 'Spinning rotor', 'am z14 w8') + T(90, 214, 'in gimbal rings', 'am z14 k-muted');
    b += T(270, 196, 'Base tilted', 'am z14 w8') + T(270, 214, 'Same plane', 'am z14 w8 k-green');
    return { vb: [360, 224], body: b, alt: 'Two gyros. Left, a spinning rotor sits level inside a gimbal ring on its base. Right, the base and the ring are tilted, but the spinning rotor stays in the same level plane. That is rigidity in space.' };
  }

  if (mode === 'drift') {
    const [a1, b1] = pol(96, 104, 80, -24), [a2, b2] = pol(96, 104, 80, 24);
    b += P(`M${f1(a1)} ${f1(b1)} A80 80 0 0 1 ${f1(a2)} ${f1(b2)}`, 'k-none s-amber', ' stroke-width="2.4" stroke-dasharray="5 4"') + head(a2 + 1, b2 + 1, 70, 'k-amber', 9);
    b += T(96, 16, 'Creeps', 'am z14 w8 k-amber');
    b += hdgInd(96, 104, 68, 60);
    b += Ci(36, 186, 9, 'k-mutedlo s-muted', ' stroke-width="1.6"') + T(52, 191, 'Knob', 'z14 k-muted');
    b += card(186, 12, 166, 196);
    b += T(269, 38, 'Set to 060', 'am z15 w8');
    b += T(200, 70, 'Friction tips it,', 'z14 k-muted') + T(200, 88, 'so the card creeps', 'z14 w8 k-amber');
    b += T(200, 120, 'The Earth turns', 'z14 k-muted') + T(200, 138, '15° every hour', 'z14 w8 k-amber');
    b += T(200, 170, 'Set it back to', 'z14 k-muted') + T(200, 188, 'the compass', 'z14 w8 k-green');
    return { vb: [360, 216], body: b, alt: 'A heading indicator set to 060, with the 6 under the lubber line. An arrow shows the card creeping. Friction tips the gyro, so the card creeps, and the Earth turns 15 degrees every hour. The knob sets it back to the magnetic compass.' };
  }

  if (mode === 'ai') {
    b += att(100, 104, 86, 20);
    b += L(198, 30, 134, 26, 's-muted', 1.4) + T(202, 34, 'Bank scale', 'z14 w8');
    b += L(196, 98, 154, 104, 's-muted', 1.4) + T(200, 98, 'Miniature aircraft', 'z14 w8') + T(200, 116, 'fixed to the case', 'z14 k-muted');
    b += L(196, 156, 156, 126, 's-muted', 1.4) + T(200, 160, 'Horizon bar', 'z14 w8') + T(200, 178, 'fixed to the gyro', 'z14 k-muted');
    return { vb: [360, 200], body: b, alt: 'An attitude indicator in a left bank. The horizon bar and the sky and ground behind it are fixed to the gyro, so they stay level with the real horizon while the airplane banks around them. The miniature aircraft is fixed to the case. The bank scale sits at the top, with its pointer.' };
  }

  if (mode === 'vac') {
    b += box(8, 24, 100, 44, 'Air filter') + box(130, 24, 100, 44, 'Attitude', 'indicator') + box(252, 24, 100, 44, 'Heading', 'indicator');
    b += arrow(58, 2, 58, 22, 'sblue', 2.2, 8) + arrow(108, 46, 128, 46, 'sblue', 2.2, 8) + arrow(230, 46, 250, 46, 'sblue', 2.2, 8);
    b += arrow(302, 68, 302, 94, 'sblue', 2.2, 8);
    b += box(252, 96, 100, 44, 'Relief', 'valve') + box(130, 96, 100, 44, 'Vacuum', 'pump');
    b += arrow(252, 118, 232, 118, 'sblue', 2.2, 8) + arrow(130, 118, 104, 118, 'sblue', 2.2, 8);
    b += T(8, 114, 'Overboard', 'z14 w8 k-muted') + T(8, 132, 'or to boots', 'z14 k-muted');
    b += gauge(54, 196, 38, 5);
    b += T(106, 188, 'Suction gauge', 'z14 w8') + T(106, 208, 'Normal band 4.5 to 5.5 in', 'z14 k-green');
    return { vb: [360, 244], body: b, alt: 'A typical vacuum system. Air enters through the air filter, spins the gyros in the attitude indicator and the heading indicator, passes the relief valve and reaches the engine-driven vacuum pump, which sends it overboard or to the deicing boots. The suction gauge shows a normal band of 4.5 to 5.5 inches of mercury.' };
  }

  /* 'vacp': PHAK Figure 8-20 plumbed as drawn there, the two gyros side by side from the filter (not one after the
     other), their lines joined before the relief valve, and the suction gauge teed into that joined line. */
  if (mode === 'vacp') {
    b += arrow(54, 20, 54, 46, 'sblue', 2.2, 8) + box(8, 48, 92, 44, 'Air filter');
    b += L(100, 70, 114, 70, 's-sblue', 2.2) + L(114, 36, 114, 114, 's-sblue', 2.2);
    b += arrow(114, 36, 128, 36, 'sblue', 2.2, 8) + arrow(114, 114, 128, 114, 'sblue', 2.2, 8);
    b += box(130, 14, 100, 44, 'Attitude', 'indicator') + box(130, 92, 100, 44, 'Heading', 'indicator');
    b += L(230, 36, 240, 36, 's-sblue', 2.2) + L(230, 114, 240, 114, 's-sblue', 2.2) + L(240, 36, 240, 114, 's-sblue', 2.2);
    b += arrow(240, 70, 256, 70, 'sblue', 2.2, 8) + box(258, 48, 94, 44, 'Relief', 'valve');
    b += arrow(305, 92, 305, 140, 'sblue', 2.2, 8) + box(258, 142, 94, 44, 'Vacuum', 'pump');
    b += arrow(305, 186, 305, 204, 'sblue', 2.2, 8) + T(305, 222, 'Overboard', 'am z14 w8 k-muted') + T(305, 240, 'or to boots', 'am z14 k-muted');
    b += P('M249 70V160H54V172', 'k-none s-ink', ' stroke-width="1.6"') + Ci(249, 70, 3.5, 'k-ink');
    b += gauge(54, 208, 34, 5);
    b += T(96, 204, 'Suction gauge', 'z14 w8') + T(96, 224, 'Normal 4.5 to 5.5 in', 'z14 k-green');
    return { vb: [360, 250], body: b, alt: 'A typical vacuum system. Air enters through the air filter and splits to spin the gyros in the attitude indicator and the heading indicator side by side. The two lines join, pass the relief valve and reach the engine-driven vacuum pump, which sends the air overboard or to the deicing boots. The suction gauge is connected to the joined line and shows a normal band of 4.5 to 5.5 inches of mercury.' };
  }

  if (mode === 'tc') {
    b += turn(92, 96, 76, 20, 0);
    b += T(186, 36, 'Wing on the', 'z14 k-muted') + T(186, 54, 'second mark:', 'z14 w8 k-green') + T(186, 72, '3° per second', 'z14 w8 k-green');
    b += T(186, 108, 'Ball in the tube', 'z14 w8') + T(186, 126, 'shows coordination', 'z14 k-muted');
    b += T(186, 162, 'Powered by', 'z14 k-muted') + T(186, 180, 'electricity', 'z14 w8');
    b += T(8, 196, 'In a right turn', 'z14 w8 k-muted');
    [[60, .9, 'Slip', 'ball inside', 'k-amber'], [180, 0, 'Centered', 'coordinated', 'k-green'], [300, -.9, 'Skid', 'ball outside', 'k-amber']].forEach(([x, ball, t, s, c]) => {
      b += tube(x, 208, 38, 6, ball) + T(x, 244, t, 'am z14 w8 ' + c) + T(x, 262, s, 'am z14 k-muted');
    });
    return { vb: [360, 270], body: b, alt: 'A turn coordinator in a standard-rate right turn: the wing of the miniature airplane sits on the second mark, 3 degrees per second. The ball in the curved tube shows coordination, and the instrument runs on electricity. Below, in a right turn, the ball sits inside in a slip, centered in a coordinated turn and outside in a skid.' };
  }

  if (mode === 'trap') {
    b += T(180, 18, 'Both show the same left bank', 'am z15 w8');
    b += att(90, 92, 58, 25, 1) + att(270, 92, 58, 25, -1);
    b += T(90, 172, 'Pointer moves left', 'am z14 w8 k-amber') + T(270, 172, 'Pointer moves right', 'am z14 w8 k-amber');
    b += T(180, 194, 'Bank direction: miniature aircraft', 'am z14 w8 k-green');
    return { vb: [360, 204], body: b, alt: 'Two attitude indicators in the same left bank. On the left, the bank pointer moves left with the bank. On the right, it moves the other way. In both, the miniature aircraft against the horizon bar shows the left bank.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/hw_course.js ---- */
{
/* FIG.hw_course: how the course and the tests work (lesson start-how-this-course-works). Modes: 'ask' (a passed
   knowledge test with one missed code, PA.I.C.K2, its test report, and the checkride with a question mark), 'solved'
   (the same, the instructor retrains it and the examiner must test it), 'ksr' (knowledge, risk management and skill:
   know, consider, do), 'path' (knowledge test, then the checkride's ground and flight portions, questions all through; `skill` gives
   the flight box's two lines),
   'code' (PA.I.C.K2 taken apart), 'parts' (the parts of each lesson), 'trap' (a rote question beside a scenario). The
   trap passes the lesson's trap object, which has rows: with no mode it draws 'trap'. */
FIG.hw_course = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const box = (x, y, w, h, t1, t2, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"')
    + T(x + w / 2, y + 22, t1, 'am z15 w8') + (t2 ? T(x + w / 2, y + 40, t2, 'am z15 w8') : '');
  const chip = (cx, y, t, col) => R(cx - 46, y, 92, 24, `k-none s-${col}`, 6, ' stroke-width="1.6"')
    + T(cx, y + 17, t, `am z14 w7 mono k-${col}`);
  const gap = (x, y) => arrow(x, y, x + 10, y, 'muted', 1.8, 7);

  if (mode === 'ask' || mode === 'solved') {
    b += box(6, 8, 108, 150, 'Knowledge', 'test');
    b += T(60, 80, 'Passed', 'am z16 w8 k-green') + T(60, 106, 'One miss', 'am z14 k-muted') + chip(60, 116, 'PA.I.C.K2', 'amber');
    b += gap(115, 83);
    b += box(126, 8, 108, 150, 'Your test', 'report');
    b += T(180, 80, 'Lists the', 'am z14 k-muted') + T(180, 98, 'missed code', 'am z14 k-muted') + chip(180, 116, 'PA.I.C.K2', 'amber');
    b += gap(235, 83);
    if (mode === 'ask') {
      b += box(246, 8, 108, 150, 'Checkride', '');
      b += T(300, 100, '?', 'am z40 w8 k-amber') + T(300, 140, 'Now what?', 'am z14 k-muted');
      b += T(180, 188, 'You passed. Does the miss still matter?', 'am z14 w8');
      return { vb: [360, 200], body: b, alt: 'Three boxes in a row. A knowledge test marked passed, with one missed code, PA.I.C.K2. Your test report, which lists that missed code. The checkride, with a question mark: what happens to the miss there?' };
    }
    b += box(246, 8, 108, 150, 'Checkride', '');
    b += T(300, 70, 'Must be', 'am z15 w8 k-green') + T(300, 88, 'tested', 'am z15 w8 k-green') + chip(300, 116, 'PA.I.C.K2', 'green');
    b += T(180, 186, 'Your instructor retrains it first.', 'am z14 w7');
    b += T(180, 206, 'The examiner must test it again.', 'am z14 w7 k-green');
    return { vb: [360, 218], body: b, alt: 'The same three boxes, solved. The knowledge test was passed with one missed code, PA.I.C.K2. The test report lists it. Your instructor retrains it, and on the checkride the examiner must test that element.' };
  }

  if (mode === 'ksr') {
    const col = (x, letter, n1, n2, verb, c) => {
      let s = R(x, 8, 108, 160, 'k-card s-line', 10, ' stroke-width="1.2"');
      s += T(x + 54, 62, letter, `am z40 w8 k-${c}`);
      s += T(x + 54, 96, n1, 'am z15 w8') + (n2 ? T(x + 54, 114, n2, 'am z15 w8') : '');
      s += T(x + 54, 152, verb, `am z16 w8 k-${c}`);
      return s;
    };
    b += col(6, 'K', 'Knowledge', '', 'Know', 'green');
    b += col(126, 'R', 'Risk', 'management', 'Consider', 'amber');
    b += col(246, 'S', 'Skill', '', 'Do', 'cyan');
    b += T(180, 194, 'Each Task lists all three', 'am z14 w7');
    return { vb: [360, 206], body: b, alt: 'Three cards. K for knowledge, what you know. R for risk management, what you consider. S for skill, what you do. Each Task in the ACS lists all three kinds of element.' };
  }

  if (mode === 'path') {
    b += T(240, 18, 'The checkride', 'am z14 w8 k-muted');
    b += box(6, 28, 108, 112, 'Knowledge', 'test');
    b += T(60, 98, '60 questions', 'am z14') + T(60, 118, '70 to pass', 'am z14 w7 k-green');
    b += gap(115, 84);
    b += box(126, 28, 108, 112, 'Ground', 'portion');
    b += T(180, 98, 'Pass it', 'am z14') + T(180, 118, 'to go on', 'am z14');
    b += gap(235, 84);
    b += box(246, 28, 108, 112, 'Flight', 'portion');
    const sk = Array.isArray(f.skill) && f.skill.length === 2 ? f.skill : ['Each skill', 'observed'];
    b += T(300, 98, sk[0], 'am z14') + T(300, 118, sk[1], 'am z14');
    b += R(126, 150, 228, 28, 'k-greenlo', 6) + T(240, 169, 'Questions all through', 'am z14 w8');
    b += T(180, 206, 'All passed: a temporary certificate', 'am z14 w8 k-green');
    return { vb: [360, 218], body: b, alt: `The path in three boxes. The knowledge test, 60 questions with 70 to pass. Then the checkride: the ground portion, which you pass before going on, and the flight portion, where the examiner watches ${f.skill ? 'each flight skill' : 'each skill'}. A band under the checkride shows the questions continue all through it. All passed means a temporary certificate.` };
  }

  if (mode === 'code') {
    const parts = [['PA', 'Which ACS', ''], ['I', 'Area of', 'Operation'], ['C', 'Task', ''], ['K2', 'Element', 'Knowledge 2']];
    parts.forEach(([c, l1, l2], i) => {
      const x = 12 + i * 88, last = i === 3;
      b += R(x, 20, 72, 48, last ? 'k-none s-amber' : 'k-card s-line', 8, ' stroke-width="1.6"');
      b += T(x + 36, 53, c, `am z22 w8 mono${last ? ' k-amber' : ''}`);
      if (i < 3) b += T(x + 80, 53, '.', 'am z22 w8 k-muted');
      b += T(x + 36, 92, l1, `am z14 w7${last ? ' k-amber' : ''}`) + (l2 ? T(x + 36, 110, l2, `am z14${last ? ' k-amber' : ''}`) : '');
    });
    b += T(180, 148, 'Your test report lists each', 'am z14 w7') + T(180, 168, 'missed question by its code', 'am z14 w7');
    return { vb: [360, 180], body: b, alt: 'The code PA.I.C.K2 taken apart. PA is which ACS. I is the Area of Operation. C is the Task. K2 is the Task element, here Knowledge 2. Your test report lists each missed question by its code.' };
  }

  if (mode === 'parts') {
    const rows = [['Guess first', 'not scored'], ['The steps', 'one idea each'], ['Back to your guess', 'the answer'],
      ['The trap', 'a common mistake'], ['Check yourself', 'Sure or Guess'], ['The examiner’s question', 'practice'],
      ['Key points, Go deeper', 'FAA links']];
    rows.forEach(([n, note], i) => {
      const y = 30 + i * 28, hi = i === 4;
      if (hi) b += R(4, y - 20, 352, 28, 'k-greenlo', 6);
      b += Ci(22, y - 5, 10, hi ? 'k-green' : 'k-acc') + T(22, y, String(i + 1), 'am z14 w8 k-on');
      b += T(42, y, n, 'z15 w7') + T(352, y, note, `ae z14${hi ? ' w8' : ' k-muted'}`);
    });
    return { vb: [360, 230], body: b, alt: 'The parts of each lesson in order: Guess first, which is not scored. The steps, one idea each. Back to your guess, with the answer. The trap, a common mistake. Check yourself, where you lock each answer in as Sure or Guess. The examiner’s question, for practice. Key points and Go deeper, with FAA links.' };
  }

  /* trap */
  b += R(8, 8, 166, 150, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(91, 32, 'Rote question', 'am z15 w8');
  b += T(91, 72, '“Define it.”', 'am z16 w7');
  b += T(91, 120, 'Only where', 'am z14 w8 k-amber') + T(91, 138, 'it fits', 'am z14 w8 k-amber');
  b += R(186, 8, 166, 150, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(269, 32, 'Scenario', 'am z15 w8');
  b += T(269, 64, '“Weather is', 'am z15 w7') + T(269, 84, 'dropping ahead.', 'am z15 w7') + T(269, 104, 'Now what?”', 'am z15 w7');
  b += T(269, 138, 'As much as possible', 'am z14 w8 k-green');
  b += T(180, 186, 'Memorizing covers only the left card', 'am z14 w7');
  return { vb: [360, 198], body: b, alt: 'Two cards. A rote question, define it, which the examiner uses only where it fits. A scenario, weather is dropping ahead, now what, which the examiner uses as much as possible. A memorized answer covers only the rote question.' };
};
}
/* ---- content/school/_fig/hx_air.js ---- */
{
/* FIG.hx_air: hypoxia, hyperventilation and oxygen (lesson hypoxia-hyperventilation-and-oxygen). Modes:
   'ask' (a pilot at 13,500 feet with no oxygen aboard, feeling happy and relaxed, and a question mark),
   'solved' (that feeling is euphoria, an early hypoxia symptom, so descend or go on oxygen),
   'types' (the four types of hypoxia, each with what fails), 'tuc' (time of useful consciousness as bars by altitude),
   'hyper' (hypoxia beside hyperventilation: the cause and the cure of each), 'rules' (the oxygen rules as an altitude
   ladder), 'ears' (the eustachian tube in a climb and in a descent). The trap passes the lesson's trap object, which
   has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.hx_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += card(6, 8, 200, 150);
    b += T(106, 32, 'Cabin altitude', 'am z14 k-muted');
    b += T(106, 62, '13,500 ft', 'am z22 w8 mono');
    b += L(20, 78, 192, 78, 's-line', 1);
    b += T(20, 102, 'Oxygen aboard', 'z14') + T(192, 102, 'None', 'ae z14 w8 k-amber');
    b += T(20, 130, 'Time up here', 'z14') + T(192, 130, '20 min', 'ae z14 w8 mono');
    b += card(214, 8, 140, 150, solved ? 'k-none s-amber' : 'k-card s-line');
    b += T(284, 32, 'You feel', 'am z14 k-muted');
    b += T(284, 58, 'Happy and', 'am z15 w8') + T(284, 78, 'relaxed', 'am z15 w8');
    if (!solved) {
      b += T(284, 134, '?', 'am z40 w8 k-amber');
      b += T(180, 186, 'Is that feeling a good sign?', 'am z14 w7');
      return { vb: [360, 198], body: b, alt: 'A cabin altitude of 13,500 feet with no oxygen aboard, after 20 minutes up there. You feel happy and relaxed. A question mark asks whether that feeling is a good sign.' };
    }
    b += T(284, 112, 'Euphoria', 'am z15 w8 k-amber');
    b += T(284, 134, 'an early symptom', 'am z14 k-amber');
    b += arrow(110, 170, 110, 192, 'green', 1.8, 7);
    b += T(180, 214, 'Descend, or go on oxygen', 'am z15 w8 k-green');
    b += T(180, 236, 'Feeling fine does not prove you are fine', 'am z14 k-muted');
    return { vb: [360, 248], body: b, alt: 'At a cabin altitude of 13,500 feet with no oxygen aboard, the happy and relaxed feeling is euphoria, an early symptom of hypoxia. The cure is to descend or go on oxygen. Feeling fine does not prove you are fine.' };
  }

  if (mode === 'types') {
    const t = [['Hypoxic', 'Too little oxygen in', 'Altitude', 'acc'], ['Hypemic', 'Blood cannot carry it', 'Carbon monoxide', 'amber'],
      ['Stagnant', 'Blood does not flow', 'High G, cold', 'sblue'], ['Histotoxic', 'Cells cannot use it', 'Alcohol, drugs', 'green']];
    t.forEach(([n, what, ex, col], i) => {
      const x = 6 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 104;
      b += R(x, y, 170, 96, `k-none s-${col}`, 10, ' stroke-width="1.6"');
      b += T(x + 85, y + 26, n, `am z15 w8 k-${col}`);
      b += T(x + 85, y + 52, what, 'am z14');
      b += T(x + 85, y + 78, ex, 'am z14 k-muted');
    });
    b += T(180, 236, 'The type is named by what fails', 'am z14 w7');
    return { vb: [360, 248], body: b, alt: 'Four boxes for the four types of hypoxia. Hypoxic: too little oxygen gets in, as at altitude. Hypemic: the blood cannot carry the oxygen, as with carbon monoxide. Stagnant: the blood does not flow, as with high G or cold. Histotoxic: the cells cannot use the oxygen, as with alcohol or drugs.' };
  }

  if (mode === 'tuc') {
    const rows = [['45,000', '9 to 15 s', 0.025], ['40,000', '15 to 20 s', 0.033], ['35,000', '30 to 60 s', 0.1],
      ['30,000', '1 to 2 min', 0.2], ['25,000', '3 to 5 min', 0.5], ['22,000', '5 to 10 min', 1]];
    const x0 = 78, W = 180;
    rows.forEach(([alt, t, k], i) => {
      const y = 14 + i * 32;
      b += T(70, y + 16, alt, 'ae z14 mono');
      b += R(x0, y, Math.max(6, W * k), 22, i < 3 ? 'k-amberlo s-amber' : 'k-greenlo s-green', 4, ' stroke-width="1.2"');
      b += T(352, y + 16, t, 'ae z14 w8');
    });
    b += T(70, 222, 'feet MSL', 'ae z14 k-muted');
    b += T(180, 222, 'Time to act, no oxygen', 'am z14 w7');
    return { vb: [360, 234], body: b, alt: 'Bars for the time of useful consciousness without oxygen. At 45,000 feet, 9 to 15 seconds. At 40,000 feet, 15 to 20 seconds. At 35,000 feet, 30 to 60 seconds. At 30,000 feet, 1 to 2 minutes. At 25,000 feet, 3 to 5 minutes. At 22,000 feet, 5 to 10 minutes.' };
  }

  if (mode === 'hyper') {
    const col = (x, title, c, cause, cure) => {
      let s = R(x, 8, 170, 196, `k-none s-${c}`, 10, ' stroke-width="1.6"');
      s += T(x + 85, 32, title, `am z15 w8 k-${c}`);
      s += T(x + 85, 60, 'Cause', 'am z14 k-muted');
      cause.forEach((ln, i) => { s += T(x + 85, 80 + i * 18, ln, 'am z14'); });
      s += T(x + 85, 138, 'Cure', 'am z14 k-muted');
      cure.forEach((ln, i) => { s += T(x + 85, 158 + i * 18, ln, 'am z14 w8'); });
      return s;
    };
    b += col(6, 'Hypoxia', 'amber', ['Not enough', 'oxygen'], ['Descend, or', 'use oxygen']);
    b += col(184, 'Hyperventilation', 'sblue', ['Breathing too', 'fast and deep'], ['Slow the', 'breathing']);
    b += T(180, 226, 'Same early feelings: dizzy, tingling', 'am z14 w7');
    return { vb: [360, 238], body: b, alt: 'Two columns. Hypoxia is caused by not enough oxygen, and the cure is to descend or use oxygen. Hyperventilation is caused by breathing too fast and deep, and the cure is to slow the breathing. Both can start with the same feelings, such as dizziness and tingling.' };
  }

  if (mode === 'rules') {
    const rows = [['Above 15,000', 'Every occupant is provided oxygen', 'amber'], ['Above 14,000', 'Crew uses it the whole time', 'amber'],
      [f.above ? 'Above 12,500' : '12,500 to 14,000', 'Crew uses it after 30 min', 'acc'], ['Above 10,000 day', 'Recommended', 'green'], ['Above 5,000 night', 'Recommended', 'green']];
    rows.forEach(([alt, t, c], i) => {
      const y = 8 + i * 40;
      b += R(6, y, 348, 34, `k-none s-${c}`, 8, ' stroke-width="1.4"');
      b += T(18, y + 22, alt, `z14 w8 k-${c}`) + T(344, y + 22, t, 'ae z14');
    });
    b += T(180, 226, 'Cabin pressure altitude, feet MSL', 'am z14 k-muted');
    return { vb: [360, 238], body: b, alt: `An altitude ladder for supplemental oxygen, in cabin pressure altitude. Above 15,000 feet, every occupant must be provided oxygen. Above 14,000 feet, the crew uses it the whole time. ${f.above ? 'Above 12,500 and up to 14,000 feet' : 'From 12,500 to 14,000 feet'}, the crew uses it after 30 minutes. Oxygen is recommended above 10,000 feet by day and above 5,000 feet at night.` };
  }

  if (mode === 'ears') {
    const ear = (x, title, c, dir, note) => {
      let s = card(x, 8, 170, 190);
      s += T(x + 85, 30, title, `am z15 w8 k-${c}`);
      /* lab 'top': the labels sit above the ear, clear of the tube. flow: an arrow beside the tube, out in a climb, in in a descent */
      const top = f.lab === 'top', y0 = top ? 62 : 56, ly = top ? 52 : 132;
      s += R(x + 22, y0, 50, 116 - y0, 'k-sblo s-sblue', 25, ' stroke-width="1.4"');
      s += T(x + 47, ly, 'middle ear', 'am z14 k-muted');
      s += L(x + 92, y0, x + 92, 116, 's-ink', 3);
      s += T(x + 118, ly, 'eardrum', 'am z14 k-muted');
      s += P(`M${x + 47} 116 Q${x + 60} 150 ${x + 110} 160`, 's-sblue', ' fill="none" stroke-width="5"');
      s += arrow(x + 72, (y0 + 116) / 2, x + 72 + dir * 16, (y0 + 116) / 2, c, 2, 7);
      if (f.flow) s += dir > 0 ? arrow(x + 64, 129, x + 86, 143, c, 2, 7) : arrow(x + 86, 143, x + 64, 129, c, 2, 7);
      s += T(x + 85, 186, note, `am z14 w8 k-${c}`);
      return s;
    };
    b += ear(6, 'Climbing', 'green', 1, 'Air vents by itself');
    b += ear(184, 'Descending', 'amber', -1, 'Swallow or yawn');
    b += T(180, 220, 'The tube runs to the back of the throat', 'am z14 k-muted');
    return { vb: [360, 232], body: b, alt: 'The middle ear and its eustachian tube, which runs to the back of the throat. Climbing, the expanding air in the middle ear vents by itself. Descending, you must open the tube by swallowing or yawning.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 168);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 202, 'Plan by altitude, not by feel', 'am z14 w8');
  return { vb: [360, 214], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Plan by altitude, not by feel.' };
};
}
/* ---- content/school/_fig/ic_air.js ---- */
{
/* FIG.ic_air: icing, frost and ice protection (lesson icing-frost-and-ice-protection). Colours: light blue the cold air,
   the frost and the supercooled water, cyan the airflow and clear ice, amber warm air and heat, red the loss and the
   warning, green the answer, the rest ink. Modes: 'ask' (thin, smooth frost on a wing on a clear, calm morning: take
   off?), 'solved' (frost breaks up the airflow: lift down as much as 30 percent, drag up as much as 40 percent),
   'temps' (what clouds hold from the freezing level up: mostly supercooled water from 0 to -10 °C, droplets and ice
   crystals from -10 to -20 °C, ice crystals below -20 °C, half of the icing reports between -8 and -12 °C), 'types'
   (rime, clear and mixed ice on a leading edge), 'front' (rain from warm air above a front falls into cold air and
   freezes on contact, ice pellets at the surface), 'frost' (a clear, calm night cools the wing below the dew point and
   below freezing), 'protect' (anti-ice prevents, deice removes, and a heated pitot alone is not approval for icing).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (one card a row). Not to
   scale. */
FIG.ic_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  /* An airfoil with its nose at (x, y) and chord n; upper surface alone for the frost line. */
  const upper = (x, y, n) => `M${x} ${y} C${x} ${y - .12 * n} ${x + .25 * n} ${y - .14 * n} ${x + .4 * n} ${y - .13 * n} C${x + .7 * n} ${y - .1 * n} ${x + .9 * n} ${y - .03 * n} ${x + n} ${y}`;
  const wing = (x, y, n) => P(upper(x, y, n) + ` C${x + .8 * n} ${y + .02 * n} ${x + .3 * n} ${y + .06 * n} ${x + .12 * n} ${y + .05 * n} C${x + .03 * n} ${y + .045 * n} ${x} ${y + .03 * n} ${x} ${y} Z`, 'k-card s-ink', ' stroke-width="1.8"');
  const frost = (x, y, n) => P(upper(x, y, n), 'k-none s-sblue', ' fill="none" stroke-width="5" stroke-dasharray="2 2"');
  const moon = (x, y) => Ci(x, y, 11, 'k-card s-line', ' stroke-width="1.4"') + [[-60, 6], [-36, 22], [-90, 18]].map(([dx, dy]) => Ci(x + dx, y + dy, 1.8, 'k-muted')).join('');

  if (mode === 'ask') {
    b += moon(326, 26);
    b += T(14, 30, 'Clear, calm morning', 'z14 w7');
    b += T(180, 80, 'Thin, smooth frost', 'am z14 w7 k-sblue halo');
    b += arrow(180, 88, 180, 106, 'sblue', 2, 8);
    b += wing(40, 136, 280) + frost(40, 136, 280);
    b += T(180, 206, 'Take off?', 'am z15 w8 k-amber');
    return { vb: [360, 220], body: b, alt: 'A wing on a clear, calm morning, its upper surface covered by a thin, smooth layer of frost. The question asks whether you can take off.' };
  }

  if (mode === 'solved') {
    b += T(180, 24, 'Frost breaks up the airflow', 'am z14 w7');
    b += wing(40, 92, 280) + frost(40, 92, 280);
    b += P('M14 70 C60 56 110 50 150 52', 'k-none s-cyan', ' fill="none" stroke-width="2"');
    b += P('M160 50 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0', 'k-none s-cyan', ' fill="none" stroke-width="2"');
    b += R(8, 136, 168, 58, 'k-redlo s-red', 10, ' stroke-width="1.4"');
    b += T(92, 158, 'Lift', 'am z14 w7') + T(92, 182, 'up to 30% less', 'am z14 w8 mono k-red');
    b += R(184, 136, 168, 58, 'k-redlo s-red', 10, ' stroke-width="1.4"');
    b += T(268, 158, 'Drag', 'am z14 w7') + T(268, 182, 'up to 40% more', 'am z14 w8 mono k-red');
    b += T(180, 222, 'Every bit of frost comes off first', 'am z14 w7 k-green');
    return { vb: [360, 232], body: b, alt: 'Air flows smoothly toward a frosted wing, then breaks into ripples over the rough frost. Lift can drop by as much as 30 percent and drag can rise by as much as 40 percent. Every bit of frost comes off before flight.' };
  }

  if (mode === 'temps') {
    const band = (y, h, cls, temp, what) => R(8, y, 344, h, cls, 0) + T(22, y + 24, temp, 'z14 w8 mono') + T(150, y + 24, what, 'z14');
    b += band(8, 60, 'k-mutedlo', 'Below -20 °C', 'Ice crystals');
    b += band(68, 60, 'k-cyanlo', '-10 to -20 °C', 'Droplets and ice crystals');
    b += band(128, 60, 'k-sblo', '0 to -10 °C', 'Mostly supercooled water');
    b += R(8, 116, 6, 24, 'k-red');
    b += T(22, 176, 'Half of reports: -8 to -12 °C', 'z14 w7 k-red');
    b += L(8, 188, 352, 188, 's-amber', 2, ' stroke-dasharray="6 4"');
    b += T(346, 182, 'Freezing level', 'ae z14 w7 k-amber');
    b += R(8, 190, 344, 40, 'k-amberlo', 0) + T(22, 214, 'Warmer than 0 °C', 'z14 w8') + T(150, 214, 'No structural ice', 'z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'What a cloud holds by temperature, from the freezing level up. Warmer than 0 degrees Celsius, no structural ice forms. From 0 to minus 10 the cloud is mostly supercooled water. From minus 10 to minus 20, droplets and ice crystals. Colder than minus 20, ice crystals. Half of all icing reports fall between minus 8 and minus 12.' };
  }

  if (mode === 'types') {
    const nose = (cx, cy) => P(`M${cx + 46} ${cy - 24} C${cx - 6} ${cy - 24} ${cx - 26} ${cy - 12} ${cx - 26} ${cy} C${cx - 26} ${cy + 12} ${cx - 6} ${cy + 24} ${cx + 46} ${cy + 24}`, 'k-card s-ink', ' stroke-width="1.8"');
    const rime = (cx, cy) => P(`M${cx - 20} ${cy - 16} L${cx - 30} ${cy - 12} L${cx - 34} ${cy - 6} L${cx - 42} ${cy - 3} L${cx - 36} ${cy} L${cx - 44} ${cy + 4} L${cx - 34} ${cy + 7} L${cx - 30} ${cy + 13} L${cx - 20} ${cy + 16} C${cx - 26} ${cy + 8} ${cx - 26} ${cy - 8} ${cx - 20} ${cy - 16} Z`, 'k-cloud s-line', ' stroke-width="1.2"');
    const horns = (cx, cy) => P(`M${cx - 14} ${cy - 20} L${cx - 38} ${cy - 30} L${cx - 26} ${cy - 8} Z M${cx - 14} ${cy + 20} L${cx - 38} ${cy + 30} L${cx - 26} ${cy + 8} Z`, 'k-cyanlo s-cyan', ' stroke-width="1.4"');
    const col = (cx, title, cls, lines) => T(cx, 28, title, 'am z15 w8 ' + cls) + lines.map((t, i) => T(cx, 150 + i * 20, t, 'am z14' + (i ? ' k-muted' : ''))).join('');
    b += nose(62, 86) + rime(62, 86);
    b += nose(180, 86) + horns(180, 86);
    b += nose(298, 86) + rime(298, 86) + P('M284 66 L260 56 L272 78 Z', 'k-cyanlo s-cyan', ' stroke-width="1.4"');
    b += col(62, 'Rime', '', ['Rough, milky', 'Small drops', 'Below -15 °C']);
    b += col(180, 'Clear', 'k-red', ['Hard to see', 'Large drops', 'Above -10 °C']);
    b += col(298, 'Mixed', '', ['Rime and clear', 'together', '-10 to -15 °C']);
    return { vb: [360, 206], body: b, alt: 'Three wing leading edges. Rime ice is rough and milky, grows forward from the edge, forms from small drops and is most likely colder than minus 15 degrees Celsius. Clear ice forms horns above and below the edge, comes from large drops, is hard to see and is most likely warmer than minus 10. Mixed ice is rime and clear together, most likely between minus 10 and minus 15.' };
  }

  if (mode === 'front') {
    const k = 156 / 344, yl = x => 206 - (x - 8) * k;
    b += P('M8 206 L352 50 L352 8 L8 8 Z', 'k-amberlo');
    b += P('M8 206 L352 50 L352 210 L8 210 Z', 'k-sblo');
    b += L(8, 206, 352, 50, 's-ink', 2.4);
    b += R(0, 210, 360, 30, 'k-land') + L(0, 210, 360, 210, 's-ink', 1.6);
    b += T(16, 70, 'Warm air above 0 °C', 'z14 w7 k-amber');
    b += T(346, 112, 'Cold air', 'ae z14 w7 k-sblue') + T(346, 130, 'below 0 °C', 'ae z14 w7 k-sblue');
    b += cloudAt(204, 40, 1.3);
    [176, 194, 212, 230].forEach(x => {
      for (let y = 62; y < yl(x) - 8; y += 16) b += L(x, y, x - 3, y + 9, 's-cyan', 2, ' stroke-linecap="round"');
      for (let y = yl(x) + 6; y < 176; y += 16) b += L(x, y, x - 3, y + 9, 's-sblue', 2, ' stroke-linecap="round"');
      b += Ci(x - 2, 190, 3, 'k-card s-sblue', ' stroke-width="1.4"') + Ci(x - 6, 202, 3, 'k-card s-sblue', ' stroke-width="1.4"');
    });
    b += T(166, 120, 'Rain', 'ae z14 w7 k-cyan halo');
    b += T(346, 158, 'Freezing rain', 'ae z14 w7 k-sblue halo');
    b += T(346, 198, 'Ice pellets', 'ae z14 w7 halo');
    b += T(180, 230, 'Ice pellets mean freezing rain above', 'am z14 w7');
    return { vb: [360, 240], body: b, alt: 'A cross section of a front, not to scale. Warm air above freezing rides over a wedge of cold air below freezing. Rain falls from a cloud in the warm air into the cold air below, where it becomes supercooled freezing rain. Near the ground it freezes into ice pellets, so ice pellets mean freezing rain above.' };
  }

  if (mode === 'frost') {
    b += moon(326, 26);
    b += T(14, 30, 'Clear, calm night', 'z14 w7');
    [90, 160, 230].forEach(x => { b += arrow(x, 96, x, 64, 'muted', 1.8, 8, '4 4'); });
    b += T(180, 54, 'The wing cools the air touching it', 'am z14 k-muted halo');
    b += wing(40, 136, 280) + frost(40, 136, 280);
    b += T(180, 182, 'Below the dew point and below 0 °C', 'am z14 w7');
    b += T(180, 204, 'Frost forms right on the wing', 'am z14 w7 k-sblue');
    return { vb: [360, 216], body: b, alt: 'On a clear, calm night a parked wing cools. It cools the air touching it below the dew point and below freezing, so frost forms right on the wing.' };
  }

  if (mode === 'protect') {
    const nose = (cx, cy) => P(`M${cx + 40} ${cy - 22} C${cx - 4} ${cy - 22} ${cx - 22} ${cy - 11} ${cx - 22} ${cy} C${cx - 22} ${cy + 11} ${cx - 4} ${cy + 22} ${cx + 40} ${cy + 22}`, 'k-card s-ink', ' stroke-width="1.8"');
    b += R(8, 8, 168, 172, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += R(184, 8, 168, 172, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(92, 34, 'Anti-ice', 'am z15 w8 k-amber') + T(92, 54, 'prevents ice', 'am z14 k-muted');
    b += nose(108, 108);
    [-14, 0, 14].forEach(d => { b += P(`M44 ${108 + d} q6 -5 12 0 t12 0`, 'k-none s-amber', ' fill="none" stroke-width="2" stroke-linecap="round"'); });
    b += T(92, 166, 'Heat, on before ice', 'am z14');
    b += T(268, 34, 'Deice', 'am z15 w8 k-sblue') + T(268, 54, 'removes ice', 'am z14 k-muted');
    b += nose(284, 108);
    b += P('M262 92 q-8 8 -2 16 q-6 8 2 16', 'k-none s-ink', ' fill="none" stroke-width="2"');
    b += P('M244 84 l-10 -4 l2 10 Z M240 120 l-12 6 l8 6 Z M230 102 l-10 2 l6 6 Z', 'k-cyanlo s-cyan', ' stroke-width="1.2"');
    b += T(268, 166, 'A boot cracks it off', 'am z14');
    b += R(8, 190, 344, 38, 'k-redlo s-red', 8, ' stroke-width="1.2"');
    b += T(180, 214, 'Heated pitot only: not certified for icing', 'am z14');
    return { vb: [360, 234], body: b, alt: 'Two cards. Anti-ice prevents ice: heat on the leading edge, turned on before ice forms. Deice removes ice: an inflating boot cracks the ice off the leading edge. Below, a warning: an airplane with only a heated pitot tube is not certified for flight in icing.' };
  }

  /* 'trap': one card a row, what the airplane has on the left and what it means on the right. */
  const rows = f.rows || [];
  let y = 8;
  rows.forEach(([l, r]) => {
    const ll = wrapT(l, 132, 14, true), rl = wrapT(r, 170, 14, false), n = Math.max(ll.length, rl.length), h = 22 + n * 18;
    b += R(8, y, 344, h, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += ll.map((t, i) => T(20, y + 26 + i * 18, t, 'z14 w8')).join('');
    b += rl.map((t, i) => T(166, y + 26 + i * 18, t, 'z14')).join('');
    y += h + 8;
  });
  return { vb: [360, y], body: b, alt: rows.map(([l, r]) => l + ': ' + r + '.').join(' ') };
};
}
/* ---- content/school/_fig/ie_equip.js ---- */
{
/* FIG.ie_equip: required and inoperative equipment (lesson required-and-inoperative-equipment). Modes:
   'ask' (position lights that do not work before a daytime flight with no MEL, and a question mark), 'solved' (the
   same, answered: the day flight goes once they are deactivated, placarded and judged no hazard), 'day' (the 91.205
   day VFR list in five groups), 'night' (night VFR: the day list plus five items, the landing light only for hire),
   'check' (the four places that can require an item, and the 91.213(d) steps when none does), 'mel' (how an MEL
   comes to be, the papers aboard, and an item it does not list), 'risk' (found before flight: cancel, repair or
   defer, and a failure in flight). The trap passes the lesson's trap object, which has rows: with no mode it draws
   'trap' (two cards, one per row). */
FIG.ie_equip = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += card(8, 8, 166, 92);
    b += T(91, 34, 'Position lights', 'am z14 w8');
    b += T(91, 60, 'Do not work', 'am z14 w8 k-red');
    b += T(91, 84, 'Found before flight', 'am z14 k-muted');
    b += card(186, 8, 166, 92, ok ? 'k-none s-green' : 'k-card s-line');
    b += T(269, 34, 'Daytime flight', 'am z14 w8');
    b += T(269, 60, 'No MEL aboard', 'am z14');
    if (ok) b += T(269, 84, 'Defer them', 'am z14 w8 k-green');
    else b += T(269, 90, '?', 'am z40 w8 k-amber');
    b += sprite('c172s-side', 92, 150, 112);
    b += ok ? arrow(160, 150, 340, 150, 'green', 2.4, 10) : arrow(160, 150, 340, 150, 'amber', 2.4, 10, '6 5');
    if (ok) {
      b += T(250, 136, 'The day flight goes', 'am z14 w8 k-green');
      b += T(180, 198, 'Deactivate, placard, judge no hazard', 'am z14 w8');
      return { vb: [360, 210], body: b, alt: 'The position lights do not work, found before a daytime flight in an airplane with no MEL. The day flight goes: the lights are deferred. They are deactivated, placarded INOPERATIVE, and judged no hazard to the airplane.' };
    }
    b += T(250, 136, 'Go by day?', 'am z14 w8 k-amber');
    b += T(180, 198, 'May the day flight still go?', 'am z14 w7');
    return { vb: [360, 210], body: b, alt: 'The position lights do not work, found before a daytime flight in an airplane with no MEL. A dashed arrow and a question mark: may the day flight still go?' };
  }

  if (mode === 'day') {
    const rows = [['Flight', 'Airspeed, altimeter, compass'], ['Engine', 'Tach, oil pressure, temps'], ['Fuel', 'A gauge for each tank'],
      ['Lights', 'Anticollision, if after 1996'], ['Safety', 'Belts, harnesses, ELT']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 34;
      b += card(8, y, 344, 28);
      b += T(20, y + 19, k, 'z14 w8') + T(340, y + 19, v, 'ae z14');
    });
    b += card(8, 186, 344, 40, 'k-greenlo s-green');
    b += T(180, 211, 'All in operable condition', 'am z14 w8 k-green');
    return { vb: [360, 234], body: b, alt: 'The day VFR list of 91.205 in five rows. Flight: the airspeed indicator, the altimeter and the magnetic direction indicator. Engine: a tachometer, an oil pressure gauge and the temperature gauges. Fuel: a gauge for each tank. Lights: an anticollision light system on small airplanes certificated after March 11, 1996. Safety: belts, shoulder harnesses and an ELT where required. Below, a green bar: all in operable condition.' };
  }

  if (mode === 'night') {
    b += card(8, 8, 344, 40, 'k-sblo s-sblue');
    b += T(180, 33, 'Everything on the day VFR list', 'am z14 w8');
    b += T(180, 70, 'plus', 'am z14 k-muted');
    const rows = [['Position lights', ''], ['Anticollision lights', ''], ['Electrical power', 'For all installed equipment'],
      ['Spare fuses', 'Within reach in flight'], ['Landing light', 'If for hire']];
    rows.forEach(([k, v], i) => {
      const y = 82 + i * 32;
      const hire = i === 4;
      b += card(8, y, 344, 26, hire ? 'k-amberlo s-amber' : 'k-card s-line');
      b += Ci(22, y + 13, 4, hire ? 'k-amber' : 'k-green');
      b += T(34, y + 18, k, 'z14 w8');
      if (v) b += T(340, y + 18, v, hire ? 'ae z14 w8 k-amber' : 'ae z14 k-muted');
    });
    return { vb: [360, 248], body: b, alt: 'Night VFR: everything on the day VFR list, plus approved position lights, anticollision lights, enough electrical power for all installed equipment, and spare fuses within reach in flight. The last row, in amber, is a landing light, needed only if the airplane is flown for hire.' };
  }

  if (mode === 'check') {
    const q = [['VFR-day type', 'certification'], ['Equipment list', 'or KOEL'], ['91.205 or another', 'part 91 rule'], ['An airworthiness', 'directive (AD)']];
    q.forEach(([a, c], i) => {
      const x = 8 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 62;
      b += card(x, y, 166, 54);
      b += T(x + 83, y + 23, a, 'am z14 w8') + T(x + 83, y + 43, c, 'am z14');
    });
    b += card(8, 136, 166, 54, 'k-amberlo s-amber');
    b += T(91, 159, 'Any one: yes', 'am z14 w8 k-amber') + T(91, 179, 'Cannot defer it', 'am z14');
    b += card(186, 136, 166, 54, 'k-greenlo s-green');
    b += T(269, 159, 'All four: no', 'am z14 w8 k-green') + T(269, 179, 'You may defer it', 'am z14');
    b += card(8, 202, 344, 76, 'k-none s-green');
    b += T(180, 225, 'Deactivate or remove it', 'am z14');
    b += T(180, 247, 'Placard it INOPERATIVE', 'am z14 w8');
    b += T(180, 269, 'Judge it no hazard', 'am z14');
    return { vb: [360, 286], body: b, alt: 'Four cards: VFR-day type certification, the equipment list or KOEL, 91.205 or another part 91 rule, and an airworthiness directive. If any one requires the item, it cannot be deferred. If none of the four does, it may be deferred under 91.213(d): deactivate or remove it, placard it INOPERATIVE, and judge it no hazard.' };
  }

  if (mode === 'mel') {
    const steps = ['1  The FSDO issues the MMEL and an LOA', '2  The operator adds its procedures', '3  The MEL, for one airplane'];
    steps.forEach((t, i) => {
      const y = 8 + i * 42;
      b += card(8, y, 344, 34, i === 2 ? 'k-greenlo s-green' : 'k-card s-line');
      b += T(20, y + 22, t, i === 2 ? 'z14 w8 k-green' : 'z14');
    });
    b += T(14, 152, 'Aboard on every flight', 'z15 w8');
    ['MEL', 'LOA', 'Preamble', 'Procedures'].forEach((t, i) => {
      const x = 8 + (i % 2) * 178, y = 164 + Math.floor(i / 2) * 34;
      b += card(x, y, 166, 28);
      b += T(x + 83, y + 19, t, 'am z14 w8');
    });
    b += card(8, 238, 344, 52, 'k-amberlo s-amber');
    b += T(180, 259, 'Not listed as deferrable?', 'am z14 w8 k-amber');
    b += T(180, 280, 'Repair it before departure', 'am z14');
    return { vb: [360, 298], body: b, alt: 'Three steps. The FSDO issues the make and model MMEL with a letter of authorization, the operator adds its procedures, and the result is the MEL for one airplane. Aboard on every flight: the MEL, the LOA, the preamble and the procedures document. In amber: an item the MEL does not list as deferrable is repaired before departure.' };
  }

  if (mode === 'risk') {
    b += card(8, 8, 344, 34, 'k-card s-ink');
    b += T(180, 30, 'Found before flight', 'am z14 w8');
    [['Cancel', 'the flight'], ['Repair', 'it first'], ['Defer it', 'if allowed']].forEach(([a, c], i) => {
      const x = 8 + i * 118;
      b += card(x, 54, 108, 56, i === 2 ? 'k-greenlo s-green' : 'k-card s-line');
      b += T(x + 54, 78, a, 'am z14 w8') + T(x + 54, 98, c, 'am z14');
    });
    b += card(8, 122, 344, 40, 'k-amberlo s-amber');
    b += T(180, 147, 'Several items out? Weigh them together', 'am z14 w8');
    b += card(8, 172, 344, 40, 'k-sblo s-sblue');
    b += T(180, 197, 'Fails in flight? Use the POH', 'am z14 w8');
    return { vb: [360, 220], body: b, alt: 'Inoperative equipment found before flight leaves three choices: cancel the flight, repair it first, or defer it if allowed. In amber: with several items out, weigh them together. In blue: equipment that fails in flight is handled with the AFM or POH procedures, never deferred.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 196, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 116 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 228, 'The LOA decides the method', 'am z14 w8');
  return { vb: [360, 240], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' The LOA decides the method.' };
};
}
/* ---- content/school/_fig/im_maint.js ---- */
{
/* FIG.im_maint: inspections, ADs and maintenance records (lesson inspections-ads-and-maintenance-records). Modes:
   'ask' (an annual that ran out, a shop at the next airport, and a question mark), 'solved' (the same, answered: a
   special flight permit, with the ADs that are due done first), 'insp' (the annual's 12 calendar months beside the
   100-hour's 100 hours and its 10-hour allowance), 'records' (the timed checks and what a logbook entry holds), 'ads'
   (an AD's two categories beside an SAIB), 'permit' (how a special flight permit is had, and its purposes), 'duties'
   (the owner or operator beside the pilot in command, and the pilot's preventive maintenance). Options: yr (ask and
   solved: the year on the date the annual ran out), signoff (duties: the line under preventive maintenance names who
   approves the return to service, per 43.3(g) and 43.7(f)). The trap passes the
   lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.im_maint = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += card(8, 8, 166, 104);
    b += T(91, 32, 'Annual inspection', 'am z14 w8');
    b += T(91, 58, 'Last one Nov 2025', 'am z14');
    b += f.yr ? T(91, 86, 'Ran out Nov 30, 2026', 'am z14 w7 k-red') : T(91, 86, 'Ran out Nov 30', 'am z14 w8 k-red');
    b += card(186, 8, 166, 104, ok ? 'k-none s-green' : 'k-card s-line');
    b += T(269, 32, 'Shop with an IA', 'am z14 w8');
    b += T(269, 58, 'At the next airport', 'am z14');
    if (ok) b += T(269, 86, 'Annual done here', 'am z14 w8 k-green');
    else b += T(269, 100, '?', 'am z40 w8 k-amber');
    b += sprite('c172s-side', 92, 162, 112);
    b += ok ? arrow(160, 162, 340, 162, 'green', 2.4, 10) : arrow(160, 162, 340, 162, 'amber', 2.4, 10, '6 5');
    if (ok) {
      b += T(250, 148, 'Special flight permit', 'am z14 w8 k-green');
      b += T(180, 206, 'ADs that are due are done first', 'am z14 w8');
      return { vb: [360, 218], body: b, alt: 'The annual inspection, last done in November 2025, ran out on November 30. A shop with an inspection authorization is at the next airport. The airplane flies there under a special flight permit, and the ADs that are due are done first. The annual is then done at the shop.' };
    }
    b += T(250, 148, 'Fly it there?', 'am z14 w8 k-amber');
    b += T(180, 206, 'May it make the short flight?', 'am z14 w7');
    return { vb: [360, 218], body: b, alt: 'The annual inspection, last done in November 2025, ran out on November 30. A shop with an inspection authorization is at the next airport, with a question mark. May the airplane make the short flight there?' };
  }

  if (mode === 'insp') {
    b += T(14, 26, 'Annual inspection', 'z15 w8') + T(346, 26, '12 calendar months', 'ae z14 k-muted');
    b += R(14, 38, 332, 22, 'k-greenlo s-green', 4, ' stroke-width="1.4"');
    b += T(14, 80, 'Signed Jun 9, 2026', 'z14') + T(346, 80, 'Due by Jun 30, 2027', 'ae z14 w8');
    b += T(14, 104, 'Done by an A&P with an IA', 'z14 k-muted');
    b += T(14, 144, '100-hour inspection', 'z15 w8') + T(346, 144, 'For hire only', 'ae z14 k-muted');
    b += R(14, 156, 280, 22, 'k-sblo s-sblue', 4, ' stroke-width="1.4"');
    b += R(294, 156, 28, 22, 'k-amberlo s-amber', 4, ' stroke-width="1.4"');
    b += T(14, 198, 'Every 100 hours', 'z14') + T(346, 198, '+10 h to reach a shop', 'ae z14 w8 k-amber');
    b += T(14, 222, 'The extra hours count toward the next 100', 'z14 k-muted');
    return { vb: [360, 234], body: b, alt: 'Two bars. The annual inspection runs 12 calendar months: signed June 9, 2026, it is due by June 30, 2027, and an A&P mechanic with an inspection authorization does it. The 100-hour inspection, for hire only, comes every 100 hours in service. An amber stub adds up to 10 hours to reach a shop, and those extra hours count toward the next 100.' };
  }

  if (mode === 'records') {
    const rows = [['Annual', '12 calendar months'], ['100-hour', '100 hours, if for hire'], ['ELT', '12 calendar months'],
      ['Transponder', '24 calendar months'], ['Altimeter and static', '24 months, for IFR']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 34;
      b += card(8, y, 344, 28);
      b += T(20, y + 19, k, 'z14 w8') + T(340, y + 19, v, 'ae z14 k-muted');
    });
    b += card(8, 184, 344, 74, 'k-none s-green');
    b += T(20, 206, 'Each logbook entry', 'z14 w8 k-green');
    b += T(20, 228, 'What was done and the date', 'z14');
    b += T(20, 248, 'Signature, certificate number, kind', 'z14');
    return { vb: [360, 266], body: b, alt: 'Five timed checks. The annual, every 12 calendar months. The 100-hour, every 100 hours if the airplane is used for hire. The ELT, every 12 calendar months. The transponder, every 24 calendar months. The altimeter and static system, every 24 months, for IFR in controlled airspace. Below, each logbook entry holds what was done, the date, and the signature, certificate number and kind of certificate of the person who approves it.' };
  }

  if (mode === 'ads') {
    b += card(8, 8, 344, 130, 'k-none s-amber');
    b += T(180, 32, 'Airworthiness directive', 'am z15 w8 k-amber');
    b += T(180, 54, 'A rule you must comply with', 'am z14');
    b += R(20, 68, 156, 58, 'k-card s-line', 8, ' stroke-width="1.2"') + R(184, 68, 156, 58, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(98, 90, 'Emergency', 'am z14 w8') + T(98, 112, 'Before flying again', 'am z14 k-muted');
    b += T(262, 90, 'Less urgent', 'am z14 w8') + T(262, 112, 'Within a set time', 'am z14 k-muted');
    b += R(8, 150, 344, 74, 'k-sblo s-sblue', 10, ' stroke-width="1.2"');
    b += T(180, 174, 'SAIB', 'am z15 w8');
    b += T(180, 196, 'Advice to read and weigh', 'am z14');
    b += T(180, 216, 'Not regulatory', 'am z14 k-muted');
    return { vb: [360, 232], body: b, alt: 'An airworthiness directive is a rule you must comply with. It comes in two categories: an emergency one, complied with before flying again, and a less urgent one, complied with within a set time. Below it, a Special Airworthiness Information Bulletin, or SAIB, is advice to read and weigh, and it is not regulatory.' };
  }

  if (mode === 'permit') {
    const steps = [['Not airworthy,', 'but safe'], ['FSDO or DAR', 'issues it'], ['Permit for', 'one purpose']];
    steps.forEach(([a, c], i) => {
      const x = 6 + i * 120;
      b += card(x, 8, 108, 62, i === 2 ? 'k-greenlo s-green' : 'k-card s-line');
      b += T(x + 54, 34, a, 'am z14 w8') + T(x + 54, 54, c, 'am z14');
      if (i < 2) b += arrow(x + 110, 39, x + 122, 39, 'ink', 2, 7);
    });
    b += T(14, 102, 'What a permit may be issued for', 'z15 w8');
    const uses = ['To a base for repairs, or to storage', 'Delivering or exporting the airplane', 'Evacuating it from impending danger',
      'Over its maximum weight, for a long', 'flight over water'];
    uses.forEach((t, i) => {
      const y = 128 + i * 22;
      if (i < 4) b += Ci(22, y - 5, 4, 'k-green');
      b += T(34, y, t, 'z14');
    });
    return { vb: [360, 228], body: b, alt: 'Three boxes in a row. An airplane that is not airworthy but is safe for the flight, then the FSDO or a DAR, which issues the permit, then a permit for one purpose. What a permit may be issued for: flying to a base for repairs or to storage, delivering or exporting the airplane, evacuating it from impending danger, and flying over its maximum weight on a long flight over water.' };
  }

  if (mode === 'duties') {
    const col = (x, title, items, cls) => {
      let s = card(x, 8, 166, 134, cls);
      s += T(x + 83, 32, title, 'am z14 w8');
      s += L(x + 14, 44, x + 152, 44, 's-line', 1);
      items.forEach((t, i) => { s += T(x + 14, 68 + i * 22, t, 'z14'); });
      return s;
    };
    b += col(8, 'Owner or operator', ['Keeps it airworthy', 'Has it inspected', 'Complies with ADs', 'Sees entries made'], 'k-card s-line');
    b += col(186, 'Pilot in command', ['Decides it is safe', 'for this flight', 'Stops the flight if', 'it turns unsafe'], 'k-card s-ink');
    b += card(8, 154, 344, 78, 'k-none s-green');
    b += T(180, 178, 'Preventive maintenance by a pilot', 'am z14 w8 k-green');
    b += T(180, 200, 'On an airplane the pilot owns or operates', 'am z14');
    b += T(180, 220, f.signoff ? 'A private pilot or higher signs it off' : 'Not student, sport or recreational pilots', 'am z14 k-muted');
    const tail = f.signoff ? 'and a pilot with at least a private certificate approves the return to service.' : 'except student, sport and recreational pilots.';
    return { vb: [360, 240], body: b, alt: 'Two columns. The owner or operator keeps the airplane airworthy, has it inspected, complies with ADs and sees that the entries are made. The pilot in command decides it is safe for this flight, and stops the flight if it turns unsafe. Below, a pilot may do preventive maintenance on an airplane the pilot owns or operates, ' + tail };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 196, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 116 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 228, 'Comply with the AD, and weigh the SAIB', 'am z14 w8');
  return { vb: [360, 240], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Comply with the AD, and weigh the SAIB.' };
};
}
/* ---- content/school/_fig/lp_air.js ---- */
{
/* FIG.lp_air: after landing, parking and securing (lesson after-landing-parking-and-securing).
   Modes: 'ask' (the airplane slowing on the runway after landing, and a question: where do you run the after-landing
   checklist?), 'solved' (the same, answered: stopped beyond the holding position markings), 'exit' (the turnoff at taxi
   speed, the hold short markings and the stop past them), 'check' (the common after-landing checklist items), 'park' (the parking spot from above: nose into the wind, out
   of other airplanes' propeller blast, rolled straight), 'ramp' (passengers walked off the ramp with an escort, clear
   of the propeller), 'walk' (the post-flight walk around and the write-up). The trap passes the lesson's trap object,
   which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.lp_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* the runway seen from above, its taxiway turnoff and the hold short markings */
  const field = () => {
    let s = R(8, 20, 344, 56, 'k-ground', 4);
    s += L(18, 48, 342, 48, 's-line', 2, ' stroke-dasharray="14 10"');
    s += R(226, 76, 44, 100, 'k-ground', 2);
    /* hold short markings: two dashed lines on the runway side, two solid lines on the side where an airplane holds */
    s += L(226, 112, 270, 112, 's-amber', 2.4, ' stroke-dasharray="5 4"') + L(226, 117, 270, 117, 's-amber', 2.4, ' stroke-dasharray="5 4"');
    s += L(226, 123, 270, 123, 's-amber', 2.4) + L(226, 128, 270, 128, 's-amber', 2.4);
    s += T(298, 40, 'Runway', 'z14 w8 k-muted') + T(278, 122, 'Hold short', 'z14 k-amber');
    return s;
  };

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += field();
    b += sprite('c172s-top', ok ? 248 : 120, ok ? 156 : 48, 46, ok ? 180 : 90);
    if (!ok) {
      b += arrow(150, 48, 210, 48, 'cyan', 2.4);
      b += T(180, 200, 'Landed and slowing on the runway.', 'am z14');
      b += T(180, 222, 'Where do you run the checklist?', 'am z15 w8');
      return { vb: [360, 232], body: b, alt: 'An airplane slowing on the runway after landing, with a taxiway turnoff and its hold short markings ahead. Where do you run the after-landing checklist?' };
    }
    b += Ci(248, 156, 30, 'k-none s-green', ' stroke-width="2"');
    b += T(180, 206, 'Stopped, clear of the runway', 'am z15 w8 k-green');
    b += T(180, 226, 'Now the checklist, one item at a time', 'am z14');
    return { vb: [360, 236], body: b, alt: 'The airplane has turned off the runway and stopped beyond the hold short markings. Only now do you run the after-landing checklist.' };
  }

  if (mode === 'exit') {
    b += field();
    b += sprite('c172s-top', 248, 156, 46, 180);
    b += P('M150 48 C200 48 248 52 248 96', 'k-none s-cyan', ' stroke-width="2.4" stroke-dasharray="6 5"');
    b += T(100, 98, 'Taxi speed first', 'am z14 w8 k-cyan');
    b += T(100, 116, 'then turn off', 'am z14');
    b += T(180, 206, 'Every part past the hold short line', 'am z14 w8 k-green');
    b += T(180, 226, 'Then stop and hold for ATC', 'am z14');
    return { vb: [360, 236], body: b, alt: 'Slow to taxi speed on the runway, then turn off at the first available taxiway. You are clear when every part of the airplane is past the hold short markings. Then stop and hold unless ATC says otherwise.' };
  }

  if (mode === 'check') {
    b += T(180, 20, 'Stopped and clear: then the checklist', 'am z15 w8 k-green');
    const rows = [['Power', '1,000 rpm, mixture leaned'], ['Fuel', 'Tanks, fuel pumps off'], ['Flaps', 'Up, handle identified'],
      ['Cowl flaps', 'For the temperature'], ['Trim', 'Neutral or takeoff'], ['Lights', 'Off if not needed'], ['Avionics', 'Set for the taxi']];
    rows.forEach(([k, v], i) => {
      const y = 32 + i * 32;
      b += card(8, y, 344, 28);
      b += R(8, y, 8, 28, i === 2 ? 'k-amber' : 'k-acc', 3);
      b += T(26, y + 19, k, 'z14 w8') + T(130, y + 19, v, 'z14 k-muted');
    });
    return { vb: [360, 260], body: b, alt: 'Stopped and clear of the runway, then the after-landing checklist. Common items: power to about 1,000 rpm with the mixture leaned, fuel tanks and fuel pumps off, flaps up with the handle identified first, cowl flaps for the temperature, trim to neutral or takeoff, lights off if not needed, and avionics set for the taxi.' };
  }

  if (mode === 'park') {
    b += card(8, 8, 196, 210, 'k-none s-line');
    b += sprite('c172s-top', 106, 128, 70, 0);
    b += arrow(106, 26, 106, 66, 'cyan', 2.6, 11) + T(118, 36, 'Wind', 'z14 w8 k-cyan');
    /* tie-down points at the wings and the tail */
    [[72, 128], [140, 128], [106, 166]].forEach(([x, y]) => { b += Ci(x, y, 4, 'k-acc'); });
    b += T(106, 208, 'Nose into the wind', 'am z14 w8');
    ['Out of prop blast', 'Rolled straight', 'Chocks in', 'Controls locked', 'Tied down'].forEach((t, i) => {
      b += Ci(222, 32 + i * 36, 5, 'k-green') + T(236, 37 + i * 36, t, 'z14');
    });
    return { vb: [360, 226], body: b, alt: 'The parking spot seen from above. The airplane points its nose into the wind, away from other airplanes’ propeller blast, and has rolled straight ahead to center the nose gear. The chocks are in, the controls are locked and the airplane is tied down at its wings and tail.' };
  }

  if (mode === 'ramp') {
    const g = 150;
    b += L(6, g, 354, g, 's-line', 2);
    b += sprite('c172s-side', 230, g - 36, 200, 0);
    /* the propeller arc at the nose, a zone to keep clear of */
    b += R(310, 74, 42, 76, 'k-amberlo s-amber', 8, ' stroke-width="1.4" stroke-dasharray="5 4"');
    b += T(306, 62, 'Keep clear', 'am z14 w8 k-amber');
    /* the walking path, away from the nose */
    b += arrow(170, g + 22, 24, g + 22, 'green', 2.4);
    b += T(24, g + 46, 'Escorted, on the path you show', 'z14 w8 k-green');
    b += T(16, 30, 'Engine off first', 'z14 w8') + T(16, 48, 'then passengers out', 'z14');
    return { vb: [360, g + 58], body: b, alt: 'Passengers leave the airplane after the engine is shut down. They walk away from the nose and the propeller, on the path the pilot shows them, with an escort when the pilot cannot watch them.' };
  }

  if (mode === 'walk') {
    const rows = [['Cowling', 'Oil or fuel streaks, oil breather'], ['Under the wings', 'Fuel stains near the tanks'],
      ['Landing gear', 'Tires and brakes, hydraulic leaks'], ['Cowling inlets', 'Nothing blocking them'],
      ['Oil and fuel', 'Oil to its level, fuel for the next use'], ['Write it up', 'Every fault in the record']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, i === 5 ? 'k-amber' : 'k-acc', 3);
      b += T(26, y + 15, k, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    return { vb: [360, 248], body: b, alt: 'The post-flight walk around. Check the cowling for oil or fuel streaks and the oil breather for discharge. Look under the wings for fuel stains. Check the landing gear, tires and brakes for damage and leaks. Check the cowling inlets are clear. Bring the oil to its level and add fuel for the next use. Write every fault in the record.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Stop first, then touch a handle', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Stop first, then touch a handle.' };
};
}
/* ---- content/school/_fig/ls_air.js ---- */
{
/* FIG.ls_air: light signals, lost communications and declaring an emergency (lesson
   light-signals-lost-comms-and-emergencies). Every light keeps its real colour in both themes (inline fills).
   Modes: 'ask' (radio out in the pattern, the tower aims a flashing green at the airplane; what does it mean?), 'solved'
   (the same, answered: return for landing, a steady green follows), 'lights' (the six light gun signals on a night panel,
   each with its meaning on the ground and in flight), 'nordo' (receiver out, transmitter out, both out: what you do for
   each), 'squawk' (the transponder set to 7600, continue VFR and land as soon as practicable), 'ladder' (urgency below
   distress: PAN-PAN at the first doubt, MAYDAY for fire, failure or damage), 'deviate' (an emergency deviation: tell ATC
   as soon as possible, then a report within 48 hours if ATC asks). Optional text overrides: f.tx (the transmitter-out
   row's first line, 'nordo'), f.vfr ([heading, line 1, line 2], 'squawk'), f.rep ([heading, line], row 3 of 'deviate'). */
FIG.ls_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const NIGHT = 'fill:#0B1220';
  const WH = '#F8FAFC', RD = '#EF4444', GN = '#22C55E', INK = '#E2E8F0', DIM = '#94A3B8';
  const tx = (x, y, t, cls, col, fs) => T(x, y, t, cls, ` style="${col ? `fill:${col}` : ''}${fs ? `${col ? ';' : ''}font-size:${fs}px` : ''}"`);
  const lt = (x, y, col, r) => { r = r || 4; return Ci(x, y, r * 2, 'k-none', ` style="fill:${col}" opacity=".22"`) + Ci(x, y, r, 'k-none', ` style="fill:${col}"`); };
  const flash = (x, y, col, r) => {
    r = r || 4;
    let s = lt(x, y, col, r);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { s += L(x + dx * (r + 3), y + dy * (r + 3), x + dx * (r + 7), y + dy * (r + 7), 'k-none', 1.4, ` style="stroke:${col}"`); });
    return s;
  };
  const tower = (x, y) => R(x - 7, y, 14, 200 - y, 'k-slate', 2) + R(x - 20, y - 24, 40, 24, 'k-card s-line', 4, ' stroke-width="1.4"')
    + L(x - 14, y - 12, x + 14, y - 12, 's-line', 1.2);

  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 200, 360, 26, 'k-land') + L(0, 200, 360, 200, 's-ink', 1.6);
    b += R(150, 206, 190, 10, 'k-slate', 2);
    b += tower(48, 116);
    b += P('M64 98 L256 112 L256 134 L64 108 Z', 'k-none', ` style="fill:${GN}" opacity=".18"`);
    b += flash(68, 103, GN, 4.4);
    b += sprite('c172s-side', 286, 122, 64, 0);
    b += T(16, 28, 'Radio out, in the pattern', 'z15 w8');
    b += T(16, 48, 'The tower aims a flashing green at you', 'z14');
    if (mode === 'ask') {
      b += T(286, 86, '?', 'am z30 w8 k-amber');
      b += T(180, 248, 'What does it mean?', 'am z15 w8');
      return { vb: [360, 258], body: b, alt: 'Your radio is out and you are flying the traffic pattern at a towered airport. The tower aims a flashing green light at your airplane. What does it mean?' };
    }
    b += T(180, 246, 'Return for landing', 'am z15 w8 k-green');
    b += T(180, 266, 'A steady green then clears you to land', 'am z14');
    return { vb: [360, 276], body: b, alt: 'The same airplane, answered. In flight, a flashing green from the tower means return for landing. A steady green follows at the proper time, and that is the signal that clears you to land.' };
  }
  if (mode === 'lights') {
    b += R(0, 0, 360, 292, 'k-none', 10, ` style="${NIGHT}"`);
    b += tx(160, 26, 'On the ground', 'am z14 w8', DIM) + tx(296, 26, 'In flight', 'am z14 w8', DIM);
    const rows = [
      [['s', GN], 'Steady', 'green', 'Cleared for takeoff', 'Cleared to land'],
      [['f', GN], 'Flashing', 'green', 'Cleared to taxi', 'Return for landing'],
      [['s', RD], 'Steady', 'red', 'Stop', 'Give way, circle'],
      [['f', RD], 'Flashing', 'red', 'Clear the runway', 'Unsafe, do not land'],
      [['f', WH], 'Flashing', 'white', 'Back to start point', 'Not used'],
      [['a', ''], 'Red and', 'green', 'Extreme caution', 'Extreme caution']
    ];
    rows.forEach(([g, n1, n2, gr, air], i) => {
      const y = 40 + i * 42, cy = y + 19;
      if (i) b += L(12, y, 348, y, 'k-none', 1, ` style="stroke:#334155"`);
      if (g[0] === 's') b += lt(24, cy, g[1], 5);
      else if (g[0] === 'f') b += flash(24, cy, g[1], 4.4);
      else b += lt(18, cy, RD, 4) + lt(32, cy, GN, 4);
      b += tx(46, cy - 3, n1, 'z14 w8', INK) + tx(46, cy + 13, n2, 'z14 w8', INK);
      b += tx(160, cy + 5, gr, 'am w7', INK, 12.5) + tx(296, cy + 5, air, 'am w7', INK, 12.5);
    });
    return { vb: [360, 292], body: b, alt: 'The six light gun signals on a night panel, each with its meaning on the ground and in flight. Steady green: cleared for takeoff, or cleared to land. Flashing green: cleared to taxi, or return for landing. Steady red: stop, or give way to other aircraft and continue circling. Flashing red: taxi clear of the runway in use, or airport unsafe, do not land. Flashing white: return to starting point on the airport, and not used in flight. Alternating red and green: exercise extreme caution, on the ground and in flight.' };
  }
  if (mode === 'nordo') {
    const rows = [
      ['Receiver out', 'amber', 'Stay outside or above Class D', 'Tell the tower, then watch for lights'],
      ['Transmitter out', 'sblue', f.tx || 'Same steps, and listen to the tower', 'Rock the wings, or blink at night'],
      ['Both out', 'red', 'Stay outside Class D, learn the flow', 'Enter the pattern, watch for lights']
    ];
    rows.forEach(([h, col, l1, l2], i) => {
      const y = 8 + i * 74;
      b += R(8, y, 344, 66, 'k-card s-line', 10, ' stroke-width="1.2"');
      b += R(8, y, 6, 66, `k-${col}`, 3);
      b += T(26, y + 20, h, `z15 w8 k-${col}`);
      b += tx(26, y + 39, l1, '', '', 13.5) + tx(26, y + 57, l2, '', '', 13.5);
    });
    b += T(180, 248, 'Fix the radio before you fly again', 'am z14 w7');
    return { vb: [360, 258], body: b, alt: 'Three rows. Receiver out: stay outside or above Class D airspace, tell the tower your type, position, altitude and intention to land, then watch for light signals. Transmitter out: follow the same steps and listen on the tower frequency, and acknowledge by rocking the wings by day or blinking the landing light at night. Both out: stay outside Class D until you know the traffic flow, then enter the pattern and watch for light signals. Have the radio repaired before you fly again.' };
  }
  if (mode === 'squawk') {
    b += R(60, 8, 240, 72, 'k-card s-line', 10, ' stroke-width="1.4"');
    b += R(78, 22, 204, 44, 'k-none', 6, ` style="${NIGHT}"`);
    b += tx(180, 55, '7600', 'am z30 w8 mono', '#F59E0B');
    b += T(180, 104, 'Two-way radio lost', 'am z15 w8');
    b += T(180, 124, 'You may be outside radar coverage', 'am z14 k-muted');
    b += R(8, 142, 344, 82, 'k-card s-green', 10, ' stroke-width="1.6"');
    const vfr = f.vfr || ['In VFR conditions', 'Continue under VFR and land', 'as soon as practicable, not possible'];
    b += T(24, 166, vfr[0], 'z15 w8 k-green');
    b += T(24, 188, vfr[1], 'z14');
    b += T(24, 208, vfr[2], 'z14');
    return { vb: [360, 232], body: b, alt: 'A transponder set to code 7600, the code for a loss of two-way radio. You may be outside radar coverage. In VFR conditions, continue under VFR and land as soon as practicable, which does not mean as soon as possible.' };
  }
  if (mode === 'ladder') {
    const step = (y, col, h, call, l1) => R(70, y, 282, 74, 'k-card s-line', 10, ' stroke-width="1.2"') + R(70, y, 6, 74, `k-${col}`, 3)
      + T(88, y + 22, h, `z15 w8 k-${col}`) + T(340, y + 22, call, `ae z15 w8 mono k-${col}`) + tx(88, y + 44, l1[0], '', '', 13.5) + tx(88, y + 62, l1[1], '', '', 13.5);
    b += step(8, 'red', 'Distress', 'MAYDAY', ['Fire, mechanical failure,', 'structural damage']);
    b += step(94, 'amber', 'Urgency', 'PAN-PAN', ['Doubt about position, fuel,', 'weather or safety']);
    b += arrow(36, 168, 36, 30, 'muted', 2.2, 10);
    b += T(26, 184, 'Ask', 'z14 w8 k-green') + T(26, 200, 'here', 'z14 w8 k-green');
    b += L(46, 192, 66, 150, 's-green', 2);
    b += T(206, 196, 'Each said three times', 'am z14 k-muted');
    b += T(180, 228, 'Frequency in use, or 121.5 MHz', 'am z15 w8');
    return { vb: [360, 240], body: b, alt: 'Two levels of emergency. Urgency, below: doubt about position, fuel, weather or safety, and the call starts with PAN-PAN. Distress, above: fire, mechanical failure or structural damage, and the call starts with MAYDAY. Each is said three times. Ask for help at the urgency level, before it climbs to distress. Call on the frequency in use, or on 121.5 MHz.' };
  }
  /* mode 'deviate' */
  const parts = [['1', 'An emergency', 'You deviate from the clearance', 'red'], ['2', 'As soon as possible', 'Tell ATC about the deviation', 'sblue'], ['3', ...(f.rep || ['Within 48 hours', 'A report, if ATC asks for one']), 'amber']];
  parts.forEach(([n, k, v, col], i) => {
    const y = 8 + i * 64;
    b += R(8, y, 344, 56, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += Ci(32, y + 28, 13, `k-${col}`) + T(32, y + 33, n, 'am z14 w8 k-on');
    b += T(56, y + 23, k, `z15 w8 k-${col}`) + T(56, y + 43, v, 'z14');
  });
  b += T(180, 220, 'The report goes to the facility manager', 'am z14 w7');
  return { vb: [360, 232], body: b, alt: 'Three numbered rows. One: an emergency makes you deviate from your ATC clearance. Two: tell ATC about the deviation as soon as possible. Three: if ATC gave you priority and asks for it, send a detailed report within 48 hours to the manager of that ATC facility.' };
};
}
/* ---- content/school/_fig/lt_air.js ---- */
{
/* FIG.lt_air: left-turning tendencies (lesson left-turning-tendencies). The propeller turns clockwise as seen from the
   pilot's seat, so every view from behind draws it turning clockwise on the page. Colours: amber the left-turning force
   and what it does, green the rudder that holds the airplane straight, the rest ink. Modes: 'ask' (a trainer climbing
   just after lift-off at full power and low airspeed: which way does the nose want to yaw?), 'solved' (the nose yaws
   left from torque, slipstream and P-factor, and right rudder holds it), 'four' (the four elements and what each does),
   'torque' (from behind: the propeller turns clockwise and the airplane tries to roll left, and on the takeoff roll the
   left tire carries more weight), 'spiral' (from above: the corkscrewing slipstream wraps around the fuselage and strikes
   the fin, compact at low speed and full power, stretched when faster), 'gyro' (the propeller disc from behind: a push on
   the top as the tail comes up takes effect 90 degrees ahead, and the nose yaws left), 'pfactor' (the disc from behind at
   a high angle of attack: the descending blade on the right takes the bigger bite, so the center of thrust moves right).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, a full-power climb
   against a power-off glide, each with its rudder). */
FIG.lt_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* An arc about (cx, cy) from angle a1 to a2 (degrees, counterclockwise from the right, y up), its head at a2. The arc
     runs counterclockwise on the page when a2 > a1, and the head points along its tangent there. */
  const roll = (cx, cy, r, a1, a2, col, w, dash) => {
    const p1 = [cx + r * Math.cos(rad(a1)), cy - r * Math.sin(rad(a1))], p2 = [cx + r * Math.cos(rad(a2)), cy - r * Math.sin(rad(a2))];
    const s = Math.sin(rad(a2)), c = Math.cos(rad(a2));
    const deg = (a2 > a1 ? Math.atan2(-c, -s) : Math.atan2(c, s)) * 180 / Math.PI;
    return P(`M${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 0 ${a2 > a1 ? 0 : 1} ${f1(p2[0])} ${f1(p2[1])}`, `k-none s-${col}`, ` fill="none" stroke-width="${w || 2.4}"${dash ? ` stroke-dasharray="${dash}"` : ''}`)
      + head(p2[0], p2[1], deg, `k-${col}`, 9);
  };
  /* The airplane from above, nose up, centred on (cx, cy). */
  const top = (cx, cy, len) => sprite('c172s-top', cx, cy, len, 0);
  /* The airplane from behind, wings level: a wing line, a fuselage circle, the fin and the stabilizer. */
  const back = (cx, cy, span) => {
    const r = span * .075;
    return L(cx - span * .17, cy - r * 2.4, cx + span * .17, cy - r * 2.4, 's-ink', 2.4, ' stroke-linecap="round"')
      + L(cx, cy - r, cx, cy - r * 3.6, 's-ink', 2.6, ' stroke-linecap="round"')
      + L(cx - span / 2, cy - r * .5, cx + span / 2, cy - r * .5, 's-ink', 4, ' stroke-linecap="round"')
      + Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="2"');
  };
  /* The propeller disc from behind. */
  const disc = (cx, cy, r) => Ci(cx, cy, r, 'k-none s-ink', ' fill="none" stroke-width="1.6" stroke-dasharray="6 5"') + Ci(cx, cy, 4, 'k-ink');

  if (mode === 'ask') {
    b += card(10, 12, 150, 52) + T(85, 33, 'Power', 'am z14 k-muted') + T(85, 54, 'Full', 'am z15 w8 mono k-amber');
    b += card(200, 12, 150, 52) + T(275, 33, 'Airspeed', 'am z14 k-muted') + T(275, 54, 'Low', 'am z15 w8 mono k-amber');
    b += top(180, 168, 100);
    b += roll(180, 168, 70, 90, 122, 'muted', 2, '5 4') + roll(180, 168, 70, 90, 58, 'muted', 2, '5 4');
    b += T(140, 104, 'Left?', 'ae z15 w8 halo') + T(220, 104, 'Right?', 'z15 w8 halo');
    b += T(180, 244, 'Climbing just after lift-off', 'am z14 w7');
    return { vb: [360, 254], body: b, alt: 'A trainer seen from above, climbing just after lift-off at full power and a low airspeed. Two dashed arrows at the nose ask whether it wants to yaw left or right.' };
  }

  if (mode === 'solved') {
    b += top(120, 172, 100);
    b += roll(120, 172, 64, 90, 124, 'amber', 3);
    b += roll(120, 172, 84, 118, 62, 'green', 3);
    b += T(78, 118, 'Yaws left', 'ae z14 w8 k-amber halo');
    b += T(120, 76, 'Right rudder holds it', 'am z14 w8 k-green halo');
    b += card(232, 20, 122, 150);
    /* head: the card's heading over the three names (the review draft's 'All yaw left' when none is given). */
    b += T(293, 44, f.head || 'All yaw left', 'am z14 k-muted');
    ['Torque', 'Slipstream', 'P-factor'].forEach((t, i) => { b += T(293, 76 + i * 30, t, 'am z15 w8 k-amber'); });
    b += R(8, 240, 344, 32, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 261, 'Low speed and high power: right rudder', 'am z14 w8');
    return { vb: [360, 280], body: b, alt: f.head
      ? 'The same climbing trainer from above. At low speed and high power, torque, slipstream and P-factor produce a strong left yaw, and right rudder holds it straight.'
      : 'The same climbing trainer from above. Torque, slipstream and P-factor all yaw its nose to the left, and right rudder holds it straight.' };
  }

  if (mode === 'four') {
    const rows = [
      ['Torque reaction', 'Rolls left', 'Also yaws left on the takeoff roll'],
      ['Corkscrew slipstream', 'Yaws left', 'Strongest at low speed, high power'],
      ['Gyroscopic action', 'Yaws left', 'As the tail comes up on the roll'],
      ['P-factor', 'Yaws left', 'At a high angle of attack']
    ];
    rows.forEach((r, i) => {
      const y = 6 + i * 60;
      b += card(6, y, 348, 54);
      b += Ci(26, y + 27, 12, 'k-amberlo s-amber', ' stroke-width="1.4"') + T(26, y + 32, String(i + 1), 'am z14 w8');
      b += T(46, y + 23, r[0], 'z15 w8') + T(346, y + 23, r[1], 'ae z14 w8 k-amber');
      b += T(46, y + 44, r[2], 'z14 k-muted');
    });
    return { vb: [360, 248], body: b, alt: 'The four elements of the left-turning tendency. Torque reaction rolls the airplane left and also yaws it left on the takeoff roll. The corkscrewing slipstream yaws it left, most at low speed and high power. Gyroscopic action yaws it left as the tail comes up on the takeoff roll. P-factor yaws it left at a high angle of attack.' };
  }

  if (mode === 'torque') {
    b += card(6, 6, 172, 214) + T(18, 30, 'In the air', 'z15 w8');
    b += back(92, 112, 132);
    b += roll(92, 112, 22, 160, 20, 'ink', 2);
    b += roll(92, 112, 60, 30, 150, 'amber', 3);
    b += T(92, 176, 'Propeller clockwise', 'am z14');
    b += T(92, 196, 'Airplane rolls left', 'am z14 w8 k-amber');
    b += card(182, 6, 172, 214, 'k-card s-amber') + T(194, 30, 'Takeoff roll', 'z15 w8');
    b += back(268, 96, 132);
    b += L(268, 104, 240, 132, 's-ink', 2.4) + L(268, 104, 296, 132, 's-ink', 2.4);
    b += Ci(240, 138, 8, 'k-amberlo s-amber', ' stroke-width="2.4"') + Ci(296, 138, 8, 'k-card s-ink', ' stroke-width="2"');
    b += L(190, 147, 346, 147, 's-muted', 1.6);
    b += arrow(240, 48, 240, 84, 'amber', 3, 10);
    b += T(268, 176, 'More weight left', 'am z14');
    b += T(268, 196, 'Left tire drags more', 'am z14 w8 k-amber');
    return { vb: [360, 226], body: b, alt: 'Two views from behind. In the air, the propeller turns clockwise and the airplane tries to roll the other way, to the left. On the takeoff roll, torque presses the left side down, so the left tire carries more weight and drags more.' };
  }

  if (mode === 'spiral') {
    const cx = 120;
    b += top(cx, 140, 100);
    b += L(cx, 172, cx, 192, 's-ink', 3.2, ' stroke-linecap="round"');
    const pts = [];
    for (let y = 92; y <= 174; y += 2) {
      const a = 20 - (y - 92) / 82 * 12;
      pts.push(`${f1(cx + a * Math.sin(2 * Math.PI * (y - 92) / 28))} ${y}`);
    }
    const last = pts[pts.length - 1].split(' ').map(Number), prev = pts[pts.length - 2].split(' ').map(Number);
    b += P('M' + pts.join(' L'), 'k-none s-amber', ' fill="none" stroke-width="2.6" stroke-linejoin="round"');
    b += head(last[0], last[1], Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180 / Math.PI, 'k-amber', 9);
    b += roll(cx, 140, 62, 90, 124, 'amber', 3);
    b += T(14, 70, 'Nose yaws left', 'z14 w8 k-amber halo');
    b += T(14, 216, 'The spiral strikes the fin', 'z14');
    const wave = (y, per) => {
      const p = [];
      for (let x = 228; x <= 350; x += 2) p.push(`${x} ${f1(y + 10 * Math.sin(2 * Math.PI * (x - 228) / per))}`);
      return P('M' + p.join(' L'), 'k-none s-amber', ' fill="none" stroke-width="2.2"');
    };
    b += T(228, 40, 'Slow, full power', 'z14') + wave(64, 14) + T(228, 98, 'Compact, strong', 'z14 w8 k-amber');
    b += T(228, 136, 'Faster', 'z14') + wave(160, 60) + T(228, 194, 'Stretched, weaker', 'z14 k-muted');
    return { vb: [360, 226], body: b, alt: 'A trainer seen from above. The slipstream spirals back around the fuselage and strikes the fin, which yaws the nose to the left. At low speed and full power the spiral is compact and pushes hard. As speed builds it stretches out and pushes less.' };
  }

  if (mode === 'gyro') {
    const cx = 130, cy = 132, r = 72;
    b += disc(cx, cy, r);
    b += roll(cx, cy, r + 14, 250, 170, 'ink', 2);
    b += T(cx, cy + 26, 'Clockwise', 'am z14 k-muted');
    b += P(`M${cx} ${cy - 46} A46 46 0 0 1 ${cx + 46} ${cy}`, 'k-none s-amber', ' fill="none" stroke-width="2" stroke-dasharray="4 4"');
    b += T(cx + 38, cy - 40, '90°', 'z14 w8 mono k-amber halo');
    b += Ci(cx, cy - r, 6, 'k-ink') + Ci(cx + r, cy, 7, 'k-amber');
    b += T(cx, 34, 'Tail comes up: a push on top', 'am z14 w8');
    b += T(214, 124, 'Takes effect', 'z14 w8 k-amber') + T(214, 142, '90° ahead', 'z14 w8 k-amber');
    b += T(206, 184, 'Tailwheel airplanes', 'z14 k-muted') + T(206, 202, 'show it most', 'z14 k-muted');
    b += R(8, 232, 344, 32, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 253, 'Result: the nose yaws left', 'am z14 w8');
    return { vb: [360, 272], body: b, alt: 'The propeller disc seen from behind, turning clockwise. As the tail comes up, it acts like a push on the top of the disc. Precession makes that push take effect 90 degrees ahead, on the right side of the disc, and the nose yaws to the left. Tailwheel airplanes show it most.' };
  }

  if (mode === 'pfactor') {
    const cx = 150, cy = 130, r = 66;
    b += T(10, 24, 'High angle of attack, seen from behind', 'z14 w8');
    b += disc(cx, cy, r);
    b += arrow(cx + 46, cy - 40, cx + 46, cy + 40, 'amber', 4.4, 13);
    b += arrow(cx - 46, cy + 40, cx - 46, cy - 40, 'ink', 2.4, 10);
    b += T(cx + 60, cy - 6, 'Descending', 'z14 w8 k-amber') + T(cx + 60, cy + 12, 'Bigger bite', 'z14 w8 k-amber');
    b += T(cx - 58, cy - 6, 'Rising', 'ae z14') + T(cx - 58, cy + 12, 'Smaller bite', 'ae z14');
    b += arrow(cx + 4, cy, cx + 22, cy, 'amber', 1.8, 7) + Ci(cx + 28, cy, 6, 'k-amber');
    b += T(cx, 222, 'Center of thrust moves right', 'am z14 w8 k-amber');
    b += R(8, 236, 344, 32, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 257, 'So the nose yaws left', 'am z14 w8');
    return { vb: [360, 276], body: b, alt: 'The propeller disc seen from behind at a high angle of attack. The descending blade on the right takes a bigger bite of air than the rising blade on the left, so the center of thrust moves to the right of the disc and the nose yaws left.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => top(x + 82, y + 64, 54) + roll(x + 82, y + 64, 44, 120, 60, 'green', 3),
      (x, y) => top(x + 82, y + 64, 54) + roll(x + 82, y + 64, 44, 78, 102, 'green', 2.4)
    ];
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 128 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-amber' : 'k-card s-line');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 36);
      lines[i].forEach((ln, k) => { b += T(x + 12, 142 + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/ma_air.js ---- */
{
/* FIG.ma_air: minimum safe altitudes and other flight rules (lesson minimum-altitudes-and-other-flight-rules). Modes:
   'ask' (a small town with a 300 ft tower below your path, the altitude a question mark), 'solved' (1,000 ft above the
   tower, the 2,000 ft radius each side, so 1,300 ft above the ground), 'congested' (the same rule drawn in general:
   1,000 ft above the highest obstacle within 2,000 ft), 'anywhere' (the engine quits and the airplane glides past the
   houses to a clear field), 'other' (two panels: 500 ft above the surface, and 500 ft from a boat over open water),
   'aero' (the six places and conditions where aerobatic flight is banned, then the 60 degree bank and 30 degree pitch
   past which every occupant wears a parachute), 'rules' (careless or reckless flying, dropping objects, formation
   flight). Optional text: f.chute (the parachute card's heading), f.formation (the formation line).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards). */
FIG.ma_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const houses = (xs, g) => xs.map(([x, w, h]) => R(x, g - h, w, h, 'k-card s-line', 1, ' stroke-width="1.2"')
    + P(`M${x - 2} ${g - h} L${x + w / 2} ${g - h - 7} L${x + w + 2} ${g - h} Z`, 'k-card s-line', ' stroke-width="1.2"')).join('');
  const tower = (x, g, h) => P(`M${x - 5} ${g} L${x} ${g - h} L${x + 5} ${g} M${x - 3.5} ${g - h * .35} L${x + 3.5} ${g - h * .35} M${x - 2} ${g - h * .7} L${x + 2} ${g - h * .7}`, 'k-none s-ink', ' stroke-width="1.6"')
    + Ci(x, g - h - 2, 2.6, 'k-red');
  const ground = g => R(0, g, 360, 6, 'k-ground') + L(0, g, 360, g, 's-ink', 1.6);

  /* the town scene: 1,000 ft = 70 px, so the 300 ft tower stands 21 px and the 2,000 ft radius is 140 px */
  if (mode === 'ask' || mode === 'solved' || mode === 'congested') {
    const g = 196, tx = 130, th = 21, ay = g - th - 70, ax = 180;
    b += ground(g);
    b += houses([[52, 16, 12], [74, 12, 16], [150, 14, 10], [196, 18, 14], [222, 12, 18], [250, 16, 12], [280, 14, 10]], g);
    b += tower(tx, g, th);
    if (mode === 'ask') {
      b += sprite('c172s-side', 250, 86, 96);
      b += L(250, 104, 250, g, 's-muted', 1.4, ' stroke-dasharray="5 4"');
      b += T(266, 156, '?', 'z40 w8 k-amber');
      b += T(tx, g - th - 12, 'Tower 300 ft', 'am z14 w8');
      b += T(180, 24, 'How low may you cross the town?', 'am z15 w8');
      return { vb: [360, 216], body: b, alt: 'An airplane crosses a small town of houses. A radio tower 300 feet tall stands right below its path. A question mark asks how low the airplane may fly.' };
    }
    const top = mode === 'solved' ? 'Tower 300 ft' : 'Highest obstacle';
    b += sprite('c172s-side', ax, ay, 84);
    b += L(40, 58, 40, g, 's-muted', 1.2, ' stroke-dasharray="4 4"') + L(320, 58, 320, g, 's-muted', 1.2, ' stroke-dasharray="4 4"');
    b += dim(40, 52, ax, 52, 'acc', 1.6) + dim(ax, 52, 320, 52, 'acc', 1.6);
    b += T(110, 44, '2,000 ft', 'am z14 w8 k-acc') + T(250, 44, '2,000 ft', 'am z14 w8 k-acc');
    b += L(tx, ay, ax - 40, ay, 's-green', 1.2, ' stroke-dasharray="3 3"');
    b += dim(tx, g - th - 6, tx, ay, 'green', 1.8);
    b += T(tx - 10, ay + 40, '1,000 ft', 'ae z14 w8 k-green');
    b += T(tx + 8, g - th - 8, top, 'z14 w7');
    if (mode === 'solved') {
      b += T(180, 224, 'At least 1,300 ft above the ground', 'am z15 w8 k-green');
      return { vb: [360, 236], body: b, alt: 'The airplane flies 1,000 feet above the 300 foot tower. The 2,000 foot radius reaches out on each side of the airplane, and the tower is inside it. So the airplane flies at least 1,300 feet above the ground.' };
    }
    b += T(180, 224, '1,000 ft above the highest obstacle', 'am z14 w8');
    return { vb: [360, 236], body: b, alt: 'Over a congested area, the airplane flies 1,000 feet above the highest obstacle. The obstacle counts if it stands within a horizontal radius of 2,000 feet on any side of the airplane.' };
  }

  if (mode === 'anywhere') {
    const g = 186;
    b += ground(g);
    b += houses([[96, 16, 12], [120, 12, 16], [142, 16, 10], [166, 14, 14], [190, 12, 10]], g);
    b += R(250, g - 4, 92, 4, 'k-greenlo s-green', 1, ' stroke-width="1.4"');
    b += sprite('c172s-side', 64, 52, 80);
    b += T(64, 26, 'Engine quits', 'am z14 w8 k-amber');
    b += P('M98 64 Q200 80 292 178', 'k-none s-green', ' stroke-width="2.2" stroke-dasharray="6 5"') + head(292, 178, 58, 'k-green', 10);
    b += T(296, 150, 'A field clear', 'am z14 w8 k-green') + T(296, 166, 'of people', 'am z14 w8 k-green');
    b += T(180, 212, 'Always high enough to glide clear', 'am z15 w8');
    return { vb: [360, 224], body: b, alt: 'The engine quits. The airplane glides past a row of houses to an open field clear of people. Always fly high enough to glide clear.' };
  }

  if (mode === 'other') {
    const g = 176;
    b += card(4, 8, 172, 196) + card(184, 8, 172, 196);
    b += T(90, 30, 'Other areas', 'am z15 w8') + T(90, 48, '500 ft above ground', 'am z14');
    b += R(12, g, 156, 6, 'k-ground') + L(12, g, 168, g, 's-ink', 1.6);
    b += P(`M30 ${g} l6 -10 l6 10 M120 ${g} l6 -12 l6 12`, 'k-none s-green', ' stroke-width="1.6"');
    b += sprite('c172s-side', 104, 96, 70);
    b += dim(52, g - 4, 52, 104, 'green', 1.8) + T(60, 146, '500 ft', 'z14 w8 k-green');
    b += T(270, 30, 'Sparse or water', 'am z15 w8') + T(270, 48, 'Stay 500 ft away', 'am z14');
    b += R(192, g - 4, 156, 10, 'k-water');
    b += P(`M282 ${g - 4} l4 -8 l20 0 l4 8 Z M294 ${g - 12} l0 -14 l8 14`, 'k-card s-line', ' stroke-width="1.4"');
    b += P(`M252 ${g - 4} A44 44 0 0 1 340 ${g - 4}`, 'k-none s-amber', ' stroke-width="1.8" stroke-dasharray="5 4"');
    b += L(296, g - 10, 265, g - 35, 's-amber', 1.6) + T(250, g - 46, '500 ft', 'am z14 w8 k-amber');
    b += sprite('c172s-side', 230, 96, 60);
    return { vb: [360, 212], body: b, alt: 'Two panels. Over other areas, the airplane flies at least 500 feet above the surface. Over open water or sparse areas, it may fly lower but stays at least 500 feet from a boat, or any person, vessel, vehicle or structure.' };
  }

  if (mode === 'aero') {
    const items = ['Over a congested area of a city or town', 'Over an open air assembly of persons', 'In a Class B, C, D or E surface area',
      'Within 4 NM of a Federal airway', 'Below 1,500 feet above the surface', 'In flight visibility under 3 SM'];
    b += T(180, 22, 'No aerobatic flight', 'am z15 w8 k-amber');
    items.forEach((t, i) => {
      const y = 32 + i * 30;
      b += card(8, y, 344, 26);
      b += R(8, y, 6, 26, 'k-amber', 3);
      b += T(24, y + 18, t, 'z14');
    });
    const y = 220;
    b += card(8, y, 344, 116, 'k-greenlo s-green');
    b += T(180, y + 22, f.chute || 'Every occupant wears a parachute past', 'am z14 w8 k-green');
    /* bank: a horizon and the wings banked 60 degrees */
    const bx = 96, by = y + 62;
    b += L(bx - 40, by, bx + 40, by, 's-muted', 1.4, ' stroke-dasharray="4 3"');
    b += L(bx - 26 * Math.cos(Math.PI / 3), by + 26 * Math.sin(Math.PI / 3), bx + 26 * Math.cos(Math.PI / 3), by - 26 * Math.sin(Math.PI / 3), 's-ink', 3, ' stroke-linecap="round"');
    b += Ci(bx, by, 5, 'k-card s-ink', ' stroke-width="1.6"');
    b += T(bx, y + 104, '60° of bank', 'am z14 w8');
    /* pitch: the side view pitched 30 degrees nose up */
    const px = 262, py = y + 62;
    b += L(px - 56, py, px + 56, py, 's-muted', 1.4, ' stroke-dasharray="4 3"');
    b += sprite('c172s-side', px, py, 84, -30);
    b += T(px, y + 104, '30° nose up or down', 'am z14 w8');
    return { vb: [360, 344], body: b, alt: 'No aerobatic flight over a congested area of a city or town, over an open air assembly of persons, in a Class B, C, D or E surface area, within 4 NM of the center line of a Federal airway, below 1,500 feet above the surface, or in flight visibility under 3 statute miles. With a passenger aboard, every occupant wears a parachute past 60 degrees of bank or 30 degrees nose up or down.' };
  }

  if (mode === 'rules') {
    const items = [['Careless or reckless', 'Never endanger others’ life or property'], ['Dropping objects', 'Only with reasonable precautions taken'],
      ['Formation flight', f.formation || 'Arranged first, no paid passengers']];
    items.forEach(([h, t], i) => {
      const y = 8 + i * 62;
      b += card(8, y, 344, 54);
      b += R(8, y, 6, 54, 'k-acc', 3);
      b += T(24, y + 22, h, 'z15 w8 k-acc') + T(24, y + 42, t, 'z14');
    });
    return { vb: [360, 196], body: b, alt: 'Three rules. Careless or reckless: never endanger the life or property of another. Dropping objects: only with reasonable precautions taken. Formation flight: arranged with each pilot in command first, and never with passengers carried for hire.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['green', 'amber'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'Sparse areas: distance, not height', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Over sparse areas the rule is a distance, not a height.' };
};
}
/* ---- content/school/_fig/mb_med.js ---- */
{
/* FIG.mb_med: medical certificates and BasicMed (lesson medical-certificates-and-basicmed). Modes:
   'ask' (a pilot aged 45 passed a third-class exam on June 10, 2024, and wants to fly on June 25, 2026, with a question
   mark), 'solved' (the months counted after June 2024, the medical good to the end of June 30, 2026), 'classes' (the
   three classes and the privileges that need each), 'expiry' (60 and 24 months for private flying, by age at the exam),
   'ground' (a condition or a medication grounds you, even with a valid medical), 'bmreq' (the four BasicMed
   requirements), 'bmlim' (the BasicMed aircraft and flight limits). The trap passes the lesson's trap object, which has
   rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.mb_med = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const rows2 = (items, y0, rh, colOf) => {
    let s = '';
    items.forEach(([h, t], i) => {
      const y = y0 + i * rh, col = colOf ? colOf(i) : 'acc';
      s += card(8, y, 344, rh - 8);
      s += R(8, y, 6, rh - 8, `k-${col}`, 3);
      s += T(24, y + 20, h, `z15 w8 k-${col}`) + T(24, y + 40, t, 'z14');
    });
    return s;
  };
  /* A strip of 25 month ticks, June 2024 to June 2026, with the exam month and the last month marked. */
  const strip = (y, solved) => {
    let s = '';
    const x0 = 20, x1 = 340, n = 24, dx = (x1 - x0) / n;
    s += L(x0, y, x1, y, 's-line', 2);
    for (let i = 0; i <= n; i++) s += L(x0 + i * dx, y - (i % 12 ? 4 : 8), x0 + i * dx, y + (i % 12 ? 4 : 8), 's-muted', 1.2);
    s += T(x0 - 4, y + 26, 'Jun 2024', 'z14 w8') + T(x0 + 12 * dx, y + 26, 'Jun 2025', 'am z14 k-muted') + T(x1 + 4, y + 26, 'Jun 2026', 'ae z14 w8');
    if (solved) {
      s += R(x0, y - 16, x1 - x0, 8, 'k-greenlo s-green', 3, ' stroke-width="1.2"');
      s += T(x0, y - 24, 'Exam', 'z14 k-muted');
      s += T(x1 - 4, y - 24, '24th month after', 'ae z14 w8 k-green');
    }
    return s;
  };

  if (mode === 'ask') {
    b += card(6, 8, 160, 112);
    b += T(86, 32, 'Third-class exam', 'am z15 w8') + T(86, 60, 'June 10, 2024', 'am z14') + T(86, 84, 'Age 45 that day', 'am z14');
    b += arrow(170, 64, 190, 64, 'muted', 1.8, 7);
    b += card(194, 8, 160, 112);
    b += T(274, 32, 'You want to fly', 'am z15 w8') + T(274, 60, 'June 25, 2026', 'am z14') + T(274, 100, '?', 'am z30 w8 k-amber');
    b += T(180, 150, 'Private pilot, no BasicMed', 'am z14 k-muted');
    b += T(180, 176, 'Is the medical still valid?', 'am z15 w8');
    return { vb: [360, 188], body: b, alt: 'A third-class medical exam on June 10, 2024, at age 45. You want to fly as a private pilot on June 25, 2026, without BasicMed. A question mark asks whether the medical is still valid.' };
  }

  if (mode === 'solved') {
    b += strip(64, true);
    b += card(8, 112, 344, 66, 'k-greenlo s-green');
    b += T(180, 138, 'Valid to the end of June 30, 2026', 'am z15 w8 k-green');
    b += T(180, 162, 'So June 25, 2026 is still inside it', 'am z14');
    return { vb: [360, 188], body: b, alt: 'A strip of months from June 2024 to June 2026. The exam was in June 2024 at age 45, so the medical runs to the 24th month after it. It is valid to the end of June 30, 2026, so June 25, 2026 is still inside it.' };
  }

  if (mode === 'classes') {
    b += rows2([['First class', 'Airline transport pilot in command'], ['Second class', 'Commercial pilot privileges'],
      ['Third class', 'Private, recreational and student pilots']], 8, 56, i => (i === 2 ? 'green' : 'acc'));
    b += T(180, 192, 'A higher class covers the lower ones', 'am z14 k-muted');
    return { vb: [360, 204], body: b, alt: 'Three classes of medical certificate. First class for an airline transport pilot in command. Second class for commercial pilot privileges. Third class for private, recreational and student pilots. A higher class covers the lower ones.' };
  }

  if (mode === 'expiry') {
    const x0 = 14, W = 330, k = W / 60;
    b += T(180, 22, 'For private pilot privileges', 'am z15 w8');
    b += R(x0, 40, 60 * k, 30, 'k-greenlo s-green', 5, ' stroke-width="1.4"');
    b += T(x0 + 10, 60, 'Under 40 at the exam: 60 months', 'z14 w8 k-green');
    b += R(x0, 86, 24 * k, 30, 'k-none s-amber', 5, ' stroke-width="1.6"');
    b += T(x0 + 24 * k + 10, 106, '40 or older: 24 months', 'z14 w8 k-amber');
    b += L(x0, 130, x0 + W, 130, 's-muted', 1.2);
    [0, 12, 24, 36, 48, 60].forEach(m => { b += L(x0 + m * k, 126, x0 + m * k, 134, 's-muted', 1.2) + T(x0 + m * k, 150, String(m), 'am z14 k-muted mono'); });
    b += T(180, 176, 'Months after the month of the exam', 'am z14 k-muted');
    return { vb: [360, 188], body: b, alt: 'Two bars for private pilot privileges. Under 40 at the exam, the medical lasts 60 months. At 40 or older, it lasts 24 months. Both count the months after the month of the exam.' };
  }

  if (mode === 'ground') {
    b += card(8, 8, 166, 64);
    b += T(91, 34, 'A medical condition', 'am z14 w8') + T(91, 54, 'you know about', 'am z14');
    b += card(186, 8, 166, 64);
    b += T(269, 34, 'A medication', 'am z14 w8') + T(269, 54, 'or a treatment', 'am z14');
    b += arrow(91, 76, 160, 104, 'muted', 1.8, 7) + arrow(269, 76, 200, 104, 'muted', 1.8, 7);
    b += card(8, 108, 344, 56, 'k-none s-amber');
    b += T(180, 132, 'Cannot meet the medical standards?', 'am z15 w8 k-amber') + T(180, 152, 'Then you do not act as pilot in command', 'am z14');
    b += T(180, 188, 'Even with a valid medical certificate', 'am z14 k-muted');
    return { vb: [360, 200], body: b, alt: 'A medical condition you know about, or a medication or treatment, leads to one box. If it leaves you unable to meet the medical standards, you do not act as pilot in command, even with a valid medical certificate.' };
  }

  if (mode === 'bmreq') {
    b += rows2([['U.S. driver’s license', 'Follow its medical restrictions'], ['A medical after July 14, 2006', 'Last one not suspended or revoked'],
      ['Medical education course', 'Within the last 24 calendar months'], ['Physician exam with the checklist', 'Within the last 48 calendar months']], 8, 54);
    b += T(180, 238, 'Course certificate and checklist in your logbook', 'am z14 k-muted');
    return { vb: [360, 250], body: b, alt: 'Four BasicMed requirements. A U.S. driver’s license, with its medical restrictions followed. A medical certificate held after July 14, 2006, the last one not suspended or revoked. The medical education course within the last 24 calendar months. A physician exam with the checklist within the last 48 calendar months. The course certificate and the checklist go in your logbook.' };
  }

  if (mode === 'bmlim') {
    const items = [['6', 'passengers at most'], ['12,500 lb', 'maximum takeoff weight'], ['18,000 ft', 'MSL, highest altitude'], ['250 kt', 'indicated, top speed']];
    items.forEach(([n, t], i) => {
      const x = 8 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 78;
      b += card(x, y, 166, 70);
      b += T(x + 83, y + 34, n, 'am z22 w8 k-acc mono') + T(x + 83, y + 56, t, 'am z14');
    });
    b += T(180, 184, 'Aircraft authorized for 7 occupants or fewer', 'am z14 k-muted');
    b += T(180, 204, 'Abroad only if that country allows it', 'am z14 k-muted');
    return { vb: [360, 216], body: b, alt: 'Four BasicMed limits. At most 6 passengers. A maximum takeoff weight of 12,500 pounds. No higher than 18,000 feet MSL. No faster than 250 knots indicated. The aircraft is authorized for 7 occupants or fewer, and a flight abroad needs that country’s permission.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['green', 'amber'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'Your age on the exam date decides', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Your age on the exam date decides.' };
};
}
/* ---- content/school/_fig/mc_cmp.js ---- */
{
/* FIG.mc_cmp: the magnetic compass and its errors (lesson magnetic-compass), built up one part at a time. Colours:
   amber the lubber line, the question and the error to watch, green the right reading or the right roll-out, violet
   magnetic north and variation, sblue the compass fluid, red the magnets, the rest ink. Modes: 'ask' (heading north,
   about to roll right: what does the card show first?), 'solved' (the card swings toward 33, a turn the wrong way, IFH
   7-22), 'parts' (PHAK Figure 8-32 in parts: the card read at the lubber line, the float in fluid, the two magnets, the
   pivot that tilts to about 18 degrees of bank), 'variation' (true north against magnetic north, and the pack's three
   places: Los Angeles 14 degrees east, the agonic line near Chicago, Washington, D.C. 10 degrees west), 'deviation'
   (PHAK's worked sequence: true course 180, variation 10 west, magnetic course 190, deviation -2 from the card,
   compass course 188), 'turns' (IFH 7-22's roll-out points at 30 degrees latitude: 037 and 323 for north, 203 and 157
   for south), 'accel' (ANDS on an east or west heading, and no error on north or south), and with no mode, when the
   trap passes its rows, 'trap' (heading north, the 3 sits left of the lubber line and 33 right of it). The card strip
   shows what the pilot sees through the window: higher numbers sit to the left. */
FIG.mc_cmp = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const NAME = { 0: 'N', 30: '3', 60: '6', 90: 'E', 120: '12', 150: '15', 180: 'S', 210: '21', 240: '24', 270: 'W', 300: '30', 330: '33' };
  /* The compass window: the card's back face seen by the pilot, heading H under the lubber line. */
  const win = (cx, y, H, w) => {
    const half = w / 2, k = 3.2;
    let s = R(cx - half, y, w, 56, 'k-card s-ink', 10, ' stroke-width="1.8"');
    for (let h = Math.ceil(H - 40); h <= Math.floor(H + 40); h++) {
      if (h % 5) continue;
      const x = cx - (h - H) * k;
      if (x < cx - half + 8 || x > cx + half - 8) continue;
      const hh = ((h % 360) + 360) % 360;
      s += L(x, y + 4, x, y + (hh % 10 ? 11 : 17), 's-ink', 1.4);
      if (NAME[hh] !== undefined) s += T(x, y + 40, NAME[hh], 'am z18 w8');
    }
    return s + L(cx, y - 6, cx, y + 62, 's-amber', 2.8, ' stroke-linecap="round"');
  };

  if (mode === 'ask' || mode === 'solved') {
    const ask = mode === 'ask';
    b += T(180, 22, ask ? 'Heading north, rolling right' : 'Rolling right from north', 'am z15 w8');
    b += win(180, 36, ask ? 0 : 345, 280);
    b += arrow(190, 116, 290, 116, 'ink', 2.4, 9) + T(180, 121, 'Turn', 'ae z14 w7 k-muted');
    if (ask) {
      b += R(8, 138, 344, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 163, 'What does the card show first?', 'am z15 w8');
      return { vb: [360, 188], body: b, alt: 'A magnetic compass window with N under the lubber line, the 3 to its left and 33 to its right. The airplane is heading north in the Northern Hemisphere and starts a turn to the right, toward east. The question asks what the card shows first.' };
    }
    b += T(180, 144, 'The card swings toward 33', 'am z14 w8 k-amber');
    b += R(8, 156, 344, 40, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 181, 'It lags, or shows a turn the wrong way', 'am z15 w8');
    return { vb: [360, 206], body: b, alt: 'The same compass window after the turn to the right begins. The card has swung the wrong way, so 33 is coming under the lubber line instead of the 3. Starting a turn from north, the compass lags or shows a turn in the opposite direction.' };
  }

  if (mode === 'parts') {
    b += R(30, 10, 300, 150, 'k-card s-ink', 20, ' stroke-width="2"');
    b += R(46, 24, 268, 122, 'k-sblo s-sblue', 14, ' stroke-width="1.4"');
    b += win(180, 34, 0, 220);
    b += R(134, 98, 92, 14, 'k-mutedlo s-muted', 5, ' stroke-width="1.4"');
    b += R(108, 118, 56, 8, 'k-red', 3) + R(196, 118, 56, 8, 'k-red', 3);
    b += P('M172 112 L180 132 L188 112 Z', 'k-ink') + P('M168 140 Q180 128 192 140', 'k-none s-ink', ' stroke-width="2"');
    const leg = [['k-card s-amber', 'Card: read it at the lubber line'], ['k-sblo s-sblue', 'Fluid: damps the swing of the card'], ['k-red s-red', 'Magnets: line up with the field'], ['k-mutedlo s-ink', 'Pivot: tilts to about 18° of bank']];
    leg.forEach(([cls, t], i) => { const y = 190 + i * 24; b += R(14, y - 11, 20, 12, cls, 3, ' stroke-width="1.4"') + T(42, y, t, 'z14'); });
    return { vb: [360, 276], body: b, alt: 'A magnetic compass in parts. A card with the headings is read through a window at the vertical lubber line. Under it a float carries two small magnets, and the float rides on a pivot in a cup. The bowl is full of compass fluid, which damps the swing of the card. The pivot lets the card tilt up to about 18 degrees of bank.' };
  }

  if (mode === 'variation') {
    b += arrow(180, 140, 180, 22, 'ink', 2.6, 10) + T(186, 30, 'True north', 'z14 w8');
    b += arrow(180, 140, 140, 28, 'violet', 2.6, 10) + T(134, 30, 'Magnetic north', 'ae z14 w8 k-violet');
    b += P('M167 104 A38 38 0 0 1 180 102', 'k-none s-violet', ' stroke-width="2"') + T(150, 92, 'Variation', 'ae z14 w7 k-violet');
    const box = [['Los Angeles', '14° E', 'k-card s-ink'], ['Near Chicago', '0°, agonic', 'k-greenlo s-green'], ['Washington', '10° W', 'k-card s-ink']];
    box.forEach(([a, c, cls], i) => {
      const x = 4 + i * 118;
      b += R(x, 156, 116, 52, cls, 8, ' stroke-width="1.4"') + T(x + 58, 177, a, 'am z14 w8') + T(x + 58, 198, c, 'am z14');
    });
    b += T(180, 234, 'True course 180: fly 166 near Los Angeles', 'am z14 w7');
    b += T(180, 256, 'True course 180: fly 190 near Washington', 'am z14 w7');
    return { vb: [360, 268], body: b, alt: 'Two arrows from one point. One points to true north, the other to magnetic north, and the angle between them is variation. Near Los Angeles the variation is 14 degrees east. Along the agonic line near Chicago it is zero. Near Washington, D.C., it is 10 degrees west. For a true course of 180, fly a magnetic course of 166 near Los Angeles and 190 near Washington.' };
  }

  if (mode === 'deviation') {
    const rows = [['TC 180', 'true course', 0], ['MC 190', 'magnetic course', 0], ['CC 188', 'compass course', 1]];
    const steps = ['Add 10 degrees west variation', 'Deviation card: -2 degrees'];
    rows.forEach(([t, s, g], i) => {
      const y = 8 + 76 * i;
      b += R(20, y, 260, 40, g ? 'k-greenlo s-green' : 'k-card s-ink', 10, ' stroke-width="1.6"') + T(36, y + 27, t, `z18 w8${g ? ' k-green' : ''}`) + T(268, y + 26, s, 'ae z14 k-muted');
      if (i < steps.length) b += arrow(44, y + 44, 44, y + 72, i ? 'amber' : 'violet', 2, 8) + T(58, y + 63, steps[i], `z14 w7 ${i ? 'k-amber' : 'k-violet'}`);
    });
    b += T(20, 264, 'Radios and pitot heat can bend it too', 'z14 k-muted');
    return { vb: [360, 278], body: b, alt: 'From the chart to the compass. True course 180. Add 10 degrees of west variation: magnetic course 190. Apply the deviation from the compass correction card, minus 2 degrees: compass course 188. Radios, wiring and pitot heat can add their own magnetic fields.' };
  }

  if (mode === 'turns') {
    const cx = 180, cy = 132, r = 74, rad = d => d * Math.PI / 180;
    const pt = (rr, d) => [cx + rr * Math.sin(rad(d)), cy - rr * Math.cos(rad(d))];
    b += Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="2"');
    for (let d = 0; d < 360; d += 30) { const [a, c] = pt(r, d), [e, h] = pt(r - 8, d); b += L(a, c, e, h, 's-ink', 1.6); }
    [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, d]) => { const [x, y] = pt(r - 22, d); b += T(x, y + 6, t, 'am z18 w8'); });
    [[37, '037'], [323, '323'], [203, '203'], [157, '157']].forEach(([d, t]) => {
      const [x, y] = pt(r, d), [lx, ly] = pt(r + 20, d);
      b += Ci(x, y, 6, 'k-green');
      b += T(lx, ly + 5, t, `${d > 180 ? 'ae' : ''} z14 w8 k-green mono`);
    });
    b += T(180, 22, 'To north: roll out before it', 'am z14 w8');
    b += T(180, 250, 'To south: let the card pass it', 'am z14 w8');
    b += T(180, 272, 'Roll-out points at 30 degrees latitude', 'am z14 k-muted');
    return { vb: [360, 284], body: b, alt: 'A compass rose. At 30 degrees latitude, turning to north, start the roll-out before north: at 037 coming from the east, at 323 from the west. Turning to south, let the card pass south first: roll out at 203 coming from the east, at 157 from the west.' };
  }

  if (mode === 'accel') {
    const row = (y, t, up) => {
      let s = sprite('c172s-top', 60, y, 56, 90) + arrow(96, y, 140, y, 'ink', 2.4, 9);
      s += T(118, y - 14, t, 'am z14 w7 k-muted');
      s += Ci(220, y, 24, 'k-card s-ink', ' stroke-width="1.8"') + T(220, y + 6, 'E', 'am z15 w8');
      s += up ? arrow(246, y, 270, y - 18, 'amber', 2.4, 8) + T(276, y - 16, 'North', 'z14 w8 k-amber') : arrow(246, y, 270, y + 18, 'sblue', 2.4, 8) + T(276, y + 24, 'South', 'z14 w8 k-sblue');
      return s;
    };
    b += row(64, 'Speed up', 1) + row(150, 'Slow down', 0);
    b += R(8, 200, 344, 40, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 225, 'On north or south: no speed error', 'am z15 w8');
    return { vb: [360, 250], body: b, alt: 'An airplane heading east. When it speeds up, the compass shows a turn toward north. When it slows down, the compass shows a turn toward south. On a north or south heading, changing speed gives no error.' };
  }

  if (mode === 'trap') {
    b += T(180, 22, 'Heading north, you want 030', 'am z15 w8');
    b += win(180, 36, 0, 280);
    b += T(100, 116, 'The 3 sits on the left', 'am z14 w8 k-amber');
    b += arrow(200, 136, 300, 136, 'green', 2.6, 10) + T(196, 141, 'Turn right', 'ae z14 w8 k-green');
    return { vb: [360, 154], body: b, alt: 'A compass window with N under the lubber line. The 3, which stands for 030, sits to the left, and 33 sits to the right. To fly 030 you still turn right, toward east.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/mf_sys.js ---- */
{
/* FIG.mf_sys: system malfunctions, fire and open doors (lesson system-malfunctions-fire-and-doors).
   Modes: 'ask' (a cabin door pops open just after lift-off, and a question), 'solved' (the same, answered: climb to
   pattern altitude, fly a normal pattern and land, rather than a steep turn low down), 'fire' (the engine fire's first
   actions: mixture to idle cut off, fuel selector OFF, ignition left ON, no restart), 'cabin' (an electrical or cabin
   fire: the smell, the breakers, master and alternator off, the extinguisher before the vents, land), 'flaps' (no
   flaps needs up to half again the runway, and a split flap rolls toward the wing with less flap), 'pitch' (a broken
   elevator cable or linkage: the trim tab still moves the elevator, and a gear leg that will not come down), 'door'
   (what to do and not do when a door opens; f.slips words the slip row as what a slip does, not as an instruction). The trap passes the lesson's trap object, which has rows: with no mode
   it draws 'trap' (two cards, one per row). */
FIG.mf_sys = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const g = 176;
  const list = (rows, bar) => rows.forEach(([k, v], i) => {
    const y = 6 + i * 40;
    b += card(8, y, 344, 35);
    b += R(8, y, 8, 35, bar ? bar(i) : 'k-acc', 3);
    b += T(26, y + 15, k, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
  });

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += L(6, g, 354, g, 's-line', 2);
    b += R(6, g - 4, 150, 6, 'k-ground', 2);
    b += T(80, g + 22, 'Runway', 'am z14');
    if (!ok) {
      b += P(`M70 ${g - 6} L150 120`, 'k-none s-line', ' stroke-width="1.6" stroke-dasharray="5 5"');
      b += sprite('c172s-side', 170, 108, 76, -8);
      b += L(166, 102, 180, 86, 's-amber', 3);
      b += T(250, 66, 'Bang: the door', 'am z14 w8 k-amber') + T(250, 84, 'pops open', 'am z14 w8 k-amber');
      b += T(250, 138, 'Just after lift-off', 'am z14');
      return { vb: [360, 214], body: b, alt: 'A small airplane has just lifted off the runway. With a loud bang, a cabin door pops open.' };
    }
    b += P(`M70 ${g - 6} L170 104 L300 40`, 'k-none s-green', ' stroke-width="2.4"');
    b += Ci(300, 40, 5, 'k-green');
    b += T(296, 24, 'Pattern altitude', 'ae z14 w8 k-green');
    b += P(`M70 ${g - 6} L120 140 C140 124 170 132 160 ${g - 8}`, 'k-none s-amber', ' stroke-width="2" stroke-dasharray="6 4"');
    b += T(180, 152, 'Rushed back:', 'z14 w8 k-amber') + T(180, 170, 'a steep turn down low', 'z14 k-amber');
    b += T(200, 114, 'Climb, fly a normal', 'z14 k-green') + T(200, 132, 'pattern and land', 'z14 k-green');
    return { vb: [360, 214], body: b, alt: 'The same departure. The green path climbs on to normal traffic pattern altitude for a normal pattern and landing. A dashed amber path rushes back with a steep turn close to the ground.' };
  }

  if (mode === 'fire') {
    list([['1. Mixture to idle cut off', 'This shuts off the fuel to the engine'], ['2. Fuel selector OFF', 'The fire may then die for lack of fuel'],
      ['3. Leave the ignition ON', 'It burns the fuel left in the lines'], ['4. Never restart the engine', 'Plan the forced landing instead']],
      i => (i === 3 ? 'k-amber' : 'k-green'));
    b += T(180, 184, 'Black smoke: oil. Orange flames: fuel.', 'am z14 w8');
    return { vb: [360, 196], body: b, alt: 'An engine fire, four first actions. One, mixture to idle cut off, which shuts off the fuel to the engine. Two, fuel selector OFF, so the fire may die for lack of fuel. Three, leave the ignition ON to burn the fuel left in the lines. Four, never restart the engine, and plan the forced landing instead. Thick black smoke points to an oil fire, and bright orange flames to a fuel fire.' };
  }

  if (mode === 'cabin') {
    list([['Smell of burning insulation', 'Usually the first sign of the fire'], ['Check the circuit breakers', 'Then instruments, avionics and lights'],
      ['Master and alternator OFF', 'If you cannot find the circuit'], ['Extinguisher, then the vents', 'Close them if the smoke gets worse'],
      ['Land as soon as possible', 'Burning materials may keep burning']], i => (i === 4 ? 'k-amber' : 'k-acc'));
    return { vb: [360, 208], body: b, alt: 'An electrical or cabin fire, five steps. The usual first sign is the smell of burning insulation. Check the circuit breakers, then the instruments, avionics and lights. If you cannot find the faulty circuit, turn the master and alternator off. Use the extinguisher before you open the vents, and close them if the smoke gets worse. Land as soon as possible, because burning materials may keep burning.' };
  }

  if (mode === 'flaps') {
    b += T(8, 18, 'No flaps: more runway', 'z14 w8');
    b += R(8, 28, 140, 14, 'k-green', 3) + T(156, 40, 'Normal', 'z14');
    b += R(8, 50, 210, 14, 'k-amber', 3) + T(226, 62, 'Up to 50% more', 'z14 w8 k-amber');
    b += L(8, 82, 352, 82, 's-line', 1);
    b += T(8, 106, 'Split flap', 'z14 w8');
    b += sprite('c172s-top', 100, 158, 80, 0);
    b += T(44, 214, 'Flap down', 'am z14 k-amber') + T(156, 214, 'Flap up', 'am z14 k-muted');
    b += T(190, 120, 'Rolls toward the', 'z14 w8') + T(190, 138, 'wing with less flap', 'z14');
    b += T(190, 162, 'Opposite aileron', 'z14') + T(190, 180, 'and opposite rudder', 'z14');
    b += T(190, 198, 'A faster approach', 'z14') + T(190, 216, 'with no big flare', 'z14');
    return { vb: [360, 224], body: b, alt: 'Two flap failures. With no flaps, the landing can need up to 50 percent more runway than normal. With a split flap, one flap is down and the other up, and the airplane rolls toward the wing with less flap. You hold it with opposite aileron and rudder, fly the approach faster than normal and avoid a hard flare.' };
  }

  if (mode === 'pitch') {
    b += card(8, 6, 344, 88);
    b += T(22, 28, 'Elevator cable or linkage fails', 'z14 w8');
    b += L(30, 66, 120, 66, 's-line', 3);
    b += R(120, 60, 60, 12, 'k-muted', 3);
    b += R(180, 62, 20, 8, 'k-green', 2);
    b += T(204, 60, 'The trim tab still', 'z14 k-green') + T(204, 78, 'moves the elevator', 'z14 k-green');
    b += card(8, 104, 344, 100);
    b += T(22, 126, 'A gear leg will not come down', 'z14 w8');
    b += T(22, 150, 'Pick an airport with crash and rescue', 'z14');
    b += T(22, 170, 'Burn off fuel to land slower', 'z14');
    b += T(22, 190, 'All gear up may be the safest choice', 'z14 k-amber');
    return { vb: [360, 212], body: b, alt: 'Two failures. When an elevator cable or linkage fails, the trim tab can still move the elevator within limits. When a landing gear leg will not come down, pick an airport with crash and rescue services, burn off fuel to land slower, and know that landing with all the gear up may be the safest choice.' };
  }

  if (mode === 'door') {
    list([['Fly the airplane', 'The door seldom affects its flight'], ['Leave the door alone', 'Keep your seat belt and harness on'],
      ['Do not rush back', 'Climb to pattern altitude, then land'],
      f.slips ? ['Slips move the door', 'Toward opens it wider, away may close it'] : ['Slip away from the door', 'A slip toward it can open it wider'],
      ['Run the landing checklist', 'Close the door once on the ground']], i => (i < 2 ? 'k-green' : 'k-acc'));
    const slip = f.slips ? 'A slip toward the door can open it wider, while a slip away may push it closed.'
      : 'A slip away from the door may push it closed, while a slip toward it can open it wider.';
    return { vb: [360, 208], body: b, alt: 'When a door opens in flight. Fly the airplane, because the open door seldom affects how it flies. Leave the door alone, and keep your seat belt and harness on. Do not rush back: climb to pattern altitude and land normally. ' + slip + ' Run the landing checklist, and close the door once you are on the ground.' };
  }

  // trap: two cards from the lesson's rows
  const rows = f.rows || [['', ''], ['', '']];
  rows.slice(0, 2).forEach(([k, v], i) => {
    const y = 6 + i * 96;
    b += card(8, y, 344, 88, i ? 'k-card s-green' : 'k-card s-amber');
    b += T(22, y + 24, k, `z14 w8 ${i ? 'k-green' : 'k-amber'}`);
    wrapT(v, 316, 14).slice(0, 3).forEach((ln, j) => { b += T(22, y + 46 + j * 18, ln, 'z14'); });
  });
  return { vb: [360, 198], body: b, alt: rows.map(([k, v]) => `${k}: ${v}`).join('. ') };
};
}
/* ---- content/school/_fig/ms_air.js ---- */
{
/* FIG.ms_air: airport markings and signs (lesson airport-markings-and-signs). The pavement, the markings and the signs
   keep their real colours in both themes (inline fills): white runway markings, yellow taxiway and holding markings, red
   mandatory signs with white words, black location signs with yellow words, yellow direction signs with black words.
   Modes: 'ask' (top view: a taxiway meets runway 15-33, with its holding position marking and red sign; points A before
   the solid lines, B inside the marking, C past the dashed lines; where do you stop without a clearance?), 'solved'
   (A, before the solid lines), 'runway' (the threshold stripes, the number, the centerline, the aiming point about
   1,000 ft in and the touchdown zone bars), 'threshold' (a displaced threshold behind its yellow chevrons and
   demarcation bar, the white arrows, arrowheads and threshold bar; then a closed runway with yellow crosses), 'taxiway'
   (the yellow centerline, the enhanced centerline before the hold line, the double edge lines and a painted location
   sign), 'hold' (the three holding markings: runway, ILS critical area, taxiway intersection), 'signs' (five sign
   types in their colours), 'trap' (leaving the runway: not clear until the whole airplane is past the solid lines). The
   trap passes the lesson's trap object, which has rows: with no mode it draws 'trap'. */
FIG.ms_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const PAVE = 'fill:#3B4252', WHITE = 'fill:#F8FAFC', YEL = 'fill:#FACC15', RED = 'fill:#C8102E', BLK = 'fill:#111111';
  const pave = (x, y, w, h) => R(x, y, w, h, 'k-none', 0, ` style="${PAVE}"`);
  const mark = (x, y, w, h, col) => R(x, y, w, h, 'k-none', 0, ` style="${col}"`);
  const yline = (x1, y1, x2, y2, w, dash) => L(x1, y1, x2, y2, 'k-none', w, ` style="stroke:#FACC15"${dash ? ` stroke-dasharray="${dash}"` : ''}`);
  const wline = (x1, y1, x2, y2, w, dash) => L(x1, y1, x2, y2, 'k-none', w, ` style="stroke:#F8FAFC"${dash ? ` stroke-dasharray="${dash}"` : ''}`);
  const sign = (x, y, w, h, bg, fg, t, border) => {
    let s = R(x, y, w, h, 'k-none', 3, ` style="${bg}${border ? ';stroke:#FACC15;stroke-width:2' : ''}"`);
    if (t) s += T(x + w / 2, y + h / 2 + 6, t, 'am z16 w8', ` style="${fg}"`);
    return s;
  };
  /* A runway holding position marking across a taxiway from x1 to x2, its top line at y and its lines g apart: the
     dashed pair on top (the runway side) and the solid pair below, where an airplane coming up from below holds. */
  const holdMark = (x1, x2, y, g) => {
    g = g || 6;
    return yline(x1, y, x2, y, 2.4, '6 5') + yline(x1, y + g, x2, y + g, 2.4, '6 5') + yline(x1, y + 2 * g, x2, y + 2 * g, 2.8) + yline(x1, y + 3 * g, x2, y + 3 * g, 2.8);
  };
  const pin = (x, y, n, cls) => Ci(x, y, 12, cls) + T(x, y + 5, n, 'am z15 w8 k-on');

  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 260, 'k-land');
    b += pave(0, 10, 360, 50) + wline(0, 35, 360, 35, 2, '18 12');
    b += T(16, 28, 'Runway 15-33', 'z14 w8', ` style="${WHITE}"`);
    b += pave(150, 60, 60, 200) + yline(180, 120, 180, 260, 2.4);
    b += holdMark(150, 210, 94, 9);
    b += sign(80, 104, 62, 24, RED, WHITE, '15-33');
    const pts = [['A', 146], ['B', 107], ['C', 76]];
    if (mode === 'ask') {
      b += sprite('c172s-top', 180, 226, 40, 0);
      pts.forEach(([n, y]) => { b += L(186, y, 226, y, 's-ink', 1.2, ' stroke-dasharray="3 3"') + pin(240, y, n, 'k-acc'); });
      b += T(74, 204, 'Where do', 'am z15 w8') + T(74, 224, 'you stop?', 'am z15 w8');
      return { vb: [360, 260], body: b, alt: 'Top view. A taxiway leads up to runway 15-33. Across the taxiway is a holding position marking: two dashed yellow lines on the runway side and two solid yellow lines on your side. A red sign reads 15-33. Point A is before the solid lines, point B is inside the marking and point C is past the dashed lines at the runway edge. Where do you stop?' };
    }
    b += sprite('c172s-top', 180, 176, 40, 0);
    b += pin(240, 146, 'A', 'k-green') + pin(240, 107, 'B', 'k-red') + pin(240, 76, 'C', 'k-red');
    b += T(74, 184, 'Stop before', 'am z15 w8 k-green') + T(74, 204, 'the solid lines', 'am z15 w8 k-green');
    b += T(74, 232, 'Cross only', 'am z14 w7') + T(74, 250, 'when cleared', 'am z14 w7');
    return { vb: [360, 260], body: b, alt: 'The same taxiway, solved. The airplane stops at point A, before the two solid yellow lines, so no part of it crosses the marking. Points B and C are wrong. At a towered airport you cross only when cleared.' };
  }

  if (mode === 'runway') {
    b += R(0, 0, 360, 200, 'k-land');
    b += pave(0, 40, 360, 110);
    for (let i = 0; i < 4; i++) { b += mark(12, 48 + i * 10, 44, 6, WHITE) + mark(12, 116 + i * 10, 44, 6, WHITE); }
    b += T(84, 95, '33', 'am z30 w8', ` style="${WHITE}" transform="rotate(90 84 95)"`);
    b += wline(112, 95, 356, 95, 2.4, '20 12');
    b += mark(138, 66, 30, 6, WHITE) + mark(138, 76, 30, 6, WHITE) + mark(138, 108, 30, 6, WHITE) + mark(138, 118, 30, 6, WHITE);
    b += mark(206, 62, 54, 14, WHITE) + mark(206, 114, 54, 14, WHITE);
    b += mark(290, 70, 26, 6, WHITE) + mark(290, 80, 26, 6, WHITE) + mark(290, 110, 26, 6, WHITE) + mark(290, 120, 26, 6, WHITE);
    b += T(50, 30, 'Threshold', 'am z14 w8 halo');
    b += T(233, 30, 'Aiming point, about 1,000 ft', 'am z14 w8 halo');
    b += T(84, 170, 'Number', 'am z14 w8 halo');
    b += T(352, 170, 'Touchdown zone bars', 'ae z14 w8 halo');
    b += T(180, 192, 'Runway markings are white', 'am z14 w7 k-muted');
    return { vb: [360, 200], body: b, alt: 'Top view of a runway end, the approach from the left. Eight white threshold stripes, the number 33, then the white centerline. Two broad white aiming point stripes sit about 1,000 feet in. Pairs of touchdown zone bars mark distance in 500 foot steps. Runway markings are white.' };
  }

  if (mode === 'threshold') {
    b += R(0, 0, 360, 256, 'k-land');
    /* Top: a displaced threshold, the approach from the left. */
    b += pave(0, 24, 360, 76);
    [10, 34].forEach(x => { b += yline(x, 34, x + 16, 62, 4) + yline(x + 16, 62, x, 90, 4); });
    b += mark(64, 24, 4, 76, YEL);
    [92, 132].forEach(x => { b += wline(x, 62, x + 20, 62, 3) + head(x + 28, 62, 0, 'k-none', 10).replace('class="k-none"', `class="k-none" style="${WHITE}"`); });
    [36, 62, 88].forEach(y => { b += head(196, y, 0, 'k-none', 12).replace('class="k-none"', `class="k-none" style="${WHITE}"`); });
    b += mark(200, 24, 8, 76, WHITE);
    for (let i = 0; i < 3; i++) { b += mark(214, 30 + i * 9, 34, 5, WHITE) + mark(214, 76 + i * 9, 34, 5, WHITE); }
    b += wline(258, 62, 356, 62, 2.4, '18 12');
    b += T(36, 16, 'Yellow', 'am z14 w8 k-amber halo') + T(250, 16, 'White', 'am z14 w8 halo');
    b += T(34, 118, 'Chevrons', 'am z14 w7 halo') + T(134, 118, 'No landing', 'am z14 w7 halo');
    b += T(352, 118, 'Land past the bar', 'ae z14 w8 k-green halo');
    /* Bottom: a closed runway. */
    b += pave(8, 150, 344, 50);
    [36, 126, 228, 324].forEach(x => { b += yline(x - 14, 161, x + 14, 189, 6) + yline(x + 14, 161, x - 14, 189, 6); });
    b += T(180, 142, 'Closed runway', 'am z14 w8 halo');
    b += T(180, 222, 'Permanent: crosses every 1,000 ft', 'am z14 w7 halo');
    b += T(180, 242, 'Temporary: crosses at each end', 'am z14 w7 halo');
    return { vb: [360, 256], body: b, alt: 'Two runway drawings. Top: yellow chevrons and a yellow demarcation bar sit before the runway. Past them, white arrows on the centerline lead to white arrowheads and a white threshold bar, the displaced threshold. Land past the bar. Bottom: a closed runway with yellow crosses. A permanently closed runway has crosses at each end and every 1,000 feet, a temporarily closed one at each end only.' };
  }

  if (mode === 'taxiway') {
    b += R(0, 0, 360, 250, 'k-land');
    b += pave(0, 0, 360, 36);
    b += pave(104, 36, 152, 214);
    b += yline(130, 36, 130, 250, 2) + yline(135, 36, 135, 250, 2) + yline(225, 36, 225, 250, 2) + yline(230, 36, 230, 250, 2);
    b += holdMark(135, 225, 46);
    b += yline(180, 66, 180, 250, 2.6);
    b += yline(171, 70, 171, 130, 2, '8 6') + yline(189, 70, 189, 130, 2, '8 6');
    b += sign(192, 156, 26, 26, BLK, YEL, 'A', true);
    b += sprite('c172s-top', 180, 222, 40, 0);
    b += T(98, 86, 'Enhanced', 'ae z14 w8 halo') + T(98, 104, 'centerline', 'ae z14 w8 halo') + T(98, 122, 'to 150 ft', 'ae z14 w8 k-amber halo');
    b += T(98, 192, 'Double', 'ae z14 w7 halo') + T(98, 210, 'edge line', 'ae z14 w7 halo');
    b += T(262, 62, 'Hold line', 'z14 w8 k-amber halo');
    b += T(262, 166, 'Location', 'z14 w7 halo') + T(262, 184, 'marking', 'z14 w7 halo');
    return { vb: [360, 250], body: b, alt: 'Top view of a taxiway leading up to a runway. A solid yellow centerline runs up the middle. For the last stretch before the holding position marking, up to 150 feet, yellow dashes run on both sides of it: the enhanced centerline. A continuous double yellow line marks each taxiway edge. A black square with a yellow A, painted to the right of the centerline, names the taxiway you are on.' };
  }

  if (mode === 'hold') {
    b += R(0, 0, 360, 232, 'k-land');
    const cols = [[60, 'Runway'], [180, 'ILS area'], [300, 'Taxiway']];
    cols.forEach(([cx, t]) => {
      b += pave(cx - 50, 36, 100, 120) + T(cx, 24, t, 'am z14 w8 halo');
      b += P(`M${cx} 150 V120`, 'k-none', ' style="stroke:#F8FAFC" stroke-width="2"') + head(cx, 112, -90, 'k-none', 10).replace('class="k-none"', `class="k-none" style="${WHITE}"`);
    });
    b += holdMark(10, 110, 64);
    b += yline(130, 64, 230, 64, 2.6) + yline(130, 82, 230, 82, 2.6);
    [140, 150, 175, 185, 210, 220].forEach(x => { b += yline(x, 64, x, 82, 2.6); });
    b += yline(250, 74, 350, 74, 2.6, '8 6');
    b += T(60, 178, 'Stop before', 'am z14 w7 halo') + T(60, 196, 'solid lines', 'am z14 w7 halo');
    b += T(180, 178, 'Stop if ATC', 'am z14 w7 halo') + T(180, 196, 'says hold', 'am z14 w7 halo');
    b += T(300, 178, 'Stop if ATC', 'am z14 w7 halo') + T(300, 196, 'says hold', 'am z14 w7 halo');
    b += T(180, 224, 'All holding markings are yellow', 'am z14 w7 k-muted');
    return { vb: [360, 232], body: b, alt: 'Three holding markings, each on a taxiway you approach from below. Runway: two dashed and two solid yellow lines, solid on your side, so stop before the solid lines. ILS critical area: a yellow ladder, two solid lines joined by pairs of rungs, where you stop when ATC tells you to hold. Taxiway intersection: a single dashed yellow line, where you stop when ATC tells you to hold.' };
  }

  if (mode === 'signs') {
    const rows = [
      [RED, WHITE, '15-33', false, 'Mandatory', 'Stop here unless cleared'],
      [BLK, YEL, 'A', true, 'Location', 'Where you are now'],
      [YEL, BLK, 'B', false, 'Direction', 'A turn onto a taxiway'],
      [YEL, BLK, 'FBO', false, 'Destination', 'The way to a place'],
      [BLK, WHITE, '2', false, 'Distance left', '2,000 ft of runway left']
    ];
    rows.forEach(([bg, fg, t, bd, name, what], i) => {
      const y = 8 + i * 48;
      b += sign(10, y + 4, 96, 34, bg, fg, '', bd);
      if (t === 'B') b += T(42, y + 28, 'B', 'am z16 w8', ` style="${fg}"`) + P(`M60 ${y + 21} H86`, 'k-none', ` style="stroke:#111111" stroke-width="3"`) + head(92, y + 21, 0, 'k-none', 10).replace('class="k-none"', `class="k-none" style="${BLK}"`);
      else if (t === 'FBO') b += P(`M30 ${y + 34} V${y + 14}`, 'k-none', ` style="stroke:#111111" stroke-width="3"`) + head(30, y + 9, -90, 'k-none', 10).replace('class="k-none"', `class="k-none" style="${BLK}"`) + T(66, y + 28, 'FBO', 'am z16 w8', ` style="${fg}"`);
      else b += T(58, y + 28, t, 'am z16 w8', ` style="${fg}"`);
      b += T(120, y + 18, name, 'z15 w8') + T(120, y + 37, what, 'z14 k-muted');
    });
    b += T(180, 264, 'The sixth type: information signs', 'am z14 w7 k-muted');
    return { vb: [360, 272], body: b, alt: 'Five airport signs. Mandatory: red with white 15-33, stop here unless cleared. Location: black with a yellow A and a yellow border, where you are now. Direction: yellow with a black B and an arrow, a turn onto a taxiway. Destination: yellow with a black arrow and FBO, the way to a place. Distance remaining: black with a white 2, 2,000 feet of runway left. The sixth type is information signs.' };
  }

  /* 'trap': leaving the runway, the marking seen from its dashed side. */
  b += R(0, 0, 360, 244, 'k-land');
  b += pave(0, 8, 360, 60) + wline(0, 38, 360, 38, 2, '18 12');
  b += pave(40, 68, 100, 120) + pave(220, 68, 100, 120);
  b += holdMark(40, 140, 80, 8) + holdMark(220, 320, 80, 8);
  b += yline(90, 68, 90, 188, 2) + yline(270, 68, 270, 188, 2);
  b += sprite('c172s-top', 90, 98, 44, 180);
  b += sprite('c172s-top', 270, 146, 44, 180);
  b += T(90, 210, 'Not clear yet', 'am z15 w8 k-red halo');
  b += T(270, 210, 'Clear of runway', 'am z15 w8 k-green halo');
  b += T(180, 236, 'Whole airplane past the solid lines', 'am z14 w7 halo');
  return { vb: [360, 244], body: b, alt: 'Two airplanes leaving a runway onto taxiways. Each taxiway has a holding position marking, seen from the runway as two dashed lines, then two solid lines. The left airplane still sits across the marking, so it is not clear yet. The right airplane is fully past the solid lines, so it is clear of the runway.' };
};
}
/* ---- content/school/_fig/mv_air.js ---- */
{
/* FIG.mv_air: moisture, stability and clouds (lesson moisture-stability-and-clouds). Colours: amber the air
   temperature and warmer or rising air, light blue the dew point, water vapor and cooler air, green the worked answer,
   the rest ink. Modes: 'ask' (85 °F and a dew point of 71 °F at the surface, how high is the cumulus base?), 'solved'
   (temperature and dew point against height, closing about 4.4 °F per 1,000 feet and meeting near 3,180 feet AGL),
   'humidity' (the same 17 g of water vapor in air at 10, 20 and 30 °C: 100 percent with 8 g condensing, 100 percent,
   and 56 percent), 'saturate' (the four ways air reaches saturation), 'stability' (a lifted parcel colder than the air
   around it sinks back under stratus, a warmer one keeps rising into towering cumulus), 'base' (the cloud base worked
   out step by step), 'clouds' (the low, middle and high families with their 6,500 and 20,000 foot limits, and a
   cumulonimbus). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   stable air smooth but murky, unstable air clear but bumpy). Not to scale. */
FIG.mv_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';

  if (mode === 'ask') {
    b += R(0, 210, 360, 26, 'k-land') + L(0, 210, 360, 210, 's-ink', 1.6);
    b += R(10, 20, 128, 52, 'k-amberlo s-amber', 10, ' stroke-width="1.6"');
    b += T(74, 40, 'Temperature', 'am z14 w7') + T(74, 62, '85 °F', 'am z15 w8 mono k-amber');
    b += R(10, 82, 128, 52, 'k-sblo s-sblue', 10, ' stroke-width="1.6"');
    b += T(74, 102, 'Dew point', 'am z14 w7') + T(74, 124, '71 °F', 'am z15 w8 mono k-sblue');
    b += T(74, 160, 'At the surface', 'am z14 k-muted');
    b += cloudAt(246, 70, 1.6);
    b += L(160, 86, 330, 86, 's-amber', 1.6, ' stroke-dasharray="5 4"');
    b += arrow(246, 204, 246, 100, 'amber', 2.4, 10);
    b += T(238, 160, 'Air rises', 'ae z14 w7 halo');
    b += dim(344, 90, 344, 206, 'muted', 1.6);
    b += T(334, 154, 'Base ?', 'ae z15 w8 k-amber halo');
    return { vb: [360, 236], body: b, alt: 'On a summer afternoon the surface temperature is 85 degrees Fahrenheit and the dew point is 71. Air rises from the ground into a cumulus cloud. A question mark asks how high above the ground its base is.' };
  }

  if (mode === 'solved') {
    b += L(40, 220, 340, 220, 's-ink', 2) + L(40, 220, 40, 20, 's-ink', 2);
    b += T(48, 34, 'Height', 'z14 w7 k-muted');
    b += cloudAt(202, 64, 1.2);
    b += L(40, 80, 340, 80, 's-green', 1.6, ' stroke-dasharray="5 4"');
    b += T(48, 72, 'Cloud base', 'z14 w7 k-green') + T(48, 100, 'about 3,180 ft', 'z14 w8 k-green');
    b += L(300, 220, 202, 80, 's-amber', 2.6, ' stroke-linecap="round"');
    b += L(220, 220, 202, 80, 's-sblue', 2.6, ' stroke-linecap="round"');
    b += Ci(202, 80, 5, 'k-green');
    b += T(352, 126, 'Temperature', 'ae z14 w7 k-amber') + T(352, 144, 'drops 5.4 °F', 'ae z14 k-amber') + T(352, 162, 'per 1,000 ft', 'ae z14 k-muted');
    b += T(196, 176, 'Dew point', 'ae z14 w7 k-sblue') + T(196, 194, 'drops 1 °F', 'ae z14 k-sblue');
    b += T(48, 136, '14 ÷ 4.4 = 3.18', 'z14 w8 mono');
    b += T(300, 238, '85 °F', 'am z14 w8 k-amber') + T(220, 238, '71 °F', 'am z14 w8 k-sblue');
    return { vb: [360, 244], body: b, alt: 'Temperature and dew point against height. From the surface, the temperature line at 85 degrees Fahrenheit drops 5.4 degrees per 1,000 feet and the dew point line at 71 drops 1 degree. The 14 degree spread closes 4.4 degrees per 1,000 feet, and 14 divided by 4.4 is 3.18. The lines meet at the cloud base, about 3,180 feet above the ground.' };
  }

  if (mode === 'humidity') {
    b += T(180, 20, 'The same 17 g of water vapor', 'am z14 w7');
    const bar = (x, cap, fill, pct, label) => {
      let s = R(x, 196 - cap * 5, 70, cap * 5, 'k-card s-sblue', 0, ' stroke-width="1.6"');
      s += R(x, 196 - fill * 5, 70, fill * 5, 'k-sblo');
      s += T(x + 35, 196 - cap * 5 - 6, cap + ' g', 'am z14 w7 k-muted');
      s += T(x + 35, 186, pct, 'am z15 w8 mono');
      s += T(x + 35, 216, label, 'am z14 w8');
      return s;
    };
    b += bar(40, 9, 9, '100%', '10 °C') + bar(145, 17, 17, '100%', '20 °C') + bar(250, 30, 17, '56%', '30 °C');
    [52, 68, 84, 100].forEach((x, i) => { b += Ci(x, 138 - (i % 2) * 8, 4, 'k-sblue'); });
    b += T(75, 116, '8 g condenses', 'am z14 w7 k-sblue');
    b += T(180, 238, 'Warmer air can hold more water vapor', 'am z14 k-muted');
    return { vb: [360, 244], body: b, alt: 'Three boxes show how much water vapor a cubic meter of air can hold: 9 grams at 10 degrees Celsius, 17 at 20 and 30 at 30. The same 17 grams of water vapor fills the 20 degree air, 100 percent. In 30 degree air it is 56 percent. In 10 degree air only 9 grams fit, so 8 grams condense and the air stays at 100 percent.' };
  }

  if (mode === 'saturate') {
    const card = (x, y, title) => R(x, y, 172, 104, 'k-card s-line', 10, ' stroke-width="1.2"') + T(x + 86, y + 22, title, 'am z14 w7');
    let x = 6, y = 8;
    b += card(x, y, 'Warm over cold');
    b += T(x + 86, y + 46, 'warm air', 'am z14 k-amber');
    b += arrow(x + 20, y + 62, x + 152, y + 62, 'amber', 2.4, 10);
    b += R(x + 10, y + 80, 152, 14, 'k-sblo', 4) + T(x + 86, y + 92, 'cold surface', 'am z14 k-sblue');
    x = 182;
    b += card(x, y, 'Cold and warm mix');
    b += arrow(x + 16, y + 56, x + 72, y + 56, 'sblue', 2.4, 10) + arrow(x + 156, y + 56, x + 100, y + 56, 'amber', 2.4, 10);
    b += cloudAt(x + 86, y + 88, .7);
    x = 6; y = 120;
    b += card(x, y, 'Night cooling');
    b += Ci(x + 142, y + 48, 10, 'k-card s-line', ' stroke-width="1.4"');
    b += arrow(x + 40, y + 38, x + 40, y + 68, 'sblue', 2, 8) + arrow(x + 82, y + 38, x + 82, y + 68, 'sblue', 2, 8);
    b += R(x + 10, y + 72, 152, 12, 'k-cloud', 4) + R(x + 10, y + 84, 152, 10, 'k-land');
    x = 182;
    b += card(x, y, 'Air lifted');
    b += P(`M${x + 10} ${y + 94} L${x + 110} ${y + 52} L${x + 162} ${y + 52} V${y + 94} Z`, 'k-land s-line', ' stroke-width="1.2"');
    b += arrow(x + 24, y + 80, x + 94, y + 50, 'amber', 2.4, 10);
    b += cloudAt(x + 130, y + 42, .7);
    return { vb: [360, 232], body: b, alt: 'Four ways air reaches saturation. Warm air moves over a cold surface. Cold air and warm air mix, and a cloud forms. Air cools at night against the cooler ground, and fog forms. Air is lifted up a slope, and a cloud forms at the top.' };
  }

  if (mode === 'stability') {
    b += L(180, 10, 180, 230, 's-line', 1, ' stroke-dasharray="4 4"');
    b += T(88, 24, 'Stable air', 'am z15 w8 k-sblue');
    b += R(16, 44, 144, 24, 'k-cloud s-line', 12, ' stroke-width="1.2"') + T(88, 61, 'Stratus', 'am z14 w7');
    b += arrow(66, 154, 66, 100, 'muted', 2, 9, '4 4') + arrow(110, 100, 110, 154, 'sblue', 2.4, 10);
    b += Ci(88, 174, 14, 'k-sblo s-sblue', ' stroke-width="1.6"');
    b += T(88, 208, 'Colder than the air', 'am z14') + T(88, 226, 'around, sinks back', 'am z14 k-muted');
    b += T(272, 24, 'Unstable air', 'am z15 w8 k-amber');
    b += cloudAt(272, 124, 1.6) + cloudAt(272, 96, 1.3) + cloudAt(272, 66, 1);
    b += Ci(272, 180, 14, 'k-amberlo s-amber', ' stroke-width="1.6"');
    b += arrow(272, 164, 272, 144, 'amber', 2.4, 10);
    b += T(272, 208, 'Warmer than the air', 'am z14') + T(272, 226, 'around, keeps rising', 'am z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'Two lifted parcels of air. In stable air the parcel is colder than the air around it, so it sinks back, and the clouds are flat stratus. In unstable air the parcel is warmer than the air around it, so it keeps rising, and the clouds build into towering cumulus.' };
  }

  if (mode === 'base') {
    b += R(8, 8, 344, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
    const row = (y, label, val, cls) => T(24, y, label, 'z14 w7') + T(336, y, val, 'ae z15 w8 mono' + (cls ? ' ' + cls : ''));
    b += row(42, 'Spread at the surface', '14 °F');
    b += row(78, 'Closes per 1,000 ft', '4.4 °F', 'k-sblue');
    b += row(114, 'Divide the spread', '14 ÷ 4.4');
    b += row(150, 'Base above the ground', '3,180 ft', 'k-green');
    b += L(24, 166, 336, 166, 's-line', 1);
    b += T(24, 194, 'Add field elevation for MSL', 'z14 k-muted');
    return { vb: [360, 220], body: b, alt: 'The cloud base worked out step by step. The spread at the surface is 14 degrees Fahrenheit. It closes about 4.4 degrees for each 1,000 feet. 14 divided by 4.4 gives a base about 3,180 feet above the ground. Add the field elevation for the height above sea level.' };
  }

  if (mode === 'clouds') {
    b += R(0, 226, 360, 24, 'k-land') + L(0, 226, 360, 226, 's-ink', 1.6);
    b += L(0, 160, 236, 160, 's-muted', 1.2, ' stroke-dasharray="5 4"') + L(0, 70, 236, 70, 's-muted', 1.2, ' stroke-dasharray="5 4"');
    b += T(226, 154, '6,500 ft AGL', 'ae z14 w7 k-muted') + T(226, 64, '20,000 ft AGL', 'ae z14 w7 k-muted');
    b += T(12, 40, 'High', 'z14 w8') + T(12, 58, 'ice crystals', 'z14 k-muted');
    b += P('M110 36 q30 -14 60 -4 M140 46 q30 -12 64 -2', 'k-none s-line', ' fill="none" stroke-width="2" stroke-linecap="round"');
    b += T(12, 106, 'Middle', 'z14 w8');
    b += cloudAt(140, 116, .6) + cloudAt(196, 108, .5);
    b += T(12, 186, 'Low', 'z14 w8') + T(12, 204, 'fog counts too', 'z14 k-muted');
    b += R(130, 188, 100, 18, 'k-cloud s-line', 9, ' stroke-width="1.2"');
    b += P('M262 226 C258 180 270 140 280 110 C270 90 262 70 268 52 L240 40 H352 L330 52 C338 80 332 110 340 140 C350 170 352 200 348 226 Z', 'k-cloud s-line', ' stroke-width="1.4"');
    b += T(304, 244, 'Cumulonimbus', 'am z14 w8 halo');
    return { vb: [360, 250], body: b, alt: 'The cloud families by height above the ground, not to scale. Low clouds and fog reach up to about 6,500 feet. Middle clouds sit from about 6,500 to 20,000 feet. High clouds of ice crystals sit above 20,000 feet. A cumulonimbus builds from low down up through all three levels.' };
  }

  /* 'trap': stable air, smooth but murky, against unstable air, clear but bumpy. */
  b += R(8, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += R(184, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'Stable air', 'am z15 w8 k-sblue');
  b += R(24, 50, 136, 20, 'k-cloud s-line', 10, ' stroke-width="1.2"');
  b += T(92, 104, 'Smooth ride', 'am z14 w7 k-green') + T(92, 128, 'Poor visibility', 'am z14 w7 k-amber');
  b += R(16, 164, 152, 36, 'k-mutedlo', 6) + T(92, 187, 'Stratus, fog, haze', 'am z14 k-muted');
  b += T(268, 34, 'Unstable air', 'am z15 w8 k-amber');
  b += cloudAt(268, 66, 1);
  b += T(268, 104, 'Good visibility', 'am z14 w7 k-green') + T(268, 128, 'Turbulent ride', 'am z14 w7 k-amber');
  b += T(268, 187, 'Cumulus, showers', 'am z14 k-muted');
  return { vb: [360, 220], body: b, alt: 'Two cards. Stable air: a smooth ride but poor visibility, with stratus, fog and haze. Unstable air: good visibility but a turbulent ride, with cumulus and showers.' };
};
}
/* ---- content/school/_fig/mv_hum.js ---- */
{
/* FIG.mv_hum: FIG.mv_air's 'humidity' mode with the condensing drops and "8 g condenses" lifted clear of the 10 °C
   box's "9 g" (the review of moisture-stability-and-clouds, F2). The same 17 g of water vapor in air at 10, 20 and
   30 °C: 100 percent with 8 g condensing, 100 percent, and 56 percent. Light blue the water vapor, the rest ink. */
FIG.mv_hum = () => {
  let b = T(180, 20, 'The same 17 g of water vapor', 'am z14 w7');
  const bar = (x, cap, fill, pct, label) => {
    let s = R(x, 196 - cap * 5, 70, cap * 5, 'k-card s-sblue', 0, ' stroke-width="1.6"');
    s += R(x, 196 - fill * 5, 70, fill * 5, 'k-sblo');
    s += T(x + 35, 196 - cap * 5 - 6, cap + ' g', 'am z14 w7 k-muted');
    s += T(x + 35, 186, pct, 'am z15 w8 mono');
    s += T(x + 35, 216, label, 'am z14 w8');
    return s;
  };
  b += bar(40, 9, 9, '100%', '10 °C') + bar(145, 17, 17, '100%', '20 °C') + bar(250, 30, 17, '56%', '30 °C');
  [52, 68, 84, 100].forEach((x, i) => { b += Ci(x, 120 - (i % 2) * 8, 4, 'k-sblue'); });
  b += T(75, 96, '8 g condenses', 'am z14 w7 k-sblue');
  b += T(180, 238, 'Warmer air can hold more water vapor', 'am z14 k-muted');
  return { vb: [360, 244], body: b, alt: 'Three boxes show how much water vapor a cubic meter of air can hold: 9 grams at 10 degrees Celsius, 17 at 20 and 30 at 30. The same 17 grams of water vapor fills the 20 degree air, 100 percent. In 30 degree air it is 56 percent. In 10 degree air only 9 grams fit, so 8 grams condense and the air stays at 100 percent.' };
};
}
/* ---- content/school/_fig/ng_air.js ---- */
{
/* FIG.ng_air: night operations (lesson night-operations). Modes:
   'ask' (another airplane at night seen only as a red light on your right and a green light on your left, and a
   question mark), 'solved' (that airplane flies toward you, so it could be on a collision course),
   'eye' (the night blind spot in the centre of your view, and looking 5 to 10 degrees off centre),
   'nights' (the three times the rules call night: sunset, the end of evening civil twilight, one hour after sunset),
   'taxi' (the taxi light on when moving, off when stopped, every exterior light when crossing a runway),
   'lights' (the position lights from above: red left wingtip, green right wingtip, white tail),
   'approach' (the normal glide path beside the bright-lights and the black-hole errors).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.ng_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const lamp = (x, y, col, r) => Ci(x, y, r || 7, col === 'white' ? 'k-card s-ink' : `k-${col} s-${col}`, ' stroke-width="1.6"')
    + Ci(x, y, (r || 7) + 6, `k-none s-${col === 'white' ? 'ink' : col}`, ' stroke-width="1" opacity=".45"');

  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += card(6, 8, 348, 132);
    b += T(180, 30, 'Ahead of you, at night', 'am z14 k-muted');
    if (!solved) {
      b += lamp(130, 84, 'green') + lamp(230, 84, 'red');
      b += T(130, 120, 'green, left', 'am z14 w7 k-green') + T(230, 120, 'red, right', 'am z14 w7 k-red');
      b += T(180, 92, '?', 'am z40 w8 k-amber');
      b += T(180, 166, 'Which way is that airplane going?', 'am z14 w7');
      return { vb: [360, 178], body: b, alt: 'At night, ahead of you, another airplane shows only two lights: a green light on your left and a red light on your right. A question mark asks which way that airplane is going.' };
    }
    b += sprite('c172s-top', 180, 82, 86, 180);
    b += lamp(118, 72, 'green', 6) + lamp(242, 72, 'red', 6);
    b += T(84, 76, 'green', 'ae z14 w7 k-green') + T(276, 76, 'red', 'z14 w7 k-red');
    b += arrow(180, 112, 180, 134, 'amber', 2.2, 8);
    b += T(180, 166, 'It is flying toward you', 'am z15 w8 k-amber');
    b += T(180, 188, 'Red on the right could mean a collision course', 'am z14 k-muted');
    return { vb: [360, 200], body: b, alt: 'The same airplane seen from above, flying toward you. Its red left wingtip light is on your right and its green right wingtip light is on your left. Red on the right and green on the left means it could be on a collision course.' };
  }

  if (mode === 'eye') {
    b += card(6, 8, 348, 196);
    const ex = 46, ey = 106;
    b += Ci(ex, ey, 18, 'k-card s-ink', ' stroke-width="1.6"') + Ci(ex + 8, ey, 6, 'k-ink');
    b += P(`M${ex + 18} ${ey} L320 ${ey - 34} L320 ${ey + 34} Z`, 'k-amberlo s-amber', ' stroke-width="1.2" opacity=".85"');
    b += lamp(300, ey, 'white', 5);
    b += T(214, ey + 5, 'night blind spot', 'am z14 w8 k-amber');
    b += L(ex + 18, ey, 300, ey - 70, 's-green', 2, ' stroke-dasharray="6 4"');
    /* v 2: 'look here' sits under the end of the dashed line, clear of the title (the 12-17 review's F2) */
    b += f.v === 2 ? T(344, ey - 46, 'look here', 'ae z14 w8 k-green') : T(300, ey - 78, 'look here', 'am z14 w8 k-green');
    b += T(180, 34, 'Stare at a dim light and it fades', 'am z14 w7');
    b += T(180, 176, 'Look 5 to 10 degrees off center', 'am z15 w8 k-green');
    return { vb: [360, 212], body: b, alt: 'An eye looking straight at a dim light. The centre of its view, shaded amber, is the night blind spot, where the light fades. A green dashed line looks slightly above the light instead: look 5 to 10 degrees off center to see it.' };
  }

  if (mode === 'nights') {
    const rows = [['Sunset', 'Position lights on', '91.209', 'amber'], ['End of civil twilight', 'Night time you can log', '1.1', 'acc'],
      ['1 hour after sunset', 'Passenger currency counts', '61.57', 'green']];
    rows.forEach(([when, what, rule, col], i) => {
      const y = 8 + i * 62;
      b += R(6, y, 348, 54, `k-none s-${col}`, 10, ' stroke-width="1.6"');
      b += T(18, y + 23, when, `z14 w8 k-${col}`) + T(18, y + 43, rule, 'z14 mono k-muted');
      b += T(344, y + 33, what, 'ae z14 w7');
    });
    b += T(180, 214, 'Three different starts, three different rules', 'am z14 k-muted');
    return { vb: [360, 226], body: b, alt: 'Three times the rules call night. From sunset, position lights must be on, under 91.209. From the end of evening civil twilight, it is night under 1.1. From 1 hour after sunset, the night landings for passenger currency count, under 61.57.' };
  }

  if (mode === 'taxi') {
    const c = [['Moving', 'Taxi light on', 'green'], ['Stopped', 'Taxi light off', 'amber'], ['On a runway', 'All lights on', 'acc']];
    c.forEach(([h, t, col], i) => {
      const x = 6 + i * 118;
      b += R(x, 8, 110, 120, `k-none s-${col}`, 10, ' stroke-width="1.6"');
      b += T(x + 55, 32, h, `am z14 w8 k-${col}`);
      b += lamp(x + 55, 66, i === 1 ? 'white' : col, 8);
      if (i === 1) b += L(x + 41, 52, x + 69, 80, 's-amber', 2.4);
      b += T(x + 55, 112, t, 'am z14 w7');
    });
    b += T(180, 156, 'Taxi slowly, and follow the lines', 'am z15 w8');
    b += T(180, 178, 'Hold the brakes in the run-up', 'am z14 k-muted');
    return { vb: [360, 190], body: b, alt: 'Three cards for night taxi. Moving: the taxi light is on. Stopped or yielding: the taxi light is off. On or across a runway: all exterior lights are on. Taxi slowly, follow the lines, and hold the brakes in the run-up.' };
  }

  if (mode === 'lights') {
    b += card(6, 8, 348, 196);
    b += sprite('c172s-top', 180, 104, 112, 0);
    b += lamp(97, 94, 'red', 6) + lamp(263, 94, 'green', 6) + lamp(180, 156, 'white', 5);
    b += T(97, 72, 'red', 'am z14 w8 k-red') + T(97, 124, 'left', 'am z14 k-muted');
    b += T(263, 72, 'green', 'am z14 w8 k-green') + T(263, 124, 'right', 'am z14 k-muted');
    b += T(206, 182, 'white tail', 'z14 w7');
    b += T(180, 32, 'Like the lights on a boat', 'am z14 k-muted');
    return { vb: [360, 212], body: b, alt: 'An airplane seen from above, nose up. A red position light sits on the left wingtip, a green light on the right wingtip and a white light on the tail.' };
  }

  if (mode === 'approach' && f.v === 2) {
    /* v 2: the three paths carry no words over them; a key below names each (the 12-17 review's F6: the labels
       crossed the lines) */
    const rx = 296, ry = 112;
    b += R(rx - 4, ry, 60, 8, 'k-ground s-line', 2, ' stroke-width="1"');
    b += L(6, ry + 8, 354, ry + 8, 's-line', 1.2);
    b += L(24, 36, rx, ry, 's-green', 2.6);
    b += L(24, 12, rx, ry, 's-amber', 2, ' stroke-dasharray="7 5"');
    b += P(`M24 74 Q180 102 ${rx - 30} ${ry + 4}`, 'k-none s-amber', ' stroke-width="2" stroke-dasharray="3 4"');
    const key = [['s-amber', ' stroke-dasharray="7 5"', 2, 'Bright lights: you fly high', 'k-amber'],
      ['s-green', '', 2.6, 'normal glide path', 'k-green'],
      ['s-amber', ' stroke-dasharray="3 4"', 2, 'Black hole: you can land short', 'k-amber']];
    key.forEach(([s, dash, w, t, k], i) => {
      const y = 150 + i * 22;
      b += L(24, y - 5, 58, y - 5, s, w, dash);
      b += T(68, y, t, `z14 w7 ${k}`);
    });
    b += T(180, 228, 'Trust the glide path lights and the altimeter', 'am z14 w7');
    return { vb: [360, 240], body: b, alt: 'Three approaches to a runway at night, seen from the side. The green line is the normal glide path. A dashed amber line above it is the high approach that bright runway lights cause. A dotted amber curve below it is the black-hole approach that lands short. Trust the glide path lights and the altimeter.' };
  }

  if (mode === 'approach') {
    const rx = 296, ry = 150;
    b += R(rx - 4, ry, 60, 8, 'k-ground s-line', 2, ' stroke-width="1"');
    b += L(6, ry + 8, 354, ry + 8, 's-line', 1.2);
    b += L(24, 56, rx, ry, 's-green', 2.6);
    b += L(24, 30, rx, ry, 's-amber', 2, ' stroke-dasharray="7 5"');
    b += P(`M24 100 Q180 136 ${rx - 30} ${ry + 4}`, 'k-none s-amber', ' stroke-width="2" stroke-dasharray="3 4"');
    b += T(24, 22, 'Bright lights: you fly high', 'z14 w7 k-amber');
    b += T(112, 74, 'normal glide path', 'z14 w8 k-green');
    b += T(24, 124, 'Black hole: you can land short', 'z14 w7 k-amber');
    b += T(180, 184, 'Trust the glide path lights and the altimeter', 'am z14 w7');
    return { vb: [360, 196], body: b, alt: 'Three approaches to a runway at night, seen from the side. The green line is the normal glide path. A dashed amber line above it is the high approach that bright runway lights cause. A curved amber line below it is the black-hole approach that lands short. Trust the glide path lights and the altimeter.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 168);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 202, 'Legal to carry people is not the same as ready', 'am z14 w8');
  return { vb: [360, 214], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Legal to carry people is not the same as ready.' };
};
}
/* ---- content/school/_fig/nt_air.js ---- */
{
/* FIG.nt_air: the normal takeoff and climb (lesson normal-takeoff-and-climb).
   Modes: 'ask' (the engine quits at 300 feet on the climb, and a question), 'solved' (the same, answered: lower the nose
   and land ahead, since the FAA's standard rate turn back ends 1,016 feet below the runway), 'ready' (what you check
   before you take the runway), 'roll' (the three phases: takeoff roll, lift-off, initial climb), 'climb' (the initial
   climb at VY: flaps and gear up after a positive rate, takeoff power to 500 feet), 'scan' (eyes outside for pitch, bank
   and traffic, a glance inside to confirm), 'reject' (the airborne-by point on the runway, and the stop). The trap passes
   the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row).
   v: 2 is the reviewed layout: 'roll' says takeoff power (not full power), 'reject' drops the runway so its labels clear
   each other, 'solved' puts 300 ft left of its line and the green label clear of the arrow. Without it, the first draft. */
FIG.nt_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  const v2 = f.v === 2;
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const g = 176;
  const runway = (x1, x2) => R(x1, g - 6, x2 - x1, 8, 'k-ground', 2) + L(x1 + 8, g - 2, x2 - 8, g - 2, 's-line', 1.4, ' stroke-dasharray="8 6"');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += L(6, g, 354, g, 's-line', 2);
    b += runway(10, 130);
    b += P(`M40 ${g - 4} C90 ${g - 4} 120 ${g - 30} 196 96`, 'k-none s-line', ' stroke-width="1.6" stroke-dasharray="5 5"');
    b += sprite('c172s-side', 206, 90, 92, ok ? 6 : -12);
    b += L(206, 112, 206, g - 8, 's-muted', 1.4, ' stroke-dasharray="3 4"');
    b += ok && v2 ? T(198, 150, '300 ft', 'ae z14 w8') : T(214, 150, '300 ft', 'z14 w8');
    if (!ok) {
      b += T(262, 74, 'Engine quits', 'am z14 w8 k-amber');
      b += T(70, 34, 'Climbing out', 'am z14') + T(70, 53, 'after takeoff', 'am z14');
      b += T(180, 204, 'Turn back, or land ahead?', 'am z15 w8');
      return { vb: [360, 214], body: b, alt: 'A small airplane climbing out after takeoff. At 300 feet above the ground the engine quits. Do you turn back to the runway, or land ahead?' };
    }
    b += arrow(226, 104, 330, g - 10, 'green', 2.4);
    b += v2 ? T(352, 34, 'Land ahead', 'ae z14 w8 k-green') + T(352, 52, 'or turn slightly', 'ae z14 k-green')
      : T(300, 128, 'Land ahead', 'am z14 w8 k-green') + T(300, 146, 'or turn slightly', 'am z14 k-green');
    b += P('M190 100 C150 60 90 62 74 100', 'k-none s-amber', ' stroke-width="2" stroke-dasharray="6 4"');
    b += T(112, 34, 'Turn back: 1,016 ft', 'am z14 w8 k-amber') + T(112, 52, 'below the runway', 'am z14 k-amber');
    b += T(180, 204, 'Lower the nose first', 'am z15 w8 k-green');
    return { vb: [360, 214], body: b, alt: 'The same airplane. Lower the nose first, then land ahead or with a slight turn. In the FAA example a standard rate turn back from 300 feet ends 1,016 feet below the runway.' };
  }

  if (mode === 'ready') {
    const rows = [['Performance charts', 'A safe takeoff and climb, here and today'], ['Run-up and checklist', 'Done before you taxi onto the runway'],
      ['Configure', 'The way the manufacturer says'], ['Engine and controls', 'Usual readings, full, free and correct'],
      ['Engine failure plan', 'Which way you would turn, and where'], ['Paths clear', 'No traffic on approach or takeoff']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, 'k-acc', 3);
      b += T(26, y + 15, k, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    return { vb: [360, 248], body: b, alt: 'Six checks before you take the runway. Performance charts: a safe takeoff and climb here and today. Run-up and checklist done before you taxi onto the runway. Configure the way the manufacturer says. Engine instruments read as usual, controls full, free and correct. An engine failure plan: which way you would turn, and where. Approach and takeoff paths clear of traffic.' };
  }

  if (mode === 'roll') {
    b += L(6, g, 354, g, 's-line', 2);
    b += runway(10, 250);
    b += sprite('c172s-side', 60, g - 18, 70, 0);
    b += sprite('c172s-side', 180, g - 26, 70, -8);
    b += sprite('c172s-side', 300, 92, 70, -12);
    b += P(`M220 ${g - 22} C250 ${g - 40} 270 118 290 100`, 'k-none s-line', ' stroke-width="1.4" stroke-dasharray="4 4"');
    [[60, 'Takeoff roll', v2 ? 'Takeoff power' : 'Smooth full power'], [180, 'Lift-off', 'Rotate gently'], [300, 'Initial climb', 'Accelerate to VY']].forEach(([x, h, t], i) => {
      b += T(x, i === 2 ? 40 : 108, h, 'am z14 w8 k-acc') + T(x, i === 2 ? 58 : 126, t, 'am z14');
    });
    b += T(180, 204, 'One continuous maneuver, three steps', 'am z14 w8');
    return { vb: [360, 214], body: b, alt: v2 ? 'Three steps of one takeoff. The takeoff roll, with the throttle advanced smoothly to takeoff power. The lift-off, with a gentle rotation. The initial climb, accelerating to VY.'
      : 'Three steps of one takeoff. The takeoff roll, with smooth full power. The lift-off, with a gentle rotation. The initial climb, accelerating to VY.' };
  }

  if (mode === 'climb') {
    const top = 52;
    b += L(6, g, 354, g, 's-line', 2);
    b += runway(10, 110);
    b += L(10, top, 354, top, 's-amber', 1.6, ' stroke-dasharray="6 5"');
    b += T(350, top - 8, '500 ft above terrain', 'ae z14 w8 k-amber');
    b += P(`M60 ${g - 4} C100 ${g - 4} 120 ${g - 24} 150 ${g - 44} L330 ${top + 6}`, 'k-none s-green', ' stroke-width="2.4"');
    b += sprite('c172s-side', 260, 92, 64, -12);
    b += Ci(168, g - 55, 6, 'k-green');
    b += T(168, g - 92, 'Positive climb:', 'am z14 w8') + T(168, g - 74, 'flaps and gear up', 'am z14');
    b += T(250, g - 6, 'Takeoff power and VY', 'am z14 w8 k-green');
    b += T(180, 204, 'Most altitude in the shortest time', 'am z14 w8');
    return { vb: [360, 214], body: b, alt: 'The initial climb. Once a positive rate of climb shows, the flaps and gear come up. Takeoff power and VY are held until at least 500 feet above the terrain, for the most altitude in the shortest time.' };
  }

  if (mode === 'scan') {
    b += card(8, 8, 200, 176, 'k-none s-green');
    b += card(218, 8, 134, 176, 'k-none s-line');
    b += T(108, 34, 'Eyes outside', 'am z15 w8 k-green');
    ['Pitch on the horizon', 'Wings level', 'Traffic ahead and around'].forEach((t, i) => {
      b += Ci(28, 64 + i * 36, 5, 'k-green') + T(42, 69 + i * 36, t, 'z14');
    });
    b += T(285, 34, 'Glance in', 'am z15 w8');
    ['Airspeed', 'Engine', 'readings'].forEach((t, i) => { b += T(285, 70 + i * 22, t, 'am z14 k-muted'); });
    b += T(285, 160, 'to confirm', 'am z14 w8');
    b += T(180, 208, 'Fixating inside lets the bank drift', 'am z14 w8 k-amber');
    return { vb: [360, 218], body: b, alt: 'On climb-out, eyes outside for the pitch on the horizon, level wings and traffic ahead and around. A glance inside at the airspeed and engine readings confirms. Fixating inside lets the bank drift.' };
  }

  if (mode === 'reject') {
    const y = v2 ? 130 : 110, d = v2 ? 20 : 0;
    b += R(10, y - 16, 340, 32, 'k-ground', 4);
    b += L(24, y, 336, y, 's-line', 1.6, ' stroke-dasharray="10 8"');
    b += arrow(30, y + 34, 214, y + 34, 'green', 2.2);
    b += T(122, y + 56, 'Accelerate', 'am z14 w8 k-green');
    b += arrow(222, y + 34, 330, y + 34, 'amber', 2.2);
    b += T(276, y + 56, 'Stop', 'am z14 w8 k-amber');
    b += L(218, y - 40, 218, y + 18, 's-acc', 2.4);
    b += P(`M218 ${y - 40} L246 ${y - 33} L218 ${y - 26} Z`, 'k-acc');
    b += T(218, y - 50, 'Airborne by here', 'am z14 w8 k-acc');
    b += T(16, 30, 'Not flying yet? Idle power,', 'z14 w8') + T(16, 48, 'brake hard, keep it straight', 'z14 w8');
    b += T(180, 196 + d, 'Takeoff roll plus landing roll', 'am z14') + T(180, 214 + d, 'estimates the runway to go and stop', 'am z14');
    return { vb: [360, 224 + d], body: b, alt: 'A runway with a flag at the point where the airplane should be airborne. If it is not flying there, idle power, brake hard and keep it straight. The takeoff ground roll plus the landing ground roll estimates the runway needed to accelerate and stop.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Pitch outside, check inside', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Pitch outside, check inside.' };
};
}
/* ---- content/school/_fig/or_oral.js ---- */
{
/* FIG.or_oral: what the oral is really like (lesson checkride-what-the-oral-is-really-like). Modes: 'ask' (the
   examiner can't yet tell whether you meet the standard on a Task, with a question mark), 'solved' (the same: you
   repeat that Task or part of it, and teaching is crossed out), 'plan' (the plan of action: every required Area and
   Task, scenarios tying them together, given in English, ground before flight), 'kinds' (a describe or explain
   question beside a scenario question), 'reach' (what must be tested from a Task, inside its references), 'flow'
   (ground portion then flight portion, questions the whole way, problems and emergencies as the scenario unfolds),
   'falls' (satisfactory, uncertain, unsatisfactory and what each brings; 'reach' and 'falls' take rows and alt from
   the spec when it has them), 'trap' (the lesson's trap rows, belief
   beside fact). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap'. */
FIG.or_oral = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const chip = (cx, y, w, t, col) => R(cx - w / 2, y, w, 24, `k-none s-${col}`, 6, ' stroke-width="1.6"')
    + T(cx, y + 17, t, `am z14 w7 k-${col}`);

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += card(6, 6, 348, 96);
    b += T(20, 30, 'One Task, on the oral', 'z15 w8');
    b += T(20, 56, 'Your answers so far', 'z14 k-muted');
    b += R(20, 66, 220, 16, 'k-none s-line', 5, ' stroke-width="1.2"') + R(20, 66, 120, 16, 'k-amberlo', 5);
    b += T(260, 80, 'Clear?', 'z14 w8 k-amber');
    if (!ok) {
      b += T(320, 84, '?', 'am z40 w8 k-amber');
      b += T(180, 130, 'The examiner can’t tell yet.', 'am z14 w8');
      b += T(180, 150, 'What happens next?', 'am z14 w7');
      return { vb: [360, 162], body: b, alt: 'One Task on the oral. A bar shows your answers so far, only partly filled, marked Clear? with a question mark. The examiner can’t tell yet whether you meet the standard. What happens next?' };
    }
    b += arrow(180, 106, 180, 128, 'green', 2.4, 9);
    b += card(6, 132, 348, 40, 'k-none s-green');
    b += T(180, 158, 'Repeat that Task, or part of it', 'am z15 w8 k-green');
    b += R(96, 186, 168, 24, 'k-none s-line', 6, ' stroke-width="1.2"') + T(180, 203, 'Teach it first', 'am z14 k-muted');
    b += L(100, 198, 260, 198, 's-red', 2);
    b += T(180, 232, 'No instruction or practice on the test', 'am z14 w7');
    return { vb: [360, 244], body: b, alt: 'The same Task, solved. An arrow leads from the unclear answers to: repeat that Task, or part of it. A chip that says teach it first is crossed out, because instruction and practice are not permitted during the test.' };
  }

  if (mode === 'plan') {
    b += card(6, 6, 348, 178);
    b += T(20, 30, 'Plan of action', 'z15 w8') + T(340, 30, 'In English', 'ae z14 w7 k-cyan');
    b += T(20, 54, 'Every required Area and Task', 'z14 k-muted');
    const tasks = [['Preflight', 58], ['Airspace', 140], ['Navigation', 226], ['Emergency', 306]];
    tasks.forEach(([t, cx]) => { b += chip(cx, 70, 76, t, 'amber'); });
    b += R(20, 108, 320, 26, 'k-greenlo', 6) + T(180, 126, 'Scenario: one flight ties them together', 'am z14 w8');
    tasks.forEach(([, cx]) => { b += L(cx, 94, cx, 108, 's-green', 1.6); });
    b += T(180, 160, 'As many Tasks as possible in it', 'am z14 w7 k-green');
    b += T(90, 212, 'Ground portion', 'am z15 w8') + arrow(160, 207, 200, 207, 'muted', 1.8, 8) + T(270, 212, 'Flight portion', 'am z15 w8');
    b += T(180, 236, 'Pass the ground portion to go on', 'am z14 w7');
    return { vb: [360, 248], body: b, alt: 'The examiner’s plan of action, given in English. It covers every required Area of Operation and Task, shown as chips such as preflight, airspace, navigation and an emergency. A scenario band under them ties as many Tasks as possible into one flight. Below it, the ground portion leads to the flight portion, and you pass the ground portion to go on.' };
  }

  if (mode === 'kinds') {
    b += card(8, 8, 166, 170);
    b += T(91, 32, 'Describe or explain', 'am z14 w8');
    b += T(91, 70, '“How does it', 'am z15 w7') + T(91, 90, 'work?”', 'am z15 w7');
    b += T(91, 134, 'Say it in your', 'am z14 k-muted') + T(91, 152, 'own words', 'am z14 k-muted');
    b += card(186, 8, 166, 170, 'k-none s-green');
    b += T(269, 32, 'Scenario', 'am z14 w8 k-green');
    b += T(269, 64, '“Here is the', 'am z15 w7') + T(269, 84, 'situation.', 'am z15 w7') + T(269, 104, 'What now?”', 'am z15 w7');
    b += T(269, 134, 'Apply and correlate', 'am z14 w8 k-green') + T(269, 152, 'what you know', 'am z14 w8 k-green');
    b += T(180, 202, 'Rote recall only where it fits', 'am z14 w7');
    return { vb: [360, 214], body: b, alt: 'Two cards. A describe or explain question, how does it work, where you say it in your own words. A scenario question, here is the situation, what now, where you apply and correlate what you know. Rote recall is used only where it fits.' };
  }

  if (mode === 'reach') {
    b += card(6, 6, 348, 210, 'k-none s-line');
    b += T(180, 28, 'The Task’s references', 'am z14 w8 k-muted');
    b += T(180, 46, 'Questions can reach any of it', 'am z14 k-muted');
    b += card(30, 60, 300, 138, 'k-card s-amber');
    b += T(180, 84, 'Must be tested', 'am z15 w8 k-amber');
    const rows = Array.isArray(f.rows) ? f.rows : [['At least one', 'knowledge element'], ['At least one', 'risk element'],
      ['Every', 'skill element'], ['Anything you', 'missed on the test']];
    rows.forEach(([a, c], i) => {
      const y = 110 + i * 22;
      b += T(150, y, a, 'ae z14 w8') + T(158, y, c, 'z14');
    });
    return { vb: [360, 222], body: b, alt: f.alt || 'An inner box marked must be tested: at least one knowledge element, at least one risk element, every skill element unless the Task notes otherwise, and anything you missed on the knowledge test. Around it, an outer box: the Task’s references, which the questions can reach.' };
  }

  if (mode === 'flow') {
    b += card(6, 20, 150, 70) + T(81, 50, 'Ground', 'am z15 w8') + T(81, 70, 'portion', 'am z15 w8');
    b += arrow(160, 55, 196, 55, 'muted', 1.8, 8);
    b += card(204, 20, 150, 70) + T(279, 50, 'Flight', 'am z15 w8') + T(279, 70, 'portion', 'am z15 w8');
    b += R(6, 100, 348, 26, 'k-greenlo', 6) + T(180, 118, 'Questions the whole way', 'am z14 w8');
    const ev = [['Problems', 'introduced', 60], ['Emergencies', 'simulated', 180], ['Questions', 'in flight', 300]];
    ev.forEach(([a, c, cx]) => {
      b += L(cx, 132, cx, 146, 's-amber', 1.6) + Ci(cx, 150, 4, 'k-amber');
      b += T(cx, 172, a, 'am z14 w8 k-amber') + T(cx, 190, c, 'am z14');
    });
    b += T(180, 220, 'The plan can change, pause and resume', 'am z14 w7');
    return { vb: [360, 232], body: b, alt: 'The ground portion leads to the flight portion. A band under both says questions continue the whole way. As the scenario unfolds, the examiner introduces problems, simulates emergencies and asks questions in flight. The plan can change, and a scenario can pause and resume.' };
  }

  if (mode === 'falls') {
    const rows = Array.isArray(f.rows) ? f.rows : [['Satisfactory', 'Credit for the Task', 'green'],
      ['Uncertain', 'Repeat it, or part of it', 'amber'], ['Below standard', 'Task and Area fail', 'red']];
    rows.forEach(([a, c, col], i) => {
      const y = 8 + i * 52;
      b += R(6, y, 348, 44, `k-none s-${col === 'red' ? 'line' : col}`, 8, ' stroke-width="1.4"');
      b += T(20, y + 28, a, `z15 w8 k-${col}`);
      b += arrow(150, y + 23, 176, y + 23, 'muted', 1.6, 7);
      b += T(340, y + 28, c, 'ae z14 w7');
    });
    b += T(180, 186, 'All Tasks passed: a temporary certificate', 'am z14 w7 k-green');
    b += T(180, 206, 'A failed Task: a Notice of Disapproval', 'am z14 w7');
    return { vb: [360, 218], body: b, alt: f.alt || 'Three rows. Satisfactory brings credit for the Task. Uncertain means you repeat it, or part of it. Below the standard, the Task and its Area of Operation fail. All Tasks passed brings a temporary certificate, and a failed Task brings a Notice of Disapproval.' };
  }

  /* trap: the lesson's rows, belief on the left and fact on the right */
  const rows = Array.isArray(f.rows) ? f.rows : [];
  let y = 8, alt = [];
  b += T(91, y + 16, 'You think', 'am z14 w8 k-muted') + T(269, y + 16, 'On the test', 'am z14 w8 k-green');
  y += 28;
  rows.forEach(([l, r]) => {
    const ll = wrapT(l, 150, 14), rl = wrapT(r, 150, 14, true);
    const h = Math.max(ll.length, rl.length) * 18 + 16;
    b += R(8, y, 166, h, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += R(186, y, 166, h, 'k-none s-green', 8, ' stroke-width="1.2"');
    ll.forEach((t, i) => { b += T(91, y + 22 + i * 18, t, 'am z14'); });
    rl.forEach((t, i) => { b += T(269, y + 22 + i * 18, t, 'am z14 w7'); });
    alt.push(`${l}. ${r}.`);
    y += h + 8;
  });
  return { vb: [360, y], body: b, alt: 'Beliefs beside what happens on the test. ' + alt.join(' ') };
};
}
/* ---- content/school/_fig/pc_path.js ---- */
{
/* FIG.pc_path: pilot certificates and the path to private pilot (lesson pilot-certificates-and-the-path). Modes:
   'ask' (a logbook with 40 hours, 35 with an instructor and 5 solo, and the checkride with a question mark), 'solved'
   (the 40 hour minimum as a bar, at least 20 with an instructor and 10 solo, beside the logbook's 5 solo hours, 5 short),
   'ccl' (category, class and type as nested boxes), 'solo' (the student pilot's solo limits),
   'path' (the private pilot steps in order), 'hours' (the training and solo items inside the 40 hours),
   'code' (PA.I.A.K1 taken apart). The trap passes the lesson's trap object, which has rows: with no mode it draws
   'trap' (two cards, one per row). */
FIG.pc_path = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask') {
    b += card(6, 8, 210, 160);
    b += T(111, 32, 'Your logbook', 'am z15 w8');
    const rows = [['Total flight time', '40 h'], ['With an instructor', '35 h'], ['Solo', '5 h']];
    rows.forEach(([k, v], i) => {
      const y = 66 + i * 34;
      b += T(20, y, k, 'z14') + T(202, y, v, 'ae z15 w8 mono');
      if (i < 2) b += L(20, y + 12, 202, y + 12, 's-line', 1);
    });
    b += arrow(222, 88, 248, 88, 'muted', 1.8, 7);
    b += card(254, 8, 100, 160);
    b += T(304, 32, 'Checkride', 'am z15 w8');
    b += T(304, 110, '?', 'am z40 w8 k-amber');
    b += T(180, 196, 'Enough flight time to apply?', 'am z14 w7');
    return { vb: [360, 208], body: b, alt: 'A logbook shows 40 hours of total flight time: 35 hours with an instructor and 5 hours solo. An arrow points to the checkride, with a question mark: is that enough flight time to apply?' };
  }

  if (mode === 'solved') {
    const x0 = 14, W = 332, k = W / 40;
    b += T(180, 22, 'The part 61 minimum, 40 hours', 'am z14 w8');
    b += R(x0, 32, 20 * k, 30, 'k-greenlo s-green', 4, ' stroke-width="1.4"') + T(x0 + 10 * k, 52, '20 h instructor', 'am z14 w8');
    b += R(x0 + 20 * k, 32, 10 * k, 30, 'k-sblo s-sblue', 4, ' stroke-width="1.4"') + T(x0 + 25 * k, 52, '10 h solo', 'am z14 w8');
    b += R(x0 + 30 * k, 32, 10 * k, 30, 'k-card s-line', 4, ' stroke-width="1.2"') + T(x0 + 35 * k, 52, 'either', 'am z14 k-muted');
    b += T(180, 100, 'Your logbook', 'am z14 w8');
    b += R(x0, 110, 35 * k, 30, 'k-greenlo s-green', 4, ' stroke-width="1.4"') + T(x0 + 17.5 * k, 130, '35 h instructor', 'am z14 w8');
    b += R(x0 + 35 * k, 110, 5 * k, 30, 'k-sblo s-sblue', 4, ' stroke-width="1.4"') + T(x0 + 37.5 * k, 130, '5', 'am z14 w8');
    b += R(x0 + 30 * k, 148, 5 * k, 22, 'k-none s-amber', 4, ' stroke-width="1.6" stroke-dasharray="4 3"');
    b += T(x0 + 30 * k - 6, 164, 'Solo is 5 h short', 'ae z14 w8 k-amber');
    b += T(180, 200, 'Fly 5 more hours solo first', 'am z14 w8 k-green');
    return { vb: [360, 212], body: b, alt: 'Two bars. The part 61 minimum is 40 hours, with at least 20 hours of instructor training and at least 10 hours of solo flight, and 10 hours that may be either. Your logbook has 35 hours with an instructor and only 5 hours solo, so solo is 5 hours short. Fly 5 more hours solo first.' };
  }

  if (mode === 'ccl') {
    b += R(6, 8, 348, 196, 'k-none s-acc', 12, ' stroke-width="1.8"');
    b += T(20, 32, 'Category', 'z15 w8 k-acc') + T(340, 32, 'Airplane', 'ae z15 w8');
    b += T(20, 52, 'A broad group of aircraft', 'z14 k-muted');
    b += R(22, 66, 316, 124, 'k-none s-green', 10, ' stroke-width="1.8"');
    b += T(36, 90, 'Class', 'z15 w8 k-green') + T(324, 90, 'Single-engine land', 'ae z15 w8');
    b += T(36, 110, 'Similar operating characteristics', 'z14 k-muted');
    b += R(38, 124, 284, 54, 'k-none s-amber', 8, ' stroke-width="1.8"');
    b += T(52, 148, 'Type', 'z15 w8 k-amber') + T(308, 148, 'One make and model', 'ae z15 w8');
    b += T(52, 167, 'Type ratings: large aircraft, jets', 'z14 k-muted');
    return { vb: [360, 212], body: b, alt: 'Three nested boxes. The outer box is the category, a broad group of aircraft, such as airplane. Inside it is the class, aircraft with similar operating characteristics, such as single-engine land. Inside that is the type, one make and basic model. Type ratings exist for large aircraft and turbojet-powered airplanes.' };
  }

  if (mode === 'solo') {
    const rows = [['Passengers', 'Not carried'], ['Pay or hire', 'Never'], ['A business trip', 'Not allowed'],
      ['Visibility by day', 'At least 3 SM'], ['Visibility at night', 'At least 5 SM'], ['The surface', 'Kept in sight']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 36, ok = i >= 3;
      b += card(8, y, 344, 30);
      b += T(22, y + 20, k, 'z14 w7') + T(306, y + 20, v, `ae z14 w8${ok ? ' k-green' : ' k-amber'}`);
      b += Ci(330, y + 15, 7, ok ? 'k-green' : 'k-amber');
    });
    b += T(180, 236, 'A student pilot in command, solo', 'am z14 k-muted');
    return { vb: [360, 246], body: b, alt: 'Six rows for a student pilot acting as pilot in command. No passengers. Never for pay or hire. Not in furtherance of a business. At least 3 statute miles of visibility by day and 5 at night. The surface kept in sight.' };
  }

  if (mode === 'path') {
    const steps = [['Student pilot certificate', 'age 16 for an airplane'], ['Ground training', 'or home study'],
      ['Endorsement', 'prepared for the test'], ['Knowledge test', 'passed'], ['Flight training', 'and the 40 hours'],
      ['Endorsement', 'prepared for the checkride'], ['Practical test', 'the checkride']];
    steps.forEach(([n, note], i) => {
      const y = 30 + i * 28, hi = n === 'Endorsement';
      if (hi) b += R(4, y - 20, 352, 28, 'k-greenlo', 6);
      b += Ci(22, y - 5, 10, hi ? 'k-green' : 'k-acc') + T(22, y, String(i + 1), 'am z14 w8 k-on');
      b += T(42, y, n, 'z15 w7') + T(352, y, note, `ae z14${hi ? ' w8' : ' k-muted'}`);
    });
    b += T(180, 230, 'Age 17 for a private certificate, airplane', 'am z14 w8 k-green');
    return { vb: [360, 242], body: b, alt: 'The path in seven numbered steps. A student pilot certificate, at 16 for an airplane. Ground training or home study. An endorsement that you are prepared for the knowledge test. The knowledge test, passed. Flight training and the 40 hours. An endorsement that you are prepared for the checkride. The practical test, the checkride. You must be 17 for a private certificate with an airplane rating.' };
  }

  if (mode === 'hours') {
    const half = (x, title, col, items) => {
      let s = R(x, 8, 170, 186, `k-none s-${col}`, 10, ' stroke-width="1.6"');
      s += T(x + 85, 32, title, `am z15 w8 k-${col}`);
      items.forEach((t, i) => { s += T(x + 14, 62 + i * 30, t, 'z14'); });
      return s;
    };
    b += half(6, '20 h instructor', 'green', ['3 h cross-country', '3 h at night', '3 h on instruments', '3 h test prep']);
    b += half(184, '10 h solo', 'sblue', ['5 h cross-country', 'One trip of 150 NM', '3 towered landings']);
    b += T(180, 220, 'All in a single-engine airplane', 'am z14 k-muted');
    return { vb: [360, 230], body: b, alt: 'Two boxes inside the 40 hours. At least 20 hours with an instructor include 3 hours of cross-country, 3 hours at night, 3 hours on instruments and 3 hours of practical test preparation. At least 10 hours solo include 5 hours of cross-country, one trip of 150 nautical miles and 3 full-stop landings at a towered airport. All in a single-engine airplane.' };
  }

  if (mode === 'code') {
    const parts = [['PA', 'Which ACS', ''], ['I', 'Area of', 'Operation'], ['A', 'Task', ''], ['K1', 'Element', 'Knowledge 1']];
    parts.forEach(([c, l1, l2], i) => {
      const x = 12 + i * 88, last = i === 3;
      b += R(x, 20, 72, 48, last ? 'k-none s-amber' : 'k-card s-line', 8, ' stroke-width="1.6"');
      b += T(x + 36, 53, c, `am z22 w8 mono${last ? ' k-amber' : ''}`);
      if (i < 3) b += T(x + 80, 53, '.', 'am z22 w8 k-muted');
      b += T(x + 36, 92, l1, `am z14 w7${last ? ' k-amber' : ''}`) + (l2 ? T(x + 36, 110, l2, `am z14${last ? ' k-amber' : ''}`) : '');
    });
    b += T(180, 148, 'Your test report lists the code', 'am z14 w7') + T(180, 168, 'of each question you missed', 'am z14 w7');
    return { vb: [360, 180], body: b, alt: 'The code PA.I.A.K1 taken apart. PA is which ACS. I is the Area of Operation. A is the Task. K1 is the Task element, here Knowledge 1. Your knowledge test report lists the code of each question you missed.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['acc', 'amber'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 168);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 202, 'Same word, two meanings', 'am z14 w8');
  return { vb: [360, 214], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' The same word has two meanings.' };
};
}
/* ---- content/school/_fig/pd_docs.js ---- */
{
/* FIG.pd_docs: the POH and the aircraft documents (lesson poh-and-aircraft-documents). Modes:
   'ask' (what is in the airplane, the logbooks at the office, and a question mark), 'solved' (the same, answered:
   the logbooks are not normally kept aboard), 'docs' (each document and where it is kept), 'dates' (the registration's
   seven years beside the airworthiness certificate's open end), 'poh' (the nine sections, and the title page's serial
   number and registration), 'asi' (the airspeed indicator's red line and arcs), 'certs' (standard and special
   airworthiness certificates). The trap passes the lesson's trap object, which has rows: with no mode it draws
   'trap' (two cards, one per row). */
FIG.pd_docs = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const aboard = ['Airworthiness certificate', 'Registration certificate', 'POH for this airplane', 'Weight and balance data'];

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    b += card(6, 8, 222, 172);
    b += T(117, 32, 'In the airplane', 'am z15 w8');
    aboard.forEach((t, i) => {
      const y = 66 + i * 32;
      b += T(18, y, t, 'z14');
      if (ok) b += Ci(212, y - 5, 6, 'k-green');
      if (i < 3) b += L(18, y + 12, 216, y + 12, 's-line', 1);
    });
    b += card(236, 8, 118, 172, ok ? 'k-none s-green' : 'k-card s-line');
    b += T(295, 32, 'At the office', 'am z15 w8');
    b += T(295, 66, 'Airframe and', 'am z14') + T(295, 85, 'engine logbooks', 'am z14');
    if (ok) {
      b += T(295, 122, 'Not normally', 'am z14 w8 k-green') + T(295, 141, 'kept aboard', 'am z14 w8 k-green');
    } else {
      b += T(295, 145, '?', 'am z40 w8 k-amber');
    }
    if (ok) {
      b += T(180, 204, 'Review the logbooks before the flight', 'am z14 w8 k-green');
      return { vb: [360, 216], body: b, alt: 'In the airplane, each with a check: the airworthiness certificate, the registration certificate, the POH for this airplane and the weight and balance data. At the office, the airframe and engine logbooks, which are not normally kept aboard. Review the logbooks before the flight.' };
    }
    b += T(180, 204, 'Must the logbooks be aboard too?', 'am z14 w7');
    return { vb: [360, 216], body: b, alt: 'In the airplane: the airworthiness certificate, the registration certificate, the POH for this airplane and the weight and balance data. At the office: the airframe and engine logbooks, with a question mark. Must the logbooks be aboard too?' };
  }

  if (mode === 'docs') {
    const rows = [['Airworthiness certificate', 'Displayed at the cabin entrance', 1], ['Registration certificate', 'Aboard, issued to the owner', 1],
      ['Operating limitations', 'POH, markings and placards', 1], ['Weight and balance data', 'Current, and aboard', 1],
      ['Airframe and engine logbooks', 'Not normally aboard', 0]];
    rows.forEach(([k, v, on], i) => {
      const y = 8 + i * 46;
      b += card(8, y, 344, 40, on ? 'k-card s-line' : 'k-none s-amber');
      b += T(22, y + 17, k, 'z14 w8') + T(22, y + 34, v, `z14${on ? ' k-muted' : ' k-amber'}`);
      b += Ci(330, y + 20, 7, on ? 'k-green' : 'k-amber');
    });
    return { vb: [360, 240], body: b, alt: 'Five rows. The airworthiness certificate is displayed at the cabin entrance. The registration certificate is aboard, issued to the owner. The operating limitations are in the POH, markings and placards. The weight and balance data is current and aboard. The airframe and engine logbooks are not normally aboard.' };
  }

  if (mode === 'dates') {
    b += T(14, 26, 'Registration certificate', 'z15 w8');
    b += R(14, 38, 332, 22, 'k-sblo s-sblue', 4, ' stroke-width="1.4"');
    b += R(302, 38, 44, 22, 'k-amberlo s-amber', 4, ' stroke-width="1.4"');
    b += T(14, 80, 'Issued Mar 10, 2020', 'z14') + T(346, 80, 'Expires Mar 31, 2027', 'ae z14 w8');
    b += T(346, 99, 'Renew in the last 6 months', 'ae z14 k-amber');
    b += T(14, 140, 'Airworthiness certificate', 'z15 w8');
    b += R(14, 152, 300, 22, 'k-greenlo s-green', 4, ' stroke-width="1.4"');
    b += arrow(314, 163, 348, 163, 'green', 2.4, 9);
    b += T(14, 194, 'No end date while it is maintained', 'z14') + T(14, 213, 'under parts 43 and 91 and registered', 'z14');
    b += T(14, 232, 'in the United States', 'z14');
    return { vb: [360, 244], body: b, alt: 'Two bars. The registration certificate, issued March 10, 2020, expires March 31, 2027, seven years after the last day of the month it was issued, and it can be renewed in its last 6 months. The airworthiness certificate has no end date while the airplane is maintained under parts 43 and 91 and registered in the United States.' };
  }

  if (mode === 'poh') {
    const secs = ['General', 'Limitations', 'Emergency procedures', 'Normal procedures', 'Performance', 'Weight and balance',
      'Systems description', 'Handling and service', 'Supplements'];
    secs.forEach((t, i) => {
      const y = 10 + i * 23, hi = i === 1, red = i === 2;
      if (hi) b += R(6, y - 2, 214, 22, 'k-greenlo', 6);
      b += R(10, y, 22, 18, red ? 'k-red' : 'k-card s-line', 4, ' stroke-width="1.2"');
      b += T(21, y + 14, String(i + 1), `am z14 w8${red ? ' k-bg' : ''}`);
      b += T(40, y + 14, t, `z14${hi ? ' w8' : ''}`);
    });
    b += card(232, 10, 122, 112);
    b += T(293, 34, 'Title page', 'am z15 w8');
    b += T(293, 62, 'Serial number', 'am z14') + T(293, 84, 'Registration', 'am z14');
    b += T(293, 108, 'N12345', 'am z14 w8 mono');
    b += T(293, 152, 'Neither shown?', 'am z14 w8 k-amber') + T(293, 171, 'Study only', 'am z14 w8 k-amber');
    return { vb: [360, 222], body: b, alt: 'The nine sections of a POH, numbered: general, limitations, emergency procedures with a red tab, normal procedures, performance, weight and balance, systems description, handling and service, and supplements. Limitations, section 2, is highlighted. Beside them, the title page shows the serial number and registration. A manual with neither is for study only.' };
  }

  if (mode === 'asi') {
    const cx = 100, cy = 112, deg = t => 120 + 300 * t;
    const pt = (r, t) => { const a = deg(t) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const arc = (r, t1, t2, cls, w) => {
      const [x1, y1] = pt(r, t1), [x2, y2] = pt(r, t2), big = (t2 - t1) * 300 > 180 ? 1 : 0;
      return P(`M${f1(x1)} ${f1(y1)} A${r} ${r} 0 ${big} 1 ${f1(x2)} ${f1(y2)}`, cls, ` stroke-width="${w}"`);
    };
    b += Ci(cx, cy, 92, 'k-card s-line', ' stroke-width="1.6"');
    b += arc(64, 0.08, 0.38, 'k-none s-ink', 9) + arc(64, 0.08, 0.38, 'k-none s-line', 6);
    b += arc(78, 0.15, 0.62, 'k-none s-green', 9);
    b += arc(78, 0.62, 0.82, 'k-none s-amber', 9);
    const [rx1, ry1] = pt(56, 0.82), [rx2, ry2] = pt(88, 0.82);
    b += L(rx1, ry1, rx2, ry2, 's-red', 4);
    const [nx, ny] = pt(52, 0.48);
    b += L(cx, cy, nx, ny, 's-ink', 3, ' stroke-linecap="round"') + Ci(cx, cy, 5, 'k-ink');
    b += T(cx, cy + 40, 'AIRSPEED', 'am z14 w7 k-muted');
    const leg = [['s-red', 'Red line', 'VNE, never exceed'], ['s-amber', 'Yellow arc', 'Caution, smooth air'],
      ['s-green', 'Green arc', 'Normal operating'], ['s-ink', 'White arc', 'Flaps, VS0 to VFE']];
    leg.forEach(([c, n, t], i) => {
      const y = 30 + i * 50;
      b += L(202, y - 5, 216, y - 5, c, 6);
      b += T(222, y, n, 'z14 w8') + T(222, y + 19, t, 'z14 k-muted');
    });
    return { vb: [360, 216], body: b, alt: 'An airspeed indicator. A white arc runs low on the dial, the flap operating range from VS0 to VFE. A green arc is the normal operating range. A yellow arc above it is for smooth air only, with caution. A red line marks VNE, the never-exceed speed.' };
  }

  if (mode === 'certs') {
    const half = (x, title, sub, cls, ink, items) => {
      let s = R(x, 8, 166, 214, cls, 10, ' stroke-width="1.6"');
      s += T(x + 83, 34, title, `am z16 w8 ${ink}`) + T(x + 83, 54, sub, 'am z14 k-muted');
      s += L(x + 14, 66, x + 152, 66, 's-line', 1);
      items.forEach((t, i) => { s += T(x + 16, 90 + i * 21, t, 'z14'); });
      return s;
    };
    b += half(8, 'Standard', 'white', 'k-card s-ink', 'k-ink', ['Normal', 'Utility', 'Acrobatic', 'Commuter', 'Transport']);
    b += half(186, 'Special', 'pink', 'k-pinklo s-pink', 'k-pink', ['Primary', 'Restricted', 'Limited', 'Light-sport', 'Provisional', 'Experimental', 'Special flight permit']);
    return { vb: [360, 230], body: b, alt: 'Two certificates. The standard airworthiness certificate is white, for the normal, utility, acrobatic, commuter and transport categories. The special airworthiness certificate is pink, for primary, restricted, limited, light-sport and provisional aircraft, experimental aircraft and special flight permits.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Fly by the one with your serial number', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Fly by the one with your serial number.' };
};
}
/* ---- content/school/_fig/pf_walk.js ---- */
{
/* FIG.pf_walk: the preflight inspection (lesson preflight-inspection). Modes: 'ask' (a first fuel sample from a tank
   sump with beads at the bottom of the jar, and a question mark), 'solved' (the same, answered: three samples in a row
   until no water shows), 'records' (the airworthiness status checked before the walkaround, and the papers aboard),
   'cabin' (six cabin and flight deck items with the sign of a defect in each), 'structure' (a wing panel with its
   leading edge, two spar lines and a rivet with black oxide around its head), 'fuel' (four sample jars, one per fuel,
   in its dye color), 'gear' (six items outside: struts, tires, spinner, blades, inside the cowling, the pitot tube).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.pf_walk = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* a sample jar: x, y its top left, fill class, how many beads of water at the bottom */
  const jar = (x, y, w, h, fill, beads) => {
    let s = R(x, y + 14, w, h - 14, fill, 8, '');
    s += R(x, y, w, h, 'k-none s-ink', 8, ' stroke-width="2"');
    for (let i = 0; i < beads; i++) {
      s += Ci(x + 12 + (i % 4) * ((w - 24) / 3), y + h - 10 - Math.floor(i / 4) * 10, 4.2, 'k-card s-ink', ' stroke-width="1.4"');
    }
    return s;
  };
  /* a grid of small cards: [title, sign], two across */
  const grid = (items, top, cls) => {
    let s = '';
    items.forEach(([h, t], i) => {
      const x = 8 + (i % 2) * 176, y = top + Math.floor(i / 2) * 62;
      s += card(x, y, 168, 54, cls);
      s += T(x + 84, y + 22, h, 'am z14 w8') + T(x + 84, y + 42, t, 'am z14 k-muted');
    });
    return s;
  };

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    if (!ok) {
      b += jar(44, 24, 84, 150, 'k-sblo', 6);
      b += T(86, 196, 'First sample', 'am z14 w8');
      b += arrow(190, 156, 136, 160, 'amber', 2, 8);
      b += T(268, 140, 'Beads at the bottom', 'am z14 w8 k-amber');
      b += card(196, 24, 156, 92);
      b += T(274, 48, 'Left tank sump', 'am z14 w8');
      b += T(274, 100, '?', 'am z40 w8 k-amber');
      return { vb: [360, 210], body: b, alt: 'A jar holds the first fuel sample from the left tank sump. It is blue, with clear beads at the bottom of the jar, and a question mark asks what to do next.' };
    }
    [[6, 'First'], [3, 'Second'], [0, 'Third']].forEach(([n, t], i) => {
      const x = 22 + i * 116;
      b += jar(x, 24, 84, 130, 'k-sblo', n);
      b += T(x + 42, 176, t, 'am z14 w8');
      if (i < 2) b += arrow(x + 90, 90, x + 110, 90, 'ink', 2, 7);
    });
    b += T(296, 196, 'No water left', 'am z14 w8 k-green');
    b += T(64, 196, 'Water sinks', 'am z14 k-muted');
    return { vb: [360, 210], body: b, alt: 'Three fuel samples in a row. The first has six beads of water at the bottom, the second has three and the third has none. Water sinks to the bottom, and sampling goes on until no water is left.' };
  }

  if (mode === 'records') {
    /* f.rows, when the spec gives them, replaces the five status rows ([item, interval]) */
    const rows = f.rows || [['Annual', '12 calendar months'], ['100-hour', 'If flown for hire'], ['Transponder', '24 calendar months'],
      ['ELT', '12 calendar months'], ['ADs, parts, inoperative', 'Status current']];
    b += T(14, 22, 'Airworthiness status', 'z15 w8') + T(346, 22, 'From the logbooks', 'ae z14 k-muted');
    rows.forEach(([k, v], i) => {
      const y = 32 + i * 34;
      b += card(8, y, 344, 28);
      b += T(20, y + 19, k, 'z14 w8') + T(340, y + 19, v, 'ae z14 k-muted');
    });
    b += card(8, 208, 344, 74, 'k-none s-green');
    b += T(20, 230, 'Aboard the airplane', 'z14 w8 k-green');
    b += T(20, 252, 'Airworthiness and registration certificates', 'z14');
    b += T(20, 272, 'Limitations, weight and balance data', 'z14');
    return { vb: [360, 290], body: b, alt: 'The airworthiness status, from the logbooks: the annual within 12 calendar months, the 100-hour if the airplane is flown for hire, the transponder within 24 calendar months, the ELT within 12 calendar months, and the status of ADs, life limited parts and inoperative equipment. Below, aboard the airplane: the airworthiness and registration certificates, the operating limitations and the weight and balance data.' };
  }

  if (mode === 'cabin') {
    b += grid([['Cabin door', 'Latches smoothly'], ['Belts, harnesses', 'No fraying'], ['Seats', 'Rail holes not oval'],
      ['Windows', 'Clean, no crazing'], ['Fuel selector', 'Every position'], ['Wet compass', 'Clear, full of fluid']], 8);
    return { vb: [360, 194], body: b, alt: 'Six cabin and flight deck items. The cabin door latches smoothly. Belts and harnesses show no fraying. The seat rail holes are not worn oval. The windows are clean, with no crazing. The fuel selector works in every position. The wet compass is clear and full of fluid.' };
  }

  if (mode === 'structure') {
    b += R(20, 30, 320, 96, 'k-card s-line', 6, ' stroke-width="1.4"');
    b += L(20, 30, 340, 30, 's-amber', 4);
    b += T(180, 20, 'Leading edge', 'am z14 w8 k-amber');
    [58, 98].forEach(y => { for (let x = 34; x <= 326; x += 14) b += Ci(x, y, 2, 'k-muted'); });
    b += Ci(188, 58, 6, 'k-ink') + Ci(188, 58, 10, 'k-none s-red', ' stroke-width="2"');
    b += T(180, 150, 'Spar lines run across the wing', 'am z14 w8');
    b += L(188, 68, 250, 168, 's-red', 1.6);
    b += card(8, 176, 344, 56, 'k-none s-red');
    b += T(180, 200, 'Black oxide around a rivet head', 'am z14 w8 k-red');
    b += T(180, 220, 'The rivet is working loose', 'am z14');
    b += T(180, 254, 'Look for ripples, dents and waves', 'am z14 k-muted');
    return { vb: [360, 266], body: b, alt: 'A wing panel with its leading edge marked along the front. Two spar lines of rivets run across the wing. One rivet has black oxide around its head, which shows the rivet is working loose. Along the spar lines, look for ripples, dents and waves.' };
  }

  if (mode === 'fuel') {
    [['k-redlo', '80/87', 'Red'], ['k-sblo', '100LL', 'Blue'], ['k-greenlo', '100/130', 'Green'], ['k-amberlo', 'Jet fuel', 'Straw']]
      .forEach(([cls, g, c], i) => {
        const x = 18 + i * 86;
        b += jar(x, 14, 66, 112, cls, 0);
        b += T(x + 33, 150, g, 'am z14 w8') + T(x + 33, 172, c, 'am z14 k-muted');
      });
    b += card(8, 188, 344, 50, 'k-none s-amber');
    b += T(180, 218, 'Never a lower grade than required', 'am z14 w8 k-amber');
    return { vb: [360, 246], body: b, alt: 'Four fuel sample jars. Avgas 80/87 is dyed red, 100LL blue and 100/130 green. Jet fuel is clear or straw colored. Never use a lower grade than the engine requires.' };
  }

  if (mode === 'gear') {
    b += grid([['Gear struts', 'Any leak is out'], ['Tires', 'No cords, cuts'], ['Spinner', 'No cracks, dents'],
      ['Propeller blades', 'No nicks, erosion'], ['Inside the cowling', 'No nests or rags'], ['Pitot tube', 'Both openings clear']], 8);
    return { vb: [360, 194], body: b, alt: 'Six items outside. The gear struts: any leaking fluid is unacceptable. The tires: no visible cords or cuts. The spinner: no cracks or dents. The propeller blades: no nicks or erosion. Inside the cowling: no bird nests or rags. The pitot tube: both openings clear.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 196, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 116 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 228, 'Look into each tank before you fly', 'am z14 w8');
  return { vb: [360, 240], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Look into each tank before you fly.' };
};
}
/* ---- content/school/_fig/pp_priv.js ---- */
{
/* FIG.pp_priv: private pilot privileges and limitations (lesson private-pilot-privileges-and-limitations). Modes:
   'ask' (your employer pays you for the day and you fly a rented airplane to a client meeting, with a question mark),
   'solved' (the two conditions of 61.113(b), both met), 'share' (four people split fuel, oil, airport fees and rental
   in equal shares, the pilot's share at least one of them), 'exc' (the business, charity, search and sales exceptions),
   'end' (the airplanes that need more training: type rating, complex, high performance, tailwheel, pressurized),
   'tow' (towing a glider: the pilot's experience and the recent tows), 'pic' (the pilot in command's final authority
   and the emergency deviation). The trap passes the lesson's trap object, which has rows: with no mode it draws
   'trap' (two cards, one per row). */
FIG.pp_priv = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const rows2 = (items, y0, rh, colOf) => {
    let s = '';
    items.forEach(([h, t], i) => {
      const y = y0 + i * rh, col = colOf ? colOf(i) : 'acc';
      s += card(8, y, 344, rh - 8);
      s += R(8, y, 6, rh - 8, `k-${col}`, 3);
      s += T(24, y + 20, h, `z15 w8 k-${col}`) + T(24, y + 40, t, 'z14');
    });
    return s;
  };

  if (mode === 'ask') {
    b += card(6, 8, 104, 118);
    b += T(58, 34, 'Employer', 'am z14 w8') + T(58, 64, 'Pays you', 'am z14') + T(58, 84, 'for the day', 'am z14');
    b += arrow(114, 66, 136, 66, 'muted', 1.8, 7);
    b += card(140, 8, 98, 118);
    b += T(189, 34, 'You fly', 'am z14 w8') + T(189, 64, 'A rented', 'am z14') + T(189, 84, 'airplane', 'am z14');
    b += arrow(242, 66, 264, 66, 'muted', 1.8, 7);
    b += card(268, 8, 86, 118);
    b += T(311, 34, 'Client', 'am z14 w8') + T(311, 54, 'meeting', 'am z14 w8') + T(311, 104, '?', 'am z40 w8 k-amber');
    b += T(180, 156, 'No passengers, no cargo for hire', 'am z14 k-muted');
    b += T(180, 184, 'Legal for a private pilot?', 'am z15 w8');
    return { vb: [360, 196], body: b, alt: 'Your employer pays you for the day. You fly a rented airplane to a client meeting, with no passengers and no cargo carried for hire. A question mark asks whether that is legal for a private pilot.' };
  }

  if (mode === 'solved') {
    const items = [['Only incidental to your job', 'The flight serves the business'], ['Nothing carried for hire', 'No paid passengers or property']];
    items.forEach(([h, t], i) => {
      const y = 8 + i * 62;
      b += card(8, y, 344, 54);
      b += Ci(30, y + 27, 11, 'k-greenlo s-green', ' stroke-width="1.6"') + P(`M24 ${y + 27} l4 4 l8 -9`, 'k-none s-green', ' stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"');
      b += T(52, y + 23, h, 'z15 w8') + T(52, y + 43, t, 'z14 k-muted');
    });
    b += T(180, 158, 'Both met, so it is allowed', 'am z15 w8 k-green');
    b += T(180, 180, '14 CFR 61.113(b)', 'am z14 k-muted mono');
    return { vb: [360, 192], body: b, alt: 'Two conditions, both checked. The flight is only incidental to your job. Nothing is carried for hire, no paid passengers or property. Both are met, so the flight is allowed under 14 CFR 61.113(b).' };
  }

  if (mode === 'share') {
    const x0 = 14, W = 332, q = W / 4;
    b += T(180, 22, 'Fuel, oil, airport fees, rental', 'am z15 w8');
    ['You', 'Friend', 'Friend', 'Friend'].forEach((n, i) => {
      const me = i === 0;
      b += R(x0 + i * q, 36, q, 40, me ? 'k-greenlo s-green' : 'k-card s-line', 4, ' stroke-width="1.4"');
      b += T(x0 + i * q + q / 2, 61, n, `am z14 w8${me ? ' k-green' : ''}`);
    });
    b += rvDimH(x0, x0 + q, 90, 's-green');
    b += T(x0 + q / 2, 112, 'At least', 'am z14 w8 k-green') + T(x0 + q / 2, 130, 'your share', 'am z14 w8 k-green');
    b += T(232, 112, 'The rest may be', 'am z14') + T(232, 130, 'split among them', 'am z14');
    b += R(8, 148, 344, 34, 'k-none s-amber', 8, ' stroke-width="1.6" stroke-dasharray="4 3"');
    b += T(180, 170, 'Never a fee for flying them', 'am z14 w8 k-amber');
    return { vb: [360, 192], body: b, alt: 'Four people share the fuel, oil, airport fees and rental in equal parts. You pay at least your share, and the rest may be split among your three friends. Never a fee for flying them.' };
  }

  if (mode === 'exc') {
    b += rows2([['Business flight', 'Only incidental, nothing carried for hire'], ['Charity event', '500 hours, day VFR, within 25 SM'],
      ['Search and location', 'Fuel, oil, airport fees, rental repaid'], ['Aircraft sales demo', 'A salesman with 200 hours logged']], 8, 54);
    b += T(180, 238, 'The exceptions in 14 CFR 61.113', 'am z14 k-muted');
    return { vb: [360, 250], body: b, alt: 'Four exceptions in 14 CFR 61.113. A business flight that is only incidental, with nothing carried for hire. A charity event flight, with 500 hours, day VFR and within 25 statute miles. A search and location flight, with fuel, oil, airport fees and rental repaid. An aircraft sales demonstration by a salesman with 200 hours logged.' };
  }

  if (mode === 'end') {
    /* the spec may give its own five rows (`items`, [heading, text]), footer (`foot`) and `alt` */
    const items = f.items || [['Type rating', 'Over 12,500 lb, or turbojet'], ['Complex', 'Retractable gear, flaps, pitch prop'],
      ['High performance', 'An engine over 200 horsepower'], ['Tailwheel', 'Training and an endorsement'], ['Pressurized', 'Ceiling above 25,000 feet MSL']];
    b += rows2(items.slice(0, 5), 8, 50, i => (i === 0 ? 'amber' : 'acc'));
    b += T(180, 272, f.foot || 'Each needs training and a logbook entry', 'am z14 k-muted');
    return { vb: [360, 284], body: b, alt: f.alt || 'Five kinds of airplane that need more than a private certificate. A type rating for an airplane over 12,500 pounds or a turbojet. Complex, with retractable gear, flaps and a controllable pitch propeller. High performance, with an engine over 200 horsepower. Tailwheel, with training and an endorsement. Pressurized, with a ceiling above 25,000 feet MSL. Each needs training and a logbook entry.' };
  }

  if (mode === 'tow') {
    b += sprite('c172s-side', 92, 34, 120);
    b += L(152, 40, 262, 40, 's-muted', 1.4, ' stroke-dasharray="5 4"');
    b += P('M262 40 l60 -4 l4 4 l-60 4 Z M292 38 l-6 -12 l8 0 l6 12 Z', 'k-card s-line', ' stroke-width="1.4"');
    b += T(296, 66, 'Glider', 'am z14 w8');
    const items = [['100 hours as pilot in command', 'In the tow airplane’s category and class'], ['Instructor endorsement', 'Towing, signals, bank, emergencies'],
      ['3 tows within 24 calendar months', 'Or 3 flights in a towed glider']];
    items.forEach(([h, t], i) => {
      const y = 84 + i * 50;
      b += card(8, y, 344, 42);
      b += T(20, y + 18, h, 'z14 w8') + T(20, y + 35, t, 'z14 k-muted');
    });
    return { vb: [360, 240], body: b, alt: 'An airplane tows a glider on a rope. The tow pilot needs 100 hours as pilot in command in the tow airplane’s category and class, an instructor endorsement on towing, signals, bank angles and emergencies, and 3 tows within 24 calendar months, or 3 flights in a towed glider.' };
  }

  if (mode === 'pic') {
    b += card(8, 8, 344, 56, 'k-greenlo s-green');
    b += T(180, 32, 'Pilot in command', 'am z15 w8 k-green') + T(180, 52, 'Directly responsible, final authority', 'am z14');
    b += arrow(180, 68, 180, 92, 'muted', 1.8, 7);
    b += card(8, 96, 344, 56, 'k-none s-amber');
    b += T(180, 120, 'In-flight emergency', 'am z15 w8 k-amber') + T(180, 140, 'Deviate from a rule as far as needed', 'am z14');
    b += arrow(180, 156, 180, 180, 'muted', 1.8, 7);
    b += card(8, 184, 344, 56);
    b += T(180, 208, 'If the FAA asks', 'am z15 w8') + T(180, 228, 'Send a written report', 'am z14');
    return { vb: [360, 248], body: b, alt: 'Three boxes. The pilot in command is directly responsible and the final authority. In an in-flight emergency, the pilot may deviate from a rule as far as needed. If the FAA asks, the pilot sends a written report.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['green', 'amber'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 82 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'Pay for the flying makes the difference', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Pay for the flying makes the difference.' };
};
}
/* ---- content/school/_fig/ps_alt.js ---- */
{
/* FIG.ps_alt: the altimeter, the vertical speed indicator and pitot-static failures (lesson
   altimeter-vsi-and-pitot-static-failures), built up one part at a time. Colours: sblue static pressure and cold air,
   green pitot (ram) air, the right answer and the alternate static source, amber the setting window, the calibrated leak,
   warm air and the question, red a blockage, the rest ink (never a white stroke, which vanishes in the light theme).
   Modes: 'ask' (the window still on 29.94 while the airport reports 29.69, at 2,600 feet indicated, PHAK 8-5), 'solved'
   (0.25 inch is about 250 feet, so the airplane is about 250 feet low), 'wafer' (PHAK Figure 8-2 in parts: the static
   port into the sealed case, the aneroid wafers, the linkage and the three hands), 'setting' (the Kollsman window and
   its knob, and the airplane parked overnight while the pressure falls from 29.98 to 29.68, PHAK 8-6), 'temp' (PHAK
   Figure 8-3: the same indicated altitude in cold, standard and warm air), 'vsi' (PHAK Figure 8-5 in parts: the
   diaphragm on the direct static line, the case behind the calibrated leak), 'block' (PHAK Figure 8-1 simplified, with
   what each blockage and the alternate static source do). The trap passes the lesson's trap object, which has rows: with
   no mode it draws 'trap' (a frozen altimeter and a VSI at zero beside an airspeed that drifts). */
FIG.ps_alt = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.4"');
  /* A point on a dial: deg clockwise from straight up. */
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  const dial = (cx, cy, r, n) => {
    let s = Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="1.8"');
    for (let i = 0; i < n; i++) { const d = i * 360 / n, [a, c] = pol(cx, cy, r - 2, d), [e, h] = pol(cx, cy, r - 7, d); s += L(a, c, e, h, 's-ink', 1.4); }
    return s;
  };
  const hand = (cx, cy, r, deg, w, cls) => { const [x, y] = pol(cx, cy, r, deg); return L(cx, cy, x, y, cls || 's-ink', w, ' stroke-linecap="round"'); };
  const plane = (x, y, cls) => P(`M${f1(x - 12)} ${f1(y)} L${f1(x + 12)} ${f1(y)} L${f1(x + 4)} ${f1(y - 7)} Z`, cls || 'k-ink');

  if (mode === 'ask' || mode === 'solved') {
    const ask = mode === 'ask';
    b += card(8, 10, 166, 70);
    b += card(186, 10, 166, 70, ask ? 'k-card s-amber' : 'k-card s-green');
    b += T(91, 34, 'Still in your window', 'am z14 k-muted') + T(91, 64, '29.94', 'am z22 w8 mono');
    b += T(269, 34, 'Airport reports', 'am z14 k-muted') + T(269, 64, '29.69', 'am z22 w8 mono ' + (ask ? 'k-amber' : 'k-green'));
    b += L(8, 206, 352, 206, 's-ink', 2.4);
    b += L(20, 112, 340, 112, 's-sblue', 1.8, ' stroke-dasharray="6 4"') + T(20, 104, 'Indicated 2,600 ft', 'z14 w8 k-sblue');
    if (ask) {
      b += plane(250, 112, 'k-muted') + T(276, 116, '?', 'z22 w8 k-amber');
      b += R(8, 136, 344, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 161, 'Where is the airplane really?', 'am z14 w8');
      return { vb: [360, 216], body: b, alt: 'Your altimeter window still shows 29.94, but the airport ahead reports 29.69. The altimeter reads 2,600 feet in the traffic pattern. A question asks where the airplane really is.' };
    }
    b += plane(250, 112, 'k-muted') + plane(250, 150, 'k-green');
    b += arrow(290, 116, 290, 146, 'green', 2.2, 8) + T(300, 136, '250 ft', 'z14 w8 k-green');
    b += T(20, 150, '0.25 inch x 1,000 ft', 'z14 k-muted') + T(20, 168, 'about 250 ft lower', 'z14 w8 k-green');
    b += T(180, 196, 'High to low, look out below', 'am z14 w8');
    return { vb: [360, 216], body: b, alt: 'The window shows 29.94 and the airport reports 29.69, a difference of 0.25 inch. One inch is about 1,000 feet, so the airplane flies about 250 feet below the 2,600 feet the altimeter shows. High to low, look out below.' };
  }

  if (mode === 'wafer') {
    b += T(8, 54, 'Up 1,000 ft:', 'z14 w8') + T(8, 72, 'about 1 inch', 'z14 k-muted') + T(8, 90, 'less pressure', 'z14 k-muted');
    b += R(120, 32, 232, 136, 'k-sblo s-sblue', 14, ' stroke-width="1.8"');
    b += T(236, 24, 'Sealed case full of static air', 'am z14 w7 k-muted');
    [56, 82, 108].forEach(y => { b += R(140, y, 64, 18, 'k-card s-ink', 9, ' stroke-width="1.6"'); });
    b += L(172, 74, 172, 82, 's-ink', 2) + L(172, 100, 172, 108, 's-ink', 2);
    b += T(172, 150, 'Aneroid wafers', 'am z14 w8');
    b += L(204, 91, 256, 91, 's-ink', 2) + dial(296, 92, 38, 10);
    b += hand(296, 92, 34, 72, 1.8) + hand(296, 92, 20, 216, 4.2) + hand(296, 92, 28, 0, 1.2);
    b += Ci(296, 92, 3.5, 'k-ink');
    b += Ci(24, 200, 6, 'k-card s-sblue', ' stroke-width="2"') + L(30, 200, 172, 200, 's-sblue', 4) + L(172, 200, 172, 168, 's-sblue', 4);
    b += T(36, 190, 'Static port', 'z14 w8 k-sblue');
    b += T(180, 230, 'Climb: pressure falls, the wafers expand', 'am z14');
    return { vb: [360, 240], body: b, alt: 'Inside the altimeter. A line from the static port fills a sealed case with static air. Inside sits a stack of sealed aneroid wafers. Pressure falls about 1 inch of mercury for each 1,000 feet of climb, so the wafers expand, and a linkage turns the three hands on the dial.' };
  }

  if (mode === 'setting') {
    /* win: the setting in the window (default 29.92), up: the feet the hands read above the field (default 0). */
    const win = f.win || '29.92', up = +f.up || 0;
    b += dial(90, 92, 62, 10);
    b += hand(90, 92, 56, up / 1000 * 360, 1.8) + hand(90, 92, 34, up / 10000 * 360, 4.2) + Ci(90, 92, 3.5, 'k-ink');
    /* With the hands off zero, the window sits low on the face, clear of the hundreds hand. */
    const wx = up ? 62 : 102, wy = up ? 120 : 84;
    b += R(wx, wy, 56, 20, 'k-amberlo s-amber', 4, ' stroke-width="1.6"') + T(wx + 28, wy + 15, win, 'am z14 w8 mono');
    b += Ci(90, 170, 9, 'k-mutedlo s-muted', ' stroke-width="1.6"') + T(106, 175, 'Knob', 'z14 k-muted');
    b += T(90, 204, 'Kollsman window', 'am z14 w8 k-amber');
    b += card(186, 10, 166, 196);
    b += T(269, 34, 'Parked overnight', 'am z15 w8');
    b += T(200, 64, 'Evening: 29.98', 'z14 mono') + T(200, 88, 'Morning: 29.68', 'z14 mono');
    b += T(200, 120, 'The altimeter reads', 'z14 k-muted') + T(200, 140, 'about 300 ft high', 'z14 w8 k-amber');
    b += T(200, 172, 'Set 29.68 and it', 'z14 k-muted') + T(200, 190, 'shows the field again', 'z14 w8 k-green');
    const still = f.win ? ' The window still shows ' + win + (up ? ', and the hands read ' + up + ' feet above the field.' : '.') : '';
    return { vb: [360, 216], body: b, alt: 'Left, an altimeter with its barometric setting window, the Kollsman window, and the knob at the bottom that sets it.' + still + ' Right, an airplane parked overnight while the pressure falls from 29.98 to 29.68. The altimeter reads about 300 feet high, until 29.68 is set and it shows the field elevation again.' };
  }

  if (mode === 'temp') {
    b += T(180, 18, 'The same altimeter reading in each column', 'am z14');
    [[30, 92, 'k-sblo s-sblue', '0 °C', 'Lower', 'k-sblue'], [140, 66, 'k-card s-ink', '15 °C', 'Standard', 'k-ink'], [250, 40, 'k-amberlo s-amber', '30 °C', 'Higher', 'k-amber']].forEach(([x, top, cls, t, w, tc]) => {
      b += R(x, top, 80, 200 - top, cls, 6, ' stroke-width="1.6"');
      b += plane(x + 40, top - 4, 'k-ink');
      b += T(x + 40, top + 26, w, 'am z14 w8 ' + tc);
      b += T(x + 40, 222, t, 'am z14 w8');
    });
    b += L(8, 200, 352, 200, 's-ink', 2.4);
    return { vb: [360, 232], body: b, alt: 'Three columns of air over the same ground, at 0, 15 and 30 degrees Celsius. Each airplane flies at the same indicated altitude. In the cold column it sits lowest, in the standard column at the standard height, and in the warm column highest.' };
  }

  if (mode === 'vsi') {
    b += R(130, 32, 222, 136, 'k-card s-line', 14, ' stroke-width="1.8"');
    b += T(241, 24, 'Airtight case', 'am z14 w7 k-muted');
    /* clear: the Diaphragm label right of its static line, Static port under the line, so no line crosses a label. */
    const clr = !!f.clear;
    b += R(150, 70, 50, 60, 'k-sblo s-sblue', 18, ' stroke-width="2"') + (clr ? T(183, 156, 'Diaphragm', 'z14 w8') : T(175, 152, 'Diaphragm', 'am z14 w8'));
    b += L(200, 100, 248, 100, 's-ink', 2) + dial(288, 100, 36, 8);
    b += hand(288, 100, 30, 270, 2.6) + Ci(288, 100, 3.5, 'k-ink');
    b += Ci(24, 200, 6, 'k-card s-sblue', ' stroke-width="2"') + L(30, 200, 175, 200, 's-sblue', 4) + L(175, 200, 175, 130, 's-sblue', 4);
    b += L(100, 200, 100, 120, 's-sblue', 3) + L(100, 120, 122, 120, 's-sblue', 3);
    b += R(122, 113, 16, 14, 'k-amberlo s-amber', 3, ' stroke-width="1.6"');
    b += T(8, 98, 'Calibrated', 'z14 w8 k-amber') + T(8, 114, 'leak', 'z14 w8 k-amber');
    b += T(clr ? 8 : 36, clr ? 220 : 190, 'Static port', 'z14 w8 k-sblue');
    b += T(180, clr ? 248 : 226, 'Level flight: both pressures equal, zero', 'am z14');
    return { vb: [360, clr ? 258 : 236], body: b, alt: 'Inside the vertical speed indicator. The static line feeds the diaphragm directly. A branch feeds the airtight case around it through a calibrated leak. In level flight both pressures are equal and the needle shows zero. In a climb or descent the case lags behind, and the difference moves the needle.' };
  }

  if (mode === 'block') {
    b += T(30, 24, 'Pitot tube', 'z14 w8 k-green');
    b += arrow(4, 46, 28, 46, 'green', 2.2, 8) + R(30, 40, 40, 12, 'k-card s-ink', 4, ' stroke-width="1.6"') + L(70, 46, 130, 46, 's-green', 3.5);
    [[150, 'ASI'], [220, 'ALT'], [290, 'VSI']].forEach(([x, t]) => { b += Ci(x, 46, 20, 'k-card s-ink', ' stroke-width="1.8"') + T(x, 51, t, 'am z14 w8'); });
    b += Ci(24, 104, 6, 'k-card s-sblue', ' stroke-width="2"') + L(30, 104, 322, 104, 's-sblue', 3.5);
    [150, 220, 290].forEach(x => { b += L(x, 104, x, 66, 's-sblue', 3); });
    b += L(16, 96, 32, 112, 's-red', 3) + L(32, 96, 16, 112, 's-red', 3);
    b += R(322, 96, 18, 16, 'k-greenlo s-green', 3, ' stroke-width="1.6"');
    b += T(8, 130, 'Static port', 'z14 w8 k-sblue') + T(352, 130, 'Alternate static', 'ae z14 w8 k-green');
    const rows = [['Pitot blocked, drain open', 'Airspeed falls to zero', 'k-red'], ['Static port blocked', 'Altimeter frozen, VSI zero, airspeed wrong', 'k-red'], ['Alternate static open', 'Altimeter and airspeed read a little high', 'k-green']];
    rows.forEach(([h, t, c], i) => {
      const y = 146 + i * 52;
      b += card(8, y, 344, 44) + T(20, y + 19, h, 'z14 w8 ' + c) + T(20, y + 37, t, 'z14');
    });
    return { vb: [360, 306], body: b, alt: 'The pitot-static system. The pitot tube feeds only the airspeed indicator. The static line feeds the airspeed indicator, the altimeter and the VSI, and here its port is blocked. An alternate static source valve sits at the end of the static line. With the pitot tube blocked and its drain open, the airspeed falls to zero. With the static port blocked, the altimeter freezes, the VSI shows zero and the airspeed is wrong. With the alternate static source open, the altimeter and airspeed read a little high.' };
  }

  if (mode === 'trap') {
    b += T(180, 18, 'Steady is not always level', 'am z15 w8');
    b += dial(60, 72, 38, 10) + hand(60, 72, 32, 40, 1.8) + hand(60, 72, 20, 160, 4) + Ci(60, 72, 3, 'k-ink');
    b += dial(180, 72, 38, 8) + hand(180, 72, 32, 270, 2.6) + Ci(180, 72, 3, 'k-ink');
    b += dial(300, 72, 38, 10) + hand(300, 72, 32, 120, 2.6) + Ci(300, 72, 3, 'k-ink');
    b += P('M330 34 A46 46 0 0 1 344 82', 'k-none s-amber', ' stroke-width="2.4" stroke-dasharray="4 3"');
    [[60, 'Altimeter', 'Frozen', 'k-red'], [180, 'VSI', 'Stuck at zero', 'k-red'], [300, 'Airspeed', 'Drifts', 'k-amber']].forEach(([x, t, s, c]) => {
      b += T(x, 132, t, 'am z14 w8') + T(x, 152, s, 'am z14 w8 ' + c);
    });
    return { vb: [360, 164], body: b, alt: 'Three instruments with a blocked static port. The altimeter is frozen and the VSI is stuck at zero, which looks like level flight. Only the airspeed drifts as the airplane climbs or descends.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/ra_acs.js ---- */
{
/* FIG.ra_acs: reading the ACS (lesson start-reading-the-acs). Modes: 'ask' (Task PA.I.C's element K2 with its seven
   sub-elements, a to g, and a question mark: which can the examiner ask about?), 'solved' (the same, all in play,
   with the Note's at least three), 'code' (PA.I.C.K2a taken apart, with K, R and S), 'task' (the parts of a Task, top
   to bottom), 'sample' (what the examiner must test from one Task), 'skill' (the steep turn's standards, PA.V.A.S5),
   'trap' (skill lines only beside the whole Task). The trap passes the lesson's trap object, which has rows: with no
   mode it draws 'trap'. */
FIG.ra_acs = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const chip = (cx, y, w, t, col) => R(cx - w / 2, y, w, 24, `k-none s-${col}`, 6, ' stroke-width="1.6"')
    + T(cx, y + 17, t, `am z14 w7 mono k-${col}`);

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved';
    const subs = [['a', 'METAR, SPECI, PIREP'], ['b', 'Surface analysis, CVA'], ['c', 'TAF'], ['d', 'GFA'],
      ['e', 'Winds aloft (FB)'], ['f', 'Convective outlook'], ['g', 'AIRMET, SIGMET']];
    b += card(6, 6, 348, 206);
    b += T(20, 30, 'PA.I.C', 'z15 w8 mono') + T(80, 30, 'Weather Information', 'z15 w8');
    b += T(20, 56, 'K2', 'z15 w8 mono k-amber') + T(50, 56, 'Weather products, such as:', 'z14 w7');
    subs.forEach(([l, t], i) => {
      const y = 82 + i * 18;
      if (ok) b += R(30, y - 13, 220, 17, 'k-greenlo', 4);
      b += T(40, y, l, `z14 w8 mono ${ok ? 'k-green' : 'k-muted'}`) + T(58, y, t, 'z14');
    });
    if (!ok) {
      b += T(300, 140, '?', 'am z40 w8 k-amber');
      b += T(180, 236, 'Which of these can the examiner ask about?', 'am z14 w8');
      return { vb: [360, 248], body: b, alt: 'Task PA.I.C, Weather Information. Its element K2 lists weather products in seven sub-elements, a to g: METAR, SPECI and PIREP, the surface analysis and CVA charts, the TAF, the GFA, winds aloft, the convective outlook, and AIRMETs and SIGMETs. A question mark asks which of them the examiner can ask about.' };
    }
    b += chip(302, 112, 84, 'Note: 3+', 'green');
    b += T(180, 236, 'Any product in the Task’s references', 'am z14 w8 k-green');
    b += T(180, 256, 'Pick K2, and at least three are assessed', 'am z14 w7');
    return { vb: [360, 268], body: b, alt: 'The same list, all of it in play. Any weather product in the Task’s references can come up. A Note in the Task says that when the examiner picks K2, they must assess at least three of its sub-elements.' };
  }

  if (mode === 'code') {
    const parts = [['PA', 'The ACS', ''], ['I', 'Area of', 'Operation'], ['C', 'Task', ''], ['K2', 'Element', 'Knowledge 2'],
      ['a', 'Sub-', 'element']];
    parts.forEach(([c, l1, l2], i) => {
      const x = 6 + i * 71, hi = i === 3, sub = i === 4;
      const col = hi ? ' k-amber' : sub ? ' k-cyan' : '';
      b += R(x, 16, 58, 44, hi ? 'k-none s-amber' : sub ? 'k-none s-cyan' : 'k-card s-line', 8, ' stroke-width="1.6"');
      b += T(x + 29, 46, c, `am z20 w8 mono${col}`);
      if (i < 3) b += T(x + 65, 46, '.', 'am z20 w8 k-muted');
      b += T(x + 29, 82, l1, `am z13 w7${col}`) + (l2 ? T(x + 29, 98, l2, `am z13${col}`) : '');
    });
    b += T(180, 132, 'The element’s letter says its kind', 'am z14 w7');
    b += chip(66, 144, 104, 'K knowledge', 'green') + chip(180, 144, 104, 'R risk', 'amber') + chip(294, 144, 104, 'S skill', 'cyan');
    return { vb: [360, 180], body: b, alt: 'The code PA.I.C.K2a taken apart. PA is the ACS. I is the Area of Operation. C is the Task. K2 is the element, Knowledge 2. The small a is a sub-element. The element’s letter gives its kind: K for knowledge, R for risk management, S for skill.' };
  }

  if (mode === 'task') {
    const rows = [['References', 'Source material', 'muted'], ['Objective', 'Know, consider, do', 'muted'],
      ['Note', 'Special considerations', 'amber'], ['Knowledge', 'K1  K2  K3  K4', 'green'],
      ['Risk management', 'R1  R2', 'amber'], ['Skills', 'S1  S2  S3', 'cyan']];
    b += card(6, 6, 348, 30, 'k-card s-line');
    b += T(20, 26, 'PA.I.C', 'z15 w8 mono') + T(80, 26, 'Weather Information', 'z15 w8');
    rows.forEach(([n, t, c], i) => {
      const y = 62 + i * 28;
      b += R(6, y - 19, 348, 26, i > 2 ? `k-none s-${c}` : 'k-none s-line', 6, ' stroke-width="1.2"');
      b += T(18, y, n, `z14 w8${i > 2 || i === 2 ? ` k-${c}` : ''}`) + T(342, y, t, `ae z14${i > 2 ? ' mono' : ' k-muted'}`);
    });
    b += T(180, 230, 'Read it top to bottom, Notes included', 'am z14 w7');
    return { vb: [360, 242], body: b, alt: 'The parts of Task PA.I.C, Weather Information, top to bottom. References, the source material. The Objective, what you must know, consider and do. A Note, a special consideration. Then the elements: Knowledge K1 to K4, Risk management R1 and R2, and Skills S1 to S3.' };
  }

  if (mode === 'sample') {
    const col = (x, head, items, picked, rule, c) => {
      let s = card(x, 6, 108, 166);
      s += T(x + 54, 28, head, `am z14 w8 k-${c}`);
      items.forEach((t, i) => {
        const y = 54 + i * 24, on = picked.includes(i);
        s += R(x + 24, y - 16, 60, 20, on ? `k-none s-${c}` : 'k-none s-line', 5, ` stroke-width="${on ? 1.8 : 1}"`);
        s += T(x + 54, y - 1, t, `am z14 mono${on ? ` w8 k-${c}` : ' k-muted'}`);
      });
      s += T(x + 54, 160, rule, `am z14 w8 k-${c}`);
      return s;
    };
    b += col(6, 'Knowledge', ['K1', 'K2', 'K3', 'K4'], [1], 'At least one', 'green');
    b += col(126, 'Risk', ['R1', 'R2'], [0], 'At least one', 'amber');
    b += col(246, 'Skills', ['S1', 'S2', 'S3'], [0, 1, 2], 'All of them', 'cyan');
    b += T(180, 196, 'Plus every element you missed on the test', 'am z14 w7');
    return { vb: [360, 208], body: b, alt: 'Three columns for one Task. Knowledge K1 to K4, with one picked: at least one is tested. Risk R1 and R2, with one picked: at least one. Skills S1 to S3, all picked: all of them, unless the Task notes otherwise. Every element you missed on the knowledge test is tested too.' };
  }

  if (mode === 'skill') {
    const tile = (x, y, n, v, c) => card(x, y, 168, 64)
      + T(x + 84, y + 24, n, 'am z14 k-muted') + T(x + 84, y + 50, v, `am z20 w8 k-${c}`);
    b += T(180, 20, 'Steep turn, about 45° of bank, 360°', 'am z14 w8');
    b += tile(6, 32, 'Entry altitude', '±100 ft', 'green');
    b += tile(186, 32, 'Airspeed', '±10 kt', 'green');
    b += tile(6, 104, 'Bank', '±5°', 'amber');
    b += tile(186, 104, 'Roll-out heading', '±10°', 'cyan');
    b += T(180, 196, 'Skill element PA.V.A.S5', 'am z14 w7 mono');
    return { vb: [360, 208], body: b, alt: 'The steep turn’s standards: a 360° turn at about 45° of bank. Hold the entry altitude within 100 feet and airspeed within 10 knots, keep the bank within 5°, and roll out within 10° of the entry heading. They come from skill element PA.V.A.S5.' };
  }

  /* trap */
  b += card(8, 8, 166, 150);
  b += T(91, 32, 'Skill lines only', 'am z15 w8');
  b += T(91, 66, 'S1  S2  S3', 'am z15 w7 mono k-muted');
  b += T(91, 116, 'Misses Notes,', 'am z14 w8 k-amber') + T(91, 134, 'risks, references', 'am z14 w8 k-amber');
  b += card(186, 8, 166, 150);
  b += T(269, 32, 'The whole Task', 'am z15 w8');
  b += T(269, 60, 'References', 'am z14 k-muted') + T(269, 78, 'Objective, Notes', 'am z14 k-muted') + T(269, 96, 'K, R and S', 'am z14 mono k-muted');
  b += T(269, 134, 'What can be asked', 'am z14 w8 k-green');
  b += T(180, 186, 'The examiner reads the whole Task', 'am z14 w7');
  return { vb: [360, 198], body: b, alt: 'Two cards. Skill lines only, S1 to S3, which misses the Notes, the risks and the references. The whole Task, with its references, Objective, Notes and its knowledge, risk and skill elements, which is what can be asked. The examiner reads the whole Task.' };
};
}
/* ---- content/school/_fig/rh_ntsb.js ---- */
{
/* FIG.rh_ntsb: the rulebook and NTSB reporting (lesson regulations-handbooks-and-safety-reporting). Modes:
   'ask' (a gust pushes the airplane off the runway after landing: a scraped wingtip, a burst tire, nobody hurt, with a
   question mark), 'solved' (no injury and no substantial damage, so no accident and no immediate notice), 'books' (the
   rules you must follow beside the guidance that explains them), 'define' (death or serious injury, or substantial
   damage, makes an accident, anything less that touches safety is an incident; `span` replaces its bottom line), 'notify' (the events that need an
   immediate notice to the NTSB), 'wreck' (leave the wreckage, with the three reasons it may be moved), 'report' (the
   report clock: immediately, 10 days, 7 days, only on request), 'other' (the deviation report, the 48-hour report and
   the NASA report). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards,
   one per row). */
FIG.rh_ntsb = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const rows2 = (items, y0, rh, colOf) => {
    let s = '';
    items.forEach(([h, t], i) => {
      const y = y0 + i * rh, col = colOf ? colOf(i) : 'acc';
      s += card(8, y, 344, rh - 8);
      s += R(8, y, 6, rh - 8, `k-${col}`, 3);
      s += T(24, y + 20, h, `z15 w8 k-${col}`) + T(24, y + 40, t, 'z14');
    });
    return s;
  };
  /* A runway seen from above, with the airplane's track curving off its right edge into the grass. */
  const runway = () => {
    let s = '';
    s += R(20, 24, 320, 44, 'k-card s-line', 4, ' stroke-width="1.2"');
    for (let x = 40; x < 330; x += 34) s += L(x, 46, x + 16, 46, 's-muted', 2);
    s += P('M 40 46 C 150 46 220 46 270 70 S 312 92 322 96', 'k-none s-amber', ' stroke-width="2" stroke-dasharray="6 4"');
    s += Ci(322, 96, 6, 'k-amber');
    return s;
  };

  if (mode === 'ask') {
    b += runway();
    b += T(30, 16, 'A gust after landing', 'z14 k-muted');
    const chips = [['Wingtip', 'scraped'], ['Tire', 'burst'], ['Nobody', 'hurt']];
    chips.forEach(([h, t], i) => {
      const x = 8 + i * 118;
      b += card(x, 112, 108, 48);
      b += T(x + 54, 132, h, 'am z14 w8') + T(x + 54, 150, t, 'am z14');
    });
    b += T(180, 186, 'Must you notify the NTSB at once?', 'am z15 w8');
    b += T(330, 188, '?', 'ae z22 w8 k-amber');
    return { vb: [360, 200], body: b, alt: 'A gust pushes the airplane off the runway after landing. A wingtip is scraped and a tire bursts, and nobody is hurt. A question asks whether you must notify the NTSB at once.' };
  }

  if (mode === 'solved') {
    b += rows2([['Death or serious injury?', 'No, nobody was hurt'], ['Substantial damage?', 'No, wingtips and tires are left out']], 8, 56, () => 'muted');
    b += card(8, 122, 344, 66, 'k-greenlo s-green');
    b += T(180, 148, 'Not an accident', 'am z15 w8 k-green');
    b += T(180, 172, 'No immediate notice to the NTSB', 'am z14');
    return { vb: [360, 198], body: b, alt: 'Two checks. Death or serious injury: no, nobody was hurt. Substantial damage: no, wingtips and tires are left out. So it is not an accident, and no immediate notice to the NTSB is due.' };
  }

  if (mode === 'books') {
    b += card(8, 8, 168, 176, 'k-card s-acc');
    b += T(92, 32, 'Rules you must obey', 'am z15 w8 k-acc');
    ['14 CFR, FAA rules', 'Part 61, certificates', 'Part 91, flight rules', '49 CFR 830, NTSB'].forEach((t, i) => { b += T(92, 62 + i * 30, t, 'am z14'); });
    b += card(184, 8, 168, 176);
    b += T(268, 32, 'Guidance that helps', 'am z15 w8 k-muted');
    ['The AIM', 'Advisory circulars', 'FAA handbooks', 'Information only'].forEach((t, i) => { b += T(268, 62 + i * 30, t, i === 3 ? 'am z14 k-muted' : 'am z14'); });
    b += T(180, 208, 'AC 61-65E: part 61, number 65, revision E', 'am z14 k-muted');
    return { vb: [360, 220], body: b, alt: 'Two columns. Rules you must obey: 14 CFR, the FAA rules, with part 61 for certificates and part 91 for flight rules, and 49 CFR part 830 for the NTSB. Guidance that helps: the AIM, advisory circulars and FAA handbooks, for information only. AC 61-65E matches part 61, number 65, revision E.' };
  }

  if (mode === 'define') {
    b += card(8, 8, 344, 78, 'k-none s-amber');
    b += T(180, 30, 'Death or serious injury,', 'am z14 w8');
    b += T(180, 49, 'or substantial damage', 'am z14 w8');
    b += T(180, 72, 'An aircraft accident', 'am z15 w8 k-amber');
    b += card(8, 96, 344, 60, 'k-card s-acc');
    b += T(180, 120, 'Less than that, but it affects safety', 'am z14 w8');
    b += T(180, 142, 'An incident', 'am z15 w8 k-acc');
    b += card(8, 168, 344, 44);
    b += T(180, 195, f.span || 'From boarding to flight until all get off', 'am z14 k-muted');
    return { vb: [360, 222], body: b, alt: 'Death or serious injury, or substantial damage, makes an aircraft accident. Anything less that affects or could affect safety is an incident. An accident counts from the time people board for flight until everyone gets off.' };
  }

  if (mode === 'notify') {
    const items = ['Flight control failure', 'Crewmember unable to fly', 'Fire in flight', 'Collision in flight', 'Over $25,000 to other property', 'Propeller blade lost', 'Overdue, likely crashed', 'Any aircraft accident'];
    items.forEach((t, i) => {
      const y = 8 + i * 30;
      b += card(8, y, 344, 25, i === 7 ? 'k-none s-amber' : 'k-card s-line');
      b += T(180, y + 17.5, t, i === 7 ? 'am z14 w8 k-amber' : 'am z14');
    });
    b += T(180, 268, 'Call the nearest NTSB office right away', 'am z15 w8');
    return { vb: [360, 280], body: b, alt: 'Eight events that need an immediate notice to the NTSB: a flight control failure, a crewmember unable to fly, a fire in flight, a collision in flight, more than $25,000 of damage to other property, a lost propeller blade, an overdue aircraft that likely crashed, and any aircraft accident. Call the nearest NTSB office right away.' };
  }

  if (mode === 'wreck') {
    b += card(8, 8, 344, 44, 'k-none s-amber');
    b += T(180, 35, 'Leave the wreckage where it lies', 'am z15 w8 k-amber');
    b += T(16, 76, 'Move it only to', 'z14 k-muted');
    b += rows2([['Free people', 'Who are hurt or trapped'], ['Save the wreckage', 'From more damage'], ['Protect the public', 'From injury']], 86, 52, () => 'green');
    b += T(180, 260, 'Sketch and photograph it first, if you can', 'am z14 k-muted');
    return { vb: [360, 272], body: b, alt: 'Leave the wreckage where it lies. Move it only to free people who are hurt or trapped, to save the wreckage from more damage, or to protect the public from injury. Sketch and photograph it first, if you can.' };
  }

  if (mode === 'report') {
    const x0 = 24, x1 = 336;
    b += L(x0, 40, x1, 40, 's-line', 2);
    [[x0, 'Now'], [180, '7 days'], [x1, '10 days']].forEach(([x, t]) => { b += L(x, 32, x, 48, 's-muted', 1.6) + T(x, 22, t, 'am z14 w8 mono'); });
    b += rows2([['Immediately', 'Call the NTSB: accident or listed event'], ['Within 10 days', 'Written report after an accident'],
      ['After 7 days', 'Report if an overdue airplane is missing'], ['Only if asked', 'Written report after a listed incident']], 64, 50, i => (i === 0 ? 'amber' : 'acc'));
    return { vb: [360, 268], body: b, alt: 'The report clock. Immediately: notify the NTSB after an accident or a listed event. Within 10 days: the written report after an accident. After 7 days: the written report if an overdue aircraft is still missing. Only if asked: the written report after a listed incident.' };
  }

  if (mode === 'other') {
    b += rows2([['Emergency deviation', 'Written report if the FAA asks'], ['Priority from ATC', 'Report within 48 hours if ATC asks'],
      ['NASA safety report', 'Within 10 days, voluntary']], 8, 56, i => (i === 2 ? 'green' : 'acc'));
    b += T(180, 192, 'Never used for enforcement, except accidents', 'am z14 k-muted');
    b += T(180, 212, 'and criminal offenses', 'am z14 k-muted');
    return { vb: [360, 224], body: b, alt: 'Three other reports. After an emergency deviation, a written report if the FAA asks. After priority from ATC in an emergency, a report within 48 hours if ATC asks. A voluntary NASA safety report within 10 days. The FAA never uses NASA reports for enforcement, except for accidents and criminal offenses.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['green', 'amber'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 112 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'The $25,000 counts other property only', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' The $25,000 counts other property only.' };
};
}
/* ---- content/school/_fig/rk_risk.js ---- */
{
/* FIG.rk_risk: how pilots manage risk (lesson how-pilots-manage-risk). Modes:
   'ask' (the AFM lists a 15-knot maximum crosswind, you have flown 10 knots, today's crosswind is 13 knots, with a
   question), 'solved' (a 0 to 15 knot scale: inside your experience up to 10, today's 13 over it), 'imsafe' (the six
   IMSAFE letters and the question each asks), 'pave' (the four PAVE buckets, f.on lists the ones lit), 'env' (the five
   parts of the environment), 'ext' (external pressures pushing toward a go), 'mins' (personal minimums inside what the
   rules allow, with the FAA's sample margins). The trap passes the lesson's trap object, which has rows: with no mode
   it draws 'trap' (two cards, one per row). */
FIG.rk_risk = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');

  if (mode === 'ask') {
    [['The AFM', '15 kt', 'max crosswind'], ['You have flown', '10 kt', 'crosswind'], ['Today', '13 kt', 'crosswind']].forEach(([h, n, t], i) => {
      const x = 6 + i * 118;
      b += card(x, 8, 112, 112, i === 2 ? 'k-none s-amber' : '');
      b += T(x + 56, 32, h, 'am z14 w8') + T(x + 56, 72, n, `am z22 w8 mono ${i === 2 ? 'k-amber' : 'k-acc'}`) + T(x + 56, 98, t, 'am z14 k-muted');
    });
    b += T(180, 150, 'Do you take off today?', 'am z15 w8');
    b += T(180, 184, '?', 'am z30 w8 k-amber');
    return { vb: [360, 196], body: b, alt: 'Three cards. The AFM lists a maximum crosswind of 15 knots. You have flown crosswinds of 10 knots. Today the crosswind is 13 knots. A question asks whether you take off today.' };
  }

  if (mode === 'solved') {
    const x0 = 20, x1 = 340, k = (x1 - x0) / 15, X = v => x0 + v * k;
    b += T(180, 20, 'Crosswind, knots', 'am z14 k-muted');
    b += R(x0, 48, X(10) - x0, 26, 'k-greenlo s-green', 4, ' stroke-width="1.2"');
    b += R(X(10), 48, x1 - X(10), 26, 'k-amberlo s-amber', 4, ' stroke-width="1.2"');
    b += T(x0 + 10, 66, 'Inside your experience', 'z14 w8 k-green');
    [0, 5, 10, 15].forEach(v => { b += L(X(v), 76, X(v), 82, 's-muted', 1.2) + T(X(v), 96, String(v), 'am z14 k-muted mono'); });
    b += L(X(13), 40, X(13), 80, 's-amber', 3);
    b += T(X(13), 36, 'Today 13 kt', 'am z14 w8 k-amber');
    b += T(X(10), 116, 'Your limit', 'am z14 w8 k-green') + T(x1, 136, 'AFM limit', 'ae z14 k-muted');
    b += card(8, 150, 344, 52, 'k-none s-amber');
    b += T(180, 172, 'Today is over your limit', 'am z15 w8 k-amber') + T(180, 192, 'Train with a CFI before you go', 'am z14');
    return { vb: [360, 212], body: b, alt: 'A crosswind scale from 0 to 15 knots. Up to 10 knots is inside your experience, your limit. The AFM limit is 15 knots. Today’s 13 knots is over your limit, so you train with a CFI before you go.' };
  }

  if (mode === 'imsafe') {
    const rows = [['I', 'Illness', 'Any symptoms?'], ['M', 'Medication', 'Any drug, even OTC?'], ['S', 'Stress', 'Work, money, family?'],
      ['A', 'Alcohol', 'Within 8 hours? 24?'], ['F', 'Fatigue', 'Rested enough?'], ['E', 'Emotion', 'Upset by something?']];
    rows.forEach(([l, w, q], i) => {
      const y = 8 + i * 36;
      b += card(8, y, 344, 30);
      b += Ci(28, y + 15, 11, 'k-acc') + T(28, y + 20, l, 'am z14 w8 k-on');
      b += T(48, y + 20, w, 'z15 w8') + T(150, y + 20, q, 'z14');
    });
    b += T(180, 238, 'Physical and mental readiness to fly', 'am z14 k-muted');
    return { vb: [360, 250], body: b, alt: 'The IMSAFE checklist. Illness: any symptoms? Medication: any drug, even over the counter? Stress: work, money, family? Alcohol: within 8 hours, or 24? Fatigue: rested enough? Emotion: upset by something? Together they check physical and mental readiness to fly.' };
  }

  if (mode === 'pave') {
    const on = f.on || [0, 1, 2, 3];
    const items = [['P', 'Pilot', 'Am I ready?'], ['A', 'Aircraft', 'Right airplane?'], ['V', 'Environment', 'Weather, terrain'], ['E', 'External', 'Pressures to go']];
    items.forEach(([l, h, t], i) => {
      const x = 8 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 90, lit = on.indexOf(i) >= 0;
      b += card(x, y, 166, 80, lit ? 'k-card s-acc' : 'k-card s-line');
      b += T(x + 14, y + 40, l, `z30 w8 ${lit ? 'k-acc' : 'k-muted'}`);
      b += T(x + 48, y + 34, h, `z15 w8${lit ? '' : ' k-muted'}`);
      b += T(x + 14, y + 66, t, `z14${lit ? '' : ' k-muted'}`);
    });
    b += T(180, 202, 'Sort every hazard into one of four buckets', 'am z14 k-muted');
    const lit = items.filter((_, i) => on.indexOf(i) >= 0).map(r => r[1]);
    return { vb: [360, 214], body: b, alt: 'The four PAVE buckets: Pilot, am I ready? Aircraft, the right airplane? Environment, weather and terrain. External pressures to go. Lit here: ' + lit.join(', ') + '. Every hazard goes into one of the four.' };
  }

  if (mode === 'env') {
    const rows = [['Weather', 'Ceiling, visibility, wind'], ['Terrain', 'Safe altitudes, MEFs'], ['Airport', 'Lights, NOTAMs, runways'],
      ['Airspace', 'TFRs, survival gear'], ['Night', 'Two flashlights']];
    rows.forEach(([h, t], i) => {
      const y = 8 + i * 40;
      b += card(8, y, 344, 34);
      b += R(8, y, 6, 34, 'k-acc', 3);
      b += T(24, y + 22, h, 'z15 w8 k-acc') + T(130, y + 22, t, 'z14');
    });
    b += T(180, 226, 'Keep checking it as the flight goes on', 'am z14 k-muted');
    return { vb: [360, 238], body: b, alt: 'Five parts of the environment. Weather: ceiling, visibility and wind. Terrain: safe altitudes and maximum elevation figures. Airport: lights, NOTAMs and runways. Airspace: TFRs and survival gear. Night: two flashlights. You keep checking it as the flight goes on.' };
  }

  if (mode === 'ext') {
    const items = ['Someone waiting', 'A passenger to please', 'Showing your skills', '“Watch this”', 'Get-home-itis'];
    items.forEach((t, i) => {
      const y = 8 + i * 36;
      b += card(8, y, 190, 28);
      b += T(20, y + 19, t, 'z14');
      b += arrow(202, y + 14, 248, 98, 'amber', 1.6, 7);
    });
    b += card(252, 56, 100, 84, 'k-amberlo s-amber');
    b += T(302, 82, 'Push to go', 'am z15 w8 k-amber') + T(302, 104, 'often at the', 'am z14') + T(302, 122, 'cost of safety', 'am z14');
    b += card(8, 194, 344, 40, 'k-greenlo s-green');
    b += T(180, 219, 'Written minimums make no-go easier', 'am z15 w8 k-green');
    return { vb: [360, 244], body: b, alt: 'Five external pressures, someone waiting, a passenger to please, showing your skills, “watch this” and get-home-itis, all push toward a go, often at the cost of safety. Written personal minimums make a no-go easier.' };
  }

  if (mode === 'mins') {
    b += card(8, 8, 344, 120);
    b += T(20, 30, 'What the rules allow', 'z14 k-muted');
    b += R(28, 42, 304, 72, 'k-greenlo s-green', 8, ' stroke-width="1.4"');
    b += T(180, 70, 'Your personal minimums', 'am z15 w8 k-green') + T(180, 94, 'Stricter, from your own experience', 'am z14');
    b += T(180, 154, 'Raise them for harder days', 'am z14 w8');
    [['+500 ft', 'ceiling'], ['+1/2 mi', 'visibility'], ['+500 ft', 'runway'], ['-5 kt', 'wind']].forEach(([n, t], i) => {
      const x = 8 + i * 87;
      b += card(x, 166, 82, 50);
      b += T(x + 41, 188, n, 'am z15 w8 k-acc mono') + T(x + 41, 207, t, 'am z14');
    });
    return { vb: [360, 226], body: b, alt: 'Your personal minimums sit inside what the rules allow, stricter and based on your own experience. Raise them for harder days: at least 500 feet more ceiling, half a mile more visibility, 500 feet more runway and 5 knots less wind.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['muted', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176, i === 1 ? 'k-card s-green' : '');
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 90 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'Fly to the stricter of the two', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Fly to the stricter of the two.' };
};
}
/* ---- content/school/_fig/route_afground.js ---- */
{
/* ROUTE.afground: the Flight tab's figure for lesson air-masses-and-fronts. Its code, I.C.K3e, is on the knowledge
   test and the oral, and the task's three skills all happen on the ground, so nothing is flown. */
ROUTE.afground = (ms, ui) => rvSvg(150, "Where this lesson is tested. The knowledge test and the oral both cover I.C.K3e, air masses and fronts. On the checkride you get a briefing, analyze three K3 conditions and make a go or no-go call, all on the ground.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="52" width="64" height="22" rx="6"/>` + rvT(x, 67.5, 'I.C.K3e', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + rvT(x, 112, 'Air masses', { s: 12.5, a: 'middle' }) + rvT(x, 128, 'and fronts', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_alnight.js ---- */
{
/* ROUTE.alnight: the checkride flight's figure ("What the examiner watches") for lesson airport-lighting. A night
   arrival to an airport with pilot controlled lighting: mark 1, before the final segment, is where you select the right
   frequency and key the mike to turn the lights on (PA.III.A.S1). */
ROUTE.alnight = (ms, ui) => rvSvg(150, 'A night arrival to an airport whose runway lights are pilot controlled. At mark 1, before the final segment, you select the right frequency and key the microphone to turn the lights on.',
    '<rect x="0" y="0" width="320" height="150" rx="10" style="fill:#0B1220"/>'
    + '<rect x="196" y="96" width="110" height="14" style="fill:#1E293B"/>'
    + [204, 222, 240, 258, 276, 294].map(x => `<circle cx="${x}" cy="96" r="2.4" style="fill:#F8FAFC"/><circle cx="${x}" cy="110" r="2.4" style="fill:#F8FAFC"/>`).join('')
    + '<circle cx="196" cy="99" r="2.4" style="fill:#22C55E"/><circle cx="196" cy="107" r="2.4" style="fill:#22C55E"/>'
    + rvLine('M24 40C80 40 120 103 190 103') + rvMarks([[118, 76]], ms)
    + '<text x="20" y="30" style="fill:#E2E8F0;font-size:12.5px">Night arrival</text>'
    + '<text x="16" y="128" style="fill:#E2E8F0;font-size:12.5px" font-weight="800">Select the frequency,</text>'
    + '<text x="16" y="144" style="fill:#E2E8F0;font-size:12.5px" font-weight="800">key the mike 7 times</text>');
}
/* ---- content/school/_fig/route_apground.js ---- */
{
/* ROUTE.apground: the checkride flight's figure ("What the examiner watches") for lesson atmosphere-pressure-and-temperature.
   Weather Information (PA.I.C): K3a and K3c are on the knowledge test and the oral. The Task's skills are a weather
   briefing (S1), analyzing at least three K3 conditions (S2) and a go/no-go decision (S3), all done on the ground. */
ROUTE.apground = (ms, ui) => rvSvg(150, "The Weather Information Task on the checkride. Elements K3a, atmospheric composition and stability, and K3c, temperature and heat exchange, are on the knowledge test and the oral. The flight column lists the Task's skills: S1, a weather briefing, S2, analyzing at least three K3 conditions, and S3, the go or no-go decision. All three happen before the flight.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3a', 40], ['I.C.K3c', 68]].map(([c, y]) => `<rect class="k-acc" x="${x - 32}" y="${y}" width="64" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 112, 'Weather', { s: 12.5, a: 'middle' }) + rvT(x, 128, 'theory', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_caflight.js ---- */
{
/* ROUTE.caflight: the checkride flight's figure ("What the examiner watches") for lesson collision-avoidance-and-right-of-way.
   Mark 1 is the entry to the traffic pattern, level at pattern altitude after clearing the area, and mark 2 is the
   downwind leg, where you keep spacing behind the traffic ahead. */
ROUTE.caflight = (ms, ui) => rvSvg(164, 'Chart-style map of a traffic pattern around a runway. Your route joins the downwind leg on a 45 degree entry. Mark 1 is that entry, flown level after you clear the area. Mark 2 is on the downwind leg, where you keep your spacing behind another airplane in the pattern.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect class="k-slate" x="110" y="112" width="140" height="14" rx="2"/>'
    + '<path class="k-none s-ink" stroke-width="1.4" opacity=".5" d="M110 119H70V48H290V119H250"/>'
    + rvLine('M24 14L96 48') + rvMarks([[60, 31], [190, 48]], ms)
    + sprite('c172s-top', 140, 48, 24, -90) + sprite('c172s-top', 250, 48, 24, -90)
    + rvT(14, 150, ui.flight_fig_route, { s: 12.5 }) + rvT(180, 146, 'Runway', { c: 'k-muted', a: 'middle', s: 12.5 }));
}
/* ---- content/school/_fig/route_caflight2.js ---- */
{
/* ROUTE.caflight2: the checkride flight's figure ("What the examiner watches") for lesson collision-avoidance-and-right-of-way,
   drawn as a standard left-hand pattern (AIM 4-3: all turns to the left unless otherwise indicated). Mark 1 is the 45
   degree entry to the downwind leg at midfield, flown level after you clear the area. Mark 2 is the downwind leg, flown
   right to left with the runway on your left, where you keep spacing behind the traffic ahead. Replaces caflight, whose
   entry joined at the corner and read as a right-hand pattern. */
ROUTE.caflight2 = (ms, ui) => rvSvg(164, 'Chart-style map of a left-hand traffic pattern around a runway. Your route joins the downwind leg on a 45 degree entry at midfield. Mark 1 is that entry, flown level after you clear the area. Mark 2 is on the downwind leg, flown with the runway on your left, where you keep your spacing behind another airplane ahead of you.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect class="k-slate" x="110" y="112" width="140" height="14" rx="2"/>'
    + '<path class="k-none s-ink" stroke-width="1.4" opacity=".5" d="M110 119H70V48H290V119H250"/>'
    + head(70, 90, 90, 'k-ink', 8)
    + rvLine('M238 0L190 48') + rvMarks([[226, 12], [158, 48]], ms)
    + sprite('c172s-top', 204, 34, 22, 225) + sprite('c172s-top', 112, 48, 24, -90)
    + rvT(14, 150, ui.flight_fig_route, { s: 12.5 }) + rvT(180, 146, 'Runway', { c: 'k-muted', a: 'middle', s: 12.5 }));
}
/* ---- content/school/_fig/route_clground.js ---- */
{
/* ROUTE.clground: the checkride flight's figure ("What the examiner watches") for lesson
   currency-logbooks-and-required-documents. Pilot Qualifications (PA.I.A): K1, K4, R1 and R2 are on the knowledge test and
   the oral, and the one skill element S1 is a PIC scenario the examiner gives on the ground. Nothing
   here is flown. */
ROUTE.clground = (ms, ui) => rvSvg(150, "The Pilot Qualifications Task on the checkride. Currency, logbooks and documents, elements K1 and K4, and the risk elements R1 and R2 on proficiency, are on the knowledge test and the oral. The flight column lists the Task's one skill element, S1, a pilot in command scenario the examiner gives on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.A.K1', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + `<rect class="k-acc" x="${x - 32}" y="68" width="64" height="22" rx="6"/>` + rvT(x, 83.5, 'I.A.K4', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + [44, 130].map(x => `<rect class="k-card s-acc" x="${x - 36}" y="98" width="72" height="40" rx="6" stroke-width="1.4"/>`
      + rvT(x, 114, 'R1, R2', { m: 1, s: 12.5, a: 'middle' }) + rvT(x, 130, 'Proficiency', { s: 11, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> PIC scenario</text>`
    + rvT(186, 76, 'on the ground', { s: 12.5 })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_cmsys.js ---- */
{
/* ROUTE.cmsys: the checkride flight's figure ("What the examiner watches") for lesson carburetor-mixture-and-carb-ice.
   Operation of Systems (PA.I.G) K1c and Systems and Equipment Malfunctions (PA.IX.C) K1 are on the knowledge test and the
   oral. On the flight the examiner watches skill element I.G.S1, the run-up's carburetor heat check among it (mark 1),
   and IX.C.S1, your action for a simulated power loss (mark 2). */
ROUTE.cmsys = (ms, ui) => rvSvg(166, 'The carburetor on the checkride. Element K1c of Operation of Systems and element K1 of Systems and Equipment Malfunctions, the causes of power loss, are on the knowledge test and the oral. The flight column lists skill element I.G.S1, operating the systems, from the run-up and its carburetor heat check at mark 1, and IX.C.S1, your action for a simulated power loss, at mark 2.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="158" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="158" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="158" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'I.G.K1c', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + `<rect class="k-acc" x="${x - 34}" y="96" width="68" height="22" rx="6"/>` + rvT(x, 111.5, 'IX.C.K1', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 80, 'Powerplant', { s: 12.5, a: 'middle' }) + rvT(x, 136, 'Power loss', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="46" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
    + rvT(210, 66, 'Run-up and', { s: 12.5 }) + rvT(210, 82, 'carb heat check', { s: 12.5 })
    + `<text class="k-ink" x="186" y="114" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S1</tspan> Emergency</text>`
    + rvT(210, 134, 'Simulated', { s: 12.5 }) + rvT(210, 150, 'power loss', { s: 12.5 })
    + rvMarks([[196, 70], [196, 138]], ms));
}
/* ---- content/school/_fig/route_daflight.js ---- */
{
/* ROUTE.daflight: the checkride flight's figure ("What the examiner watches") for lesson density-altitude. Density
   altitude is on the knowledge test and the oral under Performance and Limitations (PA.I.F.K2a) and in the takeoff,
   go-around, navigation, slow flight, stall and spin Tasks. In the flight the examiner watches two skills: the
   performance charts used for the day (PA.I.F.S2) and the liftoff at the recommended airspeed (PA.IV.A.S9). */
ROUTE.daflight = (ms, ui) => rvSvg(150, 'Density altitude on the checkride. Element I.F.K2a and the takeoff, stall and spin elements are on the knowledge test and the oral. The flight column lists two skills the examiner watches: S2, using the performance charts, and S9, lifting off at the recommended airspeed.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.F.K2a', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + rvT(x, 90, 'Takeoff,', { s: 12.5, a: 'middle' }) + rvT(x, 106, 'stalls,', { s: 12.5, a: 'middle' }) + rvT(x, 122, 'spins', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">I.F S2</tspan> Use the charts</text>`
  + rvT(186, 72, 'for today', { s: 12.5 })
  + `<text class="k-ink" x="186" y="102" style="font-size:12.5px"><tspan class="k-acc mono">IV.A S9</tspan> Lift off at</text>`
  + rvT(186, 120, 'the recommended', { s: 12.5 }) + rvT(186, 138, 'airspeed', { s: 12.5 }));
}
/* ---- content/school/_fig/route_dgflight.js ---- */
{
/* ROUTE.dgflight: the checkride flight's figure ("What the examiner watches") for lesson drag-and-ground-effect.
   Ground effect (PA.IV.C.K4) is asked on the knowledge test and the oral. On the soft-field takeoff the examiner watches
   S9 every time: lift off at the lowest possible airspeed and stay in ground effect while you accelerate to VX or VY. */
ROUTE.dgflight = (ms, ui) => rvSvg(150, "The checkride's view of this lesson. Ground effect, element IV.C.K4, is on the knowledge test and the oral. On the soft-field takeoff the examiner watches skill element S9 every time: lift off at the lowest possible airspeed and stay in ground effect while you accelerate to VX or VY.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'IV.C.K4', { c: 'k-on', m: 1, s: 12, a: 'middle' })
      + rvT(x, 82, 'Ground', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'effect', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S9</tspan> Lift off slow</text>`
    + rvT(212, 72, 'and stay in', { s: 12.5 })
    + rvT(212, 90, 'ground effect', { s: 12.5 })
    + rvT(212, 108, 'to VX or VY', { s: 12.5 })
    + rvT(246, 136, 'Soft-field takeoff', { c: 'k-muted', s: 12, a: 'middle' }));
}
/* ---- content/school/_fig/route_edflight.js ---- */
{
/* ROUTE.edflight: the checkride flight's figure ("What the examiner watches") for lesson emergency-descent.
   The situations (IX.A.K1), immediate actions (K2), airspeed limits (K3), airplane performance (K4) and the risks R1 to
   R4 are asked on the test and the oral. On the flight the examiner watches the Task's eight skill elements every time:
   clear the area (S1), airspeed and configuration (S2), orientation and recovery (S3), bank 30 to 45 degrees (S4),
   airspeed +0/-10 and the level-off ±100 feet (S5), the checklist (S6), radio calls (S7) and SRM (S8). */
ROUTE.edflight = (ms, ui) => rvSvg(300, "The checkride's view of this lesson. The situations, immediate actions, airspeed limits, airplane performance and the four risk elements, IX.A.K1 to K4 and R1 to R4, are on the knowledge test and the oral. On the flight the examiner watches skill elements S1 to S8 every time.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="292" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="292" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="292" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['K1', 'K2', 'K3', 'K4', 'R1', 'R2', 'R3', 'R4'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 22 * i}" width="68" height="17" rx="5"/>` + rvT(x, 46.5 + 22 * i, 'IX.A.' + c, { c: 'k-on', m: 1, s: 10.5, a: 'middle' })).join('')).join('')
    + [['S1', 'Clear the area'], ['S2', 'Speed, configure'], ['S3', 'Orient, recover'], ['S4', 'Bank 30 to 45°'], ['S5', '+0/-10 kt, ±100 ft'], ['S6', 'Checklist'], ['S7', 'Radio calls'], ['S8', 'SRM']].map(([c, t], i) => `<text class="k-ink" x="184" y="${48 + 20 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 224, 'All eight, every time', { c: 'k-muted', s: 11.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_efflight.js ---- */
{
/* ROUTE.efflight: the checkride flight's figure ("What the examiner watches") for lesson engine-failure-and-emergency-landing.
   Immediate actions (IX.B.K1), airspeed and the glide (K2, K2a, K2b, K2c), the atmosphere (K3), the stabilized approach
   (K4), ATC help (K6) and the risks R1 to R6 are asked on the test and the oral. On the flight the examiner watches the
   Task's six skill elements every time: best glide ±10 knots (S1), configure (S2), select a landing area (S3), plan and
   follow the flightpath (S4), prepare for landing (S5) and the checklist (S6). */
ROUTE.efflight = (ms, ui) => rvSvg(300, "The checkride's view of this lesson. Immediate actions, best glide and minimum sink, wind, the atmosphere, the stabilized approach, ATC help and the six risk elements, IX.B.K1, K2, K2a, K2b, K2c, K3, K4, K6 and R1 to R6, are on the knowledge test and the oral. On the flight the examiner watches skill elements S1 to S6 every time.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="292" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="292" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="292" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['K1', 'K2', 'K2a', 'K2b', 'K2c', 'K3', 'K4', 'K6', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 18.5 * i}" width="68" height="15" rx="5"/>` + rvT(x, 45.5 + 18.5 * i, 'IX.B.' + c, { c: 'k-on', m: 1, s: 10.5, a: 'middle' })).join('')).join('')
    + [['S1', 'Best glide ±10'], ['S2', 'Configure'], ['S3', 'Pick the area'], ['S4', 'Fly the path'], ['S5', 'Prepare to land'], ['S6', 'Checklist']].map(([c, t], i) => `<text class="k-ink" x="184" y="${48 + 20 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 184, 'All six, every time', { c: 'k-muted', s: 11.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_ehsys.js ---- */
{
/* ROUTE.ehsys: the checkride flight's figure ("What the examiner watches") for lesson electrical-hydraulic-gear-and-brakes.
   The landing gear, the fuel, oil and hydraulic systems and the electrical system (PA.I.G.K1d, K1e, K1f) are on the
   knowledge test and the oral, with engine starting on external power (PA.II.C.K2) and an electrical malfunction
   (PA.IX.C.K2a). On the flight the examiner watches skill element I.G.S1, operating the systems (mark 1), and IX.C.S1,
   the action for a simulated malfunction (mark 2). */
ROUTE.ehsys = (ms, ui) => rvSvg(190, 'Where this lesson is tested. On the knowledge test and the oral: the landing gear, the hydraulic system and the electrical system, engine starting on external power, and an electrical malfunction. On the flight the examiner watches you operate the systems at mark 1 and act on a simulated malfunction at mark 2.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="182" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="182" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="182" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.G.K1d', 'I.G.K1e', 'I.G.K1f', 'II.C.K2', 'IX.C.K2a'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${40 + i * 28}" width="68" height="22" rx="6"/>` + rvT(x, 55.5 + i * 28, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">I.G.S1</tspan> Systems</text>`
    + rvT(210, 76, 'Operate them', { s: 12.5 })
    + `<text class="k-ink" x="186" y="122" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S1</tspan> Failures</text>`
    + rvT(210, 144, 'Your action', { s: 12.5 })
    + rvMarks([[196, 72], [196, 140]], ms));
}
/* ---- content/school/_fig/route_eisys.js ---- */
{
/* ROUTE.eisys: the checkride flight's figure ("What the examiner watches") for lesson engine-ignition-and-propeller.
   Operation of Systems (PA.I.G): K1c, the powerplant and propeller, is on the knowledge test and the oral, and skill
   element S1 is operating the systems on the flight, the run-up's magneto check among them (mark 1). */
ROUTE.eisys = (ms, ui) => rvSvg(150, 'The Operation of Systems Task on the checkride. The powerplant and propeller, element K1c, are on the knowledge test and the oral. The flight column lists skill element S1, operating the systems, which the examiner watches from the run-up and its magneto check at mark 1.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'I.G.K1c', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Powerplant', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'and', { s: 12.5, a: 'middle' }) + rvT(x, 114, 'propeller', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
    + rvT(210, 96, 'Run-up and', { s: 12.5 }) + rvT(210, 112, 'magneto check', { s: 12.5 })
    + rvMarks([[196, 100]], ms));
}
/* ---- content/school/_fig/route_esflight.js ---- */
{
/* ROUTE.esflight: the checkride flight's figure ("What the examiner watches") for lesson engine-start-and-before-takeoff-check.
   Starting under various conditions, the starter's limits, an aborted start and propeller safety (II.C.K1, K3, K4, R1),
   the purpose of each before-takeoff item (II.F.K1, K1a, K1b, K1c), divided attention (R1), a runway change from ATC (R2)
   and a powerplant failure on takeoff (R4) are asked on the test and the oral. On the flight the examiner watches the
   skill elements every time: positioning for the start (II.C.S1) and its checklist (II.C.S2), then takeoff performance
   (II.F.S1), the checklist (S2), positioning for the run-up (S3), divided attention (S4) and the engine and
   configuration (S5). */
ROUTE.esflight = (ms, ui) => {
  const codes = ['II.C.K1', 'II.C.K3', 'II.C.K4', 'II.C.R1', 'II.F.K1', 'II.F.K1a', 'II.F.K1b', 'II.F.K1c', 'II.F.R1', 'II.F.R2', 'II.F.R4'];
  return rvSvg(250, "The checkride's view of this lesson. Engine starting, the starter's limits, an aborted start and propeller safety, elements II.C.K1, K3, K4 and R1, and the before-takeoff check's purpose, divided attention, a runway change from ATC and a powerplant failure, elements II.F.K1, K1a, K1b, K1c, R1, R2 and R4, are on the knowledge test and the oral. On the flight the examiner watches skill elements II.C.S1 and S2 and II.F.S1 to S5 every time.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="242" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="242" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="242" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => codes.map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 19 * i}" width="68" height="16" rx="6"/>` + rvT(x, 46 + 19 * i, c, { c: 'k-on', m: 1, s: 11, a: 'middle' })).join('')).join('')
    + rvT(184, 46, 'Engine start', { b: 1, s: 12 })
    + [['C.S1', 'Position'], ['C.S2', 'Checklist']].map(([c, t], i) => `<text class="k-ink" x="184" y="${64 + 17 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(184, 116, 'Before takeoff', { b: 1, s: 12 })
    + [['F.S1', 'Performance'], ['F.S2', 'Checklist'], ['F.S3', 'Position'], ['F.S4', 'Eyes in, out'], ['F.S5', 'Engine, setup']].map(([c, t], i) => `<text class="k-ink" x="184" y="${134 + 17 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join(''));
};
}
/* ---- content/school/_fig/route_ffground.js ---- */
{
/* ROUTE.ffground: the checkride flight's figure ("What the examiner watches") for lesson four-forces-lift-and-angle-of-attack.
   Performance and Limitations (PA.I.F): K3, aerodynamics, is on the knowledge test and the oral. The Task's two skill
   elements, S1 weight and balance and S2 performance charts, are not aerodynamics. Nothing here is a flown mark. */
ROUTE.ffground = (ms, ui) => rvSvg(150, "The Performance and Limitations Task on the checkride. Aerodynamics, element K3, is on the knowledge test and the oral. The flight column lists the Task's two skill elements: S1, weight and balance, and S2, performance charts. Neither of them is aerodynamics.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.F.K3', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Aero-', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'dynamics', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Weight and</text>`
    + rvT(210, 70, 'balance', { s: 12.5 })
    + `<text class="k-ink" x="186" y="92" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Performance</text>`
    + rvT(210, 108, 'charts', { s: 12.5 })
    + rvT(246, 126, 'Neither is', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 140, 'aerodynamics', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_fmground.js ---- */
{
/* ROUTE.fmground: the checkride flight's figure ("What the examiner watches") for lesson
   flight-deck-management-and-passenger-briefing. The briefing rules (II.B.K1), checklists (II.B.K2), securing items
   (II.B.K4) and passenger distractions (II.B.R3) are asked on the test and the oral, and the Task's skill elements S1
   (secure all items) and S2 (the passenger briefing) are watched on every checkride flight. */
ROUTE.fmground = (ms, ui) => rvSvg(150, "The checkride's view of this lesson. The briefing rules, checklists, securing items and passenger distractions, elements II.B.K1, K2, K4 and R3, are on the knowledge test and the oral. On the flight the examiner watches skill elements S1 and S2 every time: you secure all items and brief the passengers.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['II.B.K1', 'II.B.K2', 'II.B.K4', 'II.B.R3'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${38 + 26 * i}" width="64" height="20" rx="6"/>` + rvT(x, 52 + 26 * i, c, { c: 'k-on', m: 1, s: 11.5, a: 'middle' })).join('')).join('')
    + [['S1', 'Secure all items'], ['S2', 'Brief passengers']].map(([c, t], i) => `<text class="k-ink" x="186" y="${54 + 22 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 122, 'Watched on every', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'checkride flight', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_fosys.js ---- */
{
/* ROUTE.fosys: the checkride flight's figure ("What the examiner watches") for lesson fuel-and-oil-systems.
   Operation of Systems (PA.I.G): K1e, the fuel, oil and hydraulic systems, is on the knowledge test and the oral, and
   skill element S1 is operating the systems on the flight, from the preflight fuel and oil checks on (mark 1). */
ROUTE.fosys = (ms, ui) => rvSvg(150, 'The Operation of Systems Task on the checkride. The fuel, oil and hydraulic systems, element K1e, are on the knowledge test and the oral. The flight column lists skill element S1, operating the systems, which the examiner watches from the preflight fuel and oil checks at mark 1.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'I.G.K1e', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Fuel, oil', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'and', { s: 12.5, a: 'middle' }) + rvT(x, 114, 'hydraulic', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
    + rvT(210, 96, 'Fuel and oil', { s: 12.5 }) + rvT(210, 112, 'preflight checks', { s: 12.5 })
    + rvMarks([[196, 100]], ms));
}
/* ---- content/school/_fig/route_fosysop.js ---- */
{
/* ROUTE.fosysop: the checkride flight's figure ("What the examiner watches") for lesson fuel-and-oil-systems, from the
   fix of the one review (2026-12-17): S1 is operating the systems, so mark 1 is using the fuel selector, not the
   preflight checks (the preflight inspection is Task II.A).
   Operation of Systems (PA.I.G): K1e, the fuel, oil and hydraulic systems, is on the knowledge test and the oral, and
   skill element S1 is operating the systems on the flight, starting with the fuel selector (mark 1). */
ROUTE.fosysop = (ms, ui) => rvSvg(150, 'The Operation of Systems Task on the checkride. The fuel, oil and hydraulic systems, element K1e, are on the knowledge test and the oral. The flight column lists skill element S1, operating the systems, which the examiner watches as you use the fuel selector at mark 1.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'I.G.K1e', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Fuel, oil', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'and', { s: 12.5, a: 'middle' }) + rvT(x, 114, 'hydraulic', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
    + rvT(210, 96, 'Using the fuel', { s: 12.5 }) + rvT(210, 112, 'selector', { s: 12.5 })
    + rvMarks([[196, 100]], ms));
}
/* ---- content/school/_fig/route_fvground.js ---- */
{
/* ROUTE.fvground: the checkride flight's figure ("What the examiner watches") for lesson fog-visibility-and-obstructions.
   Weather Information (PA.I.C): K3j (fog and mist) and K3l (obstructions to visibility) are on the knowledge test and
   the oral. The Task's skills are a weather briefing (S1), analyzing at least three K3 conditions (S2) and a go/no-go
   decision (S3), all done on the ground. */
ROUTE.fvground = (ms, ui) => rvSvg(156, "The Weather Information Task on the checkride. Elements K3j, fog and mist, and K3l, obstructions to visibility, are on the knowledge test and the oral. The flight column lists the Task's skills: S1, a weather briefing, S2, analyzing at least three K3 conditions, and S3, the go or no-go decision. All three happen before the flight.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="148" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="148" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="148" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3j', 40], ['I.C.K3l', 70]].map(([c, y]) => `<rect class="k-acc" x="${x - 32}" y="${y}" width="64" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 124, 'Fog and', { s: 12.5, a: 'middle' }) + rvT(x, 140, 'visibility', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 144, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_gcglass.js ---- */
{
/* ROUTE.gcglass: the checkride flight's figure ("What the examiner watches") for lesson
   glass-cockpit-avionics-and-automation. Unfamiliar avionics (PA.I.A.R2), avionics (PA.I.G.K1g), monitoring automated
   systems (PA.I.G.R3), automation and portable electronic devices (PA.II.B.R1), automated navigation (PA.VI.B.R1),
   automation in an unusual attitude (PA.VIII.E.K4) and an electronic display malfunction (PA.IX.C.K2d) are on the
   knowledge test and the oral. On the flight the examiner watches skill elements II.B.S3, programming and managing the
   automation (mark 1), VI.B.S1, using the electronic navigation system (mark 2), and I.G.S1, operating the systems
   (mark 3). */
ROUTE.gcglass = (ms, ui) => rvSvg(242, 'Where this lesson is tested. On the knowledge test and the oral: unfamiliar avionics, the avionics themselves, monitoring automated systems, automation and portable electronic devices, automated navigation, automation in an unusual attitude and a display malfunction. On the flight the examiner watches you program and manage the automation at mark 1, use the electronic navigation system at mark 2 and operate the systems at mark 3.',
    '<rect class="k-card s-acc" x="4" y="4" width="74" height="234" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="82" y="4" width="74" height="234" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="160" y="4" width="156" height="234" rx="10" stroke-width="1.6"/>'
    + rvT(41, 26, 'Test', { b: 1, a: 'middle' }) + rvT(119, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(238, 26, 'Flight', { b: 1, a: 'middle' })
    + [41, 119].map(x => ['I.A.R2', 'I.G.K1g', 'I.G.R3', 'II.B.R1', 'VI.B.R1', 'VIII.E.K4', 'IX.C.K2d'].map((c, i) => `<rect class="k-acc" x="${x - 33}" y="${40 + i * 28}" width="66" height="22" rx="6"/>` + rvT(x, 55.5 + i * 28, c, { c: 'k-on', m: 1, s: 10.5, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="168" y="56" style="font-size:12px"><tspan class="k-acc mono">II.B.S3</tspan> Automation</text>`
    + rvT(190, 78, 'Program, monitor', { s: 12 })
    + `<text class="k-ink" x="168" y="124" style="font-size:12px"><tspan class="k-acc mono">VI.B.S1</tspan> Navigation</text>`
    + rvT(190, 146, 'Fly by GPS or VOR', { s: 12 })
    + `<text class="k-ink" x="168" y="192" style="font-size:12px"><tspan class="k-acc mono">I.G.S1</tspan> Systems</text>`
    + rvT(190, 214, 'Operate them', { s: 12 })
    + rvMarks([[178, 74], [178, 142], [178, 210]], ms));
}
/* ---- content/school/_fig/route_gyvac.js ---- */
{
/* ROUTE.gyvac: the checkride flight's figure ("What the examiner watches") for lesson
   gyroscopic-instruments-and-vacuum. The vacuum system and its instruments (PA.I.G.K1h), the attitude indication in the
   four basic instrument maneuvers (PA.VIII.A-D.K1b) and a vacuum malfunction (PA.IX.C.K2b) are on the knowledge test
   and the oral. On the flight the examiner watches I.G.S1, operating the systems (mark 1), VIII.D.S1, a standard-rate
   turn to a heading by instruments (mark 2), and IX.C.S1, a simulated emergency (mark 3). */
ROUTE.gyvac = (ms, ui) => rvSvg(176, 'Where this lesson is tested. On the knowledge test and the oral: the gyro instruments and the vacuum system, the attitude indication in instrument flight, and a vacuum failure. On the flight the examiner watches you operate the systems at mark 1, fly a standard-rate turn by instruments at mark 2 and handle a simulated emergency at mark 3.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="168" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="168" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="168" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.G.K1h', 'VIII.A-D', 'IX.C.K2b'].map((c, i) => `<rect class="k-acc" x="${x - 35}" y="${40 + i * 28}" width="70" height="22" rx="6"/>` + rvT(x, 55.5 + i * 28, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="52" style="font-size:12.5px"><tspan class="k-acc mono">I.G.S1</tspan> Systems</text>`
    + rvT(210, 70, 'Suction gauge', { s: 12.5 })
    + `<text class="k-ink" x="186" y="100" style="font-size:12.5px"><tspan class="k-acc mono">VIII.D.S1</tspan> Turns</text>`
    + rvT(210, 118, 'Standard rate', { s: 12.5 })
    + `<text class="k-ink" x="186" y="148" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S1</tspan> Failure</text>`
    + rvT(210, 166, 'Simulated', { s: 12.5 })
    + rvMarks([[196, 66], [196, 114], [196, 162]], ms));
}
/* ---- content/school/_fig/route_hxground.js ---- */
{
/* ROUTE.hxground: the checkride flight's figure ("What the examiner watches") for lesson
   hypoxia-hyperventilation-and-oxygen. Human Factors (PA.I.H): hypoxia, hyperventilation, ears and sinuses and scuba
   (K1a, K1b, K1c, K1l) are on the knowledge test and the oral, and skill element S1, matching symptoms to causes and
   cures, is asked on the ground. Nothing here is flown. */
ROUTE.hxground = (ms, ui) => rvSvg(150, "The Human Factors Task on the checkride. Hypoxia, hyperventilation, ear and sinus problems and scuba diving, elements K1a, K1b, K1c and K1l, are on the knowledge test and the oral. The flight column lists skill element S1, matching symptoms to their causes and cures, which the examiner asks on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.H.K1', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Hypoxia,', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'breathing,', { s: 12.5, a: 'middle' }) + rvT(x, 114, 'ears, scuba', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Symptom to cure</text>`
    + rvT(186, 76, 'asked on the ground', { s: 12.5 })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_icground.js ---- */
{
/* ROUTE.icground: the checkride flight's figure ("What the examiner watches") for lesson icing-frost-and-ice-protection.
   Weather Information (PA.I.C) K3i and K3k and Operation of Systems (PA.I.G) K1j are on the knowledge test and the oral.
   On the flight the examiner watches skill element I.G.S1, operating the airplane's systems by its checklist, the pitot
   heat among them (mark 1). */
ROUTE.icground = (ms, ui) => rvSvg(166, 'Icing on the checkride. Elements K3i, icing and freezing level information, and K3k, frost, of Weather Information, and K1j, deicing and anti-icing, of Operation of Systems, are on the knowledge test and the oral. The flight column lists skill element I.G.S1, operating the systems with the checklist, the pitot heat among them, at mark 1.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="158" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="158" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="158" rx="10" stroke-width="1.6"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3i', 40], ['I.C.K3k', 70], ['I.G.K1j', 100]].map(([c, y]) => `<rect class="k-acc" x="${x - 34}" y="${y}" width="68" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 140, 'Icing, frost', { s: 12.5, a: 'middle' }) + rvT(x, 156, 'and ice gear', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
  + rvT(210, 74, 'Pitot heat and', { s: 12.5 }) + rvT(210, 90, 'any ice gear,', { s: 12.5 }) + rvT(210, 106, 'by the checklist', { s: 12.5 })
  + rvT(246, 146, 'Frost off first', { c: 'k-muted', s: 12.5, a: 'middle' })
  + rvMarks([[196, 78]], ms));
}
/* ---- content/school/_fig/route_ieground.js ---- */
{
/* ROUTE.ieground: the checkride flight's figure ("What the examiner watches") for lesson
   required-and-inoperative-equipment. The day and night VFR lists (I.B.K3), inoperative equipment, the MEL, the KOEL
   and the records and placards (I.B.K3a to K3d), and the risks (I.B.R1, II.B.R2) are asked on the test and the oral.
   The Airworthiness Task's skill element S3, operating with inoperative equipment, is shown on the ground, never flown. */
ROUTE.ieground = (ms, ui) => rvSvg(200, "The checkride's view of this lesson. The day and night VFR equipment, flying with inoperative equipment, the MEL, the KOEL, the records and placards, and inoperative equipment found before flight, elements I.B.K3 to I.B.K3d, I.B.R1 and II.B.R2, are on the knowledge test and the oral. The flight column lists the Airworthiness Task's skill element S3, shown on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="192" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="192" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="192" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.B.K3', 'I.B.K3a', 'I.B.K3b', 'I.B.K3c', 'I.B.K3d', 'I.B.R1', 'II.B.R2'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${36 + 22 * i}" width="64" height="18" rx="6"/>` + rvT(x, 49 + 22 * i, c, { c: 'k-on', m: 1, s: 11.5, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="60" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Inoperative</text>`
    + rvT(210, 78, 'equipment', { s: 12.5 })
    + rvT(246, 166, 'Shown on the ground,', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 182, 'never flown', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_imground.js ---- */
{
/* ROUTE.imground: the checkride flight's figure ("What the examiner watches") for lesson
   inspections-ads-and-maintenance-records. Inspections and records (I.B.K1b), ADs and SAIBs (I.B.K1c), special flight
   permits (I.B.K1d), the owner's and the pilot's duties (I.B.K1e) and preventive maintenance (I.B.K2) are asked on the
   test and the oral, and the Airworthiness Task's skill elements S1 and S2 are shown on the ground, never flown. */
ROUTE.imground = (ms, ui) => rvSvg(180, "The checkride's view of this lesson. Inspections and records, ADs and SAIBs, special flight permits, the owner's and the pilot's duties and preventive maintenance, elements I.B.K1b to I.B.K1e and I.B.K2, are on the knowledge test and the oral. The flight column lists the Airworthiness Task's skill elements S1 and S2, shown on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="172" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="172" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="172" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.B.K1b', 'I.B.K1c', 'I.B.K1d', 'I.B.K1e', 'I.B.K2'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${38 + 26 * i}" width="64" height="20" rx="6"/>` + rvT(x, 52.5 + 26 * i, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + [['S1', 'Find the papers'], ['S2', 'Airworthy or not']].map(([c, t], i) => `<text class="k-ink" x="186" y="${60 + 24 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 146, 'Shown on the ground,', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 162, 'never flown', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_lpground.js ---- */
{
/* ROUTE.lpground: the checkride flight's figure ("What the examiner watches") for lesson
   after-landing-parking-and-securing. Shutdown, securing and the post-flight inspection (XII.A.K1), documenting
   discrepancies (K2), activities and distractions (R1), airport security (R3) and passengers on the ramp (R4) are asked
   on the test and the oral. On the flight the examiner watches the skill elements every time: parking with care for
   people and property (XII.A.S2), the checklists (S3), the post-flight inspection and the write-up (S4) and securing the
   airplane (S5). */
ROUTE.lpground = (ms, ui) => {
  const codes = ['XII.A.K1', 'XII.A.K2', 'XII.A.R1', 'XII.A.R3', 'XII.A.R4'];
  return rvSvg(250, "The checkride's view of this lesson. Shutdown, securing and the post-flight inspection, documenting discrepancies, activities and distractions, airport security and passengers on the ramp, elements XII.A.K1, K2, R1, R3 and R4, are on the knowledge test and the oral. On the flight the examiner watches skill elements XII.A.S2 to S5 every time.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="242" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="242" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="242" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => codes.map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 19 * i}" width="68" height="16" rx="6"/>` + rvT(x, 46 + 19 * i, c, { c: 'k-on', m: 1, s: 11, a: 'middle' })).join('')).join('')
    + rvT(184, 46, 'After landing', { b: 1, s: 12 })
    + [['A.S2', 'Park'], ['A.S3', 'Checklists'], ['A.S4', 'Inspect, log'], ['A.S5', 'Secure']].map(([c, t], i) => `<text class="k-ink" x="184" y="${64 + 17 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join(''));
};
}
/* ---- content/school/_fig/route_lsnordo.js ---- */
{
/* ROUTE.lsnordo: the checkride flight's figure ("What the examiner watches") for lesson
   light-signals-lost-comms-and-emergencies. Mark 1 is where you select the next frequency, mark 2 the tower's call you
   acknowledge and follow, and mark 3 a stretch flown by reference to instruments, if the examiner asks for one. */
ROUTE.lsnordo = (ms, ui) => rvSvg(164, 'Chart-style map. Your route runs east toward a towered airport. Mark 1 is where you select and activate the next frequency. Mark 2 is near the airport, where you acknowledge the tower and follow its instructions. Mark 3, between them, is a stretch flown by reference to instruments, if the examiner asks for one.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<circle class="k-none s-sblue" cx="262" cy="80" r="40" stroke-width="2" stroke-dasharray="6 4"/>'
    + '<rect class="k-slate" x="240" y="74" width="44" height="12" rx="2"/>'
    + rvLine('M14 80H240') + rvMarks([[40, 80], [214, 80], [146, 80]], ms) + sprite('c172s-top', 96, 80, 30, 90)
    + rvT(14, 66, ui.flight_fig_route, { s: 12.5 }) + rvT(262, 140, 'Towered airport', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/route_ltflight.js ---- */
{
/* ROUTE.ltflight: the checkride flight's figure ("What the examiner watches") for lesson left-turning-tendencies.
   Aerodynamics (PA.I.F.K3) and left-turning tendencies (PA.IV.C.K6) are asked on the knowledge test and the oral. On the
   soft-field takeoff the examiner watches S13 every time: directional control throughout the takeoff and climb. */
ROUTE.ltflight = (ms, ui) => rvSvg(150, "The checkride's view of this lesson. Aerodynamics, element I.F.K3, and left-turning tendencies, element IV.C.K6, are on the knowledge test and the oral. On the soft-field takeoff the examiner watches skill element S13 every time: directional control throughout the takeoff and climb.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="38" width="68" height="22" rx="6"/>` + rvT(x, 53.5, 'IV.C.K6', { c: 'k-on', m: 1, s: 12, a: 'middle' })
      + `<rect class="k-acc" x="${x - 34}" y="66" width="68" height="22" rx="6"/>` + rvT(x, 81.5, 'I.F.K3', { c: 'k-on', m: 1, s: 12, a: 'middle' })
      + rvT(x, 108, 'Torque and', { s: 12, a: 'middle' }) + rvT(x, 124, 'P-factor', { s: 12, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S13</tspan> Directional</text>`
    + rvT(212, 72, 'control through', { s: 12.5 })
    + rvT(212, 90, 'the takeoff and', { s: 12.5 })
    + rvT(212, 108, 'the climb', { s: 12.5 })
    + rvT(246, 136, 'Soft-field takeoff', { c: 'k-muted', s: 12, a: 'middle' }));
}
/* ---- content/school/_fig/route_maground.js ---- */
{
/* ROUTE.maground: the checkride flight's figure ("What the examiner watches") for lesson
   minimum-altitudes-and-other-flight-rules. Privileges and limitations (PA.I.A.K2) and altitude selection (PA.I.D.K2)
   are knowledge elements, on the knowledge test and the oral. Neither is a skill element of the flight. */
ROUTE.maground = (ms, ui) => rvSvg(150, "Where these rules are tested. Privileges and limitations, element I.A.K2, and altitude selection, element I.D.K2, are on the knowledge test and the oral. Neither is a flight item on the checkride.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.A.K2', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + `<rect class="k-acc" x="${x - 32}" y="70" width="64" height="22" rx="6"/>` + rvT(x, 85.5, 'I.D.K2', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 114, 'Rules and', { s: 12.5, a: 'middle' }) + rvT(x, 130, 'altitudes', { s: 12.5, a: 'middle' })).join('')
    + rvT(246, 60, 'Knowledge items', { s: 12.5, a: 'middle' }) + rvT(246, 76, 'only', { s: 12.5, a: 'middle' })
    + rvT(246, 122, 'Not a flight item', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'on the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_mbground.js ---- */
{
/* ROUTE.mbground: the checkride flight's figure ("What the examiner watches") for lesson
   medical-certificates-and-basicmed. Pilot Qualifications (PA.I.A): K3 and K5 are on the knowledge test and the oral,
   and the one skill element S1 is a PIC scenario the examiner gives on the ground. Nothing here is flown. */
ROUTE.mbground = (ms, ui) => rvSvg(150, "The Pilot Qualifications Task on the checkride. Medical certificates and BasicMed, elements K3 and K5, are on the knowledge test and the oral. The flight column lists the Task's one skill element, S1, a pilot in command scenario the examiner gives on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.A.K3', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + `<rect class="k-acc" x="${x - 32}" y="68" width="64" height="22" rx="6"/>` + rvT(x, 83.5, 'I.A.K5', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 110, 'Medical', { s: 12.5, a: 'middle' }) + rvT(x, 126, 'BasicMed', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> PIC scenario</text>`
    + rvT(186, 76, 'on the ground', { s: 12.5 })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_mccmp.js ---- */
{
/* ROUTE.mccmp: the checkride flight's figure ("What the examiner watches") for lesson magnetic-compass. Magnetic
   compass errors (PA.VI.A.K2) are on the knowledge test and the oral. On the flight the examiner watches skill element
   VI.A.S4, using the magnetic direction indicator in navigation, including turns to headings (mark 1). */
ROUTE.mccmp = (ms, ui) => rvSvg(150, 'Where this lesson is tested. On the knowledge test and the oral: magnetic compass errors. On the flight the examiner watches you use the magnetic compass in navigation, including turns to headings, at mark 1.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'VI.A.K2', { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">VI.A.S4</tspan> Compass</text>`
    + rvT(210, 76, 'Turns to headings', { s: 12.5 })
    + rvMarks([[196, 72]], ms));
}
/* ---- content/school/_fig/route_mfsys.js ---- */
{
/* ROUTE.mfsys: the checkride flight's figure ("What the examiner watches") for lesson system-malfunctions-fire-and-doors.
   System abnormalities and their detection and management (PA.I.G.K2, R1, R2), gear, flap and trim failures (IX.C.K2e,
   K2f), smoke and fire (K3), an open door or window (K5) and the risks R1 to R4 are asked on the test and the oral. On
   the flight the examiner watches skill element IX.C.S1, your action for a simulated emergency (mark 1), and IX.C.S2,
   the checklist (mark 2). */
ROUTE.mfsys = (ms, ui) => rvSvg(258, "Where this lesson is tested. On the knowledge test and the oral: system abnormalities and how you detect and manage them, gear, flap and trim failures, smoke and fire, an open door or window, and the risks of checklist use, distraction, an undesired aircraft state and startle, I.G.K2, R1, R2 and IX.C.K2e, K2f, K3, K5 and R1 to R4. On the flight the examiner watches your action for a simulated emergency at mark 1 and the checklist at mark 2.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="250" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="250" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="250" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.G.K2', 'I.G.R1', 'I.G.R2', 'IX.C.K2e', 'IX.C.K2f', 'IX.C.K3', 'IX.C.K5', 'IX.C.R1', 'IX.C.R2', 'IX.C.R3', 'IX.C.R4'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 19.5 * i}" width="68" height="16" rx="5"/>` + rvT(x, 46 + 19.5 * i, c, { c: 'k-on', m: 1, s: 10.5, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="58" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S1</tspan> Action</text>`
    + rvT(210, 80, 'For the emergency', { s: 12.5 })
    + `<text class="k-ink" x="186" y="130" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S2</tspan> Checklist</text>`
    + rvT(210, 152, 'Every item', { s: 12.5 })
    + rvMarks([[196, 76], [196, 148]], ms));
}
/* ---- content/school/_fig/route_msground.js ---- */
{
/* ROUTE.msground: the checkride flight's figure ("What the examiner watches") for lesson airport-markings-and-signs.
   Your taxi route from the ramp to the runway: mark 1 is the taxi itself, following the markings, signs and
   clearances, and mark 2 the runway holding position marking, where you stop before the solid lines. */
ROUTE.msground = (ms, ui) => rvSvg(164, 'Top view of a taxi route. It runs from the ramp along a taxiway to a runway. Mark 1 is on the taxiway, where you follow the markings, signs and clearances. Mark 2 is at the holding position marking before the runway, where you stop before the solid lines.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect x="0" y="12" width="320" height="36" style="fill:#3B4252"/>'
    + '<rect x="24" y="112" width="110" height="40" style="fill:#3B4252"/>'
    + '<rect x="134" y="124" width="140" height="18" style="fill:#3B4252"/>'
    + '<rect x="256" y="48" width="18" height="94" style="fill:#3B4252"/>'
    + '<path d="M256 58H274M256 62H274" stroke-width="1.6" stroke-dasharray="3 2" style="stroke:#FACC15;fill:none"/>'
    + '<path d="M256 66H274M256 70H274" stroke-width="1.8" style="stroke:#FACC15;fill:none"/>'
    + rvLine('M80 132H265V80') + rvMarks([[190, 133], [265, 88]], ms) + sprite('c172s-top', 112, 132, 26, 90)
    + rvT(30, 106, 'Ramp', { b: 1 }) + rvT(14, 70, ui.flight_fig_route, { s: 12.5 }) + '<text x="160" y="34" text-anchor="middle" style="fill:#F8FAFC;font-size:13px">Runway</text>');
}
/* ---- content/school/_fig/route_mtground.js ---- */
{
/* ROUTE.mtground: the checkride flight's figure ("What the examiner watches") for lesson metar-speci-and-pireps.
   Weather Information (PA.I.C): K2a, airport observations and pilot reports, is on the knowledge test and the oral. On
   the checkride you read them on the ground, and weigh them for the go/no-go decision (S3). */
ROUTE.mtground = (ms, ui) => rvSvg(150, 'The Weather Information Task on the checkride. Element K2a, METARs, SPECIs and pilot reports, is on the knowledge test and the oral. In the flight column, you read the reports before the flight, and S3 is the go or no-go decision. Both happen on the ground.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="40" width="68" height="22" rx="6"/>` + rvT(x, 55.5, 'I.C.K2a', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + rvT(x, 96, 'METAR', { s: 12.5, a: 'middle' }) + rvT(x, 112, 'and PIREP', { s: 12.5, a: 'middle' })).join('')
  + rvT(186, 62, 'Read the reports', { s: 12.5 })
  + `<text class="k-ink" x="186" y="96" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_mvground.js ---- */
{
/* ROUTE.mvground: the checkride flight's figure ("What the examiner watches") for lesson moisture-stability-and-clouds.
   Weather Information (PA.I.C): K3a, K3d and K3f are on the knowledge test and the oral. The Task's skills are a
   weather briefing (S1), analyzing at least three K3 conditions (S2) and a go/no-go decision (S3), all done on the
   ground. */
ROUTE.mvground = (ms, ui) => rvSvg(156, "The Weather Information Task on the checkride. Elements K3a, atmospheric composition and stability, K3d, moisture and precipitation, and K3f, clouds, are on the knowledge test and the oral. The flight column lists the Task's skills: S1, a weather briefing, S2, analyzing at least three K3 conditions, and S3, the go or no-go decision. All three happen before the flight.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="148" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="148" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="148" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3a', 34], ['I.C.K3d', 60], ['I.C.K3f', 86]].map(([c, y]) => `<rect class="k-acc" x="${x - 32}" y="${y}" width="64" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 124, 'Weather', { s: 12.5, a: 'middle' }) + rvT(x, 140, 'theory', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 144, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_ngground.js ---- */
{
/* ROUTE.ngground: the checkride flight's figure ("What the examiner watches") for lesson night-operations. Night
   Operations (PA.XI.A) has knowledge and risk management elements only, and its skills are left blank, so the
   examiner asks it on the ground. Nothing here is flown. */
ROUTE.ngground = (ms, ui) => rvSvg(150, "The Night Operations Task on the checkride. Night vision, equipment, position lights, taxi and illusions, with the risks of night flying, are on the knowledge test and the oral. The Task has no skill elements, so the flight column shows none, and none of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'XI.A', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Eyes, lights,', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'taxi, illusions,', { s: 12.5, a: 'middle' }) + rvT(x, 114, 'night risks', { s: 12.5, a: 'middle' })).join('')
    + rvT(246, 54, 'No skill elements', { s: 12.5, a: 'middle', b: 1 })
    + rvT(246, 76, 'asked on the ground', { s: 12.5, a: 'middle' })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_ntflight.js ---- */
{
/* ROUTE.ntflight: the checkride flight's figure ("What the examiner watches") for lesson normal-takeoff-and-climb.
   Configuration (IV.A.K3), abnormal operations and their planning (R3, R3a, R3b), collision hazards (R4), low-altitude
   risk (R5) and distractions (R6) are asked on the test and the oral. On the flight the examiner watches the Task's
   skill elements every time: power (S7), rotation (S9), pitch for VY (S11), configuration
   (S12), VY to a safe altitude (S13) and directional control (S14); noise abatement (S15) where the airport has it. */
ROUTE.ntflight = (ms, ui) => rvSvg(196, "The checkride's view of this lesson. Configuration, rejected takeoff and engine failure planning, collision hazards, low-altitude risk and distractions, elements IV.A.K3, R3, R3a, R3b, R4, R5 and R6, are on the knowledge test and the oral. On the flight the examiner watches skill elements S7, S9, S11, S12, S13 and S14 every time, and S15 where the airport has noise abatement procedures.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="188" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="188" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="188" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['IV.A.K3', 'IV.A.R3', 'IV.A.R3a', 'IV.A.R3b', 'IV.A.R4', 'IV.A.R5', 'IV.A.R6'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 22 * i}" width="68" height="18" rx="6"/>` + rvT(x, 47 + 22 * i, c, { c: 'k-on', m: 1, s: 11, a: 'middle' })).join('')).join('')
    + [['S7', 'Smooth power'], ['S9', 'Rotate, to VY'], ['S11', 'Pitch for VY'], ['S12', 'Configure'], ['S13', 'VY +10/-5'], ['S14', 'Track and drift'], ['S15', 'Noise rules*']].map(([c, t], i) => `<text class="k-ink" x="184" y="${46 + 17 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 184, '*where they apply', { c: 'k-muted', s: 11.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_pcground.js ---- */
{
/* ROUTE.pcground: the checkride flight's figure ("What the examiner watches") for lesson pilot-certificates-and-the-path.
   Pilot Qualifications (PA.I.A): K1 is on the knowledge test and the oral, and the one skill element S1 is a PIC
   scenario the examiner gives on the ground. Nothing here is flown. */
ROUTE.pcground = (ms, ui) => rvSvg(150, "The Pilot Qualifications Task on the checkride. Certification requirements, element K1, are on the knowledge test and the oral. The flight column lists the Task's one skill element, S1, a pilot in command scenario the examiner gives on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.A.K1', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Certificate', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'rules', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> PIC scenario</text>`
    + rvT(186, 76, 'on the ground', { s: 12.5 })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_pdground.js ---- */
{
/* ROUTE.pdground: the checkride flight's figure ("What the examiner watches") for lesson poh-and-aircraft-documents.
   The certificates (I.B.K1a, I.B.K4) and the airplane's limitations (I.F.R2) are asked on the test and the oral, and
   the Airworthiness Task's skill elements S1 and S2 are shown on the ground, never flown. */
ROUTE.pdground = (ms, ui) => rvSvg(150, "The checkride's view of this lesson. The certificates, elements I.B.K1a and I.B.K4, and the airplane's limitations, element I.F.R2, are on the knowledge test and the oral. The flight column lists the Airworthiness Task's skill elements S1 and S2, shown on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.B.K1a', 'I.B.K4', 'I.F.R2'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${40 + 30 * i}" width="64" height="22" rx="6"/>` + rvT(x, 55.5 + 30 * i, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + [['S1', 'Find the papers'], ['S2', 'Airworthy or not']].map(([c, t], i) => `<text class="k-ink" x="186" y="${54 + 22 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 122, 'Shown on the ground,', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'never flown', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_pfground.js ---- */
{
/* ROUTE.pfground: the checkride flight's figure ("What the examiner watches") for lesson preflight-inspection. The
   airworthiness decision (II.A.K2), the preflight inspection (K3, K3a to K3d) and aviation security (R5) are asked on
   the test and the oral, and the Task's skill elements S1 (inspect with a checklist) and S2 (verify the airplane is in
   condition for safe flight and conforms to its type design) are watched on every checkride. */
ROUTE.pfground = (ms, ui) => rvSvg(150, "The checkride's view of this lesson. The airworthiness decision, the preflight inspection and aviation security, elements II.A.K2, K3 and R5, are on the knowledge test and the oral. On the checkride the examiner watches skill elements S1 and S2 every time: you inspect the airplane with a checklist and verify it is safe and conforms to its type design.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['II.A.K2', 'II.A.K3', 'II.A.R5'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${38 + 26 * i}" width="64" height="20" rx="6"/>` + rvT(x, 52 + 26 * i, c, { c: 'k-on', m: 1, s: 11.5, a: 'middle' })).join('')).join('')
    + [['S1', 'Inspect, checklist'], ['S2', 'Verify it is safe']].map(([c, t], i) => `<text class="k-ink" x="186" y="${54 + 22 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 122, 'Watched on every', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_ppground.js ---- */
{
/* ROUTE.ppground: the checkride flight's figure ("What the examiner watches") for lesson
   private-pilot-privileges-and-limitations. Pilot Qualifications (PA.I.A): K2 is on the knowledge test and the oral,
   and the one skill element S1 is a PIC scenario the examiner gives on the ground. Nothing here is flown. */
ROUTE.ppground = (ms, ui) => rvSvg(150, "The Pilot Qualifications Task on the checkride. Privileges and limitations, element K2, are on the knowledge test and the oral. The flight column lists the Task's one skill element, S1, a pilot in command scenario the examiner gives on the ground. None of it is flown.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.A.K2', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 82, 'Privileges', { s: 12.5, a: 'middle' }) + rvT(x, 98, 'and limits', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> PIC scenario</text>`
    + rvT(186, 76, 'on the ground', { s: 12.5 })
    + rvT(246, 122, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 138, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_psalt.js ---- */
{
/* ROUTE.psalt: the checkride flight's figure ("What the examiner watches") for lesson
   altimeter-vsi-and-pitot-static-failures. The pitot-static instruments (PA.I.G.K1h), their limits, errors and function
   in the four basic instrument maneuvers (PA.VIII.A-D.K1a, K1c) and a pitot-static malfunction (PA.IX.C.K2c) are on the
   knowledge test and the oral. On the flight the examiner watches I.G.S1, operating the systems (mark 1), VIII.A.S2,
   holding altitude within 200 feet by instruments (mark 2), and IX.C.S1, a simulated emergency (mark 3). */
ROUTE.psalt = (ms, ui) => rvSvg(176, 'Where this lesson is tested. On the knowledge test and the oral: the pitot-static instruments, their errors and how they work in instrument flight, and a pitot-static malfunction. On the flight the examiner watches you operate the systems at mark 1, hold altitude by instruments at mark 2 and handle a simulated emergency at mark 3.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="168" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="168" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="168" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.G.K1h', 'VIII.A-D', 'IX.C.K2c'].map((c, i) => `<rect class="k-acc" x="${x - 35}" y="${40 + i * 28}" width="70" height="22" rx="6"/>` + rvT(x, 55.5 + i * 28, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="52" style="font-size:12.5px"><tspan class="k-acc mono">I.G.S1</tspan> Systems</text>`
    + rvT(210, 70, 'Operate them', { s: 12.5 })
    + `<text class="k-ink" x="186" y="100" style="font-size:12.5px"><tspan class="k-acc mono">VIII.A.S2</tspan> Level</text>`
    + rvT(210, 118, '±200 feet', { s: 12.5 })
    + `<text class="k-ink" x="186" y="148" style="font-size:12.5px"><tspan class="k-acc mono">IX.C.S1</tspan> Failure</text>`
    + rvT(210, 166, 'Simulated', { s: 12.5 })
    + rvMarks([[196, 66], [196, 114], [196, 162]], ms));
}
/* ---- content/school/_fig/route_rhground.js ---- */
{
/* ROUTE.rhground: the checkride flight's figure ("What the examiner watches") for lesson
   regulations-handbooks-and-safety-reporting. Communications, Light Signals, and Runway Lighting Systems (PA.III.A):
   K8, NTSB accident and incident reporting, is on the knowledge test and the oral. Nothing about it is flown. */
ROUTE.rhground = (ms, ui) => rvSvg(150, 'The Communications Task on the checkride. NTSB accident and incident reporting, element K8, is on the knowledge test and the oral. The flight column is dashed because none of it is flown.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 36}" y="40" width="72" height="22" rx="6"/>` + rvT(x, 55.5, 'III.A.K8', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 90, 'NTSB', { s: 12.5, a: 'middle' }) + rvT(x, 106, 'reporting', { s: 12.5, a: 'middle' })).join('')
    + rvT(246, 82, 'Not flown on', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 98, 'the checkride', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_rkground.js ---- */
{
/* ROUTE.rkground: the checkride flight's figure ("What the examiner watches") for lesson how-pilots-manage-risk.
   Pilot self-assessment (II.A.K1) and the pilot, aircraft, environment and external pressure risks (II.A.R1 to R4) are
   asked on the test and the oral, and the Task's skill elements S3 (perform self-assessment) and S4 (continue to assess
   the environment) are watched on every checkride flight. */
ROUTE.rkground = (ms, ui) => rvSvg(184, "The checkride's view of this lesson. Pilot self-assessment and the pilot, aircraft, environment and external pressure risks, elements II.A.K1 and R1 to R4, are on the knowledge test and the oral. On the flight the examiner watches skill elements S3 and S4 every time: you assess yourself, and you keep assessing the environment.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="176" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="176" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="176" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['II.A.K1', 'II.A.R1', 'II.A.R2', 'II.A.R3', 'II.A.R4'].map((c, i) => `<rect class="k-acc" x="${x - 32}" y="${38 + 26 * i}" width="64" height="20" rx="6"/>` + rvT(x, 52 + 26 * i, c, { c: 'k-on', m: 1, s: 11.5, a: 'middle' })).join('')).join('')
    + [['S3', 'Assess yourself'], ['S4', 'Keep assessing'], ['', 'the environment']].map(([c, t], i) => `<text class="k-ink" x="186" y="${54 + 20 * i}" style="font-size:12.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 152, 'Watched on every', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(246, 168, 'checkride flight', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_rtlahso.js ---- */
{
/* ROUTE.rtlahso: the checkride flight's figure ("What the examiner watches") for lesson radio-towered-airports-and-lahso.
   Mark 1 is the first call to the tower about 15 miles out, mark 2 the readback of the landing clearance, and mark 3 the
   hold short point, or the go-around if the landing is rejected. */
ROUTE.rtlahso = (ms, ui) => rvSvg(164, "Chart-style map. Your route runs east toward a towered airport. Mark 1 is your first call to the tower, about 15 miles out. Mark 2 is your readback of the landing clearance on final. Mark 3 is at the runway, where you hold short as cleared or go around and tell the tower.",
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect class="k-slate" x="210" y="72" width="96" height="16" rx="2"/>'
    + '<rect class="k-slate" x="262" y="30" width="14" height="100" rx="2"/>'
    + '<path class="k-none s-amber" stroke-width="3" d="M254 72V88"/>'
    + rvLine('M14 80H210') + rvMarks([[46, 80], [150, 80], [236, 80]], ms) + sprite('c172s-top', 100, 80, 30, 90)
    + rvT(14, 66, ui.flight_fig_route, { s: 12.5 }) + rvT(258, 152, 'Towered airport', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/route_saground.js ---- */
{
/* ROUTE.saground: the checkride flight's figure ("What the examiner watches") for lesson
   surface-analysis-gfa-and-convective-outlook. Weather Information (PA.I.C): K2b, the surface analysis and ceiling and
   visibility charts, K2d, the GFA, and K2f, the convective outlook, are on the knowledge test and the oral. On the
   checkride you read them on the ground, and weigh them for the go/no-go decision (S3). */
ROUTE.saground = (ms, ui) => rvSvg(170, 'The Weather Information Task on the checkride. Elements K2b, the surface analysis and ceiling and visibility charts, K2d, the GFA, and K2f, the convective outlook, are on the knowledge test and the oral. In the flight column, you read the charts before the flight, and S3 is the go or no-go decision. Both happen on the ground.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="162" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="162" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="162" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => ['I.C.K2b', 'I.C.K2d', 'I.C.K2f'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${38 + i * 28}" width="68" height="22" rx="6"/>`
    + rvT(x, 53.5 + i * 28, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 140, 'Charts, GFA', { s: 12.5, a: 'middle' }) + rvT(x, 156, 'and outlook', { s: 12.5, a: 'middle' })).join('')
  + rvT(186, 72, 'Read the charts', { s: 12.5 })
  + `<text class="k-ink" x="186" y="106" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 158, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_scpilot.js ---- */
{
/* ROUTE.scpilot: the checkride flight's figure ("What the examiner watches") for lesson reading-the-sectional-chart.
   A route line on a chart-style map past a Class D, a town and a lake: mark 1 names the airspace ahead (I.E.S2),
   mark 2 matches a checkpoint on the chart to the ground (VI.A.S2), mark 3 keeps within 3 NM of the route (VI.A.S5). */
ROUTE.scpilot = (ms, ui) => rvSvg(164, 'Chart-style map. Your route runs east past a Class D in a dashed blue circle, a town and a lake. Mark 1 is where you name the airspace ahead, mark 2 is a checkpoint you match to the ground below, and mark 3 is where you check you are within 3 NM of the route.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<circle class="k-sblo s-sblue" cx="96" cy="38" r="30" stroke-width="2.2" stroke-dasharray="7 5"/>' + rvApt(96, 38)
    + '<rect class="k-amberlo" x="150" y="96" width="40" height="26" rx="6"/><ellipse class="k-water" cx="262" cy="112" rx="34" ry="16"/>'
    + rvLine('M14 84H306') + rvMarks([[56, 84], [170, 84], [262, 84]], ms) + sprite('c172s-top', 214, 84, 30, 90)
    + rvT(14, 150, ui.flight_fig_route, { s: 12.5 }) + rvT(140, 34, 'Class D', { c: 'k-sblue', b: 1 }));
}
/* ---- content/school/_fig/route_sfsys.js ---- */
{
/* ROUTE.sfsys: the checkride flight's figure ("What the examiner watches") for lesson stability-flight-controls-and-trim.
   Operation of Systems (PA.I.G): K1a, the primary flight controls, and K1b, the secondary flight controls, are on the
   knowledge test and the oral, and skill element S1 is operating the systems on the flight, the flight controls, flaps
   and trim among them (mark 1). */
ROUTE.sfsys = (ms, ui) => rvSvg(150, 'The Operation of Systems Task on the checkride. The primary flight controls, element K1a, and the secondary flight controls, element K1b, are on the knowledge test and the oral. The flight column lists skill element S1, operating the systems, which the examiner watches as you use the flight controls, flaps and trim at mark 1.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="38" width="68" height="22" rx="6"/>` + rvT(x, 53.5, 'I.G.K1a', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 76, 'Primary', { s: 12.5, a: 'middle' })
      + `<rect class="k-acc" x="${x - 34}" y="88" width="68" height="22" rx="6"/>` + rvT(x, 103.5, 'I.G.K1b', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
      + rvT(x, 126, 'Secondary', { s: 12.5, a: 'middle' })).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Operate systems</text>`
    + rvT(210, 96, 'Flight controls,', { s: 12.5 }) + rvT(210, 112, 'flaps and trim', { s: 12.5 })
    + rvMarks([[196, 100]], ms));
}
/* ---- content/school/_fig/route_sgground.js ---- */
{
/* ROUTE.sgground: the checkride flight's figure ("What the examiner watches") for lesson
   elts-survival-gear-parachutes-and-autoland. ELTs and other locating devices (IX.B.K5), ELT operation and testing
   (IX.D.K1), the fire extinguisher (K2), the gear for climate, mountains and water (K3 to K3c), the ballistic parachute
   and autoland (K4, K5) and the risks R1 to R3 are asked on the test and the oral. On the checkride the examiner sees
   the Task's three skill elements every time: identify the gear (S1), brief the passengers (S2) and simulate a ballistic
   parachute deployment (S3), if the airplane has one. */
ROUTE.sgground = (ms, ui) => rvSvg(280, "The checkride's view of this lesson. ELTs and other locating devices, ELT operation and testing, the fire extinguisher, the gear for climate, mountains and water, the ballistic parachute, the autoland, and the three risk elements, IX.B.K5 and IX.D.K1 to R3, are on the knowledge test and the oral. On the checkride the examiner sees skill elements S1 to S3 every time, S3 if the airplane has a parachute.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="272" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="272" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="272" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['IX.B.K5', 'IX.D.K1', 'IX.D.K2', 'IX.D.K3', 'IX.D.K3a', 'IX.D.K3b', 'IX.D.K3c', 'IX.D.K4', 'IX.D.K5', 'IX.D.R1', 'IX.D.R2', 'IX.D.R3'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 20 * i}" width="68" height="16" rx="5"/>` + rvT(x, 46 + 20 * i, c, { c: 'k-on', m: 1, s: 10.5, a: 'middle' })).join('')).join('')
    + [['S1', 'Identify gear'], ['S2', 'Brief passengers'], ['S3', 'Simulate chute']].map(([c, t], i) => `<text class="k-ink" x="184" y="${48 + 22 * i}" style="font-size:12px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 128, 'Every time,', { c: 'k-muted', s: 11.5, a: 'middle' })
    + rvT(246, 144, 'S3 if equipped', { c: 'k-muted', s: 11.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_ssflight.js ---- */
{
/* ROUTE.ssflight: the checkride flight's figure ("What the examiner watches") for lesson stalls-and-spins-explained.
   Stall aerodynamics and stall characteristics (VII.B.K1, K2 and VII.C.K1, K2) and spin aerodynamics, causes, phases
   and recovery (VII.D.K1 to K3) are asked on the test and the oral. On the flight the examiner watches the power-off and
   power-on stalls every time: coordinated flight (VII.B.S3, VII.C.S3) and the cues of the impending stall, then a
   prompt recovery after the full stall (VII.B.S7, VII.C.S7). Spin awareness has no skill elements: no spin is flown. */
ROUTE.ssflight = (ms, ui) => rvSvg(196, "The checkride's view of this lesson. Stall aerodynamics and stall characteristics, elements VII.B.K1, K2 and VII.C.K1, K2, and spin aerodynamics, causes, phases and recovery, elements VII.D.K1 to K3, are on the knowledge test and the oral. On the flight the examiner watches the power-off and power-on stalls every time: coordinated flight, skill elements B.S3 and C.S3, and the impending stall's cues, then a prompt recovery after the full stall, B.S7 and C.S7. No spin is flown on the checkride.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="188" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="188" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="188" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['VII.B.K1', 'VII.B.K2', 'VII.C.K1', 'VII.C.K2', 'VII.D.K1', 'VII.D.K2', 'VII.D.K3'].map((c, i) => `<rect class="k-acc" x="${x - 36}" y="${34 + 22 * i}" width="72" height="18" rx="6"/>` + rvT(x, 47 + 22 * i, c, { c: 'k-on', m: 1, s: 11, a: 'middle' })).join('')).join('')
    + rvT(184, 46, 'Power-off stall', { b: 1, s: 12 })
    + [['B.S3', 'Coordinated'], ['B.S7', 'Cues, then recover']].map(([c, t], i) => `<text class="k-ink" x="184" y="${66 + 18 * i}" style="font-size:11.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(184, 116, 'Power-on stall', { b: 1, s: 12 })
    + [['C.S3', 'Coordinated'], ['C.S7', 'Cues, then recover']].map(([c, t], i) => `<text class="k-ink" x="184" y="${136 + 18 * i}" style="font-size:11.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(246, 184, 'No spin is flown', { c: 'k-muted', s: 11, a: 'middle' }));
}
/* ---- content/school/_fig/route_tfground.js ---- */
{
/* ROUTE.tfground: the checkride flight's figure ("What the examiner watches") for lesson taf-and-winds-aloft.
   Weather Information (PA.I.C): K2c, the TAF, and K2e, the winds and temperatures aloft forecast, are on the knowledge
   test and the oral. On the checkride you read them on the ground, and weigh them for the go/no-go decision (S3). */
ROUTE.tfground = (ms, ui) => rvSvg(150, 'The Weather Information Task on the checkride. Elements K2c, the TAF, and K2e, the winds and temperatures aloft forecast, are on the knowledge test and the oral. In the flight column, you read the forecasts before the flight, and S3 is the go or no-go decision. Both happen on the ground.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => `<rect class="k-acc" x="${x - 34}" y="38" width="68" height="22" rx="6"/>` + rvT(x, 53.5, 'I.C.K2c', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + `<rect class="k-acc" x="${x - 34}" y="66" width="68" height="22" rx="6"/>` + rvT(x, 81.5, 'I.C.K2e', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + rvT(x, 112, 'TAF and', { s: 12.5, a: 'middle' }) + rvT(x, 128, 'winds aloft', { s: 12.5, a: 'middle' })).join('')
  + rvT(186, 62, 'Read the forecasts', { s: 12.5 })
  + `<text class="k-ink" x="186" y="96" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_tlflight.js ---- */
{
/* ROUTE.tlflight: the checkride flight's figure ("What the examiner watches") for lesson turns-load-factor-and-maneuvering-speed.
   The aerodynamics of steep turns (V.A.K2 and its parts a to e) and the effect of bank angle and groundspeed on rate and
   radius of turn (V.B.K3) are asked on the test and the oral. On the flight the examiner watches the steep turn every
   time: the entry speed (V.A.S2), a coordinated 45 degree bank (V.A.S3) and the tolerances (V.A.S5); in S-turns or
   turns around a point, a constant radius with wind correction (V.B.S4). */
ROUTE.tlflight = (ms, ui) => rvSvg(196, "The checkride's view of this lesson. The aerodynamics of steep turns, coordination, overbanking, maneuvering speed, load factor and accelerated stalls, and rate and radius of turn, elements V.A.K2 to K2e and V.B.K3, are on the knowledge test and the oral. On the flight the examiner watches the steep turn every time, skill elements V.A.S2, S3 and S5, and a constant radius with wind correction, V.B.S4, when the maneuver is S-turns or turns around a point.",
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="188" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="188" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-acc" x="176" y="4" width="140" height="188" rx="10" stroke-width="1.6"/>'
    + rvT(44, 24, 'Test', { b: 1, a: 'middle' }) + rvT(130, 24, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 24, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['V.A.K2', 'V.A.K2a', 'V.A.K2b', 'V.A.K2c', 'V.A.K2d', 'V.A.K2e', 'V.B.K3'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${34 + 22 * i}" width="68" height="18" rx="6"/>` + rvT(x, 47 + 22 * i, c, { c: 'k-on', m: 1, s: 11, a: 'middle' })).join('')).join('')
    + rvT(184, 46, 'Steep turn', { b: 1, s: 12 })
    + [['A.S2', 'At or below VA'], ['A.S3', 'Coordinated 45°'], ['A.S5', 'Hold ±100 feet']].map(([c, t], i) => `<text class="k-ink" x="184" y="${66 + 18 * i}" style="font-size:11.5px"><tspan class="k-acc mono">${c}</tspan> ${t}</text>`).join('')
    + rvT(184, 132, 'Ground reference', { b: 1, s: 12 })
    + `<text class="k-ink" x="184" y="152" style="font-size:11.5px"><tspan class="k-acc mono">B.S4</tspan> Even radius*</text>`
    + rvT(246, 184, '*S-turns or a point', { c: 'k-muted', s: 11, a: 'middle' }));
}
/* ---- content/school/_fig/route_tpflight.js ---- */
{
/* ROUTE.tpflight: the checkride flight's figure ("What the examiner watches") for lesson
   nontowered-airports-and-traffic-patterns. Mark 1 is the taxi, where you set the controls for the wind. Mark 2 is the 45
   entry, mark 3 the downwind leg at pattern altitude, and mark 4 the turn to final with the runway in sight. */
ROUTE.tpflight = (ms, ui) => rvSvg(164, 'Chart-style map of a nontowered airport. Mark 1 is on the taxiway, where you set the controls for the wind. Mark 2 is on the 45 degree entry to the downwind leg. Mark 3 is on the downwind leg, flown at pattern altitude. Mark 4 is on final, lined up with the runway in use.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect class="k-slate" x="150" y="110" width="130" height="16" rx="2"/>'
    + rvLine('M245 10L205 50') + rvLine('M205 50H120V118H150')
    + rvMarks([[128, 140], [232, 24], [176, 50], [134, 118]], ms) + sprite('c172s-top', 212, 43, 26, 225)
    + rvT(14, 24, ui.flight_fig_route, { s: 12.5 }) + rvT(215, 156, 'Nontowered airport', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/route_tsground.js ---- */
{
/* ROUTE.tsground: the checkride flight's figure ("What the examiner watches") for lesson
   thunderstorms-microbursts-and-wind-shear. Thunderstorms are a knowledge element (I.C.K3h), and wind shear,
   microbursts and turbulence are risk elements (III.B.R3, R2b of seven Area IV Tasks, the Area VII stall and slow
   flight Tasks), on the knowledge test and the oral. No skill element is about them alone, so nothing is marked on the
   flight. */
ROUTE.tsground = (ms, ui) => rvSvg(150, 'Thunderstorms and wind shear on the checkride. Elements I.C.K3h, III.B.R3, R2b of the Area IV takeoff and landing Tasks and the Area VII risk elements are on the knowledge test and the oral. The flight column says they are risks the examiner weighs, with no skill element of their own.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3h', 36], ['III.B.R3', 62], ['IV.*.R2b', 88], ['VII.*', 114]].map(([c, y]) => `<rect class="k-acc" x="${x - 34}" y="${y}" width="68" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
  + rvT(186, 52, 'Risks weighed', { s: 12.5 })
  + rvT(186, 70, 'on takeoff,', { s: 12.5 })
  + rvT(186, 88, 'landing and', { s: 12.5 })
  + rvT(186, 106, 'stalls, with no', { s: 12.5 })
  + rvT(186, 124, 'skill of its own', { s: 12.5 })
  + rvT(246, 140, 'Nothing flown alone', { c: 'k-muted', s: 12, a: 'middle' }));
}
/* ---- content/school/_fig/route_txground.js ---- */
{
/* ROUTE.txground: the checkride flight's figure ("What the examiner watches") for lesson
   taxiing-hot-spots-and-runway-incursions. Mark 1 is the readback of the taxi clearance at the ramp, mark 2 the airport
   diagram in view as you taxi (hollow: only where one is published; the review's RV.f.m2, 12-17), mark 3 the hold short line before the crossing runway, and mark 4 the departure
   runway, where you check the heading before you add power. */
ROUTE.txground = (ms, ui) => rvSvg(164, "Top view of an airport. Your taxi route runs from the ramp along a taxiway, across a crossing runway and onto the departure runway. Mark 1 is your readback of the taxi clearance at the ramp. Mark 2 is your airport diagram, out and in view as you taxi. Mark 3 is the hold short line before the crossing runway. Mark 4 is on the departure runway, where you check your heading before takeoff.",
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<rect class="k-slate" x="14" y="24" width="292" height="22" rx="2"/>'
    + '<rect class="k-slate" x="168" y="46" width="20" height="110" rx="2"/>'
    + '<rect class="k-slate" x="14" y="112" width="290" height="14" rx="2"/>'
    + '<rect class="k-slate" x="283" y="46" width="14" height="70" rx="2"/>'
    + '<path class="k-none s-amber" stroke-width="3" d="M160 110V128"/>'
    + rvLine('M40 150V119H290V35H60') + rvMarks([[40, 148], [66, 119], [152, 119], [120, 35]], ms)
    + sprite('c172s-top', 108, 119, 26, 90)
    + rvT(14, 96, ui.flight_fig_route, { s: 12.5 }) + rvT(240, 18, 'Departure runway', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/route_vsasi.js ---- */
{
/* ROUTE.vsasi: the checkride flight's figure ("What the examiner watches") for lesson airspeed-indicator-and-v-speeds.
   The pitot-static system and its flight instruments (PA.I.G.K1h) and airspeed with its limitations (PA.IX.A.K3) are on
   the knowledge test and the oral. On the flight the examiner watches skill element I.G.S1, operating the systems
   (mark 1), and IX.A.S5, holding the emergency descent airspeed within +0/-10 knots (mark 2). */
ROUTE.vsasi = (ms, ui) => rvSvg(150, 'Where this lesson is tested. On the knowledge test and the oral: the pitot-static system and the airspeed indicator, and airspeed with its limitations. On the flight the examiner watches you operate the systems at mark 1 and hold the emergency descent airspeed at mark 2.',
    '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
    + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6"/>'
    + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
    + [44, 130].map(x => ['I.G.K1h', 'IX.A.K3'].map((c, i) => `<rect class="k-acc" x="${x - 34}" y="${40 + i * 28}" width="68" height="22" rx="6"/>` + rvT(x, 55.5 + i * 28, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')).join('')
    + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">I.G.S1</tspan> Systems</text>`
    + rvT(210, 76, 'Operate them', { s: 12.5 })
    + `<text class="k-ink" x="186" y="106" style="font-size:12.5px"><tspan class="k-acc mono">IX.A.S5</tspan> Descent</text>`
    + rvT(210, 128, '+0/-10 knots', { s: 12.5 })
    + rvMarks([[196, 72], [196, 124]], ms));
}
/* ---- content/school/_fig/route_wbground.js ---- */
{
/* ROUTE.wbground: the checkride flight's figure ("What the examiner watches") for lesson weather-sources-and-briefings.
   Weather Information (PA.I.C): K1, the sources of weather data, is on the knowledge test and the oral. The Task's
   skills are a weather briefing (S1), analyzing at least three K3 conditions (S2) and a go/no-go decision (S3), all
   done on the ground. */
ROUTE.wbground = (ms, ui) => rvSvg(150, "The Weather Information Task on the checkride. Element K1, the sources of weather data, is on the knowledge test and the oral. The flight column lists the Task's skills: S1, a weather briefing, S2, analyzing at least three K3 conditions, and S3, the go or no-go decision. All three happen before the flight.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => `<rect class="k-acc" x="${x - 32}" y="40" width="64" height="22" rx="6"/>` + rvT(x, 55.5, 'I.C.K1', { c: 'k-on', m: 1, s: 12.5, a: 'middle' })
    + rvT(x, 96, 'Weather', { s: 12.5, a: 'middle' }) + rvT(x, 112, 'sources', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_wnground.js ---- */
{
/* ROUTE.wnground: "What the examiner watches" for lesson wind-and-turbulence. Its elements (PA.I.C.K3b wind and
   K3g turbulence) are tested on the knowledge test and the oral, and on the flight test nothing is flown: on the
   ground you get a briefing, analyze three K3 conditions and make a go or no-go call. */
ROUTE.wnground = (ms, ui) => rvSvg(150, "Where wind and turbulence are tested: the knowledge test and the oral exam both cover elements I.C.K3b and I.C.K3g under weather theory. On the flight test nothing is flown: on the ground you get a briefing, analyze three K3 conditions and make a go or no-go call.",
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['I.C.K3b', 40], ['I.C.K3g', 68]].map(([c, y]) => `<rect class="k-acc" x="${x - 32}" y="${y}" width="64" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12.5, a: 'middle' })).join('')
    + rvT(x, 112, 'Weather', { s: 12.5, a: 'middle' }) + rvT(x, 128, 'theory', { s: 12.5, a: 'middle' })).join('')
  + `<text class="k-ink" x="186" y="54" style="font-size:12.5px"><tspan class="k-acc mono">S1</tspan> Get a briefing</text>`
  + `<text class="k-ink" x="186" y="80" style="font-size:12.5px"><tspan class="k-acc mono">S2</tspan> Analyze three</text>`
  + rvT(210, 96, 'K3 conditions', { s: 12.5 })
  + `<text class="k-ink" x="186" y="120" style="font-size:12.5px"><tspan class="k-acc mono">S3</tspan> Go or no-go</text>`
  + rvT(246, 140, 'All on the ground', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/route_wtground.js ---- */
{
/* ROUTE.wtground: the checkride flight's figure ("What the examiner watches") for lesson wake-turbulence. Wake
   turbulence is a risk element (II.F.R3, III.B.R3 and R2d of seven Area IV Tasks), on the knowledge test and the oral.
   No skill element of these Tasks is about wake turbulence alone, so nothing is marked on the flight. */
ROUTE.wtground = (ms, ui) => rvSvg(150, 'Wake turbulence on the checkride. Elements II.F.R3, III.B.R3 and R2d of the Area IV takeoff and landing Tasks are on the knowledge test and the oral. The flight column says it is a risk element of those Tasks, with no skill element of its own.',
  '<rect class="k-card s-acc" x="4" y="4" width="80" height="142" rx="10" stroke-width="1.6"/><rect class="k-card s-acc" x="90" y="4" width="80" height="142" rx="10" stroke-width="1.6"/>'
  + '<rect class="k-card s-line" x="176" y="4" width="140" height="142" rx="10" stroke-width="1.6" stroke-dasharray="5 4"/>'
  + rvT(44, 26, 'Test', { b: 1, a: 'middle' }) + rvT(130, 26, 'Oral', { b: 1, a: 'middle' }) + rvT(246, 26, 'Flight', { b: 1, a: 'middle' })
  + [44, 130].map(x => [['II.F.R3', 36], ['III.B.R3', 62], ['IV.*.R2d', 88]].map(([c, y]) => `<rect class="k-acc" x="${x - 34}" y="${y}" width="68" height="22" rx="6"/>` + rvT(x, y + 15.5, c, { c: 'k-on', m: 1, s: 12, a: 'middle' })).join('')
    + rvT(x, 130, 'Wake risk', { s: 12.5, a: 'middle' })).join('')
  + rvT(186, 52, 'A risk element', { s: 12.5 })
  + rvT(186, 70, 'in II.F, III.B', { s: 12.5 })
  + rvT(186, 88, 'and seven IV', { s: 12.5 })
  + rvT(186, 106, 'Tasks, with no', { s: 12.5 })
  + rvT(186, 124, 'skill of its own', { s: 12.5 })
  + rvT(246, 140, 'Nothing flown alone', { c: 'k-muted', s: 12, a: 'middle' }));
}
/* ---- content/school/_fig/route_xpflight.js ---- */
{
/* ROUTE.xpflight: the checkride flight's figure ("What the examiner watches") for lesson
   transponders-ads-b-and-radar-services. Mark 1 is the first call to approach for flight following and the code it
   assigns, mark 2 a traffic call you answer and any instruction you follow, and mark 3 the end of the service: tell the
   controller, then squawk 1200. */
ROUTE.xpflight = (ms, ui) => rvSvg(164, 'Chart-style map. Your route runs east across the area of a radar facility. Mark 1 is your first call to approach for flight following, with the code it assigns. Mark 2 is a traffic call you answer while you follow its instructions. Mark 3 is where you tell the controller you are done, then squawk 1200.',
    '<rect class="k-land" x="0" y="0" width="320" height="164" rx="10"/>'
    + '<circle class="k-none s-sblue" cx="160" cy="80" r="62" stroke-width="2" stroke-dasharray="6 4"/>'
    + rvLine('M14 80H306') + rvMarks([[60, 80], [160, 80], [262, 80]], ms) + sprite('c172s-top', 110, 80, 30, 90)
    + rvApt(296, 80)
    + rvT(14, 66, ui.flight_fig_route, { s: 12.5 }) + rvT(160, 156, 'Radar service area', { c: 'k-sblue', b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/rt_air.js ---- */
{
/* FIG.rt_air: Radio calls, towered airports and LAHSO (lesson radio-towered-airports-and-lahso). Modes: 'ask' (the
   tower clears the airplane on final to land on runway 6R and hold short of taxiway Bravo; what do you read back?),
   'solved' (the same, with the full readback; `you`: its two lines, the default the draft's), 'freq' (towered: the tower frequency and two-way radio; nontowered: the
   CTAF and your intentions), 'call' (the four parts of a first call to the tower, about 15 miles out), 'readback' (what
   goes back to the controller: the call sign, runway, altitude, vectors, hold short), 'lahso' (top view: the available
   landing distance from the threshold to the hold short point, and the 1,000 ft and 3 SM minimum), 'reject' (a go-around
   after accepting LAHSO: keep clear of the crossing traffic and tell the tower). */
FIG.rt_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const bubble = (x, y, w, who, t1, t2, col) => {
    let c = R(x, y, w, t2 ? 58 : 40, 'k-card s-line', 10, ' stroke-width="1.2"');
    c += T(x + 12, y + 17, who, `z14 w8 k-${col}`);
    c += T(x + 12, y + 34, t1, 'z14');
    if (t2) c += T(x + 12, y + 51, t2, 'z14');
    return c;
  };
  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 136, 360, 92, 'k-land');
    b += R(20, 180, 320, 22, 'k-slate', 3) + T(34, 196, '6R', 'z14 w8 k-on');
    b += R(226, 140, 18, 88, 'k-slate', 2) + T(250, 156, 'B', 'z15 w8 k-amber halo');
    b += L(214, 180, 214, 202, 's-amber', 3) + L(209, 180, 209, 202, 's-amber', 2, ' stroke-dasharray="3 3"');
    b += sprite('c172s-side', 70, 160, 46, 6);
    b += bubble(8, 8, 344, 'Tower', 'Cessna 246L, cleared to land runway 6R,', 'hold short of taxiway Bravo.', 'sblue');
    if (mode === 'ask') {
      b += T(180, 112, '?', 'am z30 w8 k-amber');
      b += T(180, 246, 'What do you read back?', 'am z14 w7');
      return { vb: [360, 256], body: b, alt: 'An airplane on final for runway 6 right. Taxiway Bravo crosses the runway ahead, with a yellow hold short line before it. The tower says: Cessna 246L, cleared to land runway 6R, hold short of taxiway Bravo. What do you read back?' };
    }
    b += R(8, 72, 344, 58, 'k-card s-green', 10, ' stroke-width="1.6"');
    const you = Array.isArray(f.you) && f.you.length === 2 ? f.you : ['246L, wilco, cleared to land 6R,', 'hold short of Bravo.'];
    b += T(20, 89, 'You', 'z14 w8 k-green') + T(20, 106, you[0], 'z14') + T(20, 123, you[1], 'z14');
    b += T(180, 246, 'Call sign, runway and hold short', 'am z14 w8 k-green');
    return { vb: [360, 256], body: b, alt: `The same landing, solved. You answer: ${you.join(' ')} The readback has the call sign, the runway and the words hold short.` };
  }
  if (mode === 'freq') {
    const card = (x, t1, t2, rows, col) => {
      let c = R(x, 8, 166, 196, 'k-card s-line', 10, ' stroke-width="1.2"');
      c += T(x + 83, 32, t1, `am z15 w8 k-${col}`) + T(x + 83, 52, t2, 'am z14 k-muted');
      rows.forEach((r, i) => { c += T(x + 83, 92 + i * 26, r, i === 0 ? 'am z15 w8' : 'am z14'); });
      return c;
    };
    b += card(8, 'Towered', 'tower operating', ['Tower frequency', 'Two-way radio', 'required', 'A clearance to land'], 'sblue');
    b += card(186, 'Nontowered', 'no tower operating', ['The CTAF', 'UNICOM, MULTICOM,', 'FSS or tower', 'Say your intentions'], 'green');
    b += T(180, 228, 'Listed in aeronautical publications', 'am z14 k-muted');
    return { vb: [360, 240], body: b, alt: 'Two cards. At an airport with an operating tower, you call the tower frequency, two-way radio is required, and you need a clearance to land. At an airport with no operating tower, you use the CTAF, which may be UNICOM, MULTICOM, FSS or a tower frequency, and you say your intentions.' };
  }
  if (mode === 'call') {
    const parts = [['1', 'Who you call', 'Tower'], ['2', 'Who you are', 'Cessna 246L'], ['3', 'Where you are', '15 miles south'], ['4', 'What you want', 'Landing, with Charlie']];
    parts.forEach(([n, k, v], i) => {
      const y = 8 + i * 50;
      b += R(8, y, 344, 42, 'k-card s-line', 8, ' stroke-width="1.2"');
      b += Ci(30, y + 21, 12, 'k-acc') + T(30, y + 26, n, 'am z14 w8 k-on');
      b += T(52, y + 18, k, 'z14 k-muted') + T(52, y + 35, v, 'z15 w8');
    });
    b += T(180, 228, 'First call about 15 miles out', 'am z14 w7');
    return { vb: [360, 240], body: b, alt: 'Four numbered rows for a first call to the tower. One, who you call: the tower. Two, who you are: Cessna 246L. Three, where you are: 15 miles south. Four, what you want: landing, with information Charlie. Make the first call about 15 miles out.' };
  }
  if (mode === 'readback') {
    const rows = [['Your call sign', 'every readback'], ['Runway', 'with left, right or center'], ['Altitude', 'one two thousand five hundred'], ['Heading', 'vectors, in their order'], ['Hold short of', 'every LAHSO clearance']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 42;
      b += R(8, y, 344, 36, 'k-card s-line', 8, ' stroke-width="1.2"');
      b += T(22, y + 23, k, 'z15 w8') + T(340, y + 23, v, 'ae z14 k-muted');
    });
    b += T(180, 236, 'Numbers read back catch a misheard one', 'am z14 w7');
    return { vb: [360, 248], body: b, alt: 'Five rows of what to read back. Your call sign, in every readback. The runway, with left, right or center. An altitude, said as digits. Headings and vectors, in the order given. The words hold short of, in every LAHSO clearance.' };
  }
  if (mode === 'lahso') {
    b += R(0, 0, 360, 220, 'k-land');
    b += R(16, 88, 328, 40, 'k-slate', 3);
    b += R(250, 8, 40, 204, 'k-slate', 3);
    b += L(238, 88, 238, 128, 's-amber', 3.4) + L(232, 88, 232, 128, 's-amber', 2.4, ' stroke-dasharray="4 3"');
    b += R(184, 132, 48, 16, 'k-red', 2) + T(208, 145, '15-33', 'am z14 w8 k-on');
    b += T(30, 113, '6R', 'z15 w8 k-on');
    b += T(270, 24, 'Crossing runway', 'am z14 w7 k-on');
    b += dim(26, 70, 228, 70, 'green', 1.8) + T(127, 62, 'Available landing distance', 'am z14 w8 k-green halo');
    b += sprite('c172s-top', 70, 108, 30, 90);
    b += T(232, 168, 'Hold short', 'ae z14 w8 k-amber halo');
    b += T(180, 196, 'Ceiling 1,000 ft and 3 SM at least', 'am z14 w7 halo');
    return { vb: [360, 220], body: b, alt: 'Top view of runway 6 right with a crossing runway ahead. A yellow hold short line sits before the intersection, with a red sign beside it. A green dimension shows the available landing distance from the threshold to the hold short line. LAHSO needs a ceiling of at least 1,000 feet and 3 statute miles of visibility.' };
  }
  /* mode 'reject' */
  b += R(0, 160, 360, 60, 'k-land') + L(0, 160, 360, 160, 's-ink', 2);
  b += R(20, 156, 320, 6, 'k-slate', 2);
  b += L(250, 162, 250, 214, 's-muted', 1.4, ' stroke-dasharray="4 3"') + T(250, 210, 'Bravo', 'am z14 k-muted');
  b += L(236, 150, 236, 166, 's-amber', 3);
  b += P('M60 150 C120 150 160 130 220 98 L330 56', 'k-none s-green', ' stroke-width="2" stroke-dasharray="6 4"');
  b += sprite('c172s-side', 210, 104, 50, -16);
  b += T(16, 28, 'Go around', 'z15 w8 k-green') + T(16, 48, 'Keep clear of the crossing traffic', 'z14');
  b += T(16, 68, 'Tell the tower right away', 'z14 w7 k-sblue');
  return { vb: [360, 224], body: b, alt: 'Side view of a go-around after accepting a LAHSO clearance. The airplane climbs away over the runway before the hold short line at taxiway Bravo. Keep clear of the crossing traffic, and tell the tower right away.' };
};
}
/* ---- content/school/_fig/sa_air.js ---- */
{
/* FIG.sa_air: weather charts (lesson surface-analysis-gfa-and-convective-outlook). Fronts in the chart's own red and
   blue, isobars in muted ink, the rest ink. Modes:
   'chart' (a low with a cold front and a warm front, a high to the east, isobars 4 millibars apart), 'station' (the PHAK
   station model: overcast, 34 and 32 °F, a northwest wind at 20 knots, light snow, pressure up 2.8 millibars; spec p is
   the plotted pressure, default '147'. decode: true lists what each part means. ask: true puts a question mark on the
   pressure. solve: '<text>' shows the plotted pressure and what it decodes to), 'cat' (flight categories as the weather
   depiction chart draws them: IFR hatched, MVFR outlined, VFR blank), 'gfa' (the GFA's forecast tabs and its time slider
   from 14 hours back to 15 hours ahead), 'outlook' (the convective outlook's six categories, from general thunderstorms
   to high risk). */
FIG.sa_air = f => {
  f = f || {};
  const mode = f.mode || 'chart';
  let b = '';
  const ell = (cx, cy, rx, ry, cls, extra) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" class="${cls}"${extra || ''}/>`;
  /* A front along a straight segment: triangles (cold) or semicircles (warm) on the side the front moves toward. */
  const front = (x1, y1, x2, y2, kind, side, n) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    let nx = uy, ny = -ux;
    if (nx * side[0] + ny * side[1] < 0) { nx = -nx; ny = -ny; }
    const col = kind === 'cold' ? 'blue' : 'red';
    let s = L(x1, y1, x2, y2, 's-' + col, 3, ' stroke-linecap="round"');
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), px = x1 + dx * t, py = y1 + dy * t;
      const ax = px - ux * 8, ay = py - uy * 8, bx = px + ux * 8, by = py + uy * 8;
      if (kind === 'cold') s += P(`M${f1(ax)} ${f1(ay)} L${f1(px + nx * 13)} ${f1(py + ny * 13)} L${f1(bx)} ${f1(by)} Z`, 'k-blue');
      else s += P(`M${f1(ax)} ${f1(ay)} A8 8 0 0 ${nx * uy - ny * ux > 0 ? 1 : 0} ${f1(bx)} ${f1(by)} Z`, 'k-red');
    }
    return s;
  };

  if (mode === 'chart') {
    b += R(2, 2, 356, 200, 'k-card s-line', 10, ' stroke-width="1.2"');
    for (const [rx, ry] of [[26, 20], [52, 40], [78, 62]]) b += ell(98, 108, rx, ry, 'k-none s-muted', ' fill="none" stroke-width="1.4"');
    for (const [rx, ry] of [[26, 20], [50, 40]]) b += ell(292, 100, rx, ry, 'k-none s-muted', ' fill="none" stroke-width="1.4"');
    b += P('M196 4 C188 60 204 140 192 200', 'k-none s-muted', ' fill="none" stroke-width="1.4"');
    b += P('M222 4 C214 60 230 140 218 200', 'k-none s-muted', ' fill="none" stroke-width="1.4"');
    b += front(98, 108, 58, 198, 'cold', [1, 0.4], 3);
    b += front(98, 108, 176, 140, 'warm', [0.4, -1], 2);
    b += T(98, 116, 'L', 'am z22 w8 halo');
    b += T(292, 108, 'H', 'am z22 w8 halo');
    b += T(98, 51, '1008', 'am z14 mono k-muted halo') + T(98, 73, '1004', 'am z14 mono k-muted halo');
    b += T(292, 85, '1024', 'am z14 mono k-muted halo') + T(292, 65, '1020', 'am z14 mono k-muted halo');
    b += T(194, 22, '1012', 'am z14 mono k-muted halo') + T(222, 194, '1016', 'am z14 mono k-muted halo');
    b += T(70, 196, 'Cold front', 'z14 w8 k-blue halo') + T(150, 168, 'Warm front', 'am z14 w8 k-red halo');
    b += T(180, 226, 'Isobars every 4 millibars', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'A surface analysis chart. A low, marked L, has closed isobars labeled 1004 and 1008 millibars around it. A cold front runs south from the low with blue triangles, and a warm front runs east with red semicircles. To the east a high, marked H, has isobars of 1020 and 1024. Two open isobars, 1012 and 1016, lie between them. The isobars are 4 millibars apart.' };
  }

  if (mode === 'station') {
    const cx = 110, cy = 112, p = f.p || '147', dec = !!f.decode, hl = f.ask || f.solve;
    const u = [-Math.SQRT1_2, -Math.SQRT1_2], n = [Math.SQRT1_2, -Math.SQRT1_2];
    const sx = cx + u[0] * 15, sy = cy + u[1] * 15, ex = cx + u[0] * 76, ey = cy + u[1] * 76;
    b += L(sx, sy, ex, ey, 's-green', 2.4, ' stroke-linecap="round"');
    for (const k of [0, 12]) {
      const bx = ex - u[0] * k, by = ey - u[1] * k;
      b += L(bx, by, bx + n[0] * 22 + u[0] * 6, by + n[1] * 22 + u[1] * 6, 's-green', 2.4, ' stroke-linecap="round"');
    }
    b += Ci(cx, cy, 15, 'k-ink s-ink', ' stroke-width="1.6"');
    b += T(88, 106, '34', 'ae z16 w8 k-amber');
    b += T(88, 130, '**', 'ae z16 w8 k-sblue');
    b += T(88, 154, '32', 'ae z16 w8 k-cyan');
    if (hl) b += R(126, 88, 50, 26, 'k-amberlo s-amber', 6, ' stroke-width="1.6"');
    b += T(132, 107, p, 'z16 w8 mono k-blue');
    b += T(132, 154, '28', 'z16 w8 mono k-violet') + L(158, 153, 168, 139, 's-violet', 2.2);
    if (dec) {
      const rows = [['Overcast', 'k-ink'], ['Temperature 34 °F', 'k-amber'], ['Dew point 32 °F', 'k-cyan'], ['NW at 20 knots', 'k-green'],
        ['Light snow', 'k-sblue'], ['1014.7 millibars', 'k-blue'], ['Up 2.8 mb in 3 hours', 'k-violet']];
      rows.forEach(([t, c], i) => { b += T(196, 34 + i * 28, t, `z14 ${c}`); });
      return { vb: [360, 232], body: b, alt: 'A station model decoded. The filled circle means overcast. The temperature is 34 °F and the dew point 32 °F. The wind stem points northwest with two full barbs, a wind from the northwest at 20 knots. Two asterisks mean light snow. The pressure 147 is 1014.7 millibars, and 28 with a rising line means the pressure rose 2.8 millibars in 3 hours.' };
    }
    if (f.solve) {
      b += R(196, 60, 156, 112, 'k-card s-line', 10, ' stroke-width="1.2"');
      b += T(274, 90, `Plotted ${p}`, 'am z15 w8 mono');
      b += arrow(274, 100, 274, 124, 'ink', 2, 8);
      b += T(274, 150, f.solve, 'am z16 w8 k-blue');
      return { vb: [360, 232], body: b, alt: `A station model with the sea level pressure ${p} boxed. A card shows that the plotted ${p} is ${f.solve}.` };
    }
    if (f.ask) b += T(196, 107, '?', 'z30 w8 k-amber');
    return { vb: [360, 232], body: b, alt: `A station model. The filled circle is overcast, with 34 and 32 on the left, a wind stem with two barbs to the northwest, and two asterisks for snow. The sea level pressure reads ${p}${f.ask ? ', boxed with a question mark' : ''}, and 28 below it.` };
  }

  if (mode === 'cat') {
    b += R(2, 2, 356, 196, 'k-card s-line', 10, ' stroke-width="1.2"');
    const ox = 160, oy = 100, rx = 118, ry = 74, ix = 150, iy = 104, irx = 60, iry = 36;
    b += ell(ox, oy, rx, ry, 'k-none s-ink', ' fill="none" stroke-width="2"');
    let h = '';
    for (let k = -100; k <= 100; k += 9) {
      /* a 45° hatch line y = x + k (in coordinates centred on the IFR ellipse), clipped to it */
      const A = 1 / (irx * irx) + 1 / (iry * iry), B = 2 * k / (iry * iry), C = k * k / (iry * iry) - 1, D = B * B - 4 * A * C;
      if (D <= 0) continue;
      const x1 = (-B - Math.sqrt(D)) / (2 * A), x2 = (-B + Math.sqrt(D)) / (2 * A);
      h += L(ix + x1, iy + x1 + k, ix + x2, iy + x2 + k, 's-red', 1.4);
    }
    b += h + ell(ix, iy, irx, iry, 'k-none s-red', ' fill="none" stroke-width="2.2"');
    b += T(ix, iy + 6, 'IFR', 'am z16 w8 k-red halo');
    b += T(ox, oy - ry + 22, 'MVFR', 'am z16 w8 halo');
    b += T(338, 40, 'VFR', 'ae z16 w8 k-green');
    b += T(338, 182, 'VFR', 'ae z16 w8 k-green');
    b += T(180, 224, 'Hatched IFR, outlined MVFR, blank VFR', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'A weather depiction chart. An IFR area is hatched and outlined by a smooth line. Around it a larger MVFR area is outlined but not hatched. Outside both, the VFR area has no outline.' };
  }

  if (mode === 'gfa') {
    const tabs = [['CIG/VIS', 1], ['Clouds'], ['PCPN/WX'], ['TS'], ['Winds'], ['Turbulence'], ['Ice'], ['TAF']];
    let x = 8, y = 8;
    tabs.forEach(([t, on], i) => {
      if (i === 4) { x = 8; y = 42; }
      const w = twid(t, 14, true) + 20;
      b += R(x, y, w, 26, on ? 'k-acc' : 'k-card s-line', 6, on ? '' : ' stroke-width="1.2"');
      b += T(x + w / 2, y + 18, t, `am z14 w8${on ? ' k-on' : ''}`);
      x += w + 8;
    });
    b += R(8, 78, 344, 92, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += ell(150, 124, 92, 34, 'k-none s-ink', ' fill="none" stroke-width="1.8"') + ell(140, 126, 40, 18, 'k-redlo s-red', ' stroke-width="1.8"');
    b += T(140, 131, 'IFR', 'am z14 w8 k-red') + T(204, 128, 'MVFR', 'am z14 w8 halo');
    b += T(296, 130, 'VFR', 'am z14 w8 k-green');
    const sx = 24, sw = 312, now = sx + sw * 14 / 29;
    b += L(sx, 194, sx + sw, 194, 's-line', 3, ' stroke-linecap="round"');
    b += L(sx, 194, now, 194, 's-muted', 3, ' stroke-linecap="round"');
    b += Ci(now, 194, 7, 'k-acc');
    b += T(sx, 222, '14 h back', 'z14 w7 k-muted') + T(now, 222, 'Now', 'am z14 w8') + T(sx + sw, 222, '15 h ahead', 'ae z14 w7 k-muted');
    return { vb: [360, 232], body: b, alt: 'The GFA. Tabs across the top read CIG/VIS, Clouds, PCPN/WX, TS, Winds, Turbulence, Ice and TAF, with CIG/VIS selected. The map below shows an IFR area inside an MVFR area, with VFR outside. A time slider runs from 14 hours back, through now, to 15 hours ahead.' };
  }

  if (mode === 'outlook') {
    const cats = [['TSTM', 'General', 'green'], ['MRGL', 'Marginal', 'cyan'], ['SLGT', 'Slight', 'amber'], ['ENH', 'Enhanced', 'red'],
      ['MDT', 'Moderate', 'violet'], ['HIGH', 'High', 'pink']];
    const radii = [[94, 96], [76, 78], [59, 61], [43, 45], [28, 30], [13, 14]];
    cats.forEach(([, , c], i) => { b += ell(102, 110, radii[i][0], radii[i][1], `k-${c}lo s-${c}`, ' stroke-width="2"'); });
    cats.slice().reverse().forEach(([code, name, c], i) => {
      const y = 14 + i * 30;
      b += R(212, y, 16, 16, `k-${c}lo s-${c}`, 3, ' stroke-width="2"');
      b += T(236, y + 13, code, 'z14 w8 mono') + T(282, y + 13, name, 'z14');
    });
    b += T(180, 226, 'TSTM: general. The rest: severe risk.', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'A convective outlook. Nested risk areas run from general thunderstorms, TSTM, on the outside, through marginal, slight, enhanced and moderate, to high risk at the center. A legend lists HIGH, MDT, ENH, SLGT, MRGL and TSTM from the top. TSTM marks general thunderstorms, and the other five rate the risk of severe weather.' };
  }

  return { vb: [360, 40], body: T(180, 24, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/sc_chart.js ---- */
{
/* FIG.sc_chart: reading the sectional chart (lesson reading-the-sectional-chart). Modes: 'ask' (one quadrant with its
   maximum elevation figure, a peak and a tower), 'solved' (the same, with how the figure was worked out), 'grid'
   (meridians, parallels and one 30 by 30 minute quadrant), 'airports' (a towered airport in blue and one without a
   tower in magenta, with their data lines and a key), 'airspace' (the lines that mark each airspace), 'terrain'
   (contour lines close together and far apart) and 'obst' (an obstruction's MSL top and AGL height, side view; `tall`
   draws the chart's taller symbol for an obstruction 1,000 ft AGL or higher). */
FIG.sc_chart = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const ell = (cx, cy, rx, ry, cls, w) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="${cls}" stroke-width="${w || 1.3}"/>`;
  const obst = (x, y) => P(`M${x - 6} ${y + 10} L${x} ${y - 10} L${x + 6} ${y + 10}`, 'k-none s-ink', ' stroke-width="2.2" stroke-linejoin="round"') + Ci(x, y + 13, 2.2, 'k-ink');
  const obstTall = (x, y) => P(`M${x - 7} ${y + 14} L${x} ${y - 20} L${x + 7} ${y + 14}`, 'k-none s-ink', ' stroke-width="2.6" stroke-linejoin="round"') + Ci(x, y + 17, 2.4, 'k-ink');
  if (mode === 'ask' || mode === 'solved') {
    const H = mode === 'solved' ? 300 : 236;
    b += R(0, 0, 360, H, 'k-land', 10);
    b += ell(262, 96, 92, 66, 'k-greenlo s-muted') + ell(262, 96, 62, 44, 'k-amberlo s-muted') + ell(262, 96, 34, 24, 'k-amberlo s-muted');
    b += Ci(262, 96, 3.5, 'k-ink') + T(262, 84, '3165', 'am z14 w8 halo');
    b += obst(70, 168) + T(84, 166, '2894', 'z14 w8 halo') + T(84, 184, '(312)', 'z14 k-muted halo');
    for (let x = 30; x < 360; x += 30) b += L(x, 0, x, 7, 's-ink', 1.4) + L(x, 236, x, 229, 's-ink', 1.4);
    for (let y = 30; y < 236; y += 30) b += L(0, y, 7, y, 's-ink', 1.4) + L(360, y, 353, y, 's-ink', 1.4);
    b += T(150, 150, '3', 'am w8 k-sblue halo', ' style="font-size:64px"') + T(182, 128, '5', 'am w8 k-sblue halo', ' style="font-size:38px"');
    if (mode === 'solved') {
      b += L(0, 236, 360, 236, 's-line', 1.2);
      b += T(18, 258, 'Peak 3,165 + 100 error + 200 allowance', 'z14 w7');
      b += T(18, 280, '= 3,465, rounded up: 3,500 ft MSL', 'z14 w8 k-sblue');
      b += T(166, 200, 'MEF 35', 'am z15 w8 k-sblue halo');
    }
    return { vb: [360, H], body: b, alt: mode === 'solved'
      ? 'The same quadrant, solved. The peak of 3,165 feet is higher than the tower top of 2,894 feet. Adding 100 feet for possible error and 200 feet for uncharted obstacles gives 3,465 feet, rounded up to 3,500 feet MSL, printed as a large 3 and a smaller 5.'
      : 'One quadrant of a sectional chart, simplified, with tick marks along its edges. Contour rings rise to a peak marked 3165. A tower symbol is marked 2894 with 312 in parentheses below it. In the middle stands a large 3 with a smaller 5 beside it.' };
  }
  if (mode === 'grid') {
    b += R(0, 0, 360, 276, 'k-land', 10);
    b += R(180, 30, 140, 90, 'k-amberlo s-amber', 0, ' stroke-width="2.2"');
    for (const x of [40, 180, 320]) b += L(x, 30, x, 210, 's-ink', x === 180 ? 1.4 : 2);
    for (const y of [30, 120, 210]) b += L(40, y, 320, y, 's-ink', y === 120 ? 1.4 : 2);
    for (let x = 54; x < 320; x += 14) b += L(x, 116, x, 124, 's-ink', 1.1);
    for (let y = 44; y < 210; y += 14) b += L(176, y, 184, y, 's-ink', 1.1);
    b += T(46, 24, '39°N', 'z14 w8') + T(46, 114, "38°30'N", 'z14 w7') + T(46, 204, '38°N', 'z14 w8');
    b += T(40, 230, '78°W', 'am z14 w8') + T(180, 230, "77°30'W", 'am z14 w7') + T(320, 230, '77°W', 'am z14 w8');
    b += T(250, 70, 'One quadrant', 'am z15 w8') + T(250, 92, "30' by 30'", 'am z14 k-muted');
    b += T(180, 252, 'Meridians run north and south', 'am z14 k-muted') + T(180, 270, 'Parallels run east and west', 'am z14 k-muted');
    return { vb: [360, 276], body: b, alt: 'A grid of three meridians, 78 degrees, 77 degrees 30 minutes and 77 degrees west, and three parallels, 39 degrees, 38 degrees 30 minutes and 38 degrees north. Small ticks mark the minutes along the middle lines. One box, 30 minutes by 30 minutes, is shaded as one quadrant.' };
  }
  if (mode === 'airports') {
    const apt = (x, y, s, ticks) => Ci(x, y, 15, 'k-none ' + s, ' stroke-width="2.6"') + L(x - 9, y + 6, x + 9, y - 6, s, 4, ' stroke-linecap="round"')
      + (ticks ? [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => L(x + dx * 16, y + dy * 16, x + dx * 23, y + dy * 23, s, 3)).join('') : '');
    b += R(8, 8, 166, 136, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 8, 166, 136, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += apt(91, 46, 's-sblue', 1) + T(91, 94, 'LAKEVIEW', 'am z14 w8 k-sblue') + T(91, 114, 'CT 118.3 ★', 'am z14 k-sblue') + T(91, 134, '1234 L 54 122.95', 'am z14 k-sblue');
    b += apt(269, 46, 's-smag', 0) + T(269, 94, 'PINE RIDGE', 'am z14 w8 k-smag') + T(269, 114, '1080 - 32 122.8', 'am z14 k-smag');
    b += R(8, 154, 344, 116, 'k-card s-line', 10, ' stroke-width="1.2"');
    [['1234', 'Elevation in feet'], ['L', 'Runway lights'], ['54', 'Longest runway, 5,400 ft'], ['-', 'No runway edge lights'], ['Ticks', 'Fuel available']].forEach(([k, t], i) => {
      b += T(22, 176 + 20 * i, k, 'z14 w8') + T(84, 176 + 20 * i, t, 'z14');
    });
    return { vb: [360, 278], body: b, alt: 'Two airports. Lakeview, in blue, has a control tower on 118.3 with a star for part-time hours, tick marks around its symbol for fuel, and the data line 1234 L 54 122.95. Pine Ridge, in magenta, has no tower and the data line 1080 dash 32 122.8. A key below explains elevation, lights, runway length in hundreds of feet, the dash for no runway edge lights and the fuel ticks.' };
  }
  if (mode === 'airspace') {
    const rows = [
      [L(16, 0, 100, 0, 's-sblue', 3.2), 'Class B'],
      [L(16, 0, 100, 0, 's-smag', 3.2), 'Class C'],
      [L(16, 0, 100, 0, 's-sblue', 3, ' stroke-dasharray="9 6"'), 'Class D'],
      [L(16, 0, 100, 0, 's-smag', 3, ' stroke-dasharray="9 6"'), 'Class E from the surface'],
      [[0, 3, 6, 9].map((d, i) => L(16, d, 100, d, 's-smag', 3, ` opacity="${[1, .6, .35, .15][i]}"`)).join(''), 'Class E from 700 ft AGL'],
      [[0, 3, 6, 9].map((d, i) => L(16, d, 100, d, 's-sblue', 3, ` opacity="${[1, .6, .35, .15][i]}"`)).join(''), 'Class E, floor not 700 ft']
    ];
    b += R(0, 0, 360, 266, 'k-land', 10);
    rows.forEach(([g, t], i) => {
      const y = 28 + 42 * i;
      b += `<g transform="translate(0 ${y})">${g}</g>` + T(116, y + 5, t, 'z14 w8');
    });
    return { vb: [360, 266], body: b, alt: 'Six chart lines and what they mark. A solid blue line is Class B. A solid magenta line is Class C. A dashed blue line is Class D. A dashed magenta line is Class E from the surface. A fading magenta band is Class E from 700 feet above the ground. A fading blue band is a Class E floor other than 700 feet.' };
  }
  if (mode === 'terrain') {
    b += R(8, 34, 166, 176, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 34, 166, 176, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(180, 22, 'Each line joins points of equal elevation', 'am z14 k-muted');
    [64, 52, 40, 28, 16].forEach((r, i) => { b += ell(91, 122, r, r * .8, (i < 2 ? 'k-greenlo' : 'k-amberlo') + ' s-muted'); });
    [76, 40].forEach((r, i) => { b += ell(269, 122, r, r * .8, (i < 1 ? 'k-greenlo' : 'k-amberlo') + ' s-muted'); });
    b += T(91, 234, 'Lines close: steep', 'am z14 w8') + T(269, 234, 'Lines apart: gentle', 'am z14 w8');
    return { vb: [360, 244], body: b, alt: 'Two hills seen from above, drawn with contour lines. On the left, five rings packed close together show a steep slope. On the right, two rings far apart show a gentle slope. Lower rings are tinted green and higher rings a warmer tone.' };
  }
  /* mode 'obst' */
  const Y = a => 250 - a * .1097;
  b += R(0, Y(500), 360, 250 - Y(500), 'k-land') + L(0, Y(500), 360, Y(500), 's-ink', 2);
  b += L(0, 250, 360, 250, 's-muted', 1.4, ' stroke-dasharray="6 5"') + T(354, 268, 'Sea level', 'ae z14 k-muted');
  b += L(110, Y(500), 110, Y(1549), 's-ink', 3) + Ci(110, Y(1549), 3.5, 'k-red');
  b += L(110, Y(1100), 86, Y(500), 's-muted', 1.1) + L(110, Y(1100), 134, Y(500), 's-muted', 1.1);
  b += dim(150, Y(1549), 150, Y(500), 'ink', 1.6) + T(158, 128, '1,049 ft AGL', 'z14 w8');
  b += dim(300, Y(1549), 300, 250, 'ink', 1.6) + T(292, 168, '1,549 ft MSL', 'ae z14 w8');
  b += T(180, 225, 'Ground: 500 ft MSL', 'am z14 w7');
  b += R(214, 6, 140, 64, 'k-card s-line', 8, ' stroke-width="1.2"') + (f.tall ? obstTall(236, 34) : obst(236, 34)) + T(296, 32, '1549', 'am z15 w8') + T(296, 56, '(1049)', 'am z14 k-muted');
  return { vb: [360, 274], body: b, alt: 'Side view of a tower on ground 500 feet above sea level. On the chart its label reads 1549 with 1049 in parentheses below' + (f.tall ? ', beside the taller symbol for an obstruction 1,000 feet AGL or higher.' : '.') + ' The top of the tower is 1,549 feet above sea level, MSL. The tower itself is 1,049 feet tall, AGL.' };
};
}
/* ---- content/school/_fig/sf_air.js ---- */
{
/* FIG.sf_air: stability, flight controls and trim (lesson stability-flight-controls-and-trim). Every airplane and wing
   flies to the right, so a tail section has its stabilizer on the right, the elevator hinged behind it and the trim tab
   on the elevator's trailing edge, at the left. Colours: green lift, amber the trim tab and the small tail-down force,
   cyan the airflow, the rest ink. Modes: 'ask' (you hold back pressure on the yoke, which way should the tab move?),
   'solved' (nose-up trim: tab down, elevator trailing edge up, the nose rises), 'tail' (a wing alone, its center of
   lift moving forward, then the tail added as a lever: lift at CL, weight at CG, a small down force at the tail),
   'osc' (a disturbance that dies out, keeps going or grows: positive, neutral and negative dynamic stability), 'fin'
   (a weather vane with more area behind its pivot, and wings angled up in dihedral), 'controls' (elevator, ailerons
   and rudder with their motion and axis), 'trim' (the tab down for nose-up trim, and a lowered flap adding lift and
   drag). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, nose-down
   trim with the tab up, nose-up trim with the tab down). */
FIG.sf_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  /* A wing section: leading edge to the right, chord `len`, centred on (cx, cy), the leading edge raised `deg`. */
  const PROF = [[0, 0], [0, -.07, .12, -.12, .3, -.12], [.55, -.12, .85, -.05, 1, 0], [.85, .02, .5, .035, .25, .035], [.08, .035, 0, .02, 0, 0]];
  const pt = (cx, cy, len, deg, x, y) => {
    const u = .5 - x, a = -rad(deg), c = Math.cos(a), s = Math.sin(a);
    return [cx + len * (u * c - y * s), cy + len * (u * s + y * c)];
  };
  const foil = (cx, cy, len, deg, cls) => {
    const p = (x, y) => pt(cx, cy, len, deg, x, y).map(f1).join(' ');
    let d = `M${p(0, 0)}`;
    for (const seg of PROF.slice(1)) d += ` C${p(seg[0], seg[1])} ${p(seg[2], seg[3])} ${p(seg[4], seg[5])}`;
    return P(d + ' Z', cls || 'k-card s-ink', ' stroke-width="1.8"');
  };
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* A tail section seen from the side: the elevator hinge at (h, cy), the stabilizer ahead of it (right), the elevator
     behind it (left) and the trim tab on the elevator's trailing edge. `ev` turns the elevator about its hinge (positive
     = trailing edge up), `tb` turns the tab against the elevator (negative = tab down). Scale `k`. */
  const tail = (h, cy, k, ev, tb) => {
    const sx = v => f1(h + v * k), sy = v => f1(cy + v * k);
    const stab = P(`M${sx(0)} ${sy(-7)} L${sx(100)} ${sy(-9)} Q${sx(132)} ${sy(-8)} ${sx(132)} ${sy(0)} Q${sx(132)} ${sy(8)} ${sx(100)} ${sy(9)} L${sx(0)} ${sy(7)} Z`, 'k-card s-ink', ' stroke-width="1.6"');
    const elev = P(`M${sx(0)} ${sy(-7)} L${sx(-80)} ${sy(-3)} L${sx(-80)} ${sy(3)} L${sx(0)} ${sy(7)} Z`, 'k-card s-ink', ' stroke-width="1.6"');
    const tab = P(`M${sx(-80)} ${sy(-3)} L${sx(-110)} ${sy(-1.5)} L${sx(-110)} ${sy(1.5)} L${sx(-80)} ${sy(3)} Z`, 'k-amberlo s-amber', ' stroke-width="1.6"');
    return stab + `<g transform="rotate(${ev || 0} ${sx(0)} ${f1(cy)})">` + elev + `<g transform="rotate(${tb || 0} ${sx(-80)} ${f1(cy)})">` + tab + '</g></g>';
  };

  if (mode === 'ask') {
    b += sprite('c172s-side', 180, 56, 200, 0);
    b += T(180, 108, 'You hold back pressure on the yoke', 'am z14 w7');
    b += card(6, 120, 348, 122);
    b += tail(190, 180, 1, 0, 0);
    b += T(256, 160, 'Stabilizer', 'am z14 w7') + T(150, 160, 'Elevator', 'am z14 w7') + T(95, 206, 'Trim tab', 'am z14 w8 k-amber');
    b += arrow(60, 172, 60, 148, 'muted', 2, 8, '4 3') + arrow(60, 188, 60, 212, 'muted', 2, 8, '4 3');
    b += T(40, 186, '?', 'am z15 w8 k-amber');
    b += T(180, 232, 'Which way should the trim tab move?', 'am z14 w8');
    return { vb: [360, 250], body: b, alt: 'An airplane in level flight, and you are holding back pressure on the yoke. Below it, a side view of the tail: the stabilizer, the elevator hinged behind it and the trim tab on the elevator trailing edge. The question asks which way the trim tab should move, up or down.' };
  }

  if (mode === 'solved') {
    b += sprite('c172s-side', 180, 58, 200, -8);
    b += T(346, 30, 'Nose rises', 'ae z14 w8');
    b += card(6, 120, 348, 122);
    b += tail(190, 186, 1, 10, -28);
    b += arrow(342, 210, 250, 210, 'cyan', 2, 8) + arrow(342, 224, 270, 224, 'cyan', 2, 8);
    b += T(342, 236, 'Air under the tail', 'ae z14 k-cyan');
    b += arrow(96, 214, 96, 194, 'amber', 2.4, 9);
    b += T(64, 230, 'Tab down', 'am z14 w8 k-amber');
    b += T(150, 154, 'Elevator trailing edge up', 'am z14 w8');
    b += R(8, 250, 344, 32, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 271, 'Nose-up trim: tab down, elevator up', 'am z14 w8');
    return { vb: [360, 290], body: b, alt: 'Nose-up trim. The trim tab is down. The air flowing under the tail hits the tab and forces the elevator trailing edge up, so the tail moves down and the nose rises, and you no longer have to hold back pressure.' };
  }

  if (mode === 'tail') {
    b += card(6, 6, 348, 112);
    b += T(18, 30, 'A wing alone', 'z15 w8');
    const cx = 130, cy = 74, len = 150, deg = 10;
    b += foil(cx, cy, len, deg);
    const [ax, ay] = pt(cx, cy, len, deg, .45, -.02), [bx, by] = pt(cx, cy, len, deg, .27, -.02);
    b += arrow(ax, ay - 4, ax, ay - 40, 'green', 2.6, 10);
    b += arrow(ax, ay + 18, bx, by + 18, 'amber', 2.2, 8);
    b += T(346, 52, 'More angle: the', 'ae z14') + T(346, 70, 'center of lift moves', 'ae z14') + T(346, 88, 'forward, nose rises more', 'ae z14 w8 k-amber');
    b += card(6, 126, 348, 126);
    b += T(18, 150, 'Add a tail behind', 'z15 w8');
    const y = 196;
    b += L(36, y, 300, y, 's-ink', 3);
    b += R(30, y - 4, 40, 8, 'k-card s-ink', 3, ' stroke-width="1.4"');
    b += arrow(220, y - 2, 220, y - 38, 'green', 3, 11) + T(230, y - 22, 'CL', 'z14 w8 k-green');
    b += arrow(270, y + 2, 270, y + 44, 'ink', 3, 11) + T(280, y + 30, 'CG', 'z14 w8');
    b += arrow(50, y - 26, 50, y - 6, 'amber', 2.4, 9) + T(64, y - 14, 'Tail down force', 'z14 w7 k-amber');
    b += T(18, 238, 'Balanced like a lever', 'z14 k-muted');
    return { vb: [360, 260], body: b, alt: 'Top: a wing alone. As its angle of attack grows, its center of lift moves forward, which raises the nose still more, so the wing on its own is unstable. Bottom: a tail added behind. The center of lift is behind the center of gravity, so the airplane is nose heavy, and a small down force at the tail balances it like a lever.' };
  }

  if (mode === 'osc') {
    const rows = [['Dies out', 'Positive', t => 22 * Math.exp(-t * 2.4)], ['Keeps going', 'Neutral', () => 15], ['Grows', 'Negative', t => Math.min(26, 4 * Math.exp(t * 1.9))]];
    rows.forEach(([name, kind, amp], i) => {
      const y = 6 + i * 74, y0 = y + 33;
      b += card(6, y, 348, 66);
      b += T(18, y + 28, name, 'z14 w8') + T(18, y + 48, kind, 'z14 k-muted');
      b += L(130, y0, 344, y0, 's-line', 1.2);
      const pts = [];
      for (let k = 0; k <= 80; k++) {
        const t = k / 80;
        pts.push(`${f1(130 + t * 214)} ${f1(y0 - amp(t) * Math.sin(t * Math.PI * 7))}`);
      }
      b += P('M' + pts.join(' L'), 'k-none s-acc', ' fill="none" stroke-width="2.4" stroke-linejoin="round"');
    });
    b += arrow(130, 236, 344, 236, 'muted', 1.6, 8) + T(130, 254, 'Time after a push', 'z14 k-muted');
    return { vb: [360, 262], body: b, alt: 'Three traces of the nose after a push. In the first the swings get smaller and die out: positive dynamic stability. In the second they keep the same size: neutral. In the third they grow: negative.' };
  }

  if (mode === 'fin') {
    const draw = [
      (x, y) => L(x + 30, y + 50, x + 136, y + 50, 's-ink', 2.4)
        + P(`M${x + 136} ${y + 42} L${x + 150} ${y + 50} L${x + 136} ${y + 58} Z`, 'k-ink')
        + P(`M${x + 30} ${y + 50} L${x + 18} ${y + 30} L${x + 62} ${y + 30} L${x + 70} ${y + 50} L${x + 62} ${y + 70} L${x + 18} ${y + 70} Z`, 'k-card s-ink', ' stroke-width="1.6"')
        + Ci(x + 118, y + 50, 4.5, 'k-amber') + T(x + 118, y + 32, 'Pivot', 'am z14 k-amber')
        + arrow(x + 156, y + 88, x + 96, y + 88, 'cyan', 2, 8) + T(x + 156, y + 106, 'Wind', 'ae z14 k-cyan'),
      (x, y) => L(x + 10, y + 56, x + 156, y + 56, 's-muted', 1.4, ' stroke-dasharray="5 4"')
        + L(x + 83, y + 56, x + 14, y + 34, 's-ink', 3.4) + L(x + 83, y + 56, x + 152, y + 34, 's-ink', 3.4)
        + Ci(x + 83, y + 58, 12, 'k-card s-ink', ' stroke-width="1.8"') + L(x + 83, y + 46, x + 83, y + 22, 's-ink', 2.4)
        + P(`M${x + 136} ${y + 56} A40 40 0 0 0 ${x + 132} ${y + 40}`, 'k-none s-amber', ' fill="none" stroke-width="2.4"')
        + T(x + 152, y + 84, 'Dihedral', 'ae z14 w8 k-amber')
    ];
    const rows = [['Weather vane', 'More side area behind the pivot turns it into the wind.'], ['Dihedral', 'Wingtips higher than the roots help level the wings.']];
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 168 + Math.max(...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh);
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 40);
      lines[i].forEach((ln, k) => { b += T(x + 12, 172 + k * 18, ln, 'z14'); });
    });
    return { vb: [360, hh + 12], body: b, alt: 'Left: a weather vane with more side area behind its pivot than ahead of it, so the wind turns it to point into the wind, as the fin and the rear fuselage do for the airplane. Right: a front view of an airplane whose wingtips sit higher than the wing roots, the dihedral angle, which helps raise a low wing after a gust.' };
  }

  if (mode === 'controls') {
    const rows = [
      ['Elevator: pitch', 'about the lateral axis', y => sprite('c172s-side', 70, y + 38, 110, -12)],
      ['Ailerons: roll', 'about the longitudinal axis', y => `<g transform="rotate(-16 70 ${y + 40})">` + L(16, y + 40, 124, y + 40, 's-ink', 3.4) + Ci(70, y + 42, 9, 'k-card s-ink', ' stroke-width="1.8"') + L(70, y + 33, 70, y + 18, 's-ink', 2.4) + '</g>'],
      ['Rudder: yaw', 'about the vertical axis', y => sprite('c172s-top', 70, y + 38, 60, 22)]
    ];
    rows.forEach(([h, s, draw], i) => {
      const y = 6 + i * 82;
      b += card(6, y, 348, 74);
      b += draw(y);
      b += T(136, y + 32, h, 'z15 w8') + T(136, y + 54, s, 'z14 k-muted');
    });
    b += T(180, 270, 'Adverse yaw: rudder with the ailerons', 'am z14 w8');
    return { vb: [360, 280], body: b, alt: 'The three primary flight controls. The elevator pitches the nose up and down about the lateral axis. The ailerons roll the airplane about the longitudinal axis. The rudder yaws the nose left and right about the vertical axis. Rudder goes with the ailerons to counter adverse yaw.' };
  }

  if (mode === 'trim') {
    b += card(6, 6, 348, 124);
    b += T(18, 30, 'Trim: tab down for nose up', 'z15 w8');
    b += tail(200, 84, .9, 10, -28);
    b += T(150, 60, 'Elevator up', 'am z14 w8') + T(92, 116, 'Tab down', 'am z14 w8 k-amber');
    b += card(6, 138, 348, 142);
    b += T(18, 162, 'Flaps: more lift and more drag', 'z15 w8');
    const cx = 200, cy = 228, len = 180, deg = 4;
    b += foil(cx, cy, len, deg);
    const [hx, hy] = pt(cx, cy, len, deg, .78, .03), ex = hx - 46 * Math.cos(rad(32)), ey = hy + 46 * Math.sin(rad(32));
    b += P(`M${f1(hx)} ${f1(hy - 4)} L${f1(ex)} ${f1(ey)} L${f1(hx + 4)} ${f1(hy + 5)} Z`, 'k-card s-ink', ' stroke-width="1.6"');
    b += arrow(200, 206, 200, 172, 'green', 3, 11) + T(212, 190, 'Lift', 'z14 w8 k-green');
    b += arrow(ex - 4, ey + 2, ex - 52, ey + 2, 'ink', 2.4, 9) + T(ex - 52, ey + 22, 'Drag', 'z14 w8');
    b += T(342, 268, 'Flap lowered', 'ae z14 k-muted');
    return { vb: [360, 288], body: b, alt: 'Top: the elevator trim tab down for nose-up trim, so the elevator trailing edge rises. Bottom: a wing with its trailing edge flap lowered, which adds both lift and drag.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => tail(x + 90, y + 40, .5, -10, 28) + T(x + 36, y + 24, 'Tab up', 'am z14 w8 k-amber') + T(x + 84, y + 72, 'Elevator down', 'am z14'),
      (x, y) => tail(x + 90, y + 40, .5, 10, -28) + T(x + 36, y + 66, 'Tab down', 'am z14 w8 k-amber') + T(x + 84, y + 18, 'Elevator up', 'am z14')
    ];
    let h = 0;
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 118 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-cyan' : 'k-card s-line');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 40);
      lines[i].forEach((ln, k) => { b += T(x + 12, 132 + k * 18, ln, 'z14'); });
      h = Math.max(h, hh);
    });
    return { vb: [360, h + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/sg_gear.js ---- */
{
/* FIG.sg_gear: emergency equipment and survival gear (lesson elts-survival-gear-parachutes-and-autoland).
   Modes: 'ask' (an airplane down in a clearing in remote hills, and a question), 'solved' (the same, answered: the
   406 MHz alert goes by satellite to a rescue center in minutes, and a filed flight plan starts a search 30 minutes
   after the ETA), 'elt' (the analog 121.5 and 243.0 MHz ELT beside the digital 406 MHz one), 'fire' (a cabin fire in
   four steps), 'gear' (the gear for climate extremes, mountains and water, and 48 to 72 hours), 'chute' (a ballistic
   parachute: when it qualifies, and the hazards once down), 'auto' (what an emergency autoland does, and what it
   cannot do). The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards). */
FIG.sg_gear = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const hills = g => P(`M0 ${g} L40 ${g - 46} L78 ${g - 18} L120 ${g - 64} L168 ${g - 22} L206 ${g - 40} L232 ${g} Z`, 'k-land s-line', ' stroke-width="1.2"');
  const sat = (x, y) => R(x - 22, y - 5, 14, 10, 'k-acc', 2) + R(x + 8, y - 5, 14, 10, 'k-acc', 2) + L(x - 8, y, x + 8, y, 's-acc', 2) + Ci(x, y, 6, 'k-card s-acc', ' stroke-width="2"');

  if (mode === 'ask' || mode === 'solved') {
    const ok = mode === 'solved', g = 196;
    b += hills(g);
    b += L(0, g, 360, g, 's-line', 2);
    b += sprite('c172s-side', 260, g - 9, 64, 0);
    if (!ok) {
      b += T(250, 40, 'Down in remote hills', 'am z14 w8 k-amber');
      b += T(250, 80, 'How do searchers', 'am z14') + T(250, 98, 'find you fast?', 'am z14');
      return { vb: [360, 214], body: b, alt: 'A small airplane sits in a clearing below remote hills after a forced landing, with no one in sight. How do searchers find it fast?' };
    }
    b += sat(300, 28);
    b += arrow(268, g - 22, 296, 42, 'green', 2.2, 9, '5 4');
    b += T(290, 110, '406 MHz', 'z14 w8 k-green');
    b += card(8, 8, 180, 50);
    b += T(98, 28, 'Rescue center calls', 'am z14 w8') + T(98, 46, 'within minutes', 'am z14 k-green');
    b += arrow(276, 28, 194, 32, 'acc', 2, 9);
    b += card(8, 66, 180, 50);
    b += T(98, 86, 'Flight plan filed', 'am z14 w8') + T(98, 104, 'Search 30 min past ETA', 'am z14 k-acc');
    return { vb: [360, 214], body: b, alt: 'The same scene, answered. The 406 MHz ELT sends its alert to a satellite, and a rescue center can call the owner within minutes. A filed flight plan also starts a search 30 minutes after the ETA.' };
  }

  if (mode === 'elt') {
    const cols = [['121.5 / 243 MHz', 'Analog', 'amber', ['No satellites now', 'Swept tone only', 'Search waits hours']],
      ['406 MHz', 'Digital', 'green', ['Satellites hear it', 'Owner data coded in', 'Search in minutes']]];
    cols.forEach(([h, s, c, rows], i) => {
      const x = 8 + i * 178;
      b += card(x, 8, 166, 152, `k-none s-${c}`);
      b += T(x + 83, 30, h, `am z15 w8 k-${c}`) + T(x + 83, 48, s, 'am z14 k-muted');
      rows.forEach((r, j) => { b += T(x + 83, 82 + j * 28, r, 'am z14'); });
    });
    b += T(180, 184, 'Both run at least 48 hours', 'am z14 w8');
    return { vb: [360, 196], body: b, alt: 'Two cards. The analog 121.5 and 243.0 MHz ELT: no satellites listen for it now, it sends a swept tone only, and the search can wait hours. The digital 406 MHz ELT: satellites hear it, the owner data is coded in, and the search can start in minutes. Both run at least 48 hours.' };
  }

  if (mode === 'fire') {
    const rows = [['Shut down the faulty system', 'Find it and turn it off'], ['Use the extinguisher', 'If you carry one'],
      ['Then open the vents', 'To clear smoke and fumes'], ['Smoke gets worse?', 'Close the vents at once']];
    rows.forEach(([k, v], i) => {
      const y = 6 + i * 40;
      b += card(8, y, 344, 35);
      b += R(8, y, 8, 35, i === 3 ? 'k-amber' : 'k-acc', 3);
      b += T(26, y + 15, `${i + 1}. ${k}`, 'z14 w8') + T(26, y + 31, v, 'z14 k-muted');
    });
    b += T(180, 184, 'Then land as soon as you safely can', 'am z14 w8 k-amber');
    return { vb: [360, 196], body: b, alt: 'A cabin fire in four steps. One, find and shut down the faulty system. Two, use the fire extinguisher if you carry one. Three, then open the cabin air vents to clear smoke and fumes. Four, if the smoke gets worse, close the vents at once. Then land as soon as you safely can.' };
  }

  if (mode === 'gear') {
    const cols = [['Hot or cold', 'amber', ['Water', 'Clothing', 'Shelter']], ['Mountains', 'acc', ['Flight plan', 'Escape route', 'Glide height']],
      ['Over water', 'sblue', ['Flotation', 'Flares', 'Drills']]];
    cols.forEach(([h, c, rows], i) => {
      const x = 8 + i * 118;
      b += card(x, 8, 108, 130, `k-none s-${c}`);
      b += T(x + 54, 30, h, `am z14 w8 k-${c}`);
      rows.forEach((r, j) => { b += T(x + 54, 64 + j * 26, r, 'am z14'); });
    });
    b += R(8, 148, 344, 30, 'k-card s-green', 8, ' stroke-width="1.4"');
    b += T(180, 168, 'Plan to last 48 to 72 hours', 'am z14 w8 k-green');
    return { vb: [360, 186], body: b, alt: 'Three cards of gear. Hot or cold climate: water, clothing and shelter. Mountains: a flight plan, an escape route and the height to glide to a safe landing. Over water: flotation, flares and practiced drills. Below them: plan to last 48 to 72 hours.' };
  }

  if (mode === 'chute') {
    const cx = 92, g = 190;
    b += L(0, g, 360, g, 's-line', 2);
    b += P(`M${cx - 46} 50 Q${cx} 0 ${cx + 46} 50 Z`, 'k-greenlo s-green', ' stroke-width="1.6"');
    b += L(cx - 46, 50, cx - 6, 112, 's-muted', 1) + L(cx + 46, 50, cx + 6, 112, 's-muted', 1) + L(cx, 50, cx, 112, 's-muted', 1);
    b += sprite('c172s-side', cx, 122, 70, 0);
    b += arrow(cx, 140, cx, 172, 'green', 2, 8);
    b += T(cx, g + 18, 'A slow descent', 'am z14 k-green');
    b += T(196, 24, 'When it qualifies', 'z14 w8 k-amber');
    ['Lost control', 'Collision or failure', 'Pilot incapacitated'].forEach((t, i) => { b += T(196, 48 + i * 20, t, 'z14'); });
    b += T(196, 132, 'Once down', 'z14 w8 k-acc');
    b += T(196, 152, 'Wind drags the chute', 'z14') + T(196, 172, 'Know how to get out', 'z14');
    return { vb: [360, 214], body: b, alt: 'An airplane descends slowly under a ballistic parachute. It qualifies when control is lost, after a collision or failure, or if the pilot is incapacitated. Once down, the wind can drag the parachute, so everyone needs to know how to get out.' };
  }

  if (mode === 'auto') {
    const rows = ['Senses erratic flying', 'Checks the pilot responds', 'Starts emergency descent', 'Lands at a chosen airport'];
    rows.forEach((t, i) => {
      const y = 8 + i * 30;
      b += Ci(20, y + 11, 9, i === 3 ? 'k-green' : 'k-acc');
      b += T(20, y + 16, String(i + 1), 'am z14 w8 k-on');
      b += T(38, y + 16, t, 'z14');
      if (i < 3) b += L(20, y + 21, 20, y + 31, 's-acc', 2);
    });
    b += card(244, 8, 108, 112);
    b += T(298, 30, 'Squawks', 'am z14 w8') + T(298, 48, '7700', 'am z14 mono k-amber');
    b += T(298, 80, 'Calls on', 'am z14 w8') + T(298, 98, '121.5 MHz', 'am z14 mono k-amber');
    b += card(8, 134, 344, 50, 'k-none s-amber');
    b += T(180, 154, 'It cannot see traffic or hear ATC', 'am z14 w8 k-amber');
    b += T(180, 174, 'It does not avoid TFRs or turn on lights', 'am z14');
    return { vb: [360, 192], body: b, alt: 'An emergency autoland in four steps: it senses erratic flying, checks that the pilot responds, starts an emergency descent, and lands at a chosen airport. It squawks 7700 and calls on 121.5 MHz. It cannot see traffic or hear ATC, and it does not avoid TFRs or turn on lights.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 86 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Someone has to know where you are', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Someone has to know where you are.' };
};
}
/* ---- content/school/_fig/sketch_afcold.js ---- */
{
/* SKETCH.afcold: the oral's figure ("Be ready to sketch") for lesson air-masses-and-fronts: a cold front from the
   side. Dense cold air plows under the warm air on a steep slope, a storm cloud stands along the front with rain under
   it, and the sky clears behind the front. */
SKETCH.afcold = ui => rvSvg(176, 'A cold front from the side. Dense cold air on the left plows under the warm air on a steep slope. A tall storm cloud with rain stands along the front, and behind the front the sky clears.',
  '<path class="k-sblo" d="M0 52C80 58 150 96 180 150H0Z"/>'
  + '<path class="k-none s-ink" stroke-width="2" d="M0 52C80 58 150 96 180 150M0 150H320"/>'
  + '<path class="k-cloud s-line" stroke-width="1.4" d="M176 30L276 26L262 40L196 42Z"/>'
  + '<path class="k-cloud s-line" stroke-width="1.4" d="M200 120C192 96 202 66 210 42H240C248 66 258 96 250 120Z"/>'
  + '<path class="k-none s-sblue" stroke-width="1.6" stroke-dasharray="4 4" d="M212 124V148M226 124V148M240 124V148"/>'
  + '<path class="k-none s-sblue" stroke-width="2.2" d="M40 110H96"/><path class="k-sblue" d="M96 104L106 110L96 116Z"/>'
  + rvT(16, 134, 'Cold air', { c: 'k-sblue', b: 1 })
  + rvT(312, 76, 'Warm air', { c: 'k-amber', b: 1, a: 'end' })
  + rvT(16, 168, 'Clears behind it', { s: 12.5 })
  + rvT(312, 168, 'Storms along the front', { s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_alvasi.js ---- */
{
/* SKETCH.alvasi: the oral's figure ("Be ready to sketch") for lesson airport-lighting. A two-bar VASI as the pilot sees
   it, three ways: both bars white when high, the far bar red over the near bar white on the glide path, both bars red
   when low. */
SKETCH.alvasi = ui => rvSvg(150, 'A two-bar VASI as the pilot sees it, three ways. Too high: both bars white. On the glide path: the far bar red over the near bar white. Too low: both bars red.',
    '<rect x="0" y="0" width="320" height="150" rx="10" style="fill:#0B1220"/>'
    + [['High', '#F8FAFC', '#F8FAFC', 'Both white'], ['On path', '#EF4444', '#F8FAFC', 'Red over white'], ['Low', '#EF4444', '#EF4444', 'Both red']].map(([h, top, bot, t], i) => {
      const cx = 56 + i * 104;
      return `<text x="${cx}" y="28" text-anchor="middle" font-weight="800" style="fill:#E2E8F0;font-size:13px">${h}</text>`
        + [-14, 0, 14].map(d => `<circle cx="${cx + d}" cy="62" r="5" style="fill:${top}"/><circle cx="${cx + d}" cy="92" r="5" style="fill:${bot}"/>`).join('')
        + `<text x="${cx}" y="128" text-anchor="middle" style="fill:#94A3B8;font-size:12px">${t}</text>`;
    }).join('')
    + '<text x="8" y="66" style="fill:#94A3B8;font-size:11px">Far</text><text x="8" y="96" style="fill:#94A3B8;font-size:11px">Near</text>');
}
/* ---- content/school/_fig/sketch_apinv.js ---- */
{
/* SKETCH.apinv: the oral's figure ("Be ready to sketch") for lesson atmosphere-pressure-and-temperature: temperature
   against height with a surface inversion. The air warms with height through the layer, its top acts as a lid, and
   above it the air cools with height again. */
SKETCH.apinv = ui => rvSvg(176, 'Temperature against height. Near the ground the air gets warmer with height through an inversion layer of smooth, stable air. The top of the layer acts as a lid that keeps haze or fog below. Above it the air gets cooler with height.',
  '<rect class="k-amberlo" x="20" y="104" width="280" height="46"/>'
  + '<path class="k-none s-amber" stroke-width="2" stroke-dasharray="6 4" d="M20 104H300"/>'
  + '<path class="k-none s-ink" stroke-width="2" d="M20 150H300M20 150V12"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linejoin="round" d="M90 150L150 104L90 20"/>'
  + rvT(28, 26, 'Height', { c: 'k-muted', b: 1 })
  + rvT(300, 46, 'Cooler with height above', { c: 'k-muted', a: 'end' })
  + rvT(300, 98, 'Top acts as a lid', { c: 'k-amber', b: 1, a: 'end' })
  + rvT(300, 124, 'Smooth, stable air', { a: 'end' })
  + rvT(300, 142, 'Haze or fog below', { a: 'end' })
  + rvT(300, 168, 'Warmer to the right', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_caright.js ---- */
{
/* SKETCH.caright: the oral's figure ("Be ready to sketch") for lesson collision-avoidance-and-right-of-way. Top view of
   two airplanes converging at the same altitude: the one on the right has the right-of-way, and the other gives way and
   passes well clear behind it. */
SKETCH.caright = ui => rvSvg(170, 'Top view of two airplanes converging at the same altitude. The airplane on the right has the right-of-way. The airplane on the left gives way and passes well clear behind it, never over, under or ahead of it.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + rvLine('M96 130V60') + rvLine('M250 60H96')
    + sprite('c172s-top', 96, 146, 32, 0) + sprite('c172s-top', 266, 60, 32, -90)
    + '<path class="k-none s-green" stroke-width="2.2" stroke-dasharray="6 4" d="M96 130C98 106 130 100 170 102C214 104 262 98 284 34"/>'
    + rvT(266, 40, 'Right-of-way', { c: 'k-green', b: 1, a: 'middle' })
    + rvT(122, 154, 'You give way', { b: 1 })
    + rvT(190, 128, 'Pass behind, well clear', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_caright2.js ---- */
{
/* SKETCH.caright2: the oral's figure ("Be ready to sketch") for lesson collision-avoidance-and-right-of-way. Top view of
   two airplanes converging at the same altitude: the one on the right has the right-of-way, and the other gives way and
   passes well clear behind it. Replaces caright: the airplane on the right sits further left so the green path passes
   well behind its tail, and its Right-of-way label is ink, not the green of your path. */
SKETCH.caright2 = ui => rvSvg(170, 'Top view of two airplanes converging at the same altitude. The airplane on the right has the right-of-way. The airplane on the left gives way and passes well clear behind it, never over, under or ahead of it.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + rvLine('M96 130V60') + rvLine('M206 60H96')
    + sprite('c172s-top', 96, 146, 32, 0) + sprite('c172s-top', 222, 60, 32, -90)
    + '<path class="k-none s-green" stroke-width="2.2" stroke-dasharray="6 4" d="M96 130C98 106 130 102 166 104C214 106 268 106 284 30"/>'
    + rvT(222, 30, 'Right-of-way', { b: 1, a: 'middle' })
    + rvT(122, 154, 'You give way', { b: 1 })
    + rvT(190, 132, 'Pass behind, well clear', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_clnight.js ---- */
{
/* SKETCH.clnight: the oral's figure ("Be ready to sketch") for lesson currency-logbooks-and-required-documents: one
   line from sunset to sunrise, position lights on the whole way, the night currency window from 1 hour after sunset to
   1 hour before sunrise, and the civil twilight night you log. */
SKETCH.clnight = ui => rvSvg(150, 'One line from sunset to sunrise. Position lights are on the whole way. The night currency window for passengers runs from 1 hour after sunset to 1 hour before sunrise, with 3 full-stop landings in 90 days. The night you log runs from the end of evening civil twilight to the start of morning civil twilight.',
    '<rect class="k-card s-line" x="30" y="10" width="260" height="22" rx="4" stroke-width="1.2"/>' + rvT(160, 25, 'Position lights: sunset to sunrise', { s: 12, a: 'middle' })
    + '<rect class="k-none s-amber" x="86" y="40" width="144" height="36" rx="4" stroke-width="1.6"/>'
    + rvT(158, 55, 'Night currency', { b: 1, c: 'k-amber', s: 12.5, a: 'middle' }) + rvT(158, 70, '3 full stops in 90 days', { c: 'k-amber', s: 12, a: 'middle' })
    + '<path class="k-none s-line" stroke-width="2" d="M8 92H312M28 86V98M86 86V98M230 86V98M292 86V98"/>'
    + rvT(28, 112, 'Sunset', { b: 1, s: 12, a: 'middle' }) + rvT(86, 112, '1 h after', { s: 12, a: 'middle' })
    + rvT(230, 112, '1 h before', { s: 12, a: 'middle' }) + rvT(292, 112, 'Sunrise', { b: 1, s: 12, a: 'middle' })
    + rvT(160, 138, 'Night you log: civil twilight to civil twilight', { c: 'k-muted', s: 11, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_cmcarb.js ---- */
{
/* SKETCH.cmcarb: the oral's figure ("Be ready to sketch") for lesson carburetor-mixture-and-carb-ice: the venturi with
   the fuel nozzle at its throat and the throttle valve after it, and the ice where it forms, in the throat and on the
   throttle valve. */
SKETCH.cmcarb = ui => rvSvg(178, 'A carburetor drawn on its side. Air flows in from the left through the narrow venturi throat, where the fuel nozzle sprays fuel into it. The throttle valve sits after the nozzle, on the engine side. Ice forms in the throat and on the throttle valve, where the air and fuel are coldest.',
    '<path class="k-none s-ink" stroke-width="2.2" d="M14 40H100C126 40 134 62 152 62C170 62 178 40 204 40H306"/>'
    + '<path class="k-none s-ink" stroke-width="2.2" d="M14 120H100C126 120 134 98 152 98C170 98 178 120 204 120H306"/>'
    + '<path class="k-cyanlo s-cyan" stroke-width="1.4" d="M124 52C134 60 142 66 152 66C162 66 170 62 180 52C174 60 166 70 152 70C138 70 130 62 124 52Z"/>'
    + '<path class="k-cyanlo s-cyan" stroke-width="1.4" d="M124 108C134 100 142 94 152 94C162 94 170 98 180 108C174 100 166 90 152 90C138 90 130 98 124 108Z"/>'
    + '<path class="k-none s-sblue" stroke-width="2.6" d="M152 150V84"/>'
    + '<circle class="k-sblue" cx="160" cy="80" r="2"/><circle class="k-sblue" cx="168" cy="76" r="2"/><circle class="k-sblue" cx="168" cy="85" r="2"/>'
    + '<path class="k-none s-cyan" stroke-width="9" stroke-linecap="round" opacity=".45" d="M232 58L264 102"/>'
    + '<path class="k-none s-ink" stroke-width="3" stroke-linecap="round" d="M232 58L264 102"/><circle class="k-ink" cx="248" cy="80" r="3.5"/>'
    + '<path class="k-none s-cyan" stroke-width="2" d="M20 80H70"/><path class="k-cyan" d="M70 74L80 80L70 86Z"/>'
    + rvT(152, 26, 'Venturi throat: ice', { b: 1, a: 'middle' })
    + rvT(248, 140, 'Throttle valve: ice', { b: 1, a: 'middle' })
    + rvT(14, 100, 'Air in', { c: 'k-muted', s: 12.5 })
    + rvT(152, 168, 'Fuel nozzle at the throat', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_datwo.js ---- */
{
/* SKETCH.datwo: the oral's figure ("Be ready to sketch") for lesson density-altitude: one altitude scale with the
   FAA's worked example on it (PHAK 11-20). Field elevation 5,883 ft, the 30.10 setting takes 165 ft off for a
   pressure altitude of 5,718 ft, and 70 °F lifts it to a density altitude of about 7,700 ft. */
SKETCH.datwo = ui => {
  const Y = a => f1(140 - (a - 5500) * .052), x = 70;
  const yd = Y(7700), yf = Y(5883), yp = Y(5718);
  return rvSvg(172, 'One altitude scale. The field sits at 5,883 feet. With 30.10 in the window, 165 feet comes off for a pressure altitude of 5,718 feet. A 70 °F day lifts it to a density altitude of about 7,700 feet.',
    `<path class="k-none s-ink" stroke-width="1.8" d="M${x} 162V18"/>`
    + `<path class="k-none s-amber" stroke-width="2.2" d="M${x - 10} ${yd}H${x + 10}"/>`
    + `<path class="k-none s-ink" stroke-width="2" d="M${x - 10} ${yf}H${x + 10}"/>`
    + `<path class="k-none s-cyan" stroke-width="2.2" d="M${x - 10} ${yp}H${x + 10}"/>`
    + `<path class="k-none s-amber" stroke-width="1.8" stroke-dasharray="5 4" d="M${x - 22} ${yp}V${+yd + 8}"/>`
    + `<path class="k-amber" d="M${x - 22} ${yd}l-5 9h10z"/>`
    + rvT(86, +yd + 5, 'Density altitude 7,700 ft', { c: 'k-amber', b: 1 })
    + rvT(86, +yd + 22, 'Step 2: correct for 70 °F', { c: 'k-muted', s: 12.5 })
    + rvT(86, +yf - 4, 'Field 5,883 ft', {})
    + rvT(86, +yp + 14, 'Pressure altitude 5,718 ft', { c: 'k-cyan', b: 1 })
    + rvT(86, +yp + 30, 'Step 1: 30.10 takes off 165 ft', { c: 'k-muted', s: 12.5 }));
};
}
/* ---- content/school/_fig/sketch_dgsoft.js ---- */
{
/* SKETCH.dgsoft: the oral's figure ("Be ready to sketch") for lesson drag-and-ground-effect: a soft-field takeoff, the
   ground effect band up to one wingspan, the lift-off at the lowest airspeed, the level run in ground effect to VX or VY,
   then the climb out of the band, where induced drag returns. */
SKETCH.dgsoft = ui => rvSvg(160, 'A soft-field takeoff. A shaded band reaches one wingspan above the runway: ground effect. The airplane lifts off at the lowest possible airspeed, stays in the band while it accelerates to VX or VY, then climbs out of it, where induced drag returns.',
    '<rect class="k-mutedlo" x="4" y="70" width="312" height="62" rx="6"/>'
    + '<path class="k-ground" d="M4 132H316V140H4Z"/>'
    + rvT(10, 88, 'Ground effect: one wingspan', { c: 'k-muted', s: 12.5 })
    + '<path class="k-none s-ink" stroke-width="2" stroke-dasharray="5 4" d="M12 128H70C90 128 96 116 116 116H186C220 116 250 70 300 22"/>'
    + '<path class="k-ink" d="M300 22l-3 11 -8 -6z"/>'
    + '<circle class="k-acc" cx="82" cy="124" r="4.5"/>'
    + rvT(60, 154, 'Lift off slow', { s: 12.5, b: 1, c: 'k-acc', a: 'middle' })
    + rvT(152, 108, 'Accelerate', { s: 12.5, b: 1, a: 'middle' })
    + '<circle class="k-acc" cx="190" cy="114" r="4.5"/>'
    + rvT(196, 154, 'VX or VY', { s: 12.5, b: 1, c: 'k-acc', a: 'middle' })
    + rvT(150, 30, 'Climb out: induced drag returns', { s: 12.5, b: 1, c: 'k-amber', a: 'middle' }));
}
/* ---- content/school/_fig/sketch_edplan.js ---- */
{
/* SKETCH.edplan: the oral's figure ("Be ready to sketch") for lesson emergency-descent: from cruise the airplane rolls
   into a 30 to 45 degree bank at idle power and descends in a turn, below VNE, looking below for traffic; the level-off
   starts above the target altitude, with a landing area in view. */
SKETCH.edplan = ui => rvSvg(150, 'From cruise the airplane rolls into a 30 to 45 degree bank with the power at idle and descends in a turn, below VNE, looking below for traffic. The level-off starts above the target altitude, with a landing area in view.',
    '<path class="k-none s-line" stroke-width="2" d="M4 136H316"/>'
    + '<path class="k-green" d="M226 132H300V138H226Z"/>'
    + rvT(263, 128, 'Landing area', { s: 12, a: 'middle' })
    + '<circle class="k-amber" cx="24" cy="22" r="5"/>'
    + rvT(34, 18, 'Bank 30 to 45°, idle', { s: 12.5, b: 1, c: 'k-amber' })
    + '<path class="k-none s-green" stroke-width="2.4" d="M28 26C90 34 120 50 100 66C80 82 96 96 150 100H300"/>'
    + rvT(126, 50, 'Below VNE', { s: 12.5, b: 1, c: 'k-acc' })
    + rvT(64, 92, 'Look below', { s: 12.5, a: 'end' })
    + '<path class="k-none s-acc" stroke-width="1.4" stroke-dasharray="5 4" d="M150 100H312"/>'
    + '<circle class="k-amber" cx="132" cy="98" r="4"/>'
    + rvT(218, 92, 'Level off early, ±100 ft', { s: 12.5, b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_efplan.js ---- */
{
/* SKETCH.efplan: the oral's figure ("Be ready to sketch") for lesson engine-failure-and-emergency-landing: the engine
   quits, the airplane glides at best glide to a key position beside the chosen field, then flies base and final into
   the wind to an aim point past the near edge. */
SKETCH.efplan = ui => rvSvg(150, 'The engine quits high above the ground. The airplane glides at best glide speed to a key position beside the chosen field, then flies a base and a final into the wind to an aim point past the near edge of the field.',
    '<path class="k-ground" d="M150 118H300V128H150Z"/>'
    + '<path class="k-none s-line" stroke-width="2" d="M4 128H316"/>'
    + '<circle class="k-amber" cx="34" cy="38" r="5"/>'
    + rvT(8, 24, 'Engine quits', { s: 12.5, b: 1, c: 'k-amber' })
    + '<path class="k-none s-ink" stroke-width="2" stroke-dasharray="5 4" d="M38 42C80 56 120 60 176 62"/>'
    + rvT(96, 72, 'Best glide', { s: 12.5, a: 'middle' })
    + '<circle class="k-acc" cx="182" cy="62" r="5"/>'
    + rvT(190, 50, 'Key position', { s: 12.5, b: 1, c: 'k-acc' })
    + '<path class="k-none s-green" stroke-width="2.4" d="M186 66C120 90 120 120 196 122"/>'
    + '<circle class="k-acc" cx="200" cy="122" r="4"/>'
    + rvT(230, 146, 'Aim past the edge', { s: 12.5, b: 1, a: 'middle', c: 'k-acc' })
    + '<path class="k-none s-ink" stroke-width="1.8" d="M308 96H262M262 96L270 91M262 96L270 101"/>'
    + rvT(286, 88, 'Wind', { s: 12.5, b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_efplan2.js ---- */
{
/* SKETCH.efplan2: the oral's figure ("Be ready to sketch") for lesson engine-failure-and-emergency-landing, after its
   review: the engine quits, the airplane glides at best glide on downwind to a key position beside the chosen field,
   keeps turning onto base and final into the wind, to an aim point past the near edge. One continuous path, with no
   reversal at the key position (efplan drew the glide arriving the wrong way). */
SKETCH.efplan2 = ui => rvSvg(150, 'The engine quits high above the ground. The airplane glides at best glide speed on a downwind to a key position beside the chosen field, then turns onto a base and a final into the wind, to an aim point past the near edge of the field.',
    '<path class="k-ground" d="M150 118H300V128H150Z"/>'
    + '<path class="k-none s-line" stroke-width="2" d="M4 128H316"/>'
    + '<circle class="k-amber" cx="294" cy="30" r="5"/>'
    + rvT(312, 16, 'Engine quits', { s: 12.5, b: 1, a: 'end', c: 'k-amber' })
    + '<path class="k-none s-ink" stroke-width="2" stroke-dasharray="5 4" d="M289 32C250 46 220 58 188 62"/>'
    + rvT(244, 74, 'Best glide', { s: 12.5, a: 'middle' })
    + '<circle class="k-acc" cx="182" cy="62" r="5"/>'
    + rvT(174, 48, 'Key position', { s: 12.5, b: 1, a: 'end', c: 'k-acc' })
    + '<path class="k-none s-green" stroke-width="2.4" d="M178 63C108 68 108 120 196 122"/>'
    + '<circle class="k-acc" cx="200" cy="122" r="4"/>'
    + rvT(230, 146, 'Aim past the edge', { s: 12.5, b: 1, a: 'middle', c: 'k-acc' })
    + '<path class="k-none s-ink" stroke-width="1.8" d="M308 96H262M262 96L270 91M262 96L270 101"/>'
    + rvT(286, 88, 'Wind', { s: 12.5, b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_ehelec.js ---- */
{
/* SKETCH.ehelec: the oral's figure ("Be ready to sketch") for lesson electrical-hydraulic-gear-and-brakes: the
   alternator and the battery feed the bus bar through the split master switch, each circuit has its own breaker, and
   the centre-zero ammeter shows whether the battery is charging or draining. */
SKETCH.ehelec = ui => rvSvg(186, 'The alternator and the battery feed the bus bar through the two halves of the master switch, ALT and BAT. Each circuit leaves the bus bar through its own circuit breaker. A centre-zero ammeter shows charging on the plus side and a drain on the minus side.',
    '<rect class="k-card s-acc" x="10" y="14" width="96" height="32" rx="8" stroke-width="1.6"/>'
    + '<rect class="k-amberlo s-amber" x="10" y="64" width="96" height="32" rx="6" stroke-width="1.8"/>'
    + '<rect class="k-card s-ink" x="128" y="14" width="34" height="82" rx="6" stroke-width="1.6"/>'
    + '<path class="k-none s-acc" stroke-width="2.2" d="M106 30H128"/><path class="k-none s-amber" stroke-width="2.2" d="M106 80H128"/>'
    + '<path class="k-none s-ink" stroke-width="2.2" d="M162 55H184"/>'
    + '<rect class="k-ink" x="184" y="10" width="10" height="94" rx="3"/>'
    + [22, 50, 78].map(y => `<path class="k-none s-ink" stroke-width="1.8" d="M194 ${y}H230"/><rect class="k-card s-amber" x="230" y="${y - 7}" width="22" height="14" rx="3" stroke-width="1.6"/><path class="k-none s-ink" stroke-width="1.8" d="M252 ${y}H300"/>`).join('')
    + rvT(58, 35, 'Alternator', { b: 1, a: 'middle' }) + rvT(58, 85, 'Battery', { b: 1, a: 'middle' })
    + rvT(145, 40, 'ALT', { m: 1, s: 11.5, a: 'middle' }) + rvT(145, 78, 'BAT', { m: 1, s: 11.5, a: 'middle' })
    + rvT(189, 122, 'Bus bar', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(270, 106, 'Breakers', { c: 'k-muted', s: 12.5, a: 'middle' })
    + '<circle class="k-card s-ink" cx="58" cy="146" r="26" stroke-width="1.8"/><path class="s-ink" stroke-width="2.4" stroke-linecap="round" d="M58 146L40 132"/>'
    + rvT(30, 172, 'minus', { c: 'k-muted', s: 12, a: 'middle' }) + rvT(88, 172, 'plus', { c: 'k-muted', s: 12, a: 'middle' })
    + rvT(200, 150, 'Ammeter: zero in the centre', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_ehelec2.js ---- */
{
/* SKETCH.ehelec2: SKETCH.ehelec with the minus and plus labels below and clear of the ammeter's circle. The oral's figure ("Be ready to sketch") for lesson electrical-hydraulic-gear-and-brakes: the
   alternator and the battery feed the bus bar through the split master switch, each circuit has its own breaker, and
   the centre-zero ammeter shows whether the battery is charging or draining. */
SKETCH.ehelec2 = ui => rvSvg(186, 'The alternator and the battery feed the bus bar through the two halves of the master switch, ALT and BAT. Each circuit leaves the bus bar through its own circuit breaker. A centre-zero ammeter shows charging on the plus side and a drain on the minus side.',
    '<rect class="k-card s-acc" x="10" y="14" width="96" height="32" rx="8" stroke-width="1.6"/>'
    + '<rect class="k-amberlo s-amber" x="10" y="64" width="96" height="32" rx="6" stroke-width="1.8"/>'
    + '<rect class="k-card s-ink" x="128" y="14" width="34" height="82" rx="6" stroke-width="1.6"/>'
    + '<path class="k-none s-acc" stroke-width="2.2" d="M106 30H128"/><path class="k-none s-amber" stroke-width="2.2" d="M106 80H128"/>'
    + '<path class="k-none s-ink" stroke-width="2.2" d="M162 55H184"/>'
    + '<rect class="k-ink" x="184" y="10" width="10" height="94" rx="3"/>'
    + [22, 50, 78].map(y => `<path class="k-none s-ink" stroke-width="1.8" d="M194 ${y}H230"/><rect class="k-card s-amber" x="230" y="${y - 7}" width="22" height="14" rx="3" stroke-width="1.6"/><path class="k-none s-ink" stroke-width="1.8" d="M252 ${y}H300"/>`).join('')
    + rvT(58, 35, 'Alternator', { b: 1, a: 'middle' }) + rvT(58, 85, 'Battery', { b: 1, a: 'middle' })
    + rvT(145, 40, 'ALT', { m: 1, s: 11.5, a: 'middle' }) + rvT(145, 78, 'BAT', { m: 1, s: 11.5, a: 'middle' })
    + rvT(189, 122, 'Bus bar', { c: 'k-muted', s: 12.5, a: 'middle' }) + rvT(270, 106, 'Breakers', { c: 'k-muted', s: 12.5, a: 'middle' })
    + '<circle class="k-card s-ink" cx="58" cy="146" r="26" stroke-width="1.8"/><path class="s-ink" stroke-width="2.4" stroke-linecap="round" d="M58 146L40 132"/>'
    + rvT(26, 181, 'minus', { c: 'k-muted', s: 12, a: 'middle' }) + rvT(92, 181, 'plus', { c: 'k-muted', s: 12, a: 'middle' })
    + rvT(200, 150, 'Ammeter: zero in the centre', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_eiign.js ---- */
{
/* SKETCH.eiign: the oral's figure ("Be ready to sketch") for lesson engine-ignition-and-propeller: one cylinder with its
   two spark plugs, each wired by its own lead to its own magneto, so one magneto failing leaves the other plug firing. */
SKETCH.eiign = ui => rvSvg(176, 'One cylinder with two spark plugs. The left plug is wired to one magneto and the right plug to the other magneto, each by its own wire. If one magneto fails, the other still fires its plug.',
    '<rect class="k-card s-ink" x="120" y="40" width="80" height="96" rx="6" stroke-width="1.8"/>'
    + '<rect class="k-ink" x="124" y="104" width="72" height="18" rx="3"/>'
    + '<rect class="k-ink" x="134" y="26" width="8" height="18"/><rect class="k-ink" x="178" y="26" width="8" height="18"/>'
    + '<path class="k-none s-acc" stroke-width="2.2" d="M138 26V14H70V58"/>'
    + '<path class="k-none s-sblue" stroke-width="2.2" d="M182 26V14H250V58"/>'
    + '<rect class="k-card s-acc" x="14" y="58" width="94" height="34" rx="8" stroke-width="1.6"/>'
    + '<rect class="k-card s-sblue" x="212" y="58" width="94" height="34" rx="8" stroke-width="1.6"/>'
    + rvT(61, 80, 'Magneto 1', { b: 1, a: 'middle' }) + rvT(259, 80, 'Magneto 2', { b: 1, a: 'middle' })
    + rvT(160, 78, 'Cylinder', { c: 'k-muted', s: 12.5, a: 'middle' })
    + rvT(160, 164, 'Two plugs, two magnetos, two sets of wires', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_esrunup.js ---- */
{
/* SKETCH.esrunup: the oral's figure ("Be ready to sketch") for lesson engine-start-and-before-takeoff-check: the run-up
   spot seen from above, the airplane's nose into the wind on firm ground clear of the taxiway, and the check's rhythm of
   one item inside, then one look outside. */
SKETCH.esrunup = ui => rvSvg(160, 'The run-up spot seen from above. The airplane sits on firm ground clear of the taxiway, its nose into the wind. During the check you go one item inside, then one look outside, so a slipping brake is seen at once.',
    '<path class="k-ground" d="M8 20H40V150H8Z"/>'
    + rvT(24, 14, 'Taxiway', { s: 11.5, a: 'middle', c: 'k-muted' })
    + '<rect class="k-none s-line" x="60" y="30" width="110" height="110" rx="8" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + sprite('c172s-top', 115, 88, 56, -30)
    + '<path class="k-none s-cyan" stroke-width="2.4" stroke-linecap="round" d="M70 10L92 34"/><path class="k-cyan" d="M96 38L86 33L91 28Z"/>'
    + rvT(100, 16, 'Wind', { s: 12.5, b: 1, c: 'k-cyan' })
    + rvT(115, 156, 'Firm, no debris', { s: 12.5, a: 'middle' })
    + rvT(246, 50, 'One item inside', { s: 12.5, b: 1, a: 'middle' })
    + '<path class="k-none s-green" stroke-width="2" d="M210 62C230 80 262 80 282 62"/><path class="k-green" d="M286 58L284 68L276 63Z"/>'
    + rvT(246, 100, 'One look outside', { s: 12.5, b: 1, a: 'middle', c: 'k-green' })
    + rvT(246, 130, 'A slipping brake', { s: 12.5, a: 'middle', c: 'k-amber' })
    + rvT(246, 146, 'is seen at once', { s: 12.5, a: 'middle', c: 'k-amber' }));
}
/* ---- content/school/_fig/sketch_ffaoa.js ---- */
{
/* SKETCH.ffaoa: the oral's figure ("Be ready to sketch") for lesson four-forces-lift-and-angle-of-attack: a wing section
   flying to the right, its chord line dashed, the relative wind level from ahead, and the angle of attack between them. */
SKETCH.ffaoa = ui => {
  const LE = [236, 70], len = 170, a = 15 * Math.PI / 180;
  const d = [-Math.cos(a), Math.sin(a)], n = [-Math.sin(a), -Math.cos(a)];
  const p = (u, v) => [LE[0] + len * (u * d[0] + v * n[0]), LE[1] + len * (u * d[1] + v * n[1])].map(f1).join(' ');
  const foil = `M${p(0, 0)} C${p(0, .08)} ${p(.12, .12)} ${p(.3, .12)} C${p(.55, .12)} ${p(.85, .05)} ${p(1, 0)}`
    + ` C${p(.85, -.02)} ${p(.5, -.035)} ${p(.25, -.035)} C${p(.08, -.035)} ${p(0, -.02)} ${p(0, 0)} Z`;
  const r = 62, ex = f1(LE[0] + r * Math.cos(a)), ey = f1(LE[1] - r * Math.sin(a));
  return rvSvg(172, 'A wing section flying to the right. The relative wind meets it level from ahead. The angle between the dashed chord line and the relative wind is the angle of attack.',
    `<path class="k-card s-ink" stroke-width="1.8" d="${foil}"/>`
    + `<path class="k-none s-ink" stroke-width="1.4" stroke-dasharray="5 4" d="M${p(1.08, 0)} L${p(-.45, 0)}"/>`
    + `<path class="k-none s-cyan" stroke-width="2" d="M316 ${LE[1]}H${LE[0] + 6}"/>`
    + `<path class="k-cyan" d="M${LE[0] + 6} ${LE[1]}l10 -5v10z"/>`
    + `<path class="k-none s-amber" stroke-width="2.2" d="M${LE[0] + r} ${LE[1]}A${r} ${r} 0 0 0 ${ex} ${ey}"/>`
    + rvT(316, 34, 'Angle of attack', { c: 'k-amber', b: 1, a: 'end' })
    + rvT(316, 92, 'Relative wind', { c: 'k-cyan', b: 1, a: 'end' })
    + rvT(20, 140, 'Chord line', { b: 1 })
    + rvT(160, 164, 'Chord line against the relative wind', { c: 'k-muted', s: 12.5, a: 'middle' }));
};
}
/* ---- content/school/_fig/sketch_fmsterile.js ---- */
{
/* SKETCH.fmsterile: the oral's figure ("Be ready to sketch") for lesson flight-deck-management-and-passenger-briefing:
   one flight profile with its two sterile stretches, departure to the first altitude and the arrival from the first
   vector or descent, and the quiet cruise between them where you keep the passengers informed. */
SKETCH.fmsterile = ui => rvSvg(150, 'One flight profile. From departure to the first intermediate altitude the flight deck is sterile. In cruise, with the workload low, you keep the passengers informed. From the first radar vector or the descent for the approach to landing, it is sterile again.',
    '<rect class="k-amberlo" x="20" y="30" width="70" height="90"/><rect class="k-amberlo" x="230" y="30" width="70" height="90"/>'
    + '<path class="k-none s-line" stroke-width="2" d="M10 120H310"/>'
    + '<path class="k-none s-ink" stroke-width="2.4" stroke-linejoin="round" d="M20 120L90 60H230L300 120"/>'
    + rvT(55, 24, 'Sterile', { s: 12.5, b: 1, a: 'middle', c: 'k-amber' }) + rvT(265, 24, 'Sterile', { s: 12.5, b: 1, a: 'middle', c: 'k-amber' })
    + rvT(160, 50, 'Cruise: keep them informed', { s: 12.5, a: 'middle', c: 'k-green' })
    + rvT(55, 138, 'Departure', { s: 12.5, a: 'middle' }) + rvT(265, 138, 'Arrival', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_fofuel.js ---- */
{
/* SKETCH.fofuel: the oral's figure ("Be ready to sketch") for lesson fuel-and-oil-systems: a gravity-feed fuel system
   after PHAK Figure 7-30, the two vented wing tanks above the selector valve, then the strainer with its sump drain,
   then the carburetor. */
SKETCH.fofuel = ui => rvSvg(186, 'A gravity-feed fuel system drawn from the top down. Two wing tanks, each with a vent, feed down to the selector valve. From the selector the fuel goes through the strainer, which has a drain at its low point, and on to the carburetor.',
    '<rect class="k-card s-ink" x="20" y="30" width="90" height="34" rx="6" stroke-width="1.8"/><rect class="k-card s-ink" x="210" y="30" width="90" height="34" rx="6" stroke-width="1.8"/>'
    + '<path class="k-none s-cyan" stroke-width="2" d="M34 30V16M286 30V16"/>'
    + '<path class="k-none s-sblue" stroke-width="2.6" d="M65 64V92H138M255 64V92H182M160 114V128M160 154V160H226"/>'
    + '<circle class="k-card s-ink" cx="160" cy="92" r="22" stroke-width="1.8"/>'
    + '<rect class="k-card s-ink" x="128" y="128" width="64" height="26" rx="5" stroke-width="1.6"/>'
    + '<path class="k-none s-ink" stroke-width="2.4" d="M160 154V176"/>'
    + '<rect class="k-card s-ink" x="226" y="146" width="80" height="28" rx="5" stroke-width="1.6"/>'
    + rvT(65, 52, 'Left tank', { s: 12.5, a: 'middle' }) + rvT(255, 52, 'Right tank', { s: 12.5, a: 'middle' })
    + rvT(48, 20, 'Vent', { c: 'k-muted', s: 12.5 }) + rvT(160, 62, 'Selector', { s: 12.5, a: 'middle' })
    + rvT(160, 145, 'Strainer', { s: 12.5, a: 'middle' }) + rvT(266, 165, 'Carburetor', { s: 12.5, a: 'middle' })
    + rvT(122, 180, 'Drain', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_fvfog.js ---- */
{
/* SKETCH.fvfog: the oral's figure ("Be ready to sketch") for lesson fog-visibility-and-obstructions: radiation fog
   beside advection fog. Radiation fog forms on a clear, calm night as the ground cools the air, and clears after
   sunrise. Advection fog needs wind, up to about 15 kt, carrying moist air over a colder surface, and can move in by day
   or night. */
SKETCH.fvfog = ui => rvSvg(166, 'Radiation fog beside advection fog. Radiation fog forms on a clear, calm night as the ground cools the air above it, and it clears after sunrise. Advection fog needs wind, up to about 15 knots, to carry moist air over a colder surface, and it can move in by day or night.',
  '<path class="k-none s-line" stroke-width="1.2" stroke-dasharray="4 4" d="M160 6V160"/>'
  + '<rect class="k-cloud s-line" stroke-width="1.2" x="10" y="108" width="140" height="18" rx="9"/>'
  + '<rect class="k-cloud s-line" stroke-width="1.2" x="172" y="108" width="140" height="18" rx="9"/>'
  + rvGround(128, 150) + '<path class="k-none s-ink" stroke-width="2" d="M170 128H320"/>'
  + arrow(182, 52, 300, 52, 'acc', 2.2, 9)
  + rvT(80, 22, 'Radiation fog', { b: 1, a: 'middle' })
  + rvT(80, 48, 'Clear, calm night', { a: 'middle' })
  + rvT(80, 70, 'Ground cools the air', { c: 'k-muted', s: 12.5, a: 'middle' })
  + rvT(80, 152, 'Clears after sunrise', { c: 'k-muted', s: 12.5, a: 'middle' })
  + rvT(242, 22, 'Advection fog', { b: 1, a: 'middle' })
  + rvT(242, 76, 'Wind up to 15 kt', { a: 'middle' })
  + rvT(242, 96, 'over colder ground', { c: 'k-muted', s: 12.5, a: 'middle' })
  + rvT(242, 152, 'Day or night', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_gcdata.js ---- */
{
/* SKETCH.gcdata: the oral's figure ("Be ready to sketch") for lesson glass-cockpit-avionics-and-automation: pitot,
   static and outside air temperature feed the air data computer, which feeds the PFD and the autopilot, and the
   magnetometer feeds the AHRS, whose accelerometers sit inside it, which feeds the PFD's attitude and heading. */
SKETCH.gcdata = ui => rvSvg(176, 'Pitot pressure, static pressure and outside air temperature go into the air data computer. It sends airspeed and altitude to the PFD, and data to the autopilot. The magnetometer goes into the AHRS, which holds the accelerometers. It sends attitude and heading to the PFD.',
    ['Pitot', 'Static', 'OAT'].map((n, i) => `<rect class="k-card s-line" x="6" y="${8 + i * 34}" width="66" height="26" rx="6" stroke-width="1.2"/>` + rvT(39, 26 + i * 34, n, { a: 'middle', s: 12.5 })
      + `<path class="k-none s-sblue" stroke-width="2" d="M72 ${21 + i * 34}L102 ${36 + i * 16}"/>`).join('')
    + '<rect class="k-card s-sblue" x="102" y="26" width="60" height="48" rx="8" stroke-width="1.8"/>'
    + '<rect class="k-card s-line" x="6" y="128" width="88" height="26" rx="6" stroke-width="1.2"/><path class="k-none s-amber" stroke-width="2" d="M94 141H102"/>'
    + '<rect class="k-card s-amber" x="102" y="118" width="60" height="46" rx="8" stroke-width="1.8"/>'
    + '<rect class="k-card s-ink" x="194" y="8" width="120" height="30" rx="6" stroke-width="1.6"/><rect class="k-card s-ink" x="194" y="70" width="120" height="94" rx="8" stroke-width="1.8"/>'
    + '<path class="k-none s-sblue" stroke-width="2" d="M162 40L194 24M162 60L194 94"/><path class="k-none s-amber" stroke-width="2" d="M162 141L194 141"/>'
    + rvT(50, 145, 'Magnetometer', { a: 'middle', s: 11 })
    + rvT(132, 55, 'ADC', { b: 1, a: 'middle' }) + rvT(132, 146, 'AHRS', { b: 1, a: 'middle' })
    + rvT(254, 28, 'Autopilot', { b: 1, a: 'middle' }) + rvT(254, 90, 'PFD', { b: 1, a: 'middle' })
    + rvT(254, 112, 'Speed, altitude', { c: 'k-muted', s: 11, a: 'middle' }) + rvT(254, 148, 'Attitude, heading', { c: 'k-muted', s: 11, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_gyvac.js ---- */
{
/* SKETCH.gyvac: the oral's figure ("Be ready to sketch") for lesson gyroscopic-instruments-and-vacuum: the vacuum
   system simplified from PHAK Figure 8-20. Air comes in through the filter, spins the attitude and heading indicators,
   passes the relief valve and leaves through the engine-driven pump. The suction gauge reads the system, and the turn
   coordinator runs on its own electric power. */
SKETCH.gyvac = ui => rvSvg(176, 'The vacuum system. Air comes in through the filter, spins the gyros in the attitude indicator and the heading indicator, passes the relief valve and leaves through the engine-driven pump. The suction gauge shows the vacuum, and the turn coordinator runs on electricity.',
  [[8, 'Filter'], [86, 'Attitude'], [164, 'Heading'], [242, 'Relief']].map(([x, t]) => `<rect class="k-card s-ink" x="${x}" y="18" width="66" height="34" rx="6" stroke-width="1.6"/>` + rvT(x + 33, 40, t, { b: 1, s: 12.5, a: 'middle' })).join('')
  + '<path class="k-none s-sblue" stroke-width="3" d="M74 35H86M152 35H164M230 35H242M308 35H314V86H262"/>'
  + '<rect class="k-card s-ink" x="196" y="70" width="66" height="34" rx="6" stroke-width="1.6"/>' + rvT(229, 92, 'Pump', { b: 1, s: 12.5, a: 'middle' })
  + '<path class="k-none s-sblue" stroke-width="3" d="M196 87H176"/>' + rvT(229, 120, 'Then overboard', { c: 'k-muted', s: 12.5, a: 'middle' })
  + '<circle class="k-card s-ink" cx="34" cy="96" r="20" stroke-width="1.8"/><path class="k-none s-green" stroke-width="5" d="M24 81A18 18 0 0 1 44 81"/>'
  + rvT(62, 92, 'Suction gauge', { b: 1, s: 12.5 }) + rvT(62, 108, '4.5 to 5.5 in', { c: 'k-green', s: 12.5 })
  + '<rect class="k-greenlo s-green" x="8" y="130" width="304" height="34" rx="6" stroke-width="1.6"/>'
  + rvT(160, 152, 'Turn coordinator: electric, a backup', { b: 1, s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_gyvacp.js ---- */
{
/* SKETCH.gyvacp: the oral's figure ("Be ready to sketch") for lesson gyroscopic-instruments-and-vacuum, plumbed as PHAK
   Figure 8-20 draws it: air comes in through the filter and splits to the attitude and heading indicators side by side,
   their lines join before the relief valve and the engine-driven pump, and the suction gauge is teed into the joined
   line. The turn coordinator runs on its own electric power. (Replaces SKETCH.gyvac, which drew the gyros in series.) */
SKETCH.gyvacp = ui => rvSvg(214, 'The vacuum system. Air comes in through the filter and splits to spin the gyros in the attitude indicator and the heading indicator side by side. The two lines join, pass the relief valve and leave through the engine-driven pump. The suction gauge is connected to the joined line, and the turn coordinator runs on electricity.',
  [[8, 44, 64, 'Filter'], [96, 8, 72, 'Attitude'], [96, 96, 72, 'Heading'], [196, 44, 66, 'Relief'], [196, 104, 66, 'Pump']].map(([x, y, w, t]) => `<rect class="k-card s-ink" x="${x}" y="${y}" width="${w}" height="34" rx="6" stroke-width="1.6"/>` + rvT(x + w / 2, y + 22, t, { b: 1, s: 12.5, a: 'middle' })).join('')
  + '<path class="k-none s-sblue" stroke-width="3" d="M72 61H84M84 25V113M84 25H96M84 113H96M168 25H180M168 113H180M180 25V113M180 61H196M229 78V104"/>'
  + rvT(229, 156, 'Then overboard', { c: 'k-muted', s: 12.5, a: 'middle' })
  + '<path class="k-none s-ink" stroke-width="1.6" d="M188 61V140H34V146"/><circle class="k-ink" cx="188" cy="61" r="3"/>'
  + '<circle class="k-card s-ink" cx="34" cy="164" r="18" stroke-width="1.8"/><path class="k-none s-green" stroke-width="5" d="M25 151A16 16 0 0 1 43 151"/>'
  + rvT(60, 162, 'Suction gauge', { b: 1, s: 12.5 }) + rvT(60, 178, '4.5 to 5.5 in', { c: 'k-green', s: 12.5 })
  + '<rect class="k-greenlo s-green" x="8" y="188" width="304" height="24" rx="6" stroke-width="1.6"/>'
  + rvT(160, 205, 'Turn coordinator: electric, a backup', { b: 1, s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_hxrules.js ---- */
{
/* SKETCH.hxrules: the oral's figure ("Be ready to sketch") for lesson hypoxia-hyperventilation-and-oxygen: the
   supplemental oxygen rules of 14 CFR 91.211(a) as an altitude ladder in cabin pressure altitude. */
SKETCH.hxrules = ui => rvSvg(150, 'An altitude ladder of the oxygen rules, in cabin pressure altitude. From 12,500 to 14,000 feet the required crew uses oxygen after 30 minutes. Above 14,000 feet the crew uses it the whole time. Above 15,000 feet every occupant is provided oxygen.',
    rvLine('M62 128 L62 14')
    + [[120, '12,500'], [80, '14,000'], [40, '15,000']].map(([y, a]) => L(58, y, 312, y, 's-line', 1) + rvT(54, y + 4, a, { s: 12.5, a: 'end', m: 1 })).join('')
    + rvT(70, 104, 'Crew uses it after 30 min', { s: 12.5, c: 'k-acc', b: 1 })
    + rvT(70, 64, 'Crew uses it the whole time', { s: 12.5, c: 'k-amber', b: 1 })
    + rvT(70, 26, 'Every occupant is provided it', { s: 12.5, c: 'k-amber', b: 1 })
    + rvT(160, 142, 'Cabin pressure altitude, feet MSL', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_icfront.js ---- */
{
/* SKETCH.icfront: the oral's figure ("Be ready to sketch") for lesson icing-frost-and-ice-protection: a front in cross
   section. Rain falls from warm air above the frontal surface into the cold air below, turns supercooled and freezes on
   contact as freezing rain, and reaches the ground as ice pellets. */
SKETCH.icfront = ui => rvSvg(176, 'A front in cross section. Warm air above freezing rides up over a wedge of cold air below freezing. Rain from the warm air falls into the cold air, becomes supercooled freezing rain, and reaches the ground as ice pellets.',
  '<path class="k-none s-ink" stroke-width="2" d="M10 150H310"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linecap="round" d="M10 148L310 40"/>'
  + rvCloud(110, 30, .7)
  + [100, 118, 136].map(x => {
    const yl = 148 - (x - 10) * 108 / 300;
    let s = '';
    for (let y = 46; y < yl - 6; y += 14) s += `<path class="k-none s-ink" stroke-width="1.8" stroke-linecap="round" d="M${x} ${y}l-2 8"/>`;
    for (let y = yl + 6; y < 128; y += 14) s += `<path class="k-none s-acc" stroke-width="1.8" stroke-linecap="round" d="M${x} ${y}l-2 8"/>`;
    return s + `<circle class="k-card s-acc" cx="${x - 2}" cy="140" r="2.6" stroke-width="1.4"/>`;
  }).join('')
  + rvT(310, 24, 'Warm air above 0 °C', { b: 1, a: 'end' })
  + rvT(90, 74, 'Rain', { a: 'end' })
  + rvT(160, 112, 'Cold air below 0 °C', { b: 1 })
  + rvT(160, 130, 'Freezing rain', { c: 'k-acc', b: 1 })
  + rvT(160, 146, 'Ice pellets', { s: 12.5 })
  + rvT(160, 170, 'Ice pellets mean freezing rain above', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_ieequip.js ---- */
{
/* SKETCH.ieequip: the oral's figure ("Be ready to sketch") for lesson required-and-inoperative-equipment: the
   91.213(d) deferral with no MEL, as four numbered steps. */
SKETCH.ieequip = ui => rvSvg(180, 'The 91.213(d) deferral with no MEL, in four numbered steps. One, the item is not required by any rule, equipment list or AD. Two, it is deactivated or removed. Three, it is placarded INOPERATIVE. Four, it is judged no hazard.',
    rvT(160, 22, 'Deferring under 91.213(d)', { s: 12.5, b: 1, a: 'middle' })
    + [['Not required by any rule, list or AD', 'k-card s-line'], ['Deactivated or removed', 'k-card s-line'],
       ['Placarded INOPERATIVE', 'k-amberlo s-amber'], ['Judged no hazard', 'k-greenlo s-green']].map(([t, cls], i) =>
      `<rect class="${cls}" x="16" y="${36 + 34 * i}" width="288" height="26" rx="6" stroke-width="1.2"/>`
      + rvT(30, 53.5 + 34 * i, String(i + 1), { s: 12, b: 1, m: 1 }) + rvT(48, 53.5 + 34 * i, t, { s: 12 })).join(''));
}
/* ---- content/school/_fig/sketch_immaint.js ---- */
{
/* SKETCH.immaint: the oral's figure ("Be ready to sketch") for lesson inspections-ads-and-maintenance-records: an
   annual inspection's 12 calendar months, signed June 9, 2026 and good to the end of June 2027, not to June 9. */
SKETCH.immaint = ui => rvSvg(150, 'An annual inspection as one bar of 12 calendar months. Signed June 9, 2026, it is good through June 30, 2027. A dashed mark at June 9, 2027 is not the end. It runs to the last day of the month.',
    rvT(160, 22, 'Annual: 12 calendar months', { s: 12.5, b: 1, a: 'middle' })
    + '<rect class="k-greenlo s-green" x="20" y="50" width="280" height="20" rx="3" stroke-width="1.4"/>'
    + '<path class="k-none s-amber" stroke-width="2" stroke-dasharray="4 3" d="M284 44V76"/>'
    + rvT(20, 42, 'Jun 9, 2026', { m: 1, s: 12.5 }) + rvT(300, 42, 'Jun 30, 2027', { m: 1, s: 12.5, b: 1, a: 'end' })
    + rvT(284, 92, 'Not Jun 9, 2027', { s: 12, a: 'end', c: 'k-amber' })
    + rvT(160, 136, 'Good to the end of the month', { b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_lppark.js ---- */
{
/* SKETCH.lppark: the oral's figure ("Be ready to sketch") for lesson after-landing-parking-and-securing: the parked
   airplane seen from above, its nose into the wind, tied down at the wings and tail, with control locks in, and the
   passengers' path away from the propeller. */
SKETCH.lppark = ui => rvSvg(160, 'The parked airplane seen from above. Its nose points into the wind, it is tied down at both wings and the tail, and the control locks are in. Passengers walk away from the propeller on the path the pilot shows them.',
    '<rect class="k-none s-line" x="8" y="22" width="150" height="130" rx="8" stroke-width="1.6" stroke-dasharray="5 4"/>'
    + sprite('c172s-top', 83, 92, 60, 0)
    + '<path class="k-none s-cyan" stroke-width="2.4" stroke-linecap="round" d="M83 6L83 30"/><path class="k-cyan" d="M83 36L78 27L88 27Z"/>'
    + rvT(94, 18, 'Wind', { s: 12.5, b: 1, c: 'k-cyan' })
    + '<circle class="k-acc" cx="50" cy="92" r="4"/><circle class="k-acc" cx="116" cy="92" r="4"/><circle class="k-acc" cx="83" cy="128" r="4"/>'
    + rvT(83, 146, 'Tied at 3 points', { s: 12.5, a: 'middle' })
    + rvT(246, 40, 'Locks in', { s: 12.5, b: 1, a: 'middle' })
    + rvT(246, 58, 'Chocks set', { s: 12.5, a: 'middle' })
    + '<path class="k-none s-green" stroke-width="2" d="M180 104H300"/><path class="k-green" d="M306 104L297 99L297 109Z"/>'
    + rvT(246, 126, 'Passengers walk', { s: 12.5, b: 1, a: 'middle', c: 'k-green' })
    + rvT(246, 142, 'away from the prop', { s: 12.5, a: 'middle', c: 'k-green' }));
}
/* ---- content/school/_fig/sketch_lsnordo.js ---- */
{
/* SKETCH.lsnordo: the oral's figure ("Be ready to sketch") for lesson light-signals-lost-comms-and-emergencies. Top view
   of a Class D circle around a towered airport: with the radio out, you wait outside it until you know the traffic flow,
   then enter the pattern and watch the tower for light signals. */
SKETCH.lsnordo = ui => rvSvg(170, 'Top view of a dashed Class D circle around a towered airport. Your airplane waits outside the circle until you know the direction and flow of traffic. Then you enter the pattern and watch the tower for light signals.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + '<circle class="k-none s-sblue" cx="206" cy="84" r="62" stroke-width="2" stroke-dasharray="6 4"/>'
    + '<rect class="k-slate" x="178" y="78" width="56" height="12" rx="2"/>'
    + '<path class="k-none s-ink" stroke-width="1.6" stroke-dasharray="5 4" opacity=".6" d="M70 40C110 30 140 40 160 60L178 70"/>'
    + '<circle class="k-green" cx="218" cy="104" r="4.5"/>'
    + sprite('c172s-top', 50, 44, 28, 100)
    + rvT(206, 16, 'Class D', { c: 'k-sblue', b: 1, a: 'middle' })
    + rvT(206, 124, 'Watch for lights', { c: 'k-green', b: 1, a: 'middle' })
    + rvT(14, 160, 'Wait outside until you know the flow', { s: 12.5 }));
}
/* ---- content/school/_fig/sketch_ltpfactor.js ---- */
{
/* SKETCH.ltpfactor: the oral's figure ("Be ready to sketch") for lesson left-turning-tendencies: the propeller disc seen
   from behind at a high angle of attack. The descending blade on the right takes the bigger bite, the rising blade on the
   left the smaller one, so the center of thrust moves right of the hub and the nose yaws left. */
SKETCH.ltpfactor = ui => rvSvg(176, 'The propeller disc seen from behind at a high angle of attack. The descending blade on the right takes a bigger bite of air than the rising blade on the left. The center of thrust moves to the right of the hub, so the nose yaws left.',
    '<circle class="k-none s-ink" cx="160" cy="92" r="62" fill="none" stroke-width="1.6" stroke-dasharray="6 5"/>'
    + '<circle class="k-ink" cx="160" cy="92" r="4"/>'
    + '<path class="k-none s-amber" stroke-width="4" stroke-linecap="round" d="M204 56V118"/><path class="k-amber" d="M204 132l-7 -14h14z"/>'
    + '<path class="k-none s-ink" stroke-width="2.2" stroke-linecap="round" d="M116 128V66"/><path class="k-ink" d="M116 54l-6 12h12z"/>'
    + '<circle class="k-amber" cx="186" cy="92" r="6"/>'
    + rvT(216, 88, 'Descending', { s: 12.5, b: 1, c: 'k-amber' }) + rvT(216, 104, 'bigger bite', { s: 12.5, b: 1, c: 'k-amber' })
    + rvT(104, 88, 'Rising', { s: 12.5, a: 'end' }) + rvT(104, 104, 'smaller bite', { s: 12.5, a: 'end' })
    + rvT(160, 20, 'Seen from behind, nose high', { s: 12.5, b: 1, a: 'middle' })
    + rvT(160, 170, 'Thrust moves right: the nose yaws left', { s: 12.5, b: 1, c: 'k-amber', a: 'middle' }));
}
/* ---- content/school/_fig/sketch_maalt.js ---- */
{
/* SKETCH.maalt: the oral's figure ("Be ready to sketch") for lesson minimum-altitudes-and-other-flight-rules: the three
   altitude rules of 91.119 side by side. Over a congested area, 1,000 ft above the highest obstacle within 2,000 ft.
   Over other areas, 500 ft above the surface. Over open water or sparse areas, 500 ft from any person, vessel, vehicle
   or structure. */
SKETCH.maalt = ui => rvSvg(150, 'Three altitude rules side by side. Over a congested area, 1,000 feet above the highest obstacle within 2,000 feet. Over other areas, 500 feet above the surface. Over open water or sparse areas, 500 feet from any person, vessel, vehicle or structure.',
    rvT(54, 16, 'Congested', { b: 1, a: 'middle' }) + rvT(160, 16, 'Other areas', { b: 1, a: 'middle' }) + rvT(266, 16, 'Sparse, water', { b: 1, a: 'middle' })
    + rvT(54, 34, '1,000 ft above', { s: 12, a: 'middle' }) + rvT(54, 49, 'within 2,000 ft', { s: 12, a: 'middle' })
    + rvT(160, 34, '500 ft above', { s: 12, a: 'middle' }) + rvT(160, 49, 'the surface', { s: 12, a: 'middle' })
    + rvT(266, 34, '500 ft from', { s: 12, a: 'middle' }) + rvT(266, 49, 'people, things', { s: 12, a: 'middle' })
    + rvGround(130, 212)
    + '<rect class="k-card s-line" x="12" y="118" width="10" height="12" stroke-width="1.2"/><rect class="k-card s-line" x="26" y="112" width="10" height="18" stroke-width="1.2"/>'
    + '<path class="k-none s-ink" stroke-width="1.6" d="M42 130L46 104L50 130"/>'
    + '<path class="k-none s-green" stroke-width="1.2" stroke-dasharray="3 3" d="M46 104H96"/>'
    + rvDimV(90, 70, 104, 's-green') + sprite('c172s-side', 62, 70, 40)
    + rvDimV(188, 70, 130, 's-green') + sprite('c172s-side', 160, 70, 40)
    + '<rect class="k-water" x="216" y="124" width="100" height="8"/>'
    + '<path class="k-card s-line" stroke-width="1.2" d="M282 124l3 -6h16l3 6Z"/>'
    + '<path class="k-none s-amber" stroke-width="1.6" stroke-dasharray="4 3" d="M265 124A28 28 0 0 1 321 124"/>'
    + sprite('c172s-side', 240, 84, 40));
}
/* ---- content/school/_fig/sketch_mbexpiry.js ---- */
{
/* SKETCH.mbexpiry: the oral's figure ("Be ready to sketch") for lesson medical-certificates-and-basicmed: two bars of
   months after the month of a third-class exam, 60 for a pilot under 40 at the exam and 24 for one 40 or older, each
   ending at the end of its last month. */
SKETCH.mbexpiry = ui => rvSvg(150, 'Two bars of months after the month of a third-class exam. Under 40 at the exam, it lasts 60 months for private flying. At 40 or older, it lasts 24 months. Each ends on the last day of its final month.',
    '<rect class="k-greenlo s-green" x="10" y="20" width="300" height="30" rx="4" stroke-width="1.4"/>' + rvT(20, 40, 'Under 40 at the exam: 60 months', { b: 1, c: 'k-green', s: 12.5 })
    + '<rect class="k-card s-amber" x="10" y="62" width="120" height="30" rx="4" stroke-width="1.4"/>' + rvT(140, 82, '40 or older: 24 months', { b: 1, c: 'k-amber', s: 12.5 })
    + rvDimH(10, 310, 110, 's-muted')
    + rvT(160, 134, 'Ends on the last day of the final month', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_mccmp.js ---- */
{
/* SKETCH.mccmp: the oral's figure ("Be ready to sketch") for lesson magnetic-compass: a compass rose with the errors
   on it (PHAK 8-26 and 8-27, IFH 7-22). Near north the card lags, so a turn to north rolls out early. Near south it
   leads, so a turn to south lets the card pass. On east and west, speeding up shows a turn toward north and slowing
   down a turn toward south (ANDS). */
SKETCH.mccmp = ui => {
  const cx = 160, cy = 100, r = 62;
  return rvSvg(200, 'A compass rose. Near north the card lags, so turning to north you roll out before north. Near south the card leads, so turning to south you let it pass south. On east and west, accelerating shows a turn toward north and decelerating a turn toward south.',
    `<circle class="k-card s-ink" cx="${cx}" cy="${cy}" r="${r}" stroke-width="2"/>`
    + [['N', 0, -1], ['S', 0, 1], ['E', 1, 0], ['W', -1, 0]].map(([t, dx, dy]) => rvT(cx + dx * (r - 16), cy + dy * (r - 16) + 5, t, { b: 1, s: 15, a: 'middle' })).join('')
    + rvT(cx, 22, 'Lags: roll out early', { c: 'k-amber', s: 12.5, b: 1, a: 'middle' })
    + rvT(cx, 190, 'Leads: let it pass', { c: 'k-green', s: 12.5, b: 1, a: 'middle' })
    + rvT(cx + r + 8, cy - 8, 'Speed up:', { s: 12.5 }) + rvT(cx + r + 8, cy + 8, 'north', { s: 12.5 })
    + rvT(cx - r - 8, cy - 8, 'Slow down:', { s: 12.5, a: 'end' }) + rvT(cx - r - 8, cy + 8, 'south', { s: 12.5, a: 'end' }));
};
}
/* ---- content/school/_fig/sketch_mccmp2.js ---- */
{
/* SKETCH.mccmp2: SKETCH.mccmp (lesson magnetic-compass, the oral's "Be ready to sketch") with ANDS written on BOTH the
   east and the west side, so neither heading looks like it has only one of the two errors (PHAK 8-26, IFH 7-22: on an
   east or west heading, acceleration shows a turn toward north and deceleration a turn toward south). */
SKETCH.mccmp2 = ui => {
  const cx = 160, cy = 100, r = 62;
  const ands = (x, a) => rvT(x, cy - 20, 'Speed up:', { s: 12.5, a }) + rvT(x, cy - 6, 'north', { s: 12.5, b: 1, a })
    + rvT(x, cy + 12, 'Slow down:', { s: 12.5, a }) + rvT(x, cy + 26, 'south', { s: 12.5, b: 1, a });
  return rvSvg(200, 'A compass rose. Near north the card lags, so turning to north you roll out before north. Near south the card leads, so turning to south you let it pass south. On both east and west, speeding up shows a turn toward north and slowing down a turn toward south: ANDS.',
    `<circle class="k-card s-ink" cx="${cx}" cy="${cy}" r="${r}" stroke-width="2"/>`
    + [['N', 0, -1], ['S', 0, 1], ['E', 1, 0], ['W', -1, 0]].map(([t, dx, dy]) => rvT(cx + dx * (r - 16), cy + dy * (r - 16) + 5, t, { b: 1, s: 15, a: 'middle' })).join('')
    + rvT(cx, cy + 5, 'ANDS', { c: 'k-muted', s: 12, b: 1, a: 'middle' })
    + rvT(cx, 22, 'Lags: roll out early', { c: 'k-amber', s: 12.5, b: 1, a: 'middle' })
    + rvT(cx, 190, 'Leads: let it pass', { c: 'k-green', s: 12.5, b: 1, a: 'middle' })
    + ands(cx + r + 8, 'start') + ands(cx - r - 8, 'end'));
};
}
/* ---- content/school/_fig/sketch_mffire.js ---- */
{
/* SKETCH.mffire: the oral's figure ("Be ready to sketch") for lesson system-malfunctions-fire-and-doors: the fuel path
   from the tank through the fuel selector and the mixture to the engine. In an engine fire the selector goes OFF and
   the mixture to idle cut off, while the ignition stays ON to burn the fuel left in the lines. */
SKETCH.mffire = ui => rvSvg(150, 'The fuel path from the tank, through the fuel selector and the mixture, to the engine. In an engine fire the fuel selector goes OFF and the mixture goes to idle cut off. The ignition stays ON, so the engine burns the fuel left in the lines between the selector and the engine.',
    '<rect class="k-card s-line" x="6" y="40" width="64" height="40" rx="8" stroke-width="1.6"/>'
    + rvT(38, 65, 'Tank', { s: 12.5, b: 1, a: 'middle' })
    + '<rect class="k-card s-amber" x="90" y="40" width="64" height="40" rx="8" stroke-width="2"/>'
    + rvT(122, 58, 'Selector', { s: 12, b: 1, a: 'middle' }) + rvT(122, 73, 'OFF', { s: 12, b: 1, a: 'middle', c: 'k-amber' })
    + '<rect class="k-card s-amber" x="174" y="40" width="64" height="40" rx="8" stroke-width="2"/>'
    + rvT(206, 58, 'Mixture', { s: 12, b: 1, a: 'middle' }) + rvT(206, 73, 'Cut off', { s: 12, b: 1, a: 'middle', c: 'k-amber' })
    + '<rect class="k-card s-line" x="258" y="40" width="58" height="40" rx="8" stroke-width="1.6"/>'
    + rvT(287, 65, 'Engine', { s: 12.5, b: 1, a: 'middle' })
    + '<path class="k-none s-ink" stroke-width="2" d="M70 60H90M154 60H174M238 60H258"/>'
    + '<path class="k-none s-green" stroke-width="2.4" stroke-dasharray="5 4" d="M154 96H300"/>'
    + rvT(220, 114, 'Ignition ON uses it up', { s: 12, a: 'middle', c: 'k-green' })
    + rvT(160, 142, 'Fire out? Do not restart the engine.', { s: 12.5, b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_mshold.js ---- */
{
/* SKETCH.mshold: the oral's figure ("Be ready to sketch") for lesson airport-markings-and-signs. Top view of a taxiway
   meeting a runway: the holding position marking's two dashed lines face the runway, its two solid lines face you, and
   you stop before the solid lines. */
SKETCH.mshold = ui => rvSvg(176, 'Top view of a taxiway meeting a runway. Across the taxiway, two dashed yellow lines face the runway and two solid yellow lines face the taxiing airplane. A red sign reads 15-33. You stop before the solid lines until cleared.',
    '<rect class="k-land" x="0" y="0" width="320" height="176" rx="10"/>'
    + '<rect x="0" y="10" width="320" height="44" style="fill:#3B4252"/>'
    + '<rect x="90" y="54" width="60" height="122" style="fill:#3B4252"/>'
    + '<path d="M90 70H150M90 77H150" stroke-width="2.4" stroke-dasharray="6 5" style="stroke:#FACC15;fill:none"/>'
    + '<path d="M90 84H150M90 91H150" stroke-width="2.6" style="stroke:#FACC15;fill:none"/>'
    + '<path d="M120 91V176" stroke-width="2.2" style="stroke:#FACC15;fill:none"/>'
    + '<rect x="24" y="78" width="56" height="22" rx="3" style="fill:#C8102E"/>'
    + '<text x="52" y="94" text-anchor="middle" font-weight="800" style="fill:#F8FAFC;font-size:13px">15-33</text>'
    + rvT(160, 76, 'Dashed: runway side', { b: 1 })
    + rvT(160, 96, 'Solid: you stop here', { c: 'k-green', b: 1 })
    + '<text x="160" y="36" text-anchor="middle" style="fill:#F8FAFC;font-size:13px">Runway</text>'
    + sprite('c172s-top', 120, 140, 34, 0));
}
/* ---- content/school/_fig/sketch_mtceil.js ---- */
{
/* SKETCH.mtceil: the oral's figure ("Be ready to sketch") for lesson metar-speci-and-pireps: the three cloud layers of
   FEW008 SCT015 BKN028 drawn over the ground, with the broken layer at 2,800 feet marked as the ceiling. */
SKETCH.mtceil = ui => rvSvg(150, 'Three cloud layers over the ground. Few at 800 feet and scattered at 1,500 feet are dashed and are not a ceiling. The broken layer at 2,800 feet is solid and marked as the ceiling.',
    '<path class="k-none s-ink" stroke-width="2" d="M20 132H300"/>'
    + '<path class="k-none s-line" stroke-width="2" stroke-dasharray="5 5" d="M40 106H120"/>'
    + '<path class="k-none s-line" stroke-width="2" stroke-dasharray="5 5" d="M40 78H200"/>'
    + '<rect class="k-amberlo" x="40" y="30" width="230" height="16" rx="8"/>'
    + rvT(130, 110, 'FEW008', { s: 12, m: 1, c: 'k-muted' }) + rvT(210, 82, 'SCT015', { s: 12, m: 1, c: 'k-muted' })
    + rvT(155, 43, 'BKN028', { s: 12.5, b: 1, m: 1, a: 'middle', c: 'k-amber' })
    + rvT(155, 22, 'Ceiling 2,800 ft AGL', { s: 12.5, b: 1, a: 'middle', c: 'k-amber' })
    + rvT(20, 147, 'Ground', { s: 12, c: 'k-muted' }));
}
/* ---- content/school/_fig/sketch_mvbase.js ---- */
{
/* SKETCH.mvbase: the oral's figure ("Be ready to sketch") for lesson moisture-stability-and-clouds: temperature and
   dew point against height. The temperature drops about 5.4 °F per 1,000 feet and the dew point about 1 °F, so the
   spread closes 4.4 °F per 1,000 feet and the lines meet at the cloud base. */
SKETCH.mvbase = ui => rvSvg(176, 'Temperature and dew point against height. The temperature drops about 5.4 degrees Fahrenheit per 1,000 feet and the dew point about 1 degree, so they close 4.4 degrees per 1,000 feet. Where the two lines meet is the cloud base.',
  '<path class="k-none s-ink" stroke-width="2" d="M20 150H300M20 150V12"/>'
  + '<path class="k-none s-acc" stroke-width="1.4" stroke-dasharray="5 4" d="M20 52H300"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linecap="round" d="M250 150L150 52"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 5" d="M170 150L150 52"/>'
  + rvCloud(150, 36, .5)
  + rvT(28, 26, 'Height', { c: 'k-muted', b: 1 })
  + rvT(28, 46, 'Cloud base', { c: 'k-acc', b: 1 })
  + rvT(300, 90, 'Temperature', { b: 1, a: 'end' })
  + rvT(300, 106, '5.4 °F per 1,000 ft', { s: 12.5, a: 'end' })
  + rvT(146, 112, 'Dew point', { b: 1, a: 'end' })
  + rvT(146, 128, '1 °F per 1,000 ft', { s: 12.5, a: 'end' })
  + rvT(300, 168, 'Warmer to the right', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_mvbase2.js ---- */
{
/* SKETCH.mvbase2: SKETCH.mvbase with the temperature label in three short rows, set back from the temperature line so
   the line no longer crosses "5.4 °F" (the review of moisture-stability-and-clouds, R3). Temperature and dew point
   against height: the temperature drops about 5.4 °F per 1,000 feet and the dew point about 1 °F, so the spread
   closes 4.4 °F per 1,000 feet and the lines meet at the cloud base. */
SKETCH.mvbase2 = ui => rvSvg(176, 'Temperature and dew point against height. The temperature drops about 5.4 degrees Fahrenheit per 1,000 feet and the dew point about 1 degree, so they close 4.4 degrees per 1,000 feet. Where the two lines meet is the cloud base.',
  '<path class="k-none s-ink" stroke-width="2" d="M20 150H300M20 150V12"/>'
  + '<path class="k-none s-acc" stroke-width="1.4" stroke-dasharray="5 4" d="M20 52H300"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linecap="round" d="M250 150L150 52"/>'
  + '<path class="k-none s-ink" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 5" d="M170 150L150 52"/>'
  + rvCloud(150, 36, .5)
  + rvT(28, 26, 'Height', { c: 'k-muted', b: 1 })
  + rvT(28, 46, 'Cloud base', { c: 'k-acc', b: 1 })
  + rvT(300, 78, 'Temperature', { b: 1, a: 'end' })
  + rvT(300, 94, '5.4 °F', { s: 12.5, a: 'end' })
  + rvT(300, 109, 'per 1,000 ft', { s: 12.5, a: 'end' })
  + rvT(146, 112, 'Dew point', { b: 1, a: 'end' })
  + rvT(146, 128, '1 °F per 1,000 ft', { s: 12.5, a: 'end' })
  + rvT(300, 168, 'Warmer to the right', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_nglights.js ---- */
{
/* SKETCH.nglights: the oral's figure ("Be ready to sketch") for lesson night-operations: what another airplane's
   position lights tell you (AFH 11-6). Red on the left and green on the right, it flies the same way as you. Green on
   the left and red on the right, it could be on a collision course. */
SKETCH.nglights = ui => rvSvg(150, 'Two pictures of another airplane at night, as you see it ahead. Red on the left and green on the right: it flies the same way as you. Green on the left and red on the right: it could be on a collision course.',
    [[86, 'red', 'green', 'Same way as you', 'k-green'], [234, 'green', 'red', 'Collision course?', 'k-amber']].map(([x, l, r, lab, c]) =>
      `<rect class="k-card s-line" x="${x - 66}" y="10" width="132" height="96" rx="10" stroke-width="1.4"/>`
      + `<circle class="k-${l} s-${l}" cx="${x - 30}" cy="58" r="8"/><circle class="k-${r} s-${r}" cx="${x + 30}" cy="58" r="8"/>`
      + rvT(x - 30, 88, l, { s: 12.5, a: 'middle', c: 'k-muted' }) + rvT(x + 30, 88, r, { s: 12.5, a: 'middle', c: 'k-muted' })
      + rvT(x, 126, lab, { s: 12.5, a: 'middle', b: 1, c })).join('')
    + rvT(160, 144, 'What you see ahead of you', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_ntplan.js ---- */
{
/* SKETCH.ntplan: the oral's figure ("Be ready to sketch") for lesson normal-takeoff-and-climb: the runway with the
   point where the airplane should be airborne (still on the ground there, you stop), and the climb-out where the
   engine quits: the glide goes ahead or slightly to the side, never a low turn back. */
SKETCH.ntplan = ui => rvSvg(150, 'The runway with a flag at the point where the airplane should be airborne. Still on the ground there, you reject the takeoff. On the climb-out the engine quits: you lower the nose and glide to a landing ahead or slightly to the side, not back to the runway.',
    '<path class="k-ground" d="M10 112H170V124H10Z"/>'
    + '<path class="k-none s-line" stroke-width="2" d="M4 124H316"/>'
    + '<path class="k-none s-acc" stroke-width="2.2" d="M110 124V88"/><path class="k-acc" d="M110 88L130 94L110 100Z"/>'
    + rvT(110, 80, 'Airborne by here', { s: 12.5, b: 1, a: 'middle', c: 'k-acc' })
    + '<path class="k-none s-ink" stroke-width="2" stroke-dasharray="5 4" d="M150 112C180 104 200 80 226 54"/>'
    + '<circle class="k-amber" cx="226" cy="54" r="5"/>'
    + rvT(230, 40, 'Engine quits', { s: 12.5, b: 1, a: 'middle', c: 'k-amber' })
    + '<path class="k-none s-green" stroke-width="2.4" d="M230 58L300 120"/>'
    + rvT(262, 142, 'Glide ahead', { s: 12.5, b: 1, a: 'middle', c: 'k-green' })
    + rvT(60, 142, 'Not flying? Stop', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_pchours.js ---- */
{
/* SKETCH.pchours: the oral's figure ("Be ready to sketch") for lesson pilot-certificates-and-the-path: the part 61
   private pilot minimum of 40 hours as one bar, at least 20 with an instructor and at least 10 solo. */
SKETCH.pchours = ui => rvSvg(150, 'One bar for the 40 hour part 61 minimum. At least 20 hours are flight training with an instructor and at least 10 hours are solo. The last 10 hours may be either.',
    '<rect class="k-greenlo s-green" x="8" y="40" width="152" height="40" rx="4" stroke-width="1.4"/>' + rvT(84, 65, '20 h instructor', { b: 1, a: 'middle' })
    + '<rect class="k-sblo s-sblue" x="160" y="40" width="76" height="40" rx="4" stroke-width="1.4"/>' + rvT(198, 65, '10 h solo', { b: 1, a: 'middle' })
    + '<rect class="k-card s-line" x="236" y="40" width="76" height="40" rx="4" stroke-width="1.2"/>' + rvT(274, 65, 'either', { c: 'k-muted', a: 'middle' })
    + rvDimH(8, 312, 100) + rvT(160, 122, '40 hours at least, under part 61', { b: 1, a: 'middle' })
    + rvT(160, 24, 'Private pilot, airplane single-engine', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_pddocs.js ---- */
{
/* SKETCH.pddocs: the oral's figure ("Be ready to sketch") for lesson poh-and-aircraft-documents: the airspeed
   indicator's markings as one tape, the white arc for the flaps, the green arc, the yellow arc and the red line. */
SKETCH.pddocs = ui => rvSvg(150, 'One airspeed tape, slow on the left. The white arc runs from VS0 to VFE, the flap range. The green arc runs from VS1 to VNO, the normal range. The yellow arc runs from VNO to VNE, smooth air only. The red line is VNE, never exceed.',
    '<rect class="k-card s-ink" x="20" y="40" width="110" height="20" rx="3" stroke-width="1.4"/>'
    + '<rect class="k-greenlo s-green" x="50" y="66" width="160" height="20" rx="3" stroke-width="1.4"/>'
    + '<rect class="k-amberlo s-amber" x="210" y="66" width="70" height="20" rx="3" stroke-width="1.4"/>'
    + '<path class="k-none s-red" stroke-width="4" d="M280 32V94"/>'
    + rvT(75, 54.5, 'Flaps', { s: 12.5, b: 1, a: 'middle' }) + rvT(130, 80.5, 'Normal', { s: 12.5, b: 1, a: 'middle' }) + rvT(245, 80.5, 'Caution', { s: 12.5, b: 1, a: 'middle' })
    + rvT(20, 32, 'VS0', { m: 1, s: 12.5 }) + rvT(130, 32, 'VFE', { m: 1, s: 12.5, a: 'end' })
    + rvT(50, 106, 'VS1', { m: 1, s: 12.5 }) + rvT(210, 106, 'VNO', { m: 1, s: 12.5, a: 'middle' }) + rvT(280, 24, 'VNE', { m: 1, s: 12.5, b: 1, a: 'middle', c: 'k-red' })
    + rvT(160, 136, 'Red line: never exceed', { b: 1, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_pfwalk.js ---- */
{
/* SKETCH.pfwalk: the oral's figure ("Be ready to sketch") for lesson preflight-inspection: the airplane from above
   with the walkaround's loop, starting at the cabin door and going counterclockwise, and the records checked first. */
SKETCH.pfwalk = ui => rvSvg(150, 'The airplane from above. The records come first. Then the walkaround starts at the cabin door and goes counterclockwise around the airplane until it is all inspected.',
    '<rect class="k-card s-line" x="8" y="35" width="70" height="70" rx="8" stroke-width="1.4"/>'
    + rvT(43, 65, 'Records', { s: 12.5, b: 1, a: 'middle' }) + rvT(43, 83, 'first', { s: 12.5, a: 'middle', c: 'k-muted' })
    + '<path class="k-none s-acc" stroke-width="1.6" d="M82 70H104"/>'
    + '<ellipse class="k-none s-green" cx="204" cy="68" rx="96" ry="56" stroke-width="2" stroke-dasharray="6 5"/>'
    + sprite('c172s-top', 204, 68, 86, 0)
    + '<path class="k-green" d="M108 62l-6 12l12 0z"/>'
    + rvT(204, 143, 'Counterclockwise from the door', { s: 12.5, a: 'middle', c: 'k-green' }));
}
/* ---- content/school/_fig/sketch_ppshare.js ---- */
{
/* SKETCH.ppshare: the oral's figure ("Be ready to sketch") for lesson private-pilot-privileges-and-limitations: one bar
   of a flight's fuel, oil, airport fees and rental, split among the pilot and three passengers, the pilot's part at
   least one equal share. */
SKETCH.ppshare = ui => rvSvg(150, 'One bar for a flight’s fuel, oil, airport fees and rental, split four ways. The private pilot pays at least one equal share, and the three passengers may share the rest.',
    '<rect class="k-greenlo s-green" x="8" y="40" width="76" height="40" rx="4" stroke-width="1.4"/>' + rvT(46, 65, 'Pilot', { b: 1, a: 'middle' })
    + [84, 160, 236].map(x => `<rect class="k-card s-line" x="${x}" y="40" width="76" height="40" rx="4" stroke-width="1.2"/>` + rvT(x + 38, 65, 'Passenger', { s: 12, a: 'middle' })).join('')
    + rvDimH(8, 84, 100, 's-green') + rvT(46, 122, 'At least 1/4', { b: 1, c: 'k-green', a: 'middle' })
    + rvT(236, 122, 'The rest is shared', { c: 'k-muted', a: 'middle' })
    + rvT(160, 24, 'Fuel, oil, airport fees, rental', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_psalt.js ---- */
{
/* SKETCH.psalt: the oral's figure ("Be ready to sketch") for lesson altimeter-vsi-and-pitot-static-failures: the
   pitot-static system simplified from PHAK Figure 8-1. The pitot tube feeds only the airspeed indicator, the static
   port feeds all three instruments, and the alternate static source in the flight deck joins the static line. */
SKETCH.psalt = ui => rvSvg(176, 'The pitot-static system. The pitot tube feeds only the airspeed indicator. The static port feeds the airspeed indicator, the altimeter and the VSI. The alternate static source in the flight deck joins the static line if the port is blocked.',
  rvT(30, 22, 'Pitot tube', { c: 'k-green', b: 1, s: 12.5 })
  + '<rect class="k-card s-ink" x="30" y="34" width="36" height="12" rx="4" stroke-width="1.6"/>'
  + '<path class="k-none s-green" stroke-width="3.5" d="M66 40H110"/>'
  + [[130, 'ASI'], [200, 'ALT'], [270, 'VSI']].map(([x, t]) => `<circle class="k-card s-ink" cx="${x}" cy="40" r="20" stroke-width="1.8"/>` + rvT(x, 45, t, { b: 1, s: 12.5, a: 'middle' })).join('')
  + '<circle class="k-card s-sblue" cx="24" cy="100" r="6" stroke-width="2"/>'
  + '<path class="k-none s-sblue" stroke-width="3.5" d="M30 100H290M130 100V60M200 100V60M270 100V60"/>'
  + '<rect class="k-greenlo s-green" x="290" y="92" width="18" height="16" rx="3" stroke-width="1.6"/>'
  + rvT(8, 128, 'Static port', { c: 'k-sblue', b: 1, s: 12.5 })
  + rvT(312, 128, 'Alternate static', { c: 'k-green', b: 1, s: 12.5, a: 'end' })
  + rvT(160, 164, 'Static only: the altimeter and the VSI', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_rhclock.js ---- */
{
/* SKETCH.rhclock: the oral's figure ("Be ready to sketch") for lesson regulations-handbooks-and-safety-reporting: the
   NTSB report clock on one line of days. An immediate notice at day 0, the written report within 10 days of an
   accident, after 7 days for an overdue aircraft still missing, and a report on a listed incident only if the NTSB
   asks. */
SKETCH.rhclock = ui => rvSvg(170, 'A line of days after an accident. At day 0, an immediate notice to the nearest NTSB office. After 7 days, a written report if an overdue aircraft is still missing. By day 10, the written report after an accident. A listed incident needs a written report only if the NTSB asks.',
    '<path class="k-none s-line" stroke-width="2" d="M24 60H290"/>'
    + [[24, "Day 0"], [184, "Day 7"], [290, "Day 10"]].map(([x, t]) => `<path class="k-none s-muted" stroke-width="1.6" d="M${x} 52V68"/>` + rvT(x, 42, t, { b: 1, m: 1, s: 12.5, a: 'middle' })).join('')
    + '<circle class="k-amber" cx="24" cy="60" r="5"/>' + rvT(16, 88, 'Notify the NTSB now', { c: 'k-amber', b: 1, s: 12.5 })
    + rvT(184, 108, 'Still missing: report', { c: 'k-acc', s: 12.5, a: 'middle' })
    + rvT(300, 128, 'Accident report due', { c: 'k-acc', s: 12.5, a: 'end' })
    + rvT(160, 158, 'A listed incident: a report only if asked', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_rkpave.js ---- */
{
/* SKETCH.rkpave: the oral's figure ("Be ready to sketch") for lesson how-pilots-manage-risk: the four PAVE buckets,
   each with one hazard of a sample evening trip dropped into it. */
SKETCH.rkpave = ui => rvSvg(170, 'Four PAVE buckets, each with one hazard of a sample trip. Pilot: tired after a full workday. Aircraft: fuel planned to the maximum range. Environment: a low ceiling at an unfamiliar airport. External pressures: friends waiting at the destination.',
    [['P', 'Pilot', 'Tired after work'], ['A', 'Aircraft', 'Fuel to max range'], ['V', 'Environment', 'Low ceiling, new airport'], ['E', 'External', 'Friends waiting']].map(([l, h, t], i) => {
      const x = 4 + (i % 2) * 158, y = 4 + Math.floor(i / 2) * 82;
      return `<rect class="k-card s-acc" x="${x}" y="${y}" width="154" height="76" rx="10" stroke-width="1.6"/>`
        + rvT(x + 12, y + 34, l, { c: 'k-acc', s: 26, b: 1 }) + rvT(x + 44, y + 28, h, { b: 1 })
        + rvT(x + 12, y + 60, t, { c: 'k-amber', s: 12.5 });
    }).join(''));
}
/* ---- content/school/_fig/sketch_rtlahso.js ---- */
{
/* SKETCH.rtlahso: the oral's figure ("Be ready to sketch") for lesson radio-towered-airports-and-lahso. Top view of a
   landing runway and a crossing runway: the available landing distance runs from the threshold to the hold short line. */
SKETCH.rtlahso = ui => rvSvg(170, 'Top view of a landing runway with a crossing runway ahead. A yellow hold short line sits before the intersection. A dimension shows the available landing distance from the threshold to the hold short line, and your landing distance must fit inside it.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + '<rect class="k-slate" x="12" y="78" width="296" height="32" rx="3"/>'
    + '<rect class="k-slate" x="228" y="8" width="32" height="154" rx="3"/>'
    + '<path class="k-none s-amber" stroke-width="3.2" d="M214 78V110"/>'
    + '<path class="k-none s-amber" stroke-width="2" stroke-dasharray="3 3" d="M209 78V110"/>'
    + rvDimH(18, 214, 60, 's-green') + rvT(116, 52, 'Available landing distance', { c: 'k-green', b: 1, a: 'middle' })
    + rvT(116, 134, 'Your landing distance must fit', { s: 12.5, a: 'middle' })
    + rvT(212, 152, 'Hold short', { c: 'k-amber', b: 1, a: 'end' })
    + rvT(22, 99, '6R', { c: 'k-on', b: 1 }));
}
/* ---- content/school/_fig/sketch_sastation.js ---- */
{
/* SKETCH.sastation: the oral's figure ("Be ready to sketch") for lesson surface-analysis-gfa-and-convective-outlook: the
   PHAK station model, overcast, 34 and 32 °F, a northwest wind at 20 knots, pressure 147 (1014.7 millibars), up 2.8. */
SKETCH.sastation = ui => rvSvg(150, 'A station model. The filled circle means overcast. 34 is the temperature and 32 the dew point, in degrees Fahrenheit. The wind stem points northwest with two full barbs, 20 knots. 147 is the sea level pressure, 1014.7 millibars, and 28 below it is a rise of 2.8 millibars in 3 hours.',
  '<path class="k-none s-green" stroke-width="2.2" stroke-linecap="round" d="M150.1 64.1L116.2 30.2M116.2 30.2L131.5 10.8M124.7 38.7L140 19.3"/>'
  + '<circle class="k-ink s-ink" cx="160" cy="74" r="14" stroke-width="1.6"/>'
  + rvT(138, 68, '34', { s: 15, b: 1, a: 'end', c: 'k-amber' }) + rvT(138, 98, '32', { s: 15, b: 1, a: 'end', c: 'k-cyan' })
  + rvT(182, 68, '147', { s: 15, b: 1, m: 1, c: 'k-blue' }) + rvT(182, 98, '28', { s: 15, b: 1, m: 1, c: 'k-violet' })
  + rvT(70, 68, 'Temp °F', { s: 12, a: 'end', c: 'k-muted' }) + rvT(70, 98, 'Dew point', { s: 12, a: 'end', c: 'k-muted' })
  + rvT(222, 68, '1014.7 mb', { s: 12, c: 'k-muted' }) + rvT(222, 98, 'Up 2.8 mb', { s: 12, c: 'k-muted' })
  + rvT(160, 136, 'NW at 20 knots, overcast', { s: 12.5, b: 1, a: 'middle', c: 'k-green' }));
}
/* ---- content/school/_fig/sketch_scobst.js ---- */
{
/* SKETCH.scobst: the oral's figure ("Be ready to sketch") for lesson reading-the-sectional-chart: an obstruction's chart
   label. The upper number is the top of the tower in feet MSL, the number in parentheses its height above the ground,
   and the difference is the ground elevation at its base. */
SKETCH.scobst = ui => rvSvg(180, 'A tower on rising ground. Its chart label reads 1549 over 1049 in parentheses. The top of the tower is 1,549 ft MSL. The tower itself is 1,049 ft tall above the ground. So the ground at its base is 500 ft MSL.',
    '<rect class="k-land" x="0" y="124" width="320" height="34"/><path class="k-none s-ink" stroke-width="2" d="M0 124H320"/>'
    + '<path class="k-none s-muted" stroke-width="1.4" stroke-dasharray="6 5" d="M0 158H320"/>'
    + '<path class="k-none s-ink" stroke-width="3" d="M90 124V26"/><circle class="k-red" cx="90" cy="26" r="3.5"/>'
    + rvDimV(130, 26, 124) + rvDimV(250, 26, 158)
    + rvT(138, 80, '1,049 AGL', { b: 1 }) + rvT(244, 100, '1,549 MSL', { b: 1, a: 'end' })
    + rvT(16, 46, '1549', { m: 1, b: 1 }) + rvT(16, 64, '(1049)', { m: 1, c: 'k-muted' })
    + rvT(316, 146, 'Ground 500 MSL', { s: 12.5, a: 'end' }) + rvT(316, 174, 'Sea level', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_scobst2.js ---- */
{
/* SKETCH.scobst2: scobst with the ground label moved clear of the MSL dimension line. The oral's figure ("Be ready to sketch") for lesson reading-the-sectional-chart: an obstruction's chart
   label. The upper number is the top of the tower in feet MSL, the number in parentheses its height above the ground,
   and the difference is the ground elevation at its base. */
SKETCH.scobst2 = ui => rvSvg(180, 'A tower on rising ground. Its chart label reads 1549 over 1049 in parentheses. The top of the tower is 1,549 ft MSL. The tower itself is 1,049 ft tall above the ground. So the ground at its base is 500 ft MSL.',
    '<rect class="k-land" x="0" y="124" width="320" height="34"/><path class="k-none s-ink" stroke-width="2" d="M0 124H320"/>'
    + '<path class="k-none s-muted" stroke-width="1.4" stroke-dasharray="6 5" d="M0 158H320"/>'
    + '<path class="k-none s-ink" stroke-width="3" d="M90 124V26"/><circle class="k-red" cx="90" cy="26" r="3.5"/>'
    + rvDimV(130, 26, 124) + rvDimV(250, 26, 158)
    + rvT(138, 80, '1,049 AGL', { b: 1 }) + rvT(244, 100, '1,549 MSL', { b: 1, a: 'end' })
    + rvT(16, 46, '1549', { m: 1, b: 1 }) + rvT(16, 64, '(1049)', { m: 1, c: 'k-muted' })
    + rvT(140, 146, 'Ground 500 MSL', { s: 12.5 }) + rvT(316, 174, 'Sea level', { c: 'k-muted', s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_sftrim.js ---- */
{
/* SKETCH.sftrim: the oral's figure ("Be ready to sketch") for lesson stability-flight-controls-and-trim: the tail from
   the side, flying to the right, set for nose-up trim. The trim tab is down, the air under the tail pushes it up, and
   the elevator trailing edge rises, so the tail goes down and the nose comes up. */
SKETCH.sftrim = ui => rvSvg(170, 'A side view of the tail set for nose-up trim. The stabilizer is ahead, the elevator is hinged behind it with its trailing edge up, and the trim tab on the elevator trailing edge is down. Air flowing under the tail pushes on the tab, which holds the elevator up.',
    '<path class="k-card s-ink" stroke-width="1.8" d="M170 74L280 71Q306 72 306 80Q306 88 280 89L170 86Z"/>'
    + '<path class="k-card s-ink" stroke-width="1.8" d="M170 74L90 62L90 68L170 86Z"/>'
    + '<path class="k-card s-amber" stroke-width="1.8" d="M90 62L62 74L62 78L90 68Z"/>'
    + '<path class="k-none s-acc" stroke-width="2" d="M300 124H196M206 118L196 124L206 130"/>'
    + '<path class="k-none s-amber" stroke-width="2.4" d="M74 112V88M68 96L74 86L80 96"/>'
    + rvT(238, 60, 'Stabilizer', { a: 'middle' }) + rvT(124, 50, 'Elevator up', { b: 1, a: 'middle' })
    + rvT(40, 104, 'Tab down', { c: 'k-amber', b: 1, a: 'middle' }) + rvT(300, 144, 'Air under the tail', { c: 'k-muted', s: 12.5, a: 'end' })
    + rvT(160, 164, 'Nose-up trim: tab down, elevator up', { c: 'k-muted', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_sggear.js ---- */
{
/* SKETCH.sggear: the oral's figure ("Be ready to sketch") for lesson elts-survival-gear-parachutes-and-autoland: a
   timeline from a forced landing to rescue. A 406 MHz alert brings a response in minutes; an injured survivor's odds
   fall as much as 80 percent in the first 24 hours; with no flight plan, 36 hours normally pass before an alert; the
   gear has to last 48 to 72 hours. */
SKETCH.sggear = ui => rvSvg(150, 'A timeline from a forced landing to rescue. A 406 MHz ELT alert brings a response in minutes. An injured survivor\'s life expectancy can fall as much as 80 percent in the first 24 hours. With no flight plan, 36 hours normally pass before anyone raises the alert. The survival gear has to last 48 to 72 hours.',
    rvT(10, 18, 'Forced landing to rescue', { s: 12.5, b: 1, c: 'k-amber' })
    + rvDimH(208, 304, 44, 's-green')
    + rvT(250, 36, 'Gear for 48 to 72 h', { s: 12, a: 'middle', c: 'k-green' })
    + '<path class="k-none s-ink" stroke-width="2" d="M16 78H304"/>'
    + [[16, '0'], [112, '24 h'], [160, '36 h'], [208, '48 h'], [304, '72 h']].map(([x, t]) => `<path class="k-none s-ink" stroke-width="2" d="M${x} 72V84"/>` + rvT(x, 66, t, { s: 12, a: 'middle', m: 1 })).join('')
    + rvT(16, 100, '406 ELT: help in minutes', { s: 12, c: 'k-green' })
    + rvT(112, 118, 'Injured odds fall 80%', { s: 12, a: 'middle' })
    + rvT(176, 136, 'No flight plan: alert at 36 h', { s: 12, a: 'middle', c: 'k-amber' }));
}
/* ---- content/school/_fig/sketch_ssspin.js ---- */
{
/* SKETCH.ssspin: the oral's figure ("Be ready to sketch") for lesson stalls-and-spins-explained: a spin needs a stalled
   wing and yaw together, then runs through its phases down a corkscrew path, entry, incipient, developed, recovery. */
SKETCH.ssspin = ui => {
  let d = '';
  for (let t = 0; t <= 1.0001; t += .02) {
    const y = 90 + t * 64, amp = 6 + 14 * Math.min(1, t * 2), x = 40 + amp * Math.sin(t * Math.PI * 6);
    d += (t ? 'L' : 'M') + f1(x) + ' ' + f1(y);
  }
  return rvSvg(176, 'A spin needs a stalled wing and yaw together. Its corkscrew path runs through the entry, incipient and developed phases, then the recovery.',
    '<rect class="k-amberlo s-amber" x="6" y="8" width="104" height="44" rx="10" stroke-width="1.4"/>'
    + '<rect class="k-card s-line" x="138" y="8" width="72" height="44" rx="10" stroke-width="1.4"/>'
    + '<rect class="k-card s-amber" x="238" y="8" width="76" height="44" rx="10" stroke-width="1.8"/>'
    + rvT(58, 35, 'Stalled wing', { c: 'k-amber', b: 1, a: 'middle' })
    + rvT(124, 36, '+', { b: 1, s: 18, a: 'middle' })
    + rvT(174, 35, 'Yaw', { b: 1, a: 'middle' })
    + rvT(224, 36, '=', { b: 1, s: 18, a: 'middle' })
    + rvT(276, 35, 'Spin', { c: 'k-amber', b: 1, a: 'middle' })
    + `<path class="k-none s-amber" stroke-width="2.2" fill="none" d="${d}"/>`
    + [['Entry', 'stall and yaw together', 86], ['Incipient', 'two to four turns', 110], ['Developed', 'steady, nearly vertical', 134], ['Recovery', 'rotation stops', 158]]
      .map(([h, s, y]) => rvT(84, y, h, { b: 1, s: 12.5 }) + rvT(162, y, s, { c: 'k-muted', s: 12 })).join(''));
};
}
/* ---- content/school/_fig/sketch_tffb.js ---- */
{
/* SKETCH.tffb: the oral's figure ("Be ready to sketch") for lesson taf-and-winds-aloft: one winds aloft group, 2321-04,
   split into its direction, speed and temperature. */
SKETCH.tffb = ui => rvSvg(150, 'The winds aloft group 2321-04 split in three. 23 is the direction, 230 degrees true. 21 is the speed, 21 knots. Minus 04 is the temperature, minus 4 degrees Celsius.',
    '<rect class="k-cyanlo s-cyan" x="40" y="20" width="64" height="40" rx="8" stroke-width="1.6"/>'
    + '<rect class="k-bluelo s-blue" x="128" y="20" width="64" height="40" rx="8" stroke-width="1.6"/>'
    + '<rect class="k-amberlo s-amber" x="216" y="20" width="72" height="40" rx="8" stroke-width="1.6"/>'
    + rvT(72, 47, '23', { s: 20, b: 1, m: 1, a: 'middle' }) + rvT(160, 47, '21', { s: 20, b: 1, m: 1, a: 'middle' })
    + rvT(252, 47, '-04', { s: 20, b: 1, m: 1, a: 'middle' })
    + '<path class="k-none s-line" stroke-width="1.6" d="M72 64V84M160 64V84M252 64V84"/>'
    + rvT(72, 104, '230° true', { s: 12.5, b: 1, a: 'middle', c: 'k-cyan' }) + rvT(160, 104, '21 knots', { s: 12.5, b: 1, a: 'middle', c: 'k-blue' })
    + rvT(252, 104, '-4 °C', { s: 12.5, b: 1, a: 'middle', c: 'k-amber' })
    + rvT(72, 124, 'Direction', { s: 12, a: 'middle', c: 'k-muted' }) + rvT(160, 124, 'Speed', { s: 12, a: 'middle', c: 'k-muted' })
    + rvT(252, 124, 'Temperature', { s: 12, a: 'middle', c: 'k-muted' }));
}
/* ---- content/school/_fig/sketch_tlforces.js ---- */
{
/* SKETCH.tlforces: the oral's figure ("Be ready to sketch") for lesson turns-load-factor-and-maneuvering-speed: an
   airplane seen from the front in a 30 degree level turn, total lift tilted with the wings, its vertical part equal to
   the weight and its horizontal part toward the center of the turn. */
SKETCH.tlforces = ui => {
  const cx = 110, cy = 100, bank = 30 * Math.PI / 180, n = 70, span = 120, r = 9;
  const lx = f1(cx - n * Math.sin(bank)), ly = f1(cy - n * Math.cos(bank));
  const arr = (x1, y1, x2, y2, cls, w, dash) => {
    const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 9 * Math.cos(a), hy = y2 - 9 * Math.sin(a), px = -Math.sin(a) * 5, py = Math.cos(a) * 5;
    return `<path class="k-none s-${cls}" stroke-width="${w}"${dash ? ' stroke-dasharray="5 4"' : ''} d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}"/>`
      + `<path class="k-${cls}" d="M${f1(x2)} ${f1(y2)}L${f1(hx + px)} ${f1(hy + py)}L${f1(hx - px)} ${f1(hy - py)}Z"/>`;
  };
  return rvSvg(176, 'An airplane seen from the front in a 30 degree level turn to the left. Total lift tilts with the wings. Its vertical part equals the weight and holds altitude, and its horizontal part pulls the airplane toward the center of the turn.',
    `<g transform="rotate(-30 ${cx} ${cy})">`
    + `<path class="k-none s-ink" stroke-width="2.2" stroke-linecap="round" d="M${cx - 20} ${cy - 2.4 * r}H${cx + 20}M${cx} ${cy - r}V${cy - 3.6 * r}"/>`
    + `<path class="k-none s-ink" stroke-width="4" stroke-linecap="round" d="M${cx - span / 2} ${cy - r / 2}H${cx + span / 2}"/>`
    + `<circle class="k-card s-ink" stroke-width="2" cx="${cx}" cy="${cy}" r="${r}"/></g>`
    + arr(cx, cy, lx, ly, 'green', 3)
    + arr(cx, cy, cx, ly, 'green', 1.8, 1)
    + arr(cx, ly, lx, ly, 'green', 1.8, 1)
    + arr(cx, cy + 6, cx, cy + 6 + n * Math.cos(bank), 'ink', 2.6)
    + rvT(84, 72, 'Lift', { c: 'k-green', b: 1, a: 'end' })
    + rvT(92, 26, 'Turns you', { c: 'k-green', s: 12, a: 'middle' })
    + rvT(118, 58, 'Holds altitude', { c: 'k-green', s: 12 })
    + rvT(118, 166, 'Weight', { b: 1 })
    + rvT(204, 110, 'More bank needs', { c: 'k-muted' })
    + rvT(204, 128, 'more total lift', { c: 'k-muted' }));
};
}
/* ---- content/school/_fig/sketch_tppattern.js ---- */
{
/* SKETCH.tppattern: the oral's figure ("Be ready to sketch") for lesson nontowered-airports-and-traffic-patterns. Top
   view of runway 9 with its left pattern north of it: the 45 entry at midfield, then downwind, base and final, and the
   departure and crosswind legs. */
SKETCH.tppattern = ui => rvSvg(170, 'Top view of runway 9 with a left traffic pattern north of it. A 45 degree entry meets the downwind leg at midfield. The legs are labelled departure, crosswind, downwind, base and final. The pattern is flown at 1,000 feet above the ground, with every turn to the left.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + '<rect class="k-slate" x="110" y="116" width="110" height="16" rx="2"/>'
    + '<path class="k-none s-green" stroke-width="2" stroke-dasharray="6 4" d="M220 124H262V44H70V124H106"/>'
    + head(160, 44, 180, 'k-green', 9) + head(70, 90, 90, 'k-green', 9) + head(108, 124, 0, 'k-green', 9) + head(262, 80, 270, 'k-green', 9)
    + '<path class="k-none s-sblue" stroke-width="2.2" d="M222 8L190 40"/>' + head(186, 44, 135, 'k-sblue', 9)
    + rvT(116, 129, '9', { c: 'k-on', b: 1 }) + rvT(214, 129, '27', { c: 'k-on', b: 1, a: 'end' })
    + rvT(130, 38, 'Downwind', { c: 'k-green', b: 1, a: 'middle' }) + rvT(232, 24, '45 entry', { c: 'k-sblue', b: 1 })
    + rvT(62, 88, 'Base', { c: 'k-green', b: 1, a: 'end' }) + rvT(88, 146, 'Final', { c: 'k-green', b: 1, a: 'middle' })
    + rvT(256, 92, 'Crosswind', { c: 'k-green', b: 1, a: 'end' }) + rvT(240, 146, 'Departure', { c: 'k-green', b: 1, a: 'middle' })
    + rvT(165, 162, '1,000 ft AGL, turns to the left', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_tsmicro.js ---- */
{
/* SKETCH.tsmicro: the oral's figure ("Be ready to sketch") for lesson thunderstorms-microbursts-and-wind-shear: a
   microburst on final from the side. The downdraft falls from the storm and spreads out along the ground. The airplane
   meets a headwind first and rises above the path, then the downdraft and a tailwind push it down short of the runway. */
SKETCH.tsmicro = ui => rvSvg(176, 'A microburst on final from the side. A downdraft falls from the storm and spreads out along the ground. The airplane first meets a headwind and rises above the glide path, then the downdraft and a tailwind push it down short of the runway.',
  '<path class="k-cloud s-line" stroke-width="1.4" d="M96 40C88 22 112 10 134 16C150 0 196 2 206 18C228 14 244 28 236 40Z"/>'
  + '<path class="k-none s-ink" stroke-width="2" d="M0 150H320"/><path class="k-none s-ink" stroke-width="5" d="M262 150H316"/>'
  + '<path class="k-none s-muted" stroke-width="1.4" stroke-dasharray="5 4" d="M8 70L268 150"/>'
  + '<path class="k-none s-red" stroke-width="4" d="M166 44V112"/><path class="k-red" d="M156 110L166 126L176 110Z"/>'
  + '<path class="k-none s-red" stroke-width="2.2" d="M156 130C140 144 110 144 80 144M176 130C192 144 222 144 252 144"/>'
  + '<path class="k-none s-ink" stroke-width="2.4" d="M8 70C50 72 96 72 124 76C150 82 186 120 214 150"/>'
  + rvT(16, 104, 'Headwind', { c: 'k-green', b: 1 })
  + rvT(184, 70, 'Downdraft', { c: 'k-red', b: 1 })
  + rvT(312, 134, 'Tailwind', { c: 'k-red', b: 1, a: 'end' })
  + rvT(16, 170, 'Path pushed below', { s: 12.5 })
  + rvT(312, 170, 'Short of the runway', { s: 12.5, a: 'end' }));
}
/* ---- content/school/_fig/sketch_txhot.js ---- */
{
/* SKETCH.txhot: the oral's figure ("Be ready to sketch") for lesson taxiing-hot-spots-and-runway-incursions. An airport
   diagram with the taxi route traced from the ramp to the departure runway, the hot spot circled where it crosses
   another runway, and the hold short point marked before it. */
SKETCH.txhot = ui => rvSvg(170, 'An airport diagram with two crossing runways. A traced line runs from the ramp along the taxiway to the end of the departure runway. Where the route crosses the other runway, a dashed red circle marks the hot spot, and a yellow line marks where you hold short.',
    '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
    + '<rect class="k-slate" x="14" y="56" width="292" height="22" rx="2"/>'
    + '<rect class="k-slate" x="200" y="8" width="22" height="154" rx="2"/>'
    + '<rect class="k-slate" x="14" y="110" width="292" height="10" rx="2"/>'
    + '<rect class="k-card s-line" x="14" y="132" width="70" height="30" rx="6" stroke-width="1.2"/>'
    + '<path class="k-none s-green" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M49 132V115H300V80"/>'
    + '<path class="k-none s-amber" stroke-width="3" d="M190 106V124"/>'
    + '<circle cx="211" cy="115" r="20" fill="none" stroke-width="2.2" stroke-dasharray="5 4" style="stroke:#EF4444"/>'
    + rvT(49, 152, 'Ramp', { b: 1, a: 'middle' })
    + rvT(236, 146, 'Hot spot', { c: 'k-red', b: 1 })
    + rvT(186, 100, 'Hold short', { c: 'k-amber', b: 1, a: 'end' })
    + rvT(14, 30, 'Trace the route before you move', { s: 12.5 }));
}
/* ---- content/school/_fig/sketch_vsasi.js ---- */
{
/* SKETCH.vsasi: the oral's figure ("Be ready to sketch") for lesson airspeed-indicator-and-v-speeds: an airspeed
   indicator with its colour code and no numbers (PHAK Figure 8-8): the white arc from VS0 to VFE inside, the green arc
   from VS1 to VNO and the yellow arc outside, the red line at VNE, and the limits that are not on the dial. */
SKETCH.vsasi = ui => {
  const cx = 92, cy = 92, rad = d => d * Math.PI / 180, ang = v => 20 + v * 1.55;
  const p = (r, d) => `${(cx + r * Math.sin(rad(d))).toFixed(1)} ${(cy - r * Math.cos(rad(d))).toFixed(1)}`;
  const arc = (r1, r2, v1, v2, c) => { const a1 = ang(v1), a2 = ang(v2), lg = a2 - a1 > 180 ? 1 : 0; return `<path class="${c}" stroke-width="1.4" d="M${p(r2, a1)} A${r2} ${r2} 0 ${lg} 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 ${lg} 0 ${p(r1, a1)} Z"/>`; };
  return rvSvg(200, 'An airspeed indicator with no numbers. The white arc runs from VS0 to VFE, the green arc from VS1 to VNO and the yellow arc from VNO to the red line at VNE. VA, VLO, VLE, VX and VY are not on the dial: they are on placards and in the AFM or POH.',
    `<circle class="k-card s-ink" cx="${cx}" cy="${cy}" r="74" stroke-width="2"/>`
    + arc(44, 51, 40, 85, 'k-card s-ink') + arc(53, 60, 48, 128, 'k-green s-green') + arc(53, 60, 128, 160, 'k-amber s-amber')
    + `<path class="k-none s-red" stroke-width="3.4" d="M${p(42, ang(160))} L${p(64, ang(160))}"/>`
    + [['k-card s-ink', 'White: flap range'], ['k-green s-green', 'Green: normal'], ['k-amber s-amber', 'Yellow: smooth air'], ['k-red s-red', 'Red line: VNE']]
      .map(([c, t], i) => `<rect class="${c}" x="180" y="${36 + i * 26}" width="16" height="11" rx="3" stroke-width="1.4"/>` + rvT(202, 46 + i * 26, t, { s: 12.5 })).join('')
    + rvT(160, 190, 'Not on the dial: VA, VLO, VLE, VX, VY', { c: 'k-muted', s: 12.5, a: 'middle' }));
};
}
/* ---- content/school/_fig/sketch_wbtypes.js ---- */
{
/* SKETCH.wbtypes: the oral's figure ("Be ready to sketch") for lesson weather-sources-and-briefings: a timeline to
   departure, with the outlook briefing six or more hours out and a standard or abbreviated briefing before you go. */
SKETCH.wbtypes = ui => rvSvg(150, 'A timeline from now to departure. Six or more hours out, you ask for an outlook briefing. Closer to departure, you get a standard or abbreviated briefing. An abbreviated briefing is an update, or one or two items.',
    '<rect class="k-amberlo" x="20" y="56" width="140" height="40"/>'
    + '<rect class="k-card s-acc" x="186" y="56" width="104" height="40" rx="6" stroke-width="1.6"/>'
    + '<path class="k-none s-ink" stroke-width="2" d="M20 100H300"/><circle class="k-ink" cx="290" cy="100" r="5"/>'
    + rvT(90, 48, 'Six or more hours out', { s: 12, a: 'middle', c: 'k-muted' })
    + rvT(90, 81, 'Outlook', { b: 1, a: 'middle', c: 'k-amber' })
    + rvT(238, 73, 'Standard or', { s: 12.5, b: 1, a: 'middle', c: 'k-acc' }) + rvT(238, 89, 'abbreviated', { s: 12.5, b: 1, a: 'middle', c: 'k-acc' })
    + rvT(20, 120, 'Now', { s: 12.5 }) + rvT(300, 120, 'Departure', { s: 12.5, a: 'end' })
    + rvT(160, 142, 'Abbreviated: an update, or one or two items', { s: 12, a: 'middle', c: 'k-muted' }));
}
/* ---- content/school/_fig/sketch_wnwave.js ---- */
{
/* SKETCH.wnwave: the oral's figure ("Be ready to sketch") for lesson wind-and-turbulence: a mountain wave. The wind
   rises smoothly up the ridge, pours down the lee side, then rises and sinks in waves downwind. A lenticular cloud
   marks a crest, and the rotor turns below it near ridge level. */
SKETCH.wnwave = ui => rvSvg(176, 'A mountain wave. Wind blows from the left up a ridge and down its lee side, then rises and sinks in waves downwind. A lens-shaped lenticular cloud sits on a wave crest. A rotor turns below it near ridge level, an area to avoid.',
  '<path class="k-land s-line" stroke-width="1.2" d="M0 176V150C36 150 62 86 90 78C118 86 144 150 180 152H320V176Z"/>'
  + '<path class="k-none s-sblue" stroke-width="2" d="M0 128C44 128 64 62 90 58C118 54 124 118 150 118C178 118 188 58 214 58C240 58 250 118 276 118C300 118 310 70 320 64"/>'
  + '<path class="k-cloud s-line" stroke-width="1.2" d="M182 40Q214 24 246 40Q214 52 182 40Z"/>'
  + '<circle class="k-none s-amber" cx="214" cy="112" r="13" stroke-width="2.2" stroke-dasharray="7 4"/>'
  + '<path class="k-none s-sblue" stroke-width="2.4" stroke-linecap="round" d="M6 104H40M32 98L40 104L32 110"/>'
  + rvT(6, 92, 'Wind', { c: 'k-sblue', b: 1 })
  + rvT(214, 18, 'Lenticular', { b: 1, a: 'middle' })
  + rvT(214, 146, 'Rotor: avoid', { c: 'k-amber', b: 1, a: 'middle' })
  + rvT(118, 170, 'Lee downdraft', { c: 'k-amber', s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/sketch_wtland.js ---- */
{
/* SKETCH.wtland: the oral's sketch for lesson wake-turbulence. Side view of a runway: a larger airplane's dashed
   approach path down to its touchdown point, and your green path above it, touching down beyond that point. */
SKETCH.wtland = ui => rvSvg(170, 'Side view of a runway. A larger airplane\'s dashed approach path comes down to its touchdown point. Your green path stays above that path and touches down beyond its touchdown point.',
  '<rect class="k-land" x="0" y="0" width="320" height="170" rx="10"/>'
  + '<path class="k-none s-ink" stroke-width="3" d="M16 140H304"/>'
  + rvLine('M16 40L130 140')
  + '<circle class="k-amber" cx="130" cy="140" r="4.5"/>'
  + rvT(130, 160, 'Its touchdown', { c: 'k-amber', s: 12.5, a: 'middle' })
  + '<path class="k-none s-green" stroke-width="2.2" stroke-dasharray="6 4" d="M60 30L226 136"/>'
  + '<circle class="k-green" cx="230" cy="140" r="4.5"/>'
  + rvT(236, 160, 'You land beyond', { c: 'k-green', b: 1, a: 'middle' })
  + sprite('c172s-side', 40, 26, 36, 16)
  + rvT(300, 30, 'Stay above its path', { c: 'k-green', b: 1, a: 'end' }));
}
/* ---- content/school/_fig/sketch_xpveil.js ---- */
{
/* SKETCH.xpveil: the oral's figure ("Be ready to sketch") for lesson transponders-ads-b-and-radar-services. Side view of
   Class B, the airspace above its ceiling to 10,000 ft MSL and the 30 NM Mode C veil: where you need Mode C and ADS-B Out. */
SKETCH.xpveil = ui => rvSvg(176, 'Side view of Class B airspace around its primary airport. A dashed line marks 10,000 feet MSL. The Mode C veil reaches 30 nautical miles from the primary airport, up to 10,000 feet MSL. Inside the veil and above the Class B ceiling up to 10,000 feet, you need Mode C and ADS-B Out.',
    '<rect class="k-land" x="0" y="0" width="320" height="176" rx="10"/>'
    + '<rect class="k-amber" x="16" y="34" width="216" height="118" opacity=".14"/>'
    + '<path class="k-none s-ink" stroke-width="1.4" stroke-dasharray="5 4" d="M0 34H320"/>'
    + '<path class="k-none s-amber" stroke-width="2" stroke-dasharray="5 4" d="M232 34V152"/>'
    + '<path class="k-sblue" opacity=".28" d="M16 152V70H172V104H110V128H64V152Z"/>'
    + '<path class="k-none s-sblue" stroke-width="2" d="M16 152V70H172V104H110V128H64V152Z"/>'
    + rvGround(152)
    + rvT(314, 26, '10,000 ft MSL', { b: 1, a: 'end' })
    + rvT(52, 96, 'Class B', { c: 'k-sblue', b: 1 })
    + rvDimH(16, 232, 166, 's-amber')
    + rvT(124, 146, 'Mode C veil, 30 NM', { c: 'k-amber', b: 1, a: 'middle', s: 12.5 })
    + rvT(94, 56, 'Above it, to 10,000', { s: 12.5, a: 'middle' }));
}
/* ---- content/school/_fig/ss_air.js ---- */
{
/* FIG.ss_air: stalls and spins (lesson stalls-and-spins-explained). Airplanes are schematics: seen from behind, a wing
   line, a fuselage circle and a fin, with the pilot's left on the left of the page. Colours: green lift and what still
   works, amber the stall, the danger and the value being judged, the rest ink. Modes: 'ask' (a trainer banked left in a
   slip, right rudder held, as the wing stalls: which way will it spin?), 'solved' (the same trainer spinning to the
   right, the way the rudder points, its left wing still low), 'aoa' (a wing section past the critical angle of attack,
   16 to 20 degrees: the air separates from the top and lift drops), 'design' (the wing from above: the root stalls
   first, stall strips on the inboard leading edge, the ailerons near the tips keep working, and from the side the
   center of lift behind the center of gravity drops the nose), 'cues' (an angle of attack scale: the impending stall's
   warnings before the critical angle, the full stall past it), 'phases' (the corkscrew path down: entry, incipient
   over two to four turns, developed, recovery, with about 1,000 feet lost in the first turn), 'recover' (the six
   general recovery steps, the POH procedure first). The trap passes the lesson's trap object, which has rows: with no
   mode it draws 'trap' (the ball against the turn indicator in a spin to the right). */
FIG.ss_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* The airplane from behind, centred on (cx, cy), banked `bank` degrees (positive: the left of the page low). `rud`
     deflects the rudder: 1 to the right of the page, -1 to the left, 0 none. */
  const plane = (cx, cy, span, bank, rud) => {
    const r = span * .075, top = cy - r * 3.6;
    let g = `<g transform="rotate(${-bank} ${f1(cx)} ${f1(cy)})">`
      + L(cx - span * .17, cy - r * 2.4, cx + span * .17, cy - r * 2.4, 's-ink', 2.4, ' stroke-linecap="round"')
      + L(cx, cy - r, cx, top, 's-ink', 2.6, ' stroke-linecap="round"')
      + L(cx - span / 2, cy - r * .5, cx + span / 2, cy - r * .5, 's-ink', 4, ' stroke-linecap="round"')
      + Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="2"');
    if (rud) g += L(cx, cy - r * 1.6, cx + rud * r * 1.1, top + r * .3, 's-amber', 3.2, ' stroke-linecap="round"');
    return g + '</g>';
  };
  /* An arc arrow about (cx, cy) from angle a1 to a2 (degrees, counterclockwise from the right, y up), head at a2. */
  const roll = (cx, cy, r, a1, a2, col, w) => {
    const p1 = [cx + r * Math.cos(rad(a1)), cy - r * Math.sin(rad(a1))], p2 = [cx + r * Math.cos(rad(a2)), cy - r * Math.sin(rad(a2))];
    const s = Math.sin(rad(a2)), c = Math.cos(rad(a2));
    const deg = (a2 > a1 ? Math.atan2(-c, -s) : Math.atan2(c, s)) * 180 / Math.PI;
    const big = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return P(`M${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 ${big} ${a2 > a1 ? 0 : 1} ${f1(p2[0])} ${f1(p2[1])}`, `k-none s-${col}`, ` fill="none" stroke-width="${w || 2.6}"`)
      + head(p2[0], p2[1], deg, `k-${col}`, 11);
  };
  const horizon = (y, x1, x2) => L(x1, y, x2, y, 's-muted', 1.4, ' stroke-dasharray="4 4"');
  /* An airfoil, nose at (0, 0), chord 200 to the right, drawn inside a transformed group. */
  const AIRFOIL = 'M0 0 C6 -16 44 -27 92 -26 C140 -24 182 -9 200 0 C160 3 70 9 26 8 C10 7 2 4 0 0 Z';

  if (mode === 'ask' || mode === 'solved') {
    const ask = mode === 'ask';
    b += horizon(128, 20, 340);
    b += plane(150, 128, 170, 22, 1);
    b += R(16, 14, 112, 50, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(72, 35, 'The wing', 'am z14') + T(72, 55, 'stalls', 'am z15 w8 k-amber');
    b += card(232, 14, 112, 50) + T(288, 35, 'Rudder held', 'am z14 k-muted') + T(288, 55, 'Right', 'am z15 w8');
    b += arrow(150, 54, 196, 54, 'amber', 2.4, 10);
    b += T(40, 176, 'Left wing low', 'z14 k-muted');
    if (ask) {
      b += R(196, 150, 148, 56, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(270, 174, 'Which way', 'am z15 w8') + T(270, 196, 'will it spin?', 'am z15 w8 k-amber');
      b += T(180, 236, 'Seen from behind, in a slip', 'am z14 w7');
      return { vb: [360, 248], body: b, alt: 'A trainer seen from behind, banked to the left with its left wing low, while the pilot holds right rudder, so it slips. The wing stalls. A box asks which way it will spin.' };
    }
    b += roll(150, 128, 92, 150, 30, 'amber', 3) + roll(150, 128, 92, -30, -150, 'amber', 3);
    b += R(196, 150, 148, 56, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(270, 174, 'It spins right', 'am z15 w8 k-amber') + T(270, 196, 'with the rudder', 'am z14');
    b += T(180, 248, 'Stalled plus yaw: the rudder sets the way', 'am z14 w7');
    return { vb: [360, 260], body: b, alt: 'The same trainer seen from behind, its left wing still low and right rudder held. Arrows show it rotating to the right. The spin follows the rudder, not the low wing.' };
  }

  if (mode === 'aoa') {
    const nx = 70, ny = 150, a = 20;
    for (let i = 0; i < 4; i++) b += arrow(6, 96 + i * 34, 46, 96 + i * 34, 'muted', 1.6, 8);
    b += T(8, 82, 'Relative wind', 'z14 k-muted');
    b += L(nx, ny, nx + 250, ny, 's-muted', 1.2, ' stroke-dasharray="4 4"');
    b += `<g transform="translate(${nx} ${ny}) rotate(${a})">`
      + L(0, 0, 200, 0, 's-muted', 1.2, ' stroke-dasharray="3 3"')
      + P(AIRFOIL, 'k-card s-ink', ' stroke-width="2.2"')
      + P('M-6 14 C60 22 140 22 230 26', 'k-none s-muted', ' fill="none" stroke-width="1.6"')
      + P('M-14 -6 C2 -34 40 -42 70 -38', 'k-none s-green', ' fill="none" stroke-width="2"')
      + [[96, -44, 11], [132, -46, 14], [172, -40, 15], [214, -26, 13]].map(([x, y, r]) =>
        P(`M${x - r} ${y} A${r} ${r * .8} 0 1 1 ${x} ${y + r * .8} A${r * .5} ${r * .4} 0 1 1 ${x + r * .3} ${y}`, 'k-none s-amber', ' fill="none" stroke-width="2"')).join('')
      + '</g>';
    b += P(`M${nx + 58} ${ny} A58 58 0 0 1 ${f1(nx + 58 * Math.cos(rad(a)))} ${f1(ny + 58 * Math.sin(rad(a)))}`, 'k-none s-amber', ' fill="none" stroke-width="2.4"');
    b += T(nx + 64, ny + 16, 'Past the', 'z14 w7 k-amber') + T(nx + 64, ny + 33, 'critical angle', 'z14 w7 k-amber');
    b += T(200, 30, 'The air separates', 'z15 w8 k-amber') + T(200, 50, 'from the top', 'z14 k-amber');
    b += arrow(150, 112, 150, 70, 'green', 3, 11) + T(140, 70, 'Less lift', 'ae z14 w7 k-green');
    b += card(196, 214, 152, 52) + T(272, 236, 'Critical angle', 'am z14 k-muted') + T(272, 256, 'About 16° to 20°', 'am z15 w8 mono');
    return { vb: [360, 276], body: b, alt: 'A wing section past its critical angle of attack, about 16 to 20 degrees. The air under the wing flows smoothly, but on top it separates and swirls, and the lift arrow is small.' };
  }

  if (mode === 'design') {
    /* From above: the wing, nose up the page. */
    b += T(10, 22, 'The wing from above', 'z14 w7 k-muted');
    b += R(170, 30, 20, 120, 'k-card s-ink', 8, ' stroke-width="1.8"');
    b += R(16, 66, 154, 36, 'k-card s-ink', 4, ' stroke-width="2"') + R(190, 66, 154, 36, 'k-card s-ink', 4, ' stroke-width="2"');
    b += R(120, 67, 50, 34, 'k-amberlo', 0) + R(190, 67, 50, 34, 'k-amberlo', 0);
    b += R(22, 94, 64, 8, 'k-green', 2) + R(274, 94, 64, 8, 'k-green', 2);
    b += L(132, 66, 160, 66, 's-ink', 5) + L(200, 66, 228, 66, 's-ink', 5);
    b += T(180, 124, 'Root stalls first', 'am z14 w8 k-amber halo');
    b += T(146, 56, 'Stall strips', 'ae z14 w7');
    b += T(16, 144, 'Ailerons still work', 'z14 w7 k-green');
    /* From the side: the center of lift behind the center of gravity. */
    const y = 206;
    b += T(10, 172, 'From the side', 'z14 w7 k-muted');
    b += P(`M40 ${y} C60 ${y - 14} 120 ${y - 16} 200 ${y - 10} L300 ${y - 6} L312 ${y - 30} L322 ${y - 30} L318 ${y - 2} C250 ${y + 8} 120 ${y + 14} 60 ${y + 10} C46 ${y + 8} 38 ${y + 4} 40 ${y} Z`, 'k-card s-ink', ' stroke-width="2"');
    b += Ci(140, y, 7, 'k-card s-ink', ' stroke-width="2"') + P(`M140 ${y - 7} A7 7 0 0 1 147 ${y} L140 ${y} Z M140 ${y + 7} A7 7 0 0 1 133 ${y} L140 ${y} Z`, 'k-ink');
    b += T(140, y + 30, 'CG', 'am z14 w8');
    b += arrow(170, y - 2, 170, y - 52, 'green', 3, 11) + T(178, y - 40, 'Center of lift', 'z14 w7 k-green');
    b += roll(110, y + 4, 62, 150, 196, 'amber', 2.6);
    b += T(20, y + 46, 'Nose drops', 'z14 w8 k-amber');
    return { vb: [360, 260], body: b, alt: 'Top, the wing from above. The root next to the fuselage stalls first, helped by stall strips on its inboard leading edge, while the ailerons near the tips keep working. Bottom, the airplane from the side: the center of lift sits behind the center of gravity, so the nose drops in a stall.' };
  }

  if (mode === 'cues') {
    const x0 = 20, x1 = 340, xw = 196, xc = 250, y = 70;
    b += T(180, 22, 'Angle of attack rising', 'am z14 w7 k-muted');
    b += arrow(x0, y, x1, y, 'muted', 2, 10);
    b += R(xw, y - 14, xc - xw, 28, 'k-amberlo', 0) + R(xc, y - 14, x1 - xc - 10, 28, 'k-amber', 0, ' opacity=".35"');
    b += L(xc, y - 26, xc, y + 26, 's-amber', 3);
    b += T(xc, y - 32, 'Critical angle', 'am z14 w8 k-amber');
    b += T(xw - 6, y + 42, 'Warning', 'ae z14 w7');
    b += card(10, 126, 166, 150) + T(22, 150, 'Impending stall', 'z15 w8');
    ['Buffet', 'Stall horn or light', 'Stick shaker', 'Controls feel different', 'Air noise changes'].forEach((t, i) => { b += Ci(26, 172 + i * 22, 3, 'k-ink') + T(36, 177 + i * 22, t, 'z14'); });
    b += card(184, 126, 166, 150, 'k-card s-amber') + T(196, 150, 'Full stall', 'z15 w8 k-amber');
    ['Past the critical angle', 'Nose drops by itself', 'You cannot hold it up', 'It may roll'].forEach((t, i) => { b += Ci(200, 172 + i * 22, 3, 'k-amber') + T(210, 177 + i * 22, t, 'z14'); });
    return { vb: [360, 286], body: b, alt: 'An angle of attack scale. Before the critical angle comes the warning band of an impending stall: buffet, a stall horn or light, a stick shaker, controls that feel different and a change in the air noise. Past the critical angle is the full stall: the nose drops by itself, you cannot hold it up, and the airplane may roll.' };
  }

  if (mode === 'phases') {
    const cx = 96, top = 40, bot = 236;
    let d = '';
    for (let t = 0; t <= 1.0001; t += .01) {
      const yy = top + t * (bot - top), amp = 14 + 30 * Math.min(1, t * 2.2), x = cx + amp * Math.sin(t * Math.PI * 9);
      d += (t ? 'L' : 'M') + f1(x) + ' ' + f1(yy);
    }
    b += P(d, 'k-none s-amber', ' fill="none" stroke-width="2.4"');
    b += arrow(cx, bot, cx + 6, bot + 24, 'ink', 2.4, 10) + P(`M${cx + 6} ${bot + 24} Q${cx + 14} ${bot + 40} ${cx + 60} ${bot + 40}`, 'k-none s-green', ' fill="none" stroke-width="2.6"') + head(cx + 62, bot + 40, 0, 'k-green', 11);
    b += plane(cx, top - 10, 60, 18, 1);
    const rows = [[top - 10, 'Entry', 'Stall plus yaw'], [top + 50, 'Incipient', 'Two to four turns'], [top + 140, 'Developed', 'Steady, nearly vertical'], [bot + 30, 'Recovery', 'Rotation stops']];
    rows.forEach(([yy, h, s], i) => {
      b += L(160, yy - 4, 186, yy - 4, 's-muted', 1.2, ' stroke-dasharray="3 3"');
      b += T(194, yy, h, `z15 w8${i === 3 ? ' k-green' : ''}`) + T(194, yy + 18, s, 'z14 k-muted');
    });
    b += card(194, 112, 156, 44) + T(204, 130, 'First turn', 'z14 k-muted') + T(204, 148, 'About 1,000 ft', 'z14 w8 mono');
    return { vb: [360, 290], body: b, alt: 'The corkscrew path of a spin, from top to bottom. Entry: the stall and the yaw come together. Incipient: two to four turns while the rotation builds. Developed: rotation, airspeed and descent are steady on a nearly vertical path. Recovery: the rotation stops and the airplane dives, then levels off. The first turn loses about 1,000 feet.' };
  }

  if (mode === 'recover') {
    b += R(10, 8, 340, 34, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(180, 30, 'The POH procedure comes first', 'am z15 w8');
    const steps = [['Power to idle', 'ink'], ['Ailerons neutral', 'ink'], ['Full opposite rudder', 'amber'], ['Elevator briskly forward', 'amber'], ['Rudder neutral when it stops', 'ink'], ['Ease back to level flight', 'green']];
    steps.forEach(([t, c], i) => {
      const yy = 70 + i * 36;
      b += Ci(30, yy - 5, 13, c === 'ink' ? 'k-card s-ink' : `k-card s-${c}`, ' stroke-width="2"') + T(30, yy, String(i + 1), `am z14 w8 mono${c === 'ink' ? '' : ' k-' + c}`);
      b += T(54, yy, t, `z15 w7${c === 'ink' ? '' : ' k-' + c}`);
      if (i < 5) b += L(30, yy + 9, 30, yy + 18, 's-muted', 1.4);
    });
    b += T(180, 290, 'Without one, the six general steps', 'am z14 k-muted');
    return { vb: [360, 300], body: b, alt: 'The POH procedure comes first. Without one, the six general steps: power to idle, ailerons neutral, full opposite rudder, elevator briskly forward, rudder neutral when the rotation stops, then ease back to level flight.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => P(`M${x + 30} ${y + 18} Q${x + 80} ${y + 44} ${x + 130} ${y + 18}`, 'k-none s-ink', ' fill="none" stroke-width="16" stroke-linecap="round" opacity=".18"')
        + P(`M${x + 30} ${y + 18} Q${x + 80} ${y + 44} ${x + 130} ${y + 18}`, 'k-none s-ink', ' fill="none" stroke-width="1.4"')
        + L(x + 72, y + 22, x + 72, y + 42, 's-muted', 1.2) + L(x + 88, y + 22, x + 88, y + 42, 's-muted', 1.2)
        + Ci(x + 44, y + 25, 7, 'k-amber') + arrow(x + 64, y + 62, x + 40, y + 62, 'amber', 2, 8),
      (x, y) => Ci(x + 80, y + 32, 30, 'k-card s-ink', ' stroke-width="1.6"') + plane(x + 80, y + 38, 50, -24, 0)
        + roll(x + 80, y + 32, 38, 120, 60, 'green', 2.2)
    ];
    let h = 0;
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 128 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-line' : 'k-card s-amber');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 46);
      lines[i].forEach((ln, k) => { b += T(x + 12, 140 + k * 18, ln, 'z14'); });
      h = Math.max(h, hh);
    });
    return { vb: [360, h + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/su_air.js ---- */
{
/* FIG.su_air: Special use and other airspace (lesson special-use-and-other-airspace). Modes: 'ask' (a chart-style top
   view: a VFR course from an airport crosses an active MOA, then an active restricted area), 'solved' (the course goes
   through the MOA with caution and bends around R-1234), 'sua' (the six kinds of special use airspace, regulatory ones
   tagged), 'moa' (a MOA, an alert area and a military training route with its four- and three-digit labels), 'tfr' (a
   side view of a disaster TFR: 3 NM radius, 2,000 ft above the surface, by NOTAM), 'other' (TRSA, NSA, parks and the DC
   SFRA), 'intercept' (the three daytime signals from the interceptor, what they mean and the answer, with 121.5 and
   7700), 'trap' (what the chart shows and what it leaves out). */
FIG.su_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const card = (x, y, w, h) => R(x, y, w, h, 'k-card s-line', 10, ' stroke-width="1.2"');
  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 236, 'k-land', 0, ' opacity=".35"');
    b += rvHatch(78, 36, 120, 150, 'mag');
    b += T(138, 62, 'LAKE MOA', 'am z14 w8 k-smag halo') + T(138, 80, 'Active', 'am z14 k-smag halo');
    b += rvHatch(222, 46, 110, 130, 'blue');
    b += T(277, 72, 'R-1234', 'am z14 w8 k-sblue halo') + T(277, 90, 'Active', 'am z14 k-sblue halo');
    b += Ci(26, 111, 9, 'k-none s-sblue', ' stroke-width="3"');
    b += T(26, 140, 'Start', 'am z14 w7 halo');
    b += Ci(348, 111, 5, 'k-ink');
    if (mode === 'ask') {
      b += L(36, 111, 344, 111, 's-ink', 2, ' stroke-dasharray="7 5"');
      b += sprite('c172s-top', 58, 111, 34, 90);
      b += T(180, 220, 'You fly VFR, with no clearance', 'am z14 w7 halo');
      b += T(180, 254, 'Which one may you fly into?', 'am z14 w7');
      return { vb: [360, 264], body: b, alt: 'A chart-style top view. A VFR course leaves an airport and crosses an active MOA, LAKE MOA, outlined in magenta. It then crosses an active restricted area, R-1234, outlined in blue. The airplane is at the start, with no clearance.' };
    }
    b += P('M36 111 H200 C214 111 206 202 228 202 H316 C346 202 338 111 344 111', 'k-none s-green', ' stroke-width="2.4" stroke-dasharray="7 5"');
    b += sprite('c172s-top', 112, 111, 34, 90);
    b += T(138, 150, 'Extreme caution', 'am z14 w8 k-amber halo') + T(138, 168, 'Call for advisories', 'am z14 w7 halo');
    b += T(277, 140, 'Plan around it', 'am z14 w8 k-red halo');
    b += T(180, 254, 'Through the MOA, around R-1234', 'am z14 w8 k-green');
    return { vb: [360, 264], body: b, alt: 'The same chart, solved. The course goes straight through the active MOA with extreme caution and a call for traffic advisories. It then bends south around the restricted area, R-1234, which needs permission to enter.' };
  }
  if (mode === 'sua') {
    const cards = [
      ['P-40', 'Prohibited', 'Flight prohibited', 1],
      ['R-4401', 'Restricted', 'Permission first', 1],
      ['W-237', 'Warning', 'Offshore hazards', 0],
      ['Name MOA', 'Military operations', 'Extreme caution', 0],
      ['A-211', 'Alert', 'Busy training', 0],
      ['CFA', 'Controlled firing', 'Not charted', 0]
    ];
    cards.forEach(([code, kind, rule, reg], i) => {
      const x = 8 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 84;
      b += card(x, y, 166, 76);
      b += T(x + 12, y + 24, code, `z16 w8 ${reg ? 'k-sblue' : 'k-smag'}`);
      if (reg) b += R(x + 104, y + 10, 52, 20, 'k-sblo', 5) + T(x + 130, y + 25, 'Reg.', 'am z14 w8 k-sblue');
      b += T(x + 12, y + 46, kind, 'z14 k-muted');
      b += T(x + 12, y + 66, rule, 'z14 w7');
    });
    b += T(180, 278, 'Reg. = regulatory, set in 14 CFR part 73', 'am z14 w7 k-sblue');
    return { vb: [360, 290], body: b, alt: 'Six cards, one for each kind of special use airspace. Prohibited, P-40: flight prohibited. Restricted, R-4401: permission first. These two are tagged regulatory, set in 14 CFR part 73. Warning, W-237: offshore hazards. A military operations area, named rather than numbered: extreme caution. Alert, A-211: busy training. Controlled firing area: not charted.' };
  }
  if (mode === 'moa') {
    b += R(0, 0, 360, 200, 'k-land', 0, ' opacity=".35"');
    b += rvHatch(10, 14, 168, 124, 'mag');
    b += T(94, 46, 'LAKE MOA', 'am z15 w8 k-smag halo');
    b += T(94, 72, 'Extreme caution', 'am z14 w7 halo') + T(94, 92, 'Call for advisories', 'am z14 halo');
    b += R(196, 14, 154, 124, 'k-none s-slate', 0, ' stroke-width="2" stroke-dasharray="3 3"');
    b += T(273, 46, 'A-211', 'am z15 w8 k-slate halo');
    b += T(273, 72, 'Busy training', 'am z14 w7 halo') + T(273, 92, 'All share collision', 'am z14 halo') + T(273, 110, 'avoidance', 'am z14 halo');
    b += L(10, 170, 350, 170, 's-slate', 3) + head(350, 170, 0, 'k-slate', 10);
    b += T(24, 162, 'VR1207', 'z14 w8 k-slate halo');
    b += T(180, 192, 'Military training route, fast and low', 'am z14 w7 halo');
    b += T(180, 224, '4 digits: no segment above 1,500 ft AGL', 'am z14');
    b += T(180, 244, '3 digits: a segment above 1,500 ft AGL', 'am z14');
    b += T(180, 274, 'You may fly through all three', 'am z14 w7');
    return { vb: [360, 284], body: b, alt: 'A chart-style view. LAKE MOA, outlined in magenta: extreme caution, call for advisories. An alert area, A-211: busy training, and everyone shares collision avoidance. A military training route, VR1207, crosses below them. Four digits mean no segment above 1,500 feet AGL, and three digits mean a segment above it. You may fly through all three.' };
  }
  if (mode === 'tfr') {
    b += R(0, 200, 360, 30, 'k-land') + L(0, 200, 360, 200, 's-ink', 2);
    b += R(60, 92, 180, 108, 'k-redlo', 0, ' opacity=".55"');
    b += L(60, 200, 60, 92, 's-red', 2.2, ' stroke-dasharray="7 5"') + L(240, 200, 240, 92, 's-red', 2.2, ' stroke-dasharray="7 5"') + L(60, 92, 240, 92, 's-red', 2.2, ' stroke-dasharray="7 5"');
    for (const [x, h] of [[132, 26], [150, 36], [168, 24]]) b += P(`M${x - 10} 200 L${x} ${200 - h} L${x + 10} 200 Z`, 'k-amber');
    b += T(150, 130, 'Fire', 'am z14 w8 halo');
    b += dim(150, 172, 240, 172, 'muted', 1.6) + T(195, 166, '3 NM', 'am z14 w8 halo');
    b += dim(256, 200, 256, 92, 'muted', 1.6) + T(264, 140, '2,000 ft', 'z14 w8 halo') + T(264, 158, 'above the', 'z14 halo') + T(264, 176, 'surface', 'z14 halo');
    b += R(70, 10, 220, 40, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(180, 28, 'FDC NOTAM', 'am z14 k-muted') + T(180, 44, 'FLIGHT RESTRICTIONS', 'am z14 w8 k-red');
    b += sprite('c172s-side', 34, 70, 48);
    b += T(180, 254, 'A hazard TFR: relief aircraft only', 'am z14 w7');
    return { vb: [360, 264], body: b, alt: 'Side view of a temporary flight restriction over a fire. A red dashed box reaches 3 nautical miles out from the fire and 2,000 feet above the surface. An FDC NOTAM headed FLIGHT RESTRICTIONS sets it up. The airplane stays outside, since only relief aircraft fly inside a hazard TFR.' };
  }
  if (mode === 'other') {
    const cards = [
      ['TRSA', 'Radar service', 'Voluntary', 'k-slate'],
      ['NSA', 'Ground facilities', 'Avoid by choice', 'k-smag'],
      ['Parks, refuges', 'Charted areas', '2,000 ft above', 'k-green'],
      ['DC SFRA', 'Part 93 rules', 'Training first', 'k-red']
    ];
    cards.forEach(([t, s, rule, col], i) => {
      const x = 8 + (i % 2) * 178, y = 8 + Math.floor(i / 2) * 100;
      b += card(x, y, 166, 92);
      b += T(x + 83, y + 28, t, `am z16 w8 ${col}`);
      b += T(x + 83, y + 52, s, 'am z14 k-muted');
      b += T(x + 83, y + 76, rule, 'am z14 w8');
    });
    b += T(180, 232, 'Each one asks something different', 'am z14 w7');
    return { vb: [360, 244], body: b, alt: 'Four cards. A TRSA gives radar service, and taking part is voluntary. A national security area protects ground facilities, and you avoid it by choice. Over charted parks and refuges, stay 2,000 feet above the surface. The Washington DC SFRA has part 93 rules and needs special training first. Each one asks something different.' };
  }
  if (mode === 'intercept') {
    const rows = [
      ['Rocks wings, then a slow level turn', 'Follow me', 'Rock wings, follow'],
      ['Abrupt climbing turn away', 'You may proceed', 'Rock wings'],
      ['Circles, gear down, over runway', 'Land here', 'Follow and land']
    ];
    rows.forEach(([sig, means, you], i) => {
      const y = 8 + i * 72;
      b += card(8, y, 344, 64);
      b += T(20, y + 24, sig, 'z14 w7');
      b += T(20, y + 48, 'Means:', 'z14 k-muted') + T(76, y + 48, means, 'z14 w8 k-amber');
      b += T(340, y + 48, you, 'ae z14 w7 k-green');
    });
    b += R(8, 228, 166, 36, 'k-greenlo', 8) + T(91, 251, 'Call on 121.5', 'am z15 w8');
    b += R(186, 228, 166, 36, 'k-greenlo', 8) + T(269, 251, 'Squawk 7700', 'am z15 w8');
    b += T(180, 290, 'The interceptor signals, you answer', 'am z14 k-muted');
    return { vb: [360, 300], body: b, alt: 'Three daytime interceptor signals. Rocking wings, then a slow level turn, means follow me: you rock your wings and follow. An abrupt climbing turn away means you may proceed: you rock your wings. Circling with the gear down and passing over the runway means land here: you lower the gear, follow and land. Below, call on 121.5 and squawk 7700.' };
  }
  /* mode 'trap' */
  b += card(8, 8, 166, 176) + card(186, 8, 166, 176);
  b += T(91, 32, 'On the chart', 'am z15 w8 k-green');
  ['Prohibited', 'Restricted', 'Warning', 'Alert', 'Permanent MOAs'].forEach((t, i) => { b += T(91, 58 + i * 24, t, 'am z14'); });
  b += T(269, 32, 'Not on the chart', 'am z15 w8 k-red');
  ['CFAs', 'Temporary MOAs', 'Temporary', 'restricted areas', 'TFRs, by NOTAM'].forEach((t, i) => { b += T(269, 58 + i * 24, t, 'am z14 w7'); });
  b += T(180, 214, 'Check the NOTAMs before you fly', 'am z14 w7');
  return { vb: [360, 226], body: b, alt: 'Two cards. On the chart: prohibited, restricted, warning and alert areas, and permanent MOAs. Not on the chart: controlled firing areas, temporary MOAs, temporary restricted areas, and TFRs, which come by NOTAM. Check the NOTAMs before you fly.' };
};
}
/* ---- content/school/_fig/sv_air.js ---- */
{
/* FIG.sv_air: Special VFR (lesson special-vfr). Modes: 'ask' (side view of a Class D surface area by day, 800 ft
   overcast and 2 SM in mist, the airplane on the runway), 'solved' (the same, the airplane climbing out cleared for
   special VFR; `labY` moves the 800 ft label), 'area' (where special VFR works: the surface area's walls extended up, below 10,000 ft MSL), 'mins'
   (the four special VFR requirements), 'request' (who grants it: the tower in B, C or D, the nearest facility in E; `foot` replaces 'grants it'),
   'night' (sunrise to sunset, or an instrument-rated pilot and IFR equipment), 'nosvfr' (the chart's NO SVFR label
   above an airport name), 'trap' (the clearance ends at the surface area's edge). */
FIG.sv_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 210, 360, 22, 'k-land') + L(0, 210, 360, 210, 's-ink', 2);
    b += R(0, 84, 360, 126, 'k-cloud', 0, ' opacity=".28"');
    b += R(0, 34, 360, 40, 'k-cloud');
    for (const x of [40, 110, 180, 250, 320]) b += cloudAt(x, 40, 1, 'k-cloud s-line');
    b += L(0, 74, 360, 74, 's-muted', 1.4, ' stroke-dasharray="6 4"');
    b += T(180, 64, 'Overcast at 800 ft', 'am z14 w8 k-cloudink');
    b += L(30, 210, 30, 30, 's-sblue', 2.2, ' stroke-dasharray="7 5"') + L(330, 210, 330, 30, 's-sblue', 2.2, ' stroke-dasharray="7 5"');
    b += T(180, 20, 'Class D surface area, by day', 'am z14 w8 k-sblue');
    b += dim(300, 74, 300, 210, 'muted', 1.6) + T(292, f.labY || 152, '800 ft', 'ae z14 w8 halo');
    b += T(44, 104, 'Visibility 2 SM in mist', 'z14 w7 halo');
    b += R(70, 205, 150, 5, 'k-ink', 2);
    if (mode === 'ask') {
      b += sprite('c172s-side', 120, 196, 60);
      b += T(206, 192, '?', 'am z30 w8 k-amber');
      b += T(180, 254, 'Can you depart, and how?', 'am z14 w7');
      return { vb: [360, 264], body: b, alt: 'Side view of a Class D surface area by day, its dashed blue walls rising from the ground. An overcast layer sits at 800 feet and the visibility is 2 statute miles in mist. The airplane waits on the runway.' };
    }
    b += P('M90 200 C140 200 170 172 230 146 H326', 'k-none s-green', ' stroke-width="2" stroke-dasharray="6 4"');
    b += sprite('c172s-side', 190, 160, 56, -10);
    b += T(180, 130, 'Cleared for special VFR', 'am z14 w8 k-green halo');
    b += T(180, 254, 'Clear of clouds, with at least 1 SM', 'am z14 w8 k-green');
    return { vb: [360, 264], body: b, alt: 'The same surface area, solved. Cleared for special VFR by the tower, the airplane climbs out below the 800 foot overcast, clear of clouds with at least 1 statute mile of visibility.' };
  }
  if (mode === 'area') {
    b += R(90, 44, 180, 166, 'k-sblo');
    b += R(0, 210, 360, 22, 'k-land') + L(0, 210, 360, 210, 's-ink', 2);
    b += L(0, 44, 360, 44, 's-ink', 1.6, ' stroke-dasharray="7 5"') + T(352, 34, '10,000 ft MSL', 'ae z14 w7');
    b += L(90, 210, 90, 44, 's-sblue', 2.2, ' stroke-dasharray="7 5"') + L(270, 210, 270, 44, 's-sblue', 2.2, ' stroke-dasharray="7 5"');
    b += T(180, 96, 'Special VFR', 'am z16 w8 k-sblue halo') + T(180, 118, 'works in here', 'am z14 w7 halo');
    b += R(150, 205, 60, 5, 'k-ink', 2);
    b += sprite('c172s-side', 180, 160, 50);
    b += T(10, 110, 'Outside:', 'z14 w7 k-muted') + T(10, 128, 'basic VFR', 'z14 k-muted');
    b += T(350, 110, 'Outside:', 'ae z14 w7 k-muted') + T(350, 128, 'basic VFR', 'ae z14 k-muted');
    b += T(180, 254, 'Surface area walls, extended upward', 'am z14 w7 k-sblue');
    return { vb: [360, 264], body: b, alt: 'Side view of a surface area around an airport. Its dashed blue walls rise from the ground to a dashed line at 10,000 feet MSL. Special VFR works inside, and basic VFR applies outside.' };
  }
  if (mode === 'mins') {
    const rows = [['Clearance', 'From ATC, before you go in'], ['Clouds', 'Stay clear of them'], ['Flight visibility', 'At least 1 SM'], ['Ground visibility', '1 SM to take off or land']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 52;
      b += R(8, y, 344, 44, 'k-card s-line', 8, ' stroke-width="1.2"');
      b += T(22, y + 18, k, 'z14 k-muted') + T(22, y + 37, v, 'z15 w8');
      b += Ci(328, y + 22, 9, 'k-green');
    });
    b += T(180, 234, 'For airplanes under special VFR', 'am z14 k-muted');
    return { vb: [360, 244], body: b, alt: 'Four rows, each with a green dot. An ATC clearance before you go in. Stay clear of clouds. At least 1 statute mile of flight visibility. 1 statute mile of ground visibility to take off or land.' };
  }
  if (mode === 'request') {
    const card = (x, t1, t2, v1, v2, col) => {
      let c = R(x, 8, 166, 172, 'k-card s-line', 10, ' stroke-width="1.2"');
      c += T(x + 83, 34, t1, 'am z15 w8') + T(x + 83, 54, t2, 'am z14 k-muted');
      c += T(x + 83, 104, v1, `am z16 w8 k-${col}`);
      if (v2) c += T(x + 83, 126, v2, `am z16 w8 k-${col}`);
      c += T(x + 83, 162, f.foot || 'grants it', 'am z14 k-muted');
      return c;
    };
    b += card(8, 'Class B, C or D', 'with a tower', 'The tower', '', 'green');
    b += card(186, 'Class E', 'surface area', 'Nearest tower,', 'FSS or center', 'sblue');
    b += T(180, 208, 'No full flight plan, just your intentions', 'am z14 k-muted');
    b += T(180, 228, 'No set altitude, so stay clear of clouds', 'am z14 k-muted');
    const alt = f.foot ? 'Two cards. In a Class B, C or D surface area with a tower, you ask the tower for special VFR. In a Class E surface area, you ask the nearest tower, FSS or center. You need no full flight plan, and the clearance gives no set altitude.'
      : 'Two cards. In a Class B, C or D surface area with a tower, the tower grants special VFR. In a Class E surface area, the nearest tower, FSS or center grants it. You need no full flight plan, and the clearance gives no set altitude.';
    return { vb: [360, 240], body: b, alt };
  }
  if (mode === 'night') {
    b += R(8, 8, 166, 184, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 8, 166, 184, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += Ci(91, 52, 18, 'k-amber');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b += L(91 + Math.cos(a) * 24, 52 + Math.sin(a) * 24, 91 + Math.cos(a) * 31, 52 + Math.sin(a) * 31, 's-amber', 2.4, ' stroke-linecap="round"'); }
    b += T(91, 112, 'Sunrise to sunset', 'am z15 w8');
    b += T(91, 140, 'A clearance, clear', 'am z14') + T(91, 158, 'of clouds, 1 SM', 'am z14');
    b += Ci(269, 52, 20, 'k-slate') + Ci(279, 44, 18, 'k-card');
    b += T(269, 112, 'Sunset to sunrise', 'am z15 w8');
    b += T(269, 140, 'Instrument rating', 'am z14 w7 k-amber') + T(269, 158, 'IFR equipment', 'am z14 w7 k-amber');
    b += T(180, 222, 'An airplane at night needs both', 'am z14 w7');
    return { vb: [360, 234], body: b, alt: 'Two cards. From sunrise to sunset, special VFR needs a clearance, clear of clouds and 1 statute mile. From sunset to sunrise, an airplane also needs an instrument-rated pilot and IFR equipment.' };
  }
  if (mode === 'nosvfr') {
    b += R(8, 8, 344, 156, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += R(126, 30, 108, 26, 'k-amberlo', 5);
    b += T(180, 49, 'NO SVFR', 'am z16 w8 k-blue');
    b += T(180, 78, 'AIRPORT NAME', 'am z15 w8 k-blue');
    b += Ci(180, 118, 20, 'k-none s-blue', ' stroke-width="3"');
    b += L(166, 130, 194, 106, 's-blue', 4) + L(166, 112, 194, 124, 's-blue', 4);
    b += T(180, 192, 'No fixed-wing special VFR', 'am z14 w8');
    b += T(180, 212, 'Listed in 14 CFR 91, appendix D', 'am z14 k-muted');
    return { vb: [360, 224], body: b, alt: 'A chart label. NO SVFR, highlighted, is printed above the airport name and the blue airport symbol. It means no fixed-wing special VFR, and appendix D to 14 CFR part 91 lists these airports.' };
  }
  /* mode 'trap' */
  b += R(0, 8, 190, 172, 'k-sblo');
  b += R(0, 180, 360, 24, 'k-land') + L(0, 180, 360, 180, 's-ink', 2);
  b += L(190, 180, 190, 8, 's-sblue', 2.4, ' stroke-dasharray="7 5"');
  b += T(95, 32, 'Inside', 'am z15 w8 k-sblue') + T(95, 52, 'ATC separates you', 'am z14 w7') + T(95, 70, 'from IFR and SVFR', 'am z14 k-muted');
  b += T(275, 32, 'Past the edge', 'am z15 w8 k-amber') + T(275, 52, 'Clearance ends', 'am z14 w7') + T(275, 70, 'No separation', 'am z14 k-muted');
  b += sprite('c172s-side', 130, 124, 56);
  b += arrow(166, 124, 330, 124, 'amber', 2.4, 10, '6 4');
  b += T(180, 226, 'The clearance ends at the edge', 'am z14 w7');
  return { vb: [360, 236], body: b, alt: 'Side view at the edge of a surface area. Inside, shaded blue, ATC separates you from IFR and other special VFR flights. The airplane flies out past the dashed wall, where the clearance ends and ATC gives no separation.' };
};
}
/* ---- content/school/_fig/tf_fb.js ---- */
{
/* FIG.tf_fb: a winds and temperatures aloft forecast for one station as a table (lesson taf-and-winds-aloft). Spec:
   {station, rows: [[altitude, code, wind, temp]], decode: bool (the wind and temperature columns), highlight: [row
   indexes] (green), dim: [row indexes] (greyed)}. An empty code is drawn as "blank". */
FIG.tf_fb = f => {
  const hl = new Set(f.highlight || []), dm = new Set(f.dim || []), dec = !!f.decode;
  let y = 8, b = '';
  if (f.station) { b += T(180, y + 16, f.station, 'am z15 w8'); y += 28; }
  b += T(14, y + 14, 'Altitude', 'z14 w7 k-muted') + T(104, y + 14, 'Code', 'z14 w7 k-muted');
  if (dec) b += T(176, y + 14, 'Wind', 'z14 w7 k-muted') + T(346, y + 14, 'Temp', 'ae z14 w7 k-muted');
  y += 24;
  f.rows.forEach(([a, code, wind, temp], i) => {
    const on = hl.has(i), h = 34;
    b += `<g${dm.has(i) ? ' opacity=".35"' : ''}>` + R(4, y, 352, h, on ? 'k-greenlo s-green' : 'k-card s-line', 8, ` stroke-width="${on ? 2.2 : 1.1}"`);
    b += T(14, y + 22, a, 'z14 w7');
    b += code ? T(104, y + 22, code, 'mono z15 w7' + (on ? ' k-green' : '')) : T(104, y + 22, 'blank', 'z14 k-muted');
    if (dec) b += T(176, y + 22, wind || '', 'z14' + (on ? ' w8' : '')) + T(346, y + 22, temp || '', 'ae z14' + (on ? ' w8' : ''));
    b += '</g>';
    y += h + 6;
  });
  const alt = `Winds and temperatures aloft${f.station ? ' for ' + f.station : ''}. ` + f.rows.map(([a, code, wind, temp]) =>
    `${a}: ${code || 'blank'}` + (dec ? ` (${[wind, temp].filter(Boolean).join(', ')})` : '')).join('. ') + '.'
    + (hl.size ? ' Picked out: ' + [...hl].map(i => f.rows[i][0]).join(', ') + '.' : '');
  return { vb: [360, y + 2], body: b, alt };
};
}
/* ---- content/school/_fig/tf_taf.js ---- */
{
/* FIG.tf_taf: a TAF drawn one forecast line to a card, each line's groups as chips (lesson taf-and-winds-aloft). Spec:
   {lines: [[text, label]], labels: bool (the label above each card), highlight: [line indexes] (green),
   dim: [line indexes] (greyed), mark: {line index: [group indexes]} (green chips inside a line)}. */
FIG.tf_taf = f => {
  const hl = new Set(f.highlight || []), dm = new Set(f.dim || []), mk = f.mark || {};
  let y = 8, b = '';
  f.lines.forEach(([text, lab], i) => {
    const toks = String(text).split(' ').filter(Boolean), marks = new Set(mk[i] || mk[String(i)] || []);
    const items = toks.map((t, j) => ({ t, lab: '', col: '', hl: marks.has(j), dim: false }));
    const top = y, head = f.labels && lab ? 24 : 0;
    const r = chipFlow(items, top + head + 6);
    const h = r.h - top + 2, on = hl.has(i);
    b += `<g${dm.has(i) ? ' opacity=".35"' : ''}>` + R(4, top, 352, h, on ? 'k-greenlo s-green' : 'k-card s-line', 10, ` stroke-width="${on ? 2.2 : 1.2}"`);
    if (head) b += T(16, top + 19, lab, `z14 w7 ${on ? 'k-green' : 'k-muted'}`);
    b += r.body + '</g>';
    y = top + h + 8;
  });
  let alt = `A forecast in ${NUMW[f.lines.length] ? NUMW[f.lines.length].toLowerCase() : f.lines.length} lines: ` + f.lines.map(([t, lab]) => f.labels && lab ? `${lab}: ${t}` : t).join('. ') + '.';
  if (hl.size) alt += ' Picked out: ' + [...hl].map(i => f.lines[i][0]).join(', ') + '.';
  if (dm.size) alt += ' Greyed out: ' + [...dm].map(i => f.lines[i][0]).join(', ') + '.';
  return { vb: [360, y], body: b, alt };
};
}
/* ---- content/school/_fig/tl_air.js ---- */
{
/* FIG.tl_air: turns, load factor and maneuvering speed (lesson turns-load-factor-and-maneuvering-speed). An airplane in a
   turn is drawn from the front as a schematic (a wing line, a fuselage circle and a fin), with the low wing on the left
   of the page, so the center of the turn is to the left. Colours: green lift and its parts, amber the danger and the
   value being judged, the rest ink. Modes: 'ask' (stall speed 50 knots in level flight, now 65 knots in a 60 degree
   level turn near the ground, can it stall?), 'solved' (the same turn: lift twice the weight, load factor 2, stall
   speed 70 knots), 'forces' (a 30 degree turn: total lift, its vertical and horizontal parts, weight and centrifugal
   force), 'load' (load factor against bank angle in a level turn, 1.41 at 45, 2 at 60, 5.76 at 80, and the normal
   category limit of 3.8), 'va' (a sketch of load factor against airspeed: below maneuvering speed the wing stalls before it reaches the limit
   load, and a lighter airplane reaches it at a lower speed, 90 knots against 100), 'rate' (two turns at 30 degrees of
   bank seen from above, 120 knots against 240 knots), 'over' (the overbanking tendency: a shallow bank is stable or neutral, a steep bank
   keeps rolling into the turn unless opposite aileron is held). The trap passes the lesson's trap object, which has rows: with
   no mode it draws 'trap' (two cards, one full input in one axis against inputs back and forth). */
FIG.tl_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  /* The airplane from the front, centred on (cx, cy), banked `bank` degrees with the left of the page low. */
  const plane = (cx, cy, span, bank) => {
    const r = span * .075;
    return `<g transform="rotate(${-bank} ${f1(cx)} ${f1(cy)})">`
      + L(cx - span * .17, cy - r * 2.4, cx + span * .17, cy - r * 2.4, 's-ink', 2.4, ' stroke-linecap="round"')
      + L(cx, cy - r, cx, cy - r * 3.6, 's-ink', 2.6, ' stroke-linecap="round"')
      + L(cx - span / 2, cy - r * .5, cx + span / 2, cy - r * .5, 's-ink', 4, ' stroke-linecap="round"')
      + Ci(cx, cy, r, 'k-card s-ink', ' stroke-width="2"')
      + '</g>';
  };
  /* The direction of lift for a bank: perpendicular to the wings, tilted toward the low wing. */
  const up = bank => [-Math.sin(rad(bank)), -Math.cos(rad(bank))];
  /* The bank angle, an arc from the horizon to the low wing. */
  const bankArc = (cx, cy, r, bank) => L(cx - r - 18, cy, cx + 12, cy, 's-muted', 1.4, ' stroke-dasharray="4 4"')
    + P(`M${f1(cx - r)} ${f1(cy)} A${r} ${r} 0 0 0 ${f1(cx - r * Math.cos(rad(bank)))} ${f1(cy + r * Math.sin(rad(bank)))}`, 'k-none s-amber', ' fill="none" stroke-width="2.4"');
  /* A roll arrow: an arc about (cx, cy) from angle a1 to a2 (degrees, counterclockwise from the right, y up), with its
     head at a2. The arc runs counterclockwise on the page when a2 > a1, and the head points along its tangent there. */
  const roll = (cx, cy, r, a1, a2, col) => {
    const p1 = [cx + r * Math.cos(rad(a1)), cy - r * Math.sin(rad(a1))], p2 = [cx + r * Math.cos(rad(a2)), cy - r * Math.sin(rad(a2))];
    const s = Math.sin(rad(a2)), c = Math.cos(rad(a2));
    const deg = (a2 > a1 ? Math.atan2(-c, -s) : Math.atan2(c, s)) * 180 / Math.PI;
    return P(`M${f1(p1[0])} ${f1(p1[1])} A${r} ${r} 0 0 ${a2 > a1 ? 0 : 1} ${f1(p2[0])} ${f1(p2[1])}`, `k-none s-${col}`, ' fill="none" stroke-width="2.4"')
      + head(p2[0], p2[1], deg, `k-${col}`, 9);
  };
  const ground = y => {
    let g = L(0, y, 360, y, 's-muted', 1.6);
    [28, 62, 300, 332].forEach(x => { g += P(`M${x - 8} ${y} L${x} ${y - 18} L${x + 8} ${y} Z`, 'k-none s-muted', ' fill="none" stroke-width="1.4"'); });
    return g;
  };

  if (mode === 'ask') {
    b += card(10, 12, 150, 52) + T(85, 33, 'Level stall speed', 'am z14 k-muted') + T(85, 54, '50 knots', 'am z15 w8 mono');
    b += R(200, 12, 150, 52, 'k-amberlo s-amber', 10, ' stroke-width="1.4"') + T(275, 33, 'In the turn', 'am z14') + T(275, 54, '65 knots', 'am z15 w8 mono k-amber');
    b += bankArc(160, 136, 52, 60) + T(92, 186, '60°', 'ae z15 w8 mono k-amber halo');
    b += plane(160, 136, 136, 60);
    b += R(236, 108, 116, 58, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(294, 132, 'Can it stall', 'am z15 w8') + T(294, 154, 'here?', 'am z15 w8 k-amber');
    b += T(180, 214, 'Back pressure to hold altitude', 'am z14 w7');
    b += ground(234) + T(354, 254, 'Close to the ground', 'ae z14 k-muted');
    return { vb: [360, 262], body: b, alt: 'An airplane seen from the front in a level turn with 60 degrees of bank, close to the ground, held level with back pressure. Its stall speed in level flight is 50 knots and it is flying at 65 knots. A box asks whether it can stall here.' };
  }

  if (mode === 'solved') {
    const cx = 150, cy = 150, u = up(60);
    b += plane(cx, cy, 130, 60);
    b += arrow(cx, cy, cx + 120 * u[0], cy + 120 * u[1], 'green', 3.4, 12);
    b += arrow(cx, cy, cx, cy - 60, 'green', 2.2, 9, '5 4');
    b += arrow(cx, cy + 10, cx, cy + 70, 'ink', 3, 11);
    b += T(14, 78, 'Lift: twice', 'z14 w8 k-green halo') + T(14, 96, 'the weight', 'z14 w8 k-green halo');
    /* hold: 'top' centres the label over the dashed arrow's head, clear of the card on the right. */
    b += f.hold === 'top' ? T(cx, 80, 'Holds altitude', 'am z14 k-green halo') : T(158, 102, 'Holds altitude', 'z14 k-green halo');
    b += T(160, 226, 'Weight', 'z14 w8 halo');
    b += card(222, 20, 132, 150);
    b += T(288, 44, 'Load factor', 'am z14 k-muted') + T(288, 68, '2 G', 'am z15 w8 mono k-amber');
    b += T(288, 100, 'Stall speed', 'am z14 k-muted') + T(288, 124, '70 knots', 'am z15 w8 mono k-amber') + T(288, 146, 'up from 50', 'am z14 k-muted');
    b += R(8, 240, 344, 32, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 261, 'At 65 knots, this turn stalls the wing', 'am z14 w8');
    return { vb: [360, 280], body: b, alt: 'The same 60 degree level turn. Lift tilts with the wings and must be twice the weight, so its vertical part still holds the weight. The load factor is 2 G, and the stall speed rises from 50 to 70 knots, so at 65 knots the wing stalls.' };
  }

  if (mode === 'forces') {
    const cx = 180, cy = 140, u = up(30), n = 100, lx = cx + n * u[0], ly = cy + n * u[1];
    b += plane(cx, cy, 150, 30);
    b += arrow(cx, cy, lx, ly, 'green', 3.4, 12);
    b += arrow(cx, cy, cx, ly, 'green', 2.2, 9, '5 4');
    b += arrow(cx, ly, lx, ly, 'green', 2.2, 9, '5 4');
    b += arrow(cx, cy + 10, cx, cy + 10 + n * Math.cos(rad(30)), 'ink', 3, 11);
    b += arrow(206, 160, 300, 160, 'muted', 2.2, 9);
    b += arrow(92, 140, 20, 140, 'muted', 2, 8, '4 3');
    b += T(155, 38, 'Turns you', 'am z14 w8 k-green halo');
    b += T(122, 76, 'Lift', 'ae z15 w8 k-green halo');
    b += T(188, 74, 'Holds altitude', 'z14 k-green halo');
    b += T(190, 236, 'Weight', 'z14 w8 halo');
    b += T(300, 182, 'Centrifugal force', 'ae z14 k-muted');
    b += T(14, 162, 'Center of turn', 'z14 k-muted');
    return { vb: [360, 246], body: b, alt: 'An airplane seen from the front in a 30 degree level turn to the left. Total lift tilts with the wings. Its vertical part holds the airplane up against its weight, and its horizontal part pulls it toward the center of the turn. Centrifugal force acts the other way, outward.' };
  }

  if (mode === 'load') {
    const x0 = 46, y0 = 200, W = 290, H = 170, X = a => x0 + a / 80 * W, Y = n => y0 - n / 6 * H;
    b += L(x0, y0, x0 + W, y0, 's-ink', 1.6) + L(x0, y0, x0, y0 - H - 6, 's-ink', 1.6);
    [0, 20, 40, 60, 80].forEach(a => { b += L(X(a), y0, X(a), y0 + 5, 's-ink', 1.4) + T(X(a), y0 + 22, `${a}°`, 'am z14 mono'); });
    [1, 2, 3, 4, 5, 6].forEach(n => { b += L(x0 - 5, Y(n), x0, Y(n), 's-ink', 1.4) + T(x0 - 9, Y(n) + 5, String(n), 'ae z14 mono'); });
    b += T(x0 + W, y0 + 42, 'Bank angle in a level turn', 'ae z14 w7');
    b += T(10, 16, 'Load factor (G)', 'z14 w7');
    b += L(x0, Y(3.8), x0 + W, Y(3.8), 's-amber', 2, ' stroke-dasharray="6 4"');
    b += T(x0 + 8, Y(3.8) - 8, 'Normal category limit, 3.8', 'z14 w8 k-amber halo');
    const pts = [];
    for (let a = 0; a <= 80; a += 2) pts.push(`${f1(X(a))} ${f1(Y(1 / Math.cos(rad(a))))}`);
    b += P('M' + pts.join(' L'), 'k-none s-green', ' fill="none" stroke-width="3" stroke-linejoin="round"');
    [[45, 1.41], [60, 2], [80, 5.76]].forEach(([a, n]) => { b += Ci(X(a), Y(n), 4.5, 'k-ink'); });
    b += T(X(45) - 6, Y(1.41) - 10, '1.41', 'ae z14 w8 mono halo');
    b += T(X(60) - 8, Y(2) - 10, '2', 'ae z14 w8 mono halo');
    b += T(X(80) - 10, Y(5.76) + 4, '5.76', 'ae z14 w8 mono halo');
    return { vb: [360, 254], body: b, alt: 'A graph of load factor against bank angle in a level turn. The curve stays near 1 at shallow banks, reaches 1.41 at 45 degrees and 2 at 60 degrees, then climbs very fast to 5.76 at 80 degrees. A dashed line marks the normal category limit of 3.8, which the curve crosses at about 75 degrees.' };
  }

  if (mode === 'va') {
    const x0 = 40, y0 = 200, W = 300, H = 160, X = v => x0 + (v - 40) / 100 * W, Y = n => y0 - n / 3.6 * H, lim = 2.89;
    b += L(x0, y0, x0 + W, y0, 's-ink', 1.6) + L(x0, y0, x0, y0 - H - 6, 's-ink', 1.6);
    b += T(22, y0 - H / 2, 'Load factor', 'am z14 w7', ` transform="rotate(-90 22 ${y0 - H / 2})"`);
    b += T(340, y0 + 20, 'Airspeed', 'ae z14 w7');
    const curve = (va, dash) => {
      const vs = va / 1.7, p = [];
      for (let v = vs; v <= va + .01; v += (va - vs) / 20) p.push(`${f1(X(v))} ${f1(Y((v / vs) * (v / vs)))}`);
      return P('M' + p.join(' L'), 'k-none s-green', ` fill="none" stroke-width="${dash ? 2.2 : 3}"${dash ? ' stroke-dasharray="6 4"' : ''}`);
    };
    b += L(X(90), Y(lim), X(90), y0, 's-muted', 1.2, ' stroke-dasharray="3 4"') + L(X(100), Y(lim), X(100), y0, 's-muted', 1.2, ' stroke-dasharray="3 4"');
    b += curve(90, 1) + curve(100, 0);
    b += L(X(90), Y(lim), X(140), Y(lim), 's-amber', 2.6);
    b += T(X(140), Y(lim) - 10, 'Limit load', 'ae z14 w8 k-amber halo');
    b += T(50, 38, 'Below VA, the wing', 'z14') + T(50, 56, 'stalls before it breaks', 'z14 w8 k-green');
    b += T(350, 140, 'Above VA, a full input', 'ae z14 halo') + T(350, 158, 'can overstress it', 'ae z14 w8 k-amber halo');
    b += T(X(90) - 2, y0 + 20, '90', 'ae z14 mono') + T(X(100) + 2, y0 + 20, '100', 'z14 mono');
    b += T(X(95), y0 + 40, 'VA, light and heavy', 'am z14 w8 k-amber');
    b += L(40, y0 + 60, 62, y0 + 60, 's-green', 3) + T(68, y0 + 65, 'Heavy', 'z14');
    b += L(130, y0 + 60, 152, y0 + 60, 's-green', 2.2, ' stroke-dasharray="6 4"') + T(158, y0 + 65, 'Light', 'z14');
    return { vb: [360, 274], body: b, alt: 'A sketch of load factor against airspeed. The most load the wing can make before it stalls rises with airspeed until it meets the limit load at the maneuvering speed. Below that speed the wing stalls before it can reach the limit load. A lighter airplane reaches the limit load at a lower speed, so its maneuvering speed is lower, 90 knots against 100.' };
  }

  if (mode === 'rate') {
    b += T(14, 26, '120 knots', 'z15 w8 mono') + T(14, 46, '30° bank', 'z14 k-muted');
    b += T(346, 26, '240 knots', 'ae z15 w8 mono') + T(346, 46, '30° bank', 'ae z14 k-muted');
    const turn = (cx, cy, r, pl) => Ci(cx, cy, r, 'k-none s-ink', ' fill="none" stroke-width="2" stroke-dasharray="7 5"')
      + L(cx, cy, cx + r * Math.cos(rad(45)), cy + r * Math.sin(rad(45)), 's-amber', 2.2) + Ci(cx, cy, 3, 'k-amber')
      + sprite('c172s-top', cx, cy - r, pl, 90);
    b += turn(70, 150, 24, 28) + turn(240, 150, 96, 34);
    b += T(70, 80, 'Rate', 'am z14 k-muted') + T(70, 98, '5.25° a second', 'am z14 w8 mono');
    b += T(70, 196, 'Radius', 'am z14 k-muted') + T(70, 214, '2,215 feet', 'am z14 w8 mono k-amber');
    b += T(70, 236, '68.6 s a circle', 'am z14');
    b += T(240, 104, 'Rate 2.63° a second', 'am z14 w8 mono') + T(240, 124, 'Radius four times', 'am z14 w8 k-amber') + T(240, 144, 'About 137 s a circle', 'am z14');
    b += R(8, 258, 344, 30, 'k-amberlo s-amber', 8, ' stroke-width="1.4"') + T(180, 278, 'Double the speed, four times the radius', 'am z14 w8');
    return { vb: [360, 296], body: b, alt: 'Two level turns at 30 degrees of bank seen from above. At 120 knots the rate of turn is 5.25 degrees a second, the radius is 2,215 feet and a full circle takes 68.6 seconds. At 240 knots the rate is about 2.63 degrees a second, the radius is four times larger and a circle takes about 137 seconds.' };
  }

  if (mode === 'over') {
    b += card(6, 6, 170, 210) + T(18, 30, 'Shallow bank', 'z15 w8');
    b += plane(91, 118, 110, 20);
    b += T(91, 184, 'Stable or neutral', 'am z14') + T(91, 202, 'No roll of its own', 'am z14 k-muted');
    b += card(184, 6, 170, 210, 'k-card s-amber') + T(196, 30, 'Steep bank', 'z15 w8');
    b += plane(269, 118, 110, 50) + roll(269, 118, 64, 56, 92, 'amber');
    b += T(269, 184, 'Keeps rolling in', 'am z14 w8 k-amber') + T(269, 202, 'Hold opposite aileron', 'am z14');
    return { vb: [360, 222], body: b, alt: 'Two airplanes seen from the front. In a shallow bank the airplane is stable or neutral and does not roll further on its own. In a steep bank it keeps rolling into the turn unless you hold opposite aileron.' };
  }

  if (mode === 'trap') {
    const rows = (f.rows || []).slice(0, 2);
    const draw = [
      (x, y) => plane(x + 80, y + 56, 110, 0) + roll(x + 80, y + 56, 46, 130, 60, 'ink'),
      (x, y) => plane(x + 80, y + 56, 110, 0) + roll(x + 80, y + 56, 46, 130, 60, 'amber') + roll(x + 80, y + 56, 58, 50, 120, 'amber')
    ];
    let h = 0;
    const lines = rows.map(r => wrapT(r[1], 146, 14, false));
    const hh = 118 + Math.max(0, ...lines.map(l => l.length)) * 18;
    rows.forEach((r, i) => {
      const x = 6 + i * 178;
      b += card(x, 6, 170, hh, i ? 'k-card s-amber' : 'k-card s-line');
      b += T(x + 12, 30, r[0], 'z15 w8');
      b += draw[i](x + 4, 40);
      lines[i].forEach((ln, k) => { b += T(x + 12, 132 + k * 18, ln, 'z14'); });
      h = Math.max(h, hh);
    });
    return { vb: [360, h + 12], body: b, alt: rows.map(r => `${r[0]}: ${r[1]}`).join('. ') + '.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/tp_air.js ---- */
{
/* FIG.tp_air: Nontowered airports and traffic patterns (lesson nontowered-airports-and-traffic-patterns). Top views of one
   airport with runway 9-27 and the wind from the east. Its segmented circle has L-shaped indicators that show left
   traffic for runway 9 and right traffic for runway 27, so both patterns lie north of the runway. Modes: 'ask' (you
   arrive and nobody answers on the CTAF: which runway, and which way round?), 'solved' (runway 9 into the wind, left
   traffic, joined on the 45), 'calls' (a self-announce call with the airport name first and last, and the places to
   call), 'wind' (the wind sock, wind tee and tetrahedron), 'circle' (the segmented circle: the short arm of each L shows
   the turns), 'entry' (the 45 from the downwind side, and the crossing 500 ft above from the upwind side), 'legs'
   (downwind, base, final, crosswind and the way out). */
FIG.tp_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const dash = ' stroke-width="2.2" stroke-dasharray="6 4"';
  const rw = (x, y, w) => R(x, y - 8, w, 16, 'k-slate', 2) + T(x + 6, y + 5, '9', 'z14 w8 k-on') + T(x + w - 6, y + 5, '27', 'ae z14 w8 k-on');
  /* A wind sock on its mast at x, the large end at the mast facing east, into the wind. */
  const sock = (x, y, len, ht) => L(x, y - 2, x, y + ht * 2.6, 's-ink', 1.6)
    + P(`M${x} ${y} L${x} ${y + ht} L${x - len} ${y + ht * .68} L${x - len} ${y + ht * .32} Z`, 'k-amber');
  /* The segmented circle with its sock, and the two L indicators: both short arms point north. */
  const circle = (cx, cy, r, len, arm, w) => Ci(cx, cy, r, 'k-none s-amber', ` stroke-width="${w}" stroke-dasharray="${r / 3} ${r / 5}"`)
    + sock(cx + r * .45, cy - r * .3, r * 1.1, r * .4)
    + P(`M${cx - r - 8} ${cy} H${cx - r - 8 - len} V${cy - arm}`, 'k-none s-ink', ` stroke-width="${w - 1}" stroke-linecap="square"`)
    + P(`M${cx + r + 8} ${cy} H${cx + r + 8 + len} V${cy - arm}`, 'k-none s-ink', ` stroke-width="${w - 1}" stroke-linecap="square"`);
  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 276, 'k-land');
    b += rw(100, 150, 160);
    b += circle(180, 212, 20, 18, 12, 4);
    b += T(180, 250, 'Segmented circle', 'am z14 k-muted');
    if (mode === 'ask') {
      b += R(8, 8, 196, 44, 'k-card s-line', 10, ' stroke-width="1.2"') + T(20, 26, 'CTAF', 'z14 w8 k-sblue') + T(20, 44, 'No reply to your call', 'z14');
      b += sprite('c172s-top', 290, 66, 30, 225);
      b += T(330, 122, '?', 'am z30 w8 k-amber');
      b += T(180, 268, 'Which runway, and which way round?', 'am z14 w7');
      return { vb: [360, 276], body: b, alt: 'Top view of a nontowered airport with runway 9 and 27. Nobody answers your call on the CTAF. Below the runway is a segmented circle with a wind sock and two L-shaped traffic pattern indicators. An airplane arrives from the northeast. Which runway, and which way round the pattern?' };
    }
    b += P('M260 150 H300 V70 H60 V150 H96', 'k-none s-green', dash);
    b += head(300, 108, 270, 'k-green', 10) + head(180, 70, 180, 'k-green', 10) + head(60, 114, 90, 'k-green', 10) + head(98, 150, 0, 'k-green', 10);
    b += arrow(240, 10, 182, 68, 'sblue', 2.4, 10) + sprite('c172s-top', 222, 28, 24, 225);
    b += T(124, 62, 'Downwind', 'am z14 w8 k-green halo') + T(68, 112, 'Base', 'z14 w8 k-green halo') + T(78, 172, 'Final', 'am z14 w8 k-green halo');
    b += T(248, 40, '45 entry', 'z14 w8 k-sblue halo');
    b += arrow(352, 206, 312, 206, 'cyan', 3, 10) + T(332, 196, 'Wind', 'am z14 w8 k-cyan');
    b += T(180, 268, 'Runway 9 into the wind, left traffic', 'am z14 w8 k-green');
    return { vb: [360, 276], body: b, alt: 'The same airport, solved. The wind sock\'s large end points east, so the wind is from the east and you land on runway 9. The L-shaped indicator for runway 9 shows left turns, so the pattern lies north of the runway. You join on a 45 degree entry to the downwind leg at midfield, then fly base and final to runway 9.' };
  }
  if (mode === 'calls') {
    b += R(8, 8, 344, 64, 'k-card s-green', 10, ' stroke-width="1.6"');
    b += T(20, 27, 'You, on the CTAF', 'z14 w8 k-green');
    b += T(20, 46, 'Strawn traffic, Cessna 246L, entering', 'z14');
    b += T(20, 63, 'downwind runway 17, full stop, Strawn.', 'z14');
    const rows = [['10 miles out', 'where, how high'], ['Entering downwind', 'runway number'], ['Base', ''], ['Final', ''], ['Leaving the runway', 'clear of it']];
    rows.forEach(([k, v], i) => {
      const y = 84 + i * 34;
      b += R(8, y, 344, 28, 'k-card s-line', 8, ' stroke-width="1.2"');
      b += Ci(28, y + 14, 10, 'k-acc') + T(28, y + 19, String(i + 1), 'am z14 w8 k-on');
      b += T(48, y + 19, k, 'z15 w8');
      if (v) b += T(340, y + 19, v, 'ae z14 k-muted');
    });
    return { vb: [360, 262], body: b, alt: 'A self-announce call on the CTAF: Strawn traffic, Cessna 246L, entering downwind runway 17, full stop, Strawn. The airport name comes first and last. Below are the five places to call: 10 miles out with where you are and how high, entering downwind with the runway number, base, final, and leaving the runway.' };
  }
  if (mode === 'wind') {
    b += arrow(344, 20, 284, 20, 'cyan', 3, 10) + T(276, 25, 'Wind from the east', 'ae z14 w8 k-cyan');
    const row = (y, icon, name, l2, l3, c3) => R(8, y, 344, 68, 'k-card s-line', 10, ' stroke-width="1.2"') + icon
      + T(124, y + 24, name, 'z15 w8') + T(124, y + 44, l2, 'z14') + T(124, y + 61, l3, 'z14 ' + (c3 || 'k-muted'));
    b += row(36, L(100, 46, 100, 96, 's-ink', 2) + P('M100 48 L100 64 L40 59 L40 53 Z', 'k-amber'),
      'Wind sock', 'Large end into the wind', 'Swings in gusts');
    b += row(112, L(44, 146, 94, 146, 's-amber', 4) + L(96, 130, 96, 162, 's-amber', 5),
      'Wind tee', 'Crossbar into the wind', 'May be set by hand');
    b += row(188, P('M100 222 L44 204 L44 240 Z', 'k-amber'),
      'Tetrahedron', 'Points the way you land', 'Never read the wind from it', 'k-red');
    return { vb: [360, 264], body: b, alt: 'Three wind indicators, with the wind from the east. A wind sock: its large end points into the wind, and it swings in gusts. A wind tee: its crossbar points into the wind, but it may be set by hand. A tetrahedron: its small end points the way you land, and you never read the wind from it.' };
  }
  if (mode === 'circle') {
    b += R(0, 0, 360, 252, 'k-land');
    b += Ci(180, 118, 40, 'k-none s-amber', ' stroke-width="5" stroke-dasharray="12 8"');
    b += sock(198, 108, 40, 14);
    b += P('M132 118 H100 V96', 'k-none s-ink', ' stroke-width="5" stroke-linecap="square"');
    b += P('M228 118 H260 V96', 'k-none s-ink', ' stroke-width="5" stroke-linecap="square"');
    b += P('M46 28 V118 H94', 'k-none s-green', dash) + head(46, 76, 90, 'k-green', 10) + head(96, 118, 0, 'k-green', 10);
    b += T(54, 70, 'Base', 'z14 w8 k-green halo') + T(70, 110, 'Final', 'am z14 w8 k-green halo');
    b += T(100, 88, 'Runway 9', 'am z14 w8 halo') + T(260, 88, 'Runway 27', 'am z14 w8 halo');
    b += T(100, 150, 'Left turns', 'am z14 w7 k-green') + T(262, 150, 'Right turns', 'am z14 w7 k-amber');
    b += R(40, 190, 280, 16, 'k-slate', 2) + T(46, 203, '9', 'z14 w8 k-on') + T(314, 203, '27', 'ae z14 w8 k-on');
    b += T(180, 240, 'The short arm shows which way you turn', 'am z14 w7');
    return { vb: [360, 252], body: b, alt: 'A segmented circle beside runway 9 and 27, with a wind sock in the middle. An L-shaped traffic pattern indicator sits on each side. Each long arm runs along the runway and each short arm points north. Enlarged, the L for runway 9 becomes its base and final legs with left turns. For runway 27 the same north arm means right turns.' };
  }
  if (mode === 'entry') {
    b += R(0, 0, 360, 300, 'k-land');
    b += rw(110, 190, 140);
    b += P('M250 190 H300 V100 H70 V190 H106', 'k-none s-green', dash);
    b += head(140, 100, 180, 'k-green', 10) + head(70, 150, 90, 'k-green', 10) + head(108, 190, 0, 'k-green', 10);
    b += P('M176 296 V46 A30 30 0 0 1 236 46', 'k-none s-amber', ' stroke-width="2.2" stroke-dasharray="3 4"') + head(176, 250, 270, 'k-amber', 10);
    b += arrow(236, 46, 182, 100, 'sblue', 2.6, 10) + sprite('c172s-top', 212, 70, 24, 225);
    b += T(110, 92, 'Downwind', 'am z14 w8 k-green halo') + T(220, 94, '45 entry', 'z14 w8 k-sblue halo');
    b += T(166, 30, 'Descend, turn back', 'ae z14 k-amber halo');
    b += T(186, 236, 'Upwind side:', 'z14 w8 k-amber halo') + T(186, 254, 'cross 500 ft above', 'z14 k-amber halo');
    b += T(10, 250, 'Join level at', 'z14 w7 k-green') + T(10, 268, 'pattern altitude', 'z14 w7 k-green');
    return { vb: [360, 300], body: b, alt: 'Two ways to join a left pattern for runway 9. From the downwind side, fly a 45 degree entry that meets the downwind leg at midfield. From the upwind side, cross midfield at least 500 feet above pattern altitude, fly clear, descend, then turn back onto the same 45. Join level at pattern altitude.' };
  }
  /* mode 'legs' */
  b += R(0, 0, 360, 284, 'k-land');
  b += rw(110, 184, 140);
  b += P('M250 184 H290 V70 H60 V184 H106', 'k-none s-green', dash);
  b += head(290, 128, 270, 'k-green', 10) + head(170, 70, 180, 'k-green', 10) + head(60, 128, 90, 'k-green', 10) + head(108, 184, 0, 'k-green', 10);
  b += Ci(110, 70, 5, 'k-amber') + T(118, 92, 'Descend from here', 'z14 w7 k-amber halo');
  b += T(175, 62, 'Downwind, 1/2 to 1 mile out', 'am z14 w8 k-green halo');
  b += T(68, 132, 'Base', 'z14 w8 k-green halo') + T(282, 132, 'Crosswind', 'ae z14 w8 k-green halo') + T(83, 204, 'Final', 'am z14 w8 k-green halo');
  b += arrow(292, 184, 336, 140, 'sblue', 2.4, 10) + T(350, 214, 'Or leave on a 45', 'ae z14 w8 k-sblue halo');
  b += T(10, 240, 'Be on final at least 1/4 mile out', 'z14');
  b += T(10, 258, 'Turn crosswind past the runway end,', 'z14') + T(10, 276, 'within 300 ft of pattern altitude', 'z14');
  return { vb: [360, 284], body: b, alt: 'A left pattern for runway 9. Fly downwind 1/2 to 1 mile out at pattern altitude, and start down abeam the approach end. Turn base, then final, finishing the turn at least 1/4 mile out. After takeoff, turn crosswind past the runway end within 300 feet of pattern altitude, or leave straight out or on a 45 degree turn.' };
};
}
/* ---- content/school/_fig/ts_air.js ---- */
{
/* FIG.ts_air: thunderstorms, microbursts and wind shear (lesson thunderstorms-microbursts-and-wind-shear). Colours:
   green for wind that raises your airspeed, red for wind that cuts it, amber for rising warm air and the storm's
   hazards, light blue for cool sinking air and rain, the rest ink. Side views, not to scale.
   Modes: 'ask' (on final under a storm cell your airspeed jumps and you rise above the glide path: what next?),
   'solved' (the microburst: a headwind, then a downdraft and a tailwind that force you down short of the runway),
   'stages' (towering cumulus on updrafts, mature with both, dissipating on downdrafts), 'types' (single cell,
   multicell cluster, squall line), 'hazards' (turbulence out to 20 miles, the gust front up to 15 miles ahead, hail
   under the anvil, lightning), 'microburst' (the downdraft under a mile wide, up to 6,000 fpm, spreading out about
   2 1/2 miles), 'avoid' (a plan view: stay 20 miles from a severe storm, and radar images run up to 20 minutes old;
   an optional `foot` replaces that last line).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, what you see
   under a storm against what is there). */
FIG.ts_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  /* The scene shared by 'ask' and 'solved': a storm cell over the final approach, rain under it, the runway right. */
  const gy = x => 92 + (x - 16) * 0.394;
  const scene = () => {
    let s = R(0, 204, 360, 32, 'k-land') + L(0, 204, 360, 204, 's-ink', 1.6);
    s += L(290, 204, 356, 204, 's-ink', 5);
    s += P('M120 70 C110 48 132 26 160 32 C178 8 232 8 248 32 C276 28 300 48 290 70 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    for (const x of [176, 194, 212, 230, 248]) s += L(x, 76, x - 6, 200, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    s += L(16, gy(16), 296, 204, 's-muted', 1.6, ' stroke-dasharray="6 5"');
    s += T(16, 82, 'Glide path', 'z14 w7 k-muted');
    return s;
  };

  if (mode === 'ask') {
    b += scene();
    b += sprite('c172s-side', 112, 110, 52);
    b += arrow(64, 150, 64, 120, 'green', 2.4, 9);
    b += T(16, 172, 'Airspeed jumps', 'z14 w7 k-green');
    b += T(268, 150, '?', 'am z30 w8 k-amber');
    b += T(180, 228, 'A storm cell over a two mile final', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'An airplane on final approach flies toward a storm cell with rain falling under it. The airspeed suddenly jumps and the airplane rises above the dashed glide path. A question mark asks what comes next.' };
  }

  if (mode === 'solved') {
    b += scene();
    b += P('M16 92 C70 96 120 98 152 104 C192 112 226 156 256 204', 'k-none s-ink', ' fill="none" stroke-width="2.4"');
    b += arrow(206, 74, 206, 160, 'red', 4, 12);
    b += arrow(186, 190, 120, 190, 'green', 2.6, 10) + arrow(226, 190, 286, 190, 'red', 2.6, 10);
    const num = (x, y, n) => Ci(x, y, 10, 'k-card s-ink', ' stroke-width="1.4"') + T(x, y + 5, n, 'am z14 w8');
    b += num(96, 80, '1') + num(186, 120, '2') + num(246, 160, '3') + num(256, 222, '4');
    b += T(16, 186, 'Headwind', 'z14 w7 k-green');
    b += T(216, 110, 'Downdraft', 'z14 w7 k-red');
    b += T(352, 180, 'Tailwind', 'ae z14 w7 k-red');
    b += T(16, 228, 'Forced down short of the runway', 'z14 w7');
    return { vb: [360, 236], body: b, alt: 'The same approach through a microburst. First a headwind raises the airspeed and lifts the airplane above the path. Then a strong downdraft and a growing tailwind cut the airspeed, and the airplane sinks below the path and is forced down short of the runway.' };
  }

  if (mode === 'stages') {
    b += L(0, 188, 360, 188, 's-ink', 1.6);
    b += L(120, 28, 120, 182, 's-line', 1, ' stroke-dasharray="3 4"') + L(240, 28, 240, 182, 's-line', 1, ' stroke-dasharray="3 4"');
    b += T(180, 18, 'One cell lives about 30 minutes', 'am z14 w7');
    /* towering cumulus */
    b += P('M28 150 C22 120 36 90 46 74 C42 56 68 46 76 62 C90 72 98 120 92 150 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    b += arrow(50, 180, 50, 86, 'amber', 2.4, 9) + arrow(72, 180, 72, 96, 'amber', 2.4, 9);
    /* mature */
    b += P('M152 150 C144 120 156 80 164 56 L130 52 L140 40 L232 38 L222 52 L196 56 C204 80 216 120 208 150 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    b += arrow(166, 180, 166, 70, 'amber', 2.4, 9) + arrow(194, 70, 194, 182, 'sblue', 2.4, 9);
    for (const x of [180, 204]) b += L(x, 156, x - 4, 186, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    /* dissipating */
    b += P('M256 40 L350 38 L342 52 L320 54 C324 76 326 104 318 120 C306 128 290 128 280 120 C274 104 276 76 280 54 L262 52 Z', 'k-cloud s-line', ' stroke-width="1.2" opacity=".75"');
    b += arrow(288, 70, 288, 182, 'sblue', 2.4, 9) + arrow(312, 70, 312, 182, 'sblue', 2.4, 9);
    b += T(60, 206, 'Towering', 'am z14 w8') + T(60, 224, 'cumulus', 'am z14 w8') + T(60, 242, 'Updrafts', 'am z14 w7 k-amber');
    b += T(180, 206, 'Mature', 'am z14 w8') + T(180, 224, 'Rain or hail', 'am z14') + T(180, 242, 'Up and down', 'am z14 w7');
    b += T(300, 206, 'Dissipating', 'am z14 w8') + T(300, 224, 'Old anvil', 'am z14') + T(300, 242, 'Downdrafts', 'am z14 w7 k-sblue');
    return { vb: [360, 250], body: b, alt: 'The three stages of one thunderstorm cell, which lives about 30 minutes. In the towering cumulus stage, updrafts build the cloud. In the mature stage, rain or hail reaches the ground, a downdraft runs beside the updraft and an anvil spreads on top. In the dissipating stage, downdrafts take over and only an old anvil is left.' };
  }

  if (mode === 'types') {
    const card = x => R(x, 4, 112, 212, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += card(4) + card(124) + card(244);
    b += cloudAt(60, 82, 1.1);
    b += cloudAt(160, 70, .7) + cloudAt(198, 84, .85) + cloudAt(158, 110, .8) + cloudAt(204, 124, .6);
    b += L(256, 150, 344, 50, 's-blue', 2.4);
    b += cloudAt(274, 120, .55) + cloudAt(298, 94, .6) + cloudAt(322, 68, .55);
    b += T(60, 166, 'Single cell', 'am z15 w8') + T(60, 186, 'Rare, easy', 'am z14') + T(60, 204, 'to go around', 'am z14');
    b += T(180, 166, 'Multicell', 'am z15 w8') + T(180, 186, 'Lasts hours', 'am z14') + T(180, 204, 'A minefield', 'am z14');
    b += T(300, 166, 'Squall line', 'am z15 w8') + T(300, 186, 'Too long to', 'am z14') + T(300, 204, 'go around', 'am z14');
    return { vb: [360, 220], body: b, alt: 'Three kinds of thunderstorm. A single cell is rare and easy to fly around. A multicell cluster keeps making new cells for hours and is like a minefield. A squall line is a narrow band of storms, often along a cold front, too long to go around easily.' };
  }

  if (mode === 'hazards') {
    b += R(0, 200, 360, 14, 'k-land') + L(0, 200, 360, 200, 's-ink', 1.6);
    b += P('M62 150 C54 120 70 80 88 50 L40 46 L50 32 L330 30 L318 46 L156 50 C172 80 186 120 178 150 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    for (const x of [86, 106, 126, 146, 166]) b += L(x, 156, x - 6, 198, 's-sblue', 1.6, ' stroke-dasharray="4 4"');
    b += P('M164 200 C196 194 232 184 268 200 Z', 'k-sblo');
    b += R(232, 166, 54, 16, 'k-cloud s-line', 8, ' stroke-width="1.2"');
    b += arrow(176, 192, 258, 192, 'sblue', 2.4, 9);
    for (const [x, y] of [[296, 64], [314, 82], [304, 108], [320, 126], [310, 146], [326, 98]]) b += Ci(x, y, 3, 'k-sblue');
    b += P('M206 62 L194 92 L204 92 L192 124', 'k-none s-amber', ' fill="none" stroke-width="2.6" stroke-linejoin="round"');
    b += T(16, 20, 'Severe turbulence up to 20 mi out', 'z14 w7');
    b += T(212, 106, 'Lightning', 'z14 w7 k-amber');
    b += T(352, 172, 'Hail', 'ae z14 w7 k-sblue');
    b += T(180, 232, 'Gust front up to 15 mi ahead', 'am z14 w7');
    return { vb: [360, 240], body: b, alt: 'A mature thunderstorm from the side. Severe turbulence can reach 20 miles from a severe storm. Lightning flashes near the cloud, and hail falls from under the anvil, even in clear air. Cool air rushes out along the ground as a gust front, under a roll cloud, up to 15 miles ahead of the rain.' };
  }

  if (mode === 'microburst') {
    b += R(0, 200, 360, 14, 'k-land') + L(0, 200, 360, 200, 's-ink', 1.6);
    b += P('M40 52 C30 30 70 14 100 22 C130 0 230 0 260 22 C292 14 332 30 320 52 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    for (const x of [156, 170, 190, 204]) b += L(x, 58, x, 140, 's-sblue', 1.4, ' stroke-dasharray="4 4"');
    b += arrow(180, 58, 180, 150, 'red', 5, 14);
    b += P('M166 152 C152 180 120 188 70 188', 'k-none s-red', ' fill="none" stroke-width="3"') + head(58, 188, 180, 'k-red', 12);
    b += P('M194 152 C208 180 240 188 290 188', 'k-none s-red', ' fill="none" stroke-width="3"') + head(302, 188, 0, 'k-red', 12);
    b += dim(150, 96, 210, 96, 'ink', 1.6);
    b += T(142, 101, 'Under 1 mile', 'ae z14 w7');
    b += T(220, 130, 'Up to 6,000 fpm', 'z14 w7 k-red');
    b += T(16, 172, 'Up to 45 kt', 'z14 w7 k-red');
    b += dim(58, 226, 302, 226, 'ink', 1.6);
    b += T(180, 246, 'Outflow about 2 1/2 miles across', 'am z14 w7');
    return { vb: [360, 254], body: b, alt: 'A microburst from the side. A downdraft less than a mile wide falls from the cloud at up to 6,000 feet per minute. Near the ground it spreads out in all directions, with winds up to 45 knots, across about 2 1/2 miles.' };
  }

  if (mode === 'avoid') {
    b += Ci(180, 110, 80, 'k-none s-amber', ' fill="none" stroke-width="1.8" stroke-dasharray="6 5"');
    b += Ci(180, 110, 28, 'k-redlo s-red', ' stroke-width="1.6"') + Ci(180, 110, 12, 'k-red');
    b += L(208, 110, 260, 110, 's-amber', 1.6);
    b += T(226, 104, '20 mi', 'z14 w7 k-amber');
    b += P('M16 150 C40 200 120 204 180 204 C240 204 320 200 344 150', 'k-none s-green', ' fill="none" stroke-width="2.4"');
    b += sprite('c172s-top', 72, 192, 26, 70);
    b += T(180, 20, 'Severe storm, stay 20 miles clear', 'am z14 w7');
    b += T(180, 234, f.foot || 'Radar images run up to 20 minutes old', 'am z14 w7');
    return { vb: [360, 242], body: b, alt: 'A plan view of a severe storm on radar with a dashed ring 20 miles out. The route bends around the outside of the ring. ' + (f.foot ? 'Datalink radar can be 15 to 20 minutes older than shown, so it is' : 'Datalink radar images can be 15 to 20 minutes old, so they are') + ' for planning a route well clear, not for threading through.' };
  }

  /* 'trap': what you see under a storm against what is there. */
  b += R(8, 8, 168, 208, 'k-card s-line', 10, ' stroke-width="1.2"') + R(184, 8, 168, 208, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'What you see', 'am z15 w8');
  b += P('M24 76 C20 60 40 48 60 54 C72 40 112 40 122 54 C144 50 162 62 156 76 Z', 'k-cloud s-line', ' stroke-width="1"');
  b += L(20, 120, 164, 120, 's-ink', 1.6) + L(30, 98, 150, 98, 's-muted', 1.6, ' stroke-dasharray="4 5"');
  b += T(92, 150, 'Light under the base', 'am z14') + T(92, 172, 'A clear view through', 'am z14') + T(92, 194, 'Looks calm', 'am z14');
  b += T(268, 34, 'What is there', 'am z15 w8 k-red');
  b += P('M200 76 C196 60 216 48 236 54 C248 40 288 40 298 54 C320 50 338 62 332 76 Z', 'k-cloud s-line', ' stroke-width="1"');
  b += L(196, 120, 340, 120, 's-ink', 1.6);
  b += arrow(268, 80, 268, 112, 'red', 3, 9) + arrow(262, 116, 222, 116, 'red', 2, 7) + arrow(274, 116, 314, 116, 'red', 2, 7);
  b += T(268, 150, 'Turbulence', 'am z14') + T(268, 172, 'Wind shear', 'am z14') + T(268, 194, 'A hidden microburst', 'am z14');
  return { vb: [360, 224], body: b, alt: 'Two cards. Under a storm you may see light under the base and a clear view to the other side, so it looks calm. What is there is turbulence, wind shear and perhaps a microburst slamming down and spreading out.' };
};
}
/* ---- content/school/_fig/tx_air.js ---- */
{
/* FIG.tx_air: taxiing, hot spots and runway incursions (lesson taxiing-hot-spots-and-runway-incursions). The pavement,
   the yellow holding markings and the red holding position sign keep their real colours in both themes (inline fills).
   Modes: 'ask' (top view: ground clears Cessna 4RT to runway 31 via Bravo, holding short of runway 35; Bravo crosses
   runway 35 inside a hot spot, and the airplane nears the holding marking: what now?), 'solved' (stopped before the
   solid lines, crossing only when cleared), 'plan' (an airport diagram with the taxi route traced from the ramp to
   runway 27 and the hot spot where the route crosses runway 36), 'read' (what to read back from a taxi clearance),
   'hold' (the holding marking seen entering a runway, solid lines first, and leaving it, dashed lines first), 'lights'
   (which lights, from before taxi to the takeoff clearance), 'incursion' (the three areas behind runway incursions and
   the share caused by pilots). */
FIG.tx_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  const PAVE = 'fill:#3B4252', WHITE = 'fill:#F8FAFC', RED = 'fill:#C8102E';
  const pave = (x, y, w, h) => R(x, y, w, h, 'k-none', 0, ` style="${PAVE}"`);
  const yline = (x1, y1, x2, y2, w, dash) => L(x1, y1, x2, y2, 'k-none', w, ` style="stroke:#FACC15"${dash ? ` stroke-dasharray="${dash}"` : ''}`);
  const sign = (x, y, w, h, t) => R(x, y, w, h, 'k-none', 3, ` style="${RED}"`) + T(x + w / 2, y + h / 2 + 5, t, 'am z15 w8', ` style="${WHITE}"`);
  /* A holding marking across a taxiway from x1 to x2, its top line at y, lines g apart. `up`: an airplane coming up
     from below meets the solid pair first (entering the runway above); otherwise the dashed pair comes first. */
  const holdMark = (x1, x2, y, g, up) => {
    const d = [0, 1].map(i => yline(x1, y + i * g + (up ? 0 : 2 * g), x2, y + i * g + (up ? 0 : 2 * g), 2.4, '6 5')).join('');
    const s = [0, 1].map(i => yline(x1, y + i * g + (up ? 2 * g : 0), x2, y + i * g + (up ? 2 * g : 0), 2.8)).join('');
    return d + s;
  };
  const card = (x, y, w, h, line) => R(x, y, w, h, 'k-card ' + (line || 's-line'), 10, ' stroke-width="1.2"');

  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 66, 360, 204, 'k-land');
    b += card(8, 8, 344, 50);
    b += T(20, 27, 'Ground', 'z14 w8 k-sblue') + T(78, 27, 'Cessna 4RT, runway 31, taxi via Bravo,', 'z14');
    b += T(78, 46, 'hold short of runway 35.', 'z14');
    b += pave(150, 66, 60, 204) + pave(0, 100, 360, 40);
    b += L(0, 120, 360, 120, 'k-none', 2, ' style="stroke:#F8FAFC" stroke-dasharray="18 12"');
    b += T(14, 94, 'Runway 35', 'z14 w8 halo');
    b += yline(180, 172, 180, 270, 2.2) + yline(180, 66, 180, 100, 2.2);
    b += T(220, 84, 'To runway 31', 'z14 w7 halo');
    b += holdMark(150, 210, 146, 6, true);
    b += sign(88, 146, 54, 22, '35');
    b += `<ellipse cx="180" cy="120" rx="58" ry="40" fill="none" stroke-width="2.2" stroke-dasharray="5 4" style="stroke:#EF4444"/>`;
    b += T(296, 166, 'Hot spot', 'am z14 w8 k-red halo');
    if (mode === 'ask') {
      b += sprite('c172s-top', 180, 236, 40, 0);
      b += T(74, 222, 'At the hold line,', 'am z15 w8') + T(74, 242, 'what now?', 'am z15 w8');
      return { vb: [360, 270], body: b, alt: 'Top view. Ground says: Cessna 4RT, runway 31, taxi via Bravo, hold short of runway 35. Taxiway Bravo crosses runway 35 on its way to runway 31, and the crossing is circled as a hot spot. Your airplane nears the holding marking for runway 35, solid yellow lines first, with a red 35 sign beside it. At the hold line, what now?' };
    }
    b += sprite('c172s-top', 180, 192, 40, 0);
    b += T(74, 214, 'Stop before', 'am z15 w8 k-green') + T(74, 234, 'the solid lines', 'am z15 w8 k-green');
    b += T(290, 214, 'Cross only', 'am z14 w7') + T(290, 232, 'when cleared', 'am z14 w7');
    return { vb: [360, 270], body: b, alt: 'The same taxiway, solved. The airplane has stopped with no part of it past the first solid yellow line. It waits there until ATC clears it to cross runway 35.' };
  }

  if (mode === 'plan') {
    b += R(0, 0, 360, 240, 'k-land');
    b += pave(20, 92, 320, 26) + T(30, 110, '9', 'z14 w8', ` style="${WHITE}"`) + T(330, 110, '27', 'ae z14 w8', ` style="${WHITE}"`);
    b += pave(232, 10, 26, 200) + T(245, 28, '36', 'am z14 w8', ` style="${WHITE}"`);
    b += R(20, 160, 320, 10, 'k-slate', 2);
    b += R(330, 118, 10, 46, 'k-slate', 2);
    b += R(20, 186, 80, 44, 'k-card s-line', 6, ' stroke-width="1.2"') + T(60, 213, 'Ramp', 'am z14 w8');
    b += P('M60 186 V165 H335 V124', 'k-none s-green', ' stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"');
    b += Ci(245, 165, 22, 'k-none', ' stroke-width="2.2" stroke-dasharray="5 4" style="stroke:#EF4444"');
    /* `clear`: the Hot spot label below and right of its circle, clear of Your route (the review's F2, 12-17). */
    b += f.clear ? T(272, 206, 'Hot spot', 'z14 w8 k-red halo') : T(206, 150, 'Hot spot', 'ae z14 w8 k-red halo');
    b += T(140, 152, 'Your route', 'am z14 w8 k-green halo');
    b += T(20, 40, 'Diagram out,', 'z15 w8') + T(20, 60, 'route traced', 'z15 w8');
    return { vb: [360, 240], body: b, alt: 'An airport diagram with runway 9-27 and runway 36 crossing it. A green line traces your taxi route from the ramp along the parallel taxiway to the end of runway 27. Where the route crosses runway 36, a dashed red circle marks a hot spot. Keep the diagram out with your route traced.' };
  }

  if (mode === 'read') {
    const rows = [['The runway assignment', 'runway 31'], ['A clearance to enter', 'a specific runway'], ['Hold short of', 'every one, word for word'], ['Line up and wait', 'with the runway'], ['Your call sign', 'every readback']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 42;
      b += card(8, y, 344, 36);
      b += T(22, y + 23, k, 'z15 w8') + T(340, y + 23, v, 'ae z14 k-muted');
    });
    b += T(180, 236, 'ATC must get your hold short readback', 'am z14 w7');
    return { vb: [360, 248], body: b, alt: 'Five rows of what to read back from a taxi clearance. The runway assignment, such as runway 31. Any clearance to enter a specific runway. Every hold short instruction, word for word. A line up and wait instruction, with its runway. Your call sign, in every readback. ATC must get your readback of every hold short instruction.' };
  }

  if (mode === 'hold') {
    const panel = (x, up, h1, h2, h3, col) => {
      let c = pave(x, 8, 166, 34) + T(x + 83, 30, 'Runway', 'am z14 w8', ` style="${WHITE}"`);
      c += pave(x + 53, 42, 60, 132);
      c += holdMark(x + 53, x + 113, 56, 6, true);
      c += sprite('c172s-top', x + 83, 100, 34, up ? 180 : 0);
      c += T(x + 83, 196, h1, `am z15 w8 k-${col}`) + T(x + 83, 216, h2, 'am z14') + T(x + 83, 234, h3, 'am z14');
      return c;
    };
    b += R(0, 0, 360, 246, 'k-land');
    b += panel(4, false, 'Entering', 'Stop before the', 'solid lines', 'amber');
    b += panel(190, true, 'Leaving', 'Cross both lines', 'to be clear', 'green');
    return { vb: [360, 246], body: b, alt: 'Two top views of the same holding marking. On the left, entering: the airplane comes up the taxiway, meets the two solid yellow lines first, and stops before them until cleared. On the right, leaving the runway: the airplane meets the two dashed lines first and must cross both the dashed and the solid lines to be clear. No clearance is needed to cross them when leaving.' };
  }

  if (mode === 'lights') {
    const rows = [['Before taxi', 'Nav and anti-collision'], ['Moving', 'Taxi light on'], ['Stopped or yielding', 'Taxi light off'], ['On or across a runway', 'All exterior lights'], ['Line up and wait', 'All but landing lights'], ['Takeoff clearance', 'Landing lights on']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 36;
      b += card(8, y, 344, 30);
      b += T(22, y + 20, k, 'z14 w8') + T(340, y + 20, v, 'ae z14 k-sblue w7');
    });
    b += T(180, 238, 'Strobes off if they dazzle others', 'am z14 w7');
    return { vb: [360, 248], body: b, alt: 'Six rows of which lights to use. Before taxi, navigation, position and anti-collision lights. Moving, the taxi light on. Stopped or yielding, the taxi light off. On or across any runway, all exterior lights. Line up and wait, all lights except the landing lights. At the takeoff clearance, the landing lights on. Turn strobes off if they would dazzle other pilots or ground crew.' };
  }

  /* mode 'incursion' */
  const areas = [['Communications', 'Read back, ask, say unable'], ['Airport knowledge', 'Diagram, hot spots, signs'], ['Flight deck procedures', 'Heads up, checklists stopped']];
  areas.forEach(([k, v], i) => {
    const y = 8 + i * 54;
    b += card(8, y, 344, 46);
    b += Ci(30, y + 23, 12, 'k-acc') + T(30, y + 28, String(i + 1), 'am z14 w8 k-on');
    b += T(52, y + 20, k, 'z15 w8') + T(52, y + 38, v, 'z14 k-muted');
  });
  b += card(8, 176, 344, 48, 's-amber');
  b += T(180, 196, 'About 65% of runway incursions', 'am z14 w8 k-amber') + T(180, 214, 'are caused by pilots', 'am z14 w8 k-amber');
  return { vb: [360, 232], body: b, alt: 'Three numbered cards for the three major areas behind runway incursions. One, communications: read back, ask, and say unable. Two, airport knowledge: the diagram, hot spots and signs. Three, flight deck procedures: heads up, with checklists done while stopped. Below, about 65 percent of runway incursions are caused by pilots.' };
};
}
/* ---- content/school/_fig/vm_air.js ---- */
{
/* FIG.vm_air: VFR weather minimums (lesson vfr-weather-minimums). Modes: 'ask' (side view, the airplane cruising in
   Class E at 6,500 ft MSL by day, cloud bases ahead at 6,800 ft MSL), 'solved' (the same, with the 500 ft gap below the
   bases and the airplane at 6,300 ft), 'high' (Class E below and at or above 10,000 ft MSL, side by side), 'classg'
   (Class G in three bands: 1,200 ft AGL or less, above it, and at or above 10,000 ft MSL), 'surface' (a surface area,
   with the 1,000 ft ceiling and 3 SM ground visibility), 'trap' (flight visibility beside ground visibility). */
FIG.vm_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  if (mode === 'ask' || mode === 'solved') {
    const Y = a => 240 - (a - 5500) * .12;
    const yb = Y(6800);
    for (const [x, y] of [[226, yb - 10], [292, yb - 12], [334, yb - 10], [258, yb - 34], [318, yb - 36]]) b += cloudAt(x, y, 1, 'k-cloud s-line');
    b += L(186, yb, 360, yb, 's-muted', 1.6, ' stroke-dasharray="6 4"');
    b += T(178, yb + 5, 'Bases 6,800 ft MSL', 'ae z14 w7 halo hl');
    b += R(8, 8, 172, 50, 'k-card s-line', 8, ' stroke-width="1.2"');
    b += T(18, 28, 'Class E, by day', 'z15 w8') + T(18, 48, 'Visibility 10 SM', 'z14 k-muted');
    if (mode === 'ask') {
      b += L(126, Y(6500), 360, Y(6500), 's-ink', 1.6, ' stroke-dasharray="5 5" opacity=".7"');
      b += sprite('c172s-side', 90, Y(6500), 70);
      b += T(90, Y(6500) + 34, 'You, 6,500 ft MSL', 'am z14 w7 halo hl');
      b += dim(300, yb, 300, Y(6500), 'amber', 2) + T(292, Y(6500) - 6, '300 ft', 'ae z14 w8 k-amber halo');
      b += T(340, Y(6500) + 30, '?', 'am z30 w8 k-amber');
      b += T(180, 258, 'Can you keep 6,500 ft under these bases?', 'am z14 w7');
      return { vb: [360, 270], body: b, alt: 'Side view by day in Class E with 10 statute miles of visibility. The airplane cruises at 6,500 feet MSL. Ahead, cloud bases sit at 6,800 feet MSL, only 300 feet above its altitude.' };
    }
    b += R(186, yb, 174, Y(6300) - yb, 'k-greenlo');
    b += dim(300, yb, 300, Y(6300), 'green', 2) + T(292, yb + 44, '500 ft', 'ae z15 w8 k-green halo');
    b += P(`M20 ${Y(6500)} C70 ${Y(6500)} 90 ${Y(6300)} 140 ${Y(6300)} H360`, 'k-none s-green', ' stroke-width="2" stroke-dasharray="6 4"');
    b += sprite('c172s-side', 150, Y(6300), 70);
    b += T(150, Y(6300) + 34, '6,300 ft MSL or lower', 'am z14 w8 k-green halo hl');
    b += T(180, 258, 'Stay at least 500 ft below the bases', 'am z14 w8 k-green');
    return { vb: [360, 270], body: b, alt: 'The same side view, solved. A green band marks the 500 feet below the cloud bases at 6,800 feet MSL. The airplane descends below the band and levels at 6,300 feet MSL.' };
  }
  if (mode === 'high') {
    const card = (x, t1, t2, vis, rows, foot, col) => {
      let c = R(x, 8, 166, 196, 'k-card s-line', 10, ' stroke-width="1.2"');
      c += T(x + 83, 32, t1, 'am z15 w8') + T(x + 83, 52, t2, 'am z15 w8');
      c += T(x + 83, 92, vis, `am z30 w8 k-${col}`) + T(x + 83, 112, 'visibility', 'am z14 k-muted');
      rows.forEach(([t, hi], i) => { c += T(x + 83, 140 + i * 20, t, `am z14 w7${hi ? ' k-amber' : ''}`); });
      c += T(x + 83, 196, foot, 'am z14 k-muted');
      return c;
    };
    b += card(8, 'Class E below', '10,000 ft MSL', '3 SM', [['500 ft below', 0], ['1,000 ft above', 0], ['2,000 ft sideways', 0]], 'Same in C and D', 'green');
    b += card(186, 'Class E at or above', '10,000 ft MSL', '5 SM', [['1,000 ft below', 1], ['1,000 ft above', 0], ['1 SM sideways', 1]], 'Day or night', 'amber');
    b += T(180, 232, 'Class G above 1,200 ft AGL matches', 'am z14 k-muted') + T(180, 250, 'at 10,000 ft MSL and up', 'am z14 k-muted');
    return { vb: [360, 260], body: b, alt: 'Two cards. Below 10,000 feet MSL, Class E needs 3 statute miles, 500 feet below clouds, 1,000 feet above and 2,000 feet sideways, the same as Class C and D. At or above 10,000 feet MSL it needs 5 statute miles, 1,000 feet below, 1,000 feet above and 1 statute mile sideways, with the changed values in amber.' };
  }
  if (mode === 'classg') {
    b += P('M0 80 H360 V170 L340 164 L300 124 L240 196 H0 Z', 'k-classg');
    b += P('M0 196 H240 L300 124 L340 164 L360 170 V236 L340 230 L300 190 L240 262 H0 Z', 'k-greenlo');
    b += P('M0 262 H240 L300 190 L340 230 L360 236 V300 H0 Z', 'k-land');
    b += L(0, 80, 360, 80, 's-ink', 1.8, ' stroke-dasharray="7 5"');
    b += P('M0 196 H240 L300 124 L340 164 L360 170', 'k-none s-green', ' stroke-width="2" stroke-dasharray="6 4"');
    b += T(10, 24, 'At or above 10,000 ft MSL', 'z15 w8') + T(352, 24, 'Class G', 'ae z16 w8 k-green');
    b += T(10, 44, '5 SM, 1,000 ft below, 1,000 ft above,', 'z14 k-muted') + T(10, 62, '1 SM sideways, day or night', 'z14 k-muted');
    b += T(352, 72, '10,000 ft MSL', 'ae z14 w7');
    b += T(10, 106, 'More than 1,200 ft AGL', 'z15 w8') + T(10, 126, 'Day 1 SM, night 3 SM', 'z14 w7');
    b += T(10, 146, '500 ft below, 1,000 ft above,', 'z14 k-muted') + T(10, 164, '2,000 ft sideways', 'z14 k-muted');
    b += T(234, 190, '1,200 ft AGL', 'ae z14 w7 k-green');
    b += T(10, 218, '1,200 ft AGL or less', 'z15 w8') + T(10, 236, 'Day: 1 SM, clear of clouds', 'z14 w7') + T(10, 254, 'Night: 3 SM, cloud distances', 'z14 k-muted');
    b += sprite('c172s-side', 304, 102, 52);
    b += T(352, 292, 'Not to scale', 'ae z14 k-muted');
    return { vb: [360, 300], body: b, alt: 'Side view of Class G, not to scale. A dashed green line follows the terrain 1,200 feet above it. Below the line, by day you need 1 statute mile and clear of clouds, and at night 3 miles with cloud distances. Above it, by day 1 mile and at night 3 miles, with 500 feet below, 1,000 above and 2,000 sideways. At or above 10,000 feet MSL you need 5 miles, 1,000 feet below and above and 1 mile sideways.' };
  }
  if (mode === 'surface') {
    b += R(0, 220, 360, 40, 'k-land') + L(0, 220, 360, 220, 's-ink', 2);
    for (const x of [44, 108, 172, 236, 300]) b += cloudAt(x, 80, 1, 'k-cloud s-line');
    b += L(0, 90, 360, 90, 's-muted', 1.4, ' stroke-dasharray="6 4"');
    b += L(60, 220, 60, 96, 's-sblue', 2.2, ' stroke-dasharray="7 5"') + L(300, 220, 300, 96, 's-sblue', 2.2, ' stroke-dasharray="7 5"');
    b += T(180, 20, 'Surface area (B, C, D or E)', 'am z14 w8 k-sblue');
    b += T(180, 42, 'Lowest broken or overcast layer', 'am z14 w7');
    b += dim(220, 90, 220, 220, 'green', 2) + T(228, 150, 'At least', 'z14 w7 k-green halo') + T(228, 170, '1,000 ft', 'z15 w8 k-green halo');
    b += R(80, 215, 120, 5, 'k-ink', 2);
    b += sprite('c172s-side', 140, 176, 60, -10);
    b += T(180, 246, 'Ground visibility at least 3 SM', 'am z14 w8');
    return { vb: [360, 260], body: b, alt: 'Side view of a surface area, its dashed blue walls reaching up from the ground. An airplane climbs out from the runway under a broken or overcast layer. A green line marks a ceiling of at least 1,000 feet, and the ground note asks for at least 3 statute miles of ground visibility.' };
  }
  /* mode 'trap' */
  b += R(8, 8, 166, 184, 'k-card s-line', 10, ' stroke-width="1.2"') + R(186, 8, 166, 184, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(91, 34, 'Flight visibility', 'am z15 w8');
  b += sprite('c172s-side', 56, 96, 56);
  b += arrow(90, 96, 164, 96, 'green', 2.4, 10);
  b += T(91, 148, 'From the cockpit,', 'am z14 w7') + T(91, 168, 'in flight', 'am z14 k-muted');
  b += T(269, 34, 'Ground visibility', 'am z15 w8');
  b += R(226, 54, 86, 30, 'k-card s-green', 6, ' stroke-width="1.6"') + T(269, 75, '3 SM', 'am z15 w8 k-green');
  b += R(206, 106, 126, 8, 'k-ink', 2);
  b += T(269, 148, 'Reported at', 'am z14 w7') + T(269, 168, 'the airport', 'am z14 k-muted');
  return { vb: [360, 200], body: b, alt: 'Two cards. Flight visibility is judged forward from the cockpit of an airplane in flight. Ground visibility is a report of 3 statute miles at the airport, drawn above a runway.' };
};
}
/* ---- content/school/_fig/vs_asi.js ---- */
{
/* FIG.vs_asi: the airspeed indicator and the V-speeds (lesson airspeed-indicator-and-v-speeds), built up one part at a
   time. Colours: green pitot (ram) pressure, the green arc and the speed with margin, sblue static pressure and VY,
   amber the yellow arc, caution and the question, red the red line, the white arc a card with an ink outline (never a
   white stroke, which vanishes in the light theme), the rest ink. Modes: 'ask' (VA 100 knots heavy, and a question mark
   for the same airplane light, PHAK 8-10), 'solved' (about 90 knots light), 'pitot' (PHAK Figure 8-7 in parts: the
   pitot line into the diaphragm, the static port into the case, the needle linked to the diaphragm), 'speeds' (IAS to
   CAS to TAS to groundspeed, with what each step corrects for and the 2 percent rule of thumb), 'arcs' (PHAK Figure
   8-8's colour code on a dial with no numbers: the white arc VS0 to VFE, the green arc VS1 to VNO, the yellow arc to
   the red line at VNE), 'limits' (the limits not marked on the face, and VX against VY over an obstacle), 'rough'
   (below VA the airplane stalls before the limit load, above it a gust can overload it, VNE set for smooth air). The
   trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (the same indicated airspeed at
   sea level and at a high field, the true airspeed higher). Bars and dials carry no numbers the pack does not give. */
FIG.vs_asi = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const rad = d => d * Math.PI / 180;
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.4"');
  /* A point on a dial: deg clockwise from straight up. */
  const pol = (cx, cy, r, deg) => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
  /* An annular band from a1 to a2 degrees between radii r1 and r2. */
  const band = (cx, cy, r1, r2, a1, a2, cls) => {
    const lg = a2 - a1 > 180 ? 1 : 0, [x1, y1] = pol(cx, cy, r2, a1), [x2, y2] = pol(cx, cy, r2, a2), [x3, y3] = pol(cx, cy, r1, a2), [x4, y4] = pol(cx, cy, r1, a1);
    return P(`M${f1(x1)} ${f1(y1)} A${r2} ${r2} 0 ${lg} 1 ${f1(x2)} ${f1(y2)} L${f1(x3)} ${f1(y3)} A${r1} ${r1} 0 ${lg} 0 ${f1(x4)} ${f1(y4)} Z`, cls, ' stroke-width="1.4"');
  };

  if (mode === 'ask' || mode === 'solved') {
    const ask = mode === 'ask';
    b += card(8, 10, 166, 124);
    b += card(186, 10, 166, 124, ask ? 'k-card s-amber' : 'k-card s-green');
    b += T(91, 36, 'Loaded heavy', 'am z15 w8') + T(269, 36, 'Loaded light', 'am z15 w8');
    [[24, 3], [202, 1]].forEach(([x, n]) => { for (let i = 0; i < 3; i++) b += R(x + 40 + i * 30, 52, 24, 22, i < n ? 'k-mutedlo s-muted' : 'k-none s-line', 4, ` stroke-width="1.4"${i < n ? '' : ' stroke-dasharray="4 3"'}`); });
    b += T(91, 114, 'VA 100 kt', 'am z22 w8');
    b += T(269, 114, ask ? 'VA ?' : 'VA 90 kt', 'am z22 w8 ' + (ask ? 'k-amber' : 'k-green'));
    if (ask) {
      b += R(8, 148, 344, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"') + T(180, 173, 'Light airplane, rough air: what speed?', 'am z14 w8');
      return { vb: [360, 198], body: b, alt: 'The same airplane loaded two ways. Loaded heavy, its maneuvering speed VA is 100 knots. Loaded light, its VA is a question mark, and the question asks what speed to fly into rough air.' };
    }
    b += R(8, 148, 344, 40, 'k-greenlo s-green', 10, ' stroke-width="1.6"') + T(180, 173, 'Lighter airplane, lower VA', 'am z15 w8');
    return { vb: [360, 198], body: b, alt: 'The same airplane loaded two ways. Loaded heavy, VA is 100 knots. Loaded light, VA is only about 90 knots. A lighter airplane has a lower maneuvering speed.' };
  }

  if (mode === 'pitot') {
    b += R(150, 40, 194, 130, 'k-sblo s-sblue', 14, ' stroke-width="1.8"');
    b += T(247, 30, 'The case holds static air', 'am z14 w7 k-muted');
    b += R(170, 80, 48, 52, 'k-greenlo s-green', 18, ' stroke-width="2"') + T(194, 154, 'Diaphragm', 'am z14 w8');
    b += L(218, 106, 262, 106, 's-ink', 2) + Ci(290, 106, 32, 'k-card s-ink', ' stroke-width="1.8"');
    for (let d = -120; d <= 120; d += 40) { const [a, c] = pol(290, 106, 30, d), [e, h] = pol(290, 106, 24, d); b += L(a, c, e, h, 's-ink', 1.6); }
    const [nx, ny] = pol(290, 106, 24, 40);
    b += L(290, 106, nx, ny, 's-ink', 2.6, ' stroke-linecap="round"') + Ci(290, 106, 3.5, 'k-ink');
    b += R(34, 99, 28, 14, 'k-card s-ink', 4, ' stroke-width="1.6"') + L(62, 106, 170, 106, 's-green', 4);
    b += arrow(4, 106, 30, 106, 'green', 2.4, 8);
    b += T(14, 88, 'Pitot: ram air', 'z14 w8 k-green');
    b += Ci(24, 200, 6, 'k-card s-sblue', ' stroke-width="2"') + L(30, 200, 200, 200, 's-sblue', 4) + L(200, 200, 200, 170, 's-sblue', 4);
    b += T(36, 190, 'Static port: still air', 'z14 w8 k-sblue');
    return { vb: [360, 214], body: b, alt: 'Inside the airspeed indicator. A pitot line carries ram air into a diaphragm. A static line from the static port fills the case around the diaphragm with still air. As the diaphragm expands, a linkage turns the needle on the dial.' };
  }

  if (mode === 'speeds') {
    const rows = [['Indicated, IAS', 'k-card s-ink'], ['Calibrated, CAS', 'k-card s-ink'], ['True, TAS', 'k-card s-ink'], ['Groundspeed, GS', 'k-card s-ink']];
    const notes = [['Fix instrument and', 'installation error'], ['Fix altitude and', 'temperature'], ['Adjust for the wind']];
    rows.forEach(([t, cls], i) => {
      const y = 10 + i * 62;
      b += R(12, y, 156, 36, cls, 8, ' stroke-width="1.6"') + T(90, y + 23, t, 'am z14 w8');
      if (i < 3) {
        b += arrow(90, y + 38, 90, y + 60, 'ink', 2.2, 8);
        notes[i].forEach((ln, k) => { b += T(180, y + 49 + k * 16 - (notes[i].length - 1) * 8 + 5, ln, 'z14 k-muted'); });
      }
    });
    b += T(180, 258, 'TAS rises about 2% per 1,000 feet', 'am z14 w8');
    b += T(180, 278, '100 kt CAS at 5,000 feet: about 110 kt TAS', 'am z14 k-muted');
    return { vb: [360, 290], body: b, alt: 'Four boxes from top to bottom. Indicated airspeed, corrected for instrument and installation error, gives calibrated airspeed. Corrected for altitude and temperature, that gives true airspeed. Adjusted for the wind, that gives groundspeed. True airspeed rises about 2 percent per 1,000 feet, so 100 knots calibrated at 5,000 feet is about 110 knots true.' };
  }

  if (mode === 'arcs') {
    const cx = 180, cy = 100, ang = v => 20 + v * 1.55, V = { s0: 40, s1: 48, fe: 85, no: 128, ne: 160 };
    b += Ci(cx, cy, 80, 'k-card s-ink', ' stroke-width="2"');
    for (let v = 0; v <= 180; v += 20) { const [a, c] = pol(cx, cy, 78, ang(v)), [e, h] = pol(cx, cy, 71, ang(v)); b += L(a, c, e, h, 's-ink', 1.6); }
    b += band(cx, cy, 50, 57, ang(V.s0), ang(V.fe), 'k-card s-ink');
    b += band(cx, cy, 59, 66, ang(V.s1), ang(V.no), 'k-green s-green');
    b += band(cx, cy, 59, 66, ang(V.no), ang(V.ne), 'k-amber s-amber');
    const [r1x, r1y] = pol(cx, cy, 48, ang(V.ne)), [r2x, r2y] = pol(cx, cy, 70, ang(V.ne));
    b += L(r1x, r1y, r2x, r2y, 's-red', 3.4);
    b += T(cx, cy + 5, 'AIRSPEED', 'am z14 w7 k-muted');
    const lab = (v, t, cls) => { const [x, y] = pol(cx, cy, 92, ang(v)); return T(x, y + 5, t, (cls ? cls + ' ' : '') + 'z14 w8'); };
    b += lab(V.s0, 'VS0') + lab(V.s1, 'VS1') + lab(V.fe, 'VFE') + lab(V.no, 'VNO', 'ae') + lab(V.ne, 'VNE', 'ae');
    const leg = [['k-card s-ink', 'White arc: flap range, VS0 to VFE'], ['k-green s-green', 'Green arc: normal range, VS1 to VNO'], ['k-amber s-amber', 'Yellow arc: caution, smooth air only'], ['k-red s-red', 'Red line: VNE, never exceed']];
    leg.forEach(([cls, t], i) => { const y = 208 + i * 22; b += R(14, y - 11, 20, 12, cls, 3, ' stroke-width="1.4"') + T(42, y, t, 'z14'); });
    return { vb: [360, 284], body: b, alt: 'An airspeed indicator with its colour code and no numbers. The white arc runs from VS0 to VFE, the flap operating range. The green arc runs from VS1 to VNO, the normal operating range. The yellow arc runs from VNO to the red line, the caution range for smooth air only. The red line marks VNE, the never-exceed speed.' };
  }

  if (mode === 'limits') {
    b += card(8, 8, 156, 194);
    b += T(20, 32, 'Not on the dial', 'z15 w8');
    [['VA', 'maneuvering'], ['VLO', 'gear moving'], ['VLE', 'gear down'], ['VX', 'best angle'], ['VY', 'best rate']].forEach(([c, t], i) => {
      const y = 62 + i * 24;
      b += T(20, y, c, 'z14 w8 mono') + T(60, y, t, 'z14');
    });
    b += T(20, 188, 'Placards, AFM/POH', 'z14 w7 k-muted');
    b += T(178, 24, 'VX: steepest climb', 'z14 w8 k-green') + T(178, 44, 'VY: best rate', 'z14 w8 k-sblue');
    b += L(172, 184, 352, 184, 's-ink', 2) + L(176, 184, 236, 184, 's-ink', 6);
    b += L(280, 184, 280, 160, 's-muted', 3) + Ci(280, 148, 14, 'k-mutedlo s-muted', ' stroke-width="1.6"');
    b += arrow(236, 184, 300, 70, 'green', 2.6, 9);
    b += arrow(236, 184, 350, 124, 'sblue', 2.6, 9, '6 4');
    return { vb: [360, 210], body: b, alt: 'Left, the limits not marked on the airspeed indicator, found on placards and in the AFM or POH: VA maneuvering speed, VLO for moving the gear, VLE with the gear down, VX best angle and VY best rate. Right, from a runway, the VX climb line is steeper and clears a tree, and the VY climb line is shallower.' };
  }

  if (mode === 'rough') {
    b += cloudAt(54, 40, 1, 'k-cloud s-line');
    b += arrow(230, 48, 340, 48, 'ink', 2, 8) + T(222, 53, 'Faster', 'ae z14 k-muted');
    b += R(20, 90, 150, 18, 'k-greenlo s-green', 4, ' stroke-width="1.6"') + R(170, 90, 170, 18, 'k-amberlo s-amber', 4, ' stroke-width="1.6"');
    b += L(170, 80, 170, 118, 's-ink', 2.6) + T(170, 74, 'VA', 'am z15 w8');
    wrapT('Below VA: it stalls before the limit load', 140, 14, true).forEach((ln, k) => { b += T(20, 136 + k * 18, ln, 'z14 w8 k-green'); });
    wrapT('Above VA: a gust can overload it', 140, 14, true).forEach((ln, k) => { b += T(186, 136 + k * 18, ln, 'z14 w8 k-amber'); });
    b += T(180, 196, 'VNE is set for smooth air only', 'am z14 w7 k-muted');
    return { vb: [360, 206], body: b, alt: 'A speed bar with VA marked. Below VA, shown green, the airplane stalls before a gust can load it past its limit. Above VA, shown amber, a gust can overload the structure. The never-exceed speed is set for smooth air only.' };
  }

  if (mode === 'trap') {
    b += T(94, 22, 'Sea level airport', 'am z14 w7 k-sblue') + T(266, 22, 'High airport', 'am z14 w7 k-amber');
    [['Indicated airspeed', 50, 100, 100], ['True airspeed', 104, 100, 128]].forEach(([t, y, a, h]) => {
      b += T(180, y, t, 'am z14 k-muted');
      b += R(24, y + 10, 140, 14, 'k-mutedlo', 7) + R(24, y + 10, a, 14, 'k-sblue', 7);
      b += R(196, y + 10, 140, 14, 'k-mutedlo', 7) + R(196, y + 10, h, 14, 'k-amber', 7);
    });
    b += T(180, 166, 'Same indicated speed, faster true speed', 'am z14 w7 k-ink');
    return { vb: [360, 180], body: b, alt: 'The same airplane on approach at a sea level airport and at a high airport. The indicated airspeed bars match. At the high airport the true airspeed bar is longer.' };
  }

  return { vb: [360, 40], body: T(180, 26, '', 'am z14'), alt: '' };
};
}
/* ---- content/school/_fig/wb_brief.js ---- */
{
/* FIG.wb_brief: weather sources and preflight briefings (lesson weather-sources-and-briefings).
   Modes: 'ask' (planning tonight for a flight 13 hours away, and a question), 'solved' (the same, answered: an outlook
   briefing now, then a standard or abbreviated one before takeoff), 'rule' (what 91.103 asks of the pilot in command),
   'chain' (who makes the weather: the FAA's requirements, the NWS offices, and the repackagers), 'where' (where a pilot
   gets it: Flight Service, a self-brief online, the AWC website, FIS-B in flight; `self` may reword the self-brief row), 'types' (the three briefing types and
   when each fits), 'standard' (the standard briefing's elements in order). The trap passes the lesson's trap object,
   which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.wb_brief = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const tick = (x, y, top, low, cls) => Ci(x, y, 6, cls) + T(x, y + 26, top, 'am z14 w8') + T(x, y + 44, low, 'am z14 k-muted');

  if (mode === 'ask') {
    b += T(180, 26, 'Planning tonight for tomorrow', 'am z15 w8');
    b += L(30, 120, 330, 120, 's-line', 2.4);
    b += dim(50, 84, 290, 84, 'amber', 2);
    b += T(170, 72, '13 hours away', 'am z15 w8 k-amber');
    b += tick(50, 120, 'Tonight', '8 p.m.', 'k-acc') + tick(290, 120, 'Takeoff', '9 a.m.', 'k-ink');
    b += T(180, 200, 'Which briefing do you ask for?', 'am z15 w8');
    return { vb: [360, 212], body: b, alt: 'A timeline. You plan tonight at 8 p.m. for a takeoff at 9 a.m. tomorrow, 13 hours away. Which briefing do you ask for?' };
  }

  if (mode === 'solved') {
    b += L(30, 120, 330, 120, 's-line', 2.4);
    b += T(12, 30, 'Now, 13 hours out', 'z14 w8 k-green');
    b += card(14, 46, 72, 32, 'k-greenlo s-green') + T(50, 67, 'Outlook', 'am z14 w8 k-green');
    b += T(348, 30, 'Before takeoff', 'ae z14 w8 k-green');
    b += card(230, 40, 120, 48, 'k-greenlo s-green') + T(290, 60, 'Standard or', 'am z14 w8 k-green') + T(290, 78, 'abbreviated', 'am z14 w8 k-green');
    b += L(50, 80, 50, 112, 's-green', 1.6, ' stroke-dasharray="4 4"') + L(290, 90, 290, 112, 's-green', 1.6, ' stroke-dasharray="4 4"');
    b += tick(50, 120, 'Tonight', '8 p.m.', 'k-green') + tick(290, 120, 'Takeoff', '9 a.m.', 'k-green');
    b += T(180, 200, 'The outlook is for planning only', 'am z14 w8');
    return { vb: [360, 212], body: b, alt: 'The same timeline, answered. Tonight, 13 hours out, you ask for an outlook briefing. Before takeoff you get a standard or abbreviated briefing, because the outlook is for planning only.' };
  }

  if (mode === 'rule') {
    const rows = [['Every flight, before you begin', 'Become familiar with all available', 'information about that flight'],
      ['IFR, or away from the airport', 'Weather reports and forecasts, fuel,', 'alternatives and known ATC delays'],
      ['Any flight', 'Runway lengths, and the takeoff', 'and landing distance information']];
    rows.forEach(([k, a, c], i) => {
      const y = 8 + i * 66, wx = i === 1;
      b += card(8, y, 344, 58, wx ? 'k-none s-acc' : 'k-card s-line');
      b += R(8, y, 8, 58, 'k-acc', 3);
      b += T(26, y + 20, k, 'z14 w8 k-acc') + T(26, y + 38, a, 'z14') + T(26, y + 55, c, 'z14');
    });
    b += T(180, 222, 'Preflight action, 14 CFR 91.103', 'am z14 w8');
    return { vb: [360, 234], body: b, alt: 'Preflight action, 14 CFR 91.103, in three rows. Before beginning every flight, the pilot in command becomes familiar with all available information about it. For IFR or a flight away from the airport, that includes weather reports and forecasts, fuel, alternatives and known ATC delays. For any flight, it includes runway lengths and the takeoff and landing distance information.' };
  }

  if (mode === 'chain') {
    b += card(8, 8, 344, 40, 'k-none s-acc');
    b += T(180, 33, 'FAA: sets all the requirements', 'am z15 w8 k-acc');
    b += arrow(180, 50, 180, 68, 'ink', 2, 9);
    b += card(8, 70, 344, 98);
    b += T(22, 92, 'National Weather Service', 'z15 w8');
    b += T(22, 116, 'Forecast offices: TAFs', 'z14') + T(22, 136, 'AWC in Kansas City: AIRMETs, SIGMETs', 'z14') + T(22, 156, 'Center Weather Service Units: CWAs', 'z14');
    b += arrow(180, 170, 180, 188, 'ink', 2, 9);
    b += card(8, 190, 344, 52);
    b += T(180, 211, 'Commercial providers repackage it,', 'am z14') + T(180, 231, 'with no change to the weather itself', 'am z14');
    return { vb: [360, 250], body: b, alt: 'Who makes the weather, top to bottom. The FAA sets all the requirements. The National Weather Service makes the products: its forecast offices issue TAFs, the Aviation Weather Center in Kansas City issues AIRMETs and SIGMETs, and the Center Weather Service Units issue CWAs. Commercial providers repackage it, with no change to the weather itself.' };
  }

  if (mode === 'where') {
    const selfRow = f.self || 'Meets the rule, with NOTAMs and TFRs too';
    const rows = [['Flight Service', 'Call 1-800-WX-BRIEF, or brief online'], ['A self-brief online', selfRow],
      ['aviationweather.gov', 'Run by the Aviation Weather Center'], ['FIS-B, in flight', 'Free over 978 MHz UAT, not all NOTAMs']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 52;
      b += card(8, y, 344, 46);
      b += R(8, y, 8, 46, i === 3 ? 'k-cyan' : 'k-acc', 3);
      b += T(26, y + 19, k, 'z14 w8') + T(26, y + 37, v, 'z14 k-muted');
    });
    return { vb: [360, 216], body: b, alt: 'Where you get the weather, in four rows. Flight Service: call 1-800-WX-BRIEF, or brief online. A self-brief online: ' + selfRow + '. aviationweather.gov is run by the Aviation Weather Center. FIS-B in flight is free over 978 MHz UAT, but it does not carry all NOTAMs.' };
  }

  if (mode === 'types') {
    const rows = [['Standard', 'No earlier briefing or online preview'], ['Abbreviated', 'An update, or one or two items'], ['Outlook', 'Departure six or more hours away']];
    rows.forEach(([k, v], i) => {
      const y = 8 + i * 52;
      b += card(8, y, 344, 46);
      b += R(8, y, 8, 46, 'k-acc', 3);
      b += T(26, y + 19, k, 'z14 w8 k-acc') + T(26, y + 37, v, 'z14');
    });
    b += T(180, 184, 'After an outlook, get a standard', 'am z14 w8') + T(180, 203, 'or abbreviated briefing before you go', 'am z14 w8');
    return { vb: [360, 214], body: b, alt: 'The three briefing types. Standard: when you have had no earlier briefing or online preview. Abbreviated: an update, or one or two items. Outlook: when departure is six or more hours away. After an outlook, get a standard or abbreviated briefing before you go.' };
  }

  if (mode === 'standard') {
    const items = ['Adverse conditions', 'VFR flight not recommended', 'Synopsis', 'Current conditions', 'En route forecast',
      'Destination forecast', 'Winds aloft', 'NOTAMs', 'ATC delays'];
    items.forEach((t, i) => {
      const y = 8 + i * 26, vnr = i === 1;
      b += Ci(22, y + 10, 10, vnr ? 'k-amber' : 'k-acc');
      b += T(22, y + 15, String(i + 1), 'am z14 w8 k-on');
      b += T(42, y + 15, t, `z14${vnr ? ' w8 k-amber' : ''}`);
    });
    b += T(180, 256, 'Item 2 is advisory only', 'am z14 w8 k-amber');
    b += T(180, 278, 'Then items on request, such as', 'am z14 w8') + T(180, 297, 'the temperatures aloft', 'am z14 w8');
    return { vb: [360, 308], body: b, alt: 'The standard briefing, in order: adverse conditions, VFR flight not recommended (advisory only), synopsis, current conditions, en route forecast, destination forecast, winds aloft, NOTAMs and ATC delays. Then items on request, such as the temperatures aloft.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 180, `k-none s-${cols[i]}`);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 100 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 212, 'Weather alone is not the whole briefing', 'am z14 w8');
  return { vb: [360, 224], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' Weather alone is not the whole briefing.' };
};
}
/* ---- content/school/_fig/wn_air.js ---- */
{
/* FIG.wn_air: wind, mountain wave and turbulence (lesson wind-and-turbulence). Colours: light blue the wind and the
   air flow, amber downdrafts, rising heat and turbulence, green the safe answer and the smooth updraft, the rest ink.
   Modes: 'ask' (a strong wind blows across a ridge and you fly toward it from the downwind side: what do you expect?),
   'solved' (a smooth updraft on the upwind slope, a downdraft and turbulence on the lee slope), 'forces' (isobars
   with high and low pressure: the wind aloft runs parallel to them, the surface wind crosses them toward low),
   'local' (a sea breeze by day: air rises over warm land, sinks over cool water, and blows ashore), 'wave' (a ridge
   with the wave downwind, a cap cloud, a lenticular cloud at a crest and a rotor below it), 'shear' (a microburst on
   takeoff: headwind, downdraft, then tailwind), 'turb' (the four turbulence intensities). The trap passes the
   lesson's trap object, which has rows: with no mode it draws 'trap' (hold altitude against hold attitude). */
FIG.wn_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  /* The airplane faces left: the side sprite points right, so it is mirrored about its own centre. */
  const planeLeft = (cx, cy, len) => `<g transform="matrix(-1 0 0 1 ${2 * cx} 0)">` + sprite('c172s-side', cx, cy, len) + '</g>';
  const ridge = 'M0 236 V206 C70 206 120 110 170 96 C220 110 270 200 360 206 V236 Z';
  const wind = () => arrow(8, 128, 66, 128, 'sblue', 2.4, 10) + arrow(8, 156, 66, 156, 'sblue', 2.4, 10) + T(8, 112, 'Strong wind', 'z14 w7 k-sblue');

  if (mode === 'ask') {
    b += P(ridge, 'k-land s-line', ' stroke-width="1.2"');
    b += wind();
    b += planeLeft(300, 50, 72);
    b += arrow(256, 52, 204, 52, 'muted', 1.6, 8, '5 4');
    b += T(352, 86, 'You, downwind side', 'ae z14 w7 halo');
    b += R(214, 136, 64, 40, 'k-amberlo s-amber', 10, ' stroke-width="1.6"');
    b += T(246, 163, '?', 'am z15 w8 k-amber');
    return { vb: [360, 236], body: b, alt: 'A strong wind blows from the left across a ridge. An airplane flies toward the ridge from the right, the downwind side. A box on the downwind slope asks what air to expect there.' };
  }

  if (mode === 'solved') {
    b += P(ridge, 'k-land s-line', ' stroke-width="1.2"');
    b += wind();
    b += P('M0 182 C80 182 120 84 170 76 C214 72 226 156 266 156 C306 156 316 112 360 112', 'k-none s-sblue', ' stroke-width="2"');
    b += arrow(64, 186, 112, 132, 'green', 2.4, 10);
    b += T(10, 78, 'Smooth updraft', 'z14 w8 k-green halo');
    b += arrow(196, 86, 244, 150, 'amber', 2.6, 10);
    b += P('M262 182 q6 -9 12 0 t12 0 t12 0 t12 0', 'k-none s-amber', ' stroke-width="2"');
    b += T(352, 30, 'Downdraft and', 'ae z14 w8 k-amber') + T(352, 48, 'turbulence', 'ae z14 w8 k-amber');
    b += T(352, 68, '1,500 to 2,000 fpm', 'ae z14 w7');
    b += T(180, 228, 'Add about 1,000 ft, cross at 45°', 'am z14 w7 halo');
    return { vb: [360, 236], body: b, alt: 'The wind rises smoothly up the upwind slope of the ridge, then pours down the downwind slope. The downwind side has a downdraft of 1,500 to 2,000 feet per minute and turbulence. Add about 1,000 feet and cross the ridge at about 45 degrees.' };
  }

  if (mode === 'forces') {
    for (let i = 0; i < 4; i++) {
      const y = 52 + i * 40;
      b += L(10, y, 350, y, 's-muted', 1.4);
    }
    b += T(180, 30, 'Low pressure', 'am z14 w8 k-sblue');
    b += T(180, 226, 'High pressure', 'am z14 w8 k-amber');
    b += arrow(180, 200, 180, 60, 'amber', 2.2, 10, '5 4');
    b += T(188, 108, 'Pressure', 'z14 w7 k-amber halo') + T(188, 124, 'gradient', 'z14 w7 k-amber halo');
    b += arrow(20, 112, 150, 112, 'sblue', 2.6, 10);
    b += T(20, 102, 'Aloft: parallel', 'z14 w7 k-sblue halo');
    b += arrow(214, 186, 340, 122, 'green', 2.6, 10);
    b += T(352, 72, 'Surface:', 'ae z14 w7 k-green halo') + T(352, 88, 'crosses to low', 'ae z14 w7 k-green halo');
    return { vb: [360, 236], body: b, alt: 'Four parallel isobars, with low pressure at the top and high pressure at the bottom. The pressure gradient pushes from high toward low. Above the friction layer the wind blows parallel to the isobars. At the surface, friction turns the wind so it crosses the isobars toward low pressure.' };
  }

  if (mode === 'local') {
    b += R(0, 200, 200, 36, 'k-land') + R(200, 200, 160, 36, 'k-water');
    b += L(0, 200, 360, 200, 's-ink', 1.4);
    b += arrow(70, 186, 70, 78, 'amber', 2.6, 10);
    b += T(82, 98, 'Rising air', 'z14 w7 k-amber halo');
    b += arrow(90, 58, 316, 58, 'muted', 1.8, 9, '5 4');
    b += arrow(330, 74, 330, 170, 'sblue', 2, 9, '4 4');
    b += T(318, 120, 'Sinking', 'ae z14 w7 k-sblue halo');
    b += arrow(318, 186, 92, 186, 'sblue', 2.6, 10);
    b += T(206, 176, 'Sea breeze', 'am z14 w8 k-sblue halo');
    b += T(180, 30, 'By day the land heats faster', 'am z14 w7');
    b += T(100, 224, 'Warm land', 'am z14 w8') + T(280, 224, 'Cool water', 'am z14 w8');
    return { vb: [360, 236], body: b, alt: 'A sea breeze by day. Air rises over the warm land and sinks over the cool water. Near the surface the wind blows from the water onto the land, and the air returns out to sea aloft.' };
  }

  if (mode === 'wave') {
    b += P('M0 236 V210 C40 210 70 130 100 120 C130 130 160 210 200 212 H360 V236 Z', 'k-land s-line', ' stroke-width="1.2"');
    b += P('M0 182 C50 182 70 104 100 100 C130 96 135 168 160 168 C190 168 200 96 230 96 C260 96 270 168 300 168 C330 168 340 96 360 96', 'k-none s-sblue', ' stroke-width="2"');
    b += arrow(6, 160, 52, 160, 'sblue', 2.4, 10) + T(6, 146, 'Wind', 'z14 w7 k-sblue');
    b += cloudAt(100, 108, .8);
    b += T(100, 78, 'Cap cloud', 'am z14 w7 halo');
    b += P('M194 74 Q230 56 266 74 Q230 88 194 74 Z', 'k-cloud s-line', ' stroke-width="1.2"');
    b += T(230, 46, 'Lenticular', 'am z14 w7 halo');
    b += Ci(230, 150, 15, 'k-none s-amber', ' stroke-width="2.2" stroke-dasharray="7 4"');
    b += arrow(240, 139, 246, 146, 'amber', 2.2, 8);
    b += T(230, 196, 'Rotor', 'am z15 w8 k-amber halo');
    b += arrow(116, 124, 146, 166, 'amber', 2.2, 9);
    b += T(352, 230, 'Not to scale', 'ae z14 k-muted');
    return { vb: [360, 236], body: b, alt: 'Wind blows from the left over a ridge. A cap cloud sits on the crest. Downwind the air rises and sinks in a wave. A lens-shaped lenticular cloud sits on a wave crest, and a rotor turns below it near ridge level. A downdraft runs down the downwind slope. Not to scale.' };
  }

  if (mode === 'shear') {
    b += R(0, 204, 360, 32, 'k-land') + L(0, 204, 360, 204, 's-ink', 1.4);
    b += cloudAt(180, 34, 1.4);
    b += arrow(150, 54, 150, 176, 'amber', 2.6, 10) + arrow(212, 54, 212, 176, 'amber', 2.6, 10);
    b += arrow(144, 194, 66, 194, 'amber', 2.4, 10) + arrow(218, 194, 296, 194, 'amber', 2.4, 10);
    b += P('M10 200 C60 190 100 120 140 112 C180 108 200 150 240 156 C280 160 300 150 334 143', 'k-none s-ink', ' stroke-width="2" stroke-dasharray="6 4"');
    b += sprite('c172s-side', 334, 140, 44, -6);
    [[91, 143, '1'], [190, 130, '2'], [291, 153, '3']].forEach(([x, y, n]) => {
      b += Ci(x, y, 10, 'k-card s-ink', ' stroke-width="1.6"') + T(x, y + 5, n, 'am z14 w8');
    });
    b += T(60, 226, '1 Headwind', 'am z14 w7') + T(180, 226, '2 Downdraft', 'am z14 w7') + T(300, 226, '3 Tailwind', 'am z14 w7');
    return { vb: [360, 236], body: b, alt: 'A microburst pours down from a cloud and spreads out both ways at the ground. An airplane taking off to the right meets a headwind first, then the downdraft in the middle, then a tailwind as it flies out the other side.' };
  }

  if (mode === 'turb') {
    [['Light', 'Slight, erratic changes', 2, 'muted'], ['Moderate', 'Stays in positive control', 5, 'sblue'],
     ['Severe', 'Briefly out of control', 9, 'amber'], ['Extreme', 'Tossed about violently', 14, 'red']].forEach(([n, t, a, c], i) => {
      const y = 36 + i * 50;
      b += T(10, y + 5, n, 'z15 w8');
      b += P(`M92 ${y} q4.5 ${-a} 9 0 t9 0 t9 0 t9 0 t9 0 t9 0`, 'k-none s-' + c, ' stroke-width="2.2"');
      b += T(156, y + 5, t, 'z14');
    });
    return { vb: [360, 210], body: b, alt: 'The four turbulence intensities. Light: slight, erratic changes. Moderate: the airplane stays in positive control. Severe: the airplane may be briefly out of control. Extreme: the airplane is tossed about violently.' };
  }

  /* 'trap': hold altitude against hold attitude in turbulence. */
  b += R(8, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += R(184, 8, 168, 204, 'k-card s-line', 10, ' stroke-width="1.2"');
  b += T(92, 34, 'Hold altitude', 'am z15 w8 k-amber');
  b += P('M24 100 l16 -24 l16 40 l16 -36 l16 30 l16 -28 l16 34 l16 -20 l16 10', 'k-none s-amber', ' stroke-width="2.2" stroke-linejoin="round"');
  b += T(92, 164, 'Chasing each gust', 'am z14') + T(92, 184, 'adds stress', 'am z14');
  b += T(268, 34, 'Hold attitude', 'am z15 w8 k-green');
  b += Ci(268, 96, 34, 'k-sblo s-line', ' stroke-width="1.4"');
  b += L(234, 96, 302, 96, 's-ink', 2) + L(248, 96, 288, 96, 's-green', 3.4);
  b += T(268, 154, 'Wings level,', 'am z14') + T(268, 172, 'constant pitch,', 'am z14') + T(268, 190, 'let altitude vary', 'am z14');
  return { vb: [360, 220], body: b, alt: 'Two cards. Hold altitude: a jagged line of control inputs, because chasing each gust adds stress. Hold attitude: wings level and a constant pitch, letting the altitude vary.' };
};
}
/* ---- content/school/_fig/wt_air.js ---- */
{
/* FIG.wt_air: Wake turbulence (lesson wake-turbulence). Modes: 'ask' (side view: a larger airplane has landed ahead
   of you on the same runway, its wake below its approach path; where do you touch down?), 'solved' (the same: stay at
   or above its path and land beyond its touchdown point), 'form' (top view: two vortices trail from the wingtips, and
   the chips Heavy, Clean, Slow for the strongest wake), 'drift' (side view: the wake sinks and levels off 500 to 900
   feet below the path; from behind near the ground, the vortices spread at 2 to 3 knots), 'land' (two strips: behind a
   landing airplane, land beyond its touchdown; behind a departing one, land before its rotation point), 'depart'
   (rotate before its rotation point and climb above its path; wait 2 minutes after a low approach or touch-and-go),
   'enroute' (top view: a larger airplane above on the same track, its wake drifting downwind, and you moving upwind).
   The trap passes the lesson's trap object, which has rows: with no mode it draws 'trap' (two cards, one per row). */
FIG.wt_air = f => {
  f = f || {};
  const mode = f.mode || (f.rows ? 'trap' : 'ask');
  let b = '';
  const card = (x, y, w, h, cls) => R(x, y, w, h, cls || 'k-card s-line', 10, ' stroke-width="1.2"');
  const curls = (pts, cls) => pts.map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="5" class="${cls || 'k-none s-amber'}" stroke-width="1.8"/>`).join('');
  const band = d => P(d, 'k-amber', ' opacity=".22"');
  const dash = ' stroke-dasharray="5 4"';

  if (mode === 'ask' || mode === 'solved') {
    b += R(0, 0, 360, 214, 'k-bluelo', 10) + R(0, 168, 360, 46, 'k-land');
    b += L(24, 168, 350, 168, 's-ink', 4);
    b += L(0, 52, 150, 168, 's-muted', 1.6, dash);
    b += curls([[44, 98], [74, 121], [104, 144]]);
    b += T(20, 152, 'Its wake', 'z14 w8 k-amber halo');
    b += Ci(150, 168, 5, 'k-amber');
    b += T(150, 190, 'Its touchdown', 'am z14 w7 k-amber');
    b += sprite('c172s-side', 305, 154, 80, 0);
    b += T(350, 128, 'Larger airplane', 'ae z14 w8 halo');
    b += sprite('c172s-side', 44, 36, 40, 14);
    b += T(44, 18, 'You', 'am z14 w8 halo');
    if (mode === 'ask') {
      b += T(222, 100, '?', 'am z40 w8 k-amber halo');
      b += T(180, 238, 'Where do you touch down?', 'am z15 w8');
      return { vb: [360, 250], body: b, alt: 'Side view of a runway. A larger airplane has landed and rolls out ahead. Its dashed approach path comes down to its touchdown point, with its wake curling just below the path. You are higher up on final behind it. Where do you touch down?' };
    }
    b += arrow(62, 46, 236, 165, 'green', 2.4, 11, '7 4');
    b += Ci(240, 168, 4.5, 'k-green');
    b += T(240, 206, 'You land beyond it', 'am z14 w7 k-green');
    b += T(350, 28, 'Its wake sinks below its path', 'ae z14 w8 k-amber halo');
    b += T(180, 238, 'Stay above it, land beyond it', 'am z15 w8 k-green');
    return { vb: [360, 250], body: b, alt: 'The same picture, solved. Your green path stays above the larger airplane\'s approach path all the way down and touches down beyond its touchdown point, clear of the wake that sinks below its path.' };
  }

  if (mode === 'form') {
    b += R(0, 0, 360, 160, 'k-bluelo', 10);
    const xs = [240, 214, 188, 162, 136, 110, 84, 58, 32];
    b += curls(xs.map(x => [x, 30]), 'k-none s-amber') + curls(xs.map(x => [x, 134]), 'k-none s-amber');
    b += sprite('c172s-top', 282, 82, 76, 90);
    b += T(282, 154, 'Larger airplane', 'am z14 w8 halo');
    b += T(130, 78, 'Two vortices trail', 'am z14 w8 k-amber halo');
    b += T(130, 96, 'from the wingtips', 'am z14 w7 halo');
    b += T(16, 191, 'Strongest when', 'z14 w8');
    [['Heavy', 170], ['Clean', 246], ['Slow', 322]].forEach(([w, x]) => {
      b += R(x - 33, 172, 66, 28, 'k-card s-amber', 8, ' stroke-width="1.6"') + T(x, 191, w, 'am z15 w8 k-amber');
    });
    b += T(180, 226, 'Flaps and gear down help it decay faster', 'am z14 w7 k-muted');
    return { vb: [360, 236], body: b, alt: 'Top view of a larger airplane flying to the right. Air spills around each wingtip, and two vortices trail behind it, one from each tip. The wake is strongest when the airplane is heavy, clean and slow. Flaps and gear down help it decay faster.' };
  }

  if (mode === 'drift') {
    b += R(0, 0, 360, 134, 'k-bluelo', 10);
    b += T(16, 22, 'Behind it, the wake sinks', 'z14 w8 halo');
    b += L(20, 46, 268, 46, 's-muted', 1.4, dash);
    b += sprite('c172s-side', 304, 44, 64, 0);
    b += P('M266 52 C210 56 170 100 24 104', 'k-none s-amber', ' stroke-width="2" stroke-dasharray="4 4"');
    b += curls([[236, 56], [200, 70], [160, 90], [110, 101], [60, 104]]);
    b += T(180, 124, 'Levels off 500 to 900 ft below its path', 'am z14 w7 k-amber');
    b += card(8, 142, 344, 64);
    b += T(20, 162, 'Near the ground, seen from behind', 'z14 w8');
    b += L(20, 196, 340, 196, 's-ink', 3);
    b += Ci(150, 182, 9, 'k-none s-amber', ' stroke-width="2.2"') + Ci(210, 182, 9, 'k-none s-amber', ' stroke-width="2.2"');
    b += arrow(138, 182, 96, 182, 'amber', 2, 8) + arrow(222, 182, 264, 182, 'amber', 2, 8);
    b += T(340, 186, '2 to 3 kt', 'ae z14 w8 k-amber');
    b += T(180, 228, 'Light quartering tailwind: most caution', 'am z14 w8');
    return { vb: [360, 240], body: b, alt: 'Top: side view of a larger airplane in flight. Its wake trails behind it, sinks, and levels off about 500 to 900 feet below its path. Bottom: seen from behind, near the ground, the two vortices spread apart sideways at about 2 to 3 knots. A light quartering tailwind calls for the most caution.' };
  }

  if (mode === 'land') {
    b += card(8, 8, 344, 102);
    b += T(20, 28, 'It lands ahead of you', 'z14 w8');
    b += L(20, 86, 340, 86, 's-ink', 3);
    b += band('M20 40 L150 86 L20 86 Z');
    b += L(20, 40, 150, 86, 's-muted', 1.6, dash);
    b += Ci(150, 86, 4.5, 'k-amber');
    b += T(150, 104, 'Its touchdown', 'am z14 w7 k-amber');
    b += arrow(96, 36, 250, 84, 'green', 2.2, 10, '7 4');
    b += Ci(254, 86, 4.5, 'k-green');
    b += T(340, 104, 'You land beyond', 'ae z14 w7 k-green');
    b += card(8, 118, 344, 102);
    b += T(20, 138, 'It takes off ahead of you', 'z14 w8');
    b += L(20, 196, 340, 196, 's-ink', 3);
    b += band('M240 196 L340 150 L340 196 Z');
    b += L(240, 196, 340, 150, 's-muted', 1.6, dash);
    b += Ci(240, 196, 4.5, 'k-amber');
    b += T(240, 214, 'Its rotation', 'am z14 w7 k-amber');
    b += arrow(30, 150, 118, 194, 'green', 2.2, 10, '7 4');
    b += Ci(122, 196, 4.5, 'k-green');
    b += T(122, 214, 'You land before', 'am z14 w7 k-green');
    return { vb: [360, 226], body: b, alt: 'Two side views of a runway. Top: a larger airplane landed ahead of you, and its wake lies under its approach path up to its touchdown point. Your green path stays above it and lands beyond that point. Bottom: a larger airplane takes off ahead of you, and its wake starts where it rotates. You land well before its rotation point.' };
  }

  if (mode === 'depart') {
    b += card(8, 8, 344, 158);
    b += T(20, 28, 'Departing behind a larger airplane', 'z14 w8');
    b += L(20, 140, 340, 140, 's-ink', 3);
    b += band('M230 140 L340 80 L340 140 Z');
    b += L(230, 140, 340, 80, 's-muted', 1.6, dash);
    b += Ci(230, 140, 4.5, 'k-amber');
    b += T(230, 158, 'Its rotation', 'am z14 w7 k-amber');
    b += arrow(140, 140, 300, 48, 'green', 2.4, 11, '7 4');
    b += Ci(140, 140, 4.5, 'k-green');
    b += T(140, 158, 'You rotate', 'am z14 w7 k-green');
    b += T(40, 70, 'Climb above its path', 'z14 w8 k-green');
    b += card(8, 174, 344, 52);
    b += T(180, 195, 'After its low approach or touch-and-go,', 'am z14 w7');
    b += T(180, 215, 'wait at least 2 minutes', 'am z14 w8 k-amber');
    return { vb: [360, 232], body: b, alt: 'Side view of a runway. A larger airplane rotates, and its wake lies under its climb path from that point on. You rotate before its rotation point and climb above its path. Below: after its low approach or touch-and-go, wait at least 2 minutes.' };
  }

  if (mode === 'enroute') {
    b += R(0, 0, 360, 182, 'k-land', 10);
    const xs = [230, 200, 170, 140, 110, 80, 50];
    b += curls(xs.map(x => [x, 34 + (250 - x) * .25])) + curls(xs.map(x => [x, 118 + (250 - x) * .25]));
    b += sprite('c172s-top', 282, 76, 60, 90);
    b += T(352, 18, 'Above you, same track', 'ae z14 w8 halo');
    b += sprite('c172s-top', 100, 76, 30, 90);
    b += T(100, 110, 'You', 'am z14 w8 halo');
    b += arrow(100, 58, 100, 22, 'green', 2.4, 10);
    b += T(112, 30, 'Move upwind', 'z14 w8 k-green halo');
    b += arrow(334, 120, 334, 158, 'cyan', 2.4, 10);
    b += T(326, 146, 'Wind', 'ae z14 w8 k-cyan halo');
    b += T(240, 176, 'Its wake drifts downwind', 'am z14 w8 k-amber halo');
    b += T(180, 206, 'Warned or not, avoiding it is your job', 'am z14 w8');
    return { vb: [360, 218], body: b, alt: 'Top view. A larger airplane flies above you on the same track. Its two vortices trail behind it and drift downwind. You move sideways, upwind, out of its wake. Below: warned or not, avoiding the wake is your job.' };
  }

  /* trap: one card per row, [left, right] */
  const rows = (f.rows || []).slice(0, 2);
  const cols = ['amber', 'green'];
  rows.forEach(([h, t], i) => {
    const x = 8 + i * 178;
    b += card(x, 8, 166, 176);
    wrapT(h, 146, 15, true).forEach((ln, j) => { b += T(x + 83, 32 + j * 19, ln, `am z15 w8 k-${cols[i]}`); });
    wrapT(t, 146, 14, false).forEach((ln, j) => { b += T(x + 83, 92 + j * 19, ln, 'am z14'); });
  });
  b += T(180, 208, 'No caution is no promise of no wake', 'am z14 w8');
  return { vb: [360, 220], body: b, alt: 'Two cards. ' + rows.map(r => `${r[0]}: ${r[1]}.`).join(' ') + ' No caution is no promise of no wake.' };
};
}
/* ---- content/school/_fig/xp_air.js ---- */
{
/* FIG.xp_air: Transponders, ADS-B and radar services (lesson transponders-ads-b-and-radar-services). Modes: 'ask' (a VFR
   airplane on flight following with code 4621 nears a nontowered field; what do you do before you leave the frequency?),
   'solved' (the same: tell approach first, then squawk 1200), 'radar' (how ATC sees you: a primary echo, a transponder
   reply with its code and Mode C altitude, ADS-B Out sending its satellite position about once a second), 'codes' (1200,
   7700, 7500, 7777 and ident, and the safe way from 2700 to 7200), 'airspace' (side view: Class B, above its ceiling to
   10,000 ft MSL, the 30 NM Mode C veil and Class E at and above 10,000 ft MSL), 'clock' (top view: a traffic call on the
   12-hour clock from your track, while a wind crab turns your nose), 'limits' (a traffic display shows only targets that
   transmit; an airplane with no transponder is missing, so keep looking outside). Option lit (true): every code on a
   dark chip ('codes', 'solved') is drawn in white, for contrast on a phone, and 7700 reads "Emergency, or squawk mayday". */
FIG.xp_air = f => {
  f = f || {};
  const mode = f.mode || 'ask';
  let b = '';
  if (mode === 'ask' || mode === 'solved') {
    const solved = mode === 'solved';
    b += R(0, 176, 360, 80, 'k-land');
    b += R(244, 182, 100, 10, 'k-slate', 2);
    b += T(294, 212, 'Nontowered field', 'am z14 w7 halo');
    b += sprite('c172s-side', 104, 156, 56, 4);
    b += R(10, 10, 160, 56, 'k-slate', 8);
    b += T(22, 31, 'Transponder', 'z14 k-on');
    b += T(22, 54, solved ? '1200  ALT' : '4621  ALT', `z15 w8 ${solved && !f.lit ? 'k-green' : 'k-on'}`);
    b += R(184, 10, 168, 56, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(196, 31, 'Flight following', 'z14 w8 k-sblue');
    b += T(196, 52, 'with approach', 'z14');
    if (!solved) {
      b += T(250, 128, '?', 'am z30 w8 k-amber');
      b += T(180, 246, 'You want to leave. What comes first?', 'am z14 w7');
      return { vb: [360, 256], body: b, alt: 'A VFR airplane on flight following with approach control, its transponder set to code 4621 with altitude reporting. It nears a nontowered field and wants to leave the frequency. What comes first?' };
    }
    b += R(8, 76, 344, 64, 'k-card s-green', 10, ' stroke-width="1.6"');
    b += T(20, 100, '1  Tell approach you are done', 'z14 w8');
    b += T(20, 124, '2  Then set the code to 1200', 'z14 w8');
    b += T(180, 246, 'Tell the controller, then squawk 1200', 'am z14 w8 k-green');
    return { vb: [360, 256], body: b, alt: 'The same airplane, solved. First, tell approach you no longer need the service. Then set the transponder to code 1200, the VFR code, with altitude reporting still on.' };
  }
  if (mode === 'radar') {
    const rows = [['Primary radar', 'A radio echo off the airplane', 'No altitude without Mode C', 'muted'],
      ['Transponder', 'Replies with its 4-digit code', 'Mode C adds pressure altitude', 'sblue'],
      ['ADS-B Out', 'Sends its satellite position', 'About once a second', 'green']];
    rows.forEach(([h, a, c, col], i) => {
      const y = 8 + i * 74;
      b += R(8, y, 344, 66, 'k-card s-line', 10, ' stroke-width="1.2"');
      b += Ci(32, y + 33, 12, `k-${col}`);
      b += T(54, y + 21, h, `z15 w8 k-${col}`) + T(54, y + 40, a, 'z14') + T(54, y + 58, c, 'z14 k-muted');
    });
    b += T(180, 248, 'Altitude goes out in 100 ft steps', 'am z14 w7');
    return { vb: [360, 258], body: b, alt: 'Three rows of how ATC sees you. Primary radar: a radio echo off the airplane, with no altitude unless you have Mode C. Transponder: it replies with its four-digit code, and Mode C adds pressure altitude. ADS-B Out: it sends the position from satellites about once a second. Altitude is reported in 100-foot steps.' };
  }
  if (mode === 'codes') {
    const rows = [['1200', 'VFR, unless ATC gives a code', 'green'], ['7700', f.lit ? 'Emergency, or squawk mayday' : 'Emergency, squawk mayday', 'red'], ['7500', 'Hijack', 'red'],
      ['7777', 'Never, military only', 'muted'], ['IDENT', 'Only when ATC asks', 'sblue']];
    rows.forEach(([c, t, col], i) => {
      const y = 8 + i * 40;
      b += R(8, y, 344, 34, 'k-card s-line', 8, ' stroke-width="1.2"');
      b += R(14, y + 5, 74, 24, 'k-slate', 5) + T(51, y + 22, c, `am z15 w8 k-${col === 'muted' || f.lit ? 'on' : col}`);
      b += T(100, y + 22, t, 'z14');
    });
    b += T(180, 228, '2700 to 7200: go through 2200,', 'am z14 w7');
    b += T(180, 246, 'never through 7700', 'am z14 w8 k-red');
    return { vb: [360, 256], body: b, alt: 'Five transponder codes. 1200 for VFR unless ATC gives you a code. 7700 for an emergency, squawk mayday. 7500 for a hijack. 7777 never, it is for military interceptors. Press IDENT only when ATC asks. To change from 2700 to 7200, go through 2200, never through 7700.' };
  }
  if (mode === 'airspace') {
    b += R(0, 22, 360, 38, 'k-amber', 0, ' opacity=".2"');
    b += T(180, 38, 'Class E at and above 10,000 ft MSL', 'am z14 w8');
    b += T(180, 54, 'except 2,500 ft AGL and below', 'am z14 k-muted');
    b += R(20, 60, 220, 160, 'k-amber', 0, ' opacity=".12"');
    b += L(0, 60, 360, 60, 's-ink', 1.4, ' stroke-dasharray="5 4"') + T(354, 76, '10,000 ft MSL', 'ae z14 w7');
    b += L(240, 60, 240, 220, 's-amber', 2, ' stroke-dasharray="5 4"');
    b += P('M20 220V104H190V150H120V185H70V220Z', 'k-sblue', ' opacity=".28"') + P('M20 220V104H190V150H120V185H70V220Z', 'k-none s-sblue', ' stroke-width="2"');
    b += T(58, 132, 'Class B', 'z15 w8 k-sblue');
    b += T(105, 88, 'Above it, to 10,000', 'am z14 w7');
    b += T(160, 208, 'Mode C veil, 30 NM', 'am z14 w8 k-amber');
    b += sprite('c172s-side', 300, 150, 44, 0);
    b += T(300, 178, 'Outside', 'am z14 k-muted');
    b += L(0, 220, 360, 220, 's-ink', 2) + R(12, 214, 16, 6, 'k-slate', 1);
    b += T(180, 244, 'Shaded: Mode C and ADS-B Out', 'am z14 w8');
    return { vb: [360, 254], body: b, alt: 'Side view of where you need a Mode C transponder and ADS-B Out. Class B airspace, the airspace above its ceiling up to 10,000 feet MSL, the Mode C veil within 30 nautical miles of the Class B primary airport up to 10,000 feet MSL, and Class E at and above 10,000 feet MSL except 2,500 feet above the ground and below are shaded. An airplane outside the veil and below 10,000 feet sits in the unshaded part.' };
  }
  if (mode === 'clock') {
    const cx = 150, cy = 150, r = 64;
    b += Ci(cx, cy, r, 'k-none s-muted', ' stroke-width="1.4"');
    [['12', 0, -1], ['3', 1, 0], ['6', 0, 1], ['9', -1, 0]].forEach(([t, dx, dy]) => { b += T(cx + dx * (r + 12), cy + dy * (r + 12) + 5, t, 'am z14 w8 k-muted'); });
    b += L(cx, 236, cx, 56, 's-ink', 1.6, ' stroke-dasharray="5 4" opacity=".7"');
    b += T(cx + 6, 232, 'Your track', 'z14 w7');
    b += L(cx, cy, 129, 72, 's-sblue', 2.4);
    b += T(124, 80, 'Heading', 'ae z14 w8 k-sblue');
    b += sprite('c172s-top', cx, cy, 40, -15);
    b += sprite('c172s-top', cx, 40, 24, -90);
    b += T(132, 45, 'Traffic', 'ae z14 w8 k-amber');
    b += arrow(14, 150, 62, 150, 'muted', 2.2) + T(14, 140, 'Wind', 'z14 k-muted');
    b += R(200, 10, 152, 58, 'k-card s-line', 10, ' stroke-width="1.2"');
    b += T(212, 29, 'Approach', 'z14 w8 k-sblue') + T(212, 46, "Traffic 12 o'clock,", 'z14') + T(212, 62, '3 miles, westbound', 'z14');
    b += T(180, 254, 'Calls use your track, not your nose', 'am z14 w7');
    return { vb: [360, 262], body: b, alt: "Top view of your airplane on the 12-hour clock. A wind from the left makes you crab, so your nose points left of your track. ATC calls traffic 12 o'clock, 3 miles, westbound, from your track on the radar. You see that traffic to the right of your nose. Calls use your track, not your heading." };
  }
  /* mode 'limits' */
  b += R(12, 12, 184, 150, 'k-slate', 10);
  b += P('M104 92 L112 114 L104 109 L96 114 Z', 'k-on');
  b += P('M64 44 L72 52 L64 60 L56 52 Z', 'k-amber') + T(78, 57, '+05', 'z14 k-on');
  b += P('M150 70 L158 78 L150 86 L142 78 Z', 'k-amber') + T(164, 83, '-10', 'z14 k-on');
  b += T(104, 150, 'Traffic display', 'am z14 k-on');
  b += sprite('c172s-side', 282, 62, 64, 0);
  b += T(282, 102, 'No transponder', 'am z14 w8 k-red');
  b += T(282, 120, 'not on the display', 'am z14');
  b += T(14, 192, 'TIS-B shows only transponder targets', 'z14');
  b += T(14, 212, 'A display helps you spot traffic', 'z14');
  b += T(180, 240, 'It never replaces see and avoid', 'am z14 w8 k-green');
  return { vb: [360, 250], body: b, alt: 'A traffic display shows your airplane and two targets that transmit. Beside it flies an airplane with no transponder, which is not on the display. TIS-B shows only transponder targets. A display helps you spot traffic, but it never replaces see and avoid.' };
};
}
window.FDFig = Object.freeze({
  FIG: FIG, SKETCH: SKETCH, ROUTE: ROUTE,
  has: k => Object.prototype.hasOwnProperty.call(FIG, k),
  fig: (spec, l, ui) => FIG[spec.kind](spec, l, ui),
  sketch: (name, ui) => Object.prototype.hasOwnProperty.call(SKETCH, name) ? SKETCH[name](ui) : null,
  route: (name, ms, ui) => Object.prototype.hasOwnProperty.call(ROUTE, name) ? ROUTE[name](ms, ui) : null,
  kinds: () => ({fig: Object.keys(FIG).sort(), sketch: Object.keys(SKETCH).sort(), route: Object.keys(ROUTE).sort()})
});
})();
