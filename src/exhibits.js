// The hands-on exhibits: the things a science centre would stand in a gallery, worked with the toy itself. Drive onto a
// plate, haul a rope, push a block, sit on the end of a lever: each one shows a true thing about how something was made
// or done, says it in two or three plain sentences as it is played, and keeps a line of it in the Field-trip notebook
// (src/learned.js) the first time it is played to its end. What each one states, and where that can be checked, is in
// docs/EXHIBITS.md: nothing goes on a board or in a caption that is not there.
//
// The exhibits themselves are in src/exhibits-egypt.js and src/exhibits-africa.js. This is the kit they are made with:
//
//   exhibit({ id, room, at: [x, z], face, size: [wide, deep], title, how, where, text,
//             build(E) { ... }, update(dt, E) { ... }, reset(E) { ... } })
//
//   at, face   where it stands and which way its front looks ('n', 's', 'e' or 'w'). Everything in build() and update()
//              is then in the exhibit's own measure: u along its front (to the right as you face it), v out from its back into the room, y up from the floor.
//   size       its patch of floor: u from -wide/2 to wide/2, v from 0 to deep. The toy is "at" the exhibit inside it.
//   label      what it teaches, as a label in a science centre would carry it: a sentence or two, on its board under its name.
//   how        what to do, in a few words: the last line of its board.
//   done       a few words, said when it has been played to its end (the first time, that it is in the notebook, instead).
//   text       the entry kept in the Field-trip notebook under `title`: the same lesson at a little more length.
// Nothing else is said over the play. A caption is a few words and explains nothing (the owner's rule): what there is to
// learn is on the board, in what happens, and in the notebook.
//
// E, handed to build, update and reset:
//   E.S            the room's fixed parts, all one mesh: E.S.box(skin, u0, u1, y0, y1, v0, v1), E.S.flat(skin, u0, u1, v0, v1, y),
//                  E.S.wall(skin, u0, u1, y0, y1, v), E.S.add(geometry, skin, u, y, v, rx, ry, rz, sx, sy, sz)
//                  A skin is a colour ('#c8a25a') or a patch of the atlas (below). One picture, one material, one draw call.
//   E.part(fn)     a part that moves: fn(B) fills a builder like E.S, and what comes back is a mesh in the exhibit's own
//                  measure (set its position, rotation, scale, visible). One draw call each: keep them few.
//   E.cell(w, h, draw)   a patch of the shared picture, w by h of its 2048 (drawn at half that on a phone): draw(g, w, h).
//   E.board(u, wide, { accent, draw })               the exhibit's own board on two legs: its name, its label, a picture, what to do.
//   E.mat(colour), E.pad(u, v, size, skin)           its floor, and a plate on it to drive onto (returns the plate's box).
//   E.solid(u0, u1, v0, v1, h, more)   something in it the toy cannot drive through (see `settle`, below).
//   E.surface(u0, u1, v0, v1, h0, h1)  something to drive on: a slope from h0 at u0 to h1 at u1; .set(h0, h1) moves it.
//   E.tether(u, v, len)                the toy on a rope made fast there: held to its length. E.span(mesh, a, b) lays a rope mesh from a to b.
//   E.t            the toy, in the exhibit's measure: { u, v, y, low } (low: its wheels are on this floor, or near it)
//   E.on(box), E.enter(name, box)      is the toy on that patch of floor; has it just come onto it
//   E.at(u, v)     that place in the world: { x, y, z }
//   E.say(text)    a caption now: a few words
//   E.win()        played to its end: the chime, the entry in the notebook, a few words (E.win(true, words): without the chime, and these words)
//   E.k            the features' kit (E.k.synth, E.k.push ...); E.puff(u, y, v, n, opts) a few bright specks
//
// Rules kept here, so that an exhibit cannot break them:
//   * Not a light is added. Every part is lit a little from within (one material, its picture as its own glow).
//   * Nothing dealt moves for an exhibit. What an exhibit shuts off the floor (E.solid) is not told to the plan until the
//     lost things, the guard's notes and the mice have been put down (they are dealt in the first frames of play, from
//     the plan as it stands: src/placing.js; plan.stripped says it is done), and an exhibit is not on the map of what is where (spots) while they are.
//     Where each stands was chosen clear of every work and its label, every case, doorway, switch, bench, hoop and lost
//     thing, and of the straight ways between doorways: tools/dev/exhibits.mjs says so, and is to be run after the hang changes.
//   * The parts that move are hidden unless the toy is in the room or near it, and nothing is worked out for an exhibit
//     the toy is not at.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature, features } from './features.js';
import { LOWMEM, once } from './budget.js';
import { shut } from './guardplan.js';
import { placingNow } from './placing.js';
import { learn, learned, forget } from './learned.js';
import { fitText, SANS } from './textures.js';

