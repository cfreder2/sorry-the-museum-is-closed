// India (West Bengal, Murshidabad), Holi Festival in a Walled Garden with Celebrants (c. 1764), Gallery 141 (from the
// museum's stores). The word: colour.
//
// Opaque watercolour and gold on paper, 63.5 by 47 cm. A walled garden seen from high up: four great beds of marigold
// painted dot by dot, an avenue of rose and lilac dots up the middle, yellow borders, a white pavilion at the far end and
// an empty swing hung in the avenue. Across the front, on a white terrace, the court keeps Holi, the spring festival of
// colour. On the left a nobleman sits against a bolster with women singers before him; on the right a crowd of women and
// men with frame drums and barrel drums, and over their raised hands a cloud of pink powder. Men stand with long brass
// syringes, the pichkari, and shoot coloured water across the terrace in long arcs that the painter draws as fine gold
// lines splaying at their ends like a broom; kneeling servants keep dark basins of colour; and the terrace under all of
// them is washed in streaks of pink and saffron where the colour has fallen. The museum says no more than its title, the
// place and the date; Murshidabad was then the court of the Nawabs of Bengal, a Muslim court that kept Holi, as Mughal
// courts did, as a festival of the season. Everything in it is white, rose, saffron and gold.
//
// What only this picture has is the colour in the air: the arcs. So two of the men with syringes come out, and do what
// they do in the picture. Look, and the terrace's wash spills out from under the frame across the floor, pale streaks
// of rose and saffron laid along the wall as he lays them, a few drops of yellow in it; two basins come up out of it, a
// brass one full of saffron and a painted earthenware one full of rose, and the two men come up after them, each whole
// at once, out of a light powder haze of his own jet's colour (a short rise from the knee at most; never a head alone, never a skirt
// without one), until he stands there, finished. They are
// flat, as he paints them, and drawn after the syringe-bearers at the top of his terrace (their proportions, and the
// syringe carried across the chest in both hands, its nozzle up): each a figure in profile on his own sheet of paint,
// turned a little to you from the side, in his fine pale red-brown line round everything; his pale tan skin, his long
// dark almond eye under a firm brow, a straight nose, a small fine moustache, the mouth closed, a short neck, a small
// high ear with a pearl in it: composed faces, his courtiers, as he paints them; a turban wound in bands above the
// brow, its end tucked up behind, white for one and rose for the
// other; a cream muslin jama with his fine pink and yellow striping, whose skirt flares to the ankle in soft pleats; the
// sleeves carry on from the body, gathered at the wrist; a patka in colour at the waist, its end hanging in front with
// a gold border and a fringe; red slippers; the muslin softly soaked with the day's colour. They face each other across the wash, 0.8 m tall, well out from the wall so a child sees them whole. Each bends to his basin and draws up his syringe (the tip of it goes in behind
// the rim; a small brass note; the gurgle as the rod comes back), straightens, and lifts it to his shoulder. Then the
// left one pushes, and a jet of saffron rises in a long arc, a body of colour with a soft, powdery edge, and breaks into
// a broom of strands, as in the picture; a breath after, the right one's rose arc crosses it. Where they come down a
// small cloud of the colour hangs a moment and settles, the floor blooms, saffron and rose, with the dark rim and the
// cauliflower edge of wet colour, and drops spring from it. As each plunger reaches its end the arc falls short and
// dribbles out. They lower their syringes, and both lift their heads to the picture, to the party they came from, and
// stand so, the head lifted only a little. If you keep looking, every seven seconds one of them fills again and sends a lower arc to a new place on
// the wash, and the old stains dry paler. When you stop looking the two men go together, quickly and
// whole: each sinks a little, to the knee at most, as he thins into a light haze of his own jet's colour, all of him at once,
// then the basins after them, and nothing is left but the colour, which draws back under the frame.
//
// How it is made: three draw calls. The figures and the basins are one mesh of flat painted parts on one sheet (a
// skirt, a torso that bends at the waist, a head that nods on the neck, two arms of two bones each that reach for the
// syringe, the syringe and its rod), every corner placed each frame; the painting of them is done once on a canvas
// (2048 by 1024), in his manner: flat opaque colour, his line, flat bands of shade, a little soft stipple on the face.
// The sheet is drawn blended, with its alpha premultiplied, so the fine line keeps its edge when the figure is small
// and never breaks into dots.
// Each figure's sheet stands square to the wall while you look from in front, and turns towards the eye only when you
// go well round to the side (never more than 46 degrees), so he is never edge-on. The jets, their drops and the clouds
// where they land are the second mesh: bands that face the eye, clear at their edges, worked out from where the
// syringe's tip was and how fast its rod was moving when each drop left it, so the arc bends as the syringe lifts, and
// they fall as water falls; each jet's track is worked out once when the show is built and only read after, and
// nothing is allocated per frame. The saffron blooms are a little bigger and lie over the rose, so the saffron holds
// its own on the floor. The wash is the third, painted in its shader: his horizontal streaks (a texture painted
// once), the edge it spreads with, the blooms, and a little shade at the men's feet. None of it is solid. The highest
// any arc goes is 0.97 m from the floor, 1.27 m out, under the frame (its canvas begins at 1.39 m; from the look camera
// the arcs and the men stay below it; from the checks' low cameras, on the floor, the top of an arc passes in front of
// the canvas, and the guard fades that), and nothing hangs within ten metres along this wall; the room's gods stand in
// their cases more than three metres away, and no colour goes near them. With "Reduce motion and flashing" on (read as
// it runs), no drop springs from the floor, the broom opens less and its strands do not shiver, the clouds are fainter,
// and the sounds are softer; the arcs themselves are the same, because the blooms are where they land. Nothing flashes
// at any setting.
//
// The sound is only what is in front of you: the wash, a brass basin touched, the syringe drawing, the hiss of a jet and
// the patter where it lands. The picture's drums are not played: a frame drum or a barrel drum here would be ours, not
// the painter's, and would stand for a place rather than for this garden.
//
// What it leaves out: the nobleman and his hookah, the women singers and the drummers stay in the picture (the women
// are the court's own, within its walls), and so does the empty swing, which at Holi in Bengal is the swing of the
// god's festival; no one is sprayed, the toy included, every arc comes down on the floor between them; and nothing of
// this gets out into the rooms, because what could (the colour) would stain whatever it touched, in a room of gods.
import * as THREE from 'three';
import { lifeFor, ease, ramp, lerp, clamp01, rng, canvasTexture } from '../paintlife.js';
import { noise } from './stagecraft.js';

const TAU = Math.PI * 2;
const sstep = (x, a, b) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const DT = 1 / 60, NS = 4;                              // the drops' step (s); the strands of the broom
const GRAIN = 0.06;                                     // the part of his fade (0..1) in which he is powder: a frame or two
const HUSH = 0.0006;                                    // a loop's level held just under hearing (above the kit's 0.0005, where it stops)
const MIST = 1.25;                                      // how long the cloud where a jet lands hangs (s)
const DIAM = new Float32Array([1, 0, 0, 1, -1, 0, 0, -1]);
const PUFF = new Float32Array(12).map((_, i) => (i % 2 ? Math.sin : Math.cos)(Math.floor(i / 2) / 6 * Math.PI * 2));
const hash = (a, b = 0) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };

// ------------------------------------------------------------------ where things stand (stage metres: u along the
// wall from the canvas centre, to the right; out from the canvas plane; y up from the floor)
const MEN = [
  { u: -0.8, out: 1.25, s: 1, wet: '#e8a32c' },        // the left one: white turban, saffron patka; his jet is saffron
  { u: 0.8, out: 1.37, s: -1, wet: '#de6f90' },        // the right one: rose turban, rose patka; his jet is rose
];
const SC = 1.4;                                         // stage metres to the figure metre: they stand 0.8 m tall
const LIFT = 0.016;                                     // their slippers, a little over the wash
const BOWL_X = 0.235;                                   // each basin, in front of its man (figure metres, towards the other)
const G_ACC = 7.5;                                      // the fall of water, m/s/s (a little under the world's: they are 0.8 m tall)

// ------------------------------------------------------------------ the figure (figure metres: x the way he faces,
// y up from his soles; the waist is the hinge of the torso, the neck the hinge of the head)
const WAIST = [0, 0.29], SH = [0.005, 0.135], NECK = [0.012, 0.13];
const ARM1 = 0.115, ARM2 = 0.125;                       // upper arm; forearm to the middle of the fist
const GRIP = 0.15, BARREL = 0.30;                       // where the far hand holds the barrel (from its back end); its length
const ROD0 = 0.02, ROD = 0.12;                          // the rod out of the barrel's end when pushed home, and its travel

// ------------------------------------------------------------------ the sheet: every part painted once, at 1400 px to the
// figure metre (the figure is drawn at SC times these sizes)
const AW = 2048, AH = 1024, PXM = 1400;
const part = (px, py, x0, x1, y0, y1) => ({ px, py, x0, x1, y0, y1, pw: Math.round((x1 - x0) * PXM), ph: Math.round((y1 - y0) * PXM) });
const SHEET = [0, 512].map(oy => ({
  low: part(0, oy, -0.125, 0.12, -0.004, 0.32),
  up: part(360, oy, -0.06, 0.07, -0.035, 0.162),
  head: part(560, oy, -0.064, 0.062, -0.034, 0.152),
  arm1N: part(760, oy, -0.032, 0.135, -0.018, 0.018),
  arm2N: part(760, oy + 60, -0.016, 0.145, -0.016, 0.016),
  arm1F: part(760, oy + 120, -0.032, 0.135, -0.018, 0.018),
  arm2F: part(760, oy + 180, -0.016, 0.145, -0.016, 0.016),
}));
const P_BARREL = part(1040, 10, -0.008, 0.31, -0.016, 0.016);
const P_ROD = part(1040, 80, -0.015, 0.19, -0.016, 0.016);       // (its knob at 0, the rod forward from it)
const P_BOWL = [part(1040, 150, -0.1, 0.1, -0.006, 0.124), part(1040, 350, -0.1, 0.1, -0.006, 0.124)];

// the poses: [lean (forward +), head (up +), syringe angle, far hand x, far hand y, rod drawn (0..1)]
function shoulderAt(lean, o = [0, 0]) { const c = Math.cos(lean), s = Math.sin(lean); o[0] = WAIST[0] + SH[0] * c + SH[1] * s; o[1] = WAIST[1] - SH[0] * s + SH[1] * c; return o; }
function handFor(lean, reach, ang) { const S = shoulderAt(lean); return [S[0] + reach * Math.cos(ang), S[1] + reach * Math.sin(ang)]; }
function dipPose(p) {
  const lean = 0.36, a = -1.0, d = [Math.cos(a), Math.sin(a)], tip = [BOWL_X - 0.01, 0.083];
  return [lean, -0.22, a, tip[0] - (BARREL - GRIP) * d[0], tip[1] - (BARREL - GRIP) * d[1], p];
}
// (carried as the syringe-bearers at the top of the terrace hold it: across the chest, both hands on it, its nozzle up)
const CARRY = (() => { const h = handFor(0, 0.17, -0.5); return [0, 0, 0.3, h[0], h[1], 0]; })();
const LOOKUP = (() => { const h = handFor(-0.05, 0.17, -0.45); return [-0.05, 0.1, 0.36, h[0], h[1], 0]; })();
const aimPose = (a, lean = -0.06, head = 0.06, p = 1) => { const h = handFor(lean, 0.175, a - 0.8); return [lean, head, a, h[0], h[1], p]; };
const DIP0 = dipPose(0), DIP1 = dipPose(1);

// The rod's speed over a push (0..1): quick to start, steady, failing at the end, so the arc falls short and dribbles.
const vprof = x => (x <= 0 || x >= 1 ? 0 : sstep(x, 0, 0.1) * (1 - 0.78 * sstep(x, 0.62, 1)));
const VINT = (() => { const n = 200, a = new Float32Array(n + 1); for (let i = 1; i <= n; i++) a[i] = a[i - 1] + vprof((i - 0.5) / n) / n; return a; })();
const drawn = x => { if (x <= 0) return 1; if (x >= 1) return 0; const f = x * 200, i = Math.floor(f); return 1 - lerp(VINT[i], VINT[Math.min(200, i + 1)], f - i) / VINT[200]; };

