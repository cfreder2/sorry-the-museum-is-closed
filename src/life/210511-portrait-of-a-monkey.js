// India (Rajasthan, Mewar, Udaipur), attributed to the "Stipple Master", A Monumental Portrait of a Monkey
// (c. 1705-1710), Gallery 142. The word: stride.
//
// Opaque watercolour and gold on paper, nearly sixty centimetres across: one monkey, close to life size, crossing a
// flat sage-green ground from left to right, a strip of grass with small plants under his hands and a red border
// round him. The museum says that, the monkey-god Hanuman apart, monkeys are rarely the subject of portraits in India,
// and that this is "a study of an extraordinary simian: one with human features complete with a beard, pale eyes, and
// long, slender hands"; that an inscription on the back names him and says he "comes from" a Nawab, most likely a
// commander who served the Mughal emperors; that it is dated 1705/10 and attributed to the anonymous painter now
// called the Stipple Master, who worked with his patron Maharana Amar Singh II of Mewar. So this is a portrait of one
// animal who was known by name, by a court painter, and no more than that: he is not Hanuman and nothing here treats
// him as anyone but himself.
//
// What only this picture has is the step. Three of his limbs are on the ground; the far hand has just left it and is
// turned up at the wrist, the fingers in the air: he has been one step from done for three hundred years. And the
// cord: it runs from his orange collar up to the curl of his tail, which carries it, and from the curl away in a long
// slack line to an iron ring with a red knot and tassel at the picture's edge. It hangs loose everywhere.
//
// Look, and his ground comes out over the floor under the picture, sage toward the wall and grass along the front,
// its edge breaking into dots; his plants stand in it. He comes as he was made, in dots, the pale face first and
// the tail last: more than twice the painted size, his back as high as the toy, and flat, in his own plane beside the
// wall, in profile as he is painted. He stands exactly as in the picture. His eye closes and opens; the tip of his
// tail tightens on the cord; his weight comes back a little. Then the lifted hand goes forward, still turned up, is
// laid down ahead of the other, and the step is finished: a soft pat in the grass. He walks on: a hand and a foot of
// the same side nearly together, as the picture has them, each put where it will stand and left there until it is
// lifted; his forehand rising over the hand he stands on and sinking onto the next; the head carried level; the tail
// high and swaying; what hangs at his collar swinging. The cord goes with him, from the collar up to the tail's curl
// and from the curl over his head and down to the grass ahead of him, and along the grass in loose turns to its ring,
// which lies at the end of his ground as it sits at the edge of his picture: the nearer he comes to it the wider
// the cord wanders, and at no moment is any of it straight. A stride and a third, three quarters of a metre, and he
// stands under his picture with his head up. While you keep looking he stays: he blinks, the tail sways, and now and
// then the near hand is lifted and turned up, as the far one is in the picture, and put down again. When you stop he
// goes as he came, in dots, the tail first and the face last, and his ground after him.
//
// The other monkey in this museum is Seurat's (27992-la-grande-jatte.js): a small round creature of its own that
// bolts from under a bench and is chased through the building. This one is nothing like it, on purpose: he is a
// portrait, he never runs, nobody follows him and he follows nobody, he does not leave the strip of his own ground,
// and nothing of his gets out into the rooms (no escapee: the only creature here wears a collar and a cord, and to
// have him loose and herded home by lamps would be to act out his catching; a named court animal walking the length
// of his own picture needs no chase). The toy cannot push or touch him and nothing lingers.
//
// How he is made: two draw calls. He is one mesh cut from one sheet of paint, every point of it placed each frame.
// The trunk and the head are cut to outlines measured on the picture; the tail and the four limbs are ribbons that
// bend with no corner (each limb two bones, placed by where its hand or foot stands; the shoulders glide forward with
// the reach, which is how he gets his long stride); the hands are cut out finger by finger. The paint is his: flat
// opaque colour inside a fine brown line, and the turning of a form done in stipple, a thin wash of the dark and then
// dots of it, more and more until they close (the dark back, the glow of tan on the flank, the belly going to pink,
// the white chest, the beard a grey ruff from the ear round the jaw, the hands and feet pale). Nothing takes the
// room's light and nothing casts a shadow, as nothing does in the picture. The cord is a thin round line, the ring a
// ring, the plants small flat sprays. The ground is one flat mesh with one shader. The same dots bring him in and
// take him out: each stays where it will lie. Seen from the front he keeps to his plane; from far round to the side
// the plane turns part of the way to the eye, so he is never a line.
//
// How far it reaches (measured over the whole run): he, his cord and his plants keep between 1.16 m left of the
// picture's middle and 1.46 m right of it, 0.69 to 1.23 m out from the wall, and under 0.83 m from the floor, which
// is 0.55 m below the picture; he walks in a plane 0.86 m out. His ground, with its wandering edge, lies within
// 1.5 m left and 1.7 m right, 0.4 to 1.45 m out. Nothing climbs the wall. Nothing else hangs within ten metres along this
// wall; the sculptures of the gods in this room stand more than three metres off and nothing of this goes near them.
// With motion reduced the sway of the tail, the cord and the head is halved and the footfalls are softer; at any
// setting nothing flashes, spins or sounds suddenly.
//
// The only sound is his hands and feet on the grass. There is no music and no instrument: nothing is put here to say
// where the picture is from. His name is in the museum's note and is not put on the screen (it is also a name people
// bear, and a classroom is a place where that could be turned on a child). He is not given a keeper, a post or a
// wall to be tied to; the cord is never drawn tight, never pulled by anything, and never moves him. What the painter
// shows between his hind legs is left out: this is a game for classrooms.
import * as THREE from 'three';
import { lifeFor, ease, ramp, lerp, clamp01, rng, canvasTexture } from '../paintlife.js';
import { noise } from './stagecraft.js';

const TAU = Math.PI * 2;

// ---- his measures. Everything below is measured on the picture as the game holds it (843 pixels across), x to the
// right and y up from the line his hands and feet stand on, and stood in the room at SC metres to the pixel: a little
// over twice the painted size, so the back is as high as the toy.
const SC = 0.0014, GY = 606, X0 = 410;
const P = (x, y) => [x, GY - y];                       // a point as measured on the picture (y down), made y up
const U0 = -0.6, OUT0 = 0.86;                          // where the middle of him stands as the show begins (along the wall, out from it)
const LIFT = 0.02;                                     // his ground line above the floor (the patch of ground lies under it)
// ---- the walk: STRIDE pixels to a cycle, S_END cycles in all; it begins T_GO seconds in, at RATE cycles a second
const STRIDE = 380, S_END = 1.37, T_GO = 2.3, RATE = 0.3, RAMP = 0.6;
const CRUISE = (S_END - RATE * RAMP) / RATE, T_ARR = T_GO + CRUISE + 2 * RAMP;
function cycles(T) {
  const x = T - T_GO; if (x <= 0) return 0;
  if (x >= CRUISE + 2 * RAMP) return S_END;
  if (x < RAMP) return 0.5 * RATE * x * x / RAMP;
  if (x < RAMP + CRUISE) return 0.5 * RATE * RAMP + RATE * (x - RAMP);
  const y = CRUISE + 2 * RAMP - x; return S_END - 0.5 * RATE * y * y / RAMP;
}
const pace = T => { const x = T - T_GO; return x <= 0 || x >= CRUISE + 2 * RAMP ? 0 : x < RAMP ? x / RAMP : x < RAMP + CRUISE ? 1 : (CRUISE + 2 * RAMP - x) / RAMP; };

