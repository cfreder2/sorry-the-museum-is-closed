// The robot bay's mouse game. The owner, 2026-12-09: "the robot bay needs to let you become a robot and zap wind-up mice
// that you release as a mini game."
//
//   * THE DOCK (src/finalefit.js bPilotDock, out in the bay towards its east wall): two plates and a post with a cable. A bay robot stands
//     on one, charged, its lens dark; the other is the toy's, a ring on it lit. Drive onto the ring and the action button
//     (E, a pad's X, the button on glass) says DRIVE. Pressed: the toy is put square on its plate, sparks run up the
//     cable, the robot's lens comes on green, and the camera goes over to it. The toy stays where it docked, held.
//   * THE ROBOT drives on the toy's own controls (throttle, steer; on glass the thumbstick), as a robot on tracks would: it
//     turns on the spot. Its camera sits behind and over it. It cannot leave the bay.
//   * THE MICE: a red tin box of them across the floor (bMouseBox) drops the flap at its foot, and they come down it one at
//     a time: tin mice, a key turning in each one's back, whirring, zig-zagging over the floor, veering off when the robot
//     comes close, in a pen taped out on the floor in front of the box; each dashes off the flap before it starts to
//     zig-zag. More of them, and quicker, as it goes on.
//   * THE ZAP: the action button (E, a pad's A or X, JUMP or ZAP on glass) fires a short bolt from the prong on the robot's
//     head at the nearest mouse within a cone ahead of it (about 35 degrees either side, 4.2 m): steering the robot round is
//     the aiming, which a toy-car's controls do well on a keyboard, a pad and glass alike. Nothing in the cone, the bolt
//     goes into the floor ahead. A zapped mouse sparkles, spins and stops, on its side, its key still.
//   * THE ROUND: forty seconds. The count and the time at the top of the screen; at the end, the count and the best
//     ('after-hours.robotbay', kept through a new game, as the courses' best times are). The robot's lens goes out where it
//     stands, the mice run down, and the camera comes back to the toy on its dock. Esc, P or a pad's B ends it early, as a
//     scene is skipped (the count so far is kept as the round's).
//   * THE CHASE: the bay is in none of the run's chase zones (src/baserun.js ZONES), so a chasing robot stops at its door
//     and waits; the dock is not offered while one that is running is within 12 m of the toy; and while the round is on it
//     is a cutscene to the rest of the game (G.cutscene), so no robot is sent (baserun _spawns), the guide mouse keeps out
//     of it and nothing is said over it. If a chaser did come within 3 m, the round would end.
//   * Reduce motion (Settings): no wobble on the mice, a slow spin when zapped, the bolt drawn once rather than flickering,
//     fewer sparks.
// Then the robot takes itself back onto its plate (DRIVE is offered again once it is there). The zapped mice lie where they
// stopped until the toy has been out of the bay a moment (or the next round): then the box is shut and the floor cleared.
//
// For tests: G.robotbay = { start(), stop(), zap(), aim(i) (turn to the i-th nearest mouse), boltFor(s), state, score, best, t, robot, mice, dock, homing }.

import * as THREE from 'three';
import { feature } from './features.js';
import { confine } from './plan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';

const TAU = Math.PI * 2;
const KEY = 'after-hours.robotbay';
const ROUND = 40;             // seconds of mice
const WAKE = 1.1;             // from DRIVE to the robot in your hands (the camera going over, the lens coming on)
const END = 1.8;              // from the last second to the toy again
const TOP = 3.1, BACK = 1.5, ACC = 6, TURN = 2.7;      // the robot: m/s forward and back, m/s², radians a second at full lock
const RR = 0.38;              // the robot's radius
const CONE = 0.62, REACH = 4.2, COOL = 0.4, BOLT = 0.24;      // the zap: half-angle, reach (m), between zaps, how long a bolt shows (s)
const N = 24;                 // mice in the box
const MS = 1.5;               // the mice drawn this much over the size they are made at (a toy's mouse, seen from a robot's height)
const MR = 0.14;              // a mouse's radius, for walls and things
const SAFE = 12;              // no dock while a chasing robot is this near (m)
const PEN = { d0: -1.25, d1: 12.5, u: 8.5 };      // the mice's pen, taped out on the floor: from just behind their box to 12.5 m out in front of it, 8.5 m either side
const std = (color, k = 0.3, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.4, emissive: color, emissiveIntensity: k, ...o });
const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const add = (r, g, b, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// One colour through a geometry, so that the parts of a mouse can be one mesh (and their tin colour the instance's).
const tint = (g, r, gg, b) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); return g; };
// The tin glows a little in its own colour (the base is lit by what glows: src/baserunlook.js), the instance's tint and all.
function selfLit(mat, k) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ' + k.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'rbSelfLit' + k;
  return mat;
}

