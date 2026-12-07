// Xugu's ink, for the lives in this folder: what a freehand ink painting on paper is made of, and his red-crowned crane.
// Used by src/life/47089-plum-blossoms-crane.js (the crane, the plum, the petals) and by the crane that gets out of it
// (src/escape/crane.js).
//
// Everything is a card: a flat mark cut out of one small atlas of his brush (drawn once, a cell at a time, so that no
// frame waits on it), in one instanced mesh and one draw call. A card is laid one of three ways:
//   planar    flat in the room, as a feather is flat (a wing's feathers, a fallen petal);
//   axial     a stroke along a line that turns about that line to face the eye, as a brushed line always faces the
//             viewer (a neck, a leg, a branch, a twig);
//   facing    a dab that faces the eye (the crane's body, the head, a blossom, a bud).
// A card's root is at its foot (v = 0) and its tip at its head, so a stroke can be drawn in from its root, as the brush
// went, and taken back from its tip (uClock, per group of cards); the crane soaks in and out of the air as ink soaks into
// paper; and the escape kit's uGone takes it apart in specks.
//
//   atlasJob(low)        a generator that draws the atlas a cell at a time (yields between cells); atlasNow() finishes it
//   inkMaterial()        the material: m.userData.u = { uClock (vec4: groups 0..3), uGone, uTime, uSway (vec4), uGlow }
//   new Marks(n, mat)    the cards: m.mesh (an InstancedMesh), m.kind(i, cell, mode, group, birth, dur, sway, seed, rot,
//                        spin, color), m.planar / m.axial / m.facing / m.off (lay card i), m.flush(lo, hi)
//   new Crane(marks, at, S)   his crane, at card `at` onwards: c.n cards; c.pose(P) lays them from a pose (newPose())
import * as THREE from 'three';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ------------------------------------------------------------------ the atlas --
// One row of tall cells (strokes, feathers) and three rows of square ones (flowers, dabs, clusters). Root at the foot.
export const CELL = {
  solid: 0, streak: 1, blot: 2, wash: 3, ink: 4, bark: 5, twig: 6, covert: 7,
  blossom: 8, blossom2: 9, bud: 10, petal: 11, crown: 12, dot: 13, soft: 14, half: 15, beak: 16, toe: 17, moss: 18, spray: 19, spray2: 20, dab: 21, cluster: 22, clusterOpen: 23, bark2: 24, twig2: 25,
};
const NCELL = 26;
let ATLAS = null, JOB = null;
// rect of a cell in uv: [u0, v0, du, dv] (the texture is flipped, so the canvas's foot is v0)
export function cellRect(c) {
  const W = 1024, H = 640;
  let x, y, w, h;
  if (c < 8) { x = c * 128; y = 0; w = 128; h = 256; } else { const k = c - 8; x = (k % 8) * 128; y = 256 + Math.floor(k / 8) * 128; w = 128; h = 128; }
  const pad = 2;
  return [(x + pad) / W, 1 - (y + h - pad) / H, (w - 2 * pad) / W, (h - 2 * pad) / H];
}

// His colours, from the picture: the ink, its greys, the white he laid over the paper, the vermilion of the crown, the
// rouge of the plum.
export const INK = {
  ink: '#211e1b', ink2: '#38332e', grey: '#77706a', grey2: '#9c958c', pale: '#c9c3b8', white: '#f1ede4', white2: '#e4dfd4',
  crown: '#c23a30', rouge: '#d27a86', rouge2: '#b9505f', petal: '#f2e9de', paper: '#e9dccb', olive: '#8f8a6c', bark: '#615a53', bark2: '#80786f', bark3: '#35302b',
};

