// Out of Potthast's A Holiday (Gallery 191): the little brown dog from the edge of the surf, off up the building.
//
// It is the show's own dog (src/life/beachdog.js): a skeleton with his strokes on its bones, a coat of short strokes
// laid head to tail, the feet set down by its stride. Loose, it trots a little way and stops, and does what a small dog
// on its own does: stands and looks about, puts its nose to the boards, wags, drops into a play bow at nothing, and now
// and then gives one small yip. It looks at the room and where it is going, never at the player (if the toy is where
// its nose would point, its head turns away, at once), and it does not come up to anyone. A robot's lamp on it and its
// head comes up and it trots off, as a dog moves off from a stranger; it is not chased, cornered or frightened, and
// herding it home needs nothing quick: drive behind it and it trots ahead of the toy. It goes in under its picture by
// itself. It leaves small damp paw prints the colour of wet sand, that last a while: follow them and it is at the end.
//
// One draw call (its marks are one instanced quad each, about 75 of them). Its own work is about 0.03 ms a frame.
import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { cards, Dog } from '../life/beachdog.js';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2, S = 1.35;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [what, how long (s), the turn of its head]
const IDLE = [['stand', 2.2, 0], ['sniff', 2.6, 0], ['stand', 1.6, 0.6], ['bow', 1.3, 0], ['stand', 1.8, -0.5], ['sniff', 2.0, 0.2], ['stand', 2.4, 0]];

escapeFor(71573, {
  name: 'the little dog', tag: 'DOG',
  line: 'A little dog is out.',
  back: 'The little dog is home.',
  count: 1, speed: 0.32, herd: 0.5, radius: 0.34, height: 0.42, need: 0.4, rest: [5, 10], react: 'off', hold: 2.6, chips: 30,
  colors: ['#25170f', '#332116', '#3e281a', '#170e09', '#4a3120', '#24170f'],
  // his short loaded stroke, laid the way it is going
  mark: { cell: KCELL.dab, w: [0.014, 0.024], long: [1.8, 2.6], turn: 0, jit: 0.5 },
  parts(E) { return [{ x: E.x, y: E.y + 0.2, z: E.z, r: 0.2, ry: 0.13 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, col = (h, k = 0.06) => (pal ? pal.near(h, k) : new THREE.Color(h));
    B.C = cards(120); group.add(B.C.mesh);
    B.D = new Dog(col, S);
    B.P = { v: 0, ph: 0, bow: 0, bark: 0, sniff: 0, alert: 0, wag: 0, wagPh: 0, look: 0, calm: false };
    B.R = rng(71573); B.yaw = E.yaw; B.i = 0; B.it = 0; B.go = 0; B.lit = 0; B.look = 0; B.bow = 0; B.sniff = 0; B.yip = 9;
    B.eye = new THREE.Vector3();
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 6 : 2.5));
    // its stride: a trot, lengthening into a lope when it is hurried
    const run = sm((E.v - 0.5) / 0.45);
    P.ph += E.v * dt / (0.2 + 0.42 * run); P.v = E.v; P.calm = calm;
    B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 5);
    // standing: one thing after another, each eased into
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.3 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else { B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], e = moving || lit ? 0 : sm(B.it / 0.4) * (1 - sm((B.it - cur[1] + 0.4) / 0.4));
    B.bow += ((cur[0] === 'bow' ? e : 0) - B.bow) * Math.min(1, dt * 6);
    B.sniff += ((cur[0] === 'sniff' ? e : 0) - B.sniff) * Math.min(1, dt * 5);
    P.bow = B.bow; P.sniff = B.sniff * (0.85 + 0.15 * Math.sin(E.t * (calm ? 3 : 7)));
    // a lamp on it: its head comes up (the kit walks it off)
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3); P.alert = sm(B.lit);
    // the wag: hard when it has just stopped or bows, easy as it goes
    P.wag = (1 - sm((E.v - 0.3) / 0.4)) * (0.45 + 0.4 * B.bow + 0.3 * (1 - B.go)) * (1 - 0.6 * B.lit); P.wagPh = E.t * TAU * (calm ? 2.2 : 4.4);
    // one small yip now and then, standing (the voice below makes the sound; this throws the head up with it)
    B.yip += dt; P.bark = B.yip < 0.25 ? Math.exp(-B.yip / 0.11) * sm(B.yip / 0.035) : 0;
    // where its head turns: its own way; and never to the player. Asked every frame: if the toy is within a little of
    // where its nose points, it looks well to the other side of it.
    let want = moving || lit ? 0 : cur[2] * (B.sign || 1);
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.7) want = Math.max(-0.75, Math.min(0.75, toy + (toy >= 0 ? -1.0 : 1.0))); }
    B.look += (want - B.look) * Math.min(1, dt * 4); P.look = B.look;
    // its marks, in its group's own space (the group stands at E and is scaled as it comes out)
    const g = E.group, cam = k.G.camera.position, sc = g ? g.scale.x || 1 : 1;
    B.eye.set((cam.x - E.x) / sc, (cam.y - E.y) / sc, (cam.z - E.z) / sc);
    B.C.begin(); B.D.emit(B.C, 0, 0, 0, B.yaw, P, B.eye, 0); B.C.end();
  },

  // The show, while it is out: the beach and the boat, and no dog at the edge of the sea.
  hide(L, S) { S.dogOut = true; },

  // small damp paw prints, the colour of wet sand
  trail() { return { color: '#a89478', size: 0.026, long: 1.15, cell: KCELL.dab, every: 0.1, life: 22, side: 0.035, turn: (Math.random() - 0.5) * 0.3 }; },

  // one small yip, two at most, now and then; none in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02 || Math.random() < 0.72) return;
    const B = E.build; if (B) B.yip = 0;
    const a = E.calm ? 0.04 : 0.004, n = Math.random() < 0.15 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const f = 740 + Math.random() * 60;
      k.synth.note(f, 0.085, { type: 'square', vol: 0.006 * vol, at: i * 0.16, attack: a, to: f * 0.72 });
    }
  },
});
