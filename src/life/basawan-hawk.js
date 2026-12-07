// The hawk of the Akbarnama page in Gallery 141 (src/life/76816-young-emperor-akbar.js), and the camp's cloth wall it
// comes down on; the same hawk is what gets out (src/escape/hawk.js).
//
// It is drawn as the page draws it, in his opaque colour: flat, unmodelled, with a fine warm dark line round every form
// and every feather. Measured off the bird in the picture, a goshawk on the falconer's yellow glove: a grey-brown back
// and wings whose coverts have paler edges, long flight feathers barred darker, a long barred tail with a pale tip, a
// pale breast finely barred in grey, white feathered thighs, a grey-brown head with a darker crown and a pale stripe
// over the eye, an orange-yellow eye, a dark hooked bill with a yellow cere, yellow feet with black claws; and at its
// legs a falconer's bell. Every part of it is a flat card painted once on a canvas (a sheet of his paint), the way he
// painted it: the wings are true flat planes that beat and fold; the body, the tail, the head and the legs are cards
// that turn about their own length to face the eye, each painted from above, from the side and from below, and the eye
// sees whichever of those it is looking from, eased from one to the next (never switched). The body has a second set,
// with the wings folded over it, for the bird at rest. One mesh, one draw call, about thirty triangles.
//
// The cloth wall (a qanat, the screens of a Mughal camp, as at the foot of the page): white cloth printed with his
// flowering plants in arched panels, a dark red band at the top and the foot, a frieze of small red and blue flowers,
// hung between gilt poles whose tops are his stacked gold beads. It is the second sheet and the second mesh.
import * as THREE from 'three';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2;
export const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ---------------------------------------------------------------- his colours
// (sampled from the page by eye and by the picture's own pixels: the hawk, the glove's yellow, the cloth wall)
export const HC = {
  ink: '#4a3b33', inkSoft: '#6d5a4e',
  back: '#9d948b', backLo: '#887e76', backHi: '#b4aba1', edge: '#d3cbc0',
  quill: '#8e837b', bar: '#6c615b', quillHi: '#b2a89d',
  breast: '#e1dad1', breastLo: '#d0c8be', barring: '#a1968f',
  white: '#ece7df', whiteLo: '#d6cfc4',
  head: '#857a71', crown: '#655a53', brow: '#d9d1c6', cheek: '#6a5e56',
  iris: '#e0a12e', pupil: '#231b17', bill: '#3d3a3c', billHi: '#6b6668', cere: '#d1ae55',
  leg: '#d8a43c', legLo: '#b3812a', claw: '#211915',
  gold: '#c9a24c', goldHi: '#ecd48c', goldLo: '#8d6a2c',
  under: '#e2dbd2', underLo: '#cfc6bb',
};
export const QC = {
  cloth: '#efe7d8', clothLo: '#e2d8c6', band: '#8a3f2e', bandLo: '#6c2e22', bandHi: '#b0684e',
  arch: '#c2603e', archLo: '#a24c32', red: '#cf4a36', redLo: '#a83528', blue: '#4f72b4', blueLo: '#3a5690',
  leaf: '#7e9a64', leafLo: '#5f7a4a', stem: '#6f8a58', yellow: '#e2b648', ink: '#5a3a2c',
  gold: '#cfa64e', goldHi: '#eed993', goldLo: '#8a652a', goldInk: '#6a4b22',
};

// ---------------------------------------------------------------- the hawk's sheet
// Its cells, in the sheet's design pixels (1024 wide; drawn at half on a phone). Body cells run tail to head along x
// (the head at the right), the back at the top; the folded set lies exactly one row (FOLD_DY) below the open set.
export const HW = 1024, HH = 704;
export const FOLD_DY = 160;
export const CELLS = {
  sideO: [0, 0, 256, 160], dorsO: [256, 0, 256, 160], ventO: [512, 0, 256, 160],
  sideF: [0, 160, 256, 160], dorsF: [256, 160, 256, 160], ventF: [512, 160, 256, 160],
  tailT: [768, 0, 192, 128], tailU: [768, 160, 192, 128], tailS: [768, 320, 192, 64],
  armT: [0, 320, 256, 160], armU: [256, 320, 256, 160], handT: [512, 320, 256, 160], handU: [0, 480, 256, 160],
  headS: [256, 480, 128, 128], headF: [384, 480, 128, 128], headB: [512, 480, 128, 128],
  leg: [640, 480, 64, 192],
};

// the painter's line: a fine warm dark stroke round every form
function line(g, w = 1.4, c = HC.ink) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function fill(g, c) { g.fillStyle = c; g.fill(); }
function poly(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
// a smooth closed outline through points (Catmull-Rom as Béziers)
function smooth(g, pts, close = true) {
  const n = pts.length, P = i => pts[close ? (i + n) % n : clamp(i, 0, n - 1)];
  g.beginPath(); g.moveTo(P(0)[0], P(0)[1]);
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) g.closePath();
}

// One feather: a blade from its root (x0, y0) to its tip (x1, y1), w wide at its widest: narrow at the root, rounded at
// the tip (narrow: the tip drawn in, as the long primaries' fingers are). Barred across with n fine darker bars, as he
// barred them, a little darker at its tip; its shaft a fine line; a fine line round it.
function feather(g, x0, y0, x1, y1, w, { col = HC.quill, bars = 0, barCol = HC.bar, barA = 0.4, tipCol = null, edgeCol = null, lineW = 0.85, lineCol = HC.ink, narrow = 0, R = null, vane = 0 } = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const P = (s, t) => [x0 + ux * s * L + nx * t * w / 2, y0 + uy * s * L + ny * t * w / 2];
  // its half-width along it: (side 1 and side -1 can differ: vane > 0 narrows the leading side)
  const hw = (s, side) => { const base = 0.45 + 0.55 * Math.sin(Math.min(1, s * 2.2) * Math.PI / 2); const tip = s > 0.7 ? 1 - narrow * sm((s - 0.7) / 0.3) * 0.55 : 1; return base * tip * (side > 0 ? 1 - vane : 1); };
  const out = [];
  for (let i = 0; i <= 10; i++) { const s = i / 10 * 0.9; out.push(P(s, hw(s, 1))); }
  for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI, s = 0.9 + 0.1 * Math.sin(a); out.push(P(s, Math.cos(a) * hw(0.9, Math.cos(a) > 0 ? 1 : -1))); }
  for (let i = 10; i >= 0; i--) { const s = i / 10 * 0.9; out.push(P(s, -hw(s, -1))); }
  smooth(g, out); fill(g, col);
  g.save(); smooth(g, out); g.clip();
  g.globalAlpha = barA;
  if (bars) for (let b = 0; b < bars; b++) {
    const s = 0.16 + 0.76 * (b + 0.5) / bars + (R ? (R() - 0.5) * 0.03 : 0), bw = 0.022 + 0.012 * (R ? R() : 0.5);
    const a = P(s, -1.3), c = P(s + 0.035, 0), d = P(s, 1.3), a2 = P(s + bw, 1.3), c2 = P(s + bw + 0.035, 0), d2 = P(s + bw, -1.3);
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], d[0], d[1]); g.lineTo(a2[0], a2[1]); g.quadraticCurveTo(c2[0], c2[1], d2[0], d2[1]); g.closePath(); fill(g, barCol);
  }
  g.globalAlpha = 1;
  if (tipCol) { g.globalAlpha = 0.7; const a = P(0.86, -1.3), b = P(0.86, 1.3), c = P(1.05, 1.3), d = P(1.05, -1.3); poly(g, [a, b, c, d]); fill(g, tipCol); g.globalAlpha = 1; }
  if (edgeCol) { smooth(g, out); g.lineWidth = Math.max(1.2, w * 0.16); g.strokeStyle = edgeCol; g.stroke(); }
  g.restore();
  const s0 = P(0.02, 0), s1 = P(0.88, 0.04); g.beginPath(); g.moveTo(s0[0], s0[1]); g.lineTo(s1[0], s1[1]); line(g, lineW * 0.5, HC.inkSoft);
  smooth(g, out); line(g, lineW, lineCol);
}
// A covert: one small rounded feather of a row, its round end toward angle a; a darker streak down its middle, a pale
// edge round its end, and his fine line round that.
function covert(g, x, y, r, a, col = HC.back, edge = HC.edge, R = null) {
  const ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v], e = 0.72 + (R ? R() * 0.12 : 0.06);
  const pts = [P(-r * 1.6, -r * e)];
  for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI; pts.push(P(Math.sin(t) * r, -Math.cos(t) * r * e)); }
  pts.push(P(-r * 1.6, r * e));
  smooth(g, pts, false); g.closePath(); fill(g, col);
  // the shaft streak
  g.beginPath(); const s0 = P(-r * 1.2, 0), s1 = P(r * 0.55, 0); g.moveTo(s0[0], s0[1]); g.lineTo(s1[0], s1[1]); g.globalAlpha = 0.35; line(g, r * 0.28, HC.backLo); g.globalAlpha = 1;
  // pale edge, then the fine line, round the rounded end only
  const arc = (k) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI, p = P(Math.sin(t) * r * k, -Math.cos(t) * r * e * k); if (!i) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); } };
  arc(0.86); line(g, r * 0.26, edge);
  arc(1); line(g, 0.6, HC.ink);
}
// Rows of coverts along polylines [[x, y], ...], each scale pointing a; drawn from the last row to the first (so the
// first row lies over the rest, as the rows of a wing do).
function covertRows(g, rows, R) {
  for (let k = rows.length - 1; k >= 0; k--) {
    const { pts, r, a, col, edge, gap = 1.45 } = rows[k];
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay);
      for (; acc < l; acc += r * gap * (0.9 + 0.2 * R())) { const f = acc / l, rr = r * (0.88 + 0.24 * R()); covert(g, ax + (bx - ax) * f + (R() - 0.5) * r * 0.3, ay + (by - ay) * f + (R() - 0.5) * r * 0.3, rr, a + (R() - 0.5) * 0.2, typeof col === 'function' ? col(R) : col, edge, R); }
      acc -= l;
    }
  }
}
const backCol = R => [HC.back, HC.back, HC.backHi, HC.backLo][Math.floor(R() * 4)];
// His fine grey barring of a breast: rows of short, slightly curved strokes across a form. The rows run along x (the
// body's length, in the body cells) every `step`; each stroke runs across (along y) `len` long.
function barring(g, x0, x1, y0, y1, step, R, { col = HC.barring, w = 0.8, len = 7, alpha = 0.75 } = {}) {
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.globalAlpha = alpha;
  for (let x = x0; x <= x1; x += step * (0.9 + 0.2 * R())) {
    for (let y = y0 + R() * len; y <= y1; y += len * (1.25 + 0.6 * R())) {
      const l = len * (0.55 + 0.45 * R()), j = (R() - 0.5) * step * 0.25;
      g.beginPath(); g.moveTo(x + j, y); g.quadraticCurveTo(x + j - step * 0.22, y + l / 2, x + j, y + l); g.stroke();
    }
  }
  g.globalAlpha = 1;
}

