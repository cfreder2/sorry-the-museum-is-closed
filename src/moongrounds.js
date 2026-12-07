// The grounds of the Lunar Museum of Art (the owner, 2026-12-08: "the grounds around the lunar museum of art need to be
// updated to be impressive, too"). Their one thing: THE LONG WATER. Two pools of black glass either side of the red carpet,
// from the saucer's ramp to the portico, that hold the night: the dome doubled in them, warm at its foot, the stars, the
// Earth when you look across them towards it. Round it a forecourt of pale moon stone set into the regolith (the dust
// drifted over its edges), a compass of brass and basalt before the door, lit lines leading in from the plain; and the
// mice's own sculpture garden, made of what they had: moon rock and cheese. A cheese arch on the way to their way down, a
// rock arch on the way to the jump park, a balanced cairn, a crown of wedges, a cheese moon in a ring of rock, a tower of
// wheels, and a moon-rock mouse on its plinth looking up at the Earth. Banners on tall poles round it all, stiff on their
// crossbars as flags are where there is no wind. Everything throws its shadow on the ground, away from the low Sun.
//
// No light of its own: the lines, the studs and the pools are emissive or drawn in their shader, and they come up with the
// house lights (setLights). Flush with the plain everywhere a toy drives: nothing here changes the ground's height, so the
// drive in, the arrival and the way to the finale are as they were. The sculptures, the arches' legs and the poles are
// solid (groundsPlan); the pools are glass to drive across.
//
// Kept apart from src/moon.js, which calls groundsPlan() from moonPlan() and buildGrounds() from buildMoon(); and paved(),
// where the toy's dust and tracks are not made (src/moon.js Dust, TyreTracks).

import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from './cosmos.js';

const TAU = Math.PI * 2;
// (as src/moon.js DOME: the dome's centre and its outer radius, the door's half width, the porch's depth)
const DC = { x: 0, z: -22 }, OUT = 16.25, IN = 15.75;
// The forecourt: a rounded oblong from the dome to the saucer, and an apron of stone round the dome's foot.
export const COURT = { x: 13.5, z0: -9, z1: 16, r: 3.5, apron: 2.6 };
// The two pools (each [x0, x1, z0, z1], the glass inside its coping) and the coping's width.
export const POOLS = [[-8.4, -2.6, 3.2, 12.2], [2.6, 8.4, 3.2, 12.2]], COPE = 0.4;
// The red carpet, from the door (just inside it) to under the foot of the saucer's ramp; its half width.
export const CARPET = { z0: DC.z + IN - 0.12, z1: 14.7, half: 1.4 };
// The two gates, either end of the walk across the forecourt in front of the saucer (z), the way down to the west, the jump
// park to the east.
const WALK = 13.9, GATE_X = 13.5;
// The sculptures: [x, z, kind, turn]. (Clear of the carts' parking place, src/voyage.js _cartPark: x 7 to 15 at z 1.7.)
const WORKS = [[-9.6, -3.4, 'moon', 0.3], [9.6, -3.4, 'wheels', 0], [-11.2, 1.8, 'cairn', 0.6], [-11.2, 7.7, 'crown', 0.2], [11.2, 7.7, 'mouse', 0]];
const POLES = [[-13, -1.0], [-13, 4.6], [-13, 10.6], [13, -1.0], [13, 4.6], [13, 10.6]];

const sdBox = (x, z, cx, cz, hx, hz, r) => { const qx = Math.abs(x - cx) - hx + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r; };
const sdCourt = (x, z) => sdBox(x, z, 0, (COURT.z0 + COURT.z1) / 2, COURT.x, (COURT.z1 - COURT.z0) / 2, COURT.r);
const sdApron = (x, z) => Math.abs(Math.hypot(x - DC.x, z - DC.z) - (OUT + COURT.apron / 2)) - COURT.apron / 2;
/** Is this point paved (the forecourt, the apron, the porch, the carpet, the pools' glass)? No dust or tracks there. */
export function paved(x, z) {
  if (Math.min(sdCourt(x, z), sdApron(x, z)) < 0.15) return true;
  return Math.abs(x) < CARPET.half + 0.1 && z > CARPET.z0 - 0.2 && z < CARPET.z1 + 0.2;
}

// The paths of studs out across the plain: from each gate to where it leads (the head of the way down; the jump park's sign).
const PATHS = [[[-GATE_X - 0.6, WALK], [-17.5, 12.2], [-20.6, 9.2], [-23.0, 7.0]], [[GATE_X + 0.6, WALK], [20, 12.4], [28, 10.2], [34, 8.8], [38.6, 8.2]]];

// ---------------------------------------------------------------- the plan --
/** The solid parts, for src/moon.js moonPlan: the plinths and what is on them, the arches' legs and tops, the poles. */
export function groundsPlan(P) {
  const box = (x, z, hx, hz, y1, y0 = -1) => P.obstacles.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0, y1, grounds: true });
  for (const [x, z, kind] of WORKS) box(x, z, 0.98, 0.98, kind === 'cairn' ? 3.3 : kind === 'moon' ? 2.5 : kind === 'mouse' ? 2.7 : 2.3);
  for (const [x, z] of POLES) box(x, z, 0.12, 0.12, 7.2);
  for (const s of [-1, 1]) {
    const x = s * GATE_X;
    for (const e of [-1, 1]) box(x, WALK + e * 1.8, 0.45, 0.42, 1.2);                     // the legs
    for (let k = 0; k <= 6; k++) { const a = Math.PI * k / 6, z = WALK - Math.cos(a) * 1.8, y = 1.0 + Math.sin(a) * 1.8; box(x, z, 0.4, 0.38, y + 0.42, y - 0.38); }      // the arch over
  }
}

