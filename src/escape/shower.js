// Out of Thomas Doughty's Coming Squall (Gallery 10): the summer shower itself, loose on the lower level.
// It is the show's own shower (the same cards, src/life/185185-coming-squall.js): a long low shelf of his slate cloud,
// cream where the sun still catches its top, the grey veil hanging under it and the streaks in the veil, leaning the
// way it is going. It rains on nothing of the museum's: it carries a patch of his own beach under it, and every drop
// lands on that. It drifts as weather does, slowly, its own way, and never towards the toy. A robot's lamp on it is
// the sun coming out: the rain thins, the cloud pales, and it goes home in his strokes.
//
// Two draw calls: the cards (cloud, veil, streaks, the little crowns where they land) and the patch of sand.
// It leaves no trail: the floor it has crossed is as dry as it was.

import { escapeFor, patch, col, CELL } from './kit.js';
import { strokes } from '../life/brush.js';
import { squallCards, showerCards } from '../life/185185-coming-squall.js';
import { LOWMEM as LOW } from '../budget.js';

const SAND = { r: 0.64, y: 0.014 };
const sm = (x, a = 0, b = 1) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

escapeFor(185185, {
  name: 'the summer shower', tag: 'SHOWER', tall: true,
  line: 'The shower is out.',
  back: 'The shower is home.',
  count: 1, speed: 0.4, herd: 1.0, radius: 0.85, height: 1.0, need: 0.62, rest: [3, 7], react: 'none', hold: 2.2, chips: 25,
  colors: ['#7d7778', '#5c5759', '#878080', '#6c6566', '#cfc7c1', '#e6dccf', '#b59064', '#8a6c4c', '#c7a473'],
  // his rain: long thin streaks, laid the way it runs
  mark: { cell: CELL.wet, w: [0.012, 0.02], long: [4.5, 7], turn: 0, jit: 0.25 },
  // (its cloud, and the veil under it: where its strokes are born, and what a robot's lamp throws shadows of)
  parts(E) { return [{ x: E.x, y: E.y + 0.84, z: E.z, r: 0.42, ry: 0.11 }, { x: E.x, y: E.y + 0.36, z: E.z, r: 0.24, ry: 0.36 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.2) => col(pal, h, k), css = (h, k) => '#' + c(h, k).getHexString();
    const S = B.S = squallCards(LOW ? 96 : 112); group.add(S.mesh);
    // the beach it brings with it: his sand, wet, the light still in it
    const map = strokes({ size: LOW ? 128 : 256, seed: 185185, n: LOW ? 420 : 1000, len: [14, 44], width: [5, 12], bend: 0.45, lift: 0.03, base: css('#685749'),
      colors: [['#6a5848', 4], ['#72604e', 3], ['#5f4f42', 3], ['#7c6954', 2], ['#8c7860', 0.8], ['#584a3f', 1.5]].map(([h, w]) => [css(h), w]), angle: (x, y, r) => (r() - 0.5) * 0.4 });
    map.userData.own = true;
    B.sand = patch({ r: SAND.r, map, tile: 1.0, wave: 0, bright: 0.9 }); B.sand.position.y = SAND.y; group.add(B.sand);
    B.dir = E.yaw; B.wide = 1;
  },

  pose(E, dt, k) {
    const B = E.build, S = B.S, calm = E.calm;
    // it leans the way it is going, and comes round slowly, as weather turns
    B.dir += wrap(E.yaw - B.dir) * Math.min(1, dt * 1.1);
    const ex = Math.sin(B.dir), ez = Math.cos(B.dir);
    // a lamp on it is the sun coming out: the rain thins and the cloud pales; going home, its beach draws in under it
    // (and it draws in where the way is narrow: through a doorway, past a case)
    const sun = sm(E.lit), there = 1 - sm(E.gone, 0, 0.9);
    B.wide += ((0.6 + 0.4 * sm(E.clear == null ? 1 : E.clear, 0.5, 1.0)) - B.wide) * Math.min(1, dt * 1.5);
    B.sand.userData.u.uGrow.value = B.wide * (1 - 0.2 * sun) * there;
    S.begin();
    showerCards(S, { x: ex * 0.16, y: 0, z: ez * 0.16, ex, ez, lx: 0, lz: 0, t: E.t, k: there, sun, ra: 0.34 * B.wide, rd: 0.26 * B.wide, top: 0.96, lead: 0.34, veil: 0.8, calm, n: LOW ? 40 : 56 });
    S.flush(k.G.camera, E.group);
  },

  // The show, while it is out: the bright beach, waiting, and no rain coming. (The show sees for itself that it is out.)
  hide() { },

  // rain on sand, a little way off
  voice(E, k, vol) { k.synth.noise(1.3, { vol: 0.016 * vol, lp: 5600 }); },
});
