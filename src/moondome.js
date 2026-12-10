// The Lunar Museum of Art, inside: the room src/moon.js puts under its dome. The owner, 2026-12-05: "The walls here, they
// just don't work. They are not big enough for the art, the empty shelves in the center detract ... The Moon museum
// needs to be better." And, of the dome over it: "If the room was supposed to be the stars, it failed. Maybe it should be
// a galaxy map of all the museums of the galaxy."
//
//   the walls      a drum 4.8 m high, hung as the great picture galleries are: dark wood panelling to the dado rail, a
//                  claret silk damask above it, a gilt picture rail, a cream frieze, a cornice; stone pilasters dividing
//                  it into a bay for each picture. A cove of warm light along the top of the cornice.
//   the hang       each picture on the line, in the middle of its bay, a brass picture light over it, a small label
//                  plate beside it, and a soft glow on the wall round the frame (behind it: the canvas and frame hide
//                  it where they are; nothing is ever drawn over a picture). put() as each one is hung (src/voyage.js).
//   two bays       either side of the door, a reading bay (a low case of the books from Earth, filled out with the
//                  mice's own: tiny volumes, star charts in scrolls, crystal bookends, postcards of Earth; a lectern
//                  with their star atlas open on it) and the cabinet bay (a glazed wall case of the lost property, lit
//                  inside). Sized to what is brought: no shelf reads empty.
//   the centre     a low marble dais, a round ottoman on it, and in its middle an armillary sphere of brass rings
//                  turning round a crystal of the mice's green.
//   the floor      marble in rings: a dark green border, a star of cream and grey stone, brass lines; and, at the back,
//                  an inlaid round kept clear (layout.jars: where the five beings in jars may stand one day).
//   the dome       a galaxy map, painted on the inside: a spiral galaxy, deep and glowing, gold meridians and
//                  parallels of a star chart over it, and the museums of the galaxy, small glowing gallery marks in the
//                  visitors' green, faint routes between them, a few named in the visitors' numerals. On the Sun's arm,
//                  two together: the Art Institute on Earth, and this one, pulsing. It turns, very slowly (Reduce
//                  motion: still). Sharp up close: a fine layer of stars over it, and the marks are drawn crisp, lying on the dome.
//
// Lit by the dome's one light and its own glow: nothing here adds a light (emissive and additive only).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLYPH_GREEN, drawGlyph } from './glyphs.js';

const TAU = Math.PI * 2;
const rng = seed => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const gauss = r => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) / 0.58; };
const merge = list => mergeGeometries(list.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; }));
const mergeVC = list => mergeGeometries(list.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); return q; }));
const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });

// The heights of the wall (metres up from the floor)
export const WALLS = { skirt: 0.14, dado: 0.78, rail: 3.86, frieze: 4.48 };

