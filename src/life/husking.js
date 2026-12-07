// Eastman Johnson's hens, painted: for src/life/81564-husking-bee.js and the hen that gets out of it (src/escape/hen.js).
//
// In the foreground of his Husking Bee, Island of Nantucket (1876) the farm's fowls pick about among the stripped husks:
// a dark chestnut hen, a grey-white one with a dark tail seen from behind, a pale speckled one with her head up, two more
// with their heads down at the husks, and the cock, his hackle gold, a white patch on his wing and his tail a dark green
// sickle. He paints them as he paints everything in the field: soft masses in a few broad strokes, darker under and in
// the tail, the comb one dab of red, no outline and hardly a leg. Modelled in 3D, creatures read as models (the reviews of
// the 12-07 batch said so of every one), so here they are what he made: each pose painted once into one sheet by the 2D
// canvas, in strokes laid the way the feathers lie, and shown on flat cards turned to the eye. Side views (mirrored for
// the other way), and a back and a front, which dissolve in as a bird is seen end on, so a card is never seen edge on
// and nothing flips.
//
//   makeAtlas(col, { low, kinds })  a generator (a drawing at a time, so a build can be spread over frames) -> { tex, F }:
//                                   F[kind][pose] = { r: [u0, v0, du, dv], w, h, foot (metres) }
//   new Cards(n, tex)               n cards in one draw call (and soft shadows on the floor in the same call): put(...),
//                                   flat(...), then flush(eye x, eye z)
//   henView(x, z, hx, hz, ex, ez)   how a card at (x, z) heading (hx, hz) faces an eye at (ex, ez): { yaw, flip, along }
//   endMix(along)                   how far the back or front drawing has dissolved in (0: the side one only)
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const KINDS = ['brown', 'white', 'grey', 'cock'];
export const POSES = ['stand', 'walkA', 'walkB', 'peck', 'scratch', 'alert', 'back', 'front'];
// The sheet: a row of eight drawings (256 px square) for each kind. The drawings are at PX pixels to the metre; each
// one's foot at the middle of its cell's bottom edge, FOOT px up.
const CELL = 256, AW = CELL * 8, PX = 640, FOOT = 10;

