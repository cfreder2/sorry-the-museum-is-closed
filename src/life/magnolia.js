// Heade's magnolias (Magnolias on Light Blue Velvet Cloth, src/life/100829-magnolias.js), and the one that gets out
// (src/escape/magnolia.js): the flowers, their leaves and the twig, made once here and painted by one shader, so that the
// show and the escapee are the same flower by the same hand.
//
// A flower is nine tepals in three whorls of three round a cone, as Magnolia grandiflora is and as he paints it: thick,
// spoon-shaped, cupped; the outer three green-olive on their backs (his bud is that green, the white showing only where
// the tips part), the inner ones cupped up round the cone. Every tepal is a grid whose shape is worked out on the GPU from
// how open its whorl is (one number a whorl), so a bud can open into a flower with nothing done on the CPU but those
// numbers: closed, the tepals lean out from the claw and curve in until their tips meet, each wrapped round the axis in
// an arc and laid a little over the next, the inner ones a little narrower so that no edge of theirs shows through; open,
// they spread from the cone, each a spoon (never rolled into a tube), each whorl standing a little inside and above the
// one before, so that none cuts through another. Where a
// flower lies on something (a leaf, the cloth), the tepals on its under side open only as far as that lets them. The
// cone is his pale green and knobbled, with the cream ring of stamens at its foot, and the claws stand in a short green
// receptacle on the stalk, so nothing of them shows below a bud.
//
// The paint is his: smooth, close and glossy, a creamy white made of greys. Warm ivory where his light falls; a cool grey-green
// in the turn, the cloth's blue-green coming up into the shade under a tepal; a waxy sheen; light through a thin rim. His
// leaves are a deep glossy green with broad pale sheens and a yellow-green rib, their backs a rusty brown felt; the twig is
// grey-brown with a pale cut end. The colours are his as they come out of the game's grade (src/finish.js: ACES and the
// rest), measured against his page: the velvet's shade, middle and light, its nap, and the whites. Nothing here uses the room's lamps: his light is in the paint (one direction, uSun, in the
// world), and the blooms throw their shade on what is under them through a few balls (uOcc).

import * as THREE from 'three';
import { clamp01, lerp } from '../paintlife.js';

const PI = Math.PI, TAU = PI * 2;
export const K_CLOTH = 0, K_LEAF = 1, K_TWIG = 2, K_PETAL = 3, K_CONE = 4, K_STAMEN = 5, K_CUP = 6;

