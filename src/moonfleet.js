// The mice's saucers: many small ones, mouse-shaped (a little silver saucer whose dome has two round ears, whisker lights at
// its nose, a soft colour of its own round the rim, and a tail of light behind it). They run errands all over the base,
// to and fro: the shaft down to the hangar, the landing pad, the museum, the carrier, the crater park; now and then a dozen
// of them sweep up together into a pattern (a ring round the dome, a figure of eight, a ribbon, a spiral up into the sky
// and down); one swoops low past the toy now and then, to say hello. When the carrier comes in they swarm round it, and
// three of them unload it with green tractor beams (src/voyage.js tells them where; beam() draws it).
//
// One InstancedMesh for the hulls, one for their lights, one for what they carry, the tails as points: four draw calls
// for the whole fleet, and the beams.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOTIF, hz } from './motif.js';
import { mouseFigure, NECK } from './moonmice.js';      // (the pilots: the Moon's own mice, src/moonmice.js)
import { furMaterial } from './mice.js';

const TAU = Math.PI * 2, V3 = THREE.Vector3;
// The pilot: a mouse sitting up in the seat, leaning back a little, paws out to the stick; how big, and where it sits
const PILOT = { s: 2.0, at: [0, 0.11, -0.05], pitch: -0.85 };
// The canopy: a dome this wide and this much taller than round, so the pilot's ears never poke through the glass, however its
// head turns (the owner, 2026-12-05: "their ears stick out"). Checked: the whole mouse within 70% of it at any turn.
const CANOPY = { r: 0.3, k: 1.35 };
const COLS = ['#7dffa8', '#7ad8ff', '#ffd27a', '#d7a0ff', '#ff9fc0', '#a8ffef'];
const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
// The saucer, about a metre across: +z is its nose.
function hullGeo() {
  const p = [];
  p.push(paint(new THREE.LatheGeometry([[0, -0.13], [0.3, -0.12], [0.5, -0.06], [0.56, 0], [0.5, 0.05], [0.3, 0.09], [0.12, 0.11], [0, 0.11]].map(([r, y]) => new THREE.Vector2(r, y)), 20), 0xc6ced4));
  // the cockpit, open under a glass canopy (canopyGeo, drawn apart): a dark tub, a seat, a stick with a red knob, a panel of lamps
  p.push(paint(new THREE.CylinderGeometry(0.27, 0.24, 0.06, 20).translate(0, 0.085, 0), 0x2a2f36));
  p.push(paint(new THREE.BoxGeometry(0.17, 0.04, 0.14).translate(0, 0.13, -0.07), 0x3a2a4a), paint(new THREE.BoxGeometry(0.17, 0.16, 0.035).rotateX(-0.25).translate(0, 0.2, -0.15), 0x3a2a4a));
  p.push(paint(new THREE.CylinderGeometry(0.008, 0.01, 0.12, 6).rotateX(0.35).translate(0, 0.17, 0.08), 0x9aa3ab), paint(new THREE.SphereGeometry(0.02, 8, 6).translate(0, 0.225, 0.1), 0xe8423a));
  p.push(paint(new THREE.BoxGeometry(0.22, 0.05, 0.03).rotateX(0.6).translate(0, 0.14, 0.2), 0x1c2026));
  for (const s of [-1, 1]) { p.push(paint(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 14).rotateX(Math.PI / 2).rotateY(s * 0.3).translate(s * 0.24, 0.41, -0.06), 0xc6ced4)); p.push(paint(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12).rotateX(Math.PI / 2).rotateY(s * 0.3).translate(s * 0.24, 0.41, -0.04), 0xf7a8c4)); }      // two round ears either side of the canopy
  p.push(paint(new THREE.SphereGeometry(0.035, 8, 6).translate(0, 0.0, 0.56), 0xff9cb8));        // a pink nose at the front of the rim
  return mergeGeometries(p);
}
function glowGeo() {
  const p = [new THREE.TorusGeometry(0.53, 0.025, 5, 28).rotateX(Math.PI / 2)];
  for (const s of [-1, 1]) for (const dy of [-0.012, 0.012]) p.push(new THREE.BoxGeometry(0.16, 0.008, 0.008).translate(s * 0.09, dy, 0).rotateY(s * 0.25).translate(s * 0.05, 0, 0.6));      // whisker lights
  p.push(new THREE.CircleGeometry(0.16, 16).rotateX(Math.PI / 2).translate(0, -0.135, 0));    // the port underneath
  return mergeGeometries(p.map(g => { const t = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(t.attributes)) if (k !== 'position') t.deleteAttribute(k); return t; }));
}

