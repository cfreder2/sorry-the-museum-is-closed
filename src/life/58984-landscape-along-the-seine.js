// Alfred Sisley, Landscape along the Seine with the Institut de France and the Pont des Arts (c. 1875), Fullerton
// Hall Lobby. The word: tow.
//
// A breezy day in Paris, seen from the right bank: the dome of the Institut over a quay of round blue-green trees
// and heaps of yellow sand, piled white clouds, a fringe of leaves hanging in at the top, and more than a third of
// the canvas river, laid in short level strokes of green, grey-green, cream and white with the canvas showing
// between them. One thing in it is working. At the left, by the bridge, a small steam tug (the museum's own words
// for the picture include boats, boatman, steam and smoke): a short dark hull, a black funnel, its smoke lying back
// low along the quay, white water under its stern. Strung out behind it across the river, each lower and nearer,
// two long dark barges: green hatches, a blue-grey cabin, a streak of red lead at the bow, a steersman a dab high at
// the stern, and on the second somebody in a rust-red top. A tug and its barges, going up against the stream: a tow.
//
// So what comes out is the tow, and the river only where the tow is. Look at it and they are there at the foot of
// the wall, a little to the right of the picture and as small as they are in it: the tug and the first barge, far
// off. The tug steams out into the room towards you, growing as it comes, quick and light, a tongue of the river
// running out ahead of it and its line paying out slack in the water behind. The line comes up dripping,
// straightens, and takes the strain: the tug is checked, sits down by the stern and shudders, and its chuffing drops
// to slow heavy beats and big smoke. For a moment nothing moves. Then the barge comes, out of the distance and up to
// its full size, its steersman rocked back on his heels by the start; the tug whistles twice; and the second barge
// follows the first out on its own line. They gather way and go by under the picture, right to left as he has them,
// the smoke lying back over the barges, and grow small again into the distance at the wall's foot on the left,
// upstream. While you keep looking another tow comes up. When you stop, all of it draws away to one point at the
// wall's foot straight under the picture, and is gone.
//
// The river is never a sheet on the floor. It is his strokes, one card each, level as he laid them, and they are
// only there round the hulls and for a little way astern: a ragged ribbon that goes with the tow, each stroke with
// its own edge, the floor showing between as the canvas does in the picture. They drift slowly back with the stream
// while the boats go up against it; under a hull they go dark, behind the tug's screw they go white, beside a
// barge's bow one or two take its red.
//
// Nothing here is ever in front of a picture: the tallest thing is the tug's smoke, which stays under half a metre,
// and the frame begins at 1.28 m (the kit's guard is there for every other camera). Nothing is solid and there is
// nothing to push. Two draw calls: one rig (the three hulls with their cabins and funnel, and the two lines) and
// his touches (the water, the paint on the hulls, the people, the smoke, the steam and the drops off the line: one
// instanced shader). The tow is worked out once, when it is built, as three weights on two springy lines, and read
// back from a table, so any moment can be posed. With "Reduce motion and flashing": the boats rock half as much,
// nothing flies off the line but a few drops, the water does not glitter, and every sound is eased in softly.
//
// The tug can get out (src/escape/tug.js); while it is away the two barges come out by themselves and lie to, waiting.
//
// What it does not do: nobody is hurried, tipped or made a joke of (the two steersmen and the one in red are working
// people, a few touches each as he painted them, doing what they do in the picture), there is no tune laid over a
// working river, only the engine, the line and the whistle, and it brings out none of the far bank: the dome, the
// trees, the bridge and the clouds stay in the picture, which is where the eye is sent back to find them.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape, canvasTexture } from '../paintlife.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the way they go: (along the wall, out from it)
// Out of the distance at the wall's foot, to the right of the picture; towards you; round to the left and along
// the wall under the picture; and back into the distance.
const PTS = [[0.88, -0.16], [0.86, 0.12], [0.74, 0.52], [0.44, 0.92], [-0.04, 1.14], [-0.6, 1.1], [-1.1, 0.82], [-1.42, 0.4], [-1.56, -0.14]];
const VP = [0.06, 0.0];                      // where it all goes back to when the look ends: the wall's foot, straight under the picture
// how big a thing is, by how far out from the wall it is: small in the distance, its own size in the room
const scaleAt = o => (0.24 + 0.76 * sm(o, 0.06, 0.86)) * sm(o, -0.03, 0.06);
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
const TUG = { len: 0.50, beam: 0.16, free: 0.07, bow: 0.04, stern: 0.01, pb: 1.7, ps: 3.2, rise: [0.075, 0.05], wide: 0.28, head: 0.3, tail: 0.62, n: 92 };
const BARGE = { len: 0.82, beam: 0.17, free: 0.058, bow: 0.02, stern: 0.012, pb: 2.7, ps: 3.0, rise: [0.045, 0.03], wide: 0.31, head: 0.3, tail: 0.6, n: 122 };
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

// A hull's own dark, bottom to rail, and its deck (col: a hex colour brought towards the work's palette).
function hullPaint(col, deck) {
  const lo = col('#0e1d14'), mid = col('#1b3027'), hi = col('#31453a'), dk = col(deck);
  return (e, y, side, c) => { c.copy(lo).lerp(mid, sm(y, 0.1, 0.8)).lerp(hi, 0.35 * sm(y, 0.75, 1) * (1 - side)); if (y > 0.9 && side < 0.75) c.lerp(dk, 0.6); };
}
// The tug under her paint: hull, a wheelhouse forward, the funnel raked aft, the post her line is made fast to. (The
// show's rig and the tug that gets out, src/escape/tug.js, are made from this one.)
export function tugCore(col) {
  const f = TUG.free;
  const house = shape.move(shape.ball(1, col('#1a2a21'), 2), 0, f + 0.016, 0.085, 0, 0, 0, 0.05, 0.04, 0.075);
  const fun = shape.move(shape.cyl(0.023, 0.0205, 0.17, 16, col('#0b130e')), 0, f + 0.095, -0.03, -0.12, 0, 0);
  const post = shape.move(shape.cyl(0.007, 0.006, 0.055, 8, col('#1a241c')), 0, f + 0.022, HOOK[2], 0, 0, 0);
  return shape.merge([hullGeo(TUG, hullPaint(col, '#2a3b31')), house, fun, post]);
}
export const TUG_SHAPE = { TUG, FUNNEL, HOOK, halfBeam, deckAt };