// ---------------------------------------------------------------- geometry
// A grid surface from a rule f(u, v, o) (o.p the point, o.t aUv, o.l aP), u and v in 0..1, normals from the rule. Every
// vertex says what it is: aK (kind, which flower, a sub-kind).
const _o = { p: new THREE.Vector3(), t: new THREE.Vector2(), l: new THREE.Vector4() }, _q = [0, 1, 2, 3].map(() => new THREE.Vector3()), _n = new THREE.Vector3();
export const ATTR = [['position', 3], ['normal', 3], ['aUv', 2], ['aK', 3], ['aP', 4]];
export function surf(nu, nv, f, kind = 0, bloom = 0, sub = 0, normals = true) {
  const W = nv + 1, n = (nu + 1) * W, P = new Float32Array(n * 3), N = new Float32Array(n * 3), Tt = new Float32Array(n * 2), Lp = new Float32Array(n * 4), e = 2e-3;
  const at = (u, v, into) => { f(u, v, _o); return into.copy(_o.p); };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, k = i * W + j;
    _o.t.set(u, v); _o.l.set(0, 0, 0, 0); f(u, v, _o);
    P[k * 3] = _o.p.x; P[k * 3 + 1] = _o.p.y; P[k * 3 + 2] = _o.p.z;
    Tt[k * 2] = _o.t.x; Tt[k * 2 + 1] = _o.t.y; Lp[k * 4] = _o.l.x; Lp[k * 4 + 1] = _o.l.y; Lp[k * 4 + 2] = _o.l.z; Lp[k * 4 + 3] = _o.l.w;
    if (normals) {
      const uu = Math.min(1 - e, Math.max(e, u)), vv = Math.min(1 - e, Math.max(e, v));
      at(uu + e, vv, _q[0]).sub(at(uu - e, vv, _q[1])); at(uu, vv + e, _q[2]).sub(at(uu, vv - e, _q[3]));
      _n.crossVectors(_q[0], _q[2]); if (_n.lengthSq() < 1e-24) _n.set(0, 1, 0); else _n.normalize();
      N[k * 3] = _n.x; N[k * 3 + 1] = _n.y; N[k * 3 + 2] = _n.z;
    } else N[k * 3 + 1] = 1;
  }
  const Kk = new Float32Array(n * 3), idx = new Uint32Array(nu * nv * 6);
  for (let k = 0; k < n; k++) { Kk[k * 3] = kind; Kk[k * 3 + 1] = bloom; Kk[k * 3 + 2] = sub; }
  let w = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = (i + 1) * W + j, c = (i + 1) * W + j + 1, d = i * W + j + 1; idx[w++] = a; idx[w++] = b; idx[w++] = d; idx[w++] = b; idx[w++] = c; idx[w++] = d; }
  return { position: P, normal: N, aUv: Tt, aK: Kk, aP: Lp, index: idx };
}
export function merge(list) {
  let n = 0, m = 0; for (const g of list) { n += g.position.length / 3; m += g.index.length; }
  const out = new THREE.BufferGeometry();
  for (const [name, s] of ATTR) { const a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g[name], o); o += g[name].length; } out.setAttribute(name, new THREE.BufferAttribute(a, s)); }
  const I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let o = 0, base = 0;
  for (const g of list) { for (let i = 0; i < g.index.length; i++) I[o + i] = g.index[i] + base; o += g.index.length; base += g.position.length / 3; }
  out.setIndex(new THREE.BufferAttribute(I, 1));
  return out;
}
// Moved by m (positions and normals).
const _v = new THREE.Vector3(), _nm = new THREE.Matrix3();
export function place(g, m) {
  _nm.getNormalMatrix(m); const P = g.position, N = g.normal;
  for (let i = 0; i < P.length / 3; i++) {
    _v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(m); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z;
    _v.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).applyMatrix3(_nm).normalize(); N[i * 3] = _v.x; N[i * 3 + 1] = _v.y; N[i * 3 + 2] = _v.z;
  }
  return g;
}
// A matrix: at (x, y, z), its own +x (a leaf's length) turned to yaw about the up, tipped up by pitch, rolled about itself.
const _e = new THREE.Euler(), _qq = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
export const pose = (x, y, z, yaw, pitch = 0, roll = 0) => new THREE.Matrix4().compose(_p.set(x, y, z), _qq.setFromEuler(_e.set(roll, yaw, pitch, 'YZX')), _one);

// One flower: nine tepals (their shape is the shader's), the cone and the stamens, in the flower's own metres (axis +y,
// the claws at the origin). size: the outer tepals' length. seed varies it.
export function bloom(bi, size, seed = 0, { nu = 10, nv = 20 } = {}) {
  const parts = [];
  for (let wh = 0; wh < 3; wh++) for (let i = 0; i < 3; i++) {
    const phi = (i / 3) * TAU + wh * (PI / 3) + (wh === 2 ? PI / 6 : 0) + 0.1 * Math.sin(seed * 5 + i * 3 + wh), len = size * (1 - 0.05 * wh) * (1 + 0.04 * Math.sin(seed * 7 + i * 2.3 + wh * 1.7));
    const sd = ((seed * 13.7 + wh * 3.1 + i * 1.37) % 1 + 1) % 1;
    parts.push(surf(nu, nv, (u, v, o) => { o.p.set(0, size * 0.3, 0); o.t.set(u * 2 - 1, 0.3 * v + 0.7 * Math.sin(v * PI / 2)); o.l.set(phi, wh, len, sd); }, K_PETAL, bi, wh, false));      // (rows closer at the tip, where its outline turns)
  }
  // the cone: an egg drawn up to a blunt point, a third of a tepal long; the knobs are the shader's
  const H = size * 0.46, R = size * 0.15;
  parts.push(surf(14, 9, (u, v, o) => { const a = u * TAU, s = v, r = R * (s < 0.12 ? 0.82 + 1.5 * s : 1) * Math.pow(Math.max(0, 1 - Math.pow(s, 2.6)), 0.55); o.p.set(r * Math.cos(a), size * 0.035 + H * s, -r * Math.sin(a)); o.t.set(u, v); }, K_CONE, bi, 0));
  // the stamens: a ring of short cream straps round the cone's foot, flaring out a little; inside the cup, never out past
  // the claws, where it would show from below as a ring
  parts.push(surf(28, 3, (u, v, o) => { const a = u * TAU, r = R * (0.75 + 0.6 * v), y = size * (0.025 + 0.045 * v - 0.012 * v * v); o.p.set(r * Math.cos(a), y, -r * Math.sin(a)); o.t.set(u, v); }, K_STAMEN, bi, 0));
  // the receptacle the tepals stand in: a short green cup round their claws, so nothing of them shows below the bud
  parts.push(surf(18, 3, (u, v, o) => { const a = u * TAU, r = size * (0.03 + 0.1 * Math.sin(v * PI * 0.5)), y = size * (-0.05 + 0.075 * v); o.p.set(r * Math.cos(a), y, -r * Math.sin(a)); o.t.set(u, v); }, K_CUP, bi, 0));
  return parts;
}

