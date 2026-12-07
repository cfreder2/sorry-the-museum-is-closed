// The visitors' gifts, painted: four pictures they make for you on the Moon (src/moonvisit.js paints them live, a stroke at
// a time, on an easel, then hangs them by the door of the Lunar Museum of Art). The owner, 2026-12-08: "they should paint
// your apartment and bedroom and thank you. They should paint love and friendship for your car. And for you. A galaxy of
// art lovers."
//
//   apartment   your building on Monroe Street at night: the brick tower, your window eight floors up with its string of
//               bulbs, the light show on Butler Field below, the Singing Tree, penguins in the snow, the museum beyond
//               with a green glow in its windows, a swirling sky, the Moon, and a small green saucer (they were there)
//   bedroom     your room that night: the window and its bulbs, the show's colours on the ceiling, the bed and its quilt,
//               the bookcase, the lamp, the red car on top, the door ajar on the hall's light
//   car         love and friendship for your toy (the car, or the drone): hearts and gold stars round it on a galaxy, the
//               mice round it on the Moon
//   you         a galaxy of art lovers: you and the two of them hand in hand on the Moon under a spiral galaxy, the mice in
//               a line beside you holding hands, little pictures among the stars, hearts going up
//
// Painted in strokes, as they paint: each picture is a list of brush strokes in order (washes first, then the shapes, the
// details, the highlights), drawn on a primed canvas with a bristle brush (several thin lines side by side, each a little
// its own colour, the outer ones shorter, so a stroke tapers and shows its hairs). Seeded: the same picture every time.
//
//   const P = gift('apartment', W, H, { toy: 'car' })   // P.n strokes
//   P.prime(ctx)                                       // the blank canvas: a warm white with its weave
//   P.draw(ctx, i0, i1)                                // strokes i0 .. i1-1 (in order; a slice a frame)
//   GIFTS                                              // ids in the order they are given

export const GIFTS = ['apartment', 'bedroom', 'car', 'you'];

const TAU = Math.PI * 2;
const rng = seed => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const hex = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ------------------------------------------------------------------ the brush --
// A stroke along points (px), w wide, colour c ([r, g, b] 0..255), alpha a. The hairs: n lines side by side across the
// width, each its own shade (jit), the outer ones starting later and ending sooner (the taper).
function brush(x, pts, w, c, a, R, jit = 16, hairs = 0) {
  if (pts.length < 2) return;
  // smoothed (Catmull-Rom), a point every ~w/2
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(1, Math.min(24, Math.ceil(len / Math.max(2, w * 0.5))));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      P.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  P.push(pts[pts.length - 1]);
  const N = P.length, nx = new Float32Array(N), ny = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a2 = P[Math.max(0, i - 1)], b2 = P[Math.min(N - 1, i + 1)]; let dx = b2[0] - a2[0], dy = b2[1] - a2[1]; const l = Math.hypot(dx, dy) || 1; nx[i] = -dy / l; ny[i] = dx / l; }
  const n = hairs || Math.max(3, Math.min(9, Math.round(w / 2.6)));
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let h = 0; h < n; h++) {
    const o = n === 1 ? 0 : h / (n - 1) - 0.5, off = o * w * 0.92 + (R() - 0.5) * w * 0.08, edge = Math.abs(o) * 2;
    const j = (R() - 0.5) * jit, cc = [c[0] + j + (R() - 0.5) * jit * 0.5, c[1] + j + (R() - 0.5) * jit * 0.5, c[2] + j + (R() - 0.5) * jit * 0.5];
    const s0 = Math.floor(N * edge * (0.05 + R() * 0.12)), s1 = N - Math.floor(N * edge * (0.06 + R() * 0.16));
    if (s1 - s0 < 2) continue;
    x.strokeStyle = `rgba(${cc[0] | 0},${cc[1] | 0},${cc[2] | 0},${(a * (0.55 + 0.45 * R()) * (1 - 0.35 * edge)).toFixed(3)})`;
    x.lineWidth = Math.max(0.8, w / n * 1.9 * (0.8 + 0.4 * R()));
    x.beginPath(); x.moveTo(P[s0][0] + nx[s0] * off, P[s0][1] + ny[s0] * off);
    for (let i = s0 + 1; i < s1; i++) x.lineTo(P[i][0] + nx[i] * off, P[i][1] + ny[i] * off);
    x.stroke();
  }
}
// A soft round glow (for lamps, stars, the light show): a radial gradient dab
function glow(x, cx, cy, r, c, a) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`); g.addColorStop(1, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`);
  x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
}

