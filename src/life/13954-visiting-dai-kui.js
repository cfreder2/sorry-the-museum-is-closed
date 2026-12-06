// Xia Kui, Visiting Dai Kui on a Snowy Night (Ming dynasty, 15th century), Gallery 133. The word: impulse.
//
// A tall hanging scroll in ink and light colour on silk gone the brown of tea. Snow on everything: the peaks are left
// as the bare silk, their faces worked in ink; every branch of every tree carries a line of white along its top; the
// roofs of the house at the left are white. Low down, across a breadth of still water drawn in fine level ink lines, a
// small boat: a man in a straw raincoat and hat stands at the stern working a long sweep, and under the mat awning a
// man in a blue hood sits huddled in a pale robe. In front, a bank of snow with gnarled bare trees, red buds on them.
// The museum tells the story (the Shishuo xinyu, in Richard Mather's words): Wang Huizhi woke in the night to snow,
// thought of his friend Dai Kui, and set off at once by boat to see him. At Dai's gate he turned round and went home
// without going in. "I originally went on the strength of an impulse, and when the impulse was spent, I turned back."
// The picture is the going; the word is the one he gave for it, and the show is the whole of his answer: there, and
// back.
//
// Look at it and snow begins to fall out of the dark under the scroll, slow, in soft flakes of his warm white. His
// water draws itself out across the floor from the foot of the wall, line after level line, the boards between them;
// two banks of snow draw themselves at either side, his ink on their faces and moss dots on their edges: at the left
// the gnarled tree from the foot of the picture, white along every bough, a few red buds; at the right a brushwood
// gate under a little snowed roof, its fence, two steps down to the water, a tuft or two of dry reeds. Then the boat
// is drawn on the water under the picture, where it is in the picture: the pale wash of it, the strokes of the
// straw coat, the line round all of it. The man at the stern leans into the sweep and it goes: one long, steady
// sculling stroke after another, the boat surging a little with each, the sweep's blade turning in the water and its
// wake drawn out behind in short ink lines. It crosses under the picture to the gate, the strokes stop, it glides
// in and noses up to the steps with a small knock. The man under the awning lifts his head and looks up at the gate.
// The snow falls. Then he sinks back into his hood ("At the gate, he turns back."), the man at the stern sets his
// weight on the sweep, and the boat swings slowly round, bow to the room, his face turned to us for a moment as it
// passes, and goes home the way it came, out a little farther, into the snow. At home it turns again; while you keep
// looking it goes again, and turns back again, as often as you like. When you stop, the boat thins away where it is,
// the banks and the water un-draw back to the wall, and the snow stops.
//
// Who is in it: two grown men, clothed, of the painter's own people, in a story the museum tells; neither holy, hurt,
// nor at the edge of anything. So both come out, doing what they do in the picture (the brief's Care 1 and 7): the
// boatman sculls, with the weight of the work in it, never hurried, never a joke; the gentleman sits and looks. Each
// is drawn as the picture draws its figures: a few sure ink contours round a light, flat wash (the material is lit only
// a little; most of its colour is its own), each contour a line that swells and gives out. The boatman's straw coat is
// a hundred and more strokes of straw and ink over a form with his contour round it, the hat ringed in ink and ribbed
// from the crown. The gentleman's pale robe is a thin wash with its contour and its folds as brush lines from the
// shoulders down round the knees, its hem a line that rises and falls; his sleeves one flat fold across his knees,
// lined underneath; the blue hood and its cape each with an ink contour, the hood's edge round the face a broken
// line. The faces are planes of warm wash under the brim and the hood (the eyes a band of shade under the hood's
// edge, no features drawn). The boatman is about a third of a metre to the hat.
//
// How it is made: three draw calls. (1) One rig in the ink-and-wash material of src/life/gongbi.js: everything that
// stands still (both banks, the tree, the gate and fence, the steps, the reeds: one geometry, drawn in by its `birth`,
// root to tip), and the boat and its people in six parts (the hull with its awning, the boatman, his arms, the sweep,
// the gentleman, his head) drawn in by uShow (wash, then strokes, then line); the hull's strakes are long brush lines
// that lift here and there, and the mat awning is his hatching, small squares of short strokes laid each the other way
// to the next. (2) The water: some five hundred of his level lines in bands of two to four, thickest and darkest along
// the boat's way and close by the banks, each a flat brush line on the floor that bends and breaks, drifting slowly,
// over broken washes of the silk's grey-brown that thin in streaks; and the boat's own lines (its waterline, a wake
// in pairs of lines spreading in a V and fading over four seconds, the stirred track behind it, the curl at the
// blade, the lap round it at rest), placed each frame from the boat's clock. There is no sheet of water under any of
// it: the boards show through the streaks of wash and between the lines, as the silk does in the picture, so it reads
// as his water and is never a rug and never a pool. (3) The snow: flat soft flakes that face the eye, falling from
// under 0.8 m in front of the scroll (well under its rail at 0.85 m; a little higher only out beside it, where nothing
// hangs), fading in as they come out of the dark and melting as they meet the water. The boat's journey is worked out from the show's clock, so any moment can be posed; nothing is
// allocated per frame. Nothing is solid; the toy drives through all of it. The tallest thing is the tree, at 0.7 m:
// its boughs spread out under the scroll and never climb in front of it.
// With "Reduce motion and flashing" (read as the show runs): the boat rocks a third as much, the snow sways half as
// much, the turn is a little slower, the knock and every sound are eased in and quieter. Nothing here flashes.
//
// Sound: the water and the boat, and nothing else. The poem the museum says he recalled that night (Zuo Si's
// "Summons to a Retired Gentleman") says it already: no need of strings and pipes, the hills and the waters have their
// own clear sound. So: the lap of the water, the creak of the sweep on its pin and the swirl of its blade with each
// stroke, a soft knock of the bow on the step, and a faint hush under the snow. No tune (Care 5 and 10: nothing is
// laid on to say where the picture is from).
//
// What gets out: a flurry of his snow (src/escape/snowfall.js). While it is out, the show plays under a still sky:
// the banks are snowed, but no snow falls.
//
// What it does not do: no wine (the story has a cup in it; this is a game for children); no figure is added (Dai
// Kui is never seen, and nobody opens the gate); the inscription and the painter's seal at the right of the picture
// are never rebuilt, imitated or lit, and no character or seal-like mark is drawn anywhere; the peaks, the waterfall,
// the house and the trees of the picture stay in it, where the eye is sent back to find the boat, small, at the
// foot of the scroll.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { noise, hump } from './stagecraft.js';
import { Ink, loft, ribbon, stroke, tube, inkPaint, CELL } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const sine = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
const trip = (x, a = 0.2, b = a) => { x = clamp01(x); const m = 1 - a / 2 - b / 2; return x < a ? (x * x) / (2 * a) / m : x > 1 - b ? 1 - ((1 - x) * (1 - x)) / (2 * b) / m : (x - a / 2) / m; };

// ---------------------------------------------------------------- the clock (seconds of show)
const T_SNOW = [0.05, 1.6];                     // the snow begins
const T_WATER = [0.1, 1.5];                     // the water draws itself out from the wall
const T_INK = [0.3, 1.9];                       // the banks, the tree, the gate
const T_BOAT = [1.25, 2.25];                    // the boat is drawn in
const C0 = 2.25;                                // the round begins: the first stroke of the sweep
// within a round (s): the way to the gate; the stop; he looks; he turns back; the way home; home; the turn there
const R_GO = 0, R_AT = 2.95, R_LOOK = 3.15, R_TURN = 4.25, R_TURNED = 5.65, R_HOME = 9.2, R_REST = 10.2, PERIOD = 11.9;

// ---------------------------------------------------------------- where (along the wall, out from it: metres)
const S0 = [-0.5, 0.62];                        // where the boat is drawn: under the picture, where it is in the picture
const LEG_A = [S0, [-0.16, 0.72], [0.2, 0.73], [0.47, 0.63]];
const LEG_B = [[0.36, 0.86], [0.02, 0.95], [-0.3, 0.88], [-0.5, 0.76]];
const GATE = [1.16, 0.3], GATE_F = [-0.86, 0.5];      // the gate, and the way it faces (to the water and the room)
const GS = 1.45;                                // (the gate, the tree and the boat are drawn at this size: about a quarter of a person's)
const TREE = [-1.08, 0.24];
// the banks: rocks under snow, flat-topped and steep-faced as he draws them [along, out, spread along, spread out,
// height, turn]
const ROCKS = [
  [-1.38, 0.1, 0.34, 0.24, 0.2, 0.2], [-1.08, 0.26, 0.24, 0.2, 0.12, -0.3], [-0.9, 0.06, 0.15, 0.13, 0.08, 0.4], [-1.32, 0.44, 0.2, 0.13, 0.07, 0.1], [-0.86, 0.38, 0.09, 0.07, 0.035, 0.6],
  [1.42, 0.12, 0.32, 0.26, 0.19, -0.2], [1.2, 0.18, 0.2, 0.2, 0.09, 0.3], [1.0, 0.04, 0.13, 0.12, 0.07, -0.5], [1.46, 0.48, 0.18, 0.14, 0.08, 0.2], [1.3, 0.5, 0.11, 0.08, 0.035, -0.4],
];
function bankH(u, o) {
  let h = 0;
  for (let i = 0; i < ROCKS.length; i++) {
    const q = ROCKS[i], du = u - q[0], dv = o - q[1], c = Math.cos(q[5]), s = Math.sin(q[5]), a = (du * c - dv * s) / q[2], b = (du * s + dv * c) / q[3];
    const an = Math.atan2(b, a), r2 = (a * a + b * b) * (1 + 0.2 * Math.sin(3 * an + i * 1.7) + 0.1 * Math.sin(5 * an + i * 2.9));
    h = Math.max(h, q[4] * Math.exp(-r2 * r2 * 1.3) * (1 + 0.06 * Math.sin(u * 31 + i) * Math.sin(o * 27 + 2 * i)));
  }
  return Math.max(0, h - 0.008);
}

// ---------------------------------------------------------------- the boat's own measures (its frame: z to the bow, y up)
const DECK = 0.036;                             // the deck, above the water
const PIN = V(0.035, 0.07, -0.355);             // the sweep's pin at the stern
const MAN = V(-0.012, DECK, -0.255);            // where the boatman stands
const SEAT = V(0.0, DECK, 0.148);               // where the gentleman sits, at the mouth of the awning
const NECK = V(0.0, 0.085, 0.01);               // his head on his shoulders (from the seat)
const ARMS = V(0.0, 0.168, 0.0);                // the boatman's shoulders (from his feet)
const STROKE = 1.05;                            // seconds a stroke of the sweep
const KB = 1.35, HL = 0.38 * KB, HB = 0.085 * KB;      // the boat's size, its half length and half beam as drawn

// ---------------------------------------------------------------- the water: lines on the floor
const NWASH = 70, NF = 520, NW = 64;                        // his level lines; the boat's own (waterline, wake, curl, lap)
const NSNOW = 210;

function curve(pts) { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => V(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; }
const angTo = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));