function rngOf(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const css = (c, a = 1) => { const h = c.getHex(); return `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`; };

// ---- the birds' forms, in their own pixels: x ahead (the head's way), y up from the ground under the feet.
// body [cx, cy, rx, ry, tilt (+: the breast up)]; tail [points from its root out to its tip], tw its width at the root;
// neck [points from the shoulders to the head], nw its width at the shoulders; head [x, y, r]; legs [[hip x, hip y,
// foot x, foot y], near, far]. An end view: body an egg [cx, cy, rx, ry], the tail a mass seen over or behind it
// (mass [cx, cy, rx, ry]), the neck and head where they show.
const HEN = {
  stand: { body: [-6, 62, 66, 41, 0.12], tail: [[-50, 84], [-70, 106], [-80, 120]], tw: 36, neck: [[30, 84], [48, 106], [58, 120]], nw: 40, head: [60, 124, 13], legs: [[4, 30, 0, 0], [14, 30, 18, 0]] },
  walkA: { body: [-4, 60, 66, 41, 0.04], tail: [[-52, 80], [-74, 98], [-88, 110]], tw: 36, neck: [[32, 82], [54, 100], [70, 113]], nw: 38, head: [73, 116, 13], legs: [[4, 30, 22, 0], [14, 30, -12, 7]] },
  walkB: { body: [-4, 61, 66, 41, 0.06], tail: [[-52, 81], [-74, 100], [-88, 112]], tw: 36, neck: [[32, 82], [52, 102], [62, 118]], nw: 38, head: [64, 122, 13], legs: [[4, 30, -10, 0], [14, 30, 26, 7]] },
  peck: { body: [0, 56, 66, 41, -0.3], tail: [[-48, 94], [-62, 116], [-70, 130]], tw: 36, neck: [[38, 62], [56, 40], [70, 22]], nw: 36, head: [77, 15, 12], legs: [[6, 30, 2, 0], [16, 30, 18, 0]] },
  scratch: { body: [-2, 58, 66, 41, -0.15], tail: [[-52, 88], [-72, 108], [-82, 122]], tw: 36, neck: [[36, 72], [56, 62], [67, 50]], nw: 37, head: [71, 45, 12], legs: [[4, 30, -30, 9], [14, 30, 14, 0]] },
  alert: { body: [-8, 66, 62, 42, 0.36], tail: [[-52, 76], [-72, 96], [-84, 106]], tw: 34, neck: [[24, 96], [38, 126], [44, 146]], nw: 38, head: [46, 151, 13], legs: [[2, 32, -2, 0], [14, 32, 18, 0]] },
  back: { egg: [0, 54, 56, 46], mass: [12, 92, 26, 22], head: [46, 22, 10], legs: [[-12, 24, -14, 0], [12, 24, 14, 0]] },
  front: { egg: [0, 56, 48, 46], mass: [-4, 92, 30, 14], neck: [[0, 84], [3, 100], [5, 110]], nw: 34, head: [6, 116, 11], legs: [[-11, 24, -13, 0], [11, 24, 13, 0]] },
};
const COCK = {
  stand: { body: [-4, 84, 60, 42, 0.3], sickle: [[-44, 106], [-62, 148], [-84, 164], [-102, 148], [-108, 116]], tw: 30, neck: [[24, 108], [38, 142], [46, 168]], nw: 52, head: [48, 174, 14], legs: [[4, 48, 0, 0], [16, 48, 20, 0]] },
  walkA: { body: [-2, 82, 60, 42, 0.22], sickle: [[-44, 102], [-64, 144], [-88, 158], [-104, 140], [-108, 108]], tw: 30, neck: [[26, 106], [46, 138], [60, 158]], nw: 50, head: [63, 163, 14], legs: [[4, 48, 26, 0], [16, 48, -14, 9]] },
  walkB: { body: [-2, 83, 60, 42, 0.24], sickle: [[-44, 103], [-64, 145], [-88, 160], [-104, 142], [-108, 110]], tw: 30, neck: [[26, 106], [44, 140], [54, 164]], nw: 50, head: [56, 169, 14], legs: [[4, 48, -12, 0], [16, 48, 30, 9]] },
  peck: { body: [2, 72, 60, 42, -0.24], sickle: [[-42, 108], [-56, 152], [-78, 172], [-98, 162], [-108, 130]], tw: 30, neck: [[36, 80], [60, 50], [76, 26]], nw: 40, head: [83, 18, 13], legs: [[6, 48, 2, 0], [18, 48, 20, 0]] },
  scratch: { body: [-2, 80, 60, 42, 0.06], sickle: [[-44, 104], [-64, 148], [-88, 164], [-104, 146], [-108, 112]], tw: 30, neck: [[32, 98], [52, 96], [65, 83]], nw: 41, head: [70, 76, 13], legs: [[4, 48, -32, 11], [16, 48, 16, 0]] },
  alert: { body: [-6, 88, 58, 43, 0.44], sickle: [[-44, 108], [-60, 152], [-80, 172], [-98, 158], [-106, 126]], tw: 30, neck: [[20, 116], [30, 154], [36, 182]], nw: 52, head: [38, 188, 14], legs: [[2, 50, -2, 0], [16, 50, 20, 0]] },
  back: { egg: [0, 78, 54, 46], mass: [6, 136, 30, 42], cockFan: true, head: [4, 182, 12], legs: [[-13, 40, -15, 0], [13, 40, 15, 0]] },
  front: { egg: [0, 78, 48, 44], mass: [-4, 122, 38, 20], neck: [[0, 108], [0, 140], [0, 160]], nw: 46, head: [0, 172, 14], legs: [[-13, 40, -15, 0], [13, 40, 15, 0]] },
};
// His colours for each, as he mixed them (the work's own palette pulls them a little closer to the picture's).
const COLS = {
  brown: { base: '#5b3b23', light: '#8a6039', dark: '#2c1b10', tail: '#22160e', belly: '#3d2717', neck: '#66432a', fleck: '#9b7550', head: '#4a2f1c' },
  white: { base: '#a8a094', light: '#d6cfbf', dark: '#69625a', tail: '#2c2723', belly: '#7e776d', neck: '#c6bfb0', fleck: '#e8e3d6', back: '#3e3832', head: '#bdb6a8' },
  grey: { base: '#8a7762', light: '#bfac92', dark: '#4b3c2e', tail: '#2a2019', belly: '#6a5948', neck: '#9c8770', fleck: '#d8cbb5', head: '#7e6a55' },
  cock: { base: '#4a2d1b', light: '#7c502e', dark: '#23160e', tail: '#18211d', belly: '#2b1c13', neck: '#8e5f2c', hackle: '#c4923f', fleck: '#d8cfbf', sheen: '#2a4034', wing: '#d2c9b8', head: '#8a5a2a' },
};
const COMB = '#a52a1b', COMB_L = '#c94a33', BEAK = '#b39759', LEG = '#5c4a30', LEG_D = '#382a1b';

// ---- marks
// a tapered band through pts, w0 wide at the start and w1 at its end (rounded there)
function band(g, pts, w0, w1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) * 0.5;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fill();
  const e = pts[n - 1]; g.beginPath(); g.arc(e[0], e[1], w1 * 0.5, 0, TAU); g.fill();
}
function smooth(ctrl, k = 5) {
  const out = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  out.push(ctrl[ctrl.length - 1]); return out;
}
// One stroke of his: a loaded brush laid from (x0, y0) toward (x1, y1), full at the start and lifting off, with a
// bristle ridge or two of a lighter or darker touch along it.
function stroke(g, x0, y0, x1, y1, w, col, a, R, ridge = null) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, bend = (R() - 0.5) * 0.3 * d;
  const mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  g.globalAlpha = a; g.fillStyle = col;
  g.beginPath();
  g.moveTo(x0 + nx * w * 0.5, y0 + ny * w * 0.5);
  g.quadraticCurveTo(mx + nx * w * 0.5, my + ny * w * 0.5, x1 + nx * w * 0.2, y1 + ny * w * 0.2);
  g.quadraticCurveTo(x1 + dx / d * w * 0.25, y1 + dy / d * w * 0.25, x1 - nx * w * 0.2, y1 - ny * w * 0.2);
  g.quadraticCurveTo(mx - nx * w * 0.5, my - ny * w * 0.5, x0 - nx * w * 0.5, y0 - ny * w * 0.5);
  g.quadraticCurveTo(x0 - dx / d * w * 0.3, y0 - dy / d * w * 0.3, x0 + nx * w * 0.5, y0 + ny * w * 0.5);
  g.fill();
  if (ridge) {
    g.strokeStyle = ridge; g.lineCap = 'round';
    const o = (R() - 0.5) * w * 0.6, s = R() * 0.2, e = 0.5 + R() * 0.4;
    g.globalAlpha = a * (0.2 + R() * 0.25); g.lineWidth = Math.max(0.8, w * 0.2);
    g.beginPath(); g.moveTo(x0 + dx * s + nx * o, y0 + dy * s + ny * o); g.quadraticCurveTo(mx + nx * o, my + ny * o, x0 + dx * e + nx * o * 0.5, y0 + dy * e + ny * o * 0.5); g.stroke();
  }
  g.globalAlpha = 1;
}

