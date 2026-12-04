// Shen Kai, Geese on a Riverbank (Qing dynasty, 1750), Gallery 130. The word: upend.
//
// A hanging scroll in ink and light colour on silk that has gone brown. His own line, down the right edge, says he made
// it on a summer day in the gengwu year "imitating the Northern Song painterly idea". The museum reads it as wild geese
// on a reed-fringed riverbank, a picture of retreat and the turn of the season. Two geese: one stands on a gnarled
// bank among reeds and white chrysanthemums, its neck arched over, looking down at the water; and what it is looking at
// is the other, which from across a room is only a pale round shape low at the right. Look closer and it is a goose
// upside down: tail in the air, wing tips crossed, a pink foot paddling at the waterline, its head and neck under
// water, feeding. That is the picture's one event and its small joke, and nearly all the rest of the silk is left
// empty for it. The word comes from there: geese upend.
//
// Look at it and a thin wash the colour of his silk seeps out over the floor from the foot of the wall under the
// picture, with a darker tide line where it stops, as wash has. His ink draws itself into it: the bank, rising out of
// the wall at the left; three reeds from root to tip, each long leaf after its stem; a clump of chrysanthemums, the
// white flowers set down last; at the right the small bare tree, leaning over the water. One goose walks out of the
// wall along the bank, at a goose's walk, and stops at the bank's end; the other glides out on the water. The one on
// the water looks about, puts its bill down, and goes over: tail up, feet paddling in the air, rings going out from it
// across the wash in short ink lines. The one on the bank arches its neck over to look, as he painted it, and tips
// its head. After a while the swimmer comes up, shakes the water off its head, shuffles its wings and wags its tail.
// The one on the bank calls once, quietly, then turns its head right round and looks up at the picture. While you
// keep looking the swimmer paddles a round of the water and goes over again. When you stop, both go back into the
// wall the way they came, the ink un-draws itself from the tips, and the wash dries back to the wall.
//
// How it is made: two draw calls. (1) The wash on the floor, one flat sheet with one shader: his silk's tone, uneven,
// with the weave across it, the tide line, the rings and the swimmer's waterline in ink. (2) Everything else is one rig
// in the manner of the picture (src/life/gongbi.js): each form a thin wash that pools darker at its turning edge, an
// ink line round it that swells, thins and breaks, and flat marks cut from one small atlas: every wing feather with
// its white edge, the tail, the webbed feet, the reeds' leaves, the flowers. The geese are his standing goose measured
// part by part (the body, two wings that can lift, the tail, five lengths of neck, the head with the knob at the root
// of the bill, two legs that reach for where the foot stands). Nothing casts a shadow, because nothing in the picture
// does. Nothing is solid and nothing stays out after the look; the toy drives through. The geese are about 0.55 m to
// the crown, the reeds up to 0.8 m, the tree 0.65 m: all of it under the rail of a picture hung at 1.24 m, and none of it in
// front of a canvas from the look camera. About 10,800 triangles more a frame over the game's passes; nothing is
// allocated in a frame.
// With "Reduce motion and flashing" on (read as the show runs): the goose goes over and comes up without the rock and
// overshoot, its feet, tail and head-shake go at half the rate and half as far, the wings only lift once, the reeds
// barely move, and every sound is quieter and eased in. Nothing here flashes at any setting.
//
// Sound: the birds, the reeds and the water, and nothing else (no tune; care rules 5 and 10: nothing is added to say
// where the picture is from). A soft plop as the goose goes over, the paddling, the drops, one low two-note call.
//
// The goose on the bank is also what gets out (src/escape/goose.js); while it is out the show plays with the
// swimmer alone.
//
// What it does not do: his inscription and his two seals are never rebuilt, moved, imitated or lit (they are his
// words, and stay where he put them); no character or seal-like mark is drawn anywhere; nothing chases, startles or
// catches a goose, and the goose that goes under is feeding, not in trouble; and no person is added, because he
// painted none.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { noise, hump } from './stagecraft.js';
import { Ink, loft, ribbon, stroke, tube, inkPaint, CELL, GOOSE, NECK, gooseGeos, gooseList, gooseParts, showGoose, poseGoose, newPose, neckMix, waddle } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SURF = 0.014;                             // the wash lies this far above the boards
const SA = 1, SB = 1;                           // the geese, against the model's own measure
const SWIM = 0.045 - GOOSE.bodyY;               // a swimming goose's body: its middle just above the water
const T_A0 = 0.8, A_SPEED = 0.5;               // the goose on the bank sets out; its walk, metres a second
const T_B0 = 0.65, T_B1 = 3.3;                  // the goose on the water glides out, and is there
const T_UP = 4.4, C0 = T_UP - 0.9, PERIOD = 9.4; // it goes over; a round begins 0.9 s before (the bill goes down), and comes again
const R_TIP = 0.9, R_RIGHT = 3.3, R_SHAKE = 3.85, R_SHUF = 4.5, R_GO = 5.3, R_BACK = 9.2;      // within a round, in seconds
const A_IN = [[-1.03, -0.34], [-1.03, 0.06], [-0.97, 0.32], [-0.78, 0.47], [-0.58, 0.53], [-0.42, 0.6]];      // [along, out]
const B_IN = [[0.5, -0.36], [0.5, 0.05], [0.48, 0.5], [0.4, 0.8], [0.27, 0.9], [0.16, 0.82]];      // (it turns back towards the wall: we see its underside when it goes over, as in the picture)
const A_HOME = [-1.03, -0.34], B_HOME = [0.5, -0.36];
const STOP = B_IN[B_IN.length - 1], HEADING = [-0.78, -0.62], TURN = [0.17 * HEADING[1], -0.17 * HEADING[0]];      // where it upends, the way it faces there, and the round it paddles (from the round's middle to where it stops)
const PIC = [0, -0.15];                         // the foot of the wall under the picture, for a goose to look up from
const REEDS = [[-0.62, 0.1, 0.8, 0.4, 0.3], [-0.5, 0.05, 0.62, 0.5, 0.38], [-0.72, 0.13, 0.7, -0.14, 0.34]];      // [along, out, height, lean, first drawn]
const CHRYS = [[-0.9, 0.1, 7, 0.36, 2.0, 0.46], [-0.17, 0.36, 3, 0.24, 1.1, 0.6]];       // [along, out, flowers, height, spread, first drawn]
const TREE = [0.76, 0.17], TREE_K = 1.25;
const NR = 12, RING_LIFE = 2.4, ND = 8;

