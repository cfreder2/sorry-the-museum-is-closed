// Potthast's marks, and his little brown dog: shared by A Holiday (src/life/71573-a-holiday.js) and by the dog when it
// is out in the building (src/escape/beachdog.js).
//
// His touch is a loaded brush laid down once and left: short strokes with a lit ridge along one edge where the paint
// stands up, dabs, and thick clots of white for surf. Every mark here is one of those, a card in one instanced draw:
//
//   const C = cards(n, { mirror })    C.mesh (add it through L.add or the escape kit, which guard it); C.mirror: a second
//                                     mesh over the same marks, drawn as the shallows reflect them (add it too)
//   C.begin(); C.stroke(a, b, hw, color, opts); C.dab(p, r, color, opts); C.flat(p, axis, hw, color, opts); C.end()
//     stroke: a mark along the line a to b that turns about it to face the eye (a leg, a back, a crest of foam)
//     dab:    a mark that faces the eye, r across, turned `turn` on the screen (a head, a chest, a drop)
//     flat:   a mark lying level (on the water), along `axis` (a half-length vector)
//     opts:   { cell, lift (how much its ridge catches the light), mirror (0..1: how much the water under it gives it
//               back), alpha (it goes speck by speck), turn }
//
//   const D = new Dog(col)            the dog; D.emit(C, x, y, z, yaw, pose, eye, mirror) lays its marks
//   pose: { v (m/s), ph (stride, cycles), bow, bark, sniff, alert, wag, wagPh, look (head turn), calm, splash }
//
// The dog is not a model with paint on it. It is a skeleton (back, neck, head, ears, tail, two bones to each leg), the
// feet set down by its stride and the legs worked back from them so no foot slides, and on each bone two or three of his
// strokes over a dark core, the upper legs running up under a coat of thick strokes and each joint a round touch of the
// same paint. Every mark is one of his dark warm browns, lit from above in the dog's own frame (the top of it a little
// warmer, the flanks his brown, the underneath darker), so it is the same dog whichever way it goes. They turn about
// their bones to face whoever looks, and a stroke seen end-on keeps its own width in length, lying level, so it holds
// from the toy's eye, from behind and from across a room. The outline is the strokes' own broken edge.
import * as THREE from 'three';
import { canvasTexture } from '../paintlife.js';

const TAU = Math.PI * 2;
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), ss = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const CELL = { stroke: 0, stroke2: 1, dab: 2, clot: 3, fleck: 4, dash: 5, lace: 6, round: 7 };

