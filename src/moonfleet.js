// The mice's saucers: many small ones, of the same family as the great craft that brought you (src/craft.js): a silver lens
// of a hull in panels, a dark band round its rim with a ring of lamps in it, a glass dome with its pilot under it (a mouse,
// at the stick), a lamp on the crown, a lit port underneath and a soft glow of its own colour under it, and a tail of light
// behind it. (They had round ears on the dome and whiskers at the nose; the owner, 2026-12-08: "the mini saucers should
// not have mouse ears".) They run errands all over the base, to and fro: the shaft down to the hangar, the landing pad,
// the way down, the carrier, the crater park; to the museum, to look in (round the glass, high; down by a window, and out
// again; or in at the door, a loop round the hall over the pictures, and out by the door); now and then a dozen of them
// sweep up together into a pattern (a ring round the dome, a figure of eight, a ribbon, a spiral up into the sky and
// down); one passes the toy now and then, to say hello. When the carrier comes in they swarm round it, and three of them
// unload it with green tractor beams (src/voyage.js tells them where; beam() draws it).
//
// Where they fly is the airspace below: every route is a smooth curve through its points, checked along its length
// against what stands on the Moon before it is flown (the owner, 2026-12-08: "the saucers fly right through the museum
// walls").
//
// One InstancedMesh for the hulls, one for their lights, one for what they carry, the tails as points (the glow under each
// is one of them): four draw calls for the whole fleet, and the pilots, the glass, and the beams.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOTIF, hz } from './motif.js';
import { mouseFigure, NECK } from './moonmice.js';      // (the pilots: the Moon's own mice, src/moonmice.js)
import { furMaterial } from './mice.js';
import { DOME, SAUCER, moonH } from './moon.js';      // (a cycle: moon.js draws the beacon from here. Read only once the Moon is built, never as this file loads)
import { SHAFT, PAD, CAVE } from './moonbase.js';
import { samples, LANE } from './moontrack.js';
import { CRAFT as HULL } from './finaleplan.js';
import { groundsPlan } from './moongrounds.js';      // (the forecourt's sculptures, gates and banner poles, as the plan has them)

const TAU = Math.PI * 2, V3 = THREE.Vector3;
// The pilot: a mouse sitting up in the seat, leaning back a little, paws out to the stick; how big, and where it sits
const PILOT = { s: 2.0, at: [0, 0.11, -0.05], pitch: -0.85 };
// The canopy: a dome this wide and this much taller than round, so the pilot's ears never poke through the glass, however its
// head turns (the owner, 2026-12-05: "their ears stick out"). Checked: the whole mouse within 70% of it at any turn.
const CANOPY = { r: 0.3, k: 1.35 };
const COLS = ['#7dffa8', '#7ad8ff', '#ffd27a', '#d7a0ff', '#ff9fc0', '#a8ffef'];
const PLAIN_UV = [0.985, 0.5];      // (a spot of the hull's panel picture with nothing on it: for the parts that are not hull)
const paint = (g, hex, uv = PLAIN_UV) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (uv) { const u = g.attributes.uv; for (let i = 0; i < n; i++) u.setXY(i, uv[0], uv[1]); } return g; };
const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);

