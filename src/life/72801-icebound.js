// John Henry Twachtman, Icebound (c. 1889), Gallery 264. The word: current.
//
// A winter brook in the hills round his home in Greenwich, Connecticut, almost square, painted thick: everything under
// snow, the banks heaped in creamy strokes with lavender in their shade, grey-violet rocks showing through, thin trees
// with their last orange leaves still on them, and through the middle the one thing not bound: the open water. It comes
// down over the stones at the back, white, lies in a still pale pool in the middle, and runs out dark and green at the
// front between snow-capped stones and shelves of ice. The museum says it: the snow and ice are drawn against the water
// in "sinuous curves" that "suggest movement in an otherwise tranquil environment", and he thought the frozen land good
// for "contemplation and regeneration". The picture is still, and the water in it is not. So the word is the current,
// and the show is the brook still running under all that winter, and what it does to the ice.
//
// Look at it and his snow comes out from under the picture across the floor, heaped in his thick strokes, cream and
// pearl with lavender in the hollows, a grey-violet rock or two, a young tree on the right bank and a smaller one on
// the left with their orange leaves, a tuft of dry stalks; and the brook opens. Out of the foot of the wall it comes
// over a lip of rock, white, and the snow parts in front of it along his curves: the still pool under the picture,
// pale grey-green, the run beyond it deep green, round snow-capped stones, a second pool by the near bank, where it
// goes on under the snow. Its strokes move, slow in the pool, quicker in the run; you hear it. At the pool's left edge a
// pan of the shelf ice lies in the snow, one with the bank. It creaks. A dark line opens round its back as the current
// works at it, the snow on it trembles; a last creak, and it lets go ("The ice lets go."): it drops into the water with
// a slow slosh, a ring going out from it over the pool, rocks and settles, and the current takes it. It turns slowly as
// it goes, out of the pool and down the run, knocks softly against a snow-capped stone and swings the other way, and
// comes to the near pool, where the eddy has it: it goes round there, slowly, for as long as you look. A chickadee
// calls once. When you stop, the floe sinks, the snow closes over the water and draws back under the picture.
//
// And the toy can play with it. Stop looking and it all stays while the toy is near: drive into the water and the floe
// is shoved along (never solid), bumps off the banks and the stones, and the current takes it back to its eddy.
//
// What gets out: the floe itself (src/escape/icefloe.js), a pan of his ice with its crust of snow on a patch of the
// brook's open water, sliding over the gallery floors, turning as it goes. While it is out the show plays without it:
// the bay it lay in is open water, and nothing creaks.
//
// How it is made: three draw calls. The ground (one heightfield: his snow, the rocks, and the brook's water in it, its
// strokes carried along the current by a flow map, worked out in its shader); the floe (src/life/twachtman.js, shared
// with the escapee); and painted cards in one instanced mesh (the trees' stems and twigs, the orange leaves in his
// touches, the dry stalks, the crumbs of snow). The floe is 0.42 m across, a tenth of the look camera's width. The tallest
// thing is the young tree, 0.66 m, by the wall to the right of the frame (from the low cameras it stands beside the
// picture, never under it); everything else is under 0.2 m (the frame's rail is at 1.22 m), so the guard has nothing to
// cut. Nothing is solid: the toy drives through it. Nothing else in Gallery 264 is alive. It builds a slice at a time
// (the kit's L.slices; his sheets laid twenty strokes a slice and read back in strips: no slice over about 4 ms).
//
// The sounds are the brook's: its running, a gurgle now and then, the creak of the ice and its slosh, a soft knock; and
// one chickadee, the bird of a New England winter (no tune). With "Reduce motion and flashing" on (read as the show runs)
// the water moves at half speed, the floe turns half as fast, nothing trembles, and the slosh comes in softly; nothing
// here flashes at any setting. The one line says what happens.
//
// What it does not do: no figure and no creature comes out (the picture has none; the chickadee is heard, not seen), and
// the brook is not thawed: the snow stays, the ice lets go of one pan, as a brook's ice does all winter long.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, rng, flight } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score, noise } from './stagecraft.js';
import { HUE, snowSheet, waterSheet, floeGeometry, floeMaterial, floeOutline } from './twachtman.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const h2 = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ax = fx * fx * (3 - 2 * fx), ay = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ax), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ax), ay); };
const fbm = (x, y) => 0.5 * vn(x, y) + 0.3 * vn(x * 2.3 + 5.1, y * 2.1 + 1.7) + 0.2 * vn(x * 5.3 + 2.2, y * 4.7 + 8.3);
const smin = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// An ellipse's distance (near enough), and a capsule's.
const sdE = (u, o, cu, co, ru, ro) => { const x = (u - cu) / ru, y = (o - co) / ro, k0 = Math.hypot(x, y), k1 = Math.hypot(x / ru, y / ro); return k0 < 1e-6 ? -Math.min(ru, ro) : k0 * (k0 - 1) / k1; };
const sdCap = (u, o, au, ao, bu, bo, r) => { const pu = u - au, po = o - ao, du = bu - au, dO = bo - ao, t = clamp01((pu * du + po * dO) / (du * du + dO * dO)); return Math.hypot(pu - du * t, po - dO * t) - r; };
// The floe at rest, in the bay at the still pool's left edge, and its outline (shared with the escapee).
const FLOE = { u: -0.52, o: 0.42, yaw: 0.3, rx: 0.21, rz: 0.165, seed: 72801 };
const OUT = floeOutline(FLOE.seed, FLOE.rx, FLOE.rz);
// how far outside the floe's outline (u, o) is, for the floe at (fu, fo) turned by yaw (as the mesh turns it)
const floeD = (u, o, fu, fo, yaw) => {
  const du = u - fu, dO = o - fo, c = Math.cos(yaw), s = Math.sin(yaw), x = du * c - dO * s, z = du * s + dO * c;
  return Math.hypot(x, z) - OUT(Math.atan2(z, x));
};
const bayD = (u, o) => floeD(u, o, FLOE.u, FLOE.o, FLOE.yaw);
// The pools: the still one under the picture, and the near one with its eddy.
const P1 = [0.0, 0.44, 0.56, 0.27], P2 = [-0.42, 1.04, 0.46, 0.31];
// The open water, without the bay: the fall at the wall, the pool, the run, the near pool, and the way out under the
// front bank; its edges wander as his do.
const openD = (u, o) => {
  let d = sdCap(u, o, 0.14, -0.12, 0.08, 0.2, 0.08);
  d = smin(d, sdE(u, o, P1[0], P1[1], P1[2], P1[3]), 0.09);
  d = smin(d, sdCap(u, o, -0.22, 0.6, -0.4, 0.88, 0.25), 0.08);
  d = smin(d, sdE(u, o, P2[0], P2[1], P2[2], P2[3]), 0.08);
  d = smin(d, sdCap(u, o, -0.66, 1.12, -0.96, 1.33, 0.1), 0.06);
  return d + 0.018 * Math.sin(u * 8.3 + o * 3.1 + 0.7) * sm(o, 0.2, 0.4) + 0.036 * (fbm(u * 3.1 + 2, o * 3.1 + 5) - 0.5) + 0.016 * (fbm(u * 9 + 7, o * 9 + 3) - 0.5);
};
// The snow-capped stones standing in it: [u, o, r, h]. The one the floe knocks against, KNOCK, is put where the floe's
// edge passes (below, once the floe's way is known).
const PILLOWS = [[0.3, 0.29, 0.085, 0.05], [-0.06, 0.72, 0.06, 0.045], [-0.8, 0.9, 0.075, 0.045], [-0.15, 1.21, 0.045, 0.03], [0.44, 0.52, 0.04, 0.028],
  [0.15, 0.69, 0.03, 0.022], [-0.64, 1.33, 0.058, 0.04], [-0.63, 0.66, 0.034, 0.026], [0.06, 1.0, 0.048, 0.032], [-0.86, 1.14, 0.028, 0.02]];
const KNOCK = 1;
// (the distance to the nearest; which one it is, in PD.i: nothing made for the answer, it is asked every frame in play)
const PD = { i: -1 };
// (each stone's outline broken, not round: a radius that wanders with the way round)
const pillowD = (u, o) => { let d = 9, i = -1; for (let k = 0; k < PILLOWS.length; k++) { const p = PILLOWS[k], du = (u - p[0]) / 1.15, dO = o - p[1], th = Math.atan2(dO, du), q = Math.hypot(du, dO) - p[2] * (1 + 0.18 * Math.sin(3 * th + k * 1.7) + 0.1 * Math.sin(5 * th + k * 3.1) + 0.05 * Math.sin(9 * th + k)); if (q < d) { d = q; i = k; } } PD.i = i; return d; };
// how far into the water (u, o) is (negative) or onto a bank or a stone (positive)
const landD = (u, o) => Math.max(Math.min(openD(u, o), bayD(u, o)), -pillowD(u, o));
// Rocks in the banks: the ledge either side of the fall at the wall, and a few on the banks: [u, o, r, h]
// [u, o, r, h, turn]: of every size, the two by the fall the biggest
const ROCKS = [[-0.12, 0.05, 0.17, 0.068, 0.4], [0.38, 0.07, 0.13, 0.06, 1.9], [0.25, 0.02, 0.06, 0.035, 2.7], [0.68, 0.3, 0.08, 0.04, 1.1], [-0.82, 0.42, 0.13, 0.05, 2.2],
  [-0.45, 0.1, 0.07, 0.032, 0.7], [0.52, 0.9, 0.05, 0.022, 3.1], [0.84, 0.66, 0.06, 0.028, 0.3]];