// ================================================================ geometry
// The banks: rocks under snow, as he draws them: the snow on their flat tops left as the warm white of the silk, the
// faces steep and worked in ink, mid brown going dark at the foot, his texture strokes down them, a broken ink line
// where the snow's edge turns over into the face, dark moss dots along the edges, and one ink line round the foot.
function bankGeo(G, c, R) {
  const snow = c('#ddd3bd', 0.1), snow2 = c('#c9bda2', 0.12), rock = c('#77654a', 0.15), dark = c('#3a2f23', 0.12), ink = c('#231b13', 0.08), cc = new THREE.Color(), e = 0.008;
  const nAt = (u, o, n) => n.set(-(bankH(u + e, o) - bankH(u - e, o)) / (2 * e), 1, -(bankH(u, o + e) - bankH(u, o - e)) / (2 * e)).normalize();
  const bOf = o => 0.02 + 0.24 * clamp01(o / 0.6);
  const snowK = n => sm((n.y - 0.62) / 0.22);
  for (const [U0, NU] of [[-1.78, 50], [0.74, 50]]) {
    const O0 = -0.14, D = 0.021, NO = 38, g = [];
    for (let i = 0; i <= NU; i++) { g.push([]); for (let j = 0; j <= NO; j++) {
      const u = U0 + i * D, o = O0 + j * D, h = bankH(u, o), n = nAt(u, o, V()), H = Math.max(0.03, h);
      // the face: lighter high up, darker towards its foot, as his wash lies
      const face = rock.clone().lerp(dark, 0.55 * (1 - clamp01(h / 0.12)) + 0.2 * (0.5 + 0.5 * Math.sin(u * 61 + o * 43)));
      cc.copy(face).lerp(snow, snowK(n)).lerp(snow2, 0.3 * clamp01(o * 1.1) * snowK(n));
      g[i].push({ p: V(u, h, o), n, c: cc.clone(), b: bOf(o), h });
    } }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NO; j++) {
      const A = g[i][j], B = g[i + 1][j], C = g[i][j + 1], Dd = g[i + 1][j + 1]; if (A.h + B.h + C.h + Dd.h <= 0) continue;
      for (const t of [A, C, B, B, C, Dd]) G.vert(t.p, t.n, t.c, 0.0625, 0.75, 3, t.b);
    }
  }
  const n = V(), t = V(), q = V();
  const spot = () => { const side = R() < 0.5 ? -1 : 1; return [side < 0 ? -1.72 + 0.95 * R() : 0.8 + 0.95 * R(), -0.08 + 0.78 * R()]; };
  // his texture strokes down the faces (the hemp-fibre strokes of his cliffs, short and dark)
  for (let i = 0, made = 0; i < 6000 && made < 200; i++) {
    const [u, o] = spot(), h = bankH(u, o); if (h < 0.012) continue;
    nAt(u, o, n); if (n.y > 0.7) continue;
    t.set(n.x, -0.35, n.z).normalize(); const len = 0.025 + 0.05 * R();
    const a = V(u, h + 0.002, o).addScaledVector(n, 0.002), b = a.clone().addScaledVector(t, len); b.y = Math.max(b.y, 0.004);
    stroke(G, a, b, 0.005 + 0.006 * R(), n.clone(), dark.clone().lerp(ink, 0.6 * R()), { birth: [bOf(o) + 0.04, bOf(o) + 0.09] }); made++;
  }
  // the line where the snow turns over into the face: short strokes laid along the edge, lost and found
  for (let i = 0, made = 0; i < 9000 && made < 170; i++) {
    const [u, o] = spot(), h = bankH(u, o); if (h < 0.015) continue;
    nAt(u, o, n); if (n.y < 0.5 || n.y > 0.72) continue;
    t.set(-n.z, 0, n.x).normalize(); const len = 0.03 + 0.04 * R(), a = V(u, h + 0.003, o);
    q.copy(a).addScaledVector(t, len); q.y = bankH(q.x, q.z) + 0.003;
    stroke(G, a, q.clone(), 0.006 + 0.004 * R(), n.clone(), ink, { birth: [bOf(o) + 0.06, bOf(o) + 0.1] }); made++;
  }
  // moss dots along the edges
  for (let i = 0, made = 0; i < 6000 && made < 90; i++) {
    const [u, o] = spot(), h = bankH(u, o); if (h < 0.01) continue;
    nAt(u, o, n); if (n.y > 0.8 || n.y < 0.35) continue;
    const r = 0.006 + 0.006 * R(), p = V(u, h + 0.004, o); t.set(1, 0, 0).addScaledVector(n, -n.x).normalize();
    ribbon(G, [p.clone().addScaledVector(t, -r), p.clone().addScaledVector(t, r)], r, n.clone(), CELL.blot, ink, { v: [0.25, 0.75], birth: [bOf(o) + 0.08, bOf(o) + 0.08] }); made++;
  }
}

// The gnarled tree from the foot of the picture: it leans out over the water and its boughs twist up and out, every
// one with a line of snow along its top; a few red buds on the twigs. Drawn root to tip.
function treeGeo(G, c, R) {
  const K = GS, bark = c('#3d3125', 0.12), bark2 = c('#54442f', 0.12), snow = c('#e4dbc6', 0.08), bud = c('#93493a', 0.25), base = V(TREE[0], bankH(TREE[0], TREE[1]) - 0.012, TREE[1]);
  const up = V(0, 1, 0), tmp = V();
  const bough = (p0, dir, len, r0, depth, b0, b1) => {
    const N = depth > 1 ? 6 : 4, pts = [p0.clone()], rad = [r0], d = dir.clone();
    for (let i = 1; i <= N; i++) {
      d.x += (R() - 0.5) * 0.75; d.y += (R() - 0.5) * 0.5; d.z += (R() - 0.5) * 0.5; d.y = Math.max(d.y, depth > 2 ? -0.1 : -0.4);
      const hy = pts[i - 1].y; if (hy > 0.6) d.y = Math.min(d.y, 0.55 - (hy - 0.6) * 6);      // (it spreads out under the scroll, never up in front of it)
      d.normalize();
      pts.push(pts[i - 1].clone().addScaledVector(d, len / N)); rad.push(r0 * (1 - 0.7 * i / N) + 0.0014);
    }
    tube(G, pts, rad, depth > 1 ? 5 : 4, depth > 2 ? bark : bark2, { birth: [b0, b1] });
    // the snow along its top: a pale line laid on the upper side, a little wider than the bough where it lies flat
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[i + 1]; tmp.subVectors(b, a); const steep = Math.abs(tmp.y) / tmp.length(); if (steep > 0.8) continue;
      const w = rad[i] * (1.5 + 0.7 * R()) * (1 - 0.5 * steep) + 0.0022;
      ribbon(G, [a.clone().addScaledVector(up, rad[i] * 0.8), b.clone().addScaledVector(up, rad[i + 1] * 0.8)], [w, w * 0.85], up, CELL.solid, snow, { birth: [b0 + (b1 - b0) * i / N + 0.02, b0 + (b1 - b0) * (i + 1) / N + 0.02] });
    }
    if (depth <= 1) {
      for (let i = 0; i < 3; i++) if (R() < 0.55) { const p = pts[1 + Math.floor(R() * N)], r = 0.0045 + 0.003 * R(); ribbon(G, [p.clone().add(V(-r, 0, 0)), p.clone().add(V(r, 0, 0))], r, V(0, 0.3, 1).normalize(), CELL.blot, bud, { v: [0.25, 0.75], birth: [b1, b1] }); }
      return;
    }
    const kids = depth > 2 ? 3 : 2 + (R() < 0.6 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const s = 0.4 + 0.55 * (k + R() * 0.6) / kids, i = Math.min(N - 1, Math.floor(s * N)), p = pts[i], kd = d.clone();
      kd.x += (R() - 0.5) * 1.7; kd.y += 0.3 + R() * 0.4; kd.z += (R() - 0.5) * 1.0; kd.normalize();
      const bb = b0 + (b1 - b0) * s;
      bough(p, kd, len * (0.5 + 0.25 * R()), rad[i] * 0.78, depth - 1, bb, bb + (b1 - b0) * 0.8);
    }
  };
  // the trunk: out over the water to the right, then up
  const T = [[0, 0, 0], [0.05, 0.08, 0.03], [0.13, 0.13, 0.06], [0.22, 0.16, 0.08], [0.29, 0.23, 0.08]].map(([x, y, z]) => base.clone().add(V(x * K, y * K, z * K)));
  tube(G, T, [0.017, 0.014, 0.012, 0.0105, 0.009].map(r => r * K), 6, bark, { birth: [0.22, 0.36] });
  for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1]; ribbon(G, [a.clone().add(V(0, 0.017 * K, 0)), b.clone().add(V(0, 0.014 * K, 0))], [0.016 * K, 0.013 * K], up, CELL.solid, snow, { birth: [0.24 + 0.035 * i, 0.27 + 0.035 * i] }); }
  for (let i = 0; i < 9; i++) { const s = R(), j = Math.min(3, Math.floor(s * 4)), p = V().lerpVectors(T[j], T[j + 1], s * 4 - j).add(V(0, (R() - 0.3) * 0.01, 0.014 * K)), r = 0.005 + 0.004 * R(); ribbon(G, [p.clone().add(V(-r, 0, 0)), p.clone().add(V(r, 0, 0))], r, V(0, 0, 1), CELL.blot, c('#241c14', 0.1), { v: [0.25, 0.75], birth: [0.3, 0.3] }); }
  const top = T[T.length - 1];
  bough(top, V(0.5, 0.8, 0.15), 0.26 * K, 0.0085 * K, 4, 0.36, 0.58);
  bough(T[3], V(0.9, 0.25, 0.35), 0.28 * K, 0.008 * K, 3, 0.34, 0.56);
  bough(T[2], V(-0.2, 0.9, -0.1), 0.22 * K, 0.007 * K, 3, 0.33, 0.52);
  bough(T[1], V(-0.7, 0.45, 0.3), 0.17 * K, 0.0062 * K, 2, 0.3, 0.47);
  for (const [x, z] of [[-0.08, 0.05], [0.07, 0.07], [-0.02, -0.08]]) tube(G, [base.clone().add(V(0, 0.016, 0)), base.clone().add(V(x * 0.6 * K, 0.012, z * 0.6 * K)), base.clone().add(V(x * 1.2 * K, 0.0, z * 1.2 * K))], [0.009, 0.005, 0.0025], 4, bark, { birth: [0.2, 0.25] });
}

