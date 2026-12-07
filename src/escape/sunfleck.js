// Out of Asher B. Durand's Study of Rocks in Pearson's Ravine (Gallery 125): the sunfleck, the patch of sun that comes
// down through the leaves onto his stone. It is loose on the gallery floors, and it goes as a sunfleck goes on a wood's
// floor when the leaves above it move: it slides a little way, rests, and slides on.
//
// It is light and what the light falls on. A patch of warm sun on the floor, broken at its edge by the shadows of
// leaves that are not there, which stir; a slanting shaft of it standing over the patch with motes turning in it (the
// shaft is what is seen across a room, at a toy's height); and, wherever it rests, a little of his ravine's floor comes
// up in it: the small white flowers on their stalks, their leaves, a cushion of moss and a few dry leaves, lit gold, the
// flowers lifting into the light. When it moves on they fold down into the floor and are gone, and now and then it
// leaves a dry leaf behind it, which fades. You hear it before you see it: a wood thrush sings where it is, softly, as
// one did in the ravine when the sun came through. It does not come to the toy and it watches nothing: driven after,
// it slides on ahead, home, and goes in under its picture by itself. A robot's lamp on it and it stops and pales, as a
// small light does in a greater one, and its flowers close; then it goes home in his small touches of cream, gold and
// moss green.
//
// While it is out the show has no sun (src/life/220730-study-of-rocks.js reads `away`): the wind goes through the
// wood, the flecks come and go, and the stone stays in the shade.
//
// Two draw calls: the patch on the floor (one sheet, its dapple worked out in its shader) and everything that stands
// in it (the shaft, the motes, the flowers, their leaves, the moss and the dry leaves: painted cards in one instanced
// mesh, every one of them moved in its shader from four numbers a frame, so nothing is sent to the card each frame
// but those). It is never higher than 0.7 m, far under every picture.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const TAU = Math.PI * 2;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// the way to the sun, in the room (the same for every patch: it is one sun), and the patch's size
const SUN = (() => { const v = [0.42, 0.84, 0.34], l = Math.hypot(...v); return v.map(x => x / l); })();
const RAD = 0.42, SHAFT = 0.72;
// the cards' cells (a small sheet painted when it gets a body): 0 a soft ray, 1 a glint, 2 an umbel, 3 a leaf, 4 a
// stalk, 5 a cushion of moss, 6 a dry leaf
const RAY = 0, GLINT = 1, UMBEL = 2, LEAF = 3, STALK = 4, MOSS = 5, DRY = 6;

