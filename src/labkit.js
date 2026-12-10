// The Laboratory's kit, besides its reaction rig (src/baserooms.js): science that works. The owner, 2026-12-09: "The
// labratory needs more science experiemnts that work, open the fridge, etc. it should have beakers on shelves you can knock
// over and they break and fize and sparkle and etc." (and, of the base's rooms, 2026-12-05: "you can combine two beakers to
// make an explosion"). So, worked by driving, as the rest of the base is:
//
//   the glass        low shelves along the walls, and a bench, of beakers, flasks, bottles and measuring cylinders, five
//                    colours of liquid. Drive into a shelf: everything on it rocks, and what is near where it was hit (more
//                    the harder, the high boards first) tips off the front and falls. What hits the floor breaks: shards
//                    of glass, a splash, a puddle glowing in its colour that fizzes up into foam, sparkles, and fades.
//   mixing           two colours spilled close together react: a bigger fizz, a pop, a puff of coloured smoke, a burst of
//                    sparks in both colours, and any robot within three metres is knocked out (as the rig's foam does)
//   the racks        rows of tall shelves standing free, glass on both faces: drive into one hard and it goes over away from
//                    you, onto the next in its row, and that one goes too: the last lies flat, the rest lean on the one
//                    after. The glass rides down with them, comes off as they go and breaks; a robot under one is flattened
//   the fridge       pull up to it and press the action button (or bump it): the door swings open, the light inside comes
//                    on, cold mist spills out over the floor: jars of specimens, a rack of samples, a wedge of green
//                    cheese, and a violet flask on the edge of a shelf that tips out and breaks. Shut again with the
//                    button, or by itself once the toy has gone off
//   the Tesla coil   drive into its hazard ring: it charges up, humming, and throws lightning at the toy and the floor
//                    round it for a couple of seconds, crackling; a chase robot inside the ring is shorted out
//   the Bunsen bench bump it: the burner lights, the flask over it boils, the cork pops and flies off, and it gushes
//                    sparks and foam; then it boils itself out and the flame goes out (and the glass on that bench is
//                    knocked about too)
//
// What stands still is src/labkitfit.js's (drawn and made solid with the rest of the room; its marks say where all this
// goes). The glassware is one instanced mesh a kind (and one for each kind's liquid); shards, foam, puddles and sparks are
// pools, one mesh each, drawn only while something is in them. Nothing ticks while the toy is away from the laboratory,
// unless something is still settling. Everything puts itself back once the toy has left the room (src/baserooms.js does
// the waiting), and on a new game. Reduce motion: no shaking, less rocking, the lightning steady, no flash.
//
// Built by src/baserooms.js (buildRooms), with the rest of the base's rooms. For tests: G.labkit (see the end of buildLabKit).

import * as THREE from 'three';
import * as TX from './textures.js';
import { feature } from './features.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ROOM = 'B-labA';
const TAU = Math.PI * 2;
const GRAV = 9.8;
// The liquids, brighter than white so they glow: blue, green, pink, amber, violet
const LIQ = [[0.15, 0.45, 1.5], [0.2, 1.3, 0.3], [1.4, 0.2, 0.85], [1.5, 0.75, 0.08], [0.7, 0.25, 1.5]].map(c => new THREE.Color(...c));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seeded = (x, z) => { let a = (Math.round(x * 100) * 73856093 ^ Math.round(z * 100) * 19349663) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const lathe = (pts, seg = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const up = (geo, y) => { geo.translate(0, y, 0); return geo; };
const foamCol = (c, k) => { const m = Math.max(c.r, c.g, c.b, 1e-3); return new THREE.Color(0.85, 0.85, 0.85).lerp(new THREE.Color(c.r / m, c.g / m, c.b / m), k); };
const hexOf = c => { const m = Math.max(c.r, c.g, c.b, 1e-3); return new THREE.Color(c.r / m, c.g / m, c.b / m).getHex(); };

// The glass, by kind: how wide (r) and tall (h) it is, its glass and its liquid (both stand on y = 0), how big a puddle it
// makes, and how often it is chosen.
const KINDS = {
  beaker: { r: 0.052, h: 0.125, pool: 0.19, odds: 0.34, glass: () => lathe([[0, 0], [0.048, 0], [0.048, 0.118], [0.054, 0.125]]), liquid: () => up(new THREE.CylinderGeometry(0.044, 0.044, 0.07, 12), 0.039) },
  flask: { r: 0.064, h: 0.18, pool: 0.22, odds: 0.3, glass: () => lathe([[0, 0], [0.062, 0], [0.064, 0.012], [0.022, 0.122], [0.017, 0.132], [0.017, 0.175], [0.022, 0.18]]), liquid: () => up(new THREE.CylinderGeometry(0.036, 0.058, 0.062, 12), 0.035) },
  bottle: { r: 0.046, h: 0.17, pool: 0.2, odds: 0.2, glass: () => lathe([[0, 0], [0.043, 0], [0.045, 0.012], [0.045, 0.1], [0.02, 0.126], [0.02, 0.152], [0.025, 0.158]]), liquid: () => up(new THREE.CylinderGeometry(0.04, 0.04, 0.085, 12), 0.047) },
  cylinder: { r: 0.038, h: 0.225, pool: 0.16, odds: 0.16, glass: () => lathe([[0, 0], [0.038, 0], [0.038, 0.01], [0.02, 0.013], [0.02, 0.222], [0.026, 0.226]], 12), liquid: () => up(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 10), 0.08) },
};
const KIND_LIST = Object.keys(KINDS);

// A sparkle: a bright core and a four-pointed glint
let _star = null;
function starTex() {
  if (_star) return _star;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'lighter';
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.4, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  for (const [w, h] of [[64, 3], [3, 64]]) { const l = g.createLinearGradient(32 - w / 2, 32 - h / 2, 32 + w / 2, 32 + h / 2); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, '#fff'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(32 - w / 2, 32 - h / 2, w, h); }
  _star = new THREE.CanvasTexture(c); return _star;
}

// A bubble's shading, for foam that is unlit and still looks round: light from above and to one side, a bright spot
let _bub = null;
function bubbleTex() {
  if (_bub) return _bub;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(24, 22, 2, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(0.25, '#f4f4f4'); r.addColorStop(0.75, '#b8b8b8'); r.addColorStop(1, '#8a8a8a');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  _bub = new THREE.CanvasTexture(c); _bub.colorSpace = THREE.SRGBColorSpace; return _bub;
}

// A pool of points, written each frame from what is alive in it (and not drawn at all while nothing is).
class Specks {
  constructor(parent, max, mat, alpha = false) {
    this.max = max; this.n = 0; this.alpha = alpha;
    this.P = new Float32Array(max * 3); this.C = new Float32Array(max * (alpha ? 4 : 3));
    this.q = [];      // live: { x, y, z, vx, vy, vz, age, life, r, g, b, grav, floor, tw, drag }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('color', new THREE.BufferAttribute(this.C, alpha ? 4 : 3).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(geo, mat); this.pts.frustumCulled = false; this.pts.visible = false; parent.add(this.pts);
  }
  add(x, y, z, vx, vy, vz, life, col, o = {}) {
    if (this.q.length >= this.max) return;
    this.q.push({ x, y, z, vx, vy, vz, age: 0, life, r: col.r, g: col.g, b: col.b, grav: o.grav || 0, floor: o.floor == null ? -1e9 : o.floor, tw: o.tw || 0, drag: o.drag || 0, a: o.a == null ? 1 : o.a });
  }
  tick(dt) {
    const q = this.q; if (!q.length && !this.n) return;
    let n = 0; const P = this.P, C = this.C;
    for (let i = q.length - 1; i >= 0; i--) {
      const e = q[i]; e.age += dt; if (e.age >= e.life) { q[i] = q[q.length - 1]; q.pop(); continue; }
      if (e.drag) { const d = Math.exp(-e.drag * dt); e.vx *= d; e.vz *= d; if (e.grav <= 0) e.vy *= d; }
      e.vy -= e.grav * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
      if (e.y < e.floor) { e.y = e.floor; e.vx *= 0.3; e.vz *= 0.3; e.vy = 0; }
      const t = e.age / e.life;
      P[n * 3] = e.x; P[n * 3 + 1] = e.y; P[n * 3 + 2] = e.z;
      if (this.alpha) { C[n * 4] = e.r; C[n * 4 + 1] = e.g; C[n * 4 + 2] = e.b; C[n * 4 + 3] = e.a * Math.min(1, t * 5) * (1 - t); }
      else { const f = (1 - t) * (1 - t) * (e.tw ? 0.55 + 0.45 * Math.sin(e.age * e.tw + i) : 1); C[n * 3] = e.r * f; C[n * 3 + 1] = e.g * f; C[n * 3 + 2] = e.b * f; }
      n++;
    }
    this.n = n; const g = this.pts.geometry; g.setDrawRange(0, n); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; this.pts.visible = n > 0;
  }
  clear() { this.q.length = 0; this.n = 0; this.pts.visible = false; }
}

// A pool of instances, written each frame from what is alive in it.
class Pool {
  constructor(parent, geo, mat, max) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.count = 0; this.mesh.visible = false; this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.setColorAt(0, new THREE.Color(1, 1, 1)); this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.max = max; this.q = []; this.m = new THREE.Matrix4(); this.c = new THREE.Color(); parent.add(this.mesh);
  }
  put(i, pos, quat, scl, col) { this.mesh.setMatrixAt(i, this.m.compose(pos, quat, scl)); this.mesh.setColorAt(i, col); }
  done(n) { this.mesh.count = n; this.mesh.visible = n > 0; if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; } }
}