// The hull's panels, as the great craft's (src/craft.js): a lathe's u runs round it, v from its inner edge out; seams
// round and across, rivets along them, a few panels a shade darker or lighter, a hatch or two, streaks of wear.
let _panel = null;
function panelTex() {
  if (_panel) return _panel;
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
  let sd = 4049; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  x.fillStyle = '#d4dadf'; x.fillRect(0, 0, 512, 64);
  const N = 16, W = 496 / N;      // (the last 16 px plain: PLAIN_UV)
  for (let i = 0; i < N; i++) for (const [y0, y1] of [[0, 30], [30, 64]]) { const k = r(); x.fillStyle = k < 0.3 ? 'rgba(70,80,92,0.16)' : k > 0.8 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0)'; x.fillRect(i * W, y0, W, y1 - y0); }
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(60,66,74,${0.04 + r() * 0.06})`; x.fillRect(r() * 496, r() * 64, 1 + r() * 2, 4 + r() * 22); }      // streaks
  x.fillStyle = 'rgba(40,48,58,0.75)';
  for (let i = 0; i <= N; i++) x.fillRect(Math.round(i * W) - 1, 0, 2, 64);
  x.fillRect(0, 29, 496, 2);
  x.fillStyle = 'rgba(30,36,44,0.6)';
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(i * W + 4, 6 + k * 15, 1.1, 0, TAU); x.fill(); x.beginPath(); x.arc(i * W + W / 2, 33 + k * 7, 0.9, 0, TAU); x.fill(); }
  for (const i of [3, 9, 13]) { x.strokeStyle = 'rgba(40,48,58,0.6)'; x.lineWidth = 1.2; x.strokeRect(i * W + 6, 38, W - 12, 16); }      // hatches
  x.fillStyle = '#ffffff'; x.fillRect(496, 0, 16, 64);
  _panel = new THREE.CanvasTexture(c); _panel.colorSpace = THREE.SRGBColorSpace; _panel.wrapS = THREE.RepeatWrapping; _panel.anisotropy = 4; return _panel;
}

// The saucer, about a metre across: +z is its nose.
function hullGeo() {
  const p = [];
  // the lens: the lower hull from the port out to the band, the band (dark, as the craft's rim), the upper hull in to the glass
  p.push(paint(lathe([[0.15, -0.145], [0.2, -0.14], [0.32, -0.12], [0.44, -0.085], [0.53, -0.045], [0.552, -0.032]]), 0xffffff, null));
  p.push(paint(lathe([[0.552, -0.032], [0.566, -0.024], [0.568, 0.026], [0.553, 0.036]]), 0x2a3036));
  p.push(paint(lathe([[0.553, 0.036], [0.5, 0.055], [0.42, 0.075], [0.34, 0.093], [0.302, 0.1]]), 0xffffff, null));
  p.push(paint(lathe([[0.15, -0.145], [0.13, -0.16], [0.0, -0.16]], 20), 0x2a3036));      // the port's collar underneath
  // the cockpit, open under a glass canopy (drawn apart): a dark tub, a seat, a stick with a red knob, a panel of lamps
  p.push(paint(new THREE.CylinderGeometry(0.27, 0.24, 0.06, 20).translate(0, 0.085, 0), 0x2a2f36));
  p.push(paint(new THREE.BoxGeometry(0.17, 0.04, 0.14).translate(0, 0.13, -0.07), 0x3a2a4a), paint(new THREE.BoxGeometry(0.17, 0.16, 0.035).rotateX(-0.25).translate(0, 0.2, -0.15), 0x3a2a4a));
  p.push(paint(new THREE.CylinderGeometry(0.008, 0.01, 0.12, 6).rotateX(0.35).translate(0, 0.17, 0.08), 0x9aa3ab), paint(new THREE.SphereGeometry(0.02, 8, 6).translate(0, 0.225, 0.1), 0xe8423a));
  p.push(paint(new THREE.BoxGeometry(0.22, 0.05, 0.03).rotateX(0.6).translate(0, 0.14, 0.2), 0x1c2026));
  // a short mast on the crown of the glass for its lamp (lightsGeo), as the craft's beacon
  p.push(paint(new THREE.CylinderGeometry(0.012, 0.018, 0.05, 6).translate(0, CANOPY.r * CANOPY.k + 0.1 + 0.02, 0), 0x9aa3ab));
  return mergeGeometries(p);
}
// What glows: the lamps round the band, a thin line of light along each edge of it, the port underneath, the lamp on the
// crown. Coloured by the saucer (its instance colour); the parts a shade apart by their own.
const LAMPS = 14;
function glowGeo() {
  const p = [], put = (g, k) => { g = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(g.attributes)) if (a !== 'position') g.deleteAttribute(a); const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(k); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); p.push(g); };
  for (let i = 0; i < LAMPS; i++) { const a = i / LAMPS * TAU; put(new THREE.SphereGeometry(0.028, 8, 6).scale(1, 0.8, 1).translate(Math.sin(a) * 0.566, 0.001, Math.cos(a) * 0.566), i % 2 ? 0.6 : 1.15); }      // (bright and dim by turns)
  for (const y of [-0.026, 0.03]) put(new THREE.TorusGeometry(0.561, 0.0045, 4, 48).rotateX(Math.PI / 2).translate(0, y, 0), 0.42);
  put(new THREE.CircleGeometry(0.128, 20).rotateX(Math.PI / 2).translate(0, -0.161, 0), 0.8);
  put(new THREE.SphereGeometry(0.026, 8, 6).translate(0, CANOPY.r * CANOPY.k + 0.1 + 0.055, 0), 1.3);
  return mergeGeometries(p);
}

// The tractor beam, as the one under the hangar's craft (src/finalelaunch.js): a soft cone of bands, sparks drawn up it.
export function makeBeam() {
  const U = { t: { value: 0 }, len: { value: 4 }, r0: { value: 0.25 }, r1: { value: 0.9 }, op: { value: 0 }, col: { value: new THREE.Color(0.55, 1.0, 0.85) } };
  const vs = `uniform float len, r0, r1; varying float vA; varying vec3 vN, vV;
    void main() { vec3 p = position; float a = p.y; p.xz *= mix(r0, r1, a); p.y = a * len;
      vec4 w = modelMatrix * vec4(p, 1.0); vV = normalize(cameraPosition - w.xyz); vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); vA = a;
      gl_Position = projectionMatrix * viewMatrix * w; }`;
  const fs = `uniform float t, op; uniform vec3 col; varying float vA; varying vec3 vN, vV;
    void main() { float e = abs(dot(vN, vV)); float soft = pow(e, 1.6); float bands = 0.62 + 0.38 * sin(vA * 26.0 - t * 7.0);
      float ends = smoothstep(0.0, 0.05, vA) * (1.0 - smoothstep(0.85, 1.0, vA)); gl_FragColor = vec4(col * soft * bands * ends * op * 0.55, 1.0); }`;
  const geo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true); geo.translate(0, 0.5, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.userData.u = U;
  const up = new V3(0, 1, 0), d = new V3();
  // from a point (the saucer's port) down to another; k 0..1 how strong
  m.userData.set = (from, to, k, dt, calm) => { m.visible = k > 0.01; if (!m.visible) return; d.subVectors(to, from); const L = Math.max(0.5, d.length()); m.position.copy(from); m.quaternion.setFromUnitVectors(up, d.divideScalar(L)); U.len.value = L; U.op.value = k; U.t.value += dt * (calm ? 0.35 : 1); U.r1.value = Math.min(1.4, 0.5 + L * 0.12); };
  return m;
}

// ---------------------------------------------------------------- the airspace --
// The museum is a column no route crosses: the drum and its glass, the lantern, the beacon's saucer high over it on its
// beam, the bunting from the crown, the banners and the porch, all inside RC of its middle, as high as the beacon. A saucer
// comes into the column only in one of four ways, each its own room in it: the lap round the glass (out past the bunting,
// over its ends); down by the drum to a window (low, between the porch and the searchlights); in at the door (over the
// carpet, under the porch roof and the sign, through the doorway); and the hall (inside, over the pictures and the people,
// under the dome, clear of the armillary). Out on the plain: round the craft and its ramp, round the great crystals, over
// the track's arches and the park's kickers by a good margin, and never lower over the plain than a boulder is tall.
const XTALS = [[-26, 18, 2.6], [-38, -6, 3.2], [-20, -14, 2.0], [-46, 30, 2.8], [-60, -32, 3.6], [-14, 64, 2.4], [24, -60, 3], [-70, 44, 2.6]];      // (the great crystals on the plain: x, z, size, as src/moonbase.js sets them)
const XTAL_OFF = [[-24, 7, 9], [-32, 24, 8.2], [-80, -12, 7.2], [0, -22, 24], [0, 30, 14], [0, 0, 6]];      // (where src/moonbase.js keeps the small crystals round them off: x, z, r)
const ARCHES = [{ u: 0, main: true }, { u: 0.27 }, { u: 0.55 }, { u: 0.8 }];      // (the track's arches, as src/moontrack.js GATES)
let AIR = null;
function air() {
  if (AIR) return AIR;
  const D = DOME, S = SAUCER, TS = samples(), hinge = HULL.R - 0.4;
  AIR = {
    D, cx: D.x, cz: D.z, porch: D.z + D.OUT + D.PORCH,
    RC: D.OUT + 6.25,                       // the column
    ringR: D.OUT + 2.3, ringY: 10.5,        // the lap round the glass: out past the bunting's ends, over them
    lowR: D.OUT + 1.6, lowY: 5.5,           // by the drum, at a window: under the bunting
    hallR: D.IN - 2.6,                      // the hall: in from the pictures, their lamps and the bays
    hallY: 2.9,                             // and over the visitors (about 2 m with their crests) and their easel, wherever they go
    folk: D.IN - 1.2,                       // (how far out from the middle the visitors may walk, and their easel stand)
    laneX: 0.95, laneY: [1.6, 2.4],         // the door: between the carpet's posts, under the porch roof and the sign
    craft: { x: S.x, z: S.z, r: HULL.R + 1.8, top: HULL.top + 1.6, z0: S.z - hinge - HULL.rampLen - 1.2, z1: S.z - hinge },
    // the grounds' solids (src/moongrounds.js), grown by the saucer's size and a margin; a thin pole by its banner too
    grounds: (() => { const G = { obstacles: [] }; groundsPlan(G); return G.obstacles.map(o => { const m = Math.min(o.x1 - o.x0, o.z1 - o.z0) < 0.4 ? 2.4 : 1.0; return { x0: o.x0 - m, x1: o.x1 + m, z0: o.z0 - m, z1: o.z1 + m, y1: o.y1 + 0.8 }; }); })(),
    arches: ARCHES.map(g => { const s = TS[Math.round(g.u * TS.length) % TS.length]; return { x: s.x, z: s.z, tx: s.tx, tz: s.tz, half: LANE + (g.main ? 1.1 : 0.8) + 4.4, top: moonH(s.x, s.z) + (g.main ? 5.1 : 3.8) + 1.4 }; }),
  };
  return AIR;
}
const angOff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const lowSector = a => angOff(a, 0) > 0.5 && angOff(a, Math.PI) > 0.8;      // (not the porch and its banners, not the searchlights)
/** What a saucer at (x, y, z) would meet, or null where it is clear. */
export function blocked(x, y, z) {
  const A = air(), D = A.D, r = Math.hypot(x - A.cx, z - A.cz), lane = Math.abs(x - D.x) < A.laneX && z > D.z + A.hallR && z < A.porch + 12;
  if (r < A.RC) {
    if (r >= A.ringR && y >= A.ringY) return null;
    if (r >= A.lowR && y <= A.lowY && y >= moonH(x, z) + 0.25 && lowSector(Math.atan2(x - A.cx, z - A.cz))) return null;
    if (lane && y >= (r < A.folk ? A.hallY - 0.2 : A.laneY[0]) && y <= (z < A.porch + 0.8 && z > D.z + D.IN - 0.3 ? A.laneY[1] : 7)) return null;      // (low only under the porch and through the doorway)
    if (r < A.hallR && y >= A.hallY && y <= D.WALL + Math.sqrt(D.IN * D.IN - r * r) - 1.6 && (r > 3.6 || y > 4.6)) return null;
    return 'museum';
  }
  const C = A.craft;
  if (Math.hypot(x - C.x, z - C.z) < C.r && y < C.top) return 'craft';
  if (Math.abs(x - C.x) < 1.9 && z > C.z0 && z < C.z1 && y < HULL.floor + 1.0) return 'ramp';
  for (const o of A.grounds) if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y < o.y1) return 'grounds';
  for (const [cx, cz, s] of XTALS) { const d = Math.hypot(x - cx, z - cz); if ((d < s * 0.6 + 1.4 && y < s * 2.7 + 1.4) || (d < s * 2.6 + 1.4 && y < s * 1.6 + 1.4 && !XTAL_OFF.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r - 1.2))) return 'crystal'; }
  for (const g of A.arches) { const dx = x - g.x, dz = z - g.z; if (Math.abs(dx * g.tx + dz * g.tz) < 3.2 && Math.abs(-dx * g.tz + dz * g.tx) < g.half && y < g.top) return 'arch'; }
  if (x > 204 && x < 214 && Math.abs(z) < 14 && y < moonH(x, z) + 5.6) return 'quarter pipe';      // (the park's tallest kicker, src/moon.js)
  const agl = Math.hypot(x - PAD.x, z - PAD.z) < PAD.r - 0.6 ? 0.3 : lane ? 1.6 : Math.hypot(x, z - 4) < 70 ? 2.4 : 3.4;      // (the flat round the base has no boulders in it; elsewhere, over the tallest of them and the park's kickers)
  return y < moonH(x, z) + agl ? 'ground' : null;
}

// The museum's own solids, for the last word on each move (Fleet.update): the drum but its doorway, and the glass over it,
// against the saucer as it is (its rim, 0.57 across the middle, and its canopy, narrower, on top). Does a saucer at (x, y, z)
// touch them? And which side of them is it?
const RIM = { r: 0.57, lo: -0.16, hi: 0.04 }, CAN = { r: 0.32, lo: 0.04, hi: 0.5 };
function museumHit(x, y, z) {
  const D = DOME, r = Math.hypot(x - D.x, z - D.z);
  if (r > D.OUT + 1 && y < D.WALL + 1) return false;
  for (const q of [RIM, CAN]) {
    const lo = y + q.lo, hi = y + q.hi;
    if (lo < D.WALL && hi > 0 && r > D.IN - q.r && r < D.OUT + q.r && !(Math.abs(x - D.x) < D.DOOR_W / 2 - q.r && z > D.z && hi < D.DOOR_H)) return true;
    if (hi > D.WALL) { const g = Math.hypot(r, Math.max(lo, D.WALL) - D.WALL); if (g > D.IN - q.r && g < D.OUT + q.r) return true; }
  }
  return false;
}
const museumIn = (x, y, z) => { const D = DOME, r = Math.hypot(x - D.x, z - D.z), M = (D.IN + D.OUT) / 2; return y < D.WALL ? r < M : Math.hypot(r, y - D.WALL) < M; };
const inDoorway = (x, y, z) => { const D = DOME; return Math.abs(x - D.x) < D.DOOR_W / 2 - RIM.r && z > D.z && y + CAN.hi < D.DOOR_H; };

// A leg of a flight: a smooth curve through its points, checked along its length (null if anything is in the way), and
// flown as a craft would: never faster than `speed`, slower through the tighter turns (so hard sideways at most), speeding up
// and slowing down at most so hard, setting off at v0 and arriving at v1 (m/s). Kept as points about DS metres apart along
// it, the speed at each and the time it reaches each.
const DS = 0.6;
let CALM = false;      // (Reduce motion: set by the fleet as it flies)
function makeLeg(pts, speed, v0 = 0, v1 = 0, o = {}) {
  const q = [pts[0]]; for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(q[q.length - 1]) > 0.08) q.push(pts[i]);
  if (q.length < 2) q.push(q[0].clone().add(new V3(0, 0.1, 0)));
  const c = new THREE.CatmullRomCurve3(q, false, 'centripetal'); c.arcLengthDivisions = Math.max(120, Math.ceil(c.points.length * 30));
  const L = Math.max(0.05, c.getLength()), N = Math.max(4, Math.ceil(L / DS)), P = new Float32Array((N + 1) * 3), p = new V3();
  for (let i = 0; i <= N; i++) { c.getPointAt(i / N, p); if (!o.free && blocked(p.x, p.y, p.z)) return null; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; }
  // how far it is from each point to the next (as they really lie: the even spacing is only near), and how tight it turns at each
  const K = new Float32Array(N + 1), d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = Math.max(1e-4, Math.hypot(P[i * 3 + 3] - P[i * 3], P[i * 3 + 4] - P[i * 3 + 1], P[i * 3 + 5] - P[i * 3 + 2]));
  for (let i = 1; i < N; i++) { const ax = P[i * 3] - P[i * 3 - 3], ay = P[i * 3 + 1] - P[i * 3 - 2], az = P[i * 3 + 2] - P[i * 3 - 1], bx = P[i * 3 + 3] - P[i * 3], by = P[i * 3 + 4] - P[i * 3 + 1], bz = P[i * 3 + 5] - P[i * 3 + 2];
    K[i] = Math.atan2(Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx), ax * bx + ay * by + az * bz) / ((d[i - 1] + d[i]) / 2); }
  return profile({ P, K, d, N, L, speed, v1, t: 0, ...o }, v0);
}
// The speed it may have at each point, setting off at v0: by the turn there, then by how hard it can speed up from the last
// and slow for the next (a leg is profiled again as it is begun, from the speed the saucer has then)
function profile(l, v0) {
  const { K, d, N, speed } = l, calm = l.calm !== undefined ? l.calm : CALM, lat = calm ? 3 : 7, acc = calm ? 2.5 : 6, v = l.v || (l.v = new Float32Array(N + 1)), tt = l.tt || (l.tt = new Float32Array(N + 1));
  for (let i = 0, s = 0; i <= N; s += i < N ? d[i] : 0, i++) v[i] = Math.min(Math.max(speed, Math.sqrt(Math.max(0, v0 * v0 - 2 * acc * s))), Math.sqrt(lat / Math.max(K[i], 1e-4)));      // (faster than its own speed only as it slows from a faster one)
  v[0] = Math.min(v[0], v0); v[N] = Math.min(v[N], l.v1);
  for (let i = 1; i <= N; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * acc * d[i - 1]));
  for (let i = N - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * acc * d[i]));
  // (coming in too fast for the way ahead, it brakes and leans harder for a moment: never a jump in its speed)
  if (v[0] < v0) { v[0] = v0; for (let i = 1; i <= N; i++) { const lo = Math.sqrt(Math.max(0, v[i - 1] * v[i - 1] - 2 * 30 * d[i - 1])); if (v[i] >= lo) break; v[i] = lo; } }
  for (let i = 1; i <= N; i++) tt[i] = tt[i - 1] + 2 * d[i - 1] / Math.max(0.12, v[i - 1] + v[i]);
  l.T = tt[N]; l.live = false; return l;
}
const begin = (l, v0) => { if (l && !l.dwell && !l.live) { profile(l, v0); l.live = true; } return l; };
// where on its leg a saucer is, t seconds along it
function legAt(l, t, out) {
  const { P, v, tt, N, d } = l; if (t >= l.T) return out.set(P[N * 3], P[N * 3 + 1], P[N * 3 + 2]);
  let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (tt[m] <= t) a = m; else b = m; }
  const tau = Math.max(1e-5, tt[b] - tt[a]), u = Math.max(0, t - tt[a]), f = Math.min(1, (v[a] * u + 0.5 * (v[b] - v[a]) / tau * u * u) / d[a]);
  // (round each point, not through it: from the middle of the way in to the middle of the way out, a gentle curve; so no
  // corner at any point, however tight the turn)
  const X = i => P[i * 3], Y = i => P[i * 3 + 1], Z = i => P[i * 3 + 2];
  const bez = (i, w) => { const p = i - 1, n = i + 1, u = 1 - w, A = u * u * 0.5, B = u * u * 0.5 + 2 * u * w + w * w * 0.5, C = w * w * 0.5; return out.set(A * X(p) + B * X(i) + C * X(n), A * Y(p) + B * Y(i) + C * Y(n), A * Z(p) + B * Z(i) + C * Z(n)); };
  if (f < 0.5 && a > 0) return bez(a, (d[a - 1] / 2 + f * d[a]) / ((d[a - 1] + d[a]) / 2));
  if (f >= 0.5 && b < N) return bez(b, ((f - 0.5) * d[a]) / ((d[a] + d[b]) / 2));
  return out.set(X(a) + (X(b) - X(a)) * f, Y(a) + (Y(b) - Y(a)) * f, Z(a) + (Z(b) - Z(a)) * f);
}
const dwell = (at, T, o = {}) => ({ at: at.clone(), T, t: 0, dwell: true, ...o });

export class Fleet {
  /** places: { mouth, pad, craft, park, shaft, bays: [{x, z, y}] } in the world; n: how many. */
  constructor({ n = 36, places, synth = null, reduce = () => false }) {
    CALM = reduce(); this.n = n; this.P = places; this.synth = synth; this.reduce = reduce; this.t = 0; this.list = [];
    this.hulls = new THREE.InstancedMesh(hullGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, map: panelTex(), roughness: 0.28, metalness: 0.62, emissive: 0x3a444d, emissiveIntensity: 0.7 }), n);
    this.glow = new THREE.InstancedMesh(glowGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), n);
    this.carry = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
    // the tails of light: K points behind each, fading; and two more: its light (seen from across the base), and the glow under it
    const K = this.K = 14, KK = this.KK = K + 1, N = n * KK;
    this.tp = new Float32Array(N * 3); this.ta = new Float32Array(N); this.tc = new Float32Array(N * 3); this.tb = new Float32Array(N); for (let i = 0; i < n; i++) { this.tb[i * KK] = 1; this.tb[i * KK + K] = 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.tp, 3)); g.setAttribute('alpha', new THREE.BufferAttribute(this.ta, 1)); g.setAttribute('color', new THREE.BufferAttribute(this.tc, 3)); g.setAttribute('big', new THREE.BufferAttribute(this.tb, 1));
    this.tails = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uScale: { value: 260 * Math.min(2, window.devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      vertexShader: 'attribute float alpha; attribute float big; varying float vA, vB; varying vec3 vC; uniform float uScale; void main() { vA = alpha; vB = big; vC = color * (big > 1.5 ? 0.85 : 1.0 + big * 0.8); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = max(0.3, -mv.z); gl_PointSize = big > 1.5 ? 3.4 * uScale / d : big > 0.5 ? max(4.0 * alpha, 1.1 * uScale / d * alpha) : 0.22 * uScale / d * (0.4 + alpha); }',
      fragmentShader: 'varying float vA, vB; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = (vB > 1.5 ? pow(max(0.0, 1.0 - d), 2.4) * 0.5 : smoothstep(1.0, 0.0, d)) * vA; if (a < 0.004) discard; gl_FragColor = vec4(vC * a, 1.0); }' }));
    // the pilots: a mouse in each, under clear glass, its head turning into the turns (body and tail one piece, the head apart)
    { const F = mouseFigure(), fur = furMaterial();
      const bt = mergeGeometries([F.body, F.tail.clone().translate(0, 0.024, -0.064)]);
      this.pilot = new THREE.InstancedMesh(bt, fur, n); this.pilotHead = new THREE.InstancedMesh(F.head, fur, n);
      const glass = new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.35, depthWrite: false, emissive: 0x2a5a66, emissiveIntensity: 0.3 });      // (the colour of shallow water, as the craft's)
      this.canopy = new THREE.InstancedMesh(new THREE.SphereGeometry(CANOPY.r, 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, CANOPY.k, 1).translate(0, 0.1, 0), glass, n); this.canopy.renderOrder = 6;
      const rimG = new THREE.TorusGeometry(CANOPY.r, 0.018, 6, 28).rotateX(Math.PI / 2).translate(0, 0.1, 0);
      this.canopyRim = new THREE.InstancedMesh(rimG, new THREE.MeshStandardMaterial({ color: 0xc6ced4, roughness: 0.3, metalness: 0.7, emissive: 0x3a444d, emissiveIntensity: 0.6 }), n); }
    this.group = new THREE.Group(); this.group.name = 'mouse saucers';
    for (const m of [this.hulls, this.glow, this.carry, this.tails, this.pilot, this.pilotHead, this.canopyRim, this.canopy]) { m.frustumCulled = false; this.group.add(m); }
    const c = new THREE.Color(), white = new THREE.Color(1, 1, 1), CARRY = [0xf0c860, 0xb0b4a8, 0xff8ad8, 0x8affb0];
    const bays = places.bays || [];
    for (let i = 0; i < n; i++) {
      const col = new THREE.Color(COLS[i % COLS.length]);
      const s = { i, p: new V3(), v: new V3(), yaw: Math.random() * TAU, bank: 0, col, mode: 'errand', path: null, legs: [], visit: null, wait: 0, carry: -1, slot: null, trail: [], tAcc: 0, bay: i < bays.length && i % 2 === 0 ? i : -1, target: new V3() };
      if (s.bay >= 0) { const b = bays[s.bay]; s.p.set(b.x, b.y + 0.2, b.z); s.mode = 'rest'; s.wait = 4 + Math.random() * 20; }
      else { this._spawn(s); this._next(s); const pa = s.path; if (pa && !pa.dwell) { pa.live = true; pa.t = Math.random() * pa.T; legAt(pa, pa.t, s.p); } }
      for (let k = 0; k < K; k++) s.trail.push(s.p.clone());
      this.glow.setColorAt(i, c.copy(col).lerp(white, 0.08).multiplyScalar(1.7)); this.carry.setColorAt(i, c.set(CARRY[i % CARRY.length]).multiplyScalar(1.3));
      for (let k = 0; k < KK; k++) this.tc.set([col.r, col.g, col.b], (i * KK + k) * 3);
      this.list.push(s);
    }
    this.flockAt = 9; this.helloAt = 14; this.beams = [makeBeam(), makeBeam(), makeBeam()]; for (const b of this.beams) this.group.add(b);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._s = new V3(1, 1, 1); this._v = new V3();
  }
  // somewhere in the open sky to start from
  _spawn(s) { for (let k = 0; k < 30; k++) { s.p.set((Math.random() - 0.5) * 160, 12 + Math.random() * 20, (Math.random() - 0.5) * 160); if (!blocked(s.p.x, s.p.y, s.p.z)) return; } s.p.set(60, 30, 60); }
  _speed(k = 1) { return (this.reduce() ? 5 : 9 + Math.random() * 5) * k; }
  // The points of a way from a to b through the open sky: up to a cruising height, round the museum's column (wide by
  // `wide`), down to b. b is outside the column; a is too, or in the room round the glass.
  _way(a, b, yc, wide, v0, steep = false) {
    const A = air(), pts = [a.clone()], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, k = steep ? 0.05 : Math.min(2.5, d * 0.12);
    // (on the way it was going first, for a moment, so it turns, not jerks; shorter, or level, if that way is not clear)
    if (v0 && v0.lengthSq() > 1) { const w = v0.clone().normalize().multiplyScalar(Math.min(12, 1 + 0.1 * v0.lengthSq())); for (const q of [a.clone().add(w), a.clone().addScaledVector(w, 0.4), a.clone().add(w.setY(Math.max(0, w.y)))]) if (!blocked(q.x, q.y, q.z)) { pts.push(q); break; } }
    const last = () => pts[pts.length - 1];
    // (setting off from over the museum, in the room round the glass: out of the column first, as high)
    { const q = last(), r = Math.hypot(q.x - A.cx, q.z - A.cz); if (r < A.RC && q.y >= A.ringY) { const f = (A.RC + 2) / Math.max(r, 0.1); pts.push(new V3(A.cx + (q.x - A.cx) * f, Math.max(q.y, A.ringY + 1), A.cz + (q.z - A.cz) * f)); } }
    if (yc - last().y > 2) { const q = last(); pts.push(new V3(q.x + ux * k * 0.35, q.y + (yc - q.y) * 0.6, q.z + uz * k * 0.35), new V3(q.x + ux * k, yc, q.z + uz * k)); }
    const down = yc - b.y > 2, B = down ? new V3(b.x - ux * k, yc, b.z - uz * k) : b;
    // round the column: from where the way first touches a circle round it to where it leaves, along the circle
    const P0 = last(), Ra = A.RC + 2.5 + wide, cx = A.cx, cz = A.cz;
    const ex = B.x - P0.x, ez = B.z - P0.z, L2 = ex * ex + ez * ez, t = L2 ? Math.max(0, Math.min(1, ((cx - P0.x) * ex + (cz - P0.z) * ez) / L2)) : 0;
    if (Math.hypot(P0.x + ex * t - cx, P0.z + ez * t - cz) < Ra && Math.max(P0.y, B.y) < 75) {
      const dP = Math.hypot(P0.x - cx, P0.z - cz), dB = Math.hypot(B.x - cx, B.z - cz), aP = Math.atan2(P0.x - cx, P0.z - cz), aB = Math.atan2(B.x - cx, B.z - cz);
      let span = Math.atan2(Math.sin(aB - aP), Math.cos(aB - aP)); const dir = span >= 0 ? 1 : -1;
      const tP = dP > Ra ? Math.acos(Ra / dP) : 0, tB = dB > Ra ? Math.acos(Ra / dB) : 0, a0 = aP + dir * tP; span = Math.abs(span) - tP - tB;
      if (span > 0.02) { const m = Math.max(1, Math.ceil(span / 0.45)); for (let i = 0; i <= m; i++) { const a = a0 + dir * span * i / m, y = P0.y + (B.y - P0.y) * (i / m); pts.push(new V3(cx + Math.sin(a) * Ra, y, cz + Math.cos(a) * Ra)); } }
      else { const a = Math.atan2(P0.x + ex * t - cx, P0.z + ez * t - cz); pts.push(new V3(cx + Math.sin(a) * Ra, (P0.y + B.y) / 2, cz + Math.cos(a) * Ra)); }
    }
    if (down) pts.push(B, new V3(b.x - ux * k * 0.35, b.y + (yc - b.y) * 0.4, b.z - uz * k * 0.35));
    pts.push(b.clone());
    return pts;
  }
  // a leg from a to b by way of the open sky, then on through `tail` (points of a way of its own: in at the door, round
  // the glass); tried higher and wider if it meets something
  _route(a, b, o = {}) {
    const yc0 = Math.max(a.y, b.y, o.yc || 12 + Math.random() * 12);      // (each its own cruising height)
    for (let k = 0; k < 6; k++) {
      const pts = this._way(a, b, yc0 + (k >> 1) * 6, (k >> 1) * 2.5, o.v0, k % 2 === 1).concat(o.tail || []);      // (each height twice: coming down at a slant, then straight down)
      const l = makeLeg(pts, o.speed || this._speed(), o.v0 ? o.v0.length() : 0, o.v1 || 0, { what: o.what, low: o.low });
      if (l) return l;
    }
    return null;
  }
  // where a saucer goes next: an errand somewhere on the base, by a way that is clear
  _next(s, v0 = null) {
    const P = this.P, A = air(), D = A.D, calm = this.reduce(), inHall = this.list.filter(q => q.visit === 'hall').length;
    const picks = ['mouth', 'pad', 'craft', 'park', 'shaft', 'pad', 'wander', 'ring', 'ring', 'window', 'window', 'hall'];
    s.legs = []; s.visit = null; s.path = null; s.mode = 'errand';
    for (let tries = 0; tries < 8 && !s.path; tries++) {
      const k = tries > 5 ? 'wander' : picks[Math.floor(Math.random() * picks.length)], from = s.p.clone(), sp = this._speed();
      let legs = null;
      if (k === 'ring') {
        // a lap round the glass, to look in: in from outside the column, round, and out again, never stopping
        const a0 = Math.atan2(from.x - A.cx, from.z - A.cz) + (Math.random() - 0.5), dir = Math.random() < 0.5 ? -1 : 1, span = Math.PI * (0.8 + Math.random() * 0.8), y = 11.5 + Math.random() * 4.5, R = A.ringR + 0.7 + Math.random() * 1.6;
        const at = (a, r, yy) => new V3(A.cx + Math.sin(a) * r, yy, A.cz + Math.cos(a) * r), tail = [], n = Math.ceil(span / 0.4);
        for (let i = 0; i <= n; i++) { const a = a0 + dir * (0.35 + span * i / n); tail.push(at(a, R, y + Math.sin(i / n * Math.PI) * 1.2)); }
        tail.push(at(a0 + dir * (span + 0.75), A.RC + 5, y + 1.5));
        const l = this._route(from, at(a0, A.RC + 5, y), { v0, tail, speed: calm ? 4 : 7, v1: calm ? 4 : 7, what: 'ring' });
        if (l) { legs = [l]; s.visit = 'ring'; }
      } else if (k === 'window') {
        // down by the drum to a window, a while there looking in, and out the way it came
        let a = Math.atan2(from.x - A.cx, from.z - A.cz) + (Math.random() - 0.5) * 1.2; for (let j = 0; j < 8 && !lowSector(a); j++) a = Math.random() * TAU;
        if (!lowSector(a)) continue;
        const at = (aa, r, yy) => new V3(A.cx + Math.sin(aa) * r, yy, A.cz + Math.cos(aa) * r), g = (aa, r) => moonH(A.cx + Math.sin(aa) * r, A.cz + Math.cos(aa) * r);
        const spot = at(a, A.lowR + 1.0, Math.max(g(a, A.lowR + 1) + 0.6, 2.0 + Math.random() * 0.8));
        const inn = this._route(from, at(a, A.RC + 5, 9), { v0, tail: [at(a, A.RC + 1.2, 4.6), at(a, A.lowR + 2.6, spot.y + 0.4), spot], speed: sp, what: 'window', low: true });
        const out = inn && makeLeg([spot, at(a + 0.04, A.lowR + 2.4, spot.y + 0.5), at(a + 0.08, A.RC + 1.2, 4.8), at(a + 0.12, A.RC + 5, 9)], calm ? 2 : 3.2, 0, calm ? 2 : 3.2, { what: 'window', low: true });
        if (out) { legs = [inn, dwell(spot, 3 + Math.random() * 4, { what: 'window', face: a + Math.PI }), out]; s.visit = 'window'; }
      } else if (k === 'hall') {
        // in at the door, a loop round the hall over the pictures, and out by the door (two at most inside at once, and not
        // when the toy is in the way)
        if (inHall >= Math.max(1, Math.round(this.n / 18)) || this._toyOnLane()) continue;
        const L0 = this._lane(true), G0 = L0[0], dir = L0[1].clone().sub(G0).normalize(), lead = this._route(from, G0.clone().addScaledVector(dir, -4), { v0, tail: [G0], speed: sp, v1: calm ? 2 : 3, what: 'hall' });      // (in along the line of the way in)
        const lane = lead && makeLeg(this._lane(true), calm ? 1.8 : 2.8, calm ? 2 : 3, calm ? 2 : 3, { what: 'hall', low: true });
        const loop = lane && this._loop(s, 'in');
        if (loop) { legs = [lead, lane, loop]; s.visit = 'hall'; }
      } else {
        let to;
        if (k === 'wander') { to = new V3(); for (let j = 0; j < 12; j++) { to.set((Math.random() - 0.5) * 220, 10 + Math.random() * 26, (Math.random() - 0.5) * 220); if (!blocked(to.x, to.y, to.z)) break; } }
        else if (k === 'shaft') { const free = (P.bays || []).map((b, j) => j).filter(j => !this.list.some(q => q.bay === j)); if (!free.length) continue; to = new V3(P.shaft.x, 4.5, P.shaft.z); }
        else { const q = P[k]; to = new V3(q.x + (Math.random() - 0.5) * (k === 'pad' ? 3 : 6), (q.y || 0) + 3.5 + Math.random() * 6, q.z + (Math.random() - 0.5) * (k === 'pad' ? 3 : 6)); }
        if (k === 'pad') to.y = (P.pad.y || 0) + 0.5;
        if (k === 'craft') to.y = Math.max(to.y, air().craft.top + 2.5);
        if (k === 'park') to.y = Math.max(to.y, moonH(to.x, to.z) + 8.5);
        if (blocked(to.x, to.y, to.z)) continue;
        const l = this._route(from, to, { v0, speed: sp, what: k, v1: k === 'shaft' ? 2.5 : 0 });
        if (!l) continue;
        legs = [l];
        if (k === 'pad') legs.push(dwell(to, 1.6 + Math.random() * 2, { what: 'pad' }));
        if (k === 'shaft') { const free = (P.bays || []).map((b, j) => j).filter(j => !this.list.some(q => q.bay === j)); s.bay = free[Math.floor(Math.random() * free.length)]; legs.push(this._cave(s, false)); }
      }
      if (legs) { s.path = legs.shift(); s.legs = legs; }
    }
    if (!s.path) { s.path = dwell(s.p, 1, { what: 'wait' }); s.visit = null; }      // (nowhere clear just now: a moment's hover, and try again)
    s.carry = s.visit ? -1 : Math.random() < 0.55 ? (s.i % 4) : -1;
  }
  // the way in at the door (or out, reversed): over the carpet between its posts, under the porch's roof and the sign,
  // through the doorway, and up into the hall over the visitors, their easel and the gifts by the door
  _lane(inward) {
    const A = air(), D = A.D, pts = [new V3(D.x, 6.0, A.porch + 9.5), new V3(D.x, 3.4, A.porch + 4.8), new V3(D.x, 2.05, A.porch + 1.2), new V3(D.x, 2.05, D.z + D.OUT - 0.3), new V3(D.x, 2.3, D.z + D.IN - 0.25), new V3(D.x, 3.3, D.z + D.IN - 1.9), new V3(D.x, 4.4, D.z + D.IN - 3.5), new V3(D.x, 5.2, D.z + D.IN - 5.2)];      // (up out of the doorway at once: over the visitors' heads by the time they could be under it)
    return inward ? pts : pts.reverse();
  }
  // Round the hall, high over the pictures: in from the way in to the far side (half a lap: 'mid'), then round again
  // while the toy is in the doorway, and on round to the door's side and down into the way out ('out'). One circle all
  // through, its height rising and falling by where it is round it, so one leg runs into the next without a corner.
  _loop(s, stage, ring) {
    const A = air(), calm = this.reduce(), sp = calm ? 2.5 : 4, L = this._lane(true), inner = L[L.length - 1], pre = inner.clone().addScaledVector(inner.clone().sub(L[L.length - 2]).normalize(), 1.6);      // (out of the way in, on along its line; back the same way)
    const r = ring || { R: A.hallR - 4.2 + Math.random() * 1.6, y: 6.2 + Math.random() * 1.2, dir: Math.random() < 0.5 ? -1 : 1, a: 0 };
    const at = a => new V3(A.cx + Math.sin(a) * r.R, r.y + 0.5 * Math.sin(a * 2), A.cz + Math.cos(a) * r.R);
    const arc = (a0, span) => { const out = [at(a0), at(a0 + r.dir * 0.05)], n = Math.max(2, Math.ceil(span / 0.37)); for (let i = 1; i < n; i++) out.push(at(a0 + r.dir * span * i / n)); out.push(at(a0 + r.dir * (span - 0.05)), at(a0 + r.dir * span)); return out; };      // (a close point at each end: it sets off and arrives along the circle)
    let pts, then = 'hall-mid', a1;
    if (stage === 'in') { a1 = r.dir * (0.3 + Math.PI); pts = [inner, pre, ...arc(r.dir * 0.3, Math.PI)]; }
    else if (stage === 'again') { a1 = r.a + r.dir * TAU; pts = arc(r.a, TAU); }
    else { a1 = r.dir * (TAU - 0.3); pts = [...arc(r.a, Math.PI - 0.6), pre, inner]; then = 'hall-out'; }
    return makeLeg(pts, sp, calm ? 2 : 3, stage === 'out' ? (calm ? 2 : 3) : sp, { what: 'hall-loop', low: true, then, ring: { ...r, a: a1 }, free: stage !== 'in' });      // (the way on, once in, is the circle it was let in by: not refused half way)
  }
  // down the shaft into its bay (or up out of it): straight down the middle of the shaft, below the cavern's roof, across, and down
  _cave(s, up) {
    const P = this.P, b = P.bays[s.bay], sh = P.shaft, Y = CAVE.y, calm = this.reduce();
    const pts = [new V3(sh.x, 4.5, sh.z), new V3(sh.x, 1.2, sh.z), new V3(sh.x, -2.2, sh.z), new V3(sh.x, -4.9, sh.z), new V3(sh.x + (b.x - sh.x) * 0.5, Y + 2.9, sh.z + (b.z - sh.z) * 0.5), new V3(b.x, Y + 2.6, b.z), new V3(b.x, b.y + 0.9, b.z), new V3(b.x, b.y + 0.2, b.z)];
    if (up) { pts.reverse(); pts[0] = s.p.clone(); }      // (from just where it hangs in its bay)
    return makeLeg(pts, calm ? 2.2 : 3.6, up ? 0 : 2.5, up ? 2.5 : 0, { what: up ? 'lift' : 'land', free: true, then: up ? null : 'rest' });
  }
  _toyOnLane(toy = this._toy) {
    if (!toy) return false;
    const A = air(), D = A.D; return toy.y < 7 && Math.abs(toy.x - D.x) < 6 && toy.z > D.z + A.hallR - 4 && toy.z < A.porch + 14;
  }
  /** Three saucers set aside for a job (their targets given each frame through s.target, until release()). */
  crew(n = 3) {
    const out = [], ok = q => q.mode === 'errand' && q.bay < 0 && !q.visit;
    for (const s of this.list) { if (out.length >= n) break; if (ok(s)) { s.mode = 'job'; s.target.copy(s.p); s.carry = -1; s.legs = []; s.path = null; out.push(s); } }
    return out;
  }
  release(s) { if (s.mode === 'job') this._next(s, s.v.clone()); }
  beam(j, from, to, k, dt) { const b = this.beams[j]; if (b) b.userData.set(from, to, k, dt, this.reduce()); }
  // a target made clear: out of the museum's column, up off what is under it
  _clear(t) {
    const A = air();
    for (let k = 0; k < 14 && blocked(t.x, t.y, t.z); k++) { const r = Math.hypot(t.x - A.cx, t.z - A.cz); if (r < A.RC && t.y < 60) { const f = (A.RC + 0.6) / Math.max(r, 0.1); t.x = A.cx + (t.x - A.cx) * f; t.z = A.cz + (t.z - A.cz) * f; } else t.y += 1.2; }
    return t;
  }
  // is the straight way from p to q not clear?
  _straightBlocked(p, q) { for (let i = 1; i <= 6; i++) { const f = i / 6, x = p.x + (q.x - p.x) * f, y = p.y + (q.y - p.y) * f, z = p.z + (q.z - p.z) * f; if (blocked(x, y, z)) return true; } return false; }
  // where the j-th of a pattern is, ft seconds into it
  _flockAt(F, j, ft, out) {
    const P = this.P, A = air(), m = F.who.length, u = j / m, T = ft * (this.reduce() ? 0.4 : 1);
    if (F.kind === 'ring') { const a = u * TAU + T * 0.4; out.set(A.cx + Math.sin(a) * 25, 16 + Math.sin(a * 3 + T) * 1.5, A.cz + Math.cos(a) * 25); }
    else if (F.kind === 'eight') { const a = u * TAU + T * 0.35; out.set(10 + Math.sin(a) * 30, 18 + Math.sin(a * 2) * 2, 14 + Math.sin(a * 2) * 14); }
    else if (F.kind === 'ribbon') { out.set(-40 + u * 80, 20 + Math.sin(u * 7 - T * 2.2) * 3.5, 4 + Math.cos(u * 4 - T) * 4); }
    else { const a = u * TAU * 1.5 + T * 0.8, h = 9 + (0.5 - 0.5 * Math.cos(Math.min(1, ft / F.T) * TAU)) * 40 + u * 6, r = 4 + u * 4; out.set(Math.sin(a) * r, h, P.craft.z - 21 + Math.cos(a) * r); }
    return this._clear(out);
  }
  _escortAt(s, e, t, out) { const a = s.i / this.n * TAU + t * 0.6, r = 14 + (s.i % 3) * 3; out.set(e.x + Math.sin(a) * r, Math.max(e.y + 3 + Math.sin(a * 2 + t) * 1.5, moonH(e.x + Math.sin(a) * r, e.z + Math.cos(a) * r) + 3), e.z + Math.cos(a) * r); return this._clear(out); }
  // how much a saucer near the toy holds back: it never comes at it (still, until the toy has gone by)
  _yield(s, toy) {
    if (!toy) return 1; const dx = toy.x - s.p.x, dy = toy.y - s.p.y, dz = toy.z - s.p.z, d = Math.hypot(dx, dy, dz);
    if (d > 6 || s.v.x * dx + s.v.y * dy + s.v.z * dz <= 0) return 1;
    const t = Math.max(0, Math.min(1, (d - 2.6) / 2.4)); return t * t * (3 - 2 * t);
  }
  // after a moving place (its place in a pattern, round the carrier, a job): steered, not dragged, so it never jumps, however far
  // the place has gone (as fast as `vmax`, turning and speeding up at most so hard)
  _follow(s, tg, dt, vmax, gain) {
    // (if the way straight there would cross the museum's column, it makes for the edge of a circle round it instead, on
    // the near side, and so goes round)
    const A = air(), dp = Math.hypot(s.p.x - A.cx, s.p.z - A.cz), ex = tg.x - s.p.x, ez = tg.z - s.p.z, L2 = ex * ex + ez * ez, Ra = A.RC + 3;
    const f = L2 ? Math.max(0, Math.min(1, ((A.cx - s.p.x) * ex + (A.cz - s.p.z) * ez) / L2)) : 0, aim = this._fa || (this._fa = new V3());
    aim.copy(tg);
    const near = Math.hypot(s.p.x + ex * f - A.cx, s.p.z + ez * f - A.cz);
    if (s.p.y < 75 && near < A.RC + 1 && !(near > A.ringR + 0.5 && Math.min(s.p.y, tg.y) > A.ringY + 0.5)) {
      const ap = Math.atan2(s.p.x - A.cx, s.p.z - A.cz), at = Math.atan2(tg.x - A.cx, tg.z - A.cz), dir = Math.atan2(Math.sin(at - ap), Math.cos(at - ap)) >= 0 ? 1 : -1;
      const a = ap + dir * (dp > Ra ? Math.acos(Ra / dp) + 0.2 : 0.6), r = Math.max(Ra, dp + 1);
      aim.set(A.cx + Math.sin(a) * r, tg.y, A.cz + Math.cos(a) * r);
    } else if (this._straightBlocked(s.p, aim)) aim.y = Math.max(aim.y, s.p.y) + 4;      // (something low in the way: over it)
    const fv = s.fv || (s.fv = s.v.clone()), want = (this._fw || (this._fw = new V3())).subVectors(aim, s.p).multiplyScalar(gain), L = want.length(), stop = fv.length() / 12;
    const amax = (this.reduce() ? 6 : 12) * (blocked(s.p.x + fv.x * stop, s.p.y + fv.y * stop, s.p.z + fv.z * stop) ? 3 : 1);      // (turning harder if, held to its usual turn, it would meet something)
    if (L > vmax) want.multiplyScalar(vmax / L);
    want.sub(fv); const a = want.length() / Math.max(dt, 1e-3); if (a > amax) want.multiplyScalar(amax / a);
    fv.add(want); s.p.addScaledVector(fv, dt);
  }
  /** ctx: { toy: { x, y, z }, escort: Vector3 | null (the carrier coming in), cam } */
  update(dt, ctx) {
    this.t += dt; CALM = this.reduce();
    const calm = CALM, P = this.P, A = air(), toy = ctx.toy && ctx.toy.y > -1 ? ctx.toy : null, tmp = this._v;
    this._toy = toy;
    // now and then a dozen sweep up into a pattern (the nearest dozen on errands, each by a way that is clear to its place)
    if ((this.flockAt -= dt) < 0 && !ctx.escort) {
      this.flockAt = 24 + Math.random() * 14;
      const kinds = ['ring', 'eight', 'ribbon', 'spiral'], kind = kinds[Math.floor(Math.random() * kinds.length)], F = { kind, t: 0, T: 20, who: [] };
      const c = kind === 'ring' ? new V3(A.cx, 16, A.cz) : kind === 'spiral' ? new V3(0, 20, P.craft.z - 21) : new V3(10, 18, 14);
      F.who = this.list.filter(s => s.mode === 'errand' && !s.visit && s.bay < 0 && s.p.y > 5 && !(s.path && s.path.dwell)).sort((a, b) => a.p.distanceTo(c) - b.p.distanceTo(c)).slice(0, 12);
      this.flock = F;
      F.who.forEach((s, j) => { s.slot = j; const to = this._flockAt(F, j, 5, new V3()); let l = this._route(s.p.clone(), to, { v0: s.v.clone(), speed: Math.max(9, s.p.distanceTo(to) / 5), v1: 6, what: 'join' }); if (l) l = this._route(s.p.clone(), this._flockAt(F, j, l.T, new V3()), { v0: s.v.clone(), speed: Math.max(9, l.L / l.T), v1: 6, what: 'join' }) || l; if (l) { s.mode = 'flock'; s.path = l; s.legs = []; s.carry = -1; } });
      F.who = F.who.filter(s => s.mode === 'flock');
    }
    if (this.flock) { const F = this.flock; F.t += dt; if (F.t > F.T) { for (const s of F.who) if (s.mode === 'flock') this._next(s, s.v.clone()); this.flock = null; } }
    // the carrier coming in: half the fleet goes round it in welcome
    if (ctx.escort && !this._esc) { this._esc = true; for (const s of this.list) if (s.mode === 'errand' && s.i % 2 === 0 && !s.visit && s.bay < 0) { const l = this._route(s.p.clone(), this._escortAt(s, ctx.escort, this.t + 5, new V3()), { v0: s.v.clone(), speed: 12, v1: 6, what: 'join' }); if (l) { s.mode = 'escort'; s.path = l; s.legs = []; } } }
    if (!ctx.escort && this._esc) { this._esc = false; for (const s of this.list) if (s.mode === 'escort') this._next(s, s.v.clone()); }
    // and one passes the toy now and then, to say hello: by it, a little way off to one side, and on, never at it
    if ((this.helloAt -= dt) < 0 && toy) {
      this.helloAt = 16 + Math.random() * 16;
      const s = this.list.find(q => q.mode === 'errand' && !q.visit && q.bay < 0 && q.p.distanceTo(tmp.set(toy.x, toy.y, toy.z)) < 90);
      if (s) {
        const w = Math.random() * TAU, wx = Math.sin(w), wz = Math.cos(w), side = Math.random() < 0.5 ? -1 : 1, nx = wz * side * 3.8, nz = -wx * side * 3.8;
        const P1 = new V3(toy.x + nx - wx * 14, toy.y + 4.5, toy.z + nz - wz * 14), P2 = new V3(toy.x + nx, Math.max(toy.y + 2.6, moonH(toy.x + nx, toy.z + nz) + 3.6), toy.z + nz), P3 = new V3(toy.x + nx + wx * 16, toy.y + 6.5, toy.z + nz + wz * 16);
        const pass = !blocked(P1.x, P1.y, P1.z) && this._route(s.p.clone(), P1, { v0: s.v.clone(), tail: [P2, P3], speed: calm ? 4 : 8, v1: calm ? 4 : 8, what: 'hello' });
        if (pass) { pass.hello = true; s.path = pass; s.legs = []; s.said = false; }
      }
    }
    for (const s of this.list) {
      const prev = this._pv || (this._pv = new V3()); prev.copy(s.p);
      if (s.mode === 'rest') {
        const b = P.bays[s.bay]; s.p.set(b.x, b.y + 0.2 + 0.03 * Math.sin(this.t * 2 + s.i), b.z); s.yaw += dt * 0.1;
        if ((s.wait -= dt) < 0) { s.mode = 'errand'; s.path = this._cave(s, true); s.legs = []; }      // off again: up out of the bay, up the shaft
      } else if (s.mode === 'job' && (!s.path || (s.joinTo && s.joinTo.distanceTo(this._clear(tmp.copy(s.target))) > 8))) {
        const tg = this._clear(tmp.copy(s.target)); s.path = null; s.joinTo = null;
        if (s.p.distanceTo(tg) > 10 || this._straightBlocked(s.p, tg)) { s.path = this._route(s.p.clone(), tg.clone(), { v0: s.v.clone(), speed: 12, v1: 4, what: 'join' }); s.joinTo = tg.clone(); if (s.path) { begin(s.path, s.v.length()); s.path.t = dt; legAt(s.path, dt, s.p); } }
        if (!s.path) this._follow(s, tg, dt, calm ? 15 : 30, 2.5);
      } else if (s.mode === 'flock' && !s.path && this.flock) {
        this._follow(s, this._flockAt(this.flock, s.slot, this.flock.t, tmp), dt, calm ? 8 : 16, 2.4);
      } else if (s.mode === 'escort' && !s.path && ctx.escort) {
        this._follow(s, this._escortAt(s, ctx.escort, this.t, tmp), dt, calm ? 8 : 16, 1.6);
      } else {
        s.fv = null;
        if (!s.path) this._next(s, s.v.clone());
        const pa = s.path;
        if (pa) {
          begin(pa, s.v.length());
          s.yk = (s.yk === undefined ? 1 : s.yk) + (this._yield(s, toy) - (s.yk === undefined ? 1 : s.yk)) * Math.min(1, dt * 4);
          pa.t += dt * (pa.dwell ? 1 : s.yk); const u = Math.min(1, pa.t / pa.T);
          if (pa.dwell) s.p.copy(pa.at).y += calm ? 0 : Math.sin(Math.min(pa.t, pa.T) / pa.T * TAU * Math.max(1, Math.round(pa.T / 2.8))) * 0.04;      // (a bob: still at its start and end)
          else legAt(pa, pa.t, s.p);
          if (pa.hello && !s.said && toy && s.p.distanceTo(tmp.set(toy.x, toy.y, toy.z)) < 5.5) { s.said = true; this._chirp(); }
          if (u >= 1) { const over = pa.dwell ? 0 : pa.t - pa.T; this._end(s, pa); const nx = s.path; if (nx && nx !== pa && !nx.dwell && over > 0 && !nx.t) { begin(nx, s.v.length()); nx.t = over; legAt(nx, nx.t, s.p); } }      // (the time past the end of one leg flown on the next: no hitch between)
        }
      }
      // (the last word, whatever moved it: never into the museum's walls or glass, nor across them but by the doorway. The
      // owner, 2026-12-09: "On the lunar museum of art the mice in the little UFOs can fly through the museum walls." Every
      // way they fly is checked before it is flown, but a saucer steered after a moving place (a job, a pattern, an escort)
      // goes where its turn takes it, and a long frame is a long step: such a step is not taken, and it finds another way.)
      if (s.mode !== 'rest' && !museumHit(prev.x, prev.y, prev.z) && (museumHit(s.p.x, s.p.y, s.p.z) || (museumIn(prev.x, prev.y, prev.z) !== museumIn(s.p.x, s.p.y, s.p.z) && !(inDoorway(prev.x, prev.y, prev.z) && inDoorway(s.p.x, s.p.y, s.p.z))))) {
        s.p.copy(prev); if (s.fv) s.fv.set(0, 0, 0); this.held = (this.held || 0) + 1;
        if (s.mode === 'errand') { s.path = null; s.legs = []; s.visit = null; } else { s.path = null; s.joinTo = null; }
      }
      // heading and bank from how it moved (at a window, its nose to the glass)
      s.v.subVectors(s.p, prev).divideScalar(Math.max(dt, 1e-3));
      const sp = Math.hypot(s.v.x, s.v.z), face = s.path && s.path.dwell && s.path.face !== undefined ? s.path.face : null;
      if ((sp > 0.3 || face !== null) && s.mode !== 'rest') { const want = face !== null ? face : Math.atan2(s.v.x, s.v.z); let d = want - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); s.yaw += d * Math.min(1, dt * (face !== null ? 1.5 : 4)); s.bank += (Math.max(-0.5, Math.min(0.5, -d * 1.2)) - s.bank) * Math.min(1, dt * 3); }
      else s.bank *= 1 - Math.min(1, dt * 3);
      // its tail of light
      s.tAcc += dt; if (s.tAcc > 0.05) { s.tAcc = 0; s.trail.unshift(s.trail.pop().copy(s.p)); }
    }
    this._draw();
  }
  // a leg flown: the next, or what comes after it
  _end(s, pa) {
    if (pa.then === 'rest') { s.mode = 'rest'; s.wait = 8 + Math.random() * 20; s.carry = -1; s.path = null; s.legs = []; s.visit = null; return; }
    if (pa.then === 'hall-mid') {
      // round again while the toy is in the doorway (a while at most); then on round, and out by the door
      const again = this._toyOnLane() && (s.loops = (s.loops || 0) + 1) < 6, l = this._loop(s, again ? 'again' : 'out', pa.ring);
      if (l) { s.path = l; s.legs = []; return; }
    }
    if (pa.then === 'hall-out') {
      s.loops = 0; const l = makeLeg(this._lane(false), this.reduce() ? 1.8 : 2.8, this.reduce() ? 2 : 3, this.reduce() ? 2 : 3, { what: 'hall', low: true, free: true });
      if (l) { s.path = l; s.legs = []; return; }
    }
    if (s.mode === 'job' || s.mode === 'flock' || s.mode === 'escort') {
      const e = legAt(pa, pa.T, new V3()), b = legAt(pa, Math.max(0, pa.T - 0.05), new V3()); s.fv = e.sub(b).divideScalar(Math.max(0.01, Math.min(0.05, pa.T))); s.p.addScaledVector(s.fv, Math.max(0, pa.t - pa.T));      // (on at the speed it came, the time past the end flown)
      s.path = null; s.joinTo = null; return;
    }
    if (s.legs.length) { s.path = s.legs.shift(); return; }
    if (s.bay >= 0 && pa.what === 'lift') s.bay = -1;
    this._next(s, s.v.clone());
  }
  _chirp() { if (!this.synth) return; const s = Math.floor(Math.random() * 3); for (let i = 0; i < 3; i++) this.synth.note(hz(MOTIF[(s + i) % 5].midi + 24), 0.07, { type: 'sine', vol: 0.012, at: i * 0.07 }); }
  _draw() {
    const M = this._m, Q = this._q, E = this._e, S = this._s, K = this.K, KK = this.KK, hide = this._hid || (this._hid = new THREE.Matrix4().makeScale(0, 0, 0)), pulse = this.reduce() ? 0 : 1;
    const PM = this._pm || (this._pm = new THREE.Matrix4()), HM = this._hm || (this._hm = new THREE.Matrix4()), PQ = this._pq || (this._pq = new THREE.Quaternion()), PE = this._pe || (this._pe = new THREE.Euler(0, 0, 0, 'YXZ')), PV = this._pv2 || (this._pv2 = new V3()), one = this._one || (this._one = new V3(1, 1, 1));
    for (const s of this.list) {
      // flown, not carried: a bob as it hangs in the air, the nose dipping as it speeds up and lifting as it slows
      const moving = s.mode !== 'rest', bob = moving ? Math.sin(this.t * 1.7 + s.i * 1.3) * 0.06 * pulse : 0, sp = Math.hypot(s.v.x, s.v.z);
      s.nose = (s.nose || 0) + ((moving ? Math.max(-0.18, Math.min(0.18, (sp - (s.sp0 || 0)) * 0.15)) : 0) - (s.nose || 0)) * 0.1; s.sp0 = sp;
      E.set(s.nose, s.yaw, s.bank); Q.setFromEuler(E); M.compose(PV.copy(s.p).setY(s.p.y + bob), Q, S.set(1, 1, 1));
      this.hulls.setMatrixAt(s.i, M); this.glow.setMatrixAt(s.i, M); this.canopy.setMatrixAt(s.i, M); this.canopyRim.setMatrixAt(s.i, M);
      // the pilot, sat up at the stick; its head turned into the turn, looking where it is going (at rest, about it)
      PE.set(PILOT.pitch, 0, 0); PQ.setFromEuler(PE); PM.compose(PV.set(PILOT.at[0], PILOT.at[1], PILOT.at[2]), PQ, S.set(PILOT.s, PILOT.s, PILOT.s)).premultiply(M);
      this.pilot.setMatrixAt(s.i, PM);
      PE.set(-PILOT.pitch * 0.85 - (moving ? 0.1 : 0.2), moving ? -s.bank * 1.2 : Math.sin(this.t * 0.7 + s.i) * 0.6, moving ? s.bank * 0.3 : 0); PQ.setFromEuler(PE); HM.compose(PV.set(NECK[0], NECK[1], NECK[2]), PQ, one).premultiply(PM);
      this.pilotHead.setMatrixAt(s.i, HM);
      if (s.carry >= 0 && s.mode !== 'rest') { M.compose(this._v.copy(s.p).add({ x: 0, y: -0.34, z: 0 }), Q, S.set(1, 1, 1)); this.carry.setMatrixAt(s.i, M); } else this.carry.setMatrixAt(s.i, hide);
      for (let k = 0; k < K; k++) { const q = s.trail[k], j = s.i * KK + k; this.tp[j * 3] = q.x; this.tp[j * 3 + 1] = q.y; this.tp[j * 3 + 2] = q.z; this.ta[j] = k ? (moving ? (1 - k / K) * 0.75 : 0) : (moving ? (pulse ? 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(this.t * 2.6 + s.i * 1.7)), 3) : 0.75) : 0); }      // (its light: a slow blink, steady in Reduce motion)
      { const j = s.i * KK + K; this.tp[j * 3] = s.p.x; this.tp[j * 3 + 1] = s.p.y + bob - 0.3; this.tp[j * 3 + 2] = s.p.z; this.ta[j] = moving ? 0.55 + 0.08 * Math.sin(this.t * 1.3 + s.i) * pulse : 0.3; }      // (the glow under it)
    }
    for (const m of [this.hulls, this.glow, this.carry, this.canopy, this.canopyRim, this.pilot, this.pilotHead]) m.instanceMatrix.needsUpdate = true;
    const g = this.tails.geometry; g.attributes.position.needsUpdate = true; g.attributes.alpha.needsUpdate = true;
  }
}


// ------------------------------------------------------------------- the beacon --
// Over the museum, one of the mice's saucers holds station on a beam down to the crystal on the dome's lantern, and the
// mice's green crystal rises up it into the saucer, one after another (the owner, 2026-12-05: "the small crystals that rise
// to the top through the ray ... appear weak"). The beam is a soft cone of light, brightest down its middle, ripples
// running up it, motes rising in it; each crystal is cut (flat facets that catch the low Sun as it turns), turning slowly
// on its way up a gentle spiral, a glint of light on it and a faint trail below it; at the top, a small flare in the
// saucer's port and its rim lights up. The saucer bobs, turns slowly, the lights round its rim running round.
// Reduce motion: slower, no spin, no ripple, the flare a soft swell and the rim lights steady.
// Draw calls: the saucer (hull, ring, canopy), the beam, the crystals, the points: six.
const BEACON = { up: 21, scale: 6.5 };
export class Beacon {
  /** top: the point on the lantern the beam comes down to (world). */
  constructor({ top, lowmem = false }) {
    this.top = top.clone(); this.t = 0; this.group = new THREE.Group(); this.group.name = 'beacon';
    const k = BEACON.scale;
    this.saucer = new THREE.Group(); this.group.add(this.saucer); this.saucer.scale.setScalar(k);
    this.hullMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: panelTex(), roughness: 0.3, metalness: 0.6, emissive: 0x3a444d, emissiveIntensity: 0.8 });
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.0, 0.78) });
    this.glassMat = new THREE.MeshStandardMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.4, depthWrite: false, emissive: 0x3a7a6a, emissiveIntensity: 0.6 });
    this.saucer.add(new THREE.Mesh(hullGeo(), this.hullMat), new THREE.Mesh(glowGeo(), this.ringMat));
    const can = new THREE.Mesh(new THREE.SphereGeometry(CANOPY.r, 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, CANOPY.k, 1).translate(0, 0.1, 0), this.glassMat); can.renderOrder = 6; this.saucer.add(can);
    // the beam: a cone a metre high, scaled to the gap each frame (its top at the port, its foot round the crystal)
    this.U = { t: { value: 0 }, k: { value: 1 } };
    const bg = new THREE.CylinderGeometry(0.9, 2.4, 1, 28, 1, true).translate(0, -0.5, 0);
    this.beam = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vA; varying vec3 vN, vW; void main() { vA = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t, k; varying float vA; varying vec3 vN, vW;
        void main() { vec3 v = normalize(cameraPosition - vW); float e = abs(dot(normalize(vN), v)), soft = pow(e, 1.7), core = pow(e, 9.0);
          float rip = 0.72 + 0.28 * sin(vA * 34.0 - t * 3.2) * sin(vA * 9.0 - t * 1.1 + 1.3), ends = smoothstep(0.0, 0.08, vA) * smoothstep(1.0, 0.9, vA);
          vec3 c = vec3(0.4, 1.0, 0.72) * soft * rip * 0.3 + vec3(0.85, 1.0, 0.92) * core * 0.35;
          gl_FragColor = vec4(c * ends * k, 1.0); }` }));
    this.beam.renderOrder = 7; this.beam.frustumCulled = false; this.group.add(this.beam);
    // the crystals
    const n = this.n = lowmem ? 4 : 6;
    this.crys = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(0.34, 0.8, 0.34), new THREE.MeshStandardMaterial({ color: 0xc8ffe6, emissive: 0x3ddc9a, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.25, flatShading: true }), n);
    this.crys.frustumCulled = false; this.group.add(this.crys);
    // the light: glints and trails of the crystals, motes in the beam, the flare, the rim's lights; one set of points
    this.TR = 7; this.NM = lowmem ? 36 : 70; this.NR = 10;
    const np = this.np = n * (1 + this.TR) + this.NM + this.NR + 3;
    this.pp = new Float32Array(np * 3); this.pc = new Float32Array(np * 3); this.ps = new Float32Array(np);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('tint', new THREE.BufferAttribute(this.pc, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('size', new THREE.BufferAttribute(this.ps, 1).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 tint; attribute float size; uniform float uScale; varying vec3 vC; void main() { vC = tint; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(size * uScale / max(0.1, -mv.z), 0.0, 256.0); }',
      fragmentShader: 'varying vec3 vC; void main() { vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * 0.6 + 0.9 * pow(max(0.0, 1.0 - d * 3.2), 2.0) + 0.35 * max(0.0, 1.0 - abs(q.x) * 18.0) * max(0.0, 1.0 - abs(q.y) * 2.2) + 0.35 * max(0.0, 1.0 - abs(q.y) * 18.0) * max(0.0, 1.0 - abs(q.x) * 2.2); if (a < 0.004) discard; gl_FragColor = vec4(vC * a, 1.0); }' }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 9; this.group.add(this.pts);
    this.motes = Array.from({ length: this.NM }, (_, i) => ({ r: Math.sqrt(((i * 0.618) % 1)) * 1.4, a: i * 2.4, u: (i * 0.377) % 1, sp: 0.05 + ((i * 0.71) % 1) * 0.08 }));
    this.flare = 0; this.port = new V3(); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new V3(); this._p = new V3();
  }
  get materials() { return [this.hullMat, this.ringMat, this.glassMat, this.beam.material, this.crys.material, this.pts.material]; }
  // where a crystal is at u (0 at the lantern, 1 at the port): up the beam, easing in and out, on a gentle spiral
  _at(u, i, out) {
    const a = this.top, b = this.port, e = u * u * (3 - 2 * u), r = 0.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))), w = u * TAU * 1.5 + i * 2.1;
    return out.set(a.x + (b.x - a.x) * e + Math.cos(w) * r, a.y + (b.y - a.y) * e, a.z + (b.z - a.z) * e + Math.sin(w) * r);
  }
  update(dt, calm, cam, pxH = 720) {
    const t = (this.t += dt), k = BEACON.scale, s = this.saucer;
    // the saucer, holding station: a bob, a slow turn
    s.position.set(this.top.x + (calm ? 0 : Math.sin(t * 0.37) * 0.35), this.top.y + BEACON.up + (calm ? 0 : Math.sin(t * 0.8) * 0.3), this.top.z + (calm ? 0 : Math.cos(t * 0.29) * 0.3));
    s.rotation.set(calm ? 0 : Math.sin(t * 0.5) * 0.025, t * (calm ? 0.03 : 0.12), calm ? 0 : Math.cos(t * 0.43) * 0.025);
    this.port.set(s.position.x, s.position.y - 0.15 * k, s.position.z);
    const L = this.port.y - this.top.y + 0.3;
    this.beam.position.copy(this.port); this.beam.scale.set(1, L, 1); this.U.t.value += dt * (calm ? 0.15 : 1);
    // the crystals, staggered up the beam
    const T = calm ? 12 : 6.5, P = this.pp, C = this.pc, S = this.ps, M = this._m, Q = this._q, E = this._e, SC = this._s, p = this._p;
    let o = 0; const put = (x, y, z, r, g, b, size) => { P[o * 3] = x; P[o * 3 + 1] = y; P[o * 3 + 2] = z; C[o * 3] = r; C[o * 3 + 1] = g; C[o * 3 + 2] = b; S[o] = size; o++; };
    for (let i = 0; i < this.n; i++) {
      const ph = t / T + i / this.n, u = ph % 1, cyc = Math.floor(ph);
      if (this._cyc && this._cyc[i] !== undefined && this._cyc[i] !== cyc) this.flare = 1;      // (one arrived: the port flares)
      (this._cyc || (this._cyc = []))[i] = cyc;
      const grow = Math.min(1, u / 0.08) * Math.min(1, (1 - u) / 0.05);
      this._at(u, i, p);
      E.set(calm ? 0.1 : 0.25 * Math.sin(t * 0.9 + i), calm ? i : t * 1.6 + i * 1.7, calm ? 0 : 0.2 * Math.cos(t * 0.7 + i)); Q.setFromEuler(E);
      M.compose(p, Q, SC.setScalar(0.25 + 0.95 * grow)); this.crys.setMatrixAt(i, M);
      // its glint: brighter as a facet comes round to the Sun (a little sparkle; Reduce motion steady)
      const gl = calm ? 0.55 : 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 3.2 + i * 2.3)), 6);
      put(p.x, p.y, p.z, 0.45 * gl * grow, 1.0 * gl * grow, 0.75 * gl * grow, 1.6 + 1.6 * gl);
      for (let j = 1; j <= this.TR; j++) { const uu = u - j * 0.012; if (uu <= 0) { put(0, -1e4, 0, 0, 0, 0, 0); continue; } this._at(uu, i, p); const f = (1 - j / (this.TR + 1)) * grow * 0.5; put(p.x, p.y, p.z, 0.3 * f, 0.9 * f, 0.6 * f, 0.7 * (1 - j / (this.TR + 2))); }
    }
    this.crys.instanceMatrix.needsUpdate = true;
    // motes rising in the beam
    for (const m of this.motes) { m.u = (m.u + dt * m.sp * (calm ? 0.4 : 1)) % 1; const e = m.u, w = 0.7 + 1.6 * (1 - e), a = m.a + e * 3; const f = Math.sin(Math.PI * e) * 0.55; put(this.top.x + (this.port.x - this.top.x) * e + Math.cos(a) * m.r * w, this.top.y + (this.port.y - this.top.y) * e, this.top.z + (this.port.z - this.top.z) * e + Math.sin(a) * m.r * w, 0.35 * f, 0.9 * f, 0.65 * f, 0.35); }
    // the flare in the port, the glow at the foot of the beam
    this.flare = Math.max(0, this.flare - dt * (calm ? 0.8 : 1.8));
    const fl = calm ? this.flare * 0.4 : this.flare * this.flare;
    put(this.port.x, this.port.y - 0.1, this.port.z, 0.5 + 1.2 * fl, 1.0 + 0.6 * fl, 0.8 + 0.8 * fl, 4 + 10 * fl);
    put(this.top.x, this.top.y - 0.2, this.top.z, 0.35, 0.8, 0.6, 5.5);
    put(s.position.x, s.position.y + 0.25 * k, s.position.z, 0.25, 0.5, 0.45, 5);      // (the canopy, lit from within)
    // the rim's lights, running round (steady in Reduce motion)
    for (let i = 0; i < this.NR; i++) { const a = i / this.NR * TAU + s.rotation.y, run = calm ? 0.6 : 0.25 + 0.75 * Math.pow(Math.max(0, Math.cos(a * 1 - t * 2.4)), 8); put(s.position.x + Math.sin(a) * 0.55 * k, s.position.y, s.position.z + Math.cos(a) * 0.55 * k, COLS_V[i % COLS_V.length][0] * run, COLS_V[i % COLS_V.length][1] * run, COLS_V[i % COLS_V.length][2] * run, 1.1); }
    const g = this.pts.geometry; g.attributes.position.needsUpdate = true; g.attributes.tint.needsUpdate = true; g.attributes.size.needsUpdate = true;
    this.ringMat.color.setRGB(0.5 + 0.5 * fl, 1.0, 0.75 + 0.25 * fl);
    if (cam) this.pts.material.uniforms.uScale.value = pxH / 2 / Math.tan(cam.fov * Math.PI / 360);
  }
}
const COLS_V = COLS.map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; });

