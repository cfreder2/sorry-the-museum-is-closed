// Shen Kai, Geese on a Riverbank (Qing dynasty, 1750), Gallery 130. The word: upend.
//
// A hanging scroll in ink and light colour on silk that has gone brown. The museum reads it as wild geese on a
// reed-fringed riverbank, a picture of retreat and the turn of the season, its feathers "brilliantly colored" against
// the "subtle ink rendering of branches, leaves, and chrysanthemums". Two geese: one stands well up on a gnarled bank
// among reeds and white chrysanthemums, its neck arched over, looking down at the water; and what it is looking at is
// the other, which from across a room is only a pale round shape low at the right. Look closer and it is a goose
// upside down: tail in the air, wing tips crossed, a pink foot against its flank at the waterline, its head and neck
// under water, feeding. That is the picture's one event and its small joke, and nearly all the rest of the silk is
// left empty for it. The word comes from there: geese upend.
//
// Look at it and a thin wash seeps over the floor from the foot of the wall under the picture: only as much as the
// bank's foot and the swimmer's round of water need, the boards showing through it, pooled unevenly, a broken tide
// line where it stops. His ink draws itself into it: the bank, the reeds from root to tip and each long leaf after
// its stem, the chrysanthemums with their white flowers set down last, the small bare tree at the right. Then the two
// geese are drawn where they are, side on, as he drew them: the pale wash of each form, then its feathers, then the
// line round it. The one on the bank takes a few steps along it to its end and stops. The one on the water paddles a little way
// and turns. It puts its bill down; its head and breast go under, and the weight of it follows, slowly, until the
// tail is up: a soft tear of his warm white leaning down into the water at the breast, the long feathers of its folded
// wing standing up its flank in a loose column, the short barred fan of its tail at the top, its small feet folded at
// the waterline and now and then one paddles; rings go out from it in short ink lines. The one on the
// bank arches its neck over to look, as he painted it, and tips its head. After a while the swimmer's neck comes up
// first and the body levels after it and rocks; it lifts its bill to let the water run down, and the drops fall from
// it one by one; then it lays its long neck back and rubs its head along its own back, as a goose does and a duck
// cannot. The one on the bank calls once, quietly, and turns its head right round to look up at the picture. While
// you keep looking the swimmer paddles a round of the water and goes over again. When you stop, the swimmer rights
// itself, the geese thin away as they were drawn, the ink un-draws from the tips, and the wash dries back to the wall.
//
// How it is made: two draw calls. (1) The wash on the floor, one flat sheet with one shader: thin, uneven, with the
// tide line, the rings and the swimmer's waterline in ink. (2) Everything else is one rig in the manner of the picture
// (src/life/gongbi.js): each form a thin wash that pools darker at its turning edge, an ink line round it that swells,
// thins and breaks, and flat marks cut from one small atlas: every wing feather with its white edge, the soft body
// feathers that stand a little off the form, the tail, the webbed feet, the reeds' leaves, the flowers. The geese are
// his standing goose measured part by part (the body, two wings, the tail, five lengths of neck, the head with the
// knob at the root of the bill, two legs that reach for where the foot stands); the swimmer is drawn two ways, upright
// as the goose on the bank is and over as he painted it (src/life/gongbi.js, gooseGeos's `upend`), and the one soaks
// into the other as it tips. Nothing casts a shadow, because
// nothing in the picture does. Nothing is solid and nothing stays out after the look; the toy drives through. The
// geese are about 0.55 m to the crown; the reeds, on the bank, reach 0.85 m; the tree 0.65 m: all of it under the rail
// of a picture hung at 1.24 m, and none of it in front of a canvas from the look camera. The frame's own work
// (poses, rings, drops) allocates nothing; the only objects made while it plays are the few small ones a sound is
// asked for with, when a sound falls due.
// With "Reduce motion and flashing" on (read as the show runs): the goose goes over and comes up more slowly and
// without the rock, its feet and its head on its back move at half the rate and half as far, the reeds barely move,
// and every sound is quieter and eased in. Nothing here flashes at any setting.
//
// Sound: the birds, the reeds and the water, and nothing else (no tune; care rules 5 and 10: nothing is added to say
// where the picture is from). A soft plop as the goose goes over, the paddling, the drops, one low two-note call.
//
// Piazzetta's duck (src/life/23333-pastoral-scene.js, Gallery 217) also has water on a floor and a bird in it. That
// one stands up and beats its wings, shakes, shuffles and wags; this one does none of those: it goes under, and what
// it does afterwards (the lifted bill, the neck laid back) is a goose's.
//
// The goose on the bank is also what gets out (src/escape/goose.js); while it is out the show plays with the
// swimmer alone.
//
// What it does not do: his inscription and his two seals are never rebuilt, moved, imitated, read out or lit (they
// are his words, and stay where he put them); no character or seal-like mark is drawn anywhere; nothing chases,
// startles or catches a goose, and the goose that goes under is feeding, not in trouble; and no person is added,
// because he painted none.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { noise, hump } from './stagecraft.js';
import { Ink, loft, ribbon, stroke, tube, inkPaint, CELL, GOOSE, NECK, twoWay, gooseGeos, gooseList, gooseParts, showGoose, poseGoose, newPose, neckMix, waddle } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SURF = 0.014;                             // the wash lies this far above the boards
const SWIM = 0.045 - GOOSE.bodyY;               // a swimming goose's body: its middle just above the water
const T_INK = [0.2, 1.75];                      // the ink draws the bank, the reeds, the flowers, the tree
const T_GEESE = [1.7, 2.7];                   // then the geese are drawn in, where they are, side on
const A_WALK = [[-0.84, 0.5], [-0.7, 0.53], [-0.56, 0.56], [-0.42, 0.6]], T_A = [2.8, 4.3], STRIDE = 0.25;      // the few steps along the bank [along, out]
const B_PATH = [[0.62, 0.8], [0.49, 0.84], [0.37, 0.85], [0.26, 0.82], [0.15, 0.8]], T_B = [2.9, 4.0];           // the swimmer's way to where it goes over (it ends heading along the wall towards the bank, so that upended it is side on, the wing tips at the left and the round of it at the right, as in the picture)
const C0 = 4.0, PERIOD = 10.4;                  // a round: the bill goes down at C0, and it comes again
const R_TIP = 0.9, R_OVER = 1.0, R_RIGHT = 3.5, R_UP = 0.95, R_SIP = 4.85, R_LAY = 5.7, R_GO = 7.4, R_HOME = 9.9;      // within a round, in seconds
const OVER_AT = 0.72;                           // (about here the swimmer is drawn as the goose that is over (its breast is under by then); its feet show past it)
const TIP = 1.05, OVER_LIFT = -0.075, TAIL_ROLL = 0.8, TAIL_SET = -0.3;            // upended: how far over (radians: not straight up, so it is a tear that runs down into the water at the breast), and how low
const TURN_R = 0.13;                            // the round it paddles afterwards
const PIC = [0, -0.15];                         // the foot of the wall under the picture, for a goose to look up from
const REEDS = [[-0.62, 0.1, 0.62, 0.4, 0.3], [-0.5, 0.06, 0.5, 0.5, 0.38], [-0.74, 0.14, 0.56, -0.14, 0.34]];      // [along, out, height, lean, first drawn]
const CHRYS = [[-0.93, 0.14, 7, 0.34, 2.0, 0.46], [-0.17, 0.36, 3, 0.24, 1.1, 0.6]];      // [along, out, flowers, height, spread, first drawn]
const TREE = [0.78, 0.18], TREE_K = 1.25;
const NR = 12, RING_LIFE = 2.4, ND = 8;
const HONK = [[0, 370, 0.15], [0.19, 330, 0.24]];