// ---------------------------------------------------------------- the tow itself, worked out once
// Three weights on a line each: the tug (light, with an engine), and two barges (heavy, and the water holds them).
// A line only pulls. Positions are metres along the way; the table is read back by show time.
const D1 = 1.08, D2 = 1.18;                   // tug to first barge, barge to barge, when their lines are straight
const S_T0 = 0.52, S_B0 = 0.2;                // where the tug and the first barge lie to begin with, far off
const T_GO = 0.12, HZ = 120;
function simulate(len, withTug) {
  const MT = 1, MB = 1.6, CT = 2.0, CB = 1.7, KL = 80, CL = 5.5, F_FREE = 0.95, F_TOW = 2.05, HOLD = 9, MAX = 26;
  const n = MAX * HZ + 1, A = new Float32Array(n * 6), dt = 1 / HZ, q = { u: 0, o: 0, du: 0, dv: 0 };
  let xT = S_T0, x1 = S_B0, x2 = S_B0 - D2, vT = 0, v1 = 0, v2 = 0, tS = -1, phase = 0.55, end = MAX, tOut = -1;
  const beats = [], path = makePath();
  for (let k = 0; k < n; k++) {
    const t = k * dt;
    let F = 0, T1 = 0, T2 = 0;
    if (withTug) {
      F = F_FREE * sm(t, T_GO, T_GO + 0.35); if (tS >= 0) F += (F_TOW - F_FREE) * sm(t, tS + 0.4, tS + 1.3);
      const st = xT - x1 - D1; if (st > 0) { T1 = Math.max(0, KL * st + CL * (vT - v1)); if (tS < 0) tS = t; }
    } else if (t > 0.5 && t < 5.6) T1 = 1.25 * sm(t, 0.5, 1.2) * (1 - sm(t, 4.5, 5.6));      // (no tug: they come out on the way they had, and lie to)
    { const st = x1 - x2 - D2; if (st > 0) T2 = Math.max(0, KL * st + CL * (v1 - v2)); }
    A[k * 6] = xT; A[k * 6 + 1] = x1; A[k * 6 + 2] = x2; A[k * 6 + 3] = T1; A[k * 6 + 4] = vT; A[k * 6 + 5] = v1;
    // the engine's beat: slow and heavy while it strains, quick and light running free
    if (withTug) {
      path.at(xT, q); const sc = scaleAt(q.o);
      if (sc > 0.2) {
        phase += (1.25 + 3.1 * clamp01(vT / 0.5)) * dt;
        if (phase >= 1) { phase -= 1; const w = clamp01(T1 / 1.5); path.at(xT + FUNNEL[2] * sc, q); beats.push({ t, w, u: q.u, o: q.o, h: FUNNEL[1] * sc, sc }); }
      }
    }
    // (a barge lying still is held by the water for a moment before it gives: the line is bar-taut and nothing moves)
    const cb = CB * (1 + (withTug && tS >= 0 ? HOLD * (1 - sm(t, tS + 0.25, tS + 0.65)) : 0));
    vT += (F - CT * vT - (withTug ? T1 : 0)) / MT * dt; v1 += (T1 - T2 - cb * v1) / MB * dt; v2 += (T2 - cb * v2) / MB * dt;
    xT += vT * dt; x1 += v1 * dt; x2 += v2 * dt;
    if (withTug && tOut < 0 && x2 > len + 0.55) { tOut = t; end = Math.min(MAX, t + 0.9); }
    if (t >= end) break;
  }
  const at = (c, t) => { const f = Math.max(0, Math.min(end, t)) * HZ, i = Math.min(Math.floor(f), Math.round(end * HZ) - 1), j = i * 6 + c; return A[j] + (A[j + 6] - A[j]) * (f - i); };
  return { at, period: end, loop: withTug, tS, tW: tS + 1.6, beats };
}