// ------------------------------------------------------------------ the wall --
function wallTexture(D, lowmem) {
  const W = lowmem ? 1024 : 2048, H = lowmem ? 256 : 512, m = y => H * (1 - y / D.WALL), px = W / 8.25;      // (12 repeats round the drum: 8.25 m each)
  return canvasTex(W, H, (x) => {
    // the damask: claret silk, a darker ground, the pattern in a sheen of the same red
    x.fillStyle = '#521820'; x.fillRect(0, 0, W, H);
    const top = m(WALLS.rail), bot = m(WALLS.dado), rep = px * 0.62, rows = Math.ceil((bot - top) / (rep * 1.25)) + 1;
    x.save(); x.beginPath(); x.rect(0, top, W, bot - top); x.clip();
    for (let j = -1; j < rows; j++) for (let i = -1; i < W / rep + 1; i++) {
      const cx = (i + (j % 2 ? 0.5 : 0)) * rep, cy = top + j * rep * 1.25;
      x.fillStyle = 'rgba(150,52,62,0.30)'; x.beginPath();
      x.moveTo(cx, cy - rep * 0.55); x.bezierCurveTo(cx + rep * 0.42, cy - rep * 0.3, cx + rep * 0.3, cy + rep * 0.25, cx, cy + rep * 0.55); x.bezierCurveTo(cx - rep * 0.3, cy + rep * 0.25, cx - rep * 0.42, cy - rep * 0.3, cx, cy - rep * 0.55); x.fill();
      x.fillStyle = 'rgba(40,8,12,0.35)'; x.beginPath(); x.ellipse(cx, cy, rep * 0.1, rep * 0.2, 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(170,70,72,0.22)'; x.lineWidth = Math.max(1, rep * 0.03); x.beginPath(); x.moveTo(cx - rep * 0.5, cy + rep * 0.62); x.quadraticCurveTo(cx, cy + rep * 0.4, cx + rep * 0.5, cy + rep * 0.62); x.stroke();
    }
    for (let i = 0; i < W; i += 3) { x.fillStyle = i % 6 ? 'rgba(255,255,255,0.012)' : 'rgba(0,0,0,0.04)'; x.fillRect(i, top, 1, bot - top); }
    x.restore();
    // the dado: panelling in dark walnut, a panel a metre
    x.fillStyle = '#3b2416'; x.fillRect(0, bot, W, H - bot);
    for (let i = 0; i < W; i += px) { x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 3; x.strokeRect(i + px * 0.08, bot + (m(WALLS.skirt) - bot) * 0.14, px * 0.84, (m(WALLS.skirt) - bot) * 0.72); x.strokeStyle = 'rgba(160,110,70,0.35)'; x.lineWidth = 1.5; x.strokeRect(i + px * 0.08 + 2, bot + (m(WALLS.skirt) - bot) * 0.14 + 2, px * 0.84, (m(WALLS.skirt) - bot) * 0.72); }
    x.fillStyle = '#1f130b'; x.fillRect(0, m(WALLS.skirt), W, H - m(WALLS.skirt));
    // the frieze: cream, a gilt key pattern along it
    x.fillStyle = '#d8cbaa'; x.fillRect(0, 0, W, top);
    const fy0 = m(WALLS.frieze), fy1 = top, kh = (fy1 - fy0) * 0.42, ky = (fy0 + fy1) / 2 - kh / 2, kw = kh;
    x.strokeStyle = '#b08a3a'; x.lineWidth = Math.max(1.5, kh * 0.12); x.beginPath();
    for (let i = 0; i < W; i += kw * 2) { x.moveTo(i, ky + kh); x.lineTo(i, ky); x.lineTo(i + kw * 1.5, ky); x.lineTo(i + kw * 1.5, ky + kh * 0.66); x.lineTo(i + kw * 0.6, ky + kh * 0.66); x.lineTo(i + kw * 0.6, ky + kh * 0.33); x.moveTo(i, ky + kh); x.lineTo(i + kw * 2, ky + kh); }
    x.stroke();
  });
}

// ------------------------------------------------------------------ the floor --
function floorTexture(D, L, lowmem) {
  const S = lowmem ? 1024 : 2048;
  return canvasTex(S, S, (x) => {
    const c = S / 2, k = c / D.IN, r = R => R * k, rnd = rng(919);
    const marble = (base, vein, R0, R1) => { x.save(); x.beginPath(); x.arc(c, c, r(R1), 0, TAU); x.arc(c, c, r(R0), 0, TAU, true); x.clip(); x.fillStyle = base; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 90; i++) { x.strokeStyle = vein; x.globalAlpha = 0.08 + rnd() * 0.12; x.lineWidth = 0.6 + rnd() * 1.6; x.beginPath(); let px = rnd() * S, py = rnd() * S; x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (rnd() - 0.5) * S * 0.12; py += (rnd() - 0.3) * S * 0.08; x.lineTo(px, py); } x.stroke(); }
      x.globalAlpha = 1; x.restore(); };
    x.fillStyle = '#1b2a24'; x.fillRect(0, 0, S, S);
    marble('#e4dccb', '#8a8070', 0, D.IN);
    // the star: wedges of grey and cream stone between rings
    const wedges = (R0, R1, n, a, b, off = 0) => { for (let i = 0; i < n; i++) { const t0 = (i + off) / n * TAU, t1 = (i + 1 + off) / n * TAU; x.fillStyle = i % 2 ? a : b; x.beginPath(); x.arc(c, c, r(R1), t0, t1); x.arc(c, c, r(R0), t1, t0, true); x.closePath(); x.fill(); } };
    wedges(3.4, 7.8, 32, 'rgba(120,118,112,0.55)', 'rgba(236,228,210,0.35)');
    wedges(7.8, 12.6, 48, 'rgba(236,228,210,0.25)', 'rgba(132,128,120,0.45)', 0.5);
    marble('#1e3a31', '#7fae98', 13.9, D.IN + 0.1);      // the border, dark green
    x.strokeStyle = '#b8963e'; for (const [R, w] of [[3.3, 5], [3.45, 2], [7.8, 4], [12.6, 4], [13.8, 6], [13.95, 2], [D.IN - 0.2, 3]]) { x.lineWidth = w * S / 2048; x.beginPath(); x.arc(c, c, r(R), 0, TAU); x.stroke(); }
    // brass stars round the border
    x.fillStyle = 'rgba(200,170,90,0.9)'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, R = r(14.8), sx = c + Math.sin(a) * R, sy = c - Math.cos(a) * R, s = r(0.18); x.beginPath(); for (let j = 0; j < 8; j++) { const q = j / 8 * TAU, rr = j % 2 ? s * 0.4 : s; x.lineTo(sx + Math.sin(q) * rr, sy - Math.cos(q) * rr); } x.closePath(); x.fill(); }
    // the round kept clear at the back (layout.jars): an inlay of dark stone in a brass ring, a five-pointed rosette in it
    { const jx = c + (L.jars.x - D.x) * k, jy = c + (L.jars.z - D.z) * k, R = r(L.jars.r);
      x.fillStyle = '#25352f'; x.beginPath(); x.arc(jx, jy, R, 0, TAU); x.fill();
      x.strokeStyle = '#b8963e'; x.lineWidth = 5 * S / 2048; x.beginPath(); x.arc(jx, jy, R, 0, TAU); x.stroke(); x.beginPath(); x.arc(jx, jy, R * 0.92, 0, TAU); x.stroke();
      x.fillStyle = 'rgba(200,170,90,0.55)'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.beginPath(); x.ellipse(jx + Math.sin(a) * R * 0.55, jy - Math.cos(a) * R * 0.55, R * 0.1, R * 0.28, a, 0, TAU); x.fill(); } }
    // a little wear: the polish
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},0.025)`; x.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 6, 1); }
  });
}

// ------------------------------------------------------------------ the galaxy --
// The map is laid on the dome by its angle from the crown: a point at (rho, phi) on the canvas (rho from its middle, 0.5
// at the rim of the dome) is at theta = rho * pi from straight up, phi round from +z towards +x. Seen from below it reads
// turned, never mirrored.
const toCanvas = (rho, phi, S) => [S * (0.5 + rho * Math.sin(phi)), S * (0.5 - rho * Math.cos(phi))];
const toDir = (rho, phi, out = new THREE.Vector3()) => { const th = rho * Math.PI; return out.set(Math.sin(th) * Math.sin(phi), Math.cos(th), Math.sin(th) * Math.cos(phi)); };
const PITCH = 0.3, ARM0 = 0.035, GR = 0.36;      // the arms' pitch (radians), where they start and how far the disc goes (in rho)
const armPhi = (arm, rho) => arm * Math.PI / 2 + Math.log(Math.max(ARM0, rho) / ARM0) / Math.tan(PITCH);

function galaxyMap(lowmem) {
  const S = lowmem ? 1024 : 2048, k = S / 2048, rnd = rng(2027), c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), P = (rho, phi) => toCanvas(rho, phi, S);
  // the deep: near black, a breath of violet towards the middle
  let gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, '#191532'); gr.addColorStop(0.42, '#0d0e24'); gr.addColorStop(0.8, '#05060f'); gr.addColorStop(1, '#03040a');
  x.fillStyle = gr; x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'lighter';
  // far stars everywhere, faint
  for (let i = 0; i < 2600 * k; i++) { const a = 0.15 + rnd() * 0.5; x.fillStyle = `rgba(${200 + rnd() * 55 | 0},${200 + rnd() * 55 | 0},255,${a})`; x.fillRect(rnd() * S, rnd() * S, k * (rnd() < 0.08 ? 2 : 1), k * (rnd() < 0.08 ? 2 : 1)); }
  // the disc's haze
  gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * GR); gr.addColorStop(0, 'rgba(255,214,160,0.55)'); gr.addColorStop(0.15, 'rgba(210,150,210,0.22)'); gr.addColorStop(0.55, 'rgba(90,100,200,0.10)'); gr.addColorStop(1, 'rgba(40,50,120,0)');
  x.fillStyle = gr; x.fillRect(0, 0, S, S);
  // the arms: four, two strong and two weak, of stars along logarithmic spirals
  const N = (lowmem ? 26000 : 70000);
  for (let i = 0; i < N; i++) {
    const arm = i % 4, strong = arm % 2 === 0, t = rnd(), rho = ARM0 + (GR - ARM0) * Math.pow(t, strong ? 0.85 : 1.1);
    const spread = (strong ? 0.16 : 0.26) * (0.5 + rho / GR), phi = armPhi(arm, rho) + gauss(rnd) * spread, rr = rho * (1 + gauss(rnd) * 0.045);
    const [px, py] = P(rr, phi), f = rho / GR, warm = Math.max(0, 1 - f * 2.2);
    const cr = 150 + 105 * warm + rnd() * 20, cg = 170 + 60 * warm, cb = 255 - 60 * warm, a = (strong ? 0.22 : 0.13) * (0.4 + rnd() * 0.8) * (1 - f * 0.55);
    x.fillStyle = `rgba(${cr | 0},${cg | 0},${cb | 0},${a})`; const s = (rnd() < 0.05 ? 2.4 : 1.2) * k * 1.6; x.fillRect(px, py, s, s);
  }
  // knots of new stars along the strong arms, pink and blue
  for (let i = 0; i < 70; i++) { const arm = (i % 2) * 2, rho = ARM0 * 3 + rnd() * (GR - ARM0 * 3), phi = armPhi(arm, rho) + gauss(rnd) * 0.08, [px, py] = P(rho, phi), R = (6 + rnd() * 14) * k;
    gr = x.createRadialGradient(px, py, 0, px, py, R); gr.addColorStop(0, rnd() < 0.6 ? 'rgba(255,150,200,0.55)' : 'rgba(150,200,255,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(px - R, py - R, R * 2, R * 2); }
  // the core
  gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.07); gr.addColorStop(0, 'rgba(255,248,225,0.95)'); gr.addColorStop(0.3, 'rgba(255,220,160,0.6)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
  x.fillStyle = gr; x.fillRect(0, 0, S, S);
  // dust lanes: dark, along the inside of the strong arms
  x.globalCompositeOperation = 'source-over';
  for (const arm of [0, 2]) { x.strokeStyle = 'rgba(8,6,16,0.32)'; x.lineWidth = 7 * k; x.lineCap = 'round'; x.beginPath(); for (let rho = ARM0 * 1.6; rho < GR * 0.9; rho += 0.003) { const [px, py] = P(rho, armPhi(arm, rho) - 0.22); if (rho === ARM0 * 1.6) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); }
  // the star chart over it: meridians and parallels in thin gold, ticks round the rim
  x.strokeStyle = 'rgba(214,180,100,0.34)'; x.lineWidth = 1.6 * k;
  for (let i = 0; i < 24; i++) { const phi = i / 24 * TAU, [a, b] = P(0.04, phi), [e, f] = P(0.5, phi); x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }
  for (const rho of [0.1, 0.2, 0.3, 0.4]) { x.lineWidth = (rho === 0.4 ? 2.6 : 1.6) * k; x.beginPath(); x.arc(S / 2, S / 2, rho * S, 0, TAU); x.stroke(); }
  x.strokeStyle = 'rgba(214,180,100,0.5)'; x.lineWidth = 2 * k; for (let i = 0; i < 144; i++) { const phi = i / 144 * TAU, [a, b] = P(0.4, phi), [e, f] = P(i % 6 ? 0.408 : 0.42, phi); x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }
  // the museums of the galaxy: along the arms and between them; on the Sun's arm, two together
  const marks = [], SUN = { rho: 0.255, arm: 1 };
  const earthPhi = armPhi(SUN.arm, SUN.rho) + 0.04;
  marks.push({ rho: SUN.rho, phi: earthPhi, kind: 'earth' }, { rho: SUN.rho + 0.016, phi: earthPhi + 0.05, kind: 'moon' });
  for (let i = 0; marks.length < 40 && i < 400; i++) {
    const arm = i % 4, rho = 0.07 + rnd() * (GR - 0.09), phi = armPhi(arm, rho) + gauss(rnd) * 0.2;
    if (marks.some(m => { const [a, b] = P(m.rho, m.phi), [e, f] = P(rho, phi); return Math.hypot(a - e, b - f) < 70 * k; })) continue;
    marks.push({ rho, phi, kind: 'museum' });
  }
  // routes: each museum to its nearest two, faint green arcs, dashed
  x.strokeStyle = 'rgba(125,255,160,0.22)'; x.lineWidth = 2 * k; x.setLineDash([10 * k, 8 * k]);
  const drawn = new Set();
  for (let i = 0; i < marks.length; i++) {
    const [ax, ay] = P(marks[i].rho, marks[i].phi);
    const near = marks.map((m, j) => { const [bx, by] = P(m.rho, m.phi); return { j, d: Math.hypot(bx - ax, by - ay), bx, by }; }).filter(q => q.j !== i).sort((p, q) => p.d - q.d).slice(0, 2);
    for (const q of near) { const key = Math.min(i, q.j) + ':' + Math.max(i, q.j); if (drawn.has(key)) continue; drawn.add(key);
      const mx = (ax + q.bx) / 2 + (q.by - ay) * 0.15, my = (ay + q.by) / 2 - (q.bx - ax) * 0.15; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, q.bx, q.by); x.stroke(); }
  }
  x.setLineDash([]);
  // each mark's glow (the mark itself is drawn crisp over it, as a point: buildGalaxy)
  x.globalCompositeOperation = 'lighter';
  for (const m of marks) { const [px, py] = P(m.rho, m.phi), R = (m.kind === 'museum' ? 26 : 40) * k; gr = x.createRadialGradient(px, py, 0, px, py, R); gr.addColorStop(0, 'rgba(125,255,160,0.45)'); gr.addColorStop(1, 'rgba(125,255,160,0)'); x.fillStyle = gr; x.fillRect(px - R, py - R, 2 * R, 2 * R); }
  x.globalCompositeOperation = 'source-over';
  // names: a handful in the visitors' numerals (a word of them, three or four marks), and the one we know
  const nm = rng(77);
  marks.filter(m => m.kind === 'museum').slice(0, 9).forEach(m => { const [px, py] = P(m.rho, m.phi), n = 3 + Math.floor(nm() * 2), s = 22 * k; for (let j = 0; j < n; j++) drawGlyph(x, 1 + Math.floor(nm() * 20), px + 30 * k + j * s * 1.1 + s / 2, py + 22 * k, s, { colour: 'rgba(125,255,160,0.8)', rim: 'rgba(2,10,5,0.7)' }); });
  { const e = marks[0], [px, py] = P(e.rho, e.phi); x.font = `600 ${Math.round(30 * k)}px "Iowan Old Style", Palatino, Georgia, serif`; x.textAlign = 'right'; x.textBaseline = 'middle';
    x.lineWidth = 5 * k; x.strokeStyle = 'rgba(3,4,10,0.85)'; x.strokeText('Art Institute', px - 30 * k, py); x.fillStyle = '#f1dfa8'; x.fillText('Art Institute', px - 30 * k, py); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { tex, marks };
}
// The fine stars laid over the map (tiled, many times over), so it holds up seen from a jump right under the dome.
function fineStars() {
  const t = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 90; i++) { const b = 120 + r() * 135 | 0, s = r() < 0.15 ? 2 : 1; x.fillStyle = `rgb(${b},${b},${Math.min(255, b + 30)})`; x.fillRect(r() * w | 0, r() * h | 0, s, s); } }, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
// A gallery's mark: a pediment on three columns on a step, in the visitors' green, with a dark edge to read on the map.
function galleryGlyph() {
  return canvasTex(128, 128, (x, w) => {
    const s = w / 24, draw = (col, grow) => { x.fillStyle = col; x.strokeStyle = col; x.lineJoin = 'round'; x.lineWidth = grow * s;
      x.beginPath(); x.moveTo(3 * s, 9 * s); x.lineTo(12 * s, 3.5 * s); x.lineTo(21 * s, 9 * s); x.closePath(); x.fill(); if (grow) x.stroke();
      for (const cx of [6, 12, 18]) { x.fillRect((cx - 1.3) * s - grow * s / 2, 10.5 * s - grow * s / 2, 2.6 * s + grow * s, 7.5 * s + grow * s); }
      x.fillRect(3 * s - grow * s / 2, 18.6 * s - grow * s / 2, 18 * s + grow * s, 2.2 * s + grow * s); };
    draw('rgba(2,12,6,0.85)', 2.2); draw(GLYPH_GREEN, 0);
  });
}
// The marks lie on the dome (the owner, 2026-12-08: "the house logos are not on the actual dome"): each a small patch of
// the shell itself, 2 cm in from it, its foot towards the rim and its pediment towards the crown, so it is drawn into the
// map from every camera (no longer a point turned to the eye, standing out in front of the surface).
const MARK_V = `attribute float pulse; varying float vP; varying vec2 vQ;
void main() { vP = pulse; vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MARK_F = `uniform sampler2D map; uniform float uT; uniform float uCalm; varying float vP; varying vec2 vQ;
void main() {
  vec2 q = vQ; vec4 c = vec4(0.0);
  if (vP > 0.5) {
    vec2 g = (q - 0.5) * 2.6 + 0.5; if (g.x >= 0.0 && g.x <= 1.0 && g.y >= 0.0 && g.y <= 1.0) c = texture2D(map, g);
    float d = length(q - 0.5) * 2.0, ph = fract(uT * 0.4), r = uCalm > 0.5 ? 0.62 : 0.42 + 0.55 * ph, a = uCalm > 0.5 ? 0.55 + 0.2 * sin(uT * 1.2) : (1.0 - ph);
    float ring = smoothstep(0.07, 0.0, abs(d - r)) * a;
    c.rgb = c.rgb * c.a + vec3(0.49, 1.0, 0.63) * ring; c.a = max(c.a, ring);
  } else c = texture2D(map, q);
  if (c.a < 0.03) discard; gl_FragColor = vec4(c.rgb, c.a);
}`;
function buildGalaxy(D, lowmem) {
  const { tex, marks } = galaxyMap(lowmem), g = new THREE.Group(); g.name = 'galaxy map';
  // the inner shell, its UVs laid from the crown down (see toCanvas)
  const geo = new THREE.SphereGeometry(D.IN, 96, 40, 0, TAU, 0, Math.PI / 2), p = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const rho = Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI, phi = Math.atan2(v.x, v.z); uv.setXY(i, 0.5 + rho * Math.sin(phi), 0.5 + rho * Math.cos(phi)); }
  const detail = fineStars();
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  mat.onBeforeCompile = sh => { sh.uniforms.uDetail = { value: detail }; sh.uniforms.uBright = mat.userData.bright;
    sh.fragmentShader = 'uniform sampler2D uDetail; uniform float uBright;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  { vec3 base = diffuseColor.rgb; float l = dot(base, vec3(0.33)); diffuseColor.rgb = base * uBright + texture2D(uDetail, vMapUv * 42.0).rgb * (0.18 + 1.6 * l) * uBright; }'); };
  mat.userData.bright = { value: 1 };
  mat.customProgramCacheKey = () => 'moongalaxy';
  const shellIn = new THREE.Mesh(geo, mat); g.add(shellIn);
  // the marks, on the shell: a patch each (G x G quads bent to the sphere, 2 cm in), seen from inside the right way round
  // (u to the viewer's right, v up towards the crown). Sizes as before: a museum 0.85 m, the two of ours 1.15 m, and the
  // pulsing one's patch 2.6 times that for its ring.
  const G = 4, R = D.IN - 0.02, pos = [], uvs = [], pul = [], idx = [], n0 = new THREE.Vector3(), e = new THREE.Vector3(), r = new THREE.Vector3(), w = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  for (const m of marks) {
    toDir(m.rho, m.phi, n0); e.copy(Y).addScaledVector(n0, -n0.y).normalize(); r.crossVectors(n0, e);
    const half = (m.kind === 'museum' ? 0.85 : 1.15) * (m.kind === 'moon' ? 2.6 : 1) / 2, base = pos.length / 3, p = m.kind === 'moon' ? 1 : 0;
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
      const s = i / G, t = j / G;
      w.copy(n0).multiplyScalar(R).addScaledVector(r, (s * 2 - 1) * half).addScaledVector(e, (t * 2 - 1) * half).setLength(R);
      pos.push(w.x, w.y, w.z); uvs.push(s, t); pul.push(p);
    }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = base + j * (G + 1) + i; idx.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); }      // (wound to face in, to the room)
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); pg.setAttribute('pulse', new THREE.Float32BufferAttribute(pul, 1)); pg.setIndex(idx);
  const pm = new THREE.ShaderMaterial({ vertexShader: MARK_V, fragmentShader: MARK_F, uniforms: { map: { value: galleryGlyph() }, uT: { value: 0 }, uCalm: { value: 0 } }, transparent: true, depthWrite: false });
  const pts = new THREE.Mesh(pg, pm); pts.name = 'galaxy marks'; pts.frustumCulled = false; pts.renderOrder = 2; g.add(pts);
  g.position.y = D.WALL;
  return { group: g, mat, marks, pm };
}

