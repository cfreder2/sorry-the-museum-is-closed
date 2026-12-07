// Furniture that is not fixed down: the café's chairs, stools, bins, queue posts and small tables.
//
// The same idea as the cones and wet-floor signs in src/props.js (hit one and it goes, and lies where
// it lands), cut down so that a hundred and sixty of them cost next to nothing: each kind is one
// instanced mesh, a thing at rest is only looked at to see whether something has run into it, and
// only the ones that are moving are moved. Where they stand at the start of the night is decided by
// the fit-out (src/furnish.js, which leaves a note for each); they stay where they are left until the
// next night.
//
// A chair can be shoved along at a crawl and sent flying at speed. A table is heavier: it takes a
// real hit to shift one and a hard one to tip it, and running into one slowly just stops you.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundAt, keepClear, solidsNear, confine, GRAVITY } from './plan.js';
import { stockShape } from './stockshapes.js';
import { artGuards } from './knockables.js';
import { LOWMEM } from './budget.js';

// (A table has a `foot`: something low enough goes under the top and meets only that.)
// r: how big round it is standing; w: how wide (half) it is lying down; h: how tall; m: how heavy (a toy car is about 1);
// lie: how far off the floor its middle is when it is on its side; tip: how hard it must be hit to go over.
const TYPES = {
  chair: { r: 0.27, w: 0.22, h: 0.9, m: 1.0, lie: 0.21, tip: 2.4 },
  stool: { r: 0.2, w: 0.2, h: 0.62, m: 0.8, lie: 0.17, tip: 1.8 },
  highchair: { r: 0.27, w: 0.22, h: 1.3, m: 1.1, lie: 0.21, tip: 2.0 },
  barstool: { r: 0.2, w: 0.2, h: 0.75, m: 0.9, lie: 0.17, tip: 1.6 },
  lowstool: { r: 0.2, w: 0.2, h: 0.5, m: 0.8, lie: 0.17, tip: 2.0 },
  labstool: { r: 0.2, w: 0.2, h: 0.62, m: 0.8, lie: 0.17, tip: 1.8 },      // (a stool's weight and size: only its look is a laboratory's, Sub-level 9's)
  bin: { r: 0.17, w: 0.165, h: 0.5, m: 0.6, lie: 0.15, tip: 1.6 },
  post: { r: 0.17, w: 0.17, h: 0.95, m: 1.3, lie: 0.05, tip: 2.0 },
  wetfloor: { r: 0.2, w: 0.16, h: 0.64, m: 0.4, lie: 0.04, tip: 1.0 },
  round: { r: 0.44, w: 0.42, h: 0.76, m: 4, lie: 0.4, tip: 5.2, foot: 0.27 },
  square: { r: 0.46, w: 0.42, h: 0.76, m: 4.5, lie: 0.4, tip: 5.4, foot: 0.27 },
  round4: { r: 0.62, w: 0.6, h: 0.76, m: 6.5, lie: 0.58, tip: 6.4, foot: 0.36 },
  // the back rooms' odds and ends (src/furnish.js leaves a note of each): an office chair on its five feet, a cardboard box,
  // a traffic cone, a stack of papers, a mop bucket on castors
  swivel: { r: 0.3, w: 0.25, h: 0.95, m: 1.0, lie: 0.22, tip: 2.6 },
  box: { r: 0.22, w: 0.17, h: 0.32, m: 0.5, lie: 0.16, tip: 1.5 },
  cone: { r: 0.17, w: 0.12, h: 0.52, m: 0.3, lie: 0.1, tip: 0.8 },
  papers: { r: 0.18, w: 0.1, h: 0.12, m: 0.3, lie: 0.09, tip: 1.3 },
  bucket: { r: 0.21, w: 0.19, h: 0.42, m: 0.8, lie: 0.19, tip: 1.7 },
};

// The stock on a store's shelves (src/shelfplan.js lays it out, src/stockshapes.js draws it, src/shelves.js shakes the
// shelves it stands on). Not furniture: each is a box that can turn any way, tumble through the air, bounce, and come to
// rest on a face (or, a round thing, on its foot or its side), on the floor, on a deck of a shelf or on a shelf lying down.
// m: how heavy (the toy is 1: a light thing flies, a heavy one slides); snd: what it sounds like when it lands (src/shelves.js);
// round: it rests only on its foot or its side; roll: and on its side it rolls on; mat: glazed or bronze, not matte.
// (Its size is its shape's: hx, hy, hz, half of it each way, and r, how wide it is round, are filled in when it is made.)
export const STOCK = {
  s_carton: { m: 0.45, snd: 'card' }, s_archive: { m: 0.6, snd: 'card' }, s_crate: { m: 3.2, snd: 'wood' }, s_tube: { m: 0.35, snd: 'card', round: true, roll: true },
  s_frame: { m: 0.5, snd: 'paper' }, s_vase: { m: 0.5, snd: 'ceramic', round: true, mat: 'glaze' }, s_jar: { m: 0.55, snd: 'ceramic', round: true, mat: 'glaze' },
  s_bust: { m: 1.6, snd: 'plaster' }, s_horse: { m: 1.3, snd: 'metal', mat: 'metal' }, s_seated: { m: 1.4, snd: 'plaster' }, s_hand: { m: 0.6, snd: 'plaster' },
  s_straw: { m: 0.3, snd: 'wood' }, s_binders: { m: 0.6, snd: 'card' }, s_tin: { m: 0.7, snd: 'metal', round: true, roll: true },
};
const CAP = LOWMEM ? 40 : 120;      // stock (and, apart, furniture) on the move at once, at most: past it, what has been moving longest settles where it is
const SUBS = LOWMEM ? 2 : 4;        // steps a frame, at most, for something on the move
const GATE = LOWMEM ? 12 : 16;      // a room's furniture and stock are drawn only with the toy this near it (metres), on its level
const SLEEP = 6;                    // seconds awake, and a piece of furniture settles where it is
const HC = 0.6, SC = 2;       // the squares stock is kept in (to find what it meets), and those the fixed things near it are kept in
const FC = 2;                 // the squares the fixed things round a room are kept in, for its furniture
const hkey = (x, z) => (Math.floor(x / HC) + 8192) * 16384 + (Math.floor(z / HC) + 8192), skey = (x, z) => (Math.floor(x / SC) + 8192) * 16384 + (Math.floor(z / SC) + 8192);
const NONE = [];

