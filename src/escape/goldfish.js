// Out of Xugu's Wisteria and Goldfish (Gallery 135): the goldfish with the red stripe down its back, the lowest of his
// three and the nearest the foot of the scroll, which in the show comes out first and noses the leaf.
//
// Out in the rooms it is the show's own fish (src/life/46472-wisteria-and-goldfish.js: his washes over a short deep body,
// the red stripe and red head, the telescope eyes, the coral double tail in broad dry strokes), swimming through the air of
// the gallery as through the water he left as bare paper, at a toy's height. It goes at its ease: a slow scull of the fins
// and a lazy sweep of the tail when it hangs; a longer stroke when it goes; now and then it tips its head down to the floor
// and noses at it, as a goldfish forages on the bottom of a pond, and the bubbles come quicker. A steady trail of bubbles
// goes up from its mouth wherever it is, wobbling: that is the little of its water it carries, and how it is found.
// It goes its own way. It does not come to the toy or follow it: a toy driving up behind it sends it off home, with a quick
// flick of the tail, the way a fish moves off from a hand in the water. A robot's lamp is a stranger: it flicks and glides
// off out of the light. Nothing is caught, held or frightened. It goes home in his strokes, white, red and coral.
//
// One draw call: the fish (about 1,300 triangles) and its few bubbles, one buffer moved on the CPU.

import * as THREE from 'three';
import { escapeFor, CELL as ECELL } from './kit.js';
import { rng } from '../paintlife.js';
import { Marks, makeFish, poseFish, fishPaint, CELL } from '../life/46472-wisteria-and-goldfish.js';

const SIZE = 1.4;                                    // (larger than the show's, so that it can be seen across a room)
const SWIM_H = 0.4, NB = 7;                          // how high it swims (its middle); bubbles at once
const HUES = ['#f3ebe0', '#e6d9c6', '#cd4f4c', '#c4434a', '#e57d5b', '#f0a586', '#e2845a'];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _P = new THREE.Vector3();
const S = { ph: 0, amp: 0, curl: 0, flare: 1, fin: 0.4, k: SIZE };

