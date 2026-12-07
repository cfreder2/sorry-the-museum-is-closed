// George Inness's heron, out of The Home of the Heron (1893): the bird, the marks it is made of and its reflection, shared by
// the show (src/life/64724-home-of-the-heron.js) and the escapee (src/escape/heron.js).
//
// His heron is not drawn: it is a dark place in the glow, a soft blot of umber with a neck and a bill, its edges lost in the
// air, and his late pictures are all made that way, of tone, without a line. So the heron here is made only of his soft
// marks, as he laid them: scumbled dabs for the body (cards that turn to face the eye, so the outline is broken and soft
// from every side), soft strokes along the neck, the legs and the bill (cards that turn about their own length), and long
// feathers that lie in the wing's own plane when it opens. Under them is only a small skeleton: a body, a neck of six
// lengths with the heron's kink in it, a head, two legs that bend backwards at the heel, two wings of three bones each.
// Nothing smooth is ever seen. Its colour is his: umber nearly black, a little warmer on the back; where the light of the
// sky is behind it, the edges of the dabs of its body and head facing that light catch it (a rim of his gold). Its strokes
// take no light: the neck is one dark line in one colour, thick at the shoulders and finer to a small dark head and a
// short bill; and an open wing is one dark shape.
//
// The reflection: every card has a twin, mirrored in the floor, which is laid onto the floor along the line from the eye
// (so it is where the heron's reflection in still water would be, from any camera), and shown only on the water, darker,
// broken by the ripples. Herons, reeds and reflections are one instanced mesh, one draw call.
//
//   atlasJob(low)              a generator: the atlas of his marks, a cell a step (atlasTexture() when it has run)
//   cardMaterial(opts)         the material for the cards (uniforms in material.userData.u)
//   Cards(n, material)         n cards in one InstancedMesh: set*(i, ...), mirror pairs, flush()
//   Heron(cards, opts)         the bird on its skeleton: pose(P) lays its cards; newPose() the pose it reads
import * as THREE from 'three';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ the atlas: his marks --
export const CELL = { dab: 0, stroke: 1, line: 2, feather: 3, tuft: 4, mist: 5, bill: 6, blot: 7, limb: 8, scrub: 9 };
const NC = 10;
let ATLAS = null;
export const atlasTexture = () => ATLAS;
export function* atlasJob(low = false) {
  if (ATLAS) return ATLAS;
  const S = low ? 32 : 64, W = S * NC, H = S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }), img = g.createImageData(W, H), d = img.data, R = rng(64724);
  const ph = Array.from({ length: 12 }, () => R() * TAU);
  const hash = (x, y) => { const q = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return q - Math.floor(q); };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), sx), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), sx), sy); };
  // (u, v in -1..1 across the cell, v the long way, up; returns [alpha, value])
  const cells = [
    // a scumbled dab: a soft irregular round, dragged dry at its edge (the canvas's grain shows through)
    (u, v) => { const a = Math.atan2(v, u), e = 0.78 + 0.08 * Math.sin(a * 2 + ph[0]) + 0.06 * Math.sin(a * 3 + ph[1]) + 0.04 * Math.sin(a * 5 + ph[2]), r = Math.hypot(u, v) / e;
      const grain = vn(u * 7 + 3, v * 7) * 0.6 + vn(u * 15, v * 15 + 9) * 0.4; return [clamp((1 - r) * 2.2 + 0.25 - (1 - grain) * 0.55 * sm(r * 1.6 - 0.3), 0, 1), 0.86 + 0.14 * grain]; },
    // a soft stroke, long: tapered at both ends, bristle streaks along it
    (u, v) => { const t = (v + 1) / 2, w = 0.62 * Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.6) + 0.02, br = 0.7 + 0.3 * vn(u * 9 + 1, v * 1.5);
      return [clamp((1 - Math.abs(u + 0.06 * Math.sin(v * 2 + ph[3])) / w) * 1.8 * br - 0.05, 0, 1), 0.85 + 0.15 * br]; },
    // a line: narrow, soft-sided, a little ragged
    (u, v) => { const t = (v + 1) / 2, w = 0.36 * (0.75 + 0.25 * Math.sin(Math.PI * t)), x = Math.abs(u + 0.05 * Math.sin(v * 3 + ph[4]));
      return [clamp((1 - x / w) * 2.0 * sm(t * 8) * sm((1 - t) * 8), 0, 1), 0.9 + 0.1 * vn(u * 4, v * 6)]; },
    // a flight feather: a soft blade from its root (v = -1) to a rounded tip, the vane thinner (the light comes through it)
    (u, v) => { const t = (v + 1) / 2, w = 0.5 * Math.pow(clamp(t * 1.4, 0, 1), 0.35) * (1 - Math.pow(clamp((t - 0.72) / 0.28, 0, 1), 2) * 0.7) + 0.04, x = Math.abs(u - 0.08 * t * t);
      const vane = clamp((1 - x / (w * (0.85 + 0.3 * vn(v * 3 + 11, u * 2)))) * 2.4, 0, 1), shaft = Math.exp(-Math.pow(x / 0.08, 2)), barbs = 0.9 + 0.1 * vn(u * 3, v * 5);
      return [clamp(vane * (0.94 + 0.06 * shaft) * (0.6 + 0.4 * barbs) / 0.96 * sm(t * 6) * sm((1 - t) * 14), 0, 1), 0.92 + 0.08 * shaft]; },
    // a tuft of marsh grass: blades from a dark root fanning up, each soft and thin
    (u, v) => { let a = 0; const t = (v + 1) / 2;
      for (let i = 0; i < 7; i++) { const lean = (i - 3) * 0.13 + 0.06 * Math.sin(ph[5] + i * 2.3), top = 0.55 + 0.45 * hash(i, 7), x = u - lean * t * 1.6 - 0.1 * t * t * Math.sin(ph[6] + i), wd = 0.11 * (1 - t / top) + 0.012;
        if (t < top) a = Math.max(a, clamp((1 - Math.abs(x) / wd) * 1.6, 0, 1) * sm((top - t) * 10)); }
      return [a * sm(t * 20), 0.8 + 0.2 * t]; },
    // mist: very soft, wider than it is tall (the cell is laid wide)
    (u, v) => { const r = Math.hypot(u, v), n = vn(u * 3 + 5, v * 3 + 2); return [clamp(Math.exp(-r * r * 2.6) * (0.75 + 0.25 * n) - 0.02, 0, 1) * sm((1 - r) * 4), 1]; },
    // the bill: a dagger, broad at the face and drawn to a point
    (u, v) => { const t = (v + 1) / 2, w = 0.42 * Math.pow(1 - t, 0.8) + 0.02; return [clamp((1 - Math.abs(u) / w) * 2.4 * sm(t * 10 + 0.2) * sm((1 - t) * 30), 0, 1), 0.92]; },
    // a blot: rounder and fuller than the dab, its middle solid
    (u, v) => { const a = Math.atan2(v, u), e = 0.86 + 0.06 * Math.sin(a * 3 + ph[7]) + 0.04 * Math.sin(a * 5 + ph[8]), r = Math.hypot(u, v) / e, gr = vn(u * 8, v * 8 + 4);
      return [clamp((1 - r) * 3.0 + 0.2 - (1 - gr) * 0.4 * sm(r * 2 - 1), 0, 1), 0.9 + 0.1 * gr]; },
    // a limb: a soft band of even width, rounded at its ends (a neck, a thigh), so lengths laid end over end are one line
    (u, v) => { const t = (v + 1) / 2, w = 0.6 * Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.22) + 0.02, gr = 0.85 + 0.15 * vn(u * 6 + 2, v * 2);
      return [clamp((1 - Math.abs(u) / w) * 3.2, 0, 1), 0.9 + 0.1 * gr]; },
    // scrub: a low mound of dry brush dragged sideways (his brush in the marsh), flat underneath
    (u, v) => { const r = Math.hypot(u / 0.95, (v + 0.75) / 1.55), st = vn(u * 2.5 + 7, v * 13) * 0.65 + vn(u * 9, v * 4) * 0.35;
      return [clamp((1 - r) * 2.6, 0, 1) * (0.5 + 0.5 * st) * sm((v + 0.8) * 7), 0.85 + 0.15 * st]; },
  ];
  for (let c = 0; c < NC; c++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < S; x++) {
      const u = (x + 0.5) / (S / 2) - 1, v = 1 - (y + 0.5) / (S / 2), [a, val] = cells[c](u, v), o = (y * W + c * S + x) * 4, k = Math.round(255 * clamp(val, 0, 1));
      d[o] = d[o + 1] = d[o + 2] = k; d[o + 3] = Math.round(255 * clamp(a, 0, 1));
    }
    yield;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.premultiplyAlpha = false;
  ATLAS = t; return t;
}
// (a cell's rectangle in the atlas, inset a texel so its neighbour never bleeds in)
const cellRect = (c, low) => { const S = low ? 32 : 64, W = S * NC, e = 0.75 / W; return [c / NC + e, e * NC, 1 / NC - 2 * e, 1 - 2 * e * NC]; };

