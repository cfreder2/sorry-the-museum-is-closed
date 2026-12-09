// Claude Monet, The Customs House at Varengeville (1897), Gallery 283. The word: haze.
//
// He painted this customs house on the Normandy coast four times in 1882 and four more times in 1897, each time from
// the slope above it, looking down on a small building that (the museum says) seems to grow out of the cliff. This is
// one of the second four, and the museum's note is about how it is made: he put more white into his paint, for the
// atmosphere, and in the water he scraped and wiped back the soft pale grey so that a bright green shows through it,
// with more touches of that green laid on top. A low house of rose and orange stone under a lilac roof, its shaded end
// blue-violet, one broad chimney; a ragged fence of sticks and brambles along the cliff's edge; a worn pink path; and
// all round and below it the sea, pearl grey, going up into a white horizon. Nothing in it moves but the air. So the
// word is the thing the picture is made of, haze, and the show is the haze lifting off it.
//
// Look at it and the cliff comes up out of the floor in his white: a headland with the house on its edge, growing
// course by course out of its top, and the sea spreading out from the cliff's foot, all of it under a pearly film,
// and as each part comes up, veils of the haze (long level touches, white, lilac, pale rose, thin enough to see
// through at their edges) gather low and flat over it. Then the wind off the sea takes the haze, steadily from the left: veil by veil it thins, lifts a little
// and drifts away over the water, stretching out, and where it has gone the cliff top has its colour back (the grass, the worn path, the
// fence and its tangle of brambles, the cliff's face of ochre, rose and lilac falling to the water); the house comes
// out rose and orange in the light (one low warm note as it does); and the sea below and beyond it clears: the pale
// grey breaks and the bright green under it shows in level streaks, as he scraped it, with rose light on the water,
// white crests coming in, foam at the cliff's foot, and the sea's sound coming up. While you keep looking, that is all:
// the brambles stir, the crests come in. When you stop, the haze gathers back over everything and goes back up under
// the frame, and the cliff sinks back into the floor.
//
// How it is made: three draw calls. The headland and the sea are one mesh with one shader: the headland a heightfield
// over the floor on the left half, 22 cm high and low enough to see over, its top flat where the house stands, a
// cliff face of ochre, rose and violet rock falling sheer to the sea behind it and down the middle of the piece, and a
// grass slope down to the floor only at the front and left,
// its strokes and the worn path's laid along the land; the sea lies flat at floor level round the cliff's foot and
// behind it, out over the right and the back, never curving up the wall: his turquoise grey, darker than the path
// and the haze, with a slow shading of swell across it, the green breaks and a few rose lights, and white only in
// the crests and the foam at the cliff's foot. It is solid all round the cliff's foot; its outline is lobed on every
// side, swinging in and out every 0.4 m or so, and only at the far outer edge it thins over a narrow band of short
// scattered level dabs to nothing (as in his
// picture: the house left of the middle on the edge, the sea to the right and beyond). The drop from the house to
// the water is the cliff's whole height. The sea spreads out from the cliff's foot as the cliff rises, pearled under
// the haze, and its green shows where the haze goes off it. The house, at 0.6 scale, is a second: painted faces, his
// rose and orange dabs over the lit stone, blue-violet over the shaded, lilac and rose down the roof. Everything else
// is one instanced set of marks that face you: the fence's sticks and rail, the brambles (rust, violet and green), the
// house's edges, and the haze itself, which is also painted into the sea and the house as dabs and over the
// headland as a thin pearly film.
//
// Where it reaches: the headland lies from 1.3 m left of the picture's middle to 0.1 m right and 1.32 m out; the sea
// on the floor inside 1.29 m left and right and 1.3 m out (its last dabs); the haze never higher than 0.9 m, and
// near the back low enough to lie on the floor from the look camera, never against the skirting; every veil, at rest
// and drifting, over the land or the solid sea, never over bare floor; all under
// the frame's rail at 1.21 m. Nothing is solid: the toy drives through the haze and over the cliff. Nothing else in
// Gallery 283 is alive.
//
// The sounds are the air's and the sea's: the haze coming out, a breath at its edge, the long wind that takes it, one
// low warm tone and its fifth as the light reaches the house, and the sea, louder once it is clear. No tune. With
// "Reduce motion and flashing" on (read as the show runs), the crests and the sea's shimmer go at half speed, the
// brambles' and the haze's sway is halved, and the sounds are quieter and slower to come in; nothing here flashes at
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
import { lifeFor, ease, ramp, clamp01, lerp, rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const GL = n => n.toFixed(5);
const h2 = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ax = fx * fx * (3 - 2 * fx), ay = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ax), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ax), ay); };
const fbm = (x, y) => 0.5 * vn(x, y) + 0.3 * vn(x * 2.3 + 5.1, y * 2.1 + 1.7) + 0.2 * vn(x * 5.3 + 2.2, y * 4.7 + 8.3);

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// The headland: its top HT high; the cliff's edge (RIM) runs behind it and down its right side (which turns towards
// you), and the land is in front of and to the left of that line. The sea lies flat on the floor round it and behind
// it, out to a lobed edge (seaReach from the cliff's foot), where it thins away in scattered level dabs.
const HT = 0.22, U0 = -1.25;
const RIM = [[-1.34, 0.62], [-1.2, 0.52], [-0.95, 0.5], [-0.55, 0.48], [-0.2, 0.5], [0.04, 0.58], [0.1, 0.75], [0.04, 1.0], [-0.12, 1.2], [-0.2, 1.34]];
const LAND = RIM.concat([[-0.2, 3], [-1.7, 3], [-1.7, 0.62]]);
function inside(u, o, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > o) !== (yj > o) && u < (xj - xi) * (o - yi) / (yj - yi) + xi) c = !c; } return c; }
function distPoly(u, o, P) { let d = 9; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], px = u - ax, py = o - ay, qx = bx - ax, qy = by - ay, k = clamp01((px * qx + py * qy) / (qx * qx + qy * qy)); d = Math.min(d, Math.hypot(px - qx * k, py - qy * k)); } return d; }
const rimSD = (u, o) => distPoly(u, o, RIM) * (inside(u, o, LAND) ? 1 : -1);
// The house, in its own frame: x along the ridge from the gable end (which faces the left), z out of the long front wall
// (which faces the room), y up, all scaled by HS. G is the middle of the gable's foot; its far corner is on the edge.
const G = [-0.55, 0.87], DX = [0.966, -0.259], DZ = [0.259, 0.966], HS = 0.6;
const LEN = 0.62, DEP = 0.4, EH = 0.2, RH = 0.38, OV = 0.036, BASE = HT;
const hu = (x, z) => G[0] + HS * (x * DX[0] + z * DZ[0]), ho = (x, z) => G[1] + HS * (x * DX[1] + z * DZ[1]);
const HCU = hu(LEN / 2, 0), HCO = ho(LEN / 2, 0);
// the land's height: flat round the house, a little uneven elsewhere; a steep face at the rim; slopes to the floor
const landTop = (u, o) => HT + 0.05 * (fbm(u * 1.8 + 1.3, o * 1.8 + 4.1) - 0.5) * sm(Math.hypot((u - HCU) / 0.44, (o - HCO) / 0.34), 0.95, 1.5);
const landH = (u, o) => landTop(u, o) * sm(rimSD(u, o) + 0.02 * (vn(u * 18, o * 18) - 0.5), -0.004, 0.06)
  * sm(u + 0.16 * (vn(o * 4, 2.2) - 0.5) - 0.06 * Math.sin(o * 5.1), -1.38, -0.98) * (1 - sm(o + 0.1 * (vn(u * 4, 6.1) - 0.5) + 0.04 * Math.sin(u * 3.3 + 1.0), 0.97, 1.33));
// how far the sea reaches from the cliff's foot: lobed, so its outline has no straight side anywhere
const swing = (x, k, s) => 0.5 + 0.5 * Math.sin(x * k + s + 1.6 * vn(x * 2.5 + s, s * 1.7));
const seaReach = (u, o) => 1.3 + 0.2 * fbm(u * 2.2 + 2.1, o * 2.2 + 5.3) - 0.34 * swing(Math.atan2(o - 0.75, u - 0.1), 6.5, 2.2);
// (and the band never past the piece's sides or front: a steep last term there, so a lobe reaching it is only clipped
// at its tip)
const seaLim = (u, o) => Math.min((1.29 - Math.abs(u)) * 3 - 0.22, (lerp(1.4, 1.31, sm(u, 0.1, 0.4)) - o) * 3 - 0.22);
const seaEdge = (u, o) => Math.min(1.13 - Math.abs(u) - 0.3 * swing(o, 7.5, 1.3),
  (o - 0.08 - 0.07 * swing(u, 7.0, 3.1)) * 2.5 - 0.22,
  1.14 - o - 0.3 * swing(u, 7.0, 0.4) * sm(u, 0.15, 0.5) + 0.1 * (1 - sm(u, 0.05, 0.4)),
  seaReach(u, o) - Math.max(0, -rimSD(u, o)), seaLim(u, o));
// the haze's ceiling: under the picture's sightline from the floor in front of it (the toy's eye), so from down there
// it never stands in front of the canvas, and lower out to the sides (the same from low down at either side)
const hazeCap = (u, o) => Math.min(0.16 + 0.6 * (1.7 - o), lerp(0.9, 0.66, sm(Math.abs(u), 0.5, 0.9)));
// the path, worn pink, from the doors down the slope towards you; the fence just in from the cliff's edge
const PATH = [[-0.39, 1.0], [-0.39, 1.08], [-0.37, 1.17], [-0.35, 1.26], [-0.34, 1.34]];
const FENCE = [[-0.1, 0.56], [0.0, 0.63], [0.03, 0.77], [-0.03, 0.99], [-0.17, 1.2]];
// ---------------------------------------------------------------- the clock
// The haze pours out and the cliff rises in it; from T_LIFT the wind takes it off, steadily from the left (PEEL seconds a
// metre), each part going in RISE seconds; where it has gone the cliff top has its colour and the water its green.
const T_LIFT = 1.1, PEEL = 0.95, RISE = 1.3;
const liftAt = u => T_LIFT + (u - U0) * PEEL;                // when the haze over u starts to go
const front = t => (t - T_LIFT - 0.3) / PEEL + U0;            // the line (in u) the ground is clear to, at t
const T_HOUSE = liftAt(HCU) + 0.4, T_CLEAR = liftAt(1.2) + RISE;
const SOFT = 0, DRAG = 1, TWIG = 3, BRAM = 4, HAZE = 8;      // (brambles: 4, 5)
const NC = 360;
const EXPOSE = 0.72;      // (his values: the gallery's tone lifts unlit paint, and this keeps it at the picture's own)

const glslPoly = (P, name) => `float ${name}(vec2 p) { float d = 9.0; ${P.slice(0, -1).map((a, i) => `d = min(d, seg(p, vec2(${GL(a[0])}, ${GL(a[1])}), vec2(${GL(P[i + 1][0])}, ${GL(P[i + 1][1])})));`).join(' ')} return d; }`;