// A rock as he has them: a dark, broken mass, not a dome. Its outline wanders; its sides rise steeply; its top is cut by
// two tilted planes (the broken faces, a ridge where they meet) and lumpy; it stands half buried in the snow round it.
// Its height at (u, o), and how far in it is (0 outside, 1 well inside), into RK.
const RK = { h: 0, k: 0, f: 0 };
function rockAt(u, o) {
  RK.h = 0; RK.k = 0; RK.f = 0;
  for (const r of ROCKS) {
    const du = u - r[0], dO = o - r[1]; if (Math.abs(du) > r[2] * 1.4 || Math.abs(dO) > r[2] * 1.4) continue;
    const c = Math.cos(r[4]), s = Math.sin(r[4]), x = (du * c - dO * s) / r[2], z = (du * s + dO * c) / (r[2] * 0.8), th = Math.atan2(z, x);
    const q = Math.hypot(x, z) / (1 + 0.22 * Math.sin(3 * th + r[4] * 2) + 0.12 * Math.sin(5 * th + r[4] * 3) + 0.06 * Math.sin(9 * th + r[4]));
    if (q >= 1) continue;
    const wall = sm(1 - q, 0, 0.55);      // (sloping walls: a rock half under snow, not a cliff)
    const cut = Math.min(1.25 - 0.55 * (x * 0.8 + z * 0.6), 1.15 - 0.5 * (-x * 0.7 + z * 0.7), 1.0);
    const hh = r[3] * wall * cut * (0.88 + 0.24 * (fbm(u * 21 + r[4], o * 21) - 0.5));
    if (hh > RK.h) { RK.h = hh; RK.k = sm(1 - q, 0, 0.06); RK.f = hh / r[3]; }      // (bare to its foot: its lower faces are the grey ones)
  }
  return RK;
}
// The edge of it all: lobed, squarish at the wall, out to 1.65 m; it breaks up stroke by stroke.
const edgeE = (u, o) => {
  const q = Math.pow(Math.pow(Math.abs(u) / 1.13, 3.4) + Math.pow(Math.abs(o - 0.66) / 0.85, 3.4), 1 / 3.4), a = Math.atan2(o - 0.66, u);
  return Math.min(1 - q + 0.05 * Math.sin(a * 5 + 1.3) + 0.035 * Math.sin(a * 9 + 0.4) + 0.06 * (fbm(u * 2.4 + 3, o * 2.4 + 1) - 0.5), (o + 0.03) * 4);
};
// The brook's line, from under the wall to where it goes under the front bank, and how fast it runs there (m/s).
const LINE = [[0.14, -0.12, 0.34], [0.1, 0.12, 0.3], [0.04, 0.28, 0.11], [-0.08, 0.46, 0.045], [-0.25, 0.62, 0.08], [-0.36, 0.8, 0.11], [-0.42, 1.02, 0.05], [-0.66, 1.13, 0.09], [-0.96, 1.33, 0.12]];
const LINE_S = (() => { const s = [0]; for (let i = 1; i < LINE.length; i++) s.push(s[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1])); return s; })();
const S_ALL = LINE_S[LINE_S.length - 1];
// The current at (u, o): along the line, a slow turn in the still pool, and the eddy that keeps the near pool going round.
// into: [fu, fo, s (how far down the brook)]
const EDDY = 0.42;
function current(u, o, into) {
  let best = 1e9, bi = 0, bt = 0;
  for (let i = 0; i < LINE.length - 1; i++) {
    const a = LINE[i], b = LINE[i + 1], du = b[0] - a[0], dO = b[1] - a[1], t = clamp01(((u - a[0]) * du + (o - a[1]) * dO) / (du * du + dO * dO));
    const d = Math.hypot(u - a[0] - du * t, o - a[1] - dO * t); if (d < best) { best = d; bi = i; bt = t; }
  }
  const a = LINE[bi], b = LINE[bi + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, sp = lerp(a[2], b[2], bt);
  let fu = (b[0] - a[0]) / l * sp, fo = (b[1] - a[1]) / l * sp;
  const in1 = 1 - sm(Math.hypot((u - P1[0]) / P1[2], (o - P1[1]) / P1[3]), 0.5, 1.05), in2 = 1 - sm(Math.hypot((u - P2[0]) / P2[2], (o - P2[1]) / P2[3]), 0.55, 1.1);
  fu += -(o - P1[1]) * 0.07 * in1; fo += (u - P1[0]) * 0.07 * in1;
  // (the eddy: round the near pool's middle, a little faster than the run comes in)
  const ru = u - P2[0], ro = o - P2[1];
  fu = lerp(fu, -ro * EDDY, in2 * 0.85); fo = lerp(fo, ru * EDDY, in2 * 0.85);
  into[0] = fu; into[1] = fo; into[2] = LINE_S[bi] + l * bt;
  return into;
}
// The ground at (u, o): into = { d (to the water, + on land), h (above the floor), wl (the water's level), dark (0 the
// still pool .. 1 the run), rock (0..1), foam, e (the edge) }
const _c = [0, 0, 0];
function ground(u, o, g) {
  const w = openD(u, o), bay = bayD(u, o), pd = pillowD(u, o), pi = PD.i, e = edgeE(u, o);
  const dw = Math.min(w, bay), d = Math.max(dw, -pd);
  // the water's level: the brook comes over a lip of rock at the wall and falls to the pool
  const fall = (1 - sm(Math.abs(u - 0.1), 0.05, 0.13)) * (1 - sm(o, 0.07, 0.21));
  const wl = 0.006 + 0.05 * fall;
  // the banks: low at the shelf, heaped higher to the sides and back (his hillsides), low at the front (the toy sees in)
  const side = sm(Math.abs(u), 0.45, 1.1), back = 1 - sm(o, 0.1, 0.6), front = sm(o, 1.0, 1.5);
  const big = 0.045 + 0.075 * side + 0.035 * back - 0.03 * front;
  let rock = 0, h;
  if (d < 0) h = wl;
  else {
    const dl = Math.max(dw, 0), lip = 0.026 * sm(dl, 0, 0.032);
    h = wl + lip + big * sm(dl, 0.03, 0.42) + 0.014 * (fbm(u * 4.3 + 1, o * 4.3 + 7) - 0.5) * sm(dl, 0.03, 0.2);
    // a rock, half buried: it rises out of the snow from half the bank's height, and the snow lies round its foot
    const R = rockAt(u, o), rh = R.h * sm(dl, 0.0, 0.06);
    // (a cap of snow on its upper part, its lower faces bare: the grey shows there, under the white)
    // (it stands some 5 cm proud of the snow round it, its foot sunk a centimetre in that snow, so its faces show)
    if (rh > 0) { const hr = h + rh * 0.85 - 0.01; if (hr > h) { h = hr; rock = R.k * (1 - sm(R.f + 0.12 * (fbm(u * 17 + 3, o * 17) - 0.5), 0.76, 0.9)); } }
  }
  if (pd < 0) {
    // a stone in the water: a sheer dark side out of the water, a broken top, snow lying on it in a lumpy cap
    const p = PILLOWS[pi], q = clamp01(-pd / p[2]);
    const ph = wl + p[3] * sm(q, 0, 0.2) * (0.6 + 0.4 * sm(q, 0.15, 0.7)) * (0.85 + 0.3 * (fbm(u * 25 + pi, o * 25) - 0.5));
    if (ph > h) { h = ph; rock = Math.max(rock, 1 - sm(q, 0.1, 0.38)); }
  }
  h *= sm(e, 0.02, 0.26);
  g.d = d; g.h = Math.max(0.002, h); g.wl = wl; g.e = e; g.rock = rock;
  g.dark = sm(o, 0.82, 1.08) * 0.85 + 0.15 * sm(o, 0.3, 0.6);
  g.foam = fall + 0.6 * (1 - sm(Math.abs(u - 0.08), 0.05, 0.16)) * sm(o, 0.12, 0.2) * (1 - sm(o, 0.2, 0.36));
  g.bay = bay;
  return g;
}

// ---------------------------------------------------------------- the clock
const T_SNOW = [0.05, 1.5], T_OPEN = [0.85, 2.2], T_CREAK = [2.3, 2.95, 3.35], T_GO = 3.55, T_EDDY = 7.7, CALL = 8.7;
// The floe's way from the bay, out over the pool, down the run past the stone, into the near pool's eddy.
const ER = 0.065, EW = 0.42;      // the eddy's round (m) and how fast the floe goes round it (rad/s)
// (it begins where the creaking left it, eased out from the bank; and it comes into the eddy's round along the round's own
// tangent, at its own speed, so it goes on round without a stop or a turn)
const CREAK_OUT = [0.016, 0.012];
// (the eddy's round is joined where the way already runs along its tangent: TH0, a little before the near side)
const TH0 = -0.25;
const PATH = [[FLOE.u + CREAK_OUT[0], FLOE.o + CREAK_OUT[1]], [-0.39, 0.465], [-0.27, 0.48], [-0.2, 0.535], [-0.215, 0.63], [-0.29, 0.75], [-0.38, 0.87], [P2[0] + ER * Math.cos(TH0), P2[1] + ER * Math.sin(TH0)]];
const WAY = flight(PATH.map(([u, o]) => new THREE.Vector3(u, 0, o)), { closed: false, tension: 0.5 });
// how far down its way at x (0..1 of the time from letting go to the eddy): slow to start, with the current, and still
// moving a little as it comes into the eddy
const wayAt = x => { x = clamp01(x); return x * x * (3 - 2 * x) * 0.55 + 0.45 * (1 - Math.pow(1 - x, 2)) * x; };
const SPIN0 = 0.24, SPIN_E = 0.18, KICK = -0.62;
// its speed as it comes to the eddy (wayAt's slope at 1 is 0.45), as a turn round the eddy (rad/s)
const W_IN = 0.45 * WAY.length / (T_EDDY - T_GO) / ER;
// (it turns only once it is clear of its notch: a corner swung round sooner went into the bank)
const yawBefore = tau => FLOE.yaw + SPIN0 * (tau - (1 - Math.exp(-0.6 * tau)) / 0.6);
const KNOCK_AT = [0, 0];
// The stone it knocks: where its way comes nearest the stone's place, the stone is set against the floe's edge (so it
// touches, and does not go through). And when.
const T_KNOCK = (() => {
  const p = PILLOWS[KNOCK], v = new THREE.Vector3(), D = T_EDDY - T_GO; let best = 1e9, bt = 0, bu = 0, bo = 0;
  for (let i = 0; i <= 240; i++) { const tau = D * i / 240; WAY.at(wayAt(tau / D), v); const d = Math.hypot(v.x - p[0], v.z - p[1]); if (d < best) { best = d; bt = tau; bu = v.x; bo = v.z; } }
  const du = p[0] - bu, dO = p[1] - bo, l = Math.hypot(du, dO) || 1, yaw = yawBefore(bt), c = Math.cos(yaw), s = Math.sin(yaw);
  const x = du * c - dO * s, z = du * s + dO * c, reach = OUT(Math.atan2(z, x)) + p[2] + 0.004;
  p[0] = bu + du / l * reach; p[1] = bo + dO / l * reach;
  KNOCK_AT[0] = p[0] - du / l * p[2]; KNOCK_AT[1] = p[1] - dO / l * p[2];      // (where they touch: the ring goes out from there)
  return T_GO + bt;
})();
const NC = 150;
const EXPOSE = 0.8;
// the cards' cells
const STEM = 0, TWIG = 1, FLICK = 2, CLUSTER = 3, STALKS = 4, PUFF = 5;
// The light: from the upper left, and from the room (his snow is lit from the left; its shade falls to the right)
const LIGHT = (() => { const v = [-0.62, 0.56, 0.46], l = Math.hypot(...v); return v.map(x => x / l); })();

// The cards' marks, one sheet: 8 cells of 64 x 128, each a mark in grey (its value) with its own alpha; v up the cell.
function cardSheet(R) {
  const S = 64, H = 128, W = S * 8, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const cell = (i, f) => { g.save(); g.beginPath(); g.rect(i * S + 2, 2, S - 4, H - 4); g.clip(); g.translate(i * S + S / 2, H / 2); g.scale(1, -1); f(H / 2 - 4); g.restore(); };
  const rgba = (v, a) => `rgba(${Math.round(v)},${Math.round(v)},${Math.round(v)},${a})`;
  const line = (x0, y0, x1, y1, w, v, a = 1) => { g.strokeStyle = rgba(v, a); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const blob = (x, y, rx, ry, rot, v, a = 1) => { g.fillStyle = rgba(v, a); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  // his touch for a leaf: a short loaded daub, round where the brush came down and dragged thinner where it lifted,
  // its edge broken by the bristles, a paler ridge along one side
  const flick = (x, y, len, wid, rot, v) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    for (let i = 0; i < 7; i++) { const f = i / 6, w = wid * (0.5 - 0.32 * f) * (0.85 + 0.3 * R()); blob((R() - 0.5) * wid * 0.12, len * (0.12 + 0.72 * f), w, len * 0.16, (R() - 0.5) * 0.3, v - 12 + 24 * R()); }
    g.strokeStyle = rgba(v + 50, 0.75); g.lineWidth = Math.max(1.2, wid * 0.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(-wid * 0.22, len * 0.14); g.lineTo(-wid * 0.1, len * 0.72); g.stroke();
    g.restore();
  };
  // STEM: a young trunk, a little crooked, its lit side paler
  cell(STEM, Y => { let x = 0; for (let k = 0; k < 6; k++) { const y0 = -Y + k * Y / 3, x1 = x + (R() - 0.5) * 4; line(x, y0, x1, y0 + Y / 3, 15, 120 + 20 * R()); line(x - 3.5, y0, x1 - 3.5, y0 + Y / 3, 5, 200, 0.7); x = x1; } });
  cell(TWIG, Y => { let x = 0; for (let k = 0; k < 4; k++) { const y0 = -Y + k * Y / 2, x1 = x + (R() - 0.5) * 6; line(x, y0, x1, y0 + Y / 2, 6 - k * 1.2, 125 + 15 * R()); x = x1; } });
  cell(FLICK, Y => flick(0, -Y * 0.85, Y * 1.7, 30, 0, 175));
  // CLUSTER: a few of his flicks laid together, every one a little its own way, as the dead leaves hang in a bunch
  cell(CLUSTER, Y => { for (let i = 0; i < 6; i++) flick((R() - 0.5) * 30, -Y * 0.85 + R() * Y * 0.8, Y * (0.55 + 0.3 * R()), 15 + 6 * R(), (R() - 0.5) * 0.6, 140 + 80 * R()); });
  // STALKS: dry stems standing out of the snow, a little bent
  cell(STALKS, Y => { for (let i = 0; i < 7; i++) { const x0 = (R() - 0.5) * 30, b = (R() - 0.5) * 0.6, l = Y * (1.2 + 0.7 * R()); g.strokeStyle = rgba(110 + 70 * R(), 1); g.lineWidth = 2 + 1.5 * R(); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, -Y); g.quadraticCurveTo(x0 + b * 20, -Y + l * 0.6, x0 + b * 50, -Y + l); g.stroke(); } });
  cell(PUFF, Y => { for (let i = 0; i < 9; i++) blob((R() - 0.5) * 18, (R() - 0.5) * 30, 9 + 8 * R(), 12 + 10 * R(), R() * TAU, 200 + 50 * R(), 0.7); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

lifeFor(72801, {
  title: /^Icebound/,
  word: 'current',
  stage: { out: 1.5, half: 1.2, cam: { dist: 2.7, height: 0.78, side: 0.35, fov: 58, lookU: -0.12, lookOut: 0.6, lookH: 1.0, floorOut: 1.3 } },
  wake: 2, ret: 2.4,
  linger: { near: 4, max: 30 },

  // The build is long for one frame (two sheets of his strokes, a heightfield of some eight thousand points, the cards'
  // marks), so it is done a slice at a time (the kit's L.slices). A look that comes before it is done waits for it, the
  // picture still, and the show's time starts when it is (off); a test posing it has it finished at once.
  build(L) {
    this.done = false; this.ready = false; this.off = 0;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = [L.group.visible, this.ground.visible, this.floe.visible, this.cards.visible];
      L.group.visible = this.ground.visible = this.floe.visible = this.cards.visible = true;      // (a compile skips what is hidden)
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      [L.group.visible, this.ground.visible, this.floe.visible, this.cards.visible] = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },
  // (for the checks: where the stone the floe knocks is, and when)
  knock() {
    // (and the floe's outline along its way: how near it comes to a bank or a stone, other than the one it knocks)
    const P = {}, out = []; let worst = 9, wt = 0;
    for (let t = T_GO; t < T_EDDY + 12; t += 0.05) {
      this.floeAt(t, false, P); const c = Math.cos(P.yaw), s = Math.sin(P.yaw);
      for (let k = 0; k < 32; k++) { const a = k / 32 * TAU, r = OUT(a), x = Math.cos(a) * r, z = Math.sin(a) * r, u = P.u + x * c + z * s, o = P.o - x * s + z * c;
        const w = Math.min(openD(u, o), bayD(u, o)); let pd = 9; PILLOWS.forEach((p, i) => { if (i !== KNOCK || Math.abs(t - T_KNOCK) > 0.4) pd = Math.min(pd, Math.hypot((u - p[0]) / 1.15, o - p[1]) - p[2]); });
        const land = Math.max(w, -pd); if (t > T_GO + 0.25) out.push([t, land, +u.toFixed(3), +o.toFixed(3), +a.toFixed(2), +w.toFixed(3), +pd.toFixed(3)]); }
    }
    let wp = null; for (const q of out) if (q[1] > -worst && q[0] < T_EDDY) { worst = -q[1]; wt = q[0]; wp = q; }
    let w2 = 9, t2 = 0; for (const [t, land] of out) if (land > -w2 && t >= T_EDDY) { w2 = -land; t2 = t; }
    return { t: T_KNOCK, at: PILLOWS[KNOCK].slice(), way: +worst.toFixed(3), wayT: +wt.toFixed(2), wp, eddy: +w2.toFixed(3), eddyT: +t2.toFixed(2) };
  },

  *make(L) {
    const P = L.pal, CC = new Map(), col = (h, a = 0.12) => { const k = h + '|' + a; let c = CC.get(k); if (!c) CC.set(k, c = P.near(h, a)); return c.clone(); };
    const css = h => '#' + col(h, 0.1).getHexString();
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.O = L.floor(0, 0);
    const w = this.w = (u, h, o, into = new THREE.Vector3()) => into.set(this.O.x + this.T3.x * u + this.N3.x * o, this.O.y + h, this.O.z + this.T3.z * u + this.N3.z * o);
    const lightW = w(LIGHT[0], LIGHT[1], LIGHT[2]).sub(this.O).normalize();
    this.calm = false; this.v3 = new THREE.Vector3(); this.v3b = new THREE.Vector3(); this.cur = [0, 0, 0]; this.gq = {};
    this.F = { on: false, u: 0, o: 0, vu: 0, vo: 0, yaw: 0, spin: 0, h: 0 };
    this.pose = { u: FLOE.u, o: FLOE.o, yaw: FLOE.yaw, h: 0, pitch: 0, roll: 0 };
    this.mq = new THREE.Quaternion(); this.mq2 = new THREE.Quaternion(); this.me = new THREE.Euler(0, 0, 0, 'YXZ'); this.mb = new THREE.Matrix4();
    this.mb.makeBasis(this.T3, new THREE.Vector3(0, 1, 0), this.N3); this.qBase = new THREE.Quaternion().setFromRotationMatrix(this.mb);
    yield;
    // ---- his sheets: the snow, and the water
    const HF = LOWMEM ? 256 : 512;
    const near = h => css(h);
    const tSnow = this.tSnow = yield* snowSheet({ size: HF, near });
    const tWater = this.tWater = yield* waterSheet({ size: HF, near });
    yield;
    yield* this.buildGround(L, col, lightW);
    // ---- the floe: his ice, the bay's pan
    {
      const g = floeGeometry({ rx: FLOE.rx, rz: FLOE.rz, seed: FLOE.seed, segs: LOWMEM ? 44 : 64, rings: LOWMEM ? 6 : 9 });
      const m = this.floeMat = floeMaterial({ tSnow, light: lightW, expose: EXPOSE, near: h => css(h) });
      const mesh = this.floe = new THREE.Mesh(g, m); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 6;
      L.add(mesh);
    }
    yield;
    yield* this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.pv = new THREE.Vector3();
    // (its sheets sent to the graphics card now, one a slice, so the show's first frame has none to send)
    const r = L.k && L.k.G && L.k.G.renderer;
    if (r && r.initTexture) for (const t of [tSnow, tWater, this.cardsTex]) { yield; r.initTexture(t); }
  },

  // ---------------------------------------------------------------- the ground: his snow, his rocks, the open water
  *buildGround(L, col, lightW) {
    const step = LOWMEM ? 0.034 : 0.024, U0 = -1.25, U1 = 1.25, O0 = 0, O1 = 1.56;
    const NU = Math.round((U1 - U0) / step), NO = Math.round((O1 - O0) / step), N = (NU + 1) * (NO + 1);
    const pos = new Float32Array(N * 3), aUO = new Float32Array(N * 4), aW = new Float32Array(N * 4), aF = new Float32Array(N * 3), E = new Float32Array(N);
    const g = this.gq, cur = this.cur, v = this.v3;
    for (let j = 0; j <= NO; j++) {
      if (j % 4 === 3) yield;
      for (let i = 0; i <= NU; i++) {
        const k = j * (NU + 1) + i, u = lerp(U0, U1, i / NU), o = lerp(O0, O1, j / NO);
        ground(u, o, g); current(u, o, cur);
        this.w(u, g.h, o, v); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
        aUO[k * 4] = u; aUO[k * 4 + 1] = o; aUO[k * 4 + 2] = g.e; aUO[k * 4 + 3] = g.h; E[k] = g.e;
        aW[k * 4] = g.d; aW[k * 4 + 1] = g.dark; aW[k * 4 + 2] = g.rock; aW[k * 4 + 3] = g.foam;
        aF[k * 3] = cur[0]; aF[k * 3 + 1] = cur[1]; aF[k * 3 + 2] = cur[2];
      }
    }
    const idx = [];
    for (let j = 0; j < NO; j++) for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, q0 = a, q1 = a + 1, q2 = a + NU + 1, q3 = a + NU + 2;
      if (Math.max(E[q0], E[q1], E[q2], E[q3]) < -0.08) continue;
      idx.push(q0, q2, q1, q1, q2, q3);
    }
    yield;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aUO', new THREE.BufferAttribute(aUO, 4));
    geo.setAttribute('aW', new THREE.BufferAttribute(aW, 4)); geo.setAttribute('aF', new THREE.BufferAttribute(aF, 3));
    geo.setIndex(idx); yield; geo.computeVertexNormals(); yield;
    // (which way is up the slope does not change as the banks rise, so the normals are those of the full height)
    const C = h => new THREE.Color().copy(col(h, 0.1));
    const ph = OUT.ph;
    const u = this.gu = {
      tSnow: { value: this.tSnow }, tWater: { value: this.tWater }, uLight: { value: lightW }, uExpose: { value: EXPOSE },
      uGrow: { value: 0 }, uOpen: { value: 0 }, uT: { value: 0 }, uCrack: { value: 0 }, uFloe: { value: new THREE.Vector4(FLOE.u, FLOE.o, FLOE.yaw, 0) },
      uRing: { value: [new THREE.Vector4(0, 0, 9, 0), new THREE.Vector4(0, 0, 9, 0)] },
      uBay: { value: new THREE.Vector4(FLOE.u, FLOE.o, FLOE.yaw, 0) }, uBayR: { value: new THREE.Vector2(FLOE.rx, FLOE.rz) }, uBayPh: { value: new THREE.Vector4(ph[0], ph[1], ph[2], ph[3]) }, uBayPh2: { value: new THREE.Vector3(ph[4], ph[5], OUT.cut) },
      cLit: { value: C(HUE.lit) }, cShade: { value: C(HUE.shade) }, cHollow: { value: C(HUE.hollow) }, cRock: { value: C(HUE.rock) }, cRockD: { value: C(HUE.rockDark) },
      cPool: { value: C(HUE.pool) }, cRun: { value: C(HUE.run) }, cDeep: { value: C(HUE.deep) }, cBrown: { value: C(HUE.brown) }, cRefl: { value: C(HUE.refl) }, cUnder: { value: C(HUE.under) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aUO; attribute vec4 aW; attribute vec3 aF; uniform float uGrow;
varying vec4 vUO; varying vec4 vW; varying vec3 vF; varying vec3 vWN; varying vec3 vWP;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vUO = aUO; vW = aW; vF = aF; vWN = normalize(mat3(modelMatrix) * normal); vWP = (modelMatrix * vec4(position, 1.0)).xyz;
  // (it comes out from the wall: the banks rise behind the front as it goes)
  float fr = uGrow * 2.2 - aUO.y - abs(aUO.x) * 0.18;
  transformed.y -= aUO.w * (1.0 - smoothstep(0.0, 0.5, fr));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tSnow, tWater; uniform vec3 uLight, cLit, cShade, cHollow, cRock, cRockD, cPool, cRun, cDeep, cBrown, cRefl, cUnder; uniform float uExpose, uGrow, uOpen, uT, uCrack;
uniform vec4 uFloe, uRing[2], uBay, uBayPh; uniform vec3 uBayPh2; uniform vec2 uBayR;
varying vec4 vUO; varying vec4 vW; varying vec3 vF; varying vec3 vWN; varying vec3 vWP;
float ih(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ivn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ih(i), ih(i + vec2(1.0, 0.0)), f.x), mix(ih(i + vec2(0.0, 1.0)), ih(i + vec2(1.0, 1.0)), f.x), f.y); }
// the floe's outline (as src/life/twachtman.js draws it), and how far outside it a point (u, o) is, for a floe at f
float floeOut(vec2 p, vec4 f) {
  vec2 q = p - f.xy; float c = cos(f.z), s = sin(f.z); vec2 l = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  float a = atan(l.y, l.x), e = 1.0 + 0.09 * sin(2.0 * a + uBayPh.x) + 0.06 * sin(3.0 * a + uBayPh.y) + 0.035 * sin(5.0 * a + uBayPh.z) + 0.02 * sin(7.0 * a + uBayPh.w) + 0.026 * sin(11.0 * a + uBayPh2.x) + 0.016 * sin(17.0 * a + uBayPh2.y);
  float r = e / length(vec2(cos(a) / uBayR.x, sin(a) / uBayR.y));
  if (cos(a) < -0.05) r = min(r, uBayPh2.z * (1.0 + 0.012 * sin(29.0 * a)) / -cos(a));      // (its straight, cracked side)
  return length(l) - r;
}
// his strokes carried along by the current: two layers half a cycle apart, each carried for a cycle (P s) and then let go
// (short cycles, so where the current bends the strokes are not drawn out of shape)
vec4 flowed(sampler2D t, vec2 p, vec2 f, float sc, float P, vec2 off) {
  float c0 = fract(uT / P), c1 = fract(uT / P + 0.5);
  vec4 a = texture2D(t, (p - f * c0 * P) / sc + off), b = texture2D(t, (p - f * c1 * P) / sc + off + vec2(0.37, 0.21));
  return mix(a, b, abs(1.0 - 2.0 * c0));
}`)
        .replace('#include <map_fragment>', `{
  vec2 p = vUO.xy; float d = vW.x, ht = vUO.w;
  vec3 n = normalize(vWN);
  // (his strokes lie across a steep face, along it by height, as he lays them on a rock; on the flat, from above)
  vec4 s = texture2D(tSnow, p / 0.62 + 0.13);
  float steep = smoothstep(0.86, 0.6, n.y);
  if (steep > 0.0) { vec2 tg = normalize(vec2(-n.z, n.x) + 1.0e-4); vec4 s2 = texture2D(tSnow, vec2(dot(vWP.xz, tg), vWP.y * 1.6) / 0.4 + 0.31); s = mix(s, s2, steep); }
  // ---- the snow: his strokes, lit from the left; lavender where it turns away; colder and bluer down in the hollows
  // and by the water
  float lam = dot(n, uLight), k = smoothstep(0.02, 0.82, lam + (s.a - 0.62) * 0.42);
  vec3 sn = s.rgb * mix(cShade, cLit, k);
  float low = (1.0 - smoothstep(0.012, 0.09, ht)) * step(0.0, d);
  sn = mix(sn, s.rgb * cHollow, 0.42 * low * (1.0 - 0.5 * k));
  // (the lip of the bank catches the light, the last centimetre before the water)
  sn = mix(sn, s.rgb * cLit * 1.04, 0.5 * (1.0 - smoothstep(0.003, 0.014, d)) * step(0.0, d) * smoothstep(0.2, 0.6, k));
  // the rocks: his grey under caps of snow. The cap lies on each rock's upper part (vW.z is already nothing there); below
  // it the grey shows on any face that turns from the sky at all, and the snow lies on only the flattest of them, in patches
  float rk = vW.z * max(smoothstep(0.975, 0.84, n.y + (s.a - 0.6) * 0.2), 0.45 * smoothstep(0.47, 0.38, s.a));
  // (darker than the swatch: beside white snow, through the game's tone mapping, the swatch itself reads as pale lavender)
  vec3 ro = cRock * mix(0.62, 0.9, k) * (0.6 + 0.3 * s.r) * 0.62;
  ro = mix(cRockD, ro, smoothstep(0.012, 0.045, ht));
  sn = mix(sn, ro, clamp(rk * 1.6, 0.0, 1.0));
  // ---- the water
  float open = smoothstep(0.0, 0.08, uOpen * 2.6 - vF.z + (s.a - 0.6) * 0.3);
  vec3 c = sn;
  // (the crack round the pan's back: a dark line of water opening in the snow at its edge)
  float bay = floeOut(p, uBay);
  float crack = uCrack * (1.0 - smoothstep(0.004, 0.012 + 0.02 * uCrack, bay + (s.a - 0.6) * 0.012)) * step(-0.003, bay) * step(0.0, d);
  if (d < 0.0 || crack > 0.0) {
    vec2 f = vF.xy * (1.0 + 0.6 * vW.w);
    vec4 wt = flowed(tWater, p, f, 0.6, 1.1, vec2(0.0));
    float lum = dot(wt.rgb, vec3(0.3, 0.5, 0.2));
    // his water: pale grey-green and still in the pool, deep green and moving in the run, with darker and browner
    // places where the stones are under it, and the snow's light lying in it near the banks
    float dk = vW.y, pat = ivn(p * 3.1 + vec2(0.0, uT * 0.02)) * 0.65 + ivn(p * 7.3 + 4.0) * 0.35;
    // (in the run, big dark places of deep green, near black, and brown-violet where the stones are under it, as his
    // lower water is laid: a few broad patches, not a speckle)
    vec3 base = mix(cPool, mix(cRun, cDeep, smoothstep(0.38, 0.7, pat)), dk);
    base = mix(base, cBrown, 0.55 * dk * smoothstep(0.58, 0.78, ivn(p * 3.7 + 9.0)));
    base = mix(base, cUnder * 1.3, 0.3 * dk * smoothstep(0.6, 0.85, ivn(p * 5.3 + 2.0)));
    vec3 wc = base * (0.62 + 0.78 * lum / 0.4);
    wc = mix(wc, wt.rgb * (0.6 + 0.6 * (1.0 - dk)), 0.18);
    float nearBank = smoothstep(-0.12, -0.01, d);
    wc = mix(wc, cRefl * (0.85 + 0.2 * wt.r), (0.4 - 0.25 * dk) * nearBank * smoothstep(0.55, 0.85, wt.a));
    // a few bright flecks riding it, quicker
    vec4 g2 = flowed(tWater, p * 1.7 + 0.5, f * 1.7, 0.6, 1.1, vec2(0.61, 0.17));
    wc += vec3(0.3, 0.33, 0.32) * smoothstep(0.93, 0.99, g2.a) * (0.3 + 0.7 * dk) * smoothstep(0.02, 0.06, -d);
    // the fall: white water, streaming
    vec4 fw = flowed(tWater, p * vec2(2.6, 0.8), f * vec2(2.6, 0.8), 0.3, 0.6, vec2(0.2, 0.5));
    wc = mix(wc, vec3(0.92, 0.94, 0.95) * (0.8 + 0.25 * fw.r), clamp(vW.w, 0.0, 1.0) * smoothstep(0.4, 0.75, fw.a + 0.3 * vW.w));
    // the rings: one from the pan as it drops in, one where it knocks the stone
    for (int i = 0; i < 2; i++) { vec4 R = uRing[i]; if (R.z > 6.0) continue; float x = length(p - R.xy) - 0.1 - 0.22 * R.z; float env = exp(-x * x / 0.002) * R.w * exp(-R.z * 0.7); wc *= 1.0 + 0.7 * env * sin(x * 110.0); }
    // dark under the banks (a blue-violet shadow along every edge, as he draws it); dark round the floe in the water
    wc = mix(wc, cUnder, 0.6 * (1.0 - smoothstep(0.0, 0.03, -d)));
    float fo = floeOut(p, uFloe); wc = mix(wc, cUnder * 0.8, 0.5 * uFloe.w * (1.0 - smoothstep(0.0, 0.035, fo)) * step(0.0, fo));
    // (where the water is not open yet, or closing again: a skin of snow over it, flat and cold)
    vec3 skin = s.rgb * mix(cHollow, cLit, 0.55);
    vec3 wv = mix(skin, wc, open);
    c = d < 0.0 ? wv : mix(c, cUnder, crack);
  }
  // ---- its edge: lobed, thinning to his single strokes; and it comes out from the wall
  float fr = uGrow * 2.2 - p.y - abs(p.x) * 0.18;
  float a = smoothstep(0.0, 0.035, vUO.z + (s.a - 0.62) * 0.16) * smoothstep(0.0, 0.08, fr + (s.a - 0.62) * 0.25);
  // (the thin snow at the edge is in the room's shade, and lets the floor through)
  c *= mix(0.7, 1.0, smoothstep(0.0, 0.22, vUO.z)); a *= mix(0.75, 1.0, smoothstep(0.0, 0.12, vUO.z));
  if (a < 0.01) discard;
  diffuseColor = vec4(c * uExpose, a);
}`);
    };
    m.customProgramCacheKey = () => 'icebound-ground';
    const mesh = this.ground = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5;
    L.add(mesh);
  },

  // ---------------------------------------------------------------- the cards: the young trees, the leaves, the stalks, crumbs
  *buildCards(L, col) {
    const R = () => L.rand(), RR = (a, b) => a + (b - a) * R();
    const geo = new THREE.PlaneGeometry(1, 1), at = this.at = {};
    for (const [name, k] of [['aPos', 3], ['aDir', 3], ['aSize', 2], ['aKind', 4], ['aCol', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(NC * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, at[name]); }
    const cu = this.cu = { tAtlas: { value: this.cardsTex = cardSheet(rng(72803)) }, uExpose: { value: EXPOSE } };
    yield;
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aPos; attribute vec3 aDir; attribute vec2 aSize; attribute vec4 aKind; attribute vec3 aCol; varying vec4 vK; varying vec3 vCol; varying vec2 vQ;`)
        .replace('#include <project_vertex>', `vec4 mvPosition = viewMatrix * vec4(aPos, 1.0);
  vQ = position.xy + 0.5; vK = aKind; vCol = aCol;
  { vec3 dv = (viewMatrix * vec4(aDir, 0.0)).xyz; float al = length(dv.xy), sinT = clamp(al / max(length(dv), 1.0e-4), 0.0, 1.0);
    vec2 ax = al > 1.0e-4 ? dv.xy / al : vec2(0.0, 1.0);
    float len = mix(min(aSize.x, aSize.y), aSize.x, sinT);
    mvPosition.xy += ax * position.y * len + vec2(ax.y, -ax.x) * position.x * aSize.y; }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tAtlas; uniform float uExpose; varying vec4 vK; varying vec3 vCol; varying vec2 vQ;`)
        .replace('#include <map_fragment>', `{
  vec2 q = clamp(vQ, 0.03, 0.97);
  vec4 tx = texture2D(tAtlas, vec2((vK.x + q.x) / 8.0, q.y));
  float a = smoothstep(vK.y, vK.y + 0.3, tx.a) * vK.z;
  if (a < 0.01) discard;
  vec3 c = vCol * (0.5 + 0.85 * tx.r) * uExpose;
  diffuseColor = vec4(c * a, a);
}`);
    };
    m.customProgramCacheKey = () => 'icebound-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, NC); mesh.count = 0; mesh.renderOrder = 7; mesh.frustumCulled = false; mesh.visible = false; this.n = 0;
    L.add(mesh);
    // A card rooted at (u, gh, o), standing along (dx, dy, dz), so long and so wide; tg when it comes up; sway: how
    // much the air moves it.
    const list = this.list = [], g = {};
    const add = (u, gh, o, dx, dy, dz, len, wid, slot, c, { sway = 0.3, tg = 1, cut = 0.25, al = 1 } = {}) => { const l = Math.hypot(dx, dy, dz) || 1; list.push({ u, gh, o, dx: dx / l, dy: dy / l, dz: dz / l, len, wid, slot, c, sway, tg, cut, al, ph: R() * TAU, vary: RR(0.88, 1.08) }); };
    const gH = (u, o) => ground(u, o, g).h;
    const bark = HUE.bark.map(h => col(h, 0.08)), leaf = HUE.leaf.map(h => col(h, 0.06)), dry = HUE.stalk.map(h => col(h, 0.08));
    // ---- a young tree: a slender stem leaning, two or three twigs off its upper half, its last orange leaves in bunches
    // on them, hanging every way (his: a thin pale upright and loose flicks of orange round it)
    const tree = (u0, o0, H, lean, nTw, nLf, tg0) => {
      const g0 = gH(u0, o0) - 0.01, pts = []; let u = u0, h = 0, o = o0;
      const segs = 5;
      for (let k = 0; k < segs; k++) { const du = lean * (0.5 + k * 0.25) * H / segs, dh = H / segs, dO = -0.012; pts.push([u, h, o, du, dh, dO]); u += du; h += dh; o += dO; }
      for (const [pu, ph2, po, du, dh, dO] of pts) add(pu, g0 + ph2, po, du, dh, dO, Math.hypot(du, dh, dO) * 1.12, 0.03 - 0.016 * ph2 / H, STEM, bark[Math.floor(R() * 2)], { sway: 0.15 * ph2 / H, tg: tg0 + ph2 * 1.2, cut: 0.3 });
      const along = t => { const f = t * pts.length, i = Math.min(pts.length - 1, Math.floor(f)), [pu, ph2, po, du, dh, dO] = pts[i], r = f - i; return [pu + du * r, ph2 + dh * r, po + dO * r]; };
      const twigs = [];
      for (let k = 0; k < nTw; k++) {
        const t = 0.45 + 0.5 * k / Math.max(1, nTw - 1) + RR(-0.05, 0.05), [su, sh, so] = along(t), side = k % 2 ? 1 : -1, len = H * RR(0.22, 0.34);
        const tu = side * RR(0.6, 1), th = RR(0.5, 0.9), to = RR(-0.5, 0.5);
        add(su, g0 + sh, so, tu, th, to, len, 0.009, TWIG, bark[2 + Math.floor(R() * 2)], { sway: 0.5, tg: tg0 + sh * 1.2 + 0.2, cut: 0.3 });
        const l = Math.hypot(tu, th, to); twigs.push([su, sh, so, tu / l * len, th / l * len, to / l * len]);
      }
      for (let k = 0; k < nLf; k++) {
        // (most on the twigs, towards their ends; some along the stem; a bunch is a cluster card, a single one a flick)
        let lu, lh, lo;
        if (R() < 0.75 && twigs.length) { const tw = twigs[Math.floor(R() * twigs.length)], f = 0.35 + 0.65 * Math.sqrt(R()); lu = tw[0] + tw[3] * f; lh = tw[1] + tw[4] * f; lo = tw[2] + tw[5] * f; }
        else { [lu, lh, lo] = along(RR(0.4, 0.95)); }
        // (his touches all lean one way, down to the right, as a right hand lays them; a little each its own way)
        const cl = R() < 0.5, sz = cl ? RR(0.055, 0.08) : RR(0.026, 0.04);
        add(lu + RR(-0.02, 0.02), g0 + lh + RR(-0.025, 0.01), lo + RR(-0.02, 0.02), 0.55 + RR(-0.3, 0.3), -0.8 + RR(-0.2, 0.3), RR(-0.3, 0.3), sz * 1.3, sz * (cl ? 0.9 : 0.55), cl ? CLUSTER : FLICK, leaf[Math.floor(R() * leaf.length)].clone().multiplyScalar(RR(0.85, 1.08)), { sway: 1.0, tg: tg0 + lh * 1.2 + 0.35, cut: 0.28 });
      }
    };
    tree(0.96, 0.3, 0.66, -0.07, 4, 40, 0.55);
    tree(-0.96, 0.34, 0.42, 0.14, 2, 20, 0.45);
    yield;
    // ---- dry stalks standing out of the snow: a tuft on the front bank (his small russet stroke at the foot of the
    // picture), and one on the left
    for (const [u, o, n] of [[0.36, 1.16, 4], [-0.98, 0.76, 3], [0.74, 0.8, 2]]) for (let k = 0; k < n; k++) {
      const hh = RR(0.07, 0.12); add(u + RR(-0.03, 0.03), gH(u, o) - 0.006, o + RR(-0.02, 0.02), RR(-0.3, 0.3), 1, RR(-0.2, 0.2), hh, hh * 0.55, STALKS, dry[k % dry.length].clone().multiplyScalar(RR(0.85, 1.05)), { sway: 0.5, tg: 1.0 + o * 0.5 });
    }
    // (things come up in order of how far out they are: the far ones first, drawn first)
    list.sort((a, b) => a.o - b.o);
    for (const q of list) q.cd = q.c.clone().multiplyScalar(q.vary);
    // ---- the crumbs of snow that fall off the pan as it goes: [where on its back edge (angle), how far they fall]
    this.crumbs = Array.from({ length: 7 }, (_, i) => ({ a: Math.PI * (0.7 + 0.6 * i / 6) + RR(-0.1, 0.1), dt: RR(0, 0.25), s: RR(0.014, 0.024), out: RR(0.02, 0.05) }));
    this.crumbC = col('#f1f1ea', 0.05);
  },

  // ---------------------------------------------------------------- sound: the brook, the ice, a chickadee
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.55 : 1;
    s.hit(0.1, { d: 1.4, vol: 0.006 * v, lp: 1200, hp: 200, attack: 0.5 });                       // the snow coming out
    // the ice: three creaks, each a groan under a scatter of small cracks, the last the longest
    const creak = (t0, k) => {
      s.note(t0, 92, 0.5 * k, { type: 'sawtooth', vol: 0.0035 * v * k, attack: 0.08, to: 74 });
      for (let i = 0; i < 6; i++) s.hit(t0 + 0.04 * i + 0.03 * Math.sin(i * 2.3) + 0.03, { d: 0.018, vol: 0.006 * v * k, bp: 1800 + 400 * (i % 3), q: 2, attack: 0.002 });
    };
    creak(T_CREAK[0], 0.7); creak(T_CREAK[1], 0.85); creak(T_CREAK[2], 1.15);
    // it lets go: a soft drop and slosh (no bang)
    s.note(T_GO + 0.02, 74, 0.45, { type: 'sine', vol: 0.012 * v, attack: calm ? 0.12 : 0.03, to: 52 });
    s.hit(T_GO + 0.03, { d: 0.9, vol: 0.016 * v, lp: 620, attack: calm ? 0.2 : 0.07 });
    s.hit(T_GO + 0.35, { d: 0.6, vol: 0.006 * v, lp: 900, hp: 250, attack: 0.1 });
    // the knock on the stone
    s.hit(T_KNOCK, { d: 0.06, vol: 0.008 * v, bp: 700, q: 1.5, attack: 0.004 });
    s.note(T_KNOCK, 196, 0.12, { type: 'sine', vol: 0.006 * v, attack: 0.005, to: 170 });
    // a chickadee, once, as the floe comes round in the eddy: "fee-bee", two clear whistles a step apart
    s.note(CALL, 3950, 0.3, { type: 'sine', vol: 0.0055 * v, attack: 0.04, to: 3880 });
    s.note(CALL + 0.42, 3480, 0.26, { type: 'sine', vol: 0.005 * v, attack: 0.04, to: 3420 });
    return s.done();
  },

  hideAll() { if (this.done !== true) return; this.cards.count = 0; this.cards.visible = false; this.ground.visible = false; this.floe.visible = false; },
  start(L, resumed) {
    this.waited = !this.live(); this.lastT = -1;
    // (a look again while it lingers carries on from where it is: its time goes on from the lingering's, not from the Play)
    if (resumed && this.lt != null) this.off = L.t - this.lt;
    else { this.off = 0; this.lt = null; this.k0 = null; if (this.F) this.F.on = false; this.hideAll(); }
    if (!this.waited) this.band.from(L.t - this.off);
  },
  back(L) { this.k0 = { t: this.lt != null ? this.lt : L.t - (this.off || 0) }; },
  end() { this.hideAll(); if (this.F) this.F.on = false; if (this.brook) this.brook.set(0); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; if (this.F) this.F.on = false; },

  // ---------------------------------------------------------------- the floe's way, on its own clock
  // Where the current has it at show time t: in the bay until it lets go, then down the way, then round the eddy.
  floeAt(t, calm, P) {
    const spinK = 1;      // (its slow turn is the current's, the same with "Reduce motion": it is no spin)
    if (t < T_GO) {
      // trembling as the current works at it (not with "Reduce motion"), and easing out from the bank as the crack opens
      // (the trembling dies away in the last quarter second, so it lets go from exactly where its way begins: PATH[0])
      const cr = sm(t, T_CREAK[0] - 0.1, T_GO), sh = calm ? 0 : cr * (1 - sm(t, T_GO - 0.25, T_GO)), tr = sh * (0.0016 * Math.sin(t * 41) + 0.0011 * Math.sin(t * 67 + 1.3));
      P.u = FLOE.u + CREAK_OUT[0] * cr + tr; P.o = FLOE.o + CREAK_OUT[1] * cr + tr * 0.6; P.yaw = FLOE.yaw + 0.004 * sh * Math.sin(t * 23); P.h = 0; P.pitch = 0; P.roll = 0;
      return P;
    }
    const tau = t - T_GO, D = T_EDDY - T_GO;
    // down the way: slow to start, with the current; still moving a little as it comes into the eddy
    if (t < T_EDDY) { WAY.at(wayAt(tau / D), this.pv); P.u = this.pv.x; P.o = this.pv.z; }
    else {
      // round the eddy: the way ends at its top; from there it goes round, coming up to speed
      // (the way ends on the eddy's round at TH0, along its tangent there)
      // (it comes into the eddy at the speed its way brought it, along the same line, and settles to the eddy's own pace)
      const te = t - T_EDDY, th = TH0 + EW * te + (W_IN - EW) * 0.8 * (1 - Math.exp(-te / 0.8));
      P.u = P2[0] + ER * Math.cos(th); P.o = P2[1] + ER * Math.sin(th);
    }
    // turning as it goes: up to its turn, kicked the other way by the stone, then the eddy's turn
    const t1 = Math.min(tau, T_KNOCK - T_GO);
    let yaw = yawBefore(t1) * spinK + FLOE.yaw * (1 - spinK);
    if (t > T_KNOCK) { const tk = t - T_KNOCK; yaw += spinK * (SPIN_E * tk + KICK * (1 - Math.exp(-0.9 * tk)) / 0.9); }
    P.yaw = yaw;
    // dropping in, rocking and settling; a little lift and tilt from the current after
    const dk = calm ? 0.6 : 1;
    // (every term starts from nothing at the moment it lets go: no tilt or lift arrives in one frame)
    const on = sm(tau, 0, 1.2);
    P.h = dk * (-0.011 * Math.exp(-2.2 * tau) * Math.cos(5.5 * tau) + 0.011 * Math.exp(-9 * tau)) + 0.0012 * Math.sin(t * 1.7) * on;
    P.pitch = dk * (0.09 * Math.exp(-1.8 * tau) * Math.sin(4.6 * tau)) + 0.012 * Math.sin(t * 1.1 + 0.5) * on;
    P.roll = dk * (0.06 * Math.exp(-1.6 * tau) * Math.sin(3.9 * tau)) + 0.01 * Math.sin(t * 1.3) * on;
    if (t > T_KNOCK) { const tk = t - T_KNOCK; P.roll += dk * 0.05 * Math.exp(-2.5 * tk) * Math.sin(7 * tk); }
    return P;
  },
  // The toy at play with it (while the show lingers): the current carries it, the banks and stones turn it back, the toy
  // shoves it along. Never solid: the toy is not stopped.
  freeStep(L, dt, calm) {
    const F = this.F, cur = this.cur; dt = Math.min(dt, 0.05);
    current(F.u, F.o, cur);
    // (and out of the near pool, the eddy draws it back in: it is never left stuck where the brook goes under the snow)
    const eu = P2[0] - F.u, eo = P2[1] - F.o, out2 = Math.hypot(eu / P2[2], eo / P2[3]);
    if (out2 > 0.55 && F.o > P2[1] - 0.1) { const l = Math.hypot(eu, eo) || 1, pull = 0.09 * Math.min(1, (out2 - 0.55) * 3); cur[0] = cur[0] * 0.3 + eu / l * pull; cur[1] = cur[1] * 0.3 + eo / l * pull; }
    const k = calm ? 0.35 : 0.6;
    F.vu += (cur[0] - F.vu) * k * dt; F.vo += (cur[1] - F.vo) * k * dt;
    // the toy
    const G = L.k.G, v = G.vehicle;
    if (v && G.state === 'play' && Math.abs(v.pos.y - L.y) < 0.4) {
      const q = L.local(v.pos.x, v.pos.z), du = F.u - q.u, dO = F.o - q.out, dd = Math.hypot(du, dO), reach = 0.13 + (v.radius || 0.16) + 0.03;
      if (dd < reach && dd > 1e-4) {
        const vu = v.vel.x * L.tx + v.vel.z * L.tz, vo = v.vel.x * L.nx + v.vel.z * L.nz, nu = du / dd, no = dO / dd, into = Math.max(0, vu * nu + vo * no);
        F.vu += nu * (into * 0.9 + 0.12); F.vo += no * (into * 0.9 + 0.12);
        F.spin += (nu * vo - no * vu) * 0.9;
      }
    }
    const sp = Math.hypot(F.vu, F.vo); if (sp > 0.8) { F.vu *= 0.8 / sp; F.vo *= 0.8 / sp; }
    F.u += F.vu * dt; F.o += F.vo * dt;
    // the banks and the stones: kept in the water, turned back softly off them
    const clear = 0.115, e = 0.01;
    const d0 = landD(F.u, F.o);
    if (d0 > -clear) {
      const gu = (landD(F.u + e, F.o) - landD(F.u - e, F.o)) / (2 * e), go = (landD(F.u, F.o + e) - landD(F.u, F.o - e)) / (2 * e), gl = Math.hypot(gu, go) || 1;
      const nu = gu / gl, no = go / gl, push = d0 + clear;
      F.u -= nu * push * 0.6; F.o -= no * push * 0.6;
      // (it comes off the bank with some of its speed, and turned by the knock: the way it was going across the bank)
      const vn = F.vu * nu + F.vo * no; if (vn > 0) { F.spin += (F.vu * no - F.vo * nu) * 1.5; F.vu -= vn * nu * 1.5; F.vo -= vn * no * 1.5; if (vn > this.bump) this.bump = vn; }
    }
    // (a heavy pan: it turns no faster than a slow turn, half that with "Reduce motion", and settles back to the eddy's)
    const lim = calm ? 0.6 : 1.2; F.spin = Math.max(-lim, Math.min(lim, F.spin));
    F.spin += (SPIN_E - F.spin) * 0.8 * dt;
    F.yaw += F.spin * dt;
  },

  // a card: centre (u, h, o), lying along (dx, dy, dz) in stage terms
  put(u, h, o, dx, dy, dz, len, wid, slot, cut, al, c) {
    if (al <= 0.004 || this.n >= NC) return;
    const n = this.n++, a = n * 3, T = this.T3, N = this.N3, O = this.O, at = this.at;
    const P = at.aPos.array, D = at.aDir.array, Z = at.aSize.array, K = at.aKind.array, C = at.aCol.array;
    P[a] = O.x + T.x * u + N.x * o; P[a + 1] = O.y + h; P[a + 2] = O.z + T.z * u + N.z * o;
    D[a] = T.x * dx + N.x * dz; D[a + 1] = dy; D[a + 2] = T.z * dx + N.z * dz;
    Z[n * 2] = len; Z[n * 2 + 1] = wid; K[n * 4] = slot; K[n * 4 + 1] = cut; K[n * 4 + 2] = al; K[n * 4 + 3] = 0; C[a] = c.r; C[a + 1] = c.g; C[a + 2] = c.b;
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', lingering = ph === 'linger';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; this.hideAll(); return; }      // (not built yet: the picture still, and the show's time starts when it is)
    const away = this.away; this.away = false;                    // (the floe is out in the building: src/escape/icefloe.js)
    const Lt = L.t - (this.off || 0);
    if (showing && this.waited) { this.waited = false; this.band.from(Lt); }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    if (ret && !this.k0) this.k0 = { t: Lt };
    // the show's own time: going on while it lingers (the water runs), held where it was for the Return
    if (lingering) { if (this.lt == null) this.lt = Lt; this.lt += dt; } else if (showing) this.lt = Lt;
    const t = ret ? this.k0.t + L.r : (lingering ? this.lt : Lt), tt = ret ? this.k0.t : t, Rr = ret ? L.ret : 0;
    const u = this.gu;
    // ---- the snow comes out from the wall; the brook opens down its length; going back, the water closes and the snow
    // draws back under the picture
    const grow = u.uGrow.value = ret ? 1 - sm(Rr, 0.4, 1) : sm(t, T_SNOW[0], T_SNOW[1]);
    u.uOpen.value = ret ? 1 - sm(Rr, 0.05, 0.5) : sm(t, T_OPEN[0], T_OPEN[1]);
    u.uT.value = t * (calm ? 0.5 : 1);
    this.ground.visible = grow > 0.002;
    // ---- the floe
    const P = this.pose, F = this.F;
    let fu, fo, fyaw, fh = 0, fp = 0, fr = 0;
    if (lingering || (F.on && !ret)) {
      if (!F.on) {
        // (taken over from where its way has it, at the speed it was going)
        this.floeAt(t, calm, P); const u0 = P.u, o0 = P.o, y0 = P.yaw; this.floeAt(t - 0.05, calm, P);
        F.u = u0; F.o = o0; F.yaw = y0; F.vu = (u0 - P.u) / 0.05; F.vo = (o0 - P.o) / 0.05; F.spin = (y0 - P.yaw) / 0.05; F.on = true; F.t0 = t;
        this.floeAt(t, calm, P);
      }
      this.freeStep(L, dt, calm);
      fu = F.u; fo = F.o; fyaw = F.yaw; fh = 0.0012 * Math.sin(t * 1.7); fp = 0.012 * Math.sin(t * 1.1 + 0.5); fr = 0.01 * Math.sin(t * 1.3);
    } else if (ret && F.on) { fu = F.u; fo = F.o; fyaw = F.yaw; }
    else { this.floeAt(ret ? this.k0.t : t, calm, P); fu = P.u; fo = P.o; fyaw = P.yaw; fh = P.h; fp = P.pitch; fr = P.roll; }
    // (it comes up through the snow as the bank reaches it, and going back it sinks as the water closes over it: under
    // the water's surface it is hidden by it)
    const fGrow = ease.out(ramp(grow * 2.2 - fo - Math.abs(fu) * 0.18, 0.1, 0.75));
    const sink = ret ? ease.inOut(ramp(Rr, 0.0, 0.4)) : 0, down = 0.1 * Math.max(1 - fGrow, sink);
    const show = !away && down < 0.099;
    this.floe.visible = show;
    if (show) {
      // (its ice shows once the water is open round it: till then it is one with the snow of the bank)
      const fm = this.floeMat.userData.u; fm.uGone.value = 0; fm.uDim.value = 1; fm.uIce.value = sm(u.uOpen.value * 2.6 - 0.75, 0.0, 0.35);
      this.w(fu, 0.005 + fh - down, fo, this.v3);
      this.me.set(fp, fyaw, fr, 'YXZ'); this.mq.setFromEuler(this.me); this.mq2.copy(this.qBase).multiply(this.mq);
      this.floe.matrix.compose(this.v3, this.mq2, this.v3b.set(1, 1, 1)); this.floe.matrixWorldNeedsUpdate = true;
    }
    u.uFloe.value.set(fu, fo, fyaw, show ? (1 - sink) * fGrow : 0);
    u.uBay.value.w = 0;
    // the crack opening round the pan's back as the creaks come (and not at all while the floe is out)
    u.uCrack.value = away ? 0 : (tt < T_GO ? sm(tt, T_CREAK[0] - 0.05, T_GO - 0.05) : 1 - sm(tt, T_GO + 0.3, T_GO + 2.5)) * (ret ? 1 - sm(Rr, 0, 0.3) : 1);
    // the rings: the drop, and the knock
    const R0 = u.uRing.value[0], R1 = u.uRing.value[1];
    if (!away && tt >= T_GO) R0.set(FLOE.u + 0.03, FLOE.o, (tt - T_GO) * (calm ? 0.6 : 1), calm ? 0.6 : 1); else R0.set(0, 0, 9, 0);
    if (!away && tt >= T_KNOCK && (!F.on || F.t0 > T_KNOCK)) R1.set(KNOCK_AT[0], KNOCK_AT[1], (tt - T_KNOCK) * (calm ? 0.6 : 1), calm ? 0.35 : 0.6); else R1.set(0, 0, 9, 0);

    // ---- the cards
    this.n = 0; const wnd = (calm ? 0.5 : 1) * (0.35 + 0.65 * Math.max(0, Math.sin(t * 0.45 - 0.6)) ** 4 + 0.3 * Math.exp(-(((t - T_GO) / 0.6) ** 2)));
    for (const q of this.list) {
      const gr = ret ? 1 - sm(Rr, 0.25, 0.75) : sm(t, q.tg, q.tg + 0.5);
      if (gr <= 0.01) continue;
      const s1 = Math.sin(t * 2.1 * q.vary + q.ph), s2 = Math.sin(t * 5.3 + q.ph * 1.7);
      let dx = q.dx + q.sway * wnd * (0.1 * s1 + 0.05 * s2), dy = q.dy, dz = q.dz + q.sway * wnd * 0.06 * Math.sin(t * 1.7 + q.ph);
      const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const len = q.len * (0.3 + 0.7 * gr), wid = q.wid * (0.4 + 0.6 * gr);
      this.put(q.u + dx * len * 0.5, q.gh + dy * len * 0.5 - (1 - gr) * 0.04, q.o + dz * len * 0.5, dx, dy, dz, len, wid, q.slot, q.cut + 0.5 * (1 - gr), q.al * sm(gr, 0, 0.4), q.cd);
    }
    // the crumbs off the pan's back as it lets go: they fall, and are gone into the water
    if (!away && (!F.on || F.t0 > T_GO + 1.2) && tt > T_GO - 0.1 && tt < T_GO + 1.2 && !ret) {
      const c0 = Math.cos(FLOE.yaw), s0 = Math.sin(FLOE.yaw);
      for (const c of this.crumbs) {
        const k = (tt - T_GO - c.dt) / 0.5; if (k < 0 || k > 1.4) continue;
        // (a point on the pan's back edge, in its rest place: the floe's local (x, z) turned by its yaw, as the mesh is)
        const r = OUT(c.a), lx = Math.cos(c.a) * r, lz = Math.sin(c.a) * r, cu = FLOE.u + lx * c0 + lz * s0, co = FLOE.o - lx * s0 + lz * c0;
        const y = 0.045 * (1 - k * k) + 0.006, f = Math.min(1, k);
        this.put(cu - c.out * f * 0.5, y, co, 0, 1, 0, c.s, c.s, PUFF, 0.15 + 0.6 * sm(k, 0.7, 1.3), 1 - sm(k, 0.9, 1.4), this.crumbC);
      }
    }
    const at = this.at; this.cards.count = this.n; this.cards.visible = this.n > 0;
    for (const key in at) { const A = at[key]; A.clearUpdateRanges(); if (this.n) A.addUpdateRange(0, this.n * A.itemSize); A.needsUpdate = true; }

    // ---- sound
    const v = L.voice(); v.place();
    if (!L.quiet) {
      if (!this.brook) this.brook = v.loop({ lp: 1500, hp: 320 });
      const run = u.uOpen.value;
      this.brook.set((ret ? 0.006 * (1 - Rr) : 0.0065 * run) * (calm ? 0.7 : 1));
      // a gurgle now and then from the run, a little quicker where the water is
      if (run > 0.5 && !ret && this.lastT >= 0 && Math.floor(t * 2.3) !== Math.floor(this.lastT * 2.3) && h2(Math.floor(t * 2.3), 7) < 0.55) {
        const f0 = 420 + 380 * h2(Math.floor(t * 2.3), 3);
        v.note(f0, 0.07, { vol: 0.0035 * (calm ? 0.6 : 1), type: 'sine', to: f0 * 1.6, attack: 0.008 });
      }
      // the floe at play knocks against a bank or a stone: a soft knock, as hard as it came
      if (this.bump > 0.05 && (this.bumpT || 0) < t - 0.3) { this.bumpT = t; const k = Math.min(1, this.bump / 0.4) * (calm ? 0.6 : 1); noise(v, 0, { d: 0.05, vol: 0.008 * k, bp: 700, q: 1.5, attack: 0.004 }); v.note(190 + 30 * k, 0.1, { vol: 0.005 * k, type: 'sine', to: 165, attack: 0.005 }); }
    }
    this.bump = 0;
    if (showing && !away) {
      this.band.play(Lt);
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    } else if (showing) this.band.from(Lt + 0.3);
    this.lastT = t;
  },
});
