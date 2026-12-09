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
// boatman sculls, with the weight of the work in it, never hurried, never a joke; the gentleman sits and looks. Both
// are painted, as the scroll paints them, on flat cards standing in the boat (modelled figures read here as dolls, a
// snowman, a penguin): a few sure ink contours that swell and give out, round a light wash. Taken from the scroll's
// own two: the boatman at the stern in a lunge, a shaggy straw cape spread over his shoulders to the thigh, strokes of
// straw and ink, pale trousers rolled to the knee, bare shins, his broad hat pushed back, his face turned up,
// his fists at his chest on the sweep's handle; the gentleman seated at the mouth of the awning, his knees drawn up
// and his arms wrapped round them in his big sleeves, sitting up on a folded mat, the pale robe a thin wash over the
// silk with a few fold lines, the pale blue hood over his head falling on his shoulders, his face ruddy and
// three-quarters to the bow. Their faces have the few lines Xia Kui gives a face at that size (a brow, an open eye that
// is a lid and a dot, a nose, a mouth, a few hairs of beard) and nothing more. The boatman is about a
// third of a metre to the hat. He works the sweep: his card is painted twice, leaning into the stroke and standing back
// from it, and changes with the stroke; his fists stay on the handle.
//
// How it is made: three draw calls. (1) One rig in the ink-and-wash material of src/life/gongbi.js: what stands still
// (the banks, the gate and fence, the steps and the reeds in one geometry, the tree in another, drawn in by their
// `birth`, root to tip), and the boat in two parts (the hull with its awning, and the sweep, a stroke that sculls on
// its pin) drawn in by uShow (wash, then strokes, then line); the hull's strakes are long brush lines that lift here and
// there, and the mat awning is his hatching, small squares of short strokes laid each the other way to the next. The
// rig also holds their reflections: the hull, the sweep, and (faintly) the banks and the gate, as mirrored instances.
// (2) The water: some two hundred and forty of his level lines in bands of two to four, fine and pale grey as his are
// on the silk, with now and then a band of silvery light, thickest along the boat's way and close by the banks and
// sparser near the eye, each a flat brush line on the floor that bends and breaks, drifting slowly, over one wash, a
// single quad whose ragged edge and breaks are drawn in its shader, reaching past the turning circle: seen from high up
// it is light and warm, near his silk-brown water; seen low, from a toy's height or the chase camera, it is cooler,
// paler and nearly opaque, as water seen low is, so the boat sits on water and not on the boards. And the boat's own
// marks, placed each frame from the boat's clock: a wider cool wash of stirred water, its waterline, a wake in pairs of
// lines spreading in a V and fading over four seconds, the stirred track behind it, the curl at the blade, the lap round
// it at rest. Away from the boat's way the wash breaks and the boards show through it, seen from high up, as the silk
// does in the picture, so it reads as his water and is never a rug and never a pool. (3) The snow and the two figures,
// in one: flat soft round flakes that face the eye, falling from under 0.8 m in front of the scroll (well under its rail
// at 0.85 m; a little higher only out beside it, where nothing hangs), fading in as they come out of the dark and melting
// as they meet the water; the figures' painted cards with the ink rims behind them (see the figures, below); and the
// cards again, upside down, as their reflections. The reflections (see the reflection, below) are drawn on the water,
// darkened and cooled, fading with depth, and broken into level slivers by the ripples. The boat's journey is read from
// tables made once from its two legs, so any moment can be posed; nothing is allocated per frame. Nothing is solid; the
// toy drives through all of it. The tallest thing is the tree, at 0.7 m: its boughs spread out under the scroll and
// never climb in front of it.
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
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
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
// (each rock's turn, worked out once; and how far out, in its own measure, it can no longer reach the 8 mm that
// bankH takes off at the end: a rock farther off than that is passed over, which changes no height at all. The banks
// are asked for some twenty-five thousand heights as they are built; this halves the build.)
const ROCK_CS = ROCKS.map(q => [Math.cos(q[5]), Math.sin(q[5]), Math.sqrt(Math.max(0, Math.log(1.06 * q[4] / 0.008) / 0.637))]);
function bankH(u, o) {
  let h = 0;
  for (let i = 0; i < ROCKS.length; i++) {
    const q = ROCKS[i], k = ROCK_CS[i], du = u - q[0], dv = o - q[1], c = k[0], s = k[1], a = (du * c - dv * s) / q[2], b = (du * s + dv * c) / q[3];
    if (a * a + b * b > k[2]) continue;
    const an = Math.atan2(b, a), r2 = (a * a + b * b) * (1 + 0.2 * Math.sin(3 * an + i * 1.7) + 0.1 * Math.sin(5 * an + i * 2.9));
    h = Math.max(h, q[4] * Math.exp(-r2 * r2 * 1.3) * (1 + 0.06 * Math.sin(u * 31 + i) * Math.sin(o * 27 + 2 * i)));
  }
  return Math.max(0, h - 0.008);
}

// ---------------------------------------------------------------- the boat's own measures (its frame: z to the bow, y up)
const DECK = 0.036;                             // the deck, above the water
const PIN = V(0.035, 0.07, -0.355);             // the sweep's pin at the stern
const MAN = V(-0.012, DECK, -0.255);            // where the boatman stands
const SEAT = V(0.0, DECK + 0.008, 0.175);       // where the gentleman sits, on his mat at the mouth of the awning (clear of it)
const HANDLE = V(-0.008, 0.13, 0.15);           // the sweep's handle, where his hands hold it (from the pin)
const STROKE = 1.05;                            // seconds a stroke of the sweep
const KB = 1.35, HL = 0.38 * KB, HB = 0.085 * KB;      // the boat's size, its half length and half beam as drawn

// ---------------------------------------------------------------- the water: lines on the floor
const NWASH = 1, NF = 240, NW = 48;                          // the river's wash; his level lines; the boat's own marks
const NSNOW = 130, NFIG = 6;                                 // flakes; the two figures' cards and their rims, and their reflections

// ---------------------------------------------------------------- the reflection in the water
// What stands on the water is seen again in it, upside down: the hull, the awning, the sweep and the two figures (and,
// faintly, the banks and the gate where they meet it). Each is a second instance in the mesh it is already drawn by,
// mirrored about the water (a mirrored matrix is how the shaders know it), so there is no new draw call. A mirrored
// point lies under the floor, where it cannot be seen; so it is drawn where the eye's ray to it meets the water, at the
// water's own depth there, a hair nearer than the wash (its material is pulled nearer than the water's is). There it
// is darkened and cooled towards the water's colour, fading with its depth below the surface, and broken into level
// slivers by the ripples. None of it is drawn into the floor's own polished reflection (an eye under the floor).
const REFL_DECL = /* glsl */`
uniform float uRY, uRD, uRT; uniform vec3 uRO; uniform vec4 uRAx; uniform vec3 cRS, cRW;`;
const REFL_V = REFL_DECL + /* glsl */`
// a mirrored point rw (in the world), with its depth zP from the eye: moved in the depth to where its ray meets the water
vec2 reflPlace(vec3 rw, float zP, inout vec4 gp) {
  if (cameraPosition.y < uRD) { gp = vec4(2.0, 2.0, 2.0, 1.0); return vec2(0.0); }
  vec3 d = rw - cameraPosition; float tH = clamp((uRD - cameraPosition.y) / min(d.y, -1.0e-5), 0.0, 1.0);
  vec3 H = cameraPosition + d * tH;
  float zH = -(viewMatrix * vec4(H, 1.0)).z, zv = max(zH + (zP - zH) * 0.002, 1.0e-3);
  gp.z = (-projectionMatrix[2][2] * zv + projectionMatrix[3][2]) / zv * gp.w;
  return H.xz;
}`;
const REFL_F = REFL_DECL + /* glsl */`
// the colour of a reflected point: c, its own; h, where it is seen on the water; deep, how far below the surface it
// lies; strong, the boat and the figures (1) or the banks and the gate (0)
vec3 reflTint(vec3 c, vec2 h, float deep, float strong) {
  float ru = dot(h - uRO.xz, uRAx.xy), ro = dot(h - uRO.xz, uRAx.zw);
  float edge = smoothstep(1.42, 1.22, ro) * smoothstep(1.36, 1.1, abs(ru)) * smoothstep(0.0, 0.06, ro);
  float f = exp(-max(deep, 0.0) / mix(0.035, 0.12, strong)) * edge * mix(0.5, 1.0, strong);
  vec3 dv = cameraPosition - vec3(h.x, uRD, h.y); float sn = abs(dv.y) / max(length(dv), 1.0e-3);
  float low = max(1.0 - smoothstep(0.17, 0.4, sn), 1.0 - smoothstep(0.45, 0.85, cameraPosition.y - uRD));
  float rip = 0.5 + 0.5 * sin(ro * mix(70.0, 240.0, low) + 2.6 * sin(ru * 8.0 + uRT * 0.8) + 1.4 * sin(ru * 21.0 - uRT * 1.3));
  if (deep < 0.0 || rip > 1.15 * f - 0.08 + 0.3 * (1.0 - low) * smoothstep(0.0, 0.1, f)) discard;
  return mix(mix(cRS, cRW, low), c * vec3(0.4, 0.45, 0.53) * mix(0.62, 1.0, low), min(1.0, mix(0.36, 0.85, f) + 0.2 * (1.0 - low) * smoothstep(0.0, 0.1, f)));
}`;

