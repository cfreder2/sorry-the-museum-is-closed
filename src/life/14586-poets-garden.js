// Vincent van Gogh, The Poet's Garden (1888), Gallery 398. The word: autumn.
//
// A corner of the public garden across the square from his yellow house in Arles, painted that September for the room
// his friend was coming to live in. Long upright strokes of grass with small white and pale blue flowers in it; at the
// left a dark fir and a round clipped bush built of strokes that wrap round it like yarn; in the middle an oleander in
// pink flower; at the right a weeping tree, its red trunk showing through a curtain of long hanging strokes; and behind
// them all a wall of bushy trees whose tops have gone gold and orange, under "a dense and heavy yellow sky" (the
// museum's words). The museum lists it under "weather/seasons", and its leaves run "from deep green to golden". That is
// the moment of the picture: the garden on the turn, summer below and autumn coming down from the top. It is the one
// thing in it that moves, slowly, all by itself.
//
// So the show is the turn. Look, and his garden grows out over the floor under the picture, toy-sized, laid out as he
// laid it out: the grass first, then the fir, the round bush, the trees along the wall, the oleander, and the weeping
// tree, whose strands pour down from its crown to the grass. All of it is summer green. Schumann's Träumerei (1838)
// begins, the melody alone over a soft bass. On its first note one stroke at the very top of the tallest tree turns
// over, like a card, and is gold on its other side. Under the long note after it the gold runs down the top of that
// tree, stroke by stroke. On each note of the rising figure the next crown turns, left to right: the dark mass at the
// left, the top of the round bush in a lemon light, the orange tree at the right, and the oleander's flowers come out
// pink. Then the high held note: the gold reaches the weeping tree and runs down all its hanging strands at once, top
// to bottom, the strands swinging out under the weight of it as it goes, and leaves its dome olive-gold; where it
// reaches the grass his small white and blue flowers open in a ring that spreads out over the whole meadow, and his
// yellow sky comes up on the wall behind the trees (below the frame and its label). By then every crown along the wall has gone
// over to gold, ochre, orange and lemon from its top most of the way down: it began as summer and it is plainly autumn.
// On the falling notes after it ten gold leaves let go of the crowns one by one and come down turning onto
// the grass. The phrase ends, and it is his picture on the floor under his picture: gold above, green below. While
// you keep looking the strands sway and the grass moves; if the toy drives in, the grass and the strands part round it.
// When you stop looking the garden goes back the way it came, the far edge of the meadow first, into the foot of the
// wall under the frame.
//
// Every mark is one of his strokes: a long blunt card of paint, loaded at one end and dragged out into bristle marks at
// the other, laid along the form as he laid it (round the ball of the bush, flame-like up the crowns, in dark drooping
// boughs on the fir, hanging on the weeping tree, and in the meadow short dashes slanting this way and that, yellow and
// pale green among the olive, with a few longer upright ones). The turn is the stroke itself turning over. Two draw
// calls: the garden (ground, grass, flowers, every stroke and leaf, one mesh, all its motion worked out in its shader
// from the show's clock), and a soft pool of light (his sky on the wall behind the trees).
//
// With "Reduce motion and flashing" on, the strokes turn over at half speed, the strands and the grass sway half as far
// and half as fast, the leaves turn over slowly as they fall, and his sky comes up over two seconds.
//
// What it does not do: nobody walks in this garden (he imagined poets in it, but the picture has no one in it, so the
// show adds no one), and nothing in it is broken or blown away: the leaves that fall are the ones the picture shows
// turning, and they come down as leaves do, slowly.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01 } from '../paintlife.js';
import { score } from './stagecraft.js';
import { strokes as strokeTex } from './brush.js';
import { hz } from './tunes.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the music and the clock
// Schumann, Kinderszenen Op. 15 No. 7, Träumerei (1838), in F, 4/4: the first phrase and the first note of the next
// (bars 1 to 5), the melody and the left hand as the Mutopia edition (after "Leichte Stücke", 1900) has them.
const BPM = 76, BT = 60 / BPM, T0 = 1.9;
const beat = k => T0 + k * BT;
const MEL = [[0, 'C4', 1], [1, 'F4', 2.5], [3.5, 'E4', 0.5], [4, 'F4', 0.5], [4.5, 'A4', 0.5], [5, 'C5', 0.5], [5.5, 'F5', 2.5],
  [8, 'E5', 0.5], [8.5, 'D5', 0.5], [9, 'C5', 0.5], [9.5, 'F5', 0.5], [10, 'G4', 0.5], [10.5, 'A4', 0.5], [11, 'Bb4', 0.5], [11.5, 'D5', 0.5],
  [12, 'F4', 0.5], [12, 'E4', 0.5, 0.6], [12.5, 'G4', 0.5], [12.5, 'E4', 0.5, 0.6], [13, 'A4', 0.5], [13, 'F4', 0.5, 0.6], [13.5, 'C5', 0.5], [14, 'G4', 2], [14, 'E4', 2, 0.6], [16, 'C4', 1], [17, 'F4', 3]];
const BASS = [[1, 'F2', 5], [2, 'C3', 3], [2, 'A3', 3], [6, 'F3', 3], [6, 'D4', 2], [8, 'C4', 0.5], [8.5, 'Bb3', 0.5],
  [9, 'C3', 1], [9, 'A3', 1], [10, 'C3', 2], [10, 'Bb3', 0.5], [10.5, 'A3', 0.5], [11, 'G3', 1], [12, 'A2', 0.5], [12, 'F3', 0.5], [12.5, 'C3', 0.5], [12.5, 'G3', 0.5],
  [13, 'F3', 1], [13, 'A3', 1], [14, 'C3', 0.5], [14, 'G3', 2], [14.5, 'D3', 0.5], [15, 'C3', 0.5], [15.5, 'Bb2', 0.5], [16, 'G2', 0.5], [16.5, 'A2', 0.5],
  [17, 'F2', 3], [18, 'C3', 2], [18, 'A3', 2]];
// the turn, on the notes
const T_FIRST = beat(0), T_RUN = [beat(1), beat(3.4)];                 // one stroke; then the gold runs down the tall tree
const T_LEFT = beat(3.5), T_BUSH = beat(4), T_RIGHT = beat(4.5), T_MID = beat(5);
const T_POUR = beat(5.5), POUR = 1.3;                                  // the high note: down the weeping tree's strands
const T_RING = T_POUR + POUR - 0.1, RING_V = 0.85;                      // the flowers open outwards from its foot
const T_LEAF = beat(8), LEAF_EVERY = BT / 2, NLEAF = 10;               // the falling notes: a leaf on each
const T_SKY = [T_POUR + 0.1, T_POUR + 1.6];                             // his yellow sky, round the frame
const GROW = 2.05;                                                      // how far the meadow reaches from the wall's foot

// ---------------------------------------------------------------- the garden, laid out as in the picture (u along, o out)
// (larger than the toy, as a garden is: the crowns along the wall stand about a metre high, under the frame)
const MEADOW = { u: 0.0, o: 0.58, a: 1.4, b: 1.02 };
const edgeOf = a => 1 + 0.09 * Math.sin(3 * a + 0.7) + 0.06 * Math.sin(5 * a + 2.1) + 0.035 * Math.sin(11 * a + 0.4);
const meadowR = (u, o) => { const x = (u - MEADOW.u) / MEADOW.a, y = (o - MEADOW.o) / MEADOW.b; return Math.hypot(x, y) / edgeOf(Math.atan2(y, x)); };
const FIR = { u: -1.04, o: 0.2, h: 1.02, r: 0.26 };
const BUSH = { u: -0.72, o: 0.68, h: 0.25, r: [0.28, 0.25, 0.27] };
const WEEP = { u: 0.68, o: 0.8, top: 0.98, cr: 0.37, drop: 0.25 };      // the dome's top, its radius, how far it falls to its rim
const OLEANDER = { u: 0.08, o: 0.5, h: 0.2, r: [0.28, 0.19, 0.17] };
// the trees along the wall: lobes [along, up, rx, ry, rz], how much of each from the top turns, and when
const CROWNS = [
  { id: 'left', u: -0.56, o: 0.18, lobes: [[0, 0.56, 0.26, 0.22, 0.16], [-0.2, 0.42, 0.18, 0.17, 0.14], [0.18, 0.66, 0.17, 0.16, 0.13]], stem: 0.36, t: T_LEFT, gold: 0.72, kind: 'olive' },
  { id: 'tall', u: -0.1, o: 0.15, lobes: [[0, 0.72, 0.21, 0.27, 0.15], [-0.05, 0.94, 0.13, 0.13, 0.1], [0.12, 0.5, 0.18, 0.17, 0.14]], stem: 0.45, t: T_FIRST, gold: 0.78, kind: 'gold' },
  { id: 'mid', u: 0.33, o: 0.14, lobes: [[0, 0.6, 0.2, 0.2, 0.14], [0.17, 0.48, 0.16, 0.15, 0.12]], stem: 0.36, t: T_MID, gold: 0.76, kind: 'gold' },
  { id: 'right', u: 1.04, o: 0.18, lobes: [[0, 0.7, 0.2, 0.24, 0.15], [-0.13, 0.5, 0.16, 0.16, 0.13]], stem: 0.4, t: T_RIGHT, gold: 0.82, kind: 'orange' },
];
// the dark middle ground under them [along, out, up, rx, ry, rz], and the two pale stems in front of it [along, out, height]
const SHRUBS = [[-0.4, 0.34, 0.26, 0.24, 0.22, 0.15], [-0.14, 0.3, 0.3, 0.2, 0.22, 0.15], [0.4, 0.3, 0.3, 0.24, 0.22, 0.14], [0.9, 0.3, 0.24, 0.2, 0.2, 0.13]];
const STEMS = [[-0.36, 0.56, 0.6], [-0.2, 0.62, 0.46]];

