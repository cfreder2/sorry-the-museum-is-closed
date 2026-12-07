// Out of Eastman Johnson's Husking Bee, Island of Nantucket (Gallery 262): the white hen, off among the galleries.
//
// She is the grey-white hen with the dark tail at the front of the picture (the one he paints from behind, head down
// in the husks), and the show's own white hen: his drawings of her on a card turned to the eye (src/life/husking.js),
// from the side as she walks (two drawings, keyed to her steps, so her head nods), pecks, scratches, stands or looks
// up, and from behind or in front when she is seen that way, dissolving in, never edge on. Loose, she does what a hen
// does with nobody minding her: potters a little way, pecks at the floor, scratches and steps back to look, stands,
// pecks again. She does not come up to anyone. A robot's lamp on her and her head comes up and she walks off, as a hen
// moves off from a stranger; she is not chased, cornered or frightened, and she never runs: her steps quicken with her
// pace, so walked home by the toy she still walks. She goes in under her picture by herself. Now and then a shred of
// husk drops behind her (it was caught in her feathers), pale straw on the floor, so she can be followed; now and
// then she clucks, softly.
//
// One draw call, two cards (the drawing she is in, and the one she is changing to or the end view dissolving in). She
// shares the show's sheet of drawings when the show has been built; else she paints her own row of it, a drawing at a
// time between frames. Her own work is a matrix or two a frame.
import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { makeAtlas, Cards, putHen, newLook } from '../life/husking.js';

const SC = 1.35;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What she does when she has stopped: [drawing, how long (s)]; a peck is the head down with quick lifts
const IDLE = [['peck', 2.4], ['stand', 0.9], ['scratch', 1.1], ['peck', 1.8], ['alert', 1.0], ['stand', 0.7], ['peck', 2.6], ['scratch', 0.9], ['stand', 1.2]];

escapeFor(81564, {
  name: 'the white hen', tag: 'HEN',
  line: 'A hen is out.',
  back: 'The hen is home.',
  count: 1, speed: 0.24, herd: 0.42, radius: 0.36, height: 0.42, need: 0.44, rest: [5, 10], react: 'off', hold: 2.6, chips: 30,
  colors: ['#b0a99b', '#dcd6c7', '#6e6760', '#2c2723', '#8a847b', '#3e3832', '#a52a1b'],
  // his soft stroke, laid the way she is going
  mark: { cell: KCELL.dab, w: [0.016, 0.026], long: [1.4, 2.2], turn: 0, jit: 0.6 },
  parts(E) { const y = E.build && E.build.yaw != null ? E.build.yaw : E.yaw; return [{ x: E.x, y: E.y + 0.1, z: E.z, r: 0.13, ry: 0.08 }, { x: E.x + Math.sin(y) * 0.09, y: E.y + 0.19, z: E.z + Math.cos(y) * 0.09, r: 0.04, ry: 0.06 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, col = (h, k = 0.1) => (pal ? pal.near(h, k) : new THREE.Color(h));
    let atlas = L && L.spec && L.spec.atlas;
    if (!atlas) {
      // (her own row, painted a drawing at a time, a few milliseconds between waits, so her coming near never holds up a frame)
      const gen = makeAtlas(col, { low: LOWMEM, kinds: ['white'] }); let r, t0 = performance.now();
      while (!(r = gen.next()).done) if (performance.now() - t0 > 4) { await new Promise(res => setTimeout(res, 0)); t0 = performance.now(); }
      atlas = r.value; atlas.tex.userData.own = true;      // (her own: let go with her)
    }
    B.F = atlas.F; B.C = new Cards(2, atlas.tex, 'husking-hen'); group.add(B.C.mesh);
    B.R = rng(81564); B.yaw = E.yaw; B.ph = 0; B.i = 0; B.it = 0; B.pose = 'stand'; B.look = newLook(); B.trail = { color: '#c6b183', size: 0.009, long: 9, cell: KCELL.wet, every: 0.7, life: 40, side: 0.05, turn: 0 }; B.o = { x: 0, y: 0, z: 0, hx: 0, hz: 1, scale: SC, show: 1 };
  },

  pose(E, dt, k) {
    const B = E.build, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 5 : 2));
    // her walk: two drawings a stride, the stride lengthening with her pace so her feet never patter
    const stride = Math.max(0.09, Math.min(0.16, 0.08 + 0.2 * E.v)) * SC;
    B.ph += E.v * dt / stride;
    // standing: one thing after another; a peck is the head down with a quick lift now and then
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    let want = moving ? (Math.floor(((B.ph % 1) + 1) % 1 * 2) ? 'walkB' : 'walkA') : lit ? 'alert' : IDLE[B.i][0];
    if (want === 'peck' && (B.it % 0.9) > 0.68) want = 'stand';
    if (want === 'scratch' && (B.it % 0.5) > 0.28) want = 'stand';
    B.pose = want;
    // (in the group's own space: the kit stands the group at E and scales it as it comes out; the card faces the eye)
    const g = E.group, cam = k.G.camera.position, sc = g ? g.scale.x || 1 : 1, o = B.o;
    o.x = 0; o.y = 0; o.z = 0; o.hx = Math.sin(B.yaw); o.hz = Math.cos(B.yaw);
    putHen(B.C, 0, B.F, 'white', B.pose, B.look, dt, o, (cam.x - E.x) / sc, (cam.z - E.z) / sc);
    B.C.flush(0, 0);
  },

  // The show, while she is out: the others pick about without her.
  hide(L, S) { if (S.dropWhite) S.dropWhite(L); },

  // now and then a shred of husk, caught in her feathers, dropped on the floor behind her
  trail(E) { const t = E.build && E.build.trail; if (!t) return null; t.turn = (Math.random() - 0.5) * 2.6; return t; },      // (one object, kept: nothing new a frame)

  // a soft cluck or two, now and then; none in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02 || Math.random() < 0.4) return;
    const a = E.calm ? 0.04 : 0.006, f = 410 + Math.random() * 50, n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) k.synth.note(f - i * 10, 0.06, { type: 'triangle', vol: 0.006 * vol, at: i * 0.14, attack: a, to: f * 0.8 });
  },
});