// ---- the body, from the side (head to the right, back at the top). Open: as it flies (the wings are cards of their
// own); folded: as it sits, the near wing over its flank and its long primaries over the base of the tail.
const SIDE_BODY = [[30, 82], [52, 66], [96, 54], [150, 46], [196, 44], [226, 50], [244, 64], [248, 84], [240, 104], [224, 120], [196, 132], [150, 138], [104, 134], [70, 122], [44, 104]];
function bodySide(g, R, folded) {
  smooth(g, SIDE_BODY); fill(g, HC.breast);
  g.save(); smooth(g, SIDE_BODY); g.clip();
  // the back: grey-brown over the top, down to the flank, in rows of small feathers
  smooth(g, [[20, 40], [250, 30], [252, 72], [210, 80], [150, 84], [90, 90], [40, 96], [10, 92]]); fill(g, HC.back);
  covertRows(g, [
    { pts: [[236, 62], [180, 58], [120, 64], [60, 76]], r: 7, a: Math.PI + 0.15, col: backCol, edge: HC.edge },
    { pts: [[232, 48], [170, 44], [110, 50], [50, 62]], r: 7.5, a: Math.PI + 0.1, col: backCol, edge: HC.edge },
  ], R);
  barring(g, 70, 238, 88, 138, 5.5, R);
  // the thigh, barred like the breast
  smooth(g, [[80, 110], [124, 104], [152, 120], [146, 140], [96, 142], [70, 128]]); fill(g, HC.breastLo);
  barring(g, 82, 148, 108, 142, 4.5, R, { len: 5, col: HC.barring });
  smooth(g, [[80, 110], [124, 104], [152, 120], [146, 140], [96, 142], [70, 128]]); line(g, 0.7, HC.inkSoft);
  g.restore();
  smooth(g, SIDE_BODY); line(g, 1.3);
  if (folded) wingFolded(g, R);
}
function wingFolded(g, R) {
  // the folded wing, from the shoulder back past the rump, along the flank; its long primaries crossing the tail's root
  const W = [[204, 48], [226, 58], [230, 76], [214, 96], [180, 108], [130, 112], [80, 108], [34, 98], [4, 90], [2, 84], [20, 78], [70, 66], [130, 54], [178, 46]];
  smooth(g, W); fill(g, HC.back);
  g.save(); smooth(g, W); g.clip();
  for (let i = 0; i < 6; i++) feather(g, 160 - i * 6, 84 + i * 2, 4 + i * 10, 88 - i * 1.2, 13, { col: i % 2 ? HC.quill : HC.backLo, bars: 6, R, narrow: 0.4, tipCol: HC.bar });
  for (let i = 0; i < 7; i++) feather(g, 206 - i * 10, 70 + i * 3, 96 - i * 6, 104 - i * 1, 20, { col: i % 2 ? HC.quill : HC.backLo, bars: 4, R, edgeCol: HC.quillHi });
  covertRows(g, [
    { pts: [[222, 62], [190, 62], [150, 68], [118, 76]], r: 8, a: Math.PI + 0.25, col: backCol, edge: HC.edge },
    { pts: [[222, 52], [180, 52], [140, 58]], r: 7, a: Math.PI + 0.2, col: backCol, edge: HC.edge },
  ], R);
  g.restore();
  smooth(g, W); line(g, 1.3);
}

// ---- the body from above (back) and from below (breast): drawn symmetric about its middle (y 80), so it reads the
// same from either side.
function half(g, draw) { draw(); g.save(); g.translate(0, 160); g.scale(1, -1); draw(); g.restore(); }
function bodyDorsal(g, R, folded) {
  const O = [[28, 80], [36, 64], [70, 54], [130, 42], [190, 38], [226, 46], [246, 62], [250, 80], [246, 98], [226, 114], [190, 122], [130, 118], [70, 106], [36, 96]];
  smooth(g, O); fill(g, HC.back);
  g.save(); smooth(g, O); g.clip();
  half(g, () => { covertRows(g, [
    { pts: [[236, 74], [180, 70], [120, 72], [70, 76]], r: 7, a: Math.PI, col: backCol, edge: HC.edge },
    { pts: [[232, 58], [170, 52], [110, 58], [60, 66]], r: 7.5, a: Math.PI + 0.12, col: backCol, edge: HC.edge },
  ], rng(17)); });
  smooth(g, [[22, 80], [40, 68], [70, 64], [84, 80], [70, 96], [40, 92]]); fill(g, HC.backHi);
  g.restore();
  smooth(g, O); line(g, 1.3);
  if (folded) {
    half(g, () => {
      const W = [[214, 40], [236, 56], [232, 72], [200, 78], [140, 80], [80, 80], [30, 80], [4, 80], [6, 72], [40, 60], [100, 46], [160, 38]];
      smooth(g, W); fill(g, HC.back);
      g.save(); smooth(g, W); g.clip();
      const Q = rng(23);
      for (let i = 0; i < 6; i++) feather(g, 156 - i * 6, 68 + i * 1.5, 6 + i * 9, 77 - i * 0.6, 12, { col: i % 2 ? HC.quill : HC.backLo, bars: 6, R: Q, narrow: 0.4, tipCol: HC.bar });
      covertRows(g, [
        { pts: [[224, 56], [180, 56], [140, 62]], r: 8, a: Math.PI + 0.2, col: backCol, edge: HC.edge },
        { pts: [[224, 46], [176, 44], [130, 50]], r: 7, a: Math.PI + 0.15, col: backCol, edge: HC.edge },
      ], Q);
      g.restore(); smooth(g, W); line(g, 1.2);
    });
  }
  void R;
}
function bodyVentral(g, R, folded) {
  const O = folded
    ? [[30, 80], [40, 60], [80, 42], [140, 32], [196, 34], [232, 48], [248, 66], [250, 80], [248, 94], [232, 112], [196, 126], [140, 128], [80, 118], [40, 100]]
    : [[30, 80], [40, 62], [80, 48], [140, 38], [196, 38], [232, 50], [248, 66], [250, 80], [248, 94], [232, 110], [196, 122], [140, 122], [80, 112], [40, 98]];
  smooth(g, O); fill(g, HC.breast);
  g.save(); smooth(g, O); g.clip();
  // the flanks a little greyer at the edge
  half(g, () => { smooth(g, [[60, 40], [150, 24], [230, 36], [250, 60], [200, 54], [140, 50], [80, 58]]); fill(g, HC.breastLo); });
  barring(g, 66, 240, 30, 130, 5.2, rng(31));
  // the thighs, barred, and the white feathers under the tail
  half(g, () => { smooth(g, [[44, 80], [58, 58], [94, 54], [116, 64], [108, 80]]); fill(g, HC.breast); });
  barring(g, 50, 112, 50, 110, 4.2, rng(37), { len: 5 });
  smooth(g, [[22, 80], [30, 68], [48, 66], [54, 80], [48, 94], [30, 92]]); fill(g, HC.white);
  g.restore();
  smooth(g, O); line(g, 1.3);
  if (folded) {
    // the folded wings' edges either side of the breast, their long primaries crossing below
    half(g, () => {
      const W = [[222, 40], [238, 50], [222, 52], [180, 46], [120, 48], [60, 58], [20, 72], [2, 78], [4, 70], [30, 56], [90, 38], [160, 28], [200, 30]];
      smooth(g, W); fill(g, HC.backLo);
      g.save(); smooth(g, W); g.clip(); const Q3 = rng(41);
      for (let i = 0; i < 5; i++) feather(g, 130 - i * 10, 44 + i * 3, 4 + i * 7, 72 - i * 2, 9, { col: i % 2 ? HC.quill : HC.backLo, bars: 5, R: Q3, narrow: 0.3 });
      g.restore(); smooth(g, W); line(g, 1.1);
    });
  }
  void R;
}