export const EXHIBITS = [];
export function exhibit(x) { EXHIBITS.push(x); return x; }

// ---------------------------------------------------------------- the shared picture
// Every board, plate, sign and colour of every exhibit is painted on one canvas, a patch each, set out on shelves: a patch
// goes on the lowest shelf it fits that is not much more than twice as tall as it is, so that the boards, the plates and the little
// squares of plain colour each keep to shelves of their own height and little is wasted. (Twelve exhibits fill nine
// tenths of it: tools/dev/exhibits.mjs says how much. A patch there is no room for is given a plain grey, and atlas.full says so: tools/dev/exhibits.mjs fails on it.)
const SIZE = 2048, SCALE = LOWMEM ? 0.5 : 1, GAP = 6;
class Atlas {
  constructor() {
    const c = this.canvas = document.createElement('canvas'); c.width = c.height = SIZE * SCALE;
    this.g = c.getContext('2d'); this.g.scale(SCALE, SCALE); this.y = GAP; this.shelves = []; this.full = false; this.cols = new Map();
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const q = this.cell(28, 28, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(-GAP, -GAP, w + 2 * GAP, h + 2 * GAP); }); this.spare = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
  }
  cell(w, h, draw) {
    let s = null; for (const q of this.shelves) if (q.h >= h && q.h <= h * 2.3 + 8 && q.x + w + GAP <= SIZE && (!s || q.h < s.h)) s = q;
    if (!s) { if (this.y + h + GAP > SIZE) { if (!this.full) console.warn('exhibits: the shared picture is full'); this.full = true; return this.spare || [0, 0, 0, 0]; } s = { y: this.y, h, x: GAP }; this.shelves.push(s); this.y += h + GAP; }
    const g = this.g, x = s.x, y = s.y;
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(g, w, h); g.restore();
    s.x += w + GAP;
    const e = 0.75 / SIZE;      // (a hair inside its edge, so a neighbour never shows along it)
    return [x / SIZE + e, 1 - (y + h) / SIZE + e, (x + w) / SIZE - e, 1 - y / SIZE - e];
  }
  col(hex) {
    let r = this.cols.get(hex);
    if (!r) { const q = this.cell(28, 28, (g, w, h) => { g.fillStyle = hex; g.fillRect(-GAP, -GAP, w + 2 * GAP, h + 2 * GAP); }), u = (q[0] + q[2]) / 2, v = (q[1] + q[3]) / 2; this.cols.set(hex, r = [u, v, u, v]); }
    return r;
  }
}