function curve(pts) { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => V(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; }
const angTo = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
// a leg of the boat's way as a table, made once: (u, o, heading) at NT even steps along it, read cheaply each frame
const NT = 160;
function legTable(cv) {
  const t = new Float32Array((NT + 1) * 3), p = V(), d = V();
  for (let i = 0; i <= NT; i++) { cv.getPointAt(i / NT, p); cv.getTangentAt(i / NT, d); const th = Math.atan2(d.z, d.x); t[i * 3] = p.x; t[i * 3 + 1] = p.z; t[i * 3 + 2] = i ? angTo(t[i * 3 - 1], th) : th; }
  return t;
}
function legAt(t, s, o) {
  const x = clamp01(s) * NT, i = Math.min(NT - 1, Math.floor(x)), f = x - i, a = i * 3;
  o.u = t[a] + (t[a + 3] - t[a]) * f; o.o = t[a + 1] + (t[a + 4] - t[a + 1]) * f; o.th = t[a + 2] + (t[a + 5] - t[a + 2]) * f; return o;
}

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

// The sweep: from its crosspiece, forward and up by his hands, over the pin, back and down into the water.
function sweepGeo(c) {
  const G = new Ink(), wood = c('#5c4932', 0.12), dark = c('#2c231a', 0.1);
  const h = HANDLE.clone(), p = V(0, 0, 0), r = V(0.0, -0.075, -0.24), tip = V(0.0, -0.105, -0.36);
  tube(G, [h, h.clone().lerp(p, 0.5), p, r], [0.0042, 0.0045, 0.0048, 0.0045], 5, wood);
  ribbon(G, [r, r.clone().lerp(tip, 0.5), tip], [0.01, 0.016, 0.014], V(1, 0, 0), CELL.solid, dark);
  tube(G, [h.clone().add(V(-0.022, 0, 0)), h.clone().add(V(0.022, 0, 0))], 0.0035, 4, dark);       // (the crosspiece he holds)
  return G.drawnIn().geo();
}
// ================================================================ the water, and the snow with the figures: two instanced shaders
// The water. His water is the silk itself with level lines drawn over it, in bands: three or four fine wavy lines
// together, a gap, another band. So here: one wash under all of it, a single quad whose ragged edge and breaks are drawn
// in its shader (it reaches out past the turning circle, where the bow swings, and fades at the banks and the far edge);
// over it his lines in bands, each a brush line that is pressed in the middle, lifted at the ends and breaks here and
// there, drifting slowly with the water; and the boat's own marks, placed each frame (kind 1: its lines; kind 3: the
// soft washes of its reflection and of the water it stirs). The wash is seen as water is: from the look camera, high
// up, it is light and warm, near his silk; seen low across the floor, from a toy or the chase camera behind it, it is
// cooler and nearly opaque, and the boards' joints are gone under it.
function waterMesh(L, c, R) {
  const base = new THREE.PlaneGeometry(1, 1, 8, 1), n = NWASH + NF + NW;
  const aA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  aA.setUsage(THREE.DynamicDrawUsage); aB.setUsage(THREE.DynamicDrawUsage);
  const open = (u, o) => bankH(u, o) < 0.003 && bankH(u - 0.1, o) < 0.02 && bankH(u + 0.1, o) < 0.02;
  const lane = o => Math.exp(-Math.pow((o - 0.8) / 0.3, 2));
  // the wash: one quad over the whole river, from the wall out past the turning circle (its edge is in the shader)
  aA.setXYZW(0, 0, 0.72, 3.0, 1.62); aB.setXYZW(0, 0, 1, R(), 2);
  // his lines, in bands: thickest and darkest where the boat goes and close along the banks, where water meets land
  const near = (u, o) => { for (const [du, dd] of [[0.1, 0], [-0.1, 0], [0, 0.08], [0, -0.08], [0.18, 0.05], [-0.18, 0.05]]) if (bankH(u + du, o + dd) > 0.003) return 1; return 0; };
  let i = NWASH;
  for (let k = 0; i < NWASH + NF && k < 6000; k++) {
    const u0 = (R() * 2 - 1) * 1.3, o0 = 0.04 + Math.pow(R(), 1.1) * 1.36; if (!open(u0, o0)) continue;
    const by = Math.min(1, lane(o0) * (1 - 0.4 * Math.abs(u0) / 1.3) + near(u0, o0));
    if (R() > (0.35 + 0.65 * by) * (1 - 0.35 * Math.abs(u0) / 1.3)) continue;
    const lines = 2 + Math.floor(R() * 3), gap = 0.03 + 0.015 * R(), len = 0.4 + 0.45 * R(), ang = (R() - 0.5) * 0.06, seed = R(), dark = 0.62 + 0.36 * by;
    const silver = R() < 0.16;                                      // (now and then a band of light on the water)
    for (let j = 0; j < lines && i < NWASH + NF; j++, i++) {
      aA.setXYZW(i, u0 + (R() - 0.5) * 0.08 + j * 0.02, o0 + j * gap, len * (0.7 + 0.45 * R()) * (silver ? 0.7 : 1), 0.0042 + 0.0022 * R());
      aB.setXYZW(i, ang + (R() - 0.5) * 0.02, (silver ? 0.6 : dark) * (0.82 + 0.2 * R()), (seed + j * 0.137) % 1, silver ? 4 : 0);
    }
  }
  for (; i < n; i++) { aA.setXYZW(i, 0, 0, 0.1, 0.003); aB.setXYZW(i, 0, 0, R(), 1); }
  base.setAttribute('aA', aA); base.setAttribute('aB', aB);
  const u = {
    uTime: { value: 0 }, uSpread: { value: 0 }, uY: { value: L.y + 0.011 }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
    cInk: { value: c('#1d1711', 0.06) }, cInkHi: { value: c('#2a2723', 0.05) }, cLine: { value: c('#56554f', 0.04) }, cSilver: { value: c('#cfd1cd', 0.04) }, cWash: { value: c('#6b6c66', 0.04) }, cSilk: { value: c('#7d796d', 0.05) }, uCalm: { value: 0 },
  };
  // (pulled towards the eye a little more than the room's floor and its oak overlay are, which are pulled too: seen low
  // across the floor, from a toy or the chase camera, the floor would otherwise win and the water vanish)
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aA; attribute vec4 aB; uniform float uTime, uSpread, uY, uCalm; uniform vec3 uO; uniform vec4 uAx;
varying float vS; varying float vQ; varying float vAl; varying float vSeed; varying float vKind; varying vec2 vUO; varying vec3 vW; varying float vLow;`)
      .replace('#include <project_vertex>', /* glsl */`
  float s = position.x + 0.5, q = position.y * 2.0, kind = aB.w;
  float u = aA.x, o = aA.y, al = aB.y;
  if (kind == 0.0 || kind == 4.0) {
    // his lines drift slowly along with the water, and are drawn out from the wall as it comes
    float sp = 0.012 * (0.6 + 0.8 * aB.z) * (1.0 - 0.5 * uCalm);
    u = mod(u + uTime * sp + 1.4, 2.8) - 1.4;
    float edge = length(vec2(u / 1.38, (o - 0.05) / 1.45)) + 0.06 * sin(u * 7.0 + o * 5.0 + aB.z * 9.0);
    al *= 1.0 - smoothstep(0.82, 1.0, edge);
    al *= clamp((uSpread * 1.6 - o) * 5.0 - s * 1.5 + 1.0, 0.0, 1.0);
    // (sparser close to the eye: half of them give way within a metre and a half, all of them close up)
    float near = distance(cameraPosition, vec3(uO.x + uAx.x * u + uAx.z * o, uY, uO.z + uAx.y * u + uAx.w * o));
    al *= smoothstep(0.25, 0.75, near) * mix(smoothstep(0.7, 1.5, near), 1.0, step(0.5, aB.z));
  }
  // His lines by the angle they are seen at, as the wash is: seen low they are fine and pale, with the silver among them;
  // from high up (the look camera, a metre up and three out) pale lines vanish into the floor, so there they are his ink,
  // a darker grey, broader and stronger, and the silver strokes are ink like the rest.
  float vlow = 1.0, wide = 1.0;
  if (kind < 1.5 || kind > 3.5) {
    vec3 ld = cameraPosition - vec3(uO.x + uAx.x * u + uAx.z * o, uY, uO.z + uAx.y * u + uAx.w * o);
    vlow = max(1.0 - smoothstep(0.17, 0.4, abs(ld.y) / max(length(ld), 1.0e-3)), 1.0 - smoothstep(0.45, 0.85, cameraPosition.y - uY));
    if (kind != 1.0) { al = mix(al / max(aB.y, 1.0e-4) * (0.6 + 0.2 * fract(aB.z * 7.31)), al, vlow); wide = mix(1.6, 1.0, vlow); }
  }
  float wsh = pow(max(sin(3.14159 * s), 0.0), 0.7);
  float wave = (kind > 1.5 && kind < 3.5) ? 0.0 : sin(s * 3.14159 * 2.2 + aB.z * 40.0 + (kind < 0.5 || kind > 3.5 ? uTime * 0.7 * (1.0 - 0.5 * uCalm) : 0.0)) * (0.004 + 0.012 * aA.z);
  float across = position.y * aA.w * ((kind > 1.5 && kind < 3.5) ? 1.0 : (0.25 + 0.75 * wsh) * wide) + wave, along = position.x * aA.z;
  float ca = cos(aB.x), sa = sin(aB.x);
  float lu = u + along * ca - across * sa, lo = o + along * sa + across * ca;
  vec3 wp = vec3(uO.x + uAx.x * lu + uAx.z * lo, uY + 0.0004 * aB.z + (kind == 2.0 ? -0.002 : kind > 2.5 ? -0.001 : 0.0), uO.z + uAx.y * lu + uAx.w * lo);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vS = s; vQ = q; vAl = al; vSeed = aB.z; vKind = kind; vUO = vec2(lu, lo); vW = wp; vLow = vlow;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform vec3 cInk, cInkHi, cLine, cSilver, cWash, cSilk; uniform float uSpread, uY, uTime;
varying float vS; varying float vQ; varying float vAl; varying float vSeed; varying float vKind; varying vec2 vUO; varying vec3 vW; varying float vLow;
float wh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); }
float wf(vec2 p) { return 0.55 * wn(p) + 0.3 * wn(p * 2.13 + 5.1) + 0.15 * wn(p * 4.7 + 1.7); }`)
      .replace('#include <color_fragment>', /* glsl */`
  float a; vec3 col;
  if (vKind == 2.0) {
    // the river's wash: lying level (its breaks drawn out along the water), ragged at the far edge and at the banks
    float u = vUO.x, o = vUO.y, nb = wf(vec2(u * 1.7 + uTime * 0.006, o * 7.5)), ne = wf(vec2(u * 3.1, o * 2.3 + 4.0));
    float body = smoothstep(1.5, 1.28, o + 0.24 * (ne - 0.5)) * smoothstep(1.44, 1.16, abs(u) + 0.22 * (ne - 0.5)) * smoothstep(-0.02, 0.07, o);
    body *= clamp((uSpread * 1.6 - o) * 4.0 + 0.6 * (ne - 0.5) + 1.0, 0.0, 1.0);
    // seen low (a low eye, or a glancing look) water is darker, cooler and nearly opaque; from high up, light and warm
    vec3 dv = cameraPosition - vW; float sn = abs(dv.y) / max(length(dv), 1e-3);
    float low = max(1.0 - smoothstep(0.17, 0.4, sn), 1.0 - smoothstep(0.45, 0.85, cameraPosition.y - uY));
    float brk = smoothstep(0.3, 0.64, nb);
    a = body * mix(mix(0.6, 0.84, low), 1.0, brk) * mix(0.74, 0.98, low);
    col = mix(cSilk, cWash, low) * (0.93 + 0.14 * nb);
  } else if (vKind > 2.5) {
    // the boat's reflection and the water it stirs: a soft blot, ragged round its edge, streaked along (vSeed: how dark)
    float d = length(vec2((vS - 0.5) * 2.0, vQ)), rag = 0.82 + 0.1 * sin(atan(vQ, vS - 0.5) * 5.0 + vSeed * 7.0) + 0.05 * sin(vS * 31.0);
    a = vAl * (1.0 - smoothstep(rag * 0.4, rag, d)) * (0.8 + 0.2 * sin(vS * 23.0 + vQ * 3.0));
    col = mix(cWash, cInk, vSeed);
  } else {
    // a brush line, fine and pale, as his are on the silk: pressed in the middle, lifted at both ends, a little dry (it
    // breaks here and there); or (4) a stroke of light on the water
    float br = 1.0 - smoothstep(0.4, 1.0, abs(vQ));
    float dry = smoothstep(0.92, 0.72, 0.5 + 0.5 * sin(vS * 7.0 + vSeed * 31.0) + 0.3 * sin(vS * 19.0 + vSeed * 7.0));
    a = vAl * br * (0.5 + 0.5 * dry) * smoothstep(0.0, 0.1, vS) * smoothstep(1.0, 0.82, vS);
    col = mix(cInkHi, vKind > 3.5 ? cSilver : cLine, vLow);
  }
  if (a < 0.008) discard;
  diffuseColor = vec4(col, a);`);
  };
  m.customProgramCacheKey = () => 'life13954water';
  const im = new THREE.InstancedMesh(base, m, n); im.frustumCulled = false; im.renderOrder = 6;
  L.add(im); im.u = u; im.aA = aA; im.aB = aB;
  return im;
}

// The snow, and the figures in the same draw: the first NFIG instances are the figures' cards (an ink rim, then the
// card in front of it, for each), placed by their matrices; the rest are flakes, placed from the clock. Figures first:
// they write the depth the flakes behind them are hidden by.
function skyMesh(L, c, R, RU) {
  const n = NFIG + NSNOW, base = new THREE.PlaneGeometry(1, 1), aS = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aT = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  aS.setUsage(THREE.DynamicDrawUsage); aT.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < NFIG; i++) { aS.setXYZW(i, 0, 0, 0, i < 4 && i % 2 === 0 ? 1 : 0); aT.setXYZW(i, 0, 0, 0, i < 4 ? -1 : -2); }
  for (let i = NFIG; i < n; i++) {
    const u = (R() * 2 - 1) * 1.4, o = 0.02 + Math.pow(R(), 0.9) * 1.35, top = 0.62 + 0.18 * R() + 0.15 * sm((Math.abs(u) - 0.75) / 0.4);
    aS.setXYZW(i, u, o, R(), 0.07 + 0.06 * R());
    aT.setXYZW(i, 0.011 + 0.012 * R() * R(), 0.02 + 0.03 * R(), R(), top);
  }
  base.setAttribute('aS', aS); base.setAttribute('aT', aT);
  const tex = canvasTexture(1024, 512, g => paintFigures(g, R)); tex.anisotropy = 4;
  const u = {
    uTime: { value: 0 }, uAmt: { value: 0 }, uSway: { value: 1 }, uY: { value: L.y }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, cSnow: { value: c('#ece5d4', 0.06) },
    tFig: { value: tex }, uK: { value: 0 }, uLight: { value: 0.84 }, cInk: { value: new THREE.Color('#221a13') },
  };
  // (pulled nearer, as the rig is, so that the figures' reflections lie on the water and not under the floor)
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, RU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aS; attribute vec4 aT; uniform float uTime, uAmt, uSway, uY; uniform vec3 uO; uniform vec4 uAx;
varying vec2 vP; varying float vA; varying float vSeed; varying float vFig; varying vec4 vF1; varying vec4 vF2; varying vec2 vRH; varying float vRDeep;${REFL_V}`)
      .replace('#include <project_vertex>', /* glsl */`
  vec4 mvPosition; vF1 = aS; vF2 = aT;
  if (aT.w < 0.0) {
    // a figure's card: where its matrix puts it, its top leaning (aT.y) to keep his hands on the handle
    vec3 tp = position; tp.x += aT.y * (position.y + 0.5);
    mvPosition = modelViewMatrix * instanceMatrix * vec4(tp, 1.0);
    vFig = 1.0; vP = position.xy + 0.5; vA = 1.0; vSeed = 0.0; vRH = vec2(0.0); vRDeep = 0.0;
  } else {
    float H = aT.w, fall = fract(aS.z + uTime * aS.w / H), y = H * (1.0 - fall);
    float sw = aT.y * uSway * sin(uTime * (0.5 + 0.6 * aT.z) + aT.z * 31.0), sw2 = aT.y * uSway * 0.6 * cos(uTime * (0.4 + 0.5 * aT.z) + aT.z * 17.0);
    float u = aS.x + sw, o = aS.y + sw2;
    vec3 wp = vec3(uO.x + uAx.x * u + uAx.z * o, uY + y, uO.z + uAx.y * u + uAx.w * o);
    mvPosition = viewMatrix * vec4(wp, 1.0);
    mvPosition.xy += position.xy * aT.x;
    vFig = 0.0; vP = position.xy * 2.0; vSeed = aT.z;
    // out of the dark at the top; melting into the water at the foot; and only as many as the snow has begun
    vA = smoothstep(0.0, 0.14, fall) * smoothstep(0.0, 0.035, y) * clamp((uAmt * 1.15 - aT.z) * 7.0, 0.0, 1.0);
  }
  gl_Position = projectionMatrix * mvPosition;
  if (aT.w < -1.5) {
    // a figure's reflection: its card mirrored below the water, seen on it
    vec3 tp = position; tp.x += aT.y * (position.y + 0.5);
    vec3 rw = (modelMatrix * instanceMatrix * vec4(tp, 1.0)).xyz; vRDeep = uRY - rw.y;
    vRH = reflPlace(rw, -mvPosition.z, gl_Position);
  }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform vec3 cSnow, cInk; uniform sampler2D tFig; uniform float uK, uLight;
varying vec2 vP; varying float vA; varying float vSeed; varying float vFig; varying vec4 vF1; varying vec4 vF2; varying vec2 vRH; varying float vRDeep;${REFL_F}`)
      .replace('#include <color_fragment>', /* glsl */`
  if (vFig > 0.5) {
    // a figure: one drawing or the other (vF1.xy, vF1.z of the way), and drawn the right way round or mirrored (vF2.z
    // of the way), speck by speck; drawn in and out the same way (uK), and fading when seen edge-on (vF2.x)
    vec2 cel = floor(gl_FragCoord.xy / 2.0);
    float hq = fract(sin(dot(cel, vec2(12.9898, 78.233))) * 43758.5453), hm = fract(sin(dot(cel, vec2(39.3468, 11.1352))) * 24634.6345);
    if (hq > uK * vF2.x) discard;
    float cl = hq < vF1.z ? vF1.y : vF1.x, qx = hm < vF2.z ? 1.0 - vP.x : vP.x;
    vec2 uv = vec2((cl + clamp(qx, 0.004, 0.996)) / 4.0, clamp(vP.y, 0.002, 0.998));
    vec4 tx = texture2D(tFig, uv);
    if (vF1.w > 0.5) {
      // the rim behind: the figure's shape, a little bigger, in ink
      if (max(tx.a, texture2D(tFig, uv, 1.5).a * 1.5) < 0.4) discard;
      diffuseColor = vec4(cInk, 1.0);
    } else {
      if (tx.a < 0.5) discard;
      diffuseColor = vec4(vF2.w < -1.5 ? reflTint(tx.rgb * uLight, vRH, vRDeep, 1.0) : tx.rgb * uLight, 1.0);
    }
  } else {
    // a flake as a flick of white from the brush: a soft round blot
    float r = length(vP), a = vA * (1.0 - smoothstep(0.4, 0.8, r));
    if (a < 0.02) discard;
    diffuseColor = vec4(cSnow * (0.92 + 0.12 * (1.0 - r)), a * 0.95);
  }`);
  };
  m.customProgramCacheKey = () => 'life13954sky';
  const im = new THREE.InstancedMesh(base, m, n); im.frustumCulled = false; im.renderOrder = 7;
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  L.add(im); im.u = u; im.aS = aS; im.aT = aT;
  return im;
}

