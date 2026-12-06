// Claude Monet, The Customs House at Varengeville (1897), Gallery 283. The word: haze.
//
// He painted this customs house on the Normandy coast four times in 1882 and four more times in 1897, each time from
// the slope above it, looking down on a small building that (the museum says) seems to grow out of the cliff. This is
// one of the second four, and the museum's note is about how it is made: he put more white into his paint, for the
// atmosphere, and in the water he scraped and wiped back the soft pale grey so that a bright green shows through it,
// with more touches of that green laid on top. A low house of rose and orange stone under a lilac roof, one broad
// chimney; a ragged fence of sticks and brambles along the cliff's edge; a worn pink path; and behind and below it
// all the sea, pearl grey, going up into a white horizon. Nothing in it moves but the air. So the word is the thing
// the picture is made of, haze, and the show is the haze lifting off it.
//
// Look at it and his white comes out first: a veil of long level touches of his pearl slides down the wall from under
// the frame and spreads out over the floor, and under it the cliff top comes up out of the floor (his grass and path
// in short touches, the fence, the brambles, the dark bushes on the left edge) and the house grows out of the cliff,
// course by course, the chimney last, all of it pale in the haze; on the wall behind it the sea rises to a horizon,
// grey. Then a breath of air: the veil's left edge lifts and settles. Then the wind off the sea takes it. From the
// left the veil peels up and drifts away over the water, part by part, thinning to nothing well under the picture,
// and where it has gone the cliff top has its colour back: the house comes out rose in the light (one low warm note
// as it does), and on the water, as the haze goes off it, the pale grey breaks and the bright green under it shows in
// level streaks, as he scraped it, with his few green touches over them; white crests come in under the cliff, the
// surf works at the foot of the wall, and the sea's sound comes up. While you keep looking, that is all: the brambles
// stir, the crests come in. When you stop, the haze settles back over everything and goes back up under the frame.
//
// How it is made: three draw calls. The cliff top and the sea are one mesh with one shader: the cliff top a low swell
// of his ground over the floor (1 to 4 cm, flat where the house stands), its edge the ragged ends of its strokes, with
// a skirt of his grass round the foot of the house (the gallery's pool of light would otherwise land on the house's
// lowest row); the sea a sheet standing 3 cm off the wall, in front of the skirting, from the floor to 1.0 m. The
// house is a second: painted faces, his touches over the stone and the roof in the shader, growing out of the ground.
// Everything else is one instanced set of soft marks that face you and lie along their own way: the fence's sticks
// and rail, the brambles (a tangle, not a ball), the bushes, the tufts that break the ground's edge, the house's edges
// and chimney, and the veil itself. All of it is held near the picture's own greys (his touches are bright; at a
// distance they come to grey, and so does this), and its values are kept at the picture's (EXPOSE).
//
// Where it reaches: the cliff top lies from 1.1 m left of the picture's middle to 1.0 m right and about 1.1 m out; the
// sea from 1.3 m left to 1.3 m right, under 1.0 m; the veil never higher than 1.1 m, under the frame's rail at 1.21 m.
// Nothing is solid: the toy drives through the haze and over the cliff. Nothing else in Gallery 283 is alive.
//
// The sounds are the air's and the sea's: the haze coming out, a breath at its edge, the long wind that takes it, one
// low warm tone and its fifth as the light reaches the house, and the sea, louder once it is clear. No tune. With
// "Reduce motion and flashing" on (read as the show runs), the crests and the sea's shimmer go at half speed, the
// brambles' and the veil's sway is halved, and the sounds are quieter and slower to come in; nothing here flashes at
// any setting. The line on screen ("The haze is lifting.") says what the show does.
//
// Nothing gets out of this one. The only thing in the picture that could be loose is the haze itself, and Monet's
// steam from the Normandy Train already goes about the building as a slow pale cloud: a second would only repeat it.
// The house and its fence belong to their cliff, and there is no creature in it.
//
// What it does not do: nobody comes out, no lamp is lit and no smoke rises, and no boat is added to the sea, because
// the picture has no one in it, no fire and no boat: the customs men who once kept watch from this house are not in
// it, and the show does not make them up.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { strokes } from './brush.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const GL = n => n.toFixed(5);
const h2 = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ax = fx * fx * (3 - 2 * fx), ay = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ax), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ax), ay); };
const fbm = (x, y) => 0.5 * vn(x, y) + 0.3 * vn(x * 2.3 + 5.1, y * 2.1 + 1.7) + 0.2 * vn(x * 5.3 + 2.2, y * 4.7 + 8.3);

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// The cliff top: a low swell of his ground in front of the wall, flat where the house stands.
const KU = -0.05, KA = 1.0, KB = 1.08, HT = 0.026;
const reach = (u, o) => Math.cbrt(Math.pow(Math.abs(u - KU) / KA, 3) + Math.pow(Math.max(o, 0) / KB, 3));
const lift = (u, o) => 0.012 + HT * (1 - sm(reach(u, o), 0.8, 1.0));
// The house, in its own frame: x along the ridge from the gable end (which faces the left and the room), z out of the
// long front wall (which faces the right and the room), y up. G is the middle of the gable's foot.
const G = [-0.5, 0.62], DX = [0.842, -0.54], DZ = [0.54, 0.842];
const LEN = 0.62, DEP = 0.4, EH = 0.2, RH = 0.38, OV = 0.036, BASE = 0.012 + HT;
const hu = (x, z) => G[0] + x * DX[0] + z * DZ[0], ho = (x, z) => G[1] + x * DX[1] + z * DZ[1];
// the path, worn pink, from the doors down towards you and to the right; the fence along the cliff's edge
const PATH = [[-0.26, 0.72], [-0.04, 0.74], [0.14, 0.84], [0.26, 0.98], [0.32, 1.14]];
const FENCE = [[0.1, 0.22], [0.26, 0.17], [0.44, 0.19], [0.58, 0.29], [0.67, 0.48], [0.75, 0.74], [0.81, 1.0]];
// ---------------------------------------------------------------- the clock
// The haze lies over the cliff top as a veil; its edge on the left stirs; then it is taken off from the left, peeling up
// and away over the sea, and where it has gone the cliff top has its colour and the water its breaks of green.
const T_STIR = 2.75, T_LIFT = 3.7, PEEL = 0.8, RISE = 1.7;   // the left edge stirs; the lift starts; seconds per metre of the peel; how long a part takes to go
const liftAt = u => T_LIFT + (u + 1.15) * PEEL;              // when the veil over u starts to go
const front = t => (t - T_LIFT - 0.45) / PEEL - 1.15;        // the line (in u) the cliff top is clear to, at t
const T_HOUSE = liftAt(-0.2) + 0.5, T_CLEAR = liftAt(1.15) + RISE;
const SOFT = 0, DRAG = 1, PUFF = 2, TWIG = 3, BRAM = 4, TUFT = 6, MASS = 7, HAZE = 8;      // (brambles: 4, 5)
const NC = 420;
const EXPOSE = 0.72;      // (his values: the gallery's tone lifts unlit paint, and this keeps it at the picture's own)

function distPoly(u, o, P) { let d = 9; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], px = u - ax, py = o - ay, qx = bx - ax, qy = by - ay, k = clamp01((px * qx + py * qy) / (qx * qx + qy * qy)); d = Math.min(d, Math.hypot(px - qx * k, py - qy * k)); } return d; }
const glslPoly = (P, name) => `float ${name}(vec2 p) { float d = 9.0; ${P.slice(0, -1).map((a, i) => `d = min(d, seg(p, vec2(${GL(a[0])}, ${GL(a[1])}), vec2(${GL(P[i + 1][0])}, ${GL(P[i + 1][1])})));`).join(' ')} return d; }`;

// The shared GLSL: the knife's drags on the wall, the light on the cliff top, the haze.
const COMMON = `
uniform float uT, uHazeW, uHazeF, uFront, uFrontS, uWarm, uExpose; uniform vec3 cPearl, cWarm;
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float blot(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return exp(-dot(q, q)); }
${glslPoly(PATH, 'dPath')}
${glslPoly(FENCE, 'dFence')}
// how clear it is at u, now the veil's edge has gone as far as f: raggedly, by the paint's own strokes (n)
// his colour is many small touches that come to a grey at a distance: so the paint is held near its own grey
vec3 greyed(vec3 c, float k) { return mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, k); }
float clr(float u, float n, float f) { return smoothstep(-0.05, 0.32, f - u + (n - 0.6) * 0.3); }
float hazeF(vec2 uo, float n) { return uHazeF * (1.0 - 0.8 * clr(uo.x - 0.15 * uo.y, n, uFront)); }
`;

