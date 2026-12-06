// Out of van Gogh's The Poet's Garden (Gallery 398): a few of the gold leaves that come down in its show.
//
// In the picture the tops of the trees have turned gold and orange; in the show ten of those leaves let go on the
// falling notes and come down turning onto the grass. These are some of them, loose in the rooms near it, the way
// leaves go about a yard in autumn: a little eddy of them goes skittering along the floor, round and round, a hand's
// height up at most, and stops; then they lie scattered on the floor, and now and then one of them lifts and turns
// over. Herded by the toy they tumble on ahead of it, home. A robot's lamp on them and the air goes still: they settle
// flat where they are and lie there in the light. They leave a leaf behind now and then, which fades.
//
// They are his strokes: each leaf is two loaded strokes of his gold, orange or ochre laid one over the other, the
// paler one where the light catches. One draw call (eleven leaves; seven where memory is short), a few dozen triangles.
// They keep to the floor, far under the pictures, and they never come to the toy.

import * as THREE from 'three';
import { escapeFor, batch, dabs, paint, col, TAU, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const N = LOW ? 7 : 11;
const GOLD = ['#c8a038', '#d4ac40', '#b88a2c', '#c87a32', '#d08a3a', '#a87a2c', '#bc9a3c'];
const LIGHT = ['#e0c458', '#e8cc64', '#dcae54'];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

escapeFor(14586, {
  name: 'the gold leaves', tag: 'LEAVES',
  line: 'Gold leaves are loose.',
  back: 'The leaves are home.',
  count: 1, speed: 0.42, herd: 0.85, radius: 0.42, height: 0.35, need: 0.42, rest: [3, 7], react: 'still', hold: 2.0, shade: 1.2, chips: 30, stroke: 0.8, strokeLong: 1.8,
  colors: ['#c8a038', '#d4ac40', '#b88a2c', '#c87a32', '#d08a3a', '#e0c458', '#a87a2c'],
  // his loaded strokes, each laid its own way
  mark: { cell: CELL.wet, w: [0.022, 0.032], long: [1.6, 2.2], turn: 0, jit: 1.3 },
  parts(E) { const B = E.build, h = 0.04 + 0.12 * sm(B.go || 0); return [{ x: E.x, y: E.y + h, z: E.z, r: 0.32, ry: Math.max(0.05, h) }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = B.R = rng(14586 * 3 + 1), c = (h, k = 0.08) => col(pal, h, k);
    // a leaf: two strokes lying flat, one over the other (the geometry lies in the floor's plane, its length along x)
    const geos = [];
    for (let i = 0; i < 3; i++) {
      const base = c(GOLD[(i * 2 + 1) % GOLD.length]).multiplyScalar(1.1), lite = c(LIGHT[i % LIGHT.length]);
      geos.push(dabs([
        { p: new THREE.Vector3(0, 0, 0), n: new THREE.Vector3(0, 1, 0), s: 0.05, l: 1.8, a: Math.PI / 2 + 0.08, c: base, cell: CELL.wet },
        { p: new THREE.Vector3(0.012, 0.002, 0.008), n: new THREE.Vector3(0, 1, 0), s: 0.028, l: 2.0, a: Math.PI / 2 - 0.12, c: lite, cell: CELL.wet },
      ], 0));
    }
    const b = B.b = batch(geos, N, paint({ glow: 0.55, rough: 0.9 }));
    b.mesh.renderOrder = 6; group.add(b.mesh);
    B.L = Array.from({ length: N }, (_, i) => {
      const id = b.add(i % 3), a = (i / N) * TAU + R() * 0.5;
      return { id, ph: R() * TAU, w: 0.7 + 0.6 * R(), r: 0.1 + 0.24 * R(), up: R(), spin: 2 + 3 * R(), s: 1.35 + 0.4 * R(),
        // where it lies when they have stopped, and which way up
        rx: Math.cos(a) * (0.08 + 0.26 * R()), rz: Math.sin(a) * (0.08 + 0.26 * R()), ry: R() * TAU, flip: R() < 0.3 ? Math.PI : 0, tw: R() * 20 };
    });
    B.go = 0; B.a = 0; B.t = 0;
  },

  pose(E, dt, k) {
    const B = E.build, b = B.b, calm = E.calm, lit = E.lit > 0.02;
    // an eddy while it goes anywhere; still in a lamp's light, or when it stops
    const go = E.v > 0.05 && !lit ? 1 : 0; B.go += (go - B.go) * Math.min(1, dt * (go ? 2.2 : 1.1)); const g = sm(B.go);
    B.a += dt * (calm ? 0.6 : 1.4 + 1.6 * g + (E.led > 0 ? 0.8 : 0)) * g; B.t += dt;
    for (const q of B.L) {
      const ang = B.a * q.w + q.ph, rr = q.r * (0.8 + 0.4 * g), x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      const h = 0.008 + (calm ? 0.04 : 0.05 + 0.13 * q.up * (0.6 + 0.4 * Math.sin(B.t * 2.3 + q.ph))) * g;
      // lying: now and then one lifts a little and turns over (not with motion reduced, and not in the lamp)
      let lift = 0, turn = q.flip;
      if (!calm && !lit && g < 0.05) { const c = (B.t + q.tw) % 9; if (c < 0.9) { const u = c / 0.9; lift = 0.05 * Math.sin(Math.PI * u); turn = q.flip + Math.PI * sm(u); if (u > 0.98) q.flip = turn % TAU; } }
      const px = x * g + q.rx * (1 - g), pz = z * g + q.rz * (1 - g), py = h * g + (0.006 + lift) * (1 - g);
      const tumble = B.t * q.spin * (calm ? 0.4 : 1) + q.ph;
      b.put(q.id, px, py, pz, ang * g + q.ry * (1 - g), Math.sin(tumble) * 1.2 * g, (Math.cos(tumble * 0.7) * 1.4) * g + turn * (1 - g), q.s);
    }
  },

  // The show, while they are out: the gold comes down the trees as ever, but no leaves fall.
  hide(L, Sp) { Sp.away = true; },

  // a leaf left lying where they have been, now and then
  trail() { const c = GOLD[Math.floor(Math.random() * GOLD.length)]; return { color: c, size: 0.03, long: 1.8, cell: CELL.wet, every: 0.7, life: 9, turn: Math.random() * TAU, dx: (Math.random() - 0.5) * 0.4, dz: (Math.random() - 0.5) * 0.4 }; },

  // a dry skitter over the floor
  voice(E, k, vol) { if (E.v > 0.05 && E.lit < 0.02) k.synth.noise(0.3, { vol: 0.01 * vol, lp: 5200 }); },
});
