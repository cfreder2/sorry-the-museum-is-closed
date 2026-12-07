// Out of Marsden Hartley's Movement (1913, Gallery 392): the small orange disc with the white egg in it.
//
// In the picture it is the thing that moves: an orange disc up to the right of the big red one, and behind it a band of
// ochre sweeping down and away, carrying white arrowheads that grow bigger the further back they lie, every point turned
// towards the disc. The show (src/life/65916-movement.js) sends it round the red disc. Out in the rooms it does the
// one thing it knows: it goes round things. It rolls over the floor, and when it finds something that is standing still
// (a gallery bench, a stack of the toy's stunt kit, a robot whose floor has been switched off) it circles it, a lap or
// two, quicker down one side and slower up the other, as the picture's disc swings; then it rolls off and finds
// another. Behind it, flat on the floor, it lays his band: ochre, black-edged, a pale yellow down its inner side, the
// white arrowheads born small at the disc and growing as they fall back, the end ragged where the brush was lifted.
// Follow the band and the disc is at the head of it.
//
// It is the show's own disc, drawn the same way: a flat card that always faces you, orange going to yellow, rust low
// down, the white egg in a broken black line and his heavy black line round the whole, about 0.4 m across so that it
// reads across a room from the toy's height; it rolls (the egg goes round with it) and stands on its rim on the floor
// from any camera. It never circles the toy and never comes up to it: it will not choose a thing the toy is beside,
// it leaves a circle the toy drives into, and it stops short when the toy is in the way ahead and then goes elsewhere.
// A robot's lamp on it and it rolls to a stop where it is and stands, calm, its egg a touch brighter, till the lamp
// sends it home in his flat strokes of orange, yellow and ochre. Herded by the toy it rolls home ahead of it, its band
// behind it, and goes in under the picture.
//
// Two draw calls: the disc (one card) and the band with the disc's soft shadow under it (one ribbon of 98 vertices,
// moved each frame in place; nothing is made per frame). While it is out the show plays with the red disc alone.
// What it does not do: nothing else of the picture comes out (the black peak with its ovals, the zigzags, the wavy
// green line stay in it, as in the show), it circles no work of art, and there are no drums, marches or emblems.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { clearAt, cellAt } from '../guardplan.js';
import { features } from '../features.js';
import { hz } from '../life/tunes.js';

const TAU = Math.PI * 2;
const RAD = 0.2, EDGE = 0.94, TONE = 0.8;                    // the disc's radius (m); its rim on its card; his colours a little under full strength
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
// the band: half its width at the head, and how much it widens each metre back; where the first arrowhead is born;
// how long it is; how far the disc goes for each new arrowhead; each arrowhead that much further back, and bigger
const NSEG = 48, HP = 140, STEP = 0.03;                     // cross-sections of the band; points of its track kept; metres apart
const W0 = 0.12, WK = 0.07, FIRST = 0.34, LEN = 2.8, PER = 0.42, RHO = 1.36, LNR = Math.log(RHO);
const NV = (NSEG + 1) * 2;                                  // (then four more: the disc's shadow)
// going round: metres a second, and how much quicker and slower it goes over a lap
const ORB_V = 0.62, ORB_SWING = 0.35;
const NO = 72;                                              // points round an orbit

const GLSL_NOISE = /* glsl */`
float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mH(i), mH(i + vec2(1.0, 0.0)), f.x), mix(mH(i + vec2(0.0, 1.0)), mH(i + vec2(1.0, 1.0)), f.x), f.y); }
float mH1(float n) { return fract(sin(n * 91.345 + 3.1) * 47453.5453); }
`;
const GONE = /* glsl */`{ vec2 gq = floor(gl_FragCoord.xy / 2.0); if (uGone > 0.0 && fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }`;

