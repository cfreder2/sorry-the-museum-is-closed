// Out of the Akbarnama page in Gallery 141 (Basawan and Shankar, The Young Emperor Akbar Arrests the Insolent Shah
// Abu'l-Maali): the falconer's hawk, off his glove.
//
// On the page the goshawk is caught bating, wings flung up, half off the falconer's yellow glove while the court is in
// uproar round it; in the show it comes down on the pole of the camp's cloth wall. Out in the room it is the same hawk,
// the same cards in his flat colour and fine line (src/life/basawan-hawk.js). It goes as a goshawk goes, low: a few
// quick beats and a glide a little under half a metre off the floor, and when it stops it comes down and stands on the
// floor, upright, its wings folded, its long barred tail down behind it, and looks about the room; now and then it
// rouses, puffs every feather out, shakes, and sleeks down again, and its bell rings. The bell is how you find it, as a
// falconer finds a hawk that is lost: listen for it. It never looks at the player (if the toy is where its head would
// turn, it looks well away to the other side), it never comes up to anyone, and nothing it does is aimed at the toy.
// A robot's lamp on it and it lifts off and goes a little way out of the light, as a hawk leaves a stranger; it is not
// chased or cornered. The toy coming up behind it sends it on toward home in short flights, and it goes in under its
// picture by itself.
//
// It keeps to its own room, and keeps away from the gods in their cases there (their works are quiet works in
// src/escapes.js, 4.5 m round each); it does not go into 142, a room of gods too, nor 140, the Buddhist room.
//
// One draw call: nine cards, eighteen triangles.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { hawkSheet, sheetTexture, cardMaterial, Hawk, newPose, sm } from '../life/basawan-hawk.js';

