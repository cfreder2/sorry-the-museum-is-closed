// Out of the Joyous Banquet of Guo Ziyi (Korea, Joseon dynasty; Gallery 105): the stag from the hill behind the garden
// wall, by the red plum, out for a wander in the galleries.
//
// He is the show's stag (src/life/36610-joyous-banquet-guo-ziyi.js), made the same way (src/life/banquet-deer.js: a flat
// dull brown, a faint dapple, a fine even ink line round every form, the dark eye and muzzle, the antlers; one draw call,
// about 3,400 triangles). He walks a little way, stops, and does what a deer with time does: stands easy, lifts his head
// and turns his ears to a sound, puts his muzzle down to the floor and works at it as if at grass, looks back over his
// shoulder, and now and then folds his legs and lies down for a while. He looks at the room and at where he is going,
// never at the player (if the toy is where his head would point, his head turns the other way, at once and for as long
// as the toy is there), and he does not come up to anyone. A robot's lamp on him and he lifts his head and walks off, as a
// deer moves off from a stranger: he is not chased, cornered or frightened, and he never runs. Brought home by the toy,
// he goes in under his picture by himself. He leaves faint small hoofprints that last a while: follow them and he is at
// the end of them.
//
// He keeps to his own room and the rooms off it that are not quiet: the three small rooms of devotional pictures that
// open off Gallery 105 (the Bodhisattva Seishi, the Kasuga Deer Mandala, Daruma) are quiet rooms in src/escapes.js, as is
// 101A beyond it already, and he keeps his distance from the Ksitigarbha and the Buddhas in his own room and the figure of
// Zhenwu next door (QUIET_WORKS there), and out of 133, the room of tomb figurines and tomb chamber doors
// (avoid, below). The Kasuga deer are sacred messengers; this stag is a guest at a birthday, and he
// never goes into their room.