// ---- the tail: from above, from below, and edge on. x from its root (0) to its tip; drawn fanned.
function tailTop(g, R, under) {
  const O = [[4, 54], [60, 40], [120, 24], [170, 12], [186, 32], [190, 64], [186, 96], [170, 116], [120, 104], [60, 88], [4, 74]];
  smooth(g, O); fill(g, under ? HC.under : HC.back);
  g.save(); smooth(g, O); g.clip();
  for (let i = 0; i < 12; i++) {
    const j = i % 2 ? 11 - (i >> 1) : i >> 1;      // (the outer ones first, the middle pair last, on top)
    const a = (j / 11 - 0.5) * 0.64, x1 = 4 + Math.cos(a) * 186, y1 = 64 + Math.sin(a) * 186 * 0.98;
    feather(g, 4, 64 + (j / 11 - 0.5) * 16, x1, y1, 24, { col: under ? (j % 2 ? HC.under : HC.underLo) : (j % 2 ? HC.back : HC.quill), bars: 5, barCol: under ? '#8e837b' : HC.bar, barA: under ? 0.28 : 0.32, tipCol: null, edgeCol: under ? null : HC.quillHi, R, lineW: 0.7 });
  }
  // the pale tip
  g.restore();
  g.save(); g.beginPath(); g.rect(168, 0, 30, 128); g.clip(); smooth(g, O); g.clip(); smooth(g, O); g.globalAlpha = 0.85; g.lineWidth = 16; g.strokeStyle = under ? HC.white : HC.edge; g.stroke(); g.globalAlpha = 1; g.restore();
  smooth(g, O); line(g, 1.2);
}
function tailSide(g, R) {
  const O = [[4, 24], [90, 21], [176, 19], [190, 31], [186, 43], [90, 44], [4, 40]];
  smooth(g, O); fill(g, HC.back);
  g.save(); smooth(g, O); g.clip();
  g.globalAlpha = 0.3;
  for (let b = 0; b < 5; b++) { const x = 34 + b * 30; g.beginPath(); g.moveTo(x, 10); g.quadraticCurveTo(x + 5, 32, x, 54); g.lineTo(x + 6, 54); g.quadraticCurveTo(x + 11, 32, x + 6, 10); g.closePath(); fill(g, HC.bar); }
  g.globalAlpha = 1;
  g.fillStyle = HC.white; g.fillRect(180, 0, 20, 64);
  g.beginPath(); g.moveTo(6, 30); g.lineTo(184, 28); line(g, 0.6, HC.inkSoft);
  g.beginPath(); g.moveTo(6, 36); g.lineTo(184, 38); line(g, 0.6, HC.inkSoft);
  g.restore();
  smooth(g, O); line(g, 1.2);
  void R;
}

// ---- the wings. The inner wing (arm): x from the body (0) to the wrist (256), y from the leading edge (0) to the
// trailing edge; the hand: x from the wrist to the tip. From above (grey-brown, the coverts' pale edges, quills finely
// barred) and from below (pale, finely barred).
function arm(g, R, under) {
  const tips = []; for (let i = 0; i <= 10; i++) tips.push([256 - i * 25.6, 150 - (i > 7 ? (i - 7) * 8 : 0)]);
  const O = [[0, 26], [60, 14], [140, 8], [256, 4], [256, 150], ...tips.slice(1).map(([x, y]) => [x, y]), [0, 120]];
  // the secondaries along the trailing edge: broad, round-tipped, finely barred, the outer ones first
  for (let i = 0; i < 11; i++) { const x = 252 - i * 25.6, y1 = 152 - (i > 7 ? (i - 7) * 8 : 0); feather(g, x - 4, 58, x - 10, y1, 30, { col: under ? (i % 2 ? HC.under : HC.underLo) : (i % 2 ? HC.quill : HC.backLo), bars: 4, barCol: under ? '#8e837b' : HC.bar, barA: under ? 0.4 : 0.5, edgeCol: under ? null : HC.quillHi, R, lineW: 0.8 }); }
  // the coverts in rows, toward the leading edge; under, pale and finely barred
  if (!under) covertRows(g, [
    { pts: [[250, 20], [140, 22], [40, 30], [0, 34]], r: 6.5, a: Math.PI / 2 + 0.08, col: backCol, edge: HC.edge, gap: 1.3 },
    { pts: [[252, 40], [140, 42], [40, 48], [0, 52]], r: 9, a: Math.PI / 2 + 0.08, col: backCol, edge: HC.edge },
    { pts: [[254, 62], [140, 64], [40, 70], [0, 74]], r: 12, a: Math.PI / 2 + 0.1, col: R2 => [HC.backLo, HC.back, HC.quill][Math.floor(R2() * 3)], edge: HC.edge },
  ], R);
  else {
    g.save(); poly(g, [[0, 26], [60, 14], [140, 8], [256, 4], [256, 78], [0, 84]]); fill(g, HC.under); g.clip();
    barring(g, 4, 252, 6, 80, 7, rng(51), { len: 6, col: '#9d9189' }); g.restore();
    poly(g, [[256, 78], [0, 84]], false); line(g, 0.7, HC.inkSoft);
  }
  poly(g, [[0, 26], [60, 14], [140, 8], [256, 4]], false); line(g, 1.3);
  void O;
}
function hand(g, R, under) {
  // the primaries fan from the wrist; the outer ones' ends stand apart as fingers; drawn inner first, outer on top
  const F = [[6, 116, 120, 152, 30], [6, 104, 152, 150, 30], [6, 92, 180, 142, 30], [6, 80, 204, 128, 29], [6, 66, 224, 110, 27], [6, 52, 240, 88, 25], [6, 40, 246, 64, 22], [6, 28, 238, 42, 20], [6, 18, 214, 24, 18], [6, 10, 180, 12, 15]];
  for (let i = 0; i < F.length; i++) { const [x0, y0, x1, y1, w] = F[i]; feather(g, x0, y0, x1, y1, w, { col: under ? (i % 2 ? HC.under : HC.underLo) : (i % 2 ? HC.quill : HC.backLo), bars: 6, barCol: under ? '#8e837b' : HC.bar, barA: under ? 0.42 : 0.5, tipCol: under ? '#9d9189' : HC.bar, narrow: i > 4 ? 0.7 : 0.2, edgeCol: under ? null : HC.quillHi, R, lineW: 0.8 }); }
  // the primary coverts at the wrist
  if (!under) covertRows(g, [
    { pts: [[10, 12], [90, 20]], r: 7, a: 0.25, col: backCol, edge: HC.edge },
    { pts: [[10, 34], [70, 44], [96, 60]], r: 11, a: 0.2, col: R2 => [HC.backLo, HC.back][Math.floor(R2() * 2)], edge: HC.edge },
  ], R);
  else { g.save(); poly(g, [[0, 4], [90, 8], [80, 70], [0, 80]]); fill(g, HC.under); g.clip(); barring(g, 2, 88, 4, 76, 7, rng(53), { len: 6, col: '#9d9189' }); g.restore(); }
}

