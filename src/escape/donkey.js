// Out of Kano Yasunobu's Monkey Trainers and Scenes of Chinese Life (Gallery 108): the little donkey, with its sheaves.
//
// It is the donkey of the fifth panel, carrying the harvest home with two sheaves of rice straw tied on either side,
// that stops in the show to watch the monkey (src/life/158485-monkey-trainers.js); and it is the show's own donkey
// (src/life/yasunobu.js): his thin grey wash, his line, his dry strokes for the straw. Loose, it does what a donkey does
// with nobody leading it: plods a little way and stands, flicks an ear, swishes its tail, puts its head down to the
// floor as if there were grass, looks about. It never runs: its stride lengthens with its pace, so walked home by the
// toy it still walks. It looks at the room and where it is going, never at the player (if the toy is where its head
// would point, its head turns the other way, at once), and it does not come up to anyone. A robot's lamp on it and its
// head comes up and its ears go forward, and it ambles off, as a donkey moves off from a stranger; it is not chased,
// cornered or frightened. It goes in under its picture by itself. Now and then a stalk of straw slips from a sheaf and
// lies on the floor behind it, so it can be followed; now and then it blows through its nose, or (seldom, and softly)
// brays. Nobody leads it: the man who leads it in the picture stays in the picture.
//
// One draw call: the parts of the show's donkey in one batch, in the show's ink. Its own work is a few matrices a frame.
import * as THREE from 'three';
import { escapeFor, batch, CELL as KCELL } from './kit.js';
import { rng } from '../paintlife.js';
import { sumiPaint, donkeyGeosGen, DONKEY_PARTS, newDonkeyPose, poseDonkey, donkeyWalk } from '../life/yasunobu.js';

const TAU = Math.PI * 2, SC = 1.1;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [what, how long (s), the turn of its head]
const IDLE = [['stand', 2.6, 0], ['graze', 3.4, 0.1], ['stand', 1.8, 0.55], ['graze', 2.6, -0.15], ['stand', 2.2, -0.5], ['ears', 1.6, 0], ['graze', 3.0, 0]];

