// The mice free the visitors: a cutscene between the beam taking the toy up into the craft and the launch
// (src/finalelaunch.js). The owner, 2026-12-05: "After you load the art onto the ship, a cutscene should show many mice
// attacking the cylinders that hold the aliens, freeing the aliens. The scene then cuts to black, revealing the aliens on
// the ship with you; there should be far more mice than aliens."
//
// A dip to black, and Sub-level 9:
//   the vent    dozens of the glowing mice pour out of the vent high in the store's south wall (the scavengers' duct comes
//               down to it, src/scavplan.js) and in under its doors
//   the elder   they swarm its cylinder: up the glass, at the seals round its foot, pushing; green sparks where they gnaw.
//               Cracks of light spread up the glass, and it gives way: a soft burst of light and bubbles, the green gone,
//               the glass in pieces on the floor. The elder drifts down, opens its eyes; the mice crowd round it.
//   the young   next door in Observation 2 the same, quicker; and the young one holds out a hand, and a mouse hops into it
//   together    the two of them through the store side by side, the young one with its mouse, the mice streaming ahead
//               towards the way down (the briefing room, the tunnel, the hangar)
// Then black, and out of it the cabin aboard the craft: the two visitors at their places (src/cabinlayout.js guestSpots),
// two dozen mice at theirs, the toy among them (src/guests.js). Then the launch carries on as it was.
// No words on the screen. Skip (SKIP, Space, Enter, Esc, E, a pad's A or B: finalelaunch.js routes it here): the store
// to the cabin, the cabin to the launch.
//
// Kept between visits (src/guests.js FREED_KEY): the cylinders stay broken and empty, their glass in pieces round them;
// a new game puts them back. The voyage (src/voyage.js) carries the guests out to the Moon.
// Reduce motion: the camera holds still in every shot, the burst is a soft glow, the sparks are fewer.
//
// Cheap: the mice are one instanced set (src/moonmice.js), the sparks, bubbles and shards one draw each, the cracks a
// texture on a second skin of the glass; no lights, the glows emissive or additive.
//
// For tests: G.freeing = { play(onDone), skip(), freed, running, sl9, stage, t, mice (how many showing) }.

import * as THREE from 'three';
import { feature, features } from './features.js';
import { MoonMice } from './moonmice.js';
import { radial } from './textures.js';
import { cabinGuests, heldMouse, palm, isFreed, setFreed } from './guests.js';

const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const R = Math.random, rr = (a, b) => a + (b - a) * R();
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const FLOOR = -12;
// When things happen, in seconds from the dip to black (CUT: the store comes up out of it).
const CUT = 0.9;
const AT = {
  elder: CUT + 2.6, crackE: [CUT + 4.6, CUT + 8.4], breakE: CUT + 8.6,
  young: CUT + 10.8, crackY: [CUT + 11.3, CUT + 13.8], breakY: CUT + 14.0, pick: CUT + 16.5,
  together: CUT + 18.8, dark: CUT + 23.6, cabin: CUT + 24.5, cabinEnd: CUT + 28.6,
};
const CABIN_HOLD = AT.cabinEnd - AT.cabin;

// ---- the mice: MoonMice, and some of them up the glass
class Swarm extends MoonMice {
  update(dt, toy, cam) { this._dt = dt; super.update(dt, toy, cam); }
  _draw(cam) {
    const dt = this._dt || 0, T = this.t;
    for (const m of this.list) {
      const c = m.climb; if (!c || m.hidden) continue;
      const j = c.j; c.u = Math.min(1, c.u + dt / 0.35);
      if (c.u >= 1 && c.h < c.top) c.h = Math.min(c.top, c.h + c.sp * dt);
      const going = c.u < 1 || c.h < c.top, e = ease(c.u), r = j.r + 0.012 + (1 - e) * 0.3;
      m.x = j.x + Math.sin(c.a) * r; m.z = j.z + Math.cos(c.a) * r; m.y = (j.y - 0.24) * (1 - e) + (j.y + c.h) * e;
      m.yaw = c.a + Math.PI; m.pitch = -1.5 * e; m.roll = 0; m.air = false; m.bounce = 0; m.stretch = 0; m.bound = 0;
      m.gp += (going ? 8 : 3.5) * TAU * dt; m.amp = going ? 0.75 : 0.4;
      m.fore = going ? 0 : -0.7 + 0.3 * Math.sin(T * 16 + m.ph); m.rub = going ? 0 : 0.25 * Math.sin(T * 13 + m.ph);      // (at the top: scrabbling at the glass)
      m.up = -0.25; m.look = Math.sin(T * 1.3 + m.ph) * 0.35; m.moving = true;
    }
    super._draw(cam);
  }
}