// ------------------------------------------------------------------ the bays --
// Things in a bay are built in its own frame: x along the wall (to the right, facing it), y up, z out from the wall into
// the room. bayM(b) takes that frame to the dome's (whose origin is the dome's centre on the floor).
function bayM(D, b) { const a = b.a, M = new THREE.Matrix4(); M.makeRotationY(a + Math.PI); M.setPosition(Math.sin(a) * D.IN, 0, Math.cos(a) * D.IN); return M; }
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

// The books' case, and what fills it out round the books from Earth (the mice's own): spots for those books, in the
// bay's frame. nBooks: how many came.
export const CASE = { w: 3.0, h: 1.2, d: 0.42, z: 0.12, shelves: [0.1, 0.64] };
function bookBay(nBooks, lowmem) {
  const wood = [], stone = [], fill = [], gilt = [], r = rng(31), C = CASE, z0 = C.z, zc = C.z + C.d / 2;
  wood.push(box(C.w, C.h, 0.03, 0, C.h / 2, z0 + 0.015));                                                  // back
  for (const s of [-1, 1]) wood.push(box(0.05, C.h, C.d, s * (C.w / 2 - 0.025), C.h / 2, zc));            // ends
  wood.push(box(C.w + 0.08, 0.05, C.d + 0.05, 0, C.h + 0.025, zc + 0.01));                                   // top
  for (const y of C.shelves) wood.push(box(C.w - 0.1, 0.03, C.d - 0.02, 0, y - 0.015, zc));
  wood.push(box(C.w, 0.08, 0.04, 0, 0.04, z0 + C.d - 0.02));                                                  // plinth
  // the books from Earth stand in the middle of the upper shelf, as many as came (more go on the lower one, in the middle)
  const per = 30, slot = 0.075, upW = Math.min(C.w - 0.6, Math.max(6, Math.min(per, nBooks)) * slot + 0.06), loN = Math.max(0, nBooks - per), loW = loN ? Math.min(C.w - 0.6, loN * slot + 0.06) : 0;
  const spots = [];
  for (let i = 0; i < Math.min(per, nBooks); i++) spots.push({ x: -upW / 2 + 0.05 + i * slot + slot / 2, y: C.shelves[1] + 0.002, z: zc + 0.02 });
  for (let i = 0; i < loN; i++) spots.push({ x: -loW / 2 + 0.05 + (i % Math.floor((C.w - 0.6) / slot)) * slot + slot / 2, y: C.shelves[0] + 0.002, z: zc + 0.02 });
  // the mice's own, round them: crystal bookends either side of the Earth books, then their little volumes (a mouse's
  // books are small), star charts rolled in scrolls, a globe of the Moon, and on top two postcards of Earth and a crystal
  const vol = ['#7a2d5a', '#2d5a7a', '#5a7a2d', '#7a5a2d', '#3d3d7a', '#7a3d3d', '#2d7a6a'], crystal = 0x8dffb4;
  const book = (x, y, h, w, col) => fill.push(tint(box(w, h, 0.12, x, y + h / 2, zc + 0.04), col));
  const shelfRun = (y, x0, x1) => { let x = x0; while (x < x1 - 0.04) { const kind = r(); if (kind < 0.55) { const n = 3 + Math.floor(r() * 6), col = vol[Math.floor(r() * vol.length)]; for (let i = 0; i < n && x < x1 - 0.03; i++) { const w = 0.022 + r() * 0.012, h = 0.08 + r() * 0.06; book(x + w / 2, y, h, w, i % 2 ? col : new THREE.Color(col).offsetHSL(0, 0, 0.08).getStyle()); x += w + 0.003; } x += 0.04; }
      else if (kind < 0.8) { const n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const top = i === 2, g = new THREE.CylinderGeometry(0.022, 0.022, 0.26, 10).rotateZ(Math.PI / 2).translate(x + 0.13, y + 0.023 + (top ? 0.04 : 0), zc + (top ? 0.03 : i * 0.05)); fill.push(tint(g, i % 2 ? '#e8dcbc' : '#d9c79a')); } x += 0.3; }      // (star charts, rolled)
      else if (kind < 0.9) { fill.push(tint(new THREE.SphereGeometry(0.075, 14, 10).translate(x + 0.08, y + 0.11, zc), '#b9b6ae'), tint(new THREE.CylinderGeometry(0.04, 0.05, 0.035, 10).translate(x + 0.08, y + 0.018, zc), '#b8963e')); x += 0.18; }
      else { const n = 4; for (let i = 0; i < n; i++) { const w = 0.1 + r() * 0.03; fill.push(tint(box(w, 0.018, 0.08, x + 0.07, y + 0.009 + i * 0.019, zc + 0.03), vol[(i + 2) % vol.length])); } x += 0.17; } } };
  const bookend = (x, y) => { const g = new THREE.OctahedronGeometry(0.07, 0).scale(0.7, 1.4, 0.7).translate(x, y + 0.095, zc); fill.push(tint(g, crystal)); };
  const up = C.shelves[1], lo = C.shelves[0];
  if (nBooks > 0) { bookend(-upW / 2 - 0.02, up); bookend(upW / 2 + 0.02, up); shelfRun(up, -C.w / 2 + 0.07, -upW / 2 - 0.1); shelfRun(up, upW / 2 + 0.1, C.w / 2 - 0.07); }
  else shelfRun(up, -C.w / 2 + 0.07, C.w / 2 - 0.07);
  if (loN) { shelfRun(lo, -C.w / 2 + 0.07, -loW / 2 - 0.05); shelfRun(lo, loW / 2 + 0.05, C.w / 2 - 0.07); } else shelfRun(lo, -C.w / 2 + 0.07, C.w / 2 - 0.07);
  // on top: a crystal, a brass telescope on its stand
  fill.push(tint(new THREE.OctahedronGeometry(0.09, 0).scale(0.8, 1.6, 0.8).translate(C.w / 2 - 0.3, C.h + 0.19, zc), crystal));
  gilt.push(new THREE.CylinderGeometry(0.03, 0.045, 0.5, 10).rotateZ(1.2).translate(-C.w / 2 + 0.55, C.h + 0.36, zc), new THREE.CylinderGeometry(0.008, 0.008, 0.336, 6).translate(-C.w / 2 + 0.55, C.h + 0.172, zc), new THREE.CylinderGeometry(0.06, 0.07, 0.016, 10).translate(-C.w / 2 + 0.55, C.h + 0.012, zc));      // (their feet 4 mm up in the case's top: they were in the plane of its underside)
  // the lectern, out in front, the mice's star atlas open on it
  const lz = 1.4;
  wood.push(box(0.08, 1.0, 0.08, 0, 0.5, lz), box(0.5, 0.03, 0.36, 0, 0.012, lz));
  const desk = new THREE.BoxGeometry(0.62, 0.035, 0.44).rotateX(0.38).translate(0, 1.04, lz + 0.02); wood.push(desk);
  return { wood, stone, fill, gilt, spots, lectern: { z: lz }, upW };
}
// postcards of Earth, standing on the case; and the atlas's open pages
function paperTex() {
  return canvasTex(512, 256, (x, w, h) => {
    // two postcards side by side: the Earth over the Moon's edge; Chicago's lakefront at night
    x.fillStyle = '#f3ecda'; x.fillRect(0, 0, 256, 176); x.fillRect(256, 0, 256, 176);
    x.fillStyle = '#05060c'; x.fillRect(10, 10, 236, 156); const gr = x.createRadialGradient(150, 70, 4, 140, 80, 46); gr.addColorStop(0, '#9fd2ff'); gr.addColorStop(0.6, '#2f6fb8'); gr.addColorStop(1, '#0c2a55'); x.fillStyle = gr; x.beginPath(); x.arc(140, 80, 40, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.75)'; x.beginPath(); x.ellipse(128, 70, 18, 7, 0.4, 0, TAU); x.fill(); x.fillStyle = '#4f8a4a'; x.beginPath(); x.ellipse(150, 92, 12, 9, -0.3, 0, TAU); x.fill();
    x.fillStyle = '#8c8a84'; x.beginPath(); x.ellipse(128, 190, 190, 52, 0, Math.PI, TAU); x.fill();
    x.fillStyle = '#0b1530'; x.fillRect(266, 10, 236, 156); x.fillStyle = '#16203e'; x.fillRect(266, 120, 236, 46);
    for (let i = 0; i < 14; i++) { const bx = 276 + i * 16, bh = 30 + ((i * 37) % 60); x.fillStyle = '#1d2236'; x.fillRect(bx, 120 - bh, 13, bh); x.fillStyle = '#ffd98a'; for (let j = 0; j < bh / 8; j++) if ((i + j) % 3) x.fillRect(bx + 3, 124 - bh + j * 8, 2, 3); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,217,138,0.5)'; x.fillRect(266 + i * 6, 130 + (i % 3) * 8, 3, 1); }
    // the atlas's pages: a star chart, cream, on the lower half
    x.fillStyle = '#ece3c8'; x.fillRect(0, 176, w, 80); x.strokeStyle = 'rgba(60,50,30,0.5)'; x.lineWidth = 1;
    for (let p = 0; p < 2; p++) { const cx = 128 + p * 256, cy = 216; x.beginPath(); x.arc(cx, cy, 34, 0, TAU); x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(i) * 34, cy + Math.sin(i) * 34); x.stroke(); } x.fillStyle = '#2a6a3a'; const r = rng(3 + p); for (let i = 0; i < 22; i++) x.fillRect(cx - 90 + r() * 180, 184 + r() * 64, 2, 2); }
    x.fillStyle = 'rgba(60,50,30,0.6)'; x.fillRect(255, 176, 2, 80);
  });
}