// The shared GLSL: the light on the cliff top, and the haze, which is his dabs: a texture of short touches of white,
// lilac, rose and green, laid every way, each with its own number in the alpha; as the haze thins, the touches go one by
// one (the lowest numbers first), so it is always broken brushwork and never a smear.
const COMMON = `
uniform float uT, uHazeW, uHazeF, uFront, uFrontS, uWarm, uExpose; uniform vec3 cPearl, cWarm; uniform sampler2D tHaze;
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float blot(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return exp(-dot(q, q)); }
${glslPoly(PATH, 'dPath')}
${glslPoly(FENCE, 'dFence')}
${glslPoly(RIM, 'dRim')}
// his colour is many small touches that come to a grey at a distance: so the paint is held near its own grey
vec3 greyed(vec3 c, float k) { return mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, k); }
// how clear it is at u, now the haze's edge has gone as far as f: raggedly, by the paint's own strokes (n)
float clr(float u, float n, float f) { return smoothstep(-0.05, 0.32, f - u + (n - 0.6) * 0.3); }
float hz1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vno(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hz1(i), hz1(i + vec2(1.0, 0.0)), f.x), mix(hz1(i + vec2(0.0, 1.0)), hz1(i + vec2(1.0, 1.0)), f.x), f.y); }
// the haze lies in a cloud, not a sheet: thick in places, thin in others, its edge wandering as it drifts
float cloud(vec2 w) { vec2 dr = vec2(uT * 0.05, uT * 0.013); float n = 0.62 * vno(w * 1.7 + dr) + 0.38 * vno(w * 3.9 - dr * 1.3 + 7.0);
  return smoothstep(0.28, 0.62, n + 0.3 * (1.0 - length(w / vec2(1.25, 1.1)))); }
float hazeD(vec2 uo, float n) { return uHazeF * (1.0 - clr(uo.x - 0.15 * uo.y, n, uFront)) * cloud(uo); }
vec3 hazeOver(vec3 c, vec2 q, float dens) {
  vec2 dr = vec2(uT * 0.004, uT * 0.0015);
  vec4 a = texture2D(tHaze, q + dr), b = texture2D(tHaze, q * 1.73 + vec2(0.37, 0.61) - dr * 1.4);
  float th = 1.0 - dens * 0.62;
  c = mix(c, a.rgb, smoothstep(th - 0.06, th + 0.16, a.a) * 0.55);
  c = mix(c, b.rgb, smoothstep(th + 0.04, th + 0.24, b.a) * 0.4);
  return mix(c, cPearl, 0.36 * dens);
}
// (on the headland the haze is a film, no dabs: dabs laid in the ground's own coordinates stream down its slope)
vec3 hazeFilm(vec3 c, float dens, float n) { return mix(c, cPearl * (0.96 + 0.08 * n), clamp(dens * (0.6 + 0.3 * n), 0.0, 0.82)); }
`;

// ---------------------------------------------------------------- his touches: a sheet of marks for the cards
function blur(A, W, H, r, passes) {
  const B = new Float32Array(W * H), n = 2 * r + 1, cl = (v, m) => (v < 0 ? 0 : v > m ? m : v);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < H; y++) { let s = 0; for (let k = -r; k <= r; k++) s += A[y * W + cl(k, W - 1)]; for (let x = 0; x < W; x++) { B[y * W + x] = s / n; s += A[y * W + cl(x + r + 1, W - 1)] - A[y * W + cl(x - r, W - 1)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += B[cl(k, H - 1) * W + x]; for (let y = 0; y < H; y++) { A[y * W + x] = s / n; s += B[cl(y + r + 1, H - 1) * W + x] - B[cl(y - r, H - 1) * W + x]; } }
  }
  return A;
}
function* markAtlas(rand) {
  const W = 1024, H = 512, CW = 128, CHH = 256;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cl = mk(), ca = mk(), gl = cl.getContext('2d', { willReadFrequently: true }), ga = ca.getContext('2d', { willReadFrequently: true });
  gl.fillStyle = 'rgb(128,128,128)'; gl.fillRect(0, 0, W, H); ga.fillStyle = '#000'; ga.fillRect(0, 0, W, H);
  ga.globalCompositeOperation = 'lighten';
  const R = (a = 0, b = 1) => a + (b - a) * rand();
  const cell = (i, asp, f, wide = 1) => { const x = (i % 8) * CW, y = Math.floor(i / 8) * CHH; for (const g of [gl, ga]) { g.save(); g.beginPath(); g.rect(x + 12, y + 12, CW - 24, CHH - 24); g.clip(); g.translate(x + CW / 2, y + CHH / 2); g.scale(wide, 2 / asp); } f(52 * asp); gl.restore(); ga.restore(); };
  const grey = v => { v = Math.round(Math.max(0, Math.min(255, v))); return `rgb(${v},${v},${v})`; };
  const touch = (x0, y0, x1, y1, w, v, al = 1) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * al)]]) { g.strokeStyle = st; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (let k = 0; k < 4; k++) { const s = R(-0.4, 0.4) * w, a = R(0, 0.3), b = R(0.7, 1); gl.strokeStyle = grey(v + R(-38, 46)); gl.lineWidth = w * R(0.14, 0.28); gl.beginPath(); gl.moveTo(x0 + dx * a + nx * s, y0 + dy * a + ny * s); gl.lineTo(x0 + dx * b + nx * s, y0 + dy * b + ny * s); gl.stroke(); }
  };
  // brambles, as he lays them on the fence: thin scratched strokes every way, mostly upright and leaning, open, with
  // the light on the upper ones (no heavy dark lump under them: the colour is the card's own)
  const bramble = (Y, n) => {
    for (let i = 0; i < n; i++) {
      const cx = R(-26, 26), cy = R(-Y * 0.72, Y * 0.72), a = (R() < 0.7 ? Math.PI / 2 + R(-0.8, 0.8) : R(0, TAU)), l = R(12, 28), w = R(3.5, 7);
      touch(cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 2, cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 2, w, 120 + 80 * clamp01(0.5 - cy / (Y * 1.6)) + R(-24, 30), R(0.7, 1));
    }
  };
  yield;
  cell(SOFT, 1.6, Y => { touch(0, Y * 0.5, 0, -Y * 0.5, 58, 132); touch(-12, Y * 0.36, -9, -Y * 0.46, 26, 164, 0.9); touch(15, Y * 0.45, 14, -Y * 0.2, 22, 104, 0.9); }, 1.15);
  yield;
  cell(DRAG, 5, Y => {
    touch(0, Y * 0.86, 0, -Y * 0.86, 40, 128);
    for (let i = 0; i < 8; i++) { const x = R(-16, 16); gl.strokeStyle = grey(128 + R(-50, 60)); gl.lineWidth = R(4, 8); gl.lineCap = 'round'; gl.beginPath(); gl.moveTo(x, Y * R(0.3, 0.85)); gl.lineTo(x * 0.6, -Y * R(0.3, 0.86)); gl.stroke(); }
  }, 1.4);
  // a stick of the fence: thin, a little crooked
  yield;
  cell(TWIG, 5, Y => { let x = R(-3, 3); for (let k = 0; k < 4; k++) { const y0 = Y * (0.9 - k * 0.45), y1 = Y * (0.9 - (k + 1) * 0.45), x1 = x + R(-4, 4); touch(x, y0, x1, y1, R(7, 10), R(110, 170), 1); x = x1; } }, 1.0);
  yield;
  cell(BRAM, 1.3, Y => bramble(Y, 34), 1.15);
  yield;
  cell(BRAM + 1, 1.6, Y => bramble(Y, 24), 1.1);
  // 8: haze: a veil, long level touches laid side by side along the card (its length is the cell's height), thick
  // in the middle and thinning to nothing at the ends and the edges, then softened, so it lies on the land as a
  // translucent film and never as a puff or a blossom
  yield;
  cell(HAZE, 3.4, Y => {
    for (let i = 0; i < 90; i++) {
      const g = (R() + R() + R()) / 1.5 - 1, x = g * 24, y = R(-0.72, 0.72) * Y, e = Math.max(Math.abs(g), Math.abs(y / Y) / 0.8), a = Math.PI / 2 + R(-0.1, 0.1), l = R(40, 90), w = R(8, 15);
      touch(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, w, R(175, 210), R(0.3, 0.6) * (1 - e * e));
    }
  }, 1.0);
  yield; const c = gl.getImageData(0, 0, W, H).data; yield; const d = ga.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4); yield;
  const A = new Float32Array(W * H), V = new Float32Array(W * H); for (let i = 0; i < W * H; i++) { A[i] = d[i * 4]; V[i] = c[i * 4]; }
  yield; blur(A, W, H, 1, 1); yield; blur(A, W, H, 1, 1); yield; blur(V, W, H, 1, 1); yield; blur(V, W, H, 1, 1); yield;
  { const i = SOFT, x0 = (i % 8) * CW, y0 = Math.floor(i / 8) * CHH, T = new Float32Array(CW * CHH);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) T[y * CW + x] = A[(y0 + y) * W + x0 + x];
    blur(T, CW, CHH, 6, 3);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) A[(y0 + y) * W + x0 + x] = T[y * CW + x]; }
  { const i = HAZE, x0 = (i % 8) * CW, y0 = Math.floor(i / 8) * CHH, T = new Float32Array(CW * CHH);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) T[y * CW + x] = A[(y0 + y) * W + x0 + x];
    blur(T, CW, CHH, 4, 2);
    for (let y = 0; y < CHH; y++) for (let x = 0; x < CW; x++) A[(y0 + y) * W + x0 + x] = T[y * CW + x]; }
  yield;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x === 0 && y % 24 === 23) yield;
    const i = y * W + x, n = 0.6 + 0.4 * (0.66 * vn(x / 9, y / 9) + 0.34 * vn(x / 3.7 + 7, y / 3.7 + 3));
    out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = Math.round(V[i]); out[i * 4 + 3] = Math.round(A[i] * n);
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
// A brush texture gone soft at the stroke edges (it still tiles; its alpha, the strokes' numbers, is kept).
function* softenG(t, r, passes = 2) {
  const W = t.image.width, H = t.image.height, d = t.image.data, a = new Float32Array(W * H), b = new Float32Array(W * H), n = 2 * r + 1;
  for (let ch = 0; ch < 3; ch++) {
    for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + ch];
    for (let p = 0; p < passes; p++) {
      yield;
      for (let y = 0; y < H; y++) { let s = 0; for (let k = -r; k <= r; k++) s += a[y * W + ((k + W) % W)]; for (let x = 0; x < W; x++) { b[y * W + x] = s / n; s += a[y * W + ((x + r + 1) % W)] - a[y * W + ((x - r + W) % W)]; } }
      yield;
      for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += b[((k + H) % H) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[((y + r + 1) % H) * W + x] - b[((y - r + H) % H) * W + x]; } }
    }
    for (let i = 0; i < W * H; i++) d[i * 4 + ch] = a[i];
  }
  t.needsUpdate = true; return t;
}

