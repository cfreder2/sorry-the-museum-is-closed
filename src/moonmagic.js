// The mice's green magic (the owner, 2026-12-05: "mice need to be using green magic to move the paintings"). A mouse sits
// up, paws raised, and green light streams from its paws to what it is moving: a few ribbons, waving, flowing towards the
// thing, and sparkles drifting off them and round the thing's edge. In the visitors' green (src/glyphs.js GLYPH_GREEN).
//
// Two draw calls for all of it (the ribbons, one strip mesh rebuilt each frame; the sparkles, points), additive, and no
// light. Never over a painting: a picture being moved is drawn after the magic (src/voyage.js _clean: its own pass, last),
// so wherever it is in front of the green, it wins; and the streams end at the frame's edge, not its face.
//
//   const M = new GreenMagic({ lowmem }); scene.add(M.group);
//   each frame: M.begin(); M.stream(from, to, k, seed) for each mouse at work; M.sparkle(x, y, z, n); M.end(dt, camera)

import * as THREE from 'three';
import { GLYPH_GREEN } from './glyphs.js';

const SEG = 40, RIBBONS = 3;
const GREEN = new THREE.Color(GLYPH_GREEN);

export class GreenMagic {
  constructor({ lowmem = false, max = 8 } = {}) {
    this.max = max; this.group = new THREE.Group(); this.group.name = 'green magic';
    const nq = max * RIBBONS * SEG;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(nq * 4 * 3); this.col = new Float32Array(nq * 4 * 3);
    const idx = new Uint32Array(nq * 6); for (let q = 0; q < nq; q++) idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4 + 2, q * 4 + 1, q * 4 + 3], q * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setDrawRange(0, 0);
    this.ribbons = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.ribbons.frustumCulled = false; this.ribbons.renderOrder = 7; this.group.add(this.ribbons);
    // sparkles
    const n = this.np = lowmem ? 160 : 320;
    this.sp = new Float32Array(n * 3); this.sv = new Float32Array(n * 3); this.life = new Float32Array(n); this.sa = new Float32Array(n); this.ss = new Float32Array(n); this.next = 0;
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(this.sp, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('alpha', new THREE.BufferAttribute(this.sa, 1).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('size', new THREE.BufferAttribute(this.ss, 1));
    this.points = new THREE.Points(pg, new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 400 }, uCol: { value: GREEN } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float alpha; attribute float size; varying float vA; uniform float uScale; void main() { vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uScale / max(0.05, -mv.z); }',
      fragmentShader: 'varying float vA; uniform vec3 uCol; void main() { vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0, x = max(0.0, 1.0 - d); float star = x * x + 0.7 * max(0.0, 1.0 - abs(q.x) * 14.0) * max(0.0, 1.0 - abs(q.y) * 2.2) + 0.7 * max(0.0, 1.0 - abs(q.y) * 14.0) * max(0.0, 1.0 - abs(q.x) * 2.2); float a = star * vA; if (a < 0.01) discard; gl_FragColor = vec4(mix(uCol, vec3(1.0), 0.35 * x) * a, a); }',
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 7; this.group.add(this.points);
    this.t = 0; this.list = []; this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._c = new THREE.Vector3(); this._d = new THREE.Vector3(); this._e = new THREE.Vector3(); this._f = new THREE.Vector3();
  }
  begin() { this.list.length = 0; }
  /** A stream this frame from `from` (a mouse's paws) to `to` (the edge of what it moves), k its strength 0..1. */
  stream(from, to, k = 1, seed = 0, calm = false) { if (this.list.length < this.max && k > 0.01) this.list.push({ a: from.clone(), b: to.clone(), k, seed, calm }); }
  /** n sparkles at a point, drifting (calm: slower, fewer). */
  sparkle(x, y, z, n = 1, spread = 0.05, calm = false) {
    for (let j = 0; j < n; j++) {
      if (calm && Math.random() < 0.5) continue;
      const i = this.next; this.next = (this.next + 1) % this.np;
      this.sp.set([x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, z + (Math.random() - 0.5) * spread], i * 3);
      const s = calm ? 0.06 : 0.16; this.sv.set([(Math.random() - 0.5) * s, (Math.random() * 0.6 + 0.2) * s, (Math.random() - 0.5) * s], i * 3);
      this.life[i] = 0.6 + Math.random() * 0.8; this.ss[i] = 0.035 + Math.random() * 0.05;
    }
  }
  end(dt, cam, pxH = 720, calm = false) {
    this.t += dt;
    const P = this.pos, C = this.col, A = this._a, B = this._b, N = this._c, S = this._d, V = this._e, E = this._f, cp = cam.position;
    let q = 0;
    for (const st of this.list) {
      const len = st.a.distanceTo(st.b), wav = st.calm ? 0.35 : 1, flow = this.t * (st.calm ? 1.2 : 2.6);
      for (let r = 0; r < RIBBONS; r++) {
        const ph = st.seed * 3.1 + r * 2.09, amp = Math.min(0.55, 0.08 + len * 0.05) * wav, w0 = (0.022 + 0.01 * r) * Math.min(1.6, 0.7 + len * 0.05), turns = Math.min(SEG * 0.8, Math.max(5, len * 0.9));
        let px = 0, py = 0, pz = 0;
        for (let s = 0; s <= SEG; s++) {
          const u = s / SEG;
          // along the straight line, bowed up in the middle, a wave round it that travels towards the target
          A.lerpVectors(st.a, st.b, u); A.y += Math.sin(u * Math.PI) * len * 0.18;
          const wv = Math.sin(u * turns - flow * 2 + ph) * amp * Math.sin(u * Math.PI), wv2 = Math.cos(u * turns * 0.8 - flow * 1.6 + ph * 1.7) * amp * 0.7 * Math.sin(u * Math.PI);
          V.subVectors(st.b, st.a).normalize(); N.set(-V.z, 0, V.x).normalize(); A.addScaledVector(N, wv); A.y += wv2;
          if (s > 0) {
            // a strip facing the camera from (px,py,pz) to A
            B.set(px, py, pz); S.subVectors(A, B); E.subVectors(cp, A); N.crossVectors(S, E).normalize();
            const wA = w0 * (1 - u * 0.75) * st.k, wB = w0 * (1 - (u - 1 / SEG) * 0.75) * st.k;
            const o = q * 12;
            P[o] = B.x - N.x * wB; P[o + 1] = B.y - N.y * wB; P[o + 2] = B.z - N.z * wB; P[o + 3] = B.x + N.x * wB; P[o + 4] = B.y + N.y * wB; P[o + 5] = B.z + N.z * wB;
            P[o + 6] = A.x - N.x * wA; P[o + 7] = A.y - N.y * wA; P[o + 8] = A.z - N.z * wA; P[o + 9] = A.x + N.x * wA; P[o + 10] = A.y + N.y * wA; P[o + 11] = A.z + N.z * wA;
            // brightness: pulses flowing along it towards the target, fading in at the paws and out at the far end
            const b0 = st.k * (0.12 + 0.8 * Math.pow(Math.max(0, Math.sin((u - 1 / SEG) * turns * 1.4 - flow * 3 + ph)), 3)) * Math.min(1, (u - 1 / SEG) * 6 + 0.2) * (0.5 + 0.5 * (1 - u)) * (r ? 0.55 : 1);
            const b1 = st.k * (0.12 + 0.8 * Math.pow(Math.max(0, Math.sin(u * turns * 1.4 - flow * 3 + ph)), 3)) * Math.min(1, u * 6 + 0.2) * (0.5 + 0.5 * (1 - u)) * (r ? 0.55 : 1);
            for (let j = 0; j < 4; j++) { const b = j < 2 ? b0 : b1; C[o + j * 3] = GREEN.r * b; C[o + j * 3 + 1] = GREEN.g * b; C[o + j * 3 + 2] = GREEN.b * b; }
            q++;
            if (Math.random() < dt * (st.calm ? 1 : 3) * st.k) this.sparkle(A.x, A.y, A.z, 1, 0.04, st.calm);
          }
          px = A.x; py = A.y; pz = A.z;
        }
      }
    }
    const g = this.ribbons.geometry; g.setDrawRange(0, q * 6); if (q) { g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; }
    this.ribbons.visible = q > 0;
    let live = 0;
    for (let i = 0; i < this.np; i++) {
      if (this.life[i] <= 0) { this.sa[i] = 0; continue; }
      live++; this.life[i] -= dt; const k = i * 3;
      this.sp[k] += this.sv[k] * dt; this.sp[k + 1] += this.sv[k + 1] * dt; this.sp[k + 2] += this.sv[k + 2] * dt;
      this.sa[i] = Math.max(0, Math.min(1, this.life[i] * 2)) * (calm ? 0.8 : 0.6 + 0.4 * Math.sin(this.t * 20 + i));      // (a twinkle; Reduce motion: steady)
    }
    const pg = this.points.geometry; pg.attributes.position.needsUpdate = true; pg.attributes.alpha.needsUpdate = true; pg.attributes.size.needsUpdate = true;
    this.points.visible = live > 0;
    this.points.material.uniforms.uScale.value = pxH / 2 / Math.tan(cam.fov * Math.PI / 360);
  }
}