// The cabinet: a glazed wall case of the lost property, lit inside; spots for what came, and the mice's own curiosities
// in any left over, in the bay's frame.
export const CABINET = { w: 2.2, h: 1.86, d: 0.56, z: 0.12, base: 0.32, shelves: [0.32, 0.92, 1.5] };
function cabinetBay(nItems) {
  const C = CABINET, wood = [], gilt = [], glass = [], back = [], fill = [], lamp = [], zc = C.z + C.d / 2, y1 = C.base + C.h;
  wood.push(box(C.w + 0.1, C.base, C.d + 0.1, 0, C.base / 2, zc));
  back.push(box(C.w, C.h - 0.004, 0.02, 0, C.base + C.h / 2, C.z + 0.01));      // (2 mm short of the base and the crown: its ends were in the plane of the posts')
  for (const s of [-1, 1]) for (const zz of [C.z + 0.02, C.z + C.d]) { const rear = zz < zc; gilt.push(box(0.04, C.h, rear ? 0.036 : 0.04, s * C.w / 2, C.base + C.h / 2, rear ? zz + 0.002 : zz)); }      // (the rear posts' backs inside the back board: they were in its plane)
  gilt.push(box(C.w + 0.12, 0.08, C.d + 0.12, 0, y1 + 0.04, zc), box(C.w + 0.04, 0.03, 0.04, 0, C.base + 0.015, C.z + C.d));
  glass.push(new THREE.PlaneGeometry(C.w, C.h).translate(0, C.base + C.h / 2, C.z + C.d));
  for (const s of [-1, 1]) glass.push(new THREE.PlaneGeometry(C.d, C.h).rotateY(s * Math.PI / 2).translate(s * C.w / 2, C.base + C.h / 2, zc));
  for (const y of C.shelves.slice(1)) glass.push(new THREE.BoxGeometry(C.w - 0.06, 0.012, C.d - 0.06).translate(0, y, zc));
  lamp.push(box(C.w - 0.2, 0.02, 0.04, 0, y1 - 0.03, C.z + C.d - 0.08));
  // three to a shelf, three shelves (the case's floor and two of glass)
  const spots = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) spots.push({ x: (i - 1) * C.w / 3, y: C.shelves[j] + 0.012, z: zc + 0.02 });
  // order: the middle shelf first, the middle of each first
  const order = [4, 3, 5, 7, 1, 6, 8, 0, 2].map(i => spots[i]);
  // what the cargo leaves empty: the mice's curiosities, every spot of it, so the case never stands half bare (the owner:
  // "empty book shelves?"), a little bigger than life, as a mouse would show them
  const r = rng(12), free = order.slice(Math.min(order.length, nItems));
  for (const s0 of free) { const k = r(), s = { x: s0.x, y: s0.y, z: s0.z }; const at = fill.length;
    if (k < 0.33) fill.push(tint(new THREE.IcosahedronGeometry(0.11, 0).scale(1, 0.75, 1).translate(s.x, s.y + 0.08, s.z), '#6b5a8a'), tint(new THREE.OctahedronGeometry(0.05, 0).scale(0.7, 1.3, 0.7).translate(s.x + 0.05, s.y + 0.13, s.z + 0.04), '#8dffb4'));
    else if (k < 0.66) fill.push(tint(new THREE.CylinderGeometry(0.12, 0.05, 0.05, 16).translate(s.x, s.y + 0.06, s.z), '#c9ccd2'), tint(new THREE.SphereGeometry(0.06, 12, 8, 0, TAU, 0, Math.PI / 2).translate(s.x, s.y + 0.085, s.z), '#9fe8ff'), tint(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 12).translate(s.x, s.y + 0.01, s.z), '#3a3f47'));
    else fill.push(tint(new THREE.SphereGeometry(0.09, 14, 10).translate(s.x, s.y + 0.11, s.z), '#cdb67a'), tint(new THREE.CylinderGeometry(0.035, 0.05, 0.02, 10).translate(s.x, s.y + 0.01, s.z), '#5a3a22'));
    for (let j = at; j < fill.length; j++) fill[j].translate(-s.x, -s.y, -s.z).scale(1.7, 1.7, 1.7).translate(s.x, s.y, s.z); }
  // and at the back of every shelf, between the spots, the mice's small things: a crystal on a stand, a postcard of Earth
  // propped up, a pair of tiny bound volumes (what comes from Earth is often small: a pen, a key; the shelf is never bare)
  for (let j = 0; j < 3; j++) for (const sx of [-1, 1]) { const x = sx * C.w / 6, y = C.shelves[j] + 0.012, z = C.z + 0.13, k = r();
    if (k < 0.34) fill.push(tint(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 10).translate(x, y + 0.015, z), '#b8963e'), tint(new THREE.OctahedronGeometry(0.08, 0).scale(0.6, 1.5, 0.6).translate(x, y + 0.15, z), '#8dffb4'));
    else if (k < 0.67) fill.push(tint(new THREE.BoxGeometry(0.22, 0.15, 0.01).rotateX(-0.2).translate(x, y + 0.075, z), '#3d6fa8'), tint(new THREE.BoxGeometry(0.2, 0.06, 0.012).rotateX(-0.2).translate(x, y + 0.035, z + 0.012), '#e8dcbc'));
    else for (let i = 0; i < 3; i++) fill.push(tint(box(0.035, 0.16 + i * 0.015, 0.11, x - 0.05 + i * 0.045, y + 0.08 + i * 0.0075, z), ['#6b2430', '#24405e', '#2e5a3a'][i])); }
  return { wood, gilt, glass, back, fill, lamp, spots: order };
}

