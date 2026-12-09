// The orange track: a toy race track the length of the Railway-side range, and a ride round it. (The owner, 2026-12-08:
// "an entire super cool orange track trick show, with sides that bounce you off keeping you in the track and a wheel that
// spins that makes your car go extra fast, with loops, upside down pretzel twists, jumps through boxes you explode into
// the room, jump through panes of glass you break, raised corners for speed ... a really cool track any 7 year old would
// think was awesome. You should obviously go through some type of chrome skull sculpture.")
//
// Where it runs and the shape of every piece: src/toytrackplan.js. The room's fit-out is dealt and not built (src/furnish.js),
// so the course has the room to itself; the room is dressed for it (src/toytrackroom.js: paint, strip lights, banners,
// bunting, grandstands, a pit), and its working lights come on by themselves the first time the toy comes to it.
//
// Pull up to the start gate, E: the toy sits on the line, three beeps and it is away. On the track it runs on a rail, as
// on the park's loop (src/vehicles.js _loop): one number for how far round it is, one for how far across the lane, and its
// speed. The throttle pushes it, gravity pulls it back up the climbs, the steering moves it across the lane, and a rail it
// hits bounces it back in. Three boosters (a spinning tyre each side of the track) fire it on faster than it can drive.
// Round the loop and through the pretzel (a roll one way, then back the other) it stays on as long as it is going fast
// enough to be pressed to the track: too slow at the top and it drops off. Off a kicker it is in the air, and comes down
// on the track if it flies far enough, through a stack of cardboard boxes (they burst all over the room) and a pane of
// glass (it shatters); then the chrome skull, in at its mouth and out under the back of its head. Every lap through the
// gate is timed; the boxes and the glass are back for the next one. E again, and it is off beside the track.
//
// Drawn cheaply: the track is one mesh, everything that holds it up one more per material (k.parts), the skull one mesh
// (an SDF meshed here once, skullGeometry below), the boxes, the boosters' wheels and the glass's shards an instanced mesh each. Built a few
// milliseconds a frame when the toy first comes near the room (a phone never builds what is never visited), and only
// drawn while the toy is in it or at its doors. What is solid of it goes into plan.obstacles once everything dealt round
// the building has been dealt (plan.stripped), so nothing anywhere is dealt differently for it.

import * as THREE from 'three';
import { feature } from './features.js';
import { LOWMEM } from './budget.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildCourse, TRACK_ROOM, LANE, RAIL_H, RAIL_W, DECK } from './toytrackplan.js';
import { dressRoom } from './toytrackroom.js';

const VMAX = 10.5;            // flat out on the throttle (m/s)
const BOOST = 15.5;           // what a booster fires it on at
const CAR_HALF = 0.13;        // half the toy's width: how far across the lane it can go
const COUNT = 1.8;            // the countdown (s)
const BOX = 0.36;             // a cardboard box
const DOORS = ['B1-north', 'B1-24'];

const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
const rnd = (() => { let a = 20261208; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();

// ------------------------------------------------------------------ pictures

function canvasTex(w, h, draw, repeat = false) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// What the chrome reflects: the room round it (src/toytrackroom.js: a white ceiling and its strip lights, blue walls hung
// with banners, the yellow dado and its chequered band, the pale floor), and the orange track all round.
function showEnv() {
  const t = canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h * 0.34); g.addColorStop(0, '#5a606c'); g.addColorStop(1, '#3a4250');
    c.fillStyle = g; c.fillRect(0, 0, w, h * 0.34);
    const lamp = (x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 10; i++) { lamp(50 + i * 102, 70 + (i % 2) * 30, 54, 'rgba(255,248,236,0.9)'); lamp(50 + i * 102, 70 + (i % 2) * 30, 14, '#ffffff'); c.fillStyle = '#ffffff'; c.fillRect(30 + i * 102, 150, 44, 5); }
    const wall = c.createLinearGradient(0, h * 0.34, 0, h * 0.55); wall.addColorStop(0, '#2a5aa8'); wall.addColorStop(1, '#0e3478');
    c.fillStyle = wall; c.fillRect(0, h * 0.34, w, h * 0.21);
    const pen = ['#e0261c', '#ffc21a', '#1f6fe0', '#1fae4a', '#f4f4f0', '#ff6a10'];
    for (let i = 0; i < 64; i++) { c.fillStyle = pen[i % 6]; c.beginPath(); c.moveTo(i * 16, h * 0.345); c.lineTo(i * 16 + 12, h * 0.345); c.lineTo(i * 16 + 6, h * 0.345 + 12); c.fill(); }
    for (let i = 0; i < 7; i++) { c.fillStyle = ['#e0261c', '#141414', '#1fae4a', '#ffc21a'][i % 4]; c.fillRect(40 + i * 150, h * 0.42, 70, 34); }
    c.fillStyle = '#ffc21a'; c.fillRect(0, h * 0.55, w, h * 0.07);
    for (let i = 0; i < 128; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#141414' : '#f4f4f0'; c.fillRect(i * 8, h * 0.55 + j * 6, 8, 6); }
    for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#e0261c'; c.fillRect(i * 32, h * 0.62, 32, 8); }
    const fl = c.createLinearGradient(0, h * 0.63, 0, h); fl.addColorStop(0, '#202228'); fl.addColorStop(0.35, '#6a7078'); fl.addColorStop(1, '#8a9098');
    c.fillStyle = fl; c.fillRect(0, h * 0.63, w, h * 0.37);
    c.fillStyle = '#ff6a10'; c.fillRect(0, h * 0.6, w, 16); c.fillStyle = '#ffb060'; c.fillRect(0, h * 0.6, w, 4);      // the track, all round
    c.fillStyle = '#ff7a20'; for (let i = 0; i < 6; i++) c.fillRect(i * 180 + 30, h * 0.5 + (i % 3) * 14, 110, 8);
    c.fillStyle = '#1a1a20'; c.fillRect(0, h * 0.63, w, 3);
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}
const cardboard = () => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#c38d52'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${90 + rnd() * 60},${60 + rnd() * 30},20,${0.05 + rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
  c.fillStyle = '#ddb57c'; c.fillRect(0, h * 0.44, w, h * 0.12);                                                  // tape
  c.strokeStyle = 'rgba(60,35,15,.8)'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6);
  c.fillStyle = '#2a1a0e'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('THIS WAY UP', w / 2, h * 0.3);
  for (const x of [w * 0.3, w * 0.7]) { c.beginPath(); c.moveTo(x, h * 0.66); c.lineTo(x - 18, h * 0.8); c.lineTo(x - 6, h * 0.8); c.lineTo(x - 6, h * 0.92); c.lineTo(x + 6, h * 0.92); c.lineTo(x + 6, h * 0.8); c.lineTo(x + 18, h * 0.8); c.closePath(); c.fill(); }
});
const checks = () => canvasTex(64, 64, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; c.fillRect(i * 16, j * 16, 16, 16); } }, true);
const banner = (text) => canvasTex(512, 128, (c, w, h) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; c.fillRect(i * 16, j * 16, 16, 16); c.fillRect(i * 16, h - 32 + j * 16, 16, 16); }
  c.fillStyle = '#e0261c'; c.fillRect(0, 32, w, h - 64);
  c.fillStyle = '#fff'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2);
});
const chevrons = () => canvasTex(128, 128, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.fillStyle = '#ffd21a';
  for (const y of [8, 50, 92]) { c.beginPath(); c.moveTo(14, y + 30); c.lineTo(64, y); c.lineTo(114, y + 30); c.lineTo(114, y + 44); c.lineTo(64, y + 14); c.lineTo(14, y + 44); c.closePath(); c.fill(); }
});

// ------------------------------------------------------------------ the skull

