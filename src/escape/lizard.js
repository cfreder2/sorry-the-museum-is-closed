// Out of King Anushirwan and the Owls, from the Khamsa of Nizami (Gallery 143): one of the two lizards from the rock.
//
// The museum names them: "a pair of lizards scrambling on the rocks". It is the upper one, the climber, off its rock and
// about the floor: the show's own lizard (src/life/nizami.js), sand-coloured in a fine dark line, a row of dark marks
// down its back, its tail going dark to the tip, legs splayed and long-fingered hands. It goes as a lizard goes, low and
// quick, its body swinging side to side with its stride and its feet set down where they stand; then it stops dead, and
// does what a lizard on warm ground does: holds still, lifts its head, turns it a little, curls and uncurls its tail,
// and now and then bobs up and down on its front legs, two or three push-ups. It looks at the room and where it is
// going, never at the player (if the toy is where its head would point, its head turns the other way, at once), and it
// does not come up to anyone. A robot's lamp on it and it lifts its head, holds a moment, and goes off, as a lizard
// moves off from a shadow; it is not chased, cornered or frightened. Herded home by the toy it scuttles ahead of it, its
// stride lengthening, never a blur, and goes in under its picture by itself. It leaves pale prints of sand from
// its rock, a scatter of pale dabs left and right, that last a while.
//
// It is twice the size of the show's (about 0.78 m from snout to tail tip) and drawn 1.4 times as deep, so it stands
// about 7 cm off the boards, its colours a little brighter in the dark: so it reads on the floor from the toy's height
// and its chase camera three or four metres off. A painted lizard loose in a room is as big as it needs to be to be
// found. One draw call, about 1,500 triangles.
// The other lizard stays on the rock, and the owls on their wall.
import * as THREE from 'three';
import { escapeFor, batch, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { pagePaint, creatures, lizardGeos, lizardList, lizardParts, showLizard, lizardPose, poseLizard } from '../life/nizami.js';

const TAU = Math.PI * 2, S = 2.3, STRIDE = 0.05;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const IDENT = new THREE.Matrix4();
// What it does when it has stopped: [what, how long (s), the turn of its head]
const IDLE = [['still', 2.0, 0], ['push', 1.6, 0], ['still', 2.4, 0.5], ['look', 1.8, -0.6], ['still', 1.6, 0], ['push', 1.2, 0.2], ['curl', 2.2, 0], ['still', 2.0, -0.3]];

escapeFor(92975, {
  name: 'the lizard', tag: 'LIZARD',
  line: 'A lizard is out.',
  back: 'The lizard is home.',
  count: 1, speed: 0.3, herd: 0.5, radius: 0.42, height: 0.14, need: 0.46, rest: [4, 9], react: 'off', hold: 2.2, chips: 30,
  colors: ['#c9a76c', '#a98654', '#dcc591', '#6d5233', '#4c4440', '#2a1c18'],
  // his small flat touches of colour, laid along the way it goes
  mark: { cell: CELL.dab, w: [0.014, 0.024], long: [1.4, 2.0], turn: 0, jit: 0.6 },
  parts(E) { const y = E.build && E.build.yaw != null ? E.build.yaw : E.yaw; return [{ x: E.x, y: E.y + 0.05, z: E.z, r: 0.17, ry: 0.05 }, { x: E.x - Math.sin(y) * 0.26, y: E.y + 0.025, z: E.z - Math.cos(y) * 0.26, r: 0.15, ry: 0.03 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.08) => (pal ? pal.near(h, k) : new THREE.Color(h));
    const geos = lizardList(lizardGeos(c, { soak: -1, grp: 3 }));
    const b = B.b = batch(geos, 12, pagePaint(creatures(), { glow: 0.8, edge: 0.9 }));
    B.Z = lizardParts(i => b.add(i)); showLizard(b, B.Z, true);
    group.add(b.mesh);
    B.P = lizardPose(); B.P.s = S; B.P.sy = 1.4; B.R = rng(92975); B.yaw = E.yaw; B.ph = 0; B.go = 0; B.i = 0; B.it = 0; B.lit = 0; B.hy = 0; B.sign = 1;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, moving = E.v > 0.04, lit = E.lit > 0.02;
    // it turns quickly to where it is going, and its feet keep pace with the ground (a longer stride when hurried)
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 8 : 3));
    const stride = STRIDE * S * (1 + 0.6 * sm((E.v - 0.3) / 0.3));
    B.ph += E.v * dt / stride;
    B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * (moving ? 10 : 6));
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], e = moving || lit ? 0 : sm(B.it / 0.3) * (1 - sm((B.it - cur[1] + 0.3) / 0.3));
    P.x = 0; P.y = 0; P.z = 0; P.yaw = B.yaw; P.ph = B.ph; P.go = sm(B.go);
    // push-ups: two or three quick bobs on its arms (slower with Reduce motion)
    const pr = calm ? 0.7 : 0.42;
    P.push = cur[0] === 'push' && !moving ? Math.max(0, hump(B.it, 0.1, 0.1 + pr), hump(B.it, 0.15 + pr, 0.15 + 2 * pr), cur[1] > 1.4 ? hump(B.it, 0.2 + 2 * pr, 0.2 + 3 * pr) : 0) : 0;
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    P.head = 0.18 * sm(B.lit) + 0.2 * P.push + (cur[0] === 'look' ? 0.12 * e : 0);
    P.curl = (cur[0] === 'curl' ? 0.9 * e * Math.sin(B.it * (calm ? 0.8 : 1.6)) : 0.25 * Math.sin(E.t * 0.5)) * (1 - P.go);
    P.bend = 0.1 * Math.sin(E.t * 0.37) * (1 - P.go);
    // where its head turns: its own way; and never to the player
    let want = moving || lit ? 0 : cur[2] * B.sign * e;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.7) want = Math.max(-0.7, Math.min(0.7, toy + (toy >= 0 ? -1.0 : 1.0))); }
    B.hy += (want - B.hy) * Math.min(1, dt * 5); P.headYaw = B.hy;
    poseLizard(B.b, B.Z, P, IDENT);
  },

  // The show, while it is out: the rock has one lizard on it, the lower one.
  hide(L, S) { S.lizOut = true; if (S.rig && S.lz) showLizard(S.rig, S.lz[0], false); },

  // pale prints of sand from its rock, left and right
  trail() { return { color: '#e2d3a8', size: 0.034, long: 1.0, cell: CELL.dab, every: 0.09, life: 22, side: 0.07, turn: (Math.random() - 0.5) * 0.6 }; },

  // a dry scritch of claws now and then as it goes; nothing when it is still or in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02 || E.v < 0.05 || Math.random() < 0.5) return;
    const a = E.calm ? 0.02 : 0.002;
    for (let i = 0; i < 3; i++) k.synth.note(2600 + Math.random() * 900, 0.022, { type: 'square', vol: 0.0025 * vol, at: i * 0.045, attack: a });
  },
});
