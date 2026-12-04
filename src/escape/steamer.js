// Out of Alfred Sisley's Landscape along the Seine with the Institut de France and the Pont des Arts (Fullerton Hall
// Lobby): the little steamer, off without its tow. It runs about the lobby and the rooms that open off it, bow a
// little up, its soft grey smoke lying back low behind it, and it has no river under it: only the strokes its own
// going makes, pale and silvery as his river is, thrown off the bow, running down its sides, white again behind its
// screw, and those left lying across the floor where it has been, which fade. A robot's lamp on it and it stops and
// lets its fire down; it goes home in his short level strokes.
// Nobody is aboard: in the picture its crew is a touch or two by the funnel, and no person is ever one of these. The
// two barges, and the three people on them, stay in the picture; with the steamer away the show has them come out by
// themselves and lie to, waiting for it.
//
// One draw call: the show's own steamer (the same body, src/life/58984-landscape-along-the-seine.js: his long strokes
// laid along the hull, a crisp dark line at the water and a light one along the top of the side, a square wheelhouse
// and one tapering dark stroke of a funnel). The smoke and the water are marks of the kit's, in its soft dab: the
// smoke long low smudges lying back, the water level dashes; no flecks and no points.

import * as THREE from 'three';
import { escapeFor, paint, merge, col, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';
import { tugCore, TUG_SHAPE } from '../life/58984-landscape-along-the-seine.js';

const { TUG, FUNNEL } = TUG_SHAPE;
const S = 1.3;                                    // (the show's steamer, a third bigger: it is seen from further off)
const N_PUFF = LOW ? 5 : 7, N_WASH = LOW ? 6 : 10, LIFE = 2.6;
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
    const R = rng(58984), c = (h, k = 0.16) => col(pal, h, k), B = E.build;
    // her body is the show's own, with his long strokes laid along the hull, the square wheelhouse and the one dark
    // tapering stroke of the funnel (no cap, nothing at its rim)
    const g = merge([tugCore(h => c(h))]); g.scale(S, S, S);
    const m = B.mesh = new THREE.Mesh(g, paint({ glow: 0.72, rough: 0.8 })); group.add(m);
    B.R = R; B.yaw = E.yaw; B.ph = 0.5; B.v0 = 0; B.acc = 0; B.dist = 0; B.pi = 0; B.near = 0;
    // (close to, she is his strokes on the floor: the same blue-black, slate and light she is painted in, laid along her)
    const DRIFT = [['#0e171b', 0.0, 0.3], ['#1d282d', 0.25, 0.65], ['#29393f', 0.5, 0.85], ['#43535a', 0.3, 0.6], ['#3d3027', 0.1, 0.4], ['#9aa9a8', 0.85, 0.95], ['#1f3038', 1.2, 1.6], ['#121a1d', 1.8, 2.6]];
    B.drift = Array.from({ length: LOW ? 10 : 16 }, (_, i) => { const d = DRIFT[i % DRIFT.length]; return { z: (R() - 0.5) * TUG.len * 0.95, x: (R() < 0.5 ? -1 : 1) * TUG.beam * (0.3 + 0.3 * R()), y: (d[1] + (d[2] - d[1]) * R()) * TUG.free, len: 0.08 + 0.1 * R(), wid: 0.018 + 0.014 * R(), c: c(d[0], 0.1), r: R() }; });
    B.puffs = Array.from({ length: N_PUFF }, () => ({ t0: -99, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, dx: 1, dz: 0 }));
    B.wash = Array.from({ length: N_WASH }, (_, i) => ({ p: (i + R()) / N_WASH, side: i % 2 ? 1 : -1, lane: 0.105 + 0.07 * R(), hex: c(WATER[i % WATER.length], 0.1), white: c(WHITE, 0.06), r: R() }));
    B.smoke = [c('#3c433f', 0.05), c('#5d635c', 0.06), c('#878b82', 0.08)];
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
    // ---- close to, she loosens into his strokes lying on the floor (within a metre and a half of the eye; all
    // strokes at 0.9 m): her body goes speck by speck and the strokes she is painted in lie where she was
    {
      const hl = TUG.len / 2 * S, dx = cam.x - E.x, dz = cam.z - E.z, al = Math.max(-hl, Math.min(hl, dx * sy + dz * cy)), ex = dx - sy * al, ez = dz - cy * al, ey = cam.y - (E.y + 0.06);
      const nf = 1 - sm((Math.sqrt(ex * ex + ey * ey + ez * ez) - 0.9) / 0.55); B.near += (nf - B.near) * Math.min(1, dt * 6);
      if (B.near > 0.01) {
        m.material.userData.u.uGone.value = Math.max(E.gone, sm((B.near - 0.1) / 0.6));
        const free = sm((B.near - 0.2) / 0.8);
        for (const d of B.drift) {
          const x = d.x * S * (1 + 0.6 * free), z = d.z * S + (d.r - 0.5) * 0.08 * free, y = d.y * S * (1 - 0.85 * free) + 0.012;
          _p.set(E.x + sy * z + cy * x, E.y + y, E.z + cy * z - sy * x); _t.set(sy, 0, cy);
          if (free > 0.5) E.marks.put(_p, _up, _t, d.wid * S * (1 + free), d.len * S, d.c, CELL.wet);      // (lying on the floor)
          else { _n.set(cam.x - _p.x, 0, cam.z - _p.z).normalize(); if (Math.abs(_n.dot(_t)) > 0.95) _n.copy(_up); E.marks.put(_p, _n, _t, d.wid * S, d.len * S, d.c, CELL.wet); }
        }
      }
    }
    // ---- her smoke: his, lying back low from the funnel's top in long soft smudges, one to each beat of the engine
    // (quicker when she is going, slow when she lies still; under a lamp she lets her fire down); it drifts back the
    // way she came, or on the air of the room when she is still, and spreads and pales and goes
    B.ph += (0.6 + 2.4 * Math.min(1, E.v / 0.45)) * (calm ? 0.6 : 1) * (E.lit > 0.3 ? 0.35 : 1) * dt;
    if (B.ph >= 1) {
      B.ph -= 1; const q = B.puffs[B.pi]; B.pi = (B.pi + 1) % N_PUFF;
      q.t0 = t; q.x = E.x + sy * FUNNEL[2] * S; q.y = E.y + (FUNNEL[1] + 0.008) * S; q.z = E.z + cy * FUNNEL[2] * S; q.a = B.R(); q.b = B.R(); q.c = B.R();
      const run2 = Math.min(1, E.v / 0.3); q.dx = -sy * run2 + 0.8 * (1 - run2); q.dz = -cy * run2 + 0.35 * (1 - run2); const dl = Math.hypot(q.dx, q.dz) || 1; q.dx /= dl; q.dz /= dl;
    }
    for (const q of B.puffs) {
      const age = t - q.t0; if (age < 0 || age >= LIFE) continue;
      const f = age / LIFE, back = (0.05 + 0.16 * age) * S, wide = (0.03 + 0.035 * sm(f / 0.6)) * (1 - 0.4 * sm((f - 0.6) / 0.4)) * (0.85 + 0.3 * q.c) * S;
      for (let j = 0; j < (LOW ? 1 : 2); j++) {
        // (a long low smudge lying back along the air, the second a little further back and higher)
        _p.set(q.x + q.dx * back * (0.6 + 0.5 * j), q.y + (0.012 + 0.025 * f + j * 0.012) * S, q.z + q.dz * back * (0.6 + 0.5 * j));
        // (its long way is the way it lies back, as the eye sees it: seen end on it is short and round, never a blade)
        _n.set(cam.x - _p.x, cam.y - _p.y, cam.z - _p.z).normalize(); _t.set(q.dx, 0, q.dz); _t.addScaledVector(_n, -_t.dot(_n));
        let lk = Math.sqrt(_t.lengthSq()); if (lk < 0.3) { _t.crossVectors(_up, _n); lk = 0.3; } _t.normalize();
        const ci = Math.min(1.99, f * 2.0 + 0.2 * q.b + 0.25 * j), i0 = Math.floor(ci);
        E.marks.put(_p, _n, _t, wide * (1.1 - 0.25 * j), wide * Math.max(1.2, (3.2 + 2.5 * f) * lk), _c.copy(B.smoke[i0]).lerp(B.smoke[i0 + 1], ci - i0), CELL.dab);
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