// ---------------------------------------------------------------- what it is made of
// A wind-up mouse, nose along +z: a tin body, a snout and a black nose, ears, eyes, two little wheels under it, a wire tail
// curling up behind. (The key is apart from it: it turns.)
function mouseGeo() {
  const parts = [];
  const body = new THREE.SphereGeometry(0.07, 14, 9); body.scale(0.78, 0.62, 1.6); body.translate(0, 0.058, 0); parts.push(tint(body, 1, 1, 1));
  const seam = new THREE.TorusGeometry(0.056, 0.005, 4, 18); seam.scale(1, 0.8, 1); seam.translate(0, 0.058, 0); parts.push(tint(seam, 0.55, 0.55, 0.58));
  const snout = new THREE.ConeGeometry(0.032, 0.075, 10); snout.rotateX(Math.PI / 2); snout.translate(0, 0.05, 0.13); parts.push(tint(snout, 1, 1, 1));
  const nose = new THREE.SphereGeometry(0.012, 6, 4); nose.translate(0, 0.05, 0.168); parts.push(tint(nose, 0.04, 0.04, 0.05));
  for (const s of [-1, 1]) {
    const ear = new THREE.CylinderGeometry(0.03, 0.03, 0.006, 12); ear.rotateX(Math.PI / 2); ear.rotateY(s * 0.35); ear.translate(s * 0.04, 0.105, 0.045); parts.push(tint(ear, 1.25, 0.8, 0.85));
    const eye = new THREE.SphereGeometry(0.009, 6, 4); eye.translate(s * 0.03, 0.078, 0.095); parts.push(tint(eye, 0.03, 0.03, 0.04));
    const wh = new THREE.CylinderGeometry(0.016, 0.016, 0.012, 8); wh.rotateZ(Math.PI / 2); wh.translate(s * 0.045, 0.016, s > 0 ? 0.05 : -0.05); parts.push(tint(wh, 0.15, 0.15, 0.16));
  }
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.04, -0.105), new THREE.Vector3(0, 0.03, -0.17), new THREE.Vector3(0.03, 0.06, -0.22), new THREE.Vector3(0.0, 0.1, -0.23), new THREE.Vector3(-0.02, 0.08, -0.2)]), 14, 0.004, 3);
  parts.push(tint(tail, 0.25, 0.25, 0.27));
  return mergeGeometries(parts).scale(MS, MS, MS);
}
// The key in its back: a shaft and a bow of two lobes, turning about z (from the mouse's middle, at its back).
function keyGeo() {
  const shaft = new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6); shaft.rotateX(Math.PI / 2); shaft.translate(0, 0, -0.02);
  const parts = [plain(shaft)];
  for (const s of [-1, 1]) { const lobe = new THREE.TorusGeometry(0.019, 0.006, 5, 12); lobe.translate(s * 0.022, 0, -0.048); parts.push(plain(lobe)); }
  return mergeGeometries(parts).scale(MS, MS, MS);
}
// A bay robot, as the ones asleep on their docks along the wall (src/finale.js robotMesh), forward along +z: its steel body
// and skirt, a yellow band, a dome for a head with a lens in it, and the prong on top that the bolt comes from.
function robotModel() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const steel = [], dark = [], black = [], band = [];
  steel.push(new THREE.CylinderGeometry(0.3, 0.36, 0.62, 18).translate(0, 0.33, 0));
  black.push(new THREE.CylinderGeometry(0.37, 0.37, 0.08, 18).translate(0, 0.05, 0));
  band.push(new THREE.CylinderGeometry(0.338, 0.344, 0.06, 18).translate(0, 0.2, 0));
  dark.push(new THREE.SphereGeometry(0.26, 18, 10, 0, TAU, 0, Math.PI / 2).translate(0, 0.64, 0));
  for (const s of [-1, 1]) black.push(new THREE.BoxGeometry(0.05, 0.14, 0.2).translate(s * 0.36, 0.09, 0));      // the tracks' guards
  steel.push(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 6).translate(0, 1.04, -0.03), new THREE.CylinderGeometry(0.04, 0.05, 0.05, 10).translate(0, 0.88, -0.03));
  const M = { steel: std(0x8a9098, 0.3, { metalness: 0.6, roughness: 0.35 }), dark: std(0x3a3d42, 0.25, { metalness: 0.5 }), black: std(0x19191b, 0.15), band: std(0xd8a418, 0.45) };
  for (const [list, m] of [[steel, M.steel], [dark, M.dark], [black, M.black], [band, M.band]]) body.add(new THREE.Mesh(mergeGeometries(list.map(plain)), m));
  const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.07, 0.09) });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18), lensM); lens.position.set(0, 0.8, 0.236); lens.rotation.x = -0.4; body.add(lens);
  // (and three lamps on its back, lit with the lens: behind it, the camera sees that it is on)
  const back = new THREE.Mesh(mergeGeometries([0, 1, 2].map(i => plain(new THREE.BoxGeometry(0.05, 0.05, 0.02).translate((i - 1) * 0.08, 0.5, -0.33)))), lensM); back.rotation.x = 0; body.add(back);
  const tipM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.25, 0.3) }), tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 6), tipM); tip.position.set(0, 1.21, -0.03); body.add(tip);
  return { group: g, body, lens, lensM, tip, tipM };
}
// Hazard tape, yellow and black, for the pen's edge on the floor.
function tapeTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 16; const x = c.getContext('2d');
  x.fillStyle = '#d8a418'; x.fillRect(0, 0, 64, 16); x.fillStyle = '#141416';
  for (let i = -16; i < 64; i += 16) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + 8, 16); x.lineTo(i + 24, 0); x.lineTo(i + 16, 0); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
// The box's label, over the hatch: lettering on the tin, as on the box a toy came in.
function labelTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#8a1f18'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112);
  x.fillStyle = '#8a1f18'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 54px Impact, "Arial Black", sans-serif'; x.fillText('WIND-UP MICE', 256, 52);
  x.font = 'bold 26px Impact, "Arial Black", sans-serif'; x.fillText('KEEP WOUND', 256, 98);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

