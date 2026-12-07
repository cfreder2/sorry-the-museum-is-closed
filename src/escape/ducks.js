// Out of Meindert Hobbema's The Watermill with the Great Red Roof (Gallery 213): the three ducks off his mill pond.
//
// In the picture they are three small dark touches on the brown water under the mill, swimming one behind another: a
// grey drake with a dark head and a pale front leading, two brown ducks after him. Out on the gallery floor they keep
// that line. They waddle in single file, always in the same order, the drake first; and the last of them now and then
// stops to preen, its head turned back into the feathers of its back, while the others go on, and then it scuttles
// after them, head down and low, until it is in its place again. That is their one habit, and nothing else loose in
// the building has it: Shen Kai's goose walks alone and Goya's lambs are a loose flock that skips about; these keep a
// fixed line. Stopped, each does its own small thing: stands, preens, puts its bill to the floor, wags its tail. They
// leave wet webbed prints, a track of them, which dry and go: follow the prints and the ducks are at the end of them.
// If the keg float from Homer's Herring Net (or anything else that leaves water behind it) is out on their floor and
// near enough, they make for the wet it has left.
//
// They look at the room and the way they are going, never at the player: a duck standing with the toy where its bill
// points turns aside, slowly. They do not come up to anyone. The file never forms up behind the toy: with the toy in
// front of the drake the line breaks into a loose knot, each turned away, and it forms again only when the drake sets
// off somewhere else; a duck the toy comes close to steps aside. A robot's lamp breaks the line the same way: the two
// behind step out to the sides, heads up, the drake walks off from the light, unhurried, and a few metres on they
// fall in behind him again. (No robot's beat reaches the rooms they know, so in play they are herded home; the lamp is
// written all the same.) Herded by the toy they go home in file, quicker, and in under the frame by themselves.
//
// They are painted cards, not modelled birds: each duck is his own few touches made big enough to read across a room
// (each body about 0.3 m long, its head up at 0.27 m), drawn in loaded dabs in his colours, the light from above, the
// edges broken; seen from the side, from the front and from behind, in three poses (head up, head turned back to
// preen, head down and forward), and the card that faces the eye is picked in the shader for whatever camera draws it,
// so it is right from the chase cameras, the low one, a robot's eye and the checks alike. Every change of view and pose
// dissolves over a fraction of a second; the turn from side to front narrows the one drawing and widens the other, so
// it reads as a turn. Their feet are cards too, stepping, and the prints are cards lying on the floor. One draw call
// for all of it (an instanced mesh, at most 153 cards, 306 triangles): the cards are moved and turned in the vertex
// shader from four numbers each; nothing is made per frame.
//
// What they do not do: nobody chases or frightens them (the lamp is a light they walk away from, the toy a dog they
// keep ahead of); they never quack at the player, never look at the toy, never follow it, and the miller's keeper and
// the walkers in the picture stay where they are: no person is ever loose.

import * as THREE from 'three';
import { escapeFor, col, CELL, TAU } from './kit.js';
import { rng } from '../paintlife.js';
import { clearAt } from '../guardplan.js';

const N = 3;
// The card: metres across and up (each cell of the sheet is PX by PY pixels of it), and where its floor is in a cell.
const CW = 0.44, CH = 0.33, PX = 192, PY = 144, K = PX / CW, COLS = 8, ROWS = 4, MB = 3, FLOOR = MB / K;
const UP = 0, PREEN = 1, LOW = 2;                // the poses; a duck's cells are base + pose * 3 + (side, front, back)
const FOOT = 27, PRINT = 29;                     // the feet (side, front) and the print
const GAP = 0.42, STEP = 0.07, WSTEP = 0.02, NW = 220, NP = 48, LAG = 1.6;      // the file's spacing; a step; the wake's spacing and length; prints a duck; how far the last may fall behind
const NI = N + 2 * N + N * NP;                   // cards: bodies, feet, prints
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// Water another escapee leaves behind it on the floor: Homer's keg float, Sisley's steamer, Ranger's sail.
const WET = [25865, 58984, 16545];
// What a duck does when the file has stopped: [pose, seconds, what else]
const IDLE = [[UP, 3.2, ''], [PREEN, 2.6, ''], [UP, 1.8, 'wag'], [LOW, 2.4, 'dabble'], [UP, 2.6, 'turn'], [PREEN, 2.0, ''], [UP, 2.2, ''], [LOW, 1.8, 'dabble']];