// ------------------------------------------------------------------ what it goes round --
// Things standing still on a floor: the benches, and the toy's stunt kit (its crates and decks, each stack as one box).
// [{ key, x, z, hx, hz }], kept for each floor. Robots are asked as it goes: one stands still only when its floor is off.
const STILL = new Map();
function stills(k, y) {
  const key = Math.round(y * 10); let L = STILL.get(key);
  if (L) return L;
  L = []; const P = k.plan;
  for (const b of P.benches || []) if (Math.abs((b.y || 0) - y) < 0.1) { const h = b.half || 1.4; L.push({ key: 'b' + L.length, x: b.x, z: b.z, hx: b.alongX ? h : 0.38, hz: b.alongX ? 0.38 : h }); }
  const box = [];
  for (const s of P.surfaces || []) {
    if (s.hill || s.roof || s.base == null || Math.abs(s.base - y) > 0.1 || Math.max(s.h0, s.h1) < y + 0.08 || Math.max(s.h0, s.h1) > y + 1.6) continue;
    box.push({ x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 });
  }
  // (the pieces of one stack, touching, are one thing)
  for (let merged = true; merged;) {
    merged = false;
    for (let i = 0; i < box.length && !merged; i++) for (let j = i + 1; j < box.length; j++) {
      const a = box[i], b = box[j];
      if (a.x0 > b.x1 + 0.12 || b.x0 > a.x1 + 0.12 || a.z0 > b.z1 + 0.12 || b.z0 > a.z1 + 0.12) continue;
      a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1); a.z0 = Math.min(a.z0, b.z0); a.z1 = Math.max(a.z1, b.z1); box.splice(j, 1); merged = true; break;
    }
  }
  for (const b of box) L.push({ key: 'k' + L.length, x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2 });
  STILL.set(key, L);
  return L;
}
let GF = null;
const guards = () => GF || (GF = features.find(f => f.id === 'guards'));
const asleep = b => { const gf = guards(); return !!gf && !b.cut && (gf.dark || !!(gf.botDark && gf.botDark(b))); };
function sleepers(y) {
  const gf = guards(), out = [];
  if (!gf || !gf.bots) return out;
  for (const b of gf.bots) if (Math.abs(b.fy - y) < 0.3 && asleep(b)) out.push({ key: 'r' + b.i, x: b.x, z: b.z, hx: 0.42, hz: 0.42, round: true, bot: b, bx: b.x, bz: b.z });
  return out;
}
// The way round a thing: a rounded oblong (a circle round a robot) clear of it by m, every point of it on open floor
// with room for the disc and its band. Its points go round with the thing on the left, as the picture's disc keeps the
// red one on its inside. -> { cx, cz, A, B, n, X, Z, S (metres round to each point), len } or null.
const _orbits = new WeakMap();
function orbitFor(S, g) {
  let byG = _orbits.get(g); if (!byG) _orbits.set(g, byG = new Map());
  if (!S.bot && byG.has(S.key)) return byG.get(S.key);
  let found = null;
  for (const m of [0.6, 0.8, 1.0]) {
    const A = S.hx + m, B = S.hz + m, n = S.round ? 2 : 4, e = 2 / n, X = new Float32Array(NO + 1), Z = new Float32Array(NO + 1), L = new Float32Array(NO + 1);
    let ok = true;
    for (let i = 0; i <= NO && ok; i++) {
      const t = -i / NO * TAU, c = Math.cos(t), s = Math.sin(t);
      X[i] = S.x + A * Math.sign(c) * Math.pow(Math.abs(c), e); Z[i] = S.z + B * Math.sign(s) * Math.pow(Math.abs(s), e);
      if (clearAt(g, X[i], Z[i]) < 0.45) ok = false;
      if (i) L[i] = L[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
    }
    if (ok) { found = { key: S.key, cx: S.x, cz: S.z, A, B, n, X, Z, S: L, len: L[NO], bot: S.bot || null, bx: S.bx, bz: S.bz }; break; }
  }
  if (!S.bot) byG.set(S.key, found);
  return found;
}
// the point round it at s metres (it wraps)
function along(o, s, out) {
  s -= Math.floor(s / o.len) * o.len;
  let a = 0, b = NO; while (b - a > 1) { const m = (a + b) >> 1; if (o.S[m] <= s) a = m; else b = m; }
  const f = (s - o.S[a]) / ((o.S[b] - o.S[a]) || 1e-4); out.x = o.X[a] + (o.X[b] - o.X[a]) * f; out.z = o.Z[a] + (o.Z[b] - o.Z[a]) * f;
  return out;
}
// Is this point inside the way round, grown by `grow` metres?
function inside(o, x, z, grow) { const u = Math.abs(x - o.cx) / (o.A + grow), v = Math.abs(z - o.cz) / (o.B + grow); return Math.pow(u, o.n) + Math.pow(v, o.n) < 1; }
const _p = { x: 0, z: 0 };

// ------------------------------------------------------------------ the disc: a card that faces you --
function discMesh(c) {
  const u = { uGone: { value: 0 }, uD: { value: new THREE.Vector4() }, uZ: { value: new THREE.Vector3() },
    uInk: { value: c('#231f1e', 0.1) }, uOrange: { value: c('#d2691f') }, uYellow: { value: c('#eda21a') }, uRust: { value: c('#a5361c') }, uEgg: { value: c('#fbf6e2', 0.08) }, uEgg2: { value: c('#f3dc9c', 0.1) } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform vec4 uD; uniform vec3 uZ; varying vec2 vQ;`)
      .replace('#include <project_vertex>', /* glsl */`
  // (its middle stands a radius above the floor along the camera's own up, so its rim is on the floor from any eye)
  vec4 wc = modelMatrix * vec4(uD.xyz, 1.0); wc.y += uZ.y * viewMatrix[1][1];
  vec4 mvPosition = viewMatrix * wc;
  { float c = cos(uD.w), s = sin(uD.w); mvPosition.xy += vec2(c * position.x - s * position.y, s * position.x + c * position.y) * 2.0 * uZ.x; }
  gl_Position = projectionMatrix * mvPosition;
  vQ = position.xy * 2.0;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGone; uniform vec3 uZ; varying vec2 vQ; uniform vec3 uInk, uOrange, uYellow, uRust, uEgg, uEgg2;
${GLSL_NOISE}`)
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
  {
    ${GONE}
    vec2 q = vQ; float r = length(q), a = atan(q.y, q.x), sd = 7.3, lit = uZ.z; vec2 dir = q / max(r, 1.0e-3);
    // the brush: round and round with the form, and a broader scumble across it
    float n1 = mN(q * 8.0 + sd), n2 = mN(dir * 3.2 + vec2(r * 12.0, -r * 9.0) + sd), n3 = mN(dir * 7.0 + vec2(r * 4.0, r * 5.0) + sd * 2.0);
    float rim = ${(EDGE - 0.035).toFixed(3)} + 0.012 * sin(a * 3.0 + sd) + 0.008 * sin(a * 7.0 + 2.0 * sd) + 0.02 * (n3 - 0.5);      // (never past EDGE: the rim is what stands on the floor)
    float d = r - rim; if (d > 0.0) discard;
    // orange turning to yellow on one side, rust low down, and the white egg in its black line
    vec3 c = mix(uOrange, uYellow, smoothstep(-0.25, 0.55, 0.8 * q.x + 0.35 * q.y + 0.5 * (n1 - 0.5)));
    c = mix(c, uRust, 0.8 * smoothstep(0.35, 0.9, r) * smoothstep(0.1, -0.7, q.y + 0.3 * q.x + 0.4 * (n2 - 0.5)));
    c *= 0.84 + 0.3 * n2;
    vec2 e = q - vec2(-0.16, 0.08); e = vec2(0.94 * e.x + 0.34 * e.y, -0.34 * e.x + 0.94 * e.y);
    float er = length(e / vec2(0.25, 0.36)) + 0.14 * (n1 - 0.5), ea = atan(e.y, e.x);
    if (er < 1.16 + 0.2 * sin(ea + 0.6) + 0.08 * sin(ea * 3.0 + 2.0) && mN(vec2(ea * 1.6, 3.0) + sd) > 0.26) c = uInk * (0.8 + 0.4 * n1);
    if (er < 1.0) c = mix(uEgg, uEgg2, smoothstep(0.35, 0.8, mN(e * vec2(5.0, 12.0) + 4.0))) * (0.9 + 0.12 * n3) * (1.0 + 0.1 * lit);
    // his black line round it, thick and thin
    float lw = 0.15 * (1.0 + 0.42 * sin(a + 4.4 + sd)) + 0.035 * (n1 - 0.5);
    if (-d < lw) c = uInk * (0.78 + 0.45 * n2);
    diffuseColor.rgb = c;
  }`);
  };
  m.customProgramCacheKey = () => 'escape-hartley-disc';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.renderOrder = 8; mesh.frustumCulled = false;
  return mesh;
}