// ---- the joints, on the trunk
const SH_N = P(550, 490), SH_F = P(538, 482), HIP_N = P(255, 348), HIP_F = P(232, 346);
const NAPE = P(549, 366), NECK = P(586, 420), THROAT = P(601, 459), TAILROOT = P(176, 304), EYE = P(661, 381);
// ---- the four limbs. root: the joint; a, b: the two bones; ph: where in its cycle it is as painted; duty: the part of
// the cycle it is on the ground; reach: how far ahead of its joint it is put down; bend: which way its middle joint
// goes; len: the hand or foot; flat/peel: how the hand lies, and how far it tips up on its fingers before it leaves;
// part: how much of its time on the ground that tipping takes; h0: the wrist or ankle above the ground; lift: how high it
// is carried; glide: how far the shoulder goes with the reach; z: how far in front of the trunk's plane it lies (metres);
// k: its size (the far limbs are a little smaller); plant0: where it stands in the picture (lift0: where it has just left).
const LIMB = {
  nf: { root: SH_N, a: 94, b: 76, glide: 38, ph: 0.14, duty: 0.6, reach: 166, bend: -1, len: 62, flat: -0.1, peel: -0.55, part: 0.2, h0: 13, lift: 26, z: 0.016, strip: 'arm', k: 1, plant0: 715, fore: true },
  ff: { root: SH_F, a: 89, b: 72, glide: 36, ph: 0.64, duty: 0.6, reach: 166, bend: -1, len: 62, flat: -0.1, peel: -0.55, part: 0.2, h0: 13, lift: 26, z: -0.012, strip: 'arm', k: 0.95, lift0: 379.2, fore: true },
  nh: { root: HIP_N, a: 128, b: 120, ph: 0.2, duty: 0.74, reach: 68, bend: 1, len: 100, flat: -0.17, peel: -1.25, part: 0.35, h0: 22, lift: 20, z: 0.012, strip: 'leg', k: 1, plant0: 258 },
  fh: { root: HIP_F, a: 126, b: 122, ph: 0.7, duty: 0.74, reach: 68, bend: 1, len: 100, flat: -0.17, peel: -1.25, part: 0.35, h0: 22, lift: 20, z: -0.016, strip: 'leg', k: 0.95, plant0: 31 },
};
const ARM_W = [[0, 26], [0.15, 26.5], [0.35, 24.5], [0.55, 22], [0.8, 16], [1, 12.5]];
const LEG_W = [[0, 44], [0.2, 41], [0.45, 34], [0.6, 26], [0.8, 19], [1, 15.5]];
const prof = (W, s) => { for (let i = 1; i < W.length; i++) if (s <= W[i][0]) return lerp(W[i - 1][1], W[i][1], (s - W[i - 1][0]) / (W[i][0] - W[i - 1][0])); return W[W.length - 1][1]; };
// ---- outlines, as he drew them (picture pixels, y down; made smooth below)
const TORSO = [[150, 292], [180, 284], [215, 277], [255, 272], [300, 270], [345, 271], [390, 275], [430, 283], [465, 294], [495, 308], [520, 325], [540, 345], [552, 366],
  [575, 385], [598, 405], [611, 430], [607, 455], [601, 472], [592, 494], [580, 514], [566, 528], [550, 537], [533, 538], [514, 531], [495, 520], [475, 508], [450, 492], [425, 478],
  [400, 463], [375, 448], [350, 432], [325, 415], [305, 402], [290, 421], [270, 441], [245, 449], [220, 441], [200, 430], [180, 410], [160, 385], [146, 355], [139, 325], [141, 305]];
const HEAD = [[552, 385], [550, 372], [556, 352], [568, 339], [585, 332], [605, 331], [628, 333], [648, 338], [665, 346], [677, 358], [683, 370], [685, 382], [687, 396], [691, 408],
  [689, 416], [684, 422], [688, 428], [684, 434], [680, 441], [668, 450], [655, 457], [640, 463], [622, 462], [606, 456], [597, 446], [585, 432], [572, 415], [560, 398]];
const TAIL = [[176, 304], [150, 295], [122, 278], [97, 252], [78, 220], [68, 185], [70, 150], [84, 120], [108, 100], [140, 88], [180, 84], [220, 87], [260, 96], [300, 108], [340, 120],
  [375, 126], [400, 122], [418, 108], [424, 92], [419, 78], [408, 72], [399, 76], [398, 85], [404, 90]];
// A hand, from the wrist (fingers along x, the back of it up): four long fingers, as he gives them.
// The beard: from under the ear, down the cheek and round the jaw.
const BEARD = [[598, 381], [611, 384], [626, 394], [641, 406], [652, 419], [658, 434], [657, 449], [648, 462], [634, 468], [616, 468], [601, 460], [590, 447], [585, 430], [588, 408], [593, 392]];
const HAND = [[0, 12.5], [13, 13.2], [25, 14], [40, 15.8], [54, 17.4], [61, 17.6], [63.5, 16], [61, 14.2], [52, 13], [40, 11.6], [28, 9.6],
  [42, 9.9], [56, 9.6], [64, 9], [67.5, 7.2], [65, 5.2], [56, 5], [42, 4.6], [28.5, 3.6], [42, 2.8], [55, 1], [63, -1.2], [66, -3.4], [63, -5], [54, -3.8], [42, -2.6], [28, -2.6],
  [40, -5], [50, -8.2], [56, -11.5], [57.5, -14], [54.5, -15], [47, -13], [37, -10.5], [25, -9.5], [13, -11.5], [0, -12.5]];
// ---- the cord, tail to ground: how far along (0..1) and how high (pixels) it hangs, as it leaves the curl of the tail
const HANG = [[0, 520], [0.12, 458], [0.27, 402], [0.42, 356], [0.55, 318], [0.66, 266], [0.76, 190], [0.85, 110], [0.92, 50], [0.97, 14], [1, 3]];
const G_AHEAD = 520, G_OUT = 0.17, RING_U = 1.36, RING_Z = 0.23;      // where it comes down, ahead of his middle; and the ring it ends in
const NA = 18, NB = 30, NG = 44, SIDES = 5, CORD_R = 0.0027;
const KNUCKLE = 0.41, TOES = 0.5;                       // how much of a hand is palm; how far the fingers stay behind as the palm tips up
const HIPS = P(250, 348), PITCH = 0.14, RISE0 = 0.5 - 0.5 * Math.cos(TAU * -0.82);      // the trunk turns about the hips; how far (radians) between the low and the high of a stride
const TONE = 0.72;                                     // his paint is opaque and takes no light from the room: this much of it, so he sits in the dark gallery as the picture does on its wall
const NL = 22, CAP = 4, CAP_OFF = [0.97, 0.77, 0.47, 0.17], CAP_W = [0.26, 0.64, 0.88, 0.985], BLEND = 0.2;      // a limb's sections; the round top of it, inside the body

// ---- the sheet of paint everything is cut from (1024 x 1024)
const AW = 1024;
const CELL = {
  torso: { x: 2, y: 2, w: 780, h: 500, px: 125, py: 258, sc: 780 / 487 },
  head: { x: 790, y: 2, w: 232, h: 217, px: 545, py: 326, sc: 232 / 152 },
  arm: { x: 2, y: 508, w: 440, h: 104 }, leg: { x: 2, y: 616, w: 500, h: 150 }, tail: { x: 2, y: 770, w: 1020, h: 60 },
  hand: { x: 520, y: 508, w: 228, h: 120, px: -5, py: -20, sc: 3 },
  lid: { x: 792, y: 224, w: 40, h: 24 }, orn: { x: 840, y: 224, w: 64, h: 84 }, tassel: { x: 910, y: 224, w: 56, h: 84 },
  red: { x: 972, y: 224, w: 44, h: 24 }, iron: { x: 972, y: 256, w: 44, h: 24 },
  sprig: [{ x: 792, y: 312, w: 112, h: 94 }, { x: 908, y: 312, w: 112, h: 94 }, { x: 792, y: 410, w: 112, h: 94 }, { x: 908, y: 410, w: 112, h: 94 }],
};
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const blob = (x, y, cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot), dx = x - cx, dy = y - cy, a = (dx * c + dy * s) / rx, b = (-dx * s + dy * c) / ry; return Math.exp(-(a * a + b * b)); };
const sstep = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
// His way of turning a form: a thin wash of the dark over the light, and then dots of the dark, more and more of
// them, until they close. t: how dark (0..1); A, B: the light and the dark; into o.
function stip(o, i, j, t, A, B) {
  const h = hash(i >> 1, j >> 1), g = (hash(i + 91, j + 37) - 0.5) * 0.07;
  const k = clamp01(t * 0.55 + (t > 0.04 + h * 0.92 ? 0.45 : 0) + g);
  o[0] = A[0] + (B[0] - A[0]) * k; o[1] = A[1] + (B[1] - A[1]) * k; o[2] = A[2] + (B[2] - A[2]) * k; o[3] = 255;
}
function fillCell(g, c, fn) {
  const img = g.createImageData(c.w, c.h), d = img.data, o = [0, 0, 0, 255];
  for (let j = 0, q = 0; j < c.h; j++) for (let i = 0; i < c.w; i++, q += 4) { fn(i, j, o); d[q] = o[0]; d[q + 1] = o[1]; d[q + 2] = o[2]; d[q + 3] = o[3]; }
  g.putImageData(img, c.x, c.y);
}
// Draw in a cell in the picture's own pixels.
function inCell(g, c, draw) { g.save(); g.beginPath(); g.rect(c.x, c.y, c.w, c.h); g.clip(); g.translate(c.x, c.y); g.scale(c.sc, c.sc); g.translate(-c.px, -c.py); draw(); g.restore(); }
// A closed (or open) run of points made smooth: n points to each span (Catmull-Rom).
function smooth(pts, n, closed = true) {
  const out = [], N = pts.length, at = i => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let q = 0; q < n; q++) {
      const t = q / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
        0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]);
    }
  }
  if (!closed) out.push(pts[N - 1].slice());
  return out;
}
const pathOf = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };

function paintSheet(g, C, torsoPts, headPts) {
  const R = {}; for (const k in C) R[k] = hexRGB(C[k]);
  g.clearRect(0, 0, AW, AW); g.lineCap = 'round'; g.lineJoin = 'round';
  const mix3 = (o, a, b, k) => { o[0] = a[0] + (b[0] - a[0]) * k; o[1] = a[1] + (b[1] - a[1]) * k; o[2] = a[2] + (b[2] - a[2]) * k; return o; };
  const A = [0, 0, 0], B = [0, 0, 0];

  // ---- the trunk: dark along the back and over the shoulder, his glow of tan on the flank, the belly going to
  // pink, the neck and chest nearly white
  { const c = CELL.torso;
    fillCell(g, c, (i, j, o) => {
      const x = c.px + i / c.sc, y = c.py + j / c.sc;
      const tan = blob(x, y, 338, 324, 92, 58, 0.05), flank = blob(x, y, 392, 405, 98, 62, 0.56), chest = blob(x, y, 560, 478, 46, 92, 0.2), neck = blob(x, y, 578, 408, 40, 46), mid = blob(x, y, 368, 366, 62, 44, 0.4);
      const pale = Math.max(chest, neck), lightest = Math.max(tan * 0.9, flank, mid * 0.95, pale * 1.12), sum = tan + flank + pale + 1e-4;
      A[0] = (R.tan[0] * tan + R.pink[0] * flank + R.pale[0] * pale) / sum; A[1] = (R.tan[1] * tan + R.pink[1] * flank + R.pale[1] * pale) / sum; A[2] = (R.tan[2] * tan + R.pink[2] * flank + R.pale[2] * pale) / sum;
      mix3(B, R.fur, R.haunch, sstep(340, 190, x) * 0.7);
      stip(o, i, j, 1 - clamp01(lightest * 1.22 - 0.06), A, B);
    });
    inCell(g, c, () => {
      // the collar: an orange cord round the neck, close under the head
      g.strokeStyle = C.line; g.globalAlpha = 0.55; g.lineWidth = 8.5; g.beginPath(); g.moveTo(546, 381); g.quadraticCurveTo(566, 430, 602, 458); g.stroke();
      g.strokeStyle = C.collar; g.globalAlpha = 1; g.lineWidth = 6; g.beginPath(); g.moveTo(546, 381); g.quadraticCurveTo(566, 430, 602, 458); g.stroke();
      g.strokeStyle = C.collarHi; g.globalAlpha = 0.6; g.lineWidth = 1.6; g.beginPath(); g.moveTo(547.5, 380); g.quadraticCurveTo(567.5, 428.5, 603, 456.5); g.stroke();
      g.globalAlpha = 0.85; g.strokeStyle = C.line; g.lineWidth = 2.6; pathOf(g, torsoPts); g.stroke(); g.globalAlpha = 1;
    });
  }
  // ---- the head: a pale face, the beard a dark ruff from the ear round the jaw, a pale eye
  { const c = CELL.head;
    fillCell(g, c, (i, j, o) => {
      const x = c.px + i / c.sc, y = c.py + j / c.sc;
      const beard = sstep(6, -10, sdPoly(x, y, BEARD));
      const soft = blob(x, y, 566, 362, 24, 24) * 0.3 + blob(x, y, 674, 424, 16, 13) * 0.22 + blob(x, y, 640, 352, 40, 14) * 0.08;
      stip(o, i, j, clamp01(Math.max(beard * 0.9, soft)), R.face, beard > 0.25 ? R.beard : R.shade);
    });
    inCell(g, c, () => {
      // the ear
      g.fillStyle = C.ear; g.strokeStyle = C.line; g.lineWidth = 1.5; g.globalAlpha = 0.95; g.beginPath(); g.ellipse(594, 391, 9, 17, 0.12, 0, TAU); g.fill(); g.globalAlpha = 0.75; g.stroke();
      g.strokeStyle = C.rose; g.globalAlpha = 0.7; g.lineWidth = 1.6; g.beginPath(); g.ellipse(595, 392, 4.5, 11, 0.12, 1.2, 5.2); g.stroke();
      // the eye: the rose round it, the pale iris, a small pupil, the lid drawn over it
      const rg = g.createRadialGradient(661, 381, 2, 661, 381, 13); rg.addColorStop(0, C.rose); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(661, 381); g.scale(1, 0.62); g.translate(-661, -381); g.globalAlpha = 0.42; g.fillStyle = rg; g.beginPath(); g.arc(661, 381, 13, 0, TAU); g.fill(); g.restore();
      g.globalAlpha = 1; g.fillStyle = C.iris; g.beginPath(); g.moveTo(654, 381.6); g.quadraticCurveTo(661, 372.4, 668.8, 380.6); g.quadraticCurveTo(661.5, 387.6, 654, 381.6); g.fill();
      g.fillStyle = C.ink; g.beginPath(); g.arc(662.2, 380.3, 2.15, 0, TAU); g.fill();
      g.strokeStyle = C.line; g.globalAlpha = 0.9; g.lineWidth = 0.95; g.beginPath(); g.moveTo(653.4, 381.9); g.quadraticCurveTo(661, 372, 669.4, 380.4); g.stroke();
      g.globalAlpha = 0.5; g.lineWidth = 0.7; g.beginPath(); g.moveTo(654, 381.8); g.quadraticCurveTo(661.5, 388, 669, 380.8); g.stroke();
      // the nostril, the mouth, the chin
      g.globalAlpha = 0.9; g.fillStyle = C.ink; g.beginPath(); g.ellipse(686.4, 410.2, 2.6, 1.8, -0.4, 0, TAU); g.fill();
      g.strokeStyle = C.line; g.globalAlpha = 0.9; g.lineWidth = 1.4; g.beginPath(); g.moveTo(666, 430.5); g.quadraticCurveTo(678, 431.5, 688, 428); g.stroke();
      g.globalAlpha = 0.85; g.lineWidth = 2.4; pathOf(g, headPts); g.stroke(); g.globalAlpha = 1;
    });
  }
  // ---- a fore limb, laid out straight: pale at the shoulder, grey down the arm and darker along its back, pale again at the hand
  { const c = CELL.arm;
    fillCell(g, c, (i, j, o) => {
      const s = i / c.w, v = j / c.h, light = 1 - sstep(0.08, 0.42, s) + sstep(0.78, 0.97, s);
      mix3(A, R.pale, R.hand, sstep(0.3, 0.8, s));
      stip(o, i, j, clamp01((1 - light) * (0.5 + 0.62 * v)), A, R.fur);
    });
    edges(g, c, C.line, 0.1);
  }
  // ---- a hind limb: dark from the haunch down, the foot pale
  { const c = CELL.leg;
    fillCell(g, c, (i, j, o) => {
      const s = i / c.w, v = j / c.h;
      mix3(B, R.haunch, R.fur, sstep(0.2, 0.6, s));
      stip(o, i, j, clamp01((1 - sstep(0.82, 0.985, s) * 0.97) * (0.8 + 0.3 * v)), R.hand, B);
    });
    edges(g, c, C.line, 0.06);
  }
  // ---- the tail: dark, darker toward its edges
  { const c = CELL.tail;
    fillCell(g, c, (i, j, o) => { const v = j / c.h; stip(o, i, j, clamp01(0.42 + 0.55 * Math.pow(Math.abs(2 * v - 1), 1.4) + 0.2 * (v - 0.5) + (hash(i >> 4, j >> 3) - 0.5) * 0.16), R.tailHi, R.tailLo); });
    edges(g, c, C.ink, 0);
  }
  // ---- a hand: pale, the fingers drawn apart with his fine line
  { const c = CELL.hand;
    fillCell(g, c, (i, j, o) => { const x = c.px + i / c.sc; stip(o, i, j, clamp01(0.2 - x / 160) + (hash(i >> 2, j >> 2) < 0.08 ? 0.25 : 0), R.hand, R.shade); });
    g.save(); g.beginPath(); g.rect(c.x, c.y, c.w, c.h); g.clip(); g.translate(c.x, c.y); g.scale(c.sc, c.sc); g.translate(-c.px, 12.5 + 7.5); g.scale(1, -1);
    g.strokeStyle = C.line; g.globalAlpha = 0.8; g.lineWidth = 1.3; pathOf(g, HAND, false); g.stroke();
    g.restore(); g.globalAlpha = 1;
  }
  // ---- the eyelid; the cord's red; the ring's iron
  { const c = CELL.lid; g.fillStyle = C.face; g.fillRect(c.x, c.y, c.w, c.h); g.fillStyle = C.ink; g.globalAlpha = 0.8; g.fillRect(c.x, c.y + c.h - 5, c.w, 5); g.globalAlpha = 1; }
  { const c = CELL.red; fillCell(g, c, (i, j, o) => stip(o, i, j, hash(i >> 1, j >> 1) < 0.25 ? 0.5 : 0.1, R.cord, R.cordLo)); }
  { const c = CELL.iron; fillCell(g, c, (i, j, o) => stip(o, i, j, 0.25 + 0.5 * (j / c.h), R.iron, R.ink)); }
  // ---- what hangs at the throat: two small loops of gold, and a loop of the red cord
  { const c = CELL.orn; g.save(); g.translate(c.x, c.y);
    g.strokeStyle = C.line; g.lineWidth = 8.5; g.globalAlpha = 0.5; g.beginPath(); g.arc(24, 22, 11, 0, TAU); g.stroke(); g.beginPath(); g.arc(28, 44, 9, 0, TAU); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = C.gold; g.lineWidth = 6; g.beginPath(); g.arc(24, 22, 11, 0, TAU); g.stroke(); g.beginPath(); g.arc(28, 44, 9, 0, TAU); g.stroke();
    g.strokeStyle = C.goldHi; g.lineWidth = 1.8; g.beginPath(); g.arc(24, 22, 12, 3.4, 5.2); g.stroke(); g.beginPath(); g.arc(28, 44, 10, 3.4, 5.2); g.stroke();
    g.strokeStyle = C.cord; g.lineWidth = 6; g.beginPath(); g.moveTo(36, 12); g.bezierCurveTo(58, 26, 58, 72, 40, 76); g.bezierCurveTo(28, 78, 30, 58, 40, 52); g.stroke();
    g.restore(); }
  // ---- the knot at the ring and its tassel
  { const c = CELL.tassel; g.save(); g.translate(c.x, c.y);
    g.fillStyle = C.cordLo; g.beginPath(); g.ellipse(28, 16, 12, 10, 0, 0, TAU); g.fill(); g.fillStyle = C.cord; g.beginPath(); g.ellipse(27, 15, 9.5, 7.5, 0, 0, TAU); g.fill();
    g.strokeStyle = C.cord; g.lineWidth = 4; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(28, 22); g.quadraticCurveTo(22 + q * 2.4, 46, 12 + q * 6.4, 78 - Math.abs(q - 2.5) * 3); g.stroke(); }
    g.strokeStyle = C.cordLo; g.lineWidth = 1.5; for (let q = 0; q < 5; q++) { g.beginPath(); g.moveTo(28, 26); g.quadraticCurveTo(24 + q * 2.4, 46, 15 + q * 6.4, 74); g.stroke(); }
    g.restore(); }
  // ---- the little plants of his grass: a spray of narrow leaves from one root
  CELL.sprig.forEach((c, n) => {
    const r = rng(310 + n * 17); g.save(); g.translate(c.x, c.y);
    const leaves = 7 + Math.floor(r() * 4);
    for (let q = 0; q < leaves; q++) {
      const a = lerp(-1.25, 1.25, (q + 0.2 + 0.6 * r()) / leaves), len = (44 + 40 * r()) * (1 - 0.3 * Math.abs(a) / 1.25), bx = 56 + (r() - 0.5) * 6, by = 91;
      const tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len, mx = bx + Math.sin(a * 0.55) * len * 0.55, my = by - Math.cos(a * 0.55) * len * 0.6, w = 3.2 + 2 * r();
      const nx = Math.cos(a) * w, ny = Math.sin(a) * w;
      g.fillStyle = r() < 0.3 ? C.leafHi : C.leaf; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx - nx, my - ny, tx, ty); g.quadraticCurveTo(mx + nx, my + ny, bx, by); g.fill();
      g.strokeStyle = C.leafLo; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, tx, ty); g.stroke(); g.globalAlpha = 1;
    }
    g.restore();
  });
}
// How far a point is outside a closed outline (less than nothing: inside it).
function sdPoly(x, y, V) {
  let d = Infinity, inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const ax = V[j][0], ay = V[j][1], bx = V[i][0], by = V[i][1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
    const t = clamp01((wx * ex + wy * ey) / (ex * ex + ey * ey)), dx = wx - ex * t, dy = wy - ey * t; d = Math.min(d, dx * dx + dy * dy);
    if ((ay > y) !== (by > y) && x < ax + (y - ay) * ex / ey) inside = !inside;
  }
  return inside ? -Math.sqrt(d) : Math.sqrt(d);
}
// His line along both edges of a limb laid out straight (from `from` of the way along it).
function edges(g, c, col, from) {
  const gr = g.createLinearGradient(c.x, 0, c.x + c.w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(Math.max(0.001, from), 'rgba(0,0,0,0)'); gr.addColorStop(Math.min(0.999, from + 0.12), col); gr.addColorStop(1, col);
  g.save(); g.globalAlpha = 0.8; g.fillStyle = from > 0 ? gr : col; g.fillRect(c.x, c.y, c.w, 3.2); g.fillRect(c.x, c.y + c.h - 3.2, c.w, 3.2); g.restore();
}

// The slack cord on the ground: a line that turns left and right as it goes (its heading swings W either way, n times
// along it), so it keeps its length however near its two ends are. Where one unit of it ends, for a swing of W: [x, z].
function meander(W, n, N, out) {
  let x = 0, z = 0; out[0] = 0; out[1] = 0;
  for (let i = 1; i <= N; i++) { const a = W * Math.sin(TAU * n * (i - 0.5) / N + 0.5); x += Math.cos(a) / N; z += Math.sin(a) / N; out[i * 2] = x; out[i * 2 + 1] = z; }
  return out;
}

lifeFor(210511, {
  title: /^A Monumental Portrait of a Monkey/,
  word: 'stride',
  stage: { out: 1.5, half: 1.45, cam: { dist: 2.8, side: 0.32, height: 0.55, fov: 52, lookU: 0.16, lookOut: 0.7, lookH: 0.8, floorOut: 1.36 } },
  wake: 2, ret: 2.2,

  build(L) {
    const Pl = L.pal, hex = (h, a = 0.16) => '#' + Pl.near(h, a).getHexString();
    const C = this.C = {
      fur: hex('#584c45'), haunch: hex('#63524a'), tan: hex('#b0866a', 0.1), pink: hex('#c9a089', 0.1), pale: hex('#dabba5', 0.1), face: hex('#dab89f', 0.1), shade: hex('#9a8272'),
      beard: hex('#75625a'), hand: hex('#b39b8b', 0.1), tailHi: hex('#786960'), tailLo: hex('#463b36'), line: hex('#5a4034'), ink: hex('#2c211c'), ear: hex('#dcb7a2', 0.1), rose: hex('#c98d7e', 0.1),
      iris: hex('#d9cdb8', 0.05), cord: hex('#ad4a4c', 0.1), cordLo: hex('#84363a', 0.1), collar: hex('#d2653a', 0.05), collarHi: hex('#eb9a62', 0.05), gold: hex('#b08f52', 0.1), goldHi: hex('#e0c98a', 0.05),
      iron: hex('#8a8474'), leaf: hex('#566138'), leafHi: hex('#77803f'), leafLo: hex('#3c4628'), sage: hex('#a39d6c', 0.1), grass: hex('#85835a', 0.1), grassLo: hex('#5f6340', 0.1),
    };
    const torsoPts = smooth(TORSO, 3), headPts = smooth(HEAD, 3);
    const tex = this.tex = canvasTexture(AW, AW, g => paintSheet(g, C, torsoPts, headPts));
    tex.anisotropy = 4;

    // ---- one mesh; every point of him placed each frame
    const uv = [], col = [], when = [], idx = []; let nv = 0;
    const vert = (u, v, t, w) => { uv.push(u / AW, 1 - v / AW); col.push(t, t * 0.97, t * 0.95); when.push(w); return nv++; };
    const whenAt = x => 0.2 + 0.4 * (1 - clamp01((x - 50) / 740));              // he comes from the face back to the tail
    // a flat shape cut to its outline (points in the picture's pixels, or a hand's own)
    const cut = (pts, c, t, w, flipY = false) => {
      const o = nv, sh = pts.map(p => new THREE.Vector2(p[0], p[1]));
      for (const p of pts) vert(c.x + (p[0] - c.px) * c.sc, c.y + (flipY ? (12.5 + 7.5 - p[1]) : (p[1] - c.py)) * c.sc, t, typeof w === 'number' ? w : w(p));
      for (const f of THREE.ShapeUtils.triangulateShape(sh, [])) idx.push(o + f[0], o + f[1], o + f[2]);
      return { o, n: pts.length, rest: pts };
    };
    // a ribbon of n sections along a cell laid out straight
    const ribbon = (n, c, t, w, cap = 0, at = null) => {
      const o = nv;
      for (let j = -cap; j < n; j++) { const s = j < 0 ? 0.16 * CAP_OFF[cap + j] : at ? at[j] : j / (n - 1), u = c.x + 1.5 + (c.w - 3) * s,      // (the round top takes its paint from the same length of the limb below it, turned over)
        ww = typeof w === 'number' ? w : w(Math.max(0, s)); vert(u, c.y + 0.6, t, ww); vert(u, c.y + c.h - 0.6, t, ww); }
      for (let j = 0; j < n + cap - 1; j++) { const a = o + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      return { o: o + cap * 2, n, cap };
    };
    const quad = (c, t, w, inset = 1) => { const o = nv; vert(c.x + inset, c.y + inset, t, w); vert(c.x + c.w - inset, c.y + inset, t, w); vert(c.x + c.w - inset, c.y + c.h - inset, t, w); vert(c.x + inset, c.y + c.h - inset, t, w); idx.push(o, o + 2, o + 1, o, o + 3, o + 2); return { o }; };
    const tube = (n, c, w0, w1, closed = false) => {
      const o = nv;
      for (let j = 0; j < n; j++) for (let q = 0; q < SIDES; q++) vert(c.x + 2 + (c.w - 4) * (j / (n - 1)), c.y + 3 + (c.h - 6) * (q / (SIDES - 1)), 1, lerp(w0, w1, j / (n - 1)));
      for (let j = 0; j < (closed ? n : n - 1); j++) for (let q = 0; q < SIDES; q++) { const a = o + j * SIDES + q, b = o + ((j + 1) % n) * SIDES + q, a1 = o + j * SIDES + (q + 1) % SIDES, b1 = o + ((j + 1) % n) * SIDES + (q + 1) % SIDES; idx.push(a, b, a1, a1, b, b1); }
      return { o, n };
    };

    const parts = this.parts = {};
    for (const key of ['fh', 'ff']) { const lm = LIMB[key], w = whenAt(lm.root[0]); parts[key] = { rib: ribbon(NL, CELL[lm.strip], lm.k * 0.93, w, CAP), hand: cut(HAND, CELL.hand, lm.k * 0.95, w, true) }; }
    // the tail: where it runs in the picture, as a length and a heading all the way along
    { const dense = smooth(TAIL.map(p => P(p[0], p[1])), 10, false), cum = [0];
      for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
      // (sections close together where it curls: the last sixth of it has a third of them)
      const NT = this.NT = 62, len = this.tailLen = cum[cum.length - 1], th = this.tailTh = new Float32Array(NT), ts = this.tailS = new Float32Array(NT);
      for (let j = 0; j < NT; j++) ts[j] = j <= 40 ? 0.84 * j / 40 : 0.84 + 0.16 * (j - 40) / (NT - 41);
      let prev = 0;
      for (let j = 0, q = 1; j < NT; j++) {
        const sl = Math.min(len - 0.5, Math.max(0.5, ts[j] * len)); while (q < cum.length - 1 && cum[q] < sl) q++;
        let a = Math.atan2(dense[q][1] - dense[q - 1][1], dense[q][0] - dense[q - 1][0]);
        if (j) { while (a - prev > Math.PI) a -= TAU; while (a - prev < -Math.PI) a += TAU; }
        th[j] = prev = a;
      }
      parts.tail = ribbon(NT, CELL.tail, 1, sg => 0.6 + 0.2 * sg, 0, ts);
    }
    parts.torso = cut(torsoPts, CELL.torso, 1, p => whenAt(p[0]));
    parts.head = cut(headPts, CELL.head, 1, 0.2);
    parts.lid = quad(CELL.lid, 1, 0.3, 3);
    parts.orn = quad(CELL.orn, 1, 0.3);
    for (const key of ['nh', 'nf']) { const lm = LIMB[key], w = whenAt(lm.root[0]); parts[key] = { rib: ribbon(NL, CELL[lm.strip], 1, w, CAP), hand: cut(HAND, CELL.hand, 1, w, true) }; }
    parts.cordA = tube(NA, CELL.red, 0.72, 0.8);
    parts.cordB = tube(NB + NG, CELL.red, 0.8, 1.0);
    const dyn = nv;                                    // (everything before this moves; the rest is laid once)
    parts.ring = tube(22, CELL.iron, 0.34, 0.34, true);
    parts.tassel = quad(CELL.tassel, 1, 0.36);
    const SPRIGS = this.sprigs = [], r = rng(210511);
    for (let i = 0; i < 17; i++) {
      const u = lerp(-1.2, 1.44, (i + 0.15 + 0.7 * r()) / 17), back = i % 4 === 2, out = back ? -(0.07 + 0.1 * r()) : 0.06 + 0.27 * r(), w = 0.07 + 0.045 * r();
      SPRIGS.push({ u, out, w, h: w * (0.75 + 0.2 * r()), yaw: (r() - 0.5) * 0.9, q: quad(CELL.sprig[i % 4], 0.9 + 0.2 * r(), 0.06 + 0.2 * Math.abs(u - 0.1) / 1.3) });
    }

    const geo = new THREE.BufferGeometry(), pos = this.pos = new Float32Array(nv * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    geo.setAttribute('aWhen', new THREE.BufferAttribute(new Float32Array(when), 1));
    geo.setIndex(idx);
    this.dyn = dyn;
    const U = this.U = { uK: { value: 0 } };
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(TONE, TONE, TONE), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
    // (he comes and goes as he was made: in dots, each where it will stay)
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWhen; varying float vWhen;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWhen = aWhen;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK; varying float vWhen;')
        .replace('#include <map_fragment>', `#include <map_fragment>
  { float ap = clamp((uK - vWhen) / 0.3, 0.0, 1.0); vec2 cq = floor(vMapUv * 380.0); if (fract(sin(dot(cq, vec2(127.1, 311.7))) * 43758.5453) >= ap) discard; }`);
    };
    mat.customProgramCacheKey = () => 'monkey210511';
    const mesh = this.mesh = new THREE.Mesh(geo, mat); mesh.name = 'portrait-of-a-monkey';
    mesh.position.copy(L.floor(0, OUT0)); mesh.rotation.y = L.yawOut; mesh.visible = false;
    L.add(mesh);

    // ---- his ground: the flat sage of the picture, and along the front of it the strip of grass he walks on. Its edge
    // is broken into dots, and it is no wider than the walk.
    { const F = (u, o) => { const p = L.floor(u, o); return [p.x, p.y, p.z]; }, a = F(-1.8, 0.2), b = F(1.95, 0.2), c = F(1.95, 1.6), d = F(-1.8, 1.6);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
      const gu = this.gu = { uSpread: { value: 0 }, uO: { value: L.floor(0, 0).clone() }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
        uSage: { value: new THREE.Color(C.sage) }, uGrass: { value: new THREE.Color(C.grass) }, uLo: { value: new THREE.Color(C.grassLo) } };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, gu);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform float uSpread; uniform vec3 uO, uSage, uGrass, uLo; uniform vec4 uAx; vec3 fCol; float fA;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }`)
          .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  // a long strip with round ends, its edge wandering; how far inside it this point is
  vec2 dd = abs(vec2(su - 0.1, so - 0.92)) - vec2(1.42, 0.35) + 0.3; float sd = length(max(dd, 0.0)) + min(max(dd.x, dd.y), 0.0) - 0.3;
  sd += (vn(vec2(su, so) * 2.3 + 1.7) - 0.5) * 0.3 + (vn(vec2(su, so) * 8.0 + 3.1) - 0.5) * 0.08;
  float dens = smoothstep(0.02, -0.17, sd);
  // dots, 6 mm apart, thinning to nothing at the edge
  vec2 gp = vec2(su, so) / 0.006, cell = floor(gp); float hh = h21(cell), rr = length(fract(gp) - 0.5 - (vec2(h21(cell + 7.0), h21(cell + 13.0)) - 0.5) * 0.3);
  float dot1 = mix(1.0 - smoothstep(0.3, 0.42, rr), 1.0, smoothstep(0.55, 0.9, dens));
  float grow = abs(su + 0.3) / 1.75 + hh * 0.22;
  fA = step(hh, dens * 1.04) * dot1 * smoothstep(0.0, 0.1, uSpread * 1.3 - grow);
  // sage toward the wall; grass along the front, darker in small upright touches
  float gz = smoothstep(0.66, 0.8, so + (vn(vec2(su * 7.0, so * 5.0)) - 0.5) * 0.12);
  vec3 c = mix(uSage, uGrass, gz);
  c = mix(c, uLo, gz * 0.4 * smoothstep(0.62, 0.8, vn(vec2(su * 90.0, so * 22.0))));
  c *= 0.95 + 0.1 * vn(vec2(su, so) * 34.0);
  fCol = c * ${TONE.toFixed(2)};
}`)
          .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'monkey210511-ground';
      const ground = this.ground = new THREE.Mesh(gg, m); ground.position.y = 0.014; ground.renderOrder = 5; ground.visible = false; L.add(ground);
    }

    // ---- scratch, and what is worked out once
    this.f = { x: 0, y: 0, a: 0, b: 0, down: true };
    this.cp = new Float32Array((NB + NG + 2) * 3); this.ca = new Float32Array(NA * 3); this.mz = new Float32Array((NG + 1) * 2);
    // (how far apart the two ends of a unit of the ground cord are, for each swing of its heading)
    this.mW = []; for (let w = 0; w <= 2.3001; w += 0.05) { meander(w, 2.25, NG, this.mz); this.mW.push(Math.hypot(this.mz[NG * 2], this.mz[NG * 2 + 1])); }
    this.ringAt = [RING_U, 0.015, RING_Z];
    this.gLen = (RING_U - (U0 + G_AHEAD * SC)) * 1.1;
    this.lay();
    this.kBack = 0; this.told = false; this.downs = {};
  },

  // The things that do not move: the ring at the end of the cord, its knot and tassel, the plants of the grass.
  lay() {
    const pos = this.pos, pa = this.parts, R = this.ringAt;
    // the ring, lying in the grass
    for (let j = 0; j < 22; j++) {
      const a = TAU * j / 22, cx = Math.cos(a), cz = Math.sin(a);
      for (let q = 0; q < SIDES; q++) { const b = TAU * q / SIDES, rr = 0.019 + 0.0042 * Math.cos(b), o = (pa.ring.o + j * SIDES + q) * 3; pos[o] = R[0] + cx * rr; pos[o + 1] = R[1] + 0.006 + 0.0042 * Math.sin(b); pos[o + 2] = R[2] + cz * rr; }
    }
    // the knot where the cord is tied to it, and the tassel, lying toward us
    { const o = pa.tassel.o * 3, w = 0.021, h = 0.062, x = R[0] - 0.02, z = R[2] + 0.004, y = R[1] + 0.012;
      const c = [[-w, 0, 0], [w, 0, 0], [w + 0.006, -0.008, h], [-w + 0.006, -0.008, h]];
      c.forEach((p, i) => { pos[o + i * 3] = x + p[0]; pos[o + i * 3 + 1] = y + p[1]; pos[o + i * 3 + 2] = z + p[2]; }); }
    // the plants
    for (const s of this.sprigs) {
      const o = s.q.o * 3, c = Math.cos(s.yaw), sn = Math.sin(s.yaw), hw = s.w / 2;
      const put = (i, dx, y, lean) => { pos[o + i * 3] = s.u + dx * c + lean * 0.3; pos[o + i * 3 + 1] = 0.012 + y; pos[o + i * 3 + 2] = s.out + dx * sn + lean; };
      put(0, -hw, s.h, 0.012); put(1, hw, s.h, 0.012); put(2, hw, 0, 0); put(3, -hw, 0, 0);
    }
  },

  start(L, resumed) { this.told = false; this.downs = {}; if (!resumed) this.kBack = 0; },
  back() { this.kBack = this.U.uK.value; },
  end() { this.mesh.visible = false; this.ground.visible = false; this.U.uK.value = 0; this.gu.uSpread.value = 0; },
  reset(L) { if (this.mesh) this.end(L); this.told = false; },

  // Where a hand or foot is at s cycles into the walk: o.x, o.y its wrist or ankle, o.a how the hand lies, o.down whether it is on the ground.
  foot(lm, s, o) {
    const q = lm.ph + s, c = Math.floor(q + 1e-9), ph = q - c, len = lm.len, tipY = lm.h0 + len * Math.sin(lm.flat);
    const plant = n => (n === 0 && lm.plant0 != null ? lm.plant0 : lm.root[0] + STRIDE * (n - lm.ph) + lm.reach);
    const lp = len * KNUCKLE, lt = len - lp;
    const stand = (n, late) => {                                  // on the ground at its n-th place; late: 0..1 through the tipping up
      const a = lerp(lm.flat, lm.peel, late * late * (3 - 2 * late)), b = (lm.flat - a) * TOES, tipX = plant(n) + len * Math.cos(lm.flat);
      // (it rolls up over its fingers: they stay nearer the ground than the palm does)
      o.x = tipX - lt * Math.cos(a + b) - lp * Math.cos(a); o.y = tipY - lt * Math.sin(a + b) - lp * Math.sin(a); o.a = a; o.b = b;
    };
    if (ph < lm.duty) { stand(c, clamp01((ph - lm.duty * (1 - lm.part)) / (lm.duty * lm.part))); o.down = true; return o; }
    const g = (ph - lm.duty) / (1 - lm.duty), e = g * g * (3 - 2 * g);
    let x0, y0, a0, b0 = 0;
    if (c === 0 && lm.lift0 != null) { x0 = lm.lift0; y0 = lm.h0 + 2; a0 = 1.66; } else { stand(c, 1); x0 = o.x; y0 = o.y; a0 = o.a; b0 = o.b; }
    o.x = lerp(x0, plant(c + 1), e); o.y = lerp(y0, lm.h0, e) + lm.lift * Math.sin(Math.PI * Math.pow(g, 0.6)); o.b = b0 * (1 - sstep(0, 0.35, g));
    if (c === 0 && lm.lift0 != null) o.a = g < 0.4 ? lerp(1.66, 1.25, sstep(0.1, 0.4, g)) : lerp(1.25, lm.flat, sstep(0.4, 0.96, g));      // the hand of the picture: turned up, and then laid down
    else if (lm.fore) o.a = g < 0.3 ? lerp(a0, -1.2, sstep(0, 0.3, g)) : lerp(-1.2, lm.flat, sstep(0.45, 0.97, g));                       // a hand: it hangs from the wrist as it comes forward
    else o.a = g < 0.3 ? lerp(a0, -0.75, sstep(0, 0.3, g)) : lerp(-0.75, lm.flat, sstep(0.4, 0.97, g));
    o.down = false; return o;
  },

  update(L, dt) {
    const ph = L.phase, back = ph === 'return', calm = L.calm, T = L.t + (back ? L.r : 0);
    const mesh = this.mesh, pos = this.pos, pa = this.parts;
    // ---- coming and going, in dots
    const k = back ? this.kBack * (1 - ease.smooth(L.ret)) : clamp01(T / 1.75) * 1.31;
    this.U.uK.value = k; mesh.visible = k > 0.001;
    this.gu.uSpread.value = back ? Math.min(1, this.kBack) * (1 - ease.smooth(ramp(L.ret, 0.25, 1))) : ease.out(clamp01(T / 1.3)); this.ground.visible = this.gu.uSpread.value > 0.002;
    if (!mesh.visible) return;

    const s = cycles(T), v = pace(T), ti = T - T_ARR, sway = calm ? 0.5 : 1;
    const adv = STRIDE * s, cxw = X0 + adv, uc = U0 + adv * SC;
    // ---- he keeps to his own flat plane, as he is painted; seen from far round to the side, the plane turns part of
    // the way to the eye, so he is never a line
    let cT = 1, sT = 0;
    { const G = L.k.G, te = G.testEye, q = te ? L.local(te.at[0], te.at[2]) : L.local(G.camera.position.x, G.camera.position.z),      // (a test's eye is put in place after this: src/main.js)
      du = q.u - uc, dq = q.out - OUT0, al = Math.atan2(du, Math.abs(dq));
      const turn = Math.sign(al) * 0.95 * sstep(0.62, 1.45, Math.abs(al)) * (1 - 2 * sstep(-0.1, -0.3, dq));      // (from behind him it turns the other way, and shows his other side)
      cT = Math.cos(turn); sT = Math.sin(turn); }
    const put = (i, x, y, z) => { const dx = (x - cxw) * SC, o = i * 3; pos[o] = uc + dx * cT + z * sT; pos[o + 1] = LIFT + y * SC; pos[o + 2] = z * cT - dx * sT; };

    // ---- the trunk. His forehand rises as it passes over the hand it stands on and sinks onto the next (the whole
    // trunk turning about the hips), so the long stride has its weight.
    const rise = 0.5 - 0.5 * Math.cos(TAU * (s - 0.41) / 0.5), pit = PITCH * (rise - RISE0) + (ti > 0 ? 0.004 * Math.sin(ti * 1.7) : 0);
    // (before he goes, his weight comes back a little onto his quarters)
    const cp_ = Math.cos(pit), sp_ = Math.sin(pit), tx = adv - 6 * sstep(1.85, 2.3, T) * (1 - sstep(2.3, 3.0, T)), ty = -2 * v * rise;
    const TX = (x, y) => HIPS[0] + (x - HIPS[0]) * cp_ - (y - HIPS[1]) * sp_ + tx, TY = (x, y) => HIPS[1] + (x - HIPS[0]) * sp_ + (y - HIPS[1]) * cp_ + ty;
    { const t = pa.torso, r = t.rest; for (let i = 0; i < t.n; i++) { const x = r[i][0], y = GY - r[i][1]; put(t.o + i, TX(x, y), TY(x, y), 0); } }

    // ---- the head: carried nearly level whatever the trunk does; it nods a little with each hand put down; arrived, it lifts
    const nod = 0.03 * v * Math.sin(TAU * 2 * (s - 0.2)) * sway + 0.045 * sstep(0, 1.6, ti) + (ti > 0 ? 0.015 * Math.sin(ti * 0.6) : 0) - 0.02 * sstep(1.75, 2.2, T) * (1 - sstep(2.3, 3.2, T)) - 0.6 * pit;
    { const h = pa.head, r = h.rest, ha = pit + nod, c = Math.cos(ha), sn = Math.sin(ha), px = NECK[0], py = NECK[1], qx = TX(px, py), qy = TY(px, py);
      for (let i = 0; i < h.n; i++) { const x = r[i][0] - px, y = GY - r[i][1] - py; put(h.o + i, qx + x * c - y * sn, qy + x * sn + y * c, 0.006); }
      // the eyelid: it comes down over the eye and goes up
      const ub = T > 1.9 ? (((T - 1.9) % 3.9) / 0.24) : 2, bl = ub < 1 ? Math.sin(Math.PI * ub) : 0;
      const ex = EYE[0] - px, ey = EYE[1] - py, top = 5.2, drop = 8.2 * bl, o = pa.lid.o;
      const lp = (i, x, y) => put(o + i, qx + (ex + x) * c - (ey + y) * sn, qy + (ex + x) * sn + (ey + y) * c, 0.0075);
      lp(0, -8.5, top); lp(1, 8.8, top); lp(2, 8.8, top - drop); lp(3, -8.5, top - drop);
    }
    // ---- what hangs at his throat swings as he goes
    { const a = (0.14 * v * Math.sin(TAU * 2 * (s - 0.16)) + 0.03 * Math.sin(T * 1.3)) * sway, c = Math.cos(a), sn = Math.sin(a), o = pa.orn.o, hx = TX(THROAT[0], THROAT[1]), hy = TY(THROAT[0], THROAT[1]);
      const op = (i, x, y) => put(o + i, hx + x * c - y * sn, hy + x * sn + y * c, 0.0095);
      op(0, -8, 3); op(1, 11, 3); op(2, 11, -22); op(3, -8, -22); }

    // ---- the limbs: each hand and foot is put where it will stand, and stays there until it is lifted
    const f = this.f;
    for (const key of ['fh', 'ff', 'nh', 'nf']) {
      const lm = LIMB[key], part = pa[key]; this.foot(lm, s, f);
      // (arrived: now and then the near hand is lifted and turned up, as the far one is in the picture, and put down again)
      if (key === 'nf' && ti > 0) { const u = ((ti - 2.6) % 9.5 + 9.5) % 9.5, lift = ti > 2.6 ? sstep(0, 0.7, u) * (1 - sstep(2.5, 3.2, u)) : 0; f.x += 26 * lift; f.y += 30 * lift; f.a = lerp(f.a, 1.5, lift); f.b *= 1 - lift; if (lift > 0.02) f.down = false; }
      if (!L.quiet && dt > 0 && f.down && this.downs[key] === false) this.step(L, key, calm);
      this.downs[key] = f.down;
      let rx = TX(lm.root[0], lm.root[1]), ry = TY(lm.root[0], lm.root[1]);
      let dx = f.x - rx, dy = f.y - ry, d = Math.hypot(dx, dy) || 1; const full = lm.a + lm.b - 0.6;
      dx /= d; dy /= d;
      // (a shoulder is not fixed to the trunk: it goes forward with the arm when the arm reaches, and that is how he gets his long stride)
      if (lm.glide) { const gl = lm.glide * sstep(full - 40, full + lm.glide, d); rx += dx * gl; ry += dy * gl; d -= gl; }
      if (d > full) d = full;
      const wx = rx + dx * d, wy = ry + dy * d;
      const A = (lm.a * lm.a - lm.b * lm.b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, lm.a * lm.a - A * A));
      const bend = key === 'ff' ? lerp(1, -1, sstep(0.02, 0.17, s)) : lm.bend;      // (the far arm, as painted, bends the other way: it comes right as it swings)
      const jx = rx + dx * A - dy * h * bend, jy = ry + dy * A + dx * h * bend;
      // the ribbon: its heading turns over a little length at the joint, so the limb has no corner
      const th1 = Math.atan2(jy - ry, jx - rx); let th2 = Math.atan2(wy - jy, wx - jx); while (th2 - th1 > Math.PI) th2 -= TAU; while (th2 - th1 < -Math.PI) th2 += TAU;
      const l1 = Math.hypot(jx - rx, jy - ry), l2 = Math.hypot(wx - jx, wy - jy), n = part.rib.n, sj = l1 / (l1 + l2), W = lm.strip === 'arm' ? ARM_W : LEG_W, ds = (l1 + l2) / (n - 1), ro = part.rib.o;
      let x = rx, y = ry, ex = rx, ey = ry;
      for (let j = 1; j < n; j++) { const a = th1 + (th2 - th1) * sstep(sj - BLEND, sj + BLEND, (j - 0.5) / (n - 1)); ex += Math.cos(a) * ds; ey += Math.sin(a) * ds; }
      const fx = wx - ex, fy = wy - ey, w0 = prof(W, 0) * lm.k, c1 = Math.cos(th1), s1 = Math.sin(th1);
      for (let j = 0; j < CAP; j++) {                                    // its round top, inside the body
        const px = rx - c1 * w0 * CAP_OFF[j], py = ry - s1 * w0 * CAP_OFF[j], hw = w0 * CAP_W[j], o = ro - (CAP - j) * 2;
        put(o, px - s1 * hw, py + c1 * hw, lm.z); put(o + 1, px + s1 * hw, py - c1 * hw, lm.z);
      }
      for (let j = 0; j < n; j++) {
        const sg = j / (n - 1), a = th1 + (th2 - th1) * sstep(sj - BLEND, sj + BLEND, sg), hw = prof(W, sg) * lm.k, nx = -Math.sin(a), ny = Math.cos(a);
        const px = x + fx * sg, py = y + fy * sg;
        put(ro + j * 2, px + nx * hw, py + ny * hw, lm.z); put(ro + j * 2 + 1, px - nx * hw, py - ny * hw, lm.z);
        if (j < n - 1) { const am = th1 + (th2 - th1) * sstep(sj - BLEND, sj + BLEND, (j + 0.5) / (n - 1)); x += Math.cos(am) * ds; y += Math.sin(am) * ds; }
      }
      // the hand or foot
      { const hd = part.hand, c = Math.cos(f.a), sn = Math.sin(f.a), c2 = Math.cos(f.a + f.b), s2 = Math.sin(f.a + f.b), kx = lm.len / 64.5, ky = lm.k * (lm.fore ? 1 : 1.24), kn = 64.5 * KNUCKLE * kx, hz = lm.z + (lm.z > 0 ? 0.0006 : -0.0006);
        for (let i = 0; i < hd.n; i++) {
          const hx = HAND[i][0] * kx, hy = HAND[i][1] * ky;
          if (hx <= kn) put(hd.o + i, wx + hx * c - hy * sn, wy + hx * sn + hy * c, hz);
          else put(hd.o + i, wx + kn * c + (hx - kn) * c2 - hy * s2, wy + kn * sn + (hx - kn) * s2 + hy * c2, hz);      // (the fingers, from the knuckles)
        } }
    }

    // ---- the tail: carried high, swaying from the root, its tip curled round the cord
    let curlX = 0, curlY = 0;
    { const n = this.NT, th = this.tailTh, ts = this.tailS, len = this.tailLen, o = pa.tail.o;
      const tight = 0.5 * sstep(1.7, 2.1, T) * (1 - sstep(2.2, 2.9, T)) + (ti > 0 ? 0.18 * (0.5 + 0.5 * Math.sin(ti * 0.9)) : 0);
      let x = TX(TAILROOT[0], TAILROOT[1]), y = TY(TAILROOT[0], TAILROOT[1]), m = 0.5 * pit, a = th[0] + m, cn = 0;
      for (let j = 0; j < n; j++) {
        const sg = ts[j], hw = (sg < 0.12 ? lerp(22, 19.5, sg / 0.12) : lerp(19.5, 13.5, (sg - 0.12) / 0.88)) * (sg > 0.97 ? Math.sqrt(Math.max(0.04, 1 - Math.pow((sg - 0.97) / 0.03, 2))) : 1);
        const nx = -Math.sin(a), ny = Math.cos(a);
        put(o + j * 2, x + nx * hw, y + ny * hw, -0.008); put(o + j * 2 + 1, x - nx * hw, y - ny * hw, -0.008);
        if (sg > 0.9) { curlX += x; curlY += y; cn++; }
        if (j === n - 1) break;
        // (each small turn carries everything beyond it: the sway is laid on as a turning, and summed)
        const dl = (ts[j + 1] - sg) * len;
        m += sway * (0.0034 * Math.sin(T * 1.25 - sg * 5.0) + 0.0052 * v * Math.sin(TAU * 2 * s - sg * 4.0)) * (0.3 + sg) * dl / 17;
        const a1 = th[j + 1] + m + tight * Math.pow(Math.max(0, (ts[j + 1] - 0.84) / 0.16), 2) * 0.9, am = (a + a1) / 2;
        x += Math.cos(am) * dl; y += Math.sin(am) * dl; a = a1;
      }
      curlX /= cn; curlY /= cn;
    }

    // ---- the cord. From the collar up to the curl of the tail, slack; from the curl over his head and down to the
    // grass ahead of him; and along the grass, in the loose turns of a cord nobody is pulling, to its ring.
    { const ca = this.ca, nx = TX(NAPE[0], NAPE[1]), ny = TY(NAPE[0], NAPE[1]), sw = sway * (5 * Math.sin(T * 1.1) + 9 * v * Math.sin(TAU * 2 * s - 0.9));
      for (let j = 0; j < NA; j++) {
        const q = j / (NA - 1), bow = Math.sin(Math.PI * q), x = lerp(nx, curlX, q) - (30 + sw) * bow + 6 * Math.sin(TAU * q), y = lerp(ny, curlY, q) - (24 + 0.5 * sw) * bow;
        const dx = (x - cxw) * SC, z = 0.0085 + 0.004 * bow; ca[j * 3] = uc + dx * cT + z * sT; ca[j * 3 + 1] = LIFT + y * SC; ca[j * 3 + 2] = z * cT - dx * sT;
      }
      this.tubeAt(pa.cordA, ca, NA);
      const cp = this.cp, cx0 = uc + (curlX - cxw) * SC * cT + 0.009 * sT, cz0 = 0.009 * cT - (curlX - cxw) * SC * sT;
      const gx = uc + G_AHEAD * SC, gz = G_OUT, top = LIFT + curlY * SC, sw2 = sway * (0.012 * Math.sin(T * 0.9 + 1) + 0.02 * v * Math.sin(TAU * 2 * s - 1.7));
      for (let j = 0; j < NB; j++) {
        const q = j / (NB - 1); let i = 1; while (i < HANG.length - 1 && HANG[i][0] < q) i++;
        const e = (q - HANG[i - 1][0]) / (HANG[i][0] - HANG[i - 1][0]), a = HANG[Math.max(0, i - 2)][1], b = HANG[i - 1][1], c = HANG[i][1], d = HANG[Math.min(HANG.length - 1, i + 1)][1];
        const hy = 0.5 * (2 * b + (c - a) * e + (2 * a - 5 * b + 4 * c - d) * e * e + (3 * b - a - 3 * c + d) * e * e * e), bow = Math.sin(Math.PI * q);
        cp[j * 3] = lerp(cx0, gx, q) + sw2 * bow; cp[j * 3 + 1] = Math.max(0.0195, LIFT + (hy / 520) * (top - LIFT)); cp[j * 3 + 2] = lerp(cz0, gz, q * q * (3 - 2 * q)) + 0.5 * sw2 * bow;
      }
      // (the ground part keeps its length: the nearer he comes to the ring, the wider it wanders)
      const R = this.ringAt, ex = R[0] - 0.02 - gx, ez = R[2] - gz, D = Math.hypot(ex, ez), want = clamp01(D / this.gLen), mW = this.mW;
      let wi = 0; while (wi < mW.length - 2 && mW[wi + 1] > want) wi++;
      const W = (wi + clamp01((mW[wi] - want) / Math.max(1e-5, mW[wi] - mW[wi + 1]))) * 0.05, mz = meander(W, 2.25, NG, this.mz);
      const mx = mz[NG * 2], mzz = mz[NG * 2 + 1], ml = Math.hypot(mx, mzz) || 1, kk = D / ml, ang = Math.atan2(ez, ex) - Math.atan2(mzz, mx), ca2 = Math.cos(ang) * kk, sa2 = Math.sin(ang) * kk;
      for (let j = 0; j <= NG; j++) { const o = (NB + j) * 3, px = mz[j * 2], pz = mz[j * 2 + 1]; cp[o] = gx + px * ca2 - pz * sa2; cp[o + 1] = 0.0195; cp[o + 2] = gz + px * sa2 + pz * ca2; }
      // (the last point of the air part and the first of the ground part are the same place: keep one)
      for (let j = NB * 3; j < (NB + NG) * 3; j++) cp[j] = cp[j + 3];
      this.tubeAt(pa.cordB, cp, NB + NG);
    }
    mesh.geometry.attributes.position.needsUpdate = true;

    // ---- what is said, once: the moment the lifted hand lands
    const v0 = L.voice(); v0.level = calm ? 0.6 : 1; v0.place();
  },

  // A hand or a foot put down on grass: a soft pat and the grass giving. (No other sound: nothing here is not in the picture.)
  step(L, key, calm) {
    const v = L.voice(), fore = LIMB[key].fore, vol = (fore ? 0.011 : 0.014) * (calm ? 0.7 : 1);
    noise(v, 0, { d: 0.1, vol, lp: 420, attack: 0.012 });
    noise(v, 0.01, { d: 0.22, vol: vol * 0.5, bp: 3200, q: 0.8, attack: 0.03 });
    if (key === 'ff' && !this.told) { this.told = true; L.k.say('The lifted hand comes down.', 3); }
  },

  // A thin round cord through n points (x, y, z each), its ring of sides carried along without twisting.
  tubeAt(part, p, n) {
    const pos = this.pos; let ux = 0, uy = 0, uz = 1;
    for (let j = 0; j < n; j++) {
      const a = Math.max(0, j - 1) * 3, b = Math.min(n - 1, j + 1) * 3; let tx = p[b] - p[a], ty = p[b + 1] - p[a + 1], tz = p[b + 2] - p[a + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      const dd = ux * tx + uy * ty + uz * tz; ux -= tx * dd; uy -= ty * dd; uz -= tz * dd; let ul = Math.hypot(ux, uy, uz);
      if (ul < 1e-4) { ux = -ty; uy = tx; uz = 0; ul = Math.hypot(ux, uy, uz) || 1; }
      ux /= ul; uy /= ul; uz /= ul;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux, o = (part.o + j * SIDES) * 3, c = j * 3;
      for (let q = 0; q < SIDES; q++) { const an = TAU * q / SIDES, cs = Math.cos(an) * CORD_R, sn = Math.sin(an) * CORD_R; pos[o + q * 3] = p[c] + ux * cs + vx * sn; pos[o + q * 3 + 1] = p[c + 1] + uy * cs + vy * sn; pos[o + q * 3 + 2] = p[c + 2] + uz * cs + vz * sn; }
    }
  },
});