// One of his leaves: along +x from the stalk, len long, wid at its widest, top face +y. Elliptic, a short point, folded a
// little along the rib, arched, its edge a little waved. Its kind's sub says which way it lies: 0 top up, 1 its brown back up.
export function leaf(m, len, wid, { fold = 0.22, arch = 0.06, wave = 0.012, twist = 0, sub = 0, bi = 0, nu = 6, nv = 12 } = {}) {
  const g = surf(nu, nv, (u, v, o) => {
    const s = v, x = u * 2 - 1;
    const w = wid * 0.5 * Math.pow(Math.sin(PI * Math.min(1, 0.04 + s * 0.98)), 0.75) * (1 - 0.18 * s) * (s > 0.86 ? 1 - Math.pow((s - 0.86) / 0.14, 1.6) * 0.55 : 1);
    const across = x * w, up = -fold * Math.abs(across) + arch * len * Math.sin(PI * s) + wave * len * Math.sin(s * 23 + x * 2) * x * x;
    const tw = twist * (s - 0.3);
    o.p.set(s * len, up * Math.cos(tw) + across * Math.sin(tw), across * Math.cos(tw) - up * Math.sin(tw));
    o.t.set(x, s);
  }, K_LEAF, bi, sub);
  // (seen from above, a leaf's top: its winding makes +y the front face, whichever way it is laid)
  return place(g, m);
}
// A rod along points (in the space it is given), r thick (r(v) if it tapers): the twig, a stalk.
export function rod(pts, r, nu, nv, kind = K_TWIG, bi = 0, sub = 0) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const Tn = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), c = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), Xv = new THREE.Vector3(1, 0, 0);
  return surf(nu, nv, (u, v, o) => {
    curve.getPoint(v, c); curve.getTangent(v, Tn); n1.crossVectors(Math.abs(Tn.z) > 0.9 ? Xv : Z, Tn).normalize(); n2.crossVectors(Tn, n1);
    const a = u * TAU, rr = typeof r === 'function' ? r(v) : r;
    o.p.copy(c).addScaledVector(n1, rr * Math.cos(a)).addScaledVector(n2, rr * Math.sin(a)); o.t.set(u, v);
  }, kind, bi, sub);
}
// The cut end of a rod: a disc at p, facing along d.
export function disc(p, d, r, kind = K_TWIG, bi = 0, sub = 1) {
  const dn = new THREE.Vector3(d[0], d[1], d[2]).normalize(), a = new THREE.Vector3(0, 1, 0); if (Math.abs(dn.y) > 0.9) a.set(1, 0, 0);
  const e1 = new THREE.Vector3().crossVectors(a, dn).normalize(), e2 = new THREE.Vector3().crossVectors(dn, e1);
  return surf(10, 2, (u, v, o) => { const t = u * TAU, rr = r * v; o.p.set(p[0], p[1], p[2]).addScaledVector(e1, rr * Math.cos(t)).addScaledVector(e2, rr * Math.sin(t)); o.t.set(u, v); }, kind, bi, sub);
}

// ---------------------------------------------------------------- the paint
const f3 = x => x.toFixed(4);
export const NOISE = /* glsl */`
float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mH(i), mH(i + vec2(1.0, 0.0)), f.x), mix(mH(i + vec2(0.0, 1.0)), mH(i + vec2(1.0, 1.0)), f.x), f.y); }`;