// The action button at the fridge: a feature of its own, so main.js asks it as it asks the rest (src/features.js).
let LAB = null;
feature({ id: 'labkit', near(v, k) { return LAB ? LAB.near(v, k) : null; } });

export function buildLabKit(run, kit) {
  const k = run.k, plan = k.plan, room = plan.byId && plan.byId[ROOM]; if (!room) return [];
  const marks = (plan.marks || []).filter(m => m.room === ROOM);
  const shelfMarks = marks.filter(m => m.kind === 'labshelf'), fm = marks.find(m => m.kind === 'labfridge'), tm = marks.find(m => m.kind === 'tesla'), bm = marks.find(m => m.kind === 'bunsen');
  if (!shelfMarks.length && !fm && !tm && !bm) return [];
  const Y = room.y, calm = kit.calm, playing = kit.playing;
  const g = kit.group('lab kit', true);
  const toy = () => k.G.vehicle;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const add = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });

  // ---------------------------------------------------------------- materials
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd4f0ff, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, emissive: 0x2a4656, emissiveIntensity: 0.6 });
  const liquidM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shardM = new THREE.MeshStandardMaterial({ color: 0xe0f4ff, roughness: 0.08, metalness: 0.35, emissive: 0x3c5a6c, emissiveIntensity: 0.7, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const foamM = new THREE.MeshMatcapMaterial({ color: 0xffffff, matcap: bubbleTex() });      // (unlit, but round: the lab is dark, and lit foam was grey lumps)
  const puddleM = add(0xffffff, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  // ---------------------------------------------------------------- the effects' pools
  const sparkle = new Specks(g, 420, new THREE.PointsMaterial({ size: 0.075, map: starTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  const dots = new Specks(g, 420, new THREE.PointsMaterial({ size: 0.032, map: TX.radial(0, 1.0), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  const mistT = TX.radial(0, 1.3);
  const mist = new Specks(g, 90, new THREE.PointsMaterial({ size: 0.55, map: mistT, alphaMap: mistT, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }), true);
  const shardGeo = new THREE.TetrahedronGeometry(0.026); shardGeo.scale(1, 0.35, 1.4);
  const shards = new Pool(g, shardGeo, shardM, 160), foam = new Pool(g, new THREE.IcosahedronGeometry(1, 1), foamM, 260);
  const padGeo = new THREE.CircleGeometry(1, 24); padGeo.rotateX(-Math.PI / 2);
  const puddles = new Pool(g, padGeo, puddleM, 36); puddles.mesh.renderOrder = 1;
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); flash.visible = false; g.add(flash);
  const fizzes = [];      // { x, z, col, t, dur, rate, r, big, acc, sp }
  let flashT = 0, lastTink = -1, lastMix = -9, mixes = 0, busy = 0;
  const T = { room: ROOM, state: 'still', used: false };
  const now = () => run.t;

  // ---------------------------------------------------------------- the glass on the shelves
  const shelves = [], pieces = [], byKind = {};
  for (const n of KIND_LIST) byKind[n] = [];
  const addPiece = (S, kind, u, d, ty, ti, ci) => {
    const K = KINDS[kind], P = { kind, K, S, u, d, ty, ti, ci, col: LIQ[ci], yaw: Math.random() * TAU, state: 'home', wob: 0, ph: 0, t: 0, delay: 0, tilt: 0,
      home: new THREE.Vector3(S.bx + u * S.fz + d * S.fx, Y + ty, S.bz - u * S.fx + d * S.fz), p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), E: new THREE.Vector3() };
    P.ii = byKind[kind].length; byKind[kind].push(P); pieces.push(P); S.pieces.push(P); return P;
  };
  for (const m of shelfMarks) {
    const S = { bx: m.x, bz: m.z, fx: m.fx, fz: m.fz, w: m.w, d: m.d, bench: !!m.bench, cool: 0, pieces: [], ax: new THREE.Vector3(m.fz, 0, -m.fx) };
    const rnd = seeded(m.x, m.z);
    m.tiers.forEach((ty, ti) => {
      let u = m.u0, last = -1;
      for (let n = 0; n < 20; n++) {
        let x = rnd(), kind = KIND_LIST[0]; for (const kk of KIND_LIST) { x -= KINDS[kk].odds; if (x <= 0) { kind = kk; break; } }
        const K = KINDS[kind]; if (u + 2 * K.r > m.u1) break;
        if (rnd() < 0.1) { u += 0.09; continue; }
        let ci = Math.floor(rnd() * LIQ.length); if (ci === last) ci = (ci + 1 + Math.floor(rnd() * 3)) % LIQ.length; last = ci;
        addPiece(S, kind, u + K.r, m.d - K.r - 0.03 - rnd() * 0.03, ty, ti, ci);
        u += 2 * K.r + 0.018 + rnd() * 0.05;
      }
    });
    shelves.push(S);
  }
  // The racks: tall shelves standing free in rows, glass on both faces (the owner, 2026-12-09: "The lab should have rows of
  // shelves you can knock over"). Bumped, the glass on the face you hit rocks, as a shelf's does; driven into hard, the rack
  // goes over away from you, onto the next in its row, which goes over in its turn: the last lies flat, the rest lean on the
  // one after. What is on them rides down with them and comes off as they go, and breaks.
  const racks = [];
  const nextOf = R => { const j = R.i + R.dir; return R.row && j >= 0 && j < R.row.length ? R.row[j] : null; };
  const gapTo = (R, Q) => Math.abs(Q.s - R.s) - (R.D + Q.D) / 2;
  // How far over it goes, the way it is going: leaning on the next one in its row (on its top, once that one is down), or
  // flat; towards a wall, it comes to lean on what stands along it, not through it.
  const endOf = R => {
    const N = nextOf(R); if (N) return Math.acos(Math.min(0.99, N.D / R.H));
    const hx = R.cx + R.dir * R.nx * R.D / 2, hz = R.cz + R.dir * R.nz * R.D / 2, ex = R.dir * R.nx, ez = R.dir * R.nz;
    const far = ex > 0.5 ? room.x1 - hx : ex < -0.5 ? hx - room.x0 : ez > 0.5 ? room.z1 - hz : hz - room.z0;
    return far - 0.5 < R.H ? Math.asin(Math.max(0.3, Math.min(1, (far - 0.5) / R.H))) : Math.PI / 2;
  };
  {
    const lit = (c, e, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, ...o });      // (lit a little from within, as the base's other moving things are: src/baserooms.js std)
    const steelM = lit(0xaab3ba, 0.3, { metalness: 0.15, roughness: 0.5 }), boardM = lit(0xd8dde0, 0.35, { metalness: 0.1, roughness: 0.55 }), backM = lit(0xeef0ec, 0.45, { roughness: 0.85 });      // (not shiny: there is nothing in the lab for steel to show, and shiny came out black)      // (not shiny: there is nothing in the lab for steel to show, and shiny came out black)
    for (const m of marks.filter(q => q.kind === 'labrack')) {
      const W = m.w, D = m.d, H = m.h, nx = m.fx, nz = m.fz, ux = nz, uz = -nx, cx = m.x, cz = m.z;
      // its body, in its own frame (x along it, z out of its front, y up; the middle of its foot at the origin)
      const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
      const frame = [], boards = [];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) frame.push(box(0.04, H - 0.004, 0.04, sx * (W / 2 - 0.02), (H - 0.004) / 2, sz * (D / 2 - 0.02)));      // (their tops 4 mm under the top board's)
      for (const y of m.tiers) { boards.push(box(W - 0.008, 0.024, D - 0.008, 0, y - 0.012, 0)); frame.push(box(W, 0.03, 0.012, 0, y - 0.02, D / 2 - 0.006), box(W, 0.03, 0.012, 0, y - 0.02, -D / 2 + 0.006)); }
      boards.push(box(W - 0.008, 0.03, D, 0, H - 0.015, 0));      // (the boards 4 mm in from the posts' and the rails' outer faces: in one plane, the white and the steel flickered)
      const pivot = new THREE.Group(); pivot.position.set(cx, Y, cz); pivot.rotation.y = Math.atan2(nx, nz); g.add(pivot);
      const hinge = new THREE.Group(), body = new THREE.Group(); pivot.add(hinge); hinge.add(body);
      body.add(new THREE.Mesh(mergeGeometries(frame), steelM), new THREE.Mesh(mergeGeometries(boards), boardM), new THREE.Mesh(box(W - 0.08, H - 0.14, 0.012, 0, 0.07 + (H - 0.14) / 2, 0), backM));
      const hw = (Math.abs(ux) * W + Math.abs(nx) * D) / 2, hd = (Math.abs(uz) * W + Math.abs(nz) * D) / 2;
      const ob = { x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y0: Y, y1: Y + H, gate: { off: false }, domino: true };
      plan.obstacles.push(ob);
      const R = { cx, cz, nx, nz, ux, uz, W, D, H, pivot, hinge, body, ob, lies: {}, a: 0, w: 0, dir: 0, state: 'up', end: Math.PI / 2, faces: [], pieces: [], row: null, i: 0 };
      // its glass, on both faces, as a shelf's is laid out
      for (const sd of [1, -1]) {
        const S = { bx: cx, bz: cz, fx: sd * nx, fz: sd * nz, w: W, d: D / 2, rack: R, cool: 0, pieces: [], ax: new THREE.Vector3(sd * nz, 0, -sd * nx) };
        const rnd = seeded(cx + sd * 0.37, cz - sd * 0.21);
        m.tiers.forEach((ty, ti) => {
          let u = -W / 2 + 0.07, last = -1;
          for (let n = 0; n < 24; n++) {
            let x = rnd(), kind = KIND_LIST[0]; for (const kk of KIND_LIST) { x -= KINDS[kk].odds; if (x <= 0) { kind = kk; break; } }
            const K = KINDS[kind]; if (u + 2 * K.r > W / 2 - 0.07) break;
            if (ty + K.h > (m.tiers[ti + 1] || H) - 0.03) { u += 0.06; continue; }      // (it has to fit under the board above)
            if (rnd() < 0.12) { u += 0.09; continue; }
            let ci = Math.floor(rnd() * LIQ.length); if (ci === last) ci = (ci + 1 + Math.floor(rnd() * 3)) % LIQ.length; last = ci;
            const P = addPiece(S, kind, u + K.r, D / 2 - K.r - 0.03 - rnd() * 0.05, ty, ti, ci);
            const dx = P.home.x - cx, dz = P.home.z - cz;
            P.loc = new THREE.Vector3(dx * ux + dz * uz, ty, dx * nx + dz * nz); P.rel = 0.3 + rnd() * 0.55 - ti * 0.04; R.pieces.push(P);
            u += 2 * K.r + 0.02 + rnd() * 0.05;
          }
        });
        shelves.push(S); R.faces.push(S);
      }
      racks.push(R);
    }
    // the rows: racks one behind the other, facing the same way, side by side along their fronts
    for (const R of racks) {
      if (R.row) continue;
      const row = racks.filter(Q => Math.abs(Q.nx - R.nx) < 0.01 && Math.abs(Q.nz - R.nz) < 0.01 && Math.abs((Q.cx - R.cx) * R.ux + (Q.cz - R.cz) * R.uz) < 0.3);
      row.sort((A, B) => ((A.cx - R.cx) * R.nx + (A.cz - R.cz) * R.nz) - ((B.cx - R.cx) * R.nx + (B.cz - R.cz) * R.nz));
      row.forEach((Q, i) => { Q.row = row; Q.i = i; Q.s = (Q.cx - row[0].cx) * R.nx + (Q.cz - row[0].cz) * R.nz; });
    }
    // Where each comes to rest, going over either way, and the floor it takes there: worked out now, so that the solid it
    // will be lying there is in the plan from the start (switched on as it comes down), where it is filed by where it is.
    for (const R of racks) for (const dir of [1, -1]) {
      R.dir = dir; const end = endOf(R);
      const d0 = dir * R.D / 2, d1 = dir * (R.D / 2 + R.H * Math.sin(end)), hu = R.W / 2;
      const xs = [d0 * R.nx + hu * R.ux, d0 * R.nx - hu * R.ux, d1 * R.nx + hu * R.ux, d1 * R.nx - hu * R.ux].map(v => R.cx + v), zs = [d0 * R.nz + hu * R.uz, d0 * R.nz - hu * R.uz, d1 * R.nz + hu * R.uz, d1 * R.nz - hu * R.uz].map(v => R.cz + v);
      const lie = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0: Y, y1: Y + R.D, gate: { off: true }, domino: true };
      plan.obstacles.push(lie); R.lies[dir] = { ob: lie, end };
    }
    for (const R of racks) R.dir = 0;
  }
  // the fridge's own: a violet flask on the edge of its lower shelf, that tips out when the door opens
  let fridgeFlask = null, FR = null;
  if (fm) {
    FR = { bx: fm.x - fm.fx * fm.d, bz: fm.z - fm.fz * fm.d, fx: fm.fx, fz: fm.fz, w: fm.w, d: fm.d, fridge: true, pieces: [], ax: new THREE.Vector3(fm.fz, 0, -fm.fx) };
    fridgeFlask = addPiece(FR, 'flask', -fm.w / 2 + 0.17, fm.d - 0.09, fm.shelves[1], 2, 4);
  }
  // one instanced mesh a kind, and one for its liquid
  const meshes = {};
  for (const n of KIND_LIST) {
    const list = byKind[n]; if (!list.length) continue;
    const gl = new THREE.InstancedMesh(KINDS[n].glass(), glassM, list.length), lq = new THREE.InstancedMesh(KINDS[n].liquid(), liquidM, list.length);
    gl.renderOrder = 3; gl.frustumCulled = false; lq.frustumCulled = false;      // (they fall far from where they stood)
    for (const P of list) lq.setColorAt(P.ii, P.col);
    g.add(lq, gl); meshes[n] = { gl, lq, dirty: true };
  }
  const place = P => {
    const M = meshes[P.kind]; if (!M) return;
    if (P.state === 'gone') { M.gl.setMatrixAt(P.ii, ZERO); M.lq.setMatrixAt(P.ii, ZERO); }
    else { _m.compose(P.p, P.q, _s.set(1, 1, 1)); M.gl.setMatrixAt(P.ii, _m); M.lq.setMatrixAt(P.ii, _m); }
    M.dirty = true;
  };
  const yawQ = P => _q2.setFromAxisAngle(UP, P.yaw);
  const home = P => { P.state = 'home'; P.wob = 0; P.delay = 0; P.tilt = 0; P.p.copy(P.home); P.q.copy(yawQ(P)); place(P); };
  for (const P of pieces) home(P);
  const active = [];
  const wake = P => { if (!P.on) { P.on = true; active.push(P); } };

  // The toy into a shelf: everything on it rocks; what is near the knock (more the harder, the top boards first) goes over.
  const knock = (S, uHit, s) => {
    const kick = clamp(s / 3.2, 0.2, 1.3); let fell = 0, best = null, bd = 1e9;
    for (const P of S.pieces) {
      if (P.state !== 'home' && P.state !== 'rock') continue;
      const near = Math.max(0, 1 - Math.abs(P.u - uHit) / (0.5 + kick * 0.9));
      const left = P.state === 'rock' ? P.wob * Math.exp(-P.t * 3.2) : 0;
      P.wob = Math.max(left, (0.05 + 0.2 * kick * (0.3 + near)) * (calm() ? 0.5 : 1)); P.t = 0; P.ph = Math.random() * TAU;
      if (P.state === 'home') P.state = 'rock';
      wake(P);
      if (!P.delay && Math.random() < kick * (0.15 + 0.85 * near * near) * (0.55 + 0.25 * P.ti)) { P.delay = 0.1 + Math.random() * (0.2 + 0.4 * (1 - near)); fell++; }
      const dd = Math.abs(P.u - uHit) - P.ti * 0.2; if (!P.delay && dd < bd) { bd = dd; best = P; }
    }
    if (!fell && s > 0.9 && best) best.delay = 0.15;      // (a real knock always brings one down)
    T.used = true;
    const sy = k.synth; if (sy) { sy.noise(0.22, { vol: 0.03 + 0.02 * kick, lp: 2600 }); for (let i = 0; i < 4 + kick * 4; i++) sy.note(1800 + Math.random() * 2200, 0.06 + Math.random() * 0.08, { type: 'triangle', vol: 0.006 + 0.004 * kick, at: i * 0.035 + Math.random() * 0.03 }); }
    if (S.bench && bun) bun.light();
  };
  const tipOff = P => {
    P.state = 'tip'; P.t = 0; P.tilt = 0; P.vf = 0.35 + Math.random() * 0.5; P.rate = 5 + Math.random() * 4; P.side = (Math.random() - 0.5) * 0.4;
    P.E.set(P.home.x + P.S.fx * P.K.r, P.home.y, P.home.z + P.S.fz * P.K.r);      // (it tips over its front edge)
  };
  // The glass hits the floor: shards, a splash, a glowing puddle that fizzes, sparkles; and two colours close together react.
  const smash = (P, x, z) => {
    P.state = 'gone'; place(P); busy = 9;
    const col = P.col, n = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 0.5 + Math.random() * 1.6; shards.q.push({ p: new THREE.Vector3(x, Y + 0.03, z), v: new THREE.Vector3(Math.cos(a) * sp, 0.6 + Math.random() * 1.4, Math.sin(a) * sp), q: new THREE.Quaternion().setFromAxisAngle(_v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), Math.random() * TAU), w: new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20), s: 0.6 + Math.random() * 0.9, age: 0, life: 10 + Math.random() * 4, rest: false }); }
    while (shards.q.length > shards.max) shards.q.shift();
    for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = 0.6 + Math.random() * 1.8; dots.add(x, Y + 0.04, z, Math.cos(a) * sp, 0.8 + Math.random() * 1.8, Math.sin(a) * sp, 0.5 + Math.random() * 0.4, col, { grav: GRAV, floor: Y + 0.01 }); }
    for (let i = 0; i < (calm() ? 6 : 14); i++) { const a = Math.random() * TAU, r = Math.random() * 0.25; sparkle.add(x + Math.cos(a) * r, Y + 0.03 + Math.random() * 0.1, z + Math.sin(a) * r, 0, 0.2 + Math.random() * 0.4, 0, 0.6 + Math.random() * 0.9, col, { tw: 18 + Math.random() * 10 }); }
    const pd = { x, z, r: P.K.pool * (0.8 + Math.random() * 0.4), col: col.clone(), to: null, ci: P.ci, age: 0, life: 16 + Math.random() * 4, mixed: false };
    puddles.q.push(pd); while (puddles.q.length > puddles.max) puddles.q.shift();
    fizzes.push({ x, z, col, t: 0, dur: 3.2, rate: 16, r: pd.r * 0.75, big: 1, acc: 0 });
    const t = now(), sy = k.synth;
    if (sy && t - lastTink > 0.06) {
      lastTink = t; sy.noise(0.16, { vol: 0.05, lp: 7500 });
      for (let i = 0; i < 6; i++) sy.note(2600 + Math.random() * 2600, 0.1 + Math.random() * 0.3, { type: 'sine', vol: 0.012, at: i * 0.022 + Math.random() * 0.02 });
      sy.noise(1.6, { vol: 0.016, lp: 6500, at: 0.12 });      // and it fizzes
    }
    // mixing: another colour's fresh puddle close by
    for (const Q of puddles.q) {
      if (Q === pd || Q.mixed || Q.ci === pd.ci || Q.age > 9 || Math.hypot(Q.x - x, Q.z - z) > Q.r + pd.r + 0.3) continue;
      react(Q, pd); break;
    }
  };
  const react = (A, B) => {
    A.mixed = B.mixed = true;
    const x = (A.x + B.x) / 2, z = (A.z + B.z) / 2, mix = A.col.clone().add(B.col).multiplyScalar(0.62);
    A.to = mix; B.to = mix;
    if (now() - lastMix < 0.6) { fizzes.push({ x, z, col: mix, t: 0, dur: 2.5, rate: 14, r: 0.3, big: 1.2, acc: 0 }); return; }      // (a shelf-load at once: one big one, the rest join in)
    lastMix = now(); mixes++;
    fizzes.push({ x, z, col: mix, t: 0, dur: 4.5, rate: 45, r: 0.45, big: 1.6, acc: 0 });
    for (const c of [A.col, B.col, mix]) for (let i = 0; i < (calm() ? 10 : 26); i++) { const a = Math.random() * TAU, sp = 0.6 + Math.random() * 2.2; sparkle.add(x, Y + 0.08, z, Math.cos(a) * sp, 1.2 + Math.random() * 2.8, Math.sin(a) * sp, 0.8 + Math.random() * 0.8, c, { grav: 3, tw: 20, drag: 1.5 }); }
    for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, sp = 0.4 + Math.random() * 1.6; dots.add(x, Y + 0.05, z, Math.cos(a) * sp, 2 + Math.random() * 3, Math.sin(a) * sp, 0.9, i % 2 ? A.col : B.col, { grav: GRAV, floor: Y + 0.01 }); }
    for (let i = 0; i < 6; i++) run._puff(x + (Math.random() - 0.5) * 0.6, Y + 0.3 + Math.random() * 0.6, z + (Math.random() - 0.5) * 0.6, 1.0 + Math.random() * 0.6, hexOf(i % 3 === 0 ? A.col : i % 3 === 1 ? B.col : mix));
    if (!calm()) { flash.visible = true; flashT = 0.3; flash.position.set(x, Y + 0.3, z); flash.material.color.copy(mix).multiplyScalar(0.6); }
    run._shake(0.14, 0.5);
    const sy = k.synth; if (sy) { sy.note(120, 0.45, { type: 'sawtooth', vol: 0.05, to: 38 }); sy.noise(0.5, { vol: 0.1, lp: 900 }); sy.noise(2.4, { vol: 0.03, lp: 5200, at: 0.12 }); for (const [f, at] of [[1046, 0.15], [1318, 0.22], [1568, 0.29], [2093, 0.36]]) sy.note(f, 0.4, { type: 'triangle', vol: 0.012, at }); }
    kit.robots(x, Y, z, 3, c => run._down(c, k, 'foam'));
    busy = 9;
  };
  const tickGlass = dt => {
    for (let i = active.length - 1; i >= 0; i--) {
      const P = active[i], S = P.S;
      if (P.state === 'rock') {
        P.t += dt; const a = P.wob * Math.exp(-P.t * 3.2);
        P.p.copy(P.home); P.q.setFromAxisAngle(S.ax, Math.sin(P.t * 26 + P.ph) * a).multiply(yawQ(P)); place(P);
        if (P.delay && P.t >= P.delay) tipOff(P);
        else if (a < 0.004 && !P.delay) { home(P); P.on = false; active.splice(i, 1); }
      } else if (P.state === 'tip') {      // over its front edge, sliding off as it goes
        P.t += dt; P.tilt = Math.min(1.2, P.tilt + P.rate * dt * (0.4 + P.tilt)); P.E.x += S.fx * P.vf * dt; P.E.z += S.fz * P.vf * dt;
        _q.setFromAxisAngle(S.ax, P.tilt); P.q.copy(_q).multiply(yawQ(P));
        _v.set(-S.fx * P.K.r, 0, -S.fz * P.K.r).applyQuaternion(_q); P.p.copy(P.E).add(_v); place(P);
        const dOut = (P.E.x - S.bx) * S.fx + (P.E.z - S.bz) * S.fz;
        if (dOut > S.d + 0.01 || P.tilt >= 1.2) { P.state = 'fall'; P.v.set(S.fx * (P.vf + 0.3) + S.fz * P.side, 0.15, S.fz * (P.vf + 0.3) - S.fx * P.side); P.w.copy(S.ax).multiplyScalar(P.rate * (0.8 + Math.random() * 0.6)); P.w.y += (Math.random() - 0.5) * 4; }
      } else if (P.state === 'fall') {
        P.v.y -= GRAV * dt; P.p.addScaledVector(P.v, dt);
        const wl = P.w.length(); if (wl > 1e-4) { _q.setFromAxisAngle(_v.copy(P.w).divideScalar(wl), wl * dt); P.q.premultiply(_q); }
        _v.set(0, 1, 0).applyQuaternion(P.q); const h2 = P.K.h / 2, cy = P.p.y + _v.y * h2, ext = Math.abs(_v.y) * h2 + P.K.r * Math.sqrt(Math.max(0, 1 - _v.y * _v.y));
        if (cy - ext <= Y + 0.005) { smash(P, P.p.x + _v.x * h2, P.p.z + _v.z * h2); P.on = false; active.splice(i, 1); }
        else place(P);
      } else { P.on = false; active.splice(i, 1); }
    }
    for (const n in meshes) { const M = meshes[n]; if (M.dirty) { M.dirty = false; M.gl.instanceMatrix.needsUpdate = true; M.lq.instanceMatrix.needsUpdate = true; } }
  };
  // ---------------------------------------------------------------- the racks going over
  const _rq = new THREE.Quaternion(), _rp = new THREE.Vector3();
  const topple = (R, dir, push = 0.7) => {
    if (R.state !== 'up') return;
    R.state = 'fall'; R.dir = dir || 1; R.w = push; T.used = true; busy = 9;
    R.hinge.position.z = R.dir * R.D / 2; R.body.position.z = -R.dir * R.D / 2;
    // where it ends: flat, or leaning on the next one down the row (once that one is down, on its top)
    const N = nextOf(R); R.end = R.lies[R.dir].end;
    R.touch = N ? Math.asin(Math.min(0.99, Math.max(0.05, gapTo(R, N)) / R.H)) : 9;
    for (const P of R.pieces) if (P.state === 'home' || P.state === 'rock') { P.state = 'ride'; P.prev = P.p.clone(); }
    const sy = k.synth; if (sy) { sy.noise(0.5, { vol: 0.03, lp: 900 }); sy.note(70, 0.5, { type: 'sawtooth', vol: 0.012, to: 55 }); for (let i = 0; i < 6; i++) sy.note(1600 + Math.random() * 2400, 0.08, { type: 'triangle', vol: 0.006, at: i * 0.05 }); }
  };
  const tickRacks = dt => {
    for (const R of racks) {
      if (R.state !== 'fall') continue;
      const N = nextOf(R);
      let lim = R.end;
      if (N && N.state === 'up' && R.a >= R.touch) topple(N, R.dir, R.w * 0.8 + 0.4);      // (it catches the next one, and that one goes)
      if (N && N.state !== 'up' && N.dir === R.dir) lim = Math.min(lim, N.a + R.touch);      // (and cannot go through it on the way down)
      else if (N && N.state === 'up') lim = Math.min(lim, R.touch);
      R.w += dt * (2.2 + 9 * Math.sin(R.a)); R.a = Math.min(lim, R.a + R.w * dt);
      if (R.a >= lim) R.w = Math.min(R.w, 0.4);
      R.hinge.rotation.x = R.dir * R.a;
      if (R.a > 0.75 && !R.ob.gate.off) {      // (solid where it stood until it is well over: the toy that knocked it stops against it, and does not drive on through it)
        // and from then, where it is coming down: across the floor from its foot, low, for the toy and the robots
        R.ob.gate.off = true; R.lies[R.dir].ob.gate.off = false;
      }
      R.body.updateMatrixWorld(true); R.body.getWorldQuaternion(_rq);
      for (const P of R.pieces) {
        if (P.state !== 'ride') continue;
        P.prev.copy(P.p); P.p.copy(P.loc).applyMatrix4(R.body.matrixWorld);
        P.q.copy(_rq).multiply(_q2.setFromAxisAngle(UP, P.yaw - R.pivot.rotation.y)); place(P);
        if (R.a >= P.rel) {      // off it comes, as fast as it was going
          P.state = 'fall'; P.v.copy(P.p).sub(P.prev).divideScalar(Math.max(dt, 1e-3)); P.v.x += (Math.random() - 0.5) * 0.5; P.v.z += (Math.random() - 0.5) * 0.5;
          P.w.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 9); wake(P);
        }
      }
      if (R.a >= R.end - 1e-3 && (!N || N.state === 'down' || R.end >= Math.PI / 2 - 1e-3)) {
        R.state = 'down'; R.w = 0;
        const s0 = R.D / 2, s1 = R.D / 2 + R.H * Math.sin(R.a);
        const mx = R.cx + R.dir * R.nx * (s0 + s1) / 2, mz = R.cz + R.dir * R.nz * (s0 + s1) / 2;
        kit.robots(mx, Y, mz, 1.2, c => run._down(c, k, 'domino'));
        const sy = k.synth; if (sy) { sy.noise(0.45, { vol: R.end >= Math.PI / 2 - 1e-3 ? 0.08 : 0.05, lp: 650 }); sy.note(110, 0.3, { type: 'square', vol: 0.02, to: 60 }); }
        run._puff(mx, Y + 0.25, mz, 1.1, 0x8a8680); if (R.end >= Math.PI / 2 - 1e-3) run._shake(0.1, 0.35);
        for (const P of R.pieces) if (P.state === 'ride') { P.state = 'fall'; P.v.set(0, 0.2, 0); P.w.set(3, 0, 3); wake(P); }      // (whatever was still on it)
      }
    }
  };
  const rackHits = () => {
    const v = toy(); if (!v || !playing() || !racks.length) return;
    const p = k.pos, s = v.bump || 0; if (s < 1.1 || Math.abs(p.y - Y) > 0.8) return;
    for (const R of racks) {
      if (R.state !== 'up' || p.x < R.ob.x0 - 0.35 || p.x > R.ob.x1 + 0.35 || p.z < R.ob.z0 - 0.35 || p.z > R.ob.z1 + 0.35) continue;
      const away = (R.cx - p.x) * R.nx + (R.cz - p.z) * R.nz;
      topple(R, away >= 0 ? 1 : -1, 0.5 + s * 0.25); break;
    }
  };
  const tickBits = dt => {
    // shards: fly, land, slide to a stop, lie, and go
    let n = 0;
    for (let i = shards.q.length - 1; i >= 0; i--) {
      const s = shards.q[i]; s.age += dt; if (s.age >= s.life) { shards.q.splice(i, 1); continue; }
      if (!s.rest) {
        s.v.y -= GRAV * dt; s.p.addScaledVector(s.v, dt); const wl = s.w.length(); if (wl > 1e-3) s.q.premultiply(_q.setFromAxisAngle(_v.copy(s.w).divideScalar(wl), wl * dt));
        if (s.p.y < Y + 0.006) { s.p.y = Y + 0.006; if (Math.abs(s.v.y) < 0.6) { s.rest = true; s.q.setFromAxisAngle(UP, Math.random() * TAU); } else { s.v.set(s.v.x * 0.4, -s.v.y * 0.25, s.v.z * 0.4); s.w.multiplyScalar(0.5); } }
      }
      const f = Math.min(1, (s.life - s.age) / 1.0);
      shards.put(n++, s.p, s.q, _s.setScalar(s.s * f), _c.setRGB(1, 1, 1));
    }
    shards.done(n);
    // fizz: foam bubbling up on the spill, and sparkles off it
    for (let i = fizzes.length - 1; i >= 0; i--) {
      const F = fizzes[i]; F.t += dt; if (F.t >= F.dur) { fizzes.splice(i, 1); continue; }
      F.acc += F.rate * dt * (1 - 0.6 * F.t / F.dur);
      while (F.acc >= 1) {
        F.acc -= 1; if (foam.q.length >= foam.max) break;
        const a = Math.random() * TAU, r = F.r * Math.sqrt(Math.random()), s = (0.012 + Math.random() * 0.026) * F.big * (1 - 0.4 * F.t / F.dur);
        foam.q.push({ x: F.x + Math.cos(a) * r, y: Y + s * 0.4 + Math.random() * 0.03 * F.big, z: F.z + Math.sin(a) * r, vy: 0.015 + Math.random() * 0.05 * F.big, s, age: 0, life: 0.6 + Math.random() * 1.1, col: foamCol(F.col, 0.45) });
      }
      if (Math.random() < dt * 9 * F.big) { const a = Math.random() * TAU, r = F.r * Math.sqrt(Math.random()); sparkle.add(F.x + Math.cos(a) * r, Y + 0.03, F.z + Math.sin(a) * r, 0, 0.15 + Math.random() * 0.35, 0, 0.5 + Math.random() * 0.8, F.col, { tw: 22 }); }
    }
    n = 0;
    for (let i = foam.q.length - 1; i >= 0; i--) {
      const b = foam.q[i]; b.age += dt; if (b.age >= b.life) { foam.q[i] = foam.q[foam.q.length - 1]; foam.q.pop(); continue; }
      b.y += b.vy * dt; if (b.v) { b.v.y -= GRAV * dt; b.x += b.v.x * dt; b.y += b.v.y * dt; b.z += b.v.z * dt; if (b.y < Y + b.s * 0.4) { b.y = Y + b.s * 0.4; b.v.set(0, 0, 0); } }
      const e = b.age < 0.18 ? b.age / 0.18 : b.age > b.life - 0.12 ? (b.life - b.age) / 0.12 : 1;
      foam.put(n++, _v.set(b.x, b.y, b.z), _q.identity(), _s.setScalar(Math.max(1e-4, b.s * e * (1 + 0.08 * Math.sin(b.age * 23)))), b.col);
    }
    foam.done(n);
    // puddles: spread, glow, take the colour of a reaction, fade
    n = 0;
    for (let i = puddles.q.length - 1; i >= 0; i--) {
      const p = puddles.q[i]; p.age += dt; if (p.age >= p.life) { puddles.q.splice(i, 1); continue; }
      if (p.to) p.col.lerp(p.to, Math.min(1, dt * 1.5));
      const grow = 1 - Math.exp(-p.age * 7), fade = Math.min(1, (p.life - p.age) / 5) * (0.55 + 0.45 * Math.exp(-p.age * 0.6));
      puddles.put(n++, _v.set(p.x, Y + 0.004 + i * 0.0006, p.z), _q.identity(), _s.set(p.r * grow, 1, p.r * grow * 0.85), _c.copy(p.col).multiplyScalar(0.2 * fade));
    }
    puddles.done(n);
    if (flashT > 0) { flashT -= dt; const e = Math.max(0, flashT / 0.3); flash.material.opacity = e; flash.scale.setScalar(2.4 * (1.3 - e)); if (flashT <= 0) flash.visible = false; }
    sparkle.tick(dt); dots.tick(dt); mist.tick(dt);
  };

  // ---------------------------------------------------------------- the fridge
  let fr = null;
  if (fm) {
    const fx = fm.fx, fz = fm.fz, ux = fz, uz = -fx, w = fm.w, H = fm.h, D = fm.d, t = fm.t, yaw = Math.atan2(fx, fz);
    const bx = fm.x - fx * D, bz = fm.z - fz * D;      // the middle of its back
    const at = (u, d) => [bx + u * ux + d * fx, bz + u * uz + d * fz];
    // the door: hinged on its +u side, white, a long handle, a yellow sticker
    const vc = (geo, hex, x, y, z) => { geo.translate(x, y, z); const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo.index ? geo.toNonIndexed() : geo; };
    const doorGeo = mergeGeometries([vc(new THREE.BoxGeometry(w, H - 0.11, 0.05), 0xe8ebe8, -w / 2, 0.11 + (H - 0.11) / 2, 0.025), vc(new THREE.BoxGeometry(0.03, 0.42, 0.035), 0x8a9098, -w + 0.07, 0.95, 0.07), vc(new THREE.BoxGeometry(w - 0.06, 0.04, 0.012), 0x9aa3a8, -w / 2, 0.13, 0.002), vc(new THREE.BoxGeometry(0.15, 0.15, 0.004), 0xd8a418, -w / 2 + 0.05, 1.25, 0.052), vc(new THREE.BoxGeometry(0.09, 0.02, 0.003), 0x19191b, -w / 2 + 0.05, 1.25, 0.055)]);
    const door = new THREE.Mesh(doorGeo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x9a9e9c, emissiveIntensity: 0.55 }));
    const hinge = new THREE.Group(); { const [hx, hz] = at(w / 2, D); hinge.position.set(hx, Y, hz); } hinge.rotation.y = yaw; hinge.add(door); g.add(hinge);
    // inside: the back lit up, a bulb, the light on the floor, and what is kept in it (one mesh, lit or not by its colour)
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * t - 0.01, H - 0.14 - t - 0.01), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.8, 0.9) }));
    { const [x, z] = at(0, t + 0.008); back.position.set(x, Y + 0.14 + (H - 0.14 - t) / 2, z); back.rotation.y = yaw; }
    const bulb = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.8, 0.95, 1.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    { const [x, z] = at(0, D - 0.12); bulb.position.set(x, Y + H - t - 0.06, z); bulb.scale.setScalar(0.5); }
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.5, 1.1), add(new THREE.Color(0.22, 0.32, 0.42), { map: TX.radial(0, 1.0) }));
    { const [x, z] = at(0, D + 0.5); spill.position.set(x, Y + 0.005, z); spill.rotation.order = 'YXZ'; spill.rotation.set(-Math.PI / 2, yaw, 0); }
    const parts = [], P3 = (geo, hex, u, y, d) => { const [x, z] = at(u, d); geo.rotateY(yaw); parts.push(vc(geo, hex, x, Y + y, z)); };
    // the top shelf: three specimen jars (one with an eye in it, looking out)
    const sh = fm.shelves;
    [[-0.2, 0x3fbf6a], [0, 0x9fd0e0], [0.2, 0xc06fd0]].forEach(([u, c], i) => {
      P3(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 12), c, u, sh[3] + 0.1, D * 0.55); P3(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), 0x30353a, u, sh[3] + 0.215, D * 0.55);
      if (i === 1) { P3(new THREE.SphereGeometry(0.05, 12, 8), 0xf4f2ea, u, sh[3] + 0.1, D * 0.55 + 0.03); P3(new THREE.SphereGeometry(0.022, 10, 6), 0x2a6ad0, u, sh[3] + 0.1, D * 0.55 + 0.072); P3(new THREE.SphereGeometry(0.011, 8, 5), 0x08080a, u, sh[3] + 0.1, D * 0.55 + 0.088); }
      else P3(new THREE.DodecahedronGeometry(0.045, 0), i ? 0x6a3a50 : 0x3a5a2a, u, sh[3] + 0.09, D * 0.55);
    });
    // the middle: a rack of sample tubes
    P3(new THREE.BoxGeometry(0.42, 0.05, 0.12), 0xe0e4e8, 0, sh[2] + 0.025, D * 0.6);
    for (let i = 0; i < 7; i++) { const c = LIQ[i % LIQ.length]; P3(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), new THREE.Color(c.r / 2, c.g / 2, c.b / 2).getHex(), -0.18 + i * 0.06, sh[2] + 0.07, D * 0.6); }
    // the lower shelf: a stack of dishes (and the violet flask, the glass's)
    for (let i = 0; i < 4; i++) P3(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 14), i % 2 ? 0xd8e8f0 : 0xb8d8c0, 0.16, sh[1] + 0.009 + i * 0.019, D * 0.5);
    // the bottom: a tray of ice and a wedge of green cheese
    P3(new THREE.BoxGeometry(0.3, 0.04, 0.22), 0x8ab8d8, -0.14, sh[0] + 0.02, D * 0.5);
    for (let i = 0; i < 6; i++) P3(new THREE.BoxGeometry(0.05, 0.04, 0.05), 0xd8f0ff, -0.24 + (i % 3) * 0.09, sh[0] + 0.06, D * 0.5 + (i < 3 ? -0.05 : 0.05));
    { const c = new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12, 1, false, 0, 1.1); P3(c, 0x9fd86a, 0.12, sh[0] + 0.04, D * 0.45); }
    const stuffM = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0x303030 });
    const stuff = new THREE.Mesh(mergeGeometries(parts), stuffM);
    const inside = new THREE.Group(); inside.add(back, stuff, bulb); inside.visible = false; g.add(inside, spill); spill.visible = false;
    const front = at(0, D);
    fr = { open: false, a: 0, away: 0, mist: 0, door, hinge, inside, spill, stuffM, x: front[0], z: front[1], fx, fz, w, H, yaw, cool: 0, spilt: false };
    fr.toggle = () => {
      fr.open = !fr.open; fr.away = 0; T.used = true; const sy = k.synth;
      if (fr.open) { fr.mist = 2.6; if (sy) { sy.noise(0.12, { vol: 0.05, lp: 500 }); sy.note(330, 0.08, { type: 'sine', vol: 0.02 }); sy.note(110, 2.2, { type: 'sine', vol: 0.012, at: 0.1, attack: 0.3 }); } }
      else if (sy) { sy.noise(0.1, { vol: 0.06, lp: 380, at: 0.25 }); sy.note(90, 0.12, { type: 'sine', vol: 0.03, at: 0.27 }); }
    };
  }
  const tickFridge = dt => {
    const F = fr; if (!F) return;
    const p = k.pos, v = toy(), dx = p.x - F.x, dz = p.z - F.z, d = dx * F.fx + dz * F.fz, u = dx * F.fz - dz * F.fx, level = Math.abs(p.y - Y) < 1;
    // bumped: it opens
    F.cool -= dt;
    if (!F.open && playing() && level && v && v.bump > 0.5 && d > 0 && d < 0.5 && Math.abs(u) < F.w / 2 + 0.25 && F.cool <= 0) { F.cool = 0.6; F.toggle(); }
    // left open and the toy gone off: it shuts itself
    if (F.open) { if (!level || Math.hypot(dx, dz) > 4.5 || k.G.roomId !== ROOM) { F.away += dt; if (F.away > 1.5) F.toggle(); } else F.away = 0; }
    const to = F.open ? 1.75 : 0, was = F.a;
    F.a += clamp(to - F.a, -dt * (F.open ? 2.6 : 3.4), dt * 2.6);
    if (F.a !== was) F.hinge.rotation.y = F.yaw + F.a;      // (calm or not: a door is a door)
    const lit = clamp(F.a / 0.6, 0, 1);
    F.inside.visible = F.a > 0.01; F.spill.visible = lit > 0.01; F.spill.material.opacity = lit;
    if (F.inside.visible) { const fl = F.a < 0.6 && !calm() ? (Math.sin(now() * 60) > -0.2 ? 1 : 0.4) : 1; F.stuffM.color.setScalar(0.25 + 0.75 * lit * fl); F.inside.children[0].material.color.setRGB(0.2 + 0.5 * lit * fl, 0.22 + 0.58 * lit * fl, 0.25 + 0.65 * lit * fl); F.inside.children[2].material.opacity = lit * fl; }
    // cold mist, spilling out over the sill and down onto the floor
    if (F.open && F.a > 0.5) {
      F.mist = Math.max(0, F.mist - dt); const rate = (F.mist > 0 ? 16 : 4) * (calm() ? 0.6 : 1);
      if (Math.random() < rate * dt * 2) for (let i = 0; i < 2; i++) { const uu = (Math.random() - 0.5) * F.w * 0.8, y = 0.15 + Math.random() * 0.5, out = 0.25 + Math.random() * 0.35; mist.add(F.x + uu * F.fz + F.fx * 0.02, Y + y, F.z - uu * F.fx + F.fz * 0.02, F.fx * out + F.fz * uu * 0.3, -0.12 - Math.random() * 0.1, F.fz * out - F.fx * uu * 0.3, 2.2 + Math.random() * 1.2, _c.setRGB(0.85, 0.93, 1.0), { floor: Y + 0.12, drag: 0.6, a: 0.28 }); }
      // and the flask on the edge of the lower shelf goes
      if (fridgeFlask && fridgeFlask.state === 'home' && F.a > 1.3) { fridgeFlask.state = 'rock'; fridgeFlask.wob = 0.12; fridgeFlask.t = 0; fridgeFlask.delay = 0.7; wake(fridgeFlask); }
    }
  };

  // ---------------------------------------------------------------- the Tesla coil
  let tes = null;
  if (tm) {
    const top = new THREE.Vector3(tm.x, tm.y, tm.z);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.065, 10, 24), new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.25, metalness: 0.85, emissive: new THREE.Color(0.35, 0.5, 1.0), emissiveIntensity: 0.05 }));
    torus.rotation.x = Math.PI / 2; torus.position.copy(top); g.add(torus);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.45, 0.6, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.2 })); halo.position.copy(top); halo.scale.setScalar(0.6); g.add(halo);
    const MAXV = 6 * 2 * 16 * 5;
    const arcPos = new Float32Array(MAXV * 3), arcGeo = new THREE.BufferGeometry(); arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3).setUsage(THREE.DynamicDrawUsage));
    const arcs = new THREE.Mesh(arcGeo, add(new THREE.Color(0.85, 0.9, 2.2), { side: THREE.DoubleSide })); arcs.frustumCulled = false; arcs.visible = false; g.add(arcs);
    tes = { top, torus, halo, arcs, arcPos, arcGeo, state: 'idle', t: 0, regen: 0, zaps: 0, r: tm.r };
    const A = new THREE.Vector3(), B = new THREE.Vector3(), d = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), pts = [];
    for (let i = 0; i <= 16; i++) pts.push(new THREE.Vector3());
    let nv = 0;
    const quad = (a, b, p, wd) => { const o = arcPos; for (const [q, s] of [[a, -1], [b, -1], [b, 1], [a, -1], [b, 1], [a, 1]]) { if (nv >= MAXV) return; o[nv * 3] = q.x + p.x * s * wd; o[nv * 3 + 1] = q.y + p.y * s * wd; o[nv * 3 + 2] = q.z + p.z * s * wd; nv++; } };
    // one bolt from a to b: a jagged line, drawn as two crossed ribbons so it reads from any side
    const bolt = (a, b, wd, segs = 12, jag = 0.13) => {
      const L = a.distanceTo(b); d.subVectors(b, a).normalize(); p1.crossVectors(d, Math.abs(d.y) > 0.9 ? _v.set(1, 0, 0) : UP).normalize(); p2.crossVectors(d, p1).normalize();
      for (let i = 0; i <= segs; i++) { const f = i / segs, j = Math.sin(Math.PI * f) * L * jag; pts[i].lerpVectors(a, b, f).addScaledVector(p1, (Math.random() - 0.5) * 2 * j).addScaledVector(p2, (Math.random() - 0.5) * 2 * j); }
      for (let i = 0; i < segs; i++) { quad(pts[i], pts[i + 1], p1, wd); quad(pts[i], pts[i + 1], p2, wd); }
      return pts[Math.floor(segs * (0.3 + Math.random() * 0.4))].clone();
    };
    tes.draw = (targets) => {
      nv = 0;
      for (const tg of targets) {
        const a0 = Math.random() * TAU; A.set(top.x + Math.cos(a0) * 0.24, top.y, top.z + Math.sin(a0) * 0.24); B.copy(tg);
        const mid = bolt(A, B, 0.011); const a1 = Math.random() * TAU; B.set(mid.x + Math.cos(a1) * 0.4, mid.y - 0.2 - Math.random() * 0.3, mid.z + Math.sin(a1) * 0.4); bolt(mid, B, 0.006, 5, 0.2);      // and a fork off it
      }
      arcGeo.setDrawRange(0, nv); arcGeo.attributes.position.needsUpdate = true; arcs.visible = nv > 0;
    };
  }
  const tickTesla = dt => {
    const C = tes; if (!C) return;
    const p = k.pos, v = toy(), dist = Math.hypot(p.x - C.top.x, p.z - C.top.z), level = Math.abs(p.y - Y) < 1.2, inRing = level && dist < C.r + 0.35;
    C.t += dt;
    let glow = 0.05;
    if (C.state === 'idle') {
      C.halo.material.opacity = 0.15 + 0.06 * Math.sin(now() * 3);
      if (playing() && inRing) { C.state = 'charge'; C.t = 0; T.used = true; const sy = k.synth; if (sy) { sy.note(70, 0.8, { type: 'sawtooth', vol: 0.02, to: 260 }); sy.note(140, 0.8, { type: 'sine', vol: 0.015, to: 520 }); } }
    } else if (C.state === 'charge') {      // it winds up
      const e = Math.min(1, C.t / 0.8); glow = 0.05 + e * 1.5; C.halo.material.opacity = 0.2 + 0.6 * e; C.halo.scale.setScalar(0.6 + e * 0.6);
      if (Math.random() < dt * 20 * e) sparkle.add(C.top.x + (Math.random() - 0.5) * 0.5, C.top.y + (Math.random() - 0.5) * 0.15, C.top.z + (Math.random() - 0.5) * 0.5, 0, 0, 0, 0.2, _c.setRGB(0.8, 0.9, 2.0), { tw: 40 });
      if (C.t >= 0.8) { C.state = 'fire'; C.t = 0; C.regen = 0; C.zaps++; const sy = k.synth; if (sy) { sy.note(118, 2.4, { type: 'sawtooth', vol: 0.018 }); sy.note(59, 2.4, { type: 'square', vol: 0.01 }); } }
    } else if (C.state === 'fire') {      // lightning: to the toy if it is in reach, to the floor round it, to a robot that strayed in
      glow = 1.6; C.halo.material.opacity = 0.75 + 0.25 * Math.random(); C.halo.scale.setScalar(1.1 + Math.random() * 0.3);
      C.regen -= dt;
      if (C.regen <= 0) {
        C.regen = calm() ? 0.22 : 0.045 + Math.random() * 0.05;
        const tg = [];
        if (v && level && dist < C.r + 1.2) tg.push(new THREE.Vector3(p.x, p.y + 0.12, p.z));
        const nf = tg.length ? 1 : 2; for (let i = 0; i < nf; i++) { const a = Math.random() * TAU, r = C.r * (0.7 + Math.random() * 0.3); tg.push(new THREE.Vector3(C.top.x + Math.cos(a) * r, Y + 0.01, C.top.z + Math.sin(a) * r)); }
        kit.robots(C.top.x, Y, C.top.z, C.r + 1.6, c => { if (tg.length < 4) tg.push(new THREE.Vector3(c.p.x, c.p.y + 0.6, c.p.z)); run._down(c, k, 'breaker'); });
        if (!calm() && Math.random() < 0.25) C.arcs.visible = false; else C.draw(tg);
        for (const q of tg) for (let i = 0; i < 3; i++) dots.add(q.x, q.y, q.z, (Math.random() - 0.5) * 2.5, 0.5 + Math.random() * 2, (Math.random() - 0.5) * 2.5, 0.3 + Math.random() * 0.3, _c.setRGB(0.9, 1.0, 2.2), { grav: GRAV, floor: Y + 0.01 });
        const sy = k.synth; if (sy && Math.random() < 0.7) sy.noise(0.05 + Math.random() * 0.05, { vol: 0.035 + Math.random() * 0.03, lp: 5000 + Math.random() * 3000 });
      }
      if (C.t >= 2.4) { C.state = 'rest'; C.t = 0; C.arcs.visible = false; }
    } else if (C.state === 'rest') {      // and it has to wind up again
      glow = 1.6 * Math.max(0, 1 - C.t / 1.2); C.halo.material.opacity = 0.15 + 0.6 * Math.max(0, 1 - C.t / 1.2); C.halo.scale.setScalar(0.6 + 0.5 * Math.max(0, 1 - C.t));
      if (C.t >= 2.2) { C.state = 'idle'; C.t = 0; }
    }
    C.torus.material.emissiveIntensity = glow;
  };

  // ---------------------------------------------------------------- the Bunsen burner and its flask
  let bun = null;
  if (bm) {
    const base = new THREE.Vector3(bm.x, bm.y, bm.z), R0 = 0.07, cy = bm.y + bm.gauze + 0.006 + R0;
    const flame = (() => {
      const vc = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
      const o = up(new THREE.ConeGeometry(0.022, 0.075, 10, 1, true), 0.0375), i = up(new THREE.ConeGeometry(0.011, 0.035, 8, 1, true), 0.0175);
      const m = new THREE.Mesh(mergeGeometries([vc(o, [0.1, 0.22, 0.85]), vc(i, [0.3, 0.55, 1.2])]), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(base.x, bm.y + 0.15, base.z); m.visible = false; g.add(m); return m;
    })();
    const fl = new THREE.Group(); fl.position.set(base.x, cy, base.z); g.add(fl);
    const glassGeo = mergeGeometries([new THREE.SphereGeometry(R0, 16, 12).toNonIndexed(), up(new THREE.CylinderGeometry(0.02, 0.022, 0.1, 12, 1, true), R0 + 0.035).toNonIndexed()]);
    const fGlass = new THREE.Mesh(glassGeo, glassM); fGlass.renderOrder = 3;
    const liqM = new THREE.MeshBasicMaterial({ color: LIQ[1].clone() });
    const fLiq = new THREE.Mesh(new THREE.SphereGeometry(R0 - 0.005, 14, 10, 0, TAU, Math.PI * 0.4, Math.PI * 0.6), liqM);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x8a6038, roughness: 0.8, emissive: 0x2a1a0c, emissiveIntensity: 0.4 }));
    const corkAt = new THREE.Vector3(base.x, cy + R0 + 0.09, base.z); cork.position.copy(corkAt); g.add(cork);
    fl.add(fLiq, fGlass);
    bun = { state: 'cold', t: 0, flame, fl, liqM, cork, corkAt, cv: new THREE.Vector3(), cw: 0, bounces: 0, base, neck: new THREE.Vector3(base.x, cy + R0 + 0.085, base.z), hiss: 0, popped: false };
    bun.light = () => {
      if (bun.state !== 'cold') return;
      bun.state = 'lit'; bun.t = 0; T.used = true; flame.visible = true;
      const sy = k.synth; if (sy) { sy.noise(0.35, { vol: 0.06, lp: 700 }); sy.note(90, 0.3, { type: 'sine', vol: 0.03, to: 160 }); }
    };
  }
  const tickBunsen = dt => {
    const B = bun; if (!B || B.state === 'cold') return;
    B.t += dt; const t = B.t, heat = Math.min(1, t / 4.2);
    if (B.state === 'lit' || B.state === 'boil') {
      B.flame.scale.set(1 + 0.12 * Math.sin(t * 31), 1 + 0.2 * Math.sin(t * 23) + 0.1 * Math.sin(t * 57), 1 + 0.12 * Math.cos(t * 29));
      if ((B.hiss -= dt) <= 0 && k.synth) { B.hiss = 1.5; k.synth.noise(1.6, { vol: 0.012, lp: 2400 }); }
      B.liqM.color.copy(LIQ[1]).lerp(LIQ[2], heat);
      // bubbles in it, more as it heats; it rattles on its tripod
      if (Math.random() < dt * (4 + heat * 40)) { const a = Math.random() * TAU, r = Math.random() * 0.04; dots.add(B.fl.position.x + Math.cos(a) * r, B.fl.position.y - 0.04, B.fl.position.z + Math.sin(a) * r, 0, 0.12 + heat * 0.2, 0, 0.35, _c.setRGB(1.6, 1.6, 1.8)); }
      B.fl.position.x = B.base.x + (calm() ? 0 : Math.sin(t * 47) * 0.003 * heat);
      if (heat > 0.5 && Math.random() < dt * 5 * heat) mist.add(B.neck.x, B.neck.y + 0.02, B.neck.z, (Math.random() - 0.5) * 0.05, 0.3 + Math.random() * 0.2, (Math.random() - 0.5) * 0.05, 1.4, _c.setRGB(0.9, 0.92, 0.95), { a: 0.35 });
    }
    if (B.state === 'lit' && t >= 4.4) {      // the cork goes
      B.state = 'boil'; B.popped = true; B.pop = 0;
      B.cv.set((Math.random() - 0.5) * 1.2, 3.4 + Math.random() * 0.6, (Math.random() - 0.5) * 1.2); B.cw = 14; B.bounces = 0;
      const sy = k.synth; if (sy) { sy.note(420, 0.12, { type: 'square', vol: 0.04, to: 90 }); sy.noise(0.2, { vol: 0.08, lp: 2500 }); sy.noise(1.4, { vol: 0.03, lp: 5200, at: 0.1 }); }
      for (let i = 0; i < 6; i++) run._puff(B.neck.x, B.neck.y + 0.1 + i * 0.05, B.neck.z, 0.35, hexOf(LIQ[2]));
    }
    if (B.popped && B.bounces < 3) {      // the cork, flying, then bouncing about the floor
      B.cv.y -= GRAV * dt; B.cork.position.addScaledVector(B.cv, dt); B.cork.rotation.x += B.cw * dt; B.cork.rotation.z += B.cw * 0.6 * dt;
      if (B.cork.position.y < Y + 0.02 && B.cv.y < 0) { B.cork.position.y = Y + 0.02; B.bounces++; B.cv.set(B.cv.x * 0.5, -B.cv.y * 0.35, B.cv.z * 0.5); B.cw *= 0.5; if (k.synth) k.synth.note(500 - B.bounces * 80, 0.05, { type: 'triangle', vol: 0.02 }); if (B.bounces >= 3) B.cork.rotation.set(Math.PI / 2, B.cork.rotation.y, 0); }
    }
    if (B.state === 'boil') {      // and out it all comes: sparks and foam up out of the neck
      B.pop += dt;
      if (B.pop < 1.6) {
        const c = B.liqM.color;
        for (let i = 0; i < (calm() ? 2 : 4); i++) sparkle.add(B.neck.x, B.neck.y + 0.03, B.neck.z, (Math.random() - 0.5) * 0.8, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 0.6, c, { grav: GRAV * 0.6, tw: 25, floor: Y + 0.02 });
        if (foam.q.length < foam.max - 2) foam.q.push({ x: B.neck.x, y: B.neck.y + 0.03, z: B.neck.z, vy: 0, v: new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 0.7), s: 0.015 + Math.random() * 0.02, age: 0, life: 0.5 + Math.random() * 0.5, col: foamCol(c, 0.5) });
      }
      if (t >= 11) { B.state = 'out'; B.flame.visible = false; if (k.synth) k.synth.noise(0.3, { vol: 0.03, lp: 500 }); }
    }
  };

  // ---------------------------------------------------------------- each frame
  const hits = dt => {
    const v = toy(); if (!v || !playing()) return;
    const p = k.pos; if (Math.abs(p.y - Y) > 0.8) return;
    for (const S of shelves) {
      S.cool -= dt; if (S.cool > 0) continue;
      const dx = p.x - S.bx, dz = p.z - S.bz, u = dx * S.fz - dz * S.fx, d = dx * S.fx + dz * S.fz;
      if (Math.abs(u) > S.w / 2 + 0.34 || d < -0.1 || d > S.d + 0.36) continue;
      const s = v.bump || 0; if (s < 0.45) continue;
      if (S.rack && (S.rack.state !== 'up' || s >= 1.1)) continue;      // (hard into a rack, it goes over: rackHits; and one going or gone is not a shelf)
      S.cool = 0.35; knock(S, clamp(u, -S.w / 2, S.w / 2), s);
    }
  };
  T.tick = dt => {
    const p = k.pos, nearLab = p.x > room.x0 - 16 && p.x < room.x1 + 16 && p.z > room.z0 - 16 && p.z < room.z1 + 16 && Math.abs(p.y - Y) < 4;
    g.visible = nearLab;
    if (!nearLab && !active.length && busy <= 0) return;      // (away, and nothing settling: nothing to do)
    busy -= dt;
    if (shards.q.length || foam.q.length || puddles.q.length || fizzes.length) busy = Math.max(busy, 0.5);
    hits(dt); rackHits(); tickRacks(dt); tickGlass(dt); tickFridge(dt); tickTesla(dt); tickBunsen(dt); tickBits(dt);
    T.state = racks.some(R => R.state === 'fall') ? 'toppling' : active.length ? 'falling' : fizzes.length ? 'fizzing' : (fr && fr.open) ? 'fridge' : 'still';
  };
  T.done = () => T.used || pieces.some(P => P.state !== 'home') || racks.some(R => R.state !== 'up');
  T.rearm = () => {
    for (const R of racks) { R.state = 'up'; R.a = 0; R.w = 0; R.dir = 0; R.hinge.rotation.x = 0; R.hinge.position.z = 0; R.body.position.z = 0; R.ob.gate.off = false; R.lies[1].ob.gate.off = true; R.lies[-1].ob.gate.off = true; }
    for (const P of pieces) { home(P); P.on = false; } active.length = 0;
    for (const n in meshes) { meshes[n].gl.instanceMatrix.needsUpdate = true; meshes[n].lq.instanceMatrix.needsUpdate = true; }
    shards.q.length = 0; foam.q.length = 0; puddles.q.length = 0; fizzes.length = 0; shards.done(0); foam.done(0); puddles.done(0);
    sparkle.clear(); dots.clear(); mist.clear(); flash.visible = false; flashT = 0; busy = 0;
    if (fr) { fr.open = false; fr.a = 0; fr.hinge.rotation.y = fr.yaw; fr.inside.visible = false; fr.spill.visible = false; }
    if (tes) { tes.state = 'idle'; tes.t = 0; tes.arcs.visible = false; tes.torus.material.emissiveIntensity = 0.05; tes.halo.scale.setScalar(0.6); }
    if (bun) { bun.state = 'cold'; bun.t = 0; bun.popped = false; bun.flame.visible = false; bun.cork.position.copy(bun.corkAt); bun.cork.rotation.set(0, 0, 0); bun.liqM.color.copy(LIQ[1]); bun.fl.position.x = bun.base.x; }
    T.used = false; T.state = 'still';
  };
  T.reset = () => {};

  // The action button at the fridge: pulled up in front of it, facing it.
  LAB = {
    near(v) {
      const F = fr; if (!F || !v || !playing() || k.G.roomId !== ROOM) return null;
      const p = v.pos, dx = p.x - F.x, dz = p.z - F.z, d = dx * F.fx + dz * F.fz, u = dx * F.fz - dz * F.fx;
      if (Math.abs(p.y - Y) > 1 || d < 0.05 || d > 1.7 || Math.abs(u) > F.w / 2 + 0.45) return null;
      if (Math.sin(v.yaw) * -F.fx + Math.cos(v.yaw) * -F.fz < 0.35) return null;
      return { verb: F.open ? 'SHUT' : 'OPEN', card: ['The lab fridge', 'Specimens, kept cold.', F.open ? 'shut it' : 'open it'], act: () => F.toggle() };
    },
  };
  // warm what was built, so its first frame does not wait for shaders
  if (k.G.warm) { const pr = k.G.warm(g); if (pr && pr.catch) pr.catch(() => {}); }

  // For tests: the shelves (where, which way, how many on each), what state the glass is in, knock a shelf, the fridge, the
  // coil, the burner, the puddles and the reactions so far.
  k.G.labkit = {
    shelves: shelves.map(S => ({ x: S.bx, z: S.bz, fx: S.fx, fz: S.fz, w: S.w, d: S.d, bench: S.bench, n: S.pieces.length })),
    pieces: () => { const o = {}; for (const P of pieces) o[P.state] = (o[P.state] || 0) + 1; return o; },
    knock: (i, speed = 3, u = 0) => knock(shelves[i], u, speed),
    racks: racks.map((R, i) => ({ i, x: R.cx, z: R.cz, nx: R.nx, nz: R.nz, w: R.W, n: R.pieces.length, row: R.row ? R.row.indexOf(R) : 0, get state() { return R.state; }, get angle() { return R.a; } })),
    topple: (i, dir = 1) => topple(racks[i], dir),
    fridge: fr ? { x: fr.x, z: fr.z, fx: fr.fx, fz: fr.fz, get open() { return fr.open; }, get angle() { return fr.a; }, toggle: () => fr.toggle() } : null,
    tesla: tes ? { x: tes.top.x, z: tes.top.z, r: tes.r, get state() { return tes.state; }, get zaps() { return tes.zaps; } } : null,
    bunsen: bun ? { x: bun.base.x, z: bun.base.z, get state() { return bun.state; }, light: () => bun.light() } : null,
    get puddles() { return puddles.q.length; }, get mixes() { return mixes; }, get active() { return active.length; },
    rearm: () => T.rearm(),
  };
  return [T];
}
