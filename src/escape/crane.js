// Out of Xugu's Plum Blossoms, Crane, and Spring (Gallery 134 east): the crane, walking.
//
// It is the show's own crane (src/life/xugu.js), the same cards in his ink: the body in long strokes of white, the black
// neck and the white of the nape, the vermilion crown, the black tertials hanging over the tail, the long dark legs. Out
// in the rooms it walks as a crane walks, slowly, lifting each foot high and setting it down, its head nodding a little
// with the step; and when it stops it does what a crane with time does: stands tall and looks about, puts its bill to
// the floor and works at it, preens its back, and now and then opens its wings and gives them a shake, or bows and
// springs up in a small leap with its wings half open (a crane's dance; with "Reduce motion" it does not leap); and,
// as only a crane does, it rests a long while up on one leg, the other drawn up under its body and its neck laid back
// with the head down on its back. It never
// flies: it is a walker out here, about 0.9 m to its crown, so it can be seen across a room and met eye to eye by the toy.
// A plum petal in his rouge falls off it every half metre or so as it goes, shaken out of its feathers, and lies where
// it fell a while: follow them and it is at the end of them.
//
// It looks at the room and at where it is going, never at the player (if the toy is where its head would point, it
// looks well to the other side, as Shen Kai's goose does), and it never comes up to anyone. A robot's lamp on it and it
// lifts its head and walks off, unhurried, as a crane leaves a stranger; it is not chased, cornered or frightened, and
// it never runs. Walked home by the toy it lengthens its stride rather than hurrying its feet. It keeps to its own room
// and the rooms a door off it (Xia Kui's in 133, Ren Yi's and Xugu's goldfish in 135, Lin Xue's in 134); nothing in
// them is a quiet room.
//
// One draw call: about a hundred cards, two triangles each.

import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { atlasSteps, atlasNow, atlasDone, inkMaterial, Marks, Crane, newPose, STAND, neckMix, gait } from '../life/xugu.js';

const TAU = Math.PI * 2, S = 0.92;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [neck shape, seconds, the turn of its head, what else]
const IDLE = [['stand', 2.4, 0, ''], ['tall', 2.2, 0.8, ''], ['probe', 3.0, 0.15, 'work'], ['stand', 1.8, -0.6, ''], ['preen', 2.6, 1.6, ''], ['tuck', 8.0, 0, 'roost'], ['tall', 1.6, -0.9, ''],
  ['stand', 1.4, 0, 'shake'], ['probe', 2.6, -0.2, 'work'], ['stand', 2.0, 0.5, ''], ['bow', 1.0, 0, 'leap'], ['stand', 2.0, 0, ''], ['tuck', 9.0, 0, 'roost']];