export function* atlasJob(low = false) {
  if (ATLAS) return ATLAS;
  const S = low ? 0.5 : 1, W = 1024 * S, H = 640 * S;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.scale(S, S);
  let s = 47089; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const at = c => { if (c < 8) return [c * 128, 0, 128, 256]; const k = c - 8; return [(k % 8) * 128, 256 + Math.floor(k / 8) * 128, 128, 128]; };
  const cell = (c, draw) => { const [x, y, w, h] = at(c); g.save(); g.translate(x, y); g.beginPath(); g.rect(2, 2, w - 4, h - 4); g.clip(); draw(w, h); g.restore(); };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  // A dry brush: n bristles from the root (y0) to the tip (y1), across a width that the profile wd(t) gives (0..1 of
  // half), each bristle a line that wanders a little, laid in tone `col`, broken where the brush ran dry (dry(t): the
  // chance of a gap, rising towards the tip).
  const bristles = (cx, y0, y1, half, wd, n, col, { dry = t => 0.05 + 0.4 * t * t, lw = [1.2, 2.6], bend = 0, alpha = [0.75, 1] } = {}) => {
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n * 2 - 1, w = lw[0] + R() * (lw[1] - lw[0]), a = alpha[0] + R() * (alpha[1] - alpha[0]);
      const tone = Array.isArray(col) ? col[Math.floor(R() * col.length)] : col, edge = Math.abs(f);
      g.strokeStyle = rgba(tone, a); g.lineWidth = w; g.lineCap = 'round';
      let on = false, ph = R() * TAU;
      const steps = 34;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, y = y0 + (y1 - y0) * t, x = cx + f * half * wd(t) + Math.sin(t * 3 + ph) * 1.2 + bend * t * t * half;
        const gap = R() < dry(t) * (0.6 + edge * 0.8) || (edge > 0.82 && R() < 0.35);
        if (gap) { if (on) { g.stroke(); on = false; } continue; }
        if (!on) { g.beginPath(); g.moveTo(x, y); on = true; } else g.lineTo(x, y);
      }
      if (on) g.stroke();
    }
  };
  // A ragged blob, centre (x, y), radii rx, ry, edge wobble e
  const blob = (x, y, rx, ry, e = 0.12, n = 40, ph = R() * TAU) => {
    g.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = 1 + e * (Math.sin(a * 3 + ph) * 0.6 + Math.sin(a * 7 + ph * 2) * 0.3 + (R() - 0.5) * 0.5); g.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); }
    g.closePath();
  };
  const leaf = t => Math.pow(Math.sin(Math.PI * clamp(t * 0.92 + 0.06, 0, 1)), 0.6);

  cell(CELL.solid, (w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); });
  yield;
  // a flight feather of the open wing: his long pale stroke, laid fast with a dry brush so the paper shows through it in
  // streaks (flying white); a whiter body under the bristles towards the root, so the wing reads white
  cell(CELL.streak, (w, h) => {
    const prof = t => (t < 0.1 ? 0.55 + 4.5 * t : 1) * Math.pow(1 - t, 0.35);
    g.fillStyle = rgba(INK.white2, 0.96); g.beginPath();
    for (let k = 0; k <= 30; k++) { const t = k / 30; g.lineTo(64 - 40 * prof(t) * 0.8, 250 - 238 * t); } for (let k = 30; k >= 0; k--) { const t = k / 30; g.lineTo(64 + 40 * prof(t) * 0.8, 250 - 238 * t); } g.closePath(); g.fill();
    bristles(64, 250, 10, 44, prof, 18, [INK.grey, INK.grey2, INK.pale, INK.grey2], { dry: t => 0.1 + 0.55 * t, lw: [1.6, 3.6], bend: 0.12, alpha: [0.7, 1] });
    bristles(60, 248, 40, 14, prof, 4, [INK.grey, INK.ink2], { dry: t => 0.35 + 0.4 * t, lw: [1.2, 2], alpha: [0.6, 0.9] });
  });
  yield;
  // a black feather: one wet blot of ink, pooled darker at its edge, a lighter bloom in it where the water ran, and a
  // dry ragged tip split into fingers
  cell(CELL.blot, (w, h) => {
    blob(64, 120, 50, 100, 0.08); g.fillStyle = INK.ink; g.fill();
    for (let i = 0; i < 5; i++) { blob(56 + R() * 16, 80 + R() * 90, 14 + R() * 14, 22 + R() * 26, 0.2); g.fillStyle = rgba(INK.ink2, 0.5); g.fill(); }
    blob(64, 120, 50, 100, 0.08); g.strokeStyle = rgba('#0f0d0b', 0.85); g.lineWidth = 5; g.stroke();
    for (let i = 0; i < 6; i++) { const x = 30 + i * 13 + R() * 6; g.strokeStyle = rgba(INK.ink, 0.9); g.lineWidth = 5 + R() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + (R() - 0.5) * 8, 12 + R() * 14); g.stroke(); }
    bristles(64, 250, 200, 30, t => 1 - t * 0.3, 10, INK.ink, { dry: t => 0.25 + 0.3 * t, lw: [2, 4] });
  });
  yield;
  // a body dab: his white, laid thick over the paper, a soft ragged edge and a hair of grey where the brush dragged
  cell(CELL.wash, (w, h) => {
    blob(64, 128, 52, 110, 0.1); g.fillStyle = INK.white; g.fill();
    for (let i = 0; i < 4; i++) { blob(50 + R() * 28, 60 + R() * 140, 18 + R() * 16, 30 + R() * 30, 0.25); g.fillStyle = rgba('#fbf8f2', 0.6); g.fill(); }
    bristles(64, 236, 30, 46, t => 0.9 - 0.2 * t, 6, [INK.pale, INK.grey2], { dry: () => 0.55, lw: [1, 1.8], alpha: [0.25, 0.45] });
  });
  yield;
  // an ink stroke (the neck, the legs): wet and dark, a little lighter where the brush ran thin, edges a hair ragged
  cell(CELL.ink, (w, h) => {
    g.fillStyle = INK.ink; g.beginPath();
    for (let k = 0; k <= 40; k++) { const t = k / 40; g.lineTo(64 - 52 * (0.86 + 0.14 * Math.sin(t * 9 + 1)) * (t < 0.06 ? 0.6 + t * 6 : t > 0.94 ? 0.6 + (1 - t) * 6 : 1) + (R() - 0.5) * 3, 250 - 244 * t); }
    for (let k = 40; k >= 0; k--) { const t = k / 40; g.lineTo(64 + 52 * (0.86 + 0.14 * Math.sin(t * 7 + 2)) * (t < 0.06 ? 0.6 + t * 6 : t > 0.94 ? 0.6 + (1 - t) * 6 : 1) + (R() - 0.5) * 3, 250 - 244 * t); }
    g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { blob(50 + R() * 28, 30 + R() * 200, 10 + R() * 14, 24 + R() * 30, 0.3); g.fillStyle = rgba(INK.ink2, 0.45); g.fill(); }
    bristles(64, 240, 20, 48, () => 1, 7, '#4a443e', { dry: () => 0.6, lw: [1, 2], alpha: [0.3, 0.5] });
  });
  yield;
  // a plum branch: mostly one wet wash of grey ink, pale to mid, laid along the wood with soft edges and pooled a little
  // darker along one side, a few paler blooms in it where the water ran; the brush runs dry only at its two ends,
  // where the bristles split into streaks
  // One of his strokes of the wood: pressed down blunt at its head, swelling, then lifted to a taper; a flat wash of
  // grey with two to four darker pools where the ink gathered, off the middle; its edges a little ragged; the brush
  // dry only where it lifted off at the tail, and a few hairs at the head. (Each card is one stroke: the next one along
  // the wood starts a little apart, as his do.)
  const washStroke = (x0, x1, light, dark, dryN, seed = 1) => {
    const top = 22, bot = 236, hw = (x1 - x0) / 2, sw = 0.25 + 0.2 * R(), ph = R() * TAU;
    // the width along it: blunt and pressed at the head (t = 0), the swell, the lift to a taper (0.6)
    const prof = t => (t < 0.06 ? 0.85 + 2.5 * t : t < sw ? 1.0 + 0.15 * Math.sin(Math.PI * t / sw / 2) : 1.15 - 0.55 * Math.pow((t - sw) / (1 - sw), 1.3)) * (1 + 0.05 * Math.sin(t * 17 + ph));
    g.beginPath();
    for (let j = 0; j <= 40; j++) { const t = j / 40; g.lineTo(64 - hw * prof(t) + (R() - 0.5) * 5, bot - (bot - top) * t); }
    for (let j = 40; j >= 0; j--) { const t = j / 40; g.lineTo(64 + hw * prof(t) + (R() - 0.5) * 5, bot - (bot - top) * t); }
    g.closePath();
    g.fillStyle = light; g.fill();
    g.save(); g.clip();
    const n = 2 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) { const t = 0.1 + 0.75 * R(), y = bot - (bot - top) * t; blob(64 + (R() < 0.5 ? -1 : 1) * hw * (0.25 + 0.4 * R()), y, hw * (0.35 + 0.35 * R()), 16 + R() * 34, 0.35); g.fillStyle = rgba(dark, 0.5 + 0.3 * R()); g.fill(); }
    for (let i = 0; i < 3; i++) { blob(64 + (R() - 0.5) * hw, top + 30 + R() * (bot - top - 60), hw * 0.3, 14 + R() * 20, 0.4); g.fillStyle = rgba('#c2bbb1', 0.35); g.fill(); }
    g.restore();
    // the tail: the bristles splitting as the brush lifts; and a few at the pressed head
    bristles(64, top + 40, top - 18, hw * 0.75, t => 1 - 0.3 * t, dryN, [light, dark, light], { dry: t => 0.1 + 0.7 * t, lw: [2, 3.6], alpha: [0.85, 1] });
    bristles(64, bot - 10, 252, hw * 0.95, () => 1, Math.max(3, dryN >> 2), [dark, light], { dry: t => 0.3 + 0.5 * t, lw: [2, 3], alpha: [0.7, 1] });
  };
  cell(CELL.bark, () => washStroke(20, 108, '#9d958b', '#423d38', 14));
  yield;
  // a twig: a narrow quick stroke of mid grey wash, darker at the edge, dry at its tip
  cell(CELL.twig, () => washStroke(36, 92, '#7d766d', '#38332e', 8));
  yield;
  // a covert, the small white feathers over the wing's root: white, its edge dragged grey
  cell(CELL.covert, (w, h) => {
    g.beginPath(); for (let k = 0; k <= 30; k++) { const t = k / 30; g.lineTo(64 - 54 * leaf(t), 250 - 240 * t); } for (let k = 30; k >= 0; k--) { const t = k / 30; g.lineTo(64 + 54 * leaf(t), 250 - 240 * t); } g.closePath();
    g.fillStyle = INK.white; g.fill();
    bristles(64, 250, 20, 50, leaf, 9, [INK.grey2, INK.pale], { dry: t => 0.3 + 0.5 * t, lw: [1.2, 2.2], alpha: [0.45, 0.8] });
  });
  yield;
  // a plum blossom face on: five round petals, each drawn round in ink with a broken line, the cream of the paper in it
  // and his rouge at its root; a red heart and the stamens in ink dots
  const flower = (sq, open) => {
    const cx = 64, cy = 64, rr = 23;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i / 5 * TAU + (R() - 0.5) * 0.25, px = cx + Math.cos(a) * rr * open, py = cy + Math.sin(a) * rr * open * sq, pr = 20 + R() * 3;
      blob(px, py, pr, pr * (sq < 1 ? 0.8 + 0.2 * sq : 1), 0.06); g.fillStyle = INK.petal; g.fill();
      const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rr * 1.3); gr.addColorStop(0, rgba(INK.rouge, 0.75)); gr.addColorStop(0.5, rgba(INK.rouge, 0.22)); gr.addColorStop(1, rgba(INK.rouge, 0));
      g.fillStyle = gr; g.fill();
    }
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i / 5 * TAU, px = cx + Math.cos(a) * rr * open, py = cy + Math.sin(a) * rr * open * sq, pr = 21;
      g.strokeStyle = rgba('#5e5852', 0.85); g.lineWidth = 2.2; g.lineCap = 'round';
      const a0 = a - 2.3 + R() * 0.4, a1 = a + 2.3 - R() * 0.4; g.beginPath(); g.ellipse(px, py, pr, pr * (sq < 1 ? 0.8 + 0.2 * sq : 1), 0, a0, a1); g.stroke();
    }
    blob(cx, cy, 5, 5, 0.2); g.fillStyle = rgba(INK.rouge2, 0.7); g.fill();
    g.fillStyle = rgba('#4d4741', 0.85); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R() * 0.3, d = 9 + R() * 5; g.strokeStyle = rgba('#5e5852', 0.6); g.lineWidth = 1.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq); g.stroke(); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq, 1.8, 0, TAU); g.fill(); }
  };
  cell(CELL.blossom, () => flower(1, 1));
  yield;
  cell(CELL.blossom2, () => flower(0.72, 0.95));
  yield;
  // a bud: a round of rouge, darker on one side, held in two dots of ink
  cell(CELL.bud, () => {
    blob(64, 60, 30, 32, 0.05); g.fillStyle = INK.rouge; g.fill();
    blob(74, 52, 16, 18, 0.2); g.fillStyle = rgba(INK.rouge2, 0.7); g.fill();
    g.strokeStyle = rgba(INK.ink, 0.6); g.lineWidth = 2.5; blob(64, 60, 30, 32, 0.05); g.stroke();
    g.fillStyle = INK.ink; blob(52, 92, 9, 7, 0.2); g.fill(); blob(76, 92, 9, 7, 0.2); g.fill(); blob(64, 98, 6, 8, 0.2); g.fill();
  });
  yield;
  // one petal, fallen: cream, rouge at its root, its round drawn in ink
  cell(CELL.petal, () => {
    blob(64, 64, 44, 40, 0.06); g.fillStyle = INK.petal; g.fill();
    const gr = g.createRadialGradient(64, 104, 4, 64, 104, 60); gr.addColorStop(0, rgba(INK.rouge, 0.9)); gr.addColorStop(1, rgba(INK.rouge, 0)); g.fillStyle = gr; g.fill();
    g.strokeStyle = rgba(INK.ink, 0.9); g.lineWidth = 4.5; g.beginPath(); g.ellipse(64, 64, 44, 40, 0, 0.35 * Math.PI, 2.65 * Math.PI); g.stroke();
  });
  yield;
  // the crown: a dab of vermilion
  cell(CELL.crown, () => { blob(64, 64, 50, 44, 0.12); g.fillStyle = INK.crown; g.fill(); blob(56, 58, 26, 22, 0.25); g.fillStyle = rgba('#d8584a', 0.7); g.fill(); });
  // a dot of ink (an eye, a fleck)
  cell(CELL.dot, () => { blob(64, 64, 44, 44, 0.12); g.fillStyle = INK.ink; g.fill(); });
  // a soft white dab (the head)
  cell(CELL.soft, () => { blob(64, 64, 54, 54, 0.1); g.fillStyle = INK.white; g.fill(); bristles(64, 110, 20, 40, () => 1, 4, INK.pale, { dry: () => 0.6, lw: [1, 1.6], alpha: [0.3, 0.5] }); });
  yield;
  // a blossom half open: three petals cupped, seen from the side
  cell(CELL.half, () => {
    for (const [dx, dy, r] of [[-20, 8, 22], [20, 8, 22], [0, -8, 24]]) { blob(64 + dx, 70 + dy, r, r * 0.95, 0.06); g.fillStyle = INK.petal; g.fill(); const gr = g.createRadialGradient(64, 96, 2, 64, 96, 50); gr.addColorStop(0, rgba(INK.rouge, 0.8)); gr.addColorStop(1, rgba(INK.rouge, 0)); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba('#5e5852', 0.85); g.lineWidth = 2.2; g.stroke(); }
    g.fillStyle = INK.ink; blob(54, 104, 8, 6, 0.2); g.fill(); blob(74, 104, 8, 6, 0.2); g.fill();
  });
  // the bill: long, tapering, olive grey, a dark line along its edge
  cell(CELL.beak, () => {
    g.beginPath(); g.moveTo(44, 124); g.quadraticCurveTo(52, 50, 64, 4); g.quadraticCurveTo(76, 50, 84, 124); g.closePath(); g.fillStyle = INK.olive; g.fill();
    g.strokeStyle = rgba(INK.ink, 0.85); g.lineWidth = 4; g.stroke();
  });
  // a toe, or a claw's line: a thin dark stroke
  cell(CELL.toe, () => { g.strokeStyle = INK.ink2; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(64, 120); g.lineTo(64, 14); g.stroke(); });
  // a spray of twigs: five or six fine short straight strokes from a common stem, each turning at an angle, crossing
  // one another, darker at the root and dry at the tip
  const spray = seed => {
    let q = seed; const r = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
    const tw = (x, y, a, len, w, depth) => {
      const x1 = x + Math.sin(a) * len, y1 = y - Math.cos(a) * len;
      g.strokeStyle = rgba(depth ? '#5d5750' : '#4a443e', 0.95); g.lineWidth = w * 1.45; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
      if (depth < 2) { const n = depth ? 1 : 2; for (let i = 0; i < n; i++) { const f = 0.35 + 0.5 * r(), turn = (r() < 0.5 ? -1 : 1) * (0.45 + 0.5 * r()); tw(x + (x1 - x) * f, y + (y1 - y) * f, a + turn, len * (0.45 + 0.25 * r()), w * 0.7, depth + 1); } }
    };
    tw(64, 124, (r() - 0.5) * 0.3, 96, 4.2, 0);
    tw(60, 110, -0.6 - 0.3 * r(), 50, 3, 1); tw(68, 100, 0.55 + 0.3 * r(), 44, 3, 1);
  };
  cell(CELL.spray, () => spray(19));
  cell(CELL.spray2, () => spray(31));
  // an accent: one elongated wet dab of near-black ink, a little ragged
  // a twig's end in flower, one card: a short grey stroke with three to five rouge buds along it and a small flower or
  // two (cluster); and the same twig a breath later, most of it open (clusterOpen)
  const smallFlower = (x, y, sc, sq) => { g.save(); g.translate(x - 64 * sc, y - 64 * sc); g.scale(sc, sc); flower(sq, 1); g.restore(); };
  const smallBud = (x, y, r) => { blob(x, y, r, r * 1.05, 0.08); g.fillStyle = INK.rouge; g.fill(); blob(x + r * 0.3, y - r * 0.3, r * 0.5, r * 0.5, 0.2); g.fillStyle = rgba(INK.rouge2, 0.7); g.fill(); g.fillStyle = rgba('#4d4741', 0.9); blob(x, y + r * 1.05, r * 0.45, r * 0.3, 0.2); g.fill(); };
  const clusterCell = (open, seed) => {
    let q = seed; const r = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
    g.strokeStyle = rgba('#5d5750', 0.95); g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(40, 124); g.lineTo(70, 64); g.lineTo(84, 8); g.stroke();
    g.lineWidth = 3.4; g.beginPath(); g.moveTo(62, 80); g.lineTo(30, 44); g.stroke();
    const at = [[52, 100], [66, 70], [78, 36], [44, 58], [33, 46], [88, 14], [72, 50]];
    at.forEach(([x, y], i) => { if (open ? r() < 0.7 : i === 2 || i === 4) smallFlower(x + (r() - 0.5) * 6, y, 0.34 + 0.06 * r(), r() < 0.5 ? 1 : 0.75); else smallBud(x + (r() - 0.5) * 6, y, 6 + 2.5 * r()); });
  };
  const sq = (c, draw) => cell(c, () => { g.scale(1, 0.5); draw(); });
  cell(CELL.cluster, () => clusterCell(false, 47));
  cell(CELL.clusterOpen, () => clusterCell(true, 47));
  sq(CELL.bark2, () => washStroke(16, 112, '#a39b91', '#3f3a35', 12));
  sq(CELL.twig2, () => washStroke(34, 94, '#837c73', '#3b3631', 7));
  cell(CELL.dab, () => { blob(64, 64, 22, 52, 0.18); g.fillStyle = INK.ink; g.fill(); blob(58, 52, 10, 26, 0.3); g.fillStyle = rgba(INK.ink2, 0.6); g.fill(); });
  // moss dots at the foot of the tree: a few dabs of ink
  cell(CELL.moss, () => { for (let i = 0; i < 7; i++) { blob(20 + R() * 88, 40 + R() * 60, 6 + R() * 8, 5 + R() * 6, 0.3); g.fillStyle = rgba(INK.ink, 0.9); g.fill(); } });
  yield;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.userData.own = false;
  // (a show let go disposes its textures, this one too: it is sent to the graphics card again when next drawn)
  t.addEventListener('dispose', () => { t.userData.sent = false; });
  ATLAS = t;
  return t;
}
// The atlas, finished now (a test, or a build that cannot wait).
export function atlasNow(low = false) {
  if (ATLAS) return ATLAS;
  const j = JOB || (JOB = atlasJob(low)); let r; do r = j.next(); while (!r.done); JOB = null; return ATLAS;
}
// The one job, shared by the show and the escapee: next() it until done.
export function atlasSteps(low = false) { if (ATLAS) return null; return JOB || (JOB = atlasJob(low)); }
export function atlasReady() { return !!ATLAS; }
export const atlasDone = () => { JOB = null; };