// ---- the cracks: one texture, each line's red the moment it appears (1 first, 0 last), its green how bright
function crackTex() {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
  const segs = [];
  const grow = (x, y, a, t, depth, w) => {
    const n = 5 + Math.floor(R() * 5);
    for (let i = 0; i < n; i++) {
      const L = 10 + R() * 24, nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L;
      segs.push([x, y, nx, ny, t, w]); t += L; x = nx; y = ny; a += (R() - 0.5) * 0.9; w = Math.max(1.1, w * 0.93);
      if (depth < 2 && R() < 0.15) grow(x, y, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.7), t, depth + 1, w * 0.75);
      if (y < 4 || y > H - 2) break;
    }
  };
  for (let i = 0; i < 6; i++) grow(512 + (R() - 0.5) * 520, H - 4 - R() * 26, -Math.PI / 2 + (R() - 0.5) * 1.2, R() * 50, 0, 2.2);      // up from the seals at its foot
  for (let i = 0; i < 2; i++) { const x = 512 + (R() - 0.5) * 360, y = H * (0.3 + R() * 0.4), t = 90 + R() * 60; for (let k = 0; k < 4; k++) grow(x, y, k / 4 * TAU + R(), t, 1, 1.6); }      // stars where the climbers push
  const tmax = Math.max(...segs.map(s => s[4])) || 1;
  for (const [x0, y0, x1, y1, t, w] of segs.sort((a, b) => b[4] - a[4])) { c.strokeStyle = `rgb(${Math.round(255 * (1 - 0.97 * t / tmax))},255,0)`; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; return tex;
}
function crackMat(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uK: { value: 0 }, uCol: { value: new THREE.Color(0.4, 1.2, 0.7) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D uMap; uniform float uK; uniform vec3 uCol; varying vec2 vUv;\nvoid main() { vec4 c = texture2D(uMap, vec2(fract(vUv.x + 0.5), vUv.y)); float on = c.g * smoothstep(1.0 - uK, 1.0 - uK + 0.03, c.r); if (on < 0.02) discard; gl_FragColor = vec4(uCol * on, 1.0); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
}
// a shard of glass: a thin sliver of a triangle
function shardGeo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0.05, 0.1, 0, 1], 3)); g.computeVertexNormals(); return g; }
// a cloud of glowing points, each its own colour (its fade)
function points(n, size, col) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-1e4), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true }));
  p.frustumCulled = false; p.renderOrder = 8; return p;
}

