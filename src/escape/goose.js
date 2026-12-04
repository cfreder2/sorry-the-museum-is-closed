// Out of Shen Kai's Geese on a Riverbank (Gallery 130): the goose that stands on the bank, off for a walk.
//
// It is the walker of the two (the other is upside down in the water, and stays in its picture). It waddles a little
// way, stops, and does what a goose with time does: stands easy, looks about, stretches up, puts its bill to its
// breast, lowers its head to the floor, wags its tail. It looks at the room and at where it is going, never at the
// player, and it does not come up to anyone. A robot's lamp on it and it lifts its head and ambles off, as a goose
// moves off from a stranger; it is not chased, cornered or frightened, and it never runs. The toy behind it and it
// walks home, at its own walk, and goes in under its picture by itself. It leaves a few damp prints that dry.
//
// It is the show's own goose (src/life/gongbi.js): a thin wash, a wandering ink line, each wing feather with its white
// edge: one draw call, about 3,600 triangles. It keeps to its own room and the secular room next to it: the two rooms
// of Buddhist sculpture and painting that open off Gallery 130 are quiet rooms in src/escapes.js, and nothing goes in.

import * as THREE from 'three';
import { escapeFor, batch, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { inkPaint, gooseGeos, gooseList, gooseParts, showGoose, poseGoose, newPose, neckMix, waddle, NECK } from '../life/gongbi.js';

const TAU = Math.PI * 2;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [which shape of the neck, how long (s), the turn of its head, its body's tip forward]
const IDLE = [['rest', 2.6, 0, 0], ['tall', 2.2, 0.9, 0], ['rest', 1.6, -0.5, 0], ['preen', 2.4, 0.8, 0], ['rest', 1.8, 0.3, 0], ['dip', 2.6, 0, 0.3], ['tall', 1.8, -0.9, 0], ['rest', 2.2, 0, 0]];

escapeFor(212492, {
  name: 'the goose', tag: 'GOOSE',
  line: 'A goose is out.',
  back: 'The goose is home.',
  count: 1, speed: 0.3, herd: 0.62, radius: 0.42, height: 0.62, need: 0.45, rest: [6, 12], react: 'off', hold: 2.8, chips: 30,
  colors: ['#bdb3a2', '#93897b', '#6c6c71', '#515156', '#8f8e90', '#2a231c', '#bb9383'],
  // a brush's long wet stroke, laid the way it is going
  mark: { cell: CELL.wet, w: [0.02, 0.032], long: [1.8, 2.6], turn: 0, jit: 0.5 },
  parts(E) { return [{ x: E.x, y: E.y + 0.24, z: E.z, r: 0.19, ry: 0.13 }, { x: E.x + Math.sin(E.build.yaw || 0) * 0.16, y: E.y + 0.44, z: E.z + Math.cos(E.build.yaw || 0) * 0.16, r: 0.06, ry: 0.1 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.12) => (pal ? pal.near(h, k) : new THREE.Color(h));
    const geos = gooseList(gooseGeos(c)), b = B.b = batch(geos, 16, inkPaint({ glow: 0.44 }));
    B.G = gooseParts(i => b.add(i), geos.map((_, i) => i)); showGoose(b, B.G, true);
    group.add(b.mesh);
    B.P = newPose(); B.R = rng(212492); B.yaw = E.yaw; B.far = 0; B.go = 0; B.i = 0; B.it = 0; B.k = 1; B.from = NECK.rest; B.fromYaw = 0; B.toYaw = 0; B.lit = 0;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 5 : 2));
    B.far += E.v * dt; B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 5); const go = sm(B.go);
    P.x = 0; P.y = 0; P.z = 0; P.yaw = B.yaw; P.s = 1; P.legs = 'stand'; P.headYaw = 0; P.headRoll = 0; P.wing[0] = P.wing[1] = 0; P.tailWag = 0; P.tailUp = 0.1; P.lift = 0;
    const ph = waddle(P, B.far, { stride: 0.21, go, calm });
    for (let q = 0; q < 2; q++) P.feet[q].y += 0.004;
    P.pitch = -0.2 + 0.07 * go;
    // standing: one thing after another, each eased into from the last
    if (!moving && !lit) {
      B.it += dt;
      if (B.it > IDLE[B.i][1]) { B.from = NECK[IDLE[B.i][0]]; B.fromYaw = B.toYaw; B.i = (B.i + 1 + (B.R() < 0.3 ? 1 : 0)) % IDLE.length; B.it = 0; B.toYaw = IDLE[B.i][2] * (B.R() < 0.5 ? 1 : -1); this.lookAway(E, k, B); }
    } else if (B.it > 0) { B.from = NECK[IDLE[B.i][0]]; B.fromYaw = B.toYaw; B.i = 0; B.it = 0; B.toYaw = 0; }
    const cur = IDLE[B.i], e = sm(B.it / 0.6);
    neckMix(P, B.from, NECK[cur[0]], moving ? 1 : e); P.neckYaw = B.fromYaw + (B.toYaw - B.fromYaw) * e; P.pitch += cur[3] * e * (1 - go);
    if (cur[0] === 'preen') P.head += 0.12 * Math.sin(t * (calm ? 1 : 2.2) * TAU) * e;
    if (cur[0] === 'dip') { P.neck[0] += 0.5 * e; P.neck[1] += 0.25 * e; P.head += 0.1 * Math.sin(t * (calm ? 0.8 : 1.7) * TAU) * e; }      // (its bill down to the boards, working at them)
    // going somewhere: the neck forward and nodding with each step
    if (go > 0) { for (let i = 0; i < 5; i++) P.neck[i] += (NECK.walk[i] - P.neck[i]) * go; P.head += (NECK.walk[5] - P.head) * go; P.neck[0] += 0.07 * go * Math.sin(ph * TAU * 2); P.neckYaw *= 1 - go; P.tailWag = 0.1 * go * Math.sin(ph * TAU); }
    // a lamp on it: its head comes up, and it looks the way it is going (the kit walks it off)
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    if (B.lit > 0.01) { const l = sm(B.lit) * (1 - go * 0.6); for (let i = 0; i < 5; i++) P.neck[i] += (NECK.tall[i] - P.neck[i]) * l; P.head += (NECK.tall[5] - P.head) * l; P.neckYaw *= 1 - l; }
    // a wag of the tail when it has just stopped
    if (!moving && B.it < 0.9 && B.i === 0) P.tailWag = (calm ? 0.14 : 0.32) * Math.sin(Math.PI * B.it / 0.9) * Math.sin(B.it * (calm ? 2.2 : 4.5) * TAU);
    P.roll += (calm ? 0 : 0.012) * Math.sin(t * 0.7) * (1 - go);
    poseGoose(B.b, B.G, P);
  },
  // (never at the player: if the turn it has chosen would have it looking at the toy, it looks the other way)
  lookAway(E, k, B) {
    const v = k.G.vehicle; if (!v) return;
    const to = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw);
    if (Math.abs(wrap(to - B.toYaw)) < 0.6) B.toYaw = Math.abs(to) < 0.3 ? (B.R() < 0.5 ? 1 : -1) * 0.9 : -B.toYaw;
  },

  // The show, while it is out: the bank is there, the swimmer goes over, and nobody stands watching.
  hide(L, S) { S.aOut = true; if (S.rig && S.A) showGoose(S.rig, S.A, false); },

  // damp webbed prints, left and right, that dry
  trail() { return { color: '#4f4333', size: 0.034, long: 1.25, cell: CELL.dab, every: 0.11, life: 8, side: 0.055, turn: (Math.random() - 0.5) * 0.35 }; },

  // a low, soft call, two notes, now and then
  voice(E, k, vol) { if (E.lit > 0.02) return; const f = 350 + Math.random() * 30, a = E.calm ? 0.05 : 0.016; k.synth.note(f, 0.15, { type: 'square', vol: 0.006 * vol, attack: a }); k.synth.note(f * 0.89, 0.24, { type: 'square', vol: 0.006 * vol, at: 0.19, attack: a }); k.synth.note(f * 1.8, 0.2, { type: 'triangle', vol: 0.005 * vol, at: 0.19, attack: a }); },
});