// The tractor beam, as the one under the hangar's craft (src/finalelaunch.js): a soft cone of bands, sparks drawn up it.
export function makeBeam() {
  const U = { t: { value: 0 }, len: { value: 4 }, r0: { value: 0.25 }, r1: { value: 0.9 }, op: { value: 0 }, col: { value: new THREE.Color(0.55, 1.0, 0.85) } };
  const vs = `uniform float len, r0, r1; varying float vA; varying vec3 vN, vV;
    void main() { vec3 p = position; float a = p.y; p.xz *= mix(r0, r1, a); p.y = a * len;
      vec4 w = modelMatrix * vec4(p, 1.0); vV = normalize(cameraPosition - w.xyz); vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); vA = a;
      gl_Position = projectionMatrix * viewMatrix * w; }`;
  const fs = `uniform float t, op; uniform vec3 col; varying float vA; varying vec3 vN, vV;
    void main() { float e = abs(dot(vN, vV)); float soft = pow(e, 1.6); float bands = 0.62 + 0.38 * sin(vA * 26.0 - t * 7.0);
      float ends = smoothstep(0.0, 0.05, vA) * (1.0 - smoothstep(0.85, 1.0, vA)); gl_FragColor = vec4(col * soft * bands * ends * op * 0.55, 1.0); }`;
  const geo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true); geo.translate(0, 0.5, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 7; m.visible = false; m.userData.u = U;
  const up = new V3(0, 1, 0), d = new V3();
  // from a point (the saucer's port) down to another; k 0..1 how strong
  m.userData.set = (from, to, k, dt, calm) => { m.visible = k > 0.01; if (!m.visible) return; d.subVectors(to, from); const L = Math.max(0.5, d.length()); m.position.copy(from); m.quaternion.setFromUnitVectors(up, d.divideScalar(L)); U.len.value = L; U.op.value = k; U.t.value += dt * (calm ? 0.35 : 1); U.r1.value = Math.min(1.4, 0.5 + L * 0.12); };
  return m;
}