// ------------------------------------------------------------------ a painter --
// The strokes of a picture in order. Coordinates in the canvas's own units (u across 0..1, v down 0..1); widths in v.
class Painter {
  constructor(seed, W, H) { this.R = rng(seed); this.W = W; this.H = H; this.list = []; }
  get n() { return this.list.length; }
  r(a = 0, b = 1) { return a + (b - a) * this.R(); }
  px(u, v) { return [u * this.W, v * this.H]; }
  /** one stroke through [u, v] points */
  s(pts, w, c, a = 0.85, jit = 16) { const P = pts.map(([u, v]) => this.px(u, v)), W = w * this.H, R = this.R, cc = typeof c === 'number' ? hex(c) : c; this.list.push(x => brush(x, P, W, cc, a, R, jit)); }
  /** a short dab at (u, v), at an angle */
  d(u, v, w, c, ang = this.r(0, TAU), len = w * 1.4, a = 0.9) { const cx = Math.cos(ang) * len / 2 * this.H / this.W, cy = Math.sin(ang) * len / 2; this.s([[u - cx, v - cy], [u + cx, v + cy]], w, c, a, 22); }
  /** a glow */
  g(u, v, r, c, a = 0.5) { const [X, Y] = this.px(u, v), Rr = r * this.H, cc = typeof c === 'number' ? hex(c) : c; this.list.push(x => glow(x, X, Y, Rr, cc, a)); }
  /** a wash of colour over a band, top colour to bottom (the ground laid first, as a painter tones a canvas) */
  wash(v0, v1, c0, c1, a = 0.95) { const W = this.W, H = this.H, A = hex(c0), B = hex(c1); this.list.push(x => { const g = x.createLinearGradient(0, v0 * H, 0, v1 * H); g.addColorStop(0, `rgba(${A},${a})`); g.addColorStop(1, `rgba(${B},${a})`); x.fillStyle = g; x.fillRect(0, v0 * H, W, (v1 - v0) * H); }); }
  /** a flat shape under the strokes: a polygon of [u, v] points, or an ellipse { u, v, ru, rv } (ru in v units) */
  poly(pts, c, a = 0.95) { const P = pts.map(([u, v]) => this.px(u, v)), C = hex(c); this.list.push(x => { x.fillStyle = `rgba(${C},${a})`; x.beginPath(); P.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); x.fill(); }); }
  ell(u, v, ru, rv, c, a = 0.95, rot = 0) { const [X, Y] = this.px(u, v), C = hex(c), RU = ru * this.H, RV = rv * this.H; this.list.push(x => { x.fillStyle = `rgba(${C},${a})`; x.beginPath(); x.ellipse(X, Y, RU, RV, rot, 0, TAU); x.fill(); }); }
  /** a round blob of paint: a dot, its edge a little darker, a fleck of light on it */
  dot(u, v, r, c, a = 1) { const [X, Y] = this.px(u, v), R0 = r * this.H, C = hex(c), D = mixc(C, [0, 0, 0], 0.25), L = mixc(C, [255, 255, 255], 0.55), j = this.R() * 0.6; this.list.push(x => { x.fillStyle = `rgba(${D},${a})`; x.beginPath(); x.ellipse(X, Y, R0, R0 * (0.85 + j * 0.2), j, 0, TAU); x.fill(); x.fillStyle = `rgba(${C},${a})`; x.beginPath(); x.ellipse(X - R0 * 0.08, Y - R0 * 0.08, R0 * 0.8, R0 * 0.72, j, 0, TAU); x.fill(); x.fillStyle = `rgba(${L},${a * 0.8})`; x.beginPath(); x.ellipse(X - R0 * 0.3, Y - R0 * 0.3, R0 * 0.25, R0 * 0.18, -0.6, 0, TAU); x.fill(); }); }
  /** fill a box with strokes along `ang` (radians; 0 across), colours picked from cs */
  box(u0, v0, u1, v1, cs, w = 0.035, ang = 0, a = 0.85, dens = 1) {
    const A = (u1 - u0) * this.W, B = (v1 - v0) * this.H, n = Math.max(2, Math.round(A * B / (w * this.H * w * this.H * 2.2) * dens));
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const cu = this.r(u0, u1), cv = this.r(v0, v1), L = this.r(0.6, 1.4) * Math.min(A, B, w * this.H * 5) / this.H;
      const p0 = [cu - dx * L / 2 * this.H / this.W, cv - dy * L / 2], p1 = [cu + dx * L / 2 * this.H / this.W, cv + dy * L / 2];
      const pm = [(p0[0] + p1[0]) / 2 + this.r(-0.004, 0.004), (p0[1] + p1[1]) / 2 + this.r(-0.004, 0.004)];
      const clip = (q) => [Math.max(u0, Math.min(u1, q[0])), Math.max(v0, Math.min(v1, q[1]))];
      this.s([clip(p0), clip(pm), clip(p1)], w * this.r(0.75, 1.15), cs[(this.R() * cs.length) | 0], a);
    }
  }
  /** fill a shape (inside(u, v)) within its box with strokes along `ang` */
  fill(inside, u0, v0, u1, v1, cs, w = 0.02, ang = 0, a = 0.9, dens = 1) {
    const A = (u1 - u0) * this.W, B = (v1 - v0) * this.H, n = Math.max(3, Math.round(A * B / (w * this.H * w * this.H * 1.6) * dens));
    const dx = Math.cos(ang) * this.H / this.W, dy = Math.sin(ang);
    for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
      const cu = this.r(u0, u1), cv = this.r(v0, v1); if (!inside(cu, cv)) continue; i++;
      let L = w * this.r(1.2, 2.6); const p = [[cu, cv]];
      for (const sg of [-1, 1]) { const q = [cu + sg * dx * L / 2, cv + sg * dy * L / 2]; if (inside(q[0], q[1])) (sg < 0 ? p.unshift(q) : p.push(q)); }
      if (p.length < 2) p.push([cu + dx * w * 0.3, cv + dy * w * 0.3]);
      this.s(p, w * this.r(0.8, 1.15), cs[(this.R() * cs.length) | 0], a);
    }
  }
  /** strokes round a centre (a swirl): rings from r0 to r1 (v units), each ring a few arcs */
  swirl(u, v, r0, r1, cs, w = 0.02, turns = 0.35, a = 0.7, n = 26, squash = 1) {
    for (let i = 0; i < n; i++) {
      const rr = this.r(r0, r1), a0 = this.r(0, TAU), span = this.r(0.6, 1.4), pts = [];
      for (let k = 0; k <= 6; k++) { const t = a0 + span * k / 6, r2 = rr * (1 + turns * (k / 6 - 0.5) * 0.3); pts.push([u + Math.cos(t) * r2 * this.H / this.W, v + Math.sin(t) * r2 * squash]); }
      this.s(pts, w * this.r(0.7, 1.2), cs[(this.R() * cs.length) | 0], a);
    }
  }
  /** a heart at (u, v), size r (v units), filled with dabs, its rim darker */
  heart(u, v, r, c, c2, tilt = 0) {
    const k = this.H / this.W, inside = (x, y) => { let X = (x - u) / k / r, Y = -(y - v) / r; const cs = Math.cos(tilt), sn = Math.sin(tilt); [X, Y] = [X * cs - Y * sn, X * sn + Y * cs]; X *= 1.15; Y = Y * 1.2 + 0.25; const q = X * X + Y * Y - 1; return q * q * q - X * X * Y * Y * Y < 0; };
    const hp = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, X = 16 * Math.sin(t) ** 3 / 17, Y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17, cs = Math.cos(tilt), sn = Math.sin(tilt); hp.push([u + (X * cs + Y * sn) * r * k, v - (-X * sn + Y * cs) * r]); }
    this.poly(hp, c2, 0.95);
    this.fill(inside, u - r * k * 1.1, v - r * 1.1, u + r * k * 1.1, v + r * 1.2, [c, c, mixc(hex(c), [255, 255, 255], 0.25)], Math.max(0.006, r * 0.22), -0.6 + tilt, 0.95, 1.6);
    this.d(u - r * k * 0.35, v - r * 0.35, r * 0.18, mixc(hex(c), [255, 255, 255], 0.65), -0.6, r * 0.25, 0.8);
  }
  /** a five-pointed star, gold */
  star(u, v, r, c = 0xf4c84a) {
    const k = this.H / this.W, pts = []; for (let i = 0; i <= 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; pts.push([u + Math.cos(t) * rr * k, v + Math.sin(t) * rr]); }
    for (let i = 0; i < 10; i += 2) this.s([[u, v], pts[i]], r * 0.36, c, 0.95, 18);
    this.g(u, v, r * 1.6, hex(c), 0.25);
  }
  draw(x, i0, i1) { for (let i = i0; i < Math.min(i1, this.list.length); i++) this.list[i](x); }
}

// The primed canvas: a warm white, its weave faintly showing
export function prime(x, W, H) {
  x.fillStyle = '#efe8d8'; x.fillRect(0, 0, W, H);
  const R = rng(5);
  for (let i = 0; i < W; i += 3) { x.fillStyle = `rgba(120,100,70,${0.025 + R() * 0.03})`; x.fillRect(i, 0, 1, H); }
  for (let j = 0; j < H; j += 3) { x.fillStyle = `rgba(255,255,255,${0.03 + R() * 0.03})`; x.fillRect(0, j, W, 1); }
}

