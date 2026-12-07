// Things on wheels in a shelving store, and its crates and pallets: the toy can push them about (the owner, 2026-12-08: "There
// are other objects in the room, like fork lifts, things on wheels, they should be able to be interacted with too. Wheeled
// things can be pushed about").
//
// What is in a store of SHELF_ROOMS (src/shelfplan.js) and is not fixed down is drawn apart by src/furnish.js (Room._draw, its
// MOVABLE): a roll cage, a flat trolley, a cabinet on a dolly, folded tables on their stand, a pallet truck, a crate (and a crate
// on a crate: two), a stack of pallets. Each is one body here, flat on the floor: where it is, which way it faces, how fast it
// is going and turning, and (for the tall ones) how far it has tipped over one of its bottom edges.
//
//   * On castors (cage, trolley, dolly, tables) it rolls freely along the way its castors point, and slides stiffly across it;
//     the castors swivel round to the way it is being pushed, so after a moment it rolls any way. It slows by its own rolling,
//     a laden one more. A light one rolls off when bumped; a laden one barely moves.
//   * The pallet truck rolls only along its length, stiffly, and is heavy: a toy nudges it, a fast one shoves it a few
//     centimetres. It turns on its wheels if it is hit off its middle, its forks rattle, and it never tips.
//   * A crate, a stack of pallets, a wrapped piece of furniture has no wheels: it slides, only when hit hard, and stops soon.
//     A crate on a crate rides the one under it, is left behind when that one is shoved hard, and falls off it.
//   * A tall one (the cage, the cabinet, the tables) rocks on an edge when it is stopped short or hit high, and goes over if
//     it is stopped hard enough: flat on the floor, where it is something to push, no longer something on wheels.
//
// Everything it meets: the room's walls, whatever is fixed down there (src/plan.js obstacles), the shelving (a unit it runs into
// is rocked as the toy rocks it, src/shelves.js, and what is on the unit comes off), what has fallen, each other, and the toy.
// What stands on the floor that the toy knocks about (src/loose.js: boxes, cones, the stock) it knocks about too: it is handed
// to src/main.js as a mover while it moves. The walls always win, for it and for the toy: neither is ever pushed into one.
//
// It costs nothing at rest: a body that has stopped sleeps, and the toy is only looked at against the bodies of the room it is
// in. Where each one is left is kept with the shelving's own (src/shelves.js, 'after-hours.shelves') until New game.

import { feature, features } from './features.js';
import { SHELF_ROOMS } from './shelfplan.js';
import { KEY as SHELVES_KEY } from './shelves.js';
import { confine, solidsNear, GRAVITY } from './plan.js';

// By kind. m: how heavy (the toy is 1; per: more for each thing it is laden with); wheels: castor (swivel), fixed (along its
// length) or none; roll: how fast it slows rolling (m/s2; laden: + per each); side: sliding, across its wheels or without any;
// push: hit slower than this (m/s) it does not move at all (the toy stops); tip: tall enough to go over; snd: what it sounds like.
const KIND = {
  cage: { m: 3, per: 3.5, wheels: 'castor', roll: 0.35, rollPer: 0.25, side: 7, tip: true, snd: 'cage' },
  cart: { m: 2, per: 3, wheels: 'castor', roll: 0.3, rollPer: 0.3, side: 6, snd: 'cart' },
  dolly: { m: 7, wheels: 'castor', roll: 0.45, side: 7, tip: true, snd: 'wood' },
  tables: { m: 8, wheels: 'castor', roll: 0.5, side: 7, tip: true, snd: 'cart' },
  jack: { m: 14, wheels: 'fixed', roll: 2.6, side: 4, push: 0.9, heavy: true, snd: 'jack' },
  lift: { m: 30, wheels: 'fixed', roll: 2.5, side: 10, push: 1.2, heavy: true, snd: 'jack' },
  crate: { m: 6, wheels: null, side: 4.5, push: 2.4, snd: 'wood' },
  top: { m: 3, wheels: null, side: 4.0, push: 1.2, snd: 'wood' },
  pallets: { m: 1.5, wheels: null, side: 3.5, push: 0.9, snd: 'wood' },
  wrapped: { m: 8, wheels: null, side: 5, push: 2.6, snd: 'wood' },
};
const KIND_OF = { rollcage: 'cage', trolley: 'cart', foldedTables: 'tables', pallettruck: 'jack', forklift: 'lift', crate: 'crate', pallets: 'pallets' };
const STEP = 1 / 60, KEEP = 'carts';
const NONE = [];
const E_WALL = 0.25, E_BODY = 0.3, E_TOY = 0.15;
const CRASH_V = 1.6;            // a body on wheels going this fast into the shelving: a crash (and the toy's, if it pushed it)

