// Out of Oudry's Still Life with Monkey, Fruits, and Flowers (Gallery 234 east): a peach, rolled off the floor in front
// of the ledge.
//
// It is the middle one of the three that lie loose in front of the silver jardinière (src/life/94126-still-life-with-
// monkey.js), the one on its own a little forward of the others. Nothing is chasing it and nothing carries it: it rolls,
// as a peach does when the floor is not quite level, a little way and then stops, rocks on its cleft, and sits. It is
// made big enough to see from across a room (a ball nearly as tall as the toy), it keeps to the floor and goes no
// faster than a walk, so there is nothing to time or jump: drive up behind it and it rolls home in front of the toy.
// A robot's lamp on it and it stops where it is. It leaves a few pale smudges of its bloom on the boards, so it can be
// followed.
//
// Its body is its own (not taken from the show): the show's peach has Oudry's light painted into it, which would turn
// over with it as it rolls; this one is coloured only (a warm golden straw going to rose, the cleft a dark seam pressed
// into it, lit along its lips) and coated all over in broad soft touches of his, and the gallery's own light falls on
// it. One draw call.

import * as THREE from 'three';
import { escapeFor, paint, solid, merge, ballDabs, dabs, col, TAU, CELL } from './kit.js';
import { rng } from '../paintlife.js';

const RAD = 0.15;                                     // (metres: the show's peach, made about three times as big)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _ax = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);

// Its colour at a point of the unit ball: golden yellow on one side, rose on the other, the cleft a dark seam with
// its two lips catching the light.
const CLEFT = new THREE.Vector3(0.3, 0.2, 1).normalize(), CN = new THREE.Vector3().crossVectors(CLEFT, _up).normalize(), BLUSH = new THREE.Vector3(-0.4, 0.4, 0.8).normalize();
function tint(c, x, y, z, j, into, sk = 1) {
  const b = sm(((x * BLUSH.x + y * BLUSH.y + z * BLUSH.z) + 0.55 + j) / 1.15);
  into.copy(c.straw).lerp(c.rose, b * 0.85);
  if (b > 0.75) into.lerp(c.deep, (b - 0.75) * 1.6);
  const d = Math.abs(x * CN.x + y * CN.y + z * CN.z), up = sm((y + 0.6) / 0.8), cl = 1 - sm(d / 0.1), lip = sm(d / 0.1) * (1 - sm((d - 0.1) / 0.12));
  return into.lerp(c.deep, 0.5 * cl * up * sk).multiplyScalar((1 - 0.45 * cl * up * sk) * (1 + 0.16 * lip * up));
}

// The cleft, pressed in: every point drawn in towards the middle by up to an eighth of the way, near the seam's plane
// and most at the top, where it runs down from the stalk.
function press(g) {
  const q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), y = q.getY(i), z = q.getZ(i), l = Math.hypot(x, y / 0.94, z) || 1, ux = x / l, uy = y / 0.94 / l, uz = z / l;
    const d = Math.abs(ux * CN.x + uy * CN.y + uz * CN.z), k = 1 - 0.13 * (1 - sm(d / 0.16)) * sm((uy + 0.6) / 0.8);
    q.setXYZ(i, x * k, y * k, z * k);
  }
}

