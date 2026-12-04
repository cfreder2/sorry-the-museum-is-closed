// Out of Monet's Arrival of the Normandy Train (Gallery 200): the cloud the engine lets go low from its cylinder.
// The long breath from its chimney goes up under his glass roof and cannot get out; that stays, and fills the roof
// every time. But the roof has no sides, and the steam the engine lets go low, across the platform and past the lamp,
// can roll out under the eaves; and that is what is loose. It is the show's own steam, in the show's own marks
// (src/life/steamcards.js): slate and grey-green touches, bent round the billow, a pale cool blue where they turn to
// the light and cream only on its upper left, a few of muted cobalt and lilac in its shade. Away from his daylight
// there is little light in it, so it is his steam in shadow, not a white cloud; the touches carry it, with only a
// thin scumble under them. It is never still inside: puffs of it come up through its middle, swell, roll outward and
// thin away, the way steam boils, so it has no outline. It goes about slowly at the height of a bench, in an
// engine's own rhythm (a surge, a coast, a surge), with a soft chuff now and then, and leaves a wisp or two behind
// it that fades. Where it rests it sinks and spreads low over the floor like breath on a cold platform. It keeps
// well under the pictures, and it does not come to the toy: herded, it goes home in his commas.
//
// No robot's lamp will find it in sight: none patrols the Grand Staircase, and the one in the lobby is the lobby's
// own, which src/escapes.js never lets tend it (guard(): b.lobby). So it goes home when the toy herds it; or, out of
// sight and out for more than 90 s, if it has drifted into the lobby, that robot may send it home unseen (_slow(),
// which any robot in its room may do). (Should a lamp ever rest on it, it stands where it is and the light shows in
// it, cream, as the daylight does under his roof.)
//
// (Monet's other escapee, the parasol of the Cliff Walk, is a thing thrown from room to room by a gust you cannot
// see. This is the weather itself, and it is slow.)
//
// One draw call: the steam's cards (seven puffs of eleven marks; five where memory is short).