// ---- the head: in profile (facing right), from the front, from behind. 128 square, its middle at (60, 60).
const HEAD_S = [[22, 96], [16, 70], [22, 44], [40, 26], [64, 20], [86, 24], [100, 36], [106, 50], [104, 66], [94, 80], [80, 92], [60, 102], [40, 106]];
function headSide(g, R) {
  smooth(g, HEAD_S); fill(g, HC.head);
  g.save(); smooth(g, HEAD_S); g.clip();
  // the dark crown and nape
  smooth(g, [[6, 50], [30, 22], [70, 14], [102, 28], [104, 40], [84, 38], [56, 40], [30, 52], [14, 64]]); fill(g, HC.crown);
  // the pale throat and the cheek's lower edge, finely streaked
  smooth(g, [[58, 112], [78, 86], [98, 72], [110, 100], [84, 116]]); fill(g, HC.brow);
  barring(g, 62, 104, 80, 112, 3.6, R, { len: 4, col: HC.barring, w: 0.6 });
  // the white stripe over the eye, back to the nape
  smooth(g, [[100, 42], [84, 38], [56, 40], [30, 50], [14, 62], [16, 68], [32, 58], [58, 48], [84, 46], [98, 48]]); fill(g, HC.brow);
  // the dark of the cheek behind the eye
  smooth(g, [[84, 58], [64, 56], [42, 62], [32, 74], [48, 76], [70, 72], [84, 66]]); fill(g, HC.cheek);
  g.restore();
  smooth(g, HEAD_S); line(g, 1.3);
  // the eye: orange-yellow, a dark ring, a round dark pupil, the brow over it
  g.beginPath(); g.arc(85, 55, 6.8, 0, TAU); fill(g, HC.iris); line(g, 1.3);
  g.beginPath(); g.arc(86, 55, 3.3, 0, TAU); fill(g, HC.pupil);
  g.beginPath(); g.moveTo(75, 49); g.quadraticCurveTo(86, 44, 96, 50); line(g, 1.6, HC.crown);
  // the bill: the yellow cere, then the dark hook
  smooth(g, [[99, 48], [108, 46], [112, 53], [108, 60], [100, 61]]); fill(g, HC.cere); line(g, 0.9);
  const B = [[108, 47], [115, 47], [120, 52], [121, 59], [118, 67], [115, 64], [114, 60], [109, 60]];
  smooth(g, B); fill(g, HC.bill); line(g, 0.9);
  g.beginPath(); g.moveTo(110, 50); g.quadraticCurveTo(115, 49, 117, 53); line(g, 1.0, HC.billHi);
  g.beginPath(); g.moveTo(104, 61); g.lineTo(114, 61); line(g, 0.8);
}
function headFront(g, R) {
  // a hawk's head met face to face: narrow, a flat crown, the white brows sweeping back from over the bill, the eyes
  // set to the sides under them, and the strong hooked bill down the middle (drawn narrowed, about the middle)
  g.save(); g.translate(64, 0); g.scale(0.78, 1); g.translate(-64, 0);
  const O = [[64, 22], [86, 24], [100, 36], [104, 56], [98, 78], [84, 96], [64, 104], [44, 96], [30, 78], [24, 56], [28, 36], [42, 24]];
  smooth(g, O); fill(g, HC.head);
  g.save(); smooth(g, O); g.clip();
  smooth(g, [[26, 34], [64, 18], [102, 34], [96, 46], [64, 44], [32, 46]]); fill(g, HC.crown);
  smooth(g, [[46, 98], [64, 86], [82, 98], [74, 112], [54, 112]]); fill(g, HC.brow);
  barring(g, 50, 80, 88, 110, 3.6, R, { len: 4, col: HC.barring, w: 0.6 });
  for (const s of [-1, 1]) { smooth(g, [[64 + s * 8, 50], [64 + s * 22, 44], [64 + s * 42, 50], [64 + s * 42, 58], [64 + s * 22, 52], [64 + s * 10, 56]]); fill(g, HC.brow); }
  for (const s of [-1, 1]) { smooth(g, [[64 + s * 18, 60], [64 + s * 32, 58], [64 + s * 42, 70], [64 + s * 30, 82], [64 + s * 20, 72]]); fill(g, HC.cheek); }
  g.restore();
  smooth(g, O); line(g, 1.3);
  // the eyes at the sides, half under the brow: almond, not round
  for (const s of [-1, 1]) {
    const x = 64 + s * 30;
    g.beginPath(); g.ellipse(x, 61, 3.8, 4.6, 0, 0, TAU); fill(g, HC.iris); line(g, 1.0);
    g.beginPath(); g.arc(x - s * 0.6, 61.5, 2.1, 0, TAU); fill(g, HC.pupil);
    g.beginPath(); g.moveTo(x - 7, 56); g.quadraticCurveTo(x, 53, x + 7, 57); line(g, 2.2, HC.crown);
  }
  g.restore();
  // the bill: the cere, then a long dark hook over the chin
  smooth(g, [[56, 56], [72, 56], [74, 64], [64, 67], [54, 64]]); fill(g, HC.cere); line(g, 0.9);
  smooth(g, [[55, 63], [73, 63], [72, 76], [67, 90], [64, 96], [61, 90], [56, 76]]); fill(g, HC.bill); line(g, 1.0);
  g.beginPath(); g.moveTo(61, 66); g.quadraticCurveTo(63, 78, 63.5, 88); line(g, 1.0, HC.billHi);
}
function headBack(g, R) {
  const O = [[64, 22], [86, 24], [100, 36], [104, 56], [98, 78], [84, 94], [64, 100], [44, 94], [30, 78], [24, 56], [28, 36], [42, 24]];
  smooth(g, O); fill(g, HC.head);
  g.save(); smooth(g, O); g.clip();
  smooth(g, [[24, 40], [64, 14], [104, 40], [98, 72], [64, 66], [30, 72]]); fill(g, HC.crown);
  for (const s of [-1, 1]) { smooth(g, [[64 + s * 30, 46], [64 + s * 40, 56], [64 + s * 36, 74], [64 + s * 30, 62]]); fill(g, HC.brow); }
  covertRows(g, [{ pts: [[40, 84], [88, 84]], r: 6, a: Math.PI / 2, col: HC.head, edge: HC.backHi }], R);
  g.restore();
  smooth(g, O); line(g, 1.3);
}

// ---- a leg, from the hip (top) to the toes (bottom), toes to the right: the barred feathered thigh, the yellow scaled
// leg, the falconer's bell, the foot and its black claws.
function leg(g, R) {
  // (the feathered thigh tapering into the leg, as long trousers: no round end to it)
  const TH = [[22, 2], [42, 2], [44, 30], [40, 58], [36, 78], [29, 78], [24, 58], [20, 30]];
  smooth(g, TH); fill(g, HC.breastLo);
  g.save(); smooth(g, TH); g.clip(); barring(g, 18, 50, 4, 78, 4.2, R, { len: 5 }); g.restore();
  smooth(g, TH); line(g, 0.7, HC.inkSoft);
  poly(g, [[27, 64], [37, 64], [37, 156], [27, 156]]); fill(g, HC.leg); line(g, 0.9);
  for (let y = 74; y < 152; y += 6) { g.beginPath(); g.moveTo(28, y); g.quadraticCurveTo(32, y + 2.5, 36, y); line(g, 0.6, HC.legLo); }
  // the bell on its strap
  poly(g, [[25, 120], [39, 120], [39, 124], [25, 124]]); fill(g, '#8a4a30');
  g.beginPath(); g.arc(44, 131, 6.5, 0, TAU); fill(g, HC.gold); line(g, 0.9, HC.goldLo);
  g.beginPath(); g.arc(42.5, 128.5, 2.2, 0, TAU); fill(g, HC.goldHi);
  g.beginPath(); g.moveTo(39, 133); g.lineTo(49, 133); line(g, 0.9, HC.goldLo);
  // the foot: three toes forward, one back, each with a black hooked claw
  const toe = (x0, y0, x1, y1, cx, cy) => { for (const [w, c] of [[5.6, HC.ink], [3.6, HC.leg]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y1 - 5, x1, y1); line(g, w, c); } g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(x1 + (cx - x1) * 0.6, y1 - 1, cx, cy); line(g, 2.2, HC.claw); };
  toe(32, 156, 56, 166, 59, 176); toe(32, 158, 50, 174, 49, 185); toe(32, 158, 42, 178, 37, 187); toe(32, 156, 12, 166, 8, 176);
}

// The sheet, a cell at a time: a generator for L.slices (yield between cells). Returns the canvas at the end.
// (the sheet once drawn, kept for whoever needs it next: the show, and the hawk when it is out)
export const SHEETS = { hawk: null };
export function* hawkSheet(k = 1) {
  if (SHEETS.hawk && SHEETS.hawk.k === k) return SHEETS.hawk.c;
  const c = document.createElement('canvas'); c.width = Math.round(HW * k); c.height = Math.round(HH * k);
  const g = c.getContext('2d');
  const cell = (key, draw) => { const [x, y, w, h] = CELLS[key]; g.save(); g.setTransform(k, 0, 0, k, x * k, y * k); g.beginPath(); g.rect(2, 2, w - 4, h - 4); g.clip(); draw(g, rng(x * 7 + y * 13 + 5)); g.restore(); };
  cell('sideO', (g, R) => bodySide(g, R, false)); yield;
  cell('sideF', (g, R) => bodySide(g, R, true)); yield;
  cell('dorsO', (g, R) => bodyDorsal(g, R, false)); yield;
  cell('dorsF', (g, R) => bodyDorsal(g, R, true)); yield;
  cell('ventO', (g, R) => bodyVentral(g, R, false)); yield;
  cell('ventF', (g, R) => bodyVentral(g, R, true)); yield;
  cell('tailT', (g, R) => tailTop(g, R, false)); yield;
  cell('tailU', (g, R) => tailTop(g, R, true)); yield;
  cell('tailS', (g, R) => tailSide(g, R)); yield;
  cell('armT', (g, R) => arm(g, R, false)); yield;
  cell('armU', (g, R) => arm(g, R, true)); yield;
  cell('handT', (g, R) => hand(g, R, false)); yield;
  cell('handU', (g, R) => hand(g, R, true)); yield;
  cell('headS', (g, R) => headSide(g, R)); yield;
  cell('headF', (g, R) => headFront(g, R)); yield;
  cell('headB', (g, R) => headBack(g, R)); yield;
  cell('leg', (g, R) => leg(g, R)); yield;
  SHEETS.hawk = { c, k };
  return c;
}

