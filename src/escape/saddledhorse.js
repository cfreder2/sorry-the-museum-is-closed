// Out of Ammi Phillips's Cornelius Allerton (Gallery 263): the little grey horse, saddled, loose.
//
// It is the show's own horse (src/life/55706-cornelius-allerton.js), his drawing of it on jointed paper cards turned to the
// eye (src/life/phillips.js): the smooth grey, the dark mane and long dark tail, the pale head and dark muzzle, the black
// bridle and the slack reins, the orange-brown saddle edged in red, the stirrup swinging; seen from in front or behind it
// has a drawing of that too, never an edge. Saddled, with nobody up, it does what a saddled horse left standing does: it
// walks a little way and stands, puts its head down to the floor as if there were grass and crops at it, lifts its head
// and looks about, swishes its tail, rests a hind foot. It goes at a walk; walked home by the toy it walks on briskly, its
// head nodding. It does not come up to anyone, and it never turns to look at the player (seen head on it is looking past).
// A robot's lamp on it and its head comes up, and it walks off, as a horse moves off from a stranger; it is not chased,
// cornered or frightened. It goes in under its picture by itself, and back into the distance.
// Now and then a blade of his grass drops from its mouth and lies on the floor behind it, so it can be followed; now and then
// it blows through its nose or gives a low nicker; and its hooves are heard as it walks.
//
// One draw call: the show's sheet of drawings when the show has been built, else its own, a drawing at a time between
// frames. Its own work is the matrices of its cards a frame (fourteen from the side, seven end on).
import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { rng, protectArt, roamGuard } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { makeAtlas, sendUp, HorseCards, poseHorse, newPose, MPP, STRIDE, HORSE_CARDS } from '../life/phillips.js';

const SC = 1.2;                                    // (0.35 m at the withers, 0.48 m to the ear tips: met eye to eye by the toy)
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (v, to, rate, dt) => v + (to - v) * Math.min(1, dt * rate);
// What it does when it has stopped: [what, how long (s)]
const IDLE = [['stand', 2.4], ['graze', 4.2], ['stand', 1.6], ['up', 2.2], ['graze', 3.4], ['rest', 3.6], ['stand', 1.8], ['graze', 3.0]];
// each state's neck, head, reach (to the floor) and resting foot
const POSE = { stand: [0, 0, 0, 0], graze: [-1.55, 0.42, 1, 0], up: [0.18, 0.22, 0, 0], rest: [-0.12, -0.05, 0, 1], walk: [0, 0, 0, 0] };