// The whole act, for each man: keys [time, pose], eased between; a push between two keys moves the rod by vprof.
const T = { rise: [[0.75, 1.95], [1.0, 2.2]] };
const PUSH = [[4.15, 5.35], [4.5, 5.7]];
const AIMS = [[0.95, 1.03], [0.86, 0.93]];             // each man's syringe angle as his push begins, and as it ends
const SPEED = [1.5, 1.4];                             // each jet's speed at the full of the push (m/s)
const KEYS = [0, 1].map(m => {
  const o = m * 0.3, [a0, a1] = AIMS[m], P0 = PUSH[m][0], P1 = PUSH[m][1];
  return [[0, CARRY], [2.25 + o, CARRY], [2.8 + o, DIP0], [2.85 + o, DIP0], [3.35 + o, DIP1], [3.4 + o, DIP1],
    [3.9 + o, aimPose(a0, -0.11, 0.08)], [P0, aimPose(a0)], [P1, aimPose(a1, 0.03, 0.08, 0), 'push'], [P1 + 0.1, aimPose(a1, 0.02, 0.08, 0)],
    [P1 + 0.75, CARRY], [6.4 + o, CARRY], [7.1 + o, LOOKUP]];
});
// After the act, while you keep looking: every CYC seconds one of them (the right one first) fills and sends a lower arc.
const T_CYC = 9.2, CYC = 7.0;
const cycAim = k => 0.74 + 0.14 * hash(k, 3), cycSpeed = k => 1.22 + 0.2 * hash(k, 7);
const CYC_KEYS = (k, shooter) => {
  const a = cycAim(k);
  return shooter ? [[0, LOOKUP], [0.6, CARRY], [1.1, DIP0], [1.15, DIP0], [1.6, DIP1], [2.2, aimPose(a, -0.1, 0.07)], [2.35, aimPose(a)], [3.25, aimPose(a + 0.06, 0.03, 0.07, 0), 'push'], [3.9, CARRY], [4.6, LOOKUP], [CYC, LOOKUP]]
    : [[0, LOOKUP], [2.1, LOOKUP], [2.6, [-0.04, 0.05, LOOKUP[2], LOOKUP[3], LOOKUP[4], 0]], [3.9, [-0.04, 0.05, LOOKUP[2], LOOKUP[3], LOOKUP[4], 0]], [4.6, LOOKUP], [CYC, LOOKUP]];
};
const cycShooter = k => (k % 2 === 0 ? 1 : 0);
const CYC_MEMO = new Map(), cycKeys = (k, shooter) => { const key = k * 2 + (shooter ? 1 : 0); let v = CYC_MEMO.get(key); if (!v) { if (CYC_MEMO.size > 64) CYC_MEMO.clear(); CYC_MEMO.set(key, v = CYC_KEYS(k, shooter)); } return v; };

function evalKeys(keys, t, out) {
  let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++;
  const A = keys[i - 1], B = keys[i], x = clamp01((t - A[0]) / Math.max(1e-6, B[0] - A[0])), q = ease.inOut(x);
  for (let j = 0; j < 6; j++) out[j] = lerp(A[1][j], B[1][j], q);
  if (B[2] === 'push') { out[5] = drawn(x); out[2] = lerp(A[1][2], B[1][2], x); }
  return out;
}
// A man's pose at show time t: { lean, head, a, hand, p }; also his rise.
function poseOf(m, t, P) {
  const v = P.v || (P.v = new Float32Array(6));
  if (t < T_CYC) evalKeys(KEYS[m], t, v);
  else { const k = Math.floor((t - T_CYC) / CYC); evalKeys(cycKeys(k, cycShooter(k) === m), t - T_CYC - k * CYC, v); }
  // (breathing, and a little life in the head, so no one is ever quite still)
  const br = Math.sin(t * 1.7 + m * 2.1);
  P.lean = v[0] + 0.006 * br; P.head = v[1] + 0.012 * Math.sin(t * 0.9 + m * 1.3); P.a = v[2]; P.hx = v[3]; P.hy = v[4] + 0.002 * br; P.p = v[5];
  return P;
}
// The jets: each a push by one man. { m, t0, t1, speed, k (cycle or -1) }
const MAIN_JETS = [0, 1].map(m => ({ m, t0: PUSH[m][0], t1: PUSH[m][1], speed: SPEED[m], k: -1 }));
// Where the blooms are, along each push (0..1), and how big; the saffron's a little bigger, so it holds its own.
const SAFFRON_BIG = 1.2;
const MAIN_BLOOMS = [[[0.45, 0.17 * SAFFRON_BIG], [0.82, 0.12 * SAFFRON_BIG], [0.965, 0.07 * SAFFRON_BIG]], [[0.45, 0.17], [0.82, 0.12], [0.965, 0.07]]];
const CYC_BLOOMS = [[0.5, 0.12], [0.95, 0.065]];
// The alpha along each kind of band (s 0 at the tip, 1 at the end): the mist round the stream, its body, the light down
// its middle, a strand of the broom.
function bandAlpha(mode, s) {
  switch (mode) {
    case 0: return 0.3 * (1 - 0.7 * sstep(s, 0.75, 1)) * Math.min(1, s * 6 + 0.25);
    case 1: return 0.97 * (1 - 0.85 * sstep(s, 0.82, 1));
    case 2: return 0.6 * (1 - sstep(s, 0.6, 0.95));
    default: return 0.9 * Math.min(1, s * 4 + 0.3);
  }
}
const JET_MEMO = new Map(), cycJet = k => { let J = JET_MEMO.get(k); if (!J) { if (JET_MEMO.size > 64) JET_MEMO.clear(); const m = cycShooter(k), t0 = T_CYC + k * CYC + 2.35; JET_MEMO.set(k, J = { m, t0, t1: t0 + 0.9, speed: cycSpeed(k), k }); } return J; };

// ------------------------------------------------------------------ painting the sheet
function spline(g, pts, closed = true) {
  const n = pts.length, P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) g.closePath();
}
const shapeOf = (g, pts, closed = true) => { g.beginPath(); spline(g, pts, closed); };
function inRegion(g, R, fn) {
  g.save(); g.beginPath(); g.rect(R.px, R.py, R.pw, R.ph); g.clip();
  g.translate(R.px - R.x0 * PXM, R.py + R.y1 * PXM); g.scale(PXM, -PXM); fn(g); g.restore();
}
const LW = 0.0011;                                       // his line, in metres
function fillLine(g, pts, fill, ink, lw = LW, closed = true) { shapeOf(g, pts, closed); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } }
function folds(g, r, n, top, bot, col, a, lw = 0.0008) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5 + (r() - 0.5) * 0.6) / n, x0 = lerp(top[0], top[1], f), x1 = lerp(bot[0], bot[1], f), y0 = top[2] - r() * 0.02, y1 = bot[2] + r() * 0.012;
    g.globalAlpha = a * (0.6 + 0.4 * r()); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(lerp(x0, x1, 0.5) + (r() - 0.5) * 0.008, lerp(y0, y1, 0.5), x1, y1); g.stroke();
  }
  g.restore();
}