// The flat run of the drum, where the pictures hang: from the first pilaster to the last, N facets of df each, every bay
// an odd number of them (one, for the usual twenty) so a facet is centred on each picture. Each facet touches the circle
// of radius D.IN at its middle; its corners are at RV (= D.IN / cf). None if the bays are too wide to keep the corners
// inside the drum's wall (no more than ~0.36 rad a facet: 11 cm out at 20 pictures, 25 at the widest).
function facets(D, L) {
  const pl = L.pilasters; if (!pl || pl.length < 2) return null;
  const cnt = pl.length - 1, da = (pl[cnt] - pl[0]) / cnt; let m = Math.max(1, Math.ceil(da / 0.36 - 1e-6)); if (m % 2 === 0) m++;
  const df = da / m, cf = Math.cos(df / 2);
  return { A0: pl[0], A1: pl[cnt], N: cnt * m, df, cf, RV: D.IN / cf };
}
// The floor: the circle, out to the facets' corners along the flat run (a fan from the middle; its UVs as a circle of
// radius D.IN's, so the floor's picture lies as it did).
function floorDisc(D, F, DOOR_A) {
  const pts = [], add = (a, r) => pts.push([Math.sin(a) * r, Math.cos(a) * r]);
  if (!F) for (let i = 0; i < 96; i++) add(i / 96 * TAU, D.IN);
  else {
    const round = (t0, t1) => { const n = Math.max(2, Math.ceil(96 * (t1 - t0) / TAU)); for (let i = 0; i < n; i++) add(t0 + (t1 - t0) * i / n, D.IN); };
    round(F.A1 - TAU, F.A0);
    add(F.A0, D.IN); for (let i = 0; i <= F.N; i++) add(F.A0 + i * F.df, F.RV + 0.01); add(F.A1, D.IN);
  }
  const pos = [], uv = [], u = (x, z) => [(x / D.IN + 1) / 2, (-z / D.IN + 1) / 2];
  for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; pos.push(0, 0, 0, x0, 0, z0, x1, 0, z1); uv.push(0.5, 0.5, ...u(x0, z0), ...u(x1, z1)); }      // (wound to face up)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  void DOOR_A; return g;
}