// ---------------------------------------------------------------- textures --
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// Cheese: pale gold, mottled, pores and a few bigger holes (it wraps: anything near an edge is drawn again over it).
function cheeseTexture() {
  let sd = 77; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const t = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#e6b44c'; x.fillRect(0, 0, w, h);
    const wrap = (px, py, rad, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (px + dx > -rad && px + dx < w + rad && py + dy > -rad && py + dy < h + rad) f(px + dx, py + dy); };
    for (let i = 0; i < 900; i++) { const px = r() * w, py = r() * h, rad = 6 + r() * 30, c = r() < 0.5 ? '255,226,140' : '190,128,40', a = 0.05 + r() * 0.08;
      wrap(px, py, rad, (X, Y) => { const g = x.createRadialGradient(X, Y, 0, X, Y, rad); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - rad, Y - rad, rad * 2, rad * 2); }); }
    const hole = (X, Y, rad) => {
      x.fillStyle = 'rgba(255,236,170,0.55)'; x.beginPath(); x.ellipse(X, Y + rad * 0.16, rad * 1.1, rad * 1.04, 0, 0, TAU); x.fill();      // (the lip, catching the light)
      const g = x.createRadialGradient(X, Y - rad * 0.3, 0, X, Y, rad); g.addColorStop(0, '#5a3208'); g.addColorStop(0.65, '#8a5416'); g.addColorStop(1, '#c08030'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, rad, 0, TAU); x.fill(); };
    for (let i = 0; i < 160; i++) { const px = r() * w, py = r() * h, rad = 1.2 + r() * 2.6; wrap(px, py, rad + 2, (X, Y) => hole(X, Y, rad)); }
    for (let i = 0; i < 14; i++) { const px = r() * w, py = r() * h, rad = 7 + r() * 16; wrap(px, py, rad + 3, (X, Y) => hole(X, Y, rad)); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// The banners: one strip of six, a picture on each (no words): the crescent and a star, a wedge of cheese, the Earth, the
// dome, a mouse, the saucer. Navy cloth, a gold border, a band of the mice's colours at the foot.
function bannerTexture() {
  const W = 256, H = 640, t = canvasTex(W * 6, H, (x) => {
    const cols = ['#7dffa8', '#7ad8ff', '#ffd27a', '#d7a0ff', '#ff9fc0'];
    for (let k = 0; k < 6; k++) {
      const o = k * W; x.save(); x.translate(o, 0);
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13264a'); g.addColorStop(1, '#0b1630'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#d2a850'; x.lineWidth = 10; x.strokeRect(12, 12, W - 24, H - 24); x.lineWidth = 3; x.strokeRect(26, 26, W - 52, H - 52);
      for (let i = 0; i < 5; i++) { x.fillStyle = cols[(i + k) % 5]; x.fillRect(26 + i * (W - 52) / 5, H - 120, (W - 52) / 5, 26); }
      x.fillStyle = '#d2a850'; x.beginPath(); x.moveTo(26, H - 26); x.lineTo(W / 2, H - 80); x.lineTo(W - 26, H - 26); x.closePath(); x.fill();      // (the swallow-tail's gilt)
      const cx = W / 2, cy = 250;
      if (k === 0) { x.fillStyle = '#f3e7c4'; x.beginPath(); x.arc(cx, cy, 70, 0, TAU); x.fill(); x.fillStyle = '#13264a'; x.beginPath(); x.arc(cx + 30, cy - 18, 62, 0, TAU); x.fill(); star(x, cx + 52, cy + 60, 18, '#ffd27a'); star(x, cx + 20, cy - 96, 10, '#f3e7c4'); }
      if (k === 1) { x.fillStyle = '#f0c058'; x.beginPath(); x.moveTo(cx - 80, cy + 60); x.lineTo(cx + 80, cy + 60); x.lineTo(cx + 80, cy - 10); x.closePath(); x.fill(); x.fillStyle = '#b8792a'; x.fillRect(cx - 80, cy + 60, 160, 16); x.fillStyle = '#8a5416'; for (const [a, b, q] of [[cx + 40, cy + 30, 13], [cx + 62, cy + 10, 7], [cx + 10, cy + 44, 8]]) { x.beginPath(); x.arc(a, b, q, 0, TAU); x.fill(); } }
      if (k === 2) { x.fillStyle = '#2a6fd0'; x.beginPath(); x.arc(cx, cy, 72, 0, TAU); x.fill(); x.fillStyle = '#4fae5a'; for (const [a, b, rx, ry] of [[-22, -20, 30, 22], [26, 18, 24, 30], [-10, 40, 18, 10]]) { x.beginPath(); x.ellipse(cx + a, cy + b, rx, ry, 0.4, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(200,230,255,0.8)'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, 74, 0, TAU); x.stroke(); }
      if (k === 3) { x.fillStyle = '#f3e7c4'; x.fillRect(cx - 82, cy + 20, 164, 50); x.beginPath(); x.arc(cx, cy + 20, 78, Math.PI, 0); x.fill(); x.strokeStyle = '#d2a850'; x.lineWidth = 4; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(cx, cy - 58); x.quadraticCurveTo(cx + i * 46, cy - 40, cx + i * 36, cy + 20); x.stroke(); } x.fillStyle = '#b8503a'; for (let i = -3; i <= 3; i++) x.fillRect(cx + i * 22 - 6, cy + 32, 12, 26); }
      if (k === 4) { x.fillStyle = '#c9c4ba'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 52, cy - 50, 40, 0, TAU); x.fill(); } x.beginPath(); x.arc(cx, cy + 6, 64, 0, TAU); x.fill(); x.fillStyle = '#ffb6c8'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 52, cy - 50, 22, 0, TAU); x.fill(); } x.beginPath(); x.arc(cx, cy + 30, 9, 0, TAU); x.fill(); x.fillStyle = '#13264a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 22, cy - 2, 8, 0, TAU); x.fill(); } }
      if (k === 5) { x.fillStyle = '#9aa6b0'; x.beginPath(); x.ellipse(cx, cy + 10, 92, 24, 0, 0, TAU); x.fill(); x.fillStyle = '#7ad8ff'; x.beginPath(); x.ellipse(cx, cy - 6, 38, 34, 0, Math.PI, 0); x.fill(); for (let i = -3; i <= 3; i++) { x.fillStyle = cols[(i + 5) % 5]; x.beginPath(); x.arc(cx + i * 24, cy + 14, 5, 0, TAU); x.fill(); } x.fillStyle = 'rgba(125,255,168,0.35)'; x.beginPath(); x.moveTo(cx - 20, cy + 30); x.lineTo(cx + 20, cy + 30); x.lineTo(cx + 46, cy + 130); x.lineTo(cx - 46, cy + 130); x.closePath(); x.fill(); }
      x.restore();
    }
  });
  return t;
}
function star(x, cx, cy, r, c) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * 0.42 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); }