// ---------------------------------------------------------------- his touches: a sheet of soft marks
function blur(A, W, H, r, passes) {
  const B = new Float32Array(W * H), n = 2 * r + 1, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) { let s = 0; for (let k = -r; k <= r; k++) s += A[y * W + cl(k, W - 1)]; for (let x = 0; x < W; x++) { B[y * W + x] = s / n; s += A[y * W + cl(x + r + 1, W - 1)] - A[y * W + cl(x - r, W - 1)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += B[cl(k, H - 1) * W + x]; for (let y = 0; y < H; y++) { A[y * W + x] = s / n; s += B[cl(y + r + 1, H - 1) * W + x] - B[cl(y - r, H - 1) * W + x]; } }
  }
  return A;
}
function markAtlas(rand) {
  const W = 1024, H = 512, CW = 128, CHH = 256;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cl = mk(), ca = mk(), gl = cl.getContext('2d', { willReadFrequently: true }), ga = ca.getContext('2d', { willReadFrequently: true });
  gl.fillStyle = 'rgb(128,128,128)'; gl.fillRect(0, 0, W, H); ga.fillStyle = '#000'; ga.fillRect(0, 0, W, H);
  ga.globalCompositeOperation = 'lighten';
  const R = (a, b) => a + (b - a) * rand();
  const cell = (i, asp, f, wide = 1) => { const x = (i % 8) * CW, y = Math.floor(i / 8) * CHH; for (const g of [gl, ga]) { g.save(); g.beginPath(); g.rect(x + 12, y + 12, CW - 24, CHH - 24); g.clip(); g.translate(x + CW / 2, y + CHH / 2); g.scale(wide, 2 / asp); } f(52 * asp); gl.restore(); ga.restore(); };
  const grey = v => { v = Math.round(Math.max(0, Math.min(255, v))); return `rgb(${v},${v},${v})`; };
  const touch = (x0, y0, x1, y1, w, v, al = 1) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * al)]]) { g.strokeStyle = st; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (let k = 0; k < 4; k++) { const s = R(-0.4, 0.4) * w, a = R(0, 0.3), b = R(0.7, 1); gl.strokeStyle = grey(v + R(-38, 46)); gl.lineWidth = w * R(0.14, 0.28); gl.beginPath(); gl.moveTo(x0 + dx * a + nx * s, y0 + dy * a + ny * s); gl.lineTo(x0 + dx * b + nx * s, y0 + dy * b + ny * s); gl.stroke(); }
  };
  const spot = (x, y, rx, ry, v, al = 1) => {
    gl.fillStyle = grey(v); gl.beginPath(); gl.ellipse(x, y, rx * 1.1, ry * 1.1, 0, 0, TAU); gl.fill();
    ga.save(); ga.translate(x, y); ga.scale(rx, ry); const gr = ga.createRadialGradient(0, 0, 0, 0, 0, 1), a = Math.round(255 * al), b = Math.round(a * 0.7);
    gr.addColorStop(0, `rgb(${a},${a},${a})`); gr.addColorStop(0.5, `rgb(${b},${b},${b})`); gr.addColorStop(1, 'rgb(0,0,0)');
    ga.fillStyle = gr; ga.beginPath(); ga.arc(0, 0, 1, 0, TAU); ga.fill(); ga.restore();
  };
  // brambles, as he lays them on the fence: short touches every way, crowded, darker underneath
  // (a tangle, not a ball: a few heavier dark touches low down, and over them thin scratched strokes every way, mostly
  // upright and leaning, the lights on top)
  const bramble = (Y, n) => {
    for (let i = 0; i < 5; i++) { const cx = R(-18, 18), cy = R(0, Y * 0.5), a = R(-0.6, 0.6) + Math.PI / 2, l = R(14, 26); touch(cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 2, cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 2, R(9, 14), R(55, 85), R(0.7, 0.95)); }
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), cx = R(-27, 27), cy = R(-Y * 0.7, Y * 0.7), a = (R() < 0.7 ? Math.PI / 2 + R(-0.8, 0.8) : R(0, TAU)), l = R(10, 26), w = R(3, 6.5);
      touch(cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 2, cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 2, w, 70 + 130 * f * clamp01(0.55 - cy / (Y * 1.6)) + R(-16, 24), R(0.75, 1));
    }
  };
  cell(SOFT, 1.6, Y => { touch(0, Y * 0.5, 0, -Y * 0.5, 58, 132); touch(-12, Y * 0.36, -9, -Y * 0.46, 26, 164, 0.9); touch(15, Y * 0.45, 14, -Y * 0.2, 22, 104, 0.9); }, 1.15);
  cell(DRAG, 5, Y => {
    touch(0, Y * 0.86, 0, -Y * 0.86, 40, 128);
    for (let i = 0; i < 8; i++) { const x = R(-16, 16); gl.strokeStyle = grey(128 + R(-50, 60)); gl.lineWidth = R(4, 8); gl.lineCap = 'round'; gl.beginPath(); gl.moveTo(x, Y * R(0.3, 0.85)); gl.lineTo(x * 0.6, -Y * R(0.3, 0.86)); gl.stroke(); }
  }, 1.4);
  cell(PUFF, 1.5, Y => { for (let i = 0; i < 9; i++) spot(R(-12, 12), R(-Y * 0.4, Y * 0.4), R(18, 26), R(Y * 0.22, Y * 0.4), R(140, 210), R(0.35, 0.7)); }, 1.2);
  // a stick of the fence: thin, a little crooked, a knot or two
  cell(TWIG, 5, Y => { let x = R(-3, 3); for (let k = 0; k < 4; k++) { const y0 = Y * (0.9 - k * 0.45), y1 = Y * (0.9 - (k + 1) * 0.45), x1 = x + R(-4, 4); touch(x, y0, x1, y1, R(7, 10), R(80, 150), 1); x = x1; } spot(R(-3, 3), R(-Y * 0.3, Y * 0.3), 6, 9, 90, 0.8); }, 1.0);
  cell(BRAM, 1.3, Y => bramble(Y, 40), 1.15);
  cell(BRAM + 1, 1.6, Y => bramble(Y, 30), 1.1);
  cell(TUFT, 1.1, Y => { for (let i = 0; i < 9; i++) { const x = R(-30, 30), top = R(-Y * 0.86, -Y * 0.1), bx = R(-8, 8); touch(bx, Y * 0.85, x, top, R(6, 10), R(80, 200), 1); } }, 1.2);
  cell(MASS, 1.2, Y => { for (let i = 0; i < 7; i++) spot(R(-10, 10), R(-Y * 0.28, Y * 0.28), R(24, 32), R(Y * 0.36, Y * 0.54), R(104, 150)); for (let i = 0; i < 7; i++) { const cx = R(-20, 20), cy = R(-Y * 0.42, Y * 0.42); touch(cx - 9, cy + 16, cx + 9, cy - 16, R(10, 16), R(84, 170), 0.9); } });
  // 8: haze: a long level touch of thinned white, laid two or three times over itself, with nothing hard anywhere
  cell(HAZE, 4.5, Y => { for (let i = 0; i < 6; i++) { const x = R(-12, 12), y0 = R(Y * 0.45, Y * 0.8), y1 = -R(Y * 0.45, Y * 0.8); touch(x, y0, x + R(-6, 6), y1, R(18, 30), R(130, 200), R(0.4, 0.75)); } }, 1.1);
  const c = gl.getImageData(0, 0, W, H).data, d = ga.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4);
  const A = new Float32Array(W * H), V = new Float32Array(W * H); for (let i = 0; i < W * H; i++) { A[i] = d[i * 4]; V[i] = c[i * 4]; }
  blur(A, W, H, 3, 3); blur(V, W, H, 2, 2);
  for (const i of [SOFT, PUFF, MASS, HAZE]) {
    const x0 = (i % 8) * CW, y0 = Math.floor(i / 8) * CHH, T = new Float32Array(CW * CHH);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) T[y * CW + x] = A[(y0 + y) * W + x0 + x];
    blur(T, CW, CHH, i === PUFF || i === HAZE ? 11 : 6, 3);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) A[(y0 + y) * W + x0 + x] = T[y * CW + x];
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, n = 0.55 + 0.45 * (0.66 * vn(x / 9, y / 9) + 0.34 * vn(x / 3.7 + 7, y / 3.7 + 3));
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = Math.round(V[i]); out[i * 4 + 3] = Math.round(A[i] * n);
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
// A brush texture gone soft at the stroke edges (it still tiles; its alpha, the strokes' numbers, is kept).
function soften(t, r, passes = 2) {
  const W = t.image.width, H = t.image.height, d = t.image.data, a = new Float32Array(W * H), b = new Float32Array(W * H), n = 2 * r + 1;
  for (let ch = 0; ch < 3; ch++) {
    for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + ch];
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < H; y++) { let s = 0; for (let k = -r; k <= r; k++) s += a[y * W + ((k + W) % W)]; for (let x = 0; x < W; x++) { b[y * W + x] = s / n; s += a[y * W + ((x + r + 1) % W)] - a[y * W + ((x - r + W) % W)]; } }
      for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += b[((k + H) % H) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[((y + r + 1) % H) * W + x] - b[((y - r + H) % H) * W + x]; } }
    }
    for (let i = 0; i < W * H; i++) d[i * 4 + ch] = a[i];
  }
  t.needsUpdate = true; return t;
}