const trip = (x, a = 0.12) => { x = clamp01(x); return x < a ? (x * x) / (2 * a) / (1 - a) : x > 1 - a ? 1 - ((1 - x) * (1 - x)) / (2 * a) / (1 - a) : (x - a / 2) / (1 - a); };
const curve = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => V(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

// The bank: how high it stands at a place on the floor (metres). The geese's feet and the plants' roots ask it too.
const LUMPS = [[-0.86, 0.26, 0.25, 0.27, 0.085], [-0.52, 0.5, 0.2, 0.17, 0.078], [-1.06, 0.08, 0.15, 0.2, 0.05], [-0.36, 0.61, 0.1, 0.1, 0.04], [-0.66, 0.08, 0.16, 0.12, 0.03]];
function bankH(u, o) {
  let h = 0; for (const [bu, bo, su, so, hh] of LUMPS) { const a = (u - bu) / su, b = (o - bo) / so; h += hh * Math.exp(-(a * a + b * b)); }
  h += 0.007 * Math.sin(u * 31 + 1) * Math.sin(o * 27 + 2) * clamp01(h / 0.04) + 0.004 * Math.sin(u * 67 + o * 43) * clamp01(h / 0.05);
  return Math.max(0, h - 0.012);
}

function bankGeo(c, R) {
  const G = new Ink(), U0 = -1.38, O0 = -0.12, D = 0.03, NU = 44, NO = 36, e = 0.012;
  const dark = c('#42362a'), mid = c('#7c6a4e'), lite = c('#a08c68'), cc = new THREE.Color();
  const at = (i, j) => {
    const u = U0 + i * D, o = O0 + j * D, h = bankH(u, o), n = V(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize();
    const nz = 0.5 + 0.5 * Math.sin(u * 23 + o * 7) * Math.sin(o * 19 - u * 5), steep = sm((1 - n.y) * 3.4);
    cc.copy(lite).lerp(mid, 0.15 + 0.5 * nz).lerp(dark, 0.7 * steep);
    return { p: V(u, h, o), n, c: cc.clone(), b: 0.34 * clamp01(o / 0.8), h };
  };
  const g = []; for (let i = 0; i <= NU; i++) { g.push([]); for (let j = 0; j <= NO; j++) g[i].push(at(i, j)); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NO; j++) {
    const A = g[i][j], B = g[i + 1][j], C = g[i][j + 1], Dd = g[i + 1][j + 1]; if (A.h + B.h + C.h + Dd.h <= 0) continue;
    for (const t of [A, C, B, B, C, Dd]) G.vert(t.p, t.n, t.c, 0.0625, 0.75, 3, t.b);
  }
  // his texture strokes along the bank's folds, and the moss dots on its edges
  const p = V(), n = V(), t = V();
  for (let i = 0, made = 0; i < 400 && made < 46; i++) {
    const u = -1.25 + 1.05 * R(), o = 0.0 + 0.78 * R(), h = bankH(u, o); if (h < 0.012) continue;
    n.set(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize(); if (n.y > 0.985 && R() < 0.7) continue;
    t.set(-n.z, 0, n.x); if (t.lengthSq() < 1e-5) t.set(1, 0, 0); t.normalize().multiplyScalar(R() < 0.5 ? 1 : -1); const len = 0.03 + 0.045 * R();
    const a = V(u, h + 0.0025, o), b = V(u + t.x * len, bankH(u + t.x * len, o + t.z * len) + 0.0025, o + t.z * len);
    stroke(G, a, b, 0.007 + 0.006 * R(), n.clone(), cc.copy(dark).lerp(mid, 0.3 * R()).clone(), { birth: [0.34 * clamp01(o / 0.8) + 0.03, 0.34 * clamp01(o / 0.8) + 0.07] }); made++;
  }
  for (let i = 0, made = 0; i < 500 && made < 30; i++) {
    const u = -1.3 + 1.15 * R(), o = 0.0 + 0.82 * R(), h = bankH(u, o); if (h < 0.004 || h > 0.05) continue;
    n.set(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize();
    const r = 0.007 + 0.008 * R(); p.set(u, h + 0.003, o); t.set(1, 0, 0).addScaledVector(n, -n.x).normalize();
    ribbon(G, [p.clone().addScaledVector(t, -r), p.clone().addScaledVector(t, r)], r, n.clone(), CELL.blot, dark, { v: [0.25, 0.75], birth: [0.34 * clamp01(o / 0.8) + 0.05, 0.34 * clamp01(o / 0.8) + 0.05] }); made++;
  }
  return G.geo();
}

// A reed: a long stem that leans and bows over at the top, and a long leaf from every joint, hanging by its own weight.
function reedGeo(c, R, H, lean, b0) {
  const G = new Ink(), stem = c('#473b2b'), N = 10, pts = [], rad = [];
  for (let i = 0; i <= N; i++) { const s = i / N, bow = Math.max(0, s - 0.7) / 0.3; pts.push(V(lean * H * Math.pow(s, 1.7) + Math.sign(lean) * 0.12 * H * bow * bow, H * (s - 0.14 * s * s) - 0.1 * H * bow * bow, 0.05 * s)); rad.push(0.0052 * (1 - 0.62 * s) + 0.0012); }
  tube(G, pts, rad, 5, stem, { birth: [b0, b0 + 0.36] });
  [0.28, 0.42, 0.56, 0.69, 0.81, 0.91, 1].forEach((s, j) => {
    const i = Math.min(N - 1, Math.floor(s * N)), base = V().lerpVectors(pts[i], pts[i + 1], s * N - i), side = (j % 2 ? 1 : -1) * Math.sign(lean) * (s > 0.95 ? -1 : 1);
    const len = H * (0.3 + 0.14 * R()) * (s > 0.85 ? 1.15 : 1), dir = V(side * (0.7 + 0.25 * R()), 0.6 + 0.3 * R(), (R() - 0.4) * 0.5).normalize(), hw = 0.023 + 0.007 * R(), sp = [];
    for (let q = 0; q <= 4; q++) { const a = q / 4; sp.push(V(base.x + dir.x * len * a, base.y + dir.y * len * a - len * 0.78 * a * a, base.z + dir.z * len * a)); }
    const tone = 0.88 + 0.14 * R(), bb = b0 + 0.36 * s;
    ribbon(G, sp, hw, V((R() - 0.5) * 0.5, 0.3, 1).normalize(), CELL.reed, new THREE.Color(tone, tone, tone), { birth: [bb, bb + 0.13] });
  });
  return G.geo();
}

// A clump of chrysanthemums: thin stems, dark lobed leaves, and the white flowers, each facing its own way.
function chrysGeo(c, R, nf, H, wide, b0) {
  const G = new Ink(), stem = c('#40352a'), white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < nf; i++) {
    const a = (nf > 1 ? i / (nf - 1) - 0.5 : 0) * wide + (R() - 0.5) * 0.2, h = H * (0.5 + 0.5 * R()), lean = Math.sin(a) * h * 0.85, fo = 0.02 + 0.07 * R();
    const pts = [V(a * 0.04, 0, 0), V(lean * 0.35, h * 0.45, fo * 0.4), V(lean * 0.75, h * 0.8, fo * 0.8), V(lean, h, fo)];
    tube(G, pts, [0.0032, 0.0027, 0.0021, 0.0016], 4, stem, { birth: [b0, b0 + 0.16] });
    for (let j = 0; j < 3; j++) {
      const s = 0.2 + 0.26 * j + 0.1 * R(), k = Math.min(2, Math.floor(s * 3)), base = V().lerpVectors(pts[k], pts[k + 1], s * 3 - k), d = V((R() - 0.5) * 1.8, 0.2 + 0.6 * R(), 0.3 + 0.6 * R()).normalize(), l = 0.05 + 0.025 * R(), tone = 0.85 + 0.2 * R();
      ribbon(G, [base, base.clone().addScaledVector(d, l)], l * 0.4, V(-d.x * 0.3, 0.5, 0.85).normalize(), CELL.clump, new THREE.Color(tone, tone, tone), { birth: [b0 + 0.08 + 0.1 * s, b0 + 0.13 + 0.1 * s] });
    }
    const f = V((R() - 0.5) * 0.9, 0.3 + 0.55 * R(), 1).normalize(), up = V(0, 1, 0).addScaledVector(f, -f.y).normalize(), r = 0.029 + 0.009 * R(), cen = pts[3].clone().addScaledVector(f, 0.005), bf = b0 + 0.22 + 0.16 * R();
    ribbon(G, [cen.clone().addScaledVector(up, -r), cen.clone().addScaledVector(up, r)], r, f, CELL.flower, white, { v: [0, 0.5], birth: [bf, bf] });
  }
  return G.geo();
}

// The small bare tree at the right: a thin crooked trunk leaning out over the water, a few boughs, a few narrow leaves
// still hanging.
function treeGeo(c, R, b0) {
  const G = new Ink(), bark = c('#463a2c'), twigC = c('#382e23');
  const pt = (pts, s) => { const x = clamp01(s) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)); return V().lerpVectors(pts[i], pts[i + 1], x - i); };
  const bough = (raw, r0, r1, ba, bb, leaves, col = twigC) => {
    const pts = raw.map(([x, y, z], i) => V((x + (i ? (R() - 0.5) * 0.012 : 0)) * TREE_K, (y + (i ? (R() - 0.5) * 0.01 : 0)) * TREE_K, z * TREE_K)), rad = pts.map((_, i) => (r0 + (r1 - r0) * Math.pow(i / (pts.length - 1), 0.8)) * TREE_K);
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), fine = cv.getPoints((pts.length - 1) * 3), fr = fine.map((_, i) => { const x = i / (fine.length - 1) * (rad.length - 1), j = Math.min(rad.length - 2, Math.floor(x)); return rad[j] + (rad[j + 1] - rad[j]) * (x - j); });
    tube(G, fine, fr, 5, col, { birth: [ba, bb] });
    for (let i = 0; i < leaves; i++) {
      const s = 0.3 + 0.7 * (i + R()) / leaves, p = pt(pts, s), d = V((R() - 0.5) * 1.7, -1, (R() - 0.25) * 0.7).normalize(), len = 0.065 + 0.045 * R(), tone = 0.85 + 0.25 * R(), bl = ba + (bb - ba) * s + 0.02;
      const mid = p.clone().addScaledVector(d, len * 0.5); mid.x += (R() - 0.5) * 0.012;
      ribbon(G, [p, mid, p.clone().addScaledVector(d, len)], 0.014, V((R() - 0.5) * 0.7, 0.1, 1).normalize(), CELL.leaf, new THREE.Color(tone, tone, tone), { birth: [bl, bl + 0.05] });
    }
    return pts;
  };
  const trunk = bough([[0, 0, 0], [-0.02, 0.1, 0.01], [-0.07, 0.21, 0.02], [-0.14, 0.32, 0.03], [-0.24, 0.41, 0.045], [-0.36, 0.475, 0.06], [-0.48, 0.5, 0.075], [-0.58, 0.475, 0.09]], 0.0115, 0.0028, b0, b0 + 0.36, 9, bark);
  const fork = (i, raw) => raw.map(([x, y, z]) => [trunk[i].x / TREE_K + x, trunk[i].y / TREE_K + y, trunk[i].z / TREE_K + z]);
  bough(fork(2, [[0, 0, 0], [0.08, 0.075, 0.01], [0.18, 0.13, 0.015], [0.27, 0.14, 0.02], [0.34, 0.1, 0.025]]), 0.0062, 0.002, b0 + 0.12, b0 + 0.34, 8);
  bough(fork(3, [[0, 0, 0], [-0.06, -0.01, 0.03], [-0.15, -0.02, 0.05], [-0.23, -0.07, 0.07]]), 0.0048, 0.0018, b0 + 0.18, b0 + 0.36, 6);
  bough(fork(4, [[0, 0, 0], [0.03, 0.07, 0.01], [0.09, 0.11, 0.01], [0.16, 0.1, 0.015]]), 0.0042, 0.0016, b0 + 0.22, b0 + 0.38, 5);
  bough(fork(5, [[0, 0, 0], [-0.03, 0.05, 0.0], [-0.08, 0.07, 0.01]]), 0.0034, 0.0015, b0 + 0.28, b0 + 0.4, 3);
  bough([[0.005, 0.025, 0.01], [0.09, 0.07, 0.03], [0.19, 0.085, 0.05], [0.28, 0.05, 0.06]], 0.0055, 0.0018, b0 + 0.04, b0 + 0.24, 5);
  // its roots, a few crooked lines on the ground
  for (const [x, z] of [[-0.09, 0.05], [0.08, 0.06], [-0.03, 0.09], [0.05, -0.05]]) tube(G, [V(0, 0.014, 0), V(x * 0.6, 0.018, z * 0.6), V(x * 1.25, 0.004, z * 1.25)], [0.01, 0.006, 0.0025], 4, bark, { birth: [b0, b0 + 0.06] });
  return G.geo();
}
function dropGeo(c) { const G = new Ink(), k = c('#d6cfc2', 0.05); loft(G, [{ z: -0.004, rx: 0.003, ry: 0.003 }, { z: 0, rx: 0.0052, ry: 0.0052 }, { z: 0.004, rx: 0.003, ry: 0.003 }], 6, (p, n, into) => into.copy(k)); return G.geo(); }