// ------------------------------------------------------------------ the material --
// A standard material (so the gallery's light falls on it), glowing a little in its own colours (the galleries are dark
// at night), cut out by the atlas. Its cards are laid in the vertex shader (planar, axial, facing).
export function inkMaterial({ glow = 0.42, map = null } = {}) {
  const u = { uClock: { value: new THREE.Vector4(99, 99, 99, 99) }, uGone: { value: 0 }, uTime: { value: 0 }, uSway: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlow: { value: glow } };
  const m = new THREE.MeshStandardMaterial({ map: map || ATLAS, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 aRect; attribute vec4 aInfo; attribute vec4 aMore;\nuniform float uTime; uniform vec4 uSway;\nvarying vec4 vRect; varying vec2 vQ; varying vec4 vInfo; varying float vSeed;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vRect = aRect; vQ = uv; vInfo = aInfo; vSeed = aMore.w;')
      .replace('#include <project_vertex>', /* glsl */`
  vec4 mvPosition;
  {
    vec3 iO = instanceMatrix[3].xyz, iX = instanceMatrix[0].xyz, iY = instanceMatrix[1].xyz;
    // a branch in the air that moves: each card along it by the square of its height off the floor (aMore.z)
    if (aMore.z > 0.0) { float h = aMore.z * aMore.z; iO.xz += uSway.xy * h + uSway.zw * h * sin(uTime * 1.3 + aMore.w * 6.0); }
    float md = aInfo.x;
    if (md < 0.5) mvPosition = modelViewMatrix * vec4(iO + iX * position.x + iY * position.y, 1.0);
    else {
      vec3 vO = (modelViewMatrix * vec4(iO, 1.0)).xyz;
      if (md < 1.5) {
        vec3 vY = mat3(modelViewMatrix) * iY, sd = cross(vY, vO); float sl = length(sd);
        sd = sl > 1.0e-7 ? sd / sl : vec3(1.0, 0.0, 0.0);
        mvPosition = vec4(vO + sd * length(iX) * position.x + vY * position.y, 1.0);
      } else {
        float r = aMore.x + aMore.y * uTime, c = cos(r), s = sin(r);
        vec2 q = vec2(position.x * length(iX), position.y * length(iY));
        mvPosition = vec4(vO + vec3(c * q.x - s * q.y, s * q.x + c * q.y, 0.0), 1.0);
      }
    }
    gl_Position = projectionMatrix * mvPosition;
  }`)
      .replace('#include <normal_vertex>', '#include <normal_vertex>\n  if (aInfo.x > 0.5) vNormal = vec3(0.0, 0.0, 1.0);');
    sh.fragmentShader = 'uniform vec4 uClock; uniform float uGone, uGlow;\nvarying vec4 vRect; varying vec2 vQ; varying vec4 vInfo; varying float vSeed;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`
  vec4 inkTx = texture2D(map, vRect.xy + vQ * vRect.zw);
  diffuseColor *= inkTx;
  {
    // drawn in: a stroke from its root, as the brush went, its front ragged as wet ink is; the crane (group 1) and the
    // flowers (group 3) soak in in pools, from the middle of each mark out
    float gi = vInfo.y, clk = gi < 0.5 ? uClock.x : gi < 1.5 ? uClock.y : gi < 2.5 ? uClock.z : uClock.w;
    float rv = (clk - vInfo.z) / max(vInfo.w, 1.0e-3);
    if (rv < 1.4) {
      vec2 nq = vQ * vec2(9.0, 17.0) + vSeed * 13.0;
      float nz = 0.5 + 0.25 * sin(nq.x * 1.7 + 2.1 * sin(nq.y * 0.9)) + 0.25 * sin(nq.y * 1.3 + 1.7 * sin(nq.x * 1.1 + vSeed));
      if (gi > 0.5 && gi < 1.5 || gi > 2.5) { float dd = length(vQ - 0.5) * 1.6; if (dd * 0.55 + nz * 0.45 > rv) discard; }
      else if (vQ.y > rv * 1.25 - 0.25 * nz) discard;
    }
  }
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = diffuseColor.rgb * uGlow;');
  };
  m.customProgramCacheKey = () => 'xuguink';
  return m;
}

// ------------------------------------------------------------------ the cards --
const MODE = { planar: 0, axial: 1, facing: 2 };
export class Marks {
  constructor(n, material) {
    const g = new THREE.PlaneGeometry(1, 1);
    this.n = n;
    this.aRect = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.aMore = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('aRect', this.aRect); g.setAttribute('aInfo', this.aInfo); g.setAttribute('aMore', this.aMore);
    const mesh = this.mesh = new THREE.InstancedMesh(g, material, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
    this.M = mesh.instanceMatrix.array; this.M.fill(0);
    const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) mesh.setColorAt(i, c);
    this.lo = n; this.hi = 0;
  }
  // what card i is: its cell, how it is laid, its group (for drawing in), when it is drawn in (birth, over dur seconds of
  // its group's clock), how far it sways (its height off the floor), a seed, its turn on the screen and its spin, and its
  // colour (multiplied into the cell's own)
  kind(i, cell, mode, group = 0, birth = 0, dur = 1, sway = 0, seed = Math.random(), rot = 0, spin = 0, color = null) {
    const r = cellRect(cell), a = i * 4;
    this.aRect.array.set(r, a);
    this.aInfo.array[a] = MODE[mode] != null ? MODE[mode] : mode; this.aInfo.array[a + 1] = group; this.aInfo.array[a + 2] = birth; this.aInfo.array[a + 3] = dur;
    this.aMore.array[a] = rot; this.aMore.array[a + 1] = spin; this.aMore.array[a + 2] = sway; this.aMore.array[a + 3] = seed;
    if (color) this.mesh.setColorAt(i, color);
  }
  done() { this.aRect.needsUpdate = this.aInfo.needsUpdate = this.aMore.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true; }
  color(i, c) { this.mesh.setColorAt(i, c); this.mesh.instanceColor.needsUpdate = true; }
  _w(i, xx, xy, xz, yx, yy, yz, zx, zy, zz, px, py, pz) {
    const M = this.M, o = i * 16;
    M[o] = xx; M[o + 1] = xy; M[o + 2] = xz; M[o + 3] = 0; M[o + 4] = yx; M[o + 5] = yy; M[o + 6] = yz; M[o + 7] = 0;
    M[o + 8] = zx; M[o + 9] = zy; M[o + 10] = zz; M[o + 11] = 0; M[o + 12] = px; M[o + 13] = py; M[o + 14] = pz; M[o + 15] = 1;
    if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i;
  }
  // flat: centre p, its length along unit d, its width across, lying in the plane with normal-ish n
  planar(i, px, py, pz, dx, dy, dz, nx, ny, nz, len, wid) {
    let wx = ny * dz - nz * dy, wy = nz * dx - nx * dz, wz = nx * dy - ny * dx; const wl = Math.hypot(wx, wy, wz) || 1; wx /= wl; wy /= wl; wz /= wl;
    const zx = wy * dz - wz * dy, zy = wz * dx - wx * dz, zz = wx * dy - wy * dx;
    this._w(i, wx * wid, wy * wid, wz * wid, dx * len, dy * len, dz * len, zx, zy, zz, px, py, pz);
  }
  // a stroke: centre p, along unit d, turned to the eye about its length
  axial(i, px, py, pz, dx, dy, dz, len, wid) { this._w(i, wid, 0, 0, dx * len, dy * len, dz * len, 0, 0, 1, px, py, pz); }
  // a dab facing the eye: centre p, w across and h up
  facing(i, px, py, pz, w, h = w) { this._w(i, w, 0, 0, 0, h, 0, 0, 0, 1, px, py, pz); }
  off(i) { const o = i * 16; if (this.M[o + 15] === 0) return; this.M.fill(0, o, o + 16); if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i; }
  // (what has changed since the graphics card last took the matrices: several frames may be laid between two drawings,
  // as when a test poses a moment, so the ranges are gathered until the upload, not replaced)
  flush() {
    if (this.hi < this.lo) return;
    const im = this.mesh.instanceMatrix;
    if (!this.up) { this.up = [this.n, -1]; im.onUpload(() => { this.up[0] = this.n; this.up[1] = -1; }); }
    this.up[0] = Math.min(this.up[0], this.lo); this.up[1] = Math.max(this.up[1], this.hi);
    im.clearUpdateRanges(); im.addUpdateRange(this.up[0] * 16, (this.up[1] - this.up[0] + 1) * 16); im.needsUpdate = true;
    this.lo = this.n; this.hi = -1;
  }
}

// ------------------------------------------------------------------ the crane --
// A red-crowned crane, as he paints it: a body of thick white over the paper; a neck in one wet black stroke with the
// white of the nape behind the head; a vermilion crown; a long olive bill; black secondaries and tertials as wet blots
// (the "tail" a standing crane shows is these, hanging over the real white tail); the long white primaries in his dry,
// fast strokes; long dark legs. One scale, S: the standing crane is about 0.95 S to the crown.
//
// The pose, P = newPose():
//   bx, by, bz       the body's middle, in the room; yaw (0 faces +z), pitch (nose up +), roll
//   neck[5]          each length of the neck's angle up from the body's forward (radians); nYaw the head's turn, shared
//                    by the upper neck; head (its pitch from the last length); open (the bill, 0..1)
//   wing             weights of the wing's shapes: fold, glide, up, down, brake (the picture's: raised high and swept
//                    back); spread 0..1 how far the feathers fan
//   legs             weights: stand (the feet where feet[] say, in the room), trail (behind, in flight), tuck, reach
//                    (forward and down, to land)
//   feet[2]          { x, y, z } in the room, for stand; toe 0..1 how far the toes are spread
//   tail             0..1 how far the tail fans
//   show             0 hides it all
const V3 = () => new THREE.Vector3();
const KEYS = {
  //         arm                forearm             hand                trailing edge     spread
  fold: [[0.28, 0.12, -1], [0.16, 0.06, 1], [0.1, 0.05, -1], [0.1, -0.3, -1], 0],
  glide: [[1, 0.1, -0.12], [1, 0.05, 0.12], [1, 0.0, -0.2], [0, -0.06, -1], 1],
  up: [[0.6, 0.8, -0.05], [0.4, 0.92, 0.08], [0.25, 0.95, -0.18], [0, 0.15, -1], 0.9],
  down: [[0.78, -0.58, 0.16], [0.62, -0.74, 0.24], [0.42, -0.86, 0.08], [0, -0.12, -1], 0.85],
  brake: [[0.42, 0.88, -0.32], [0.24, 0.96, -0.24], [0.1, 0.9, -0.5], [0.06, 0.3, -1], 1],
};
const KN = ['fold', 'glide', 'up', 'down', 'brake'];
export function newPose() {
  return { bx: 0, by: 0, bz: 0, yaw: 0, pitch: 0, roll: 0, neck: [1.1, 1.3, 1.45, 1.4, 1.2], nYaw: 0, head: -1.25, open: 0,
    wing: { fold: 1, glide: 0, up: 0, down: 0, brake: 0, spread: 0 }, legs: { stand: 1, trail: 0, tuck: 0, reach: 0 },
    feet: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], lift: [0, 0], toe: 1, tail: 0, show: 1, nape: 1 };
}
// The standing crane: its body's middle above its feet, and where the hips are in the body.
export const STAND = { body: 0.56, hipY: -0.06, hipX: 0.045, hipZ: 0.01, tib: 0.3, tar: 0.27 };