// ------------------------------------------------------------------ the band, and the disc's shadow, on the floor --
function bandMesh(c) {
  const pos = new Float32Array((NV + 4) * 3), aw = new Float32Array((NV + 4) * 3), idx = [];
  for (let i = 0; i <= NSEG; i++) for (let s = 0; s < 2; s++) { const v = i * 2 + s; aw[v * 3] = (s ? 1 : -1) * half(LEN * i / NSEG); aw[v * 3 + 1] = LEN * i / NSEG; }
  for (let i = 0; i < NSEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], j) => { aw[(NV + j) * 3] = x; aw[(NV + j) * 3 + 1] = y; aw[(NV + j) * 3 + 2] = 1; });
  idx.push(NV, NV + 1, NV + 2, NV, NV + 2, NV + 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aW', new THREE.BufferAttribute(aw, 3)); g.setIndex(idx);
  const u = { uGone: { value: 0 }, uWake: { value: new THREE.Vector4() }, uShade: { value: 0 },
    uInk: { value: c('#231f1e', 0.1) }, uOchre: { value: c('#c4842f') }, uOrangeD: { value: c('#b0602a') }, uYellow: { value: c('#f1dc86', 0.12) }, uWhite: { value: c('#f6f1e4', 0.08) }, uPinkW: { value: c('#eab9ae', 0.1) } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aW; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vW = aW;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; uniform vec4 uWake; uniform float uGone, uShade; uniform vec3 uInk, uOchre, uOrangeD, uYellow, uWhite, uPinkW;
${GLSL_NOISE}`)
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
  {
    ${GONE}
    if (vW.z > 0.5) {
      // the disc's shadow: soft, where its rim stands
      float f = 1.0 - smoothstep(0.15, 1.0, length(vW.xy)); diffuseColor = vec4(0.0, 0.0, 0.0, 0.42 * f * f * uShade);
    } else {
      float x = vW.x, d = vW.y, len = uWake.x;
      if (len < 0.03 || d < 0.0 || d * d + x * x < 0.05 * 0.05) discard;
      float w = ${W0.toFixed(3)} + ${WK.toFixed(3)} * d, xn = x / w;
      float n1 = mN(vec2(d * 5.0, x * 38.0)), n2 = mN(vec2(d * 26.0, x * 11.0) + 3.7), n3 = mN(vec2(d * 9.0, x * 9.0) + 11.0);
      float edge = abs(xn) + (0.005 / w) * (n2 - 0.5) * 2.0 + 0.07 * (mN(vec2(d * 3.0, sign(x) * 5.0)) - 0.5);      // a loaded brush's edge
      if (edge > 1.0) discard;
      // its end is where the brush was lifted: a little ragged, bristle by bristle
      if (d > len * (0.955 + 0.03 * mN(vec2(x * 110.0, 2.0)) + 0.015 * mN(vec2(x * 270.0, 7.0)))) discard;
      // ochre, laid along the way it goes, a darker orange dragged through it, his pale yellow down the inside
      vec3 c = uOchre * (0.84 + 0.3 * n1);
      c = mix(c, uOrangeD, 0.8 * smoothstep(0.52, 0.78, mN(vec2(d * 3.3 + 7.0, x * 24.0))));
      c = mix(c, uYellow, smoothstep(-0.56, -0.74, xn + 0.16 * (n1 - 0.5)) * (0.75 + 0.25 * n1));
      // its black edges: heavy on the inside, lighter and broken on the outside
      float m = w * (1.0 - edge), lw = xn < 0.0 ? 0.012 + 0.13 * w + 0.012 * n3 : 0.008 + 0.07 * w * step(0.3, n3) + 0.006 * n1;
      float inkK = 1.0 - smoothstep(lw, lw + 0.005, m);
      // the white arrowheads, each pointing to the disc, each a size bigger than the one in front
      float qq = log(max(d, 1.0e-3) / ${FIRST.toFixed(3)}) / ${LNR.toFixed(5)} - uWake.y;
      for (int j = 0; j < 2; j++) {
        float k = floor(qq) + float(j); if (k < 0.0) continue;
        float dk = ${FIRST.toFixed(3)} * exp((k + uWake.y) * ${LNR.toFixed(5)}), wk = ${W0.toFixed(3)} + ${WK.toFixed(3)} * dk, id = k - uWake.z;
        float h1 = mH1(id), h2 = mH1(id + 17.3), grow = smoothstep(-0.1, 0.9, k + uWake.y) * (1.0 - smoothstep(0.84 * len, 0.95 * len, dk * 1.1));
        // (a broad chevron, its arms at much the same angle whatever its size, as he painted them)
        float hs = 0.64 * wk * grow + 1.0e-4, xc = (x - wk * 0.16 * (h1 - 0.5)) / hs;
        float arm = xc < 0.0 ? 1.0 + 0.3 * (h2 - 0.5) : 1.0 - 0.3 * (h2 - 0.5), ax = abs(xc) / arm;
        float off = abs(d - dk - 0.6 * hs * (2.0 * ax - 1.0)) + 0.05 * hs * (mN(vec2(d, x) * (9.0 / hs) + id) - 0.5);
        float th = (0.2 + 0.05 * h1) * hs, ow = 0.006 + 0.06 * hs;
        if (off < th + ow && ax < 1.0 + ow / hs) inkK = 1.0;
        if (off < th && ax < 1.0) { inkK = 0.0; c = mix(uWhite, uPinkW, 0.85 * smoothstep(0.5, 0.8, mN(vec2(d * 28.0, x * 28.0) + id))) * (0.9 + 0.14 * n1); }
      }
      diffuseColor = vec4(mix(c, uInk * (0.8 + 0.4 * n1), inkK), 1.0);
    }
  }`);
  };
  m.customProgramCacheKey = () => 'escape-hartley-band';
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 7; mesh.frustumCulled = false;      // (after the gallery's lamp pools, at 4, and the labels' glow, at 5)
  return mesh;
}
// half the band's width d metres behind its head (the ribbon a little wider than the paint)
function half(d) { return (W0 + WK * d) * 1.12 + 0.012; }