const POSE_KEYS = ['lift', 'pitch', 'roll', 'sway', 'neckYaw', 'head', 'headYaw', 'headRoll', 'tailUp', 'tailWag'];
function keepPose(dst, src) { for (const k of POSE_KEYS) dst[k] = src[k]; for (let i = 0; i < 5; i++) dst.neck[i] = src.neck[i]; dst.wing[0] = src.wing[0]; dst.wing[1] = src.wing[1]; return dst; }
function mixPose(P, a, k) { for (const key of POSE_KEYS) P[key] = a[key] + (P[key] - a[key]) * k; for (let i = 0; i < 5; i++) P.neck[i] = a.neck[i] + (P.neck[i] - a.neck[i]) * k; P.wing[0] = a.wing[0] + (P.wing[0] - a.wing[0]) * k; P.wing[1] = a.wing[1] + (P.wing[1] - a.wing[1]) * k; }
function zeroPose(P) { for (const k of POSE_KEYS) P[k] = 0; P.wing[0] = P.wing[1] = 0; P.legs = 'stand'; return P; }
// What the goose on the bank does with its neck through a round: [from (s), which shape, where it looks]
const A_KEYS = [[-99, 'rest', 0], [0.2, 'watch', 'B'], [R_RIGHT + 0.1, 'tall', 'B'], [R_RIGHT + 1.0, 'call', 0.1], [R_RIGHT + 1.75, 'rest', 0], [R_RIGHT + 2.3, 'up', 'pic'], [R_RIGHT + 4.0, 'rest', 0], [R_RIGHT + 4.5, 'preen', 0.8], [R_RIGHT + 5.7, 'rest', 0]];
let TOLD = false;