// ------------------------------------------------------------------ the marks --
// Eight cells in a 4 x 2 grid, each twice as long as it is high. R: the bristles' light and dark; G: the ridge of paint
// along the upper edge (the lit side); A: the mark.
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS;
  ATLAS = canvasTexture(1024, 256, (g, W, H) => {
    let s = 41; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const cw = W / 4, ch = H / 2, img = g.createImageData(W, H), D = img.data;
    const put = (x, y, R, G, A) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; D[o] = Math.max(D[o], R); D[o + 1] = Math.max(D[o + 1], G); D[o + 2] = 0; D[o + 3] = Math.max(D[o + 3], A); };
    // a loaded stroke: parallel bristle tracks across the cell, full in the middle, ragged and dry at both ends
    const stroke = (cx, cy, len, wid, dry, bend, seed) => {
      s = seed; const tracks = 22, ph = r() * 6;
      for (let k = 0; k < tracks; k++) {
        const v = (k + 0.5) / tracks * 2 - 1, full = 1 - Math.pow(Math.abs(v), 2.2), bri = 120 + r() * 135;
        const a0 = -1 + 0.08 + r() * 0.12 + (1 - full) * 0.3, a1 = 1 - 0.04 - r() * (0.1 + dry) - (1 - full) * 0.25;
        for (let x = Math.floor(cx + a0 * len); x <= cx + a1 * len; x++) {
          const u = (x - cx) / len, y = cy + v * wid * (0.82 + 0.18 * Math.cos(u * 1.6)) + bend * u * u * wid + Math.sin(u * 5 + ph + k) * 0.6;
          const gap = u > 0.3 && r() < (u - 0.3) * dry * 1.6;      // (the brush running dry)
          if (gap) continue;
          const ridge = v < -0.55 ? 255 * (1 - (v + 1) / 0.45) * (0.6 + 0.4 * r()) : 0;
          // (each bristle's paint thins at its ends, and the outer ones carry less)
          const fade = Math.min(1, (u - a0) / 0.14, (a1 - u) / 0.2) * (0.5 + 0.5 * full), al = Math.max(0, Math.min(255, 255 * fade));
          for (let dy = -2; dy < 3; dy++) put(x, Math.round(y) + dy, bri, ridge, al);
        }
      }
    };
    // a ragged blob: a dab (round) or a clot of impasto (lumpy, its light on top)
    const blob = (cx, cy, rx, ry, lumps, seed, ridgeTop) => {
      s = seed; const ph = Array.from({ length: 6 }, () => r() * TAU);
      for (let y = Math.floor(cy - ry * 1.4); y <= cy + ry * 1.4; y++) for (let x = Math.floor(cx - rx * 1.4); x <= cx + rx * 1.4; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, a = Math.atan2(v, u);
        const e = 0.86 + lumps * (0.09 * Math.sin(a * 3 + ph[0]) + 0.06 * Math.sin(a * 5 + ph[1]) + 0.04 * Math.sin(a * 9 + ph[2]));
        const d = Math.hypot(u, v) / e; if (d > 1) continue;
        const bri = 150 + 105 * (0.5 + 0.5 * Math.sin(u * 7 + v * 3 + ph[3])) * (0.7 + 0.3 * r());
        put(x, y, bri, ridgeTop ? Math.max(0, 255 * (-v - 0.15) * 1.4) : 0, Math.min(255, 255 * (1 - d) / 0.3 * (0.75 + 0.25 * r())));
      }
    };
    for (let c = 0; c < 8; c++) {
      const x0 = (c % 4) * cw, y0 = Math.floor(c / 4) * ch, cx = x0 + cw / 2, cy = y0 + ch / 2;
      if (c === 0) stroke(cx, cy, cw * 0.46, ch * 0.36, 0.35, 0.15, 11);
      else if (c === 1) stroke(cx, cy, cw * 0.46, ch * 0.33, 0.6, -0.3, 23);
      else if (c === 2) blob(cx, cy, cw * 0.3, ch * 0.38, 1, 5, false);
      else if (c === 3) { blob(cx - cw * 0.08, cy + ch * 0.05, cw * 0.24, ch * 0.34, 1.6, 7, true); blob(cx + cw * 0.14, cy - ch * 0.04, cw * 0.17, ch * 0.28, 1.4, 9, true); blob(cx + cw * 0.02, cy - ch * 0.18, cw * 0.12, ch * 0.2, 1.2, 13, true); }
      else if (c === 4) { for (let k = 0; k < 4; k++) blob(cx + (k - 1.5) * cw * 0.12, cy + Math.sin(k * 2.1) * ch * 0.12, cw * (0.08 + 0.03 * (k % 2)), ch * (0.2 + 0.06 * (k % 3)), 1.5, 31 + k, true); }
      else if (c === 5) stroke(cx, cy, cw * 0.46, ch * 0.12, 0.3, 0.05, 37);
      else if (c === 6) { s = 53; for (let k = 0; k < 26; k++) { const a = r() * TAU, rr = Math.sqrt(r()), bx = cx + Math.cos(a) * rr * cw * 0.38, by = cy + Math.sin(a) * rr * ch * 0.36, br = 3 + r() * 7; for (let q = 0; q < 40; q++) { const t = q / 40 * TAU; for (let w = 0; w < 2; w++) put(Math.round(bx + Math.cos(t) * (br + w) * 1.4), Math.round(by + Math.sin(t) * (br + w)), 230, 0, 255); } } }
      else blob(cx, cy, cw * 0.22, ch * 0.44, 0.5, 17, true);
    }
    g.putImageData(img, 0, 0);
  }, false);
  ATLAS.flipY = false; ATLAS.generateMipmaps = true; ATLAS.minFilter = THREE.LinearMipmapLinearFilter; ATLAS.magFilter = THREE.LinearFilter;
  return ATLAS;
}

const VERT_HEAD = /* glsl */`
attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD;
uniform float uMirror, uY0;
varying vec2 vQ; varying vec4 vCol; varying vec4 vD;
`;
// Where a card's corner is, in the world: along its axis (q.x) and across it (q.y), as it faces the eye.
const VERT_BODY = /* glsl */`
  vQ = position.xy; vCol = iC; vD = iD;
  float sc = length(modelMatrix[0].xyz);
  vec3 ctr = (modelMatrix * vec4(iA.xyz, 1.0)).xyz, ax = mat3(modelMatrix) * iB.xyz, side;
  float w = iA.w * sc, mode = iB.w;
  vec3 V = cameraPosition - ctr; V /= max(length(V), 1.0e-4);
  if (mode < 0.5) {
    // (seen end-on, a stroke keeps at least its own width in length, so a back seen from behind is a touch of paint
    // and not a sliver; as it shortens it turns to lie level across the eye, so end-on strokes lie side by side like
    // the strokes of a broad back, not stacked up into a column, and it does not spin)
    vec3 axp = ax - V * dot(ax, V); float al = length(axp), mn = w * 1.15;
    if (al < mn) {
      vec3 lv = cross(vec3(0.0, 1.0, 0.0), V); lv /= max(length(lv), 1.0e-4);
      vec3 a1 = al > 1.0e-6 ? axp / al : lv; if (dot(a1, lv) < 0.0) a1 = -a1;
      ax = normalize(mix(lv, a1, smoothstep(0.0, mn, al))) * mn;
    }
    side = cross(ax, V); float l = length(side);
    side = l > 1.0e-6 ? side / l : vec3(1.0, 0.0, 0.0);
  } else if (mode < 1.5) {
    side = cross(vec3(0.0, 1.0, 0.0), ax); float l = length(side);
    side = l > 1.0e-6 ? side / l : vec3(1.0, 0.0, 0.0);
  } else {
    vec3 R = cross(vec3(0.0, 1.0, 0.0), V); float l = length(R); R = l > 1.0e-4 ? R / l : vec3(1.0, 0.0, 0.0);
    vec3 U = cross(V, R); float a = iD.y, hl = length(ax);
    ax = (R * cos(a) + U * sin(a)) * hl; side = -R * sin(a) + U * cos(a);
  }
  vec3 wp = ctr + ax * position.x + side * w * position.y;
  if (uMirror > 0.5 && iD.z < 0.01) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  if (uMirror > 0.5) {
    // the shallows give it back: upside down about the water, and laid on the water where the eye finds it there
    wp.y = 2.0 * uY0 - wp.y;
    vec3 E = cameraPosition; float k = (uY0 + 0.003 - E.y) / min(wp.y - E.y, -1.0e-4);
    wp = E + (wp - E) * k;
  }
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
`;

