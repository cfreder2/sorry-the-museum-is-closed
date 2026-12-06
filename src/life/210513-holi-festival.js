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
// of rose and saffron laid along the wall as he lays them, a few drops of yellow in it; two dark basins of colour come up
// out of it, and the two men rise out of the wash after them, the colour climbing each of them from his slippers to his
// turban until he stands there, finished. They are flat, as he paints them: each a figure in profile on his own sheet of
// paint, turned a little to you from the side, cut from the same white muslin and fine brown line, a moustache and side
// whiskers, a pale rose turban and a saffron one, a sash with gold at its ends, their whites already stained with the
// day's colour. They face each other across the wash. Each bends to his basin and draws up his syringe (the tip of it
// goes in behind the rim; a small brass note; the gurgle as the rod comes back), straightens, and lifts it high, leaning
// back a little for it. Then the left one pushes, and a jet of saffron rises in a long arc and breaks into a broom of
// fine strands, as in the picture; a breath after, the right one's rose arc crosses it. Where they come down the floor
// blooms, saffron and rose, with the dark rim and the cauliflower edge of wet colour, and drops spring from it. As each
// plunger reaches its end the arc falls short and dribbles out. They lower their syringes, and both lift their heads to
// the picture, to the party they came from, and stand so. If you keep looking, every seven seconds one of them fills
// again and sends a lower arc to a new place on the wash, and the old stains dry paler. When you stop looking the
// colour runs back down out of them, the basins sink, and the wash draws back under the frame.
//
// How it is made: three draw calls. The figures and the basins are one mesh of flat painted parts on one sheet (a
// skirt, a torso that bends at the waist, a head that nods on the neck, two arms of two bones each that reach for the
// syringe, the syringe and its rod), every corner placed each frame; the painting of them is done once on a canvas, in
// his manner: flat opaque colour, a fine brown line, muslin with grey and rose fold lines, a face in profile with a
// single long eye. Each figure's sheet stands square to the wall while you look from in front, and turns towards the eye
// only when you go well round to the side (never more than 46 degrees), so he is never edge-on. The jets and their drops
// are the second mesh: ribbons that face the eye, worked out from where the syringe's tip was and how fast its rod was
// moving when each drop left it, so the arc bends as the syringe lifts, and they fall as water falls. The wash is the
// third, painted in its shader: his horizontal streaks (a texture painted once), the edge it spreads with, the blooms,
// and a little shade at the men's feet. None of it is solid. The men are 0.56 m tall, eye to eye with the toy; the
// highest any arc goes is about 0.75 m from the floor, 1 m out, far under the frame (its canvas begins at 1.39 m; only
// from the checks' lowest camera, on the floor, does the top of an arc pass in front of the canvas, and the guard fades
// that), and nothing hangs within ten metres along this wall; the room's gods stand in their cases more than three
// metres away, and no colour goes near them. With "Reduce motion and flashing" on (read as it runs), no drop springs
// from the floor, the broom opens less and its strands do not shiver, and the sounds are softer; the arcs themselves
// are the same, because the blooms are where they land. Nothing flashes at any setting.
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
const hash = (a, b = 0) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };

// ------------------------------------------------------------------ where things stand (stage metres: u along the
// wall from the canvas centre, to the right; out from the canvas plane; y up from the floor)
const MEN = [
  { u: -0.62, out: 1.0, s: 1, wet: '#e2a83a' },       // the left one: saffron turban, rose sash; his jet is saffron
  { u: 0.62, out: 1.13, s: -1, wet: '#d9849c' },       // the right one: pale rose turban, saffron sash; his jet is rose
];
const LIFT = 0.014;                                     // their slippers, a little over the wash
const BOWL_X = 0.235;                                   // each basin, in front of its man (figure metres, towards the other)
const G_ACC = 7.0;                                      // the fall of water, m/s/s (a little under the world's: they are 0.56 m tall)

// ------------------------------------------------------------------ the figure (figure metres: x the way he faces,
// y up from his soles; the waist is the hinge of the torso, the neck the hinge of the head)
const WAIST = [0, 0.29], SH = [0.005, 0.135], NECK = [0.011, 0.151];
const ARM1 = 0.115, ARM2 = 0.125;                       // upper arm; forearm to the middle of the fist
const GRIP = 0.15, BARREL = 0.30;                       // where the far hand holds the barrel (from its back end); its length
const ROD0 = 0.02, ROD = 0.12;                          // the rod out of the barrel's end when pushed home, and its travel

// ------------------------------------------------------------------ the sheet: every part painted once, at 1000 px to the metre
const AW = 1024, PXM = 1000;
const part = (px, py, x0, x1, y0, y1) => ({ px, py, x0, x1, y0, y1, pw: Math.round((x1 - x0) * PXM), ph: Math.round((y1 - y0) * PXM) });
const SHEET = [0, 350].map(oy => ({
  low: part(0, oy, -0.15, 0.15, -0.006, 0.335),
  up: part(300, oy, -0.10, 0.12, -0.05, 0.20),
  head: part(522, oy, -0.075, 0.085, -0.02, 0.152),
  arm1N: part(690, oy, -0.024, 0.142, -0.022, 0.022),
  arm2N: part(690, oy + 48, -0.02, 0.17, -0.024, 0.024),
  arm1F: part(690, oy + 100, -0.024, 0.142, -0.022, 0.022),
  arm2F: part(690, oy + 148, -0.02, 0.17, -0.024, 0.024),
}));
const P_BARREL = part(0, 700, -0.016, 0.326, -0.02, 0.02);
const P_ROD = part(350, 700, -0.015, 0.185, -0.016, 0.016);       // (its knob at 0, the rod forward from it)
const P_BOWL = [part(0, 760, -0.135, 0.135, -0.008, 0.155), part(280, 760, -0.135, 0.135, -0.008, 0.155)];

// the poses: [lean (forward +), head (up +), syringe angle, far hand x, far hand y, rod drawn (0..1)]
function shoulderAt(lean, o = [0, 0]) { const c = Math.cos(lean), s = Math.sin(lean); o[0] = WAIST[0] + SH[0] * c + SH[1] * s; o[1] = WAIST[1] - SH[0] * s + SH[1] * c; return o; }
function handFor(lean, reach, ang) { const S = shoulderAt(lean); return [S[0] + reach * Math.cos(ang), S[1] + reach * Math.sin(ang)]; }
function dipPose(p) {
  const lean = 0.36, a = -1.0, d = [Math.cos(a), Math.sin(a)], tip = [BOWL_X - 0.01, 0.083];
  return [lean, -0.22, a, tip[0] - (BARREL - GRIP) * d[0], tip[1] - (BARREL - GRIP) * d[1], p];
}
const CARRY = (() => { const h = handFor(0, 0.2, -1.0); return [0, 0, -0.55, h[0], h[1], 0]; })();
const LOOKUP = (() => { const h = handFor(-0.08, 0.2, -1.05); return [-0.08, 0.36, -0.6, h[0], h[1], 0]; })();
const aimPose = (a, lean = -0.06, head = 0.16, p = 1) => { const h = handFor(lean, 0.205, a - 0.55); return [lean, head, a, h[0], h[1], p]; };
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
    [3.9 + o, aimPose(a0, -0.11, 0.2)], [P0, aimPose(a0)], [P1, aimPose(a1, 0.03, 0.2, 0), 'push'], [P1 + 0.1, aimPose(a1, 0.02, 0.2, 0)],
    [P1 + 0.75, CARRY], [6.4 + o, CARRY], [7.1 + o, LOOKUP]];
});
// After the act, while you keep looking: every CYC seconds one of them (the right one first) fills and sends a lower arc.
const T_CYC = 9.2, CYC = 7.0;
const cycAim = k => 0.74 + 0.14 * hash(k, 3), cycSpeed = k => 1.22 + 0.2 * hash(k, 7);
const CYC_KEYS = (k, shooter) => {
  const a = cycAim(k);
  return shooter ? [[0, LOOKUP], [0.6, CARRY], [1.1, DIP0], [1.15, DIP0], [1.6, DIP1], [2.2, aimPose(a, -0.1, 0.18)], [2.35, aimPose(a)], [3.25, aimPose(a + 0.06, 0.03, 0.18, 0), 'push'], [3.9, CARRY], [4.6, LOOKUP], [CYC, LOOKUP]]
    : [[0, LOOKUP], [2.1, LOOKUP], [2.6, [-0.04, 0.12, -0.6, LOOKUP[3], LOOKUP[4], 0]], [3.9, [-0.04, 0.12, -0.6, LOOKUP[3], LOOKUP[4], 0]], [4.6, LOOKUP], [CYC, LOOKUP]];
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
// A stain of wet colour on cloth: soft overlapping blots, darker at the rim where the water dried.
function stain(g, r, x, y, s, col, a) {
  g.save();
  for (let i = 0; i < 4; i++) {
    const cx = x + (r() - 0.5) * s * 0.9, cy = y + (r() - 0.5) * s * 0.7, rx = s * (0.35 + 0.4 * r()), ry = rx * (0.55 + 0.5 * r());
    g.globalAlpha = a * (0.55 + 0.3 * r()); g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, r() * 3, 0, TAU); g.fill();
    g.globalAlpha = a * 0.5; g.strokeStyle = col; g.lineWidth = 0.0007; g.stroke();
  }
  // (and a run or two, down the cloth)
  if (r() < 0.6) { g.globalAlpha = a * 0.7; g.strokeStyle = col; g.lineWidth = 0.0012; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 0.004, y - s * 0.8, x + (r() - 0.5) * 0.006, y - s * (1.1 + r())); g.stroke(); }
  g.restore();
}
function folds(g, r, n, top, bot, col, a, lw = 0.0008) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5 + (r() - 0.5) * 0.6) / n, x0 = lerp(top[0], top[1], f), x1 = lerp(bot[0], bot[1], f), y0 = top[2] - r() * 0.02, y1 = bot[2] + r() * 0.012;
    g.globalAlpha = a * (0.6 + 0.4 * r()); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(lerp(x0, x1, 0.5) + (r() - 0.5) * 0.008, lerp(y0, y1, 0.5), x1, y1); g.stroke();
  }
  g.restore();
}

