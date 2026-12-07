// Out of Kano Yasunobu's Monkey Trainers and Scenes of Chinese Life (Gallery 108): the little donkey, with its sheaves.
//
// It is the donkey of the fifth panel, carrying the harvest home with two great sheaves of rice straw on either side,
// that stops in the show to watch the monkey (src/life/158485-monkey-trainers.js); and it is the show's own donkey, his
// drawings of it on a card turned to the eye (src/life/yasunobu.js): from the side as it walks (four drawings keyed to
// its gait), stands, lifts its head or grazes; from in front or behind when it is seen that way, never edge on.
// Loose, it does what a donkey does with nobody leading it: plods a little way and stands, puts its head down to the
// floor as if there were grass, looks up. It never runs: its stride lengthens with its pace, so walked home by the toy it
// still walks. It does not come up to anyone. A robot's lamp on it and its head comes up, and it ambles off, as a
// donkey moves off from a stranger; it is not chased, cornered or frightened. It goes in under its picture by itself.
// Now and then a stalk of straw slips from a sheaf and lies on the floor behind it, so it can be followed; now and then
// it blows through its nose, or (seldom, and softly) brays. Nobody leads it: the man who leads it in the picture stays
// in the picture.
//
// One draw call, two cards (the side drawing and, within 40 degrees of head on or behind, the end one, dissolving into
// each other). It shares the show's sheet of drawings when the show has been built; else it paints its own, a drawing at
// a time between frames. Its own work is a matrix or two a frame.
import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { rng, protectArt, roamGuard } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { makeAtlas, sendUp, Cards, viewOf, donkeyViews } from '../life/yasunobu.js';

const SC = 0.9;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What it does when it has stopped: [what, how long (s)]
const IDLE = [['stand', 2.6], ['graze', 3.4], ['stand', 1.8], ['graze', 2.6], ['up', 1.6], ['stand', 2.2], ['graze', 3.0]];

escapeFor(158485, {
  name: 'the donkey', tag: 'DONKEY',
  line: 'A donkey is out.',
  back: 'The donkey is home.',
  count: 1, speed: 0.24, herd: 0.4, radius: 0.46, height: 0.8, need: 0.5, rest: [6, 12], react: 'off', hold: 2.8, chips: 30,
  colors: ['#4d463f', '#776d61', '#a39783', '#2a231c', '#60584a', '#8d8268'],
  // his dry stroke, laid the way it is going
  mark: { cell: KCELL.wet, w: [0.02, 0.032], long: [1.8, 2.8], turn: 0, jit: 0.5 },
  parts(E) { const y = E.build && E.build.yaw != null ? E.build.yaw : E.yaw; return [{ x: E.x, y: E.y + 0.27, z: E.z, r: 0.24, ry: 0.15 }, { x: E.x + Math.sin(y) * 0.24, y: E.y + 0.36, z: E.z + Math.cos(y) * 0.24, r: 0.07, ry: 0.09 }]; },      // (at its scale, 0.9)

  async build(E, L, { group, pal, k }) {
    const B = E.build, col = (h, k = 0.1) => (pal ? pal.near(h, k) : new THREE.Color(h));
    let atlas = L && L.spec && L.spec.atlas;
    if (!atlas) {
      // (painted a few milliseconds of drawings a frame, then sent up a strip a frame, as the show's is, so its coming near
      // never holds up a frame; a wait of a frame, not of a timer, which could come round several times in one)
      const frame = () => new Promise(res => requestAnimationFrame(() => res()));
      const gen = makeAtlas(col, { low: LOWMEM }); let r, t0 = performance.now();
      while (!(r = gen.next()).done) if (performance.now() - t0 > 4) { await frame(); t0 = performance.now(); }
      atlas = r.value;
      const up = sendUp(k && k.G && k.G.renderer, atlas); let u;
      while (!(u = up.next()).done) await frame();
      atlas.gpu = u.value; atlas.gpu.userData.own = true;      // (its own: let go with it)
      // Its shader made ahead, a little a frame, on a twin guarded as the kit will guard the real one (the same program), so
      // its first frame out does not stop to make it. The twin stays, unseen, so the program is kept until the real one has it.
      // (When the show is built its cards' program is already made.)
      const G = k && k.G;
      if (G && G.warm) { const tw = new Cards(1, atlas.gpu); protectArt(tw.mesh.material, roamGuard(), { soft: 0.08 }); tw.mesh.frustumCulled = false; await G.warm(tw.mesh); tw.mesh.visible = false; group.add(tw.mesh); }
    }
    B.F = atlas.F; B.C = new Cards(2, atlas.gpu || atlas.tex); group.add(B.C.mesh);
    B.R = rng(158485); B.yaw = E.yaw; B.ph = 0; B.go = 0; B.i = 0; B.it = 0;
  },

  pose(E, dt, k) {
    const B = E.build, moving = E.v > 0.04, lit = E.lit > 0.02;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 4 : 1.6));
    // its walk: four drawings a stride, the stride lengthening with its pace so the feet never patter
    const stride = Math.max(0.3, Math.min(0.46, 0.28 + 0.4 * E.v / SC)) * SC;
    B.ph += E.v * dt / stride;
    // standing: one thing after another
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; } }
    else if (B.it > 0) { B.i = 0; B.it = 0; }
    const state = moving ? 'walk' : lit ? 'up' : IDLE[B.i][0];
    // (in the group's own space: the kit stands the group at E and scales it as it comes out; the card faces the eye)
    const g = E.group, cam = k.G.camera.position, sc = g ? g.scale.x || 1 : 1;
    const hx = Math.sin(B.yaw), hz = Math.cos(B.yaw), v = viewOf(0, 0, hx, hz, (cam.x - E.x) / sc, (cam.z - E.z) / sc);
    const dv = donkeyViews(state, B.ph, v.along), bob = moving ? 0.006 * Math.abs(Math.sin(B.ph * Math.PI * 2)) : 0;
    // (seen near head on or from behind, the end drawing dissolves in as the side one goes)
    if (dv.k < 0.999) B.C.put(0, 0, bob, 0, v.yaw, 0, 0, B.F[dv.a], SC, !v.flip, 1, dv.k > 0.001 ? -dv.k : 0); else B.C.off(0);
    if (dv.b) B.C.put(1, 0, bob, 0, v.yaw, 0, 0, B.F[dv.b], SC, false, 1, dv.k < 0.999 ? dv.k : 0); else B.C.off(1);
    B.C.flush(0, 0);
  },

  // The show, while it is out: the monkey has no donkey watching it.
  hide(L, S) { S.donkeyOut = true; if (S.cards && S.done === true) { S.cards.off(2); S.cards.off(3); } if (S.gu) { S.gu.uSh.value[1].w = 0; S.gu.uSh.value[2].w = 0; } },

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
