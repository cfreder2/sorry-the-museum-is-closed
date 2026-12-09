// The orange track: a toy race track round the Railway-side range, driven. (The owner, 2026-12-08: "an entire super cool
// orange track trick show, with sides that bounce you off keeping you in the track and a wheel that spins that makes your
// car go extra fast, with loops, upside down pretzel twists, jumps through boxes you explode into the room, jump through
// panes of glass you break, raised corners for speed ... You should obviously go through some type of chrome skull
// sculpture." And then: "my car can't drive on it. It should be physics based, so I need speed to hit the loops and the
// twist without falling off the track." And 2026-12-09: "There is no way on the track. The car can't drive on it. The
// 'shooter' things don't actually move you faster, etc. You are supposed to be able to have fun on the track!!")
//
// Where it runs and the shape of every piece: src/toytrackplan.js. The room is the loading dock the track was put
// together in (src/furnish.js trackDock: the shutters, the shelving, the forklift, the workbench; src/toytrackroom.js: the
// concrete and its paint, the racking and the track's boxes, the half-built length, the tyres, the high-bay lamps).
//
// Nothing to press: the toy drives onto the track where it is at the floor without a rail on that side (by the start gate,
// in from the west door; after the loop; at the foot of the way down from the skull), or lands on it from a jump. On the
// deck the toy is driven as on the floor (src/vehicles.js hands, motor, turnRate: the same throttle, top speed, brakes and
// steering), on a surface that can stand on end and turn upside down: one number for how far round the course it is, one
// for how far across the lane, its speed along and across, and which way it points on the deck. The orange plastic is
// slick (it keeps a fifth of the floor's drag: a booster's speed lasts), and with the steering let go the toy comes round to
// run along the track, as a toy does in its track. Gravity pulls along the deck (a climb slows it, a drop speeds it up);
// the rails bounce it back into the lane; a corner it is too fast for puts it against the outside rail, which carries it
// round. The deck holds it only while it is pressed onto it: round the loop and the twist that is the speed (v squared
// over the radius against gravity), and too slow it lets go and falls, turning over as it goes, onto the track below or to
// the floor (the floor car takes it from there: a crash, and it rights itself). Off a kicker it flies (the boxes and the
// glass are in the way) and lands on the track if it flies far enough. Four boosters (a spinning tyre each side) each throw
// it on 4 m/s faster than it was going, at least their own speed: before the loop, the box jump, the glass jump and the
// pretzel. Space hops, off the deck as anywhere; and it is driven off where it was driven on. Every lap through the start
// gate that went round by the loop, the south corner, the twist and the north corner is timed. The drone and anything
// towing do not ride it: the drone flies over it, the track's stands and posts as solid to it as any furniture.
//
// Drawn cheaply: the track is one mesh, everything that holds it up one more per material (k.parts), the skull one mesh
// (an SDF meshed here once, skullGeometry below), the boxes, the boosters' wheels and the glass's shards an instanced mesh
// each. Built a few milliseconds a frame when the toy first comes near the room (a phone never builds what is never
// visited), and only drawn while the toy is in it or at its doors. What is solid of it goes into plan.obstacles once
// everything dealt round the building has been dealt (plan.stripped), so nothing anywhere is dealt differently for it.

import * as THREE from 'three';
import { feature } from './features.js';
import { LOWMEM } from './budget.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { confine } from './plan.js';
import { buildCourse, TRACK_ROOM, LANE, RAIL_H, RAIL_W, DECK } from './toytrackplan.js';
import { dressRoom } from './toytrackroom.js';
import { buildDock } from './trackdock.js';

const CAR_HALF = 0.13;        // half the toy's width: how far across the lane it can go
const BOX = 0.36;             // a cardboard box
const DOORS = ['B1-north', 'B1-24'];
const CELL = 0.5;             // the grid the course's samples are filed in, to find the deck under a point
const RESET = 15;             // seconds after the boxes or the glass are smashed before they are put back (unless a lap does it first)
// (The owner, 2026-12-09: "The car can't drive on it. The 'shooter' things don't actually move you faster ... You are
// supposed to be able to have fun on the track!!" The gentle car, as every car comes, tops out at 8.6 m/s, and on the
// floor's own drag a booster's 15.5 was back under 10 in two seconds: the jumps fell short and a booster was a blip.)
const SLICK = 0.22;           // what the orange plastic keeps of the drag that slows the toy on the floor (it rolls on, as a toy car does down its track)
const KICK = 4;               // what a booster adds to what the toy is already doing (m/s), at least up to its own speed
const VCAP = 18;              // and never past this
const GRIP = 7;               // the tyres on the deck (the floor's indoor grip is 5.2): it goes where it points
const ALIGN = 2.2;            // how fast, with the steering let go, the toy comes round to run along the track (1/s): a toy in its track