function paintMan(g, R, C, v) {
  const r = rng(210513 + v * 77), c = v ? C.B : C.A;
  // (a wash of colour soaked into muslin: broad and faint, its edge a little darker, as dye dries)
  const soak = (x, y, rx, ry, col, a) => { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, (r() - 0.5) * 0.8, 0, TAU); g.fill(); g.globalAlpha = a * 0.6; g.strokeStyle = col; g.lineWidth = 0.0008; g.stroke(); g.restore(); };
  // ---------------- the skirt of the jama, the legs through it, the slippers, the sash
  inRegion(g, R.low, g => {
    const leg = (x0, x1, dark) => {
      const pts = [[x0 - 0.0115, 0.215], [x0 + 0.0115, 0.215], [x1 + 0.0095, 0.03], [x1 + 0.0085, 0.014], [x1 - 0.0095, 0.014], [x1 - 0.0105, 0.03]];
      fillLine(g, pts, dark ? C.muslinLo : C.muslin, C.ink, 0.0009);
      g.save(); shapeOf(g, pts); g.clip(); g.strokeStyle = C.fold; g.lineWidth = 0.0007;
      // (the churidar's rucks, close at the ankle)
      for (let i = 0; i < 9; i++) { const y = 0.02 + i * 0.0068, x = lerp(x1, x0, (y - 0.014) / 0.2); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x - 0.011, y + 0.001); g.quadraticCurveTo(x - 0.001, y - 0.0035, x + 0.011, y + 0.0015); g.stroke(); }
      g.restore();
    };
    const slipper = (x, dark) => {
      const pts = [[x - 0.03, 0.002], [x - 0.031, 0.011], [x - 0.016, 0.0165], [x + 0.006, 0.0145], [x + 0.03, 0.007], [x + 0.044, 0.0095], [x + 0.047, 0.014], [x + 0.042, 0.002]];
      fillLine(g, pts, dark ? C.slipperLo : C.slipper, C.ink, 0.0009);
      g.save(); g.strokeStyle = C.goldHi; g.lineWidth = 0.0009; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x - 0.024, 0.009); g.quadraticCurveTo(x + 0.006, 0.012, x + 0.03, 0.0065); g.stroke(); g.restore();
    };
    leg(-0.02, -0.026, true); slipper(-0.03, true);
    leg(0.008, 0.012, false); slipper(0.006, false);
    // the skirt: fine muslin, full, long; the legs show through it
    const sk = [[-0.043, 0.305], [-0.05, 0.27], [-0.063, 0.21], [-0.082, 0.14], [-0.104, 0.062], [-0.094, 0.052], [-0.076, 0.058], [-0.058, 0.05], [-0.038, 0.056], [-0.018, 0.049], [0.004, 0.055], [0.024, 0.05], [0.044, 0.056], [0.062, 0.051], [0.08, 0.06], [0.074, 0.12], [0.062, 0.2], [0.052, 0.265], [0.048, 0.305]];
    g.save(); shapeOf(g, sk); g.fillStyle = C.muslin; g.globalAlpha = 0.8; g.fill(); g.restore();
    g.save(); shapeOf(g, sk); g.clip();
    // (the dye of the day, soaked in; then the shade toward the back)
    soak(0.025, 0.2, 0.045, 0.06, v ? C.saffronPale : C.rosePale, 0.3); soak(-0.06, 0.1, 0.035, 0.04, v ? C.rosePale : C.saffronPale, 0.26); soak(0.055, 0.085, 0.022, 0.02, C.saffronPale, 0.26);
    const gr = g.createLinearGradient(-0.125, 0, 0.11, 0); gr.addColorStop(0, C.shade); gr.addColorStop(0.42, 'rgba(255,255,255,0)'); gr.addColorStop(0.9, 'rgba(255,255,255,0)'); gr.addColorStop(1, C.shade);
    g.fillStyle = gr; g.globalAlpha = 0.55; g.fillRect(-0.15, 0, 0.3, 0.33); g.globalAlpha = 1;
    folds(g, r, 19, [-0.04, 0.045, 0.3], [-0.1, 0.078, 0.055], C.fold, 0.9, 0.0007);
    folds(g, r, 8, [-0.03, 0.035, 0.28], [-0.085, 0.07, 0.07], C.foldRose, 0.6, 0.0006);
    for (let i = 0; i < 5; i++) stain(g, r, lerp(-0.08, 0.08, r()), lerp(0.1, 0.27, r()), 0.006 + 0.009 * r(), i % 2 ? C.saffron : C.roseWet, 0.38);
    g.restore();
    // the hem's gold edge, and the skirt's line
    g.save(); g.strokeStyle = C.gold; g.lineWidth = 0.0016; g.beginPath(); spline(g, sk.slice(4, 15), false); g.stroke(); g.strokeStyle = C.goldLo; g.lineWidth = 0.0005; g.globalAlpha = 0.7; g.beginPath(); spline(g, sk.slice(4, 15).map(p => [p[0], p[1] + 0.003]), false); g.stroke(); g.restore();
    fillLine(g, sk, null, C.ink, 0.001);
    // the jama's side opening, falling from under the arm, and its edge
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 0.0007; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(-0.028, 0.3); g.bezierCurveTo(-0.045, 0.22, -0.065, 0.14, -0.082, 0.058); g.stroke(); g.restore();
    // the sash: wound at the waist, its end hanging in front, gold-brocaded at the end, fringed
    fillLine(g, [[-0.046, 0.31], [-0.047, 0.296], [0.0, 0.293], [0.049, 0.296], [0.05, 0.311], [0.0, 0.314]], c.sash, C.ink, 0.0008);
    g.save(); g.strokeStyle = C.goldHi; g.lineWidth = 0.0007; g.globalAlpha = 0.75; for (const y of [0.3, 0.306]) { g.beginPath(); g.moveTo(-0.045, y); g.quadraticCurveTo(0, y - 0.003, 0.048, y + 0.001); g.stroke(); } g.restore();
    const end = [[0.026, 0.298], [0.038, 0.299], [0.043, 0.24], [0.048, 0.186], [0.027, 0.184], [0.028, 0.24]];
    fillLine(g, end, c.sash, C.ink, 0.0009);
    g.save(); shapeOf(g, end); g.clip(); g.strokeStyle = c.sashLo; g.lineWidth = 0.0007; g.globalAlpha = 0.7; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(0.031 + i * 0.006, 0.295); g.lineTo(0.033 + i * 0.007, 0.19); g.stroke(); } g.restore();
    fillLine(g, [[0.0272, 0.2], [0.0465, 0.202], [0.048, 0.186], [0.027, 0.184]], C.gold, C.ink, 0.0007);
    g.save(); g.fillStyle = c.sash; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0.0305 + i * 0.0048, 0.193, 0.0014, 0.003, 0, 0, TAU); g.fill(); } g.restore();
    g.save(); g.strokeStyle = C.goldLo; g.lineWidth = 0.0005; for (let i = 0; i < 9; i++) { const x = lerp(0.028, 0.047, i / 8); g.beginPath(); g.moveTo(x, 0.185); g.lineTo(x + 0.0008, 0.174 + 0.004 * r()); g.stroke(); } g.restore();
  });
  // ---------------- the torso (from the waist up; the sash covers the join)
  inRegion(g, R.up, g => {
    const tor = [[-0.045, -0.045], [-0.045, 0.03], [-0.042, 0.09], [-0.035, 0.127], [-0.021, 0.145], [-0.004, 0.151], [0.015, 0.147], [0.031, 0.134], [0.044, 0.109], [0.049, 0.075], [0.048, 0.035], [0.049, -0.045]];
    fillLine(g, tor, C.muslin, null);
    g.save(); shapeOf(g, tor); g.clip();
    soak(0.02, 0.06, 0.035, 0.05, v ? C.saffronPale : C.rosePale, 0.3);
    const gr = g.createLinearGradient(-0.045, 0, 0.05, 0); gr.addColorStop(0, C.shade); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.globalAlpha = 0.5; g.fillRect(-0.1, -0.05, 0.22, 0.25); g.globalAlpha = 1;
    // (the bodice's fine pleats, gathered into the waist)
    folds(g, r, 9, [-0.03, 0.038, 0.12], [-0.04, 0.046, -0.04], C.fold, 0.6, 0.0006);
    for (let i = 0; i < 3; i++) stain(g, r, lerp(-0.02, 0.04, r()), lerp(0.0, 0.1, r()), 0.005 + 0.006 * r(), i % 2 ? C.saffron : C.roseWet, 0.35);
    g.restore();
    fillLine(g, tor, null, C.ink, 0.001);
    // the crossed front of the jama, tied under the arm
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(0.015, 0.147); g.bezierCurveTo(0.03, 0.11, 0.004, 0.08, -0.014, 0.068); g.stroke();
    g.strokeStyle = C.goldLo; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(-0.014, 0.07); g.quadraticCurveTo(-0.021, 0.052, -0.018, 0.04); g.moveTo(-0.012, 0.07); g.quadraticCurveTo(-0.01, 0.052, -0.005, 0.043); g.stroke(); g.restore();
    // a string of pearls on the chest
    g.save(); for (let i = 0; i <= 18; i++) { const q = i / 18, x = lerp(0.004, 0.04, q) - 0.01 * Math.sin(q * Math.PI), y = lerp(0.146, 0.12, q) - 0.028 * Math.sin(q * Math.PI); g.fillStyle = C.pearl; g.beginPath(); g.arc(x, y, 0.0015, 0, TAU); g.fill(); g.strokeStyle = C.fold; g.lineWidth = 0.0003; g.stroke(); } g.restore();
  });
  // ---------------- the head: a face in profile, pale, the moustache and side whiskers fine; the turban, low and wound
  inRegion(g, R.head, g => {
    fillLine(g, [[-0.01, -0.02], [0.013, -0.02], [0.016, 0.03], [-0.01, 0.042]], C.flesh, C.ink, 0.0009);
    g.save(); g.fillStyle = C.fleshLo; g.globalAlpha = 0.35; g.fillRect(-0.01, 0.0, 0.026, 0.03); g.restore();
    const face = [[-0.02, 0.05], [-0.004, 0.032], [0.012, 0.026], [0.024, 0.031], [0.0325, 0.0375], [0.0365, 0.044], [0.0355, 0.049], [0.0385, 0.0525], [0.0398, 0.0575], [0.0478, 0.0645], [0.0445, 0.0705], [0.041, 0.0785], [0.0418, 0.0855], [0.039, 0.096], [0.0, 0.1], [-0.03, 0.09]];
    fillLine(g, face, C.flesh, null);
    g.save(); shapeOf(g, face); g.clip();
    // (his modelling in fine stipple: the shade under the jaw, behind the cheek, under the brow)
    for (let i = 0; i < 260; i++) {
      const x = -0.02 + r() * 0.065, y = 0.026 + r() * 0.075, sh = Math.max(0, 1 - Math.hypot((x - 0.0) / 0.03, (y - 0.04) / 0.02)) + Math.max(0, 1 - Math.hypot((x - 0.008) / 0.012, (y - 0.07) / 0.03)) * 0.6 + Math.max(0, 1 - Math.hypot((x - 0.034) / 0.008, (y - 0.084) / 0.004)) * 0.7;
      if (r() < sh * 0.8) { g.globalAlpha = 0.28 + 0.25 * r(); g.fillStyle = C.fleshLo; g.beginPath(); g.arc(x, y, 0.0007 + 0.0006 * r(), 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1; g.restore();
    fillLine(g, face.slice(1, 14), null, C.ink, 0.0009, false);
    // the side whiskers, a fine band from before the ear down to the jaw; the moustache, thin, its end turned up
    fillLine(g, [[0.0042, 0.08], [0.0085, 0.0795], [0.0092, 0.07], [0.0078, 0.061], [0.0052, 0.058], [0.0044, 0.068]], C.hair, null);
    g.save(); g.fillStyle = C.hair; g.beginPath(); g.moveTo(0.0393, 0.0574); g.bezierCurveTo(0.0355, 0.0556, 0.0295, 0.0552, 0.0255, 0.0568); g.bezierCurveTo(0.0232, 0.0578, 0.0222, 0.0602, 0.0228, 0.0618); g.bezierCurveTo(0.0248, 0.0594, 0.0305, 0.0588, 0.0393, 0.0592); g.closePath(); g.fill(); g.restore();
    g.save(); g.strokeStyle = C.lip; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(0.0372, 0.0505); g.lineTo(0.034, 0.0502); g.stroke(); g.restore();
    // the ear and its pearl
    fillLine(g, [[0.002, 0.077], [-0.003, 0.0745], [-0.004, 0.067], [-0.0005, 0.0625], [0.0035, 0.067]], C.flesh, C.ink, 0.0007);
    g.save(); g.strokeStyle = C.fleshLo; g.lineWidth = 0.0006; g.beginPath(); g.arc(-0.0008, 0.069, 0.0022, -1.2, 1.6); g.stroke(); g.restore();
    g.fillStyle = C.pearl; g.beginPath(); g.arc(-0.0015, 0.0585, 0.0019, 0, TAU); g.fill(); g.strokeStyle = C.fold; g.lineWidth = 0.0004; g.stroke();
    // the eye: long, the iris at its front, the upper lid running back; the brow a fine arch
    fillLine(g, [[0.024, 0.0815], [0.0295, 0.0842], [0.0362, 0.0824], [0.0328, 0.0805], [0.0275, 0.0803]], C.eyeW, null);
    g.fillStyle = C.hair; g.beginPath(); g.ellipse(0.0326, 0.0817, 0.0017, 0.0019, 0, 0, TAU); g.fill();
    g.save(); g.strokeStyle = C.hair; g.lineWidth = 0.0008; g.beginPath(); g.moveTo(0.0205, 0.0812); g.bezierCurveTo(0.026, 0.0848, 0.032, 0.0848, 0.0365, 0.0826); g.stroke();
    g.lineWidth = 0.0005; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(0.025, 0.0803); g.quadraticCurveTo(0.031, 0.0797, 0.0355, 0.082); g.stroke();
    g.strokeStyle = C.hair; g.lineWidth = 0.001; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.0215, 0.0885); g.quadraticCurveTo(0.03, 0.0918, 0.0395, 0.0888); g.stroke(); g.restore();
    // a little hair at the nape, under the turban
    // the turban: low on the brow, flat on top, deeper at the back, wound across; its band, its jewel; a plume for one
    const tb = [[0.0405, 0.095], [0.0452, 0.104], [0.044, 0.116], [0.033, 0.124], [0.01, 0.128], [-0.014, 0.128], [-0.033, 0.122], [-0.043, 0.108], [-0.04, 0.092], [-0.03, 0.081], [-0.019, 0.078], [-0.01, 0.084], [0.002, 0.092], [0.02, 0.096]];
    fillLine(g, tb, c.turban, null);
    g.save(); shapeOf(g, tb); g.clip();
    g.strokeStyle = c.turbanLo; g.lineWidth = 0.0009; g.globalAlpha = 0.9;
    for (const y of [0.083, 0.09, 0.0985, 0.105, 0.1125, 0.1185, 0.124]) { g.globalAlpha = 0.55 + 0.35 * r(); g.lineWidth = 0.0006 + 0.0006 * r(); g.beginPath(); g.moveTo(-0.046, y - 0.009); g.bezierCurveTo(-0.018, y + 0.007 + 0.002 * r(), 0.012, y + 0.002, 0.048, y + 0.011); g.stroke(); }
    g.globalAlpha = 0.9;
    g.fillStyle = c.turbanLo; g.globalAlpha = 0.3; g.beginPath(); g.ellipse(-0.03, 0.102, 0.016, 0.026, 0.2, 0, TAU); g.fill(); g.globalAlpha = 1;
    soak(v ? -0.01 : 0.02, 0.118, 0.012, 0.008, v ? C.saffronPale : C.rosePale, 0.45);
    g.restore();
    g.save(); g.strokeStyle = C.gold; g.lineWidth = 0.0013; g.beginPath(); g.moveTo(0.0445, 0.101); g.bezierCurveTo(0.02, 0.097, -0.012, 0.094, -0.04, 0.097); g.stroke(); g.restore();
    fillLine(g, tb, null, C.ink, 0.0009);
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(0.0405, 0.112, 0.0028, 0.0036, 0, 0, TAU); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 0.0005; g.stroke();
    g.fillStyle = C.pearl; g.beginPath(); g.arc(0.0405, 0.1072, 0.0012, 0, TAU); g.fill();
    if (v === 0) { g.save(); g.strokeStyle = C.hair; g.lineWidth = 0.0013; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.039, 0.115); g.bezierCurveTo(0.037, 0.13, 0.03, 0.138, 0.017, 0.141); g.stroke(); g.lineWidth = 0.0005; for (let i = 1; i < 6; i++) { const q = i / 6, x = lerp(0.038, 0.019, q), y = lerp(0.12, 0.14, q); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.003, y + 0.0035); g.stroke(); } g.restore(); }
  });
  // ---------------- the arms: slender, in tight sleeves; a gold cuff; a small fist round the syringe or its rod
  const upper = (R, dark) => inRegion(g, R, g => {
    const pts = [[-0.016, 0.0], [-0.012, 0.0125], [0.03, 0.0125], [0.112, 0.0105], [0.126, 0.005], [0.127, -0.005], [0.112, -0.0105], [0.03, -0.012], [-0.012, -0.0125]];
    fillLine(g, pts, dark ? C.muslinLo : C.muslin, null);
    g.save(); shapeOf(g, pts); g.clip(); g.fillStyle = C.shade; g.globalAlpha = 0.4; g.fillRect(-0.02, -0.013, 0.16, 0.007); g.globalAlpha = 1;
    g.strokeStyle = C.fold; g.lineWidth = 0.0006; for (let i = 0; i < 7; i++) { const x = 0.008 + i * 0.016 + r() * 0.005; g.beginPath(); g.moveTo(x, 0.013); g.quadraticCurveTo(x + 0.005, 0, x + 0.002, -0.013); g.stroke(); }
    if (!dark) soak(0.06, 0.002, 0.02, 0.008, v ? C.saffronPale : C.rosePale, 0.35); g.restore();
    fillLine(g, pts, null, C.ink, 0.0009);
  });
  const fore = (R, dark) => inRegion(g, R, g => {
    const pts = [[-0.012, 0.0], [-0.009, 0.0105], [0.06, 0.0092], [0.104, 0.0072], [0.106, -0.0072], [0.06, -0.0092], [-0.009, -0.0105]];
    fillLine(g, pts, dark ? C.muslinLo : C.muslin, null);
    g.save(); shapeOf(g, pts); g.clip(); g.fillStyle = C.shade; g.globalAlpha = 0.4; g.fillRect(-0.02, -0.011, 0.14, 0.006); g.globalAlpha = 1;
    g.strokeStyle = C.fold; g.lineWidth = 0.0006; for (let i = 0; i < 8; i++) { const x = 0.012 + i * 0.012; g.beginPath(); g.moveTo(x, 0.01); g.quadraticCurveTo(x - 0.0035, 0, x, -0.01); g.stroke(); } g.restore();
    fillLine(g, pts, null, C.ink, 0.0009);
    g.save(); g.strokeStyle = C.gold; g.lineWidth = 0.0014; g.beginPath(); g.moveTo(0.102, 0.0075); g.lineTo(0.103, -0.0075); g.stroke(); g.restore();
    // the fist, closed round something at (0.125, 0): the back of the hand, the knuckles, the thumb across
    const fist = [[0.104, 0.0068], [0.114, 0.0102], [0.126, 0.0106], [0.1355, 0.0078], [0.1385, 0.0015], [0.1365, -0.0062], [0.128, -0.0098], [0.116, -0.0094], [0.105, -0.0068]];
    fillLine(g, fist, dark ? C.fleshLo : C.flesh, C.ink, 0.0008);
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 0.0005; g.globalAlpha = 0.7; for (const x of [0.127, 0.1315]) { g.beginPath(); g.moveTo(x, 0.0085); g.quadraticCurveTo(x + 0.0035, 0.0, x, -0.0085); g.stroke(); }
    g.beginPath(); g.moveTo(0.113, 0.0035); g.quadraticCurveTo(0.121, 0.0058, 0.1285, 0.0028); g.stroke(); g.restore();
  });
  upper(R.arm1N, false); fore(R.arm2N, false); upper(R.arm1F, true); fore(R.arm2F, true);
}

