// Shelving a toy can knock over (src/shelfplan.js says where it is and what is on it; src/loose.js moves what falls off).
//
// Each unit is one rigid thing that turns about its bottom edge, the front one or the back one, and nothing else: hit it
// and it rocks (and settles back), hit it hard and it goes past its balance and over, flat on the floor. What stands on
// it is carried as it tilts, and shaken off by how far it tilts: the tall and narrow first, the low and wide last, every
// last thing as it goes over. Going over, its top meets the next unit in the row (or a wall, or whatever stands there):
// it leans on it, pushes it, and if that one goes too, on down the row.
//
// Its solid parts are the uprights and the decks (src/furnish.js put them in plan.obstacles), so a toy in the air goes
// through between two decks, or over the top, and that is a trick. Once it has gone over they are taken out and one block
// is put where it lies: low, to be jumped or driven round; the robots' floor and the map's ways are told.
//
// Safe by design: src/furnish.js says which way each unit may fall (never across a doorway, a stair or a grille; in the
// shelving store not across its aisle or the way from a door to it either), and a unit that may not fall a way only rocks
// that way; nor towards a picture hung in the room (init). Nothing here hangs on a wall, so nothing can fall on a picture.
// A unit stood against a wall, hit hard enough, slams into it and comes back off it, over towards the toy (_hits).
//
// It costs nothing at rest: nothing runs unless the toy is in the room or something is still moving. What has fallen in
// the shelving store (src/shelfplan.js SHELF_ROOMS) stays where it fell, through a reload, until New game; anywhere else it
// is all stood up again every session.

import { feature, features } from './features.js';
import { SHELF, SHELF_ROOMS } from './shelfplan.js';
import { shut as shutCells } from './guardplan.js';
import { solidsNear, groundAt } from './plan.js';
import { artGuards } from './knockables.js';

const { H, D, LEVELS, POST } = SHELF;
export const KEY = 'after-hours.shelves';
const GRAV = 9.8, HC = 1.05;                       // (its weight sits this high, laden)
const I_K = (H * H + D * D) / 3;                   // its moment about a bottom edge, for each unit of weight
const TH_C = Math.atan2(D / 2, HC);                // past this, it is over its balance
const W_CRIT = Math.sqrt(2 * GRAV * (Math.hypot(HC, D / 2) - HC) / I_K);      // how fast it must be turning, upright, to just get there
const UP = 0.12;                                   // tilted less than this, it is still standing (its decks and uprights are where they were)
const OFF = -1e4;                                  // a part taken away: put far below everything (its height, not where it is, so the plan's squares need not know)
const STEP = 1 / 120;
const PIN = 0.6;                                   // held inside something this long (s), a toy is eased out (_free)

// What things on a deck do when it tilts: how far over before each kind goes (radians; less for things higher up, and a
// little either side for each), and how hard they are thrown when they go.
const SHED = { s_vase: 0.07, s_jar: 0.1, s_bust: 0.08, s_frame: 0.06, s_seated: 0.1, s_hand: 0.09, s_horse: 0.11, s_tin: 0.14, s_tube: 0.13, s_binders: 0.12, s_carton: 0.17, s_archive: 0.19, s_straw: 0.2, s_crate: 0.28 };