escapeFor(55706, {
  name: 'the saddled horse', tag: 'SADDLED HORSE',
  line: 'The saddled horse is out.',
  back: 'The saddled horse is home.',
  count: 1, speed: 0.26, herd: 0.46, radius: 0.36, height: 0.5, need: 0.46, rest: [5, 10], react: 'off', hold: 2.6, chips: 30,
  colors: ['#6c6e6b', '#8d918c', '#454849', '#272827', '#93603d', '#a8452a', '#9a9e98'],
  // his smooth paint: soft dabs, laid the way it is going
  mark: { cell: KCELL.dab, w: [0.012, 0.02], long: [1.4, 2.2], turn: 0, jit: 0.4 },
  // (its barrel, and its head: where a lamp throws its shadow from, and where its strokes are born)
  parts(E) { const y = E.build && E.build.yaw != null ? E.build.yaw : E.yaw, s = SC * MPP; return [{ x: E.x, y: E.y + 130 * s, z: E.z, r: 95 * s, ry: 40 * s }, { x: E.x + Math.sin(y) * 110 * s, y: E.y + 190 * s, z: E.z + Math.cos(y) * 110 * s, r: 30 * s, ry: 34 * s }]; },

  async build(E, L, { group, pal, k }) {
    const B = E.build, col = (h, a = 0.04) => (pal ? pal.near(h, a) : new THREE.Color(h));
    let atlas = L && L.spec && L.spec.atlas;
    if (!atlas || !atlas.gpu) {
      // (painted a few milliseconds of drawings a frame, then sent up a strip a frame, as the show's is, so its coming near
      // never holds up a frame)
      const frame = () => new Promise(res => requestAnimationFrame(() => res()));
      const gen = makeAtlas(col, { low: LOWMEM }); let r, t0 = performance.now();
      while (!(r = gen.next()).done) if (performance.now() - t0 > 4) { await frame(); t0 = performance.now(); }
      atlas = r.value;
      const up = sendUp(k && k.G && k.G.renderer, atlas); let u;
      while (!(u = up.next()).done) await frame();
      atlas.gpu = u.value; atlas.gpu.userData.own = true;      // (its own: let go with it)
      // its shader made ahead, on a twin guarded as the kit will guard the real one, so its first frame out does not stop
      const G = k && k.G;
      if (G && G.warm) { const tw = new HorseCards(1, atlas.gpu); protectArt(tw.mesh.material, roamGuard(), { soft: 0.08 }); tw.mesh.frustumCulled = false; tw.mesh.count = 1; await G.warm(tw.mesh); tw.mesh.visible = false; group.add(tw.mesh); }
    }
    B.F = atlas.F; B.C = new HorseCards(HORSE_CARDS, atlas.gpu); group.add(B.C.mesh);
    B.P = newPose(); B.eye = new THREE.Vector3(); B.R = rng(55706);
    B.yaw = E.yaw; B.walk = 0; B.i = 0; B.it = 0; B.sw = 3; B.swT = -1;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, moving = E.v > 0.03, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 3.5 : 1.4));
    // its walk: the stride as long as the drawing's at its size, so the feet never slide; eased in and out
    B.walk = ease(B.walk, moving ? 1 : 0, moving ? 5 : 3, dt);
    P.phase += E.v * dt / (STRIDE * MPP * SC);
    // standing: one thing after another; in a lamp, the head up; walking, the head carried and nodding
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    const st = lit ? 'up' : moving ? 'walk' : IDLE[B.i][0], Q = POSE[st];
    const r1 = st === 'graze' || P.reach > 0.05 ? 2.2 : 3;
    P.neck = ease(P.neck, Q[0], r1, dt); P.head = ease(P.head, Q[1], r1, dt); P.reach = ease(P.reach, Q[2], r1, dt); P.rest = ease(P.rest, Q[3], 2.5, dt);
    P.pitch = ease(P.pitch, -0.06 * Q[2], r1, dt);
    const ph = P.phase * Math.PI * 4, w = B.walk;
    P.walk = w; P.nod = 0.045 * Math.sin(ph + 0.6) * w + (st === 'graze' ? 0.05 * Math.sin(E.t * 9) * Math.max(0, P.reach - 0.85) / 0.15 : 0);
    P.bob = 1.2 * Math.cos(ph) * w; P.stir = 0.12 * Math.sin(P.phase * Math.PI * 2) * w;
    // the tail: a swish now and then (slower with Reduce motion)
    if ((B.sw -= dt) <= 0) { B.sw = 3 + B.R() * 6; B.swT = 0; }
    if (B.swT >= 0) { B.swT += dt / (E.calm ? 1.3 : 0.8); if (B.swT >= 1) B.swT = -1; }
    P.swish = B.swT >= 0 ? Math.sin(Math.PI * B.swT) : 0; P.tail = 0.08 * w + 0.1 * P.swish;
    P.paw = 0;
    // (in the group's own space: the kit stands the group at E and scales it as it comes out; the cards face the eye)
    const g = E.group, cam = k.G.camera.position, sc = g ? g.scale.x || 1 : 1;
    P.x = 0; P.y = 0; P.z = 0; P.hx = Math.sin(B.yaw); P.hz = Math.cos(B.yaw); P.scale = SC; P.show = 1;
    B.eye.set((cam.x - E.x) / sc, (cam.y - E.y) / sc, (cam.z - E.z) / sc);
    B.C.begin(); poseHorse(B.C, B.F, P, B.eye, dt); B.C.end();
    // (its pools of coming and going are on the horse in the room)
    B.C.u.uRoot.value.set(E.x, E.y, E.z, SC * MPP * sc);
  },

  // The show, while it is out: no horse comes out of the distance; the turf comes up empty, hooves far off.
  hide(L, S) { S.horseOut = true; },

  // now and then a blade of his grass, dropped from its mouth, lying on the floor behind it
  trail() { return { color: '#3c5524', size: 0.008, long: 6, cell: KCELL.wet, every: 0.9, life: 40, side: 0.05, turn: (Math.random() - 0.5) * 2 }; },

  // its hooves as it walks; a blow through its nose, or (seldom, and low) a nicker; none in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02) return;
    if (E.v > 0.05) { for (let i = 0; i < 4; i++) { k.synth.note(170, 0.05, { type: 'triangle', vol: 0.004 * vol, at: i * 0.32, attack: 0.003, to: 120 }); k.synth.note(700, 0.04, { type: 'sine', vol: 0.0015 * vol, at: i * 0.32 + 0.004, attack: 0.002, to: 500 }); } return; }
    if (Math.random() < 0.5) return;
    if (Math.random() < 0.7) { k.synth.note(150, 0.32, { type: 'sawtooth', vol: 0.003 * vol, attack: 0.06, to: 110 }); k.synth.note(2200, 0.26, { type: 'triangle', vol: 0.0012 * vol, attack: 0.05, to: 1700 }); return; }
    const a = E.calm ? 0.03 : 0.012;
    for (let i = 0; i < 6; i++) k.synth.note(118 - i * 4, 0.075, { type: 'sawtooth', vol: 0.0035 * vol * (1 - i * 0.09), at: i * 0.085, attack: a, to: 104 - i * 4 });
  },
});