// ---------------------------------------------------------------- hover carts --
// A low floating tray with a rail round it, a soft glow underneath, and a mouse riding at the back (the mice put it there).
export function makeCart() {
  const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xb8c2ca, roughness: 0.35, metalness: 0.6, emissive: 0x30383f, emissiveIntensity: 0.7 });
  const parts = [new THREE.BoxGeometry(1.5, 0.08, 1.0).translate(0, 0.05, 0), new THREE.CylinderGeometry(0.5, 0.42, 0.12, 20).scale(1.5, 1, 1).translate(0, -0.04, 0)];      // the tray, and a rounded hull under it
  for (const s of [-1, 1]) parts.push(new THREE.SphereGeometry(0.09, 10, 6).scale(1, 0.6, 1).translate(s * 0.7, 0.02, 0.5), new THREE.SphereGeometry(0.09, 10, 6).scale(1, 0.6, 1).translate(s * 0.7, 0.02, -0.5));      // four little hover pods
  for (const [x, z, w, d] of [[0, 0.5, 1.5, 0.04], [0, -0.5, 1.5, 0.04], [0.75, 0, 0.04, 1.0], [-0.75, 0, 0.04, 1.0]]) parts.push(new THREE.BoxGeometry(w, 0.12, d).translate(x, 0.15, z));
  g.add(new THREE.Mesh(mergeGeometries(parts.map(q => { const t = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(t.attributes)) if (k !== 'position' && k !== 'normal') t.deleteAttribute(k); return t; })), metal));
  const lamps = []; for (const [x, z] of [[0.76, 0.3], [0.76, -0.3]]) lamps.push(new THREE.SphereGeometry(0.05, 8, 6).translate(x, 0.12, z));      // two lamps at the front, green
  g.add(new THREE.Mesh(mergeGeometries(lamps), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1, 0.45) })));
  const lip = []; for (const [x, z, w, d] of [[0, 0.5, 1.54, 0.05], [0, -0.5, 1.54, 0.05], [0.76, 0, 0.05, 1.04], [-0.76, 0, 0.05, 1.04]]) lip.push(new THREE.BoxGeometry(w, 0.03, d).translate(x, 0.22, z));
  g.add(new THREE.Mesh(mergeGeometries(lip), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.75, 0.4) })));      // a green lip along the rail
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.2, 0.6), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, map: radialTex() }));
  under.position.y = -0.02; under.renderOrder = 3; g.add(under);
  g.userData.under = under; g.userData.load = [];
  return g;
}
let _rt = null;
function radialTex() { if (_rt) return _rt; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); _rt = new THREE.CanvasTexture(c); return _rt; }
