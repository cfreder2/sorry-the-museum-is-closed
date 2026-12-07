// Asher B. Durand, Study of Rocks in Pearson's Ravine (mid-1850s), Gallery 125. The word: sunfleck.
//
// A small canvas painted out of doors, in the woods of the Delaware valley in New Jersey: one tall stone in a deep,
// dim wood, with lesser mossy stones tumbled at its foot, white flowers among them, a young tree's pale sprig across
// its face and the undergrowth gone russet at the right. The museum's note is about how closely he looked: "the
// moss-covered stone, flowering groundcover, and botanical variety", painted on the spot. And what makes that stone
// the picture is the light on it. The wood is all shade, olive and umber; only the stone's crown and the faces that
// turn to the light are lit, a warm cream, the moss on its crown gone gold, as a wood's light falls: one patch of sun
// come down through the leaves. So the word is that patch of sun, a sunfleck, and the show is the sun finding the
// stone.
//
// Look at it and his ravine floor comes out from under the picture over the gallery floor: fallen leaves, umber and
// russet, with green coming through, and out of it the stones rise in his greys, cracked and stained with rust, moss
// on their shoulders; the young tree, the white flowers, ferns and the russet undergrowth come up round them. All of it
// in the wood's shade, deep, except the tall stone, which is pale even there, as his is: one crag, its crown pitched. A breath of wind goes through the canopy you cannot see: the sapling's leaves stir, and small
// flecks of sun come and go on the leaves at the right. Then the sun comes through. A slanting shaft of it, motes
// turning in it, lands on the floor among the flowers (they lift into it), slides over the low mossy stone, and climbs
// the tall one, until it rests where his does. Then the beat: within half a second its crown and the faces turned to
// the light go warm cream and gold, the brightest thing on the floor, and hold there, the sapling's leaves alight in
// front of it, the stone's shadow lying back over the leaves behind. A wood
// thrush sings. A dry leaf comes down turning through the light. While you keep looking it breathes there, the dapple
// shifting as the leaves above move. When you stop, the sun goes in, the stones go down into the floor and the leaves
// draw back under the frame.
//
// How it is made: three draw calls. The floor (a heightfield of his fallen leaves and green, raised round the stones'
// feet) and the stones (each a form found by casting rays from its middle to
// the surface of a few blocks with their corners broken off in planes, grooved at its joints and roughened; painted in
// the shader: his greys, rust run down from the joints and cracks, lichen, moss where the surface faces up, the tall
// stone pale and the low ones darker and mossier; the crown's warmth is a glow of its own paint, no light) each have
// one shader, and the sun is worked out in both for every
// pixel: a shaft of light along one direction, broken by the leaves it comes through, with the stones' shadows.
// Everything else is painted cards in one instanced mesh (the sapling, the flowers, ferns, undergrowth, moss cushions,
// the shaft's rays, the motes, the falling leaf), lit the same way. The tall stone is 0.75 m, the plants under 0.5 m,
// the rays fade out by 0.98 m (the frame's rail is at 1.25 m): from every
// camera of the check the guard has nothing to cut. Nothing is solid: the toy drives through it. Nothing else in
// Gallery 125 is alive. The build is done in slices of a few milliseconds between frames, its sheets sent to the
// graphics card one a slice; a look that comes before it is done waits for it with the picture still.
//
// The sounds are the wood's: the leaves, a breath of wind, and the thrush's phrase (no tune). With "Reduce motion and
// flashing" on (read as the show runs) the leaves sway half as far, the dapple and the motes move at half speed, the
// sun comes in more slowly and nothing glints; nothing here flashes at any setting. The one line ("The sun is on the
// stone.") says what happens.
//
// What gets out: the sunfleck itself (src/escape/sunfleck.js), a patch of sun on the floor with its shaft and its motes,
// the ravine's white flowers coming up in it wherever it rests. While it is out the show has no sun: the wind goes
// through, the flecks come and go, and the stone stays in the shade.
//
// What it does not do: no figure, no stream and no creature is added (the picture has none; the thrush is heard, not
// seen), and the great stone in the picture is not copied block for block: what comes out is a stone of the same kind
// and the same light, so the eye goes back up to his.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const h2 = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ax = fx * fx * (3 - 2 * fx), ay = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ax), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ax), ay); };
const fbm = (x, y) => 0.5 * vn(x, y) + 0.3 * vn(x * 2.3 + 5.1, y * 2.1 + 1.7) + 0.2 * vn(x * 5.3 + 2.2, y * 4.7 + 8.3);
const h3 = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); };
const vn3 = (x, y, z) => {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const ax = fx * fx * (3 - 2 * fx), ay = fy * fy * (3 - 2 * fy), az = fz * fz * (3 - 2 * fz);
  const a = lerp(lerp(h3(ix, iy, iz), h3(ix + 1, iy, iz), ax), lerp(h3(ix, iy + 1, iz), h3(ix + 1, iy + 1, iz), ax), ay);
  const b = lerp(lerp(h3(ix, iy, iz + 1), h3(ix + 1, iy, iz + 1), ax), lerp(h3(ix, iy + 1, iz + 1), h3(ix + 1, iy + 1, iz + 1), ax), ay);
  return lerp(a, b, az);
};

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// The sun comes from the upper right and a little from the room (as his does, from the right: the stone's right faces
// and crown are the lit ones). SUN: towards it, in (u, h, o).
const SUN = (() => { const v = [0.56, 0.76, 0.33], l = Math.hypot(...v); return v.map(x => x / l); })();
// The stones: where each stands (u, o), how tall, and the ball that stands for it when shadows are cast (centre u, h,
// o and radii, in the same terms). 0 the tall stone, 1 the low mossy one in front of it, 2-4 the small ones.
const STONES = [
  { u: -0.1, o: 0.38, H: 0.84, occ: [-0.09, 0.4, 0.38, 0.2, 0.43, 0.13] },
  { u: 0.3, o: 0.86, H: 0.18, occ: [0.3, 0.06, 0.86, 0.25, 0.11, 0.17] },
  { u: -0.6, o: 0.64, H: 0.12 },
  { u: 0.62, o: 0.40, H: 0.17 },
  { u: -0.27, o: 1.0, H: 0.08 },
];
// The ground: lobed, from the wall out to about 1.4 m, 1.2 m either side; its edge breaks up stroke by stroke.
const groundEdge = (u, o) => {
  const a = Math.atan2(o - 0.62, u * 0.62), lob = 0.06 * Math.sin(a * 5 + 1.3) + 0.04 * Math.sin(a * 9 + 0.4) + 0.05 * (fbm(u * 2.4 + 3, o * 2.4 + 1) - 0.5);
  return Math.min(1 + lob - Math.hypot(u / 1.05, (o - 0.6) / 0.72), (o - 0.02) * 6);
};
const mound = (u, o) => {
  let m = 0;
  for (const s of STONES) { const r = s.H * 0.9 + 0.1, d = Math.hypot((u - s.u) / (r * 1.4), (o - s.o) / r); m = Math.max(m, Math.exp(-d * d * 2.2) * Math.min(0.045, s.H * 0.18)); }
  return m + 0.012 * fbm(u * 5 + 2, o * 5 + 7);
};
// ---------------------------------------------------------------- the clock
const T_SUN = 3.1, T_TOP = 6.3, T_LEAF = 6.6, LEAF_EVERY = 10;
// where the shaft's axis meets the floor (u, o) as the sun comes on and finds the stone: among the flowers at the
// front right, over the low stone, then up the tall one to its crown
const G0 = [0.6, 1.06], G1 = [0.17, 0.78], G2 = [-0.5, 0.09];
const beamFoot = (t, out) => {
  const s = ease.inOut(ramp(t, T_SUN + 0.25, T_TOP));
  // a curve through G1 at the middle (a quadratic whose control point is pulled so it passes there)
  const C = [2 * G1[0] - 0.5 * (G0[0] + G2[0]), 2 * G1[1] - 0.5 * (G0[1] + G2[1])];
  out[0] = (1 - s) * (1 - s) * G0[0] + 2 * s * (1 - s) * C[0] + s * s * G2[0];
  out[1] = (1 - s) * (1 - s) * G0[1] + 2 * s * (1 - s) * C[1] + s * s * G2[1];
  const w = sm(t, T_TOP, T_TOP + 1.5);      // (then it rests there, breathing a little with the leaves above)
  out[0] += w * 0.035 * Math.sin(t * 0.37 + 1.1); out[1] += w * 0.025 * Math.sin(t * 0.29 + 0.4);
  return out;
};
// the crown's beat: the light lands, and within half a second the crown is warm (slower with "Reduce motion")
const crownAt = (t, calm) => ease.out(ramp(t, T_TOP - 0.15, T_TOP + (calm ? 0.9 : 0.4)));
// the wind in the canopy: a breath before the sun, and one now and then after
const wind = t => 0.25 + 0.75 * Math.exp(-(((t - 2.4) / 0.9) ** 2)) + 0.5 * Math.exp(-(((t - 9.5) / 1.1) ** 2)) + 0.4 * Math.max(0, Math.sin(t * 0.55 - 2.0)) ** 6;
const NC = 420;
const EXPOSE = 0.74;
// the atlas's cells
const SOFT = 0, LEAF = 1, UMBEL = 2, STEM = 3, FERN = 4, MOSS = 5, BEAM = 6, MOTE = 7, BLADE = 8, SPRIG = 9;

