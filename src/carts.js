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
//   * The pallet truck rolls only along its length: a toy at a run sends it a metre or two (the owner, 2026-12-09). Hit off its
//     middle it swings round on its steer wheels, about the rollers under its forks; its forks rattle, and it never tips. It is
//     solid only where it is (low forks to hop over, the pump, the tiller), as the forklift is (forks, mast, cab).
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
//
// And everywhere else, what src/knockables.js says can be knocked about (the owner, 2026-12-08: "desks in offices, etc.
// basically across the board, we want you to be able to knock stuff around!"), drawn apart by src/furnish.js in the same way
// and moved by the same rules:
//   * A desk, a meeting table, a printer, an armchair (a nudge): heavy, it never tips; it slides and turns, only when hit hard,
//     and a toy leaning on it creeps it along. It is its own solid boxes (a compound): a car still goes under a desk between its
//     side and its drawers, and only a drone meets its top. What is on it (its papers, its mug, its lamp) rides it, a body each,
//     and comes off when it is shoved from under them, or when a drone knocks them off.
//   * A plant, a bin, a coat stand, a water cooler: light and tall for their foot; hit hard, over they go.
// And in every room src/knockables.js physRoom allows (the owner, 2026-12-08: "We need the physics shelves and rolling things
// everywhere now"), what is on wheels, the crates and the pallets, as in the shelving store, but put back every session.
// None of that is kept: every session the building is tidy again (the owner, 2026-12-08), and a crash has no effect on the
// robots. Nothing comes to rest in a doorway; a heavy one never goes into the floor a room keeps clear (its doorways, the aisle
// and the ways to it, the stairs: src/furnish.js); nothing goes up to a picture (src/knockables.js artGuards); and whatever
// weighs what it may, it gives way to a toy it has been holding down for half a second.

import { feature, features } from './features.js';
import { SHELF_ROOMS } from './shelfplan.js';
import { KEY as SHELVES_KEY } from './shelves.js';
import { confine, solidsNear, GRAVITY } from './plan.js';
import { artGuards, KINDS, MOVER_KIND, LANES } from './knockables.js';
import { LOWMEM } from './budget.js';

// By kind. m: how heavy (the toy is 1; per: more for each thing it is laden with); wheels: castor (swivel), fixed (along its
// length) or none; roll: how fast it slows rolling (m/s2; laden: + per each); side: sliding, across its wheels or without any;
// push: hit slower than this (m/s) it does not move at all (the toy stops); tip: tall enough to go over; snd: what it sounds like.
const KIND = {
  cage: { m: 3, per: 3.5, wheels: 'castor', roll: 0.35, rollPer: 0.25, side: 7, tip: true, snd: 'cage' },
  cart: { m: 2, per: 3, wheels: 'castor', roll: 0.3, rollPer: 0.3, side: 6, snd: 'cart' },
  dolly: { m: 7, wheels: 'castor', roll: 0.45, side: 7, tip: true, snd: 'wood' },
  tables: { m: 8, wheels: 'castor', roll: 0.5, side: 7, tip: true, snd: 'cart' },
  // a pallet truck: light for its size on its nylon rollers (the owner, 2026-12-09: "this thing should be on wheels and should
  // move if I actually hit it"): a toy at a run sends it rolling a metre or two along its length; hit off its middle, it swings
  // round on its steer wheels, about the rollers under its forks (pivot: that far along its length from its middle; spin: how
  // soon its turning dies away). Its own solid boxes (compound): low forks to hop over, the pump, the tiller.
  jack: { m: 3.5, wheels: 'fixed', roll: 0.45, side: 5, push: 0.35, compound: true, pivot: 0.62, spin: 1.4, spinF: 0.9, rattle: true, snd: 'jack' },
  lift: { m: 30, wheels: 'fixed', roll: 2.5, side: 10, push: 1.2, heavy: true, compound: true, snd: 'jack' },      // (its forks low, its mast and its cab: not one block)
  crate: { m: 6, wheels: null, side: 4.5, push: 2.4, snd: 'wood' },
  top: { m: 3, wheels: null, side: 4.0, push: 1.2, snd: 'wood' },
  pallets: { m: 1.5, wheels: null, side: 3.5, push: 0.9, snd: 'wood' },
  wrapped: { m: 8, wheels: null, side: 5, push: 2.6, snd: 'wood' },
  // a crate, wrapped furniture, out of the shelving store: as there, but a toy leaning on one creeps it along (as on a desk),
  // so that one shoved against the toy in a corner is never a wall it cannot get out past
  tcrate: { m: 6, wheels: null, side: 4.5, push: 2.4, heavy: true, nudge: true, creep: 0.25, snd: 'wood' },
  twrapped: { m: 8, wheels: null, side: 5, push: 2.6, heavy: true, nudge: true, creep: 0.2, snd: 'wood' },
  dumpster: { m: 14, wheels: 'castor', roll: 1.2, side: 8, push: 0.8, heavy: true, snd: 'cart' },      // (a wheelie bin the size of a car: it trundles off when shoved, and never tips)
};
// What can be knocked about elsewhere (src/knockables.js). nudge: heavy, never tips, and a toy leaning on it creeps it along
// (creep: how much of the toy's speed into it); compound: it is its own solid boxes, not one block; hcK: how high its weight sits,
// of how tall it is; lever: hit anywhere hard enough, how readily it goes over (a coat stand: its foot is knocked from under it).
// A rider (a desk's papers, its mug) stands on another and goes where that one goes until it is shoved from under it.
Object.assign(KIND, {
  desk: { m: 3.5, wheels: null, side: 2.8, push: 1.8, heavy: true, nudge: true, creep: 0.22, compound: true, snd: 'wood' },
  mtable: { m: 5, wheels: null, side: 3.2, push: 2.0, heavy: true, nudge: true, creep: 0.18, compound: true, snd: 'wood' },
  ctable: { m: 2, wheels: null, side: 3, push: 1.0, nudge: true, creep: 0.3, compound: true, snd: 'wood' },
  printer: { m: 4, wheels: null, side: 3, push: 1.7, heavy: true, nudge: true, creep: 0.2, snd: 'cart' },
  armchair: { m: 3, wheels: null, side: 3, push: 1.4, heavy: true, nudge: true, creep: 0.28, snd: 'soft' },
  cooler: { m: 3, wheels: null, side: 4.5, push: 0.6, tip: true, hcK: 0.55, lever: 0.55, snd: 'plastic' },
  plant: { m: 2.4, wheels: null, side: 4.5, push: 0.5, tip: true, hcK: 0.22, lever: 0.7, snd: 'pot' },
  bin: { m: 0.7, wheels: null, side: 3.5, tip: true, hcK: 0.45, lever: 1.3, snd: 'bin' },
  coatstand: { m: 1.6, wheels: null, side: 4, tip: true, hcK: 0.5, lever: 1.0, snd: 'wood' },
  kickstool: { m: 1.4, wheels: 'castor', roll: 0.9, side: 6, tip: true, hcK: 0.4, lever: 0.5, snd: 'bin' },
  papers: { m: 0.35, wheels: null, side: 3.0, rider: true, snd: 'paper' },
  sheets: { m: 0.2, wheels: null, side: 2.6, rider: true, snd: 'paper' },
  book: { m: 0.4, wheels: null, side: 3.2, rider: true, snd: 'paper' },
  mug: { m: 0.25, wheels: null, side: 3.0, rider: true, tip: true, hcK: 0.45, lever: 1.2, snd: 'mug' },
  lamp: { m: 0.9, wheels: null, side: 3.5, rider: true, tip: true, hcK: 0.55, lever: 0.9, snd: 'bin' },
});
Object.assign(KIND, KINDS);      // (and those the public rooms' and the teaching rooms' tables bring: src/knock/public.js, src/knock/teaching.js)
const KIND_OF = MOVER_KIND;
const STEP = 1 / 60, KEEP = 'carts';
const GATE = LOWMEM ? 12 : 16;      // drawn only with the toy this near the room (metres), on its level
const CAP = LOWMEM ? 40 : 120;      // on the move at once, at most: past it, what has been moving longest settles where it is
const SLEEP = 6;                    // seconds awake, and it settles where it is (unless it is in somebody's way)
const SUBS = LOWMEM ? 2 : 4;        // steps of a frame, at most
const NONE = [];
const E_WALL = 0.25, E_BODY = 0.3, E_TOY = 0.15;
const SLACK = 1.2;              // a rope hooked between two posts comes off its hook pulled this much longer than it hangs
const CRASH_V = 1.6;            // a body on wheels going this fast into the shelving: a crash (and the toy's, if it pushed it)