const KIND = { ground: 0, blade: 1, flower: 2, card: 3, leaf: 4 };

lifeFor(14586, {
  title: /^The Poet.s Garden/,
  word: 'autumn',
  // (a small work hung at eye height for a grown-up: the kit keeps all of it in view over the garden on the floor; the
  // camera stands low and a little to the right, so the crowns along the wall stand against the wall under the frame)
  stage: { out: 1.6, half: 1.45, cam: { dist: 3.1, height: 0.95, side: 0.35, fov: 50, lookU: 0.05, lookOut: 0.5, lookH: 0.92, floorOut: 0.95 } },
  wake: 2, ret: 2.2,
  linger: { near: 4.5, max: 40 },

  build(L) {
    const P = L.pal, col = (h, a = 0.12) => P.near(h, a);
    this.L = L; this.tc = 0; this.calm = false;
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz);
    this.buildGarden(L, col);
    // his yellow sky, low on the wall behind the trees (kept below the frame and its label)
    this.lights = L.glows([
      { wall: true, u: 0.05, v: L.y + 0.5 - L.cy, w: 3.6, d: 1.0, color: 0xd8b040, strength: 0.85 },
    ]);
    this.band = this.makeScore(L, false); this.bandCalm = this.makeScore(L, true);
    this.air = L.voice().loop({ lp: 520, hp: 110 });
    this.hideAll();
  },

  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.75 : 1;
    for (const [b, n, d, k = 1] of MEL) s.note(beat(b), hz(n), Math.max(0.2, d * BT * 0.95), { vol: 0.03 * k * v, type: 'triangle', attack: 0.012, over: 2, overVol: 0.18 });
    for (const [b, n, d] of BASS) s.note(beat(b), hz(n), Math.max(0.25, d * BT * 0.98), { vol: 0.014 * v, type: 'sine', attack: 0.02 });
    // the strokes turning: a dry riffle on each burst, and a run down the strands
    if (!calm) for (const t of [T_FIRST, T_LEFT, T_BUSH, T_RIGHT, T_MID]) s.hit(t + 0.02, { d: 0.16, vol: 0.006, hp: 2600 });
    for (let i = 0; i < 7; i++) s.hit(T_POUR + i * POUR / 7, { d: 0.22, vol: 0.004 * v, bp: 3400 - i * 380, q: 1.2 });
    return s.done();
  },

  // ---------------------------------------------------------------- the garden: one mesh of his strokes
  buildGarden(L, col) {
    const R = () => L.rand(), W0 = -L.wall + 0.015;
    const pos = [], aT = [], aB = [], aQ = [], c0 = [], c1 = [], c2 = [], aTm = [], aX = [], idx = [];
    const vert = (C, T, B, qx, qy, A, Bc, Cc, tm, x) => {
      pos.push(C.x, C.y, C.z); aT.push(T.x, T.y, T.z); aB.push(B.x, B.y, B.z); aQ.push(qx, qy);
      c0.push(A.r, A.g, A.b); c1.push(Bc.r, Bc.g, Bc.b); c2.push(Cc.r, Cc.g, Cc.b); aTm.push(tm[0], tm[1], tm[2], tm[3]); aX.push(x[0], x[1], x[2], x[3]);
      return pos.length / 3 - 1;
    };
    const quad = (C, T, B, A, Bc, Cc, tm, x) => { const b = pos.length / 3; for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) vert(C, T, B, qx, qy, A, Bc, Cc, tm, x); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), Z = V(0, 0, 0), UP = V(0, 1, 0);
    const pick = list => list[Math.floor(R() * list.length)];
    const vary = (c, k = 0.1) => c.clone().multiplyScalar(1 - k + 2 * k * R());
    // when the meadow, growing out from the foot of the wall under the picture, reaches (u, o)
    const reach = (u, o) => 0.08 + 1.35 * Math.pow(Math.min(1, Math.hypot(u, o + L.wall) / GROW), 1.1);
    // A stroke of his on a surface: centre C, along dir (tangent), lying on normal N; len, wid in metres; colours
    // (before, turned, turned back); tm [appears, turns, turns back, kind]; x [seed, hang depth, sway, return order].
    const stroke = (C, dir, N, len, wid, A, Bc, Cc, tm, x) => {
      const t = dir.clone().normalize(), b = new THREE.Vector3().crossVectors(N, t);
      if (b.lengthSq() < 1e-8) b.set(1, 0, 0); b.normalize();
      quad(C, t.multiplyScalar(len / 2), b.multiplyScalar(wid / 2), A, Bc, Cc, tm, x);
    };
    const NO = -1;
    const ret = o => clamp01(1 - (o + L.wall) / 2.0);                      // (the far edge goes back first)
    const g = h => col(h, 0.08);
    // the light falls from the upper left, a little in front
    const LIT = V(-0.55, 0.75, 0.38).normalize(), litK = N => clamp01(0.5 + 0.6 * N.dot(LIT));
    const tangent = (d, N) => d.sub(N.clone().multiplyScalar(d.dot(N)));

    // ---- the ground: one sheet under it all, its edge cut in the shader as the meadow grows
    { const y = 0.011, w = V(0, 0, 0), q = (u, o) => vert(V(u, y, o), w, w, 0, 0, w, w, w, [0, NO, NO, KIND.ground], [0, 0, 0, 0]);
      const a = q(-1.7, W0), b = q(1.7, W0), c = q(1.7, 1.75), d = q(-1.7, 1.75); idx.push(a, b, c, a, c, d); }

    // ---- the grass: his meadow is short dashes laid every which way, yellow-green and olive, with lemon and pale green
    // among them, darker under the trees; a few longer upright strokes stand out of it. They spring up as the meadow
    // reaches them
    const gDeep = ['#36502a', '#3c5428', '#324a2a', '#40562c'].map(g), gMid = ['#4c6a2e', '#547230', '#4a682f', '#5a7034'].map(g),
      gLight = ['#6a8a38', '#76923e', '#68883e', '#7e9440'].map(g), gPale = ['#94aa50', '#a0b45a', '#8cac58', '#acb456'].map(g),
      gBlue = ['#46604a', '#425c4a'].map(g);
    const NB = 2100; let made = 0;
    for (let tries = 0; made < NB && tries < 60000; tries++) {
      const u = -1.6 + R() * 3.2, o = W0 + 0.005 + R() * 1.7, r = meadowR(u, o);
      if (r > 1.08 || (r > 0.82 && R() > (1.08 - r) / 0.26)) continue;
      const patch = 0.5 + 0.5 * Math.sin(u * 4.1 + o * 2.3) * Math.sin(o * 3.7 - u * 1.5), light = clamp01(0.35 + 0.45 * Math.sin(u * 1.7 - o * 2.4 + 1.2) + 0.2 * (o - 0.5));
      const k = R(), set = k < 0.05 * (1 - light) ? gBlue : k < 0.26 - 0.12 * light ? gDeep : k < 0.7 ? gMid : k < 0.93 ? gLight : gPale;
      const base = vary(pick(set), 0.1), tip = base.clone().lerp(pick(R() < 0.4 ? gPale : gLight), 0.15 + 0.35 * light);
      // most are short dashes leaning hard their own way; one in six a longer upright stroke
      const tall = R() < 0.12, edgeK = 1 - 0.4 * clamp01(r - 0.8) / 0.28;
      const H = (tall ? 0.08 + 0.05 * R() : 0.055 + 0.04 * R()) * (0.85 + 0.3 * patch) * edgeK, wd = H * (0.16 + 0.06 * R());     // (long and narrow: 4 or 5 to 1)
      // (the short ones lean to the left or the right as you face them, each its own way, so they read as his slanting dashes)
      const lean = tall ? R() * TAU : (R() < 0.5 ? 0 : Math.PI) + (R() - 0.5) * 1.1, la = tall ? 0.06 + 0.2 * R() : 0.75 + 0.55 * R(), T = V(Math.cos(lean) * la, H, Math.sin(lean) * la), B = V(wd, R(), 0);
      const tg = reach(u, o) + 0.04 * R(), base0 = pos.length / 3, C = V(u, 0.011, o);
      const segs = tall ? 4 : 3;                                          // (enough to bend it)
      for (let j = 0; j <= segs; j++) for (const s of [-1, 1]) vert(C, T, B, s, j / segs, base, tip, base, [tg, NO, NO, KIND.blade], [R(), 0, 1, ret(o)]);
      for (let j = 0; j < segs; j++) { const a = base0 + j * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      made++;
    }

    // ---- the flowers in the grass: small white, some pale blue, a few yellow; they open in a ring from the weeping tree's
    // foot when the gold comes down it
    const fl = [['#dedad0', 6], ['#d6d2c8', 3], ['#b8c4d4', 3], ['#a8b6cc', 1.5], ['#d4c468', 1.2], ['#d8c0c2', 0.8]];
    const flTot = fl.reduce((s, f) => s + f[1], 0), flPick = () => { let r = R() * flTot; for (const f of fl) if ((r -= f[1]) <= 0) return col(f[0], 0.04); return col(fl[0][0], 0.04); };
    for (let i = 0, tries = 0; i < 260 && tries < 8000; tries++) {
      const u = -1.35 + R() * 2.7, o = W0 + 0.3 + R() * 1.35; if (meadowR(u, o) > 0.92) continue;
      if (Math.hypot((u - BUSH.u) / 0.3, (o - BUSH.o) / 0.3) < 1 || Math.hypot((u - OLEANDER.u) / 0.3, (o - OLEANDER.o) / 0.2) < 1) continue;
      const d = Math.hypot(u - WEEP.u, o - WEEP.o), tg = T_RING + d / RING_V + 0.12 * R(), h = 0.05 + 0.06 * R(), s = 0.011 + 0.007 * R(), c = flPick();
      quad(V(u, h, o), Z, V(s, R(), 0), c, c, c, [tg, NO, NO, KIND.flower], [R(), 0, 1, ret(o)]);
      i++;
    }
    // (and a few already out at the bush's foot, as he has them)
    for (let i = 0; i < 9; i++) {
      const a = 0.3 + R() * 2.4, u = BUSH.u + Math.cos(a) * 0.3, o = BUSH.o + Math.sin(a) * 0.29, c = flPick();
      quad(V(u, 0.05 + 0.04 * R(), o), Z, V(0.011 + 0.006 * R(), R(), 0), c, c, c, [reach(u, o) + 0.5, NO, NO, KIND.flower], [R(), 0, 1, ret(o)]);
    }

    // ---- the plants, every stroke a card on its surface
    // A lobe of a crown (or a bush): strokes on an ellipsoid, some of them a little inside and darker so it never shows
    // through. dir(N, p) -> the way each lies; colour(N, p, k, inner) -> [before, turned]; when(N, p, k, inner) -> [appears, turns]
    const lobe = (cx, cy, cz, rx, ry, rz, n, { dir, colour, when, len = [0.06, 0.095], wid = [0.019, 0.028], back = -0.35, core = 0.75, fill = 0.34 }) => {
      for (let i = 0; i < n; i++) {
        const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + R() * 0.4;
        const nx = Math.cos(a) * q, nz = Math.sin(a) * q;
        if (nz < back) continue;                                           // (the side against the wall: nobody sees it)
        const inner = R() < core * 0.35, s = inner ? 0.76 : 0.97 + 0.08 * R();
        const p = V(cx + nx * rx * s, cy + y * ry * s, cz + nz * rz * s);
        if (p.y < 0.04) continue;
        const N = V(nx / rx, y / ry, nz / rz).normalize(), k = (y + 1) / 2;
        const [A, Bc] = colour(N, p, k, inner), [tg, tf] = when(N, p, k, inner);
        stroke(p, tangent(dir(N, p), N), N, (len[0] + R() * (len[1] - len[0])) * (inner ? 1.2 : 1), (wid[0] + R() * (wid[1] - wid[0])) * (inner ? 1.3 : 1),
          A, Bc, Bc, [tg, tf, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
      // and its body: larger, darker strokes all through the inside, so no wall shows through it
      for (let i = 0, m = Math.round(n * fill); i < m; i++) {
        const N = V(R() - 0.5, R() - 0.5, R() * 0.8 - 0.2).normalize(), f = 0.3 + 0.5 * Math.cbrt(R());
        const p = V(cx + N.x * rx * f, cy + N.y * ry * f, cz + N.z * rz * f); if (p.y < 0.05) continue;
        const [A, Bc] = colour(N, p, (N.y + 1) / 2, true), [tg, tf] = when(N, p, (N.y + 1) / 2, true), c = A.clone().multiplyScalar(0.8), cb = Bc.clone().multiplyScalar(0.8);
        stroke(p, tangent(dir(N, p), N), N, (len[1] + R() * len[1]) * 0.9, wid[1] * (1.2 + 0.6 * R()), c, cb, cb, [tg, tf, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
    };
    // his strokes on a round mass go out from the middle of it as you face it, so its edge bristles
    const FRONT = V(0.12, 0.22, 1).normalize();
    const fromFront = N => { const d = N.clone().sub(FRONT); if (d.lengthSq() < 0.01) d.set(R() - 0.5, R() - 0.5, 0); return d.normalize().applyAxisAngle(N, (R() - 0.5) * 0.7); };
    // the crowns' strokes are feathers: up and out, swung a little
    const feather = N => V(N.x * 0.8, 1.0, N.z * 0.3).normalize().applyAxisAngle(N, (R() - 0.5) * 1.1);

    // the stems and trunks: short strokes up a line
    const stem = (u, o, h0, h1, w, cols, tg, lean = 0) => {
      const steps = Math.max(2, Math.round((h1 - h0) / 0.07));
      for (let i = 0; i < steps; i++) {
        const f0 = i / steps, f1 = (i + 1) / steps, ya = h0 + (h1 - h0) * f0, yb = h0 + (h1 - h0) * f1;
        const xa = u + lean * f0 * f0, xb = u + lean * f1 * f1, C = V((xa + xb) / 2 + (R() - 0.5) * 0.005, (ya + yb) / 2, o);
        const c = vary(pick(cols), 0.08);
        stroke(C, V(xb - xa, yb - ya, 0), V(0, 0, 1), (yb - ya) * 1.3, w * (1 - 0.35 * f0), c, c, c, [tg + 0.3 * f0, NO, NO, KIND.card], [R(), 0, 0, ret(o)]);
      }
    };

    // -- the trees along the wall: summer green; the top of each turns gold (olive and ochre at the left, orange at the right)
    const greensDark = ['#36422a', '#3c4828', '#34402c', '#424a2a'].map(g), greensMid = ['#52622e', '#5a6a32', '#626e2e', '#4c5c32'].map(g),
      greensLit = ['#748238', '#808e3e', '#6e7e36'].map(g), teal = ['#465a48', '#42564a'].map(g);
    // what they turn to: the gold, ochre, orange and lemon of the tops of his trees, laid on full
    const golds = ['#c49a36', '#cca43e', '#b88c30', '#d0aa42', '#ac842e', '#c09838'].map(g), oranges = ['#cc7430', '#d88a38', '#bc642c', '#e29c46', '#c46c2e'].map(g),
      ochres = ['#b09838', '#bca43e', '#a48e34', '#c8ae46'].map(g), olives = ['#968a34', '#a29438', '#8a7e30', '#a88838', '#b07034'].map(g),
      lemons = ['#ccb84c', '#d4c052'].map(g), oliveGold = ['#9a8c34', '#a69636', '#8e8432', '#8a7a2e'].map(g);
    const pale = ['#a4a08a', '#b0aa92', '#94907c'].map(g);
    for (const T of CROWNS) {
      const tg0 = reach(T.u, T.o) + 0.2;
      stem(T.u, T.o + 0.03, 0.0, Math.min(T.stem, 0.32), 0.026, ['#3a3430', '#2e2a26'].map(g), tg0);
      let top = 0; for (const [, h, , ry] of T.lobes) top = Math.max(top, h + ry);
      for (const [du, h, rx, ry, rz] of T.lobes) {
        const n = Math.round(5600 * rx * ry);
        lobe(T.u + du, h, T.o, rx, ry, rz, n, {
          dir: feather,
          colour: (N, p, k, inner) => {
            const l = litK(N), base = inner ? pick(greensDark) : R() < 0.08 ? pick(teal) : l > 0.75 ? pick(greensLit) : l > 0.4 ? pick(greensMid) : pick(greensDark);
            const kk = p.y / top, isGold = kk > 1 - T.gold + 0.16 * (R() - 0.5);
            if (!isGold) return [vary(base), vary(base)];
            const r = R(), set = T.kind === 'orange' ? (r < 0.6 ? oranges : r < 0.9 ? golds : ochres)
              : T.kind === 'olive' ? (r < 0.4 ? olives : r < 0.65 ? ochres : r < 0.78 ? oliveGold : r < 0.9 ? oranges : greensMid)
              : (r < 0.38 ? golds : r < 0.6 ? ochres : r < 0.74 ? oliveGold : r < 0.8 ? oranges : r < 0.85 ? lemons : greensMid);
            return [vary(base), vary(pick(set), 0.08).multiplyScalar((0.8 + 0.26 * l) * (inner ? 0.72 : 1))];
          },
          when: (N, p, k, inner) => {
            const kk = p.y / top, tg = tg0 + 0.15 + 0.5 * kk;
            if (kk <= 1 - T.gold - 0.09) return [tg, NO];
            const f = (1 - kk) / T.gold;                                      // (0 at the very top)
            // the tall tree: one stroke first (the very top), then the gold runs down it; the others turn in a burst from the top
            if (T.id === 'tall') return [tg, kk > 0.985 ? T_FIRST : T_RUN[0] + 0.15 + (T_RUN[1] - T_RUN[0] - 0.15) * Math.pow(f, 0.85) + 0.12 * R()];
            return [tg, T.t + 0.5 * f + 0.07 * R()];
          },
        });
      }
    }
    // -- the dark middle ground under the crowns: it stays green
    for (const [u, o, h, rx, ry, rz] of SHRUBS) {
      const tg0 = reach(u, o) + 0.25;
      lobe(u, h, o, rx, ry, rz, Math.round(2500 * rx * ry), {
        dir: fromFront, back: -0.2,
        colour: (N, p, k, inner) => { const l = litK(N), c = vary(inner ? pick(greensDark) : l > 0.7 ? pick(greensMid) : R() < 0.15 ? pick(teal) : pick(greensDark)).multiplyScalar(0.85); return [c, c]; },
        when: (N, p, k) => [tg0 + 0.3 * k, NO],
      });
    }
    for (const [u, o, h] of STEMS) stem(u, o, 0, h, 0.022, pale, reach(u, o) + 0.25, 0.02);

    // -- the fir at the left: a dense dark spire of blue-black and slate strokes, each drooping down and out from the
    // middle the way a fir's boughs hang, tier over ragged tier, a little lighter where the light catches the tips, and a
    // dark body of strokes inside so no trunk or wall shows through (an evergreen: it does not turn)
    { const tg0 = reach(FIR.u, FIR.o) + 0.15, fd = ['#1e262a', '#222a30', '#1c2428', '#262e32', '#20282c'].map(g), fm = ['#2e3840', '#343e44', '#2c363c'].map(g),
        ft = ['#4a5660', '#525e66', '#44505a'].map(g);
      const radAt = k => (FIR.r * Math.pow(1 - k, 0.9) * (0.72 + 0.28 * Math.abs(Math.sin(k * 17 + 0.6))) + 0.025);
      for (let i = 0; i < 330; i++) {
        const k = Math.pow(R(), 0.9), y = 0.06 + k * (FIR.h - 0.06), a = R() * TAU; if (Math.sin(a) < -0.5) continue;
        const rr = radAt(k) * (0.55 + 0.5 * R()), rad = V(Math.cos(a), 0, Math.sin(a)), p = V(FIR.u + rad.x * rr * 0.85, y, FIR.o + rad.z * rr * 0.85);
        const d = rad.clone().add(V(0, -0.55 - 0.4 * R(), 0)).normalize(), N = rad.clone().add(V(0, 0.35, 0)).normalize(), l = litK(N);
        const c = vary(rr > radAt(k) * 0.85 && R() < 0.2 + 0.5 * l ? pick(ft) : R() < 0.3 + 0.3 * l ? pick(fm) : pick(fd), 0.1);
        stroke(p, d, N, (0.07 + 0.06 * R()) * (1 - 0.4 * k), 0.022 + 0.01 * R(), c, c, c, [tg0 + 0.65 * k, NO, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
      // the body: dark strokes all down the middle, hiding the trunk
      for (let i = 0; i < 70; i++) {
        const k = R() * 0.92, y = 0.05 + k * (FIR.h - 0.08), a = R() * TAU, rr = radAt(k) * 0.35 * R();
        const p = V(FIR.u + Math.cos(a) * rr, y, FIR.o + Math.sin(a) * rr + 0.01), c = vary(pick(fd), 0.08).multiplyScalar(0.8);
        stroke(p, V((R() - 0.5) * 0.6, -1, 0), V(0, 0, 1), 0.09 + 0.05 * R(), 0.03 + 0.012 * R(), c, c, c, [tg0 + 0.6 * k, NO, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
      // the tip: a few strokes straight up
      for (let i = 0; i < 6; i++) { const c = vary(pick(fd), 0.1), p = V(FIR.u + (R() - 0.5) * 0.02, FIR.h - 0.02 + 0.03 * R(), FIR.o + 0.01);
        stroke(p, V((R() - 0.5) * 0.5, 1, 0), V(0, 0, 1), 0.07 + 0.03 * R(), 0.016, c, c, c, [tg0 + 0.68, NO, NO, KIND.card], [R(), 0, 0, ret(p.z)]); }
    }

    // -- the round clipped bush: a few bulges on a flatter base, its strokes at random points over them, each going out
    // from the middle of it as you face it (so its edge bristles) but turned its own way, no rings; its top catches the
    // lemon light
    { const tg0 = reach(BUSH.u, BUSH.o) + 0.2, bd = ['#323a24', '#383f26', '#34402e', '#2e3624'].map(g), bm = ['#4e5a2a', '#5a682e', '#4c5a32', '#62702e'].map(g),
        bl = ['#727e34', '#7e8838', '#8a903c'].map(g), lemon = ['#8e8e3a', '#9a963e', '#88883c', '#a29c42'].map(g), rust = ['#94582e', '#86502c'].map(g);
      const S = BUSH, lo = S.h - S.r[1], hi = S.h + S.r[1] + 0.05;
      // its bulges [along, up, out, rx, ry, rz]
      const B = [[0, S.h, 0, S.r[0], S.r[1], S.r[2]], [-0.14, S.h + 0.08, 0.04, 0.15, 0.15, 0.14], [0.13, S.h + 0.1, 0.02, 0.15, 0.14, 0.14],
        [0.02, S.h + 0.16, 0.05, 0.13, 0.11, 0.12], [0.2, S.h - 0.06, 0.07, 0.11, 0.11, 0.12], [-0.21, S.h - 0.07, 0.05, 0.1, 0.11, 0.11]];
      const inside = (x, y, z, skip) => B.some((c, j) => j !== skip && ((x - c[0]) / c[3]) ** 2 + ((y - c[1]) / c[4]) ** 2 + ((z - c[2]) / c[5]) ** 2 < 0.8);
      const vol = B.map(c => c[3] * c[4]), vt = vol.reduce((a, v) => a + v, 0);
      const pickB = () => { let r = R() * vt; for (let j = 0; j < B.length; j++) if ((r -= vol[j]) <= 0) return j; return 0; };
      for (let i = 0, made = 0; made < 360 && i < 3000; i++) {
        const j = pickB(), c = B[j], z0 = R() * 2 - 1, ph = R() * TAU, q = Math.sqrt(1 - z0 * z0), nx = Math.cos(ph) * q, ny = z0, nz = Math.sin(ph) * q;
        if (nz < -0.7) continue;
        const inner = R() < 0.21, sc = inner ? 0.76 : 0.94 + 0.1 * R();
        const x = c[0] + nx * c[3] * sc, z = c[2] + nz * c[5] * sc; let y = c[1] + ny * c[4] * sc;
        if (y < 0.04 || (!inner && inside(x, y, z, j))) continue;
        y = Math.max(y, 0.04 + 0.45 * (y - 0.04));                             // (a flatter base)
        const p = V(S.u + x, y, S.o + z), N = V(nx / c[3], ny / c[4], nz / c[5]).normalize(), k = clamp01((y - lo) / (hi - lo)), l = litK(N);
        const d = fromFront(N).applyAxisAngle(N, (R() - 0.5) * 1.0);
        const b = inner ? pick(bd) : k < 0.25 && R() < 0.1 ? pick(rust) : l > 0.8 ? pick(bl) : l > 0.45 ? pick(bm) : pick(bd);
        const A = vary(b), Bc = !inner && l > 0.7 && k > 0.52 ? vary(pick(lemon), 0.06) : vary(b);
        stroke(p, tangent(d, N), N, (0.06 + 0.04 * R()) * (inner ? 1.2 : 1), (0.018 + 0.008 * R()) * (inner ? 1.3 : 1), A, Bc, Bc,
          [tg0 + 0.5 * k, T_BUSH + 0.55 * (1 - k), NO, KIND.card], [R(), 0, 0, ret(p.z)]);
        made++;
      }
      // its body: larger, darker strokes all through, so no wall shows through it
      for (let i = 0; i < 146; i++) {
        const c = B[pickB()], N = V(R() - 0.5, R() - 0.5, R() * 0.8 - 0.2).normalize(), f = 0.3 + 0.5 * Math.cbrt(R());
        const p = V(S.u + c[0] + N.x * c[3] * f, Math.max(0.05, c[1] + N.y * c[4] * f), S.o + c[2] + N.z * c[5] * f), col0 = vary(pick(bd)).multiplyScalar(0.8);
        stroke(p, tangent(fromFront(N), N), N, (0.1 + R() * 0.1) * 0.9, 0.026 * (1.2 + 0.6 * R()), col0, col0, col0, [tg0 + 0.5 * clamp01((p.y - lo) / (hi - lo)), NO, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
    }

    // -- the oleander in the middle: a lumpy, uneven mass of grey-green strokes laid every which way (a few bulges on a
    // flatter base, no rings), and its flowers, which come out in pale pink-white clumps on its upper front
    { const tg0 = reach(OLEANDER.u, OLEANDER.o) + 0.25, og = ['#6e7a5e', '#7a866a', '#66725a', '#86907a', '#5a664e'].map(g), pinks = ['#e4bcc0', '#eccccc', '#d8a8b0', '#f0dcd8', '#e0b4b8', '#f2e4e0'].map(h => col(h, 0.04));
      const O = OLEANDER, top = O.h + O.r[1] + 0.06;
      // its bulges [along, up, out, rx, ry, rz], round the main mass
      const B = [[0, O.h, 0, O.r[0], O.r[1], O.r[2]], [-0.17, O.h + 0.06, 0.02, 0.14, 0.15, 0.12], [0.15, O.h + 0.09, 0.0, 0.13, 0.15, 0.12],
        [0.05, O.h + 0.17, 0.02, 0.12, 0.1, 0.1], [0.24, O.h - 0.04, 0.03, 0.1, 0.11, 0.1], [-0.27, O.h - 0.06, 0.02, 0.09, 0.1, 0.09]];
      const inside = (x, y, z, skip) => B.some((b, j) => j !== skip && ((x - b[0]) / b[3]) ** 2 + ((y - b[1]) / b[4]) ** 2 + ((z - b[2]) / b[5]) ** 2 < 0.8);
      const vol = B.map(b => b[3] * b[4]), vt = vol.reduce((a, v) => a + v, 0);
      const pickB = () => { let r = R() * vt; for (let j = 0; j < B.length; j++) if ((r -= vol[j]) <= 0) return j; return 0; };
      // the blossom: a handful of clumps on its upper front
      const CL = Array.from({ length: 9 }, () => { const a = (0.15 + 0.7 * R()) * Math.PI, e = 0.25 + 0.6 * R(); return V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e) * 0.9 + 0.1).normalize(); });
      const bloom = (p, N) => { const d = V((p.x) / 0.3, (p.y - O.h) / 0.22, p.z / 0.2).normalize(); let m = 0; for (const c of CL) m = Math.max(m, 1 - d.distanceTo(c) / 0.5); return m; };
      for (let i = 0, made = 0; made < 360 && i < 3000; i++) {
        const j = pickB(), b = B[j], z0 = R() * 2 - 1, ph = R() * TAU, q = Math.sqrt(1 - z0 * z0);
        let nx = Math.cos(ph) * q, ny = z0, nz = Math.sin(ph) * q;
        if (nz < -0.45) continue;
        const sc = 0.92 + 0.12 * R();
        let x = b[0] + nx * b[3] * sc, y = b[1] + ny * b[4] * sc, z = b[2] + nz * b[5] * sc;
        if (y < 0.05 || inside(x, y, z, j)) continue;
        y = Math.max(y, 0.05 + 0.4 * (y - 0.05));                              // (a flatter base)
        const p = V(O.u + x, y, O.o + z), N = V(nx / b[3], ny / b[4], nz / b[5]).normalize(), k = clamp01(y / top);
        const d = tangent(V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().add(V(0, 0.35, 0)), N);
        const base = vary(pick(og).clone().multiplyScalar(0.75 + 0.35 * litK(N)));
        const bl = bloom(V(x, y, z), N), flower = R() < 1.4 * bl - 0.1;
        stroke(p, d.lengthSq() < 1e-6 ? V(1, 0, 0) : d, N, 0.055 + 0.035 * R(), 0.019 + 0.008 * R(), base, flower ? vary(pick(pinks), 0.05) : base, flower ? vary(pick(pinks), 0.05) : base,
          [tg0 + 0.4 * k + 0.05 * R(), T_MID + 0.1 + 0.5 * R(), NO, KIND.card], [R(), 0, 0, ret(p.z)]);
        made++;
      }
      // its body: darker strokes all through, so the wall never shows through it
      for (let i = 0; i < 170; i++) {
        const b = B[pickB()], N = V(R() - 0.5, R() - 0.5, R() * 0.8 - 0.2).normalize(), f = 0.3 + 0.5 * Math.cbrt(R());
        const p = V(O.u + b[0] + N.x * b[3] * f, Math.max(0.05, b[1] + N.y * b[4] * f), O.o + b[2] + N.z * b[5] * f), c = vary(pick(og), 0.08).multiplyScalar(0.55);
        stroke(p, V(R() - 0.5, R() - 0.2, R() - 0.5), N, 0.08 + 0.05 * R(), 0.026 + 0.012 * R(), c, c, c, [tg0 + 0.4 * clamp01(p.y / top), NO, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
    }

    // -- the weeping tree: its red trunk, a wide dome, and the strands hanging from it to the grass in short dark strokes.
    // When the gold comes down it each strand's strokes turn gold from the top and back to green behind it.
    { const tg0 = reach(WEEP.u, WEEP.o) + 0.3, wd = ['#28301e', '#2e3622', '#262e22', '#343e26', '#2a3428'].map(g), wm = ['#3e4a2a', '#46542e', '#3e4c2e', '#525e2e'].map(g),
        wl = ['#6a7634', '#767e38', '#82863c'].map(g), wtop = ['#8a8a3c', '#969040', '#7e7c36'].map(g), lemon = ['#dcc650', '#e4cc58', '#d0bc4a'].map(g),
        domeGold = ['#b4a040', '#c0a646', '#a89238', '#c8b04c', '#a07a34'].map(g),
        reds = ['#8a3624', '#7c3020', '#984028', '#6a2a1e'].map(g);
      // the trunk: up, a little to the left, red, seen through the strands
      for (let i = 0; i < 12; i++) {
        const f = i / 12, y = 0.02 + f * (WEEP.top - WEEP.drop * 0.4 - 0.06), x = WEEP.u - 0.04 * f * f, c = vary(pick(reds), 0.08);
        stroke(V(x - 0.009, y + 0.035, WEEP.o), V(-0.04 * f, 1, 0), V(0, 0, 1), 0.085, 0.034 - 0.012 * f, c, c, c, [tg0 + 0.45 + 0.2 * f, NO, NO, KIND.card], [R(), 0, 0, ret(WEEP.o)]);
        const cb = vary(pick(reds), 0.12).multiplyScalar(0.7);
        stroke(V(x + 0.012, y + 0.03, WEEP.o - 0.006), V(0.03, 1, 0), V(0, 0, 1), 0.07, 0.02, cb, cb, cb, [tg0 + 0.45 + 0.2 * f, NO, NO, KIND.card], [R(), 0, 0, ret(WEEP.o)]);
      }
      const domeY = q => WEEP.top - WEEP.drop * q * q;
      // the dome: strokes down its slope, lighter on top
      for (let i = 0; i < 260; i++) {
        const a = R() * TAU, q = Math.sqrt(R()), rr = q * WEEP.cr;
        if (Math.sin(a) < -0.55 && q > 0.45) continue;
        const p = V(WEEP.u + Math.cos(a) * rr, domeY(q) + 0.01, WEEP.o + Math.sin(a) * rr * 0.85);
        const rad = V(Math.cos(a), 0, Math.sin(a)), N = V(rad.x * q * 1.2, 1, rad.z * q * 1.2).normalize(), d = rad.clone().add(V(0, -0.6 * q - 0.15, 0)).normalize();
        const l = litK(N), b = vary(l > 0.72 ? pick(wtop) : l > 0.5 ? pick(wl) : pick(wm));
        // (its top stays turned, olive-gold as he has it; the strands below go back to green after the gold runs down them)
        const dg = vary(pick(q < 0.75 || R() < 0.5 ? domeGold : lemon), 0.06).multiplyScalar(0.85 + 0.25 * l);
        stroke(p, d, N, 0.07 + 0.04 * R(), 0.02 + 0.008 * R(), b, dg, dg, [tg0 + 0.32 + 0.1 * q, T_POUR + 0.15 * q, NO, KIND.card], [R(), 0, 0, ret(p.z)]);
      }
      // the strands: from all over the dome, out a little and down, in short strokes; the outer ones reach the grass, and
      // those in front stop short, so the red trunk shows
      const strand = (a, q, outer) => {
        const rad = V(Math.cos(a), 0, Math.sin(a) * 0.85), x0 = WEEP.u + rad.x * q * WEEP.cr, z0 = WEEP.o + rad.z * q * WEEP.cr, y0 = domeY(q) - 0.01;
        const front = Math.max(0, Math.sin(a)) * Math.max(0, 1 - Math.abs(Math.cos(a) + 0.35) * 1.6);
        const yEnd = outer ? 0.02 + 0.1 * R() + 0.32 * front : 0.3 + 0.25 * R(), Ltot = y0 - yEnd, n = Math.max(3, Math.round(Ltot / 0.095)), seg = Ltot / n;
        const flare = (outer ? 0.05 : 0.02) + 0.035 * R(), side = V(-rad.z, 0, rad.x), lean = (R() - 0.5) * 0.04, sd = R();
        const l = litK(V(rad.x, 0.35, rad.z).normalize());
        const at = f => V(x0 + rad.x * flare * Math.sqrt(f) + side.x * lean * f, y0 - Ltot * f, z0 + rad.z * flare * Math.sqrt(f) + side.z * lean * f);
        for (let j = 0; j < n; j++) {
          const f0 = j / n, f1 = (j + 1) / n, fm = (f0 + f1) / 2 + (R() - 0.5) * 0.3 / n, p0 = at(f0), p1 = at(f1), C = at(fm);
          const dir = p1.clone().sub(p0).applyAxisAngle(rad, (R() - 0.5) * 0.35);
          const hl = outer ? l * (1 - fm) : 0;
          const b = vary(hl > 0.55 && R() < 0.55 ? pick(wl) : hl > 0.25 && R() < 0.6 ? pick(wm) : pick(wd), 0.12).multiplyScalar(outer ? 1 : 0.75);
          const tf = T_POUR + 0.18 + (POUR - 0.25) * Math.min(1, (y0 - C.y) / 0.85) + 0.04 * sd;
          stroke(C, dir, rad.clone().add(V(0, 0.05, 0)).normalize(), seg * (1.05 + 0.35 * R()), (0.019 + 0.008 * R()) * (1 - 0.2 * f0),
            b, vary(pick(lemon), 0.07), b, [tg0 + 0.3 + 0.8 * fm, tf, tf + 0.3, KIND.card], [sd, (y0 - C.y), 1, ret(C.z)]);
        }
      };
      for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU + (R() - 0.5) * 0.05; if (Math.sin(a) < -0.7) continue; strand(a, 0.92 + 0.1 * R(), true); }
      for (let i = 0; i < 46; i++) { const a = R() * TAU; if (Math.sin(a) < -0.4) continue; strand(a, 0.45 + 0.4 * R(), R() < 0.4); }
    }

    // ---- the leaves that let go on the falling notes: gold strokes on the crowns, then down, turning, onto the grass
    const leafFrom = ['tall', 'left', 'tall', 'right', 'mid', 'tall', 'right', 'left', 'mid', 'tall'];
    for (let i = 0; i < NLEAF; i++) {
      const T = CROWNS.find(c => c.id === leafFrom[i]), [du, h, rx, ry, rz] = T.lobes[0], a = 0.35 + R() * 2.4;
      const p = V(T.u + du + Math.cos(a) * rx * 0.9, h + ry * (0.15 + 0.5 * R()), T.o + Math.sin(a) * rz * 0.95 + 0.03);
      const land = V(T.u + du + (R() - 0.5) * 0.7 + 0.15, 0.13 + 0.03 * R(), 0.85 + 0.45 * R());
      const set = T.kind === 'orange' || i % 3 === 1 ? oranges : golds, c = vary(pick(set), 0.05).multiplyScalar(1.45);
      const tf = T_LEAF + i * LEAF_EVERY, dur = 2.4 + 0.7 * R();
      // (aT: where it lands; aB: its size, how long it takes, and which way it swings)
      quad(p, land, V(0.13 + 0.03 * R(), dur, R() < 0.5 ? -1 : 1), c, c, c, [reach(T.u, T.o) + 0.7, tf, NO, KIND.leaf], [R(), 0, 1, ret(land.z)]);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 3));
    geo.setAttribute('aB', new THREE.Float32BufferAttribute(aB, 3)); geo.setAttribute('aQ', new THREE.Float32BufferAttribute(aQ, 2));
    geo.setAttribute('aC0', new THREE.Float32BufferAttribute(c0, 3)); geo.setAttribute('aC1', new THREE.Float32BufferAttribute(c1, 3)); geo.setAttribute('aC2', new THREE.Float32BufferAttribute(c2, 3));
    geo.setAttribute('aTm', new THREE.Float32BufferAttribute(aTm, 4)); geo.setAttribute('aX', new THREE.Float32BufferAttribute(aX, 4));
    geo.setIndex(idx);
    this.nQuads = idx.length / 6;

    const css = (h, a = 0.12) => col(h, a).getStyle();
    const groundTex = strokeTex({ size: 512, seed: 14586, n: 3200, base: css('#3a4c26'), len: [12, 30], width: [4, 8], bend: 0.3, lift: 0.18,
      colors: [['#4a6229', 3], ['#52692c', 3], ['#3e5428', 2], ['#5e762e', 2], ['#46583e', 0.8], ['#6e8a38', 1], ['#34462a', 1.2], ['#86a04a', 0.4]].map(([c, w]) => [css(c, 0.06), w]),
      angle: (x, y, r) => Math.PI / 2 + (r() - 0.5) * 2.2 });
    const U = this.U = {
      tGround: { value: groundTex }, uTime: { value: 0 }, uGrow: { value: 0 }, uRet: { value: 0 }, uSway: { value: 1 }, uFlip: { value: 0.32 }, uTumble: { value: 1 }, uLeaves: { value: 1 },
      uWall: { value: L.wall }, uPush: { value: new THREE.Vector4(0, 0, 0, 0) }, uWeep: { value: new THREE.Vector4(WEEP.u, WEEP.o, T_POUR, POUR) },
      cShade: { value: col('#2c3820', 0.1) },
    };
    const COMMON = /* glsl */`
uniform float uTime, uGrow, uRet, uSway, uFlip, uTumble, uWall, uLeaves; uniform vec4 uPush, uWeep;
float gHash(float x) { return fract(sin(x * 127.1) * 43758.5453); }
// how far it has come out (0..1, a little over on the way), and how far it has gone back (1..0)
float gUp(float tg) { float g = clamp((uTime - tg) / 0.32, 0.0, 1.0); return g * g * (3.0 - 2.0 * g) * (1.0 + 0.18 * sin(g * 3.14159)); }
float gBack(float order) { return 1.0 - smoothstep(order * 0.75, order * 0.75 + 0.25, uRet); }
// the turn: 0 before, 1 turned (eased over uFlip seconds)
float gTurn(float tf) { if (tf < 0.0) return 0.0; float q = clamp((uTime - tf) / uFlip, 0.0, 1.0); return q * q * (3.0 - 2.0 * q); }
// the shade the plants throw on the grass under them (the light is from the upper left), and along the foot of the wall
float gSh(vec2 p, vec2 c, vec2 r) { vec2 d = (p - c) / r; return 1.0 - smoothstep(0.55, 1.0, length(d)); }
float gShade(vec2 p) {
  float s = gSh(p, vec2(${(WEEP.u + 0.06).toFixed(3)}, ${(WEEP.o + 0.02).toFixed(3)}), vec2(0.5, 0.42)) * 0.9;
  s = max(s, gSh(p, vec2(${(BUSH.u + 0.07).toFixed(3)}, ${(BUSH.o + 0.03).toFixed(3)}), vec2(0.36, 0.33)) * 0.85);
  s = max(s, gSh(p, vec2(${(OLEANDER.u + 0.05).toFixed(3)}, ${OLEANDER.o.toFixed(3)}), vec2(0.36, 0.24)) * 0.6);
  s = max(s, gSh(p, vec2(${FIR.u.toFixed(3)}, ${FIR.o.toFixed(3)}), vec2(0.26, 0.22)) * 0.7);
  return max(s, (1.0 - smoothstep(0.1, 0.5, p.y)) * 0.55);
}`;
    // (drawn with the transparent things, fully opaque and writing depth, so it comes after the gallery's additive lamp
    // pool on the floor and is not washed pale by it)
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, transparent: true, opacity: 1, depthWrite: true });
    m.forceSinglePass = true;                                            // (three draws a two-sided transparent thing twice otherwise)
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aT, aB, aC0, aC1, aC2; attribute vec2 aQ; attribute vec4 aTm, aX;
varying vec2 vQ; varying vec3 vCol; varying vec4 vK; varying vec2 vLoc;` + COMMON)
        .replace('#include <project_vertex>', `vec4 mvPosition;
{
  vec3 C = position; float kind = aTm.w, seed = aX.x, keep = gBack(aX.w);
  vQ = aQ; vLoc = C.xz; vK = vec4(kind, 0.0, seed, 1.0);
  // the toy, where it drives in: grass and strands lean away from it
  vec2 pd = C.xz - uPush.xy; float pl = length(pd), pk = uPush.z > 0.0 ? max(0.0, 1.0 - pl / uPush.z) : 0.0; vec2 pdir = pd / max(pl, 0.001);
  if (kind < 0.5) {
    mvPosition = modelViewMatrix * vec4(C, 1.0);
    vCol = vec3(1.0);
  } else if (kind < 1.5) {
    // a blade: springs up as the meadow reaches it, leans its own way, sways, bends away from the toy
    float g = gUp(aTm.x) * keep, H = aT.y * g, s = aQ.y;
    vec2 lean = aT.xz + uSway * vec2(0.09 * sin(uTime * 1.3 + C.x * 2.1 + C.z * 1.3 + seed * 6.0), 0.05 * sin(uTime * 1.7 + seed * 9.0 + C.x * 3.0)) + pdir * pk * pk * 1.6;
    // (a dash of paint: straight, slanting its own way, only a little bent at its end)
    float th = min(length(lean), 1.3); vec2 dir = lean / max(length(lean), 0.0001);
    float a = th * (0.8 + 0.2 * s), hx = sin(a) * s, hy = cos(a) * s;
    vec3 P = C + vec3(dir.x * hx, hy, dir.y * hx) * H;
    vec4 mv = modelViewMatrix * vec4(P, 1.0);
    vec3 tv = (modelViewMatrix * vec4(dir.x * sin(a), cos(a), dir.y * sin(a), 0.0)).xyz; vec2 ax = normalize(tv.xy + vec2(0.0, 0.0001));
    mv.xy += vec2(-ax.y, ax.x) * aQ.x * aB.x * g * 0.5 * (s < 0.15 ? mix(0.75, 1.0, s / 0.15) : mix(1.0, 0.6, (s - 0.15) / 0.85));
    mvPosition = mv;
    vCol = mix(aC0, aC1, s) * (0.78 + 0.3 * s) * (1.0 - 0.25 * pk) * (1.0 - 0.45 * gShade(C.xz) * (1.0 - 0.4 * s));
    vQ = vec2(aQ.x, s * 2.0 - 1.0);
  } else if (kind < 2.5) {
    // a flower: a small dab on top of the grass, facing you, opening where the ring reaches it
    float g = gUp(aTm.x) * keep;
    vec3 P = C + vec3(uSway * 0.01 * sin(uTime * 1.3 + C.x * 2.1 + C.z * 1.3 + seed * 6.0) + pdir.x * pk * 0.04, -0.03 * pk, pdir.y * pk * 0.04);
    mvPosition = modelViewMatrix * vec4(P, 1.0);
    mvPosition.xy += aQ * aB.x * 0.5 * g;
    vCol = aC0; vK.z = aB.y;
  } else if (kind < 3.5) {
    // one of his strokes: it comes out (scaled up from its middle), turns over on its long axis and is the other colour
    // on the far side; a stroke hanging on the weeping tree swings, and is pushed out by the gold coming down it
    float g = gUp(aTm.x) * keep;
    float f1 = gTurn(aTm.y), f2 = gTurn(aTm.z), ang = 3.14159 * (f1 + f2);
    vec3 T = aT * g, B = aB * g, Tn = normalize(aT);
    vec3 Br = B * cos(ang) + cross(Tn, B) * sin(ang);
    vec3 P = C + aQ.x * Br + aQ.y * T;
    float hang = aX.y + (aQ.y * -aT.y);                    // (how far below its strand's top this corner is)
    if (aX.z > 0.0 && hang > 0.0) {
      vec2 rad = normalize(P.xz - uWeep.xy + vec2(0.0001));
      float tl = uTime - uWeep.z, front = 0.18 + (uWeep.w - 0.25) * clamp(hang / 0.85, 0.0, 1.0);
      float bulge = 0.045 * hang * exp(-pow((tl - front) / 0.28, 2.0));
      float after = tl > uWeep.w ? 0.05 * pow(hang, 1.2) * sin(2.4 * (tl - uWeep.w)) * exp(-(tl - uWeep.w) / 1.3) : 0.0;
      vec2 sw = vec2(sin(uTime * 0.9 * uSway + seed * 5.0), cos(uTime * 0.7 * uSway + seed * 3.0)) * 0.035 * uSway * pow(hang, 1.3);
      P.xz += rad * (bulge + after * uSway) + sw + pdir * pk * pk * hang * 0.9;
    }
    mvPosition = modelViewMatrix * vec4(P, 1.0);
    vec3 cc = f2 > 0.5 ? aC2 : f1 > 0.5 ? aC1 : aC0;
    float edge = abs(cos(ang));
    vCol = cc * (0.55 + 0.45 * edge);
  } else {
    // a leaf: a gold stroke on its crown; on its note it lets go and comes down, swinging and turning, onto the grass
    float g = gUp(aTm.x) * keep * uLeaves, q = aTm.y < 0.0 ? 0.0 : clamp((uTime - aTm.y) / aB.y, 0.0, 1.0), tau = max(0.0, uTime - aTm.y);
    float qq = q * q * (3.0 - 2.0 * q) * 0.35 + q * 0.65;
    vec3 P = mix(C, aT, qq);
    vec3 fall = aT - C; vec3 side = normalize(vec3(-fall.z, 0.0, fall.x) + vec3(0.0001));
    float swing = sin(q * 3.14159 * 3.0) * (1.0 - q) * 0.09 * aB.z;
    P += side * swing; P.y += 0.05 * sin(q * 3.14159) * (1.0 - q);
    float a = tau * 3.2 * uTumble + seed * 6.28, land = smoothstep(0.85, 1.0, q);
    vec3 Tl = normalize(mix(vec3(cos(a), sin(a) * 0.8, sin(a * 0.7)), vec3(cos(seed * 6.28), 0.0, sin(seed * 6.28)), land));
    vec3 Nl = normalize(mix(vec3(-sin(a), cos(a), 0.3), vec3(0.0, 1.0, 0.0), land));
    vec3 Bl = normalize(cross(Nl, Tl));
    float s = aB.x * g;
    P += aQ.y * Tl * s * 0.5 + aQ.x * Bl * s * 0.32;
    mvPosition = modelViewMatrix * vec4(P, 1.0);
    vCol = aC0 * (0.82 + 0.25 * abs(dot(Nl, vec3(0.0, 1.0, 0.0))));
  }
}
gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tGround; uniform vec3 cShade;
varying vec2 vQ; varying vec3 vCol; varying vec4 vK; varying vec2 vLoc;` + COMMON)
        .replace('#include <map_fragment>', `{
  vec3 c; float kind = vK.x;
  if (kind < 0.5) {
    // the ground: his grass strokes, laid out from the foot of the wall, its edge broken stroke by stroke
    vec4 gs = texture2D(tGround, vLoc / 0.62);
    float rr = length(vLoc - vec2(0.0, -uWall));
    if (uGrow - rr + (gs.a - 0.6) * 0.16 < 0.0) discard;
    vec2 e = (vLoc - vec2(${MEADOW.u.toFixed(3)}, ${MEADOW.o.toFixed(3)})) / vec2(${MEADOW.a.toFixed(3)}, ${MEADOW.b.toFixed(3)}); float an = atan(e.y, e.x);
    float mr = length(e) / (1.0 + 0.09 * sin(3.0 * an + 0.7) + 0.06 * sin(5.0 * an + 2.1) + 0.035 * sin(11.0 * an + 0.4));
    if (mr + (gs.a - 0.62) * 0.3 > 0.97) discard;
    c = gs.rgb * 0.7 * (1.0 - 0.45 * gShade(vLoc));
    float pd = uPush.z > 0.0 ? max(0.0, 1.0 - length(vLoc - uPush.xy) / (uPush.z * 0.8)) : 0.0;
    c = mix(c, cShade, pd * 0.45);
  } else if (kind < 1.5) {
    // a blade: a flick of paint with a lighter ridge down one side
    // (dragged out dry at the top, in bristles, like his strokes)
    float br = 0.5 + 0.5 * sin(vQ.x * 7.0 + vK.z * 40.0) * sin(vQ.x * 3.1 + vK.z * 17.0);
    if (abs(vQ.x) > 0.96 || (vQ.y > 0.3 && br < smoothstep(0.3, 1.0, vQ.y) * 0.8)) discard;
    c = vCol * (0.84 + 0.16 * br + 0.1 * smoothstep(-0.2, 0.9, vQ.x));
  } else if (kind < 2.5) {
    // a dab: a little lopsided, each its own way round
    float an = vK.z * 6.2832; vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * vQ; q.x *= 1.0 + 0.45 * fract(vK.z * 7.3);
    float th = atan(q.y, q.x), r = length(q) + 0.1 * sin(th * 2.0 + vK.z * 17.0) + 0.07 * sin(th * 3.0 + vK.z * 41.0);
    if (r > 0.86) discard;
    c = vCol * (0.84 + 0.16 * (1.0 - r));
  } else {
    // a stroke: loaded and blunt where the brush came down (y = -1), its bristles dragging out dry at the other end
    float y = vQ.y, x = vQ.x, sd = vK.z;
    float w = y < -0.72 ? sqrt(max(0.0, 1.0 - pow((y + 0.72) / 0.28, 2.0))) : 1.0 - 0.3 * smoothstep(0.1, 1.0, y);
    float rag = 0.12 * (gHash(floor((y + 1.0) * 9.0) + sd * 31.0) - 0.5);
    if (abs(x) > w * 0.92 + rag) discard;
    float br = 0.5 + 0.5 * sin(x * 11.0 + sd * 40.0) * sin(x * 4.3 + sd * 17.0);
    if (y > 0.25 && br < smoothstep(0.25, 1.05, y) * 0.75) discard;
    c = vCol * (0.86 + 0.18 * br + 0.12 * smoothstep(0.1, 0.9, x) - 0.08 * smoothstep(-0.9, -0.3, -x));
  }
  // (a little greyed and held down, so the greens come out his olive and grass green, not a lawn's)
  diffuseColor.rgb = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.82) * 0.74;
}`);
    };
    m.customProgramCacheKey = () => 'poets-garden';
    const mesh = this.garden = new THREE.Mesh(geo, m);
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    mesh.matrix.makeBasis(this.T3, new THREE.Vector3(0, 1, 0), this.N3).setPosition(L.floor(0, 0)); mesh.renderOrder = 5;
    L.add(mesh);
  },

  hideAll() { this.garden.visible = false; this.lights.visible = false; this.lights.set(0, 0); this.U.uGrow.value = 0; },
  start(L, resumed) {
    if (!resumed) { this.tc = 0; this.hideAll(); }
    this.band.from(this.tc); this.bandCalm.from(this.tc);
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  back(L) { this.growFrom = this.U.uGrow.value; this.skyFrom = this.sky || 0; },
  end() { this.hideAll(); this.air.set(0); },
  reset() { this.hideAll(); this.told = false; this.tc = 0; this.air.set(0); },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return', U = this.U;
    if (showing) this.tc = L.t; else this.tc += dt;
    const t = this.tc, R = back ? L.ret : 0;
    // "Reduce motion and flashing", read as it runs
    const calm = L.calm; this.calm = calm;
    // (some of its leaves may be loose in the building tonight: src/escape/leaves.js says so after every frame, and none fall)
    const out = this.away; this.away = false; U.uLeaves.value = out ? 0 : 1;
    U.uSway.value = calm ? 0.5 : 1; U.uFlip.value = calm ? 0.64 : 0.32; U.uTumble.value = calm ? 0.45 : 1;
    U.uTime.value = t; U.uRet.value = R;
    U.uGrow.value = back ? this.growFrom * (1 - ease.inOut(ramp(R, 0.15, 1))) : GROW * ease.out(ramp(t, 0.05, 1.6));
    this.garden.visible = U.uGrow.value > 0.005 || (!back && t > 0.05);
    // his yellow sky, behind the trees
    const sky = back ? this.skyFrom * (1 - sm(R, 0, 0.7)) : calm ? sm(t, T_SKY[0], T_SKY[0] + 2.0) : sm(t, T_SKY[0], T_SKY[1]);
    this.sky = sky; this.lights.set(0, sky); this.lights.visible = sky > 0.002;
    // the toy, if it drives into the garden while it lingers
    const toy = L.k.G.vehicle, tl = toy && ph === 'linger' && Math.abs(toy.pos.y - L.y) < 0.5 ? L.local(toy.pos.x, toy.pos.z) : null;
    if (tl) U.uPush.value.set(tl.u, tl.out, 0.34, 1); else U.uPush.value.set(0, 0, 0, 0);
    // sound: the phrase, and the evening air under it
    const band = calm ? this.bandCalm : this.band;
    if (showing) band.play(t);
    const cam = L.k.G.camera.position, near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.x - L.cx, cam.z - L.cz) / 10);
    this.air.set(near * (back ? 1 - R : sm(t, 0.2, 2)) * (calm ? 0.006 : 0.009), 0.3);
    L.voice().place(L.cx + L.nx * 0.6, L.cz + L.nz * 0.6);
  },
});