escapeFor(46472, {
  name: 'the goldfish', tag: 'GOLDFISH',
  line: 'A goldfish is out.',
  back: 'The goldfish is home.',
  count: 1, speed: 0.3, herd: 0.75, radius: 0.4, height: 0.7, need: 0.4, rest: [3, 8], react: 'off', hold: 1.6, shade: 1.3, chips: 20,
  colors: HUES,
  // his tail's strokes: long, wet at the root and dragged out dry
  mark: { cell: ECELL.wet, w: [0.016, 0.026], long: [1.6, 2.4], turn: 0, jit: 0.5 },
  parts(E) { const B = E.build || {}; return [{ x: E.x + (B.ox || 0), y: E.y + (B.h || SWIM_H), z: E.z + (B.oz || 0), r: 0.2, ry: 0.1 }]; },

  async build(E, L, { group }) {
    const B = E.build, R = rng(46472);
    const M = B.M = new Marks(1400, 3600);
    B.F = makeFish(M, 'stripe', R);
    B.bub = []; for (let i = 0; i < NB; i++) B.bub.push({ b: M.quad(CELL.bubble, new THREE.Color(0.92, 0.96, 1.0), -0.5, 0.5), t0: -9, x: 0, y: 0, z: 0, s: 0.045 + R() * 0.015, ph: R() * 6.3 });
    M.done();
    const m = B.mesh = new THREE.Mesh(M.geo, fishPaint({ gone: true })); m.frustumCulled = false; m.renderOrder = 6; group.add(m);
    B.head = E.yaw; B.ph = 0; B.h = SWIM_H; B.ox = 0; B.oz = 0; B.still = 0; B.dip = 0; B.flick = 0; B.lit = 0; B.nextB = 0.4; B.bi = 0; B.turn = 0;
  },

  pose(E, dt, k) {
    const B = E.build, M = B.M, t = E.t, calm = E.calm, moving = E.v > 0.04;
    // which way it faces: its way, turning at a fish's pace; the turn bends its body
    const was = B.head;
    if (moving) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * (E.led ? 3.5 : 2.4));
    const turn = dt > 0 ? wrap(B.head - was) / dt : 0; B.turn += (turn - B.turn) * Math.min(1, dt * 6);
    // a flick of the tail when something sends it off: a lamp, or the toy behind it
    const lit = E.lit > 0.02; B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 4);
    if ((lit || E.led) && B.flick <= 0.01 && moving) B.flick = 1;
    B.flick = Math.max(0, B.flick - dt * 1.4);
    // hanging still a while, it tips down to nose at the floor, as a goldfish forages on the bottom
    B.still = moving ? 0 : B.still + dt;
    const want = !moving && !lit && B.still > 1.6 && ((B.still - 1.6) % 7) < 3.4 ? 1 : 0;
    B.dip += (want - B.dip) * Math.min(1, dt * (want ? 1.2 : 2));
    const dip = sm(B.dip), go = Math.min(1, E.v / 0.35);
    // its height: a slow rise and fall as it goes; down near the floor when it forages
    B.h = SWIM_H + 0.035 * Math.sin(t * 0.6) * (1 - dip) + 0.02 * go * Math.sin(t * 1.7) - 0.22 * dip;
    // a little wander either side of its way
    const side = 0.03 * Math.sin(t * 0.8) * go, hx = Math.cos(B.head), hz = -Math.sin(B.head);
    B.ox = hx * side; B.oz = hz * side;
    // the beat: a lazy scull when it hangs, a longer stroke when it goes, quick for a moment in a flick
    const rate = (calm ? 0.6 : 1) * (0.8 + 1.4 * go + 2.2 * B.flick);
    B.ph += dt * rate * Math.PI * 2;
    S.ph = B.ph; S.amp = 0.186 * (0.05 + 0.1 * go + 0.12 * B.flick) * (calm ? 0.7 : 1);
    S.curl = Math.max(-1, Math.min(1, -B.turn * 0.45)); S.flare = 1 - 0.5 * go + 0.25 * dip; S.fin = (0.35 + 0.35 * (1 - go)) * (calm ? 0.6 : 1); S.k = SIZE;
    const pitch = 0.62 * dip + 0.08 * Math.sin(t * 2.3) * dip * (calm ? 0.5 : 1) - 0.05 * go * Math.sin(t * 1.7);
    _P.set(B.ox, B.h, B.oz);
    poseFish(M, B.F, _P, B.head, pitch, -B.turn * 0.08, S);
    // bubbles: a steady trail, quicker when it forages; up from its mouth, wobbling, gone
    B.nextB -= dt;
    if (B.nextB <= 0 && E.state !== 'going') {
      const bb = B.bub[B.bi++ % NB], fx = Math.sin(B.head), fz = Math.cos(B.head), r = 0.186 * SIZE * 0.55;
      bb.t0 = t; bb.x = B.ox + fx * r * Math.cos(pitch); bb.y = B.h - Math.sin(pitch) * r + 0.01; bb.z = B.oz + fz * r * Math.cos(pitch);
      B.nextB = (dip > 0.5 ? 0.3 + Math.random() * 0.15 : 0.5 + Math.random() * 0.2) * (calm ? 1.4 : 1);
    }
    const ce = k.G.camera.matrixWorld.elements;
    for (let i = 0; i < NB; i++) {
      const bb = B.bub[i];
      const x = t - bb.t0, life = 2.6;
      if (x < 0 || x > life) { M.hide(bb.b, 4); continue; }
      const s = bb.s * (0.7 + 0.45 * x / life) * (1 - sm((x - life + 0.4) / 0.4)) * sm(x / 0.2);
      const px = bb.x + 0.014 * Math.sin(x * 5 + bb.ph), py = bb.y + 0.08 * x + 0.025 * x * x, pz = bb.z + 0.014 * Math.cos(x * 4.4 + bb.ph);
      for (let q = 0; q < 4; q++) { const sx = q === 1 || q === 2 ? 1 : -1, tq = q < 2 ? -1 : 1; M.put(bb.b + q, px + (ce[0] * sx + ce[4] * tq) * s, py + (ce[1] * sx + ce[5] * tq) * s, pz + (ce[2] * sx + ce[6] * tq) * s); M.norm(bb.b + q, -ce[8], -ce[9], -ce[10]); }
    }
    M.flush();
  },

  // The show, while it is out: three fish come out of the scroll, and the leaf is nosed by the other two.
  hide(L, Sp) { Sp.loose = L.t; },

  // a soft plip now and then, the sound of a mouth at the water
  voice(E, k, vol) { if (Math.random() < 0.6) k.synth.note(560 + Math.random() * 160, 0.06, { type: 'sine', vol: 0.006 * vol, to: 1300 + Math.random() * 200, attack: 0.004 }); },
});