import { escapeFor, col, TAU, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { steamCards, steamColours, NK } from '../life/steamcards.js';
import { LOWMEM as LOW } from '../budget.js';

const N = LOW ? 5 : 7;
const H_GO = 0.5, H_REST = 0.27;                              // its middle above the floor: going, and settled
const WISP = ['#8490ac', '#748890', '#a6b4ca', '#6f8884', '#b2c2d6'];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

escapeFor(16571, {
  name: 'the steam', tag: 'STEAM',
  line: 'The engine’s steam is out.',
  back: 'The steam is home.',
  count: 1, speed: 0.5, herd: 1.15, radius: 0.55, height: 0.9, need: 0.5, rest: [3, 7], react: 'still', hold: 2.0, shade: 1.3, chips: 30, stroke: 0.9, strokeLong: 1.6,
  colors: ['#647898', '#6f8884', '#7a80a6', '#8490ac', '#748890', '#a6b4ca', '#b2c2d6', '#ece8d8', '#56769e'],
  // Monet's short commas, each turned its own way
  mark: { cell: CELL.comma, w: [0.03, 0.045], long: [1.6, 2.2], turn: 0, jit: 1.4 },
  parts(E) { const B = E.build, h = B.h == null ? H_GO : B.h; return [{ x: E.x, y: E.y + h, z: E.z, r: 0.26, ry: Math.min(h, 0.2) }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = rng(16571 * 5 + 3);
    const St = B.st = steamCards(N * NK, steamColours((h, k = 0.12) => col(pal, h, k)));
    St.mesh.renderOrder = 6; group.add(St.mesh);
    // (no haze under it: against a pale wall that is a grey smudge; a thin scumble for its body, and the touches,
    // larger against it, carry its edge; out of his daylight it is his steam in shadow, slate and grey-green, half as
    // light as under the glass, and the little cream there is goes to the touches on its upper left)
    St.k.haze = 0; St.k.lump = 0.5; St.k.touch = 1.32; St.k.cream = 1.2; St.k.pale = 0.25; St.k.dim = 0.48;
    // the light on it: a quarter of his day; a lamp, if one ever comes, fills it
    B.lit = 0; St.light = (x, y, z, o) => { o.kd = o.kl = 0.25 + 0.65 * B.lit; o.lm = 0; };
    B.puffs = Array.from({ length: N }, (_, i) => ({ id: i * 3 + 1 + (i % 2), a: (i / N) * TAU + R() * 0.7, ph: i / N, s: 0.9 + 0.25 * R() }));
    B.h = H_GO; B.go = 0; B.t = R() * 10;
  },

  pose(E, dt, k) {
    const B = E.build, St = B.st, calm = E.calm, lit = E.lit > 0.02, cam = k.G.camera, e = cam.matrixWorld.elements;
    // going anywhere, or settled; an engine's rhythm in how it goes (a surge and a coast), none with motion reduced
    const go = E.v > 0.05 && !lit ? 1 : 0; B.go += (go - B.go) * Math.min(1, dt * (go ? 1.2 : 0.5)); const g = sm(B.go);
    B.t += dt * (calm ? 0.5 : 1) * (0.7 + 0.5 * g + (E.led > 0 ? 0.3 : 0)); B.lit = sm(E.lit); St.k.dim = 0.48 + 0.42 * B.lit;
    const beat = calm ? 0 : Math.pow(Math.max(0, Math.sin(E.t * 3.6)), 3) * g, swell = 1 + 0.06 * beat + 0.12 * B.lit;
    B.h += ((H_REST + (H_GO - H_REST) * g + (calm ? 0 : 0.02 * Math.sin(E.t * 0.9))) - B.h) * Math.min(1, dt * 1.5);
    const fx = Math.sin(E.yaw), fz = Math.cos(E.yaw), surge = 0.05 * beat, wide = 1.5 - 0.5 * g, low = 0.5 + 0.5 * g;
    // (the cards are in the body's own space: the eye from there, and which way is to its right)
    St.begin(cam.position.x - E.x, cam.position.y - E.y, cam.position.z - E.z, e[0], e[2], B.t);
    for (const q of B.puffs) {
      // each puff comes up through the middle, swells, rolls outward and thins away: it boils
      const p = (B.t * 0.13 + q.ph) % 1, gen = Math.floor(B.t * 0.13 + q.ph), a = q.a + gen * 2.4 + B.t * 0.1 * (q.id % 2 ? 1 : -1), rr = (0.02 + 0.2 * sm(p * 1.25)) * wide;
      const r = (0.05 + 0.085 * sm(p * 2.2)) * q.s * swell, al = sm(p * 5) * (1 - sm((p - 0.62) / 0.38));
      St.puff(q.id, gen, Math.sin(a) * rr + fx * surge, B.h + (-0.1 + 0.3 * p - 0.12 * p * p) * low, Math.cos(a) * rr + fz * surge, r, al, 1 + 0.5 * (1 - g), 1 - 0.3 * (1 - g), p * 7, 0.03);
    }
    St.end();
  },

  // The show, while it is out: the engine comes in, stops and fills the roof as ever; only the cloud it lets go to the
  // left across the platform is not there (the lamp and the man by it stand clear).
  hide(L, Sp) { Sp.away = true; },

  // a wisp left where it has been, fading
  trail() { return { color: WISP[Math.floor(Math.random() * WISP.length)], size: 0.03, long: 2.0, cell: CELL.comma, every: 0.45, life: 5, turn: Math.random() * TAU, dx: (Math.random() - 0.5) * 0.5, dz: (Math.random() - 0.5) * 0.5 }; },

  // an engine's chuff, soft and far off, twice
  voice(E, k, vol) { if (E.v > 0.05) { k.synth.noise(0.2, { vol: 0.016 * vol, lp: 1300 }); if (!E.calm) k.synth.noise(0.22, { vol: 0.013 * vol, lp: 1100, at: 0.38 }); } },
});