// ------------------------------------------------------------------ the room --
/** d: the dome's group (its origin the dome's centre on the floor); L: domeLayout(); opts: { lowmem, nBooks, nItems,
 * lampMat, edge (gilt) }. Returns what src/moon.js hands on: the materials setLights turns up, the hang, the spots. */
export function buildDomeInside(d, D, L, opts) {
  const lowmem = !!opts.lowmem, lampMat = opts.lampMat, DOOR_A = (D.DOOR_W / 2) / D.R;
  const gilt = std(0xc9a24e, { metalness: 0.75, roughness: 0.32, emissive: 0x3a2a08, emissiveIntensity: 0.5 });
  const stone = std(0xe9dfc6, { roughness: 0.55, emissive: 0x1a160e, emissiveIntensity: 0.6 });
  const wood = std(0x4a2c1a, { roughness: 0.55, emissive: 0x120804, emissiveIntensity: 0.6 });
  const giltG = [], stoneG = [], woodG = [], lampG = [];
  // the drum's inside. Where the pictures hang it is flat, a facet to each bay, pilasters at the corners (the owner,
  // 2026-12-08: "animations angle on the moon base seems off"): a picture's show is staged on a straight wall and a flat
  // floor in front of it (src/paintlife.js), and its label, lamp and glow are laid along the wall; on the round drum the
  // wall curved away from all of them. Each facet is tangent to the old circle at its picture (where layout.slots hang
  // them), its corners a little further out (in the drum's thickness); the reading and cabinet bays and the door, round.
  const F = facets(D, L), ROUND = TAU - 2 * DOOR_A;
  const wallInTex = wallTexture(D, lowmem); wallInTex.wrapS = THREE.RepeatWrapping; wallInTex.repeat.set(12, 1);
  // a piece of the drum from angle t0 to t1, n sides, radius r; its u in the whole drum's measure (the damask runs on)
  const drumPiece = (t0, t1, n, r, flat) => { let g = new THREE.CylinderGeometry(r, r, D.WALL, n, 1, true, t0, t1 - t0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (t0 - DOOR_A + uv.getX(i) * (t1 - t0)) / ROUND); g.translate(0, D.WALL / 2, 0); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); } return g; };
  const roundN = (t0, t1) => Math.max(2, Math.ceil(120 * (t1 - t0) / TAU));
  const wallIn = merge(F ? [drumPiece(DOOR_A, F.A0, roundN(DOOR_A, F.A0), D.IN), drumPiece(F.A0, F.A1, F.N, F.RV, true), drumPiece(F.A1, TAU - DOOR_A, roundN(F.A1, TAU - DOOR_A), D.IN)] : [drumPiece(DOOR_A, TAU - DOOR_A, 120, D.IN)]);
  const wallInMat = std(0xffffff, { map: wallInTex, side: THREE.BackSide, roughness: 0.8, emissive: 0x1c0a0c, emissiveIntensity: 0.5 });
  d.add(new THREE.Mesh(wallIn, wallInMat));
  { const lin = new THREE.CylinderGeometry(D.IN, D.IN, D.WALL - D.DOOR_H, 12, 1, true, -DOOR_A, 2 * DOOR_A), uv = lin.attributes.uv;      // (and over the door, the same wall)
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * DOOR_A / TAU, (D.DOOR_H + uv.getY(i) * (D.WALL - D.DOOR_H)) / D.WALL);
    lin.translate(0, D.DOOR_H + (D.WALL - D.DOOR_H) / 2, 0); d.add(new THREE.Mesh(lin, wallInMat)); }
  // the mouldings, round the drum but the door: skirting, dado rail, picture rail, cornice (a lathe each, in one mesh each;
  // along the facets, a polygon held the same depth off the wall)
  const lathe = (pts, n, t0, t1, k = 1) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * k, y)), n, t0, t1 - t0);
  const ring = pts => F ? [lathe(pts, roundN(DOOR_A, F.A0), DOOR_A, F.A0), lathe(pts, F.N, F.A0, F.A1, 1 / F.cf), lathe(pts, roundN(F.A1, TAU - DOOR_A), F.A1, TAU - DOOR_A)] : [lathe(pts, 120, DOOR_A, TAU - DOOR_A)];
  const I = D.IN - 0.002;
  giltG.push(...ring([[I, WALLS.dado - 0.03], [I - 0.035, WALLS.dado - 0.02], [I - 0.04, WALLS.dado + 0.02], [I, WALLS.dado + 0.035]]), ...ring([[I, WALLS.rail - 0.025], [I - 0.04, WALLS.rail - 0.015], [I - 0.045, WALLS.rail + 0.02], [I, WALLS.rail + 0.035]]));
  woodG.push(...ring([[I, -0.01], [I - 0.03, -0.01], [I - 0.03, WALLS.skirt], [I, WALLS.skirt + 0.02]]));      // (its foot a centimetre under the ground: in the ground's own plane, it flickered through)
  stoneG.push(...ring([[I, WALLS.frieze], [I - 0.06, WALLS.frieze + 0.04], [I - 0.08, WALLS.frieze + 0.12], [I - 0.2, D.WALL - 0.1], [I - 0.32, D.WALL - 0.04], [I - 0.32, D.WALL]]));
  // the cove: a line of warm light along the top of the cornice, washing up into the dome's rim
  lampG.push(...ring([[I - 0.3, D.WALL + 0.005], [I - 0.05, D.WALL + 0.005]]));
  // pilasters between the pictures' bays, at the facets' corners: cream stone, a gilt cap and base. The two at the ends,
  // where the flat wall meets the round, step back to the round wall too (and the wall itself turns the corner behind them).
  const P = new THREE.Matrix4(), Q = new THREE.Matrix4(), RP = F ? F.RV : D.IN, CIRC = TAU * D.IN, wingG = [];
  L.pilasters.forEach((a, j) => {
    const end = F && (j === 0 || j === L.pilasters.length - 1), back = RP + 0.03, front = end ? D.IN - 0.06 : RP - 0.06, dep = back - front, mid = (back + front) / 2;
    P.makeRotationY(a + Math.PI); P.setPosition(Math.sin(a) * mid, 0, Math.cos(a) * mid);
    const h = WALLS.rail - WALLS.dado - 0.07;      // (its ends 5 mm inside the gilt base and cap: they were in one plane, top and bottom)
    stoneG.push(new THREE.BoxGeometry(0.3, h, dep).translate(0, WALLS.dado + 0.035 + h / 2, 0).applyMatrix4(P));
    giltG.push(new THREE.BoxGeometry(0.36, 0.08, dep + 0.02).translate(0, WALLS.rail - 0.07, 0).applyMatrix4(P), new THREE.BoxGeometry(0.34, 0.06, dep + 0.02).translate(0, WALLS.dado + 0.06, 0).applyMatrix4(P));
    if (end) {      // (the step from the round wall out to the corner, papered, floor to cornice)
      const g = box(0.02, D.WALL, RP - D.IN + 0.04, 0, D.WALL / 2, 0), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const along = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i); uv.setXY(i, along / CIRC, p.getY(i) / D.WALL); }
      P.setPosition(Math.sin(a) * (RP + D.IN) / 2, 0, Math.cos(a) * (RP + D.IN) / 2); wingG.push(g.applyMatrix4(P));
    }
  });
  // the bays: their wing walls, stone, coming out from the drum, a gilt cornice along each
  const bays = {};
  for (const [key, b] of Object.entries(L.bays)) {
    const M = bayM(D, b), half = D.IN * Math.sin(b.half), h = Math.min(b.h, D.WALL);
    for (const s of [-1, 1]) {
      // (its faces papered as the drum is: u in the drum's own measure, so the damask and the dado run on round the corner)
      const g = box(0.3, h - 0.01, b.depth, s * half, (h - 0.01) / 2, b.depth / 2 + 0.05), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const along = Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i); uv.setXY(i, along / CIRC, p.getY(i) / D.WALL); }
      wingG.push(g.applyMatrix4(M));
      giltG.push(box(0.36, 0.08, b.depth + 0.04, s * half, h - 0.04, b.depth / 2 + 0.05).applyMatrix4(M));
      for (const y of [WALLS.dado, WALLS.rail]) giltG.push(box(0.34, 0.05, b.depth + 0.02, s * half, y, b.depth / 2 + 0.05).applyMatrix4(M));
    }
    bays[key] = { M, b };
  }
  d.add(new THREE.Mesh(merge(wingG), std(0xffffff, { map: wallInTex, roughness: 0.8, emissive: 0x1c0a0c, emissiveIntensity: 0.5 })));
  // the reading bay
  const BB = bookBay(opts.nBooks || 0, lowmem), mB = bays.books.M;
  woodG.push(...BB.wood.map(g => g.applyMatrix4(mB))); giltG.push(...BB.gilt.map(g => g.applyMatrix4(mB)));
  const fillG = BB.fill.map(g => g.applyMatrix4(mB));
  const paper = paperTex(), cards = [];
  { const C = CASE, zc = C.z + 0.1;
    for (const [i, x] of [[0, -0.75], [1, -0.1]]) { const g = new THREE.PlaneGeometry(0.3, 0.205), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + uv.getX(k)) * 0.5, 1 - 176 / 256 + uv.getY(k) * 176 / 256); g.rotateX(-0.12).translate(x, C.h + 0.11, zc + 0.05); cards.push(g.applyMatrix4(mB)); }
    const lz = BB.lectern.z, pg = new THREE.PlaneGeometry(0.56, 0.38), uv = pg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k), uv.getY(k) * 80 / 256);
    pg.rotateX(-Math.PI / 2 + 0.38).translate(0, 1.064, lz + 0.02); cards.push(pg.applyMatrix4(mB)); }
  const paperM = new THREE.Mesh(merge(cards), std(0xffffff, { map: paper, emissiveMap: paper, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.8, side: THREE.DoubleSide }));
  d.add(paperM);
  // the cabinet bay
  const CB = cabinetBay(opts.nItems || 0), mC = bays.cabinet.M;
  woodG.push(...CB.wood.map(g => g.applyMatrix4(mC))); giltG.push(...CB.gilt.map(g => g.applyMatrix4(mC))); fillG.push(...CB.fill.map(g => g.applyMatrix4(mC))); lampG.push(...CB.lamp.map(g => g.applyMatrix4(mC)));
  d.add(new THREE.Mesh(merge(CB.back.map(g => g.applyMatrix4(mC))), std(0x16233f, { roughness: 0.95, emissive: 0x0c1428, emissiveIntensity: 0.9 })));
  const glassM = new THREE.Mesh(merge(CB.glass.map(g => g.applyMatrix4(mC))), new THREE.MeshStandardMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  glassM.renderOrder = 4; d.add(glassM);
  { const label = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#0c1a2c'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2cd94'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 46; do { x.font = `italic ${s}px Georgia, serif`; s -= 2; } while (x.measureText('Curiosities from Earth').width > w * 0.9); x.fillText('Curiosities from Earth', w / 2, h / 2); });
    const lb = new THREE.PlaneGeometry(1.1, 0.2).translate(0, CABINET.base / 2, CABINET.z + CABINET.d + 0.056).applyMatrix4(mC);
    d.add(new THREE.Mesh(lb, std(0xffffff, { map: label, emissiveMap: label, emissive: 0xffffff, emissiveIntensity: 0.4 }))); }
  // the centre: a low dais, the round ottoman on it, the armillary turning over a crystal of the mice's green
  const Cc = L.centre;
  stoneG.push(new THREE.CylinderGeometry(Cc.dais, Cc.dais + 0.03, Cc.daisH, 64).translate(0, Cc.daisH / 2, 0), new THREE.CylinderGeometry(Cc.ped * 0.8, Cc.ped, Cc.pedH, 24).translate(0, Cc.daisH + Cc.pedH / 2, 0));
  giltG.push(new THREE.TorusGeometry(Cc.dais + 0.01, 0.015, 6, 96).rotateX(Math.PI / 2).translate(0, Cc.daisH, 0), new THREE.CylinderGeometry(Cc.ped * 0.85, Cc.ped * 0.85, 0.05, 24).translate(0, Cc.daisH + Cc.pedH + 0.025, 0), new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8).translate(0, Cc.daisH + Cc.pedH + 0.3, 0));
  const seat = new THREE.LatheGeometry([[Cc.seat0, Cc.daisH], [Cc.seat0 - 0.02, Cc.daisH + Cc.seatH - 0.08], [Cc.seat0 + 0.06, Cc.daisH + Cc.seatH], [Cc.seat1 - 0.06, Cc.daisH + Cc.seatH], [Cc.seat1 + 0.02, Cc.daisH + Cc.seatH - 0.08], [Cc.seat1, Cc.daisH]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const tuft = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#20463f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const cx = (i + (j ? 0.5 : 0)) * w / 8, cy = (j + 0.5) * h / 2; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 14); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - 14, cy - 14, 28, 28); x.fillStyle = '#b8963e'; x.fillRect(cx - 1, cy - 1, 2, 2); } });
  tuft.wrapS = THREE.RepeatWrapping; tuft.repeat.set(10, 1);
  d.add(new THREE.Mesh(seat, std(0xffffff, { map: tuft, roughness: 0.5, emissive: 0x0a1a16, emissiveIntensity: 0.8 })));
  const arm = new THREE.Group(); arm.position.y = Cc.daisH + Cc.pedH + 0.95; d.add(arm);
  const rings = []; for (const [rx, rz, R] of [[Math.PI / 2, 0, 0.62], [0.4, 0.3, 0.56], [-0.5, 1.1, 0.5]]) rings.push(new THREE.TorusGeometry(R, 0.018, 6, 64).rotateX(rx).rotateZ(rz));
  rings.push(new THREE.TorusGeometry(0.7, 0.012, 6, 64).rotateX(Math.PI / 2 - 0.41));      // (the ecliptic, tilted)
  const armM = new THREE.Mesh(merge(rings), gilt); arm.add(armM);
  const chM = new THREE.MeshStandardMaterial({ color: 0x9dffc0, emissive: 0x3dff86, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.2, flatShading: true });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0).scale(0.8, 1.35, 0.8), chM); arm.add(core);
  // the floor. (Its marble takes a quarter of the light it did: the owner, 2026-12-09, "is it too bright in here, overall?". The
  // house light hangs over the middle (src/moon.js, 200 when open) and the low Sun comes in too: the walls and the pictures,
  // stood up to them, took a fair share, but the floor, square on, was all but white, and the mice's glow on it white-green.
  // Now it is marble under a lamp, the pools before the pictures (a little softer: src/moon.js setLights) and round each
  // mouse (src/moonmice.js) read on it, and the walls are as they were. A little less polish too: the lamp lay on it as a white sheen across the middle.)
  const floorTex = floorTexture(D, L, lowmem);
  const floorM = new THREE.Mesh(floorDisc(D, F, DOOR_A), std(0x85817b, { map: floorTex, roughness: 0.58, metalness: 0.08, emissive: 0x0d0b08, emissiveIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  floorM.position.y = 0.004; d.add(floorM);
  // the merged pieces
  d.add(new THREE.Mesh(merge(giltG), gilt), new THREE.Mesh(merge(stoneG), stone), new THREE.Mesh(merge(woodG), wood), new THREE.Mesh(merge(lampG), lampMat));
  d.add(new THREE.Mesh(mergeVC(fillG), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.12 })));
  // the dome: the galaxy map
  const gal = buildGalaxy(D, lowmem); d.add(gal.group);
  // the spots, in the world (d is placed before this is called)
  d.updateMatrixWorld(true);
  const toWorld = (M, s, yaw = 0) => { const p = new THREE.Vector3(s.x, s.y, s.z).applyMatrix4(M).applyMatrix4(d.matrixWorld), q = new THREE.Quaternion().setFromRotationMatrix(Q.copy(M).premultiply(d.matrixWorld)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); return { pos: p, rot: q }; };
  const shelfSpots = BB.spots.map(s => toWorld(mB, s, -Math.PI / 2));      // (a book's spine is its +x: turned to face the room)
  const cabSpots = CB.spots.map(s => toWorld(mC, s, 0.4));
  const hang = buildHang(d, D, L, { lampMat, lowmem });
  return {
    wallInMat, ceilMat: gal.mat, chM, shelfSpots, cabSpots, hang, galaxy: gal, armillary: arm,
    update(dt, t, calm, cam, pxH) {
      if (!calm) { gal.group.rotation.y += dt * 0.011; arm.rotation.y += dt * 0.12; armM.rotation.x = Math.sin(t * 0.07) * 0.2; core.rotation.y -= dt * 0.4; }
      const u = gal.pm.uniforms; u.uT.value = t; u.uCalm.value = calm ? 1 : 0;
      void cam; void pxH;      // (the marks lie on the dome now: no size kept to the screen)
    },
    lights(k) { gal.mat.userData.bright.value = 0.75 + 0.35 * k; hang.lights(k); },
  };
}