// Dai Kui's gate: two posts, a lintel under a little roof of snow, a closed gate of brushwood, a fence of sticks to
// either side, two snowed steps down to the water; and dry reeds at the water's edge on both banks.
function gateGeo(G, c, R) {
  const K = GS, wood = c('#3f3226', 0.12), stick = c('#5b4a36', 0.15), snow = c('#e4dbc7', 0.08), thatch = c('#4a3c2b', 0.15), stone = c('#6c5d48', 0.15), reed = c('#5b4a33', 0.2), ink = c('#2a2119', 0.1);
  const f = V(GATE_F[0], 0, GATE_F[1]).normalize(), s = V(f.z, 0, -f.x), g0 = V(GATE[0], bankH(GATE[0], GATE[1]) - 0.008, GATE[1]);
  const P = (x, y, z) => V(g0.x + (s.x * x + f.x * z) * K, g0.y + y * K, g0.z + (s.z * x + f.z * z) * K);
  const b = 0.5;                                              // (drawn after the banks and the tree have begun)
  // posts and lintel
  for (const x of [-0.075, 0.075]) { tube(G, [P(x, -0.01, 0), P(x + 0.002, 0.16, 0), P(x, 0.3, 0)], [0.0085 * K, 0.0075 * K, 0.007 * K], 5, wood, { birth: [b, b + 0.08] }); }
  tube(G, [P(-0.1, 0.272, 0), P(0.1, 0.276, 0)], 0.0065 * K, 5, wood, { birth: [b + 0.07, b + 0.11] });
  // the little roof: thatch under a lid of snow, an ink line along each eave
  const roof = (z0, col, lift, k = 1) => { const A = P(-0.125 * k, 0.335 + lift, 0), B = P(0.125 * k, 0.335 + lift, 0), C = P(0.13 * k, 0.282 + lift, z0), D = P(-0.13 * k, 0.282 + lift, z0), n = V().subVectors(B, A).cross(V().subVectors(D, A)).normalize(); if (n.y < 0) n.negate(); for (const p of [A, B, C, A, C, D]) G.vert(p, n, col, 0.0625, 0.75, 0, b + 0.14); };
  roof(0.075, thatch, 0); roof(-0.075, thatch, 0); roof(0.07, snow, 0.008, 0.97); roof(-0.07, snow, 0.008, 0.97);
  for (const z of [0.075, -0.075]) tube(G, [P(-0.13, 0.282, z), P(0.13, 0.282, z)], 0.0035 * K, 4, ink, { birth: [b + 0.14, b + 0.17] });
  tube(G, [P(-0.125, 0.344, 0), P(0.125, 0.344, 0)], 0.004 * K, 4, snow, { birth: [b + 0.15, b + 0.17] });
  // the gate itself: closed, sticks of brushwood bound on two rails, snow on the rails
  for (let i = 0; i <= 11; i++) { const x = -0.064 + i * 0.0116 + (R() - 0.5) * 0.003, h = 0.22 + 0.025 * R(); tube(G, [P(x, 0.012, 0.004), P(x + (R() - 0.5) * 0.006, h, 0.004)], [0.0032 * K, 0.0022 * K], 4, stick, { birth: [b + 0.08 + 0.01 * i, b + 0.12 + 0.01 * i] }); }
  for (const y of [0.06, 0.18]) { tube(G, [P(-0.068, y, 0.008), P(0.068, y + 0.004, 0.008)], 0.003 * K, 4, wood, { birth: [b + 0.17, b + 0.2] }); ribbon(G, [P(-0.066, y + 0.004, 0.008), P(0.066, y + 0.008, 0.008)], 0.0034 * K, V(0, 1, 0), CELL.solid, snow, { birth: [b + 0.2, b + 0.21] }); }
  // the fence, both ways: back to the wall on the left of the gate, and away round the bank on its right
  const fence = (pts, b0) => {
    const cv = curve(pts), Lc = cv.getLength(), n = Math.floor(Lc / 0.03), q = V();
    for (let i = 0; i <= n; i++) {
      cv.getPointAt(i / n, q); const h0 = bankH(q.x, q.z) - 0.008, h = (0.15 + 0.035 * R()) * K;
      tube(G, [V(q.x, h0, q.z), V(q.x + (R() - 0.5) * 0.01, h0 + h, q.z + (R() - 0.5) * 0.01)], [0.0042, 0.003], 4, stick, { birth: [b0 + 0.1 * i / n, b0 + 0.04 + 0.1 * i / n] });
    }
    for (const y of [0.05, 0.13]) {
      const rail = []; for (let i = 0; i <= 14; i++) { cv.getPointAt(i / 14, q); rail.push(V(q.x, bankH(q.x, q.z) - 0.008 + y * K, q.z)); }
      tube(G, rail, 0.004, 4, wood, { birth: [b0 + 0.08, b0 + 0.16] });
      if (y > 0.1) ribbon(G, rail.map(p => p.clone().add(V(0, 0.004, 0))), 0.005, V(0, 1, 0), CELL.solid, snow, { birth: [b0 + 0.14, b0 + 0.18] });
    }
  };
  const L0 = P(-0.085, 0, 0), R0 = P(0.085, 0, 0);
  fence([[L0.x, L0.z], [GATE[0] - 0.13, 0.15], [GATE[0] - 0.17, 0.03], [GATE[0] - 0.19, -0.12]], b + 0.06);
  fence([[R0.x, R0.z], [GATE[0] + 0.19, 0.44], [GATE[0] + 0.33, 0.53], [GATE[0] + 0.52, 0.58]], b + 0.06);
  // two steps down to the water, in front of the gate: a lid of snow on each, the stone under it, an ink line round
  const step = (z, y, w, d, hgt, bb) => {
    const cen = P(0, y, z), M = new THREE.Matrix4().makeRotationY(Math.atan2(f.x, f.z)).setPosition(cen);
    loft(G, [{ z: -d, rx: w * 0.85, ry: hgt * 0.6, rb: hgt }, { z: -d * 0.4, rx: w, ry: hgt, rb: hgt }, { z: d * 0.4, rx: w, ry: hgt, rb: hgt }, { z: d, rx: w * 0.85, ry: hgt * 0.6, rb: hgt }].map(q => ({ z: q.z * K, rx: q.rx * K, ry: q.ry * K, rb: q.rb * K })), 9,
      (p, n, into) => into.copy(stone).lerp(snow, sm((n.y - 0.35) * 2.5)), { M, hull: 0.003, birth: bb, seed: 3 + z * 10, cap: 0.6 });
  };
  step(0.1, 0.012, 0.075, 0.03, 0.02, b + 0.12); step(0.175, -0.012, 0.07, 0.035, 0.018, b + 0.15);
  // dry reeds, a tuft or two at the water's edge, as at the foot of his cliffs
  const tuft = (u, o, n, h, bb) => {
    const y0 = bankH(u, o) - 0.006;
    for (let i = 0; i < n; i++) { const a = (i / n - 0.5) * 2.2 + (R() - 0.5) * 0.4, l = h * (0.6 + 0.5 * R()), tip = V(u + Math.sin(a) * l * 0.55, y0 + Math.cos(a * 0.7) * l, o + (R() - 0.3) * l * 0.45); stroke(G, V(u + (R() - 0.5) * 0.014, y0, o), tip, 0.008, V(0, 0, 1), reed.clone().lerp(ink, R() * 0.6), { birth: [bb, bb + 0.06], bow: V((R() - 0.5) * 0.03, 0.015, 0) }); }
  };
  tuft(0.96, 0.5, 11, 0.13, b + 0.2); tuft(1.38, 0.64, 9, 0.11, b + 0.22); tuft(-0.86, 0.47, 11, 0.12, 0.48); tuft(-1.3, 0.6, 9, 0.1, 0.5); tuft(-0.95, 0.14, 7, 0.09, 0.46);
}

// The boat: a long low hull, its ends lifted, its strakes in ink, a deck of planks across, a mat awning over the middle
// in his hatching, with snow on it.
function boatGeo(c, R) {
  const G = new Ink(), side = c('#6a5640', 0.12), deck = c('#8c7556', 0.12), plank = c('#2e251b', 0.1), mat = c('#a99067', 0.15), matIn = c('#3a2f22', 0.1), snow = c('#e4dbc6', 0.08), rib = c('#2f261c', 0.1);
  const secs = [[-0.38, 0.05, 0.026, 0.01, 0.03], [-0.34, 0.027, 0.056, 0.02, 0.05], [-0.22, 0.012, 0.076, 0.026, 0.062], [0, 0.008, 0.084, 0.028, 0.066], [0.2, 0.012, 0.077, 0.027, 0.062], [0.32, 0.026, 0.058, 0.022, 0.05], [0.38, 0.052, 0.03, 0.012, 0.034]]
    .map(([z, y, rx, ry, rb]) => ({ z, y, rx, ry, rb }));
  loft(G, secs, 14, (p, n, into) => into.copy(side).lerp(deck, sm((n.y - 0.55) * 3)), { hull: 0.0036, seed: 2, cap: 0.5 });
  // the planks of its sides: long brush lines from stem to stern, following the turn of the hull, broken here and there
  const at = (z, th) => { for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1]; if (z <= b.z) { const k = (z - a.z) / (b.z - a.z), rx = lerp(a.rx, b.rx, k), y = lerp(a.y, b.y, k), rb = lerp(a.rb, b.rb, k), ry = lerp(a.ry, b.ry, k); return [rx, y, th < 0 ? rb : ry]; } } return [0.03, 0.05, 0.03]; };
  for (const sd of [-1, 1]) for (const th of [-0.1, 0.22, 0.52]) {      // (the hull under the floor is never seen: these are the strakes above it)
    const pts = [], ws = []; let piece = 0;
    const flush = () => { if (pts.length > 2) ribbon(G, pts.slice(), ws.slice(), V(sd * Math.cos(th), Math.sin(th), 0).normalize(), CELL.solid, plank, { lift: 0.0012 }); pts.length = 0; ws.length = 0; };
    for (let z = -0.36; z <= 0.361; z += 0.024) {
      const [rx, y, rr] = at(z, th), q = V(sd * rx * Math.cos(th) * 1.03, y + rr * Math.sin(th) * 1.03, z);
      if (R() < 0.07 && pts.length > 3) { flush(); continue; }      // (the brush lifts)
      pts.push(q); ws.push(0.0016 + 0.0008 * Math.sin(z * 37 + th * 5 + sd)); piece++;
    }
    flush();
  }
  // the planks of the deck, across it, and the gunwales
  const deckY = z => { for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1]; if (z <= b.z) { const k = (z - a.z) / (b.z - a.z); return lerp(a.y + a.ry, b.y + b.ry, k); } } return 0.04; };
  const halfW = z => { for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1]; if (z <= b.z) return lerp(a.rx, b.rx, (z - a.z) / (b.z - a.z)); } return 0.03; };
  for (let z = -0.33; z < 0.34; z += 0.045) { if (z > -0.13 && z < 0.12) continue; const w = halfW(z) * 0.92, y = deckY(z) + 0.0015; ribbon(G, [V(-w, y, z), V(w, y, z + 0.002)], 0.0022, V(0, 1, 0), CELL.solid, plank); }
  for (const sd of [-1, 1]) { const pts = []; for (let z = -0.36; z <= 0.365; z += 0.06) pts.push(V(sd * halfW(z) * 0.98, deckY(z) - 0.002, z)); tube(G, pts, 0.0035, 4, rib); }
  // the awning: a half round of woven mat on hoops, dark inside, snow along its crown
  const Z0 = -0.12, Z1 = 0.13, RA = 0.083, YA = 0.032, NA = 12, NZ = 6;
  const shell = (r, col, out) => {
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NA; i++) {
      const z0 = Z0 + (Z1 - Z0) * j / NZ, z1 = Z0 + (Z1 - Z0) * (j + 1) / NZ, a0 = Math.PI * i / NA, a1 = Math.PI * (i + 1) / NA;
      const p = (a, z) => V(Math.cos(a) * r, YA + Math.sin(a) * r * 1.05, z), n = a => V(Math.cos(a) * out, Math.sin(a) * out, 0);
      const quad = [[a0, z0], [a1, z0], [a1, z1], [a0, z0], [a1, z1], [a0, z1]]; if (out < 0) quad.reverse();
      for (const [a, z] of quad) G.vert(p(a, z), n(a), col, 0.0625, 0.75, 0, -1);
    }
  };
  shell(RA, mat, 1); shell(RA - 0.004, matIn, -1);
  for (let j = 0; j <= 5; j++) { const z = Z0 + (Z1 - Z0) * j / 5, pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pts.push(V(Math.cos(a) * (RA + 0.002), YA + Math.sin(a) * (RA + 0.002) * 1.05, z)); } tube(G, pts, j === 0 || j === 5 ? 0.0032 : 0.0018, 4, rib); }
  // the weave, in his hatching: small squares of short parallel strokes, each square laid the other way to the next,
  // as the mat's plaiting is drawn in the picture
  const HA = 14, HZ = 9, hatch = rib.clone().lerp(mat, 0.3);
  for (let i = 0; i < HA; i++) for (let j = 0; j < HZ; j++) {
    const a0 = 0.08 + (Math.PI - 0.16) * i / HA, a1 = 0.08 + (Math.PI - 0.16) * (i + 1) / HA, z0 = Z0 + 0.004 + (Z1 - Z0 - 0.008) * j / HZ, z1 = Z0 + 0.004 + (Z1 - Z0 - 0.008) * (j + 1) / HZ, r = RA + 0.0016;
    const P = (a, z) => V(Math.cos(a) * r, YA + Math.sin(a) * r * 1.05, z), along = (i + j) % 2 === 0;
    for (let k = 0; k < 3; k++) {
      const f = (k + 0.5) / 3, jit = (R() - 0.5) * 0.15, am = lerp(a0, a1, f), zm = lerp(z0, z1, f);
      const A = along ? P(lerp(a0, a1, 0.1 + jit * 0.3), zm) : P(am, lerp(z0, z1, 0.1 + jit * 0.3)), B = along ? P(lerp(a0, a1, 0.9 + jit * 0.3), zm) : P(am, lerp(z0, z1, 0.9 + jit * 0.3));
      const mid = along ? am : (a0 + a1) / 2;
      stroke(G, A, B, 0.0028, V(Math.cos(mid), Math.sin(mid), 0), hatch.clone().multiplyScalar(0.85 + 0.3 * R()));
    }
  }
  // the snow on its crown: soft lumps along the top
  for (let i = 0; i < 9; i++) { const z = Z0 + 0.012 + (Z1 - Z0 - 0.024) * (i + 0.5 * R()) / 9, a = Math.PI / 2 + (R() - 0.5) * 0.5, r = RA + 0.004, p = V(Math.cos(a) * r, YA + Math.sin(a) * r * 1.05, z), w = 0.018 + 0.01 * R(); ribbon(G, [p.clone().add(V(-w, 0, 0)), p.clone().add(V(w, 0, 0))], w * 0.75, V(Math.cos(a), Math.sin(a), 0), CELL.blot, snow, { v: [0.2, 0.8] }); }
  // the stern post the sweep turns on
  tube(G, [V(PIN.x, 0.035, PIN.z), V(PIN.x, PIN.y, PIN.z)], 0.004, 4, rib);
  return G.drawnIn().geo();
}

