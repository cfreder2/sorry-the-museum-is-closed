// The mice behind the TOP SECRET glass. (The owner, 2026-12-09: "inside all of the top secrete shoudl be mice you can
// rescue and run out and thank you".) The Director's pets got away (the cage plate says so, and src/mice.js has five of
// them loose in the museum), but not all of them: behind every TOP SECRET shutter (src/topsecret.js) two to four more are
// shut in with whatever the Director keeps there, sat about on the floor of the alcove, on the chair under the helmet, on
// the desk by the mug, in two of the little cages; one now and then up on its haunches with its paws to the glass.
//
// Roll the shutter up and they come to: they brighten, turn to the toy, sit up and squeak. The glass lifts a hand's
// breadth off the floor of the alcove and they are out under it, one after another, down off the kick plate and across
// the floor to the toy. They gather round the front of it, and each in turn sits right up on its haunches, paws
// together, gives a little hop and its squeak (between them, the notes of the craft's call, src/motif.js), and a small
// heart goes up over it: "Thank you!", once. Then they are off to a hole gnawed in the foot of the alcove, beside its
// post, and in, one at a time, and gone. If the toy is not there to be thanked (it has driven off), they go straight to the
// hole. Once a game: the alcove is empty from then on and its glass stays up ('after-hours.topsecret' keeps it, with
// what has been opened; a new game shuts them all in again).
//
// The mice are src/mice.js's own (buildMouse, the glowing fur), the same size and the same squeaks. They are drawn as
// instances, every alcove's together: four instanced meshes for the bodies, ears and legs, one for the pools of light
// under them, one tail each (it bends), and a few hearts as points. Only while a shutter near the toy is up and its
// mice are still in it or out: nothing is drawn or ticks otherwise. Never while a scene, a look or a robot's grip has the
// toy (it waits). Reduce motion: no hops of joy, no twitching ears or sniffing, the hearts barely rise.
//
// Places are in the alcove's own frame (src/topsecret.js's group: x across it, y up from the floor of the room, z out of
// it towards the room, the front of the alcove at z = 0, its back at -0.95, its floor raised Y0 above the room's).

import * as THREE from 'three';
import { buildMouse, furMaterial, poseTail, TAIL_ROOT } from './mice.js';
import { MOTIF, hz } from './motif.js';
import * as TX from './textures.js';

const SCALE = 1.75;                  // (src/mice.js: a well-fed mouse, bigger than life)
const Y0 = 0.12;                     // the floor of the alcove, over its kick plate (src/secretfit.js, xSecret)
const LIFT = 0.2;                    // how far the glass goes up to let them out
const SP = 1.9;                      // how fast they run, m/s
const MAX = 12;                      // mice drawn at once (two alcoves' worth and some)
const HOLE = 0.74;                   // the hole: this far either side of the middle, in the kick plate
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

// Where they are shut in, for each kind of alcove: [x, y, z, which way it faces, the way out of where it sits (points
// to go by, before the gap under the glass), up on its haunches at the glass]. The first in each list are the ones up
// on something; an alcove has two to four of them, so the first two are always there.
const SPOTS = {
  cell: [[-0.45, Y0, -0.42, 0.6], [0.3, Y0, -0.5, -0.4], [-0.1, Y0, -0.17, 0, null, true], [0.62, Y0, -0.25, -1.2]],
  robots: [[-0.3, Y0, -0.13, 1.4], [0.32, Y0, -0.12, -1.6], [-0.7, Y0, -0.17, 0, null, true], [0.75, Y0, -0.14, -0.8]],
  // on the chair under the helmet, facing the easel; in front of the easel; by the glass
  amp: [[-0.46, 0.62, -0.47, 1.57, [[-0.3, 0.62, -0.47], [0.02, Y0, -0.42]]], [0.45, Y0, -0.3, -0.5], [-0.35, Y0, -0.17, 0, null, true], [0.7, Y0, -0.14, -1.0]],
  scanner: [[-0.45, Y0, -0.4, 0.3], [0.2, Y0, -0.3, -0.6], [0.6, Y0, -0.17, 0, null, true], [-0.1, Y0, -0.2, 0.1]],
  // on the desk between the mug and the keyboard; under the desk; by the glass
  monitors: [[-0.42, 0.78, -0.45, 0.3, [[-0.42, 0.78, -0.31]]], [0.25, Y0, -0.35, -0.4], [-0.15, Y0, -0.17, 0, null, true], [0.6, Y0, -0.15, -1.1]],
  // in two of the little cages (out by the gap the door left), and on the floor in front of them
  cage: [[-0.27, 0.66, -0.66, 0.5, [[-0.06, 0.66, -0.66], [-0.06, 0.66, -0.42]]], [0.15, 0.22, -0.66, 0.4, [[0.36, 0.22, -0.66], [0.36, 0.22, -0.42]]], [-0.33, Y0, -0.25, 0.6], [0.55, Y0, -0.17, 0, null, true]],
};

