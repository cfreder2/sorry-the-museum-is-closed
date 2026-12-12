// The guide mouse. The owner, 2026-12-05: "We don't want to tell the player all that information. The mouse should guide
// the player automatically; the game should handle it, not the text."
//
// One glowing mouse (src/mice.js's own figure and fur) that comes out when you seem lost, runs ahead of the toy towards the
// next thing to do, stops where the way turns (a doorway, a stair, a lift, a jump) and sits up and looks back at you until
// you come, and goes on as you follow. When you are nearly there it sits up beside the place, flares, and is gone.
//
//   Where it goes: the same place as the green "?" on the map (src/story.js _pointers writes those marks; nothing else
//   decides "where next", so the map and the mouse always agree). Out in the snow before you have ever been in, it goes
//   to the vent by the front doors. The way it runs is the map's own route (G.nav.route: doors, stairs, lifts, jumps).
//   When it comes out: after a step of the story is done (the "?" moves on), or when you have made no headway towards the
//   mark for a while (about half a minute, a little more or less each time). Never while something else has you: a look,
//   a cutscene, a race, the heist, the lockdown chase, the voyage. The one exception in the lockdown: the generator hall's
//   breakers, after the loader and until the power is on; then it goes to the nearest breaker not yet thrown
//   (src/baserunplan.js R.breakers). And before the loader it SITS by the loader's shutter, the goal, waiting there from
//   the moment the toy comes up to the concourse (a target with `sit`: src/baserun.js lead). Robots about do not send it
//   away (the redesign of 2026-12-07: "the guide mouse stays visible near robots"): only a catch, a grab or a cut does.
//   What it costs: one small figure, its halo and a pool of light (no light added, the glow is the fur's own and additive),
//   a route worked out when it comes out and again only if you leave the way. Nothing at all while it is away.
//
// For tests: G.guide = { state, target, show(), hide(), at, way, s }.

import * as THREE from 'three';
import { feature } from './features.js';
import { buildMouse, furMaterial, poseTail, TAIL_ROOT } from './mice.js';
import * as TX from './textures.js';
import { MOTIF, hz } from './motif.js';
import { groundAt } from './plan.js';

const SCALE = 2.2;
const GREEN = new THREE.Color(0.45, 1, 0.55);
const LEAD = 4.2;            // how far ahead of the toy it likes to be, along the way
const WAIT = 7.5;            // further ahead than this, it stops and looks back
const RUN = 5.6;             // its best speed, m/s (a mouse's scurry, quicker than a careful toy)
const NEAR_GOAL = 3.2;       // the toy this close to the mark: the mouse has done its job
const OFF_WAY = 7;           // the toy this far off the way for a while: the way is worked out again

