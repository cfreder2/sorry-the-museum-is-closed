// Alfred Sisley, Landscape along the Seine with the Institut de France and the Pont des Arts (c. 1875), Fullerton
// Hall Lobby. The word: tow.
//
// A breezy day in Paris, seen from the right bank: the dome of the Institut over a quay of round blue-green trees
// and heaps of yellow sand, piled white clouds, a fringe of leaves hanging in at the top, and more than a third of
// the canvas river, laid in short level strokes of green, grey-green, cream and white with the canvas showing
// between them. One thing in it is working. At the left, by the bridge, a small steamer (the museum's own words for
// the picture are boats, boatman, steam and smoke): a short dark hull, a tall dark funnel, its smoke lying back low
// along the quay, white water under its stern. Strung out behind it on a long diagonal across the river, each
// lower and nearer, two long dark barges: green hatches, a blue-grey cabin, a streak of red lead at the bow, a
// steersman a dab high at the stern, and on the second somebody in a rust-red top. A steamer and its barges, going
// up against the stream: a tow.
//
// So what comes out is the tow, and the river only where the tow is. Look at it and the steamer comes out of the
// distance at the foot of the wall to the right of the picture, quick and light, growing to its own size in its
// first second, a tongue of the river running out ahead of it and its line paying out slack in the water behind.
// The first barge comes out after it, then the second, each sliding out of the distance on the way it had and
// coming to a stop at its full length, the lines lying slack between them. The steamer's line comes up dripping,
// straightens, and takes the strain: the steamer is checked, sits down by the stern and shudders, and its beat drops
// to slow heavy strokes and big smoke. The barge (as long as the steamer and half again, and loaded) does not move
// for a moment; then it gives, its steersman rocked back on his heels; and a moment later its own line comes up and
// takes the second barge. They gather way, swing out along the wall under the picture, and there the stream takes
// hold of them: right to left, on his long diagonal, the steamer farthest and the barges nearer, they make slow
// headway against it, the line bar-taut, the river running white past their bows and the smoke lying back over the
// barges, for as long as it takes to see them. Then the steamer gets the better of it and draws them on, into the
// distance at the wall's foot on the left, upstream. Before the last barge is gone the next steamer is coming out on
// the right. When you stop, all of it draws away to one point at the wall's foot straight under the picture.
//
// The river is never a sheet on the floor. It is his strokes, one card each, level as he laid them, soft at the
// edge, and they are only there round the hulls and for a little way astern: a ragged ribbon that goes with the tow,
// the floor showing between as the canvas does in the picture, pale and silvery as his river is. They drift back
// with the stream while the boats go up against it; under a hull they go dark, behind the steamer's screw and at a
// bow the water is running past they go white, beside a barge's bow one or two take its red. The boats are a dark
// core under his touches: short loaded dabs of blue-black and his blue-grey, no two the same size, broken light
// along the rails, green hatches, the cabins and the funnel built of soft overlapping dabs so that no edge of the
// body under them shows. Each of the three people is what he made them, one dark touch, a smaller one for the head
// and a fleck of light: no limbs, no face.
//
// Nothing here is ever in front of a picture: the tallest thing is the steamer's smoke, which stays under half a
// metre, and the frame begins at 1.28 m (the kit's guard is there for every other camera). Nothing is solid and there
// is nothing to push. Two draw calls: one rig (the three hulls with their cabins and funnel, and the two lines) and
// his touches (the water, the paint on the hulls, the people, the smoke and the drops off the lines: one instanced
// shader). The tow is worked out once, when it is built, as three weights on two springy lines in a stream, and read
// back from a table, so any moment can be posed; each boat keeps its own place in the loop, so the next tow can come
// out while the last barge of this one is going. With "Reduce motion and flashing": the boats rock half as much,
// nothing flies off the lines but a few drops, the water does not glitter, and every sound is eased in softly.
//
// The steamer can get out (src/escape/steamer.js); while it is away the two barges come out by themselves and lie
// to, waiting, and if it gets out while they are under tow they run on a little and lie to where they are.
//
// What it does not do: nobody is hurried, tipped or made a joke of (the two steersmen and the one in red are working
// people, a few touches each as he painted them, doing what they do in the picture), there is no tune laid over a
// working river and no whistle (Monet's station in Gallery 200 has the engine that whistles), only the line,
// the water and a low engine beat, and it brings out none of the far bank: the dome, the trees, the bridge and the
// clouds stay in the picture, which is where the eye is sent back to find them.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape, canvasTexture } from '../paintlife.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the way they go: (along the wall, out from it)
// Out of the distance at the wall's foot, to the right of the picture; out and round to the left; then a long
// diagonal under the picture, nearer on the right and farther on the left, as he has them; and back into the
// distance at the left.
const PTS = [[1.3, -0.1], [1.28, 0.3], [1.16, 0.72], [0.85, 0.98], [0.15, 0.95], [-0.7, 0.78], [-1.4, 0.6], [-1.8, 0.34], [-2.0, 0.0], [-2.05, -0.14]];
const VP = [0.06, 0.0];                      // where it all goes back to when the look ends: the wall's foot, straight under the picture
// how big a thing is, by how far out from the wall it is: small in the distance, its own size from 0.42 m out
const scaleAt = o => (0.24 + 0.76 * sm(o, 0.03, 0.42)) * sm(o, -0.03, 0.05);
function makePath() {
  const c = new THREE.CatmullRomCurve3(PTS.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
  const N = 256, len = c.getLength(), T = new Float32Array((N + 1) * 4), v = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { c.getPointAt(i / N, v); c.getTangentAt(i / N, d); T[i * 4] = v.x; T[i * 4 + 1] = v.z; T[i * 4 + 2] = d.x; T[i * 4 + 3] = d.z; }
  return {
    len,
    // s metres along it: into o = { u, o, du, dv } (beyond either end it runs straight on, into the wall)
    at(s, o) {
      if (s <= 0) { o.du = T[2]; o.dv = T[3]; o.u = T[0] + T[2] * s; o.o = T[1] + T[3] * s; return o; }
      if (s >= len) { const j = N * 4; o.du = T[j + 2]; o.dv = T[j + 3]; o.u = T[j] + T[j + 2] * (s - len); o.o = T[j + 1] + T[j + 3] * (s - len); return o; }
      const q = s / len * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, j = i * 4;
      o.u = T[j] + (T[j + 4] - T[j]) * f; o.o = T[j + 1] + (T[j + 5] - T[j + 1]) * f; o.du = T[j + 2] + (T[j + 6] - T[j + 2]) * f; o.dv = T[j + 3] + (T[j + 7] - T[j + 3]) * f;
      return o;
    },
  };
}

// ---------------------------------------------------------------- the boats (z forward, y up from the waterline)
// (rise: how far her bottom comes up to the stem and to the stern; wide: how far the river reaches either side of
// her; head, tail: ahead of her bow and astern; n: how many strokes of it are hers)
const TUG = { len: 0.50, beam: 0.16, free: 0.07, bow: 0.04, stern: 0.01, pb: 1.7, ps: 3.2, rise: [0.075, 0.05], wide: 0.36, head: 0.28, tail: 0.6, n: 58 };
const BARGE = { len: 0.82, beam: 0.17, free: 0.058, bow: 0.02, stern: 0.012, pb: 2.7, ps: 3.0, rise: [0.045, 0.03], wide: 0.4, head: 0.26, tail: 0.5, n: 80 };
const FUNNEL = [0, 0.252, -0.041], HOOK = [0, 0.116, -0.16], BITT = [0, 0.078, 0.385], AFT = [0, 0.075, -0.39];
const halfBeam = (S, z) => { const e = z / (S.len / 2), ae = Math.min(1, Math.abs(e)); return S.beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(ae, e > 0 ? S.pb : S.ps)), 0.6); };
const deckAt = (S, z) => { const e = z / (S.len / 2); return S.free + (e > 0 ? S.bow : S.stern) * Math.pow(Math.min(1, Math.abs(e)), 2.2); };
// A smooth hull: rounded sections lofted from stern to bow, no hard edge anywhere (the paint goes on over it).
function hullGeo(S, paint, nu = 28, nv = 10) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= nu; i++) {
    const e = i / nu * 2 - 1, z = e * S.len / 2, hb = halfBeam(S, z) + 0.0006, top = deckAt(S, z), yb = -0.04 + S.rise[e > 0 ? 0 : 1] * Math.pow(Math.abs(e), 3);
    for (let j = 0; j <= nv; j++) {
      const a = j / nv * Math.PI, cs = Math.cos(a), sn = Math.sin(a), y = yb + (top - yb) * Math.pow(sn, 0.22);
      pos.push(hb * Math.sign(cs) * Math.pow(Math.abs(cs), 0.35), y, z); paint(z / (S.len / 2), y / top, Math.abs(cs), c); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  return g.toNonIndexed();
}

// A hull's own dark, bottom to rail, and its deck (col: a hex colour brought towards the work's palette). His hulls
// are blue-black, going to blue-grey where the sky catches the top of the side.
function hullPaint(col, deck) {
  const lo = col('#121d22'), mid = col('#1b2a30'), hi = col('#364a52'), dk = col(deck);
  return (e, y, side, c) => { c.copy(lo).lerp(mid, sm(y, 0.1, 0.8)).lerp(hi, 0.4 * sm(y, 0.75, 1) * (1 - side)); if (y > 0.9 && side < 0.75) c.lerp(dk, 0.6); };
}
// The steamer under her paint: hull, a wheelhouse forward, the funnel raked aft, the post her line is made fast to.
// Each is a little smaller than the paint laid over it, so the paint is all that is seen. (The show's rig and the
// steamer that gets out, src/escape/steamer.js, are made from this one.)
export function tugCore(col) {
  const f = TUG.free;
  const house = shape.move(shape.ball(1, col('#1b2a30'), 2), 0, f + 0.008, 0.085, 0, 0, 0, 0.04, 0.03, 0.06);
  const fun = shape.move(shape.cyl(0.015, 0.0135, 0.17, 12, col('#10181b')), 0, f + 0.095, -0.03, -0.12, 0, 0);
  const post = shape.move(shape.cyl(0.007, 0.006, 0.055, 8, col('#1a241c')), 0, f + 0.022, HOOK[2], 0, 0, 0);
  return shape.merge([hullGeo(TUG, hullPaint(col, '#2b3b40')), house, fun, post]);
}
export const TUG_SHAPE = { TUG, FUNNEL, HOOK, halfBeam, deckAt };

// ---------------------------------------------------------------- the tow itself, worked out once
// Three weights on a line each: the steamer (light, with an engine), and two barges (heavy, and the water holds
// them). A line only pulls. Each barge comes out of the distance on the way it had (a push that dies away) and the
// water brings it to a stop; the steamer, running on, takes up the slack. Out under the picture the stream sets
// against them for a while. Positions are metres along the way; the table is read back by show time.
const D1 = 1.05, D2 = 1.15;                   // steamer to first barge, barge to barge, when their lines are straight
const HZ = 120, NCH = 10;
const CH = { xT: 0, x1: 1, x2: 2, T1: 3, vT: 4, v1: 5, T2: 6, v2: 7, wph: 8, cur: 9 };
function simulate(path, withTug) {
  const MT = 1, MB = 1.6, CT = 2.0, CB = 1.7, KL = 80, CL = 5.5, F_FREE = 1.6, F_TOW = 2.6, HOLD = 9, HOLD2 = 5, MAX = 26, CUR = 0.36, S_HOLD = 3.0;
  const W1 = [0.12, 1.9, 1.5], W2 = [1.4, 1.0, 1.1];          // each barge's way: from when, for how long, how hard
  const way = (W, t) => W[2] * sm(t, W[0], W[0] + 0.3) * (1 - sm(t, W[0] + W[1], W[0] + W[1] + 0.7));
  const n = MAX * HZ + 1, A = new Float32Array(n * NCH), dt = 1 / HZ, q = { u: 0, o: 0, du: 0, dv: 0 };
  let xT = 0.1, x1 = 0.05, x2 = 0, vT = withTug ? 0.7 : 0, v1 = 0, v2 = 0, tS = -1, tS2 = -1, tH = -1, wph = 0, phase = 0.55, end = MAX, out = false;
  const beats = [];
  for (let k = 0; k < n; k++) {
    const t = k * dt;
    if (withTug && tH < 0 && xT >= S_HOLD) tH = t;
    const cur = tH >= 0 ? CUR * sm(t, tH, tH + 1.2) * (1 - sm(t, tH + 4, tH + 5.5)) : 0;
    let F = 0, T1 = 0, T2 = 0;
    if (withTug) {
      F = F_FREE; if (tS >= 0) F += (F_TOW - F_FREE) * sm(t, tS + 0.4, tS + 1.3);
      const st = xT - x1 - D1; if (st > 0) { T1 = Math.max(0, KL * st + CL * (vT - v1)); if (tS < 0) tS = t; }
    }
    { const st = x1 - x2 - D2; if (st > 0) { T2 = Math.max(0, KL * st + CL * (v1 - v2)); if (tS2 < 0 && t > 0.5) tS2 = t; } }
    const j = k * NCH; A[j] = xT; A[j + 1] = x1; A[j + 2] = x2; A[j + 3] = T1; A[j + 4] = vT; A[j + 5] = v1; A[j + 6] = T2; A[j + 7] = v2; A[j + 8] = wph; A[j + 9] = cur;
    // the engine's beat: slow and heavy while it strains, quicker and lighter running free
    if (withTug) {
      path.at(xT, q); const sc = scaleAt(q.o);
      if (sc > 0.2) {
        phase += (1.2 + 2.6 * clamp01(vT / 0.6)) * dt;
        if (phase >= 1) { phase -= 1; const w = clamp01(T1 / 1.5); path.at(xT + FUNNEL[2] * sc, q); beats.push({ t, w, u: q.u, o: q.o, h: FUNNEL[1] * sc, sc }); }
      }
    }
    // (a barge lying still is held by the water for a moment before it gives: the line is bar-taut and nothing moves)
    const cb1 = CB * (1 + (withTug && tS >= 0 ? HOLD * (1 - sm(t, tS + 0.25, tS + 0.65)) : 0)), cb2 = CB * (1 + (tS2 >= 0 ? HOLD2 * (1 - sm(t, tS2 + 0.15, tS2 + 0.45)) : 0));
    vT += (F - CT * (vT + cur) - T1) / MT * dt; v1 += (way(W1, t) + T1 - T2 - cb1 * v1 - CB * cur) / MB * dt; v2 += (way(W2, t) + T2 - cb2 * v2 - CB * cur) / MB * dt;
    xT += vT * dt; x1 += v1 * dt; x2 += v2 * dt; wph += (0.05 + cur) * dt;
    if (withTug && !out && x2 > path.len + 0.5) { out = true; end = Math.min(MAX, t + 0.3); }
    if (!withTug && t > 9) end = t;
    if (t >= end) break;
  }
  const last = Math.round(end * HZ) - 1;
  const at = (c, t) => { const f = Math.max(0, Math.min(end, t)) * HZ, i = Math.min(Math.floor(f), last), j = i * NCH + c; return A[j] + (A[j + NCH] - A[j]) * Math.min(1, f - i); };
  // when each boat is in sight; and the loop: long enough that a boat's next tow does not begin before its last is gone
  const win = [CH.xT, CH.x1, CH.x2].map(ch => { let a = -1, b = -1; for (let t = 0; t <= end; t += 0.05) if (scaleAt(path.at(at(ch, t), q).o) > 0.02) { if (a < 0) a = t; b = t; } return [a, b + 0.05]; });
  const period = withTug ? Math.max(...win.map(w => w[1] - w[0])) + 0.2 : end;
  return { at, end, period, loop: withTug, tS, tS2, tH, win, beats };
}

// ---------------------------------------------------------------- his colours, off the canvas
// (the river: pale and silvery, grey-greens and creams with a few deeper greens; one muted blue-grey, no teal)
const WATER = [['#6f8370', 3.6], ['#7b8c76', 3.8], ['#8d9886', 3.6], ['#9ea692', 3.0], ['#b2b7a1', 2.8], ['#c0c3b0', 2.2], ['#d2d4c6', 1.3], ['#e2e3d8', 0.6], ['#587459', 2.2], ['#4a6352', 1.2], ['#8c936b', 1.6], ['#a3a57f', 1.0], ['#7f9095', 0.7]];
const N_WATER = TUG.n + BARGE.n * 2, N_SEG = 9, N_DROP = 12, N_PUFF = 4;
const WIND = 0.27, MAN = 1.4;
const farFirst = (p, r) => r.d - p.d;

lifeFor(58984, {
  title: /^Landscape along the Seine/,
  word: 'tow',
  // (a small picture hung with its foot at 1.35 m: the camera stands low, so the tow goes by side on, as he saw it
  // from the bank, and the whole work is there over it)
  stage: { out: 1.6, half: 2.0, cam: { dist: 2.45, height: 0.64, side: 0.22, fov: 62, lookU: -0.12, lookOut: 0.6, lookH: 0.8, floorOut: 1.3 } },
  wake: 2, ret: 2.2,

  build(L) {
    const P = L.pal, col = (h, a = 0.18) => P.near(h, a);
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.path = makePath();
    this.simA = simulate(this.path, true); this.simB = simulate(this.path, false);
    this.q = { u: 0, o: 0, du: 0, dv: 0 }; this.q2 = { u: 0, o: 0, du: 0, dv: 0 };
    this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.x3 = new THREE.Vector3(); this.y3 = new THREE.Vector3(); this.z3 = new THREE.Vector3(); this.n3 = new THREE.Vector3();
    this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.qt = new THREE.Quaternion(); this.s3 = new THREE.Vector3(); this.m4 = new THREE.Matrix4();
    this.kc = new THREE.Color();
    this.calm = false; this.rk = 1; this.alone = false; this.noTug = false; this.tq = -1; this.told = false;
    this.buildRig(L, col); this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.lap = L.voice().loop({ lp: 1100, hp: 260 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the rig: three hulls and two lines
  buildRig(L, col) {
    const rig = this.rig = L.rig(3 + N_SEG * 2, 9600, L.paint({ rough: 0.62, glow: 0.4 }));
    this.gTug = rig.geo(tugCore(col));
    // a barge: a long low hull, a low cabin aft of the middle (smaller than the paint on it), a rudder in red lead
    {
      const cabin = shape.move(shape.ball(1, col('#2c4550'), 2), 0, BARGE.free - 0.002, -0.13, 0, 0, 0, 0.04, 0.026, 0.075);
      const rud = shape.move(shape.ball(1, col('#3a2114'), 1), 0, 0.016, -0.424, 0, 0, 0, 0.005, 0.03, 0.024);
      this.gBarge = rig.geo(shape.merge([hullGeo(BARGE, hullPaint(col, '#33454a')), cabin, rud]));
    }
    this.gLine = rig.geo(shape.move(shape.cyl(1, 1, 1, 6, col('#2a2a1e')), 0, 0.5, 0));
    this.iTug = rig.add(this.gTug); this.iB = [rig.add(this.gBarge), rig.add(this.gBarge)];
    this.iSeg = [Array.from({ length: N_SEG }, () => rig.add(this.gLine)), Array.from({ length: N_SEG }, () => rig.add(this.gLine))];
    this.parts = [this.iTug, ...this.iB, ...this.iSeg[0], ...this.iSeg[1]];
    this.pts = Array.from({ length: N_SEG + 1 }, () => new THREE.Vector3());
    const boat = (S, i) => ({ S, i, M: new THREE.Matrix4(), on: false, s: 0, s0: 0, x: 0, u: 0, o: 0, du: 0, dv: 1, half: S.len / 2, hs: 0, hd: 0, tl: 0, d: 0, el: 0, rot: 0, bow: 1, fore: 1, sp: 0, W: null, dabs: null });
    this.B = [boat(TUG, this.iTug), boat(BARGE, this.iB[0]), boat(BARGE, this.iB[1])];
    this.ghost = boat(BARGE, null);      // (the first barge of the tow before, gone into the distance: the second's line still leads to it)
    this.order = this.B.slice();
  },

  // ---------------------------------------------------------------- his touches
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 512, g => {
      g.clearRect(0, 0, 512, 512);
      const blob = (x, y, rx, ry, a, lum = 255) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.55, `rgba(${lum},${lum},${lum},${a * 0.55})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
      const cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); f(x, y); g.restore(); };
      // (fades a cell's alpha out towards its edge, unevenly, so that no mark ends in a hard line)
      const vignette = (X, Y, rx, ry) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.translate(X + 128, Y + 128); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.62, 'rgba(0,0,0,1)'); gr.addColorStop(0.86, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-256, -256, 512, 512); g.restore(); };
      // 0: smoke: soft, uneven, torn at the edge
      cell(0, 0, () => { blob(128, 128, 92, 92, 0.55); for (let i = 0; i < 14; i++) blob(128 + (R() - 0.5) * 150, 128 + (R() - 0.5) * 110, 26 + R() * 40, 20 + R() * 28, 0.3); });
      // 1: one stroke of his water: a short loaded dash, a little bowed, split by the bristles, soft along its edges
      // and dragged out dry at both ends (red: the ridge the brush leaves along its upper edge, lighter)
      cell(256, 0, X => {
        g.lineCap = 'round'; g.filter = 'blur(1.5px)';
        for (let i = 0; i < 34; i++) {
          const yy = 128 + (R() - 0.5) * 150, e = Math.abs(yy - 128) / 80; if (e >= 1) continue;
          const half = 104 * (0.7 + 0.3 * Math.sqrt(1 - e * e)), x0 = X + 128 - half * (0.55 + 0.45 * R()), x1 = X + 128 + half * (0.5 + 0.5 * R());
          const v = Math.floor(165 + 90 * clamp01(0.55 - (yy - 128) / 170 + (R() - 0.5) * 0.45));
          g.strokeStyle = `rgba(${v},${v},${v},${0.45 + 0.55 * R()})`; g.lineWidth = 6 + R() * 11; g.beginPath(); g.moveTo(x0, yy + 10); g.quadraticCurveTo(X + 128, yy - 20 + R() * 12, x1, yy + 8 + (R() - 0.5) * 12); g.stroke();
        }
        g.filter = 'none'; vignette(X, 0, 128, 92);
      });
      // 2: one touch of paint: a soft loaded dab, a few strokes over each other going different ways, its edge lost
      // (red: lit to shaded)
      cell(0, 256, () => {
        blob(128, 384, 70, 56, 0.9, 190);
        g.lineCap = 'round'; g.filter = 'blur(3px)';
        for (let i = 0; i < 11; i++) {
          const a = (R() - 0.5) * 0.9, l = 50 + 50 * R(), cx = 128 + (R() - 0.5) * 70, cy = 384 + (R() - 0.5) * 70, dx = Math.cos(a) * l, dy = Math.sin(a) * l;
          const v = Math.floor(130 + 125 * clamp01(0.55 - (cy - 384) / 130 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgba(${v},${v},${v},${0.6 + 0.4 * R()})`; g.lineWidth = 22 + R() * 22; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.quadraticCurveTo(cx + (R() - 0.5) * 20, cy + (R() - 0.5) * 20, cx + dx, cy + dy); g.stroke();
        }
        g.filter = 'none'; vignette(0, 256, 118, 104);
      });
      // 3: a drop
      cell(256, 256, X => { blob(X + 128, 384, 96, 96, 1); });
    }, false);
    const n = this.NC = N_WATER + 260 + 9 + 2 * 14 * N_PUFF + N_DROP;
    const geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol);
    const cu = { tAtlas: { value: atlas } };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      // kinds 1 to 3 and 5 face the camera (their size in the matrix's diagonal, a turn on the screen); 4 lies as its
      // matrix lays it (a stroke of water, on the floor)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <project_vertex>', `vec4 mvPosition;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  if (aInfo.x > 3.5 && aInfo.x < 4.5) mvPosition = modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
  else {
    mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
    float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
    mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = kd < 1.5 ? vec2(1.0, 0.0) : kd < 2.5 ? vec2(0.0, 0.0) : kd < 3.5 ? vec2(0.0, 1.0) : vec2(1.0, 1.0);
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.5);
  vec3 c = vCol; float a;
  if (kd < 1.5) a = smoothstep(0.3, 0.55, tx.a) * vInfo.y;                                                  // a drop
  else if (kd < 2.5) { c = vCol * (0.7 + 0.45 * tx.r); a = smoothstep(0.05, 0.5, tx.a) * vInfo.y; }         // a touch of paint
  else if (kd < 3.5) a = smoothstep(0.04, 0.6, tx.a) * vInfo.y;                                             // smoke
  else if (kd < 4.5) { c = vCol * (0.8 + 0.3 * tx.r); a = smoothstep(0.12, 0.7, tx.a) * vInfo.y; }          // a stroke of the river
  else { c = vCol * (0.86 + 0.2 * tx.r); a = smoothstep(0.1, 0.55, tx.a) * vInfo.y; }                        // a stroke along a hull
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`);
    };
    m.customProgramCacheKey = () => 'sisley-seine-cards-2';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    this.cM = mesh.instanceMatrix.array; this.n = 0;
    L.add(mesh);

    // ---- the river: each boat has its own strokes. A stroke lies still in the water (which slides back with the
    // stream) while the boat goes over it; left astern, it is laid again ahead of her bow. Each has its side of her,
    // its own edge, size, tilt and colour.
    let total = 0; for (const w of WATER) total += w[1];
    this.WC = WATER.map(w => col(w[0], 0.2));
    const pick = () => { let r = R() * total; for (let i = 0; i < WATER.length; i++) if ((r -= WATER[i][1]) <= 0) return i; return 0; };
    for (const B of this.B) {
      const S = B.S; B.wl = S.head + S.len + S.tail;
      B.W = Array.from({ length: S.n }, (_, i) => ({ p: (i + R()) / S.n, l: (R() * 2 - 1) * S.wide * 1.02, e: (R() - 0.5) * 0.13, len: 0.15 + 0.1 * R(), wid: 0.05 + 0.03 * R(), turn: (R() - 0.5) * 0.3, ci: pick(), ph: R() * TAU, flip: R() < 0.5 ? -1 : 1, r: R() }));
    }
    this.cDeep = col('#2a3b3a', 0.15); this.cWhite = col('#d6d7ca', 0.08); this.cRed = col('#7a3d1f', 0.1); this.cW = new THREE.Color();

    // ---- the paint on the hulls: short touches of no two sizes along each side, in two rows, blue-black low and his
    // blue-grey high; broken light along the rail; the ends, the deck, the cabin and the funnel built up of soft
    // touches that stand out past the body under them
    const dabs = (S, kind) => {
      const out = [], D = (x, y, z, nx, ny, w, h, c, o = {}) => out.push({ p: new THREE.Vector3(x, y, z), n: new THREE.Vector3(nx, ny, 0).normalize(), w, h, c: col(c, 0.16), a: o.a == null ? 0.97 : o.a, j: (R() - 0.5) * (o.jit == null ? 0.36 : o.jit), all: !!o.all, up: !!o.up, wash: false, lit: o.lit || 0, turn: o.turn || 0, deck: o.deck || 0, k: o.k || 2 });
      const lo = ['#141f24', '#16222a', '#182629', '#1a282e', '#15211f'], mid = ['#22323a', '#263840', '#2a3d45', '#243633'], hi = ['#34484f', '#3d525b', '#475d66'], rail = ['#6f8288', '#7f9294', '#93a2a0'];
      const tug = S === TUG, f = S.free;
      // (three bands, each stroke overlapping the next: dark at the water, a little lighter above, and a few streaks of
      // his blue-grey where the side turns up to the sky; then a broken light along the rail)
      const band = (n, y0, y1, hk, cols, k = {}) => { for (const sd of [-1, 1]) for (let i = 0; i < n; i++) {
        const z = ((i + 0.15 + 0.7 * R()) / n * 2 - 1) * S.len / 2 * 0.96, hb = halfBeam(S, z) + 0.005, top = deckAt(S, z), yk = y0 + (y1 - y0) * R();
        D(sd * hb * (yk > 0.6 ? 0.975 : 1), top * yk, z, sd, yk > 0.6 ? 0.45 : 0.1, S.len * (tug ? 0.16 + 0.1 * R() : 0.11 + 0.08 * R()), top * hk * (0.8 + 0.4 * R()), cols[Math.floor(R() * cols.length)], { k: 5, ...k });
      } };
      band(tug ? 5 : 8, 0.22, 0.4, 0.75, lo); band(tug ? 5 : 8, 0.58, 0.74, 0.55, mid); band(tug ? 2 : 4, 0.8, 0.9, 0.28, hi, { a: 0.85 });
      band(tug ? 2 : 3, 1.0, 1.04, 0.2, rail, { a: 0.8 });
      // the ends: a few touches round the stem and the counter, bigger than the hull there, so it ends in paint
      for (const e of [1, -1]) for (let i = 0; i < 3; i++) {
        const z = e * (S.len / 2 - (0.018 + 0.03 * i)), top = deckAt(S, z);
        D((R() - 0.5) * 0.02, top * (0.35 + 0.25 * R()), z, 0, 0.3, 0.05 + 0.03 * R(), top * (0.75 + 0.3 * R()), i === 2 ? hi[Math.floor(R() * 5)] : lo[Math.floor(R() * 5)], { all: true, a: 0.95 });
      }
      if (kind === 'tug') {
        // the deck; the wheelhouse forward, dark, a blue-grey side, a pale touch on its roof where the sky is
        for (const z of [-0.2, -0.12, 0.17, 0.21]) D((R() - 0.5) * 0.03, deckAt(TUG, z) + 0.005, z, 0, 1, 0.08 + 0.03 * R(), 0.018, R() < 0.5 ? '#2f4247' : '#3b5058', { all: true, deck: 0.03 });
        D(0, f + 0.018, 0.085, 0, 1, 0.13, 0.055, '#1d2c32', { all: true, deck: 0.03 }); D(0.01, f + 0.026, 0.06, 0, 1, 0.065, 0.035, '#2e424a', { all: true, jit: 0.2 }); D(-0.008, f + 0.02, 0.115, 0, 1, 0.06, 0.034, '#16232a', { all: true, jit: 0.2 });
        D(0, f + 0.044, 0.088, 0, 1, 0.105, 0.016, '#97a6a4', { all: true, a: 0.9, jit: 0.12 }); D(0.012, f + 0.024, 0.11, 0, 1, 0.022, 0.012, '#c2c7b8', { all: true, a: 0.85 });
        // the funnel, raked aft: soft dark touches standing up it, overlapping and wider than it is, one lighter
        // down the side the light is on, a paler band under the rim and a dark rim
        const fz = h => -0.03 - (h - 0.085) * 0.12, fy = h => f + 0.01 + h;
        for (let i = 0; i < 4; i++) { const h = 0.03 + i * 0.042 + 0.006 * R(); D((R() - 0.5) * 0.008, fy(h), fz(h), 0, 0, 0.095 + 0.02 * R(), 0.062 + 0.01 * R(), ['#161e21', '#1a2427', '#141b1e', '#1d272b'][i % 4], { all: true, up: true, jit: 0.25, k: 5, turn: Math.PI / 2 }); }
        for (let i = 0; i < 2; i++) { const h = 0.05 + i * 0.065; D(0, fy(h), fz(h), 0, 0, 0.085, 0.022, i ? '#3d4d53' : '#34444a', { all: true, a: 0.75, lit: 0.012, k: 5, turn: Math.PI / 2 + 0.1 * (R() - 0.5) }); }
        D(0, fy(0.142), fz(0.142), 0, 0, 0.058, 0.018, '#82918b', { all: true, up: true, a: 0.85, jit: 0.3 });
        D(0, fy(0.168), fz(0.168), 0, 0, 0.064, 0.026, '#0c1214', { all: true, up: true, jit: 0.3 });
        D(0, HOOK[1] - 0.006, HOOK[2], 0, 0, 0.024, 0.03, '#151d1f', { all: true, up: true });
      } else {
        // the red lead showing at her bow, on the water; her green hatches, with dark between and a pale lit edge
        // here and there; the cabin, blue-grey, lit on top and pale at its end; the rudder
        for (const sd of [-1, 1]) { D(sd * (halfBeam(BARGE, 0.31) + 0.006), 0.008, 0.31, sd, 0, 0.11, 0.022, '#713a1f'); D(sd * (halfBeam(BARGE, 0.2) + 0.006), 0.005, 0.2, sd, 0, 0.08, 0.015, '#663823', { a: 0.9 }); }
        const hatch = kind === 'b2' ? [-0.33, 0.02, 0.12, 0.23, 0.32] : [0.0, 0.105, 0.205, 0.3];
        hatch.forEach((z, i) => D((R() - 0.5) * 0.03, deckAt(BARGE, z) + 0.007, z, 0, 1, 0.1 + 0.03 * R(), 0.022, ['#3a6634', '#447240', '#4d7b45', '#365f31'][i % 4], { all: true, deck: 0.03 }));
        for (const z of kind === 'b2' ? [-0.25, 0.07, 0.28] : [-0.33, -0.24, 0.05, 0.25]) D((R() - 0.5) * 0.04, deckAt(BARGE, z) + 0.006, z, 0, 1, 0.09 + 0.03 * R(), 0.018, R() < 0.5 ? '#2c3d42' : '#3a4d54', { all: true, deck: 0.03 });
        D(0.01, deckAt(BARGE, 0.15) + 0.012, 0.15, 0, 1, 0.05, 0.009, '#a7b49e', { all: true, a: 0.8 });
        D(0, f + 0.016, -0.13, 0, 1, 0.19, 0.05, '#38525e', { all: true, deck: 0.04 }); D(0, f + 0.024, -0.17, 0, 1, 0.09, 0.034, '#4a6674', { all: true, jit: 0.2 }); D(0, f + 0.02, -0.09, 0, 1, 0.09, 0.036, '#2f4a56', { all: true, jit: 0.2 });
        D(0, f + 0.032, -0.135, 0, 1, 0.13, 0.016, '#93a8af', { all: true, a: 0.9, jit: 0.12 }); D(0, f + 0.02, -0.21, 0, 0.5, 0.036, 0.024, '#c6ccc2', { all: true, a: 0.88 });
        D(0, 0.022, -0.43, 0, 0, 0.036, 0.04, '#4f2a18', { all: true });
      }
      // the water against her sides: small pale touches standing at the waterline
      const nw = tug ? 4 : 5;
      for (const sd of [-1, 1]) for (let i = 0; i < nw; i++) { const z = ((i + 0.5) / nw * 2 - 1) * S.len / 2 * 0.88 + (R() - 0.5) * 0.04; out.push({ p: new THREE.Vector3(sd * (halfBeam(S, z) + 0.014), 0.004, z), n: new THREE.Vector3(sd, 0, 0), k: 5, w: 0.08 + 0.04 * R(), h: 0.018, c: col(['#c2c5b2', '#aeb4a0', '#d0d1c2', '#93a28e'][i % 4], 0.2), a: 0.9, j: (R() - 0.5) * 0.1, all: false, up: false, wash: true }); }
      return out;
    };
    this.B[0].dabs = dabs(TUG, 'tug'); this.B[1].dabs = dabs(BARGE, 'b1'); this.B[2].dabs = dabs(BARGE, 'b2');
    // ---- and the deck, as it is seen from above: his strokes lying flat along it, the hatches green
    const deck = (S, zs, cs) => zs.map((z, i) => ({ x: (R() - 0.5) * 0.02, z, len: 0.1 + 0.04 * R(), wid: S.beam * (0.95 + 0.15 * R()), c: col(cs[i % cs.length], 0.16) }));
    this.B[0].flat = deck(TUG, [-0.19, -0.11, 0.02, 0.16], ['#2b3c42', '#34474f', '#22323a', '#2f4148']);
    this.B[1].flat = deck(BARGE, [-0.34, -0.24, -0.04, 0.05, 0.14, 0.23, 0.32], ['#2c3d42', '#2f3f45', '#3a6634', '#447240', '#3b6a36', '#4d7b45', '#365f31']);
    this.B[2].flat = deck(BARGE, [-0.33, -0.24, 0.02, 0.11, 0.2, 0.29], ['#3a6634', '#2c3d42', '#447240', '#3b6a36', '#4d7b45', '#365f31']);
    // ---- the people: one dark touch, a smaller one for the head, a fleck of light
    this.cSmock = col('#1f323b'); this.cSmock2 = col('#1c2b29'); this.cRust = col('#86492a', 0.12); this.cHead = col('#171c1a'); this.cFleck = col('#b0b6a6', 0.12); this.cWarm = col('#9c8262', 0.12);
    // ---- smoke, drops
    this.SR = Array.from({ length: 64 }, () => [R(), R(), R(), R(), R()]);
    this.cSmk = [col('#2b322f', 0.06), col('#3e4642', 0.08), col('#59605a', 0.1), col('#787d74', 0.12), col('#999c90', 0.12)];
    this.cDrop = col('#f1f0e6', 0.05);
    this.DR = Array.from({ length: N_DROP }, (_, i) => ({ q: 0.12 + 0.76 * (i + R()) / N_DROP, v: 0.55 + 0.5 * R(), d: 0.1 * R(), side: (R() - 0.5) * 0.25, c: R() }));
  },

  // ---------------------------------------------------------------- sound: a low engine beat, the lines, the water
  // (calm: for "Reduce motion and flashing": everything softer and slower to come in, nothing sudden)
  makeScore(L, calm) {
    const s = score(L), S = this.simA, v = calm ? 0.6 : 1, att = calm ? 0.035 : 0.008, ev = [];
    for (const b of S.beats) {
      const far = 0.3 + 0.7 * b.sc;
      ev.push({ t: b.t, noise: true, d: 0.13 + 0.1 * b.w, vol: (0.007 + 0.01 * b.w) * far * v, lp: 420 - 140 * b.w, attack: att + 0.012 * b.w });
      ev.push({ t: b.t, f: 72 - 14 * b.w, d: 0.12 + 0.08 * b.w, type: 'sine', vol: (0.012 + 0.022 * b.w) * far * v, attack: att });
    }
    // a line takes the strain: the rope creaks, the drops come off it, the barge's timbers take it
    const strain = (t, k) => {
      ev.push({ t: t + 0.02, f: 92, d: 0.5, type: 'sawtooth', vol: 0.006 * v * k, to: 121, attack: 0.09 }, { t: t + 0.02, noise: true, d: 0.4, vol: 0.009 * v * k, bp: 520, q: 3, attack: 0.1 });
      ev.push({ t: t + 0.12, f: 61, d: 0.5, type: 'sine', vol: 0.035 * v * k, attack: calm ? 0.08 : 0.03 });
      for (let i = 0; i < 4; i++) ev.push({ t: t + 0.2 + i * 0.13, f: 1500 + 260 * ((i * 7) % 4), d: 0.05, type: 'sine', vol: 0.0035 * v * k, to: 2300, attack: 0.004 });
      ev.push({ t: t + 0.75, f: 96, d: 0.4, type: 'sawtooth', vol: 0.004 * v * k, to: 112, attack: 0.1 });
    };
    strain(S.tS, 1); if (S.tS2 > 0) strain(S.tS2, 0.6);
    s.loop(0, S.period, ev.filter(e => e.t < S.period).sort((p, q) => p.t - q.t));
    return s.done();
  },

  hideAll() {
    this.cards.count = 0; this.cards.visible = false;
    for (const i of this.parts) this.rig.show(i, false);
    this.rig.mesh.visible = false;
  },
  // (the steamer may be away, out in the building: src/escape/steamer.js. Then the barges come out by themselves.)
  start(L, resumed) { if (!resumed) this.hideAll(); this.alone = typeof L.after === 'function'; this.noTug = this.alone; this.tq = -1; this.band.from(L.t); },
  back(L) { this.bT = L.t; },
  end() { this.hideAll(); this.lap.set(0); },
  reset() { this.hideAll(); this.lap.set(0); },

  // ---------------------------------------------------------------- where a boat is
  // s metres along the way
  place(L, B, s, pitch, roll, bob) {
    const q = this.path.at(s, this.q), s0 = scaleAt(q.o), sc = s0 * this.rk;
    B.x = s; B.s0 = s0; B.s = sc; B.on = sc > 0.012;
    B.u = VP[0] + (q.u - VP[0]) * this.rk; B.o = VP[1] + (q.o - VP[1]) * this.rk; B.du = q.du; B.dv = q.dv;
    const far = 0.3 + 0.7 * s0; B.hs = B.half * s0; B.hd = B.S.head * far; B.tl = B.S.tail * far;      // (her length, and the water ahead and astern, as far off as she is)
    L.floor(B.u, B.o, this.v); this.v.y = L.y + (0.007 + bob) * sc;
    this.e.set(pitch, L.yawOf(q.du, q.dv), roll, 'YXZ'); this.qt.setFromEuler(this.e);
    B.M.compose(this.v, this.qt, this.s3.set(sc, sc, sc));
  },
  // a line from boat A's point a to boat B's point b: lying slack along the way they came, or lifted and straight
  rope(L, segs, A, a, B, b, slack, on) {
    on = on && (A.on || B.on) && (A.s > 0.05 || B.s > 0.05);      // (a barge still in the distance: its line leads back to the wall's foot)
    if (!on) { for (const i of segs) this.rig.show(i, false); return false; }
    const pts = this.pts, P = this.a.set(a[0], a[1], a[2]).applyMatrix4(A.M), Q = this.b.set(b[0], b[1], b[2]).applyMatrix4(B.M), q = this.q2;
    const sA = A.x + a[2] * A.s0, sB = B.x + b[2] * B.s0, th = 0.0046 * Math.max(0.3, (A.s + B.s) * 0.5);
    const taut = 1 - sm(slack, 0.004, 0.3), loop = Math.min(0.09, Math.max(0, slack) * 0.3);      // (slack, it lies in a curve on the water)
    for (let j = 0; j <= N_SEG; j++) {
      const f = j / N_SEG, p = pts[j];
      this.path.at(lerp(sA, sB, f), q); const s0 = scaleAt(q.o), sc = s0 * this.rk, lat = loop * Math.sin(TAU * (0.2 + 1.15 * f)) * Math.sin(Math.PI * f) * s0;
      L.floor(VP[0] + (q.u - q.dv * lat - VP[0]) * this.rk, VP[1] + (q.o + q.du * lat - VP[1]) * this.rk, p); p.y = L.y + 0.014 * sc;
      const cy = lerp(P.y, Q.y, f) - 0.02 * Math.sin(Math.PI * f) * sc, end = Math.max(1 - f / 0.14, 1 - (1 - f) / 0.14, 0), up = Math.max(taut * taut, end);
      p.x = lerp(p.x, lerp(P.x, Q.x, f), taut); p.z = lerp(p.z, lerp(P.z, Q.z, f), taut); p.y = lerp(p.y, cy, up);
    }
    const X = this.x3, Y = this.y3, Z = this.z3;
    for (let j = 0; j < N_SEG; j++) {
      const p0 = pts[j], p1 = pts[j + 1]; this.rig.show(segs[j], true);
      Y.subVectors(p1, p0); X.crossVectors(Y, this.UP); if (X.lengthSq() < 1e-10) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y).normalize();
      this.m4.makeBasis(X.multiplyScalar(th), Y, Z.multiplyScalar(th)).setPosition(p0); this.rig.mat(segs[j], this.m4);
    }
    return true;
  },

  // ---------------------------------------------------------------- a card facing the camera
  bill(x, y, z, sx, sy, kind, a, rot, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C = this.aCol.array;
    M[m] = sx; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = sy; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = rot; I[n * 4 + 3] = 0;
    C[n * 3] = c.r * k; C[n * 3 + 1] = c.g * k; C[n * 3 + 2] = c.b * k;
  },
  // A person, as he put one in: one dark touch, a little taller than wide, leaning as the person leans; a smaller,
  // darker one above it for the head; and a fleck of light on the side the sky is. Nothing more: no limbs, no face.
  // (z0: where the feet are; lean: radians, towards the bow)
  figure(B, x, z0, lean, sway, cBody) {
    // (a card is drawn about half again as big as the touch on it, whose edge is lost)
    const m = MAN, y0 = deckAt(B.S, z0), sl = Math.sin(lean), T = this.T3, tilt = -lean * B.bow * B.fore * 0.9, kc = this.kc;
    let v = this.v.set(x + sway, y0 + 0.03 * m, z0 + sl * 0.012 * m).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, 0.046 * m * B.s, 0.1 * m * B.s, 2, 1, tilt, cBody);
    v = this.v.set(x + sway * 1.3, y0 + 0.066 * m, z0 + sl * 0.03 * m).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, 0.032 * m * B.s, 0.034 * m * B.s, 2, 1, tilt * 0.6, kc.copy(this.cHead).lerp(this.cWarm, 0.08));
    v = this.v.set(x + sway, y0 + 0.044 * m, z0 + sl * 0.02 * m).applyMatrix4(B.M);
    this.bill(v.x - T.x * 0.008 * m * B.s, v.y, v.z - T.z * 0.008 * m * B.s, 0.016 * m * B.s, 0.03 * m * B.s, 2, 0.85, tilt, kc.copy(cBody).lerp(this.cFleck, 0.32));
  },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) return;
    const R = back ? L.ret : 0, t = showing ? L.t : this.bT + R * L.retDur;
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(t); }
    const S = this.alone ? this.simB : this.simA, noTug = this.noTug;
    const cam = L.k.G.camera, v = this.v, wob = calm ? 0.5 : 1, T = this.T3, O = this.N3, path = this.path, q = this.q;
    const rk = this.rk = back ? 1 - ease.inOut(R) : 1;

    // ---- the show's clock for each boat. In the loop each boat keeps the tow it is in until it is out of sight, so
    // the next steamer comes out while the last barge of this tow is still going.
    let c, cb = [0, 0, 0];
    if (S.loop) {
      const P = S.period, nn = Math.floor(t / P); c = t - nn * P;
      for (let j = 0; j < 3; j++) cb[j] = nn >= 1 && c + P <= S.win[j][1] ? c + P : c;
    } else { c = Math.min(t, S.end); cb[0] = cb[1] = cb[2] = c; }
    if (showing && !this.told && !L.quiet && !this.alone && !noTug && t > S.tS + 0.3 && t < S.period) { this.told = true; L.k.say('A steamer takes up its tow.', 3.5); }
    // (the steamer got out while they were under tow: from then on the barges run on, the water taking their way off)
    if (noTug && !this.alone && this.tq < 0) { this.tq = t; this.cq = cb.slice(); }
    const coast = (j, ch, vch) => { const c0 = this.cq[j], x0 = S.at(ch, c0), v0 = S.at(vch, c0), k = 1.06, e = t - this.tq; return x0 + v0 * (1 - Math.exp(-k * e)) / k; };
    const ct = cb[0], c1 = cb[1], c2 = cb[2];
    const xT = S.at(CH.xT, ct), vT = S.at(CH.vT, ct), ten = S.at(CH.T1, ct);
    const x1 = this.tq >= 0 ? coast(1, CH.x1, CH.v1) : S.at(CH.x1, c1), v1 = this.tq >= 0 ? 0 : S.at(CH.v1, c1);
    const x2 = this.tq >= 0 ? coast(2, CH.x2, CH.v2) : S.at(CH.x2, c2), v2 = this.tq >= 0 ? 0 : S.at(CH.v2, c2);
    const ten2 = this.tq >= 0 ? 0 : S.at(CH.T2, c2), curT = S.at(CH.cur, ct), cur2 = S.at(CH.cur, c2);
    const a1 = this.tq >= 0 ? 0 : (S.at(CH.v1, c1 + 0.06) - S.at(CH.v1, c1 - 0.06)) / 0.12, a2 = this.tq >= 0 ? 0 : (S.at(CH.v2, c2 + 0.06) - S.at(CH.v2, c2 - 0.06)) / 0.12;
    const strain = clamp01(ten / 1.6), strain2 = clamp01(ten2 / 1.6);
    // (as a tow begins the river runs out ahead of the steamer for a moment: the way it is about to go)
    const lead = this.alone ? 0 : 0.5 * sm(ct, 0.05, 0.7) * (1 - sm(ct, 1.2, 2.2));
    const tug = this.B[0], b1 = this.B[1], b2 = this.B[2];
    tug.sp = vT + curT; b1.sp = v1 + curT; b2.sp = v2 + cur2;
    // (the steamer sits down by the stern as the line takes her, and shudders with the engine while she strains)
    this.place(L, tug, xT, (-0.1 * strain - 0.015) * wob + (calm ? 0 : 0.009 * Math.sin(ct * 41) * clamp01(ten / 1.2 - vT * 2.5)), 0.035 * Math.sin(ct * 1.7) * wob, 0.003 * Math.sin(ct * 2.3) - 0.008 * strain);
    if (noTug) { tug.on = false; tug.s = tug.s0 = 0; }
    this.place(L, b1, x1, -0.03 * strain * wob, 0.02 * Math.sin(c1 * 1.3 + 1) * wob, 0.002 * Math.sin(c1 * 1.9 + 2));
    this.place(L, b2, x2, -0.03 * strain2 * wob, 0.02 * Math.sin(c2 * 1.2 + 2.5) * wob, 0.002 * Math.sin(c2 * 1.7 + 4));
    let any = false;
    for (let j = 0; j < 3; j++) {
      const B = this.B[j]; this.rig.show(B.i, B.on); if (!B.on) continue;
      any = true; this.rig.mat(B.i, B.M);
      // how far off she is, the slope of her length on the screen, which way her bow is, and how much of her length we see
      v.setFromMatrixPosition(B.M); B.d = cam.position.distanceTo(v); B.el = clamp01((cam.position.y - v.y) / B.d);      // (how far we look down on her)
      const dx = (v.x - cam.position.x) / B.d, dz = (v.z - cam.position.z) / B.d, fx = B.du * T.x + B.dv * O.x, fz = B.du * T.z + B.dv * O.z, al = dx * fx + dz * fz;
      B.fore = Math.sqrt(Math.max(0, 1 - al * al));
      v.project(cam); const sx0 = v.x, sy0 = v.y; v.set(0, 0, 0.1).applyMatrix4(B.M).project(cam);
      const ddx = (v.x - sx0) * (cam.aspect || 1.6), ddy = v.y - sy0;
      B.rot = Math.abs(ddx) > 1e-5 ? Math.atan(ddy / ddx) * B.fore : 0; B.bow = ddx < 0 ? -1 : 1;
    }
    // ---- the lines: the steamer's (slack, then straight), and barge to barge (to the barge of the same tow: if that
    // has gone, the line still leads after it into the distance)
    const l1 = this.rope(L, this.iSeg[0], tug, HOOK, b1, BITT, D1 - (xT - x1), !noTug);
    let l2;
    if (c2 === c1 || this.tq >= 0) l2 = this.rope(L, this.iSeg[1], b1, AFT, b2, BITT, D2 - (x1 - x2), true);
    else { const xg = S.at(CH.x1, c2); this.place(L, this.ghost, xg, 0, 0, 0); l2 = this.rope(L, this.iSeg[1], this.ghost, AFT, b2, BITT, D2 - (xg - x2), true); }
    this.rig.mesh.visible = any || l1 || l2;

    // ---- his touches, the water first
    this.n = 0;
    const M = this.cM, I = this.aInfo.array, C = this.aCol.array, cw = this.cW, shim = calm ? 0 : 1;
    for (let j = noTug ? 1 : 0; j < 3; j++) {
      const B = this.B[j]; if (B.s0 < 0.02) continue;
      const Sb = B.S, wl = B.wl, ld = j === 0 ? lead : 0, front = B.half + Sb.head + ld, vis = Math.min(1, B.s0 * 5), h = B.hs, beam = Sb.beam, wph = S.at(CH.wph, cb[j]) + (S.loop ? 0 : 0.05 * Math.max(0, t - S.end));
      for (let i = 0; i < Sb.n; i++) {
        const w = B.W[i];
        // where it lies: astern of where it was laid by as far as she has come through the water since
        let rel = w.p * wl + B.x + wph; rel -= Math.floor(rel / wl) * wl;
        const a = front - rel, la = Math.abs(w.l);
        if (Math.abs(a) < h * 0.86 && la < beam * 0.36) continue;                                   // under her: never seen
        // how wide the river is there: it is only round the hull and for a little way astern, drawn in to nothing
        const ka = a > 0 ? 1 - sm(a, h * 0.8, h + B.hd + ld) : 1 - sm(-a, h * 0.6, h + B.tl);
        const al = sm(Sb.wide * (0.12 + 0.88 * ka) * (ka > 0 ? 1 : 0) - la + w.e, 0, 0.06) * vis; if (al < 0.03) continue;
        path.at(B.x + a, q); const s0 = scaleAt(q.o), sc = s0 * rk; if (sc < 0.03) continue;
        const u = VP[0] + (q.u - q.dv * w.l * s0 - VP[0]) * rk, o = VP[1] + (q.o + q.du * w.l * s0 - VP[1]) * rk; if (o < 0.012) continue;
        // its colour: dark by the hull, white behind the steamer's screw and at a bow the water is running past, red
        // beside a barge's bow
        cw.copy(this.WC[w.ci]);
        if (Math.abs(a) < h * 1.04 && la < beam * 0.8) cw.lerp(this.cDeep, 0.6);
        else if (B === tug && a < -h * 0.75 && la < 0.1) cw.lerp(this.cWhite, 0.78 * clamp01(0.3 + vT * 1.1 + strain) * (1 - sm(-a, h, h + 0.55)) * (w.r > 0.42 ? 1 : 0.25));
        else if (a > h * 0.72 && a < h + 0.2 && la > 0.03 && la < 0.18) cw.lerp(this.cWhite, 0.55 * clamp01(B.sp / 0.3) * (w.r > 0.5 ? 1 : 0.25));
        else if (B !== tug && a > h * 0.45 && a < h && la > beam * 0.45 && la < beam * 0.45 + 0.07 && w.r > 0.4) cw.lerp(this.cRed, 0.6);
        // the breeze: a slow light going over it, and each stroke's own small glitter
        const br = 1 + shim * (0.05 * Math.sin(t * 1.3 + w.ph) + 0.08 * Math.pow(Math.max(0, Math.sin(u * 3.6 + o * 2.2 - t * 0.9)), 3));
        const tu = w.turn + (calm ? 0 : 0.05 * Math.sin(t * 0.9 + w.ph)), ct2 = Math.cos(tu), st = Math.sin(tu), ln = w.len * sc * w.flip, wdt = w.wid * sc;
        L.floor(u + (calm ? 0 : 0.008 * Math.sin(t * 1.1 + w.ph) * sc), o, v);
        if (this.n >= this.NC) break;
        const n = this.n++, m = n * 16, dxu = ct2 * T.x + st * O.x, dzu = ct2 * T.z + st * O.z;
        M[m] = dxu * ln; M[m + 1] = 0; M[m + 2] = dzu * ln; M[m + 3] = 0; M[m + 4] = dzu * wdt; M[m + 5] = 0; M[m + 6] = -dxu * wdt; M[m + 7] = 0;
        M[m + 8] = 0; M[m + 9] = 1; M[m + 10] = 0; M[m + 11] = 0; M[m + 12] = v.x; M[m + 13] = L.y + 0.008 + 0.004 * w.r; M[m + 14] = v.z; M[m + 15] = 1;
        I[n * 4] = 4; I[n * 4 + 1] = al * 0.95; I[n * 4 + 2] = 0; I[n * 4 + 3] = 0;
        C[n * 3] = cw.r * br; C[n * 3 + 1] = cw.g * br; C[n * 3 + 2] = cw.b * br;
      }
    }

    // ---- the boats, far to near: the paint on each, and who is aboard
    const ord = this.order; ord.sort(farFirst);
    const lean1 = 0.12 - 0.32 * Math.max(-1, Math.min(1, a1 / 0.22)) * wob, lean2 = 0.12 - 0.32 * Math.max(-1, Math.min(1, a2 / 0.22)) * wob;
    for (let j = 0; j < 3; j++) {
      const B = ord[j]; if (!B.on) continue;
      const lenK = 0.42 + 0.58 * B.fore, D = B.dabs;
      for (let i = 0; i < D.length; i++) {
        const d = D[i];
        v.copy(d.p).applyMatrix4(B.M);
        if (!d.all) { this.n3.copy(d.n).transformDirection(B.M); if (this.n3.x * (cam.position.x - v.x) + this.n3.y * (cam.position.y - v.y) + this.n3.z * (cam.position.z - v.z) < -0.1 * B.d) continue; }
        if (d.wash) { this.bill(v.x, v.y, v.z, d.w * B.s * lenK, d.h * B.s, 5, d.a * clamp01(0.45 + B.sp * 2), B.rot + d.j, d.c, 1 + (calm ? 0 : 0.08 * Math.sin(t * 2.2 + d.j * 40))); continue; }
        if (d.lit) this.bill(v.x - T.x * d.lit * B.s, v.y, v.z - T.z * d.lit * B.s, d.w * B.s, d.h * B.s, d.k, d.a, d.turn + d.j * 0.3, d.c);      // (down the side the light is on)
        else if (d.up) this.bill(v.x, v.y, v.z, d.w * B.s, d.h * B.s, d.k, d.a, d.turn + d.j * 0.5, d.c);
        else this.bill(v.x, v.y, v.z, d.w * B.s * lenK, (d.h + d.deck * B.el) * B.s, d.k, d.a, B.rot + d.j, d.c);      // (a touch on her deck: seen from above, it is as wide as the deck)
      }
      if (B.el > 0.45) {
        const F = B.flat, X = this.x3, Y = this.y3, Z = this.z3, k = sm(B.el, 0.45, 0.7); B.M.extractBasis(X, Y, Z); Y.normalize();
        for (let i = 0; i < F.length && this.n < this.NC; i++) {
          const d = F[i]; v.set(d.x, deckAt(B.S, d.z) + 0.004, d.z).applyMatrix4(B.M);
          const n = this.n++, m = n * 16;
          M[m] = Z.x * d.len; M[m + 1] = Z.y * d.len; M[m + 2] = Z.z * d.len; M[m + 3] = 0; M[m + 4] = X.x * d.wid; M[m + 5] = X.y * d.wid; M[m + 6] = X.z * d.wid; M[m + 7] = 0;
          M[m + 8] = Y.x; M[m + 9] = Y.y; M[m + 10] = Y.z; M[m + 11] = 0; M[m + 12] = v.x; M[m + 13] = v.y; M[m + 14] = v.z; M[m + 15] = 1;
          I[n * 4] = 4; I[n * 4 + 1] = 0.95 * k; I[n * 4 + 2] = 0; I[n * 4 + 3] = 0; C[n * 3] = d.c.r; C[n * 3 + 1] = d.c.g; C[n * 3 + 2] = d.c.b;
        }
      }
      if (B === tug) continue;
      // the steersman, aft by the tiller: rocked back as she starts, then leaning to his work again
      const sw = 0.003 * Math.sin((B === b1 ? c1 : c2) * 0.8 + (B === b1 ? 0 : 2)) * wob, ln = B === b1 ? lean1 : lean2 * 0.85 + 0.02;
      this.figure(B, -0.004, -0.3, ln, sw, B === b1 ? this.cSmock : this.cSmock2);
      // and on the second barge, forward by the hatches, the one in red
      if (B === b2) this.figure(B, 0.014, 0.17, 0.05 + lean2 * 0.35, -sw * 1.4, this.cRust);
    }

    // ---- drops off a line as it takes the strain
    const drops = (A, a, Bb, b, dT, k) => {
      const P = this.a.set(a[0], a[1], a[2]).applyMatrix4(A.M), Q = this.b.set(b[0], b[1], b[2]).applyMatrix4(Bb.M);
      for (let i = 0; i < N_DROP; i++) {
        const d = this.DR[i]; if ((calm && i % 3) || (k < 1 && i % 2)) continue;
        const age = dT - d.d; if (age <= 0) continue;
        const sc = lerp(A.s, Bb.s, d.q), y = lerp(P.y, Q.y, d.q) + (d.v * (calm ? 0.5 : 1) * k * age - 2.6 * age * age) * sc; if (y < L.y + 0.008) continue;
        this.bill(lerp(P.x, Q.x, d.q) + T.x * d.side * age * sc, y, lerp(P.z, Q.z, d.q) + T.z * d.side * age * sc, (0.014 + 0.009 * d.c) * sc, (0.019 + 0.011 * d.c) * sc, 1, 0.9 * (1 - age / 0.8), 0, this.cDrop);
      }
    };
    if (!noTug && l1 && ct > S.tS && ct < S.tS + 0.9) drops(tug, HOOK, b1, BITT, ct - S.tS, 1);
    if (l2 && S.tS2 > 0 && c2 === c1 && c2 > S.tS2 && c2 < S.tS2 + 0.9 && this.tq < 0) drops(b1, AFT, b2, BITT, c2 - S.tS2, 0.7);

    // ---- the smoke: soft touches to each beat of the engine, bent over by the breeze and drawn out to the right,
    // low, one running into the next, as he has it lying back along the quay (this tow's, and what is left of the last)
    if (!noTug) {
      const beats = S.beats;
      for (const cc of S.loop && t >= S.period ? [ct, ct + S.period] : [ct]) {
        for (let j = 0; j < beats.length; j++) {
          const b = beats[j], age = cc - b.t; if (age < 0) break;
          const life = 2.4 + 0.8 * b.w; if (age >= life) continue;
          const nk = b.w > 0.4 ? N_PUFF : N_PUFF - 1, f = age / life;
          for (let k = 0; k < nk; k++) {
            const r = this.SR[(j * 5 + k) % 64];
            const drift = WIND * (age - 0.3 * (1 - Math.exp(-age / 0.3))) * (0.7 + 0.6 * r[0]);
            const u = b.u + drift + (r[1] - 0.5) * 0.05 * b.sc, o = b.o + (r[2] - 0.5) * 0.09 * age;
            const y = b.h + ((0.03 + 0.085 * r[3] + 0.05 * b.w) * (1 - Math.exp(-age * 1.6)) + 0.01 * age) * b.sc;
            const size = (0.04 + 0.055 * sm(f, 0, 0.8) + 0.024 * b.w) * b.sc * rk * (0.8 + 0.4 * r[4]);
            const a = (k === 0 ? 0.62 : 0.5) * sm(age, 0, 0.12) * (1 - sm(f, 0.3, 1));
            L.floor(VP[0] + (u - VP[0]) * rk, VP[1] + (o - VP[1]) * rk, v);
            const ci = Math.min(3.99, f * 3.4 + r[4] * 1.1 - (k === 0 ? 0.6 : 0)), i0 = Math.max(0, Math.floor(ci));
            this.kc.copy(this.cSmk[i0]).lerp(this.cSmk[Math.min(4, i0 + 1)], Math.max(0, ci - i0));
            this.bill(v.x, L.y + y * rk, v.z, size * (2.4 + 1.8 * f), size * (1.25 - 0.2 * f), 3, a, (r[0] - 0.5) * 0.6 * (1 - f) + 0.06 * Math.sin(age * 1.3 + r[1] * 6), this.kc);
          }
        }
      }
    }
    this.cards.count = this.n; this.cards.visible = this.n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true;

    // ---- sound: the engine and the lines on the show's clock, only while the steamer is there; the water against
    // the hulls, quicker when it is running past them
    if (showing && !noTug) this.band.play(t);
    const near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 11);
    this.lap.set((calm ? 0.6 : 1) * near * rk * (0.0025 + 0.006 * clamp01((b1.sp + b2.sp + (noTug ? 0 : tug.sp)) / 0.8)) * (any ? 1 : 0), calm ? 0.6 : 0.3);
    L.voice().place(L.cx + L.nx, L.cz + L.nz);
  },
});