// ---------------------------------------------------------------- shapes
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1);
// A wedge: a ramp one long (along x), rising to one high at its far end, one wide.
const WEDGE = (() => {
  const P = [], t = (...v) => P.push(...v.flat()), a = [0, 0, 0.5], b = [1, 0, 0.5], c = [1, 1, 0.5], d = [0, 0, -0.5], e = [1, 0, -0.5], f = [1, 1, -0.5];
  t(a, b, c); t(d, f, e); t(a, c, f, a, f, d); t(b, e, f, b, f, c); t(a, d, e, a, e, b);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2).fill(0.5), 2)); g.computeVertexNormals(); return g;
})();
const _X = new THREE.Vector3(1, 0, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export const GEO = {
  box: BOX, plane: PLANE, wedge: WEDGE,
  cyl: (n = 12, top = 0.5, bot = 0.5) => new THREE.CylinderGeometry(top, bot, 1, n),
  cone: (n = 4) => new THREE.ConeGeometry(0.5, 1, n),
  ball: (w = 8, h = 6) => new THREE.SphereGeometry(0.5, w, h),
  ring: (tube = 0.12, n = 14) => new THREE.TorusGeometry(0.5, tube, 5, n),
};
class Build {
  constructor(atlas, M = null) { this.A = atlas; this.M = M; this.list = []; }
  add(geo, skin, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), r = typeof skin === 'string' ? this.A.col(skin) : skin, uv = g.attributes.uv;
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv') g.deleteAttribute(n);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, r[0] + (r[2] - r[0]) * uv.getX(i), r[1] + (r[3] - r[1]) * uv.getY(i));
    g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
    if (this.M) g.applyMatrix4(this.M);
    this.list.push(g); return this;
  }
  box(skin, u0, u1, y0, y1, v0, v1) { return this.add(BOX, skin, (u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2, 0, 0, 0, u1 - u0, y1 - y0, v1 - v0); }
  // A patch lying on the floor, its picture's top towards the back of the exhibit; `turn` quarter-turns it round.
  flat(skin, u0, u1, v0, v1, y = 0.01, turn = 0) { const w = u1 - u0, d = v1 - v0, odd = turn % 2 !== 0; return this.add(PLANE, skin, (u0 + u1) / 2, y, (v0 + v1) / 2, -Math.PI / 2, 0, turn * Math.PI / 2, odd ? d : w, odd ? w : d, 1); }
  // A patch standing up, facing out into the room.
  wall(skin, u0, u1, y0, y1, v) { return this.add(PLANE, skin, (u0 + u1) / 2, (y0 + y1) / 2, v, 0, 0, 0, u1 - u0, y1 - y0, 1); }
  get empty() { return !this.list.length; }
  mesh(mat) { const g = mergeGeometries(this.list); for (const q of this.list) q.dispose(); this.list = []; return new THREE.Mesh(g, mat); }
}

const FACE = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };      // the way its front looks: how far it is turned
const hold = text => Math.max(5, Math.min(13, 2.5 + text.length * 0.055));

