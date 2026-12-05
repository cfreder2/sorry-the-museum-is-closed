// The run to the ship (src/baserunplan.js has what stands where). The owner, 2026-12-04, chose "a mix" of a lockdown run,
// a blaster battle and a stunt run for the way from Sub-level 9 to the hangar. So:
//   * LOCKDOWN: a little way into the tunnel the base's alarm goes off: amber beacons turning, a two-tone klaxon (quiet),
//     and the base's own security robots — squat, tracked, yellow-and-black, a red bar for an eye, nothing like the
//     museum's patrol robots — come after the toy. Caught, the toy is put back at the last checkpoint: nothing is lost.
//   * THE TUNNEL: a slalom of concrete barriers, a jump over a fall of rubble, a barrier arm, crates, a strip curtain and
//     cones to crash through (hit hard enough and they fly apart), a cart's ramp to leap the cart, and a shutter that
//     comes down ahead.
//   * THE ALIEN BLASTER, on a stand in the laboratory: a green crystal that mounts on the toy. B (or J; a pad's X; FIRE on
//     glass) sends a pulse: a robot it hits sparks, slumps and powers down for a few seconds; crates and barrier arms it
//     breaks; the generator hall's breakers it throws. It is never pointed at a picture: there are none on the way.
//   * THE LOADER: past the laboratory the concourse is shut. Taking the blaster wakes the loader robot standing there, four
//     metres of it; stunned three times, it topples onto the shutter and smashes it open.
//   * Then a maze of crate stacks, the generator hall's three breakers (the service way's door has no power), and the
//     service way: barriers, a jump, a crate wall, a curtain, and a second shutter coming down. At the control room the
//     alarm stops.
// Kept ('after-hours.baserun'): the last checkpoint, the blaster, the loader down, the breakers, the power, done. A new
// game forgets it. Built the first time the toy is down there; drawn only while the camera is.
// Music: none of its own. It tells the soundtrack (G.soundtrack, if there is one) how hot the run is.
//
// For tests: G.baserun = { st, alarm, chasers, giant, fire(), take(), cp(i), reset() }.

import * as THREE from 'three';
import { feature } from './features.js';
import { confine } from './plan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';

const KEY = 'after-hours.baserun';
const TAU = Math.PI * 2;
const std = (color, k = 0.3, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, emissive: color, emissiveIntensity: k, ...o });
const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const STUN = 4.2, CATCH = 0.75, FIRE_CD = 0.32, PULSE_V = 30, PULSE_LIFE = 1.0;