// A heart, for the points that go up over a mouse as it says thank you; and the hole they leave by.
function heartTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const heart = (s) => { g.beginPath(); g.moveTo(32, 50 * s + 32 * (1 - s)); g.bezierCurveTo(32 - 30 * s, 34 - 4 * s, 32 - 22 * s, 10 + 22 * (1 - s), 32, 22 + 10 * (1 - s)); g.bezierCurveTo(32 + 22 * s, 10 + 22 * (1 - s), 32 + 30 * s, 34 - 4 * s, 32, 50 * s + 32 * (1 - s)); g.fill(); };
  g.shadowColor = '#fff'; g.shadowBlur = 8; g.fillStyle = 'rgba(255,255,255,.55)'; heart(1.05);
  g.shadowBlur = 0; g.fillStyle = '#fff'; heart(0.9);
  return new THREE.CanvasTexture(c);       // (white: the colour is the points' own)
}
function holeTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d');
  // gnawed: an arch with a ragged edge, dark inside, a lighter rim of bare metal round it
  const edge = (r, jag) => { g.beginPath(); g.moveTo(32 - r, 48); for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI, rr = r + (i % 2 ? jag : -jag * 0.5); g.lineTo(32 + Math.cos(a) * rr, 48 - Math.sin(a) * rr * 1.25); } g.lineTo(32 + r, 48); g.closePath(); g.fill(); };
  g.fillStyle = '#3d4246'; edge(28, 2.5);
  g.fillStyle = '#050605'; edge(24.5, 2);
  return new THREE.CanvasTexture(c);
}

// Hearts going up: a few points that fade.
class Hearts {
  constructor(group, max = 12) {
    this.max = max; this.i = 0; this.live = 0;
    this.p = new Float32Array(max * 3).fill(-999); this.c = new Float32Array(max * 3); this.age = new Float32Array(max).fill(9);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, map: heartTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false }));
    this.points.frustumCulled = false; this.points.visible = false; this.points.renderOrder = 8; group.add(this.points);
  }
  emit(v) { const i = this.i = (this.i + 1) % this.max; this.p.set([v.x, v.y, v.z], i * 3); this.age[i] = 0; this.live = 1; this.points.visible = true; }
  update(dt, calm) {
    if (!this.live) return;
    let alive = 0;
    for (let i = 0; i < this.max; i++) {
      const j = i * 3; if (this.age[i] >= 1.4) { if (this.c[j]) { this.c[j] = this.c[j + 1] = this.c[j + 2] = 0; this.p[j + 1] = -999; } continue; }
      alive++; this.age[i] += dt; this.p[j + 1] += dt * (calm ? 0.03 : 0.22);
      const f = this.age[i] / 1.4, b = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
      this.c[j] = 1.0 * b; this.c[j + 1] = 0.38 * b; this.c[j + 2] = 0.58 * b;      // pink
    }
    this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true;
    if (!alive) { this.live = 0; this.points.visible = false; }
  }
}