function paintSheet(g, C) {
  g.clearRect(0, 0, AW, AW);
  paintMan(g, SHEET[0], C, 0); paintMan(g, SHEET[1], C, 1);
  // the syringe: a long brass barrel, ringed, with a turned collar and a fine nozzle (its back end at 0, its tip at BARREL)
  inRegion(g, P_BARREL, g => {
    const pts = [[0, 0.011], [0.012, 0.011], [0.014, 0.0088], [0.24, 0.0085], [0.244, 0.011], [0.254, 0.011], [0.258, 0.007], [0.299, 0.0017], [0.301, 0], [0.299, -0.0017], [0.258, -0.007], [0.254, -0.011], [0.244, -0.011], [0.24, -0.0085], [0.014, -0.0088], [0.012, -0.011], [0, -0.011]];
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath();
    const gr = g.createLinearGradient(0, 0.011, 0, -0.011); gr.addColorStop(0, C.goldHi); gr.addColorStop(0.35, C.gold); gr.addColorStop(1, C.goldLo);
    g.fillStyle = gr; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 0.0009; g.stroke();
    g.save(); g.strokeStyle = C.goldLo; g.lineWidth = 0.0009; for (let x = 0.04; x < 0.24; x += 0.045) { g.beginPath(); g.moveTo(x, 0.0085); g.lineTo(x, -0.0085); g.moveTo(x + 0.004, 0.0085); g.lineTo(x + 0.004, -0.0085); g.stroke(); } g.restore();
    g.save(); g.strokeStyle = '#fff6d8'; g.globalAlpha = 0.7; g.lineWidth = 0.0012; g.beginPath(); g.moveTo(0.016, 0.0045); g.lineTo(0.238, 0.004); g.stroke(); g.restore();
  });
  inRegion(g, P_ROD, g => {
    g.fillStyle = C.goldLo; g.fillRect(0, -0.0022, 0.185, 0.0044); g.strokeStyle = C.ink; g.lineWidth = 0.0006; g.strokeRect(0, -0.0022, 0.185, 0.0044);
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(0, 0, 0.0065, 0.0115, 0, 0, TAU); g.fill(); g.stroke();
  });
  // the basins: dark metal, shallow, on a low foot, full to the brim, a little run down the side
  [C.saffron, C.roseWet].forEach((col, i) => inRegion(g, P_BOWL[i], g => {
    const body = [[-0.088, 0.098], [-0.084, 0.07], [-0.07, 0.044], [-0.046, 0.026], [-0.026, 0.018], [-0.028, 0.004], [0.0, 0.002], [0.028, 0.004], [0.026, 0.018], [0.046, 0.026], [0.07, 0.044], [0.084, 0.07], [0.088, 0.098], [0.0, 0.094]];
    fillLine(g, body, C.bowl, null);
    g.save(); shapeOf(g, body); g.clip();
    g.fillStyle = C.bowlLo; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(0.07, 0.03, 0.06, 0.08, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -0.01, 0.12, 0.03, 0, 0, TAU); g.fill();
    g.globalAlpha = 0.5; g.fillStyle = C.bowlHi; g.beginPath(); g.ellipse(-0.045, 0.06, 0.016, 0.03, 0.5, 0, TAU); g.fill();
    g.globalAlpha = 0.8; g.strokeStyle = C.bowlHi; g.lineWidth = 0.001; g.beginPath(); g.moveTo(-0.082, 0.08); g.quadraticCurveTo(0, 0.068, 0.082, 0.08); g.stroke();
    g.fillStyle = col; g.beginPath(); g.moveTo(0.046, 0.1); g.quadraticCurveTo(0.051, 0.07, 0.047, 0.04); g.quadraticCurveTo(0.042, 0.07, 0.04, 0.1); g.fill(); g.restore();
    fillLine(g, body.slice(0, 13), null, C.ink, 0.0009, false);
    // the mouth: its colour, a light on it, the rim
    g.fillStyle = col; g.beginPath(); g.ellipse(0, 0.099, 0.087, 0.015, 0, 0, TAU); g.fill();
    g.save(); g.globalAlpha = 0.4; g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(-0.025, 0.1, 0.032, 0.004, 0.02, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = C.bowlHi; g.lineWidth = 0.0022; g.beginPath(); g.ellipse(0, 0.099, 0.088, 0.0155, 0, 0, TAU); g.stroke();
    g.strokeStyle = C.ink; g.lineWidth = 0.0008; g.beginPath(); g.ellipse(0, 0.099, 0.0895, 0.017, 0, 0, TAU); g.stroke();
  }));
}

// The terrace's wash, as he lays it: long horizontal strokes of rose, lilac, saffron and cream, a few yellow drops, a
// fleck of gold. x along the wall (2.5 m), y out from it (1.5 m).
const WASH_U = 1.25, WASH_O0 = -0.05, WASH_D = 1.85;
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
  float env = 1.0 - (length(vec2(p.x / 0.98, (p.y - 0.95) / 0.55)) + 0.62 * (n - 0.5) + 0.3 * (vn(p * 7.0) - 0.5));
  float m = smoothstep(0.0, 0.035, front) * smoothstep(0.0, 0.07, env);
  vec4 tx = texture2D(tWash, vUv);
  vec3 col = tx.rgb; float a = tx.a * m * 0.75;
  // (wet colour lies thicker at the wash's own edge, as a pool dries to its rim)
  a += m * (1.0 - smoothstep(0.0, 0.09, env)) * 0.16;
  // the blooms where the jets come down: flat colour, a darker rim, a cauliflower edge, drops round it
  for (int i = 0; i < 12; i++) {
    vec4 b = uB[i]; if (b.w <= 0.001 || b.z <= 0.001) continue;
    vec2 q = (p - b.xy) / b.z; float d = length(q * vec2(1.0, 1.25));
    float e = d + 0.28 * (vn(p * 22.0 + float(i) * 3.7) - 0.5) + 0.12 * (vn(p * 60.0 + float(i)) - 0.5);
    float inside = 1.0 - smoothstep(0.86, 1.0, e);
    float rim = smoothstep(0.6, 0.95, e) * inside;
    vec2 c = floor(p * 70.0); vec2 f = fract(p * 70.0) - 0.5; float hh = h21(c + float(i) * 17.0);
    float drop = (1.0 - smoothstep(0.12, 0.22, length(f + (vec2(h21(c + 3.0), h21(c + 9.0)) - 0.5) * 0.4))) * step(hh, 0.55 * (1.0 - smoothstep(1.0, 1.9, d))) * step(1.0, d);
    float k = max(inside, drop) * b.w;
    col = mix(col, uBC[i] * (1.0 - 0.28 * rim), clamp(k * 1.15, 0.0, 1.0));
    a = max(a, k * 0.86);
  }
  // a little shade at the feet of the men and the basins (as dark as the wash under it allows)
  float sh = 0.0;
  for (int i = 0; i < 4; i++) { vec4 F = uFeet[i]; if (F.w <= 0.0) continue; vec2 q = (p - F.xy) / F.z; sh = max(sh, F.w * (1.0 - smoothstep(0.2, 1.0, length(q * vec2(1.0, 2.4))))); }
  col *= 1.0 - 0.5 * sh; a = max(a, sh * 0.5);
  gl_FragColor = vec4(col * uDim, a * uFade);
}`;

// ------------------------------------------------------------------ the show
let TOLD = false;
lifeFor(210513, {
  title: /^Holi Festival in a Walled Garden/,
  word: 'colour',
  stage: { out: 1.6, half: 1.1, cam: { dist: 2.6, side: 0.15, height: 0.55, fov: 50, lookU: 0, lookOut: 0.95, lookH: 0.8, floorOut: 1.55 } },
  wake: 2, ret: 1.9,

  build(L) {
    const Pl = L.pal, hex = (h, a = 0.12) => '#' + Pl.near(h, a).getHexString();
    const C = this.C = {
      ink: hex('#6e5044', 0.1), hair: '#2b211d', muslin: hex('#f0e7dc', 0.06), muslinLo: hex('#d9cbc0', 0.08), shade: hex('#cdbdb3', 0.06), fold: hex('#bfa9a2', 0.08), foldRose: hex('#d49aa6', 0.05),
      roseWet: hex('#d9839c', 0.06), rosePale: hex('#ebb3c0', 0.05), saffron: hex('#e4a93a', 0.08), saffronPale: hex('#f0cf86', 0.06), flesh: hex('#dcb89c', 0.08), fleshLo: hex('#a77a62', 0.1), lip: hex('#9b5b4f', 0.1),
      eyeW: '#f4eee4', pearl: '#f6f1e6', slipper: hex('#c99b4a', 0.08), slipperLo: hex('#9c7536', 0.08),
      gold: hex('#c9a248', 0.1), goldHi: hex('#efdc98', 0.06), goldLo: hex('#8f6f2e', 0.1), bowl: '#5d6259', bowlHi: '#8e9285', bowlLo: '#33372f',
      cream: hex('#f4eadb', 0.08), washRose: hex('#e2a7b6', 0.06), washLilac: hex('#cfa9c3', 0.06), washSaffron: hex('#e8b448', 0.08), washYellow: hex('#efd27c', 0.08),
      A: { turban: hex('#efcd7a', 0.06), turbanLo: hex('#c39343', 0.08), sash: hex('#cf7590', 0.06), sashLo: hex('#a8566e', 0.06) },
      B: { turban: hex('#efcbd0', 0.06), turbanLo: hex('#c4919b', 0.08), sash: hex('#dba23a', 0.06), sashLo: hex('#b07b22', 0.06) },
    };
    const tex = this.tex = canvasTexture(AW, AW, g => paintSheet(g, C)); tex.anisotropy = 4;

    // ---- the figures and the basins: flat parts, one mesh
    // (per man: far upper arm, far forearm, torso, skirt, head, barrel, rod, near upper arm, near forearm; and his basin)
    const ORDER = ['arm1F', 'arm2F', 'up', 'low', 'head', 'barrel', 'rod', 'arm1N', 'arm2N', 'bowl'];
    const NQ = this.NQ = ORDER.length * 2;
    const pos = new Float32Array(NQ * 4 * 3), uv = new Float32Array(NQ * 4 * 2), rev = new Float32Array(NQ * 4), wet = new Float32Array(NQ * 4 * 3), idx = [];
    this.quads = [];
    for (let m = 0; m < 2; m++) for (let j = 0; j < ORDER.length; j++) {
      const key = ORDER[j], R = key === 'barrel' ? P_BARREL : key === 'rod' ? P_ROD : key === 'bowl' ? P_BOWL[m] : SHEET[m][key], q = this.quads.length;
      const u0 = R.px / AW, u1 = (R.px + R.pw) / AW, vT = 1 - R.py / AW, vB = 1 - (R.py + R.ph) / AW;
      uv.set([u0, vB, u1, vB, u1, vT, u0, vT], q * 8);
      const wc = new THREE.Color(MEN[m].wet); for (let k = 0; k < 4; k++) wet.set([wc.r, wc.g, wc.b], (q * 4 + k) * 3);
      idx.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
      this.quads.push({ m, key, R, layer: key === 'bowl' ? 0 : j });
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    fg.setAttribute('aRev', new THREE.BufferAttribute(rev, 1).setUsage(THREE.DynamicDrawUsage));
    fg.setAttribute('aWet', new THREE.BufferAttribute(wet, 3));
    fg.setIndex(idx);
    const fm = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xffffff, fog: false });
    const fu = this.fu = { uFloor: { value: L.y }, uDim: { value: 0.74 } };
    fm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, fu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRev; attribute vec3 aWet; uniform float uFloor; varying float vRev; varying vec3 vWet; varying float vH;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vRev = aRev; vWet = aWet; vH = position.y - uFloor;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDim; varying float vRev; varying vec3 vWet; varying float vH;\nfloat rh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
        .replace('#include <map_fragment>', `#include <map_fragment>
  // (the colour climbs him, its edge ragged; the edge is wet, in his jet's colour)
  float wn = 0.6 * rh(floor(vMapUv * 420.0)) + 0.4 * sin(vMapUv.x * 900.0 + vMapUv.y * 300.0);
  float ed = vRev - vH + 0.032 * (wn - 0.5);
  if (ed < 0.0) discard;
  diffuseColor.rgb = mix(diffuseColor.rgb, vWet * 0.92, (1.0 - smoothstep(0.0, 0.07, ed)) * 0.9) * uDim;`);
    };
    fm.customProgramCacheKey = () => 'holi-figures';
    const fmesh = this.fmesh = new THREE.Mesh(fg, fm); fmesh.renderOrder = 6; fmesh.frustumCulled = false; L.add(fmesh);
    this.fpos = pos; this.frev = rev; this.fgeo = fg;

    // ---- the jets and their drops: ribbons and small rounds, one mesh, rebuilt each frame
    const MAXV = this.MAXV = 4200;
    const jg = new THREE.BufferGeometry();
    this.jpos = new Float32Array(MAXV * 3); this.jcol = new Float32Array(MAXV * 4);
    jg.setAttribute('position', new THREE.BufferAttribute(this.jpos, 3).setUsage(THREE.DynamicDrawUsage));
    jg.setAttribute('color', new THREE.BufferAttribute(this.jcol, 4).setUsage(THREE.DynamicDrawUsage));
    jg.setDrawRange(0, 0);
    const jm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const jmesh = this.jmesh = new THREE.Mesh(jg, jm); jmesh.renderOrder = 7; jmesh.frustumCulled = false; L.add(jmesh); this.jgeo = jg;
    this.jetCol = [[new THREE.Color(hex('#e9b234', 0.05)), new THREE.Color(hex('#f7da84', 0.04))], [new THREE.Color(hex('#dc7d99', 0.05)), new THREE.Color(hex('#f2b9c8', 0.04))]];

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

    // the blooms of the act, worked out from the jets themselves (where each drop comes down, and when)
    this.P = [{}, {}]; this.Q = {}; this.v3 = new THREE.Vector3(); this.v4 = new THREE.Vector3(); this.cam = new THREE.Vector3();
    this.mainBlooms = [];
    MAIN_JETS.forEach((J, m) => { for (const [x, r] of [[0.45, 0.15], [0.82, 0.1], [0.965, 0.055]]) this.mainBlooms.push(this.bloomOf(J, x, r)); });
    this.hiss = [L.voice().loop({ hp: 1700, lp: 5600 }), L.voice().loop({ hp: 1500, lp: 5000 })];
    this.patter = L.voice().loop({ hp: 260, lp: 1500 });
    this.heard = new Set();
  },

  // ---------------------------------------------------------------- the jet's own sums
  // Where a man's syringe tip is and which way it points at time t, in stage metres, in his true plane (square to the
  // wall), with how far its rod is drawn: { x (u), y, o (out), du, dy, p }
  tipOf(m, t, o) {
    const P = poseOf(m, t, this.P[m]), M = MEN[m], d0 = Math.cos(P.a), d1 = Math.sin(P.a);
    const bx = P.hx - GRIP * d0, by = P.hy - GRIP * d1, tx = bx + BARREL * d0, ty = by + BARREL * d1;
    o.x = M.u + M.s * tx; o.y = ty + LIFT; o.o = M.out + 0.008; o.du = M.s * d0; o.dy = d1; o.p = P.p;
    return o;
  },
  // A drop that leaves the tip at te: its start, its velocity, and when it lands (s after te).
  dropOf(J, te, D) {
    const x = (te - J.t0) / (J.t1 - J.t0), tp = this.tipOf(J.m, te, D.tip || (D.tip = {}));
    const sp = J.speed * vprof(x), drift = (J.m ? -1 : 1) * 0.07;
    D.x = tp.x; D.y = tp.y; D.o = tp.o; D.vx = tp.du * sp; D.vy = tp.dy * sp; D.vo = drift * Math.abs(tp.du * sp);
    const g = G_ACC, y0 = D.y - 0.013;
    D.g = g; D.land = sp <= 0.01 ? 0 : (D.vy + Math.sqrt(D.vy * D.vy + 2 * g * Math.max(0, y0))) / g; D.sp = sp;
    return D;
  },
  bloomOf(J, x, r) {
    const te = lerp(J.t0, J.t1, x), D = this.dropOf(J, te, {});
    return { u: D.x + D.vx * D.land, o: D.o + D.vo * D.land, r, t: te + D.land, m: J.m };
  },

  start(L, resumed) {
    this.tb = null;
    if (resumed) return;
    if (!L.quiet) { this.heard.clear(); noise(L.voice(), 0.05, { d: 1.6, vol: 0.012, lp: 700, hp: 90, attack: 0.5 }); }
  },
  back(L) { this.tb = L.t; },
  end(L) { this.fmesh.visible = false; this.jgeo.setDrawRange(0, 0); this.wu.uFade.value = 0; this.hiss.forEach(h => h.set(0)); this.patter.set(0); },
  reset(L) { this.end(L); },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, ret = ph === 'return', t = ret && this.tb != null ? this.tb : L.t, tj = ret && this.tb != null ? this.tb + (L.r || 0) : L.t;
    this.calm = L.calm;
    const cam = L.k.G.camera.position, lc = L.local(cam.x, cam.z);
    this.fmesh.visible = true;
    // ---- the wash: out from the wall; drawn back on the return
    const back = ret ? ease.inOut(ramp(L.ret, 0.35, 1)) : 0;
    this.wu.uSpread.value = (1.62 + 0.3) * ease.out(ramp(t, 0.1, 1.5)) * (1 - back) - 0.2 * back;
    this.wu.uFade.value = 1;
    // ---- the men and their basins
    const rise = m => (ret ? 1 - ease.inOut(ramp(L.ret, 0.0, 0.55)) : ease.inOut(ramp(t, T.rise[m][0], T.rise[m][1])));
    const bowlRise = ret ? 1 - ease.inOut(ramp(L.ret, 0.1, 0.6)) : ease.inOut(ramp(t, 0.4, 1.3));
    for (let m = 0; m < 2; m++) this.placeMan(L, m, t, rise(m) * 0.85, bowlRise * 0.24, lc);
    this.fgeo.attributes.position.needsUpdate = true; this.fgeo.attributes.aRev.needsUpdate = true;
    // ---- shade at their feet and under the basins
    const F = this.wu.uFeet.value;
    for (let m = 0; m < 2; m++) { const M = MEN[m]; F[m].set(M.u, M.out + 0.01, 0.075, 0.5 * clamp01(rise(m) * 3)); F[2 + m].set(M.u + M.s * BOWL_X, M.out + 0.03, 0.1, 0.45 * clamp01(bowlRise * 3)); }
    // ---- the jets
    this.jets(L, tj, ret, lc);
    // ---- the blooms
    this.blooms(L, ret ? tj : t, back);
    // ---- words, once in a game
    if (!L.quiet && !TOLD && !ret && t > PUSH[0][0] + 0.3) { TOLD = true; L.k.say('The colour flies.', 3); }
    // ---- sound
    if (!L.quiet && !ret) this.sounds(L, t, dt);
    if (ret) { this.hiss.forEach(h => h.set(0)); }
    L.voice().place(L.cx, L.cz);
  },

  // One man (and his basin): every corner of his parts, in his sheet, turned to the eye when the eye is well to the side.
  placeMan(L, m, t, rev, bowlRev, lc) {
    const M = MEN[m], P = poseOf(m, t, this.P[m]), s = M.s;
    // his sheet: square to the wall from in front; past 20 degrees round, it turns towards the eye (to 46 at most)
    const phi = Math.atan2(lc.u - M.u, Math.max(0.05, lc.out - M.out)), ex = Math.max(0, Math.abs(phi) - 0.35) * 0.8;
    const th = Math.sign(phi) * Math.min(0.8, ex), ru = Math.cos(th), ro = -Math.sin(th), nu = Math.sin(th), no = Math.cos(th);
    const base = L.floor(M.u, M.out, this.v3), X = L.tx, Z = L.tz, NX = L.nx, NZ = L.nz;
    const pos = this.fpos, rv = this.frev;
    // (a point of the figure, x along his facing, y up, at a layer towards the eye)
    const put = (vi, fx, fy, layer) => {
      const du = s * fx * ru + layer * nu, dout = s * fx * ro + layer * no;
      pos[vi * 3] = base.x + X * du + NX * dout; pos[vi * 3 + 1] = L.y + LIFT + fy; pos[vi * 3 + 2] = base.z + Z * du + NZ * dout;
    };
    const quad = (qi, R, ox, oy, ang, layer, rv0) => {
      const c = Math.cos(ang), sn = Math.sin(ang), xs = [R.x0, R.x1, R.x1, R.x0], ys = [R.y0, R.y0, R.y1, R.y1];
      for (let k = 0; k < 4; k++) { put(qi * 4 + k, ox + xs[k] * c - ys[k] * sn, oy + xs[k] * sn + ys[k] * c, layer); rv[qi * 4 + k] = rv0; }
    };
    const q0 = m * 10, L1 = 0.0016;
    // the torso about the waist, the head about the neck
    const lean = P.lean, cl = Math.cos(-lean), sl = Math.sin(-lean);
    const rot = (x, y) => [WAIST[0] + x * cl - y * sl, WAIST[1] + x * sl + y * cl];
    const S = rot(SH[0], SH[1]), N = rot(NECK[0], NECK[1]);
    quad(q0 + 2, SHEET[m].up, WAIST[0], WAIST[1], -lean, 2 * L1, rev);
    quad(q0 + 3, SHEET[m].low, 0, 0, 0, 3 * L1, rev);
    quad(q0 + 4, SHEET[m].head, N[0], N[1], -lean + P.head, 4 * L1, rev);
    // the syringe: its back end, its tip; the rod out of the back end by how far it is drawn
    const d0 = Math.cos(P.a), d1 = Math.sin(P.a), bx = P.hx - GRIP * d0, by = P.hy - GRIP * d1;
    quad(q0 + 5, P_BARREL, bx, by, P.a, 5 * L1, rev);
    const ro0 = ROD0 + ROD * P.p, kx = bx - ro0 * d0, ky = by - ro0 * d1;
    quad(q0 + 6, P_ROD, kx, ky, P.a, 4.6 * L1, rev);
    // the arms: two bones each, from the shoulder to the hand (the far one on the barrel, the near one on the rod's knob)
    this.arm(quad, q0 + 0, q0 + 1, SHEET[m].arm1F, SHEET[m].arm2F, S[0] - 0.006, S[1] - 0.002, P.hx, P.hy, 0.4 * L1, rev);
    this.arm(quad, q0 + 7, q0 + 8, SHEET[m].arm1N, SHEET[m].arm2N, S[0], S[1], kx, ky, 6 * L1, rev);
    // his basin, a little nearer to the eye than he is (the syringe's tip goes in behind its rim)
    quad(q0 + 9, P_BOWL[m], BOWL_X, 0, 0, 0.03, bowlRev);
  },
  arm(quad, qa, qb, R1, R2, sx, sy, hx, hy, layer, rev) {
    let dx = hx - sx, dy = hy - sy, D = Math.hypot(dx, dy);
    const maxD = ARM1 + ARM2 - 0.002; if (D > maxD) { hx = sx + dx / D * maxD; hy = sy + dy / D * maxD; dx = hx - sx; dy = hy - sy; D = maxD; }
    D = Math.max(D, Math.abs(ARM1 - ARM2) + 0.004);
    const base = Math.atan2(dy, dx), k = clamp01((ARM1 * ARM1 + D * D - ARM2 * ARM2) / (2 * ARM1 * D) * 0.5 + 0.5) * 2 - 1, off = Math.acos(Math.max(-1, Math.min(1, k)));
    // (the elbow down and back: of the two ways it can go, the lower)
    const e1 = [sx + ARM1 * Math.cos(base + off), sy + ARM1 * Math.sin(base + off)], e2 = [sx + ARM1 * Math.cos(base - off), sy + ARM1 * Math.sin(base - off)];
    const E = e1[1] < e2[1] ? e1 : e2;
    quad(qa, R1, sx, sy, Math.atan2(E[1] - sy, E[0] - sx), layer, rev);
    quad(qb, R2, E[0], E[1], Math.atan2(hy - E[1], hx - E[0]), layer + 0.0004, rev);
  },

  // The jets in the air: for each drop that left the tip in the last second, where it is now; a ribbon through them that
  // faces the eye, thick at the tip and breaking into strands; drops that spring from where they land.
  jets(L, t, ret, lc) {
    const list = this.list || (this.list = []); list.length = 0;
    for (const J of MAIN_JETS) if (t > J.t0 && t < J.t1 + 1.2) list.push(J);
    if (t > T_CYC) { const k = Math.floor((t - T_CYC) / CYC); for (const kk of [k - 1, k]) if (kk >= 0) { const J = cycJet(kk); if (t > J.t0 && t < J.t1 + 1.2) list.push(J); } }
    const pos = this.jpos, col = this.jcol, cam = L.k.G.camera.position; let nv = 0; this.np = 0; this.vp = this.vp || [];
    const W = (u, y, o, out) => { out.set(L.cx + L.tx * u + L.nx * o, L.y + y, L.cz + L.tz * u + L.nz * o); return out; };
    const A = this.v3, side = this.sv || (this.sv = new THREE.Vector3()), tan = this.tv || (this.tv = new THREE.Vector3()), view = this.wv || (this.wv = new THREE.Vector3()), D = this.Dd || (this.Dd = {});
    const tEnd = ret && this.tb != null ? this.tb : 1e9;           // (when the look ends, the syringes stop; what is in the air falls)
    const hissing = this.hissK || (this.hissK = [0, 0]); hissing[0] = hissing[1] = 0; let landing = 0;
    const ribbon = (pts, wFn, cA, cB, aFn) => {
      if (pts.length < 2 || nv + (pts.length - 1) * 6 > this.MAXV) return;
      const n1 = pts.length - 1; let pL0 = 0, pL1 = 0, pL2 = 0, pR0 = 0, pR1 = 0, pR2 = 0, pA = 0;
      const put = (x, y, z, c, a) => { pos[nv * 3] = x; pos[nv * 3 + 1] = y; pos[nv * 3 + 2] = z; col[nv * 4] = c.r; col[nv * 4 + 1] = c.g; col[nv * 4 + 2] = c.b; col[nv * 4 + 3] = a; nv++; };
      for (let i = 0; i <= n1; i++) {
        const p = pts[i], q = pts[Math.min(n1, i + 1)], o = pts[Math.max(0, i - 1)];
        tan.set(q.x - o.x, q.y - o.y, q.z - o.z).normalize(); view.set(cam.x - p.x, cam.y - p.y, cam.z - p.z).normalize();
        side.crossVectors(tan, view).normalize().multiplyScalar(wFn(i / n1) * 0.5);
        const al = aFn(i / n1), c = i % 2 ? cB : cA;
        const l0 = p.x + side.x, l1 = p.y + side.y, l2 = p.z + side.z, r0 = p.x - side.x, r1 = p.y - side.y, r2 = p.z - side.z;
        if (i) { put(pL0, pL1, pL2, c, pA); put(pR0, pR1, pR2, c, pA); put(r0, r1, r2, c, al); put(pL0, pL1, pL2, c, pA); put(r0, r1, r2, c, al); put(l0, l1, l2, c, al); }
        pL0 = l0; pL1 = l1; pL2 = l2; pR0 = r0; pR1 = r1; pR2 = r2; pA = al;
      }
    };
    const dot = (x, y, z, r, c, a) => {
      if (nv + 18 > this.MAXV) return;
      view.set(cam.x - x, cam.y - y, cam.z - z).normalize(); side.set(0, 1, 0).cross(view).normalize(); tan.crossVectors(view, side).normalize();
      for (let k = 0; k < 6; k++) {
        const a0 = k / 6 * TAU, a1 = (k + 1) / 6 * TAU;
        for (const [px, py, al] of [[0, 0, a], [Math.cos(a0), Math.sin(a0), a * 0.55], [Math.cos(a1), Math.sin(a1), a * 0.55]]) {
          pos[nv * 3] = x + (side.x * px + tan.x * py) * r; pos[nv * 3 + 1] = y + (side.y * px + tan.y * py) * r; pos[nv * 3 + 2] = z + (side.z * px + tan.z * py) * r;
          col[nv * 4] = c.r; col[nv * 4 + 1] = c.g; col[nv * 4 + 2] = c.b; col[nv * 4 + 3] = al; nv++;
        }
      }
    };
    const DT = 1 / 60, calm = this.calm;
    for (const J of list) {
      const cols = this.jetCol[J.m], M = MEN[J.m];
      // the drawn tip (in his turned sheet) and the true one: the first few centimetres of the jet go from one to the other
      const P = poseOf(J.m, Math.min(t, tEnd), this.P[J.m]);
      const phi = Math.atan2(lc.u - M.u, Math.max(0.05, lc.out - M.out)), th = Math.sign(phi) * Math.min(0.8, Math.max(0, Math.abs(phi) - 0.35) * 0.8);
      const d0 = Math.cos(P.a), d1 = Math.sin(P.a), tx = P.hx - GRIP * d0 + BARREL * d0;
      const tru = this.tipOf(J.m, Math.min(t, tEnd), this.tru || (this.tru = {})), offU = M.u + M.s * tx * Math.cos(th) + 0.008 * Math.sin(th) - tru.x, offO = M.out - M.s * tx * Math.sin(th) + 0.008 * Math.cos(th) - tru.o;
      // the drops in the air, newest first
      const core = this.core || (this.core = []), strands = this.strands || (this.strands = [[], [], [], []]), te1 = Math.min(t, J.t1, tEnd), NS = 4;
      core.length = 0; for (const st of strands) st.length = 0;
      // (a point of the stream, or of one of its strands, for a drop at tau after it left)
      const at = (Dd, tau, blend, f) => {
        let u = Dd.x + Dd.vx * tau + offU * blend, y = Dd.y + Dd.vy * tau - 0.5 * Dd.g * tau * tau, o = Dd.o + Dd.vo * tau + offO * blend;
        if (f >= 0) {
          const spread = Math.max(0, tau - 0.68 * Dd.land) * (calm ? 0.22 : 0.28), ang = f / NS * TAU + 0.7 + (calm ? 0 : 0.3 * Math.sin(Dd.te * 9 + f * 2.1));
          const vyt = Dd.vy - Dd.g * tau, vl = Math.hypot(Dd.vx, vyt) || 1, a1 = Math.cos(ang) * spread, a2 = Math.sin(ang) * spread;
          u += -vyt / vl * a1; y += Dd.vx / vl * a1; o += a2;
        }
        return W(u, Math.max(0.013, y), o, this.vp[this.np++] || (this.vp[this.np - 1] = new THREE.Vector3()));
      };
      // (drawn a run at a time: where newer, slower drops are down already and older ones still in the air, the stream is two)
      const flush = () => {
        if (core.length > 1) ribbon(core, s => lerp(0.0055, 0.004, s), cols[0], cols[1], s => 0.95 * (1 - 0.9 * sstep(s, 0.8, 1)));
        for (let f = 0; f < NS; f++) if (strands[f].length > 1) ribbon(strands[f], s => lerp(0.0018, 0.0024, s), cols[f % 2], cols[(f + 1) % 2], s => 0.85 * Math.min(1, s * 4 + 0.2));
        core.length = 0; for (const st of strands) st.length = 0;
      };
      const k0 = Math.ceil((t - te1) / DT - 1e-6); let aired = false;
      for (let k = Math.max(0, k0); k < 80; k++) {
        const te = t - k * DT; if (te < J.t0) break;
        const Dd = this.dropOf(J, te, D), tau = t - te; if (Dd.sp <= 0.02) continue;
        Dd.te = te;
        if (tau > Dd.land) {
          // (the stream reaches the floor: its strands end there)
          if (aired) { aired = false; for (let f = 0; f < NS; f++) if (strands[f].length) strands[f].push(at(Dd, Dd.land, 0, f)); flush(); }
          // (landed: a drop or two springs from the wash, for a moment)
          if (tau < Dd.land + 0.16) {
            landing++;
            if (!calm) { const lt = tau - Dd.land; for (let s = 0; s < 2; s++) { const h1 = hash(te * 91.7, s), h2 = hash(te * 37.3, s + 4), vu = (h1 - 0.5) * 0.5, vy = 0.3 + 0.35 * h2, vo = (hash(te * 13.1, s + 9) - 0.5) * 0.4, y = vy * lt - 0.5 * Dd.g * lt * lt; if (y > 0) { W(Dd.x + Dd.vx * Dd.land + vu * lt, 0.013 + y, Dd.o + Dd.vo * Dd.land + vo * lt, A); dot(A.x, A.y, A.z, 0.003 + 0.002 * h2, cols[1], 0.85); } } }
          }
          continue;
        }
        aired = true;
        const blend = 1 - sstep(tau, 0, 0.1);
        if (tau < 0.86 * Dd.land) core.push(at(Dd, tau, blend, -1));
        // (the broom: strands part from the stream as it comes down, wider the longer they have flown, and break into drops)
        if (tau > 0.68 * Dd.land) for (let f = 0; f < NS; f++) { const q = at(Dd, tau, blend, f); strands[f].push(q); if (tau > 0.86 * Dd.land && (k + f * 2) % 3 === 0) dot(q.x, q.y, q.z, 0.0028, cols[f % 2], 0.9); }
        if (k === Math.max(0, k0)) hissing[J.m] = Math.max(hissing[J.m], Dd.sp / J.speed);
      }
      flush();
    }
    this.jgeo.setDrawRange(0, nv); this.jgeo.attributes.position.needsUpdate = true; this.jgeo.attributes.color.needsUpdate = true;
    this.landK = landing;
  },

  // The blooms on the wash: the act's six, then two for each arc after it; old ones dry paler.
  blooms(L, t, back) {
    const B = this.wu.uB.value, BC = this.wu.uBC.value, cols = this.jetFloor || (this.jetFloor = [new THREE.Color(this.C.saffron), new THREE.Color(this.C.roseWet)]);
    const fade = 1 - back;
    const show = (i, b, k) => {
      const c = cols[b.m], age = t - b.t, grow = ease.out(clamp01(age / (0.55 + b.r * 2))), dry = 1 - 0.35 * sstep(age, 2, 9);
      B[i].set(b.u, b.o, b.r * grow * (1 - 0.6 * back), age > 0 ? 0.9 * dry * fade * k : 0); BC[i].set(c.r, c.g, c.b);
    };
    this.mainBlooms.forEach((b, i) => show(i, b, 1));
    for (let s = 6; s < 12; s++) B[s].w = 0;
    if (t > T_CYC) {
      const k = Math.floor((t - T_CYC) / CYC);
      for (let kk = Math.max(0, k - 2); kk <= k; kk++) {
        const J = cycJet(kk);
        [[0.5, 0.11], [0.95, 0.05]].forEach(([x, r], j) => { const b = this.cycB(J, kk, j, x, r), slot = 6 + ((kk * 2 + j) % 6); if (t > b.t - 0.05) show(slot, b, 1); });
      }
    }
  },
  cycB(J, k, j, x, r) { const key = k * 2 + j; let b = this.Q[key]; if (!b) { b = this.Q[key] = this.bloomOf(J, x, r); } return b; },

  sounds(L, t, dt) {
    const v = L.voice(), once = (key, at, fn) => { if (!this.heard.has(key) && t >= at) { this.heard.add(key); if (dt > 0 && t - at < 0.25) fn(); } };
    const calm = this.calm, k = calm ? 0.6 : 1;
    for (let m = 0; m < 2; m++) {
      const o = m * 0.3;
      once('tink' + m, 2.8 + o, () => v.note(m ? 2350 : 2620, 0.5, { vol: 0.006 * k, type: 'sine', attack: 0.004 }));
      once('draw' + m, 2.9 + o, () => { noise(v, 0, { d: 0.45, vol: 0.012 * k, lp: 520, hp: 110, attack: 0.08 }); v.note(260, 0.4, { vol: 0.004 * k, to: 170, attack: 0.05 }); });
    }
    if (t > T_CYC) {
      const kk = Math.floor((t - T_CYC) / CYC), lt = t - T_CYC - kk * CYC;
      if (lt > 1.1 && !this.heard.has('ct' + kk)) { this.heard.add('ct' + kk); if (dt > 0 && lt < 1.35) v.note(cycShooter(kk) ? 2350 : 2620, 0.5, { vol: 0.005 * k, attack: 0.004 }); }
      if (lt > 1.2 && !this.heard.has('cd' + kk)) { this.heard.add('cd' + kk); if (dt > 0 && lt < 1.45) noise(v, 0, { d: 0.4, vol: 0.01 * k, lp: 520, hp: 110, attack: 0.08 }); }
    }
    const cam = L.k.G.camera.position, near = Math.max(0, 1 - Math.hypot(cam.x - L.cx, cam.z - L.cz) / 10);
    this.hiss.forEach((h, m) => h.set((this.hissK ? this.hissK[m] : 0) * 0.022 * k * near, 0.06));
    this.patter.set(Math.min(1, (this.landK || 0) / 20) * 0.02 * k * near, 0.12);
  },
});
