// The run to the ship (src/baserunplan.js has what stands where). The owner, 2026-12-04, chose "a mix" of a lockdown run,
// a blaster battle and a stunt run for the way from Sub-level 9 to the hangar; on 2026-12-05 the blaster went ("I'm uneasy
// about guns in the game ... Escaping the robots should feel rewarding. Everything can zap you, and the robots should still
// throw you out when they do, but disabling the robots is beneficial"). No weapon of any kind. On 2026-12-07, after playing
// it ("The security robots at the end with the fork lift, I honestly have NO idea what the hell is going on? They are like
// everywhere. The forklift, like, why?"), the owner chose "Simplify, keep the bones": the same rooms and stunts, a few robots,
// each one seen coming, a catch that costs little, the loader one staged set piece. So:
//   * LOCKDOWN: a little way into the tunnel the base's alarm goes off: amber beacons turning, a two-tone klaxon (quiet).
//   * THE ROBOTS: the base's own security robots, squat, tracked, yellow-and-black, a red bar for an eye. Three on a clean
//     run, never more than two after the toy at once, and every one that chases is shown first (_reveal: a two-second cut,
//     any key or tap skips it, to it bursting out of a hatch in the wall AHEAD of the toy, siren turning: SECURITY ROBOTS):
//       - the tunnel: two, out of hatches either side as the alarm goes off. They chase through the tunnel and the
//         checkpoint and no further (zone 'tunnel');
//       - the concourse: one standing guard at the loader's shutter, in its lane, facing you. It never chases: the loader
//         flattens it;
//       - after the loader, none: the generator hall and the service way send no robots. The owner, 2026-12-08, of the second
//         half: "probably no bot there, you already outran 2". (Zones 'power' and 'way', and their reveals, are kept for a
//         robot sent there some other time; nothing sends one.)
//     No robot ever comes at the toy head on.
//   * HOW THEY CHASE (_tickChasers): each keeps beside the toy, a metre behind its nose and to one side, where the chase
//     camera shows it (it was under the camera, three metres back, and only a red glow said it was there). Where there is no
//     room beside (a barrier's lane, the queue belts) it drops in behind along the run, and comes up beside again after. It
//     is as quick as it needs to be. It catches only a toy that has stopped: slowed right down for a second (a crash, a
//     stall), it closes in. Keep moving and nothing catches you.
//   * HOW CLOSE: each robot rumbles, louder the nearer (k.loop), the nearest beeps, quicker as it closes; a red glow along
//     the foot of the screen within a few metres (#runEdge); a red dot each on the radar (G.radarDots, src/map.js); the
//     camera a little further back and higher (G.camPull, main.js chase()).
//   * KNOCKED OUT (_down): by the world, and only by something the player did. Crates the toy smashes come down on a robot
//     beside it ("Buried!"); a breaker thrown beside one shorts it out ("Shorted out!"); the loader the toy woke flattens
//     the one at its shutter ("Flattened!"); the rooms' own things (src/baserooms.js). Robots no longer knock each other out,
//     and a shutter coming down on its own stops them but does not.
//   * THE TUNNEL: a slalom of concrete barriers, a jump over a fall of rubble, a barrier arm, crates, a strip curtain and
//     cones to crash through (hit hard enough and they fly apart), a cart's ramp to leap the cart, and a shutter that
//     comes down ahead.
//   * THE LOADER (one staged set piece, the door-opener): the concourse is shut by a shutter past the laboratory. As the toy
//     comes in, the guide mouse is already sitting by that shutter, the goal; the loader, four metres of forklift, is parked
//     along the north wall ahead, off the way through, facing the shutter down its own chevron lane; a lit bay is on the
//     south side, before it. Drive into the bay (or past it) and the cut: the toy held in the bay, the loader ahead wakes,
//     revs, charges down its lane, flattens the guard, hits the shutter, rocks back and topples onto it, smashing it open.
//     Any key or tap skips to the end of it. It never chases or catches the toy.
//   * Then a maze of crate stacks, and the generator hall: its door wide, its lights coming on and spilling out into the
//     concourse once the loader is down, while the service way's door ahead stands dark, barred and chained until the hall's
//     three breakers are thrown. Then the service way: barriers, a jump, a crate wall, a curtain, and a second shutter
//     coming down. At the control room the alarm stops.
//   * CAUGHT: it grabs the toy. Steer hard one way and the other inside about a second and a half to shake it off; else it
//     lets go, comes round beside the toy and fires the museum robots' own bolt (_caught, _tickZap, src/guards.js zap, why
//     'base'), the others backing off out of the picture; then carried off and tossed into a bin AT THE LAST CHECKPOINT,
//     and the robot that did it drives away before the toy pops out: thrown out. The checkpoints with a bin: the tunnel's
//     start (the bin on Sub-level 9, by the tunnel's mouth) and the generator hall (_binRoom). What was done stays done, and
//     the robots of rooms already passed are not sent again (_clearChase): caught in the hall or the service way, you pop
//     out in the hall, not at the far end of the tunnel.
// Kept ('after-hours.baserun'): the last checkpoint, the loader down, the breakers, the power, done, the
// reveal seen. A new game forgets it. Built the first time the toy is down there; drawn only while the camera is.
// Music: none of its own. It tells the soundtrack (G.soundtrack, if there is one) how hot the run is.
//
// For tests: G.baserun = { st, alarm, chasers, giant, met (robots sent so far), spawned, lcut, cp(i), reset(), set(o), build(), down(i, how) }.

import * as THREE from 'three';
import { feature } from './features.js';
import { confine } from './plan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';
import * as L from './baserunlook.js';      // (what it is all made of)
import { buildRooms } from './baserooms.js';      // (each room's one thing: docs/BASE-ROOMS.md)

const KEY = 'after-hours.baserun';
const TAU = Math.PI * 2;
const std = (color, k = 0.3, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, emissive: color, emissiveIntensity: k, ...o });
const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const CATCH = 0.75;
const CHARGE = 9, REV2 = 1.0;  // the loader's charge (m/s) and how long it revs first (s), in its cut
const CRASH = 1.5;            // from the loader hitting its shutter to lying still on it (s)
const GAP = 2.4;              // where there is no room beside the toy, how far back the robots drop in along the run (metres)
const SIDE = 1.35, BACK = 1.0; // beside the toy: this far to one side, this far back from its middle (metres): in the picture
const SLOW = 1.6;             // under this speed (m/s) for SLOW_T seconds the toy has stopped, and they close in to catch it
const SLOW_T = 1.0;
const CLOSE_IN = 2.8;         // how fast they close in on a stopped toy (m/s)
// The robots' zones: they chase only in these rooms, and stop at the edge of them.
const ZONES = { tunnel: ['B-tunnel', 'B-check'], power: ['B-power'], way: ['B-way'], conc: ['B-conc'] };
const GRAB = 1.4;             // seconds to shake off a robot that has the toy
const SHAKES = 3;             // hard steers one way then the other that shake it off
const REVEAL = 2.1;           // the cut to the robots coming out, seconds
const AIM = 0.35;             // not shaken off: it lets go and comes round beside the toy to fire, seconds
const STAND = 1.8;            // and fires from this far off (metres, toy to robot): about a museum robot's reach and a half