// ---------------------------------------------------------------- his colours, off the canvas
const WATER = [['#587459', 5.5], ['#6a7d63', 4.5], ['#7b8c76', 3.6], ['#8d9886', 2.2], ['#3d5344', 4], ['#2f4a3c', 2.2], ['#b2b7a1', 1.6], ['#a0a892', 1.7], ['#8c936b', 2.2], ['#a0a37e', 1.4], ['#c0c3b0', 0.9], ['#dcdfd3', 0.45], ['#4c7482', 1.1], ['#2e6869', 1.1]];
const N_WATER = TUG.n + BARGE.n * 2, N_SEG = 10, N_DROP = 14, N_STEAM = 8, N_PUFF = 5;
const CUR = 0.05, WIND = 0.27, MAN = 1.2;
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
    this.simA = simulate(this.path.len, true); this.simB = simulate(this.path.len, false);
    this.q = { u: 0, o: 0, du: 0, dv: 0 }; this.q2 = { u: 0, o: 0, du: 0, dv: 0 };
    this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.x3 = new THREE.Vector3(); this.y3 = new THREE.Vector3(); this.z3 = new THREE.Vector3(); this.n3 = new THREE.Vector3();
    this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.qt = new THREE.Quaternion(); this.s3 = new THREE.Vector3(); this.m4 = new THREE.Matrix4();
    this.kc = new THREE.Color(); this.hand = [0, 0.118, -0.325];      // (where a steersman's hand is, on the tiller)
    this.calm = false; this.bT = 0; this.rk = 1; this.alone = false; this.noTug = false;
    this.buildRig(L, col); this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.lap = L.voice().loop({ lp: 1100, hp: 260 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the rig: three hulls and two lines
  buildRig(L, col) {
    const rig = this.rig = L.rig(4 + N_SEG * 2, 9600, L.paint({ rough: 0.62, glow: 0.3 }));
    this.gTug = rig.geo(tugCore(col));
    // a barge: a long low hull, a rounded cabin aft of the middle, a rudder in red lead
    {
      const cabin = shape.move(shape.ball(1, col('#2a4450'), 2), 0, BARGE.free + 0.004, -0.13, 0, 0, 0, 0.058, 0.042, 0.1);
      const rud = shape.move(shape.ball(1, col('#3a2114'), 1), 0, 0.016, -0.424, 0, 0, 0, 0.005, 0.03, 0.024);
      this.gBarge = rig.geo(shape.merge([hullGeo(BARGE, hullPaint(col, '#3a4d42')), cabin, rud]));
    }
    this.gLine = rig.geo(shape.move(shape.cyl(1, 1, 1, 6, col('#2a2a1e')), 0, 0.5, 0));
    this.iTug = rig.add(this.gTug); this.iB = [rig.add(this.gBarge), rig.add(this.gBarge)];
    this.iSeg = [Array.from({ length: N_SEG }, () => rig.add(this.gLine)), Array.from({ length: N_SEG }, () => rig.add(this.gLine))];
    this.parts = [this.iTug, ...this.iB, ...this.iSeg[0], ...this.iSeg[1]];
    this.pts = Array.from({ length: N_SEG + 1 }, () => new THREE.Vector3());
    const boat = (S, i) => ({ S, i, M: new THREE.Matrix4(), on: false, s: 0, s0: 0, x: 0, u: 0, o: 0, du: 0, dv: 1, half: S.len / 2, hs: 0, hd: 0, tl: 0, d: 0, rot: 0, fore: 1, sp: 0, W: null, dabs: null });
    this.B = [boat(TUG, this.iTug), boat(BARGE, this.iB[0]), boat(BARGE, this.iB[1])];
    this.order = this.B.slice();
  },

  // ---------------------------------------------------------------- his touches
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 512, g => {
      g.clearRect(0, 0, 512, 512);
      const blob = (x, y, rx, ry, a, lum = 255) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.55, `rgba(${lum},${lum},${lum},${a * 0.55})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
      const cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); f(x, y); g.restore(); };
      // 0: smoke and steam: soft, uneven, torn at the edge
      cell(0, 0, () => { blob(128, 128, 92, 92, 0.55); for (let i = 0; i < 14; i++) blob(128 + (R() - 0.5) * 150, 128 + (R() - 0.5) * 110, 26 + R() * 40, 20 + R() * 28, 0.3); });
      // 1: one stroke of his water: a short loaded dash, a little bowed, split by the bristles and dragged out dry at
      // both ends (red: the ridge the brush leaves along its upper edge, lighter)
      cell(256, 0, X => {
        g.lineCap = 'butt';
        for (let i = 0; i < 54; i++) {
          // (a dash, not a leaf: every bristle runs most of its length, and each stops where it ran dry)
          const yy = 128 + (R() - 0.5) * 172, e = Math.abs(yy - 128) / 92; if (e >= 1) continue;
          const half = 116 * (0.8 + 0.2 * Math.sqrt(1 - e * e)), x0 = X + 128 - half * (0.62 + 0.38 * R()), x1 = X + 128 + half * (0.55 + 0.45 * R());
          const v = Math.floor(160 + 95 * clamp01(0.55 - (yy - 128) / 190 + (R() - 0.5) * 0.45));
          g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 8 + R() * 13; g.beginPath(); g.moveTo(x0, yy + 12); g.quadraticCurveTo(X + 128, yy - 24 + R() * 12, x1, yy + 10 + (R() - 0.5) * 12); g.stroke();
        }
      });
      // 2: one touch of paint: a few loaded strokes over each other, ragged at the ends (red: lit to shaded)
      cell(0, 256, () => {
        g.lineCap = 'round';
        for (let i = 0; i < 14; i++) {
          const y = 384 + (R() - 0.5) * 120, half = 96 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 384) / 70, 2) * 0.8)), x0 = 128 - half * (0.7 + 0.3 * R()), x1 = 128 + half * (0.7 + 0.3 * R());
          const v = Math.floor(120 + 135 * clamp01(0.55 - (y - 384) / 150 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 16 + R() * 14; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(128, y - 8 + R() * 16, x1, y + (R() - 0.5) * 12); g.stroke();
        }
      });
      // 3: a drop
      cell(256, 256, X => { blob(X + 128, 384, 96, 96, 1); });
    }, false);
    const n = this.NC = N_WATER + 150 + 44 + 16 * N_PUFF + N_DROP + N_STEAM;
    const geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol);
    const cu = { tAtlas: { value: atlas } };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      // kinds 0 to 3 face the camera (their size in the matrix's diagonal, a turn on the screen); 4 lies as its matrix
      // lays it (a stroke of water, on the floor)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <project_vertex>', `vec4 mvPosition;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  if (aInfo.x > 3.5) mvPosition = modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
  else {
    mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
    float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
    mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = kd < 0.5 ? vec2(0.0, 1.0) : kd < 1.5 ? vec2(1.0, 0.0) : kd < 2.5 ? vec2(0.0, 0.0) : kd < 3.5 ? vec2(0.0, 1.0) : vec2(1.0, 1.0);
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.5);
  vec3 c = vCol; float a;
  if (kd < 0.5) a = smoothstep(0.0, 0.45, tx.a) * vInfo.y;                                                  // steam
  else if (kd < 1.5) a = smoothstep(0.3, 0.55, tx.a) * vInfo.y;                                             // a drop
  else if (kd < 2.5) { c = vCol * (0.66 + 0.5 * tx.r); a = smoothstep(0.25, 0.55, tx.a) * vInfo.y; }        // a touch of paint
  else if (kd < 3.5) a = smoothstep(0.08, 0.6, tx.a) * vInfo.y;                                             // smoke: denser, a torn edge
  else { c = vCol * (0.72 + 0.4 * tx.r); a = smoothstep(0.3, 0.62, tx.a) * vInfo.y; }                       // a stroke of the river
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`);
    };
    m.customProgramCacheKey = () => 'sisley-seine-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    this.cM = mesh.instanceMatrix.array; this.n = 0;
    L.add(mesh);

    // ---- the river: each boat has its own strokes. A stroke lies still in the water (which slides slowly back with
    // the stream) while the boat goes over it; left astern, it is laid again ahead of her bow. Each has its side of
    // her, its own edge, size, tilt and colour.
    let total = 0; for (const w of WATER) total += w[1];
    this.WC = WATER.map(w => col(w[0], 0.2));
    const pick = () => { let r = R() * total; for (let i = 0; i < WATER.length; i++) if ((r -= WATER[i][1]) <= 0) return i; return 0; };
    for (const B of this.B) {
      const S = B.S; B.wl = S.head + S.len + S.tail;
      B.W = Array.from({ length: S.n }, (_, i) => ({ p: (i + R()) / S.n, l: (R() * 2 - 1) * S.wide * 1.02, e: (R() - 0.5) * 0.13, len: 0.12 + 0.08 * R(), wid: 0.04 + 0.022 * R(), turn: (R() - 0.5) * 0.34, ci: pick(), ph: R() * TAU, flip: R() < 0.5 ? -1 : 1, r: R() }));
    }
    this.cDeep = col('#17332c', 0.15); this.cWhite = col('#dfdfd2', 0.08); this.cRed = col('#7a3d1f', 0.1); this.cW = new THREE.Color();

    // ---- the paint on the hulls: touches laid along each side, on the deck, the cabin, the funnel
    const dabs = (S, kind) => {
      const out = [], D = (x, y, z, nx, ny, w, h, c, o = {}) => out.push({ p: new THREE.Vector3(x, y, z), n: new THREE.Vector3(nx, ny, 0).normalize(), w, h, c: col(c, 0.18), a: o.a == null ? 0.96 : o.a, j: (R() - 0.5) * 0.14, all: !!o.all, up: !!o.up, wash: false, lit: o.lit || 0, turn: o.turn || 0 });
      // her sides: dark strokes of no two sizes, the lower ones nearly black, the upper ones catching a little of the
      // sky, one over another so that no edge of the hull under them is left clean; and a broken light along her rail
      const tones = ['#0d2218', '#112e26', '#132515', '#193228', '#1c3229', '#22382f', '#293f34', '#34463a'];
      const nz = S === TUG ? 10 : 14, f = S.free;
      for (const sd of [-1, 1]) for (let i = 0; i < nz; i++) {
        const z = ((i + R()) / nz * 2 - 1) * S.len / 2 * 0.93, hb = halfBeam(S, z) + 0.005, top = deckAt(S, z), yk = i % 2 ? 0.18 + 0.3 * R() : 0.5 + 0.38 * R();
        D(sd * hb * (yk > 0.6 ? 0.975 : 1), top * yk, z, sd, yk > 0.6 ? 0.5 : 0.1, S.len * (S === TUG ? 0.2 + 0.16 * R() : 0.15 + 0.14 * R()), top * (0.4 + 0.34 * R()), tones[Math.min(7, Math.floor(yk * 5.5 + R() * 3.2))]);
        if (i % 3 === 0) D(sd * hb * 0.94, top + 0.004, z + 0.02, sd, 1.2, S.len * (0.12 + 0.1 * R()), 0.0085, S === TUG ? '#62725f' : '#68755f', { a: 0.75 });
      }
      if (kind === 'tug') {
        // her stem and counter; the deck; the wheelhouse, lit on top; the funnel in dark touches up its length and a
        // paler band under the cap
        D(0, f * 0.8 + 0.022, TUG.len / 2 - 0.03, 0, 0.3, 0.07, 0.075, '#0d2218', { all: true }); D(0, f * 0.62, -TUG.len / 2 + 0.028, 0, 0.3, 0.085, 0.06, '#132515', { all: true });
        for (const z of [-0.17, -0.1, 0.16]) D((R() - 0.5) * 0.03, deckAt(TUG, z) + 0.006, z, 0, 1, 0.1, 0.016, '#2f4237', { all: true });
        D(0, f + 0.03, 0.085, 0, 1, 0.14, 0.04, '#1b2e25', { all: true }); D(0.004, f + 0.012, 0.03, 0, 1, 0.08, 0.03, '#15231b', { all: true });
        D(0, f + 0.054, 0.085, 0, 1, 0.115, 0.013, '#99a48f', { all: true, a: 0.92 });
        for (let i = 0; i < 4; i++) D(0, f + 0.036 + i * 0.041, -0.0225 - i * 0.005, 0, 0, 0.056, 0.052, i % 2 ? '#111b14' : '#0a120d', { all: true, up: true });
        D(0, f + 0.176, -0.04, 0, 0, 0.062, 0.02, '#080d0a', { all: true, up: true });
        for (let i = 0; i < 3; i++) D(0, f + 0.05 + i * 0.045, -0.024 - i * 0.0055, 0, 0, 0.05, 0.011, i === 1 ? '#3d4c41' : '#2c3a31', { all: true, a: 0.85, lit: 0.013, turn: 1.45 });
        D(0, f + 0.15, -0.037, 0, 0, 0.05, 0.012, '#7d8873', { all: true, a: 0.8 });
        D(0, HOOK[1] - 0.006, HOOK[2], 0, 0, 0.022, 0.03, '#151d16', { all: true, up: true });
      } else {
        // the red lead showing at her bow, on the water; her stem; her green hatches; the cabin, blue-grey, pale at
        // its end; the rudder
        for (const sd of [-1, 1]) { D(sd * (halfBeam(BARGE, 0.31) + 0.006), 0.008, 0.31, sd, 0, 0.12, 0.02, '#6f3a1f'); D(sd * (halfBeam(BARGE, 0.2) + 0.006), 0.005, 0.2, sd, 0, 0.09, 0.014, '#643822', { a: 0.9 }); }
        D(0, f * 0.55, BARGE.len / 2 - 0.02, 0, 0.3, 0.1, 0.058, '#112e26', { all: true }); D(0, f * 0.5, -BARGE.len / 2 + 0.03, 0, 0.3, 0.1, 0.05, '#0d2218', { all: true });
        const hatch = kind === 'b2' ? [-0.33, 0.02, 0.12, 0.23, 0.32] : [0.0, 0.105, 0.205, 0.3];
        hatch.forEach((z, i) => D((R() - 0.5) * 0.04, deckAt(BARGE, z) + 0.008, z, 0, 1, 0.13, 0.021, ['#33612f', '#3b6b38', '#44733c', '#2f5a2c'][i % 4], { all: true }));
        D(0, f + 0.028, -0.13, 0, 1, 0.19, 0.042, '#33505e', { all: true }); D(0, f + 0.043, -0.136, 0, 1, 0.15, 0.016, '#567180', { all: true, a: 0.9 });
        D(0, f + 0.022, -0.236, 0, 0.5, 0.05, 0.02, '#959c8c', { all: true, a: 0.85 });
        D(0, 0.022, -0.43, 0, 0, 0.036, 0.04, '#4f2a18', { all: true });
      }
      // the water against her sides: small pale touches standing at the waterline
      const nw = S === TUG ? 4 : 5;
      for (const sd of [-1, 1]) for (let i = 0; i < nw; i++) { const z = ((i + 0.5) / nw * 2 - 1) * S.len / 2 * 0.88 + (R() - 0.5) * 0.04; out.push({ p: new THREE.Vector3(sd * (halfBeam(S, z) + 0.014), 0.004, z), n: new THREE.Vector3(sd, 0, 0), w: 0.075 + 0.04 * R(), h: 0.013, c: col(['#babea8', '#a6ad98', '#c7c9b7', '#81927c'][i % 4], 0.2), a: 0.9, j: (R() - 0.5) * 0.1, all: false, up: false, wash: true }); }
      return out;
    };
    this.B[0].dabs = dabs(TUG, 'tug'); this.B[1].dabs = dabs(BARGE, 'b1'); this.B[2].dabs = dabs(BARGE, 'b2');
    // ---- the people: what they wear
    this.cTrou = col('#141d18'); this.cSmock = col('#22363d'); this.cSmock2 = col('#1c2b22'); this.cRust = col('#7f4526', 0.12); this.cSkin = col('#9c8262', 0.12); this.cCap = col('#10160f'); this.cLight = col('#8f9a88'); this.cTiller = col('#1a2018');
    // ---- smoke, steam, drops
    this.SR = Array.from({ length: 64 }, () => [R(), R(), R(), R(), R()]);
    this.cSmk = [col('#0e1410', 0.06), col('#1a221c', 0.08), col('#2c342c', 0.1), col('#464d42', 0.12), col('#686d5e', 0.12)];
    this.cSteam = col('#e6e9e2', 0.05); this.cDrop = col('#f1f0e6', 0.05);
    this.DR = Array.from({ length: N_DROP }, (_, i) => ({ q: 0.12 + 0.76 * (i + R()) / N_DROP, v: 0.55 + 0.5 * R(), d: 0.1 * R(), side: (R() - 0.5) * 0.25, c: R() }));
  },

  // ---------------------------------------------------------------- sound: the engine, the line, the whistle
  // (calm: for "Reduce motion and flashing": everything softer and slower to come in, nothing sudden)
  makeScore(L, calm) {
    const s = score(L), S = this.simA, v = calm ? 0.6 : 1, att = calm ? 0.035 : 0.007, ev = [];
    for (const b of S.beats) {
      const far = 0.3 + 0.7 * b.sc;
      ev.push({ t: b.t, noise: true, d: 0.12 + 0.1 * b.w, vol: (0.0075 + 0.011 * b.w) * far * v, bp: 520 - 230 * b.w, q: 0.9, attack: att + 0.01 * b.w });
      ev.push({ t: b.t, f: 86 - 18 * b.w, d: 0.1 + 0.07 * b.w, type: 'sine', vol: (0.01 + 0.02 * b.w) * far * v, attack: att });
    }
    // the line takes the strain: the rope creaks, the drops come off it, the barge's timbers take it
    const tS = S.tS;
    ev.push({ t: tS + 0.02, f: 92, d: 0.5, type: 'sawtooth', vol: 0.006 * v, to: 121, attack: 0.09 }, { t: tS + 0.02, noise: true, d: 0.4, vol: 0.009 * v, bp: 520, q: 3, attack: 0.1 });
    ev.push({ t: tS + 0.12, f: 61, d: 0.5, type: 'sine', vol: 0.035 * v, attack: calm ? 0.08 : 0.03 });
    for (let i = 0; i < 4; i++) ev.push({ t: tS + 0.2 + i * 0.13, f: 1500 + 260 * ((i * 7) % 4), d: 0.05, type: 'sine', vol: 0.0035 * v, to: 2300, attack: 0.004 });
    ev.push({ t: tS + 0.75, f: 96, d: 0.4, type: 'sawtooth', vol: 0.004 * v, to: 112, attack: 0.1 });
    // the whistle, twice: a short one and a long one, two pipes a fifth apart, with the steam in it
    for (const [dt, d] of [[0, 0.17], [0.3, 0.6]]) {
      const wa = calm ? 0.09 : 0.03;
      ev.push({ t: S.tW + dt, f: 587.33, d, type: 'triangle', vol: 0.02 * v, attack: wa }, { t: S.tW + dt, f: 880, d, type: 'sine', vol: 0.012 * v, attack: wa }, { t: S.tW + dt, noise: true, d: d + 0.08, vol: 0.006 * v, hp: 2600, attack: wa });
    }
    s.loop(0, S.period, ev.sort((p, q) => p.t - q.t));
    return s.done();
  },

  hideAll() {
    this.cards.count = 0; this.cards.visible = false;
    for (const i of this.parts) this.rig.show(i, false);
    this.rig.mesh.visible = false;
  },
  // (the tug may be away, out in the building: src/escape/tug.js. Then the barges come out by themselves.)
  start(L, resumed) { if (!resumed) this.hideAll(); this.alone = typeof L.after === 'function'; this.noTug = this.alone; this.band.from(L.t); },
  back(L) { this.bT = L.t; },
  end() { this.hideAll(); this.lap.set(0); },
  reset() { this.hideAll(); this.lap.set(0); },

  // ---------------------------------------------------------------- where a boat is
  // s metres along the way; k: how much of it there is (it is laid in, far off, as a tow begins)
  place(L, B, s, pitch, roll, bob, k) {
    const q = this.path.at(s, this.q), s0 = scaleAt(q.o) * k, sc = s0 * this.rk;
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
  // a touch at (x, y, z) in a boat
  dab(B, x, y, z, sx, sy, c, a = 1, rot = 0, k = 1) {
    const v = this.v.set(x, y, z).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, sx * B.s, sy * B.s, 2, a, rot, c, k);
  },
  // a limb: one long touch from a to b (in the boat), turned on the screen to lie along them
  limb(L, B, ax, ay, az, bx, by, bz, wid, c, k = 1) {
    const cam = L.k.G.camera, A = this.a.set(ax, ay, az).applyMatrix4(B.M), E = this.b.set(bx, by, bz).applyMatrix4(B.M), len = A.distanceTo(E);
    this.v.copy(A).add(E).multiplyScalar(0.5); const mx = this.v.x, my = this.v.y, mz = this.v.z;
    A.project(cam); E.project(cam);
    this.bill(mx, my, mz, len * 1.25, wid * B.s, 2, 1, Math.atan2(E.y - A.y, (E.x - A.x) * (cam.aspect || 1.6)), c, k);
  },
  // a person, as he put one in: a few loaded touches, dark, one over another (the legs, the body laid along the way
  // it leans, the shoulders broader over it), a paler touch down the side the sky lights, and a head that is a dark
  // touch under a cap with one warm fleck where the light catches it. No drawn face, and no blank one. (z0: where the
  // feet are; lean: radians, towards the bow; hand: a point the near arm goes to, or null)
  man(L, B, x, z0, lean, sway, cBody, hand) {
    const m = MAN, y0 = deckAt(B.S, z0) + 0.002, sl = Math.sin(lean), cl = Math.cos(lean), hipY = y0 + 0.045 * m, hipZ = z0 + sl * 0.012 * m, shY = hipY + cl * 0.04 * m, shZ = hipZ + sl * 0.04 * m, hx = x + sway, kc = this.kc;
    const lx = -this.T3.x * B.s, lz = -this.T3.z * B.s;                                   // (towards the light: the left of the picture)
    this.limb(L, B, x - 0.006 * m, y0, z0 - 0.007 * m, hx - 0.002 * m, hipY + 0.006, hipZ, 0.017 * m, this.cTrou);
    this.limb(L, B, x + 0.007 * m, y0, z0 + 0.008 * m, hx + 0.003 * m, hipY + 0.006, hipZ, 0.015 * m, this.cTrou, 0.86);
    this.limb(L, B, hx, hipY - 0.006, hipZ, hx, shY + 0.002, shZ, 0.03 * m, cBody);
    this.limb(L, B, hx, hipY + cl * 0.02 * m, hipZ + sl * 0.02 * m, hx, shY + 0.006 * m, shZ, 0.038 * m, kc.copy(cBody).multiplyScalar(0.88));
    if (hand) this.limb(L, B, hx + 0.009 * m, shY - 0.002, shZ, hand[0], hand[1], hand[2], 0.012 * m, kc.copy(cBody).multiplyScalar(0.78));
    else this.limb(L, B, hx + 0.012 * m, shY - 0.003, shZ, hx + 0.014 * m, hipY + 0.004, hipZ + 0.008, 0.012 * m, kc.copy(cBody).multiplyScalar(0.78));
    let v = this.v.set(hx, (hipY + shY) / 2 + 0.006 * m, (hipZ + shZ) / 2).applyMatrix4(B.M);
    this.bill(v.x + lx * 0.009 * m, v.y, v.z + lz * 0.009 * m, 0.036 * m * B.s, 0.0095 * m * B.s, 2, 0.8, Math.PI / 2 - lean * 0.5, kc.copy(cBody).lerp(this.cLight, 0.42));
    const hy = shY + 0.0155 * m, hz = shZ + sl * 0.014 * m;
    this.dab(B, hx, hy, hz, 0.02 * m, 0.019 * m, kc.copy(this.cSkin).multiplyScalar(0.42), 1, 0.2);
    v = this.v.set(hx, hy - 0.0015 * m, hz).applyMatrix4(B.M); this.bill(v.x + lx * 0.005 * m, v.y, v.z + lz * 0.005 * m, 0.0085 * m * B.s, 0.0105 * m * B.s, 2, 0.9, 0.5, this.cSkin);
    this.dab(B, hx, hy + 0.0075 * m, hz - 0.001, 0.027 * m, 0.0115 * m, this.cCap, 1, lean * 0.6 - 0.1);
  },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) return;
    const R = back ? L.ret : 0, t = showing ? L.t : this.bT + R * L.retDur;
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(t); }
    const S = this.alone ? this.simB : this.simA, c = S.loop ? t % S.period : Math.min(t, S.period), noTug = this.noTug;
    const cam = L.k.G.camera, v = this.v, wob = calm ? 0.5 : 1, T = this.T3, O = this.N3, path = this.path, q = this.q;
    if (showing && !this.told && !L.quiet && !this.alone && t > S.tS + 0.3) { this.told = true; L.k.say('The tug takes up the tow.', 3.5); }
    const rk = this.rk = back ? 1 - ease.inOut(R) : 1;

    // ---- where they are: off the table
    const xT = S.at(0, c), x1 = S.at(1, c), x2 = S.at(2, c), ten = S.at(3, c), vT = S.at(4, c), v1 = S.at(5, c), a1 = (S.at(5, c + 0.06) - S.at(5, c - 0.06)) / 0.12;
    const gin = sm(c, 0.02, 0.5), strain = clamp01(ten / 1.6);
    // (as a tow begins the river runs out ahead of the tug for a moment: the way it is about to go)
    const lead = this.alone ? 0 : 0.62 * sm(c, 0.1, 1.0) * (1 - sm(c, 1.5, 2.5));
    const tug = this.B[0], b1 = this.B[1], b2 = this.B[2];
    tug.sp = vT; b1.sp = v1; b2.sp = v1;
    // (the tug sits down by the stern as the line takes her, and shudders with the engine while she strains)
    this.place(L, tug, xT, (-0.1 * strain - 0.015) * wob + (calm ? 0 : 0.009 * Math.sin(c * 41) * clamp01(ten / 1.2 - vT * 2.5)), 0.035 * Math.sin(c * 1.7) * wob, 0.003 * Math.sin(c * 2.3) - 0.008 * strain, noTug ? 0 : gin);
    this.place(L, b1, x1, -0.03 * strain * wob, 0.02 * Math.sin(c * 1.3 + 1) * wob, 0.002 * Math.sin(c * 1.9 + 2), gin);
    this.place(L, b2, x2, 0, 0.02 * Math.sin(c * 1.2 + 2.5) * wob, 0.002 * Math.sin(c * 1.7 + 4), gin);
    let any = false;
    for (let j = 0; j < 3; j++) {
      const B = this.B[j]; this.rig.show(B.i, B.on); if (!B.on) continue;
      any = true; this.rig.mat(B.i, B.M);
      // how far off she is, the slope of her length on the screen, and how much of that length we see
      v.setFromMatrixPosition(B.M); B.d = cam.position.distanceTo(v);
      const dx = (v.x - cam.position.x) / B.d, dz = (v.z - cam.position.z) / B.d, fx = B.du * T.x + B.dv * O.x, fz = B.du * T.z + B.dv * O.z, al = dx * fx + dz * fz;
      B.fore = Math.sqrt(Math.max(0, 1 - al * al));
      v.project(cam); const sx0 = v.x, sy0 = v.y; v.set(0, 0, 0.1).applyMatrix4(B.M).project(cam);
      const ddx = (v.x - sx0) * (cam.aspect || 1.6), ddy = v.y - sy0;
      B.rot = Math.abs(ddx) > 1e-5 ? Math.max(-0.45, Math.min(0.45, Math.atan(ddy / ddx))) * B.fore : 0;
    }
    // ---- the lines: the tug's (slack, then straight), and barge to barge
    const l1 = this.rope(L, this.iSeg[0], tug, HOOK, b1, BITT, D1 - (xT - x1), !noTug), l2 = this.rope(L, this.iSeg[1], b1, AFT, b2, BITT, D2 - (x1 - x2), true);
    this.rig.mesh.visible = any || l1 || l2;

    // ---- his touches, the water first
    this.n = 0;
    const M = this.cM, I = this.aInfo.array, C = this.aCol.array, cw = this.cW, shim = calm ? 0 : 1;
    for (let j = noTug ? 1 : 0; j < 3; j++) {
      const B = this.B[j]; if (B.s0 < 0.02) continue;
      const Sb = B.S, wl = B.wl, ld = j === 0 ? lead : 0, front = B.half + Sb.head + ld, vis = Math.min(1, B.s0 * 5), h = B.hs, beam = Sb.beam;
      for (let i = 0; i < Sb.n; i++) {
        const w = B.W[i];
        // where it lies: astern of where it was laid by as far as she has come through the water since
        let rel = w.p * wl + B.x + CUR * t; rel -= Math.floor(rel / wl) * wl;
        const a = front - rel, la = Math.abs(w.l);
        if (Math.abs(a) < h * 0.86 && la < beam * 0.36) continue;                                   // under her: never seen
        // how wide the river is there: it is only round the hull and for a little way astern, drawn in to nothing
        const ka = a > 0 ? 1 - sm(a, h * 0.8, h + B.hd + ld) : 1 - sm(-a, h * 0.6, h + B.tl);
        const al = sm(Sb.wide * (0.12 + 0.88 * ka) * (ka > 0 ? 1 : 0) - la + w.e, 0, 0.055) * vis; if (al < 0.03) continue;
        path.at(B.x + a, q); const s0 = scaleAt(q.o), sc = s0 * rk; if (sc < 0.03) continue;
        const u = VP[0] + (q.u - q.dv * w.l * s0 - VP[0]) * rk, o = VP[1] + (q.o + q.du * w.l * s0 - VP[1]) * rk; if (o < 0.012) continue;
        // its colour: dark by the hull, white behind the tug's screw and at a bow that is moving, red beside a barge's bow
        cw.copy(this.WC[w.ci]);
        if (Math.abs(a) < h * 1.04 && la < beam * 0.8) cw.lerp(this.cDeep, 0.7);
        else if (B === tug && a < -h * 0.75 && la < 0.1) cw.lerp(this.cWhite, 0.78 * clamp01(0.3 + vT * 1.1 + strain) * (1 - sm(-a, h, h + 0.55)) * (w.r > 0.42 ? 1 : 0.25));
        else if (a > h * 0.72 && a < h + 0.2 && la > 0.03 && la < 0.18) cw.lerp(this.cWhite, 0.66 * clamp01(B.sp / 0.3) * (w.r > 0.5 ? 1 : 0.2));
        else if (B !== tug && a > h * 0.45 && a < h && la > beam * 0.45 && la < beam * 0.45 + 0.07 && w.r > 0.4) cw.lerp(this.cRed, 0.68);
        // the breeze: a slow light going over it, and each stroke's own small glitter
        const br = 1 + shim * (0.06 * Math.sin(t * 1.3 + w.ph) + 0.1 * Math.pow(Math.max(0, Math.sin(u * 3.6 + o * 2.2 - t * 0.9)), 3));
        const tu = w.turn + (calm ? 0 : 0.05 * Math.sin(t * 0.9 + w.ph)), ct = Math.cos(tu), st = Math.sin(tu), ln = w.len * sc * w.flip, wdt = w.wid * sc;
        L.floor(u + (calm ? 0 : 0.008 * Math.sin(t * 1.1 + w.ph) * sc), o, v);
        if (this.n >= this.NC) break;
        const n = this.n++, m = n * 16, dxu = ct * T.x + st * O.x, dzu = ct * T.z + st * O.z;
        M[m] = dxu * ln; M[m + 1] = 0; M[m + 2] = dzu * ln; M[m + 3] = 0; M[m + 4] = dzu * wdt; M[m + 5] = 0; M[m + 6] = -dxu * wdt; M[m + 7] = 0;
        M[m + 8] = 0; M[m + 9] = 1; M[m + 10] = 0; M[m + 11] = 0; M[m + 12] = v.x; M[m + 13] = L.y + 0.008 + 0.004 * w.r; M[m + 14] = v.z; M[m + 15] = 1;
        I[n * 4] = 4; I[n * 4 + 1] = al * 0.97; I[n * 4 + 2] = 0; I[n * 4 + 3] = 0;
        C[n * 3] = cw.r * br; C[n * 3 + 1] = cw.g * br; C[n * 3 + 2] = cw.b * br;
      }
    }

    // ---- the boats, far to near: the paint on each, and who is aboard
    const ord = this.order; ord.sort(farFirst);
    const lean = 0.15 - 0.32 * Math.max(-1, Math.min(1, a1 / 0.22)) * wob, hand = this.hand;
    for (let j = 0; j < 3; j++) {
      const B = ord[j]; if (!B.on) continue;
      const lenK = 0.42 + 0.58 * B.fore, D = B.dabs;
      for (let i = 0; i < D.length; i++) {
        const d = D[i];
        v.copy(d.p).applyMatrix4(B.M);
        if (!d.all) { this.n3.copy(d.n).transformDirection(B.M); if (this.n3.x * (cam.position.x - v.x) + this.n3.y * (cam.position.y - v.y) + this.n3.z * (cam.position.z - v.z) < -0.1 * B.d) continue; }
        if (d.wash) { this.bill(v.x, v.y, v.z, d.w * B.s * lenK, d.h * B.s, 2, d.a * clamp01(0.45 + B.sp * 2), B.rot + d.j, d.c, 1 + (calm ? 0 : 0.08 * Math.sin(t * 2.2 + d.j * 40))); continue; }
        if (d.lit) this.bill(v.x - T.x * d.lit * B.s, v.y, v.z - T.z * d.lit * B.s, d.w * B.s, d.h * B.s, 2, d.a, d.turn + d.j, d.c);      // (down the side the light is on)
        else if (d.up) this.bill(v.x, v.y, v.z, d.w * B.s, d.h * B.s, 2, d.a, d.j * 0.5, d.c);
        else this.bill(v.x, v.y, v.z, d.w * B.s * lenK, d.h * B.s, 2, d.a, B.rot + d.j, d.c);
      }
      if (B === tug) continue;
      // the steersman, aft, a hand on the tiller: rocked back as she starts, then leaning to it again
      const sw = 0.004 * Math.sin(c * 0.8 + (B === b1 ? 0 : 2)) * wob, til = 0.015 * Math.sin(c * 0.6 + (B === b1 ? 1 : 3));
      this.limb(L, B, 0, 0.08, -0.418, til, 0.118, -0.325, 0.009, this.cTiller);
      hand[0] = til; this.man(L, B, -0.004, -0.288, B === b1 ? lean : lean * 0.8 + 0.02, sw, B === b1 ? this.cSmock : this.cSmock2, hand);
      // and on the second barge, forward by the hatches, the one in red
      if (B === b2) this.man(L, B, 0.014, 0.17, 0.05 + lean * 0.35, -sw * 1.4, this.cRust, null);
    }

    // ---- drops off the line as it takes the strain
    if (!noTug && l1 && c > S.tS && c < S.tS + 0.9) {
      const P = this.a.set(HOOK[0], HOOK[1], HOOK[2]).applyMatrix4(tug.M), Q = this.b.set(BITT[0], BITT[1], BITT[2]).applyMatrix4(b1.M), dT = c - S.tS;
      for (let i = 0; i < N_DROP; i++) {
        const d = this.DR[i]; if (calm && i % 3) continue;
        const age = dT - d.d; if (age <= 0) continue;
        const sc = lerp(tug.s, b1.s, d.q), y = lerp(P.y, Q.y, d.q) + (d.v * (calm ? 0.5 : 1) * age - 2.6 * age * age) * sc; if (y < L.y + 0.008) continue;
        this.bill(lerp(P.x, Q.x, d.q) + T.x * d.side * age * sc, y, lerp(P.z, Q.z, d.q) + T.z * d.side * age * sc, (0.014 + 0.009 * d.c) * sc, (0.019 + 0.011 * d.c) * sc, 1, 0.9 * (1 - age / 0.8), 0, this.cDrop);
      }
    }

    // ---- the smoke: a few soft dark touches to each beat of the engine, bent over by the breeze and drawn out to
    // the right, low, one running into the next, as he has it lying back along the quay
    if (!noTug) {
      const beats = S.beats;
      for (let j = 0; j < beats.length; j++) {
        const b = beats[j], age = c - b.t; if (age < 0) break;
        const life = 2.3 + 0.8 * b.w; if (age >= life) continue;
        const nk = b.w > 0.4 ? N_PUFF : N_PUFF - 1, f = age / life;
        for (let k = 0; k < nk; k++) {
          const r = this.SR[(j * 5 + k) % 64];
          const drift = WIND * (age - 0.3 * (1 - Math.exp(-age / 0.3))) * (0.7 + 0.6 * r[0]);
          const u = b.u + drift + (r[1] - 0.5) * 0.04 * b.sc, o = b.o + (r[2] - 0.5) * 0.08 * age;
          const y = b.h + ((0.03 + 0.085 * r[3] + 0.05 * b.w) * (1 - Math.exp(-age * 1.6)) + 0.01 * age) * b.sc;
          const size = (0.034 + 0.05 * sm(f, 0, 0.8) + 0.024 * b.w) * b.sc * rk * (0.8 + 0.4 * r[4]);
          const a = (k === 0 ? 0.85 : 0.66) * sm(age, 0, 0.1) * (1 - sm(f, 0.35, 1));
          L.floor(VP[0] + (u - VP[0]) * rk, VP[1] + (o - VP[1]) * rk, v);
          const ci = Math.min(3.99, f * 3.4 + r[4] * 1.1), i0 = Math.floor(ci);
          this.kc.copy(this.cSmk[i0]).lerp(this.cSmk[i0 + 1], ci - i0);
          // (one touch of the brush in each, darker; the rest is the smoke itself)
          if (k === 0) this.bill(v.x, L.y + y * rk, v.z, size * (1.3 + 1.0 * f), size * 0.5, 2, a * 0.62, (r[0] - 0.5) * 0.5 * (1 - f), this.kc, 0.85);
          else this.bill(v.x, L.y + y * rk, v.z, size * (2.1 + 1.6 * f), size * (1.25 - 0.2 * f), 3, a, (r[0] - 0.5) * 0.6 * (1 - f) + 0.06 * Math.sin(age * 1.3 + r[1] * 6), this.kc);
        }
      }
      // the whistle's steam, white, a short jet and a long one
      const dW = c - S.tW;
      if (dW > 0 && dW < 1.7 && tug.on) {
        const P = this.a.set(0.018, FUNNEL[1] - 0.05, FUNNEL[2] + 0.04).applyMatrix4(tug.M);
        for (let k = 0; k < N_STEAM; k++) {
          const born = k < 2 ? k * 0.07 : 0.3 + (k - 2) * 0.095, age = dW - born; if (age <= 0 || age > 0.75) continue;
          const r = this.SR[(k * 7 + 3) % 64], f = age / 0.75;
          this.bill(P.x + T.x * WIND * age * age * 1.4 * rk + O.x * (r[0] - 0.5) * 0.02, P.y + (0.2 * Math.pow(f, 0.6) + 0.01) * tug.s, P.z + T.z * WIND * age * age * 1.4 * rk + O.z * (r[0] - 0.5) * 0.02, (0.034 + 0.11 * f) * tug.s, (0.034 + 0.1 * f) * tug.s, 0, 0.62 * sm(age, 0, 0.05) * (1 - sm(f, 0.3, 1)), r[1] * 3, this.cSteam);
        }
      }
    }
    this.cards.count = this.n; this.cards.visible = this.n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true;

    // ---- sound: the engine, the line and the whistle on the show's clock; the water against the hulls
    if (showing && !this.alone) this.band.play(t);
    const near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 11);
    this.lap.set((calm ? 0.6 : 1) * near * rk * (0.0025 + 0.006 * clamp01((v1 + (noTug ? 0 : vT)) / 0.6)) * (any ? 1 : 0), calm ? 0.6 : 0.3);
    L.voice().place(L.cx + L.nx, L.cz + L.nz);
  },
});