// ------------------------------------------------------------------ the four --
const SNOW = [0xf2f4fb, 0xdfe6f5, 0xc9d4ee, 0xeeeaf6], BULBS = [0xff3b30, 0xffc23a, 0x35d05a, 0x3b8cff, 0xff5fb0];

function skyNight(P, v1, top = [0x141a3e, 0x1b2150], mid = [0x2b2a66, 0x3a2d6b], low = [0x5a3f78, 0x6d4a7c]) {
  for (const [a, b, cs] of [[0, v1 * 0.4, top], [v1 * 0.3, v1 * 0.75, mid], [v1 * 0.65, v1, low]]) P.box(0, a, 1, b, cs, 0.05, P.r(-0.08, 0.08), 0.9, 1.1);
}
function swirls(P, v1, n = 3) {
  for (let i = 0; i < n; i++) P.swirl(P.r(0.1, 0.9), P.r(0.08, v1 * 0.6), 0.03, P.r(0.09, 0.15), [0x5a7ad0, 0x8fb0f0, 0x3f5cb0, 0xb7c8f5], 0.016, 0.4, 0.55, 22);
}
function stars(P, n, v1, cs = [0xfff3c0, 0xffffff, 0xffe08a]) {
  for (let i = 0; i < n; i++) { const u = P.r(0.02, 0.98), v = P.r(0.02, v1), c = cs[(P.R() * cs.length) | 0]; P.g(u, v, P.r(0.012, 0.03), hex(c), 0.45); P.dot(u, v, P.r(0.003, 0.006), c); }
}
function saucer(P, u, v, s) {
  const k = P.H / P.W;
  P.g(u, v, s * 2.2, [125, 255, 176], 0.45);
  P.s([[u - s * 1.4 * k, v], [u, v + s * 0.25], [u + s * 1.4 * k, v]], s * 0.5, 0xb9c6d8, 0.95);
  P.s([[u - s * 0.5 * k, v - s * 0.15], [u, v - s * 0.55], [u + s * 0.5 * k, v - s * 0.15]], s * 0.4, 0x8fffc0, 0.9);
  for (let i = -2; i <= 2; i++) P.d(u + i * s * 0.5 * k, v + s * 0.08, s * 0.15, 0x7dffb0, 0, s * 0.1, 1);
}
function snowfall(P, n, v0 = 0, v1 = 1) { for (let i = 0; i < n; i++) P.d(P.r(0, 1), P.r(v0, v1), P.r(0.004, 0.009), SNOW[i % 4], P.r(0, TAU), 0.006, 0.85); }
function bulbString(P, pts, n) {
  P.s(pts, 0.004, 0x1c2418, 0.9, 6);
  const L = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n * L, k = Math.floor(t), f = t - k, a = pts[k], b = pts[Math.min(L, k + 1)], u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f + 0.006 * Math.sin(t * 9), c = BULBS[i % BULBS.length];
    P.g(u, v, 0.03, hex(c), 0.5); P.dot(u, v, 0.008, c);
  }
}
function mouse(P, u, v, s, face = 1) {
  const k = P.H / P.W;
  P.g(u, v, s * 2.2, [125, 255, 176], 0.22);
  P.fill((x, y) => ((x - u) / (k * s * 1.25)) ** 2 + ((y - v) / (s * 0.8)) ** 2 < 1, u - s * 1.3 * k, v - s, u + s * 1.3 * k, v + s, [0x9aa4ad, 0xb4bcc4, 0x868f99], s * 0.45, 0.2 * face, 0.95, 1.3);
  const hx = u + face * s * 1.1 * k, hy = v - s * 0.35;
  P.d(hx, hy, s * 0.7, 0xb4bcc4, 0, s * 0.4, 1);
  P.d(hx - face * s * 0.15 * k, hy - s * 0.6, s * 0.55, 0xf2a6b8, 0, s * 0.1, 1);      // the ear
  P.d(hx + face * s * 0.45 * k, hy + s * 0.05, s * 0.18, 0xff8aa8, 0, s * 0.05, 1);    // the nose
  P.d(hx + face * s * 0.1 * k, hy - s * 0.1, s * 0.14, 0x101018, 0, s * 0.04, 1);      // the eye
  P.s([[u - face * s * 1.2 * k, v + s * 0.2], [u - face * s * 2.0 * k, v - s * 0.1], [u - face * s * 2.4 * k, v - s * 0.6]], s * 0.16, 0xd9a0b0, 0.9);
}