// ---------------------------------------------------------------- one exhibit, as it is built and played
class Ex {
  constructor(X, def, room) {
    this.X = X; this.k = X.k; this.def = def; this.id = def.id; this.room = room; this.fy = room.y;
    this.ox = def.at[0]; this.oz = def.at[1]; this.turn = FACE[def.face] || 0; this.cs = Math.cos(this.turn); this.sn = Math.sin(this.turn);
    this.wide = def.size[0]; this.deep = def.size[1];
    const R = X.rooms.get(room.id);
    this.S = new Build(X.atlas, new THREE.Matrix4().makeRotationY(this.turn).setPosition(this.ox, this.fy, this.oz));
    this.S.list = R.S.list;      // (the room's fixed parts are one mesh: every exhibit in it adds to the same list)
    this.group = new THREE.Group(); this.group.position.set(this.ox, this.fy, this.oz); this.group.rotation.y = this.turn; R.moving.add(this.group);
    this.t = { u: 0, v: 0, y: 0, low: false }; this.here = false; this.was = new Map(); this.solids = []; this.done = false;
  }
  cell(w, h, draw) { return this.X.atlas.cell(w, h, draw); }
  part(fn, glow = false) { const B = new Build(this.X.atlas); fn(B); const m = B.mesh(glow ? this.X.glow : this.X.mat); this.group.add(m); return m; }
  at(u, v, y = 0) { return { x: this.ox + u * this.cs + v * this.sn, y: this.fy + y, z: this.oz - u * this.sn + v * this.cs }; }
  local(x, z) { const dx = x - this.ox, dz = z - this.oz; return [dx * this.cs - dz * this.sn, dx * this.sn + dz * this.cs]; }
  // That patch of floor, in the world's own measure.
  rect(u0, u1, v0, v1) { const a = this.at(u0, v0), b = this.at(u1, v1); return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) }; }
  solid(u0, u1, v0, v1, h, more = {}) { const o = { ...this.rect(u0, u1, v0, v1), y0: this.fy + (more.from || 0), y1: this.fy + h, exhibit: this.id, ...more }; delete o.from; this.solids.push(o); if (this.X.settled) this.X.shutOff([o]); return o; }
  // Something solid that is moved: its box set again from the exhibit's measure.
  move(o, u0, u1, v0, v1) { Object.assign(o, this.rect(u0, u1, v0, v1)); }
  surface(u0, u1, v0, v1, h0, h1 = h0, more = {}) {
    const alongX = Math.abs(this.cs) > 0.5, flip = alongX ? this.cs < 0 : this.sn > 0;      // (does u run against the world's own axis)
    const s = { skin: 'exhibit', ...this.rect(u0, u1, v0, v1), axis: alongX ? 'x' : 'z', h0: 0, h1: 0, exhibit: this.id, surface: true, ...more };
    s.set = (a, b = a) => { s.h0 = this.fy + (flip ? b : a); s.h1 = this.fy + (flip ? a : b); }; s.set(h0, h1);
    this.solids.push(s); if (this.X.settled) this.X.shutOff([s]); return s;
  }
  tether(u, v, len, give = 0) {
    const a = this.at(u, v), p = this.k.pos, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz);
    if (d > len) { const nx = dx / d, nz = dz / d, w = this.k.v.vel, out = w.x * nx + w.z * nz; p.x = a.x + nx * len; p.z = a.z + nz * len; if (out > give) { w.x -= nx * (out - give); w.z -= nz * (out - give); } }
    const [lu, lv] = this.local(p.x, p.z); return { taut: d >= len - 1e-3, d: Math.min(d, len), du: lu - u, dv: lv - v };
  }
  span(m, a, b) { _p.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const d = _p.length() || 1e-3; m.position.set(a[0], a[1], a[2]); m.quaternion.setFromUnitVectors(_X, _p.divideScalar(d)); m.scale.x = d; }
  on(b, pad = 0) { const t = this.t; return t.low && t.u > b.u0 - pad && t.u < b.u1 + pad && t.v > b.v0 - pad && t.v < b.v1 + pad; }
  enter(name, b) { const now = this.on(b), was = this.was.get(name); this.was.set(name, now); return now && !was; }
  say(text) { this.k.say(text, 0, hold(text), true); }
  puff(u, y, v, n = 10, o = {}) { const p = this.at(u, v, y); this.X.puffs.emit(p.x, p.y, p.z, n, o); }
  note(f, d = 0.3, o = {}) { this.k.synth.note(f, d, o); }
  win(quiet = false, words = null) {
    const d = this.def, first = learn(d.id, d.title, d.where, d.text);
    if (!quiet) this.k.synth.chime([523, 659, 784, 1047], { gap: 0.12, dur: 1.2 });
    if (words || first) this.say(words || 'In your notebook: ' + d.title + '.');      // (no def.done line, "It stands.", when it is done again: it is seen. The owner, 2026-12-09: alerts purged)
    this.done = true;
  }
  // The board: a panel on two legs. `u` its middle, `wide` its width; it is two thirds as tall. Its name across the top, its label
  // under that, its picture (512 by 188, drawn by `draw`), and what to do along the bottom.
  board(u, wide, { title = this.def.title, label = this.def.label, how = this.def.how, accent = '#e3a63c', bg = '#14303c', ink = '#f4ecd8', v = 0.09, y0 = 0.5, draw = null } = {}) {
    const W = 512, H = 340, TOP = 122, tall = wide * H / W, S = this.S, K = 0.8125;      // (drawn 512 by 340, kept at thirteen sixteenths of that: four boards to a shelf of the picture, and room beside them)
    const c = this.cell(W * K, H * K, (g, w0, h0) => {
      const w = W, h = H; g.scale(K, K);
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = accent; g.fillRect(0, 0, w, 46);
      g.fillStyle = '#1b1608'; fitText(g, title, { x: w / 2, y: 24, w: w - 36, h: 36, px: 32, weight: '700', family: SANS });
      g.fillStyle = ink; fitText(g, label, { x: w / 2, y: 85, w: w - 28, h: 66, px: 26, weight: '600', family: SANS, lines: 3, wrapAt: 0.99 });      // (big: on a phone the picture is half the size)
      if (draw) { g.save(); g.translate(0, TOP); g.beginPath(); g.rect(0, 0, w, 188); g.clip(); draw(g, w, 188); g.restore(); }
      g.fillStyle = accent; fitText(g, how, { x: w / 2, y: 325, w: w - 36, h: 24, px: 20, weight: '700', family: SANS });
    });
    S.box(accent, u - wide / 2 - 0.04, u + wide / 2 + 0.04, y0 - 0.04, y0 + tall + 0.04, v - 0.05, v);
    S.wall(c, u - wide / 2, u + wide / 2, y0, y0 + tall, v + 0.004);
    for (const s of [-1, 1]) S.box('#3b3f45', u + s * (wide / 2 - 0.12) - 0.03, u + s * (wide / 2 - 0.12) + 0.03, 0, y0 - 0.04, v - 0.045, v - 0.005);
    this.solid(u - wide / 2 - 0.04, u + wide / 2 + 0.04, v - 0.06, v + 0.01, y0 + tall + 0.04);
    return { u0: u - wide / 2, u1: u + wide / 2, y0, y1: y0 + tall, v: v + 0.004, tall, px: wide / W, top: TOP };      // (px: metres to a pixel of it; top: how far down it its picture starts)
  }
  // Its floor: a mat the colour given, a bright line round it.
  mat(colour = '#1c3a45', edge = '#e3a63c') {
    const S = this.S, w = this.wide / 2, d = this.deep, e = 0.05;
    S.flat(colour, -w, w, 0, d, 0.004);
    S.flat(edge, -w, w, d - e, d, 0.006); S.flat(edge, -w, -w + e, 0, d, 0.006); S.flat(edge, w - e, w, 0, d, 0.006);
  }
  // A plate on the floor to drive onto: a low rim and its picture. Returns its box.
  pad(u, v, size, skin, rim = '#d9d2c0', turn = 0) {
    const h = size / 2, S = this.S;
    S.box(rim, u - h - 0.03, u + h + 0.03, 0, 0.012, v - h - 0.03, v + h + 0.03);
    S.flat(skin, u - h, u + h, v - h, v + h, 0.016, turn);
    return { u0: u - h, u1: u + h, v0: v - h, v1: v + h, u, v };
  }
}