const trip = (x, a = 0.12) => { x = clamp01(x); return x < a ? (x * x) / (2 * a) / (1 - a) : x > 1 - a ? 1 - ((1 - x) * (1 - x)) / (2 * a) / (1 - a) : (x - a / 2) / (1 - a); };
const curve = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => V(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const sine = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));      // (an ease with no sudden middle: a weight turning over)

// The bank: how high it stands at a place on the floor (metres): a gnarled mass that climbs to the left and the wall,
// with a spur out to where the goose stands. The geese's feet and the plants' roots ask it too.
const LUMPS = [[-1.04, 0.1, 0.2, 0.24, 0.3], [-0.8, 0.36, 0.2, 0.21, 0.2], [-0.54, 0.54, 0.2, 0.15, 0.17], [-0.37, 0.62, 0.1, 0.1, 0.08], [-0.66, 0.1, 0.16, 0.14, 0.1], [-1.16, 0.4, 0.1, 0.12, 0.09]];
function bankH(u, o) {
  let h = 0; for (let i = 0; i < LUMPS.length; i++) { const L = LUMPS[i], a = (u - L[0]) / L[2], b = (o - L[1]) / L[3]; h += L[4] * Math.exp(-(a * a + b * b)); }
  const k = clamp01(h / 0.06);
  h += (0.016 * Math.sin(u * 21 + 1 + 2 * Math.sin(o * 13)) * Math.sin(o * 19 + 2) + 0.008 * Math.sin(u * 47 + o * 31) + 0.005 * Math.sin(u * 83 - o * 61)) * k;
  return Math.max(0, h - 0.014);
}

