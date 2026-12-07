// Out of Henry Ward Ranger's Brooklyn Bridge (G1): the little white sail on the river, far off under the bridge's
// right-hand span. It sails about the lower-level rooms on no water at all: a catboat with one gaff sail and the air of
// the room in it. The air comes off his river (out of the wall the picture hangs on, wherever it is), so the boom swings
// out to whichever side is downwind of her, far out when she runs before it, close in when she goes across it; she leans
// a little away from it, and when she turns through it the boom comes across. Her only water is the strokes her own going
// makes: thrown off the bow, running down her sides and lying behind her, in his river's grey sea-green and the cream he
// lays over it. Still, or under a robot's lamp, her sail shakes empty and she sits upright; she goes home in his dabs.
// Nobody is aboard: in the picture she is two touches of white and one of dark, and no person is ever one of these.
//
// One draw call: her hull (a lofted body, blue-black under a warm top strake, with his broken strokes laid along it),
// the mast, and the sail, its boom and gaff, with dabs of cream, gold and violet-grey on both sides of the cloth. The
// sail is shaped in the vertex shader (each of its points knows where on the cloth it is; four numbers a frame say how
// the sail lies: the belly, the shake when it is empty, the swing about the mast), so a frame costs nothing on the
// processor and nothing is sent to the card but those four. The water is marks of the kit's, in its soft dab; no patch
// of river goes with her.

