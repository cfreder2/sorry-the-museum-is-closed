// The statues out of their crates in the stores, standing in their crating frames (src/furnish.js 'palletFigure' leaves a
// 'statue' mark for each): the owner, 2026-12-09, "the statue should be something you can knock over and break".
//
// Each is a plaster or terracotta cast on its plinth: a draped standing figure, or a bust on a turned column. It is one rigid
// thing that turns about the bottom edge of its plinth, front or back (the frame is braced at its sides and open at the front
// and the back, so a toy can only get at it from there, and it can only go over that way). Driven into gently, it stops the
// toy and rocks; hit at a run (a little over 2 m/s, whatever its height), it goes over its balance and out of the frame, and where
// it meets the floor (or a wall, or whatever stands there) it breaks: into its plinth, its legs, its body, its head, an arm,
// and a handful of chips, which fly, tumble, come to rest on a face and stay. The pieces can be knocked about by the toy.
//
// Not one of the museum's works (nothing here is counted as seen, or hung, or guarded). Put back whole every session, as
// everything else knocked about in the back rooms is (the owner, 2026-12-08: Continue is a tidy building), and on New game.
//
// Cheap: nothing is built until the toy first comes near one; nothing is drawn or looked at unless the toy is near it (and on
// its level); a statue at rest costs a distance test, a piece at rest nothing.
//
// For tests: G.statues = { list: [{ x, y, z, state, th }], hit(i, speed, dir), reset() }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { groundAt, wallAt, confine, GRAVITY } from './plan.js';

const SEE = 18;                 // built and drawn with the toy this near (and on its level)
const E = 0.2;                  // half the plinth's foot: it turns about an edge this far from its middle
const TOPPLE_V = 2.2;           // a toy into it at this speed sends it over (m/s, square on)
const HC = 0.42;                // its weight sits this far up it, of its height
const CHIPS = 7;

const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- the shapes
function tint(g, hex) {
  const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv');
  const c = new THREE.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return c.getHex(); };
const box = (w, h, d, x, y, z, hex) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), hex);
const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1) => tint(new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), hex);
const lathe = (prof, x, y, z, hex, seg = 16) => tint(new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), seg).translate(x, y, z), hex);
// A limb: a tapered round bar from a to b ([x, y, z]), r0 thick at a, r1 at b.
function limb(a, b, r0, r1, hex) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r1, r0, L, 10);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return tint(g, hex);
}
// A chip: a lump with flat broken faces.
function chip(s, r, hex) { const g = new THREE.DodecahedronGeometry(s, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.6 + r() * 0.8), p.getY(i) * (0.4 + r() * 0.5), p.getZ(i) * (0.6 + r() * 0.8)); g.computeVertexNormals(); return tint(g, hex); }

