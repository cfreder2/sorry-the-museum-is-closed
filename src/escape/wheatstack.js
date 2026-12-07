// Out of Monet's Stacks of Wheat (Sunset, Snow Effect) (Gallery 243): the littlest stack, the one that lands badly.
//
// In the show (src/life/81545-stacks-of-wheat.js) his two stacks come out of the foot of the wall with three littler
// ones, each with a hiccup of its own, and the last and littlest lands badly and wobbles. This is that one, loose. It
// goes as it went in the show: in hops, each with a crouch before it, a stretch as it goes up and a squash as it comes
// down, and now and then a landing it gets wrong, rocking over the edge of its foot before it settles. And it has the
// hiccups: every few seconds, wherever it is, a jolt, a small jump and a "hic!" (the littlest's own, from the show).
// Where it lands it kicks up a little puff of his rose and lilac snow, and the snow lies on the floor a while: follow
// it and the stack is at the end of it. A robot's lamp on it and it holds its breath: it stops where it is, swells a
// little and stands quite still, as a stack in a field stands. But it cannot hold a hiccup: one gets out, a puff flies
// off its cap, and that gives it away. It never comes up to the toy and it looks at nothing (it has no face); driven
// after, it hops on ahead of the toy, home, and goes in under its picture by itself.
//
// It is his painting of a stack, not a model of one: a heap of his short broken strokes, each a flat mark turned to the
// eye, as a stroke on a canvas is, laid on the shape of the big stack in this picture (a broad foot, the long slope of
// its cap) and over a core of darker dabs, so there is no surface anywhere, only paint. The strokes are his: a short
// dash of a flat brush, square at its ends, broken where the bristles parted (a small texture of four, made here).
// Each has its colour from where it lies against a low sun, and the sun is in its own picture: the side towards the
// painting it came out of is his orange and rose, the far side his rose-brown laid with blue, the foot deep rose, the
// cap lilac with snow. So seen with its picture behind it, it is as he painted it: dark against the light, warm at its
// edge. Its long blue shadow lies on the floor away from its picture, hatched in strokes of his blues and violets, and
// lifts off it when it hops. It is 0.45 m tall, nearly three times the show's littlest, so it reads across a room from
// the toy's height. One draw call (the stack, its shadow and the snow at its foot are one mesh, each part moved in its
// shader by one matrix a frame), about 2,400 triangles. The two big stacks and the two middle ones stay in the show;
// while it is out the show has four. It goes home as the others do, in his strokes; it never hops onto, over or
// against anything (nothing it does may touch a work of art).

import * as THREE from 'three';
import { escapeFor, paint, dabs, merge, CELL, CELLS, TAU } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';