const FRESH = () => ({ cp: 0, giant: false, breakers: [false, false, false], power: false, done: false });
function load() { try { const s = { ...FRESH(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; delete s.blaster; return s; } catch { return FRESH(); } }

feature({
  id: 'baserun',
  init(k) {
    const F = k.plan.finale; this.R = F && F.run; if (!this.R) return;
    this.k = k; this.F = F; this.t = 0; this.st = load(); this.built = false; this.alarm = false;
    this.chasers = []; this.debris = []; this.spawned = new Set();
    this.root = new THREE.Group(); this.root.name = 'base run'; this.root.visible = false; k.group.add(this.root);
    // what was done stays done: the shutters it opened stay open
    this._applySaved();
    const me = this;
    k.G.baserun = {
      get st() { return me.st; }, get alarm() { return me.alarm; }, get chasers() { return me.chasers.map(c => ({ x: c.p.x, z: c.p.z, stun: c.stun, on: c.on, down: !!c.down })); },
      get fly() { return me.fly ? me.fly.list.filter(f => f.on).map(f => ({ x: f.p.x, y: f.p.y, z: f.p.z, rest: f.rest })) : []; },
      get met() { return me.met || 0; }, get spawned() { return [...me.spawned]; }, get lcut() { return !!me.lcut; },
      get giant() { return me.giant ? { state: me.giant.state, mode: me.giant.mode, wait: me.giant.wait, stun: me.giant.stun, x: me.giant.p.x, z: me.giant.p.z } : null; },
      lead: () => (me.built ? me.lead(k) : null), get beat() { return !!me.beat; },
      get rooms() { return me.rooms ? me.rooms.things.map(T => ({ room: T.room, state: T.state || null, used: !!T.used })) : null; }, get hidden() { return me.hidden > me.t; }, get roomsMs() { return me.roomsMs || 0; },
      roomsDraws: () => { let n = 0; if (me.rooms) for (const c of me.root.children) if (/rig|reson|clock|cans|charge|domino|box trap|plan table|foam/.test(c.name || '')) c.traverse(o => { if ((o.isMesh || o.isSprite) && o.visible) n++; }); return n; },
      cp: i => me._back(i), reset: () => me.fresh(k), build: () => me._build(), down: (i, how) => me._down(me.chasers[i], k, how || 'test'),
      // (src/devstart.js: the run's progress set as if played that far, before it is built)
      set: o => { Object.assign(me.st, o); me._store(); me._applySaved(); },
      // (src/guards.js: one of these robots, made fresh, to carry a caught toy to the bin on Sub-level 9 and toss it in)
      porter: () => (me.built && me.M ? L.robotModel(me.M) : null),
    };
    // the radar's red dots (src/map.js draws what this gives, on the toy's level)
    k.G.radarDots = () => (this.alarm ? this.chasers.filter(c => c.on && !c.down && c.grp.visible).map(c => ({ x: c.p.x, y: c.p.y, z: c.p.z, dim: c.stun > 0 })) : null);
    k.G.camPull = 0;
  },
  _store() { try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch { /* fine */ } },
  _shutter(id) { return this.R.shutters.find(s => s.id === id); },
  _applySaved() {
    const s1 = this._shutter('s1'), s2 = this._shutter('s2');
    if (s1) s1.o.gate.off = !!this.st.giant;
    if (s2) s2.o.gate.off = !!this.st.power;
    if (this.st.giant && !this.fallen) { const f = this.R.loader.fall; this.fallen = { x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: this.R.loader.home.y, y1: this.R.loader.home.y + 2.9 }; this.k.plan.obstacles.push(this.fallen); }      // (y1: as tall as its cab)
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
    const lit = (map, kk = 0.32, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.8, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: kk, ...o });
    const conc = lit(L.concreteTex(), 0.34), red = std(0xc8261e, 0.45), white = std(0xe8e4dc, 0.4), steel = std(0x6d757c, 0.3, { metalness: 0.55, roughness: 0.4 });
    const dark = std(0x24282d, 0.25), yel = std(0xe2ad1b, 0.45), haz = lit(L.hazTex(), 0.5, { roughness: 0.7 });
    const crateM = lit(L.crateTex(), 0.3), batten = lit(L.battenTex(), 0.28), jersey = lit(L.jerseyTex(), 0.34, { roughness: 0.9 }), armM = lit(L.armTex(), 0.45, { roughness: 0.5 });
    const corrug = lit(L.corrugTex(), 0.3, { metalness: 0.4, roughness: 0.5 }), tread = lit(L.treadTex(), 0.25), grate = lit(L.grateTex(), 0.25, { metalness: 0.5 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.15, metalness: 0.6, emissive: 0x05070a });
    const sirenBeam = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(1.6, 0.12, 0.05), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const blue = std(0x2f5f9a, 0.35, { metalness: 0.5, roughness: 0.4 }), labWhite = std(0xdedcd4, 0.4, { roughness: 0.4 });
    this.M = { conc, red, white, steel, dark, yel, haz, crateM, batten, jersey, armM, corrug, tread, grate, glass, sirenBeam, blue, labWhite };
    // concrete barriers: the safety shape, cast, its stripes worn and its edges chipped
    for (const b of R.barriers) {
      const Lb = b.along === 'x' ? b.z1 - b.z0 : b.x1 - b.x0, cx = b.along === 'x' ? b.x : (b.x0 + b.x1) / 2, cz = b.along === 'x' ? (b.z0 + b.z1) / 2 : b.z;
      const m = new THREE.Mesh(L.jerseyGeo(Lb), jersey); m.position.set(cx, b.y, cz); if (b.along === 'z') m.rotation.y = Math.PI / 2; g.add(m);
      for (const e of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.8, 0.1) })); r.position.set(0, 0.62, e * (Lb / 2 + 0.005)); m.add(r); }      // reflectors at its ends
    }
    // the ramps: a steel kicker on its frame, a hazard lip; the down-ramps beyond are plates laid on rubble and blocks
    for (const r of R.ramps) {
      const ax = r.axis === 'x', Lr = ax ? r.x1 - r.x0 : r.z1 - r.z0, W = ax ? r.z1 - r.z0 : r.x1 - r.x0, a = Math.atan2(r.h, Lr), up = r.dir > 0;
      const grp = new THREE.Group(); grp.position.set((r.x0 + r.x1) / 2, Math.min(r.h0, r.h1), (r.z0 + r.z1) / 2); if (!ax) grp.rotation.y = -Math.PI / 2; if (!up) grp.rotation.y += Math.PI;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(Lr, r.h), 0.05, W - 0.008), grate); plate.rotation.z = a; plate.position.y = r.h / 2; grp.add(plate);
      grp.add(box(0.14, 0.07, W + 0.006, haz, Lr / 2 - 0.07, r.h + 0.01, 0));      // (the plate's edges 4 mm in from the side rails' faces, the lip's 3 mm out: in one plane, the grate flickered through the yellow)
      for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(Lr, r.h), 0.14, 0.06), yel); side.rotation.z = a; side.position.set(0, r.h / 2 - 0.05, s * (W / 2 - 0.03)); grp.add(side);
        for (const f of [0.2, 0.5, 0.8]) grp.add(box(0.08, r.h * f, 0.08, dark, -Lr / 2 + Lr * f, r.h * f / 2, s * (W / 2 - 0.1))); }
      if (!up) grp.add(box(Lr * 0.9, r.h * 0.5, W - 0.3, conc, -Lr * 0.05, r.h * 0.2, 0));      // what the down-ramp lies on
      g.add(grp);
    }
    // rubble: broken concrete fallen from the roof, rebar through it, a hole in the roof above it
    const rng = TX.rng ? TX.rng(901) : Math.random;
    for (const r of R.rubble) {
      // (the top of the pile is the deck the toy drives on, 0.44 m: no chunk higher. They stood up to 0.65 m, and a toy on the
      // deck was down among them, its wheels hidden: the owner, 2026-12-09, "under the rock?")
      const top = 0.44;
      for (let i = 0; i < 34; i++) {
        const s = 0.16 + rng() * 0.3, sy = 0.6 + rng() * 0.5, c = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), conc); c.scale.set(1 + rng() * 0.8, sy, 1 + rng() * 0.8);
        const edge = i < 10, x = edge ? (i % 2 ? r.x0 + 0.05 + rng() * 0.25 : r.x1 - 0.05 - rng() * 0.25) : r.x0 + 0.2 + rng() * (r.x1 - r.x0 - 0.4);      // (a few low ones along its two faces: a slope of rubble, not a wall)
        c.position.set(x, r.y + (edge ? top * 0.55 : top) - s * sy * 1.08 - rng() * 0.08, r.z0 + 0.2 + rng() * (r.z1 - r.z0 - 0.4)); c.rotation.set(rng() * 0.25, rng() * TAU, rng() * 0.25); g.add(c);
      }
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 5), steel); b.position.set(r.x0 + rng() * (r.x1 - r.x0), r.y + 0.3, r.z0 + rng() * (r.z1 - r.z0)); b.rotation.set(rng() * 1.6 - 0.8, 0, rng() * 1.6 - 0.8); g.add(b); }
    }
    if (R.cart) { const c = R.cart, grp = new THREE.Group(); grp.position.set((c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2); const cw = c.x1 - c.x0, cd = c.z1 - c.z0;
      grp.add(box(cw, 0.3, cd, yel, 0, 0.32, 0), box(cw + 0.02, 0.08, cd + 0.02, haz, 0, 0.2, 0), box(cw - 0.1, 0.05, cd - 0.1, dark, 0, 0.5, 0), box(0.06, 0.5, cd, steel, cw / 2, 0.75, 0));
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 14), dark); w.rotation.x = Math.PI / 2; w.position.set(dx * cw / 2.8, 0.13, dz * cd / 2); grp.add(w); }
      for (const [x, z] of [[-0.6, -0.5], [0.4, 0.45]]) { const q = L.crateGeos(0.45, x, 0.52, z, x); grp.add(new THREE.Mesh(q.core, crateM), new THREE.Mesh(q.battens, batten)); }
      g.add(grp); }
    // the rooms' set pieces (src/baserunplan.js props)
    for (const p of R.props || []) g.add(this._prop(p));
    // the loader's lane, painted: chevrons straight at the shutter; its safe bay beside the lane, hatched, a green glow along
    // its kerb (the bay is where to be when it comes)
    if (R.loader && R.loader.lane) {
      const Ln = R.loader.lane, By = R.loader.bay, y0 = R.loader.home.y + 0.014, paint = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...o });
      const lt = L.laneTex(), len = Ln.x1 - Ln.x0, wid = Ln.z1 - Ln.z0; lt.repeat.set(len / (wid * 2), 1);
      const lane = new THREE.Mesh(new THREE.PlaneGeometry(len, wid), paint({ map: lt, color: new THREE.Color(0.95, 0.9, 0.8) })); lane.rotation.x = -Math.PI / 2; lane.position.set((Ln.x0 + Ln.x1) / 2, y0, (Ln.z0 + Ln.z1) / 2); g.add(lane);
      const bay = new THREE.Mesh(new THREE.PlaneGeometry(By.x1 - By.x0, By.z1 - By.z0), paint({ map: L.bayTex(), color: new THREE.Color(1, 1, 1) })); bay.rotation.x = -Math.PI / 2; bay.position.set((By.x0 + By.x1) / 2, y0 + 0.002, (By.z0 + By.z1) / 2); g.add(bay);
      const kerb = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.6, 0.6) });
      g.add(box(By.x1 - By.x0, 0.05, 0.06, kerb, (By.x0 + By.x1) / 2, R.loader.home.y + 0.025, By.z0), box(0.06, 0.05, By.z1 - By.z0, kerb, By.x0, R.loader.home.y + 0.025, (By.z0 + By.z1) / 2), box(0.06, 0.05, By.z1 - By.z0, kerb, By.x1, R.loader.home.y + 0.025, (By.z0 + By.z1) / 2));
      const wash = new THREE.Mesh(new THREE.PlaneGeometry(By.x1 - By.x0, 1.0), new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(0.25, 0.9, 0.4), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
      wash.position.set((By.x0 + By.x1) / 2, R.loader.home.y + 0.5, By.z1 - 0.03); wash.rotation.y = Math.PI; g.add(wash);      // (a soft green on the wall behind the bay: the one lit place in the concourse)
    }
    // the long ways: cable trays, pipes, signs, grates, puddles; windows onto lit rooms and a fan in the tunnel's wall
    this._dress(g);
    // things to crash through
    for (const b of R.breakables) b.mesh = this._breakable(b);
    this._merge(g, root); g = root;      // (from here on, what moves or changes: into the root as it is)
    // shutters: a drum housing, corrugated steel in yellow guides, a hazard band at the foot
    for (const s of R.shutters) {
      const o = s.o, alongX = s.along === 'x', W = alongX ? o.z1 - o.z0 : o.x1 - o.x0;
      const grp = new THREE.Group(); grp.position.set((o.x0 + o.x1) / 2, s.ry, (o.z0 + o.z1) / 2); if (!alongX) grp.rotation.y = Math.PI / 2;
      const slats = new THREE.Group(); grp.add(slats);
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.06, s.h - 0.15, W), corrug); curtain.position.y = (s.h - 0.15) / 2 + 0.12; slats.add(curtain);
      corrug.map.repeat.set(1, 1);
      slats.add(box(0.12, 0.14, W, haz, 0, 0.07, 0));
      grp.add(box(0.5, 0.42, W + 0.3, dark, 0, s.h - 0.06, 0));
      for (const sd of [-1, 1]) grp.add(box(0.22, s.h, 0.16, haz, 0, s.h / 2, sd * (W / 2 + 0.06)));
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 6, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.25, 0.02) })); lamp.position.set(0.3, s.h - 0.3, -W / 2 - 0.05); grp.add(lamp); s.lamp = lamp;
      s.slats = slats; s.k = o.gate.off ? 0 : 1; s.state = o.gate.off ? 'up' : 'down'; s.mesh = grp;
      if (s.id === 's1') { const lock = box(0.1, 0.5, 0.4, red, -0.12, 1.0, 0); slats.add(lock); s.lock = lock; }
      this._setShutter(s, s.k);
      if (s.id === 's1' && this.st.giant) { s.state = 'smashed'; this._s1Fall(s, 1); }
      g.add(grp);
    }
    // The way to the generator hall, shown by the world (the redesign, 2026-12-07): its door wide, and once the loader is
    // down its lights on and spilling out over the concourse floor (a warm wash, additive: no light), while the service
    // way's door ahead, shut until the breakers are thrown, stands dark, barred and chained (_tickHall).
    {
      const P = R.power, d = this.k.plan.doors.find(q => (q.a === P.room && q.b === 'B-conc') || (q.b === P.room && q.a === 'B-conc')), s2 = this._shutter('s2'), y0 = P.y;
      const H = this.hall = { spill: null, glowM: null, bars: null };
      if (d) {
        const w = d.x1 - d.x0, cx = (d.x0 + d.x1) / 2, warm = new THREE.Color(1.0, 0.86, 0.6);
        const fl = H.glowM = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.4), color: warm, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        const spill = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.6, 5.2), fl); spill.rotation.x = -Math.PI / 2; spill.position.set(cx, y0 + 0.018, d.z1 + 1.2);
        const door = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.0), new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.2), color: warm, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        door.position.set(cx, y0 + 1.5, (d.z0 + d.z1) / 2);
        H.spill = new THREE.Group(); H.spill.name = 'hall light'; H.spill.add(spill, door); H.doorM = door.material; g.add(H.spill);
      }
      if (s2) {
        const o = s2.o, cx = (o.x0 + o.x1) / 2, w = o.x1 - o.x0, bars = H.bars = new THREE.Group(); bars.name = 'barred door'; bars.position.set(cx, s2.ry, o.z0 - 0.12);
        for (const sgn of [-1, 1]) { const b = box(0.1, Math.hypot(w, 2.2) + 0.1, 0.07, haz, 0, 1.25, 0); b.rotation.z = sgn * Math.atan2(w, 2.2); bars.add(b); }      // two bars across it, corner to corner
        for (let i = 0; i < 9; i++) { const l = box(0.2, 0.07, 0.035, dark, -w / 2 + 0.15 + (w - 0.3) * i / 8, 1.25 + Math.sin(i / 8 * Math.PI) * -0.22, -0.05); l.rotation.z = (i % 2 ? 0.3 : -0.3); bars.add(l); }      // a chain, sagging
        bars.add(box(0.2, 0.24, 0.1, red, 0, 1.0, -0.08));      // its padlock
        g.add(bars);
      }
    }
    // beacons: amber, turning (still with Reduce motion)
    this.beacons = R.beacons.map(b => {
      const grp = new THREE.Group(); grp.position.set(b.x, b.y, b.z);
      grp.add(box(0.22, 0.2, 0.22, dark, 0, 0, 0));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, TAU, 0, Math.PI / 2), glow(0.4, 0.2, 0.02)); dome.position.y = 0.1; grp.add(dome);
      const fan = new THREE.Group(); fan.position.y = 0.16; grp.add(fan);
      const beamM = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(1.0, 0.55, 0.08), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      for (const a of [0, Math.PI]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), beamM); p.position.set(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6); p.rotation.y = -a; fan.add(p); }
      g.add(grp); return { grp, dome, fan, beamM };
    });
    // the breakers in the generator hall
    this.breakers = R.breakers.map((b, i) => {
      const grp = new THREE.Group(); grp.position.set(b.x, b.y, b.z); grp.rotation.y = Math.atan2(b.nx, b.nz);
      grp.add(box(0.7, 0.9, 0.16, dark, 0, 0, 0.08), box(0.6, 0.12, 0.02, haz, 0, 0.5, 0.17), box(0.12, 1.6, 0.1, steel, 0.42, -0.4, 0.06));
      const lever = box(0.08, 0.36, 0.08, steel, 0, 0, 0.22); lever.rotation.x = 0.6; grp.add(lever);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glow(2.2, 0.2, 0.1)); lamp.position.set(0.22, 0.3, 0.18); grp.add(lamp);
      g.add(grp); return { ...b, grp, lever, lamp, on: !!this.st.breakers[i] };
    });
    this.breakers.forEach(b => this._setBreaker(b, b.on));
    // the loader
    this.giant = this._giant();
    // each room's one thing (after the furnishing's marks are in: they are what it is placed by)
    try { this.rooms = buildRooms(this); } catch (e) { console.warn('base rooms', e); this.rooms = null; }
    // the chase robots: a pool
    for (let i = 0; i < 7; i++) this.chasers.push(this._robot());
    // dust, debris: pools
    this.puffs = [];
    const puffT = TX.radial(0, 1.2);      // (its own alpha too: a dark puff on a light wall showed as a grey square)
    for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, alphaMap: puffT, color: 0x8a8680, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; g.add(s); this.puffs.push({ s, life: 0, v: new THREE.Vector3(), grow: 1 }); }
    this.sparkM = new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(1.6, 1.8, 2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const plank = new THREE.BoxGeometry(0.5, 0.05, 0.12), chunk = new THREE.DodecahedronGeometry(0.07, 0), rod = new THREE.BoxGeometry(0.4, 0.06, 0.06);
    this.debrisGeo = { crates: plank, arm: rod, conc: chunk };
    for (let i = 0; i < 64; i++) { const m = new THREE.Mesh(chunk, conc); m.visible = false; g.add(m); this.debris.push({ m, life: 0, v: new THREE.Vector3(), w: new THREE.Vector3() }); }
  },
  // Every mesh under `src` baked where it stands and merged, one mesh a material, into `dst`.
  _merge(src, dst) {
    src.updateMatrixWorld(true);
    const by = new Map();
    src.traverse(o => { if (!o.isMesh) return; const gg = o.geometry.index ? o.geometry.clone() : o.geometry.clone(); gg.applyMatrix4(o.matrixWorld); for (const n of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(n)) gg.deleteAttribute(n); const g2 = gg.index ? gg.toNonIndexed() : gg; if (!g2.attributes.uv) g2.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g2.attributes.position.count * 2), 2)); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g2); });
    for (const [m, list] of by) { const geo = mergeGeometries(list, false); if (!geo) continue; const mesh = new THREE.Mesh(geo, m); mesh.matrixAutoUpdate = false; dst.add(mesh); }
  },
  // A set piece of a room, as src/baserunplan.js placed it.
  _prop(p) {
    const M = this.M, grp = new THREE.Group(), cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, W = p.x1 - p.x0, D = p.z1 - p.z0; grp.position.set(cx, p.y, cz);
    if (p.kind === 'belt') {      // posts and a red belt between them: a queue line
      const n = Math.max(2, Math.round(D / 1.3));
      for (let i = 0; i <= n; i++) { const z = -D / 2 + D * i / n; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), M.steel); post.position.set(0, 0.475, z); grp.add(post); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 14), M.dark); base.position.set(0, 0.02, z); grp.add(base); }
      grp.add(box(0.015, 0.06, D, M.red, 0, 0.86, 0));
    } else if (p.kind === 'arch') {      // the scanner arch over the lane: two posts and a beam, green light in its faces
      grp.add(box(W, p.h, D, M.labWhite, 0, p.h / 2, 0), box(W + 0.02, 0.5, D + 0.02, M.dark, 0, 0.25, 0));
      grp.add(box(0.02, p.h - 0.7, D - 0.08, glow(0.2, 1.4, 0.5), W / 2 + 0.01, (p.h - 0.7) / 2 + 0.55, 0), box(0.02, p.h - 0.7, D - 0.08, glow(0.2, 1.4, 0.5), -W / 2 - 0.01, (p.h - 0.7) / 2 + 0.55, 0));
      if (p.span) { const s = p.span, len = s[1] - s[0], mid = (s[0] + s[1]) / 2 - cz; grp.add(box(W + 0.04, 0.3, len, M.labWhite, 0, p.h + 0.15, mid)); grp.add(box(W + 0.06, 0.06, len - 0.2, glow(0.3, 1.8, 0.6), 0, p.h + 0.04, mid)); }
    } else if (p.kind === 'xray') {      // a baggage X-ray: a belt through a grey tunnel with lead strips at its mouths
      grp.add(box(W, 0.7, D, M.dark, 0, 0.35, 0), box(W * 0.6, 0.55, D + 0.04, M.labWhite, 0, 0.98, 0), box(W, 0.03, D - 0.1, M.tread, 0, 0.72, 0));
      for (const e of [-1, 1]) for (let i = 0; i < 5; i++) grp.add(box(0.01, 0.36, (D - 0.1) / 5 - 0.01, M.glass, e * W * 0.3, 0.9, -D / 2 + 0.05 + (i + 0.5) * (D - 0.1) / 5));
      grp.add(box(0.3, 0.2, 0.02, glow(0.3, 0.9, 1.4), 0, 1.15, -D / 2 - 0.03));
    } else if (p.kind === 'bench') {      // a lab bench: a white top on grey cupboards, glassware, a green-lit flask or two
      grp.add(box(W, 0.06, D, M.labWhite, 0, p.h - 0.03, 0), box(W - 0.1, p.h - 0.1, D - 0.1, M.steel, 0, (p.h - 0.1) / 2, 0));
      for (let x = -W / 2 + 0.6; x < W / 2 - 0.4; x += 0.9) grp.add(box(0.02, p.h - 0.3, D - 0.02, M.dark, x, (p.h - 0.1) / 2, 0));
      for (let i = 0; i < Math.floor(W / 0.7); i++) { const x = -W / 2 + 0.4 + i * 0.7, f = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.2, 10), i % 3 ? M.glass : glow(0.3, 1.6, 0.6)); f.position.set(x, p.h + 0.1, (i % 2 ? 0.12 : -0.12)); grp.add(f); }
    } else if (p.kind === 'tank') {      // a specimen tank: green fluid in a steel cage, bubbles in it
      grp.add(box(W, 0.2, D, M.steel, 0, 0.1, 0), box(W, 0.14, D, M.steel, 0, p.h - 0.07, 0));
      const fluid = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(W, D) * 0.42, Math.min(W, D) * 0.42, p.h - 0.34, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.55, 0.25) })); fluid.position.y = p.h / 2; grp.add(fluid);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) grp.add(box(0.04, p.h, 0.04, M.steel, a * (W / 2 - 0.03), p.h / 2, b * (D / 2 - 0.03)));
    } else if (p.kind === 'turbine') {      // a turbine set: a long housing on its bed, flanges, glowing vents, pipes into the floor
      grp.add(box(W, 0.4, D, M.dark, 0, 0.2, 0));
      const hs = new THREE.Mesh(new THREE.CylinderGeometry(D * 0.46, D * 0.46, W * 0.82, 24), M.yel); hs.rotation.z = Math.PI / 2; hs.position.y = 0.4 + D * 0.46; grp.add(hs);
      for (const f of [-0.38, -0.12, 0.14, 0.38]) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(D * 0.5, D * 0.5, 0.08, 24), M.steel); fl.rotation.z = Math.PI / 2; fl.position.set(f * W, 0.4 + D * 0.46, 0); grp.add(fl); }
      for (let i = 0; i < 6; i++) grp.add(box(0.5, 0.06, 0.02, glow(1.8, 0.7, 0.15), -W * 0.3 + i * W * 0.12, 0.4 + D * 0.46, D * 0.47));
      for (const e of [-1, 1]) { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 12), M.steel); pipe.position.set(e * W * 0.44, 0.6, 0); grp.add(pipe); }
      grp.add(box(W * 0.3, 0.12, D + 0.02, M.haz, 0, 0.46, 0));
    } else if (p.kind === 'xformer') {      // a transformer: a finned box, insulators on top, a warning plate
      grp.add(box(W, p.h, D, M.blue, 0, p.h / 2, 0));
      for (let i = 0; i < 7; i++) grp.add(box(0.02, p.h * 0.8, D + 0.16, M.steel, -W / 2 + 0.1 + i * (W - 0.2) / 6, p.h * 0.45, 0));
      for (const x of [-0.35, 0, 0.35]) { const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.34, 10), M.labWhite); ins.position.set(x * W, p.h + 0.17, 0); grp.add(ins); }
      grp.add(box(0.5, 0.3, 0.02, M.haz, 0, p.h * 0.6, D / 2 + 0.09));
    }
    return grp;
  },
  // The long ways dressed: so that they are not dead corridors.
  _dress(g) {
    const P = this.k.plan, M = this.M, T = P.byId['B-tunnel'], C = P.byId['B-conc'], W = P.byId['B-way'];
    const tray = [], pipesR = [], pipesB = [], brackets = [], cables = [];
    const run = (a0, a1, along, wall, y, inward) => {      // a cable tray along a wall, from a0 to a1 (along x or z), at height y
      const Ln = a1 - a0, mid = (a0 + a1) / 2, ax = along === 'x';
      const at = (u, o) => ax ? [u, wall + inward * o] : [wall + inward * o, u];
      const [cx, cz] = at(mid, 0.16);
      tray.push(ax ? new THREE.BoxGeometry(Ln, 0.04, 0.3).translate(cx, y, cz) : new THREE.BoxGeometry(0.3, 0.04, Ln).translate(cx, y, cz));
      for (const o of [0.08, 0.16, 0.24]) { const [x, z] = at(mid, o); const c = new THREE.CylinderGeometry(0.022, 0.022, Ln, 6); if (ax) c.rotateZ(Math.PI / 2); else c.rotateX(Math.PI / 2); c.translate(x, y + 0.045, z); cables.push(c); }
      for (let u = a0 + 0.5; u < a1; u += 3) { const [x, z] = at(u, 0.16); brackets.push(ax ? new THREE.BoxGeometry(0.05, 0.3, 0.32).translate(x, y + 0.12, z) : new THREE.BoxGeometry(0.32, 0.3, 0.05).translate(x, y + 0.12, z)); }
    };
    const pipe = (a0, a1, along, wall, y, inward, r, list) => {
      const Ln = a1 - a0, mid = (a0 + a1) / 2, ax = along === 'x', c = new THREE.CylinderGeometry(r, r, Ln, 10);
      if (ax) c.rotateZ(Math.PI / 2); else c.rotateX(Math.PI / 2);
      c.translate(ax ? mid : wall + inward * (r + 0.08), y, ax ? wall + inward * (r + 0.08) : mid); list.push(c);
      for (let u = a0 + 1; u < a1; u += 2.5) brackets.push(ax ? new THREE.BoxGeometry(0.04, 0.04, r * 2 + 0.16).translate(u, y, wall + inward * (r * 2 + 0.16) / 2) : new THREE.BoxGeometry(r * 2 + 0.16, 0.04, 0.04).translate(wall + inward * (r * 2 + 0.16) / 2, y, u));
    };
    if (T) { run(T.x0 + 1, T.x1 - 1, 'x', T.z0, T.y + 3.3, 1); pipe(T.x0 + 1, T.x1 - 1, 'x', T.z1, T.y + 4.15, -1, 0.08, pipesR); pipe(T.x0 + 1, T.x1 - 1, 'x', T.z1, T.y + 3.85, -1, 0.05, pipesB); }
    if (C) { run(C.x0 + 1, C.x1 - 1, 'x', C.z1, C.y + 3.7, -1); pipe(C.x0 + 1, C.x1 - 1, 'x', C.z1, C.y + 4.5, -1, 0.1, pipesR); }
    if (W) { run(W.z0 + 1, W.z1 - 1, 'z', W.x1, W.y + 3.7, -1); pipe(W.z0 + 1, W.z1 - 1, 'z', W.x0, W.y + 4.4, 1, 0.08, pipesB); }
    g.add(new THREE.Mesh(L.merge(tray), M.steel), new THREE.Mesh(L.merge(cables), M.dark), new THREE.Mesh(L.merge(brackets), M.dark));
    g.add(new THREE.Mesh(L.merge(pipesR), std(0xa8321e, 0.4, { metalness: 0.4, roughness: 0.5 })), new THREE.Mesh(L.merge(pipesB), M.blue));
    // signs, stencilled on the walls: an atlas, one quad each
    const sm = new THREE.MeshStandardMaterial({ map: L.signTex(), transparent: true, depthWrite: false, roughness: 0.9, emissive: 0xffffff, emissiveMap: L.signTex(), emissiveIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const quads = [];
    const sign = (i, x, y, z, nx, nz, w = 1.4) => { const q = new THREE.PlaneGeometry(w, w * 96 / 256); const [u0, v0, u1, v1] = L.signCell(i), uv = q.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0); q.rotateY(Math.atan2(nx, nz)); q.translate(x, y, z); quads.push(q); };
    if (T) for (let x = T.x0 + 8, n = 0; x < T.x1 - 4; x += 20, n++) { sign(n % 3 === 0 ? 0 : n % 3 === 1 ? 2 : 1, x, T.y + 1.9, T.z0 + 0.012, 0, 1); if (n < 4) sign(8 + n, x + 4, T.y + 1.2, T.z1 - 0.012, 0, -1, 0.7); }
    if (C) for (let x = C.x0 + 6, n = 0; x < C.x1 - 6; x += 24, n++) sign(n % 2 ? 2 : 5, x, C.y + 2.2, C.z0 + 0.012, 0, 1);
    if (W) for (let z = W.z0 + 6, n = 0; z < W.z1 - 6; z += 18, n++) sign(n % 2 ? 2 : 6, W.x0 + 0.012, W.y + 2.2, z, 1, 0);
    if (quads.length) { const m = new THREE.Mesh(L.merge(quads), sm); m.renderOrder = 3; this.root.add(m); }
    // grates down the middle, and puddles where the roof drips
    const gr = [], pd = [];
    const flat = (list, x, z, y, w, d) => { const q = new THREE.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); q.translate(x, y, z); list.push(q); };
    if (T) { for (let x = T.x0 + 6; x < T.x1 - 3; x += 14) flat(gr, x, (T.z0 + T.z1) / 2, T.y + 0.006, 0.9, 0.32); for (const x of [128, 182, 204, 248, 266, 290]) flat(pd, x, T.z0 + 1.2 + ((x * 7) % 20) / 10, T.y + 0.005, 1.3 + (x % 5) * 0.2, 0.7 + (x % 3) * 0.2); }
    if (W) for (let z = W.z0 + 5; z < W.z1 - 3; z += 12) flat(gr, (W.x0 + W.x1) / 2, z, W.y + 0.006, 0.32, 0.9);
    const decal = (list, mat) => { if (!list.length) return; const m = new THREE.Mesh(L.merge(list), mat); m.renderOrder = 2; this.root.add(m); };
    decal(gr, new THREE.MeshStandardMaterial({ map: L.grateTex(), roughness: 0.5, metalness: 0.5, emissive: 0xffffff, emissiveMap: L.grateTex(), emissiveIntensity: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    decal(pd, new THREE.MeshStandardMaterial({ color: 0x07090c, roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    // two windows onto lit rooms in the tunnel's south wall, and a fan in its north wall
    if (T) {
      for (const [x, n] of [[205, 0], [278, 1]]) {
        const frame = new THREE.Group(); frame.position.set(x, T.y + 1.9, T.z1 - 0.02); frame.rotation.y = Math.PI;
        frame.add(box(2.2, 0.12, 0.08, M.dark, 0, 0.66, 0), box(2.2, 0.12, 0.08, M.dark, 0, -0.66, 0), box(0.12, 1.44, 0.08, M.dark, -1.04, 0, 0), box(0.12, 1.44, 0.08, M.dark, 1.04, 0, 0), box(0.05, 1.3, 0.05, M.dark, 0, 0, 0.02));
        const room = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.25), new THREE.MeshBasicMaterial({ map: L.roomTex(n), color: new THREE.Color(0.85, 0.85, 0.85) })); room.position.z = -0.01; frame.add(room);
        g.add(frame);
      }
      const fan = new THREE.Group(); fan.position.set(246, T.y + 2.6, T.z0 + 0.06);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 8, 32), M.steel); fan.add(ring);
      fan.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.32, 0.12) })));
      const blades = new THREE.Group(); blades.position.z = 0.05; fan.add(blades);
      // (each blade pitched about its own length, so it stays in the fan's plane between the backing and the guard: pitched
      // about the wall's upright after being turned round the hub, the blades out to the sides swung a quarter of a metre
      // out through the guard and back through the wall. The owner, 2026-12-09: "fan blade all messed up".)
      const bladeG = new THREE.BoxGeometry(0.22, 0.74, 0.02).rotateY(0.3).translate(0, 0.44, 0);
      for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(bladeG, M.dark); b.rotation.z = i / 5 * TAU; blades.add(b); }
      blades.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12).rotateX(Math.PI / 2), M.steel));
      for (let i = -3; i <= 3; i++) fan.add(box(2 * Math.sqrt(0.85 * 0.85 - (i * 0.22) ** 2), 0.02, 0.02, M.steel, 0, i * 0.22, 0.1));      // its guard (each bar to the ring)
      this.root.add(fan); this.fanBlades = blades;
    }
  },
  _breakable(b) {
    if (b.stack) { this._crateStack(b.stack); return null; }      // (a column of a stack: drawn with the stack, below)
    const o = b.o, M = this.M, g = this.root, grp = new THREE.Group();
    const cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2, W = o.z1 - o.z0, D = o.x1 - o.x0, alongX = D < W;      // (its long side across the way)
    grp.position.set(cx, o.y0, cz); if (!alongX) grp.rotation.y = Math.PI / 2;
    const Ln = alongX ? W : D;
    if (b.kind === 'arm') {
      const a = L.armGeos(Ln);
      grp.add(new THREE.Mesh(a.post, M.yel), new THREE.Mesh(a.arm, M.armM), new THREE.Mesh(a.weight, M.dark));
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.2, 0.08) })); lamp.position.copy(a.tip); grp.add(lamp); b.lamp = lamp;
      grp.add(box(0.2, 0.12, 0.04, M.haz, 0.14, 0.62, -Ln / 2 - 0.13));
    } else if (b.kind === 'crates') {
      const n = Math.max(1, Math.round(Ln / 0.62)), cores = [], bats = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { if ((i + j) % 3 === 2 && j) continue; const s = j ? 0.46 : 0.52, q = L.crateGeos(s, (i % 2 ? 0.05 : -0.05), j * 0.52, -Ln / 2 + 0.3 + i * (Ln - 0.6) / Math.max(1, n - 1), (i * 0.37) % 0.3 - 0.15); cores.push(q.core); bats.push(q.battens); }
      grp.add(new THREE.Mesh(L.merge(cores), M.crateM), new THREE.Mesh(L.merge(bats), M.batten));
    } else if (b.kind === 'curtain') {
      const m = new THREE.MeshStandardMaterial({ color: 0xa8c8d4, transparent: true, opacity: 0.55, roughness: 0.25, side: THREE.DoubleSide, emissive: 0x2a3a40, emissiveIntensity: 0.7, depthWrite: false });
      b.strips = [];
      for (let i = 0; i < Math.floor(Ln / 0.2); i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 3.0), m); s.geometry.translate(0, -1.5, 0); s.position.set(0, 3.15, -Ln / 2 + 0.1 + i * 0.2); s.rotation.y = Math.PI / 2; grp.add(s); b.strips.push({ s, a: 0, v: 0, ph: i * 0.7 }); }
      grp.add(box(0.1, 0.1, Ln, M.steel, 0, 3.17, 0), box(0.12, 0.06, Ln, M.haz, 0, 3.24, 0));
    } else if (b.kind === 'cones') {
      const m = std(0xff6a1a, 0.5), w = M.white;
      b.parts = [];
      for (let i = 0; i < 4; i++) { const c = new THREE.Group(); c.add(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 14), m)); c.children[0].position.y = 0.17; c.add(box(0.26, 0.03, 0.26, m, 0, 0.015, 0)); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.075, 0.06, 14), w); band.position.y = 0.17; c.add(band); c.position.set((i % 2) * 0.25 - 0.12, 0, -Ln / 2 + Ln * (i + 0.5) / 4); grp.add(c); b.parts.push({ m: c, v: new THREE.Vector3(), w: 0, gone: false }); }
    }
    g.add(grp); return grp;
  },
  // A wall or stack of crates (src/baserunplan.js crates()), drawn whole: one instanced crate, two tiers along its long side,
  // the odd top one missing. Each crate belongs to the column it stands in, and goes when its column is hit (_crateFly).
  _crateStack(S) {
    if (S.grp) return;
    const M = this.M, alongZ = S.x1 - S.x0 < S.z1 - S.z0, Ln = alongZ ? S.z1 - S.z0 : S.x1 - S.x0, n = S.n, U = this._crateUnit();
    const list = S.list = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      if ((i + j) % 3 === 2 && j) continue;
      const s = j ? 0.46 : 0.52, m = new THREE.Matrix4().compose(new THREE.Vector3(i % 2 ? 0.05 : -0.05, j * 0.52 + s / 2, -Ln / 2 + 0.3 + i * (Ln - 0.6) / Math.max(1, n - 1)),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 0.37) % 0.3 - 0.15), new THREE.Vector3().setScalar(s / 0.5));
      list.push({ ci: i, s, top: !!j, m, off: false });
    }
    const grp = S.grp = new THREE.Group(); grp.position.set((S.x0 + S.x1) / 2, S.y, (S.z0 + S.z1) / 2); if (!alongZ) grp.rotation.y = Math.PI / 2;
    S.core = new THREE.InstancedMesh(U.core, M.crateM, list.length); S.bat = new THREE.InstancedMesh(U.battens, M.batten, list.length);
    list.forEach((c, i) => { S.core.setMatrixAt(i, c.m); S.bat.setMatrixAt(i, c.m); });
    for (const q of [S.core, S.bat]) { q.computeBoundingBox(); q.computeBoundingSphere(); grp.add(q); }
    const cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
    S.room = (this.k.plan.rooms || []).find(r => /^B-/.test(r.id) && cx > r.x0 && cx < r.x1 && cz > r.z0 && cz < r.z1 && Math.abs(r.y - S.y) < 1.5) || null;
    this.root.add(grp);
  },
  _crateUnit() {
    return this._cu || (this._cu = L.crateGeos(0.5, 0, -0.25, 0));      // (a crate of 0.5, about its middle)
  },
  // The crates that have come off: whole crates, thrown the way they were hit, tumbling, then lying where they land; run into
  // one lying there and it goes again. One instanced crate for all of them, a pool: the oldest is taken when it is full.
  _flyers() {
    if (this.fly) return this.fly;
    const U = this._crateUnit(), N = 40, F = this.fly = { N, list: [], core: new THREE.InstancedMesh(U.core, this.M.crateM, N), bat: new THREE.InstancedMesh(U.battens, this.M.batten, N), dirty: true };
    const Z = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < N; i++) { F.core.setMatrixAt(i, Z); F.bat.setMatrixAt(i, Z); F.list.push({ on: false, p: new THREE.Vector3(), q: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), s: 0.5, floor: 0, rest: false, t0: 0, room: null }); }
    for (const q of [F.core, F.bat]) { q.frustumCulled = false; q.userData.moves = true; this.root.add(q); }
    F.core.userData.moves = F.bat.userData.moves = true;
    return F;
  },
  _crateFly(b, k, loud) {
    const S = b.stack; if (!S || !S.grp) return;
    const F = this._flyers(), W = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), sc = new THREE.Vector3(), v = loud && k.v && k.v.vel;
    S.grp.updateMatrixWorld(true);
    S.list.forEach((c, i) => {
      if (c.ci !== b.ci || c.off) return;
      c.off = true; S.core.setMatrixAt(i, Z); S.bat.setMatrixAt(i, Z);
      W.multiplyMatrices(S.grp.matrixWorld, c.m);
      const f = F.list.find(q => !q.on) || F.list.reduce((a, q) => (q.t0 < a.t0 ? q : a));
      W.decompose(f.p, f.q, sc);
      // (now and then one bursts: planks, like the old wall, and nothing left to lie there)
      if (Math.random() < (c.top ? 0.3 : 0.15)) { for (let j = 0; j < 7; j++) this._debrisAt(f.p.x + (Math.random() - 0.5) * 0.4, f.p.y + (Math.random() - 0.5) * 0.4, f.p.z + (Math.random() - 0.5) * 0.4, 'crates', j % 3 ? this.M.crateM : this.M.batten); return; }
      f.on = true; f.rest = false; f.s = c.s; f.floor = S.y; f.room = S.room; f.t0 = this.t;
      const up = (c.top ? 2.2 : 1.2) + Math.random() * 1.6, spread = 1.4;
      if (v) f.v.set(v.x * (0.55 + Math.random() * 0.3) + (Math.random() - 0.5) * spread, up, v.z * (0.55 + Math.random() * 0.3) + (Math.random() - 0.5) * spread);
      else f.v.set((Math.random() - 0.5) * 3, up * 0.8, (Math.random() - 0.5) * 3);
      f.w.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 9);
    });
    S.core.instanceMatrix.needsUpdate = S.bat.instanceMatrix.needsUpdate = true;
    F.dirty = true;
  },
  _tickFlyers(dt, k) {
    const F = this.fly; if (!F) return;
    const p = k.pos, vv = k.v && k.v.vel, sp = vv ? Math.hypot(vv.x, vv.z) : 0, Q = this._fq || (this._fq = new THREE.Quaternion()), A = this._fa || (this._fa = new THREE.Vector3()), M4 = this._fm || (this._fm = new THREE.Matrix4()), S3 = this._fs || (this._fs = new THREE.Vector3());
    F.list.forEach((f, i) => {
      if (!f.on) return;
      const h = f.s / 2;
      // (run into one lying there: it is knocked aside, off the toy's line and a little on, not pushed on ahead of it: pushed
      // ahead, the toy caught it up again and again and drove a train of crates down the hall)
      const dx = f.p.x - p.x, dz = f.p.z - p.z, dd = Math.hypot(dx, dz);
      if ((f.rest || this.t - f.t0 > 0.5) && sp > 1.5 && Math.abs(p.y - f.floor) < 0.7 && dd < h + 0.3) {
        const ux = vv.x / sp, uz = vv.z / sp, side = (dx * -uz + dz * ux) >= 0 ? 1 : -1, ax = -uz * side, az = ux * side;
        f.rest = false; f.t0 = this.t; f.v.set(vv.x * 0.3 + ax * (2 + sp * 0.25), 1 + Math.random(), vv.z * 0.3 + az * (2 + sp * 0.25)); f.w.set((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 7);
        k.synth.noise(0.08, { vol: 0.03, lp: 700 });
      }
      if (f.rest) return;
      f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt);
      const wl = f.w.length(); if (wl > 1e-4) { Q.setFromAxisAngle(A.copy(f.w).divideScalar(wl), wl * dt); f.q.premultiply(Q); }
      const r = f.room; if (r) for (const [ax, a0, a1] of [['x', r.x0, r.x1], ['z', r.z0, r.z1]]) {      // (the room's walls: back off them)
        if (f.p[ax] < a0 + h) { f.p[ax] = a0 + h; f.v[ax] = Math.abs(f.v[ax]) * 0.3; } else if (f.p[ax] > a1 - h) { f.p[ax] = a1 - h; f.v[ax] = -Math.abs(f.v[ax]) * 0.3; }
      }
      if (f.p.y < f.floor + h) {      // (on the floor: bounces, slides, and settles flat on a face, turned whichever way it landed)
        f.p.y = f.floor + h; f.v.y = Math.abs(f.v.y) * 0.22; f.v.x *= 0.55; f.v.z *= 0.55; f.w.multiplyScalar(0.5);
        A.set(1, 0, 0).applyQuaternion(f.q); Q.setFromAxisAngle(S3.set(0, 1, 0), Math.atan2(-A.z, A.x));
        f.q.slerp(Q, Math.min(1, 12 * dt));
        if (f.v.lengthSq() < 0.09) { f.v.set(0, 0, 0); f.w.set(0, 0, 0); f.q.copy(Q); f.rest = true; }
      }
      M4.compose(f.p, f.q, S3.setScalar(f.s / 0.5)); F.core.setMatrixAt(i, M4); F.bat.setMatrixAt(i, M4); F.dirty = true;
    });
    if (F.dirty) { F.core.instanceMatrix.needsUpdate = F.bat.instanceMatrix.needsUpdate = true; F.dirty = false; }
  },
  _robot() {
    const R = L.robotModel(this.M); R.group.visible = false; this.root.add(R.group);
    return { grp: R.group, body: R.body, eye: R.eye, siren: R.siren, sirenFan: R.sirenFan, on: false, p: { x: 0, y: 0, z: 0 }, yaw: 0, s: 0, stun: 0, zone: '', speed: 0, home: null, ph: Math.random() * 10 };
  },
  _giant() {
    const Ld = this.R.loader, Mo = L.loaderModel(this.M), grp = Mo.group, body = Mo.body;
    grp.position.set(Ld.home.x, Ld.home.y, Ld.home.z); grp.rotation.y = 0;      // facing east, down its lane at the shutter (the model's forward is its +x: turned a quarter, as it was, it faced the north wall and drove down its lane sideways)
    this.root.add(grp);
    const solid = { x0: Ld.home.x - 1.3, x1: Ld.home.x + 1.3, z0: Ld.home.z - 1.3, z1: Ld.home.z + 1.3, y0: Ld.home.y, y1: Ld.home.y + 3.4, gate: { off: !!this.st.giant }, run: true };
    this.k.plan.obstacles.push(solid);
    const G = { grp, body, forks: Mo.forks, eyes: Mo.eyes, beacon: Mo.beacon, exhaust: Mo.exhaust, p: { x: Ld.home.x, y: Ld.home.y, z: Ld.home.z }, yaw: 0, mode: 'rev', v: 0, wait: 0, dir: 1, t: 0, stun: 0, fall: 0, state: this.st.giant ? 'down' : 'asleep', solid };
    G.eye = { material: { color: new THREE.Color() } };      // (the old single eye: kept as a stand-in so nothing that sets it breaks)
    if (G.state === 'down') this._loaderRest(G);
    return G;
  },

  // ---------------------------------------------------------------- per frame
  update(dt, k) {
    if (!this.R) return;
    const G = k.G, p = k.pos, cam = G.camera ? G.camera.position : p;
    const deep = cam.y < -6 && cam.x > 100 && cam.x < 470 && cam.z > 40 && cam.z < 160;
    if (!this.built) { if (!(p.y < -6 && p.x > 100 && G.finale && G.finale.doorOpen)) return; this._build(); }
    this.root.visible = deep;
    if (deep) this._zones(cam); else if (this.off) this.off.length = 0;
    G.runOff = this.off;
    this.t += dt; this.quiet = Math.max(0, (this.quiet || 0) - dt);
    const id = G.roomId || '', inRun = /^B-(tunnel|check|conc|labA|power|way)$/.test(id), armed = this._armed();
    if (this.fanBlades && this.root.visible) this.fanBlades.rotation.z += dt * (G.set && G.set.reduce ? 1.5 : 6);
    // the alarm
    // (anywhere on the run past the tunnel's first few metres: a reload, or a way in some other way, finds it still on)
    if (armed && !this.alarm && inRun && !k.G.held && (id !== 'B-tunnel' || p.x > this.R.route[1].x)) this._alarmOn();
    if (armed && id === this.R.ctrl) { this._alarmOff(true); return; }
    if (this.alarm && !armed) this._alarmOff(false);
    if (this.reveal) this._tickReveal(dt, k);
    if (this.grab) this._tickGrab(dt, k);
    if (this.zapping) this._tickZap(dt, k);
    this._warn(dt, k, inRun);
    if (!armed && !this.alarm) { this._tickShared(dt, k); return; }
    // where along the run the toy is
    this.toyS = inRun ? this._sAt(p.x, p.z) : this.toyS;
    this._checkpoints(k, id);
    if (!this.zapping) this._spawns(k, id, dt);
    this._tickShared(dt, k);
    this._tickChasers(dt, k, inRun);
    this._tickGiant(dt, k);
    this._tickShutters(dt, k);
    this._tickBreakers(k);
    this._tickBeacons(dt);
    this._tickHall(dt, k);
    if (this.alarm) this._klaxon(dt, k);
    // how hot it is, for the score
    // (one just knocked out: a quiet moment, whatever else is about)
    const hot = !(this.quiet > 0) && this.chasers.some(c => c.on && !c.down && !(c.stun > 0) && Math.hypot(c.p.x - p.x, c.p.z - p.z) < 14) || (this.giant && this.giant.state === 'awake');
    if (this.alarm && G.soundtrack && hot !== this.hot) G.soundtrack.action('lockdown', hot ? 2 : 1);
    this.hot = hot;
  },
  // Only what is in the camera's half of the run is drawn: the tunnel's things from the tunnel, the base's from the base, and
  // either side's within reach of the door between them (the checkpoint, through its door at x 299.6). From one end of the
  // tunnel every crate, curtain and cone of the base was drawn behind the walls, twice (the floor's reflection). Whatever
  // moves (the robots, the loader, flying pieces) and the long merged parts are always drawn. The list is only a list: the
  // frame's two drawings leave them out and put them straight back (src/seal.js), so nothing here fights the run's own
  // showing and hiding of a crate that has been smashed.
  _zones(cam) {
    const Z = this._zb || (this._zb = new Map()), off = this.off || (this.off = []), tunnel = cam.x < 300, DOOR = 299.6, REACH = 14, FAR = 100;
    off.length = 0;
    for (const c of this.root.children) {
      let z = Z.get(c);
      if (!z) { const b = new THREE.Box3().setFromObject(c); z = { x0: b.min.x, x1: b.max.x, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, small: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 6, px: c.position.x, pz: c.position.z, ok: !c.userData.moves && !b.isEmpty() && isFinite(b.min.x + b.max.x) && b.max.x - b.min.x < 60 }; Z.set(c, z); }      // (moves: its parts go about inside it, src/baserooms.js)
      if (z.ok && (c.position.x !== z.px || c.position.z !== z.pz)) z.ok = false;      // (it moves: always drawn from now on)
      if (z.ok && (!(tunnel ? z.x0 < DOOR + REACH : z.x1 > DOOR - REACH) || (z.small && Math.hypot(z.cx - cam.x, z.cz - cam.z) > FAR))) off.push(c);      // (and a small thing a hundred metres off down the tunnel: a few pixels)
    }
  },
  _tickShared(dt, k) {
    if (this.rooms && this.root.visible) { const t0 = performance.now(); this.rooms.tick(dt); this.roomsMs = (this.roomsMs || 0) * 0.95 + (performance.now() - t0) * 0.05; }      // (its cost, kept: the FPS panel's)
    this._tickPuffs(dt); this._tickShake(dt, k);
    this._tickDebris(dt);
    this._tickBreakables(dt, k);
    this._tickFlyers(dt, k);
  },
  _alarmOn() {
    const k = this.k; this.alarm = true; this.hot = false;
    // (no words: the sirens and the beacons say it, and the robots each come with their own cut, _reveal: SECURITY ROBOTS)
    this.alarmT = this.t;
    if (k.G.soundtrack) k.G.soundtrack.action('lockdown', 1);
    if (k.G.tm && k.G.tm.event) k.G.tm.event('lockdown', null, {});
  },
  _alarmOff(done) {
    const k = this.k, was = this.alarm; this.alarm = false;
    for (const c of this.chasers) { c.on = false; c.down = 0; c.dazed = false; c.grp.visible = false; if (c.rum) c.rum.set(0, 0.1); }
    if (this.beacons) for (const b of this.beacons) b.beamM.opacity = 0;
    if (done && !this.st.done) { this.st.done = true; this._store(); }      // (no "The alarm stops.": it is heard, and the beacons go dark. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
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
    if (id === 'B-conc') set('lab');
    if (st.giant && id === 'B-conc' && k.pos.x > this.R.loader.s1x + 1) set('crates');
    const pc = C[idx('power')]; if (pc && ((id === 'B-conc' && k.pos.x > pc.x - 1) || id === 'B-power')) set('power');
    if (id === 'B-way') set('way');
  },
  // Who comes, and where (the header: five on a clean run, never more than two after the toy at once, each shown coming).
  // Never in the middle of a cut, a grab or a catch; and a room already passed does not send its robots again (_clearChase).
  _spawns(k, id, dt) {
    if (!this.alarm || this.reveal || this.lcut || k.G.held || k.G.cutscene || this.beat) return;
    if (this.grace > 0) { this.grace -= dt; return; }
    const p = k.pos, chasing = this.chasers.filter(c => c.on && !c.down && !c.guard).length;
    const once = (key, n, fn) => { if (this.spawned.has(key) || chasing + n > 2) return; this.spawned.add(key); fn(); };
    if (id === 'B-tunnel' && p.x > this.R.route[1].x) once('t-pair', 2, () => this._reveal(k, 'tunnel', 2));
    if ((id === 'B-check' || id === 'B-conc') && !this.st.giant && this.giant && this.giant.state === 'asleep') once('c-guard', 0, () => this._guard());
    // (the generator hall and the service way send none: the header)
  },
  _spawn(zone, s, dir = 1, lat = 0, at = null) {
    const c = this.chasers.find(q => !q.on); if (!c) return null;
    const P = this.k.G.vehicle && this.k.G.vehicle.spec, top = 12 * (P ? P.top || 1 : 1) * (this.k.G.vehicle && this.k.G.vehicle.gentle ? 0.72 : 1);
    Object.assign(c, { on: true, guard: false, lure: null, zone, s: Math.max(0, s), stun: 0, speed: top * 0.62, top, dir, lat, side: 1, relax: 0, close: false, told: false, down: 0, dazed: false, reveal: null, roam: null });
    if (at) { c.p.x = at.x; c.p.z = at.z; c.p.y = at.y; c.yaw = at.yaw != null ? at.yaw : 0; c.s = this._sAt(c.p.x, c.p.z); } else { const q = this._at(c.s, {}); c.p.x = q.x; c.p.z = q.z; c.p.y = q.y; c.yaw = dir < 0 ? q.h + Math.PI : q.h; }
    c.grp.visible = true; c.body.rotation.set(0, 0, 0); this._place(c);
    this.met = (this.met || 0) + 1;
    return c;
  },
  // The one at the loader's shutter: in its lane, facing the way you come, where you see it from the concourse's door. It
  // never moves: the loader flattens it.
  _guard() {
    const L = this.R.loader, c = this._spawn('conc', 0, 1, 0, { x: L.s1x - 2.6, z: L.home.z, y: L.home.y, yaw: -Math.PI / 2 }); if (!c) return;
    c.guard = true; c.sirenFan.visible = false;
  },
  // Is (x, z) in one of a zone's rooms?
  _inZone(zone, x, z, y) {
    const P = this.k.plan;
    for (const id of ZONES[zone] || []) { const r = P.byId[id]; if (r && x > r.x0 + 0.25 && x < r.x1 - 0.25 && z > r.z0 + 0.25 && z < r.z1 - 0.25 && Math.abs(y - r.y) < 1.5) return true; }
    return false;
  },

  // ---------------------------------------------------------------- the chase
  _tickChasers(dt, k, inRun) {
    const p = k.pos, G = k.G, lim = this._limit(), q = this._q || (this._q = {}), v = G.vehicle;
    // the toy's speed, and whether it has stopped (a crash, a stall): then, and only then, they close in to catch it
    const vs = v ? Math.hypot(v.vel.x, v.vel.z) : 0;
    this.slowT = vs < SLOW && !G.held ? (this.slowT || 0) + dt : 0;
    this.free = Math.max(0, (this.free || 0) - dt);
    const stopped = this.slowT > SLOW_T && !this.beat && !(this.hidden > this.t);      // (hidden: under the stores' box, src/baserooms.js)
    const yaw = v ? v.yaw : 0, hx = Math.sin(yaw), hz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const ok = (x, z, c) => this._inZone(c.zone, x, z, p.y) && this._room(x, z, c.p.y);
    for (const c of this.chasers) {
      if (!c.on || c.reveal) continue;
      if (this.grab && this.grab.c === c) continue;      // (holding the toy: _tickGrab has it)
      if (this.zapping && this.zapping.c === c) continue;      // (zapping it: _tickZap has it)
      if (c.down) { this._tickDown(c, dt); continue; }
      if (c.stun > 0) {
        c.stun = Math.max(0, c.stun - dt); const st = c.stun; if (!st) c.dazed = false;
        c.body.rotation.z = st > 1 ? -0.32 : -0.32 * Math.max(0, st);        // slumped forward, then up again
        c.body.rotation.x = st > 1 ? Math.sin(this.t * 22 + c.ph) * 0.04 : 0;      // shaking with it
        c.eye.material.color.setRGB(st > 0.6 ? 0.1 : 2.6, 0.08, 0.05); c.sirenFan.visible = false; c.siren.material.color.setRGB(0.3, 0.04, 0.03);
        if (st > 0.5 && Math.random() < dt * 10) this._spark(c.p.x, c.p.y + 0.7, c.p.z, 1);
        if (st > 0.8 && Math.random() < dt * 4) this._puff(c.p.x, c.p.y + 0.8, c.p.z, 0.35, 0x3a3a3c);
        this._place(c); continue;
      }
      c.body.rotation.x = 0;
      c.eye.material.color.setRGB(2.6, 0.15, 0.08); c.eye.position.z = Math.sin(this.t * 4 + c.ph) * 0.13;      // the sensor sweeping
      if (c.guard) { this._place(c); continue; }      // (the loader's guard: stands in its lane, looking your way, until it is flattened)
      if (c.lure && c.lure.until > this.t) { this._step(c, c.lure.x, c.lure.z, c.top * 0.7, dt, 2); continue; } else c.lure = null;      // (gone to see what is ringing: the crew quarters' clock, src/baserooms.js)
      { const calm = G.set && G.set.reduce; c.sirenFan.visible = !calm; c.sirenFan.rotation.y += dt * 7; const f = calm ? 1 : (Math.sin(this.t * 14 + c.ph) > 0 ? 1 : 0.35); c.siren.material.color.setRGB(2.4 * f, 0.15 * f, 0.08 * f); }
      if (this.zapping) {      // (one is zapping the toy: the rest back off out of the picture, as a museum robot goes back to its beat, and wait)
        const z = this.zapping, dx = c.p.x - z.x, dz = c.p.z - z.z, d = Math.hypot(dx, dz);
        if (d < 7 && d > 1e-3) this._step(c, z.x + dx / d * 7.5, z.z + dz / d * 7.5, 4, dt); else this._place(c);
        continue;
      }
      if (this.beat) { this._place(c); continue; }      // (the loader's cut: everything holds)
      // the toy gone out of its rooms: it stops at the edge of them, its siren winding down, and waits
      if (!this._inZone(c.zone, p.x, p.z, p.y)) { c.sirenFan.visible = false; c.siren.material.color.setRGB(0.4, 0.05, 0.03); this._place(c); continue; }
      const d = Math.hypot(p.x - c.p.x, p.z - c.p.z);
      // where it wants to be: beside the toy, a metre back, on its own side (in the picture); else the other side if that is
      // free; else behind, along the run. A stopped toy: at it.
      let tx, tz, sp, side = false;
      if (stopped) { tx = p.x; tz = p.z; sp = CLOSE_IN; }
      else {
        const at = sd => [p.x - hx * BACK + rx * sd * SIDE, p.z - hz * BACK + rz * sd * SIDE];
        let [fx, fz] = at(c.side);
        if (ok(fx, fz, c)) side = true;
        else { const [ox, oz] = at(-c.side); if (ok(ox, oz, c) && !this.chasers.some(o => o !== c && o.on && !o.down && !o.guard && o.side === -c.side)) { c.side = -c.side; fx = ox; fz = oz; side = true; } }
        if (!side) { fx = p.x - hx * GAP; fz = p.z - hz * GAP; }
        tx = fx; tz = fz;
        const dd = Math.hypot(tx - c.p.x, tz - c.p.z);
        sp = Math.min(c.top * 1.3, vs + 0.6 + dd * 3);      // (as quick as it needs to be to keep its place)
      }
      const route = c.zone === 'tunnel' || c.zone === 'way';
      if (!route || this._clear(c.p, { x: tx, z: tz })) this._step(c, tx, tz, sp, dt);
      else if (inRun) {      // (something solid between: round it, along the run, up to where the toy is)
        const want = Math.min(lim, (this.toyS || 0) - (stopped ? 0 : 1)), dir = Math.sign(want - c.s) || 1;
        c.s += dir * Math.min(Math.abs(want - c.s), sp * dt);
        this._at(c.s + dir * 1.5, q); this._step(c, q.x, q.z, sp, dt);
      }
      // through anything breakable in its way
      for (const b of this.R.breakables) if (!b.o.gate.off && !b.soft && c.p.x > b.o.x0 - 0.5 && c.p.x < b.o.x1 + 0.5 && c.p.z > b.o.z0 - 0.5 && c.p.z < b.o.z1 + 0.5) this._break(b, k, false);
      if (stopped && d < CATCH && Math.abs(p.y - c.p.y) < 0.8 && !G.held && !(this.free > 0) && G.state === 'play') { this._grabbed(c, k); return; }
    }
    // never two in one place: a pack is seen as a pack. (They no longer knock each other out: only what the player does, the
    // redesign of 2026-12-07.)
    if (this.zapping) return;      // (nobody is moving)
    const C = this.chasers;
    for (let i = 0; i < C.length; i++) { const a = C[i]; if (!a.on || a.reveal || a.down || a.guard) continue; for (let j = i + 1; j < C.length; j++) { const b = C[j]; if (!b.on || b.reveal || b.down || b.guard || Math.abs(a.p.y - b.p.y) > 1) continue;
      const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz); if (d >= 0.9) continue;
      const ux = d > 1e-3 ? dx / d : Math.cos(i + j), uz = d > 1e-3 ? dz / d : Math.sin(i + j), m = (0.9 - d) / 2;
      a.p.x -= ux * m; a.p.z -= uz * m; b.p.x += ux * m; b.p.z += uz * m; this._place(a); this._place(b); } }
  },
  // Nothing solid of the run's between a robot and the toy (a barrier, the rubble, the cart, a shutter down): then it may
  // come straight at it; otherwise it keeps to the route, which goes round.
  _clear(a, b) {
    const W = this.walls || (this.walls = this.k.plan.obstacles.filter(o => o.run && !o.brk));
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.3), m = 0.3;
    for (let i = 1; i < n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n; for (const o of W) if ((!o.gate || !o.gate.off) && x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m && o.y0 < a.y + 0.6) return false; }
    return true;
  },
  // Is there room for a robot at (x, z)? Clear of every solid thing down here (the run's and the rooms' own), and of a
  // crate stack that is still standing. (Not a barrier arm or a wall of crates right across the way: those it smashes.)
  _room(x, z, y, m = 0.42) {
    const O = this._nearO || (this._nearO = this.k.plan.obstacles.filter(o => o.y1 > -12.6 && o.y0 < -10.4 && o.x1 > 100 && o.x0 < 470 && o.z1 > 40 && o.z0 < 170 && o !== (this.giant && this.giant.solid) && (!o.brk || o.stack)));
    for (const o of O) if ((!o.gate || !o.gate.off) && o.y0 < y + 0.6 && o.y1 > y + 0.05 && x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m) return false;
    return true;
  },
  // turn: radians a second it may turn (0: as it likes, straight at where it is going); turning, it goes along the way it
  // faces, slower the further it has to come round.
  _step(c, tx, tz, sp, dt, turn = 0) {
    let dx = tx - c.p.x, dz = tz - c.p.z; const d = Math.hypot(dx, dz);
    if (d > 0.05) {
      // feelers: the way it wants, else the nearest way either side that is clear a metre ahead (it went straight and caught
      // on the corners of crates)
      // (no further than where it is going: a toy against a wall is not behind the wall)
      const ux = dx / d, uz = dz / d, f1 = Math.min(0.8, d), f2 = Math.min(0.4, d);
      if (d > 1.2 && (!this._room(c.p.x + ux * f1, c.p.z + uz * f1, c.p.y) || !this._room(c.p.x + ux * f2, c.p.z + uz * f2, c.p.y))) {
        for (const a of [0.45, -0.45, 0.9, -0.9, 1.35, -1.35]) { const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
          if (this._room(c.p.x + vx * f1, c.p.z + vz * f1, c.p.y) && this._room(c.p.x + vx * f2, c.p.z + vz * f2, c.p.y)) { dx = vx * d; dz = vz * d; break; } }
      }
      const want = Math.atan2(dx, dz); let dy = want - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      if (turn > 0) {
        c.yaw += Math.max(-turn * dt, Math.min(turn * dt, dy)); const off = Math.abs(dy), m = Math.min(d, sp * dt * Math.max(0.25, Math.cos(Math.min(off, 1.4))));
        c.p.x += Math.sin(c.yaw) * m; c.p.z += Math.cos(c.yaw) * m;
      } else { const m = Math.min(d, sp * dt); c.p.x += dx / d * m; c.p.z += dz / d * m; c.yaw += dy * Math.min(1, dt * 8); }
    }
    const pp = this._pp || (this._pp = { x: 0, y: 0, z: 0 }); pp.x = c.p.x; pp.y = c.p.y; pp.z = c.p.z;
    try { confine(this.k.plan, pp, 0.36, false, null); } catch { /* fine */ }
    c.p.x = pp.x; c.p.z = pp.z;
    if (!c.roam) c.s = this._sAt(c.p.x, c.p.z);
    this._place(c);
    c.body.position.y = Math.abs(Math.sin(this.t * 18 + c.s)) * 0.012;
  },
  _place(c) { c.grp.position.set(c.p.x, c.p.y, c.p.z); c.grp.rotation.y = c.yaw - Math.PI / 2; },
  // It has the toy: held, and pinned behind it, for GRAB seconds. Steering hard one way and the other SHAKES times shakes it
  // off (_shook); else it is caught (_caught).
  _grabbed(c, k) {
    const G = k.G, v = G.vehicle; if (!v) return;
    G.held = true; v.vel.set(0, 0, 0); if (v.kind === 'car') { v.air = false; v.vy = 0; v.speed = 0; }
    this.grab = { c, t: 0, shakes: 0, last: 0, x: v.pos.x, y: v.pos.y, z: v.pos.z, yaw: v.yaw };
    k.synth.noise(0.12, { vol: 0.05, lp: 2600 }); k.synth.note(220, 0.12, { type: 'square', vol: 0.025 }); k.synth.note(165, 0.3, { type: 'square', vol: 0.025, at: 0.1 });
    // (no words: the toy shudders in its grip and each hard steer rattles it; anyone steering to get away shakes it off)
  },
  _tickGrab(dt, k) {
    const g = this.grab, c = g.c, G = k.G, v = G.vehicle, calm = !!(G.set && G.set.reduce); g.t += dt;
    // pinned where it was caught, the robot on its tail
    v.pos.set(g.x, g.y, g.z); v.vel.set(0, 0, 0); v.yaw = g.yaw;
    const bx = g.x - Math.sin(g.yaw) * 0.62, bz = g.z - Math.cos(g.yaw) * 0.62;
    c.p.x = bx; c.p.z = bz; c.yaw = g.yaw; this._place(c);
    if (!calm) { v.group.rotation.z = Math.sin(g.t * 34) * 0.07 * (1 + g.shakes * 0.5); c.body.rotation.x = Math.sin(g.t * 29) * 0.05; }
    if (v.sync) v.sync(0);
    if (Math.random() < dt * 9) this._spark(g.x, g.y + 0.2, g.z, 1);
    // steered hard one way, then the other
    const inp = G.inp || {}, sv = v.kind === 'drone' ? (inp.roll || inp.yaw || 0) : (inp.steer || 0), sg = Math.abs(sv) > 0.5 ? Math.sign(sv) : 0;
    if (sg && sg !== g.last) { g.last = sg; g.shakes++; k.synth.noise(0.06, { vol: 0.03, lp: 3000 }); if (g.shakes >= SHAKES) return this._shook(k); }
    if (g.t >= GRAB) this._caught(k);
  },
  _shook(k) {
    const g = this.grab, c = g.c, G = k.G, v = G.vehicle; this.grab = null;
    G.held = false; v.group.rotation.z = 0; c.body.rotation.x = 0;
    // flung off behind, dazed, and the others drop back a moment
    c.p.x -= Math.sin(g.yaw) * 1.3; c.p.z -= Math.cos(g.yaw) * 1.3; c.stun = 2.4; c.dazed = true; c.relax = 3; c.close = false; this._place(c);
    for (const q of this.chasers) if (q.on && q !== c) q.relax = Math.max(q.relax || 0, 1.5);
    this._puff(c.p.x, c.p.y + 0.6, c.p.z, 0.5, 0x3a3a3c); for (let i = 0; i < 3; i++) this._spark(c.p.x, c.p.y + 0.6, c.p.z, 2);
    k.synth.noise(0.25, { vol: 0.05, lp: 3500 }); k.synth.note(523, 0.12, { type: 'triangle', vol: 0.03 }); k.synth.note(784, 0.2, { type: 'triangle', vol: 0.03, at: 0.1 });
    this.slowT = 0; this.free = 1.2;      // (a moment free: shaken off one, not straight into the next one's arms)
    k.say('Shaken off!', 0, 1.4, true);
  },
  // Caught: the bolt, and into the bin on Sub-level 9 (src/guards.js zap, the museum's own way of it: one sequence). What
  // was done stays done; the robots go; the alarm comes back on in the tunnel.
  // The owner, 2026-12-07: caught by these, "they don't have the same zap effect that the normal robots have, they should".
  // The bolt, the flash, the sparks and the sound were the museum's already, but nobody saw them: the robot holding the toy
  // stands between it and the chase camera, the bolt went 0.3 m from inside it into the back of the toy, and in the same
  // frame every robot vanished and the camera began to come back in. Now, as a museum robot does, it stands off a reach
  // and fires, and stays there over the toy while it is done: it lets go, comes round beside the toy (AIM seconds), turns
  // to face it and fires from the ends of its arms, the other robots stopped where they are, the alarm still going; only
  // once the dark is up (or the catch is skipped) do they go.
  _caught(k) {
    const G = k.G, g = this.grab, c = g ? g.c : null, v = G.vehicle; this.grab = null;
    if (v) v.group.rotation.z = 0; if (c) c.body.rotation.x = 0;
    if (!c || !v || !(G.robots && G.robots.zap)) { G.held = false; return this._noBin(k); }
    // where it fires from: beside the toy, square to it and a little ahead, so the camera behind the toy sees the robot, the
    // bolt and the toy; the other side if that one is in a wall; failing both, in front of the toy, facing it
    const hx = Math.sin(g.yaw), hz = Math.cos(g.yaw), rx = Math.cos(g.yaw), rz = -Math.sin(g.yaw);
    const ways = [[rx * 0.92 + hx * 0.4, rz * 0.92 + hz * 0.4], [-rx * 0.92 + hx * 0.4, -rz * 0.92 + hz * 0.4], [hx, hz]];
    const a0 = Math.atan2(c.p.x - g.x, c.p.z - g.z), r0 = Math.max(0.5, Math.hypot(c.p.x - g.x, c.p.z - g.z));
    let a1 = null;
    for (const [ux, uz] of ways) {
      const l = Math.hypot(ux, uz), x = g.x + ux / l * STAND, z = g.z + uz / l * STAND, a = Math.atan2(ux, uz);
      const am = a0 + Math.atan2(Math.sin(a - a0), Math.cos(a - a0)) / 2, mx = g.x + Math.sin(am) * (r0 + STAND) / 2, mz = g.z + Math.cos(am) * (r0 + STAND) / 2;      // (and the way round to it)
      if (this._room(x, z, c.p.y) && this._room(mx, mz, c.p.y)) { a1 = a; break; }
    }
    if (a1 == null) a1 = a0;      // (nowhere: it backs off where it is)
    a1 = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));      // (the short way round)
    c.speed = 0; c.close = false;
    this.zapping = { c, t: 0, x: g.x, y: g.y, z: g.z, yaw: g.yaw, a0, a1, r0, fired: false };
    k.synth.note(330, AIM, { type: 'square', vol: 0.015, to: 660 });      // (its motor, coming round)
  },
  _tickZap(dt, k) {
    const z = this.zapping, c = z.c, G = k.G, v = G.vehicle, calm = !!(G.set && G.set.reduce); z.t += dt;
    c.sirenFan.visible = !calm; c.sirenFan.rotation.y += dt * 7; c.siren.material.color.setRGB(2.4, 0.15, 0.08); c.eye.material.color.setRGB(2.6, 0.15, 0.08); c.eye.position.z = 0;
    if (!z.fired) {
      // round to where it fires from, the toy still held where it was caught
      const u = Math.min(1, z.t / AIM), e = u * u * (3 - 2 * u), a = z.a0 + (z.a1 - z.a0) * e, r = z.r0 + (STAND - z.r0) * e;
      c.p.x = z.x + Math.sin(a) * r; c.p.z = z.z + Math.cos(a) * r; c.yaw = Math.atan2(z.x - c.p.x, z.z - c.p.z); this._place(c);
      c.body.position.y = calm ? 0 : Math.abs(Math.sin(this.t * 18)) * 0.012;
      if (v) { v.pos.set(z.x, z.y, z.z); v.vel.set(0, 0, 0); v.yaw = z.yaw; if (v.sync) v.sync(0); }
      if (u < 1) return;
      z.fired = true; z.t = 0;
      const from = new THREE.Vector3(c.p.x + Math.sin(c.yaw) * 0.42, c.p.y + 0.62, c.p.z + Math.cos(c.yaw) * 0.42);      // (its sensor bar, over its arms)
      G.held = false;      // (zap takes it from here, and holds it itself)
      const bin = this._binRoom();
      if (!G.robots.zap(from, { why: 'base', fine: 0, bin: bin.room, face: bin.face })) { this.zapping = null; return this._noBin(k); }
      this.binnedTo = bin.zone;
      return;
    }
    // It stands over the toy while it is zapped (src/guards.js, the sequence's 'zap'), rocked back by its own bolt; when the
    // dark is up, or the catch is skipped, the robots go and the alarm stops.
    const S = G.robots.seq;
    if (!S || S.why !== 'base' || S.stage !== 'zap') { this.zapping = null; c.body.rotation.z = 0; this._clearChase(k, this.binnedTo); this._alarmOff(false); return; }
    c.body.rotation.z = calm ? 0 : 0.08 * Math.max(0, 1 - z.t / 1.05) * (0.6 + 0.4 * Math.sin(z.t * 50));
    if (!calm && z.t < 1.05 && Math.random() < dt * 8) this._spark(c.p.x + Math.sin(c.yaw) * 0.42, c.p.y + 0.62, c.p.z + Math.cos(c.yaw) * 0.42, 1);
    this._place(c);
  },
  // (no bin to be had: back to the checkpoint, as it used to be; the jump back is the message)
  _noBin(k) {
    k.synth.note(440, 0.18, { type: 'square', vol: 0.03 }); k.synth.note(294, 0.35, { type: 'square', vol: 0.03, at: 0.16 });
    this._back(this.st.cp);
  },
  // The robots that were chasing go, and come again from behind once the toy is on its way (the room's own stay, dazed).
  // The robots that were chasing go. The rooms from the checkpoint the toy goes back to on (back: 'tunnel' or 'power') send
  // theirs again as it comes to them; the rooms before it, already passed, do not (the redesign, 2026-12-07: "a catch costs
  // little ... robots aren't sent again from rooms already passed").
  _clearChase(k, back = 'tunnel') {
    for (const c of this.chasers) if (c.on) { c.on = false; c.down = 0; c.grp.visible = false; c.close = false; c.guard = false; if (c.rum) c.rum.set(0, 0.1); }
    const ORDER = { 't-pair': 0, 'c-guard': 1, 'p-one': 2, 'w-one': 3 }, from = back === 'power' ? 2 : 0;
    for (const key of [...this.spawned]) if ((ORDER[key] ?? 0) >= from) this.spawned.delete(key);
    this.pOneAfter = back === 'power' ? this.st.breakers.filter(Boolean).length : 0;
    this.grace = 3.5; this.slowT = 0;
    const g = this.giant; if (g && g.state === 'awake') { g.state = 'asleep'; g.p.x = this.R.loader.home.x; g.p.z = this.R.loader.home.z; g.stun = 0; g.mode = 'rev'; g.v = 0; g.t = 0; g.slam = false; g.solid.gate.off = false; g.grp.position.set(g.p.x, g.p.y, g.p.z); this._pitch(g, 0); }
    this.beat = false; this.beatT = 0;
  },
  // Which bin a catch goes into: the last checkpoint's. The generator hall's once the toy has reached the hall (the hall and
  // the service way), else the one on Sub-level 9 by the tunnel's mouth (the tunnel and the checkpoint; nothing catches in
  // the concourse). face: which way the toy is set down, out of it.
  _binRoom() {
    const C = this.R.checkpoints, pi = C.findIndex(c => c.id === 'power');
    if (pi >= 0 && this.st.cp >= pi) {
      const P = this.R.power, d = this.k.plan.doors.find(q => (q.a === P.room && q.b === 'B-conc') || (q.b === P.room && q.a === 'B-conc'));
      const face = this.st.power && d ? { x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2 } : { x: (P.x0 + P.x1) / 2, z: (P.z0 + P.z1) / 2 };
      return { room: P.room, zone: 'power', face };
    }
    return { room: null, zone: 'tunnel', face: null };
  },
  _back(i) {
    const k = this.k, C = this.R.checkpoints[Math.max(0, Math.min(this.R.checkpoints.length - 1, i | 0))], v = k.G.vehicle; if (!C || !v) return;
    this._fade();
    v.place(C.x, C.z, C.yaw, C.y); if (v.vel) v.vel.set(0, 0, 0);
    this.toyS = this._sAt(C.x, C.z);
    this._clearChase(k);      // (a head start)
  },
  // ---------------------------------------------------------------- the warnings: how close they are
  // The nearest robot (on, not stunned, on the toy's level): its rumble, the beep quickening as it closes, the red along the
  // foot of the screen; and every one its own rumble, the louder the nearer. The camera stands back during the lockdown.
  _warn(dt, k, inRun) {
    const G = k.G, p = k.pos, run = this.alarm && G.state === 'play', on = run && !this.zapping, calm = !!(G.set && G.set.reduce);      // (zapped: none of the warnings, and the camera comes in to where it stands for a museum robot's catch)
    let dn = Infinity;
    for (const c of this.chasers) {
      const live = on && c.on && !c.down && !c.guard && !(c.stun > 0) && !c.reveal && Math.abs(c.p.y - p.y) < 2;
      const d = live ? Math.hypot(c.p.x - p.x, c.p.z - p.z) : Infinity;
      if (d < dn) dn = d;
      if (live && d < 16 && !c.rum) c.rum = k.loop({ type: 'noise', lp: 240 });
      if (c.rum) c.rum.set(live && d < 16 ? 0.055 * Math.pow(1 - d / 16, 1.6) : 0, 0.12);
    }
    // the beep: from the nearest, quicker and louder as it comes
    if (dn < 10 && !G.held) {
      this.beepT = (this.beepT || 0) - dt;
      if (this.beepT <= 0) { const f = 1 - dn / 10; k.synth.note(dn < 2.5 ? 1760 : 1480, 0.045, { type: 'square', vol: 0.005 + 0.016 * f }); this.beepT = 0.1 + Math.max(0, dn - 0.8) * 0.085; this.edgeHit = 1; }
    } else this.beepT = 0;
    // the red along the foot of the screen
    const want = on && dn < 7 ? Math.min(1, (7 - dn) / 5.5) : 0;
    this.edgeK = (this.edgeK || 0) + (want - (this.edgeK || 0)) * Math.min(1, dt * 8);
    this.edgeHit = Math.max(0, (this.edgeHit || 0) - dt * 5);
    const el = this._edgeEl(this.edgeK > 0.01);
    if (el) el.style.opacity = this.edgeK > 0.01 ? (this.edgeK * (calm ? 0.8 : 0.62 + 0.3 * this.edgeHit)).toFixed(3) : '0';
    // the camera, a little further back and higher, a little wider, while the robots are out
    const pull = on && (inRun || /^B-/.test(G.roomId || '')) ? 1 : 0;
    G.camPull = (G.camPull || 0) + (pull - (G.camPull || 0)) * Math.min(1, dt * 1.6);
    if (G.camPull < 0.002 && !pull) G.camPull = 0;
  },
  _edgeEl(want) {
    let el = this.edgeEl;
    if (!el && !want) return null;
    if (!el) { el = this.edgeEl = document.createElement('div'); el.id = 'runEdge'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:24vh;pointer-events:none;z-index:3;opacity:0;background:linear-gradient(to top, rgba(255,36,24,.62), rgba(255,36,24,.22) 35%, rgba(255,36,24,0))'; document.body.appendChild(el); }
    return el;
  },

  // ---------------------------------------------------------------- the reveal
  // Every robot that chases is seen first (the redesign, 2026-12-07: "a robot that starts chasing is seen first ... never
  // only a red glow and beeps"). The camera cuts for REVEAL seconds to a hatch in the wall AHEAD of the toy (or, in the
  // generator hall, on the wall farthest from it) bursting open and the robots rolling out, sirens turning: SECURITY ROBOTS.
  // The toy is held as it was, then let go, still moving. Any key, button or tap skips it. n: 1 or 2; two come out of two
  // hatches, one in each side wall, and take a side of the toy each.
  _reveal(k, zone, n) {
    const G = k.G, P = k.plan, spots = [];
    let at, look;
    if (zone === 'power') {
      // the hall: the wall farthest from the toy, off the breakers
      const R = this.R.power, W = R.x1 - R.x0, H = R.z1 - R.z0, p = k.pos;
      const cands = [{ x: R.x0, z: R.z0 + 0.74 * H, nx: 1, nz: 0 }, { x: R.x1, z: R.z0 + 0.26 * H, nx: -1, nz: 0 }, { x: R.x0 + 0.22 * W, z: R.z0, nx: 0, nz: 1 }, { x: R.x0 + 0.8 * W, z: R.z0, nx: 0, nz: 1 }];
      cands.sort((a, b) => Math.hypot(b.x - p.x, b.z - p.z) - Math.hypot(a.x - p.x, a.z - p.z));
      const h = cands[0]; spots.push({ ...h, y: R.y });
      const tx = -h.nz, tz = h.nx;      // (along the wall)
      at = new THREE.Vector3(h.x + h.nx * 3.6 + tx * 3.2, R.y + 1.3, h.z + h.nz * 3.6 + tz * 3.2); look = new THREE.Vector3(h.x + h.nx * 0.9, R.y + 0.45, h.z + h.nz * 0.9);
    } else {
      // ahead along the run, in the room the run is in there
      // (where both robots have room to come out: not behind one of the slalom's barriers, where the camera cannot see the hatch)
      let q = null, room = null, alongX = true, walls = null;
      for (const ahead of [9, 11, 13, 7, 15, 17]) {
        const qq = this._at(Math.min(this.R.length - 2, (this.toyS || 0) + ahead), {});
        const rr = P.rooms.find(r => /^B-/.test(r.id) && qq.x > r.x0 && qq.x < r.x1 && qq.z > r.z0 && qq.z < r.z1 && Math.abs(r.y - qq.y) < 1); if (!rr) continue;
        const ax = Math.abs(Math.sin(qq.h)) > Math.abs(Math.cos(qq.h));
        const ws = ax ? [{ x: qq.x, z: rr.z0, nx: 0, nz: 1 }, { x: qq.x, z: rr.z1, nx: 0, nz: -1 }] : [{ x: rr.x0, z: qq.z, nx: 1, nz: 0 }, { x: rr.x1, z: qq.z, nx: -1, nz: 0 }];
        if (!q) { q = qq; room = rr; alongX = ax; walls = ws; }
        if (ws.every(w => this._room(w.x + w.nx * 1.1, w.z + w.nz * 1.1, qq.y, 0.5) && this._room(w.x + w.nx * 0.5, w.z + w.nz * 0.5, qq.y, 0.5))) { q = qq; room = rr; alongX = ax; walls = ws; break; }
      }
      if (!q) return false;
      const ux = alongX ? Math.sign(Math.sin(q.h)) : 0, uz = alongX ? 0 : Math.sign(Math.cos(q.h));
      if (n === 1) { const p = k.pos; walls.sort((a, b) => (Math.abs(b.x - p.x) + Math.abs(b.z - p.z)) - (Math.abs(a.x - p.x) + Math.abs(a.z - p.z))); walls.length = 1; }      // (the far side of the way from the toy)
      for (const w of walls) spots.push({ ...w, y: q.y });
      // the camera: further along, in the middle of the way, looking back at the hatches with the toy coming behind them
      const mx = alongX ? q.x : (room.x0 + room.x1) / 2, mz = alongX ? (room.z0 + room.z1) / 2 : q.z;
      at = new THREE.Vector3(mx + ux * 5.5, q.y + 1.25, mz + uz * 5.5); look = new THREE.Vector3(mx - ux * 0.5, q.y + 0.5, mz - uz * 0.5);
    }
    this.st.reveal = true; this._store();
    const bots = [], hs = [];
    spots.forEach((h, i) => {
      const hatch = this._hatch(i); hatch.position.set(h.x, h.y, h.z); hatch.rotation.y = Math.atan2(h.nx, h.nz); hatch.visible = true;
      const door = hatch.userData.door; door.position.set(0, 0.55, 0.04); door.rotation.set(0, 0, 0); door.visible = true;
      hs.push({ h: hatch, nx: h.nx, nz: h.nz, bang: false });
      const c = this._spawn(zone, 0, 1, 0, { x: h.x - h.nx * 0.5, z: h.z - h.nz * 0.5, y: h.y, yaw: Math.atan2(h.nx, h.nz) }); if (!c) return;
      c.reveal = { fx: h.x - h.nx * 0.5, fz: h.z - h.nz * 0.5, tx: h.x + h.nx * 1.1, tz: h.z + h.nz * 1.1, at: 0.42 + i * 0.25 }; c.grp.visible = false;
      bots.push(c);
    });
    if (!bots.length) return false;
    const v = G.vehicle;
    this.reveal = { t: 0, bots, hs, at, look, saved: v ? { vx: v.vel.x, vz: v.vel.z, sp: v.speed } : null, said: false, n: bots.length };
    G.held = true;
    G.cineEye = { at, look, fov: 58 };
    G.cutscene = inp => { if (this.reveal && this.reveal.t > 0.25 && inp.queue.size) this._revealEnd(k); inp.queue.clear(); };
    this._revealTap = () => { if (this.reveal && this.reveal.t > 0.25) this._revealEnd(k); };
    window.addEventListener('pointerdown', this._revealTap);      // (no preventDefault: in an iframe that would eat the keyboard)
    document.body.classList.add('cine'); G.hideHud = true;
    k.synth.noise(0.2, { vol: 0.03, lp: 900 });
    return true;
  },
  _hatch(i = 0) {
    const H = this.hatches || (this.hatches = []);
    if (H[i]) return H[i];
    const M = this.M, g = H[i] = new THREE.Group(); g.name = 'robot hatch';
    // a frame in the wall, the dark inside, a red lamp over it, and its door (which goes)
    g.add(box(1.5, 1.25, 0.1, M.dark, 0, 0.62, -0.02), box(1.22, 1.02, 0.04, glow(0.01, 0.01, 0.012), 0, 0.55, 0.035));
    g.add(box(1.6, 0.1, 0.16, M.haz, 0, 1.3, 0.02));
    const lamp = box(0.5, 0.07, 0.05, glow(2.6, 0.12, 0.05), 0, 1.42, 0.06); g.add(lamp); g.userData.lamp = lamp;
    const door = new THREE.Group(); door.add(box(1.18, 0.98, 0.05, M.steel, 0, 0, 0), box(1.0, 0.12, 0.052, M.haz, 0, -0.32, 0.002)); g.add(door); g.userData.door = door;
    this.root.add(g);
    if (this.k.G.warm) this.k.G.warm(g).catch(() => {});
    return g;
  },
  _tickReveal(dt, k) {
    const r = this.reveal, G = k.G, calm = !!(G.set && G.set.reduce); r.t += dt;
    const t = r.t;
    for (const H of r.hs) {
      const door = H.h.userData.door;
      // the door: shaken from inside, then out it comes
      if (t < 0.38) { if (!calm) door.position.x = Math.sin(t * 70) * 0.012 * (t / 0.38); }
      else if (door.visible) {
        if (calm) door.visible = false;
        else { const u = t - 0.38; door.position.set(0.6 * u, 0.55 + 2.4 * u - 6 * u * u, 0.04 + 3.4 * u); door.rotation.set(-u * 4, u * 1.5, u * 2); if (u > 0.8) door.visible = false; }
        if (!H.bang) { H.bang = true; const hx = H.h.position.x + H.nx * 0.3, hz = H.h.position.z + H.nz * 0.3; this._puff(hx, H.h.position.y + 0.6, hz, 0.9, 0x3a3a3c); for (let i = 0; i < 4; i++) this._spark(hx, H.h.position.y + 0.6, hz, 2); k.synth.noise(0.35, { vol: 0.06, lp: 2400 }); k.synth.note(110, 0.4, { type: 'sawtooth', vol: 0.03 }); }
      }
      H.h.userData.lamp.material.color.setRGB(calm || Math.sin(t * 14) > 0 ? 2.6 : 0.6, 0.12, 0.05);
    }
    if (t > 0.45 && !r.said) { r.said = true; k.callout(r.n > 1 ? 'SECURITY ROBOTS' : 'SECURITY ROBOT'); }
    // the robots roll out, sirens turning
    for (const c of r.bots) {
      const u = Math.max(0, Math.min(1, (t - c.reveal.at) / 0.75)), e = u * u * (3 - 2 * u);
      c.grp.visible = t > c.reveal.at - 0.05;
      c.p.x = c.reveal.fx + (c.reveal.tx - c.reveal.fx) * e; c.p.z = c.reveal.fz + (c.reveal.tz - c.reveal.fz) * e;
      c.sirenFan.visible = !calm; c.sirenFan.rotation.y += dt * 7; c.siren.material.color.setRGB(2.4, 0.15, 0.08); c.eye.material.color.setRGB(2.6, 0.15, 0.08);
      this._place(c); c.body.position.y = Math.abs(Math.sin(t * 18 + c.ph)) * 0.012;
    }
    if (t >= REVEAL) this._revealEnd(k);
  },
  _revealEnd(k) {
    const r = this.reveal; if (!r) return; this.reveal = null;
    const G = k.G, v = G.vehicle, p = k.pos, rx = v ? Math.cos(v.yaw) : 1, rz = v ? -Math.sin(v.yaw) : 0;
    for (const c of r.bots) {
      c.p.x = c.reveal.tx; c.p.z = c.reveal.tz; c.reveal = null; c.s = this._sAt(c.p.x, c.p.z); c.grp.visible = true; c.stun = 0; this._place(c);
      c.side = (c.p.x - p.x) * rx + (c.p.z - p.z) * rz >= 0 ? 1 : -1;      // (the side of the toy it came out on)
    }
    if (r.bots.length === 2 && r.bots[0].side === r.bots[1].side) r.bots[1].side = -r.bots[0].side;
    for (const H of r.hs) { H.h.userData.door.visible = false; H.h.userData.lamp.material.color.setRGB(2.6, 0.12, 0.05); }
    if (!r.said) k.callout(r.n > 1 ? 'SECURITY ROBOTS' : 'SECURITY ROBOT');
    G.cineEye = null; G.cutscene = null; G.held = false; G.hideHud = false; document.body.classList.remove('cine');
    if (G.shell && G.shell.chase) G.shell.chase();      // (back behind the toy at once: eased back from the cut's camera it flew through the barriers)
    window.removeEventListener('pointerdown', this._revealTap);
    if (v && r.saved) { v.vel.x = r.saved.vx; v.vel.z = r.saved.vz; if (typeof r.saved.sp === 'number') v.speed = r.saved.sp; }
    this.grace = 0; this.slowT = 0;
  },
  _fade() {
    let el = document.getElementById('runFade');
    if (!el) { el = document.createElement('div'); el.id = 'runFade'; el.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:25;transition:opacity .25s'; document.body.appendChild(el); }
    el.style.opacity = '0.85'; clearTimeout(this._fadeT); this._fadeT = setTimeout(() => { el.style.opacity = '0'; }, 280);
  },

  // ---------------------------------------------------------------- the loader
  // One staged set piece, the door-opener (the owner, 2026-12-07: "The forklift, like, why?"). It is parked along the north
  // wall a little way into the concourse, off the way through, facing the shut shutter down its own chevron lane; the guide
  // mouse is already sitting by that shutter as the toy comes in (lead: the goal, seen first); the lit bay is on the south
  // side, before the loader. The toy reaching the bay (or going past it) wakes it, AHEAD of the toy and in sight: the cut
  // (lcut) holds the toy where it is (put into the bay if it is in the loader's lane) and stands the camera in the bay:
  // REV2 seconds of revving (forks down, beacon racing, black smoke, the engine climbing), the charge down its lane, the
  // robot standing guard at the shutter flattened, the crash, the rock back and the fall onto the shutter, smashing it open
  // (_landed). Any key, button or tap skips to the end of it. It never chases or catches the toy.
  _tickGiant(dt, k) {
    const g = this.giant; if (!g) return;
    const L = this.R.loader, p = k.pos, G = k.G, v = G.vehicle;
    if (g.state === 'asleep' && !this.st.giant && !this.reveal && !G.held && !G.cutscene && G.roomId === 'B-conc' && p.x > L.bay.x0 + 0.4 && p.x < L.s1x && G.state === 'play') this._wake(k);
    this._face(g, dt);
    if (this.beatT > 0) this.beatT -= dt;
    this.beat = g.state === 'awake' || this.beatT > 0;
    if (this.lcut) this._tickLoaderCut(dt, k);
    if (g.state === 'asleep') return;
    if (g.state !== 'awake') return;
    const E = L.s1x - 1.4;      // (where its mast meets the shutter: its forks are through it by then)
    if (g.mode === 'rev') {
      // revving on the spot: a shudder that builds, the nose lifting a little as the tracks bite
      g.t += dt; const q = Math.min(1, g.t / REV2);
      this._pitch(g, 0.035 * q * q); g.body.position.y += Math.sin(this.t * 70) * 0.012 * q;
      if (Math.random() < dt * 14) this._spark(g.p.x - 1.0, g.p.y + 0.06, g.p.z + (Math.random() - 0.5) * 2.4, 1);      // (its tracks spinning on the spot)
      if (g.t >= REV2) { g.mode = 'charge'; g.v = 2; g.lean = 0.035; k.synth.noise(0.5, { vol: 0.06, lp: 900 }); }
    } else if (g.mode === 'charge') {
      const pulling = g.v < CHARGE; g.v = Math.min(CHARGE, g.v + dt * 14); g.p.x += g.v * dt;
      g.lean += ((pulling ? 0.06 : 0.015) - g.lean) * Math.min(1, dt * 8);      // (squatting back on its counterweight as it pulls away)
      this._pitch(g, g.lean); g.body.position.y += Math.sin(this.t * 40) * 0.01;
      if (Math.random() < dt * 24) this._spark(g.p.x - 0.9, g.p.y + 0.08, g.p.z + (Math.random() - 0.5) * 2.4, 1);      // (the tracks on the floor)
      if (Math.random() < dt * 10) this._puff(g.p.x - 1.2, g.p.y + 0.2, g.p.z + (Math.random() - 0.5) * 2, 0.7, 0x8a8680);
      for (const c of this.chasers) if (c.on && !c.down && !c.reveal && Math.abs(c.p.x - g.p.x) < 1.6 && Math.abs(c.p.z - g.p.z) < 1.6) { c.p.x = g.p.x + 1.6; this._place(c); this._down(c, k, 'loader'); }
      if (g.p.x >= E) {      // into the shutter, forks first
        g.p.x = E; g.mode = 'crash'; g.t = 0; g.v = 0; this._shake(0.2, 0.7);
        k.synth.noise(0.7, { vol: 0.09, lp: 700 }); k.synth.note(90, 0.6, { type: 'square', vol: 0.03 });
        for (let i = 0; i < 10; i++) this._spark(L.s1x - 0.2, g.p.y + 0.5 + Math.random() * 3, g.p.z + (Math.random() - 0.5) * 3, 1);
      }
    } else if (g.mode === 'crash') {
      // The shutter's curtain tears out of its guides and falls flat, away from it (gravity: slow, then fast); the loader
      // lurches on after it onto the fallen steel, its nose dipping and its back lifting, and rocks back down to rest.
      g.t += dt; const t = g.t;
      const f = Math.min(1, Math.max(0, (t - 0.12) / 0.62)); this._s1Fall(this._shutter('s1'), f * f);
      if (f >= 1 && !g.slam) { g.slam = true; this._slam(k); }
      const go = Math.min(1, t / 0.9), e = 1 - (1 - go) * (1 - go) * (1 - go);
      g.p.x = E + 1.4 * e;
      this._pitch(g, -0.2 * Math.exp(-t * 3.2) * Math.cos(t * 9) + 0.06 * Math.exp(-t * 5));      // (forward at the hit, a damped rock after)
      if (t >= CRASH) { this._landed(k); return; }
    }
    g.p.z = L.home.z;
    g.grp.position.set(g.p.x, g.p.y, g.p.z); g.grp.rotation.y = g.yaw;
    g.solid.x0 = g.p.x - 1; g.solid.x1 = g.p.x + 1; g.solid.z0 = g.p.z - 1.3; g.solid.z1 = g.p.z + 1.3;
    g.solid.gate.off = g.mode === 'charge' || g.mode === 'crash';      // (charging, it is not a wall: the toy is held in the bay)
  },
  // The loader's body tipped about the bottom of its front wheels (the model's x 1.18), so it never sinks into the floor:
  // positive, the nose up; negative, the nose down and the back up.
  _pitch(g, a) {
    const px = 1.18; g.body.rotation.set(0, 0, a);
    g.body.position.set(px - px * Math.cos(a), Math.max(0, -px * Math.sin(a)), 0);
  },
  // s1's curtain fallen by f (0 standing in its guides, 1 flat on the floor past them), about its foot. Its drum and guides stay.
  _s1Fall(s1, f) {
    if (!s1 || !s1.slats) return;
    const a = f * (Math.PI / 2 - 0.012); if (f > 0) s1.slats.position.y = 0.035 * Math.sin(a); s1.slats.rotation.z = -a;
  },
  // the curtain hits the floor: dust along it, a bang, the camera jolted once
  _slam(k) {
    const L = this.R.loader, s1 = this._shutter('s1'), o = s1 && s1.o; this._shake(0.16, 0.6);
    if (o) for (let i = 0; i < 12; i++) this._puff(L.s1x + 0.6 + Math.random() * (s1.h - 0.8), L.home.y + 0.15, o.z0 + Math.random() * (o.z1 - o.z0), 1.1, 0x8a8680);
    k.synth.noise(1.2, { vol: 0.09, lp: 260 }); k.synth.noise(0.5, { vol: 0.05, lp: 2400, at: 0.05 });
  },
  // lying still on the fallen curtain, where it stopped
  _loaderRest(g) {
    const L = this.R.loader; g.p.x = L.s1x; g.p.z = L.home.z; g.fall = 1; g.yaw = 0; g.slam = true;
    this._pitch(g, 0); g.grp.rotation.y = 0; g.grp.position.set(g.p.x, g.p.y, g.p.z);
    g.solid.x0 = g.p.x - 1; g.solid.x1 = g.p.x + 1; g.solid.gate.off = true;
  },
  // The cut: the toy held, the camera standing in the bay looking along the concourse at the loader and its shutter.
  _tickLoaderCut(dt, k) {
    const c = this.lcut, L = this.R.loader, G = k.G, v = G.vehicle, y = L.home.y; c.t += dt;
    if (v) { v.pos.set(c.x, c.y, c.z); v.vel.set(0, 0, 0); if (typeof v.speed === 'number') v.speed = 0; v.yaw = c.yaw; if (v.sync) v.sync(0); }
    // (the camera turns with the loader as it charges, and closes in on it: the crash is seventeen metres off, and was small)
    const g = this.giant, run = Math.max(0, Math.min(1, (g.p.x - L.home.x) / (L.s1x - 1.4 - L.home.x))), e = run * run * (3 - 2 * run);
    const lx = Math.max(L.home.x + 4, Math.min(L.s1x - 1, g.p.x + 3));
    c.zoom = Math.max(c.zoom || 0, e);      // (and stays close for the fall)
    k.camClose = { at: { x: L.bay.x0 - 1.4, y: y + 1.9, z: L.bay.z1 - 0.45 }, look: { x: lx, y: y + 1.3, z: L.home.z + 0.4 }, fov: 62 - 26 * c.zoom, cut: c.t < 0.05 };
    if (this.giant.state === 'down' && this.beatT <= 0.9) this._loaderCutEnd(k);
  },
  _loaderCutEnd(k) {
    if (!this.lcut) return; this.lcut = null;
    const G = k.G; k.camClose = null;
    G.held = false; if (G.cutscene === this._lcutIn) G.cutscene = null;
    window.removeEventListener('pointerdown', this._lcutTap); document.body.classList.remove('cine'); G.hideHud = false;
    this.slowT = 0; this.beatT = 0;
  },
  // skipped: straight to it lying on the shutter, the guard flattened
  _loaderSkip(k) {
    const g = this.giant; if (!this.lcut || this.lcut.t < 0.3 || !g || g.state === 'down') return;
    for (const c of this.chasers) if (c.guard && c.on && !c.down) this._down(c, k, 'loader');
    if (!g.slam) this._slam(k);
    this._landed(k); this._loaderCutEnd(k);
  },
  // Where the guide mouse should be on the run now (src/guide.js): sitting by the loader's shutter, the goal, from the
  // checkpoint (whose door looks into the concourse) until the loader wakes; and whatever src/baserooms.js has to show.
  lead(k) {
    const g = this.giant, L = this.R.loader, id = k.G.roomId;
    if (g && !this.st.giant && g.state === 'asleep' && (id === 'B-conc' || id === 'B-check')) return { x: L.s1x - 1.7, y: L.home.y, z: L.bay.z1 - 1.0, key: 'loadergoal', sit: true };
    return null;
  },
  // The loader's face: two round lamps for eyes, lids that close when it is stunned (and shut when it is asleep or down), the
  // forks bobbing as it comes on, its beacon, and smoke from its stack.
  _face(g, dt) {
    const on = g.state === 'awake', st = on && g.stun > 0, shut = !on || st;
    for (const e of g.eyes) { e.material.color.setRGB(on ? (st ? 0.6 : 2.8) : 0.25, on ? (st ? 0.3 : 1.6) : 0.05, on ? (st ? 0.1 : 0.4) : 0.03); const lid = e.userData.lid; if (lid) { const want = shut ? 2.08 : 2.3; lid.position.y += (want - lid.position.y) * Math.min(1, dt * 10); } }
    const hot = on && (g.mode === 'rev' || g.mode === 'charge' || g.mode === 'crash');      // (about to charge, charging, or into the shutter: forks down, the beacon racing, black smoke)
    if (on) { g.forks.position.y = hot ? 0.2 : 0.4 + (st ? 0 : 0.6 + 0.5 * Math.sin(this.t * 2.2)); const f = this.k.G.set && this.k.G.set.reduce ? 1 : (Math.sin(this.t * (hot ? 26 : 9)) > 0 ? 1 : 0.3); g.beacon.material.color.setRGB(2.4 * f, (hot ? 0.3 : 1.2) * f, 0.1 * f);
      this.exT = (this.exT || 0) - dt; if (this.exT <= 0) { this.exT = hot ? 0.07 : st ? 0.12 : 0.35; g.body.updateMatrixWorld(); const w = g.exhaust.clone().applyMatrix4(g.body.matrixWorld); this._puff(w.x, w.y, w.z, st ? 0.5 : 0.35, 0x2e2e30); } }
    else g.beacon.material.color.setRGB(0.4, 0.2, 0.02);
  },
  _wake(k) {
    const g = this.giant; if (!g || g.state !== 'asleep') return;
    const G = k.G, v = G.vehicle, L = this.R.loader;
    g.state = 'awake'; g.mode = 'rev'; g.t = 0; g.v = 0; g.stun = 0;
    k.synth.noise(0.6, { vol: 0.06, lp: 300 }); k.synth.note(60, REV2 + 0.3, { type: 'sawtooth', vol: 0.045, to: 190 }); k.synth.noise(REV2, { vol: 0.035, lp: 420 });
    if (G.soundtrack) G.soundtrack.action('lockdown', 2);
    if (!this.chasers.some(c => c.guard && c.on)) { this.spawned.add('c-guard'); this._guard(); }      // (the one at the shutter, if it was not there yet)
    // the cut: the toy held where it is (in the bay, if it was anywhere near the loader's lane), the camera in the bay
    if (v) {
      let x = v.pos.x, z = v.pos.z, yaw = v.yaw;
      if (z < L.lane.z1 + 0.9 || x > L.bay.x1 + 0.5) { x = (L.bay.x0 + L.bay.x1) / 2; z = (L.bay.z0 + L.bay.z1) / 2; yaw = Math.PI / 2; }
      this.lcut = { t: 0, x, y: v.pos.y, z, yaw };
      v.place(x, z, yaw, v.pos.y); G.camYaw = yaw;
    }
    G.held = true;
    this._lcutIn = inp => { if (inp.queue && inp.queue.size) this._loaderSkip(k); if (inp.queue) inp.queue.clear(); };
    G.cutscene = this._lcutIn;
    this._lcutTap = () => this._loaderSkip(k);
    window.addEventListener('pointerdown', this._lcutTap);      // (no preventDefault: in an iframe that would eat the keyboard)
    document.body.classList.add('cine'); G.hideHud = true;
  },
  _landed(k) {
    const g = this.giant; g.state = 'down'; this._loaderRest(g);
    const L = this.R.loader;
    // the curtain flat on the floor past its guides, the way open over it; the loader stopped on it, along the north wall
    const s1 = this._shutter('s1'); if (s1) { s1.o.gate.off = true; s1.state = 'smashed'; this._s1Fall(s1, 1); }
    for (let i = 0; i < 6; i++) this._puff(g.p.x + (Math.random() - 0.5) * 3, L.home.y + 0.4, L.home.z + (Math.random() - 0.5) * 2.4, 1.0, 0x8a8680);
    for (let i = 0; i < 10; i++) this._debrisAt(L.s1x, L.home.y + 1 + Math.random() * 2, L.home.z + (Math.random() - 0.5) * 3, 'arm', this.M.corrug);
    this.st.giant = true; this._store(); this._applySaved(); this.beatT = 1.2;
    k.callout('SMASHED OPEN');
  },

  // ---------------------------------------------------------------- the shutters
  _setShutter(s, kk) { s.k = kk; if (s.slats) s.slats.position.y = (1 - kk) * (s.h - 0.15); },
  _tickShutters(dt, k) {
    const p = k.pos;
    for (const s of this.R.shutters) {
      if (s.keep || !s.trigger || !s.slats) continue;
      const past = s.trigger.x != null ? p.x > s.trigger.x : p.z > s.trigger.z;
      const beyond = s.along === 'x' ? p.x > s.o.x1 + 0.4 : p.z > s.o.z1 + 0.4;
      if (s.state === 'up' && past && !beyond && this.alarm) { s.state = 'closing'; k.synth.noise(s.secs, { vol: 0.025, lp: 500 }); k.synth.note(880, 0.25, { type: 'square', vol: 0.02 }); k.synth.note(660, 0.25, { type: 'square', vol: 0.02, at: 0.3 }); }      // (its lamp flashing and a two-tone warning: no words)
      if (s.lamp) { const live = s.state === 'closing' || s.state === 'shut', f = live ? (k.G.set && k.G.set.reduce ? 1 : (Math.sin(this.t * 12) > 0 ? 1 : 0.2)) : 0.2; s.lamp.material.color.setRGB(2.4 * f, 1.2 * f, 0.1 * f); }
      // (a shutter coming down on its own stops a robot, its solid in the way: it no longer knocks one out. Only what the player
      // does does that: the redesign of 2026-12-07)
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
    // (no "No power. Three breakers...": the breakers' lamps glow red down the hall (the owner, 2026-12-05: no words telling the player what to do; docs/ON-SCREEN-WORDS.md))
    if (id === 'B-power') for (const b of this.breakers) if (!b.on && Math.hypot(k.pos.x - b.x, k.pos.z - b.z) < 0.8) this._throw(b, k);
  },
  _throw(b, k) {
    if (b.on) return;
    this._setBreaker(b, true); const i = this.breakers.indexOf(b); this.st.breakers[i] = true;
    k.synth.noise(0.12, { vol: 0.05, lp: 3000 }); k.synth.note(523, 0.15, { type: 'square', vol: 0.02 });
    for (let j = 0; j < 8; j++) this._spark(b.x, b.y + 0.3, b.z, 1);
    // the surge: any robot of the hall's beside the panel is shorted out, an arc of sparks from the panel to it
    for (const c of this.chasers) if (c.on && !c.down && !c.reveal && Math.hypot(c.p.x - b.x, c.p.z - b.z) < 4.5 && Math.abs(c.p.y - b.y) < 2.5) {
      for (let j = 0; j <= 8; j++) { const f = j / 8; this._spark(b.x + (c.p.x - b.x) * f, b.y + 0.3 + (c.p.y + 0.6 - b.y - 0.3) * f + Math.sin(f * Math.PI) * 0.4, b.z + (c.p.z - b.z) * f, 1); }
      this._down(c, k, 'breaker');
    }
    const n = this.st.breakers.filter(Boolean).length;
    if (n >= 3 && !this.st.power) { this.st.power = true; this._applySaved(); k.callout('POWER ON'); k.say('The door is open.', 0.6, 3); k.synth.note(392, 0.3, { vol: 0.03 }); k.synth.note(523, 0.3, { vol: 0.03, at: 0.18 }); k.synth.note(784, 0.5, { vol: 0.03, at: 0.36 }); }
    // (no "One." / "Two." for the breakers: each is seen thrown. The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
    this._store();
  },

  // ---------------------------------------------------------------- crashing through
  _tickBreakables(dt, k) {
    // (how fast it hit: this frame's speed or the last's, whichever is more. The car's own wall stops it dead in the frame it
    // touches, often before it is near enough to count, and a full-throttle hit then read as a gentle nudge)
    const v = k.v, p = k.pos, sp1 = v && v.vel ? Math.hypot(v.vel.x, v.vel.z) : 0, sp = Math.max(sp1, this._spWas || 0); this._spWas = sp1;
    for (const b of this.R.breakables) {
      const o = b.o;
      if (b.strips) for (const s of b.strips) { s.v += (-s.a * 30 - s.v * 4 + Math.sin(this.t * 1.3 + s.ph) * 0.6) * dt; s.a += s.v * dt; s.s.rotation.z = s.a; }      // (a draught along the tunnel keeps them moving a little)
      if (b.lamp && !o.gate.off) { const f = Math.sin(this.t * 5 + o.x0) > 0.2 ? 1 : 0.25; b.lamp.material.color.setRGB(2.4 * f, 0.2 * f, 0.08 * f); }
      if (o.gate.off && !b.soft) continue;
      const m = 0.32, inside = p.x > o.x0 - m && p.x < o.x1 + m && p.z > o.z0 - m && p.z < o.z1 + m && p.y < o.y1 + 0.2 && p.y > o.y0 - 0.5;
      if (!inside) { b.touch = false; continue; }
      if (b.kind === 'curtain') { if (!b.touch) { b.touch = true; for (const s of b.strips) { const dz = Math.abs(p.z - (o.z0 + o.z1) / 2); s.v += (v.vel.x >= 0 ? 1 : -1) * Math.min(6, sp) * 1.2 * (1 - Math.min(1, dz / 3)); } k.synth.noise(0.2, { vol: 0.03, lp: 2500 }); } continue; }
      if (b.kind === 'cones') { if (!b.touch) { b.touch = true; for (const c of b.parts) if (!c.gone && Math.abs(c.m.getWorldPosition(this._wv || (this._wv = new THREE.Vector3())).z - p.z) < 0.7) { c.gone = true; c.v.set(v.vel.x * 0.7 + (Math.random() - 0.5), 2.5 + Math.random() * 1.5, v.vel.z * 0.7 + (Math.random() - 0.5)); c.w = (Math.random() - 0.5) * 12; k.synth.noise(0.1, { vol: 0.03, lp: 1200 }); } } continue; }
      if (sp > 2.2) { this._break(b, k, true); if (v.vel) v.vel.multiplyScalar(0.82); }
      else if (!b.touch) { b.touch = true; k.synth.noise(0.1, { vol: 0.03, lp: 600 }); }      // (a thud: too slow to break it)
    }
    for (const b of this.R.breakables) if (b.parts) for (const c of b.parts) if (c.gone && c.m.visible) {
      c.m.position.x += c.v.x * dt; c.m.position.y += c.v.y * dt; c.m.position.z += c.v.z * dt; c.v.y -= 9.8 * dt; c.m.rotation.x += c.w * dt;
      if (c.m.position.y < 0) { c.m.position.y = 0; c.v.multiplyScalar(0.4); c.v.y = Math.abs(c.v.y) * 0.3; if (c.v.length() < 0.2) c.v.set(0, 0, 0); }
    }
  },
  _break(b, k, loud) {
    if (b.o.gate.off) return;
    b.o.gate.off = true; if (b.mesh) b.mesh.visible = false;
    if (b.stack) this._crateFly(b, k, loud);
    const o = b.o, n = b.stack ? 0 : b.kind === 'crates' ? 22 : 10, M = b.kind === 'crates' ? (i => (i % 3 ? this.M.crateM : this.M.batten)) : () => this.M.armM;
    for (let i = 0; i < n; i++) this._debrisAt(o.x0 + Math.random() * (o.x1 - o.x0), o.y0 + Math.random() * (o.y1 - o.y0), o.z0 + Math.random() * (o.z1 - o.z0), b.kind === 'crates' ? 'crates' : 'arm', M(i));
    for (let i = 0; i < (b.stack ? 2 : b.kind === 'crates' ? 6 : 3); i++) this._puff(o.x0 + Math.random() * (o.x1 - o.x0), o.y0 + 0.3, o.z0 + Math.random() * (o.z1 - o.z0), 0.9, 0x9a948a);
    if (loud) this._shake(b.kind === 'crates' ? 0.05 : 0.03, 0.35);
    // (smashed by the toy with a robot close behind: the crates come down on it)
    if (loud && b.kind === 'crates') for (const c of this.chasers) if (c.on && !c.down && !c.reveal) {
      const qx = Math.max(o.x0, Math.min(o.x1, c.p.x)), qz = Math.max(o.z0, Math.min(o.z1, c.p.z));
      if (Math.hypot(c.p.x - qx, c.p.z - qz) < 2.8 && Math.abs(c.p.y - o.y0) < 1) { for (let i = 0; i < 8; i++) this._debrisAt(c.p.x + (Math.random() - 0.5) * 0.8, c.p.y + 1.2 + Math.random(), c.p.z + (Math.random() - 0.5) * 0.8, 'crates', i % 3 ? this.M.crateM : this.M.batten); this._down(c, k, 'crates'); }
    }
    k.synth.noise(b.kind === 'crates' ? 0.35 : 0.18, { vol: loud ? 0.07 : 0.04, lp: b.kind === 'crates' ? 900 : 2600 });
  },
  _debrisAt(x, y, z, kind, M) {
    const d = this.debris.find(q => q.life <= 0); if (!d) return;
    d.m.geometry = this.debrisGeo[kind] || this.debrisGeo.conc; d.m.material = M || this.M.conc; d.m.position.set(x, y, z); d.m.scale.setScalar(kind === 'conc' ? 0.6 + Math.random() * 1.6 : 0.6 + Math.random() * 0.7); d.m.visible = true; d.life = 1.6 + Math.random() * 0.8;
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

  // ---------------------------------------------------------------- knocked out
  // By something of the world (another robot, a shutter, a breaker's surge, crates, the loader): sparks, a falling whine, it
  // slumps and stays down until the lockdown ends. One fewer after you, and a quiet moment in the music.
  _down(c, k, how) {
    if (!c || !c.on || c.down || c.reveal || (this.zapping && this.zapping.c === c)) return false;
    const G = k.G;
    if (this.grab && this.grab.c === c) { const v = G.vehicle; this.grab = null; G.held = false; if (v) v.group.rotation.z = 0; this.free = 1.2; }
    c.down = 1e-3; c.stun = 0; c.dazed = false; c.close = false; c.speed = 0; if (c.rum) c.rum.set(0, 0.3);
    for (let i = 0; i < 10; i++) this._spark(c.p.x, c.p.y + 0.6, c.p.z, 1);
    this._puff(c.p.x, c.p.y + 0.6, c.p.z, 0.6, 0x3a3a3c);
    k.synth.noise(0.3, { vol: 0.06, lp: 4200 }); k.synth.note(1900, 0.07, { type: 'square', vol: 0.014 });
    k.synth.note(880, 1.5, { type: 'sawtooth', vol: 0.02, to: 55, at: 0.05 });      // (the falling whine)
    this.quiet = 2.6; this.downs = (this.downs || 0) + 1;
    const near = G.vehicle && Math.hypot(c.p.x - G.vehicle.pos.x, c.p.z - G.vehicle.pos.z) < 22 && Math.abs(c.p.y - G.vehicle.pos.y) < 3;      // (said only where it is seen: a loader finishing its charge after the toy has gone on said "Flattened!" in the next room)
    void near;      // (no "Pile-up!", "Flattened!" and the rest as a robot goes down: it is seen. The owner, 2026-12-09, of "Fire in the hole!" and the like: alerts purged)
    if (G.tm && G.tm.event) G.tm.event('base-down', null, { how, room: G.roomId || '' });
    return true;
  },
  // winding down: shaking, sparking, its eye flickering out, then slumped forward and still, a little smoke
  _tickDown(c, dt) {
    c.down += dt; const t = Math.min(1, c.down / 1.3), e = t * t * (3 - 2 * t), calm = this.k.G.set && this.k.G.set.reduce;
    c.body.rotation.z = -0.5 * e; c.body.rotation.x = !calm && c.down < 1.3 ? Math.sin(this.t * 26 + c.ph) * 0.05 * (1 - t) : 0; c.body.position.y = -0.05 * e;
    const fl = Math.max(0, 1 - c.down / 1.2) * (calm || Math.sin(this.t * 40 + c.ph) > 0 ? 1 : 0.35);
    c.eye.material.color.setRGB(0.1 + 2.4 * fl, 0.05 + 0.1 * fl, 0.04); c.sirenFan.visible = false; c.siren.material.color.setRGB(0.12, 0.03, 0.02);
    if (c.down < 1.1 && Math.random() < dt * 14) this._spark(c.p.x, c.p.y + 0.6, c.p.z, 1);
    if (Math.random() < dt * (c.down < 2 ? 3 : 0.6)) this._puff(c.p.x, c.p.y + 0.7, c.p.z, 0.3, 0x2c2c2e);
    this._place(c);
  },
  // a puff of dust or smoke: grows and fades
  _puff(x, y, z, size, col) { const q = this.puffs && this.puffs.find(p => p.life <= 0); if (!q) return; q.life = 1.1; q.size = size; q.s.material.color.setHex(col); q.s.position.set(x, y, z); q.v.set((Math.random() - 0.5) * 0.6, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.6); q.s.visible = true; },
  _tickPuffs(dt) { if (!this.puffs) return; for (const q of this.puffs) { if (q.life <= 0) continue; q.life -= dt; const t = 1 - q.life / 1.1; q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(q.size * (0.4 + t * 1.2)); q.s.material.opacity = 0.55 * (1 - t); if (q.life <= 0) q.s.visible = false; } },
  // a little shake of the camera (never with Reduce motion). A stronger one takes over from what is left of a weaker one;
  // a weaker one under a stronger one is lost in it. (It kept the strongest amplitude ever asked for: after the loader's
  // crash every crate smashed in the maze shook the camera as hard as the loader, the owner, 2026-12-08: "really really bad".)
  _shake(amp, secs) {
    if (this.k.G.set && this.k.G.set.reduce) return;
    const left = this.shakeT > 0 ? this.shakeA * this.shakeT / this.shakeT0 : 0;
    if (amp >= left) { this.shakeA = amp; this.shakeT = this.shakeT0 = secs; if (!this.shakeO) { this.shakeO = new THREE.Vector3(); this.shakeP = [0, 1, 2].map(() => Math.random() * TAU); } this.shakeS = 0; }
  },
  // A wobble, not a jump to somewhere new every frame (that read as the game stuttering): two sines a direction, fading
  // out, laid on the camera as a change from last frame's offset, so it never adds up and the camera comes back.
  _tickShake(dt, k) {
    const cam = k.G.camera; if (!cam || !this.shakeO) return;
    const o = this.shakeO; let x = 0, y = 0, z = 0;
    if (this.shakeT > 0) {
      this.shakeT -= dt; this.shakeS += dt; const f = this.shakeA * Math.max(0, this.shakeT / this.shakeT0) * 0.5, t = this.shakeS * TAU, P = this.shakeP;
      x = f * (Math.sin(t * 9 + P[0]) * 0.7 + Math.sin(t * 14.3 + P[1]) * 0.3);
      y = f * (Math.sin(t * 11 + P[1]) * 0.7 + Math.sin(t * 6.1 + P[2]) * 0.3);
      z = f * (Math.sin(t * 8.3 + P[2]) * 0.7 + Math.sin(t * 13.1 + P[0]) * 0.3);
    } else if (!o.x && !o.y && !o.z) return;
    cam.position.x += x - o.x; cam.position.y += y - o.y; cam.position.z += z - o.z; o.set(x, y, z);
  },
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

  reset() { this._letGo(); if (this.alarm) this._alarmOff(false); this.spawned.clear(); },
  // Whatever has the toy, or the screen, lets go (a new night, a new game).
  _letGo() {
    const G = this.k && this.k.G; if (!G) return;
    if (this.reveal) this._revealEnd(this.k);
    if (this.lcut) this._loaderCutEnd(this.k);
    if (this.grab) { this.grab = null; G.held = false; if (G.vehicle) G.vehicle.group.rotation.z = 0; }
    if (this.zapping) { if (!this.zapping.fired) G.held = false; this.zapping.c.body.rotation.z = 0; this.zapping = null; }
    G.camPull = 0; if (this.edgeEl) this.edgeEl.style.opacity = '0';
    for (const c of this.chasers || []) if (c.rum) c.rum.set(0, 0.05);
  },
  // A new game: everything back.
  // The hall lit and its light spilling out once the loader is down; the service way's door barred until the power is on.
  _tickHall(dt, k) {
    const H = this.hall; if (!H) return;
    const lit = !!this.st.giant, G = k.G;
    if (lit && !this._hallLit && G.lights && G.lights.set) { this._hallLit = true; try { if (!G.lights.isOn(this.R.power.room)) G.lights.set(this.R.power.room, true); } catch { /* fine */ } }
    if (H.glowM) { const want = lit ? 0.42 : 0, o = H.glowM.opacity + (want - H.glowM.opacity) * Math.min(1, dt * 1.5); H.glowM.opacity = o; H.doorM.opacity = o * 0.5; H.spill.visible = o > 0.004; }
    if (H.bars && H.bars.visible === !!this.st.power) {
      H.bars.visible = !this.st.power;
      if (this.st.power) { const q = H.bars.position; for (let i = 0; i < 8; i++) this._spark(q.x, q.y + 1.2, q.z, 1); k.synth.noise(0.3, { vol: 0.05, lp: 1800 }); }
    }
    const s2 = this._shutter('s2'); if (s2 && s2.lamp) { if (this.st.power) s2.lamp.material.color.setRGB(0.2, 2.2, 0.4); else s2.lamp.material.color.setRGB(0.08, 0.015, 0.01); }
  },
  fresh(k) {
    if (!this.R) return;
    this._letGo();
    this.st = FRESH(); this._store();
    if (this.alarm) this._alarmOff(false);
    this.spawned.clear();
    for (const b of this.R.breakables) { b.o.gate.off = false; if (b.mesh) b.mesh.visible = true; if (b.parts) for (const c of b.parts) c.gone = false; }
    for (const b of this.R.breakables) if (b.stack && b.stack.list && b.stack.list.some(c => c.off)) { const S = b.stack; S.list.forEach((c, i) => { c.off = false; S.core.setMatrixAt(i, c.m); S.bat.setMatrixAt(i, c.m); }); S.core.instanceMatrix.needsUpdate = S.bat.instanceMatrix.needsUpdate = true; }
    if (this.fly) { const Z = new THREE.Matrix4().makeScale(0, 0, 0); this.fly.list.forEach((f, i) => { f.on = false; this.fly.core.setMatrixAt(i, Z); this.fly.bat.setMatrixAt(i, Z); }); this.fly.dirty = true; }
    if (this.fallen) { const i = k.plan.obstacles.indexOf(this.fallen); if (i >= 0) k.plan.obstacles.splice(i, 1); this.fallen = null; }
    this._applySaved();
    if (this.rooms) this.rooms.fresh();
    this.hidden = 0; this._hallLit = false; this.met = 0; this.pOneAfter = 0;
    if (this.built) {
      for (const s of this.R.shutters) { if (s.keep) { s.state = 'down'; this._setShutter(s, 1); s.mesh.rotation.z = 0; } else { s.state = 'up'; this._setShutter(s, 0); s.o.gate.off = true; } }
      const s1 = this._shutter('s1'); if (s1) { const o = s1.o; s1.mesh.position.set((o.x0 + o.x1) / 2, s1.ry, (o.z0 + o.z1) / 2); s1.mesh.scale.z = 1; this._s1Fall(s1, 0); this._setShutter(s1, s1.keep ? 1 : 0); }
      this.breakers.forEach(b => this._setBreaker(b, false));
      const g = this.giant, L = this.R.loader; if (g) { g.state = 'asleep'; g.mode = 'watch'; g.v = 0; g.stun = 0; g.fall = 0; g.slam = false; this._pitch(g, 0); g.p.x = L.home.x; g.p.z = L.home.z; g.grp.position.set(L.home.x, L.home.y, L.home.z); g.grp.rotation.y = 0; g.yaw = 0; g.solid.gate.off = false; g.solid.x0 = L.home.x - 1; g.solid.x1 = L.home.x + 1; }
    }
  },
});