// ================================================================ the two figures: painted cards
// The figures are his, painted: each a card standing upright in the boat, turned to the room and to the eye (never
// further round than about 35 degrees from square to the wall; one a camera would see nearly edge-on fades). The card
// keeps its full width always; the drawing on it faces the bow, and when the bow crosses the eye it changes to the
// mirrored drawing speck by speck over a third of a second. Behind each, the same shape a little bigger in ink: a rim
// round it, and an edge to it when it is seen from the side. Drawn in and out in a dissolve with the boat. The
// boatman's card leans at the top to keep his fists on the sweep's handle, which is a stroke in the boat (it sculls),
// and changes between his two poses with the stroke; the gentleman's head is drawn twice, the second lifted to look up
// at the gate. They are drawn with the snow (skyMesh, above).
// Xia Kui's two figures, painted on cards. paintFigures(g, R): four cells of 256 x 512 (0: the boatman standing back
// from the sweep; 1: the same, leaning into the stroke; 2: the gentleman seated; 3: the same, his head lifted to look
// up). Both face right (the bow).
function paintFigures(g, R) {
  const INK = 'rgba(34,26,19,0.95)', INK2 = 'rgba(34,26,19,0.6)', INK3 = 'rgba(34,26,19,0.42)';
  // a point on a Catmull-Rom curve through pts
  const cr = (pts, t) => {
    const n = pts.length - 1, s = Math.min(n - 1e-6, t * n), i = Math.floor(s), f = s - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
    const q = k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f * f * f);
    return [q(0), q(1)];
  };
  // a brush line: pressed in the middle, lifted at both ends (w: its widest), filled as one shape
  const brush = (pts, w, col = INK, { a = 0.18, b = 0.3, tail = 0.25 } = {}) => {
    const N = Math.max(8, pts.length * 8), L = [], Rr = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = cr(pts, t), p2 = cr(pts, Math.min(1, t + 1 / N)), p1 = cr(pts, Math.max(0, t - 1 / N));
      let dx = p2[0] - p1[0], dy = p2[1] - p1[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const prof = t < a ? 0.35 + 0.65 * (t / a) : t > 1 - b ? tail + (1 - tail) * ((1 - t) / b) : 1;
      const ww = w * prof * (0.85 + 0.15 * Math.sin(t * 9 + pts[0][0]));
      L.push([p[0] - dy * ww / 2, p[1] + dx * ww / 2]); Rr.push([p[0] + dy * ww / 2, p[1] - dx * ww / 2]);
    }
    g.fillStyle = col; g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const q of L) g.lineTo(q[0], q[1]); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill();
  };
  // a wash: a soft-edged fill of thin colour. (Softened by drawing only its shadow, blurred: the shape itself is drawn far
  // off the canvas and its shadow is thrown back into place. ctx.filter would be simpler, but Safari before 18 ignores
  // it and the washes would come out hard-edged; shadowBlur works everywhere. The path is put in the canvas's own pixels
  // first, as shadows are not turned or moved by the transform.)
  const OFF = 4096;
  const wash = (pts, col, blur = 1.2) => {
    const m = g.getTransform(), N = pts.length * 6, ring = [...pts, pts[0]];
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = col; g.shadowBlur = blur * 2; g.shadowOffsetX = OFF; g.shadowOffsetY = 0; g.fillStyle = '#000'; g.beginPath();
    for (let i = 0; i <= N; i++) { const p = cr(ring, i / N), x = m.a * p[0] + m.c * p[1] + m.e - OFF, y = m.b * p[0] + m.d * p[1] + m.f; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.fill(); g.restore();
  };
  // a dot of the brush's tip (the pupil of an eye)
  const dot = (x, y, r, col = INK) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2); g.fill(); };
  const cell = (c, draw) => { g.save(); g.translate(c * 256, 0); g.beginPath(); g.rect(0, 0, 256, 512); g.clip(); draw(); g.restore(); };
  const turn = (x, y, a, draw) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); draw(); g.restore(); };
  const rot = (x, y, a, p) => { const c = Math.cos(a), s = Math.sin(a), dx = p[0] - x, dy = p[1] - y; return [x + dx * c - dy * s, y + dx * s + dy * c]; };

  // ---- the boatman, standing at the stern in a lunge towards the bow and working the sweep, whose handle he holds at
  // his chest in both fists (always at HX, HY in the cell: the handle is there); a shaggy straw cape spread over his
  // shoulders to the thigh, pale trousers rolled to the knee, bare shins and feet; his broad hat pushed back off his
  // face, hanging behind his head on its cord, and his face turned up, as in the scroll. Two poses, keyed to the stroke:
  // leaning in (lean > 0, the front knee bent, his fists drawn in to his chest) and standing back (his arms out).
  const HX = 206, HY = 178;
  const boatman = (c, lean, knee) => cell(c, () => {
    const SK = 'rgba(196,146,104,0.96)', TR = 'rgba(222,210,180,0.96)', ST = 'rgba(146,114,70,0.94)', HAT = 'rgba(184,154,100,0.97)', HAT2 = 'rgba(120,96,60,0.9)';
    const hip = [118, 300], R2 = p => rot(hip[0], hip[1], lean, p);
    // legs: the back one braced and straight, the front one bent at the knee; trousers rolled to the knee
    const limb = (a, b, wa, wb, col) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      wash([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], col, 0.7);
      brush([[a[0] + nx * wa, a[1] + ny * wa], [(a[0] + b[0]) / 2 + nx * (wa + wb) / 2, (a[1] + b[1]) / 2 + ny * (wa + wb) / 2], [b[0] + nx * wb, b[1] + ny * wb]], 2.3);
      brush([[a[0] - nx * wa, a[1] - ny * wa], [(a[0] + b[0]) / 2 - nx * (wa + wb) / 2, (a[1] + b[1]) / 2 - ny * (wa + wb) / 2], [b[0] - nx * wb, b[1] - ny * wb]], 2.1);
    };
    const bh = [96, 298], bk = [88, 398], bf = [78, 482];
    const fh = [138, 298], fk = [150 + 22 * knee, 382 + 4 * knee], ff = [178, 482];
    limb(bk, bf, 8, 6, SK); limb(fk, ff, 8, 6, SK);
    limb(bh, bk, 15, 12, TR); limb(fh, fk, 15, 12, TR);
    brush([[bk[0] - 13, bk[1] - 2], [bk[0] + 12, bk[1] + 1]], 2, INK2); brush([[fk[0] - 12, fk[1] - 3], [fk[0] + 13, fk[1] + 2]], 2, INK2);
    brush([[bh[0] + 4, 330], [bh[0] - 2, 372]], 1.3, INK3); brush([[fh[0] + 6, 326], [fk[0] - 4, fk[1] - 20]], 1.3, INK3);
    brush([[bf[0] - 16, bf[1] + 8], [bf[0], bf[1] + 2], [bf[0] + 16, bf[1] + 7]], 3); brush([[ff[0] - 12, ff[1] + 6], [ff[0] + 6, ff[1]], [ff[0] + 24, ff[1] + 6]], 3);
    // the straw cape: wide over the shoulders, ragged at its foot; its wash, then strokes of straw, darker in its folds
    turn(hip[0], hip[1], lean, () => {
      wash([[100, 112], [138, 110], [168, 138], [182, 210], [186, 296], [150, 306], [100, 304], [58, 298], [56, 214], [70, 140]], ST, 1.4);
      for (let i = 0; i < 150; i++) {
        const s = R(), x0 = 64 + s * 112 + (R() - 0.5) * 8, y0 = 116 + R() * 130, len = 30 + R() * 80, fl = (s - 0.45) * 26;
        const dk = R(); brush([[x0, y0], [x0 + fl * 0.4 + (R() - 0.5) * 6, y0 + len * 0.5], [x0 + fl + (R() - 0.5) * 8, Math.min(314, y0 + len)]], 0.9 + R() * 1.5, dk < 0.35 ? INK2 : dk < 0.7 ? 'rgba(96,72,40,0.78)' : 'rgba(204,172,112,0.72)', { a: 0.1, b: 0.5, tail: 0.1 });
      }
      brush([[100, 112], [74, 140], [58, 214], [56, 296]], 3); brush([[138, 112], [166, 138], [180, 210], [186, 292]], 2.8);
      for (let x = 58; x < 186; x += 9) brush([[x + (R() - 0.5) * 4, 290 + R() * 8], [x + (x - 120) * 0.08, 308 + R() * 12]], 1.6, INK2, { a: 0.1, b: 0.6, tail: 0.05 });
      // the head, turned up: the hat behind it first, pushed back and hanging on its cord
      turn(126, 118, -0.4, () => {
        turn(104, 84, -0.5, () => {
          // a broad, flat, worn straw hat seen from a little below, a little lop-sided: the brim's underside, the shallow
          // crown, an ink line round it that the brush lifts from here and there, and the plaiting in short broken strokes
          wash([[24, 92], [62, 100], [104, 103], [146, 97], [182, 86], [104, 93]], HAT2, 0.9);
          wash([[24, 92], [60, 80], [94, 72], [112, 73], [150, 79], [182, 86], [104, 93]], HAT, 0.9);
          brush([[24, 92], [50, 94], [74, 95]], 2.6); brush([[82, 95], [112, 94], [140, 91]], 2.4); brush([[148, 90], [166, 88], [182, 86]], 2.2);
          brush([[28, 93], [62, 101], [100, 104]], 1.6, INK2); brush([[110, 103], [146, 98], [178, 88]], 1.4, INK2);
          brush([[26, 91], [52, 83], [78, 76]], 2.2); brush([[86, 73], [100, 71.5], [112, 72.5]], 2); brush([[122, 74], [152, 80], [180, 86]], 2.2);
          for (let k = 0; k < 16; k++) { const f = (k + 0.5) / 16 + (R() - 0.5) * 0.03, r = 0.25 + 0.7 * R(), x0 = 98 + (f - 0.5) * 150 * r, y0 = 73 + (92 - 73) * r + Math.abs(f - 0.5) * 6 * r; brush([[x0, y0], [x0 + 6 + 6 * R(), y0 + (f - 0.5) * 6 + 1]], 0.9, INK3, { a: 0.2, b: 0.4 }); }
          for (const f of [0.18, 0.42, 0.63, 0.84]) brush([[98 + (f - 0.5) * 40, 76 + R() * 3], [24 + f * 158, 92 - f * 4]], 0.8, INK3, { a: 0.2, b: 0.3, tail: 0.1 });
        });
        // the face, in profile to the right: a warm wash and his few lines; his hair dark on the back of the head
        wash([[106, 98], [116, 78], [138, 73], [148, 86], [156, 100], [151, 110], [149, 118], [138, 123], [122, 124], [108, 112]], SK, 0.7);
        wash([[104, 100], [108, 82], [122, 74], [134, 74], [128, 84], [124, 98], [118, 110], [108, 112]], 'rgba(40,32,24,0.9)', 0.8);
        brush([[109, 82], [104, 100], [110, 114], [124, 124], [140, 123]], 2.2);           // the back of the head and the jaw
        brush([[124, 75], [138, 73], [146, 82], [149, 91], [156, 100], [150, 104], [151, 109], [148.5, 113], [150, 117], [145, 122]], 2.1);      // forehead, nose, lip and chin
        brush([[137, 86], [142, 84.6], [146.5, 86.4]], 1.2, INK2);                         // brow
        brush([[137.5, 92.4], [141.5, 90.8], [146, 91.8]], 1.5);                          // the lid
        dot(143.4, 94.2, 1.6);                                                          // the eye
        brush([[142, 112], [148.5, 111.4]], 1.1, INK2);                                   // the mouth, closed
        brush([[125, 96], [121, 101], [125, 107]], 1.3, INK2);                             // the ear
        brush([[104, 110], [118, 119], [134, 124]], 0.9, INK2, { a: 0.3, b: 0.3, tail: 0.6 });   // the hat's cord, under his jaw
      });
    });
    // the arms, over the front of the cape, the sleeves pale, to his fists on the handle
    const sh = R2([150, 156]), d = Math.hypot(HX - sh[0], HY - sh[1]), lu = 46, bend = Math.sqrt(Math.max(0, lu * lu - d * d / 4));
    const el = [(sh[0] + HX) / 2 - 0.25 * bend, (sh[1] + HY) / 2 + bend];
    for (const [a, b, w] of [[sh, el, 11], [el, [HX - 6, HY], 9]]) limb(a, b, w, w - 2, TR);
    // the fists on the handle: the near one over the far one
    wash([[HX - 9, HY - 8], [HX + 7, HY - 9], [HX + 10, HY + 4], [HX - 2, HY + 10], [HX - 11, HY + 5]], SK, 0.6);
    brush([[HX - 9, HY - 8], [HX + 6, HY - 10], [HX + 10, HY - 1], [HX + 8, HY + 7], [HX - 2, HY + 10]], 2);
    brush([[HX + 2, HY - 8], [HX + 3, HY + 6]], 1.1, INK2); brush([[HX - 8, HY + 1], [HX + 2, HY + 1]], 1, INK2);
  });
  boatman(0, -0.04, 0); boatman(1, 0.13, 1);

  // ---- the gentleman, seated at the mouth of the awning on a folded mat, his knees drawn up and his arms wrapped round
  // them in his big sleeves; the pale robe a thin wash over the silk with a few sure fold lines; the pale blue hood over
  // his head, falling on his shoulders; his face three-quarters to the bow, ruddy, awake: brows, open eyes (a lid and the
  // pupil under it), nose, mouth, a few hairs of beard. Lifted, he looks up at the gate.
  const gent = (c, up) => cell(c, () => {
    const SK = 'rgba(206,148,106,0.96)', SILK = 'rgba(162,140,104,1)', RB = 'rgba(244,238,222,0.6)', RBs = 'rgba(120,104,80,0.3)', BL = 'rgba(134,188,208,0.97)', BL2 = 'rgba(92,146,172,0.55)', MAT = 'rgba(128,104,70,0.97)';
    const Y = -18;                                                    // (all of him a little higher: he sits on the mat)
    // the mat under him, a folded edge
    wash([[66, 456], [214, 452], [222, 476], [62, 480]], MAT, 0.8);
    brush([[62, 458], [140, 454], [216, 452]], 2.4); brush([[60, 480], [140, 478], [222, 476]], 2.2); for (let x = 74; x < 214; x += 11) brush([[x, 460], [x + 2, 475]], 1, INK3);
    g.save(); g.translate(0, Y);
    // the robe: his back curved, the knees drawn up high at the right, the hem on the mat; the silk under a thin wash
    const robe = [[100, 296], [148, 304], [174, 336], [200, 364], [216, 392], [212, 440], [206, 474], [150, 480], [90, 478], [70, 446], [70, 380], [80, 330]];
    wash(robe, SILK, 0.8); wash(robe, RB, 1.6); wash([[96, 310], [150, 312], [200, 380], [196, 460], [110, 466], [84, 420]], 'rgba(246,242,230,0.35)', 6);
    // a little grey wash pooled in its folds and under the knees
    wash([[80, 340], [96, 330], [100, 420], [80, 452]], RBs, 4); wash([[150, 430], [206, 424], [204, 470], [156, 472]], RBs, 4); wash([[120, 300], [150, 306], [160, 340], [126, 330]], RBs, 4);
    // its contour: the back, the knees, the shins to the deck, the hem
    brush([[100, 296], [82, 326], [70, 380], [68, 446], [88, 476]], 3); brush([[88, 478], [150, 482], [206, 474]], 2.6, INK, { a: 0.1, b: 0.2, tail: 0.5 });
    brush([[170, 334], [200, 362], [216, 392], [212, 440], [206, 474]], 2.8);
    // the sleeves wrapped over the knees: a long fold, its open end hanging down in front of the shins
    const sl = [[110, 352], [166, 340], [204, 370], [208, 404], [190, 420], [176, 396], [120, 396]];
    wash(sl, SILK, 0.6); wash(sl, RB, 1.2); wash([[124, 360], [170, 350], [198, 376], [180, 390], [128, 388]], 'rgba(246,242,230,0.4)', 4);
    brush([[110, 352], [140, 344], [168, 342], [202, 368], [210, 400]], 2.4); brush([[120, 396], [160, 398], [180, 400], [190, 420], [208, 404]], 2.6);
    brush([[176, 352], [178, 396]], 1.5, INK2); brush([[192, 404], [196, 418]], 1.5, INK2); brush([[132, 368], [160, 362]], 1.2, INK3);
    // a few long folds, sure, from the hip and down the shins
    brush([[96, 400], [108, 436], [104, 472]], 1.9); brush([[132, 404], [140, 440], [136, 476]], 1.7, INK2); brush([[184, 424], [190, 450], [186, 474]], 1.7, INK2);
    brush([[90, 330], [94, 370], [88, 400]], 1.6, INK2);
    // the head, lifted a little when he looks up at the gate
    turn(146, 282, up ? -0.4 : 0, () => {
      // the hood: a pale blue cloth over his head, falling behind on to his shoulders and back
      wash([[96, 306], [92, 260], [104, 222], [128, 198], [156, 194], [176, 208], [180, 236], [166, 270], [150, 296], [120, 312]], BL, 1.0);
      wash([[96, 300], [96, 260], [110, 226], [128, 248], [126, 300]], BL2, 3);
      // the face, three-quarters to the right, ruddy
      wash([[134, 222], [162, 214], [178, 228], [180, 252], [170, 272], [146, 274], [134, 254]], SK, 0.7);
      // the hood's edge round the face, and its outline
      brush([[132, 216], [160, 208], [178, 220], [182, 232]], 2.6); brush([[134, 220], [130, 250], [140, 270], [150, 280], [152, 296]], 2.6);
      brush([[96, 304], [90, 262], [104, 222], [128, 198], [156, 192], [176, 206], [182, 226]], 3);
      brush([[96, 306], [124, 312], [152, 298]], 2.2); brush([[112, 252], [110, 296]], 1.4, INK2);
      // his cheek and jaw; brows; the eyes, open, each a lid and the pupil under it (looking ahead, or up at the gate)
      brush([[180, 234], [183, 244], [178, 250], [181, 258], [174, 268], [160, 276]], 2.2);
      brush([[144, 233], [150, 229.5], [158, 231]], 1.3, INK2); brush([[164, 231], [170, 228.6], [176, 230.5]], 1.2, INK2);
      brush([[146.5, 240.5], [152, 238.6], [158.5, 239.8]], 1.7); brush([[165.5, 239.5], [170, 238], [174.5, 239]], 1.5);
      dot(up ? 154.2 : 152.6, up ? 240.6 : 242.0, 1.9); dot(up ? 171.6 : 170.4, up ? 240.0 : 241.4, 1.7);
      brush([[170, 243], [174, 252], [168, 255]], 1.4, INK2);                          // the nose
      brush([[160, 262.5], [170, 262]], 1.2, INK2);                                    // the mouth
      for (const [x0, x1, y1] of [[158, 155, 281], [163, 162, 284], [168, 169, 280]]) brush([[x0, 268], [x1, y1]], 0.8, INK3, { a: 0.2, b: 0.5, tail: 0.1 });     // (a few hairs of beard)
    });
    g.restore();
  });
  gent(2, false); gent(3, true);
}

