// Edward Henry Potthast, A Holiday (c. 1915), Gallery 191 (Ryan Learning Center). The word: wash.
//
// Children in white at the edge of the sea on a windy day: two girls holding up their skirts, one stooping over the
// shallows where a little red boat floats by her hands, the small ones paddling, a brown dog running in the surf at the
// left, the waves breaking white behind them. The word is the thin sheet of a spent wave running up the sand where
// they stand, the thing every child on that beach is watching for.
//
// Look at it and his beach comes out from the foot of the wall: the far sea in level strokes of ultramarine, violet and
// viridian; the shallows in broken dashes of aqua and lilac; the sand in short strokes of buff and lavender, thinning
// out into the floor at its rim in his dry strokes (the ground between them first, then the strokes one by one, a last
// few lying out on the boards), as if it had washed out of the picture. Small waves come in two trains, rise, steepen, break white and slide up the sand. Out of the
// left, where it runs in the picture, the dog comes splashing out of the surf and stands at the edge. Then the big one:
// the water draws back off the sand, the dog follows it out with its nose down; far out the swell stands up with a real
// face (the sheet itself is lifted, it is not paint on a slab), feathers white along its crest, pitches and falls with
// a burst of white; the dog's head comes up, it barks, and runs. The wash comes up the floor with a rolling white edge
// and catches it at a metre and a half, and on the white water the red boat comes out from under the picture, from the
// stooping child's hands, and rides up the floor on the wash. The wash stops in a line of lace, the sand goes dark and
// wet; the dog turns, goes up to the boat, sniffs it, hops back as it moves; the backwash draws the boat away down the
// floor and the dog chases it to the edge of the sea, bows to the sea and barks, and trots back; the boat goes in under
// the picture where it came from. Round again every nine seconds. The shallows give back the dog and the boat, broken
// into slices as water breaks what it holds. When you stop, the dog gallops off to the left and in, and the sea draws
// back to the wall's foot.
//
// What it does not do: the children are not moved or brought out (they are children: Care), and the women in the
// surf stay in the picture; nothing climbs the wall or touches the frame; there is no tune, only what a beach has (the
// surf, each wave's break and wash, the big one's fall, a small dog's yips). The dog is his few dark warm brown
// strokes built up: a low, compact skeleton (deep chest, tuck-up, a short neck carried forward and the head low, a
// muzzle with the nose on its end, soft ears that flop as it runs, round shoulders and haunches, a tail carried low with
// a curl) with his strokes on its bones and a coat of thick strokes over a dark core, lit from above in its own frame
// (the top of it a little warmer, the underneath darker), its outline the strokes' own broken edge
// (src/life/beachdog.js, shared with src/escape/beachdog.js, the dog loose in the building). With Reduce
// motion the sea runs at three quarters, the break is softer and slower, the spray lower.
//
// Three draw calls (the beach sheet, one indexed grid; the marks, one instanced quad each; the marks again as the
// shallows reflect them, where only the marks with a reflection are drawn). The sheet's shader takes the short way
// wherever the water and its wet cannot reach (dry sand only), and the shallows' work is skipped far out.
// Left out: the wind in the children's skirts and hair, and the far bathers.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { strokes as strokeTex } from './brush.js';
import { score } from './stagecraft.js';
import { cards, Dog, CELL } from './beachdog.js';

const TAU = Math.PI * 2, PI = Math.PI;
const Y0 = 0.016;                                 // the water lies this far above the boards
const P_SMALL = 3.2;                              // seconds between the waves of one train (two trains, half apart)
const T_CYC = 2.2, CYCLE = 9;                     // the play starts here, and goes round every CYCLE seconds
const BOAT_HOME = { u: 0.136, o: -0.15 };         // where the red boat is, in under the picture (the stooping child's hands)
const DOG_HOME = { u: -1.52, o: -0.16 };          // where the dog comes out and goes in (the left of the picture, where it runs)
const NM = 500;                                   // marks at most
const DOG_S = 1.35;                               // the dog a third bigger than beside his children: it carries across the room
const sst = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ the shore: the same numbers here and in the shaders
// S0: where the water's edge lies between waves (the sand comes nearer on the left, as in the picture). Each small wave
// rises far out, steepens, breaks about half a metre out, and runs up the sand a little way and back. The big one: a
// swell that rises far out, its lip pitched forward, broken; its wash runs out over the floor (R: 0 the usual edge, 1
// its furthest; below 0, the water drawn back before it comes).
const S0 = su => 0.95 + 0.05 * Math.sin(su * 2.1 + 0.4) + 0.03 * Math.sin(su * 5.3 + 1.2) - 0.14 * (1 - sst(-1.5, -0.6, su));
const shapeB = su => 0.62 + 0.38 * Math.exp(-(((su - 0.2) / 0.9) ** 2)) + 0.03 * Math.sin(su * 6.7 + 0.5);
const edgeOf = (s0, sb, R) => (R >= 0 ? s0 + R * (1.62 - s0) * sb : s0 + R * 0.45);      // (s0 = S0(su), sb = shapeB(su): kept by the marks that sit at one su)
const bigEdge = (su, R) => edgeOf(S0(su), shapeB(su), R);
const hBig = su => (0.66 + 0.24 * Math.cos((su - 0.15) * 1.3) + 0.1 * Math.sin(su * 3.7 + 0.8) + 0.05 * Math.sin(su * 8.3 + 2.1)) * (1 - sst(0.9, 1.85, Math.abs(su)));
// (s0: S0(su), for how far up the sand it runs; left out where that is not wanted, and not worked out)
const phSmall = (k, su, seaT) => { const ph = seaT / P_SMALL + 0.5 * k + 0.07 * Math.sin(su * 1.3 + k * 2.0); return ph - Math.floor(ph); };      // (its time alone)
function small(k, su, seaT, sup, o, s0) {
  const ph = seaT / P_SMALL + 0.5 * k + 0.07 * Math.sin(su * 1.3 + k * 2.0), cyc = Math.floor(ph), p = ph - cyc;
  const n = 0.5 + 0.5 * Math.sin(su * 2.3 + cyc * 1.7 + k * 3.1);
  o.p = p; o.cyc = cyc; o.n = n;
  o.c = 0.06 + 0.42 * sst(0, 0.5, p);
  o.h = (0.04 + 0.03 * n) * sst(0, 0.3, p) * (1 - sst(0.42, 0.58, p)) * (1 - sup);
  o.b = sst(0.36, 0.48, p);
  if (s0 === undefined) { o.run = 0; return o; }
  const q = clamp01((p - 0.5) / 0.5);
  o.run = s0 + (p >= 0.5 ? (0.12 + 0.12 * n) * Math.sin(PI * Math.pow(q, 0.55)) * (1 - sup) : 0);
  return o;
}
const SHORE_GLSL = (P) => /* glsl */`
uniform vec3 uO; uniform vec4 uAx; uniform float uSeaT, uSup, uSpread, uWall; uniform vec4 uBig, uRun;
float S0(float su) { return 0.95 + 0.05 * sin(su * 2.1 + 0.4) + 0.03 * sin(su * 5.3 + 1.2) - 0.14 * (1.0 - smoothstep(-1.5, -0.6, su)); }
float shapeB(float su) { return 0.62 + 0.38 * exp(-pow((su - 0.2) / 0.9, 2.0)) + 0.03 * sin(su * 6.7 + 0.5); }
float bigEdge(float su, float R) { float s0 = S0(su); return R >= 0.0 ? s0 + R * (1.62 - s0) * shapeB(su) : s0 + R * 0.45; }
float hBig(float su) { return (0.66 + 0.24 * cos((su - 0.15) * 1.3) + 0.1 * sin(su * 3.7 + 0.8) + 0.05 * sin(su * 8.3 + 2.1)) * (1.0 - smoothstep(0.9, 1.85, abs(su))); }
// one small wave of train k here: its crest (out from the wall), its height, how broken, how far up the sand; p its time
vec4 small(float k, float su, out float p, out float n) {
  float ph = uSeaT / ${P.toFixed(2)} + 0.5 * k + 0.07 * sin(su * 1.3 + k * 2.0), cyc = floor(ph); p = ph - cyc;
  n = 0.5 + 0.5 * sin(su * 2.3 + cyc * 1.7 + k * 3.1);
  float c = 0.06 + 0.42 * smoothstep(0.0, 0.5, p);
  float h = (0.04 + 0.03 * n) * smoothstep(0.0, 0.3, p) * (1.0 - smoothstep(0.42, 0.58, p)) * (1.0 - uSup);
  float b = smoothstep(0.36, 0.48, p), q = clamp((p - 0.5) / 0.5, 0.0, 1.0);
  float run = S0(su) + step(0.5, p) * (0.12 + 0.12 * n) * sin(3.14159 * pow(q, 0.55)) * (1.0 - uSup);
  return vec4(c, h, b, run);
}
// a wave's shape across it: steep in front (towards the room), long behind
float prof(float x, float steep) { return x > 0.0 ? exp(-pow(x / mix(0.09, 0.034, steep), 2.0)) : exp(-pow(x / 0.16, 2.0)); }
`;

