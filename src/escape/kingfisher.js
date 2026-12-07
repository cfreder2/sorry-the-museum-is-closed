// Out of Bierstadt's Mountain Brook (Gallery 200): the small bird off the broken branch over the fall, loose.
//
// It is the show's own bird (src/life/kingfisher.js), his belted kingfisher in his small sure touches: the ragged crest,
// the slate-blue head and back, the white collar, the dark band across the white breast, the long dark bill; flat
// painted cards, one for each way it can be seen. Out in the rooms it goes as a kingfisher goes along a stream: low and
// straight, fast wingbeats, a rattle as it flies; and when it stops it checks, hovers a moment on beating wings as it
// does over water, and drops to the floor and stands there upright as on its branch, flicking its tail, looking about,
// putting its crest up. It looks at the room, never at the toy (if the toy is where its bill would point, it looks the
// other way), and it never comes up to anyone. A robot's lamp is a stranger: it goes up and off out of the light.
// Driven at gently from behind it flies on ahead, home, and in under its frame.
//
// It is small and quick, so it is made a little bigger than the show's (0.5 m bill to tail), and it flies at the height
// of a bench seat, low enough to follow from the toy's eye and well under every picture. Its rattle carries a little
// through walls: it is how you find it. The rattle is the bird's own call, a dry run of clicks; with "Reduce motion and
// flashing" on its wings beat at half the rate and its rattle is softer.
//
// One draw call: the show's cards (about a dozen) on the show's sheet.
import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { BirdCards, Kingfisher, birdPaint, POSE, wingbeat, kingfisherAtlas } from '../life/kingfisher.js';
import { LOWMEM } from '../budget.js';

const SIZE = 1.95, FLY_H = 0.44, STAND = 0.006;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _F = new THREE.Vector3();

escapeFor(146701, {
  name: 'the small bird', tag: 'SMALL BIRD',
  line: 'A bird is out.',
  back: 'The bird is home.',
  count: 1, speed: 0.9, herd: 1.5, radius: 0.36, height: 0.75, need: 0.45, rest: [4, 9], react: 'off', hold: 1.6, shade: 1.3, chips: 30,
  colors: ['#3b4552', '#59636e', '#89939e', '#ebe4d3', '#bdb8aa', '#4b535d', '#202226'],
  // his small touches, laid along it
  mark: { cell: CELL.dab, w: [0.012, 0.022], long: [1.2, 1.8], turn: 0, jit: 0.6 },
  parts(E) { const B = E.build || {}; return [{ x: E.x, y: E.y + (B.h || 0.2) + 0.08, z: E.z, r: 0.2, ry: 0.16 }]; },

  async build(E, L, { group }) {
    const B = E.build, C = B.C = new BirdCards(12);
    B.bird = new Kingfisher(C);
    const m = B.m = birdPaint({ glow: 0.55, low: LOWMEM, gone: true, map: kingfisherAtlas(LOWMEM) });
    const mesh = new THREE.Mesh(C.geo, m); mesh.frustumCulled = false; mesh.renderOrder = 6; group.add(mesh);
    B.P = POSE(); B.P.size = SIZE; B.f = 0; B.yaw = E.yaw; B.ph = 0; B.h = STAND; B.hy = 0; B.it = 0; B.lit = 0; B.look = 0;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.05;
    B.m.userData.u.uClip.value = E.y + 0.001;
    // on the wing while it is going anywhere (a quick rise); it checks and hovers before it drops to the floor
    B.f += ((moving ? 1 : 0) - B.f) * Math.min(1, dt * (moving ? 3.2 : 1.1));
    const f = sm(B.f);
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 4 : 1.5));
    const flyH = FLY_H + 0.04 * Math.sin(t * 1.3) * f;
    B.h = STAND + (flyH - STAND) * f;
    B.ph += dt * (calm ? 4 : 8) * (f > 0.04 ? 1 : 0);
    P.yaw = B.yaw; P.roll = 0; P.sweep = 0; P.fluff = 0; P.k = 1;
    const wings = f > 0.03 ? Math.min(1, f * 6) : 0;      // (its wings go on beating till its feet are down)
    P.fly = wings; P.beat = wings > 0 ? wingbeat(B.ph) : 0;
    // its body: level in flight, up on end while it hovers, upright standing
    const hover = moving ? 0 : f;
    P.pitch = moving ? 0.08 + 0.06 * Math.sin(t * 2.6) : 0.78 + (0.55 - 0.78) * sm(hover * 2);
    // standing: its tail flicks now and then, its head looks about (never at the toy), its crest up when it is lit
    if (!moving && f < 0.02) {
      B.it += dt; const fl = Math.max(0, Math.sin(Math.max(0, (B.it % 2.9) - 2.4) / 0.5 * Math.PI));
      P.pitch += 0.12 * fl;
      if (B.it % 3.7 < dt) B.look = (Math.random() - 0.5) * 1.6;
    } else B.it = 0;
    let want = moving ? 0 : B.look;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.8) want = Math.max(-1.2, Math.min(1.2, toy + (toy >= 0 ? -1.1 : 1.1))); }
    B.hy += (want - B.hy) * Math.min(1, dt * 3);
    P.hyaw = B.hy; P.hpitch = moving ? -0.1 : -0.08 + 0.06 * Math.sin(t * 0.8);
    B.lit += ((E.lit > 0.02 ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    P.fluff = 0.25 * B.lit * (1 - f);
    // where it is: in flight its body's middle at its height; standing, its feet on the floor
    _F.set(0, STAND, 0); B.bird.stand(P, _F);
    if (f > 0.001) { P.pos.x *= 1 - f; P.pos.z *= 1 - f; P.pos.y += (flyH + 0.06 - P.pos.y) * f; }
    B.bird.pose(P);
    B.C.flush();
  },

  // The show, while it is out: the branch is empty, and the brook runs on without it.
  hide(L, S) { S.loose = L.t; },

  // its rattle: a dry run of clicks, now and then, oftener on the wing
  voice(E, k, vol) {
    if (E.lit > 0.02 || (E.v < 0.05 && Math.random() < 0.55)) return;
    const n = 12 + Math.floor(Math.random() * 6), a = (E.calm ? 0.5 : 1) * vol;
    for (let i = 0; i < n; i++) k.synth.note(2300 + 300 * Math.sin(i * 0.9), 0.022, { type: 'square', vol: 0.006 * a * (1 - i / (n * 1.5)), at: i * 0.055, attack: 0.002 });
  },
});