// A form stood up: loft's rings go round z, so this turns them to go round y (secs' z is the height).
const UPRIGHT = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
const upright = (x, y, z, yaw = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(UPRIGHT);

// The boatman: standing in a lunge, facing the bow (+z), the left foot forward, the way a man stands to work a sweep.
// Bare shins under pale trousers rolled to the knee; a straw coat from the shoulders to the knee, four tiers of strokes
// of straw over a dark core, closed but for a little at the front; a broad straw hat; the face a plane of warm wash
// under the brim, the far side lost, a short dark beard. About seven heads to the crown, under the hat.
function boatmanGeo(c, R) {
  const G = new Ink(), core = c('#4a3b29', 0.1), trou = c('#c9b896', 0.12), skin = c('#b98e68', 0.15), straw = c('#8f774c', 0.15), straw2 = c('#a99163', 0.15), straw3 = c('#6a5638', 0.15), ink = c('#2b2219', 0.1), hat = c('#a58c5c', 0.15);
  // legs: shins bare, the trousers rolled above the knee; the feet set apart, the left forward
  for (const [x, z, bend] of [[0.015, 0.026, 0.01], [-0.015, -0.022, -0.006]]) {
    const ankle = V(x, 0.009, z), knee = V(x * 1.05, 0.058, z * 0.45 + bend), hip = V(x * 0.75, 0.108, 0);
    tube(G, [ankle, ankle.clone().lerp(knee, 0.5).add(V(0, 0, 0.002)), knee], [0.0048, 0.0062, 0.0066], 6, skin);
    tube(G, [knee.clone().lerp(ankle, 0.12), knee, knee.clone().lerp(hip, 0.5), hip], [0.0085, 0.0095, 0.011, 0.012], 7, trou);
    loft(G, [{ z: -0.011, rx: 0.0062, ry: 0.0035, rb: 0.004 }, { z: 0.0, rx: 0.0072, ry: 0.0045, rb: 0.0045 }, { z: 0.017, rx: 0.0058, ry: 0.0028, rb: 0.003 }], 6,
      (p, n, into) => into.copy(skin).multiplyScalar(0.78 + 0.25 * Math.max(0, n.y)), { M: new THREE.Matrix4().makeTranslation(x, 0.004, z + 0.004), hull: 0.0012, gap: 0.2 });
  }
  // the core of the body, under the coat; the neck
  loft(G, [{ z: 0.098, rx: 0.019, ry: 0.015 }, { z: 0.125, rx: 0.02, ry: 0.016 }, { z: 0.152, rx: 0.022, ry: 0.017 }, { z: 0.17, rx: 0.018, ry: 0.014 }, { z: 0.18, rx: 0.0075, ry: 0.0075 }, { z: 0.19, rx: 0.0065, ry: 0.0065 }], 10,
    (p, n, into) => into.copy(p.y > 0.177 ? skin : core), { M: upright(0, 0, -0.002) });
  // the coat's own form under the straw, with his contour round it: the line shows where the straw does not cover it
  loft(G, [{ z: 0.072, rx: 0.044, ry: 0.04 }, { z: 0.1, rx: 0.039, ry: 0.034 }, { z: 0.138, rx: 0.033, ry: 0.028 }, { z: 0.168, rx: 0.027, ry: 0.023 }, { z: 0.184, rx: 0.013, ry: 0.012 }], 12,
    (p, n, into) => into.copy(straw3).lerp(straw, 0.35), { M: upright(0, 0, -0.003), hull: 0.0032, gap: 0.15, seed: 5 });
  // the straw coat: tiers of strokes hanging from rings round the body, each a little longer and fuller than the last
  const tiers = [[0.183, 0.011, 0.034, 30, 0.0], [0.17, 0.02, 0.05, 38, 0.15], [0.146, 0.026, 0.056, 40, 0.3], [0.12, 0.03, 0.052, 40, 0.34]];
  tiers.forEach(([y, r, len, n, gapF]) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (R() - 0.5) * 0.18, front = Math.cos(a);           // (a = 0 is the front, +z)
      if (front > 1 - gapF * 0.18) continue;                                     // (the coat parts a little at the front, low down)
      const dx = Math.sin(a), dz = Math.cos(a), l = len * (0.8 + 0.4 * R()), flare = 0.013 + 0.01 * R();
      const p0 = V(dx * r * 0.8, y + 0.004, dz * r * 0.8 - 0.002), p1 = V(dx * (r + flare), y - l, dz * (r + flare * 0.8) - 0.003);
      const k = R(), col = k < 0.3 ? ink.clone().lerp(straw3, 0.25) : k < 0.5 ? straw3.clone() : k < 0.78 ? straw.clone() : straw2.clone();
      stroke(G, p0, p1, 0.013 + 0.008 * R(), V(dx, 0.2, dz).normalize(), col.multiplyScalar(0.9 + 0.2 * R()), { bow: V(dx * 0.005, 0.002, dz * 0.005) });
    }
  });
  // the head: a small round; lit on the cheek towards the bow, its far side and the brow lost in the brim's shadow
  loft(G, [{ z: 0.186, rx: 0.0078, ry: 0.0078 }, { z: 0.193, rx: 0.0118, ry: 0.012, rb: 0.0125 }, { z: 0.204, rx: 0.0124, ry: 0.0128, rb: 0.0132 }, { z: 0.214, rx: 0.0108, ry: 0.0112 }, { z: 0.221, rx: 0.0062, ry: 0.0062 }], 10,
    (p, n, into) => { const lit = clamp01(n.z * 0.8 + n.x * 0.25 + 0.35); into.copy(skin).multiplyScalar((0.62 + 0.42 * lit) * (p.y > 0.203 ? 0.6 : p.y > 0.198 && n.z > 0.4 ? 0.8 : 1)); }, { M: upright(0, 0, 0.002), hull: 0.0018, gap: 0.3, seed: 9 });
  // a short dark beard at the jaw: a soft wash, darker at its edge
  loft(G, [{ z: 0.184, rx: 0.004, ry: 0.003, rb: 0.004 }, { z: 0.188, rx: 0.0085, ry: 0.005, rb: 0.0085 }, { z: 0.194, rx: 0.0098, ry: 0.005, rb: 0.0072 }], 9, (p, n, into) => into.copy(straw3).lerp(ink, 0.45).multiplyScalar(0.9 + 0.2 * Math.max(0, n.z)), { M: upright(0, 0, 0.005) });
  // the hat: a broad shallow cone of straw, an ink line round its brim, strokes from the crown
  loft(G, [{ z: 0.213, rx: 0.054, ry: 0.054 }, { z: 0.218, rx: 0.046, ry: 0.046 }, { z: 0.227, rx: 0.029, ry: 0.029 }, { z: 0.236, rx: 0.012, ry: 0.012 }, { z: 0.241, rx: 0.003, ry: 0.003 }], 16,
    (p, n, into) => into.copy(hat).multiplyScalar(n.y > 0 ? 0.95 + 0.1 * Math.sin(Math.atan2(p.x, p.z) * 9) : 0.5), { M: upright(0, 0, 0.004), hull: 0.0032, seed: 4, cap: 0.2 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, p0 = V(Math.sin(a) * 0.006, 0.2395, Math.cos(a) * 0.006 + 0.004), p1 = V(Math.sin(a) * 0.052, 0.2148, Math.cos(a) * 0.052 + 0.004); stroke(G, p0, p1, 0.0034, V(Math.sin(a) * 0.3, 1, Math.cos(a) * 0.3).normalize(), ink.clone().lerp(hat, 0.35)); }
  return G.drawnIn().geo();
}
// His arms, from the shoulders (the part's origin) forward and down to the crosspiece of the sweep, the hands on it
// side by side: straw over the upper arms, the dark sleeve under it, the hands bare.
function armsGeo(c, R) {
  const G = new Ink(), sleeve = c('#5a4832', 0.15), straw = c('#8f774c', 0.15), straw3 = c('#6a5638', 0.15), skin = c('#b98e68', 0.15);
  for (const sd of [-1, 1]) {
    const sh = V(sd * 0.022, -0.002, -0.002), el = V(sd * 0.027 + 0.008, -0.044, 0.016), hd = V(0.03 + sd * 0.009, -0.05, 0.06);
    tube(G, [sh, sh.clone().lerp(el, 0.5).add(V(sd * 0.003, 0, 0)), el], [0.0078, 0.0072, 0.0064], 6, sleeve);
    tube(G, [el, el.clone().lerp(hd, 0.5), hd.clone().add(V(0, 0, -0.006))], [0.0062, 0.0055, 0.0046], 6, sleeve.clone().multiplyScalar(0.9));
    loft(G, [{ z: -0.005, rx: 0.0044, ry: 0.0042 }, { z: 0.002, rx: 0.0054, ry: 0.0048 }, { z: 0.008, rx: 0.0038, ry: 0.0034 }], 6, (p, n, into) => into.copy(skin).multiplyScalar(0.8 + 0.25 * Math.max(0, n.y)), { M: new THREE.Matrix4().makeTranslation(hd.x, hd.y, hd.z), hull: 0.001 });
    for (let i = 0; i < 7; i++) { const s = 0.1 + 0.12 * i, p = sh.clone().lerp(el, s).add(V(0, 0.004, 0)), q = p.clone().add(V(sd * (0.006 + 0.004 * R()), -0.017 - 0.006 * R(), 0.004)); stroke(G, p, q, 0.011, V(sd, 0.25, 0.2).normalize(), (i % 3 ? straw : straw3).clone().multiplyScalar(0.9 + 0.2 * R())); }
  }
  return G.drawnIn().geo();
}
// The sweep: from its crosspiece, forward and up by his hands, over the pin, back and down into the water.
function sweepGeo(c) {
  const G = new Ink(), wood = c('#5c4932', 0.12), dark = c('#2c231a', 0.1);
  const h = V(-0.008, 0.084, 0.165), p = V(0, 0, 0), r = V(0.0, -0.075, -0.24), tip = V(0.0, -0.105, -0.36);
  tube(G, [h, h.clone().lerp(p, 0.5), p, r], [0.0042, 0.0045, 0.0048, 0.0045], 5, wood);
  ribbon(G, [r, r.clone().lerp(tip, 0.5), tip], [0.01, 0.016, 0.014], V(1, 0, 0), CELL.solid, dark);
  tube(G, [h.clone().add(V(-0.022, 0, 0)), h.clone().add(V(0.022, 0, 0))], 0.0035, 4, dark);       // (the crosspiece he holds)
  return G.drawnIn().geo();
}
// The gentleman: seated, huddled in a pale robe against the cold, his arms folded in his big sleeves across his knees.
// The robe a thin wash with his contour round it; its folds a few brush lines that swell and break; the blue hood's
// cape over his shoulders, with its own contour.
function gentGeo(c, R) {
  const G = new Ink(), robe = c('#d4c9b0', 0.1), robe2 = c('#a89a7e', 0.12), ink = c('#2a2219', 0.1), blue = c('#7aa2b4', 0.15), blue2 = c('#4f7486', 0.15);
  const shade = (p, n, into, base, dark) => into.copy(base).lerp(dark, 0.45 * clamp01(-n.z * 0.7 + 0.25 - n.y * 0.25 + 0.2 * Math.max(0, -n.x)));
  // (upright, a section's ry is its back and rb its front: the knees forward, the back rounded)
  const RS = [{ z: 0.0, rx: 0.046, ry: 0.03, rb: 0.052 }, { z: 0.018, rx: 0.05, ry: 0.034, rb: 0.058 }, { z: 0.04, rx: 0.047, ry: 0.034, rb: 0.05 }, { z: 0.062, rx: 0.04, ry: 0.032, rb: 0.033 }, { z: 0.078, rx: 0.031, ry: 0.025, rb: 0.025 }, { z: 0.09, rx: 0.016, ry: 0.014, rb: 0.014 }];
  // a point on the robe at angle a round him (0: his front) and height y, a hair out from it, for its lines
  const on = (a, y, out = 1.03) => { let i = 0; while (i < RS.length - 2 && y > RS[i + 1].z) i++; const A = RS[i], B = RS[i + 1], k = clamp01((y - A.z) / (B.z - A.z)), rx = lerp(A.rx, B.rx, k), f = Math.cos(a) > 0 ? lerp(A.rb, B.rb, k) : lerp(A.ry, B.ry, k); return V(Math.sin(a) * rx * out, y, Math.cos(a) * f * out + 0.006); };
  loft(G, RS, 16,
    (p, n, into) => shade(p, n, into, robe, robe2), { M: upright(0, 0, 0.006), hull: 0.0034, gap: 0.2, seed: 7 });
  // the sleeves, folded across in front: one broad flat fold of cloth across the knees, cut off square at each end
  // where the sleeve opens, a little lower on one side; a line along its underside
  const SLV = new THREE.Matrix4().makeTranslation(0, 0.046, 0.047).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationX(0.1));
  loft(G, [{ z: -0.03, rx: 0.0115, ry: 0.0085 }, { z: -0.019, rx: 0.0135, ry: 0.0098 }, { z: 0.0, rx: 0.014, ry: 0.0102 }, { z: 0.019, rx: 0.0135, ry: 0.0098 }, { z: 0.03, rx: 0.0115, ry: 0.0085 }], 10,
    (p, n, into) => into.copy(robe).lerp(robe2, 0.2 + 0.55 * clamp01(-n.y * 0.8 + 0.1)), { M: SLV, hull: 0.003, gap: 0.2, seed: 12, cap: 0.12 });
  ribbon(G, [-0.028, -0.013, 0.0, 0.013, 0.028].map(x => V(x, 0.0335 - 0.001 * Math.cos(x * 50), 0.0555 - 0.003 * (x / 0.028) ** 2)), [0.001, 0.0024, 0.0028, 0.0024, 0.001], V(0, 0.2, 1).normalize(), CELL.solid, ink, { lift: 0.001 });
  // the hood's cape over his shoulders
  loft(G, [{ z: 0.058, rx: 0.043, ry: 0.037, rb: 0.03 }, { z: 0.07, rx: 0.04, ry: 0.033, rb: 0.028 }, { z: 0.083, rx: 0.029, ry: 0.025, rb: 0.022 }, { z: 0.092, rx: 0.016, ry: 0.014 }], 16,
    (p, n, into) => shade(p, n, into, blue, blue2), { M: upright(0, 0, -0.002), hull: 0.003, gap: 0.2, seed: 8 });
  // the cape falls from the hood in a few broad blue folds over the shoulders, so its edge is broken too
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2 + (R() - 0.5) * 0.3, y0 = 0.09; if (Math.cos(a) > 0.35) continue;      // (not down his front)
    const y1 = 0.058 + 0.006 * R(), r0 = 0.018, r1 = 0.042 + 0.004 * R();
    const at = (r, y) => V(Math.sin(a) * r, y, Math.cos(a) * r * (Math.cos(a) > 0 ? 0.78 : 0.9) - 0.002);
    ribbon(G, [at(r0, y0), at((r0 + r1) / 2 + 0.004, (y0 + y1) / 2 + 0.002), at(r1, y1)], [0.012, 0.02, 0.022], V(Math.sin(a), 0.6, Math.cos(a)).normalize(), CELL.solid, blue.clone().lerp(blue2, 0.7 * clamp01(-Math.cos(a) * 0.8 + 0.2)).multiplyScalar(0.96 + 0.08 * R()), { lift: 0.0012 });
  }
  // the folds, as he draws them: a few long brush lines that swell and thin, from the shoulders down over the knees
  // and round to the hem; and the hem itself, a line that rises and falls where the cloth lies on the deck
  for (const [a0, a1, y0, y1] of [[-0.95, -1.25, 0.066, 0.006], [-0.42, -0.62, 0.034, 0.004], [0.3, 0.46, 0.033, 0.006], [0.9, 1.15, 0.064, 0.008], [1.55, 1.8, 0.07, 0.012], [-1.75, -1.95, 0.07, 0.014], [2.35, 2.6, 0.074, 0.01], [-2.5, -2.75, 0.072, 0.01], [3.1, 3.05, 0.078, 0.016]]) {
    const pts = [0, 0.33, 0.66, 1].map(f => on(lerp(a0, a1, f), lerp(y0, y1, f) + 0.004 * Math.sin(f * 3.0)));
    ribbon(G, pts, [0.0008, 0.0026, 0.002, 0.0006], pts[1].clone().setY(0).normalize(), CELL.solid, ink, { lift: 0.0006 });
  }
  for (const sd of [-1, 1]) { const pts = [0, 0.25, 0.5, 0.75, 1].map(f => on(sd * f * 1.9, 0.004 + 0.003 * Math.sin(f * 9 + sd))); ribbon(G, pts, [0.002, 0.0026, 0.0018, 0.0024, 0.0008], V(0, 0.2, 1).normalize(), CELL.solid, ink, { lift: 0.0006 }); }
  return G.drawnIn().geo();
}
// His head in its blue hood. The face is planes of warm wash: lit on the cheek and the brow's ridge towards us, the
// hollow under the brow and the side of the nose in a darker wash, the far side lost in the hood's shadow; nothing
// drawn on it. The hood round it, its edge a thin broken line.
function headGeo(c, R) {
  const G = new Ink(), skin = c('#cba47e', 0.12), blue = c('#7aa2b4', 0.15), blue2 = c('#4b6f80', 0.15), ink = c('#2c2419', 0.1);
  loft(G, [{ z: -0.002, rx: 0.0078, ry: 0.0078 }, { z: 0.006, rx: 0.0112, ry: 0.0118, rb: 0.0122 }, { z: 0.016, rx: 0.0122, ry: 0.0126, rb: 0.0134 }, { z: 0.026, rx: 0.0108, ry: 0.011, rb: 0.0112 }, { z: 0.033, rx: 0.005, ry: 0.005 }], 12,
    (p, n, into) => {
      const lit = clamp01(n.z * 0.85 + n.x * 0.3 + 0.3), front = n.z > 0.45;
      let k = 0.55 + 0.5 * lit;
      if (n.x < -0.25) k *= 0.8;                                                      // (the far side, going into the hood)
      if (p.y > 0.0225) k *= 0.7;                                                     // (the brow, under the hood's edge)
      else if (front && p.y > 0.0158 && p.y < 0.0212) k *= 0.52 + 0.14 * Math.abs(p.x) / 0.012;      // (the eyes: a band of shadow under the brow, deepest in by the nose)
      else if (front && p.y > 0.0095) k *= 1.12;                                      // (the cheek, catching the light)
      else if (front) k *= 0.88;                                                      // (under the cheekbone, to the chin)
      into.copy(skin).multiplyScalar(k);
    }, { M: upright(0, 0, 0.004), hull: 0.0016, gap: 0.35, seed: 11 });
  // the nose: a small plane, lit on one side
  loft(G, [{ z: 0.011, rx: 0.002, ry: 0.0018 }, { z: 0.015, rx: 0.0022, ry: 0.0022 }, { z: 0.02, rx: 0.0014, ry: 0.0012 }], 6, (p, n, into) => into.copy(skin).multiplyScalar(n.x > 0 ? 1.05 : 0.78), { M: upright(0, 0, 0.0158) });
  // the hood: a shell round the head, open at the face, in the azurite of the picture, shaded where it turns away; it
  // comes forward over the brow, so that the face is in its shade from the eyes up
  const NA = 16, NY = 8, H0 = -0.008, H1 = 0.046, OPEN = k => 0.9 - 0.38 * sm((k - 0.45) / 0.4);
  const rad = k => (0.0195 + 0.0045 * Math.sin(Math.PI * Math.min(1, k * 1.3))) * (k > 0.8 ? 1 - (k - 0.8) * 2.2 : 1);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) {
    const ang = (ai, yj) => { const A0 = OPEN(yj / NY); return A0 + (TAU - 2 * A0) * ai / NA; };
    const p = (ai, yj) => { const a = ang(ai, yj), r = rad(yj / NY); return V(Math.sin(a) * r, H0 + (H1 - H0) * yj / NY, Math.cos(a) * r * 1.05 - 0.002); };
    const n = (ai, yj) => { const a = ang(ai, yj); return V(Math.sin(a), 0.3 * (yj / NY - 0.4), Math.cos(a)).normalize(); };
    const col = (ai, yj) => blue.clone().lerp(blue2, 0.75 * clamp01(-Math.cos(ang(ai, yj)) * 0.8 + 0.15));
    for (const [a, y] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) G.vert(p(a, y), n(a, y), col(a, y), 0.0625, 0.75, 0, -1);
    // its contour: the same shell a little bigger and turned inside out, in ink (it shows only round its edge)
    for (const [a, y] of [[i, j], [i + 1, j + 1], [i + 1, j], [i, j], [i, j + 1], [i + 1, j + 1]]) { const nn = n(a, y); G.vert(p(a, y).addScaledVector(nn, 0.0026 * (0.75 + 0.35 * Math.sin(a * 1.9 + y * 2.3))), nn, ink, 0.0625, 0.75, 1, -1); }
  }
  // its inside, in shadow, where it frames the face
  for (let j = 0; j < NY; j++) for (const sd of [-1, 1]) {
    const a0 = sd > 0 ? OPEN(j / NY) : TAU - OPEN(j / NY), a1 = sd > 0 ? OPEN((j + 1) / NY) : TAU - OPEN((j + 1) / NY), r0 = rad(j / NY), r1 = rad((j + 1) / NY), y0 = H0 + (H1 - H0) * j / NY, y1 = H0 + (H1 - H0) * (j + 1) / NY;
    const P0 = V(Math.sin(a0) * r0, y0, Math.cos(a0) * r0 * 1.05 - 0.002), P1 = V(Math.sin(a1) * r1, y1, Math.cos(a1) * r1 * 1.05 - 0.002), Q0 = P0.clone().multiply(V(0.72, 1, 0.6)), Q1 = P1.clone().multiply(V(0.72, 1, 0.6)), nn = V(-sd, 0, 0.5).normalize(), dk = blue2.clone().multiplyScalar(0.6);
    for (const q of [P0, P1, Q1, P0, Q1, Q0]) G.vert(q, nn, dk, 0.0625, 0.75, 0, -1);
  }
  // the hood's edge round the face: a thin line, lost here and there
  const edge = []; for (let j = 0; j <= NY; j++) { const r = rad(j / NY) + 0.0006, A0 = OPEN(j / NY); edge.push(V(Math.sin(A0) * r, H0 + (H1 - H0) * j / NY, Math.cos(A0) * r * 1.05 - 0.0015)); }
  const all = [...edge.map(p => V(-p.x, p.y, p.z)).reverse(), ...edge.slice(1)];
  for (let i = 0; i < all.length - 1; i++) if (i % 5 !== 3) tube(G, [all[i], all[i + 1]], [0.0014 + 0.0005 * Math.sin(i * 1.7), 0.0014 + 0.0005 * Math.sin(i * 1.7 + 1.7)], 4, ink);
  return G.drawnIn().geo();
}