// ------------------------------------------------------------------ the big wave, on the show's clock (tc: seconds into the cycle)
function bigAt(tc, o) {
  const rise = sst(2.7, 3.85, tc);
  o.c = 0.05 + 0.38 * sst(2.7, 3.95, tc) + 0.09 * sst(3.9, 4.25, tc);
  o.h = 0.24 * rise * (1 - sst(4.0, 4.42, tc));
  o.b = sst(3.95, 4.15, tc) * (1 - sst(4.6, 5.2, tc));
  o.lean = sst(3.55, 4.0, tc) * (1 - sst(4.02, 4.25, tc));
  let R;
  if (tc < 2.9) R = 0;
  else if (tc < 4.1) R = -0.22 * sst(2.9, 3.9, tc);
  else if (tc < 5.45) R = -0.22 + 1.22 * ease.out((tc - 4.1) / 1.35);
  else if (tc < 6.35) R = 1 + 0.025 * Math.sin(PI * (tc - 5.45) / 0.9);
  else if (tc < 7.95) R = 1 - 1.15 * ease.inOut((tc - 6.35) / 1.6);
  else R = -0.15 * (1 - sst(7.95, 8.9, tc));
  o.R = R;
  o.adv = tc > 4.1 && tc < 5.45 ? sst(4.1, 4.22, tc) * (1 - sst(4.95, 5.45, tc)) : 0;
  o.lace = sst(5.25, 5.65, tc) * (1 - sst(7.2, 9.4, tc));
  o.wet = sst(4.4, 5.4, tc) * (1 - sst(8.2, 10.9, tc));
  o.sup = sst(2.55, 3.1, tc) * (1 - sst(7.7, 8.9, tc));
  return o;
}
const _BG = {}, _F0 = {}, _F1 = {}, _FO = { face: 0, speed: 0 };
const tcOf = t => (t < T_CYC ? t : T_CYC + ((t - T_CYC) % CYCLE));

// ------------------------------------------------------------------ the dog's day, on the same clock
// [time, along, out, which way it faces (0: out into the room, PI: to the sea) or null (the way it is going)]
const DOG_WAKE = [[0.8, DOG_HOME.u, DOG_HOME.o, null], [1.12, -1.44, 0.26, null], [1.52, -1.16, 0.74, null], [1.92, -0.84, 0.98, null], [T_CYC, -0.64, 1.04, PI]];
const DOG_CYC = [
  [2.2, -0.64, 1.04, PI], [2.55, -0.62, 1.05, PI],
  [2.8, -0.6, 1.2, PI], [3.3, -0.6, 1.2, PI],                       // a wave at its feet: it skips back, and bows to it
  [3.72, -0.5, 0.93, PI], [4.12, -0.48, 0.9, PI],                   // out after the water as it draws back; nose down; then up, still
  [4.36, -0.5, 1.02, null], [4.8, -0.74, 1.3, null], [5.22, -0.32, 1.47, null],     // away from the wash, across the look and never at it
  [5.45, -0.16, 1.58, 1.0], [5.72, -0.16, 1.58, 1.9], [5.98, -0.15, 1.57, 1.9],     // caught; round to face it
  [6.28, 0.05, 1.5, 1.9], [6.46, 0.07, 1.5, 1.9], [6.62, 0.03, 1.57, 1.9],         // up to the boat; a hop back as it goes
  [7.02, 0.12, 1.3, null], [7.5, 0.22, 1.07, null], [7.86, 0.28, 0.93, null],      // after it
  [8.05, 0.3, 0.9, PI], [8.62, 0.3, 0.9, PI],                       // a bow at the edge of the sea
  [9.25, 0.16, 1.03, null], [10.2, -0.3, 1.08, null], [10.88, -0.58, 1.05, null], [11.2, -0.64, 1.04, PI],
];
const DOG_BOW = [[2.86, 3.28], [7.9, 8.36]], DOG_SNIFF = [[3.38, 3.74], [6.1, 6.44]], DOG_ALERT = [[3.74, 4.14]];
const DOG_BARK = [3.8, 5.62, 8.06];
const win = (t, list, e = 0.12) => { let k = 0; for (const [a, b] of list) k = Math.max(k, sst(a, a + e, t) * (1 - sst(b - e, b, t))); return k; };

// A path through keys [t, u, o, ...] (cubic, with no overshoot where it stands still): pos(t) -> {u, o}
function keyPath(keys) {
  const n = keys.length, m = keys.map((k, i) => {
    if (i === 0 || i === n - 1) return [0, 0];
    const a = keys[i - 1], b = keys[i + 1], still = (p, q) => Math.hypot(p[1] - q[1], p[2] - q[2]) < 1e-3;
    if (still(a, k) || still(k, b)) return [0, 0];
    return [(b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0])];
  });
  return (t, o) => {
    if (t <= keys[0][0]) { o.u = keys[0][1]; o.o = keys[0][2]; return o; }
    if (t >= keys[n - 1][0]) { o.u = keys[n - 1][1]; o.o = keys[n - 1][2]; return o; }
    let i = 0; while (keys[i + 1][0] < t) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], s = (t - a[0]) / h, s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    o.u = h00 * a[1] + h10 * h * m[i][0] + h01 * b[1] + h11 * h * m[i + 1][0];
    o.o = h00 * a[2] + h10 * h * m[i][1] + h01 * b[2] + h11 * h * m[i + 1][1];
    o.i = i; o.s = s;
    return o;
  };
}
// which way it faces at t: the keys' own, or the way it is going, blended across a segment where one gives way to the other
function faceOf(keys, path, t) {
  const n = keys.length; let i = 0;
  if (t <= keys[0][0]) i = 0; else if (t >= keys[n - 1][0]) i = n - 2; else while (keys[i + 1][0] < t) i++;
  const a = keys[i], b = keys[i + 1], s = clamp01((t - a[0]) / (b[0] - a[0]));
  const p0 = path(t - 0.06, _F0), p1 = path(t + 0.06, _F1), du = p1.u - p0.u, dout = p1.o - p0.o, sp = Math.hypot(du, dout) / 0.12;
  const go = Math.atan2(du, dout);
  const fa = a[3] == null ? go : a[3], fb = b[3] == null ? go : b[3];
  let f = fa + wrapA(fb - fa) * sst(0, 1, s);
  if (a[3] == null && b[3] == null) f = go;
  _FO.face = f; _FO.speed = sp; return _FO;
}