// The shared GLSL: the sun, as a shaft along uSun from the sky through uBeamA, broken by the leaves it comes through,
// and the stones' shadows in it; the shade it leaves.
const COMMON = /* glsl */`
uniform vec3 uSunDir, uBeamA, uE1, uE2, cSun, cShade, uOccC0, uOccR0, uOccC1, uOccR1;
uniform float uBeamR, uSunK, uFleck, uT, uExpose, uCrown;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vno(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
// the leaves the light comes through, in the plane across its way: the gaps between them, drifting with the wind
float leafy(vec2 q) { vec2 w = q * 6.5 + vec2(uT * 0.11, uT * 0.045); return 0.62 * vno(w) + 0.38 * vno(w * 2.4 + vec2(3.1, 1.3) - vec2(uT * 0.21, -uT * 0.13)); }
float beamAt(vec3 P) {
  vec3 d = P - uBeamA; vec2 q = vec2(dot(d, uE1), dot(d, uE2)); float r = length(q) / uBeamR, n = leafy(q);
  float core = 1.0 - smoothstep(0.78, 1.04, r + (n - 0.5) * 0.45);
  float b = core * mix(1.0, smoothstep(0.36, 0.52, n), 0.12 + 0.75 * smoothstep(0.45, 1.0, r));
  // small flecks of sun round about it, coming and going
  vec2 fq = q * 9.0 + vec2(uT * 0.3, -uT * 0.17); float fl = smoothstep(0.71, 0.8, vno(fq) * (0.55 + 0.45 * vno(fq * 0.31 + 5.0)));
  return uSunK * b + uFleck * fl * (1.0 - smoothstep(0.6, 3.4, r));
}
// how much of the sun reaches P past a stone (a ball for it): 0 in its shadow
float occ1(vec3 P, vec3 C, vec3 R) { vec3 o = (P - C) / R, d = uSunDir / R; float a = dot(d, d), b = dot(o, d), c = dot(o, o) - 1.0;
  if (c < 0.0 || b > 0.0) return 1.0; float disc = b * b - a * c; return 1.0 - smoothstep(-0.02 * a, 0.12 * a, disc); }
float sunAt(vec3 P, float skip) { float s = beamAt(P); if (s <= 0.001) return 0.0; if (skip != 0.0) s *= occ1(P, uOccC0, uOccR0); if (skip != 1.0) s *= occ1(P, uOccC1, uOccR1); return s; }
`;

// ---------------------------------------------------------------- his touches, as sheets (the same maker as the Customs House's)
function blur(A, W, H, r, passes) {
  const B = new Float32Array(W * H), n = 2 * r + 1, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) { let s = 0; for (let k = -r; k <= r; k++) s += A[y * W + cl(k, W - 1)]; for (let x = 0; x < W; x++) { B[y * W + x] = s / n; s += A[y * W + cl(x + r + 1, W - 1)] - A[y * W + cl(x - r, W - 1)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += B[cl(k, H - 1) * W + x]; for (let y = 0; y < H; y++) { A[y * W + x] = s / n; s += B[cl(y + r + 1, H - 1) * W + x] - B[cl(y - r, H - 1) * W + x]; } }
  }
  return A;
}
function* softenG(t, r, passes = 2) {
  const W = t.image.width, H = t.image.height, d = t.image.data, a = new Float32Array(W * H), b = new Float32Array(W * H), n = 2 * r + 1;
  for (let ch = 0; ch < 3; ch++) {
    yield; for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + ch];
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < H; y++) { if (y % 64 === 0) yield; let s = 0; for (let k = -r; k <= r; k++) s += a[y * W + ((k + W) % W)]; for (let x = 0; x < W; x++) { b[y * W + x] = s / n; s += a[y * W + ((x + r + 1) % W)] - a[y * W + ((x - r + W) % W)]; } }
      for (let x = 0; x < W; x++) { if (x % 64 === 0) yield; let s = 0; for (let k = -r; k <= r; k++) s += b[((k + H) % H) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[((y + r + 1) % H) * W + x] - b[((y - r + H) % H) * W + x]; } }
    }
    yield; for (let i = 0; i < W * H; i++) d[i * 4 + ch] = a[i];
  }
  t.needsUpdate = true; return t;
}
// a canvas's pixels, read a strip at a time (a whole sheet read at once is one long step)
function* readG(g, W, H) { const out = new Uint8ClampedArray(W * H * 4); for (let y0 = 0; y0 < H; y0 += 64) { out.set(g.getImageData(0, y0, W, Math.min(64, H - y0)).data, y0 * W * 4); yield; } return out; }
// a tiling sheet of strokes laid a few at a time (the build runs between frames); alpha: each stroke's own number
function* strokesG({ size = 512, base = '#777', n = 2400, colors = [['#999', 1]], len = [10, 26], width = [3, 7], angle = () => 0, bend = 0.25, seed = 1, lift = 0.16 } = {}) {
  const W = size, H = size, rand = rng(seed);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  const iv = document.createElement('canvas'); iv.width = W; iv.height = H; const gi = iv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  gi.fillStyle = 'rgb(90,90,90)'; gi.fillRect(0, 0, W, H);
  let total = 0; for (const c of colors) total += c[1];
  const pick = () => { let r = rand() * total; for (const c of colors) if ((r -= c[1]) <= 0) return c[0]; return colors[0][0]; };
  const light = new THREE.Color(), col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < n; i++) {
    if (i % 20 === 19) { g.getImageData(0, 0, 1, 1); gi.getImageData(0, 0, 1, 1); yield; }      // (a one-pixel read makes the canvas lay what it has, a slice at a time)
    const x = rand() * W, y = rand() * H, a = angle(x / W, y / H, rand), l = len[0] + rand() * (len[1] - len[0]), w = width[0] + rand() * (width[1] - width[0]);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (rand() - 0.5) * bend * l, mx = -Math.sin(a) * b, my = Math.cos(a) * b;
    col.set(pick()); light.copy(col).lerp(white, 0.3);
    const id = 80 + Math.floor(rand() * 175);
    for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
      if (x + ox < -l || x + ox > W + l || y + oy < -l || y + oy > H + l) continue;
      const x0 = x + ox - dx, y0 = y + oy - dy, x1 = x + ox + dx, y1 = y + oy + dy, cx = x + ox + mx, cy = y + oy + my;
      for (const [ctx, style, lw, off] of [[g, col.getStyle(), w, 0], [g, light.getStyle(), w * 0.32, w * 0.24], [gi, `rgb(${id},${id},${id})`, w, 0]]) {
        if (ctx === g && off && lift <= 0) continue;
        ctx.save(); if (off) { ctx.globalAlpha = lift * 2.2; ctx.translate(-Math.sin(a) * off, Math.cos(a) * off); }
        ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); ctx.restore();
      }
    }
  }
  yield; const c = yield* readG(g, W, H); const d = yield* readG(gi, W, H), out = new Uint8Array(W * H * 4); yield;
  for (let i = 0; i < W * H * 4; i += 4) { if (i % (W * 4 * 64) === 0 && i) yield; out[i] = c[i]; out[i + 1] = c[i + 1]; out[i + 2] = c[i + 2]; out[i + 3] = d[i]; }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// The cards' marks: a sheet of 8 x 2 cells, each a mark in grey (its value) with its own alpha. v runs the long way.