function sheet(R) {
  const S = 64, W = S * 8, H = S * 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, H);
  const cell = (i, f) => { g.save(); g.beginPath(); g.rect(i * S + 2, 2, S - 4, H - 4); g.clip(); g.translate(i * S + S / 2, H / 2); g.scale(1, -1); f(H / 2 - 4); g.restore(); };
  const rgba = (v, a) => `rgba(${v},${v},${v},${a})`;
  const line = (x0, y0, x1, y1, w, v, a = 1) => { g.strokeStyle = rgba(v, a); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const blob = (x, y, rx, ry, rot, v, a = 1) => { g.fillStyle = rgba(v, a); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const leaf = (x, y, len, wid, rot, v) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = rgba(v, 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, len * 0.25, wid * 0.8, len * 0.75, 0, len); g.bezierCurveTo(-wid * 0.8, len * 0.75, -wid, len * 0.25, 0, 0); g.fill(); g.strokeStyle = rgba(v - 50, 1); g.lineWidth = 1; g.beginPath(); g.moveTo(0, len * 0.05); g.lineTo(0, len * 0.9); g.stroke(); g.restore(); };
  // (soft: a ray of light in air has no edge)
  // (one broad soft shaft, brightest at its foot and fading away upward, a few faint streaks along it)
  cell(RAY, Y => { g.filter = 'blur(7px)'; for (let k = 0; k < 14; k++) { const a = -Y * 0.9 + 1.75 * Y * k / 14, b = -Y * 0.9 + 1.75 * Y * (k + 1) / 14, f = Math.min(1, (k + 0.5) / 1.5) * Math.pow(1 - k / 14, 1.6); line(0, a, 0, b, 34, 170, 0.32 * f); for (const x of [-9, 4, 11]) line(x, a, x, b, 4, 190, 0.12 * f); } g.filter = 'none'; });
  cell(GLINT, Y => { for (let i = 0; i < 10; i++) blob(0, 0, 22 - i * 2, 22 - i * 2, 0, 190, 0.13); });
  // (a few small heads apart from one another on their rays, so it reads as lace and not as a cap)
  // (a flat lacy head: small clusters of florets in a broad shallow band, on fine rays from one point below)
  cell(UMBEL, Y => { const n = 7; for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 - 1, ex = a * 27, ey = Y * (0.45 + 0.15 * (1 - a * a)); line(0, -Y * 0.9, ex, ey - 3, 0.9, 120, 0.15); for (let i = 0; i < 7; i++) { const r = Math.sqrt(R()), b = R() * TAU; blob(ex + Math.cos(b) * r * 3.5, ey + Math.sin(b) * r * 8, 1.4, 3, 0, 220 + 35 * R()); } } });
  cell(LEAF, Y => leaf(0, -Y * 0.9, Y * 1.75, 22, 0, 170));
  cell(STALK, Y => { let x = 0; for (let k = 0; k < 4; k++) { const y0 = -Y + k * Y * 0.5, x1 = x + (R() - 0.5) * 3; line(x, y0, x1, y0 + Y * 0.5, 2.6, 140); x = x1; } });
  cell(MOSS, Y => { for (let i = 0; i < 70; i++) { const x = R() * 2 - 1, top = (1 - x * x) * Y * 0.8, y = -Y * 0.95 + R() * top; blob(x * 27, y, 2 + 2 * R(), 2.5 + 3 * R(), R() * TAU, 90 + 140 * Math.pow((y + Y) / (top + 1), 1.4) * (0.7 + 0.3 * R())); } });
  cell(DRY, Y => { leaf(0, -Y * 0.85, Y * 1.7, 24, 0.0, 160); line(0, -Y, 0, -Y * 0.85, 2, 120); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

// The patch on the floor: warm sun broken at its edge by leaf shadows that stir; drawn out a little the way it goes.
function patchMesh() {
  const g = new THREE.PlaneGeometry(RAD * 2.6, RAD * 2.6); g.rotateX(-Math.PI / 2);
  const u = { uGone: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uV: { value: new THREE.Vector2() } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec2 vQ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQ = position.xz;');
    sh.fragmentShader = /* glsl */`uniform float uGone, uK, uT; uniform vec2 uV; varying vec2 vQ;
float sH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sH(i), sH(i + vec2(1.0, 0.0)), f.x), mix(sH(i + vec2(0.0, 1.0)), sH(i + vec2(1.0, 1.0)), f.x), f.y); }
` + sh.fragmentShader.replace('#include <map_fragment>', /* glsl */`
  vec2 p = vQ; float sp = length(uV); if (sp > 1.0e-4) { vec2 d = uV / sp; p -= d * dot(p, d) * (sp / (1.0 + sp * 1.5)); }
  // the leaves the light comes through: gaps that drift with the wind, and their edge
  vec2 w = p * 7.0 + vec2(uT * 0.12, uT * 0.05);
  float n = 0.62 * sN(w) + 0.38 * sN(w * 2.4 + vec2(3.1, 1.3) - vec2(uT * 0.2, -uT * 0.13));
  float r = length(p) / ${RAD.toFixed(2)};
  float core = 1.0 - smoothstep(0.45, 1.05, r + (n - 0.5) * 0.7);
  float b = core * mix(1.0, smoothstep(0.32, 0.62, n), 0.45 + 0.5 * smoothstep(0.2, 1.0, r));
  // a few small flecks round about it
  vec2 fq = p * 17.0 + vec2(uT * 0.3, -uT * 0.17); float fl = smoothstep(0.7, 0.86, sN(fq) * (0.55 + 0.45 * sN(fq * 0.31 + 5.0))) * (1.0 - smoothstep(0.8, 1.35, r));
  vec2 gq = floor(gl_FragCoord.xy / 2.0); float keep = step(uGone * 1.02, sH(gq * 0.37 + 3.1));
  // (warm, and never so bright on a pale floor that it goes white: the leaves' shadows must still show in it)
  diffuseColor = vec4(vec3(1.0, 0.72, 0.4) * (0.36 * b + 0.12 * fl) * (0.95 + 0.1 * sN(p * 60.0)) * uK * keep, 1.0);`);
  };
  m.customProgramCacheKey = () => 'escape-sunfleck-patch';
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.position.y = 0.014;
  return mesh;
}

// What stands in it: cards, each moved in the shader. aA: where (x, y, z in the patch's own space, from its middle on
// the floor), aB: its way (x, y, z) and length, aC: width, cell, kind (0 the shaft's rays, 1 motes, 2 flowers and
// their stalks, 3 leaves, moss and dry leaves on the floor) and a seed; aCol: its colour.
function standing(R, tex) {
  const list = [], add = (x, y, z, dx, dy, dz, len, wid, cell, kind, c, seed = R()) => { const l = Math.hypot(dx, dy, dz) || 1; list.push([x, y, z, dx / l, dy / l, dz / l, len, wid, cell, kind, seed, c]); };
  const S = SUN;
  // the shaft: soft rays along the way to the sun, standing on the patch
  for (const [w, x] of [[0.42, 0], [0.26, 0.05]]) add(x + S[0] * SHAFT / 2, S[1] * SHAFT / 2, S[2] * SHAFT / 2, S[0], S[1], S[2], SHAFT, w, RAY, 0, [1, 0.78, 0.5]);
  // motes in it
  for (let k = 0; k < (LOW ? 16 : 26); k++) { const a = R() * TAU, r = Math.sqrt(R()) * RAD * 0.5, h = 0.05 + R() * 0.55; add(Math.cos(a) * r + S[0] * h / S[1], h, Math.sin(a) * r + S[2] * h / S[1], 0, 1, 0, 0.012 + 0.008 * R(), 0.012 + 0.008 * R(), GLINT, 1, [1, 0.93, 0.76]); }
  // its ravine floor: the white flowers, their leaves, a cushion of moss, dry leaves (they come up where it rests)
  const white = [0.86, 0.84, 0.76], stalk = [0.42, 0.5, 0.24], leaves = [[0.3, 0.38, 0.17], [0.38, 0.45, 0.2], [0.25, 0.32, 0.14]], dry = [[0.55, 0.32, 0.15], [0.62, 0.4, 0.2], [0.45, 0.3, 0.17]];
  for (let k = 0; k < 5; k++) {
    const a = k * 1.3 + R() * 0.6, r = RAD * (0.2 + 0.45 * R()), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.12 + 0.12 * R(), lean = (R() - 0.5) * 0.3;
    // (a flower's stalk and head share its foot, its way and its seed: aA is the foot, aA.y how far up its way the
    // card's middle is)
    const sd = R();
    add(x, h / 2, z, lean, 1, 0, h, 0.016, STALK, 2, stalk, sd);
    add(x, h + 0.012, z, lean, 1, 0, 0.045, 0.08, UMBEL, 2, white, sd);
    if (R() < 0.6) { const h2 = h * (0.6 + 0.2 * R()), l2 = lean + (R() - 0.5) * 0.5; add(x + 0.015, h2 / 2, z + 0.01, l2, 1, 0.1, h2, 0.01, STALK, 2, stalk, sd); add(x + 0.015, h2 + 0.01, z + 0.01, l2, 1, 0.1, 0.04, 0.07, UMBEL, 2, white, sd); }
    for (let j = 0; j < 2; j++) { const b = R() * TAU; add(x + Math.cos(b) * 0.025, 0.025, z + Math.sin(b) * 0.025, Math.cos(b), 0.7, Math.sin(b), 0.06, 0.035, LEAF, 3, leaves[(k + j) % 3]); }
  }
  for (let k = 0; k < 2; k++) { const a = R() * TAU, r = RAD * 0.5 * R(); add(Math.cos(a) * r, 0.014, Math.sin(a) * r, 0, 1, 0, 0.035, 0.1, MOSS, 3, [0.33, 0.36, 0.17]); }
  for (let k = 0; k < 6; k++) { const a = R() * TAU, r = RAD * (0.15 + 0.6 * R()), b = R() * TAU; add(Math.cos(a) * r, 0.006, Math.sin(a) * r, Math.cos(b), 0.04, Math.sin(b), 0.055, 0.04, DRY, 3, dry[k % 3]); }
  const n = list.length, base = new THREE.PlaneGeometry(1, 1);
  const A = new Float32Array(n * 3), B = new Float32Array(n * 4), C = new Float32Array(n * 4), D = new Float32Array(n * 3);
  list.forEach((q, i) => { A.set(q.slice(0, 3), i * 3); B.set(q.slice(3, 7), i * 4); C.set([q[7], q[8], q[9], q[10]], i * 4); D.set(q[11], i * 3); });
  base.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 3)); base.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4));
  base.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 4)); base.setAttribute('aCol', new THREE.InstancedBufferAttribute(D, 3));
  // uS: how far its floor is up (0..1), the shaft's strength, how warm and how pale (a lamp on it), and the clock
  const u = { uGone: { value: 0 }, tCells: { value: tex }, uS: { value: new THREE.Vector4() }, uT: { value: 0 }, uV: { value: new THREE.Vector2() } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec3 aA; attribute vec4 aB; attribute vec4 aC; attribute vec3 aCol; uniform vec4 uS; uniform float uT; uniform vec2 uV;
varying vec2 vQ; varying vec3 vCol; varying float vA; varying float vCell; varying float vKind;`)
      .replace('#include <project_vertex>', /* glsl */`
  float kind = aC.z, seed = aC.w, up = uS.x;
  vec3 c = aA, dir = aB.xyz; float len = aB.w, wid = aC.x, al = 1.0;
  if (kind < 0.5) { al = 0.55 * uS.y * (0.75 + 0.25 * sin(uT * 0.7 + seed * 9.0)); c.xz -= uV * 0.25 * (c.y / ${SHAFT.toFixed(2)}); }
  else if (kind < 1.5) {
    // a mote: it turns slowly in the shaft and rises a little; seen only while the shaft is
    float h = mod(c.y + uT * (0.01 + 0.012 * seed), 0.6) + 0.04;
    c = vec3(c.x - (c.y - h) * ${(SUN[0] / SUN[1]).toFixed(3)} + 0.02 * sin(uT * 0.6 + seed * 20.0), h, c.z - (c.y - h) * ${(SUN[2] / SUN[1]).toFixed(3)} + 0.02 * cos(uT * 0.5 + seed * 13.0));
    al = uS.y * (0.6 + 0.4 * sin(uT * 2.0 + seed * 30.0)) * (1.0 - smoothstep(0.45, 0.62, h)); c.xz -= uV * 0.25 * (h / ${SHAFT.toFixed(2)});
  }
  else {
    // its floor: up where it rests, each thing at its own moment; the flowers turn up into the light and nod in it
    float k = smoothstep(seed * 0.4, seed * 0.4 + 0.6, up); al = k;
    len *= 0.2 + 0.8 * k; wid *= 0.4 + 0.6 * k;
    if (kind < 2.5) { float sw = 0.07 * sin(uT * 1.6 + seed * 11.0) * k; dir = normalize(dir + vec3(sw + 0.25 * uS.y * k, 0.0, sw * 0.6)); c = vec3(aA.x, 0.0, aA.z) + dir * (aA.y * (0.2 + 0.8 * k)); }
    else c.y *= k;
  }
  vec4 mvPosition = modelViewMatrix * vec4(c, 1.0);
  { vec3 dv = (viewMatrix * vec4(dir, 0.0)).xyz; float l2 = length(dv.xy), sinT = clamp(l2 / max(length(dv), 1.0e-4), 0.0, 1.0);
    vec2 ax = l2 > 1.0e-4 ? dv.xy / l2 : vec2(0.0, 1.0); float ll = mix(min(len, wid), len, sinT);
    mvPosition.xy += ax * position.y * ll + vec2(ax.y, -ax.x) * position.x * wid; }
  gl_Position = projectionMatrix * mvPosition;
  vQ = position.xy + 0.5; vCol = aCol; vA = al; vCell = aC.y; vKind = kind;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform sampler2D tCells; uniform float uGone; uniform vec4 uS; varying vec2 vQ; varying vec3 vCol; varying float vA; varying float vCell; varying float vKind;`)
      .replace('#include <map_fragment>', /* glsl */`{
  vec2 q = clamp(vQ, 0.03, 0.97); vec4 tx = texture2D(tCells, vec2((vCell + q.x) / 8.0, q.y));
  float a = tx.a * vA;
  vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard;
  if (a < 0.01) discard;
  vec3 c = vCol * (0.45 + 0.9 * tx.r);
  // light (the shaft and the motes) is added; the things on its floor are lit by it, warm, and pale under a lamp
  if (vKind < 1.5) diffuseColor = vec4(c * a * uS.z, 0.0);
  else { c *= mix(vec3(1.12, 1.02, 0.86), vec3(1.0), uS.w) * (0.72 + 0.38 * uS.z); diffuseColor = vec4(c * a, a); }
}`);
  };
  m.customProgramCacheKey = () => 'escape-sunfleck-cards';
  const mesh = new THREE.InstancedMesh(base, m, n); mesh.frustumCulled = false; mesh.renderOrder = 7;
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, new THREE.Matrix4());
  return mesh;
}

escapeFor(220730, {
  name: 'the patch of sun', tag: 'SUNFLECK',
  line: 'A patch of sun is loose.',
  back: 'The patch of sun is home.',
  count: 1, speed: 0.42, herd: 1.15, radius: 0.5, height: 0.7, need: 0.45, rest: [3, 7], react: 'still', hold: 1.8, chips: 30,
  colors: ['#f3e2b4', '#e7cd8e', '#cdb070', '#8e9a4c', '#efe8d4', '#a7a95a'],
  // his small touches: the warm cream and gold of the lit stone, and the moss
  mark: { cell: CELL.dab, w: [0.012, 0.022], long: [1.0, 1.5], turn: 0, jit: 1.2 },
  // (light: a lamp throws no shadow from it; the ball is the shaft, for finding it)
  parts(E) { return [{ x: E.x, y: E.y + 0.3, z: E.z, r: 0.3, ry: 0.3, sr: 0.001 }]; },

  async build(E, L, { group }) {
    const B = E.build, R = rng(220730 * 7 + 5);
    B.patch = patchMesh(); B.cards = standing(R, sheet(R)); group.add(B.patch, B.cards);
    B.t = 0; B.up = 0; B.k = 0; B.vx = 0; B.vz = 0; B.still = 0;
  },

  pose(E, dt) {
    const B = E.build, calm = E.calm, pu = B.patch.material.userData.u, cu = B.cards.material.userData.u;
    B.t += dt * (calm ? 0.5 : 1);
    // its floor comes up once it has rested a moment, and folds away as it moves on; a lamp on it closes its flowers
    B.still = E.v < 0.05 ? B.still + dt : 0;
    const want = E.lit > 0.05 ? 0.15 : B.still > 0.6 ? 1 : 0;
    B.up += (want - B.up) * Math.min(1, dt * (want > B.up ? 0.9 : 2.5));
    // in a robot's lamp it pales, as a small light does in a greater one, but it is still there to be seen
    B.k += (1 - 0.35 * sm(E.lit) - B.k) * Math.min(1, dt * 3);
    const vx = Math.sin(E.yaw) * E.v, vz = Math.cos(E.yaw) * E.v; B.vx += (vx - B.vx) * Math.min(1, dt * 4); B.vz += (vz - B.vz) * Math.min(1, dt * 4);
    pu.uK.value = B.k; pu.uT.value = B.t; pu.uV.value.set(B.vx, B.vz).multiplyScalar(calm ? 0.25 : 0.6);
    cu.uT.value = B.t; cu.uV.value.set(B.vx, B.vz).multiplyScalar(calm ? 0.3 : 1);
    cu.uS.value.set(B.up, B.k * (0.85 + 0.15 * Math.sin(B.t * 0.5)), B.k, sm(E.lit));
  },

  // The show, while it is out: no sun comes through to the stone.
  hide(L, Sp) { Sp.away = true; },

  // a dry leaf now and then where it has been, that fades
  trail() { return Math.random() < 0.35 ? { color: ['#8a5a30', '#9a6a38', '#6e4a2a'][Math.floor(Math.random() * 3)], size: 0.035, long: 1.5, cell: CELL.dab, every: 0.6, life: 9, turn: Math.random() * TAU, dx: (Math.random() - 0.5) * 0.4, dz: (Math.random() - 0.5) * 0.4 } : null; },

  // what gives it away: a wood thrush, softly, where there is no bird (the fluting phrase and its trill)
  voice(E, k, vol) {
    if (Math.random() < 0.45) return;
    const v = 0.012 * vol, s = k.synth;
    s.note(2090, 0.16, { type: 'sine', vol: v, at: 0, attack: 0.02, to: 2000 });
    s.note(2640, 0.13, { type: 'sine', vol: v * 0.9, at: 0.18, attack: 0.015, to: 2560 });
    s.note(1870, 0.2, { type: 'sine', vol: v, at: 0.33, attack: 0.02, to: 1810 });
    for (let i = 0; i < 6; i++) s.note(4300 + (i % 2) * 600, 0.03, { type: 'sine', vol: v * 0.35, at: 0.6 + i * 0.034, attack: 0.004 });
  },
});
