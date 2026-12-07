// John Singer Sargent, Thistles (1883–89), Gallery 124B. The word: windblown.
//
// A close tangle of dry thistles, painted out of doors (in rural England, the museum says, or perhaps at Nice), the
// year he began to work beside Monet: no sky, no horizon, no figure, only the plants, filling the canvas edge to edge.
// Pale stalks, silver-white and straw, fork and cross; at their ends, spiky silver heads like small stars; between
// them long ochre and tan strokes of dry grass, and down in the tangle the umber shade; behind it all, at the top, a
// bank of rust-red earth. Every stroke in it runs the same way, up and over to the right. The museum's own words are
// what it shows: "the tangled movement of the windblown plants in light and shadow". The only thing in it that moves
// is the wind, and the plants under it. So the word is the museum's: windblown.
//
// Look, and the thistles come up out of the floor under the picture in his strokes, and his umber and rust earth comes
// up with them, touch by touch, never a mat: his ochre and straw grass flicking up as the mass of it; the stalks
// unbending and forking, straw and silver-grey; the spiny leaves, narrow ragged flicks in grey-straw, a few pale where
// the light is on the tops, going umber and blue-grey in the lower two-thirds with dark gaps between; spiky cups on
// the stalk ends. Out of a few of the cups a thin wisp of silk rises, see-through: they have gone to seed. Then the air goes still. The stalks give a little
// against the coming wind, and the wind comes, from the left, as the strokes go: a wave crosses the bed and everything
// bows over to the right after it, the stalks turning their pale sides up to the light; and as it passes each head the
// silk tears off and goes with it, a long stream of thistledown pouring up and away to the right, turning in the air.
// The plants spring back past upright and sway, and settle; their heads are bare silver stars now, as he painted them.
// The down floats on to the right, slows, drifts, sinks, and comes to rest on the floor beyond the bank, a seed or two still riding
// up in the lamp's warmth. While you keep looking, smaller breezes go over now and then and take a little more.
//
// If the toy drives in, the stalks part round it and spring back behind it; a head it brushes lets go its down; and
// the down lying on the floor flies up again in its wake. When you stop looking, the down drifts back to the wall and
// in under the frame, the thistles sink, and the bank draws back after them.
//
// What it is made of: two draw calls. The bank and every plant are one mesh, with the wind worked out in its shader
// (each stalk bends along an arc, stiff at the root; a branch bends with the stalk it grows from), all in his marks:
// the bank a sheet of his rust, umber and olive strokes laid on the slant (lifted 3 cm, clear of the gallery's pool of
// lamplight, which would wash it pale), the stalks and grass camera-facing ribbons of a dry brush, the leaves spiny
// ribbons, the heads cards. The down is the second, translucent: one quad to each seed, a seed under its plume of silk; while a
// seed is still on its head it is drawn as part of a thin wisp over the cup, and the wind takes exactly those seeds.
// Its flight is worked out on the CPU from the same wind. The toy's way through
// the bank is never blocked: nothing is solid.
//
// Nothing is ever over a picture: the thistles stand under 0.6 m, the down is held under 1 m and away from the
// wall under the canvas, and it streams to the right, away from the frame; the kit's guard does the rest. The only
// other thing in Gallery 124B is a carved column capital in its case, 2.8 m to the left; nothing goes near it.
//
// The sounds are the wind's and the plants': a dry rustle as they come up, a hush, a long gust, the dry rattle of the
// stalks as it passes, the silk's hiss, and then the breeze. No tune: it is a picture of the wind. With "Reduce motion
// and flashing" on (read as the show runs), the gusts are half as strong and come more slowly, the flutter and the sway
// go at half speed and half the reach, and the sounds come in more softly. Nothing in it flashes at any setting.
//
// What gets out: a small cloud of the thistledown (src/escape/thistledown.js). While it is out, the heads here have no
// silk on them, and the wind only bends them.
//
// What it does not do: it adds no figure, no animal, no flower in bloom and no sky, because the picture has none of
// them; the down that comes off the heads is the one thing the show adds, and the line on screen says only what the
// wind does.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, rng } from '../paintlife.js';
import { score, noise } from './stagecraft.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;
const sm = (x, a = 0, b = 1) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- the timeline (show seconds)
const T_RIPE = 1.55;                 // the silk begins to swell on the heads
const T_HUSH = 2.9, T_GUST = 3.55;   // the air goes still; the gust comes in from the left
const G_U0 = -1.3, G_V = 1.65, G_A = 1.3;     // where the gust starts (u), how fast it crosses, how hard
const B_T0 = 10.5, B_P = 6.5, B_A = 0.5, B_V = 1.25;    // the smaller breezes after it: the first, how often, how hard, how fast
const T_SAY = 5.0;

// ---------------------------------------------------------------- the bank
const BC = [0.06, 0.36], BRX = 1.0, BRY = 0.72;
function bankR(u, o) {
  const x = (u - BC[0]) / BRX, y = (o - BC[1]) / BRY, a = Math.atan2(y, x);
  return Math.hypot(x, y) / (1 + 0.09 * Math.sin(3 * a + 0.8) + 0.06 * Math.sin(5 * a + 2.1) + 0.035 * Math.sin(9 * a + 0.3));
}
const GLSL_BANK = /* glsl */`
float bankR(vec2 p) {
  vec2 e = (p - vec2(${BC[0].toFixed(3)}, ${BC[1].toFixed(3)})) / vec2(${BRX.toFixed(3)}, ${BRY.toFixed(3)}); float a = atan(e.y, e.x);
  return length(e) / (1.0 + 0.09 * sin(3.0 * a + 0.8) + 0.06 * sin(5.0 * a + 2.1) + 0.035 * sin(9.0 * a + 0.3));
}`;

// ---------------------------------------------------------------- the wind (the same in the shader and here)
// A gust passes a plant tau seconds after its front: it bows over, holds (a little less), and when the air lets go it
// springs back past upright and settles (a damped swing that starts with no jerk).
function env(tau) {
  if (tau <= 0) return 0;
  if (tau < 0.8) return sm(tau, 0, 0.22) * (1 - 0.2 * sm(tau, 0.25, 0.8));
  const x = tau - 0.8; return 0.8 * Math.exp(-2 * x) * (Math.cos(4.2 * x) + 0.476 * Math.sin(4.2 * x));
}
// the air itself (what carries the down): only the push, no swing back
function push(tau) { return tau <= 0 ? 0 : sm(tau, 0, 0.2) * Math.exp(-Math.max(tau - 0.45, 0) / 0.75); }
const GLSL_WIND = /* glsl */`
uniform float uT, uSw, uBreeze, uPre, uFl; uniform vec4 uG0, uG1, uPush;
float env(float tau) {
  if (tau <= 0.0) return 0.0;
  if (tau < 0.8) return smoothstep(0.0, 0.22, tau) * (1.0 - 0.2 * smoothstep(0.25, 0.8, tau));
  float x = tau - 0.8; return 0.8 * exp(-2.0 * x) * (cos(4.2 * x) + 0.476 * sin(4.2 * x));
}
float gustAt(vec4 g, float u) { return g.w * env(g.x - (u - g.y) / g.z); }
vec2 lean(vec2 p, float sd) {
  float w = uBreeze * (0.10 + 0.07 * sin(1.6 * uSw - 2.2 * p.x + 6.0 * sd) + 0.04 * sin(3.1 * uSw - 3.3 * p.x + 1.7 * p.y));
  w += uPre * (0.7 + 0.3 * sin(sd * 17.0));
  float e = gustAt(uG0, p.x) + gustAt(uG1, p.x);
  w += e * (0.85 + 0.3 * fract(sd * 5.3)) + uFl * sin(uSw * 13.0 + sd * 40.0) * clamp(e, 0.0, 1.0);
  vec2 lv = vec2(w, 0.22 * w);
  vec2 dd = p - uPush.xy; float l = length(dd);
  if (l < uPush.z) { float k = 1.0 - l / uPush.z; lv += dd / max(l, 0.001) * k * k * uPush.w; }
  return lv;
}
// the way a stalk bends, at s (0 at the root, 1 at the top) of a plant H high, leaning th along dir
vec3 bent(float s, float th, vec2 dir, float H) {
  float a0 = th * 0.25, kk = th * 0.75, ak = a0 + kk * s, hx, hy;
  if (kk > 0.001) { hx = (cos(a0) - cos(ak)) / kk; hy = (sin(ak) - sin(a0)) / kk; } else { hx = s * sin(a0); hy = s * cos(a0); }
  return vec3(dir.x * hx, hy - s, dir.y * hx) * H;
}`;