export class Fleet {
  /** places: { mouth, pad, dome, craft, shaft, park, bays: [{x, z, y}] } in the world; n: how many. */
  constructor({ n = 36, places, synth = null, reduce = () => false }) {
    this.n = n; this.P = places; this.synth = synth; this.reduce = reduce; this.t = 0; this.list = [];
    this.hulls = new THREE.InstancedMesh(hullGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.6, emissive: 0x3a444d, emissiveIntensity: 0.7 }), n);
    this.glow = new THREE.InstancedMesh(glowGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
    this.carry = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
    // the tails of light: K points behind each, fading
    const K = this.K = 14, N = n * K;
    this.tp = new Float32Array(N * 3); this.ta = new Float32Array(N); this.tc = new Float32Array(N * 3); this.tb = new Float32Array(N); for (let i = 0; i < n; i++) this.tb[i * K] = 1;      // (the first of each tail is the saucer's own light: seen from across the base)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.tp, 3)); g.setAttribute('alpha', new THREE.BufferAttribute(this.ta, 1)); g.setAttribute('color', new THREE.BufferAttribute(this.tc, 3)); g.setAttribute('big', new THREE.BufferAttribute(this.tb, 1));
    this.tails = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uScale: { value: 260 * Math.min(2, window.devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      vertexShader: 'attribute float alpha; attribute float big; varying float vA; varying vec3 vC; uniform float uScale; void main() { vA = alpha; vC = color * (1.0 + big * 0.8); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = max(0.3, -mv.z); gl_PointSize = big > 0.5 ? max(4.0 * alpha, 1.1 * uScale / d * alpha) : 0.22 * uScale / d * (0.4 + alpha); }',
      fragmentShader: 'varying float vA; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * a, 1.0); }' }));
    // the pilots: a mouse in each, under clear glass, its head turning into the turns (body and tail one piece, the head apart)
    { const F = mouseFigure(), fur = furMaterial();
      const bt = mergeGeometries([F.body, F.tail.clone().translate(0, 0.024, -0.064)]);
      this.pilot = new THREE.InstancedMesh(bt, fur, n); this.pilotHead = new THREE.InstancedMesh(F.head, fur, n);
      const glass = new THREE.MeshStandardMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.4, depthWrite: false, emissive: 0x2a4a5a, emissiveIntensity: 0.25 });
      this.canopy = new THREE.InstancedMesh(new THREE.SphereGeometry(CANOPY.r, 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, CANOPY.k, 1).translate(0, 0.1, 0), glass, n); this.canopy.renderOrder = 6;
      const rimG = new THREE.TorusGeometry(CANOPY.r, 0.018, 6, 28).rotateX(Math.PI / 2).translate(0, 0.1, 0);
      this.canopyRim = new THREE.InstancedMesh(rimG, new THREE.MeshStandardMaterial({ color: 0xc6ced4, roughness: 0.3, metalness: 0.7, emissive: 0x3a444d, emissiveIntensity: 0.6 }), n); }
    this.group = new THREE.Group(); this.group.name = 'mouse saucers';
    for (const m of [this.hulls, this.glow, this.carry, this.tails, this.pilot, this.pilotHead, this.canopyRim, this.canopy]) { m.frustumCulled = false; this.group.add(m); }
    const c = new THREE.Color(), CARRY = [0xf0c860, 0xb0b4a8, 0xff8ad8, 0x8affb0];
    const bays = places.bays || [];
    for (let i = 0; i < n; i++) {
      const col = new THREE.Color(COLS[i % COLS.length]);
      const s = { i, p: new V3(), v: new V3(), yaw: Math.random() * TAU, bank: 0, col, mode: 'errand', path: null, t: 0, wait: 0, carry: -1, slot: null, trail: [], tAcc: 0, bay: i < bays.length && i % 2 === 0 ? i : -1 };
      if (s.bay >= 0) { const b = bays[s.bay]; s.p.set(b.x, b.y + 0.14, b.z); s.mode = 'rest'; s.wait = 4 + Math.random() * 20; }
      else { s.p.set((Math.random() - 0.5) * 160, 12 + Math.random() * 20, (Math.random() - 0.5) * 160); this._next(s); s.path.t = Math.random() * s.path.T; }
      for (let k = 0; k < K; k++) s.trail.push(s.p.clone());
      this.glow.setColorAt(i, c.copy(col).multiplyScalar(2.0)); this.carry.setColorAt(i, c.set(CARRY[i % CARRY.length]).multiplyScalar(1.3));
      for (let k = 0; k < K; k++) this.tc.set([col.r, col.g, col.b], (i * K + k) * 3);
      this.list.push(s);
    }
    this.flockAt = 9; this.helloAt = 14; this.beams = [makeBeam(), makeBeam(), makeBeam()]; for (const b of this.beams) this.group.add(b);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._s = new V3(1, 1, 1); this._v = new V3();
  }
  // a new errand: from where it is to somewhere else on the base, over an arc
  _next(s) {
    const P = this.P, picks = ['mouth', 'pad', 'dome', 'craft', 'park', 'shaft', 'pad', 'dome', 'wander', ...(P.lawn ? ['lawn', 'lawn'] : [])], k = picks[Math.floor(Math.random() * picks.length)];
    let to;
    if (k === 'wander') to = new V3((Math.random() - 0.5) * 220, 10 + Math.random() * 26, (Math.random() - 0.5) * 220);
    else { const q = P[k]; to = new V3(q.x + (Math.random() - 0.5) * 6, (q.y || 0) + 3 + Math.random() * 6, q.z + (Math.random() - 0.5) * 6); }
    if (k === 'pad') to.y = (P.pad.y || 0) + 0.45;
    if (k === 'lawn') { const a = Math.random() * TAU, r = 3 + Math.random() * 7; to.set(P.lawn.x + Math.sin(a) * r, 0, P.lawn.z + Math.cos(a) * r); to.y = (P.lawn.ground ? P.lawn.ground(to.x, to.z) : P.lawn.y || 0) + 0.2; }      // (down by the museum, to look in, and off again)
    if (k === 'shaft' && P.bays && P.bays.length) { const free = P.bays.map((b, j) => j).filter(j => !this.list.some(q => q.bay === j)); if (free.length) { s.bay = free[Math.floor(Math.random() * free.length)]; to = new V3(P.shaft.x, 4, P.shaft.z); } }
    const from = s.p.clone(), mid = from.clone().lerp(to, 0.5); mid.y += 6 + from.distanceTo(to) * 0.12;
    s.path = { a: from, b: mid, c: to, t: 0, T: Math.max(3, from.distanceTo(to) / (this.reduce() ? 5 : 9 + Math.random() * 5)), what: k };
    s.carry = Math.random() < 0.55 ? (s.i % 4) : -1; s.mode = 'errand';
  }
  /** Three saucers set aside for the unloading (their targets given each frame by job()). */
  crew(n = 3) { const out = []; for (const s of this.list) { if (out.length >= n) break; if (s.mode === 'errand' && s.bay < 0) { s.mode = 'job'; s.target = s.p.clone(); s.carry = -1; out.push(s); } } return out; }
  release(s) { if (s.mode === 'job') this._next(s); }
  beam(j, from, to, k, dt) { const b = this.beams[j]; if (b) b.userData.set(from, to, k, dt, this.reduce()); }
  /** ctx: { toy: { x, y, z }, escort: Vector3 | null (the carrier coming in), cam } */
  update(dt, ctx) {
    this.t += dt;
    const calm = this.reduce(), P = this.P, toy = ctx.toy, tmp = this._v;
    // now and then a dozen sweep up into a pattern
    if ((this.flockAt -= dt) < 0 && !ctx.escort) {
      this.flockAt = 24 + Math.random() * 14;
      const kinds = ['ring', 'eight', 'ribbon', 'spiral'], kind = kinds[Math.floor(Math.random() * kinds.length)], who = this.list.filter(s => s.mode === 'errand').slice(0, 12);
      this.flock = { kind, t: 0, T: 16, who }; who.forEach((s, j) => { s.mode = 'flock'; s.slot = j; });
    }
    if (this.flock) { const F = this.flock; F.t += dt; if (F.t > F.T) { for (const s of F.who) if (s.mode === 'flock') this._next(s); this.flock = null; } }
    // and one comes low past the toy, to say hello
    if ((this.helloAt -= dt) < 0 && toy && toy.y > -1) {
      this.helloAt = 16 + Math.random() * 16;
      const s = this.list.find(q => q.mode === 'errand' && q.p.distanceTo(tmp.set(toy.x, toy.y, toy.z)) < 90);
      if (s) { const side = Math.random() < 0.5 ? -1 : 1, near = new V3(toy.x + side * 2.2, toy.y + 1.4, toy.z + 1), away = new V3(toy.x - side * 40, toy.y + 18, toy.z + (Math.random() - 0.5) * 40); s.path = { a: s.p.clone(), b: near, c: away, t: 0, T: calm ? 9 : 5.5, what: 'hello' }; s.mode = 'hello'; s.said = false; }
    }
    for (const s of this.list) {
      const prev = this._pv || (this._pv = new V3()); prev.copy(s.p);
      if (s.mode === 'rest') {
        const b = P.bays[s.bay]; s.p.set(b.x, b.y + 0.14 + 0.03 * Math.sin(this.t * 2 + s.i), b.z); s.yaw += dt * 0.1;
        if ((s.wait -= dt) < 0) { s.mode = 'lift'; s.t = 0; }      // off again: up out of the bay, up the shaft
      } else if (s.mode === 'lift') {
        s.t += dt; const b = P.bays[s.bay], u = Math.min(1, s.t / (calm ? 7 : 4)), sh = P.shaft;
        if (u < 0.35) s.p.set(b.x, b.y + 0.14 + u / 0.35 * 2.5, b.z);
        else { const w = (u - 0.35) / 0.65; s.p.set(b.x + (sh.x - b.x) * Math.min(1, w * 2), b.y + 2.6 + w * w * 14, b.z + (sh.z - b.z) * Math.min(1, w * 2)); }
        s.yaw += dt * 2;
        if (u >= 1) { s.bay = -1; this._next(s); }
      } else if (s.mode === 'land') {
        // down the shaft and into its bay
        s.t += dt; const b = P.bays[s.bay], sh = P.shaft, u = Math.min(1, s.t / (calm ? 7 : 4));
        if (u < 0.6) { const w = u / 0.6; s.p.set(sh.x + (b.x - sh.x) * Math.max(0, w * 2 - 1), 4 - w * (4 - (b.y + 2.6)), sh.z + (b.z - sh.z) * Math.max(0, w * 2 - 1)); }
        else s.p.set(b.x, b.y + 2.6 - (u - 0.6) / 0.4 * 2.46, b.z);
        if (u >= 1) { s.mode = 'rest'; s.wait = 8 + Math.random() * 20; s.carry = -1; }
      } else if (s.mode === 'job') {
        s.p.lerp(s.target, 1 - Math.exp(-dt * (calm ? 1.5 : 3)));
      } else if (s.mode === 'flock' && this.flock) {
        const F = this.flock, j = s.slot, m = F.who.length, u = j / m, T = F.t * (calm ? 0.4 : 1), tg = tmp.set(0, 0, 0);
        if (F.kind === 'ring') { const a = u * TAU + T * 0.4; tg.set(P.dome.x + Math.sin(a) * 24, 16 + Math.sin(a * 3 + T) * 1.5, P.dome.z + Math.cos(a) * 24); }
        else if (F.kind === 'eight') { const a = u * TAU + T * 0.35; tg.set(10 + Math.sin(a) * 30, 18 + Math.sin(a * 2) * 2, 10 + Math.sin(a * 2) * 14); }
        else if (F.kind === 'ribbon') { tg.set(-40 + u * 80, 20 + Math.sin(u * 7 - T * 2.2) * 3.5, -6 + Math.cos(u * 4 - T) * 4); }
        else { const a = u * TAU * 1.5 + T * 0.8, h = 8 + (0.5 - 0.5 * Math.cos(Math.min(1, F.t / F.T) * TAU)) * 40 + u * 6; tg.set(Math.sin(a) * (6 + u * 6), h, P.craft.z - 30 + Math.cos(a) * (6 + u * 6)); }
        const want = tg.clone(); s.p.lerp(want, 1 - Math.exp(-dt * (F.t < 3 ? 1.2 : 3.5)));
      } else if (ctx.escort && s.mode === 'errand' && s.i % 2 === 0) {
        // the carrier coming in: half the fleet swarms round it in welcome
        const a = s.i / this.n * TAU + this.t * 0.6, r = 13 + (s.i % 3) * 3, e = ctx.escort, tg = new V3(e.x + Math.sin(a) * r, e.y + 2 + Math.sin(a * 2 + this.t) * 2, e.z + Math.cos(a) * r);
        s.p.lerp(tg, 1 - Math.exp(-dt * 1.6)); s.path = null;
      } else {
        if (!s.path) this._next(s);
        const pa = s.path; pa.t += dt; const u = Math.min(1, pa.t / pa.T), e = u * u * (3 - 2 * u), a1 = 1 - e;
        s.p.set(0, 0, 0).addScaledVector(pa.a, a1 * a1).addScaledVector(pa.b, 2 * a1 * e).addScaledVector(pa.c, e * e);
        if (pa.what === 'hello' && !s.said && toy && s.p.distanceTo(new V3(toy.x, toy.y, toy.z)) < 3.5) { s.said = true; this._chirp(); }
        if (u >= 1) { if (pa.what === 'shaft' && s.bay >= 0) { s.mode = 'land'; s.t = 0; } else if ((pa.what === 'pad' || pa.what === 'lawn') && !s.padded) { s.padded = true; pa.t = pa.T * 0.999; const sit = pa.what === 'lawn' ? 3.5 + Math.random() * 3 : 1.6; s.wait = sit; s.path = { a: s.p.clone(), b: s.p.clone().add(new V3(0, 0.2, 0)), c: s.p.clone(), t: 0, T: sit, what: 'sit' }; } else { s.padded = false; this._next(s); } }
      }
      // heading and bank from how it moved
      s.v.subVectors(s.p, prev).divideScalar(Math.max(dt, 1e-3));
      const sp = Math.hypot(s.v.x, s.v.z);
      if (sp > 0.3 && s.mode !== 'rest') { const want = Math.atan2(s.v.x, s.v.z); let d = want - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); s.yaw += d * Math.min(1, dt * 4); s.bank += (Math.max(-0.5, Math.min(0.5, -d * 1.2)) - s.bank) * Math.min(1, dt * 3); }
      else s.bank *= 1 - Math.min(1, dt * 3);
      // its tail of light
      s.tAcc += dt; if (s.tAcc > 0.05) { s.tAcc = 0; s.trail.unshift(s.trail.pop().copy(s.p)); }
    }
    this._draw();
  }
  _chirp() { if (!this.synth) return; const s = Math.floor(Math.random() * 3); for (let i = 0; i < 3; i++) this.synth.note(hz(MOTIF[(s + i) % 5].midi + 24), 0.07, { type: 'sine', vol: 0.012, at: i * 0.07 }); }
  _draw() {
    const M = this._m, Q = this._q, E = this._e, S = this._s, K = this.K, hide = this._hid || (this._hid = new THREE.Matrix4().makeScale(0, 0, 0)), pulse = this.reduce() ? 0 : 1;
    const PM = this._pm || (this._pm = new THREE.Matrix4()), HM = this._hm || (this._hm = new THREE.Matrix4()), PQ = this._pq || (this._pq = new THREE.Quaternion()), PE = this._pe || (this._pe = new THREE.Euler(0, 0, 0, 'YXZ')), PV = this._pv2 || (this._pv2 = new V3()), one = this._one || (this._one = new V3(1, 1, 1));
    for (const s of this.list) {
      // flown, not carried: a bob as it hangs in the air, the nose dipping as it speeds up and lifting as it slows
      const moving = s.mode !== 'rest', bob = moving ? Math.sin(this.t * 1.7 + s.i * 1.3) * 0.06 * pulse : 0, sp = Math.hypot(s.v.x, s.v.z);
      s.nose = (s.nose || 0) + ((moving ? Math.max(-0.18, Math.min(0.18, (sp - (s.sp0 || 0)) * 0.15)) : 0) - (s.nose || 0)) * 0.1; s.sp0 = sp;
      E.set(s.nose, s.yaw, s.bank); Q.setFromEuler(E); M.compose(PV.copy(s.p).setY(s.p.y + bob), Q, S.set(1, 1, 1));
      this.hulls.setMatrixAt(s.i, M); this.glow.setMatrixAt(s.i, M); this.canopy.setMatrixAt(s.i, M); this.canopyRim.setMatrixAt(s.i, M);
      // the pilot, sat up at the stick; its head turned into the turn, looking where it is going (at rest, about it)
      PE.set(PILOT.pitch, 0, 0); PQ.setFromEuler(PE); PM.compose(PV.set(PILOT.at[0], PILOT.at[1], PILOT.at[2]), PQ, S.set(PILOT.s, PILOT.s, PILOT.s)).premultiply(M);
      this.pilot.setMatrixAt(s.i, PM);
      PE.set(-PILOT.pitch * 0.85 - (moving ? 0.1 : 0.2), moving ? -s.bank * 1.2 : Math.sin(this.t * 0.7 + s.i) * 0.6, moving ? s.bank * 0.3 : 0); PQ.setFromEuler(PE); HM.compose(PV.set(NECK[0], NECK[1], NECK[2]), PQ, one).premultiply(PM);
      this.pilotHead.setMatrixAt(s.i, HM);
      if (s.carry >= 0 && s.mode !== 'rest') { M.compose(this._v.copy(s.p).add({ x: 0, y: -0.32, z: 0 }), Q, S.set(1, 1, 1)); this.carry.setMatrixAt(s.i, M); } else this.carry.setMatrixAt(s.i, hide);
      for (let k = 0; k < K; k++) { const q = s.trail[k], j = s.i * K + k; this.tp[j * 3] = q.x; this.tp[j * 3 + 1] = q.y; this.tp[j * 3 + 2] = q.z; this.ta[j] = k ? (moving ? (1 - k / K) * 0.75 : 0) : (moving ? (pulse ? 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(this.t * 2.6 + s.i * 1.7)), 3) : 0.75) : 0); }      // (its light: a slow blink, steady in Reduce motion)
      void pulse;
    }
    for (const m of [this.hulls, this.glow, this.carry, this.canopy, this.canopyRim, this.pilot, this.pilotHead]) m.instanceMatrix.needsUpdate = true;
    const g = this.tails.geometry; g.attributes.position.needsUpdate = true; g.attributes.alpha.needsUpdate = true;
  }
}