// ---------------------------------------------------------------- the feature
feature({
  id: 'exhibits',
  init(k) {
    const T = k.THREE, P = k.plan, defs = EXHIBITS.filter(d => P.byId[d.room] && !P.byId[d.room].shut);
    this.list = []; this.rooms = new Map(); if (!defs.length) return;
    const atlas = new Atlas();
    const X = this.X = { k, atlas, rooms: this.rooms, settled: false, shutOff: list => this._shutOff(k, list) };
    // One material for everything, lit a little by its own picture so that it reads in a dark room (no light is added);
    // and the same again burning brighter, for what is lit up when something is done.
    const skin = { map: atlas.tex, emissiveMap: atlas.tex, emissive: 0xffffff, roughness: 0.82, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 };
    X.mat = new T.MeshStandardMaterial({ ...skin, emissiveIntensity: 0.42 });
    X.glow = new T.MeshStandardMaterial({ ...skin, emissiveIntensity: 1.0 });
    X.puffs = k.puffs(70, { color: 0xffe9a8, size: 0.09 });
    const root = this.root = new T.Group(); root.name = 'exhibits'; k.group.add(root);
    for (const d of defs) {
      const room = P.byId[d.room];
      if (!this.rooms.has(room.id)) { const moving = new T.Group(); moving.name = 'exhibits:' + room.id; moving.visible = false; root.add(moving); this.rooms.set(room.id, { room, S: { list: [] }, moving, list: [], near: false }); }
      const E = new Ex(X, d, room);
      try { d.build(E); } catch (e) { console.error('exhibit ' + d.id, e); E.group.visible = false; continue; }
      this.rooms.get(room.id).list.push(E); this.list.push(E);
    }
    for (const R of this.rooms.values()) {
      if (!R.S.list.length) continue;
      const B = new Build(atlas); B.list = R.S.list; const m = R.fixed = B.mesh(X.mat); m.name = 'exhibits-fixed:' + R.room.id; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
    }
    atlas.tex.needsUpdate = true; once(atlas.canvas);
    if (k.G.warm) { for (const R of this.rooms.values()) R.moving.visible = true; const hide = () => { for (const R of this.rooms.values()) R.moving.visible = R.near; }; k.G.warm(root).then(hide, hide); }
  },
  // What the exhibits shut off the floor goes into the plan once everything dealt in the first frames of play is down.
  _shutOff(k, list) {
    for (const o of list) (o.surface ? k.plan.surfaces : k.plan.obstacles).push(o);
    const gd = features.find(f => f.id === 'guards');      // (the robots' floors were laid before this: tell them, as src/lobby.js does for its benches)
    for (const b of (gd && gd.bots) || []) if (b.P && b.P.grid && Math.abs(b.P.fy - (list[0].surface ? Math.min(list[0].h0, list[0].h1) : list[0].y0)) < 1.5) shut(b.P.grid, list.filter(o => !o.moves).map(o => (o.surface ? { ...o, y0: Math.min(o.h0, o.h1) - 0.5, y1: Math.max(o.h0, o.h1) } : o)));
  },
  _settle(k) {
    if (placingNow() || !k.plan.stripped) return;      // (plan.stripped: the lost things, the notes and the mice are down, main.js; as the scavengers' set and the staff's notes wait)
    this.X.settled = true;
    for (const E of this.list) if (E.solids.length) this._shutOff(k, E.solids);
  },
  update(dt, k) {
    const X = this.X; if (!X) return;
    if (!X.settled) this._settle(k);
    const p = k.pos;
    for (const R of this.rooms.values()) {
      const near = k.inRoom(R.room.id, 9);
      if (near !== R.near) { R.near = near; R.moving.visible = near; }
      if (!near) continue;
      for (const E of R.list) {
        const [u, v] = E.local(p.x, p.z), t = E.t, y = p.y - E.fy;
        t.u = u; t.v = v; t.y = y; t.low = y > -0.2 && y < 0.5;
        const here = Math.abs(u) < E.wide / 2 + 0.3 && v > -0.3 && v < E.deep + 0.3 && y > -0.3 && y < 3;
        E.here = here;
        // (worked while the toy is at it, and a little after it has gone, so that what was set going comes to rest)
        if (here) E.idle = 0; else E.idle = (E.idle || 0) + dt;
        if (here || E.idle < 30) try { E.def.update(dt, E); } catch (e) { console.error('exhibit ' + E.id, e); E.def.update = () => {}; }
      }
    }
    X.puffs.update(dt);
  },
  spots() { return placingNow() || !this.list ? [] : this.list.map(E => ({ kind: 'exhibit', id: 'exhibit-' + E.id, name: E.def.title, ...E.at(0, E.deep / 2) })); },
  reset() { for (const E of this.list || []) { E.was.clear(); E.done = false; try { if (E.def.reset) E.def.reset(E); } catch (e) { console.error('exhibit ' + E.id, e); } } },
  fresh() { forget(); },
});
export { learned };
