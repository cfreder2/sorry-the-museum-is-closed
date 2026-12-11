// The mice of the Moon: the glowing mice of the museum (src/mice.js), the same green fur with its rim of light, a little
// bigger, and many of them. The Moon is theirs, and they love you: you brought the art.
//
//   followers   about ten, out to meet you when the toy rolls down the ramp: a cheer, hops, squeaks, then a loose trail
//               behind you wherever you go (the plain, the dome, the caves), never in the way. Stop, and they crowd round,
//               sit up, and now and then one nuzzles the toy. Under a drone they gather beneath it, looking up.
//   gallery     the rest, once the museum has opened: in the dome, stopping in front of each picture, a tilt of the head,
//               moving on, now and then two sharing one. Come in, and they turn to you.
//   workers     the base's own: at the consoles, round the saucers, in the garden, on the landing pad. They look up and wave
//               as you pass.
//
// How they move (the owner, 2026-12-05: "they just bounce around. Give them life."): they run, they do not bounce. A walk
// on diagonal pairs at a crawl, a bound (fore pair, then hind) at speed, the stride matched to the ground so feet do not
// slide; in scurries and stops when in no hurry, a sniff and a look round at each stop. Standing, each to its own clock:
// sniffing, looking round (the head first, the body after), up on its haunches, grooming its face, a scratch; ears
// flicking, the tail curling. They look at the toy as it goes by, freeze and then dash aside if it comes at them fast, and
// cheer with a twirl and paws going, once, not a hop loop. pose(m, k, dur) holds one ('sit', 'groom', 'beg', 'wave',
// 'reach', 'scratch', 'sniff') for whoever directs them.
//
// All of them are three instanced meshes (body, head, tail), rigged in the vertex shader (legs, paws, ears, nose, tail:
// see RIG), and two more for their glow (a halo, a pool on the ground). Nothing is lit by them: the glow is the fur's own
// and additive light.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOTIF, hz } from './motif.js';
import { radial } from './textures.js';
import { mouseHead, furMaterial } from './mice.js';

const SC = 2.0;                                   // a mouse here, bigger than life (the museum's are 1.75)
const TAU = Math.PI * 2;
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// ---- the figure: src/mice.js's mouse (its head and fur shared, mouseHead, furMaterial), cut at the neck so the head can turn,
// and its tail apart, so it can swing
const colour = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
const ball = (to, r, x, y, z, hex, sx = 1, sy = 1, sz = 1, w = 12, h = 8) => { const g = new THREE.SphereGeometry(r, w, h); g.scale(sx, sy, sz); g.translate(x, y, z); to.push(colour(g, hex)); };
const FUR = 0x8fd486, BELLY = 0xd2f5c4, PINK = 0xff9cb8, INNER = 0xf7a8c4;
const NECK = [0, 0.042, 0.038], TAIL_AT = [0, 0.024, -0.064];
function figure() {
  const body = [], head = [], tagB = [], tagH = [];
  const tag = (to, tags, t) => { while (tags.length < to.length) tags.push(t); };      // (each piece's rig: [part, pivot x, y, z])
  ball(body, 0.03, 0, 0.036, 0.0, FUR, 0.95, 0.84, 1.5, 14, 9); ball(body, 0.031, 0, 0.0365, -0.015, FUR, 1.02, 0.9, 1.25, 14, 9);
  ball(body, 0.03, 0, 0.037, -0.031, FUR, 1.12, 0.96, 1.06, 14, 9); ball(body, 0.026, 0, 0.027, 0.004, BELLY, 0.84, 0.6, 1.42);
  for (const s of [-1, 1]) ball(body, 0.017, s * 0.018, 0.029, -0.036, FUR, 1, 1.05, 1.2);      // the haunches
  ball(body, 0.015, 0, 0.041, 0.031, BELLY, 1.05, 1.1, 0.8);                                     // a tuft of chest
  tag(body, tagB, [0, 0, 0, 0]);
  for (const [x, z, hind] of [[-0.015, 0.03, 0], [0.015, 0.03, 0], [-0.019, -0.03, 1], [0.019, -0.03, 1]]) {
    const len = hind ? 0.019 : 0.016, c = new THREE.CapsuleGeometry(hind ? 0.0048 : 0.0042, len, 3, 8); c.translate(x, 0.024 - len / 2 - 0.002, z); body.push(colour(c, FUR));
    ball(body, hind ? 0.0068 : 0.0058, x, 0.024 - (hind ? 0.0232 : 0.0205), z + (hind ? 0.008 : 0.004), PINK, 0.9, 0.45, hind ? 2.1 : 1.6, 10, 6);
    if (!hind) for (const d of [-1, 0, 1]) ball(body, 0.0018, x + d * 0.0026, 0.0015, z + 0.012, PINK, 1, 0.7, 1.3, 5, 4);      // little fingers
    tag(body, tagB, [(hind ? 3 : 1) + (x > 0 ? 1 : 0), x, 0.024, z]);                            // a leg: 1, 2 the fore (left, right), 3, 4 the hind, swung at the hip
  }
  mouseHead(head, NECK); tag(head, tagH, [9, 0, 0, 0]);
  for (const s of [-1, 1]) {
    const ear = []; ball(ear, 0.021, 0, 0.017, 0, FUR, 1, 1, 0.24, 14, 8); ball(ear, 0.0158, 0, 0.0176, 0.0036, INNER, 1, 1, 0.16, 12, 6);
    const at = new THREE.Vector3(s * 0.017, 0.058 - NECK[1], 0.043 - NECK[2]);
    const e = mergeGeometries(ear); e.applyMatrix4(new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, s * 0.38, -s * 0.42)), new THREE.Vector3(1, 1, 1))); head.push(e);
    tag(head, tagH, [s < 0 ? 5 : 6, at.x, at.y, at.z]);                                         // the ears, 5 and 6, flicked at their roots
  }
  // the tail, from its root (at the origin) back and down to the ground, a curl to one side, thinning to its tip
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(0.028 * t * t + 0.01 * Math.sin(t * 5), -0.02 * Math.min(1, t * 2.2) + 0.004 * t, -t * 0.2)); }
  const cv = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(cv, 22, 0.0042, 5, false), tp = tg.attributes.position, ring = 6;
  for (let i = 0; i < tp.count; i++) { const k = Math.floor(i / ring) / 22, c = cv.getPointAt(Math.min(1, k)), f = 1 - 0.7 * k; tp.setXYZ(i, c.x + (tp.getX(i) - c.x) * f, c.y + (tp.getY(i) - c.y) * f, c.z + (tp.getZ(i) - c.z) * f); }
  tg.computeVertexNormals();
  const tail = colour(tg, 0xc8f4b8);
  // the rig, per vertex (for MoonMice only: the statues and pilots take the plain pieces)
  const rigOf = (pieces, tags) => { const n = pieces.reduce((a, g) => a + g.attributes.position.count, 0), a = new Float32Array(n * 4); let o = 0; pieces.forEach((g, k) => { for (let i = 0; i < g.attributes.position.count; i++, o++) a.set(tags[k], o * 4); }); return a; };
  const rigT = new Float32Array(tail.attributes.position.count * 4); for (let i = 0; i < tail.attributes.position.count; i++) rigT[i * 4] = 7;
  return { body: mergeGeometries(body), head: mergeGeometries(head), tail, rig: { body: rigOf(body, tagB), head: rigOf(head, tagH), tail: rigT } };
}
/** The figure in three pieces, body, head (its origin at the neck, NECK) and tail (its root at TAIL_AT): for the mice's own
 * statues, and their pilots (src/moonfleet.js). */