const S = 1.3, TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (x, a, b) => sm((x - a) / (b - a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
// standing: [where its head turns (from its body), how long (s), what else]
// (a head's turn kept off q: if it would point within 0.8 of q, it turns that far to the side it is on)
// (the side is kept, per thing it keeps off, until where it would look is well clear of it again: so it never swings across)
const away = (hy, q, E, B, k) => { if (!q) return hy; const to = Math.atan2(q.x - E.x, q.z - E.z), dd = wrap(hy - to); if (Math.abs(dd) >= 0.8 || !B.side[k]) B.side[k] = dd >= 0 ? 1 : -1; const sd = B.side[k]; return sd * dd < 0.8 ? to + sd * 0.8 : hy; };
const IDLE = [[0.6, 2.4, ''], [-0.7, 2.0, ''], [0.2, 1.6, 'rouse'], [1.1, 2.2, ''], [-0.3, 2.6, 'down'], [-1.0, 1.8, ''], [0.4, 2.2, '']];

escapeFor(76816, {
  name: 'the hawk', tag: 'HAWK', tall: true,
  line: 'The hawk is out.',
  back: 'The hawk is home.',
  avoid: ['G142'],
  count: 1, speed: 0.55, herd: 1.2, radius: 0.5, height: 0.7, need: 0.45, rest: [5, 11], react: 'off', hold: 2.2, shade: 1.5, chips: 30,
  colors: ['#8c8076', '#74685f', '#a89c90', '#dcd3c9', '#4f4440', '#d8a43c', '#c9bfb2'],
  // his fine short strokes, laid the way it goes
  mark: { cell: CELL.dab, w: [0.014, 0.024], long: [1.5, 2.3], turn: 0, jit: 0.5 },
  // (somewhere it would rather go: the open middle of its room, between the rows of gods along the north and south walls,
  // so it does not stay long by its own picture, which is a little inside the Nataraja's 4.5 m)
  where(E, k, g) { const r = k.plan && k.plan.byId && k.plan.byId.G141; if (!r || E.room !== 'G141') return null; return { x: r.x0 + 2.2 + Math.random() * (r.x1 - r.x0 - 4.4), z: 107 + Math.random() * 6 }; },
  parts(E) { const B = E.build || {}; return [{ x: E.x, y: E.y + (B.h || 0.2) + 0.04, z: E.z, r: 0.2, ry: 0.17 }]; },

  async build(E, L, { group }) {
    const B = E.build;
    // his sheet: drawn already if the show has been built; else drawn here, a cell at a time
    const job = hawkSheet(LOWMEM ? 0.5 : 1); let r;
    do { const t0 = performance.now(); do r = job.next(); while (!r.done && performance.now() - t0 < 4); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done);
    const tex = B.tex = sheetTexture(r.value);
    B.H = new Hawk(cardMaterial(tex, { glow: 0.5 })); group.add(B.H.mesh);
    B.P = newPose(); B.R = rng(76816); B.yaw = E.yaw; B.f = 0; B.i = 0; B.it = 0; B.ny = 0; B.avoid = 0; B.h = 0.2; B.ph = 0;
    B.eye = new THREE.Vector3(); B.foot = new THREE.Vector3(); B.side = [0, 0];
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, lit = E.lit > 0.02;
    const fly = E.v > 0.06 ? 1 : 0;
    B.f += (fly - B.f) * Math.min(1, dt * (fly ? 3 : 1.6)); const f = sm(B.f);
    if (E.v > 0.04) B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 3);
    // the eye, in the group's own space
    const cam = k.G.camera.position, g = E.build.H.mesh.parent;
    B.eye.set(cam.x - g.position.x, cam.y - g.position.y, cam.z - g.position.z);
    P.s = S; P.yaw = B.yaw; P.puff = 0; P.hTilt = 0; P.twist = 0; P.roll = 0;
    // ---- standing on the floor: its feet under it, upright
    const pitchStand = 0.95, cp = Math.cos(pitchStand), sp = Math.sin(pitchStand), sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    const fh = (-0.012 * cp + 0.03 * sp) * S, fy = (-0.012 * sp - 0.03 * cp) * S;
    const standX = -sy * fh, standY = 0.075 * S - fy, standZ = -cy * fh;
    // ---- on the wing: low, a few beats and a glide
    B.ph += dt * (calm ? 2.6 : 5.2) * TAU * f;
    const glide = ((t * 0.55) % 1) > 0.55 ? 1 : 0;
    B.gl = (B.gl || 0) + (glide - (B.gl || 0)) * Math.min(1, dt * 4);
    const flapK = f * (1 - B.gl * 0.85), sn = Math.sin(B.ph);
    const flyH = 0.42 + 0.05 * Math.sin(t * 1.3);
    P.x = standX * (1 - f); P.z = standZ * (1 - f); P.y = lerp(standY, flyH, f);
    B.h = P.y;
    P.pitch = lerp(pitchStand, 0.1, f);
    P.roll = f * 0.25 * wrap(E.yaw - B.yaw);
    // wings: folded over its back standing, beating or held out flying
    const fold = 1 - f;
    P.el = lerp(-0.35, lerp(0.12, 0.2 + 0.72 * sn, flapK / Math.max(0.001, f)), f);
    P.sweep = lerp(-1.25, lerp(0.02, 0.08 + 0.12 * Math.cos(B.ph), flapK / Math.max(0.001, f)), f);
    P.bend = lerp(-0.2, -0.3 * Math.sin(B.ph - 0.7) * flapK, f);
    P.fold = lerp(1.6, 0.12 + 0.2 * Math.max(0, -Math.cos(B.ph)) * flapK, f);
    P.twist = 0.9 * fold;
    P.wing = ss(f, 0.05, 0.45); P.folded = 1 - ss(f, 0.0, 0.4);
    P.tail = lerp(0.38, 0.05, f); P.fan = lerp(0.15, 0.3, f);
    // legs: on the floor standing, drawn up flying
    P.legs = 1 - ss(f, 0.25, 0.6);
    for (let j = 0; j < 2; j++) { const sd = j ? 1 : -1; P.feet[j][0] = -cy * sd * 0.014 * S * (1 - f) + P.x * f; P.feet[j][1] = lerp(0.004, P.y - 0.09 * S, f); P.feet[j][2] = sy * sd * 0.014 * S * (1 - f) + P.z * f; }
    // standing: one thing after another (looking about, a rouse, a look down at the floor)
    if (f < 0.1 && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1) % IDLE.length; B.it = 0; } } else if (B.it > 0) { B.it = 0; }
    const cur = IDLE[B.i], e = (1 - f) * sm(B.it / 0.5) * (1 - sm((B.it - cur[1] + 0.4) / 0.4));
    let want = lit ? 0.9 : cur[0] * e;
    if (cur[2] === 'rouse' && f < 0.1 && !lit) {
      const rz = B.it;
      P.puff = ss(rz, 0.1, 0.35) * (1 - ss(rz, 0.9, 1.2));
      const shake = hump(rz, 0.35, 0.85) * (calm ? 0.45 : 1);
      P.roll += 0.13 * shake * Math.sin(rz * (calm ? 22 : 44)); P.hTilt = 0.22 * shake * Math.sin(rz * (calm ? 26 : 56) + 1);
      if (!B.rung && rz > 0.4) { B.rung = true; this.voice(E, k, 1, true); }
    } else B.rung = false;
    // its head: never toward the toy or the eye (it looks well to the other side)
    let hy = B.yaw + want;
    hy = away(hy, k.G.vehicle && k.G.vehicle.pos, E, B, 0); hy = away(hy, cam, E, B, 1);
    B.ny += wrap(hy - B.ny) * Math.min(1, dt * 3);
    P.hYaw = lerp(B.ny, B.yaw, f); P.hPitch = cur[2] === 'down' ? -0.45 * e : -0.05;
    P.form = 1;
    B.H.pose(P, B.eye);
  },

  // The show, while it is out: the camp's wall is pitched, and no hawk comes down on it.
  hide(L, Sp) { Sp.out = true; },

  // its bell, now and then, small and bright: how a falconer finds a hawk that is lost
  voice(E, k, vol, rouse = false) {
    const v = (E.calm ? 0.55 : 1) * vol * (rouse ? 1 : 0.7), a = E.calm ? 0.02 : 0.003, f0 = 3380 * (0.98 + 0.04 * Math.random());
    k.synth.note(f0, 0.45, { type: 'sine', vol: 0.006 * v, attack: a });
    k.synth.note(f0 * 1.39, 0.3, { type: 'sine', vol: 0.0035 * v, at: 0.012, attack: a });
    if (rouse) for (let i = 1; i < 4; i++) k.synth.note(f0 * (0.97 + 0.06 * Math.random()), 0.3, { type: 'sine', vol: 0.004 * v, at: i * 0.09, attack: a });
  },
});