feature({
  id: 'carts',

  init(k) {
    const P = k.plan, marks = (P.marks || []).filter(m => m.kind === 'mover' && SHELF_ROOMS.has(m.room));
    this.k = k; this.bodies = []; this.byRoom = new Map(); this.awake = []; this.log = []; this._c = { nx: 0, nz: 0, d: 0, x: 0, z: 0 };
    if (!marks.length) return;
    const T = k.THREE;
    // the bodies: one for each part (a crate on a crate is two), centred on its footprint
    for (const m of marks) {
      const R = P.byId[m.room]; if (!R) continue;
      const kind = m.type === 'wrappedFurniture' ? (m.meta.kind === 'dolly' ? 'dolly' : 'wrapped') : KIND_OF[m.type];
      let under = null;
      for (const pt of m.parts) {
        let u0 = Infinity, u1 = -Infinity, d0 = Infinity, d1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const s of pt.solids) { u0 = Math.min(u0, s[0]); u1 = Math.max(u1, s[1]); y0 = Math.min(y0, s[2]); y1 = Math.max(y1, s[3]); d0 = Math.min(d0, s[4]); d1 = Math.max(d1, s[5]); }
        if (!(u1 > u0)) continue;
        const K = KIND[pt.name === 'top' ? 'top' : kind], cu = (u0 + u1) / 2, cd = (d0 + d1) / 2, hu = (u1 - u0) / 2, hd = (d1 - d0) / 2, h = y1 - (pt.name === 'top' ? y0 : 0);
        const load = m.meta.load || 0, vol = hu * hd * h * 4;
        const M = kind === 'pallets' ? K.m * (m.meta.n || 3) : kind === 'crate' || pt.name === 'top' ? K.m + 5 * vol : K.m + (K.per || 0) * load;
        const yaw = Math.atan2(m.fx, m.fz), x = m.x + cu * m.fz + cd * m.fx, z = m.z - cu * m.fx + cd * m.fz;
        const b = {
          i: this.bodies.length, R, K, kind: pt.name === 'top' ? 'top' : kind, type: m.type, hu, hd, h, M, I: M * (hu * hu + hd * hd) / 3, load,
          hc: Math.min(h * 0.5, 0.3 + (h - 0.3) * (load ? 0.35 : 0.5)),       // (how high its weight sits: lower, laden)
          roll: (K.roll || 0) + (K.rollPer || 0) * load,
          home: { x, z, yaw, y: R.y + (pt.name === 'top' ? y0 : 0) }, cu, cd, y0: pt.name === 'top' ? y0 : 0,
          x, z, y: R.y + (pt.name === 'top' ? y0 : 0), yaw, vx: 0, vz: 0, vy: 0, w: 0, psi: yaw, tip: 0, tw: 0, ta: 0, lying: false,
          under: pt.name === 'top' ? under : null, rest: true, still: 0, shake: 0, cool: 0, pushedAt: -99, crashT: -99, geo: pt.geo,
          fp: { x, z, a: 0, b: 0, ax: 0, az: 0, top: 0 },      // its footprint as it is now (_fp)
        };
        if (pt.name !== 'top') under = b;
        this._fp(b);
        this.bodies.push(b);
        let l = this.byRoom.get(R.id); if (!l) this.byRoom.set(R.id, l = { R, list: [], fixed: null, doors: null }); l.list.push(b);
      }
    }
    this.rooms = [...this.byRoom.keys()];
    this._draw(k, T);
    k.G.carts = this;
    this.initMs = 0;
  },

  // ---- drawn: each material's parts in one BatchedMesh for the store, one instance a body; a soft shadow under each ----
  _draw(k, T) {
    const mats = (k.G.museum && k.G.museum.fitMats) || {}, groups = new Map();
    this.group = new T.Group(); this.group.name = 'carts'; k.group.add(this.group);
    for (const b of this.bodies) for (const [mat, g] of Object.entries(b.geo)) { let l = groups.get(mat); if (!l) groups.set(mat, l = []); l.push([b, g]); }
    this.meshes = []; this.tris = 0;
    const geoOf = (b, g) => {
      const geo = new T.BufferGeometry(), p = new Float32Array(g.p.length);
      for (let i = 0; i < p.length; i += 3) { p[i] = g.p[i] - b.cu; p[i + 1] = g.p[i + 1] - b.y0; p[i + 2] = g.p[i + 2] - b.cd; }      // (about its footprint's middle, on the floor)
      geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('normal', new T.BufferAttribute(g.n, 3, true)); geo.setAttribute('color', new T.BufferAttribute(g.c, 3, true)); geo.setIndex(new T.BufferAttribute(g.i, 1));
      return geo;
    };
    for (const [mat, list] of groups) {
      const geos = list.map(([b, g]) => geoOf(b, g)), nv = geos.reduce((n, g) => n + g.attributes.position.count, 0), ni = geos.reduce((n, g) => n + g.index.count, 0);
      const material = mats[mat] || new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
      const mesh = new T.BatchedMesh(list.length, nv, ni, material); mesh.name = 'carts ' + mat; mesh.frustumCulled = false; mesh.perObjectFrustumCulled = false; mesh.sortObjects = false;
      list.forEach(([b], i) => { const id = mesh.addInstance(mesh.addGeometry(geos[i])); (b.inst || (b.inst = [])).push([mesh, id]); geos[i].dispose(); });
      mesh.userData.room = list[0][0].R; this.meshes.push(mesh); this.group.add(mesh); this.tris += ni / 3;
    }
    // the shadows: a soft dark patch on the floor, the size of each one's footprint
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    { const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    const tex = new T.CanvasTexture(cv);
    this.shadow = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: tex, transparent: true, opacity: 0.42, depthWrite: false }), this.bodies.length);
    this.shadow.frustumCulled = false; this.shadow.renderOrder = -1; this.shadow.name = 'carts shadows'; this.group.add(this.shadow);
    this._m = new T.Matrix4(); this._r = new T.Matrix4(); this._t = new T.Matrix4(); this._q = new T.Quaternion(); this._a = new T.Vector3(); this._p = new T.Vector3(); this._s = new T.Vector3(1, 1, 1); this._e = new T.Euler();
    for (const b of this.bodies) this._place(b);
    if (k.G.warm) Promise.resolve(k.G.warm(this.group)).catch(() => {});
  },
  // Where it is drawn: turned to its yaw about its middle, tipped about the bottom edge it is going over on, shaken a little if it rattles.
  _place(b) {
    const m = this._m, sh = b.shake > 0 ? Math.sin(b.shake * 90) * b.shake * 0.02 : 0;
    m.makeRotationY(b.yaw); m.setPosition(b.x, b.y + Math.abs(sh) * 0.3, b.z);
    if (b.tip) {
      const ex = this._ex(b), tx = Math.sin(b.ta), tz = Math.cos(b.ta), px = b.x + tx * ex, pz = b.z + tz * ex;      // (the edge: ex out from its middle along the way it goes over)
      this._r.makeRotationAxis(this._a.set(tz, 0, -tx), b.tip); this._t.makeTranslation(-px, -b.y, -pz); this._r.multiply(this._t); this._t.makeTranslation(px, b.y, pz); this._t.multiply(this._r); m.premultiply(this._t);
    }
    if (sh) { this._r.makeRotationZ(sh * 0.4); m.multiply(this._r); }
    for (const [mesh, id] of b.inst) mesh.setMatrixAt(id, m);
    const f = b.fp; this._p.set(f.x, b.R.y + 0.006 + b.i * 0.0001, f.z); this._q.setFromAxisAngle(this._a.set(0, 1, 0), Math.atan2(f.ax, f.az));
    this._s.set(f.b * 2 + 0.25, 1, f.a * 2 + 0.25); if (b.under && b.y > b.R.y + 0.05) this._s.set(0.001, 1, 0.001);      // (a crate on a crate casts none on the floor)
    this.shadow.setMatrixAt(b.i, this._m.compose(this._p, this._q, this._s)); this.shadow.instanceMatrix.needsUpdate = true; this._s.set(1, 1, 1);
  },
  // How far its edge is from its middle along the way it is tipping: its half-size that way (it only tips square to a side).
  _ex(b) { const c = Math.cos(b.ta - b.yaw); return Math.abs(c) > 0.7 ? b.hd : b.hu; },
  // Its footprint on the floor as it stands (or tips, or lies): a box, a along (ax, az) and b across it, and how high it comes.
  _fp(b) {
    const f = b.fp, cy = Math.cos(b.yaw), sy = Math.sin(b.yaw);
    if (!b.tip) { f.x = b.x; f.z = b.z; f.ax = sy; f.az = cy; f.a = b.hd; f.b = b.hu; f.top = b.h; return f; }
    const tx = Math.sin(b.ta), tz = Math.cos(b.ta), ea = this._ex(b), eb = Math.abs(Math.cos(b.ta - b.yaw)) > 0.7 ? b.hu : b.hd, c = Math.cos(b.tip), s = Math.sin(b.tip);
    const lo = ea - 2 * ea * c, hi = ea + b.h * s, mid = (lo + hi) / 2;
    f.x = b.x + tx * mid; f.z = b.z + tz * mid; f.ax = tx; f.az = tz; f.a = (hi - lo) / 2; f.b = eb; f.top = b.h * c + 2 * ea * s;
    return f;
  },

  active(k) { return this.bodies.length > 0 && (this.awake.length > 0 || k.inRoom(this.rooms, 3)); },

  update(dt, k) {
    const v = k.v, G = k.G;
    for (const m of this.meshes) { const R = m.userData.room; m.visible = v.pos.x > R.x0 - 16 && v.pos.x < R.x1 + 16 && v.pos.z > R.z0 - 16 && v.pos.z < R.z1 + 16 && Math.abs(v.pos.y - R.y) < 4; }
    this.shadow.visible = this.meshes.length > 0 && this.meshes[0].visible;
    if (!(dt > 0)) return;      // (a clock that has gone back, as a test's can: nothing moves)
    dt = Math.min(dt, 0.05);
    const set = this.byRoom.get(G.roomId);
    if (set && !v.ghost && !G.held) this._toy(k, v, set, dt);
    if (!this.awake.length) return;
    const n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n;
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < this.awake.length; i++) this._move(k, this.awake[i], h);
      for (let i = 0; i < this.awake.length; i++) this._collide(k, this.awake[i], h);
    }
    let w = 0;
    for (let i = 0; i < this.awake.length; i++) { const b = this.awake[i]; if (!Number.isFinite(b.x + b.z + b.y + b.vx + b.vz + b.w + b.yaw + b.tip + b.tw)) this._lost(b); this._settle(k, b, dt); this._place(b); if (!b.rest) this.awake[w++] = b; }
    this.awake.length = w; if (w > (this.peak || 0)) this.peak = w;
  },

  // What src/main.js hands src/loose.js as movers (the boxes, the cones, the stock on the floor are knocked about by these too)
  movers(out) {
    const pool = this._mv || (this._mv = []); let k = 0;
    for (const b of this.awake) {
      const f = b.fp, sp = Math.hypot(b.vx, b.vz); if (sp < 0.3) continue;
      const r = Math.min(f.a, f.b) + 0.05, n = Math.min(4, Math.max(1, Math.round(Math.max(f.a, f.b) / Math.max(0.2, r))));
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? (i / (n - 1) - 0.5) * 2 * (Math.max(f.a, f.b) - r) : 0, ax = f.a >= f.b ? f.ax : f.az, az = f.a >= f.b ? f.az : -f.ax;
        const m = pool[k] || (pool[k] = { x: 0, y: 0, z: 0, vx: 0, vz: 0, r: 0 }); k++;      // (kept, not made anew each frame)
        m.x = f.x + ax * t; m.y = b.y; m.z = f.z + az * t; m.vx = b.vx; m.vz = b.vz; m.r = r; out.push(m);
      }
    }
  },

  /** A shelf unit has come to rest over this box (src/shelves.js _lie): whatever is under it is woken, to be shoved out. */
  wakeIn(q) { for (const b of this.bodies) { const f = b.fp, e = f.a + f.b; if (f.x + e > q.x0 && f.x - e < q.x1 && f.z + e > q.z0 && f.z - e < q.z1 && b.R.y <= q.y1) this._wake(b); } },
  _wake(b) { if (!b.rest) return; b.rest = false; b.still = 0; this.awake.push(b); for (const o of this.byRoom.get(b.R.id).list) if (o.under === b) this._wake(o); },

  // ---- the toy against them ----
  _toy(k, v, set, dt) {
    const p = v.pos, r = (v.radius || 0.19), fly = v.kind === 'drone', y0 = fly ? p.y - 0.12 : p.y, y1 = fly ? p.y + 0.12 : p.y + 0.24, mT = fly ? 0.5 : 1, x0 = p.x, z0 = p.z;
    for (const b of set.list) {
      const f = b.fp;
      if (y0 > b.y + f.top || y1 < b.y + 0.02) continue;
      const rx = p.x - f.x, rz = p.z - f.z;
      if (rx * rx + rz * rz > (f.a + f.b + r) ** 2) continue;
      // nearest point of its footprint to the toy, in the footprint's own (a along, b across)
      const la = rx * f.ax + rz * f.az, lb = rx * f.az - rz * f.ax, ca = Math.max(-f.a, Math.min(f.a, la)), cb = Math.max(-f.b, Math.min(f.b, lb));
      let nx, nz, depth, inside = false;
      const da = la - ca, db = lb - cb, d2 = da * da + db * db;
      if (d2 > 1e-10) { if (d2 >= r * r) { if (b.pin) b.pin = 0; continue; } const d = Math.sqrt(d2), na = da / d, nb = db / d; nx = na * f.ax + nb * f.az; nz = na * f.az - nb * f.ax; depth = r - d; }
      else {      // its middle is inside (it came down on it): out by the nearest side, a little at a time
        inside = true; const ea = f.a - Math.abs(la), eb = f.b - Math.abs(lb);
        if (ea < eb) { const s = la < 0 ? -1 : 1; nx = s * f.ax; nz = s * f.az; depth = ea + r; } else { const s = lb < 0 ? -1 : 1; nx = s * f.az; nz = -s * f.ax; depth = eb + r; }
      }
      const cx = p.x - nx * r, cz = p.z - nz * r, qx = cx - b.x, qz = cz - b.z;
      const kk = qz * nx - qx * nz, vbx = b.vx + b.w * qz, vbz = b.vz - b.w * qx, vn = (v.vel.x - vbx) * nx + (v.vel.z - vbz) * nz;      // (into it: < 0)
      const hitY = Math.max(0, (fly ? p.y : p.y + 0.12) - b.y);
      const still = (b.rest || b.K.heavy) && b.K.push && -vn < b.K.push && !b.lying;      // (a heavy one cannot be leant on along either: it is shoved only by a blow)
      if (still || b.under && !b.lying && b.y > b.R.y + 0.05 && -vn < 0.6) {
        // too slow to shift it: it is the toy that stops
        const mv = inside ? Math.min(depth, 2.5 * dt) : depth; p.x += nx * mv; p.z += nz * mv;
        if (vn < 0) { v.vel.x -= nx * vn * (1 + E_TOY); v.vel.z -= nz * vn * (1 + E_TOY); if (-vn > 0.8) { this._sound(k, b, -vn * 0.6); b.shake = Math.max(b.shake, Math.min(0.5, -vn * 0.06)); this._wake(b); } }
        this._pin(k, b, p, nx, nz, depth, dt);
        continue;
      }
      // pushed: out of each other by weight, and an impulse
      const share = mT / (mT + b.M), mv = inside ? Math.min(depth, 2.5 * dt) : depth;
      p.x += nx * mv * (1 - share); p.z += nz * mv * (1 - share); b.x -= nx * mv * share; b.z -= nz * mv * share;
      this._wake(b); b.pushedAt = k.G.t;
      if (vn < 0) {
        const j = -(1 + E_TOY) * vn / (1 / mT + 1 / b.M + kk * kk / b.I);
        v.vel.x += nx * j / mT; v.vel.z += nz * j / mT;
        this._impulse(b, -nx * j, -nz * j, kk * -j, hitY, k);
        if (-vn > 1) this._sound(k, b, -vn);
        if (b.K.heavy && -vn > 0.8) b.shake = Math.max(b.shake, Math.min(0.6, -vn * 0.08));      // (its forks rattle)
        if (k.G.tm && -vn > 3 && !b.knocked) { b.knocked = true; k.G.tm.event('cart', null, { kind: b.kind, v: +(-vn).toFixed(1) }); }
      }
      this._pin(k, b, p, nx, nz, depth, dt);
      this._fp(b);
    }
    if (p.x !== x0 || p.z !== z0) confine(k.plan, p, r, fly, null, true);      // (the walls have the last word)
  },
  // A toy pressed hard into one for a while (against a wall, say, or under one that has come down on it): the thing gives way,
  // slowly, whatever it weighs. Never trapped.
  _pin(k, b, p, nx, nz, depth, dt) {
    if (depth < 0.07) { b.pin = 0; return; }
    b.pin = (b.pin || 0) + dt; if (b.pin < 0.5) return;
    this._wake(b); b.x -= nx * 0.8 * dt; b.z -= nz * 0.8 * dt; b.vx = -nx * 0.4; b.vz = -nz * 0.4;
  },
  // An impulse (jx, jz) at its foot, with turning jw, from something hitting it at height hy: off it goes, and a tall one rocks.
  _impulse(b, jx, jz, jw, hy, k) {
    const dvx = jx / b.M, dvz = jz / b.M; b.vx += dvx; b.vz += dvz; b.w += jw / b.I;
    if (Math.hypot(dvx, dvz) > 0.45) for (const o of this.byRoom.get(b.R.id).list) if (o.under === b && !o.falling) { o.loose = 0.7; o.vx = b.vx - dvx * 1.6; o.vz = b.vz - dvz * 1.6; }      // (shoved hard, it goes from under what is on it, which is left behind and comes off)
    if (b.K.tip && !b.lying) {
      // hit high, its top is pushed over; hit low, its foot is knocked from under it (a little)
      const dv = Math.hypot(dvx, dvz), lever = (hy - b.hc * 0.7) / this._ik(b);
      if (dv > 0.05 && lever > 0) this._rock(b, Math.atan2(dvx, dvz), dv * lever * 1.4);
      else if (dv > 0.5) this._rock(b, Math.atan2(-dvx, -dvz), dv * -lever * 0.5);      // (its foot knocked from under it: it leans back at the toy, a little)
    }
  },
  _ik(b) { const e = this._ex(b); return (b.h * b.h + 4 * e * e) / 3; },
  // Set rocking towards heading `dir` (world, as yaw) at rate rate: square to whichever of its sides is nearest that way.
  _rock(b, dir, rate) {
    if (b.tip > 0.01) { const c = Math.cos(dir - b.ta); b.tw += c * rate; return; }
    const rel = dir - b.yaw, q = Math.round(rel / (Math.PI / 2)); b.ta = b.yaw + q * Math.PI / 2; b.tw += rate * Math.max(0, Math.cos(rel - q * Math.PI / 2));
  },

  // ---- moving ----
  _move(k, b, h) {
    const K = b.K;
    // a crate on a crate: carried by the one under it while it is over it and that one is not jerked from under it; off it, it falls
    if (b.under && !b.lying) {
      const u = b.under, f = u.fp, rx = b.x - f.x, rz = b.z - f.z, la = Math.abs(rx * f.ax + rz * f.az), lb = Math.abs(rx * f.az - rz * f.ax), on = !u.tip && la < f.a + 0.02 && lb < f.b + 0.02 && b.y > u.y + u.h - 0.3;
      if (on) {
        if (b.loose > 0) b.loose -= h;
        const dvx = u.vx - b.vx, dvz = u.vz - b.vz, dv = Math.hypot(dvx, dvz), grip = (b.loose > 0 ? 0 : 3.5) * h;      // (it is dragged along by the one under it, as far as friction will)
        if (dv <= grip) { b.vx = u.vx; b.vz = u.vz; } else { b.vx += dvx / dv * grip; b.vz += dvz / dv * grip; }
        b.y = u.y + u.h; b.vy = 0;
        b.x += b.vx * h; b.z += b.vz * h; b.yaw += (b.w = u.w) * h; this._fp(b); return;
      }
      if (!b.falling) { b.falling = true; this._rock(b, Math.atan2(rx, rz), 2.5); }
    }
    if (b.falling || b.y > b.R.y + 1e-3) {
      b.vy -= GRAVITY * h; b.y += b.vy * h;
      if (b.y <= b.R.y) { b.y = b.R.y; this._sound(k, b, Math.min(4, -b.vy) + 1); b.vy = 0; b.falling = false; b.under = null; b.tip = Math.abs(b.tip) > Math.PI / 4 ? Math.PI / 2 : 0; b.tw = 0; if (b.tip) this._lie(b); b.vx *= 0.4; b.vz *= 0.4; }
      else { b.tip = Math.min(Math.PI / 2, b.tip + b.tw * h); }
    }
    // rocking on an edge: its weight brings it back, or takes it over
    if (b.K.tip && !b.lying && (b.tip > 0 || b.tw > 0) && !b.falling) {
      const e = this._ex(b), ik = this._ik(b), al = GRAVITY * (b.hc * Math.sin(b.tip) - e * Math.cos(b.tip)) / ik;
      b.tw += al * h; b.tw *= Math.exp(-0.4 * h); b.tip += b.tw * h;
      if (b.tip <= 0) { if (b.tw < -0.6) this._sound(k, b, -b.tw * 1.2); b.tip = 0; b.tw = b.tw < -0.3 ? -b.tw * 0.15 : 0; }
      if (b.tip >= Math.PI / 2) { b.tip = Math.PI / 2; this._sound(k, b, 3 + b.tw); b.tw = 0; this._lie(b); this.log.push({ t: +k.G.t.toFixed(2), over: b.i, kind: b.kind }); }
    }
    // the floor: rolling along its wheels, sliding across them (or without any)
    const sp = Math.hypot(b.vx, b.vz);
    if (sp > 1e-4) {
      if (K.wheels && !b.lying) {
        if (K.wheels === 'castor' && sp > 0.03) {      // the castors swivel round to the way it is going (either way along them)
          let d = Math.atan2(b.vx, b.vz) - b.psi; d = Math.atan2(Math.sin(d), Math.cos(d)); if (d > Math.PI / 2) d -= Math.PI; else if (d < -Math.PI / 2) d += Math.PI;
          const rate = (3 + 14 * sp) * h; b.psi += Math.max(-rate, Math.min(rate, d));
        } else if (K.wheels === 'fixed') b.psi = b.yaw;
        const ux = Math.sin(b.psi), uz = Math.cos(b.psi); let a = b.vx * ux + b.vz * uz, c = b.vx * uz - b.vz * ux;
        a = toward0(a, (b.roll + 0.05 * Math.abs(a)) * h); c = toward0(c, K.side * h);
        b.vx = a * ux + c * uz; b.vz = a * uz - c * ux;
      } else { const s = Math.max(0, sp - (b.lying ? 5 : K.side) * h) / sp; b.vx *= s; b.vz *= s; }
    }
    b.w = toward0(b.w * Math.exp(-(K.wheels === 'castor' && !b.lying ? 1.2 : 4) * h), (K.wheels === 'castor' && !b.lying ? 0.4 : 3) * h);
    b.x += b.vx * h; b.z += b.vz * h; b.yaw += b.w * h;
    if (b.shake > 0) b.shake = Math.max(0, b.shake - h * 1.6);
    this._fp(b);
  },
  // Gone over: flat on the floor, a thing to slide about, no longer on its wheels.
  _lie(b) { b.lying = true; b.vx *= 0.3; b.vz *= 0.3; b.w *= 0.3; this._fp(b); },

  // ---- what it meets ----
  _collide(k, b, h) {
    const set = this.byRoom.get(b.R.id), R = b.R, f = b.fp;
    b.deep = false;
    // the walls
    {
      const ca = Math.abs(f.ax), cz = Math.abs(f.az), ex = f.a * ca + f.b * cz, ez = f.a * cz + f.b * ca;      // (its footprint's reach along x and z)
      let px = 0, pz = 0;
      if (f.x - ex < R.x0) px = R.x0 - (f.x - ex); else if (f.x + ex > R.x1) px = R.x1 - (f.x + ex);
      if (f.z - ez < R.z0) pz = R.z0 - (f.z - ez); else if (f.z + ez > R.z1) pz = R.z1 - (f.z + ez);
      if (px) this._static(k, b, Math.sign(px), 0, Math.abs(px), f.x + Math.sign(-px) * ex, b.z, E_WALL, null);
      if (pz) this._static(k, b, 0, Math.sign(pz), Math.abs(pz), b.x, f.z + Math.sign(-pz) * ez, E_WALL, null);
    }
    // what is fixed down, and what has fallen
    if (!set.fixed) set.fixed = solidsNear(k.plan, R, 2.6).filter(o => !o.climb);
    const S = this.shelves || (this.shelves = features.find(q => q.id === 'shelves'));
    const rx = Math.abs(f.ax) * f.a + Math.abs(f.az) * f.b, rz = Math.abs(f.az) * f.a + Math.abs(f.ax) * f.b;
    for (let pass = 0; pass < 2; pass++) for (const o of pass ? (S && S.added) || NONE : set.fixed) {
      if (o.x0 > f.x + rx || o.x1 < f.x - rx || o.z0 > f.z + rz || o.z1 < f.z - rz) continue;
      if (o.y1 <= b.y + 0.04 || o.y0 >= b.y + b.fp.top || (o.gate && o.gate.off)) continue;
      const c = boxBox(b.fp, o, this._c); if (!c) continue;
      this._static(k, b, c.nx, c.nz, c.d, c.x, c.z, o.shelf && !o.fallen ? 0.15 : E_WALL, o);
    }
    // each other
    for (const o of set.list) {
      if (o === b || (!o.rest && o.i < b.i) || o === b.under || b === o.under) continue;      // (two awake: once, by the first of them)
      if (o.y + o.fp.top <= b.y + 0.02 || b.y + b.fp.top <= o.y + 0.02) continue;
      const c = obbObb(b.fp, o.fp, this._c); if (!c) continue;
      this._pair(k, b, o, c);
    }
  },
  // Against something that does not move (n: out of it, into this one; d: how far in; at (x, z)).
  _static(k, b, nx, nz, d, cx, cz, e, o) {
    if (o && d > 0.06) { d = 0.06; b.deep = true; }      // (deep in, as under a unit that has come down on it: out a step at a time, not all at once)
    b.x += nx * d; b.z += nz * d;
    const qx = cx - b.x, qz = cz - b.z, kk = qz * nx - qx * nz, vn = (b.vx + b.w * qz) * nx + (b.vz - b.w * qx) * nz;
    if (vn < 0) {
      const j = -(1 + e) * vn / (1 / b.M + kk * kk / b.I);
      b.vx += nx * j / b.M; b.vz += nz * j / b.M; b.w += kk * j / b.I;
      // stopped short: a tall one rocks on over (it is its foot that was stopped)
      if (b.K.tip && !b.lying && -vn > 0.4) this._rock(b, Math.atan2(-nx, -nz), -vn * b.hc / this._ik(b) * 0.9);
      if (-vn > 0.5) this._sound(k, b, -vn);
      if (o && o.shelf && !o.fallen) this._shelf(k, b, o, -vn, cx, cz);
      if (!o && -vn > 1.2) b.shake = Math.max(b.shake, 0.3);
    }
    this._fp(b);
  },
  // Into a shelf unit: it rocks it (src/shelves.js) as hard as the toy would going as fast with this one's weight behind it.
  _shelf(k, b, o, into, cx, cz) {
    const S = this.shelves; if (!S || !S.units) return;
    const units = this._unit || (this._unit = new Map(S.units.map(q => [q.id, q]))), u = units.get(o.shelf); if (!u || u.state === 'down' || u.cool > 0) return;
    const eff = Math.min(12, into * Math.min(3.2, Math.sqrt(b.M / 1.4))), rx = cx - u.x, rz = cz - u.z, d = rx * u.fx + rz * u.fz;
    if (!(eff >= 0.8)) return;
    const W = 0.57, VT = 4.6 + 0.08 * u.M, w0 = 1.06 * W * Math.pow(eff / VT, 0.4) * Math.min(1.6, 0.8 + b.h * 0.3);
    S._push(k, u, (d < 0.25 ? 1 : -1) * w0); u.cool = 0.35;
    S.clank(k, Math.min(1, eff / 6), u);
    // the crash: a thing on wheels, sent by the toy, into the shelving at speed
    if (b.K.wheels && into > CRASH_V && k.G.t - b.pushedAt < 4 && k.G.t - (this.crashT || -99) > 3) {
      this.crashT = k.G.t; this.crashes = (this.crashes || 0) + 1;
      k.callout('CART CRASH!', { minor: true });
      if (k.G.score) k.G.score.add(200);
      if (k.G.tm) k.G.tm.event('trick', null, { kind: 'cart-crash', v: +into.toFixed(1) });
    }
  },
  // Two bodies: out of each other by weight, and an impulse between them.
  _pair(k, a, o, c) {
    this._wake(o);
    const ia = 1 / a.M, io = 1 / o.M, sa = ia / (ia + io);
    a.x += c.nx * c.d * sa; a.z += c.nz * c.d * sa; o.x -= c.nx * c.d * (1 - sa); o.z -= c.nz * c.d * (1 - sa);
    const ax = c.x - a.x, az = c.z - a.z, ox = c.x - o.x, oz = c.z - o.z, ka = az * c.nx - ax * c.nz, ko = oz * c.nx - ox * c.nz;
    const vn = (a.vx + a.w * az - o.vx - o.w * oz) * c.nx + (a.vz - a.w * ax - o.vz + o.w * ox) * c.nz;
    if (vn < 0) {
      const j = -(1 + E_BODY) * vn / (ia + io + ka * ka / a.I + ko * ko / o.I);
      a.vx += c.nx * j * ia; a.vz += c.nz * j * ia; a.w += ka * j / a.I;
      o.vx -= c.nx * j * io; o.vz -= c.nz * j * io; o.w -= ko * j / o.I;
      if (o.K.tip && !o.lying) this._rock(o, Math.atan2(-c.nx, -c.nz), j * io * Math.max(0, a.fp.top * 0.6 - o.hc * 0.7) / this._ik(o));
      if (a.K.tip && !a.lying && -vn > 0.4) this._rock(a, Math.atan2(-c.nx, -c.nz), -vn * (1 - sa) * a.hc / this._ik(a) * 0.6);
      if (-vn > 0.6) this._sound(k, a, -vn);
      o.pushedAt = Math.max(o.pushedAt, a.pushedAt);
    }
    this._fp(a); this._fp(o);
  },

  // Something has gone wrong with it (a number that is no longer a number): it is put back where the night began, and said so.
  _lost(b) {
    console.warn('carts: body ' + b.i + ' (' + b.kind + ') lost its place; put back', JSON.stringify({ x: b.x, z: b.z, y: b.y, vx: b.vx, vz: b.vz, w: b.w, yaw: b.yaw, tip: b.tip, tw: b.tw }));
    const h = b.home; b.x = h.x; b.z = h.z; b.yaw = b.psi = h.yaw; b.y = h.y; b.vx = b.vz = b.vy = b.w = b.tip = b.tw = 0; b.lying = b.falling = false; this._fp(b);
  },
  // ---- coming to rest ----
  _settle(k, b, dt) {
    b.deepT = b.deep ? (b.deepT || 0) + dt : 0;
    const moving = (b.deep && b.deepT < 2) || Math.hypot(b.vx, b.vz) > 0.02 || Math.abs(b.w) > 0.03 || (b.tip > 0 && !b.lying) || b.tw || b.falling || b.vy || b.shake > 0;
    if (moving) { b.still = 0; return; }
    b.still += dt; if (b.still < 0.25) return;
    // in a doorway, or in front of one, it is rolled back into the room: a cage left in a door must not shut it
    const set = this.byRoom.get(b.R.id), ds = set.doors || (set.doors = this._doors(k, b.R)), f = b.fp;
    const ex = Math.abs(f.ax) * f.a + Math.abs(f.az) * f.b, ez = Math.abs(f.az) * f.a + Math.abs(f.ax) * f.b;
    if ((b.cleared || 0) < 4) for (const q of ds) if (f.x + ex > q.x0 && f.x - ex < q.x1 && f.z + ez > q.z0 && f.z - ez < q.z1) {
      // rolled off the way in: sideways, out of it, and off the doorway itself into the room (it tries for a few seconds: then the toy can shove it)
      const near = q.side === 'z' ? Math.abs(f.x - q.wall) < 1.3 + ex : Math.abs(f.z - q.wall) < 1.3 + ez, sd = q.side === 'z' ? (f.z >= q.c ? 1 : -1) : (f.x >= q.c ? 1 : -1);
      b.vx = (q.side === 'x' ? sd * 0.9 : 0) + (near ? q.nx * 0.6 : 0); b.vz = (q.side === 'z' ? sd * 0.9 : 0) + (near ? q.nz * 0.6 : 0);
      b.still = 0; b.cleared = (b.cleared || 0) + 0.25; return;
    }
    b.cleared = 0;
    b.vx = b.vz = b.w = 0; b.rest = true; b.knocked = false;
    const S = this.shelves; if (S && !S.saveAt) S.saveAt = k.G.t + 1.5;
  },
  // The floor before each doorway and the way from it to the aisle down the middle (src/furnish.js keeps the same clear of furniture):
  // which way is out of it sideways (along the wall the door is in), and which way is into the room.
  _doors(k, R) {
    const out = [], P = k.plan, mx = (R.x0 + R.x1) / 2, mz = (R.z0 + R.z1) / 2, longZ = R.z1 - R.z0 > R.x1 - R.x0;
    for (const d of P.doorsOf ? P.doorsOf(R.id) : []) {
      if (Math.abs((d.y || 0) - R.y) > 0.3) continue;
      if (d.x1 - d.x0 < d.z1 - d.z0) { const wx = (d.x0 + d.x1) / 2, s = mx > wx ? 1 : -1, to = longZ ? mx : wx + s * 1.3; out.push({ x0: Math.min(wx, to), x1: Math.max(wx, to), z0: d.z0 - 0.3, z1: d.z1 + 0.3, nx: s, nz: 0, side: 'z', c: (d.z0 + d.z1) / 2, wall: wx }); }
      else { const wz = (d.z0 + d.z1) / 2, s = mz > wz ? 1 : -1, to = longZ ? wz + s * 1.3 : mz; out.push({ x0: d.x0 - 0.3, x1: d.x1 + 0.3, z0: Math.min(wz, to), z1: Math.max(wz, to), nx: 0, nz: s, side: 'x', c: (d.x0 + d.x1) / 2, wall: wz }); }
    }
    return out;
  },

  // ---- sounds: every one made by the thing itself ----
  _sound(k, b, f) {
    const t = k.G.t; if (t - (this.sndT || 0) < 0.05) return; this.sndT = t;
    const s = k.synth, p = k.v.pos, g = Math.max(0, 1 - Math.hypot(p.x - b.x, p.z - b.z) / 22) * Math.min(1, 0.3 + f * 0.2); if (!s || g <= 0.02) return;
    const snd = b.K.snd;
    if (snd === 'cage') { s.note(520 + Math.random() * 200, 0.18, { type: 'square', vol: 0.014 * g, to: 380 }); s.note(1250 + Math.random() * 300, 0.12, { type: 'triangle', vol: 0.016 * g }); s.noise(0.07, { vol: 0.04 * g, lp: 3000 }); }
    else if (snd === 'jack') { s.note(95 + Math.random() * 20, 0.16, { type: 'square', vol: 0.03 * g, to: 70 }); for (let i = 0; i < 3; i++) s.note(700 + Math.random() * 500, 0.06, { type: 'square', vol: 0.01 * g, at: 0.03 + i * 0.05 }); }      // (a clunk, and the forks rattling)
    else if (snd === 'cart') { s.note(180 + Math.random() * 40, 0.12, { type: 'square', vol: 0.025 * g, to: 120 }); s.noise(0.06, { vol: 0.04 * g, lp: 2200 }); }
    else { s.note(150 + Math.random() * 40, 0.1, { type: 'square', vol: 0.03 * g, to: 100 }); s.noise(0.07, { vol: 0.05 * g, lp: 1300 }); }
  },

  // ---- kept, and put back ----
  /** Where those that have moved are now: [[index, x, z, yaw, tip, ta, lying, y], ...] (src/shelves.js keeps it with its own). */
  state() {
    const f = v => Math.round(v * 1000) / 1000, out = [];
    for (const b of this.bodies) { const h = b.home; if (Math.abs(b.x - h.x) + Math.abs(b.z - h.z) + Math.abs(b.yaw - h.yaw) + b.tip + Math.abs(b.y - h.y) > 1e-3) out.push([b.i, f(b.x), f(b.z), f(b.yaw), f(b.tip), f(b.ta), b.lying ? 1 : 0, f(b.y)]); }
    return out;
  },
  restore(list) {
    for (const e of list || []) {
      const b = this.bodies[e[0]]; if (!b || e.length < 8 || !e.every(Number.isFinite)) continue;
      [, b.x, b.z, b.yaw, b.tip, b.ta, , b.y] = e; b.lying = !!e[6]; b.psi = b.yaw; if (b.y < b.R.y + 0.02) b.under = null;
      if (!b.lying && b.tip > 0.01) { b.tip = 0; }      // (left rocking: it has settled since)
      this._fp(b); this._place(b);
    }
  },
  reset(k) {
    if (!this.bodies || !this.bodies.length) return;
    for (const b of this.bodies) {
      const h = b.home; b.x = h.x; b.z = h.z; b.yaw = b.psi = h.yaw; b.y = h.y; b.vx = b.vz = b.vy = b.w = b.tip = b.tw = 0; b.lying = false; b.falling = false; b.rest = true; b.still = 0; b.shake = 0; b.pin = 0; b.loose = 0; b.pushedAt = -99;
      if (b.kind === 'top') b.under = this.bodies[b.i - 1];
      this._fp(b); this._place(b);
    }
    this.awake.length = 0;
    // and then as they were left, if they were: kept with the shelving's own, and good while the shelving's is (src/shelves.js reset)
    let sv = null; try { sv = JSON.parse(localStorage.getItem(SHELVES_KEY) || 'null'); } catch { sv = null; }
    const S = features.find(q => q.id === 'shelves'), L = k.G.loose;
    if (sv && sv.v === 1 && sv.made === k.plan.made && S && S.units && sv.n === S.units.length && L && sv.ns === L.stock.length && sv.nc === this.bodies.length) this.restore(sv.carts);
  },
});