// The tepal, in GLSL: its point at u (across, -1..1) and v (along, 0..1), in its flower's own metres; P = (phi, whorl,
// length, seed); o, how open its whorl is; dn, which way is down, in the flower's space.
const TEPAL = /* glsl */`
float tepW(float v) {
  float a = 0.24 + 0.76 * sin(1.5708 * min(v / 0.58, 1.0));
  float q = max(v - 0.58, 0.0) / 0.42;
  return a * sqrt(max(0.0, 1.0 - 0.97 * q * q * q));
}
vec3 tepal(float u, float v, vec4 P, float o, vec3 dn) {
  float phi = P.x, wh = P.y, len = P.z, sd = P.w;
  vec3 d = vec3(cos(phi), 0.0, -sin(phi)), s = vec3(sin(phi), 0.0, cos(phi)), Y = vec3(0.0, 1.0, 0.0);
  // closed: out from the claw and curving in till the tips meet over the cone; open: spread, the tip turned back
  float ac = 0.8, bc = -1.8;
  float ao = wh < 0.5 ? 1.2 : (wh < 1.5 ? 1.0 : 0.74), bo = wh < 0.5 ? -0.2 : (wh < 1.5 ? -0.3 : -0.5);
  ao += 0.16 * (fract(sd * 7.31) - 0.5); bo += 0.2 * (fract(sd * 3.17) - 0.5);
  // on the side it lies on, it opens only as far as what is under it lets it
  float down = max(dot(d, dn), 0.0), lim = asin(clamp(-dn.y, -1.0, 1.0)) + 0.22;
  float dk = down * down; ao = mix(ao, min(ao, lim), dk); bo = mix(bo, min(bo, 0.05), dk);
  float a = mix(ac, ao, o), b = mix(bc, bo, o); if (abs(b) < 1.0e-3) b = 1.0e-3;
  float th = a + b * v, r0 = len * 0.11 * (1.0 - 0.14 * wh * o);      // (open, each whorl stands a little inside the one before)
  vec2 sp = vec2(cos(a) - cos(th), sin(th) - sin(a)) / b * len;
  vec3 S = d * (r0 + sp.x) + Y * (sp.y + len * 0.035 * wh * o);
  vec3 Nin = -d * cos(th) + Y * sin(th);
  // the cross-section: closed, an arc round the axis (the bud's own girth there); open, a gentle cup
  float spc = (cos(ac) - cos(ac + bc * v)) / bc * len, rhoC = max(r0 + spc, 0.035 * len);
  float wf = 0.53 - 0.03 * wh, w = len * wf * tepW(v) * (1.0 - 0.09 * wh * (1.0 - o));      // (closed, the inner ones a little narrower: no edge of theirs shows through)
  float so = o * o * (3.0 - 2.0 * o), c = 1.0 / mix(rhoC, len * wf / 0.9, so); c = min(c, mix(2.4, 1.0, so) / max(w, 1.0e-4));      // (open: a spoon, never a tube)
  float x = u * w;
  vec3 p = S + s * sin(c * x) / c + Nin * (1.0 - cos(c * x)) / c;
  // in the bud each one's leading edge lies just outside the next one's
  p -= Nin * (1.0 - o) * (0.05 * rhoC * (u + 1.0) + 0.022 * len * (2.0 - wh));
  // open: the tip turned back, the rim rolled a little, a slow wave in it
  float tip = smoothstep(0.6, 1.0, v);
  p -= Nin * len * o * (0.03 * tip * tip + 0.03 * u * u * smoothstep(0.25, 0.9, v));
  p += Nin * len * 0.014 * o * sin(v * 8.0 + sd * 19.0) * u * u;
  return p;
}`;