// ------------------------------------------------------------------ the boat, on the same clock: where it is (along, out), its heading
function boatAt(tc, o) {
  o.on = tc > 4.1 && tc < 7.98;
  if (!o.on) { o.u = BOAT_HOME.u; o.o = BOAT_HOME.o; o.f = 0.2; o.toss = 0; return o; }
  const R = bigAt(tc, _BG).R;
  if (tc < 6.35) {
    const a = clamp01((tc - 4.12) / 0.38), s1 = tc < 4.5 ? -0.15 + 0.7 * ease.out(a) : 0.55 + (tc - 4.5) * 1.15;
    o.u = BOAT_HOME.u + 0.13 * sst(4.2, 6.2, tc);
    o.o = Math.min(s1, bigEdge(o.u, R) - 0.13);
    o.f = lerp(0.25, 1.25, sst(5.3, 6.3, tc));
  } else {
    const q = (tc - 6.35) / 1.6, from = bigEdge(BOAT_HOME.u + 0.13, 1) - 0.13;
    o.u = BOAT_HOME.u + 0.13 * (1 - sst(0.1, 0.95, q));
    o.o = lerp(from, BOAT_HOME.o, Math.pow(sst(0, 1, q), 1.35));
    o.f = 1.25 + 1.35 * sst(0.05, 0.6, q);
  }
  o.toss = sst(-0.1, 0.25, -Math.abs(o.o - 0.42) + 0.25);      // (tossed in the surf)
  return o;
}

lifeFor(71573, {
  title: /^A Holiday/,
  word: 'wash',
  stage: { out: 1.8, half: 1.9, cam: { dist: 3.1, height: 1.05, side: 0.34, fov: 58, lookU: -0.04, lookOut: 0.95, lookH: 0.74 } },
  wake: T_CYC, ret: 2.4,

  build(L) {
    const col = (h, k = 0.12) => L.pal.near(h, k);
    this.L = L; this.OP = {}; this.aT = 0; this.O = L.floor(0, 0, V3()); this.Hd = V3(); this.Up = V3(); this.Rt = V3(); this.bp = V3();
    this.v = V3(); this.w = V3(); this.e = V3(); this.a = V3(); this.b = V3(); this.c3 = new THREE.Color();
    this.buildGround(L, col);
    // his marks: the surf, the spray, the foam on the wash, the boat and the dog, and the shallows giving them back
    const C = this.C = cards(NM, { mirror: true });
    C.u.uY0.value = L.y + Y0; C.u.uGain.value = 0.8;
    L.add(C.mesh); L.add(C.mirror);
    this.dog = new Dog(h => col(h, 0.08), DOG_S, 0.8);      // (its marks are drawn at the sea's 0.8: lifted back, so it is the loose dog's own brown)
    this.pathW = keyPath(DOG_WAKE); this.pathC = keyPath(DOG_CYC);
    // the dog's stride, counted out once along its whole day (its feet are set down by it, so none slides)
    this.phTab = new Float32Array(Math.ceil((T_CYC + CYCLE) * 120) + 2);
    { let ph = 0; const o0 = {}, o1 = {};
      for (let i = 0; i < this.phTab.length; i++) {
        const t = i / 120, P = t < T_CYC ? this.pathW : this.pathC; P(t - 1 / 240, o0); P(t + 1 / 240, o1);
        const v = Math.hypot(o1.u - o0.u, o1.o - o0.o) * 120, run = sst(0.5, 0.95, v);
        this.phTab[i] = ph; ph += v / lerp(0.2, 0.62, run) / 120;
      } }
    this.cols = {
      foam: col('#f3f0e2', 0.05), foamSh: col('#b7c3c5', 0.1), foamLav: col('#c9c1d6', 0.08), aqua: col('#9fd3c6', 0.1), turq: col('#5aa89e', 0.1),
      red: col('#c63a28', 0.04), redDk: col('#7d1d16', 0.05), sail: col('#f2ede0', 0.05), mast: col('#4a3426', 0.1), cream: col('#e6dcc2', 0.08),
    };
    // the foam's own places along the shore (fixed, so it does not crawl)
    const R = this.R = (() => { let s = 71573; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
    this.crest = Array.from({ length: 22 }, (_, i) => ({ u: -1.72 + 3.44 * (i + 0.5) / 22 + (R() - 0.5) * 0.08, s: 0.75 + 0.5 * R(), r: R() }));
    this.bigCrest = Array.from({ length: 30 }, (_, i) => ({ u: -1.42 + 2.9 * (i + 0.5) / 30 + (R() - 0.5) * 0.06, s: 0.75 + 0.5 * R(), r: R() }));
    this.spray = Array.from({ length: 64 }, () => ({ u: -1.25 + 2.6 * R(), vy: 0.62 + 0.55 * R(), vo: 0.2 + 0.45 * R(), vu: 0.1 + 0.22 * R(), t0: 4.0 + 0.3 * R(), s: 0.02 + 0.03 * R(), r: R() }));
    this.front = Array.from({ length: 34 }, (_, i) => ({ u: -1.6 + 3.2 * (i + 0.5) / 34 + (R() - 0.5) * 0.07, s: 0.7 + 0.6 * R(), r: R() }));
    this.lace = Array.from({ length: 22 }, (_, i) => ({ u: -1.5 + 3.0 * (i + 0.5) / 22 + (R() - 0.5) * 0.08, s: 0.8 + 0.4 * R(), r: R() }));
    this.whiteWater = Array.from({ length: 16 }, (_, i) => ({ u: -1.7 + 3.4 * (i + 0.5) / 16 + (R() - 0.5) * 0.1, s: 0.7 + 0.6 * R(), r: R() }));
    for (const q of [...this.front, ...this.lace, ...this.whiteWater]) { q.s0 = S0(q.u); q.sb = shapeB(q.u); }      // (the shore where each sits, once)
    this.wv = {}; this.bg = {}; this.bt = {}; this.dp = {}; this.pose = { v: 0, ph: 0, bow: 0, bark: 0, sniff: 0, alert: 0, wag: 0, wagPh: 0, look: 0, calm: false };
    // (none of it is drawn into the polished floor's own reflection: the beach is its own floor, and holds its own)
    { const fl = L.k.museum.floors; if (fl) for (const o of [this.ground, C.mesh, C.mirror]) if (!fl.includes(o)) fl.push(o); }
    this.lap = L.voice().loop({ lp: 640, hp: 90 });
    this.T = 0; this.off = 0; this.seaT = 0; this.seaOff = 0; this.calmWas = false; this.dogOut = false;
    this.hide();
  },

  // ---------------------------------------------------------------- the beach: one sheet, one shader
  buildGround(L, col) {
    const NU = 96, rows = [];
    for (let o = -L.wall + 0.006; o < 0.8; o += 0.022) rows.push(o);
    for (let o = 0.8; o <= 2.12; o += 0.048) rows.push(o);
    const us = [], idx = [], NR = rows.length;
    for (let i = 0; i <= NU; i++) for (let j = 0; j < NR; j++) us.push(-2 + 4 * i / NU, rows[j]);
    for (let i = 0; i < NU; i++) for (let j = 0; j < NR - 1; j++) { const a = i * NR + j, b = (i + 1) * NR + j; idx.push(a, b, b + 1, a, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(us.length / 2 * 3), 3)); g.setAttribute('aUS', new THREE.Float32BufferAttribute(us, 2)); g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(this.O.clone(), 6);
    const hex = c => '#' + c.getHexString(), cc = (h, k = 0.1) => hex(col(h, k));
    // his paint: the far sea in level strokes of ultramarine, violet, viridian and white; the shallows in broken dashes
    // of aqua, pale green and lilac; the sand in short strokes of buff, peach and lavender
    const tFar = strokeTex({ size: 256, seed: 7157, n: 1500, len: [14, 46], width: [3, 7], bend: 0.12, lift: 0.2, base: cc('#3a4a86'),
      colors: [['#33437e', 4], ['#4a4f95', 3], ['#5f5196', 2.4], ['#2f6f73', 2.6], ['#3f8a7c', 1.6], ['#6f7fb8', 1.4], ['#dfe6e6', 0.9], ['#9cb8c8', 1]].map(([c, w]) => [cc(c), w]), angle: (x, y, r) => (r() - 0.5) * 0.18 });
    const tSh = strokeTex({ size: 256, seed: 7158, n: 1700, len: [10, 34], width: [3, 7], bend: 0.18, lift: 0.22, base: cc('#86c4b8'),
      colors: [['#8fcabd', 4], ['#a5d6c9', 3], ['#73b5ad', 2.5], ['#b9ddd1', 2], ['#b5a9c9', 1.2], ['#d9ecdf', 1.2], ['#5e9f9a', 1.2], ['#eef3e6', 0.6]].map(([c, w]) => [cc(c), w]), angle: (x, y, r) => (r() - 0.5) * 0.3 });
    const tSand = strokeTex({ size: 256, seed: 7159, n: 2400, len: [12, 30], width: [3, 6], bend: 0.25, lift: 0.08, base: cc('#c8b39c'),
      colors: [['#cbb69c', 5], ['#d3bea2', 3], ['#c2ad99', 3], ['#bcaaa8', 2.4], ['#d9c3a6', 1.6], ['#b3a3a5', 1.2], ['#d6c9b6', 1.4], ['#c6a48d', 0.8]].map(([c, w]) => [cc(c), w]), angle: (x, y, r) => (r() - 0.5) * 0.5 });
    // his foam: a lace of small loops, grey (the shader colours it)
    const tLace = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); let s = 9; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      q.fillStyle = '#000'; q.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 520; i++) { const x = r() * 256, y = r() * 256, rr = 2 + r() * 9, w = 1 + r() * 2.2; q.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * r()})`; q.lineWidth = w;
        for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { q.beginPath(); q.ellipse(x + ox, y + oy, rr * 1.5, rr, 0, 0, TAU); q.stroke(); } }
      for (let i = 0; i < 140; i++) { const x = r() * 256, y = r() * 256, rr = 2 + r() * 5; q.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * r()})`; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { q.beginPath(); q.ellipse(x + ox, y + oy, rr * 1.6, rr, 0, 0, TAU); q.fill(); } }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    const u = this.gu = {
      uO: { value: this.O }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uWall: { value: L.wall - 0.004 },
      uSeaT: { value: 0 }, uTime: { value: 0 }, uSup: { value: 0 }, uSpread: { value: 0 }, uCalm: { value: 0 }, uGain: { value: 0.64 },
      uBig: { value: new THREE.Vector4() }, uRun: { value: new THREE.Vector4() }, uShade: { value: new THREE.Vector4(9, 9, 0.1, 0) }, uShade2: { value: new THREE.Vector4(9, 9, 0.1, 0) },
      tFar: { value: tFar }, tSh: { value: tSh }, tSand: { value: tSand }, tLace: { value: tLace },
      cDeep: { value: col('#2f3d78', 0.1) }, cViolet: { value: col('#5a4d8c', 0.1) }, cViri: { value: col('#256c60', 0.1) }, cTurq: { value: col('#4fa79b', 0.1) },
      cGlass: { value: col('#7fd0bf', 0.06) }, cAqua: { value: col('#93cdbf', 0.1) }, cPale: { value: col('#cfe5da', 0.08) }, cFoam: { value: col('#f6f3e6', 0.04) }, cFoamSh: { value: col('#aebcc3', 0.1) },
      cWet: { value: col('#8d8494', 0.12) }, cSun: { value: col('#fff2d8', 0.04) },
    };
    const m = this.groundM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false, side: THREE.DoubleSide });
    const DECL = 'varying vec2 vUS; varying float vH;\n' + SHORE_GLSL(P_SMALL);
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUS;\n' + DECL)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vUS = aUS; vH = 0.0;
  vec3 ALG = vec3(uAx.x, 0.0, uAx.y), OUT = vec3(uAx.z, 0.0, uAx.w);
  {
    float su = aUS.x, so = aUS.y;
    float sea = 1.0 - smoothstep(0.55, 0.85, so);
    float p0, n0, p1, n1; vec4 w0 = small(0.0, su, p0, n0), w1 = small(1.0, su, p1, n1);
    float h = w0.y * prof(so - w0.x, smoothstep(0.15, 0.42, p0)) + w1.y * prof(so - w1.x, smoothstep(0.15, 0.42, p1));
    float hb = uBig.y * hBig(su), fb = prof(so - uBig.x, clamp(uBig.w + 0.6 * smoothstep(0.08, 0.22, uBig.y), 0.0, 1.0));
    h += hb * fb;
    // (the big one's lip, pitched forward over its face)
    float shift = uBig.w * hb * fb * fb * fb * 0.6 * sea;
    h *= sea * smoothstep(0.0, 0.5, uSpread);
    // (the wash as it runs: a low roll of water at its front)
    float eB = bigEdge(su, uRun.x);
    h += uRun.y * 0.014 * exp(-pow((so - eB + 0.035) / 0.045, 2.0));
    // (the beach rises a little from the boards; its rim lies down on them)
    float base = 0.005 + ${(Y0 - 0.005).toFixed(4)} * (1.0 - smoothstep(1.6, 2.1, so)) * (1.0 - smoothstep(1.45, 1.95, abs(su)));
    transformed = uO + ALG * su + OUT * (so + shift);
    transformed.y = uO.y + base + h;
    vH = h;
  }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