// The pieces of one statue, in its own frame (x across, y up, z out of the front of the frame; its foot's middle at the origin):
// [{ geo, mass }], each geometry about its own middle and `at` where that middle stands. Whole, they are the statue.
function pieces(m) {
  const H = m.h, c = m.col, dark = shade(c, 0.82), v = hash(m.room + ':' + m.n) % 2, out = [];
  const add = (parts, mass) => { const g = mergeGeometries(parts); g.computeBoundingBox(); const ctr = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-ctr.x, -ctr.y, -ctr.z); g.computeBoundingBox(); g.computeBoundingSphere(); out.push({ geo: g, at: ctr, mass, half: g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5) }); };
  if (v === 0) {
    // a draped figure, standing, its weight on one leg, one arm down at its side and the other lifted to its shoulder, on a moulded plinth
    const P = 0.3, F = H - P, plinth = m.col === 0xa85c3c ? 0x9a9690 : shade(c, 0.9);
    add([box(0.4, P - 0.05, 0.4, 0, (P - 0.05) / 2, 0, plinth), box(0.44, 0.04, 0.44, 0, P - 0.03, 0, shade(plinth, 0.92)), box(0.44, 0.03, 0.44, 0, 0.015, 0, shade(plinth, 0.92))], 4);
    const y0 = P;
    add([box(0.3, 0.04 * F, 0.26, 0, y0 + 0.02 * F, 0, dark),
      lathe([[0.13 * F, 0], [0.125 * F, 0.08 * F], [0.11 * F, 0.25 * F], [0.095 * F, 0.42 * F], [0.0, 0.43 * F]], 0, y0 + 0.04 * F, 0, c, 14),
      ...[-0.06, -0.02, 0.03, 0.07].map((x, i) => limb([x * F / 0.8, y0 + 0.06 * F, 0.1 * F], [x * F / 0.9, y0 + 0.44 * F, 0.075 * F], 0.018 * F, 0.012 * F, i % 2 ? dark : c)),      // the folds of the drapery
      ball(0.03 * F, 0.04 * F, y0 + 0.07 * F, 0.12 * F, c, 1.2, 0.6, 1.6)], 2.5);      // a foot out under the hem
    const yt = y0 + 0.47 * F;
    add([lathe([[0.095 * F, 0], [0.085 * F, 0.1 * F], [0.1 * F, 0.2 * F], [0.11 * F, 0.28 * F], [0.06 * F, 0.32 * F], [0, 0.33 * F]], 0, yt, 0, c, 14),
      ball(0.06 * F, -0.1 * F, yt + 0.27 * F, 0, c, 1, 0.8, 0.9), ball(0.06 * F, 0.1 * F, yt + 0.27 * F, 0, c, 1, 0.8, 0.9),      // the shoulders
      limb([-0.13 * F, yt + 0.31 * F, 0.06 * F], [0.12 * F, yt + 0.06 * F, 0.075 * F], 0.012 * F, 0.012 * F, dark)], 2);      // the sash across
    add([limb([0, yt + 0.3 * F, 0], [0, yt + 0.37 * F, 0.005], 0.035 * F, 0.03 * F, c), ball(0.065 * F, 0, yt + 0.42 * F, 0.01 * F, c, 0.9, 1.1, 1), ball(0.04 * F, 0, yt + 0.45 * F, -0.05 * F, dark), ball(0.012 * F, 0, yt + 0.415 * F, 0.07 * F, c)], 0.6);      // the neck, the head, the bun of hair, the nose
    add([limb([0.12 * F, yt + 0.27 * F, 0], [0.15 * F, yt + 0.1 * F, 0.02 * F], 0.028 * F, 0.024 * F, c), limb([0.15 * F, yt + 0.1 * F, 0.02 * F], [0.155 * F, yt - 0.06 * F, 0.04 * F], 0.024 * F, 0.02 * F, c), ball(0.025 * F, 0.155 * F, yt - 0.08 * F, 0.045 * F, c)], 0.4);      // the arm down at its side
    add([limb([-0.12 * F, yt + 0.27 * F, 0], [-0.15 * F, yt + 0.13 * F, 0.06 * F], 0.028 * F, 0.024 * F, c), limb([-0.15 * F, yt + 0.13 * F, 0.06 * F], [-0.05 * F, yt + 0.27 * F, 0.08 * F], 0.024 * F, 0.02 * F, c), ball(0.024 * F, -0.04 * F, yt + 0.28 * F, 0.08 * F, c)], 0.4);      // and the one lifted to its shoulder
  } else {
    // a bust on a turned column: the column in two (it breaks across), the chest and shoulders, the head
    const P = H * 0.62, B = H - P;
    add([lathe([[0.2, 0], [0.2, 0.05], [0.17, 0.07], [0.15, 0.1], [0.12, 0.13], [0.11, P * 0.5]], 0, 0, 0, shade(c, 0.95), 18)], 3);
    add([lathe([[0.11, 0], [0.105, P * 0.5 - 0.12], [0.13, P * 0.5 - 0.08], [0.16, P * 0.5 - 0.04], [0.17, P * 0.5], [0, P * 0.5 + 0.005]], 0, P * 0.5, 0, shade(c, 0.95), 18)], 2);
    const s = B / 0.75;
    add([lathe([[0.07 * s, 0], [0.09 * s, 0.05 * s], [0.13 * s, 0.1 * s], [0.18 * s, 0.2 * s], [0.19 * s, 0.27 * s], [0.12 * s, 0.32 * s], [0.06 * s, 0.34 * s], [0, 0.345 * s]], 0, P, 0, c, 16).scale(1, 1, 0.62)], 2);
    add([limb([0, P + 0.31 * s, 0], [0, P + 0.42 * s, 0.01 * s], 0.05 * s, 0.045 * s, c), ball(0.1 * s, 0, P + 0.52 * s, 0.01 * s, c, 0.88, 1.12, 1), ball(0.1 * s, 0, P + 0.57 * s, -0.02 * s, dark, 0.92, 0.75, 0.95), ball(0.018 * s, 0, P + 0.5 * s, 0.11 * s, c, 1, 1.4, 1), ball(0.022 * s, -0.09 * s, P + 0.52 * s, 0, c, 0.5, 1, 1), ball(0.022 * s, 0.09 * s, P + 0.52 * s, 0, c, 0.5, 1, 1)], 0.6);      // the neck, the head, the curls, the nose, the ears
  }
  return out;
}