export function mouseFigure() { return figure(); }
export { NECK, TAIL_AT, SC as MOUSE_SCALE };
// the fur: src/mice.js's, with the rig worked into it: each leg swung at its hip (and its foot drawn up as it comes
// forward), the forepaws raised to the chest, to the face, waving; a hind foot up to scratch; the ears flicked at their
// roots; the nose twitching; the tail curling. All in the vertex shader, from three numbers a vertex (which part, its pivot)
// and eight a mouse, so the mice stay three draws however many legs are going.
const RIG = `
attribute vec4 aRig; attribute vec4 iA; attribute vec4 iB;
mat3 rgX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rgY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rgZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
void mouseRig(out mat3 R, out vec3 piv, out float st) {
  R = mat3(1.0); piv = aRig.yzw; st = 1.0;
  float id = aRig.x;
  if (id > 0.5 && id < 4.5) {
    // a leg. iA: x the gait's phase, y its swing, z trot (0) to bound (1); iB: x the forepaws raised, y their rub (one up,
    // one down), z the right forepaw's wave, w the left hind foot's scratch
    bool fore = id < 2.5; float r = step(0.0, piv.x), sd = sign(piv.x);
    float off = fore ? mix(r * 3.14159, r * 0.35, iA.z) : mix((1.0 - r) * 3.14159, 3.14159 + r * 0.35, iA.z);
    float th = iA.x + off, ax = iA.y * sin(th), az = 0.0, lift = max(0.0, -cos(th)) * min(1.0, iA.y * 2.0);
    st = 1.0 - 0.42 * lift;
    if (fore) {
      float g = smoothstep(0.9, 1.5, -iB.x);
      ax += iB.x + (r > 0.5 ? -iB.y : iB.y); az = -sd * 0.38 * g; st *= 1.0 + 0.6 * g;
      if (r > 0.5) { ax -= iB.z; az += 0.35 * min(1.0, iB.z); }
    } else if (r < 0.5) { float k = smoothstep(0.8, 1.7, iB.w); ax -= iB.w; az = -0.5 * min(1.0, iB.w); st *= 1.0 + 0.9 * k; }      // (the hind foot up to the ear: it reaches further than it has leg for)
    R = rgZ(az) * rgX(ax);
  } else if (id > 4.5 && id < 6.5) {
    R = rgX(id < 5.5 ? iA.x : iA.y);                                   // an ear: back (negative) or pricked forward
  } else if (id > 6.5 && id < 7.5) {
    float t = clamp(-position.z / 0.2, 0.0, 1.0); R = rgY(iA.x * t) * rgX(iA.y * t * t); piv = vec3(0.0);      // the tail: curled along its length
  }
}
`;
function rigMaterial() {
  const m = furMaterial(), fur = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    fur(sh, r);
    sh.vertexShader = RIG + sh.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  mat3 rigR; vec3 rigP; float rigS; mouseRig(rigR, rigP, rigS); objectNormal = rigR * objectNormal;')
      .replace('vFurP = position;', `vFurP = position;
  { vec3 q = transformed - rigP; q.y *= rigS; transformed = rigR * q + rigP;
    if (aRig.x > 8.5) { float n = smoothstep(0.028, 0.062, position.z); transformed.y += iA.z * n; transformed.x += iA.w * n; } }`);
  };
  m.customProgramCacheKey = () => 'moon-mouse-rig-1';
  return m;
}