escapeFor(158485, {
  name: 'the donkey', tag: 'DONKEY',
  line: 'A donkey is out.',
  back: 'The donkey is home.',
  count: 1, speed: 0.24, herd: 0.4, radius: 0.46, height: 0.8, need: 0.5, rest: [6, 12], react: 'off', hold: 2.8, chips: 30,
  colors: ['#4d463f', '#776d61', '#a39783', '#2a231c', '#60584a', '#8d8268'],
  // his dry stroke, laid the way it is going
  mark: { cell: KCELL.wet, w: [0.02, 0.032], long: [1.8, 2.8], turn: 0, jit: 0.5 },
  parts(E) { const y = E.build && E.build.yaw != null ? E.build.yaw : E.yaw; return [{ x: E.x, y: E.y + 0.36, z: E.z, r: 0.27, ry: 0.17 }, { x: E.x + Math.sin(y) * 0.3, y: E.y + 0.5, z: E.z + Math.cos(y) * 0.3, r: 0.08, ry: 0.11 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, col = (h, k = 0.1) => (pal ? pal.near(h, k) : new THREE.Color(h));
    // (made a part at a time, a few milliseconds between waits, so its coming near never holds up a frame)
    const gen = donkeyGeosGen(col); let r, t0 = performance.now();
    while (!(r = gen.next()).done) if (performance.now() - t0 > 4) { await new Promise(res => setTimeout(res, 0)); t0 = performance.now(); }
    const g = r.value, geos = DONKEY_PARTS.map(k => g[k]);
    const b = B.b = batch(geos, DONKEY_PARTS.length + 2, sumiPaint({ glow: 0.5 }));
    B.ids = {}; DONKEY_PARTS.forEach((k, i) => { B.ids[k] = b.add(i); });
    group.add(b.mesh);
    B.P = newDonkeyPose(); B.R = rng(158485); B.yaw = E.yaw; B.ph = 0; B.go = 0; B.i = 0; B.it = 0; B.lit = 0; B.look = 0; B.graze = 0; B.ears = 0;
    B.M = new THREE.Matrix4(); B.q = new THREE.Quaternion(); B.e = new THREE.Euler(0, 0, 0, 'YXZ'); B.o = new THREE.Vector3(); B.s = new THREE.Vector3(SC, SC, SC);
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 4 : 1.6));
    // its walk: four beats, the stride lengthening with the pace so the feet never patter
    const stride = Math.max(0.3, Math.min(0.46, 0.28 + 0.4 * E.v / SC)) * SC;
    B.ph += E.v * dt / stride; B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 4); const go = sm(B.go);
    // standing: one thing after another, each eased into
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], e = moving || lit ? 0 : sm(B.it / 0.7) * (1 - sm((B.it - cur[1] + 0.7) / 0.7));
    B.graze += ((cur[0] === 'graze' ? e : 0) - B.graze) * Math.min(1, dt * 2.5);
    B.ears += ((cur[0] === 'ears' ? e : 0) - B.ears) * Math.min(1, dt * 4);
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    P.lift = 0; P.pitch = 0; P.roll = 0; P.neck = 0; P.head = 0; P.neckYaw = 0; P.headYaw = 0;
    for (let i = 0; i < 2; i++) { P.ears[i][0] = 0; P.ears[i][1] = 0; } P.tail[0] = 0; P.tail[1] = 0;
    donkeyWalk(P, B.ph, go, calm);
    // its head: nodding with the walk; down to the floor to graze, working at it; up in a lamp, the ears forward
    P.neck += 0.05 * go * Math.sin(B.ph * TAU * 2) + 0.06 * go;
    const gz = B.graze * (1 - go);
    P.neck += 0.78 * gz; P.head += 0.42 * gz + 0.05 * gz * Math.sin(t * (calm ? 2.5 : 5));
    const up = sm(B.lit) * (1 - go * 0.5);
    P.neck -= 0.16 * up; P.head -= 0.12 * up;
    for (let i = 0; i < 2; i++) { P.ears[i][0] = 0.35 * up - 0.25 * gz + 0.3 * B.ears * Math.sin(t * 3 + i * 2) * (calm ? 0.5 : 1); P.ears[i][1] = -0.3 * up + 0.15 * gz; }
    // an ear turning now and then, one at a time; the tail swishing now and then
    P.ears[0][1] += 0.15 * Math.sin(t * 0.8) * Math.max(0, Math.sin(t * 0.33)); P.ears[1][1] += 0.15 * Math.sin(t * 0.9 + 1) * Math.max(0, Math.sin(t * 0.29 + 2));
    P.tail[0] = (calm ? 0.15 : 0.32) * Math.sin(t * 4.5) * Math.max(0, Math.sin(t * 0.45)) + 0.08 * go * Math.sin(B.ph * TAU);
    // where its head turns: its own way; and never to the player. Asked every frame: if the toy is within a little of
    // where its head points, it looks well to the other side of it.
    let want = moving || lit ? 0 : cur[2] * (B.sign || 1) * (1 - B.graze);
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.75) want = Math.max(-0.9, Math.min(0.9, toy + (toy >= 0 ? -1.1 : 1.1))); }
    B.look += (want - B.look) * Math.min(1, dt * 3); P.neckYaw = B.look * 0.6; P.headYaw = B.look * 0.4;
    // (in the group's own space: the kit stands the group at E and scales it as it comes out)
    B.e.set(0, B.yaw, 0); B.q.setFromEuler(B.e); B.M.compose(B.o.set(0, 0, 0), B.q, B.s);
    poseDonkey(B.b, B.ids, P, B.M);
  },

  // The show, while it is out: the monkey has no donkey watching it.
  hide(L, S) { S.donkeyOut = true; if (S.rig && S.did) for (const p of DONKEY_PARTS) S.rig.show(S.did[p], false); if (S.gu) { S.gu.uSh.value[1].w = 0; S.gu.uSh.value[2].w = 0; } },

  // now and then a stalk of straw, slipped from a sheaf, lying any way on the floor behind it
  trail() { return { color: '#8d8268', size: 0.011, long: 7, cell: KCELL.wet, every: 0.55, life: 45, side: 0.12, turn: (Math.random() - 0.5) * 2.4 }; },

  // a soft blow through its nose; seldom, and quietly, a bray; none in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02 || Math.random() < 0.55) return;
    const a = E.calm ? 0.06 : 0.02;
    if (Math.random() < 0.7) { k.synth.note(150, 0.32, { type: 'sawtooth', vol: 0.004 * vol, attack: 0.06, to: 110 }); k.synth.note(2400, 0.28, { type: 'triangle', vol: 0.0015 * vol, attack: 0.05, to: 1800 }); return; }
    // hee-haw, twice: in on a high squeal, out on a low honk, soft
    for (let i = 0; i < 2; i++) {
      const at = i * 0.95;
      k.synth.note(820, 0.36, { type: 'sawtooth', vol: 0.0045 * vol, at, attack: a, to: 980 });
      k.synth.note(330, 0.5, { type: 'sawtooth', vol: 0.006 * vol, at: at + 0.42, attack: a, to: 250 });
    }
  },
});