function apartment(P, o) {
  // the sky, swirling; the Moon; a small green saucer by it
  P.wash(0, 0.74, 0x161c44, 0x5a3f78); P.wash(0.72, 1, 0xd4dcef, 0xeef0f8);
  skyNight(P, 0.72); swirls(P, 0.72, 3);
  stars(P, 26, 0.55);
  P.g(0.15, 0.15, 0.12, [255, 240, 200], 0.35); P.ell(0.15, 0.15, 0.052, 0.052, 0xf5e6c0); P.fill((x, y) => ((x - 0.15) * P.W / P.H) ** 2 + (y - 0.15) ** 2 < 0.055 ** 2, 0.1, 0.09, 0.2, 0.21, [0xfff3d6, 0xf5e3b5, 0xffffff], 0.016, 0.8, 0.95, 1.5);
  saucer(P, 0.3, 0.1, 0.03);
  // the far city, dark, its windows lit; the museum low on the left: columns, a pediment, a green glow inside
  for (let i = 0; i < 9; i++) { const u0 = i * 0.07 + P.r(-0.01, 0.01), h = P.r(0.12, 0.26); P.box(u0, 0.7 - h, u0 + P.r(0.05, 0.07), 0.7, [0x241b3c, 0x2c2148, 0x1d1733], 0.02, Math.PI / 2, 0.95, 0.9); for (let j = 0; j < 4; j++) P.d(u0 + P.r(0.01, 0.05), 0.7 - P.r(0.02, h - 0.02), 0.006, j % 2 ? 0xffd27a : 0xffe9a8, 0, 0.006); }
  P.poly([[0.02, 0.6], [0.3, 0.6], [0.3, 0.74], [0.02, 0.74]], 0xcfc4a6); P.box(0.02, 0.6, 0.3, 0.74, [0xd9cfb4, 0xcbbf9e, 0xe6ddc5], 0.022, 0, 0.95);
  P.s([[0.0, 0.6], [0.16, 0.53], [0.32, 0.6]], 0.03, 0xe6ddc5, 0.95);
  for (let i = 0; i < 7; i++) { const u = 0.04 + i * 0.04; P.s([[u, 0.61], [u, 0.73]], 0.012, 0xf4ecd6, 0.95); if (i < 6) { P.g(u + 0.02, 0.67, 0.035, [125, 255, 176], 0.45); P.d(u + 0.02, 0.67, 0.012, 0x8fffc0, Math.PI / 2, 0.03, 0.9); } }
  // the snow on Butler Field, blue in its shadows
  P.box(0, 0.72, 1, 1, [0xe9ecf6, 0xd4dcef, 0xbfcbe8, 0xf6f4fb], 0.04, 0.05, 0.95, 1.2);
  // the light show: ribbons of colour over the snow, and the Singing Tree, its star
  for (let i = 0; i < 14; i++) { const c = BULBS[i % 5], y = P.r(0.74, 0.9), x0 = P.r(0.05, 0.4); P.g(x0 + 0.08, y, 0.05, hex(c), 0.3); P.s([[x0, y], [x0 + 0.08, y - P.r(0.01, 0.04)], [x0 + 0.17, y + P.r(-0.01, 0.02)]], 0.008, c, 0.9, 10); }
  { const tu = 0.47, tv = 0.86, k = P.H / P.W; P.poly([[tu, tv - 0.25], [tu + 0.1 * k, tv], [tu - 0.1 * k, tv]], 0x1f6b3a); P.fill((x, y) => y < tv && y > tv - 0.24 && Math.abs(x - tu) / k < (y - (tv - 0.24)) * 0.42, tu - 0.11 * k, tv - 0.25, tu + 0.11 * k, tv, [0x1f6b3a, 0x2c8a4a, 0x175a30], 0.014, -0.4, 0.95, 1.2);
    for (let i = 0; i < 22; i++) { const y = P.r(tv - 0.22, tv - 0.01), x = tu + (P.r(-1, 1) * (y - (tv - 0.24)) * 0.4) * k, c = BULBS[i % 5]; P.g(x, y, 0.02, hex(c), 0.45); P.dot(x, y, 0.006, c); }
    P.star(tu, tv - 0.26, 0.03); }
  // penguins in the snow
  for (let i = 0; i < 4; i++) { const u = 0.33 + i * 0.035 + P.r(-0.005, 0.005), v = 0.93 + P.r(-0.01, 0.01); P.d(u, v - 0.02, 0.016, 0x141821, Math.PI / 2, 0.03, 1); P.d(u + 0.003, v - 0.015, 0.008, 0xf4f4f4, Math.PI / 2, 0.018, 1); P.d(u + 0.006, v - 0.038, 0.005, 0xffb030, 0, 0.006, 1); }
  // your building: brick, tall, on the right; its windows; yours, eight floors up, lit, its bulbs round it
  const bu0 = 0.62, bu1 = 0.94, bv0 = 0.06, bv1 = 0.95;
  P.poly([[bu0, bv0], [bu1, bv0], [bu1, bv1], [bu0, bv1]], 0x7a3b2e);
  P.box(bu0, bv0, bu1, bv1, [0x7a3b2e, 0x8c4634, 0x6a3126, 0x9a5240], 0.022, Math.PI / 2, 0.95, 1.1);
  P.s([[bu0, bv0], [bu0, bv1]], 0.012, 0x3e1c16, 0.8); P.s([[bu1 - 0.004, bv0], [bu1 - 0.004, bv1]], 0.01, 0x4a2219, 0.7);
  P.s([[bu0 - 0.01, bv0], [bu1 + 0.01, bv0]], 0.016, 0x5a2a20, 0.9);
  const cols = 4, rows = 10, cw = (bu1 - bu0) / cols, rh = (bv1 - bv0 - 0.04) / rows, mine = { c: 1, r: 1 };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const u = bu0 + cw * (c + 0.5), v = bv0 + 0.04 + rh * (r + 0.5), lit = (r * 7 + c * 3) % 5 === 0, me = r === mine.r && c === mine.c;
    if (me) continue;
    P.box(u - cw * 0.28, v - rh * 0.3, u + cw * 0.28, v + rh * 0.3, lit ? [0xffcf6a, 0xffe2a0] : [0x1a2244, 0x232c55], 0.012, Math.PI / 2, 0.95, 0.7);
    if (lit) P.g(u, v, rh * 0.7, [255, 210, 120], 0.25);
  }
  { const u = bu0 + cw * (mine.c + 0.5), v = bv0 + 0.04 + rh * (mine.r + 0.5), hw = cw * 0.36, hh = rh * 0.38;
    P.g(u, v, 0.12, [255, 200, 120], 0.55);
    P.box(u - hw, v - hh, u + hw, v + hh, [0xffd98a, 0xffeab8, 0xffc76a], 0.012, Math.PI / 2, 0.95, 0.9);
    P.s([[u, v - hh], [u, v + hh]], 0.006, 0xe8d6b0, 0.9); P.s([[u - hw, v], [u + hw, v]], 0.006, 0xe8d6b0, 0.9);
    bulbString(P, [[u - hw - 0.008, v + hh], [u - hw - 0.008, v - hh - 0.01], [u + hw + 0.008, v - hh - 0.01], [u + hw + 0.008, v + hh]], 11); }
  // Monroe Street at its foot: lamps and their pools
  for (let i = 0; i < 3; i++) { const u = 0.55 + i * 0.16; P.s([[u, 0.97], [u, 0.86]], 0.006, 0x2a2a30, 0.95); P.g(u, 0.86, 0.05, [255, 214, 140], 0.5); P.d(u, 0.86, 0.01, 0xfff0c0, 0, 0.008, 1); }
  // and the snow falling over it all
  snowfall(P, 70);
}