escapeFor(47089, {
  name: 'the crane', tag: 'CRANE', tall: true,
  line: 'The crane is out.',
  back: 'The crane is home.',
  count: 1, speed: 0.2, herd: 0.5, radius: 0.55, height: 1.0, need: 0.5, rest: [7, 14], react: 'off', hold: 2.8, shade: 1.5, chips: 30,
  rooms: ['G134e'],
  colors: ['#f1ede4', '#e4dfd4', '#211e1b', '#38332e', '#c23a30', '#9c958c'],
  // his ink: a long wet stroke, laid the way it is going
  mark: { cell: KCELL.wet, w: [0.02, 0.034], long: [1.8, 2.8], turn: 0, jit: 0.5 },
  parts(E) { const y = E.build.yaw || 0, f = 0.12; return [{ x: E.x, y: E.y + 0.55 * S, z: E.z, r: 0.2, ry: 0.12 }, { x: E.x + Math.sin(y) * f, y: E.y + 0.82 * S, z: E.z + Math.cos(y) * f, r: 0.06, ry: 0.14 }]; },

  async build(E, L, { group }) {
    const B = E.build;
    // the atlas of his brush: drawn already if the show has been built; else drawn here, a little at a time
    const aj = atlasSteps(LOWMEM);
    if (aj) { let r; do { const t0 = performance.now(); do r = aj.next(); while (!r.done && performance.now() - t0 < 4); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done); atlasDone(); }
    const mat = inkMaterial({ glow: 0.5, map: atlasNow(LOWMEM) });
    const M = B.M = new Marks(110, mat);
    B.C = new Crane(M, 0, S, { group: 1, low: LOWMEM }); M.mesh.count = B.C.n; M.done();
    group.add(M.mesh);
    B.P = newPose(); B.R = rng(47089); B.yaw = E.yaw; B.dist = 0; B.go = 0; B.i = 0; B.it = 0; B.ny = 0; B.lit = 0; B.sign = 1;
    B.w = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.03, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 3.5 : 1.6));
    // its walk: a crane's stride lengthens with its pace (0.26 m at a stroll, to 0.5 m herded), so its feet never patter
    const stride = Math.min(0.52, 0.24 + 0.6 * Math.max(0, E.v - 0.18));
    B.dist += E.v * dt * (0.26 / stride); B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 4); const go = sm(B.go);
    P.show = 1; P.roll = 0; P.open = 0; P.tail = 0; P.toe = 1; P.nape = 1;
    const Wg = P.wing; Wg.fold = 1; Wg.glide = Wg.up = Wg.down = Wg.brake = 0; Wg.spread = 0;
    const Lg = P.legs; Lg.stand = 1; Lg.trail = Lg.tuck = Lg.reach = 0;
    // standing: one thing after another
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], e = moving || lit ? 0 : sm(B.it / 0.6) * (1 - sm((B.it - cur[1] + 0.5) / 0.5));
    // the neck: walking, tall in a lamp, or the idle's shape eased in and out
    const ws = B.w; for (let j = 0; j < ws.length; j++) ws[j] = 0;
    let tall = B.lit = B.lit + ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    tall = sm(tall);
    const W = go * (1 - tall), Wi = e * (1 - go) * (1 - tall), Ws = Math.max(0.001, (1 - go) * (1 - e) * (1 - tall));
    neckMix(P, 'walk', W, 'stand', Ws, 'tall', tall, cur[0], Wi);
    if (cur[3] === 'work' && Wi > 0.5) { P.neck[4] += 0.1 * Math.sin(t * (calm ? 3 : 6)) * Wi; P.open = 0.3 * Math.max(0, Math.sin(t * (calm ? 3 : 6))) * Wi; }
    // a shake of the wings, or the dance: a bow, then a small leap with the wings half open
    let hop = 0;
    if (cur[3] === 'shake' && !moving && !lit) { const o = Math.sin(Math.PI * Math.min(1, B.it / 1.2)); Wg.up = 0.6 * o; Wg.fold = 1 - 0.6 * o; Wg.spread = 0.5 * o; P.tail = o; }
    if (cur[3] === 'leap' && !moving && !lit) {
      const x = B.it;
      if (!calm) hop = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 0.45) / 0.55))));
      const o = sm((x - 0.3) / 0.2) * (1 - sm((x - 0.85) / 0.15)); Wg.up = 0.75 * o; Wg.fold = 1 - 0.8 * o; Wg.spread = 0.6 * o;
    }
    // where its head turns: its own way; never to the player (if the toy is near where its bill points, the other way)
    let want = moving || lit ? 0 : cur[2] * B.sign;
    const roost = cur[3] === 'roost' && !moving && !lit ? Wi : 0;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.7) want = Math.max(-1.4, Math.min(1.4, toy + (toy >= 0 ? -1.05 : 1.05))); }
    B.ny += (want - B.ny) * Math.min(1, dt * 3); P.nYaw = B.ny;
    // the walk, with a nod of the head at each step
    // (in the group's own space: the kit stands the group where it is)
    const bob = gait(P, 0, 0, 0, B.yaw, B.dist, go, S, 0.26);
    if (go > 0) P.neck[1] += 0.06 * go * Math.sin(B.dist / (0.26 * S) * TAU * 2);
    for (const f of P.feet) f.y += hop * 0.09 * S;
    // at rest, as only a crane does it: up on one leg, the other drawn up under its body, the neck laid back and the
    // head down on its back
    if (roost > 0) {
      const f = P.feet[1], sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
      f.x += (sy * -0.03 * S - f.x + cy * 0.01 * S) * roost; f.z += (cy * -0.03 * S - f.z - sy * 0.01 * S) * roost; f.y += (STAND.body * S - 0.2 * S - f.y) * roost;
      P.feet[0].x -= Math.cos(B.yaw) * 0.012 * S * roost; P.feet[0].z += Math.sin(B.yaw) * 0.012 * S * roost;
      want *= 1 - roost; P.nYaw = B.ny * (1 - roost) + 0.25 * roost;
    }
    P.bx = Math.sin(B.yaw) * 0.02 * S; P.bz = Math.cos(B.yaw) * 0.02 * S; P.by = STAND.body * S + bob + hop * 0.14 * S; P.yaw = B.yaw;
    P.pitch = -0.12 + 0.12 * hop - 0.35 * (cur[0] === 'bow' || cur[3] === 'leap' ? Wi * (1 - hop) : 0) + (cur[0] === 'probe' ? -0.25 * Wi : 0);
    P.toe = 1 - 0.5 * hop;
    B.C.pose(P); B.M.flush();
  },

  // The show, while it is out: the plum comes and flowers by itself, and no crane comes down.
  hide(L, S2) { S2.out = true; if (S2.crane && S2.done) { S2.crane.hide(); S2.blobs.count = 0; S2.marks.flush(); } },

  // a plum petal now and then, shaken out of its feathers
  trail() { return { color: '#c4566a', size: 0.06, long: 1.0, cell: KCELL.dab, every: 0.5, life: 45, side: 0.05, turn: Math.random() * TAU }; },

  // a soft, low purr of a call, two notes, now and then (not the bugle: it is night in a museum)
  voice(E, k, vol) { if (E.lit > 0.02) return; const f = 520 + Math.random() * 40, a = E.calm ? 0.06 : 0.03; k.synth.note(f, 0.16, { type: 'square', vol: 0.006 * vol, attack: a }); k.synth.note(f * 1.26, 0.22, { type: 'square', vol: 0.006 * vol, at: 0.2, attack: a }); k.synth.note(f * 2.52, 0.2, { type: 'sine', vol: 0.004 * vol, at: 0.2, attack: a }); },
});