function* markAtlas(rand) {
  const W = 1024, H = 512, CW = 128, CHH = 256;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cl = mk(), ca = mk(), gl = cl.getContext('2d', { willReadFrequently: true }), ga = ca.getContext('2d', { willReadFrequently: true });
  gl.fillStyle = 'rgb(128,128,128)'; gl.fillRect(0, 0, W, H); ga.fillStyle = '#000'; ga.fillRect(0, 0, W, H);
  ga.globalCompositeOperation = 'lighten';
  const R = (a = 0, b = 1) => a + (b - a) * rand();
  const grey = v => { v = Math.round(Math.max(0, Math.min(255, v))); return `rgb(${v},${v},${v})`; };
  // a cell, its origin at the middle, y up the cell's length (from -Y to Y)
  const cell = (i, f) => { const x = (i % 8) * CW, y = Math.floor(i / 8) * CHH; for (const g of [gl, ga]) { g.save(); g.beginPath(); g.rect(x + 6, y + 6, CW - 12, CHH - 12); g.clip(); g.translate(x + CW / 2, y + CHH / 2); g.scale(1, -1); } f(CHH / 2 - 10); gl.restore(); ga.restore(); };
  const line = (x0, y0, x1, y1, w, v, al = 1) => { for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * al)]]) { g.strokeStyle = st; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };
  const blob = (x, y, rx, ry, rot, v, al = 1) => { for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * al)]]) { g.fillStyle = st; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); } };
  // a leaf: pointed oval, its midrib a little darker, the light side paler
  const leaf = (x, y, len, wid, rot, v) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255)]]) {
      g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = st; g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(wid, len * 0.25, wid * 0.8, len * 0.75, 0, len); g.bezierCurveTo(-wid * 0.8, len * 0.75, -wid, len * 0.25, 0, 0); g.fill(); g.restore();
    }
    gl.save(); gl.translate(x, y); gl.rotate(rot); gl.strokeStyle = grey(v + 40); gl.lineWidth = wid * 0.35; gl.beginPath(); gl.moveTo(wid * 0.25, len * 0.2); gl.lineTo(wid * 0.3, len * 0.8); gl.stroke();
    gl.strokeStyle = grey(v - 35); gl.lineWidth = Math.max(1.5, wid * 0.08); gl.beginPath(); gl.moveTo(0, len * 0.05); gl.lineTo(0, len * 0.9); gl.stroke(); gl.restore();
  };
  yield;
  // SOFT: a soft round dab
  cell(SOFT, Y => { for (let i = 0; i < 26; i++) blob(R(-22, 22), R(-Y * 0.5, Y * 0.5), R(10, 24), R(14, 34), R(0, TAU), 128 + R(-40, 50), R(0.6, 1)); });
  yield;
  // LEAF: one leaf, stalk at the bottom
  cell(LEAF, Y => { line(0, -Y, 0, -Y * 0.72, 5, 90); leaf(0, -Y * 0.75, Y * 1.68, 50, 0, 150); });
  yield;
  // UMBEL: a flat, lacy head: tiny white florets in small clusters at the ends of fine rays that spring from one point
  // below (the card is about 5 cm long and 7.5 wide, so the cell is squeezed upright: a cell pixel is about three
  // times as wide as it is tall)
  cell(UMBEL, Y => {
    const heads = 7 + Math.floor(R(0, 3));
    for (let k = 0; k < heads; k++) {
      const a = (k + R(0.25, 0.75)) / heads * 2 - 1, ex = a * R(44, 54), ey = Y * (0.5 + 0.22 * (1 - a * a)) + R(-6, 6);
      line(0, -Y * 0.95, ex, ey - 6, 1.2, 110, 0.25);
      for (let i = 0; i < 6; i++) { const r = Math.sqrt(R()), b = R(0, TAU); blob(ex + Math.cos(b) * r * 8, ey + Math.sin(b) * r * 22, R(1.8, 2.6), R(4, 6.5), 0, 205 + R(-30, 50)); }
    }
  });
  yield;
  // STEM: a thin stalk, a little crooked, with a node or two
  cell(STEM, Y => { let x = R(-3, 3); for (let k = 0; k < 5; k++) { const y0 = -Y + k * Y * 0.4, x1 = x + R(-5, 5); line(x, y0, x1, y0 + Y * 0.4, R(13, 16), R(100, 150)); x = x1; } });
  yield;
  // FERN: a frond, pinnae either side of a rachis, smaller towards the tip
  cell(FERN, Y => {
    line(0, -Y, 0, Y * 0.95, 4, 95);
    for (let k = 0; k < 15; k++) { const t = k / 14, y = -Y * 0.7 + t * Y * 1.6, l = 50 * (1 - t * 0.75) * (k === 0 ? 0.7 : 1); for (const s of [-1, 1]) leaf(0, y, l, 9 * (1 - t * 0.5), s * (1.15 - 0.25 * t), 130 + R(-25, 35)); }
  });
  yield;
  // MOSS: a tuft: short fine strokes, thick at the foot, catching light at their tips
  cell(MOSS, Y => { for (let i = 0; i < 160; i++) { const x = R(-1, 1), top = (1 - x * x) * Y * 0.9 * (0.8 + 0.2 * Math.sin(x * 9 + 1)), y = -Y * 0.95 + R() * top; blob(x * 54, y, R(4, 8), R(5, 10), R(0, TAU), 80 + 130 * Math.pow((y + Y) / (top + 1), 1.5) * R(0.7, 1)); } });
  yield;
  // BEAM: the shaft: soft across, long streaks along it, fading out at both ends (its foot short, its top long)
  cell(BEAM, Y => {
    // (one broad soft shaft, the whole way down to the floor behind the stone, brightest about where it crosses the crown,
    // fading away upward and fading in from its foot; a few faint streaks along it)
    for (let k = 0; k < 16; k++) { const a = -Y * 0.95 + 1.85 * Y * k / 16, b = -Y * 0.95 + 1.85 * Y * (k + 1) / 16, q = (k + 0.5) / 16, f = Math.min(1, q / 0.45) ** 1.5 * Math.pow(1 - Math.max(0, q - 0.5) / 0.5, 1.4);
      line(0, a, 0, b, 60, 200, 0.3 * f); line(0, a, 0, b, 34, 210, 0.25 * f); for (const x of [-16, 5, 18]) line(x, a, x, b, 6, 220, 0.08 * f); }
  });
  yield;
  // MOTE: a small soft glint
  cell(MOTE, Y => { for (let i = 0; i < 12; i++) blob(0, 0, 40 - i * 3.2, 40 - i * 3.2, 0, 255, 0.12); });
  yield;
  // BLADE: a few blades of grass or sedge
  cell(BLADE, Y => { for (let i = 0; i < 9; i++) { const x0 = R(-20, 20), l = R(0.6, 1.0) * Y * 1.9, b = R(-0.5, 0.5); for (const [g, st] of [[gl, grey(110 + R(-20, 60))], [ga, grey(255)]]) { g.fillStyle = st; g.beginPath(); g.moveTo(x0 - 5, -Y); g.quadraticCurveTo(x0 + b * 30, -Y + l * 0.6, x0 + b * 70, -Y + l); g.quadraticCurveTo(x0 + b * 30 + 1, -Y + l * 0.6, x0 + 5, -Y); g.fill(); } } });
  yield;
  // SPRIG: a twig with five or six small leaves, the young tree's
  cell(SPRIG, Y => {
    line(0, -Y, 4, Y * 0.85, 4, 95);
    for (let k = 0; k < 6; k++) { const t = k / 5, y = -Y * 0.55 + t * Y * 1.35, s = k % 2 ? 1 : -1; leaf(2 * t, y, 46 * (1 - t * 0.3), 20, s * (0.9 - 0.3 * t), 150 + R(-15, 40)); }
    leaf(4, Y * 0.8, 40, 18, 0.1, 165);
  });
  yield; const c = yield* readG(gl, W, H); const d = yield* readG(ga, W, H), out = new Uint8Array(W * H * 4); yield;
  const A = new Float32Array(W * H); for (let i = 0; i < W * H; i++) A[i] = d[i * 4];
  yield;
  // (each cell softened by itself: a little, and the shaft and the glint more)
  for (let i = 0; i < 16; i++) { const x0 = (i % 8) * CW, y0 = Math.floor(i / 8) * CHH, T = new Float32Array(CW * CHH);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) T[y * CW + x] = A[(y0 + y) * W + x0 + x];
    blur(T, CW, CHH, 1, 1); if (i === BEAM || i === MOTE) blur(T, CW, CHH, i === BEAM ? 9 : 3, 2);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) A[(y0 + y) * W + x0 + x] = T[y * CW + x]; yield; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x === 0 && y % 32 === 31) yield;
    const i = y * W + x; out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = c[i * 4]; out[i * 4 + 3] = Math.round(A[i]);
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------- the stones' forms (metres, x along the wall, y up, z out)
const rbox = (x, y, z, cx, cy, cz, hx, hy, hz, r) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const smin = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
const rough = (x, y, z, s) => s * (0.6 * (vn3(x * 11, y * 11, z * 11) - 0.5) + 0.3 * (vn3(x * 27 + 3, y * 27, z * 27) - 0.5) + 0.1 * (vn3(x * 60, y * 60 + 5, z * 60) - 0.5));
// a joint: a shallow groove along a plane (n . p = c), wandering a little
const groove = (d, s, w, dep) => d + dep * (1 - sm(Math.abs(s), 0, w));
// a corner knocked off along a plane (n . p > off is cut away): the broken planes of a jointed stone
const chip = (d, x, y, z, nx, ny, nz, off) => { const l = Math.hypot(nx, ny, nz); return Math.max(d, (nx * x + ny * y + nz * z) / l - off); };
const FORMS = [
  // the tall stone: a block standing up, its crown pitched (the peak right of its middle, a long slope down to
  // the left, a sheer fall to the right), its corners broken off in planes, a lower block against its right side, a
  // footing; jointed upright and across (the same joints are drawn in its paint)
  { c: [0, 0.3, 0], s: 1.1, f(x, y, z) {
    const tx = x * Math.cos(0.04) + y * Math.sin(0.04), ty = -x * Math.sin(0.04) + y * Math.cos(0.04);
    let d = rbox(tx, ty, z, -0.02, 0.36, 0, 0.15, 0.46, 0.11, 0.01);
    // its crown: one point, right of the middle and well above the shoulders, falling sheer to the right, in a long slope
    // to the left, and away to front and back too (a pitched point, not a ridge)
    const AX = 0.04, AY = 0.76, AZ = -0.01, dx = tx - AX;
    const top = AY - (dx > 0 ? 2.6 * dx : 0.8 * -dx) - 0.95 * Math.abs(z - AZ);
    d = Math.max(d, (ty - top) * 0.6);
    d = chip(d, tx, ty, z, -0.55, 0.1, 0.83, 0.135); d = chip(d, tx, ty, z, 0.6, 0.1, 0.8, 0.14);
    d = chip(d, tx, ty, z, -0.75, -0.1, -0.65, 0.14); d = chip(d, tx, ty, z, 0.7, -0.1, -0.65, 0.12);      // (tipped down, so it breaks the back-right corner and leaves the apex)
    // (the lower block on its right: low, set back, grown into the main mass, a shoulder of it and not a second stone)
    let b = rbox(x, y, z, 0.14, 0.13, -0.025, 0.08, 0.17, 0.08, 0.012); b = chip(b, x, y, z, 0.6, 0.8, 0, 0.32); b = chip(b, x, y, z, 0.5, 0, 0.85, 0.12); b = chip(b, x, y, z, 0.3, 0.5, 0.8, 0.2);
    d = smin(d, b, 0.035);
    d = smin(d, chip(rbox(x, y, z, -0.01, -0.01, 0.01, 0.19, 0.06, 0.13, 0.02), x, y, z, 0.3, 0.6, 0.7, 0.1), 0.012);      // (its footing: low, no flare)
    // (one faint upright fissure down its face, no more: grooves across it read as a niche cut in it)
    d = groove(d, tx + 0.05 + 0.012 * Math.sin(ty * 17), 0.004, 0.005);
    return d + rough(x, y, z, 0.012);
  } },
  // the low stone in front: broad, its top worn round, a lesser lump on its left, a bed joint along it
  { c: [0, 0.07, 0], f(x, y, z) {
    let d = rbox(x, y, z, 0.0, 0.04, 0.0, 0.25, 0.16, 0.17, 0.06);
    d = chip(d, x, y, z, 0, 0.7, 0.7, 0.165); d = chip(d, x, y, z, 0.8, 0.45, 0.3, 0.235); d = chip(d, x, y, z, -0.5, 0.6, 0.6, 0.2);
    d = smin(d, chip(rbox(x, y, z, -0.15, 0.05, -0.06, 0.11, 0.12, 0.1, 0.04), x, y, z, -0.4, 0.8, 0.3, 0.12), 0.03);
    d = groove(d, x * 0.3 + z - 0.04 + 0.01 * Math.sin(x * 20), 0.006, 0.007);
    return d + rough(x, y, z, 0.02);
  } },
  { c: [0, 0.04, 0], f: (x, y, z) => chip(rbox(x, y, z, 0, 0.02, 0, 0.11, 0.1, 0.09, 0.035), x, y, z, 0.4, 0.8, 0.4, 0.09) + rough(x, y, z, 0.016) },
  { c: [0, 0.05, 0], f: (x, y, z) => chip(rbox(x, y, z, 0, 0.04, 0, 0.13, 0.13, 0.1, 0.04), x, y, z, -0.5, 0.75, 0.4, 0.13) + rough(x + 3, y, z, 0.018) },
  { c: [0, 0.02, 0], f: (x, y, z) => chip(rbox(x, y, z, 0, 0.0, 0, 0.08, 0.08, 0.07, 0.03), x, y, z, 0.3, 0.8, 0.5, 0.06) + rough(x, y + 2, z, 0.014) },
];
// A stone's surface: a ball of points (a cube's faces, divided n times and blown round, so there are no poles) pushed
// out or in from its middle along each ray until the form's edge.
function* cubeSphere(n) {
  // (the cube's surface on an integer lattice, each point once: its number is its lattice place)
  const N1 = n + 1, at = new Map(), P = [], I = [];
  const vert = (i, j, k) => { const key = (i * N1 + j) * N1 + k; let v = at.get(key); if (v === undefined) { v = P.length / 3; at.set(key, v); const x = 2 * i / n - 1, y = 2 * j / n - 1, z = 2 * k / n - 1, l = Math.hypot(x, y, z); P.push(x / l, y / l, z / l); } return v; };
  for (let ax = 0; ax < 3; ax++) for (const side of [0, n]) {
    const pt = (a, b) => (ax === 0 ? [side, a, b] : ax === 1 ? [a, side, b] : [a, b, side]), out = side ? 1 : -1;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const q = [pt(a, b), pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1)].map(v => vert(...v));
      // (wound so that it faces out: the corner order turns the right way about this face's axis)
      const flip = (ax === 1 ? -out : out) < 0;
      if (flip) I.push(q[0], q[2], q[1], q[0], q[3], q[2]); else I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    yield;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  return g;
}
function* stoneGeo(f, c, n) {
  const g = yield* cubeSphere(n);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (i % 60 === 59) yield;
    const dx = p.getX(i), dy = p.getY(i), dz = p.getZ(i);
    let a = 0, b = 0.7;
    for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (f(c[0] + dx * m, c[1] + dy * m, c[2] + dz * m) < 0) a = m; else b = m; }
    const m = (a + b) / 2; p.setXYZ(i, c[0] + dx * m, Math.max(-0.06, c[1] + dy * m), c[2] + dz * m);
  }
  g.computeVertexNormals();
  return g;
}