// ---- one drawing, of kind in pose, with colours c: the soft mass on the layer canvas lay (its transform set so the foot
// is at 0, 0), then laid into the sheet g softened, and the few crisp touches on top (comb, beak, eye, a light stroke or
// two). (x ahead is to the left of the cell, y up is up.)
function* drawBird(g, lay, kind, pose, c, R) {
  const cock = kind === 'cock', P = (cock ? COCK : HEN)[pose], end = !!P.egg;
  // (a hen sits low in the husks, her legs hardly showing: her forms are drawn a little lower than her legs say)
  const lift = cock ? -2 : -7, X = x => -x, Y = y => -(y + lift), Yf = y => -y, xy = p => [X(p[0]), Y(p[1])];
  const B = end ? [P.egg[0], P.egg[1], P.egg[2], P.egg[3], 0] : P.body;
  // ---- the legs, behind everything: thin, three toes (he hardly shows them)
  const leg = ([hx, hy, fx, fy], near) => {
    // (sunk in the husks: the leg fades out toward the foot, and the husk at the feet is laid over it after)
    const gr = g.createLinearGradient(0, Y(hy), 0, Yf(0)); gr.addColorStop(0, css(near ? c.leg : c.legD, 0.85)); gr.addColorStop(0.6, css(near ? c.leg : c.legD, 0.45)); gr.addColorStop(1, css(c.legD, 0));
    g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = cock ? 4.6 : 3.6;
    const kx = (hx + fx) / 2 + (fy > 0 ? -6 : 2), ky = (hy + fy) / 2 + 2;
    g.beginPath(); g.moveTo(X(hx), Y(hy)); g.quadraticCurveTo(X(kx), Yf(ky), X(fx), Yf(fy)); g.stroke();
  };
  leg(P.legs[1], false); leg(P.legs[0], true);
  // ---- the mass, on the layer: each form filled in its own colour, back to front
  const l = lay;
  l.save(); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, l.canvas.width, l.canvas.height); l.restore();
  const tailCol = css(c.tail);
  const sickles = () => {
    // his cock's tail: a few dark sickle feathers, longest first, and the saddle hackle over their roots
    const s = smooth(P.sickle);
    for (let k = 0; k < 4; k++) {
      const f = 1 - k * 0.17, dy = -k * 6, pts = s.map(([x, y]) => [P.sickle[0][0] + (x - P.sickle[0][0]) * f, P.sickle[0][1] + (y - P.sickle[0][1]) * f + dy]);
      l.fillStyle = k % 2 ? css(c.dark) : tailCol; band(l, pts.map(xy), P.tw * (0.75 - k * 0.08), 4);
    }
  };
  if (end) {
    // behind: the tail's mass (the front view) or over (the back view, after the egg)
    const mass = () => { const [mx, my, rx, ry] = P.mass; l.fillStyle = tailCol; l.beginPath(); l.ellipse(X(mx), Y(my), rx, ry, 0, 0, TAU); l.fill(); if (P.cockFan) { l.beginPath(); for (const s of [-1, 1]) l.ellipse(X(mx + s * rx * 0.75), Y(my - ry * 0.35), rx * 0.42, ry * 0.8, s * 0.5, 0, TAU); l.fill(); } };
    if (pose === 'front') mass();
    if (pose === 'back') { const [hx, hy, hr] = P.head; l.fillStyle = css(c.head); l.beginPath(); l.arc(X(hx), Y(hy), hr, 0, TAU); l.fill(); }      // (behind the body: only what shows past it)
    l.fillStyle = css(c.base); l.beginPath(); l.ellipse(X(B[0]), Y(B[1]), B[2], B[3], 0, 0, TAU); l.fill();
    if (pose === 'back') mass();
  } else {
    if (P.tail) {
      // (the tail grows out of the back: its root well inside the body, in the body's colour, darkening out to the tip)
      const t = P.tail, r0 = [t[0][0] - (t[1][0] - t[0][0]) * 0.6, t[0][1] - (t[1][1] - t[0][1]) * 0.6], pts = smooth([r0, ...t]).map(xy);
      const gr = l.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
      gr.addColorStop(0, css(c.base)); gr.addColorStop(0.45, css(c.dark)); gr.addColorStop(1, tailCol); l.fillStyle = gr;
      band(l, pts, P.tw * 1.15, 18);
    }
    if (P.sickle) sickles();
    l.fillStyle = css(c.base); l.beginPath(); l.ellipse(X(B[0]), Y(B[1]), B[2], B[3], B[4], 0, TAU); l.fill();
  }
  if (P.neck) { l.fillStyle = css(c.neck); band(l, smooth(P.neck).map(xy), P.nw, P.head[2] * 1.7); }
  if (P.neck || pose !== 'back') { const [hx, hy, hr] = P.head; l.fillStyle = css(c.head); l.beginPath(); l.arc(X(hx), Y(hy), hr, 0, TAU); l.fill(); }
  // ---- the light from above and the shade under, inside the mass only
  l.globalCompositeOperation = 'source-atop';
  { const top = B[1] + B[3], bot = B[1] - B[3], gr = l.createLinearGradient(0, Y(top + 40), 0, Y(bot)); gr.addColorStop(0, css(c.light, 0.3)); gr.addColorStop(0.5, css(c.base, 0)); gr.addColorStop(0.82, css(c.belly, 0.35)); gr.addColorStop(1, css(c.dark, 0.5)); l.fillStyle = gr; l.fillRect(-150, -260, 300, 270); }
  if (kind === 'white' && !end) {
    // (his white hen is dark over the back toward the tail, as she is in the picture)
    const gr = l.createRadialGradient(X(B[0] - B[2] * 0.5), Y(B[1] + B[3] * 0.5), 2, X(B[0] - B[2] * 0.5), Y(B[1] + B[3] * 0.5), B[2] * 0.8);
    gr.addColorStop(0, css(c.back, 0.8)); gr.addColorStop(1, css(c.back, 0)); l.fillStyle = gr; l.fillRect(-150, -260, 300, 270);
  }
  if (kind === 'white' && pose === 'back') { const gr = l.createRadialGradient(X(0), Y(B[1] + B[3] * 0.6), 2, X(0), Y(B[1] + B[3] * 0.6), B[2] * 0.9); gr.addColorStop(0, css(c.back, 0.7)); gr.addColorStop(1, css(c.back, 0)); l.fillStyle = gr; l.fillRect(-150, -260, 300, 270); }
  yield;
  // ---- his strokes, broad and few, laid the way the feathers lie: along the body from the breast back, down the
  // neck, out along the tail; lighter on the back, darker under
  const nBody = cock ? 260 : 230;
  for (let i = 0; i < nBody; i++) {
    const a = R() * TAU, r = Math.sqrt(R()) * 0.95, lx = Math.cos(a) * B[2] * r, ly = Math.sin(a) * B[3] * r, t = B[4];
    const x = B[0] + lx * Math.cos(t) - ly * Math.sin(t), y = B[1] + lx * Math.sin(t) + ly * Math.cos(t), hy = ly / B[3];
    const ang = end ? Math.PI / 2 + (x - B[0]) / B[2] * 0.5 + (R() - 0.5) * 0.4 : Math.PI + t - 0.3 * hy + (R() - 0.5) * 0.45;
    const len = 6 + R() * 11, w = 4 + R() * 5;
    let col = hy > 0.3 ? (R() < 0.55 ? c.light : c.base) : hy < -0.35 ? (R() < 0.6 ? c.dark : c.belly) : (R() < 0.45 ? c.base : R() < 0.5 ? c.belly : c.light);
    if (kind === 'white' && !end && x < B[0] - 8 && hy > -0.1 && R() < 0.5) col = c.back;
    if (cock && !end && hy > -0.1 && hy < 0.7 && x < B[0] + 18 && x > B[0] - 34 && R() < 0.45) col = c.wing;      // (the white on his wing)
    if (hy < 0.05 && R() < 0.1) col = c.husk;      // (the husk colour through them, low down, as he lets the ground into his birds)
    const xs = X(x), ys = Y(y), dx = -Math.cos(ang) * len, dy = -Math.sin(ang) * len;
    stroke(l, xs - dx * 0.3, ys - dy * 0.3, xs + dx * 0.7, ys + dy * 0.7, w, css(col), 0.28 + R() * 0.42, R, R() < 0.5 ? css(c.light) : css(c.dark));
    if (i % 60 === 59) yield;
  }
  if (P.neck) for (let i = 0; i < (cock ? 44 : 18); i++) {
    // down the neck from the head (his hackle on the cock: long gold strokes)
    const s = smooth(P.neck), j = Math.floor(R() * (s.length - 1)), f = R(), x = s[j][0] + (s[j + 1][0] - s[j][0]) * f + (R() - 0.5) * P.nw * 0.6, y = s[j][1] + (s[j + 1][1] - s[j][1]) * f;
    const a = Math.atan2(s[j][1] - s[j + 1][1], s[j][0] - s[j + 1][0]) - (cock && !end ? 0.35 * (1 - j / s.length) : 0), len = (cock ? 22 : 12) + R() * 12, w = (cock ? 6 : 6) + R() * 4;
    const col = cock ? (R() < 0.4 ? c.hackle : R() < 0.55 ? c.neck : c.base) : (R() < 0.55 ? c.neck : R() < 0.5 ? c.light : c.base);
    stroke(l, X(x), Y(y), X(x + Math.cos(a) * len), Y(y + Math.sin(a) * len), w, css(col), 0.25 + R() * 0.3, R, css(c.light));
  }
  if (!end) for (let i = 0; i < (cock ? 26 : 14); i++) {
    const s = smooth(P.tail || P.sickle), j = Math.floor(R() * (s.length - 1) * 0.8), f = R(), x = s[j][0] + (s[j + 1][0] - s[j][0]) * f, y = s[j][1] + (s[j + 1][1] - s[j][1]) * f + (R() - 0.5) * P.tw * 0.5;
    const a = Math.atan2(s[j + 1][1] - s[j][1], s[j + 1][0] - s[j][0]), len = 16 + R() * 14, w = 5 + R() * 5;
    const col = cock ? (R() < 0.22 ? c.sheen : R() < 0.7 ? c.tail : c.dark) : (R() < 0.6 ? c.tail : R() < 0.6 ? c.dark : c.base);
    stroke(l, X(x), Y(y), X(x + Math.cos(a) * len), Y(y + Math.sin(a) * len), w, css(col), 0.3 + R() * 0.3, R, cock ? css(c.sheen) : null);
  }
  yield;
  // the tail's tuft seen end on: his dark strokes over it too, never a smooth dome
  if (end && P.mass) { const [mx, my, rx, ry] = P.mass; for (let i = 0; i < (cock ? 50 : 30); i++) { const a = R() * TAU, r = Math.sqrt(R()) * 0.9, x = mx + Math.cos(a) * rx * r, y = my + Math.sin(a) * ry * r, len = 8 + R() * 10, ang = Math.PI / 2 + (x - mx) / rx * 0.7 + (R() - 0.5) * 0.4; stroke(l, X(x), Y(y - len * 0.4), X(x + Math.cos(ang) * len * 0.3), Y(y + len * 0.6), 4 + R() * 4, css(cock ? (R() < 0.25 ? c.sheen : R() < 0.6 ? c.tail : c.dark) : (R() < 0.6 ? c.tail : c.dark)), 0.35 + R() * 0.35, R); } }
  // flecks of light (his speckled hen most)
  for (let i = 0; i < (kind === 'grey' ? 22 : kind === 'white' ? 8 : cock ? 3 : 0); i++) {
    const a = R() * TAU, r = Math.sqrt(R()) * 0.85, x = B[0] + Math.cos(a) * B[2] * r, y = B[1] + Math.sin(a) * B[3] * r;
    stroke(l, X(x), Y(y), X(x) + 4 + R() * 4, Y(y) + 1 + R() * 2, 3 + R() * 2, css(c.fleck), 0.4 + R() * 0.35, R);
  }
  l.globalCompositeOperation = 'source-over';
  yield;
  // ---- the edge, broken all round: dabs across it from inside to out, in the colours there, and bites taken out of it,
  // so the form is a fuzzy mass and never an outline
  {
    const edgeAt = () => {
      const r = R();
      if (r < 0.68 || (!P.tail && !P.sickle && !P.neck)) { const a = R() * TAU, lx = Math.cos(a) * B[2], ly = Math.sin(a) * B[3], t = B[4]; return [B[0] + lx * Math.cos(t) - ly * Math.sin(t), B[1] + lx * Math.sin(t) + ly * Math.cos(t), Math.cos(a + t), Math.sin(a + t), ly / B[3]]; }
      const pl = (r < 0.84 && (P.tail || P.sickle)) ? (P.tail || P.sickle) : (P.neck || P.tail || P.sickle), w = (pl === P.neck ? P.nw : P.tw) * 0.45, sp = smooth(pl), j = Math.floor(R() * (sp.length - 1)), f = R();
      const dx = sp[j + 1][0] - sp[j][0], dy = sp[j + 1][1] - sp[j][1], d = Math.hypot(dx, dy) || 1, sg = R() < 0.5 ? 1 : -1, nx = -dy / d * sg, ny = dx / d * sg;
      return [sp[j][0] + dx * f + nx * w * (1 - 0.6 * j / sp.length), sp[j][1] + dy * f + ny * w * (1 - 0.6 * j / sp.length), nx, ny, ny];
    };
    for (let i = 0; i < (cock ? 120 : 100); i++) {
      // (laid along the edge, leaning out a little, so it softens and breaks the form and never bristles)
      const [x, y, nx, ny, hy] = edgeAt(), len = 7 + R() * 7, sg = R() < 0.5 ? 1 : -1, lean = 0.2 + R() * 0.35, ox = -ny * sg * Math.cos(lean) + nx * Math.sin(lean), oy = nx * sg * Math.cos(lean) + ny * Math.sin(lean);
      const col = hy > 0.3 ? (R() < 0.5 ? c.light : c.base) : hy < -0.3 ? (R() < 0.3 ? c.husk : c.belly) : c.base;
      stroke(l, X(x - nx * 2 - ox * len * 0.4), Y(y - ny * 2 - oy * len * 0.4), X(x + ox * len * 0.6), Y(y + oy * len * 0.6), 4.5 + R() * 3.5, css(col), 0.22 + R() * 0.28, R);
      if (i % 50 === 49) yield;
    }
    l.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < (cock ? 40 : 34); i++) { const [x, y, nx, ny] = edgeAt(), sg = R() < 0.5 ? 1 : -1, len = 6 + R() * 6; stroke(l, X(x + nx * 3 + ny * sg * len * 0.5), Y(y + ny * 3 - nx * sg * len * 0.5), X(x - nx * 2 - ny * sg * len * 0.5), Y(y - ny * 2 + nx * sg * len * 0.5), 3 + R() * 3, '#000', 0.25 + R() * 0.3, R); }
    l.globalCompositeOperation = 'source-over';
  }
  // ---- the head: comb, wattle, beak, eye (a dab each, as his are)
  {
    const [hx, hy, hr] = P.head, cs = cock ? 1.6 : 1;
    if (pose === 'back') {
      // (a hen's head is down at the side, the comb's red low beside her; the cock's is up over his back, the comb on top of it)
      l.fillStyle = COMB; l.globalAlpha = 0.8; l.beginPath();
      if (cock) l.ellipse(X(hx), Y(hy + hr * 0.85), 2.4 * cs, 5 * cs, 0, 0, TAU); else l.ellipse(X(hx + hr * 0.4), Y(hy - hr * 0.2), 3.4 * cs, 4.4 * cs, 0.5, 0, TAU);
      l.fill(); l.globalAlpha = 1;
    } else if (pose === 'front') {
      l.fillStyle = COMB; l.beginPath(); l.ellipse(X(hx), Y(hy + hr + 2 * cs), 2.8 * cs, 6 * cs, 0, 0, TAU); l.fill();
      l.fillStyle = COMB_L; l.globalAlpha = 0.5; l.beginPath(); l.ellipse(X(hx) - 1, Y(hy + hr + 4 * cs), 1.3 * cs, 2.8 * cs, 0, 0, TAU); l.fill(); l.globalAlpha = 1;
      l.fillStyle = COMB; l.globalAlpha = 0.9; l.beginPath(); l.ellipse(X(hx - 2.6), Y(hy - hr * 0.85), 2.6 * cs, 4 * cs, 0, 0, TAU); l.ellipse(X(hx + 2.6), Y(hy - hr * 0.85), 2.6 * cs, 4 * cs, 0, 0, TAU); l.fill(); l.globalAlpha = 1;
      l.fillStyle = BEAK; l.beginPath(); l.moveTo(X(hx - 2.6), Y(hy - 1)); l.lineTo(X(hx + 2.6), Y(hy - 1)); l.lineTo(X(hx), Y(hy - 6)); l.closePath(); l.fill();

    } else {
      // (the head faces ahead, to the left of the cell, and tips down with the neck in a peck)
      const down = pose === 'peck' ? 0.9 : pose === 'scratch' ? 0.45 : 0, ca = Math.cos(down), sa = Math.sin(down);
      const at = (ax, ay) => [X(hx + ax * ca + ay * sa), Y(hy - ax * sa + ay * ca)];
      l.fillStyle = COMB;
      // (one soft dab of red along the crown, a little lumpy: the cock's tall)
      { const [x0, y0] = at(hr * 0.5, hr * 0.75), [x1, y1] = at(-hr * 0.45, hr * 0.8), [xm, ym] = at(hr * 0.05, hr * (cock ? 1.35 : 1.05));
        l.beginPath(); l.moveTo(x0, y0); l.quadraticCurveTo(xm + (x0 - x1) * 0.25, ym - (cock ? 6 : 3), xm, ym); l.quadraticCurveTo(xm - (x0 - x1) * 0.3, ym - (cock ? 5 : 2), x1, y1); l.closePath(); l.fill();
        l.beginPath(); l.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x0 - x1) * 0.5 + 1, cock ? 4 : 3, 0, 0, TAU); l.fill(); }
      l.fillStyle = COMB_L; l.globalAlpha = 0.45; { const [x, y] = at(hr * 0.15, hr * 1.05); l.beginPath(); l.ellipse(x, y, 2, cock ? 4 : 2.4, 0, 0, TAU); l.fill(); } l.globalAlpha = 1;
      l.fillStyle = COMB; { const [x, y] = at(hr * 0.68, -hr * 0.78); l.beginPath(); l.ellipse(x, y, 2.6 * (cock ? 1.3 : 1), cock ? 6.5 : 4, 0, 0, TAU); l.fill(); }
      l.fillStyle = BEAK; { const [x0, y0] = at(hr * 0.8, hr * 0.2), [x1, y1] = at(hr * 1.5, -hr * 0.1), [x2, y2] = at(hr * 0.8, -hr * 0.3); l.beginPath(); l.moveTo(x0, y0); l.lineTo(x1, y1); l.lineTo(x2, y2); l.closePath(); l.fill(); }
      { const [x, y] = at(hr * 0.25, hr * 0.15); l.fillStyle = 'rgba(28,20,12,0.9)'; l.beginPath(); l.arc(x, y, 1.5, 0, TAU); l.fill(); }
    }
  }
  yield;
  // ---- into the sheet, softened a little (his edges are lost and found)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(lay.canvas.width / CELL) * 1.2}px)`; g.drawImage(lay.canvas, lay.ox, lay.oy); g.filter = 'none'; g.restore();
  yield;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.35; g.drawImage(lay.canvas, lay.ox, lay.oy); g.restore();
  // ---- the feet in the husk: a few of his pale straws laid low across them
  for (let i = 0; i < 9; i++) {
    const x = (R() - 0.5) * (end ? 60 : 70) + (end ? 0 : 6), y = 1 + R() * 6, len = 14 + R() * 20, a = (R() - 0.5) * 0.5;
    const col = R() < 0.5 ? c.husk : R() < 0.5 ? c.huskL : c.huskD;
    stroke(g, X(x) - Math.cos(a) * len * 0.5, Yf(y) - Math.sin(a) * len * 0.5, X(x) + Math.cos(a) * len * 0.5, Yf(y) + Math.sin(a) * len * 0.5, 2.2 + R() * 2, css(col), 0.55 + R() * 0.35, R);
  }
}