// ---------------------------------------------------------------- shapes --
// every part made ready to merge: unindexed, with a normal, a uv and a colour
function prep(g, col = [1, 1, 1]) {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.attributes.normal) g.computeVertexNormals();
  const n = g.attributes.position.count;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.attributes.color) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  g.morphAttributes = {}; return g;
}
const nR = fbm(91), nR2 = fbm(37);
let DETAIL = 3;      // (the rock's roundness: less of it on a phone, buildGrounds)
// A lump of moon rock: rounded (worn by the dust of ages, not broken), pushed about by noise, darker where it sits; uv laid
// across it so the regolith's grain runs over it.
function lump(seed, sx, sy, sz, rough = 0.34) {
  let g = new THREE.IcosahedronGeometry(1, DETAIL); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3(), c = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + rough * (nR(v.x * 1.7 + seed, v.y * 1.7 + v.z * 1.3 + seed * 0.7, 3) - 0.5) + rough * 0.4 * (nR2(v.z * 4.1 + seed, v.x * 4.1 - v.y * 2.3, 2) - 0.5);
    v.multiplyScalar(k); p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
    const f = (0.8 + 0.45 * Math.min(1, Math.max(0, (v.y + 0.9) / 1.4))) * (0.88 + 0.24 * nR2(v.x * 3 + seed, v.z * 3 + v.y, 2));
    c.set([f, f * 0.985, f * 0.955], i * 3);
    uv[i * 2] = (v.x * sx + v.z * sz) * 0.55; uv[i * 2 + 1] = v.y * sy * 0.55;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g.toNonIndexed();
}
const circle = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
// a shape pushed out to `depth`, its faces' uvs in metres times `k`
function extrude(shape, depth, k = 0.5, bevel = 0.04) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: DETAIL > 2 ? 2 : 1, curveSegments: DETAIL > 2 ? 16 : 8 });
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k);
  g.translate(0, 0, -depth / 2); return g;
}

// The plinth every work stands on: eight sides of polished basalt, a brass band round its top.
function plinth(parts, x, z, yaw) {
  parts.basalt.push(new THREE.CylinderGeometry(0.88, 0.98, 0.45, 8).rotateY(yaw + Math.PI / 8).translate(x, 0.225, z), new THREE.CylinderGeometry(0.92, 0.92, 0.04, 8).rotateY(yaw + Math.PI / 8).translate(x, 0.47, z));
  parts.brass.push(new THREE.CylinderGeometry(0.905, 0.905, 0.035, 8, 1, true).rotateY(yaw + Math.PI / 8).translate(x, 0.43, z));
}
const T = (g, x, y, z, yaw = 0) => g.rotateY(yaw).translate(x, y, z);

// The works, each into parts (cheese, rock, basalt, brass), placed in the world. y 0.49 is the plinth's top.
function work(parts, x, z, kind, yaw) {
  const Y = 0.49;
  plinth(parts, x, z, yaw);
  if (kind === 'cairn') {      // balanced stones, a little wedge of cheese on the top
    let y = Y; [[0.62, 0.42], [0.52, 0.38], [0.43, 0.33], [0.34, 0.28], [0.26, 0.22]].forEach(([r, h], i) => { const dx = (i % 2 ? 1 : -1) * 0.07; parts.rock.push(T(lump(11 + i * 7, r * 1.08, h, r, 0.28), x + dx, y + h * 0.82, z, yaw + i)); y += h * 1.62; });
    const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0.22, 0.2); s.closePath(); s.holes.push(circle(0.1, 0.07, 0.035));
    parts.cheese.push(T(extrude(s, 0.22, 2.2, 0.015), x, y - 0.04, z, yaw));
  }
  if (kind === 'moon') {       // a moon of cheese, pitted with its holes, held in a ring of moon rock
    const g = new THREE.SphereGeometry(0.78, 44, 30), p = g.attributes.position, v = new THREE.Vector3(), d = new THREE.Vector3();
    let sd = 5; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const dents = []; for (let i = 0; i < 16; i++) dents.push([new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(), 0.12 + r() * 0.2]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = v.clone().normalize(); let k = 1; for (const [dir, ar] of dents) { const a = Math.acos(Math.min(1, u.dot(d.copy(dir)))); if (a < ar) k = Math.min(k, 1 - 0.18 * Math.sqrt(1 - (a / ar) ** 2) * (ar / 0.3)); } p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    g.computeVertexNormals(); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.6); }
    parts.cheese.push(T(g, x, Y + 1.12, z));
    parts.rock.push(T(lump(31, 0.36, 0.3, 0.36), x, Y + 0.22, z));
    const ring = new THREE.TorusGeometry(1.1, 0.13, 10, 56); { const q = ring.attributes.position, w = new THREE.Vector3(); for (let i = 0; i < q.count; i++) { w.fromBufferAttribute(q, i); const k = 1 + 0.25 * (nR(w.x * 3 + 4, w.y * 3 + w.z * 2, 2) - 0.5); const a = Math.atan2(w.y, w.x), cx = Math.cos(a) * 1.1, cy = Math.sin(a) * 1.1; q.setXYZ(i, cx + (w.x - cx) * k, cy + (w.y - cy) * k, w.z * k); } ring.computeVertexNormals(); }
    const uv = ring.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 0.7);
    ring.rotateX(Math.PI / 2 - 1.05); ring.rotateZ(0.35); parts.rock.push(T(ring, x, Y + 1.12, z, yaw));
  }
  if (kind === 'wheels') {     // a tower of cheese wheels, each with its wedge cut, turned a little more than the last
    for (let i = 0; i < 6; i++) { const R = 0.6 - i * 0.045, s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R, 0.45, TAU - 0.45, false); s.closePath();
      let sd = 40 + i; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      for (let k = 0; k < 3; k++) { const a = 0.9 + r() * 4.4, d = R * (0.35 + r() * 0.4); s.holes.push(circle(Math.cos(a) * d, Math.sin(a) * d, 0.03 + r() * 0.05)); }
      const g = extrude(s, 0.28, 1.6, 0.025).rotateX(-Math.PI / 2); parts.cheese.push(T(g, x + Math.sin(i * 1.3) * 0.05, Y + 0.16 + i * 0.31, z, yaw + i * 0.62)); }
  }
  if (kind === 'crown') {      // a ring of standing wedges, points up, leaning in; a round stone held among them
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, s = new THREE.Shape(); s.moveTo(-0.38, 0); s.lineTo(0.38, 0); s.lineTo(0.04, 1.75); s.closePath();
      s.holes.push(circle(0.05, 0.45, 0.11), circle(-0.12, 0.9, 0.07), circle(0.1, 1.2, 0.05), circle(0.18, 0.2, 0.05));
      const g = extrude(s, 0.3, 0.9, 0.03); g.rotateX(-0.2); g.translate(0, 0, 0.62); g.rotateY(a); parts.cheese.push(T(g, x, Y, z, yaw)); }
    parts.rock.push(T(lump(57, 0.4, 0.38, 0.4), x, Y + 1.1, z));
  }
  if (kind === 'mouse') {      // a mouse of moon rock, sat up on its haunches, looking up at the Earth
    const face = Math.atan2(0.454, -0.891);      // (the Earth's way: src/voyage.js MOON_EARTH, az 27)
    const at = (g, lx, ly, lz) => { g.translate(lx, ly, lz); g.rotateY(face); g.translate(x, Y, z); return g; };
    parts.rock.push(at(lump(3, 0.62, 0.82, 0.56, 0.12), 0, 0.78, -0.06));                                   // the body
    parts.rock.push(at(lump(8, 0.24, 0.2, 0.34, 0.1), -0.24, 0.16, 0.24), at(lump(9, 0.24, 0.2, 0.34, 0.1), 0.24, 0.16, 0.24));      // the feet
    parts.rock.push(at(lump(5, 0.34, 0.34, 0.5, 0.1).rotateX(-0.4), 0, 1.66, 0.22));                        // the head, long, tipped up
    parts.rock.push(at(new THREE.ConeGeometry(0.2, 0.55, 16).rotateX(Math.PI / 2 - 0.4), 0, 1.7, 0.8));       // the snout
    for (const s of [-1, 1]) parts.rock.push(at(lump(14 + s, 0.2, 0.27, 0.06, 0.08).rotateY(s * 0.5).rotateZ(-s * 0.75), s * 0.34, 1.86, 0.02));   // the ears, out to the sides
    for (const s of [-1, 1]) parts.basalt.push(at(new THREE.SphereGeometry(0.06, 12, 8), s * 0.17, 1.84, 0.5));                 // the eyes
    parts.basalt.push(at(new THREE.SphereGeometry(0.06, 10, 8), 0, 1.92, 1.06));                                                   // the nose
    const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.14, -0.5], [0.4, 0.06, -0.72], [0.82, 0.05, -0.38], [0.76, 0.06, 0.18], [0.5, 0.1, 0.5]].map(p => new THREE.Vector3(...p))), 30, 0.055, 8, false);
    parts.rock.push(at(tail, 0, 0, 0));
  }
}
// The gates: on the way to the mice's way down a cheese arch, its holes right through; on the way to the jump park an arch
// of moon-rock blocks with a keystone of cheese. Both span the walk (the arch in the y-z plane, the way through along x).
function gates(parts) {
  { const Ro = 2.2, Ri = 1.4, L = 1.0, s = new THREE.Shape();
    s.moveTo(-Ro, 0); s.lineTo(-Ro, L); s.absarc(0, L, Ro, Math.PI, 0, true); s.lineTo(Ro, 0); s.lineTo(Ri, 0); s.lineTo(Ri, L); s.absarc(0, L, Ri, 0, Math.PI, false); s.lineTo(-Ri, 0); s.closePath();
    [[160, 0.2], [128, 0.26], [96, 0.17], [66, 0.24], [30, 0.2], [10, 0.12]].forEach(([deg, r]) => { const a = deg * Math.PI / 180; s.holes.push(circle(Math.cos(a) * 1.8, L + Math.sin(a) * 1.8, r)); });
    s.holes.push(circle(-1.8, 0.35, 0.16), circle(1.82, 0.62, 0.13), circle(-1.75, 0.82, 0.08));
    const g = extrude(s, 0.75, 0.7, 0.07); g.rotateY(Math.PI / 2); parts.cheese.push(g.translate(-GATE_X, 0, WALK)); }
  { const x = GATE_X;
    for (const e of [-1, 1]) for (let k = 0; k < 2; k++) parts.rock.push(T(lump(70 + k + e * 3, 0.44, 0.3, 0.4, 0.22), x, 0.28 + k * 0.52, WALK + e * 1.8, k + e));
    for (let k = 0; k <= 8; k++) { if (k === 4) continue; const a = Math.PI * k / 8, z = WALK - Math.cos(a) * 1.8, y = 1.05 + Math.sin(a) * 1.8; parts.rock.push(T(lump(90 + k, 0.42, 0.32, 0.4, 0.2).rotateX(-(a - Math.PI / 2)), x, y, z)); }
    const s = new THREE.Shape(); s.moveTo(-0.24, -0.3); s.lineTo(0.24, -0.3); s.lineTo(0.34, 0.32); s.lineTo(-0.34, 0.32); s.closePath(); s.holes.push(circle(0.05, 0.05, 0.07));
    const g = extrude(s, 0.6, 1.2, 0.03); g.rotateY(Math.PI / 2); parts.cheese.push(g.translate(x, 2.92, WALK)); }
}