const DARK = [0.12, 0.125, 0.135], WHITE = [1, 1, 1], STEEL = [0.5, 0.52, 0.56];
function tint(g, c) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const bx = (w, h, d, x, y, z, c = WHITE) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const cy = (r0, r1, h, x, y, z, c = WHITE, seg = 10) => tint(new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z), c);
function shape(type) {
  const p = [];
  if (type === 'chair' || type === 'highchair') {
    const s = type === 'chair' ? 0.44 : 0.84;
    p.push(bx(0.44, 0.05, 0.44, 0, s, 0), bx(0.44, 0.46, 0.05, 0, s + 0.26, -0.2), bx(0.4, 0.03, 0.03, 0, s - 0.14, -0.19, DARK));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push(bx(0.03, s - 0.02, 0.03, sx * 0.19, (s - 0.02) / 2, sz * 0.19, DARK));
  } else if (type === 'stool' || type === 'barstool' || type === 'lowstool') {
    const s = type === 'stool' ? 0.6 : type === 'barstool' ? 0.73 : 0.48;
    p.push(cy(0.17, 0.17, 0.045, 0, s, 0, WHITE, 12), cy(0.025, 0.025, s - 0.04, 0, s / 2, 0, DARK, 6), cy(0.2, 0.2, 0.03, 0, 0.015, 0, DARK, 12), cy(0.13, 0.13, 0.015, 0, 0.24, 0, STEEL, 10));
  } else if (type === 'labstool') {                    // a laboratory stool: a round vinyl seat on a steel rim, four splayed legs, a ring to rest the feet on
    const SEAT = [0.2, 0.035, 0.03];
    p.push(cy(0.165, 0.17, 0.05, 0, 0.6, 0, SEAT, 12), cy(0.15, 0.15, 0.006, 0, 0.628, 0, [0.26, 0.07, 0.05], 12), cy(0.17, 0.17, 0.022, 0, 0.566, 0, STEEL, 12));
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4, top = 0.07, foot = 0.2, len = Math.hypot(foot - top, 0.56), tilt = Math.atan2(foot - top, 0.56);
      const leg = new THREE.CylinderGeometry(0.012, 0.012, len, 6).rotateX(-tilt).translate(0, 0.28, (top + foot) / 2).rotateY(a);
      p.push(tint(leg, STEEL), cy(0.02, 0.02, 0.025, Math.sin(a) * foot, 0.0125, Math.cos(a) * foot, DARK, 6));
    }
    p.push(tint(new THREE.TorusGeometry(0.145, 0.009, 4, 14).rotateX(Math.PI / 2).translate(0, 0.24, 0), STEEL));
  } else if (type === 'bin') {
    p.push(cy(0.16, 0.13, 0.46, 0, 0.23, 0, WHITE, 10), cy(0.165, 0.165, 0.04, 0, 0.48, 0, DARK, 10));
  } else if (type === 'wetfloor') {                     // two boards leaning on each other
    for (const sg of [-1, 1]) p.push(tint(new THREE.BoxGeometry(0.3, 0.66, 0.02).rotateX(sg * 0.3).translate(0, 0.31, -sg * 0.1), WHITE), tint(new THREE.BoxGeometry(0.2, 0.2, 0.004).rotateX(sg * 0.3).translate(0, 0.38, -sg * 0.112), DARK));
  } else if (type === 'swivel') {                       // seat, back, the column and five feet with their castors
    p.push(bx(0.46, 0.07, 0.44, 0, 0.47, 0.02), bx(0.44, 0.48, 0.06, 0, 0.78, -0.2), bx(0.04, 0.26, 0.04, 0, 0.6, -0.19, DARK), cy(0.03, 0.03, 0.34, 0, 0.27, 0, STEEL, 6));
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; p.push(tint(new THREE.BoxGeometry(0.035, 0.03, 0.27).translate(0, 0.07, 0.135).rotateY(a), DARK), cy(0.025, 0.025, 0.04, Math.sin(a) * 0.26, 0.025, Math.cos(a) * 0.26, DARK, 6)); }
  } else if (type === 'box') {                          // brown card, its flaps taped
    p.push(bx(0.38, 0.3, 0.32, 0, 0.15, 0, [0.62, 0.46, 0.28]), bx(0.06, 0.004, 0.33, 0, 0.302, 0, [0.82, 0.74, 0.55]));
  } else if (type === 'cone') {                         // orange, a white band, a black square foot
    p.push(tint(new THREE.CylinderGeometry(0.03, 0.12, 0.48, 12).translate(0, 0.28, 0), [0.98, 0.42, 0.08]), cy(0.075, 0.09, 0.08, 0, 0.3, 0, [0.96, 0.96, 0.94], 12), bx(0.3, 0.03, 0.3, 0, 0.015, 0, DARK));
  } else if (type === 'papers') {                       // a stack of paper, a folder on top
    p.push(bx(0.3, 0.1, 0.22, 0, 0.05, 0, [0.93, 0.92, 0.88]), bx(0.31, 0.015, 0.23, 0.004, 0.107, -0.003, [0.42, 0.55, 0.72]));
  } else if (type === 'bucket') {                       // a janitor's bucket, yellow, the wringer on its rim
    p.push(cy(0.19, 0.16, 0.32, 0, 0.2, 0, [0.85, 0.65, 0.1], 12), bx(0.22, 0.1, 0.12, 0, 0.38, -0.12, [0.42, 0.44, 0.47]));
    for (const [x, z] of [[0.11, 0.11], [-0.11, 0.11], [0.11, -0.11], [-0.11, -0.11]]) p.push(cy(0.025, 0.025, 0.04, x, 0.02, z, DARK, 6));
  } else if (type === 'post') {
    p.push(cy(0.022, 0.022, 0.9, 0, 0.47, 0, STEEL, 8), cy(0.16, 0.17, 0.035, 0, 0.018, 0, DARK, 12), cy(0.04, 0.04, 0.05, 0, 0.93, 0, WHITE, 8));
  } else {
    const big = type === 'round4';
    if (type === 'square') p.push(bx(0.8, 0.04, 0.8, 0, 0.74, 0), bx(0.74, 0.03, 0.74, 0, 0.705, 0, DARK));
    else p.push(cy(big ? 0.62 : 0.42, big ? 0.62 : 0.42, 0.04, 0, 0.74, 0, WHITE, big ? 18 : 14), cy(big ? 0.58 : 0.38, big ? 0.58 : 0.38, 0.02, 0, 0.71, 0, DARK, 12));
    p.push(cy(0.04, 0.04, 0.7, 0, 0.36, 0, DARK, 6), cy(big ? 0.34 : 0.25, big ? 0.36 : 0.27, 0.03, 0, 0.015, 0, DARK, 10));
  }
  const g = mergeGeometries(p.map(q => q.toNonIndexed())); g.computeBoundingSphere(); return g;
}