import * as THREE from 'three';
import { escapeFor, paint, merge, solid, dabs, col, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const S = 1.3;                                     // (her measures below are before it; she is seen from a few metres off)
const LEN = 0.36, BEAM = 0.13, ZM = 0.1;           // hull length, beam, the mast's place forward of her middle
// the sail's corners (z forward, y up), before it swings: tack and throat on the mast, clew at the boom's end, peak at the gaff's
const TACK = [ZM, 0.078], CLEW = [ZM - 0.29, 0.092], THROAT = [ZM, 0.33], PEAK = [ZM - 0.23, 0.46];
const NU = 8, NV = 9, N_SD = LOW ? 24 : 40;
const N_WASH = LOW ? 6 : 10;
// his river: its grey sea-green under the bridge, its lighter skin, the cream and the gold he lays over it
const WATER = ['#5e7c66', '#68886f', '#526e5c', '#76927c', '#88a28a', '#a8baa2', '#c6d2bc'], WHITE = '#e6e8d8';
const WIND = new THREE.Vector2(-1, 0);             // (overwritten from the picture's wall when she is built: the air comes out of it)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _q = new THREE.Vector3(), _qu = new THREE.Vector3(), _qv = new THREE.Vector3(), _n = new THREE.Vector3();
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _t = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();

// ---- her hull: stations from the transom to the stem; at each, the deck edge, the turn of the bilge and the keel
const halfBeam = f => BEAM / 2 * (f < 0.45 ? 0.66 + 0.34 * Math.sin(Math.PI / 2 * f / 0.45) : Math.pow(Math.max(0, Math.cos(Math.PI / 2 * (f - 0.45) / 0.55)), 0.75));
const sheer = f => 0.066 + 0.02 * Math.pow(Math.max(0, f - 0.4) / 0.6, 2) + 0.008 * Math.pow(Math.max(0, 0.3 - f) / 0.3, 2);
const foot = f => 0.004 + 0.04 * sm((f - 0.62) / 0.38) * sm((f - 0.62) / 0.38) + 0.02 * sm((0.18 - f) / 0.18);
function hull(c) {
  const st = 14, P = [], ring = f => { const hb = halfBeam(f), z = -LEN / 2 + f * LEN, fr = sheer(f); const k = foot(f), zz = z + 0.03 * sm((f - 0.8) / 0.2); return [[hb, fr, zz], [hb * 0.92, k + (fr - k) * 0.45, z], [hb * 0.55, k + 0.008, z], [0, k, z], [-hb * 0.55, k + 0.008, z], [-hb * 0.92, k + (fr - k) * 0.45, z], [-hb, fr, zz]]; };
  const quad = (a, b, d, e) => P.push(...a, ...b, ...d, ...a, ...d, ...e);
  for (let i = 0; i < st; i++) { const A = ring(i / st), B = ring((i + 1) / st); for (let j = 0; j < 6; j++) quad(A[j], A[j + 1], B[j + 1], B[j]); }
  // the deck (a little below the rail, so the rail stands), and the transom
  for (let i = 0; i < st; i++) { const A = ring(i / st), B = ring((i + 1) / st); const d = q => [q[0] * 0.9, q[1] - 0.006, q[2]]; quad(d(A[0]), d(B[0]), d(B[6]), d(A[6])); }
  { const T = ring(0); for (let j = 0; j < 6; j++) P.push(0, 0.045, T[0][2], ...T[j + 1], ...T[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.computeVertexNormals();
  const top = c('#6a4a30'), side = c('#232c38'), lite = c('#3c5a78'), deck = c('#5c4c3a'), boot = c('#c8c2a6');
  return solid(g, 0xffffff, (x, y, z, o) => {
    const f = (z + LEN / 2) / LEN, fr = sheer(Math.max(0, Math.min(1, f))), hb = halfBeam(Math.max(0, Math.min(1, f)));
    if (Math.abs(x) < hb * 0.91 && y > fr - 0.012) return o.copy(deck);
    if (y > fr - 0.01) return o.copy(top);
    if (y < foot(Math.max(0, Math.min(1, f))) + 0.01) return o.copy(boot);
    return o.copy(side).lerp(lite, 0.35 * sm((y - 0.016) / 0.03) * (0.5 + 0.5 * Math.sin(z * 40)));
  });
}
// his strokes laid along her: slate, blue, a violet, and a light one at the water where the river is in her side
function hullDabs(c, R) {
  const list = [], H = [['#2c3a4c', 0.45, 0.85], ['#3c5a78', 0.5, 0.85], ['#4a4458', 0.45, 0.8], ['#1c232c', 0.4, 0.75], ['#7a9a82', 0.4, 0.5], ['#a08060', 0.9, 0.97], ['#7a5a3c', 0.9, 0.97]];
  const n = LOW ? 34 : 56;
  for (let i = 0; i < n; i++) {
    const h = H[i % H.length], f = 0.06 + 0.84 * R(), side = i % 2 ? 1 : -1, hb = halfBeam(f), fr = sheer(f), y = fr * (h[1] + (h[2] - h[1]) * R()), k = y / fr;
    const x = side * hb * (k > 0.45 ? 0.92 + 0.08 * (k - 0.45) / 0.55 : 0.55 + 0.37 * k / 0.45), z = -LEN / 2 + f * LEN;
    list.push({ p: new THREE.Vector3(x, y, z), n: new THREE.Vector3(side, k > 0.45 ? 0 : -0.5, 0), s: 0.006 + 0.004 * R(), l: 5 + 3 * R(), a: Math.PI / 2 + (R() - 0.5) * 0.2, c: c(h[0], 0.1) });
  }
  return dabs(list, 0.0015, CELL.dab);
}

// ---- the sail: where a point of it is (u along the foot from the mast, v up), swung through a about the mast;
// belly b (to leeward: s is the side of the cloth the air fills it from, +1 or -1), shaking e
function sailAt(u, v, a, b, s, e, t, out) {
  const fz = TACK[0] + (CLEW[0] - TACK[0]) * u, fy = TACK[1] + (CLEW[1] - TACK[1]) * u, hz = THROAT[0] + (PEAK[0] - THROAT[0]) * u, hy = THROAT[1] + (PEAK[1] - THROAT[1]) * u;
  const z = fz + (hz - fz) * v, y = fy + (hy - fy) * v;
  let x = s * b * 0.075 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (0.55 + 0.45 * Math.sin(Math.PI * (0.12 + 0.88 * v)));
  x += e * 0.016 * u * Math.sin(u * 8.0 - t * 15.0 + v * 3.0) * (0.6 + 0.4 * Math.sin(t * 3.1 + v * 5.0));
  const dz = z - ZM, ca = Math.cos(a), sa = Math.sin(a);
  return out.set(x * ca + dz * sa, y, ZM - x * sa + dz * ca);
}

// The same, in the vertex shader: aSail is (u, v, which part, the side of a dab) for the cloth (1) and its dabs (2), and
// (along, across, which, across) for the boom (3) and the gaff (4); uSail is (a, b, s, e), uSailT the time. Every other
// point (the hull, its dabs, the mast) has 0 and stays where it is.
const F = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const SAIL_GLSL = `uniform vec4 uSail; uniform float uSailT; attribute vec4 aSail;
vec3 sailAt(float u, float v, float b, float e) {
  float fz = ${F(TACK[0])} + ${F(CLEW[0] - TACK[0])} * u, fy = ${F(TACK[1])} + ${F(CLEW[1] - TACK[1])} * u, hz = ${F(THROAT[0])} + ${F(PEAK[0] - THROAT[0])} * u, hy = ${F(THROAT[1])} + ${F(PEAK[1] - THROAT[1])} * u;
  float z = fz + (hz - fz) * v, y = fy + (hy - fy) * v;
  float x = uSail.z * b * 0.075 * sin(PI * min(1.0, u * 1.05)) * (0.55 + 0.45 * sin(PI * (0.12 + 0.88 * v)));
  x += e * 0.016 * u * sin(u * 8.0 - uSailT * 15.0 + v * 3.0) * (0.6 + 0.4 * sin(uSailT * 3.1 + v * 5.0));
  float dz = z - ${F(ZM)}, ca = cos(uSail.x), sa = sin(uSail.x);
  return vec3(x * ca + dz * sa, y, ${F(ZM)} - x * sa + dz * ca);
}`;
const SAIL_MAIN = `
  vec3 sailP = position;
  if (aSail.z > 0.5) {
    if (aSail.z < 2.5) {
      vec3 q = sailAt(aSail.x, aSail.y, uSail.y, uSail.w);
      vec3 sn = normalize(cross(sailAt(aSail.x + 0.02, aSail.y, uSail.y, uSail.w) - q, sailAt(aSail.x, aSail.y + 0.02, uSail.y, uSail.w) - q));
      if (aSail.z > 1.5) { sn *= aSail.w; q += sn * 0.0025; }
      objectNormal = sn; sailP = q * ${F(S)};
    } else {
      float top = step(3.5, aSail.z), th = mix(0.0055, 0.0045, top);
      vec3 q = sailAt(min(1.04, aSail.x * 1.04), top, 0.0, 0.0);
      q.y += aSail.y * th - 0.002 * (1.0 - top); q.x += aSail.w * th * cos(uSail.x); q.z -= aSail.w * th * sin(uSail.x);
      sailP = q * ${F(S)};
    }
  }`;

// set the sail's points once, on the processor, as it first lies (what the shader does every frame; this is only so the
// geometry is the sail's shape wherever it is drawn without the shader)
function setSail(B, t) {
  const g = B.mesh.geometry, P = g.attributes.position, N = g.attributes.normal, a = B.a, s = B.bs, b = B.fill, e = B.flap;
  const q = _q, qu = _qu, qv = _qv, n = _n;
  const put = (i, v3) => P.setXYZ(i, v3.x * S, v3.y * S, v3.z * S);
  const norm = (u, v) => { sailAt(u, v, a, b, s, e, t, q); sailAt(u + 0.02, v, a, b, s, e, t, qu).sub(q); sailAt(u, v + 0.02, a, b, s, e, t, qv).sub(q); return n.crossVectors(qu, qv).normalize(); };
  { const [o, cnt, rest] = B.rng.cloth; for (let i = 0; i < cnt; i++) { const u = rest[i * 3] + 0.5, v = rest[i * 3 + 1] + 0.5; norm(u, v); N.setXYZ(o + i, n.x, n.y, n.z); put(o + i, sailAt(u, v, a, b, s, e, t, q)); } }
  { const [o] = B.rng.sd, Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    B.sdl.forEach((d, k) => { const nn = norm(d.u, d.v).multiplyScalar(d.side); const nx = nn.x, ny = nn.y, nz = nn.z; const ca = Math.cos(d.ang), sa = Math.sin(d.ang); Q.forEach(([qx, qy], j) => { const ox = qx * d.w / 2, oy = qy * d.h / 2; sailAt(d.u + (ox * ca - oy * sa) / 0.29, d.v + (ox * sa + oy * ca) / 0.38, a, b, s, e, t, q); q.x += nx * 0.0025; q.y += ny * 0.0025; q.z += nz * 0.0025; put(o + k * 6 + j, q); N.setXYZ(o + k * 6 + j, nx, ny, nz); }); }); }
  for (const [key, v0, th] of [['boom', 0, 0.0055], ['gaff', 1, 0.0045]]) {
    const [o, cnt, rest] = B.rng[key];
    for (let i = 0; i < cnt; i++) { const along = rest[i * 3] + 0.5; sailAt(Math.min(1.04, along * 1.04), v0, a, 0, s, 0, t, q); q.y += rest[i * 3 + 1] * th - (v0 ? 0 : 0.002); q.x += rest[i * 3 + 2] * th * Math.cos(a); q.z -= rest[i * 3 + 2] * th * Math.sin(a); put(o + i, q); }
  }
  P.needsUpdate = true; N.needsUpdate = true;
}


escapeFor(16545, {
  name: 'the sailboat', tag: 'SAILBOAT',
  line: 'The sailboat is out.',
  back: 'The sailboat is home.',
  count: 1, speed: 0.4, herd: 0.95, radius: 0.55, height: 0.7, need: 0.5, rest: [2.5, 6], react: 'still', hold: 1.6, chips: 25,
  colors: ['#232c38', '#3c5a78', '#4a4458', '#7b5a3c', '#e9e2c8', '#f0d890', '#c8c4b4', '#a8a4b0', '#68886f', '#a8baa2'],
  // his short broken strokes, laid nearly level
  mark: { cell: CELL.dab, w: [0.02, 0.03], long: [1.5, 2.2], turn: Math.PI / 2, jit: 0.5 },
  parts(E) { return [{ x: E.x, y: E.y + 0.05 * S, z: E.z, r: 0.25, ry: 0.06 }, { x: E.x, y: E.y + 0.27 * S, z: E.z, r: 0.2, ry: 0.22 }]; },

  async build(E, L, { group, pal }) {
    const R = rng(16545), c = (h, k = 0.14) => col(pal, h, k), B = E.build;
    // the air of the room: out of the picture's wall
    if (E.art && (E.art.nx || E.art.nz)) WIND.set(E.art.nx, E.art.nz).normalize();
    const mast = new THREE.CylinderGeometry(0.0035, 0.0055, 0.44, 6); mast.translate(0, 0.05 + 0.22, ZM);
    // the cloth: a grid; and his dabs on both faces of it; then the boom and the gaff (each a thin box laid along an edge)
    const cloth = solid(new THREE.PlaneGeometry(1, 1, NU, NV), 0xffffff), sdl = [];
    const SC = [['#f4ead0', 2.5], ['#e8c878', 2], ['#cfc4a4', 2], ['#a8a294', 1.4], ['#9c98ac', 1.2], ['#faf3e2', 1.5], ['#c4ac78', 1], ['#8fb0bc', 0.6]], tot = SC.reduce((s, q) => s + q[1], 0);
    const pick = () => { let r = R() * tot; for (const q of SC) if ((r -= q[1]) <= 0) return q[0]; return SC[0][0]; };
    for (let i = 0; i < N_SD * 2; i++) { const u = 0.06 + 0.86 * R(), v = 0.05 + 0.88 * R(); sdl.push({ u, v, side: i < N_SD ? 1 : -1, w: 0.04 + 0.05 * R(), h: 0.009 + 0.008 * R(), ang: (R() - 0.5) * 0.9, p: new THREE.Vector3(), n: new THREE.Vector3(1, 0, 0), s: 0.01, l: 1, a: 0, c: c(pick(), 0.1) }); }
    const sd = dabs(sdl, 0, CELL.dab);
    const spar = () => solid(new THREE.BoxGeometry(1, 1, 1), 0xffffff);
    const boom = spar(), gaff = spar();
    // (colour the cloth now: cream, warmer and lit towards the head, greyer and violet low by the boom)
    {
      const p = cloth.attributes.position, cc = cloth.attributes.color, lit = c('#e8dab0', 0.08), mid = c('#cfc6aa', 0.08), low = c('#9e9a9c', 0.08), gold = c('#e8c47a', 0.08);
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; _c.copy(low).lerp(mid, sm(v * 1.6)).lerp(lit, sm((v - 0.5) * 2)).lerp(gold, 0.35 * sm((v - 0.6) * 2.5) * (1 - u)); cc.setXYZ(i, _c.r, _c.g, _c.b); }
      for (const g of [boom, gaff]) { const q = g.attributes.color, w = c('#b89a68', 0.1); for (let i = 0; i < q.count; i++) q.setXYZ(i, w.r, w.g, w.b); }
    }
    const fixed = [hull(c), hullDabs(c, R), solid(mast, c('#c8a870').getHex())];
    const moving = [cloth, sd, boom, gaff];
    // (where each moving part's points begin in the merged body, and their rest places to set them from)
    const g = merge([...fixed, ...moving]); let at = fixed.reduce((s, q) => s + q.attributes.position.count, 0);
    B.rng = {}; for (const [k, q] of [['cloth', cloth], ['sd', sd], ['boom', boom], ['gaff', gaff]]) { B.rng[k] = [at, q.attributes.position.count, Float32Array.from(q.attributes.position.array)]; at += q.attributes.position.count; }
    // (where on the sail each moving point is, for the shader)
    {
      const aS = new Float32Array(g.attributes.position.count * 4), Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      { const [o, cnt, rest] = B.rng.cloth; for (let i = 0; i < cnt; i++) aS.set([rest[i * 3] + 0.5, rest[i * 3 + 1] + 0.5, 1, 0], (o + i) * 4); }
      { const [o] = B.rng.sd; sdl.forEach((d, k) => { const ca = Math.cos(d.ang), sa = Math.sin(d.ang); Q.forEach(([qx, qy], j) => { const ox = qx * d.w / 2, oy = qy * d.h / 2; aS.set([d.u + (ox * ca - oy * sa) / 0.29, d.v + (ox * sa + oy * ca) / 0.38, 2, d.side], (o + k * 6 + j) * 4); }); }); }
      for (const [key, which] of [['boom', 3], ['gaff', 4]]) { const [o, cnt, rest] = B.rng[key]; for (let i = 0; i < cnt; i++) aS.set([rest[i * 3] + 0.5, rest[i * 3 + 1], which, rest[i * 3 + 2]], (o + i) * 4); }
      g.setAttribute('aSail', new THREE.BufferAttribute(aS, 4));
    }
    g.scale(S, S, S);
    const mat = paint({ glow: 0.5, rough: 0.9 }), was = mat.onBeforeCompile, su = B.su = { uSail: { value: new THREE.Vector4(0.4, 0, 1, 0) }, uSailT: { value: 0 } };
    mat.onBeforeCompile = (sh, r) => {
      was.call(mat, sh, r); Object.assign(sh.uniforms, su);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + SAIL_GLSL)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + SAIL_MAIN).replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed = sailP;');
    };
    mat.customProgramCacheKey = () => 'escapepaint-sail';
    const m = B.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; group.add(m);
    B.sdl = sdl; B.R = R; B.yaw = E.yaw; B.a = 0.4; B.s = 1; B.bs = 1; B.fill = 0; B.v0 = 0; B.dist = 0; B.heel = 0; B.flap = 0;
    B.wash = Array.from({ length: N_WASH }, (_, i) => ({ p: (i + R()) / N_WASH, side: i % 2 ? 1 : -1, lane: 0.07 + 0.05 * R(), hex: c(WATER[i % WATER.length], 0.1), white: c(WHITE, 0.06), r: R() }));
    setSail(B, 0);
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, t = E.t, calm = E.calm, going = E.state === 'going', run = sm(E.v / 0.35);
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 2.5);
    const sy = Math.sin(B.yaw), cy = Math.cos(B.yaw);
    // the air on her: how far it is behind her (1 running before it, 0 across it, -1 into it), and which side it comes from
    const aft = sy * WIND.x + cy * WIND.y, lat = cy * WIND.x - sy * WIND.y;
    if (Math.abs(lat) > 0.12) B.s = lat > 0 ? 1 : -1;                                  // (the boom goes to the side the air is going to)
    const want = (E.lit > 0.3 || going) ? 0 : run * (1 - sm((-aft - 0.55) / 0.35));     // (full going anywhere but into it)
    B.fill += (want - B.fill) * Math.min(1, dt * (want > B.fill ? 1.6 : 2.4));
    const aim = -B.s * (0.22 + 0.95 * (0.5 + 0.5 * aft)) * (0.6 + 0.4 * B.fill);
    B.a += (aim - B.a) * Math.min(1, dt * (calm ? 1.2 : 2.2));
    B.flap = calm ? 0 : (1 - B.fill) * 0.8;
    // (which face of the cloth the air comes at, as the sail now lies: it bellies away from it)
    { const k = Math.cos(B.a) * lat - Math.sin(B.a) * aft; if (Math.abs(k) > 0.1) B.bs = k > 0 ? 1 : -1; }
    // she leans a little away from the air, more across it than before it; her bow lifts a touch as she gathers way
    const heelTo = calm ? 0 : -B.s * 0.12 * B.fill * (1 - 0.6 * Math.max(0, aft));
    B.heel += (heelTo - B.heel) * Math.min(1, dt * 2);
    if (dt > 0) B.v0 += (E.v - B.v0) * Math.min(1, dt * 3);
    m.position.set(0, (0.004 + (calm ? 0 : 0.002 * Math.sin(t * 2.1))) * S, 0);
    m.quaternion.setFromEuler(_e.set(-0.025 * run * (calm ? 0.5 : 1), B.yaw, B.heel + (calm ? 0 : 0.03 * Math.sin(t * 1.6)), 'YXZ'));
    B.su.uSail.value.set(B.a, B.fill, B.bs, B.flap); B.su.uSailT.value = calm ? 0 : t % 1000;
    if (!E.marks || going) return;
    // ---- the water her own going makes: his strokes lying level across her way; white off the stem, his blue down her
    // sides, cream again behind; nearly nothing when she is still
    B.dist += (E.v + 0.02) * dt;
    const span = (LEN + 0.4) * S, ahead = (LEN / 2 + 0.06) * S;
    for (const w of B.wash) {
      let rel = w.p + B.dist / span; rel -= Math.floor(rel);
      const z = ahead - rel * span, x = w.side * w.lane * S * (1 + 0.8 * rel), kk = Math.sqrt(Math.sin(Math.PI * rel)) * (0.35 + 0.65 * run);
      const wh = rel < 0.2 ? run * (w.r > 0.3 ? 0.7 : 0.2) : rel > 0.7 ? run * 0.5 * (1 - (rel - 0.7) / 0.3) : 0, ang = B.yaw + Math.PI / 2 - w.side * 0.35 + (w.r - 0.5) * 0.3;
      _p.set(E.x + sy * z + cy * x, E.y + 0.012, E.z + cy * z - sy * x); _t.set(Math.sin(ang), 0, Math.cos(ang));
      E.marks.put(_p, _up, _t, 0.026 * S * kk, 0.13 * S * kk, _c.copy(w.hex).lerp(w.white, wh * 0.6), CELL.dab);
    }
  },

  // her wake, left lying on the floor: a few of his river's strokes across the way she went, which fade
  trail() { const w = Math.random() < 0.06; return { color: w ? WHITE : WATER[Math.floor(Math.random() * 4)], size: 0.024 + Math.random() * 0.012, long: 3.2, cell: CELL.dab, every: LOW ? 0.16 : 0.1, life: 5, turn: Math.PI / 2 + (Math.random() - 0.5) * 0.5, dx: (Math.random() - 0.5) * 0.25, dz: (Math.random() - 0.5) * 0.25 }; },

  // the cloth: a soft rattle of it when it shakes empty, the water chuckling at her stem when she goes
  voice(E, k, vol) {
    const B = E.build, soft = E.calm ? 0.5 : 1;
    if (B && B.fill < 0.4) { for (let i = 0; i < 3; i++) k.synth.noise(0.07, { vol: 0.012 * vol * soft, lp: 2400, at: i * 0.11 }); return; }
    if (E.v > 0.05) { k.synth.noise(0.5, { vol: 0.014 * vol * soft, lp: 1300 }); k.synth.noise(0.2, { vol: 0.01 * vol * soft, lp: 2600, at: 0.35 }); }
  },
});