lifeFor(16542, {
  title: /^The Customs House at Varengeville/,
  word: 'haze',
  stage: { out: 1.3, half: 1.2, cam: { dist: 2.2, height: 1.2, side: 0.25, fov: 58, lookU: -0.05, lookOut: 0.45, lookH: 0.85, floorOut: 0.78 } },
  wake: 2, ret: 2.1,

  build(L) {
    const P = L.pal, col = (h, a = 0.15) => P.near(h, a);
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.O = L.floor(0, 0); this.calm = false; this.bT = 0; this.k0 = null;
    this.TOP = Math.min(1.0, L.rail - L.y - 0.12);
    this.cPearl = col('#b4adb7', 0.1); this.cWarm = new THREE.Color(1.08, 0.96, 0.97);
    this.U = {
      uT: { value: 0 }, uHazeW: { value: 0.7 }, uHazeF: { value: 0.5 }, uFront: { value: -9 }, uFrontS: { value: -9 }, uWarm: { value: 0 },
      cPearl: { value: this.cPearl }, cWarm: { value: this.cWarm }, uExpose: { value: EXPOSE }, uGrow: { value: 0 }, uLive: { value: 0 }, uTouch: { value: 0 }, uHouse: { value: 0 },
    };
    this.buildGround(L, col); this.buildHouse(L, col); this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.hideAll();
  },

  // ---------------------------------------------------------------- the cliff top on the floor, his sea on the wall
  buildGround(L, col) {
    const pos = [], uo = [], v = new THREE.Vector3(), idx = [];
    // the cliff top: a grid over the floor, lifted a little, most where the house stands
    const NU = 72, NO = 44, U0 = -1.1, U1 = 1.1, O1 = 1.3;
    for (let j = 0; j <= NO; j++) for (let i = 0; i <= NU; i++) { const u = lerp(U0, U1, i / NU), o = O1 * j / NO; L.floor(u, o, v); v.y += lift(u, o); pos.push(v.x, v.y, v.z); uo.push(u, o, 0); }
    for (let j = 0; j < NO; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    // the sea, a sheet just behind the canvas's plane (in front of the skirting and the lamps' wash on the wall)
    { const b = pos.length / 3, top = this.TOP;
      for (const [a, c] of [[-1.3, 0], [1.3, 0], [-1.3, top], [1.3, top]]) { L.at(a, c - (L.cy - L.y), 0.03, v); pos.push(v.x, v.y, v.z); uo.push(a, c, 1); }
      idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1); }
    // a skirt of his grass against the foot of the house's walls, ragged at its top (it covers the gallery's own pool
    // of light where it would otherwise land on the house's lowest row)
    { const e = 0.003, ring = [[-e, DEP / 2 + e], [LEN + e, DEP / 2 + e], [LEN + e, -DEP / 2 - e], [-e, -DEP / 2 - e]];
      ring.forEach((a, i) => {
        const c = ring[(i + 1) % ring.length], b = pos.length / 3;
        for (const [q, t] of [[a, 0], [c, 0], [a, 1], [c, 1]]) { const uu = hu(q[0], q[1]), oo = ho(q[0], q[1]); L.floor(uu, oo, v); v.y += BASE - 0.004 + t * 0.045; pos.push(v.x, v.y, v.z); uo.push(uu, oo, 2 + t); }
        idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
      }); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aUO', new THREE.Float32BufferAttribute(uo, 3)); g.setIndex(idx);
    const css = (h, a = 0.15) => col(h, a).getStyle();
    // his grass, 1897: short flicked touches of teal and sea green, with lilac and rose through them
    const grass = soften(strokes({
      size: 512, seed: 16542, n: 3000, len: [10, 30], width: [5, 11], bend: 0.35, lift: 0.1, base: css('#68806c'),
      colors: [['#5c8468', 3], ['#6a9372', 3], ['#7da583', 1.4], ['#4b6d5e', 2], ['#8d9470', 1.4], ['#9b89a5', 1.6], ['#b58f9c', 1.3], ['#7d7390', 1], ['#5f9488', 1]].map(([c, w]) => [css(c), w]),
      angle: (x, y, r) => -0.7 + (r() - 0.5) * 1.6,
    }), 1);
    // the worn path: rose and lilac and a little ochre, dragged the way it goes down
    const path = soften(strokes({
      size: 256, seed: 16543, n: 700, len: [16, 44], width: [6, 13], bend: 0.3, lift: 0.12, base: css('#b89ba3'),
      colors: [['#c4a2a8', 3], ['#b18c9a', 3], ['#d2b2ae', 2], ['#a28da4', 1.5], ['#c7a98f', 1], ['#9aa58f', 0.7]].map(([c, w]) => [css(c), w]),
      angle: (x, y, r) => 1.1 + (r() - 0.5) * 0.8,
    }), 1);
    // his sea: level touches of pale grey with a little green and lilac, and white loaded into all of it
    const sea = soften(strokes({
      size: 512, seed: 16544, n: 2300, len: [30, 110], width: [5, 12], bend: 0.12, lift: 0.14, base: css('#9eabae', 0.08),
      colors: [['#9aa6b0', 3], ['#a8b2b8', 3], ['#8f9fa8', 2], ['#aaa8b9', 2.4], ['#9cb6ae', 1], ['#a39db2', 1.6], ['#bcc0c4', 0.9]].map(([c, w]) => [css(c, 0.08), w]),
      angle: (x, y, r) => 0.03 * Math.sin(y * TAU) + (r() - 0.5) * 0.12,
    }), 3);
    // the green under it, which the knife finds
    const under = soften(strokes({
      size: 256, seed: 16545, n: 520, len: [24, 80], width: [5, 11], bend: 0.1, lift: 0.18, base: css('#86c9b2', 0.05),
      colors: [['#7fc7ad', 3], ['#95d3bd', 2.4], ['#6bb89e', 2], ['#a9dcc8', 1], ['#7db59c', 1]].map(([c, w]) => [css(c, 0.05), w]),
      angle: (x, y, r) => (r() - 0.5) * 0.1,
    }), 1);
    // the white of the crests, and his green touches laid on top: on black, so the colour is the mark
    const crest = strokes({ size: 256, seed: 16546, n: 150, len: [10, 26], width: [3, 5], bend: 0.3, lift: 0, base: '#000', colors: [['#f2f1ec', 3], ['#e4ece8', 2], ['#f0e8e6', 1]], angle: (x, y, r) => (r() - 0.5) * 0.2 });
    const touch = strokes({ size: 256, seed: 16547, n: 70, len: [8, 18], width: [4, 7], bend: 0.4, lift: 0.1, base: '#000', colors: [['#7fcdb0', 3], ['#95d6bd', 2], ['#6cbf9f', 1.4]], angle: (x, y, r) => (r() - 0.5) * 0.5 });
    // the haze itself: soft, pearl, a little rose in it
    const haze = soften(strokes({
      size: 256, seed: 16548, n: 500, len: [40, 120], width: [14, 34], bend: 0.4, lift: 0, base: '#c8c2c8',
      colors: [['#ccc6cb', 3], ['#d4cfcf', 2], ['#bfbac4', 2], ['#d2c5c7', 1.2], ['#c4cbc9', 1]], angle: (x, y, r) => (r() - 0.5) * 0.3,
    }), 4);
    const u = this.gu = Object.assign({}, this.U, { tGrass: { value: grass }, tPath: { value: path }, tSea: { value: sea }, tUnder: { value: under }, tCrest: { value: crest }, tTouch: { value: touch }, tHaze: { value: haze },
      cHorizon: { value: col('#aea6b6', 0.1) }, cAqua: { value: col('#9cc6bb', 0.1) }, cDeep: { value: col('#8a9ea4', 0.1) }, cShade: { value: col('#3f5f5c', 0.1) }, cBram: { value: col('#5b4454', 0.1) }, uTop: { value: this.TOP } });
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const hc = [hu(LEN * 0.5, -0.02), ho(LEN * 0.5, -0.02)];
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aUO; varying vec3 vUO;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUO = aUO;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGrow, uLive, uTouch, uTop; uniform sampler2D tGrass, tPath, tSea, tUnder, tCrest, tTouch, tHaze; uniform vec3 cHorizon, cAqua, cDeep, cShade, cBram;
varying vec3 vUO; vec3 hCol; float hA;
${COMMON}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
if (vUO.z < 0.5 || vUO.z > 1.5) {
  // ---- the cliff top
  vec2 p = vUO.xy;
  vec4 tg = texture2D(tGrass, p / vec2(0.62, 0.5) + vec2(0.13, 0.07)), tg2 = texture2D(tGrass, p / vec2(0.3, 0.24) + vec2(0.41, 0.33)), tp = texture2D(tPath, p / vec2(0.42, 0.36) + vec2(0.3, 0.1));
  float sk = vUO.z - 2.0, blade = 0.0;
  if (sk > -0.5) { float sa = p.x * 0.9 + p.y * 0.44; blade = 0.62 * texture2D(tGrass, vec2(0.37 + sk * 0.07, sa / 0.3)).a + 0.38 * texture2D(tGrass, vec2(0.81 + sk * 0.05, sa / 0.09)).a; }
  vec2 e = vec2((p.x - ${GL(KU)}) / ${GL(KA)} + 1.0e-5, max(p.y, 0.0) / ${GL(KB)}); float th = atan(e.y, e.x);
  float r = pow(pow(abs(e.x), 3.0) + pow(e.y, 3.0), 1.0 / 3.0), rw = r / (1.0 + 0.06 * sin(3.0 * th + 0.6) + 0.045 * sin(5.0 * th + 2.3) + 0.03 * sin(11.0 * th + 1.1));
  float m = min(uGrow * 1.6 - 0.25 - r, 1.0 - rw);
  hA = smoothstep(-0.02, 0.07, m + (tg.a - 0.66) * 0.3 + (tg2.a - 0.66) * 0.12);
  if (sk > -0.5) hA *= 1.0 - smoothstep(-0.14, 0.14, sk - 0.2 - 0.8 * blade);
  if (hA < 0.01) discard;
  vec3 c = mix(tg.rgb, tg2.rgb, 0.42) * (0.92 + 0.16 * tg.a);
  // darker and greener close round the house and under the fence; the far left lilac where the cliff goes down
  c = mix(c, cShade * (0.8 + 0.5 * tg.r), 0.55 * blot(p, vec2(${GL(hc[0])}, ${GL(hc[1])}), vec2(0.36, 0.26)));
  float df = dFence(p);
  c = mix(c, cBram * (0.75 + 0.6 * tg2.r), 0.5 * (1.0 - smoothstep(0.02, 0.09, df)));
  c = mix(c, c * vec3(0.92, 0.86, 1.02) + vec3(0.03, 0.02, 0.05), 0.5 * smoothstep(0.3, 1.0, r) * (1.0 - smoothstep(0.0, 0.4, p.y)));
  // the path
  float dp = dPath(p), pw = mix(0.11, 0.3, smoothstep(0.6, 1.15, p.y));
  float path = (1.0 - smoothstep(0.55, 1.3, dp / pw + (tp.a - 0.6) * 0.9)) * (1.0 - 0.4 * smoothstep(0.75, 1.0, r));
  path = max(path, 0.85 * (1.0 - smoothstep(0.5, 1.2, length((p - vec2(${GL(hu(0.26, 0.24))}, ${GL(ho(0.26, 0.24))})) / vec2(0.2, 0.09)) + (tp.a - 0.6) * 0.6)));
  c = mix(c, tp.rgb * (0.9 + 0.2 * tg.a), path * 0.92);
  if (sk > -0.5) c *= 0.72 + 0.4 * sk;
  // the light, from the house outwards: the rose comes up in the path and the stone, the greens clear
  float lk = clr(p.x - 0.15 * p.y, tg.a, uFront);
  c *= mix(vec3(1.0), cWarm, uWarm * lk * (0.5 + 0.5 * path));
  c = mix(c, c * 1.08 + vec3(0.0, 0.025, 0.012), uWarm * lk * (1.0 - path) * 0.6);
  c = greyed(c, 0.68);
  // the haze over all of it
  vec4 tz = texture2D(tHaze, p / vec2(0.9, 0.6) + vec2(uT * 0.006, 0.0));
  c = mix(c, cPearl * (0.9 + 0.16 * tz.r), clamp(hazeF(p, tg.a) * (0.85 + 0.3 * tz.a), 0.0, 0.96));
  hCol = c;
} else {
  // ---- his sea, on the wall: seen from the cliff, so it rises up the wall to a horizon lost in the haze
  vec2 p = vUO.xy; float y = p.y / uTop;
  vec4 ts = texture2D(tSea, vec2(p.x / 0.95, p.y / 0.42)), ts2 = texture2D(tSea, vec2(p.x / 0.46 + 0.31, p.y / 0.19 + 0.17));
  float ex = smoothstep(-1.28, -0.55, p.x) * (1.0 - smoothstep(0.55, 1.28, p.x)), ey = 1.0 - smoothstep(0.58, 0.95, y + 0.03 * sin(p.x * 3.0 + 1.0)), sh = ex * ey;
  float come = smoothstep(0.0, 0.3, uGrow * 1.6 - 0.3 - 0.45 * abs(p.x) - 0.9 * (1.0 - y) + (ts.a - 0.66) * 0.3);
  hA = smoothstep(0.04, 0.5, sh + (ts.a - 0.62) * 0.6 * (1.0 - sh)) * come;
  if (hA < 0.01) discard;
  vec3 c = mix(ts.rgb, ts2.rgb, 0.4);
  c = mix(c, cAqua * (0.88 + 0.24 * ts2.r), 0.16 * (1.0 - smoothstep(0.25, 0.7, y)) * smoothstep(-1.0, -0.3, p.x) * (1.0 - smoothstep(0.3, 1.0, p.x)));
  c = mix(c, cDeep * (0.9 + 0.2 * ts.r), 0.3 * smoothstep(0.2, 1.0, p.x) * (1.0 - smoothstep(0.2, 0.6, y)));
  c = mix(c, cHorizon * (0.9 + 0.16 * ts.r), smoothstep(0.45, 0.8, y));
  // where the haze has gone off the water, his breaks in the grey: the bright green under it, in broken level streaks
  float n = 0.6 * ts.a + 0.4 * ts2.a, cs = clr(p.x, n, uFrontS);
  vec4 tu = texture2D(tUnder, vec2(p.x / 0.62, p.y / 0.11) + vec2(0.2, 0.5));
  float patchy = texture2D(tSea, vec2(p.x / 2.6 + 0.4, p.y / 0.55 + 0.2)).a, fine = texture2D(tSea, vec2(p.x / 2.2 + 0.6, p.y / 0.016 + 0.3)).a;
  float brk = smoothstep(0.7 - 0.08 * uTouch, 0.8 - 0.06 * uTouch, patchy * 0.6 + fine * 0.4 + 0.04) * (1.0 - smoothstep(0.42, 0.7, y)) * cs;
  c = mix(c, tu.rgb * 1.08, brk * 0.92);
  // his green touches laid on after, here and there in the water
  vec4 tt = texture2D(tTouch, vec2(p.x / 0.5, p.y / 0.3) + vec2(0.1, 0.3));
  float tm = smoothstep(0.05, 0.2, max(tt.r, max(tt.g, tt.b))) * step(tt.a, 0.25 + uTouch * 0.8) * (1.0 - smoothstep(0.55, 0.8, y)) * step(0.001, uTouch);
  c = mix(c, tt.rgb, tm * 0.8);
  // the crests, coming in under the cliff; slow, each in its own time; the surf at the foot of the wall
  vec4 tc = texture2D(tCrest, vec2(p.x / 0.7, p.y / 0.3 + uT * 0.018));
  float cm = max(tc.r, max(tc.g, tc.b)) * (0.35 + 0.65 * (1.0 - smoothstep(0.08, 0.75, y))) * (0.62 + 0.38 * sin(uT * 0.7 + tc.a * 40.0));
  vec4 tf = texture2D(tCrest, vec2(p.x / 0.35 + 0.5, p.y / 0.12 + uT * 0.04));
  float swell = 0.5 + 0.5 * sin(uT * 0.9 - p.x * 2.2);
  cm = max(cm, max(tf.r, tf.g) * (1.0 - smoothstep(0.03, 0.1 + 0.04 * swell, p.y)) * (0.5 + 0.5 * swell));
  c = mix(c, vec3(0.82, 0.84, 0.82), clamp(cm * 1.2, 0.0, 1.0) * uLive * 0.85);
  c = greyed(c, 0.78);
  // the haze, thinning where the veil has gone off it; never quite gone at the horizon
  vec4 tz = texture2D(tHaze, vec2(p.x / 1.1 + uT * 0.008, p.y / 0.5));
  float hz = max(uHazeW * (1.0 - 0.72 * cs), 0.35 * smoothstep(0.55, 1.0, y));
  c = mix(c, cPearl * (0.9 + 0.16 * tz.r), clamp(hz * (0.85 + 0.3 * tz.a), 0.0, 0.96));
  hCol = c;
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = hCol * uExpose; diffuseColor.a = hA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'varengeville-ground';
    this.ground = new THREE.Mesh(g, m); this.ground.renderOrder = 5; this.ground.frustumCulled = false;
    L.add(this.ground);
  },

  // ---------------------------------------------------------------- the customs house: painted, not modelled
  buildHouse(L, col) {
    const P3 = [], C3 = [], H3 = [], S3 = [], k = new THREE.Color(), v = new THREE.Vector3();
    // a painted face: fn(s, t, into) its point (house frame) for s, t in 0..1; paint(p, colour, s, t) its colour
    // (st: where its paint lies, in metres, for his touches over it, and which: 0 stone, 1 roof)
    const face = (fn, n, m, paint, st = q => [q.x + q.z, q.y, 0]) => {
      const pts = [], cols = [];
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { fn(i / n, j / m, v); pts.push(v.clone()); k.setRGB(1, 1, 1); paint(v, k, i / n, j / m); cols.push(k.clone()); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
        for (const q of [a, b, c, b, d, c]) { const pp = pts[q], cc = cols[q]; P3.push(pp.x, pp.y, pp.z); C3.push(cc.r, cc.g, cc.b); H3.push(pp.y); S3.push(...st(pp)); }
      }
    };
    // his stone, laid in small touches: rose, orange, lilac and a grey-green, darker at the foot, the light from the right
    const stone = (lit, base, warm, cool, light, foot) => (x, y, c) => {
      const n = fbm(x * 30, y * 34), n2 = fbm(x * 70 + 3, y * 64 + 1), n3 = vn(x * 120 + 9, y * 110);
      c.copy(base).lerp(warm, sm(n, 0.45, 0.72) * 0.85).lerp(cool, sm(n2, 0.55, 0.78) * 0.8).lerp(light, sm(n3 * 0.6 + n * 0.4, 0.62, 0.8) * lit);
      c.lerp(foot, (1 - sm(y, 0.0, 0.035 + 0.03 * n2)) * 0.7);
    };
    const C = {
      fBase: col('#b48a92'), fWarm: col('#c39886'), fCool: col('#9686a6'), fLight: col('#d8b6b4'), fFoot: col('#62707a'),
      gBase: col('#8e6474'), gWarm: col('#a87268'), gCool: col('#74647f'), gLight: col('#b48e94'), gFoot: col('#4f4c5e'),
      dark: col('#4a3c52', 0.1), darkG: col('#3f5658', 0.1), pale: col('#b6bccb'), sill: col('#8a6670'),
      rL: col('#bba7b0'), rM: col('#a6919f'), rD: col('#7f6f84'), rW: col('#c9a196'), rP: col('#d6c6c6'),
      ch: col('#9e6c72'), chL: col('#c39290'), chD: col('#674a5a'),
    };
    const frontPaint = stone(1, C.fBase, C.fWarm, C.fCool, C.fLight, C.fFoot), gablePaint = stone(0.5, C.gBase, C.gWarm, C.gCool, C.gLight, C.gFoot);
    const hole = (c, a, a0, a1, y, y0, y1, into, kk = 0.9) => { const w = (a1 - a0) / 2, j = 0.004 * (vn(a * 90, y * 90) - 0.5), m = (1 - sm(Math.abs(a - (a0 + a1) / 2) + j, w - 0.006, w + 0.008)) * sm(y, y0 - 0.008, y0 + 0.004) * (1 - sm(y + j, y1 - 0.006, y1 + 0.008)); c.lerp(into, m * kk * (0.85 + 0.3 * vn(a * 60 + 3, y * 50))); return m; };
    // the long front wall, lit, with its two doorways and a small window
    face((s, t, o) => o.set(s * LEN, t * EH, DEP / 2), 46, 14, (p, c) => {
      frontPaint(p.x, p.y, c);
      for (const [a0, a1, y0, y1] of [[0.24, 0.305, 0, 0.15], [0.43, 0.483, 0, 0.14]]) { const m = hole(c, p.x, a0, a1, p.y, y0, y1, C.dark); c.lerp(C.darkG, m * 0.35 * sm(p.y, 0.0, 0.08)); }
      hole(c, p.x, 0.08, 0.122, p.y, 0.08, 0.135, C.dark, 0.9);
      c.lerp(C.rD, 0.5 * sm(p.y, EH - 0.03, EH));         // the eave's shade
    });
    const back = (s, t, o) => o.set(s * LEN, t * EH, -DEP / 2);
    face(back, 8, 3, (p, c) => { gablePaint(p.x, p.y, c); c.multiplyScalar(0.8); });
    // the gable ends: the near one, in shade, with its small high window and the pale square low down
    const gable = x => (s, t, o) => { const z = (s - 0.5) * DEP, top = EH + (RH - EH) * (1 - Math.abs(z) / (DEP / 2)); o.set(x, t * top, z); };
    face(gable(0), 20, 22, (p, c) => {
      gablePaint(p.z + 0.5, p.y, c);
      hole(c, p.z, -0.024, 0.022, p.y, 0.225, 0.275, C.dark, 0.9);
      hole(c, p.z, -0.135, -0.08, p.y, 0.047, 0.108, C.pale, 0.75);
      c.lerp(C.gFoot, 0.25 * sm(p.z, 0.1, 0.2));
      c.multiplyScalar(0.84);                              // (in shade: the light is on the long wall)
    });
    face(gable(LEN), 8, 8, (p, c) => { gablePaint(p.z + 3.1, p.y, c); c.multiplyScalar(0.85); });
    // the roof: lilac and rose greys, lighter on the slope the light is on, laid on in long touches down the slope
    const slope = side => (s, t, o) => { const x = lerp(-OV, LEN + OV, s), z = side * lerp(0, DEP / 2 + OV, t), y = lerp(RH + 0.008, EH - 0.012, t); o.set(x, y + 0.002 * Math.sin(x * 60) * t, z); };
    const roofPaint = lit => (p, c, s, t) => {
      const n = fbm(p.x * 26, t * 9 + p.x * 3), n2 = fbm(p.x * 64 + 2, t * 30), n3 = vn(p.x * 150, t * 40 + 5);
      c.copy(C.rM).lerp(C.rL, sm(n, 0.35, 0.7) * lit).lerp(C.rD, sm(n2, 0.55, 0.8) * (1.1 - lit)).lerp(C.rW, sm(n3, 0.7, 0.9) * 0.55 * lit).lerp(C.rP, sm(n * n3, 0.42, 0.62) * 0.5 * lit);
      c.lerp(C.rD, 0.35 * sm(t, 0.86, 1)).multiplyScalar(lerp(0.72, 1, lit));
    };
    const rst = q => [q.x, Math.abs(q.z) * 1.25, 1];
    face(slope(1), 40, 12, roofPaint(1), rst);
    face(slope(-1), 20, 6, roofPaint(0.35), rst);
    // the eave's thickness, dark, so the roof sits over the walls
    for (const side of [1, -1]) face((s, t, o) => o.set(lerp(-OV, LEN + OV, s), EH - 0.012 - t * 0.012, side * (DEP / 2 + OV)), 10, 1, (p, c) => c.copy(C.rD).multiplyScalar(0.7));
    for (const x of [-OV, LEN + OV]) face((s, t, o) => { const z = (s - 0.5) * 2 * (DEP / 2 + OV); o.set(x, lerp(EH - 0.012, RH + 0.008, 1 - Math.abs(z) / (DEP / 2 + OV)) - t * 0.014, z); }, 12, 1, (p, c) => c.copy(C.rD).multiplyScalar(0.75));
    // the chimney: one broad stack at the far end of the ridge, a small pot on it
    const stack = (x0, w, d, y0, y1) => {
      const ring = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2], [-w / 2, d / 2]];
      face((s, t, o) => { const q = Math.min(3.999, s * 4), i = Math.floor(q), f = q - i; o.set(x0 + lerp(ring[i][0], ring[i + 1][0], f), lerp(y0, y1, t), lerp(ring[i][1], ring[i + 1][1], f)); }, 8, 5, (p, c, s, t) => {
        const shade = s < 0.25 ? 1 : s < 0.5 ? 0.6 : s < 0.75 ? 0.15 : 0.5, n = vn(s * 14 + x0 * 40, t * 6);
        c.copy(C.ch).lerp(C.chL, shade * sm(n, 0.3, 0.75)).lerp(C.chD, (1 - shade) * 0.6).lerp(C.chD, 0.5 * sm(t, 0.85, 1));
      });
      face((s, t, o) => o.set(x0 + (s - 0.5) * w * 0.96, y1, (t - 0.5) * d * 0.96), 2, 2, (p, c) => c.copy(C.chD).multiplyScalar(0.6));
    };
    stack(LEN * 0.74, 0.11, 0.08, RH - 0.05, RH + 0.1);
    stack(LEN * 0.74 - 0.035, 0.034, 0.034, RH + 0.095, RH + 0.135);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H3, 1)); g.setAttribute('aST', new THREE.Float32BufferAttribute(S3, 3));
    // his touches over the stone and the roof: tinted about a middle grey, so they move the paint under them each way
    const css = h => col(h, 0.05).getStyle();
    const tStone = strokes({ size: 256, seed: 16549, n: 1500, len: [5, 13], width: [4, 8], bend: 0.5, lift: 0.12, base: '#808080',
      colors: [['#9a7a6c', 3], ['#9a7478', 3], ['#74788e', 2.2], ['#768a80', 1.4], ['#a8988f', 2], ['#5e5664', 1.6], ['#b08a74', 1]].map(([c, w]) => [css(c), w]), angle: (x, y, r) => r() * TAU });
    const tRoof = strokes({ size: 256, seed: 16550, n: 900, len: [10, 30], width: [4, 8], bend: 0.3, lift: 0.16, base: '#808080',
      colors: [['#94848e', 3], ['#a08a88', 2], ['#77768a', 2], ['#aa9c9c', 2], ['#9c8070', 1], ['#686272', 1.4]].map(([c, w]) => [css(c), w]), angle: (x, y, r) => Math.PI / 2 + (r() - 0.5) * 0.5 });
    const hu2 = Object.assign({}, this.U, { tStone: { value: tStone }, tRoof: { value: tRoof }, uC: { value: new THREE.Vector2(this.O.x, this.O.z) }, uTN: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uFloor: { value: L.y } });
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, hu2);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; attribute vec3 aST; varying vec3 vWp; varying float vH; varying vec3 vST;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vH = aH; vST = aST; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uHouse, uFloor; uniform vec4 uTN; uniform vec2 uC; uniform sampler2D tStone, tRoof; varying vec3 vWp; varying float vH; varying vec3 vST;
${COMMON}
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 d = vWp.xz - uC; vec2 uo = vec2(dot(d, uTN.xy), dot(d, uTN.zw));
    float n1 = vn3(vWp * 90.0), n2 = vn3(vWp * 23.0 + 4.0);
    // it grows out of the cliff top, as the museum says it seems to, course by course
    if (vH > uHouse * ${GL(RH + 0.2)} - 0.05 + 0.03 * n2 + 0.012 * n1) discard;
    vec3 tt = vST.z < 0.5 ? texture2D(tStone, vST.xy / 0.13).rgb : texture2D(tRoof, vST.xy / vec2(0.11, 0.17)).rgb;
    diffuseColor.rgb *= mix(vec3(1.0), tt / 0.2159, 0.62) * (0.94 + 0.1 * n1);
    float lk = clr(uo.x - 0.15 * uo.y, n2, uFront);
    diffuseColor.rgb = greyed(diffuseColor.rgb, 0.72);
    diffuseColor.rgb *= mix(vec3(1.0), cWarm * 1.04, uWarm * lk);
    diffuseColor.rgb = mix(diffuseColor.rgb, cPearl * (0.92 + 0.12 * n2), clamp(hazeF(uo, n2) * (1.3 + 0.2 * n2), 0.0, 0.95)) * uExpose; }`);
    };
    mat.customProgramCacheKey = () => 'varengeville-house';
    const mesh = this.house = new THREE.Mesh(g, mat); mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    const Gw = L.floor(G[0], G[1]); Gw.y += BASE - 0.004;
    const ax = new THREE.Vector3().addScaledVector(this.T3, DX[0]).addScaledVector(this.N3, DX[1]), az = new THREE.Vector3().addScaledVector(this.T3, DZ[0]).addScaledVector(this.N3, DZ[1]);
    mesh.matrix.makeBasis(ax, this.UP, az).setPosition(Gw);
    L.add(mesh);
  },

  // ---------------------------------------------------------------- his touches: the fence and its brambles, the bushes,
  // the house's edges, the haze moving over the cliff
  buildCards(L, col) {
    const R = () => L.rand(), RR = (a, b) => a + (b - a) * R();
    const geo = new THREE.PlaneGeometry(1, 1), at = this.at = {};
    for (const [name, k] of [['aPos', 3], ['aDir', 3], ['aSize', 2], ['aKind', 3], ['aCol', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(NC * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, at[name]); }
    const cu = { tAtlas: { value: markAtlas(R) } };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPos; attribute vec3 aDir; attribute vec2 aSize; attribute vec3 aKind; attribute vec3 aCol; varying vec3 vK; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <project_vertex>', `vec4 mvPosition = viewMatrix * vec4(aPos, 1.0);
  vQ = position.xy + 0.5; vK = aKind; vCol = aCol;
  { vec3 dv = (viewMatrix * vec4(aDir, 0.0)).xyz; float al = length(dv.xy), sinT = clamp(al / max(length(dv), 1.0e-4), 0.0, 1.0);
    vec2 ax = al > 1.0e-4 ? dv.xy / al : vec2(0.0, 1.0);
    float len = mix(min(aSize.x, aSize.y), aSize.x, sinT);
    mvPosition.xy += ax * position.y * len + vec2(ax.y, -ax.x) * position.x * aSize.y; }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; varying vec3 vK; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <map_fragment>', `{
  float cx = mod(vK.x, 8.0), cyy = floor(vK.x / 8.0 + 0.01); vec2 q = clamp(vQ, 0.1, 0.9);
  vec4 tx = texture2D(tAtlas, vec2((cx + q.x) * 0.125, (cyy + 1.0 - q.y) * 0.5));
  float a = smoothstep(vK.y, vK.y + 0.56, tx.a) * vK.z;
  if (a < 0.012) discard;
  diffuseColor = vec4(vCol * (0.5 + 1.0 * tx.r), a);
}`);
    };
    m.customProgramCacheKey = () => 'varengeville-marks';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, NC); mesh.count = 0; mesh.renderOrder = 6; mesh.frustumCulled = false; this.n = 0;
    L.add(mesh);

    const S = this.fixed = [];
    const add = (u, h, o, dx, dy, dz, len, wid, slot, c, { r = 0.3, k = 1, al = 1, sway = 0, house = 0 } = {}) => S.push({ u, h, o, dx, dy, dz, len, wid, slot, c, r, k, al, sway, house, ph: R() * TAU, vary: RR(0.9, 1.1) });
    const T = () => new THREE.Color();
    // his fence colours: aubergine and wine, a dull olive, and the canes lit rose on the side the light is on
    const bram = [col('#463a46', 0.1), col('#584854'), col('#6c5a63'), col('#81696c'), col('#9a8582')], tone = (t, into) => { const x = clamp01(t) * 3.999, i = Math.floor(x); return into.copy(bram[i]).lerp(bram[i + 1], x - i); };
    const olive = col('#666a58'), stick = col('#4a3d45', 0.1), stickL = col('#7f6a6c');
    // ---- the fence along the cliff's edge: sticks, a rail, and the brambles grown through it
    const fl = []; for (let i = 0; i < FENCE.length - 1; i++) fl.push(Math.hypot(FENCE[i + 1][0] - FENCE[i][0], FENCE[i + 1][1] - FENCE[i][1]));
    const total = fl.reduce((a, b) => a + b, 0);
    const fenceAt = s => { let d = s * total; for (let i = 0; i < fl.length; i++) { if (d <= fl[i] || i === fl.length - 1) { const f = clamp01(d / fl[i]); return [lerp(FENCE[i][0], FENCE[i + 1][0], f), lerp(FENCE[i][1], FENCE[i + 1][1], f), FENCE[i + 1][0] - FENCE[i][0], FENCE[i + 1][1] - FENCE[i][1]]; } d -= fl[i]; } return FENCE[FENCE.length - 1]; };
    const lh = (u, o) => lift(u, o) - 0.004;
    for (let s = 0.01; s < 1; s += RR(0.028, 0.042)) {
      const [u, o, du, dO] = fenceAt(s), hgt = RR(0.17, 0.27) * lerp(1, 1.2, s), lean = RR(-0.16, 0.16);
      add(u, lh(u, o) + hgt * 0.5, o, lean, 1, RR(-0.1, 0.1), hgt, 0.026, TWIG, R() < 0.3 ? stickL : stick, { r: 0.15 + 0.2 * R(), al: 0.95 });
    }
    for (let s = 0.02; s < 1; s += 0.06) { const [u, o, du, dO] = fenceAt(s), l = Math.hypot(du, dO); add(u, lh(u, o) + 0.12 + 0.012 * Math.sin(s * 40), o, du / l, RR(-0.15, 0.15), dO / l, 0.14, 0.02, TWIG, stick, { r: 0.25, al: 0.85 }); }
    for (let s = 0.0; s < 1; s += RR(0.014, 0.03)) {
      const thick = 0.5 + 0.5 * Math.sin(s * 23 + 1.3) * Math.sin(s * 9.1); if (R() > 0.5 + 0.5 * thick) continue;      // (thick in places, thin in others: gaps)
      const [u, o, du, dO] = fenceAt(s), l = Math.hypot(du, dO), nx = -dO / l, nz = du / l, side = RR(-1, 1), sz = RR(0.08, 0.14) * lerp(0.9, 1.3, s) * (0.75 + 0.45 * thick), up = RR(0.35, 0.95);
      add(u + nx * side * 0.025, lh(u, o) + sz * up, o + nz * side * 0.025, RR(-0.6, 0.6), 1, RR(-0.3, 0.3), sz * RR(1.0, 1.6), sz * RR(0.9, 1.3), BRAM + (R() < 0.5 ? 1 : 0), tone(RR(0.05, 0.5), T()), { r: 0.2 + 0.2 * R(), sway: 1 });
      if (R() < 0.5) add(u + nx * side * 0.02, lh(u, o) + sz * (up + RR(0.3, 0.6)), o + nz * side * 0.02 + 0.01, RR(-0.7, 0.7), 1, 0, sz * 0.8, sz * 0.7, BRAM, R() < 0.3 ? olive : tone(RR(0.45, 1.0), T()), { r: 0.45 + 0.2 * R(), sway: 1 });
    }
    // ---- the low bushes along the cliff's edge on the left, and one at the house's near corner
    for (let i = 0; i < 14; i++) {
      const a = lerp(0.08, 1.2, i / 13) + RR(-0.04, 0.04), u = KU - KA * Math.cos(a) * 0.9 + RR(-0.03, 0.03), o = KB * Math.sin(a) * 0.62 * (a > 0.9 ? 0.85 : 1), sz = RR(0.06, 0.1);
      if (u > -0.55 && o > 0.5) continue;
      add(u, lh(u, o) + sz * 0.4, o, RR(-0.3, 0.3), 1, 0, sz * 1.1, sz * 1.3, MASS, tone(RR(0.0, 0.2), T()).lerp(olive, 0.35), { r: 0.15, k: 0.95 });
      add(u + RR(-0.02, 0.02), lh(u, o) + sz * 0.75, o + 0.01, RR(-0.5, 0.5), 1, 0, sz * 0.85, sz * 0.9, BRAM + 1, R() < 0.5 ? olive : tone(RR(0.3, 0.8), T()), { r: 0.35, sway: 1 });
    }
    { const u = hu(-0.02, DEP / 2 + 0.03), o = ho(-0.02, DEP / 2 + 0.03); add(u, BASE + 0.03, o, 0.2, 1, 0, 0.08, 0.1, MASS, tone(0.12, T()).lerp(olive, 0.4), { r: 0.2 }); add(u + 0.015, BASE + 0.055, o + 0.012, -0.3, 1, 0, 0.06, 0.07, BRAM, olive, { r: 0.4, sway: 1 }); }
    // ---- tufts of his grass along the cliff's edge, so the ground has no outline of its own
    const tg = [col('#5c8468'), col('#6a9372'), col('#4b6d5e'), col('#9b89a5'), col('#b58f9c'), col('#8d9470')];
    for (let i = 0; i < 46; i++) {
      const a = (i + R()) / 46 * Math.PI, rr = RR(0.88, 0.97), u = KU - KA * Math.cos(a) * rr, o = KB * Math.sin(a) * rr, sz = RR(0.03, 0.05);
      if (o < 0.08) continue;
      add(u, lh(u, o) + sz * 0.35, o, RR(-0.4, 0.4), 1, 0, sz, sz * 1.2, TUFT, tg[Math.floor(R() * tg.length)], { r: 0.4 + 0.3 * R(), sway: 1, al: 0.7 });
    }
    // ---- the house's edges in his touch: the eave's line and the ridge, the corners, the chimney
    const hp = (x, y, z, dx, dy, dz, len, wid, slot, c, o) => add(hu(x, z), BASE + y, ho(x, z), dx * DX[0] + dz * DZ[0], dy, dx * DX[1] + dz * DZ[1], len, wid, slot, c, Object.assign({ house: 1 }, o));
    const cR = col('#bba7b0'), cRL = col('#d3c3c3'), cRD = col('#7f6f84'), cRW = col('#c9a196'), cSt = col('#b8847f'), cStW = col('#cc9273'), cStC = col('#957d97'), cStD = col('#7c5a68');
    for (let i = 0; i < 9; i++) { const x = lerp(-OV, LEN + OV, (i + RR(0.2, 0.8)) / 9); hp(x, EH - 0.012, DEP / 2 + OV + 0.006, 1, RR(-0.05, 0.05), 0, RR(0.07, 0.1), RR(0.016, 0.022), DRAG, i % 3 === 1 ? cRL : i % 3 ? cR : cRD, { r: 0.55 + 0.2 * R(), al: 0.9 }); }
    for (let i = 0; i < 8; i++) { const x = lerp(-OV, LEN + OV, (i + RR(0.2, 0.8)) / 8); hp(x, RH + 0.012, 0, 1, RR(-0.04, 0.04), 0, RR(0.07, 0.1), RR(0.016, 0.022), DRAG, i % 2 ? cRL : cRW, { r: 0.6 + 0.2 * R(), al: 0.85 }); }
    for (let i = 0; i < 5; i++) { const t = (i + RR(0.2, 0.8)) / 5, z = lerp(-DEP / 2 - OV, DEP / 2 + OV, t); hp(-OV - 0.006, lerp(EH, RH, 1 - Math.abs(z) / (DEP / 2 + OV)) - 0.004, z, 0, z > 0 ? -0.5 : 0.5, 1, RR(0.06, 0.08), 0.017, DRAG, i % 2 ? cR : cRD, { r: 0.55, al: 0.85 }); }
    for (const [x, z, c1, c2] of [[0, DEP / 2, cStD, cSt], [LEN, DEP / 2, cStW, cStC]]) for (let i = 0; i < 4; i++) hp(x + (x ? 0.007 : -0.007), (i + 0.5) / 4 * EH, z + 0.007, RR(-0.3, 0.3), 1, 0, 0.05, 0.03, SOFT, i % 2 ? c1 : c2, { r: 0.3 + 0.15 * i, al: 0.8 });
    { const x = LEN * 0.74; hp(x + 0.04, RH + 0.04, 0.046, 0.1, 1, 0, 0.08, 0.045, SOFT, col('#cf968a'), { r: 0.8, al: 0.85 }); hp(x - 0.04, RH + 0.065, 0.045, -0.1, 1, 0, 0.065, 0.04, SOFT, col('#a76a6e'), { r: 0.7, al: 0.85 }); }
    // ---- the veil: his haze, laid over the whole cliff top in long level touches of his pearl, thicker and higher where
    // it lies over the house and the hedge; under them a few broad soft ones. Each is a touch of the same whites as
    // his sky, some a little rose, some a little green.
    const HC = [hu(LEN / 2, 0), ho(LEN / 2, 0)], rose = col('#c4aeb6', 0.08), sage = col('#b5bfba', 0.08);
    const drape = (u, o) => 0.045 + 0.48 * Math.exp(-Math.pow((u - HC[0]) / 0.38, 2) - Math.pow((o - HC[1]) / 0.3, 2)) + 0.17 * Math.exp(-Math.pow(distPoly(u, o, FENCE) / 0.11, 2)) + 0.04 * vn(u * 5 + 3, o * 5);
    this.veil = [];
    const veilAt = (u, o, big) => {
      if (reach(u, o) > 0.97) return;
      const tint = R(), c = this.cPearl.clone().lerp(tint < 0.3 ? rose : tint > 0.75 ? sage : this.cPearl, 0.6).multiplyScalar(RR(0.98, 1.1));
      this.veil.push({ u, o, h: drape(u, o) * (big ? 0.75 : 1) + RR(-0.015, 0.02), len: big ? RR(0.5, 0.7) : RR(0.36, 0.55), wid: big ? RR(0.2, 0.3) : RR(0.1, 0.16), slot: big ? PUFF : HAZE,
        a: big ? RR(0.2, 0.28) : RR(0.32, 0.46), c, ph: R() * TAU, rise: RR(0.85, 1.15), drift: RR(0.22, 0.42), d: reach(u, o), tilt: RR(-0.06, 0.06) });
    };
    for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) veilAt(lerp(-1.02, 0.95, (i + RR(0.1, 0.9)) / 14), lerp(0.04, 1.02, (j + RR(0.1, 0.9)) / 6), false);
    for (let i = 0; i < 16; i++) veilAt(RR(-0.95, 0.85), RR(0.05, 0.95), true);
    this.veil.sort((a, b) => a.o - b.o);
    this.kc = new THREE.Color(); this.tw = new THREE.Color(); this.v = new THREE.Vector3();
  },

  // ---------------------------------------------------------------- sound: the haze, the wind that takes it, the sea
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.6 : 1;
    s.hit(0.15, { d: 2.2, vol: 0.006 * v, lp: 700, hp: 140, attack: 0.9 });                     // the haze coming out under the picture
    s.hit(T_STIR - 0.1, { d: 1.3, vol: 0.006 * v, lp: 900, hp: 200, attack: calm ? 0.6 : 0.4 });  // a breath of air at its edge
    s.hit(T_LIFT - 0.2, { d: 3.4, vol: 0.011 * v, lp: 1150, hp: 230, attack: calm ? 1.4 : 1.0 }); // and the wind off the sea that takes it
    // the light on the house: one low warm tone and its fifth, coming up with it
    s.note(T_HOUSE - 0.2, 220, 3.4, { type: 'sine', vol: 0.011 * v, attack: calm ? 1.4 : 0.9 }); s.note(T_HOUSE - 0.05, 329.6, 3.0, { type: 'sine', vol: 0.005 * v, attack: calm ? 1.5 : 1.0 });
    return s.done();
  },

  hideAll() { this.cards.count = 0; this.cards.visible = false; this.ground.visible = false; this.house.visible = false; },
  start(L, resumed) { if (!resumed) this.hideAll(); this.band.from(L.t); this.k0 = null; },
  back(L) { this.k0 = { t: L.t, hw: this.U.uHazeW.value, hf: this.U.uHazeF.value }; },
  end() { this.hideAll(); if (this.sea) this.sea.set(0); },
  reset() { this.hideAll(); this.told = false; },

  // a mark at (u, h, o) lying along (dx, dy, dz)
  put(u, h, o, dx, dy, dz, len, wid, slot, cut, al, c) {
    if (al <= 0.004 || cut >= 0.99 || this.n >= NC) return;
    const n = this.n++, a = n * 3, T = this.T3, N = this.N3, O = this.O, at = this.at;
    const P = at.aPos.array, D = at.aDir.array, Z = at.aSize.array, K = at.aKind.array, C = at.aCol.array;
    P[a] = O.x + T.x * u + N.x * o; P[a + 1] = O.y + h; P[a + 2] = O.z + T.z * u + N.z * o;
    D[a] = T.x * dx + N.x * dz; D[a + 1] = dy; D[a + 2] = T.z * dx + N.z * dz;
    Z[n * 2] = len; Z[n * 2 + 1] = wid; K[a] = slot; K[a + 1] = cut; K[a + 2] = al; C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b;
  },
  // the cliff top comes out from under the picture, from the wall outwards
  came(u, h, o, r) { return sm(this.grow * 1.6 - 0.25 - reach(u, o) - 0.1 * h - 0.22 * r, 0, 0.24); },
  clr(u, n, f) { return sm(f - u + (n - 0.6) * 0.3, -0.05, 0.32); },

  update(L, dt) {
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(L.t); }
    const ret = L.phase === 'return', Rr = ret ? L.ret : 0, U = this.U;
    if (ret && !this.k0) this.k0 = { t: L.t, hw: U.uHazeW.value, hf: U.uHazeF.value };
    const t = ret ? this.k0.t + L.r : L.t;
    // the haze and the cliff come out of the picture; going back, the veil settles again (the lift run backwards) and it
    // all goes back under the frame
    const te = ret ? lerp(Math.min(this.k0.t, T_CLEAR), T_LIFT - 0.3, sm(Rr, 0, 0.5)) : t;
    this.grow = ret ? 1 - sm(Rr, 0.45, 1) : 0.12 + 0.88 * Math.pow(ramp(t, 0.05, 2.0), 0.9);
    U.uGrow.value = this.grow;
    U.uHouse.value = ret ? 1 - sm(Rr, 0.35, 0.75) : ease.out(ramp(t, 1.15, 2.5));
    const fr = U.uFront.value = front(te); U.uFrontS.value = front(te - 0.6);
    const lifted = sm(te, T_HOUSE, T_CLEAR), warm = U.uWarm.value = sm(te, T_HOUSE - 0.3, T_HOUSE + 1.2);
    U.uHazeW.value = lerp(0.6, 0.3, lifted); U.uHazeF.value = lerp(0.48, 0.14, lifted);
    U.uLive.value = sm(te, T_HOUSE, T_CLEAR); U.uTouch.value = sm(te, T_HOUSE + 0.3, T_CLEAR + 0.6);
    U.uT.value = t * (calm ? 0.5 : 1);
    this.ground.visible = true; this.house.visible = U.uHouse.value > 0.02; this.cards.visible = true;

    // ---- the marks
    this.n = 0; const kc = this.kc, pearl = this.cPearl, hzF = U.uHazeF.value, sway = calm ? 0.5 : 1;
    for (const q of this.fixed) {
      const a = this.came(q.u, q.h, q.o, q.r); if (a <= 0) continue;
      if (q.house && q.h - BASE > U.uHouse.value * (RH + 0.2) - 0.04) continue;
      const lk = this.clr(q.u - 0.15 * q.o, q.vary * 3 - 2.4, fr), hz = hzF * (1 - 0.8 * lk);
      kc.copy(q.c).multiplyScalar(q.k * q.vary);
      if (warm > 0) kc.multiply(this.tw.set(1, 1, 1).lerp(this.cWarm, warm * lk * 0.7));
      { const l = 0.3 * kc.r + 0.55 * kc.g + 0.15 * kc.b; kc.setRGB(lerp(l, kc.r, 0.75), lerp(l, kc.g, 0.75), lerp(l, kc.b, 0.75)); }
      kc.lerp(pearl, Math.min(0.95, hz)).multiplyScalar(EXPOSE);
      const sw = q.sway ? 0.01 * sway * Math.sin(t * 0.7 + q.ph) : 0;
      this.put(q.u + sw * q.len * 0.3, q.h, q.o, q.dx + sw, q.dy, q.dz, q.len, q.wid, q.slot, lerp(0.9, 0.08, ease.inOut(a)), q.al, kc);
    }
    // ---- the veil: it pours down the wall from under the picture and out over the cliff top; its left edge stirs; then
    // it is taken off from the left, each part rising and drifting away over the sea and thinning to nothing as it goes
    const top = L.rail - L.y - 0.12;
    for (const w of this.veil) {
      const pour = ret ? 1 - sm(Rr, 0.4 + 0.2 * (1 - w.d), 0.68 + 0.14 * (1 - w.d)) : sm(t, 0.25 + 0.5 * w.d, 1.35 + 0.6 * w.d);
      if (pour <= 0.002) continue;
      const q = ramp(te, liftAt(w.u), liftAt(w.u) + RISE * w.rise), qe = ease.inOut(q);
      const stir = 0.06 * Math.sin(Math.PI * ramp(t, T_STIR, T_STIR + 1.1)) * sm(-w.u, 0.55, 0.95) * (ret ? 0 : 1);
      let u = w.u + w.drift * qe * qe, o = w.o * (1 - 0.86 * qe), h = w.h + stir + 0.012 * Math.sin(w.u * 5 + t * 0.8 + w.ph) * (1 - qe) * sway + qe * (0.5 + 0.22 * w.rise);
      // (pouring: down the wall first, then out over the floor)
      u = lerp(w.u * 0.3, u, ease.in(pour)); o = lerp(0.04, o, ease.in(pour)); h = lerp(top, h, ease.out(pour));
      h = Math.min(h, top - w.wid * 0.5);
      const a = w.a * sm(pour, 0, 0.35) * (1 - sm(q, 0.45, 1));
      if (a < 0.01) continue;
      kc.copy(w.c).multiplyScalar(EXPOSE);
      this.put(u, h, o, 1, w.tilt + 0.22 * qe * Math.sin(w.ph), 0, w.len * (1 + 0.4 * qe), w.wid * (1 + 0.3 * qe), w.slot, -0.12 + 0.4 * q, a, kc);
    }
    const at = this.at; this.cards.count = this.n; this.cards.visible = this.n > 0;
    for (const key in at) at[key].needsUpdate = true;

    // ---- sound
    const v = L.voice(); v.place();
    if (!L.quiet) {
      if (!this.sea) this.sea = v.loop({ lp: 650, hp: 120 });
      const surf = 0.5 + 0.5 * Math.sin(t * 0.9);
      this.sea.set(ret ? 0.006 * (1 - Rr) : (0.005 + 0.014 * U.uLive.value * (0.7 + 0.3 * surf)) * (calm ? 0.7 : 1));
    }
    if (!ret && L.phase !== 'after') {
      this.band.play(L.t);
      if (!L.quiet && !this.told && t > T_HOUSE + 0.8) { this.told = true; L.k.say('The haze is lifting.', 3); }
    }
  },
});