export class Crane {
  constructor(marks, at, S = 1, { seed = 47089, group = 1, low = false } = {}) {
    this.m = marks; this.at = at; this.S = S; this.group = group;
    const R = rng(seed), c = h => new THREE.Color(h);
    let i = at;
    const card = (cell, mode, color, rot = 0) => { marks.kind(i, cell, mode, group, 0, 1, 0, R(), rot, 0, color ? c(color) : null); return i++; };
    // the body: long strokes of his white laid along the bird, greyer underneath (where he dragged a dry grey brush),
    // and a few dabs to round the breast and the rump
    this.body = []; this.dabs = [];
    const RING = [[0, 1, '#fdfbf6', 0.1], [0.75, 0.66, '#fbf8f2', 0.095], [-0.75, 0.66, '#fbf8f2', 0.095], [1, 0.05, '#f1ede5', 0.09], [-1, 0.05, '#f1ede5', 0.09],
      [0.7, -0.62, '#e4dfd6', 0.085], [-0.7, -0.62, '#e4dfd6', 0.085], [0, -0.95, '#d3cdc2', 0.08], [0, 0.2, '#ffffff', 0.13]];
    for (const [x, y, col, w] of RING) this.body.push({ i: card(CELL.wash, 'axial', col), x: x * 0.07, y: y * 0.066, w, z0: 0.15 - 0.03 * Math.abs(y), z1: -0.17 + 0.02 * Math.abs(x) });
    for (const [x, y, z, sz, col] of [[0, 0.02, 0.16, 0.1, '#fbf8f2'], [0, -0.03, 0.12, 0.11, '#e9e4da'], [0, 0.03, -0.14, 0.1, '#f6f2ea'], [0, -0.02, -0.1, 0.1, '#d9d3c8'], [0.05, 0.04, 0.02, 0.1, '#ffffff'], [-0.05, 0.04, 0.02, 0.1, '#ffffff'], [0.05, -0.04, 0.0, 0.09, '#e3ded3'], [-0.05, -0.04, 0.0, 0.09, '#e3ded3']])
      this.dabs.push({ i: card(CELL.wash, 'facing', col, (R() - 0.5) * 0.8), x, y, z, s: sz });
    // (two long dry grey strokes along the flanks read as a hard seam side on: none)
    this.streaks = []; for (let k = 0; k < 0; k++) this.streaks.push({ i: card(CELL.streak, 'axial', '#b9b2a6'), side: k % 2 ? 1 : -1, y: -0.035, z: 0.0 });
    // the tail: short, white, under the tertials
    this.tail = []; for (let k = 0; k < 4; k++) this.tail.push({ i: card(CELL.covert, 'planar', '#f4f0e8'), a: (k - 1.5) * 0.22 });
    // the neck: five lengths of black, and the white of the nape behind the upper two
    this.neck = []; for (let k = 0; k < 5; k++) this.neck.push(card(CELL.ink, 'axial', k < 1 ? '#d9d6d0' : null));
    this.nape = [card(CELL.wash, 'axial', '#ffffff'), card(CELL.wash, 'axial', '#ffffff')];
    // the head: white skull, the red crown, black at the throat and the face, the eye; the bill in two
    this.skull = card(CELL.soft, 'facing'); this.face = card(CELL.ink, 'axial'); this.crown = card(CELL.crown, 'facing'); this.eye = card(CELL.dot, 'facing');
    this.bill = [card(CELL.beak, 'axial'), card(CELL.beak, 'axial', '#9a957b')];
    // the legs: thigh feathers (grey white), the bare shank and the tarsus in ink, three toes forward and one back
    this.legs = [0, 1].map(() => ({ thigh: card(CELL.wash, 'axial', '#cfcac0'), tib: card(CELL.ink, 'axial', '#55504a'), tar: card(CELL.ink, 'axial', '#4a453f'), toes: [card(CELL.toe, 'axial'), card(CELL.toe, 'axial'), card(CELL.toe, 'axial'), card(CELL.toe, 'axial')] }));
    // the wings: coverts (white) over the arm and forearm; secondaries (black blots) along the forearm; three great
    // tertials at the elbow (black); the primaries in his long dry pale strokes along the hand
    this.wings = [-1, 1].map(side => ({
      side,
      cov: Array.from({ length: low ? 5 : 7 }, () => card(CELL.covert, 'planar', '#ffffff')),
      sec: Array.from({ length: low ? 5 : 7 }, () => card(CELL.blot, 'planar')),
      ter: Array.from({ length: 3 }, () => card(CELL.blot, 'planar')),
      pri: Array.from({ length: low ? 7 : 9 }, () => card(CELL.streak, 'planar', '#f8f6f2')),
      jit: Array.from({ length: 30 }, () => (R() - 0.5)),
    }));
    this.n = i - at;
    this.Bm = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.v = V3(); this.one = new THREE.Vector3(1, 1, 1);
    this.t = [V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3()];
    this.np = Array.from({ length: 6 }, V3);
    this.hip = [V3(), V3()]; this.ank = [V3(), V3()]; this.ft = [V3(), V3()]; this.wv = Array.from({ length: 11 }, V3);
  }
  // a wing bone's direction (b: arm, forearm, hand, trailing edge), blended from the shapes, into out
  dir(W, tot, s, b, out) { let x = 0, y = 0, z = 0; for (let j = 0; j < KN.length; j++) { const k = KN[j], q = (W[k] || 0) / tot; if (!q) continue; const v = KEYS[k][b]; x += v[0] * s * q; y += v[1] * q; z += v[2] * q; } return this.D(x, y, z, out); }
  hide() { for (let k = 0; k < this.n; k++) this.m.off(this.at + k); }
  // body-local point/direction into the room (into out)
  P(x, y, z, out) { const e = this.Bm.elements, S = this.S; x *= S; y *= S; z *= S; return out.set(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); }
  D(x, y, z, out) { const e = this.Bm.elements; out.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z); const l = out.length() || 1; return out.multiplyScalar(1 / l); }
  // a stroke card from a to b (room points), wid wide, longer by over at each end
  seg(i, a, b, wid, over = 0.15) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-4;
    this.m.axial(i, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, dx / l, dy / l, dz / l, l * (1 + 2 * over), wid);
  }
  pose(P) {
    const m = this.m, S = this.S, T = this.t;
    if (!P.show) { this.hide(); return; }
    this.e.set(-P.pitch, P.yaw, P.roll, 'YXZ'); this.q.setFromEuler(this.e); this.Bm.compose(this.v.set(P.bx, P.by, P.bz), this.q, this.one);
    // body
    const vb = T[0], vc = T[1];
    for (const d of this.body) { this.P(d.x, d.y, d.z0, vb); this.P(d.x * 0.85, d.y * 0.85, d.z1, vc); this.seg(d.i, vb, vc, d.w * S, 0.12); }
    for (const d of this.dabs) { this.P(d.x, d.y, d.z, vb); m.facing(d.i, vb.x, vb.y, vb.z, d.s * S, d.s * S * 0.85); }
    for (const s of this.streaks) { const a = this.P(s.side * 0.07, s.y, s.z + 0.1, T[1]), b = this.P(s.side * 0.08, s.y - 0.01, s.z - 0.13, T[2]); this.seg(s.i, a, b, 0.03 * S, 0); }
    // tail
    const tf = 0.5 + 0.5 * P.tail;
    for (const t of this.tail) { const r = this.P(0, 0.01, -0.15, T[1]), d = this.D(Math.sin(t.a * tf), -0.1, -1, T[2]), n = this.D(0, 1, 0.1, T[3]); m.planar(t.i, r.x + d.x * 0.06 * S, r.y + d.y * 0.06 * S, r.z + d.z * 0.06 * S, d.x, d.y, d.z, n.x, n.y, n.z, 0.13 * S, 0.055 * S); }
    // neck: from the front of the body, length by length
    const np = this.np, SEG = 0.074, wn = [0.05, 0.044, 0.038, 0.034, 0.032];
    this.P(0, 0.035, 0.15, np[0]);
    let lx = 0, ly = 0, lz = 0;
    for (let k = 0; k < 5; k++) {
      const a = P.neck[k], yw = P.nYaw * Math.max(0, (k - 1) / 3.5), ca = Math.cos(a);
      lx = Math.sin(yw) * ca; ly = Math.sin(a); lz = Math.cos(yw) * ca;
      const d = this.D(lx, ly, lz, T[1]);
      np[k + 1].copy(np[k]).addScaledVector(d, SEG * S);
      this.seg(this.neck[k], np[k], np[k + 1], wn[k] * S, 0.22);
    }
    // the nape's white, behind the top two lengths (behind: away from the bill, across the neck)
    for (let k = 0; k < 2; k++) {
      const j = 3 + k, a = P.neck[j], yw = P.nYaw * (j - 1) / 3.5;
      const bx = -Math.sin(yw) * Math.sin(a), by = Math.cos(a), bz = -Math.cos(yw) * Math.sin(a), b = this.D(bx, by, bz, T[2]);
      const o = 0.012 * S * P.nape, A = T[3].copy(np[j]).addScaledVector(b, o), B = T[4].copy(np[j + 1]).addScaledVector(b, o);
      if (P.nape > 0.01) this.seg(this.nape[k], A, B, 0.022 * S, 0.2); else m.off(this.nape[k]);
    }
    // the head: along the last length, turned down by `head`
    const a4 = P.neck[4] + P.head, yw4 = P.nYaw, ca4 = Math.cos(a4);
    const hd = this.D(Math.sin(yw4) * ca4, Math.sin(a4), Math.cos(yw4) * ca4, T[5]);
    const hu = this.D(-Math.sin(yw4) * Math.sin(a4), Math.cos(a4), -Math.cos(yw4) * Math.sin(a4), T[6]);
    const H = np[5];
    const sk = T[7].copy(H).addScaledVector(hd, 0.022 * S).addScaledVector(hu, 0.006 * S);
    m.facing(this.skull, sk.x, sk.y, sk.z, 0.052 * S, 0.046 * S);
    const fc0 = T[8].copy(H).addScaledVector(hu, -0.012 * S).addScaledVector(hd, -0.01 * S), fc1 = T[9].copy(H).addScaledVector(hd, 0.04 * S).addScaledVector(hu, -0.006 * S);
    this.seg(this.face, fc0, fc1, 0.024 * S, 0.1);
    const cr = T[10].copy(H).addScaledVector(hd, 0.026 * S).addScaledVector(hu, 0.017 * S);
    m.facing(this.crown, cr.x, cr.y, cr.z, 0.026 * S, 0.02 * S);
    const ey = T[11].copy(H).addScaledVector(hd, 0.035 * S).addScaledVector(hu, 0.004 * S);
    m.facing(this.eye, ey.x, ey.y, ey.z, 0.008 * S);
    // the bill: two halves from the face, parted by `open`
    const op = 0.2 * P.open;
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1, dx = hd.x * Math.cos(op * s) + hu.x * Math.sin(op * s), dy = hd.y * Math.cos(op * s) + hu.y * Math.sin(op * s), dz = hd.z * Math.cos(op * s) + hu.z * Math.sin(op * s);
      const r = T[2].copy(H).addScaledVector(hd, 0.045 * S).addScaledVector(hu, (k ? -0.004 : 0.003) * S), L = 0.125 * S;
      m.axial(this.bill[k], r.x + dx * L * 0.5, r.y + dy * L * 0.5, r.z + dz * L * 0.5, dx, dy, dz, L, (k ? 0.011 : 0.014) * S);
    }
    this.wingsPose(P);
    this.legsPose(P);
  }
  wingsPose(P) {
    const m = this.m, S = this.S, T = this.t, W = P.wing;
    let tot = 0; for (const k of KN) tot += W[k] || 0; tot = tot || 1;
    const sp = clamp(W.spread, 0, 1);
    for (const w of this.wings) {
      const s = w.side;
      // the bones' directions, blended from the shapes
      const WV = this.wv, A = this.dir(W, tot, s, 0, WV[0]), F = this.dir(W, tot, s, 1, WV[1]), Hh = this.dir(W, tot, s, 2, WV[2]), Tr = this.dir(W, tot, s, 3, WV[3]);
      const sh = this.P(s * 0.06, 0.05, 0.07, WV[4]);
      const el = WV[5].copy(sh).addScaledVector(A, 0.15 * S), wr = WV[6].copy(el).addScaledVector(F, 0.2 * S), tip = WV[7].copy(wr).addScaledVector(Hh, 0.17 * S);
      // the wing's plane: across the bones and the trailing edge
      const nrm = T[5].crossVectors(F, Tr).normalize();
      // coverts: along arm and forearm, lying back over the secondaries' roots
      w.cov.forEach((i, k) => {
        const f = k / (w.cov.length - 1), p = f < 0.4 ? T[6].copy(sh).lerp(el, f / 0.4) : T[6].copy(el).lerp(wr, (f - 0.4) / 0.6);
        const d = T[7].copy(Tr).lerp(f < 0.4 ? A : F, 0.15).normalize(), len = (0.12 - 0.03 * f) * S;
        m.planar(i, p.x + d.x * len * 0.35, p.y + d.y * len * 0.35, p.z + d.z * len * 0.35, d.x, d.y, d.z, nrm.x, nrm.y, nrm.z, len, 0.075 * S);
      });
      // secondaries: black, along the forearm, trailing
      w.sec.forEach((i, k) => {
        const f = k / (w.sec.length - 1), p = T[6].copy(el).lerp(wr, f), d = T[7].copy(Tr).lerp(Hh, f * 0.25 * sp).normalize(), len = (0.17 + 0.02 * w.jit[k]) * S;
        p.addScaledVector(nrm, -0.004 * S);
        m.planar(i, p.x + d.x * len * 0.5, p.y + d.y * len * 0.5, p.z + d.z * len * 0.5, d.x, d.y, d.z, nrm.x, nrm.y, nrm.z, len, 0.07 * S);
      });
      // tertials: three great black feathers at the elbow, longer, falling back over the tail when folded
      w.ter.forEach((i, k) => {
        const p = T[6].copy(sh).lerp(el, 0.55 + 0.2 * k), d = T[7].copy(Tr).addScaledVector(A, -0.1 * (k - 1)), fold = W.fold / tot;
        d.y -= 0.35 * fold * (0.6 + 0.4 * k / 2); d.normalize();
        const len = (0.2 + 0.03 * k) * S;
        p.addScaledVector(nrm, (0.006 + 0.003 * k) * S);
        m.planar(i, p.x + d.x * len * 0.5, p.y + d.y * len * 0.5, p.z + d.z * len * 0.5, d.x, d.y, d.z, nrm.x, nrm.y, nrm.z, len, (0.085 - 0.01 * k) * S);
      });
      // primaries: his long dry strokes from the hand, fanning from the trailing edge out to the hand's line
      w.pri.forEach((i, k) => {
        const f = k / (w.pri.length - 1), p = T[6].copy(wr).lerp(tip, f * 0.85);
        const d = T[7].copy(Tr).lerp(Hh, (0.25 + 0.7 * f) * sp + 0.1 * w.jit[k + 10]).normalize();
        const len = (0.24 + 0.1 * f + 0.02 * w.jit[k + 20]) * S * (0.12 + 0.88 * sp);
        p.addScaledVector(nrm, -0.003 * S * (1 + f));
        m.planar(i, p.x + d.x * len * 0.45, p.y + d.y * len * 0.45, p.z + d.z * len * 0.45, d.x, d.y, d.z, nrm.x, nrm.y, nrm.z, len, (0.018 + 0.032 * sp) * S);
      });
    }
  }
  legsPose(P) {
    const m = this.m, S = this.S, T = this.t, Lw = P.legs;
    const tot = (Lw.stand || 0) + (Lw.trail || 0) + (Lw.tuck || 0) + (Lw.reach || 0) || 1, st = (Lw.stand || 0) / tot;
    const back = this.D(0, 0, -1, this.wv[8]), fwd = this.wv[9].copy(back).multiplyScalar(-1), down = this.D(0, -1, 0, this.wv[10]);
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, L = this.legs[k], hip = this.P(s * STAND.hipX, STAND.hipY, STAND.hipZ, this.hip[k]);
      // where the foot would be in each way of holding the legs (body-local), blended, then towards the stood foot
      let fx = 0, fy = 0, fz = 0;
      const add = (w, x, y, z) => { fx += x * w; fy += y * w; fz += z * w; };
      add((Lw.trail || 0) / tot, s * 0.03, -0.12, -0.52);
      add((Lw.tuck || 0) / tot, s * 0.04, -0.2, -0.12);
      add((Lw.reach || 0) / tot, s * 0.05, -0.5, 0.12);
      const ft = this.P(STAND.hipX * s + fx - STAND.hipX * s * (1 - st), STAND.hipY + fy, STAND.hipZ + fz, this.ft[k]);
      if (st > 0) { const f = P.feet[k]; if (st >= 1) ft.set(f.x, f.y, f.z); else { const o = T[3].set(f.x, f.y, f.z); const fl = T[4].copy(ft); ft.copy(fl).lerp(o, st); } }
      // the knee that bends backwards (the heel, in truth): two lengths from hip to foot
      const a = STAND.tib * S, b = STAND.tar * S, dx = ft.x - hip.x, dy = ft.y - hip.y, dz = ft.z - hip.z;
      let d = Math.hypot(dx, dy, dz); const dn = T[5].set(dx, dy, dz).multiplyScalar(1 / (d || 1));
      d = Math.min(d, (a + b) * 0.999);
      const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
      const bend = T[6].copy(back).addScaledVector(dn, -back.dot(dn)); if (bend.lengthSq() < 1e-6) bend.copy(fwd); bend.normalize();
      const ank = this.ank[k].copy(hip).addScaledVector(dn, x).addScaledVector(bend, h);
      ft.copy(hip).addScaledVector(dn, d);
      // a leg drawn up under the body (a crane at rest on one leg): folded tight, the heel just below the belly
      const lf = P.lift ? P.lift[k] : 0;
      if (lf > 0) {
        ank.lerp(T[9].copy(hip).addScaledVector(down, 0.12 * S).addScaledVector(back, 0.035 * S), lf);
        ft.lerp(T[10].copy(hip).addScaledVector(down, 0.05 * S).addScaledVector(back, -0.03 * S), lf);
      }
      const th = T[7].copy(hip).lerp(ank, 0.38);
      this.seg(L.thigh, hip, th, 0.05 * S, 0.1);
      this.seg(L.tib, T[8].copy(hip).lerp(ank, 0.3), ank, 0.016 * S, 0.06);
      this.seg(L.tar, ank, ft, 0.014 * S, 0.06);
      // toes: three forward and one back, lying on the ground when stood, held together when flying
      const tc = clamp(P.toe, 0, 1);
      const fw = T[9].copy(fwd); if (st > 0.5) { fw.y = 0; fw.normalize(); } else fw.lerp(T[10].copy(ft).sub(ank).normalize(), 0.7).normalize();
      const sd = T[10].set(fw.z, 0, -fw.x).normalize();
      for (let j = 0; j < 4; j++) {
        const ang = j < 3 ? (j - 1) * 0.55 * tc : Math.PI, dd = T[11].copy(fw).multiplyScalar(Math.cos(ang)).addScaledVector(sd, Math.sin(ang));
        if (st < 0.5) dd.lerp(down, 0.3).normalize();
        const len = (j === 3 ? 0.03 : j === 1 ? 0.075 : 0.065) * S * (1 - 0.7 * lf);
        m.axial(L.toes[j], ft.x + dd.x * len * 0.5, ft.y + dd.y * len * 0.5 + 0.004, ft.z + dd.z * len * 0.5, dd.x, dd.y, dd.z, len, 0.012 * S);
      }
    }
  }
}