// ---------------------------------------------------------------- the material
// His flat colour on cards: a standard material (so the gallery's light falls on it as on anything else in the room,
// and it glows a little in its own colours, as every show does at night), every card lit as if square to the eye.
// Each vertex carries two places on the sheet and how far it is from one to the other (the views of a card, eased),
// how far into the folded set, how much of it is there (a fine dither: wings folding away, legs drawn up) and how far
// it has soaked in (the paint coming and going in small pools, as colour soaks into paper). aK.x < 0: a flat plane
// with its two faces (the upper side, and the under side where the back faces you).
export function cardMaterial(map, { glow = 0.5, foldOff = -FOLD_DY / HH, pool = 70 } = {}) {
  const u = { uFoldOff: { value: new THREE.Vector2(0, foldOff) }, uGone: { value: 0 }, uPool: { value: pool }, uDim: { value: 1 } };
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec2 aUvB; attribute vec4 aK;\nvarying vec2 vUvA; varying vec2 vUvB; varying vec4 vK;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vUvA = uv; vUvB = aUvB; vK = aK;')
      .replace('#include <normal_vertex>', '#include <normal_vertex>\n  vNormal = vec3(0.0, 0.0, 1.0);');
    sh.fragmentShader = 'uniform vec2 uFoldOff; uniform float uGone; uniform float uPool; uniform float uDim;\nvarying vec2 vUvA; varying vec2 vUvB; varying vec4 vK;\n' +
      'float bhH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
      'float bhN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bhH(i), bhH(i + vec2(1.0, 0.0)), f.x), mix(bhH(i + vec2(0.0, 1.0)), bhH(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
      sh.fragmentShader
      .replace('#include <map_fragment>', `
  vec4 bhT;
  if (vK.x < -0.5) bhT = texture2D(map, gl_FrontFacing ? vUvA : vUvB);
  else {
    vec4 ta = texture2D(map, vUvA), tb = texture2D(map, vUvB);
    if (vK.y > 0.002) { ta = mix(ta, texture2D(map, vUvA + uFoldOff), vK.y); tb = mix(tb, texture2D(map, vUvB + uFoldOff), vK.y); }
    bhT = mix(ta, tb, clamp(vK.x, 0.0, 1.0));
  }
  diffuseColor *= bhT; diffuseColor.rgb *= uDim;
  // (a fine ordered dither: how much of the card is there)
  if (vK.z < 0.999) { vec2 bq = mod(floor(gl_FragCoord.xy), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0; if (bt >= vK.z) discard; }
  // (soaking in and out, in small pools of paint)
  if (vK.w < 0.999) { float pn = bhN(vUvA * uPool) * 0.78 + bhH(floor(gl_FragCoord.xy * 0.5)) * 0.22; if (pn >= vK.w) discard; }
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (bhH(gq) < uGone * 1.02) discard; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  m.customProgramCacheKey = () => 'basawan-card';
  return m;
}
export function sheetTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

// ---------------------------------------------------------------- cards
// n quads in one geometry; each quad's four corners are set each frame (nothing allocated).
export class Cards {
  constructor(n, flips = [], extra = 0) {
    this.n = n;
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 12); this.uv = new Float32Array(n * 8); this.uvB = new Float32Array(n * 8); this.k = new Float32Array(n * 16);
    const nrm = new Float32Array(n * 12); for (let i = 0; i < n * 4; i++) nrm[i * 3 + 2] = 1;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aUvB', new THREE.BufferAttribute(this.uvB, 2).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aK', new THREE.BufferAttribute(this.k, 4).setUsage(THREE.DynamicDrawUsage));
    const idx = []; for (let q = 0; q < n; q++) { const b = q * 4; if (flips.includes(q)) idx.push(b, b + 2, b + 1, b, b + 3, b + 2); else idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    void extra;
  }
  // corners in order: (a0, top) (a1, top) (a1, bottom) (a0, bottom) of the cell
  corner(q, i, x, y, z) { const o = (q * 4 + i) * 3; this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z; }
  // the sheet places of a quad: cells A and B ([x, y, w, h] in design px of a sheet W by H), mirrored if asked
  rects(q, A, B, W, H, flipA = false, flipB = false) { this.put(this.uv, q, A, W, H, flipA); this.put(this.uvB, q, B || A, W, H, flipB); }
  put(arr, q, Rc, W, H, fl) {
    let u0 = Rc[0] / W, u1 = (Rc[0] + Rc[2]) / W; const v0 = 1 - Rc[1] / H, v1 = 1 - (Rc[1] + Rc[3]) / H;
    if (fl) { const t = u0; u0 = u1; u1 = t; }
    const o = q * 8; arr[o] = u0; arr[o + 1] = v0; arr[o + 2] = u1; arr[o + 3] = v0; arr[o + 4] = u1; arr[o + 5] = v1; arr[o + 6] = u0; arr[o + 7] = v1;
  }
  key(q, mix, fold, fade, form) { for (let i = 0; i < 4; i++) { const o = (q * 4 + i) * 4; this.k[o] = mix; this.k[o + 1] = fold; this.k[o + 2] = fade; this.k[o + 3] = form; } }
  flush() { const a = this.geo.attributes; a.position.needsUpdate = a.uv.needsUpdate = a.aUvB.needsUpdate = a.aK.needsUpdate = true; }
}

// ---------------------------------------------------------------- the hawk
// pose = newPose(); set its fields; hawk.pose(pose, eye). In world metres and radians:
//   x, y, z        the middle of its body
//   yaw, pitch, roll   its body: yaw about the up (its head toward (sin yaw, 0, cos yaw)), pitch nose up, roll right wing down
//   s              its size (1: about 0.42 m from bill to tail, 0.8 m across the wings)
//   el, sweep, bend, fold, twist   the wings: raised at the shoulder, swept forward, the hand bent up at the wrist, the
//                  hand folded back, the wing turned about its own length; elR, elL (and so on) for one side only
//   wing           how much of the wings there is (they fold away into the body's folded set)
//   folded         how far the body is its folded set (the wings over it)
//   fan, tail      the tail spread (0..1), and turned down from the line of the body
//   hYaw, hPitch, hTilt   where the head looks (world yaw, pitch up) and how far it is cocked
//   feet, legs     [[x, y, z], [x, y, z]] where the feet are, and how much of the legs there is (0: drawn up)
//   puff           its feathers raised (0..1): it rouses
//   form           how far it has soaked in (0..1)
export function newPose() {
  return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, el: 0, sweep: 0, bend: 0, fold: 0, twist: 0, elR: NaN, elL: NaN, sweepR: NaN, sweepL: NaN, bendR: NaN, bendL: NaN, foldR: NaN, foldL: NaN,
    wing: 1, folded: 0, fan: 0.3, tail: 0, hYaw: 0, hPitch: 0, hTilt: 0, feet: [[0, 0, 0], [0, 0, 0]], legs: 0, puff: 0, form: 1 };
}
const QI = { armL: 0, handL: 1, armR: 2, handR: 3, tail: 4, legL: 5, legR: 6, body: 7, head: 8 };
const V3 = () => new THREE.Vector3();
// (four corners' sheet places into an array, from o)
function quad8(a, o, x0, y0, x1, y1, x2, y2, x3, y3) { a[o] = x0; a[o + 1] = y0; a[o + 2] = x1; a[o + 3] = y1; a[o + 4] = x2; a[o + 5] = y2; a[o + 6] = x3; a[o + 7] = y3; }
export class Hawk {
  constructor(material) {
    this.C = new Cards(9, [QI.armL, QI.handL]);
    this.mesh = new THREE.Mesh(this.C.geo, material); this.mesh.frustumCulled = false;
    this.v = { F: V3(), U: V3(), R: V3(), A: V3(), N: V3(), B: V3(), D: V3(), P: V3(), T: V3(), o: V3(), c: V3(), n: V3(), oh: V3(), ch: V3(), S: V3(), W: V3(), X: V3(), Y: V3(), e1: V3(), e2: V3(), ex: V3(), ey: V3(), Ut: V3(), At: V3(), tmp: V3(), tmp2: V3() };
    this.at = { head: V3(), tailTip: V3(), body: V3(), F: V3(), U: V3(), R: V3(), hside: 0 };
  }
  // A card that turns about its length (axis A from P0, len long, wid across) to face the eye E; its cell's top edge
  // goes to the side of Up. Returns the cosine between its face and Up (+1: seen from the Up side).
  axisCard(q, P0, A, len, wid, E, Up) {
    const { N, B, D } = this.v;
    D.subVectors(E, P0); N.copy(D).addScaledVector(A, -D.dot(A)); if (N.lengthSq() < 1e-10) N.copy(Up); N.normalize();
    B.crossVectors(N, A).normalize();
    const cphi = N.dot(Up); if (B.dot(Up) < 0) B.negate();
    const C = this.C, h = wid / 2, lx = A.x * len, ly = A.y * len, lz = A.z * len, bx = B.x * h, by = B.y * h, bz = B.z * h;
    C.corner(q, 0, P0.x + bx, P0.y + by, P0.z + bz); C.corner(q, 1, P0.x + lx + bx, P0.y + ly + by, P0.z + lz + bz);
    C.corner(q, 2, P0.x + lx - bx, P0.y + ly - by, P0.z + lz - bz); C.corner(q, 3, P0.x - bx, P0.y - by, P0.z - bz);
    return cphi;
  }
  cv(q, i, p) { this.C.corner(q, i, p.x, p.y, p.z); }
  facing(P0, A, E, Up) { const { N, D } = this.v; D.subVectors(E, P0); N.copy(D).addScaledVector(A, -D.dot(A)); if (N.lengthSq() < 1e-10) return 1; N.normalize(); return N.dot(Up); }
  pose(P, E) {
    const v = this.v, C = this.C, s = P.s, { F, U, R } = v;
    const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
    F.set(sy * cp, sp, cy * cp); R.set(-cy, 0, sy); U.crossVectors(R, F).normalize();
    if (P.roll) { const cr = Math.cos(P.roll), sr = Math.sin(P.roll), rx = R.x, ry = R.y, rz = R.z; R.set(rx * cr - U.x * sr, ry * cr - U.y * sr, rz * cr - U.z * sr); U.set(U.x * cr + rx * sr, U.y * cr + ry * sr, U.z * cr + rz * sr); }
    this.at.F.copy(F); this.at.U.copy(U); this.at.R.copy(R);
    const puff = 1 + 0.16 * P.puff, form = P.form;
    const body = this.at.body.set(P.x, P.y, P.z);
    // ---- the body: tail end to neck along F (its folded set is the same cell, a row down: the shader's fold)
    const BL = 0.26 * s, BW = BL * 160 / 256 * puff * (0.9 + 0.04 * P.folded);
    v.P.copy(body).addScaledVector(F, -0.125 * s);
    const cb = this.axisCard(QI.body, v.P, F, BL, BW, E, U);
    C.rects(QI.body, cb >= 0 ? CELLS.dorsO : CELLS.ventO, CELLS.sideO, HW, HH);
    C.key(QI.body, sm(Math.acos(Math.min(1, Math.abs(cb))) / (Math.PI / 2)), P.folded, 1, form);
    // ---- the tail: from the rump, back and down; from above or below it is as fanned as it is, edge on a narrow strip
    const td = P.tail, ct = Math.cos(td), st = Math.sin(td);
    v.At.set(-F.x * ct - U.x * st, -F.y * ct - U.y * st, -F.z * ct - U.z * st);
    v.Ut.set(U.x * ct - F.x * st, U.y * ct - F.y * st, U.z * ct - F.z * st);
    v.T.copy(body).addScaledVector(F, -0.088 * s).addScaledVector(U, 0.004 * s);
    const TL = 0.2 * s, wfan = 0.45 + 0.55 * P.fan, ctl = this.facing(v.T, v.At, E, v.Ut);
    this.axisCard(QI.tail, v.T, v.At, TL, TL * 128 / 192 * (1 + (wfan - 1) * Math.abs(ctl)), E, v.Ut);
    C.rects(QI.tail, ctl >= 0 ? CELLS.tailT : CELLS.tailU, CELLS.tailS, HW, HH);
    C.key(QI.tail, sm(Math.acos(Math.min(1, Math.abs(ctl))) / (Math.PI / 2)), 0, 1, form);
    this.at.tailTip.copy(v.T).addScaledVector(v.At, TL);
    // ---- the wings
    this.wing(P, 'R', QI.armR, QI.handR, 1);
    this.wing(P, 'L', QI.armL, QI.handL, -1);
    // ---- the head: at the front of the body, looking where it looks
    const H = this.at.head.copy(body).addScaledVector(F, 0.135 * s).addScaledVector(U, 0.032 * s);
    const hy = P.hYaw, hp = P.hPitch, chp = Math.cos(hp), shp = Math.sin(hp);
    const Fh = v.e1.set(Math.sin(hy) * chp, shp, Math.cos(hy) * chp), Uh = v.e2.set(-Math.sin(hy) * shp, chp, -Math.cos(hy) * shp);
    if (P.hTilt) { const Rh = v.tmp.crossVectors(Fh, Uh), c2 = Math.cos(P.hTilt), s2 = Math.sin(P.hTilt); Uh.multiplyScalar(c2).addScaledVector(Rh, s2).normalize(); }
    const N = v.N.subVectors(E, H).normalize();
    const Y = v.Y.copy(Uh).addScaledVector(N, -Uh.dot(N)); if (Y.lengthSq() < 1e-8) Y.set(0, 1, 0); Y.normalize();
    const X = v.X.crossVectors(Y, N).normalize();
    // (which of its cells the eye sees, from the head's own axes: its side in profile as far as the eye is off the head's
    // middle plane (|N . Rh|), its face or the back of it as far as the eye is in front of it or behind it (N . Fh). The
    // profile is laid with its bill along the head's forward axis as the eye sees it, so it turns over (to show the
    // other side of the head) exactly where the eye crosses the head's middle plane: there the profile's weight is
    // nothing, and the face and the back are drawn the same both ways, so no flip is ever seen. And where the face
    // gives way to the back (N . Fh = 0) the profile is all there is.)
    const Rh = v.tmp2.crossVectors(Fh, Uh).normalize(), sideW = Math.abs(N.dot(Rh)), ca = Fh.dot(N);
    const fX = Fh.dot(X), mir = fX >= 0 ? 1 : -1;
    // (and faded out to nothing as the card comes to turn over (fX = 0), so nothing mirrored is ever drawn when mir changes)
    const hside = sm(Math.max(0, Math.min(1, Math.max(1.6 * sideW, 1 - 2.2 * Math.abs(ca))))) * sm(Math.min(1, Math.abs(fX) / 0.15));
    this.at.hside = hside;
    // (in profile the card turns in its own plane with the head's pitch)
    const fx = Fh.dot(X) * mir, fy = Fh.dot(Y), th = Math.atan2(fy, Math.max(1e-4, fx)) * hside;
    const c3 = Math.cos(th), s3 = Math.sin(th);
    const ex = v.ex.copy(X).multiplyScalar(mir * c3).addScaledVector(Y, s3), ey = v.ey.copy(Y).multiplyScalar(c3).addScaledVector(X, -mir * s3);
    const HS = 0.1 * s * (1 + 0.1 * P.puff), cx = 60 / 128, cyy = 60 / 128;
    for (let i = 0; i < 4; i++) { const a = i === 1 || i === 2 ? 1 : 0, b = i >= 2 ? 1 : 0, ka = (a - cx) * HS, kb = (cyy - b) * HS; C.corner(QI.head, i, H.x + ex.x * ka + ey.x * kb, H.y + ex.y * ka + ey.y * kb, H.z + ex.z * ka + ey.z * kb); }
    // (the card's own axis is already turned to the side the bill points, so the sheet is never mirrored again)
    C.rects(QI.head, ca >= 0 ? CELLS.headF : CELLS.headB, CELLS.headS, HW, HH, false, false);
    C.key(QI.head, hside, 0, 1, form);
    // ---- the legs: hip to foot, the toes forward
    for (let j = 0; j < 2; j++) {
      const q = j ? QI.legR : QI.legL, sd = j ? 1 : -1;
      v.S.copy(body).addScaledVector(F, -0.012 * s).addScaledVector(R, sd * 0.022 * s).addScaledVector(U, -0.03 * s);
      const f = P.feet && P.feet[j];
      let len = 0;
      if (f && P.legs > 0.001) { v.A.set(f[0] - v.S.x, f[1] - v.S.y, f[2] - v.S.z); len = Math.min(v.A.length(), 0.1 * s); }
      if (len < 0.01) { v.A.copy(U).negate(); len = 0.05 * s; }
      v.A.normalize();
      this.axisCard(q, v.S, v.A, len * 192 / 158, 0.064 * s, E, F);
      // (the cell runs hip (top) to toes (bottom) on the sheet, along the card; its toes to F)
      const LC = CELLS.leg, u0 = LC[0] / HW, u1 = (LC[0] + LC[2]) / HW, vT = 1 - LC[1] / HH, vB = 1 - (LC[1] + LC[3]) / HH, o = q * 8;
      quad8(C.uv, o, u1, vT, u1, vB, u0, vB, u0, vT); quad8(C.uvB, o, u1, vT, u1, vB, u0, vB, u0, vT);
      C.key(q, 0, 0, P.legs, form);
    }
    C.flush();
  }
  wing(P, k, qa, qh, sd) {
    const v = this.v, C = this.C, s = P.s, { F, U, R } = v, right = k === 'R';
    const eS = right ? P.elR : P.elL, sS = right ? P.sweepR : P.sweepL, bS = right ? P.bendR : P.bendL, fS = right ? P.foldR : P.foldL;
    // (a side's own value, or both sides' where it is NaN: kept numbers, never null)
    const el = eS === eS ? eS : P.el, sw = sS === sS ? sS : P.sweep, bend = bS === bS ? bS : P.bend, fold = fS === fS ? fS : P.fold, tw = P.twist;
    const S = v.S.copy(this.at.body).addScaledVector(F, 0.03 * s).addScaledVector(R, sd * 0.028 * s).addScaledVector(U, 0.022 * s);
    // its frame: out along the wing (o), back along the chord (c), up from its upper side (n)
    const csw = Math.cos(sw), ssw = Math.sin(sw);
    const o = v.o.copy(R).multiplyScalar(sd * csw).addScaledVector(F, ssw);
    const c = v.c.copy(F).multiplyScalar(-csw).addScaledVector(R, sd * ssw);
    const n = v.n.copy(U);
    const cel = Math.cos(el), sel = Math.sin(el); v.tmp.copy(o);
    o.multiplyScalar(cel).addScaledVector(n, sel); n.multiplyScalar(cel).addScaledVector(v.tmp, -sel);
    if (tw) { const c4 = Math.cos(tw), s4 = Math.sin(tw); v.tmp.copy(c); c.multiplyScalar(c4).addScaledVector(n, -s4); n.multiplyScalar(c4).addScaledVector(v.tmp, s4); }
    const LA = 0.16 * s, CA = 0.13 * s, LH = 0.175 * s, CH = 0.14 * s;
    const W = v.W.copy(S).addScaledVector(o, LA);
    this.cv(qa, 0, S); this.cv(qa, 1, W); this.cv(qa, 2, v.P.copy(W).addScaledVector(c, CA)); this.cv(qa, 3, v.P.copy(S).addScaledVector(c, CA * 0.86));
    // the hand: bent up at the wrist, then folded back
    const cb = Math.cos(bend), sb = Math.sin(bend);
    const oh = v.oh.copy(o).multiplyScalar(cb).addScaledVector(n, sb);
    const cf = Math.cos(fold), sf = Math.sin(fold); v.tmp.copy(oh);
    oh.multiplyScalar(cf).addScaledVector(c, sf);
    const ch = v.ch.copy(c).multiplyScalar(cf).addScaledVector(v.tmp, -sf);
    this.cv(qh, 0, W); this.cv(qh, 1, v.P.copy(W).addScaledVector(oh, LH)); this.cv(qh, 2, v.P.copy(W).addScaledVector(oh, LH).addScaledVector(ch, CH)); this.cv(qh, 3, v.P.copy(W).addScaledVector(ch, CH));
    C.rects(qa, CELLS.armT, CELLS.armU, HW, HH); C.rects(qh, CELLS.handT, CELLS.handU, HW, HH);
    C.key(qa, -1, 0, P.wing, P.form); C.key(qh, -1, 0, P.wing, P.form);
  }
}

// ---------------------------------------------------------------- the cloth wall's sheet
export const QW = 1024, QH = 576;
export const QCELLS = { panelA: [0, 0, 512, 384], panelB: [512, 0, 512, 384], finial: [0, 384, 64, 192], shaft: [64, 384, 32, 192] };
// a small flower of five round petals, face on
function flower(g, x, y, r, col, lo, R) {
  const a0 = R() * TAU;
  for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, TAU); fill(g, col); }
  g.beginPath(); g.arc(x, y, r * 0.26, 0, TAU); fill(g, QC.yellow);
  for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, TAU); line(g, 0.7, lo); }
}
function leafAt(g, x, y, l, a, col = QC.leaf) {
  const ca = Math.cos(a), sa = Math.sin(a), w = l * 0.3;
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + ca * l / 2 - sa * w, y + sa * l / 2 + ca * w, x + ca * l, y + sa * l); g.quadraticCurveTo(x + ca * l / 2 + sa * w, y + sa * l / 2 - ca * w, x, y); fill(g, col); line(g, 0.6, QC.leafLo);
}
function panel(g, R, variant) {
  const W = 512, H = 384;
  g.fillStyle = QC.cloth; g.fillRect(0, 0, W, H);
  // the frieze: a running stem with leaves, and flowers red and blue in turn at its crests
  g.beginPath(); for (let x = 0; x <= W; x += 4) { const y = 54 + 12 * Math.sin(x / W * TAU * 3); if (!x) g.moveTo(x, y); else g.lineTo(x, y); } line(g, 1.3, QC.stem);
  for (let i = 0; i < 12; i++) { const x = (i + 0.25) * W / 12, y = 54 + 12 * Math.sin(x / W * TAU * 3); leafAt(g, x, y, 13, -0.9 + (i % 2) * 1.8 + (R() - 0.5) * 0.4); }
  for (let i = 0; i < 6; i++) { const x = (i + 0.25) * W / 6, y = 54 + 12 * Math.sin(x / W * TAU * 3); flower(g, x, y - (i % 2 ? -1 : 1) * 2, 9, i % 2 ? QC.blue : QC.red, i % 2 ? QC.blueLo : QC.redLo, R); }
  // the bands: the dark red at the top and the foot, and the line under the frieze
  const band = (y0, y1) => { g.fillStyle = QC.band; g.fillRect(0, y0, W, y1 - y0); g.fillStyle = QC.bandHi; g.fillRect(0, y1 - 2, W, 2); g.fillStyle = QC.bandLo; g.fillRect(0, y0, W, 2); };
  band(0, 24); band(86, 94); band(356, 384);
  // the arch: a cusped niche, drawn twice in his orange-red
  const arch = (inset, col, w) => {
    const x0 = 34 + inset, x1 = W - 34 - inset, top = 112 + inset, spring = 196 + inset * 0.3, bot = 352;
    g.beginPath(); g.moveTo(x0, bot); g.lineTo(x0, spring);
    const cusp = 5, cx = (x0 + x1) / 2;
    for (let i = 0; i < cusp; i++) {
      const a0 = Math.PI + i * Math.PI / cusp, a1 = Math.PI + (i + 1) * Math.PI / cusp;
      const p0 = [cx + Math.cos(a0) * (cx - x0), spring + Math.sin(a0) * (spring - top)], p1 = [cx + Math.cos(a1) * (cx - x0), spring + Math.sin(a1) * (spring - top)];
      const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      g.quadraticCurveTo(mx + dy * 0.32, my - dx * 0.32, p1[0], p1[1]);
    }
    // the ogee point at the top
    g.lineTo(x1, bot); line(g, w, col);
  };
  arch(0, QC.archLo, 2.2); arch(7, QC.arch, 1.4);
  // the spandrels: sprigs and small flowers
  for (const sx of [1, -1]) for (let i = 0; i < 3; i++) { const x = sx > 0 ? 26 + i * 26 + R() * 8 : W - 26 - i * 26 - R() * 8, y = 112 + i * 18 + R() * 8; leafAt(g, x, y, 11, R() * TAU); flower(g, x + 6, y - 6, 6.5, (i + (sx > 0 ? 0 : 1)) % 2 ? QC.blue : QC.red, (i + (sx > 0 ? 0 : 1)) % 2 ? QC.blueLo : QC.redLo, R); }
  // the plant in the niche
  const cx = W / 2;
  if (variant === 0) {
    // a flowering plant: a stem from a small mound, paired leaves, five red flowers and their buds
    g.beginPath(); g.moveTo(cx, 350); g.bezierCurveTo(cx - 6, 300, cx + 8, 250, cx, 170); line(g, 2, QC.stem);
    for (let i = 0; i < 9; i++) { const y = 336 - i * 18, side = i % 2 ? 1 : -1; leafAt(g, cx + side * 2, y, 34 - i * 1.6, side > 0 ? -0.5 - R() * 0.3 : Math.PI + 0.5 + R() * 0.3); }
    const fl = [[cx, 166, 13], [cx - 46, 214, 11], [cx + 48, 222, 11], [cx - 40, 276, 10], [cx + 44, 286, 10]];
    for (const [x, y, r] of fl) { g.beginPath(); g.moveTo(cx, y + 30); g.quadraticCurveTo((x + cx) / 2, y + 22, x, y); line(g, 1.3, QC.stem); flower(g, x, y, r, QC.red, QC.redLo, R); }
    for (const [x, y] of [[cx - 22, 186], [cx + 24, 190], [cx - 62, 246], [cx + 66, 252]]) { g.beginPath(); g.ellipse(x, y, 4, 7, 0.3, 0, TAU); fill(g, QC.red); line(g, 0.6, QC.redLo); }
  } else {
    // a slender cypress, his feathery green in strokes, a flowering creeper with blue flowers round it
    g.beginPath(); g.moveTo(cx, 352); g.quadraticCurveTo(cx - 30, 300, cx - 24, 240); g.quadraticCurveTo(cx - 14, 170, cx, 128); g.quadraticCurveTo(cx + 14, 170, cx + 24, 240); g.quadraticCurveTo(cx + 30, 300, cx, 352); fill(g, QC.leafLo);
    for (let i = 0; i < 160; i++) { const y = 140 + R() * 205, wy = Math.min(1, (y - 128) / 110) * (y > 300 ? 1 - (y - 300) / 80 : 1) * 24; const x = cx + (R() * 2 - 1) * wy; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x > cx ? 1 : -1) * (3 + R() * 4), y - 4 - R() * 4); line(g, 1.1, R() < 0.5 ? QC.leaf : '#9cb57e'); }
    g.beginPath(); g.moveTo(cx - 30, 350); for (let y = 350; y > 150; y -= 10) g.lineTo(cx + 30 * Math.sin(y / 22), y); line(g, 1.2, QC.stem);
    for (let y = 330; y > 160; y -= 34) { const x = cx + 30 * Math.sin(y / 22); flower(g, x, y, 8.5, QC.blue, QC.blueLo, R); leafAt(g, x, y + 8, 12, R() * TAU); }
  }
  // scattered sprigs over the field outside the niche
  for (let i = 0; i < 6; i++) { const x = i % 2 ? 16 + R() * 10 : W - 16 - R() * 10, y = 230 + i * 20 + R() * 8; leafAt(g, x, y, 9, R() * TAU); }
}
// the gilt pole's top: a pointed bud, and three gold beads with discs between them, a collar under them
function finial(g) {
  const cx = 32, gold = (draw) => { draw(); fill(g, QC.gold); draw(); line(g, 1.3, QC.goldInk); };
  const bead = (y, r) => { gold(() => { g.beginPath(); g.ellipse(cx, y, r, r * 0.92, 0, 0, TAU); }); g.beginPath(); g.ellipse(cx - r * 0.35, y - r * 0.2, r * 0.32, r * 0.5, -0.3, 0, TAU); fill(g, QC.goldHi); g.beginPath(); g.moveTo(cx - r, y); g.quadraticCurveTo(cx, y + r * 0.35, cx + r, y); line(g, 0.9, QC.goldLo); };
  const disc = (y, r) => gold(() => { g.beginPath(); g.ellipse(cx, y, r, 3.2, 0, 0, TAU); });
  gold(() => { g.beginPath(); g.moveTo(cx, 4); g.quadraticCurveTo(cx + 9, 18, cx + 8, 30); g.lineTo(cx - 8, 30); g.quadraticCurveTo(cx - 9, 18, cx, 4); });
  disc(33, 11); bead(52, 17); disc(72, 13); bead(92, 19); disc(114, 13); bead(136, 20); disc(158, 14);
  gold(() => { g.beginPath(); g.rect(cx - 9, 160, 18, 14); }); disc(176, 12);
  gold(() => { g.beginPath(); g.rect(cx - 6, 178, 12, 14); });
}
function shaft(g) { g.fillStyle = QC.gold; g.fillRect(10, 0, 12, 192); g.fillStyle = QC.goldHi; g.fillRect(12, 0, 3, 192); g.fillStyle = QC.goldInk; g.fillRect(9, 0, 1.5, 192); g.fillRect(21.5, 0, 1.5, 192); }
export function* qanatSheet(k = 1) {
  const c = document.createElement('canvas'); c.width = Math.round(QW * k); c.height = Math.round(QH * k);
  const g = c.getContext('2d');
  const cell = (key, draw, pad = 0) => { const [x, y, w, h] = QCELLS[key]; g.save(); g.setTransform(k, 0, 0, k, x * k, y * k); g.beginPath(); g.rect(pad, pad, w - 2 * pad, h - 2 * pad); g.clip(); draw(g, rng(x * 5 + y * 11 + 3)); g.restore(); };
  cell('panelA', (g, R) => panel(g, R, 0)); yield;
  cell('panelB', (g, R) => panel(g, R, 1)); yield;
  cell('finial', g => finial(g), 1); cell('shaft', g => shaft(g)); yield;
  return c;
}

// ---------------------------------------------------------------- the cloth wall
// Panels of cloth hung between gilt poles round an arc on the floor. layout: { poles: [[x, z], ...] (on the floor, in
// order), cloth: [[x, z], ...] (the cloth's line at each pole, a little inside it), y (the floor), out: [[nx, nz], ...]
// (each pole's outward normal) }. The poles are raised (each swings up from lying on the floor, outward), the cloth
// runs out from the outer pole to the next, and it breathes. The pole at `perch` can sway (the hawk's weight).
const NX = 11, NY = 5;
export class Qanat {
  constructor(material, lay, { clothH = 0.43, poleH = 0.62, sag = 0.014 } = {}) {
    this.lay = lay; this.clothH = clothH; this.poleH = poleH; this.sag = sag;
    const np = lay.poles.length, npan = np - 1;
    this.np = np; this.npan = npan;
    const nv = npan * NX * NY + np * 8, g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(nv * 3); this.uv = new Float32Array(nv * 2); this.uvB = new Float32Array(nv * 2); this.k = new Float32Array(nv * 4);
    const nrm = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) nrm[i * 3 + 2] = 1;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aUvB', new THREE.BufferAttribute(this.uvB, 2).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aK', new THREE.BufferAttribute(this.k, 4).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let p = 0; p < npan; p++) for (let iy = 0; iy < NY - 1; iy++) for (let ix = 0; ix < NX - 1; ix++) { const b = p * NX * NY + iy * NX + ix; idx.push(b, b + NX, b + 1, b + 1, b + NX, b + NX + 1); }
    this.pb = npan * NX * NY;
    for (let j = 0; j < np * 2; j++) { const b = this.pb + j * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false;
    // where each pole's top is now (the hawk sits on one)
    this.tops = Array.from({ length: np }, () => new THREE.Vector3());
    this.sway = new THREE.Vector3();
    this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._n = new THREE.Vector3(); this._d = new THREE.Vector3();
    // the cloth's sheet places, fixed
    for (let p = 0; p < npan; p++) for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) { const i = p * NX * NY + iy * NX + ix, o = i * 4; this.k[o] = -1; this.k[o + 1] = 0; this.k[o + 2] = 1; this.k[o + 3] = 1; }
  }
  // st: { rise: [per pole 0..1], run: [per panel 0..1], from: [per panel: 0 runs from its first pole, 1 from its last],
  //       breath (metres the cloth bellies), t (seconds), sway (the perch pole's top, displaced: a Vector3), perch (its
  //       index), form (0..1) }; E the eye.
  update(st, E) {
    const L = this.lay, y0 = L.y, np = this.np, P = this.pos, U = this.uv, UB = this.uvB, K = this.k;
    const PA = QCELLS.panelA, ax = PA[0], ay = PA[1], aw = PA[2], ah = PA[3], bx = QCELLS.panelB[0];
    // poles: each swings up about its foot, from lying outward on the floor
    for (let j = 0; j < np; j++) {
      const r = st.rise[j], ang = (1 - r) * Math.PI / 2, px = L.poles[j][0], pz = L.poles[j][1], nx = L.out[j][0], nz = L.out[j][1];
      const up = Math.cos(ang), outk = Math.sin(ang);
      const dx = nx * outk, dy = up, dz = nz * outk;
      const top = this.tops[j].set(px + dx * this.poleH, y0 + dy * this.poleH, pz + dz * this.poleH);
      if (j === st.perch && st.sway) top.add(st.sway);
      const foot = this._a.set(px, y0, pz);
      // the shaft (0.017 wide) from the foot to the bottom of the finial; the finial (0.05 by 0.2) at the top
      const finH = 0.2;
      const axis = this._d.subVectors(top, foot); const len = axis.length(); axis.divideScalar(len || 1);
      const fb = this._b.copy(top).addScaledVector(axis, -finH);
      this.billboard(this.pb + j * 8, foot, fb, 0.017, E, QCELLS.shaft, r > 0 ? st.form : 0);
      this.billboard(this.pb + j * 8 + 4, fb, top, 0.052, E, QCELLS.finial, r > 0 ? st.form : 0);
    }
    // the cloth: panel p hangs from pole p to pole p+1, as much of it as has run out
    for (let p = 0; p < this.npan; p++) {
      const e = st.run[p], from = st.from[p], c0 = L.cloth[p], c1 = L.cloth[p + 1], cell = p % 2 ? bx : ax;
      const t0 = this.tops[p], t1 = this.tops[p + 1];
      const lift0 = (t0.y - y0) / this.poleH, lift1 = (t1.y - y0) / this.poleH;
      for (let ix = 0; ix < NX; ix++) {
        const f = ix / (NX - 1), fp = from ? 1 - (1 - f) * e : f * e;
        // along the arc between the two poles (a chord, bent out a little to follow the curve)
        const bx0 = c0[0] + (c1[0] - c0[0]) * fp, bz0 = c0[1] + (c1[1] - c0[1]) * fp;
        const nx = L.out[p][0] * (1 - fp) + L.out[p + 1][0] * fp, nz = L.out[p][1] * (1 - fp) + L.out[p + 1][1] * fp;
        const bow = (L.bow || 0) * 4 * fp * (1 - fp);
        const lift = Math.min(lift0, lift1) + (Math.max(lift0, lift1) - Math.min(lift0, lift1)) * (lift0 < lift1 ? fp : 1 - fp);
        const topY = y0 + (this.clothH - this.sag * 4 * fp * (1 - fp)) * Math.max(0, lift);
        // the perch pole's sway reaches the cloth beside it
        let sx = 0, sz = 0, sy = 0;
        if (st.sway) { const w = p + 1 === st.perch ? sm((fp - 0.55) / 0.45) : p === st.perch ? sm((0.45 - fp) / 0.45) : 0; sx = st.sway.x * w; sy = st.sway.y * w; sz = st.sway.z * w; }
        const ux = (from ? 1 - (1 - f) * e : f * e);
        for (let iy = 0; iy < NY; iy++) {
          const gg = iy / (NY - 1), i = p * NX * NY + iy * NX + ix, o3 = i * 3, o2 = i * 2;
          const belly = Math.sin(Math.PI * gg) * (0.4 + 0.6 * Math.sin(Math.PI * fp));
          const bl = bow + st.breath * belly * Math.sin(st.t * 1.1 + p * 1.7 + fp * 2.0) + (1 - e) * 0.05 * belly * Math.sin(st.t * 9 + fp * 6) + (st.flap ? st.flap[p] * belly * Math.sin(st.t * 7.5 - fp * 5) : 0);
          const yy = topY + (y0 - 0.006 - topY) * gg, hk = 1 - gg;
          P[o3] = bx0 + nx * bl + sx * hk; P[o3 + 1] = yy + sy * hk; P[o3 + 2] = bz0 + nz * bl + sz * hk;
          U[o2] = UB[o2] = (cell + aw * ux) / QW; U[o2 + 1] = UB[o2 + 1] = 1 - (ay + ah * gg) / QH;
        }
      }
      for (let i = p * NX * NY; i < (p + 1) * NX * NY; i++) { K[i * 4 + 2] = e > 0.002 ? 1 : 0; K[i * 4 + 3] = st.form; }
    }
    const a = this.geo.attributes; a.position.needsUpdate = a.uv.needsUpdate = a.aUvB.needsUpdate = a.aK.needsUpdate = true;
  }
  // a card along a line from A to B (w wide) that turns about it to face the eye
  billboard(b, A, B, w, E, cell, form) {
    const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, l = Math.hypot(ax, ay, az) || 1, dx = ax / l, dy = ay / l, dz = az / l;
    let ex = E.x - A.x, ey = E.y - A.y, ez = E.z - A.z; const dd = ex * dx + ey * dy + ez * dz; ex -= dx * dd; ey -= dy * dd; ez -= dz * dd;
    // across = along x toward-eye
    let cx = dy * ez - dz * ey, cy = dz * ex - dx * ez, cz = dx * ey - dy * ex; const cl = Math.hypot(cx, cy, cz) || 1; cx *= w / 2 / cl; cy *= w / 2 / cl; cz *= w / 2 / cl;
    const P = this.pos, o = b * 3;
    P[o] = B.x - cx; P[o + 1] = B.y - cy; P[o + 2] = B.z - cz; P[o + 3] = B.x + cx; P[o + 4] = B.y + cy; P[o + 5] = B.z + cz;
    P[o + 6] = A.x + cx; P[o + 7] = A.y + cy; P[o + 8] = A.z + cz; P[o + 9] = A.x - cx; P[o + 10] = A.y - cy; P[o + 11] = A.z - cz;
    const u0 = cell[0] / QW, u1 = (cell[0] + cell[2]) / QW, vT = 1 - cell[1] / QH, vB = 1 - (cell[1] + cell[3]) / QH, K = this.k;
    quad8(this.uv, b * 2, u0, vT, u1, vT, u1, vB, u0, vB); quad8(this.uvB, b * 2, u0, vT, u1, vT, u1, vB, u0, vB);
    for (let i = 0; i < 4; i++) { const q = (b + i) * 4; K[q] = 0; K[q + 1] = 0; K[q + 2] = 1; K[q + 3] = form; }
  }
}