// ------------------------------------------------------------------ the hang --
// For each slot: its picture light (a brass bar over the frame), its label plate (beside the frame, or under its right
// corner where there is no room beside it), and a glow on the wall round the frame, laid behind it. Nothing until put().
function buildHang(d, D, L, { lampMat, lowmem }) {
  const n = L.slots.length, cols = 4, rows = Math.ceil(n / cols), CW = lowmem ? 256 : 512, CH = CW / 2;
  const atlas = document.createElement('canvas'); atlas.width = cols * CW; atlas.height = rows * CH;
  const ax = atlas.getContext('2d'), tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const lampGeo = merge([new THREE.CylinderGeometry(0.03, 0.03, 1, 10).rotateZ(Math.PI / 2).translate(0, 0, 0.16), new THREE.BoxGeometry(0.03, 0.03, 0.16).translate(0, 0, 0.08), new THREE.BoxGeometry(0.06, 0.08, 0.02).translate(0, 0, 0.01)]);
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, n);
  const plate = new THREE.PlaneGeometry(0.26, 0.13);
  const cell = new Float32Array(n * 2); for (let i = 0; i < n; i++) cell.set([(i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows], i * 2);
  plate.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2));
  const labMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xcfc9bb });
  labMat.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec2 aCell;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n  vMapUv = vMapUv * vec2(${(1 / cols).toFixed(6)}, ${(1 / rows).toFixed(6)}) + aCell;`); };
  labMat.customProgramCacheKey = () => `moonlabels${cols}x${rows}`;
  const labels = new THREE.InstancedMesh(plate, labMat, n);
  const glowT = canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), n);
  halos.renderOrder = 3;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4(), V = new THREE.Vector3(), Qt = new THREE.Quaternion(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  for (const m of [lamps, labels, halos]) { for (let i = 0; i < n; i++) m.setMatrixAt(i, zero); m.frustumCulled = false; d.add(m); }
  for (let i = 0; i < n; i++) halos.setColorAt(i, C.setRGB(0, 0, 0));
  const put = [], glow = new Float32Array(n);
  let house = 0;
  const haloCol = i => { const g = glow[i], w = put[i] ? (0.05 + 0.13 * house) : 0; halos.setColorAt(i, C.setRGB(w * 1.0 + g * 0.2, w * 0.72 + g * 0.75, w * 0.42 + g * 0.35)); };
  // where on the wall, for slot i: u along it (the viewer's right), v up from the floor, o out from the wall
  const at = (s, u, v, o) => { const a = s.a, rx = -Math.cos(a), rz = Math.sin(a), r = D.IN - o; return V.set(Math.sin(a) * r + rx * u, v, Math.cos(a) * r + rz * u); };
  const card = (i, work) => {
    const x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH, k = CW / 512;
    ax.clearRect(x0, y0, CW, CH); ax.fillStyle = '#f3eee2'; ax.fillRect(x0, y0, CW, CH); ax.strokeStyle = '#b8a37a'; ax.lineWidth = 4 * k; ax.strokeRect(x0 + 6 * k, y0 + 6 * k, CW - 12 * k, CH - 12 * k);
    ax.fillStyle = '#1b1a17'; ax.textAlign = 'left'; ax.textBaseline = 'top';
    const t = String(work.t || ''), words = t.split(' '), lines = []; let line = '', s = 40 * k;
    ax.font = `italic ${s}px "Iowan Old Style", Palatino, Georgia, serif`;
    for (const w of words) { const tr = line ? line + ' ' + w : w; if (ax.measureText(tr).width > CW - 52 * k && line) { lines.push(line); line = w; } else line = tr; } if (line) lines.push(line);
    if (lines.length > 2) { lines.length = 2; lines[1] = lines[1].replace(/\s*\S*$/, '') + '…'; }
    lines.forEach((l, j) => ax.fillText(l, x0 + 26 * k, y0 + 26 * k + j * 46 * k));
    ax.font = `${32 * k}px "Iowan Old Style", Palatino, Georgia, serif`; ax.fillStyle = '#44413a';
    const by = [work.a, work.d].filter(Boolean).join(', '); let b = by; while (ax.measureText(b).width > CW - 52 * k && b.length > 8) b = b.slice(0, -2); if (b !== by) b += '…';
    ax.fillText(b, x0 + 26 * k, y0 + 26 * k + lines.length * 46 * k + 10 * k);
    tex.needsUpdate = true;
  };
  return {
    lamps, labels, halos,
    /** slot i has its picture: { w, h, f } (the canvas, metres, and the frame round it), work (its title, artist, date). */
    put(i, { w, h, f }, work) {
      const s = L.slots[i]; if (!s) return;
      const y = s.y, top = y + h / 2 + f;
      Qt.setFromAxisAngle(up, s.rot);
      lamps.setMatrixAt(i, M.compose(at(s, 0, top + 0.14, 0.02).clone(), Qt, S.set(Math.min(1.3, Math.max(0.32, w * 0.6)), 1, 1)));
      const side = w / 2 + f + 0.08 + 0.13, roomBeside = side + 0.15 < s.panel / 2 - 0.18;
      const lu = roomBeside ? side : w / 2 + f - 0.13, lv = roomBeside ? y - h / 2 + 0.08 : y - h / 2 - f - 0.12;
      labels.setMatrixAt(i, M.compose(at(s, lu, Math.max(WALLS.dado + 0.12, lv), 0.008).clone(), Qt, S.set(1, 1, 1)));
      halos.setMatrixAt(i, M.compose(at(s, 0, y, 0.02).clone(), Qt, S.set(w + 2 * f + 1.1, h + 2 * f + 1.1, 1)));
      put[i] = true; haloCol(i); card(i, work || {});
      for (const m of [lamps, labels, halos]) m.instanceMatrix.needsUpdate = true; halos.instanceColor.needsUpdate = true;
    },
    /** the green glow round slot i's frame, as it is hung (0..1) */
    glow(i, g) { if (glow[i] === g) return; glow[i] = g; haloCol(i); halos.instanceColor.needsUpdate = true; },
    lights(k) { house = k; for (let i = 0; i < n; i++) haloCol(i); halos.instanceColor.needsUpdate = true; },
    isPut: i => !!put[i],
  };
}