// His people, as the painter draws the men on his terrace (traced for proportion and pose from the syringe-bearers at
// its top, and for the faces from the seated men at its front): a fine pale red-brown line; pale tan skin; a calm
// face in profile with a long, quiet eye, a small drooping moustache, a closed mouth; a turban wound in bands with its
// end tucked up at the back; a jama of cream muslin with fine pink and yellow striping, whose skirt flares to the ankle
// in soft pleats; a patka at the waist in colour, its end hanging in front with a gold border and a fringe; red
// slippers. Flat colour, no modelling but his: a flat band of shade, a soft shadow on the jaw.
function paintMan(g, R, C, v) {
  const r = rng(210513 + v * 77), c = v ? C.B : C.A;
  const LC = 0.0016, LI = 0.0009;                          // his contour, and the lines inside it
  // (the day's colour soaked into muslin: a soft, faint wash, no edge to it)
  const soak = (x, y, rx, ry, col, a) => { g.save(); g.filter = 'blur(5px)'; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, (r() - 0.5) * 1.2, 0, TAU); g.fill(); g.restore(); };
  // (his muslin's fine stripes, pink and yellow, along a set of lines)
  const stripeLines = (n, x0a, x0b, y0, x1a, x1b, y1, a = 0.42) => {
    g.save(); g.lineWidth = 0.0006;
    for (let i = 0; i <= n; i++) { const q = i / n; g.strokeStyle = i % 2 ? C.stripeY : C.stripeP; g.globalAlpha = a * (0.7 + 0.3 * r()); g.beginPath(); g.moveTo(lerp(x0a, x0b, q), y0); g.lineTo(lerp(x1a, x1b, q), y1); g.stroke(); }
    g.restore();
  };
  // ---------------- the skirt of the jama, the ankles under it, the slippers, the patka
  inRegion(g, R.low, g => {
    const ankle = (x, dark) => {
      const pts = [[x - 0.009, 0.052], [x + 0.009, 0.052], [x + 0.0085, 0.016], [x - 0.0085, 0.016]];
      fillLine(g, pts, dark ? C.muslinShade : C.muslin, C.ink, LI);
      g.save(); g.strokeStyle = C.pleat; g.lineWidth = 0.0006; for (let i = 0; i < 5; i++) { const y = 0.02 + i * 0.0065; g.beginPath(); g.moveTo(x - 0.008, y + 0.001); g.quadraticCurveTo(x, y - 0.003, x + 0.008, y + 0.0015); g.stroke(); } g.restore();
    };
    // the slipper: a red jutti, its toe drawn out and curled back, a gold edge
    const slipper = (x, dark) => {
      const pts = [[x - 0.026, 0.002], [x - 0.028, 0.012], [x - 0.012, 0.019], [x + 0.008, 0.016], [x + 0.03, 0.008], [x + 0.044, 0.011], [x + 0.05, 0.019], [x + 0.047, 0.009], [x + 0.036, 0.002]];
      fillLine(g, pts, dark ? C.slipperLo : C.slipper, C.ink, LI);
      g.save(); g.strokeStyle = C.goldHi; g.lineWidth = 0.0011; g.beginPath(); g.moveTo(x - 0.022, 0.011); g.quadraticCurveTo(x + 0.006, 0.016, x + 0.032, 0.008); g.stroke(); g.restore();
    };
    ankle(-0.02, true); slipper(-0.026, true);
    ankle(0.008, false); slipper(0.004, false);
    // the skirt: full, to the ankle, flaring more behind; its hem a soft wave where the pleats fall
    const hem = [];
    { let q = 0; const st = []; for (let i = 0; i < 16; i++) { st.push(q); q += 0.6 + 0.8 * r(); } st.push(q);
      for (let i = 0; i <= 16; i++) { const x = lerp(-0.09, 0.078, st[i] / q); hem.push([x, (i % 2 ? 0.0415 : 0.0385) + 0.0012 * (r() - 0.5) + (i / 16) * 0.004]); } }
    const skPath = () => {
      g.beginPath(); g.moveTo(-0.041, 0.29); g.bezierCurveTo(-0.046, 0.23, -0.064, 0.13, -0.09, hem[0][1]);
      for (let i = 1; i <= 16; i++) { const a = hem[i - 1], b = hem[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.lineTo(hem[16][0], hem[16][1]); g.bezierCurveTo(0.07, 0.1, 0.05, 0.22, 0.046, 0.29); g.closePath();
    };
    skPath(); g.fillStyle = C.muslin; g.fill();
    g.save(); skPath(); g.clip();
    // (the pleats: from the gathered waist out to the hem; some folds lie in a faint flat shade)
    for (let i = 0; i < 16; i++) {
      const xt0 = lerp(-0.04, 0.045, i / 16), xt1 = lerp(-0.04, 0.045, (i + 1) / 16), a = hem[i], b = hem[i + 1];
      if (i % 2 === 0 && r() < 0.75) { g.globalAlpha = 0.2 + 0.3 * r(); g.fillStyle = C.muslinShade; g.beginPath(); g.moveTo(xt0, 0.29); g.lineTo(xt1, 0.29); g.lineTo(b[0], b[1] - 0.004); g.lineTo(a[0], a[1] - 0.004); g.closePath(); g.fill(); }
    }
    g.globalAlpha = 1;
    stripeLines(46, -0.042, 0.047, 0.29, -0.092, 0.08, 0.03);
    // (the back of the skirt, away from the light, in a flat band of shade)
    g.fillStyle = C.muslinShade; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(-0.041, 0.29); g.bezierCurveTo(-0.046, 0.23, -0.064, 0.13, -0.09, 0.03); g.lineTo(-0.072, 0.03); g.bezierCurveTo(-0.05, 0.13, -0.036, 0.23, -0.033, 0.29); g.closePath(); g.fill(); g.globalAlpha = 1;
    for (let i = 0; i <= 16; i++) {
      const xt = lerp(-0.04, 0.045, i / 16) + (r() - 0.5) * 0.002, p = hem[i];
      g.strokeStyle = C.pleat; g.lineWidth = 0.0006 + 0.0004 * r(); g.globalAlpha = 0.55 + 0.3 * r();
      g.beginPath(); g.moveTo(xt, 0.29); g.quadraticCurveTo(lerp(xt, p[0], 0.45) + (r() - 0.5) * 0.004, lerp(0.29, p[1], 0.5), p[0], p[1]); g.stroke();
    }
    g.globalAlpha = 1;
    // (the day's colour on him)
    soak(v ? 0.03 : -0.05, 0.11, 0.03, 0.05, v ? C.roseWet : C.saffron, 0.22); soak(v ? -0.04 : 0.035, 0.2, 0.025, 0.035, v ? C.saffron : C.roseWet, 0.18);
    g.restore();
    g.save(); skPath(); g.strokeStyle = C.ink; g.lineWidth = LC; g.lineJoin = 'round'; g.stroke(); g.restore();
    // the jama's front edge, falling from the tie under the arm
    g.save(); g.strokeStyle = C.ink; g.lineWidth = LI; g.beginPath(); g.moveTo(0.03, 0.29); g.bezierCurveTo(0.042, 0.2, 0.052, 0.12, 0.06, 0.046); g.stroke(); g.restore();
    // the patka: wound at the waist in colour, its folds; its end hanging in front
    fillLine(g, [[-0.045, 0.31], [-0.046, 0.283], [0.0, 0.279], [0.05, 0.283], [0.05, 0.312], [0.0, 0.315]], c.patka, C.ink, LI);
    g.save(); g.strokeStyle = c.patkaLo; g.lineWidth = 0.0008; for (const y of [0.29, 0.298, 0.306]) { g.beginPath(); g.moveTo(-0.045, y - 0.002); g.quadraticCurveTo(0, y - 0.005, 0.049, y); g.stroke(); } g.restore();
    const end = [[0.03, 0.286], [0.044, 0.287], [0.049, 0.2], [0.054, 0.142], [0.029, 0.14], [0.028, 0.2]];
    fillLine(g, end, c.patka, C.ink, LI);
    g.save(); shapeOf(g, end); g.clip(); g.strokeStyle = c.patkaLo; g.lineWidth = 0.0009; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(0.035 + i * 0.006, 0.284); g.lineTo(0.036 + i * 0.008, 0.15); g.stroke(); } g.restore();
    // (its end: a gold border with a row of small flowers, then the fringe)
    fillLine(g, [[0.0285, 0.165], [0.0515, 0.167], [0.054, 0.142], [0.029, 0.14]], C.gold, C.ink, LI);
    g.save(); for (let i = 0; i < 4; i++) { const x = 0.0325 + i * 0.0055, y = 0.1535; g.fillStyle = c.patka; g.beginPath(); g.arc(x, y, 0.0022, 0, TAU); g.fill(); g.fillStyle = C.goldHi; g.beginPath(); g.arc(x, y, 0.0008, 0, TAU); g.fill(); } g.restore();
    g.save(); g.strokeStyle = C.goldLo; g.lineWidth = 0.0007; for (let i = 0; i < 10; i++) { const x = lerp(0.03, 0.053, i / 9); g.beginPath(); g.moveTo(x, 0.141); g.lineTo(x + 0.0008, 0.129 + 0.004 * r()); g.stroke(); } g.restore();
  });
  // ---------------- the torso (from the waist up; the patka covers the join)
  inRegion(g, R.up, g => {
    const tor = [[-0.042, -0.03], [-0.042, 0.04], [-0.04, 0.09], [-0.034, 0.122], [-0.02, 0.142], [-0.004, 0.152], [0.02, 0.152], [0.03, 0.145], [0.045, 0.118], [0.052, 0.085], [0.05, 0.04], [0.047, -0.03]];
    fillLine(g, tor, C.muslin, null);
    g.save(); shapeOf(g, tor); g.clip();
    stripeLines(30, -0.046, 0.054, -0.035, -0.044, 0.052, 0.16);
    // (a flat band of shade down the back; the gathers at the waist)
    g.fillStyle = C.muslinShade; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(-0.05, -0.04); g.lineTo(-0.03, -0.04); g.bezierCurveTo(-0.028, 0.05, -0.025, 0.1, -0.012, 0.15); g.lineTo(-0.05, 0.16); g.closePath(); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = C.pleat; g.lineWidth = 0.0007; for (let i = 0; i < 12; i++) { const x = lerp(-0.036, 0.044, i / 11); g.globalAlpha = 0.7; g.beginPath(); g.moveTo(x, -0.03); g.lineTo(x + (r() - 0.5) * 0.004, 0.02 + 0.015 * r()); g.stroke(); }
    g.globalAlpha = 1;
    soak(0.025, 0.06, 0.025, 0.03, v ? C.roseWet : C.saffron, 0.18);
    g.restore();
    fillLine(g, tor, null, C.ink, LC);
    // the crossed front of the jama, tied under the arm with two strings
    g.save(); g.strokeStyle = C.ink; g.lineWidth = LI; g.beginPath(); g.moveTo(0.022, 0.151); g.bezierCurveTo(0.034, 0.11, 0.006, 0.078, -0.016, 0.066); g.stroke();
    g.strokeStyle = C.pleat; g.beginPath(); g.moveTo(-0.016, 0.068); g.quadraticCurveTo(-0.023, 0.05, -0.02, 0.036); g.moveTo(-0.013, 0.068); g.quadraticCurveTo(-0.011, 0.05, -0.006, 0.04); g.stroke(); g.restore();
    // a string of pearls
    g.save(); for (let i = 0; i <= 16; i++) { const q = i / 16, x = lerp(0.006, 0.04, q) - 0.01 * Math.sin(q * Math.PI), y = lerp(0.148, 0.122, q) - 0.026 * Math.sin(q * Math.PI); g.fillStyle = C.pearl; g.beginPath(); g.arc(x, y, 0.0016, 0, TAU); g.fill(); g.strokeStyle = C.inkSoft; g.lineWidth = 0.0003; g.stroke(); } g.restore();
  });
  // ---------------- the head: a pale tan face in profile, composed; the turban
  inRegion(g, R.head, g => {
    // the neck, short, and the round neck of the jama about it
    fillLine(g, [[-0.009, -0.022], [0.012, -0.022], [0.0145, 0.033], [-0.009, 0.043]], C.skin, C.ink, LI);
    g.save(); g.globalAlpha = 0.28; g.fillStyle = C.skinLo; g.fillRect(-0.009, -0.022, 0.024, 0.032); g.restore();
    fillLine(g, [[-0.017, -0.03], [0.024, -0.03], [0.025, 0.001], [0.004, 0.006], [-0.017, 0.002]], C.muslin, C.ink, LI);
    // (the profile: chin, lips, the straight nose from its tip up to the brow, the forehead up under the turban)
    const face = [[-0.02, 0.052], [-0.004, 0.0355], [0.012, 0.0295], [0.024, 0.0332], [0.0322, 0.0378], [0.0352, 0.0438], [0.0352, 0.049], [0.0372, 0.0528], [0.0398, 0.0578], [0.0466, 0.0612], [0.0478, 0.0636], [0.0458, 0.0694], [0.0438, 0.0752], [0.0418, 0.081], [0.0414, 0.0858], [0.0422, 0.091], [0.0412, 0.0985], [0.034, 0.106], [0.0, 0.108], [-0.03, 0.095]];
    fillLine(g, face, C.skin, null);
    g.save(); shapeOf(g, face); g.clip();
    // (a soft shade under the jaw and behind the cheek, the eye's hollow; the cheek a little lighter)
    g.filter = 'blur(4px)'; g.fillStyle = C.skinLo;
    for (const [x, y, rx, ry, a] of [[0.004, 0.037, 0.022, 0.007, 0.16], [-0.004, 0.068, 0.012, 0.026, 0.2], [0.031, 0.084, 0.008, 0.0035, 0.25]]) { g.globalAlpha = a; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
    g.fillStyle = C.skinHi; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(0.024, 0.066, 0.011, 0.008, 0.3, 0, TAU); g.fill();
    g.filter = 'none'; g.globalAlpha = 1;
    g.restore();
    fillLine(g, face.slice(1, 18), null, C.ink, 0.0012, false);
    // the moustache: small, fine, drooping at its end
    // the moustache: fine and level, clearly drawn, its end only just turned down
    g.save(); g.fillStyle = C.hair; g.beginPath(); g.moveTo(0.0402, 0.0578); g.bezierCurveTo(0.037, 0.0574, 0.0332, 0.0572, 0.0302, 0.0566); g.bezierCurveTo(0.029, 0.0563, 0.0286, 0.0556, 0.029, 0.055); g.bezierCurveTo(0.0302, 0.0553, 0.0326, 0.0556, 0.0352, 0.0556); g.bezierCurveTo(0.0374, 0.0556, 0.039, 0.0558, 0.0404, 0.0562); g.closePath(); g.fill();
    g.strokeStyle = C.hair; g.lineWidth = 0.0005; g.stroke(); g.restore();
    // the mouth, closed: a short line
    g.save(); g.strokeStyle = C.lip; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(0.0356, 0.0497); g.lineTo(0.0326, 0.0499); g.stroke(); g.restore();
    // the nostril
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 0.0007; g.beginPath(); g.moveTo(0.0446, 0.0618); g.quadraticCurveTo(0.0418, 0.0606, 0.042, 0.0632); g.stroke(); g.restore();
    // the ear, and a pearl in it
    // (small, and high: its top at the brow, its lobe at the nose's root)
    fillLine(g, [[0.0029, 0.0834], [-0.0007, 0.0829], [-0.0022, 0.0786], [-0.0006, 0.0749], [0.0026, 0.076]], C.skin, C.ink, LI);
    g.save(); g.strokeStyle = C.skinLo; g.lineWidth = 0.0005; g.beginPath(); g.arc(0.0004, 0.0792, 0.0013, -1.2, 1.6); g.stroke(); g.restore();
    g.fillStyle = C.pearl; g.beginPath(); g.arc(-0.0002, 0.0737, 0.0011, 0, TAU); g.fill(); g.strokeStyle = C.inkSoft; g.lineWidth = 0.0003; g.stroke();
    // the eye: his long dark almond, drawn out towards the temple, the lid heavy over a large dark iris; the brow firm
    // and dark, a long low arch
    const eye = [[0.0208, 0.0816], [0.026, 0.0842], [0.032, 0.0852], [0.0376, 0.0828], [0.034, 0.0804], [0.028, 0.0799], [0.0234, 0.0806]];
    fillLine(g, eye, C.eyeW, null);
    g.save(); shapeOf(g, eye); g.clip();
    g.fillStyle = C.iris; g.beginPath(); g.ellipse(0.0326, 0.0824, 0.0032, 0.0034, 0, 0, TAU); g.fill(); g.restore();
    g.save(); g.strokeStyle = C.hair; g.lineCap = 'round';
    g.lineWidth = 0.0018; g.beginPath(); g.moveTo(0.0202, 0.0814); g.bezierCurveTo(0.026, 0.0846, 0.0325, 0.0856, 0.0378, 0.0826); g.stroke();
    g.lineWidth = 0.0007; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(0.0236, 0.0806); g.quadraticCurveTo(0.0295, 0.0796, 0.0362, 0.0818); g.stroke();
    g.strokeStyle = C.hair; g.lineWidth = 0.0019; g.beginPath(); g.moveTo(0.0205, 0.0888); g.bezierCurveTo(0.027, 0.0918, 0.0345, 0.0918, 0.0404, 0.0894); g.stroke(); g.restore();
    // the hair at the nape, under the turban
    // (a small soft tuft, not a knot)
    g.save(); g.filter = 'blur(1.5px)'; g.globalAlpha = 0.8;
    fillLine(g, [[-0.027, 0.087], [-0.03, 0.079], [-0.026, 0.072], [-0.02, 0.074], [-0.017, 0.081], [-0.019, 0.087]], C.hairSoft, null);
    g.restore();
    // the turban: wound above the brow, the forehead clear under it, full at the back, in bands; its end tucked up behind
    const tUp = x => 0.003 + 0.004 * clamp01((x + 0.03) / 0.07), TUP = ([x, y]) => [x, y + tUp(x)];
    const tb = [[0.042, 0.093], [0.047, 0.104], [0.044, 0.117], [0.032, 0.128], [0.012, 0.134], [-0.012, 0.134], [-0.032, 0.128], [-0.046, 0.114], [-0.048, 0.098], [-0.04, 0.084], [-0.026, 0.08], [-0.012, 0.086], [0.004, 0.092], [0.024, 0.095]].map(TUP);
    const tail = [[-0.03, 0.124], [-0.039, 0.13], [-0.045, 0.136], [-0.038, 0.139], [-0.028, 0.134], [-0.021, 0.128]].map(TUP);
    fillLine(g, tail, c.turban, C.ink, LI);
    g.save(); g.strokeStyle = c.band; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(-0.028, 0.129 + tUp(-0.028)); g.lineTo(-0.041, 0.136 + tUp(-0.041)); g.stroke(); g.restore();
    fillLine(g, tb, c.turban, null);
    g.save(); shapeOf(g, tb); g.clip();
    // (the bands: each a fold of the cloth crossing from low at the brow to high at the back, every other one in shade)
    const bandY = [0.074, 0.083, 0.092, 0.101, 0.11, 0.119, 0.128, 0.137];
    const bandAt = (y, x) => y + tUp(x) + (0.047 - x) * 0.32 + 0.012 * Math.sin((x + 0.05) * 30) * 0.15;
    for (let i = 0; i < bandY.length - 1; i++) {
      if (i % 2) { g.fillStyle = c.band; g.globalAlpha = 0.5; g.beginPath(); for (let k = 0; k <= 12; k++) { const x = lerp(0.05, -0.05, k / 12); g[k ? 'lineTo' : 'moveTo'](x, bandAt(bandY[i], x)); } for (let k = 12; k >= 0; k--) { const x = lerp(0.05, -0.05, k / 12); g.lineTo(x, bandAt(bandY[i + 1], x)); } g.closePath(); g.fill(); }
    }
    g.globalAlpha = 1; g.strokeStyle = C.ink; g.lineWidth = 0.0007;
    for (const y0 of bandY) { g.beginPath(); for (let k = 0; k <= 12; k++) { const x = lerp(0.05, -0.05, k / 12); g[k ? 'lineTo' : 'moveTo'](x, bandAt(y0, x)); } g.globalAlpha = 0.7; g.stroke(); }
    g.globalAlpha = 1;
    g.restore();
    fillLine(g, tb, null, C.ink, 0.0014);
    // the jewel at the front, gold and a pearl
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(0.0415, 0.111 + tUp(0.0415), 0.003, 0.0038, 0, 0, TAU); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 0.0005; g.stroke();
    g.fillStyle = C.pearl; g.beginPath(); g.arc(0.0415, 0.1058 + tUp(0.0415), 0.0013, 0, TAU); g.fill();
  });
  // ---------------- the arms: cloth, not strips: the sleeve runs on from the shoulder with no line across it, its
  // folds slanting down the arm; the forearm's sleeve laps over the elbow; gathered at the wrist; a tan hand round the
  // syringe or its rod
  const sideLines = (top, bot, x0, x1) => {          // (his line down the two long sides only, fading at the ends)
    g.save(); g.strokeStyle = C.ink; g.lineWidth = LC; g.lineCap = 'round';
    for (const L of [top, bot]) { g.beginPath(); spline(g, L.filter(p => p[0] >= x0 && p[0] <= x1), false); g.stroke(); }
    g.restore();
  };
  const upper = (R, dark) => inRegion(g, R, g => {
    // (a rounded cap at the shoulder, lapping under the torso's line; the sleeve; a round end at the elbow)
    const top = [[-0.02, 0.0125], [-0.004, 0.0132], [0.03, 0.0126], [0.08, 0.0118], [0.112, 0.0113], [0.124, 0.0084]];
    const bot = [[-0.02, -0.0128], [-0.004, -0.013], [0.03, -0.0122], [0.08, -0.0116], [0.112, -0.0112], [0.124, -0.0084]];
    const path = () => { g.beginPath(); g.moveTo(-0.02, 0.0125); spline(g, top, false); g.quadraticCurveTo(0.13, 0, 0.124, -0.0068); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.quadraticCurveTo(-0.03, 0, -0.02, 0.0125); g.closePath(); };
    path(); g.fillStyle = dark ? C.muslinShade : C.muslin; g.fill();
    g.save(); path(); g.clip();
    stripeLines(18, -0.03, 0.135, 0.016, -0.03, 0.135, -0.016, 0.35);
    g.fillStyle = C.muslinShade; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(-0.03, -0.016); g.lineTo(0.135, -0.016); g.lineTo(0.135, -0.006); g.quadraticCurveTo(0.05, -0.004, -0.03, -0.008); g.closePath(); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = C.pleat; g.lineWidth = 0.0007; for (let i = 0; i < 4; i++) { const x = 0.03 + i * 0.024 + r() * 0.006; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(x, 0.012); g.quadraticCurveTo(x + 0.004, 0.002, x + 0.014, -0.011); g.stroke(); }
    g.restore();
    sideLines(top, bot, 0.0, 0.13);
    g.save(); g.strokeStyle = C.ink; g.lineWidth = LI; g.beginPath(); g.moveTo(0.124, 0.0084); g.quadraticCurveTo(0.131, 0, 0.124, -0.0084); g.stroke(); g.restore();
    // (the shoulder end thins away into the body, so no round cap stands above his shoulder)
    g.save(); g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(-0.032, 0, 0.006, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-0.032, -0.018, 0.038, 0.036); g.restore();
  });
  const fore = (R, dark) => inRegion(g, R, g => {
    const top = [[-0.012, 0.0113], [0.01, 0.0111], [0.06, 0.0096], [0.098, 0.0082], [0.104, 0.0078]];
    const bot = [[-0.012, -0.0113], [0.01, -0.0111], [0.06, -0.0096], [0.098, -0.0082], [0.104, -0.0078]];
    const path = () => { g.beginPath(); g.moveTo(-0.012, 0.0112); spline(g, top, false); g.lineTo(0.106, -0.0078); for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.quadraticCurveTo(-0.02, 0, -0.012, 0.0112); g.closePath(); };
    path(); g.fillStyle = dark ? C.muslinShade : C.muslin; g.fill();
    g.save(); path(); g.clip();
    stripeLines(16, -0.02, 0.11, 0.013, -0.02, 0.11, -0.013, 0.35);
    g.fillStyle = C.muslinShade; g.globalAlpha = 0.55; g.fillRect(-0.02, -0.013, 0.14, 0.0055); g.globalAlpha = 1;
    // (the sleeve gathered at the wrist)
    g.strokeStyle = C.pleat; g.lineWidth = 0.0007; for (let i = 0; i < 6; i++) { const x = 0.072 + i * 0.0055; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x, 0.009); g.quadraticCurveTo(x - 0.0025, 0, x, -0.009); g.stroke(); }
    g.globalAlpha = 1; g.restore();
    sideLines(top, bot, 0.008, 0.11);
    // (its end at the elbow thins into the upper sleeve it laps over, so there is no step there)
    g.save(); g.globalCompositeOperation = 'destination-out'; const ge = g.createLinearGradient(-0.016, 0, 0.004, 0); ge.addColorStop(0, 'rgba(0,0,0,1)'); ge.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ge; g.fillRect(-0.016, -0.016, 0.02, 0.032); g.restore();
    g.save(); g.strokeStyle = C.ink; g.lineWidth = LI; g.beginPath(); g.moveTo(0.104, 0.0078); g.lineTo(0.106, -0.0078); g.stroke(); g.restore();
    // the hand, closed round something at (0.125, 0): the back of the hand, the fingers, the thumb across
    const fist = [[0.103, 0.0072], [0.113, 0.0106], [0.126, 0.011], [0.1355, 0.008], [0.139, 0.0015], [0.1368, -0.0064], [0.128, -0.0102], [0.115, -0.0096], [0.104, -0.0072]];
    fillLine(g, fist, dark ? C.skinLo : C.skin, C.ink, 0.0011);
    g.save(); g.strokeStyle = C.inkSoft; g.lineWidth = 0.0006; for (const x of [0.127, 0.1315, 0.1352]) { g.beginPath(); g.moveTo(x - 0.001, 0.0085); g.quadraticCurveTo(x + 0.0028, 0.0, x - 0.001, -0.0085); g.stroke(); }
    g.lineWidth = 0.0008; g.beginPath(); g.moveTo(0.11, 0.0045); g.quadraticCurveTo(0.12, 0.0066, 0.129, 0.003); g.stroke(); g.restore();
  });
  upper(R.arm1N, false); fore(R.arm2N, false); upper(R.arm1F, true); fore(R.arm2F, true);
}