// ----------------------------------------------------------------- shadows --
// Each solid thing's shadow, as it falls on the flat ground round the forecourt: its own triangles laid down on the ground
// away from the Sun, the plain's Sun (the way its baked shadows and the rocks' fall), so a pole gives a thin line and a
// banner its rectangle along it. Not the full length a Sun 13 degrees up would throw (4.3 times the height: a pole's ran
// thirty metres, past the forecourt and out over the way down; the owner, 2026-12-08, "this shadow is not right"): a
// steady LEN times the height, the shadow paling towards its tip as the plain's soften. Never on ground that is not flat,
// nor over the way down's slot and its walls (`clip`): a point that would be is drawn back along the shadow to its edge.
// (Only the triangles turned to the Sun: a closed shape's are its shadow once over, so it is no darker where it doubles.)
const LEN = 1.6, FADE = 11;
function flatten(geos, sun, clip, all = false) {
  const out = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), h = Math.hypot(sun.x, sun.z), dx = -sun.x / h, dz = -sun.z / h;
  for (const g of geos) {
    const p = g.attributes.position, keep = [], tone = [];
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); if (!all && b.sub(a).cross(c.sub(a)).dot(sun) <= 0) continue;
      for (let k = 0; k < 3; k++) { const x0 = p.getX(i + k), z0 = p.getZ(i + k); let L = Math.max(0, p.getY(i + k)) * LEN;
        while (L > 0 && clip(x0 + dx * L, z0 + dz * L)) L = Math.max(0, L - 0.2);
        keep.push(x0 + dx * L, 0.03, z0 + dz * L); const f = 0.55 * Math.min(1, L / FADE); tone.push(f, f, f); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(tone, 3)); out.push(q);
  }
  return out;
}