function bedroom(P, o) {
  // the walls, night blue; the show's colours come and go on the ceiling
  P.wash(0, 0.78, 0x2a2f5a, 0x1e2244); P.wash(0.78, 1, 0x5a3a26, 0x4c301f);
  P.box(0, 0, 1, 0.78, [0x22264a, 0x2a2f5a, 0x1e2244, 0x30366a], 0.045, Math.PI / 2 + 0.05, 0.95, 1.1);
  for (let i = 0; i < 12; i++) { const c = BULBS[i % 5]; P.g(P.r(0.05, 0.95), P.r(0.0, 0.14), P.r(0.06, 0.12), hex(c), 0.18); }
  P.box(0, 0, 1, 0.07, [0x3a3a70, 0x46407a], 0.04, 0, 0.6, 0.7);
  // the floor: boards, warm; a round rug
  P.box(0, 0.78, 1, 1, [0x5a3a26, 0x6a4630, 0x4c301f, 0x734e34], 0.03, 0.02, 0.95, 1.2);
  for (let i = 0; i < 5; i++) P.s([[0, 0.8 + i * 0.045], [1, 0.8 + i * 0.045 + 0.01]], 0.003, 0x2e1c12, 0.5, 4);
  for (const [r, c] of [[0.11, 0xb0303a], [0.085, 0xe8d8b0], [0.06, 0x2c6a8a], [0.035, 0xe8d8b0]]) P.fill((x, y) => ((x - 0.5) * P.W / P.H) ** 2 / 2.4 + ((y - 0.9) / 0.5) ** 2 < r * r, 0.5 - r * 1.6 * P.H / P.W, 0.9 - r * 0.6, 0.5 + r * 1.6 * P.H / P.W, 0.9 + r * 0.6, [c], 0.014, 0, 0.95, 1.2);
  // the window: the night outside, the show far below, snow; the frame and the bulbs round it
  const wu0 = 0.37, wu1 = 0.63, wv0 = 0.14, wv1 = 0.6;
  P.poly([[wu0, wv0], [wu1, wv0], [wu1, wv1], [wu0, wv1]], 0x10163a); P.box(wu0, wv0, wu1, wv1, [0x10163a, 0x182050, 0x0c1230], 0.03, 0.1, 0.95, 1.1);
  stars(P, 0, 0);
  for (let i = 0; i < 6; i++) { const u = P.r(wu0 + 0.01, wu1 - 0.01), v = P.r(wv0 + 0.02, wv0 + 0.18); P.d(u, v, 0.005, 0xfff3c0, 0, 0.005); }
  saucer(P, wu0 + 0.07, wv0 + 0.1, 0.018);
  for (let i = 0; i < 18; i++) { const c = BULBS[i % 5], u = P.r(wu0 + 0.01, wu1 - 0.01), v = P.r(wv1 - 0.16, wv1 - 0.02); P.g(u, v, 0.03, hex(c), 0.45); P.dot(u, v, 0.005, c); }
  P.g((wu0 + wu1) / 2 - 0.06, wv1 - 0.12, 0.05, [125, 255, 176], 0.5);      // (the museum's green glow, far off)
  snowfall(P, 26, wv0, wv1);
  for (const [a, b] of [[[wu0, wv0], [wu1, wv0]], [[wu0, wv1], [wu1, wv1]], [[wu0, wv0], [wu0, wv1]], [[wu1, wv0], [wu1, wv1]], [[(wu0 + wu1) / 2, wv0], [(wu0 + wu1) / 2, wv1]], [[wu0, (wv0 + wv1) / 2], [wu1, (wv0 + wv1) / 2]]]) P.s([a, b], 0.014, 0xe4dcc6, 0.95);
  P.s([[wu0 - 0.03, wv1 + 0.02], [wu1 + 0.03, wv1 + 0.02]], 0.022, 0xd8cdb0, 0.95);      // (the sill)
  bulbString(P, [[wu0 - 0.02, wv1], [wu0 - 0.02, wv0 - 0.02], [(wu0 + wu1) / 2, wv0 - 0.035], [wu1 + 0.02, wv0 - 0.02], [wu1 + 0.02, wv1]], 18);
  // the bed: its headboard, the quilt in squares, a pillow
  P.box(0.02, 0.48, 0.07, 0.86, [0x6a4024, 0x7a4c2c], 0.02, Math.PI / 2, 0.95);
  P.poly([[0.05, 0.62], [0.34, 0.62], [0.34, 0.86], [0.05, 0.86]], 0x8a5a3a);
  const q = [0xd2504a, 0xf0c050, 0x4f8ac0, 0x5ab070, 0xe890b0, 0xf4ead0];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const u = 0.08 + i * 0.053, v = 0.63 + j * 0.065; { const c = q[(i + j * 2) % q.length]; P.poly([[u, v], [u + 0.053, v], [u + 0.053, v + 0.065], [u, v + 0.065]], c); P.box(u + 0.004, v + 0.004, u + 0.049, v + 0.061, [c, mixc(hex(c), [255, 255, 255], 0.2)], 0.012, (i + j) % 2 ? 0.6 : -0.6, 0.8, 1); } }
  P.fill((x, y) => ((x - 0.12) / 0.06) ** 2 + ((y - 0.58) / 0.035) ** 2 < 1, 0.05, 0.54, 0.19, 0.62, [0xf6f0e2, 0xe6dcc6], 0.014, 0, 0.95, 1.3);
  // the bookcase, the books, the lamp on it, the red car beside the lamp
  P.poly([[0.7, 0.6], [0.96, 0.6], [0.96, 0.9], [0.7, 0.9]], 0x5a361e); P.box(0.7, 0.6, 0.96, 0.9, [0x6a4024, 0x5a361e], 0.022, Math.PI / 2, 0.95);
  for (const sv of [0.7, 0.8]) for (let i = 0; i < 10; i++) { const u = 0.715 + i * 0.023; P.s([[u, sv - 0.002], [u, sv - P.r(0.06, 0.085)]], 0.016, [0xb0303a, 0x2c6a8a, 0xe0b040, 0x3a7a4a, 0x7a3a8a][(i + sv * 10) % 5 | 0], 0.95, 12); }
  P.s([[0.7, 0.705], [0.96, 0.705]], 0.008, 0x3e2412, 0.9); P.s([[0.7, 0.805], [0.96, 0.805]], 0.008, 0x3e2412, 0.9);
  P.s([[0.69, 0.6], [0.97, 0.6]], 0.014, 0x7a4c2c, 0.95);
  P.g(0.9, 0.5, 0.13, [255, 196, 110], 0.5);
  P.s([[0.9, 0.6], [0.9, 0.52]], 0.006, 0x2a2018, 0.95); P.fill((x, y) => y > 0.44 && y < 0.52 && Math.abs(x - 0.9) < 0.02 + (y - 0.44) * 0.35, 0.86, 0.44, 0.94, 0.52, [0xffd98a, 0xf6c060, 0xffe9b8], 0.01, 0, 0.95, 1.4);
  toyAt(P, o.toy, 0.77, 0.575, 0.045);
  // the door ajar on the right, the hall's light down its edge
  P.box(0.965, 0.18, 1, 0.78, [0xffd27a, 0xffe2a0], 0.012, Math.PI / 2, 0.9);
  P.g(0.99, 0.5, 0.12, [255, 200, 120], 0.35);
  // the bulbs' glow on the wall by the window
  for (let i = 0; i < 6; i++) P.g(P.r(0.3, 0.7), P.r(0.1, 0.65), 0.08, hex(BULBS[i % 5]), 0.12);
}