function load() { try { return { cp: 0, blaster: false, giant: false, breakers: [false, false, false], power: false, done: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { cp: 0, blaster: false, giant: false, breakers: [false, false, false], power: false, done: false }; } }

feature({
  id: 'baserun',
  init(k) {
    const F = k.plan.finale; this.R = F && F.run; if (!this.R) return;
    this.k = k; this.F = F; this.t = 0; this.st = load(); this.built = false; this.alarm = false;
    this.chasers = []; this.pulses = []; this.debris = []; this.cool = 0; this.spawned = new Set();
    this.root = new THREE.Group(); this.root.name = 'base run'; this.root.visible = false; k.group.add(this.root);
    // what was done stays done: the shutters it opened stay open
    this._applySaved();
    const me = this;
    k.G.baserun = {
      get st() { return me.st; }, get alarm() { return me.alarm; }, get chasers() { return me.chasers.map(c => ({ x: c.p.x, z: c.p.z, stun: c.stun, on: c.on })); },
      get giant() { return me.giant ? { state: me.giant.state, hits: me.giant.hits, x: me.giant.p.x, z: me.giant.p.z } : null; },
      fire: () => me._fire(), take: () => me._take(), cp: i => me._back(i), reset: () => me.fresh(k), build: () => me._build(),
    };
    this._fireBtn();
  },
  _store() { try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch { /* fine */ } },
  _shutter(id) { return this.R.shutters.find(s => s.id === id); },
  _applySaved() {
    const s1 = this._shutter('s1'), s2 = this._shutter('s2');
    if (s1) s1.o.gate.off = !!this.st.giant;
    if (s2) s2.o.gate.off = !!this.st.power;
    if (this.st.giant && !this.fallen) { const f = this.R.loader.fall; this.fallen = { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: this.R.loader.home.y, y1: this.R.loader.home.y + 1.1 }; this.k.plan.obstacles.push(this.fallen); }
  },
  // The run is on while the blast door has been opened and the craft has not yet been played to, and it is not done.
  _armed() {
    const G = this.k.G, f = G.finale; if (!f || !f.doorOpen || this.st.done) return false;
    return f.state === 'locked' || f.state === 'found';
  },

  // ---------------------------------------------------------------- building
  _build() {
    if (this.built) return; this.built = true;
    const R = this.R, root = this.root, k = this.k; let g = new THREE.Group();      // (g: what never moves, merged at the end into one mesh a material)
    const conc = std(0x8c9096, 0.32), red = std(0xc8261e, 0.45), white = std(0xe8e4dc, 0.4), steel = std(0x6d757c, 0.3, { metalness: 0.55, roughness: 0.4 });
    const dark = std(0x24282d, 0.25), yel = std(0xe2ad1b, 0.45), haz = new THREE.MeshStandardMaterial({ map: TX.hazard(), roughness: 0.7, emissive: 0x6a5410, emissiveIntensity: 0.5 });
    const crateT = TX.crate(), crateM = new THREE.MeshStandardMaterial({ map: crateT, roughness: 0.8, emissive: 0xffffff, emissiveMap: crateT, emissiveIntensity: 0.28 });
    this.M = { conc, red, white, steel, dark, yel, haz, crateM };
    // concrete barriers, a red-and-white band along their tops
    for (const b of R.barriers) {
      const L = b.along === 'x' ? b.z1 - b.z0 : b.x1 - b.x0, cx = b.along === 'x' ? b.x : (b.x0 + b.x1) / 2, cz = b.along === 'x' ? (b.z0 + b.z1) / 2 : b.z;
      const grp = new THREE.Group(); grp.position.set(cx, b.y, cz); if (b.along === 'z') grp.rotation.y = Math.PI / 2;
      grp.add(box(0.6, 0.35, L, conc, 0, 0.175, 0), box(0.36, 0.55, L, conc, 0, 0.62, 0));
      for (let i = 0; i < Math.floor(L / 0.5); i++) grp.add(box(0.37, 0.12, 0.5, i % 2 ? red : white, 0, 0.84, -L / 2 + 0.25 + i * 0.5));
      g.add(grp);
    }
    // the ramps: a steel plate on legs, a hazard edge at its lip
    for (const r of R.ramps) {
      const ax = r.axis === 'x', L = ax ? r.x1 - r.x0 : r.z1 - r.z0, W = ax ? r.z1 - r.z0 : r.x1 - r.x0, a = Math.atan2(r.h, L);
      const grp = new THREE.Group(); grp.position.set((r.x0 + r.x1) / 2, r.h0 < r.h1 ? r.h0 : r.h1, (r.z0 + r.z1) / 2); if (!ax) grp.rotation.y = -Math.PI / 2;
      const plate = box(Math.hypot(L, r.h), 0.05, W, steel, 0, r.h / 2, 0); plate.rotation.z = a; grp.add(plate);
      const lip = box(0.12, 0.06, W, haz, L / 2 - 0.06, r.h + 0.01, 0); grp.add(lip);
      for (const s of [-1, 1]) for (const f of [0.15, 0.55, 0.95]) grp.add(box(0.06, r.h * f, 0.06, dark, -L / 2 + L * f, r.h * f / 2, s * (W / 2 - 0.08)));
      g.add(grp);
    }
    // rubble: a fall of broken concrete, rebar through it
    const rng = TX.rng ? TX.rng(901) : Math.random;
    for (const r of R.rubble) {
      for (let i = 0; i < 26; i++) {
        const s = 0.18 + rng() * 0.32, c = box(s * (1 + rng()), s, s * (1 + rng()), conc, r.x0 + 0.2 + rng() * (r.x1 - r.x0 - 0.4), r.y + s * 0.4, r.z0 + 0.2 + rng() * (r.z1 - r.z0 - 0.4));
        c.rotation.set(rng() * 0.8, rng() * TAU, rng() * 0.8); g.add(c);
      }
      for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5), steel); b.position.set(r.x0 + rng() * (r.x1 - r.x0), r.y + 0.35, r.z0 + rng() * (r.z1 - r.z0)); b.rotation.set(rng() * 1.2 - 0.6, 0, rng() * 1.2 - 0.6); g.add(b); }
    }
    if (R.cart) { const c = R.cart, grp = new THREE.Group(); grp.position.set((c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2);
      grp.add(box(c.x1 - c.x0, 0.36, c.z1 - c.z0, yel, 0, 0.3, 0), box(c.x1 - c.x0 - 0.1, 0.06, c.z1 - c.z0 - 0.1, dark, 0, 0.5, 0), box(0.06, 0.5, c.z1 - c.z0, dark, (c.x1 - c.x0) / 2, 0.6, 0));
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), dark); w.rotation.x = Math.PI / 2; w.position.set(dx * (c.x1 - c.x0) / 2.6, 0.11, dz * (c.z1 - c.z0) / 2); grp.add(w); }
      g.add(grp); }
    // things to crash through
    for (const b of R.breakables) b.mesh = this._breakable(b);
    this._merge(g, root); g = root;      // (from here on, what moves or changes: into the root as it is)
    // shutters: corrugated steel in a frame, a hazard band at the foot
    for (const s of R.shutters) {
      const o = s.o, alongX = s.along === 'x', W = alongX ? o.z1 - o.z0 : o.x1 - o.x0;
      const grp = new THREE.Group(); grp.position.set((o.x0 + o.x1) / 2, s.ry, (o.z0 + o.z1) / 2); if (!alongX) grp.rotation.y = Math.PI / 2;
      const slats = new THREE.Group(); grp.add(slats);
      for (let i = 0; i < Math.ceil(s.h / 0.22); i++) slats.add(box(0.08, 0.2, W, i % 2 ? steel : dark, 0, 0.11 + i * 0.22, 0));
      slats.add(box(0.12, 0.16, W, haz, 0, 0.08, 0));
      for (const sd of [-1, 1]) grp.add(box(0.22, s.h, 0.16, yel, 0, s.h / 2, sd * (W / 2 + 0.06)));
      s.slats = slats; s.k = o.gate.off ? 0 : 1; s.state = o.gate.off ? 'up' : 'down'; s.mesh = grp;
      if (s.id === 's1') { const lock = box(0.1, 0.5, 0.4, red, -0.12, 1.0, 0); slats.add(lock); s.lock = lock; }
      this._setShutter(s, s.k);
      g.add(grp);
    }
    // beacons: amber, turning (still with Reduce motion)
    this.beacons = R.beacons.map(b => {
      const grp = new THREE.Group(); grp.position.set(b.x, b.y, b.z);
      grp.add(box(0.22, 0.2, 0.22, dark, 0, 0, 0));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, TAU, 0, Math.PI / 2), glow(0.4, 0.2, 0.02)); dome.position.y = 0.1; grp.add(dome);
      const fan = new THREE.Group(); fan.position.y = 0.16; grp.add(fan);
      const beamM = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(1.0, 0.55, 0.08), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      for (const a of [0, Math.PI]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), beamM); p.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); p.rotation.y = -a; fan.add(p); }
      g.add(grp); return { grp, dome, fan, beamM };
    });
    // the breakers in the generator hall
    this.breakers = R.breakers.map((b, i) => {
      const grp = new THREE.Group(); grp.position.set(b.x, b.y, b.z); grp.rotation.y = Math.atan2(b.nx, b.nz);
      grp.add(box(0.7, 0.9, 0.16, dark, 0, 0, 0.08), box(0.6, 0.12, 0.02, haz, 0, 0.5, 0.17));
      const lever = box(0.08, 0.36, 0.08, steel, 0, 0, 0.22); lever.rotation.x = 0.6; grp.add(lever);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glow(2.2, 0.2, 0.1)); lamp.position.set(0.22, 0.3, 0.18); grp.add(lamp);
      g.add(grp); return { ...b, grp, lever, lamp, on: !!this.st.breakers[i] };
    });
    this.breakers.forEach(b => this._setBreaker(b, b.on));
    // the blaster on its stand in the laboratory
    { const B = R.blaster, grp = this.blasterG = new THREE.Group(); grp.position.set(B.x, B.y, B.z);
      grp.add(box(0.7, 0.9, 0.7, dark, 0, 0.45, 0), box(0.74, 0.06, 0.74, steel, 0, 0.92, 0));
      const gun = this.gunModel(); gun.position.y = 1.15; gun.scale.setScalar(2.2); grp.add(gun); this.standGun = gun;
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.2), color: new THREE.Color(0.3, 1.4, 0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); halo.position.y = 1.15; grp.add(halo); this.halo = halo;
      grp.visible = !this.st.blaster; g.add(grp); }
    // the loader
    this.giant = this._giant();
    // the chase robots: a pool
    for (let i = 0; i < 7; i++) this.chasers.push(this._robot());
    // pulses and debris: pools
    const pm = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.5, 2.2, 0.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(pm); s.scale.setScalar(0.45); s.visible = false; g.add(s); this.pulses.push({ s, life: 0, p: new THREE.Vector3(), d: new THREE.Vector3() }); }
    this.sparkM = new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(1.6, 1.8, 2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 48; i++) { const m = box(0.08, 0.08, 0.08, conc); m.visible = false; g.add(m); this.debris.push({ m, life: 0, v: new THREE.Vector3(), w: new THREE.Vector3() }); }
    // the blaster on the toy
    this.onToy = this.gunModel(); this.onToy.visible = false;
  },
  // Every mesh under `src` baked where it stands and merged, one mesh a material, into `dst`.
  _merge(src, dst) {
    src.updateMatrixWorld(true);
    const by = new Map();
    src.traverse(o => { if (!o.isMesh) return; const gg = o.geometry.index ? o.geometry.clone() : o.geometry.clone(); gg.applyMatrix4(o.matrixWorld); for (const n of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(n)) gg.deleteAttribute(n); const g2 = gg.index ? gg.toNonIndexed() : gg; (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g2); });
    for (const [m, list] of by) { const geo = mergeGeometries(list, false); if (!geo) continue; const mesh = new THREE.Mesh(geo, m); mesh.matrixAutoUpdate = false; dst.add(mesh); }
  },
  gunModel() {
    const grp = new THREE.Group(), steel = this.M.steel;
    grp.add(box(0.06, 0.04, 0.16, steel, 0, 0, 0));
    const x = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), glow(0.4, 2.0, 0.7)); x.scale.set(0.7, 0.7, 1.8); x.position.z = 0.1; grp.add(x);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16), glow(0.3, 1.6, 0.6)); ring.position.z = 0.16; grp.add(ring);
    return grp;
  },
  _breakable(b) {
    const o = b.o, M = this.M, g = this.root, grp = new THREE.Group();
    const cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2, W = o.z1 - o.z0, D = o.x1 - o.x0, alongX = D < W;      // (its long side across the way)
    grp.position.set(cx, o.y0, cz); if (!alongX) grp.rotation.y = Math.PI / 2;
    const L = alongX ? W : D;
    if (b.kind === 'arm') {
      for (let i = 0; i < Math.floor(L / 0.4); i++) grp.add(box(0.07, 0.07, 0.4, i % 2 ? M.red : M.white, 0, 0.3, -L / 2 + 0.2 + i * 0.4));
      grp.add(box(0.2, 0.55, 0.2, M.yel, 0, 0.27, -L / 2 - 0.1));
    } else if (b.kind === 'crates') {
      const n = Math.max(1, Math.round(L / 0.6));
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { if ((i + j) % 3 === 2 && j) continue; const c = box(0.55, 0.45, 0.55, M.crateM, (i % 2 ? 0.05 : -0.05), 0.225 + j * 0.47, -L / 2 + 0.3 + i * (L - 0.6) / Math.max(1, n - 1)); c.rotation.y = (i * 0.37) % 0.3 - 0.15; grp.add(c); }
    } else if (b.kind === 'curtain') {
      const m = new THREE.MeshStandardMaterial({ color: 0xbfd8e0, transparent: true, opacity: 0.5, roughness: 0.3, side: THREE.DoubleSide, emissive: 0x2a3a40, emissiveIntensity: 0.6, depthWrite: false });
      b.strips = [];
      for (let i = 0; i < Math.floor(L / 0.22); i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 3.0), m); s.geometry.translate(0, -1.5, 0); s.position.set(0, 3.15, -L / 2 + 0.11 + i * 0.22); s.rotation.y = Math.PI / 2; grp.add(s); b.strips.push({ s, a: 0, v: 0 }); }
      grp.add(box(0.08, 0.08, L, M.steel, 0, 3.17, 0));
    } else if (b.kind === 'cones') {
      const m = std(0xff6a1a, 0.5), w = M.white;
      b.parts = [];
      for (let i = 0; i < 3; i++) { const c = new THREE.Group(); c.add(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 12), m)); c.children[0].position.y = 0.16; c.add(box(0.26, 0.02, 0.26, m, 0, 0.01, 0)); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 12), w); band.position.y = 0.17; c.add(band); c.position.set(0, 0, -L / 2 + L * (i + 0.5) / 3); grp.add(c); b.parts.push({ m: c, v: new THREE.Vector3(), w: 0, gone: false }); }
    }
    g.add(grp); return grp;
  },
  _robot() {
    const M = this.M, grp = new THREE.Group(), body = new THREE.Group(), parts = new THREE.Group(); grp.add(body);
    for (const s of [-1, 1]) { const tr = box(0.62, 0.18, 0.16, M.dark, 0, 0.09, s * 0.24); parts.add(tr); for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.17, 10), M.steel); w.rotation.x = Math.PI / 2; w.position.set(-0.24 + i * 0.16, 0.08, s * 0.24); parts.add(w); } }
    parts.add(box(0.56, 0.36, 0.42, M.yel, 0, 0.36, 0), box(0.57, 0.1, 0.43, M.haz, 0, 0.5, 0), box(0.4, 0.2, 0.36, M.dark, -0.04, 0.64, 0));
    for (const s of [-1, 1]) { parts.add(box(0.34, 0.07, 0.07, M.steel, 0.24, 0.44, s * 0.26)); parts.add(box(0.06, 0.12, 0.1, M.dark, 0.42, 0.44, s * 0.26)); }
    parts.add(box(0.02, 0.28, 0.02, M.steel, -0.14, 0.88, 0.1));
    this._merge(parts, body);      // (one mesh a material: a robot is five draws, not twenty-five)
    const eye = box(0.04, 0.06, 0.28, glow(2.6, 0.15, 0.08), 0.17, 0.66, 0); body.add(eye);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), glow(2.4, 0.4, 0.05)); lamp.position.set(-0.14, 1.03, 0.1); body.add(lamp);
    grp.visible = false; this.root.add(grp);
    return { grp, body, eye, lamp, on: false, p: { x: 0, y: 0, z: 0 }, yaw: 0, s: 0, stun: 0, zone: '', speed: 0, home: null };
  },
  _giant() {
    const L = this.R.loader, M = this.M, grp = new THREE.Group(), body = new THREE.Group(); grp.add(body);
    for (const s of [-1, 1]) { body.add(box(0.7, 1.4, 0.55, M.dark, 0, 0.7, s * 0.75), box(0.95, 0.25, 0.8, M.steel, 0.08, 0.12, s * 0.75)); }
    body.add(box(1.3, 1.3, 2.2, M.yel, 0, 2.05, 0), box(1.32, 0.18, 2.22, M.haz, 0, 1.5, 0), box(1.0, 0.6, 1.4, M.dark, 0.05, 3.0, 0));
    const eye = box(0.05, 0.14, 1.0, glow(0.2, 0.03, 0.02), 0.56, 3.05, 0); body.add(eye);
    const arms = [];
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0, 2.5, s * 1.25); body.add(sh); sh.add(box(0.3, 1.5, 0.3, M.steel, 0, -0.75, 0)); const fork = box(1.2, 0.1, 0.25, M.steel, 0.5, -1.5, 0); sh.add(fork); arms.push(sh); }
    for (const z of [-0.6, 0.6]) body.add(box(0.1, 0.1, 0.1, glow(2, 1.4, 0.2), -0.66, 3.25, z));
    grp.position.set(L.home.x, L.home.y, L.home.z); grp.rotation.y = -Math.PI / 2;      // facing west, the way you come
    this.root.add(grp);
    const solid = { x0: L.home.x - 1, x1: L.home.x + 1, z0: L.home.z - 1.3, z1: L.home.z + 1.3, y0: L.home.y, y1: L.home.y + 3.4, gate: { off: !!this.st.giant }, run: true };
    this.k.plan.obstacles.push(solid);
    const G = { grp, body, eye, arms, p: { x: L.home.x, y: L.home.y, z: L.home.z }, yaw: -Math.PI / 2, hits: 0, stun: 0, fall: 0, state: this.st.giant ? 'down' : 'asleep', solid };
    if (G.state === 'down') { body.rotation.z = -Math.PI / 2; grp.position.x = L.home.x + 2.5; G.fall = 1; }
    return G;
  },

  // ---------------------------------------------------------------- per frame
  update(dt, k) {
    if (!this.R) return;
    const G = k.G, p = k.pos, cam = G.camera ? G.camera.position : p;
    const deep = cam.y < -6 && cam.x > 100 && cam.x < 470 && cam.z > 40 && cam.z < 160;
    if (!this.built) { if (!(p.y < -6 && p.x > 100 && G.finale && G.finale.doorOpen)) return; this._build(); }
    this.root.visible = deep;
    this.t += dt; this.cool = Math.max(0, this.cool - dt);
    const id = G.roomId || '', inRun = /^B-(tunnel|check|conc|labA|power|way)$/.test(id), armed = this._armed();
    // the blaster on the toy
    if (this.st.blaster && this.onToy) {
      const vg = G.vehicle && G.vehicle.group; if (vg && this.onToy.parent !== vg) { vg.add(this.onToy); this.onToy.position.set(0, 0.22, 0.05); }
      this.onToy.visible = /^B-/.test(id) || id === 'X-brief';
    }
    this._fireEl(armed && this.st.blaster && /^B-/.test(id) && G.input && G.input.usedTouch && G.state === 'play');
    if (G.input && G.input.took && G.input.took('fire')) this._fire();
    if (this.halo && this.blasterG.visible && this.root.visible) { this.halo.material.opacity = 0.6 + 0.3 * Math.sin(this.t * 3); this.halo.quaternion.copy(G.camera ? G.camera.quaternion : this.halo.quaternion); this.standGun.rotation.y += dt * 1.2; }
    // the alarm
    // (anywhere on the run past the tunnel's first few metres: a reload, or a way in some other way, finds it still on)
    if (armed && !this.alarm && inRun && (id !== 'B-tunnel' || p.x > this.R.route[1].x)) this._alarmOn();
    if (armed && id === this.R.ctrl) { this._alarmOff(true); return; }
    if (this.alarm && !armed) this._alarmOff(false);
    if (!armed && !this.alarm) { this._tickShared(dt, k); return; }
    // where along the run the toy is
    this.toyS = inRun ? this._sAt(p.x, p.z) : this.toyS;
    this._checkpoints(k, id);
    this._spawns(k, id, dt);
    this._tickShared(dt, k);
    this._tickChasers(dt, k, inRun);
    this._tickGiant(dt, k);
    this._tickShutters(dt, k);
    this._tickBreakers(k);
    this._tickBeacons(dt);
    if (this.alarm) this._klaxon(dt, k);
    // how hot it is, for the score
    const hot = this.chasers.some(c => c.on && !c.stun && Math.hypot(c.p.x - p.x, c.p.z - p.z) < 14) || (this.giant && this.giant.state === 'awake');
    if (this.alarm && G.soundtrack && hot !== this.hot) G.soundtrack.action('lockdown', hot ? 2 : 1);
    this.hot = hot;
  },
  _tickShared(dt, k) {
    this._tickPulses(dt, k);
    this._tickDebris(dt);
    this._tickBreakables(dt, k);
  },
  _alarmOn() {
    const k = this.k; this.alarm = true; this.hot = false;
    k.callout('LOCKDOWN'); k.say('Alarms. Drive!', 0.3, 3);
    if (k.G.soundtrack) k.G.soundtrack.action('lockdown', 1);
    if (k.G.tm && k.G.tm.event) k.G.tm.event('lockdown', null, {});
  },
  _alarmOff(done) {
    const k = this.k, was = this.alarm; this.alarm = false;
    for (const c of this.chasers) { c.on = false; c.grp.visible = false; }
    if (this.beacons) for (const b of this.beacons) b.beamM.opacity = 0;
    if (done && !this.st.done) { this.st.done = true; this._store(); if (was) k.say('The alarm stops.', 0.2, 3); }
    if (was && k.G.soundtrack) k.G.soundtrack.calm('lockdown');
  },

  // ---------------------------------------------------------------- the route
  _sAt(x, z) {
    const r = this.R.route; let best = Infinity, bs = 0;
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1], b = r[i], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2));
      const px = a.x + dx * t, pz = a.z + dz * t, d = (x - px) ** 2 + (z - pz) ** 2;
      if (d < best) { best = d; bs = a.s + (b.s - a.s) * t; }
    }
    return bs;
  },
  _at(s, out) {
    const r = this.R.route; s = Math.max(0, Math.min(this.R.length, s));
    for (let i = 1; i < r.length; i++) if (r[i].s >= s) { const a = r[i - 1], b = r[i], t = (s - a.s) / ((b.s - a.s) || 1); out.x = a.x + (b.x - a.x) * t; out.z = a.z + (b.z - a.z) * t; out.y = a.y; out.h = Math.atan2(b.x - a.x, b.z - a.z); return out; }
    const e = r[r.length - 1]; out.x = e.x; out.z = e.z; out.y = e.y; out.h = 0; return out;
  },
  // how far along the run a robot may go: not through a shutter that is down
  _limit() {
    let lim = this.R.length;
    for (const s of this.R.shutters) if (!s.o.gate.off) { const ss = this._sAt((s.o.x0 + s.o.x1) / 2, (s.o.z0 + s.o.z1) / 2); if (ss > (this.toyS || 0) - 2) lim = Math.min(lim, ss - 1.2); else if (ss > (this.toyS || 0) - 30) { /* behind the toy: the robots are cut off */ } }
    return lim;
  },

  // ---------------------------------------------------------------- checkpoints, spawns
  _checkpoints(k, id) {
    const st = this.st, C = this.R.checkpoints, idx = n => C.findIndex(c => c.id === n), set = n => { const i = idx(n); if (i > st.cp) { st.cp = i; this._store(); } };
    if (id === 'B-check') set('check');
    if (st.blaster) set('lab');
    if (st.giant && id === 'B-conc' && k.pos.x > this.R.loader.s1x + 1) set('crates');
    const pc = C[idx('power')]; if (pc && id === 'B-conc' && k.pos.x > pc.x - 1) set('power');
    if (id === 'B-way') set('way');
  },
  _spawns(k, id, dt) {
    if (!this.alarm) return;
    if (this.grace > 0) { this.grace -= dt; return; }
    const p = k.pos, once = (key, fn) => { if (!this.spawned.has(key)) { this.spawned.add(key); fn(); } };
    const behind = (n, zone) => { for (let i = 0; i < n; i++) this._spawn(zone, (this.toyS || 0) - 9 - i * 2.5, 1, zone === 'conc' ? (i ? -1 : 1) * 0.6 : 0); };      // (side by side only where there is room: not in the tunnel's lanes or the service way)
    if (id === 'B-tunnel') { once('t-behind', () => behind(2, 'tunnel')); if (p.x > 262) once('t-ambush', () => this._spawn('tunnel', this._sAt(292, 74.6), -1)); }
    if (id === 'B-check') once('c-one', () => this._spawn('tunnel', this._sAt(316, 75.1), -1, 0));
    if (this.st.giant && id === 'B-conc' && p.x > this.R.loader.s1x + 6) once('m-two', () => { behind(1, 'conc'); this._spawn('conc', this._sAt(this.R.loader.s1x + 30, 75.1), -1, 0.8); });
    if (id === 'B-power') once('p-two', () => { const P = this.R.power; for (const [fx, fz] of [[0.3, 0.3], [0.7, 0.7]]) this._spawn('power', 0, 0, 0, { x: P.x0 + (P.x1 - P.x0) * fx, z: P.z0 + (P.z1 - P.z0) * fz, y: P.y }); });
    if (id === 'B-way') { once('w-behind', () => behind(2, 'way')); if (p.z > 120) once('w-ambush', () => this._spawn('way', this._sAt(425.5, 140), -1, 0)); }
  },
  _spawn(zone, s, dir, lat = 0, at = null) {
    const c = this.chasers.find(q => !q.on); if (!c) return;
    const P = this.k.G.vehicle && this.k.G.vehicle.spec, top = 12 * (P ? P.top || 1 : 1) * (this.k.G.vehicle && this.k.G.vehicle.gentle ? 0.72 : 1);
    Object.assign(c, { on: true, zone, s: Math.max(0, s), stun: 1.2, speed: top * 0.62, lat, roam: at ? { ...at, a: Math.random() * TAU } : null });
    if (at) { c.p.x = at.x; c.p.z = at.z; c.p.y = at.y; } else { const q = this._at(c.s, {}); c.p.x = q.x; c.p.z = q.z; c.p.y = q.y; }
    c.grp.visible = true; c.body.rotation.set(0, 0, 0);
    this.k.synth.note(220, 0.25, { type: 'square', vol: 0.02 }); this.k.synth.note(330, 0.25, { type: 'square', vol: 0.02, at: 0.12 });
  },

  // ---------------------------------------------------------------- the chase
  _tickChasers(dt, k, inRun) {
    const p = k.pos, G = k.G, lim = this._limit(), q = this._q || (this._q = {});
    for (const c of this.chasers) {
      if (!c.on) continue;
      if (c.stun > 0) {
        c.stun -= dt; const st = c.stun;
        c.body.rotation.z = st > 1 ? -0.35 : -0.35 * Math.max(0, st);        // slumped forward, then up again
        c.eye.material.color.setRGB(st > 0.6 ? 0.1 : 2.6, 0.08, 0.05);
        if (st > 0.5 && Math.random() < dt * 10) this._spark(c.p.x, c.p.y + 0.7, c.p.z, 1);
        this._place(c); continue;
      }
      c.eye.material.color.setRGB(2.6, 0.15, 0.08);
      const d = Math.hypot(p.x - c.p.x, p.z - c.p.z), close = d < 7 && Math.abs(p.y - c.p.y) < 1.5;
      if (c.roam && d > 9) {      // a robot of a room of its own (the generator hall): round and round it
        c.roam.a += dt * 0.5; const P = this.R.power, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2;
        const tx = cx + Math.cos(c.roam.a) * (P.x1 - P.x0) * 0.32, tz = cz + Math.sin(c.roam.a) * (P.z1 - P.z0) * 0.32;
        this._step(c, tx, tz, c.speed * 0.35, dt);
      } else if ((close && this._clear(c.p, p)) || c.roam) this._step(c, p.x, p.z, c.speed, dt);
      else if (inRun) {
        const want = Math.min(lim, this.toyS || 0), dir = Math.sign(want - c.s);
        c.s += dir * Math.min(Math.abs(want - c.s), c.speed * dt);
        this._at(c.s + dir * 1.5, q); const tx = q.x + Math.cos(q.h) * c.lat, tz = q.z - Math.sin(q.h) * c.lat;
        this._step(c, tx, tz, c.speed, dt);
      }
      // through anything breakable in its way
      for (const b of this.R.breakables) if (!b.o.gate.off && !b.soft && c.p.x > b.o.x0 - 0.5 && c.p.x < b.o.x1 + 0.5 && c.p.z > b.o.z0 - 0.5 && c.p.z < b.o.z1 + 0.5) this._break(b, k, false);
      if (d < CATCH && Math.abs(p.y - c.p.y) < 0.8 && !G.held && G.state === 'play') { this._caught(k); return; }
    }
  },
  // Nothing solid of the run's between a robot and the toy (a barrier, the rubble, the cart, a shutter down): then it may
  // come straight at it; otherwise it keeps to the route, which goes round.
  _clear(a, b) {
    const W = this.walls || (this.walls = this.k.plan.obstacles.filter(o => o.run && !o.brk));
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.3), m = 0.3;
    for (let i = 1; i < n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n; for (const o of W) if ((!o.gate || !o.gate.off) && x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m && o.y0 < a.y + 0.6) return false; }
    return true;
  },
  _step(c, tx, tz, sp, dt) {
    const dx = tx - c.p.x, dz = tz - c.p.z, d = Math.hypot(dx, dz);
    if (d > 0.05) { const m = Math.min(d, sp * dt); c.p.x += dx / d * m; c.p.z += dz / d * m; const want = Math.atan2(dx, dz); let dy = want - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dy * Math.min(1, dt * 8); }
    const pp = this._pp || (this._pp = { x: 0, y: 0, z: 0 }); pp.x = c.p.x; pp.y = c.p.y; pp.z = c.p.z;
    try { confine(this.k.plan, pp, 0.36, false, null); } catch { /* fine */ }
    c.p.x = pp.x; c.p.z = pp.z;
    if (!c.roam) c.s = this._sAt(c.p.x, c.p.z);
    this._place(c);
    c.body.position.y = Math.abs(Math.sin(this.t * 18 + c.s)) * 0.012;
  },
  _place(c) { c.grp.position.set(c.p.x, c.p.y, c.p.z); c.grp.rotation.y = c.yaw - Math.PI / 2; },
  _caught(k) {
    k.say('Caught. Back to the checkpoint.', 0, 3);
    k.synth.note(440, 0.18, { type: 'square', vol: 0.03 }); k.synth.note(294, 0.35, { type: 'square', vol: 0.03, at: 0.16 });
    this._back(this.st.cp);
  },
  _back(i) {
    const k = this.k, C = this.R.checkpoints[Math.max(0, Math.min(this.R.checkpoints.length - 1, i | 0))], v = k.G.vehicle; if (!C || !v) return;
    this._fade();
    v.place(C.x, C.z, C.yaw, C.y); if (v.vel) v.vel.set(0, 0, 0);
    this.toyS = this._sAt(C.x, C.z);
    // a head start: the robots that were chasing go, and come again from behind once the toy is on its way (the room's own stay, dazed)
    for (const c of this.chasers) if (c.on) { if (c.roam) { c.stun = 2.5; continue; } c.on = false; c.grp.visible = false; }
    for (const key of [...this.spawned]) if (/behind|two|one|ambush/.test(key) && !/^p-/.test(key)) this.spawned.delete(key);
    this.grace = 3.5;
    const g = this.giant; if (g && g.state === 'awake') { g.p.x = this.R.loader.home.x; g.p.z = this.R.loader.home.z; g.stun = 2.5; }
  },
  _fade() {
    let el = document.getElementById('runFade');
    if (!el) { el = document.createElement('div'); el.id = 'runFade'; el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:25;transition:opacity .25s'; document.body.appendChild(el); }
    el.style.opacity = '0.85'; clearTimeout(this._fadeT); this._fadeT = setTimeout(() => { el.style.opacity = '0'; }, 280);
  },

  // ---------------------------------------------------------------- the loader
  _tickGiant(dt, k) {
    const g = this.giant; if (!g) return;
    const L = this.R.loader, p = k.pos;
    if (g.state === 'asleep') { g.eye.material.color.setRGB(0.2, 0.03, 0.02); return; }
    if (g.state === 'falling') {
      g.fall = Math.min(1, g.fall + dt / 1.3); const e = g.fall * g.fall;
      g.body.rotation.z = -e * Math.PI / 2; g.grp.position.x = g.p.x + e * 2.5;
      if (g.fall >= 1) this._landed(k);
      return;
    }
    if (g.state !== 'awake') return;
    g.eye.material.color.setRGB(2.8, 0.2, 0.08);
    if (g.stun > 0) { g.stun -= dt; g.body.rotation.x = Math.sin(this.t * 30) * 0.03 * Math.min(1, g.stun); if (Math.random() < dt * 14) this._spark(g.p.x, g.p.y + 2.4, g.p.z + (Math.random() - 0.5) * 2, 1); return; }
    g.body.rotation.x = 0;
    // it comes for the toy, along the concourse west of its shutter
    const tx = Math.max(this.k.plan.byId['B-conc'].x0 + 4, Math.min(L.s1x - 3.5, p.x)), tz = L.home.z;
    const dx = tx - g.p.x, d = Math.abs(dx), sp = 2.1;
    if (d > 0.05) { g.p.x += Math.sign(dx) * Math.min(d, sp * dt); g.yaw = dx < 0 ? -Math.PI / 2 : Math.PI / 2; }
    g.p.z = tz;
    const step = Math.sin(this.t * 5); g.body.position.y = Math.abs(step) * 0.05;
    if (Math.abs(step) < 0.06 && (this.t - (this._stomp || 0)) > 0.4) { this._stomp = this.t; k.synth.noise(0.12, { vol: 0.05, lp: 220 }); }
    g.arms.forEach((a, i) => { a.rotation.z = 0.3 * Math.sin(this.t * 2.5 + i * Math.PI); });
    g.grp.position.set(g.p.x, g.p.y, g.p.z); g.grp.rotation.y = g.yaw;
    g.solid.x0 = g.p.x - 1; g.solid.x1 = g.p.x + 1; g.solid.z0 = g.p.z - 1.3; g.solid.z1 = g.p.z + 1.3;
    if (Math.hypot(p.x - g.p.x, p.z - g.p.z) < 1.9 && k.G.state === 'play' && !k.G.held) this._caught(k);
  },
  _wake(k) {
    const g = this.giant; if (!g || g.state !== 'asleep') return;
    g.state = 'awake'; g.stun = 1.5;
    k.callout('THE LOADER'); k.say('Stun it three times.', 1.2, 4);
    k.synth.noise(0.6, { vol: 0.06, lp: 300 }); k.synth.note(110, 0.8, { type: 'sawtooth', vol: 0.03 });
    if (k.G.soundtrack) k.G.soundtrack.action('lockdown', 2);
  },
  _hitGiant(k) {
    const g = this.giant; if (!g || g.state !== 'awake' || g.stun > 0.6) return;
    g.hits++; g.stun = 1.6; k.synth.noise(0.25, { vol: 0.05, lp: 1800 });
    for (let i = 0; i < 6; i++) this._spark(g.p.x, g.p.y + 2.2, g.p.z, 1);
    if (g.hits < 3) { k.say(g.hits === 1 ? 'One.' : 'Two.', 0, 1.5); return; }
    g.state = 'falling'; g.fall = 0; g.p.x = Math.min(g.p.x, this.R.loader.s1x - 3.5); g.grp.position.set(g.p.x, g.p.y, g.p.z); g.grp.rotation.y = Math.PI / 2;      // (it falls east, onto its shutter)
    k.say('Timber!', 0, 2);
  },
  _landed(k) {
    const g = this.giant; g.state = 'down'; g.solid.gate.off = true;
    const s1 = this._shutter('s1'); if (s1) { s1.o.gate.off = true; s1.state = 'smashed'; s1.mesh.rotation.z = -0.6; s1.mesh.position.y -= 0.4; s1.mesh.position.x += 0.8; }
    k.synth.noise(1.2, { vol: 0.09, lp: 260 }); k.synth.noise(0.5, { vol: 0.05, lp: 2400, at: 0.1 });
    for (let i = 0; i < 24; i++) this._debrisAt(this.R.loader.s1x, this.R.loader.home.y + 1 + Math.random() * 2, this.R.loader.home.z + (Math.random() - 0.5) * 5, this.M.steel);
    this.st.giant = true; this._store(); this._applySaved();
    k.callout('THROUGH'); k.say('The shutter is down. Go!', 0.4, 3);
  },

  // ---------------------------------------------------------------- the shutters
  _setShutter(s, kk) { s.k = kk; if (s.slats) s.slats.position.y = (1 - kk) * (s.h - 0.15); },
  _tickShutters(dt, k) {
    const p = k.pos;
    for (const s of this.R.shutters) {
      if (s.keep || !s.trigger || !s.slats) continue;
      const past = s.trigger.x != null ? p.x > s.trigger.x : p.z > s.trigger.z;
      const beyond = s.along === 'x' ? p.x > s.o.x1 + 0.4 : p.z > s.o.z1 + 0.4;
      if (s.state === 'up' && past && !beyond && this.alarm) { s.state = 'closing'; k.say('Shutter coming down!', 0, 2.5); k.synth.noise(s.secs, { vol: 0.025, lp: 500 }); }
      if (s.state === 'closing') { this._setShutter(s, Math.min(1, s.k + dt / s.secs)); if (s.k >= 1) { s.state = 'shut'; s.o.gate.off = false; s.wait = 0; k.synth.noise(0.3, { vol: 0.06, lp: 300 }); } }
      if (s.state === 'shut') { s.wait += dt; if (beyond || s.wait > 4.5) { s.state = 'opening'; s.o.gate.off = true; } }
      if (s.state === 'opening') { this._setShutter(s, Math.max(0, s.k - dt / 1.6)); if (s.k <= 0) s.state = beyond ? 'done' : 'rest'; }
      if (s.state === 'rest' && !past) s.state = 'up';          // (back before its trigger: it will come down again)
    }
    const s2 = this._shutter('s2'); if (s2 && s2.slats && this.st.power && s2.k > 0) this._setShutter(s2, Math.max(0, s2.k - dt / 2.2));
  },

  // ---------------------------------------------------------------- the generator hall
  _setBreaker(b, on) { b.on = on; b.lever.rotation.x = on ? -0.6 : 0.6; b.lamp.material.color.setRGB(on ? 0.2 : 2.2, on ? 2.2 : 0.2, on ? 0.4 : 0.1); },
  _tickBreakers(k) {
    if (!this.breakers) return;
    const id = k.G.roomId;
    if (id === 'B-conc' && !this.st.power && this.st.giant) { const s2 = this._shutter('s2'); if (s2 && Math.hypot(k.pos.x - (s2.o.x0 + s2.o.x1) / 2, k.pos.z - s2.o.z0) < 3) k.once('run-power', 'No power. Three breakers in the generator hall.', 4); }
    if (id === 'B-power') for (const b of this.breakers) if (!b.on && Math.hypot(k.pos.x - b.x, k.pos.z - b.z) < 0.8) this._throw(b, k);
  },
  _throw(b, k) {
    if (b.on) return;
    this._setBreaker(b, true); const i = this.breakers.indexOf(b); this.st.breakers[i] = true;
    k.synth.noise(0.12, { vol: 0.05, lp: 3000 }); k.synth.note(523, 0.15, { type: 'square', vol: 0.02 });
    for (let j = 0; j < 8; j++) this._spark(b.x, b.y + 0.3, b.z, 1);
    const n = this.st.breakers.filter(Boolean).length;
    if (n >= 3 && !this.st.power) { this.st.power = true; this._applySaved(); k.callout('POWER ON'); k.say('The service way is open.', 0.6, 3); k.synth.note(392, 0.3, { vol: 0.03 }); k.synth.note(523, 0.3, { vol: 0.03, at: 0.18 }); k.synth.note(784, 0.5, { vol: 0.03, at: 0.36 }); }
    else k.say(n === 1 ? 'One.' : 'Two.', 0, 1.5);
    this._store();
  },

  // ---------------------------------------------------------------- crashing through
  _tickBreakables(dt, k) {
    const v = k.v, p = k.pos, sp = v && v.vel ? Math.hypot(v.vel.x, v.vel.z) : 0;
    for (const b of this.R.breakables) {
      const o = b.o;
      if (b.strips) for (const s of b.strips) { s.v += (-s.a * 30 - s.v * 4) * dt; s.a += s.v * dt; s.s.rotation.z = s.a; }
      if (o.gate.off && !b.soft) continue;
      const m = 0.32, inside = p.x > o.x0 - m && p.x < o.x1 + m && p.z > o.z0 - m && p.z < o.z1 + m && p.y < o.y1 + 0.2 && p.y > o.y0 - 0.5;
      if (!inside) { b.touch = false; continue; }
      if (b.kind === 'curtain') { if (!b.touch) { b.touch = true; for (const s of b.strips) { const dz = Math.abs(p.z - (o.z0 + o.z1) / 2); s.v += (v.vel.x >= 0 ? 1 : -1) * Math.min(6, sp) * 1.2 * (1 - Math.min(1, dz / 3)); } k.synth.noise(0.2, { vol: 0.03, lp: 2500 }); } continue; }
      if (b.kind === 'cones') { if (!b.touch) { b.touch = true; for (const c of b.parts) if (!c.gone && Math.abs(c.m.getWorldPosition(this._wv || (this._wv = new THREE.Vector3())).z - p.z) < 0.7) { c.gone = true; c.v.set(v.vel.x * 0.7 + (Math.random() - 0.5), 2.5 + Math.random() * 1.5, v.vel.z * 0.7 + (Math.random() - 0.5)); c.w = (Math.random() - 0.5) * 12; k.synth.noise(0.1, { vol: 0.03, lp: 1200 }); } } continue; }
      if (sp > 2.2) { this._break(b, k, true); if (v.vel) v.vel.multiplyScalar(0.82); }
      else if (!b.touch) { b.touch = true; k.once('run-slow', 'Faster! Or blast it.', 2.5); }
    }
    for (const b of this.R.breakables) if (b.parts) for (const c of b.parts) if (c.gone && c.m.visible) {
      c.m.position.x += c.v.x * dt; c.m.position.y += c.v.y * dt; c.m.position.z += c.v.z * dt; c.v.y -= 9.8 * dt; c.m.rotation.x += c.w * dt;
      if (c.m.position.y < 0) { c.m.position.y = 0; c.v.multiplyScalar(0.4); c.v.y = Math.abs(c.v.y) * 0.3; if (c.v.length() < 0.2) c.v.set(0, 0, 0); }
    }
  },
  _break(b, k, loud) {
    if (b.o.gate.off) return;
    b.o.gate.off = true; if (b.mesh) b.mesh.visible = false;
    const o = b.o, n = b.kind === 'crates' ? 16 : 8, M = b.kind === 'crates' ? this.M.crateM : b.kind === 'arm' ? this.M.red : this.M.conc;
    for (let i = 0; i < n; i++) this._debrisAt(o.x0 + Math.random() * (o.x1 - o.x0), o.y0 + Math.random() * (o.y1 - o.y0), o.z0 + Math.random() * (o.z1 - o.z0), M);
    k.synth.noise(b.kind === 'crates' ? 0.35 : 0.18, { vol: loud ? 0.07 : 0.04, lp: b.kind === 'crates' ? 900 : 2600 });
  },
  _debrisAt(x, y, z, M) {
    const d = this.debris.find(q => q.life <= 0); if (!d) return;
    d.m.material = M; d.m.position.set(x, y, z); d.m.scale.setScalar(0.6 + Math.random() * 1.6); d.m.visible = true; d.life = 1.6 + Math.random() * 0.8;
    d.v.set((Math.random() - 0.5) * 5, 2 + Math.random() * 3, (Math.random() - 0.5) * 5); d.w.set(Math.random() * 10, Math.random() * 10, 0);
    d.floor = this.R.route[0].y;
  },
  _tickDebris(dt) {
    for (const d of this.debris) {
      if (d.life <= 0) continue; d.life -= dt;
      d.m.position.addScaledVector(d.v, dt); d.v.y -= 9.8 * dt; d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt;
      if (d.m.position.y < d.floor + 0.04) { d.m.position.y = d.floor + 0.04; d.v.multiplyScalar(0.45); d.v.y = Math.abs(d.v.y) * 0.4; d.w.multiplyScalar(0.5); }
      if (d.life <= 0) d.m.visible = false;
    }
  },
  _spark(x, y, z, n) {
    if (this.k.G.set && this.k.G.set.reduce && Math.random() < 0.6) return;
    const s = new THREE.Sprite(this.sparkM); s.scale.setScalar(0.25); s.position.set(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.4);
    this.root.add(s); setTimeout(() => this.root.remove(s), 90 + Math.random() * 90);
  },

  // ---------------------------------------------------------------- the blaster
  near(v, k) {
    if (!this.R || !this.built || this.st.blaster || v.pos.y > -6) return null;
    const B = this.R.blaster;
    if (k.close(B, 1.8, 1.4)) return { verb: 'TAKE', hint: 'A crystal blaster. E to take it.', act: () => this._take() };
    const s1 = this._shutter('s1');
    if (s1 && !s1.o.gate.off && k.close({ x: s1.o.x0, y: s1.ry, z: (s1.o.z0 + s1.o.z1) / 2 }, 4, 2)) k.once('run-s1', 'Shut tight. Something in the lab?', 3.5);
    return null;
  },
  _take() {
    const k = this.k; if (this.st.blaster) return;
    this.st.blaster = true; this._store();
    if (this.blasterG) this.blasterG.visible = false;
    k.callout('ALIEN BLASTER');
    const key = k.G.input && k.G.input.usedTouch ? 'FIRE' : k.G.input && k.G.input.pad ? 'X' : 'B';
    k.say(`${key} to fire. It stuns robots.`, 0.4, 4);
    k.synth.chime && k.synth.chime([784, 1175, 1568], { gap: 0.08, dur: 0.6, vol: 0.04 });
    setTimeout(() => this._wake(k), 2200);
  },
  _fire() {
    const k = this.k, G = k.G, v = G.vehicle;
    if (!this.st.blaster || this.cool > 0 || !v || !/^B-/.test(G.roomId || '') || G.state !== 'play' || G.held) return;
    const pl = this.pulses.find(q => q.life <= 0); if (!pl) return;
    this.cool = FIRE_CD;
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
    pl.p.set(v.pos.x + fx * 0.35, v.pos.y + 0.24, v.pos.z + fz * 0.35); pl.d.set(fx, 0, fz); pl.life = PULSE_LIFE; pl.s.visible = true; pl.s.position.copy(pl.p);
    k.synth.note(1320, 0.08, { type: 'square', vol: 0.025 }); k.synth.note(880, 0.12, { type: 'triangle', vol: 0.03, at: 0.03 });
  },
  _tickPulses(dt, k) {
    for (const pl of this.pulses) {
      if (pl.life <= 0) continue;
      pl.life -= dt; const step = PULSE_V * dt, n = 3;
      let hit = false;
      for (let i = 0; i < n && !hit; i++) {
        pl.p.addScaledVector(pl.d, step / n);
        hit = this._pulseHits(pl.p, k);
        if (!hit) { const pp = this._pq || (this._pq = { x: 0, y: 0, z: 0 }); pp.x = pl.p.x; pp.y = pl.p.y - 0.2; pp.z = pl.p.z; try { if (confine(k.plan, pp, 0.05, true, null, true)) hit = 'wall'; } catch { /* fine */ } }
      }
      pl.s.position.copy(pl.p); pl.s.scale.setScalar(0.45 + 0.1 * Math.sin(this.t * 40));
      if (hit || pl.life <= 0) { pl.life = 0; pl.s.visible = false; for (let j = 0; j < 4; j++) this._spark(pl.p.x, pl.p.y, pl.p.z, 1); }
    }
  },
  _pulseHits(q, k) {
    for (const c of this.chasers) if (c.on && Math.hypot(q.x - c.p.x, q.z - c.p.z) < 0.55 && q.y < c.p.y + 1.1) { if (c.stun <= 0.3) { c.stun = STUN; k.synth.noise(0.3, { vol: 0.04, lp: 4000 }); k.synth.note(180, 0.4, { type: 'sawtooth', vol: 0.02 }); } return true; }
    const g = this.giant; if (g && (g.state === 'awake') && Math.abs(q.x - g.p.x) < 1.1 && Math.abs(q.z - g.p.z) < 1.4 && q.y < g.p.y + 3.6) { this._hitGiant(k); return true; }
    for (const b of this.R.breakables) { const o = b.o; if (!o.gate.off && !b.soft && q.x > o.x0 - 0.1 && q.x < o.x1 + 0.1 && q.z > o.z0 - 0.1 && q.z < o.z1 + 0.1 && q.y < o.y1 + 0.3) { this._break(b, k, true); return true; } }
    if (this.breakers) for (const b of this.breakers) if (!b.on && Math.hypot(q.x - b.x, q.z - b.z) < 0.7 && Math.abs(q.y - b.y) < 1.3) { this._throw(b, k); return true; }
    for (const s of this.R.shutters) { const o = s.o; if (!o.gate.off && q.x > o.x0 - 0.1 && q.x < o.x1 + 0.1 && q.z > o.z0 - 0.1 && q.z < o.z1 + 0.1) return true; }
    return false;
  },
  _fireBtn() {
    const b = this.fireBtn = document.createElement('button'); b.type = 'button'; b.id = 'bFire'; b.hidden = true; b.textContent = 'FIRE';
    b.setAttribute('aria-label', 'Fire the blaster');
    b.style.cssText = 'position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(150px + env(safe-area-inset-bottom));width:78px;height:78px;border-radius:50%;border:2px solid rgba(140,255,170,.8);background:rgba(20,60,30,.55);color:#c9ffd6;font:700 14px var(--mono,monospace);letter-spacing:.1em;z-index:20;touch-action:none';
    b.addEventListener('pointerdown', () => this._fire());       // (no preventDefault: in itch's frame the keys must still arrive)
    document.body.appendChild(b);
  },
  _fireEl(on) { if (this.fireBtn && this.fireBtn.hidden === on) this.fireBtn.hidden = !on; },

  // ---------------------------------------------------------------- beacons and the klaxon
  _tickBeacons(dt) {
    if (!this.beacons) return;
    const calm = this.k.G.set && this.k.G.set.reduce, on = this.alarm;
    for (const b of this.beacons) {
      b.dome.material.color.setRGB(on ? 2.4 : 0.4, on ? 1.1 : 0.2, on ? 0.1 : 0.02);
      b.beamM.opacity = on ? (calm ? 0.12 : 0.32) : 0;
      if (on && !calm) b.fan.rotation.y += dt * 4.5;
    }
  },
  _klaxon(dt, k) {
    if (!/^B-/.test(k.G.roomId || '')) return;
    this.klax = (this.klax || 0) - dt; if (this.klax > 0) return; this.klax = 2.6;
    k.synth.note(660, 0.42, { type: 'triangle', vol: 0.012 }); k.synth.note(520, 0.42, { type: 'triangle', vol: 0.012, at: 0.45 });
  },

  spots() { if (!this.R) return []; return [{ kind: 'thing', id: 'blaster', name: 'The alien blaster', ...this.R.blaster }]; },
  reset() { if (this.alarm) this._alarmOff(false); this.spawned.clear(); },
  // A new game: everything back.
  fresh(k) {
    if (!this.R) return;
    this.st = { cp: 0, blaster: false, giant: false, breakers: [false, false, false], power: false, done: false }; this._store();
    if (this.alarm) this._alarmOff(false);
    this.spawned.clear();
    for (const b of this.R.breakables) { b.o.gate.off = false; if (b.mesh) b.mesh.visible = true; if (b.parts) for (const c of b.parts) c.gone = false; }
    if (this.fallen) { const i = k.plan.obstacles.indexOf(this.fallen); if (i >= 0) k.plan.obstacles.splice(i, 1); this.fallen = null; }
    this._applySaved();
    if (this.built) {
      for (const s of this.R.shutters) { if (s.keep) { s.state = 'down'; this._setShutter(s, 1); s.mesh.rotation.z = 0; } else { s.state = 'up'; this._setShutter(s, 0); s.o.gate.off = true; } }
      const s1 = this._shutter('s1'); if (s1) { const o = s1.o; s1.mesh.position.set((o.x0 + o.x1) / 2, s1.ry, (o.z0 + o.z1) / 2); }
      this.breakers.forEach(b => this._setBreaker(b, false));
      if (this.blasterG) this.blasterG.visible = true; if (this.onToy) this.onToy.visible = false;
      const g = this.giant, L = this.R.loader; if (g) { g.state = 'asleep'; g.hits = 0; g.fall = 0; g.body.rotation.set(0, 0, 0); g.p.x = L.home.x; g.p.z = L.home.z; g.grp.position.set(L.home.x, L.home.y, L.home.z); g.grp.rotation.y = -Math.PI / 2; g.solid.gate.off = false; g.solid.x0 = L.home.x - 1; g.solid.x1 = L.home.x + 1; }
    }
  },
});