feature({
  id: 'carts',

  init(k) {
    const t0 = performance.now(), P = k.plan, marks = (P.marks || []).filter(m => m.kind === 'mover' && (SHELF_ROOMS.has(m.room) || m.tidy || (m.knock && KIND[m.knock])));
    this.k = k; this.bodies = []; this.kept = []; this.links = []; this.byRoom = new Map(); this.awake = []; this.log = []; this._c = { nx: 0, nz: 0, d: 0, x: 0, z: 0 }; this._cb = { nx: 0, nz: 0, d: 0, inside: false };
    if (!marks.length) return;
    const T = k.THREE;
    // the bodies: one for each part (a crate on a crate is two; a desk and each thing on it), centred on its footprint
    for (const m of marks) {
      const R = P.byId[m.room]; if (!R) continue;
      const kind0 = m.knock || (m.type === 'wrappedFurniture' ? (m.meta.kind === 'dolly' ? 'dolly' : 'wrapped') : KIND_OF[m.type]), kind = m.tidy && KIND['t' + kind0] ? 't' + kind0 : kind0, keep = !m.knock && !m.tidy;      // (keep: in the shelving store, where it is left is kept; tidy: on wheels elsewhere, put back every session)
      let under = null; const own = [], ropes = [];
      for (const pt of m.parts) {
        if (pt.name.startsWith('rope:')) { ropes.push(pt); continue; }      // (a rope hooked between two of its parts: a link, below)
        let u0 = Infinity, u1 = -Infinity, d0 = Infinity, d1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const s of pt.solids) { u0 = Math.min(u0, s[0]); u1 = Math.max(u1, s[1]); y0 = Math.min(y0, s[2]); y1 = Math.max(y1, s[3]); d0 = Math.min(d0, s[4]); d1 = Math.max(d1, s[5]); }
        if (!(u1 > u0)) continue;
        const top = pt.name === 'top' || pt.name.startsWith('top:'), mine = pt.name.startsWith('own:'), pk = top ? (pt.name === 'top' ? 'top' : pt.name.slice(4).split('#')[0]) : mine ? pt.name.slice(4).split('#')[0] : kind, K = KIND[pk];      // (on top of the one before: a crate's crate, a desk's mug; own: a thing of its own that came with it, a kids' table's chair)
        if (!K || (top && !under)) continue;
        const cu = (u0 + u1) / 2, cd = (d0 + d1) / 2, hu = (u1 - u0) / 2, hd = (d1 - d0) / 2, h = y1 - (top ? y0 : 0);
        const load = m.meta.load || 0, vol = hu * hd * h * 4;
        const M = kind === 'pallets' ? K.m * (m.meta.n || 3) : ((kind === 'crate' || kind === 'tcrate') && !m.knock) || pk === 'top' ? K.m + 5 * vol : K.m + (K.per || 0) * load;
        const yaw = Math.atan2(m.fx, m.fz), x = m.x + cu * m.fz + cd * m.fx, z = m.z - cu * m.fx + cd * m.fz, yb = top ? y0 : 0;
        const b = {
          i: this.bodies.length, R, K, kind: pk, type: m.type, hu, hd, h, M, I: M * (hu * hu + hd * hd) / 3, load, keep,
          hc: K.hcK ? h * K.hcK : Math.min(h * 0.5, 0.3 + (h - 0.3) * (load ? 0.35 : 0.5)),       // (how high its weight sits: lower, laden)
          roll: (K.roll || 0) + (K.rollPer || 0) * load,
          home: { x, z, yaw, y: R.y + yb }, cu, cd, y0: yb, ride: top ? yb - under.y0 : 0,
          x, z, y: R.y + yb, yaw, vx: 0, vz: 0, vy: 0, w: 0, psi: yaw, tip: 0, tw: 0, ta: 0, lying: false,
          under: top ? under : null, rest: true, still: 0, shake: 0, cool: 0, pushedAt: -99, crashT: -99, geo: pt.geo,
          fp: { x, z, a: 0, b: 0, ax: 0, az: 0, top: 0 },      // its footprint as it is now (_fp)
          // a compound: its own solid boxes, about its middle ([u0, u1, y0, y1, d0, d1], u across, d out, y up from its foot)
          boxes: K.compound && pt.solids.length > 1 ? pt.solids.map(q => [q[0] - cu, q[1] - cu, q[2] - yb, q[3] - yb, q[4] - cd, q[5] - cd]) : null,
        };
        b.under0 = b.under;
        if (!top && !mine) under = b;
        if (!top) own.push(b);
        this._fp(b);
        if (keep) { b.k = this.kept.length; this.kept.push(b); }
        this.bodies.push(b);
        let l = this.byRoom.get(R.id); if (!l) this.byRoom.set(R.id, l = { R, list: [], fixed: null, doors: null, zones: null, solids: [], vis: true }); l.list.push(b);
      }
      for (const pt of ropes) this._link(m, pt, own);
    }
    this.rooms = [...this.byRoom.keys()]; this.sets = [...this.byRoom.values()];
    this.knocks = this.bodies.length - this.kept.length;
    // the solid boxes of every body, as they stand now, for what src/loose.js knocks about (a chair goes under a desk, and off its side)
    for (const b of this.bodies) { b.aabb = (b.boxes || [0]).map(() => ({ x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, body: b })); this.byRoom.get(b.R.id).solids.push(...b.aabb); }
    const L = k.G.loose; if (L) L.bodySolids = id => { const l = this.byRoom.get(id); return l ? l.solids : null; };
    this._draw(k, T);
    k.G.carts = this;
    this.initMs = performance.now() - t0;
  },

  // ---- drawn: each material's parts in one BatchedMesh for each room, one instance a body; a soft shadow under each in a store ----
  _draw(k, T) {
    const mats = (k.G.museum && k.G.museum.fitMats) || {}, groups = new Map();
    this.group = new T.Group(); this.group.name = 'carts'; k.group.add(this.group);
    for (const b of [...this.bodies, ...this.links]) for (const [mat, g] of Object.entries(b.geo)) { const key = b.R.id + '|' + mat; let l = groups.get(key); if (!l) groups.set(key, l = []); l.push([b, g]); }
    this.meshes = []; this.tris = 0;
    const geoOf = (b, g) => {
      const geo = new T.BufferGeometry(), p = new Float32Array(g.p.length);
      for (let i = 0; i < p.length; i += 3) { p[i] = g.p[i] - b.cu; p[i + 1] = g.p[i + 1] - b.y0; p[i + 2] = g.p[i + 2] - b.cd; }      // (about its footprint's middle, on the floor)
      geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('normal', new T.BufferAttribute(g.n, 3, true)); geo.setAttribute('color', new T.BufferAttribute(g.c, 3, true)); geo.setIndex(new T.BufferAttribute(g.i, 1));
      return geo;
    };
    for (const [key, list] of groups) {
      const mat = key.slice(key.indexOf('|') + 1), geos = list.map(([b, g]) => geoOf(b, g)), nv = geos.reduce((n, g) => n + g.attributes.position.count, 0), ni = geos.reduce((n, g) => n + g.index.count, 0);
      const material = mats[mat] || new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
      const mesh = new T.BatchedMesh(list.length, nv, ni, material); mesh.name = (list[0][0].keep ? 'carts ' : 'knock ') + mat + ' ' + list[0][0].R.id; mesh.frustumCulled = false; mesh.perObjectFrustumCulled = false; mesh.sortObjects = false;
      list.forEach(([b], i) => { const id = mesh.addInstance(mesh.addGeometry(geos[i])); (b.inst || (b.inst = [])).push([mesh, id]); geos[i].dispose(); });
      const set = this.byRoom.get(list[0][0].R.id); (set.meshes || (set.meshes = [])).push(mesh);
      mesh.userData.room = list[0][0].R; this.meshes.push(mesh); this.group.add(mesh); this.tris += ni / 3;
    }
    for (const b of [...this.bodies, ...this.links]) b.geo = null;      // (on the card now)
    // the shadows: a soft dark patch on the floor, the size of each one's footprint
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    { const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    const tex = new T.CanvasTexture(cv);
    this.shadow = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x000000, alphaMap: tex, transparent: true, opacity: 0.42, depthWrite: false }), Math.max(1, this.kept.length));
    this.shadow.frustumCulled = false; this.shadow.renderOrder = -1; this.shadow.name = 'carts shadows'; this.group.add(this.shadow); this.shadow.visible = this.kept.length > 0;
    this._lm = new T.Matrix4(); this._la = new T.Vector3(); this._lb = new T.Vector3(); this._lx = new T.Vector3(); this._ly = new T.Vector3(); this._lz = new T.Vector3(); this._ls = new T.Vector3();      // (for the ropes)
    this._m = new T.Matrix4(); this._r = new T.Matrix4(); this._t = new T.Matrix4(); this._q = new T.Quaternion(); this._a = new T.Vector3(); this._p = new T.Vector3(); this._s = new T.Vector3(1, 1, 1); this._e = new T.Euler();
    for (const b of this.bodies) this._place(b);
    for (const l of this.links) this._rope(l);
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
    if (b.links) { (b.mw || (b.mw = new m.constructor())).copy(m); for (const l of b.links) this._rope(l); }      // (a post: the ropes hooked on it go with it)
    this._solids(b);
    if (!b.keep) return;      // (a soft shadow only in a shelving store: the fit-out has none anywhere else)
    const f = b.fp; this._p.set(f.x, b.R.y + 0.006 + b.k * 0.0001, f.z); this._q.setFromAxisAngle(this._a.set(0, 1, 0), Math.atan2(f.ax, f.az));
    this._s.set(f.b * 2 + 0.25, 1, f.a * 2 + 0.25); if (b.under && b.y > b.R.y + 0.05) this._s.set(0.001, 1, 0.001);      // (a crate on a crate casts none on the floor)
    this.shadow.setMatrixAt(b.k, this._m.compose(this._p, this._q, this._s)); this.shadow.instanceMatrix.needsUpdate = true; this._s.set(1, 1, 1);
  },
  // A rope hooked between two posts of one thing (a row of stanchions: part 'rope:i-j', between its i-th and j-th own parts): drawn
  // from hook to hook however the posts stand, a length of it a unit long; pulled past its slack it comes off the hook of the post
  // that has gone furthest, and hangs from the other to the floor, dragged along by it. Nothing solid: the toy goes through it.
  _link(m, pt, own) {
    const [i, j] = pt.name.slice(5).split('-').map(Number), a = own[i], b = own[j]; if (!a || !b || a === b) return;
    let u0 = Infinity, u1 = -Infinity, y0 = Infinity, y1 = -Infinity, d0 = Infinity, d1 = -Infinity;
    for (const q of pt.solids) { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[1]); y0 = Math.min(y0, q[2]); y1 = Math.max(y1, q[3]); d0 = Math.min(d0, q[4]); d1 = Math.max(d1, q[5]); }
    const yh = (y0 + y1) / 2, dm = (d0 + d1) / 2, len = Math.abs(b.cu - a.cu) || 1, um = (a.cu + b.cu) / 2, geo = {};
    for (const [mat, g] of Object.entries(pt.geo)) { const p = new Float32Array(g.p.length); for (let q = 0; q < p.length; q += 3) { p[q] = (g.p[q] - um) / len; p[q + 1] = g.p[q + 1] - yh; p[q + 2] = g.p[q + 2] - dm; } geo[mat] = { ...g, p }; }      // (a unit long along x, about its middle)
    const l = { R: a.R, keep: false, cu: 0, y0: 0, cd: 0, geo, a, b, ha: [0, yh - a.y0, dm - a.cd], hb: [0, yh - b.y0, dm - b.cd], len, drop: null, P: { x: 0, z: 0 } };
    (a.links || (a.links = [])).push(l); (b.links || (b.links = [])).push(l); this.links.push(l);
  },
  _rope(l) {
    if (!l.inst || !l.a.mw || !l.b.mw) return;
    const A = this._la, B = this._lb, floor = l.R.y + 0.03;
    if (!l.drop) {
      A.set(l.ha[0], l.ha[1], l.ha[2]).applyMatrix4(l.a.mw); B.set(l.hb[0], l.hb[1], l.hb[2]).applyMatrix4(l.b.mw);
      if (A.distanceTo(B) > l.len * SLACK && !this._tidy) {
        const off = q => Math.hypot(q.x - q.home.x, q.z - q.home.z) + q.tip + (q.lying ? 1 : 0), free = off(l.b) >= off(l.a) ? l.b : l.a, P = free === l.b ? B : A;
        l.drop = free === l.b ? l.a : l.b; l.P.x = P.x; l.P.z = P.z; this._sound(this.k, l.drop, 1.2);      // (off its hook: it hangs from the other)
      }
    }
    if (l.drop) {
      const h = l.drop === l.a ? l.ha : l.hb; A.set(h[0], h[1], h[2]).applyMatrix4(l.drop.mw);
      const dy = Math.max(0, A.y - floor), reach = Math.sqrt(Math.max(0, l.len * l.len - dy * dy)), dx = l.P.x - A.x, dz = l.P.z - A.z, dh = Math.hypot(dx, dz);
      if (dh > reach) { const f = reach / dh; l.P.x = A.x + dx * f; l.P.z = A.z + dz * f; }      // (dragged along by the post it hangs from)
      B.set(l.P.x, floor, l.P.z);
    }
    const L = Math.max(1e-3, A.distanceTo(B)), ex = this._lx.subVectors(B, A).multiplyScalar(1 / L), ez = this._lz.crossVectors(ex, this._ly.set(0, 1, 0));
    if (ez.lengthSq() < 1e-6) ez.set(0, 0, 1); else ez.normalize();
    const ey = this._ly.crossVectors(ez, ex), m = this._lm.makeBasis(ex, ey, ez).scale(this._ls.set(L, 1, 1));
    m.setPosition((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    for (const [mesh, id] of l.inst) mesh.setMatrixAt(id, m);
  },
  // Its solid boxes where it is now, square to the axes (src/loose.js): each box of a compound, or its footprint, as high as it stands.
  _solids(b) {
    const A = b.aabb; if (!A) return;
    if (b.boxes && !b.tip && !b.lying) {
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
      for (let i = 0; i < A.length; i++) {
        const q = b.boxes[i], o = A[i], uc = (q[0] + q[1]) / 2, dc = (q[4] + q[5]) / 2, hu = (q[1] - q[0]) / 2, hd = (q[5] - q[4]) / 2, ex = Math.abs(c) * hu + Math.abs(s) * hd, ez = Math.abs(s) * hu + Math.abs(c) * hd;
        const x = b.x + uc * c + dc * s, z = b.z - uc * s + dc * c;
        o.x0 = x - ex; o.x1 = x + ex; o.z0 = z - ez; o.z1 = z + ez; o.y0 = b.y + q[2]; o.y1 = b.y + q[3];
      }
      return;
    }
    const f = b.fp, ex = Math.abs(f.ax) * f.a + Math.abs(f.az) * f.b, ez = Math.abs(f.az) * f.a + Math.abs(f.ax) * f.b;
    for (const o of A) { o.x0 = f.x - ex; o.x1 = f.x + ex; o.z0 = f.z - ez; o.z1 = f.z + ez; o.y0 = b.y; o.y1 = b.y + f.top; }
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

  active() { return this.bodies.length > 0; },      // (each frame, if only to say which rooms' meshes are drawn)

  update(dt, k) {
    const v = k.v, G = k.G, p = v.pos;
    // drawn only with the toy within GATE of the room, on its level
    for (const st of this.sets) { const R = st.R, on = p.x > R.x0 - GATE && p.x < R.x1 + GATE && p.z > R.z0 - GATE && p.z < R.z1 + GATE && Math.abs(p.y - R.y) < 4; if (on !== st.vis) { st.vis = on; for (const m of st.meshes || []) m.visible = on; if (st.list[0].keep) this.shadow.visible = on; } }
    if (!(dt > 0)) return;      // (a clock that has gone back, as a test's can: nothing moves)
    dt = Math.min(dt, 0.05);
    const set = this.byRoom.get(G.roomId);
    if (set && !v.ghost && !G.held) this._toy(k, v, set, dt);
    if (!this.awake.length) return;
    const n = Math.min(SUBS, Math.max(1, Math.ceil(dt / STEP))), h = dt / n;
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < this.awake.length; i++) this._move(k, this.awake[i], h);
      for (let i = 0; i < this.awake.length; i++) this._collide(k, this.awake[i], h);
    }
    let w = 0;
    for (let i = 0; i < this.awake.length; i++) { const b = this.awake[i]; if (!Number.isFinite(b.x + b.z + b.y + b.vx + b.vz + b.w + b.yaw + b.tip + b.tw)) this._lost(b); b.up = (b.up || 0) + dt; this._settle(k, b, dt); this._place(b); if (!b.rest) this.awake[w++] = b; }
    this.awake.length = w; if (w > (this.peak || 0)) this.peak = w;
    // too many on the move at once (a phone's share is less): the one that has been moving longest settles where it is
    while (this.awake.length > CAP) { let o = 0; for (let i = 1; i < this.awake.length; i++) if (this.awake[i].up > this.awake[o].up) o = i; this._sleep(this.awake[o]); this.awake.splice(o, 1); }
  },
  // Brought to rest where it is, now: standing if it was not far over, lying if it was; what rides it is left where it is.
  _sleep(b) {
    if (!b.lying && b.tip) { if (b.tip > Math.PI / 4) { b.tip = Math.PI / 2; this._lie(b); } else b.tip = 0; }
    if (b.falling || b.y > b.R.y + 1e-3 && !(b.under && this._on(b))) { b.y = b.R.y; b.falling = false; b.under = null; }
    b.vx = b.vz = b.vy = b.w = b.tw = 0; b.shake = 0; b.rest = true; b.up = 0; b.still = 0; this._fp(b); this._place(b);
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
  wakeIn(q) { for (const b of this.kept) { const f = b.fp, e = f.a + f.b; if (f.x + e > q.x0 && f.x - e < q.x1 && f.z + e > q.z0 && f.z - e < q.z1 && b.R.y <= q.y1) this._wake(b); } },
  _wake(b) { if (!b.rest) return; b.rest = false; b.still = 0; this.awake.push(b); for (const o of this.byRoom.get(b.R.id).list) if (o.under === b) this._wake(o); },

  // ---- the toy against them ----
  _toy(k, v, set, dt) {
    const p = v.pos, r = (v.radius || 0.19), fly = v.kind === 'drone', y0 = fly ? p.y - 0.12 : p.y, y1 = fly ? p.y + 0.12 : p.y + 0.24, mT = fly ? 0.5 : 1, x0 = p.x, z0 = p.z;
    for (const b of set.list) {
      const f = b.fp;
      if (y0 > b.y + f.top || y1 < b.y + 0.02) continue;
      const rx = p.x - f.x, rz = p.z - f.z;
      if (rx * rx + rz * rz > (f.a + f.b + r) ** 2) continue;
      // where it meets the toy: its footprint, or (a compound: a desk) the nearest of its own boxes at the toy's height
      let c = null;
      if (b.boxes && !b.tip && !b.lying) {
        const cs = Math.cos(b.yaw), sn = Math.sin(b.yaw), bf = this._bf || (this._bf = { x: 0, z: 0, ax: 0, az: 0, a: 0, b: 0 }), cb = this._cb2 || (this._cb2 = { nx: 0, nz: 0, d: 0, inside: false });
        for (const q of b.boxes) {
          if (y0 > b.y + q[3] || y1 < b.y + q[2] + 0.02) continue;
          const uc = (q[0] + q[1]) / 2, dc = (q[4] + q[5]) / 2;
          bf.x = b.x + uc * cs + dc * sn; bf.z = b.z - uc * sn + dc * cs; bf.ax = sn; bf.az = cs; bf.a = (q[5] - q[4]) / 2; bf.b = (q[1] - q[0]) / 2;
          const t = touch(p, r, bf, cb); if (t && (!c || t.d > c.d)) { c = this._cb; c.nx = t.nx; c.nz = t.nz; c.d = t.d; c.inside = t.inside; }
        }
      } else c = touch(p, r, f, this._cb);
      if (!c) { if (b.pin) b.pin = 0; continue; }
      const nx = c.nx, nz = c.nz, depth = c.d, inside = c.inside;
      const cx = p.x - nx * r, cz = p.z - nz * r, qx = cx - b.x, qz = cz - b.z;
      const kk = qz * nx - qx * nz, vbx = b.vx + b.w * qz, vbz = b.vz - b.w * qx, vn = (v.vel.x - vbx) * nx + (v.vel.z - vbz) * nz;      // (into it: < 0)
      const hitY = Math.max(0, (fly ? p.y : p.y + 0.12) - b.y);
      const still = (b.rest || b.K.heavy) && b.K.push && -vn < b.K.push && !b.lying;      // (a heavy one cannot be leant on along either: it is shoved only by a blow)
      if (still || b.under && !b.K.rider && !b.lying && b.y > b.R.y + 0.05 && -vn < 0.6) {
        // too slow to shift it: it is the toy that stops (and a heavy one leant on creeps along)
        const mv = inside ? Math.min(depth, 2.5 * dt) : depth; p.x += nx * mv; p.z += nz * mv;
        if (vn < 0) { v.vel.x -= nx * vn * (1 + E_TOY); v.vel.z -= nz * vn * (1 + E_TOY); if (-vn > 0.8) { this._sound(k, b, -vn * 0.6); b.shake = Math.max(b.shake, Math.min(0.5, b.K.nudge ? 0.12 : -vn * 0.06)); this._wake(b); } }
        if (b.K.creep && vn < -0.02) { this._wake(b); const cr = b.K.creep * 1.1 * dt; b.x -= nx * cr; b.z -= nz * cr; b.still = 0; this._fp(b); }      // (about a quarter of a metre a second, leant on)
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
        if ((b.K.heavy || b.K.rattle) && -vn > 0.8) b.shake = Math.max(b.shake, Math.min(0.6, -vn * 0.08));      // (its forks rattle)
        if (k.G.tm && b.keep && -vn > 3 && !b.knocked) { b.knocked = true; k.G.tm.event('cart', null, { kind: b.kind, v: +(-vn).toFixed(1) }); }      // (knocked about elsewhere: nothing is sent)
      }
      this._pin(k, b, p, nx, nz, depth, dt);
      this._fp(b);
    }
    if (p.x !== x0 || p.z !== z0) confine(k.plan, p, r, fly, null, true);      // (the walls have the last word)
  },
  // A toy pressed hard into one for a while (against a wall, say, or under one that has come down on it): the thing gives way,
  // slowly, whatever it weighs. Never trapped.
  _pin(k, b, p, nx, nz, depth, dt) {
    if (depth < (b.keep ? 0.07 : 0.05)) { b.pin = 0; return; }
    b.pin = (b.pin || 0) + dt; if (b.pin < 0.5) return;
    this._wake(b); b.x -= nx * 0.8 * dt; b.z -= nz * 0.8 * dt; b.vx = -nx * 0.4; b.vz = -nz * 0.4;
  },
  // An impulse (jx, jz) at its foot, with turning jw, from something hitting it at height hy: off it goes, and a tall one rocks.
  _impulse(b, jx, jz, jw, hy, k) {
    const dvx = jx / b.M, dvz = jz / b.M; b.vx += dvx; b.vz += dvz; b.w += jw / b.I;
    if (Math.hypot(dvx, dvz) > 0.45) for (const o of this.byRoom.get(b.R.id).list) if (o.under === b && !o.falling) { o.loose = 0.7; o.vx = b.vx - dvx * 1.6; o.vz = b.vz - dvz * 1.6; }      // (shoved hard, it goes from under what is on it, which is left behind and comes off)
    if (b.K.tip && !b.lying) {
      // hit high, its top is pushed over; hit low, its foot is knocked from under it (a little; a light thing tall for its foot, a lot)
      const dv = Math.hypot(dvx, dvz), lever = Math.max(b.K.lever || -Infinity, (hy - b.hc * 0.7) / this._ik(b));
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
    if (b.under && (!b.lying || b.K.rider)) {      // (a mug lying on its side on the desk still rides it)
      const u = b.under, f = u.fp;
      if (this._on(b)) {
        if (b.loose > 0) b.loose -= h;
        const dvx = u.vx - b.vx, dvz = u.vz - b.vz, dv = Math.hypot(dvx, dvz), grip = (b.loose > 0 ? 0 : 3.5) * h;      // (it is dragged along by the one under it, as far as friction will)
        if (dv <= grip) { b.vx = u.vx; b.vz = u.vz; } else { b.vx += dvx / dv * grip; b.vz += dvz / dv * grip; }
        b.y = u.y + b.ride; b.vy = 0;
        if (b.K.tip && !b.lying && (b.tip > 0 || b.tw > 0)) { const e = this._ex(b), al = GRAVITY * (b.hc * Math.sin(b.tip) - e * Math.cos(b.tip)) / this._ik(b); b.tw += al * h; b.tw *= Math.exp(-0.4 * h); b.tip += b.tw * h; if (b.tip <= 0) { b.tip = 0; b.tw = 0; } if (b.tip >= Math.PI / 2) { b.tip = Math.PI / 2; this._sound(k, b, 2); b.tw = 0; this._lie(b); } }      // (a lamp knocked over where it stands, on the desk)
        b.x += b.vx * h; b.z += b.vz * h; b.yaw += (b.w = u.w) * h; this._fp(b); return;
      }
      if (!b.falling) { b.falling = true; if (!b.lying) this._rock(b, Math.atan2(b.x - f.x, b.z - f.z), 2.5); }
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
    const spin = K.spin != null && !b.lying, cas = K.wheels === 'castor' && !b.lying;
    b.w = toward0(b.w * Math.exp(-(spin ? K.spin : cas ? 1.2 : 4) * h), (spin ? K.spinF : cas ? 0.4 : 3) * h);
    b.x += b.vx * h; b.z += b.vz * h;
    if (K.pivot && !b.lying && b.w) {      // (turning about a point along its length, not its middle: a pallet truck's load rollers)
      const px = b.x + Math.sin(b.yaw) * K.pivot, pz = b.z + Math.cos(b.yaw) * K.pivot; b.yaw += b.w * h; b.x = px - Math.sin(b.yaw) * K.pivot; b.z = pz - Math.cos(b.yaw) * K.pivot;
    } else b.yaw += b.w * h;
    if (b.shake > 0) b.shake = Math.max(0, b.shake - h * 1.6);
    this._fp(b);
  },
  // Is a rider still over the one it rides (and that one standing)?
  _on(b) { const u = b.under, f = u.fp, rx = b.x - f.x, rz = b.z - f.z, la = Math.abs(rx * f.ax + rz * f.az), lb = Math.abs(rx * f.az - rz * f.ax); return !u.tip && !u.lying && la < f.a + 0.02 && lb < f.b + 0.02 && b.y > u.y + b.ride - 0.3; },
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
    if (!set.fixed) set.fixed = solidsNear(k.plan, R, 2.6).filter(o => !o.climb).concat(artGuards(k.museum && k.museum.arts, R));      // (and the floor before a picture: nothing goes up to one)
    const S = this.shelves || (this.shelves = features.find(q => q.id === 'shelves'));
    const rx = Math.abs(f.ax) * f.a + Math.abs(f.az) * f.b, rz = Math.abs(f.az) * f.a + Math.abs(f.ax) * f.b;
    for (let pass = 0; pass < 2; pass++) for (const o of pass ? (S && S.added) || NONE : set.fixed) {
      if (o.x0 > f.x + rx || o.x1 < f.x - rx || o.z0 > f.z + rz || o.z1 < f.z - rz) continue;
      if (o.y1 <= b.y + 0.04 || o.y0 >= b.y + b.fp.top || (o.gate && o.gate.off)) continue;
      const c = boxBox(b.fp, o, this._c); if (!c) continue;
      this._static(k, b, c.nx, c.nz, c.d, c.x, c.z, o.shelf && !o.fallen ? 0.15 : E_WALL, o);
    }
    // a heavy one: the floor the room keeps clear (its doorways, the aisle and the ways to it, the stairs) is a wall to it, unless
    // it has been holding the toy down a while (_pin), when it gives way whichever way it can. In a store that is the way through
    // to somewhere (src/knockables.js LANES), so is it to everything that moves: the pallet truck, shoved, stops at the edge of
    // the way through and not across it (the owner, 2026-12-09: the north range, to the track room)
    if ((b.K.nudge || LANES.has(b.R.id)) && !(b.pin > 1.5)) for (const o of b.zones || (b.zones = this._zones(k, b))) {
      if (o.x0 > f.x + rx || o.x1 < f.x - rx || o.z0 > f.z + rz || o.z1 < f.z - rz) continue;
      const c = boxBox(b.fp, o, this._c); if (!c) continue;
      this._static(k, b, c.nx, c.nz, c.d, c.x, c.z, E_WALL, o);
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
    if (moving && b.up > SLEEP && !b.deep && !b.pin && (b.cleared || 0) === 0 && (!b.under || b.under.rest)) { this._sleep(b); return; }      // (awake too long: it settles where it is)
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
    b.vx = b.vz = b.w = 0; b.rest = true; b.knocked = false; b.up = 0;
    const S = this.shelves; if (b.keep && S && !S.saveAt) S.saveAt = k.G.t + 1.5;
  },
  // The floor of its room a heavy one is kept off (src/furnish.js plan.fitout: clear), less any of it the thing stood on to start with.
  _zones(k, b) {
    const F = k.plan.fitout && k.plan.fitout[b.R.id]; if (!F || !F.clear) return NONE;
    const h = b.home, c = Math.abs(Math.cos(h.yaw)), s = Math.abs(Math.sin(h.yaw)), ex = c * b.hu + s * b.hd + 0.02, ez = s * b.hu + c * b.hd + 0.02;
    return F.clear.filter(z => !(z.x0 < h.x + ex && z.x1 > h.x - ex && z.z0 < h.z + ez && z.z1 > h.z - ez));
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
    else if (snd === 'pot') { s.note(260 + Math.random() * 60, 0.09, { type: 'triangle', vol: 0.03 * g, to: 180 }); s.noise(0.05, { vol: 0.045 * g, lp: 1800 }); }      // (a pot on the floor: a dull knock, earth in it)
    else if (snd === 'bin') { s.note(620 + Math.random() * 160, 0.12, { type: 'triangle', vol: 0.02 * g, to: 520 }); s.noise(0.04, { vol: 0.03 * g, lp: 3500 }); }      // (thin metal)
    else if (snd === 'mug') { s.note(1500 + Math.random() * 300, 0.07, { type: 'triangle', vol: 0.018 * g }); s.note(2300 + Math.random() * 300, 0.05, { type: 'sine', vol: 0.01 * g }); }      // (china on the floor: a clink)
    else if (snd === 'paper') { s.noise(0.08, { vol: 0.03 * g, lp: 5000 }); }      // (a slap of paper)
    else if (snd === 'plastic') { s.note(200 + Math.random() * 50, 0.1, { type: 'triangle', vol: 0.03 * g, to: 150 }); s.noise(0.05, { vol: 0.03 * g, lp: 2600 }); }      // (a hollow plastic cabinet, the water slopping)
    else if (snd === 'soft') { s.note(90 + Math.random() * 20, 0.1, { type: 'sine', vol: 0.04 * g, to: 70 }); s.noise(0.06, { vol: 0.025 * g, lp: 900 }); }      // (an armchair: a thump)
    else { s.note(150 + Math.random() * 40, 0.1, { type: 'square', vol: 0.03 * g, to: 100 }); s.noise(0.07, { vol: 0.05 * g, lp: 1300 }); }
  },

  // ---- kept, and put back ----
  /** Where those in a shelving store that have moved are now: [[index, x, z, yaw, tip, ta, lying, y], ...] (src/shelves.js keeps it
   *  with its own). Only those: what is knocked about anywhere else is put back every session (the owner, 2026-12-08). */
  state() {
    const f = v => Math.round(v * 1000) / 1000, out = [];
    for (const b of this.kept) { const h = b.home; if (Math.abs(b.x - h.x) + Math.abs(b.z - h.z) + Math.abs(b.yaw - h.yaw) + b.tip + Math.abs(b.y - h.y) > 1e-3) out.push([b.k, f(b.x), f(b.z), f(b.yaw), f(b.tip), f(b.ta), b.lying ? 1 : 0, f(b.y)]); }
    return out;
  },
  restore(list) {
    for (const e of list || []) {
      const b = this.kept[e[0]]; if (!b || e.length < 8 || !e.every(Number.isFinite)) continue;
      [, b.x, b.z, b.yaw, b.tip, b.ta, , b.y] = e; b.lying = !!e[6]; b.psi = b.yaw; if (b.y < b.R.y + 0.02) b.under = null;
      if (!b.lying && b.tip > 0.01) { b.tip = 0; }      // (left rocking: it has settled since)
      this._fp(b); this._place(b);
    }
  },
  reset(k) {
    if (!this.bodies || !this.bodies.length) return;
    this._tidy = true; for (const l of this.links || NONE) l.drop = null;      // (the ropes hooked back on: not taken off again while the posts are put back one by one)
    for (const b of this.bodies) {
      const h = b.home; b.x = h.x; b.z = h.z; b.yaw = b.psi = h.yaw; b.y = h.y; b.vx = b.vz = b.vy = b.w = b.tip = b.tw = 0; b.lying = false; b.falling = false; b.rest = true; b.still = 0; b.shake = 0; b.pin = 0; b.loose = 0; b.pushedAt = -99;
      b.under = b.under0; b.knocked = false; b.up = 0; b.cleared = 0; b.deepT = 0;
      this._fp(b); this._place(b);
    }
    this._tidy = false; for (const l of this.links || NONE) this._rope(l);
    this.awake.length = 0;
    // and then as they were left, if they were: kept with the shelving's own, and good while the shelving's is (src/shelves.js reset)
    let sv = null; try { sv = JSON.parse(localStorage.getItem(SHELVES_KEY) || 'null'); } catch { sv = null; }
    const S = features.find(q => q.id === 'shelves'), L = k.G.loose;
    if (sv && sv.v === 1 && sv.made === k.plan.made && S && S.units && sv.n === S.units.length && L && sv.ns === L.stock.length && sv.nc === this.kept.length) this.restore(sv.carts);
  },
});

function toward0(v, d) { return v > d ? v - d : v < -d ? v + d : 0; }
// The toy (a disc of radius r at p) against a footprint f: null, or { nx, nz } out of f towards the toy, d how far in, and inside:
// its middle is in it (it came down on it), when it is out by the nearest side.
function touch(p, r, f, c) {
  const rx = p.x - f.x, rz = p.z - f.z, la = rx * f.ax + rz * f.az, lb = rx * f.az - rz * f.ax, ca = Math.max(-f.a, Math.min(f.a, la)), cb = Math.max(-f.b, Math.min(f.b, lb));
  const da = la - ca, db = lb - cb, d2 = da * da + db * db;
  if (d2 > 1e-10) { if (d2 >= r * r) return null; const d = Math.sqrt(d2), na = da / d, nb = db / d; c.nx = na * f.ax + nb * f.az; c.nz = na * f.az - nb * f.ax; c.d = r - d; c.inside = false; return c; }
  const ea = f.a - Math.abs(la), eb = f.b - Math.abs(lb); c.inside = true;
  if (ea < eb) { const s = la < 0 ? -1 : 1; c.nx = s * f.ax; c.nz = s * f.az; c.d = ea + r; } else { const s = lb < 0 ? -1 : 1; c.nx = s * f.az; c.nz = -s * f.ax; c.d = eb + r; }
  return c;
}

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