// the toy: the red car, or the drone; centred at (u, v), about s high (v units)
function toyAt(P, kind, u, v, s) {
  const k = P.H / P.W;
  if (kind === 'drone') {
    P.fill((x, y) => ((x - u) / (k * s * 1.2)) ** 2 + ((y - v) / (s * 0.45)) ** 2 < 1, u - s * 1.3 * k, v - s * 0.5, u + s * 1.3 * k, v + s * 0.5, [0xd8dce4, 0xb8bec8, 0xeef0f4], s * 0.25, 0, 0.95, 1.5);
    for (const sx of [-1, 1]) {
      P.s([[u, v], [u + sx * s * 2.2 * k, v - s * 0.35]], s * 0.16, 0x50545c, 0.95);
      P.fill((x, y) => ((x - (u + sx * s * 2.2 * k)) / (k * s * 0.9)) ** 2 + ((y - (v - s * 0.5)) / (s * 0.18)) ** 2 < 1, u + sx * s * 2.2 * k - s * k, v - s * 0.7, u + sx * s * 2.2 * k + s * k, v - s * 0.3, [0xe6ecf4, 0xc6ced8], s * 0.15, 0, 0.55, 1.2);
    }
    P.g(u, v + s * 0.2, s * 0.8, [125, 255, 176], 0.5); P.d(u, v + s * 0.25, s * 0.2, 0x8fffc0, 0, s * 0.15, 1);
    return;
  }
  // the car: a red body over its wheels, a cab with a dark windscreen catching the light, black wheels with grey hubs, a
  // headlamp, an aerial with its red ball
  const X = du => u + du * s * k, Y = dv => v + dv * s;
  P.poly([[X(-1.55), Y(0.28)], [X(-1.6), Y(-0.1)], [X(-1.2), Y(-0.34)], [X(-0.55), Y(-0.36)], [X(-0.3), Y(-0.85)], [X(0.65), Y(-0.85)], [X(0.95), Y(-0.36)], [X(1.45), Y(-0.3)], [X(1.6), Y(0.0)], [X(1.55), Y(0.28)]], 0xc01c22);
  P.fill((x, y) => Math.abs(x - u) < s * 1.5 * k && y > v - s * 0.32 && y < v + s * 0.26, X(-1.6), Y(-0.36), X(1.6), Y(0.3), [0xd8262a, 0xe83a34, 0xf05a4a], s * 0.12, 0, 0.9, 1.3);
  P.fill((x, y) => x > X(-0.25) && x < X(0.6) && y > v - s * 0.8 && y < v - s * 0.36, X(-0.3), Y(-0.85), X(0.65), Y(-0.36), [0xe83a34, 0xd8262a], s * 0.1, 0, 0.9, 1.3);
  P.poly([[X(0.0), Y(-0.4)], [X(0.12), Y(-0.75)], [X(0.55), Y(-0.75)], [X(0.8), Y(-0.4)]], 0x22304a); P.d(X(0.35), Y(-0.65), s * 0.07, 0xcfe4ff, 0.5, s * 0.25, 0.9);
  P.s([[X(-1.5), Y(-0.05)], [X(1.5), Y(-0.08)]], s * 0.06, 0xff8a70, 0.7);      // (the light along its side)
  for (const sx of [-1, 1]) { const wu = X(sx * 0.95), wv = Y(0.3); P.ell(wu, wv, s * 0.4, s * 0.4, 0x121214); P.swirl(wu, wv, s * 0.12, s * 0.36, [0x2a2a30, 0x18181c], s * 0.08, 0.2, 0.9, 6); P.dot(wu, wv, s * 0.14, 0xa0a0aa); }
  P.g(X(1.6), Y(-0.08), s * 0.7, [255, 240, 160], 0.55); P.dot(X(1.52), Y(-0.08), s * 0.11, 0xfff0a0);
  P.s([[X(-1.1), Y(-0.34)], [X(-1.3), Y(-1.45)]], s * 0.05, 0x202024, 0.95); P.dot(X(-1.3), Y(-1.47), s * 0.1, 0xff3b30);
}

function car(P, o) {
  // a galaxy, deep, round it all
  P.wash(0, 0.76, 0x1c1244, 0x2c1a5a); P.wash(0.74, 1, 0xcfc8b8, 0xb8b0a0);
  P.box(0, 0, 1, 0.76, [0x1a1040, 0x24164f, 0x140c34, 0x2c1a5a], 0.05, 0.3, 0.95, 1.1);
  for (let i = 0; i < 4; i++) P.swirl(0.5, 0.42, 0.05 + i * 0.07, 0.12 + i * 0.09, [0x6a3aa0, 0xc05aa0, 0x3a6ab0, 0xe8a0c8, 0xf0c070], 0.022, 0.6, 0.5, 26);
  P.g(0.5, 0.42, 0.22, [255, 220, 180], 0.35);
  stars(P, 40, 0.7);
  // the Moon's ground below
  P.box(0, 0.74, 1, 1, [0xcfc8b8, 0xbab2a0, 0xe0d9c8, 0xa8a090], 0.04, 0.04, 0.95, 1.2);
  for (let i = 0; i < 6; i++) { const u = P.r(0.05, 0.95), v = P.r(0.8, 0.96), r = P.r(0.015, 0.035); P.s([[u - r * 1.6 * P.H / P.W, v], [u, v + r * 0.4], [u + r * 1.6 * P.H / P.W, v]], 0.008, 0x8a8272, 0.7); }
  // hearts, gold stars, round it
  const ring = [[0.2, 0.25, 0.07], [0.8, 0.22, 0.08], [0.12, 0.55, 0.05], [0.88, 0.55, 0.06], [0.32, 0.12, 0.045], [0.68, 0.1, 0.05], [0.25, 0.42, 0.04], [0.75, 0.4, 0.045], [0.5, 0.12, 0.055]];
  ring.forEach(([u, v, r], i) => P.heart(u, v, r, i % 3 ? 0xf0507a : 0xff8aaa, 0xc02a50, (i % 2 ? 1 : -1) * 0.25));
  for (const [u, v, r] of [[0.4, 0.22, 0.025], [0.6, 0.27, 0.03], [0.07, 0.35, 0.02], [0.93, 0.36, 0.025], [0.36, 0.5, 0.018], [0.64, 0.52, 0.02]]) P.star(u, v, r);
  // the toy, big, in the middle, a glow under it
  P.g(0.5, 0.74, 0.22, [255, 140, 170], 0.35);
  toyAt(P, o.toy, 0.5, 0.68, 0.11);
  // the mice round it, glowing a little
  for (const [u, v, s, f] of [[0.2, 0.86, 0.045, 1], [0.33, 0.93, 0.04, 1], [0.68, 0.92, 0.042, -1], [0.84, 0.85, 0.046, -1], [0.1, 0.94, 0.034, 1]]) mouse(P, u, v, s, f);
  // sparkle
  for (let i = 0; i < 24; i++) { const u = P.r(0.05, 0.95), v = P.r(0.05, 0.7); P.d(u, v, 0.006, i % 2 ? 0xffffff : 0xffe08a, 0, 0.006, 1); }
}