feature({
  id: 'shelves',

  init(k) {
    const t0 = performance.now(), P = k.plan, marks = (P.marks || []).filter(m => m.kind === 'shelfunit');
    this.k = k; this.hits = [];                    // (for tools/dev/shelves-page.js)
    this.units = []; this.byRoom = new Map(); this.busy = 0; this.saveAt = 0; this.prev = { x: 0, z: 0, ok: false }; this.cool = 0; this.sndT = 0; this.sndN = 0; this.added = [];
    if (!marks.length) return;
    const L = k.G.loose;
    const stockBy = new Map(); if (L) for (const b of L.stock) if (b.unit) { let l = stockBy.get(b.unit); if (!l) stockBy.set(b.unit, l = []); l.push(b); }
    for (const m of marks) {
      const R = P.byId[m.room]; if (!R) continue;
      const alongX = Math.abs(m.fx) > 0.5, fe = alongX ? Math.sign(m.fx) : Math.sign(m.fz), c0 = alongX ? m.x : m.z, p0 = alongX ? m.z : m.x;
      const u = {
        id: m.id, i: this.units.length, R, x: m.x, y: m.y, z: m.z, fx: m.fx, fz: m.fz, ux: m.fz, uz: -m.fx, w: m.w, bays: m.bays, col: m.col, M: m.m, I: m.m * I_K,
        fall: m.fall, solids: m.solids, alongX, fe, lo: fe > 0 ? c0 : c0 - D, hi: fe > 0 ? c0 + D : c0, plo: p0 - m.w / 2, phi: p0 + m.w / 2,      // (along the row's axis, and across it)
        th: 0, om: 0, state: 'rest', still: 0, items: stockBy.get(m.id) || [], ahead: [null, null], stops: [[], []], low: null, side: null, cross: null, cool: 0, hits: 0,
      };
      for (const b of u.items) b.shed = (SHED[b.type] || 0.15) * (0.85 + 0.3 * frac(b.k * 0.618)) - 0.012 * LEVELS.findIndex(y => Math.abs(b.def.y - u.y - y) < 0.05);
      this.units.push(u);
      let l = this.byRoom.get(R.id); if (!l) this.byRoom.set(R.id, l = []); l.push(u);
    }
    this.rooms = [...this.byRoom.keys()];
    // never over onto a picture: a way it may fall whose sweep reaches the floor before a work hung in the room (src/knockables.js
    // artGuards) is a way it only rocks (src/furnish.js knew where the doors and the aisle were, not where the pictures hang)
    for (const [id, list] of this.byRoom) {
      const R = P.byId[id], arts = artGuards(k.museum && k.museum.arts, R, 0.8); if (!arts.length) continue;
      for (const u of list) for (const i of [0, 1]) {
        if (!u.fall || !u.fall[i]) continue;
        const d0 = i ? D : -H - 0.15, d1 = i ? D + H + 0.15 : 0, xs = [], zs = [];
        for (const uu of [-u.w / 2, u.w / 2]) for (const dd of [d0, d1]) { xs.push(u.x + uu * u.fz + dd * u.fx); zs.push(u.z - uu * u.fx + dd * u.fz); }
        const q = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
        if (arts.some(a => q.x0 < a.x1 && q.x1 > a.x0 && q.z0 < a.z1 && q.z1 > a.z0)) u.fall[i] = false;
      }
    }
    // who is next to whom: in each direction along its row, the nearest unit across the same stretch; and the walls and the
    // fixed things it would meet going over
    for (const u of this.units) {
      for (const s of [-1, 1]) {
        let best = null, bg = Infinity;
        for (const o of this.byRoom.get(u.R.id)) {
          if (o === u || o.alongX !== u.alongX || Math.min(o.phi, u.phi) - Math.max(o.plo, u.plo) < 0.3) continue;
          const g = s > 0 ? o.lo - u.hi : u.lo - o.hi;
          if (g > -0.01 && g < H && g < bg) { bg = g; best = o; }
        }
        if (best) u.ahead[s > 0 ? 1 : 0] = { o: best, g: Math.max(0, bg) };
        const st = u.stops[s > 0 ? 1 : 0], R = u.R, wall = u.alongX ? (s > 0 ? R.x1 - u.hi : u.lo - R.x0) : (s > 0 ? R.z1 - u.hi : u.lo - R.z0);
        if (wall < H + 0.2) st.push({ g: Math.max(0, wall - 0.02), h: 99 });
        for (const o of P.obstacles) {
          if (o.shelf || o.gate || o.y0 > R.y + 0.3 || o.y1 < R.y + 0.2) continue;
          const plo = u.alongX ? o.z0 : o.x0, phi = u.alongX ? o.z1 : o.x1, lo = u.alongX ? o.x0 : o.z0, hi = u.alongX ? o.x1 : o.z1;
          if (Math.min(phi, u.phi) - Math.max(plo, u.plo) < 0.05) continue;
          const g = s > 0 ? lo - u.hi : u.lo - hi; if (g < -0.01 || g > H) continue;
          if (Math.min(hi, u.hi) > Math.max(lo, u.lo)) continue;      // (overlapping it: not in its way)
          st.push({ g: Math.max(0, g), h: o.y1 - R.y });
        }
      }
    }
    this._frames(k);
    this.initMs = performance.now() - t0;
    if (L) {
      L.support = (x, z, y, b) => this.support(x, z, y, b);
      L.onStockKnock = (b, f) => this.knock(k, b.T.snd, f, b.x, b.z);
      L.onStockSettle = () => { if (!this.saveAt) this.saveAt = k.G.t + 1.5; };
    }
  },

  // The frames: one instanced mesh for each size of unit there is (a store has two or three). Steel uprights punched with
  // slots, decks with their lips and the bars under them, a label holder on every bay, the end frames braced.
  _frames(k) {
    const T = k.THREE, sizes = new Map();
    for (const u of this.units) { const key = u.R.id + '|' + u.w.toFixed(3) + '|' + u.bays; let l = sizes.get(key); if (!l) sizes.set(key, l = []); l.push(u); }
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32;
    { const g = cv.getContext('2d'); g.fillStyle = '#c8ccd0'; g.fillRect(0, 0, 16, 32); g.fillStyle = '#ffffff'; g.fillRect(16, 0, 16, 32); g.fillStyle = '#101214'; g.beginPath(); g.roundRect ? g.roundRect(5, 7, 6, 16, 3) : g.rect(5, 7, 6, 16); g.fill(); g.fillStyle = '#e8ecef'; g.fillRect(3, 0, 1, 32); }
    const tex = new T.CanvasTexture(cv); tex.wrapS = T.ClampToEdgeWrapping; tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
    this.tex = tex; try { if (k.G.renderer && k.G.renderer.initTexture) k.G.renderer.initTexture(tex); } catch { /* it goes up at its first draw */ }
    this.mat =new T.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.55, metalness: 0.12, emissive: 0xffffff, emissiveIntensity: 0.08 });
    this.mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;'); };
    this.group = new T.Group(); this.group.name = 'shelves'; k.group.add(this.group);
    this.meshes = []; this.tris = 0;
    for (const list of sizes.values()) {
      const tg = performance.now(), geo = frameGeo(T, list[0].w, list[0].bays); this.geoMs = (this.geoMs || 0) + performance.now() - tg; const mesh = new T.InstancedMesh(geo, this.mat, list.length), col = new T.Color();
      mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.userData.room = list[0].R; mesh.name = 'shelf frames';
      list.forEach((u, i) => { u.mesh = mesh; u.mi = i; mesh.setColorAt(i, col.set(u.col).lerp(new T.Color(0xffffff), 0.7)); });
      this.meshes.push(mesh); this.group.add(mesh); this.tris += geo.attributes.position.count / 3 * list.length;
    }
    this._m = new T.Matrix4(); this._b = new T.Matrix4(); this._r = new T.Matrix4(); this._t = new T.Matrix4();
    for (const u of this.units) this._draw(u);
    // the shaders this needs, made now and not at the first sight of it (G.warm: src/main.js)
    if (k.G.warm) { const L = k.G.loose, was = L ? L.stockMeshes.map(m => m.visible) : []; this.group.visible = true; for (const m of this.meshes) m.visible = true; if (L) for (const m of L.stockMeshes) m.visible = true;
      Promise.resolve(k.G.warm(this.group)).then(() => L && L.stockMeshes.length ? k.G.warm(L.group) : null).catch(() => {}).finally(() => { if (L) L.stockMeshes.forEach((m, i) => { m.visible = was[i]; }); }); }
  },
  _draw(u) {
    // its frame: set down at (x, y, z) facing (fx, fz), turned th about its front edge (th > 0, towards where it faces) or its back
    const m = this._m, f = u.fx, g = u.fz, pd = u.th > 0 ? D : 0;
    this._b.set(g, 0, f, u.x, 0, 1, 0, u.y, -f, 0, g, u.z, 0, 0, 0, 1);
    if (u.th) { this._t.makeTranslation(0, 0, pd); this._r.makeRotationX(u.th); m.multiplyMatrices(this._b, this._t).multiply(this._r); this._t.makeTranslation(0, 0, -pd); m.multiply(this._t); }
    else m.copy(this._b);
    u.mesh.setMatrixAt(u.mi, m); u.mesh.instanceMatrix.needsUpdate = true;
  },

  // (the frames are shown here, every frame, and not in update: update runs only in and by a room with shelving, and with
  // shelving in forty rooms a frame left showing from the last one was some sixty draws wherever the toy was)
  active(k) { if (!this.units.length) return false; this._vis(k.v); return this.busy > 0 || this.saveAt > 0 || k.inRoom(this.rooms, 3); },
  _vis(v) { for (const m of this.meshes) { const R = m.userData.room, on = v.pos.x > R.x0 - 16 && v.pos.x < R.x1 + 16 && v.pos.z > R.z0 - 16 && v.pos.z < R.z1 + 16 && Math.abs(v.pos.y - R.y) < 4; if (m.visible !== on) m.visible = on; } },

  update(dt, k) {
    const v = k.v, G = k.G, L = G.loose;
    dt = Math.min(dt, 0.05);
    const here = k.inRoom(this.rooms, 1.5);
    if (G.t - (this.prev.t ?? -9) > 0.2) this.prev.ok = false;      // (what the toy was doing when this last looked is too long ago to go by)
    if (here) { this._hits(k, v, dt); if (v.kind === 'car') this._tricks(k, v); }
    if ((here || this.ease) && dt > 0) this._free(k, v, dt);
    this.prev.x = v.vel.x; this.prev.z = v.vel.z; this.prev.ok = true; this.prev.t = G.t;
    if (L) this.mat.emissiveIntensity = 0.05 + 0.3 * (L._lum || 0);
    // the units that are moving
    if (this.busy) {
      for (let t = dt; t > 1e-6; t -= STEP) { const h = Math.min(STEP, t); for (const u of this.units) if (u.state === 'move') this._step(u, h); for (let it = 0; it < 3; it++) for (const u of this.units) if (u.state === 'move' && Math.abs(u.th) > 1e-4) this._contacts(k, u); }
      for (const u of this.units) if (u.state === 'move') { this._shed(u, L); this._draw(u); this._settle(k, u, dt); u.was = u.th; }
    }
    if (this.saveAt && G.t > this.saveAt && !this.busy && !(L && L.moving.length) && !(G.carts && G.carts.awake.some(b => b.keep))) { this.saveAt = 0; this._save(k); }
    this.sndN = 0;
  },

  // ---- the toy runs into one ----
  _hits(k, v, dt) {
    const p = v.pos, r = (v.radius || 0.19) + 0.04, fly = v.kind === 'drone', y0 = fly ? p.y - 0.12 : p.y, y1 = fly ? p.y + 0.12 : p.y + 0.3;
    for (const u of this.byRoom.get(k.G.roomId) || this.units) {
      if (u.cool > 0) { u.cool -= dt; continue; }
      if (Math.abs(u.th) > UP || u.state === 'down') continue;
      const rx = p.x - u.x, rz = p.z - u.z, d = rx * u.fx + rz * u.fz, uu = rx * u.ux + rz * u.uz;
      if (d < -0.6 || d > D + 0.6 || Math.abs(uu) > u.w / 2 + 0.6) continue;
      let touch = false, hy = 0;
      for (const o of u.solids) { if (o.y1 < y0 || o.y0 > y1) continue; const cx = Math.max(o.x0, Math.min(o.x1, p.x)), cz = Math.max(o.z0, Math.min(o.z1, p.z)); if ((cx - p.x) ** 2 + (cz - p.z) ** 2 < r * r) { touch = true; hy = Math.max(hy, Math.min(o.y1, y1) - u.y); } }
      if (!touch || !this.prev.ok) continue;
      const vn = this.prev.x * u.fx + this.prev.z * u.fz, into = d < D / 2 ? vn : -vn;      // (along its depth, towards it)
      if (into < 0.8) continue;
      // how hard: by the toy's speed into it, how high it hit (a drone up at the top deck has more leverage), how heavy it is laden
      const lever = fly ? Math.max(0.85, Math.min(2.0, 0.85 + hy * 0.55)) : 1, VT = 4.6 + 0.08 * u.M, w0 = 1.06 * W_CRIT * Math.pow(into / VT, 0.4) * lever * (fly ? 0.8 : 1);      // (eased: half the speed that tips it still rocks it plainly, several degrees)
      // A unit stood against a wall may not go over backwards (src/furnish.js), so a toy hitting its face only ever rocked it.
      // Hit hard enough to have tipped it, it slams into the wall behind it and comes back off it: over, towards the toy. (Most
      // shelving outside the shelving store stands on a wall: the owner, 2026-12-08, "We need the physics shelves ... everywhere".)
      let sg = d < D / 2 ? 1 : -1;
      const to = sg > 0 ? 1 : 0, behind = u.stops[sg * u.fe > 0 ? 1 : 0];
      if (u.fall[1 - to] && w0 > W_CRIT && behind.some(q => q.h === 99 && q.g < 0.35)) sg = -sg;
      this._push(k, u, sg * w0);
      u.cool = 0.35; this.hits.push({ t: +k.G.t.toFixed(2), unit: u.i, into: +into.toFixed(2), w: +(w0 / W_CRIT).toFixed(2) }); if (this.hits.length > 20) this.hits.shift();      // (the last few, for tools/dev/shelves.mjs)
      this.clank(k, Math.min(1, into / 6), u);
      if (k.G.tm && into > VT) k.G.tm.event('shelf', null, { unit: u.id, v: +into.toFixed(1) });
    }
  },
  _push(k, u, dw) {
    this._wake(k, u);
    u.om += dw;
  },
  _wake(k, u) {
    if (u.state === 'move') return;
    if (u.state === 'down') return;                                        // (flat on the floor: it stays so)
    u.state = 'move'; u.still = 0; this.busy++;
    // whatever has landed on its decks since (off another shelf) is shaken loose when it moves
    const L = k.G.loose;
    if (L) for (const b of L.stock) { if (b.att || !b.rest || b.set.R !== u.R || b.cy - b.ey < u.y + 0.1) continue; const rx = b.x - u.x, rz = b.z - u.z, d = rx * u.fx + rz * u.fz, uu = rx * u.ux + rz * u.uz; if (d > -0.05 && d < D + 0.05 && Math.abs(uu) < u.w / 2) L.release(b, 0, 0.2, 0, 0); }
    if (u.low) { u.low.y0 = u.low.y1 = OFF; u.low = null; }                // (what it was leaning as: it is moving again)
    for (const o of this.units) if (o.state === 'lean' && o.on === u) this._wake(k, o);      // (and whatever was leaning on it)
  },

  // ---- moving: gravity about whichever edge it is on, the floor, and the ways it may not go ----
  _step(u, h) {
    if (u.th === 0 && u.om === 0) return;                                  // (square on its feet and still: the floor holds it)
    const s = u.th > 0 ? 1 : u.th < 0 ? -1 : Math.sign(u.om) || 1, a = Math.abs(u.th);
    const al = s * GRAV * (HC * Math.sin(a) - (D / 2) * Math.cos(a)) / I_K;
    u.om += al * h; u.om *= Math.exp(-0.15 * h);
    const was = u.th; u.th += u.om * h;
    if (was !== 0 && Math.sign(u.th) !== Math.sign(was)) { u.th = 0; u.om *= 0.5; if (Math.abs(u.om) > 0.15) u.thud = Math.max(u.thud || 0, Math.abs(u.om)); }      // back down flat on its feet, and onto the other edge
    // a way it may not fall: it rocks that way, never past its balance
    const ok = u.th > 0 ? u.fall[1] : u.fall[0], cap = TH_C * 0.82;
    if (!ok && Math.abs(u.th) > cap) { u.th = Math.sign(u.th) * cap; if (u.om * u.th > 0) u.om = -u.om * 0.35; }
    // flat on the floor
    if (Math.abs(u.th) >= Math.PI / 2) { u.th = Math.sign(u.th) * Math.PI / 2; if (u.om * u.th > 0) { u.crash = Math.max(u.crash || 0, Math.abs(u.om)); u.om = Math.abs(u.om) > 0.6 ? -u.om * 0.12 : 0; } }
  },
  // its top against the next unit along, a wall, or whatever stands in the way. Worked in a frame where it is going over
  // towards +x about its edge at the origin; a turn of w moves a point (dx, dy) from the edge it turns on at w (dy, -dx).
  // Each contact has a normal n (from this one into the other), how far it has gone in along n, and for each body how fast
  // the point of contact moves along n for each unit of its turning (k): the push between them is worked out from those.
  _contacts(k, u) {
    const s = u.th > 0 ? 1 : -1, ds = u.fe * s > 0 ? 1 : 0, a = Math.abs(u.th), sa = Math.sin(a), ca = Math.cos(a), tx = H * sa, ty = H * ca;
    const nb = u.ahead[ds];
    if (nb && nb.o.state !== 'down') {
      const o = nb.o, sg = o.fe * u.fe * s, b = o.th * sg;                 // (its tilt, in this frame: > 0, away)
      // its near face: from (bx, by) up along (sin b, cos b), turning about (px, 0)
      const sb = Math.sin(b), cb = Math.cos(b), px = b >= 0 ? nb.g + D : nb.g, bx = b >= 0 ? px - D * cb : nb.g, by = b >= 0 ? D * sb : 0;
      let best = null;
      // this one's top corner, past that face (n: that face's normal, into it)
      { const t = (ty - by) / cb; if (t >= 0 && t <= H) { const p = (tx - (bx + t * sb)) * cb; if (p > 0 && p < D + 0.2) best = { p, nx: cb, ny: -sb, x: tx, y: ty }; } }
      // a corner of that one, past this one's face (n: this one's face's normal)
      for (const t of [0, H]) {
        const cx = bx + t * sb, cy = by + t * cb; if (cy <= 0.02 || cy / ca > H) continue;
        const p = (cy * sa / ca - cx) * ca; if (p > 0 && p < D + 0.2 && (!best || p > best.p)) best = { p, nx: ca, ny: -sa, x: cx, y: cy };
      }
      if (best) {
        if (o.state !== 'move') this._wake(k, o);
        const ka = best.y * best.nx - best.x * best.ny, kb = best.y * best.nx - (best.x - px) * best.ny, ia = 1 / u.I, ib = 1 / o.I, m = ka * ka * ia + kb * kb * ib;
        if (m > 1e-6) {
          const wa = u.om * s, wb = o.om * sg, rel = wa * ka - wb * kb;
          if (rel > 0) { const J = 1.05 * rel / m; u.om -= s * J * ka * ia; o.om += sg * J * kb * ib; if (rel > 0.5) u.clang = Math.max(u.clang || 0, rel); }
          const c = 0.8 * best.p / m; u.th -= s * c * ka * ia; o.th += sg * c * kb * ib;
        }
        u.on = o;
      }
    } else if (nb) this._stop(u, s, { g: nb.g + D, h: D * 0.98 }, sa, ca, tx, ty);      // flat on the floor already: it is a low block
    for (const st of u.stops[ds]) this._stop(u, s, st, sa, ca, tx, ty);
  },
  // the same against something that does not move: a wall (its face at x = g, as high as you like) or a block (h high)
  _stop(u, s, st, sa, ca, tx, ty) {
    let p, kk;
    if (ty <= st.h) { p = tx - st.g; kk = ty; }                                                  // its top corner against the face
    else if (st.h / ca <= H) { p = (st.h * sa / ca - st.g) * ca; kk = st.h * ca + st.g * sa; }      // its face against the corner
    else return;
    if (p <= 0 || kk < 0.05) return;
    u.th -= s * 0.8 * p / kk;
    if (u.om * s > 0) { if (u.om * s * kk > 0.5) u.clang = Math.max(u.clang || 0, u.om * s * kk); u.om = -u.om * 0.05; }
    u.on = null;
  },

  // ---- what stands on it ----
  _shed(u, L) {
    if (!L) return;
    if (u.state === 'move') for (const b of L.stock) if (b.sup === u && b.rest && !b.att) L.release(b, 0, 0, 0);      // (what has come to rest on it since it was hit rides it, and comes off with it)
    if (!u.items.length) return;
    const a = Math.abs(u.th), s = u.th > 0 ? 1 : -1, pd = u.th > 0 ? D : 0, px = u.x + u.fx * pd, pz = u.z + u.fz * pd;
    let any = false;
    for (const b of u.items) {
      if (!b.att) continue;
      any = true;
      if (a > b.shed || (a > 0.04 && Math.abs(u.om) * (b.def.y - u.y + 0.3) > 1.6 && frac(b.k * 0.37 + a) < 0.3)) {
        L.carry(b, px, u.y, pz, u.ux, u.uz, u.th);
        // it goes with the speed the shelf gave it, and slides off the way the deck tips, turning over that way
        const ry = b.cy - u.y, rx = b.x - px, rz = b.z - pz, w = u.om, out = (0.5 + 0.9 * frac(b.k * 0.71)) * s * (a > 0.4 ? 1.3 : 1);
        const vx = w * (-u.uz * ry) + u.fx * out, vy = w * (u.uz * rx - u.ux * rz) + 0.25, vz = w * (u.ux * ry) + u.fz * out;
        L.release(b, vx, vy, vz, s * (1.5 + 2.5 * frac(b.k * 0.53)) / Math.max(0.8, b.T.m), (frac(b.k * 0.29) - 0.5) * 2);
      } else L.carry(b, px, u.y, pz, u.ux, u.uz, u.th);
    }
    if (!any) u.items = u.items.filter(b => b.att);
  },

  // ---- coming to rest: upright again, leaning on something, or down ----
  _settle(k, u, dt) {
    if (u.crash) { this.crash(k, u, u.crash); u.crash = 0; }
    if (u.clang) { this.clang(k, u, u.clang); u.clang = 0; }
    if (u.thud) { this.clank(k, Math.min(0.6, u.thud * 0.4), u); u.thud = 0; }
    // standing or not, for what a toy runs into
    const up = Math.abs(u.th) < UP;
    if (!up && !u.gone) { u.gone = true; for (const o of u.solids) { o.y0 = OFF; o.y1 = OFF; } }
    if (Math.abs(u.th - (u.was ?? u.th)) > 0.0015 || (Math.abs(u.th) < UP && Math.abs(u.om) > 0.03)) { u.still = 0; return; }      // (held against something, it is still when it has stopped moving, whatever its pushes and pulls)
    u.still += dt;
    if (Math.abs(u.th) < 0.004 && u.still > 0.15) { u.th = 0; u.om = 0; this._rest(k, u, 'rest'); return; }
    if (Math.abs(u.th) >= Math.PI / 2 - 1e-3 && u.still > 0.1) { this._rest(k, u, 'down'); return; }
    if (u.still > 0.6 && !up) this._rest(k, u, 'lean');
    else if (u.still > 1.2 && up) this._rest(k, u, 'lean');
  },
  _rest(k, u, state) {
    u.state = state; u.om = 0; this.busy = Math.max(0, this.busy - 1);
    if (state === 'rest' || Math.abs(u.th) < UP) {
      if (u.gone) { u.gone = false; u.solids.forEach((o, i) => { const lv = i - (u.solids.length - LEVELS.length); o.y0 = u.y + (lv >= 0 ? LEVELS[lv] - SHELF.DECK : 0); o.y1 = u.y + (lv >= 0 ? LEVELS[lv] : H); }); }
      if (state === 'rest') this._shed(u, k.G.loose);
    } else this._lie(k, u);
    this._draw(u);
    if (!this.saveAt) this.saveAt = k.G.t + 1.5;
  },
  // Where it lies (or leans), as one block: what a toy, a robot and the map must now go round.
  _lie(k, u) {
    const a = Math.abs(u.th), s = u.th > 0 ? 1 : -1, pd = u.th > 0 ? D : 0, ca = Math.cos(a), sa = Math.sin(a);
    // its four corners, in its own (d, y), turned about the edge it went over on
    let d0 = Infinity, d1 = -Infinity, y1 = 0;
    for (const [d, y] of [[0, 0], [D, 0], [0, H], [D, H]]) { const rd = d - pd, dd = pd + rd * ca + y * sa * s, yy = -rd * sa * s + y * ca; d0 = Math.min(d0, dd); d1 = Math.max(d1, dd); y1 = Math.max(y1, yy); }
    const xs = [], zs = []; for (const d of [d0, d1]) for (const uu of [-u.w / 2, u.w / 2]) { xs.push(u.x + u.ux * uu + u.fx * d); zs.push(u.z + u.uz * uu + u.fz * d); }
    const R = u.R, box = { x0: Math.max(R.x0, Math.min(...xs)), x1: Math.min(R.x1, Math.max(...xs)), z0: Math.max(R.z0, Math.min(...zs)), z1: Math.min(R.z1, Math.max(...zs)), y0: u.y, y1: u.y + Math.min(y1, H), fit: true, shelf: u.id, fallen: true, soft: true };      // (soft: a toy whose middle is in it is not thrown out of it, but eased out: _free)
    if (u.low) { u.low.y0 = u.low.y1 = OFF; }
    k.plan.obstacles.push(box); this.added.push(box); u.low = box;
    if (k.G.carts) k.G.carts.wakeIn(box);      // (what is on wheels under it is shoved out from under it: src/carts.js)
    // a toy under it as it comes to rest is eased out from under it straight away, to the nearest open floor (_free): never boxed in
    const v = k.v, r = (v.radius || 0.19) + 0.03, p = v.pos;
    if (p.y < box.y1 && p.y > box.y0 - 0.3 && p.x > box.x0 - r && p.x < box.x1 + r && p.z > box.z0 - r && p.z < box.z1 + r) this.pin = Math.max(this.pin || 0, PIN);
    // the robots' floor: those cells are shut now (src/guardplan.js; the map's ways see it for themselves, src/landway.js)
    const gd = features.find(f => f.id === 'guards');
    for (const b of (gd && gd.bots) || []) if (b.P && b.P.grid) try { shutCells(b.P.grid, [box]); } catch (e) { /* a grid elsewhere */ }
  },

  // ---- never trapped ----
  // A toy pinned under or between what has come down (its middle inside a block, or pressed well into one, for longer than PIN,
  // whatever it does) is eased out to the nearest open floor: slid there, a few metres a second, through what is in the way, and
  // given back. (The walls are never in question: the plan's confine() keeps it in the room whatever pushes it, src/plan.js.)
  _free(k, v, dt) {
    const p = v.pos, r = v.radius || 0.19, G = k.G;
    if (this.ease) {
      const e = this.ease, dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, Math.min(3.2, 0.6 + 7 * d) * dt);
      e.t += dt;
      if (d < 0.005 || e.t > 2 || G.held || G.ride) { this.ease = null; v.ghost = false; this.pin = 0; this.freed = (this.freed || 0) + 1; return; }
      p.x += dx / d * s; p.z += dz / d * s; v.vel.x *= 0.5; v.vel.z *= 0.5;
      return;
    }
    const us = this.byRoom.get(G.roomId);
    if (G.held || G.ride || !us) { this.pin = 0; return; }
    const R = us[0].R, nr = this.pinNear || (this.pinNear = new Map()), L = nr.get(R.id) || (nr.set(R.id, solidsNear(k.plan, R, 2.6).filter(o => !o.climb)), nr.get(R.id));      // (made before anything has fallen: what falls is this.added)
    const y0 = v.kind === 'drone' ? p.y - 0.12 : p.y, y1 = v.kind === 'drone' ? p.y + 0.12 : p.y + 0.24, deep = r - 0.07;
    let held = false;
    for (let pass = 0; pass < 2 && !held; pass++) for (const o of pass ? this.added : L) {
      if (o.y1 <= y0 + 0.02 || o.y0 >= y1 || (o.gate && o.gate.off)) continue;
      const cx = p.x < o.x0 ? o.x0 : p.x > o.x1 ? o.x1 : p.x, cz = p.z < o.z0 ? o.z0 : p.z > o.z1 ? o.z1 : p.z;
      if ((cx - p.x) ** 2 + (cz - p.z) ** 2 < deep * deep) { held = true; break; }
    }
    this.pin = held ? (this.pin || 0) + dt : 0;
    if (this.pin < PIN) return;
    const to = this._open(k, R, p, r, L);
    if (to) { this.ease = { x: to[0], z: to[1], t: 0 }; v.ghost = true; } else this.pin = 0;
  },
  // The nearest floor a toy can stand on, clear of everything: rings round it, nearest first.
  _open(k, R, p, r, L) {
    const m = r + 0.06, y = R.y, ok = (x, z) => {
      if (x < R.x0 + m || x > R.x1 - m || z < R.z0 + m || z > R.z1 - m) return false;
      for (let pass = 0; pass < 2; pass++) for (const o of pass ? this.added : L) if (o.y1 > y + 0.05 && o.y0 < y + 0.3 && !(o.gate && o.gate.off) && x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m) return false;
      return Math.abs(groundAt(k.plan, x, z, y + 0.3) - y) < 0.05;
    };
    for (let rad = 0.2; rad < 4.5; rad += 0.15) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = p.x + Math.sin(a) * rad, z = p.z + Math.cos(a) * rad; if (ok(x, z)) return [x, z]; }
    return null;
  },

  // ---- jumping through one, or over it ----
  _tricks(k, v) {
    const p = v.pos;
    if (!v.air && this.inAir) {      // down again: how many it went through, on the stunt line at the foot (the callout was the first one)
      const G = k.G, n = this.inAir, over = this.overAir, was = G.airMsg && G.t < G.airMsg.until ? '  ' + G.airMsg.text : '';
      G.airMsg = { text: (n > 1 ? `${over ? 'OVER AND ' : ''}THROUGH ${n} SHELVES` : over ? 'OVER THE SHELF' : 'THROUGH THE SHELF') + was, until: G.t + 3.5 };
      this.inAir = 0; this.overAir = false;
    }
    for (const u of this.byRoom.get(k.G.roomId) || []) {
      const rx = p.x - u.x, rz = p.z - u.z, d = rx * u.fx + rz * u.fz, uu = rx * u.ux + rz * u.uz;
      if (d < -2 || d > D + 2 || Math.abs(uu) > u.w / 2 + 1) { u.side = null; u.cross = null; continue; }
      const side = d < -0.08 ? -1 : d > D + 0.08 ? 1 : 0;
      if (side === 0) { if (u.side && Math.abs(uu) < u.w / 2 - 0.04) { const c = u.cross || (u.cross = { air: true, y: 0, from: u.side }); c.air = c.air && v.air; c.y = Math.max(c.y, p.y - u.y); } else if (!u.side) u.cross = null; continue; }
      const c = u.cross; u.cross = null;
      if (c && u.side && side !== c.from && c.air && v.air && Math.abs(u.th) < UP && u.state !== 'down') this._trick(k, u, c.y > H - 0.15 ? 'over' : 'through');
      u.side = side;
    }
  },
  _trick(k, u, how) {
    const n = this.inAir = (this.inAir || 0) + 1;
    if (how === 'over') this.overAir = true;
    if (n === 1) k.callout(how === 'over' ? 'OVER THE SHELF' : 'THROUGH THE SHELF', { minor: true });      // (one callout an air: the rest are counted, and the stunt line says how many when it lands)
    if (k.sound && k.sound.lap) k.sound.lap();
    if (k.G.score) k.G.score.add(how === 'over' ? 250 : 150 * n);
    if (k.G.tm) k.G.tm.event('trick', null, { kind: 'shelf-' + how, n });
    this.tricks = (this.tricks || 0) + 1;
  },

  // ---- what holds the stock up: a deck of a unit (standing, or tilting), or a unit lying on the floor ----
  support(x, z, y, b) {
    let best = -Infinity; b.sup = null;      // (b.sup: the unit it rests on, if it does: woken whenever that one moves)
    for (const u of this.byRoom.get(b.set.R.id) || []) {
      const rx = x - u.x, rz = z - u.z, uu = rx * u.ux + rz * u.uz;
      if (Math.abs(uu) > u.w / 2 - 0.02) continue;
      let d = rx * u.fx + rz * u.fz, yl = y - u.y;
      const a = Math.abs(u.th);
      if (a > 0.5) {      // leaning, or down: the face that is turned up (its back, gone over forwards; its front, backwards), where it is over this point
        const pd = u.th > 0 ? D : 0, face = u.th > 0 ? 0 : D, c = Math.cos(u.th), sn = Math.sin(u.th), yw = (pd + (d - pd) * c - face) / sn, ly = (d - pd) * sn + yw * c;
        if (ly > -0.02 && ly < H + 0.02 && yw > 0 && yw <= yl + 0.02 && u.y + yw > best) { best = u.y + yw; b.sup = u; }
        continue;
      }
      if (u.th) { const pd = u.th > 0 ? D : 0, c = Math.cos(u.th), s = Math.sin(u.th), dd = d - pd; d = pd + dd * c - yl * s; yl = dd * s + yl * c; }      // (into its own frame, turned back upright)
      if (d < -0.02 || d > D + 0.02) continue;
      for (let i = LEVELS.length - 1; i >= 0; i--) if (LEVELS[i] <= yl + 0.02) {
        let yw = LEVELS[i];
        if (u.th) { const pd = u.th > 0 ? D : 0, c = Math.cos(u.th), s = Math.sin(u.th), dd = d - pd; yw = -dd * s + yw * c; }
        if (u.y + yw > best) { best = u.y + yw; b.sup = u; } break;
      }
    }
    return best;
  },

  // ---- sounds: every one of them made by the thing itself ----
  _vol(k, x, z) { const p = k.v.pos, d = Math.hypot(p.x - x, p.z - z); return Math.max(0, 1 - d / 22); },
  clank(k, f, u) { const s = k.synth, g = this._vol(k, u.x, u.z) * (0.4 + 0.6 * f); if (!s || g <= 0) return; s.noise(0.06, { vol: 0.05 * g, lp: 2600 }); s.note(150 + Math.random() * 40, 0.22, { type: 'square', vol: 0.03 * g, to: 95 }); s.note(640 + Math.random() * 90, 0.16, { type: 'triangle', vol: 0.025 * g }); },
  clang(k, u, f) { const s = k.synth, g = this._vol(k, u.x, u.z) * Math.min(1, 0.4 + f * 0.3); if (!s || g <= 0) return; s.note(220 + Math.random() * 30, 0.4, { type: 'square', vol: 0.035 * g, to: 160 }); s.note(470, 0.3, { type: 'triangle', vol: 0.03 * g }); s.noise(0.08, { vol: 0.05 * g, lp: 3200 }); },
  crash(k, u, f) {
    const s = k.synth, g = this._vol(k, u.x, u.z) * Math.min(1, 0.55 + f * 0.25); if (!s || g <= 0) return;
    s.noise(0.5, { vol: 0.13 * g, lp: 900 }); s.note(62, 0.45, { type: 'sine', vol: 0.12 * g, to: 38 });
    for (let i = 0; i < 4; i++) { s.noise(0.09, { vol: 0.04 * g, lp: 3600, at: 0.06 + i * 0.07 + Math.random() * 0.04 }); s.note(300 + Math.random() * 500, 0.16, { type: 'square', vol: 0.012 * g, at: 0.05 + i * 0.08, to: 200 }); }
  },
  knock(k, snd, f, x, z) {
    const t = k.G.t; if (t - this.sndT < 0.035 || this.sndN >= 2) return; this.sndT = t; this.sndN++;
    const s = k.synth, g = this._vol(k, x, z) * Math.min(1, 0.25 + f * 0.2); if (!s || g <= 0.02) return;
    if (snd === 'ceramic') { s.note(1800 + Math.random() * 900, 0.14, { type: 'sine', vol: 0.03 * g }); s.note(3000 + Math.random() * 600, 0.07, { type: 'triangle', vol: 0.012 * g }); }
    else if (snd === 'metal') { s.note(820 + Math.random() * 300, 0.18, { type: 'square', vol: 0.012 * g, to: 640 }); s.note(1350 + Math.random() * 200, 0.12, { type: 'triangle', vol: 0.015 * g }); }
    else if (snd === 'wood') { s.note(170 + Math.random() * 40, 0.09, { type: 'square', vol: 0.03 * g, to: 110 }); s.noise(0.05, { vol: 0.04 * g, lp: 1500 }); }
    else if (snd === 'plaster') { s.noise(0.09, { vol: 0.05 * g, lp: 1200 }); s.note(260 + Math.random() * 40, 0.08, { type: 'triangle', vol: 0.025 * g }); }
    else if (snd === 'paper') s.noise(0.06, { vol: 0.03 * g, lp: 2600 });
    else { s.noise(0.07, { vol: 0.05 * g, lp: 700 }); s.note(120 + Math.random() * 30, 0.06, { type: 'sine', vol: 0.03 * g }); }
  },

  // ---- a new night, a new game, and what is kept between visits ----
  _save(k) {
    const L = k.G.loose, C = k.G.carts; if (!L) return;
    // (only the shelving store's: elsewhere the shelving is stood up again, and its stock put back, every session, as everything
    // else knocked about is: the owner, 2026-12-08, "Continue is a tidy building")
    const units = this.units.filter(u => u.th !== 0 && SHELF_ROOMS.has(u.R.id)).map(u => [u.i, Math.round(u.th * 1e4) / 1e4, u.state === 'down' ? 2 : 1]);
    const stock = L.stockState().filter(e => { const b = L.stock[e[0]]; return b && SHELF_ROOMS.has(b.set.R.id); });
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, made: k.plan.made, n: this.units.length, ns: L.stock.length, units, stock, nc: C ? C.kept.length : 0, carts: C ? C.state() : [] })); } catch { /* a private window: it lasts the visit */ }      // (carts: what is on wheels, the crates and pallets, src/carts.js)
  },
  reset(k) {
    if (!this.units || !this.units.length) return;
    // everything standing, as the fit-out left it (G.loose.reset has put the stock back)
    const P = k.plan;
    if (this.added.length) { const gone = new Set(this.added), A = P.obstacles; let w = 0; for (let i = 0; i < A.length; i++) if (!gone.has(A[i])) A[w++] = A[i]; A.length = w; this.added.length = 0; }      // (in place: others hold the list)
    for (const u of this.units) { u.th = 0; u.om = 0; u.state = 'rest'; u.low = null; u.on = null; u.side = null; u.cross = null; u.still = 0; if (u.gone) { u.gone = true; this._rest0(u); } u.items = (k.G.loose ? k.G.loose.stock.filter(b => b.unit === u.id) : []); }
    this.busy = 0; this.saveAt = 0; this.pin = 0; if (this.ease) { this.ease = null; if (k.v) k.v.ghost = false; }
    // and then as it was left, if it was
    let sv = null; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { sv = null; }
    if (sv && sv.v === 1 && sv.made === P.made && sv.n === this.units.length && k.G.loose && sv.ns === k.G.loose.stock.length) {
      k.G.loose.stockRestore(sv.stock);
      for (const [i, th, st] of sv.units || []) {
        const u = this.units[i]; if (!u || !Number.isFinite(th)) continue;
        u.th = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, th)); u.state = st === 2 ? 'down' : 'lean';
        if (Math.abs(u.th) >= UP) { u.gone = true; for (const o of u.solids) { o.y0 = OFF; o.y1 = OFF; } this._lie(k, u); }
        this._shed(u, k.G.loose);      // (what is still on it: carried as far over as it is)
      }
    }
    for (const u of this.units) this._draw(u);
  },
  _rest0(u) { u.gone = false; u.solids.forEach((o, i) => { const lv = i - (u.solids.length - LEVELS.length); o.y0 = u.y + (lv >= 0 ? LEVELS[lv] - SHELF.DECK : 0); o.y1 = u.y + (lv >= 0 ? LEVELS[lv] : H); }); },
  fresh() { try { localStorage.removeItem(KEY); } catch { /* fine */ } },
});