function paintSheet(g, C) {
  g.clearRect(0, 0, AW, AH);
  paintMan(g, SHEET[0], C, 0); paintMan(g, SHEET[1], C, 1);
  // the syringe: a long brass barrel, ringed, with a turned collar and a fine nozzle (its back end at 0, its tip at
  // BARREL); flat brass, a painted light along it, his line round it
  inRegion(g, P_BARREL, g => {
    const pts = [[0, 0.011], [0.012, 0.011], [0.014, 0.0088], [0.24, 0.0085], [0.244, 0.011], [0.254, 0.011], [0.258, 0.007], [0.299, 0.0017], [0.301, 0], [0.299, -0.0017], [0.258, -0.007], [0.254, -0.011], [0.244, -0.011], [0.24, -0.0085], [0.014, -0.0088], [0.012, -0.011], [0, -0.011]];
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath(); };
    path(); g.fillStyle = C.gold; g.fill();
    g.save(); path(); g.clip(); g.fillStyle = C.goldLo; g.fillRect(0, -0.012, 0.31, 0.0065); g.restore();
    g.save(); g.strokeStyle = C.goldLo; g.lineWidth = 0.0009; for (let x = 0.04; x < 0.24; x += 0.045) { g.beginPath(); g.moveTo(x, 0.0085); g.lineTo(x, -0.0085); g.moveTo(x + 0.004, 0.0085); g.lineTo(x + 0.004, -0.0085); g.stroke(); } g.restore();
    g.save(); g.strokeStyle = C.goldHi; g.lineWidth = 0.0018; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.018, 0.0045); g.lineTo(0.236, 0.004); g.stroke(); g.restore();
    path(); g.strokeStyle = C.ink; g.lineWidth = 0.0012; g.stroke();
  });
  inRegion(g, P_ROD, g => {
    g.fillStyle = C.goldLo; g.fillRect(0, -0.0024, 0.185, 0.0048); g.strokeStyle = C.ink; g.lineWidth = 0.0008; g.strokeRect(0, -0.0024, 0.185, 0.0048);
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(0, 0, 0.0068, 0.012, 0, 0, TAU); g.fill(); g.stroke();
  });
  // the basins, as he paints them: the left one brass, the right one painted earthenware; flat colour, a painted light
  // and a band, his line; full to the brim, the colour lapping over the lip and running down the side
  const bowls = [
    { body: C.brass, lo: C.brassLo, hi: C.brassHi, band: C.brassLo, liq: C.saffron, liqHi: C.saffronPale },
    { body: C.clay, lo: C.clayLo, hi: C.clayHi, band: C.clayBand, liq: C.roseWet, liqHi: C.rosePale },
  ];
  bowls.forEach((B, i) => inRegion(g, P_BOWL[i], g => {
    const body = [[-0.09, 0.1], [-0.086, 0.074], [-0.072, 0.046], [-0.05, 0.028], [-0.03, 0.02], [-0.032, 0.004], [0.0, 0.001], [0.032, 0.004], [0.03, 0.02], [0.05, 0.028], [0.072, 0.046], [0.086, 0.074], [0.09, 0.1], [0.0, 0.096]];
    const bodyPath = () => { g.beginPath(); spline(g, body.slice(0, 13), false); g.closePath(); };
    bodyPath(); g.fillStyle = B.body; g.fill();
    g.save(); bodyPath(); g.clip();
    // (the far side in a flat shade; a band round the belly; the painted light, a broad stroke and a spot)
    g.fillStyle = B.lo; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(0.03, 0.1); g.bezierCurveTo(0.075, 0.08, 0.07, 0.03, 0.03, 0.0); g.lineTo(0.1, 0.0); g.lineTo(0.1, 0.1); g.closePath(); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = B.band; g.lineWidth = 0.0035; g.beginPath(); g.moveTo(-0.09, 0.07); g.quadraticCurveTo(0, 0.058, 0.09, 0.07); g.stroke();
    if (i === 1) { g.fillStyle = C.cream; for (let k = 0; k < 9; k++) { const x = lerp(-0.07, 0.07, k / 8); g.beginPath(); g.arc(x, 0.0635 + 0.004 * Math.cos(x * 20) - 0.006 * (1 - (x / 0.09) ** 2), 0.0022, 0, TAU); g.fill(); } }
    else { g.strokeStyle = B.hi; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(-0.088, 0.077); g.quadraticCurveTo(0, 0.065, 0.088, 0.077); g.stroke(); }
    g.fillStyle = B.hi; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(-0.07, 0.09); g.quadraticCurveTo(-0.072, 0.06, -0.05, 0.036); g.quadraticCurveTo(-0.06, 0.062, -0.058, 0.09); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(-0.036, 0.084, 0.006, 0.004, -0.3, 0, TAU); g.fill(); g.globalAlpha = 1;
    // (the colour that ran over the lip and down)
    g.fillStyle = B.liq; for (const [x, l] of [[0.05, 0.05], [-0.018, 0.03], [0.07, 0.024]]) { g.beginPath(); g.moveTo(x - 0.004, 0.1); g.quadraticCurveTo(x - 0.0035, 0.1 - l * 0.6, x, 0.1 - l); g.quadraticCurveTo(x + 0.0035, 0.1 - l * 0.6, x + 0.004, 0.1); g.closePath(); g.fill(); g.beginPath(); g.arc(x, 0.1 - l, 0.0032, 0, TAU); g.fill(); }
    g.restore();
    fillLine(g, body.slice(0, 13), null, C.ink, 0.0014, false);
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(-0.03, 0.02); g.quadraticCurveTo(0, 0.016, 0.03, 0.02); g.stroke(); g.restore();
    // the mouth: the lip, the colour in it lapping on the lip, a light on it
    g.fillStyle = B.hi; g.beginPath(); g.ellipse(0, 0.1, 0.092, 0.017, 0, 0, TAU); g.fill();
    g.fillStyle = B.liq; g.beginPath(); g.ellipse(0, 0.1, 0.084, 0.0135, 0, 0, TAU); g.fill();
    g.save(); g.globalAlpha = 0.85; g.strokeStyle = B.liq; g.lineWidth = 0.003; g.beginPath(); g.ellipse(0, 0.1, 0.089, 0.0155, 0, 0.15, Math.PI - 0.4); g.stroke(); g.restore();
    g.save(); g.fillStyle = B.liqHi; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(-0.022, 0.102, 0.03, 0.0038, 0.03, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = C.ink; g.lineWidth = 0.0011; g.beginPath(); g.ellipse(0, 0.1, 0.092, 0.017, 0, 0, TAU); g.stroke();
    g.lineWidth = 0.0006; g.beginPath(); g.ellipse(0, 0.1, 0.084, 0.0135, 0, 0, TAU); g.stroke();
  }));
}