export class Loose {
  constructor(museum, plan, sound) {
    this.museum = museum; this.plan = plan; this.sound = sound; this.group = new THREE.Group(); this.onHit = null;
    const marks = [...(plan.marks || []), ...(plan.looseExtra || [])].filter(m => m.kind === 'loose' && TYPES[m.type]);      // (a shut room's chairs are not among them: src/furnish.js keeps no marks for it)
    this.bodies = marks.map(m => ({ def: m, T: TYPES[m.type], type: m.type, x: m.x, y: m.y, z: m.z, vx: 0, vy: 0, vz: 0, yaw: m.yaw || 0, av: 0, tip: 0, to: 0, ax: 1, az: 0, rest: true, i: 0, mesh: null }));
    // Each room keeps its own list: only the room the toy is in (or beside) is ever looked at, so two thousand chairs
    // elsewhere in the building cost nothing. `R` is the room (or, outdoors, the patch of ground they are kept to).
    this.sets = new Map();
    for (const b of this.bodies) { const id = b.def.room, R = plan.byId[id] || (b.def.bounds && { id, ...b.def.bounds }); if (!R) continue; let s = this.sets.get(id); if (!s) this.sets.set(id, s = { R, list: [], fixed: null, awake: 0 }); s.list.push(b); b.set = s; }
    // The stock: a body each, in its room's set but on a list of its own (s.stock), with a pass of its own in update.
    const ts = performance.now(); this.stock = []; this.moving = [];
    for (const m of plan.marks || []) {
      if (m.kind !== 'loose' || !STOCK[m.type]) continue;
      const R = plan.byId[m.room]; if (!R) continue;
      const T = STOCK[m.type];
      if (!T.hx) { const sh = stockShape(m.type); T.hx = sh.hx; T.hy = sh.hy; T.hz = sh.hz; T.r = Math.max(sh.hx, sh.hz) * 0.75 + Math.min(sh.hx, sh.hz) * 0.25; }
      let st = this.sets.get(m.room); if (!st) this.sets.set(m.room, st = { R, list: [], fixed: null, awake: 0 });
      if (!st.stock) { st.stock = []; st.hash = new Map(); st.sgrid = null; }
      const b = { def: m, T, type: m.type, stock: true, x: m.x, z: m.z, cy: m.y + T.hy, vx: 0, vy: 0, vz: 0, yaw: m.yaw || 0, av: 0, tip: 0, tw: 0, ax: 1, az: 0, ey: T.hy, rest: true, att: !!m.unit, unit: m.unit || null, i: 0, mesh: null, set: st, cell: null, k: this.stock.length };
      st.stock.push(b); this.stock.push(b);
    }
    this.bodies = this.bodies.filter(b => b.set); this.setList = [...this.sets.values()];
    this.rooms = this.setList.map(s => s.R);
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.06 });
    // (it glows a little with its own colour, as everything in the back rooms does, and more when the lights are on)
    this.mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;'); };
    // One BatchedMesh for each room, with each kind in it once and an instance a piece: drawn only with the toy within GATE of the
    // room, on its level (it used to be a mesh a kind a floor, every one of them drawn whenever the toy was on that floor).
    this.meshes = [];
    const col = new THREE.Color();
    const geo = {};
    for (const s of this.sets.values()) {
      if (!s.list.length) continue;
      const kinds = [...new Set(s.list.map(b => b.type))], g = kinds.map(t => geo[t] || (geo[t] = shape(t))), nv = g.reduce((n, q) => n + q.attributes.position.count, 0);
      const mesh = new THREE.BatchedMesh(s.list.length, nv, 0, this.mat); mesh.frustumCulled = false; mesh.perObjectFrustumCulled = false; mesh.sortObjects = false; mesh.name = 'loose ' + s.R.id;
      const ids = g.map(q => mesh.addGeometry(q));
      for (const b of s.list) { b.mesh = mesh; b.i = mesh.addInstance(ids[kinds.indexOf(b.type)]); mesh.setColorAt(b.i, col.set(b.def.col == null ? 0x8a9098 : b.def.col)); }
      mesh.userData.room = s.R; s.mesh = mesh; s.vis = true; this.meshes.push(mesh); this.group.add(mesh);
    }
    // the stock's meshes: one for each kind in each room, drawn only when the toy is in or near that room
    this.glaze = this.mat.clone(); this.glaze.roughness = 0.22; this.glaze.metalness = 0.08; this.glaze.onBeforeCompile = this.mat.onBeforeCompile;
    this.bronze = this.mat.clone(); this.bronze.roughness = 0.38; this.bronze.metalness = 0.6; this.bronze.onBeforeCompile = this.mat.onBeforeCompile;
    this.stockMeshes = [];
    { const by = new Map(); for (const b of this.stock) { const k = b.type + '|' + b.set.R.id; let l = by.get(k); if (!l) by.set(k, l = []); l.push(b); }
      for (const list of by.values()) {
        const T = list[0].T, mesh = new THREE.InstancedMesh(stockShape(list[0].type).geo, T.mat === 'glaze' ? this.glaze : T.mat === 'metal' ? this.bronze : this.mat, list.length);
        mesh.frustumCulled = false; mesh.userData.room = list[0].set.R; mesh.name = 'stock ' + list[0].type; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        list.forEach((b, i) => { b.i = i; b.mesh = mesh; mesh.setColorAt(i, col.set(b.def.col == null ? 0xffffff : b.def.col)); });
        this.stockMeshes.push(mesh); this.group.add(mesh);
      } }
    this.stockMs = performance.now() - ts;
    this.support = null;          // (x, z, y, body) -> the height of whatever holds stock up there (a shelf's deck): src/shelves.js
    this.onStockKnock = null;     // (body, speed): it has landed, or hit something, hard enough to be heard
    this.onStockSettle = null;    // (body): it has come to rest
    this.count = this.bodies.length + this.stock.length; this.awake = 0; this.knocked = 0;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._a = new THREE.Vector3(); this._up = new THREE.Vector3(0, 1, 0);
    this._S = {}; this._SO = {}; this._pt = { x: 0, z: 0 }; this._out = { x: 0, z: 0, t: 0 }; this._ss = { dx: 0, dz: 0 };
    this.reset();
    for (const m of this.stockMeshes) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  /** A new night: everything back where the fit-out put it. */
  reset() {
    for (const b of this.bodies) {
      const d = b.def; b.x = d.x; b.y = d.y; b.z = d.z; b.vx = b.vy = b.vz = 0; b.yaw = d.yaw || 0; b.av = 0; b.rest = true; b.lean = null;
      b.tip = b.to = d.tip ? Math.PI / 2 : 0; b.ax = Math.cos(b.yaw); b.az = -Math.sin(b.yaw);
      this._place(b);
    }
    this.awake = 0; this.knocked = 0; for (const s of this.setList) s.awake = 0;
    // the stock, back on its shelves
    this.moving.length = 0;
    for (const s of this.setList) if (s.hash) s.hash.clear();
    for (const b of this.stock) { b.cell = null; b.rest = true; this.home(b); }
  }

  // ---- the stock --------------------------------------------------------------------------------------------------
  /** A thing of the stock back where the fit-out stood it, on its shelf. */
  home(b) {
    const d = b.def; b.x = d.x; b.z = d.z; b.cy = d.y + b.T.hy; b.yaw = d.yaw || 0; b.tip = 0; b.tw = 0; b.av = 0; b.ax = 1; b.az = 0; b.vx = b.vy = b.vz = 0;
    if (!b.rest) { b.rest = true; const i = this.moving.indexOf(b); if (i >= 0) this.moving.splice(i, 1); }
    b.att = !!d.unit; this._hashMove(b); this._placeStock(b);
  }
  /** Stock on a shelf that is tilting, drawn where the shelf carries it: turned th about the line through (px, py, pz) that
   *  runs along (ux, 0, uz). Where it stood is not forgotten; it is only let go of with release(). */
  carry(b, px, py, pz, ux, uz, th) {
    const d = b.def, hx = d.x - px, hy = d.y + b.T.hy - py, hz = d.z - pz, c = Math.cos(th), s = Math.sin(th), ad = ux * hx + uz * hz;
    b.x = px + hx * c - uz * hy * s + ux * ad * (1 - c); b.cy = py + hy * c + (uz * hx - ux * hz) * s; b.z = pz + hz * c + ux * hy * s + uz * ad * (1 - c);
    b.yaw = d.yaw || 0; b.ax = ux; b.az = uz; b.tip = th; this._placeStock(b);
  }
  /** Let it go: off the shelf, moving, tumbling at tw about the way it is already turned. */
  release(b, vx, vy, vz, tw = 0, av = 0) { this._stockWake(b); b.vx = vx; b.vy = vy; b.vz = vz; b.tw = tw; b.av = av; this._hashMove(b); }
  /** Where the stock that has moved is now, to be kept: [[index, x, y, z, yaw, tip, ax, az], ...]. */
  stockState() {
    const out = [], f = v => Math.round(v * 1000) / 1000;
    for (const b of this.stock) if (!b.att) out.push([b.k, f(b.x), f(b.cy), f(b.z), f(b.yaw), f(b.tip), f(b.ax), f(b.az)]);
    return out;
  }
  /** And put it back so (after reset). */
  stockRestore(list) {
    for (const e of list || []) {
      const b = this.stock[e[0]]; if (!b || e.length < 8 || !e.every(Number.isFinite)) continue;
      [, b.x, b.cy, b.z, b.yaw, b.tip, b.ax, b.az] = e; b.att = false; b.rest = true; b.vx = b.vy = b.vz = b.tw = b.av = 0;
      this._hashMove(b); this._placeStock(b);
    }
  }
  _stockWake(b) { b.att = false; if (!b.rest) return; b.rest = false; this.moving.push(b); this.knocked++; }
  _orient(b) {
    const q = this._q.setFromAxisAngle(this._up, b.yaw);
    if (b.tip) { this._q2.setFromAxisAngle(this._a.set(b.ax, 0, b.az), b.tip); q.premultiply(this._q2); }
    const x = q.x, y = q.y, z = q.z, w = q.w, T = b.T;      // (how far it reaches below its middle, turned as it is: each of its half-sizes, by how upright that side stands)
    b.ey = Math.abs(2 * (x * y + w * z)) * T.hx + Math.abs(1 - 2 * (x * x + z * z)) * T.hy + Math.abs(2 * (y * z - w * x)) * T.hz;
    return q;
  }
  _placeStock(b) { const q = this._orient(b); this._p.set(b.x, b.cy, b.z); b.mesh.setMatrixAt(b.i, this._m.compose(this._p, q, this._s)); b.mesh.instanceMatrix.needsUpdate = true; }
  _hashMove(b) {
    const k = hkey(b.x, b.z); if (k === b.cell) return; const H = b.set.hash;
    if (b.cell !== null) { const l = H.get(b.cell); if (l) { const i = l.indexOf(b); if (i >= 0) { l[i] = l[l.length - 1]; l.pop(); } } }
    let l = H.get(k); if (!l) H.set(k, l = []); l.push(b); b.cell = k;
  }
  // Which way up it would come to rest from here: a box on whichever face is nearest; a round thing on its foot, or on its side.
  _stable(b) {
    const q = Math.PI / 2, t = b.tip;
    if (b.T.round) { const w = Math.atan2(Math.sin(t), Math.cos(t)), a = Math.abs(w) < 0.7 ? 0 : w > 0 ? q : -q; return t + (a - w); }
    return Math.round(t / q) * q;
  }
  // Set turning over towards (nx, nz) at `rate`: about one of its own sides if it is standing square (so that it lands on a
  // face), about the way it is already turning if it is not.
  _tumble(b, nx, nz, rate) {
    let ax = nz, az = -nx;
    if (Math.abs(b.tip) > 0.05) { const s = ax * b.ax + az * b.az; b.tw += (s >= 0 ? 1 : -1) * rate; return; }
    const cx = Math.cos(b.yaw), cz = -Math.sin(b.yaw), sx = Math.sin(b.yaw), sz = Math.cos(b.yaw), dx = ax * cx + az * cz, dz = ax * sx + az * sz;
    if (Math.abs(dx) >= Math.abs(dz)) { const g = dx < 0 ? -1 : 1; ax = g * cx; az = g * cz; } else { const g = dz < 0 ? -1 : 1; ax = g * sx; az = g * sz; }
    b.ax = ax; b.az = az; b.tip = 0; b.tw += rate;
  }
  // The fixed things round a room that stock can hit (not the shelves: their decks hold it up, src/shelves.js), in squares.
  _stockSolids(s) {
    const all = solidsNear(this.plan, s.R, 2.6).filter(o => !o.shelf), g = new Map();
    for (const o of all) for (let i = Math.floor((o.x0 - 0.6) / SC); i <= Math.floor((o.x1 + 0.6) / SC); i++) for (let j = Math.floor((o.z0 - 0.6) / SC); j <= Math.floor((o.z1 + 0.6) / SC); j++) { const k = (i + 8192) * 16384 + (j + 8192); let l = g.get(k); if (!l) g.set(k, l = []); l.push(o); }
    s.sgrid = g;
  }
  _stockClear(b, bounce) {
    const s = b.set; if (!s.sgrid) this._stockSolids(s);
    const q = this._pt; q.x = b.x; q.z = b.z;
    if (!keepClear(q, b.cy - b.ey, 2 * b.ey, 0, 0, b.T.r, s.R, s.sgrid.get(skey(b.x, b.z)) || NONE, this._out)) return;
    b.x = q.x; b.z = q.z;
    if (!bounce) return;
    const o = this._out, l = Math.hypot(o.x, o.z); if (l < 1e-6) return;
    const nx = o.x / l, nz = o.z / l, vn = b.vx * nx + b.vz * nz;
    if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vz -= 1.3 * vn * nz; b.vx *= 0.8; b.vz *= 0.8; b.av += (Math.random() - 0.5) * 3; if (vn < -1.5) this._stockKnock(b, -vn); }
  }
  _stockKnock(b, f) { if (this.onStockKnock) this.onStockKnock(b, f); else if (this.sound) this.sound.knock(f, b.T.m > 2); }
  // Brought to rest: on whichever face is nearest, on whatever is under it. (early: it was still moving, and has been told to stop.)
  _stockSettle(b, early) {
    b.tip = this._stable(b); b.tw = 0; b.av = 0; b.vx = b.vy = b.vz = 0;
    this._orient(b);
    let g = groundAt(this.plan, b.x, b.z, b.cy - b.ey + 0.12, 0.2);
    if (this.support) { const s = this.support(b.x, b.z, b.cy - b.ey + 0.12, b); if (s > g) g = s; }
    if (early || b.cy - b.ey < g + 0.03) b.cy = g + b.ey;
    b.rest = true;
    // (in a doorway, or right in front of one, it is slid back into its room: a box knocked into a door must not shut it)
    const R = b.set.R, ds = b.set.doors || (b.set.doors = this.plan.doorsOf ? this.plan.doorsOf(R.id).filter(d => Math.abs((d.y || 0) - R.y) < 1.2) : []), m = 0.55 + b.T.r;
    for (const d of ds) {
      if (b.x < d.x0 - m || b.x > d.x1 + m || b.z < d.z0 - m || b.z > d.z1 + m) continue;
      if (d.x1 - d.x0 < d.z1 - d.z0) { const wx = (d.x0 + d.x1) / 2, inX = (R.x0 + R.x1) / 2 > wx ? 1 : -1; b.x = wx + inX * Math.max(Math.abs(b.x - wx), m + 0.3); }
      else { const wz = (d.z0 + d.z1) / 2, inZ = (R.z0 + R.z1) / 2 > wz ? 1 : -1; b.z = wz + inZ * Math.max(Math.abs(b.z - wz), m + 0.3); }
      this._stockClear(b, false);
      let g2 = groundAt(this.plan, b.x, b.z, b.cy - b.ey + 0.12, 0.2); if (this.support) { const s = this.support(b.x, b.z, b.cy - b.ey + 0.12, b); if (s > g2) g2 = s; }
      b.cy = g2 + b.ey;
    }
    this._hashMove(b); this._placeStock(b);
    if (this.onStockSettle) this.onStockSettle(b);
  }
  // What the toy (or anything else moving: `m`) has run into, of the stock in set s. `v`: the toy itself, which a heavy thing stops.
  _stockHit(s, m, v) {
    const H = s.hash, ci = Math.floor(m.x / HC), cj = Math.floor(m.z / HC);
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
      const l = H.get((i + 8192) * 16384 + (j + 8192)); if (!l) continue;
      for (let n = 0; n < l.length; n++) {
        const b = l[n], T = b.T;
        if (m.y > b.cy + b.ey || m.y + 0.3 < b.cy - b.ey) continue;
        const dx = b.x - m.x, dz = b.z - m.z, rr = T.r + m.r;
        if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
        const d2 = dx * dx + dz * dz; if (d2 > rr * rr) continue;
        const d = Math.sqrt(d2) || 0.01, nx = dx / d, nz = dz / d, into = m.vx * nx + m.vz * nz, M = T.m;
        if (M > 2 && into < 1.6) {          // too slow to shift it: it is the toy that stops
          if (v) { v.pos.x -= nx * (rr - d); v.pos.z -= nz * (rr - d); if (into > 0) { v.vel.x -= nx * into; v.vel.z -= nz * into; } }
          continue;
        }
        if (into < 0.25) {                   // a nudge: shoved aside, if it is on the floor
          if (!b.att && b.rest) { const c0 = b.cell; b.x += nx * (rr - d + 0.005); b.z += nz * (rr - d + 0.005); this._stockClear(b, false); this._hashMove(b); this._placeStock(b); if (b.cell !== c0) n--; }      // (n--: it has left this square's list)
          continue;
        }
        this._stockWake(b);
        const give = 1.5 / (0.35 + M);
        b.vx = nx * into * give + m.vx * 0.35 / M; b.vz = nz * into * give + m.vz * 0.35 / M;
        b.vy = Math.max(b.vy, Math.min(2.6, 0.5 + into * 0.32) / Math.max(0.7, M));
        b.av += (Math.random() - 0.5) * 7 / M;
        this._tumble(b, nx, nz, into * (2 + Math.random() * 2.5) / Math.max(0.8, M));
        if (v) { const drag = Math.min(0.45, 0.04 + 0.08 * M); v.vel.x -= nx * into * drag; v.vel.z -= nz * into * drag; }
        if (into > 0.8) this._stockKnock(b, into);
      }
    }
  }
  // Stock running into stock: shoved apart by weight, and what was hit sent on. (Resting on its shelf, a thing stays put
  // unless it is hit hard: then it is knocked off too.)
  _stockPush(b) {
    const H = b.set.hash, ci = Math.floor(b.x / HC), cj = Math.floor(b.z / HC), Mb = b.T.m;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
      const l = H.get((i + 8192) * 16384 + (j + 8192)); if (!l) continue;
      for (let n = 0; n < l.length; n++) {
        const o = l[n]; if (o === b || Math.abs(o.cy - b.cy) > o.ey + b.ey) continue;
        const dx = o.x - b.x, dz = o.z - b.z, rr = (b.T.r + o.T.r) * 0.85;
        if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
        const d2 = dx * dx + dz * dz; if (d2 > rr * rr) continue;
        const d = Math.sqrt(d2) || 0.01, nx = d2 > 1e-8 ? dx / d : 1, nz = d2 > 1e-8 ? dz / d : 0, rel = (b.vx - o.vx) * nx + (b.vz - o.vz) * nz, Mo = o.T.m, share = Mb / (Mb + Mo), over = rr - d;
        if (o.att && rel < 1.4) { b.x -= nx * over; b.z -= nz * over; if (rel > 0) { b.vx -= nx * rel * 1.2; b.vz -= nz * rel * 1.2; } continue; }
        b.x -= nx * over * (1 - share); b.z -= nz * over * (1 - share);
        o.x += nx * over * share; o.z += nz * over * share;
        if (rel > 0.25) {
          this._stockWake(o);
          o.vx += nx * rel * share * 1.2; o.vz += nz * rel * share * 1.2; b.vx -= nx * rel * (1 - share) * 1.2; b.vz -= nz * rel * (1 - share) * 1.2;
          o.av += (Math.random() - 0.5) * 3 / Mo; if (rel * share > 0.8) this._tumble(o, nx, nz, rel * share * 2 / Math.max(0.8, Mo));
          if (rel > 1) this._stockKnock(o, rel);
        } else if (o.rest) { const c0 = o.cell; this._stockClear(o, false); this._hashMove(o); this._placeStock(o); if (o.cell !== c0) n--; }
      }
    }
  }
  _stockMove(b, dt) {
    const T = b.T, M = T.m;
    b.vy -= GRAVITY * dt;
    const n = Math.min(SUBS, 1 + Math.floor((Math.abs(b.vx) + Math.abs(b.vz)) * dt / (T.r * 0.7)));
    for (let i = 0; i < n; i++) { b.x += b.vx * dt / n; b.z += b.vz * dt / n; this._stockClear(b, true); }
    b.cy += b.vy * dt;
    if (b.av) b.yaw += b.av * dt;
    if (b.tw) b.tip += b.tw * dt;
    this._orient(b);
    const foot = b.cy - b.ey;
    let g = groundAt(this.plan, b.x, b.z, foot + 0.12, 0.2);
    if (this.support) { const s = this.support(b.x, b.z, foot + 0.12, b); if (s > g) g = s; }
    let down = false;
    if (foot <= g + 0.001) {
      b.cy = g + b.ey;
      if (b.vy < -1.3) { this._stockKnock(b, -b.vy); b.vy *= -0.26; b.tw *= 0.5; b.av *= 0.6; b.vx *= 0.8; b.vz *= 0.8; }
      else { b.vy = 0; down = true; }
    }
    if (down) {
      // on the ground: it slides to a stop (a heavy thing sooner, a round thing on its side later), and goes over onto a face
      const lying = Math.abs(Math.sin(b.tip)) > 0.7, mu = M > 2 ? 6.5 : T.roll && lying ? 1.2 : lying ? 4.2 : 3.4, f = Math.exp(-mu * dt);
      b.vx *= f; b.vz *= f; b.av *= Math.exp(-4 * dt);
      b.tw = (this._stable(b) - b.tip) * 9;
    }
    this._stockPush(b);
    this._hashMove(b);
    if (down && b.vx * b.vx + b.vz * b.vz < 0.004 && Math.abs(this._stable(b) - b.tip) < 0.02 && Math.abs(b.av) < 0.15) this._stockSettle(b, false);
    else this._placeStock(b);
  }
  _stockStep(dt, movers, v, here) {
    for (const m of this.stockMeshes) { const R = m.userData.room; m.visible = v.pos.x > R.x0 - GATE && v.pos.x < R.x1 + GATE && v.pos.z > R.z0 - GATE && v.pos.z < R.z1 + GATE && Math.abs(v.pos.y - R.y) < 4; }
    dt = Math.min(dt, 0.05);
    for (let k = 0; k < movers.length; k++) { const m = movers[k]; for (const s of here) if (s.stock) this._stockHit(s, m, k === 0 && !v.ghost ? v : null); }
    const mv = this.moving; if (!mv.length) return;
    let w = 0;
    for (let i = 0; i < mv.length; i++) { const b = mv[i]; if (b.rest) continue; this._stockMove(b, dt); if (!b.rest) mv[w++] = b; }
    mv.length = w; if (w > (this.peak || 0)) this.peak = w;      // (the most there have been at once: tools/dev/shelves.mjs)
    while (mv.length > CAP) this._stockSettle(mv.shift(), true);      // (the longest on the move settle where they are)
  }


  _place(b) {
    this._q.setFromAxisAngle(this._up, b.yaw);
    if (b.tip) { this._q2.setFromAxisAngle(this._a.set(b.ax, 0, b.az), b.tip); this._q.premultiply(this._q2); }
    this._p.set(b.x, b.y + Math.sin(Math.min(Math.PI / 2, Math.abs(b.tip))) * b.T.lie, b.z);
    b.mesh.setMatrixAt(b.i, this._m.compose(this._p, this._q, this._s));
  }

  // Where it is on the floor: a capsule along the way it has fallen (a disc, standing up), from its foot `a` to `e` metres
  // out along (dx, dz), radius rad; h is how high it stands, for what it can go under. Partly over, it is partly each.
  _shape(b, S) {
    const T = b.T, s = Math.sin(Math.min(Math.PI / 2, Math.abs(b.tip))), rad = T.r + (T.w - T.r) * s;
    let a = rad - T.r * (1 - s), e = T.r * (1 - s) + T.h * s - rad; if (e < a) a = e = (a + e) / 2;
    S.dx = -b.az; S.dz = b.ax; S.rad = rad; S.a = a; S.e = e;
    S.ax = b.x + S.dx * a; S.az = b.z + S.dz * a; S.ex = S.dx * (e - a); S.ez = S.dz * (e - a);
    S.h = T.h * 0.6 * (1 - s) + 2 * T.w * s;       // (a chair standing goes in under a desk as far as its seat)
    S.reach = Math.max(Math.abs(a), Math.abs(e)) + rad;
    return S;
  }
  // Out of the walls of its room and whatever is fixed down there, by its whole footprint (S: its shape, which may have
  // been taken before it last moved: only the shape is used, not where it was). The push is left in this._out.
  _clear(b, S = this._shape(b, this._S)) {
    const st = b.set, q = this._pt; q.x = b.x + S.dx * S.a; q.z = b.z + S.dz * S.a;
    const near = this._near(st, Math.min(q.x, q.x + S.ex) - S.rad, Math.max(q.x, q.x + S.ex) + S.rad, Math.min(q.z, q.z + S.ez) - S.rad, Math.max(q.z, q.z + S.ez) + S.rad);
    if (!keepClear(q, b.y, S.h, S.ex, S.ez, S.rad, st.R, near, this._out)) return false;
    b.x += this._out.x; b.z += this._out.z; return true;
  }
  // What it might meet round (x0..x1, z0..z1): the fixed things there (from the squares they are kept in), the floor before a
  // picture (artGuards: nothing goes up to one), and whatever src/carts.js has standing in the room (a desk: under its top, off its side).
  _near(st, x0, x1, z0, z1) {
    if (!st.fgrid) {
      st.arts = artGuards(this.museum && this.museum.arts, st.R); const g = new Map();
      for (const o of solidsNear(this.plan, st.R).concat(st.arts)) for (let i = Math.floor(o.x0 / FC); i <= Math.floor(o.x1 / FC); i++) for (let j = Math.floor(o.z0 / FC); j <= Math.floor(o.z1 / FC); j++) { const k = (i + 8192) * 16384 + (j + 8192); let l = g.get(k); if (!l) g.set(k, l = []); l.push(o); }
      st.fgrid = g;
    }
    const out = this._nr || (this._nr = []), stamp = this._stamp = (this._stamp || 0) + 1; out.length = 0;
    for (let i = Math.floor(x0 / FC); i <= Math.floor(x1 / FC); i++) for (let j = Math.floor(z0 / FC); j <= Math.floor(z1 / FC); j++) {
      const l = st.fgrid.get((i + 8192) * 16384 + (j + 8192)); if (!l) continue;
      for (let n = 0; n < l.length; n++) { const o = l[n]; if (o._ls !== stamp) { o._ls = stamp; out.push(o); } }
    }
    const dyn = this.bodySolids && this.bodySolids(st.R.id);
    if (dyn) for (let n = 0; n < dyn.length; n++) { const o = dyn[n]; if (o.x1 > x0 && o.x0 < x1 && o.z1 > z0 && o.z0 < z1) out.push(o); }
    return out;
  }
  // Is it within reach of the floor before a picture (it is not to lean on one)?
  _byArt(b, reach) { const A = b.set.arts; if (!A) return false; for (const o of A) if (b.x > o.x0 - reach && b.x < o.x1 + reach && b.z > o.z0 - reach && b.z < o.z1 + reach) return true; return false; }
  // What a wall or a column does to it when it runs into one: it comes off with a little of its speed, and, struck
  // off its middle (a chair lying on its side, hitting the wall with one end), swings round.
  _bounce(b, S, knock) {
    const o = this._out, l = Math.hypot(o.x, o.z); if (l < 1e-6) return;
    const nx = o.x / l, nz = o.z / l, L = S.e - S.a, rl = (o.t - 0.5) * L, rx = S.dx * rl, rz = S.dz * rl;
    const I = L > 0.05 ? 12 / ((L + 2 * S.rad) ** 2) : 0, rn = rz * nx - rx * nz;         // (one over its moment of inertia, for a mass of one)
    const vn = (b.vx + b.av * rz) * nx + (b.vz - b.av * rx) * nz;
    if (vn < 0) {
      const j = -1.4 * vn / (1 + rn * rn * I);
      b.vx += nx * j; b.vz += nz * j; b.av = Math.max(-14, Math.min(14, b.av + j * rn * I));
      if (vn < -1.5) knock(-vn, b.T.m > 2);
    }
    // Going over, and the top meets the wall first: it stops there and leans on it.
    if (b.tip < b.to - 0.05 && o.t > 0.6 && o.x * S.dx + o.z * S.dz < 0 && !this._byArt(b, b.T.h + b.T.r)) { b.to = b.tip; b.lean = b.lean || { x: 0, z: 0 }; b.lean.x = nx; b.lean.z = nz; }
  }
  // Come to rest in a doorway (or right in front of one), it is slid back into its room, clear of the way through: a box
  // knocked into the door of an office must not shut it for good.
  _outOfDoorway(b) {
    const R = b.set.R; if (!R || !this.plan.doorsOf || !R.x1) return;
    const ds = b.set.doors || (b.set.doors = this.plan.doorsOf(R.id).filter(d => Math.abs((d.y || 0) - R.y) < 1.2)), m = 0.55 + b.T.r;
    for (const d of ds) {
      if (b.x < d.x0 - m || b.x > d.x1 + m || b.z < d.z0 - m || b.z > d.z1 + m) continue;
      // the door's wall runs along its long side: out from it, into the room, until it is a stride clear
      if (d.x1 - d.x0 < d.z1 - d.z0) { const wx = (d.x0 + d.x1) / 2, inX = (R.x0 + R.x1) / 2 > wx ? 1 : -1; b.x = wx + inX * Math.max(Math.abs(b.x - wx), m + 0.3); }
      else { const wz = (d.z0 + d.z1) / 2, inZ = (R.z0 + R.z1) / 2 > wz ? 1 : -1; b.z = wz + inZ * Math.max(Math.abs(b.z - wz), m + 0.3); }
      this._clear(b); this._place(b);
    }
    // and off the floor kept clear round a stair, a ramp, a lift, a mouse's grille (src/furnish.js: plan.fitout keep)
    const F = this.plan.fitout && this.plan.fitout[R.id], m2 = b.T.r + 0.05;
    if (F && F.keep) for (const z of F.keep) {
      if (b.x < z.x0 - m2 || b.x > z.x1 + m2 || b.z < z.z0 - m2 || b.z > z.z1 + m2) continue;
      const l = b.x - (z.x0 - m2), r = z.x1 + m2 - b.x, f = b.z - (z.z0 - m2), k = z.z1 + m2 - b.z, m = Math.min(l, r, f, k);      // (out by the nearest side, into the room)
      if (m === l && z.x0 - m2 > R.x0) b.x = z.x0 - m2; else if (m === r && z.x1 + m2 < R.x1) b.x = z.x1 + m2; else if (m === f && z.z0 - m2 > R.z0) b.z = z.z0 - m2; else if (z.z1 + m2 < R.z1) b.z = z.z1 + m2;
      this._clear(b); this._place(b);
    }
  }
  // Whatever has stopped the toy (a heavy thing it ran into) has pushed it back: never into a wall. The walls have the last word.
  _walls(v, x0, z0) { if (v.pos.x !== x0 || v.pos.z !== z0) confine(this.plan, v.pos, v.radius, v.kind === 'drone', null, true); }
  _wake(b) {
    if (!b.rest) return; b.rest = false; b.up = 0; this.awake++; b.set.awake++;
    for (const o of b.set.list) if (o !== b && o.rest && Math.abs(o.x - b.x) < 0.12 && Math.abs(o.z - b.z) < 0.12 && o.y > b.y) this._wake(o);      // what was stacked on it comes down too
  }

  /** movers: [{ x, y, z, vx, vz, r }], the first of them the toy being driven (`vehicle`), which a table can stop. */
  update(dt, movers, vehicle) {
    if (!this.count) return;
    const v = vehicle; if (!v) return;
    // The rooms to look at: the one the toy is in and any it is within a chair's throw of. Nothing else is touched.
    const here = this._here || (this._here = []); here.length = 0;
    for (const s of this.setList) { const r = s.R; if (v.pos.x > r.x0 - 1.5 && v.pos.x < r.x1 + 1.5 && v.pos.z > r.z0 - 1.5 && v.pos.z < r.z1 + 1.5 && v.pos.y > r.y - 1.5 && v.pos.y < r.y + r.h + 1) here.push(s); }
    const near = here.length > 0;
    for (const s of this.setList) { const m = s.mesh; if (!m) continue; const R = s.R, on = v.pos.x > R.x0 - GATE && v.pos.x < R.x1 + GATE && v.pos.z > R.z0 - GATE && v.pos.z < R.z1 + GATE && Math.abs(v.pos.y - (R.y || 0)) < 4; if (on !== s.vis) { s.vis = on; m.visible = on; } }
    { const s = here[0], st = s && this.museum.rooms[s.R.id], k = st && st.lum ? st.lum.value : s && !this.museum.rooms[s.R.id] ? 0.6 : this._lum || 0; this._lum = k; this.mat.emissiveIntensity = this.glaze.emissiveIntensity = this.bronze.emissiveIntensity = 0.05 + 0.3 * k; }
    const x0 = v.pos.x, z0 = v.pos.z;
    if (this.stock.length) this._stockStep(dt, movers, v, here);
    if (!near && !this.awake) { this._walls(v, x0, z0); return; }
    dt = Math.min(dt, 0.05);
    const knock = this._knock || (this._knock = (f, heavy) => { const t = performance.now(); if (this.sound && t - (this._kt || 0) > 70) { this._kt = t; this.sound.knock(f, heavy); } });
    const S = this._S, O = this._SO;
    // 1. whatever has been run into
    if (near) for (let k = 0; k < movers.length; k++) {
      const m = movers[k];
      for (const s of here) for (const b of s.list) {
        const T = b.T, far = T.h + T.r + m.r;
        if (b.x - m.x > far || m.x - b.x > far || b.z - m.z > far || m.z - b.z > far) continue;
        this._shape(b, S);
        // the nearest point of it to the mover
        const L2 = S.ex * S.ex + S.ez * S.ez; let t = L2 > 1e-8 ? ((m.x - S.ax) * S.ex + (m.z - S.az) * S.ez) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = S.ax + S.ex * t - m.x, dz = S.az + S.ez * t - m.z, rr = (T.foot && Math.abs(b.tip) < 0.3 && m.y + 0.36 < b.y + 0.68 ? T.foot : S.rad) + m.r;
        if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
        const d2 = dx * dx + dz * dz; if (d2 > rr * rr) continue;
        const top = b.y + (Math.abs(b.tip) > 0.8 ? T.w * 1.8 : T.h); if (m.y > top || m.y + 0.32 < b.y) continue;
        const d = Math.sqrt(d2) || 0.01, nx = dx / d, nz = dz / d, into = m.vx * nx + m.vz * nz, M = T.m, heavy = M > 2;
        if (heavy && into < 1.6) {
          // Too slow to shift it: it is the toy that stops. (And a nudge, so a car leaning on a table does creep it along.)
          if (k === 0 && v && !v.ghost) { v.pos.x -= nx * (rr - d); v.pos.z -= nz * (rr - d); if (into > 0) { v.vel.x -= nx * into; v.vel.z -= nz * into; } }
          if (into > 0.5) { b.vx += nx * into * 0.25; b.vz += nz * into * 0.25; this._wake(b); }
          continue;
        }
        b.x += nx * (rr - d + 0.005); b.z += nz * (rr - d + 0.005);
        // Shoved against a wall or a column, it goes no further, and nor does whatever is shoving it.
        if (this._clear(b, S)) {
          const back = -(this._out.x * nx + this._out.z * nz);
          if (back > 1e-3 && k === 0 && v && !v.ghost) { v.pos.x -= nx * back; v.pos.z -= nz * back; if (into > 0) { v.vel.x -= nx * into; v.vel.z -= nz * into; } }
        }
        if (into < 0.15) { if (b.rest) this._place(b); continue; }
        const give = 1.25 / (0.35 + M);
        b.vx = nx * into * give + m.vx * 0.3 / M; b.vz = nz * into * give + m.vz * 0.3 / M;
        b.av += (nx * m.vz - nz * m.vx) * 2.2 / M + (Math.random() - 0.5) * (heavy ? 1 : 5);
        { const L = S.e - S.a; if (L > 0.05) { const rl = ((S.a + t * L) - (S.a + S.e) / 2), I = 12 / ((L + 2 * S.rad) ** 2); b.av += into * give * (S.dz * rl * nx - S.dx * rl * nz) * I * 0.6; } }      // (hit at one end, a thing lying down swings round)
        const hard = into > T.tip * (Math.abs(b.tip) > 0.8 ? 0.5 : 1);
        if (into > 1.2 && !heavy) b.vy = Math.max(b.vy, Math.min(2.6, 0.5 + into * 0.3) / M);
        if (hard && Math.abs(b.to) < 0.1) { b.to = Math.PI / 2; b.ax = nz; b.az = -nx; if (heavy) b.vy = 1.1; }
        if (k === 0 && v) { const drag = Math.min(0.75, 0.1 + 0.11 * M); v.vel.x -= nx * into * drag; v.vel.z -= nz * into * drag; }
        if (b.rest) this.knocked++;
        this._wake(b);
        if (into > 0.8) { knock(into, heavy); if (this.onHit) this.onHit(b, into); }
      }
    }
    this._walls(v, x0, z0);
    if (!this.awake) return;
    // 2. whatever is on the move
    for (const s of this.setList) { if (!s.awake) continue;
    for (const b of s.list) {
      if (b.rest) continue;
      const T = b.T, M = T.m;
      b.vy -= GRAVITY * dt; b.y += b.vy * dt;
      if (b.av) {
        // Turning: about its middle, which for a thing on its side is halfway along it (so its foot swings round too).
        const da = b.av * dt; b.yaw += da;
        if (b.tip) { this._shape(b, S); const mm = (S.a + S.e) / 2, cx = b.x + S.dx * mm, cz = b.z + S.dz * mm, c = Math.cos(da), sn = Math.sin(da), ax = b.ax * c + b.az * sn, az = b.az * c - b.ax * sn; b.ax = ax; b.az = az; b.x = cx + az * mm; b.z = cz - ax * mm; }
      }
      if (b.lean && b.vx * b.lean.x + b.vz * b.lean.z > 0.15) { b.lean = null; b.to = Math.PI / 2; }      // drawn away from what it leant on, it goes on over
      b.tip += (b.to - b.tip) * Math.min(1, dt * 8);
      // Along the floor, in steps no longer than it is wide, so that it cannot jump a thin rail or a table leg.
      const n = Math.min(SUBS, 1 + Math.floor((Math.abs(b.vx) + Math.abs(b.vz)) * dt / (T.r * 0.7)));
      for (let i = 0; i < n; i++) { b.x += b.vx * dt / n; b.z += b.vz * dt / n; if (this._clear(b, this._shape(b, S))) this._bounce(b, S, knock); }
      const g = groundAt(this.plan, b.x, b.z, b.y + 0.15, 0.2);
      if (b.y <= g) {
        b.y = g;
        if (b.vy < -1.4) { b.vy *= -0.3; knock(-b.vy * 2, M > 2); } else b.vy = 0;
        const f = Math.exp(-(M > 2 ? 6.5 : Math.abs(b.tip) > 0.8 ? 4.2 : 3.2) * dt); b.vx *= f; b.vz *= f; b.av *= Math.exp(-3 * dt);
      }
      // other furniture: a chair sent into a chair sends that one on. Each by its footprint, as with the walls.
      this._shape(b, S);
      let pushed = false;
      for (const o of s.list) {
        if (o === b) continue;
        const far = S.reach + o.T.h + o.T.r;
        if (o.x - b.x > far || b.x - o.x > far || o.z - b.z > far || b.z - o.z > far || Math.abs(o.y - b.y) > 0.7) continue;
        this._shape(o, O);
        const rr = (S.rad + O.rad) * 0.86;
        segSeg(S.ax, S.az, S.ex, S.ez, O.ax, O.az, O.ex, O.ez, this._ss);
        let dx = this._ss.dx, dz = this._ss.dz;
        if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
        const d2 = dx * dx + dz * dz; if (d2 > rr * rr) continue;
        if (d2 < 1e-8) { dx = o.x - b.x || 0.01; dz = o.z - b.z; }
        const d = Math.sqrt(dx * dx + dz * dz) || 0.01, nx = dx / d, nz = dz / d, rel = (b.vx - o.vx) * nx + (b.vz - o.vz) * nz, share = M / (M + o.T.m), over = rr - Math.sqrt(d2);
        b.x -= nx * over * (1 - share); b.z -= nz * over * (1 - share); o.x += nx * over * share; o.z += nz * over * share; pushed = true;
        // (and if that one is up against a wall, it is this one that gives)
        if (this._clear(o, O)) { const back = -(this._out.x * nx + this._out.z * nz); if (back > 0) { b.x -= nx * back; b.z -= nz * back; } }
        if (rel > 0.25) {
          o.vx += nx * rel * share * 1.3; o.vz += nz * rel * share * 1.3; b.vx -= nx * rel * (1 - share) * 1.3; b.vz -= nz * rel * (1 - share) * 1.3;
          o.av += (Math.random() - 0.5) * 3 / o.T.m;
          if (rel * share > o.T.tip * 0.8 && Math.abs(o.to) < 0.1) { o.to = Math.PI / 2; o.ax = nz; o.az = -nx; }
          if (o.rest) this.knocked++;
          this._wake(o);
          if (rel > 1) knock(rel, false);
        } else if (o.rest) this._place(o);
        this._shape(b, S);
      }
      if (pushed && this._clear(b, S)) this._bounce(b, S, knock);
      b.up = (b.up || 0) + dt;
      if ((b.y <= g + 1e-4 && b.vy === 0 && Math.hypot(b.vx, b.vz) < 0.07 && Math.abs(b.to - b.tip) < 0.03) || b.up > SLEEP) this._rest(b, g);      // (or awake too long: it settles where it is)
      this._place(b);
    } }
    // too many on the move at once (a phone's share is less): the one that has been moving longest settles where it is
    while (this.awake > CAP) { let o = null; for (const s of this.setList) if (s.awake) for (const b of s.list) if (!b.rest && (!o || b.up > o.up)) o = b; if (!o) break; this._rest(o, groundAt(this.plan, o.x, o.z, o.y + 0.15, 0.2)); this._place(o); }
  }
  // Come to rest: at the floor under it, over as far as it was going, and out of any doorway or stair.
  _rest(b, g) {
    b.vx = b.vz = b.vy = 0; b.av = 0; b.y = g; if (!b.lean) b.to = Math.abs(b.to) > 0.8 ? Math.PI / 2 : b.to; b.tip = b.to; b.rest = true; b.up = 0; this.awake--; b.set.awake--; this._outOfDoorway(b);
  }
}

// The nearest points of two segments on the floor, a + s u and b + t v (s, t in [0, 1]): o.dx, o.dz from the first to the second.
function segSeg(ax, az, ux, uz, bx, bz, vx, vz, o) {
  const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x), rx = ax - bx, rz = az - bz, a = ux * ux + uz * uz, e = vx * vx + vz * vz, f = vx * rx + vz * rz;
  let s = 0, t = 0;
  if (a < 1e-8) t = e < 1e-8 ? 0 : cl(f / e);
  else {
    const c = ux * rx + uz * rz;
    if (e < 1e-8) s = cl(-c / a);
    else {
      const bb = ux * vx + uz * vz, den = a * e - bb * bb;
      s = den > 1e-8 ? cl((bb * f - c * e) / den) : 0; t = (bb * s + f) / e;
      if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((bb - c) / a); }
    }
  }
  o.dx = bx + vx * t - (ax + ux * s); o.dz = bz + vz * t - (az + uz * s);
}