function frac(x) { return x - Math.floor(x); }

// One unit's frame, w wide with `bays` bays, in its own frame (x across, y up, z out from its back), as one geometry with
// vertex colours and uvs: the uprights take the slotted half of the texture, repeated up their height; the rest the plain half.
function frameGeo(T, w, bays) {
  const parts = [], e = w / 2, bw = w / bays, STEEL = new T.Color(0xd2d6d8), DECK = new T.Color(0xc4c9cc), DARK = new T.Color(0x50555c), LABEL = new T.Color(0xf6f4ec), INK = new T.Color(0x202224), PLATE = new T.Color(0x8a9096), BLUE = new T.Color(0x2f5d8a);
  const add = (g, col, slots = 0) => {
    g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3), uv = g.attributes.uv ? g.attributes.uv.array : new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    if (slots) for (let i = 0; i < n; i++) { uv[i * 2] *= 0.5; uv[i * 2 + 1] *= slots; } else for (let i = 0; i < n; i++) { uv[i * 2] = 0.8; uv[i * 2 + 1] = 0.5; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); parts.push(g);
  };
  const box = (x0, x1, y0, y1, z0, z1, col, slots) => add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), col, slots);
  const slots = H / 0.05;
  // the uprights: an angle of steel at every bay's edge, front and back, its flanges facing out, punched all the way up; a foot plate
  for (let k = 0; k <= bays; k++) {
    const u = Math.max(-e + POST / 2, Math.min(e - POST / 2, -e + k * bw)), out = k === 0 ? -1 : k === bays ? 1 : 0;
    for (const [z, zs] of [[0, 1], [D, -1]]) {
      const zf = z + (zs > 0 ? 0 : -0.012);
      box(u - POST / 2, u + POST / 2, 0, H, zf, zf + 0.012, STEEL, slots);                                                       // the face, front or back
      const xs = out < 0 ? u - POST / 2 : out > 0 ? u + POST / 2 - 0.012 : u - 0.006;
      box(xs, xs + 0.012, 0, H, Math.min(z, z + zs * POST), Math.max(z, z + zs * POST), STEEL, slots);                            // the side flange
      box(u - 0.045, u + 0.045, 0, 0.006, Math.min(z, z + zs * 0.09), Math.max(z, z + zs * 0.09), PLATE);                        // the foot
    }
  }
  // the decks: a plate, a lip front and back turned down, two bars under it; a label holder with a card on each bay, front and back
  for (const y of LEVELS) {
    box(-e + 0.004, e - 0.004, y - 0.012, y, 0.006, D - 0.006, DECK);
    for (const z of [0, D - 0.012]) box(-e + 0.004, e - 0.004, y - 0.04, y, z, z + 0.012, BLUE);      // (the beams the decks sit on: the blue of store racking)
    for (const z of [D * 0.33, D * 0.66]) box(-e + 0.01, e - 0.01, y - 0.032, y - 0.012, z - 0.012, z + 0.012, DARK);
    for (let b = 0; b < bays; b++) {
      const uc = -e + (b + 0.5) * bw;
      for (const [z, zs] of [[D, 1], [0, -1]]) {
        add(new T.PlaneGeometry(0.11, 0.03).rotateY(zs > 0 ? 0 : Math.PI).translate(uc, y - 0.02, z + zs * 0.0008), PLATE);
        add(new T.PlaneGeometry(0.095, 0.022).rotateY(zs > 0 ? 0 : Math.PI).translate(uc, y - 0.02, z + zs * 0.0016), LABEL);
        add(new T.PlaneGeometry(0.06, 0.004).rotateY(zs > 0 ? 0 : Math.PI).translate(uc - 0.012, y - 0.016, z + zs * 0.0022), INK);
        add(new T.PlaneGeometry(0.04, 0.004).rotateY(zs > 0 ? 0 : Math.PI).translate(uc - 0.022, y - 0.024, z + zs * 0.0022), INK);
      }
    }
  }
  // the end frames: flat bars zigzagging from deck to deck between the front and back uprights, and ties top and bottom
  for (const x of [-e + 0.006, e - 0.006]) {
    const ys = [0.04, ...LEVELS, H - 0.04];
    for (let i = 0; i < ys.length - 1; i++) {
      const ya = ys[i] + 0.02, yb = ys[i + 1] - 0.03, za = i % 2 ? D - 0.05 : 0.05, zb = i % 2 ? 0.05 : D - 0.05, L = Math.hypot(yb - ya, zb - za), ang = Math.atan2(zb - za, yb - ya);
      add(new T.BoxGeometry(0.006, L, 0.022).rotateX(ang).translate(x, (ya + yb) / 2, (za + zb) / 2), STEEL);
    }
    box(x - 0.003, x + 0.003, 0.03, 0.055, 0.02, D - 0.02, STEEL); box(x - 0.003, x + 0.003, H - 0.05, H - 0.025, 0.02, D - 0.02, STEEL);
  }
  // a cap on top of each upright
  for (let k = 0; k <= bays; k++) { const u = Math.max(-e + POST / 2, Math.min(e - POST / 2, -e + k * bw)); for (const z of [0.0, D - 0.05]) box(u - POST / 2 - 0.002, u + POST / 2 + 0.002, H, H + 0.012, z - 0.002, z + 0.052, DARK); }
  return mergeAll(T, parts);
}
function mergeAll(T, parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0; for (const g of parts) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
  out.computeBoundingSphere(); return out;
}