escapeFor(94126, {
  name: 'the peach', tag: 'PEACH',
  line: 'A peach is out.',
  back: 'The peach is home.',
  count: 1, speed: 0.38, herd: 0.6, radius: 0.2, height: 0.32, need: 0.42, rest: [4, 9], react: 'still', hold: 2.2, chips: 30,
  colors: ['#eab46a', '#dc9a50', '#f0a28c', '#d4705e', '#bd8258', '#a0403c', '#f2cc8a'],
  // his soft, broad touch, a little longer than it is wide
  mark: { cell: CELL.dab, w: [0.02, 0.032], long: [1.1, 1.5], turn: 0, jit: 1.2 },
  parts(E) { return [{ x: E.x, y: E.y + RAD, z: E.z, r: RAD }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = B.R = rng(94126), c = { straw: col(pal, '#e6b06a', 0.1), rose: col(pal, '#d8765e', 0.12), deep: col(pal, '#a2443c', 0.1), light: col(pal, '#f2cc86', 0.08) };
    const T = new THREE.Color();
    const body = solid(new THREE.IcosahedronGeometry(1, 3), 0xffffff, (x, y, z, o) => tint(c, x, y, z, 0, o).multiplyScalar(0.92));
    body.scale(RAD, RAD * 0.94, RAD);
    // the touches: broad ones all over, then smaller lighter ones where the yellow is
    const broad = ballDabs([0, 0, 0], [RAD, RAD * 0.94, RAD], 150, (x, y, z, Rr) => tint(c, x, y, z, (Rr() - 0.5) * 0.3, T, 0.3).multiplyScalar(0.9 + 0.16 * Rr()), [RAD * 0.36, RAD * 0.52], R, { long: 1.45, out: 1.0 });
    const fine = ballDabs([0, 0, 0], [RAD, RAD * 0.94, RAD], 70, (x, y, z, Rr) => T.copy(tint(c, x, y, z, -0.2, T, 0.3)).lerp(c.light, 0.2 + 0.15 * Rr()), [RAD * 0.16, RAD * 0.26], R, { long: 1.7, out: 1.012 });
    // the cleft's seam over them: a line of his small dark touches down the groove from the stalk, either side, each
    // laid along it (a touch's length runs up the ball, and the seam does too)
    const W = new THREE.Vector3().crossVectors(CN, _up).normalize(), seam = [];
    for (let i = 0; i < 34; i++) {
      const th = -2.15 + 4.3 * (i + 0.5) / 34, ux = Math.sin(th) * W.x, uy = Math.cos(th), uz = Math.sin(th) * W.z;
      seam.push({ p: new THREE.Vector3(ux * RAD * 1.06, uy * RAD * 0.94 * 1.06, uz * RAD * 1.06), n: new THREE.Vector3(ux, uy / 0.94, uz).normalize(), s: RAD * (0.1 + 0.03 * R()), l: 2.2, a: (R() - 0.5) * 0.2, c: c.deep.clone().multiplyScalar(0.62 + 0.12 * R()) });
    }
    const sg = dabs(seam, 0.003, CELL.dab);
    press(body); press(broad); press(fine); press(sg);      // (the cleft pressed into the body and the touches on it alike, so they lie in it)
    // a stub of stalk in its dimple
    const st = new THREE.CylinderGeometry(0.006, 0.008, 0.022, 6); st.translate(0, RAD * 0.94 + 0.006, 0);
    const m = B.mesh = new THREE.Mesh(merge([body, broad, fine, sg, solid(st, col(pal, '#5c4e35', 0.1).getHex())]), paint({ glow: 0.45, rough: 0.85 }));
    group.add(m);
    B.q = new THREE.Quaternion().setFromAxisAngle(_up, R() * TAU); B.rock = 0; B.was = false; B.rt = 0;
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, moving = E.v > 0.04;
    // rolling: about the level line square to the way it goes, as far round as it has gone over the floor
    if (moving) {
      _ax.set(Math.cos(E.yaw), 0, -Math.sin(E.yaw));
      B.q.premultiply(_q.setFromAxisAngle(_ax, E.v * dt / RAD));
    }
    // stopping: it rocks a little on its cleft, less each time, and is still
    if (B.was && !moving) { B.rock = 1; B.rt = 0; }
    B.was = moving;
    B.rt += dt; B.rock = Math.max(0, B.rock - dt * 0.6);
    const a = E.calm ? 0 : 0.22 * B.rock * B.rock * Math.sin(B.rt * 6.5);
    _ax.set(Math.cos(E.yaw), 0, -Math.sin(E.yaw));
    m.quaternion.copy(B.q).premultiply(_r.setFromAxisAngle(_ax, a));
    m.position.set(Math.sin(E.yaw) * a * RAD, RAD, Math.cos(E.yaw) * a * RAD);
  },

  // The show, while it is out: two peaches on the floor in front of the ledge, not three, and no shadow where it lay.
  hide(L, Sp) { if (Sp.rig && Sp.I && Sp.I.peach >= 0) { Sp.rig.show(Sp.I.peach, false); Sp.peachOut = true; } },

  // a pale smudge of its bloom, now and then, where it has rolled
  trail() { return { color: '#eec48e', size: 0.05, long: 1.3, cell: CELL.dab, every: 0.4, life: 22, turn: Math.random() * TAU }; },

  // a soft low roll over the boards, only while it rolls
  voice(E, k, vol) { if (E.v > 0.05) k.synth.noise(0.7, { vol: 0.012 * vol, lp: 240 }); },
});