// ------------------------------------------------------------------ his ducks, painted --
// Each duck in his colours: the drake grey with a dark green-black head, a pale front and a white ring at the neck;
// the two ducks warm brown, darker on the crown, a pale touch at the cheek.
const DUCKS = [
  { body: '#6f6a5c', back: '#858071', flank: '#b2ad98', breast: '#5e4637', head: '#1f2a22', sheen: '#38563c', bill: '#a8904c', wing: '#4e4a40', tail: '#2a2822', white: '#ddd7c2', spec: '#4a5a78' },
  { body: '#4f3f2b', back: '#65513a', flank: '#86724e', breast: '#6a5538', head: '#3b2e20', sheen: '#5a4630', bill: '#8a6a3a', wing: '#3d3022', tail: '#3a2d1f', white: '#bba98a', spec: '#4a5a78' },
  { body: '#58462f', back: '#6b573a', flank: '#8d7850', breast: '#715a3c', head: '#3e3122', sheen: '#5c4a33', bill: '#8a6a3a', wing: '#43352a', tail: '#3b2f22', white: '#c2b392', spec: '#4a5a78' },
];
// Their shapes, in metres on the card (x along it, y up from the floor), facing right in the side view. Each piece is
// an ellipse [x, y, rx, ry, turn], a capsule ['seg', x0, y0, x1, y1, r] or a wedge ['tri', x0, y0, x1, y1, x2, y2],
// and what it is (which colour). Listed back to front.
const BODY_SIDE = [['tail', ['tri', -0.085, 0.078, -0.085, 0.142, -0.19, 0.152]], ['body', [0, 0.098, 0.135, 0.052, 0.04]], ['breast', [0.075, 0.103, 0.066, 0.058, 0]]];
const SHAPES = {
  side: [
    [...BODY_SIDE, ['neck', ['seg', 0.095, 0.125, 0.115, 0.222, 0.022]], ['head', [0.124, 0.238, 0.038, 0.03, 0.15]], ['bill', [0.183, 0.232, 0.032, 0.0095, -0.12]]],
    [...BODY_SIDE, ['neck', ['seg', 0.09, 0.122, 0.05, 0.168, 0.021]], ['neck', ['seg', 0.05, 0.168, -0.004, 0.172, 0.02]], ['head', [-0.02, 0.17, 0.035, 0.028, 0.4]], ['bill', [-0.054, 0.15, 0.026, 0.0085, 0.9]]],
    [['tail', ['tri', -0.085, 0.085, -0.085, 0.146, -0.188, 0.166]], ['body', [0, 0.097, 0.135, 0.052, -0.03]], ['breast', [0.08, 0.096, 0.066, 0.056, 0]], ['neck', ['seg', 0.1, 0.108, 0.16, 0.08, 0.02]], ['head', [0.172, 0.07, 0.034, 0.026, -0.35]], ['bill', [0.2, 0.049, 0.024, 0.008, -0.75]]],
  ],
  front: [
    [['body', [0, 0.1, 0.076, 0.058, 0]], ['wing', [-0.058, 0.104, 0.026, 0.048, 0.1]], ['wing', [0.058, 0.104, 0.026, 0.048, -0.1]], ['breast', [0, 0.1, 0.048, 0.054, 0]], ['neck', ['seg', 0, 0.13, 0, 0.215, 0.022]], ['head', [0, 0.237, 0.03, 0.033, 0]], ['bill', [0, 0.222, 0.015, 0.012, 0]]],
    [['body', [0, 0.1, 0.076, 0.058, 0]], ['wing', [-0.058, 0.104, 0.026, 0.048, 0.1]], ['wing', [0.058, 0.104, 0.026, 0.048, -0.1]], ['breast', [0, 0.1, 0.048, 0.054, 0]], ['neck', ['seg', 0, 0.13, 0.034, 0.164, 0.02]], ['head', [0.05, 0.168, 0.03, 0.028, 0.5]], ['bill', [0.028, 0.153, 0.012, 0.008, 0.6]]],
    [['body', [0, 0.098, 0.076, 0.056, 0]], ['wing', [-0.058, 0.1, 0.026, 0.046, 0.1]], ['wing', [0.058, 0.1, 0.026, 0.046, -0.1]], ['breast', [0, 0.094, 0.048, 0.05, 0]], ['neck', ['seg', 0, 0.115, 0, 0.082, 0.02]], ['head', [0, 0.066, 0.03, 0.027, 0]], ['bill', [0, 0.05, 0.016, 0.011, 0]]],
  ],
  back: [
    [['neck', ['seg', 0, 0.135, 0, 0.215, 0.022]], ['head', [0, 0.237, 0.031, 0.033, 0]], ['body', [0, 0.1, 0.075, 0.056, 0]], ['wing', [-0.034, 0.112, 0.04, 0.05, 0.25]], ['wing', [0.034, 0.112, 0.04, 0.05, -0.25]], ['tail', ['tri', -0.024, 0.12, 0.024, 0.12, 0, 0.168]]],
    [['body', [0, 0.1, 0.075, 0.056, 0]], ['wing', [-0.034, 0.112, 0.04, 0.05, 0.25]], ['wing', [0.034, 0.112, 0.04, 0.05, -0.25]], ['tail', ['tri', -0.024, 0.12, 0.024, 0.12, 0, 0.168]], ['neck', ['seg', 0.006, 0.136, -0.026, 0.158, 0.02]], ['head', [-0.042, 0.166, 0.03, 0.026, -0.4]]],
    [['body', [0, 0.098, 0.075, 0.056, 0]], ['wing', [-0.034, 0.11, 0.04, 0.05, 0.25]], ['wing', [0.034, 0.11, 0.04, 0.05, -0.25]], ['tail', ['tri', -0.024, 0.118, 0.024, 0.118, 0, 0.172]]],
  ],
};
const FEET = [
  [['foot', ['seg', 0, 0.058, -0.004, 0.014, 0.0068]], ['web', ['tri', -0.014, 0.002, 0.05, -0.001, -0.004, 0.02]], ['web', ['tri', -0.01, 0.014, 0.048, 0.0, 0.04, 0.014]]],
  [['foot', ['seg', 0, 0.058, 0, 0.014, 0.0068]], ['web', ['tri', -0.029, 0.0, 0.029, 0.0, 0, 0.02]]],
];

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const css = (rgb, k) => `rgb(${Math.max(0, Math.min(255, Math.round(rgb[0] * k)))},${Math.max(0, Math.min(255, Math.round(rgb[1] * k)))},${Math.max(0, Math.min(255, Math.round(rgb[2] * k)))})`;
// Is (x, y) in this piece, and how far into it (0 at its edge, 1 at its middle)? And which way its form runs there.
function inside(p, x, y) {
  if (p[0] === 'seg') { const [, x0, y0, x1, y1, r] = p, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)), d = Math.hypot(x - x0 - dx * t, y - y0 - dy * t); return d < r ? { k: 1 - d / r, a: Math.atan2(dy, dx), up: (y - (y0 + dy * t)) / r } : null; }
  if (p[0] === 'tri') {
    const [, ax, ay, bx, by, cx, cy] = p, s = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
    const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay);
    if ((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)) return null;
    const mx = (ax + bx) / 2, my = (ay + by) / 2; return { k: 0.6, a: Math.atan2(cy - my, cx - mx), up: (y - (ay + by + cy) / 3) / 0.03 };
  }
  const [px, py, rx, ry, rot] = p, c = Math.cos(rot), s = Math.sin(rot), u = ((x - px) * c + (y - py) * s) / rx, v = (-(x - px) * s + (y - py) * c) / ry, r = Math.hypot(u, v);
  return r < 1 ? { k: 1 - r, a: rot + (r > 0.55 ? Math.atan2(v, u) + Math.PI / 2 : 0), up: v } : null;
}
function box(p) {
  if (p[0] === 'seg') { const [, x0, y0, x1, y1, r] = p; return [Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r]; }
  if (p[0] === 'tri') { const xs = [p[1], p[3], p[5]], ys = [p[2], p[4], p[6]]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
  const r = Math.max(p[2], p[3]); return [p[0] - r, p[1] - r, p[0] + r, p[1] + r];
}

// The sheet, a cell at a time (a generator: the build takes a few milliseconds of it a frame).
function* sheet(cols, R) {
  const c = document.createElement('canvas'); c.width = PX * COLS; c.height = PY * ROWS; const g = c.getContext('2d');
  const cell = (i, f) => { const x0 = (i % COLS) * PX, y0 = Math.floor(i / COLS) * PY; g.save(); g.beginPath(); g.rect(x0 + 3, y0 + 3, PX - 6, PY - 6); g.clip(); g.translate(x0 + PX / 2, y0 + PY - MB); g.scale(K, -K); f(); g.restore(); };
  const dab = (x, y, rx, ry, a, rgb, k) => { g.fillStyle = css(rgb, k); g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  // A piece laid in with his touches: an underlayer of broad dabs, then smaller ones along the form, light on top and
  // dark beneath; the edge left broken where the dabs run over it.
  const lay = (piece, rgb, size, { light = 0.22, dark = 0.28, n = 1 } = {}) => {
    const [x0, y0, x1, y1] = box(piece);
    for (const [s, dens, jit] of [[size * 1.5, 0.9, 0.05], [size, 1.5 * n, 0.12], [size * 0.7, 0.8 * n, 0.16]]) {
      const cnt = Math.ceil((x1 - x0) * (y1 - y0) / (s * s) * dens);
      for (let i = 0; i < cnt; i++) {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), q = inside(piece, x, y); if (!q) continue;
        if (s < size && q.k < 0.06 && R() < 0.5) continue;
        const sh = 1 + light * Math.max(0, Math.min(1, q.up)) - dark * Math.max(0, Math.min(1, -q.up)) + (R() - 0.5) * jit * 2;
        dab(x, y, s * (1.1 + 0.6 * R()), s * (0.55 + 0.25 * R()), q.a + (R() - 0.5) * 0.6, rgb, sh);
      }
    }
  };
  const stroke = (x0, y0, x1, y1, w, rgb, k = 1) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (w * 0.7))), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) { const t = i / n, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.7 * t))); dab(x0 + (x1 - x0) * t + (R() - 0.5) * w * 0.3, y0 + (y1 - y0) * t + (R() - 0.5) * w * 0.3, ww * 1.4, ww * 0.6, a, rgb, k * (0.95 + 0.1 * R())); } };
  for (let d = 0; d < N; d++) {
    const C = Object.fromEntries(Object.entries(cols[d]).map(([k, v]) => [k, hexRgb(v)])), drake = d === 0;
    for (let pose = 0; pose < 3; pose++) for (const [v, view] of [[0, 'side'], [1, 'front'], [2, 'back']]) {
      cell(d * 9 + pose * 3 + v, () => {
        if (view === 'side') g.translate(-0.016, 0);
        const P = SHAPES[view][pose], get = role => P.filter(q => q[0] === role).map(q => q[1]);
        for (const [role, piece] of P) {
          const rgb = role === 'bill' ? C.bill : role === 'head' ? C.head : role === 'neck' ? (drake ? C.head : C.body) : role === 'breast' ? (view === 'back' ? C.body : C.breast) : role === 'wing' ? C.wing : role === 'tail' ? C.tail : C.body;
          lay(piece, rgb, role === 'bill' ? 0.006 : role === 'head' || role === 'neck' ? 0.009 : 0.013, { light: role === 'bill' ? 0.3 : 0.22 });
          // (on the body: the back caught by the light from above, and the pale flank under the folded wing)
          if (role === 'body' && view === 'side') {
            const [px, py, rx, ry] = piece;
            for (let i = 0; i < 7; i++) { const t = (i + R()) / 7, x = px - rx * 0.8 + t * rx * 1.4; stroke(x - 0.018, py + ry * (0.72 - 0.1 * R()), x + 0.018, py + ry * (0.8 - 0.1 * R()), 0.008, C.back, 1.18); }
            stroke(px - rx * 0.55, py - ry * 0.2, px + rx * 0.45, py - ry * 0.32, 0.017, C.flank, 1);
            stroke(px - rx * 0.4, py - ry * 0.42, px + rx * 0.35, py - ry * 0.5, 0.01, C.flank, 1.12);
            // the folded wing: a darker band along the side, its edge caught pale, and a touch of the speculum
            stroke(px - rx * 0.75, py + ry * 0.32, px + rx * 0.25, py + ry * 0.12, 0.016, C.wing, 1);
            stroke(px - rx * 0.7, py + ry * 0.1, px + rx * 0.15, py - ry * 0.02, 0.006, C.white, 0.9);
            dab(px - rx * 0.2, py + ry * 0.22, 0.009, 0.004, 0.1, C.spec, 1);
          }
          if (role === 'breast' && view === 'front') { for (let i = 0; i < 3; i++) stroke(-0.018 + 0.018 * i, 0.125 + 0.01 * R(), -0.016 + 0.017 * i, 0.075, 0.007, C.breast, 1.22); if (drake) stroke(-0.03, 0.06, 0.03, 0.058, 0.012, C.flank, 1); }
          if (role === 'wing' && view === 'back') { const [px, py, rx, ry, rot] = piece; stroke(px, py + ry * 0.7, px + Math.sin(rot) * ry * 0.9, py - ry * 0.6, 0.006, C.white, 0.85); stroke(px - 0.004, py + ry * 0.8, px + 0.002, py + ry * 0.2, 0.008, C.back, 1.15); }
          if (role === 'head') {
            const [px, py, rx, ry] = piece;
            if (drake) dab(px - rx * 0.2, py + ry * 0.35, rx * 0.5, ry * 0.25, 0.3, C.sheen, 1);
            else if (view !== 'back') stroke(px - rx * 0.5, py + ry * 0.05, px + rx * 0.5, py + ry * 0.15, 0.005, C.white, 0.9);
            if (view === 'side' && pose !== PREEN) dab(px + rx * 0.35, py + ry * 0.2, 0.0042, 0.0042, 0, [18, 14, 10], 1);
          }
        }
        // the drake's white ring at the neck
        if (drake) for (const n of get('neck').slice(0, 1)) { if (n[0] !== 'seg') continue; const t = view === 'side' && pose === LOW ? 0.25 : 0.42, x = n[1] + (n[3] - n[1]) * t, y = n[2] + (n[4] - n[2]) * t, a = Math.atan2(n[4] - n[2], n[3] - n[1]) + Math.PI / 2; stroke(x - Math.cos(a) * n[5], y - Math.sin(a) * n[5], x + Math.cos(a) * n[5], y + Math.sin(a) * n[5], 0.0055, C.white, 1); }
      });
      yield;
    }
  }
  // the feet: an orange-ochre leg and its web, the toes drawn darker
  const ft = hexRgb(cols.foot), toe = hexRgb(cols.toe);
  for (let v = 0; v < 2; v++) {
    cell(FOOT + v, () => {
      for (const [, p] of FEET[v]) lay(p, ft, 0.0045, { light: 0.15, dark: 0.15 });
      if (v === 0) { stroke(-0.004, 0.012, 0.04, 0.002, 0.0025, toe, 1); stroke(-0.004, 0.012, 0.036, 0.01, 0.0025, toe, 1); } else for (const dx of [-0.018, 0, 0.018]) stroke(0, 0.015, dx, 0.001, 0.0025, toe, 1);
    });
    yield;
  }
  // a wet print, toes up the card: the web dark with water, its rim and the toes catching the light
  cell(PRINT, () => {
    const wet = hexRgb(cols.wet), rim = hexRgb(cols.rim), cy = CH / 2 - FLOOR, tips = [[-0.05, cy + 0.045], [0, cy + 0.062], [0.05, cy + 0.045]], heel = [0, cy - 0.05];
    // (the web between the three toes, scalloped deep between them; the toes and the heel a little wetter, catching the light)
    g.fillStyle = css(wet, 1); g.beginPath(); g.moveTo(heel[0] - 0.008, heel[1] + 0.004);
    tips.forEach(([x, y], i) => { g.lineTo(x, y); if (i < 2) { const nx = tips[i + 1][0], ny = tips[i + 1][1]; g.quadraticCurveTo((x + nx) / 2, Math.min(y, ny) - 0.034, nx, ny); } });
    g.lineTo(heel[0] + 0.008, heel[1] + 0.004); g.closePath(); g.fill();
    for (let i = 0; i < 30; i++) { const t = R(), j = Math.floor(R() * 3), [x, y] = tips[j]; dab(heel[0] + (x - heel[0]) * t + (R() - 0.5) * 0.012, heel[1] + (y - heel[1]) * t, 0.006, 0.003, R() * TAU, wet, 0.8 + 0.35 * R()); }
    for (const [x, y] of tips) stroke(heel[0], heel[1] + 0.01, x * 0.96, y - 0.004, 0.006, rim, 0.92);
    dab(heel[0], heel[1] + 0.004, 0.009, 0.007, 0, rim, 0.85);
  });
  return c;
}