// a figure: one of the two (elder: tall, lavender, teal robe, gold scarf; young: smaller, silver-blue, a violet smock, a red
// beret) or the girl (a yellow coat, a red hat with its bobble, mittens). Feet at v1, centre u, height h.
function figure(P, who, u, v1, h) {
  const k = P.H / P.W, top = v1 - h;
  if (who === 'girl') {
    P.g(u, v1 - h * 0.5, h * 0.7, [255, 220, 150], 0.25);
    P.fill((x, y) => y > top + h * 0.3 && y < v1 - h * 0.18 && Math.abs(x - u) < (0.1 + (y - top - h * 0.3) / h * 0.14) * h * k, u - h * 0.3 * k, top + h * 0.3, u + h * 0.3 * k, v1 - h * 0.18, [0xf2c230, 0xe8b020, 0xffd860], h * 0.07, Math.PI / 2, 0.95, 1.3);
    for (const sx of [-0.07, 0.07]) P.s([[u + sx * h * k, v1 - h * 0.2], [u + sx * h * k, v1 - h * 0.02]], h * 0.06, 0x2a3a6a, 0.95);
    for (const sx of [-0.07, 0.07]) P.d(u + sx * h * k, v1 - h * 0.01, h * 0.06, 0x3a2418, 0, h * 0.05, 1);
    P.fill((x, y) => ((x - u) / k) ** 2 + (y - (top + h * 0.2)) ** 2 < (h * 0.12) ** 2, u - h * 0.13 * k, top + h * 0.07, u + h * 0.13 * k, top + h * 0.33, [0xf0c8a8, 0xe8b898], h * 0.05, 0, 0.95, 1.4);
    P.fill((x, y) => y < top + h * 0.17 && ((x - u) / k) ** 2 + (y - (top + h * 0.17)) ** 2 < (h * 0.135) ** 2, u - h * 0.14 * k, top + h * 0.02, u + h * 0.14 * k, top + h * 0.17, [0xd8262a, 0xc01c24], h * 0.05, 0, 0.95, 1.4);
    P.d(u, top + h * 0.02, h * 0.07, 0xf4f0e8, 0, h * 0.03, 1);
    P.d(u - h * 0.04 * k, top + h * 0.2, h * 0.025, 0x241818, 0, h * 0.01, 1); P.d(u + h * 0.04 * k, top + h * 0.2, h * 0.025, 0x241818, 0, h * 0.01, 1);
    P.s([[u - h * 0.04 * k, top + h * 0.25], [u, top + h * 0.27], [u + h * 0.04 * k, top + h * 0.25]], h * 0.015, 0xb04040, 0.9);
    P.s([[u - h * 0.11 * k, top + h * 0.34], [u + h * 0.11 * k, top + h * 0.34]], h * 0.05, 0x3a8a5a, 0.95);      // (her scarf)
    return { l: [u - h * 0.2 * k, top + h * 0.52], r: [u + h * 0.2 * k, top + h * 0.52], sh: top + h * 0.38, mit: 0xd8262a };
  }
  const elder = who === 'elder', skin = elder ? 0x8a7ab0 : 0x8a98c0, robe = elder ? [0x0f4a54, 0x16606a, 0x0c3c44] : [0x6a2a94, 0x7a36a8, 0x5a2080];
  P.g(u, v1 - h * 0.5, h * 0.6, elder ? [255, 190, 90] : [230, 110, 200], 0.2);
  // the body: a long robe (the elder, gold-edged, over a sand gown), a smock and an apron (the young one); thin legs below
  const hem = elder ? v1 - h * 0.12 : v1 - h * 0.3;
  if (!elder) for (const sx of [-0.04, 0.04]) P.s([[u + sx * h * k, hem], [u + sx * h * k * 1.3, v1 - h * 0.03]], h * 0.025, 0x1a1e38, 0.95);
  else for (const sx of [-0.04, 0.04]) P.s([[u + sx * h * k, hem], [u + sx * h * k, v1 - h * 0.02]], h * 0.02, 0x6a5a90, 0.95);
  P.fill((x, y) => y > top + h * 0.3 && y < hem && Math.abs(x - u) < (0.09 + (y - top - h * 0.3) / h * 0.16) * h * k, u - h * 0.3 * k, top + h * 0.3, u + h * 0.3 * k, hem, robe, h * 0.06, Math.PI / 2, 0.95, 1.3);
  if (elder) { P.s([[u - h * 0.02 * k, top + h * 0.32], [u - h * 0.05 * k, hem]], h * 0.05, 0xc8a870, 0.95); P.s([[u + h * 0.04 * k, top + h * 0.3], [u + h * 0.12 * k, top + h * 0.62]], h * 0.03, 0xe09030, 0.95); P.s([[u - h * 0.17 * k, hem], [u + h * 0.17 * k, hem]], h * 0.02, 0xe0b040, 0.9); }
  else { P.fill((x, y) => y > top + h * 0.38 && y < hem - h * 0.02 && Math.abs(x - u) < 0.07 * h * k, u - h * 0.1 * k, top + h * 0.38, u + h * 0.1 * k, hem, [0xeee6d0, 0xe4dcc0], h * 0.04, Math.PI / 2, 0.95, 1.2); for (const c of [0xd8262a, 0x3b8cff, 0xf0c040]) P.d(u + P.r(-0.04, 0.04) * h * k, P.r(top + h * 0.45, hem - h * 0.05), h * 0.025, c, P.r(0, TAU), h * 0.04, 0.9); }
  // the neck, long; the head: tall, the eyes big almonds
  P.s([[u, top + h * 0.3], [u, top + h * 0.22]], h * 0.035, skin, 0.95);
  const hr = h * (elder ? 0.1 : 0.12), hc = top + hr * 1.05;
  P.fill((x, y) => ((x - u) / k) ** 2 / (hr * 0.85) ** 2 + (y - hc) ** 2 / (hr * 1.1) ** 2 < 1, u - hr * k, hc - hr * 1.15, u + hr * k, hc + hr * 1.15, [skin, mixc(hex(skin), [255, 255, 255], 0.18), mixc(hex(skin), [0, 0, 0], 0.15)], hr * 0.35, Math.PI / 2, 0.95, 1.5);
  for (const sx of [-1, 1]) { const ex = u + sx * hr * 0.38 * k, ey = hc + hr * 0.15; P.d(ex, ey, hr * 0.3, 0x0e0a18, sx * 0.4, hr * 0.32, 1); P.d(ex, ey, hr * 0.12, elder ? 0xffa020 : 0x20dcc0, 0, hr * 0.05, 1); P.d(ex - sx * hr * 0.05 * k, ey - hr * 0.06, hr * 0.05, 0xffffff, 0, hr * 0.02, 1); }
  P.s([[u - hr * 0.2 * k, hc + hr * 0.62], [u, hc + hr * 0.7], [u + hr * 0.2 * k, hc + hr * 0.62]], hr * 0.07, 0x2a1030, 0.9);
  P.g(u, hc - hr * 0.6, hr * 0.9, [200, 170, 255], 0.5);      // (the glow inside the head: they are thinking of you)
  if (elder) P.s([[u, hc - hr * 1.05], [u - hr * 0.2 * k, hc - hr * 1.35], [u - hr * 0.6 * k, hc - hr * 1.1], [u - hr * 0.8 * k, hc - hr * 0.3]], hr * 0.18, 0xa070e0, 0.9);
  else { P.fill((x, y) => ((x - u + hr * 0.15 * k) / k) ** 2 / (hr * 1.05) ** 2 + (y - (hc - hr * 0.95)) ** 2 / (hr * 0.35) ** 2 < 1, u - hr * 1.3 * k, hc - hr * 1.35, u + hr * k, hc - hr * 0.6, [0xc01c2a, 0xd8262a], hr * 0.25, 0.2, 0.95, 1.5); P.d(u - hr * 0.3 * k, hc - hr * 1.3, hr * 0.12, 0xc01c2a, 0, hr * 0.1, 1); }
  return { l: [u - h * 0.2 * k, top + h * 0.55], r: [u + h * 0.2 * k, top + h * 0.55], sh: top + h * 0.34, mit: skin };
}

