// Out of Shen Kai's Geese on a Riverbank (Gallery 130): the goose that stands on the bank, off for a walk.
//
// It is the walker of the two (the other is upside down in the water, and stays in its picture). It waddles a little
// way, stops, and does what a goose with time does: stands easy, looks about, stretches up, puts its bill to its
// breast, lowers its head to the floor, wags its tail. It looks at the room and at where it is going, never at the
// player (if the toy is where its head would point, its head turns the other way, at once and for as long as the toy
// is there), and it does not come up to anyone. A robot's lamp on it and it lifts its head and ambles off, as a goose
// moves off from a stranger; it is not chased, cornered or frightened, and it never runs: its stride lengthens with
// its pace, so walked home by the toy it takes about three steps a second, not six. It goes in under its picture by
// itself. It leaves pale webbed prints, left and right, that last a while: follow them and it is at the end of them.
//
// It is the show's own goose (src/life/gongbi.js): a thin wash, a wandering ink line, each wing feather with its white
// edge, soft body feathers standing off the form: one draw call, about 3,700 triangles. It keeps to its own room and
// the secular room next to it: the two rooms of Buddhist sculpture and painting that open off Gallery 130 are quiet
// rooms in src/escapes.js, and nothing goes in.

import * as THREE from 'three';
import { escapeFor, batch, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { inkPaint, gooseGeos, gooseList, gooseParts, showGoose, poseGoose, newPose, waddle, strideFor, NECK } from '../life/gongbi.js';

const TAU = Math.PI * 2, SIZE = 1.12;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [which shape of the neck, how long (s), the turn of its head, its body's tip forward]
const IDLE = [['rest', 2.6, 0, 0], ['tall', 2.2, 0.9, 0], ['rest', 1.6, -0.5, 0], ['preen', 2.4, 0.8, 0], ['rest', 1.8, 0.3, 0], ['dip', 2.6, 0, 0.3], ['tall', 1.8, -0.9, 0], ['rest', 2.2, 0, 0]];

escapeFor(212492, {
  name: 'the goose', tag: 'GOOSE',
  line: 'A goose is out.',
  back: 'The goose is home.',
  count: 1, speed: 0.3, herd: 0.45, radius: 0.46, height: 0.7, need: 0.48, rest: [6, 12], react: 'off', hold: 2.8, chips: 30,
  colors: ['#bdb3a2', '#93897b', '#6c6c71', '#515156', '#8f8e90', '#2a231c', '#bb9383'],
  // a brush's long wet stroke, laid the way it is going
  mark: { cell: CELL.wet, w: [0.02, 0.032], long: [1.8, 2.6], turn: 0, jit: 0.5 },
  parts(E) { const y = E.build.yaw || 0; return [{ x: E.x, y: E.y + 0.26, z: E.z, r: 0.21, ry: 0.14 }, { x: E.x + Math.sin(y) * 0.18, y: E.y + 0.5, z: E.z + Math.cos(y) * 0.18, r: 0.07, ry: 0.11 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.12) => (pal ? pal.near(h, k) : new THREE.Color(h));
    const geos = gooseList(gooseGeos(c)), b = B.b = batch(geos, 16, inkPaint({ glow: 0.5 }));
    B.G = gooseParts(i => b.add(i), geos.map((_, i) => i)); showGoose(b, B.G, true);
    group.add(b.mesh);
    B.P = newPose(); B.R = rng(212492); B.yaw = E.yaw; B.ph = 0; B.go = 0; B.i = 0; B.it = 0; B.from = NECK.rest; B.ny = 0; B.lit = 0;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 5 : 2));
    // its walk: the stride lengthens with the pace, so its feet never patter
    const stride = strideFor(E.v / SIZE); B.ph += E.v * dt / SIZE / stride; B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 5); const go = sm(B.go);
    P.x = 0; P.y = 0; P.z = 0; P.yaw = B.yaw; P.s = SIZE; P.legs = 'stand'; P.headYaw = 0; P.headRoll = 0; P.wing[0] = P.wing[1] = 0; P.tailWag = 0; P.tailUp = 0.1; P.lift = 0; P.fwd = 0;
    waddle(P, B.ph, { stride, go, calm });
    P.feet[0].y += 0.004; P.feet[1].y += 0.004;
    P.pitch = -0.2 + 0.07 * go;
    // standing: one thing after another, each eased into from the last
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.from = NECK[IDLE[B.i][0]]; B.i = (B.i + 1 + (B.R() < 0.3 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { B.from = NECK[IDLE[B.i][0]]; B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], to = NECK[cur[0]], e = moving ? 1 : sm(B.it / 0.6);
    for (let i = 0; i < 5; i++) P.neck[i] = B.from[i] + (to[i] - B.from[i]) * e; P.head = B.from[5] + (to[5] - B.from[5]) * e;
    P.pitch += cur[3] * e * (1 - go);
    if (cur[0] === 'preen') P.head += 0.12 * Math.sin(t * (calm ? 1 : 2.2) * TAU) * e;
    if (cur[0] === 'dip') { P.neck[0] += 0.5 * e; P.neck[1] += 0.25 * e; P.head += 0.1 * Math.sin(t * (calm ? 0.8 : 1.7) * TAU) * e; }      // (its bill down to the boards, working at them)
    // where its head turns: its own way; and never to the player. Asked every frame, standing or going: if the toy is
    // within a little of where its bill points, it looks well to the other side of it.
    let want = moving || lit ? 0 : cur[2] * (B.sign || 1);
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.7) want = Math.max(-1.5, Math.min(1.5, toy + (toy >= 0 ? -1.05 : 1.05))); }
    B.ny += (want - B.ny) * Math.min(1, dt * 4); P.neckYaw = B.ny;
    // going somewhere: the neck forward and nodding with each step
    if (go > 0) { for (let i = 0; i < 5; i++) P.neck[i] += (NECK.walk[i] - P.neck[i]) * go; P.head += (NECK.walk[5] - P.head) * go; P.neck[0] += 0.07 * go * Math.sin(B.ph * TAU * 2); P.tailWag = 0.1 * go * Math.sin(B.ph * TAU); }
    // a lamp on it: its head comes up (the kit walks it off)
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    if (B.lit > 0.01) { const l = sm(B.lit) * (1 - go * 0.6); for (let i = 0; i < 5; i++) P.neck[i] += (NECK.tall[i] - P.neck[i]) * l; P.head += (NECK.tall[5] - P.head) * l; }
    // a wag of the tail when it has just stopped
    if (!moving && B.it < 0.9 && B.i === 0) P.tailWag = (calm ? 0.14 : 0.32) * Math.sin(Math.PI * B.it / 0.9) * Math.sin(B.it * (calm ? 2.2 : 4.5) * TAU);
    P.roll += (calm ? 0 : 0.012) * Math.sin(t * 0.7) * (1 - go);
    poseGoose(B.b, B.G, P);
  },

  // The show, while it is out: the bank is there, the swimmer goes over, and nobody stands watching.
  hide(L, S) { S.aOut = true; if (S.rig && S.A) showGoose(S.rig, S.A, false); },

  // pale webbed prints, left and right, that last long enough to be followed
  trail() { return { color: '#d0c7b4', size: 0.052, long: 1.2, cell: CELL.dab, every: 0.13, life: 26, side: 0.06, turn: (Math.random() - 0.5) * 0.3 }; },

  // a low, soft call, two notes, now and then
  voice(E, k, vol) { if (E.lit > 0.02) return; const f = 350 + Math.random() * 30, a = E.calm ? 0.05 : 0.016; k.synth.note(f, 0.15, { type: 'square', vol: 0.007 * vol, attack: a }); k.synth.note(f * 0.89, 0.24, { type: 'square', vol: 0.007 * vol, at: 0.19, attack: a }); k.synth.note(f * 1.8, 0.2, { type: 'triangle', vol: 0.006 * vol, at: 0.19, attack: a }); },
});