feature({
  id: 'statuefall',

  init(k) {
    const marks = (k.plan.marks || []).filter(m => m.kind === 'statue');
    this.k = k; this.list = marks.map((m, i) => ({ i, m, x: m.x, y: m.y, z: m.z, yaw: Math.atan2(m.fx, m.fz), fx: m.fx, fz: m.fz, R: k.plan.byId[m.room], built: false, state: 'stand', th: 0, om: 0, s: 1, wob: 0 }));
    for (const S of this.list) {      // how fast it must be turning, upright, to get over its balance (so that a hit at TOPPLE_V just does it)
      const h = S.m.h, hc = h * HC, Ik = (h * h + 4 * E * E) / 3; S.hc = hc; S.Ik = Ik; S.wc = Math.sqrt(2 * GRAVITY * (Math.hypot(hc, E) - hc) / Ik);
    }
    this.bits = []; this.moving = 0; this.sndT = 0;
    if (!this.list.length) return;
    this.group = new THREE.Group(); this.group.name = 'statues'; k.group.add(this.group);
    const me = this;
    k.G.statues = { get list() { return me.list.map(S => ({ x: S.x, y: S.y, z: S.z, fx: S.fx, fz: S.fz, h: S.m.h, room: S.m.room, state: S.state, th: +S.th.toFixed(3) })); }, hit: (i, v, dir = 1) => me._hit(me.list[i], v, dir, k), reset: () => me.reset(k), get bits() { return me.bits.filter(b => b.S === me.list[0]).length; } };
  },
  _mat(k) { const M = k.G.museum && k.G.museum.fitMats; return this.mat || (this.mat = (M && M.matte) || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); },
  _build(S, k) {
    const mat = this._mat(k), g = S.g = new THREE.Group(); g.name = 'statue ' + S.m.room; g.position.set(S.x, S.y, S.z); g.rotation.y = S.yaw; this.group.add(g);
    const T = S.tip = new THREE.Group(); g.add(T);
    S.parts = pieces(S.m).map(p => { const mesh = new THREE.Mesh(p.geo, mat); mesh.position.copy(p.at); T.add(mesh); return { mesh, at: p.at.clone(), mass: p.mass, half: p.half }; });
    S.built = true; this._pose(S);
  },
  // Turned th about the bottom edge of its plinth on side s (+1, the front; -1, the back).
  _pose(S) { const T = S.tip; T.position.set(0, 0, S.s * E); T.rotation.x = S.s * S.th; for (const p of S.parts) { p.mesh.position.set(p.at.x, p.at.y, p.at.z - S.s * E); } if (S.wob) T.rotation.z = Math.sin(S.wob * 40) * S.wob * 0.03; else T.rotation.z = 0; },

  active(k) { return this.list.length > 0; },
  update(dt, k) {
    if (!(dt > 0)) return; dt = Math.min(dt, 0.05);
    const v = k.v, p = k.pos;
    for (const S of this.list) {
      const near = Math.abs(p.y - S.y) < 3.5 && Math.abs(p.x - S.x) < SEE && Math.abs(p.z - S.z) < SEE;
      if (!S.built) { if (near) this._build(S, k); else continue; }
      if (S.g.visible !== near) S.g.visible = near;
      if (S.state === 'stand' && near) this._toy(S, v, k);
      if (S.state === 'tip' || S.wob > 0) this._step(S, dt, k);
    }
    if (this.moving || this.bits.length) this._bits(dt, k);
  },

  // ---- the toy against it, standing ----
  _toy(S, v, k) {
    if (!v || v.ghost || k.G.held) return;
    const p = v.pos, fly = v.kind === 'drone', r = v.radius || 0.19, y0 = fly ? p.y - 0.12 : p.y, y1 = fly ? p.y + 0.12 : p.y + 0.24;
    if (y0 > S.y + S.m.h || y1 < S.y) return;
    const dx = p.x - S.x, dz = p.z - S.z, lx = dx * S.fz - dz * S.fx, lz = dx * S.fx + dz * S.fz;      // (across it, and out of its front)
    if (Math.abs(lx) > E + r || Math.abs(lz) > E + r) return;
    const cx = Math.max(-E, Math.min(E, lx)), cz = Math.max(-E, Math.min(E, lz));
    let nx = lx - cx, nz = lz - cz, d = Math.hypot(nx, nz);
    if (d >= r) return;
    if (d < 1e-4) { if (Math.abs(lx) > Math.abs(lz)) { nx = Math.sign(lx) || 1; nz = 0; } else { nx = 0; nz = Math.sign(lz) || 1; } d = 0; } else { nx /= d; nz /= d; }
    const wx = nx * S.fz + nz * S.fx, wz = -nx * S.fx + nz * S.fz, pen = r - d;      // (back to the world)
    p.x += wx * pen; p.z += wz * pen;
    const vn = v.vel.x * wx + v.vel.z * wz;
    if (vn < 0) {
      v.vel.x -= wx * vn * 1.2; v.vel.z -= wz * vn * 1.2;
      if (-vn > 0.3) this._hit(S, -vn * Math.abs(nz), -Math.sign(nz) || 1, k);
    }
    confine(k.plan, p, r, fly, null, true);
  },
  // Struck at speed `sp` (along its front-to-back), pushed towards side dir: it rocks, and hard enough goes over.
  _hit(S, sp, dir, k) {
    if (!S || S.state !== 'stand' && S.state !== 'tip') return false;
    if (!S.built) this._build(S, k);
    const w = sp * S.wc * 1.12 / TOPPLE_V;      // (a touch over what just gets it there: its turning dies away a little on the way)
    if (S.th > 0.002 && dir !== S.s) { S.om -= w; } else { if (S.th <= 0.002) S.s = dir; S.om += w; }
    S.state = 'tip'; S.wob = Math.max(S.wob, Math.min(0.5, sp * 0.15));
    this._knock(k, S, Math.min(1, sp / 4), 'rock');
    try { if (sp > TOPPLE_V && k.G.tm && k.G.tm.event) k.G.tm.event('statue', S.m.room); } catch { /* fine */ }
    return true;
  },
  // Rocking, or going over: its weight brings it back, or takes it on down.
  _step(S, dt, k) {
    if (S.wob > 0) S.wob = Math.max(0, S.wob - dt * 1.5);
    if (S.state === 'tip') {
      const n = 4, h = dt / n;
      for (let i = 0; i < n && S.state === 'tip'; i++) {
        S.om += GRAVITY * (S.hc * Math.sin(S.th) - E * Math.cos(S.th)) / S.Ik * h; S.om *= Math.exp(-0.25 * h); S.th += S.om * h;
        if (S.th <= 0) { if (S.om < -0.4) this._knock(k, S, Math.min(1, -S.om), 'rock'); S.th = 0; S.om = S.om < -0.25 ? -S.om * 0.2 : 0; if (!S.om) S.state = 'stand'; }
        else if (S.th > 0.25 && this._struck(S)) { this._break(S, k); return; }
      }
    }
    if (S.built) this._pose(S);
  },
  // Has its top met the floor, a wall, or whatever stands there?
  _struck(S) {
    if (S.th >= Math.PI / 2 - 0.02) return true;
    const P = this.k.plan, L = S.m.h, c = Math.cos(S.th), s = Math.sin(S.th), out = S.s * (E + L * s - E * c), y = S.y + L * c + E * s;      // (the top of it: out from its middle along its front, and how high)
    const tx = S.x + S.fx * out, tz = S.z + S.fz * out, R = S.R;
    if (R && (tx < R.x0 + 0.05 || tx > R.x1 - 0.05 || tz < R.z0 + 0.05 || tz > R.z1 - 0.05)) return true;
    if (y < groundAt(P, tx, tz, y + 0.05, 0.05) + 0.06) return true;
    const mx = S.x + S.fx * out * 0.6, mz = S.z + S.fz * out * 0.6, my = S.y + L * 0.6 * c;
    return s > 0.5 && (wallAt(P, tx, tz, y - 0.05, 0.05) || wallAt(P, mx, mz, my - 0.05, 0.05));
  },

  // ---- breaking ----
  _break(S, k) {
    S.state = 'broken'; S.g.updateMatrixWorld(true);
    const om = Math.max(1.5, S.om), r = rnd(hash(S.m.room + S.m.n + ':' + Math.round(k.G.t * 10))), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
    const fwd = new THREE.Vector3(S.fx * S.s, 0, S.fz * S.s), side = new THREE.Vector3(S.fz, 0, -S.fx), edge = new THREE.Vector3(S.x + S.fx * S.s * E, S.y, S.z + S.fz * S.s * E);
    const spin = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).multiplyScalar(om);      // (the way it was turning, as a world axis)
    for (const p of S.parts) {
      p.mesh.matrixWorld.decompose(pos, q, sc);
      const rel = pos.clone().sub(edge), vel = new THREE.Vector3().crossVectors(spin, rel);
      vel.multiplyScalar(0.45).addScaledVector(side, (r() - 0.5) * 1.0).addScaledVector(fwd, 0.15 + r() * 0.5); vel.y = Math.abs(vel.y) * 0.25 + 0.4 + r() * 1.0 / Math.max(0.6, p.mass);
      this.group.attach(p.mesh);
      this.bits.push(this._bit(S, p.mesh, p.half, p.mass, vel, new THREE.Vector3((r() - 0.5) * 8, (r() - 0.5) * 6, (r() - 0.5) * 8).add(spin.clone().multiplyScalar(0.5))));
    }
    // and the chips, from where it hit
    const mat = this._mat(k), at = edge.clone().addScaledVector(fwd, S.m.h * 0.6); at.y = S.y + 0.15;
    for (let i = 0; i < CHIPS; i++) {
      const s = 0.025 + r() * 0.04, g = chip(s, r, i % 3 ? S.m.col : shade(S.m.col, 0.8)); g.computeBoundingBox(); const mesh = new THREE.Mesh(g, mat);
      mesh.position.copy(at).addScaledVector(fwd, (r() - 0.3) * S.m.h * 0.7).addScaledVector(side, (r() - 0.5) * 0.4); mesh.rotation.set(r() * 6, r() * 6, r() * 6); this.group.add(mesh);
      const a = r() * Math.PI * 2, sp = 0.6 + r() * 1.6, vel = new THREE.Vector3(Math.cos(a) * sp, 0.8 + r() * 1.6, Math.sin(a) * sp).addScaledVector(fwd, 0.6);
      this.bits.push(this._bit(S, mesh, g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5), 0.1, vel, new THREE.Vector3((r() - 0.5) * 20, (r() - 0.5) * 20, (r() - 0.5) * 20)));
    }
    S.tip.visible = false;
    this._knock(k, S, 1, 'smash');
  },
  _bit(S, mesh, half, mass, vel, w) { this.moving++; return { S, mesh, half, mass, v: vel, w, rest: false, t: 0, rad: Math.max(0.04, Math.min(0.3, Math.max(half.x, half.z) * 0.9)) }; },
  _bits(dt, k) {
    const P = k.plan, v = k.v, n = 2, h = dt / n, qd = this._qd || (this._qd = new THREE.Quaternion()), ax = this._ax || (this._ax = new THREE.Vector3()), m3 = this._m3 || (this._m3 = new THREE.Matrix4()), dn = new THREE.Vector3(0, -1, 0);
    // the toy against them: shoved aside, sent skidding
    if (v && !v.ghost) {
      const p = v.pos, r = v.radius || 0.19;
      for (const b of this.bits) {
        const o = b.mesh.position; if (!b.S.g.visible) continue;
        const dx = o.x - p.x, dz = o.z - p.z, rr = b.rad + r; if (dx > rr || dx < -rr || dz > rr || dz < -rr || o.y > p.y + 0.4 || o.y < p.y - 0.3) continue;
        const d = Math.hypot(dx, dz); if (d >= rr) continue;
        const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, into = v.vel.x * nx + v.vel.z * nz;
        o.x += nx * (rr - d); o.z += nz * (rr - d);
        if (into > 0.2) {
          const give = 1.4 / (0.4 + b.mass); b.v.set(nx * into * give + v.vel.x * 0.2, Math.min(1.5, 0.3 + into * 0.2) / Math.max(0.5, b.mass), nz * into * give + v.vel.z * 0.2);
          b.w.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 8).multiplyScalar(1 / Math.max(0.5, b.mass));
          if (b.rest) { b.rest = false; this.moving++; } b.t = 0;
          if (b.mass > 1) { v.vel.x -= nx * into * 0.3; v.vel.z -= nz * into * 0.3; }
          if (into > 1.5) this._knock(k, b.S, Math.min(1, into / 5), 'chip');
        }
      }
    }
    if (!this.moving) return;
    for (const b of this.bits) {
      if (b.rest) continue;
      const o = b.mesh.position, R = b.S.R;
      for (let s = 0; s < n; s++) {
        b.v.y -= GRAVITY * h;
        const px = o.x, pz = o.z; o.x += b.v.x * h; o.z += b.v.z * h; o.y += b.v.y * h;
        if (R) { if (o.x < R.x0 + b.rad) { o.x = R.x0 + b.rad; b.v.x = Math.abs(b.v.x) * 0.3; } if (o.x > R.x1 - b.rad) { o.x = R.x1 - b.rad; b.v.x = -Math.abs(b.v.x) * 0.3; } if (o.z < R.z0 + b.rad) { o.z = R.z0 + b.rad; b.v.z = Math.abs(b.v.z) * 0.3; } if (o.z > R.z1 - b.rad) { o.z = R.z1 - b.rad; b.v.z = -Math.abs(b.v.z) * 0.3; } }
        if (wallAt(P, o.x, o.z, o.y - 0.02, 0.1)) { o.x = px; o.z = pz; b.v.x *= -0.25; b.v.z *= -0.25; }      // (off whatever stands there)
        const w = b.w, wl = w.length(); if (wl > 1e-4) { qd.setFromAxisAngle(ax.copy(w).divideScalar(wl), wl * h); b.mesh.quaternion.premultiply(qd); }
        // how far it reaches below its middle, turned as it is
        m3.makeRotationFromQuaternion(b.mesh.quaternion); const e = m3.elements, ey = Math.abs(e[1]) * b.half.x + Math.abs(e[5]) * b.half.y + Math.abs(e[9]) * b.half.z;
        const g = groundAt(P, o.x, o.z, o.y - ey + 0.15, 0.2);
        if (o.y - ey <= g) {
          o.y = g + ey;
          if (b.v.y < -1.2) { if (b.mass > 0.3) this._knock(k, b.S, Math.min(1, -b.v.y / 5), 'chip'); b.v.y *= -0.22; b.w.multiplyScalar(0.5); }
          else b.v.y = 0;
          const f = Math.exp(-(b.mass > 1 ? 7 : 5) * h); b.v.x *= f; b.v.z *= f; b.w.multiplyScalar(Math.exp(-5 * h));
          // over onto whichever face is nearest down
          let best = null, bd = -2; for (const [i, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const a = ax.set(e[i * 4] * sg, e[i * 4 + 1] * sg, e[i * 4 + 2] * sg), dd = a.dot(dn); if (dd > bd) { bd = dd; best = [i, sg]; } }
          ax.set(e[best[0] * 4] * best[1], e[best[0] * 4 + 1] * best[1], e[best[0] * 4 + 2] * best[1]); qd.setFromUnitVectors(ax, dn);
          b.mesh.quaternion.premultiply(qd.slerp(this._q0 || (this._q0 = new THREE.Quaternion()), 1 - Math.min(1, 6 * h)));
        }
      }
      b.t += dt;
      if ((b.v.y === 0 && Math.hypot(b.v.x, b.v.z) < 0.05 && b.w.length() < 0.3) || b.t > 6) { b.rest = true; b.v.set(0, 0, 0); b.w.set(0, 0, 0); this.moving--; }
    }
  },

  // ---- sounds: a clunk on its plinth as it rocks; plaster and terracotta going to pieces ----
  _knock(k, S, f, kind) {
    const s = k.synth, p = k.pos; if (!s || !p) return;
    const t = k.G.t || 0; if (kind !== 'smash' && t - this.sndT < 0.06) return; this.sndT = t;
    const g = Math.max(0, 1 - Math.hypot(p.x - S.x, p.z - S.z) / 24) * (0.35 + 0.65 * f); if (g <= 0.02) return;
    if (kind === 'rock') { s.note(130 + Math.random() * 30, 0.09, { type: 'triangle', vol: 0.035 * g, to: 90 }); s.noise(0.05, { vol: 0.03 * g, lp: 900 }); }
    else if (kind === 'chip') { s.noise(0.05, { vol: 0.04 * g, lp: 2400 }); s.note(900 + Math.random() * 700, 0.05, { type: 'triangle', vol: 0.012 * g }); }
    else {
      s.note(78, 0.35, { type: 'sine', vol: 0.12 * g, to: 42 }); s.noise(0.45, { vol: 0.13 * g, lp: 1300 });
      for (let i = 0; i < 7; i++) { s.noise(0.06, { vol: 0.05 * g, lp: 3800, at: 0.04 + i * 0.05 + Math.random() * 0.03 }); s.note(1400 + Math.random() * 2600, 0.07, { type: 'triangle', vol: 0.014 * g, at: 0.03 + i * 0.045 }); }
    }
  },

  spots() { return (this.list || []).map((S, i) => ({ kind: 'thing', id: 'statue-' + i, name: 'A statue in its crating frame', x: S.x + S.fx * 1.2, y: S.y, z: S.z + S.fz * 1.2 })); },
  // A new night, a new game: every statue back on its plinth, whole, and the pieces swept up.
  reset() {
    for (const b of this.bits) { b.mesh.removeFromParent(); if (!b.S.parts.some(p => p.mesh === b.mesh)) b.mesh.geometry.dispose(); }
    this.bits.length = 0; this.moving = 0;
    for (const S of this.list) {
      S.state = 'stand'; S.th = 0; S.om = 0; S.s = 1; S.wob = 0;
      if (!S.built) continue;
      for (const p of S.parts) { S.tip.add(p.mesh); p.mesh.quaternion.identity(); }
      S.tip.visible = true; this._pose(S);
    }
  },
  fresh() { this.reset(); },
});