function you(P, o) {
  // a spiral galaxy over the Moon: its core, its arms, its stars; the Earth, small
  P.wash(0, 0.75, 0x0e0a2c, 0x1c1248); P.wash(0.73, 1, 0xd6cfbe, 0xc4bca8);
  P.box(0, 0, 1, 0.75, [0x0e0a2c, 0x160e3a, 0x0a0824, 0x1c1248], 0.05, 0.2, 0.95, 1.1);
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 46; i++) {
    const t = i / 46, ang = arm * Math.PI + t * 4.2, rr = 0.03 + t * 0.34, u = 0.5 + Math.cos(ang) * rr * P.H / P.W * 1.25, v = 0.3 + Math.sin(ang) * rr * 0.55;
    const c = [0xe8a0d8, 0x8a70e0, 0x70a0f0, 0xf0d0a0, 0xc070c0][i % 5];
    P.s([[u, v], [0.5 + Math.cos(ang + 0.25) * rr * P.H / P.W * 1.25, 0.3 + Math.sin(ang + 0.25) * rr * 0.55]], 0.03 * (1 - t * 0.5), c, 0.5);
  }
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 70; i++) { const t = P.R(), ang = arm * Math.PI + t * 4.2 + P.r(-0.25, 0.25), rr = 0.03 + t * 0.34 + P.r(-0.02, 0.02); P.dot(0.5 + Math.cos(ang) * rr * P.H / P.W * 1.25, 0.3 + Math.sin(ang) * rr * 0.55, P.r(0.002, 0.005), [0xffffff, 0xffe8c0, 0xd0c0ff][i % 3], 0.9); }
  P.g(0.5, 0.3, 0.12, [255, 240, 210], 0.8); P.g(0.5, 0.3, 0.3, [220, 160, 255], 0.3);
  stars(P, 60, 0.72);
  P.g(0.88, 0.12, 0.08, [120, 180, 255], 0.4); P.fill((x, y) => ((x - 0.88) * P.W / P.H) ** 2 + (y - 0.12) ** 2 < 0.04 ** 2, 0.85, 0.08, 0.91, 0.16, [0x3a7ad0, 0x4aa070, 0x2a5ab0, 0xf0f4ff], 0.01, 0, 0.95, 1.5);
  // little pictures among the stars: the art they love, in gold frames
  for (const [u, v, s] of [[0.12, 0.15, 0.04], [0.24, 0.5, 0.03], [0.76, 0.48, 0.035], [0.66, 0.08, 0.03], [0.35, 0.07, 0.025]]) {
    const k = P.H / P.W; P.g(u, v, s * 2, [255, 220, 140], 0.25);
    P.box(u - s * k, v - s * 0.75, u + s * k, v + s * 0.75, [0xd8b050, 0xc89a3a], s * 0.3, 0, 0.95, 1);
    P.box(u - s * 0.75 * k, v - s * 0.5, u + s * 0.75 * k, v + s * 0.5, [[0x4a8ac0, 0xe8c060, 0x5aa070], [0xd06050, 0xf0d090], [0x7a5ab0, 0xe090b0]][(u * 10 | 0) % 3], s * 0.25, P.r(0, 3), 0.95, 1.2);
  }
  // the Moon's ground, and the museum small on it, its dome
  P.box(0, 0.73, 1, 1, [0xd6cfbe, 0xc4bca8, 0xe6dfd0, 0xb0a894], 0.04, 0.03, 0.95, 1.2);
  { const u = 0.88, v = 0.77, k = P.H / P.W; P.fill((x, y) => y < v && ((x - u) / k) ** 2 + ((y - v) / 0.9) ** 2 < 0.06 ** 2, u - 0.07 * k, v - 0.06, u + 0.07 * k, v, [0xf0ece0, 0xe0d8c4], 0.01, 0, 0.95, 1.4); P.s([[u - 0.065 * k, v], [u + 0.065 * k, v]], 0.008, 0xd0a040, 0.95); P.g(u, v - 0.03, 0.06, [125, 255, 176], 0.3); }
  // the three of you hand in hand: the elder, you, the young one; a glow round you
  P.g(0.5, 0.8, 0.28, [255, 200, 220], 0.35);
  const fe = figure(P, 'elder', 0.33, 0.95, 0.5), fg = figure(P, 'girl', 0.5, 0.95, 0.3), fy = figure(P, 'young', 0.66, 0.95, 0.42);
  const hand = (a, b, ca, cb) => { const m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.015]; P.s([a, m], 0.016, ca, 0.95); P.s([m, b], 0.016, cb, 0.95); P.d(m[0], m[1], 0.016, cb, 0, 0.01, 1); };
  hand(fe.r, fg.l, fe.mit, fg.mit); hand(fg.r, fy.l, fg.mit, fy.mit);
  P.s([[fe.l[0] + 0.01, fe.sh + 0.02], fe.l], 0.016, fe.mit, 0.95); P.s([[fy.r[0] - 0.01, fy.sh + 0.02], fy.r], 0.016, fy.mit, 0.95);
  // the mice in a line beside you, holding paws
  for (let i = 0; i < 4; i++) mouse(P, 0.08 + i * 0.045, 0.95, 0.016, 1);
  for (let i = 0; i < 3; i++) mouse(P, 0.8 + i * 0.045, 0.95, 0.016, -1);
  // hearts going up
  for (const [u, v, r] of [[0.42, 0.62, 0.03], [0.58, 0.58, 0.035], [0.5, 0.5, 0.028], [0.25, 0.62, 0.022], [0.75, 0.64, 0.024]]) P.heart(u, v, r, 0xf0507a, 0xc02a50, P.r(-0.3, 0.3));
  for (let i = 0; i < 30; i++) { const u = P.r(0.05, 0.95), v = P.r(0.05, 0.7); P.d(u, v, 0.005, i % 2 ? 0xffffff : 0xffe08a, 0, 0.005, 1); }
}

const PICS = { apartment, bedroom, car, you };
const SEED = { apartment: 11, bedroom: 23, car: 37, you: 51 };

/** The strokes of gift `id` on a W x H canvas. o.toy: 'car' | 'drone'. */
export function gift(id, W, H, o = {}) {
  const P = new Painter(SEED[id] || 1, W, H);
  (PICS[id] || apartment)(P, { toy: o.toy === 'drone' ? 'drone' : 'car' });
  return { n: P.n, prime: x => prime(x, W, H), draw: (x, i0, i1) => P.draw(x, i0, i1) };
}