// The material for all of it: a MeshBasicMaterial (his light is in the paint), the tepals shaped in the vertex shader,
// every kind painted in the fragment shader. nb: how many flowers it has (each with uBM[i], its pose in the mesh's space,
// and uOp[i], how open its three whorls are and how much it breathes). col(hex): the colour nearest the picture's. cloth:
// whether the velvet is painted here too (the show's). The uniforms are returned as .userData.u, with uGone for the
// escapee's coming apart.
export function material({ nb = 1, col, cloth = false, key = 'magnolia' }) {
  const C = (h, a) => { const c = col(h, a); return `vec3(${f3(c.r)}, ${f3(c.g)}, ${f3(c.b)})`; };
  const u = {
    uBM: { value: Array.from({ length: nb }, () => new THREE.Matrix4()) }, uOp: { value: Array.from({ length: nb }, () => new THREE.Vector4(1, 1, 1, 0)) },
    uVis: { value: new THREE.Vector4(1, 1, 1, 1) }, uSun: { value: new THREE.Vector3(-0.5, 0.7, 0.5).normalize() }, uOcc: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -9, 0, 0)) },
    uLight: { value: 1 }, uFront: { value: 9 }, uShow: { value: 1 }, uGone: { value: 0 }, uT: { value: 0 }, uLx: { value: new THREE.Vector3(1, 0, 0) }, uDim: { value: 1 },
  };
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aK; attribute vec2 aUv; attribute vec4 aP;
uniform mat4 uBM[${nb}]; uniform vec4 uOp[${nb}]; uniform float uT;
varying vec3 vK, vLP, vW, vN; varying vec2 vUv2; varying vec4 vP; varying float vO;${TEPAL}`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vec3 ln = normal;
  int kind = int(aK.x + 0.5), bi = int(aK.y + 0.5); vO = 1.0;
  if (kind >= ${K_PETAL}) {
    mat4 M = uBM[0]; vec4 op = uOp[0];
${Array.from({ length: nb - 1 }, (_, i) => `    if (bi == ${i + 1}) { M = uBM[${i + 1}]; op = uOp[${i + 1}]; }`).join('\n')}
    mat3 R = mat3(M); vec3 dn = normalize(transpose(R) * vec3(0.0, -1.0, 0.0));
    float wh = aP.y, o = wh < 0.5 ? op.x : (wh < 1.5 ? op.y : op.z);
    if (kind == ${K_PETAL}) {
      // (the three of a whorl do not go quite together)
      float stag = fract(aP.w * 5.71); if (o < 1.0) o = clamp((o - 0.12 * stag) / (1.0 - 0.12 * stag), 0.0, 1.0);
      o += op.w * 0.03 * sin(uT * 0.8 + aP.x * 2.0 + wh);
      float e = 0.03;
      vec3 p0 = tepal(aUv.x, aUv.y, aP, o, dn);
      vec3 pu = tepal(min(aUv.x + e, 1.0), aUv.y, aP, o, dn) - tepal(max(aUv.x - e, -1.0), aUv.y, aP, o, dn);
      vec3 pv = tepal(aUv.x, min(aUv.y + e, 1.0), aP, o, dn) - tepal(aUv.x, max(aUv.y - e, 0.0), aP, o, dn);
      transformed = p0; ln = cross(pu, pv); if (dot(ln, ln) < 1.0e-14) ln = vec3(0.0, 1.0, 0.0);
      vO = o;
    } else {
      // the cone stands up a little and the stamens spread as the inner whorl opens
      float oi = clamp(op.z, 0.0, 1.2); vO = oi;
      if (kind == ${K_CONE}) transformed.y *= mix(0.62, 1.0, smoothstep(0.0, 0.7, oi));
      else if (kind == ${K_STAMEN}) { transformed.xz *= mix(0.4, 1.05, smoothstep(0.0, 0.8, oi)); transformed.y *= mix(0.7, 1.0, oi); }      // (in the bud the stamens lie close round the cone, inside it)
    }
    transformed = (M * vec4(transformed, 1.0)).xyz; ln = R * ln;
  }
  vK = aK; vUv2 = aUv; vP = aP; vLP = transformed;
  vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vN = normalize(mat3(modelMatrix) * ln);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uSun; uniform vec4 uOcc[4]; uniform vec4 uVis; uniform float uLight, uFront, uShow, uGone, uT, uDim; uniform vec3 uLx;
varying vec3 vK, vLP, vW, vN; varying vec2 vUv2; varying vec4 vP; varying float vO;${NOISE}
// how much of his light has come to where this is (it comes on from the left)
float lightAt() { float x = dot(vLP, uLx); return uLight * smoothstep(x - 0.3, x + 0.5, uFront) * (1.12 - 0.3 * smoothstep(-0.9, 1.0, x)); }
// the shade a flower (a ball) throws, away from his light; not its own
float shadeAt(vec3 P, int self) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i == self) continue;
    vec4 o = uOcc[i]; if (o.w <= 0.0) continue;
    vec3 d = o.xyz - P; float t = dot(d, uSun); if (t <= 0.0) continue;
    float dist = length(d - uSun * t);
    s = max(s, smoothstep(o.w * 1.25, o.w * 0.3, dist) * smoothstep(0.0, o.w * 0.5, t) * smoothstep(o.w * 6.0, o.w * 2.0, t));
  }
  return s;
}
// and how close it is under one (the dark where it touches)
float nearAt(vec3 P, int self) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) { if (i == self) continue; vec4 o = uOcc[i]; if (o.w <= 0.0) continue; s = max(s, smoothstep(o.w * 1.15, o.w * 0.45, length((P - o.xyz) * vec3(1.0, 1.6, 1.0)))); }
  return s;
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
  // (it comes in through a fine dither, and comes apart the same way)
  vec2 bq = mod(floor(gl_FragCoord.xy), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0;
  if (uShow < 1.0 && uShow < bt) discard;
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  int kind = int(vK.x + 0.5), bi = int(vK.y + 0.5), sub = int(vK.z + 0.5);
  if (kind >= ${K_PETAL} && ((bi == 0 && uVis.x < 0.5) || (bi == 1 && uVis.y < 0.5))) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  bool back = !gl_FrontFacing;
  if (kind == ${K_PETAL} || kind == ${K_LEAF}) { if (back) N = -N; } else if (dot(N, V) < 0.0) N = -N;
  vec3 Lk = uSun, Hh = normalize(Lk + V);
  float nl = dot(N, Lk), lit = lightAt();
  vec3 c = vec3(0.0), add = vec3(0.0);
  int self = kind >= ${K_PETAL} ? bi : -1;
  float shd = shadeAt(vW, self);
  if (kind == ${K_PETAL}) {
    // a tepal: his white made of greys. The inside of the cup (the front face) warm ivory in the light, a cool grey-green
    // in the turn, the cloth's green coming up into the shade under it; the back of an outer one green-olive, as his bud
    // is, going to cream at the rim and the tip
    float v = vUv2.y, au = abs(vUv2.x), wh = vP.y, sd = vP.w;
    float tone = nl + 0.06 * (mN(vec2(vUv2.x * 3.0 + sd * 9.0, v * 5.0)) - 0.5);
    vec3 lt = ${C('#cac192', 0.0)}, hf = ${C('#9b9978', 0.0)}, dk = ${C('#66695b', 0.0)}, cold = ${C('#3d5a54', 0.1)};      // (his creamy whites, as they come out through the game's grade, src/finish.js)
    if (back) {
      // the back: an outer tepal's is his bud's green, only a little paler once it is open; the inner ones' a cream
      float g = wh < 0.5 ? mix(1.0, 0.08, smoothstep(0.15, 0.9, clamp(vO, 0.0, 1.0))) * (1.0 - smoothstep(0.88, 1.0, v)) * (1.0 - 0.45 * smoothstep(0.88, 1.0, au)) : (wh < 1.5 ? 0.3 * (1.0 - clamp(vO, 0.0, 1.0)) : 0.0);
      lt = mix(lt, ${C('#9c9e5e', 0.05)}, g); hf = mix(hf, ${C('#686c36', 0.05)}, g); dk = mix(dk, ${C('#2a3018', 0.05)}, g);
    }
    c = mix(dk, hf, smoothstep(-0.45, 0.4, tone)); c = mix(c, lt, smoothstep(0.3, 0.92, tone));
    // the cloth's green thrown up into what faces down, and deep in the cup a breath of green-yellow
    c = mix(c, c * 0.55 + cold * 0.55, 0.45 * max(-N.y, 0.0) * smoothstep(0.3, -0.4, tone));
    if (!back) c = mix(c, c * ${C('#d6d4a2', 0.0)} * 1.08, 0.5 * smoothstep(0.35, 0.0, v) * vO);
    // the cup is in its own shade down at the claw; less so where it is open
    if (!back) c *= mix(mix(0.85, 0.62, smoothstep(0.2, 0.9, clamp(vO, 0.0, 1.0))), 1.0, smoothstep(0.0, 0.8, v)) * (wh < 1.5 ? mix(1.0, 0.72, smoothstep(0.5, 0.1, v) * clamp(vO, 0.0, 1.0)) : 1.0);
    // a hair of shade at the rim, and the faintest grain along it
    c *= 1.0 - 0.07 * smoothstep(0.86, 1.0, au) - 0.025 * smoothstep(0.55, 1.0, sin(vUv2.x * 38.0 + v * 4.0 + sd * 20.0));
    // light through it where it is thin (the rim, the tip) and lit from behind
    c += ${C('#efe6c2', 0.04)} * 0.22 * max(-nl, 0.0) * (0.3 + 0.7 * max(au * au, v * v)) * lit;
    // the waxy sheen
    add = ${C('#fffbec', 0.0)} * (0.13 * pow(max(dot(N, Hh), 0.0), 24.0) + 0.05 * pow(max(dot(N, Hh), 0.0), 160.0));
    c *= 1.0 - 0.55 * shd;
    c = c * mix(0.1, 1.0, lit); add *= lit * (1.0 - shd);
  } else if (kind == ${K_CONE}) {
    // the cone: pale green, close-set knobs (the pistils) in a spiral, a little fuzz of light on them
    float a = vUv2.x * 6.28318, h = vUv2.y;
    vec2 q = vec2(vUv2.x * 22.0 + h * 5.0, h * 15.0);
    vec2 f = fract(q) - 0.5; float knob = smoothstep(0.42, 0.1, length(f * vec2(1.0, 1.25)));
    float tone = nl + 0.35 * (knob - 0.5);
    c = mix(${C('#4e5e26', 0.05)}, ${C('#a2b45e', 0.05)}, smoothstep(-0.5, 0.3, tone)); c = mix(c, ${C('#d4df98', 0.04)}, smoothstep(0.2, 0.9, tone) * (0.5 + 0.5 * knob));
    c *= 0.82 + 0.18 * knob; c *= mix(0.7, 1.0, smoothstep(0.0, 0.25, h));
    c *= 1.0 - 0.4 * shd;
    c = c * mix(0.1, 1.0, lit);
  } else if (kind == ${K_CUP}) {
    // the receptacle: the stalk's yellow-green, darker down where it meets the stalk
    c = mix(${C('#2e3814', 0.05)}, ${C('#97a24a', 0.05)}, smoothstep(-0.4, 0.7, nl)) * mix(0.7, 1.0, vUv2.y);
    c *= 1.0 - 0.4 * shd;
    c = c * mix(0.1, 1.0, lit);
  } else if (kind == ${K_STAMEN}) {
    // the stamens: cream straps side by side, a darker line between, a little ochre at their tips
    float sx = fract(vUv2.x * 64.0), line = smoothstep(0.0, 0.18, sx) * smoothstep(1.0, 0.82, sx);
    c = mix(${C('#857a52', 0.05)}, ${C('#e8dfb8', 0.05)}, smoothstep(-0.5, 0.5, nl)) * (0.7 + 0.3 * line);
    c = mix(c, c * ${C('#c8a868', 0.0)}, 0.5 * smoothstep(0.55, 1.0, vUv2.y));
    c *= 1.0 - 0.4 * shd;
    c = c * mix(0.1, 1.0, lit);
  } else if (kind == ${K_LEAF}) {
    float x = vUv2.x, v = vUv2.y, ax = abs(x);
    bool under = back;
    if (!under) {
      // the top of a leaf: deep glossy green, yellow-green where the light lies on it, a broad pale sheen, the rib light
      float tone = nl + 0.08 * (mN(vec2(x * 4.0, v * 9.0)) - 0.5);
      c = mix(${C('#0b160a', 0.05)}, ${C('#21381a', 0.06)}, smoothstep(-0.4, 0.4, tone)); c = mix(c, ${C('#52702a', 0.06)}, smoothstep(0.35, 0.95, tone));
      float rib = 1.0 - smoothstep(0.015, 0.045, ax);
      float vein = smoothstep(0.82, 1.0, sin((v - ax * 0.42) * 46.0)) * smoothstep(0.06, 0.2, ax) * smoothstep(0.98, 0.7, ax);
      c = mix(c, ${C('#8c9a48', 0.05)}, 0.7 * rib); c *= 1.0 - 0.1 * vein;
      c *= mix(0.88, 1.0, smoothstep(1.0, 0.85, ax));
      float sh1 = pow(max(dot(N, Hh), 0.0), 14.0), sh2 = pow(max(dot(N, Hh), 0.0), 70.0);
      add = ${C('#d8e2b0', 0.0)} * (0.28 * sh1 + 0.5 * sh2) * (0.75 + 0.25 * mN(vec2(x * 7.0, v * 13.0)));
    } else {
      // its back: a rusty brown felt, matt, the rib raised and paler
      float tone = nl + 0.1 * (mN(vec2(x * 9.0, v * 21.0)) - 0.5);
      c = mix(${C('#2a1a0c', 0.05)}, ${C('#3e2814', 0.06)}, smoothstep(-0.45, 0.35, tone)); c = mix(c, ${C('#5e3c1e', 0.06)}, smoothstep(0.3, 0.95, tone));
      c = mix(c, ${C('#8a6a44', 0.05)}, 0.45 * (1.0 - smoothstep(0.015, 0.05, ax)));
      c *= 0.92 + 0.08 * mN(vec2(x * 60.0, v * 90.0));
      // (his backs are lit with a sheen of their own, a little gold)
      add = ${C('#c89858', 0.0)} * 0.08 * pow(max(dot(N, Hh), 0.0), 6.0);
    }
    float occ = nearAt(vW, -1);
    c *= (1.0 - 0.7 * shd) * (1.0 - 0.4 * occ); add *= 1.0 - shd;
    c = c * mix(0.07, 1.0, lit); add *= lit;
  } else if (kind == ${K_TWIG}) {
    if (sub == 1) {
      // the cut end: pale wood, a ring of bark round it
      c = mix(${C('#a08a60', 0.05)}, ${C('#e0d0a4', 0.05)}, smoothstep(-0.3, 0.6, nl)) * mix(0.55, 1.0, smoothstep(1.0, 0.75, vUv2.y));
    } else if (sub == 2) {
      // a flower's stalk: yellow-green
      c = mix(${C('#3a4418', 0.05)}, ${C('#a6b04e', 0.05)}, smoothstep(-0.4, 0.7, nl));
    } else {
      float n = mN(vec2(vUv2.x * 9.0, vUv2.y * 70.0));
      c = mix(${C('#2a2218', 0.05)}, ${C('#7a6a52', 0.05)}, smoothstep(-0.4, 0.7, nl + 0.2 * (n - 0.5)));
      c *= 1.0 - 0.25 * smoothstep(0.85, 0.95, mN(vec2(vUv2.x * 14.0, vUv2.y * 200.0)));
    }
    c *= 1.0 - 0.5 * shd;
    c = c * mix(0.08, 1.0, lit);
  }${cloth ? ` else {
    // his velvet: a deep green-blue, the nap catching his light in pale silvery blue on every fold that turns to it and
    // at every edge seen glancing; crushed here and there, so the light lies on it in broken patches
    vec3 q = vLP;
    float nap = mN(q.xz * 11.0 + q.y * 7.0), crush = mN(q.xz * 3.1 + vec2(q.y * 2.0, 0.0) + 4.0), fine = mN(vec2(q.x * 140.0 + q.y * 60.0, q.z * 140.0 - q.y * 30.0));
    float d = nl + 0.18 * (crush - 0.5);
    c = mix(${C('#202922', 0.0)}, ${C('#2e3c34', 0.0)}, smoothstep(-0.6, 0.15, d)); c = mix(c, ${C('#47574f', 0.0)}, smoothstep(0.1, 0.9, d));      // (his velvet's shade, middle and light, as they come out through src/finish.js)
    c *= 0.62;      // (under his light, lit to 1.1 at the left: brought back down to his depth, L* about 20)
    float nv = max(dot(N, V), 0.0);
    float glance = pow(1.0 - nv, 4.0) * smoothstep(-0.1, 0.6, nl);
    float catchL = smoothstep(0.5, 0.95, d + 0.45 * (crush - 0.5)) * (0.2 + 0.8 * nap) * smoothstep(0.35, 0.7, crush);
    add = ${C('#656f63', 0.0)} * (0.35 * catchL + 0.1 * glance) * (0.85 + 0.15 * fine);
    float occ = nearAt(vW, -1);
    c *= (1.0 - 0.72 * shd) * (1.0 - 0.55 * occ); add *= (1.0 - 0.9 * shd) * (1.0 - 0.7 * occ);
    c *= 0.92 + 0.12 * fine;
    c = c * mix(0.08, 1.0, lit); add *= lit;
  }` : ''}
  diffuseColor.rgb = (c + add) * uDim;
  }`);
  };
  m.customProgramCacheKey = () => key + '-' + nb + (cloth ? '-cloth' : '');
  return m;
}

// A flower's pose: at p (Vector3), its axis along ax, turned spin about it. Into m.
const _a = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _qa = new THREE.Quaternion(), _qs = new THREE.Quaternion();
export function aim(m, p, ax, spin, scale = 1) {
  _a.copy(ax).normalize(); _qa.setFromUnitVectors(_y, _a); _qs.setFromAxisAngle(_y, spin); _qa.multiply(_qs);
  _p.set(scale, scale, scale);
  return m.compose(p, _qa, _p);
}
export { clamp01, lerp };