// Neck shapes: [five lengths' angles up from the body's forward], the head's pitch from the last
export const NECK = {
  stand: [[1.05, 1.3, 1.45, 1.35, 1.15], -1.25],
  pic: [[-0.25, -0.55, -0.9, -1.2, -1.45], -0.25],      // the picture's: the neck curving down, the bill down at where it is going
  fly: [[0.14, 0.08, 0.03, 0.0, -0.02], -0.02],
  flare: [[0.7, 0.9, 1.0, 0.85, 0.55], -0.55],
  call: [[1.4, 1.52, 1.6, 1.62, 1.62], -0.3],
  look: [[1.1, 1.3, 1.42, 1.38, 1.3], -0.8],
  tall: [[1.3, 1.45, 1.55, 1.5, 1.3], -1.2],
  preen: [[0.75, 0.35, -0.35, -1.1, -1.7], -0.9],
  bow: [[0.25, -0.25, -0.7, -1.0, -1.25], 0.15],
  probe: [[0.45, 0.0, -0.6, -1.15, -1.45], -0.15],      // the bill to the floor, as a crane feeds
  walk: [[0.95, 1.2, 1.35, 1.28, 1.05], -1.15],
  tuck: [[1.15, 2.2, 2.85, 3.35, 3.7], 0.35],         // at rest: the neck laid back in an S, the head down on its back
};
const nk = (n, w, j) => (n && w ? (j < 5 ? NECK[n][0][j] : NECK[n][1]) * w : 0);
// The neck as a mix of shapes: neckMix(P, 'stand', w, 'call', w, ...) (up to seven; nothing made each frame)
export function neckMix(P, n0, w0, n1 = null, w1 = 0, n2 = null, w2 = 0, n3 = null, w3 = 0, n4 = null, w4 = 0, n5 = null, w5 = 0, n6 = null, w6 = 0) {
  const tot = w0 + w1 + w2 + w3 + w4 + w5 + w6 || 1;
  for (let j = 0; j < 6; j++) {
    const a = (nk(n0, w0, j) + nk(n1, w1, j) + nk(n2, w2, j) + nk(n3, w3, j) + nk(n4, w4, j) + nk(n5, w5, j) + nk(n6, w6, j)) / tot;
    if (j < 5) P.neck[j] = a; else P.head = a;
  }
}
// A crane's slow walk: the feet set for a body standing at (x, y, z) facing yaw, `dist` metres walked, `go` 0..1 how far
// it is walking (0: both feet down under it); stride in metres at S = 1. Each foot is planted on the floor for half its
// round and swung forward, lifted high, for the other half. Returns the body's bob.
export function gait(P, x, y, z, yaw, dist, go, S, stride = 0.26) {
  const st = stride * S, ph = dist / st, cs = Math.cos(yaw), sn = Math.sin(yaw);
  for (let k = 0; k < 2; k++) {
    const f = ((ph + k * 0.5) % 1 + 1) % 1, swing = f >= 0.5, o = swing ? -0.25 + (f - 0.5) : 0.25 - f, lift = swing ? Math.sin(Math.PI * (f - 0.5) * 2) * 0.07 * S : 0;
    const ft = P.feet[k], sd = (k ? 1 : -1) * STAND.hipX * S * 1.1;
    ft.x = x + sn * o * st * go + cs * sd; ft.z = z + cs * o * st * go - sn * sd; ft.y = y + lift * go;
  }
  return 0.012 * S * Math.sin(ph * TAU * 2) * go;
}