// ----------------------------------------------------------------- the paving --
// Stone set into the regolith, drawn in its shader (it is seen from a toy's eye, an inch off it, and from the saucer's top):
// the ground's own colour and grain under it, so the dust can drift over its edge into the plain; slabs in courses with
// a hair of joint between, each its own shade; long slabs down the walk, marble under the portico, rings round the dome;
// a compass of brass and basalt before the door; the pools' basalt coping; lines of light let into it, leading in.
const PAVE_GLSL = `
uniform float uOpen;
varying vec2 vP; varying vec3 vG; varying float vRing;
float ph21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sdBx(vec2 p, vec2 c, vec2 h, float r) { vec2 q = abs(p - c) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float lineAA(float d, float w) { float f = fwidth(d) + 1e-4; return 1.0 - smoothstep(w - f, w + f, abs(d)); }
float jointAA(vec2 g, vec2 size) { vec2 e = min(fract(g), 1.0 - fract(g)) * size, f = fwidth(g) * size + 1e-4; vec2 j = 1.0 - smoothstep(vec2(0.008), vec2(0.008) + f * 1.2, e); return max(j.x, j.y); }
`;
const PAVE_MAP = `
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  vec3 broad = texture2D( map, vMapUv * 0.123 + 0.31 ).rgb, fineG = texture2D( map, vMapUv * 4.7 + 0.17 ).rgb;
  vec3 ground = sampledDiffuseColor.rgb * mix( vec3( 1.0 ), broad * 5.2, 0.5 ) * mix( vec3( 1.0 ), fineG * 5.2, 0.3 ) * vG;
  vec2 P = vP; float dc = length(P - vec2(${DC.x.toFixed(1)}, ${DC.z.toFixed(1)}));
  if (dc < ${(IN - 0.03).toFixed(2)}) discard;
  float sdC = sdBx(P, vec2(0.0, ${((COURT.z0 + COURT.z1) / 2).toFixed(2)}), vec2(${COURT.x.toFixed(2)}, ${((COURT.z1 - COURT.z0) / 2).toFixed(2)}), ${COURT.r.toFixed(2)});
  float sdA = abs(dc - ${(OUT + COURT.apron / 2).toFixed(3)}) - ${(COURT.apron / 2).toFixed(3)};
  if (vRing > 0.5 ? sdC < 0.25 : sdC >= 0.25) discard;      // (the oblong drawn by one mesh, the apron beyond it by the other)
  float sd = min(sdC, sdA);
  float nz = broad.r * 5.2 - 1.0;                               // (about -0.5 to 0.5: the regolith's broad drift)
  float dust = smoothstep(-0.9, 0.35, sd + nz * 0.7);
  if (dust > 0.995 || sd > 0.6) discard;
  // the stone: which course and slab
  vec3 stone; float joint = 0.0, kind = 0.0; vec2 cell = vec2(0.0); float tone = 0.0;
  float ax = abs(P.x);
  vec2 cp = P - vec2(0.0, 0.9); float cr = length(cp);
  if (sdC > 0.0 || (dc < ${(OUT + 0.6).toFixed(2)} && ax > 2.9)) {      // the apron: rings of slabs round the dome
    float r = dc - ${OUT.toFixed(2)}, a = atan(P.x, P.y + 22.0) * dc; vec2 g = vec2(a / 1.1 + floor(r / 0.65) * 0.5, r / 0.65);
    cell = floor(g); joint = jointAA(g, vec2(1.1, 0.65)); kind = 1.0;
  } else if (ax < 2.9 && P.y < -2.3) {                                   // the porch: big squares of marble
    vec2 g = (P + vec2(2.9, 0.0)) / 1.45; cell = floor(g) + 40.0; joint = jointAA(g, vec2(1.45)); kind = 2.0;
  } else if (cr < 2.75) { kind = 3.0; }                                  // the compass
  else if (ax < 2.6) {                                                   // the walk: long slabs, end to end
    vec2 g = vec2((P.x + 2.6) / 0.866, P.y / 1.7); g.y += mod(floor(g.x), 2.0) * 0.5; cell = floor(g) + 80.0; joint = jointAA(g, vec2(0.866, 1.7));
  } else {                                                               // the court: a running bond
    vec2 g = vec2(P.x / 1.2, P.y / 0.8); g.x += mod(floor(g.y), 2.0) * 0.5; cell = floor(g) + 120.0; joint = jointAA(g, vec2(1.2, 0.8));
  }
  tone = ph21(cell);
  stone = mix(vec3(0.56, 0.545, 0.51), vec3(0.44, 0.435, 0.42), tone) * (0.95 + 0.1 * ph21(cell + 7.0));
  if (kind == 2.0) stone = mix(vec3(0.7, 0.68, 0.64), vec3(0.6, 0.59, 0.56), tone);
  vec3 glow = vec3(0.0);
  if (kind == 3.0) {      // an eight-pointed star of cream and grey marble in a ring of basalt between two of brass
    float an = atan(cp.x, cp.y), f = fract(an * 8.0 / 6.2831853), e = abs(f - 0.5) * 2.0, starR = 2.05 - 1.35 * e;
    stone = cr < starR ? (f < 0.5 ? vec3(0.72, 0.70, 0.66) : vec3(0.4, 0.4, 0.4)) : vec3(0.16, 0.16, 0.18);
    if (cr > 2.2) stone = vec3(0.12, 0.12, 0.14);
    float b = max(lineAA(cr - 2.2, 0.03), lineAA(cr - 2.68, 0.04)); stone = mix(stone, vec3(0.85, 0.64, 0.28), b);
    glow += vec3(1.0, 0.78, 0.5) * lineAA(cr - 2.45, 0.018) * 0.9;
    joint = lineAA(cr - starR, 0.008) * step(cr, 2.2) * 0.6;
  }
  // the pools' coping: basalt, a brass line along it, a line of light at its outer edge
  for (int i = 0; i < 2; i++) {
    vec2 c = vec2(i == 0 ? -5.5 : 5.5, 7.7);
    float s = sdBx(P, c, vec2(2.9 + ${COPE.toFixed(2)}, 4.5 + ${COPE.toFixed(2)}), 0.4);
    if (s < 0.0) { stone = mix(vec3(0.15, 0.15, 0.17), vec3(0.2, 0.2, 0.22), tone); joint *= 0.4; stone = mix(stone, vec3(0.85, 0.64, 0.28), lineAA(s + ${(COPE * 0.55).toFixed(2)}, 0.02)); }
    glow += vec3(1.0, 0.86, 0.62) * lineAA(s - 0.06, 0.022);
  }
  // lines of light let into the stone: down each side of the walk to the portico, and the walk across in front of the saucer
  float walkL = step(-2.3, P.y) * step(P.y, ${(COURT.z1 - 0.6).toFixed(2)});
  glow += vec3(1.0, 0.86, 0.62) * lineAA(ax - 2.45, 0.022) * walkL;
  float acr = step(2.6, ax) * step(ax, ${(COURT.x - 0.4).toFixed(2)});
  glow += vec3(1.0, 0.86, 0.62) * (lineAA(P.y - ${(WALK - 0.95).toFixed(2)}, 0.022) + lineAA(P.y - ${(WALK + 0.95).toFixed(2)}, 0.022)) * acr;
  // the stone's grain, its joints, the dust over its edges and a little across it
  stone *= mix(vec3(1.0), fineG * 5.2, 0.16);
  stone *= 1.0 - 0.55 * joint;
  float film = 0.12 * smoothstep(0.1, 0.45, nz) * step(kind, 0.5);
  vec3 col = mix(stone, ground, clamp(dust + film, 0.0, 1.0));
  glow *= (1.0 - dust) * (0.2 + 0.5 * uOpen);
  diffuseColor.rgb *= col;
  float pvRough = mix(0.82, 1.0, dust);
  vec3 pvGlow = glow;
`;