function bankGeo(c, R) {
  const G = new Ink(), U0 = -1.42, O0 = -0.12, D = 0.03, NU = 46, NO = 37, e = 0.012;
  const dark = c('#3a2f24'), mid = c('#7a684d'), lite = c('#a39069'), cc = new THREE.Color(), bOf = o => 0.34 * clamp01(o / 0.8);
  const at = (i, j) => {
    const u = U0 + i * D, o = O0 + j * D, h = bankH(u, o), n = V(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize();
    // darker in its folds (where the ground round about stands higher), lighter on its humps, dark where it is steep
    const fold = clamp01(((bankH(u + 0.03, o) + bankH(u - 0.03, o) + bankH(u, o + 0.03) + bankH(u, o - 0.03)) / 4 - h) * 90), hump = clamp01((h - (bankH(u + 0.03, o) + bankH(u - 0.03, o) + bankH(u, o + 0.03) + bankH(u, o - 0.03)) / 4) * 90);
    cc.copy(mid).lerp(lite, 0.3 + 0.7 * hump).lerp(dark, Math.min(1, 0.85 * fold + 0.55 * sm((1 - n.y) * 2.2)));
    return { p: V(u, h, o), n, c: cc.clone(), b: bOf(o), h };
  };
  const g = []; for (let i = 0; i <= NU; i++) { g.push([]); for (let j = 0; j <= NO; j++) g[i].push(at(i, j)); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NO; j++) {
    const A = g[i][j], B = g[i + 1][j], C = g[i][j + 1], Dd = g[i + 1][j + 1]; if (A.h + B.h + C.h + Dd.h <= 0) continue;
    for (const t of [A, C, B, B, C, Dd]) G.vert(t.p, t.n, t.c, 0.0625, 0.75, 3, t.b);
  }
  // his texture strokes down its slopes and along its folds, and the moss dots on its edges
  const p = V(), n = V(), t = V();
  for (let i = 0, made = 0; i < 900 && made < 96; i++) {
    const u = -1.3 + 1.1 * R(), o = 0.0 + 0.8 * R(), h = bankH(u, o); if (h < 0.015) continue;
    n.set(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize(); if (n.y > 0.97 && R() < 0.75) continue;
    if (R() < 0.5) t.set(-n.z, 0, n.x); else t.set(n.x, 0, n.z);                    // along the fold, or down the slope
    if (t.lengthSq() < 1e-5) t.set(1, 0, 0); t.normalize().multiplyScalar(R() < 0.5 ? 1 : -1); const len = 0.03 + 0.05 * R();
    const a = V(u, h + 0.003, o), b = V(u + t.x * len, bankH(u + t.x * len, o + t.z * len) + 0.003, o + t.z * len);
    stroke(G, a, b, 0.006 + 0.007 * R(), n.clone(), cc.copy(dark).lerp(mid, 0.35 * R()).clone(), { birth: [bOf(o) + 0.03, bOf(o) + 0.07] }); made++;
  }
  for (let i = 0, made = 0; i < 900 && made < 44; i++) {
    const u = -1.34 + 1.2 * R(), o = 0.0 + 0.84 * R(), h = bankH(u, o); if (h < 0.004 || (h > 0.06 && R() < 0.8)) continue;
    n.set(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize();
    const r = 0.006 + 0.008 * R(); p.set(u, h + 0.0035, o); t.set(1, 0, 0).addScaledVector(n, -n.x).normalize();
    ribbon(G, [p.clone().addScaledVector(t, -r), p.clone().addScaledVector(t, r)], r, n.clone(), CELL.blot, dark, { v: [0.25, 0.75], birth: [bOf(o) + 0.05, bOf(o) + 0.05] }); made++;
  }
  return G.geo();
}

// A reed: a long stem that leans and bows over at the top, and a long leaf from every joint, hanging by its own weight.
function reedGeo(c, R, H, lean, b0) {
  const G = new Ink(), stem = c('#473b2b'), N = 10, pts = [], rad = [];
  for (let i = 0; i <= N; i++) { const s = i / N, bow = Math.max(0, s - 0.7) / 0.3; pts.push(V(lean * H * Math.pow(s, 1.7) + Math.sign(lean) * 0.12 * H * bow * bow, H * (s - 0.14 * s * s) - 0.1 * H * bow * bow, 0.05 * s)); rad.push(0.0048 * (1 - 0.62 * s) + 0.0012); }
  tube(G, pts, rad, 5, stem, { birth: [b0, b0 + 0.36] });
  [0.28, 0.42, 0.56, 0.69, 0.81, 0.91, 1].forEach((s, j) => {
    const i = Math.min(N - 1, Math.floor(s * N)), base = V().lerpVectors(pts[i], pts[i + 1], s * N - i), side = (j % 2 ? 1 : -1) * Math.sign(lean) * (s > 0.95 ? -1 : 1);
    const len = H * (0.32 + 0.16 * R()) * (s > 0.85 ? 1.15 : 1), dir = V(side * (0.7 + 0.25 * R()), 0.6 + 0.3 * R(), (R() - 0.4) * 0.5).normalize(), hw = 0.022 + 0.007 * R(), sp = [];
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

// The small bare tree at the right: a thin, pale, crooked trunk leaning out over the water, a few boughs, a few narrow
// leaves still hanging. His is the lightest line in the picture.
function treeGeo(c, R, b0) {
  const G = new Ink(), bark = c('#6f5f48'), twigC = c('#665741');
  const pt = (pts, s) => { const x = clamp01(s) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)); return V().lerpVectors(pts[i], pts[i + 1], x - i); };
  const bough = (raw, r0, r1, ba, bb, leaves, col = twigC) => {
    const pts = raw.map(([x, y, z], i) => V((x + (i ? (R() - 0.5) * 0.014 : 0)) * TREE_K, (y + (i ? (R() - 0.5) * 0.012 : 0)) * TREE_K, z * TREE_K)), rad = pts.map((_, i) => (r0 + (r1 - r0) * Math.pow(i / (pts.length - 1), 0.8)) * TREE_K * 0.42);
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), fine = cv.getPoints((pts.length - 1) * 3), fr = fine.map((_, i) => { const x = i / (fine.length - 1) * (rad.length - 1), j = Math.min(rad.length - 2, Math.floor(x)); return rad[j] + (rad[j + 1] - rad[j]) * (x - j); });
    tube(G, fine, fr, 5, col, { birth: [ba, bb] });
    for (let i = 0; i < leaves; i++) {
      const s = 0.3 + 0.7 * (i + R()) / leaves, p = pt(pts, s), d = V((R() - 0.5) * 1.7, -1, (R() - 0.25) * 0.7).normalize(), len = 0.06 + 0.04 * R(), tone = 1.0 + 0.3 * R(), bl = ba + (bb - ba) * s + 0.02;
      const mid = p.clone().addScaledVector(d, len * 0.5); mid.x += (R() - 0.5) * 0.012;
      ribbon(G, [p, mid, p.clone().addScaledVector(d, len)], 0.012, V((R() - 0.5) * 0.7, 0.1, 1).normalize(), CELL.leaf, new THREE.Color(tone, tone, tone), { birth: [bl, bl + 0.05] });
    }
    return pts;
  };
  const trunk = bough([[0, 0, 0], [-0.02, 0.1, 0.01], [-0.07, 0.21, 0.02], [-0.14, 0.32, 0.03], [-0.24, 0.41, 0.045], [-0.36, 0.475, 0.06], [-0.48, 0.5, 0.075], [-0.58, 0.475, 0.09]], 0.0115, 0.0035, b0, b0 + 0.36, 9, bark);
  const fork = (i, raw) => raw.map(([x, y, z]) => [trunk[i].x / TREE_K + x, trunk[i].y / TREE_K + y, trunk[i].z / TREE_K + z]);
  bough(fork(2, [[0, 0, 0], [0.08, 0.075, 0.01], [0.18, 0.13, 0.015], [0.27, 0.14, 0.02], [0.34, 0.1, 0.025]]), 0.0066, 0.003, b0 + 0.12, b0 + 0.34, 8);
  bough(fork(3, [[0, 0, 0], [-0.06, -0.01, 0.03], [-0.15, -0.02, 0.05], [-0.23, -0.07, 0.07]]), 0.0052, 0.003, b0 + 0.18, b0 + 0.36, 6);
  bough(fork(4, [[0, 0, 0], [0.03, 0.07, 0.01], [0.09, 0.11, 0.01], [0.16, 0.1, 0.015]]), 0.0046, 0.003, b0 + 0.22, b0 + 0.38, 5);
  bough(fork(5, [[0, 0, 0], [-0.03, 0.05, 0.0], [-0.08, 0.07, 0.01]]), 0.004, 0.003, b0 + 0.28, b0 + 0.4, 3);
  bough([[0.005, 0.025, 0.01], [0.09, 0.07, 0.03], [0.19, 0.085, 0.05], [0.28, 0.05, 0.06]], 0.0058, 0.003, b0 + 0.04, b0 + 0.24, 5);
  // its roots, a few crooked lines on the ground
  for (const [x, z] of [[-0.09, 0.05], [0.08, 0.06], [-0.03, 0.09], [0.05, -0.05]]) tube(G, [V(0, 0.01, 0), V(x * 0.6, 0.012, z * 0.6), V(x * 1.25, 0.004, z * 1.25)], [0.0045, 0.003, 0.0016], 4, bark, { birth: [b0, b0 + 0.06] });
  return G.geo();
}
// a drop: about a centimetre and a half, pale, a little brighter where it faces up to the lamps
function dropGeo(c) { const G = new Ink(), k = c('#e9e3d6', 0.04), hi = c('#fbf8f1', 0.02); loft(G, [{ z: -0.007, rx: 0.004, ry: 0.004 }, { z: -0.002, rx: 0.0075, ry: 0.0075 }, { z: 0.004, rx: 0.0068, ry: 0.0068 }, { z: 0.008, rx: 0.0035, ry: 0.0035 }], 8, (p, n, into) => into.copy(k).lerp(hi, Math.max(0, n.y))); return G.geo(); }

const POSE_KEYS = ['lift', 'fwd', 'pitch', 'roll', 'sway', 'neckYaw', 'head', 'headYaw', 'headRoll', 'tailUp', 'tailWag', 'tailRoll'];
function keepPose(dst, src) { for (let j = 0; j < POSE_KEYS.length; j++) dst[POSE_KEYS[j]] = src[POSE_KEYS[j]]; for (let i = 0; i < 5; i++) dst.neck[i] = src.neck[i]; dst.wing[0] = src.wing[0]; dst.wing[1] = src.wing[1]; return dst; }
function zeroPose(P) { for (let j = 0; j < POSE_KEYS.length; j++) P[POSE_KEYS[j]] = 0; P.wing[0] = P.wing[1] = 0; P.legs = 'stand'; return P; }
// What the goose on the bank does with its neck through a round: [from (s), which shape, where it looks]
const A_KEYS = [[-99, 'rest', 0.25], [0.2, 'watch', 'B'], [R_RIGHT + 0.2, 'tall', 'B'], [R_RIGHT + 1.1, 'call', 0.1], [R_RIGHT + 1.9, 'rest', 0], [R_RIGHT + 2.4, 'up', 'pic'], [R_RIGHT + 4.1, 'rest', 0], [R_RIGHT + 4.7, 'preen', 0.8], [R_RIGHT + 6.0, 'rest', 0.25]];
let TOLD = false;

lifeFor(212492, {
  title: /^Geese on a Riverbank/,
  word: 'upend',
  stage: { out: 1.2, half: 1.3, cam: { dist: 2.45, side: 0.12, height: 0.74, fov: 52, lookU: -0.08, lookOut: 0.5, lookH: 0.72, floorOut: 0.8 } },
  wake: 2.2, ret: 2.6,

  build(L) {
    const P = L.pal, c = (h, k = 0.12) => P.near(h, k), R = () => L.rand();
    this.v = V(); this.w = V();
    const geese = gooseGeos(c), list = gooseList(geese), over = gooseGeos(c, { upend: true });
    // the swimmer is drawn two ways, upright as the goose on the bank is and over as he painted it, and the one soaks
    // into the other as it tips (twoWay, uOver); its neck, head and legs are the other goose's
    const own = [twoWay(over.body, 2), twoWay(over.wingL, 2), twoWay(over.wingR, 2), twoWay(over.tail, 2), over.foot], up3 = [twoWay(geese.body, 3), twoWay(geese.wingL, 3), twoWay(geese.wingR, 3), twoWay(geese.tail, 3)];
    for (const g of [over.body, over.wingL, over.wingR, over.tail, ...over.neck, over.head, over.thigh, over.shank]) g.dispose();
    const all = [...list, ...own, ...up3, ...REEDS.map(r => reedGeo(c, R, r[2], r[3], r[4])), ...CHRYS.map(q => chrysGeo(c, R, q[2], q[3], q[4], q[5])), treeGeo(c, R, 0.36), bankGeo(c, R), dropGeo(c)];
    let verts = 0; for (const g of all) verts += g.attributes.position.count;
    const mat = this.mat = inkPaint({ glow: 0.4 });
    const rig = this.rig = L.rig(72, verts + 16, mat), ids = all.map(g => rig.geo(g)); for (const g of all) g.dispose();
    const add = id => rig.add(id);
    // the swimmer has its own body, wings, tail and feet (made for how it is seen upended), and the other's neck and head
    const nl = list.length, idsO = ids.slice(0, nl), idsU = ids.slice(0, nl), no = nl + own.length;
    for (let i = 0; i < 4; i++) { idsO[i] = ids[nl + i]; idsU[i] = ids[no + i]; } idsO[12] = ids[nl + 4];
    this.A = gooseParts(add, ids); this.Bu = gooseParts(add, idsU); this.Bo = gooseParts(add, idsO);
    let n = no + up3.length;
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
    this.reedAt = REEDS.map(r => { const p = L.floor(r[0], r[1], V()); p.y = L.y + bankH(r[0], r[1]) + 0.002; return p; });
    this.buildFloor(L, c);
    this.pathA = curve(A_WALK); this.lenA = this.pathA.getLength();
    this.pathB = curve(B_PATH); this.pathB.getTangentAt(1, this.v); const hl = Math.hypot(this.v.x, this.v.z);
    this.H = [this.v.x / hl, this.v.z / hl]; this.S = B_PATH[B_PATH.length - 1]; this.T = [TURN_R * this.H[1], -TURN_R * this.H[0]];      // the way it faces where it goes over; where; and from its round's middle to there
    this.PA = newPose(); this.PB = newPose(); this.keepB = newPose();
    this.sa = { vis: false, u: 0, o: 0, hu: 1, ho: 0 }; this.sb = { vis: false, u: 0, o: 0, hu: 1, ho: 0 }; this.tmp = { vis: false, u: 0, o: 0, hu: 1, ho: 0 };
    this.lap = L.voice().loop({ lp: 520, hp: 140 }); this.rustle = L.voice().loop({ lp: 3400, hp: 1500 });
    this.rt = 0; this.rrr = 0; this.rk = 0; this.rn = 0;
    this.hideAll();
  },

  // ---------------------------------------------------------------- the floor: a thin wash, the rings in ink
  buildFloor(L, c) {
    const u = this.u = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uSpread: { value: 0 },
      uRing: { value: this.ringU = Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, 0)) }, uSwim: { value: new THREE.Vector4(0, 0, 0, 0) }, uSwimB: { value: new THREE.Vector4(1, 0, 0.1, 0.15) },
      cSilk: { value: c('#5c4d37', 0.2) }, cTide: { value: c('#2c241a', 0.2) }, cInk: { value: c('#1c1611', 0.1) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', /* glsl */`#include <common>
uniform vec3 uO, cSilk, cTide, cInk; uniform vec4 uAx, uSwim, uSwimB; uniform float uSpread; uniform vec4 uRing[${NR}];
// (an unevenness with no grid in it: bent waves across each other)
float gw(vec2 p) { return 0.5 + 0.5 * sin(p.x + 1.7 * sin(p.y * 0.83 + 0.6)) * sin(p.y * 1.13 + 1.5 * sin(p.x * 0.71 + 2.1)); }
float blob(vec2 st, vec2 c, vec2 r) { return length((st - c) / r); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }`)
        .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; vec2 st = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
  float n1 = gw(st * 5.3 + 1.7), n2 = gw(st.yx * 14.0 + 5.1), n3 = gw(st * 37.0 + 2.3);
  // where there is wash: round the bank's foot, the swimmer's round of water, and a little at the tree's foot
  float edge = smin(smin(blob(st, vec2(-0.76, 0.34), vec2(0.64, 0.5)), blob(st, vec2(0.25, 0.7), vec2(0.56, 0.44)), 0.3), blob(st, vec2(0.8, 0.2), vec2(0.27, 0.2)), 0.25);
  edge += (n1 - 0.5) * 0.26 + (n2 - 0.5) * 0.1;
  // and how far it has seeped from under the picture
  float front = uSpread * 1.3 - (length(st / vec2(1.45, 1.2)) + (n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.06);
  float body = (1.0 - smoothstep(0.93, 1.0, edge)) * smoothstep(0.0, 0.07, front);
  // thin, the boards showing through; pooled where it lay wetter
  float pool = 0.55 * n1 + 0.45 * gw(st * 2.6 + 4.0);
  float a = body * (0.42 + 0.3 * pool + 0.1 * n2);
  // the tide line: thin, and broken
  float tide = max(smoothstep(0.9, 0.955, edge) * (1.0 - smoothstep(0.97, 1.0, edge)), (1.0 - smoothstep(0.01, 0.07, front)) * step(uSpread, 0.985) * step(0.0, front)) * smoothstep(0.3, 0.62, n2 + 0.35 * n3) * step(edge, 1.0);
  vec3 col = cSilk * (0.88 + 0.24 * n2) * (0.96 + 0.08 * n3);
  col = mix(col, cTide, 0.8 * tide); a = max(a, 0.5 * tide);
  float ink = 0.0;
  for (int i = 0; i < ${NR}; i++) {
    vec4 R = uRing[i]; if (R.w <= 0.0) continue;
    vec2 d = st - R.xy; float dl = length(d), r = 0.03 + 0.21 * R.z, lw = 0.004 + 0.003 * R.z;
    float arcs = smoothstep(-0.35, 0.3, sin(atan(d.y, d.x) * 2.0 + R.x * 31.0 + R.y * 17.0));      // short curved lines, not whole circles
    ink += R.w * arcs * ((1.0 - smoothstep(lw * 0.5, lw * 1.4, abs(dl - r))) + 0.55 * (1.0 - smoothstep(lw * 0.4, lw * 1.2, abs(dl - r * 0.58))));
  }
  if (uSwim.z > 0.0) {
    // the swimmer's waterline: the wash a little deeper round it, and a broken line where the water meets it
    vec2 d = st - uSwim.xy; vec2 q = vec2(dot(d, vec2(uSwimB.y, -uSwimB.x)), dot(d, uSwimB.xy)) / uSwimB.zw; float dq = length(q), halo = uSwim.z * (1.0 - smoothstep(1.0, 2.1, dq));
    col = mix(col, cTide, 0.4 * halo); a += 0.22 * halo * body;
    // and over its waterline the water is near opaque, so the goose goes into it, not onto a floor
    float skin = uSwim.z * (1.0 - smoothstep(0.92, 1.28, dq + 0.08 * (n2 - 0.5)));
    col = mix(col, cSilk * 0.82, 0.6 * skin); a = max(a, 0.9 * skin);
    ink += 0.7 * uSwim.z * (1.0 - smoothstep(0.02, 0.08, abs(dq - 1.14))) * smoothstep(-0.3, 0.3, sin(atan(q.y, q.x) * 2.0 + 0.7));
  }
  ink = clamp(ink, 0.0, 0.85) * step(edge, 1.02) * smoothstep(0.0, 0.07, front);
  col = mix(col, cInk, ink); a = max(a, ink * 0.9);
  if (a < 0.004) discard;
  diffuseColor = vec4(col, a);
}`);
    };
    m.customProgramCacheKey = () => 'life212492floor';
    this.pool = L.decal({ w: 2.6, d: 1.34, u: -0.25, out: 0.63, material: m }); this.pool.position.y = L.y + SURF; this.pool.renderOrder = 5;
  },

  hideAll() { const r = this.rig; showGoose(r, this.A, false); showGoose(r, this.Bu, false); showGoose(r, this.Bo, false); for (let i = 0; i < ND; i++) r.show(this.drops[i], false); if (this.pool) this.pool.visible = false; },

  // ---------------------------------------------------------------- the goose on the water
  // Where it is at show-time t: fills o = { u, o, hu, ho } (cheap: the rings ask it for times gone by).
  bWhere(t, o) {
    if (t < T_B[1]) { const s = trip(ramp(t, T_B[0], T_B[1]), 0.16); this.pathB.getPointAt(s, this.v); this.pathB.getTangentAt(s, this.w); const l = Math.hypot(this.w.x, this.w.z) || 1; o.u = this.v.x; o.o = this.v.z; o.hu = this.w.x / l; o.ho = this.w.z / l; return o; }
    let ph = 0; if (t >= C0) { const tau = (t - C0) % PERIOD; ph = TAU * trip(ramp(tau, R_GO, R_HOME), 0.15); }
    const cs = Math.cos(ph), sn = Math.sin(ph), S = this.S, T = this.T, H = this.H;
    o.u = S[0] - T[0] + T[0] * cs - T[1] * sn; o.o = S[1] - T[1] + T[0] * sn + T[1] * cs; o.hu = H[0] * cs - H[1] * sn; o.ho = H[0] * sn + H[1] * cs; return o;
  },
  // And how it holds itself.
  bShow(t, calm, P, st, toA) {
    this.bWhere(t, st); st.vis = true; zeroPose(P); P.legs = 'none'; P.lift = SWIM; neckMix(P, NECK.swim, NECK.swim, 0);
    const bob = calm ? 0 : 1, rate = calm ? 0.5 : 1;
    P.lift += 0.003 * Math.sin(t * 2.3) * bob; P.roll = 0.02 * Math.sin(t * 1.7) * bob; P.tailUp = 0.12;
    if (t < T_B[1]) { const go = Math.sin(Math.PI * ramp(t, T_B[0], T_B[1])); P.pitch = -0.03 * go; P.neck[0] += 0.08 * go; return; }
    if (t < C0) { P.neckYaw = toA * sm((t - T_B[1]) / 0.4); return; }
    const tau = (t - C0) % PERIOD, tOver = R_TIP + (calm ? 1.4 : R_OVER), u0 = R_RIGHT + 0.3, tUp = u0 + (calm ? 1.3 : R_UP);
    // going over, about a second of it: the bill down; the head and breast go under first, the tail still on the water;
    // then the weight of the body follows and the tail comes up last. Coming up: the neck first, and the body levels
    // after it, as slowly
    const down = sm(ramp(tau, 0.1, 0.72)), over = sine(ramp(tau, R_TIP, tOver)), up = sine(ramp(tau, u0, tUp)), tip = over * (1 - up);
    const hold = tau > tOver && tau < R_RIGHT ? 1 : 0, kt = (tau - tOver) * rate;
    // (how far the tail is still held down on the water: it lets go once the breast is under, and comes up last)
    const tailDown = 1 - sm(ramp(tau, R_TIP + 0.3, tOver + 0.05));
    P.pitch = 0.22 * down * (1 - over) * (1 - up) + TIP * tip + (calm ? 0 : 0.07 * hump(tau, tOver - 0.15, tOver + 0.55) - 0.1 * hump(tau, tUp - 0.1, tUp + 0.6) + 0.04 * hump(tau, tUp + 0.6, tUp + 1.2)) + 0.04 * hold * Math.sin(kt * TAU * 1.1);
    P.fwd = 0.075 * tip;                                              // (it goes over about its breast, not its middle)
    P.lift = SWIM + OVER_LIFT * tip - 0.17 * Math.sin(Math.max(0, P.pitch)) * tailDown + 0.003 * Math.sin(t * 2.3) * bob * (1 - tip) + 0.006 * hold * Math.sin(kt * TAU * 1.1 + 1) + (calm ? 0 : 0.012 * hump(tau, tUp - 0.1, tUp + 0.45));
    P.roll = P.roll * (1 - tip) + 0.045 * tip * Math.sin(kt * TAU * 0.55);
    P.tailUp = 0.12 + 0.12 * sm(ramp(tau, R_TIP + 0.4, tOver + 0.12)) * (1 - sm(ramp(tau, R_RIGHT + 0.3, tUp)));
    P.tailWag = 0.1 * hold * Math.sin(kt * TAU * 1.3) + TAIL_SET * tip;       // (and set over to one side, as his is, not stood up like a comb)
    P.tailRoll = TAIL_ROLL * tip;                                    // (over, the fan is turned to the room, barred, as he painted it)
    // the neck
    if (tau < R_TIP - 0.1) { neckMix(P, NECK.swim, NECK.dip, down); P.neckYaw = toA * (1 - sm(ramp(tau, 0, 0.3))); }
    else if (tau < R_RIGHT) neckMix(P, NECK.dip, NECK.under, sm(ramp(tau, R_TIP - 0.1, R_TIP + 0.4)));
    else {
      // (the neck comes up only once the body has levelled so far that the breast is at the surface: before that its
      // head is under the breast, and it comes up out of the water just there, never beside it)
      const nk = sm(ramp(tau, u0 + 0.42 * (tUp - u0), u0 + 0.9 * (tUp - u0))); neckMix(P, NECK.under, NECK.tall, nk);
      P.neck[0] -= 0.55 * P.pitch * nk; P.neck[1] -= 0.35 * P.pitch * nk;                        // (out of the water while the body is still over)
      // the bill lifted, the water running down; then the long neck laid back, the head rubbed along its own back
      const sip = sm(ramp(tau, R_SIP, R_SIP + 0.4)) * (1 - sm(ramp(tau, R_LAY - 0.15, R_LAY + 0.3))), lay = sm(ramp(tau, R_LAY, R_LAY + 0.6)) * (1 - sm(ramp(tau, R_GO - 0.75, R_GO - 0.15)));
      if (sip > 0) for (let i = 0; i < 5; i++) P.neck[i] += (NECK.swallow[i] - P.neck[i]) * sip; P.head += (NECK.swallow[5] - P.head) * sip;
      if (lay > 0) {
        const rub = Math.sin((tau - R_LAY) * rate * TAU * 0.8) * lay;
        for (let i = 0; i < 5; i++) P.neck[i] += (NECK.back[i] - P.neck[i]) * lay; P.head += (NECK.back[5] - P.head) * lay;
        P.neckYaw = 0.55 * lay + 0.28 * rub; P.neck[3] += 0.1 * rub; P.headRoll = 0.3 * rub; P.roll += 0.03 * rub;
      }
      const easy = sm(ramp(tau, R_GO - 0.3, R_GO + 0.2)); if (easy > 0) { for (let i = 0; i < 5; i++) P.neck[i] += (NECK.swim[i] - P.neck[i]) * easy; P.head += (NECK.swim[5] - P.head) * easy; }
    }
    // upended: the small feet folded against the flanks at the waterline; now and then one opens and sweeps back, to keep it over
    if (P.pitch > OVER_AT) {
      P.legs = 'kick'; const amp = (calm ? 0.5 : 1) * sm((tip - 0.45) / 0.4);
      for (let k = 0; k < 2; k++) { const q = Math.max(0, Math.sin(kt * TAU * 0.42 + k * 2.2)); P.kick[k].toe = amp * q * q * q * q * q * q; }
    }
    // paddling its round: a little forward lean
    const going = Math.sin(Math.PI * ramp(tau, R_GO, R_HOME)); P.pitch -= 0.03 * going; P.neck[0] += 0.06 * going;
  },

  // ---------------------------------------------------------------- the goose on the bank
  yawOf(q, st, B) { return q === 'B' ? this.yawTo(st, B.u, B.o, 1.2) : q === 'pic' ? this.yawTo(st, PIC[0], PIC[1], 1.75) : q; },
  aShow(t, calm, P, st, B) {
    zeroPose(P); neckMix(P, NECK.rest, NECK.rest, 0);
    const x = ramp(t, T_A[0], T_A[1]), s = trip(x, 0.14), go = x > 0 && x < 1 ? clamp01(Math.min(x / 0.1, (1 - x) / 0.14)) : 0;
    this.pathA.getPointAt(s, this.v); this.pathA.getTangentAt(Math.min(1, s + 1e-4), this.w); const l = Math.hypot(this.w.x, this.w.z) || 1;
    st.u = this.v.x; st.o = this.v.z; st.hu = this.w.x / l; st.ho = this.w.z / l; st.vis = true;
    const ph = waddle(P, s * this.lenA / STRIDE, { stride: STRIDE, go, calm });
    P.pitch = -0.2 + 0.07 * go; P.tailUp = 0.1; P.neckYaw = 0.25 * (1 - sm(x / 0.1));
    if (go > 0) { neckMix(P, NECK.rest, NECK.walk, go); P.neck[0] += 0.07 * go * Math.sin(ph * TAU * 2); P.tailWag = 0.1 * go * Math.sin(ph * TAU); }
    if (x < 1) return;
    // there: what it does through each round
    const since = t - T_A[1], rate = calm ? 0.5 : 1;
    P.roll = (calm ? 0 : 0.012) * Math.sin(t * 0.7); P.lift += 0.0015 * Math.sin(t * 1.6);
    const tau = t >= C0 ? (t - C0) % PERIOD : -1;
    let i = 0; while (i < A_KEYS.length - 1 && A_KEYS[i + 1][0] <= tau) i++;
    const cur = A_KEYS[i], prev = A_KEYS[i > 0 ? i - 1 : A_KEYS.length - 1], k = i === 0 ? sm(since / 0.5) : ease.inOut(ramp(tau, cur[0], cur[0] + 0.55));
    neckMix(P, NECK[prev[1]], NECK[cur[1]], k); P.neckYaw = lerp(this.yawOf(prev[2], st, B), this.yawOf(cur[2], st, B), k);
    if (tau >= 0) {
      P.headRoll = 0.3 * hump(tau, R_TIP + 1.2, R_TIP + 2.4);                                    // it tips its head at the one in the water
      P.pitch -= 0.05 * hump(tau, R_RIGHT + 1.1, R_RIGHT + 1.8);                                 // (the call)
      if (cur[1] === 'preen') P.head += 0.12 * Math.sin(tau * rate * TAU * 2.2) * k;             // (the bill working at its breast)
    }
  },
  // The turn of a goose's neck to look at a place (in the stage's terms), no further round than `most`.
  yawTo(st, u, o, most) { const du = u - st.u, d0 = o - st.o, a = Math.atan2(du * st.ho - d0 * st.hu, du * st.hu + d0 * st.ho); return Math.max(-most, Math.min(most, a)); },

  // A goose stood in the room: its place and heading from the stage's terms; a standing goose's feet on the bank.
  place(L, P, st, y, onBank) {
    L.floor(st.u, st.o, this.v); P.x = this.v.x; P.z = this.v.z; P.y = y; P.yaw = L.yawOf(st.hu, st.ho); P.s = 1;
    if (!onBank) return;
    let sum = 0;
    for (let k = 0; k < 2; k++) { const ft = P.feet[k], h = bankH(st.u + ft.x * st.ho + ft.z * st.hu, st.o - ft.x * st.hu + ft.z * st.ho); ft.y += h + 0.007; sum += h; }
    P.lift += sum / 2;
  },

  // ---------------------------------------------------------------- rings, drops, sounds: all from the clock
  // One ring, if it is on the water at the time being drawn (this.rt; this.rrr and this.rk: into the Return).
  ring(te, u, o, amp) {
    const age = this.rt - te; if (age < 0 || age >= RING_LIFE || this.rn >= NR) return;
    const g = age + this.rrr; this.ringU[this.rn++].set(u, o, g, amp * Math.pow(1 - Math.min(1, g / RING_LIFE), 1.3) * sm(age / 0.12) * (1 - this.rk));
  },
  ringsAt(t) {
    const b = this.tmp, S = this.S, H = this.H;
    for (let te = T_B[0] + 0.3; te < T_B[1] - 0.1; te += 0.45) if (t - te >= 0 && t - te < RING_LIFE) { this.bWhere(te, b); this.ring(te, b.u - b.hu * 0.07, b.o - b.ho * 0.07, 0.36); }
    if (t < C0) return;
    const k1 = Math.floor((t - C0) / PERIOD);
    for (let k = Math.max(0, k1 - 1); k <= k1; k++) {
      const c = C0 + k * PERIOD;
      this.ring(c + 0.55, S[0] + H[0] * 0.19, S[1] + H[1] * 0.19, 0.5);
      this.ring(c + R_TIP + 0.5, S[0] + H[0] * 0.12, S[1] + H[1] * 0.12, 1.0);
      for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1; this.ring(c + R_TIP + R_OVER + 0.25 + i * 0.44, S[0] + H[0] * 0.02 + H[1] * 0.1 * sd, S[1] + H[1] * 0.02 - H[0] * 0.1 * sd, 0.4); }
      this.ring(c + R_RIGHT + 0.35, S[0] + H[0] * 0.1, S[1] + H[1] * 0.1, 0.9);
      for (let i = 0; i < 4; i++) this.ring(c + R_SIP + 0.5 + i * 0.24, S[0] + H[0] * 0.16, S[1] + H[1] * 0.16, 0.3);
      for (let te = c + R_GO + 0.5; te < c + R_HOME - 0.3; te += 0.5) if (t - te >= 0 && t - te < RING_LIFE) { this.bWhere(te, b); this.ring(te, b.u - b.hu * 0.07, b.o - b.ho * 0.07, 0.34); }
    }
  },
  // The drops: a few thrown up as its breast goes under; then, one by one, off its lifted bill.
  dropsAt(L, t) {
    const rig = this.rig, H = this.H, S = this.S;
    if (t < C0) { for (let i = 0; i < ND; i++) rig.show(this.drops[i], false); return; }
    const tau = (t - C0) % PERIOD, o = L.floor(S[0], S[1], this.v), y0 = L.y + SURF, splash = tau < R_RIGHT;
    for (let i = 0; i < ND; i++) {
      const K = this.dropK[i], t0 = splash ? R_TIP + 0.5 + i * 0.04 : R_SIP + 0.2 + i * 0.24, age = tau - t0; if (i > 3 || age < 0) { rig.show(this.drops[i], false); continue; }
      const f = splash ? 0.12 : 0.16, vu = splash ? (K[0] - 0.5) * 0.5 : 0, vo = splash ? (K[1] - 0.5) * 0.5 : 0, vy = splash ? 1.0 + 0.5 * K[2] : 0;
      const y = (splash ? 0.03 : 0.36) + vy * age - 4.9 * age * age; if (y < 0) { rig.show(this.drops[i], false); continue; }
      const du = H[0] * f + vu * age, dout = H[1] * f + vo * age;
      rig.put(this.drops[i], o.x + L.tx * du + L.nx * dout, y0 + y, o.z + L.tz * du + L.nz * dout, 0, 0, 0, 1); rig.show(this.drops[i], true);
    }
  },
  plop(L, k) { const v = L.voice(), soft = L.calm ? 0.06 : 0.02; noise(v, 0, { d: 0.3, vol: 0.018 * k, lp: 1000, hp: 170, attack: soft }); v.note(240, 0.18, { vol: 0.013 * k, type: 'sine', to: 110, attack: soft + 0.004 }); },
  honk(L, k) {
    const v = L.voice(), at = L.calm ? 0.05 : 0.016;
    for (let i = 0; i < HONK.length; i++) { const h = HONK[i]; v.note(h[1], h[2], { at: h[0], vol: 0.0075 * k, type: 'square', to: h[1] * 0.82, attack: at }); v.note(h[1] * 2.02, h[2] * 0.8, { at: h[0], vol: 0.006 * k, type: 'triangle', to: h[1] * 1.7, attack: at }); }
  },

  start(L) { this.hideAll(); this.lastT = -1; this.lastShow = 0; this.retFrom = null; this.aOut = false; },
  back(L) {
    // where things stand as the look ends: the swimmer rights itself if it was under, and then all of it thins away
    keepPose(this.keepB, this.PB);
    this.retFrom = { spread: this.u.uSpread.value, draw: this.mat.userData.u.uDraw.value, show: this.mat.userData.u.uShow.value };
  },
  end(L) { this.hideAll(); this.u.uSpread.value = 0; this.lap.set(0); this.rustle.set(0); },
  reset(L) { this.end(L); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', calm = L.calm;
    const t = showing ? L.t : this.lastShow || 0; if (showing) this.lastShow = L.t;
    const rk = ret ? L.ret : 0, rr = ret ? L.r : 0, clock = t + rr, from = this.retFrom, rig = this.rig, u = this.u, mu = this.mat.userData.u;
    const aOut = this.aOut; this.aOut = false;                       // (the goose on the bank is out in the building: src/escape/goose.js)

    // ---- the wash; the ink that draws itself into it; and then the geese, drawn in where they are
    const spread = showing ? ease.out(ramp(t, 0, 1.7)) : ret && from ? from.spread * (1 - ease.inOut(ramp(rk, 0.68, 1))) : 0;
    const draw = showing ? ramp(t, T_INK[0], T_INK[1]) * 1.02 : ret && from ? from.draw * (1 - ease.inOut(ramp(rk, 0.4, 0.92))) : 0;
    const show = showing ? ramp(t, T_GEESE[0], T_GEESE[1]) : ret && from ? from.show * (1 - ramp(rk, 0.2, 0.52)) : 0;
    u.uSpread.value = spread; this.pool.visible = spread > 0.002; mu.uDraw.value = draw; mu.uShow.value = show;
    for (let i = 0; i < REEDS.length; i++) { const p = this.reedAt[i]; rig.put(this.reeds[i], p.x, p.y, p.z, L.yawOut, 0, (calm ? 0.006 : 0.022) * Math.sin(clock * 0.9 + i * 1.9) + (calm ? 0 : 0.008 * Math.sin(clock * 2.3 + i))); }

    // ---- the two geese
    const A = this.PA, B = this.PB, sa = this.sa, sb = this.sb;
    this.bWhere(t, sb); this.aShow(t, calm, A, sa, sb); this.bShow(t, calm, B, sb, this.yawTo(sb, sa.u, sa.o, 1.0));
    if (ret) {
      // (the look has ended: as it was, but a goose that was under comes up, neck first, before it thins away)
      const k = sine(rr / 0.85), kb = this.keepB;
      B.pitch = kb.pitch * (1 - k); B.fwd = kb.fwd * (1 - k); B.lift = kb.lift + (SWIM - kb.lift) * k; B.tailUp = kb.tailUp + (0.12 - kb.tailUp) * k; B.tailWag = 0; B.tailRoll = kb.tailRoll * (1 - k); B.roll = kb.roll * (1 - k); B.headRoll = kb.headRoll * (1 - k); B.neckYaw = kb.neckYaw * (1 - k);
      for (let i = 0; i < 5; i++) B.neck[i] = kb.neck[i] + (NECK.swim[i] - kb.neck[i]) * k; B.head = kb.head + (NECK.swim[5] - kb.head) * k;
      B.neck[0] -= 0.55 * B.pitch * k; B.neck[1] -= 0.35 * B.pitch * k;
      if (B.pitch > 0.75) { B.legs = 'kick'; for (let q = 0; q < 2; q++) { const kk = B.kick[q]; kk.toe = 0; } } else B.legs = 'none';
    }
    const on = (showing || ret) && show > 0.001, aOn = on && !aOut;
    // (the swimmer upright, and over: the one soaks into the other while it tips, between the breast going under and
    // the tail coming up, and back again as it levels)
    const ov = on ? sm((B.pitch - OVER_AT + 0.27) / 0.5) : 0, bu = on && ov < 0.999, bo = on && ov > 0.001; mu.uOver.value = ov;
    showGoose(rig, this.A, aOn); showGoose(rig, this.Bu, bu, false); showGoose(rig, this.Bo, bo, bo && B.legs === 'kick');
    if (bo) { for (let i = 0; i < 5; i++) rig.show(this.Bo.neck[i], false); rig.show(this.Bo.head, false); if (!bu) { for (let i = 0; i < 5; i++) rig.show(this.Bu.neck[i], true); rig.show(this.Bu.head, true); } }
    if (aOn) { this.place(L, A, sa, L.y, true); poseGoose(rig, this.A, A); }
    if (on) { this.place(L, B, sb, L.y + SURF, false); poseGoose(rig, this.Bu, B); if (bo) poseGoose(rig, this.Bo, B); }

    // ---- the water it stirs
    this.rt = t; this.rrr = rr; this.rk = rk; this.rn = 0;
    if (on) this.ringsAt(t);
    for (let i = this.rn; i < NR; i++) this.ringU[i].w = 0;
    const up = on ? clamp01(B.pitch / TIP) : 0;
    const sf = B.fwd * (1 - 0.35 * up) - 0.03 * up;      // (where the water meets it: upended, the round of the waterline lies a little behind its middle)
    u.uSwim.value.set(sb.u + sb.hu * sf, sb.o + sb.ho * sf, on ? spread * sm(show * 1.6) : 0, 0); u.uSwimB.value.set(sb.hu, sb.ho, lerp(0.098, 0.106, up), lerp(0.19, 0.135, up));
    if (showing) this.dropsAt(L, t); else for (let i = 0; i < ND; i++) rig.show(this.drops[i], false);

    // ---- sounds, as they happen: the water, the reeds, the birds
    this.lap.set((calm ? 0.004 : 0.006) * spread); this.rustle.set((calm ? 0.0012 : 0.0022) * draw * (0.6 + 0.4 * Math.sin(clock * 0.9)));
    if (showing && !L.quiet && this.lastT >= 0 && t >= C0 - 0.1) {
      const was = this.lastT, soft = calm ? 0.55 : 1, v = L.voice(), k = Math.floor((Math.max(was, C0) - C0) / PERIOD);
      for (let j = 0; j < 2; j++) {
        const c = C0 + (k + j) * PERIOD;
        if (was < c + 0.55 && t >= c + 0.55) v.note(1250, 0.06, { vol: 0.005 * soft, type: 'sine', to: 760, attack: calm ? 0.02 : 0.004 });
        if (was < c + R_TIP + 0.5 && t >= c + R_TIP + 0.5) this.plop(L, soft);
        for (let i = 0; i < 4; i++) { const x = c + R_TIP + R_OVER + 0.25 + i * 0.44; if (was < x && t >= x) noise(v, 0, { d: 0.08, vol: 0.005 * soft, bp: 1500, q: 1.2, attack: calm ? 0.02 : 0.004 }); }
        if (was < c + R_RIGHT + 0.35 && t >= c + R_RIGHT + 0.35) noise(v, 0, { d: 0.34, vol: 0.012 * soft, lp: 1900, hp: 320, attack: calm ? 0.07 : 0.02 });
        for (let i = 0; i < 4; i++) { const x = c + R_SIP + 0.47 + i * 0.24; if (was < x && t >= x) v.note(1500 + 260 * ((i * 7) % 5), 0.05, { vol: 0.0035 * soft, type: 'sine', to: 900, attack: 0.004 }); }
        if (!aOut && was < c + R_RIGHT + 1.25 && t >= c + R_RIGHT + 1.25) this.honk(L, soft);
      }
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});
