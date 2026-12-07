// Out of John Henry Twachtman's Icebound (Gallery 264): the ice floe. In the show a pan of the shelf ice lets go of the
// bank, and the current takes it down the brook; this is that pan, loose in the rooms, on a little of the brook's open
// water. It goes as a floe goes on a slow current: it drifts a way, turning as it goes, rocks a little, and rests, and
// drifts on. It is his paint: a flat, uneven slab, one side straight where it cracked off the shelf, a thin crust of snow
// on it in his creamy strokes with lavender laid across it, grey ice showing at its edge in places, and under it his
// water, teal and moving, with the snow's light in
// it. The floor where it has been is left wet for a while, a few of his water's strokes that dry. It is easy to bring
// home: it never hurries, and with the toy behind it it drifts on ahead, home, and goes in under its picture. In a
// robot's lamp it stops where it is, its snow warm in the light, and its water draws in round it; then it goes home in
// his strokes of white, lavender and green. It watches nothing and comes to nobody.
//
// While it is out the show plays without it (src/life/72801-icebound.js reads `away`): the bay it lay in is open water,
// and nothing creaks.
//
// Two draw calls: the floe (src/life/twachtman.js's, the show's own form and paint) and the water it rides (the kit's
// patch, in his water's strokes). It is never higher than 0.09 m, far under every picture.

import * as THREE from 'three';
import { escapeFor, patch, col, CELL } from './kit.js';
import { snowSheet, waterSheet, floeGeometry, floeMaterial } from '../life/twachtman.js';
import { LOWMEM as LOW } from '../budget.js';

const FL = { rx: 0.21, rz: 0.165, seed: 72801 }, WATER = { r: 0.44, y: 0.012 };
const LIGHT = new THREE.Vector3(-0.5, 0.72, 0.42).normalize();      // (one light for it wherever it is: from above and a side)
// (his sheets painted a few milliseconds at a time, letting the frames be drawn between: painted at once they were 20 ms)
const run = async job => { let r, t = performance.now(); do { r = job.next(); if (performance.now() - t > 4) { await new Promise(res => setTimeout(res, 0)); t = performance.now(); } } while (!r.done); return r.value; };
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const WET = ['#5e8a85', '#4f7c78', '#6d958f', '#57807c'];

escapeFor(72801, {
  name: 'the ice floe', tag: 'ICE FLOE',
  line: 'An ice floe is loose.',
  back: 'The ice floe is home.',
  count: 1, speed: 0.26, herd: 0.8, radius: 0.46, height: 0.1, need: 0.5, rest: [4, 9], react: 'still', hold: 1.8, shade: 1.3, chips: 30,
  colors: ['#f5f3ea', '#e2e9ea', '#a7aed0', '#8ea7a4', '#35524f', '#2f6c68'],
  // his creamy touches, a little longer than wide: the snow's, the ice's and the water's colours
  mark: { cell: CELL.dab, w: [0.016, 0.028], long: [1.3, 2.2], turn: 0, jit: 0.5 },
  parts(E) { return [{ x: E.x, y: E.y + 0.045, z: E.z, r: 0.2, ry: 0.045 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, near = h => '#' + col(pal, h, 0.1).getHexString();
    // the floe: the show's own, and its paint (his snow's strokes, a sheet of its own, small)
    const tSnow = await run(snowSheet({ size: LOW ? 128 : 256, near }));
    const m = B.mat = floeMaterial({ tSnow, light: LIGHT, expose: 0.76, near });
    B.floe = new THREE.Mesh(floeGeometry({ rx: FL.rx, rz: FL.rz, seed: FL.seed, segs: LOW ? 44 : 64, rings: LOW ? 6 : 8 }), m);
    B.floe.renderOrder = 6;      // (after the lamp pools: see floeMaterial)
    group.add(B.floe);
    // the water it rides: his open water's strokes, a little swell, the snow's light at its edge
    const map = await run(waterSheet({ size: LOW ? 128 : 256, near, round: true }));
    map.userData.own = true;
    B.water = patch({ r: WATER.r, map, tile: 0.62, wave: 0.004, bright: 1.0, crest: col(pal, '#e2efe9', 0.1).getHex(), foam: 0.0 });      // (no white crest at its edge: it sparkled)
    B.water.position.y = WATER.y; group.add(B.water);
    B.yaw = E.yaw; B.spin = 0.18; B.h = 0; B.t = 0; B.wide = 1; B.dir = 1;
  },

  pose(E, dt) {
    const B = E.build, u = B.water.userData.u, calm = E.calm;
    B.t += dt;
    u.uT.value = calm ? B.t * 0.4 : B.t;
    // the water: narrower through a doorway, drawing in under a lamp, draining away as it goes home
    // (never so narrow that the floe is not on water: the water keeps a hand's breadth round it)
    B.wide += ((0.8 + 0.2 * sm((E.clear == null ? 1 : E.clear - 0.5) / 0.5)) - B.wide) * Math.min(1, dt * 1.5);
    u.uGrow.value = B.wide * (1 - 0.12 * sm(E.lit)) * (1 - sm(E.gone / 0.9));
    // it turns slowly as it drifts, more as it goes faster, the other way each time it sets off again; still in a lamp
    const going = E.v > 0.03;
    if (going && !B.going) B.dir = -B.dir;
    B.going = going;
    const want = E.lit > 0.05 ? 0 : (0.08 + 0.5 * Math.min(0.4, E.v)) * B.dir * (calm ? 0.6 : 1);
    B.spin += (want - B.spin) * Math.min(1, dt * 0.8);
    B.yaw += B.spin * dt;
    // riding the water: a slow rise and fall and a little rock (less with "Reduce motion")
    const k = calm ? 0.4 : 1, t = B.t;
    const h = WATER.y - 0.003 + k * (0.0025 * Math.sin(t * 1.6) + 0.0015 * Math.sin(t * 2.7 + 1));
    B.floe.position.set(0, h, 0);
    B.floe.rotation.set(k * (0.025 * Math.sin(t * 1.1) + 0.015 * Math.sin(t * 1.9 + 0.4)), B.yaw, k * 0.02 * Math.sin(t * 1.3 + 0.8), 'YXZ');
    // a robot's lamp on it: its snow warm in the light
    B.mat.userData.u.uWarm.value = 0.6 * sm(E.lit);
  },

  // The show, while it is out: the bay is open water and nothing lets go.
  hide(L, Sp) { Sp.away = true; },

  // the floor left wet where it has been: a few of his water's strokes, lying the way it went, that dry
  trail() { return { color: WET[Math.floor(Math.random() * WET.length)], size: 0.026 + Math.random() * 0.01, long: 2.6, cell: CELL.wet, every: LOW ? 0.18 : 0.1, life: 8, turn: Math.PI + (Math.random() - 0.5) * 0.5, dx: (Math.random() - 0.5) * 0.6, dz: (Math.random() - 0.5) * 0.6 }; },

  // what gives it away: its water lapping at the ice, and now and then the ice itself, a small creak
  voice(E, k, vol) {
    k.synth.noise(0.8, { vol: 0.02 * vol, lp: 650 });
    if (Math.random() < 0.35) k.synth.note(96 + Math.random() * 14, 0.35, { type: 'sawtooth', vol: 0.006 * vol, at: 0.3, attack: 0.06, to: 78 });
  },
});