// The terrace's wash, as he lays it: long horizontal strokes of rose, lilac, saffron and cream, a few yellow drops, a
// fleck of gold. x along the wall (2.5 m), y out from it (1.5 m).
const WASH_U = 1.3, WASH_O0 = -0.05, WASH_D = 2.05;
function paintWash(g, w, h, C) {
  const r = rng(1764);
  g.clearRect(0, 0, w, h);
  const cols = [C.washRose, C.washLilac, C.washSaffron, C.washYellow, C.washRose, C.washSaffron, C.cream];
  for (let i = 0; i < 520; i++) {
    const y = r() * h, x = r() * w, len = 14 + r() * 70, th = 2 + r() * 7, c = cols[Math.floor(r() * cols.length)];
    g.globalAlpha = (c === C.cream ? 0.08 : 0.1) + 0.2 * r(); g.strokeStyle = c; g.lineWidth = th; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - len / 2, y + (r() - 0.5) * 3); g.quadraticCurveTo(x, y + (r() - 0.5) * 5, x + len / 2, y + (r() - 0.5) * 3); g.stroke();
  }
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.75; g.fillStyle = r() < 0.7 ? C.washSaffron : C.washRose; g.beginPath(); g.arc(r() * w, r() * h, 1.4 + r() * 1.6, 0, TAU); g.fill(); }
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.9; g.fillStyle = C.gold; g.beginPath(); g.arc(r() * w, r() * h, 0.7 + r() * 0.8, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}