function toward0(v, d) { return v > d ? v - d : v < -d ? v + d : 0; }

// A footprint (a box turned any way: fp) against a box square to the axes (o): null, or where they meet (n: out of o, into fp).
function boxBox(f, o, c) {
  const ox = (o.x0 + o.x1) / 2, oz = (o.z0 + o.z1) / 2, hx = (o.x1 - o.x0) / 2, hz = (o.z1 - o.z0) / 2;
  return sat(f.x, f.z, f.ax, f.az, f.a, f.b, ox, oz, 0, 1, hz, hx, c);
}
function obbObb(f, g, c) { return sat(f.x, f.z, f.ax, f.az, f.a, f.b, g.x, g.z, g.ax, g.az, g.a, g.b, c); }
// Separating axes, for two boxes on the floor (centre, the unit along a, half-sizes a along and b across): the axis they overlap
// least on is the way out (n points from the second into the first); where they touch is taken as the deepest corner of either.
function sat(x1, z1, a1x, a1z, ea1, eb1, x2, z2, a2x, a2z, ea2, eb2, c) {
  const dx = x1 - x2, dz = z1 - z2, axes = [a1x, a1z, a1z, -a1x, a2x, a2z, a2z, -a2x];
  let best = Infinity, bx = 0, bz = 0;
  for (let i = 0; i < 8; i += 2) {
    const ux = axes[i], uz = axes[i + 1];
    const r1 = ea1 * Math.abs(a1x * ux + a1z * uz) + eb1 * Math.abs(a1z * ux - a1x * uz), r2 = ea2 * Math.abs(a2x * ux + a2z * uz) + eb2 * Math.abs(a2z * ux - a2x * uz), dd = dx * ux + dz * uz, o = r1 + r2 - Math.abs(dd);
    if (o <= 0) return null;
    if (o < best) { best = o; bx = dd < 0 ? -ux : ux; bz = dd < 0 ? -uz : uz; }
  }
  // the contact: the corner of the first furthest into the second
  let px = 0, pz = 0, pd = Infinity;
  for (let s1 = -1; s1 <= 1; s1 += 2) for (let s2 = -1; s2 <= 1; s2 += 2) {
    const cx = x1 + a1x * ea1 * s1 + a1z * eb1 * s2, cz = z1 + a1z * ea1 * s1 - a1x * eb1 * s2, q = cx * bx + cz * bz; if (q < pd) { pd = q; px = cx; pz = cz; }
  }
  c.nx = bx; c.nz = bz; c.d = best; c.x = px; c.z = pz;
  return c;
}