feature({
  id: 'robotbay',
  init(k) {
    this.k = k; this.state = 'idle'; this.built = false; this.score = 0; this.t = 0; this.away = 0;
    try { this.best = Math.max(0, parseInt(JSON.parse(localStorage.getItem(KEY) || '{}').best, 10) || 0); } catch { this.best = 0; }
    const me = this;
    k.G.robotbay = {
      start: () => (me._ready() ? me.start(k) : false), stop: () => me.stop(k, true), zap: () => me.zap(k), aim: i => me._aim(i), boltFor: t => { me.boltLen = t; },      // (boltFor: how long a bolt shows, long enough for a picture of one)
     
      get state() { return me.state; }, get homing() { return !!me.homing; }, get score() { return me.score; }, get best() { return me.best; }, get t() { return me.t; },
      get robot() { return me.bot ? { x: me.bot.x, z: me.bot.z, yaw: me.bot.yaw, v: me.bot.v } : null; },
      get mice() { return me.mice ? me.mice.filter(m => m.on).map(m => ({ x: m.x, z: m.z, state: m.state })) : []; },
      get dock() { return me.dock ? { x: me.dock.x, y: me.dock.y, z: me.dock.z, yaw: Math.atan2(me.dock.fx, me.dock.fz) } : null; },
    };
  },
  _ready() {
    if (this.built) return true;
    const P = this.k.plan, marks = P.marks || [], at = kind => marks.find(m => m.kind === kind && m.room === 'B-bay');
    this.dock = at('pilotdock'); this.seat = at('pilotbot'); this.box = at('mousebox'); this.room = P.byId['B-bay'];
    if (!this.dock || !this.seat || !this.box || !this.room) return false;
    this._build(); return true;
  },
  active(k) { return this.state !== 'idle' || this.built || k.inRoom('B-bay', 6); },

  // ---------------------------------------------------------------- building
  _build() {
    this.built = true;
    const k = this.k, g = this.grp = new THREE.Group(); g.name = 'robot bay game'; g.userData.unsealed = true; k.group.add(g);      // (unsealed: the bolt and its flashes are made at the origin and moved, and src/seal.js measures a thing once: it took them for things up in the world, and hid them down here)
    // the robot on its plate
    const R = this.R = robotModel(); g.add(R.group);
    this.bot = { x: 0, z: 0, yaw: 0, v: 0, turn: 0 }; this._home();
    // the ring on the toy's plate: lit while there is a robot to drive
    this.ringM = add(0.3, 1.5, 0.7); const ring = this.ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 40), this.ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(this.dock.x, this.dock.y + 0.012, this.dock.z); g.add(ring);
    // the box's flap and its label
    const B = this.box, pivot = this.flap = new THREE.Group(); pivot.position.set(B.x + B.fx * 0.005, B.y, B.z + B.fz * 0.005); pivot.rotation.y = Math.atan2(B.fx, B.fz); g.add(pivot);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(B.w, B.h, 0.02), std(0xa82c24, 0.35, { metalness: 0.6, roughness: 0.35 })); flap.position.set(0, B.h / 2, 0.01); pivot.add(flap);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshBasicMaterial({ map: labelTex(), color: new THREE.Color(0.8, 0.8, 0.8) })); lab.position.set(B.x + B.fx * 0.02, B.y + 0.44, B.z + B.fz * 0.02); lab.rotation.y = pivot.rotation.y; g.add(lab);
    this.flapA = 0;
    // the pen, taped out round the box and the floor in front of it
    { const W = 0.09, strips = [], at = (u, d) => [B.x + B.fz * u + B.fx * d, B.z - B.fx * u + B.fz * d];
      const side = (u0, d0, u1, d1) => { const [x0, z0] = at(u0, d0), [x1, z1] = at(u1, d1), len = Math.hypot(x1 - x0, z1 - z0), pg = new THREE.PlaneGeometry(len + W, W); pg.rotateX(-Math.PI / 2); pg.rotateY(-Math.atan2(z1 - z0, x1 - x0)); pg.translate((x0 + x1) / 2, this.room.y + 0.006, (z0 + z1) / 2); const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len + W) / 0.36); strips.push(pg); };
      side(-PEN.u, PEN.d0, PEN.u, PEN.d0); side(PEN.u, PEN.d0, PEN.u, PEN.d1); side(PEN.u, PEN.d1, -PEN.u, PEN.d1); side(-PEN.u, PEN.d1, -PEN.u, PEN.d0);
      const tape = new THREE.Mesh(mergeGeometries(strips), new THREE.MeshBasicMaterial({ map: tapeTex(), color: new THREE.Color(0.55, 0.55, 0.55), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); g.add(tape); }
    // the mice: one instanced mesh for their bodies, one for their keys
    const mm = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.32 }), 0.55);
    const keyM = std(0xc9a040, 0.4, { metalness: 0.75, roughness: 0.3 });
    this.mBody = new THREE.InstancedMesh(mouseGeo(), mm, N); this.mKey = new THREE.InstancedMesh(keyGeo(), keyM, N);
    for (const q of [this.mBody, this.mKey]) { q.count = 0; q.frustumCulled = false; g.add(q); }
    const tins = [0xd9dde2, 0xc8382c, 0x3d6fc4, 0x46a05a, 0xe0b33a, 0xd9dde2], c = new THREE.Color();
    this.mice = [];
    for (let i = 0; i < N; i++) { this.mBody.setColorAt(i, c.setHex(tins[i % tins.length])); this.mice.push({ on: false, i, x: 0, z: 0, h: 0, s: 0, state: 'box', t: 0, zig: 0, side: 1, key: 0, spin: 0, roll: 0, hop: 0, col: tins[i % tins.length] }); }
    this.mBody.instanceColor.needsUpdate = true;
    // the bolt: two crossed ribbons from the prong's tip to what it hit, jagged; a flash at each end
    const SEG = this.SEG = 10; this.boltP = new Float32Array(SEG * 2 * 6 * 3);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(this.boltP, 3));
    this.bolt = new THREE.Mesh(bg, add(0.7, 1.4, 2.6, { side: THREE.DoubleSide })); this.bolt.frustumCulled = false; this.bolt.visible = false; g.add(this.bolt);
    const fl = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.8, 1.4, 2.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; g.add(s); return s; };
    this.flashA = fl(); this.flashB = fl();
    // under the mouse a zap would go to now: a ring (the cone is the robot's facing; this says which one)
    this.aimM = add(0.4, 1.3, 2.2); this.aimRing = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.22, 28), this.aimM); this.aimRing.rotation.x = -Math.PI / 2; this.aimRing.visible = false; g.add(this.aimRing);
    this.sparks = k.puffs(140, { color: 0xffe28a, size: 0.09 });
    this.boltT = 0; this.cool = 0; this.from = new THREE.Vector3(); this.to = new THREE.Vector3(); this.cam = { at: new THREE.Vector3(), look: new THREE.Vector3() };
    // what the mice run into: the bay's own furniture, at their height
    const r = this.room, y = r.y;
    this.solid = k.plan.obstacles.filter(o => o.x1 > r.x0 && o.x0 < r.x1 && o.z1 > r.z0 && o.z0 < r.z1 && o.y0 < y + 0.15 && o.y1 > y + 0.03);
    this.whirr = k.loop({ lp: 7000, hp: 2600 }); this.motor = k.loop({ type: 'sawtooth', freq: 62, lp: 380 });
    if (k.G.warm) { const p = k.G.warm(g); if (p && p.catch) p.catch(() => {}); }
  },
  _home() {
    const s = this.seat, b = this.bot; b.x = s.x; b.z = s.z; b.yaw = Math.atan2(s.fx, s.fz); b.v = 0; b.turn = 0; this.homing = null;
    this._place(); this._lens(0.05, 0.07, 0.09); this.R.body.rotation.set(0, 0, 0);
  },
  _place() { const b = this.bot, G = this.R.group; G.position.set(b.x, this.room.y, b.z); G.rotation.y = b.yaw; },
  _lens(r, g, b) { this.R.lensM.color.setRGB(r, g, b); },

  // ---------------------------------------------------------------- the dock
  // Free to start: in play, nothing else has the toy or the screen, and no robot after it is near.
  _free(k) {
    const G = k.G;
    if (G.state !== 'play' || G.racing || G.held || G.cutscene || G.cineEye || G.ride || G.study) return false;
    const ch = G.baserun && G.baserun.alarm ? G.baserun.chasers : null, p = k.pos;
    return !(ch && ch.some(c => c.on && !c.down && Math.hypot(c.x - p.x, c.z - p.z) < SAFE));
  },
  near(v, k) {
    if (this.state === 'play') return { verb: 'ZAP', act: () => this.zap(k) };      // (on glass, the button is the zap: no card)
    if (this.state !== 'idle' || !this.built || this.homing || k.G.roomId !== 'B-bay') return null;
    const d = this.dock; if (!k.close(d, 0.75, 1) || !this._free(k)) return null;
    return { verb: 'DRIVE', card: ['A bay robot', 'Charged, and nobody driving it.', 'drive it'], act: () => this.start(k) };
  },

  // ---------------------------------------------------------------- a round
  start(k) {
    if (this.state !== 'idle' || !this._free(k)) return false;
    const G = k.G, v = G.vehicle, d = this.dock, me = this;
    this._clear(); this._home(); this.flapA = 0; this._flap();
    // the toy onto its plate, square, and held there
    const yaw = Math.atan2(d.fx, d.fz); if (v.kind === 'car') v.place(d.x, d.z, yaw, d.y); else v.place(d.x, d.z, yaw, d.y + 0.35);
    this.hold = k.hold((dt, inp) => me._drive(dt, inp));
    G.cutscene = this.cutFn = inp => { if (me.state === 'play' || me.state === 'wake') { if (inp.took('pause') || inp.took('back')) me.stop(k, true); else if (inp.took('look')) me.zap(k); } inp.queue.clear(); };
    this.state = 'wake'; this.t = 0; this.score = 0; this.next = 0; this.out = 0; this.cool = 0; this.chk = 0;
    const cp = G.camera ? G.camera.position : k.pos; this.cam.at.copy(cp); this.cam.look.set(v.pos.x, v.pos.y + 0.2, v.pos.z);
    k.synth.noise(0.12, { vol: 0.05, lp: 1600 }); k.synth.note(180, 0.9, { type: 'sawtooth', vol: 0.025, to: 720, at: 0.15 });
    for (let i = 0; i < 8; i++) this.sparks.emit(d.x - d.fx * 0.7 + (Math.random() - 0.5) * 0.2, d.y + 0.15 + Math.random() * 0.9, d.z - d.fz * 0.7, 1, { spread: 0.05, up: 0.4, life: 0.5, color: 0x9fe8ff });
    if (G.tm && G.tm.event) G.tm.event('robotbay', 'start', {});
    return true;
  },
  // early: Esc, P, a pad's B (as a scene is skipped); or the game wanting the toy back (reset)
  stop(k, early) {
    if (this.state === 'idle') return;
    if (this.state === 'wake' || this.state === 'play') { this._result(k, early); }
    this._release(k);
  },
  _release(k) {
    const G = k.G;
    if (this.hold) { k.hold(null); this.hold = null; }
    if (G.cutscene && G.cutscene === this.cutFn) G.cutscene = null;
    this.state = 'idle'; this.R.body.rotation.set(0, 0, 0); this.aimRing.visible = false;
    this.homing = { t: 0, leg: 0 }; this._lens(0.08, 0.6, 0.25);
    if (this.whirr) this.whirr.set(0); if (this.motor) this.motor.set(0);
  },
  _result(k, early) {
    const n = this.score, isBest = n > this.best && n > 0;
    if (isBest) { this.best = n; try { localStorage.setItem(KEY, JSON.stringify({ best: n })); } catch { /* private window */ } }
    this._hud(`MICE ${n}   ${isBest ? 'BEST' : 'best ' + this.best}`, 4);
    if (isBest) k.synth.chime([523.25, 659.25, 783.99, 1046.5], { gap: 0.1, dur: 0.6, vol: 0.04 }); else k.synth.chime([659.25, 523.25, 392], { gap: 0.14, dur: 0.5, vol: 0.035 });
    this._lens(0.05, 0.07, 0.09); this.bot.v = 0; this.bolt.visible = this.flashA.visible = this.flashB.visible = false;
    for (const m of this.mice) if (m.on && (m.state === 'run' || m.state === 'out')) m.state = 'spent';
    if (k.G.tm && k.G.tm.event) k.G.tm.event('robotbay', 'end', { n, early: !!early });
  },
  _hud(text, hold) {
    let el = this.el;
    if (!el) { el = this.el = document.createElement('div'); el.id = 'robotbayHud'; el.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 58px);left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:10px;background:rgba(10,14,22,.62);color:#f3efe2;font:600 17px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.04em;pointer-events:none;z-index:30;text-align:center;white-space:pre'; document.body.append(el); }
    el.hidden = !text; if (text && el.textContent !== text) el.textContent = text;
    clearTimeout(this._off); if (hold) this._off = setTimeout(() => { el.hidden = true; }, hold * 1000);
  },

  // ---------------------------------------------------------------- the robot, on the toy's controls (G.ride, through k.hold)
  _drive(dt, inp) {
    const b = this.bot; if (this.state !== 'play') { b.v *= Math.exp(-dt * 6); return; }
    const th = inp.throttle != null ? inp.throttle : (inp.pitch || 0), st = inp.steer != null ? inp.steer : (inp.yaw || inp.roll || 0);
    if (inp.jump) this.zap(this.k);
    const want = th >= 0 ? th * TOP : th * BACK, a = Math.abs(want) > Math.abs(b.v) && Math.sign(want) === Math.sign(b.v || want) ? ACC : ACC * 1.6;
    b.v += Math.max(-a * dt, Math.min(a * dt, want - b.v));
    b.turn += (st - b.turn) * Math.min(1, dt * 10);
    b.yaw -= b.turn * TURN * dt * (b.v < -0.2 ? 0.8 : 1);
    const x0 = b.x, z0 = b.z;
    b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt;
    this._solid();
    if (dt > 0) { const moved = ((b.x - x0) * Math.sin(b.yaw) + (b.z - z0) * Math.cos(b.yaw)) / dt; if (Math.abs(moved) < Math.abs(b.v) * 0.5) b.v = moved; }      // (against a wall: it stops, it does not keep its speed)
    this._place();
  },
  // The walls, the furniture, the box and the dock; the bay's own floor and no further; and not over the toy.
  _solid() {
    const b = this.bot, r = this.room, p = this._pp || (this._pp = { x: 0, y: 0, z: 0 }), out = this._po || (this._po = { x: 0, y: 0, z: 0 });
    p.x = b.x; p.y = r.y; p.z = b.z; try { confine(this.k.plan, p, RR, false, out); } catch { /* fine */ }
    b.x = Math.max(r.x0 + RR + 0.1, Math.min(r.x1 - RR - 0.1, p.x)); b.z = Math.max(r.z0 + RR + 0.1, Math.min(r.z1 - RR - 0.1, p.z));
    const v = this.k.pos, dx = b.x - v.x, dz = b.z - v.z, dd = Math.hypot(dx, dz), m = RR + 0.25;
    if (dd < m && dd > 1e-4) { b.x = v.x + dx / dd * m; b.z = v.z + dz / dd * m; }
  },
  // After a round it takes itself back: round to the front of its plate, about, and backs on, its lens low; then dark. (Stuck
  // on something on the way, it is simply back after a while.)
  _homeStep(dt) {
    const h = this.homing, b = this.bot, s = this.seat, face = Math.atan2(s.fx, s.fz);
    h.t += dt; if (h.t > 14) { this._home(); return; }
    if (h.leg === 0) {
      const tx = s.x + s.fx * 1.5, tz = s.z + s.fz * 1.5, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz);
      if (d < 0.12) h.leg = 1;
      else { const dy = wrap(Math.atan2(dx, dz) - b.yaw); b.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 2.4 * dt); if (Math.abs(dy) < 0.6) { const m = Math.min(d, Math.min(1.6, d * 2) * dt); b.x += Math.sin(b.yaw) * m; b.z += Math.cos(b.yaw) * m; } this._solid(); }
    } else if (h.leg === 1) { const dy = wrap(face - b.yaw); b.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 2 * dt); if (Math.abs(dy) < 0.02) h.leg = 2; }
    else { const dx = s.x - b.x, dz = s.z - b.z, d = Math.hypot(dx, dz); if (d < 0.03) { this._home(); return; } const m = Math.min(d, 0.9 * dt); b.x += dx / d * m; b.z += dz / d * m; }
    this._place();
  },
  // Point the robot at the i-th nearest mouse (tests).
  _aim(i) { const b = this.bot, ms = this.mice ? this.mice.filter(q => q.on && (q.state === 'run' || q.state === 'out')).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)) : [], m = ms[i]; if (!m) return false; this.bot.yaw = Math.atan2(m.x - this.bot.x, m.z - this.bot.z); this._place(); return true; },

  // ---------------------------------------------------------------- the zap
  zap(k) {
    if (this.state !== 'play' || this.cool > 0) return false;
    this.cool = COOL;
    const b = this.bot, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), y = this.room.y, best = this._target();
    // from the prong's tip, to the mouse or into the floor ahead
    this.from.set(b.x - fx * 0.03, y + 1.18, b.z - fz * 0.03);
    if (best) this.to.set(best.x, y + 0.07, best.z); else this.to.set(b.x + fx * 2.4, y, b.z + fz * 2.4);
    this.boltT = this.boltLen || BOLT; this.boltHit = !!best; this._boltGeo(); this.bolt.visible = true;
    this.flashA.position.copy(this.from); this.flashB.position.copy(this.to); this.flashA.visible = this.flashB.visible = true;
    this.R.body.rotation.x = -0.06;
    k.synth.noise(0.14, { vol: 0.05, lp: 6000 }); k.synth.note(1500, 0.16, { type: 'square', vol: 0.02, to: 320 });
    if (best) {
      best.state = 'hit'; best.t = 0; best.spin = (Math.random() < 0.5 ? -1 : 1) * (k.G.set && k.G.set.reduce ? 7 : 22); this.score++;
      const n = k.G.set && k.G.set.reduce ? 8 : 18;
      this.sparks.emit(best.x, y + 0.1, best.z, n, { spread: 0.12, up: 1.1, life: 0.9, out: 0.9 });
      this.sparks.emit(best.x, y + 0.1, best.z, Math.round(n / 2), { spread: 0.1, up: 0.8, life: 0.7, color: 0x8fe0ff, out: 0.7 });
      const f = 880 * Math.pow(2, Math.min(12, this.score) / 24); k.synth.note(f, 0.35, { type: 'triangle', vol: 0.035, at: 0.04 }); k.synth.note(f * 1.5, 0.3, { type: 'sine', vol: 0.02, at: 0.09 });
      k.synth.note(520, 0.25, { type: 'triangle', vol: 0.02, to: 1300, at: 0.05 });      // (the spring letting go)
    } else { this.sparks.emit(this.to.x, y + 0.03, this.to.z, 5, { spread: 0.1, up: 0.5, life: 0.4, color: 0x8fe0ff }); k.synth.noise(0.2, { vol: 0.03, lp: 2500, at: 0.05 }); }
    return !!best;
  },
  // The mouse a zap would go to: in the cone ahead and in reach, the one nearest its line and nearest the robot.
  _target() {
    const b = this.bot, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    let best = null, bs = Infinity;
    for (const m of this.mice) {
      if (!m.on || m.state !== 'run') continue;      // (not one still coming down the flap: the hatch is not a place to sit and wait)
      const dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz); if (d > REACH || d < 1e-3) continue;
      const off = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / d))); if (off > CONE && d > RR + 0.3) continue;      // (one right under its nose counts, whatever the angle)
      const sc = off * 2.2 + d * 0.35; if (sc < bs) { bs = sc; best = m; }
    }
    return best;
  },
  _boltGeo() {
    const P = this.boltP, S = this.SEG, a = this.from, b = this.to, cam = this.k.G.camera ? this.k.G.camera.position : a;
    const pts = [];
    for (let i = 0; i <= S; i++) {
      const t = i / S, j = i && i < S ? 0.11 * Math.sin(t * Math.PI) : 0;
      pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t + (Math.random() - 0.5) * j, a.y + (b.y - a.y) * t + (Math.random() - 0.5) * j + Math.sin(t * Math.PI) * 0.25, a.z + (b.z - a.z) * t + (Math.random() - 0.5) * j));
    }
    // two ribbons: one across the line of sight, one upright, so that it reads from anywhere
    const dir = new THREE.Vector3().subVectors(b, a).normalize(), view = new THREE.Vector3().subVectors(cam, a).normalize();
    const w1 = new THREE.Vector3().crossVectors(dir, view).normalize(), w2 = new THREE.Vector3().crossVectors(dir, w1).normalize();
    let o = 0;
    for (const w of [w1, w2]) for (let i = 0; i < S; i++) {
      const p = pts[i], q = pts[i + 1], s0 = 0.05 * (1 - 0.5 * i / S), s1 = 0.05 * (1 - 0.5 * (i + 1) / S);
      const A = [p.x - w.x * s0, p.y - w.y * s0, p.z - w.z * s0], B = [p.x + w.x * s0, p.y + w.y * s0, p.z + w.z * s0], C = [q.x + w.x * s1, q.y + w.y * s1, q.z + w.z * s1], D = [q.x - w.x * s1, q.y - w.y * s1, q.z - w.z * s1];
      for (const v of [A, B, C, A, C, D]) { P[o++] = v[0]; P[o++] = v[1]; P[o++] = v[2]; }
    }
    this.bolt.geometry.attributes.position.needsUpdate = true;
  },

  // ---------------------------------------------------------------- each frame
  update(dt, k) {
    if (!this.built) { if (!k.inRoom('B-bay', 6) || !this._ready()) return; }
    const G = k.G, cam = G.camera ? G.camera.position : k.pos, r = this.room, calm = !!(G.set && G.set.reduce);
    this.grp.visible = this.state !== 'idle' || (cam.y < r.y + 5.5 && cam.y > r.y - 1 && cam.x > r.x0 - 8 && cam.x < r.x1 + 8 && cam.z > r.z0 - 8 && cam.z < r.z1 + 8);
    this.sparks.update(dt);
    const now = performance.now() / 1000;
    this.ringM.opacity = this.state === 'idle' ? 0.45 + 0.3 * Math.sin(now * 3.5) : 0.12;
    if (this.state === 'idle') {
      // put back once the toy has been out of the bay a moment
      if (G.roomId !== 'B-bay') { this.away += dt; if (this.away > 2 && this.dirty) { this.dirty = false; this._clear(); this._home(); this.flapA = 0; this._flap(); } } else this.away = 0;
      if (this.homing) { this._homeStep(dt); this.motor.set(this.homing ? 0.006 : 0); }
      this._mice(dt, k, calm);
      if (this.cool > 0) this.cool -= dt;
      this._boltTick(dt, calm);
      return;
    }
    this.dirty = true;
    if (G.cutscene !== this.cutFn) { this.stop(k, true); return; }      // (something else took the screen from it)
    this.t += dt; this.cool = Math.max(0, this.cool - dt);
    const b = this.bot, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
    if (this.state === 'wake') {
      const e = Math.min(1, this.t / WAKE); this._lens(0.3 * e, 2.2 * e, 0.8 * e); this.R.tip.material.color.setRGB(0.2 + 1.2 * e, 0.25 + 1.6 * e, 0.3 + 2.2 * e);
      if (this.t >= WAKE) { this.state = 'play'; this.t = 0; this._hud(`MICE 0   ${ROUND}`); k.synth.noise(0.25, { vol: 0.05, lp: 900 }); }
    } else if (this.state === 'play') {
      if (this.t > 0.35 && this.flapA < 1) { if (!this.flapT) { this.flapT = 1; k.synth.noise(0.18, { vol: 0.06, lp: 1200 }); k.synth.note(140, 0.2, { type: 'square', vol: 0.02 }); } this.flapA = Math.min(1, this.flapA + dt * 4); this._flap(); }
      // the mice out of the box, more and quicker as it goes on
      if (this.flapA >= 1) {
        this.next -= dt;
        const running = this.mice.filter(m => m.on && (m.state === 'run' || m.state === 'out')).length, cap = Math.min(10, 4 + Math.floor(this.t / 6));
        if (this.next <= 0 && running < cap && this.t < ROUND - 1.5) { this._release1(); this.next = Math.max(0.55, 1.9 - this.t * 0.035); }
      }
      this._hud(`MICE ${this.score}   ${Math.max(0, Math.ceil(ROUND - this.t))}`);
      // (the chase never reaches in here; if a robot after the toy ever did come up to it, the round would end)
      if ((this.chk -= dt) <= 0) { this.chk = 0.5; const ch = G.baserun && G.baserun.alarm ? G.baserun.chasers : null, p = k.pos; if (ch && ch.some(c => c.on && !c.down && Math.hypot(c.x - p.x, c.z - p.z) < 3)) { this.stop(k, true); return; } }
      if (this.t >= ROUND) { this._result(k, false); this.state = 'end'; this.t = 0; }
    } else if (this.state === 'end') {
      const e = Math.min(1, this.t / 0.8); this.R.body.rotation.x = 0.12 * e; this.R.tip.material.color.setRGB(0.2, 0.25, 0.3);
      if (this.t >= END) { this._release(k); return; }
    }
    if (this.state !== 'end') this.R.body.rotation.x *= Math.exp(-dt * 10);
    this.R.body.position.y = this.state === 'play' && !calm ? Math.abs(Math.sin(now * 18)) * 0.006 * Math.min(1, Math.abs(b.v)) : 0;
    this._mice(dt, k, calm);
    this._boltTick(dt, calm);
    { const m = this.state === 'play' ? this._target() : null; this.aimRing.visible = !!m; if (m) { this.aimRing.position.set(m.x, r.y + 0.01, m.z); this.aimM.opacity = 0.55 + 0.35 * Math.sin(now * 12); } }
    // the sounds: the mice whirring, the robot's motor
    const running = this.mice.filter(m => m.on && (m.state === 'run' || m.state === 'out')).length;
    this.whirr.set(Math.min(0.03, running * 0.004)); this.motor.set(this.state === 'play' ? 0.008 + Math.min(0.02, Math.abs(b.v) * 0.006 + Math.abs(b.turn) * 0.006) : 0);
    // the camera: behind the robot and over it, kept in the room (eased here; main.js stands it there as it is)
    const want = this._wa || (this._wa = new THREE.Vector3()), look = this._wl || (this._wl = new THREE.Vector3());
    const y = this.room.y; want.set(b.x - fx * 2.9, y + 2.35, b.z - fz * 2.9); look.set(b.x + fx * 2.2, y, b.z + fz * 2.2);
    const m = 0.35; if (want.x < r.x0 + m || want.x > r.x1 - m || want.z < r.z0 + m || want.z > r.z1 - m) { want.x = Math.max(r.x0 + m, Math.min(r.x1 - m, want.x)); want.z = Math.max(r.z0 + m, Math.min(r.z1 - m, want.z)); want.y += 0.6; }
    if (this.state === 'end' && this.t > END - 0.6) { const v = k.pos; want.lerp(this._toyEye(v), Math.min(1, (this.t - (END - 0.6)) / 0.6)); }
    const ease = 1 - Math.exp(-dt * (this.state === 'wake' ? 4 : 7));
    this.cam.at.lerp(want, ease); this.cam.look.lerp(look, 1 - Math.exp(-dt * 10));
    k.camClose = { at: this.cam.at, look: this.cam.look, hard: true };
  },
  _toyEye(v) { const e = this._te || (this._te = new THREE.Vector3()), yaw = this.k.G.vehicle ? this.k.G.vehicle.yaw : 0; return e.set(v.x - Math.sin(yaw) * 1.4, v.y + 0.8, v.z - Math.cos(yaw) * 1.4); },
  _flap() { if (this.flap) this.flap.rotation.x = 1.42 * (1 - Math.pow(1 - this.flapA, 2)); },
  _boltTick(dt, calm) {
    if (this.boltT <= 0) return;
    this.boltT -= dt;
    if (this.boltT <= 0) { this.bolt.visible = this.flashA.visible = this.flashB.visible = false; return; }
    if (!calm && Math.random() < 0.5) this._boltGeo();      // (it flickers; with reduce motion it is drawn once)
    const e = Math.min(1, this.boltT / BOLT); this.bolt.material.opacity = calm ? 0.9 : 0.6 + 0.4 * Math.random();
    this.flashA.scale.setScalar(0.22 * e + 0.06); this.flashB.scale.setScalar((this.boltHit ? 0.9 : 0.5) * e + 0.15);
  },
  // One more mouse down the flap.
  _release1() {
    const m = this.mice.find(q => !q.on); if (!m) return;
    const B = this.box, a = Math.atan2(B.fx, B.fz) + (Math.random() - 0.5) * 0.5;
    Object.assign(m, { on: true, state: 'out', t: 0, x: B.x - B.fx * 0.25, z: B.z - B.fz * 0.25, h: a, s: 1.1 + Math.random() * 0.4 + this.t * 0.012, zig: 0.3 + Math.random() * 0.4, side: Math.random() < 0.5 ? 1 : -1, key: Math.random() * TAU, spin: 0, roll: 0, hop: 0 });
    this.out++;
    for (let i = 0; i < 3; i++) this.k.synth.note(1900 + i * 120, 0.03, { type: 'square', vol: 0.008, at: i * 0.05 });      // (the ratchet: it was wound)
  },
  _blocked(x, z) {
    const r = this.room, M = 1.0, B = this.box, dx = x - B.x, dz = z - B.z, d = dx * B.fx + dz * B.fz, u = dx * B.fz - dz * B.fx;
    if (x < r.x0 + M || x > r.x1 - M || z < r.z0 + M || z > r.z1 - M) return true;
    if (d < PEN.d0 + MR || d > PEN.d1 - MR || Math.abs(u) > PEN.u - MR) return true;      // (the pen)
    for (const o of this.solid) if ((!o.gate || !o.gate.off) && x > o.x0 - MR && x < o.x1 + MR && z > o.z0 - MR && z < o.z1 + MR) return true;
    const v = this.k.pos; if (Math.hypot(x - v.x, z - v.z) < 0.3) return true;
    return false;
  },
  _clear() { if (!this.mice) return; for (const m of this.mice) { m.on = false; m.state = 'box'; } this.mBody.count = this.mKey.count = 0; this.flapT = 0; },
  _mice(dt, k, calm) {
    if (!this.mice) return;
    const y = this.room.y, b = this.bot, now = performance.now() / 1000;
    const M4 = this._m4 || (this._m4 = new THREE.Matrix4()), Q = this._q || (this._q = new THREE.Quaternion()), E = this._e || (this._e = new THREE.Euler(0, 0, 0, 'YXZ')), P = this._v || (this._v = new THREE.Vector3()), S = this._s || (this._s = new THREE.Vector3(1, 1, 1));
    const K = this._k4 || (this._k4 = new THREE.Matrix4()), KQ = this._kq || (this._kq = new THREE.Quaternion()), ZA = this._za || (this._za = new THREE.Vector3(0, 0, 1)), KO = this._ko || (this._ko = new THREE.Matrix4());
    let n = 0;
    for (const m of this.mice) {
      if (!m.on) continue;
      m.t += dt;
      if (m.state === 'out') {      // down the flap and away from the box
        m.x += Math.sin(m.h) * m.s * dt; m.z += Math.cos(m.h) * m.s * dt; m.key += dt * 9;
        if (m.t > 0.55) m.state = 'run';
      } else if (m.state === 'run') {      // zig-zag, off the walls and the furniture, away from the robot when it comes close
        m.key += dt * 9; m.zig -= dt;
        if (m.zig <= 0) { m.zig = 0.32 + Math.random() * 0.5; m.h += m.side * (0.5 + Math.random() * 0.6); m.side = -m.side; }
        const dx = m.x - b.x, dz = m.z - b.z, d = Math.hypot(dx, dz);
        if (d < 1.4 && this.state === 'play') { const away = Math.atan2(dx, dz), turn = wrap(away - m.h); m.h += Math.sign(turn) * Math.min(Math.abs(turn), dt * 5); }
        if (d < RR + MR + 0.02 && d > 1e-4) { m.x = b.x + dx / d * (RR + MR + 0.02); m.z = b.z + dz / d * (RR + MR + 0.02); m.h = Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.6; }      // (bumped: sent off the other way)
        const sp = m.s * (this.state === 'play' ? 1 : 0.6) * (m.t < 1.4 ? 1.7 : 1), nx = m.x + Math.sin(m.h) * sp * dt, nz = m.z + Math.cos(m.h) * sp * dt;
        if (this._blocked(m.x, m.z)) { const B = this.box, cx = B.x + B.fx * (PEN.d0 + PEN.d1) / 2, cz = B.z + B.fz * (PEN.d0 + PEN.d1) / 2; m.h = Math.atan2(cx - m.x, cz - m.z); m.x = nx; m.z = nz; }      // (pushed out of the pen by the robot: straight back in)
        else if (this._blocked(nx, nz)) { m.h += Math.PI + (Math.random() - 0.5) * 1.2; m.zig = 0.4; } else { m.x = nx; m.z = nz; }
        m.roll = calm ? 0 : Math.sin(now * 26 + m.i) * 0.07;
      } else if (m.state === 'hit') {      // sparkle, spin and stop, over on its side
        const e = Math.min(1, m.t / 1.1); m.h += m.spin * dt * (1 - e); m.hop = Math.sin(Math.min(1, m.t / 0.35) * Math.PI) * 0.12; m.roll = (Math.PI / 2) * Math.min(1, m.t / 0.5);
        if (Math.random() < dt * (calm ? 4 : 14) && m.t < 1.2) this.sparks.emit(m.x, y + 0.08, m.z, 1, { spread: 0.08, up: 0.6, life: 0.5, out: 0.4 });
        if (m.t > 1.1) { m.state = 'dead'; m.hop = 0; }
      } else if (m.state === 'spent') {      // the round is over: it runs down where it is
        m.s *= Math.exp(-dt * 2.5); m.key += dt * 9 * m.s; if (m.s > 0.05 && !this._blocked(m.x + Math.sin(m.h) * m.s * dt, m.z + Math.cos(m.h) * m.s * dt)) { m.x += Math.sin(m.h) * m.s * dt; m.z += Math.cos(m.h) * m.s * dt; } m.roll *= Math.exp(-dt * 4);
      }
      // drawn: the body, and the key at its back turning about the mouse's own length
      E.set(0, m.h, m.roll); Q.setFromEuler(E);
      const lift = m.state === 'out' && m.t < 0.45 ? 0.02 : 0;      // (over the flap)
      P.set(m.x, y + m.hop + lift + (m.state === 'run' && !calm ? Math.abs(Math.sin(now * 30 + m.i)) * 0.006 : 0), m.z); M4.compose(P, Q, S);
      this.mBody.setMatrixAt(n, M4);
      KQ.setFromAxisAngle(ZA, m.key); K.makeRotationFromQuaternion(KQ); KO.makeTranslation(0, 0.07 * MS, -0.1 * MS); KO.multiply(K); K.multiplyMatrices(M4, KO);
      this.mKey.setMatrixAt(n, K);
      if (this.mBody.instanceColor) { const c = this._c || (this._c = new THREE.Color()); c.setHex(m.col); if (m.state === 'dead' || m.state === 'hit') c.multiplyScalar(m.state === 'dead' ? 0.55 : 0.55 + 0.45 * Math.max(0, 1 - m.t)); this.mBody.setColorAt(n, c); }
      n++;
    }
    this.mBody.count = this.mKey.count = n;
    if (n || this._had) { this.mBody.instanceMatrix.needsUpdate = this.mKey.instanceMatrix.needsUpdate = true; if (this.mBody.instanceColor) this.mBody.instanceColor.needsUpdate = true; }
    this._had = n > 0;
  },

  reset(k) { if (this.state !== 'idle') { if (this.hold) { k.hold(null); this.hold = null; } if (k.G.cutscene === this.cutFn) k.G.cutscene = null; this.state = 'idle'; } if (this.built) { this._clear(); this._home(); this.flapA = 0; this._flap(); this.bolt.visible = this.flashA.visible = this.flashB.visible = false; } if (this.el) this.el.hidden = true; if (this.whirr) this.whirr.set(0); if (this.motor) this.motor.set(0); },
});