function pavingMaterial(tex) {
  const U = { uOpen: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.7, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uOpen = U.uOpen;
    sh.vertexShader = 'attribute vec3 gcol; attribute float ring; varying vec2 vP; varying vec3 vG; varying float vRing;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vP = position.xz; vG = gcol; vRing = ring;');
    sh.fragmentShader = PAVE_GLSL + sh.fragmentShader
      .replace('#include <map_fragment>', PAVE_MAP)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = pvRough;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += pvGlow;');
  };
  m.customProgramCacheKey = () => 'moonpaving';
  m.userData.u = U; return m;
}

// ----------------------------------------------------------------- the pools --
// Black glass, a mirror at a grazing look: what is in it is worked out in its shader, not drawn twice. Along the line of
// sight bounced off the glass: the dome (its drum of pale stone and lit windows, its glass with the cove's warm light low
// down and the brass ribs, the portico and its lit door), the crater's wall on the horizon, the stars, and the Earth
// (night side, city lights, a thin day crescent and its blue rim), as they stand round the pools.
const POOL_V = `varying vec3 vW; varying vec2 vL;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vL = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
const POOL_F = `
uniform vec3 uEarth, uSun; uniform float uOpen, uT;
varying vec3 vW; varying vec2 vL;
const vec3 DC = vec3(${DC.x.toFixed(1)}, 4.8, ${DC.z.toFixed(1)}); const float DR = ${OUT.toFixed(2)};
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
float fb(vec2 p) { return 0.5 * vn(p) + 0.27 * vn(p * 2.1 + 3.1) + 0.15 * vn(p * 4.3 + 7.7) + 0.08 * vn(p * 8.9 + 1.3); }
vec3 sky(vec3 R) {
  float az = atan(R.x, -R.z), el = asin(clamp(R.y, -1.0, 1.0));
  vec3 c = vec3(0.004, 0.005, 0.01);
  // stars: one in some cells of a grid of direction, a point in it
  vec2 g = vec2(az * 60.0, el * 60.0), id = floor(g), f = fract(g) - 0.5; float h = h21(id);
  if (h > 0.93) { vec2 o = vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5; float d = length(f - o * 0.6); c += vec3(0.85, 0.88, 1.0) * smoothstep(0.12, 0.0, d) * (0.4 + 2.0 * fract(h * 37.0)); }
  // the crater's wall and the far hills, low round the horizon: lit where they face the low Sun, black where they do not
  float wall = 0.085 + 0.02 * sin(az * 3.0 + 1.0) + 0.012 * sin(az * 7.0 + 2.0) + 0.05 * pow(max(0.0, sin(az * 5.0 + 0.6)), 6.0);
  if (el < wall) { vec2 hd = normalize(vec2(R.x, R.z)), sd = normalize(vec2(uSun.x, uSun.z)); float lit = smoothstep(-0.2, 0.4, dot(-hd, sd)); c = vec3(0.36, 0.35, 0.33) * (0.06 + 0.94 * lit) * (0.8 + 0.2 * smoothstep(0.0, wall, el)); }
  // the Earth
  float ER = 0.1396, cosd = dot(R, uEarth);
  if (cosd > cos(ER * 1.25)) {
    vec3 eu = normalize(cross(uEarth, vec3(0.0, 1.0, 0.0))), ev = cross(eu, uEarth);
    vec2 q = vec2(dot(R, eu), dot(R, ev)) / sin(ER); float rr = dot(q, q);
    if (rr < 1.0) {
      vec3 N = normalize(eu * q.x + ev * q.y - uEarth * sqrt(1.0 - rr));
      vec2 sp = vec2(atan(N.x, N.z), N.y) * 2.2;      // (on the globe, not the disc: the land and the cloud curve round it)
      float day = dot(N, uSun), land = smoothstep(0.5, 0.56, fb(sp * 1.4 + 4.0)), cloud = smoothstep(0.55, 0.75, fb(sp * 2.6 + vec2(uT * 0.003, 9.0)));
      vec3 base = mix(vec3(0.01, 0.03, 0.08), vec3(0.03, 0.035, 0.03), land);
      vec3 lit = mix(vec3(0.06, 0.2, 0.5), mix(vec3(0.24, 0.34, 0.16), vec3(0.5, 0.42, 0.3), vn(sp * 6.0)), land);
      lit = mix(lit, vec3(0.95), cloud * 0.85);
      vec3 city = vec3(1.0, 0.62, 0.25) * smoothstep(0.72, 0.9, vn(sp * 40.0)) * land * (1.0 - cloud) * 1.2;
      c = mix(base + city * smoothstep(0.05, -0.15, day), lit, smoothstep(-0.05, 0.25, day));
      c += vec3(0.3, 0.55, 1.0) * pow(rr, 4.0) * 0.8;
    } else c += vec3(0.25, 0.45, 1.0) * 0.4 * smoothstep(1.56, 1.0, rr);
  }
  return c;
}
vec3 dome(vec3 o, vec3 R, inout float best) {
  vec3 c = vec3(-1.0);
  // the drum: a vertical cylinder to the wall's top
  { vec2 oc = o.xz - DC.xz, d = R.xz; float a = dot(d, d), b = dot(oc, d), cc = dot(oc, oc) - DR * DR, h = b * b - a * cc;
    if (h > 0.0) { float t = (-b - sqrt(h)) / a; vec3 p = o + R * t; if (t > 0.0 && t < best && p.y < DC.y && p.y > 0.0) {
      float an = atan(p.x - DC.x, p.z - DC.z), door = abs(an) < 0.16 ? 1.0 : 0.0;
      float u = fract((an - 0.154) / (6.2831853 - 0.308) * 22.0), v = p.y / DC.y;
      float win = step(0.3, u) * step(u, 0.7) * step(0.18, v) * step(v, 0.66 + 0.06 * sqrt(max(0.0, 1.0 - pow((u - 0.5) / 0.2, 2.0))));
      float sunlit = 0.35 + 0.65 * smoothstep(-0.3, 0.6, dot(normalize(vec2(p.x - DC.x, p.z - DC.z)), normalize(uSun.xz)));
      c = vec3(0.62, 0.58, 0.5) * sunlit;
      float pil = abs(u - 0.5) > 0.44 ? 1.0 : 0.0; c *= 1.0 + 0.12 * pil;
      if (v < 0.09) c = vec3(0.45, 0.42, 0.36) * sunlit; if (v > 0.93) c = vec3(0.7, 0.66, 0.57) * sunlit;      // (the plinth, the cornice)
      c = mix(c, mix(vec3(0.55, 0.2, 0.12), vec3(1.0, 0.72, 0.4), v), win * (0.55 + 0.45 * uOpen));
      c += vec3(0.5, 0.33, 0.16) * smoothstep(0.6, 0.0, v) * pow(abs(sin(u * 3.14159)), 8.0) * uOpen;      // (the lamps at its foot)
      if (door > 0.5) c = p.y < 3.0 ? vec3(1.0, 0.8, 0.5) * (0.5 + 0.6 * uOpen) : vec3(0.6, 0.56, 0.48);
      best = t; } } }
  // the glass over it
  { vec3 oc = o - DC; float b = dot(oc, R), cc = dot(oc, oc) - DR * DR, h = b * b - cc;
    if (h > 0.0) { float t = -b - sqrt(h); vec3 p = o + R * t; if (t > 0.0 && t < best && p.y >= DC.y) {
      vec3 n = (p - DC) / DR; float th = acos(clamp(n.y, 0.0, 1.0)), an = atan(n.x, n.z);
      float s = 1.0 - th / 1.5708;
      c = mix(vec3(1.0, 0.6, 0.3) * (0.3 + 0.35 * uOpen), vec3(0.04, 0.05, 0.13), smoothstep(0.0, 0.42, s));
      vec2 g = vec2(an * 40.0, th * 40.0); if (h21(floor(g)) > 0.9) c += vec3(0.7) * smoothstep(0.3, 0.0, length(fract(g) - 0.5));
      float rib = 1.0 - smoothstep(0.0, 0.04, abs(fract(an / 6.2831853 * 24.0 + 0.5) - 0.5) * 24.0 * sin(th) * 0.26);
      float ring = 0.0; for (int k = 0; k < 3; k++) { float rk = (25.0 + 20.0 * float(k)) * 0.017453; ring = max(ring, 1.0 - smoothstep(0.0, 0.01, abs(th - rk))); }
      c = mix(c, vec3(0.85, 0.64, 0.3) * (0.6 + 0.3 * uOpen), max(rib, ring));
      if (th < 0.13) c = vec3(0.9, 0.62, 0.32) * (0.6 + 0.5 * uOpen);      // (the lantern on the crown)
      best = t; } } }
  // the portico before the door: a block of stone, the pediment over it, the lit doorway, the sign
  { vec3 lo = vec3(-4.8, 0.0, -6.0), hi = vec3(4.8, 6.8, -1.9), inv = 1.0 / R, t0 = (lo - o) * inv, t1 = (hi - o) * inv, tn = min(t0, t1), tf = max(t0, t1);
    float a = max(max(tn.x, tn.y), tn.z), b = min(min(tf.x, tf.y), tf.z);
    if (b > max(a, 0.0) && a < best) { vec3 p = o + R * a;
      if (p.y < 5.25 + 1.55 * (1.0 - abs(p.x) / 4.8)) {
        float ax = abs(p.x);
        c = vec3(0.2, 0.17, 0.14);                                                                  // (the shade under the portico)
        float col = max(smoothstep(0.24, 0.12, abs(ax - 3.25)), smoothstep(0.24, 0.12, abs(ax - 4.2)));
        c = mix(c, vec3(0.5, 0.47, 0.41), max(col, step(4.55, ax)));                                 // (the columns)
        if (ax < 2.5 && p.y < 3.0) c = vec3(1.0, 0.8, 0.52) * (0.35 + 0.75 * uOpen) * (0.8 + 0.2 * p.y / 3.0);            // (the open door, lit)
        if (p.y > 3.15) c = vec3(0.6, 0.57, 0.5);                                                    // (the entablature)
        if (ax < 3.5 && p.y > 3.66 && p.y < 4.96) c = vec3(0.92, 0.87, 0.72) * (0.55 + 0.35 * uOpen) * (1.0 - 0.25 * smoothstep(0.2, 0.0, abs(p.y - 4.31)) * step(ax, 2.9));      // (the sign: its words, at that distance, a band)
        if (p.y > 5.25) { c = vec3(0.66, 0.62, 0.54); if (length(vec2(p.x, p.y - 5.8)) < 0.38) c = vec3(0.95, 0.72, 0.4) * (0.6 + 0.6 * uOpen); }   // (the pediment, its lamp)
        best = a; } } }
  return c;
}
void main() {
  vec3 V = normalize(vW - cameraPosition), R = reflect(V, vec3(0.0, 1.0, 0.0));
  float best = 1e6; vec3 c = dome(vW, R, best); if (c.x < 0.0) c = sky(R);
  float ci = clamp(-V.y, 0.0, 1.0), fr = 0.05 + 0.95 * pow(1.0 - ci, 5.0);
  // the glass itself: near black, a faint film of dust towards its edges, a sheen
  float e = min(min(vL.x, 1.0 - vL.x) * 5.8, min(vL.y, 1.0 - vL.y) * 9.0);
  vec3 body = vec3(0.012, 0.014, 0.02) + vec3(0.05, 0.05, 0.048) * smoothstep(0.35, 0.0, e);
  float k = 0.1 + 0.8 * fr;      // (black glass: little of what is over it straight down, more and more of it as the look grazes)
  vec3 col = body * (1.0 - k) + c * k;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ----------------------------------------------------------------- build --
/** g: the Moon's group. o: { tex (the regolith), groundColour, lampMat, halos (src/moon.js makeHalos' list), sun, earth, lowmem }. */
export function buildGrounds(g, o) {
  const root = new THREE.Group(); root.name = 'grounds'; g.add(root);
  DETAIL = o.lowmem ? 2 : 3;
  const mats = [];
  // ---- the paving: the oblong (one mesh) and the apron round the dome (another), one material
  { const ps = [];
    const add = (geo, ring) => { geo = geo.index ? geo.toNonIndexed() : geo; const p = geo.attributes.position, n = p.count, gc = new Float32Array(n * 3), uv = new Float32Array(n * 2), rg = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.008); gc.set(o.groundColour(x, z, 0), i * 3); uv[i * 2] = (x + 300) / 600 * 70; uv[i * 2 + 1] = (300 - z) / 600 * 70; rg[i] = ring; }
      geo.setAttribute('gcol', new THREE.BufferAttribute(gc, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('ring', new THREE.BufferAttribute(rg, 1)); ps.push(geo); };
    const w = COURT.x * 2 + 2, d = COURT.z1 - COURT.z0 + 2;
    add(new THREE.PlaneGeometry(w, d, Math.ceil(w), Math.ceil(d)).rotateX(-Math.PI / 2).translate(0, 0, (COURT.z0 + COURT.z1) / 2), 0);
    add(new THREE.RingGeometry(IN - 0.1, OUT + COURT.apron + 1.0, 120, 3).rotateX(-Math.PI / 2).translate(DC.x, 0, DC.z), 1);
    const geo = mergeGeometries(ps); geo.computeVertexNormals();
    const m = pavingMaterial(o.tex); mats.push(m);
    const pave = new THREE.Mesh(geo, m); pave.name = 'forecourt'; pave.renderOrder = 0; root.add(pave); root.userData.pave = m; }

  // ---- the works and the gates, and the poles' banners
  const parts = { cheese: [], rock: [], basalt: [], brass: [] };
  for (const [x, z, kind, yaw] of WORKS) work(parts, x, z, kind, yaw);
  gates(parts);
  const cheeseMat = new THREE.MeshStandardMaterial({ map: cheeseTexture(), vertexColors: true, roughness: 0.5, metalness: 0, emissive: 0x3a2406, emissiveIntensity: 0.35 });
  const rockMat = new THREE.MeshStandardMaterial({ map: o.tex, vertexColors: true, color: 0xffffff, roughness: 0.95, metalness: 0 });
  const basaltMat = new THREE.MeshStandardMaterial({ color: 0x222327, roughness: 0.28, metalness: 0.25, emissive: 0x08080a, emissiveIntensity: 1 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd2a850, metalness: 0.7, roughness: 0.3, emissive: 0x3a2808, emissiveIntensity: 0.7 });
  mats.push(cheeseMat, rockMat, basaltMat, brassMat);
  // the poles: brass, a crossarm at the top and a bar at the foot of the cloth (it hangs stiff: no wind), a lamp on the top
  const banners = [], tips = [];
  POLES.forEach(([x, z], k) => { const s = Math.sign(x);
    parts.brass.push(new THREE.CylinderGeometry(0.05, 0.075, 7.0, 10).translate(x, 3.5, z), new THREE.CylinderGeometry(0.16, 0.2, 0.12, 12).translate(x, 0.06, z), new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).rotateZ(Math.PI / 2).translate(x - s * 0.62, 6.55, z), new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6).rotateZ(Math.PI / 2).translate(x - s * 0.62, 3.6, z));
    tips.push(new THREE.SphereGeometry(0.11, 12, 8).translate(x, 7.08, z)); o.halos.push([x, 7.08, z, 1.3, 0.9, 0.7, 0.42, 1]);
    // the cloth: rippled a little, as a stiffened flag is; facing in across the court
    const cl = new THREE.PlaneGeometry(1.15, 2.95, 8, 1), p = cl.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7 + k) * 0.035);
    cl.computeVertexNormals(); const uv = cl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (k + uv.getX(i)) / 6);
    cl.rotateY(-s * Math.PI / 2); cl.translate(x - s * 0.62, 6.55 - 1.48, z); banners.push(cl); });
  const banTex = bannerTexture();
  const banMat = new THREE.MeshStandardMaterial({ map: banTex, emissiveMap: banTex, emissive: 0xffffff, emissiveIntensity: 0.22, roughness: 0.85, side: THREE.DoubleSide }); mats.push(banMat);
  root.add(new THREE.Mesh(mergeGeometries(banners), banMat));
  const mk = (list, mat, name) => { if (!list.length) return null; const m = new THREE.Mesh(mergeGeometries(list.map(q => prep(q))), mat); m.name = name; root.add(m); return m; };
  mk(parts.cheese, cheeseMat, 'cheese works'); mk(parts.rock, rockMat, 'moon-rock works'); mk(parts.basalt, basaltMat, 'plinths'); mk(parts.brass, brassMat, 'brass');

  // ---- the studs of light out across the plain to the way down and the jump park, and the lamps on the poles
  { const studs = [];
    for (const path of PATHS) {
      const pts = path.map(([x, z]) => new THREE.Vector3(x, 0, z)), curve = new THREE.CatmullRomCurve3(pts), L = curve.getLength(), n = Math.floor(L / 1.15);
      for (let i = 0; i <= n; i++) { const t = i / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
        for (const sd of [-1, 1]) { const x = p.x - tg.z * sd * 0.95, z = p.z + tg.x * sd * 0.95, y = o.ground(x, z); studs.push(new THREE.CylinderGeometry(0.075, 0.09, 0.05, 10).translate(x, y + 0.012, z)); if (i % 2 === 0) o.halos.push([x, y + 0.06, z, 0.42, 0.9, 0.72, 0.45, 1]); } }
    }
    const sm = new THREE.Mesh(mergeGeometries([...studs, ...tips].map(q => q.toNonIndexed())), o.lampMat); sm.name = 'studs and pole lamps'; root.add(sm); }

  // ---- the shadows of all of it, away from the low Sun
  { const solid = [...parts.cheese, ...parts.rock, ...parts.basalt].map(q => q.index ? q.toNonIndexed() : q);
    for (const [x, z] of POLES) solid.push(new THREE.CylinderGeometry(0.06, 0.06, 7.1, 5).translate(x, 3.55, z).toNonIndexed());
    const sg = mergeGeometries([...flatten(solid, o.sun, o.clip), ...flatten(banners.map(q => q.toNonIndexed()), o.sun, o.clip, true)]);
    // (darkening what is under it, its grain kept: the colour times the shadow's, 0.12 at the foot as the plain's baked
    // shadows are (src/moon.js terrain), paler towards the tip: the vertex colour, 0 at the foot, is how far towards none)
    { const t = sg.attributes.color; for (let i = 0; i < t.count; i++) { const f = 0.12 + 0.88 * t.getX(i); t.setXYZ(i, f, f, f * 1.03); } }
    const sMat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    mats.push(sMat); const sh = new THREE.Mesh(sg, sMat); sh.name = 'grounds shadows'; sh.renderOrder = 2; root.add(sh); }

  // ---- the pools
  const poolU = { uEarth: { value: o.earth.clone() }, uSun: { value: o.sun.clone() }, uOpen: { value: 0 }, uT: { value: 0 } };
  { const pm = new THREE.ShaderMaterial({ uniforms: poolU, vertexShader: POOL_V, fragmentShader: POOL_F, transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    mats.push(pm);
    const gs = POOLS.map(([x0, x1, z0, z1]) => new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.012, (z0 + z1) / 2));
    const pool = new THREE.Mesh(mergeGeometries(gs), pm); pool.name = 'the long water'; pool.renderOrder = 3; root.add(pool); }

  return { group: root, mats, terrainMats: [root.userData.pave, rockMat],      // (the regolith's picture, when it comes: src/spacetex.js)
    setLights(k) { root.userData.pave.userData.u.uOpen.value = k; poolU.uOpen.value = k; },
    update(dt) { poolU.uT.value += dt; } };
}