// ------------------------------------------------------------------- the beacon --
// Over the museum, one of the mice's saucers holds station on a beam down to the crystal on the dome's lantern, and the
// mice's green crystal rises up it into the saucer, one after another (the owner, 2026-12-05: "the small crystals that rise
// to the top through the ray ... appear weak"). The beam is a soft cone of light, brightest down its middle, ripples
// running up it, motes rising in it; each crystal is cut (flat facets that catch the low Sun as it turns), turning slowly
// on its way up a gentle spiral, a glint of light on it and a faint trail below it; at the top, a small flare in the
// saucer's port and its rim lights up. The saucer bobs, turns slowly, the lights round its rim running round.
// Reduce motion: slower, no spin, no ripple, the flare a soft swell and the rim lights steady.
// Draw calls: the saucer (hull, ring, canopy), the beam, the crystals, the points: six.
const BEACON = { up: 21, scale: 6.5 };
export class Beacon {
  /** top: the point on the lantern the beam comes down to (world). */
  constructor({ top, lowmem = false }) {
    this.top = top.clone(); this.t = 0; this.group = new THREE.Group(); this.group.name = 'beacon';
    const k = BEACON.scale;
    this.saucer = new THREE.Group(); this.group.add(this.saucer); this.saucer.scale.setScalar(k);
    this.hullMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.6, emissive: 0x3a444d, emissiveIntensity: 0.8 });
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.0, 0.78) });
    this.glassMat = new THREE.MeshStandardMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.4, depthWrite: false, emissive: 0x3a7a6a, emissiveIntensity: 0.6 });
    this.saucer.add(new THREE.Mesh(hullGeo(), this.hullMat), new THREE.Mesh(glowGeo(), this.ringMat));
    const can = new THREE.Mesh(new THREE.SphereGeometry(CANOPY.r, 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, CANOPY.k, 1).translate(0, 0.1, 0), this.glassMat); can.renderOrder = 6; this.saucer.add(can);
    // the beam: a cone a metre high, scaled to the gap each frame (its top at the port, its foot round the crystal)
    this.U = { t: { value: 0 }, k: { value: 1 } };
    const bg = new THREE.CylinderGeometry(0.9, 2.4, 1, 28, 1, true).translate(0, -0.5, 0);
    this.beam = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vA; varying vec3 vN, vW; void main() { vA = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t, k; varying float vA; varying vec3 vN, vW;
        void main() { vec3 v = normalize(cameraPosition - vW); float e = abs(dot(normalize(vN), v)), soft = pow(e, 1.7), core = pow(e, 9.0);
          float rip = 0.72 + 0.28 * sin(vA * 34.0 - t * 3.2) * sin(vA * 9.0 - t * 1.1 + 1.3), ends = smoothstep(0.0, 0.08, vA) * smoothstep(1.0, 0.9, vA);
          vec3 c = vec3(0.4, 1.0, 0.72) * soft * rip * 0.3 + vec3(0.85, 1.0, 0.92) * core * 0.35;
          gl_FragColor = vec4(c * ends * k, 1.0); }` }));
    this.beam.renderOrder = 7; this.beam.frustumCulled = false; this.group.add(this.beam);
    // the crystals
    const n = this.n = lowmem ? 4 : 6;
    this.crys = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(0.34, 0.8, 0.34), new THREE.MeshStandardMaterial({ color: 0xc8ffe6, emissive: 0x3ddc9a, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.25, flatShading: true }), n);
    this.crys.frustumCulled = false; this.group.add(this.crys);
    // the light: glints and trails of the crystals, motes in the beam, the flare, the rim's lights; one set of points
    this.TR = 7; this.NM = lowmem ? 36 : 70; this.NR = 10;
    const np = this.np = n * (1 + this.TR) + this.NM + this.NR + 3;
    this.pp = new Float32Array(np * 3); this.pc = new Float32Array(np * 3); this.ps = new Float32Array(np);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('tint', new THREE.BufferAttribute(this.pc, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('size', new THREE.BufferAttribute(this.ps, 1).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 tint; attribute float size; uniform float uScale; varying vec3 vC; void main() { vC = tint; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(size * uScale / max(0.1, -mv.z), 0.0, 256.0); }',
      fragmentShader: 'varying vec3 vC; void main() { vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * 0.6 + 0.9 * pow(max(0.0, 1.0 - d * 3.2), 2.0) + 0.35 * max(0.0, 1.0 - abs(q.x) * 18.0) * max(0.0, 1.0 - abs(q.y) * 2.2) + 0.35 * max(0.0, 1.0 - abs(q.y) * 18.0) * max(0.0, 1.0 - abs(q.x) * 2.2); if (a < 0.004) discard; gl_FragColor = vec4(vC * a, 1.0); }' }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 9; this.group.add(this.pts);
    this.motes = Array.from({ length: this.NM }, (_, i) => ({ r: Math.sqrt(((i * 0.618) % 1)) * 1.4, a: i * 2.4, u: (i * 0.377) % 1, sp: 0.05 + ((i * 0.71) % 1) * 0.08 }));
    this.flare = 0; this.port = new V3(); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new V3(); this._p = new V3();
  }
  get materials() { return [this.hullMat, this.ringMat, this.glassMat, this.beam.material, this.crys.material, this.pts.material]; }
  // where a crystal is at u (0 at the lantern, 1 at the port): up the beam, easing in and out, on a gentle spiral
  _at(u, i, out) {
    const a = this.top, b = this.port, e = u * u * (3 - 2 * u), r = 0.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))), w = u * TAU * 1.5 + i * 2.1;
    return out.set(a.x + (b.x - a.x) * e + Math.cos(w) * r, a.y + (b.y - a.y) * e, a.z + (b.z - a.z) * e + Math.sin(w) * r);
  }
  update(dt, calm, cam, pxH = 720) {
    const t = (this.t += dt), k = BEACON.scale, s = this.saucer;
    // the saucer, holding station: a bob, a slow turn
    s.position.set(this.top.x + (calm ? 0 : Math.sin(t * 0.37) * 0.35), this.top.y + BEACON.up + (calm ? 0 : Math.sin(t * 0.8) * 0.3), this.top.z + (calm ? 0 : Math.cos(t * 0.29) * 0.3));
    s.rotation.set(calm ? 0 : Math.sin(t * 0.5) * 0.025, t * (calm ? 0.03 : 0.12), calm ? 0 : Math.cos(t * 0.43) * 0.025);
    this.port.set(s.position.x, s.position.y - 0.15 * k, s.position.z);
    const L = this.port.y - this.top.y + 0.3;
    this.beam.position.copy(this.port); this.beam.scale.set(1, L, 1); this.U.t.value += dt * (calm ? 0.15 : 1);
    // the crystals, staggered up the beam
    const T = calm ? 12 : 6.5, P = this.pp, C = this.pc, S = this.ps, M = this._m, Q = this._q, E = this._e, SC = this._s, p = this._p;
    let o = 0; const put = (x, y, z, r, g, b, size) => { P[o * 3] = x; P[o * 3 + 1] = y; P[o * 3 + 2] = z; C[o * 3] = r; C[o * 3 + 1] = g; C[o * 3 + 2] = b; S[o] = size; o++; };
    for (let i = 0; i < this.n; i++) {
      const ph = t / T + i / this.n, u = ph % 1, cyc = Math.floor(ph);
      if (this._cyc && this._cyc[i] !== undefined && this._cyc[i] !== cyc) this.flare = 1;      // (one arrived: the port flares)
      (this._cyc || (this._cyc = []))[i] = cyc;
      const grow = Math.min(1, u / 0.08) * Math.min(1, (1 - u) / 0.05);
      this._at(u, i, p);
      E.set(calm ? 0.1 : 0.25 * Math.sin(t * 0.9 + i), calm ? i : t * 1.6 + i * 1.7, calm ? 0 : 0.2 * Math.cos(t * 0.7 + i)); Q.setFromEuler(E);
      M.compose(p, Q, SC.setScalar(0.25 + 0.95 * grow)); this.crys.setMatrixAt(i, M);
      // its glint: brighter as a facet comes round to the Sun (a little sparkle; Reduce motion steady)
      const gl = calm ? 0.55 : 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 3.2 + i * 2.3)), 6);
      put(p.x, p.y, p.z, 0.45 * gl * grow, 1.0 * gl * grow, 0.75 * gl * grow, 1.6 + 1.6 * gl);
      for (let j = 1; j <= this.TR; j++) { const uu = u - j * 0.012; if (uu <= 0) { put(0, -1e4, 0, 0, 0, 0, 0); continue; } this._at(uu, i, p); const f = (1 - j / (this.TR + 1)) * grow * 0.5; put(p.x, p.y, p.z, 0.3 * f, 0.9 * f, 0.6 * f, 0.7 * (1 - j / (this.TR + 2))); }
    }
    this.crys.instanceMatrix.needsUpdate = true;
    // motes rising in the beam
    for (const m of this.motes) { m.u = (m.u + dt * m.sp * (calm ? 0.4 : 1)) % 1; const e = m.u, w = 0.7 + 1.6 * (1 - e), a = m.a + e * 3; const f = Math.sin(Math.PI * e) * 0.55; put(this.top.x + (this.port.x - this.top.x) * e + Math.cos(a) * m.r * w, this.top.y + (this.port.y - this.top.y) * e, this.top.z + (this.port.z - this.top.z) * e + Math.sin(a) * m.r * w, 0.35 * f, 0.9 * f, 0.65 * f, 0.35); }
    // the flare in the port, the glow at the foot of the beam
    this.flare = Math.max(0, this.flare - dt * (calm ? 0.8 : 1.8));
    const fl = calm ? this.flare * 0.4 : this.flare * this.flare;
    put(this.port.x, this.port.y - 0.1, this.port.z, 0.5 + 1.2 * fl, 1.0 + 0.6 * fl, 0.8 + 0.8 * fl, 4 + 10 * fl);
    put(this.top.x, this.top.y - 0.2, this.top.z, 0.35, 0.8, 0.6, 5.5);
    put(s.position.x, s.position.y + 0.25 * k, s.position.z, 0.25, 0.5, 0.45, 5);      // (the canopy, lit from within)
    // the rim's lights, running round (steady in Reduce motion)
    for (let i = 0; i < this.NR; i++) { const a = i / this.NR * TAU + s.rotation.y, run = calm ? 0.6 : 0.25 + 0.75 * Math.pow(Math.max(0, Math.cos(a * 1 - t * 2.4)), 8); put(s.position.x + Math.sin(a) * 0.55 * k, s.position.y, s.position.z + Math.cos(a) * 0.55 * k, COLS_V[i % COLS_V.length][0] * run, COLS_V[i % COLS_V.length][1] * run, COLS_V[i % COLS_V.length][2] * run, 1.1); }
    const g = this.pts.geometry; g.attributes.position.needsUpdate = true; g.attributes.tint.needsUpdate = true; g.attributes.size.needsUpdate = true;
    this.ringMat.color.setRGB(0.5 + 0.5 * fl, 1.0, 0.75 + 0.25 * fl);
    if (cam) this.pts.material.uniforms.uScale.value = pxH / 2 / Math.tan(cam.fov * Math.PI / 360);
  }
}
const COLS_V = COLS.map(h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; });

// ---------------------------------------------------------------- hover carts --
// A low floating tray with a rail round it, a soft glow underneath, and a mouse riding at the back (the mice put it there).
export function makeCart() {
  const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xb8c2ca, roughness: 0.35, metalness: 0.6, emissive: 0x30383f, emissiveIntensity: 0.7 });
  const parts = [new THREE.BoxGeometry(1.5, 0.08, 1.0).translate(0, 0.05, 0), new THREE.CylinderGeometry(0.5, 0.42, 0.12, 20).scale(1.5, 1, 1).translate(0, -0.04, 0)];      // the tray, and a rounded hull under it
  for (const s of [-1, 1]) parts.push(new THREE.SphereGeometry(0.09, 10, 6).scale(1, 0.6, 1).translate(s * 0.7, 0.02, 0.5), new THREE.SphereGeometry(0.09, 10, 6).scale(1, 0.6, 1).translate(s * 0.7, 0.02, -0.5));      // four little hover pods
  for (const [x, z, w, d] of [[0, 0.5, 1.5, 0.04], [0, -0.5, 1.5, 0.04], [0.75, 0, 0.04, 1.0], [-0.75, 0, 0.04, 1.0]]) parts.push(new THREE.BoxGeometry(w, 0.12, d).translate(x, 0.15, z));
  g.add(new THREE.Mesh(mergeGeometries(parts.map(q => { const t = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(t.attributes)) if (k !== 'position' && k !== 'normal') t.deleteAttribute(k); return t; })), metal));
  const lamps = []; for (const [x, z] of [[0.76, 0.3], [0.76, -0.3]]) lamps.push(new THREE.SphereGeometry(0.05, 8, 6).translate(x, 0.12, z));      // two lamps at the front, green
  g.add(new THREE.Mesh(mergeGeometries(lamps), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1, 0.45) })));
  const lip = []; for (const [x, z, w, d] of [[0, 0.5, 1.54, 0.05], [0, -0.5, 1.54, 0.05], [0.76, 0, 0.05, 1.04], [-0.76, 0, 0.05, 1.04]]) lip.push(new THREE.BoxGeometry(w, 0.03, d).translate(x, 0.22, z));
  g.add(new THREE.Mesh(mergeGeometries(lip), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.75, 0.4) })));      // a green lip along the rail
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.2, 0.6), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, map: radialTex() }));
  under.position.y = -0.02; under.renderOrder = 3; g.add(under);
  g.userData.under = under; g.userData.load = [];
  return g;
}
let _rt = null;
function radialTex() { if (_rt) return _rt; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); _rt = new THREE.CanvasTexture(c); return _rt; }
