// Out of Alfred Sisley's Landscape along the Seine with the Institut de France and the Pont des Arts (Fullerton Hall
// Lobby): the little steamer, off without its tow. It runs about the lobby and the rooms that open off it, bow a
// little up, a soft grey puff of smoke to each beat of its engine rising and spreading behind it, and it has no river
// under it: only the strokes its own going makes, pale and silvery as his river is, thrown off the bow, running down
// its sides, white again behind its screw, and those left lying across the floor where it has been, which fade. A
// robot's lamp on it and it stops and lets its fire down; it goes home in his short level strokes.
// Nobody is aboard: in the picture its crew is a touch or two by the funnel, and no person is ever one of these. The
// two barges, and the three people on them, stay in the picture; with the steamer away the show has them come out by
// themselves and lie to, waiting for it.
//
// One draw call: the show's own steamer (the same body, src/life/58984-landscape-along-the-seine.js), with its paint
// laid on as dabs, blue-black low and his blue-grey high, so that it reads on a dark floor. The smoke and the water
// are marks of the kit's, in its soft dab: no flecks and no points.

import * as THREE from 'three';
import { escapeFor, paint, dabs, merge, col, TAU, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';
import { tugCore, TUG_SHAPE } from '../life/58984-landscape-along-the-seine.js';

const { TUG, FUNNEL, halfBeam, deckAt } = TUG_SHAPE;
const S = 1.3;                                    // (the show's steamer, a third bigger: it is seen from further off)
const N_PUFF = LOW ? 4 : 6, N_WASH = LOW ? 6 : 10, LIFE = 2.6;
// his river, the pale part of it: grey-greens, silver, cream (no teal)
const WATER = ['#8d9886', '#9ea692', '#b2b7a1', '#c0c3b0', '#a0a892', '#7b8c76', '#d2d4c6', '#aab2a4'], WHITE = '#e0e1d6';
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _n = new THREE.Vector3(), _t = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();

escapeFor(58984, {
  name: 'the steamer', tag: 'STEAMER',
  line: 'The steamer is out.',
  back: 'The steamer is home.',
  count: 1, speed: 0.42, herd: 0.95, radius: 0.7, height: 0.66, need: 0.5, rest: [2.5, 6], react: 'still', hold: 1.6, chips: 25,
  colors: ['#1b2a30', '#2d3e46', '#3d525b', '#7d8f95', '#8d9886', '#b2b7a1', '#c0c3b0', '#e0e1d6', '#59605a', '#999c90'],
  // Sisley's short level dashes, lying across the way they run: soft, blunt at both ends
  mark: { cell: CELL.dab, w: [0.022, 0.034], long: [1.8, 2.6], turn: Math.PI / 2, jit: 0.3 },
  parts(E) { const y = E.build.yaw || 0; return [{ x: E.x, y: E.y + 0.09 * S, z: E.z, r: 0.3, ry: 0.11 }, { x: E.x + Math.sin(y) * FUNNEL[2] * S, y: E.y + 0.2 * S, z: E.z + Math.cos(y) * FUNNEL[2] * S, r: 0.07, ry: 0.13 }]; },

  async build(E, L, { group, pal }) {
    const R = rng(58984), c = (h, k = 0.16) => col(pal, h, k), B = E.build, V = (x, y, z) => new THREE.Vector3(x, y, z), f = TUG.free;
    // her paint: along a side the long way of a dab runs fore and aft; up the funnel it stands
    const list = [], D = (p, n, s, long, hex, a = Math.PI / 2, cell = CELL.dab) => list.push({ p, n, s, l: long / s, a, c: c(hex), cell });
    const lo = ['#131e23', '#18252b', '#1b2a2b', '#1f2d33'], hi = ['#34474f', '#3d525b', '#475d66', '#52666e'], rail = ['#8a9b9f', '#9cabab', '#b0bbb6'], nz = 12;
    for (const sd of [-1, 1]) for (let i = 0; i < nz; i++) {
      const z = ((i + R()) / nz * 2 - 1) * TUG.len / 2 * 0.93, hb = halfBeam(TUG, z) + 0.002, top = deckAt(TUG, z), high = i % 2 === 1, yk = high ? 0.64 + 0.22 * R() : 0.22 + 0.26 * R();
      D(V(sd * hb * (high ? 0.97 : 1), top * yk, z), V(sd, high ? 0.45 : 0.08, 0), top * (0.45 + 0.3 * R()), TUG.len * (0.1 + 0.08 * R()), high ? hi[Math.floor(R() * 4)] : lo[Math.floor(R() * 4)], Math.PI / 2 * (R() < 0.5 ? 1 : -1));
      if (i % 3 === 1) D(V(sd * hb * 0.92, top + 0.002, z + 0.01), V(sd * 0.6, 1, 0), 0.01, TUG.len * (0.08 + 0.06 * R()), rail[Math.floor(R() * 3)]);
    }
    D(V(0, f * 0.8 + 0.02, TUG.len / 2 - 0.016), V(0, 0.25, 1), 0.07, 0.075, '#18252b'); D(V(0, f * 0.6, -TUG.len / 2 + 0.014), V(0, 0.25, -1), 0.06, 0.09, '#1f2d33');
    for (const z of [-0.17, -0.1, 0.17]) D(V((R() - 0.5) * 0.03, deckAt(TUG, z) + 0.002, z), V(0, 1, 0), 0.02, 0.1, '#3b5058');
    // the wheelhouse: dark sides with his blue-grey on them, a pale touch on its roof where the sky is
    for (const sd of [-1, 1]) D(V(sd * 0.045, f + 0.026, 0.085), V(sd, 0.45, 0), 0.036, 0.11, sd < 0 ? '#2e424a' : '#1d2c32');
    D(V(0, f + 0.048, 0.085), V(0, 1, 0), 0.018, 0.1, '#a3b0ad'); D(V(0, f + 0.03, 0.15), V(0, 0.5, 1), 0.03, 0.06, '#1d2c32');
    // the funnel, raked aft: dark touches standing all round it, lighter down the side the light is on, a paler band
    // under its rim
    const fc = h => V(0, f + 0.012 + h, -0.02 - h * 0.12);
    for (let k = 0; k < 6; k++) for (const h of [0.045, 0.12]) { const a = k / 6 * TAU + h * 9, n = V(Math.cos(a), 0, Math.sin(a)); D(fc(h).addScaledVector(n, 0.0205), n, 0.021, 0.085, n.x < -0.6 ? '#4a5b61' : k % 2 ? '#1b2529' : '#141c1f', 0); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.3, n = V(Math.cos(a), 0, Math.sin(a)); D(fc(0.148).addScaledVector(n, 0.02), n, 0.012, 0.03, '#8d9a94'); }
    const g = merge([tugCore(h => c(h)), dabs(list)]); g.scale(S, S, S);
    const m = B.mesh = new THREE.Mesh(g, paint({ glow: 0.72, rough: 0.8 })); group.add(m);
    B.R = R; B.yaw = E.yaw; B.ph = 0.5; B.v0 = 0; B.acc = 0; B.dist = 0; B.pi = 0;
    B.puffs = Array.from({ length: N_PUFF }, () => ({ t0: -99, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0 }));
    B.wash = Array.from({ length: N_WASH }, (_, i) => ({ p: (i + R()) / N_WASH, side: i % 2 ? 1 : -1, lane: 0.105 + 0.07 * R(), hex: c(WATER[i % WATER.length], 0.1), white: c(WHITE, 0.06), r: R() }));
    B.smoke = [c('#4e5550', 0.05), c('#767c74', 0.06), c('#a3a69b', 0.08)];
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, t = E.t, calm = E.calm, going = E.state === 'going', run = sm(E.v / 0.4);
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 3);
    // her bow comes up as she gets going, and she rocks a little
    if (dt > 0) { B.acc += ((E.v - B.v0) / dt - B.acc) * Math.min(1, dt * 4); B.v0 = E.v; }
    const pitch = -(0.035 * run + Math.max(-0.06, Math.min(0.09, B.acc * 0.12))) * (calm ? 0.5 : 1);
    m.position.set(0, (0.008 + (calm ? 0 : 0.003 * Math.sin(t * 2.3))) * S, 0);
    m.quaternion.setFromEuler(_e.set(pitch, B.yaw, calm ? 0 : 0.035 * Math.sin(t * 1.7), 'YXZ'));
    if (!E.marks || going) return;
    const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw), cam = k.G.camera.position;
    // ---- her smoke: one soft puff to each beat of the engine (quicker when she is going, slow when she lies still;
    // under a lamp she lets her fire down), rising out of the funnel, swelling and paling, lying back as she goes
    B.ph += (0.6 + 2.4 * Math.min(1, E.v / 0.45)) * (calm ? 0.6 : 1) * (E.lit > 0.3 ? 0.35 : 1) * dt;
    if (B.ph >= 1) {
      B.ph -= 1; const q = B.puffs[B.pi]; B.pi = (B.pi + 1) % N_PUFF;
      q.t0 = t; q.x = E.x + sy * FUNNEL[2] * S; q.y = E.y + (FUNNEL[1] + 0.012) * S; q.z = E.z + cy * FUNNEL[2] * S; q.a = B.R(); q.b = B.R(); q.c = B.R();
    }
    for (const q of B.puffs) {
      const age = t - q.t0; if (age < 0 || age >= LIFE) continue;
      const f = age / LIFE, size = (0.05 + 0.09 * sm(f / 0.7)) * (1 - 0.45 * sm((f - 0.6) / 0.4)) * (0.85 + 0.3 * q.c);
      // (two touches overlapping, one a little above and behind the other, so a puff is one soft cloud)
      for (let j = 0; j < (LOW ? 1 : 2); j++) {
        const rise = (0.06 + 0.06 * q.a) * (1 - Math.exp(-age * 1.4)) + 0.02 * age + j * size * 0.4;
        _p.set(q.x + (q.b - 0.5) * 0.03 * age - sy * j * size * 0.6, q.y + rise, q.z + (q.c - 0.5) * 0.03 * age - cy * j * size * 0.6);      // (the second touch a little astern: the puff drawn out the way she came)
        _n.set(cam.x - _p.x, cam.y - _p.y, cam.z - _p.z).normalize(); _t.crossVectors(_up, _n); if (_t.lengthSq() < 1e-6) _t.set(1, 0, 0); _t.normalize();
        _t.applyAxisAngle(_n, (q.a - 0.5) * 0.8 + j * 0.6);
        const ci = Math.min(1.99, f * 2.1 + 0.25 * q.b + 0.2 * j), i0 = Math.floor(ci);
        E.marks.put(_p, _n, _t, size * (1.25 - 0.2 * j), size * (1.6 - 0.25 * j), _c.copy(B.smoke[i0]).lerp(B.smoke[i0 + 1], ci - i0), CELL.dab);
      }
    }
    // ---- the water her own going makes: his strokes, lying level across her way; thrown white off the bow, silver
    // down her sides, white again where the screw has been; nearly still when she is
    B.dist += (E.v + 0.035) * dt;
    const span = (TUG.len + 0.46) * S, ahead = (TUG.len / 2 + 0.1) * S;
    for (const w of B.wash) {
      let rel = w.p + B.dist / span; rel -= Math.floor(rel);
      const z = ahead - rel * span, x = w.side * w.lane * S * (1 + 0.7 * rel), kk = Math.sqrt(Math.sin(Math.PI * rel)) * (0.55 + 0.45 * run);
      const wh = rel < 0.22 ? run * (w.r > 0.3 ? 0.75 : 0.2) : rel > 0.66 ? run * 0.7 * (1 - (rel - 0.66) / 0.34) : 0, ang = B.yaw + Math.PI / 2 - w.side * 0.4 + (w.r - 0.5) * 0.3;
      _p.set(E.x + sy * z + cy * x, E.y + 0.013, E.z + cy * z - sy * x); _t.set(Math.sin(ang), 0, Math.cos(ang));
      E.marks.put(_p, _up, _t, 0.05 * S * kk, 0.12 * S * kk, _c.copy(w.hex).lerp(w.white, wh * 0.8), CELL.dab);
    }
  },

  // The show, while she is out: the barges come out by themselves (the show reads this when it starts; set here too in
  // case she gets out while it is playing).
  hide(L, Sp) { Sp.noTug = true; },

  // her wake, left lying on the floor: a few of his river's strokes, pale, across the way she went
  trail() { const w = Math.random() < 0.12; return { color: w ? WHITE : WATER[Math.floor(Math.random() * WATER.length)], size: 0.05 + Math.random() * 0.02, long: 2.6, cell: CELL.dab, every: LOW ? 0.14 : 0.08, life: 5, turn: Math.PI / 2 + (Math.random() - 0.5) * 0.5, dx: (Math.random() - 0.5) * 0.3, dz: (Math.random() - 0.5) * 0.3 }; },

  // her engine: four low beats of it (no whistle: the station in Gallery 200 has the engine that whistles)
  voice(E, k, vol) {
    const soft = E.calm ? 0.6 : 1, att = E.calm ? 0.04 : 0.008;
    if (E.v < 0.05) { k.synth.noise(0.6, { vol: 0.01 * vol * soft, lp: 900 }); return; }
    for (let i = 0; i < 4; i++) { k.synth.noise(0.13, { vol: 0.018 * vol * soft, lp: 460, at: i * 0.3 }); k.synth.note(74, 0.12, { type: 'sine', vol: 0.022 * vol * soft, at: i * 0.3, attack: att }); }
  },
});