const _H = new THREE.Matrix4(), _F = new THREE.Matrix4(), _B = new THREE.Matrix4(), _W = new THREE.Matrix4(), _M = new THREE.Matrix4(), _T = new THREE.Matrix4();
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3(), _c = new THREE.Color();
const _X = new THREE.Vector3(1, 0, 0);

export class SecretMice {
  constructor(k) {
    this.k = k; this.mat = furMaterial(); this.drawn = []; this.tails = new Set(); this.shown = false;
    const rig = buildMouse(this.mat), mk = (geo, n) => {
      const m = new THREE.InstancedMesh(geo, this.mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, _c.setRGB(1, 1, 1));
      m.frustumCulled = false; m.count = 0; m.visible = false; k.group.add(m); return m;
    };
    this.inst = [mk(rig.fig.children[0].geometry, MAX), mk(rig.ears[0].geometry, MAX * 2), mk(rig.legs[0].geometry, MAX * 2), mk(rig.legs[2].geometry, MAX * 2)];
    this.inst[0].name = 'TOP SECRET mice';
    // the light they give, on whatever they are on
    const pm = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.2), color: new THREE.Color(0.32, 1, 0.42).multiplyScalar(0.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm, MAX); this.pool.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.pool.setColorAt(0, _c.setRGB(1, 1, 1));
    this.pool.frustumCulled = false; this.pool.count = 0; this.pool.visible = false; this.pool.renderOrder = 2; k.group.add(this.pool);
    this.hearts = new Hearts(k.group);
    this.sparks = k.puffs(48, { color: 0xc8ffd2, size: 0.05 });
    this.holeMat = new THREE.MeshBasicMaterial({ map: holeTex(), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.holeGeo = new THREE.PlaneGeometry(0.17, 0.11).translate(0, 0.055, 0);
  }

  // An alcove's mice, shut in. (n: a number of its own, for how many and which way round.)
  add(r, n) {
    const S = SPOTS[r.kind]; if (!S) { r.mice = []; return; }
    const count = 2 + n % 3, rnd = TX.rng(1000 + n);
    r.side = n % 2 ? 1 : -1;
    const hole = new THREE.Mesh(this.holeGeo, this.holeMat); hole.position.set(r.side * HOLE, 0, 0.004); r.g.add(hole);
    r.mice = S.slice(0, count).map((s, i) => {
      const rig = buildMouse(this.mat); rig.fig.remove(rig.tail); rig.tail.matrixAutoUpdate = false; rig.tail.visible = false; rig.tail.frustumCulled = false; r.g.add(rig.tail);
      return { i, r, s, rig, sc: SCALE * (0.86 + rnd() * 0.22), pace: SP * (0.9 + rnd() * 0.2), hi: 2350 + rnd() * 1100, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, bob: 0, gy: 0, t: rnd() * 9,
        state: 'caged', b: 0.5, wantB: 0.5, path: null, pi: 0, hop: null, spd: 0, moving: false, gait: 0, run: 0, begK: 0, tph: rnd() * 6, earT: rnd() * 2, twitch: 0, earWhich: 0, look: 0, fidget: 1 + rnd() * 2, shrink: 1, sq: 0 };
    });
    this.cage(r);
  }
  // Back where they were shut in, the glass down. (A new game; and the start.)
  cage(r) {
    r.res = null;
    for (const m of r.mice || []) {
      const [x, y, z, yaw] = m.s; m.x = x; m.y = m.gy = y; m.z = z; m.yaw = m.look = yaw; m.pitch = m.s[5] ? -0.85 : -0.1; m.begK = m.s[5] ? 1 : 0;
      m.state = 'caged'; m.b = m.wantB = 0.5; m.path = null; m.hop = null; m.spd = 0; m.shrink = 1; m.sq = 0;
    }
    this.glass(r, r.freed ? 1 : 0);
  }
  glass(r, f) { r.lift = f; const y = (r.y0 + r.y1) / 2 + LIFT * ease(f); if (r.glass) r.glass.position.y = y; if (r.tint) r.tint.position.y = y; }
  // Shut in, behind glass that has not been lifted: the shutter is up and nothing has started.
  caged(r) { return !!(r.mice && r.mice.length) && r.open && r.k >= 1 && !r.freed && !r.res; }
  // Let them out.
  free(r, k) {
    if (r.res || r.freed || !r.mice || !r.mice.length) return;
    r.res = { t: 0, T1: null, said: false, glass: false, done: null };
    r.mice.forEach((m, i) => { m.state = 'wake'; m.wantB = 1; m.wake = i * 0.12 + Math.random() * 0.05; m.go = 1.2 + i * 0.28 + Math.random() * 0.1; });
  }
  // Got away without anybody seeing the rest (the toy went off; a new night): gone, as if it had all been played.
  finish(r) { if (r.freed || !r.mice || !r.mice.length) return; r.res = null; r.freed = true; for (const m of r.mice) m.state = 'gone'; this.glass(r, 1); if (this.onFreed) this.onFreed(r); }
  count(freedOnly) { let n = 0; for (const r of this.list || []) if (!freedOnly || r.freed) n += (r.mice || []).length; return n; }

  // ---------------------------------------------------------------- each frame, for an alcove near the toy
  tick(r, dt, k, busy) {
    if (!r.mice || !r.mice.length || r.freed || r.k <= 0.02) return;
    for (const m of r.mice) if (m.state !== 'gone') this.drawn.push(m);
    if (busy) return;
    const R = r.res, calm = !!(k.G.set && k.G.set.reduce), s = k.synth;
    // the toy, in the alcove's frame; and whether it is here to be thanked
    const p = k.pos, dx = p.x - r.x, dz = p.z - r.z, tx = dx * r.fz - dz * r.fx, tz = dx * r.fx + dz * r.fz;
    const here = Math.abs(p.y - r.y) < 1.5 && tz > 0.15 && Math.hypot(tx, tz) < 4.5;
    const toy = { x: tx, z: tz, here, rad: (k.v && k.v.radius) || 0.2 };
    if (R) {
      R.t += dt;
      // the glass lifts (a catch, a hiss, a knock as it stops)
      if (R.t > 0.75 && r.lift < 1) {
        if (!R.glass) { R.glass = true; if (s) { s.note(1250, 0.04, { type: 'square', vol: 0.018 }); s.noise(0.45, { vol: 0.035, lp: 2600, at: 0.03 }); s.note(95, 0.16, { type: 'square', vol: 0.03, at: 0.48 }); } }
        this.glass(r, Math.min(1, r.lift + dt / 0.5));
      }
      // all out and round the toy (or long enough): thank it
      if (R.T1 == null) {
        const waiting = r.mice.filter(m => m.state === 'wait').length, still = r.mice.filter(m => m.state === 'wake' || m.state === 'out' || m.state === 'caged').length;
        if ((waiting && !still) || (waiting && R.t > 7)) R.T1 = R.t;
      }
      if (R.T1 != null && !R.said && R.t > R.T1 + 0.1 && here) { R.said = true; k.say('Thank you!', 0, 2.4); }
      if (r.mice.every(m => m.state === 'gone')) { r.res = null; r.freed = true; if (s) s.chime([1568, 2093, 2637], { vol: 0.03, gap: 0.11, dur: 0.8 }); if (this.onFreed) this.onFreed(r); return; }
    }
    for (const m of r.mice) if (m.state !== 'gone') this._step(m, r, R, dt, k, toy, calm);
  }

  _step(m, r, R, dt, k, toy, calm) {
    m.t += dt;
    const s = k.synth, turn = (want, rate) => { m.yaw += wrap(want - m.yaw) * Math.min(1, dt * rate); }, toToy = Math.atan2(toy.x - m.x, toy.z - m.z);
    const sit = (want, rate = 6) => { m.pitch += (want - m.pitch) * Math.min(1, dt * rate); }, beg = (want, rate = 8) => { m.begK += (want - m.begK) * Math.min(1, dt * rate); };
    m.b += (m.wantB - m.b) * Math.min(1, dt * 4);
    m.bob = 0; m.moving = false; let wag = 2;
    if (m.state === 'caged') {
      // shut in: sniffing about, a look round now and then; the one at the glass up on its haunches, paws to it
      if (m.s[5]) { sit(-0.85); beg(1); turn(0, 3); m.bob = calm ? 0 : Math.max(0, Math.sin(m.t * 3)) * 0.004; }
      else {
        sit(-0.12 + (calm ? 0 : Math.sin(m.t * 2.3) * 0.05)); beg(0);
        if (!calm) m.bob = Math.max(0, Math.sin(m.t * 9)) * 0.003;
        if ((m.fidget -= dt) < 0) { m.fidget = 1.5 + Math.random() * 2.5; m.look = m.s[3] + (Math.random() - 0.5) * 1.6; }
        turn(m.look, 2.5);
      }
    } else if (m.state === 'wake') {
      // it has seen the toy: up, turned to it, a squeak; then out, when its turn comes
      turn(toy.here ? toToy : 0, 5); sit(-0.5); beg(0.3);
      if (!m.sq && R.t > m.wake) { m.sq = 1; this._chirp(k, m, [1, 1.12, 1.27]); }
      if (R.t > m.go && r.lift > 0.8) this._out(m, r, toy);
    } else if (m.state === 'out' || m.state === 'leave') {
      sit(0, 12); beg(0, 12);
      const done = this._follow(m, dt);
      m.moving = !!m.path && !m.hop; wag = 6 + m.spd * 2;
      if (done) {
        if (m.state === 'leave') { m.state = 'gone'; if (s) { s.noise(0.08, { vol: 0.022, lp: 3000 }); s.note(m.hi * 1.3, 0.04, { type: 'sine', vol: 0.012, at: 0.05 }); } }
        else { m.state = 'wait'; m.spd = 0; m.wt = 0; }
      }
      // into the hole: smaller as it squeezes in
      if (m.state === 'leave' && m.path && m.pi === m.path.length - 1) m.shrink = Math.max(0.55, m.shrink - dt * 1.6);
    } else if (m.state === 'wait') {
      // round the toy, waiting for the others: turned to it, sat a little up, sniffing
      turn(toToy, 6); sit(-0.3); beg(0);
      if (!calm) m.bob = Math.max(0, Math.sin(m.t * 8)) * 0.003;
      if (R && R.T1 != null) { m.state = 'thank'; m.u0 = Math.max(R.t, R.T1 + m.i * 0.24); m.sq = 0; }
      if (!toy.here && (m.wt += dt) > 0.8) this._leave(m, r);      // (the toy has gone: no one to thank)
    } else if (m.state === 'thank') {
      // thank you: right up on its haunches, paws together, a hop (two, if it is pleased), its squeak and a heart
      const u = R.t - m.u0;
      turn(toToy, 8);
      if (u < 0) { sit(-0.3); beg(0); }
      else {
        sit(-0.66, 9); beg(1, 10); m.wantB = 1.3;
        if (!calm) { if (u < 0.3) m.bob = 0.075 * Math.sin(Math.PI * u / 0.3); else if (u > 0.55 && u < 0.8 && m.i % 2 === 0) m.bob = 0.045 * Math.sin(Math.PI * (u - 0.55) / 0.25); }
        if (!m.sq) {
          m.sq = 1; this._thanks(k, m, r);
          this.hearts.emit(this._world(r, m.x, m.y + 0.27 * m.sc / SCALE, m.z));
          const w = this._world(r, m.x, m.y + 0.1, m.z); this.sparks.emit(w.x, w.y, w.z, calm ? 2 : 7, { spread: 0.1, up: calm ? 0.1 : 0.5, life: 0.8, out: 0.25 });
        }
        if (u > 1.9 + m.i * 0.1) { m.wantB = 1; this._leave(m, r); }
      }
      wag = 1.5;
    }
    this._pose(m, dt, wag, calm);
  }

  // From where it was shut in, out under the glass and down to the floor; then to its place round the toy (or, if the
  // toy is not here, to the hole).
  _out(m, r, toy) {
    const [x, y, z] = m.s, P = [], via = m.s[4] || [];
    for (const v of via) P.push({ x: v[0], y: v[1], z: v[2] });
    const last = P.length ? P[P.length - 1] : { x, y, z }, gx = Math.max(-0.72, Math.min(0.72, last.x));
    if (last.y > Y0 + 0.03) P.push({ x: gx, y: Y0, z: Math.max(last.z + 0.2, -0.3) });      // (down off whatever it was up on)
    P.push({ x: gx, y: Y0, z: -0.1 }, { x: gx, y: Y0, z: -0.01 }, { x: gx * 0.92, y: 0, z: 0.22 });
    m.state = 'out'; m.spd = 0;
    if (toy.here) P.push(this._spot(m, r, toy));
    else { m.state = 'leave'; this._toHole(m, r, P); }
    m.path = P; m.pi = 0; m.hop = null;
  }
  _leave(m, r) { const P = [{ x: m.x, y: 0, z: m.z }]; this._toHole(m, r, P); m.path = P; m.pi = 1; m.hop = null; m.state = 'leave'; m.spd = Math.max(m.spd, 0.5); }
  _toHole(m, r, P) { const hx = r.side * HOLE; P.push({ x: hx + r.side * 0.04, y: 0, z: 0.3 }, { x: hx, y: 0, z: 0.06 }, { x: hx, y: 0, z: -0.18 }); }
  // Its place round the toy: an arc across the front of it, on the side towards the alcove, kept out of the alcove.
  _spot(m, r, toy) {
    const n = r.mice.length, R = toy.rad + 0.3, a0 = (m.i - (n - 1) / 2) * 0.62, fwd = Math.atan2(-toy.x * 0.25, -Math.max(0.3, toy.z));      // (facing the alcove, from where the toy is)
    let a = fwd + a0, px = toy.x + Math.sin(a) * R, pz = toy.z + Math.cos(a) * R;
    for (let g = 0; g < 8 && pz < 0.2; g++) { a += (a0 >= 0 ? 0.3 : -0.3); px = toy.x + Math.sin(a) * R; pz = toy.z + Math.cos(a) * R; }
    return { x: px, y: 0, z: Math.max(0.2, pz) };
  }
  // Along its path: a run on the flat, a hop where the next point is higher or lower. True at the end of it.
  _follow(m, dt) {
    const P = m.path; if (!P || m.pi >= P.length) return true;
    const q = P[m.pi];
    if (m.hop) {
      const h = m.hop; h.f = Math.min(1, h.f + dt / h.d);
      m.x = h.x + (q.x - h.x) * h.f; m.z = h.z + (q.z - h.z) * h.f; m.y = h.y + (q.y - h.y) * h.f + h.h * 4 * h.f * (1 - h.f);
      m.gy = h.f < 0.5 ? h.y : q.y;
      if (h.f >= 1) { m.hop = null; m.y = m.gy = q.y; m.pi++; }
      return m.pi >= P.length;
    }
    const dx = q.x - m.x, dy = q.y - m.y, dz = q.z - m.z, d = Math.hypot(dx, dz);
    if (Math.abs(dy) > 0.03) {
      m.hop = { x: m.x, y: m.y, z: m.z, f: 0, d: 0.26 + 0.2 * Math.sqrt(Math.abs(dy)) + d * 0.12, h: 0.05 + Math.max(0, dy) + 0.04 * d };
      if (d > 0.02) m.yaw = Math.atan2(dx, dz);
      return false;
    }
    m.spd += (m.pace - m.spd) * Math.min(1, dt * 8);
    const st = m.spd * dt;
    if (d > 0.01) m.yaw += wrap(Math.atan2(dx, dz) - m.yaw) * Math.min(1, dt * 16);
    if (d <= st) { m.x = q.x; m.z = q.z; m.y = m.gy = q.y; m.pi++; } else { m.x += dx / d * st; m.z += dz / d * st; }
    return m.pi >= P.length;
  }
  // Squeaks. Waking: a little rising question (src/scavengers.js's). Thank you: between them, in turn, the craft's call,
  // three octaves up (src/mice.js's squeak is two of its notes): the last of them has the long note at the end.
  _chirp(k, m, shape) { if (k.synth) shape.forEach((f, i) => k.synth.note(m.hi * f, 0.04, { type: 'sine', vol: 0.014, at: i * 0.06, attack: 0.004 })); }
  _thanks(k, m, r) {
    if (!k.synth) return;
    const n = r.mice.length, a = Math.floor(m.i * 5 / n), b = Math.floor((m.i + 1) * 5 / n);
    for (let j = a; j < b; j++) k.synth.note(hz(MOTIF[j].midi + 36), MOTIF[j].beats > 1 ? 0.16 : 0.05, { type: 'sine', vol: 0.017, at: (j - a) * 0.09 });
  }
  _world(r, x, y, z) { return _v.set(x, y, z).applyMatrix4(r.g.matrix); }

  // How it holds itself (src/mice.js's _pose, the same): a scurrying trot at a run (legs in diagonal pairs, the body
  // stretching and bunching, ears laid back, the tail whipping); still, a slow sway of the tail and a flick of an ear now
  // and then; sat up begging, the front paws together before its chest. In a hop, front paws reaching and hind legs out.
  _pose(m, dt, wag, calm) {
    const Rw = m.moving ? Math.min(1, m.spd / 1.6) : 0, hop = m.hop ? 1 : 0;
    m.gait += dt * Math.PI * 2 * (Rw ? 3 + m.spd * 1.3 : 0);
    m.run += (Rw - m.run) * Math.min(1, dt * 10);
    const R = m.run, ph = m.gait, sitting = m.pitch < -0.25, beg = m.begK, L = m.rig.legs;
    for (let i = 0; i < 4; i++) {
      const pair = i === 0 || i === 3 ? 0 : Math.PI, want = Math.sin(ph + pair) * 0.95 * R + (sitting && i < 2 ? -0.7 : 0) + (i < 2 ? beg * (-0.6 + (calm ? 0 : 0.12 * Math.sin(m.t * 13 + i * Math.PI))) : 0) + hop * (i < 2 ? -0.8 : 0.9);
      L[i].rotation.x += (want - L[i].rotation.x) * Math.min(1, dt * (R > 0.2 || hop ? 40 : 10));
      L[i].rotation.z += ((i === 0 ? 0.42 : i === 1 ? -0.42 : 0) * beg - L[i].rotation.z) * Math.min(1, dt * 10);
      L[i].updateMatrix();
    }
    const c = Math.sin(ph * 2) * R; m.sx = 1 - 0.03 * c; m.sy = 1 - 0.05 * c; m.sz = 1 + 0.08 * c;
    if ((m.earT -= dt) < 0) { m.earT = 0.8 + Math.random() * 2.2; m.twitch = calm ? 0 : 0.32; m.earWhich = Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2; }
    m.twitch = Math.max(0, m.twitch - dt);
    const down = m.state === 'caged' ? 0.3 : 0;      // (shut in, its ears are a little down)
    m.rig.ears.forEach((e, i) => {
      const rest = e.userData.rest, flick = !R && m.twitch > 0 && (m.earWhich === 2 || m.earWhich === i) ? Math.sin(m.twitch * 44) * 0.4 * (m.twitch / 0.32) : 0;
      e.rotation.set(rest.x - 0.75 * R - down + flick, rest.y, rest.z + flick * 0.5 * (i ? -1 : 1)); e.updateMatrix();
    });
    m.tph += dt * (R ? 10 + m.spd : wag * (calm ? 0.35 : 0.7));
    // the tail kept lying on the floor whichever way the body is tipped (in a hop it goes with the body)
    const p = m.pitch, drop = hop ? TAIL_ROOT[1] : TAIL_ROOT[1] * Math.cos(p) - TAIL_ROOT[2] * Math.sin(p) + m.bob / m.sc;
    m.tailX = -p * (1 - hop);
    poseTail(m.rig.tail.geometry, m.tph, 0.012 + 0.03 * (1 - R), 0.035 * Math.sin(m.tph * 0.23) * (1 - R), drop);
  }

  // ---------------------------------------------------------------- what is drawn this frame
  draw(dt, k) {
    const I = this.inst, calm = !!(k.G.set && k.G.set.reduce); let n = 0;
    const was = this.tails; this.tails = new Set();
    for (const m of this.drawn) {
      if (n >= MAX) break;
      const r = m.r, sc = m.sc * m.shrink;
      _H.compose(_p.set(m.x, m.y + m.bob + 0.002, m.z), _q.setFromEuler(_e.set(m.pitch, m.yaw, 0, 'YXZ')), _s.set(1, 1, 1));
      _F.makeScale(sc * (m.sx || 1), sc * (m.sy || 1), sc * (m.sz || 1));
      _B.multiplyMatrices(_H, _F); _W.multiplyMatrices(r.g.matrix, _B);
      _c.setRGB(m.b, m.b, m.b);
      I[0].setMatrixAt(n, _W); I[0].setColorAt(n, _c);
      for (let j = 0; j < 2; j++) { I[1].setMatrixAt(n * 2 + j, _M.multiplyMatrices(_W, m.rig.ears[j].matrix)); I[1].setColorAt(n * 2 + j, _c); }
      for (let j = 0; j < 2; j++) { I[2].setMatrixAt(n * 2 + j, _M.multiplyMatrices(_W, m.rig.legs[j].matrix)); I[2].setColorAt(n * 2 + j, _c); }
      for (let j = 0; j < 2; j++) { I[3].setMatrixAt(n * 2 + j, _M.multiplyMatrices(_W, m.rig.legs[j + 2].matrix)); I[3].setColorAt(n * 2 + j, _c); }
      // its tail, in the alcove's group
      const t = m.rig.tail; _T.makeRotationAxis(_X, m.tailX || 0).setPosition(TAIL_ROOT[0], TAIL_ROOT[1], TAIL_ROOT[2]);
      t.matrix.multiplyMatrices(_B, _T); t.matrixWorldNeedsUpdate = true; t.visible = true; this.tails.add(t);
      // and its light on what it is on
      _H.makeScale(0.5 * m.shrink, 1, 0.5 * m.shrink).setPosition(m.x, m.gy + 0.006, m.z); _W.multiplyMatrices(r.g.matrix, _H);
      this.pool.setMatrixAt(n, _W); this.pool.setColorAt(n, _c.setRGB(m.b * 0.6, m.b * 0.6, m.b * 0.6));
      n++;
    }
    for (const t of was) if (!this.tails.has(t)) t.visible = false;
    I[0].count = this.pool.count = n; I[1].count = I[2].count = I[3].count = n * 2;
    for (const o of [...I, this.pool]) { o.visible = n > 0; if (n) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } }
    this.drawn.length = 0;
    this.hearts.update(dt, calm); this.sparks.update(dt);
    this.shown = n > 0 || !!this.hearts.live || !!this.sparks.live;
  }
  // Compiled with the rest, not on the frame they are first seen.
  warm(on) {
    for (const o of [...this.inst, this.pool]) { o.visible = on; o.count = on ? 1 : 0; }
    this.hearts.points.visible = on;
    for (const r of this.list || []) for (const m of r.mice || []) m.rig.tail.visible = on;
  }
}