feature({
  id: 'freeing',

  init(k) {
    this.k = k; this.run = null; this.t = 0; this.q = []; this.freed = isFreed();
    const P = k.plan; this.jars = (P.marks || []).filter(m => m.kind === 'jar' && m.who && P.byId[m.room] && P.byId[m.room].secret).sort((a, b) => (a.who === 'elder' ? 0 : 1) - (b.who === 'elder' ? 0 : 1));
    if (this.freed) this._smashed(true);
    const me = this;
    k.G.freeing = {
      play: fn => me.play(fn), skip: () => me.skip(), mark: () => me.mark(),
      get freed() { return me.freed; }, get running() { return !!me.run; }, get sl9() { return me.run === 'sl9'; }, get stage() { return me.run ? me.shot || me.run : null; }, get t() { return me.t; },
      get mice() { return me.swarm ? me.swarm.list.filter(m => !m.hidden).length : 0; },
    };
  },
  _L() { return features.find(f => f.id === 'finalelaunch'); },
  _calm() { return !!this.k.G.set.reduce; },

  // ---------------------------------------------------------------- the pieces, built the first time
  _build() {
    if (this.group) return;
    const k = this.k, G = k.G, g = this.group = new THREE.Group(); g.name = 'the mice free the visitors'; g.userData.always = true; g.userData.unsealed = true; k.group.add(g);      // (always, unsealed: what moves in it is not where its box says, src/stream.js, src/seal.js; the store is shown while the player is in the sealed base)
    this.eye = new THREE.PerspectiveCamera(60, 1, 0.05, 100);
    this.swarm = new Swarm({ max: 64, ground: (x, z) => this._ground(x, z), synth: k.synth, reduce: () => this._calm() });
    g.add(this.swarm.group);
    for (let i = 0; i < 60; i++) this.swarm.add('work');
    const tex = crackTex();
    this.cracks = this.jars.map(j => { const m = new THREE.Mesh(new THREE.CylinderGeometry(j.r + 0.006, j.r + 0.006, j.h, 48, 1, true), crackMat(tex)); m.position.set(j.x, j.y + j.h / 2, j.z); m.rotation.y = Math.atan2(j.fx || 0, j.fz == null ? 1 : j.fz); m.renderOrder = 7; m.visible = false; g.add(m); return m; });
    this.sparks = points(160, 0.04, new THREE.Color(1, 1, 1)); g.add(this.sparks); this.sp = Array.from({ length: 160 }, () => ({ life: 0 }));
    this.bubbles = points(140, 0.07, new THREE.Color(1, 1, 1)); g.add(this.bubbles); this.bb = Array.from({ length: 140 }, () => ({ life: 0 }));
    const glow = radial(0, 1.2);
    this.flash = this.jars.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(0.55, 1.5, 0.85), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 9; g.add(s); return s; });
    this.held = heldMouse(1.7, { synth: k.synth, reduce: () => this._calm() }); this.held.visible = false; g.add(this.held);
    this._debris();
    // (its shaders compiled now, in the dip to black, not on the store's first frame)
    for (const o of [this.swarm.group, ...this.cracks, this.sparks, this.bubbles, ...this.flash, this.held]) o.visible = true;
    const hide = () => { for (const o of [...this.cracks, ...this.flash, this.held]) o.visible = false; };
    if (G.warm) { const p = G.warm(g); if (p && p.then) p.then(hide, hide); else hide(); } else hide();
  },
  // underfoot: the plinth's top round a cylinder, the floor elsewhere
  _ground(x, z) { for (const j of this.jars) if (Math.hypot(x - j.x, z - j.z) < j.r + 0.1) return j.y; return FLOOR; },
  // What is left where a cylinder was: its glass in pieces round its foot, and a faint pool of the green. Laid out the same
  // every time (seeded), shown only while Sub-level 9 is drawn.
  _debris() {
    if (this.debris) return;
    const g = this.debris = new THREE.Group(); g.name = 'broken glass'; g.visible = false; g.userData.always = true; (this.group || this.k.group).add(g);
    const n = 40 * this.jars.length, mesh = this.shards = new THREE.InstancedMesh(shardGeo(), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.95, 0.8), transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, fog: false }), n);
    mesh.frustumCulled = false; mesh.renderOrder = 5; g.add(mesh);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
    this.shardAt = [];
    this.jars.forEach((j, ji) => {
      const face = Math.atan2(j.fx || 0, j.fz == null ? 1 : j.fz);
      for (let i = 0; i < 40; i++) {
        const a = face + (rnd() - 0.5) * 3.2, r = j.r * (0.6 + rnd() * 0.5) + (rnd() < 0.6 ? 0.25 + rnd() * 1.4 : 0), x = j.x + Math.sin(a) * r, z = j.z + Math.cos(a) * r;
        const sh = { x, y: this._ground(x, z) + 0.004 + i * 0.0002, z, rx: -Math.PI / 2, ry: rnd() * TAU, sc: 0.05 + rnd() * 0.12, ji };
        this.shardAt.push(sh);
        mesh.setMatrixAt(ji * 40 + i, M.compose(P.set(sh.x, sh.y, sh.z), Q.setFromEuler(E.set(sh.rx, sh.ry, 0, 'YXZ')), S.setScalar(sh.sc)));
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    this.pools = this.jars.map(j => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial(0, 1), color: new THREE.Color(0.1, 0.5, 0.25), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(j.x + (j.fx || 0) * 0.6, FLOOR + 0.006, j.z + (j.fz == null ? 1 : j.fz) * 0.6); m.scale.setScalar(1.5); g.add(m); return m; });
  },
  // the glass gone, the green with it, its pieces on the floor: as kept, or as the cutscene leaves it
  _smashed(on) {      // (not _broken: that is the features kit's own flag)
    for (const j of this.jars) { j.gone = on; const S = this.k.G.secret; if (S && S.jarGlass) S.jarGlass(j, !on); }
    if (on) this._debris();
    if (this.debris) this.debris.userData.on = on;
  },
  /** The visitors are free (the voyage has them aboard): kept, and Sub-level 9 shows it. */
  mark() { if (!this.freed) { this.freed = true; setFreed(true); } if (!this.run) this._smashed(true); },

  active(k) {
    if (this.run || this.hang) return true;
    if (this.debris) { const S = k.G.secret, on = !!(this.debris.userData.on && S && S.deep && S.deep.visible); if (this.debris.visible !== on) this.debris.visible = on; }
    return false;
  },

  // ---------------------------------------------------------------- the cutscene
  play(onDone) {
    const k = this.k, G = k.G, L = this._L();
    if (this.run || !this.jars.length) { if (!this.run && onDone) onDone(); return; }
    this._build();
    if (!document.getElementById('ffreeCss')) { const st = document.createElement('style'); st.id = 'ffreeCss'; st.textContent = 'body.ffree #toast, body.ffree #trophyToast { visibility: hidden !important; }'; document.head.appendChild(st); }
    document.body.classList.add('ffree');      // no words over it: other features' lines wait
    this.onDone = onDone; this.run = 'in'; this.t = 0; this.shot = null; this.cam = null; this.q.length = 0;
    if (L) { L.cam = null; L._fade(true); if (L._beamOff) L._beamOff(); }
    const at = (t, fn) => this.q.push({ t, fn });
    at(CUT, () => this._store());
    at(AT.elder, () => this._shot('elder'));
    at(AT.breakE, () => this._break(0));
    at(AT.young, () => this._shot('young'));
    at(AT.breakY, () => this._break(1));
    at(AT.pick, () => this._pick());
    at(AT.together, () => this._together());
    at(AT.dark, () => { if (L) L._fade(true); });
    at(AT.cabin, () => this._cabin());
    at(AT.cabinEnd - 0.9, () => { if (L) L._fade(true); });
    at(AT.cabinEnd, () => this._done());
    this.q.sort((a, b) => a.t - b.t);
  },
  // Skip: the store goes to black and on to the cabin; the cabin on to the launch.
  skip() {
    if (!this.run || this.skipping) return;
    const L = this._L();
    if (this.run === 'cabin') { this.q.length = 0; this._done(); return; }
    this.skipping = true; this.q.length = 0; if (L) L._fade(true);
    this.q.push({ t: this.t + 0.9, fn: () => { this.skipping = false; this.t = AT.cabin; this._cabin(); this.q.push({ t: AT.cabinEnd - 0.9, fn: () => { if (L) L._fade(true); } }, { t: AT.cabinEnd, fn: () => this._done() }); } });
  },

  // Out of black into the store: everything as it was, the visitors adrift in their cylinders, the mice not yet come.
  _store() {
    const k = this.k, G = k.G, L = this._L();
    this.run = 'sl9';
    for (const id of ['X-vault', 'X-lab']) if (G.lights && G.lights.active && G.lights.isOn && !G.lights.isOn(id)) G.lights.set(id, true);
    this._smashed(false); if (this.debris) { this.debris.visible = false; this.debris.userData.on = false; }
    // the visitors, in their cylinders: held here from now on
    const sp = features.find(f => f.id === 'specimens');
    const list = (G.specimens && G.specimens.vis) || [];
    this.vs = this.jars.map((j, i) => {
      const s = list.find(q => q.j === j); if (!s) return null;
      s.held = true; s.fig.g.visible = true;
      const fx = j.fx || 0, fz = j.fz == null ? 1 : j.fz, face = Math.atan2(fx, fz);
      return { s, fig: s.fig, j, i, mode: 'jar', t: 0, face, yaw: face, wake: 0, reach: 0, lean: 0, think: 0, look: 0, pitch: 0.3, land: { x: j.x + fx * (j.r + 0.42), z: j.z + fz * (j.r + 0.42) } };
    });
    void sp;
    for (const f of this.flash) f.visible = false;
    this.cracks.forEach(c => { c.visible = true; c.material.uniforms.uK.value = 0; });
    for (const p of [...this.sp, ...this.bb]) p.life = 0;
    this.held.visible = false; this.hopper = null;
    this._cast();
    this._shot('vent');
    if (L) L._fade(false);
  },
  // Who goes where: [jar, what it does, when it comes, from where]. 26 to the elder, 22 to the young one, the rest come
  // for the walk out.
  _cast() {
    const S = this.swarm, J = this.jars, list = S.list;
    for (const m of list) { m.hidden = true; m.climb = null; m.act = null; m.job = null; m.stops = null; m.cheer = 0; m.air = false; m.vy = 0; m.startleCd = 1e9; }
    const vent = n => ({ x: 86.5 + rr(-0.55, 0.55), y: -8.75, z: 87.85, drop: true }), stair = () => ({ x: 92.4 + rr(-0.6, 0.6), z: 87.9 }), brief = () => ({ x: 104.3, z: 74.6 + rr(-0.6, 0.6) }), lab = () => ({ x: 80.7, z: 74.6 + rr(-0.6, 0.6) });
    let n = 0;
    const job = (ji, kind, at, from) => { const m = list[n++]; if (!m) return; m.job = { ji, kind, at, from, via: [] }; m.speed = rr(6.5, 8.2); return m; };
    // the elder: from the vent (most), under the stair door, under the door from Observation 2, from the briefing room
    const kinds = ['climb', 'gnaw', 'push'];
    let c = 0;
    for (let i = 0; i < 12; i++) job(0, kinds[c++ % 3], CUT + 0.2 + i * 0.15, vent(i));
    for (let i = 0; i < 5; i++) job(0, kinds[c++ % 3], CUT + 0.6 + i * 0.3, stair());
    for (let i = 0; i < 5; i++) job(0, kinds[c++ % 3], AT.elder - 0.4 + i * 0.22, lab());
    for (let i = 0; i < 4; i++) job(0, kinds[c++ % 3], CUT + 1.0 + i * 0.35, brief());
    // the young one: in through the door to Observation 2 (they have been streaming in while the elder's glass went)
    c = 0;
    for (let i = 0; i < 22; i++) { const m = job(1, kinds[c++ % 3], CUT + 7.2 + i * 0.17, { x: 82.2 + rr(0, 1.2), z: 74.6 + rr(-0.5, 0.5) }); if (m) m.job.via = [{ x: 80.8, z: 74.6 + rr(-0.35, 0.35) }, { x: 79.3, z: 74.6 + rr(-0.4, 0.4) }]; }
    // (the rest: the walk out)
    // each one's place at its cylinder: climbers up the front of the glass, gnawers at the seal on the plinth, pushers round its foot
    J.forEach((j, ji) => {
      const face = Math.atan2(j.fx || 0, j.fz == null ? 1 : j.fz), mine = list.filter(m => m.job && m.job.ji === ji);
      for (const kind of kinds) {
        const of = mine.filter(m => m.job.kind === kind), sp = kind === 'climb' ? 2.3 : kind === 'gnaw' ? 2.9 : 3.0;
        of.forEach((m, i) => { const u = of.length > 1 ? i / (of.length - 1) - 0.5 : 0; m.job.a = face + u * sp + rr(-0.08, 0.08); });
      }
    });
  },
  _send(m) {
    const S = this.swarm, J = m.job, j = this.jars[J.ji], a = J.a, r = J.kind === 'climb' ? j.r + 0.3 : J.kind === 'gnaw' ? j.r + 0.07 : j.r + 0.36;
    const end = { x: j.x + Math.sin(a) * r, z: j.z + Math.cos(a) * r, wait: 1e9, face: { x: j.x, z: j.z }, up: J.kind === 'push' ? 0.5 : 0.2 };
    const stops = [{ x: J.from.x, z: J.from.z, wait: 0.01 }, ...J.via.map(p => ({ ...p, wait: 0.01 })), end];
    S.work(m, stops); m.wait = 0; m.state = 'go'; m.k = 1; m.arrived = false;
    if (J.from.drop) { m.y = J.from.y; m.air = true; m.vy = -rr(1.6, 2.6); }
  },

  // ---------------------------------------------------------------- each frame
  update(dt, k) {
    const G = k.G, L = this._L();
    if (this.hang) {
      if (!this.run && !(L && L.run)) { this.hang.dispose(); this.hang = null; }      // (the launch is over: the voyage has its own)
      else { this._eyeFrom(G.cineEye); this.hang.tick(dt, this.eye); }
    }
    if (!this.run) return;
    this.t += dt;
    while (this.q.length && this.q[0].t <= this.t) this.q.shift().fn();
    if (this.run === 'sl9') this._storeTick(dt);
    if (this.cam) { const e = this.cam(this.t - this.camT0); G.cineEye = e; }
  },
  _eyeFrom(e) { if (!e) return; this.eye.position.copy(e.at); this.eye.lookAt(e.look); this.eye.updateMatrixWorld(true); },
  _storeTick(dt) {
    const k = this.k, G = k.G, T = this.t, calm = this._calm(), S = this.swarm;
    // the mice: out when their moment comes; at their places, to work
    for (const m of S.list) {
      const J = m.job; if (!J) continue;
      if (m.hidden && !J.sent && T >= J.at) { J.sent = true; this._send(m); if (R() < 0.3) S.squeak(2, 0.012); }
      if (m.hidden || !m.stops) continue;
      if (!m.arrived && m.state === 'stop' && m.k === m.stops.length - 1) {
        m.arrived = true;
        if (J.out) { m.hidden = true; continue; }      // (gone on down the tunnel)
        if (J.crowd) { m.cheer = 1.2 + R() * 0.9; m.cheerAt = S.t + R() * 0.5; if (R() < 0.4) S.squeak(3, 0.014); continue; }
        const j = this.jars[J.ji];
        if (J.kind === 'climb') m.climb = { j, a: J.a, h: 0, u: 0, top: rr(0.35, 2.05), sp: rr(0.5, 0.95) };
        else S.pose(m, J.kind === 'gnaw' ? 'groom' : (m.i % 2 ? 'reach' : 'beg'), Infinity);
      }
    }
    // green sparks where they gnaw and push at the seals, and where the climbers scrabble
    const rate = calm ? 2 : 6;
    for (const m of S.list) {
      if (m.hidden || !m.arrived || !m.job || m.job.crowd || m.job.out) continue;
      const j = this.jars[m.job.ji]; if (j.gone) continue;
      const climbTop = m.climb && m.climb.h >= m.climb.top;
      if (!(m.job.kind === 'gnaw' || climbTop || m.job.kind === 'push')) continue;
      if (R() > dt * (m.job.kind === 'push' ? rate * 0.3 : rate)) continue;
      const a = m.job.a, r = j.r + 0.02, y = m.climb ? m.y + 0.12 : m.job.kind === 'gnaw' ? j.y + 0.05 : j.y + 0.02;
      this._spark(j.x + Math.sin(a) * r, y, j.z + Math.cos(a) * r, Math.sin(a), Math.cos(a));
      if (R() < 0.25) k.synth.noise(0.035, { vol: 0.008, lp: 5200 });      // (the gnawing)
    }
    // the cracks spread; the visitors stir as they do
    [AT.crackE, AT.crackY].forEach((w, ji) => {
      const c = this.cracks[ji]; if (!c || !c.visible) return;
      const u = clamp((T - w[0]) / (w[1] - w[0]), 0, 1), U = c.material.uniforms.uK; const was = U.value; U.value = u * u * (1.6 - 0.6 * u);
      if (U.value > was && Math.floor(U.value * 9) > Math.floor(was * 9)) k.synth.note(2300 + R() * 900, 0.05, { type: 'sine', vol: 0.02 });      // (a tick of glass as each runs)
    });
    this._partTick(dt);
    this._visTick(dt);
    S.update(dt, { x: 1e5, y: 0, z: 1e5, yaw: 0, speed: 0, kind: 'none', still: 99, at() { return this; } }, this._eye());
  },
  _eye() { this._eyeFrom(this.k.G.cineEye); return this.eye; },
  _spark(x, y, z, nx, nz) {
    const p = this.sp.find(q => q.life <= 0); if (!p) return;
    const up = rr(0.5, 1.3), out = rr(0.3, 0.9), tx = rr(-0.5, 0.5);
    Object.assign(p, { x, y, z, vx: nx * out + nz * tx, vy: up, vz: nz * out - nx * tx, life: rr(0.3, 0.6) }); p.max = p.life;
  },
  _partTick(dt) {
    const sp = this.sparks.geometry.attributes, bb = this.bubbles.geometry.attributes, calm = this._calm();
    this.sp.forEach((p, i) => {
      if (p.life <= 0) { sp.position.setXYZ(i, 0, -1e4, 0); sp.color.setXYZ(i, 0, 0, 0); return; }
      p.life -= dt; p.vy -= 4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const f = Math.max(0, p.life / p.max) * (calm ? 0.7 : 0.75 + 0.25 * Math.sin(p.life * 60));
      sp.position.setXYZ(i, p.x, p.y, p.z); sp.color.setXYZ(i, 0.35 * f, 1.6 * f, 0.6 * f);
    });
    sp.position.needsUpdate = true; sp.color.needsUpdate = true;
    this.bb.forEach((p, i) => {
      if (p.life <= 0) { bb.position.setXYZ(i, 0, -1e4, 0); bb.color.setXYZ(i, 0, 0, 0); return; }
      p.life -= dt; const d = Math.exp(-dt * 1.4); p.vx *= d; p.vz *= d; p.vy = p.vy * d + 0.25 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const f = Math.min(1, p.life / 0.8) * Math.min(1, (p.max - p.life) * 6) * 0.7;
      bb.position.setXYZ(i, p.x + Math.sin(p.life * 7 + i) * 0.02, p.y, p.z); bb.color.setXYZ(i, 0.6 * f, 1.25 * f, 0.9 * f);
    });
    bb.position.needsUpdate = true; bb.color.needsUpdate = true;
    // the burst's glow, and the glass falling
    this.flash.forEach(s => { const b = s.userData; if (!s.visible) return; b.t += dt; const u = b.t / b.dur; if (u >= 1) { s.visible = false; return; } s.scale.setScalar(b.s0 + (b.s1 - b.s0) * ease(Math.min(1, u * 1.6))); s.material.opacity = b.o * (1 - u) * Math.min(1, u * 8); });
    if (this.fall && this.fall.length) {
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), mesh = this.shards;
      for (const f of this.fall) {
        const sh = f.sh;
        if (!f.down) {
          f.vy -= 9.8 * dt * (calm ? 0.6 : 1); f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r1 += f.w1 * dt; f.r2 += f.w2 * dt;
          const gy = this._ground(f.x, f.z) + 0.004;
          if (f.y <= gy && f.vy < 0) { f.down = true; f.y = gy; sh.x = f.x; sh.z = f.z; sh.y = gy + f.k * 0.0002; }
          mesh.setMatrixAt(f.k, M.compose(P.set(f.x, f.y, f.z), Q.setFromEuler(E.set(f.r1, sh.ry, f.r2, 'YXZ')), Sc.setScalar(sh.sc)));
        } else if (!f.laid) { f.laid = true; mesh.setMatrixAt(f.k, M.compose(P.set(sh.x, sh.y, sh.z), Q.setFromEuler(E.set(-Math.PI / 2, sh.ry, 0, 'YXZ')), Sc.setScalar(sh.sc))); }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (this.fall.every(f => f.laid)) this.fall = null;
    }
    this.pools.forEach((p, i) => { const b = p.userData; if (b.t == null) return; b.t += dt; const u = Math.min(1, b.t / 1.4); p.scale.setScalar(0.4 + 1.2 * ease(u)); p.material.opacity = 0.5 - 0.3 * u; });
  },

  // The glass gives way: a soft burst of light and bubbles, the green gone, the pieces down; the mice let go and crowd in.
  _break(ji) {
    const k = this.k, j = this.jars[ji], calm = this._calm(), S = this.swarm; if (!j) return;
    const Sec = k.G.secret; if (Sec && Sec.jarGlass) Sec.jarGlass(j, false); else j.gone = true;
    this.cracks[ji].visible = false;
    const f = this.flash[ji]; f.visible = true; f.position.set(j.x, j.y + j.h * 0.5, j.z); f.userData = { t: 0, dur: calm ? 1.8 : 1.1, s0: 0.8, s1: calm ? 2.6 : 4.4, o: calm ? 0.3 : 0.85 };
    // the bubbles, out of where the green was
    let n = 0; for (const p of this.bb) { if (p.life > 0) continue; if (n++ >= 70) break; const a = R() * TAU, r = R() * j.r * 0.85, out = rr(0.3, 1.3) * (calm ? 0.6 : 1); Object.assign(p, { x: j.x + Math.sin(a) * r, y: j.y + R() * j.h, z: j.z + Math.cos(a) * r, vx: Math.sin(a) * out, vy: rr(0.2, 0.8), vz: Math.cos(a) * out, life: rr(1.6, 2.8) }); p.max = p.life; }
    // the pieces: off the glass, out and down onto the floor (where they stay: _debris)
    this.debris.visible = true; this.debris.userData.on = true;
    this.fall = this.fall || [];
    const face = Math.atan2(j.fx || 0, j.fz == null ? 1 : j.fz);
    for (let i = 0; i < 40; i++) {
      const sh = this.shardAt[ji * 40 + i], a = Math.atan2(sh.x - j.x, sh.z - j.z) + rr(-0.2, 0.2), sp = rr(0.6, 2.0) * (calm ? 0.5 : 1);
      this.fall.push({ k: ji * 40 + i, sh, x: j.x + Math.sin(a) * j.r, y: j.y + rr(0.1, j.h * 0.9), z: j.z + Math.cos(a) * j.r, vx: Math.sin(a) * sp, vy: rr(0.2, 1.2), vz: Math.cos(a) * sp, r1: R() * TAU, r2: R() * TAU, w1: rr(-6, 6), w2: rr(-6, 6) });
    }
    void face;
    this.pools[ji].userData.t = 0;
    // the sound: a soft burst, bubbles going up, a chime
    k.synth.noise(0.5, { vol: calm ? 0.025 : 0.045, lp: 1600 }); k.synth.noise(0.25, { vol: 0.02, lp: 5000, at: 0.05 });
    for (let i = 0; i < 10; i++) k.synth.note(480 + i * 85 + R() * 70, 0.06, { type: 'sine', vol: 0.014, at: 0.15 + i * 0.07 });
    k.synth.chime([523, 659, 784, 1047].map(f => f * (ji ? 1.12 : 1)), { gap: 0.11, dur: 1.4, vol: 0.02 });
    // the mice let go (the climbers float down off the glass) and crowd round where the visitor will stand
    const v = this.vs[ji], land = v ? v.land : { x: j.x + (j.fx || 0), z: j.z + (j.fz == null ? 1 : j.fz) };
    const mine = S.list.filter(m => m.job && m.job.ji === ji);
    mine.forEach((m, i) => {
      if (m.climb) { m.climb = null; m.air = true; m.vy = 0.15; }
      S.pose(m, 'idle');
      const a = face + (i / Math.max(1, mine.length - 1) - 0.5) * 3.4 + rr(-0.1, 0.1), r = rr(0.5, 1.15);
      m.job.crowd = true; m.arrived = false;
      m.stops = [{ x: land.x + Math.sin(a) * r, z: land.z + Math.cos(a) * r, wait: 1e9, face: { x: land.x, z: land.z }, up: 0.75 }]; m.k = 0; m.state = 'go'; m.wait = 0.3 + R() * 0.6; m.speed = rr(2.6, 3.6);
    });
    if (v) { v.mode = 'drift'; v.t = 0; v.from = v.fig.g.position.clone(); }
  },
  // The young one holds out a hand, and a mouse hops into it.
  _pick() {
    const v = this.vs[1], S = this.swarm; if (!v) return;
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), ax = v.land.x + fx * 0.55, az = v.land.z + fz * 0.55;
    const m = S.list.filter(q => q.job && q.job.ji === 1 && !q.hidden).sort((p, q) => Math.hypot(p.x - ax, p.z - az) - Math.hypot(q.x - ax, q.z - az))[0];
    if (!m) return;
    this.hopper = m; m.stops = [{ x: ax, z: az, wait: 1e9, face: { x: v.land.x, z: v.land.z }, up: 0.9 }]; m.k = 0; m.state = 'go'; m.wait = 0; m.cheer = 0;
    v.mode = 'pick'; v.t = 0;
  },
  // The two of them through the store together, the mice streaming ahead to the way down.
  _together() {
    const S = this.swarm;
    this._shot('together');
    const ve = this.vs[0], vy = this.vs[1];
    if (ve) { ve.mode = 'walk'; ve.t = 0; ve.from = V(83.6, FLOOR, 73.25); ve.to = V(92.4, FLOOR, 73.3); ve.fig.g.visible = true; }
    if (vy) { vy.mode = 'walk'; vy.t = 0; vy.from = V(84.8, FLOOR, 74.15); vy.to = V(93.4, FLOOR, 74.15); vy.reach = 0.42; vy.lean = 0; this.held.visible = true; }
    if (this.hopper) this.hopper.hidden = true;
    S.list.forEach((m, i) => {
      if (m === this.hopper || !m.job && i >= 60) return;
      if (!m.job) m.job = { ji: 0, kind: 'push', at: 0, from: { x: 0, z: 0 }, via: [] };
      m.job.out = true; m.job.crowd = false; m.job.sent = true; m.arrived = false; m.climb = null; m.act = null; m.air = false; m.cheer = 0;
      // where each is when the shot begins: most about the visitors' feet and along the way, a few still coming from Observation 2
      const back = i % 6 === 0, x = back ? rr(77.5, 79.6) : rr(81.5, 94.5), z = back ? 74.6 + rr(-0.5, 0.5) : rr(72.9, 75.9);
      S.place(m, x, z, Math.PI / 2);
      const slow = i % 4 === 0;
      m.speed = slow ? rr(1.7, 2.2) : rr(4.2, 6.8);
      m.stops = [...(back ? [{ x: 80.9, z: 74.6, wait: 0.01 }] : []), { x: rr(96, 99), z: 74.6 + rr(-0.9, 0.9), wait: 0.01 }, { x: 104.6, z: 74.6 + rr(-0.5, 0.5), wait: 0.01 }, { x: 112.6, z: 74.6 + rr(-0.4, 0.4), wait: 1e9 }];
      m.k = 0; m.state = 'go'; m.wait = slow ? 0 : R() * 0.8;
    });
    S.squeak(4, 0.016);
  },

  // the visitors: adrift, stirring, drifting down, waking, picking up a mouse, walking out
  _visTick(dt) {
    const calm = this._calm(), T = this.t;
    for (const v of this.vs || []) {
      if (!v) continue;
      v.t += dt;
      const fig = v.fig, j = v.j, g = fig.g, ji = v.i, crack = this.cracks[ji] ? this.cracks[ji].material.uniforms.uK.value : 0;
      let wake = 0, think = 0.1, reach = 0, lean = 0, ly = 0, lp = 0.3;
      if (v.mode === 'jar') {
        g.position.set(j.x, j.y + 0.14 + Math.sin(T * 0.55 + ji * 1.7) * (calm ? 0.012 : 0.03), j.z);
        v.yaw = v.face + Math.sin(T * 0.13 + ji) * 0.2; wake = 0.35 * crack; think = 0.1 + 0.5 * crack; ly = Math.sin(T * 0.7) * 0.3 * crack; lp = 0.3 + 0.2 * crack;
      } else if (v.mode === 'drift') {
        const u = ease(v.t / 2.4), y0 = v.from.y, y1 = FLOOR;
        g.position.set(v.from.x + (v.land.x - v.from.x) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 0.14, v.from.z + (v.land.z - v.from.z) * u);
        wake = 0.35 + 0.65 * ease((v.t - 1.0) / 1.6); think = 0.5 + 0.3 * ease((v.t - 1.0) / 1.6); lp = 0.3 + 0.25 * ease((v.t - 1.6) / 1.0); ly = Math.sin(T * 0.8 + ji) * 0.35 * wake;
        if (v.t > 2.4) { v.mode = 'free'; v.t = 0; }
      } else if (v.mode === 'free') {
        g.position.set(v.land.x, FLOOR + Math.sin(T * 1.1 + ji) * 0.008, v.land.z);
        wake = 1; think = 0.35 + 0.15 * Math.sin(T * 1.7); lp = 0.55; ly = Math.sin(T * 0.6 + ji) * 0.5;
      } else if (v.mode === 'pick') {
        // the hand held out low, the mouse hops into it, the hand comes up with it
        const t = v.t, m = this.hopper;
        g.position.set(v.land.x, FLOOR, v.land.z);
        wake = 1; think = 0.6; lp = 0.75; ly = 0;
        const down = ease(t / 0.6) * (1 - ease((t - 1.3) / 0.7));
        lean = 0.3 * down; reach = 0.28 * down + 0.42 * ease((t - 1.3) / 0.7);
        if (m && t > 0.75 && !m.hidden && !this.held.visible) {
          m.hidden = true; this.held.visible = true; this.hop = { t: 0, from: V(m.x, m.y, m.z) }; this.swarm.squeak(2, 0.016);
        }
      } else if (v.mode === 'walk') {
        const u = Math.min(1, v.t / 5.4);
        g.position.set(v.from.x + (v.to.x - v.from.x) * u, FLOOR + 0.02 + Math.sin(T * 2.2 + ji) * (calm ? 0.004 : 0.012), v.from.z + (v.to.z - v.from.z) * u);
        v.yaw += angD(Math.atan2(v.to.x - v.from.x, v.to.z - v.from.z), v.yaw) * Math.min(1, dt * 2);
        wake = 1; think = 0.3; reach = ji ? 0.42 : 0;
        const other = this.vs[1 - ji]; ly = other && Math.sin(T * 0.5 + ji * 2) > 0.2 ? angD(Math.atan2(other.fig.g.position.x - g.position.x, other.fig.g.position.z - g.position.z), v.yaw) : 0; lp = ji && Math.sin(T * 0.7) > 0 ? 0.6 : 0.1;
      }
      if (v.mode !== 'walk' && v.mode !== 'jar') v.yaw += angD(v.face + (v.mode === 'free' ? Math.sin(T * 0.3 + ji) * 0.25 : 0), v.yaw) * Math.min(1, dt * 1.5);
      g.rotation.set(0, v.yaw, 0);
      fig.live(calm ? T * 0.6 : T, { wake, think, reach, paint: 0, lookYaw: clamp(ly, -1, 1), lookPitch: lp, lean, calm }, dt);
    }
    // the mouse in the young one's hand (on its way up into it, then sitting on the palm)
    const y = this.vs && this.vs[1];
    if (y && this.held.visible) {
      // (alive on the palm, src/guests.js heldMouse: sniffing, sitting up, grooming; nothing asked of the young one here)
      if (this.held.tick) this.held.tick(dt, y.fig, { calm: this._calm(), solo: true });
      else { palm(y.fig, this.group, this.held.position); this.held.rotation.set(0, y.yaw + Math.PI, 0); }
      if (this.hop && this.hop.t < 0.5) { const h = this.hop, p = this._pp || (this._pp = new THREE.Vector3()); p.copy(this.held.position); h.t += dt; const u = ease(h.t / 0.5); this.held.position.lerpVectors(h.from, p, u); this.held.position.y += Math.sin(u * Math.PI) * 0.35; }
    }
  },

  // ---------------------------------------------------------------- the shots
  // (Reduce motion: every shot held where it starts; the camera only turns, if at all.)
  _shot(name) {
    const calm = this._calm(), mv = t => (calm ? 0 : t);
    const dolly = (a0, l0, a1, l1, dur, fov) => t => { const u = ease(mv(t) / dur); return { at: a0.clone().lerp(a1, u), look: l0.clone().lerp(l1, u), fov }; };
    const shots = {
      // the vent high in the south wall: out they pour, and down, and away across the floor to the cylinder
      vent: dolly(V(85.3, -10.95, 83.4), V(86.5, -9.3, 88.1), V(85.6, -11.0, 83.9), V(85.8, -10.7, 86.6), 2.6, 62),
      // the elder's cylinder, from low in front: the mice arrive, climb, gnaw; the cracks; the glass goes
      elder: dolly(V(86.7, -11.1, 73.6), V(84.56, -10.75, 69.4), V(86.2, -11.05, 72.9), V(84.56, -10.85, 69.5), 8.2, 55),
      // Observation 2: the young one's
      young: dolly(V(74.9, -11.05, 77.2), V(71.1, -10.8, 74.15), V(74.5, -11.0, 76.8), V(71.2, -10.9, 74.15), 8, 55),
      // the store again, down its clear lane toward the briefing room's door: the two coming, the mice streaming past
      together: t => { const a = this.vs[0] && this.vs[0].fig.g.position, b = this.vs[1] && this.vs[1].fig.g.position, mid = a && b ? a.clone().add(b).multiplyScalar(0.5) : V(86, FLOOR, 74); mid.y = FLOOR + 0.85; return { at: V(calm ? 95.6 : Math.min(98.5, mid.x + 5.0), -11.0, 75.0), look: mid, fov: 50 }; },      // (backing ahead of them down the clear lane; Reduce motion: held, only turning)
    };
    this.shot = name; this.cam = shots[name]; this.camT0 = this.t;
  },

  // ---------------------------------------------------------------- out of black: aboard
  _cabin() {
    const k = this.k, G = k.G, L = this._L(), fin = L && L.fin, craft = fin && fin.craft, cabin = craft && craft.cabin;
    this._endStore();
    this.run = 'cabin'; this.shot = 'cabin'; this.cam = null;
    if (!cabin) { this._done(); return; }
    if (!this.hang) this.hang = cabinGuests(cabin, { synth: k.synth, reduce: () => this._calm() });
    // the toy among them, in the middle facing the helm
    const v = G.vehicle, p = cabin.localToWorld(V(0, 0, 0.35));
    v.group.visible = true; v.place(p.x, p.z, Math.PI, p.y + (v.kind === 'drone' ? 0.3 : 0)); v.vel.set(0, 0, 0);
    // from the helm, looking back at them all
    const calm = this._calm(), a0 = V(0.3, 1.18, -2.2), a1 = V(0.18, 1.12, -2.0), l = V(0, 0.82, 0.55);
    this.cam = t => { const u = calm ? 0 : ease(t / CABIN_HOLD); return { at: cabin.localToWorld(a0.clone().lerp(a1, u)), look: cabin.localToWorld(l.clone()), fov: 60 }; };
    this.camT0 = this.t;
    this.hang.mice.squeak(3, 0.014);
    k.synth.chime([392, 494, 587, 784], { gap: 0.16, dur: 1.6, vol: 0.02 });
    if (L) L._fade(false);
  },
  // The store left as it is now: the glass broken, the visitors gone from it (aboard), the mice away. Kept.
  _endStore() {
    if (!this.group) return;
    for (const m of this.swarm.list) { m.hidden = true; m.climb = null; }
    this.swarm.update(0, { x: 1e5, y: 0, z: 1e5, yaw: 0, speed: 0, kind: 'none', still: 99, at() { return this; } }, this.eye);
    for (const p of [...this.sp, ...this.bb]) p.life = 0; this._partTick(0);
    for (const c of this.cracks) c.visible = false; for (const f of this.flash) f.visible = false;
    this.held.visible = false; this.hopper = null; this.hop = null;
    // every piece of glass down where it lies
    if (this.fall) { for (const f of this.fall) { f.down = true; } this._partTick(0); }
    { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(); this.shardAt.forEach((sh, i) => this.shards.setMatrixAt(i, M.compose(P.set(sh.x, sh.y, sh.z), Q.setFromEuler(E.set(-Math.PI / 2, sh.ry, 0, 'YXZ')), Sc.setScalar(sh.sc)))); this.shards.instanceMatrix.needsUpdate = true; this.fall = null; }
    this.pools.forEach(p => { p.userData.t = null; p.scale.setScalar(1.5); p.material.opacity = 0.2; });
    this._smashed(true); this.debris.visible = false;
    for (const v of this.vs || []) if (v) { v.s.held = false; v.fig.g.visible = false; }
    this.freed = true; setFreed(true);
  },
  _done() {
    const L = this._L(), fn = this.onDone;
    if (this.run === 'sl9' || this.run === 'in') this._endStore();
    this.run = null; this.cam = null; this.shot = null; this.q.length = 0; this.skipping = false; this.onDone = null; document.body.classList.remove('ffree');
    if (L) L._fade(false);
    if (fn) fn();
  },

  // A new night, or this broke mid-way: finished at once (the store as it ends, the launch let go on).
  reset() { if (this.run) { try { this._endStore(); } catch (e) { console.error('freeing: reset', e); } const fn = this.onDone; this.run = null; this.cam = null; this.q.length = 0; this.onDone = null; document.body.classList.remove('ffree'); if (fn) fn(); } },
  // A new game: the cylinders whole again, the visitors back in them.
  fresh() {
    this.freed = false; setFreed(false);
    this._smashed(false); if (this.debris) this.debris.visible = false;
    const sp = features.find(f => f.id === 'specimens');
    if (sp && sp.vis) for (const s of sp.vis) { s.held = false; s.fig.g.visible = true; }
  },
});