// ================================================================ the water and the snow: two instanced shaders
// The water. His water is the silk itself with level lines drawn over it, in bands: three or four fine wavy lines
// together, a gap, another band. So here: a few broad, very faint washes of the silk's own brown, separate strokes
// with gaps and ragged ends, that only soften the boards (never a sheet, never an edge to it); over them his lines in
// bands, each a brush line that is pressed in the middle, lifted at the ends and breaks here and there, drifting
// slowly with the water; and the boat's own lines, placed each frame.
function waterMesh(L, c, R) {
  const base = new THREE.PlaneGeometry(1, 1, 16, 1), n = NWASH + NF + NW;
  const aA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  aA.setUsage(THREE.DynamicDrawUsage); aB.setUsage(THREE.DynamicDrawUsage);
  const open = (u, o) => bankH(u, o) < 0.003 && bankH(u - 0.1, o) < 0.02 && bankH(u + 0.1, o) < 0.02;
  // the washes: broad and faint, laid level, more in the middle where the boat goes
  for (let i = 0; i < NWASH; i++) {
    let u = 0, o = 0; for (let k = 0; k < 30; k++) { u = (R() * 2 - 1) * 1.12; o = 0.06 + R() * 1.1; if (open(u, o)) break; }
    aA.setXYZW(i, u, o, 0.6 + 0.7 * R(), 0.11 + 0.1 * R());
    aB.setXYZW(i, (R() - 0.5) * 0.06, 0.5 + 0.2 * R(), R(), 2);
  }
  // his lines, in bands: thickest and darkest where the boat goes and close along the banks, where water meets land
  const near = (u, o) => { for (const [du, dd] of [[0.1, 0], [-0.1, 0], [0, 0.08], [0, -0.08], [0.18, 0.05], [-0.18, 0.05]]) if (bankH(u + du, o + dd) > 0.003) return 1; return 0; };
  const lane = o => Math.exp(-Math.pow((o - 0.76) / 0.22, 2));
  let i = NWASH;
  for (let k = 0; i < NWASH + NF && k < 6000; k++) {
    const u0 = (R() * 2 - 1) * 1.3, o0 = 0.04 + Math.pow(R(), 1.1) * 1.28; if (!open(u0, o0)) continue;
    const by = Math.min(1, lane(o0) * (1 - 0.4 * Math.abs(u0) / 1.3) + near(u0, o0));
    if (R() > (0.35 + 0.65 * by) * (1 - 0.35 * Math.abs(u0) / 1.3)) continue;
    const lines = 2 + Math.floor(R() * 3), gap = 0.03 + 0.015 * R(), len = 0.3 + 0.4 * R(), ang = (R() - 0.5) * 0.06, seed = R(), dark = 0.62 + 0.36 * by;
    for (let j = 0; j < lines && i < NWASH + NF; j++, i++) {
      aA.setXYZW(i, u0 + (R() - 0.5) * 0.08 + j * 0.02, o0 + j * gap, len * (0.7 + 0.45 * R()), 0.0068 + 0.0035 * R());
      aB.setXYZW(i, ang + (R() - 0.5) * 0.02, dark * (0.82 + 0.2 * R()), (seed + j * 0.137) % 1, 0);
    }
  }
  for (; i < n; i++) { aA.setXYZW(i, 0, 0, 0.1, 0.003); aB.setXYZW(i, 0, 0, R(), 1); }
  base.setAttribute('aA', aA); base.setAttribute('aB', aB);
  const u = {
    uTime: { value: 0 }, uSpread: { value: 0 }, uY: { value: L.y + 0.011 }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
    cInk: { value: c('#1d1711', 0.06) }, cSilk: { value: c('#8f826b', 0.06) }, uCalm: { value: 0 },
  };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aA; attribute vec4 aB; uniform float uTime, uSpread, uY, uCalm; uniform vec3 uO; uniform vec4 uAx;
varying float vS; varying float vQ; varying float vAl; varying float vSeed; varying float vKind;`)
      .replace('#include <project_vertex>', /* glsl */`
  float s = position.x + 0.5, q = position.y * 2.0, kind = aB.w;
  float u = aA.x, o = aA.y, al = aB.y;
  if (kind != 1.0) {
    // his lines drift slowly along with the water (the washes hardly); both are drawn out from the wall as it comes
    float sp = (kind > 1.5 ? 0.002 : 0.012) * (0.6 + 0.8 * aB.z) * (1.0 - 0.5 * uCalm);
    u = mod(u + uTime * sp + 1.4, 2.8) - 1.4;
    float edge = length(vec2(u / 1.38, (o - 0.05) / 1.3)) + 0.06 * sin(u * 7.0 + o * 5.0 + aB.z * 9.0);
    al *= 1.0 - smoothstep(kind > 1.5 ? 0.62 : 0.8, kind > 1.5 ? 0.92 : 1.0, edge);
    al *= clamp((uSpread * 1.45 - o) * 5.0 - s * 1.5 + 1.0, 0.0, 1.0);
  }
  float wsh = pow(max(sin(3.14159 * s), 0.0), 0.7);
  float wave = kind > 1.5 ? 0.0 : sin(s * 3.14159 * 2.2 + aB.z * 40.0 + (kind < 0.5 ? uTime * 0.7 * (1.0 - 0.5 * uCalm) : 0.0)) * (0.004 + 0.012 * aA.z);
  float across = position.y * aA.w * (kind > 1.5 ? 1.0 : 0.25 + 0.75 * wsh) + wave, along = position.x * aA.z;
  float ca = cos(aB.x), sa = sin(aB.x);
  float lu = u + along * ca - across * sa, lo = o + along * sa + across * ca;
  vec3 wp = vec3(uO.x + uAx.x * lu + uAx.z * lo, uY + 0.0004 * aB.z + (kind > 1.5 ? -0.002 : 0.0), uO.z + uAx.y * lu + uAx.w * lo);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vS = s; vQ = q; vAl = al; vSeed = aB.z; vKind = kind;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform vec3 cInk, cSilk; varying float vS; varying float vQ; varying float vAl; varying float vSeed; varying float vKind;`)
      .replace('#include <color_fragment>', /* glsl */`
  float a; vec3 col;
  if (vKind > 1.5) {
    // a wash: soft across, ragged along both edges and at the ends, uneven
    float rag = 0.62 + 0.2 * sin(vS * 17.0 + vSeed * 40.0) + 0.12 * sin(vS * 43.0 + vSeed * 13.0);
    a = vAl * (1.0 - smoothstep(rag * 0.45, rag, abs(vQ))) * smoothstep(0.0, 0.22 + 0.1 * sin(vQ * 5.0 + vSeed * 9.0), vS) * smoothstep(1.0, 0.75 + 0.1 * sin(vQ * 4.0 + vSeed * 7.0), vS);
    a *= 0.75 + 0.25 * sin(vS * 9.0 + vQ * 2.0 + vSeed * 20.0);
    // (a wash on silk is never even: it thins in streaks along the water, and the boards show through there)
    a *= 0.5 + 0.5 * smoothstep(-0.3, 0.6, sin(vQ * 7.0 + vSeed * 30.0 + 2.0 * sin(vS * 5.0 + vSeed * 11.0)));
    col = cSilk;
  } else {
    // a brush line: pressed in the middle, lifted at both ends, a little dry (it breaks here and there)
    float br = 1.0 - smoothstep(0.4, 1.0, abs(vQ));
    float dry = smoothstep(0.92, 0.72, 0.5 + 0.5 * sin(vS * 7.0 + vSeed * 31.0) + 0.3 * sin(vS * 19.0 + vSeed * 7.0));
    a = vAl * br * (0.5 + 0.5 * dry) * smoothstep(0.0, 0.1, vS) * smoothstep(1.0, 0.82, vS);
    col = cInk;
  }
  if (a < 0.008) discard;
  diffuseColor = vec4(col, a);`);
  };
  m.customProgramCacheKey = () => 'life13954water';
  const im = new THREE.InstancedMesh(base, m, n); im.frustumCulled = false; im.renderOrder = 6;
  L.add(im); im.u = u; im.aA = aA; im.aB = aB;
  return im;
}

function snowMesh(L, c, R) {
  const base = new THREE.PlaneGeometry(1, 1), aS = new THREE.InstancedBufferAttribute(new Float32Array(NSNOW * 4), 4), aT = new THREE.InstancedBufferAttribute(new Float32Array(NSNOW * 4), 4);
  for (let i = 0; i < NSNOW; i++) {
    const u = (R() * 2 - 1) * 1.4, o = 0.02 + Math.pow(R(), 0.9) * 1.35, top = 0.62 + 0.18 * R() + 0.15 * sm((Math.abs(u) - 0.75) / 0.4);
    aS.setXYZW(i, u, o, R(), 0.07 + 0.06 * R());
    aT.setXYZW(i, 0.011 + 0.012 * R() * R(), 0.02 + 0.03 * R(), R(), top);
  }
  base.setAttribute('aS', aS); base.setAttribute('aT', aT);
  const u = { uTime: { value: 0 }, uAmt: { value: 0 }, uSway: { value: 1 }, uY: { value: L.y }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, cSnow: { value: c('#ece5d4', 0.06) } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aS; attribute vec4 aT; uniform float uTime, uAmt, uSway, uY; uniform vec3 uO; uniform vec4 uAx;
varying vec2 vP; varying float vA; varying float vSeed;`)
      .replace('#include <project_vertex>', /* glsl */`
  float H = aT.w, fall = fract(aS.z + uTime * aS.w / H), y = H * (1.0 - fall);
  float sw = aT.y * uSway * sin(uTime * (0.5 + 0.6 * aT.z) + aT.z * 31.0), sw2 = aT.y * uSway * 0.6 * cos(uTime * (0.4 + 0.5 * aT.z) + aT.z * 17.0);
  float u = aS.x + sw, o = aS.y + sw2;
  vec3 wp = vec3(uO.x + uAx.x * u + uAx.z * o, uY + y, uO.z + uAx.y * u + uAx.w * o);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  mvPosition.xy += position.xy * aT.x;
  gl_Position = projectionMatrix * mvPosition;
  vP = position.xy * 2.0; vSeed = aT.z;
  // out of the dark at the top; melting into the water at the foot; and only as many as the snow has begun
  vA = smoothstep(0.0, 0.14, fall) * smoothstep(0.0, 0.035, y) * clamp((uAmt * 1.15 - aT.z) * 7.0, 0.0, 1.0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform vec3 cSnow; varying vec2 vP; varying float vA; varying float vSeed;`)
      .replace('#include <color_fragment>', /* glsl */`
  // a flake as a flick of white from the brush: a soft blot, not quite round
  float an = atan(vP.y, vP.x), e = 0.78 + 0.12 * sin(an * 3.0 + vSeed * 20.0) + 0.06 * sin(an * 5.0 + vSeed * 9.0);
  float r = length(vP), a = vA * (1.0 - smoothstep(e * 0.5, e, r));
  if (a < 0.02) discard;
  diffuseColor = vec4(cSnow * (0.92 + 0.12 * (1.0 - r)), a * 0.95);`);
  };
  m.customProgramCacheKey = () => 'life13954snow';
  const im = new THREE.InstancedMesh(base, m, NSNOW); im.frustumCulled = false; im.renderOrder = 7;
  L.add(im); im.u = u;
  return im;
}