// ------------------------------------------------------------------ the cards --
// One instanced card for everything. aP: where (x, y, z, in the group's space) and which way it heads; aQ: the duck's
// first cell, the pose it is leaving, the pose it is going to, and how far it has gone; aR: what it is (0 a duck, 1 a
// foot, 2 a print), its sway and its tip, and how much of it there is (a dither); aS: its size, and for a print which
// foot it is.
function material(tex) {
  const u = { uGone: { value: 0 }, tDuck: { value: tex } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.5, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aP, aQ, aR, aS;
varying vec2 vDk; varying vec4 vQ, vR; varying vec3 vV;`)
      .replace('#include <beginnormal_vertex>', `
  vec3 dC = (modelMatrix * vec4(aP.xyz, 1.0)).xyz;
  vec2 dT = cameraPosition.xz - dC.xz; float dL = length(dT); dT = dL > 1.0e-4 ? dT / dL : vec2(0.0, 1.0);
  vec2 dH = vec2(sin(aP.w), cos(aP.w));
  float dS = dot(dH, vec2(dT.y, -dT.x)), dCo = dot(dH, dT);
  vec3 objectNormal = aR.x > 1.5 ? vec3(0.0, 1.0, 0.0) : normalize(vec3(dT.x, 0.55, dT.y));`)
      .replace('#include <begin_vertex>', `
  vec3 transformed;
  vec2 q = position.xy;
  if (aR.x > 1.5) {
    // a print, lying on the floor, its toes the way it was going
    vec2 lat = vec2(dH.y, -dH.x) * aS.z;
    vec2 o = lat * q.x * aS.x + dH * q.y * aS.y;
    transformed = aP.xyz + vec3(o.x, 0.0, o.y);
  } else {
    // a card standing on its foot, square to the eye; it sways about a point low on it (a waddle, seen from in front)
    // and tips about its middle (the nose up or down, seen from the side)
    vec2 c = vec2(q.x * aS.x, (q.y + 0.5) * aS.y - ${FLOOR.toFixed(4)});
    float rot = aR.y * dCo + aR.z * dS, cr = cos(rot), sr = sin(rot);
    vec2 pv = vec2(0.0, aR.x > 0.5 ? 0.0 : 0.06);
    c = pv + mat2(cr, sr, -sr, cr) * (c - pv);
    transformed = aP.xyz + vec3(dT.y, 0.0, -dT.x) * c.x + vec3(0.0, c.y, 0.0);
  }
  vDk = position.xy + 0.5; vQ = aQ; vR = aR; vV = vec3(dS, dCo, 0.0);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D tDuck; uniform float uGone;
varying vec2 vDk; varying vec4 vQ, vR; varying vec3 vV;
float dBay(vec2 p) { vec2 b = mod(floor(p), 4.0); return (mod(b.x + b.y * 2.0, 4.0) * 4.0 + mod(b.x * 3.0 + b.y, 4.0) + 0.5) / 16.0; }`)
      .replace('#include <map_fragment>', `
  {
    // which drawing: side, or front or back, by how it stands to this eye (dissolving from one to the next); which pose
    float s = abs(vV.x), kSide = smoothstep(0.42, 0.62, s);
    bool side = dBay(gl_FragCoord.xy) < kSide;
    float pose = dBay(gl_FragCoord.xy + vec2(2.0, 1.0)) < vQ.w ? vQ.z : vQ.y;
    vec2 uv = vDk; float cell;
    if (vR.x > 1.5) cell = ${PRINT}.0;
    else {
      // (narrowed as it turns from the side, widened as it turns from the front: a turn, not a swap)
      float f = side ? mix(0.6, 1.0, smoothstep(0.42, 1.0, s)) : 1.0 + 0.45 * smoothstep(0.0, 0.62, s);
      uv.x = 0.5 + (uv.x - 0.5) / f;
      if (side && vV.x < 0.0) uv.x = 1.0 - uv.x;
      if (uv.x < 0.0 || uv.x > 1.0) discard;
      cell = vR.x > 0.5 ? ${FOOT}.0 + (side ? 0.0 : 1.0) : vQ.x + pose * 3.0 + (side ? 0.0 : (vV.y > 0.0 ? 1.0 : 2.0));
    }
    float cx = mod(cell, ${COLS}.0), cy = floor(cell / ${COLS}.0);
    vec4 tx = texture2D(tDuck, vec2((cx + uv.x) / ${COLS}.0, 1.0 - (cy + 1.0 - uv.y) / ${ROWS}.0));
    if (tx.a < 0.5) discard;
    if (dBay(gl_FragCoord.xy + vec2(1.0, 3.0)) > vR.w) discard;
    if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
    diffuseColor.rgb *= tx.rgb;
  }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb * (vR.x > 1.5 ? 0.35 : 1.0);');
  };
  m.customProgramCacheKey = () => 'escape-ducks';
  return m;
}