lifeFor(212492, {
  title: /^Geese on a Riverbank/,
  word: 'upend',
  stage: { out: 1.2, half: 1.3, cam: { dist: 2.45, side: 0.12, height: 0.74, fov: 52, lookU: -0.08, lookOut: 0.5, lookH: 0.72, floorOut: 0.8 } },
  wake: 2.2, ret: 3.2,

  build(L) {
    const P = L.pal, c = (h, k = 0.12) => P.near(h, k), R = () => L.rand();
    this.v = V(); this.w = V();
    const geese = gooseGeos(c), list = gooseList(geese);
    const all = [...list, ...REEDS.map(r => reedGeo(c, R, r[2], r[3], r[4])), ...CHRYS.map(q => chrysGeo(c, R, q[2], q[3], q[4], q[5])), treeGeo(c, R, 0.36), bankGeo(c, R), dropGeo(c)];
    let verts = 0; for (const g of all) verts += g.attributes.position.count;
    const mat = this.mat = inkPaint({ glow: 0.4 });
    mat.userData.u.uWall.value.set(L.nx, L.nz, L.cx * L.nx + L.cz * L.nz - L.wall, 1);
    const rig = this.rig = L.rig(72, verts + 16, mat), ids = all.map(g => rig.geo(g)); for (const g of all) g.dispose();
    const add = id => rig.add(id);
    this.A = gooseParts(add, ids); this.B = gooseParts(add, ids);
    let n = list.length;
    this.reeds = REEDS.map((r, i) => rig.add(ids[n + i])); n += REEDS.length;
    this.chrys = CHRYS.map((q, i) => rig.add(ids[n + i])); n += CHRYS.length;
    this.tree = rig.add(ids[n++]); this.bank = rig.add(ids[n++]);
    this.drops = Array.from({ length: ND }, () => rig.add(ids[n]));
    this.dropK = Array.from({ length: ND }, () => [R(), R(), R()]);
    // what stands still is stood once
    const o = L.floor(0, 0, V()), yaw = L.yawOut;
    rig.put(this.bank, o.x, L.y + 0.004, o.z, yaw);
    CHRYS.forEach((q, i) => { L.floor(q[0], q[1], this.v); rig.put(this.chrys[i], this.v.x, L.y + bankH(q[0], q[1]) + 0.002, this.v.z, yaw); });
    L.floor(TREE[0], TREE[1], this.v); rig.put(this.tree, this.v.x, L.y + 0.004, this.v.z, yaw);
    this.buildFloor(L, c);
    this.pathA = curve(A_IN); this.lenA = this.pathA.getLength(); this.tA1 = T_A0 + this.lenA / A_SPEED;
    this.pathB = curve(B_IN);
    this.PA = newPose(); this.PB = newPose(); this.keepA = newPose(); this.keepB = newPose();
    this.sa = { vis: false, u: 0, o: 0, hu: 1, ho: 0, far: 0 }; this.sb = { vis: false, u: 0, o: 0, hu: 1, ho: 0, far: 0 }; this.tmp = { vis: false, u: 0, o: 0, hu: 1, ho: 0, far: 0 };
    this.rings = Array.from({ length: NR }, () => new THREE.Vector4());
    this.lap = L.voice().loop({ lp: 520, hp: 140 }); this.rustle = L.voice().loop({ lp: 3400, hp: 1500 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the floor: his silk as a wash, the rings in ink
  buildFloor(L, c) {
    const u = this.u = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uSpread: { value: 0 }, uTime: { value: 0 },
      uRing: { value: this.ringU = Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, 0)) }, uSwim: { value: new THREE.Vector4(0, 0, 0, 0) }, uSwimB: { value: new THREE.Vector4(1, 0, 0.1, 0.15) },
      cSilk: { value: c('#69593f', 0.2) }, cTide: { value: c('#3a3023', 0.2) }, cInk: { value: c('#1c1611', 0.1) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', /* glsl */`#include <common>
uniform vec3 uO, cSilk, cTide, cInk; uniform vec4 uAx, uSwim, uSwimB; uniform float uSpread, uTime; uniform vec4 uRing[${NR}];
float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }`)
        .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; vec2 st = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
  float n1 = gn(st * 4.3 + 1.7), n2 = gn(st * 13.0 + 5.1), n3 = gn(st * 41.0);
  // where the wash ends (a soft-cornered shape, wandering), and how far it has seeped from under the picture
  vec2 e = (st - vec2(-0.14, 0.5)) / vec2(1.12, 0.68);
  float edge = pow(pow(abs(e.x), 2.6) + pow(abs(e.y), 2.6), 1.0 / 2.6) + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.09;
  float front = uSpread * 1.3 - (length(st / vec2(1.3, 1.25)) + (n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.05);
  float a = (1.0 - smoothstep(0.965, 1.0, edge)) * smoothstep(0.0, 0.05, front) * (0.9 + 0.1 * n1);
  if (a < 0.004) discard;
  // the tide line: wash dries darker at its edge
  float tide = max(smoothstep(0.9, 0.97, edge), (1.0 - smoothstep(0.015, 0.11, front)) * step(uSpread, 0.985));
  vec3 col = cSilk * (0.9 + 0.2 * n2) * (0.97 + 0.06 * n3);
  float wf = st.y * 1900.0; col *= 1.0 - 0.07 * (0.5 + 0.5 * sin(wf)) * clamp(1.4 - fwidth(wf) * 0.6, 0.0, 1.0);      // the weave
  col = mix(col, cTide, 0.7 * tide);
  float ink = 0.0;
  for (int i = 0; i < ${NR}; i++) {
    vec4 R = uRing[i]; if (R.w <= 0.0) continue;
    vec2 d = st - R.xy; float dl = length(d), r = 0.03 + 0.21 * R.z, lw = 0.004 + 0.003 * R.z;
    float arcs = smoothstep(-0.35, 0.3, sin(atan(d.y, d.x) * 2.0 + R.x * 31.0 + R.y * 17.0));      // short curved lines, not whole circles
    ink += R.w * arcs * ((1.0 - smoothstep(lw * 0.5, lw * 1.4, abs(dl - r))) + 0.55 * (1.0 - smoothstep(lw * 0.4, lw * 1.2, abs(dl - r * 0.58))));
  }
  if (uSwim.z > 0.0) {
    // the swimmer's waterline: the wash a little darker round it, and a line where the water meets it
    vec2 d = st - uSwim.xy; vec2 q = vec2(dot(d, vec2(uSwimB.y, -uSwimB.x)), dot(d, uSwimB.xy)) / uSwimB.zw; float dq = length(q);
    col = mix(col, cTide, 0.45 * uSwim.z * (1.0 - smoothstep(1.0, 2.2, dq)));
    ink += 0.7 * uSwim.z * (1.0 - smoothstep(0.02, 0.08, abs(dq - 1.14))) * smoothstep(-0.3, 0.3, sin(atan(q.y, q.x) * 2.0 + 0.7));
  }
  // two level lines of water, as he gives the far bank and the tree's foot
  ink += 0.3 * uSpread * (1.0 - smoothstep(0.0015, 0.0045, abs(st.y - 1.02 - 0.012 * sin(st.x * 7.0)))) * smoothstep(-0.45, -0.2, st.x) * (1.0 - smoothstep(0.25, 0.6, st.x));
  ink += 0.32 * uSpread * (1.0 - smoothstep(0.0015, 0.0045, abs(st.y - 0.33 - 0.008 * sin(st.x * 11.0 + 1.0)))) * smoothstep(0.76, 0.84, st.x) * (1.0 - smoothstep(0.96, 1.05, st.x));
  col = mix(col, cInk, clamp(ink, 0.0, 0.8));
  diffuseColor = vec4(col, a * 0.96);
}`);
    };
    m.customProgramCacheKey = () => 'life212492floor';
    this.pool = L.decal({ w: 2.7, d: 1.5, u: -0.14, out: 0.71, material: m }); this.pool.position.y = L.y + SURF; this.pool.renderOrder = 5;
  },

  hideAll() { const r = this.rig; showGoose(r, this.A, false); showGoose(r, this.B, false); for (const d of this.drops) r.show(d, false); if (this.pool) this.pool.visible = false; },

  // ---------------------------------------------------------------- the goose on the water
  // Where it is at show-time t: fills o = { vis, u, o, hu, ho } (cheap: the rings ask it for times gone by).
  bWhere(t, o) {
    if (t < T_B0) { o.vis = false; o.u = B_IN[0][0]; o.o = B_IN[0][1]; o.hu = 0; o.ho = 1; return o; }
    if (t < T_B1) { const s = trip((t - T_B0) / (T_B1 - T_B0), 0.14); this.pathB.getPointAt(s, this.v); this.pathB.getTangentAt(s, this.w); o.u = this.v.x; o.o = this.v.z; o.hu = this.w.x; o.ho = this.w.z; o.vis = o.o > -0.3; return o; }
    let ph = 0; if (t >= C0) { const tau = (t - C0) % PERIOD; ph = TAU * trip((tau - R_GO) / (R_BACK - R_GO), 0.15); }
    const cs = Math.cos(ph), sn = Math.sin(ph);
    o.u = STOP[0] - TURN[0] + TURN[0] * cs - TURN[1] * sn; o.o = STOP[1] - TURN[1] + TURN[0] * sn + TURN[1] * cs; o.hu = HEADING[0] * cs - HEADING[1] * sn; o.ho = HEADING[0] * sn + HEADING[1] * cs; o.vis = true; return o;
  },
  // And how it holds itself.
  bShow(t, calm, P, st, toA) {
    this.bWhere(t, st); zeroPose(P); P.legs = 'none'; P.lift = SWIM; neckMix(P, NECK.swim, NECK.swim, 0);
    if (!st.vis) return;
    const bob = calm ? 0 : 1;
    P.lift += 0.003 * Math.sin(t * 2.3) * bob; P.roll = 0.02 * Math.sin(t * 1.7) * bob; P.tailUp = 0.12;
    if (t < T_B1) { const go = Math.sin(Math.PI * clamp01((t - T_B0) / (T_B1 - T_B0))); P.pitch = -0.03 * go; P.neck[0] += 0.08 * go; return; }
    if (t < C0) { P.neckYaw = toA * sm((t - T_B1) / 0.5); neckMix(P, NECK.swim, NECK.tall, 0.5 * sm((t - T_B1) / 0.5)); return; }
    const tau = (t - C0) % PERIOD;
    // going over: the bill down, then the whole bird; held; and up again
    const tipIn = calm ? ease.inOut(ramp(tau, R_TIP, R_TIP + 0.75)) : ease.outBack(ramp(tau, R_TIP, R_TIP + 0.5)), tipOut = ease.inOut(ramp(tau, R_RIGHT, R_RIGHT + (calm ? 0.7 : 0.42)));
    const tip = tipIn * (1 - tipOut), down = sm(ramp(tau, 0.1, 0.72)) * (1 - sm(ramp(tau, R_RIGHT, R_RIGHT + 0.4)));
    const hold = tau > R_TIP + 0.4 && tau < R_RIGHT ? 1 : 0, rate = calm ? 0.5 : 1, kt = (tau - R_TIP) * rate;
    P.pitch = 0.2 * down * (1 - tip) + 1.42 * tip + (calm ? 0 : -0.17 * hump(tau, R_RIGHT + 0.3, R_RIGHT + 0.85) + 0.05 * hump(tau, R_RIGHT + 0.85, R_RIGHT + 1.3)) + 0.05 * hold * Math.sin(kt * TAU * 1.25) * tip;
    P.lift = SWIM - 0.1 * tip + 0.003 * Math.sin(t * 2.3) * bob * (1 - tip) + 0.006 * tip * Math.sin(kt * TAU * 1.25 + 1);
    P.roll = P.roll * (1 - tip) + 0.05 * tip * Math.sin(kt * TAU * 0.62);
    // the neck: about, down to the water, under; then up tall, and easy again
    if (tau < R_TIP) { neckMix(P, NECK.swim, NECK.dip, down); P.neckYaw = toA * (1 - sm(ramp(tau, 0, 0.3))) * 0.6; }
    else if (tau < R_RIGHT) neckMix(P, NECK.dip, NECK.under, sm(ramp(tau, R_TIP, R_TIP + 0.3)));
    else { const up = sm(ramp(tau, R_RIGHT, R_RIGHT + 0.45)), easy = sm(ramp(tau, R_SHUF, R_GO)); neckMix(P, NECK.under, NECK.tall, up); if (easy > 0) neckMix(P, NECK.tall, NECK.swim, easy); }
    // feet in the air, paddling to stay over; the tail
    if (tip > 0.3) {
      P.legs = 'kick'; const amp = (calm ? 0.5 : 1) * tip;
      for (let k = 0; k < 2; k++) { const q = Math.sin(kt * TAU * 2.6 + k * Math.PI), kk = P.kick[k]; kk.a = -0.5 + 0.28 * q * amp; kk.out = 1.05 + 0.2 * q * amp; kk.toe = 0.42 + 0.42 * Math.sin(kt * TAU * 2.6 + k * Math.PI - 0.7) * amp; }
    }
    P.tailUp = 0.12 + 0.5 * tip;
    P.tailWag = (calm ? 0.12 : 0.26) * tip * Math.sin(kt * TAU * 3.1) + (calm ? 0.2 : 0.42) * hump(tau, R_SHUF + 0.1, R_SHUF + 0.75) * Math.sin((tau - R_SHUF) * rate * TAU * 5.5);
    // up: it shakes the water off its head, and settles its wings
    P.headYaw = (calm ? 0.32 : 0.7) * hump(tau, R_SHAKE, R_SHAKE + 0.62) * Math.sin((tau - R_SHAKE) * rate * TAU * 5.5);
    const shuf = hump(tau, R_SHUF, R_SHUF + 0.62); P.wing[0] = P.wing[1] = shuf * (0.36 + (calm ? 0 : 0.09 * Math.sin((tau - R_SHUF) * TAU * 7)));
    // paddling its round: a little forward lean
    const going = Math.sin(Math.PI * clamp01((tau - R_GO) / (R_BACK - R_GO))); P.pitch -= 0.03 * going; P.neck[0] += 0.06 * going;
  },

  // ---------------------------------------------------------------- the goose on the bank
  aShow(t, calm, P, st, B) {
    zeroPose(P); neckMix(P, NECK.rest, NECK.rest, 0);
    if (t < T_A0) { st.vis = false; st.u = A_IN[0][0]; st.o = A_IN[0][1]; st.hu = 0; st.ho = 1; st.far = 0; return; }
    const x = (t - T_A0) / (this.tA1 - T_A0), s = trip(x, 0.1), go = x < 1 ? clamp01(Math.min(x / 0.08, (1 - x) / 0.1)) : 0;
    this.pathA.getPointAt(s, this.v); this.pathA.getTangentAt(Math.min(1, s + 1e-4), this.w);
    st.u = this.v.x; st.o = this.v.z; st.hu = this.w.x; st.ho = this.w.z; st.vis = st.o > -0.3; st.far = s * this.lenA;
    const ph = waddle(P, st.far / SA, { stride: 0.21, go, calm });
    P.pitch = -0.2 + 0.07 * go; P.tailUp = 0.1;
    if (go > 0) { neckMix(P, NECK.rest, NECK.walk, go); P.neck[0] += 0.07 * go * Math.sin(ph * TAU * 2); P.tailWag = 0.1 * go * Math.sin(ph * TAU); }
    if (x < 1) return;
    // there: a wag of the tail as it settles, and then what it does through each round
    const since = t - this.tA1, rate = calm ? 0.5 : 1;
    P.tailWag = (calm ? 0.15 : 0.34) * hump(since, 0.1, 0.8) * Math.sin(since * rate * TAU * 4.5);
    P.roll = (calm ? 0 : 0.012) * Math.sin(t * 0.7); P.lift += 0.0015 * Math.sin(t * 1.6);
    const tau = t >= C0 ? (t - C0) % PERIOD : -1;
    let i = 0; while (i < A_KEYS.length - 1 && A_KEYS[i + 1][0] <= tau) i++;
    const cur = A_KEYS[i], prev = A_KEYS[i > 0 ? i - 1 : A_KEYS.length - 1], k = i === 0 ? 1 : ease.inOut(ramp(tau, cur[0], cur[0] + 0.55));
    const yawOf = q => (q === 'B' ? this.yawTo(st, B.u, B.o, 1.2) : q === 'pic' ? this.yawTo(st, PIC[0], PIC[1], 1.75) : q);
    neckMix(P, NECK[prev[1]], NECK[cur[1]], k); P.neckYaw = lerp(yawOf(prev[2]), yawOf(cur[2]), k);
    if (tau >= 0) {
      P.headRoll = 0.3 * hump(tau, R_TIP + 0.55, R_TIP + 2.1);                                   // it tips its head at the one in the water
      P.pitch -= 0.05 * hump(tau, R_RIGHT + 1.0, R_RIGHT + 1.7);                                 // (the call)
      P.tailWag += (calm ? 0.15 : 0.32) * hump(tau, R_RIGHT + 3.9, R_RIGHT + 4.6) * Math.sin(tau * rate * TAU * 4.5);
      if (cur[1] === 'preen') P.head += 0.12 * Math.sin(tau * rate * TAU * 2.2) * k;             // (the bill working at its breast)
    }
  },
  // The turn of a goose's neck to look at a place (in the stage's terms), no further round than `most`.
  yawTo(st, u, o, most) { const du = u - st.u, d0 = o - st.o, a = Math.atan2(du * st.ho - d0 * st.hu, du * st.hu + d0 * st.ho); return Math.max(-most, Math.min(most, a)); },

  // A goose stood in the room: its place and heading from the stage's terms; a walking goose's feet on the bank.
  place(L, P, st, s, y, onBank) {
    L.floor(st.u, st.o, this.v); P.x = this.v.x; P.z = this.v.z; P.y = y; P.yaw = L.yawOf(st.hu, st.ho); P.s = s;
    if (!onBank) return;
    let sum = 0;
    for (let k = 0; k < 2; k++) { const ft = P.feet[k], h = bankH(st.u + s * (ft.x * st.ho + ft.z * st.hu), st.o + s * (-ft.x * st.hu + ft.z * st.ho)); ft.y += (h + 0.007) / s; sum += h; }
    P.lift += sum / 2 / s;
  },

  // ---------------------------------------------------------------- rings, drops, sounds: all from the clock
  // Every ring that is on the water at t: put(u, o, age, strength).
  ringsAt(t, put) {
    const b = this.tmp, ev = (te, u, o, amp) => { const age = t - te; if (age >= 0 && age < RING_LIFE) put(u, o, age, amp); };
    for (let te = T_B0 + 0.75; te < T_B1 - 0.1; te += 0.5) if (t - te >= 0 && t - te < RING_LIFE) { this.bWhere(te, b); if (b.o > 0.06) ev(te, b.u - b.hu * 0.06, b.o - b.ho * 0.06, 0.4); }
    if (t < C0) return;
    const k1 = Math.floor((t - C0) / PERIOD), H = HEADING;
    for (let k = Math.max(0, k1 - 1); k <= k1; k++) {
      const c = C0 + k * PERIOD;
      ev(c + 0.55, STOP[0] + H[0] * 0.19, STOP[1] + H[1] * 0.19, 0.5);
      ev(c + R_TIP + 0.14, STOP[0] + H[0] * 0.07, STOP[1] + H[1] * 0.07, 1.0);
      for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1; ev(c + R_TIP + 0.7 + i * 0.37, STOP[0] - H[0] * 0.13 + H[1] * 0.06 * sd, STOP[1] - H[1] * 0.13 - H[0] * 0.06 * sd, 0.42); }
      ev(c + R_RIGHT + 0.2, STOP[0], STOP[1], 0.9); ev(c + R_SHAKE + 0.35, STOP[0] + H[0] * 0.1, STOP[1] + H[1] * 0.1, 0.4);
      for (let te = c + R_GO + 0.6; te < c + R_BACK - 0.3; te += 0.56) if (t - te >= 0 && t - te < RING_LIFE) { this.bWhere(te, b); ev(te, b.u - b.hu * 0.07, b.o - b.ho * 0.07, 0.36); }
    }
  },
  // The drops: a few thrown up as it goes over, more off its head as it shakes. Each is a small arc from the clock.
  dropsAt(L, t) {
    const rig = this.rig, H = HEADING; let shown = 0;
    if (t >= C0) {
      const tau = (t - C0) % PERIOD, o = L.floor(STOP[0], STOP[1], this.v), y0 = L.y + SURF;
      for (let i = 0; i < ND; i++) {
        const K = this.dropK[i], splash = tau < R_RIGHT, t0 = splash ? R_TIP + 0.12 + i * 0.035 : R_SHAKE + 0.06 + i * 0.065, age = tau - t0; if ((splash && i > 3) || age < 0) { rig.show(this.drops[i], false); continue; }
        const side = i % 2 ? 1 : -1, fu = splash ? H[0] * 0.08 : H[0] * 0.11, fo = splash ? H[1] * 0.08 : H[1] * 0.11;
        const vu = splash ? (K[0] - 0.5) * 0.5 : H[1] * side * (0.35 + 0.4 * K[0]) + H[0] * (K[1] - 0.5) * 0.3, vo = splash ? (K[1] - 0.5) * 0.5 : -H[0] * side * (0.35 + 0.4 * K[0]) + H[1] * (K[1] - 0.5) * 0.3, vy = splash ? 1.1 + 0.6 * K[2] : 0.5 + 0.7 * K[2];
        const y = (splash ? 0.03 : 0.31 * SB) + vy * age - 4.9 * age * age; if (y < 0) { rig.show(this.drops[i], false); continue; }
        const du = fu + vu * age, dout = fo + vo * age;
        rig.put(this.drops[i], o.x + L.tx * du + L.nx * dout, y0 + y, o.z + L.tz * du + L.nz * dout, 0, 0, 0, 1); rig.show(this.drops[i], true); shown++;
      }
    } else for (const d of this.drops) rig.show(d, false);
    return shown;
  },
  plop(L, k) { const v = L.voice(), soft = L.calm ? 0.05 : 0.004; noise(v, 0, { d: 0.24, vol: 0.02 * k, lp: 1100, hp: 180, attack: soft }); v.note(250, 0.15, { vol: 0.015 * k, type: 'sine', to: 115, attack: soft + 0.004 }); },
  honk(L, k) {
    const v = L.voice(), at = L.calm ? 0.05 : 0.016;
    for (const [w, f, d] of [[0, 370, 0.15], [0.19, 330, 0.24]]) { v.note(f, d, { at: w, vol: 0.0075 * k, type: 'square', to: f * 0.82, attack: at }); v.note(f * 2.02, d * 0.8, { at: w, vol: 0.006 * k, type: 'triangle', to: f * 1.7, attack: at }); }
  },

  start(L) { this.hideAll(); this.lastT = -1; this.lastShow = 0; this.retFrom = null; this.aOut = false; },
  back(L) {
    // where each is, and its way home: the walker back along the bank and into the wall, the swimmer to where it came out
    const t = this.lastShow || 0, a = { ...this.sa }, b = { ...this.sb };
    keepPose(this.keepA, this.PA); keepPose(this.keepB, this.PB);
    this.retFrom = { t, spread: this.u.uSpread.value, draw: this.mat.userData.u.uDraw.value, a, b, tip: this.PB.pitch > 0.6,
      pa: a.vis ? curve(a.o > 0.3 && a.u > -0.9 ? [[a.u, a.o], [(a.u - 0.99) / 2 - 0.02, Math.max(0.3, a.o - 0.06)], [-0.99, 0.2], A_HOME] : [[a.u, a.o], [(a.u + A_HOME[0]) / 2, (a.o + A_HOME[1]) / 2], A_HOME]) : null,
      pb: b.vis ? curve([[b.u, b.o], [(b.u + 0.5) / 2 + 0.03, (b.o + 0.3) / 2 + 0.04], [0.52, 0.08], B_HOME]) : null };
    if (this.retFrom.pa) this.retFrom.la = this.retFrom.pa.getLength();
  },
  end(L) { this.hideAll(); this.u.uSpread.value = 0; this.lap.set(0); this.rustle.set(0); },
  reset(L) { this.end(L); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', calm = L.calm;
    const t = showing ? L.t : this.lastShow || 0; if (showing) this.lastShow = L.t;
    const rk = ret ? L.ret : 0, rr = ret ? L.r : 0, clock = t + rr, from = this.retFrom, rig = this.rig, u = this.u;
    const aOut = this.aOut; this.aOut = false;                       // (the goose on the bank is out in the building: src/escape/goose.js)

    // ---- the wash, and the ink that draws itself into it
    const spread = showing ? ease.out(ramp(t, 0, 1.9)) : ret ? (from ? from.spread : 1) * (1 - ease.inOut(ramp(rk, 0.74, 1))) : 0;
    const draw = showing ? ramp(t, 0.35, 2.75) * 1.02 : ret ? (from ? from.draw : 1) * (1 - ease.inOut(ramp(rk, 0.5, 0.97))) : 0;
    u.uSpread.value = spread; u.uTime.value = clock; this.pool.visible = spread > 0.002; this.mat.userData.u.uDraw.value = draw;
    REEDS.forEach((r, i) => { L.floor(r[0], r[1], this.v); rig.put(this.reeds[i], this.v.x, L.y + bankH(r[0], r[1]) + 0.002, this.v.z, L.yawOut, 0, (calm ? 0.006 : 0.022) * Math.sin(clock * 0.9 + i * 1.9) + (calm ? 0 : 0.008 * Math.sin(clock * 2.3 + i))); });

    // ---- the two geese
    const A = this.PA, B = this.PB, sa = this.sa, sb = this.sb;
    if (!ret) {
      this.bWhere(t, sb); this.aShow(t, calm, A, sa, sb); this.bShow(t, calm, B, sb, this.yawTo(sb, sa.u, sa.o, 1.0));
    } else if (from) {
      // home: the swimmer rights itself if it was under, and paddles for the wall; the walker turns and goes back along the bank
      if (from.pb) {
        const s = trip(ramp(rr, from.tip ? 0.5 : 0.25, L.retDur - 0.75), 0.15), k = sm(ramp(rr, 0, 0.5));
        from.pb.getPointAt(s, this.v); from.pb.getTangentAt(s, this.w); const turn = sm(ramp(rr, from.tip ? 0.3 : 0, from.tip ? 0.9 : 0.6));
        sb.u = this.v.x; sb.o = this.v.z; sb.hu = lerp(from.b.hu, this.w.x, turn); sb.ho = lerp(from.b.ho, this.w.z, turn); const hl = Math.hypot(sb.hu, sb.ho) || 1; sb.hu /= hl; sb.ho /= hl; sb.vis = sb.o > -0.3;
        zeroPose(B); B.legs = 'none'; B.lift = SWIM; neckMix(B, NECK.swim, NECK.swim, 0); B.tailUp = 0.12; B.neck[0] += 0.06; mixPose(B, this.keepB, k);
        if (from.tip && B.pitch > 0.4) { B.legs = 'kick'; for (let q = 0; q < 2; q++) { const kk = B.kick[q]; kk.a = -0.5; kk.out = 1.05; kk.toe = 0.42; } }
      } else sb.vis = false;
      if (from.pa) {
        const s = trip(ramp(rr, 0.22, L.retDur - 0.75), 0.12), k = sm(ramp(rr, 0, 0.45)), turn = sm(ramp(rr, 0.05, 0.75));
        from.pa.getPointAt(s, this.v); from.pa.getTangentAt(s, this.w);
        sa.u = this.v.x; sa.o = this.v.z; sa.hu = lerp(from.a.hu, this.w.x, turn); sa.ho = lerp(from.a.ho, this.w.z, turn) + 0.6 * Math.sin(Math.PI * turn) * (1 - turn); const hl = Math.hypot(sa.hu, sa.ho) || 1; sa.hu /= hl; sa.ho /= hl; sa.vis = sa.o > -0.3;
        zeroPose(A); neckMix(A, NECK.walk, NECK.walk, 0); const go = clamp01(Math.min(rr / 0.3, (L.retDur - 0.7 - rr) / 0.2));
        const phs = waddle(A, (from.a.far + s * from.la + Math.min(rr, 0.7) * 0.2) / SA, { stride: 0.21, go, calm }); A.pitch = -0.13; A.tailUp = 0.1; A.neck[0] += 0.07 * go * Math.sin(phs * TAU * 2);
        const fy = [A.feet[0].y, A.feet[1].y]; mixPose(A, this.keepA, k); A.feet[0].y = fy[0]; A.feet[1].y = fy[1];
      } else sa.vis = false;
    }
    const aOn = sa.vis && !aOut && (showing || ret), bOn = sb.vis && (showing || ret);
    showGoose(rig, this.A, aOn); showGoose(rig, this.B, bOn, bOn && B.legs === 'kick');
    if (aOn) { this.place(L, A, sa, SA, L.y, true); poseGoose(rig, this.A, A); }
    if (bOn) { this.place(L, B, sb, SB, L.y + SURF, false); poseGoose(rig, this.B, B); }

    // ---- the water it stirs
    let n = 0; const RU = this.ringU;
    if (showing || ret) this.ringsAt(t, (ru, ro, age, amp) => { if (n < NR) RU[n++].set(ru, ro, age + rr, amp * Math.pow(1 - Math.min(1, (age + rr) / RING_LIFE), 1.3) * sm(age / 0.12) * (1 - rk)); });
    for (let i = n; i < NR; i++) RU[i].w = 0;
    const up = bOn ? clamp01(B.pitch / 1.3) : 0;
    u.uSwim.value.set(sb.u, sb.o, bOn && sb.o > 0.02 ? spread * sm(sb.o / 0.15) : 0, 0); u.uSwimB.value.set(sb.hu, sb.ho, SB * lerp(0.098, 0.108, up), SB * lerp(0.19, 0.125, up));
    if (showing) this.dropsAt(L, t); else for (const d of this.drops) rig.show(d, false);

    // ---- sounds, as they happen: the water, the reeds, the birds
    this.lap.set((calm ? 0.004 : 0.006) * spread); this.rustle.set((calm ? 0.0012 : 0.0022) * draw * (0.6 + 0.4 * Math.sin(clock * 0.9)));
    if (showing && !L.quiet && this.lastT >= 0) {
      const was = this.lastT, hit = x => was < x && t >= x, soft = calm ? 0.55 : 1, v = L.voice();
      if (hit(T_B1 + 0.25)) this.honk(L, 0.6 * soft);
      if (t >= C0 - 0.1) {
        const k = Math.floor((Math.max(was, C0) - C0) / PERIOD);
        for (const c of [C0 + k * PERIOD, C0 + (k + 1) * PERIOD]) {
          if (hit(c + 0.55)) v.note(1250, 0.06, { vol: 0.005 * soft, type: 'sine', to: 760, attack: calm ? 0.02 : 0.004 });
          if (hit(c + R_TIP + 0.1)) this.plop(L, soft);
          for (let i = 0; i < 6; i++) if (hit(c + R_TIP + 0.7 + i * 0.37)) noise(v, 0, { d: 0.08, vol: 0.006 * soft, bp: 1500, q: 1.2, attack: calm ? 0.02 : 0.004 });
          if (hit(c + R_RIGHT + 0.15)) { noise(v, 0, { d: 0.32, vol: 0.013 * soft, lp: 1900, hp: 320, attack: calm ? 0.06 : 0.01 }); }
          for (let i = 0; i < 5; i++) if (hit(c + R_SHAKE + 0.08 + i * 0.1)) v.note(1500 + 260 * ((i * 7) % 5), 0.05, { vol: 0.0035 * soft, type: 'sine', to: 900, attack: 0.004 });
          if (hit(c + R_SHUF + 0.1)) noise(v, 0, { d: 0.3, vol: 0.006 * soft, bp: 2600, q: 0.8, attack: 0.08 });
          if (!aOut && hit(c + R_RIGHT + 1.15)) this.honk(L, soft);
        }
      }
      if (!TOLD && t > T_UP + 0.5) { TOLD = true; L.k.say('A goose upends.', 3.5); }
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});