const H = 0.45;                 // how tall it is (m)
const SHADOW = 2.3;             // how long its shadow is, for its height (a low winter sun)
const FOOT = 0.25;              // half across its foot, where it rocks
const MAXHOP = 0.44, TC = 0.14, TL = 0.3;      // the longest hop (m); its crouch and its landing (s)
const HIC_F = 330 / Math.sqrt(0.17 / 0.38);    // its hiccup's pitch: the littlest's in the show
// The profile of his stack in this picture (the big one, read off it): half its width at height y, for a stack 1 tall.
// A broad foot, its sides swelling a little, then the long straight slope of its cap to a round top.
const PR = [[0, 0.54], [0.06, 0.565], [0.16, 0.575], [0.28, 0.555], [0.4, 0.5], [0.55, 0.4], [0.7, 0.29], [0.82, 0.19], [0.91, 0.11], [0.965, 0.055], [1, 0]];
const rAt = y => { for (let i = 1; i < PR.length; i++) if (y <= PR[i][0]) { const [y0, r0] = PR[i - 1], [y1, r1] = PR[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
const half = u => rAt(u) * H;
// The sun, in the stack's own space: low, towards -z (the mesh is turned so that -z is towards its picture).
const SUN = new THREE.Vector3(0, 0.32, -1).normalize();
// His colours for it, read off the picture
const LIT = ['#d4845c', '#dc946a', '#c8745c', '#e0a07a', '#c47a68', '#d48c7c'];          // the side the sun is on
const WARM = ['#b86c6c', '#a8646e', '#c07a70', '#a0606c', '#c48070', '#b07884'];         // turning from it
const SHADE = ['#8c5a5e', '#965e5c', '#84566a', '#7c5a72', '#9c6862', '#8a6070'];      // its own shadow: his rose-brown
const BLUEST = ['#646ca8', '#5c64a0', '#7074b0', '#6a6a9e'];      // and the blue he lays into it
const FOOTC = ['#94505a', '#a05a60', '#844a5e', '#7c4660'];                   // the deep rose of its foot
const CAP = ['#7a7cb4', '#8480b8', '#6e74ac', '#9682ac', '#a07c94'];
const SNOW = ['#a8a2d0', '#9c9ccc', '#b4aad4', '#a49cc8', '#bcb0d8'];      // (snow in its shadow is blue-lilac)
const SNOW_LIT = ['#e8c4cc', '#f0d0d4', '#e4c0d8', '#f2d4cc', '#dcc4e0'];
const CORE = ['#7c5662', '#74586e', '#84585e', '#6c5a78'];
const BLUE = ['#34407c', '#3c488c', '#443f84', '#363a7c', '#424e94'];
const BLUE_EDGE = ['#5e5e98', '#6a649c', '#585e96', '#746c9e'];
const DUST = ['#c8b8d8', '#d0bcd0', '#b8b0d8', '#d8c8dc', '#c0b0cc'];
const PUFF = ['#cdb6d8', '#d6b0c4', '#bcaee0', '#e0c8dc', '#c4b4e4'];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _ax = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _mB = new THREE.Matrix4();

// ------------------------------------------------------------------ his painting of it --
// His touch: a short dash of a flat brush, square-ended, broken along its length where the bristles parted. Four of
// them in a row, each a little different (cut out by their alpha; v runs the long way). Made once.
const TOUCHES = 4;
let _touch = null;
function touch() {
  if (_touch) return _touch;
  const S = 64, c = document.createElement('canvas'); c.width = S * TOUCHES; c.height = S;
  const g = c.getContext('2d'), R = rng(81545 * 7);
  for (let i = 0; i < TOUCHES; i++) {
    g.save(); g.beginPath(); g.rect(i * S + 1, 1, S - 2, S - 2); g.clip(); g.translate(i * S + S / 2, S / 2);
    const w = 50 + 8 * R(), l = 28 + 2 * R(), bend = (R() - 0.5) * 6;
    g.fillStyle = '#fff'; g.beginPath();
    g.moveTo(-w / 2 + R() * 2, -l + R() * 3); g.quadraticCurveTo(bend, -l - 2, w / 2 - R() * 2, -l + R() * 3);
    g.quadraticCurveTo(w / 2 + 2 + bend, 0, w / 2 - R() * 3, l - R() * 4); g.quadraticCurveTo(bend, l + 1, -w / 2 + R() * 3, l - R() * 4);
    g.quadraticCurveTo(-w / 2 - 2 + bend, 0, -w / 2 + R() * 2, -l + R() * 3); g.fill();
    // (where the bristles parted: thin runs taken out along it, from one end or the other)
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineCap = 'round';
    for (let k = 0; k < 2 + Math.floor(R() * 2); k++) { const x = (R() - 0.5) * w * 0.75, from = R() < 0.5 ? -1 : 1, len = l * (0.3 + 0.5 * R()); g.lineWidth = 1 + R() * 1.2; g.beginPath(); g.moveTo(x, from * (l + 2)); g.lineTo(x + (R() - 0.5) * 2, from * (l + 2 - len)); g.stroke(); }
    for (let k = 0; k < 6; k++) { g.beginPath(); g.arc((R() - 0.5) * w, (R() < 0.5 ? -1 : 1) * l, 2 + R() * 3.5, 0, TAU); g.fillStyle = '#000'; g.fill(); }
    g.restore();
  }
  _touch = new THREE.CanvasTexture(c); _touch.colorSpace = THREE.SRGBColorSpace; _touch.generateMipmaps = false; _touch.minFilter = _touch.magFilter = THREE.LinearFilter; _touch.userData.keep = true;
  return _touch;
}
// Strokes turned to the eye: each is six corners at its middle (position), which the shader spreads into a card of
// width aS.x and length aS.y, its length along aDir (a way on the form) as the eye sees that way, in its cell of the
// kit's atlas. aB: the corner (x, y), and which part it is (z: 0 the stack, 1 its shadow, 2 the snow at its foot).
const Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
function eyeStrokes(list) {
  const n = list.length * 6, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), B = new Float32Array(n * 4), S = new Float32Array(n * 2), D = new Float32Array(n * 3);
  list.forEach((s, i) => Q.forEach(([qx, qy], j) => {
    const o = i * 6 + j;
    P.set([s.p.x, s.p.y, s.p.z], o * 3); N.set([0, 1, 0], o * 3); C.set([s.c.r, s.c.g, s.c.b], o * 3); D.set([s.d.x, s.d.y, s.d.z], o * 3);
    U[o * 2] = (s.cell + 0.04 + (qx * 0.5 + 0.5) * 0.92) / TOUCHES; U[o * 2 + 1] = 0.03 + (qy * 0.5 + 0.5) * 0.94;
    B.set([qx, qy, 0, 0], o * 4); S.set([s.w, s.l], o * 2);
  }));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.setAttribute('aB', new THREE.BufferAttribute(B, 4)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2)); g.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  return g;
}
// Strokes lying on the floor (the kit's dabs), given the same attributes, as part `kind`.
function floorStrokes(list, kind) {
  const g = dabs(list, 0.0015), n = g.attributes.position.count, B = new Float32Array(n * 4), U = g.attributes.uv.array;
  for (let i = 0; i < n; i++) U[i * 2] *= CELLS / TOUCHES;      // (the kit lays out its cells in eights; his touches are in fours)
  for (let i = 0; i < n; i++) B[i * 4 + 2] = kind;
  g.setAttribute('aB', new THREE.BufferAttribute(B, 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aDir', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}

// The stack: his strokes on its shape, and a core of darker dabs inside them (so what shows between two strokes is
// paint too). Each surface stroke's colour is from its place against the sun; its way is his hand's on the form (up and
// a little across on the body, down the slope of the cap).
function stackList(R, c, low) {
  const L = [], pick = a => c(a[Math.floor(R() * a.length)]), n = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3();
  const NS = low ? 700 : 940;
  for (let i = 0; i < NS; i++) {
    // (by area: more where it is wider; nothing at the very point)
    let u, r; do { u = R() * 0.985; r = half(u); } while (R() * half(0.16) > r + 0.02);
    const a = R() * TAU, ca = Math.cos(a), sa = Math.sin(a), d = 0.012, dr = (half(Math.min(1, u + d)) - half(Math.max(0, u - d))) / (2 * d * H);
    n.set(ca, -dr, sa).normalize(); up.set(ca * dr, 1, sa * dr).normalize(); side.set(-sa, 0, ca);
    const sun = n.dot(SUN), q = R();
    let hex;
    const snowK = u > 0.42 ? 0.12 + 0.45 * (u - 0.42) / 0.58 + 0.2 * Math.max(0, n.y) : 0;
    if (q < snowK) hex = sun > 0.25 ? SNOW_LIT : SNOW;
    else if (u < 0.12 && sun < 0.35) hex = q < 0.75 ? FOOTC : SHADE;
    else if (sun > 0.5) hex = q < 0.68 ? LIT : q < 0.9 ? WARM : CAP;      // (his sunlit side is never one colour)
    else if (sun > 0.18) hex = q < 0.6 ? WARM : LIT;
    else if (u >= 0.45) hex = q < 0.55 ? CAP : q < 0.8 ? SHADE : BLUEST;
    else hex = q < 0.1 ? WARM : q < 0.76 ? SHADE : BLUEST;
    // its way on the form
    let dir;
    if (u > 0.45) dir = up.clone().addScaledVector(side, (R() - 0.5) * 0.6);
    else dir = up.clone().addScaledVector(side, 0.45 + (R() - 0.5) * 0.5);
    const w = 0.018 + 0.01 * R(), l = w * (2.0 + 1.0 * R());
    const lift = 0.004 + 0.004 * R(), p = new THREE.Vector3(ca * r, u * H, sa * r).addScaledVector(n, lift);
    // (kept off the floor: a stroke near the foot is raised till its lowest point is on it)
    p.y = Math.max(p.y, l * 0.5 + 0.003);
    L.push({ p, d: dir.normalize(), w, l, c: pick(hex), cell: Math.floor(R() * TOUCHES) });
  }
  // the core: larger soft dabs of its dark, inside it
  for (let i = 0; i < 64; i++) {
    const u = 0.05 + R() * 0.72, r = half(u) * (0.2 + 0.4 * R()), a = R() * TAU, s = Math.min(0.15, half(u) * 1.0) * (0.8 + 0.2 * R());
    L.push({ p: new THREE.Vector3(Math.cos(a) * r, Math.max(u * H, s * 0.56 + 0.003), Math.sin(a) * r), d: new THREE.Vector3(R() - 0.5, 1, R() - 0.5).normalize(), w: s, l: s * 1.1, c: pick(CORE), cell: Math.floor(R() * TOUCHES) });
  }
  return L;
}
// Its long blue shadow, on the floor from its foot along +z: hatched, as he hatched the shadows on his snow, darker in
// its middle and lilac at its edges where the snow is lit.
function shadowList(R, c) {
  const L = [], Y = new THREE.Vector3(0, 1, 0), len = SHADOW * H, pick = a => c(a[Math.floor(R() * a.length)]);
  const w = v => 0.23 * (1 + 0.25 * v) * (1 - 0.6 * Math.pow(v, 3));
  for (let i = 0; i < 190; i++) {
    const v = Math.pow(R(), 1.3), f = R() * 2 - 1;
    if (v > 0.78 && R() < (v - 0.78) * 3.5) continue;
    const edgy = Math.abs(f) > 0.75 || v > 0.86, fleck = R() < 0.08;      // (a fleck of rose in it, as in his)
    L.push({ p: new THREE.Vector3(f * w(v), 0.0006 * (i % 3), -0.02 + v * len), n: Y, s: 0.022 + 0.012 * R(), l: 2.6 + 1.2 * R(), a: -Math.PI / 2 + 0.55 + (R() - 0.5) * 0.3, c: fleck ? c('#9c7aa8') : pick(edgy ? BLUE_EDGE : BLUE), cell: Math.floor(R() * TOUCHES) });
  }
  return L;
}
// The snow at its foot: a few soft dabs, pressed out round it as it lands.
function skirtList(R, c) {
  const L = [], Y = new THREE.Vector3(0, 1, 0), pick = a => c(a[Math.floor(R() * a.length)]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + R() * 0.4, r = 0.25 + 0.06 * R(); L.push({ p: new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), n: Y, s: 0.03 + 0.02 * R(), l: 1.5, a: R() * TAU, c: pick(DUST), cell: Math.floor(R() * TOUCHES) }); }
  return L;
}
// The kit's paint, with each part moved by its matrix and the stack's strokes turned to the eye.
function stackPaint() {
  const m = paint({ glow: 0.52, rough: 0.95, map: touch() }), was = m.onBeforeCompile, u = m.userData.u;
  m.color.setScalar(0.55);      // (its own colours, more than the gallery's light on them)
  u.uM = { value: [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()] };
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r); sh.uniforms.uM = u.uM;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aB; attribute vec2 aS; attribute vec3 aDir; uniform mat4 uM[3];')
      .replace('#include <begin_vertex>', 'vec3 transformed = (uM[int(aB.z + 0.5)] * vec4(position, 1.0)).xyz;')
      .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
  if (aB.z < 0.5) {
    vec3 dv = (modelViewMatrix * (uM[0] * vec4(aDir, 0.0))).xyz; float l2 = length(dv.xy), st = clamp(l2 / max(length(dv), 1.0e-4), 0.0, 1.0);
    vec2 ax = l2 > 1.0e-4 ? dv.xy / l2 : vec2(0.0, 1.0); float ll = mix(min(aS.x, aS.y), aS.y, st);
    mvPosition.xy += ax * (aB.y * ll * 0.5) + vec2(ax.y, -ax.x) * (aB.x * aS.x * 0.5);
  }
  gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => 'escape-wheatstack';
  return m;
}

escapeFor(81545, {
  name: 'the wheatstack', tag: 'WHEATSTACK',
  line: 'A wheatstack is out.',
  back: 'The wheatstack is home.',
  count: 1, speed: 0.26, herd: 0.5, radius: 0.55, height: 0.6, need: 0.46, rest: [3, 8], react: 'still', hold: 2.6, chips: 30,
  colors: ['#8c5868', '#6c5e96', '#c07078', '#e08850', '#c4b8dc', '#7c72ac'],
  // his short broken strokes
  mark: { cell: CELL.comma, w: [0.016, 0.026], long: [1.8, 2.6], turn: 0.4, jit: 0.7 },
  parts(E) { const B = E.build || {}, x = B.bx != null ? B.bx : E.x, z = B.bz != null ? B.bz : E.z; return [{ x, y: E.y + (B.y || 0) + H * 0.36, z, r: 0.22, ry: H * 0.36 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = rng(81545 * 3 + 1), c = h => (pal ? pal.near(h, 0.12) : new THREE.Color(h));
    // (small steps: the stack, then what lies on the floor)
    const body = eyeStrokes(stackList(R, c, LOWMEM));
    await new Promise(r => setTimeout(r, 0));
    const geo = merge([body, floorStrokes(shadowList(R, c), 1), floorStrokes(skirtList(R, c), 2)]);
    const mesh = B.mesh = new THREE.Mesh(geo, stackPaint()); B.M = mesh.material.userData.u.uM.value;
    group.add(mesh);
    B.puffC = PUFF.map(h => c(h).multiplyScalar(0.85));
    B.R = rng(81545); B.bx = E.x; B.bz = E.z; B.y = 0; B.t = 0;
    B.ph = 'ground'; B.pt = 0; B.wait = 0.4; B.fx = 0; B.fz = 0; B.tx = 0; B.tz = 0; B.ta = 0.3; B.hh = 0.08; B.bad = false; B.badSign = 1; B.dir = 0;
    B.hk = -1; B.hicT = 2 + 3 * B.R(); B.gave = false; B.held = 0; B.skirtK = 1; B.shYaw = null;
    // the snow it kicks up, in the air (when a fleck comes down it is left on the floor, as the trail)
    B.flecks = Array.from({ length: 28 }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, c: null }));
  },

  pose(E, dt, k) {
    const B = E.build, calm = E.calm, cam = k.G.camera.position, going = E.state === 'going', lit = E.lit > 0.02 && !going;
    B.t += dt;
    // Where its body is: it keeps up with where it is going (E.x, E.z), a hop at a time.
    let d = Math.hypot(E.x - B.bx, E.z - B.bz);
    if (d > 1.5) { B.bx = E.x; B.bz = E.z; d = 0; B.ph = 'ground'; B.pt = 0; B.y = 0; }      // (set down somewhere: a test, or a saved game)
    // Holding its breath under a lamp; and the hiccup that gives it away.
    B.held += ((lit ? 1 : 0) - B.held) * Math.min(1, dt * 3);
    if (lit && !B.gave && E.lit >= 0.7 && B.ph === 'ground') { B.gave = true; this.hic(E, k, B, 1.3); }
    else if (!lit && E.lit < 0.05) B.gave = false;
    if (!lit && !going && B.ph === 'ground' && B.hk < 0 && (B.hicT -= dt) <= 0) { B.hicT = 3.5 + 5 * B.R(); this.hic(E, k, B, 1); }

    // ---- the hop: a crouch, up and over, a squash as it lands (and now and then a landing it gets wrong)
    let sy = 1, tilt = 0, y = 0;
    const slow = calm ? 1.4 : 1;
    if (B.ph === 'ground') {
      B.pt += dt;
      if (!lit && !going && B.hk < 0 && B.pt > B.wait && (d > 0.08 || (E.v > 0.04 && d > 0.03))) { B.ph = 'crouch'; B.pt = 0; }
    } else if (B.ph === 'crouch') {
      B.pt += dt; sy = 1 - 0.16 * sm(B.pt / (TC * slow));
      if (B.pt >= TC * slow) {
        // where it will come down: where it is going will be, by then (never further than a hop)
        const ahead = Math.min(0.15, E.v * 0.5), tx = E.x + Math.sin(E.yaw) * ahead, tz = E.z + Math.cos(E.yaw) * ahead;
        let hx = tx - B.bx, hz = tz - B.bz; const len = Math.hypot(hx, hz);
        if (len < 0.03) { B.ph = 'ground'; B.pt = 0; B.wait = 0.3; }
        else {
          if (len > MAXHOP) { hx *= MAXHOP / len; hz *= MAXHOP / len; }
          const l = Math.min(len, MAXHOP);
          B.ph = 'air'; B.pt = 0; B.fx = B.bx; B.fz = B.bz; B.tx = B.bx + hx; B.tz = B.bz + hz; B.dir = Math.atan2(hx, hz);
          B.ta = (0.26 + 0.3 * l) * slow; B.hh = (0.04 + 0.22 * l) * (calm ? 0.6 : 1);
        }
        sy = 0.84;
      }
    }
    if (B.ph === 'air') {
      B.pt += dt; const u = Math.min(1, B.pt / B.ta);
      B.bx = B.fx + (B.tx - B.fx) * u; B.bz = B.fz + (B.tz - B.fz) * u; y = 4 * B.hh * u * (1 - u);
      sy = u < 0.15 ? 0.84 + 0.28 * sm(u / 0.15) : u < 0.6 ? 1.12 - 0.12 * sm((u - 0.15) / 0.45) : 1 - 0.03 * sm((u - 0.6) / 0.4);
      tilt = 0.1 * Math.sin(u * Math.PI);      // (it leans into its hop)
      if (u >= 1) { B.ph = 'land'; B.pt = 0; B.bad = B.R() < 0.28; B.badSign = B.R() < 0.6 ? 1 : -1; this.puff(E, B, calm ? 3 : 6, 'foot'); if (!calm) this.thud(E, k); }
    } else if (B.ph === 'land') {
      B.pt += dt; const q = B.pt / slow;
      sy = 1 - 0.03 * Math.cos(q * 20) * Math.exp(-q * 9) - 0.26 * Math.sin(q * 20) * Math.exp(-q * 9);
      // a landing it gets wrong: it rocks over the edge of its foot and settles (as the littlest does in the show)
      if (B.bad) tilt = B.badSign * (calm ? 0.14 : 0.26) * Math.exp(-q * 2.2) * Math.sin(q * 11) * (1 - sm((q - 0.9) / 0.35));
      if (B.pt >= (B.bad ? 1.25 : TL) * slow) { B.ph = 'ground'; B.pt = 0; B.wait = 0.05 + (B.bad ? 0.4 : 0); }
    }
    // ---- the hiccup: a crouch, a little jump, a squash (each eased into the next)
    if (B.hk >= 0) {
      B.hk += dt / slow; const h = B.hk, upH = calm ? 0.035 : 0.06;
      if (h < 0.06) sy *= 1 - 0.12 * sm(h / 0.06);
      else if (h < 0.26) { const a = (h - 0.06) / 0.2; y += upH * Math.sin(a * Math.PI); sy *= a < 0.3 ? 0.88 + 0.26 * sm(a / 0.3) : 1.14 - 0.14 * sm((a - 0.3) / 0.7); }
      else if (h < 0.4) sy *= 1 - 0.12 * Math.sin((h - 0.26) / 0.14 * Math.PI);
      else B.hk = -1;
    }
    // ---- holding its breath: it swells a little and goes quite still (a tremble of the effort, unless Reduce motion)
    const held = sm(B.held);
    sy *= 1 + 0.05 * held;
    const sxz = (1 / Math.sqrt(Math.max(0.5, sy))) * (1 + 0.04 * held + (calm || B.hk >= 0 ? 0 : 0.005 * held * Math.sin(B.t * 31)));
    B.y = y;

    // ---- turned so that its sun is towards its picture, and its shadow away from it
    const al = Math.hypot(E.art.x - B.bx, E.art.z - B.bz) || 1;
    let sx = (B.bx - E.art.x) / al, sz = (B.bz - E.art.z) / al;
    if (al < 1.2) { const w = sm((1.2 - al) / 1.2); sx = sx * (1 - w) + E.art.nx * w; sz = sz * (1 - w) + E.art.nz * w; }      // (right in front of it: straight out from its wall)
    const want = Math.atan2(sx, sz); B.shYaw = B.shYaw == null ? want : B.shYaw + wrap(want - B.shYaw) * Math.min(1, dt * 1.5);
    const mesh = B.mesh; mesh.position.set(B.bx - E.x, 0, B.bz - E.z); mesh.rotation.y = B.shYaw;
    // the stack: squashed about its foot, tipped over the edge of its foot the way it hops (never through the floor), lifted
    const M = B.M, hd = B.dir - B.shYaw, fx = Math.sin(hd), fz = Math.cos(hd), e = Math.sign(tilt) * FOOT * sxz;
    M[0].makeScale(sxz, sy, sxz);
    if (Math.abs(tilt) > 1e-4) { _mB.makeTranslation(-fx * e, 0, -fz * e); M[0].premultiply(_mB); _mB.makeRotationAxis(_ax.set(fz, 0, -fx), tilt); M[0].premultiply(_mB); _mB.makeTranslation(fx * e, 0, fz * e); M[0].premultiply(_mB); }
    _mB.makeTranslation(0, y, 0); M[0].premultiply(_mB);
    // its shadow, lifting off it as it hops (as a shadow does in a low sun); the snow at its foot, gone from under it in the air
    const ky = clamp01(y / 0.1);
    M[1].makeScale(sxz * (1 - 0.15 * ky), 1, Math.min(1.15, sy)); _mB.makeTranslation(0, 0.011, y * SHADOW); M[1].premultiply(_mB);
    B.skirtK += ((B.ph === 'air' ? 0 : 1) - B.skirtK) * Math.min(1, dt * (B.ph === 'air' ? 14 : 5));
    M[2].makeScale(Math.max(0.001, B.skirtK) * (0.9 + 0.1 * sxz), 1, Math.max(0.001, B.skirtK) * (0.9 + 0.1 * sxz)); _mB.makeTranslation(0, 0.013, 0); M[2].premultiply(_mB);
    // ---- the snow it has kicked up, in the air; and where it comes down, left on the floor
    this.flecks(E, B, dt, cam);
  },

  // A hiccup: the jolt, the "hic!", a little snow off its cap. (Its own: the littlest's, from the show.)
  hic(E, k, B, loud) {
    B.hk = 0; this.puff(E, B, E.calm ? 2 : 4, 'cap');
    const p = k.G.vehicle.pos, dd = Math.hypot(p.x - E.x, p.z - E.z), vol = Math.abs(p.y - E.y) > 3 ? 0 : Math.pow(clamp01(1 - dd / 20), 1.5);
    if (vol < 0.02 || k.G.state !== 'play') return;
    const s = k.synth, f = HIC_F, v = vol * loud * (E.calm ? 0.6 : 1);
    s.note(f, 0.075, { type: 'triangle', vol: 0.022 * v, to: f * 2.3, attack: E.calm ? 0.012 : 0.004 });
    s.note(f * 2.6, 0.05, { type: 'sine', vol: 0.009 * v, at: 0.012, to: f * 3.6, attack: 0.003 });
    s.noise(0.04, { vol: 0.006 * v, lp: 2600 });
  },
  // (a soft pat of snow as it lands)
  thud(E, k) {
    const p = k.G.vehicle.pos, dd = Math.hypot(p.x - E.x, p.z - E.z), vol = Math.abs(p.y - E.y) > 3 ? 0 : Math.pow(clamp01(1 - dd / 14), 1.5);
    if (vol > 0.02 && k.G.state === 'play') k.synth.noise(0.06, { vol: 0.005 * vol, lp: 900 });
  },
  puff(E, B, n, from) {
    const R = B.R, top = from === 'cap';
    for (const f of B.flecks) {
      if (f.on) continue; if (n-- <= 0) break;
      const a = R() * TAU, r = top ? 0.03 : 0.14 + 0.08 * R(), sp = top ? 0.18 + 0.22 * R() : 0.25 + 0.35 * R();
      f.on = true; f.x = B.bx + Math.cos(a) * r; f.z = B.bz + Math.sin(a) * r; f.y = E.y + (top ? (B.y || 0) + H * 0.93 : 0.03);
      f.vx = Math.cos(a) * sp; f.vz = Math.sin(a) * sp; f.vy = top ? 0.5 + 0.5 * R() : 0.45 + 0.45 * R();
      f.s = 0.018 + 0.014 * R(); f.c = B.puffC[Math.floor(R() * B.puffC.length)];
    }
  },
  flecks(E, B, dt, cam) {
    const M = E.marks; if (!M) return;
    const g = E.calm ? 2.2 : 3.2;
    for (const f of B.flecks) {
      if (!f.on) continue;
      f.vy -= g * dt; f.vx *= 1 - dt * 1.2; f.vz *= 1 - dt * 1.2;
      f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
      if (f.y <= E.y + 0.012) {
        // down: a dab of his rose-lilac snow, lying where it fell
        f.on = false;
        if (E.state !== 'going') { const a = B.R() * TAU; M.keep({ x: f.x, y: E.y + 0.012 + B.R() * 0.003, z: f.z, nx: 0, ny: 1, nz: 0, tx: Math.sin(a), ty: 0, tz: Math.cos(a), w: f.s * 1.5, h: f.s * 2.6, color: f.c, cell: CELL.comma, life: 22 }); }
        continue;
      }
      _n.set(cam.x - f.x, 0, cam.z - f.z); if (_n.lengthSq() < 1e-6) _n.set(0, 0, 1); _n.normalize();
      M.put(_p.set(f.x, f.y, f.z), _n, _up, f.s, f.s * 1.3, f.c, CELL.dab);
    }
  },

  // The show, while it is out: four stacks come out, not five; the littlest is not among them.
  hide(L, S) { S.loose = true; },
});