class Cards {
  constructor(n, { mirror = false } = {}) {
    this.n = n; this.i = 0;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    this.A = new Float32Array(n * 4); this.B = new Float32Array(n * 4); this.Cc = new Float32Array(n * 4); this.D = new Float32Array(n * 4);
    for (const [k, arr] of [['iA', this.A], ['iB', this.B], ['iC', this.Cc], ['iD', this.D]]) { const a = new THREE.InstancedBufferAttribute(arr, 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    g.instanceCount = 0;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.geo = g;
    this.u = { uMirror: { value: 0 }, uY0: { value: 0 }, uGone: { value: 0 }, uGain: { value: 1 } };
    this.mesh = new THREE.Mesh(g, this.material(false)); this.mesh.frustumCulled = false; this.mesh.name = 'potthast-marks';
    this.mesh.material.userData.u = this.u;
    if (mirror) {
      this.mu = { uMirror: { value: 1 }, uY0: this.u.uY0, uGone: this.u.uGone, uGain: this.u.uGain, uTint: { value: new THREE.Color(0.5, 0.62, 0.62) } };
      this.mirror = new THREE.Mesh(g, this.material(true)); this.mirror.frustumCulled = false; this.mirror.renderOrder = 6; this.mirror.name = 'potthast-marks-mirror';
    }
  }
  material(mirror) {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, map: atlas(), transparent: mirror, depthWrite: !mirror, side: THREE.DoubleSide, fog: false });
    const u = mirror ? null : this.u;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, mirror ? this.mu : u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD)
        .replace('#include <project_vertex>', VERT_BODY);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vQ; varying vec4 vCol; varying vec4 vD; uniform float uGone, uGain;${mirror ? ' uniform vec3 uTint;' : ''}`)
        .replace('#include <map_fragment>', `
  float cell = vCol.w; vec2 cuv = vec2((mod(cell, 4.0) + 0.5 + vQ.x * 0.47) / 4.0, (floor(cell / 4.0) + 0.5 - vQ.y * 0.47) / 2.0);
  vec4 tx = texture2D(map, cuv);
  float cov = tx.a;
  vec2 gq = floor(gl_FragCoord.xy / 2.0); float hsh = fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453);
  ${mirror ? `if (cov < 0.5 || vD.z < 0.01) discard;
  // (broken into level slices as water breaks what it holds)
  float sl = sin(gl_FragCoord.y * 0.9 + vQ.x * 3.0) * 0.5 + 0.5;
  vec3 c = vCol.rgb * (0.86 + 0.22 * tx.r);
  c = mix(c * uTint * 1.5, c, 0.45);
  diffuseColor = vec4(c * uGain, vD.z * vD.w * (0.55 + 0.45 * sl));` : `if (cov < 0.28 + 0.44 * hsh) discard;
  if (vD.w < 0.999 && hsh > vD.w) discard;
  if (uGone > 0.0 && hsh < uGone * 1.02) discard;
  vec3 c = vCol.rgb * (0.8 + 0.34 * tx.r);
  c = mix(c, c * 1.32 + vec3(0.05), tx.g * vD.x);
  diffuseColor = vec4(c * uGain, 1.0);`}`);
    };
    m.customProgramCacheKey = () => 'potthast-marks' + (mirror ? '-m' : '');
    return m;
  }
  begin() { this.i = 0; }
  _put(cx, cy, cz, hw, ax, ay, az, mode, col, cell, lift, turn, mir, alpha) {
    if (this.i >= this.n) return -1;
    const j = this.i * 4;
    this.A[j] = cx; this.A[j + 1] = cy; this.A[j + 2] = cz; this.A[j + 3] = hw;
    this.B[j] = ax; this.B[j + 1] = ay; this.B[j + 2] = az; this.B[j + 3] = mode;
    this.Cc[j] = col.r; this.Cc[j + 1] = col.g; this.Cc[j + 2] = col.b; this.Cc[j + 3] = cell;
    this.D[j] = lift; this.D[j + 1] = turn; this.D[j + 2] = mir; this.D[j + 3] = alpha;
    return this.i++;
  }
  // a stroke along a to b (Vector3s), hw either side of it
  // (the mark's paint stops short of its card's ends, so the card runs on past a and b by `ext`, and strokes that
  // meet at a joint overlap there)
  stroke(a, b, hw, col, o = {}) {
    const e = (o.ext == null ? 1.18 : o.ext) / 2;
    return this._put((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, hw, (b.x - a.x) * e, (b.y - a.y) * e, (b.z - a.z) * e, 0, col, o.cell == null ? 0 : o.cell, o.lift == null ? 0.6 : o.lift, 0, o.mirror || 0, o.alpha == null ? 1 : o.alpha);
  }
  // a dab facing the eye: r across (half), `long` times as long, turned `turn` on the screen
  dab(p, r, col, o = {}) {
    return this._put(p.x, p.y, p.z, r, r * (o.long || 1.25), 0, 0, 2, col, o.cell == null ? 2 : o.cell, o.lift == null ? 0.5 : o.lift, o.turn || 0, o.mirror || 0, o.alpha == null ? 1 : o.alpha);
  }
  // a mark lying level: along the half-length vector (ax, az), hw across
  flat(p, ax, az, hw, col, o = {}) {
    return this._put(p.x, p.y, p.z, hw, ax, 0, az, 1, col, o.cell == null ? 0 : o.cell, o.lift == null ? 0.4 : o.lift, 0, o.mirror || 0, o.alpha == null ? 1 : o.alpha);
  }
  end() {
    const g = this.geo; g.instanceCount = this.i;
    for (const k of ['iA', 'iB', 'iC', 'iD']) { const a = g.attributes[k]; a.needsUpdate = true; a.addUpdateRange(0, this.i * 4); }
    this.mesh.visible = this.i > 0; if (this.mirror) this.mirror.visible = this.i > 0;
  }
}
export const cards = (n, o) => new Cards(n, o);

// ------------------------------------------------------------------ the dog --
// His dog is a few loaded strokes of dark warm brown in the shallows at the left: a small, low, short-coated dog, a
// spaniel or a terrier, with soft ears that hang and a tail carried low with a curl. Built as one is: compact, a level
// back, a deep chest and a tuck-up at the waist; a short thick neck carried forward and the head low, with a muzzle;
// round shoulders and haunches; forelegs straight under the shoulder with the elbow behind; hind legs with the stifle
// forward and the hock behind. Its coat is lit from above in its own frame (the top of it a little warmer and lighter,
// the underside and the far side darker), so it is the same dark brown dog whichever way it goes.
const LEGS = [
  // [side, front?, phase in a trot, phase in a gallop]
  [1, true, 0.0, 0.0], [-1, true, 0.5, 0.1], [1, false, 0.5, 0.52], [-1, false, 0.0, 0.62],
];
const V3 = () => new THREE.Vector3();
// two bones from j to f in the plane of the leg (y, z), l1 then l2, the joint between them bent forward (fwd > 0) or back
function knee(j, f, l1, l2, fwd, k) {
  let dy = f.y - j.y, dz = f.z - j.z, d = Math.hypot(dy, dz); const max = l1 + l2 - 0.001;
  if (d > max) { f.y = j.y + dy / d * max; f.z = j.z + dz / d * max; dy = f.y - j.y; dz = f.z - j.z; d = max; }
  d = Math.max(d, Math.abs(l1 - l2) + 0.002);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), uy = dy / d, uz = dz / d;
  let py = -uz, pz = uy; if ((pz > 0) !== (fwd > 0)) { py = -py; pz = -pz; }
  k.set(f.x * 0.5 + j.x * 0.5, j.y + uy * a + py * h, j.z + uz * a + pz * h);
}
// the next bone of a tail: from a, l long, at angle `up` above level (past PI/2 it curls forward), swung `w` aside
function seg(a, b, up, l, w) { b.set(a.x + Math.sin(w) * Math.cos(up) * l, a.y + Math.sin(up) * l, a.z - Math.cos(w) * Math.cos(up) * l); }
const stepOf = (p, duty, stride, hgt, o) => { if (p < duty) { o.z = stride * (0.5 - p / duty); o.y = 0; } else { const q = (p - duty) / (1 - duty); o.z = stride * (-0.5 + ss(0, 1, q)); o.y = hgt * Math.sin(Math.PI * q); } return o; };
const _sT = { z: 0, y: 0 }, _sG = { z: 0, y: 0 };

export class Dog {
  // (gain: what its marks are drawn at, where they share a dimmed mesh; its colours are lifted by as much, so it is the
  // same brown dog in the show and loose)
  constructor(col, S = 1, gain = 1) {
    this.S = S;
    // his browns: the dark of its shadow side and its underneath, the brown of it, a warmer red-brown, and the top of
    // it where the light from above falls (still a brown, never cream)
    this.c = {
      dk: col('#1c0d09'), mid: col('#2d1610'), warm: col('#3e2017'), rust: col('#4b281c'), lt: col('#583123'), hi: col('#643a2a'),
      nose: col('#0d0605'), legN: col('#2b1610'), legF: col('#1d0f0b'),
    };
    if (gain !== 1) for (const k in this.c) this.c[k].multiplyScalar(1 / gain);
    this.J = {}; for (const k of ['W', 'Hp', 'Cc', 'Br', 'Rc', 'Ln', 'nb', 'hd', 'mz', 'ns', 'sk', 'e0', 'e1', 'e2', 'e3', 'tr', 'tm', 'tt', 'tu']) this.J[k] = V3();
    this.legs = LEGS.map(() => ({ J: V3(), K: V3(), H: V3(), F: V3() }));
    this.t0 = V3(); this.t1 = V3(); this.sp = V3(); this.ax = V3(); this.O = {};
    this.feet = LEGS.map(() => ({ x: 0, z: 0, y: 0, p: 0 }));
    // its coat: short thick strokes laid head to tail over the barrel, each at its own place round it (a: 0 along the
    // top of the back, +-PI/2 the flanks, past that the belly), so no smooth body shows and the outline is broken
    let sd = 71573; const r = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
    this.coat = Array.from({ length: 30 }, (_, k) => {
      const t = -0.06 + 1.12 * ((k * 0.381966 + 0.2 * r()) % 1), a = ((k * 0.618034) % 1 * 2 - 1) * 2.25 + (r() - 0.5) * 0.2;
      return { t, ca: Math.cos(a), sa: Math.sin(a), len: 0.052 + 0.026 * r(), w: 0.015 + 0.007 * r(), tone: r(), cap: Math.sqrt(Math.max(0.08, 1 - ((t - 0.5) / 0.62) ** 2)) };
    });
  }
  // Every joint, in the dog's own frame (x to its right, y up, z ahead), before S.
  pose(P) {
    const J = this.J, calm = P.calm ? 0.5 : 1;
    const go = ss(0.03, 0.16, P.v), run = ss(0.5, 0.95, P.v), trot = go * (1 - run);
    const ph = P.ph * TAU, bow = this._bow = P.bow || 0, sniff = P.sniff || 0, alert = P.alert || 0, bark = P.bark || 0;
    // the back: low and level; in a gallop it gathers and stretches, and the body rocks fore and aft
    const rock = run * 0.09 * Math.sin(ph), flex = run * 0.02 * Math.cos(ph), lift = run * 0.016 * Math.max(0, Math.sin(ph + 0.6)) + trot * 0.005 * Math.abs(Math.sin(ph * 2));
    J.W.set(0, 0.15 + lift - rock * 0.1 - 0.065 * bow - 0.01 * sniff, 0.066 + flex + 0.012 * bow);
    J.Hp.set(0, 0.146 + lift + rock * 0.1 + 0.008 * bow, -0.078 - flex);
    J.Cc.set(0, J.W.y - 0.046, J.W.z + 0.012);                // the chest
    J.Br.set(0, J.W.y - 0.09, J.W.z + 0.022);                 // the brisket, deep and low in front
    J.Rc.set(0, J.Hp.y - 0.034, J.Hp.z - 0.012);              // the rump
    J.Ln.set(0, J.Hp.y - 0.056, J.Hp.z + 0.05);               // the loin, tucked up under it
    // the neck and head: short and thick, carried forward, the head low; down to the sand to sniff; up a little when
    // something comes; a bark throws it up and forward
    const na = 0.5 + 0.28 * alert - 1.05 * sniff - 0.25 * run - 0.4 * bow + 0.25 * bark, nl = 0.048;
    J.nb.set(0, J.W.y - 0.006, J.W.z + 0.03);
    const look = P.look || 0, cl = Math.cos(look), sl = Math.sin(look);
    J.hd.set(J.nb.x + sl * Math.cos(na) * nl, J.nb.y + Math.sin(na) * nl, J.nb.z + cl * Math.cos(na) * nl + 0.008 * bark);
    const hp = -0.38 - 0.75 * sniff + 0.18 * alert + 0.3 * bark - 0.1 * run, ml = 0.044;
    J.mz.set(J.hd.x + sl * Math.cos(hp) * ml, J.hd.y + Math.sin(hp) * ml, J.hd.z + cl * Math.cos(hp) * ml);
    J.ns.copy(J.hd).lerp(J.mz, 0.94);                         // (the nose sits on the end of the muzzle)
    J.sk.set(J.hd.x - sl * 0.008, J.hd.y + 0.018, J.hd.z - cl * 0.008);
    // the ears hang from the top of the head, and flop with its stride; they fly back in a gallop and lift at a bark
    const ef = run * 0.01 + bark * 0.008 + alert * 0.005, flop = (go * 0.011 + run * 0.006) * Math.sin(ph * 2 + 0.8);
    for (let e = 0; e < 2; e++) {
      const root = e ? J.e2 : J.e0, tip = e ? J.e3 : J.e1, sd = e ? -1 : 1, fl = flop * (e ? 0.8 : 1);
      root.set(J.hd.x + cl * 0.02 * sd - sl * 0.006, J.hd.y + 0.014, J.hd.z - sl * 0.02 * sd - cl * 0.006);
      tip.set(root.x + cl * (0.012 + 0.006 * Math.abs(fl) / 0.011) * sd - sl * (0.008 + ef), root.y - 0.04 + ef * 0.8 + fl, root.z - sl * 0.012 * sd - cl * (0.008 + ef));
    }
    // the tail: carried low behind with a curl at the end, wagging; trailing down and tucked in a gallop; up in a bow
    const wag = (P.wag || 0) * (0.45 + 0.25 * calm) * Math.sin(P.wagPh || 0), up = 0.03 - 0.65 * run + 0.5 * bow + 0.2 * alert, curl = 0.38 - 0.5 * run;
    J.tr.set(0, J.Hp.y - 0.004, J.Hp.z - 0.026);
    seg(J.tr, J.tm, up, 0.034, wag); seg(J.tm, J.tt, up + curl, 0.028, wag * 1.3); seg(J.tt, J.tu, up + 2 * curl, 0.02, wag * 1.6);
    // the legs: each foot set down by the stride (a trot, two beats by diagonals; a gallop, four, the hinds together),
    // the leg worked back from the foot; in a bow the forelegs reach out flat in front
    for (let i = 0; i < 4; i++) {
      const sd = LEGS[i][0], front = LEGS[i][1], L = this.legs[i];
      const pT1 = ((P.ph + LEGS[i][2]) % 1 + 1) % 1, pG1 = ((P.ph + LEGS[i][3]) % 1 + 1) % 1;
      stepOf(pT1, 0.58, 0.09, 0.026, _sT); stepOf(pG1, 0.38, 0.18, 0.045, _sG);
      const dz = trot * _sT.z + run * _sG.z, dy = trot * _sT.y + run * _sG.y;
      if (front) {
        L.J.set(sd * 0.03, J.W.y - 0.05, J.W.z + 0.004);
        L.F.set(sd * 0.032, 0.008 + 0.012 * bow + dy, J.W.z + 0.012 + dz + 0.055 * bow);
        knee(L.J, L.F, 0.05, 0.056, -1, L.K); L.K.x = sd * 0.031;
        L.H.copy(L.F);
      } else {
        L.J.set(sd * 0.033, J.Hp.y - 0.03, J.Hp.z + 0.004);
        L.F.set(sd * 0.034, 0.008 + dy, J.Hp.z - 0.002 + dz);
        // the hock stands a little behind the foot and above it; the stifle forward between hip and hock
        L.H.set(sd * 0.034, L.F.y + 0.036, L.F.z - 0.012 - 0.01 * run);
        knee(L.J, L.H, 0.05, 0.042, 1, L.K); L.K.x = sd * 0.037;
        L.F.set(L.F.x, L.H.y - 0.036, L.H.z + 0.012 + 0.01 * run);
      }
    }
  }
  // (a point of the dog's frame, offset, into C's space)
  w(v, dx, dy, dz, o) { const S = this.S, X = v.x + dx, Y = v.y + dy, Z = v.z + dz; return o.set(this._x + (this._co * X + this._s * Z) * S, this._y + Y * S, this._z + (-this._s * X + this._co * Z) * S); }
  // (one options object, filled for each mark as it is laid: nothing is made fresh each frame)
  so(cell, lift, ext = 1.18) { const O = this.O; O.cell = cell; O.lift = lift; O.ext = ext; O.mirror = this._mir; O.turn = 0; O.long = 0; O.alpha = 1; return O; }
  // (the round cell's paint is half as wide as its card is long, so a round touch has its card drawn twice as long, or
  // it stands up as a tall slab)
  sdb(lift, turn = 0, long = 0, cell = 2) { const O = this.O; O.cell = cell; O.lift = lift; O.ext = null; O.mirror = this._mir; O.turn = turn; O.long = cell === 7 ? (long || 1.25) * 1.9 : long; O.alpha = 1; return O; }
  st(a, b, w, col, o) { this._C.stroke(a, b, w * this.S, col, o); }
  db(p, r, col, o) { this._C.dab(p, r * this.S, col, o); }
  // the colour of a place on it whose surface faces up by `ny` (1 the top of its back, -1 its belly), lit from above in
  // its own frame: the top warmer and lighter, the flanks his brown, the underneath dark (r: which of two, for the mark)
  tone(ny, r) {
    const c = this.c;
    return ny > 0.78 ? (r < 0.6 ? c.rust : c.lt) : ny > 0.3 ? (r < 0.5 ? c.warm : c.rust) : ny > -0.3 ? (r < 0.6 ? c.mid : c.warm) : (r < 0.5 ? c.dk : c.mid);
  }
  // Lay its marks into C: the dog at (x, y, z) in C's own space, heading yaw (0: +z), seen from eye (Vector3, the same space).
  emit(C, x, y, z, yaw, P, eye, mir = 0) {
    this.pose(P);
    this._C = C; this._x = x; this._y = y; this._z = z; this._s = Math.sin(yaw); this._co = Math.cos(yaw); this._mir = mir;
    const J = this.J, c = this.c, A = this.t0, B = this.t1, s = this._s, co = this._co;
    // which side faces the eye: its near legs in its brown, its far ones in shadow
    const ex = eye.x - x, ez = eye.z - z, near = Math.sign(ex * co - ez * s) || 1;
    // the legs, far side first: each upper leg runs up into a round shoulder or haunch, each joint is a round touch of
    // the same paint, and the lower leg runs right down to the foot, so the leg is one limb that bends
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 4; i++) {
      const sd = LEGS[i][0], front = LEGS[i][1], L = this.legs[i]; if ((sd === near) !== (pass === 1)) continue;
      const nr = sd === near, lo = nr ? c.legN : c.legF, upc = nr ? c.warm : c.mid;
      if (front) {
        this.st(this.w(L.J, 0, 0.012, 0, A), this.w(L.K, 0, 0, 0, B), 0.018, upc, this.so(1, 0.4, 1.3));
        this.db(this.w(L.K, 0, 0, 0, A), 0.0125, lo, this.sdb(0.3, 0, 1.15));
        this.st(this.w(L.K, 0, 0, 0, A), this.w(L.F, 0, 0, 0, B), 0.015, lo, this.so(1, 0.3, 1.45));
        // (the round of the shoulder over where the leg goes into the body)
        this.db(this.w(L.J, sd * 0.01, 0.024, 0.002, A), 0.023, nr ? c.warm : c.mid, this.sdb(0.4, 0.3 * sd, 1.25, 7));
      } else {
        // (the round haunch, set out to its side so the hindquarters have their width from behind)
        this.db(this.w(L.J, sd * 0.013, 0.026, -0.004, A), 0.029, nr ? c.warm : c.mid, this.sdb(0.4, -0.3 * sd, 1.2, 7));
        this.st(this.w(L.J, sd * 0.004, 0.008, 0.002, A), this.w(L.K, 0, 0, 0, B), 0.021, upc, this.so(0, 0.4, 1.3));     // the thigh
        this.db(this.w(L.K, 0, 0, 0, A), 0.0135, lo, this.sdb(0.3, 0, 1.15));
        this.st(this.w(L.K, 0, 0, 0, A), this.w(L.H, 0, 0, 0, B), 0.0155, lo, this.so(1, 0.4, 1.4));
        this.st(this.w(L.H, 0, 0, 0, A), this.w(L.F, 0, 0, 0, B), 0.012, lo, this.so(1, 0.3, 1.5));
        // (the thigh's coat, a stroke down and back over the haunch)
        this.st(this.w(L.J, sd * 0.02, 0.03, 0.008, A), this.w(L.K, sd * 0.01, 0.014, -0.008, B), 0.013, nr ? c.warm : c.dk, this.so(0, 0.6, 1.25));
      }
      // (in a bow the forelegs lie out along the ground: a touch along each, so the paw is on the end of its leg)
      if (front && this._bow > 0.15) for (let q = 0.35; q < 0.9; q += 0.3) { this.sp.lerpVectors(L.K, L.F, q); this.db(this.w(this.sp, 0, 0.006, 0, A), 0.016, lo, this.sdb(0.3, 0, 1.3)); }
      this.db(this.w(L.F, 0, 0.006, front ? 0.004 : 0.008, A), 0.0125, front && this._bow > 0.15 ? lo : c.dk, this.sdb(0.2, 0, 1.4));
    }
    // the body: a dark core a little inside the coat (it fills between the strokes), the belly's dark under it, the
    // deep chest and the rump end-on, then the coat, each stroke coloured by how much its place faces up
    this.st(this.w(J.Rc, 0, -0.004, 0.006, A), this.w(J.Cc, 0, -0.012, -0.008, B), 0.048, c.dk, this.so(1, 0.1, 1.1));
    this.st(this.w(J.Ln, 0, 0, 0, A), this.w(J.Br, 0, 0, 0, B), 0.02, c.dk, this.so(1, 0.2, 1.2));
    this.db(this.w(J.Br, 0, 0.024, 0.006, A), 0.038, c.warm, this.sdb(0.4, -0.3, 1.2, 7));
    this.db(this.w(J.Rc, 0, 0.004, -0.012, A), 0.038, c.mid, this.sdb(0.4, 0.4, 1.2, 7));
    const sp = this.sp, ax = this.ax;
    ax.subVectors(J.Cc, J.Rc); const bl = ax.length(); ax.multiplyScalar(1 / bl);
    for (let i = 0; i < this.coat.length; i++) {
      const m = this.coat[i], t = m.t, rx = (0.042 + 0.004 * t) * m.cap;
      const ry = m.ca > 0 ? 0.03 * m.cap : (0.03 + 0.034 * ss(0.35, 1, t) + 0.008 * (1 - ss(0, 0.3, t))) * m.cap;      // (deep in the chest, tucked up at the waist)
      sp.copy(J.Rc).addScaledVector(ax, t * bl);
      const px = m.sa * rx, py = m.ca * ry - 0.002, half = m.len / 2, drop = 0.28 * Math.abs(m.sa) * half;
      this.w(sp, px, py + drop + ax.y * half, ax.z * half, A);
      this.w(sp, px, py - drop - ax.y * half, -ax.z * half, B);
      this.st(A, B, m.w, this.tone(m.ca, m.tone), this.so(m.tone < 0.5 ? 0 : 1, m.ca > 0.6 ? 0.55 : 0.4, 1.25));
    }
    // the tail, low with a curl
    this.st(this.w(J.tr, 0, 0, 0, A), this.w(J.tm, 0, 0, 0, B), 0.012, c.warm, this.so(0, 0.6, 1.4));
    this.st(this.w(J.tm, 0, 0, 0, A), this.w(J.tt, 0, 0, 0, B), 0.01, c.rust, this.so(1, 0.6, 1.4));
    this.st(this.w(J.tt, 0, 0, 0, A), this.w(J.tu, 0, 0, 0, B), 0.0075, c.rust, this.so(1, 0.5, 1.3));
    // the neck: short and thick, carried forward from the shoulders, its top in the light and its throat dark
    this.st(this.w(J.Cc, 0, 0.012, 0.004, A), this.w(J.hd, 0, -0.004, -0.008, B), 0.032, c.warm, this.so(0, 0.6, 1.15));
    this.st(this.w(J.Br, 0, 0.026, 0.004, A), this.w(J.hd, 0, -0.016, 0.004, B), 0.018, c.mid, this.so(1, 0.3, 1.1));
    this.st(this.w(J.W, 0, 0.004, -0.01, A), this.w(J.hd, 0, 0.014, -0.01, B), 0.011, c.rust, this.so(0, 0.5));
    // the head in planes: the skull, the cheek, the shadow under the jaw and at the eye, the muzzle with the light along
    // its top and the dark nose on its end; the soft ears
    this.db(this.w(J.hd, 0, 0.004, -0.002, A), 0.028, c.warm, this.sdb(0.45, 0, 1.15, 7));
    this.db(this.w(J.hd, 0, 0.008, 0.004, A), 0.017, c.rust, this.sdb(0.4, 0.5));
    this.db(this.w(J.hd, 0, -0.014, 0.01, A), 0.015, c.dk, this.sdb(0.1, -0.4));
    this.st(this.w(J.hd, 0, -0.002, 0.004, A), this.w(J.mz, 0, 0, 0, B), 0.016, c.mid, this.so(1, 0.5, 1.3));
    this.st(this.w(J.sk, 0, 0, 0, A), this.w(J.mz, 0, 0.009, -0.01, B), 0.0065, c.rust, this.so(5, 0.8));
    this.db(this.w(J.hd, 0, 0.011, 0.016, A), 0.006, c.dk, this.sdb(0.1, 0, 1));
    this.db(this.w(J.ns, 0, 0.002, 0, A), 0.0085, c.nose, this.sdb(0.2, 0, 1, 7));
    this.st(this.w(J.e0, 0, 0, 0, A), this.w(J.e1, 0, 0, 0, B), 0.016, c.dk, this.so(0, 0.25, 1.3));
    this.st(this.w(J.e2, 0, 0, 0, A), this.w(J.e3, 0, 0, 0, B), 0.016, c.dk, this.so(0, 0.25, 1.3));
  }
  // Where its feet are in C's space, and where each is in its stride (for splashes)
  feetAt(x, z, yaw, P) {
    const s = Math.sin(yaw), co = Math.cos(yaw), S = this.S;
    for (let i = 0; i < 4; i++) { const L = this.legs[i], f = this.feet[i]; f.x = x + (co * L.F.x + s * L.F.z) * S; f.z = z + (-s * L.F.x + co * L.F.z) * S; f.y = L.F.y; f.p = (((P.ph + (P.v > 0.7 ? LEGS[i][3] : LEGS[i][2])) % 1) + 1) % 1; }
    return this.feet;
  }
}