import * as THREE from 'three';
import { escapeFor, batch, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { deerGeos, deerList, deerParts, showDeer, poseDeer, newDeerPose, DNECK, neckMix, neckAdd, pace, stand, strideFor, deerPaint, lieDown, drinkDown, DEER_PARTS } from '../life/banquet-deer.js';

const SIZE = 0.82;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What he does when he has stopped: [which shape of the neck, how long (s), the turn of his head, what else]
const IDLE = [['rest', 2.6, 0, ''], ['alert', 2.4, 0.8, 'ears'], ['rest', 3.2, 0, 'graze'], ['rest', 1.8, -0.6, ''], ['alert', 2.0, -0.9, 'ears'],
  ['rest', 2.6, 0, 'graze'], ['rest', 2.0, 1.4, ''], ['lie', 7.5, 0.3, 'lie'], ['rest', 2.2, 0, '']];

escapeFor(36610, {
  name: 'the stag', tag: 'STAG',
  line: 'A stag is out.',
  back: 'The stag is home.',
  avoid: ['G133'],      // (the room of tomb figurines and tomb chamber doors next door: he does not wander among them)
  count: 1, speed: 0.3, herd: 0.48, radius: 0.5, height: 0.8, need: 0.5, rest: [6, 12], react: 'off', hold: 2.8, chips: 30,
  colors: ['#7c5838', '#654629', '#d9c7a6', '#3a2617', '#b08a5c', '#24170e'],
  // his fine brush: short strokes of hair, laid the way he is going
  mark: { cell: CELL.wet, w: [0.012, 0.022], long: [2.0, 3.0], turn: 0, jit: 0.4 },
  parts(E) { const y = E.build.yaw || 0, s = Math.sin(y), c = Math.cos(y); return [{ x: E.x, y: E.y + 0.3, z: E.z, r: 0.2, ry: 0.09 }, { x: E.x + s * 0.24, y: E.y + 0.52, z: E.z + c * 0.24, r: 0.07, ry: 0.1 }, { x: E.x + s * 0.2, y: E.y + 0.7, z: E.z + c * 0.2, r: 0.06, ry: 0.1 }, { x: E.x, y: E.y + 0.12, z: E.z, r: 0.12, ry: 0.12 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.1) => (pal ? pal.near(h, k) : new THREE.Color(h));
    const geos = deerList(deerGeos(c, { stag: true })), b = B.b = batch(geos, DEER_PARTS + 2, deerPaint());
    B.D = deerParts(i => b.add(i), geos.map((_, i) => i)); showDeer(b, B.D, true);
    group.add(b.mesh);
    B.P = newDeerPose(); B.R = rng(36610); B.yaw = E.yaw; B.ph = 0; B.go = 0; B.i = 0; B.it = 0; B.from = DNECK.rest; B.ny = 0; B.lit = 0; B.sign = 1; B.down = 0; B.graze = 0;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 4 : 2));
    const stride = strideFor(E.v / SIZE); B.ph += E.v * dt / SIZE / stride; B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 4); const go = sm(B.go);
    P.x = 0; P.y = 0; P.z = 0; P.yaw = B.yaw; P.s = SIZE; P.lift = 0; P.fwd = 0; P.pitch = 0; P.roll = 0; P.headYaw = 0; P.headRoll = 0; P.tail = 0;
    stand(P);
    const nod = pace(P, B.ph, stride, go, calm);
    // standing: one thing after another, each eased into from the last
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.from = DNECK[IDLE[B.i][0]]; B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { B.from = DNECK[IDLE[B.i][0]]; B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], to = DNECK[cur[0]], e = moving ? 1 : sm(B.it / 0.7), rate = calm ? 0.5 : 1;
    neckMix(P, B.from, to, e);
    for (let q = 0; q < 2; q++) { P.ears[q].turn = 0; P.ears[q].droop = 0; }
    if (!moving && !lit) {
      if (cur[3] === 'ears') { P.ears[0].turn = 0.6 * hump(B.it, 0.3, 1.2); P.ears[1].turn = 0.6 * hump(B.it, 1.0, 1.9); }
    }
    // lying down, a while, and up again (the hind end down first, the front first up)
    const wantDown = !moving && !lit && cur[3] === 'lie' && B.it < cur[1] - 1.6;
    B.down += ((wantDown ? 1 : 0) - B.down) * Math.min(1, dt * (calm ? 0.8 : 1.3));
    if (B.down > 0.01) lieDown(P, sm(B.down));
    // grazing, eased in and out (never dropped in a frame): the muzzle down to the floor, working at it
    const wantGraze = !moving && !lit && cur[3] === 'graze' && B.it < cur[1] - 0.7;
    B.graze += ((wantGraze ? 1 : 0) - B.graze) * Math.min(1, dt * 2.2);
    if (B.graze > 0.005) { const g = sm(B.graze); drinkDown(P, g); P.head += 0.03 * Math.sin(t * 1.4 * rate * Math.PI * 2) * g; }
    // where his head turns: his own way; and never to the player
    let want = moving || lit ? 0 : cur[2] * B.sign;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.7) want = Math.max(-1.5, Math.min(1.5, toy + (toy >= 0 ? -1.05 : 1.05))); }
    B.ny += (want - B.ny) * Math.min(1, dt * 4); P.neckYaw = B.ny;
    // going somewhere: the neck carried forward, nodding with his steps
    if (go > 0) { neckAdd(P, DNECK.walk, go); P.neck[0] += 0.05 * nod * go; P.head -= 0.04 * nod * go; }
    // a lamp on him: his head comes up, the ears forward, the tail up (the kit walks him off)
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    if (B.lit > 0.01) { const l = sm(B.lit); neckAdd(P, DNECK.alert, l * (1 - go * 0.5)); P.tail = 0.6 * l; P.ears[0].turn -= 0.3 * l; P.ears[1].turn -= 0.3 * l; }
    poseDeer(B.b, B.D, P);
  },

  // The show, while he is out: the hind comes down to drink alone.
  hide(L, S) { S.aOut = true; if (S.rig && S.D) showDeer(S.rig, S.D[0], false); },

  // faint small hoofprints, left and right, that last long enough to be followed
  trail() { return { color: '#6d5a45', size: 0.035, long: 1.4, cell: CELL.dab, every: 0.14, life: 26, side: 0.035, turn: (Math.random() - 0.5) * 0.2 }; },

  // a soft snort now and then, or a hoof on the floor
  voice(E, k, vol) { if (E.lit > 0.02) return; const a = E.calm ? 0.05 : 0.02; if (Math.random() < 0.6) k.synth.noise(0.16, { vol: 0.006 * vol, attack: a }); else k.synth.note(1200, 0.03, { type: 'triangle', vol: 0.004 * vol, attack: 0.004 }); },
});