// A skull, as a distance field: x across, y up, z the way it faces; about a unit high, chin at 0. The mouth is a tunnel
// right through it (|x| < 0.19, y 0.10-0.30), for the track; teeth hang into it, above the deck and either side of it.
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + c * c), a2 = a / rx, b2 = b / ry, c2 = c / rz, k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r) => { const px = x - ax, py = y - ay, pz = z - az, qx = bx - ax, qy = by - ay, qz = bz - az, h = Math.max(0, Math.min(1, (px * qx + py * qy + pz * qz) / (qx * qx + qy * qy + qz * qz))); return Math.hypot(px - qx * h, py - qy * h, pz - qz * h) - r; };
const sph = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
const rbox = (x, y, z, cx, cy, cz, hx, hy, hz, r) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const UPPER = [0.024, 0.072, 0.12, 0.165], LOWER = [0.172, 0.215, 0.255];
export function skullSDF(x0, y, z) {
  const x = Math.abs(x0);
  let d = ell(x, y, z, 0, 0.62, -0.08, 0.40, 0.38, 0.47);                                   // the cranium
  const face = ell(x, y, z, 0, 0.45, 0.15, 0.33, 0.31, 0.31);
  if (d > 0.16 && face > 0.16 && y > 0.32) return Math.min(d, face);                         // (well clear of it: near enough)
  d = smin(d, face, 0.08);
  d = smin(d, ell(x, y, z, 0, 0.27, 0.24, 0.22, 0.15, 0.21), 0.06);                         // the upper jaw
  d = smin(d, ell(x, y, z, 0.27, 0.37, 0.17, 0.11, 0.075, 0.16), 0.05);                     // a cheekbone
  d = smin(d, cap(x, y, z, 0, 0.545, 0.36, 0.27, 0.53, 0.30, 0.05), 0.05);                  // the brow
  let m = ell(x, y, z, 0, 0.05, 0.25, 0.17, 0.07, 0.13);                                    // the jaw: chin, body, the upright at the back
  m = smin(m, cap(x, y, z, 0.12, 0.05, 0.24, 0.27, 0.07, 0.04, 0.065), 0.04);
  m = smin(m, cap(x, y, z, 0.285, 0.06, 0.03, 0.30, 0.30, -0.04, 0.06), 0.04);
  d = smin(d, m, 0.03);
  d = smax(d, -sph(x, y, z, 0.155, 0.44, 0.40, 0.105), 0.03);                               // the eyes
  d = smax(d, -ell(x, y, z, 0, 0.31, 0.46, 0.05, 0.08, 0.12), 0.02);                        // the nose
  d = smax(d, -ell(x, y, z, 0.37, 0.52, 0.0, 0.06, 0.12, 0.16), 0.04);                      // the temple
  d = smax(d, -rbox(x, y, z, 0, 0.2, 0, 0.19, 0.10, 1.0, 0.03), 0.02);                     // the mouth, right through
  for (const xi of UPPER) d = Math.min(d, rbox(x, y, z, xi, 0.268, 0.43 - 1.6 * xi * xi, 0.021, 0.038, 0.022, 0.012));
  for (const xi of LOWER) d = Math.min(d, rbox(x, y, z, xi, 0.125, 0.39 - 1.6 * xi * xi, 0.019, 0.03, 0.02, 0.01));
  return d;
}
// The skull meshed (surface nets over a grid of cell h), a few slabs at a time: yields while it works, returns the geometry.
export function* skullGeometry(h) {
  const X0 = -0.47, Y0 = -0.06, Z0 = -0.6, nx = Math.ceil(0.94 / h) + 1, ny = Math.ceil(1.11 / h) + 1, nz = Math.ceil(1.19 / h) + 1;
  const F = new Float32Array(nx * ny * nz), gi = (i, j, k) => (i * ny + j) * nz + k;
  for (let i = 0; i < nx; i++) { const x = X0 + i * h; for (let j = 0; j < ny; j++) { const y = Y0 + j * h; for (let k = 0; k < nz; k++) F[gi(i, j, k)] = skullSDF(x, y, Z0 + k * h); } if (i % 3 === 2) yield; }
  const cx = nx - 1, cy = ny - 1, cz = nz - 1, ci = (i, j, k) => (i * cy + j) * cz + k, vid = new Int32Array(cx * cy * cz).fill(-1);
  const pos = [], nor = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8), co = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]];
  // the gradient at a grid point (central differences, one-sided at the edges)
  const grad = (i, j, k, o) => { const a = F[gi(Math.min(cx, i + 1), j, k)] - F[gi(Math.max(0, i - 1), j, k)], b = F[gi(i, Math.min(cy, j + 1), k)] - F[gi(i, Math.max(0, j - 1), k)], c = F[gi(i, j, Math.min(cz, k + 1))] - F[gi(i, j, Math.max(0, k - 1))]; o[0] = a; o[1] = b; o[2] = c; };
  const gq = [0, 0, 0];
  let nv = 0;
  for (let i = 0; i < cx; i++) {
    for (let j = 0; j < cy; j++) for (let k = 0; k < cz; k++) {
      let mask = 0; for (let q = 0; q < 8; q++) { const v = F[gi(i + co[q][0], j + co[q][1], k + co[q][2])]; cv[q] = v; if (v < 0) mask |= 1 << q; }
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) { const va = cv[a], vb = cv[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb); sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++; }
      sx /= n; sy /= n; sz /= n;
      pos.push(X0 + (i + sx) * h, Y0 + (j + sy) * h, Z0 + (k + sz) * h);
      // the normal: the field's gradient, blended from the cell's corners
      let gx = 0, gy = 0, gz = 0; for (let q = 0; q < 8; q++) { const w = (co[q][0] ? sx : 1 - sx) * (co[q][1] ? sy : 1 - sy) * (co[q][2] ? sz : 1 - sz); grad(i + co[q][0], j + co[q][1], k + co[q][2], gq); gx += gq[0] * w; gy += gq[1] * w; gz += gq[2] * w; }
      const l = Math.hypot(gx, gy, gz) || 1; nor.push(gx / l, gy / l, gz / l);
      vid[ci(i, j, k)] = nv++;
    }
    if (i % 6 === 5) yield;
  }
  const idx = [];
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; idx.push(a, b, c, a, c, d); };
  // (an edge the surface crosses: a quad of the four cells round it; none at the grid's own edge, where it is all outside)
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
      const a = F[gi(i, j, k)] < 0, iin = i > 0 && i < cx, jin = j > 0 && j < cy, kin = k > 0 && k < cz;
      if (i < cx && jin && kin && a !== (F[gi(i + 1, j, k)] < 0)) quad(vid[ci(i, j - 1, k - 1)], vid[ci(i, j, k - 1)], vid[ci(i, j, k)], vid[ci(i, j - 1, k)]);
      if (j < cy && iin && kin && a !== (F[gi(i, j + 1, k)] < 0)) quad(vid[ci(i - 1, j, k - 1)], vid[ci(i - 1, j, k)], vid[ci(i, j, k)], vid[ci(i, j, k - 1)]);
      if (k < cz && iin && jin && a !== (F[gi(i, j, k + 1)] < 0)) quad(vid[ci(i - 1, j - 1, k)], vid[ci(i, j - 1, k)], vid[ci(i, j, k)], vid[ci(i - 1, j, k)]);
    }
    if (i % 8 === 7) yield;
  }
  // every face turned out, by the field's own gradient
  for (let t = 0; t < idx.length; t += 3) {
    const A = idx[t] * 3, B = idx[t + 1] * 3, C = idx[t + 2] * 3;
    const ux = pos[B] - pos[A], uy = pos[B + 1] - pos[A + 1], uz = pos[B + 2] - pos[A + 2], vx = pos[C] - pos[A], vy = pos[C + 1] - pos[A + 1], vz = pos[C + 2] - pos[A + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    if (fx * (nor[A] + nor[B] + nor[C]) + fy * (nor[A + 1] + nor[B + 1] + nor[C + 1]) + fz * (nor[A + 2] + nor[B + 2] + nor[C + 2]) < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

// ------------------------------------------------------------------ the feature

feature({
  id: 'toytrack',

  init(k) {
    this.k = k; this.R = k.plan.byId[TRACK_ROOM];
    if (!this.R) { this.off = true; return; }
    const C = this.C = buildCourse(), m = C.marks, P = C.p, B = C.b;
    this.g = new THREE.Group(); this.g.name = 'toytrack'; this.g.visible = false; k.group.add(this.g);
    this.S = null; this.t = 0; this.solids = []; this.ready = false; this.built = false;
    // the gaps (each one's first sample, last, and the first of the track after it)
    this.gaps = []; for (let i = 0; i < C.n; i++) if (C.gap[i] && !C.gap[(i - 1 + C.n) % C.n]) { let j = i; while (C.gap[(j + 1) % C.n]) j = (j + 1) % C.n; this.gaps.push({ a: i, b: j, land: (j + 1) % C.n }); }
    // where to pull up to race: beside the gate on the side away from the middle of the room
    const gi = m.gate.i * 3; this.spot = { x: P[gi] + B[gi] * (LANE + 0.9), y: this.R.y, z: P[gi + 2] + B[gi + 2] * (LANE + 0.9) };
    this.timer = k.timer({ id: 'toytrack', name: 'Orange track' });
    this.ride = (dt, inp) => this._ride(dt, inp); this.ride._k = k;      // (so that if this feature breaks, features.js takes the toy back)
    this.fr = { p: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3() };
    this.cam = new THREE.Vector3(); this.camLook = new THREE.Vector3(); this.camMode = '';
  },
  active(k) { return !this.off && (!!this.S || k.inRoom(TRACK_ROOM, 32)); },

  update(dt, k) {
    this.t += dt;
    if (!this.built && !this.building) this.building = this._build(k);
    if (this.building) {
      for (const t0 = performance.now(); performance.now() - t0 < (LOWMEM ? 4 : 6);) { const r = this.building.next(); if (r.done) { this.building = null; this.built = true; this._done(k); break; } }
    }
    if (this.built && !this.solid && k.plan.stripped) this._solidify(k);
    const near = !!this.S || k.inRoom(TRACK_ROOM, 1.5) || (k.inRoom(DOORS, 0) && k.inRoom(TRACK_ROOM, 14));      // (B1-north is a long corridor: only its end by the doorway)
    this.g.visible = this.ready && near;
    if (!this.ready || !near) return;
    // (no line on coming in: the track is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    // The room's working lights (src/lights.js) come on by themselves, as a gallery wakes, unless its switch has been thrown
    // this game (switched off, it stays off); and what dresses the room shows by them.
    const st = k.museum.rooms[TRACK_ROOM], L = k.G.lights;
    if (st && st.sw === undefined && L && L.active && L.set) L.set(TRACK_ROOM, true);
    if (st && this.room && st.work !== this.lv) { this.lv = st.work; this.room.level(st.work); this.mats.track.emissiveIntensity = 0.16 + 0.26 * st.work; }
    // the boosters' tyres turn, the skull's eyes glow, what was knocked flying flies
    this._spin(this.wheelA = (this.wheelA + dt * 34) % (Math.PI * 2));
    const flash = Math.max(0, (this.eyeFlash || 0) - this.t);
    this.eyeMat.color.setRGB(1, 0.12 + flash * 0.8, 0.06 + flash * 0.6).multiplyScalar(0.85 + 0.25 * Math.sin(this.t * 3.2) + flash * 0.7);
    this._boxes(dt, k); this._shards(dt); this.puffs.update(dt);
    if (this.chomp && this.t > this.chomp) { this.chomp = 0; k.synth.note(85, 0.35, { type: 'sawtooth', vol: 0.06, to: 45 }); k.synth.noise(0.15, { vol: 0.05, lp: 500, at: 0.04 }); }
    if (this.S) this._cam(dt, k);
    if (this.lights) this._lights();
  },

  near(v, k) {
    if (this.off || !this.ready) return null;
    if (this.S) return { verb: 'OFF', hint: '', act: () => this._off('') };
    if (k.G.racing || v.kind !== 'car' || v.trailer || !k.close(this.spot, 1.6, 1.2)) return null;      // (a car: not the drone, nor anything towing)
    return { verb: 'RACE', hint: 'E to race.', act: () => this._on() };
  },
  reset(k) { if (this.S) this._off(''); if (this.ready) { this._restack(false); this._reglaze(false); } },

  // ============================================================ building it

  *_build(k) {
    const C = this.C, mk = C.marks, P = C.p, T = C.t, N = C.nrm, B = C.b;
    this.env = showEnv();
    const M = this.mats = {
      track: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, emissive: 0xff5000, emissiveIntensity: 0.16 }),
      post: new THREE.MeshStandardMaterial({ color: 0x2c6fe8, roughness: 0.4, emissive: 0x102a66, emissiveIntensity: 0.5 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xffcc14, roughness: 0.4, emissive: 0x664a00, emissiveIntensity: 0.5 }),
      black: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.75 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8ccd4, roughness: 0.3, metalness: 0.8, envMap: this.env, envMapIntensity: 1.1 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.07, metalness: 1, envMap: this.env, envMapIntensity: 2.0 }),
      checks: new THREE.MeshStandardMaterial({ map: checks(), roughness: 0.5, emissive: 0x222222, emissiveIntensity: 0.4 }),
      table: new THREE.MeshStandardMaterial({ color: 0xffcc14, roughness: 0.45, emissive: 0x664a00, emissiveIntensity: 0.5 }),
    };
    M.checks.map.repeat.set(1, 6);
    // ---- the track
    this.g.add(this._trackMesh(M.track)); yield;
    // ---- what holds it up
    const parts = k.parts(), solids = this.solids;
    const box = (x0, x1, y0, y1, z0, z1) => solids.push({ x0, x1, y0, y1, z0, z1 });
    const rod = (a, b, r, mat, solid = true) => {
      const d = tmp.subVectors(b, a), L = d.length(); if (L < 1e-3) return;
      const geo = new THREE.CylinderGeometry(r, r, L, 10);
      Q.setFromUnitVectors(tmp2.set(0, 1, 0), d.normalize()); M4.compose(tmp2.addVectors(a, b).multiplyScalar(0.5), Q, new THREE.Vector3(1, 1, 1));
      parts.add(geo, mat, M4.clone());
      if (solid && Math.min(a.y, b.y) < 1.2) box(Math.min(a.x, b.x) - r - 0.03, Math.max(a.x, b.x) + r + 0.03, 0, Math.max(a.y, b.y), Math.min(a.z, b.z) - r - 0.03, Math.max(a.z, b.z) + r + 0.03);
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), at = (i, d, n) => V(P[i * 3] + B[i * 3] * d + N[i * 3] * n, P[i * 3 + 1] + B[i * 3 + 1] * d + N[i * 3 + 1] * n, P[i * 3 + 2] + B[i * 3 + 2] * d + N[i * 3 + 2] * n);
    // (x across to the left, n x t: so x, n, t turn the right way round, and a box set on it is not drawn inside out)
    const frameAt = (i, pos) => { M4.makeBasis(V(-B[i * 3], -B[i * 3 + 1], -B[i * 3 + 2]), V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), V(T[i * 3], T[i * 3 + 1], T[i * 3 + 2])); M4.setPosition(pos); return M4.clone(); };
    // stands under every raised straight and corner: a post at each edge, a clamp across under the deck
    let lastS = -9;
    for (let i = 0; i < C.n; i++) {
      if (C.gap[i] || C.tag[i] === 'loop' || C.tag[i] === 'roll' || C.tag[i] === 'skull' || N[i * 3 + 1] < 0.7 || P[i * 3 + 1] < 0.45) continue;
      if (C.s[i] - lastS < 1.6) continue; lastS = C.s[i];
      const e = LANE + RAIL_W + 0.05;
      for (const sd of [-1, 1]) { const top = at(i, sd * e, -DECK - 0.03); rod(V(top.x, 0, top.z), top, 0.035, M.post); parts.add(new THREE.BoxGeometry(0.2, 0.03, 0.2), M.post, top.x, 0.015, top.z); }
      parts.add(new THREE.BoxGeometry(2 * e + 0.1, 0.05, 0.09), M.post, frameAt(i, at(i, 0, -DECK - 0.03)));
    }
    yield;
    // the loop: hung from one post on the far side of it from the middle of the room (the side the camera watches it from),
    // an arm out over its top (which is over where it goes in and comes out, 0.9 to the left: the post clear of both)
    {
      const i0 = mk.loopIn.i, li = Math.round((mk.loopIn.i + mk.loopOut.i) / 2), top = at(li, 0, 0), lf = V(-B[i0 * 3], 0, -B[i0 * 3 + 2]);
      const a = V(top.x - lf.x * 1.25, 0, top.z - lf.z * 1.25), b = V(top.x, 0, top.z), y = top.y + DECK + 0.06;
      rod(a, V(a.x, y, a.z), 0.05, M.post); rod(V(a.x, y, a.z), V(b.x, y, b.z), 0.04, M.post);
      parts.add(new THREE.BoxGeometry(0.16, 0.08, 0.5), M.post, frameAt(li, at(li, 0, -DECK - 0.04)));
    }
    // the pretzel: rings round it, each on two legs (round its axis, which is along the way in, 0.6 over the deck; the
    // last short of the skull's teeth)
    {
      const a = mk.pretzel.i, b = mk.pretzelOut.i, f = V(T[a * 3], 0, T[a * 3 + 2]).normalize(), y = P[a * 3 + 1] + 0.6;
      const len = (P[b * 3] - P[a * 3]) * f.x + (P[b * 3 + 2] - P[a * 3 + 2]) * f.z;
      for (const u of [0.02, 0.26, 0.5, 0.74, 0.93]) {
        const c = V(P[a * 3] + f.x * len * u, y, P[a * 3 + 2] + f.z * len * u);
        const ring = new THREE.TorusGeometry(0.86, 0.035, 8, 40); Q.setFromUnitVectors(V(0, 0, 1), f); M4.compose(c, Q, V(1, 1, 1)); parts.add(ring, M.post, M4.clone());
        const side = V(f.z, 0, -f.x);
        for (const sd of [-1, 1]) rod(V(c.x + side.x * sd * 0.75, 0, c.z + side.z * sd * 0.75), V(c.x + side.x * sd * 0.42, y - 0.75, c.z + side.z * sd * 0.42), 0.04, M.post);
      }
    }
    yield;
    // ---- the boosters: a tyre each side, spinning, in a yellow housing; arrows on the deck. (The six wheels are one
    // instanced mesh, the arrows go in with the stands: two draws for all of it.)
    {
      const tint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let q = 0; q < n; q++) a.set([c.r, c.g, c.b], q * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
      const bits = [tint(new THREE.TorusGeometry(0.15, 0.065, 10, 24).rotateX(Math.PI / 2), 0x18181a), tint(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16), 0xd8dce4)];
      for (let q = 0; q < 3; q++) bits.push(tint(new THREE.BoxGeometry(0.03, 0.12, 0.05).translate(Math.cos(q * 2.09) * 0.21, 0, Math.sin(q * 2.09) * 0.21), 0xffcc14));
      const wheel = mergeGeometries(bits); for (const g of bits) g.dispose();
      const bases = [];
      for (const bo of mk.boosters) {
        const i = bo.i, nv = V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]);
        for (const sd of [-1, 1]) {
          bases.push({ m: new THREE.Matrix4().compose(at(i, sd * (LANE + RAIL_W + 0.2), 0.11), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), nv), V(1, 1, 1)), dir: sd });
          const base = at(i, sd * (LANE + RAIL_W + 0.2), 0.0);
          parts.add(new THREE.BoxGeometry(0.46, 0.06, 0.5), M.yellow, frameAt(i, base));
          if (base.y < 1) box(base.x - 0.28, base.x + 0.28, 0, base.y + 0.2, base.z - 0.28, base.z + 0.28);
        }
        M4.makeBasis(V(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]), V(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]), nv); M4.setPosition(at(i, 0, 0.006));
        parts.add(new THREE.PlaneGeometry(0.7, 0.9), this.arrowMat || (this.arrowMat = new THREE.MeshBasicMaterial({ map: chevrons(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), M4.clone());
      }
      this.wheels = new THREE.InstancedMesh(wheel, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2 }), bases.length);
      this.wheels.frustumCulled = false; this.wheels.bases = bases; this.wheelA = 0; this.g.add(this.wheels); this._spin(0);
    }
    // ---- the start gate: chequered posts, a banner, three lights
    {
      const i = mk.gate.i, e = LANE + 0.35, h = 1.45;
      for (const sd of [-1, 1]) { const p = at(i, sd * e, 0); parts.add(new THREE.BoxGeometry(0.12, h + 0.06, 0.12), M.checks, p.x, p.y + h / 2, p.z); box(p.x - 0.09, p.x + 0.09, 0, p.y + h, p.z - 0.09, p.z + 0.09); }
      const c = at(i, 0, h), bm = new THREE.MeshStandardMaterial({ map: banner('START'), roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.55 }); bm.emissiveMap = bm.map;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2 * e + 0.12, 0.34, 0.06), [M.checks, M.checks, M.checks, M.checks, bm, bm]); bar.position.copy(c); bar.quaternion.setFromRotationMatrix(frameAt(i, c)); this.g.add(bar);
      this.lights = [];
      for (let q = 0; q < 3; q++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: 0x331111 })); l.position.copy(at(i, (q - 1) * 0.2, h + 0.24)); this.g.add(l); this.lights.push(l); }
    }
    yield;
    // ---- the boxes on their table, in the air over the first jump
    {
      const gp = this.gaps.find(q => q.a === mk.boxGap.i) || this.gaps[0], mid = Math.round((gp.a + gp.b) / 2), c = at(mid, 0, 0), top = 1.4;
      const f = V(T[mid * 3], 0, T[mid * 3 + 2]).normalize(), side = V(f.z, 0, -f.x);
      const legs = [[-0.6, -0.22], [0.6, -0.22], [-0.6, 0.22], [0.6, 0.22]];
      parts.add(new THREE.BoxGeometry(1.3, 0.05, 0.5), M.table, frameAt(mid, V(c.x, top - 0.025, c.z)));
      for (const [u, w] of legs) { const x = c.x + side.x * u + f.x * w, z = c.z + side.z * u + f.z * w; rod(V(x, 0, z), V(x, top - 0.05, z), 0.03, M.table); }
      const mat = new THREE.MeshStandardMaterial({ map: cardboard(), roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.3 }), geo = new THREE.BoxGeometry(BOX, BOX, BOX); mat.emissiveMap = mat.map;
      this.boxList = []; this.boxMesh = new THREE.InstancedMesh(geo, mat, 6); this.boxMesh.frustumCulled = false; this.g.add(this.boxMesh);      // (one draw for the six)
      for (let r = 0; r < 2; r++) for (let q = -1; q <= 1; q++) {
        const mesh = new THREE.Object3D(), home = V(c.x + side.x * q * BOX * 1.02, top + BOX / 2 + r * BOX * 1.01, c.z + side.z * q * BOX * 1.02);      // (where each one is: drawn by boxMesh)
        const yaw = Math.atan2(f.x, f.z) + (rnd() - 0.5) * 0.12;
        mesh.position.copy(home); mesh.rotation.y = yaw;
        this.boxList.push({ mesh, home: home.clone(), yaw, v: V(0, 0, 0), w: V(0, 0, 0), rest: true, b: { x: home.x, z: home.z, y: 0, hw: BOX / 2, hd: BOX / 2, vx: 0, vz: 0 } });
      }
      this._boxSync();
      this.boxStack = { burst: false, min: V(c.x - 0.75, top, c.z - 0.75), max: V(c.x + 0.75, top + 2 * BOX + 0.05, c.z + 0.75) };
    }
    // ---- the pane of glass, framed, over the second jump
    {
      const gp = this.gaps.find(q => q.a === mk.glassGap.i) || this.gaps[1], mid = Math.round((gp.a + gp.b) / 2), c0 = at(mid, 0, 0);
      const f = V(T[mid * 3], 0, T[mid * 3 + 2]).normalize(), side = V(f.z, 0, -f.x), hw = 0.68, y0 = c0.y - 0.08, y1 = c0.y + 1.0, c = V(c0.x, (y0 + y1) / 2, c0.z);
      for (const sd of [-1, 1]) { const x = c.x + side.x * sd * (hw + 0.06), z = c.z + side.z * sd * (hw + 0.06); rod(V(x, 0, z), V(x, y1 + 0.08, z), 0.04, M.steel); }
      for (const y of [y0 - 0.04, y1 + 0.04]) rod(V(c.x - side.x * (hw + 0.1), y, c.z - side.z * (hw + 0.1)), V(c.x + side.x * (hw + 0.1), y, c.z + side.z * (hw + 0.1)), 0.03, M.steel, false);
      this.glassMat = new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.26, roughness: 0.03, metalness: 0.2, envMap: this.env, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw, y1 - y0), this.glassMat); pane.position.copy(c); pane.rotation.y = Math.atan2(f.x, f.z); this.g.add(pane);
      this.glass = { pane, broken: false, c, n: f.clone(), u: side.clone(), hw, hh: (y1 - y0) / 2 };
      // the shards it breaks into: an instanced triangle, scaled each its own way
      const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.4, 0, 0.55, -0.3, 0, -0.1, 0.6, 0], 3)); tri.computeVertexNormals();
      const NS = LOWMEM ? 40 : 72, sm = new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.6, roughness: 0.02, metalness: 0.3, envMap: this.env, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false });
      this.shardMesh = new THREE.InstancedMesh(tri, sm, NS); this.shardMesh.visible = false; this.shardMesh.frustumCulled = false; this.g.add(this.shardMesh);
      this.shardList = []; for (let q = 0; q < NS; q++) this.shardList.push({ p: V(0, 0, 0), v: V(0, 0, 0), q: new THREE.Quaternion(), w: V(0, 0, 0), s: 0.06 + rnd() * 0.12, rest: false });
    }
    yield;
    // ---- the skull: chrome, its eyes alight, the track through its mouth; on a tyre, two pillars behind
    {
      const a = mk.skullIn.i, b = mk.skullOut.i, c = at(Math.round((a + b) / 2), 0, 0), S = 3.4, base = c.y - DECK - 0.04 - 0.10 * S;
      const geo = yield* skullGeometry(LOWMEM ? 0.021 : 0.012);      // (on a phone, a coarser grid: about a third of the triangles)
      const f = V(-T[a * 3], 0, -T[a * 3 + 2]).normalize();      // (it faces the cars coming at it)
      const sk = new THREE.Group(); sk.position.set(c.x, base, c.z); sk.rotation.y = Math.atan2(f.x, f.z); sk.scale.setScalar(S); this.g.add(sk);
      sk.add(new THREE.Mesh(geo, M.chrome));
      this.eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2010, toneMapped: false });
      for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 12), this.eyeMat); e.position.set(sd * 0.155, 0.44, 0.37); sk.add(e); }
      const glowT = canvasTex(64, 64, (cx) => { const q = cx.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,90,40,1)'); q.addColorStop(0.4, 'rgba(255,40,20,.4)'); q.addColorStop(1, 'rgba(255,0,0,0)'); cx.fillStyle = q; cx.fillRect(0, 0, 64, 64); });
      for (const sd of [-1, 1]) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.position.set(sd * 0.155, 0.44, 0.42); g.scale.setScalar(0.17); sk.add(g); }
      // inside its mouth: red light strips along the tunnel's roof
      const strip = new THREE.MeshBasicMaterial({ color: 0xff3020, toneMapped: false });
      for (const sd of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.62), strip); s.position.set(sd * 0.16, 0.292, 0.05); sk.add(s); }
      const back = (u, w) => V(c.x + f.z * u * S + f.x * w * S, 0, c.z - f.x * u * S + f.z * w * S);
      const tp = back(0, 0.15);
      parts.add(new THREE.TorusGeometry(0.95, 0.28, 14, 40), M.black, tp.x, 0.28, tp.z, Math.PI / 2, 0, 0);
      parts.add(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 24), M.steel, tp.x, 0.2, tp.z);
      for (const sd of [-1, 1]) { const q = back(sd * 0.3, -0.33); rod(V(q.x, 0, q.z), V(q.x, base + 0.36 * S, q.z), 0.11, M.chrome); }
      box(c.x - 1.5, c.x + 1.5, 0, base + 1.02 * S, c.z - 1.9, c.z + 1.7);
      this.skull = { c, f };
    }
    parts.done(this.g);
    yield;
    // ---- the room round it (src/toytrackroom.js): what stands on its floor is solid with the track's
    this.room = yield* dressRoom(k, { R: this.R, solids, rnd });
    for (const m of this.room.meshes) this.g.add(m);
    this.lv = -1;
    this.puffs = k.puffs(LOWMEM ? 90 : 160, { color: 0xffaa33, size: 0.08 });
    yield;
  },
  // The track: its cross-section (a deck with a rail each side, flat-shaded) swept along the course, except over the gaps;
  // capped where it stops at a lip and starts again at a landing. Brighter on the rails' tops, a darker band at every join.
  _trackMesh(mat) {
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b, L = LANE, W = RAIL_W, H = RAIL_H, D = DECK;
    const prof = [[-L, 0], [L, 0], [L, H], [L + W, H], [L + W, -D], [-L - W, -D], [-L - W, H], [-L, H]];
    const shade = [1, 0.92, 1.12, 0.86, 0.62, 0.86, 1.12, 0.92];
    const pos = [], nor = [], col = [], idx = [];
    const pt = (i, d, n) => [P[i * 3] + B[i * 3] * d + N[i * 3] * n, P[i * 3 + 1] + B[i * 3 + 1] * d + N[i * 3 + 1] * n, P[i * 3 + 2] + B[i * 3 + 2] * d + N[i * 3 + 2] * n];
    const dir = (i, d, n) => [B[i * 3] * d + N[i * 3] * n, B[i * 3 + 1] * d + N[i * 3 + 1] * n, B[i * 3 + 2] * d + N[i * 3 + 2] * n];
    const orange = [1.0, 0.36, 0.03];
    const tint = (i, e) => { const j = (C.s[i] % 1.22) < 0.05 ? 0.72 : 1, k = shade[e] * j; return [Math.min(1, orange[0] * k), Math.min(1, orange[1] * k), Math.min(1, orange[2] * k)]; };
    for (let e = 0; e < 8; e++) {
      const [d0, n0] = prof[e], [d1, n1] = prof[(e + 1) % 8], nd = -(n1 - n0), nn = d1 - d0, l = Math.hypot(nd, nn), ed = nd / l, en = nn / l;
      let prev = -1;
      for (let i = 0; i <= C.n; i++) {
        const ii = i % C.n;
        if (C.gap[ii]) { prev = -1; continue; }
        if (LOWMEM && (ii & 1) && !C.gap[(ii + 1) % C.n] && !C.gap[(ii - 1 + C.n) % C.n]) continue;      // (on a phone every other sample: 10 cm a step, half the triangles)
        const base = pos.length / 3, c = tint(ii, e), q = dir(ii, ed, en);
        pos.push(...pt(ii, d0, n0), ...pt(ii, d1, n1)); nor.push(...q, ...q); col.push(...c, ...c);
        if (prev >= 0) idx.push(prev, prev + 1, base + 1, prev, base + 1, base);
        prev = base;
      }
    }
    // the ends of the track either side of a gap
    const cap = (i, sgn) => {
      const q = [T[i * 3] * sgn, T[i * 3 + 1] * sgn, T[i * 3 + 2] * sgn], c = [orange[0] * 0.8, orange[1] * 0.8, orange[2] * 0.8];
      for (const [a0, a1, b0, b1] of [[-L - W, L + W, -D, 0], [-L - W, -L, 0, H], [L, L + W, 0, H]]) {
        const base = pos.length / 3; pos.push(...pt(i, a0, b0), ...pt(i, a1, b0), ...pt(i, a1, b1), ...pt(i, a0, b1)); for (let k = 0; k < 4; k++) { nor.push(...q); col.push(...c); }
        if (sgn > 0) idx.push(base, base + 2, base + 1, base, base + 3, base + 2); else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    };
    for (const gp of this.gaps) { cap((gp.a - 1 + C.n) % C.n, 1); cap(gp.land, -1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.name = 'toytrack-deck'; return m;
  },
  _done(k) {
    const show = () => { this.ready = true; };
    if (k.G.warm) { const g = this.g; g.visible = true; k.G.warm(g).then(show, show); setTimeout(show, 3000); } else show();
  },
  // What is solid of it, for a toy driving about the room on its wheels: the track wherever it is low enough to run into
  // (from the floor up to its rails' tops), and every post, leg and stand; the skull. Not for a toy on the track: the ride
  // moves it itself.
  _solidify(k) {
    this.solid = true;
    const C = this.C, P = C.p, B = C.b, N = C.nrm, O = k.plan.obstacles, e = LANE + RAIL_W;
    for (let i = 0; i < C.n; i += 8) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, lo = 1e9, hi = -1e9, ok = true;
      for (let q = i; q <= Math.min(i + 8, C.n - 1); q++) {
        if (C.gap[q] || N[q * 3 + 1] < 0.5) { ok = false; break; }
        for (const sd of [-1, 1]) for (const n of [-DECK, RAIL_H]) { const x = P[q * 3] + B[q * 3] * e * sd + N[q * 3] * n, y = P[q * 3 + 1] + B[q * 3 + 1] * e * sd + N[q * 3 + 1] * n, z = P[q * 3 + 2] + B[q * 3 + 2] * e * sd + N[q * 3 + 2] * n; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      }
      if (ok && lo < 0.42) O.push({ x0, x1, z0, z1, y0: 0, y1: hi, toytrack: true });
    }
    for (const s of this.solids) O.push({ ...s, toytrack: true });
  },

  // ============================================================ the ride

  _on() {
    const k = this.k, v = k.v, C = this.C, m = C.marks;
    this.S = { v: 0, vd: 0, d: 0, s: m.gate.s + 0.6, i: m.gate.i, f: 0, air: null, count: COUNT, lapT: 0, laps: 0, beep: 4, boostK: 0, kick: 0, from: v };
    this._seek(this.S.s);
    v.vel.set(0, 0, 0); if (v.kind === 'car') { v.air = false; v.rail = null; v.vy = 0; v.flip = v.spin = 0; }
    this.camMode = ''; this._restack(false); this._reglaze(false);
    k.G.ride = this.ride; this.timer.hud(null);
    this._pose(0, { throttle: 0, steer: 0 });
  },
  // Off, beside the track (E), or because it came off: dropped back onto its own wheels in the air (fell).
  _off(why, fell) {
    const k = this.k, G = k.G, S = this.S, v = k.v; if (!S) return;
    this.S = null; if (G.ride === this.ride) G.ride = null; this.timer.hud(null);
    for (const l of this.lights || []) l.material.color.setHex(0x331111);
    if (v !== S.from) return;
    if (fell) {
      const vel = S.air ? S.air.vel : tmp2.copy(this.fr.t).multiplyScalar(S.v).addScaledVector(this.fr.b, S.vd);
      if (S.air) v.pos.copy(S.air.p); else v.pos.copy(this.fr.p).addScaledVector(this.fr.b, S.d);      // (where it let go, this step: not where it was last drawn)
      const sp = Math.hypot(vel.x, vel.z);
      v.vel.set(vel.x, 0, vel.z); v.vy = vel.y; v.air = true; v.airT = 0; v.rail = null; v.on = null; v.flip = v.spin = 0; v.fromHop = false; v.fellOff = true;
      if (v._from) { v._from.x = v.pos.x; v._from.z = v.pos.z; }
      if (sp > 0.4) v.yaw = Math.atan2(vel.x, vel.z); v.tilt = 0; v.lean = 0;
      if (why) k.say(why, 2.5);
      return;
    }
    // beside the track, on the floor, inside the room
    const F = this.fr, R = this.R;
    for (const sd of [1, -1]) {
      const x = Math.max(R.x0 + 0.4, Math.min(R.x1 - 0.4, F.p.x + F.b.x * sd * (LANE + 0.75))), z = Math.max(R.z0 + 0.4, Math.min(R.z1 - 0.4, F.p.z + F.b.z * sd * (LANE + 0.75)));
      if (sd < 0 || !k.plan.obstacles.some(o => o.toytrack && x > o.x0 - 0.2 && x < o.x1 + 0.2 && z > o.z0 - 0.2 && z < o.z1 + 0.2 && o.y0 < 0.3)) { v.place(x, z, Math.atan2(F.t.x, F.t.z), R.y); break; }
    }
    if (why) k.say(why, 2.5);
  },
  // Find the sample s lies in (from the one it was in).
  _seek(s) {
    const C = this.C, S = this.S, L = C.len;
    s = ((s % L) + L) % L; S.s = s;
    let i = S.i, guard = 0;
    if (s < C.s[i] && C.s[i] - s > L / 2) i = 0;                   // (round past the start)
    else if (s >= C.s[i + 1] && s - C.s[i] > L / 2) i = C.n - 1;
    while (guard++ < C.n) { if (s < C.s[i]) i = (i - 1 + C.n) % C.n; else if (s >= C.s[i + 1]) i = (i + 1) % C.n; else break; }
    S.i = i; S.f = (s - C.s[i]) / Math.max(1e-6, C.s[i + 1] - C.s[i]);
  },
  // The track's frame where the toy is: p, t, n, b.
  _frame(i, f, o) {
    const C = this.C, j = (i + 1) % C.n, P = C.p, T = C.t, N = C.nrm, g = 1 - f;
    o.p.set(P[i * 3] * g + P[j * 3] * f, P[i * 3 + 1] * g + P[j * 3 + 1] * f, P[i * 3 + 2] * g + P[j * 3 + 2] * f);
    o.t.set(T[i * 3] * g + T[j * 3] * f, T[i * 3 + 1] * g + T[j * 3 + 1] * f, T[i * 3 + 2] * g + T[j * 3 + 2] * f).normalize();
    o.n.set(N[i * 3] * g + N[j * 3] * f, N[i * 3 + 1] * g + N[j * 3 + 1] * f, N[i * 3 + 2] * g + N[j * 3 + 2] * f);
    o.n.addScaledVector(o.t, -o.n.dot(o.t)).normalize(); o.b.crossVectors(o.t, o.n);
    return o;
  },
  // How hard the track turns up towards its own deck here (dT/ds . n): what presses the toy onto it, at speed.
  _kappa(i) {
    const C = this.C, a = (i - 1 + C.n) % C.n, b = (i + 1) % C.n, T = C.t, N = C.nrm;
    if (C.gap[a] || C.gap[b]) return 0;
    let ds = C.s[b] - C.s[a]; if (ds <= 0) ds += C.len; ds = Math.max(1e-4, ds);
    return ((T[b * 3] - T[a * 3]) * N[i * 3] + (T[b * 3 + 1] - T[a * 3 + 1]) * N[i * 3 + 1] + (T[b * 3 + 2] - T[a * 3 + 2]) * N[i * 3 + 2]) / ds;
  },
  _ride(dt, inp) {
    const k = this.k, S = this.S, v = k.v;
    if (!S || v !== S.from || k.G.held) { this._off(''); return; }
    const g = v.gravity || 9.8;
    if (S.count > 0) {
      S.count -= dt; const b = Math.ceil(S.count / (COUNT / 3));
      if (b < S.beep) { S.beep = b; if (b > 0) { k.synth.note(660, 0.16, { type: 'square', vol: 0.05 }); k.callout(String(b)); } else { k.synth.note(1320, 0.45, { type: 'square', vol: 0.06 }); k.callout('GO'); } }
      this._pose(dt, { throttle: 0, steer: 0 }); return;
    }
    S.lapT += dt; S.kick = Math.max(0, S.kick - dt * 1.6);
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    if (S.air && S.air.fall) this._under(S.air);
    for (let q = 0; q < n; q++) { if (S.air) this._airStep(h, g); else this._railStep(h, g, inp); if (this.S !== S) return; }
    this._pose(dt, inp);
    if (S.show > 0) S.show -= dt;      // (the last lap's time, held a moment)
    else this.timer.hud(`Orange track  ${S.lapT.toFixed(2)} s` + (this.timer.best ? `   best ${this.timer.best.toFixed(2)} s` : ''));
  },
  _railStep(h, g, inp) {
    const S = this.S, C = this.C, F = this._frame(S.i, S.f, this.fr), k = this.k;
    const th = inp.throttle || 0;
    let a = -g * F.t.y;
    if (th > 0) a += S.v < 0 ? 9 * th : S.v < VMAX ? 7.5 * th * (1 - S.v / VMAX) : 0;
    else if (th < 0) a += S.v > 0.3 ? 9 * th : S.v > -2.5 ? 3 * th : 0;
    a -= 0.004 * S.v * Math.abs(S.v) + (Math.abs(S.v) > 0.05 ? 0.15 * Math.sign(S.v) : 0);
    S.v += a * h;
    // pressed onto the track, or not: too slow upside down and it lets go. (Over a crest the right way up it is held, as a
    // toy car is in its track: at a booster's speed the top of the climb onto the stands would otherwise throw it off.)
    const press = S.v * S.v * this._kappa(S.i) + g * F.n.y;
    if (press < -2.5 && F.n.y < 0.2) { this._fall(C.tag[S.i] === 'roll' ? 'Too slow for the pretzel.' : 'Too slow for the loop.'); return; }
    // across the lane, and off the rails
    S.vd += (inp.steer || 0) * 4.2 * h; S.vd *= Math.exp(-3.5 * h); S.d += S.vd * h;
    const lim = LANE - CAR_HALF;
    if (Math.abs(S.d) > lim) { const sg = Math.sign(S.d); S.d = sg * lim; if (S.vd * sg > 0) { const hit = Math.abs(S.vd); S.vd = -S.vd * 0.55; if (hit > 0.3) this._clack(hit); S.v *= 1 - Math.min(0.05, hit * 0.025); } }
    // along
    const s0 = S.s; this._seek(S.s + S.v * h);
    this._passing(s0, S.s);
    if (C.gap[S.i] || C.gap[(S.i + 1) % C.n]) this._launch();
  },
  // What it went past between s0 and s1: a booster, the gate (a lap), into the loop, the pretzel, the skull.
  _passing(s0, s1) {
    const S = this.S, C = this.C, m = C.marks, k = this.k;
    if (S.v <= 0) return;
    const past = s => (s1 >= s0 ? s > s0 && s <= s1 : s > s0 || s <= s1);
    for (const b of m.boosters) if (past(b.s)) {
      S.v = Math.max(S.v, BOOST); S.kick = 1;
      k.synth.note(180, 0.45, { type: 'sawtooth', vol: 0.045, to: 900 }); k.synth.noise(0.4, { vol: 0.06, lp: 5000 });
      const F = this.fr; this.puffs.emit(F.p.x, F.p.y + 0.15, F.p.z, 18, { spread: 0.25, up: 1.2, life: 0.6, color: 0xffc040, out: 1.4 });
    }
    if (past(m.loopIn.s) || past(m.pretzel.s)) k.synth.noise(0.7, { vol: 0.05, lp: 1300 });
    if (past(m.skullIn.s)) { this.eyeFlash = this.t + 1.2; k.synth.note(110, 0.5, { type: 'sawtooth', vol: 0.04, to: 70 }); }
    if (past(m.skullOut.s)) this.chomp = this.t + 0.15;
    if (past(m.gate.s)) this._lap();
  },
  _lap() {
    const S = this.S, k = this.k, t = S.lapT; if (t < 3) return;      // (backed over the line and forward again: not a lap)
    S.laps++; S.lapT = 0; S.show = 2.5;
    const best = !this.timer.best || t < this.timer.best;
    if (best) { this.timer.best = t; try { localStorage.setItem('ah.best.toytrack', String(t)); } catch { /* a private window */ } }
    this.timer.hud(`Orange track  ${t.toFixed(2)} s` + (best ? '  BEST' : `   best ${this.timer.best.toFixed(2)} s`));
    k.synth.chime([784, 988, 1175], { gap: 0.09, dur: 0.8 });
    if (S.laps === 1) k.callout('ONE LAP');
    this._restack(true); this._reglaze(true);
  },
  _clack(hit) { this.k.synth.note(650 + rnd() * 350, 0.05, { type: 'square', vol: Math.min(0.06, 0.018 + hit * 0.02) }); },
  // Off a lip, or over the end of the track: into the air, going the way it was going.
  _launch() {
    const S = this.S, F = this.fr, C = this.C;
    const gp = this.gaps.find(q => (S.i >= q.a - 1 && S.i <= q.b) || (S.i === (q.a - 1 + C.n) % C.n));
    if (!gp || S.v < 0) { this._fall('Off the track.'); return; }
    S.air = { p: F.p.clone().addScaledVector(F.b, S.d), vel: F.t.clone().multiplyScalar(S.v).addScaledVector(F.b, S.vd), t: 0, land: gp.land, pi: gp.land, n: F.n.clone() };
    this.k.synth.noise(0.25, { vol: 0.03, lp: 2000 });
  },
  // Let go: falling, still the ride's, onto whatever of the track is under it (from the top of the loop, its bottom), or
  // else handed back to the toy's own wheels on the way down to the floor (_off). (Handed back over the low track, it came
  // down inside what the track is to a toy on the floor, and could not drive out.)
  _fall(why) {
    const S = this.S, F = this.fr;
    if (!S.air) S.air = { p: F.p.clone().addScaledVector(F.b, S.d), vel: F.t.clone().multiplyScalar(S.v).addScaledVector(F.b, S.vd), t: 0, n: F.n.clone() };
    const A = S.air; A.fall = true; A.land = -1; A.t = 0; A.cand = []; this._under(A);
    if (why) this.k.say(why, 2.5);
  },
  // The samples of the track under a falling toy (within a metre of it across the floor, and below it).
  _under(A) {
    const C = this.C, P = C.p; A.cand.length = 0;
    for (let i = 0; i < C.n; i++) { if (C.gap[i] || C.nrm[i * 3 + 1] < 0.5) continue; const dx = P[i * 3] - A.p.x, dz = P[i * 3 + 2] - A.p.z; if (dx * dx + dz * dz < 1 && P[i * 3 + 1] < A.p.y + 0.1) A.cand.push(i); }
  },
  _airStep(h, g) {
    const S = this.S, A = S.air, C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b;
    tmp.copy(A.p);
    A.vel.y -= g * h; A.p.addScaledVector(A.vel, h); A.t += h;
    this._hits(tmp, A.p, A.vel);
    if (A.fall) {
      for (const i of A.cand) {
        const dx = A.p.x - P[i * 3], dy = A.p.y - P[i * 3 + 1], dz = A.p.z - P[i * 3 + 2], al = dx * T[i * 3] + dy * T[i * 3 + 1] + dz * T[i * 3 + 2];
        if (Math.abs(al) > 0.04) continue;
        const hh = dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2], dd = dx * B[i * 3] + dy * B[i * 3 + 1] + dz * B[i * 3 + 2];
        if (Math.abs(dd) < LANE + 0.05 && hh <= 0.02 && hh > -0.25) { this._land(i, al, dd); return; }
      }
      if ((A.p.y < this.R.y + 0.4 && !A.cand.length) || A.p.y < this.R.y + 0.02 || A.t > 3) this._off('', true);
      return;
    }
    // ahead along the landing to the sample it is over
    const L0 = A.land;
    for (let guard = 0; guard < 400; guard++) { const j = (A.pi + 1) % C.n; if (C.gap[j]) break; if ((A.p.x - P[j * 3]) * T[j * 3] + (A.p.y - P[j * 3 + 1]) * T[j * 3 + 1] + (A.p.z - P[j * 3 + 2]) * T[j * 3 + 2] > 0) A.pi = j; else break; }
    const past = (A.p.x - P[L0 * 3]) * T[L0 * 3] + (A.p.y - P[L0 * 3 + 1]) * T[L0 * 3 + 1] + (A.p.z - P[L0 * 3 + 2]) * T[L0 * 3 + 2] >= 0;
    if (past) {
      const i = A.pi, dx = A.p.x - P[i * 3], dy = A.p.y - P[i * 3 + 1], dz = A.p.z - P[i * 3 + 2];
      const hh = dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2], dd = dx * B[i * 3] + dy * B[i * 3 + 1] + dz * B[i * 3 + 2];
      if (Math.abs(dd) < LANE + 0.05 && hh <= 0.02 && hh > -0.22 && N[i * 3 + 1] > 0.45) { this._land(i, dx * T[i * 3] + dy * T[i * 3 + 1] + dz * T[i * 3 + 2], dd); return; }
      if (hh <= -0.22 && Math.abs(dd) < LANE + 0.4) { this._fall('Short.'); return; }
    }
    if (A.p.y < 0.35 || A.t > 3) this._fall('Off the track.');
  },
  _land(i, along, dd) {
    const S = this.S, A = S.air, C = this.C, k = this.k, F = this._frame(i, 0, this.fr);
    const impact = Math.max(0, -A.vel.dot(F.n));
    S.i = i; S.v = A.vel.dot(F.t); S.vd = A.vel.dot(F.b) * 0.4; S.d = Math.max(-(LANE - CAR_HALF), Math.min(LANE - CAR_HALF, dd));
    S.air = null; this._seek(C.s[i] + Math.max(0, along));
    k.synth.noise(0.16, { vol: Math.min(0.07, 0.02 + impact * 0.01), lp: 800 }); S.bump = impact * 0.5;
    this.puffs.emit(F.p.x, F.p.y + 0.05, F.p.z, 8, { spread: 0.3, up: 0.4, life: 0.5, color: 0xffd080 });
  },
  // In the air: the boxes, the glass.
  _hits(p0, p1, vel) {
    const bs = this.boxStack, gl = this.glass;
    if (bs && !bs.burst && p1.x > bs.min.x && p1.x < bs.max.x && p1.y + 0.1 > bs.min.y && p1.y < bs.max.y && p1.z > bs.min.z && p1.z < bs.max.z) this._burst(vel);
    if (gl && !gl.broken) {
      const a = tmp2.subVectors(p0, gl.c).dot(gl.n), b = tmp2.subVectors(p1, gl.c).dot(gl.n);
      if (a * b <= 0 && a !== b) { const u = tmp2.subVectors(p1, gl.c).dot(gl.u), w = p1.y + 0.08 - gl.c.y; if (Math.abs(u) < gl.hw + 0.1 && Math.abs(w) < gl.hh + 0.1) this._shatter(vel, p1); }
    }
  },
  _burst(vel) {
    const k = this.k; this.boxStack.burst = true; this.S && (this.S.air.vel.multiplyScalar(0.93));
    for (const b of this.boxList) {
      b.rest = false; b.v.set(vel.x * (0.45 + rnd() * 0.35) + (rnd() - 0.5) * 3, 1.5 + rnd() * 3, vel.z * (0.45 + rnd() * 0.35) + (rnd() - 0.5) * 3);
      b.w.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(5 + rnd() * 9);
    }
    k.synth.noise(0.35, { vol: 0.1, lp: 900 }); for (let q = 0; q < 5; q++) k.synth.note(80 + rnd() * 70, 0.18, { type: 'triangle', vol: 0.06, at: 0.05 + rnd() * 0.35 });
    const c = this.boxStack.min; this.puffs.emit(c.x + 0.75, c.y + 0.4, c.z + 0.75, 24, { spread: 0.5, up: 1.2, life: 1.0, color: 0xc8a070, out: 1.5 });
  },
  _shatter(vel, p) {
    const k = this.k, gl = this.glass; gl.broken = true; gl.pane.visible = false; this.shardMesh.visible = true;
    if (this.S && this.S.air) this.S.air.vel.multiplyScalar(0.96);
    for (const s of this.shardList) {
      s.rest = false; s.p.copy(gl.c).addScaledVector(gl.u, (rnd() * 2 - 1) * gl.hw).add(tmp2.set(0, (rnd() * 2 - 1) * gl.hh, 0));
      const near = Math.max(0, 1 - s.p.distanceTo(p) / 0.9);
      s.v.copy(vel).multiplyScalar(0.25 + near * 0.5 + rnd() * 0.2).add(tmp2.set((rnd() - 0.5) * 2.5, rnd() * 2.2 - 0.4, (rnd() - 0.5) * 2.5));
      s.q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); s.w.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(6 + rnd() * 14);
    }
    k.synth.noise(0.5, { vol: 0.09, lp: 12000 }); for (let q = 0; q < 14; q++) k.synth.note(2400 + rnd() * 4200, 0.08 + rnd() * 0.3, { type: 'sine', vol: 0.025, at: rnd() * 0.4 });
    this.puffs.emit(p.x, p.y + 0.2, p.z, 26, { spread: 0.6, up: 0.8, life: 0.8, color: 0xe8f8ff, out: 1.2 });
  },
  _boxes(dt, k) {
    if (!this.boxList || !this.boxStack.burst) return;
    const R = this.R, g = 9.8, hb = BOX / 2;
    for (const b of this.boxList) {
      const m = b.mesh;
      if (!b.rest) {
        b.v.y -= g * dt; m.position.addScaledVector(b.v, dt);
        const wl = b.w.length(); if (wl > 1e-3) { Q.setFromAxisAngle(tmp.copy(b.w).divideScalar(wl), wl * dt); m.quaternion.premultiply(Q); }
        if (m.position.x < R.x0 + hb || m.position.x > R.x1 - hb) { m.position.x = Math.max(R.x0 + hb, Math.min(R.x1 - hb, m.position.x)); b.v.x *= -0.4; }
        if (m.position.z < R.z0 + hb || m.position.z > R.z1 - hb) { m.position.z = Math.max(R.z0 + hb, Math.min(R.z1 - hb, m.position.z)); b.v.z *= -0.4; }
        if (m.position.y < R.y + hb) {
          m.position.y = R.y + hb; const hit = -b.v.y; b.v.y = hit * 0.3; b.v.x *= 0.6; b.v.z *= 0.6; b.w.multiplyScalar(0.5);
          if (hit > 1.5) k.synth.noise(0.12, { vol: Math.min(0.05, 0.01 + hit * 0.006), lp: 600 });
          if (hit < 1.2 && Math.hypot(b.v.x, b.v.z) < 0.6) { b.rest = true; b.b.x = m.position.x; b.b.z = m.position.z; b.b.y = R.y; b.b.vx = b.v.x; b.b.vz = b.v.z; b.settle = 0; }
        }
        continue;
      }
      // lying on the floor: it settles flat, and a toy shoves it along
      if (b.settle < 1) {
        b.settle = Math.min(1, b.settle + dt * 3);
        const e = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ'); Q.setFromEuler(new THREE.Euler(0, e.y, 0, 'YXZ'));
        m.quaternion.slerp(Q, b.settle); m.position.y = R.y + hb;
      }
      if (!this.S && k.push(b.b, dt, { room: R, r: 0.22 })) { m.position.x = b.b.x; m.position.z = b.b.z; }
    }
    this._boxSync();
  },
  _boxSync() {
    this.boxList.forEach((b, i) => { b.mesh.updateMatrix(); this.boxMesh.setMatrixAt(i, b.mesh.matrix); });
    this.boxMesh.instanceMatrix.needsUpdate = true;
  },
  // The boosters' wheels, turned by a: each its own way (they pinch the toy between them and throw it on).
  _spin(a) {
    const W = this.wheels;
    W.bases.forEach((q, i) => { M4.makeRotationY(a * q.dir).premultiply(q.m); W.setMatrixAt(i, M4); });
    W.instanceMatrix.needsUpdate = true;
  },
  _shards(dt) {
    if (!this.shardMesh || !this.shardMesh.visible) return;
    const R = this.R, sc = new THREE.Vector3();
    let moving = false;
    this.shardList.forEach((s, i) => {
      if (!s.rest) {
        moving = true; s.v.y -= 9.8 * dt; s.p.addScaledVector(s.v, dt);
        const wl = s.w.length(); if (wl > 1e-3) { Q.setFromAxisAngle(tmp.copy(s.w).divideScalar(wl), wl * dt); s.q.premultiply(Q); }
        if (s.p.y < R.y + 0.01) { s.p.y = R.y + 0.006; if (Math.abs(s.v.y) > 1.2) { s.v.y *= -0.25; s.v.x *= 0.5; s.v.z *= 0.5; s.w.multiplyScalar(0.4); } else { s.rest = true; s.q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, rnd() * 6.28)); } }
      }
      M4.compose(s.p, s.q, sc.setScalar(s.s)); this.shardMesh.setMatrixAt(i, M4);
    });
    this.shardMesh.instanceMatrix.needsUpdate = true;
    if (moving && rnd() < 0.15) this.k.synth.note(3000 + rnd() * 3000, 0.06, { type: 'sine', vol: 0.012 });
  },
  // Back as they were for a new lap (`pop`: with a puff, as a toy box would be put back).
  _restack(pop) {
    if (!this.boxStack || !this.boxStack.burst) return;
    this.boxStack.burst = false;
    for (const b of this.boxList) { b.mesh.position.copy(b.home); b.mesh.quaternion.setFromEuler(new THREE.Euler(0, b.yaw, 0)); b.rest = true; b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.settle = 1; b.b.x = b.home.x; b.b.z = b.home.z; }
    this._boxSync();
    if (pop) { const c = this.boxStack.min; this.puffs.emit(c.x + 0.75, c.y + 0.4, c.z + 0.75, 10, { spread: 0.4, up: 0.5, life: 0.6, color: 0xffe0a0 }); }
  },
  _reglaze(pop) {
    const gl = this.glass; if (!gl || !gl.broken) return;
    gl.broken = false; gl.pane.visible = true; this.shardMesh.visible = false;
    if (pop) this.puffs.emit(gl.c.x, gl.c.y, gl.c.z, 10, { spread: 0.5, up: 0.3, life: 0.6, color: 0xe8f8ff });
  },
  _lights() {
    const S = this.S, L = this.lights;
    if (!S) return;
    const on = S.count > 0 ? 3 - Math.ceil(S.count / (COUNT / 3)) : 3, go = S.count <= 0 && S.lapT < 1.2;
    L.forEach((l, i) => l.material.color.setHex(go ? 0x30ff50 : i < on ? 0xff2a1a : 0x331111));
  },
  // The toy, posed on the track (or in the air), its wheels turning.
  _pose(dt, inp) {
    const S = this.S, v = this.k.v, F = this.fr;
    let T, Nv;
    if (S.air) {
      const A = S.air; v.pos.copy(A.p); v.vel.copy(A.vel); v.speed = A.vel.length();
      T = tmp.copy(A.vel).normalize();
      A.n.lerp(tmp2.set(0, 1, 0), Math.min(1, dt * 2)); A.n.addScaledVector(T, -A.n.dot(T)).normalize(); Nv = A.n;
      v.air = true;
    } else {
      this._frame(S.i, S.f, F); v.pos.copy(F.p).addScaledVector(F.b, S.d); v.vel.copy(F.t).multiplyScalar(S.v).addScaledVector(F.b, S.vd); v.speed = S.v;
      T = F.t; Nv = F.n; v.air = false;
    }
    if (Math.hypot(T.x, T.z) > 0.35 && (S.air || this.C.tag[S.i] !== 'loop')) v.yaw = Math.atan2(T.x, T.z);
    v.tilt = -Math.asin(Math.max(-1, Math.min(1, T.y))); v.lean = 0; v.roll = 0; v.pitch = 0;
    v.throttle = inp.throttle || 0; v.steer = (inp.steer || 0) * 0.5; v.on = null; v.landed = null; v.launched = 0; v.rail = null; v.squash = 0;
    v.bump = S.bump || 0; S.bump = 0;
    v.sync(dt);
    const X = tmp2.crossVectors(Nv, T);
    M4.makeBasis(X, Nv, T); v.group.quaternion.setFromRotationMatrix(M4);
  },
  // The camera: behind the toy along the track; side on to the loop (a cut to it as the toy comes up to it, and back
  // after); down the middle of the pretzel; low through the skull.
  _cam(dt, k) {
    const S = this.S, C = this.C, m = C.marks, v = k.v, p = v.pos;
    const s = S.s, inLoop = !S.air && s > m.loopIn.s - 1.2 && s < m.loopOut.s + 0.8, inRoll = !S.air && s > m.pretzel.s - 0.4 && s < m.pretzelOut.s + 0.3;
    const inSkull = !S.air && s > m.skullIn.s - 2.0 && s < m.skullOut.s + 0.6;
    let at = tmp, look = tmp2, mode = 'chase', rate = 9;
    if (inLoop) {
      mode = 'loop'; const i0 = m.loopIn.i, li = Math.round((m.loopIn.i + m.loopOut.i) / 2), P = C.p;
      const lf = { x: -C.b[i0 * 3], z: -C.b[i0 * 3 + 2] }, cx = P[li * 3] + lf.x * 0.45, cz = P[li * 3 + 2] + lf.z * 0.45, cy = P[i0 * 3 + 1] + 1.7;
      at.set(cx + lf.x * 4.6, cy + 0.2, cz + lf.z * 4.6); look.set(cx * 0.5 + p.x * 0.5, cy * 0.5 + p.y * 0.5, cz * 0.5 + p.z * 0.5); rate = 12;
    } else if (inRoll) {
      mode = 'roll'; const i0 = m.pretzel.i, f = { x: C.t[i0 * 3], z: C.t[i0 * 3 + 2] }, P = C.p, ax = P[i0 * 3], ay = P[i0 * 3 + 1] + 0.6, az = P[i0 * 3 + 2];
      const along = (p.x - ax) * f.x + (p.z - az) * f.z;
      at.set(ax + f.x * (along - 2.3), ay + 0.15, az + f.z * (along - 2.3)); look.set(ax + f.x * (along + 1.5), ay - 0.1, az + f.z * (along + 1.5));
    } else {
      // (in the air, further back and higher: over the boxes and through the glass, the toy is seen over what it hits)
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), back = inSkull ? 1.25 : S.air ? 2.3 : 1.75, up = inSkull ? 0.24 : S.air ? 1.0 : 0.72;
      at.set(p.x - fx * back, p.y + up, p.z - fz * back); look.set(p.x + fx * 1.4, p.y + (inSkull ? 0.1 : 0.18), p.z + fz * 1.4);
    }
    if (mode !== this.camMode && (mode === 'loop' || this.camMode === 'loop' || !this.camMode)) { this.cam.copy(at); this.camLook.copy(look); }
    else { this.cam.lerp(at, 1 - Math.exp(-dt * rate)); this.camLook.lerp(look, 1 - Math.exp(-dt * rate * 1.6)); }
    this.camMode = mode;
    const calm = !!v.calm, sp = Math.abs(v.speed || 0);
    const fov = 62 + Math.min(calm ? 5 : 16, sp * (calm ? 0.3 : 0.9)) + (calm ? 0 : S.kick * 10);
    k.camClose = { at: this.cam, look: this.camLook, hard: true, fov, near: inSkull ? 0.04 : undefined };
  },
});