const FIG = [
  // W, H (metres, as drawn in the boat), the feet's height in the card (fraction from its foot), where the anchor is
  // across the card (fraction of its width from the middle), the hands (x from the middle, y from the foot)
  { W: 0.19, H: 0.38, foot: 22 / 512, cx: -2 / 256, hx: 78 / 256, hy: 1 - 178 / 512 },
  { W: 0.16, H: 0.32, foot: 32 / 512, cx: -14 / 256 },
];

// ================================================================ the show
let TOLD = false;
const WATER_Y = 0.008;                          // the water's surface, above the floor, that things are reflected in
const MR = new THREE.Matrix4();
// m mirrored about the water at height y (left in MR)
function mirrorIn(m, y) { const e = MR.copy(m).elements; e[1] = -e[1]; e[5] = -e[5]; e[9] = -e[9]; e[13] = 2 * y - e[13]; return MR; }
// The rig's material, taught the reflection: a mirrored instance is drawn on the water (see the reflection, above).
// Pulled nearer than the water's own material, so a reflection lies over the wash; for everything else in the rig, which
// stands up off the floor, the pull changes nothing.
function reflectInk(m, RU) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.polygonOffset = true; m.polygonOffsetFactor = -6; m.polygonOffsetUnits = -6;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); Object.assign(sh.uniforms, RU);
    sh.vertexShader = 'varying float vRefl; varying float vRDeep; varying float vRK; varying vec2 vRH;\n' + sh.vertexShader
      .replace('#include <common>', '#include <common>' + REFL_V)
      .replace('#include <project_vertex>', `#include <project_vertex>
  vRefl = 0.0; vRDeep = 0.0; vRK = 0.0; vRH = vec2(0.0);
  #ifdef USE_BATCHING
  { float rdet = determinant(mat3(batchingMatrix));
    // (mirrored: the boat's parts are drawn at its size, 1.35, so theirs is about -2.5; the banks' is -1)
    if (rdet < 0.0) { vec3 rw = (modelMatrix * batchingMatrix * vec4(transformed, 1.0)).xyz; vRefl = 1.0; vRDeep = uRY - rw.y; vRK = step(1.5, -rdet); vRH = reflPlace(rw, -mvPosition.z, gl_Position); } }
  #endif`);
    sh.fragmentShader = 'varying float vRefl; varying float vRDeep; varying float vRK; varying vec2 vRH;\n' + sh.fragmentShader
      .replace('#include <common>', '#include <common>' + REFL_F)
      .replace('&& !gl_FrontFacing) discard;', '&& (vRefl > 0.5 ? gl_FrontFacing : !gl_FrontFacing)) discard;')      // (a mirror turns the line's shell inside out)
      .replace('#include <opaque_fragment>', '  if (vRefl > 0.5) outgoingLight = reflTint(diffuseColor.rgb, vRH, vRDeep, vRK);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => key + '|13954refl';
  return m;
}
const SB = V(KB, KB, KB), MB = new THREE.Matrix4(), ML = new THREE.Matrix4(), MO = new THREE.Matrix4(), QL = new THREE.Quaternion(), EL = new THREE.Euler(0, 0, 0, 'YXZ'), PL = V(), SL = V(1, 1, 1);