export class MoonMice {
  /** max: how many mice there can be; ground(x, z, y): the height underfoot; synth: the game's (src/synth.js), for the squeaks. */
  constructor({ max = 48, ground, synth = null, reduce = () => false, inDome = () => false, keepIn = null }) {
    this.keepIn = keepIn;      // (keepIn(p): moves a place {x, z} a mouse would go aside to back onto open floor: the cabin's walls, src/guests.js)
    this.max = max; this.ground = ground; this.synth = synth; this.reduce = reduce; this.inDome = inDome; this.list = []; this.t = 0; this.lastSqueak = 0;
    const F = figure(), fur = rigMaterial(), glowT = radial(0, 1.2);
    const rigged = (geo, rig) => { geo.setAttribute('aRig', new THREE.BufferAttribute(rig, 4)); for (const k of ['iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); } return geo; };
    this.body = new THREE.InstancedMesh(rigged(F.body, F.rig.body), fur, max); this.head = new THREE.InstancedMesh(rigged(F.head, F.rig.head), fur, max); this.tail = new THREE.InstancedMesh(rigged(F.tail, F.rig.tail), fur, max);
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, color: new THREE.Color(0.32, 1, 0.42), transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), max);
    this.pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, color: new THREE.Color(0.32, 1, 0.42).multiplyScalar(0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), max);
    this.halo.renderOrder = 6; this.pool.renderOrder = 2;
    { const c = new THREE.Color(1, 1, 1); for (let i = 0; i < max; i++) this.pool.setColorAt(i, c); }      // (each pool's own strength: dimmer in the dome, _draw)
    this.group = new THREE.Group(); this.group.name = 'moon mice';
    for (const m of [this.body, this.head, this.tail, this.halo, this.pool]) { m.frustumCulled = false; m.count = 0; this.group.add(m); }
    this._m = new THREE.Matrix4(); this._n = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._e = new THREE.Euler(0, 0, 0, 'YXZ');
    this._p = new THREE.Vector3(); this._piv = new THREE.Vector3(0, 0, -0.034 * SC);
  }
  /** A mouse of a role ('follow', 'gallery', 'work'), hidden until it has somewhere to be. */
  add(role, o = {}) {
    if (this.list.length >= this.max) return null;
    const m = { i: this.list.length, role, x: 0, y: 0, z: 0, yaw: 0, vy: 0, air: false, ph: Math.random() * TAU, pitch: 0, roll: 0, tilt: 0, look: 0, up: 0, hidden: true, state: 'away', wait: 0, path: [], speed: 2.4 + Math.random() * 0.8, cheer: 0, waved: -99,
      // how it moves: its speed now, the gait's phase and swing, how much it bounds; how it sits, its paws, ears, nose, tail
      v: 0, gp: Math.random() * TAU, amp: 0, bound: 0, sit: 0, fore: 0, rub: 0, wave: 0, scratch: 0, earL: 0, earR: 0, flick: [0, 0], sniff: 0.3, curl: 0, lift: 0,
      idle: null, idleGap: Math.random() * 2, runT: 0.4 + Math.random(), pauseT: 0, startle: 0, dash: 0, startleCd: 0, act: null, seen: 0, ...o };
    this.list.push(m); this.body.count = this.head.count = this.tail.count = this.halo.count = this.pool.count = this.list.length;
    return m;
  }
  of(role) { return this.list.filter(m => m.role === role); }
  // a squeak in the mouse voice (src/mice.js: notes of the call, very high)
  squeak(n = 2, vol = 0.014) {
    if (!this.synth || this.t - this.lastSqueak < 0.22) return; this.lastSqueak = this.t;
    const s = Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) this.synth.note(hz(MOTIF[(s + i) % 5].midi + 36), 0.05 + (i === n - 1 ? 0.05 : 0), { type: 'sine', vol, at: i * 0.075 });
  }
  /** Excited: one little spring off the ground (not a bounce: once), and the cheer that follows it (a twirl, then up on
   * the haunches with the paws going). */
  hop(m, k = 1) { if (!m.air) { m.vy = (this.reduce() ? 0.22 : 0.42) * Math.min(1.2, k); m.air = true; } if (!(m.cheer > 0)) m.cheer = 1.6 + Math.random() * 0.6; m.cheerAt = this.t; }
  /**
   * A pose for a while, for whoever directs a mouse (src/voyage.js): 'sit' (up on its haunches, paws to its chest), 'groom'
   * (paws at its face), 'beg' (paws up, going), 'wave' (one paw), 'reach' (both paws high, the head up: lifting something
   * with the green magic), 'scratch', 'sniff', or 'idle'/'walk' to hand it back. It holds while the mouse stands; a mouse
   * sent somewhere walks off and the pose ends. dur in seconds (Infinity: until told otherwise).
   */
  pose(m, k, dur = 2) { m.act = k === 'idle' || k === 'walk' ? null : { k, t: dur }; }
  place(m, x, z, yaw = m.yaw) { m.x = x; m.z = z; m.yaw = yaw; m.y = this.ground(x, z, (m.y || 0) + 3); m.hidden = false; m.v = 0; }

  // ---------------------------------------------------------------- the followers
  /** Out they come from `from` to meet you, in a happy line. */
  arrive(from, toy) {
    this.of('follow').forEach((m, i) => { this.place(m, from.x + (Math.random() - 0.5) * 3, from.z + (Math.random() - 0.5) * 3, Math.atan2(toy.x - from.x, toy.z - from.z)); m.state = 'come'; m.wait = i * 0.35; m.cheer = 0; });
    this.met = false;
  }
  /** Straight to the toy's side (a game picked up later, or a long way behind). */
  gather(toy) { this.of('follow').forEach((m, i) => { const a = i / 10 * TAU; this.place(m, toy.x + Math.sin(a) * 1.4, toy.z + Math.cos(a) * 1.4, a + Math.PI); m.state = 'follow'; }); this.met = true; }

  // ---------------------------------------------------------------- the gallery
  /** In from `from` along `via`, to the pictures (slots of src/moon.js domeLayout), when the museum opens. */
  fileIn(slots, via, D) {
    this.slots = slots; this.D = D;
    this.of('gallery').forEach((m, i) => { const p = via[0]; this.place(m, p.x + (Math.random() - 0.5) * 2, p.z + (Math.random() - 0.5) * 2); m.state = 'walk'; m.wait = i * 0.55; m.path = via.slice(1).map(q => ({ ...q })); m.pic = i % slots.length; m.share = i >= slots.length ? 1 : 0; });
  }
  settle(slots, D) {
    this.slots = slots; this.D = D;
    this.of('gallery').forEach((m, i) => { m.pic = i % slots.length; m.share = i >= slots.length ? 1 : 0; const p = this._stand(m); this.place(m, p.x, p.z); m.state = 'look'; m.wait = Math.random() * 4; m.lookT = 2; m.path = []; });
  }
  // where to stand to look at picture m.pic: out from the wall, a little to one side if two share it
  _stand(m) {
    const s = this.slots[m.pic], D = this.D, r = D.IN - 2.2 - (m.i % 3) * 0.35, a = s.a + (m.share ? 0.035 : -0.012) * (m.i % 2 ? 1 : -1);
    return { x: D.x + Math.sin(a) * r, z: D.z + Math.cos(a) * r, a, r };
  }
  /** The toy has come into the dome: every head turns to it. */
  welcome(toy) { for (const m of this.of('gallery')) if (!m.hidden && m.state !== 'walk') { m.state = 'turn'; m.wait = 2.2 + Math.random() * 0.8; m.cheer = 1.5; m.cheerAt = this.t + Math.random() * 0.4; } this.squeak(3, 0.016); void toy; }

  // ---------------------------------------------------------------- the workers
  /** A worker going round its stops: [{ x, z, wait, face: { x, z } }]. */
  work(m, stops) { m.stops = stops; m.k = 0; this.place(m, stops[0].x, stops[0].z); m.state = 'stop'; m.wait = Math.random() * 3; }

  // ---------------------------------------------------------------- each frame
  /** toy: { x, y, z, yaw, speed, kind, still (seconds stopped), at(d): a point d metres back along the way it came }. */
  update(dt, toy, cam) {
    this.t += dt;
    const reduce = this.reduce(), G = 1.63, T = this.t, R = Math.random, ease = k => Math.min(1, dt * k);
    for (const m of this.list) {
      if (m.hidden) continue;
      if (m.ride) { const g = m.ride, a = g.rotation.y; m.yaw = a + Math.PI / 2; m.x = g.position.x - Math.cos(a) * 0.6; m.z = g.position.z + Math.sin(a) * 0.6;      /* at the back of its cart, facing the way it goes: a cart goes nose first, its +x (src/voyage.js _unloadTick) */ m.y = g.position.y + 0.1; m.sit += (0.45 - m.sit) * ease(4); m.pitch = -0.85 * m.sit; m.fore = -0.7; m.amp = 0; m.bound = 0; m.up = 0.2; this._face(m, dt, reduce, false, toy, 99); m.look = Math.sin(T * 0.6 + m.ph) * 0.3; m.moving = false; continue; }      // (driving a hover cart, src/voyage.js: at the front of it, sitting up, paws on the rail)
      let tx = m.x, tz = m.z, sp = 0, face = null, sitW = 0, unhurried = false;
      const dT = Math.hypot(toy.x - m.x, toy.z - m.z), near = dT < 7 && Math.abs(toy.y - m.y) < 3;
      if (m.wait > 0) m.wait -= dt;
      if (m.cast) {
        // at the green magic (src/moonmagic.js, src/voyage.js): to its place below what it is moving, then up on its
        // haunches, both paws raised to it, head up, until let go
        const st = m.cast.stand, d = Math.hypot(st.x - m.x, st.z - m.z);
        if (d > 0.15) { tx = st.x; tz = st.z; sp = Math.max(2.6, m.speed * 1.4); m.casting = false; }
        else { if (!m.casting || !m.act || m.act.k !== 'reach') this.pose(m, 'reach', Infinity); m.casting = true; }
        face = m.cast.at;
      } else if (m.lead) {
        // leading the way (src/voyage.js _leadTick): to its place ahead, then up on its haunches turned to the toy, a wave now
        // and then while the toy is still far off
        const L = m.lead, d = Math.hypot(L.x - m.x, L.z - m.z);
        if (d > 0.3) { tx = L.x; tz = L.z; sp = Math.max(3.4, m.speed * 1.3); m.waiting = false; }
        else { face = toy; sitW = 0.55; unhurried = true; if (!m.waiting) { m.waiting = true; m.waveT = 1; } if ((m.waveT -= dt) < 0) { m.waveT = 4 + R() * 2.5; if (dT > 4) this.pose(m, 'wave', 1.2); } }
      } else if (m.role === 'follow') {
        if (m.state === 'come') {
          if (m.wait <= 0) { tx = toy.x; tz = toy.z; sp = 4.5; if (dT < 3.5) { m.state = 'follow'; m.cheer = 1.4 + R() * 0.9; m.cheerAt = T + R() * 0.3; if (!this.met) { this.met = true; this.squeak(3, 0.018); } } }
          face = toy;
        } else {
          const j = this.list.indexOf(m) % 10, gatherNow = toy.still > 0.8;
          if (gatherNow) {
            // crowd round: a loose ring, facing the toy; now and then one comes in close for a nuzzle
            const a = toy.yaw + j / 10 * TAU + 0.3, r = (toy.kind === 'drone' ? 1.2 : 0.75) + (j % 3) * 0.28;
            const nuz = m.nuzzle > 0 ? (m.nuzzle -= dt, 0.42) : r;
            tx = toy.x + Math.sin(a) * nuz; tz = toy.z + Math.cos(a) * nuz; sp = 2.6; face = toy; unhurried = true; sitW = 0.55;
            if (!(m.nuzzle > 0) && R() < dt * 0.06) { m.nuzzle = 1.4; this.squeak(2, 0.012); }
          } else {
            const p = toy.at(1.4 + j * 0.55), side = (j % 2 ? 1 : -1) * (0.3 + 0.18 * (j % 3)), hx = Math.sin(toy.yaw), hz = Math.cos(toy.yaw);
            tx = p.x + hz * side; tz = p.z - hx * side;
            const d = Math.hypot(tx - m.x, tz - m.z);
            sp = d > 14 ? 16 : Math.max(3.2, toy.speed * 1.25) * Math.min(1, d / 1.2);
            unhurried = toy.speed < 1.2 && d < 3;
            if (d > 45) { this.place(m, tx, tz, toy.yaw); m.vy = 0; m.air = false; }      // (left a long way behind: there again, as mice are)
          }
        }
      } else if (m.role === 'gallery') {
        if (m.state === 'walk') {
          if (m.wait <= 0) {
            if (!m.path.length) m.path.push(this._stand(m));
            const p = m.path[0]; tx = p.x; tz = p.z; sp = m.speed; unhurried = true;
            if (Math.hypot(tx - m.x, tz - m.z) < 0.25) { m.path.shift(); if (!m.path.length) { m.state = 'look'; m.wait = 3 + R() * 5; m.lookT = 0; } }
          }
        } else if (m.state === 'look') {
          // before a picture: a moment to stop, then up on its haunches to see it, the head going over to one side
          const s = this.slots[m.pic]; face = s; m.lookT = (m.lookT || 0) + dt;
          m.tilt = Math.sin(T * 0.8 + m.ph) * 0.3; m.up = 0.5; sitW = m.lookT > 0.5 ? 0.9 : 0;
          if (m.wait <= 0) {
            // on to another picture: a neighbour most often; now and then one somebody else is looking at, to share it
            const n = this.slots.length, busy = this.of('gallery').filter(q => q !== m && q.state === 'look').map(q => q.pic);
            m.pic = R() < 0.18 && busy.length ? busy[Math.floor(R() * busy.length)] : (m.pic + (R() < 0.5 ? 1 : -1) * (1 + Math.floor(R() * 2)) + n) % n;
            m.share = busy.includes(m.pic) ? 1 : 0;
            // round the room, not across it: along the ring to the next standpoint
            const D = this.D, a0 = Math.atan2(m.x - D.x, m.z - D.z), to = this._stand(m), da = angD(to.a, a0), r = D.IN - 2.6, steps = Math.max(1, Math.ceil(Math.abs(da) / 0.35));
            m.path = []; for (let i = 1; i <= steps; i++) { const a = a0 + da * i / steps; m.path.push(i === steps ? to : { x: D.x + Math.sin(a) * r, z: D.z + Math.cos(a) * r }); }
            m.state = 'walk'; m.tilt = 0; m.up = 0;
          }
        } else if (m.state === 'turn') {
          face = toy; m.up = 0.25; m.tilt = Math.sin(T * 3 + m.ph) * 0.15; sitW = 0.8;
          if (m.wait <= 0) { m.state = 'look'; m.wait = 1 + R() * 3; m.lookT = 1; }
        }
      } else if (m.role === 'work' && m.stops) {
        const st = m.stops[m.k];
        if (m.state === 'stop') { face = st.face || null; m.tilt = Math.sin(T * 1.3 + m.ph) * 0.12; m.up = st.up || 0; sitW = st.up ? 0.5 : 0; if (m.wait <= 0) { m.k = (m.k + 1) % m.stops.length; m.state = 'go'; } }
        else { const p = m.stops[m.k]; tx = p.x; tz = p.z; sp = m.speed * 0.8; unhurried = true; if (Math.hypot(tx - m.x, tz - m.z) < 0.2) { m.state = 'stop'; m.wait = p.wait || 2; } }
        if (near && T - m.waved > 16) { m.waved = T; m.state = 'stop'; m.wait = Math.max(m.wait, 1.8); m.waveT = 1.8; this.squeak(2, 0.011); }
        if (m.waveT > 0) { m.waveT -= dt; face = toy; m.up = 0.35; m.tilt = Math.sin(T * 3) * 0.2; }
      }
      // startled: a car coming straight at it, fast. A freeze (a beat, ears flat), then a dash off to the side of its path
      if (!(m.startle > 0) && !(m.dash > 0) && T > m.startleCd && toy.kind === 'car' && toy.speed > 3 && dT < 3.4 && dT > 0.25 && Math.abs(toy.y - m.y) < 1) {
        const hx = Math.sin(toy.yaw), hz = Math.cos(toy.yaw), rx = (m.x - toy.x) / dT, rz = (m.z - toy.z) / dT;
        if (hx * rx + hz * rz > 0.72) { const s = rx * hz - rz * hx >= 0 ? 1 : -1; m.startle = reduce ? 0.15 : 0.22 + R() * 0.18; m.dash = 0.7 + R() * 0.3; m.dashX = m.x + (hz * s + hx * 0.4) * 3; m.dashZ = m.z + (-hx * s + hz * 0.4) * 3; m.startleCd = T + 5; m.idle = null; m.act = null; this.squeak(1, 0.012); }
      }
      if (m.startle > 0) { m.startle -= dt; sp = 0; face = toy; sitW = 0; }
      else if (m.dash > 0) { m.dash -= dt; tx = m.dashX; tz = m.dashZ; sp = 5.5; unhurried = false; }
      // the cheer: a twirl where it stands, then up on its haunches, paws going
      let cheerK = null;
      if (m.cheer > 0) { m.cheer -= dt; if (m.cheerAt == null) m.cheerAt = T; const ce = T - m.cheerAt; if (ce >= 0) cheerK = ce < 0.55 && !reduce ? 'twirl' : 'beg'; if (cheerK) { face = face || toy; sitW = cheerK === 'beg' ? 1 : 0; } } else m.cheerAt = null;
      // the toy coming through at any pace: a mouse in its way walks aside, to whichever side it is on already (the owner,
      // 2026-12-05: fewer of them in the toy's way; and "the mice should move away by being animated, not just slide away"):
      // a place off the toy's path, gone to at a scurry with its legs going, a moment turned to watch the toy go by, then
      // back to what it was doing. (Fast and straight at it, it is startled instead, above. On furniture, m.perch, it stays.)
      if (!m.dodge && !m.cast && !m.perch && !(m.dash > 0) && !(m.startle > 0) && toy.speed > 0.6 && Math.abs(toy.y - m.y) < 0.8 && dT < 4) {
        const fx = Math.sin(toy.yaw), fz = Math.cos(toy.yaw), rx = m.x - toy.x, rz = m.z - toy.z, ahead = rx * fx + rz * fz, side = rx * fz - rz * fx, reach = 1.2 + toy.speed * 0.45;
        if (ahead > -0.2 && ahead < reach && Math.abs(side) < 0.75) { const sg = side >= 0 ? 1 : -1, out = 0.95 - Math.abs(side) + R() * 0.25; m.dodge = { x: m.x + fz * sg * out + fx * 0.12, z: m.z - fx * sg * out + fz * 0.12, t: 1.5 }; if (this.keepIn) this.keepIn(m.dodge); m.act = null; m.idle = null; m.cheer = 0; m.amp = Math.max(m.amp, 0.4); }
      }
      if (m.dodge) {
        m.dodge.t -= dt;
        if (Math.hypot(m.dodge.x - m.x, m.dodge.z - m.z) < 0.08 || m.dodge.t <= 0) { m.dodge = null; m.watch = 0.9 + R() * 0.9; }
        else { tx = m.dodge.x; tz = m.dodge.z; sp = Math.max(m.speed, 1.6 + toy.speed * 0.9); unhurried = false; sitW = 0; }
      } else if (m.watch > 0) {
        m.watch -= dt; sp = 0; if (dT < 6) face = toy;
        if (m.watch <= 0 && m.role === 'work' && m.stops && m.state === 'stop') m.state = 'go';      // (then back to its place, walking)
      }
      // move: in scurries and stops, not at an even pace; speed comes on quickly and goes quickly
      const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz);
      let want = sp > 0 && d > 0.05 ? sp : 0;
      if (want > 0 && unhurried && !reduce) {
        if (m.pauseT > 0) { m.pauseT -= dt; want = 0; m.sniff = 1; }
        else { m.runT -= dt; want *= 1.15; if (m.runT <= 0 && d > 0.9) { m.pauseT = 0.16 + R() * 0.42; m.runT = 0.45 + R() * 1.2; if (R() < 0.5) m.peek = (R() - 0.5) * 1.6; } }
      }
      if (cheerK && want > 0 && d > 1.2) { m.cheer = 0; cheerK = null; }      // (somewhere to be: the cheer can wait)
      if (cheerK === 'twirl') want = 0;
      m.v += (want - m.v) * ease(want > m.v ? 9 : 14); if (want === 0 && m.v < 0.05) m.v = 0;
      let moving = false, turning = 0;
      if (m.v > 0 && d > 0.02) { const st = Math.min(d, m.v * dt); m.x += dx / d * st; m.z += dz / d * st; moving = st > dt * 0.25; const y0 = m.yaw; m.yaw += angD(Math.atan2(dx, dz), m.yaw) * ease(9); turning = angD(m.yaw, y0) / Math.max(dt, 1e-4); }
      else if (cheerK === 'twirl') { const y0 = m.yaw; m.yaw += (m.i % 2 ? 1 : -1) * TAU / 0.55 * dt; turning = angD(m.yaw, y0) / Math.max(dt, 1e-4); }
      else if (face && !(m.startle > 0)) { const y0 = m.yaw, want2 = angD(Math.atan2(face.x - m.x, face.z - m.z), m.yaw); if (Math.abs(want2) > 0.35 || m.turning) { m.turning = Math.abs(want2) > 0.08; m.yaw += want2 * ease(5); } turning = angD(m.yaw, y0) / Math.max(dt, 1e-4); }      // (it turns its body to what it faces in shuffles, not a smooth spin; the head leads)
      // touching the toy all the same: shoved clear, but on its legs, not on its back: the shove counts as its going (the gait
      // below runs at that speed, the body turned the way it goes), and it carries on out of the way at a scurry
      if (toy.kind === 'car' && dT < 0.55 && dT > 1e-3 && Math.abs(toy.y - m.y) < 0.8 && !m.perch) {
        const k = 0.55 - dT, ux = (m.x - toy.x) / dT, uz = (m.z - toy.z) / dT; m.x += ux * k; m.z += uz * k;
        moving = true; m.v = Math.max(m.v, Math.min(6, k / Math.max(dt, 1e-3))); const y0 = m.yaw; m.yaw += angD(Math.atan2(ux, uz), m.yaw) * ease(10); turning = angD(m.yaw, y0) / Math.max(dt, 1e-4);
        if (!m.dodge && !m.cast) { m.dodge = { x: m.x + ux * 0.55, z: m.z + uz * 0.55, t: 1 }; if (this.keepIn) this.keepIn(m.dodge); m.act = null; m.idle = null; }
        m.amp = Math.max(m.amp, 0.4);
      }
      const gy = this.ground(m.x, m.z, m.y + 0.6);
      if (m.air) { m.vy -= G * dt; m.y += m.vy * dt; if (m.y <= gy) { m.y = gy; m.air = false; m.vy = 0; } }
      else m.y = gy;
      // the gait: a walk (diagonal pairs) at a crawl, a bound (fore pair, then hind) once it runs. The stride's rate is the
      // speed over the ground a foot covers, so the feet do not slide; past what a mouse's legs can turn over, the leaps
      // grow longer instead. Turning on the spot, it steps round.
      const v = moving ? m.v : 0, stepTurn = Math.min(1, Math.abs(turning) / 2.5), f = v > 0.02 ? Math.min(v / 0.084, 3.5 + 2.2 * v, 11.5) : stepTurn * 6;
      m.gp = (m.gp + f * TAU * dt) % (TAU * 64);
      m.amp += ((v > 0.02 ? Math.min(1, v / 0.35) : stepTurn * 0.55) * (m.air ? 0 : 1) - m.amp) * ease(12);
      m.bound += ((v > 0.35 ? Math.min(1, (v - 0.35) / 0.65) : 0) - m.bound) * ease(8);
      m.stride = v > 0.02 ? v / f : 0;
      // standing: what it does with itself. Each to its own clock, so a crowd never moves as one
      const still = !moving && !m.air && !(m.startle > 0) && !(m.dash > 0) && !cheerK;
      if (moving) m.act = null;
      if (still && m.act) { m.act.t -= dt; if (m.act.t <= 0) m.act = null; }
      if (!still) m.idle = null;
      else if (!m.act) {
        if (m.idle) { m.idle.t -= dt; if (m.idle.t <= 0) { m.idle = null; m.idleGap = (0.4 + R() * 2.4) * (reduce ? 3 : 1); } }
        else if ((m.idleGap -= dt) <= 0) {
          const looking = !!face, w = looking ? [['sniff', 3], ['sit', 2], ['groom', 0.4], ['look', 0.6]] : [['sniff', 3], ['look', 3], ['sit', 1.6], ['groom', 1.3], ['scratch', 0.6]];
          let r = R() * w.reduce((a, q) => a + q[1], 0), k = w[0][0]; for (const [n, q] of w) { if ((r -= q) <= 0) { k = n; break; } }
          const dur = { sniff: 0.8 + R(), look: 1.2 + R() * 1.6, sit: 1.8 + R() * 2.2, groom: 1.3 + R() * 1.4, scratch: 0.7 + R() * 0.6 }[k];
          m.idle = { k, t: dur, a: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.9) };
          if (k === 'look' && Math.abs(m.idle.a) > 0.8 && !looking) m.idle.turnTo = m.yaw + m.idle.a * 0.7;      // (a long look: the head first, then the body comes round after it)
        }
      }
      const pose = m.act ? m.act.k : cheerK === 'beg' ? 'beg' : m.waveT > 0 ? 'wave' : m.idle ? m.idle.k : null;
      if (m.idle && m.idle.turnTo != null && m.idle.t < 1.1) { const y0 = m.yaw; m.yaw += angD(m.idle.turnTo, m.yaw) * ease(3); turning = angD(m.yaw, y0) / Math.max(dt, 1e-4); m.amp = Math.max(m.amp, Math.min(0.5, Math.abs(turning) / 3)); m.gp += 6 * TAU * dt * Math.min(1, Math.abs(turning) / 2); }
      // the pose: how far up on its haunches, what the forepaws do, the hind foot
      let fore = 0, rub = 0, wave = 0, scratch = 0, roll = 0, sn = 0.25, sit = moving ? 0 : sitW;
      const fast = reduce ? 0.3 : 1;
      if (pose === 'sit') { sit = 0.95; fore = -0.55; }
      else if (pose === 'groom') { sit = 1; fore = -1.55; rub = 0.28 * Math.sin(T * 15 * fast + m.ph); m.up = -0.55; m.tilt = 0.14 * Math.sin(T * 7.5 * fast + m.ph); }
      else if (pose === 'beg') { sit = 1; fore = -1.05 - 0.35 * Math.sin(T * 11 * fast + m.ph); rub = 0.2 * Math.sin(T * 11 * fast + m.ph * 2); m.up = Math.max(m.up, 0.35); m.tilt = 0.12 * Math.sin(T * 6 + m.ph); }
      else if (pose === 'wave') { sit = 0.9; fore = -0.5; wave = 2.25 + 0.4 * Math.sin(T * 10 * fast); }
      else if (pose === 'reach') { sit = 1; fore = -2.4 + 0.08 * Math.sin(T * 3 + m.ph); m.up = 0.75; }
      else if (pose === 'scratch') { sit = 0.5; scratch = 1.9 + 0.22 * Math.sin(T * 26 * fast + m.ph); roll = 0.12; m.tilt = -0.4; m.up = -0.15; }
      else if (pose === 'sniff') { sn = 1; }
      if (sit > 0.3 && !pose) fore = -0.45 * sit;
      if (m.pauseT > 0 || m.startle > 0) sn = 1;
      m.sniff += (sn - m.sniff) * ease(6);
      m.sit += (sit - m.sit) * ease(sit > m.sit ? 6 : 8); m.fore += (fore - m.fore) * ease(10); m.rub = rub; m.wave += (wave - m.wave) * ease(12); m.scratch += (scratch - m.scratch) * ease(14);
      // the body: up on its haunches, rocking with the bound, rolling a little with the walk
      const B = m.bound * m.amp, W = (1 - m.bound) * m.amp;
      m.pitch = -0.85 * m.sit + (m.startle > 0 ? 0.08 : 0) + B * 0.11 * Math.cos(m.gp);
      m.roll += (roll + W * 0.07 * Math.sin(m.gp) - m.roll) * ease(10);
      m.bounce = (m.air ? 0 : (B * Math.min(0.11, 0.012 + 0.035 * (m.stride || 0)) * Math.max(0, Math.sin(m.gp)) + W * 0.0035 * Math.abs(Math.sin(m.gp)))) * (reduce ? 0.5 : 1);
      m.stretch = B * 0.07 * Math.sin(m.gp + 0.8);
      this._face(m, dt, reduce, face, toy, dT, moving);
      m.moving = moving;
    }
    this._draw(cam);
  }
  // the head and what leads it: whatever it faces; the toy going by; a look round; sniffing; the ears
  _face(m, dt, reduce, face, toy, dT, moving = false) {
    const T = this.t, ease = k => Math.min(1, dt * k);
    let lookAt = face || null;
    const glance = !lookAt && dT < 5.5 && (toy.speed > 0.6 || dT < 1.6) && Math.abs(toy.y - m.y) < 3;
    if (glance) lookAt = toy;
    if (lookAt) {
      const want = angD(Math.atan2(lookAt.x - m.x, lookAt.z - m.z), m.yaw); m.look += (Math.max(-1, Math.min(1, want)) - m.look) * ease(7);
      if (lookAt === toy && face === toy) m.up = Math.min(0.9, Math.max(m.up, Math.atan2(toy.y - m.y, Math.max(0.5, dT))));
    } else if (m.idle && m.idle.k === 'look') {
      const a = m.idle.turnTo != null ? angD(m.idle.turnTo + m.idle.a * 0.3, m.yaw) : m.idle.a; m.look += (Math.max(-1, Math.min(1, a)) - m.look) * ease(6); m.up += (0.15 - m.up) * ease(3);
    } else if (m.pauseT > 0 && m.peek != null) { m.look += (m.peek - m.look) * ease(10); }
    else { m.look *= 1 - ease(moving ? 6 : 3); if (!(m.idle && (m.idle.k === 'groom' || m.idle.k === 'scratch')) && !m.act) { m.up *= 1 - ease(3); m.tilt *= 1 - ease(3); } }
    if (m.pauseT <= 0) m.peek = null;
    // ears: pricked towards the toy when it is near, flat in a fright, and each flicked now and then on its own
    const attend = dT < 4 ? 0.18 : 0, base = m.startle > 0 ? -0.55 : attend;
    for (let k = 0; k < 2; k++) { if (m.flick[k] > 0) m.flick[k] -= dt; else if (Math.random() < dt * (reduce ? 0.06 : 0.32)) m.flick[k] = 0.22; }
    const fl = k => m.flick[k] > 0 ? -0.75 * Math.sin(Math.PI * m.flick[k] / 0.22) : 0;
    m.earL += (base + fl(0) - m.earL) * ease(18); m.earR += (base + fl(1) - m.earR) * ease(18);
    // the nose, always going a little, quick when it sniffs; the head bobbing with it
    m.nose = m.sniff * 0.0016 * Math.sin(T * (reduce ? 12 : 30) + m.ph);
    m.bob = m.sniff * 0.07 * Math.max(0, Math.sin(T * (reduce ? 4 : 9) + m.ph * 1.7)) - (moving ? m.bound * m.amp * 0.08 * Math.cos(m.gp) : 0);
    // the tail: a slow curl and sway standing, round its feet when it sits, out straight behind a bound
    const c = moving ? 0.15 * Math.sin(m.gp * 0.5) : 0.55 * Math.sin(T * 0.7 + m.ph) + 0.9 * m.sit * (m.i % 2 ? 1 : -1);
    m.curl += (c - m.curl) * ease(3);
    m.lift += ((moving ? 0.25 * m.bound : 0.12 * Math.max(0, Math.sin(T * 0.45 + m.ph))) - m.lift) * ease(4);
  }
  _draw(cam) {
    const M = this._m, N = this._n, Q = this._q, V = this._v, S = this._s, E = this._e, P = this._p, one = this._one || (this._one = new THREE.Vector3(1, 1, 1));
    const camQ = cam.quaternion, cp = cam.position, hid = this._hid || (this._hid = new THREE.Matrix4().makeScale(0, 0, 0));
    const bA = this.body.geometry.attributes.iA.array, bB = this.body.geometry.attributes.iB.array, hA = this.head.geometry.attributes.iA.array, tA = this.tail.geometry.attributes.iA.array, T = this.t;
    for (const m of this.list) {
      const i = m.i;
      if (m.hidden) { this.body.setMatrixAt(i, hid); this.head.setMatrixAt(i, hid); this.tail.setMatrixAt(i, hid); this.halo.setMatrixAt(i, hid); this.pool.setMatrixAt(i, hid); continue; }
      const sq = m.air ? 1 + Math.min(0.1, Math.abs(m.vy) * 0.08) : 1, str = m.stretch || 0;
      // the body, pitched and rolled about its hind feet (so it sits up on them, not about its middle), then turned
      E.set(m.pitch, 0, m.roll || 0); Q.setFromEuler(E); P.copy(this._piv).applyQuaternion(Q); P.subVectors(this._piv, P);
      E.set(m.pitch, m.yaw, m.roll || 0); Q.setFromEuler(E);
      P.applyAxisAngle(V.set(0, 1, 0), m.yaw);
      M.compose(V.set(m.x + P.x, m.y + 0.002 + (m.bounce || 0) + P.y, m.z + P.z), Q, S.set(SC / Math.sqrt(sq), SC * sq * (1 - str * 0.5), SC / Math.sqrt(sq) * (1 + str)));
      this.body.setMatrixAt(i, M);
      // the head: kept level as the body sits up (most of the way), and where it looks
      E.set(-m.up * 0.7 - m.pitch * 0.8 + (m.bob || 0), m.look, m.tilt); Q.setFromEuler(E); N.compose(V.set(NECK[0], NECK[1], NECK[2]), Q, one); N.premultiply(M);
      this.head.setMatrixAt(i, N);
      // the tail: laid back along the ground whatever the body does, swinging as it runs, a slow sway at rest
      { const run = m.moving ? 1 : 0, sw = run ? Math.sin(m.gp + m.ph) * 0.22 : Math.sin(T * 1.1 + m.ph) * 0.18;
        E.set(-m.pitch * 0.95 + (m.cheer > 0 ? 0.25 : 0) + (m.air ? 0.3 : 0), sw, 0); Q.setFromEuler(E); N.compose(V.set(TAIL_AT[0], TAIL_AT[1], TAIL_AT[2]), Q, one); N.premultiply(M); this.tail.setMatrixAt(i, N); }
      const o = i * 4;
      bA[o] = m.gp; bA[o + 1] = m.amp * (0.45 + 0.35 * m.bound); bA[o + 2] = m.bound; bA[o + 3] = 1;
      bB[o] = m.fore; bB[o + 1] = m.rub; bB[o + 2] = m.wave; bB[o + 3] = m.scratch;
      hA[o] = m.earL; hA[o + 1] = m.earR; hA[o + 2] = m.nose || 0; hA[o + 3] = (m.nose || 0) * 0.3;
      tA[o] = m.curl; tA[o + 1] = m.lift; tA[o + 2] = 0; tA[o + 3] = 0;
      // the halo, a little behind the mouse from wherever the camera is; not in the dome, where the pictures are
      if (this.inDome(m.x, m.z)) this.halo.setMatrixAt(i, hid);
      else { V.set(m.x - cp.x, 0, m.z - cp.z).normalize().multiplyScalar(0.2); V.x += m.x; V.z += m.z; V.y = m.y + 0.12 + (m.bounce || 0); M.compose(V, camQ, S.set(0.55, 0.55, 0.55)); this.halo.setMatrixAt(i, M); }
      // the pool under it: in the dome smaller and fainter, on its marble (the owner, 2026-12-09, "is it too bright in here,
      // overall?": two dozen of them on a pale floor added up to a wash of white-green; the mouse is to stand out, not the floor)
      { const inD = this.inDome(m.x, m.z), k = inD ? 0.7 : 0.9; Q.identity(); M.compose(V.set(m.x, this.ground(m.x, m.z, m.y + 0.3) + 0.012, m.z), Q, S.set(k, 1, k)); this.pool.setMatrixAt(i, M);
        const pc = this._pc || (this._pc = new THREE.Color()); this.pool.setColorAt(i, pc.setScalar(inD ? 0.5 : 1)); }
    }
    for (const q of [this.body, this.head, this.tail, this.halo, this.pool]) q.instanceMatrix.needsUpdate = true;
    this.pool.instanceColor.needsUpdate = true;
    for (const q of [this.body, this.head, this.tail]) { const a = q.geometry.attributes; a.iA.needsUpdate = true; if (q === this.body) a.iB.needsUpdate = true; }
  }
  /** Set a mouse to work the green magic: to stand at `stand` ({ x, z }), up on its haunches, paws raised to `at` ({ x, y,
   * z }, which may move); null: let go. m.casting: it is there, paws up. */
  cast(m, at, stand) { if (!m) return; if (!at) { if (m.cast) { m.cast = null; m.casting = false; m.act = null; } return; } if (m.cast) { m.cast.at = at; m.cast.stand = stand; } else m.cast = { at, stand }; }
  /** Where its raised paws are, into out (the magic streams from there). */
  paw(m, out) {
    const k = m.sit || 0, fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), f = SC * (0.035 - 0.012 * k), up = SC * (0.035 + 0.06 * k);
    return out.set(m.x + fx * f, m.y + up + (m.bounce || 0), m.z + fz * f);
  }
  /** The nearest of a role to a point. */
  nearest(role, x, z) { let best = null, bd = 1e9; for (const m of this.list) if (m.role === role && !m.hidden) { const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; best = m; } } return best; }
}