${DECL}
uniform float uTime, uCalm, uGain; uniform vec4 uShade, uShade2;
uniform sampler2D tFar, tSh, tSand, tLace; uniform vec3 cDeep, cViolet, cViri, cTurq, cGlass, cAqua, cPale, cFoam, cFoamSh, cWet, cSun;
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 fCol; float fA;`)
        .replace('#include <map_fragment>', `#include <map_fragment>
{
float su = vUS.x, so = vUS.y;
vec3 V = normalize(cameraPosition - lifeP);
{
  vec4 ts = texture2D(tSand, vUS / 0.5);
  // ---- the outline: in lobes; it spreads from the wall's foot, and draws back to it. Over its last third of a metre
  // the sand thins out into the floor in his dry strokes: the ground between the strokes goes first, scumbled thin,
  // then the strokes one by one, and a last few lie out on the boards beyond it
  float lob = 0.07 * sin(su * 2.3 + 0.6) + 0.05 * sin(su * 5.9 + 2.0) + 0.03 * sin(su * 12.0 + 1.0);
  float reach = (1.9 + lob - 0.28 * pow(abs(su) / 1.9, 2.0)) * uSpread;
  float side = (0.4 + 1.42 * uSpread) - abs(su - 0.04) + 0.05 * sin(so * 6.0 + su * 2.0);
  float inside = min(reach - so, side), thin = 1.0 - clamp(inside / 0.34, 0.0, 1.0);
  fA = 1.0;
  if (thin > 0.0) {
    if (inside > 0.0) {
      float ground = 1.0 - smoothstep(0.012, 0.03, abs(ts.a - 0.353));
      float nz = texture2D(tSh, vUS / 0.31).a;
      float scum = clamp(1.0 - thin * 1.9 + (nz - 0.62) * 0.9, 0.0, 1.0);
      float keep = smoothstep(0.0, 0.05, ts.a - (0.36 + 0.6 * thin));
      fA = mix(keep, scum * 0.9, ground);
    } else {
      vec4 t2 = texture2D(tSand, vUS / 0.37 + vec2(0.31, 0.57));
      fA = smoothstep(0.0, 0.04, t2.a - (0.9 - inside * 1.1));
      ts = t2;
    }
  }
  if (fA < 0.01) discard;
  float s0 = S0(su), eB = bigEdge(su, uRun.x);
  float wetLim = max(s0 + 0.3, mix(s0, bigEdge(su, 1.03), uRun.w));
  float lim = max(max(eB, s0 + 0.26), wetLim) + 0.06;
  if (uRun.z > 0.01) lim = max(lim, bigEdge(su, 1.02) + 0.08);
  vec3 c; float water = 0.0;
  if (so > lim) {
    // ---- (dry sand only, past anywhere the water or its wet can reach now: his buff and lilac strokes)
    c = ts.rgb;
  } else {
  // ---- the sea
  float p0, n0, p1, n1; vec4 w0 = small(0.0, su, p0, n0), w1 = small(1.0, su, p1, n1);
  float edge = max(eB, max(w0.w, w1.w));
  vec4 tl = texture2D(tLace, vec2(su / 0.42, so / 0.3 - uSeaT * 0.02));
  float rag = (ts.a - 0.6) * 0.035 + 0.008 * sin(su * 23.0 + so * 4.0);
  water = 1.0 - smoothstep(edge - 0.012, edge + 0.004, so + rag);
  float depth = clamp((edge - so) / 0.6, 0.0, 1.0);
  float farS = 1.0 - smoothstep(0.32, 0.72, so + 0.06 * sin(su * 1.7));
  float fr = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
  // far out: his level strokes, darker at the wall's foot, the far whitecaps coming in in rows
  vec4 tf = texture2D(tFar, vec2(su / 0.8, so / 0.28 - uSeaT * 0.03));
  vec3 sea = tf.rgb * (0.78 + 0.3 * smoothstep(0.0, 0.4, so));
  float roll = fract(so / 0.13 - uSeaT * 0.22 + 0.25 * sin(su * 1.7 + 0.4));
  float cap = smoothstep(0.0, 0.04, roll) * (1.0 - smoothstep(0.05, 0.14, roll)) * smoothstep(0.55, 0.7, tf.a) * (1.0 - smoothstep(0.32, 0.5, so));
  sea = mix(sea, cFoam * 0.95, cap * 0.75);
  c = sea;
  if (farS < 0.999) {
    // the shallows: glass the colour of his sky, broken in dashes, the sand coming up through it as it thins
    vec4 tw = texture2D(tSh, vec2(su / 0.55 + 0.013 * sin(so * 9.0 + uSeaT), so / 0.2 - uSeaT * 0.012));
    vec3 shal = mix(tw.rgb, cAqua, 0.25);
    shal = mix(shal, cTurq, smoothstep(0.35, 0.9, depth) * 0.45);
    shal = mix(shal, cPale, fr * 0.55);
    shal = mix(shal, ts.rgb * vec3(0.92, 0.97, 0.98), pow(1.0 - depth, 3.0) * 0.5);
    // (level ripples of light)
    float rp = sin(so * 38.0 - uSeaT * 3.0 + 2.0 * sin(su * 3.1)) * 0.5 + 0.5;
    shal += cPale * pow(rp, 6.0) * 0.12 * (1.0 - farS);
    // (his glitter: the sun in it, flecks of white)
    vec2 gc = floor(vec2(su / 0.024, so / 0.014)); float gh = h21(gc);
    float tw2 = mix(step(0.5, fract(gh * 7.0 + uTime * (0.7 + gh))), 0.6, uCalm);
    shal = mix(shal, cFoam, step(0.982, gh) * tw2 * (1.0 - farS) * smoothstep(0.1, 0.4, depth) * 0.85);
    c = mix(shal, sea, farS);
  }
  // ---- the waves: green glass in the face where it thins under the crest, dark low down, white where they break,
  // and the white water after
  for (int k = 0; k < 3; k++) {
    float wc, wh, wb, wp;
    if (k == 0) { wc = w0.x; wh = w0.y; wb = w0.z; wp = p0; } else if (k == 1) { wc = w1.x; wh = w1.y; wb = w1.z; wp = p1; } else { wc = uBig.x; wh = uBig.y * hBig(su); wb = uBig.z; wp = 0.3 + 0.2 * smoothstep(0.0, 1.0, uBig.w + wb); }
    float x = so - wc, hh = wh / (k == 2 ? 0.24 : 0.07), steep = smoothstep(0.15, 0.42, wp);
    if (wh > 0.004) {
      float face = smoothstep(-0.01, 0.015, x) * (1.0 - smoothstep(0.04, 0.12, x));
      vec4 tfc = texture2D(tFar, vec2(su / 0.5 + 0.3 * float(k), x / 0.07 + wp * 2.0));
      vec3 fc = mix(cGlass, cViri, smoothstep(0.0, 0.08, x));
      fc = mix(fc, tfc.rgb * vec3(0.75, 1.05, 1.0), 0.35 + 0.25 * smoothstep(0.02, 0.08, x));
      c = mix(c, fc, face * clamp(hh, 0.0, 1.0) * 0.85);
      c = mix(c, mix(cDeep, cViolet, 0.4), (1.0 - smoothstep(-0.18, 0.0, x)) * smoothstep(-0.3, -0.05, x) * clamp(hh, 0.0, 1.0) * 0.35);
      float top = exp(-pow(x / 0.03, 2.0)) * smoothstep(0.3, 0.7, hh);
      c = mix(c, cFoam, top * smoothstep(0.35, 0.6, tl.r + 0.4 * steep) * (0.3 + 0.7 * max(wb, steep * 0.5)));
    }
    // (the white water: a band of foam that runs on from where it broke towards the edge)
    if (k < 2 && wb > 0.01) {
      float q = clamp((wp - 0.45) / 0.55, 0.0, 1.0), run = k == 0 ? w0.w : w1.w, fp = mix(0.48, max(run, 0.6), q);
      float band = exp(-pow((so - fp) / mix(0.06, 0.16, q), 2.0)) * wb * (1.0 - q);
      c = mix(c, mix(cFoamSh, cFoam, tl.g), band * smoothstep(0.35, 0.6, tl.r + 0.25 * (1.0 - q)) * 0.9);
    }
  }
  // (the big one's white water, after it breaks: a field of it from the surf in to the front of the wash)
  {
    float bw = uBig.z;
    float band = smoothstep(0.35, 0.5, so) * (1.0 - smoothstep(eB - 0.25, eB + 0.02, so)) * bw;
    c = mix(c, mix(cFoamSh, cFoam, tl.g), band * smoothstep(0.3, 0.62, tl.r + 0.2 * bw) * 0.85);
  }
  // ---- the edge of the water: a thin lace of foam; thick and rolling at the front of the wash while it runs; and
  // the line of lace it leaves at the top of its run
  float lf = 1.0 - smoothstep(0.0, mix(0.035, 0.1, uRun.y), edge - so);
  float laceK = smoothstep(0.4, 0.62, tl.r + 0.35 * uRun.y);
  vec3 foamC = mix(cFoamSh, cFoam, smoothstep(0.2, 0.8, tl.g + 0.3 * (1.0 - fr)));
  c = mix(c, foamC, lf * laceK * water * mix(0.7, 0.95, uRun.y));
  float topLine = exp(-pow((so - bigEdge(su, 1.02) + 0.01) / 0.022, 2.0)) * uRun.z;
  // ---- the sand: dry, his buff and lilac; wet, darker, with the sky in it in streaks down the beach
  vec3 sand = ts.rgb;
  float wet = 1.0 - smoothstep(wetLim - 0.12, wetLim + 0.03, so + rag);
  vec4 tws = texture2D(tSh, vec2(su / 0.25, so / 1.4));
  vec3 wetC = mix(cWet * (0.85 + 0.3 * ts.r), mix(cPale, tws.rgb, 0.4), (0.3 + 0.45 * fr) * (0.5 + 0.5 * smoothstep(0.4, 0.8, tws.a)));
  sand = mix(sand, wetC, wet);
  sand = mix(sand, foamC, topLine * smoothstep(0.42, 0.6, tl.r) * (1.0 - water) * 0.9);
  c = mix(sand, c, water);
  }
  // (the thinning sand at the rim is drier and paler)
  c = mix(c, c * 1.05 + vec3(0.015), thin * 0.6 * (1.0 - water));
  // ---- soft shadows: the dog's and the boat's
  float sd = length((vUS - uShade.xy) * vec2(1.0, 1.5)) / uShade.z, sb = length((vUS - uShade2.xy) * vec2(1.0, 1.4)) / uShade2.z;
  c *= 1.0 - 0.34 * uShade.w * (1.0 - smoothstep(0.35, 1.0, sd)) - 0.3 * uShade2.w * (1.0 - smoothstep(0.35, 1.0, sb));
  fCol = c * uGain * 1.08;
  fA *= mix(1.0, 0.97, water);
}
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'potthast-beach';
    const mesh = this.ground = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5;
    L.add(mesh);
  },

  // (one options object for every mark, filled as each is laid: nothing is made fresh each frame)
  op(cell, lift, mirror = 0, alpha = 1, turn = 0, long = 0) { const O = this.OP; O.cell = cell; O.lift = lift; O.mirror = mirror; O.alpha = alpha; O.turn = turn; O.long = long; O.ext = null; return O; },

  hide() { this.groundM.visible = false; this.C.mesh.visible = false; this.C.mirror.visible = false; this.C.mesh.material.visible = false; this.C.mirror.material.visible = false; },
  show() { this.groundM.visible = true; this.C.mesh.material.visible = true; this.C.mirror.material.visible = true; },

  // The sound: only what the beach has. The surf, each wave's break and its wash; the big one gathering, its fall, its
  // wash running and drawing back; a small dog's yips.
  band(L, calm, dog = true) {
    const s = score(L), soft = calm ? 0.6 : 1, att = calm ? 0.06 : 0.004;
    s.loop(0.55, P_SMALL / 2, [{ t: 0, noise: true, d: 1.2, vol: 0.011 * soft, lp: 900, attack: 0.09 }, { t: 0.35, noise: true, d: 0.9, vol: 0.0045 * soft, hp: 2600, attack: 0.25 }]);
    const cyc = [
      { t: 3.15, noise: true, d: 1.0, vol: 0.022 * soft, lp: 230, attack: 0.7 },
      { t: 4.02, noise: true, d: 1.9, vol: (calm ? 0.024 : 0.05), lp: 1500, attack: calm ? 0.25 : 0.012 },
      { t: 4.02, noise: true, d: 2.4, vol: (calm ? 0.03 : 0.055), lp: 360, attack: calm ? 0.3 : 0.02 },
      { t: 4.3, noise: true, d: 1.3, vol: 0.012 * soft, hp: 1800, attack: 0.25 },
      { t: 6.45, noise: true, d: 1.6, vol: 0.009 * soft, bp: 2400, q: 0.8, attack: 0.35 },
    ];
    if (dog) for (const tb of DOG_BARK) { cyc.push({ t: tb, f: 760, d: 0.085, type: 'square', vol: 0.0075 * soft, to: 540, attack: att + 0.004 }); cyc.push({ t: tb, noise: true, d: 0.07, vol: 0.006 * soft, bp: 1300, q: 1.2, attack: att + 0.002 }); }
    s.loop(T_CYC, CYCLE, cyc.map(e => ({ ...e, t: e.t - T_CYC })));
    // (its first splash out of the surf)
    if (dog) s.hit(1.1, { d: 0.5, vol: 0.008 * soft, hp: 1400, attack: 0.03 });
    return s.done();
  },

  start(L, resumed) {
    this.aT = 0;
    this.show();
    if (resumed) { this.off = this.T - L.t; this.sc = this.band(L, L.calm, !this.bandOut); this.sc.from(this.T); return; }
    this.T = 0; this.off = 0; this.seaT = 0; this.seaOff = 0; this.calmWas = L.calm; this.retFrom = null;
    this.sc = this.band(L, L.calm, !this.bandOut); this.sc.from(0);
  },
  back(L) {
    // note where the dog and the boat are, to take them home from there
    const t = this.T, tc = tcOf(t), d = (t < T_CYC ? this.pathW : this.pathC)(t < T_CYC ? t : tc, {}), f = faceOf(t < T_CYC ? DOG_WAKE : DOG_CYC, t < T_CYC ? this.pathW : this.pathC, t < T_CYC ? t : tc);
    const bt = boatAt(tc, {});
    this.retFrom = { u: d.u, o: d.o, face: f.face, bu: bt.u, bo: bt.o, bon: bt.on, bf: bt.f, t, ph: this.pose.ph };
  },
  end() { this.hide(); this.lap.set(0); },
  reset() { this.hide(); if (this.lap) this.lap.set(0); },

  // the water's edge here now, on the processor (without its ragged margin)
  edgeAt(su) { const S = this.bg, s0 = S0(su), a = small(0, su, this.seaT, S.sup, this.wv, s0).run, b = small(1, su, this.seaT, S.sup, this.wv, s0).run; return Math.max(edgeOf(s0, shapeB(su), S.R), a, b); },
  // a point on the stage (along, out, up) in the world
  W(su, so, y, into) { const L = this.L; return into.set(this.O.x + L.tx * su + L.nx * so, this.O.y + y, this.O.z + L.tz * su + L.nz * so); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return', calm = L.calm;
    if (showing) this.T = L.t + this.off; else this.T += dt;
    const t = this.T, tc = tcOf(t), U = this.gu, C = this.C, cam = L.k.G.camera.position;
    // the sea's own clock: three quarters as quick with "Reduce motion" (and no jump when the setting changes)
    const sp = calm ? 0.75 : 1; if (calm !== this.calmWas) { this.seaOff = this.seaT - t * sp; this.calmWas = calm; if (this.sc) { this.sc = this.band(L, calm, !this.bandOut); this.sc.from(t); } }
    // (is the dog out in the building? src/escape/beachdog.js says so after every frame, through hide(): then the beach
    // plays without it, and without its yips)
    const dogOut = this.dogOut; this.dogOut = false;
    if (dogOut !== !!this.bandOut) { this.bandOut = dogOut; if (this.sc) { this.sc = this.band(L, calm, !dogOut); this.sc.from(t); } }
    this.seaT = t * sp + this.seaOff;
    const r = back ? L.ret : 0, out = back ? 1 - ease.inOut(ramp(r, 0.3, 1)) : 1;
    const spread = ease.out(ramp(t, 0.05, 1.7)) * out;
    // the big wave, only once the play has begun
    const B = this.bg; if (t >= T_CYC) bigAt(tc, B); else bigAt(0, B);
    const bigK = back ? 1 - ramp(r, 0, 0.5) : 1;
    U.uSeaT.value = this.seaT; U.uTime.value = t; U.uSpread.value = spread; U.uCalm.value = calm ? 1 : 0; U.uSup.value = B.sup;
    U.uBig.value.set(B.c, B.h * bigK * (calm ? 0.7 : 1), B.b, B.lean * bigK * (calm ? 0.6 : 1));
    U.uRun.value.set(B.R * (back ? 1 - ramp(r, 0, 0.45) : 1), B.adv * bigK, B.lace * bigK, B.wet * bigK);
    if (this.sc && showing && !L.quiet) this.sc.play(t);
    // (the sea's level and where its sound is: eased by the audio itself, so set ten times a second, not every frame)
    if ((this.aT -= dt) <= 0) { this.aT = 0.1; this.lap.set((calm ? 0.006 : 0.009) * spread); L.voice().place(); }

    C.begin();
    const col = this.cols, cc = this.c3, P = this.v, Q = this.w, wv = this.wv, R0 = B.R;
    const seaLift = sst(0, 0.5, spread), SY = L.y + Y0;
    // ---- the small waves: clots of white along each crest as it steepens; tumbling down its face as it breaks
    const reach = (0.45 + 1.5 * spread) ** 2;
    for (let k = 0; k < 2; k++) for (const q of this.crest) {
      if (q.u * q.u > reach) continue; const p0 = phSmall(k, q.u, this.seaT); if (p0 < 0.3 || p0 > 0.66) continue;
      const w = small(k, q.u, this.seaT, B.sup, wv); if (w.h < 0.004) continue;
      const brk = clamp01((w.p - 0.42) / 0.2), y = w.h * seaLift * (1 - 0.85 * brk) + 0.006, o = w.c + 0.03 + 0.07 * brk;
      const a = sst(0.3, 0.38, w.p) * (1 - sst(0.56, 0.66, w.p)) * (0.55 + 0.45 * (w.n > q.r ? 1 : 0.4));
      if (a < 0.05) continue;
      cc.copy(col.foam).lerp(col.foamSh, 0.25 * q.r);
      const uu = q.u + 0.03 * Math.sin(w.cyc * 3.1 + q.r * 9), half = 0.06 * q.s, hw = (0.008 + 0.009 * q.s) * (0.6 + 0.6 * w.h / 0.07) * a;
      C.stroke(this.W(uu - half, o - 0.004 * brk, Y0 + y + 0.004 * (1 - brk), P), this.W(uu + half, o + 0.01 * brk, Y0 + y - 0.004 * brk, Q), hw, cc, this.op(q.r < 0.5 ? CELL.stroke : CELL.stroke2, 1));
    }
    // ---- their white water riding in to the edge, as level strokes on the water
    if (B.sup <= 0.9) for (let k = 0; k < 2; k++) for (const q of this.whiteWater) {
      if (q.u * q.u > reach || phSmall(k, q.u, this.seaT) < 0.47) continue;
      const w = small(k, q.u, this.seaT, B.sup, wv, q.s0);
      const qq = clamp01((w.p - 0.47) / 0.5), o = lerp(0.5, Math.max(w.run, 0.62) - 0.04, Math.sqrt(qq)), a = (1 - qq) * (1 - B.sup);
      if (a < 0.08) continue;
      cc.copy(col.foam).lerp(col.aqua, 0.3 * q.r);
      C.flat(this.W(q.u, o, Y0 + 0.004, P), 0.07 * q.s * L.tx * (0.5 + 0.5 * a), 0.07 * q.s * L.tz * (0.5 + 0.5 * a), 0.02 * q.s * a, cc, this.op(CELL.stroke2, 0.8));
    }
    // ---- the big one: white feathering along its crest as it pitches; the lip falling; the burst; spray on the wind
    if (t >= T_CYC && bigK > 0.01) {
      const hk = B.h * bigK * (calm ? 0.7 : 1);
      for (const q of this.bigCrest) {
        const tq = tc - 3.5; if (tq < 0 || tq > 1.2) continue;
        const hb = hk * hBig(q.u); if (hb < 0.03 && B.b < 0.05) continue;
        const fall = sst(3.95, 4.35, tc), y = lerp(hb, 0.02, fall) + 0.012, o = B.c + 0.04 + 0.13 * B.lean * hBig(q.u) + 0.12 * fall;
        const a = sst(3.5, 3.75, tc) * (1 - sst(4.35, 4.7, tc)) * (0.7 + 0.3 * q.r);
        cc.copy(col.foam).lerp(col.foamSh, 0.35 * q.r * (1 - fall));
        const half = 0.07 * q.s, hw = (0.012 + 0.012 * q.s) * (0.8 + 0.6 * fall) * a;
        C.stroke(this.W(q.u - half, o - 0.01, Y0 + y + 0.006 * (1 - fall), P), this.W(q.u + half, o + 0.01, Y0 + y - 0.004, Q), hw, cc, this.op(q.r < 0.5 ? CELL.stroke : CELL.stroke2, 1));
        // (where it lands, a clot of white)
        if (fall > 0.3) C.dab(this.W(q.u, o + 0.03, Y0 + 0.02 + 0.02 * q.s, P), (0.022 + 0.018 * q.s) * a * (0.6 + 0.4 * fall), cc, this.op(CELL.clot, 1, 0, 1, (q.r - 0.5) * 0.8));
      }
      // (the burst: white thrown up from the length of it and carried a little along the wall by the wind)
      for (const q of this.spray) {
        const age = tc - q.t0; if (age < 0 || age > 0.7) continue;
        const g = 5.2, vy = q.vy * (calm ? 0.6 : 1), y = Math.max(0, hk * hBig(q.u) * 0.8 + vy * age - 0.5 * g * age * age);
        if (q.u * q.u > 1.9) continue;
        const a = (1 - sst(0.3, 0.7, age)) * (calm ? 0.7 : 1);
        cc.copy(col.foam).lerp(col.foamLav, 0.4 * q.r);
        C.dab(this.W(q.u + q.vu * age, B.c + 0.08 + q.vo * age, Y0 + y + 0.01, P), q.s * 0.42 * (0.5 + 0.5 * a), cc, this.op(q.r < 0.5 ? CELL.dab : CELL.fleck, 0.9, 0, 1, q.r * 6, 1.3));
      }
      // (the front of its wash: a rolling white edge while it runs, settling to lace)
      if (tc > 4.12 && tc < 6.6) for (const q of this.front) {
        if (q.u * q.u > reach) continue; const e = edgeOf(q.s0, q.sb, R0);
        const a = (sst(4.12, 4.3, tc) * (1 - sst(5.4, 6.4, tc))) * (0.6 + 0.4 * q.r), adv = B.adv;
        cc.copy(col.foam).lerp(col.foamSh, 0.3 * q.r);
        const oo = e - 0.015 - 0.02 * q.r, yy = Y0 + 0.006 + 0.012 * adv * q.s, half = 0.05 * q.s;
        C.stroke(this.W(q.u - half, oo, yy, P), this.W(q.u + half, oo + 0.006, yy + 0.002, Q), (0.007 + 0.008 * q.s) * (0.6 + 0.6 * adv) * a, cc, this.op(CELL.stroke, 1, 0.35));
      }
      // (the lace it leaves where it stopped)
      if (B.lace > 0.02) for (const q of this.lace) {
        if (q.u * q.u > reach) continue; const e = edgeOf(q.s0, q.sb, 1.02) - 0.012;
        cc.copy(col.foam).lerp(col.cream, 0.4 * q.r);
        C.flat(this.W(q.u, e, Y0 + 0.002, P), 0.06 * q.s * L.tx, 0.06 * q.s * L.tz, 0.022 * q.s, cc, this.op(CELL.lace, 0.3, 0, B.lace * (0.7 + 0.3 * q.r)));
      }
    }

    // ---- the red boat: out of the wall's foot on the white water, carried up the floor on the wash, turning in the
    // slack, drawn back with the water and in under the picture, where the child is stooping for it
    let bt = boatAt(tc, this.bt);
    if (t < T_CYC) bt.on = false;
    if (back && this.retFrom) {
      const F = this.retFrom, k = ease.inOut(ramp(r, 0, 0.6));
      if (F.bon) { bt.on = r < 0.62; bt.u = lerp(F.bu, BOAT_HOME.u, k); bt.o = lerp(F.bo, BOAT_HOME.o, k); bt.f = F.bf + wrapA(PI - 0.3 - F.bf) * k; bt.toss = 0; }
      else bt.on = false;
    }
    if (bt.on) this.drawBoat(L, bt, t, calm);
    else U.uShade2.value.w = 0;

    // ---- the dog
    if (!dogOut) this.drawDog(L, t, tc, back, r, calm, spread, cam);
    else U.uShade.value.w = 0;

    C.end();
  },

  // (a point in the boat's own frame, about its place this frame)
  boatAt(x, yy, z, o) { return o.copy(this.bp).addScaledVector(this.Rt, x).addScaledVector(this.Up, yy).addScaledVector(this.Hd, z); },
  drawBoat(L, bt, t, calm) {
    const C = this.C, col = this.cols, U = this.gu;
    const e = this.edgeAt(bt.u), inW = clamp01((e - bt.o) / 0.05);
    const bob = (calm ? 0.5 : 1) * (0.006 * Math.sin(t * 5.1) + 0.014 * bt.toss * Math.sin(t * 9.3 + 1));
    const y = Y0 + 0.004 + bob, f = bt.f;
    // its own frame: ahead (along its keel), up (its mast, heeled and pitching), and to its right
    const fu = Math.sin(f), fo = Math.cos(f), pitch = (calm ? 0.4 : 1) * (0.1 * Math.sin(t * 4.3) * (0.3 + bt.toss) + 0.05 * Math.sin(t * 2.1)), heel = (calm ? 0.4 : 1) * (0.12 * Math.sin(t * 3.3 + 0.7) * (0.4 + bt.toss) + 0.06);
    const A = this.a, B = this.b, P = this.e, Hd = this.Hd, Up = this.Up, Rt = this.Rt;
    this.W(fu, fo, 0, Hd).sub(this.W(0, 0, 0, P)); Hd.y = 0; Hd.normalize();
    Rt.set(-Hd.z, 0, Hd.x);
    Up.set(0, 1, 0).addScaledVector(Rt, Math.sin(heel)).addScaledVector(Hd, Math.sin(pitch)).normalize();
    this.W(bt.u, bt.o, y, this.bp);
    const mir = 0.85 * inW;
    // the hull: a dark red low down, his bright red over it, a light line along its gunwale
    C.stroke(this.boatAt(0, 0.008, -0.075, A), this.boatAt(0, 0.008, 0.07, B), 0.017, col.redDk, this.op(CELL.stroke2, 0.3, mir));
    C.stroke(this.boatAt(0, 0.02, -0.07, A), this.boatAt(0, 0.024, 0.075, B), 0.016, col.red, this.op(CELL.stroke, 1, mir));
    C.dab(this.boatAt(0, 0.02, 0.07, A), 0.013, col.red, this.op(CELL.dab, 0.8, mir, 1, 0, 1.1));
    C.stroke(this.boatAt(0, 0.033, -0.065, A), this.boatAt(0, 0.036, 0.06, B), 0.004, col.cream, this.op(CELL.dash, 0.5, mir));
    // the mast, and the white sail on it
    C.stroke(this.boatAt(0, 0.03, 0.015, A), this.boatAt(0, 0.165, 0.015, B), 0.0032, col.mast, this.op(CELL.dash, 0.2, mir));
    C.stroke(this.boatAt(0.003, 0.045, -0.035, A), this.boatAt(0.003, 0.15, 0.008, B), 0.026, col.sail, this.op(CELL.stroke, 1, mir));
    C.stroke(this.boatAt(0.003, 0.05, 0.02, A), this.boatAt(0.003, 0.12, 0.03, B), 0.014, col.sail, this.op(CELL.stroke2, 0.8, mir));
    U.uShade2.value.set(bt.u + 0.02, bt.o + 0.03, 0.09, 0.8 * clamp01((bt.o + 0.04) / 0.1));
  },

  drawDog(L, t, tc, back, r, calm, spread, cam) {
    const C = this.C, U = this.gu, dp = this.dp, pose = this.pose;
    let u, o, face, speed, ph;
    const tt = t < T_CYC ? t : tc, keys = t < T_CYC ? DOG_WAKE : DOG_CYC, path = t < T_CYC ? this.pathW : this.pathC;
    if (t < 0.8 && !back) { U.uShade.value.w = 0; return; }
    path(tt, dp); u = dp.u; o = dp.o;
    const fs = faceOf(keys, path, tt); face = fs.face; speed = fs.speed;
    ph = this.phTab[Math.min(this.phTab.length - 1, Math.max(0, Math.round(tt * 120)))];
    let bow = win(tt, DOG_BOW, 0.14), sniff = win(tt, DOG_SNIFF, 0.12), alert = win(tt, DOG_ALERT, 0.1), bark = 0;
    for (const tb of DOG_BARK) if (tt >= tb) bark = Math.max(bark, sst(tb, tb + 0.035, tt) * Math.exp(-(tt - tb) / 0.11));
    if (t < T_CYC) { bow = sniff = alert = bark = 0; }
    if (back && this.retFrom) {
      // home: away to the left at a gallop, and in at the wall's foot
      const F = this.retFrom, k = ease.inOut(ramp(r, 0.0, 0.75));
      const mu = lerp(F.u, DOG_HOME.u, k), mo = lerp(F.o, DOG_HOME.o, k) + 0.25 * Math.sin(PI * k) * (F.o > 0.5 ? 1 : 0.3);
      const k2 = ease.inOut(ramp(r + 0.01, 0.0, 0.75)), nu = lerp(F.u, DOG_HOME.u, k2), no = lerp(F.o, DOG_HOME.o, k2) + 0.25 * Math.sin(PI * k2) * (F.o > 0.5 ? 1 : 0.3);
      const go = Math.atan2(nu - mu, no - mo), sp = Math.hypot(nu - mu, no - mo) / (0.01 * L.retDur || 0.024);
      u = mu; o = mo; face = F.face + wrapA(go - F.face) * sst(0, 0.15, r); speed = sp; ph = F.ph + r * 4.2; bow = sniff = alert = bark = 0;
      if (r > 0.8) { U.uShade.value.w = 0; return; }
    }
    // its world yaw from which way it faces on the stage
    const wx = L.tx * Math.sin(face) + L.nx * Math.cos(face), wz = L.tz * Math.sin(face) + L.nz * Math.cos(face), yaw = Math.atan2(wx, wz);
    pose.v = speed; pose.ph = ph; pose.bow = bow; pose.sniff = sniff; pose.alert = alert; pose.bark = bark; pose.calm = calm;
    pose.wag = (1 - sst(0.5, 0.9, speed)) * (0.5 + 0.5 * (bow + (1 - sst(0.05, 0.2, speed)))) + 0.15;
    pose.wagPh = t * TAU * (calm ? 2.2 : 4.4);
    // its head turns to the boat while the boat is out, and to the sea while it waits
    pose.look = 0;
    if (this.bt.on && !back) { const da = Math.atan2(this.bt.u - u, this.bt.o - o); pose.look = Math.max(-0.75, Math.min(0.75, wrapA(da - face))) * (1 - sst(0.4, 0.8, speed)); }
    const e = this.edgeAt(u), inW = clamp01((e - o) / 0.04), mir = 0.75 * inW;
    const base = this.W(u, o, 0, this.e);
    this.dog.emit(C, base.x, L.y + (o < 0.6 ? 0 : 0.004), base.z, yaw, pose, cam, mir);
    U.uShade.value.set(u + 0.03, o + 0.01, 0.15, (1 - 0.6 * inW) * clamp01((o + 0.02) / 0.12));
    // its splashes: where a foot comes down in the water, a few drops thrown up and back
    if (speed > 0.15) {
      const feet = this.dog.feetAt(base.x, base.z, yaw, pose), col = this.cols, cyc = speed > 0.7 ? 0.62 / speed : 0.2 / Math.max(0.15, speed);
      for (let i = 0; i < 4; i++) {
        const f = feet[i], age = f.p * cyc; if (f.p > 0.45 || age > 0.32) continue;
        const fx = f.x - L.cx, fz = f.z - L.cz; if (this.edgeAt(fx * L.tx + fz * L.tz) - (fx * L.nx + fz * L.nz) < 0.0) continue;
        for (let j = 0; j < (calm ? 1 : 3); j++) {
          const h = hash(i * 7 + j, Math.floor(ph + i * 0.25)), a = h * TAU, vy = 0.55 + 0.4 * h, y = 0.012 + vy * age - 2.6 * age * age;
          if (y < 0.005) continue;
          this.c3.copy(col.foam).lerp(col.aqua, h * 0.6);
          C.dab(this.a.set(f.x + Math.cos(a) * 0.12 * age, L.y + y, f.z + Math.sin(a) * 0.12 * age), 0.007 + 0.006 * h, this.c3, this.op(CELL.fleck, 1, 0, 1 - age / 0.32, a));
        }
      }
    }
  },
});