const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const E = new THREE.Euler(0, 0, 0, 'YXZ'), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
const rnd = (() => { let a = 20261208; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ------------------------------------------------------------------ pictures

function canvasTex(w, h, draw, repeat = false) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// What the chrome reflects: the store round it (dark ceiling, a row of high-bay lamps, the racking along grey walls with
// their pale dado, the dark floor in their pools of light), and the orange track all round.
function showEnv() {
  const t = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#15181e'; c.fillRect(0, 0, w, h * 0.36);
    const lamp = (x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    for (let i = 0; i < 8; i++) { const x = 64 + i * 128, y = 96 + (i % 2) * 24; lamp(x, y, 70, 'rgba(255,240,214,0.75)'); c.fillStyle = '#2a2d33'; c.beginPath(); c.moveTo(x - 26, y - 4); c.lineTo(x + 26, y - 4); c.lineTo(x + 12, y - 20); c.lineTo(x - 12, y - 20); c.fill(); lamp(x, y, 16, '#ffffff'); }
    const wall = c.createLinearGradient(0, h * 0.36, 0, h * 0.58); wall.addColorStop(0, '#2c3038'); wall.addColorStop(1, '#3a4048');
    c.fillStyle = wall; c.fillRect(0, h * 0.36, w, h * 0.22);
    // racking: blue uprights, orange beams, boxes on the shelves
    for (let i = 0; i < 12; i++) { const x = i * 88 + 10; c.fillStyle = '#2b4f8c'; c.fillRect(x, h * 0.38, 5, h * 0.22); c.fillRect(x + 76, h * 0.38, 5, h * 0.22); c.fillStyle = '#d86a1a'; for (const y of [0.44, 0.51, 0.58]) c.fillRect(x, h * y, 81, 4); for (let j = 0; j < 4; j++) { c.fillStyle = ['#b98a52', '#a77846', '#c9a06a', '#8d6a3e'][(i + j) % 4]; c.fillRect(x + 8 + j * 17, h * 0.47, 14, 13); c.fillRect(x + 6 + j * 18, h * 0.54, 15, 13); } }
    c.fillStyle = '#cfd6de'; c.fillRect(0, h * 0.6, w, h * 0.04);
    const fl = c.createLinearGradient(0, h * 0.64, 0, h); fl.addColorStop(0, '#16181c'); fl.addColorStop(0.4, '#40444c'); fl.addColorStop(1, '#5a5e66');
    c.fillStyle = fl; c.fillRect(0, h * 0.64, w, h * 0.36);
    for (let i = 0; i < 8; i++) lamp(64 + i * 128, h * 0.86, 90, 'rgba(255,236,200,0.22)');
    c.fillStyle = '#ffd21a'; for (let i = 0; i < 16; i++) c.fillRect(i * 64, h * 0.75, 40, 5);        // the yellow lines on the floor
    c.fillStyle = '#ff6a10'; c.fillRect(0, h * 0.62, w, 16); c.fillStyle = '#ffb060'; c.fillRect(0, h * 0.62, w, 4);      // the track, all round
    c.fillStyle = '#ff7a20'; for (let i = 0; i < 6; i++) c.fillRect(i * 180 + 30, h * 0.52 + (i % 3) * 14, 110, 8);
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
    const C = this.C = buildCourse();
    this.g = new THREE.Group(); this.g.name = 'toytrack'; this.g.visible = false; k.group.add(this.g);
    this.S = null; this.t = 0; this.solids = []; this.ready = false; this.built = false; this.lap = null; this.show = 0; this.hudText = null;
    // the gaps (each one's first sample, last, and the first of the track after it)
    this.gaps = []; for (let i = 0; i < C.n; i++) if (C.gap[i] && !C.gap[(i - 1 + C.n) % C.n]) { let j = i; while (C.gap[(j + 1) % C.n]) j = (j + 1) % C.n; this.gaps.push({ a: i, b: j, land: (j + 1) % C.n }); }
    this._prep();
    this.timer = k.timer({ id: 'toytrack-drive', name: 'Orange track' });
    this.ride = (dt, inp) => { const v = k.v; v.launched = 0; v.landed = null; v.bump = 0; v.clock = (v.clock || 0) + dt; this._drive(dt, inp); }; this.ride._k = k;      // (so that if this feature breaks, features.js takes the toy back)
    this.catch = (v, dt, inp) => this._catch(v, dt, inp);
    this.fr = { p: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3() };
    this.pq = new THREE.Quaternion(); this.pr = { al: 0, dd: 0, hh: 0 };
    k.G.toytrack = this;      // (a test aid: tools drive it, and read S, C and lap)
  },
  active(k) { return !this.off && (!!this.S || !!k.v.deckCam || k.inRoom(TRACK_ROOM, 32)); },

  // How the track bends at each sample, per metre along it: towards its own deck (KN: what presses the toy onto it at
  // speed, a loop's 1/r), to its right (KG: a corner), and how fast it twists about its length (TW: the roll). And the
  // samples filed by where they are across the floor, to find the deck under a point.
  _prep() {
    const C = this.C, n = C.n, P = C.p, T = C.t, N = C.nrm, B = C.b;
    const KN = this.KN = new Float32Array(n), KG = this.KG = new Float32Array(n), TW = this.TW = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (C.gap[i]) continue;
      let a = (i - 1 + n) % n, b = (i + 1) % n; if (C.gap[a]) a = i; if (C.gap[b]) b = i; if (a === b) continue;
      let ds = C.s[b] - C.s[a]; if (ds <= 0) ds += C.len; ds = Math.max(1e-4, ds);
      const tx = T[b * 3] - T[a * 3], ty = T[b * 3 + 1] - T[a * 3 + 1], tz = T[b * 3 + 2] - T[a * 3 + 2];
      KN[i] = (tx * N[i * 3] + ty * N[i * 3 + 1] + tz * N[i * 3 + 2]) / ds;
      KG[i] = (tx * B[i * 3] + ty * B[i * 3 + 1] + tz * B[i * 3 + 2]) / ds;
      TW[i] = ((N[b * 3] - N[a * 3]) * B[i * 3] + (N[b * 3 + 1] - N[a * 3 + 1]) * B[i * 3 + 1] + (N[b * 3 + 2] - N[a * 3 + 2]) * B[i * 3 + 2]) / ds;
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); y1 = Math.max(y1, P[i * 3 + 1]); }
    this.bb = { x0: x0 - 1.2, x1: x1 + 1.2, z0: z0 - 1.2, z1: z1 + 1.2, y1: y1 + 1 };
    const gx = this.gx = x0 - 1, gz = this.gz = z0 - 1, gw = this.gw = Math.ceil((x1 - x0 + 2) / CELL), gh = this.gh = Math.ceil((z1 - z0 + 2) / CELL);
    const cnt = new Int32Array(gw * gh + 1), cell = i => Math.floor((P[i * 3] - gx) / CELL) * gh + Math.floor((P[i * 3 + 2] - gz) / CELL);
    for (let i = 0; i < n; i++) cnt[cell(i) + 1]++;
    for (let c = 0; c < gw * gh; c++) cnt[c + 1] += cnt[c];
    const at = cnt.slice(), ids = new Int32Array(n); for (let i = 0; i < n; i++) ids[at[cell(i)]++] = i;
    this.cellStart = cnt; this.cellIds = ids;
  },
  // Every sample filed within a cell of (x, z).
  _each(x, z, fn) {
    const cx = Math.floor((x - this.gx) / CELL), cz = Math.floor((z - this.gz) / CELL), S = this.cellStart, I = this.cellIds;
    for (let a = cx - 1; a <= cx + 1; a++) {
      if (a < 0 || a >= this.gw) continue;
      for (let b = cz - 1; b <= cz + 1; b++) { if (b < 0 || b >= this.gh) continue; const c = a * this.gh + b; for (let q = S[c]; q < S[c + 1]; q++) fn(I[q]); }
    }
  },

  update(dt, k) {
    this.t += dt;
    if (!this.built && !this.building) this.building = this._build(k);
    if (this.building) {
      for (const t0 = performance.now(); performance.now() - t0 < (LOWMEM ? 4 : 6);) { const r = this.building.next(); if (r.done) { this.building = null; this.built = true; this._done(k); break; } }
    }
    if (this.built && !this.solid && k.plan.stripped) this._solidify(k);
    // (the loading dock's fit-out, src/furnish.js trackDock, is drawn with the building's but held back from plan.obstacles until
    // the dealing round the building is done: in as soon as it is, built or not)
    if (!this.dockSolid && k.plan.stripped) { this.dockSolid = true; for (const o of k.plan.trackSolids || []) k.plan.obstacles.push(o); }
    const v = k.v;
    if (v.kind === 'car') v.deckCatch = this.ready && this.solid ? this.catch : null;      // (src/vehicles.js asks this every step: onto the deck?)
    if (!this.S && v.deckCam) this._camAim(dt);      // (just off the track: the camera comes back level)
    const near = !!this.S || k.inRoom(TRACK_ROOM, 1.5) || (k.inRoom(DOORS, 0) && k.inRoom(TRACK_ROOM, 14));      // (B1-north is a long corridor: only its end by the doorway)
    this.g.visible = this.ready && near;
    if (this.dock) this.dock.update(dt, this.ready && near);      // (the dock's shutters, src/trackdock.js: they go on rolling, and the wall is whole again while the room is not drawn)
    if (!this.ready || !near) { this._hud(null); return; }
    // (no line on coming in: the track is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    // The room's working lights (src/lights.js) come on by themselves, as a gallery wakes, unless its switch has been thrown
    // this game (switched off, it stays off); and what dresses the room shows by them.
    const st = k.museum.rooms[TRACK_ROOM], L = k.G.lights;
    if (st && st.sw === undefined && L && L.active && L.set) L.set(TRACK_ROOM, true);
    if (st && this.room && st.work !== this.lv) { this.lv = st.work; this.room.level(st.work); if (this.dock) this.dock.level(st.work); this.mats.track.emissiveIntensity = 0.1 + 0.16 * st.work; }
    // the boosters' tyres turn, the skull's eyes glow, what was knocked flying flies
    this._spin(this.wheelA = (this.wheelA + dt * 34) % (Math.PI * 2));
    const flash = Math.max(0, (this.eyeFlash || 0) - this.t);
    this.eyeMat.color.setRGB(1, 0.12 + flash * 0.8, 0.06 + flash * 0.6).multiplyScalar(0.85 + 0.25 * Math.sin(this.t * 3.2) + flash * 0.7);
    this._boxes(dt, k); this._shards(dt); this.puffs.update(dt);
    if (this.chomp && this.t > this.chomp) { this.chomp = 0; k.synth.note(85, 0.35, { type: 'sawtooth', vol: 0.06, to: 45 }); k.synth.noise(0.15, { vol: 0.05, lp: 500 }); }
    // smashed a while ago, and nobody about: put back
    const far = (c, r) => !this.S && (v.pos.x - c.x) ** 2 + (v.pos.z - c.z) ** 2 > r * r;
    if (this.boxStack.burst && this.t - this.boxStack.at > RESET && far(this.boxStack.c, 4)) this._restack(true);
    if (this.glass.broken && this.t - this.glass.at > RESET && far(this.glass.c, 4)) this._reglaze(true);
    // the lap's clock
    if (this.lap) { this.lap.t += dt; if (this.lap.t > 300) this.lap = null; }
    if (this.t > this.show) this._hud(this.lap && this.S ? `Orange track  ${this.lap.t.toFixed(2)} s` + (this.timer.best ? `   best ${this.timer.best.toFixed(2)} s` : '') : null);
  },
  reset(k) { if (this.S) this._let(); this.lap = null; this._hud(null); if (this.ready) { this._restack(false); this._reglaze(false); } if (this.dock) this.dock.reset(); },
  // At a dock door's control box: its card (OPEN or CLOSE, as any switch's). Not while riding the track.
  near(v, k) { return this.dock && this.ready && !this.S && k.inRoom(TRACK_ROOM, 0) ? this.dock.near(v) : null; },
  _hud(text, hold) { if (text === this.hudText && !hold) return; this.hudText = hold ? null : text; this.timer.hud(text, hold); },

  // ============================================================ building it

  *_build(k) {
    const C = this.C, mk = C.marks, P = C.p, T = C.t, N = C.nrm, B = C.b;
    this.env = showEnv();
    const M = this.mats = {
      track: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, emissive: 0xff5000, emissiveIntensity: 0.1 }),
      post: new THREE.MeshStandardMaterial({ color: 0x8e959e, roughness: 0.45, metalness: 0.55, envMap: this.env, envMapIntensity: 0.6 }),      // galvanised steel, as the racking's frames
      yellow: new THREE.MeshStandardMaterial({ color: 0xffc414, roughness: 0.45, emissive: 0x4a3600, emissiveIntensity: 0.4 }),
      black: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.75 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8ccd4, roughness: 0.3, metalness: 0.8, envMap: this.env, envMapIntensity: 1.1 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.07, metalness: 1, envMap: this.env, envMapIntensity: 2.0 }),
      board: new THREE.MeshStandardMaterial({ map: checks(), roughness: 0.5, emissive: 0x222222, emissiveIntensity: 0.3 }),
      line: new THREE.MeshStandardMaterial({ map: checks(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
      wood: new THREE.MeshStandardMaterial({ color: 0xb48a58, roughness: 0.8 }),
    };
    M.board.map.repeat.set(3.5, 1); M.line.map.repeat.set(2, 0.5);
    // ---- the track
    this.g.add(this._trackMesh(M.track)); yield;
    // ---- what holds it up
    const parts = k.parts(), solids = this.solids, fy = this.R.y;
    const box = (x0, x1, y0, y1, z0, z1) => solids.push({ x0, x1, y0, y1, z0, z1 });
    const rod = (a, b, r, mat, solid = true) => {
      const d = tmp.subVectors(b, a), L = d.length(); if (L < 1e-3) return;
      const geo = new THREE.CylinderGeometry(r, r, L, 10);
      Q.setFromUnitVectors(tmp2.set(0, 1, 0), d.normalize()); M4.compose(tmp2.addVectors(a, b).multiplyScalar(0.5), Q, new THREE.Vector3(1, 1, 1));
      parts.add(geo, mat, M4.clone());
      if (solid && Math.min(a.y, b.y) < 1.2) box(Math.min(a.x, b.x) - r - 0.03, Math.max(a.x, b.x) + r + 0.03, fy, Math.max(a.y, b.y), Math.min(a.z, b.z) - r - 0.03, Math.max(a.z, b.z) + r + 0.03);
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
      for (const sd of [-1, 1]) { const top = at(i, sd * e, -DECK - 0.03); rod(V(top.x, fy, top.z), top, 0.035, M.post); parts.add(new THREE.BoxGeometry(0.2, 0.03, 0.2), M.post, top.x, fy + 0.015, top.z); }
      parts.add(new THREE.BoxGeometry(2 * e + 0.1, 0.05, 0.09), M.post, frameAt(i, at(i, 0, -DECK - 0.03)));
    }
    yield;
    // the loop: hung from one post on the far side of it from the middle of the room, an arm out over its top (which is
    // over where it goes in and comes out, 0.9 to the left: the post clear of both)
    {
      const i0 = mk.loopIn.i, li = Math.round((mk.loopIn.i + mk.loopOut.i) / 2), top = at(li, 0, 0), lf = V(-B[i0 * 3], 0, -B[i0 * 3 + 2]);
      const a = V(top.x - lf.x * 1.25, fy, top.z - lf.z * 1.25), b = V(top.x, fy, top.z), y = top.y + DECK + 0.06;
      rod(a, V(a.x, y, a.z), 0.05, M.post); rod(V(a.x, y, a.z), V(b.x, y, b.z), 0.04, M.post);
      parts.add(new THREE.BoxGeometry(0.16, 0.08, 0.5), M.post, frameAt(li, at(li, 0, -DECK - 0.04)));
    }
    // the twist: rings round it, each on two legs (round its axis, which is along the way in, 0.6 over the deck; the
    // last short of the skull's teeth)
    {
      const a = mk.pretzel.i, b = mk.pretzelOut.i, f = V(T[a * 3], 0, T[a * 3 + 2]).normalize(), y = P[a * 3 + 1] + 0.6;
      const len = (P[b * 3] - P[a * 3]) * f.x + (P[b * 3 + 2] - P[a * 3 + 2]) * f.z;
      for (const u of [0.02, 0.26, 0.5, 0.74, 0.93]) {
        const c = V(P[a * 3] + f.x * len * u, y, P[a * 3 + 2] + f.z * len * u);
        const ring = new THREE.TorusGeometry(0.86, 0.035, 8, 40); Q.setFromUnitVectors(V(0, 0, 1), f); M4.compose(c, Q, V(1, 1, 1)); parts.add(ring, M.post, M4.clone());
        const side = V(f.z, 0, -f.x);
        for (const sd of [-1, 1]) rod(V(c.x + side.x * sd * 0.75, fy, c.z + side.z * sd * 0.75), V(c.x + side.x * sd * 0.42, y - 0.75, c.z + side.z * sd * 0.42), 0.04, M.post);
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
          if (base.y < 1) box(base.x - 0.28, base.x + 0.28, fy, base.y + 0.2, base.z - 0.28, base.z + 0.28);
        }
        M4.makeBasis(V(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]), V(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]), nv); M4.setPosition(at(i, 0, 0.006));
        parts.add(new THREE.PlaneGeometry(0.7, 0.9), this.arrowMat || (this.arrowMat = new THREE.MeshBasicMaterial({ map: chevrons(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), M4.clone());
      }
      this.wheels = new THREE.InstancedMesh(wheel, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2 }), bases.length);
      this.wheels.frustumCulled = false; this.wheels.bases = bases; this.wheelA = 0; this.g.add(this.wheels); this._spin(0);
    }
    // ---- the start gate: a chequered line across the deck, and a plain steel gantry over it with a chequered board
    {
      const i = mk.gate.i, e = LANE + 0.3, h = 1.25;
      for (const sd of [-1, 1]) { const p = at(i, sd * e, 0); rod(V(p.x, fy, p.z), V(p.x, p.y + h, p.z), 0.035, M.post); parts.add(new THREE.BoxGeometry(0.2, 0.03, 0.2), M.post, p.x, fy + 0.015, p.z); }
      parts.add(new THREE.BoxGeometry(2 * e + 0.08, 0.05, 0.05), M.post, frameAt(i, at(i, 0, h)));
      parts.add(new THREE.BoxGeometry(0.9, 0.24, 0.02), M.board, frameAt(i, at(i, 0, h - 0.15)));
      M4.makeBasis(V(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]), V(T[i * 3], T[i * 3 + 1], T[i * 3 + 2]), V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2])); M4.setPosition(at(i, 0, 0.004));
      parts.add(new THREE.PlaneGeometry(2 * LANE, 0.12), M.line, M4.clone());
    }
    yield;
    // ---- the boxes on a trestle, in the air over the first jump
    {
      const gp = this.gaps.find(q => q.a === mk.boxGap.i) || this.gaps[0], mid = Math.round((gp.a + gp.b) / 2), c = at(mid, 0, 0), top = 1.4;
      const f = V(T[mid * 3], 0, T[mid * 3 + 2]).normalize(), side = V(f.z, 0, -f.x);
      const legs = [[-0.6, -0.22], [0.6, -0.22], [-0.6, 0.22], [0.6, 0.22]];
      parts.add(new THREE.BoxGeometry(1.3, 0.05, 0.5), M.wood, frameAt(mid, V(c.x, top - 0.025, c.z)));
      for (const [u, w] of legs) { const x = c.x + side.x * u + f.x * w, z = c.z + side.z * u + f.z * w; rod(V(x, fy, z), V(x, top - 0.05, z), 0.03, M.post); }
      const mat = new THREE.MeshStandardMaterial({ map: cardboard(), roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.2 }), geo = new THREE.BoxGeometry(BOX, BOX, BOX); mat.emissiveMap = mat.map;
      this.boxList = []; this.boxMesh = new THREE.InstancedMesh(geo, mat, 6); this.boxMesh.frustumCulled = false; this.g.add(this.boxMesh);      // (one draw for the six)
      for (let r = 0; r < 2; r++) for (let q = -1; q <= 1; q++) {
        const mesh = new THREE.Object3D(), home = V(c.x + side.x * q * BOX * 1.02, top + BOX / 2 + r * BOX * 1.01, c.z + side.z * q * BOX * 1.02);      // (where each one is: drawn by boxMesh)
        const yaw = Math.atan2(f.x, f.z) + (rnd() - 0.5) * 0.12;
        mesh.position.copy(home); mesh.rotation.y = yaw;
        this.boxList.push({ mesh, home: home.clone(), yaw, v: V(0, 0, 0), w: V(0, 0, 0), rest: true, b: { x: home.x, z: home.z, y: 0, hw: BOX / 2, hd: BOX / 2, vx: 0, vz: 0 } });
      }
      this._boxSync();
      this.boxStack = { burst: false, at: 0, c: c.clone(), min: V(c.x - 0.75, top, c.z - 0.75), max: V(c.x + 0.75, top + 2 * BOX + 0.05, c.z + 0.75) };
    }
    // ---- the pane of glass, framed, over the second jump
    {
      const gp = this.gaps.find(q => q.a === mk.glassGap.i) || this.gaps[1], mid = Math.round((gp.a + gp.b) / 2), c0 = at(mid, 0, 0);
      const f = V(T[mid * 3], 0, T[mid * 3 + 2]).normalize(), side = V(f.z, 0, -f.x), hw = 0.68, y0 = c0.y - 0.08, y1 = c0.y + 1.0, c = V(c0.x, (y0 + y1) / 2, c0.z);
      for (const sd of [-1, 1]) { const x = c.x + side.x * sd * (hw + 0.06), z = c.z + side.z * sd * (hw + 0.06); rod(V(x, fy, z), V(x, y1 + 0.08, z), 0.04, M.steel); }
      for (const y of [y0 - 0.04, y1 + 0.04]) rod(V(c.x - side.x * (hw + 0.1), y, c.z - side.z * (hw + 0.1)), V(c.x + side.x * (hw + 0.1), y, c.z + side.z * (hw + 0.1)), 0.03, M.steel, false);
      this.glassMat = new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.26, roughness: 0.03, metalness: 0.2, envMap: this.env, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw, y1 - y0), this.glassMat); pane.position.copy(c); pane.rotation.y = Math.atan2(f.x, f.z); this.g.add(pane);
      this.glass = { pane, broken: false, at: 0, c, n: f.clone(), u: side.clone(), hw, hh: (y1 - y0) / 2 };
      // the shards it breaks into: an instanced triangle, scaled each its own way
      const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.4, 0, 0.55, -0.3, 0, -0.1, 0.6, 0], 3)); tri.computeVertexNormals();
      const NS = LOWMEM ? 40 : 72, sm = new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.6, roughness: 0.02, metalness: 0.3, envMap: this.env, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });      // (lying on the concrete, and over its paint and the lamps' pools: kept in front of them)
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
      const back = (u, w) => V(c.x + f.z * u * S + f.x * w * S, fy, c.z - f.x * u * S + f.z * w * S);
      const tp = back(0, 0.15);
      parts.add(new THREE.TorusGeometry(0.95, 0.28, 14, 40), M.black, tp.x, fy + 0.28, tp.z, Math.PI / 2, 0, 0);
      parts.add(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 24), M.steel, tp.x, fy + 0.2, tp.z);
      for (const sd of [-1, 1]) { const q = back(sd * 0.3, -0.33); rod(V(q.x, fy, q.z), V(q.x, base + 0.36 * S, q.z), 0.11, M.chrome); }
      box(c.x - 1.5, c.x + 1.5, fy, base + 1.02 * S, c.z - 1.9, c.z + 1.7);
      this.skull = { c, f };
    }
    parts.done(this.g);
    yield;
    // ---- the room round it (src/toytrackroom.js): its lamps
    this.room = yield* dressRoom(k, { R: this.R, solids, rnd, course: C });
    for (const m of this.room.meshes) this.g.add(m);
    this.dock = buildDock(k, this.R, this.g);      // its two roller shutters, worked, and what is behind them
    this.lv = -1;
    this.puffs = k.puffs(LOWMEM ? 90 : 160, { color: 0xffaa33, size: 0.08 });
    yield;
  },
  // The track: its cross-section (a deck with a rail each side, flat-shaded) swept along the course, except over the gaps;
  // capped where it stops at a lip and starts again at a landing. Where a side has no rail (a way on from the floor) the
  // deck runs on flat over where the rail would be, and down a short apron to the floor. Brighter on the rails' tops, a
  // darker band at every join.
  _trackMesh(mat) {
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b, L = LANE, W = RAIL_W, H = RAIL_H, D = DECK, fy = this.R.y;
    const full = [[-L, 0], [L, 0], [L, H], [L + W, H], [L + W, -D], [-L - W, -D], [-L - W, H], [-L, H]];
    const prof = (i) => {
      const r = C.railR[i], l = C.railL[i], drop = Math.max(D, (P[i * 3 + 1] - fy) / Math.max(0.5, N[i * 3 + 1])), o = full.slice();
      if (!r) { o[2] = [L, 0]; o[3] = [L + W, 0]; o[4] = [L + W + 0.16, -drop]; }
      if (!l) { o[5] = [-L - W - 0.16, -drop]; o[6] = [-L - W, 0]; o[7] = [-L, 0]; }
      return o;
    };
    const shade = [1, 0.92, 1.12, 0.86, 0.62, 0.86, 1.12, 0.92];
    const pos = [], nor = [], col = [], idx = [];
    const pt = (i, d, n) => [P[i * 3] + B[i * 3] * d + N[i * 3] * n, P[i * 3 + 1] + B[i * 3 + 1] * d + N[i * 3 + 1] * n, P[i * 3 + 2] + B[i * 3 + 2] * d + N[i * 3 + 2] * n];
    const dir = (i, d, n) => [B[i * 3] * d + N[i * 3] * n, B[i * 3 + 1] * d + N[i * 3 + 1] * n, B[i * 3 + 2] * d + N[i * 3 + 2] * n];
    const orange = [1.0, 0.36, 0.03];
    const tint = (i, e) => { const j = (C.s[i] % 1.22) < 0.05 ? 0.72 : 1, k = shade[e] * j; return [Math.min(1, orange[0] * k), Math.min(1, orange[1] * k), Math.min(1, orange[2] * k)]; };
    const same = (a, b) => C.railR[a] === C.railR[b] && C.railL[a] === C.railL[b] && !C.gap[a] && !C.gap[b];
    for (let e = 0; e < 8; e++) {
      const [fd0, fn0] = full[e], [fd1, fn1] = full[(e + 1) % 8], fl = Math.hypot(fn1 - fn0, fd1 - fd0);
      let prev = -1;
      for (let i = 0; i <= C.n; i++) {
        const ii = i % C.n;
        if (C.gap[ii]) { prev = -1; continue; }
        if (LOWMEM && (ii & 1) && same(ii, (ii + 1) % C.n) && same(ii, (ii - 1 + C.n) % C.n)) continue;      // (on a phone every other sample: 10 cm a step, half the triangles)
        const pr = prof(ii), [d0, n0] = pr[e], [d1, n1] = pr[(e + 1) % 8], l = Math.hypot(n1 - n0, d1 - d0);
        const ed = l > 1e-4 ? -(n1 - n0) / l : -(fn1 - fn0) / fl, en = l > 1e-4 ? (d1 - d0) / l : (fd1 - fd0) / fl;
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
  // What is solid of it, for a toy driving about the room on its wheels. Where the deck lies on the floor, only its rails
  // (the deck itself is driven onto: _catch); where it is low enough to run into, all of it, from the floor up to its rails'
  // tops; where it is high enough to drive under, nothing but what holds it up. Every post, leg and stand; the skull.
  _solidify(k) {
    this.solid = true;
    const C = this.C, P = C.p, B = C.b, N = C.nrm, O = k.plan.obstacles, fy = this.R.y, L = LANE, W = RAIL_W, n = C.n;
    const put = (x0, x1, z0, z1, y1) => O.push({ x0, x1, z0, z1, y0: fy, y1, toytrack: true });
    const corner = (q, d, h, b) => { const x = P[q * 3] + B[q * 3] * d + N[q * 3] * h, y = P[q * 3 + 1] + B[q * 3 + 1] * d + N[q * 3 + 1] * h, z = P[q * 3 + 2] + B[q * 3 + 2] * d + N[q * 3 + 2] * h; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); b[4] = Math.min(b[4], y); b[5] = Math.max(b[5], y); };
    const STEP = 6;
    for (let i = 0; i < n; i += STEP) {
      let ok = true, top = -1e9;
      for (let q = i; q <= Math.min(i + STEP, n - 1); q++) { if (C.gap[q] || N[q * 3 + 1] < 0.5) { ok = false; break; } top = Math.max(top, P[q * 3 + 1]); }
      if (!ok) continue;
      if (top - fy < 0.13) {
        for (const sd of [-1, 1]) {
          const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
          for (let q = i; q <= Math.min(i + STEP, n - 1); q++) if (sd > 0 ? C.railR[q] : C.railL[q]) for (const d of [L - 0.01, L + W + 0.01]) for (const h of [-DECK, RAIL_H]) corner(q, sd * d, h, b);
          if (b[0] < 1e8) put(b[0], b[1], b[2], b[3], b[5]);
        }
        continue;
      }
      const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (let q = i; q <= Math.min(i + STEP, n - 1); q++) for (const sd of [-1, 1]) for (const h of [-DECK, RAIL_H]) corner(q, sd * (L + W), h, b);
      if (b[4] - fy < 0.42) put(b[0], b[1], b[2], b[3], b[5]);
    }
    for (const s of this.solids) O.push({ ...s, toytrack: true });
  },

  // ============================================================ driving it

  // Onto the deck from the floor car (src/vehicles.js, every step): driving onto it where it is at the floor with no rail
  // on that side, or coming down onto it out of the air.
  _catch(v, dt, inp) {
    const k = this.k, G = k.G;
    if (!this.ready || !this.solid || this.S || v !== k.v || v.kind !== 'car' || v.trailer || G.held || G.racing || v.rail) return false;
    const p = v.pos, bb = this.bb;
    if (p.x < bb.x0 || p.x > bb.x1 || p.z < bb.z0 || p.z > bb.z1 || p.y > bb.y1 || p.y < this.R.y - 0.2) return false;
    const air = v.air, vy = air ? v.vy : 0, g = v.gravity || 9.8;
    const q = tmp.set(p.x + v.vel.x * dt, p.y + (air ? vy * dt - 0.5 * g * dt * dt : 0), p.z + v.vel.z * dt);
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b, fy = this.R.y;
    if (air && vy > 0 && this._head(p, q)) { v.bump = Math.max(v.bump || 0, vy); v.vy = -0.2 * vy; return false; }      // (up into the deck from under it: it bumps its roof and drops back)
    let best = -1, bal = 0, bdd = 0, bs = 1e9;
    this._each(q.x, q.z, i => {
      if (C.gap[i]) return;
      const j = i * 3, dx = q.x - P[j], dy = q.y - P[j + 1], dz = q.z - P[j + 2];
      const al = dx * T[j] + dy * T[j + 1] + dz * T[j + 2]; if (Math.abs(al) > 0.05) return;
      const hh = dx * N[j] + dy * N[j + 1] + dz * N[j + 2], dd = dx * B[j] + dy * B[j + 1] + dz * B[j + 2];
      if (!air) {
        if (N[j + 1] < 0.85 || P[j + 1] - fy > 0.2 || Math.abs(dd) > LANE - 0.02 || hh < -0.15 || hh > 0.06) return;
        // (from over the side: only where that side has no rail)
        const d0 = (p.x - P[j]) * B[j] + (p.y - P[j + 1]) * B[j + 1] + (p.z - P[j + 2]) * B[j + 2];
        if (Math.abs(d0) > LANE - 0.02 && (d0 > 0 ? C.railR[i] : C.railL[i])) return;
      } else {
        if (N[j + 1] < 0.3 || Math.abs(dd) > LANE + 0.04 || hh > 0.005) return;
        if ((p.x - P[j]) * N[j] + (p.y - P[j + 1]) * N[j + 1] + (p.z - P[j + 2]) * N[j + 2] < -0.03) return;
        if (v.vel.x * N[j] + vy * N[j + 1] + v.vel.z * N[j + 2] >= 0) return;
      }
      if (Math.abs(al) < bs) { bs = Math.abs(al); best = i; bal = al; bdd = dd; }
    });
    if (best < 0) return false;
    this.pq.copy(v.group.quaternion);
    this._attach(v, best, bal, bdd, tmp2.set(v.vel.x, vy, v.vel.z), air ? v.airT || 0 : 0, air ? { x: v._from.x, z: v._from.z } : null);
    G.ride = this.ride;
    this._drive(dt, inp);
    return true;
  },
  // Does the toy's roof, going up from p to q, meet the deck from underneath? (The owner, 2026-12-09: "I can jump up through
  // the bottom of the track." Only the top of the deck is driven onto; from below, deck and rails are as solid as a ceiling.)
  // The deck's underside is the face of it towards the floor: -DECK under its top the right way up, its top upside down.
  _head(p, q) {
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b, HEAD = 0.13;
    let hit = false;
    this._each(q.x, q.z, i => {
      if (hit || C.gap[i]) return;
      const j = i * 3, ny = N[j + 1]; if (Math.abs(ny) < 0.2) return;
      const dx = q.x - P[j], dy = q.y + HEAD - P[j + 1], dz = q.z - P[j + 2];
      if (Math.abs(dx * T[j] + dy * T[j + 1] + dz * T[j + 2]) > 0.06) return;
      const dd = Math.abs(dx * B[j] + dy * B[j + 1] + dz * B[j + 2]); if (dd > LANE + RAIL_W + CAR_HALF * 0.6) return;
      const h1 = dx * N[j] + dy * N[j + 1] + dz * N[j + 2], h0 = (p.x - P[j]) * N[j] + (p.y + HEAD - P[j + 1]) * N[j + 1] + (p.z - P[j + 2]) * N[j + 2];
      if (ny > 0) { if (h0 < -DECK + 0.005 && h1 > -DECK - 0.012) hit = true; }
      else { const top = dd > LANE - 0.02 ? RAIL_H : 0; if (h0 > top - 0.005 && h1 < top + 0.012) hit = true; }
    });
    return hit;
  },
  // Onto the deck at sample i (al along it, dd across), going at vel; out of the air after airT seconds.
  _attach(v, i, al, dd, vel, airT, from) {
    const C = this.C, k = this.k, F = this._frame(i, 0, this.fr);
    const S = this.S = { from: v, i, f: 0, s: C.s[i], air: null, light: 0, bump: 0, kick: 0, vf: 0, rightK: 40, at: new THREE.Vector3(), d: 0, ut: 0, ub: 0, psi: 0 };
    this._seek(C.s[i] + al);
    S.d = clamp(dd, -(LANE - CAR_HALF), LANE - CAR_HALF);
    const impact = Math.max(0, -vel.dot(F.n));
    S.ut = vel.dot(F.t); S.ub = vel.dot(F.b) * (airT > 0 ? 0.5 : 1);
    const fw = tmp3.copy(FWD).applyQuaternion(this.pq);
    let a = fw.dot(F.t), b = fw.dot(F.b); if (a * a + b * b < 0.04) { a = S.ut >= 0 ? 1 : -1; b = 0; }
    S.psi = Math.atan2(b, a);
    const crash = airT > 0 && tmp3.copy(UP).applyQuaternion(this.pq).dot(F.n) < 0.5;
    if (crash) { S.ut *= 0.4; S.ub *= 0.4; S.rightK = 5; v.squash = 1; k.synth.noise(0.3, { vol: 0.07, lp: 700 }); }
    if (airT > 0.22) { v.landed = { air: airT, dist: from ? Math.hypot(v.pos.x - from.x, v.pos.z - from.z) : 0, impact, crash, flips: 0, spins: 0, hop: false, perfect: false, vert: false }; v.squash = Math.max(v.squash || 0, Math.min(1, impact / 5)); }
    if (impact > 1) { k.synth.noise(0.16, { vol: Math.min(0.07, 0.02 + impact * 0.01), lp: 800 }); S.bump = impact * 0.5; if (this.puffs) this.puffs.emit(F.p.x, F.p.y + 0.05, F.p.z, 8, { spread: 0.3, up: 0.4, life: 0.5, color: 0xffd080 }); }
    v.air = false; v.rail = null; v.vert = null; v.on = null;
  },
  // Let go, leaving the toy where it is (put somewhere else, or taken).
  _let() {
    const G = this.k.G; this.S = null; if (G.ride === this.ride) G.ride = null; this.lap = null; this._hud(null);
  },
  _drive(dt, inp) {
    const k = this.k, S = this.S, v = k.v;
    if (!S || v !== S.from || k.G.held || (S.placed && v.pos.distanceToSquared(S.at) > 0.25)) { this._let(); return; }      // (moved away by something else: a respawn, the guards)
    const g = v.gravity || 9.8, th = v.hands(inp, dt);
    S.kick = Math.max(0, S.kick - dt * 1.6); S.cool = (S.cool || 0) - dt;
    if (v.deckCam) v.deckCam.kick = S.kick;      // (src/main.js chase: the view widens as a booster fires)
    // Space: a hop, as anywhere (off the deck, the way it is going, up by its up: back down onto it, or over a rail to the floor)
    if (inp.jump && !S.air && S.cool <= 0) { this._leave('hop'); S.cool = 0.3; }
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let q = 0; q < n && this.S; q++) { if (this.S.air) this._fly(h, g); else this._roll(h, g, th); }      // (landing makes it a new S: driven on from there)
    if (this.S) this._pose(dt);
  },
  // A step on the deck.
  _roll(h, g, th) {
    const S = this.S, C = this.C, v = S.from, i = S.i, j = (i + 1) % C.n, f = S.f, F = this._frame(i, f, this.fr);
    const kn = this.KN[i] + (this.KN[j] - this.KN[i]) * f, kg = this.KG[i] + (this.KG[j] - this.KG[i]) * f;
    // Pressed onto the deck, or not. (Over a crest the right way up it is held, as a toy car is in its track: only where the
    // deck faces sideways or down, round the loop and the twist, does it come off for going too slowly.)
    const press = S.ut * S.ut * kn + g * F.n.y;
    if (press < -0.4 && F.n.y < 0.3) { if ((S.light += h) > 0.025) { this._leave('fall'); return; } } else S.light = 0;
    // the wheels: the car's own motor, brakes, grip and steering, in its own frame (vf along the way it points, vl across)
    let c = Math.cos(S.psi), s = Math.sin(S.psi), vf = S.ut * c + S.ub * s, vl = -S.ut * s + S.ub * c;
    const vf0 = vf; vf = v.motor(vf, th, h, true);
    // (The tyres drive it only as hard as the deck presses on them. Backed up the loop's way out, the motor alone held it
    // still on a wall 70 degrees steep for as long as the key was down.)
    if ((th < 0 && vf0 <= 0.4) || (th > 0 && vf0 >= 0)) { const dv = vf - vf0, cap = (th < 0 ? 1.0 : 1.8) * Math.max(0, press) * h; if (Math.abs(dv) > cap) vf = vf0 + Math.sign(dv) * cap; }      // (driving, not braking)
    if (th >= 0 && vf0 > 0 && vf < vf0) vf = vf0 - (vf0 - vf) * SLICK;      // (rolling on: only the brakes, the climbs and the rails slow it much)
    S.psi = wrap(S.psi + v.turnRate(vf, clamp(vf / 1.4, -1, 1)) * h);
    // (hands off: it follows the track, whichever way it is going and whichever way round it is. The owner, 2026-12-09: "I'm
    // trying to drive backwards on the track and I can't." It came round to the track's way only going forwards: backing
    // round a corner the deck turned under it, it ended up across the lane against the outside rail and stuck there.)
    if (Math.abs(vf) > 0.5) { const to = Math.cos(S.psi) >= 0 ? 0 : Math.PI * (S.psi < 0 ? -1 : 1); S.psi = wrap(to + wrap(S.psi - to) * Math.exp(-ALIGN * (vf < 0 ? 1.6 : 1) * (1 - Math.min(1, Math.abs(v.steer) * 1.5)) * h)); }
    vl *= Math.exp(-GRIP * v.spec.grip * h);
    c = Math.cos(S.psi); s = Math.sin(S.psi); S.ut = vf * c - vl * s; S.ub = vf * s + vl * c; S.vf = vf;
    // gravity, along the deck and across it; and the deck turning under it (a corner carries it to the outside)
    // (In the pretzel the deck swings out sideways round the twist's axis, 60 cm over it, as it turns over: a jink to the
    // left and back at every end of it, at a booster's speed 130 m/s^2 across the lane, and the toy was slammed into a
    // rail and stopped dead. The twist holds it in its lane as a tube would: its own swing, and most of gravity across it,
    // are the track's, not the toy's.)
    const tube = C.tag[i] === 'roll', kgt = tube ? 0 : kg;
    S.ut -= g * F.t.y * h; S.ub -= g * F.b.y * h * (tube ? 0.35 : 1);
    const ut = S.ut; S.ut += kgt * ut * S.ub * h; S.ub -= kgt * ut * ut * h; S.psi = wrap(S.psi - kgt * ut * h);
    // across the lane: the rails
    S.d += S.ub * h;
    const lim = LANE - CAR_HALF, sd = S.d > 0 ? 1 : -1;
    if (S.d * sd > lim) {
      if (sd > 0 ? C.railR[i] : C.railL[i]) {
        S.d = sd * lim;
        const into = S.ub * sd;
        if (into > 0) {
          if (into > 0.9) { S.ub = -0.35 * S.ub; this._clack(into); S.bump = Math.max(S.bump, into * 0.6); } else S.ub = 0;
          S.ut -= Math.sign(S.ut) * Math.min(Math.abs(S.ut), 0.02 * into);      // (scraping round a corner on the outside rail costs a little, not the corner)
        }
        if (Math.sin(S.psi) * sd > 0) { const to = Math.cos(S.psi) >= 0 ? 0 : Math.PI * Math.sign(S.psi); S.psi += (to - S.psi) * (1 - Math.exp(-18 * h)); }      // (scraping along it turns it to run along it)
      } else if (S.d * sd > LANE + 0.02) { this._leave('side'); return; }
    }
    // along
    const s0 = S.s; this._seek(S.s + S.ut * h);
    this._passing(s0, S.s);
    if (this.S === S && (C.gap[S.i] || C.gap[(S.i + 1) % C.n])) this._leave('jump');
  },
  // Off the deck: off a lip into a jump, over the side, or let go of (too slow, the deck facing down).
  _leave(kind) {
    const S = this.S, C = this.C, k = this.k;
    // (Off a lip, the way the lip points: a fast step can carry it a sample into the gap, whose line is near flat, and it
    // flew off the box jump level, under its landing.)
    // (Backing into a gap, from its landing: off the landing's lip, not the kicker's on the far side of the gap.)
    let i = S.i, f = S.f;
    if (kind === 'jump' && S.ut < 0) { for (let q = 0; q < 80 && C.gap[i]; q++) i = (i + 1) % C.n; f = 0; }
    else if (kind === 'jump') { for (let q = 0; q < 40 && C.gap[i]; q++) i = (i - 1 + C.n) % C.n; if (i !== S.i || C.gap[(i + 1) % C.n]) f = 0; }
    const F = this._frame(i, f, this.fr);
    const p = new THREE.Vector3().copy(F.p).addScaledVector(F.b, S.d), vel = new THREE.Vector3().copy(F.t).multiplyScalar(S.ut).addScaledVector(F.b, S.ub);
    if (kind === 'side' && F.p.y - this.R.y < 0.25 && F.n.y > 0.8) { this._toFloor(p, vel, false); return; }      // (where it is at the floor: just driven off)
    const w = new THREE.Vector3();
    if (kind === 'fall') {
      // turning over as the deck was turning it, and a little more
      w.copy(F.b).multiplyScalar(this.KN[i]).addScaledVector(F.n, -this.KG[i]).addScaledVector(F.t, this.TW[i]).multiplyScalar(S.ut);
      w.add(tmp3.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(2));
      k.synth.noise(0.5, { vol: 0.04, lp: 900 });      // (no line: it falls, and that says it)
    } else if (kind === 'side') w.copy(F.t).multiplyScalar(3 * Math.sign(S.d));
    else if (kind === 'hop') { vel.addScaledVector(F.n, 3.0 * S.from.spec.jump); k.synth.note(520, 0.08, { type: 'square', vol: 0.03, to: 760 }); }
    else k.synth.noise(0.25, { vol: 0.03, lp: 2000 });
    S.air = { p, vel, t: 0, w, tumble: kind !== 'jump' && kind !== 'hop', hop: kind === 'hop', from: p.clone() };
  },
  // A step in the air, still the track's: down onto the deck, or handed to the car's own wheels just over the floor.
  _fly(h, g) {
    const S = this.S, A = S.air, k = this.k, R = this.R;
    const p0 = tmp3.copy(A.p);
    A.vel.y -= g * h; A.p.addScaledVector(A.vel, h); A.t += h;
    if (A.tumble) { const wl = A.w.length(); if (wl > 1e-4) { Q.setFromAxisAngle(tmp.copy(A.w).divideScalar(wl), wl * h); this.pq.premultiply(Q).normalize(); } A.w.multiplyScalar(Math.exp(-0.3 * h)); }
    this._hits(p0, A.p, A.vel);
    // the ceiling, the walls and what stands about
    const top = R.y + R.h - 0.15; if (A.p.y > top) { A.p.y = top; if (A.vel.y > 0) A.vel.y *= -0.2; }
    const push = this._push || (this._push = { x: 0, y: 0, z: 0 });
    if (confine(k.plan, A.p, 0.16, false, push)) { const l = Math.hypot(push.x, push.z); if (l > 1e-6) { const nx = push.x / l, nz = push.z / l, into = A.vel.x * nx + A.vel.z * nz; if (into < 0) { A.vel.x -= nx * into * 1.3; A.vel.z -= nz * into * 1.3; } } }
    const i = A.t > 0.05 ? this._landing(p0, A.p, A.vel) : -1;      // (not straight back onto the lip it left)
    if (i >= 0) { this._attach(S.from, i, this.pr.al, this.pr.dd, A.vel, A.t, A.from); return; }
    if (A.p.y < R.y + 0.005 || (A.vel.y < 0 && A.p.y < R.y + 0.14 && !this._over(A.p)) || A.t > 4) this._toFloor(A.p, A.vel, A.tumble);
  },
  // Where (if anywhere) the step p0 to p1 comes down through the top of the deck: the sample, or -1.
  _landing(p0, p1, vel) {
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b;
    let best = -1, bs = 1e9;
    this._each(p1.x, p1.z, i => {
      if (C.gap[i]) return;
      const j = i * 3; if (N[j + 1] < 0.3) return;
      const dx = p1.x - P[j], dy = p1.y - P[j + 1], dz = p1.z - P[j + 2], al = dx * T[j] + dy * T[j + 1] + dz * T[j + 2];
      if (Math.abs(al) > 0.06 || Math.abs(al) >= bs) return;
      const hh = dx * N[j] + dy * N[j + 1] + dz * N[j + 2]; if (hh > 0) return;
      if ((p0.x - P[j]) * N[j] + (p0.y - P[j + 1]) * N[j + 1] + (p0.z - P[j + 2]) * N[j + 2] < -0.03) return;
      if (vel.x * N[j] + vel.y * N[j + 1] + vel.z * N[j + 2] >= 0) return;
      const dd = dx * B[j] + dy * B[j + 1] + dz * B[j + 2]; if (Math.abs(dd) > LANE + 0.04) return;
      bs = Math.abs(al); best = i; this.pr.al = al; this.pr.dd = dd;
    });
    return best;
  },
  // Is there deck under p, within half a metre? (Then it keeps falling until it lands on it.)
  _over(p) {
    const C = this.C, P = C.p, T = C.t, N = C.nrm, B = C.b; let yes = false;
    this._each(p.x, p.z, i => {
      if (yes || C.gap[i]) return; const j = i * 3; if (N[j + 1] < 0.3) return;
      const dx = p.x - P[j], dy = p.y - P[j + 1], dz = p.z - P[j + 2];
      if (Math.abs(dx * T[j] + dy * T[j + 1] + dz * T[j + 2]) > 0.08) return;
      const hh = dx * N[j] + dy * N[j + 1] + dz * N[j + 2]; if (hh < -0.02 || hh > 0.5) return;
      if (Math.abs(dx * B[j] + dy * B[j + 1] + dz * B[j + 2]) < LANE + 0.04) yes = true;
    });
    return yes;
  },
  // Back to the car's own wheels: at p, going at vel, the way it is turned (upside down as nose over, so that it comes down
  // on its roof and rights itself, as from any jump gone wrong). Off the track, the lap is off.
  _toFloor(p, vel, fell) {
    const S = this.S, k = this.k, v = S.from, A = S.air;
    this._let();
    v.pos.copy(p); v.vel.set(vel.x, 0, vel.z); v.vy = vel.y;
    v.air = true; v.airT = A ? A.t : 0; v._from.x = A ? A.from.x : p.x; v._from.z = A ? A.from.z : p.z;
    if (!A && p.y - this.R.y < 0.1) { v.pos.y = this.R.y; v.vy = 0; v.air = false; }      // (driven off the side where the deck is on the floor: just on, on its wheels)
    v.rail = null; v.on = null; v.vert = null; v.flip = v.spin = 0; v.fromHop = false; v.hopped = false; v.fellOff = false;      // (no line for it: the owner is having every line that tells what happened cut, 2026-12-09)
    E.setFromQuaternion(this.pq, 'YXZ'); let yaw = E.y, tilt = E.x, lean = E.z;
    if (Math.abs(lean) > Math.PI / 2) { yaw += Math.PI; tilt = Math.PI - tilt; lean -= Math.PI * Math.sign(lean); }
    v.yaw = wrap(yaw); v.tilt = wrap(tilt); v.lean = lean;
    v.speed = vel.x * Math.sin(v.yaw) + vel.z * Math.cos(v.yaw);
    v.sync(0);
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
  // The track's frame at sample i, f of the way to the next: p, t, n, b.
  _frame(i, f, o) {
    const C = this.C, j = (i + 1) % C.n, P = C.p, T = C.t, N = C.nrm, g = 1 - f;
    o.p.set(P[i * 3] * g + P[j * 3] * f, P[i * 3 + 1] * g + P[j * 3 + 1] * f, P[i * 3 + 2] * g + P[j * 3 + 2] * f);
    o.t.set(T[i * 3] * g + T[j * 3] * f, T[i * 3 + 1] * g + T[j * 3 + 1] * f, T[i * 3 + 2] * g + T[j * 3 + 2] * f).normalize();
    o.n.set(N[i * 3] * g + N[j * 3] * f, N[i * 3 + 1] * g + N[j * 3 + 1] * f, N[i * 3 + 2] * g + N[j * 3 + 2] * f);
    o.n.addScaledVector(o.t, -o.n.dot(o.t)).normalize(); o.b.crossVectors(o.t, o.n);
    return o;
  },
  // What it went past between s0 and s1: a booster, a corner of the lap, the skull, the start gate.
  _passing(s0, s1) {
    const S = this.S, C = this.C, m = C.marks, k = this.k;
    if (S.ut > 0) {
      const past = s => (s1 >= s0 ? s > s0 && s <= s1 : s > s0 || s <= s1);
      for (const b of m.boosters) if (past(b.s)) this._boost(b);
      if (past(m.skullIn.s)) { this.eyeFlash = this.t + 1.2; k.synth.note(110, 0.5, { type: 'sawtooth', vol: 0.04, to: 70 }); }
      if (past(m.skullOut.s)) this.chomp = this.t + 0.15;
      if (this.lap) { const cp = m.checks[this.lap.cp]; if (cp && past(cp.s)) this.lap.cp++; }
      if (past(m.gate.s)) this._gate();
    } else if (S.ut < 0) {
      const back = s => (s1 <= s0 ? s <= s0 && s > s1 : s <= s0 || s > s1);
      if (back(m.gate.s)) { this.lap = null; this._hud(null); }      // (backed over the line: no lap)
      else if (this.lap && this.lap.cp > 0 && back(m.checks[this.lap.cp - 1].s)) this.lap.cp--;
    }
  },
  // A booster: the spinning tyres throw it on at their speed (straightened up in the lane as they pinch it).
  _boost(b) {
    const S = this.S, k = this.k, F = this.fr;
    const was = S.ut; S.ut = Math.min(VCAP, Math.max(b.v, S.ut + KICK)); S.boosted = { was, now: S.ut };
    S.ub *= 0.3; S.psi *= 0.3; S.kick = 1;
    k.synth.note(180, 0.45, { type: 'sawtooth', vol: 0.045, to: 900 }); k.synth.noise(0.4, { vol: 0.06, lp: 5000 });
    this.puffs.emit(F.p.x, F.p.y + 0.15, F.p.z, 18, { spread: 0.25, up: 1.2, life: 0.6, color: 0xffc040, out: 1.4 });
  },
  // Over the start line, forwards: a lap, if it went the whole way round since the last time; and the next one starts.
  _gate() {
    const k = this.k, L = this.lap, n = this.C.marks.checks.length;
    if (L && L.cp >= n && L.t > 3) {
      const t = L.t, best = !this.timer.best || t < this.timer.best;
      if (best) { this.timer.best = t; try { localStorage.setItem('ah.best.toytrack-drive', String(t)); } catch { /* a private window */ } }
      this._hud(`Orange track  ${t.toFixed(2)} s` + (best ? '  BEST' : `   best ${this.timer.best.toFixed(2)} s`), 3); this.show = this.t + 3;
      k.synth.chime([784, 988, 1175], { gap: 0.09, dur: 0.8 });
      this.laps = (this.laps || 0) + 1; if (this.laps === 1) k.callout('ONE LAP');
    }
    this.lap = { t: 0, cp: 0 };
    this._restack(true); this._reglaze(true);
  },
  _clack(hit) { this.k.synth.note(650 + rnd() * 350, 0.05, { type: 'square', vol: Math.min(0.06, 0.018 + hit * 0.02) }); },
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
    const k = this.k; this.boxStack.burst = true; this.boxStack.at = this.t; vel.multiplyScalar(0.93);
    for (const b of this.boxList) {
      b.rest = false; b.v.set(vel.x * (0.45 + rnd() * 0.35) + (rnd() - 0.5) * 3, 1.5 + rnd() * 3, vel.z * (0.45 + rnd() * 0.35) + (rnd() - 0.5) * 3);
      b.w.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(5 + rnd() * 9);
    }
    k.synth.noise(0.35, { vol: 0.1, lp: 900 }); for (let q = 0; q < 5; q++) k.synth.note(80 + rnd() * 70, 0.18, { type: 'triangle', vol: 0.06, at: 0.05 + rnd() * 0.35 });
    const c = this.boxStack.min; this.puffs.emit(c.x + 0.75, c.y + 0.4, c.z + 0.75, 24, { spread: 0.5, up: 1.2, life: 1.0, color: 0xc8a070, out: 1.5 });
  },
  _shatter(vel, p) {
    const k = this.k, gl = this.glass; gl.broken = true; gl.at = this.t; gl.pane.visible = false; this.shardMesh.visible = true;
    vel.multiplyScalar(0.96);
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
        if (s.p.y < R.y + 0.018) { s.p.y = R.y + 0.018; if (Math.abs(s.v.y) > 1.2) { s.v.y *= -0.25; s.v.x *= 0.5; s.v.z *= 0.5; s.w.multiplyScalar(0.4); } else { s.rest = true; s.q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, rnd() * 6.28)); } }
      }
      M4.compose(s.p, s.q, sc.setScalar(s.s)); this.shardMesh.setMatrixAt(i, M4);
    });
    this.shardMesh.instanceMatrix.needsUpdate = true;
    if (moving && rnd() < 0.15) this.k.synth.note(3000 + rnd() * 3000, 0.06, { type: 'sine', vol: 0.012 });
  },
  // Back as they were (`pop`: with a puff, as a toy box would be put back).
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
  // The toy, where the track has it: on the deck, turned to it; or in the air. Its own state kept up for everything else
  // that asks (yaw, nose down, lean, speed), and drawn turned exactly as it is.
  _pose(dt) {
    const S = this.S, v = S.from, F = this.fr;
    let vel;
    if (S.air) {
      const A = S.air; v.pos.copy(A.p); vel = A.vel;
      if (!A.tumble && !A.hop) {      // (off a lip: its nose comes round to the way it is flying, gently)
        const f = tmp.copy(vel).normalize(), u = tmp2.copy(UP).applyQuaternion(this.pq); u.addScaledVector(f, -u.dot(f));
        if (u.lengthSq() > 1e-4) { u.normalize(); M4.makeBasis(tmp3.crossVectors(u, f), u, f); Q.setFromRotationMatrix(M4); this.pq.slerp(Q, 1 - Math.exp(-dt * 3)); }
      }
      v.air = true; v.airT = A.t;
    } else {
      this._frame(S.i, S.f, F);
      v.pos.copy(F.p).addScaledVector(F.b, S.d);
      vel = tmp3.copy(F.t).multiplyScalar(S.ut).addScaledVector(F.b, S.ub);
      const f = tmp.copy(F.t).multiplyScalar(Math.cos(S.psi)).addScaledVector(F.b, Math.sin(S.psi));
      M4.makeBasis(tmp2.crossVectors(F.n, f), F.n, f); Q.setFromRotationMatrix(M4);
      this.pq.slerp(Q, 1 - Math.exp(-dt * S.rightK)); S.rightK = Math.min(40, S.rightK + dt * 8);
      v.air = false; v.airT = 0;
    }
    v.vel.set(vel.x, 0, vel.z); v.vy = vel.y;
    const fw = tmp2.copy(FWD).applyQuaternion(this.pq); v.speed = S.air ? vel.dot(fw) : S.vf;
    E.setFromQuaternion(this.pq, 'YXZ'); v.yaw = E.y; v.tilt = E.x; v.lean = E.z;
    v.roll = 0; v.pitch = 0; v.on = null; v.rail = null; v.vert = null;
    v.squash = Math.max(0, (v.squash || 0) - dt * 5); v.bump = Math.max(v.bump || 0, S.bump); S.bump = 0;
    v.sync(dt);
    v.group.quaternion.copy(this.pq);
    S.at.copy(v.pos); S.placed = true;
    this._camAim(dt);
  },
  // How firmly the camera is held to the deck at s: 1 through the pretzel, easing to 0 over the metre and a half before it
  // and the metre after it.
  _twistHold(s) {
    const m = this.C.marks, a = m.pretzel.s, b = m.pretzelOut.s, ss = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
    return s < a ? ss(1 - (a - s) / 1.5) : s > b ? ss(1 - (s - b) / 1.0) : 1;
  },
  // The chase camera's frame on the track (src/main.js chase: v.deckCam): behind the toy along the way it points, and
  // above it by the deck's up, so that round the loop and the twist the room turns about the toy, not the toy in the room.
  // Eased, so it never snaps; falling or off the track, it comes back round to the room's up.
  _camAim(dt) {
    const v = this.k.v, S = this.S;
    let D = v.deckCam;
    if (!D) { D = v.deckCam = { f: new THREE.Vector3(Math.sin(v.yaw), 0, Math.cos(v.yaw)), u: UP.clone(), q: new THREE.Quaternion() }; M4.makeBasis(tmp.crossVectors(D.u, D.f), D.u, D.f); D.q.setFromRotationMatrix(M4); }
    if (S && !(S.air && S.air.tumble)) Q2.copy(this.pq);
    else {
      const vx = S ? S.air.vel.x : v.vel.x, vz = S ? S.air.vel.z : v.vel.z, l = Math.hypot(vx, vz);
      const f = l > 1 ? tmp.set(vx / l, 0, vz / l) : tmp.set(D.f.x, 0, D.f.z); if (f.lengthSq() < 1e-4) f.set(Math.sin(v.yaw), 0, Math.cos(v.yaw)); f.normalize();
      if (!S) f.set(Math.sin(v.yaw), 0, Math.cos(v.yaw));
      M4.makeBasis(tmp2.crossVectors(UP, f), UP, f); Q2.setFromRotationMatrix(M4);
    }
    // Through the pretzel the camera turns over with the deck, in step with it. (The owner, 2026-12-09: "The twist doesn't
    // seem to properly corkscrew the camera." At a booster's 17 m/s each roll is over in a third of a second, and eased at
    // the rate that suits the rest of the track the camera was half a turn behind the deck all the way through and came out
    // still 60 degrees over.) Held to the deck's own frame there (the twist's roll is itself eased in and out, so the camera
    // starts and stops turning gently), let go of again over the metre either side.
    const tw = S && !S.air ? this._twistHold(S.s) : 0;
    // It looks down the twist's axis, not along the deck: the deck winds round the axis steeply (55 degrees off it halfway
    // through each roll), and a camera stood back along the deck's own way was outside the twist looking at its underside.
    if (tw > 0) {
      const F = this._frame(S.i, S.f, this.cfr || (this.cfr = { p: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3() }));
      if (!this.twAx) { const j = this.C.marks.pretzel.i * 3, T = this.C.t; this.twAx = new THREE.Vector3(T[j], 0, T[j + 2]).normalize(); }
      const f = tmp.copy(F.t).lerp(this.twAx, tw); f.addScaledVector(F.n, -f.dot(F.n)).normalize(); if (Math.cos(S.psi) < 0) f.negate();
      M4.makeBasis(tmp2.crossVectors(F.n, f), F.n, f); Q.setFromRotationMatrix(M4); Q2.slerp(Q, tw);
    }
    D.tight = tw;      // (src/main.js chase: the camera's place keeps up with it too)
    D.q.slerp(Q2, 1 - Math.exp(-dt * (S ? 9 + 51 * tw : 4)));      // (out of the pretzel at a booster's speed it was still rolled over going through the skull at 6)
    { const m = this.C.marks, s = S && !S.air ? S.s : -9, inSkull = s > m.skullIn.s - 1.6 && s < m.skullOut.s + 0.4 ? 1 : 0; D.close = (D.close || 0) + (inSkull - (D.close || 0)) * (1 - Math.exp(-dt * 7)); }
    D.f.copy(FWD).applyQuaternion(D.q); D.u.copy(UP).applyQuaternion(D.q);
    if (!S && D.u.y > 0.995 && Math.abs(D.f.y) < 0.05) v.deckCam = null;
  },
});