const WASH_VS = /* glsl */`
attribute vec2 aUO; varying vec2 vUO; varying vec2 vUv;
void main() { vUO = aUO; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const WASH_FS = /* glsl */`
uniform sampler2D tWash; uniform float uSpread; uniform float uFade; uniform float uDim;
uniform vec4 uB[12]; uniform vec3 uBC[12]; uniform vec4 uFeet[4];
varying vec2 vUO; varying vec2 vUv;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.55 * vn(p) + 0.3 * vn(p * 2.3 + 7.1) + 0.15 * vn(p * 5.1 + 3.3); }
void main() {
  vec2 p = vUO;
  // the wash: spread out from the wall (its front wandering), inside a ragged pool
  float n = fbm(p * vec2(3.0, 5.0));
  float front = uSpread - p.y - 0.2 * n - 0.06 * sin(p.x * 6.0);
  float wy = p.y - 1.18, wx = p.x / (1.08 * mix(0.42, 1.0, smoothstep(0.1, 1.0, p.y)));
  float env = 1.0 - (length(vec2(wx, wy / (wy < 0.0 ? 1.12 : 0.62))) + 0.62 * (n - 0.5) + 0.3 * (vn(p * 7.0) - 0.5));
  float m = smoothstep(0.0, 0.035, front) * smoothstep(0.0, 0.07, env);
  vec4 tx = texture2D(tWash, vUv);
  vec3 col = tx.rgb * uDim; float a = tx.a * m * 0.75;
  // (wet colour lies thicker at the wash's own edge, as a pool dries to its rim)
  a += m * (1.0 - smoothstep(0.0, 0.09, env)) * 0.16;
  // the blooms where the jets come down: flat colour, a darker rim, a cauliflower edge, drops round it
  for (int i = 0; i < 12; i++) {
    vec4 b = uB[i]; if (b.w <= 0.001 || b.z <= 0.001) continue;
    vec2 q = (p - b.xy) / b.z; float d = length(q * vec2(1.0, 1.25));
    float e = d + 0.22 * (vn(p * 9.0 + float(i) * 5.1) - 0.5) + 0.26 * (vn(p * 22.0 + float(i) * 3.7) - 0.5) + 0.12 * (vn(p * 60.0 + float(i)) - 0.5);
    float inside = 1.0 - smoothstep(0.86, 1.0, e);
    float rim = smoothstep(0.6, 0.95, e) * inside;
    vec2 c = floor(p * 70.0); vec2 f = fract(p * 70.0) - 0.5; float hh = h21(c + float(i) * 17.0);
    float drop = (1.0 - smoothstep(0.12, 0.22, length(f + (vec2(h21(c + 3.0), h21(c + 9.0)) - 0.5) * 0.4))) * step(hh, 0.55 * (1.0 - smoothstep(1.0, 1.9, d))) * step(1.0, d);
    // (the colour lies unevenly, thinner in places, in his streaks)
    float thick = 0.55 + 0.45 * smoothstep(0.25, 0.75, fbm(p * vec2(6.0, 14.0) + float(i) * 2.3));
    float k = max(inside * thick, drop) * b.w;
    col = mix(col, uBC[i] * (0.92 - 0.32 * rim), clamp(k * 1.15, 0.0, 1.0));
    a = max(a, k * 0.9);
  }
  // a little shade at the feet of the men and the basins (as dark as the wash under it allows)
  float sh = 0.0;
  for (int i = 0; i < 4; i++) { vec4 F = uFeet[i]; if (F.w <= 0.0) continue; vec2 q = (p - F.xy) / F.z; sh = max(sh, F.w * (1.0 - smoothstep(0.2, 1.0, length(q * vec2(1.0, 2.4))))); }
  col *= 1.0 - 0.5 * sh; a = max(a, sh * 0.5);
  gl_FragColor = vec4(col, a * uFade);
}`;

// ------------------------------------------------------------------ the show
let TOLD = false;
lifeFor(210513, {
  title: /^Holi Festival in a Walled Garden/,
  word: 'colour',
  stage: { out: 2.0, half: 1.25, cam: { dist: 2.55, side: 0.1, height: 0.72, fov: 52, lookU: 0, lookOut: 1.25, lookH: 0.62, floorOut: 1.6 } },
  wake: 2, ret: 1.9,

  build(L) {
    const Pl = L.pal, hex = (h, a = 0.12) => '#' + Pl.near(h, a).getHexString();
    // (his colours, sampled from the picture: the men's pale tan, his pale red-brown line, cream muslin striped pink and yellow)
    const C = this.C = {
      ink: hex('#94604c', 0.04), inkSoft: hex('#b4836f', 0.04), hair: '#3a2a22', hairSoft: '#4a362b', iris: '#3a2a22', lip: hex('#a8705e', 0.05), eyeW: '#f3ede2', pearl: '#f6f1e6',
      muslin: hex('#f0e4cf', 0.04), muslinShade: hex('#ddcab4', 0.05), pleat: hex('#c49a92', 0.05), stripeP: hex('#e1a4a6', 0.04), stripeY: hex('#e6c97c', 0.04),
      skin: hex('#cca28d', 0.03), skinLo: hex('#b0836f', 0.04), skinHi: hex('#dcb8a4', 0.04),
      slipper: hex('#b4402e', 0.05), slipperLo: hex('#86301f', 0.05),
      gold: hex('#c9a248', 0.08), goldHi: hex('#efd98f', 0.06), goldLo: hex('#8a6a2a', 0.08),
      brass: hex('#8c6a2c', 0.02), brassLo: hex('#5c4318', 0.02), brassHi: hex('#d8bb70', 0.03),
      clay: hex('#a5533a', 0.05), clayLo: hex('#73351f', 0.05), clayHi: hex('#d98a68', 0.05), clayBand: hex('#2f2a26', 0.04),
      roseWet: hex('#dc5a84', 0.04), rosePale: hex('#f2a8c0', 0.04), saffron: hex('#e9a020', 0.04), saffronPale: hex('#f8cf70', 0.04),
      cream: hex('#f4eadb', 0.08), washRose: hex('#e2a7b6', 0.06), washLilac: hex('#cfa9c3', 0.06), washSaffron: hex('#e8b448', 0.08), washYellow: hex('#efd27c', 0.08),
      A: { turban: hex('#f3ebe2', 0.04), band: hex('#dca8b0', 0.05), patka: hex('#e5a02a', 0.04), patkaLo: hex('#a86c12', 0.05) },
      B: { turban: hex('#ecc4c8', 0.05), band: hex('#c98592', 0.05), patka: hex('#d45c80', 0.04), patkaLo: hex('#93334f', 0.05) },
    };
    const tex = this.tex = canvasTexture(AW, AH, g => paintSheet(g, C)); tex.anisotropy = 4; tex.premultiplyAlpha = true;

    // ---- the figures and the basins: flat parts, one mesh, one draw
    // (per man: far upper arm, far forearm, torso, skirt, head, barrel, rod, near upper arm, near forearm; and his basin.
    // Every part is there twice: first a copy that only marks where it is nearest (it writes depth and no colour), then
    // the painted one, which shows only where it is the nearest; so while he is thin, no part of him shows through
    // another, and he fades as one flat figure, as a painted one would)
    const ORDER = ['arm1F', 'arm2F', 'up', 'low', 'head', 'barrel', 'rod', 'arm1N', 'arm2N', 'bowl'];
    const NQ = this.NQ = ORDER.length * 2, NV = NQ * 4;
    const pos = new Float32Array(NV * 2 * 3), uv = new Float32Array(NV * 2 * 2), fade = new Float32Array(NV * 2), wet = new Float32Array(NV * 2 * 3), pass = new Float32Array(NV * 2), idx = [];
    for (let m = 0, q = 0; m < 2; m++) for (let j = 0; j < ORDER.length; j++, q++) {
      const key = ORDER[j], R = key === 'barrel' ? P_BARREL : key === 'rod' ? P_ROD : key === 'bowl' ? P_BOWL[m] : SHEET[m][key];
      const u0 = R.px / AW, u1 = (R.px + R.pw) / AW, vT = 1 - R.py / AH, vB = 1 - (R.py + R.ph) / AH;
      const wc = new THREE.Color(MEN[m].wet);
      for (const h of [0, NV]) { uv.set([u0, vB, u1, vB, u1, vT, u0, vT], (h + q * 4) * 2); for (let k = 0; k < 4; k++) wet.set([wc.r, wc.g, wc.b], (h + q * 4 + k) * 3); }
      for (let k = 0; k < 4; k++) pass[q * 4 + k] = key === 'bowl' ? 2 : 1;       // (a basin simply fades: 2)
    }
    for (const h of [NV, 0]) for (let q = 0; q < NQ; q++) { const b = h + q * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    fg.setAttribute('aFade', new THREE.BufferAttribute(fade, 1).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('aWet', new THREE.BufferAttribute(wet, 3));
    fg.setAttribute('aPass', new THREE.BufferAttribute(pass, 1));
    fg.setIndex(idx);
    // (blended, its sheet premultiplied, so his fine line thins as it goes far instead of breaking into dots)
    const fm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, premultipliedAlpha: true, depthWrite: true, alphaTest: 0.004, side: THREE.DoubleSide, color: 0xffffff, fog: false });
    const fu = this.fu = { uFloor: { value: L.y + 0.012 }, uDim: { value: 0.8 } };
    fm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, fu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFade; attribute vec3 aWet; attribute float aPass; uniform float uFloor; varying float vFade; varying vec3 vWet; varying float vH; varying float vPass;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vFade = aFade; vWet = aWet; vH = position.y - uFloor; vPass = aPass;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDim; varying float vFade; varying vec3 vWet; varying float vH; varying float vPass;')
        .replace('#include <map_fragment>', `#include <map_fragment>
  if (vH < 0.0) discard;
  // (the marking copy, only while he is coming or going: where the part is wholly solid, its depth and nothing else;
  // the ends the painter thinned, at the shoulder and the elbow, are left unmarked, so what is under them still shows)
  if (vPass < 0.5) { if (diffuseColor.a < (vFade < ${GRAIN} ? 0.5 : 0.98) || vFade < 0.02 || vFade > 0.98) discard; gl_FragColor = vec4(0.0); return; }
  // (coming and going he is whole, all of him at once, one alpha over every part. Arriving, for a frame or two he is
  // powder: bright grains of his own jet's colour, pale saffron or pale rose, gathering in his shape, the gaps filling
  // with a light haze of the same colour; then he is there as a painting of himself, already more than half solid,
  // his jet's colour over him by half at most and clearing as he firms, so his line, his face and his patka always
  // read. Leaving, the same backwards. Nothing in it is ever dim: no part of him reads dark over the wall. Neither his
  // head nor his skirt is ever there without the rest; what is under the wash is gone, and the colour stands where he
  // meets it)
  diffuseColor.rgb /= max(diffuseColor.a, 1.0e-4);
  float f = clamp(vFade, 0.0, 1.0), gone = 1.0 - f;
  float hz = step(vPass, 1.5);
  vec3 pale = mix(vWet, vec3(1.0), 0.4);
  if (hz > 0.5 && f < ${GRAIN}) {
    // (the powder: round grains of six or seven millimetres laid irregularly on his sheet; p of them are there)
    float p = f / ${GRAIN};
    vec2 q = mat2(0.82, 0.57, -0.57, 0.82) * (vMapUv * vec2(${AW / 10}, ${AH / 10})), gc = floor(q);
    float h1 = fract(sin(dot(gc, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(sin(dot(gc, vec2(39.346, 11.135))) * 24634.6345), h3 = fract(sin(dot(gc, vec2(73.156, 52.235))) * 15731.743);
    float inGrain = step(length(fract(q) - 0.5 - (vec2(h2, h3) - 0.5) * 0.5), 0.2 + 0.22 * fract(h1 * 7.31)) * step(h1, p);
    float haze = 0.3 * smoothstep(0.15, 0.9, p);
    // (his shape, hard: as the powder is drawn, and as it is marked, so no part shows its edge through another)
    float a = max(inGrain * 0.85, haze) * step(0.5, diffuseColor.a);
    if (a <= 0.0) discard;
    // (grains and haze in his jet's own colour, saffron or rose, barely paled (vWet is linear: a little white goes a
    // long way on the screen); the haze a touch lifted so it does not dull the wall, never so far that it whitens)
    vec3 jet = mix(vWet, vec3(1.0), 0.06);
    diffuseColor.rgb = jet * uDim * mix(1.6, 1.0, inGrain);
    diffuseColor.a = a;
  } else {
    float x = hz > 0.5 ? (f - ${GRAIN}) / (1.0 - ${GRAIN}) : f;
    float wk = hz * max(0.5 * (1.0 - smoothstep(0.0, 0.36, x)), (1.0 - smoothstep(0.0, 0.07, vH)) * min(1.0, gone * 4.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, pale, wk) * uDim;
    // (a basin simply fades; a man is already more than half there when the powder has gathered)
    float fa = hz > 0.5 ? 0.6 + 0.4 * (1.0 - (1.0 - x) * (1.0 - x)) : 1.0 - (1.0 - f) * (1.0 - f);
    diffuseColor.a *= fa;
  }`);
    };
    fm.customProgramCacheKey = () => 'holi-figures-7';
    const fmesh = this.fmesh = new THREE.Mesh(fg, fm); fmesh.renderOrder = 6; fmesh.frustumCulled = false; L.add(fmesh);
    this.fpos = pos; this.ffade = fade; this.fgeo = fg;

    // ---- the jets and their drops: ribbons and small rounds, one mesh, rebuilt each frame
    const MAXV = this.MAXV = 10000;
    const jg = new THREE.BufferGeometry();
    this.jpos = new Float32Array(MAXV * 3); this.jcol = new Float32Array(MAXV * 4);
    jg.setAttribute('position', new THREE.BufferAttribute(this.jpos, 3).setUsage(THREE.DynamicDrawUsage));
    jg.setAttribute('color', new THREE.BufferAttribute(this.jcol, 4).setUsage(THREE.DynamicDrawUsage));
    jg.setDrawRange(0, 0);
    const jm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const jmesh = this.jmesh = new THREE.Mesh(jg, jm); jmesh.renderOrder = 7; jmesh.frustumCulled = false; L.add(jmesh); this.jgeo = jg;
    // (each jet: its full colour, a lighter one, and the colour of its mist)
    this.jetCol = [[new THREE.Color(hex('#f09a14', 0.03)), new THREE.Color(hex('#fbbf3c', 0.03)), new THREE.Color(hex('#fcd27a', 0.03))],
      [new THREE.Color(hex('#e04a7a', 0.03)), new THREE.Color(hex('#ef6f98', 0.03)), new THREE.Color(hex('#f6a2bf', 0.03))]];

    // ---- the wash on the floor, in its shader
    const wt = this.wtex = canvasTexture(512, 308, (g, w, h) => paintWash(g, w, h, C));
    const wu = this.wu = {
      tWash: { value: wt }, uSpread: { value: 0 }, uFade: { value: 1 }, uDim: { value: 0.72 },
      uB: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, uBC: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) },
      uFeet: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
    };
    const wg = new THREE.BufferGeometry(), wp = [], wuo = [], wuv = [];
    const corner = (cu, co) => { const p = L.floor(cu, co); wp.push(p.x, L.y + 0.012, p.z); wuo.push(cu, co); wuv.push((cu + WASH_U) / (2 * WASH_U), (co - WASH_O0) / WASH_D); };
    corner(-WASH_U, WASH_O0); corner(WASH_U, WASH_O0); corner(WASH_U, WASH_O0 + WASH_D); corner(-WASH_U, WASH_O0 + WASH_D);
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('aUO', new THREE.Float32BufferAttribute(wuo, 2)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(wuv, 2));
    wg.setIndex([0, 2, 1, 0, 3, 2]);
    const wm = new THREE.ShaderMaterial({ uniforms: wu, vertexShader: WASH_VS, fragmentShader: WASH_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const wash = this.wash = new THREE.Mesh(wg, wm); wash.renderOrder = 5; wash.frustumCulled = false; L.add(wash);

    // ---- every frame's working things, made once
    this.P = [{}, {}]; this.v3 = new THREE.Vector3(); this.lc = { u: 0, out: 0 };
    this.S2 = [0, 0]; this.N2 = [0, 0]; this.E2 = [0, 0];
    this.sv = new THREE.Vector3(); this.tv = new THREE.Vector3(); this.wv = new THREE.Vector3(); this.cp = new THREE.Vector3();
    this.Dd = {}; this.tru = {}; this.pv = new Float32Array(11); this.cv = new Float32Array(11);
    this.vp = Array.from({ length: 600 }, () => new THREE.Vector3()); this.np = 0;
    this.core = []; this.strands = [[], [], [], []]; this.list = []; this.hissK = [0, 0]; this.nv = 0;
    this.jetFloor = [new THREE.Color(C.saffron), new THREE.Color(C.roseWet)];
    // the blooms of the act, worked out from the jets themselves (where each drop comes down, and when); and the path
    // of each jet's drops, tabled once
    this.Q = {}; this.mainBlooms = [];
    // (the rose first, so the saffron lies over it and holds its own)
    for (const J of [MAIN_JETS[1], MAIN_JETS[0]]) { this.table(J); for (const [x, r] of MAIN_BLOOMS[J.m]) this.mainBlooms.push(this.bloomOf(J, x, r)); }
    this.hiss = [L.voice().loop({ hp: 1700, lp: 5600 }), L.voice().loop({ hp: 1500, lp: 5000 })];
    this.patter = L.voice().loop({ hp: 260, lp: 1500 });
    this.heard = new Set();
    // (the frame's sums run a couple of hundred times now, while the show is built, so the first push is drawn by code
    // the browser has already compiled, not by its slow first pass in the middle of the show)
    this.calm = false;
    for (let i = 0; i < 200; i++) {
      const t = i % 5 === 4 ? T_CYC + 2.4 + (i % 20) * 0.05 : PUSH[0][0] + 0.1 + (i % 40) * 0.05;
      this.jets(L, t, false, this.lc); this.placeMan(L, i & 1, t, 1, 1, this.lc, 0, 0); this.blooms(t, 0);
    }
    this.jgeo.setDrawRange(0, 0);
  },

  // ---------------------------------------------------------------- the jet's own sums
  // Where a man's syringe tip is and which way it points at time t, in stage metres, in his true plane (square to the
  // wall), with how far its rod is drawn: { x (u), y, o (out), du, dy, p }
  tipOf(m, t, o) {
    const P = poseOf(m, t, this.P[m]), M = MEN[m], d0 = Math.cos(P.a), d1 = Math.sin(P.a);
    const bx = P.hx - GRIP * d0, by = P.hy - GRIP * d1, tx = bx + BARREL * d0, ty = by + BARREL * d1;
    o.x = M.u + M.s * tx * SC; o.y = ty * SC + LIFT; o.o = M.out + 0.008; o.du = M.s * d0; o.dy = d1; o.p = P.p;
    return o;
  },
  // A drop that leaves the tip at te, worked out from the pose: its start, its velocity, and when it lands (s after te).
  dropAt(J, te, D) {
    const x = (te - J.t0) / (J.t1 - J.t0), tp = this.tipOf(J.m, te, D.tip || (D.tip = {}));
    const sp = J.speed * vprof(x), drift = (J.m ? -1 : 1) * 0.07;
    D.x = tp.x; D.y = tp.y; D.o = tp.o; D.vx = tp.du * sp; D.vy = tp.dy * sp; D.vo = drift * Math.abs(tp.du * sp);
    D.land = sp <= 0.01 ? 0 : (D.vy + Math.sqrt(D.vy * D.vy + 2 * G_ACC * Math.max(0, D.y - 0.013))) / G_ACC; D.sp = sp;
    return D;
  },
  // Each jet's drops, tabled once at the frame's step: x, y, o, vx, vy, vo, land, speed
  table(J) {
    if (J.tab) return J.tab;
    const n = Math.ceil((J.t1 - J.t0) / DT) + 1, T8 = J.tab = new Float32Array(n * 8), D = {};
    for (let i = 0; i < n; i++) { const d = this.dropAt(J, Math.min(J.t1, J.t0 + i * DT), D); T8.set([d.x, d.y, d.o, d.vx, d.vy, d.vo, d.land, d.sp], i * 8); }
    return T8;
  },
  // A drop that left at te, from the table.
  dropOf(J, te, D) {
    const T8 = J.tab || this.table(J), n = T8.length / 8, f = clamp01((te - J.t0) / (J.t1 - J.t0)) * (J.t1 - J.t0) / DT;
    const i = Math.min(n - 2, Math.floor(f)), w = Math.min(1, f - i), a = i * 8, b = a + 8;
    D.x = T8[a] + (T8[b] - T8[a]) * w; D.y = T8[a + 1] + (T8[b + 1] - T8[a + 1]) * w; D.o = T8[a + 2] + (T8[b + 2] - T8[a + 2]) * w;
    D.vx = T8[a + 3] + (T8[b + 3] - T8[a + 3]) * w; D.vy = T8[a + 4] + (T8[b + 4] - T8[a + 4]) * w; D.vo = T8[a + 5] + (T8[b + 5] - T8[a + 5]) * w;
    D.land = T8[a + 6] + (T8[b + 6] - T8[a + 6]) * w; D.sp = T8[a + 7] + (T8[b + 7] - T8[a + 7]) * w; D.g = G_ACC;
    return D;
  },
  bloomOf(J, x, r) {
    const te = lerp(J.t0, J.t1, x), D = this.dropAt(J, te, {});
    return { u: D.x + D.vx * D.land, o: D.o + D.vo * D.land, r, t: te + D.land, m: J.m };
  },

  start(L, resumed) {
    this.tb = null;
    // (the noises are made now, as the look begins, and held just under hearing, so their making (two seconds of noise
    // each) does not fall in the frame where the first jet flies)
    if (!L.quiet) { this.hiss[0].set(HUSH); this.hiss[1].set(HUSH); this.patter.set(HUSH); }
    if (resumed) return;
    this.Q = {};                                          // (the cycle's blooms, worked out afresh for a new look)
    if (!L.quiet) { this.heard.clear(); noise(L.voice(), 0.05, { d: 1.6, vol: 0.012, lp: 700, hp: 90, attack: 0.5 }); }
  },
  back(L) { this.tb = L.t; },
  // (the noises are stopped outright: start() makes them again at the next look)
  end(L) { this.fmesh.visible = false; this.jgeo.setDrawRange(0, 0); this.wu.uFade.value = 0; this.hiss[0].stop(); this.hiss[1].stop(); this.patter.stop(); },
  reset(L) { this.end(L); },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, ret = ph === 'return', t = ret && this.tb != null ? this.tb : L.t, tj = ret && this.tb != null ? this.tb + (L.r || 0) : L.t;
    this.calm = L.calm;
    const cam = L.k.G.camera.position, lc = this.lc, ex = cam.x - L.cx, ez = cam.z - L.cz;
    lc.u = ex * L.tx + ez * L.tz; lc.out = ex * L.nx + ez * L.nz;
    this.fmesh.visible = true;
    // ---- the wash: out from the wall; drawn back on the return
    const back = ret ? ease.inOut(ramp(L.ret, 0.42, 1)) : 0;
    this.wu.uSpread.value = 2.15 * ease.out(ramp(t, 0.1, 1.5)) * (1 - back) - 0.2 * back;
    this.wu.uFade.value = 1;
    // ---- the men and their basins: they come whole out of the colour, rising a little from the wash, and go back
    // into it the same way, together, sinking no further than the knee; the basins before them and after them
    const F = this.wu.uFeet.value;
    const bk = ret ? 1 - ease.inOut(ramp(L.ret, 0.1, 0.36)) : ease.inOut(ramp(t, 0.4, 1.3));
    for (let m = 0; m < 2; m++) {
      const k = ret ? 1 - ramp(L.ret, 0.0, 0.3) : ramp(t, T.rise[m][0], T.rise[m][1]);
      this.placeMan(L, m, t, k, bk, lc, (1 - k) * 0.2, (1 - bk) * 0.06);
      const M = MEN[m]; F[m].set(M.u, M.out + 0.01, 0.1, 0.5 * k); F[2 + m].set(M.u + M.s * BOWL_X * SC, M.out + 0.04, 0.14, 0.45 * bk);
    }
    // (the marking copies follow the painted ones)
    const NV = this.NQ * 4; this.fpos.copyWithin(NV * 3, 0, NV * 3); this.ffade.copyWithin(NV, 0, NV);
    this.fgeo.attributes.position.needsUpdate = true; this.fgeo.attributes.aFade.needsUpdate = true;
    // ---- the jets
    this.jets(L, tj, ret, lc);
    // ---- the blooms
    this.blooms(ret ? tj : t, back);
    // ---- words, once in a game
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    // ---- sound
    if (!L.quiet && !ret) this.sounds(L, t, dt);
    if (ret) { this.hiss[0].set(0); this.hiss[1].set(0); }
    L.voice().place(L.cx, L.cz);
  },

  // One man (and his basin): every corner of his parts, in his sheet, turned to the eye when the eye is well to the side.
  placeMan(L, m, t, k, bk, lc, sink, bowlSink) {
    const M = MEN[m], P = poseOf(m, t, this.P[m]);
    // his sheet: square to the wall from in front; past 20 degrees round, it turns towards the eye (to 46 at most)
    const phi = Math.atan2(lc.u - M.u, Math.max(0.05, lc.out - M.out)), ex = Math.max(0, Math.abs(phi) - 0.35) * 0.8;
    const th = Math.sign(phi) * Math.min(0.8, ex);
    const base = L.floor(M.u, M.out, this.v3);
    // (what put() needs, for this man)
    this.mS = M.s; this.mru = Math.cos(th); this.mro = -Math.sin(th); this.mnu = Math.sin(th); this.mno = Math.cos(th);
    this.mbx = base.x; this.mbz = base.z; this.my = L.y + LIFT; this.msink = sink; this.mbsink = bowlSink; this.mL = L;
    const q0 = m * 10, L1 = 0.0016;
    // the torso about the waist, the head about the neck
    const lean = P.lean, cl = Math.cos(-lean), sl = Math.sin(-lean), S = this.S2, N = this.N2;
    S[0] = WAIST[0] + SH[0] * cl - SH[1] * sl; S[1] = WAIST[1] + SH[0] * sl + SH[1] * cl;
    N[0] = WAIST[0] + NECK[0] * cl - NECK[1] * sl; N[1] = WAIST[1] + NECK[0] * sl + NECK[1] * cl;
    const R = SHEET[m];
    this.quad(q0 + 2, R.up, WAIST[0], WAIST[1], -lean, 2 * L1, k);
    this.quad(q0 + 3, R.low, 0, 0, 0, 3 * L1, k);
    this.quad(q0 + 4, R.head, N[0], N[1], -lean + P.head, 4 * L1, k);
    // the syringe: its back end, its tip; the rod out of the back end by how far it is drawn
    const d0 = Math.cos(P.a), d1 = Math.sin(P.a), bx = P.hx - GRIP * d0, by = P.hy - GRIP * d1;
    this.quad(q0 + 5, P_BARREL, bx, by, P.a, 5 * L1, k);
    const ro0 = ROD0 + ROD * P.p, kx = bx - ro0 * d0, ky = by - ro0 * d1;
    this.quad(q0 + 6, P_ROD, kx, ky, P.a, 4.6 * L1, k);
    // the arms: two bones each, from the shoulder to the hand (the far one on the barrel, the near one on the rod's knob)
    this.arm(q0 + 0, q0 + 1, R.arm1F, R.arm2F, S[0] - 0.006, S[1] - 0.002, P.hx, P.hy, 0.4 * L1, k);
    this.arm(q0 + 7, q0 + 8, R.arm1N, R.arm2N, S[0], S[1], kx, ky, 6 * L1, k);
    // his basin, a little nearer to the eye than he is (the syringe's tip goes in behind its rim)
    this.quad(q0 + 9, P_BOWL[m], BOWL_X, 0, 0, 0.04, bk);
  },
  // (a point of the figure, x along his facing, y up, at a layer towards the eye)
  put(vi, fx, fy, layer) {
    const L = this.mL, du = this.mS * fx * SC * this.mru + layer * this.mnu, dout = this.mS * fx * SC * this.mro + layer * this.mno, p = this.fpos;
    p[vi * 3] = this.mbx + L.tx * du + L.nx * dout; p[vi * 3 + 1] = this.my + fy * SC - (layer > 0.02 ? this.mbsink : this.msink); p[vi * 3 + 2] = this.mbz + L.tz * du + L.nz * dout;
  },
  quad(qi, R, ox, oy, ang, layer, k) {
    const c = Math.cos(ang), sn = Math.sin(ang), f = this.ffade;
    this.put(qi * 4, ox + R.x0 * c - R.y0 * sn, oy + R.x0 * sn + R.y0 * c, layer);
    this.put(qi * 4 + 1, ox + R.x1 * c - R.y0 * sn, oy + R.x1 * sn + R.y0 * c, layer);
    this.put(qi * 4 + 2, ox + R.x1 * c - R.y1 * sn, oy + R.x1 * sn + R.y1 * c, layer);
    this.put(qi * 4 + 3, ox + R.x0 * c - R.y1 * sn, oy + R.x0 * sn + R.y1 * c, layer);
    f[qi * 4] = f[qi * 4 + 1] = f[qi * 4 + 2] = f[qi * 4 + 3] = k;
  },
  arm(qa, qb, R1, R2, sx, sy, hx, hy, layer, k) {
    let dx = hx - sx, dy = hy - sy, D = Math.hypot(dx, dy);
    const maxD = ARM1 + ARM2 - 0.002; if (D > maxD) { hx = sx + dx / D * maxD; hy = sy + dy / D * maxD; dx = hx - sx; dy = hy - sy; D = maxD; }
    D = Math.max(D, Math.abs(ARM1 - ARM2) + 0.004);
    const base = Math.atan2(dy, dx), c = clamp01((ARM1 * ARM1 + D * D - ARM2 * ARM2) / (2 * ARM1 * D) * 0.5 + 0.5) * 2 - 1, off = Math.acos(Math.max(-1, Math.min(1, c)));
    // (the elbow down and back: of the two ways it can go, the lower)
    const y1 = sy + ARM1 * Math.sin(base + off), y2 = sy + ARM1 * Math.sin(base - off), a = y1 < y2 ? base + off : base - off;
    const ex = sx + ARM1 * Math.cos(a), ey = sy + ARM1 * Math.sin(a);
    this.quad(qa, R1, sx, sy, a, layer, k);
    this.quad(qb, R2, ex, ey, Math.atan2(hy - ey, hx - ex), layer + 0.0004, k);
  },

  // ---------------------------------------------------------------- the jets
  // (the mesh's writer: a corner; a band through points facing the eye, its edges at edge times its middle's alpha, so
  // a soft edge is a band whose edges are clear; a soft round of mist; a drop)
  // (a corner from a slot of a small array of points, its alpha from another: only arrays and whole numbers are handed
  // over, so nothing is boxed on the way)
  pt(A, o, B, ao, c) { const nv = this.nv, p = this.jpos, q = this.jcol; p[nv * 3] = A[o]; p[nv * 3 + 1] = A[o + 1]; p[nv * 3 + 2] = A[o + 2]; q[nv * 4] = c.r; q[nv * 4 + 1] = c.g; q[nv * 4 + 2] = c.b; q[nv * 4 + 3] = B[ao]; this.nv = nv + 1; },
  ribbon(pts, w0, w1, c, mode, edge) {
    const n1 = pts.length - 1; if (n1 < 1 || this.nv + n1 * 12 > this.MAXV) return;
    // (pv the last point's left, right and middle and its alphas (middle, edge); cv this one's, laid out the same)
    const cam = this.cp, tan = this.tv, view = this.wv, side = this.sv, pv = this.pv, cv = this.cv, hard = edge >= 1;
    for (let i = 0; i <= n1; i++) {
      const p = pts[i], q = pts[i < n1 ? i + 1 : n1], o = pts[i > 0 ? i - 1 : 0], s = i / n1;
      tan.set(q.x - o.x, q.y - o.y, q.z - o.z).normalize(); view.set(cam.x - p.x, cam.y - p.y, cam.z - p.z).normalize();
      side.crossVectors(tan, view).normalize().multiplyScalar((w0 + (w1 - w0) * s) * 0.5);
      cv[0] = p.x + side.x; cv[1] = p.y + side.y; cv[2] = p.z + side.z; cv[3] = p.x - side.x; cv[4] = p.y - side.y; cv[5] = p.z - side.z;
      cv[6] = p.x; cv[7] = p.y; cv[8] = p.z; cv[9] = bandAlpha(mode, s); cv[10] = cv[9] * edge;
      if (i && hard) {
        this.pt(pv, 0, pv, 9, c); this.pt(pv, 3, pv, 9, c); this.pt(cv, 3, cv, 9, c);
        this.pt(pv, 0, pv, 9, c); this.pt(cv, 3, cv, 9, c); this.pt(cv, 0, cv, 9, c);
      } else if (i) {
        this.pt(pv, 0, pv, 10, c); this.pt(cv, 0, cv, 10, c); this.pt(cv, 6, cv, 9, c);
        this.pt(pv, 0, pv, 10, c); this.pt(cv, 6, cv, 9, c); this.pt(pv, 6, pv, 9, c);
        this.pt(pv, 6, pv, 9, c); this.pt(cv, 6, cv, 9, c); this.pt(cv, 3, cv, 10, c);
        this.pt(pv, 6, pv, 9, c); this.pt(cv, 3, cv, 10, c); this.pt(pv, 3, pv, 10, c);
      }
      pv.set(cv);
    }
  },
  round(x, y, z, r, c, a, rim) {
    if (rim > 0) { this.drop(x, y, z, r, c, a, rim); return; }
    if (this.nv + 18 > this.MAXV) return;
    const cam = this.cp, view = this.wv, side = this.sv, tan = this.tv;
    view.set(cam.x - x, cam.y - y, cam.z - z).normalize(); side.set(0, 1, 0).cross(view).normalize(); tan.crossVectors(view, side).normalize();
    const P = this.jpos, Q = this.jcol, ar = a * rim;
    for (let k = 0, v = this.nv; k < 6; k++, v += 3) {
      const c0 = PUFF[k * 2], s0 = PUFF[k * 2 + 1], c1 = PUFF[(k * 2 + 2) % 12], s1 = PUFF[(k * 2 + 3) % 12], j = v * 3, n = v * 4;
      P[j] = x; P[j + 1] = y; P[j + 2] = z;
      P[j + 3] = x + (side.x * c0 + tan.x * s0) * r; P[j + 4] = y + (side.y * c0 + tan.y * s0) * r; P[j + 5] = z + (side.z * c0 + tan.z * s0) * r;
      P[j + 6] = x + (side.x * c1 + tan.x * s1) * r; P[j + 7] = y + (side.y * c1 + tan.y * s1) * r; P[j + 8] = z + (side.z * c1 + tan.z * s1) * r;
      for (let e = 0; e < 3; e++) { Q[n + e * 4] = c.r; Q[n + e * 4 + 1] = c.g; Q[n + e * 4 + 2] = c.b; Q[n + e * 4 + 3] = e ? ar : a; }
    }
    this.nv += 18;
  },
  // (a drop: so small that four corners round it are enough)
  drop(x, y, z, r, c, a, rim) {
    if (this.nv + 12 > this.MAXV) return;
    const cam = this.cp, view = this.wv, side = this.sv, tan = this.tv;
    view.set(cam.x - x, cam.y - y, cam.z - z).normalize(); side.set(0, 1, 0).cross(view).normalize(); tan.crossVectors(view, side).normalize();
    const P = this.jpos, Q = this.jcol, ar = a * rim;
    for (let k = 0, v = this.nv; k < 4; k++, v += 3) {
      const c0 = DIAM[k * 2], s0 = DIAM[k * 2 + 1], c1 = DIAM[(k * 2 + 2) % 8], s1 = DIAM[(k * 2 + 3) % 8], j = v * 3, n = v * 4;
      P[j] = x; P[j + 1] = y; P[j + 2] = z;
      P[j + 3] = x + (side.x * c0 + tan.x * s0) * r; P[j + 4] = y + (side.y * c0 + tan.y * s0) * r; P[j + 5] = z + (side.z * c0 + tan.z * s0) * r;
      P[j + 6] = x + (side.x * c1 + tan.x * s1) * r; P[j + 7] = y + (side.y * c1 + tan.y * s1) * r; P[j + 8] = z + (side.z * c1 + tan.z * s1) * r;
      for (let e = 0; e < 3; e++) { Q[n + e * 4] = c.r; Q[n + e * 4 + 1] = c.g; Q[n + e * 4 + 2] = c.b; Q[n + e * 4 + 3] = e ? ar : a; }
    }
    this.nv += 12;
  },
  // (a point of the stream, or of one of its strands (f), for a drop at tau after it left; blend carries the first
  // few centimetres from the drawn tip to the true one)
  at(Dd, tau, blend, f) {
    let u = Dd.x + Dd.vx * tau + this.offU * blend, y = Dd.y + Dd.vy * tau - 0.5 * G_ACC * tau * tau, o = Dd.o + Dd.vo * tau + this.offO * blend;
    if (f >= 0) {
      const calm = this.calm, spread = Math.max(0, tau - 0.68 * Dd.land) * (calm ? 0.3 : 0.4), ang = f / NS * TAU + 0.7 + (calm ? 0 : 0.3 * Math.sin(Dd.te * 9 + f * 2.1));
      const vyt = Dd.vy - G_ACC * tau, vl = Math.hypot(Dd.vx, vyt) || 1, a1 = Math.cos(ang) * spread, a2 = Math.sin(ang) * spread;
      u += -vyt / vl * a1; y += Dd.vx / vl * a1; o += a2;
    }
    const v = this.vp[this.np < this.vp.length - 1 ? this.np++ : this.np], L = this.mL;
    return v.set(L.cx + L.tx * u + L.nx * o, L.y + Math.max(0.013, y), L.cz + L.tz * u + L.nz * o);
  },
  // (the stream drawn a run at a time: where newer, slower drops are down already and older ones still in the air, it is two)
  flush(cols) {
    const core = this.core, strands = this.strands;
    if (core.length > 1) {
      this.ribbon(core, 0.03, 0.062, cols[2], 0, 0);
      this.ribbon(core, 0.014, 0.019, cols[0], 1, 0.45);
      this.ribbon(core, 0.0045, 0.006, cols[1], 2, 1);
    }
    for (let f = 0; f < NS; f++) if (strands[f].length > 1) this.ribbon(strands[f], 0.006, 0.008, cols[f % 2], 3, 1);
    core.length = 0; for (let f = 0; f < NS; f++) strands[f].length = 0;
  },
  // The jets in the air: for each drop that left the tip in the last two seconds, where it is now; a band through them
  // that faces the eye, thick at the tip and breaking into strands; drops that spring from where they land; the cloud.
  jets(L, t, ret, lc) {
    const list = this.list; list.length = 0;
    for (let i = 0; i < 2; i++) { const J = MAIN_JETS[i]; if (t > J.t0 && t < J.t1 + 1.0 + MIST) list.push(J); }
    if (t > T_CYC) { const k = Math.floor((t - T_CYC) / CYC); for (let kk = k - 1; kk <= k; kk++) if (kk >= 0) { const J = cycJet(kk); if (t > J.t0 && t < J.t1 + 1.0 + MIST) list.push(J); } }
    this.nv = 0; this.np = 0; this.mL = L; this.cp.copy(L.k.G.camera.position);
    const A = this.v3, D = this.Dd, calm = this.calm, core = this.core, strands = this.strands;
    const tEnd = ret && this.tb != null ? this.tb : 1e9;           // (when the look ends, the syringes stop; what is in the air falls)
    const hissing = this.hissK; hissing[0] = hissing[1] = 0; let landing = 0;
    // (while two streams are in the air, each is drawn through every third drop instead of every other, and its cloud is
    // fewer, larger rounds: the same arcs, for less)
    const two = list.length > 1, mistK = two ? 12 : 4, mistA = two ? 1.5 : 1, mistR = two ? 1.25 : 1.1;
    for (let li = 0; li < list.length; li++) {
      const J = list[li], cols = this.jetCol[J.m], M = MEN[J.m];
      // the drawn tip (in his turned sheet) and the true one: the first few centimetres of the jet go from one to the other
      const P = poseOf(J.m, Math.min(t, tEnd), this.P[J.m]);
      const phi = Math.atan2(lc.u - M.u, Math.max(0.05, lc.out - M.out)), th = Math.sign(phi) * Math.min(0.8, Math.max(0, Math.abs(phi) - 0.35) * 0.8);
      const d0 = Math.cos(P.a), d1 = Math.sin(P.a), tx = (P.hx - GRIP * d0 + BARREL * d0) * SC;
      const tru = this.tipOf(J.m, Math.min(t, tEnd), this.tru);
      this.offU = M.u + M.s * tx * Math.cos(th) + 0.008 * Math.sin(th) - tru.x; this.offO = M.out - M.s * tx * Math.sin(th) + 0.008 * Math.cos(th) - tru.o;
      core.length = 0; for (let f = 0; f < NS; f++) strands[f].length = 0;
      const te1 = Math.min(t, J.t1, tEnd), k0 = Math.ceil((t - te1) / DT - 1e-6), k1 = Math.max(0, k0); let aired = false;
      for (let k = k1; k < 122; k++) {
        const te = t - k * DT; if (te < J.t0) break;
        if (k > k1 && (two ? k % 3 : k & 1)) continue;  // (every other drop is enough to draw the stream through)
        if (k > 57 && k % 4) continue;                  // (by now every drop is down: only the cloud's are wanted)
        const Dd = this.dropOf(J, te, D), tau = t - te; if (Dd.sp <= 0.02) continue;
        Dd.te = te;
        if (tau > Dd.land) {
          // (the stream reaches the floor: its strands end there)
          if (aired) { aired = false; for (let f = 0; f < NS; f++) if (strands[f].length) strands[f].push(this.at(Dd, Dd.land, 0, f)); this.flush(cols); }
          // (landed: the colour hangs over the place in a small cloud a moment, drifting, and settles on the wash)
          const age = tau - Dd.land, lu = Dd.x + Dd.vx * Dd.land, lo = Dd.o + Dd.vo * Dd.land;
          if (age < MIST && (k % mistK) === 0) {
            const h1 = hash(te * 53.1, 1), h2 = hash(te * 17.7, 2), h3 = hash(te * 71.3, 3), w = Math.min(1, Dd.sp / J.speed * 1.6);
            const up = (0.05 + 0.07 * h2) * (1 - Math.exp(-5 * age)) * (1 - sstep(age, 0.7, MIST)), rr = (0.03 + 0.05 * h3) * (0.5 + Math.sqrt(age / MIST));
            const al = (calm ? 0.2 : 0.26) * mistA * w * sstep(age, 0, 0.1) * (1 - sstep(age, 0.45, MIST));
            if (al > 0.004) { const wu = lu + (h1 - 0.5) * 0.12 * (0.4 + age), wo = lo + (h3 - 0.5) * 0.1 * (0.4 + age); A.set(L.cx + L.tx * wu + L.nx * wo, L.y + 0.02 + up + rr * 0.4, L.cz + L.tz * wu + L.nz * wo); this.round(A.x, A.y, A.z, rr * mistR, cols[(k / mistK) % 2 ? 2 : 1], al, 0); }
          }
          // (and a drop or two springs from the wash, for a moment)
          if (tau < Dd.land + 0.16) {
            landing++;
            if (!calm) {
              const lt = tau - Dd.land;
              for (let s = 0; s < 2; s++) {
                const h1 = hash(te * 91.7, s), h2 = hash(te * 37.3, s + 4), vy = 0.3 + 0.35 * h2, y = vy * lt - 0.5 * G_ACC * lt * lt;
                if (y > 0) { const wu = lu + (h1 - 0.5) * 0.5 * lt, wo = lo + (hash(te * 13.1, s + 9) - 0.5) * 0.4 * lt; A.set(L.cx + L.tx * wu + L.nx * wo, L.y + 0.013 + y, L.cz + L.tz * wu + L.nz * wo); this.round(A.x, A.y, A.z, 0.005 + 0.003 * h2, cols[1], 0.9, 0.55); }
              }
            }
          }
          continue;
        }
        aired = true;
        const blend = 1 - sstep(tau, 0, 0.1);
        if (tau < 0.86 * Dd.land) core.push(this.at(Dd, tau, blend, -1));
        // (the broom: strands part from the stream as it comes down, wider the longer they have flown, and break into drops)
        if (tau > 0.68 * Dd.land) for (let f = 0; f < NS; f++) { const q = this.at(Dd, tau, blend, f); strands[f].push(q); if (tau > 0.86 * Dd.land && (k + f * 2) % 3 === 0) this.round(q.x, q.y, q.z, 0.0055, cols[f % 2], 0.95, 0.55); }
        if (k === k1) hissing[J.m] = Math.max(hissing[J.m], Dd.sp / J.speed);
      }
      this.flush(cols);
    }
    const nv = this.nv, jp = this.jgeo.attributes.position, jc = this.jgeo.attributes.color;
    this.jgeo.setDrawRange(0, nv); jp.clearUpdateRanges(); jc.clearUpdateRanges();
    if (nv) { jp.addUpdateRange(0, nv * 3); jc.addUpdateRange(0, nv * 4); jp.needsUpdate = true; jc.needsUpdate = true; }
    this.landK = landing;
  },

  // The blooms on the wash: the act's six, then two for each arc after it; old ones dry paler.
  blooms(t, back) {
    const B = this.wu.uB.value;
    this.bt = t; this.bback = back;
    for (let i = 0; i < 6; i++) this.showBloom(i, this.mainBlooms[i]);
    for (let s = 6; s < 12; s++) B[s].w = 0;
    if (t > T_CYC) {
      const k = Math.floor((t - T_CYC) / CYC);
      for (let kk = Math.max(0, k - 2); kk <= k; kk++) {
        const J = cycJet(kk);
        for (let j = 0; j < 2; j++) { const b = this.cycB(J, kk, j), slot = 6 + ((kk * 2 + j) % 6); if (t > b.t - 0.05) this.showBloom(slot, b); }
      }
    }
  },
  showBloom(i, b) {
    const t = this.bt, back = this.bback, c = this.jetFloor[b.m], age = t - b.t, grow = ease.out(clamp01(age / (0.55 + b.r * 2))), dry = 1 - 0.35 * sstep(age, 2, 9);
    this.wu.uB.value[i].set(b.u, b.o, b.r * grow * (1 - 0.6 * back), age > 0 ? 0.9 * dry * (1 - back) : 0); this.wu.uBC.value[i].set(c.r, c.g, c.b);
  },
  cycB(J, k, j) {
    const key = k * 2 + j; let b = this.Q[key];
    if (!b) {
      // (only the last few arcs' blooms are kept: the older are let go as each new one is worked out)
      for (const old in this.Q) if (+old < key - 8) delete this.Q[old];
      const x = CYC_BLOOMS[j]; b = this.Q[key] = this.bloomOf(J, x[0], x[1] * (J.m ? 1 : SAFFRON_BIG));
    }
    return b;
  },

  sounds(L, t, dt) {
    const v = L.voice(), H = this.heard, calm = this.calm, k = calm ? 0.6 : 1;
    for (let m = 0; m < 2; m++) {
      const o = m * 0.3;
      if (!H.has(1 + m) && t >= 2.8 + o) { H.add(1 + m); if (dt > 0 && t - 2.8 - o < 0.25) v.note(m ? 2350 : 2620, 0.5, { vol: 0.006 * k, type: 'sine', attack: 0.004 }); }
      if (!H.has(3 + m) && t >= 2.9 + o) { H.add(3 + m); if (dt > 0 && t - 2.9 - o < 0.25) { noise(v, 0, { d: 0.45, vol: 0.012 * k, lp: 520, hp: 110, attack: 0.08 }); v.note(260, 0.4, { vol: 0.004 * k, to: 170, attack: 0.05 }); } }
    }
    if (t > T_CYC) {
      const kk = Math.floor((t - T_CYC) / CYC), lt = t - T_CYC - kk * CYC;
      if (kk > 0) { H.delete(98 + kk * 2); H.delete(99 + kk * 2); }        // (the arc before's, no longer wanted)
      if (lt > 1.1 && !H.has(100 + kk * 2)) { H.add(100 + kk * 2); if (dt > 0 && lt < 1.35) v.note(cycShooter(kk) ? 2350 : 2620, 0.5, { vol: 0.005 * k, attack: 0.004 }); }
      if (lt > 1.2 && !H.has(101 + kk * 2)) { H.add(101 + kk * 2); if (dt > 0 && lt < 1.45) noise(v, 0, { d: 0.4, vol: 0.01 * k, lp: 520, hp: 110, attack: 0.08 }); }
    }
    const cam = L.k.G.camera.position, near = Math.max(0, 1 - Math.hypot(cam.x - L.cx, cam.z - L.cz) / 10);
    this.hiss[0].set(Math.max(HUSH, this.hissK[0] * 0.022 * k * near), 0.06); this.hiss[1].set(Math.max(HUSH, this.hissK[1] * 0.022 * k * near), 0.06);
    this.patter.set(Math.max(HUSH, Math.min(1, (this.landK || 0) / 20) * 0.02 * k * near), 0.12);
  },
});