feature({
  id: 'guide',
  init(k) {
    const G = k.G, me = this;
    this.k = k; this.state = 'away'; this.cool = 6; this.best = Infinity; this.idle = 0; this.lostAfter = 30; this.tick = 0; this.key = null;
    const g = this.g = new THREE.Group(); g.name = 'guide mouse'; g.rotation.order = 'YXZ';
    const rig = buildMouse(furMaterial()); this.fig = rig.fig; this.ears = rig.ears; this.legs = rig.legs; this.tail = rig.tail;
    this.fig.scale.setScalar(SCALE); g.add(this.fig);
    const glow = TX.radial(0, 1.2);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GREEN, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.halo.position.set(0, 0.06, 0); this.halo.scale.setScalar(0.4); g.add(this.halo);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, color: GREEN.clone().multiplyScalar(0.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    this.pool.scale.setScalar(2.2); this.pool.renderOrder = 2;
    k.group.add(g, this.pool);
    this.gait = 0; this.tph = 0; this.pitch = 0; this.spd = 0; this.fade = 0; this.yaw = 0; this.chirpT = 0;
    // compiled now, behind the loading bar, not the first time it comes out (iOS stalls on a first draw: G.warm)
    g.visible = this.pool.visible = true; g.position.set(0, -50, 0); this.pool.position.set(0, -50, 0);
    const warm = G.warm ? G.warm(k.group) : null;
    (warm && warm.then ? warm : Promise.resolve()).then(() => { if (me.state === 'away') { g.visible = me.pool.visible = false; } });
    G.guide = {
      get state() { return me.state; }, get target() { return me.target; }, get at() { return me.state === 'away' ? null : { x: g.position.x, y: g.position.y, z: g.position.z }; },
      get way() { return me.state === 'away' || !me.P ? null : me.P.map((q, i) => ({ x: q.x, y: q.y, z: q.z, stop: q.stop, s: me.C[i] })); },
      get s() { return me.s; },
      show: () => me._out(true), hide: () => me._in(),
    };
  },
  reset() { this._in(true); this.best = Infinity; this.idle = 0; this.cool = 6; this.key = null; },

  // ---- where next: the story's mark nearest you on your own level (or, outside before ever being in, the vent)
  _target() {
    const G = this.k.G, p = this.k.pos;
    if (G.plan.locked && !this.k.room) {      // (shut out in the snow; once in by the vent, the story's marks lead)
      const v = G.plan.vent;      // (src/plan.js: the lobby's vent, x0 out in the snow, x1 the lobby's west wall)
      if (v) return { x: Math.min(v.x0, v.x1) - 1.2, y: 0, z: (v.z0 + v.z1) / 2, key: 'vent' };      // (just outside the hole in the wall)
    }
    // On the run to the ship, the loader down and the power still off: the generator hall's breakers, the nearest not yet thrown
    // (src/baserunplan.js R.breakers, on the walls; the mouse goes to the floor in front of one). The owner, via the coordinator, 2026-12-05.
    const B = G.baserun, R = G.plan.finale && G.plan.finale.run;
    this.breakers = false;
    // the run's own lead (src/baserun.js lead): the loader's safe bay while the loader is to come; a room's one thing
    // (src/baserooms.js). Out whenever the way is clear, as for the breakers.
    { const Ld = B && B.lead && B.lead(); if (Ld) { this.breakers = true; return Ld; } }
    if (B && B.st && R && R.breakers && R.power && B.st.giant && !B.st.power && Math.abs(p.y - R.power.y) < 4 && Math.hypot(p.x - (R.power.x0 + R.power.x1) / 2, p.z - (R.power.z0 + R.power.z1) / 2) < 70) {      // (in the base: not thrown out into the SL9 bin, at the same depth)
      let bb = null, bbd = Infinity;
      R.breakers.forEach((b, i) => { if (B.st.breakers && B.st.breakers[i]) return; const x = b.x + b.nx * 1.1, z = b.z + b.nz * 1.1, d = Math.hypot(x - p.x, z - p.z); if (d < bbd) { bbd = d; bb = { x, y: R.power.y, z, key: 'breaker' + i }; } });
      if (bb) { this.breakers = true; return bb; }
    }
    let best = null, bd = Infinity;
    for (const m of G.mapMarks || []) {
      if (!m.story) continue;
      const d = Math.hypot(m.x - p.x, m.z - p.z) + Math.abs((m.y || 0) - p.y) * 12;
      if (d < bd) { bd = d; best = m; }
    }
    if (!best) return null;
    // the floor under the mark (a picture's mark is at the height of the picture; the mouse stops on the floor below it, never in front of its face)
    const y = best.y || 0, r = (G.plan.rooms || []).find(r => best.x >= r.x0 && best.x <= r.x1 && best.z >= r.z0 && best.z <= r.z1 && y > r.y - 0.3 && y < (r.top != null ? r.top : r.y + 6));
    return { x: best.x, y: r ? r.y : y, z: best.z, key: `${best.x.toFixed(1)},${best.z.toFixed(1)}` };
  },
  _busy() {
    const G = this.k.G;
    return G.state !== 'play' || !!G.cutscene || !!G.held || !!G.study || !!G.voyage || !!(G.baserun && G.baserun.alarm && !this.breakers) || !!(G.race && G.race.active) || !!(G.heist && G.heist.active)
      || !!(G.entry && G.entry.busy && G.entry.stage !== 'wait') || !!(G.finale && G.finale.launch && G.finale.launch.run)
      || !!(G.snowball && G.snowball.mode && G.snowball.mode !== 'idle');      // (dancing at the band shell: not a second mouse by the stage while one may be dancing on it, src/bandshell.js VS)
  },
  _chased() { return false; },      // (it used to keep clear of the lockdown's robots: away exactly when a child needed it. It stays now)
  _far(t) { const p = this.k.pos; return Math.hypot(t.x - p.x, t.z - p.z) + Math.abs(t.y - p.y) * 4; },

  update(dt, k) {
    const G = k.G;
    if (!dt) return;
    this.cool = Math.max(0, this.cool - dt);
    if ((this.tick -= dt) <= 0) {
      this.tick = 1;
      const t = this._target();
      if (!t) { this.target = null; this.key = null; if (this.state !== 'away') this._in(); }
      else {
        this.target = t;
        // a step of the story done: the mark has moved on (not the first mark of the night: that one you are shown by the map)
        if (this.key && t.key !== this.key) { this.best = Infinity; this.idle = 0; this.key = t.key; if (this.state !== 'away') this._in(); this.cool = 0; this.pending = 3; }
        else if (!this.key) { this.key = t.key; if (t.key === 'vent') { this.cool = 0; this.pending = 4; } }      // (shut out at the start: it comes for the vent at once; 22 of 45 never got in, 2026-12-06)
        const d = this._far(t);
        if (d < this.best - 1.5) { this.best = d; this.idle = 0; } else this.idle += 1;
        if (this.pending && --this.pending <= 0) { this.pending = 0; if (d > (this.breakers ? 5 : 12) && !(this.breakers && this._chased())) this._out(); }
        if (this.state === 'away' && this.idle > (t.key === 'vent' ? 12 : this.lostAfter) && !this.cool && d > 10) this._out();
        else if (this.state === 'away' && this.breakers && !this.cool && d > 5 && !this._chased()) this._out();      // (the breakers: out whenever the way is clear)
      }
    }
    if (this.target && this.target.sit && !this._busy() && (this.state === 'away' || this.state === 'lead')) this._sit(this.target);
    if (this.state === 'sit' && (!this.target || !this.target.sit || this.target.key !== this.sitKey)) this._in();
    if (this.state === 'away') return;
    if (this._busy() || !this.target) this._in();      // (and it fades out below: never left half there)
    this._run(dt, k);
  },

  // ---- out: the way worked out, the mouse put on it a little ahead of the toy
  _out(force) {
    const G = this.k.G, t = this.target || this._target();
    if (!t || (!force && this._busy()) || !G.nav) return false;
    const p = this.k.pos;
    let path = null;      // (route gives { pts: [{ x, y, z, i?, how?, thru? }], length, ... }: src/map.js)
    try { const r = G.nav.route({ x: p.x, y: p.y, z: p.z }, { x: t.x, y: t.y, z: t.z }); path = r && r.pts; } catch (e) { path = null; }
    if (!path || path.length < 2) { this.cool = 12; return false; }
    const P = path.map(q => ({ x: q.x, y: q.y, z: q.z, stop: !!q.how || !!q.thru })), C = [0];
    for (let i = 1; i < P.length; i++) C.push(C[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + Math.abs(P[i].y - P[i - 1].y));
    this.P = P; this.C = C; this.len = C[C.length - 1];
    if (this.len < NEAR_GOAL + 1) { this.cool = 15; return false; }
    this.sToy = 0; this.s = Math.min(this.len, 2.2); this.offFor = 0; this.waitAt = -1; this.spd = 0;
    this.state = 'lead'; this.fade = 0; this.g.visible = this.pool.visible = true; this.lostAfter = 25 + Math.random() * 15;
    this._place(); this.yaw = this._head();
    this._chirp(2);
    return true;
  },
  // Sat at a place, waiting there (a target with `sit`): put there at once, sat up, turned to the toy, until the target moves on.
  _sit(t) {
    this.state = 'sit'; this.sitKey = t.key; this.fade = 0; this.spd = 0; this.pitch = -0.38;
    this.g.position.set(t.x, t.y + 0.002, t.z); this.g.visible = this.pool.visible = true;
    const p = this.k.pos; this.yaw = Math.atan2(p.x - t.x, p.z - t.z);
    this._chirp(2);
  },
  _in(now, cool) {
    if (this.state === 'away') return;
    this.nextCool = cool;
    if (now) { this.state = 'away'; this.g.visible = this.pool.visible = false; return; }
    this.state = 'leaving';
  },

  // where on the way s metres is: x, y, z, and the index of the leg
  _at(s) {
    const P = this.P, C = this.C; let i = 1; while (i < P.length - 1 && C[i] < s) i++;
    const a = P[i - 1], b = P[i], L = C[i] - C[i - 1] || 1, f = Math.max(0, Math.min(1, (s - C[i - 1]) / L));
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, i, hx: b.x - a.x, hz: b.z - a.z };
  },
  _head() { const q = this._at(Math.min(this.len, this.s + 0.3)); return Math.atan2(q.hx, q.hz); },
  // On the ground under it, not on the straight line between the route's points: the route knows floors and steps, not
  // the lie of the land, so outdoors it would run through a snow pile or a bank (src/winter.js) instead of over it.
  _place() {
    const q = this._at(this.s), gy = groundAt(this.k.plan, q.x, q.z, q.y + 0.25);
    this.g.position.set(q.x, (Number.isFinite(gy) && gy > q.y - 0.5 && gy < q.y + 3 ? gy : q.y) + 0.002, q.z);
  },
  // how far along the way the toy is (near where it was last), and how far off the way
  _project() {
    const P = this.P, C = this.C, p = this.k.pos; let best = Infinity, bs = this.sToy;
    for (let i = 1; i < P.length; i++) {
      if (C[i] < this.sToy - 12 || C[i - 1] > this.sToy + 30) continue;
      const a = P[i - 1], b = P[i], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
      const f = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2)), x = a.x + dx * f, z = a.z + dz * f, y = a.y + (b.y - a.y) * f;
      const d = Math.hypot(p.x - x, p.z - z) + Math.abs(p.y - y) * 2;
      if (d < best) { best = d; bs = C[i - 1] + (C[i] - C[i - 1]) * f; }
    }
    return { s: bs, off: best };
  },

  _run(dt, k) {
    const g = this.g;
    if (this.state === 'sit') {
      this.fade = Math.min(1, this.fade + dt * 2.5); this.spd = 0;
      const p = k.pos, at = g.position;
      this.yaw = turn(this.yaw, Math.atan2(p.x - at.x, p.z - at.z), dt * 6); this.pitch += (-0.38 - this.pitch) * Math.min(1, dt * 6);
      if ((this.chirpT -= dt) <= 0 && Math.hypot(p.x - at.x, p.z - at.z) > 3.5) { this.chirpT = 2.2; this._chirp(1); }
    } else if (this.state === 'leaving' || this.state === 'there') {
      // sat up, flared, and gone: shrinks away into its own light
      this.fade = Math.max(0, this.fade - dt * (this.state === 'there' ? 0.9 : 2.4));
      this.pitch += (-0.38 - this.pitch) * Math.min(1, dt * 6); this.spd = 0;
      if (this.fade <= 0) { this.state = 'away'; g.visible = this.pool.visible = false; this.cool = this.nextCool != null ? this.nextCool : 20; this.nextCool = null; this.best = Infinity; this.idle = 0; return; }
    } else {
      this.fade = Math.min(1, this.fade + dt * 2.5);
      const pr = this._project(); this.sToy = pr.s;
      // the toy has gone off another way (or up a lift): the way is worked out again from where it is
      this.offFor = pr.off > OFF_WAY ? this.offFor + dt : 0;
      if (this.offFor > 3) { this.offFor = 0; this.state = 'away'; g.visible = this.pool.visible = false; this._out(true); return; }
      // in the lockdown, it keeps clear of the chase: a robot near it or near you, and it is gone (back when the way is clear)
      const toGoal = this._far(this.target);
      if (toGoal < NEAR_GOAL || this.s >= this.len - 0.05 && this.sToy > this.len - 6) { this.state = 'there'; this.fade = Math.max(this.fade, 1.6); this._chirp(3); }
      // where it would like to be: a little ahead of the toy, but never past a turn in the way the toy has not reached
      let want = Math.min(this.len, this.sToy + LEAD);
      if (this.waitAt >= 0 && this.sToy < this.waitAt - 2.6) want = Math.min(want, this.waitAt); else this.waitAt = -1;
      if (this.waitAt < 0) for (let i = 1; i < this.P.length - 1; i++) if (this.P[i].stop && this.C[i] > this.s + 0.2 && this.C[i] <= want && this.sToy < this.C[i] - 3) { this.waitAt = this.C[i]; want = this.C[i]; break; }
      const ahead = this.s - this.sToy, gap = want - this.s;
      const go = gap > 0.15 && ahead < WAIT;
      const target = go ? Math.min(RUN, 1.6 + gap * 1.6) : 0;
      this.spd += (target - this.spd) * Math.min(1, dt * (target > this.spd ? 8 : 12));
      this.s = Math.min(this.len, this.s + this.spd * dt);
      this._place();
      if (this.spd > 0.3) { this.yaw = turn(this.yaw, this._head(), dt * 14); this.pitch += (0 - this.pitch) * Math.min(1, dt * 10); }
      else {
        // stopped: turned to the toy, sat up, a squeak now and then while you are far
        const p = k.pos, at = g.position;
        this.yaw = turn(this.yaw, Math.atan2(p.x - at.x, p.z - at.z), dt * 6); this.pitch += (-0.38 - this.pitch) * Math.min(1, dt * 6);
        if ((this.chirpT -= dt) <= 0 && Math.hypot(p.x - at.x, p.z - at.z) > 3.5) { this.chirpT = 2.2; this._chirp(1); }
      }
    }
    g.rotation.y = this.yaw; g.rotation.x = this.pitch;
    const bob = this.spd > 0.3 ? Math.abs(Math.sin(k.G.t * 30)) * 0.006 : 0;
    g.position.y += bob;
    this._pose(dt);
    const f = this.state === 'there' ? Math.min(1, this.fade) : this.fade, fl = this.state === 'there' ? Math.max(0, this.fade - 1) * 1.6 : 0;
    this.fig.scale.multiplyScalar(Math.max(0.001, f));
    this.halo.scale.setScalar((0.4 + fl * 0.5) * Math.max(0.001, f) * (1 + 0.08 * Math.sin(k.G.t * 5)));
    this.halo.material.opacity = 0.55 * f + fl * 0.4;
    this.pool.position.set(g.position.x, g.position.y - bob + 0.004, g.position.z); this.pool.scale.setScalar((2.2 + fl) * Math.max(0.001, f)); this.pool.material.opacity = 0.85 * f;
  },
  // the scurry (as src/mice.js: legs in diagonal pairs, the body bunching, ears back, the tail whipping), and sat up still
  _pose(dt) {
    const R = Math.min(1, this.spd / 2.5);
    this.gait += dt * Math.PI * 2 * (R ? 3 + this.spd * 1.3 : 0);
    const sitting = this.pitch < -0.25;
    for (let i = 0; i < 4; i++) {
      const pair = i === 0 || i === 3 ? 0 : Math.PI, want = Math.sin(this.gait + pair) * 0.95 * R + (sitting && i < 2 ? -0.7 : 0);
      this.legs[i].rotation.x += (want - this.legs[i].rotation.x) * Math.min(1, dt * (R > 0.2 ? 40 : 10));
    }
    const c = Math.sin(this.gait * 2) * R; this.fig.scale.set(SCALE * (1 - 0.03 * c), SCALE * (1 - 0.05 * c), SCALE * (1 + 0.08 * c));
    this.ears.forEach(e => { const r = e.userData.rest; e.rotation.set(r.x - 0.75 * R, r.y, r.z); });
    this.tph += dt * (R ? 10 + this.spd : 4);
    this.tail.rotation.x = -this.g.rotation.x;
    poseTail(this.tail.geometry, this.tph, 0.012 + 0.03 * (1 - R), 0.03 * (1 - R), TAIL_ROOT[1]);
  },
  _chirp(n) {
    const s = this.k.synth; if (!s) return;
    for (let i = 0; i < n; i++) s.note(hz(MOTIF[(i + 2) % MOTIF.length].midi + 24), 0.07, { type: 'sine', vol: 0.018, at: i * 0.09 });
  },
});

function turn(a, b, k) { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * Math.min(1, k); }