// ---------------------------------------------------------------- his marks: one sheet of cells, 128 px each
const CELLW = 128, NCELL = 8;
const STALK = 0, LEAF = 1, HEAD = 2, TUFT = 3, SEED = 4, HEAD2 = 5;
function* markAtlas(rand) {
  const W = CELLW * NCELL, H = CELLW;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cl = mk(), ca = mk(), gl = cl.getContext('2d', { willReadFrequently: true }), ga = ca.getContext('2d', { willReadFrequently: true });
  gl.fillStyle = 'rgb(150,150,150)'; gl.fillRect(0, 0, W, H); ga.fillStyle = '#000'; ga.fillRect(0, 0, W, H);
  ga.globalCompositeOperation = 'lighten';
  const R = (a = 0, b = 1) => a + (b - a) * rand();
  const grey = v => { v = Math.round(Math.max(0, Math.min(255, v))); return `rgb(${v},${v},${v})`; };
  let X0 = 0;
  // cell coordinates: x across (-1..1), y along (-1 is v = 0, the foot of a stroke; +1 its end, and the top of a card)
  const px = x => X0 + (x * 0.5 + 0.5) * CELLW, py = y => (y * 0.5 + 0.5) * H;
  const line = (x0, y0, x1, y1, w, v, a = 1, cap = 'round') => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * a)]]) { g.strokeStyle = st; g.lineWidth = w; g.lineCap = cap; g.beginPath(); g.moveTo(px(x0), py(y0)); g.lineTo(px(x1), py(y1)); g.stroke(); }
  };
  const curve = (x0, y0, cx, cy, x1, y1, w, v, a = 1) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * a)]]) { g.strokeStyle = st; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(x0), py(y0)); g.quadraticCurveTo(px(cx), py(cy), px(x1), py(y1)); g.stroke(); }
  };
  const poly = (pts, v, a = 1) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * a)]]) { g.fillStyle = st; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)))); g.closePath(); g.fill(); }
  };
  const ell = (x, y, rx, ry, v, a = 1, rot = 0) => {
    for (const [g, st] of [[gl, grey(v)], [ga, grey(255 * a)]]) { g.fillStyle = st; g.beginPath(); g.ellipse(px(x), py(y), rx * CELLW / 2, ry * H / 2, rot, 0, TAU); g.fill(); }
  };
  const cell = (i, f) => { X0 = i * CELLW; for (const g of [gl, ga]) { g.save(); g.beginPath(); g.rect(X0 + 3, 3, CELLW - 6, H - 6); g.clip(); } f(); gl.restore(); ga.restore(); };

  // a stalk: a dry brush dragged up the length, its bristles in it, a lighter ridge down one side; ragged at both ends
  cell(STALK, () => {
    poly([[-0.48, -0.94], [0.5, -0.95], [0.46, 0.93], [-0.5, 0.94]], 160);
    // the bristles: dragged the length of it, broken where the brush ran dry, lighter and darker by turns
    for (let i = 0; i < 24; i++) {
      const x = R(-0.88, 0.88), edge = Math.abs(x) > 0.5; let y = R(-0.99, -0.8);
      while (y < 0.95) { const l = edge ? R(0.15, 0.6) : R(0.4, 1.4), y1 = Math.min(0.97, y + l); line(x, y, x + R(-0.05, 0.05), y1, R(3, 6), 110 + 130 * R() + (x > 0.3 ? 25 : 0), 1); y = y1 + (edge ? R(0.08, 0.3) : R(0.02, 0.1)); }
    }
    for (let y = -0.9; y < 0.9; y += R(0.2, 0.5)) line(0.38, y, 0.4, y + R(0.15, 0.4), 6, 250, 1);
    line(-0.42, -0.9, -0.4, 0.9, 5, 100, 1);
  });
  yield;
  // a thistle leaf: a narrow blade, deeply lobed, a spine at every lobe, a pale midrib
  // a thistle leaf as he flicks it: a midrib, deep ragged lobes off it by turns, each ending in a spine, and the dry
  // brush running out along it in gaps
  cell(LEAF, () => {
    line(0, -0.95, 0, 0.92, 4, 215, 1);
    let y = -0.82, side = R() < 0.5 ? 1 : -1;
    while (y < 0.78) {
      const s = (y + 0.95) / 1.9, reach = (0.45 + 0.45 * Math.sin(Math.PI * Math.min(1, s * 1.08))) * R(0.8, 1.1), dy = R(0.2, 0.3);
      poly([[side * -0.12, y - 0.02], [side * reach * 0.6, y + dy * 0.25], [side * reach, y + dy * 0.9], [side * reach * 0.4, y + dy * 0.8], [side * -0.12, y + dy * 1.1]], R(150, 200), 1);
      line(side * reach, y + dy * 0.9, side * (reach + R(0.12, 0.22)), y + dy * 1.1, 2, 230, 1);
      y += dy * R(0.45, 0.62); side = -side;
    }
    for (let k = 0; k < 6; k++) { const yy = R(-0.8, 0.8); line(R(-0.3, 0.3), yy, R(-0.5, 0.5), yy + R(0.1, 0.2), 2, R(110, 150), 1); }
    // (the gaps where the brush ran dry)
    ga.globalCompositeOperation = 'source-over'; ga.strokeStyle = '#000'; ga.lineCap = 'round';
    for (let k = 0; k < 5; k++) { const x = R(-0.7, 0.7), y0 = R(-0.9, 0.5); ga.lineWidth = R(1, 2); ga.beginPath(); ga.moveTo(px(x), py(y0)); ga.lineTo(px(x + R(-0.08, 0.08)), py(y0 + R(0.15, 0.45))); ga.stroke(); }
    ga.globalCompositeOperation = 'lighten';
  });
  yield;
  // a head: a small bud, and the spiky bracts all round it like a star (more of them upwards)
  const star = (n, len, bud) => {
    for (let k = 0; k < n; k++) {
      const a = Math.PI / 2 + (R() < 0.75 ? R(-1.6, 1.6) : R(-Math.PI, Math.PI)), l = R(len[0], len[1]), x0 = Math.cos(a) * bud * 0.8, y0 = -0.05 + Math.sin(a) * bud * 0.9;
      const x1 = Math.cos(a) * l, y1 = -0.05 + Math.sin(a) * l, nx = -Math.sin(a) * 0.035, ny = Math.cos(a) * 0.035;
      poly([[x0 + nx, y0 + ny], [x1, y1], [x0 - nx, y0 - ny]], R(200, 250), 1);
    }
    ell(0, -0.05, bud, bud * 1.15, 120, 1);
    ell(-bud * 0.3, 0.02, bud * 0.45, bud * 0.5, 170, 1);
  };
  // a head still closed: a spiny egg of a cup, the spines all over it pointing out and up, a dull fringe at its top
  cell(HEAD, () => {
    for (let k = 0; k < 26; k++) { const a = R(0, TAU), x0 = Math.cos(a) * 0.3, y0 = -0.2 + Math.sin(a) * 0.4, l = R(0.14, 0.3), b = a * 0.6 + Math.PI / 2 * 0.4; line(x0, y0, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, R(2, 3.2), R(185, 235), 1); }
    ell(0, -0.2, 0.32, 0.42, 120, 1); ell(-0.1, -0.12, 0.14, 0.22, 165, 1);
    for (let k = 0; k < 10; k++) { const x = R(-0.22, 0.22); line(x, 0.12, x * 1.3, R(0.3, 0.5), R(3, 5), R(150, 190), 1); }
    for (let k = 0; k < 12; k++) { const x = R(-0.25, 0.25), y = R(-0.5, 0.05); line(x, y, x + R(-0.1, 0.1), y + 0.12, 2.5, R(175, 215), 1); }
  });
  yield;
  cell(HEAD2, () => { star(12, [0.55, 0.92], 0.18); for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + R(-1.3, 1.3), l = R(0.5, 0.8), b = a + R(-0.5, 0.5); line(Math.cos(a) * l * 0.6, -0.05 + Math.sin(a) * l * 0.6, Math.cos(b) * l, -0.05 + Math.sin(b) * l, 3, 235, 1); } });
  yield;
  // the silk on a head gone to seed: a thin wisp of it coming out of the top of the cup, a few fine hairs fanning up,
  // thin enough to see through (drawn with the down, which is translucent; never a bright ball)
  cell(TUFT, () => {
    ell(0, -0.35, 0.16, 0.3, 225, 0.32);
    for (let k = 0; k < 46; k++) {
      const a = Math.PI / 2 + (R() + R() - 1) * 0.75, l = R(0.6, 1.45), b = R(-0.2, 0.2), x0 = R(-0.05, 0.05);
      const x1 = x0 + Math.cos(a) * l, y1 = -0.85 + Math.sin(a) * l;
      curve(x0, -0.85, x0 + Math.cos(a + b) * l * 0.5, -0.85 + Math.sin(a + b) * l * 0.5, Math.max(-0.92, Math.min(0.92, x1)), Math.min(0.92, y1), R(1.1, 1.8), R(215, 255), R(0.25, 0.6));
    }
  });
  yield;
  // a seed of the down: a small dark seed, and over it a parasol of feathery hairs
  cell(SEED, () => {
    // (as the escapee's: a dark seed with a short beak, and over it a fan of fine feathery hairs, its pappus)
    for (let k = 0; k < 40; k++) {
      const a = Math.PI / 2 + (R() + R() - 1) * 1.35, l = R(0.7, 1.0), bend = (a - Math.PI / 2) * 0.5;
      const x1 = Math.cos(a + bend) * l, y1 = -0.45 + Math.sin(a + bend) * l, cx = Math.cos(a) * l * 0.55, cy = -0.45 + Math.sin(a) * l * 0.55;
      curve(0, -0.45, cx, cy, Math.max(-0.95, Math.min(0.95, x1)), Math.min(0.95, y1), R(1.4, 2.2), R(225, 255), R(0.4, 0.75));
      for (let j = 0; j < 2; j++) { const q = 0.5 + 0.2 * j, bx = cx * (1 - q) + x1 * q, by = cy * (1 - q) + y1 * q, ba = a + (j ? 0.9 : -0.9); line(bx, by, bx + Math.cos(ba) * 0.1, by + Math.sin(ba) * 0.1, 1.1, 245, 0.35); }
    }
    ell(0, -0.5, 0.06, 0.08, 235, 0.6);
    line(0, -0.45, 0, -0.6, 2.2, 190, 0.9);
    ell(0, -0.74, 0.05, 0.13, 70, 1);
  });
  yield;
  const c = gl.getImageData(0, 0, W, H).data; yield; const d = ga.getImageData(0, 0, W, H).data; yield;
  const out = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = c[i * 4]; out[i * 4 + 3] = d[i * 4]; }
  // (the down's silk a little soft: a box blur of its alpha, twice)
  for (let pass = 0; pass < 4; pass++) {
    const x0 = (pass < 2 ? SEED : TUFT) * CELLW, A = new Float32Array(CELLW * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < CELLW; x++) { let sum = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= CELLW || yy >= H) continue; sum += out[((yy * W) + x0 + xx) * 4 + 3]; n++; } A[y * CELLW + x] = sum / n; }
    for (let y = 0; y < H; y++) for (let x = 0; x < CELLW; x++) out[((y * W) + x0 + x) * 4 + 3] = A[y * CELLW + x];
    yield;
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// brush.js's strokes(), laid a few at a time (the build runs between frames; see build)
function* strokesG({ size = 256, base = '#777', n = 900, colors = [['#999', 1]], len = [10, 26], width = [3, 7], angle = () => 0, bend = 0.25, seed = 1, lift = 0.16 } = {}) {
  const W = size, H = size, rand = rng(seed);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  const iv = document.createElement('canvas'); iv.width = W; iv.height = H; const gi = iv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  gi.fillStyle = 'rgb(90,90,90)'; gi.fillRect(0, 0, W, H);
  let total = 0; for (const c of colors) total += c[1];
  const pick = () => { let r = rand() * total; for (const c of colors) if ((r -= c[1]) <= 0) return c[0]; return colors[0][0]; };
  const light = new THREE.Color(), col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < n; i++) {
    if (i % 60 === 59) { g.getImageData(0, 0, 1, 1); gi.getImageData(0, 0, 1, 1); yield; }
    const x = rand() * W, y = rand() * H, a = angle(x / W, y / H, rand), l = len[0] + rand() * (len[1] - len[0]), w = width[0] + rand() * (width[1] - width[0]);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (rand() - 0.5) * bend * l, mx = -Math.sin(a) * b, my = Math.cos(a) * b;
    col.set(pick()); light.copy(col).lerp(white, 0.35);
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
  for (let i = 0; i < W * H * 4; i += 4) { out[i] = c[i]; out[i + 1] = c[i + 1]; out[i + 2] = c[i + 2]; out[i + 3] = d[i]; }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

const NSEED = LOWMEM ? 144 : 240;

lifeFor(145807, {
  title: /^Thistles/,
  word: 'windblown',
  // (a small work hung high: the kit keeps all of it in view over the bank; the camera stands low and to the right, so
  // the down streams across the view and the bank is a thicket, not a map)
  stage: { out: 1.25, half: 1.4, cam: { dist: 2.45, height: 0.72, side: 0.55, fov: 56, lookU: 0.2, lookOut: 0.5, lookH: 0.95, floorOut: 1.2 } },
  wake: 2, ret: 2.3,
  linger: { near: 4, max: 30 },

  // The build is done a little at a time, in slices between frames, from when the toy comes into the next room; a look
  // that comes before it is done waits for it, the picture still (start and update); a test finishes it at once.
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
      const was = [L.group.visible, this.bed.visible, this.down.visible];
      L.group.visible = this.bed.visible = this.down.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      [L.group.visible, this.bed.visible, this.down.visible] = was;
      // (the two textures go up to the card now, not in the first frame of the show)
      if (r.initTexture) { r.initTexture(this.U.tAtlas.value); r.initTexture(this.U.tGround.value); }
    }
  },

  *make(L) {
    const P = L.pal, col = (h, a = 0.18) => P.near(h, a), css = (h, a = 0.12) => col(h, a).getStyle();
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.calm = false;
    const atlas = yield* markAtlas(rng(1458));
    // his ground: rust-red, umber and olive strokes, laid on the slant he gives everything (up and over to the right)
    const ground = yield* strokesG({
      size: 256, seed: 145807, n: LOWMEM ? 520 : 820, len: [16, 40], width: [5, 10], bend: 0.3, lift: 0.14, base: css('#5a3e2a', 0.25),
      colors: [['#7e4a30', 2.2], ['#6e4028', 2], ['#8a5634', 1], ['#5a3c26', 3], ['#665640', 2.2], ['#7a6c54', 1.2], ['#3e2c1e', 2], ['#94704a', 0.7], ['#6e6a5c', 0.6]].map(([c, w]) => [css(c, 0.25), w]),
      angle: (x, y, r) => -0.55 + (r() - 0.5) * 0.8,
    });
    this.U = {
      tAtlas: { value: atlas }, tGround: { value: ground },
      uT: { value: 0 }, uSw: { value: 0 }, uBreeze: { value: 1 }, uPre: { value: 0 }, uFl: { value: 0.07 },
      uG0: { value: new THREE.Vector4(-9, G_U0, G_V, 0) }, uG1: { value: new THREE.Vector4(-9, G_U0, G_V, 0) }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) },
      uGrow: { value: 0 }, uRipe: { value: 0 }, uAway: { value: 0 }, uWall: { value: L.wall }, uExpose: { value: 0.8 },
      cSilver: { value: col('#e4ddcc', 0.1) }, cShade: { value: col('#33200f', 0.12) }, cCool: { value: col('#6c7676', 0.1) }, cDown: { value: col('#e6dece', 0.08) }, cSeed: { value: col('#4e3c2a', 0.15) },
    };
    yield* this.buildBed(L, col);
    yield;
    this.buildDown(L);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.windLo = L.voice().loop({ lp: 520, hp: 90 }); this.windHi = L.voice().loop({ lp: 7000, hp: 2600 });
    this.lv = { x: 0, y: 0 }; this.dv = [0, 0, 0]; this.dv2 = [0, 0, 0]; this.hp = [0, 0, 0];
  },

  // ---------------------------------------------------------------- the bank and the thistles: one mesh
  *buildBed(L, col) {
    const R = rng(145807 * 3 + 1), wall = L.wall;
    const pos = [], aR = [], aQ = [], aT = [], aC = [], idx = [];
    const vert = (x, y, z, r0, r1, r2, r3, q0, q1, q2, q3, t0, t1, t2, t3, c) => { pos.push(x, y, z); aR.push(r0, r1, r2, r3); aQ.push(q0, q1, q2, q3); aT.push(t0, t1, t2, t3); aC.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
    const K = new THREE.Color(1, 1, 1);
    // the bank: one sheet on the floor, its shape cut in the shader
    { const y = 0.028, a = vert(-1.2, y, -wall + 0.002, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, K), b = vert(1.25, y, -wall + 0.002, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, K),
        c = vert(1.25, y, 1.25, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, K), d = vert(-1.2, y, 1.25, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, K); idx.push(a, c, b, a, d, c); }
    const dist0 = (u, o) => Math.hypot(u, o + wall);
    const delayAt = (u, o) => 0.15 + 1.05 * Math.min(1, dist0(u, o) / 1.35) + 0.12 * R();
    // a ribbon along points [[x, y, z], ...] with half widths [w...], each point's tangent worked out from its neighbours
    const cj = new THREE.Color();
    const ribbon = (pts, ws, kind, root, H, sd, delay, c) => {
      const n = pts.length, b0 = pos.length / 3;
      for (let j = 0; j < n; j++) {
        const p = pts[j], a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        const kj = 0.84 + 0.3 * R(); cj.setRGB(c.r * kj, c.g * kj, c.b * kj);
        for (const s of [-1, 1]) vert(p[0], p[1], p[2], root[0], root[1], H, sd, kind, s, j / (n - 1), ws[j], tx, ty, tz, delay, cj);
      }
      for (let j = 0; j < n - 1; j++) { const a = b0 + j * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    };
    // a card at p (a head or its silk): aT holds (its cell, when its silk goes, when it ripens, its delay)
    const card = (p, size, kind, cell, rel, ripe, root, H, sd, delay, c) => {
      const b0 = pos.length / 3;
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) vert(p[0], p[1], p[2], root[0], root[1], H, sd, kind, x, y, size, cell, rel, ripe, delay, c);
      idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
      return b0;
    };
    // a curve rising from p0 in a plane at azimuth az (0: along u, to the right), leaning a0 from upright and curling
    // by curl over its length
    const arc = (p0, az, len, a0, curl, n, wob = 0) => {
      const pts = [[p0[0], p0[1], p0[2]]]; let x = p0[0], y = p0[1], z = p0[2]; const ca = Math.cos(az), sa = Math.sin(az), dl = len / (n - 1), ph = R() * TAU;
      for (let j = 1; j < n; j++) { const s = (j - 0.5) / (n - 1), a = a0 + curl * s + wob * Math.sin(s * 5 + ph); x += Math.sin(a) * ca * dl; z += Math.sin(a) * sa * dl; y += Math.cos(a) * dl; pts.push([x, y, z]); }
      return pts;
    };
    const pick = list => list[Math.floor(R() * list.length)];
    const STALKS = ['#c8bc9c', '#bdb08e', '#d4cbb4', '#aaa592', '#b4ae9e', '#a89a78', '#c2b48e', '#9ea3a0', '#94886c'].map(h => col(h, 0.08));
    const LEAVES = ['#a49a80', '#9a968a', '#a89c7c', '#8e9694', '#a49a80', '#9a968a', '#cfc6ae', '#a89c7c', '#d2cab4'].map(h => col(h, 0.08));
    const HEADS = ['#c8c0ac', '#bab29e', '#d2cab6', '#b0a690'].map(h => col(h, 0.08));
        const GRASS = ['#a89268', '#b4a078', '#a8864e', '#b09466', '#c4b08a', '#9a7a4c', '#bca274', '#8e6a46'].map(h => col(h, 0.32));
    const tint = new THREE.Color();
    // where the thistles stand: scattered, never two too close, thicker in the middle of the bank
    const roots = [], NPL = LOWMEM ? 34 : 50;
    for (let tries = 0; roots.length < NPL && tries < 4000; tries++) {
      const u = -0.92 + 1.96 * R(), o = -wall + 0.02 + 1.02 * R(), r = bankR(u, o);
      if (r > 0.84 || R() < r * r * 0.6) continue;
      if (roots.some(q => Math.hypot(q[0] - u, q[1] - o) < 0.11)) continue;
      roots.push([u, o]);
    }
    this.heads = [];
    // a head on the end of a stalk (and on some of them the silk, later)
    const headAt = (p, d, u, o, Ht, sd, delay, small = 1) => {
      const dl = Math.hypot(d[0], d[1], d[2]) || 1, size = (0.036 + 0.024 * R()) * small, c = [p[0] + d[0] / dl * size * 0.25, p[1] + d[1] / dl * size * 0.25, p[2] + d[2] / dl * size * 0.25];
      const hd = { p: c, root: [u, o], H: Ht, sd, delay: delay + 0.12, size, ripe: R() < (LOWMEM ? 0.2 : 0.18) * small, rel: -1, base: -1, silk: -1 };
      hd.base = card(c, size, 3, HEAD, hd.ripe ? 1e4 : R() < 0.55 ? -2 : -1, 0, [u, o], Ht, sd, hd.delay, tint.copy(pick(HEADS)).multiplyScalar(0.9 + 0.16 * R()).clone());
      this.heads.push(hd);
    };
    const tipOf = q => [q[q.length - 1], q[q.length - 1].map((v, k) => v - q[q.length - 2][k])];
    let pi = 0;
    for (const [u, o] of roots) {
      if (pi++ % 3 === 2) yield;
      const back = 1 - clamp01((o + wall) / 1.0), mid = 1 - 0.3 * Math.min(1, Math.abs(u - 0.05));
      const H = (0.3 + 0.32 * back) * mid * (0.85 + 0.32 * R()), sd = R(), delay = delayAt(u, o);
      // windblown before the wind comes: most lean over to the right, as every stroke of his does, some across, a few
      // the other way; bowed, or bent back in an S, so that they cross one another
      const az = R() < 0.78 ? (R() - 0.5) * 1.5 : Math.PI + (R() - 0.5) * 1.4, lean0 = 0.16 + 0.34 * R(), curl = (R() - 0.3) * 0.8;
      const stem = arc([u, 0, o], az, H / Math.max(0.6, Math.cos(lean0 + curl * 0.5)), lean0, curl, 7, 0.07);
      // the top of the stalk is where its height is measured
      const Ht = Math.max(0.12, stem[stem.length - 1][1]);
      tint.copy(pick(STALKS)).multiplyScalar(0.88 + 0.2 * R()); const cs = tint.clone();
      ribbon(stem, stem.map((_, j) => lerp(0.0046, 0.0026, j / (stem.length - 1))), 1, [u, o], Ht, sd, delay, cs);
      const tips = [tipOf(stem)];
      // its branches: two to four, out from the upper part, curving up, each ending in a head; some fork again
      const nb = 1 + Math.floor(R() * 2.8);
      for (let b = 0; b < nb; b++) {
        const j = 2 + Math.floor(R() * 4), p0 = stem[Math.min(j, stem.length - 2)], baz = az + (b % 2 ? 1 : -1) * (0.5 + 1.5 * R()) + (R() - 0.5) * 0.6;
        const br = arc(p0, baz, H * (0.26 + 0.3 * R()), 0.55 + 0.5 * R(), -0.2 - 0.45 * R(), 4, 0.05);
        const cb = tint.copy(cs).multiplyScalar(0.92 + 0.14 * R()).clone();
        ribbon(br, br.map((_, k) => lerp(0.0032, 0.002, k / (br.length - 1))), 1, [u, o], Ht, sd, delay + 0.08, cb);
        tips.push(tipOf(br));
        if (R() < 0.2) { const tw = arc(br[2], baz + (R() - 0.5) * 2, H * (0.12 + 0.12 * R()), 0.5 + 0.4 * R(), -0.3, 3); ribbon(tw, tw.map(() => 0.0019), 1, [u, o], Ht, sd, delay + 0.1, cb); tips.push(tipOf(tw)); }
      }
      // his silver is the leaves: big, jagged, spiny, curling, in pale silver-grey, cream and straw, all the way up the
      // stalk (smaller as they go up), and a rosette of the biggest round its foot, so that the bed is a mass of them
      const leaf = (p0, len, a0, curl, w, laz) => {
        const lf = arc(p0, laz, len, a0, curl, 6, 0.08);
        ribbon(lf, lf.map((_, k) => w * (k === 0 ? 0.35 : k === lf.length - 1 ? 0.5 : 1)), 2, [u, o], Ht, sd, delay + 0.04, tint.copy(pick(LEAVES)).multiplyScalar(0.88 + 0.2 * R()).clone());
      };
      const nr = LOWMEM ? 3 : 4 + Math.floor(R() * 2);
      for (let l = 0; l < nr; l++) leaf([u, 0.01, o], 0.11 + 0.1 * R(), 1.05 + 0.35 * R(), 0.5 + 0.5 * R(), 0.014 + 0.006 * R(), az + (l / nr) * TAU + R() * 0.8);
      const nl = LOWMEM ? 2 + Math.floor(R() * 2) : 3 + Math.floor(R() * 3);
      for (let l = 0; l < nl; l++) {
        const j = 1 + Math.floor(R() * (stem.length - 2.2)), up = j / (stem.length - 1), p0 = stem[j];
        leaf(p0, (0.13 - 0.07 * up) * (0.75 + 0.5 * R()), 0.6 + 0.6 * R(), 0.5 + 0.7 * R(), (0.013 - 0.004 * up) * (0.8 + 0.4 * R()), az + R() * TAU);
      }
      for (const [p, d] of tips) headAt(p, d, u, o, Ht, sd, delay);
    }
    yield;
    // dry stalks gone over, lying across the rest at a slant: the tangle (some still with a small head)
    const NF = LOWMEM ? 22 : 34;
    for (let k = 0; k < NF; k++) {
      let u, o, tries = 0; do { u = -0.85 + 1.8 * R(); o = -wall + 0.05 + 0.95 * R(); } while (bankR(u, o) > 0.8 && ++tries < 30);
      const az = R() < 0.7 ? (R() - 0.5) * 1.0 : Math.PI + (R() - 0.5) * 1.0, a0 = 0.75 + 0.45 * R(), sd = R(), delay = delayAt(u, o);
      const st = arc([u, 0, o], az, 0.22 + 0.26 * R(), a0, 0.15 + 0.25 * R(), 6, 0.06), Ht = Math.max(0.06, Math.max(...st.map(q => q[1])));
      ribbon(st, st.map((_, j) => lerp(0.0036, 0.002, j / (st.length - 1))), 1, [u, o], Ht, sd, delay, tint.copy(pick(STALKS)).multiplyScalar(0.8 + 0.2 * R()).clone());
      if (R() < 0.3) { const [p, d] = tipOf(st); headAt(p, d, u, o, Ht, sd, delay, 0.75); }
    }
    yield;
    // the dry grass between them: long flicks of ochre, tan and straw, all leaning over to the right
    const NG = LOWMEM ? 260 : 390;
    for (let made = 0, tries = 0; made < NG && tries < 20000; tries++) {
      if (made % 60 === 59) yield;
      const u = -1.02 + 2.15 * R(), o = -wall + 0.01 + 1.12 * R(), r = bankR(u, o);
      if (r > 0.98 || (r > 0.75 && R() > (0.98 - r) / 0.23)) continue;
      const back = 1 - clamp01((o + wall) / 1.05), Hb = (0.08 + 0.2 * R() + 0.08 * back) * (1 - 0.4 * sm(r, 0.6, 1)), sd = R();
      const az = (R() - 0.5) * 1.2 + (R() < 0.2 ? Math.PI * (R() < 0.5 ? 0.5 : -0.5) : 0), a0 = 0.3 + 0.45 * R(), curl = 0.15 + 0.4 * R();
      const bl = arc([u, 0, o], az, Hb / Math.max(0.35, Math.cos(a0 + curl * 0.5)), a0, curl, 5);
      const Hg = Math.max(0.03, bl[bl.length - 1][1]), w = 0.0035 + 0.003 * R();
      ribbon(bl, bl.map((_, j) => w * lerp(1, 0.3, j / (bl.length - 1))), 1, [u, o], Hg, sd, delayAt(u, o), tint.copy(pick(GRASS)).multiplyScalar(0.85 + 0.25 * R()).clone());
      made++;
    }
    yield;
    // the ripe heads: when the silk swells on each (it is drawn with the down, translucent)
    this.ripe = this.heads.filter(h => h.ripe);
    for (const h of this.ripe) h.ripeAt = T_RIPE + 1.1 * R();
    // when each lets go: most in the gust, as its front passes; a few in the breezes after; the rest wait for the toy
    const order = this.ripe.slice().sort((a, b) => a.p[0] - b.p[0]);
    order.forEach((h, i) => {
      const k = R();
      if (k < 0.78) h.rel0 = T_GUST + (h.p[0] - G_U0) / G_V + 0.18 + 0.12 * R();
      else if (k < 0.92) { const n = Math.floor(R() * 4); h.rel0 = B_T0 + n * B_P + (h.p[0] - G_U0) / B_V + 0.22 + 0.1 * R(); }
      else h.rel0 = 1e4;
      h.rel = h.rel0;
    });
    // the down: so many seeds to each ripe head
    this.per = Math.max(2, Math.min(4, Math.floor(NSEED / Math.max(1, this.ripe.length))));
    this.ripe.forEach((h, i) => { h.s0 = i * this.per; });
    this.byRel = this.ripe.slice().sort((a, b) => a.rel0 - b.rel0);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 4)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(aQ, 4));
    const at = new THREE.Float32BufferAttribute(aT, 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aT', at);
    g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3)); g.setIndex(idx);
    this.aT = at; this.setRel(true);
    const U = this.U;
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: true });      // (transparent so it draws after the lamp pool's decal, which otherwise lightens every foot on the floor)
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; attribute vec4 aQ; attribute vec4 aT; attribute vec3 aC;\nuniform float uGrow, uRipe, uAway;\nvarying vec3 vC; varying vec4 vQ; varying vec3 vK; varying vec2 vLoc;' + GLSL_WIND)
        .replace('#include <project_vertex>', /* glsl */`vec4 mvPosition;
{
  vec3 P = position; float kind = aQ.x, th = 0.0, tuft = 0.0;
  vC = aC; vLoc = P.xz;
  if (kind < 0.5) { mvPosition = modelViewMatrix * vec4(P, 1.0); vQ = vec4(0.0); vK = vec3(0.0); }
  else {
    // it comes up as the bank reaches it (a little past, and back), and goes down the same way
    float g = clamp((uGrow - aT.w) / 0.45, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g) * (1.0 + 0.16 * sin(g * 3.14159));
    vec2 root = aR.xy; float H = aR.z, sd = aR.w;
    vec2 lv = lean(root, sd); float ll = length(lv); th = min(ll, 1.3); vec2 dir = ll > 0.0001 ? lv / ll : vec2(1.0, 0.0);
    float s = P.y / H;
    vec3 D = bent(min(s, 1.0), th, dir, H);
    if (s > 1.0) D += (D - bent(0.97, th, dir, H)) / 0.03 * (s - 1.0);
    vec3 R3 = vec3(root.x, 0.0, root.y), Q = R3 + (P + D - R3) * g;
    mvPosition = modelViewMatrix * vec4(Q, 1.0);
    if (kind < 2.5) {
      // a stroke along the stalk, a blade or a leaf: as wide as it is, across the way it now goes, seen from here
      vec3 D2 = bent(min(s + 0.03, 1.0), th, dir, H);
      vec3 Td = normalize(aT.xyz + (D2 - D) / (0.03 * H) * aT.y);
      vec2 ax = (modelViewMatrix * vec4(Td, 0.0)).xy; float al = length(ax); ax = al > 0.0001 ? ax / al : vec2(0.0, 1.0);
      mvPosition.xy += vec2(-ax.y, ax.x) * aQ.y * aQ.w * g;
      vQ = vec4(kind, aQ.y * 0.5 + 0.5, aQ.z, kind < 1.5 ? ${STALK.toFixed(1)} : ${LEAF.toFixed(1)});
    } else {
      // a head (it opens after its stalk is up) or its silk (it swells as it ripens, and goes when the wind takes it)
      float sz = aQ.w * g;
      float cell = aT.x;
      if (kind < 3.5) {
        // a head: a closed cup until its silk has gone, then his silver star, a little bigger
        float open = aT.y < -1.5 ? 1.0 : aT.y < 0.0 ? 0.0 : max(uAway, smoothstep(aT.y + 0.05, aT.y + 0.4, uT));
        cell = open > 0.5 ? ${HEAD2.toFixed(1)} : ${HEAD.toFixed(1)};
        sz *= smoothstep(aT.w + 0.15, aT.w + 0.6, uGrow) * (open > 0.5 ? 0.75 + 0.5 * open : 0.85 - 0.15 * open);
      } else {
        float gone = aT.y < 0.0 ? 0.0 : smoothstep(aT.y - 0.05, aT.y + 0.18, uT);
        tuft = smoothstep(aT.z, aT.z + 0.7, uRipe) * (1.0 - gone) * (1.0 - uAway);
        sz *= tuft * (0.55 + 0.45 * tuft);
      }
      // (upright, as he set them, a little turned each; bowed over with its stalk)
      float a = (fract(sd * 3.7) - 0.5) * (kind < 3.5 ? 1.2 : 0.6) + 0.2 * sin(uSw * 1.7 + sd * 9.0) * min(th, 1.0) - 0.6 * th * dir.x, ca = cos(a) * 0.5, sa = sin(a) * 0.5;
      mvPosition.xy += vec2(ca * aQ.y - sa * aQ.z, sa * aQ.y + ca * aQ.z) * sz;
      vQ = vec4(kind, aQ.y * 0.5 + 0.5, aQ.z * 0.5 + 0.5, cell);
    }
    vK = vec3(th, Q.y, tuft);
  }
}
gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas, tGround; uniform float uGrow, uWall, uExpose; uniform vec3 cSilver, cShade, cCool;\nvarying vec3 vC; varying vec4 vQ; varying vec3 vK; varying vec2 vLoc;' + GLSL_BANK)
        .replace('#include <map_fragment>', /* glsl */`{
  vec3 c;
  if (vQ.x < 0.5) {
    // the bank: his strokes, cut to its broken edge; it spreads from under the picture, stroke by stroke
    vec2 p = vLoc; vec4 gs = texture2D(tGround, vec2(p.x, -p.y) / 0.55);
    vec4 gb = texture2D(tGround, vec2(p.y, p.x) / 1.7 + 0.37);
    float br = bankR(p) + (gs.a - 0.6) * 0.34 + (gb.a - 0.6) * 0.16;
    if (br > 0.88) discard;
    // (its outermost touches thin out stroke by stroke, the weaker touches of his going first, not cut like paper)
    if (smoothstep(0.7, 0.88, br) > gs.a * 1.1 - 0.05) discard;
    // (it comes up with the plants, a little behind them, stroke by stroke: each touch of his appears whole)
    float rg = max(0.0, uGrow - 0.3) * 1.3;
    if (length(p - vec2(0.0, -uWall)) + (gs.a - 0.6) * 0.7 > rg) discard;
    c = gs.rgb;
    // the rust of his bank at the back, browner towards you; and the shade of the tangle over it
    c = mix(c, c * vec3(0.82, 0.86, 0.84), smoothstep(0.1, 0.9, p.y));
    c *= mix(0.5, 0.3, (1.0 - smoothstep(0.3, 0.8, br)));
  } else {
    vec4 tx = texture2D(tAtlas, vec2((vQ.w + clamp(vQ.y, 0.02, 0.98)) / ${NCELL.toFixed(1)}, clamp(vQ.z, 0.02, 0.98)));
    if (tx.a < 0.5) discard;
    c = vC * (0.45 + 0.75 * tx.r);
    // the light and the shade: down in the tangle, and most of all in its middle, a deep warm dark; the tops in the light
    float lit = smoothstep(0.03, 0.55, vK.y), heart = 1.0 - smoothstep(0.25, 0.9, bankR(vLoc));
    vec3 dark = cShade * (1.4 + 0.8 * tx.r);
    if (vQ.x > 1.5 && vQ.x < 2.5) {
      // a leaf: pale silver-grey, cream and straw; in the shade of the tangle it goes a cool blue-grey, then dark
      c *= mix(0.74, 1.0, vQ.y);
      float ll = smoothstep(0.06, 0.48, vK.y);
      c = mix(c, mix(dark, cCool * (0.8 + 0.4 * tx.r), 0.4), clamp((1.0 - ll) * (0.4 + 0.3 * heart) + 0.35 * (1.0 - smoothstep(0.0, 0.07, vK.y)), 0.0, 0.8));
      // (the rosette lying at the foot is in the plants' shade, never a pale scrap on the floor)
      c = mix(c, cSilver * (0.8 + 0.3 * tx.r), smoothstep(0.5, 1.15, vK.x) * 0.25 * ll);
    } else if (vQ.x < 2.5) {
      // a stroke: its far side darker; silver only where the light catches its upper end, or where the wind bows it over
      c *= mix(0.72, 1.06, vQ.y);
      c = mix(c, dark, clamp((1.0 - lit) * (0.5 + 0.36 * heart), 0.0, 0.88));
      float tip = smoothstep(0.55, 1.0, vQ.z) * smoothstep(0.22, 0.5, vK.y);
      c = mix(c, cSilver * (0.75 + 0.35 * tx.r), tip * 0.4 + smoothstep(0.5, 1.15, vK.x) * 0.3 * lit);
    } else if (vQ.x < 3.5) c = mix(c, dark, clamp((1.0 - lit) * 0.7, 0.0, 0.85)) * 0.88;
  }
  // (the game's film curve lifts and greys a middle tone: laid in a little richer, it comes out as he painted it)
  diffuseColor.rgb = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, vQ.x < 0.5 ? 0.92 : 1.0) * uExpose;
}`);
    };
    m.customProgramCacheKey = () => 'thistles-bed';
    const mesh = this.bed = new THREE.Mesh(g, m);
    mesh.matrixAutoUpdate = false; mesh.matrix.makeBasis(this.T3, this.UP, this.N3).setPosition(L.floor(0, 0)); mesh.frustumCulled = false; mesh.renderOrder = 5;
    L.add(mesh);
  },

  // the silks' times (when each lets go) into the mesh: all of them, or only those that changed
  setRel(all) {
    const A = this.aT.array; let lo = 1e9, hi = -1;
    for (const h of this.ripe) {
      if (!all && h.relSet === h.rel) continue;
      h.relSet = h.rel; for (let k = 0; k < 4; k++) A[(h.base + k) * 4 + 1] = h.rel;
      lo = Math.min(lo, h.base * 4); hi = Math.max(hi, h.base * 4 + 16);
    }
    if (hi < 0) return;
    this.aT.clearUpdateRanges(); this.aT.addUpdateRange(lo, hi - lo); this.aT.needsUpdate = true;
  },

  // ---------------------------------------------------------------- the thistledown: one quad to each seed
  buildDown(L) {
    const n = NSEED, base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.attributes.position); g.instanceCount = n;
    const aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aS = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    aP.setUsage(THREE.DynamicDrawUsage); aS.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', aP); g.setAttribute('aS', aS);
    const S = this.S = {
      n, aP, aS, P: aP.array, Q: aS.array, st: new Uint8Array(n), vx: new Float32Array(n), vy: new Float32Array(n), vz: new Float32Array(n),
      sx: new Float32Array(n), sy: new Float32Array(n), sz: new Float32Array(n), ph: new Float32Array(n), sp: new Float32Array(n), size: new Float32Array(n), born: new Float32Array(n),
      tu: new Float32Array(n), th: new Float32Array(n), dl: new Float32Array(n),
    };
    const R = rng(77123);
    for (let i = 0; i < n; i++) { S.ph[i] = R() * TAU; S.sp[i] = (R() - 0.5) * 2.4; S.size[i] = 0.05 + 0.024 * R(); S.tu[i] = (R() - 0.5) * 0.5; S.th[i] = 0.06 + 0.32 * R(); S.dl[i] = 0.35 * R(); }
    const U = this.U;
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aP; attribute vec4 aS; uniform float uSw; varying vec2 vUv2; varying float vA; varying float vCell;')
        .replace('#include <project_vertex>', /* glsl */`
  vec4 mvPosition = modelViewMatrix * vec4(aP.xyz, 1.0);
  // a seed hangs under its parasol: upright, rocking a little, laid over the way the air takes it
  float lie = step(1.0, aS.z), ph = fract(aS.z) * 6.2832, a = aS.y, ca = cos(a), sa = sin(a), s = aS.x * (1.0 - 0.3 * lie);
  vec2 q = vec2(position.x * (0.5 + 0.5 * abs(cos(ph + uSw * 0.8 * (1.0 - lie)))), position.y);
  mvPosition.xy += vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y) * s;
  mvPosition.y -= lie * s * 0.3;
  gl_Position = aP.w < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mvPosition;
  vUv2 = position.xy + 0.5; vA = aP.w; vCell = aS.w;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; uniform vec3 cDown, cSeed; uniform float uExpose; varying vec2 vUv2; varying float vA; varying float vCell;')
        .replace('#include <map_fragment>', /* glsl */`{
  vec4 tx = texture2D(tAtlas, vec2((floor(vCell + 0.5) + clamp(vUv2.x, 0.02, 0.98)) / ${NCELL.toFixed(1)}, clamp(vUv2.y, 0.02, 0.98)));
  float a = tx.a * vA; if (a < 0.03) discard;
  vec3 c = mix(cSeed, cDown, smoothstep(0.3, 0.75, tx.r));
  diffuseColor = vec4(c * uExpose, a);
}`);
    };
    m.customProgramCacheKey = () => 'thistles-down';
    const mesh = this.down = new THREE.Mesh(g, m);
    mesh.matrixAutoUpdate = false; mesh.matrix.makeBasis(this.T3, this.UP, this.N3).setPosition(L.floor(0, 0)); mesh.frustumCulled = false; mesh.renderOrder = 7;
    L.add(mesh);
  },

  // ---------------------------------------------------------------- the wind here (as the shader has it)
  gusts(T, calm) {
    // the gust, and the breeze that last came (two slots: the one before still swinging as the next comes)
    const ca = calm ? 0.5 : 1, U = this.U;
    U.uG0.value.set(T - T_GUST, G_U0, G_V * (calm ? 0.7 : 1), G_A * ca);
    const n = T < B_T0 ? -1 : Math.floor((T - B_T0) / B_P);
    if (n >= 0) U.uG1.value.set(T - (B_T0 + n * B_P), G_U0, B_V * (calm ? 0.7 : 1), B_A * ca * (n % 2 ? 0.8 : 1));
    else U.uG1.value.set(-9, G_U0, B_V, 0);
    U.uPre.value = -0.13 * ca * sm(T, T_HUSH + 0.1, T_GUST - 0.05) * (1 - sm(T, T_GUST, T_GUST + 0.3));
  },
  lean(u, o, sd, out) {
    const U = this.U, sw = U.uSw.value, g0 = U.uG0.value, g1 = U.uG1.value, p = U.uPush.value;
    let w = U.uBreeze.value * (0.10 + 0.07 * Math.sin(1.6 * sw - 2.2 * u + 6 * sd) + 0.04 * Math.sin(3.1 * sw - 3.3 * u + 1.7 * o));
    w += U.uPre.value * (0.7 + 0.3 * Math.sin(sd * 17));
    const e = g0.w * env(g0.x - (u - g0.y) / g0.z) + g1.w * env(g1.x - (u - g1.y) / g1.z);
    w += e * (0.85 + 0.3 * ((sd * 5.3) % 1)) + U.uFl.value * Math.sin(sw * 13 + sd * 40) * clamp01(e);
    out.x = w; out.y = 0.22 * w;
    const dx = u - p.x, dz = o - p.y, l = Math.hypot(dx, dz);
    if (l < p.z) { const k = 1 - l / p.z, f = k * k * p.w / Math.max(l, 0.001); out.x += dx * f; out.y += dz * f; }
    return out;
  },
  bent(s, th, dx, dz, H, out) {
    const a0 = th * 0.25, kk = th * 0.75, ak = a0 + kk * s; let hx, hy;
    if (kk > 0.001) { hx = (Math.cos(a0) - Math.cos(ak)) / kk; hy = (Math.sin(ak) - Math.sin(a0)) / kk; } else { hx = s * Math.sin(a0); hy = s * Math.cos(a0); }
    out[0] = dx * hx * H; out[1] = (hy - s) * H; out[2] = dz * hx * H; return out;
  },
  // where a head is now, bent as the wind has it (the shader's sums)
  headAt(h, out) {
    const lv = this.lean(h.root[0], h.root[1], h.sd, this.lv), ll = Math.hypot(lv.x, lv.y), th = Math.min(ll, 1.3), dx = ll > 1e-4 ? lv.x / ll : 1, dz = ll > 1e-4 ? lv.y / ll : 0;
    const s = h.p[1] / h.H, D = this.bent(Math.min(s, 1), th, dx, dz, h.H, this.dv);
    if (s > 1) { const D2 = this.bent(0.97, th, dx, dz, h.H, this.dv2); for (let k = 0; k < 3; k++) D[k] += (D[k] - D2[k]) / 0.03 * (s - 1); }
    out[0] = h.p[0] + D[0]; out[1] = h.p[1] + D[1]; out[2] = h.p[2] + D[2];
    return out;
  },

  // ---------------------------------------------------------------- the down in the air
  // The silk still on the heads: each ripe head's seeds, gathered over its cup as a thin wisp, until the wind takes them
  // (translucent, with the down; it swells as the head ripens and sinks away with the plants on the Return).
  wisps(T, Rr, away) {
    const S = this.S, hp = this.hp, per = this.per;
    for (const h of this.ripe) {
      if (h.gone) continue;
      const k = away ? 0 : sm(T, h.ripeAt, h.ripeAt + 0.8) * (Rr >= 0 ? 1 - sm(Rr, 0.05, 0.35) : 1);
      if (k <= 0.01) { for (let j = 0; j < per; j++) S.P[(h.s0 + j) * 4 + 3] = 0; continue; }
      this.headAt(h, hp); const tilt = -0.55 * Math.max(-1.2, Math.min(1.2, this.lv.x));
      for (let j = 0; j < per; j++) {
        const i = h.s0 + j, q = i * 4, sz = h.size * (1.0 + 0.3 * j) * (0.55 + 0.45 * k), off = (j - (per - 1) / 2) * 0.006;
        S.P[q] = hp[0] + off + Math.sin(tilt) * -sz * 0.45; S.P[q + 1] = hp[1] + sz * 0.42 * Math.cos(tilt); S.P[q + 2] = hp[2]; S.P[q + 3] = (0.26 + 0.08 * j) * k;
        S.Q[q] = sz; S.Q[q + 1] = tilt + (j - 0.5) * 0.25; S.Q[q + 2] = 0; S.Q[q + 3] = TUFT;
      }
    }
  },
  resetDown() {
    const S = this.S; S.st.fill(0); for (let i = 0; i < S.n; i++) S.P[i * 4 + 3] = 0;
    this.relI = 0; this.sr = rng(4242);
  },
  release(h, T, kick) {
    if (h.gone) return; h.gone = true;
    const S = this.S, p = this.headAt(h, this.hp), R = this.sr;
    for (let j = 0; j < this.per; j++) {
      const i = h.s0 + j; if (i >= S.n) break;
      S.st[i] = 1; S.born[i] = T;
      S.P[i * 4] = p[0] + (R() - 0.5) * 0.03; S.P[i * 4 + 1] = p[1] + 0.01 + R() * 0.02; S.P[i * 4 + 2] = p[2] + (R() - 0.5) * 0.03;
      S.vx[i] = 0.3 + 0.4 * R() + (kick ? kick[0] : 0); S.vy[i] = 0.1 + 0.25 * R() + (kick ? kick[1] : 0); S.vz[i] = (R() - 0.3) * 0.2 + (kick ? kick[2] : 0);
    }
  },
  // how hard the air pushes at u just now (the gust's push and the breeze's; each dies away once it has crossed the room)
  air(u) {
    const U = this.U, g0 = U.uG0.value, g1 = U.uG1.value;
    return g0.w * push(g0.x - (u - g0.y) / g0.z) * (1 - sm(g0.x, 1.7, 2.8)) + g1.w * push(g1.x - (u - g1.y) / g1.z) * (1 - sm(g1.x, 1.6, 2.6));
  },
  // the air at (u, h, o): the gust's push (not its swing back), a breeze, eddies, and the toy's draught
  flyDown(T, dt, calm, toy) {
    const S = this.S, U = this.U, g0 = U.uG0.value, g1 = U.uG1.value, ca = calm ? 0.5 : 1, R = this.sr, wall = this.L.wall;
    const kd = dt / (0.3 + dt), tf = T * (calm ? 0.5 : 1);
    let flying = 0;
    for (let i = 0; i < S.n; i++) {
      const st = S.st[i]; if (st === 0) continue;
      const j = i * 4; let u = S.P[j], h = S.P[j + 1], o = S.P[j + 2];
      if (st === 2) {
        // lying on the floor: a strong gust, or the toy going by, lifts it again
        const e = this.air(u);
        let lift = e > 0.55 && R() < dt * 1.5 ? 1 : 0, kx = 0, kz = 0;
        if (toy && toy.v > 0.25) { const dx = u - toy.u, dz = o - toy.o, d = Math.hypot(dx, dz); if (d < 0.42) { lift = 1; const f = (1 - d / 0.42) * (0.5 + toy.v * 0.6) / Math.max(d, 0.02); kx = dx * f + toy.vu * 0.5; kz = dz * f + toy.vo * 0.5; } }
        if (lift) { S.st[i] = 1; S.vx[i] = 0.2 + kx; S.vy[i] = 0.45 + 0.5 * R() + (toy ? toy.v * 0.4 : 0); S.vz[i] = kz; }
        else { S.Q[j + 2] = 1 + S.ph[i] / TAU * 0.999; continue; }
      }
      flying++;
      const ph = S.ph[i];
      const e = this.air(u);
      const hi = 1 - sm(h, 0.6, 0.98);
      let ax = 0.04 * ca + 0.72 * e + (0.1 + 0.2 * e) * Math.sin(2.7 * h + 1.3 * o + 1.1 * tf + ph);
      let ay = -0.15 + 0.4 * e * hi + (0.08 + 0.1 * e) * Math.cos(2.1 * u - 0.9 * tf + ph * 1.3);
      let az = (0.62 + 0.7 * S.tu[i]) * e + 0.1 + (0.09 + 0.12 * e) * Math.sin(1.9 * u + 2.3 * h - 1.3 * tf + ph * 0.7);
      // (only the room's own wall turns it)
      const uw = 1.1 + 1.4 * S.dl[i]; if (u > uw) { ax -= (u - uw) * 1.4; ay -= (u - uw) * 0.25; } if (o > 1.8) az -= (o - 1.8) * 1.6;      // (each seed slows at its own distance, so the down spreads as it settles)
      // a slow thermal over the bank, in the lamp's warmth: some seeds ride up for a while before they sink
      ay += S.th[i] * 0.18 * Math.max(0, Math.sin(0.4 * tf + ph));
      if (toy && toy.v > 0.08) {
        const dx = u - toy.u, dy = h - 0.15, dz = o - toy.o, d = Math.hypot(dx, dy, dz);
        if (d < 0.5) { const f = (1 - d / 0.5) * (0.4 + toy.v * 0.8) / Math.max(d, 0.03); ax += dx * f + toy.vu * 0.4; ay += Math.abs(dy) * f + 0.2 * toy.v; az += dz * f + toy.vo * 0.4; }
      }
      S.vx[i] += (ax * ca - S.vx[i]) * kd; S.vy[i] += (ay * (calm ? 0.7 : 1) - S.vy[i]) * kd; S.vz[i] += (az * ca - S.vz[i]) * kd;
      u += S.vx[i] * dt; h += S.vy[i] * dt; o += S.vz[i] * dt;
      // kept under a metre, low near the wall under the picture, and inside the room
      const cap = Math.min(0.9, Math.abs(u) < 0.75 ? 0.5 + 0.8 * Math.max(0, o) : 0.9);
      if (h > cap) { h = cap; if (S.vy[i] > 0) S.vy[i] *= 0.3; }
      if (u > 1.85) { u = 1.85; S.vx[i] = Math.min(S.vx[i], 0); } else if (u < -1.9) { u = -1.9; S.vx[i] = Math.max(S.vx[i], 0); }
      if (o < -wall + 0.03) { o = -wall + 0.03; S.vz[i] = Math.max(S.vz[i], 0); } else if (o > 2.5) { o = 2.5; S.vz[i] = Math.min(S.vz[i], 0); }
      const fl = bankR(u, o) < 0.85 ? 0.034 : 0.006;
      if (h <= fl && S.vy[i] <= 0) { h = fl; S.st[i] = 2; S.vx[i] = S.vy[i] = S.vz[i] = 0; S.Q[j + 1] = (ph / TAU - 0.5) * 2.6; }
      S.P[j] = u; S.P[j + 1] = h; S.P[j + 2] = o;
      // it rocks under its parasol, and leans the way it is carried
      // (it hangs under its plume, rocking, laid over the way the air carries it; it turns about its stem in the shader)
      if (S.st[i] === 1) { S.Q[j + 1] = 0.4 * Math.sin(tf * (0.9 + 0.5 * Math.abs(S.sp[i])) + ph) - Math.max(-0.9, Math.min(0.9, S.vx[i] * 0.5)); S.Q[j + 2] = S.ph[i] / TAU * 0.999; }
    }
    return flying;
  },
  // all of them, drawn as they are now (k: how far they are out, for the Return)
  drawDown(alpha) {
    const S = this.S;
    for (let i = 0; i < S.n; i++) { const j = i * 4; S.Q[j] = S.size[i]; S.Q[j + 3] = SEED; S.P[j + 3] = S.st[i] === 0 ? 0 : alpha; }
    S.aP.needsUpdate = true; S.aS.needsUpdate = true;
  },

  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.6 : 1, at = calm ? 2 : 1;
    s.hit(0.1, { d: 1.5, vol: 0.007 * v, lp: 5200, hp: 1400, attack: 0.5 * at });                   // the bank and the thistles coming up: a dry rustle
    for (let k = 0; k < 7; k++) s.hit(0.45 + k * 0.17 + 0.05 * Math.sin(k * 7), { d: 0.05, vol: 0.006 * v, hp: 2600, lp: 7000, attack: 0.004 * at });      // stalks unbending
    for (let k = 0; k < 3; k++) s.hit(T_RIPE + 0.25 + k * 0.38, { d: 0.5, vol: 0.004 * v, bp: 5200, q: 0.8, attack: 0.25 * at });        // the silk swelling
    s.hit(T_HUSH + 0.15, { d: 1.6, vol: 0.006 * v, lp: 600, hp: 110, attack: 0.9 * at });                  // the wind, far off, coming
    s.hit(T_GUST - 0.15, { d: 2.6, vol: 0.017 * v, lp: 1500, hp: 180, attack: (calm ? 0.6 : 0.3) });       // the gust
    s.hit(T_GUST + 0.25, { d: 2.2, vol: 0.006 * v, hp: 3800, attack: 0.45 * at });                         // the silk torn off, a hiss
    for (let k = 0; k < 12; k++) s.hit(T_GUST + 0.15 + k * 0.12 + 0.04 * Math.sin(k * 3.3), { d: 0.04, vol: 0.007 * v * (1 - k / 16), hp: 3000, lp: 8000, attack: 0.003 * at });      // the stalks rattling as it passes
    s.loop(B_T0 - 0.2, B_P, [{ t: 0, noise: true, d: 2.0, vol: 0.006 * v, lp: 1100, hp: 160, attack: 0.5 * at }, { t: 0.5, noise: true, d: 0.04, vol: 0.004 * v, hp: 3000, attack: 0.004 }, { t: 0.75, noise: true, d: 0.04, vol: 0.003 * v, hp: 3200, attack: 0.004 }]);
    return s.done();
  },

  hideAll() { if (!this.done) return; this.bed.visible = false; this.down.visible = false; },
  live() { return this.done === true && this.ready !== false; },
  start(L, resumed) {
    this.L = L; this.shown = false; this.waited = !this.live(); this.k0 = null; this.wait = 0;
    if (!resumed) {
      this.T = 0; this.Toff = 0; this.told = false;
      if (this.done) { for (const h of this.ripe) { h.rel = h.rel0; h.gone = false; } this.setRel(true); this.resetDown(); }
      this.hideAll();
    } else this.Toff = (this.T || 0) - L.t;
    if (!this.waited && this.band) this.band.from(L.t + this.Toff);
  },
  back(L) { this.hurry = false; this.k0 = { T: this.T, grow: this.U ? this.U.uGrow.value : 0 }; if (this.done) { const S = this.S; for (let i = 0; i < S.n; i++) { S.sx[i] = S.P[i * 4]; S.sy[i] = S.P[i * 4 + 1]; S.sz[i] = S.P[i * 4 + 2]; } } },
  end() { this.hurry = false; this.hideAll(); if (this.windLo) { this.windLo.set(0); this.windHi.set(0); } },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.T = 0; this.Toff = 0; },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.wait = L.t; this.hideAll(); return; }
    this.hurry = false;
    const ret = L.phase === 'return', U = this.U;
    if (ret && !this.shown) { this.hideAll(); return; }
    if (!ret && !this.shown) { this.shown = true; if (this.waited) { this.waited = false; this.Toff -= this.wait; this.band.from(L.t + this.Toff); } }
    if (L.phase === 'wake' || L.phase === 'play') this.T = L.t + this.Toff; else this.T += dt;
    const T = this.T, calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(T); }
    const away = !!this.away; this.away = false;                 // (the thistledown is out in the building: src/escape/thistledown.js)
    const Rr = ret ? L.ret : 0;
    // the bank and the thistles: up out of the floor, and back down into it
    U.uGrow.value = ret ? lerp(Math.min(2.2, this.k0.grow), -0.7, sm(Rr, 0.2, 0.95)) : Math.min(2.2, T);
    U.uRipe.value = T; U.uT.value = T; U.uSw.value = T * (calm ? 0.5 : 1);
    U.uBreeze.value = calm ? 0.55 : 1; U.uFl.value = calm ? 0.035 : 0.07; U.uAway.value = away ? 1 : 0;
    this.gusts(T, calm);
    // the toy, if it is in the bank (or near it)
    const G = L.k.G, veh = G.vehicle; let toy = null;
    if (veh && Math.abs(veh.pos.y - L.y) < 0.5) {
      const dx = veh.pos.x - L.cx, dz = veh.pos.z - L.cz, tu = dx * L.tx + dz * L.tz, to = dx * L.nx + dz * L.nz;
      if (tu > -2.2 && tu < 2.4 && to < 2.8) { const t = this.toy || (this.toy = {}); t.u = tu; t.o = to; t.vu = veh.vel.x * L.tx + veh.vel.z * L.tz; t.vo = veh.vel.x * L.nx + veh.vel.z * L.nz; t.v = Math.hypot(t.vu, t.vo); toy = t; }
    }
    if (toy && bankR(toy.u, toy.o) < 1.25) U.uPush.value.set(toy.u, toy.o, 0.34, calm ? 1.0 : 1.6); else U.uPush.value.set(0, 0, 0, 0);
    // the silk lets go: as the wind's front passes, or as the toy brushes it
    if (!ret && !away) {
      const by = this.byRel; while (this.relI < by.length && by[this.relI].rel0 <= T) { const h = by[this.relI++]; if (!h.gone) this.release(h, h.rel0, null); }
      if (toy && T > T_RIPE + 1.2) {
        let changed = false;
        for (const h of this.ripe) {
          if (h.gone || h.p[1] > 0.55) continue;
          const dx = h.p[0] - toy.u, dz = h.p[2] - toy.o;
          if (dx * dx + dz * dz < 0.06) { h.rel = T; changed = true; this.release(h, T, [toy.vu * 0.4, 0.35 + toy.v * 0.3, toy.vo * 0.4]); if (!L.quiet) this.tick(L, 0.6); }
        }
        if (changed) this.setRel(false);
      }
    }
    // (while the down is out in the building, the silk the wind would have taken is simply gone with it)
    if (away && !ret) { const by = this.byRel; while (this.relI < by.length && by[this.relI].rel0 <= T) by[this.relI++].gone = true; }
    const flying = away ? 0 : this.flyDown(T, dt, calm, toy);
    // the Return: the down drifts back to the wall and in under the frame
    let alpha = 1;
    if (ret) {
      const S = this.S, wall = L.wall;
      for (let i = 0; i < S.n; i++) {
        if (S.st[i] === 0) continue;
        const j = i * 4, k = ease.inOut(clamp01((Rr - S.dl[i]) / 0.55));
        S.P[j] = lerp(S.sx[i], S.tu[i], k); S.P[j + 1] = lerp(S.sy[i], 0.08 + S.th[i] * 0.6, k) + 0.18 * Math.sin(Math.PI * k); S.P[j + 2] = lerp(S.sz[i], -wall + 0.02, k);
        S.P[j + 3] = 1 - sm(k, 0.7, 1);
      }
      alpha = -1;
    }
    if (alpha >= 0) this.drawDown(1);
    else { const S = this.S; for (let i = 0; i < S.n; i++) { if (S.st[i] === 0) S.P[i * 4 + 3] = 0; S.Q[i * 4] = S.size[i]; S.Q[i * 4 + 3] = SEED; } S.aP.needsUpdate = true; S.aS.needsUpdate = true; }
    this.wisps(T, ret ? Rr : -1, away);
    this.bed.visible = true; this.down.visible = !away && (T > T_RIPE || ret);

    // ---- sound: the wind, low, and the silk's hiss, by how hard it blows here
    const v = L.voice(); v.place();
    if (!L.quiet) {
      const g0 = U.uG0.value, g1 = U.uG1.value, wc = Math.max(0, g0.w * push(g0.x - (0.2 - g0.y) / g0.z) + g1.w * push(g1.x - (0.2 - g1.y) / g1.z));
      const fade = ret ? 1 - Rr : 1, lv = calm ? 0.55 : 1, tau = calm ? 0.5 : 0.15;
      this.windLo.set(fade * lv * (0.002 + 0.016 * wc * wc), tau); this.windHi.set(fade * lv * (0.0006 + 0.00004 * Math.min(flying, 120) * (0.3 + wc)), tau);
      if (toy && toy.v > 0.3 && bankR(toy.u, toy.o) < 0.9 && (this.rustle = (this.rustle || 0) - dt) < 0) { this.rustle = 0.12 + 0.1 * Math.random(); this.tick(L, Math.min(1, toy.v)); }
    }
    if (!ret && L.phase !== 'linger' && L.phase !== 'after') {
      this.band.play(T);
      if (!L.quiet && !away && !this.told && T > T_SAY && T < T_SAY + 4) { this.told = true; L.k.say('The wind takes the thistledown.', 3); }
    }
  },
  // a dry rattle among the stalks
  tick(L, k) { const v = L.voice(); if (!v.ctx) return; noise(v, 0, { d: 0.04 + 0.03 * Math.random(), vol: 0.005 * k * (L.calm ? 0.5 : 1), hp: 2600 + 1200 * Math.random(), lp: 8000, attack: 0.003 }); },
});