// ------------------------------------------------------------------ the material --
// Cards in one instanced mesh, laid in the vertex shader three ways (aInfo.x): 0 flat in the room (its instance matrix's
// x and y columns are its two sides), 1 a stroke turned about its own length to face the eye (y column: its length; x
// column's length: its width), 2 a dab facing the eye (x and y columns' lengths: its width and height). The z column is
// the surface's normal there, for the light from behind (the rim). aInfo.y: how much rim it may catch (or, for mist, its
// opacity); aInfo.z: a seed; aInfo.w: what it is (KIND).
// A mirrored twin (KIND.mirror, .reedMirror) is laid onto the floor along the line from the eye, and shown only on the
// water: waterIn(q) > 0, q in the water's own terms (along the wall and out from it, from uMaskO by uAx), the GLSL a show
// hands in (`mask`).
export const KIND = { heron: 0, mirror: 1, mist: 2, reed: 3, reedMirror: 4 };
export function cardMaterial({ map, mask = 'float waterIn(vec2 q) { return 1.0 - length(q) / 0.3; }', glow = 0 } = {}) {
  const u = {
    uGlow: { value: glow }, uGold: { value: new THREE.Color('#e3a24c') }, uLight: { value: new THREE.Vector3(0, 0.3, -1).normalize() },
    uForm: { value: 1 }, uGone: { value: 0 }, uFloor: { value: 0 }, uMirror: { value: 1 }, uMist: { value: 0 }, uT: { value: 0 },
    uMaskO: { value: new THREE.Vector3() }, uAx: { value: new THREE.Vector4(1, 0, 0, 1) }, uWaterTone: { value: new THREE.Color('#2a1606') }, uRipple: { value: 1 }, uOpen: { value: 0 },
  };
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 aRect; attribute vec4 aInfo;\nuniform float uFloor, uForm;\nvarying vec4 vRect; varying vec2 vQ; varying vec4 vInfo; varying vec3 vN; varying vec3 vW;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vRect = aRect; vQ = uv; vInfo = aInfo;')
      .replace('#include <project_vertex>', /* glsl */`
  vec4 mvPosition;
  {
    vec3 iO = instanceMatrix[3].xyz, iX = instanceMatrix[0].xyz, iY = instanceMatrix[1].xyz, iZ = instanceMatrix[2].xyz;
    float md = aInfo.x, kd = aInfo.w;
    // (gathering out of the dusk: each mark of the bird grows from small, in its own time)
    float gs = (kd < 1.5) ? mix(0.75, 1.0, smoothstep(aInfo.z * 0.25, aInfo.z * 0.25 + 0.75, uForm)) : 1.0;
    vec2 p2 = position.xy * gs;
    if (md < 0.5) mvPosition = modelViewMatrix * vec4(iO + iX * p2.x + iY * p2.y, 1.0);
    else {
      vec3 vO = (modelViewMatrix * vec4(iO, 1.0)).xyz;
      if (md < 1.5) {
        vec3 vY = mat3(modelViewMatrix) * iY, sd = cross(vY, vO); float sl = length(sd);
        sd = sl > 1.0e-7 ? sd / sl : vec3(1.0, 0.0, 0.0);
        mvPosition = vec4(vO + sd * length(iX) * p2.x + vY * p2.y, 1.0);
      } else {
        float r = aInfo.z * 6.2831, c = cos(r), s = sin(r);
        vec2 q = vec2(p2.x * length(iX), p2.y * length(iY));
        if (kd > 1.5 && kd < 2.5) q = vec2(p2.x * length(iX), p2.y * length(iY));      // (mist lies level, unturned)
        else q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
        mvPosition = vec4(vO + vec3(q, 0.0), 1.0);
      }
    }
    // the world: where this corner is, and the surface's normal there
    vW = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);
    vN = normalize(mat3(modelMatrix) * (length(iZ) > 0.0 ? iZ : vec3(0.0, 1.0, 0.0)));
    // a reflection: laid onto the water along the line from the eye (and never in a view from under the floor)
    if (kd > 0.5 && kd < 1.5 || kd > 3.5) {
      float h = cameraPosition.y - uFloor;
      if (h < 0.01) mvPosition = vec4(0.0, 0.0, 1.0e4, 1.0);
      else { float k = h / max(cameraPosition.y - vW.y, 1.0e-4); vW = cameraPosition + (vW - cameraPosition) * k; vW.y = uFloor + 0.004; mvPosition = viewMatrix * vec4(vW, 1.0); }
    }
    gl_Position = projectionMatrix * mvPosition;
  }`);
    sh.fragmentShader = 'uniform vec3 uGold, uLight, uMaskO, uWaterTone; uniform vec4 uAx; uniform float uGlow, uForm, uGone, uMirror, uMist, uT, uRipple, uOpen;\nvarying vec4 vRect; varying vec2 vQ; varying vec4 vInfo; varying vec3 vN; varying vec3 vW;\n' + mask + '\n' + sh.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`
  vec4 cTx = texture2D(map, vRect.xy + vQ * vRect.zw);
  float kd = vInfo.w, ca = cTx.a, hGold = 0.0;
  bool twin = kd > 0.5 && kd < 1.5 || kd > 3.5;
  vec3 V = normalize(cameraPosition - vW);
  diffuseColor.rgb *= cTx.rgb;
  // gathering out of the dusk (the bird and its reflection): each mark in its own time
  // (a dab of the bird is solid inside its soft edge, so where they overlap the mass is one tone, not darker spots on a
  // paler ground)
  if (kd < 1.5 && vInfo.x > 1.5) ca = smoothstep(0.08, 0.5, ca);
  if (kd < 1.5 && vInfo.x < 0.5) ca = smoothstep(0.05, 0.4, ca);      // (and a feather, so a folded wing is not a paler panel on the body)
  if (kd < 1.5) ca *= smoothstep(vInfo.z * 0.25, vInfo.z * 0.25 + 0.75, uForm);
  if (kd > 1.5 && kd < 2.5) ca *= vInfo.y * uMist;
  else {
    // his gold where the light of the sky is behind a mark (seen from this eye): only the edges of the dabs of the body and
    // head that face that light catch it. A stroke (neck, legs, bill, reed) and a flight feather take none, so a neck is one
    // dark line in one colour, not a row of lit lengths
    float back = smoothstep(-0.2, 0.8, dot(-V, uLight)), edge = 1.0 - smoothstep(0.25, 0.95, cTx.a);
    float side = 1.0;
    if (vInfo.x > 1.5) { vec3 N = normalize(vN); side = smoothstep(-0.1, 0.6, dot(N, uLight)) * smoothstep(0.6, 0.1, abs(dot(N, V))); }
    hGold = min(vInfo.y, 1.0) * uGlow * side * (0.25 + 0.75 * back) * edge * edge * 0.42;
    // (a flight feather takes none: the open wing is one dark shape, and no feather has a rim of its own)
    if (vInfo.x < 1.5) hGold = 0.0;
  }
  // the reflection: only on the water, softer, broken by the ripples
  if (twin) {
    vec2 lq = vW.xz - uMaskO.xz, q = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
    float w = smoothstep(0.0, 0.04, waterIn(q));
    float rip = 0.72 + 0.28 * sin(q.y * 140.0 + sin(q.x * 9.0 + uT * 0.7) * 2.5 + uT * 1.6 * uRipple);
    ca *= uMirror * w * rip * 0.8; hGold *= 0.5;
  }
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  diffuseColor.a *= ca;
  if (diffuseColor.a < 0.004) discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (twin) diffuseColor.rgb = mix(diffuseColor.rgb, uWaterTone, 0.3);\n  diffuseColor.rgb += uGold * hGold;');
  };
  m.customProgramCacheKey = () => 'innessheron|' + mask.length;
  return m;
}

// ------------------------------------------------------------------ the cards --
export class Cards {
  constructor(n, material, low = false) {
    const g = new THREE.PlaneGeometry(1, 1);
    this.n = n; this.low = low;
    this.aRect = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('aRect', this.aRect); g.setAttribute('aInfo', this.aInfo);
    const mesh = this.mesh = new THREE.InstancedMesh(g, material, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
    this.M = mesh.instanceMatrix.array; this.M.fill(0);
    const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) mesh.setColorAt(i, c);
    this.twin = new Int32Array(n).fill(-1);      // (each card's mirrored twin, if it has one)
    this.floorY = 0; this.used = 0;
  }
  // the next free card: its cell, how it is laid, how much rim it may catch, its kind, a seed, its colour
  take(cell, mode, rim, kind, seed, color) {
    const i = this.used++; if (i >= this.n) throw new Error('inness-heron: out of cards');
    this.aRect.array.set(cellRect(cell, this.low), i * 4);
    const a = i * 4; this.aInfo.array[a] = mode; this.aInfo.array[a + 1] = rim; this.aInfo.array[a + 2] = seed; this.aInfo.array[a + 3] = kind;
    if (color) this.mesh.setColorAt(i, color);
    return i;
  }
  // a twin for card i, mirrored in the floor (the same cell, laid the same way, of the mirror's kind)
  pair(i, kind = KIND.mirror) {
    const j = this.take(0, 0, 0, kind, 0, null);
    this.aRect.array.copyWithin(j * 4, i * 4, i * 4 + 4); const a = this.aInfo.array; a[j * 4] = a[i * 4]; a[j * 4 + 1] = a[i * 4 + 1]; a[j * 4 + 2] = a[i * 4 + 2];
    const c = new THREE.Color(); this.mesh.getColorAt(i, c); this.mesh.setColorAt(j, c);
    this.twin[i] = j; return j;
  }
  done() { this.aRect.needsUpdate = this.aInfo.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true; }
  color(i, c) { this.mesh.setColorAt(i, c); const j = this.twin[i]; if (j >= 0) this.mesh.setColorAt(j, c); this.colored = true; }
  _w(i, xx, xy, xz, yx, yy, yz, zx, zy, zz, px, py, pz) {
    const M = this.M; let o = i * 16;
    M[o] = xx; M[o + 1] = xy; M[o + 2] = xz; M[o + 3] = 0; M[o + 4] = yx; M[o + 5] = yy; M[o + 6] = yz; M[o + 7] = 0;
    M[o + 8] = zx; M[o + 9] = zy; M[o + 10] = zz; M[o + 11] = 0; M[o + 12] = px; M[o + 13] = py; M[o + 14] = pz; M[o + 15] = 1;
    const j = this.twin[i]; if (j < 0) return;
    // (the twin: mirrored in the floor)
    o = j * 16; const f2 = 2 * this.floorY;
    M[o] = xx; M[o + 1] = -xy; M[o + 2] = xz; M[o + 3] = 0; M[o + 4] = yx; M[o + 5] = -yy; M[o + 6] = yz; M[o + 7] = 0;
    M[o + 8] = zx; M[o + 9] = -zy; M[o + 10] = zz; M[o + 11] = 0; M[o + 12] = px; M[o + 13] = f2 - py; M[o + 14] = pz; M[o + 15] = 1;
  }
  // flat: centre p, its length along unit d, its width across, lying in the plane with (roughly) normal n
  planar(i, px, py, pz, dx, dy, dz, nx, ny, nz, len, wid) {
    let wx = ny * dz - nz * dy, wy = nz * dx - nx * dz, wz = nx * dy - ny * dx; const wl = Math.hypot(wx, wy, wz) || 1; wx /= wl; wy /= wl; wz /= wl;
    const zx = wy * dz - wz * dy, zy = wz * dx - wx * dz, zz = wx * dy - wy * dx;
    this._w(i, wx * wid, wy * wid, wz * wid, dx * len, dy * len, dz * len, zx, zy, zz, px, py, pz);
  }
  // a stroke: centre p, along unit d, turned to the eye about its length; n the surface's normal there (for the rim)
  axial(i, px, py, pz, dx, dy, dz, len, wid, nx = 0, ny = 1, nz = 0) { this._w(i, wid, 0, 0, dx * len, dy * len, dz * len, nx, ny, nz, px, py, pz); }
  // a dab facing the eye: centre p, w across and h up; n the surface's normal there
  facing(i, px, py, pz, w, h, nx = 0, ny = 1, nz = 0) { this._w(i, w, 0, 0, 0, h, 0, nx, ny, nz, px, py, pz); }
  off(i) { this.M.fill(0, i * 16, i * 16 + 16); const j = this.twin[i]; if (j >= 0) this.M.fill(0, j * 16, j * 16 + 16); }
  flush() { this.mesh.instanceMatrix.needsUpdate = true; if (this.colored) { this.mesh.instanceColor.needsUpdate = true; this.colored = false; } }
}

// ------------------------------------------------------------------ the heron --
// A great blue heron, as the toy meets it: about 0.56 m to the crown standing tall (K = 1). In the heron's own space +z
// is forward, +y up, +x its left.
//
// The pose, P = newPose():
//   x, y, z, yaw       where it stands (the floor under its body) and the way it faces (0: +z)
//   pitch              the body's tilt (tail down is negative), by          its body's height over the floor
//   neck[6]            each length's angle up from forward (radians), 0 forward, PI/2 straight up; nYaw the head's turn
//   head               the head's angle (0 level); open the bill (0..1)
//   wing               0 folded .. 1 held open, fan 0..1 how far the primaries spread, droop
//   feet[2]            { x, y, z } in the room, heel bend from the IK; lift[2] 0..1 (the toes curl as a foot comes up)
//   show               0 hides it
export function newPose() {
  return { x: 0, y: 0, z: 0, yaw: 0, pitch: -0.3, by: 0.31, neck: NECK.hunch.slice(), nYaw: 0, head: 0, open: 0, wing: 0, fan: 0, droop: 0,
    feet: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], lift: [0, 0], show: 1, breathe: 0 };
}
// Neck shapes (six lengths of 0.04 m, each its angle up from forward), from the base on the shoulders to the head.
const D = Math.PI / 180;
export const NECK = {
  hunch: [55, 85, 95, 60, 25, 0].map(a => a * D),      // the picture's: drawn down into the shoulders, the head forward on them
  stand: [78, 112, 128, 76, 48, 22].map(a => a * D),
  walk: [48, 96, 128, 62, 30, 10].map(a => a * D),
  tall: [64, 94, 106, 80, 62, 46].map(a => a * D),      // drawn up to its height (the kink still in it)
  reach: [40, 52, 64, 52, 30, 10].map(a => a * D),
};
export function neckMix(P, a, wa, b = null, wb = 0, c = null, wc = 0) {
  const s = wa + wb + wc || 1;
  for (let j = 0; j < 6; j++) P.neck[j] = (NECK[a][j] * wa + (b ? NECK[b][j] * wb : 0) + (c ? NECK[c][j] * wc : 0)) / s;
}
const SEG = 0.04, HIP = { up: -0.035, fwd: -0.015, side: 0.022 }, TIB = 0.135, TAR = 0.155;
// The wing: three bones from the shoulder, each a direction in the body's frame (forward, up, out), folded and open.
const WING = {
  len: [0.085, 0.11, 0.075],
  fold: [[-0.99, -0.1, 0.07], [0.99, 0.06, 0.05], [-0.99, -0.06, 0.03]],      // (close along the flank of a slim body)
  open: [[0.12, 0.4, 0.9], [-0.02, 0.12, 0.99], [-0.06, -0.16, 0.98]],      // (held out to the sides, their faces to the light, as a heron takes the sun)
};
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3();
const _m = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion();

export class Heron {
  // cards: a Cards; colors: { body, back, belly, bill, leg, plume } (THREE.Colors); mirror: give each card a twin
  constructor(cards, { K = 1, colors, mirror = true, low = false, seed = 64724 } = {}) {
    this.c = cards; this.K = K; const R = rng(seed), C = colors;
    const mk = (cell, mode, rim, col, list) => { const i = cards.take(cell, mode, rim, KIND.heron, R(), col.clone().offsetHSL(0, 0, (R() - 0.5) * 0.025)); if (mirror) cards.pair(i, KIND.mirror); list.push(i); return i; };
    const mkx = (cell, mode, rim, col, list) => { const i = cards.take(cell, mode, rim, KIND.heron, R(), col.clone()); if (mirror) cards.pair(i, KIND.mirror); list.push(i); return i; };
    // the body: dabs over an egg (fuller at the breast), its normal for each
    this.body = []; this.bodyAt = [];
    const NB = low ? 30 : 40;
    for (let i = 0; i < NB; i++) {
      const y = 1 - 2 * (i + 0.5) / NB, q = Math.sqrt(1 - y * y), a = i * 2.39996 + R() * 0.4;
      const n = [Math.cos(a) * q, y, Math.sin(a) * q];      // (x: forward, y: up, z: out to its left)
      // (all one dark: the same umber as the core, no spots; only those on its outline catch the light behind it)
      mkx(CELL.blot, 2, 0, C.body, this.body);
      this.bodyAt.push({ n, s: 0.034 + 0.01 * R() });
    }
    // under them, a dark core of five blots along the body, each as big as the body is deep, so from any side (from under
    // it too) it is one dark mass; the dabs only break its edge
    this.core = []; for (let i = 0; i < 5; i++) mk(CELL.blot, 2, 0, C.body, this.core);
    this.plume = [];
    // the neck: a soft stroke along each length, and another over each joint, so it is one dark line, thick at the
    // shoulders and drawn finer to the head
    this.neck = []; this.neckDab = [];
    // (one colour, no light on it, each length's colour exact: it is one dark stroke)
    const nc = C.body.clone();
    for (let j = 0; j < 6; j++) { mkx(CELL.limb, 1, 0, nc, this.neck); mkx(CELL.limb, 1, 0, nc, this.neckDab); }
    // the head: two dabs, the crest's plumes trailing, and the bill
    this.headD = []; for (let i = 0; i < 3; i++) mk(i ? CELL.dab : CELL.blot, 2, 1, C.back, this.headD);
    this.crest = []; mk(CELL.stroke, 1, 0, C.body, this.crest);
    this.bill = []; mk(CELL.bill, 1, 0, C.bill, this.bill);
    // the tail: short, under the wings' tips
    this.tail = []; for (let i = 0; i < 2; i++) mkx(CELL.stroke, 1, 0, C.body, this.tail);      // (short and soft, tucked under the wing tips)
    // the legs: the feathered thigh, the bare shank, the toes
    this.legs = [[], []];
    for (const L of this.legs) { mkx(CELL.limb, 1, 0, C.body, L); mkx(CELL.line, 1, 0, C.body, L); for (let t = 0; t < 4; t++) mkx(CELL.line, 1, 0, C.body, L); }      // (both legs one dark tone)
    // the wings: coverts over the bones, seven secondaries along the forearm, eight primaries from the hand
    this.wings = [0, 1].map(() => ({ cov: [], ter: [], sec: [], pri: [], wash: [], j: [] }));
    for (const W of this.wings) {
      for (let i = 0; i < (low ? 6 : 8); i++) mk(CELL.limb, 1, 0.5, C.back, W.cov);
      for (let i = 0; i < 3; i++) mk(CELL.feather, 0, 1, C.wing, W.ter);
      for (let i = 0; i < (low ? 7 : 9); i++) mk(CELL.feather, 0, 1, C.wing, W.sec);
      for (let i = 0; i < (low ? 7 : 9); i++) mk(CELL.feather, 0, 1, C.wing, W.pri);
      // soft dabs of his tone over the open wing, so its feathers are lost in it: the open wing is one dark shape, and the
      // light behind it is seen only past its edge
      for (let i = 0; i < (low ? 9 : 15); i++) { mk(CELL.dab, 2, 0, C.wing, W.wash); W.wj = W.wj || []; W.wj.push([R(), R(), 0.7 + 0.6 * R()]); }
      // each feather a little its own: longer or shorter, turned, broader or narrower
      for (let i = 0; i < W.ter.length + W.sec.length + W.pri.length; i++) W.j.push([1 + (R() - 0.5) * 0.36, (R() - 0.5) * 0.2, 1 + (R() - 0.5) * 0.5]);
    }
    this.all = []; for (const L of [this.core, this.body, this.plume, this.neck, this.neckDab, this.headD, this.crest, this.bill, this.tail, ...this.legs]) this.all.push(...L);
    for (const W of this.wings) this.all.push(...W.cov, ...W.ter, ...W.sec, ...W.pri, ...W.wash);
    this.R = R; this.sizes = this.all.map(() => 0.92 + 0.16 * R());
    // the frame of the body, posed
    this.F = { o: new THREE.Vector3(), f: new THREE.Vector3(), u: new THREE.Vector3(), s: new THREE.Vector3() };
    this.head = new THREE.Vector3(); this.tip = new THREE.Vector3(); this.nb = new THREE.Vector3(); this.pts = [0, 1, 2, 3].map(() => new THREE.Vector3());
  }
  get n() { return this.all.length; }
  hide() { for (const i of this.all) this.c.off(i); }
  // a point in the body's frame (forward, up, out to its left) into the room
  _at(fw, up, lt, out) { const F = this.F; return out.copy(F.o).addScaledVector(F.f, fw).addScaledVector(F.u, up).addScaledVector(F.s, lt); }
  // turn direction d a little about the wing's normal _n (a feather's own lie)
  _jit(d, a) { if (!a) return d; const cs = Math.cos(a), sn = Math.sin(a); _v.crossVectors(_n, d); return d.multiplyScalar(cs).addScaledVector(_v, sn).normalize(); }
  _dir(fw, up, lt, out) { const F = this.F; return out.set(0, 0, 0).addScaledVector(F.f, fw).addScaledVector(F.u, up).addScaledVector(F.s, lt).normalize(); }
  pose(P) {
    const c = this.c, K = this.K, F = this.F;
    if (!P.show) { this.hide(); return; }
    // the body's frame: yaw about up, pitch about its left (nose up positive)
    const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
    F.f.set(sy * cp, sp, cy * cp); F.s.set(cy, 0, -sy);      // (forward, and its left: (cos, 0, -sin) of the yaw)
    F.u.set(-sy * sp, cp, -cy * sp);
    F.o.set(P.x, P.y + P.by * K, P.z);
    const br = 1 + 0.02 * (P.breathe || 0);
    // the body: a slim teardrop about 0.25 long and 0.085 deep (three times as long as it is deep), deepest at the breast
    // and drawn to a point at the tail, a smooth line along its back; its marks laid a little inside it, small, so their
    // soft edges make a clean outline
    for (let i = 0; i < this.body.length; i++) {
      const b = this.bodyAt[i], n = b.n, fx = n[0] * (n[0] > 0 ? 0.095 : 0.1), tap = 0.62 + 0.38 * sm((n[0] + 1) / 1.4);
      this._at((fx + 0.004) * K, n[1] * 0.024 * tap * K * br, n[2] * 0.017 * tap * K * br, _a);
      this._dir(n[0], n[1], n[2], _n);
      const s = b.s * K * this.sizes[i] * (0.75 + 0.25 * tap);
      c.facing(this.body[i], _a.x, _a.y, _a.z, s, s * 0.9, _n.x, _n.y, _n.z);
    }
    for (let i = 0; i < 5; i++) { this._at((0.07 - i * 0.038) * K, 0.002 * K * br, 0, _a); const s = (0.07 - i * 0.008) * K; c.facing(this.core[i], _a.x, _a.y, _a.z, s, s * 0.85, 0, 1, 0); }      // (deepest forward, smaller to the tail)
    // the neck: from the base, up the front of the shoulders, each length at its angle; the upper three turned with the head
    this._at(0.092 * K, 0.03 * K, 0, _a);
    const base = _b.copy(_a); let px = 0, py = 0, pz = 0;
    for (let j = 0; j < 6; j++) {
      const nk = P.neck, ang = j === 0 || j === 5 ? nk[j] : (nk[j - 1] + 2 * nk[j] + nk[j + 1]) / 4, turn = j >= 3 ? P.nYaw * (j - 2) / 3 : 0;      // (the curve smoothed: no corner where two lengths meet)
      const fw = Math.cos(ang), up = Math.sin(ang), dirF = fw * Math.cos(turn), dirS = fw * Math.sin(turn);
      // (in the frame of the body's yaw, not its pitch: the neck carries itself upright whatever the body does)
      _d.set(sy * dirF + cy * dirS, up, cy * dirF - sy * dirS).normalize();
      const sg = SEG * K * (1 - 0.3 * (P.short || 0));      // (settled, the neck shortened: the head about a body's depth above the back)
      _c.copy(base).addScaledVector(_d, sg * 0.5);
      const wid = (0.05 - j * 0.0056) * K * (1 + 0.3 * (P.fluff || 0) * (1 - j / 5));      // (about 0.05 K at the shoulders, half that at the head)
      c.axial(this.neck[j], _c.x, _c.y, _c.z, _d.x, _d.y, _d.z, sg * 1.9, wid, -sy, 0.5, -cy);
      // over the joint below: along the two lengths' mean
      if (j === 0) { _w.copy(_d); } else { _w.set(px + _d.x, py + _d.y, pz + _d.z).normalize(); }
      c.axial(this.neckDab[j], base.x, base.y, base.z, _w.x, _w.y, _w.z, sg * 1.5, wid * 1.0, -sy, 0.5, -cy);
      base.addScaledVector(_d, sg); px = _d.x; py = _d.y; pz = _d.z;
      if (j === 1) this.nb.copy(base);
    }
    // the head: along the last length, turned with it, and its own tilt
    const hT = P.nYaw, hF = Math.cos(P.head), hU = Math.sin(P.head);
    _d.set(sy * hF * Math.cos(hT) + cy * hF * Math.sin(hT), hU, cy * hF * Math.cos(hT) - sy * hF * Math.sin(hT)).normalize();
    this.head.copy(base).addScaledVector(_d, 0.008 * K);
    const hd = this.head;
    // (small: no wider than the top of the neck and a little; his is a dark knot with a short bill)
    c.facing(this.headD[0], hd.x, hd.y + 0.002 * K, hd.z, 0.027 * K, 0.023 * K, 0, 1, 0);
    _c.copy(hd).addScaledVector(_d, -0.008 * K); c.facing(this.headD[1], _c.x, _c.y + 0.001 * K, _c.z, 0.024 * K, 0.021 * K, -_d.x, 0.5, -_d.z);
    _c.copy(hd).addScaledVector(_d, 0.008 * K); c.facing(this.headD[2], _c.x, _c.y - 0.001 * K, _c.z, 0.019 * K, 0.016 * K, 0, 0.6, 0);
    // the crest: two plumes off the back of the head, lying back and a little down
    { _w.copy(_d).multiplyScalar(-1); _w.y -= 0.35; _w.normalize(); _c.copy(hd).addScaledVector(_d, -0.014 * K).addScaledVector(_w, 0.02 * K); c.axial(this.crest[0], _c.x, _c.y + 0.003 * K, _c.z, _w.x, _w.y, _w.z, 0.028 * K, 0.011 * K, 0, 1, 0); }
    // the bill: a dagger, a little down, from the face
    _w.copy(_d); _w.y -= 0.08; _w.normalize();
    _c.copy(hd).addScaledVector(_d, 0.012 * K).addScaledVector(_w, 0.022 * K);
    c.axial(this.bill[0], _c.x, _c.y, _c.z, _w.x, _w.y, _w.z, 0.046 * K, 0.013 * K, 0, 1, 0);
    this.tip.copy(_c).addScaledVector(_w, 0.023 * K);
    // the long plumes of the foreneck, hanging over the breast
    for (let i = 0; i < this.plume.length; i++) {
      const lt = (i - 1.5) * 0.008 * K, len = (0.05 + 0.01 * (i % 2)) * K;
      _c.copy(this.nb).addScaledVector(F.s, lt); _c.x += sy * 0.006 * K; _c.z += cy * 0.006 * K;
      _w.set(sy * 0.3, -1, cy * 0.3).normalize();
      c.axial(this.plume[i], _c.x + _w.x * len * 0.45, _c.y + _w.y * len * 0.45, _c.z + _w.z * len * 0.45, _w.x, _w.y, _w.z, len, 0.026 * K, sy, 0, cy);
    }
    // the tail: short, sloping down from the back
    for (let i = 0; i < 2; i++) { this._at(-0.092 * K, -0.008 * K, (i - 0.5) * 0.008 * K, _c); this._dir(-1, -0.3, (i - 0.5) * 0.1, _w); _c.addScaledVector(_w, 0.008 * K); c.axial(this.tail[i], _c.x, _c.y, _c.z, _w.x, _w.y, _w.z, 0.03 * K, 0.026 * K, F.u.x, F.u.y, F.u.z); }
    // the legs: from the hip, the heel bent back, to the foot where P says
    for (let L = 0; L < 2; L++) {
      const side = L ? -1 : 1, legs = this.legs[L], ft = P.feet[L];
      this._at(HIP.fwd * K, HIP.up * K, side * HIP.side * K, _a);      // the hip
      _b.set(ft.x, ft.y, ft.z);                                       // the foot
      // (planted: under the hip, a little apart, on the floor, so the leg stands nearly straight under its weight)
      if (P.plant > 0) { const k = P.plant; _b.x += (_a.x + F.f.x * 0.004 * K - _b.x) * k; _b.z += (_a.z + F.f.z * 0.004 * K - _b.z) * k; _b.y = P.y; ft.x = _b.x; ft.z = _b.z; ft.y = _b.y; }
      const dx = _b.x - _a.x, dy = _b.y - _a.y, dz = _b.z - _a.z, dd = Math.hypot(dx, dy, dz), a = TIB * K, b = TAR * K;
      const reach = clamp(dd, 0.02, (a + b) * 0.999);
      // (the heel bends back: the knee's way is the body's backward, square to the line from hip to foot)
      const ux = dx / dd, uy = dy / dd, uz = dz / dd;
      _w.set(-F.f.x, 0, -F.f.z); const dt = _w.x * ux + _w.y * uy + _w.z * uz; _w.x -= ux * dt; _w.y -= uy * dt; _w.z -= uz * dt; _w.normalize();
      const ca = (a * a + reach * reach - b * b) / (2 * a * reach), al = Math.acos(clamp(ca, -1, 1));
      const along = Math.cos(al) * a, off = Math.sin(al) * a;
      _c.set(_a.x + ux * along + _w.x * off, _a.y + uy * along + _w.y * off, _a.z + uz * along + _w.z * off);      // the heel
      // the thigh (feathered, thick at the top), the shank (bare, thin)
      _d.subVectors(_c, _a); let l = _d.length(); _d.divideScalar(l || 1);
      c.axial(legs[0], (_a.x + _c.x) / 2, (_a.y + _c.y) / 2, (_a.z + _c.z) / 2, _d.x, _d.y, _d.z, l * 1.15, 0.016 * K, F.f.x, 0, F.f.z);
      _d.subVectors(_b, _c); l = _d.length(); _d.divideScalar(l || 1);
      c.axial(legs[1], (_b.x + _c.x) / 2, (_b.y + _c.y) / 2, (_b.z + _c.z) / 2, _d.x, _d.y, _d.z, l * 1.12, 0.0105 * K, F.f.x, 0, F.f.z);
      // the toes: three forward, one back; curled in as the foot is lifted
      const curl = sm(P.lift[L] || 0), fy = sy, fz = cy;
      for (let t = 0; t < 4; t++) {
        const ang = t < 3 ? (t - 1) * 0.42 : Math.PI, len = (t < 3 ? (t === 1 ? 0.058 : 0.046) : 0.03) * K * (1 - 0.55 * curl);
        const ca2 = Math.cos(ang), sa2 = Math.sin(ang);
        _d.set(fy * ca2 + fz * sa2, -0.9 * curl, fz * ca2 - fy * sa2).normalize();
        c.axial(legs[2 + t], ft.x + _d.x * len * 0.5, ft.y + 0.004 * K + _d.y * len * 0.5, ft.z + _d.z * len * 0.5, _d.x, _d.y, _d.z, len * 1.1, 0.007 * K, 0, 1, 0);
      }
    }
    // the wings
    const op = sm(P.wing || 0), fan = P.fan == null ? op : P.fan, droop = P.droop || 0;
    for (let s = 0; s < 2; s++) {
      const side = s ? -1 : 1, W = this.wings[s];
      this._at(0.055 * K, 0.026 * K, side * lerp(0.016, 0.04, op) * K, _a);      // the shoulder
      const pts = this.pts; pts[0].copy(_a);      // (the shoulder, elbow, wrist and the hand's end)
      for (let j = 0; j < 3; j++) {
        const f = WING.fold[j], o = WING.open[j], dr = j === 2 ? droop : j === 1 ? droop * 0.4 : 0;
        this._dir(lerp(f[0], o[0], op), lerp(f[1], o[1], op) - dr, side * lerp(f[2], o[2], op), _d);
        pts[j + 1].copy(pts[j]).addScaledVector(_d, WING.len[j] * K);
      }
      // its plane's normal: out of its flank when folded; up (and a little back to the light) when it is open
      this._dir(lerp(0, -1, op), lerp(0.1, 0.22, op), side * lerp(1, 0.05, op), _n);
      // the coverts: soft strokes laid along the arm, the forearm and the hand (the wing's thick leading edge)
      for (let i = 0; i < W.cov.length; i++) {
        const t = (i + 0.5) / W.cov.length * 2.6, j = Math.min(2, Math.floor(t)), f = t - j;
        _c.lerpVectors(pts[j], pts[j + 1], f); this._dir(lerp(-0.4, -0.12, op), lerp(-0.15, -0.95, op), 0, _w); _c.addScaledVector(_w, (0.012 + 0.008 * op) * K);
        _d.subVectors(pts[j + 1], pts[j]).normalize();
        c.axial(W.cov[i], _c.x, _c.y, _c.z, _d.x, _d.y, _d.z, (0.08 - 0.01 * j) * K, (0.066 - 0.01 * j) * K * this.sizes[i] * (0.5 + 0.5 * op), _n.x, _n.y, _n.z);
      }
      // tertials: from the arm, close to the body, hanging (or lying along the back, folded)
      for (let i = 0; i < W.ter.length; i++) {
        const f = (i + 0.6) / W.ter.length; _c.lerpVectors(pts[0], pts[1], f);
        this._dir(lerp(-1, -0.3, op), lerp(0.0, -0.95, op), side * lerp(0.0, 0.02, op), _w);
        const jj = W.j[i], len = lerp(0.05, 0.085 * jj[0], op) * K; this._jit(_w, jj[1] * op);
        c.planar(W.ter[i], _c.x + _w.x * len * 0.42, _c.y + _w.y * len * 0.42, _c.z + _w.z * len * 0.42, _w.x, _w.y, _w.z, _n.x, _n.y, _n.z, len, 0.062 * K);
      }
      // secondaries: from the forearm, trailing back (and down as it opens)
      for (let i = 0; i < W.sec.length; i++) {
        const f = (i + 0.5) / W.sec.length; _c.lerpVectors(pts[1], pts[2], f);
        this._dir(lerp(-1, -0.2, op), lerp(0.0, -0.98, op), side * lerp(0.0, 0.04 + 0.14 * f, op), _w);
        const jj = W.j[W.ter.length + i], len = lerp(0.06, (0.095 + 0.008 * f) * jj[0], op) * K; this._jit(_w, jj[1] * op);
        c.planar(W.sec[i], _c.x + _w.x * len * 0.45, _c.y + _w.y * len * 0.45, _c.z + _w.z * len * 0.45, _w.x, _w.y, _w.z, _n.x, _n.y, _n.z, len, 0.066 * K * jj[2]);
      }
      // primaries: from the hand, fanning from back to out along it as it opens
      for (let i = 0; i < W.pri.length; i++) {
        const f = i / (W.pri.length - 1), k = f * fan;
        _c.lerpVectors(pts[2], pts[3], 0.05 + 0.95 * f);
        this._dir(lerp(-0.98, lerp(-0.15, 0.0, k), op), lerp(-0.02, lerp(-0.95, -0.12, k) - droop * 0.4, op), side * lerp(0.0, lerp(0.3, 0.99, k), op), _w);
        const jj = W.j[W.ter.length + W.sec.length + i], len = lerp(0.08, (0.13 + 0.03 * Math.sin(Math.PI * f)) * jj[0], op) * K; this._jit(_w, jj[1] * op);
        c.planar(W.pri[i], _c.x + _w.x * len * 0.45, _c.y + _w.y * len * 0.45, _c.z + _w.z * len * 0.45, _w.x, _w.y, _w.z, _n.x, _n.y, _n.z, len, 0.056 * K * jj[2]);
      }
      // the wash over it: rows from the leading edge to the trailing edge, across the span; gone into the body when folded
      // (scattered, not in rows: each where its own draw put it, across the span and down towards the trailing edge)
      for (let i = 0; i < W.wash.length; i++) {
        const q = W.wj[i], f = Math.min(2.95, (i + q[0]) / W.wash.length * 2.7), j = Math.floor(f), dn = q[1];
        _c.lerpVectors(pts[j], pts[j + 1], f - j);
        this._dir(-0.2, -1, 0, _w); _c.addScaledVector(_w, (0.015 + dn * 0.085) * K * op * (1 - 0.25 * (j === 2 ? f - 2 : 0)));
        const sz = 0.068 * K * q[2] * (1 - 0.3 * dn) * (0.3 + 0.7 * op);
        c.facing(W.wash[i], _c.x, _c.y, _c.z, sz, sz * 0.85, _n.x, _n.y, _n.z);
      }
    }
  }
}

// ------------------------------------------------------------------ the gait --
// A heron's walk: slow, each foot lifted high with its toes drawn in, swung forward and set down, one at a time. dist:
// how far it has walked (metres); go 0..1 walking; stride: how far a foot goes in a step. Fills P.feet and P.lift (in the
// room, round the body at P.x, P.z, facing P.yaw). Returns the body's bob, and the step's phase for the head's nod.
export function gait(P, dist, go, stride = 0.22, K = 1) {
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), lx = Math.cos(P.yaw), lz = -Math.sin(P.yaw);
  let bob = 0;
  for (let j = 0; j < 2; j++) {
    const side = j ? -1 : 1, c = dist / stride + j * 0.5, f = c - Math.floor(c);
    // stance for half the cycle (the foot planted, the body going over it), swing for the other half
    let along, lift;
    if (f < 0.5) { along = stride * (0.25 - f); lift = 0; }
    else { const g = (f - 0.5) / 0.5, e = g * g * (3 - 2 * g); along = stride * (-0.25 + 0.5 * e); lift = Math.sin(Math.PI * g); bob += lift; }
    along = lerp(0.006 * K, along, go); lift *= go;
    const ft = P.feet[j], w = (0.024 + 0.004 * lift) * K * side;
    ft.x = P.x + fx * (along + 0.004 * K) + lx * w; ft.z = P.z + fz * (along + 0.004 * K) + lz * w; ft.y = P.y + lift * 0.05 * K;
    P.lift[j] = lift;
  }
  return bob * 0.006 * K * go;
}