let _tex = null, _making = null;
async function sheetTex(pal) {
  if (_tex) return _tex;
  if (_making) return _making;
  _making = (async () => {
    const c = (h, k = 0.12) => '#' + col(pal, h, k).getHexString();
    const cols = DUCKS.map(D => Object.fromEntries(Object.entries(D).map(([k, v]) => [k, k === 'spec' || k === 'white' ? v : c(v)])));
    cols.foot = c('#b07a3a', 0.15); cols.toe = c('#6e4a24', 0.15); cols.wet = '#3c494e'; cols.rim = '#9aacb0';
    const job = sheet(cols, rng(869)); let r;
    do { const t0 = performance.now(); do r = job.next(); while (!r.done && performance.now() - t0 < 4); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done);
    const t = new THREE.CanvasTexture(r.value); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    _tex = t; return t;
  })();
  return _making;
}

// ------------------------------------------------------------------ the file --
// The way the drake has come, a point every WSTEP metres (a ring, the newest at B.wi): the others stand on it, so many
// metres back.
function wakePush(B, x, z) {
  for (let n = 0; n < 40; n++) {
    const i = B.wi, lx = B.wk[i * 2], lz = B.wk[i * 2 + 1], dx = x - lx, dz = z - lz, d = Math.hypot(dx, dz);
    if (d < WSTEP) return;
    const j = (i + 1) % NW; B.wk[j * 2] = lx + dx / d * WSTEP; B.wk[j * 2 + 1] = lz + dz / d * WSTEP; B.wi = j; B.wh = Math.min(NW - 2, B.wh + 1);
  }
}
// The point on it `arc` metres back from the drake (and whether the way has gone that far yet).
function wakeAt(B, x, z, arc, out) {
  const i0 = B.wi, lx = B.wk[i0 * 2], lz = B.wk[i0 * 2 + 1], head = Math.hypot(x - lx, z - lz);
  if (arc <= head) { const t = arc / (head || 1); out.x = x + (lx - x) * t; out.z = z + (lz - z) * t; out.ok = true; return out; }
  const s = (arc - head) / WSTEP, k = Math.floor(s), f = s - k;
  if (k + 1 > B.wh) { const j = (i0 - B.wh + NW) % NW; out.x = B.wk[j * 2]; out.z = B.wk[j * 2 + 1]; out.ok = false; return out; }
  const a = (i0 - k + NW) % NW, b = (i0 - k - 1 + NW) % NW;
  out.x = B.wk[a * 2] + (B.wk[b * 2] - B.wk[a * 2]) * f; out.z = B.wk[a * 2 + 1] + (B.wk[b * 2 + 1] - B.wk[a * 2 + 1]) * f; out.ok = true; return out;
}
// The way laid fresh behind the drake, straight back as far as the floor is clear (out of its picture: to the wall's foot).
function wakeReset(B, E, g) {
  const bx = -Math.sin(E.yaw), bz = -Math.cos(E.yaw); let n = 0;
  for (let i = 1; i * WSTEP <= GAP * (N - 1) + LAG; i++) { const x = E.x + bx * i * WSTEP, z = E.z + bz * i * WSTEP; if (g && clearAt(g, x, z) < 0.12) break; n = i; }
  for (let i = 0; i <= n; i++) { const j = (NW - i) % NW; B.wk[j * 2] = E.x + bx * i * WSTEP; B.wk[j * 2 + 1] = E.z + bz * i * WSTEP; }
  B.wi = 0; B.wh = n; B.lx = E.x; B.lz = E.z;
}