lifeFor(13954, {
  title: /^Visiting Dai Kui/,
  word: 'impulse',
  stage: { out: 1.4, half: 1.55, cam: { dist: 3.05, side: 0.1, height: 1.05, fov: 58, lookU: 0.0, lookOut: 0.55, lookH: 0.95 } },
  wake: 2.2, ret: 2.6,

  build(L) {
    const P = L.pal, c = (h, k = 0.12) => P.near(h, k), R = () => L.rand();
    this.v = V(); this.w = V();
    // everything that stands still, drawn root to tip: the banks, the gate and its fence and steps, and the reeds in one
    // geometry (reflected), the tree in another (not: its boughs stand far back from the water)
    const S = new Ink(), T = new Ink(); bankGeo(S, c, R); treeGeo(T, c, R); gateGeo(S, c, R);
    const all = [S.geo(), T.geo(), boatGeo(c, R), sweepGeo(c)];
    let verts = 0; for (const g of all) verts += g.attributes.position.count;
    // the reflection's uniforms, shared by the rig and the figures
    const RU = this.RU = { uRY: { value: L.y + WATER_Y }, uRD: { value: L.y + 0.012 }, uRT: { value: 0 }, uRO: { value: L.floor(0, 0) }, uRAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, cRS: { value: c('#7d796d', 0.05) }, cRW: { value: c('#6b6c66', 0.04) } };
    const mat = this.mat = reflectInk(inkPaint({ glow: 0.6, edge: 0.58 }), RU);
    const rig = this.rig = L.rig(12, verts + 16, mat), ids = all.map(g => rig.geo(g)); for (const g of all) g.dispose();
    [this.scene, this.tree, this.boat, this.sweep] = ids.map(id => rig.add(id));
    [this.sceneR, this.boatR, this.sweepR] = [ids[0], ids[2], ids[3]].map(id => rig.add(id));
    const o = L.floor(0, 0, V()); rig.put(this.scene, o.x, L.y + 0.002, o.z, L.yawOut); rig.put(this.tree, o.x, L.y + 0.002, o.z, L.yawOut);
    MB.compose(PL.set(o.x, L.y + 0.002, o.z), QL.setFromEuler(EL.set(0, L.yawOut, 0, 'YXZ')), SL); rig.mat(this.sceneR, mirrorIn(MB, L.y + WATER_Y));
    this.water = waterMesh(L, c, R); this.sky = skyMesh(L, c, R, RU); this.hw = V(); this.pw = V(); this.mir = [0, 0]; this.snapMir = true; this._n = 0;
    const A = this.tabA = legTable(curve(LEG_A)), B = this.tabB = legTable(curve(LEG_B));
    this.thA0 = A[2]; this.thA1 = A[NT * 3 + 2]; this.thB0 = B[2]; this.thB1 = B[NT * 3 + 2];
    // (the turn at the gate swings the bow through the room: angle up by about a half turn; the turn at home the same way back)
    this.turnA = this.thA1 + (((this.thB0 - this.thA1) % TAU) + TAU) % TAU;
    this.turnB = this.thB1 - (((this.thB1 - this.thA0) % TAU) + TAU) % TAU;
    this.st = { u: 0, o: 0, th: 0, go: 0, scull: 0, rock: 0 }; this.past = { u: 0, o: 0, th: 0, go: 0, scull: 0, rock: 0 };
    this.lap = L.voice().loop({ lp: 480, hp: 120 }); this.hush = L.voice().loop({ lp: 2600, hp: 900 });
    this.hideAll();
  },

  hideAll() { const r = this.rig; for (const i of [this.scene, this.tree, this.boat, this.sweep, this.sceneR, this.boatR, this.sweepR]) r.show(i, false); this.water.visible = false; this.sky.visible = false; this.sky.u.uK.value = 0; },

  // ---------------------------------------------------------------- where the boat is at show-time t
  // fills o = { u, o (where its middle is), th (its heading, as an angle in the stage), go (0..1: under way), scull
  // (0..1: how hard he works the sweep), rock (the turn's lean) }
  at(t, o, calm) {
    o.go = 0; o.scull = 0; o.rock = 0;
    if (t < C0) { o.u = S0[0]; o.o = S0[1]; o.th = this.thA0; return o; }
    const tau = (t - C0) % PERIOD, slow = calm ? 1.15 : 1, A = this.tabA, B = this.tabB;
    if (tau < R_AT) {
      // off to the gate: under way at once, steady, and the last of it a glide with the sweep still
      const x = tau / R_AT; legAt(A, trip(x, 0.22, 0.42), o);
      o.go = Math.min(1, x / 0.15, (1 - x) / 0.35); o.scull = x < 0.72 ? Math.min(1, x / 0.05) : 1 - sm((x - 0.72) / 0.12);
      return o;
    }
    if (tau < R_TURN) { legAt(A, 1, o); o.th = this.thA1; return o; }
    const turned = R_TURN + (R_TURNED - R_TURN) * slow;
    if (tau < turned) {
      // he turns back: the boat swings round on its middle, bow through the room, backing off from the steps
      const x = sine((tau - R_TURN) / (turned - R_TURN)), k = sm(x * 1.1); legAt(A, 1, o); const u1 = o.u, o1 = o.o; legAt(B, 0, o);
      o.u = lerp(u1, o.u, k); o.o = lerp(o1, o.o, k); o.th = lerp(this.thA1, this.turnA, x);
      o.go = 0.6 * Math.sin(Math.PI * x); o.scull = Math.min(1, ((tau - R_TURN) / 0.25)) * (1 - sm((x - 0.85) / 0.15)) * 1.15; o.rock = Math.sin(Math.PI * x);
      return o;
    }
    if (tau < R_HOME) {
      const x = (tau - turned) / (R_HOME - turned); legAt(B, trip(x, 0.25, 0.4), o);
      o.go = Math.min(1, x / 0.15, (1 - x) / 0.35); o.scull = x < 0.7 ? Math.min(1, x / 0.08 + 0.4) : 1 - sm((x - 0.7) / 0.12);
      return o;
    }
    if (tau < R_REST) { legAt(B, 1, o); o.th = this.thB1; return o; }
    // home: it turns round again, ready to go
    const x = sine((tau - R_REST) / (PERIOD - R_REST)); legAt(B, 1, o);
    o.u = lerp(o.u, S0[0], sm(x)); o.o = lerp(o.o, S0[1], sm(x)); o.th = lerp(this.thB1, this.turnB, x); o.go = 0.5 * Math.sin(Math.PI * x); o.scull = Math.sin(Math.PI * x) * 0.9; o.rock = -Math.sin(Math.PI * x) * 0.7;
    return o;
  },

  // ---------------------------------------------------------------- pose the boat and its people
  poseBoat(L, t, clock, calm, st, retK, dt) {
    const rig = this.rig, hu = Math.cos(st.th), ho = Math.sin(st.th), yaw = L.yawOf(hu, ho), rk = calm ? 0.35 : 1;
    // the stroke: a sweep to and fro, the boat surging a little with each and rocking under him
    const ph = (t - C0) / STROKE, sw = Math.sin(ph * TAU), scull = st.scull;
    const roll = rk * (0.022 * Math.sin(clock * 1.25) + 0.012 * scull * Math.sin(ph * TAU + 0.6) + 0.05 * st.rock), pitch = rk * (0.01 * Math.sin(clock * 0.9 + 1) - 0.012 * st.go + this.knock(t) * 0.04);
    L.floor(st.u, st.o, this.v);
    EL.set(pitch, yaw, roll, 'YXZ'); QL.setFromEuler(EL); MB.compose(PL.set(this.v.x, L.y + 0.005 + 0.004 * rk * Math.sin(clock * 1.7), this.v.z), QL, SB);
    rig.mat(this.boat, MB); rig.mat(this.boatR, mirrorIn(MB, L.y + WATER_Y));
    // the sweep on its pin: side to side, the blade turning in the water
    const sy = 0.2 * sw * scull, sp = -0.04 * scull * Math.cos(ph * TAU);
    this.child(this.sweep, PIN.x, PIN.y, PIN.z, sy, sp, 0.25 * scull * Math.cos(ph * TAU)); rig.mat(this.sweepR, mirrorIn(MO, L.y + WATER_Y));
    this.hw.copy(HANDLE).applyMatrix4(MO);                                      // (the handle, where it is now)
    // the boatman leans into each push of the stroke and stands back from it: his two drawings, changed at once where
    // the stroke turns (at either end of the sweep's swing, as the gentleman's head goes up in one move)
    const lean = scull > 0.15 && Math.cos(ph * TAU) > 0 ? 1 : 0;
    // the gentleman: at the gate he lifts his head and looks up at the gate, then sinks back
    const tau = t >= C0 ? (t - C0) % PERIOD : -1;
    const look = tau < 0 ? 0 : sm((tau - R_LOOK) / 0.5) * (1 - sm((tau - (R_TURN - 0.15)) / 0.55));
    // the two cards: which way the bow is, in the room
    const hx = hu * L.tx + ho * L.nx, hz = hu * L.tz + ho * L.nz;
    this.pw.copy(MAN).applyMatrix4(MB); this.card(L, 0, this.pw, FIG[0], 0, 1, lean, hx, hz, this.hw, dt);
    this.pw.copy(SEAT).applyMatrix4(MB); this.card(L, 1, this.pw, FIG[1], 2, 3, look > 0.5 ? 1 : 0, hx, hz, null, dt);      // (his head goes up, and comes down, in one move)
    this.snapMir = false;
    const S = this.sky; S.instanceMatrix.clearUpdateRanges(); S.instanceMatrix.addUpdateRange(0, NFIG * 16); S.instanceMatrix.needsUpdate = true;
    S.aS.clearUpdateRanges(); S.aS.addUpdateRange(0, NFIG * 4); S.aS.needsUpdate = true;
    S.aT.clearUpdateRanges(); S.aT.addUpdateRange(0, NFIG * 4); S.aT.needsUpdate = true;
  },
  // figure f's card (and its ink rim behind it) standing at P: turned to the room and the eye, full width; its drawing
  // facing the bow (mirrored, speck by speck over 0.3 s, when the bow crosses the eye); cells c0 and c1, k of the way
  // from one to the other; its top leaning so that its hands are on the handle, if it has one
  card(L, f, P, F, c0, c1, k, hx, hz, hand, dt) {
    const cam = L.k.G.camera, dx = cam.position.x - P.x, dz = cam.position.z - P.z;
    const th = Math.atan2(dx * L.tx + dz * L.tz, dx * L.nx + dz * L.nz), tc = Math.max(-0.6, Math.min(0.6, th));
    const Nx = L.nx * Math.cos(tc) + L.tx * Math.sin(tc), Nz = L.nz * Math.cos(tc) + L.tz * Math.sin(tc), Xx = Nz, Xz = -Nx;
    const edge = 1 - sm((Math.abs(th - tc) - 0.75) / 0.4);
    const d = hx * Xx + hz * Xz, mir = this.mir, want = d < -0.05 ? 1 : d > 0.05 ? 0 : mir[f] > 0.5 ? 1 : 0;
    mir[f] = this.snapMir || !(dt > 0 && dt < 0.25) ? want : mir[f] + Math.max(-dt / 0.3, Math.min(dt / 0.3, want - mir[f]));
    const m = mir[f], sg = 1 - 2 * m, W = F.W, H = F.H, cx = P.x + Xx * F.cx * W * sg, cz = P.z + Xz * F.cx * W * sg, cy = P.y + H * (0.5 - F.foot);
    let shear = 0;
    if (hand) { const want = (hand.x - P.x) * Xx + (hand.z - P.z) * Xz, has = (F.cx + F.hx) * W * sg; shear = Math.max(-0.35, Math.min(0.35, (want - has) / (W * F.hy))); }
    this.slot(2 * f, Xx, Xz, Nx, Nz, W * 1.035, H * 1.035, cx - Nx * 0.004, cy, cz - Nz * 0.004, c0, c1, k, 1, edge, shear, m);
    this.slot(2 * f + 1, Xx, Xz, Nx, Nz, W, H, cx, cy, cz, c0, c1, k, 0, edge, shear, m);
    // its reflection: the same card turned upside down about the water
    this.slot(4 + f, Xx, Xz, Nx, Nz, W, -H, cx, 2 * (L.y + WATER_Y) - cy, cz, c0, c1, k, 0, edge, shear, m); this.sky.aT.array[(4 + f) * 4 + 3] = -2;
  },
  slot(j, Xx, Xz, Nx, Nz, W, H, x, y, z, c0, c1, k, rim, edge, shear, m) {
    const M = this.sky.instanceMatrix.array, A = this.sky.aS.array, B = this.sky.aT.array, o = j * 16, q = j * 4;
    M[o] = Xx * W; M[o + 1] = 0; M[o + 2] = Xz * W; M[o + 3] = 0;
    M[o + 4] = 0; M[o + 5] = H; M[o + 6] = 0; M[o + 7] = 0;
    M[o + 8] = Nx; M[o + 9] = 0; M[o + 10] = Nz; M[o + 11] = 0;
    M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1;
    A[q] = c0; A[q + 1] = c1; A[q + 2] = k; A[q + 3] = rim; B[q] = edge; B[q + 1] = shear; B[q + 2] = m; B[q + 3] = -1;
  },
  // a part at (x, y, z) in the boat, turned yaw, pitch, roll: leaves ML as its matrix in the boat's frame
  child(id, x, y, z, yaw, pitch, roll) { ML.copy(this.local(x, y, z, yaw, pitch, roll)); this.rig.mat(id, MO.copy(MB).multiply(ML)); },
  local(x, y, z, yaw, pitch, roll) { EL.set(pitch, yaw, roll, 'YXZ'); QL.setFromEuler(EL); return this._lm = (this._lm || new THREE.Matrix4()).compose(PL.set(x, y, z), QL, SL); },
  // the bow's knock on the step (a nod of the boat), and the shiver after it
  knock(t) { if (t < C0) return 0; const tau = (t - C0) % PERIOD; return hump(tau, R_AT - 0.08, R_AT + 0.3) - 0.35 * hump(tau, R_AT + 0.3, R_AT + 0.75); },

  // ---------------------------------------------------------------- the boat's own marks on the water
  put(u, o, len, wid, ang, al, seed, kind) { const n = this._n; if (n >= NWASH + NF + NW) return; this.water.aA.setXYZW(n, u, o, len, wid); this.water.aB.setXYZW(n, ang, al, seed, kind); this._n = n + 1; },
  wake(L, t, st, on, calm) {
    const aA = this.water.aA, aB = this.water.aB, N0 = NWASH + NF, N1 = N0 + NW; this._n = N0;
    if (on > 0.01) {
      const hu = Math.cos(st.th), ho = Math.sin(st.th), su = -ho, so = hu;         // (along it, and across it)
      // the water it stirs, a wider cool wash round it (its reflection is drawn with it: see the reflection, above)
            this.put(st.u - hu * 0.04, st.o - ho * 0.04, HL * 3, HB * 7, st.th, 0.6 * on, 0, 3);
      // its waterline: an ink line down each side and round the bow and the stern
      for (let sd = -1; sd <= 1; sd += 2) this.put(st.u + su * sd * (HB - 0.002), st.o + so * sd * (HB - 0.002), HL * 1.5, 0.0085, st.th + sd * 0.012, 0.85 * on, sd > 0 ? 0.13 : 0.71, 1);
      this.put(st.u + hu * HL * 0.97, st.o + ho * HL * 0.97, 0.11, 0.006, st.th + Math.PI / 2, 0.75 * on, 0.4, 1);
      this.put(st.u - hu * HL * 0.95, st.o - ho * HL * 0.95, 0.09, 0.0055, st.th + Math.PI / 2, 0.65 * on, 0.9, 1);
      // its wake: short lines going out in a V behind it from where it has been, fading as they spread
      for (let k = 1; k <= 10; k++) {
        const te = t - k * 0.36; if (te < C0) break;
        const p = this.at(te, this.past, calm), age = t - te, f = p.go * Math.pow(Math.max(0, 1 - age / 3.8), 1.2); if (f < 0.03) continue;
        const ph = Math.cos(p.th), pho = Math.sin(p.th), spread = 0.08 + 0.085 * age;
        for (let sd = -1; sd <= 1; sd += 2) {
          this.put(p.u - ph * HL * 1.05 - pho * sd * spread, p.o - pho * HL * 1.05 + ph * sd * spread, 0.12 + 0.05 * age, 0.0085, p.th - sd * (0.35 + 0.08 * age), 0.95 * f * on, (k * 0.17 + sd * 0.3 + 1) % 1, 1);
          // (and a second, fainter, just outside it: his lines come in pairs)
          if (k % 2 === 0) this.put(p.u - ph * HL * 1.05 - pho * sd * (spread + 0.025), p.o - pho * HL * 1.05 + ph * sd * (spread + 0.025), 0.09 + 0.04 * age, 0.006, p.th - sd * (0.38 + 0.08 * age), 0.6 * f * on, (k * 0.29 + sd * 0.4 + 1) % 1, 1);
        }
      }
      // straight behind it, where the water is still stirred: short lines down the middle of its track
      for (let k = 1; k <= 4; k++) { const te = t - k * 0.4; if (te < C0) break; const p = this.at(te, this.past, calm), f = p.go * (1 - k / 5); if (f < 0.05) continue;
        this.put(p.u - Math.cos(p.th) * HL * 1.25, p.o - Math.sin(p.th) * HL * 1.25, 0.1, 0.007, p.th + 0.04 * Math.sin(k * 2.1), 0.7 * f * on, (k * 0.31) % 1, 1); }
      // the curl at the blade, each stroke
      const ph = (t - C0) / STROKE; if (st.scull > 0.05) for (let k = 0; k < 3; k++) {
        const age = ((ph % 1) + k) * STROKE * 0.5, bx = st.u - hu * 0.84 * KB, bo = st.o - ho * 0.84 * KB, side = Math.sin((ph - (ph % 1) - k) * Math.PI) >= 0 ? 1 : -1;
        this.put(bx + su * side * (0.03 + 0.08 * age), bo + so * side * (0.03 + 0.08 * age), 0.06 + 0.06 * age, 0.005, st.th + side * 0.9 + age, 0.6 * st.scull * on * Math.max(0, 1 - age / 1.6), 0.2 + 0.2 * k, 1);
      }
      // at rest, the water laps along its sides
      const rest = 1 - Math.max(st.go, st.scull);
      if (rest > 0.05) for (let sd = -1; sd <= 1; sd += 2) { const w = HB + 0.035 + 0.03 * Math.sin(t * 1.3 + sd); this.put(st.u + su * sd * w, st.o + so * sd * w, HL * 1.1, 0.005, st.th - sd * 0.03, 0.5 * rest * on, sd > 0 ? 0.55 : 0.33, 1); }
    }
    for (let n = this._n; n < N1; n++) aB.setY(n, 0);
    // (only the boat's own marks change: send those)
    aA.clearUpdateRanges(); aA.addUpdateRange(N0 * 4, NW * 4); aA.needsUpdate = true;
    aB.clearUpdateRanges(); aB.addUpdateRange(N0 * 4, NW * 4); aB.needsUpdate = true;
  },

  start(L) { this.hideAll(); this.lastT = -1; this.lastShow = 0; this.from = null; this.away = false; this.snapMir = true; },
  back(L) { this.from = { draw: this.mat.userData.u.uDraw.value, show: this.mat.userData.u.uShow.value, spread: this.water.u.uSpread.value, snow: this.sky.u.uAmt.value }; },
  end(L) { this.hideAll(); this.lap.set(0); this.hush.set(0); },
  reset(L) { this.end(L); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', calm = L.calm;
    const t = showing ? L.t : this.lastShow || 0; if (showing) this.lastShow = L.t;
    const rk = ret ? L.ret : 0, rr = ret ? L.r : 0, clock = t + rr, from = this.from, rig = this.rig, mu = this.mat.userData.u;
    const away = this.away; this.away = false;                        // (the snow is out in the building: src/escape/snowfall.js)

    // ---- the ink: the banks, the tree, the gate; the water; the boat; the snow and the figures
    const draw = showing ? ramp(t, T_INK[0], T_INK[1]) * 1.02 : from ? from.draw * (1 - ease.inOut(ramp(rk, 0.35, 0.92))) : 0;
    const show = showing ? ramp(t, T_BOAT[0], T_BOAT[1]) : from ? from.show * (1 - ramp(rk, 0.05, 0.45)) : 0;
    const spread = showing ? ease.out(ramp(t, T_WATER[0], T_WATER[1])) : from ? from.spread * (1 - ease.inOut(ramp(rk, 0.45, 1))) : 0;
    const snow = away ? 0 : showing ? ramp(t, T_SNOW[0], T_SNOW[1]) : from ? from.snow * (1 - ramp(rk, 0, 0.5)) : 0;
    mu.uDraw.value = draw; mu.uShow.value = show;
    rig.show(this.scene, draw > 0.001); rig.show(this.tree, draw > 0.001); rig.show(this.sceneR, draw > 0.001);
    const on = show > 0.001; rig.show(this.boat, on); rig.show(this.sweep, on); rig.show(this.boatR, on); rig.show(this.sweepR, on); this.RU.uRT.value = clock;
    const W = this.water.u; W.uTime.value = clock; W.uSpread.value = spread; W.uCalm.value = calm ? 1 : 0; this.water.visible = spread > 0.002 || on;
    const Sn = this.sky.u; Sn.uTime.value = clock * (calm ? 0.85 : 1); Sn.uAmt.value = snow; Sn.uSway.value = calm ? 0.5 : 1; Sn.uK.value = on ? sm(show * 1.15) : 0; this.sky.visible = snow > 0.002 || on;

    // ---- the boat
    const st = this.at(t, this.st, calm);
    if (on) this.poseBoat(L, t, clock, calm, st, rk, dt);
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
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});