escapeFor(65916, {
  name: 'the orange disc', tag: 'DISC',
  line: 'The orange disc is out.',
  back: 'The orange disc is home.',
  count: 1, speed: 0.5, herd: 0.95, radius: 0.62, height: 0.42, need: 0.45, rest: [12, 22], react: 'still', hold: 1.8, chips: 30,
  colors: ['#d2691f', '#eda21a', '#a5361c', '#cf9a50', '#f1dc86', '#fbf6e2', '#231f1e'],
  // his loaded brush: short, broad, flat strokes
  mark: { cell: CELL.dab, w: [0.024, 0.04], long: [1.3, 1.9], turn: 0, jit: 0.6 },
  parts(E) { const B = E.build; return [{ x: B && B.qx != null ? B.qx : E.x, y: E.y + RAD, z: B && B.qz != null ? B.qz : E.z, r: RAD, ry: RAD }]; },

  // Somewhere to go: the way onto a still thing nearby, not the one it has just been round, nor one the toy is beside.
  where(E, k, g) {
    const V = k.G.vehicle.pos, toyHere = Math.abs(V.y - E.y) < 1.5;
    let best = null, bs = -1e9;
    for (const S of [...stills(k, E.y), ...sleepers(E.y)]) {
      const d = Math.hypot(S.x - E.x, S.z - E.z); if (d > 16 || cellAt(g, S.x, S.z) < 0) continue;
      const o = orbitFor(S, g); if (!o || (toyHere && inside(o, V.x, V.z, 1.6))) continue;
      const sc = -d * 0.4 + Math.random() * 3 - (S.key === E.orbLast ? 6 : 0);
      if (sc > bs) { bs = sc; best = o; }
    }
    if (!best) { E.orbNext = null; return null; }
    // (onto it where coming at it runs on into its way round, so the band does not fold at the turn)
    let i0 = 0, bd = 1e9; for (let i = 0; i < NO; i++) { const dx = best.X[i] - E.x, dz = best.Z[i] - E.z, d = Math.hypot(dx, dz) || 1e-4, tx = best.X[i + 1] - best.X[i], tz = best.Z[i + 1] - best.Z[i], tl = Math.hypot(tx, tz) || 1e-4, sc = d + 1.6 * (1 - (dx * tx + dz * tz) / (d * tl)); if (sc < bd) { bd = sc; i0 = i; } }
    E.orbNext = { o: best, s: best.S[i0], x: best.X[i0], z: best.Z[i0] };
    return { x: best.X[i0], z: best.Z[i0] };
  },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, a = 0.18) => (pal ? pal.near(h, a) : new THREE.Color(h)).multiplyScalar(TONE);
    B.disc = discMesh(c); B.band = bandMesh(c); group.add(B.band, B.disc);
    B.H = { x: new Float32Array(HP), z: new Float32Array(HP), n: 0, head: 0 };
    B.px = B.qx = E.x; B.pz = B.qz = E.z; B.roll = 0; B.rock = 0; B.trav = 0; B.still = 0; B.ov = 0; B.pause = 0; B.lit = 0;
    E.orb = null;
  },

  pose(E, dt, k) {
    const B = E.build, calm = E.calm, G = k.G, V = G.vehicle.pos, toyHere = Math.abs(V.y - E.y) < 1.5;
    const lit = E.lit > 0.02, led = E.led > 0, going = E.state === 'going', moving = E.v > 0.02;
    // ---- going round a still thing: begun where the way onto it ends; given up when the kit moves it on, or the toy
    // comes into the circle, or stands in the way ahead too long; stopped (not given up) under a lamp
    if (!going && !moving && !led && !E.orb && E.orbNext && Math.hypot(E.x - E.orbNext.x, E.z - E.orbNext.z) < 0.45) { E.orb = { o: E.orbNext.o, s: E.orbNext.s }; E.orbLast = E.orb.o.key; E.orbNext = null; B.ov = 0; B.pause = 0; }
    const O = E.orb;
    if (O && (going || moving || led || (O.o.bot && (Math.hypot(O.o.bot.x - O.o.bx, O.o.bot.z - O.o.bz) > 0.1 || !asleep(O.o.bot))) || (toyHere && inside(O.o, V.x, V.z, 0.9)))) {
      E.orbLast = O.o.key; E.orb = null; if (!going && !led && !moving && E.rest < 1e6) E.rest = Math.min(E.rest, 0.4);
    } else if (O) {
      along(O.o, O.s + 1.0, _p); const block = toyHere && Math.hypot(_p.x - V.x, _p.z - V.z) < 1.3;
      B.pause = block ? B.pause + dt : 0;
      if (B.pause > 2.5) { E.orbLast = O.o.key; E.orb = null; if (E.rest < 1e6) E.rest = Math.min(E.rest, 0.4); }
      else {
        // quicker down one side and slower up the other, once a lap, as the picture's disc swings
        const want = lit || block ? 0 : ORB_V * (calm ? 0.5 : 1) * (1 + ORB_SWING * Math.sin(O.s / O.o.len * TAU + 0.6));
        B.ov += (want - B.ov) * Math.min(1, dt * (want > B.ov ? 1.2 : 2.5));
        O.s += B.ov * dt; along(O.o, O.s, _p); E.x = _p.x; E.z = _p.z;
        if (O.s > O.o.len * 6) O.s -= O.o.len * 6;
      }
    } else if (!going && !moving && !lit && !led && E.state === 'out' && E.rest < 1e6 && E.rest > 2.5) E.rest = 2.5;      // (nothing to go round where it has stopped: it moves on soon)
    if (!E.orb && !moving) B.ov = 0;
    // ---- where it is drawn: a little behind where it is, smoothed twice, so that it rounds the corners of its way
    if (Math.hypot(E.x - B.qx, E.z - B.qz) > 1.2) { B.px = B.qx = E.x; B.pz = B.qz = E.z; B.H.n = 0; B.trav = 0; }      // (set down somewhere else)
    const f = Math.min(1, dt * 7); B.px += (E.x - B.px) * f; B.pz += (E.z - B.pz) * f;
    const ox = B.qx, oz = B.qz; B.qx += (B.px - B.qx) * f; B.qz += (B.pz - B.qz) * f;
    const step = Math.hypot(B.qx - ox, B.qz - oz);
    // ---- it rolls: turned by as much as it has gone across your view
    const ce = G.camera.matrixWorld.elements;
    B.roll -= ((B.qx - ox) * ce[0] + (B.qz - oz) * ce[2]) / RAD;
    B.still = step > 0.002 ? 0 : B.still + dt;
    const rk = sm(B.still / 1.2) * (going ? 0 : 1);
    B.rock += dt * (calm ? 0.6 : 1.2);
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 3);
    // ---- its track, and its band along it
    const H = B.H;
    if (step > 0 && !going) {
      const last = (H.head + HP - 1) % HP;
      if (!H.n || Math.hypot(B.qx - H.x[last], B.qz - H.z[last]) > STEP) { H.x[H.head] = B.qx; H.z[H.head] = B.qz; H.head = (H.head + 1) % HP; H.n = Math.min(HP, H.n + 1); }
      B.trav += step;
    }
    const s = E.group.scale.x, gx = E.group.position.x, gz = E.group.position.z;
    const du = B.disc.material.userData.u;
    du.uD.value.set((B.qx - gx) / s, 0, (B.qz - gz) / s, B.roll + 0.05 * Math.sin(B.rock) * rk);
    du.uZ.value.set(RAD / EDGE * s, RAD * s, sm(B.lit));
    // the band draws in a little while after it has stopped (a lamp on it, the toy in its way), and lies again when it goes on
    const bu = B.band.material.userData.u, drawIn = going ? 1 : 1 - 0.85 * sm((B.still - 4) / 3);
    B.blen = Math.max(0, Math.min(LEN, B.trav, (B.blen == null ? 0 : B.blen) + dt * 3) * drawIn);
    bu.uWake.value.set(B.blen, B.trav / PER - Math.floor(B.trav / PER), Math.floor(B.trav / PER), 0);
    bu.uShade.value = s * (1 - E.gone);
    const WP = B.band.geometry.attributes.position.array, y = 0.014 / s;
    if (H.n >= 2) {
      let i0 = (H.head + HP - 1) % HP, left = H.n - 1, d0 = 0, total = 0, seg = 1e-4, px = B.qx, pz = B.qz, qx = px, qz = pz, tu = 0, tv = 1, kk = i0;
      // (from the disc itself back along the track)
      px = H.x[kk]; pz = H.z[kk]; qx = B.qx; qz = B.qz; seg = Math.hypot(qx - px, qz - pz); if (seg > 1e-4) { tu = (qx - px) / seg; tv = (qz - pz) / seg; } else { seg = 1e-4; }
      total = seg;
      for (let i = 0; i <= NSEG; i++) {
        const d = LEN * i / NSEG;
        while (d >= total && left > 0) { kk = (kk + HP - 1) % HP; left--; qx = px; qz = pz; px = H.x[kk]; pz = H.z[kk]; const sg = Math.hypot(qx - px, qz - pz); if (sg > 1e-4) { tu = (qx - px) / sg; tv = (qz - pz) / sg; } seg = Math.max(sg, 1e-4); d0 = total; total += seg; }
        const t = clamp01((d - d0) / seg), x = qx + (px - qx) * t, z = qz + (pz - qz) * t, hw = half(d), j = i * 6;
        // (left of the way it goes, where its inside is when it goes round, and right)
        WP[j] = (x + tv * hw - gx) / s; WP[j + 1] = y; WP[j + 2] = (z - tu * hw - gz) / s;
        WP[j + 3] = (x - tv * hw - gx) / s; WP[j + 4] = y; WP[j + 5] = (z + tu * hw - gz) / s;
      }
    } else bu.uWake.value.x = 0;
    // the shadow where its rim stands
    const r = 0.2, cx = (B.qx - gx) / s, cz = (B.qz - gz) / s, rr = r / s, j = NV * 3, ys = 0.017 / s;
    WP[j] = cx - rr; WP[j + 1] = ys; WP[j + 2] = cz - rr; WP[j + 3] = cx + rr; WP[j + 4] = ys; WP[j + 5] = cz - rr;
    WP[j + 6] = cx + rr; WP[j + 7] = ys; WP[j + 8] = cz + rr; WP[j + 9] = cx - rr; WP[j + 10] = ys; WP[j + 11] = cz + rr;
    B.band.geometry.attributes.position.needsUpdate = true;
  },

  // The show, while it is out: the red disc lands and sits alone, the tune plays, and nothing goes round it.
  hide(L, S) { S.out = true; if (S.discOut) S.discOut(L); },

  onPlace(E) { E.orb = null; E.orbNext = null; },
  onHome(E) { E.orb = null; E.orbNext = null; },

  // a soft knock as it rolls, now and then; or, very quietly, the first notes of the show's Bach as it goes round
  voice(E, k, vol) {
    if (E.lit > 0.02 || !E.build || E.build.still > 0.5) return;
    const s = k.synth, a = E.calm ? 0.03 : 0.005;
    if (E.orb && Math.random() < 0.35) { ['F4', 'A4', 'F4', 'C5'].forEach((n, i) => s.note(hz(n), 0.3, { type: 'triangle', vol: 0.01 * vol, at: i * 0.26, attack: 0.004 })); return; }
    s.note(208, 0.22, { type: 'sine', vol: 0.03 * vol, to: 140, attack: a }); s.noise(0.08, { vol: 0.006 * vol, lp: 900 });
  },
});