// brush.js's strokes(), the same touches in the same order (so the very same sheet), laid a few at a time: the whole
// build runs between frames (see build), and a sheet of 2600 touches at once would stall the game
function* strokesG({ size = 512, base = '#777', n = 2400, colors = [['#999', 1]], len = [10, 26], width = [3, 7], angle = () => 0, bend = 0.25, seed = 1, lift = 0.16 } = {}) {
  const W = size, H = size, rand = rng(seed);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  const iv = document.createElement('canvas'); iv.width = W; iv.height = H; const gi = iv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  gi.fillStyle = 'rgb(90,90,90)'; gi.fillRect(0, 0, W, H);
  let total = 0; for (const c of colors) total += c[1];
  const pick = () => { let r = rand() * total; for (const c of colors) if ((r -= c[1]) <= 0) return c[0]; return colors[0][0]; };
  const light = new THREE.Color(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    if (i % 60 === 59) { g.getImageData(0, 0, 1, 1); gi.getImageData(0, 0, 1, 1); yield; }      // (a one-pixel read makes the canvas lay what it has, so the work is done here, a slice at a time, not all at the end)
    const x = rand() * W, y = rand() * H, a = angle(x / W, y / H, rand), l = len[0] + rand() * (len[1] - len[0]), w = width[0] + rand() * (width[1] - width[0]);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (rand() - 0.5) * bend * l, mx = -Math.sin(a) * b, my = Math.cos(a) * b;
    col.set(pick()); light.copy(col).lerp(new THREE.Color(1, 1, 1), 0.35);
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
  yield; const c = g.getImageData(0, 0, W, H).data; yield; const d = gi.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4); yield;
  for (let i = 0; i < W * H * 4; i += 4) { if (i % (W * 4 * 128) === 0 && i) yield; out[i] = c[i]; out[i + 1] = c[i + 1]; out[i + 2] = c[i + 2]; out[i + 3] = d[i]; }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

lifeFor(16542, {
  title: /^The Customs House at Varengeville/,
  word: 'haze',
  stage: { out: 1.3, half: 1.2, cam: { dist: 2.2, height: 1.45, side: 0.5, fov: 58, lookU: 0.0, lookOut: 0.55, lookH: 0.7, floorOut: 1.15 } },
  wake: 2, ret: 2.1,

  // The build is long (about 0.4 s at full speed, 1.5 s on a slow phone), and the kit runs it when the toy comes into
  // the next room. So it is done a little at a time, in slices between frames, from there; a look that comes before it
  // is done waits for it, the picture still (see start and update); only a test finishes it at once (finish()).
  build(L) {
    this.done = false; this.stepMs = [];
    const job = this.job = this.make(L);
    // (a slice is about 4 ms, or an eighth of the frame on a slow device, where the frames themselves take 50-100 ms and
    // only one slice fits between two of them; while a look is waiting for it, and the picture is still, two thirds of
    // the frame, at least 10 ms)
    let end = 0, frame = 16;
    const step = () => {
      if (this.job !== job || this.done) return;                  // (let go while it was being built)
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = this.hurry ? Math.max(10, frame * 0.65) : Math.min(12, Math.max(4, frame * 0.12));
      let r; do r = job.next(); while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); this.stepMs.push(end - t0);
      if (r.done) this.finished(L); else next();
    };
    // (the next slice as the next task, not a timer: nested timers wait at least 4 ms, so half of every idle stretch
    // would go unused; the browser still draws its frames between the slices)
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    next();
  },
  // done: hidden, and its shaders made ready off the main thread where the browser can (as the kit does after a build)
  finished(L) {
    this.done = true; this.ready = true; this.hideAll();
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && r.compileAsync && G.camera && L.group) {
      const was = [L.group.visible, this.ground.visible, this.house.visible, this.cards.visible];
      L.group.visible = this.ground.visible = this.house.visible = this.cards.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }      // (a show waits for its shaders too: drawn before they are ready, they would compile in its first frame)
      [L.group.visible, this.ground.visible, this.house.visible, this.cards.visible] = was;
    }
  },
  *make(L) {
    const P = L.pal, col = (h, a = 0.15) => P.near(h, a), css = (h, a = 0.08) => col(h, a).getStyle();
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.O = L.floor(0, 0); this.calm = false; this.k0 = null; this.rise = 0;
    this.TOP = Math.min(1.0, L.rail - L.y - 0.12);
    this.cPearl = col('#b4adb7', 0.1); this.cWarm = new THREE.Color(1.08, 0.96, 0.97);
    // the haze's dabs: white, lilac, pale rose and a little green, short and laid every way, more of them level
    const haze = yield* strokesG({
      size: 256, seed: 16548, n: 950, len: [12, 26], width: [7, 12], bend: 0.35, lift: 0.1, base: css('#b0aab4', 0.05),
      colors: [['#b2acb6', 3], ['#aaa8b6', 2], ['#aea0ba', 2], ['#bba4aa', 1.6], ['#a4b4aa', 1.2], ['#bebaba', 1]].map(([c, w]) => [css(c, 0.05), w]),
      angle: (x, y, r) => (r() < 0.55 ? (r() - 0.5) * 0.9 : r() * TAU),
    });
    this.U = {
      uT: { value: 0 }, uHazeW: { value: 0.8 }, uHazeF: { value: 0.7 }, uFront: { value: -9 }, uFrontS: { value: -9 }, uWarm: { value: 0 },
      cPearl: { value: this.cPearl }, cWarm: { value: this.cWarm }, uExpose: { value: EXPOSE }, uGrow: { value: 0 }, uLive: { value: 0 }, uTouch: { value: 0 }, uHouse: { value: 0 },
      uRise: { value: 0 }, tHaze: { value: haze },
    };
    yield* this.buildGround(L, col, css); yield* this.buildHouse(L, col); yield* this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
  },

  // ---------------------------------------------------------------- the headland, and the sea round it and beyond it
  *buildGround(L, col, css) {
    const pos = [], uo = [], hs = [], qq = [], ww = [], rr = [], v = new THREE.Vector3(), idx = [];
    // the sea first (the land is drawn over it): flat on the floor round the headland and behind it, its edge broken
    // into dabs that thin into the floor. aUO: u, o, 1; aHS: how far in from its edge it is, and how far from the cliff
    { const NU = 66, NO = 36, b0 = pos.length / 3, E = [];
      for (let j = 0; j <= NO; j++) for (let i = 0; i <= NU; i++) {
        if (i === 0 && j % 5 === 4) yield;
        const u = lerp(-1.3, 1.3, i / NU), o = lerp(0.03, 1.4, j / NO), ed = seaEdge(u, o);
        L.floor(u, o, v); v.y += 0.006; pos.push(v.x, v.y, v.z); uo.push(u, o, 1); hs.push(ed, Math.max(0, -rimSD(u, o))); qq.push(u, o); ww.push(landH(u, o)); rr.push(0); E.push([ed, landH(u, o)]);
      }
      for (let j = 0; j < NO; j++) for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, q = [a, a + 1, a + NU + 1, a + NU + 2];
        if (Math.max(...q.map(k => E[k][0])) < -0.24 || Math.min(...q.map(k => E[k][1])) > 0.06) continue;      // (beyond its edge, or well under the land: it fades out under the land's edge in the shader)
        idx.push(b0 + q[0], b0 + q[2], b0 + q[1], b0 + q[1], b0 + q[2], b0 + q[3]);
      } }
    // the headland: a heightfield over the floor, rows from the wall outwards (so the near ones are drawn last). Its paint
    // lies where its surface unrolls: along each row and each column the way is measured over the ground, from the
    // house outwards, so a touch on a slope is as long as one on the top and lies the way the slope goes
    { const NU = 96, NO = 50, U0g = -1.3, U1g = 0.3, O0g = 0.1, O1g = 1.32, b0 = pos.length / 3, H = [], e = 0.01;
      const UU = i => lerp(U0g, U1g, i / NU), OO = j => lerp(O0g, O1g, j / NO);
      for (let j = 0; j <= NO; j++) { if (j % 6 === 5) yield; for (let i = 0; i <= NU; i++) H.push(landH(UU(i), OO(j))); }
      const at = (i, j) => H[j * (NU + 1) + i];
      const iC = Math.round((HCU - U0g) / (U1g - U0g) * NU), jC = Math.round((HCO - O0g) / (O1g - O0g) * NO);
      const SU = new Float32Array(H.length), SO = new Float32Array(H.length);
      for (let j = 0; j <= NO; j++) {
        SU[j * (NU + 1) + iC] = UU(iC);
        for (let i = iC + 1; i <= NU; i++) SU[j * (NU + 1) + i] = SU[j * (NU + 1) + i - 1] + Math.hypot(UU(i) - UU(i - 1), at(i, j) - at(i - 1, j));
        for (let i = iC - 1; i >= 0; i--) SU[j * (NU + 1) + i] = SU[j * (NU + 1) + i + 1] - Math.hypot(UU(i + 1) - UU(i), at(i + 1, j) - at(i, j));
      }
      for (let i = 0; i <= NU; i++) {
        SO[jC * (NU + 1) + i] = OO(jC);
        for (let j = jC + 1; j <= NO; j++) SO[j * (NU + 1) + i] = SO[(j - 1) * (NU + 1) + i] + Math.hypot(OO(j) - OO(j - 1), at(i, j) - at(i, j - 1));
        for (let j = jC - 1; j >= 0; j--) SO[j * (NU + 1) + i] = SO[(j + 1) * (NU + 1) + i] - Math.hypot(OO(j + 1) - OO(j), at(i, j + 1) - at(i, j));
      }
      for (let j = 0; j <= NO; j++) for (let i = 0; i <= NU; i++) {
        if (i === 0 && j % 2 === 1) yield;
        const u = UU(i), o = OO(j), h = at(i, j), k = j * (NU + 1) + i;
        const gu = (landH(u + e, o) - landH(u - e, o)) / (2 * e), go = (landH(u, o + e) - landH(u, o - e)) / (2 * e), st = Math.hypot(gu, go);
        L.floor(u, o, v); v.y += h + 0.004; pos.push(v.x, v.y, v.z); uo.push(u, o, 0); hs.push(h, st);
        qq.push(SU[k], SO[k]); ww.push(sm(st, 0.2, 0.8) * Math.abs(gu) / (Math.abs(gu) + Math.abs(go) + 1e-6)); rr.push(sm(st, 1.4, 2.6) * (1 - sm(rimSD(u, o), 0.07, 0.12)));
      }
      for (let j = 0; j < NO; j++) for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        if (Math.max(H[a], H[b], H[c], H[d]) < 0.002) continue;
        idx.push(b0 + a, b0 + c, b0 + b, b0 + b, b0 + c, b0 + d);
      } }
    // a skirt of his grass against the foot of the house's walls, ragged at its top (it covers the gallery's own pool
    // of light where it would otherwise land on the house's lowest row)
    { const e = 0.003, ring = [[-e, DEP / 2 + e], [LEN + e, DEP / 2 + e], [LEN + e, -DEP / 2 - e], [-e, -DEP / 2 - e]];
      ring.forEach((a, i) => {
        const c = ring[(i + 1) % ring.length], b = pos.length / 3;
        for (const [q, t] of [[a, 0], [c, 0], [a, 1], [c, 1]]) { const uu = hu(q[0], q[1]), oo = ho(q[0], q[1]); L.floor(uu, oo, v); v.y += BASE - 0.004 + t * 0.045; pos.push(v.x, v.y, v.z); uo.push(uu, oo, 2 + t); hs.push(BASE, 0); qq.push(uu, oo); ww.push(0); rr.push(0); }
        idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
      }); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aUO', new THREE.Float32BufferAttribute(uo, 3)); g.setAttribute('aHS', new THREE.Float32BufferAttribute(hs, 2)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(qq, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(ww, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(rr, 1)); g.setIndex(idx);
    // his grass, 1897: long touches of teal and sea green laid down the slope, a little lilac and rose through them;
    // one sheet laid one way and one the other, for the ground that falls towards you and the ground that falls aside
    const gcol = [['#5c8468', 3], ['#6a9372', 3], ['#7da583', 1.4], ['#4b6d5e', 2], ['#8d9470', 1.4], ['#9b89a5', 0.8], ['#b58f9c', 0.5], ['#7d7390', 0.6], ['#5f9488', 1.2]].map(([c, w]) => [css(c, 0.15), w]);
    // (on a phone, LOWMEM, the three big sheets are half the size, their touches half as long and wide and a quarter as
    // many: the same paint at the distance it is seen, and a quarter of the work)
    const HF = LOWMEM ? 0.5 : 1, half = o => (HF === 1 ? o : Object.assign(o, { size: o.size * HF, n: Math.round(o.n * HF * HF), len: o.len.map(x => x * HF), width: o.width.map(x => x * HF) }));
    const grass = yield* softenG(yield* strokesG(half({ size: 512, seed: 16542, n: 2600, len: [20, 48], width: [5, 10], bend: 0.3, lift: 0.1, base: css('#64806a', 0.15), colors: gcol,
      angle: (x, y, r) => Math.PI / 2 + (r() - 0.5) * 0.7 })), 1);
    const grassU = yield* softenG(yield* strokesG(half({ size: 512, seed: 16553, n: 2600, len: [20, 48], width: [5, 10], bend: 0.3, lift: 0.1, base: css('#64806a', 0.15), colors: gcol,
      angle: (x, y, r) => (r() - 0.5) * 0.7 })), 1);
    // the worn path: rose and lilac and a little ochre, dragged the way it goes down
    const path = yield* softenG(yield* strokesG({
      size: 256, seed: 16543, n: 700, len: [16, 44], width: [6, 13], bend: 0.3, lift: 0.12, base: css('#b89ba3', 0.15),
      colors: [['#c4a2a8', 3], ['#b18c9a', 3], ['#d2b2ae', 2], ['#a28da4', 1.5], ['#c7a98f', 1], ['#9aa58f', 0.7]].map(([c, w]) => [css(c, 0.15), w]),
      angle: (x, y, r) => Math.PI / 2 + (r() - 0.5) * 0.5,
    }), 1);
    // the cliff's face: ochre, rose and lilac earth with green through it, dragged down the fall
    const rock = yield* softenG(yield* strokesG({
      size: 256, seed: 16551, n: 900, len: [14, 36], width: [6, 12], bend: 0.3, lift: 0.14, base: css('#a88a86'),
      colors: [['#c29a88', 3], ['#b98a92', 2.4], ['#c8a87a', 1.6], ['#9c8aa8', 2], ['#7f907a', 1.3], ['#8a6f80', 1.2], ['#d0b4a0', 0.8]].map(([c, w]) => [css(c), w]),
      angle: (x, y, r) => Math.PI / 2 + (r() - 0.5) * 0.9,
    }), 1);
    // his sea: level touches of pale grey with a little green and lilac, and white loaded into all of it
    const sea = yield* softenG(yield* strokesG(half({
      size: 512, seed: 16544, n: 3000, len: [18, 56], width: [5, 12], bend: 0.15, lift: 0.14, base: css('#94a6ac'),
      colors: [['#8ea2ae', 3], ['#9cacb4', 3], ['#859aa4', 2.4], ['#9a9cb2', 1.2], ['#8eaebb', 1.6], ['#a29aae', 0.8], ['#b4bcc0', 0.9]].map(([c, w]) => [css(c), w]),
      angle: (x, y, r) => 0.03 * Math.sin(y * TAU) + (r() - 0.5) * 0.12,
    })), 1);
    // the green under it, which the knife finds
    const under = yield* softenG(yield* strokesG({
      size: 256, seed: 16545, n: 520, len: [24, 80], width: [5, 11], bend: 0.1, lift: 0.18, base: css('#86c9b2', 0.05),
      colors: [['#7fc7ad', 3], ['#95d3bd', 2.4], ['#6bb89e', 2], ['#a9dcc8', 1], ['#7db59c', 1]].map(([c, w]) => [css(c, 0.05), w]),
      angle: (x, y, r) => (r() - 0.5) * 0.1,
    }), 1);
    // the white of the crests and the foam, and his green touches laid on top: on black, so the colour is the mark
    const crest = yield* strokesG({ size: 256, seed: 16546, n: 150, len: [10, 26], width: [3, 5], bend: 0.3, lift: 0, base: '#000', colors: [['#f2f1ec', 3], ['#e4ece8', 2], ['#f0e8e6', 1]], angle: (x, y, r) => (r() - 0.5) * 0.2 });
    const touch = yield* strokesG({ size: 256, seed: 16547, n: 70, len: [8, 18], width: [4, 7], bend: 0.4, lift: 0.1, base: '#000', colors: [['#7fcdb0', 3], ['#95d6bd', 2], ['#6cbf9f', 1.4]], angle: (x, y, r) => (r() - 0.5) * 0.5 });
    const u = this.gu = Object.assign({}, this.U, { tGrass: { value: grass }, tGrassU: { value: grassU }, tPath: { value: path }, tRock: { value: rock }, tSea: { value: sea }, tUnder: { value: under }, tCrest: { value: crest }, tTouch: { value: touch },
      cHorizon: { value: col('#b2aab8', 0.1) }, cAqua: { value: col('#6a9ab4', 0.1) }, cDeep: { value: col('#66859a', 0.1) }, cRose: { value: col('#cfa6b0', 0.1) }, cShade: { value: col('#3f5f5c', 0.1) }, cBram: { value: col('#7a5c66', 0.1) }, uTop: { value: this.TOP } });
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aUO; attribute vec2 aHS; attribute vec2 aQ; attribute float aW; attribute float aR; varying vec3 vUO; varying vec2 vHS; varying vec2 vQ; varying float vW; varying float vR; uniform float uRise;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUO = aUO; vHS = aHS; vQ = aQ; vW = aW; vR = aR; if (aUO.z < 0.5 || aUO.z > 1.5) transformed.y -= aHS.x * (1.0 - uRise);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGrow, uLive, uTouch, uTop, uRise, uHouse; uniform sampler2D tGrass, tGrassU, tPath, tRock, tSea, tUnder, tCrest, tTouch; uniform vec3 cHorizon, cAqua, cDeep, cRose, cShade, cBram;
varying vec3 vUO; varying vec2 vHS; varying vec2 vQ; varying float vW; varying float vR; vec3 hCol; float hA;
${COMMON}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
if (vUO.z < 0.5 || vUO.z > 1.5) {
  // ---- the headland
  vec2 p = vUO.xy, pq = vQ; float hh = vHS.x, st = vHS.y;
  // (his grass laid down the slope: the sheet laid towards you where the ground falls towards you, the other where it
  // falls aside; one size of touch, and a slow change of tone over it so no tile shows)
  vec4 tgV = texture2D(tGrass, pq / vec2(0.7, 0.8) + vec2(0.13, 0.07)), tgU = texture2D(tGrassU, pq / vec2(0.8, 0.7) + vec2(0.41, 0.33));
  vec4 tg = mix(tgV, tgU, vW), tg2 = tg, tp = texture2D(tPath, pq / vec2(0.42, 0.5) + vec2(0.3, 0.1));
  float sk = vUO.z - 2.0, blade = 0.0;
  if (sk > -0.5) { float sa = p.x * 0.9 + p.y * 0.44; blade = 0.62 * texture2D(tGrass, vec2(0.37 + sk * 0.07, sa / 0.3)).a + 0.38 * texture2D(tGrass, vec2(0.81 + sk * 0.05, sa / 0.09)).a; }
  float r = length(vec2(p.x * 0.55, p.y)) / 1.1;
  hA = smoothstep(-0.02, 0.07, uGrow * 1.6 - 0.25 - r + (tg.a - 0.66) * 0.3 + (tg2.a - 0.66) * 0.12);
  hA *= smoothstep(0.002, 0.012, hh + (tg.a - 0.66) * 0.06 + (tg2.a - 0.66) * 0.03);
  if (sk > -0.5) hA *= (1.0 - smoothstep(-0.14, 0.14, sk - 0.2 - 0.8 * blade)) * smoothstep(0.15, 0.6, uHouse);      // (the skirt grows with the house)
  if (hA < 0.01) discard;
  vec3 c = tg.rgb * (0.92 + 0.16 * tg.a) * (0.9 + 0.2 * vno(p * 2.3 + 1.7));
  c = mix(c, c * vec3(0.94, 1.04, 0.98), 0.5 * vno(p * 1.1 + 5.0));
  // darker and greener close round the house; rust and violet under the fence
  c = mix(c, cShade * (0.8 + 0.5 * tg.r), 0.45 * blot(p, vec2(${GL(HCU)}, ${GL(HCO)}), vec2(0.4, 0.3)));
  float df = dFence(p);
  c = mix(c, cBram * (0.85 + 0.5 * tg2.r), 0.32 * (1.0 - smoothstep(0.02, 0.09, df)));
  // the path
  float dp = dPath(p), pw = mix(0.06, 0.13, smoothstep(0.95, 1.3, p.y));
  float path = 1.0 - smoothstep(0.55, 1.3, dp / pw + (tp.a - 0.6) * 0.9 + (tg.a - 0.62) * 1.1);     // (its edges break into the grass)
  path = max(path, 0.85 * (1.0 - smoothstep(0.5, 1.2, length((p - vec2(${GL(hu(0.27, 0.27))}, ${GL(ho(0.27, 0.27))})) / vec2(0.2, 0.09)) + (tp.a - 0.6) * 0.6)));
  c = mix(c, tp.rgb * (0.9 + 0.2 * tg.a), path * 0.92);
  // the cliff's face: his earth down the fall, darker towards the water
  vec4 tr = texture2D(tRock, pq / vec2(0.36, 0.3) + vec2(0.17, 0.4));
  float rk = smoothstep(0.3, 0.7, vR + (tr.a - 0.6) * 0.5) * step(sk, -0.5);
  c = mix(c, tr.rgb * mix(0.7, 1.02, smoothstep(0.0, 0.18, hh)), rk);
  if (sk > -0.5) c *= 0.72 + 0.4 * sk;
  // the light, from the house outwards: the rose comes up in the path, the face and the stone, the greens clear
  float lk = clr(p.x - 0.15 * p.y, tg.a, uFront);
  c *= mix(vec3(1.0), cWarm, uWarm * lk * (0.5 + 0.5 * max(path, rk)));
  c = mix(c, c * 1.08 + vec3(0.0, 0.025, 0.012), uWarm * lk * (1.0 - max(path, rk)) * 0.6);
  c = greyed(c, 0.82);
  // the haze over all of it, as his dabs
  c = hazeFilm(c, hazeD(p, tg.a), vno(p * 3.1 + vec2(uT * 0.04, 0.0)));
  hCol = c;
} else {
  // ---- his sea, far below the cliff: flat round its foot, behind it and out to the right, solid to its lobed edge and
  // thinning there to a few of his touches; the cliff's foot is where it works hardest
  vec2 p = vUO.xy; float ed = vHS.x, dr = vHS.y;
  vec4 ts = texture2D(tSea, p / vec2(0.95, 0.42)), ts2 = texture2D(tSea, p / vec2(0.46, 0.19) + vec2(0.31, 0.17));
  // (a narrow band at the outer edge where there are fewer and fewer of his level touches, each whole)
  // (there his touches are shorter, so from low down they never fan out like a combed fringe)
  vec4 tsb = texture2D(tSea, p / vec2(0.34, 0.42) + vec2(0.53, 0.29));
  float dens = smoothstep(-0.22, 0.03, ed + (ts2.a - 0.6) * 0.1), th = 1.1 - dens * 0.95;
  float sh = smoothstep(th, th + 0.03, dens > 0.97 ? ts.a : tsb.a);
  // it spreads out from the cliff's foot as the cliff rises
  float come = smoothstep(0.0, 0.12, uRise * uRise * uRise * 1.3 - dr * 0.95 - 0.06 + (ts2.a - 0.6) * 0.15);
  hA = sh * come * (0.35 + 0.65 * uRise);
  // (it fades out under the land's foot, smoothly, so no edge of the mesh shows before the land has grown over it)
  hA *= 1.0 - smoothstep(0.004, 0.03, vW);
  // (while the haze is on it, its edge is soft: the fog's edge, not the water's)
  float cs0 = clr(p.x, 0.6 * ts.a + 0.4 * ts2.a, uFrontS);
  hA *= mix(1.0, smoothstep(-0.02, 0.3, ed + (ts2.a - 0.6) * 0.2), (1.0 - cs0) * min(1.0, uHazeW * 1.25));
  if (hA < 0.01) discard;
  float far = smoothstep(0.08, 0.8, dr);
  vec3 c = mix(ts.rgb, ts2.rgb, 0.4);
  c = mix(c, cAqua * (0.84 + 0.26 * ts2.r), 0.35 + 0.25 * (1.0 - far));
  c = mix(c, cDeep * (0.9 + 0.2 * ts.r), 0.25 * smoothstep(0.2, 1.0, p.x) + 0.2 * far);
  // the swell: a slow broad shading across it, so from low down it reads as a surface
  float sw = vno(vec2(p.x * 2.2 + p.y * 0.8 - uT * 0.05, p.y * 4.5 + uT * 0.08));
  c *= 0.74 + 0.46 * sw;
  // (each of his touches its own tone, so even under the haze it is a painted surface, never an even sheet)
  c *= 0.86 + 0.28 * fract(ts.a * 7.31 + ts2.a * 3.17);
  c = greyed(c, 0.8) * 0.72;
  // where the haze has gone off the water, his breaks in the grey: the bright green under it, in broken level streaks
  float n = 0.6 * ts.a + 0.4 * ts2.a, cs = clr(p.x, n, uFrontS);
  vec4 tu = texture2D(tUnder, vec2(p.x / 0.62, p.y / 0.11) + vec2(0.2, 0.5));
  float patchy = texture2D(tSea, vec2(p.x / 2.6 + 0.4, p.y / 0.55 + 0.2)).a;
  float brk = smoothstep(0.72 - 0.06 * uTouch, 0.84 - 0.05 * uTouch, patchy * 0.75 + ts2.a * 0.25 + 0.04) * cs;
  c = mix(c, greyed(tu.rgb, 0.8) * 0.82, brk * 0.65);
  // a few rose lights on the water, further out
  c = mix(c, cRose * (0.7 + 0.16 * ts2.r), 0.4 * uWarm * cs * smoothstep(0.64, 0.8, vno(p * vec2(2.0, 3.4) + 7.7)) * smoothstep(0.1, 0.5, far));
  // his green touches laid on after, only in patches, each its own strength
  vec4 tt = texture2D(tTouch, vec2(p.x / 0.5, p.y / 0.3) + vec2(0.1, 0.3));
  float tm = smoothstep(0.05, 0.2, max(tt.r, max(tt.g, tt.b))) * step(tt.a, 0.25 + uTouch * 0.8) * smoothstep(0.5, 0.72, vno(p * 3.3 + 2.0));
  c = mix(c, greyed(tt.rgb, 0.75) * 0.8, tm * (0.35 + 0.45 * ts2.r) * step(0.001, uTouch));
  // the crests, coming in to the cliff, slow, each in its own time; the foam working at the cliff's foot (the only white)
  vec4 tc = texture2D(tCrest, vec2(p.x / 0.7, p.y / 0.3 + uT * 0.018));
  float cm = max(tc.r, max(tc.g, tc.b)) * (0.35 + 0.65 * (1.0 - far)) * (0.62 + 0.38 * sin(uT * 0.7 + tc.a * 40.0)) * smoothstep(0.3, 0.7, sw * 0.6 + patchy * 0.4);
  vec4 tf = texture2D(tCrest, vec2(p.x / 0.3 + 0.5, p.y / 0.12 + uT * 0.03));
  float swell = 0.5 + 0.5 * sin(uT * 0.9 - p.x * 2.2 - p.y * 3.0);
  float foam = (1.0 - smoothstep(0.02, 0.07 + 0.035 * swell, dr - 0.03 * tf.g)) * dens;      // (none where the sea is thin)
  cm = max(cm, foam * (0.55 + 0.45 * max(tf.r, tf.g)));
  c = mix(c, vec3(0.86, 0.88, 0.86), clamp(cm * 1.2, 0.0, 1.0) * uLive * 0.85);
  // the haze, as his dabs over a pearl film, heavy until it has gone off the water
  float hd = uHazeW * (1.0 - cs) * (0.55 + 0.45 * cloud(p));
  // (a thin pearl and only some of his white dabs, so the dark turquoise and its swell read through it)
  c = mix(c, cPearl * (0.94 + 0.1 * ts.r), clamp(hd * 0.25, 0.0, 0.15));
  c = hazeOver(c, p / 0.6 + vec2(0.21, 0.4), hd * 0.5);
  hCol = c;
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = hCol * uExpose; diffuseColor.a = hA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'varengeville-ground';
    this.ground = new THREE.Mesh(g, m); this.ground.renderOrder = 5; this.ground.frustumCulled = false; this.ground.visible = false;
    L.add(this.ground);
  },

  // ---------------------------------------------------------------- the customs house: painted, not modelled
  *buildHouse(L, col) {
    const P3 = [], C3 = [], H3 = [], S3 = [], K3 = [], k = new THREE.Color(), v = new THREE.Vector3();
    let wall = 1;      // (the walls and the floor: their inner faces are what shows through the open top while it grows)
    // a painted face: fn(s, t, into) its point (house frame) for s, t in 0..1; paint(p, colour, s, t) its colour, and
    // it returns [keep, shade]: how much that colour stands (a doorway, a window) over his dabs, and how far it is in
    // the cool shade (the foot of the wall, under the eave). st: where its dabs lie, in metres, and which: 0 the lit
    // stone, 1 the roof, 2 the stone in shade
    const face = function* (fn, n, m, paint, st = q => [q.x + q.z, q.y, 0]) {
      const pts = [], cols = [], ks = [];
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { if (i === 0 && j % 8 === 7) yield; fn(i / n, j / m, v); pts.push(v.clone()); k.setRGB(1, 1, 1); ks.push(paint(v, k, i / n, j / m) || [0, 0]); cols.push(k.clone()); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        if (i === 0 && j % 12 === 11) yield;
        const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
        for (const q of [a, b, c, b, d, c]) { const pp = pts[q], cc = cols[q]; P3.push(pp.x, pp.y, pp.z); C3.push(cc.r, cc.g, cc.b); H3.push(pp.y); S3.push(...st(pp)); K3.push(...ks[q], wall); }
      }
    };
    const shadeSt = q => [q.x + q.z, q.y, 2];
    const C = { dark: col('#4a3c52', 0.1), darkG: col('#3f5658', 0.1), pale: col('#b6bccb'), rD: col('#7f6f84'), ch: col('#b07870'), chL: col('#cf968a'), chD: col('#6e5070') };
    const foot = (x, y) => (1 - sm(y, 0.0, 0.035 + 0.03 * fbm(x * 70 + 3, y * 64 + 1))) * 0.8;
    const hole = (c, a, a0, a1, y, y0, y1, into) => { const w = (a1 - a0) / 2, j = 0.004 * (vn(a * 90, y * 90) - 0.5), m = (1 - sm(Math.abs(a - (a0 + a1) / 2) + j, w - 0.006, w + 0.008)) * sm(y, y0 - 0.008, y0 + 0.004) * (1 - sm(y + j, y1 - 0.006, y1 + 0.008)); c.copy(into).multiplyScalar(0.85 + 0.3 * vn(a * 60 + 3, y * 50)); return m * 0.92; };
    // the long front wall, lit, with its two doorways and a small window
    yield* face((s, t, o) => o.set(s * LEN, t * EH, DEP / 2), 46, 14, (p, c) => {
      let keep = 0;
      for (const [a0, a1, y0, y1] of [[0.24, 0.305, 0, 0.15], [0.43, 0.483, 0, 0.14]]) { const q = c.clone(), m = hole(q, p.x, a0, a1, p.y, y0, y1, C.dark); q.lerp(C.darkG, 0.35 * sm(p.y, 0.0, 0.08)); if (m > keep) { keep = m; c.copy(q); } }
      { const q = c.clone(), m = hole(q, p.x, 0.08, 0.122, p.y, 0.08, 0.135, C.dark); if (m > keep) { keep = m; c.copy(q); } }
      return [keep, Math.max(foot(p.x, p.y), 0.55 * sm(p.y, EH - 0.03, EH))];
    });
    // (the back wall and the far gable are laid facing in, the others facing out: wall -1 says so, so the stone below
    // goes only on what is seen from inside)
    wall = -1;
    yield* face((s, t, o) => o.set(s * LEN, t * EH, -DEP / 2), 8, 3, (p, c) => [0, 0.3], shadeSt);
    wall = 1;
    // (a floor of his stone just above its foot, inside: while it grows course by course you see it laid, never an empty frame)
    wall = 2;
    yield* face((s, t, o) => o.set(s * LEN, 0.012, (t - 0.5) * DEP), 6, 3, (p, c) => [0, 0.1]);
    wall = 1;
    // the gable ends: the near one, in shade (blue-violet), with its small high window and the pale square low down
    const gable = x => (s, t, o) => { const z = (s - 0.5) * DEP, top = EH + (RH - EH) * (1 - Math.abs(z) / (DEP / 2)); o.set(x, t * top, z); };
    // (the pale square crisp: a fine grid there, a hard edge and a darker rim round it)
    const rect = (a, a0, a1, y, y0, y1, f) => (1 - sm(Math.abs(a - (a0 + a1) / 2), (a1 - a0) / 2 - f, (a1 - a0) / 2 + f)) * (1 - sm(Math.abs(y - (y0 + y1) / 2), (y1 - y0) / 2 - f, (y1 - y0) / 2 + f));
    yield* face(gable(0), 64, 56, (p, c) => {
      let keep = 0; const q = c.clone();
      keep = hole(q, p.z, -0.024, 0.022, p.y, 0.225, 0.275, C.dark); if (keep > 0.01) c.copy(q);
      const mr = rect(p.z, -0.142, -0.073, p.y, 0.04, 0.115, 0.0025), mp = rect(p.z, -0.133, -0.082, p.y, 0.049, 0.106, 0.0025);
      if (mr > 0.02) { c.copy(C.rD).multiplyScalar(0.78).lerp(C.pale.clone().multiplyScalar(0.96 + 0.08 * vn(p.z * 90, p.y * 70)), mp); keep = Math.max(keep, mr * 0.95); }
      return [keep, foot(p.z, p.y)];
    }, shadeSt);
    wall = -1;
    yield* face(gable(LEN), 8, 8, (p, c) => [0, 0.15 + foot(p.z, p.y) * 0.8]);
    wall = 1;
    // the roof: lilac and rose greys laid on in touches down the slope; the far slope in the cool shade
    wall = 0;
    const slope = side => (s, t, o) => { const x = lerp(-OV, LEN + OV, s), z = side * lerp(0, DEP / 2 + OV, t), y = lerp(RH + 0.008, EH - 0.012, t); o.set(x, y + 0.002 * Math.sin(x * 60) * t, z); };
    const rst = q => [q.x, Math.abs(q.z) * 1.25, 1];
    yield* face(slope(1), 40, 12, (p, c, s, t) => [0, 0.35 * sm(t, 0.86, 1)], rst);
    yield* face(slope(-1), 20, 6, (p, c, s, t) => [0, 0.55], rst);
    // the eave's thickness, dark, so the roof sits over the walls
    for (const side of [1, -1]) yield* face((s, t, o) => o.set(lerp(-OV, LEN + OV, s), EH - 0.012 - t * 0.012, side * (DEP / 2 + OV)), 10, 1, (p, c) => { c.copy(C.rD).multiplyScalar(0.7); return [1, 0]; });
    for (const x of [-OV, LEN + OV]) yield* face((s, t, o) => { const z = (s - 0.5) * 2 * (DEP / 2 + OV); o.set(x, lerp(EH - 0.012, RH + 0.008, 1 - Math.abs(z) / (DEP / 2 + OV)) - t * 0.014, z); }, 12, 1, (p, c) => { c.copy(C.rD).multiplyScalar(0.75); return [1, 0]; });
    // the chimney: one broad stack at the far end of the ridge, a small pot on it
    const stack = function* (x0, w, d, y0, y1) {
      const ring = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2], [-w / 2, d / 2]];
      yield* face((s, t, o) => { const q = Math.min(3.999, s * 4), i = Math.floor(q), f = q - i; o.set(x0 + lerp(ring[i][0], ring[i + 1][0], f), lerp(y0, y1, t), lerp(ring[i][1], ring[i + 1][1], f)); }, 8, 5, (p, c, s, t) => {
        const shade = s < 0.25 ? 1 : s < 0.5 ? 0.6 : s < 0.75 ? 0.15 : 0.5, n = vn(s * 14 + x0 * 40, t * 6);
        c.copy(C.ch).lerp(C.chL, shade * sm(n, 0.3, 0.75)).lerp(C.chD, (1 - shade) * 0.6).lerp(C.chD, 0.5 * sm(t, 0.85, 1));
        return [0.6, 0];
      });
      yield* face((s, t, o) => o.set(x0 + (s - 0.5) * w * 0.96, y1, (t - 0.5) * d * 0.96), 2, 2, (p, c) => { c.copy(C.chD).multiplyScalar(0.6); return [1, 0]; });
    };
    yield* stack(LEN * 0.74, 0.11, 0.08, RH - 0.05, RH + 0.1);
    yield* stack(LEN * 0.74 - 0.035, 0.034, 0.034, RH + 0.095, RH + 0.135);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H3, 1));
    g.setAttribute('aST', new THREE.Float32BufferAttribute(S3, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K3, 3));
    // his dabs: rose and orange over the lit stone, blue-violet over the shaded, lilac and rose down the roof
    const css = h => col(h, 0.05).getStyle(), dabs = (seed, base, colors, angle, n = 700, len = [14, 30], width = [9, 16]) =>
      strokesG({ size: 256, seed, n, len, width, bend: 0.35, lift: 0.15, base: css(base), colors: colors.map(([c, w]) => [css(c), w]), angle });
    const tLit = yield* dabs(16549, '#c8968c', [['#d49a92', 3], ['#d9a072', 2.4], ['#e6c4b0', 1.6], ['#c8806e', 1.6], ['#ae94b8', 1.2], ['#9aa48e', 0.6]], (x, y, r) => r() * TAU);
    const tShade = yield* dabs(16552, '#8480a0', [['#827ea2', 3], ['#908aaa', 2], ['#76749a', 2], ['#9a8698', 1.4], ['#a4949e', 1], ['#7a8496', 1]], (x, y, r) => r() * TAU);
    const tRoof = yield* dabs(16550, '#ae9aa8', [['#bca6b4', 3], ['#a8909e', 2.4], ['#c8aaa2', 1.4], ['#9888a6', 2], ['#d4c0bc', 1], ['#8c7c94', 1.2]], (x, y, r) => Math.PI / 2 + (r() - 0.5) * 0.8, 600, [18, 36], [8, 14]);
    const hu2 = Object.assign({}, this.U, { tLit: { value: tLit }, tShade: { value: tShade }, tRoof: { value: tRoof }, uC: { value: new THREE.Vector2(this.O.x, this.O.z) }, uTN: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) } });
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, hu2);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; attribute vec3 aST; attribute vec3 aK; varying vec3 vWp; varying float vH; varying vec3 vST; varying vec3 vK;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vH = aH; vST = aST; vK = aK; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uHouse; uniform vec4 uTN; uniform vec2 uC; uniform sampler2D tLit, tShade, tRoof; varying vec3 vWp; varying float vH; varying vec3 vST; varying vec3 vK;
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
    vec3 pc = vST.z < 0.5 ? texture2D(tLit, vST.xy / 0.2).rgb : vST.z < 1.5 ? texture2D(tRoof, vST.xy / vec2(0.2, 0.26)).rgb : texture2D(tShade, vST.xy / 0.2).rgb;
    pc *= 0.94 + 0.1 * n1;
    pc = mix(pc, pc * vec3(0.62, 0.66, 0.84), vK.y);
    diffuseColor.rgb = mix(pc, diffuseColor.rgb, vK.x);
    float lk = clr(uo.x - 0.15 * uo.y, n2, uFront);
    diffuseColor.rgb = greyed(diffuseColor.rgb, 0.86);
    diffuseColor.rgb *= mix(vec3(1.0), cWarm * 1.04, uWarm * lk);
    // (while it grows, what shows through the open top is the course being laid, his stone, never the empty inside)
    // (only the walls' inner faces: the roof and the chimney keep their own colour all through, outside or in)
    // (the stone laid along each wall and up it, as the outside's dabs are; the floor's across it)
    if (vK.z > 0.5 ? !gl_FrontFacing : vK.z < -0.5 && gl_FrontFacing) diffuseColor.rgb = greyed(texture2D(tLit, vK.z > 1.5 ? vWp.xz / 0.07 : vST.xy / 0.2).rgb, 0.86) * 0.82;
    diffuseColor.rgb = hazeOver(diffuseColor.rgb, vST.xy / 0.6 + vec2(3.1, 1.7), min(1.0, hazeD(uo, n2) * 0.9)) * uExpose; }`);
    };
    mat.customProgramCacheKey = () => 'varengeville-house';
    const mesh = this.house = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.visible = false;
    mesh.matrixAutoUpdate = false;
    const Gw = this.Gw = L.floor(G[0], G[1]);
    const ax = new THREE.Vector3().addScaledVector(this.T3, DX[0]).addScaledVector(this.N3, DX[1]).multiplyScalar(HS), az = new THREE.Vector3().addScaledVector(this.T3, DZ[0]).addScaledVector(this.N3, DZ[1]).multiplyScalar(HS);
    mesh.matrix.makeBasis(ax, this.UP.clone().multiplyScalar(HS), az).setPosition(Gw.x, Gw.y + BASE - 0.004, Gw.z);
    L.add(mesh);
  },

  // ---------------------------------------------------------------- his touches: the fence and its brambles, the bushes,
  // the house's edges, and the haze as a cloud of dabs
  *buildCards(L, col) {
    const R = () => L.rand(), RR = (a, b) => a + (b - a) * R();
    const geo = new THREE.PlaneGeometry(1, 1), at = this.at = {};
    for (const [name, k] of [['aPos', 3], ['aDir', 3], ['aSize', 2], ['aKind', 3], ['aCol', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(NC * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, at[name]); }
    const cu = { tAtlas: { value: yield* markAtlas(R) } };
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
  float a = smoothstep(vK.y, vK.y + (vK.x > 7.5 ? 0.6 : 0.5), tx.a) * vK.z;
  if (a < 0.012) discard;
  diffuseColor = vec4(vCol * (0.5 + 1.0 * tx.r), a);
}`);
    };
    m.customProgramCacheKey = () => 'varengeville-marks';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, NC); mesh.count = 0; mesh.renderOrder = 6; mesh.frustumCulled = false; mesh.visible = false; this.n = 0;
    L.add(mesh);

    // a mark at (u, o), h above the ground there (gh: the ground's height, which rises with the cliff)
    const S = this.fixed = [];
    const add = (u, h, o, dx, dy, dz, len, wid, slot, c, { r = 0.3, k = 1, al = 1, sway = 0, house = 0, gh = landH(u, o) - 0.004 } = {}) => S.push({ u, h, o, gh, dx, dy, dz, len, wid, slot, c, r, k, al, sway, house, ph: R() * TAU, vary: RR(0.9, 1.1) });
    // his fence: the sticks dull wine and grey, the canes lit rose; the brambles rust, violet, wine, olive and green
    const stick = col('#6a5460', 0.1), stickL = col('#8f7676');
    const bram = ['#946050', '#76628a', '#62805e', '#80586a', '#868258', '#9c7c84', '#6c8866'].map(h => col(h, 0.15)), bw = [2.2, 2, 2.6, 1.4, 1.6, 0.8, 1.6], bt = bw.reduce((a, b) => a + b, 0);
    const pickB = () => { let x = R() * bt; for (let i = 0; i < bram.length; i++) if ((x -= bw[i]) <= 0) return bram[i]; return bram[0]; };
    // ---- the fence just in from the cliff's edge: sticks, a rail, and the brambles grown through it
    const fl = []; for (let i = 0; i < FENCE.length - 1; i++) fl.push(Math.hypot(FENCE[i + 1][0] - FENCE[i][0], FENCE[i + 1][1] - FENCE[i][1]));
    const total = fl.reduce((a, b) => a + b, 0);
    const fenceAt = s => { let d = s * total; for (let i = 0; i < fl.length; i++) { if (d <= fl[i] || i === fl.length - 1) { const f = clamp01(d / fl[i]); return [lerp(FENCE[i][0], FENCE[i + 1][0], f), lerp(FENCE[i][1], FENCE[i + 1][1], f), FENCE[i + 1][0] - FENCE[i][0], FENCE[i + 1][1] - FENCE[i][1]]; } d -= fl[i]; } return FENCE[FENCE.length - 1]; };
    for (let s = 0.01; s < 1; s += RR(0.028, 0.042)) {
      const [u, o] = fenceAt(s), hgt = RR(0.16, 0.25), lean = RR(-0.16, 0.16);
      add(u, hgt * 0.5, o, lean, 1, RR(-0.1, 0.1), hgt, 0.026, TWIG, R() < 0.35 ? stickL : stick, { r: 0.15 + 0.2 * R(), al: 0.95 });
    }
    for (let s = 0.02; s < 1; s += 0.06) { const [u, o, du, dO] = fenceAt(s), l = Math.hypot(du, dO); add(u, 0.12 + 0.012 * Math.sin(s * 40), o, du / l, RR(-0.15, 0.15), dO / l, 0.14, 0.02, TWIG, stick, { r: 0.25, al: 0.85 }); }
    for (let s = 0.0; s < 1; s += RR(0.016, 0.03)) {
      const thick = 0.5 + 0.5 * Math.sin(s * 23 + 1.3) * Math.sin(s * 9.1); if (R() > 0.5 + 0.5 * thick) continue;      // (thick in places, thin in others: gaps)
      const [u, o, du, dO] = fenceAt(s), l = Math.hypot(du, dO), nx = -dO / l, nz = du / l, side = RR(-1, 1), sz = RR(0.08, 0.13) * (0.75 + 0.45 * thick), up = RR(0.35, 0.95);
      add(u + nx * side * 0.025, sz * up, o + nz * side * 0.025, RR(-0.6, 0.6), 1, RR(-0.3, 0.3), sz * RR(1.0, 1.5), sz * RR(0.9, 1.25), BRAM + (R() < 0.5 ? 1 : 0), pickB(), { r: 0.2 + 0.2 * R(), sway: 1, al: 0.9 });
      if (R() < 0.6) add(u + nx * side * 0.02, sz * (up + RR(0.3, 0.6)), o + nz * side * 0.02 + 0.01, RR(-0.7, 0.7), 1, 0, sz * 0.8, sz * 0.7, BRAM, pickB(), { r: 0.45 + 0.2 * R(), sway: 1, al: 0.85 });
    }
    // ---- the low bushes along the cliff's edge on the left, and one at the house's near corner: the same tangle
    for (let i = 0; i < 12; i++) {
      const u = lerp(-1.12, -0.76, i / 11) + RR(-0.03, 0.03), o = lerp(0.6, 0.56, i / 11) + 0.03 * Math.sin(i * 1.7), sz = RR(0.07, 0.11);
      add(u, sz * 0.45, o, RR(-0.4, 0.4), 1, 0, sz * 1.2, sz * 1.2, BRAM + 1, pickB(), { r: 0.15, sway: 1, al: 0.9 });
      if (R() < 0.7) add(u + RR(-0.02, 0.02), sz * 0.8, o + 0.012, RR(-0.5, 0.5), 1, 0, sz * 0.85, sz * 0.9, BRAM, pickB(), { r: 0.35, sway: 1, al: 0.85 });
    }
    { const u = hu(-0.02, DEP / 2 + 0.03), o = ho(-0.02, DEP / 2 + 0.03); add(u, 0.035, o, 0.2, 1, 0, 0.08, 0.1, BRAM + 1, bram[2], { r: 0.2, gh: BASE }); add(u + 0.015, 0.06, o + 0.012, -0.3, 1, 0, 0.06, 0.07, BRAM, bram[1], { r: 0.4, sway: 1, gh: BASE }); }
    // ---- the house's edges in his touch: the eave's line and the ridge, the corners, the chimney
    const hp = (x, y, z, dx, dy, dz, len, wid, slot, c, o) => add(hu(x, z), y * HS, ho(x, z), dx * DX[0] + dz * DZ[0], dy, dx * DX[1] + dz * DZ[1], len * HS, wid * HS, slot, c, Object.assign({ house: 1, gh: BASE }, o));
    const cR = col('#bba7b0'), cRL = col('#d3c3c3'), cRD = col('#7f6f84'), cRW = col('#c9a196'), cSt = col('#c8907f'), cStW = col('#d49a70'), cStC = col('#8a80b0'), cStD = col('#7a6a98');
    for (let i = 0; i < 9; i++) { const x = lerp(-OV, LEN + OV, (i + RR(0.2, 0.8)) / 9); hp(x, EH - 0.012, DEP / 2 + OV + 0.006, 1, RR(-0.05, 0.05), 0, RR(0.07, 0.1), RR(0.016, 0.022), DRAG, i % 3 === 1 ? cRL : i % 3 ? cR : cRD, { r: 0.55 + 0.2 * R(), al: 0.9 }); }
    for (let i = 0; i < 8; i++) { const x = lerp(-OV, LEN + OV, (i + RR(0.2, 0.8)) / 8); hp(x, RH + 0.012, 0, 1, RR(-0.04, 0.04), 0, RR(0.07, 0.1), RR(0.016, 0.022), DRAG, i % 2 ? cRL : cRW, { r: 0.6 + 0.2 * R(), al: 0.85 }); }
    for (let i = 0; i < 5; i++) { const t = (i + RR(0.2, 0.8)) / 5, z = lerp(-DEP / 2 - OV, DEP / 2 + OV, t); hp(-OV - 0.006, lerp(EH, RH, 1 - Math.abs(z) / (DEP / 2 + OV)) - 0.004, z, 0, z > 0 ? -0.5 : 0.5, 1, RR(0.06, 0.08), 0.017, DRAG, i % 2 ? cR : cRD, { r: 0.55, al: 0.85 }); }
    for (const [x, z, c1, c2] of [[0, DEP / 2, cStD, cStC], [LEN, DEP / 2, cStW, cSt]]) for (let i = 0; i < 4; i++) hp(x + (x ? 0.007 : -0.007), (i + 0.5) / 4 * EH, z + 0.007, RR(-0.3, 0.3), 1, 0, 0.05, 0.03, SOFT, i % 2 ? c1 : c2, { r: 0.3 + 0.15 * i, al: 0.8 });
    { const x = LEN * 0.74; hp(x + 0.04, RH + 0.04, 0.046, 0.1, 1, 0, 0.08, 0.045, SOFT, col('#cf968a'), { r: 0.8, al: 0.85 }); hp(x - 0.04, RH + 0.065, 0.045, -0.1, 1, 0, 0.065, 0.04, SOFT, col('#a76a6e'), { r: 0.7, al: 0.85 }); }

    // ---- the haze: low level veils of his dabs over the headland, the house and the water, drifting; each card is a
    // long band of touches of his sky's pearl (some a little lilac, rose or green), laid along it and thinning to
    // nothing at its ends and edges, so the land shows through where it is thin; none touches the ground or the house
    const top = this.TOP - 0.12;
    const tints = [[col('#b4adb7', 0.08), 3], [col('#aca6b8', 0.08), 2], [col('#b8a8b0', 0.08), 1.4], [col('#a8b2ae', 0.08), 1.1]], tw = tints.reduce((a, b) => a + b[1], 0);
    const tint = () => { let x = R() * tw; for (const [c, w] of tints) if ((x -= w) <= 0) return c; return tints[0][0]; };
    // (low groups, so from the look camera none stands out past the ground under it: over the house and the cliff top, the
    // back-left, the right-hand sea and its back, the front slope, and the water behind the cliff)
    const blobs = [[HCU, HCO + 0.16, HT + 0.13, 0.45, 0.22, 0.04], [-0.9, 0.9, HT + 0.05, 0.3, 0.25, 0.03], [0.55, 0.72, 0.07, 0.5, 0.38, 0.025],
      [0.75, 0.42, 0.06, 0.35, 0.18, 0.02], [-0.6, 1.15, 0.2, 0.5, 0.12, 0.05], [0.15, 0.5, 0.1, 0.75, 0.12, 0.025]];
    const vol = blobs.map(b => b[3] * b[4]), vt = vol.reduce((a, b) => a + b, 0);
    const inHouse = (u, o, pad) => { const du = (u - G[0]) / HS, dO = (o - G[1]) / HS, x = du * DX[0] + dO * DX[1], z = du * DZ[0] + dO * DZ[1]; pad /= HS; return x > -OV - pad && x < LEN + OV + pad && Math.abs(z) < DEP / 2 + OV + pad; };
    const over = (x, y) => landH(x, y) > 0.2 * HT || seaEdge(x, y) > -0.04;
    // where a point h up lands on the floor seen from the look camera (from 1.45 m up, 2.2 m out, 0.5 m right): a card
    // must lie over the ground there too, or it shows against the bare boards past the ground's edge
    const C = [0.5, 2.2, 1.45], seen = (x, y, h) => { const k = h / (C[2] - h); return over(x + (x - C[0]) * k, y + (y - C[1]) * k); };
    // when the ground under a point is up (the land grows out from the wall, the sea spreads from the cliff's foot)
    // (in closed form: the land comes up where growAt(t) * 1.6 - 0.25 - r > 0.06 once riseAt(t) > 0.6, the sea where
    // riseAt(t)^3 * 1.3 > 0.14 + 0.95 * its distance from the cliff; the answer on the 0.02 s steps the show was tuned on)
    const invIO = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2), riseBy = y => (y >= 1 ? 9 : 0.05 + 0.75 * invIO(y));
    const upAt = (x, y) => {
      let te;
      if (landH(x, y) > 0.2 * HT) { const g = ((0.31 + Math.hypot(x * 0.55, y) / 1.1) / 1.6 - 0.12) / 0.88; te = Math.max(g >= 1 ? 9 : g <= 0 ? 0 : 0.02 + 0.78 * Math.pow(g, 1 / 0.9), riseBy(0.6)); }
      else te = riseBy(Math.cbrt((0.14 + 0.95 * Math.max(0, -rimSD(x, y))) / 1.3));
      const t = (Math.floor(te / 0.02) + 1) * 0.02; return t >= 2.5 ? 9 : t;
    };
    this.veil = [];
    for (let tries = 0; this.veil.length < 130 && tries < 20000; tries++) {
      if (tries % 20 === 19) yield;
      let x = R() * vt, bi = 0; while ((x -= vol[bi]) > 0 && bi < blobs.length - 1) bi++;
      const [bu, bo, bh, ru, ro, rh] = blobs[bi], px = RR(-1, 1), py = RR(-1, 1), pz = RR(-1, 1), r = Math.hypot(px, pz);
      if (r > 1 || R() > 1 - 0.5 * r * r) continue;
      const u = bu + px * ru, o = Math.max(0.12, bo + pz * ro), wid = RR(0.1, 0.15), len = wid * RR(2.8, 3.8);
      if (Math.abs(u) > 1.15 || o > 1.3 || o - wid * 0.6 < 0.2) continue;      // (and off the back 20 cm: never against the skirting)
      let h = bh + py * rh; const floorH = (inHouse(u, o, 0.1) ? BASE + (RH + 0.14) * HS + 0.03 : landH(u, o)) + wid * 0.6;
      // (and low enough near the back that from the look camera it lies on the floor, never against the skirting)
      h = Math.min(Math.max(h, floorH), Math.min(top, hazeCap(u, o), 0.6 * o - 0.06) - wid * 0.6); if (h < floorH) continue;
      // (the whole card, at rest and drifting off as it lifts and stretches, lies over the solid sea or the land, and so
      // does its shadow on the floor from the look camera: never over bare floor. It drifts as far as it can, up to its
      // own distance)
      let drift = RR(0.22, 0.42), fits = false;
      for (; drift > 0.07 && !fits; drift -= 0.05) {
        fits = true;
        for (const qe of [0, 0.25, 0.5, 0.75, 1]) { const cu = u + drift * qe, hl = len * (1 + 0.5 * qe) / 2, hh = h + 0.08 * qe;
          if (!over(cu - hl, o) || !over(cu, o) || !over(cu + hl, o) || !seen(cu - hl, o, hh) || !seen(cu + hl, o, hh)) { fits = false; break; } }
      }
      if (!fits) continue; drift += 0.05;
      // (it comes out only once the ground under all of it is up, and well before the wind takes it)
      const tg = Math.max(upAt(u - len / 2, o), upAt(u, o), upAt(u + len / 2, o)), lift0 = liftAt(u);
      if (tg > lift0 - 0.4) continue;
      const d = clamp01(o * 0.7 + Math.abs(u) * 0.35 + (top - h) * 0.3);
      this.veil.push({ u, o, h, len, wid, c: tint().clone().multiplyScalar(RR(0.96, 1.05) * EXPOSE * 0.9), a: RR(0.7, 0.92) * (1 - 0.45 * r * r) * (landH(u, o) > 0.2 * HT ? 1 : 0.72) * (bi === 3 ? 0.55 : 1), cut: 0.03 + 0.2 * r,
        ph: R() * TAU, rise: RR(0.85, 1.15), drift, umax: u + drift, d, tg, tilt: RR(-0.06, 0.06), floorH, lift0 });
    }
    this.veil.sort((a, b) => a.o - b.o);
    for (const q of S) {
      q.rc = Math.hypot(q.u * 0.55, q.o) / 1.1 + 0.1 * q.h + 0.22 * q.r; q.lu = q.u - 0.15 * q.o; q.nn = q.vary * 3 - 2.4;
      const c = q.c.clone().multiplyScalar(q.k * q.vary), l = 0.3 * c.r + 0.55 * c.g + 0.15 * c.b; q.cd = new THREE.Color(lerp(l, c.r, 0.85), lerp(l, c.g, 0.85), lerp(l, c.b, 0.85));
    }
    this.kc = new THREE.Color(); this.tw = new THREE.Color();
  },

  // ---------------------------------------------------------------- sound: the haze, the wind that takes it, the sea
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.6 : 1;
    s.hit(0.15, { d: 1.8, vol: 0.006 * v, lp: 700, hp: 140, attack: 0.7 });                        // the haze coming out under the picture
    s.hit(T_LIFT - 0.45, { d: 1.1, vol: 0.006 * v, lp: 900, hp: 200, attack: calm ? 0.5 : 0.35 });  // a breath of air at its edge
    s.hit(T_LIFT - 0.1, { d: 3.6, vol: 0.011 * v, lp: 1150, hp: 230, attack: calm ? 1.3 : 0.9 });   // and the wind off the sea that takes it
    // the light on the house: one low warm tone and its fifth, coming up with it
    s.note(T_HOUSE - 0.2, 220, 3.4, { type: 'sine', vol: 0.011 * v, attack: calm ? 1.4 : 0.9 }); s.note(T_HOUSE - 0.05, 329.6, 3.0, { type: 'sine', vol: 0.005 * v, attack: calm ? 1.5 : 1.0 });
    return s.done();
  },

  hideAll() { if (!this.done) return; this.cards.count = 0; this.cards.visible = false; this.ground.visible = false; this.house.visible = false; },
  // A look that comes before the build is done (a player who drives straight in on a slow phone) is not made to wait in
  // one long frame: the picture stays still while the build goes on, and the show's clock starts when it is ready
  // (off: the kit's time spent waiting). Only a test posing it (L.quiet) has it finished at once.
  start(L, resumed) { this.off = 0; this.shown = false; this.waited = !this.live(); if (!resumed) this.hideAll(); if (!this.waited) this.band.from(L.t); this.k0 = null; },
  back(L) { this.hurry = false; this.k0 = { t: L.t - (this.off || 0) }; },
  end() { this.hurry = false; this.hideAll(); if (this.sea) this.sea.set(0); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },
  live() { return this.done === true && this.ready !== false; },

  // a mark at (u, h, o) lying along (dx, dy, dz)
  put(u, h, o, dx, dy, dz, len, wid, slot, cut, al, c) {
    if (al <= 0.004 || cut >= 0.99 || this.n >= NC) return;
    const n = this.n++, a = n * 3, T = this.T3, N = this.N3, O = this.O, at = this.at;
    const P = at.aPos.array, D = at.aDir.array, Z = at.aSize.array, K = at.aKind.array, C = at.aCol.array;
    P[a] = O.x + T.x * u + N.x * o; P[a + 1] = O.y + h; P[a + 2] = O.z + T.z * u + N.z * o;
    D[a] = T.x * dx + N.x * dz; D[a + 1] = dy; D[a + 2] = T.z * dx + N.z * dz;
    Z[n * 2] = len; Z[n * 2 + 1] = wid; K[a] = slot; K[a + 1] = cut; K[a + 2] = al; C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b;
  },
  // the land comes out from under the picture, from the wall outwards (as the ground's shader has it)
  clr(u, n, f) { return sm(f - u + (n - 0.6) * 0.3, -0.05, 0.32); },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; this.hideAll(); return; }      // (going back, the rest is built at the usual pace)
    this.hurry = false;
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }      // (it went back before it was ever seen: nothing to take back)
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    const Rr = ret ? L.ret : 0, U = this.U;
    if (ret && !this.k0) this.k0 = { t: Lt };
    const t = ret ? this.k0.t + L.r : Lt;
    // the haze and the cliff come out of the picture; going back, the haze gathers again (the lift run backwards), the
    // house and the cliff sink, and it all goes back under the frame
    const te = ret ? lerp(Math.min(this.k0.t, T_CLEAR), T_LIFT - 0.3, sm(Rr, 0, 0.5)) : t;
    this.grow = ret ? 1 - sm(Rr, 0.45, 1) : 0.12 + 0.88 * Math.pow(ramp(t, 0.02, 0.8), 0.9);
    const rise = this.rise = ret ? 1 - sm(Rr, 0.5, 0.95) : ease.inOut(ramp(t, 0.05, 0.8));
    U.uGrow.value = this.grow; U.uRise.value = rise;
    U.uHouse.value = ret ? 1 - sm(Rr, 0.35, 0.75) : ease.out(ramp(t, 0.45, 1.3));
    this.house.matrix.elements[13] = this.Gw.y + BASE * rise - 0.004; this.house.matrixWorldNeedsUpdate = true;
    const fr = U.uFront.value = front(te); U.uFrontS.value = front(te - 0.5);
    const lifted = sm(te, T_HOUSE, T_CLEAR), warm = U.uWarm.value = sm(te, T_HOUSE - 0.3, T_HOUSE + 1.0);
    U.uHazeW.value = lerp(0.8, 0.4, lifted); U.uHazeF.value = lerp(0.7, 0.4, lifted);
    U.uLive.value = sm(te, T_HOUSE - 0.4, T_CLEAR); U.uTouch.value = sm(te, T_HOUSE, T_CLEAR + 0.6);
    U.uT.value = t * (calm ? 0.5 : 1);
    this.ground.visible = true; this.house.visible = U.uHouse.value > 0.02; this.cards.visible = true;

    // ---- the marks on the land
    this.n = 0; const kc = this.kc, pearl = this.cPearl, hzF = U.uHazeF.value, sway = calm ? 0.5 : 1;
    const g16 = this.grow * 1.6 - 0.25, hcut = (U.uHouse.value * (RH + 0.2) - 0.04) * HS, wr = this.cWarm, pr = pearl.r, pg = pearl.g, pb = pearl.b;
    for (const q of this.fixed) {
      const a = sm(g16 - q.rc, 0, 0.24); if (a <= 0) continue;
      if (q.house && q.h > hcut) continue;
      const lk = sm(fr - q.lu + (q.nn - 0.6) * 0.3, -0.05, 0.32), hz = Math.min(0.55, hzF * (1 - 0.88 * lk) * 0.6), wk = warm * lk * 0.7, c = q.cd;
      kc.setRGB((c.r * (1 + (wr.r - 1) * wk) * (1 - hz) + pr * hz) * EXPOSE, (c.g * (1 + (wr.g - 1) * wk) * (1 - hz) + pg * hz) * EXPOSE, (c.b * (1 + (wr.b - 1) * wk) * (1 - hz) + pb * hz) * EXPOSE);
      const sw = q.sway ? 0.01 * sway * Math.sin(t * 0.7 + q.ph) : 0;
      this.put(q.u + sw * q.len * 0.3, q.gh * rise + q.h, q.o, q.dx + sw, q.dy, q.dz, q.len, q.wid, q.slot, 0.9 - 0.82 * a * a * (3 - 2 * a), q.al, kc);
    }
    // ---- the haze: it comes down from under the picture and settles in low level veils over the cliff and the water;
    // then the wind takes it from the left, steadily: each veil thins (its weaker touches go first), lifts a little and
    // drifts away over the sea, stretching out, to nothing
    const top = this.TOP - 0.12;
    for (const w of this.veil) {
      const pour = ret ? 1 - sm(Rr, 0.4 + 0.2 * (1 - w.d), 0.68 + 0.14 * (1 - w.d)) : sm(t, w.tg, w.tg + 0.3 + 0.25 * w.d);
      if (pour <= 0.002) continue;
      const q = clamp01((te - w.lift0) / (RISE * w.rise));
      if (q >= 0.95) continue;
      const qe = q * q * (3 - 2 * q), wander = (1 - qe) * sway, pe = 1 - (1 - pour) * (1 - pour);
      let u = w.u + w.drift * qe + 0.03 * Math.sin(t * 0.4 + w.ph) * wander, o = w.o, h = w.h + qe * (0.06 + 0.05 * w.rise) + 0.006 * Math.sin(t * 0.7 + w.ph * 1.3) * wander;
      const sz = 1 + 0.5 * qe;
      // (coming out: once the ground under it is up, it gathers low over it and settles where it will lie)
      u = lerp(w.u - 0.05, u, pe); h = lerp(Math.max(w.floorH, w.h - 0.06), h, pe);
      // (once out, it keeps low near the back, so it never stands against the skirting, lifting or not)
      h = Math.min(Math.max(h, w.floorH * rise), Math.min(top, hazeCap(u, o), 0.6 * o - 0.06) - w.wid * 0.6); if (u > w.umax) u = w.umax;
      const a = w.a * sm(pour, 0, 0.4) * (1 - sm(q, 0.3, 0.95));
      if (a < 0.01) continue;
      const bl = 0.55 + 0.45 * pe;
      this.put(u, h, o, 1, w.tilt, 0, w.len * sz * bl, w.wid * bl, HAZE, w.cut + 0.5 * q + 0.3 * (1 - pour), a, w.c);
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
      this.band.play(Lt);
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
  },
});