const _o = { x: 0, z: 0, ok: false }, _o2 = { x: 0, z: 0, ok: false };

escapeFor(869, {
  name: 'the ducks', tag: 'DUCKS',
  line: 'Three ducks are out.',
  back: 'The ducks are home.',
  avoid: ['G212'],      // (the Resurrection, the Crucifixion and the Calvary hang in 212, next door: they keep out of it)
  count: N, speed: 0.26, herd: 0.5, radius: 1.4, height: 0.3, need: 0.45, rest: [4, 9], react: 'off', hold: 2.6, chips: 35,
  colors: ['#6f6a5c', '#b2ad98', '#1f2a22', '#4f3f2b', '#86724e', '#58462f', '#6b4a36', '#b79a4c', '#ddd7c2'],
  // his loaded touch, short, any way
  mark: { cell: CELL.dab, w: [0.016, 0.026], long: [1.3, 1.8], turn: 0, jit: 1.0 },
  parts(E) { const B = E.build, out = []; if (B && B.d) for (const d of B.d) if (d.k > 0.5 && d.j < E.n) out.push({ x: d.x, y: E.y + 0.11, z: d.z, r: 0.13, ry: 0.08 }); return out.length ? out : null; },

  // Somewhere it would rather go: the water another escapee has left on this floor, if any is out near enough.
  where(E, k) {
    const F = k.G.escapes; if (!F || !F.list0) return null;
    for (const W of F.list0) {
      if (!WET.includes(W.id) || W.state !== 'out' || Math.abs(W.y - E.y) > 0.1) continue;
      const back = 0.9 + Math.random() * 0.8;      // (where it has just been: behind it, where the floor is wet)
      return { x: W.x - Math.sin(W.yaw) * back, z: W.z - Math.cos(W.yaw) * back };
    }
    return null;
  },

  async build(E, L, { group, pal, k }) {
    const B = E.build, tex = await sheetTex(pal);
    const geo = new THREE.PlaneGeometry(1, 1);
    const at = name => { const a = new THREE.InstancedBufferAttribute(new Float32Array(NI * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
    B.aP = at('aP'); B.aQ = at('aQ'); B.aR = at('aR'); B.aS = at('aS');
    const mesh = B.mesh = new THREE.InstancedMesh(geo, material(tex), NI);
    mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 5;
    group.add(mesh);
    B.R = rng(869 + Math.floor(Math.random() * 1000));
    B.wk = new Float32Array(NW * 2); B.wi = 0; B.wh = 0; wakeReset(B, E, E.grid || (k.G.escapes && k.G.escapes._grid ? k.G.escapes._grid(E) : null));
    B.lag = 0; B.walked = 0; B.preenAt = 8 + B.R() * 8; B.preen = 0; B.scut = false; B.loose = 0; B.ax = 0; B.az = 1; B.lit = 0;
    B.d = Array.from({ length: N }, (_, j) => {
      const p = j ? wakeAt(B, E.x, E.z, GAP * j, _o) : { x: E.x, z: E.z, ok: true };
      return { j, x: p.x, z: p.z, yaw: E.yaw, v: 0, go: 0, ph: 0, pl: 0, k: j && !p.ok ? 0 : 1, on: true, pa: UP, pb: UP, pk: 1, want: UP, ii: Math.floor(B.R() * IDLE.length), it: B.R() * 2, wag: 0, dab: 0, turn: 0, bob: 0,
        sx: 0, sz: 0, prints: new Float32Array(NP * 5), pn: 0, pc: 0 };
    });
  },

  onPlace(E) { const B = E.build; if (!B || !B.wk) return; wakeReset(B, E, E.grid); B.lag = 0; B.preen = 0; B.scut = false; for (const d of B.d) { const p = d.j ? wakeAt(B, E.x, E.z, GAP * d.j, _o) : { x: E.x, z: E.z, ok: true }; d.x = p.x; d.z = p.z; d.on = true; d.k = 1; } },

  pose(E, dt, k) {
    const B = E.build, calm = E.calm, t = E.t, R = B.R, going = E.state === 'going', g = E.grid;
    const V = k.G.vehicle, tx = V ? V.pos.x : 1e9, tz = V ? V.pos.z : 1e9;
    wakePush(B, E.x, E.z); const adv = Math.hypot(E.x - B.lx, E.z - B.lz); B.lx = E.x; B.lz = E.z;      // (how far the drake has come this frame)
    // ---- what breaks the line: a robot's lamp on them, or the toy in front of the drake
    const lit = E.lit > 0.02 && E.by, hx = Math.sin(E.yaw), hz = Math.cos(E.yaw), dtx = tx - E.x, dtz = tz - E.z, dToy = Math.hypot(dtx, dtz);
    const ahead = !E.led && dToy < 3.2 && (dtx * hx + dtz * hz) / (dToy || 1) > 0.35;
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    const breakNow = !going && (lit || ahead);
    if (breakNow && B.loose < 0.5) {      // (away from what broke it, the way it was then)
      const fx = lit ? E.by.x : tx, fz = lit ? E.by.z : tz, d = Math.hypot(E.x - fx, E.z - fz) || 1; B.ax = (E.x - fx) / d; B.az = (E.z - fz) / d;
    }
    B.loose = breakNow ? 1 : Math.max(0, B.loose - dt * (E.v > 0.05 ? 0.6 : 0.15));      // (it forms again as the drake sets off)
    // ---- the last one: now and then it stops to preen while the others walk on, and then scuttles after them
    const last = B.d[N - 1];
    if (B.preen > 0) { B.preen -= dt; B.lag = Math.min(LAG, B.lag + adv); if (B.preen <= 0) B.scut = true; }
    else if (B.scut) { const vs = calm ? 0.42 : 0.62; B.lag = Math.max(0, B.lag - Math.max(0, vs * dt - adv)); if (B.lag <= 0.005) B.scut = false; }
    else if (E.v > 0.05 && !E.led && B.loose < 0.01 && last.on && E.n >= N) { B.walked += adv; if (B.walked > B.preenAt) { B.walked = 0; B.preenAt = 2.5 + R() * 3; B.preen = 2.2 + R() * 1.2; } }
    if (E.led || B.loose > 0.01) { if (B.preen > 0) { B.preen = 0; B.scut = B.lag > 0.005; } }
    // ---- each duck
    let ni = 0;
    const P = B.aP.array, Q = B.aQ.array, Rr = B.aR.array, S = B.aS.array, sc = E.group ? E.group.scale.x || 1 : 1;
    for (const d of B.d) {
      const j = d.j, show = j < E.n;
      const ox = d.x, oz = d.z;
      // where it should be: the drake where the escapee is; the others on the file, or, broken, beside the drake
      let wx = E.x, wz = E.z, file = true;
      if (j) {
        const p = wakeAt(B, E.x, E.z, GAP * j + (j === N - 1 ? B.lag : 0), _o);
        wx = p.x; wz = p.z;
        if (!p.ok && d.k < 0.01) { d.x = wx; d.z = wz; }      // (still under its frame: it comes out when the way is long enough)
        d.k = Math.min(1, d.k + (p.ok ? dt / 0.5 : 0));
        if (B.loose > 0.01) {
          const lx = -B.az, lz = B.ax, side = j === 1 ? 1 : -1, ex = E.x + lx * side * (0.42 + 0.1 * j) + B.ax * (0.05 - 0.22 * j), ez = E.z + lz * side * (0.42 + 0.1 * j) + B.az * (0.05 - 0.22 * j);
          if (!g || clearAt(g, ex, ez) > 0.16) { wx = ex; wz = ez; file = false; }
        }
        // a duck the toy comes close to steps aside from it
        const ax = d.x - tx, az = d.z - tz, da = Math.hypot(ax, az);
        const push = sm((0.8 - da) / 0.35) * (E.led ? 0.4 : 1);
        d.sx += ((push > 0 ? ax / (da || 1) * 0.35 * push : 0) - d.sx) * Math.min(1, dt * 3); d.sz += ((push > 0 ? az / (da || 1) * 0.35 * push : 0) - d.sz) * Math.min(1, dt * 3);
        if (Math.abs(d.sx) + Math.abs(d.sz) > 0.01 && (!g || clearAt(g, wx + d.sx, wz + d.sz) > 0.14)) { wx += d.sx; wz += d.sz; file = false; }
        // on the file it is the file; off it, it walks to where it should be, never faster than a duck goes
        if (file && d.on) { d.x = wx; d.z = wz; }
        else {
          const ddx = wx - d.x, ddz = wz - d.z, dd = Math.hypot(ddx, ddz), vmax = (calm ? 0.4 : 0.58) * (B.loose > 0.5 ? 0.9 : 1);
          if (dd > 1e-4) { const st = Math.min(dd, vmax * dt); d.x += ddx / dd * st; d.z += ddz / dd * st; }
          d.on = file && dd < 0.04;
        }
      } else { d.x = E.x; d.z = E.z; d.k = 1; }
      // its pace, and which way it heads
      const mv = Math.hypot(d.x - ox, d.z - oz), v = going ? 0 : mv / Math.max(dt, 1e-3);
      d.v += (v - d.v) * Math.min(1, dt * 8);
      const moving = d.v > 0.04;
      d.go += ((moving ? 1 : 0) - d.go) * Math.min(1, dt * 5); const go = sm(d.go);
      let want = d.yaw;
      if (moving && mv > 1e-5) want = j === 0 ? E.yaw : Math.atan2(d.x - ox, d.z - oz);
      else if (IDLE[d.ii][2] === 'turn' && !going) { if (d.it < 0.05) d.turn = (R() < 0.5 ? -1 : 1) * (0.5 + 0.5 * R()); want = d.yaw + d.turn * Math.min(1, dt * 0.8); }
      // never at the player: standing with the toy where its bill points, it turns aside (slowly). (Going, it faces the
      // way it goes, and that is never at the toy: the drake stops for the toy in its way, and the file breaks.)
      const ty = Math.atan2(tx - d.x, tz - d.z), off = wrap(ty - want), dt2 = Math.hypot(tx - d.x, tz - d.z);
      if (!moving && dt2 < 5 && Math.abs(off) < 0.95) want = ty - (off >= 0 ? 1 : -1) * 1.25;
      if (B.loose > 0.5 && !moving) { const aw = Math.atan2(B.ax, B.az); if (Math.abs(wrap(aw - want)) > 1.4) want = aw + (wrap(want - aw) > 0 ? 1.2 : -1.2); }
      d.yaw += wrap(want - d.yaw) * Math.min(1, dt * (moving ? 6 : 1.6));
      // what it is doing: walking (the last, scuttling, head down; in a lamp, head up); preening; stopped, one small
      // thing after another
      const still = !moving && !going;
      if (still && B.lit < 0.05) { d.it += dt; if (d.it > IDLE[d.ii][1]) { d.ii = (d.ii + 1 + (R() < 0.3 ? 1 : 0)) % IDLE.length; d.it = 0; } }
      else if (d.it > 0) d.it = 0;
      const idle = IDLE[d.ii];
      d.want = going || B.lit > 0.05 ? UP : (j === N - 1 && B.preen > 0) ? PREEN : (j === N - 1 && B.scut && moving) ? LOW : still ? idle[0] : UP;
      if (d.want !== d.pb && d.pk >= 1) { d.pa = d.pb; d.pb = d.want; d.pk = 0; }
      d.pk = Math.min(1, d.pk + dt / 0.24);
      // its feet: a step every STEP of the way; the sway of a waddle, and a bob
      d.ph += d.v * dt / STEP;
      const pl = Math.floor(d.ph), stp = d.ph - pl, sway = (calm ? 0.06 : 0.13) * go * Math.sin(d.ph * Math.PI);
      d.wag += (((still && idle[2] === 'wag' && d.it < 1.2) ? 1 : 0) - d.wag) * Math.min(1, dt * 6);
      d.dab += (((still && idle[2] === 'dabble' && d.pb === LOW) ? 1 : 0) - d.dab) * Math.min(1, dt * 3);
      const tip = d.wag * (calm ? 0.04 : 0.09) * Math.sin(t * (calm ? 7 : 15)) + d.dab * 0.05 * Math.sin(t * (calm ? 2.5 : 5)) - 0.05 * go * (d.pb === LOW ? 1 : 0);
      const bob = 0.005 * go * Math.abs(Math.sin(d.ph * Math.PI)) - d.dab * 0.004 * (1 + Math.sin(t * (calm ? 2.5 : 5)));
      const yh = Math.sin(d.yaw), yc = Math.cos(d.yaw), k1 = show ? d.k : 0, gx = (d.x - E.x) / sc, gz = (d.z - E.z) / sc;
      // (the body)
      let o = ni * 4; P[o] = gx; P[o + 1] = Math.max(0, bob); P[o + 2] = gz; P[o + 3] = d.yaw; Q[o] = j * 9; Q[o + 1] = d.pa; Q[o + 2] = d.pb; Q[o + 3] = sm(d.pk);
      Rr[o] = 0; Rr[o + 1] = sway; Rr[o + 2] = tip; Rr[o + 3] = k1; S[o] = CW * k1; S[o + 1] = CH * k1; S[o + 2] = 1; S[o + 3] = 0; ni++;
      // (the feet: the one swinging forward lifted, the other planted and going back under it)
      for (let f = 0; f < 2; f++) {
        const sw = (pl % 2) === f, u = sw ? stp : 0, fwd = go * STEP * (sw ? -0.5 + u : 0.5 - stp), lift = sw ? go * 0.014 * Math.sin(Math.PI * u) : 0, lat = (f ? 1 : -1) * 0.034;
        o = ni * 4; P[o] = gx + (yh * fwd + yc * lat) / sc; P[o + 1] = lift; P[o + 2] = gz + (yc * fwd - yh * lat) / sc; P[o + 3] = d.yaw; Q[o] = 0; Q[o + 1] = 0; Q[o + 2] = 0; Q[o + 3] = 0;
        Rr[o] = 1; Rr[o + 1] = 0; Rr[o + 2] = 0; Rr[o + 3] = k1; S[o] = CW * k1; S[o + 1] = CH * k1; S[o + 2] = 1; S[o + 3] = 0; ni++;
      }
      // a wet print where a foot comes down
      if (pl !== d.pl) {
        if (show && moving && d.k > 0.9 && !going) {
          const f = pl % 2, lat = (f ? -1 : 1) * 0.034, i = d.pc % NP, q = d.prints;
          q[i * 5] = d.x + yh * STEP * 0.5 + yc * lat; q[i * 5 + 1] = d.z + yc * STEP * 0.5 - yh * lat; q[i * 5 + 2] = d.yaw + (R() - 0.5) * 0.25; q[i * 5 + 3] = t; q[i * 5 + 4] = f ? -1 : 1;
          d.pc++; d.pn = Math.min(NP, d.pn + 1);
        }
        d.pl = pl;
      }
    }
    // ---- the prints: they dry (in time, and the oldest of each duck's as new ones come)
    const LIFE = 24, gone = 1 - sm(E.gone * 1.4);
    for (const d of B.d) {
      const q = d.prints;
      for (let n = 0; n < d.pn; n++) {
        const i = (d.pc - d.pn + n) % NP, age = t - q[i * 5 + 3];
        const a = Math.min(1, age / 0.15) * (1 - sm((age - LIFE * 0.55) / (LIFE * 0.45))) * Math.min(1, (n + 1 + NP - d.pn) / 16) * gone;
        if (a <= 0.02) continue;
        const o = ni * 4; P[o] = (q[i * 5] - E.x) / sc; P[o + 1] = 0.008; P[o + 2] = (q[i * 5 + 1] - E.z) / sc; P[o + 3] = q[i * 5 + 2];
        Q[o] = 0; Q[o + 1] = 0; Q[o + 2] = 0; Q[o + 3] = 0; Rr[o] = 2; Rr[o + 1] = 0; Rr[o + 2] = 0; Rr[o + 3] = Math.min(0.94, a);
        S[o] = CW * 0.5 / sc; S[o + 1] = CH * 0.5 / sc; S[o + 2] = q[i * 5 + 4]; S[o + 3] = 0; ni++;
      }
    }
    B.mesh.count = ni;
    B.aP.needsUpdate = B.aQ.needsUpdate = B.aR.needsUpdate = B.aS.needsUpdate = true;
  },

  // The show, while they are out: the mill builds and turns, the water comes and goes, and the pond is empty.
  hide(L, S) { if (S.parts) for (let i = 3; i < 6; i++) S.parts[i].makeScale(0, 0, 0); },

  // now and then one of them talks to itself, low: two or three soft quacks (never in a lamp)
  voice(E, k, vol) {
    if (E.lit > 0.02 || Math.random() < 0.35) return;
    const n = 1 + Math.floor(Math.random() * 3), f = 300 + Math.random() * 60, a = E.calm ? 0.04 : 0.012;
    for (let i = 0; i < n; i++) { k.synth.note(f, 0.13, { type: 'sawtooth', vol: 0.0035 * vol, at: i * 0.19, attack: a, to: f * 0.78 }); k.synth.note(f * 2.02, 0.1, { type: 'square', vol: 0.0016 * vol, at: i * 0.19 + 0.01, attack: a, to: f * 1.5 }); }
  },
});