lifeFor(220730, {
  title: /^Study of Rocks in Pearson/,
  word: 'sunfleck',
  stage: { out: 1.4, half: 1.1, cam: { dist: 1.95, height: 0.78, side: 0.4, fov: 56, lookU: -0.05, lookOut: 0.5, lookH: 0.85, floorOut: 1.1 } },
  wake: 2, ret: 2.0,

  // The build is long (the sheets of strokes and the stones), and the kit runs it when the toy comes into the next
  // room. So it is done a little at a time, in slices between frames; a look that comes before it is done waits for
  // it, the picture still (see start and update); only a test finishes it at once (finish()).
  build(L) {
    this.done = false; this.stepMs = [];
    const job = this.job = this.make(L);
    let end = 0, frame = 16;
    const step = () => {
      if (this.job !== job || this.done) return;
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = this.hurry ? Math.max(10, frame * 0.65) : Math.min(12, Math.max(4, frame * 0.12));
      let r; do r = job.next(); while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); this.stepMs.push(end - t0);
      if (r.done) this.finished(L); else next();
    };
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    next();
  },
  finished(L) {
    this.done = true; this.ready = true; this.hideAll();
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && r.compileAsync && G.camera && L.group) {
      const was = [L.group.visible, this.ground.visible, this.stones.visible, this.cards.visible];
      L.group.visible = this.ground.visible = this.stones.visible = this.cards.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      [L.group.visible, this.ground.visible, this.stones.visible, this.cards.visible] = was;
    }
  },
  *make(L) {
    const P = L.pal, col = (h, a = 0.15) => P.near(h, a), css = (h, a = 0.1) => col(h, a).getStyle();
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz);
    this.O = L.floor(0, 0); this.calm = false; this.k0 = null; this.foot = [0, 0];
    const sw = this.w = (u, h, o, into = new THREE.Vector3()) => into.set(this.O.x + this.T3.x * u + this.N3.x * o, this.O.y + h, this.O.z + this.T3.z * u + this.N3.z * o);
    const S = this.sunW = sw(SUN[0], SUN[1], SUN[2]).sub(this.O).normalize();
    const E1 = new THREE.Vector3().crossVectors(S, new THREE.Vector3(0, 1, 0)).normalize(), E2 = new THREE.Vector3().crossVectors(E1, S).normalize();
    const occ = i => { const q = STONES[i].occ; return [sw(q[0], q[1], q[2]), new THREE.Vector3(q[3], q[4], q[5])]; };
    const [c0, r0] = occ(0), [c1, r1] = occ(1);
    // (the balls' radii are along u, h, o: in the world, u and o are the wall's axes, here x and z or z and x)
    const rw = r => (Math.abs(L.tx) > 0.5 ? new THREE.Vector3(r.x, r.y, r.z) : new THREE.Vector3(r.z, r.y, r.x));
    this.U = {
      uSunDir: { value: S }, uBeamA: { value: new THREE.Vector3() }, uE1: { value: E1 }, uE2: { value: E2 }, uBeamR: { value: 0.3 }, uSunK: { value: 0 }, uFleck: { value: 0 }, uT: { value: 0 },
      cSun: { value: new THREE.Color(1.0, 0.76, 0.48) }, cShade: { value: new THREE.Color(0.47, 0.47, 0.4) }, uExpose: { value: EXPOSE },
      uOccC0: { value: c0 }, uOccR0: { value: rw(r0) }, uOccC1: { value: c1 }, uOccR1: { value: rw(r1) },
      uCrown: { value: 0 }, uGrow: { value: 0 }, uRise: { value: [0, 0, 0, 0, 0] }, uFloor: { value: L.y },
    };
    // each stone comes up once the leaves have reached its foot (the floor's edge moves out from the wall: see its shader)
    this.riseAt = STONES.map(s => { let t = 0; while (t < 2 && sm(t, 0, 1.5) * 1.75 - 0.2 - (s.o + 0.1) < 0.05) t += 0.02; return t; });
    yield* this.buildGround(L, col, css); yield* this.buildStones(L, col, css); yield* this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    // (its sheets sent to the graphics card now, one a slice, so the first frame of the show has none to send)
    const r = L.k && L.k.G && L.k.G.renderer;
    if (r && r.initTexture) for (const t of [this.gu.tLitter.value, this.gu.tGreen.value, this.su.tStone.value, this.su.tMoss.value, this.cardsTex]) { yield; r.initTexture(t); }
    this.v3 = new THREE.Vector3(); this.v3b = new THREE.Vector3(); this.v3c = new THREE.Vector3(); this.kc = new THREE.Color();
  },

  // ---------------------------------------------------------------- the floor of the ravine: his fallen leaves, green through them
  *buildGround(L, col, css) {
    const NU = LOWMEM ? 56 : 84, NO = LOWMEM ? 34 : 50, U0 = -1.3, U1 = 1.3, O0 = 0.0, O1 = 1.46;
    const pos = [], uo = [], mo = [], idx = [], v = new THREE.Vector3(), E = [];
    for (let j = 0; j <= NO; j++) for (let i = 0; i <= NU; i++) {
      if (i === 0 && j % 6 === 5) yield;
      const u = lerp(U0, U1, i / NU), o = lerp(O0, O1, j / NO), m = mound(u, o) * sm(o, 0.02, 0.16), e = groundEdge(u, o);
      this.w(u, 0.004 + m, o, v); pos.push(v.x, v.y, v.z); uo.push(u, o, e); mo.push(m); E.push(e);
    }
    for (let j = 0; j < NO; j++) for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, q = [a, a + 1, a + NU + 1, a + NU + 2];
      if (Math.max(...q.map(k => E[k])) < -0.12) continue;
      idx.push(q[0], q[2], q[1], q[1], q[2], q[3]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aUO', new THREE.Float32BufferAttribute(uo, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(mo, 1)); g.setIndex(idx);
    g.computeVertexNormals();
    const HF = LOWMEM ? 0.5 : 1, half = o => (HF === 1 ? o : Object.assign(o, { size: o.size * HF, n: Math.round(o.n * HF * HF), len: o.len.map(x => x * HF), width: o.width.map(x => x * HF) }));
    // his fallen leaves: short broad touches every way, umber, russet, ochre and a dull olive, darker between
    const litter = yield* softenG(yield* strokesG(half({ size: 512, seed: 220730, n: 1500, len: [20, 40], width: [11, 22], bend: 0.6, lift: 0.07, base: css('#3a2e22', 0.1),
      colors: [['#5a4430', 3], ['#64492f', 2], ['#7a5a36', 1.2], ['#4a3c2a', 3], ['#58523a', 1.8], ['#3e3224', 2], ['#86562c', 0.6], ['#9a7a4a', 0.5]].map(([c, w]) => [css(c, 0.12), w]),
      angle: (x, y, r) => r() * TAU })), 1);
    // and the green that comes through it: small leaves of low plants, olive to a fresher green
    const green = yield* softenG(yield* strokesG({ size: 256, seed: 220731, n: 900, len: [8, 18], width: [6, 11], bend: 0.5, lift: 0.2, base: css('#3c4026', 0.1),
      colors: [['#4e5a2c', 3], ['#5f6a34', 2], ['#3f4a26', 2], ['#73773a', 1.2], ['#566234', 1]].map(([c, w]) => [css(c, 0.12), w]),
      angle: (x, y, r) => r() * TAU }), 1);
    const u = this.gu = Object.assign({}, this.U, { tLitter: { value: litter }, tGreen: { value: green } });
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aUO; attribute float aM; varying vec3 vUO; varying vec3 vWp; varying vec3 vWN; uniform float uGrow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUO = aUO; transformed.y -= aM * (1.0 - uGrow);')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGrow; uniform sampler2D tLitter, tGreen; varying vec3 vUO; varying vec3 vWp; varying vec3 vWN;
${COMMON}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 p = vUO.xy; vec4 lt = texture2D(tLitter, p / 0.7); vec3 gr = texture2D(tGreen, p / 0.36 + 0.3).rgb;
    float gm = smoothstep(0.52, 0.7, vno(p * 3.2 + 1.7) + 0.25 * vno(p * 9.0)) * (0.5 + 0.5 * smoothstep(0.1, 0.5, p.y));
    vec3 alb = mix(lt.rgb, gr, gm * 0.75);
    // (damp and dark against the stones' feet and the wall)
    alb *= 0.72 + 0.28 * smoothstep(0.0, 0.25, p.y);
    float s = sunAt(vWp, -1.0) * (0.55 + 0.45 * max(vWN.y, 0.0));
    vec3 c = alb * (cShade * 0.72 + cSun * s * 2.3);
    // its edge: lobed, broken stroke by stroke; it comes out from the wall
    float e = vUO.z + (lt.a - 0.6) * 0.3 - 0.03;
    alb = mix(alb, alb * vec3(1.25, 1.12, 0.95), 1.0 - smoothstep(0.0, 0.12, vUO.z));      // (the stray leaves at its edge are the dry ones)
    float rv = uGrow * 1.75 - 0.2 - p.y + (lt.a - 0.6) * 0.25;
    float a = smoothstep(0.0, 0.035, e) * smoothstep(0.0, 0.1, rv) * mix(0.75, 1.0, smoothstep(0.0, 0.1, vUO.z));
    if (a < 0.01) discard;
    diffuseColor = vec4(c * uExpose, a); }`);
    };
    m.customProgramCacheKey = () => 'pearson-ground';
    const mesh = this.ground = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5;
    L.add(mesh);
  },

  // ---------------------------------------------------------------- the stones
  *buildStones(L, col, css) {
    const parts = [], v = new THREE.Vector3();
    for (let i = 0; i < STONES.length; i++) {
      const s = STONES[i], F = FORMS[i], det = i === 0 ? (LOWMEM ? 22 : 28) : i === 1 ? (LOWMEM ? 16 : 24) : 10;
      const k = F.s || 1, g = yield* stoneGeo((x, y, z) => F.f(x / k, y / k, z / k) * k, [F.c[0] * k, F.c[1] * k, F.c[2] * k], det);
      const n = g.attributes.position.count, loc = new Float32Array(n * 3), id = new Float32Array(n), pos = g.attributes.position, nor = g.attributes.normal;
      for (let k = 0; k < n; k++) {
        const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k); loc[k * 3] = x + i * 3.1; loc[k * 3 + 1] = y; loc[k * 3 + 2] = z;
        this.w(s.u + x, y, s.o + z, v); pos.setXYZ(k, v.x, v.y, v.z);
        const nx = nor.getX(k), nz = nor.getZ(k); nor.setXYZ(k, this.T3.x * nx + this.N3.x * nz, nor.getY(k), this.T3.z * nx + this.N3.z * nz);
        id[k] = i;
      }
      g.setAttribute('aLoc', new THREE.BufferAttribute(loc, 3)); g.setAttribute('aId', new THREE.BufferAttribute(id, 1));
      parts.push(g);
      // the tops, for the moss tufts (points that face up, on the stone's own surface)
      if (!this.tops) this.tops = [];
      for (let k = 0; k < n; k += 3) if (nor.getY(k) > 0.62 && pos.getY(k) - L.y > s.H * 0.45) this.tops.push({ i, x: pos.getX(k), y: pos.getY(k) - L.y, z: pos.getZ(k), ny: nor.getY(k), nu: nor.getX(k) * this.T3.x + nor.getZ(k) * this.T3.z });
      yield;
    }
    // one geometry, indexed
    let nv = 0, ni = 0; for (const g of parts) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Float32Array(nv), ix = new Uint32Array(ni);
    let ov = 0, oi = 0;
    for (const g of parts) { const n = g.attributes.position.count; P.set(g.attributes.position.array, ov * 3); N.set(g.attributes.normal.array, ov * 3); C.set(g.attributes.aLoc.array, ov * 3); I.set(g.attributes.aId.array, ov); const a = g.index.array; for (let k = 0; k < a.length; k++) ix[oi + k] = a[k] + ov; ov += n; oi += a.length; g.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('aLoc', new THREE.BufferAttribute(C, 3)); geo.setAttribute('aId', new THREE.BufferAttribute(I, 1)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
    yield;
    // his stone: greys warm and cool, a little ochre and cream, laid in small touches every way (finished close, as his is)
    const stone = yield* softenG(yield* strokesG({ size: LOWMEM ? 256 : 512, seed: 220733, n: LOWMEM ? 700 : 2600, len: LOWMEM ? [5, 11] : [10, 22], width: LOWMEM ? [3, 6] : [5, 11], bend: 0.4, lift: 0.14, base: css('#b4ac9a', 0.05),
      colors: [['#bcb4a2', 3], ['#c8c0ae', 2], ['#a8a294', 2.4], ['#b8ac90', 1.4], ['#cdc3aa', 1.2], ['#9e998c', 1.4], ['#c2bcb0', 1], ['#c4b08a', 0.6]].map(([c, w]) => [css(c, 0.08), w]),
      angle: (x, y, r) => r() * TAU }), 1);
    // moss: short fine touches, olive to yellow-green, dark between
    const moss = yield* softenG(yield* strokesG({ size: 256, seed: 220734, n: 1400, len: [4, 8], width: [3, 6], bend: 0.5, lift: 0.25, base: css('#3d3f22', 0.1),
      colors: [['#56592a', 3], ['#6b6c30', 2], ['#454a24', 2.4], ['#7f7a36', 1.2], ['#5e6a32', 1.2]].map(([c, w]) => [css(c, 0.1), w]),
      angle: (x, y, r) => r() * TAU }), 1);
    const u = this.su = Object.assign({}, this.U, { tStone: { value: stone }, tMoss: { value: moss }, cRust: { value: col('#6e4426', 0.1).clone() }, cMossSun: { value: new THREE.Color('#b4b04a') }, uTN: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) } });
    const HS = STONES.map(s => s.H + 0.06);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aLoc; attribute float aId; uniform float uRise[5]; varying vec3 vLoc; varying vec3 vWp; varying vec3 vWN; varying float vId;
const float HS[5] = float[5](${HS.map(x => x.toFixed(3)).join(', ')});`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  int si = int(aId + 0.5); vLoc = aLoc; vId = aId; transformed.y -= (1.0 - uRise[si]) * HS[si];')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tStone, tMoss; uniform vec3 cRust, cMossSun; uniform float uFloor; uniform vec4 uTN; varying vec3 vLoc; varying vec3 vWp; varying vec3 vWN; varying float vId;
${COMMON}
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  { if (vWp.y < uFloor - 0.002) discard;
    vec3 fn = normalize(cross(dFdx(vWp), dFdy(vWp))); if (dot(fn, vWN) < 0.0) fn = -fn;
    vec3 n = normalize(normalize(vWN) + 0.45 * fn), q = vLoc, an = abs(vec3(dot(n.xz, uTN.xy), n.y, dot(n.xz, uTN.zw))); an = pow(an, vec3(3.0)); an /= (an.x + an.y + an.z);
    vec3 ql = vec3(q.x - vId * 3.1, q.y, q.z);      // (its own coordinates: aLoc is moved along for each stone, for its paint)
    // his stone, laid on from three sides
    vec3 st = texture2D(tStone, q.zy / 0.26).rgb * an.x + texture2D(tStone, q.xz / 0.26 + 0.37).rgb * an.y + texture2D(tStone, q.xy / 0.26 + 0.71).rgb * an.z;
    float n1 = vn3(q * 34.0), n2 = vn3(q * 9.0 + 4.0), n3 = vn3(q * 90.0), n4 = vn3(q * 3.5 + 2.0);
    // weathering: warmer and cooler greys over it in broad patches
    st = mix(vec3(dot(st, vec3(0.33))) * vec3(1.03, 1.0, 0.94), st, 0.55); st *= 0.88 + 0.2 * n2;
    st = mix(st, st * vec3(0.9, 0.95, 1.03), 0.7 * smoothstep(0.4, 0.7, n4));
    // lichen: soft pale rosettes and a few dark specks, quiet
    float li = smoothstep(0.6, 0.72, vn3(q * 20.0 + 5.0) * 0.75 + n3 * 0.25);
    st = mix(st, vec3(0.72, 0.73, 0.64), 0.26 * li);
    st = mix(st, vec3(0.3, 0.29, 0.25), 0.28 * smoothstep(0.8, 0.86, vn3(q * 60.0 + 9.0)));
    // the joints (the grooves in its form) and a few fine cracks: dark and thin, with rust run down from them
    float j = 1.0;
    if (vId < 0.5) {
      vec3 qq = ql / 1.1;      // (the tall stone is its form a size up; its one fissure)
      float tx = qq.x * cos(0.04) + qq.y * sin(0.04), ty = -qq.x * sin(0.04) + qq.y * cos(0.04);
      j = (abs(tx + 0.05 + 0.012 * sin(ty * 17.0)) + 0.004 * smoothstep(0.55, 0.3, ty)) * 1.1 + 0.001;
    } else if (vId < 1.5) j = abs(ql.x * 0.3 + ql.z - 0.04 + 0.01 * sin(ql.x * 20.0));
    float ck = abs(vn3(vec3(ql.x * 6.0, ql.y * 1.4, ql.z * 6.0) + 2.0) - 0.5) * 0.5;
    ck += step(vn3(q * 2.6 + 1.0), 0.5);      // (only here and there)
    // (dark only in short runs that taper to nothing, the rust stain carrying the line between them)
    float run = smoothstep(0.45, 0.75, vn3(vec3(ql.x * 5.0, ql.y * 13.0, ql.z * 5.0) + 13.0)), dc = min(j, ck + 0.002 * n3), w = 0.0045 * run;
    float jl = (1.0 - smoothstep(w * 0.3, w + 0.0006, dc)) * run;
    float stain = (1.0 - smoothstep(0.0, 0.03, min(j, ck) + 0.01 * (n1 - 0.5))) * smoothstep(0.3, 0.7, vn3(vec3(ql.x * 14.0, ql.y * 3.0, ql.z * 14.0) + 3.0)) * (0.45 + 0.55 * smoothstep(0.2, 0.6, run + 0.3));
    st = mix(st, cRust, 0.55 * stain);
    st = mix(st, vec3(0.24, 0.16, 0.1), 0.7 * jl);
    // moss where it faces up: a cap on the crowns, along the tall one's long left slope, on the low one's top
    float up = n.y + 0.3 * (n2 - 0.5) + 0.25 * (n1 - 0.5);
    float mo = smoothstep(0.6, 0.78, up) * smoothstep(0.38, 0.6, vn3(q * 6.0 + 11.0) + 0.15 * (n1 - 0.5)) * (vId < 0.5 ? 0.45 : 1.0);
    if (vId < 0.5) mo = max(mo, smoothstep(0.15, 0.4, -dot(n.xz, uTN.xy) + 0.3 * (n2 - 0.5)) * smoothstep(0.1, 0.35, n.y) * smoothstep(0.3, 0.45, ql.y));      // (the long slope down the left)
    vec3 ms = texture2D(tMoss, (q.xz + q.y * 0.3) / 0.11).rgb;
    float s = sunAt(vWp, vId) * max(dot(n, uSunDir), 0.0);
    vec3 sky = cShade * (0.4 + 0.3 * max(n.y, 0.0) + 0.08 * n2) * (0.82 + 0.18 * dot(n, uSunDir)) * (1.0 - 0.35 * jl);
    // (the tall stone is the palest thing in his picture even in the shade: it holds what light the wood has)
    float crm = 0.0;      // (the crown, and the upper faces turned to the right)
    if (vId < 0.5) { sky *= 1.45; crm = clamp(smoothstep(0.56, 0.76, ql.y) + 0.85 * smoothstep(0.15, 0.6, dot(n.xz, uTN.xy)) * smoothstep(0.3, 0.62, ql.y), 0.0, 1.0); s *= mix(0.5, 1.0, crm); mo *= 1.0 - crm * smoothstep(-0.1, 0.25, dot(n, uSunDir)); }
    // (the tall stone is the pale one, as his is; the low ones are darker, and mossier)
    if (vId > 0.5) { st *= vec3(0.6, 0.6, 0.56); mo = max(mo, 0.6 * smoothstep(0.3, 0.55, up) * smoothstep(0.45, 0.6, vn3(q * 4.0 + 30.0))); s *= 0.62; }      // (and the sun lies less bright on them: the tall one is the light's)
    vec3 c = mix(st, ms, mo) * (sky + cSun * s * 2.3);
    // (in the sun the moss is gold-green, and the stone's light has rose in it)
    c += mo * cMossSun * s * 0.18 + (1.0 - mo) * vec3(0.05, 0.02, 0.0) * s;
    // the sun settles on the crown: its crown and the faces turned right and to the light go warm cream and gold, at
    // once and then held (the brightest thing on the floor, as his crown is in the picture)
    if (vId < 0.5) {
      float gw = uCrown * crm * clamp(dot(n, uSunDir) * 0.8 + 0.4, 0.0, 1.0) * (0.85 + 0.3 * n2) * (1.0 - 0.6 * jl);
      vec3 cream = mix(vec3(1.0, 0.84, 0.58), vec3(0.95, 0.76, 0.32), mo);
      c = mix(c, cream * 1.45, 0.75 * gw) + cream * 0.35 * gw;
    }
    // (the foot, damp and dark where it goes into the leaves)
    c *= 0.62 + 0.38 * smoothstep(0.0, 0.09, vWp.y - uFloor);
    diffuseColor = vec4(c * uExpose, 1.0); }`);
    };
    m.customProgramCacheKey = () => 'pearson-stones';
    const mesh = this.stones = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.visible = false;
    L.add(mesh);
  },

  // ---------------------------------------------------------------- the painted cards: plants, moss, the shaft, motes, a leaf
  *buildCards(L, col) {
    const R = () => L.rand(), RR = (a, b) => a + (b - a) * R();
    const geo = new THREE.PlaneGeometry(1, 1), at = this.at = {};
    for (const [name, k] of [['aPos', 3], ['aDir', 3], ['aSize', 2], ['aKind', 4], ['aCol', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(NC * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, at[name]); }
    const cu = Object.assign({}, this.U, { tAtlas: { value: this.cardsTex = yield* markAtlas(R) } });
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aPos; attribute vec3 aDir; attribute vec2 aSize; attribute vec4 aKind; attribute vec3 aCol; varying vec4 vK; varying vec3 vCol; varying vec2 vQ; varying float vSun;
${COMMON}`)
        .replace('#include <project_vertex>', `vec4 mvPosition = viewMatrix * vec4(aPos, 1.0);
  vQ = position.xy + 0.5; vK = aKind; vCol = aCol;
  { vec3 dv = (viewMatrix * vec4(aDir, 0.0)).xyz; float al = length(dv.xy), sinT = clamp(al / max(length(dv), 1.0e-4), 0.0, 1.0);
    vec2 ax = al > 1.0e-4 ? dv.xy / al : vec2(0.0, 1.0);
    float len = mix(min(aSize.x, aSize.y), aSize.x, sinT);
    mvPosition.xy += ax * position.y * len + vec2(ax.y, -ax.x) * position.x * aSize.y; }
  gl_Position = projectionMatrix * mvPosition;
  vSun = aKind.w > 0.5 ? 0.0 : sunAt(aPos + aDir * position.y * aSize.x, -1.0);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D tAtlas; uniform vec3 cSun, cShade; uniform float uExpose; varying vec4 vK; varying vec3 vCol; varying vec2 vQ; varying float vSun;`)
        .replace('#include <map_fragment>', `{
  float cx = mod(vK.x, 8.0), cyy = floor(vK.x / 8.0 + 0.01); vec2 q = clamp(vQ, 0.03, 0.97);
  vec4 tx = texture2D(tAtlas, vec2((cx + q.x) * 0.125, (cyy + 1.0 - q.y) * 0.5));
  float a = smoothstep(vK.y, vK.y + 0.35, tx.a) * vK.z;
  if (a < 0.008) discard;
  vec3 c = vCol * (0.45 + 1.1 * tx.r);
  // (aKind.w: 0 a thing in the wood, lit by the sun where it is; 1 light itself, added; 2 a mote, which shows only in the sun)
  if (vK.w > 0.5) diffuseColor = vec4(c * a * uExpose, 0.0);
  else { c *= cShade * 0.88 + cSun * vSun * 1.7; diffuseColor = vec4(c * a * uExpose, a); }
}`);
    };
    m.customProgramCacheKey = () => 'pearson-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, NC); mesh.count = 0; mesh.renderOrder = 6; mesh.frustumCulled = false; mesh.visible = false; this.n = 0;
    L.add(mesh);

    // A card rooted at (u, o), its foot gh above the floor, standing along (dx, dy, dz), so long and so wide.
    // tg: when it comes up (s); sway: how much the wind moves it; lift: how far it turns up into the sun.
    const list = this.list = [];
    const add = (u, gh, o, dx, dy, dz, len, wid, slot, c, { al = 1, sway = 0.5, tg = 1.0, lift = 0, cut = 0.25 } = {}) => {
      const l = Math.hypot(dx, dy, dz) || 1; list.push({ u, gh, o, dx: dx / l, dy: dy / l, dz: dz / l, len, wid, slot, c, al, sway, tg, lift, cut, ph: R() * TAU, vary: RR(0.9, 1.1) });
    };
    const when = (u, o) => 0.75 + o * 0.6 + RR(0, 0.25);      // (things come up as the leaves reach them, from the wall out)
    const gH = (u, o) => mound(u, o) * sm(o, 0.02, 0.16);
    // ---- the young tree: one slender stem from the leaves at the tall stone's left, leaning and bending across its face,
    // and a loose spray of its leaves, of every size and every way, mostly on its upper half and on two short twigs (in
    // his picture the sprig is the brightest green there is)
    const saps = [col('#a6ab62', 0.1), col('#929c50', 0.1), col('#7a8642', 0.1), col('#65733a', 0.1), col('#b2b072', 0.1)], bark = col('#5a4c3a', 0.1);
    { const base = [-0.36, 0.6], g0 = gH(base[0], base[1]), pts = []; let u = base[0], o = base[1], h = 0;
      for (let k = 0; k < 6; k++) { const du = 0.022 + 0.014 * k, dh = 0.082 - 0.007 * k, dO = -0.01; pts.push([u, h, o, du, dh, dO]); u += du; h += dh; o += dO; }
      for (const [pu, ph, po, du, dh, dO] of pts) add(pu, g0 + ph, po, du, dh, dO, Math.hypot(du, dh, dO) * 1.15, 0.026 - ph * 0.02, STEM, bark, { sway: 0.4, tg: 1.0 + ph * 1.5, cut: 0.3 });
      const along = t => { const f = t * pts.length, i = Math.min(pts.length - 1, Math.floor(f)), [pu, ph, po, du, dh, dO] = pts[i], r = f - i; return [pu + du * r, ph + dh * r, po + dO * r]; };
      const leafAt = (lu, lh, lo, sz) => { const a = R() * TAU, out = RR(0.3, 1);
        add(lu, g0 + lh, lo, Math.cos(a) * out, RR(-0.55, 0.45), Math.sin(a) * out * 0.7, sz * 1.3, sz, R() < 0.8 ? LEAF : SPRIG, saps[Math.floor(R() * saps.length)].clone().multiplyScalar(RR(0.85, 1.1)), { sway: 1.0, tg: 1.4 + lh * 1.5, lift: 0.1, cut: 0.3 }); };
      const size = () => 0.016 * Math.pow(3, R());      // (0.016 to 0.048 m: some leaves three times the size of others)
      for (let j = 0; j < 26; j++) { const t = 0.35 + 0.65 * Math.sqrt(R()), [lu, lh, lo] = along(t); leafAt(lu + RR(-0.015, 0.015), lh, lo + RR(-0.015, 0.015), size()); }
      for (const [t, hd, len] of [[0.55, 2.7, 0.11], [0.75, 0.2, 0.13]]) {
        const [su, sh, so] = along(t), tu = Math.cos(hd), to = Math.sin(hd) * 0.5, rise = 0.25;
        add(su, g0 + sh, so, tu, rise, to, len, 0.014, STEM, bark, { sway: 0.8, tg: 1.3 + sh * 1.5, cut: 0.35 });
        for (let j = 0; j < 7; j++) { const f = 0.25 + 0.75 * R(); leafAt(su + tu * len * f, sh + rise * len * f, so + to * len * f, size()); }
      }
    }
    // ---- the white flowers: umbels on thin stalks, broad toothed leaves at their feet, mostly round the low stone
    const white = col('#d8d2bc', 0.06), stemC = col('#6a7444', 0.1), lfC = col('#3f4a28', 0.1), lfC2 = col('#55602e', 0.1);
    const UMB = [[0.05, 1.1, 0.2], [0.18, 1.14, 0.15], [0.36, 1.15, 0.22], [0.52, 1.08, 0.17], [0.66, 0.92, 0.24], [0.72, 0.74, 0.16], [-0.05, 0.95, 0.13], [0.86, 0.98, 0.2], [-0.6, 0.86, 0.17], [-0.42, 1.0, 0.12], [0.45, 1.24, 0.1], [0.12, 0.62, 0.14]];
    this.umbels = [];
    for (const [u, o, h] of UMB) {
      const g0 = gH(u, o), tg = when(u, o) + 0.3, lean = RR(-0.25, 0.25);
      const heads = 1 + (R() < 0.6 ? 1 : 0) + (R() < 0.3 ? 1 : 0);
      for (let k = 0; k < heads; k++) {
        // (each head on its own stalk from the same foot, the second ones shorter and leaning away)
        const hh = h * (k ? RR(0.65, 0.9) : 1), ln = lean + (k ? RR(-0.35, 0.35) : 0), lz = k ? RR(-0.25, 0.25) : RR(-0.1, 0.1);
        add(u, g0, o, ln, 1, lz, hh, 0.02, STEM, stemC, { sway: 0.7, tg });
        const l = Math.hypot(ln, 1, lz);
        add(u + ln / l * hh * 0.97, g0 + hh / l * 0.97, o + lz / l * hh * 0.97, ln * 0.3, 1, lz * 0.3, RR(0.045, 0.055), RR(0.07, 0.085), UMBEL, white.clone().multiplyScalar(RR(0.85, 1.0)), { sway: 0.9, tg: tg + 0.3, lift: 1, cut: 0.3 });
      }
      for (let k = 0; k < 3; k++) { const a = R() * TAU; add(u + Math.cos(a) * 0.03, g0 + 0.022, o + Math.sin(a) * 0.03, Math.cos(a), RR(0.4, 1.0), Math.sin(a), RR(0.045, 0.06), RR(0.032, 0.042), LEAF, R() < 0.5 ? lfC : lfC2, { sway: 0.3, tg }); }
    }
    // ---- ferns at the left and at the right
    const fernC = [col('#435028', 0.1), col('#525e2e', 0.1), col('#384224', 0.1)];
    for (const [u, o, n] of [[-0.8, 0.48, 3], [0.8, 0.58, 3], [0.42, 0.36, 2]]) {
      for (let k = 0; k < n; k++) { const a = -0.6 + 1.2 * k / Math.max(1, n - 1) + RR(-0.2, 0.2), dx = Math.sin(a) * (u < 0 ? -1 : 1), len = RR(0.14, 0.21);
        add(u, gH(u, o), o + RR(-0.03, 0.06), dx * 0.9, 0.75, RR(0.1, 0.5), len, len * 0.38, FERN, fernC[k % 3], { sway: 0.6, tg: when(u, o) }); }
    }
    // ---- the undergrowth gone russet, at the right (his warm note against the greens): a few woody stems you can see,
    // each with its leaves overlapping along it, a dark mass of them inside and the lit ones at the tips
    const rus = [col('#6e3e26', 0.2), col('#7a4430', 0.2), col('#8a5236', 0.2), col('#955e3e', 0.2)], rusD = [col('#4a3022', 0.2), col('#563224', 0.2)];
    for (let k = 0; k < 4; k++) {
      const u = 0.84 + 0.07 * k + RR(-0.02, 0.02), o = 0.28 + 0.09 * ((k * 3) % 4) + RR(-0.03, 0.03), hh = RR(0.22, 0.34), lean = RR(-0.3, 0.3), lz = RR(-0.2, 0.2), g0 = gH(u, o), tg = when(u, o) + 0.2;
      const l = Math.hypot(lean, 1, lz), su = lean / l, sv = 1 / l, sz = lz / l;
      add(u, g0, o, lean, 1, lz, hh, 0.03, STEM, bark, { sway: 0.5, tg });
      // (the dark of it: soft dabs about the middle of the stem, behind the leaves)
      for (let j = 0; j < 2; j++) { const t = RR(0.35, 0.65); add(u + su * hh * t + RR(-0.015, 0.015), g0 + sv * hh * t - 0.025, o + sz * hh * t + RR(-0.015, 0.015), RR(-0.3, 0.3), 1, 0, RR(0.05, 0.065), RR(0.045, 0.06), SOFT, rusD[j % 2].clone().multiplyScalar(0.85), { sway: 0.3, tg, al: 0.6 }); }
      for (let j = 0; j < 14; j++) {
        const t = 0.25 + 0.75 * j / 13 + RR(-0.04, 0.04), a = R() * TAU, out = RR(0.5, 1), tip = t > 0.75;
        add(u + su * hh * t, g0 + sv * hh * t, o + sz * hh * t, Math.cos(a) * out, RR(-0.4, 0.7), Math.sin(a) * out, RR(0.035, 0.05), RR(0.026, 0.036), LEAF,
          tip ? rus[2 + Math.floor(R() * 2)] : t < 0.5 ? rusD[Math.floor(R() * 2)] : rus[Math.floor(R() * 2)], { sway: 0.6, tg: tg + 0.1 });
      }
    }
    // ---- low green round the stones' feet, and scattered: grass, small leaves
    const greens = [col('#4d5a2c', 0.1), col('#5f6c34', 0.1), col('#3c4826', 0.1), col('#6b7238', 0.1)];
    for (let k = 0; k < 64; k++) {
      let u, o, tries = 0; do { u = RR(-1.0, 1.0); o = RR(0.12, 1.25); tries++; } while (tries < 20 && groundEdge(u, o) < 0.12);
      const near = STONES.some(s => Math.hypot((u - s.u) / (s.H + 0.18), (o - s.o) / (s.H * 0.8 + 0.12)) < 1);
      if (!near && R() < 0.4) { k--; continue; }
      const blade = R() < 0.4, h = blade ? RR(0.06, 0.12) : RR(0.03, 0.07);
      add(u, gH(u, o), o, RR(-0.5, 0.5), 1, RR(-0.4, 0.4), blade ? h * 1.3 : RR(0.03, 0.045), blade ? h : RR(0.026, 0.038), blade ? BLADE : R() < 0.5 ? SPRIG : LEAF, greens[k % 4].clone().multiplyScalar(RR(0.8, 1.1)), { sway: 0.4, tg: when(u, o) });
    }
    // ---- moss tufts on the stones' crowns and ledges (they rise with their stone)
    const mossC = [col('#5a5c2c', 0.1), col('#6e6e32', 0.1), col('#4a5028', 0.1)], tops = this.tops || [];
    this.mossFrom = list.length;
    const pickTops = [];
    for (let i = 0; i < 2; i++) { const t = tops.filter(q => q.i === i && (i || q.nu < -0.15)); /* (on the tall stone, only on its long left slope) */ for (let k = 0; k < (i ? 10 : 14) && t.length; k++) pickTops.push(t[Math.floor(R() * t.length)]); }
    for (const q of pickTops) {
      const lu = (q.x - this.O.x) * this.T3.x + (q.z - this.O.z) * this.T3.z, lo = (q.x - this.O.x) * this.N3.x + (q.z - this.O.z) * this.N3.z;
      add(lu, q.y - 0.006, lo, RR(-0.3, 0.3), 1, RR(-0.3, 0.3), RR(0.018, 0.028), RR(0.05, 0.08), MOSS, mossC[Math.floor(R() * 3)].clone().multiplyScalar(0.85), { sway: 0, tg: 1.2, cut: 0.3 });
      list[list.length - 1].stone = q.i;
    }
    this.mossTo = list.length;
    // things come up in order of where they are from the look camera: the far ones first (drawn first)
    list.sort((a, b) => a.o - b.o);
    // ---- the light: the shaft (cards along it), the motes in the air over the floor, and a dry leaf that comes down
    this.beams = [[0, 0, 0.55, 0.26], [0.03, 0.02, 0.3, 0.2]];      // (one broad soft shaft, and a narrower one in it)
    this.motes = [];
    for (let k = 0; k < (LOWMEM ? 50 : 84); k++) this.motes.push({ u: RR(-0.75, 0.75), h: RR(0.06, 0.95), o: RR(0.15, 1.2), s: RR(0.008, 0.016), ph: R() * TAU, sp: RR(0.008, 0.02), sw: RR(0.01, 0.03) });
    this.leafC = col('#8a6236', 0.2).clone(); this.beamC = new THREE.Color(1.0, 0.9, 0.7); this.moteC = new THREE.Color(1.0, 0.92, 0.75);
    for (const q of list) { const c = q.c.clone().multiplyScalar(q.vary); q.cd = c; }
    this.umbels = null;      // (found again by their slot, after the sort)
  },

  // ---------------------------------------------------------------- sound: the leaves, the wind, the thrush
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.6 : 1;
    s.hit(0.1, { d: 1.6, vol: 0.006 * v, lp: 900, hp: 180, attack: 0.5 });                      // the leaves coming out
    s.hit(1.7, { d: 2.4, vol: 0.009 * v, lp: 1500, hp: 300, attack: calm ? 1.0 : 0.6 });       // a breath of wind in the canopy
    // the wood thrush, as the sun reaches the stone: two soft low notes, the fluting phrase, and its trill
    const th = (t0, k = 1) => {
      s.note(t0, 1180, 0.07, { type: 'sine', vol: 0.006 * v * k, attack: 0.01 }); s.note(t0 + 0.14, 1180, 0.07, { type: 'sine', vol: 0.006 * v * k, attack: 0.01 });
      s.note(t0 + 0.4, 2090, 0.16, { type: 'sine', vol: 0.012 * v * k, attack: 0.02, to: 2000 });
      s.note(t0 + 0.58, 2640, 0.13, { type: 'sine', vol: 0.011 * v * k, attack: 0.015, to: 2560 });
      s.note(t0 + 0.73, 1870, 0.2, { type: 'sine', vol: 0.012 * v * k, attack: 0.02, to: 1810 });
      for (let i = 0; i < 7; i++) s.note(t0 + 0.98 + i * 0.034, 4300 + (i % 2) * 600, 0.03, { type: 'sine', vol: 0.0045 * v * k, attack: 0.004 });
    };
    th(T_TOP - 0.4); th(T_TOP + 5.6, 0.8); th(T_TOP + 13.1, 0.7); th(T_TOP + 21.4, 0.7);
    return s.done();
  },

  hideAll() { if (!this.done) return; this.cards.count = 0; this.cards.visible = false; this.ground.visible = false; this.stones.visible = false; },
  start(L, resumed) { this.off = 0; this.shown = false; this.waited = !this.live(); if (!resumed) this.hideAll(); if (!this.waited) this.band.from(L.t); this.k0 = null; },
  back(L) { this.hurry = false; this.k0 = { t: L.t - (this.off || 0) }; },
  end() { this.hurry = false; this.hideAll(); if (this.rustle) this.rustle.set(0); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },
  live() { return this.done === true && this.ready !== false; },

  // a card: centre (u, h, o), lying along (dx, dy, dz) in stage terms
  put(u, h, o, dx, dy, dz, len, wid, slot, cut, al, c, kind) {
    if (al <= 0.004 || this.n >= NC) return;
    const n = this.n++, a = n * 3, T = this.T3, N = this.N3, O = this.O, at = this.at;
    const P = at.aPos.array, D = at.aDir.array, Z = at.aSize.array, K = at.aKind.array, C = at.aCol.array;
    P[a] = O.x + T.x * u + N.x * o; P[a + 1] = O.y + h; P[a + 2] = O.z + T.z * u + N.z * o;
    D[a] = T.x * dx + N.x * dz; D[a + 1] = dy; D[a + 2] = T.z * dx + N.z * dz;
    Z[n * 2] = len; Z[n * 2 + 1] = wid; K[n * 4] = slot; K[n * 4 + 1] = cut; K[n * 4 + 2] = al; K[n * 4 + 3] = kind; C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b;
  },
  // the sun on the CPU (no leaves): how far P (world) is inside the shaft, 0..1
  sunHere(P) {
    const U = this.U, A = U.uBeamA.value, d = this.v3c.copy(P).sub(A), q1 = d.dot(U.uE1.value), q2 = d.dot(U.uE2.value);
    return U.uSunK.value * (1 - sm(Math.hypot(q1, q2) / U.uBeamR.value, 0.5, 1.05));
  },
  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const away = this.away; this.away = false;                    // (the sunfleck is out in the building: src/escape/sunfleck.js)
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    const Rr = ret ? L.ret : 0, U = this.U, sway = calm ? 0.5 : 1;
    if (ret && !this.k0) this.k0 = { t: Lt };
    const t = ret ? this.k0.t + L.r : Lt, tt = ret ? this.k0.t : t;
    // the leaves come out from the wall; the stones come up through them, the tall one last; going back, the other way
    const grow = U.uGrow.value = ret ? 1 - sm(Rr, 0.42, 1) : sm(t, 0.0, 1.5);
    const rises = U.uRise.value;
    for (let i = 0; i < 5; i++) rises[i] = ret ? 1 - sm(Rr, 0.25 + 0.04 * i, 0.8) : ease.out(ramp(t, this.riseAt[i], this.riseAt[i] + (i ? 0.7 : 1.1)));
    // the sun: it comes through after the wind, and finds the stone; going back, it goes in first
    const sunOn = away ? 0 : sm(tt, T_SUN, T_SUN + (calm ? 1.6 : 1.0)) * (ret ? 1 - sm(Rr, 0, 0.45) : 1);
    U.uSunK.value = sunOn;
    // the crown's beat: the light lands, and within half a second the crown is warm, and stays
    U.uCrown.value = away ? 0 : ret ? crownAt(this.k0.t, calm) * (1 - sm(Rr, 0, 0.4)) : crownAt(t, calm);
    U.uFleck.value = (away ? 0.7 : 0.75 * sm(t, 1.6, 2.4) * (1 - 0.6 * sunOn)) * (ret ? 1 - sm(Rr, 0, 0.4) : 1) * (calm ? 0.7 : 1);
    beamFoot(tt, this.foot);
    const A = this.w(this.foot[0], 0, this.foot[1], U.uBeamA.value);
    U.uT.value = t * (calm ? 0.5 : 1);
    this.ground.visible = true; this.stones.visible = true; this.cards.visible = true;
    const wnd = wind(t) * sway;

    // ---- the cards
    this.n = 0; const kc = this.kc, P = this.v3;
    for (const q of this.list) {
      const st = q.stone;
      const g = st != null ? rises[st] : ret ? 1 - sm(Rr, 0.2, 0.7) : sm(t, q.tg, q.tg + 0.55);
      if (g <= 0.01) continue;
      const lift = st != null ? -(1 - rises[st]) * (STONES[st].H + 0.06) : 0;
      // the wind: a sway about the foot, more at the top; flowers in the sun turn up into it a little
      const ph = q.ph, s1 = Math.sin(t * 1.7 * q.vary + ph), s2 = Math.sin(t * 3.1 + ph * 1.7);
      const sx = q.sway * wnd * (0.12 * s1 + 0.05 * s2), sz = q.sway * wnd * 0.06 * Math.sin(t * 1.3 + ph * 0.7);
      let dx = q.dx + sx, dy = q.dy, dz = q.dz + sz;
      if (q.lift) { this.w(q.u, q.gh, q.o, P); const k = this.sunHere(P) * q.lift; dx += SUN[0] * k * 0.5; dy += 0.2 * k; dz += SUN[2] * k * 0.5; }
      const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const len = q.len * (0.3 + 0.7 * g), wid = q.wid * (0.4 + 0.6 * g);
      // (rooted at its foot: the card's middle is half its length along its way)
      this.put(q.u + dx * len * 0.5, q.gh + lift + dy * len * 0.5, q.o + dz * len * 0.5, dx, dy, dz, len, wid, q.slot, q.cut + 0.5 * (1 - g), q.al * sm(g, 0, 0.4), q.cd, 0);
    }
    // ---- the falling leaf: from high in the light, turning, down onto the leaves in front
    if (!ret && sunOn > 0.5) {
      const lt = (t - T_LEAF) % LEAF_EVERY, f = lt / 3.6;
      if (lt >= 0 && f < 1) {
        const y = 0.92 * (1 - f) + 0.012, sp = t * 2.3 * (calm ? 0.5 : 1);
        const u = lerp(0.3, 0.18, f) + 0.09 * Math.sin(sp) * (1 - f * 0.6), o = lerp(0.8, 1.05, f) + 0.05 * Math.cos(sp * 0.8);
        const land = sm(f, 0.92, 1);
        this.put(u, y * 0.8, o, Math.cos(sp) * (1 - land), 0.4 + 0.5 * Math.sin(sp * 1.3) * (1 - land), Math.sin(sp) * (1 - land) + land, 0.07, 0.055, LEAF, 0.2, 1 - sm(f, 0.97, 1), this.leafC, 0);
      }
    }
    // ---- the shaft: from where it first meets a stone or the floor, up into the dark, fading out above
    if (sunOn > 0.01) {
      const S = this.sunW, foot = this.v3b.copy(A), top = this.v3c.copy(foot).addScaledVector(S, Math.max(0.2, (this.O.y + 0.98 - foot.y) / S.y));
      const len = foot.distanceTo(top), E1 = U.uE1.value, E2 = U.uE2.value, R = U.uBeamR.value;
      const lu = ((foot.x + top.x) / 2 - this.O.x) * this.T3.x + ((foot.z + top.z) / 2 - this.O.z) * this.T3.z, lo = ((foot.x + top.x) / 2 - this.O.x) * this.N3.x + ((foot.z + top.z) / 2 - this.O.z) * this.N3.z, lh = (foot.y + top.y) / 2 - this.O.y;
      const sl = SUN, breathe = 0.85 + 0.15 * Math.sin(t * 0.7 * sway);
      for (const [a1, a2, w, al] of this.beams) {
        const ou = (E1.x * a1 + E2.x * a2) * this.T3.x + (E1.z * a1 + E2.z * a2) * this.T3.z, oo = (E1.x * a1 + E2.x * a2) * this.N3.x + (E1.z * a1 + E2.z * a2) * this.N3.z, oh = E1.y * a1 + E2.y * a2;
        this.put(lu + ou, lh + oh, lo + oo, sl[0], sl[1], sl[2], len, R * 2 * w, BEAM, 0.0, al * sunOn * breathe * (calm ? 0.8 : 1), this.beamC, 1);
      }
    }
    // ---- the motes: they hang and turn in the air over the floor, and show only where the sun is
    if (sunOn > 0.01 || U.uFleck.value > 0.05) {
      const ms = calm ? 0.5 : 1;
      for (const m of this.motes) {
        const y = m.h + ((t * m.sp * ms) % 0.9), h = y > 0.95 ? y - 0.9 : y;
        const u = m.u + m.sw * Math.sin(t * 0.6 * ms + m.ph), o = m.o + m.sw * Math.cos(t * 0.5 * ms + m.ph * 1.3);
        this.w(u, h, o, P); const k = this.sunHere(P);
        if (k < 0.04) continue;
        const tw = calm ? 0.85 : 0.6 + 0.4 * Math.sin(t * 2.3 + m.ph * 3);
        this.put(u, h, o, 0, 1, 0, m.s, m.s, MOTE, 0, k * tw * (1 - sm(h, 0.75, 0.95)), this.moteC, 2);
      }
    }
    const at = this.at; this.cards.count = this.n; this.cards.visible = this.n > 0;
    // (only the cards in use are sent: an update range on each attribute, up to n)
    for (const key in at) { const A = at[key]; A.clearUpdateRanges(); if (this.n) A.addUpdateRange(0, this.n * A.itemSize); A.needsUpdate = true; }

    // ---- sound
    const v = L.voice(); v.place();
    if (!L.quiet) {
      if (!this.rustle) this.rustle = v.loop({ lp: 1700, hp: 380 });
      this.rustle.set(ret ? 0.004 * (1 - Rr) : (0.002 + 0.007 * wind(t)) * grow * (calm ? 0.7 : 1));
    }
    if (!ret && L.phase !== 'after') {
      if (!away) this.band.play(Lt);
      if (!L.quiet && !this.told && !away && t > T_TOP + 0.6) { this.told = true; L.k.say('The sun is on the stone.', 3); }
    }
  },
});