// The sheet of drawings, a drawing at a time (yield between them). col(hex) gives a colour (the work's palette near
// it); low: half size; kinds: only these rows (the hen that gets out paints her own row when the show has not).
export function* makeAtlas(col, { low = false, kinds = KINDS } = {}) {
  const S = low ? 0.5 : 1, H = CELL * kinds.length, cv = document.createElement('canvas'); cv.width = AW * S; cv.height = H * S;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const lc = document.createElement('canvas'); lc.width = lc.height = CELL * S; const lay = lc.getContext('2d', { willReadFrequently: true });
  const F = {};
  for (const kind of kinds) {
    const row = kinds.indexOf(kind), K = COLS[kind], c = {}; for (const k of Object.keys(K)) c[k] = col(K[k]);
    c.leg = new THREE.Color(LEG); c.legD = new THREE.Color(LEG_D); c.husk = col('#b39a68'); c.huskL = col('#d2c196'); c.huskD = col('#8a7450');
    F[kind] = {};
    for (let i = 0; i < POSES.length; i++) {
      const pose = POSES[i], x0 = i * CELL, y0 = row * CELL, R = rngOf(81564 + KINDS.indexOf(kind) * 97 + i * 13);
      g.setTransform(S, 0, 0, S, (x0 + CELL / 2) * S, (y0 + CELL - FOOT) * S);
      lay.setTransform(S, 0, 0, S, (CELL / 2) * S, (CELL - FOOT) * S); lay.ox = x0 * S; lay.oy = y0 * S;
      yield* drawBird(g, lay, kind, pose, c, R);
      g.setTransform(1, 0, 0, 1, 0, 0);
      // (the canvas's v runs down; the texture's up)
      F[kind][pose] = { r: [x0 / AW, 1 - (y0 + CELL) / H, CELL / AW, CELL / H], w: CELL / PX, h: CELL / PX, foot: FOOT / PX };
      yield;
    }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  return { tex, F, canvas: cv };
}

// ---- the cards: Kano Yasunobu's (src/life/yasunobu.js, on the Monkey Trainers' branch), with a soft shadow kind.
// TINT: the room is tone-mapped and graded after it is drawn (src/finish.js), which lifts a mid tone; the cards are
// tinted down so his browns sit on the floor as they sit on his canvas.
export const TINT = 0.8;
const _E = new THREE.Euler(), _Q = new THREE.Quaternion(), _V = new THREE.Vector3(), _S = new THREE.Vector3(), _A = new THREE.Matrix4(), _Z = new THREE.Vector3(0, 0, 1);
export class Cards {
  constructor(n, tex, key = 'husking-cards') {
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    this.rect = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.misc = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.rect.setUsage(THREE.DynamicDrawUsage); this.misc.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aRect', this.rect); geo.setAttribute('aMisc', this.misc);
    const u = this.u = { uGone: { value: 0 } };
    const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(TINT, TINT, TINT), fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.userData.u = u;
    m.onBeforeCompile = sh => {
      sh.uniforms.uGone = u.uGone;
      sh.vertexShader = 'attribute vec4 aRect; attribute vec4 aMisc; varying vec4 vCard; varying vec2 vLoc;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = aRect.xy + vec2(aMisc.x > 0.5 ? 1.0 - uv.x : uv.x, uv.y) * aRect.zw; vCard = aMisc; vLoc = uv;`);
      sh.fragmentShader = 'uniform float uGone; varying vec4 vCard; varying vec2 vLoc;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    float show = vCard.y;
    if (vCard.z > 0.5) {
      // a soft shadow on the floor (no picture: a dark ellipse, falling off)
      float d = length((vLoc - 0.5) * 2.0);
      diffuseColor = vec4(0.07, 0.05, 0.035, (1.0 - smoothstep(0.15, 1.0, d)) * show);
    } else {
      // drawn in, or out, in broad soft patches, the dark marks last
      vec2 q = vLoc * 6.0;
      float nn = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6)) * sin(q.y * 1.13 + 1.5 * sin(q.x * 0.71 + 2.1));
      float lum = dot(diffuseColor.rgb, vec3(0.33));
      float key = 0.8 * nn + 0.2 * (1.0 - clamp(lum * 1.6, 0.0, 1.0));
      diffuseColor.a *= smoothstep(key - 0.12, key + 0.12, show * 1.25 - 0.12);
      // two drawings in one place, one going and one coming: each keeps the pools the other leaves, on the same noise,
      // so together they always cover it (w > 0 keeps m2 < w, w < 0 keeps m2 >= -w)
      float xf = vCard.w;
      if (xf != 0.0) { float m2 = 0.5 + 0.5 * sin(vLoc.x * 9.0 + 1.7 * sin(vLoc.y * 7.5 + 0.6)) * sin(vLoc.y * 10.0 + 1.5 * sin(vLoc.x * 5.5 + 2.1)); if (xf > 0.0 ? m2 >= xf : m2 < -xf) discard; }
      if (uGone > 0.0) { float hh = fract(sin(dot(floor(gl_FragCoord.xy / 2.0), vec2(12.9898, 78.233))) * 43758.5453); if (hh < uGone * 1.02) discard; }
    }
    if (diffuseColor.a < 0.02) discard;
  }`);
    };
    m.forceSinglePass = true; m.customProgramCacheKey = () => key;
    this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.renderOrder = 6;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.n = n; this.slots = Array.from({ length: n }, () => ({ on: false, m: new THREE.Matrix4(), r: [0, 0, 0, 0], f: 0, s: 1, kind: 0, xf: 0, d: 0 }));
    this.order = Array.from({ length: n }, (_, i) => i);
  }
  // card i: foot at (x, y, z) facing yaw; turned by roll about a point pivot metres up it; drawing fr at scale; flip;
  // show (0..1, drawn in); xf, a cross-dissolve with another card in the same place (k for the one coming, -k going)
  put(i, x, y, z, yaw, roll, pivot, fr, scale, flip, show, xf = 0) {
    const S = this.slots[i]; S.on = show > 0.002; if (!S.on) return;
    _E.set(0, yaw, 0); _Q.setFromEuler(_E);
    S.m.compose(_V.set(x, y, z), _Q, _S.set(1, 1, 1));
    if (roll) { _A.makeTranslation(0, pivot, 0); S.m.multiply(_A); _A.makeRotationAxis(_Z, roll); S.m.multiply(_A); _A.makeTranslation(0, -pivot, 0); S.m.multiply(_A); }
    _A.makeScale(fr.w * scale, fr.h * scale, 1); S.m.multiply(_A); _A.makeTranslation(0, -fr.foot / fr.h, 0); S.m.multiply(_A);
    S.r[0] = fr.r[0]; S.r[1] = fr.r[1]; S.r[2] = fr.r[2]; S.r[3] = fr.r[3]; S.f = flip ? 1 : 0; S.s = Math.min(1, show); S.kind = 0; S.xf = xf;
  }
  // a soft shadow lying on the floor at (x, y, z): w across, d deep, its long side along yaw; a its darkness
  flat(i, x, y, z, yaw, w, d, a) {
    const S = this.slots[i]; S.on = a > 0.002; if (!S.on) return;
    _E.set(-Math.PI / 2, yaw, 0, 'YXZ'); _Q.setFromEuler(_E);
    S.m.compose(_V.set(x, y, z), _Q, _S.set(w, d, 1)); _A.makeTranslation(0, -0.5, 0); S.m.multiply(_A);
    S.r[0] = S.r[1] = S.r[2] = S.r[3] = 0; S.f = 0; S.s = Math.min(1, a); S.kind = 1; S.xf = 0;
  }
  off(i) { this.slots[i].on = false; }
  allOff() { for (const S of this.slots) S.on = false; this.mesh.count = 0; }
  // the cards on: the shadows first, then back to front from the eye at (ex, ez)
  flush(ex, ez) {
    let n = 0; const o = this.order;
    for (let i = 0; i < this.n; i++) { const S = this.slots[i]; if (!S.on) continue; S.d = S.kind ? 1e9 : (S.m.elements[12] - ex) ** 2 + (S.m.elements[14] - ez) ** 2; o[n++] = i; }
    for (let a = 1; a < n; a++) { const v = o[a], d = this.slots[v].d; let b = a - 1; while (b >= 0 && this.slots[o[b]].d < d) { o[b + 1] = o[b]; b--; } o[b + 1] = v; }
    const R = this.rect.array, M = this.misc.array;
    for (let k = 0; k < n; k++) { const S = this.slots[o[k]]; this.mesh.setMatrixAt(k, S.m); R[k * 4] = S.r[0]; R[k * 4 + 1] = S.r[1]; R[k * 4 + 2] = S.r[2]; R[k * 4 + 3] = S.r[3]; M[k * 4] = S.f; M[k * 4 + 1] = S.s; M[k * 4 + 2] = S.kind; M[k * 4 + 3] = S.xf; }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; this.rect.needsUpdate = true; this.misc.needsUpdate = true;
  }
}

// The way a card faces the eye, and whether a drawing that faces "ahead" (to the left of its card) must be mirrored for
// a bird heading (hx, hz) at (x, z) seen from (ex, ez): { yaw, flip, along } (along: the heading's cosine to the eye).
const _view = { yaw: 0, flip: false, along: 0 };
export function henView(x, z, hx, hz, ex, ez) {
  const tx = ex - x, tz = ez - z, tl = Math.hypot(tx, tz) || 1, hl = Math.hypot(hx, hz) || 1;
  _view.yaw = Math.atan2(tx, tz);
  const rx = tz / tl, rz = -tx / tl;      // (the eye's right, along the ground: the card's +x)
  _view.flip = (hx * rx + hz * rz) / hl > 0; _view.along = (hx * tx + hz * tz) / (hl * tl);
  return _view;
}
// A bird's look, kept from frame to frame: which drawing it shows (a side pose, mirrored or not, or its back or front),
// and the one before while it dissolves away. The end drawing is taken within about 20 degrees of head on or tail on and
// given back only outside about 30 (so it never flickers at the edge), and every change dissolves over a short, fixed
// time and is done: no blend is ever held.
export const DISSOLVE = 0.1;
export function newLook() { return { cur: null, flip: false, prev: null, pflip: false, since: 9, end: false }; }
// Into cards a and a + 1 of C: the bird of `kind` in `pose` (a side drawing), at o = { x, y, z, hx, hz, scale, show },
// seen from (ex, ez); st its look (newLook()), dt the time since the last frame.
export function putHen(C, a, F, kind, pose, st, dt, o, ex, ez) {
  const v = henView(o.x, o.z, o.hx, o.hz, ex, ez), al = Math.abs(v.along), fr = F[kind];
  if (st.end) { if (al < 0.86) st.end = false; } else if (al > 0.94) st.end = true;
  const name = st.end ? (v.along > 0 ? 'front' : 'back') : pose, flip = st.end ? false : !v.flip;
  if (name !== st.cur || flip !== st.flip) {
    if (st.cur) { st.prev = st.cur; st.pflip = st.flip; st.since = 0; } else st.since = 9;
    st.cur = name; st.flip = flip;
  } else st.since += dt;
  const k = st.since / DISSOLVE;
  if (k < 1 && st.prev) {
    C.put(a, o.x, o.y, o.z, v.yaw, 0, 0, fr[st.prev], o.scale, st.pflip, o.show, -Math.max(0.001, k));
    C.put(a + 1, o.x, o.y, o.z, v.yaw, 0, 0, fr[st.cur], o.scale, st.flip, o.show, Math.max(0.001, k));
  } else { C.put(a, o.x, o.y, o.z, v.yaw, 0, 0, fr[st.cur], o.scale, st.flip, o.show, 0); C.off(a + 1); }
}