// ================================================================ the show
let TOLD = false;
const SB = V(KB, KB, KB), MB = new THREE.Matrix4(), ML = new THREE.Matrix4(), MO = new THREE.Matrix4(), QL = new THREE.Quaternion(), EL = new THREE.Euler(0, 0, 0, 'YXZ'), PL = V(), SL = V(1, 1, 1);

lifeFor(13954, {
  title: /^Visiting Dai Kui/,
  word: 'impulse',
  stage: { out: 1.4, half: 1.55, cam: { dist: 3.05, side: 0.1, height: 1.05, fov: 58, lookU: 0.0, lookOut: 0.55, lookH: 0.95 } },
  wake: 2.2, ret: 2.6,

  build(L) {
    const P = L.pal, c = (h, k = 0.12) => P.near(h, k), R = () => L.rand();
    this.v = V(); this.w = V();
    // everything that stands still, in one geometry, drawn root to tip
    const S = new Ink(); bankGeo(S, c, R); treeGeo(S, c, R); gateGeo(S, c, R);
    const all = [S.geo(), boatGeo(c, R), boatmanGeo(c, R), armsGeo(c, R), sweepGeo(c), gentGeo(c, R), headGeo(c, R)];
    let verts = 0; for (const g of all) verts += g.attributes.position.count;
    const mat = this.mat = inkPaint({ glow: 0.6, edge: 0.58 });
    const rig = this.rig = L.rig(12, verts + 16, mat), ids = all.map(g => rig.geo(g)); for (const g of all) g.dispose();
    [this.scene, this.boat, this.man, this.arms, this.sweep, this.gent, this.head] = ids.map(id => rig.add(id));
    const o = L.floor(0, 0, V()); rig.put(this.scene, o.x, L.y + 0.002, o.z, L.yawOut);
    this.water = waterMesh(L, c, R); this.snow = snowMesh(L, c, R);
    this.legA = curve(LEG_A); this.legB = curve(LEG_B);
    const ta = this.legA.getTangentAt(1, V()), tb = this.legB.getTangentAt(1, V()), t0 = this.legA.getTangentAt(0, V()), t1 = this.legB.getTangentAt(0, V());
    this.thA0 = Math.atan2(t0.z, t0.x); this.thA1 = Math.atan2(ta.z, ta.x); this.thB0 = Math.atan2(t1.z, t1.x); this.thB1 = Math.atan2(tb.z, tb.x);
    // (the turn at the gate swings the bow through the room: angle up by about a half turn; the turn at home the same way back)
    this.turnA = this.thA1 + (((this.thB0 - this.thA1) % TAU) + TAU) % TAU;
    this.turnB = this.thB1 - (((this.thB1 - this.thA0) % TAU) + TAU) % TAU;
    this.st = { u: 0, o: 0, th: 0, go: 0, scull: 0, rock: 0 }; this.past = { u: 0, o: 0, th: 0, go: 0, scull: 0, rock: 0 };
    this.lap = L.voice().loop({ lp: 480, hp: 120 }); this.hush = L.voice().loop({ lp: 2600, hp: 900 });
    this.hideAll();
  },

  hideAll() { const r = this.rig; for (const i of [this.scene, this.boat, this.man, this.arms, this.sweep, this.gent, this.head]) r.show(i, false); this.water.visible = false; this.snow.visible = false; },

  // ---------------------------------------------------------------- where the boat is at show-time t
  // fills o = { u, o (where its middle is), th (its heading, as an angle in the stage), go (0..1: under way), scull
  // (0..1: how hard he works the sweep), rock (the turn's lean) }
  at(t, o, calm) {
    o.go = 0; o.scull = 0; o.rock = 0;
    if (t < C0) { o.u = S0[0]; o.o = S0[1]; o.th = this.thA0; return o; }
    const tau = (t - C0) % PERIOD, slow = calm ? 1.15 : 1;
    if (tau < R_AT) {
      // off to the gate: under way at once, steady, and the last of it a glide with the sweep still
      const x = tau / R_AT, s = trip(x, 0.22, 0.42); this.legA.getPointAt(s, this.v); this.legA.getTangentAt(s, this.w);
      o.u = this.v.x; o.o = this.v.z; o.th = Math.atan2(this.w.z, this.w.x); o.go = Math.min(1, x / 0.15, (1 - x) / 0.35); o.scull = x < 0.72 ? Math.min(1, x / 0.05) : 1 - sm((x - 0.72) / 0.12);
      return o;
    }
    if (tau < R_TURN) { this.legA.getPointAt(1, this.v); o.u = this.v.x; o.o = this.v.z; o.th = this.thA1; return o; }
    const turned = R_TURN + (R_TURNED - R_TURN) * slow;
    if (tau < turned) {
      // he turns back: the boat swings round on its middle, bow through the room, backing off from the steps
      const x = sine((tau - R_TURN) / (turned - R_TURN)); this.legA.getPointAt(1, this.v); this.legB.getPointAt(0, this.w);
      o.u = lerp(this.v.x, this.w.x, sm(x * 1.1)); o.o = lerp(this.v.z, this.w.z, sm(x * 1.1)); o.th = lerp(this.thA1, this.turnA, x);
      o.go = 0.6 * Math.sin(Math.PI * x); o.scull = Math.min(1, ((tau - R_TURN) / 0.25)) * (1 - sm((x - 0.85) / 0.15)) * 1.15; o.rock = Math.sin(Math.PI * x);
      return o;
    }
    if (tau < R_HOME) {
      const x = (tau - turned) / (R_HOME - turned), s = trip(x, 0.25, 0.4); this.legB.getPointAt(s, this.v); this.legB.getTangentAt(s, this.w);
      o.u = this.v.x; o.o = this.v.z; o.th = Math.atan2(this.w.z, this.w.x); o.go = Math.min(1, x / 0.15, (1 - x) / 0.35); o.scull = x < 0.7 ? Math.min(1, x / 0.08 + 0.4) : 1 - sm((x - 0.7) / 0.12);
      return o;
    }
    if (tau < R_REST) { this.legB.getPointAt(1, this.v); o.u = this.v.x; o.o = this.v.z; o.th = this.thB1; return o; }
    // home: it turns round again, ready to go
    const x = sine((tau - R_REST) / (PERIOD - R_REST)); this.legB.getPointAt(1, this.v);
    o.u = lerp(this.v.x, S0[0], sm(x)); o.o = lerp(this.v.z, S0[1], sm(x)); o.th = lerp(this.thB1, this.turnB, x) ; o.go = 0.5 * Math.sin(Math.PI * x); o.scull = Math.sin(Math.PI * x) * 0.9; o.rock = -Math.sin(Math.PI * x) * 0.7;
    return o;
  },

  // ---------------------------------------------------------------- pose the boat and its people
  poseBoat(L, t, clock, calm, st, retK) {
    const rig = this.rig, hu = Math.cos(st.th), ho = Math.sin(st.th), yaw = L.yawOf(hu, ho), rk = calm ? 0.35 : 1;
    // the stroke: a sweep to and fro, the boat surging a little with each and rocking under him
    const ph = (t - C0) / STROKE, sw = Math.sin(ph * TAU), scull = st.scull;
    const roll = rk * (0.022 * Math.sin(clock * 1.25) + 0.012 * scull * Math.sin(ph * TAU + 0.6) + 0.05 * st.rock), pitch = rk * (0.01 * Math.sin(clock * 0.9 + 1) - 0.012 * st.go + this.knock(t) * 0.04);
    L.floor(st.u, st.o, this.v);
    EL.set(pitch, yaw, roll, 'YXZ'); QL.setFromEuler(EL); MB.compose(PL.set(this.v.x, L.y + 0.005 + 0.004 * rk * Math.sin(clock * 1.7), this.v.z), QL, SB);
    rig.mat(this.boat, MB);
    // the sweep on its pin: side to side, the blade turning in the water
    const sy = 0.2 * sw * scull, sp = -0.04 * scull * Math.cos(ph * TAU);
    this.child(this.sweep, PIN.x, PIN.y, PIN.z, sy, sp, 0.25 * scull * Math.cos(ph * TAU));
    // the boatman: leaning into it and back, his weight going with the sweep; still when it is still
    const lean = 0.07 + 0.08 * scull * (0.5 + 0.5 * Math.cos(ph * TAU)), swayR = 0.06 * scull * sw;
    this.child(this.man, MAN.x, MAN.y, MAN.z, 0.15 * scull * sw, lean * 0.6, swayR);
    // his arms on the handle: they follow it (the handle is ahead of him; the arms turn about the shoulders)
    ML.multiply(this.local(ARMS.x, ARMS.y, ARMS.z, 0.25 * sw * scull, 0.06 + 0.12 * scull * Math.cos(ph * TAU) - lean * 0.6, 0)); rig.mat(this.arms, MO.copy(MB).multiply(ML));
    // the gentleman, and his head: turned a little to us; at the gate he lifts it and looks up at the gate, then sinks back
    const tau = t >= C0 ? (t - C0) % PERIOD : -1;
    const look = tau < 0 ? 0 : sm((tau - R_LOOK) / 0.5) * (1 - sm((tau - (R_TURN - 0.15)) / 0.55)), settle = tau < 0 ? 0 : hump(tau, R_TURN - 0.1, R_TURN + 0.9);
    let hy = -0.55, hp = 0.08 + 0.12 * settle;
    if (look > 0) {
      const g = GATE, du = g[0] - st.u, dd = g[1] - st.o, lx = du * ho - dd * hu, lz = du * hu + dd * ho;
      hy = lerp(-0.55, Math.max(-1.1, Math.min(1.1, Math.atan2(lx, lz))), look); hp = lerp(hp, -0.32, look);
    }
    this.child(this.gent, SEAT.x, SEAT.y, SEAT.z, -0.45, -0.04 * look + 0.05 * settle, 0);
    ML.multiply(this.local(NECK.x, NECK.y + 0.006 * look, NECK.z, hy + 0.45, hp, 0)); rig.mat(this.head, MO.copy(MB).multiply(ML));
  },
  // a part at (x, y, z) in the boat, turned yaw, pitch, roll: leaves ML as its matrix in the boat's frame
  child(id, x, y, z, yaw, pitch, roll) { ML.copy(this.local(x, y, z, yaw, pitch, roll)); this.rig.mat(id, MO.copy(MB).multiply(ML)); },
  local(x, y, z, yaw, pitch, roll) { EL.set(pitch, yaw, roll, 'YXZ'); QL.setFromEuler(EL); return this._lm = (this._lm || new THREE.Matrix4()).compose(PL.set(x, y, z), QL, SL); },
  // the bow's knock on the step (a nod of the boat), and the shiver after it
  knock(t) { if (t < C0) return 0; const tau = (t - C0) % PERIOD; return hump(tau, R_AT - 0.08, R_AT + 0.3) - 0.35 * hump(tau, R_AT + 0.3, R_AT + 0.75); },

  // ---------------------------------------------------------------- the boat's own lines on the water
  wake(L, t, st, on, calm) {
    const aA = this.water.aA, aB = this.water.aB, N0 = NWASH + NF, N1 = N0 + NW; let n = N0;
    const put = (u, o, len, wid, ang, al, seed) => { if (n >= N1) return; aA.setXYZW(n, u, o, len, wid); aB.setXYZW(n, ang, al, seed, 1); n++; };
    if (on > 0.01) {
      const hu = Math.cos(st.th), ho = Math.sin(st.th), su = -ho, so = hu;         // (along it, and across it)
      // its waterline: an ink line down each side and round the bow and the stern
      for (const sd of [-1, 1]) put(st.u + su * sd * (HB - 0.002), st.o + so * sd * (HB - 0.002), HL * 1.5, 0.0085, st.th + sd * 0.012, 0.85 * on, sd > 0 ? 0.13 : 0.71);
      put(st.u + hu * HL * 0.97, st.o + ho * HL * 0.97, 0.11, 0.006, st.th + Math.PI / 2, 0.75 * on, 0.4);
      put(st.u - hu * HL * 0.95, st.o - ho * HL * 0.95, 0.09, 0.0055, st.th + Math.PI / 2, 0.65 * on, 0.9);
      // its wake: short lines going out in a V behind it from where it has been, fading as they spread
      for (let k = 1; k <= 14; k++) {
        const te = t - k * 0.26; if (te < C0) break;
        const p = this.at(te, this.past, calm), age = t - te, f = p.go * Math.pow(Math.max(0, 1 - age / 3.8), 1.2); if (f < 0.03) continue;
        const ph = Math.cos(p.th), pho = Math.sin(p.th), spread = 0.08 + 0.085 * age;
        for (const sd of [-1, 1]) {
          put(p.u - ph * HL * 1.05 - pho * sd * spread, p.o - pho * HL * 1.05 + ph * sd * spread, 0.12 + 0.05 * age, 0.0085, p.th - sd * (0.35 + 0.08 * age), 0.95 * f * on, (k * 0.17 + sd * 0.3 + 1) % 1);
          // (and a second, fainter, just outside it: his lines come in pairs)
          if (k % 2 === 0) put(p.u - ph * HL * 1.05 - pho * sd * (spread + 0.025), p.o - pho * HL * 1.05 + ph * sd * (spread + 0.025), 0.09 + 0.04 * age, 0.006, p.th - sd * (0.38 + 0.08 * age), 0.6 * f * on, (k * 0.29 + sd * 0.4 + 1) % 1);
        }
      }
      // straight behind it, where the water is still stirred: short lines down the middle of its track
      for (let k = 1; k <= 4; k++) { const te = t - k * 0.4; if (te < C0) break; const p = this.at(te, this.past, calm), f = p.go * (1 - k / 5); if (f < 0.05) continue;
        put(p.u - Math.cos(p.th) * HL * 1.25, p.o - Math.sin(p.th) * HL * 1.25, 0.1, 0.007, p.th + 0.04 * Math.sin(k * 2.1), 0.7 * f * on, (k * 0.31) % 1); }
      // the curl at the blade, each stroke
      const ph = (t - C0) / STROKE; if (st.scull > 0.05) for (let k = 0; k < 3; k++) {
        const age = ((ph % 1) + k) * STROKE * 0.5, bx = st.u - hu * 0.84 * KB, bo = st.o - ho * 0.84 * KB, side = Math.sin((ph - (ph % 1) - k) * Math.PI) >= 0 ? 1 : -1;
        put(bx + su * side * (0.03 + 0.08 * age), bo + so * side * (0.03 + 0.08 * age), 0.06 + 0.06 * age, 0.005, st.th + side * 0.9 + age, 0.6 * st.scull * on * Math.max(0, 1 - age / 1.6), 0.2 + 0.2 * k);
      }
      // at rest, the water laps along its sides
      const rest = 1 - Math.max(st.go, st.scull);
      if (rest > 0.05) for (const sd of [-1, 1]) { const w = HB + 0.035 + 0.03 * Math.sin(t * 1.3 + sd); put(st.u + su * sd * w, st.o + so * sd * w, HL * 1.1, 0.005, st.th - sd * 0.03, 0.5 * rest * on, sd > 0 ? 0.55 : 0.33); }
    }
    for (; n < N1; n++) aB.setY(n, 0);
    aA.needsUpdate = true; aB.needsUpdate = true;
  },

  start(L) { this.hideAll(); this.lastT = -1; this.lastShow = 0; this.from = null; this.away = false; },
  back(L) { this.from = { draw: this.mat.userData.u.uDraw.value, show: this.mat.userData.u.uShow.value, spread: this.water.u.uSpread.value, snow: this.snow.u.uAmt.value }; },
  end(L) { this.hideAll(); this.lap.set(0); this.hush.set(0); },
  reset(L) { this.end(L); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', calm = L.calm;
    const t = showing ? L.t : this.lastShow || 0; if (showing) this.lastShow = L.t;
    const rk = ret ? L.ret : 0, rr = ret ? L.r : 0, clock = t + rr, from = this.from, rig = this.rig, mu = this.mat.userData.u;
    const away = this.away; this.away = false;                        // (the snow is out in the building: src/escape/snowfall.js)

    // ---- the ink: the banks, the tree, the gate; the water; the boat; the snow
    const draw = showing ? ramp(t, T_INK[0], T_INK[1]) * 1.02 : from ? from.draw * (1 - ease.inOut(ramp(rk, 0.35, 0.92))) : 0;
    const show = showing ? ramp(t, T_BOAT[0], T_BOAT[1]) : from ? from.show * (1 - ramp(rk, 0.05, 0.45)) : 0;
    const spread = showing ? ease.out(ramp(t, T_WATER[0], T_WATER[1])) : from ? from.spread * (1 - ease.inOut(ramp(rk, 0.45, 1))) : 0;
    const snow = away ? 0 : showing ? ramp(t, T_SNOW[0], T_SNOW[1]) : from ? from.snow * (1 - ramp(rk, 0, 0.5)) : 0;
    mu.uDraw.value = draw; mu.uShow.value = show;
    rig.show(this.scene, draw > 0.001);
    const on = show > 0.001; for (const i of [this.boat, this.man, this.arms, this.sweep, this.gent, this.head]) rig.show(i, on);
    const W = this.water.u; W.uTime.value = clock; W.uSpread.value = spread; W.uCalm.value = calm ? 1 : 0; this.water.visible = spread > 0.002 || on;
    const Sn = this.snow.u; Sn.uTime.value = clock * (calm ? 0.85 : 1); Sn.uAmt.value = snow; Sn.uSway.value = calm ? 0.5 : 1; this.snow.visible = snow > 0.002;

    // ---- the boat
    const st = this.at(t, this.st, calm);
    if (on) this.poseBoat(L, t, clock, calm, st, rk);
    this.wake(L, t, st, on ? sm(show * 1.5) * spread : 0, calm);

    // ---- sounds: the water, the snow, the sweep, the knock
    this.lap.set((calm ? 0.004 : 0.006) * spread); this.hush.set((calm ? 0.0008 : 0.0014) * snow);
    if (showing && !L.quiet && this.lastT >= 0 && t >= C0) {
      const was = this.lastT, soft = calm ? 0.55 : 1, v = L.voice(), at = calm ? 0.05 : 0.012;
      // each stroke of the sweep: the creak on the pin, and the swirl of the blade
      if (st.scull > 0.2 && Math.floor((was - C0) / (STROKE / 2)) !== Math.floor((t - C0) / (STROKE / 2))) {
        const f = 300 + 40 * ((Math.floor((t - C0) / (STROKE / 2)) % 3));
        v.note(f, 0.16, { vol: 0.0035 * soft * st.scull, type: 'triangle', to: f * 0.86, attack: at });
        noise(v, 0.05, { d: 0.32, vol: 0.006 * soft * st.scull, lp: 900, hp: 200, attack: calm ? 0.06 : 0.03 });
      }
      const k = Math.floor((Math.max(was, C0) - C0) / PERIOD);
      for (let j = 0; j < 2; j++) {
        const c0 = C0 + (k + j) * PERIOD;
        if (was < c0 + R_AT && t >= c0 + R_AT) { v.note(150, 0.14, { vol: 0.012 * soft, type: 'sine', to: 110, attack: calm ? 0.04 : 0.006 }); noise(v, 0, { d: 0.12, vol: 0.006 * soft, lp: 700, attack: calm ? 0.04 : 0.004 }); }
        if (was < c0 + R_TURN + 0.2 && t >= c0 + R_TURN + 0.2) noise(v, 0, { d: 1.2, vol: 0.008 * soft, lp: 700, hp: 150, attack: 0.3 });
      }
      if (!TOLD && t >= C0 + R_TURN) { TOLD = true; L.k.say('At the gate, he turns back.', 3.5); }
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});
