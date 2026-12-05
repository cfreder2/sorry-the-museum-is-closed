// The visitors: the two who came in the craft. Art lovers, and telepathic (their dreaming is what wakes the pictures);
// they look at a work and copy it, and never take one. The Director has them in two glass cylinders on Sub-level 9
// (src/specimens.js), and at the end the mice break the glass and they ride home with you.
//
// The owner, 2026-12-05: "the artist aliens is great, but improve their models by 10 x, give them animation that would
// be, well alien." So, how they move (gentle, never frightening):
//   * they hover, never walk: a hand's breadth off the floor, a slow underwater bob. Moving, their long heron's legs fold
//     back and trail, the feet barely touching (the figure works it out from how fast it is carried: opts glide too);
//   * arms with two elbows, and four long fingers that ripple one after another like an anemone. Painting is
//     conducting, not drawing: the whole arm sways in a wave from the shoulder out, the fingers quick;
//   * colour like a cuttlefish: slow bands of colour roll over their skin when they feel something (looking at a picture
//     they love, painting); when the two talk, a wave runs up the one, a ripple of thought leaves its head, reaches the
//     other's, and runs down it (linkVisitors: buildPair links them; src/specimens.js links the two in their jars);
//   * a bird's head: it holds still, then turns in quick little glances, further than a person's can, and cocks to one
//     side; the neck reaches a little when something interests them; big glossy eyes, and a blink that is an inner lid
//     sweeping sideways across the eye;
//   * a glow inside the head when they think (where the pictures' waking comes from): dim and slow in the jar, bright free.
//
// One people, two of them, easy to tell apart:
//   elder   tall and slow, lavender-grey, a long teal robe with a gold-edged front, a standing collar, a long gold scarf
//           and a pendant; three fins of crest; gold and teal in its colour waves
//   young   smaller, silver-blue, a bigger head and bigger eyes, a violet knitted smock with paint on it, a red beret, a
//           striped scarf, leggings; two little fins; magenta and blue in its waves
// Every fingertip is stained with paint.
//
//   import { buildVisitor, VISITORS, linkVisitors } from './visitor.js';
//   const v = buildVisitor('elder');                  // or 'young', or a VISITORS entry
//   scene.add(v.g);                                   // feet at about y 0 (they float a little above it), facing +z
//   v.live(t, { wake, think, reach, paint, lookYaw, lookPitch, lean, tilt, calm, glide, love, free }, dt);   // every frame
//     wake   0 adrift (head bowed, eyes half shut) .. 1 alert          think  the glow inside the head and at the brow
//     reach  the right hand up flat, as on the glass (0.4: cupped, as holding a mouse)
//     paint  conducting a picture onto a canvas (the left arm leads, the right follows)
//     lookYaw / lookPitch  the head's turn and nod (clamped), neck and body following a little
//     lean, tilt  the body's lean forward, the head cocked (radians)       calm  Reduce motion: slower, smaller, no flicker
//     glide  0..1, legs folded back as when carried along (optional: worked out from the figure's own motion anyway)
//     love   0..1, colour rolling over the skin (optional: from think and paint otherwise)
//     free   0..1, how bright the glow inside the head may be (optional: from wake otherwise)
//   v.g, v.id, v.spec (spec.h: height), v.hands[0|1] (the hands' bones: -y along the fingers, +z the palm side),
//   v.brow (the glowing spot: its world position is where a thought starts), v.head, v.body, v.arms, v.eyes, v.mats.
// One skinned mesh (one draw) and three small glows each. Unlit: everything is its own colour (a key from above, a rim of
// the colour round it: green in a jar, pass rim otherwise), so it needs no light in the scene.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const VISITORS = [
  { id: 'elder', name: 'The elder', h: 1.55, skin: [0.47, 0.43, 0.64], coat: [0.06, 0.27, 0.31], trouser: [0.07, 0.08, 0.12], trim: [0.86, 0.66, 0.22], scarf: [0.78, 0.46, 0.14], shoe: [0.12, 0.08, 0.06], crest: 3, head: 1, eye: 1, long: true,
    waveA: [1.0, 0.62, 0.18], waveB: [0.16, 0.86, 0.8], paint: [[0.95, 0.72, 0.2], [0.15, 0.75, 0.72]] },
  { id: 'young', name: 'The young one', h: 1.36, skin: [0.5, 0.56, 0.74], coat: [0.36, 0.14, 0.52], trouser: [0.1, 0.12, 0.22], trim: [0.92, 0.86, 0.66], scarf: [0.16, 0.58, 0.62], scarf2: [0.95, 0.9, 0.8], shoe: [0.5, 0.12, 0.14], beret: [0.66, 0.1, 0.16], crest: 2, head: 1.1, eye: 1.14, long: false,
    waveA: [0.95, 0.3, 0.72], waveB: [0.3, 0.58, 1.0], paint: [[0.9, 0.18, 0.2], [0.98, 0.82, 0.16], [0.18, 0.42, 0.9], [0.2, 0.72, 0.36]] },
];

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** The skin (and cloth) shader: a key from above and in front, a rim of `rim` round the edges, faint mottling on the skin,
 * bands of colour rolling over it (uRoll), a pulse running along the body (uPulseY, uPulseA), a glow inside the head
 * (uThink), glossy eyes. aK: (skin 0/1, gloss 0/1, height 0 at the feet .. 1 at the crown). Skinned or not. */
export function visitorSkin(rim = [0.32, 1.15, 0.55], waveA = [1, 0.6, 0.2], waveB = [0.2, 0.85, 0.8]) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uWake: { value: 0 }, uThink: { value: 0 }, uTime: { value: 0 }, uRoll: { value: 0 }, uPulseY: { value: -1 }, uPulseA: { value: 0 },
      uRim: { value: new THREE.Color(...rim) }, uGlow: { value: new THREE.Color(0.78, 0.66, 1.25) },
      uWaveA: { value: new THREE.Color(...waveA) }, uWaveB: { value: new THREE.Color(...waveB) },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec3 color; attribute vec3 aK;
      varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying vec3 vP;
      void main() {
        vC = color; vK = aK; vP = position;
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
        vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uWake; uniform float uThink; uniform float uTime; uniform float uRoll; uniform float uPulseY; uniform float uPulseA;
      uniform vec3 uRim; uniform vec3 uGlow; uniform vec3 uWaveA; uniform vec3 uWaveB;
      varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying vec3 vP;
      float hh(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vnoise(vec3 x) {
        vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float skin = vK.x, gloss = vK.y, h = vK.z;
        float key = 0.5 + 0.62 * max(0.0, dot(n, normalize(vec3(0.3, 0.8, 0.55))));
        float fr = pow(1.0 - max(0.0, dot(n, v)), 2.6);
        vec3 base = vC;
        // the skin: a faint mottle, darker freckling towards the crown
        float m = vnoise(vP * 120.0) * 0.55 + vnoise(vP * 300.0) * 0.45;
        base *= 1.0 - skin * (0.06 + 0.07 * smoothstep(0.8, 1.0, h)) * smoothstep(0.5, 0.85, m);
        vec3 col = base * key * 1.1 + uRim * fr * 0.45;
        // cuttlefish: bands rolling up and over, their colour drifting between the two of its own
        float nz = vnoise(vP * 16.0 + vec3(0.0, -uTime * 0.35, 0.0));
        float band = pow(0.5 + 0.5 * sin(h * 34.0 - uTime * 2.2 + nz * 4.0), 3.0);
        vec3 wc = mix(uWaveA, uWaveB, 0.5 + 0.5 * sin(h * 8.0 + uTime * 0.6 + nz * 2.0));
        col = mix(col, wc * (0.45 + 0.75 * key), band * uRoll * (skin * 0.62 + (1.0 - skin) * 0.08));      // (the skin turns that colour: it does not light up)
        // a thought running along the body
        float p = exp(-pow((h - uPulseY) * 7.0, 2.0)) * uPulseA;
        vec3 pc = mix(uWaveB, uGlow, 0.45);
        col = mix(col, pc * 1.25, clamp(p * (skin * 0.85 + (1.0 - skin) * 0.45), 0.0, 1.0));
        col += pc * exp(-pow((h - uPulseY) * 18.0, 2.0)) * uPulseA * 0.3;      // (a thin line of light at its front, through the clothes too)
        // the glow inside the head
        col += uGlow * uThink * smoothstep(0.83, 0.97, h) * skin * (0.3 + 0.7 * (1.0 - fr)) * 0.45;
        col += uGlow * uWake * fr * 0.14 * skin;
        // the eyes: deep and glossy, a catchlight that is always there
        if (gloss > 0.5) {
          vec3 hv = normalize(v + normalize(vec3(-0.45, 0.65, 0.6)));
          float sp = pow(max(0.0, dot(n, hv)), 70.0), sp2 = pow(max(0.0, dot(n, normalize(v + vec3(0.5, -0.2, 0.4)))), 30.0);
          col = vC * (0.55 + 0.45 * key) + vec3(1.0) * sp * 1.7 + vec3(0.7, 0.75, 1.0) * sp2 * 0.25 + uRim * fr * 0.3 + mix(uWaveA, uWaveB, 0.5 + 0.5 * n.x) * fr * 0.22 + uGlow * uThink * 0.12;
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
    fog: false,
  });
}

// ---------------------------------------------------------------------------------------------------- geometry
// Everything is made where it stands in the figure's rest pose (its own frame: feet at y 0, facing +z), and weighted to
// the bones that move it, then merged into the one mesh.

// A tube standing upright at (x, z), rings from yTop down to yBot, radius r(y), an optional fold(θ, y) (a factor on r).
function tube(x, z, yTop, yBot, r, seg = 12, rows = 16, fold = null) {
  const pos = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const y = yTop + (yBot - yTop) * i / rows, rr = r(y);
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, f = fold ? fold(a, y) : 1; pos.push(x + Math.sin(a) * rr * f, y, z + Math.cos(a) * rr * f); }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// A surface of revolution through `prof` ([r, y], top to bottom, smoothed), between angles θ0..θ1, pushed out by `off`.
function revolve(prof, seg = 40, rows = 40, fold = null, θ0 = 0, θ1 = TAU, off = 0, y0 = Infinity, y1 = -Infinity, rMin = 0) {
  const curve = new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getSpacedPoints(rows).filter(p => p.y <= y0 + 1e-6 && p.y >= y1 - 1e-6 && p.x >= rMin);
  const pos = [], idx = [], R = pts.length - 1;
  for (let i = 0; i <= R; i++) {
    const { x: rr, y } = pts[i];
    for (let j = 0; j <= seg; j++) { const a = θ0 + (θ1 - θ0) * j / seg, f = fold ? fold(a, y) : 1, r = rr * f + off; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz)));

// Weights along a chain of bones down y: joints [[yStart, bone index], ...] from the top, blended over ±bw at each joint.
function chain(joints, bw) {
  return (x, y) => {
    for (let k = 1; k < joints.length; k++) {
      const [yj, bi] = joints[k], prev = joints[k - 1][1];
      if (y > yj + bw) return [prev, 1, 0, 0];
      if (y > yj - bw) { const w = ss(yj + bw, yj - bw, y); return [prev, 1 - w, bi, w]; }
    }
    return [joints[joints.length - 1][1], 1, 0, 0];
  };
}

class Rig {
  constructor() { this.bones = []; this.parts = []; }
  bone(name, parent, x, y, z) {
    const b = new THREE.Bone(); b.name = name; b.userData.rest = new THREE.Vector3(x, y, z);
    if (parent) { parent.add(b); b.position.set(x - parent.userData.rest.x, y - parent.userData.rest.y, z - parent.userData.rest.z); } else b.position.set(x, y, z);
    b.userData.i = this.bones.length; this.bones.push(b); return b;
  }
  /** o: { rgb | col(x, y, z, nx, ny, nz), bone | w(x, y, z), skin, gloss, lo } */
  add(geo, o) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, lo = o.lo ?? 0.62;
    const c = new Float32Array(n * 3), K = new Float32Array(n * 3), si = new Float32Array(n * 4), sw = new Float32Array(n * 4);
    const bi = o.bone ? o.bone.userData.i : 0;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ny = N.getY(i);
      const f = lo + (1 - lo) * clamp(0.6 + 0.4 * ny), rgb = o.col ? o.col(x, y, z, N.getX(i), ny, N.getZ(i)) : o.rgb;
      c[i * 3] = rgb[0] * f; c[i * 3 + 1] = rgb[1] * f; c[i * 3 + 2] = rgb[2] * f;
      K[i * 3] = typeof o.skin === 'function' ? o.skin(x, y, z) : o.skin ? 1 : 0; K[i * 3 + 1] = o.gloss ? 1 : 0; K[i * 3 + 2] = y;
      const w = o.w ? o.w(x, y, z) : [bi, 1, 0, 0];
      si[i * 4] = w[0]; sw[i * 4] = w[1]; si[i * 4 + 1] = w[2]; sw[i * 4 + 1] = w[3];
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(K, 3));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.parts.push(geo); return geo;
  }
}

// The head: a sphere worked into theirs. A tall cranium swept back, a narrow face to a small chin, cheekbones, sockets
// for the eyes, a soft ridge down the crown. Unit size: about 2.4 wide, 2.5 tall.
function headGeo(seg = 56) {
  const g = new THREE.SphereGeometry(1, seg, (seg * 0.8) | 0), P = g.attributes.position, v = new THREE.Vector3();
  const eyes = [new THREE.Vector3(-0.5, -0.04, 0.86).normalize(), new THREE.Vector3(0.5, -0.04, 0.86).normalize()];
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const n0 = v.clone();
    let { x, y, z } = v;
    // sockets (pushed in along the normal before anything else moves)
    for (const e of eyes) { const d = n0.distanceTo(e); const k = 0.15 * Math.exp(-((d / 0.33) ** 2)); x -= n0.x * k; y -= n0.y * k; z -= n0.z * k; }
    // the brow over them, a touch proud
    { const d = Math.hypot(Math.abs(n0.x) - 0.42, n0.y - 0.2, n0.z - 0.86); const k = 0.035 * Math.exp(-((d / 0.18) ** 2)); x += n0.x * k; y += n0.y * k; z += n0.z * k; }
    // the crown: taller, swept back
    if (y > 0) { const u = y; y *= 1 + 0.34 * u; z -= 0.3 * u * u * (0.6 - 0.4 * z); x *= 1 - 0.06 * u; }
    // the face: narrowing to a small chin, a little longer
    if (y < 0) { const u = -y; x *= 1 - 0.46 * Math.pow(u, 1.25); z *= 1 - 0.12 * u; y *= 1.12; z += 0.06 * u * u; }
    // cheekbones
    x *= 1 + 0.07 * Math.exp(-(((y + 0.18) / 0.2) ** 2)) * ss(0.2, 0.7, n0.z);
    // a soft ridge down the crown, back towards the crest
    if (n0.y > 0.1) { const k = 0.035 * Math.exp(-((n0.x / 0.09) ** 2)) * ss(0.1, 0.7, n0.y) * ss(0.4, -0.4, n0.z); y += k * 0.7; z -= k * 0.4; }
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
}

/** One visitor. `who`: 'elder' | 'young' | a VISITORS entry. opts.rim: the colour round their edges (the jar's green by default). */
export function buildVisitor(who = 'elder', opts = {}) {
  const V = typeof who === 'string' ? (VISITORS.find(q => q.id === who) || VISITORS[0]) : who;
  const s = V.h / 1.55, hs = V.head, skinC = V.skin, R = new Rig();
  const mat = visitorSkin(opts.rim, V.waveA || [1, 0.6, 0.2], V.waveB || [0.2, 0.85, 0.8]);
  const pale = mix(skinC, [0.86, 0.88, 0.95], 0.35), deep = mix(skinC, [0.12, 0.08, 0.22], 0.35);
  const skinCol = (x, y, z, nx, ny, nz) => mix(skinC, pale, 0.25 * clamp(nz) * ss(1.25 * s, 1.4 * s, y));      // (lighter where the face turns to you)

  // ---- the bones (rest: standing, arms hanging, legs straight; then posed every frame)
  const WAIST = (V.long ? 0.95 : 0.98) * s;
  const hips = R.bone('hips', null, 0, WAIST, 0);
  const spine = R.bone('spine', hips, 0, WAIST, 0);
  const skirt = R.bone('skirt', hips, 0, WAIST, 0);
  const neckB = R.bone('neck', spine, 0, 1.2 * s, 0);
  const HEADY = 1.31 * s;
  const headB = R.bone('head', neckB, 0, HEADY, 0.005 * s);
  const arms = [], e1s = [], e2s = [], hands = [], fingers = [], legs = [];
  const SH = 1.13 * s, L1 = 0.165 * s, L2 = 0.15 * s, L3 = 0.14 * s;
  for (const sd of [-1, 1]) {
    const x = sd * 0.15 * s;
    const a = R.bone('shoulder' + sd, spine, x, SH, 0), e1 = R.bone('elbow' + sd, a, x, SH - L1, 0), e2 = R.bone('elbow2' + sd, e1, x, SH - L1 - L2, 0);
    const h = R.bone('hand' + sd, e2, x, SH - L1 - L2 - L3, 0);
    arms.push(a); e1s.push(e1); e2s.push(e2); hands.push(h);
    const fs = [];
    for (let f = 0; f < 4; f++) {
      const fx = x + (f - 1.5) * 0.0135 * s, y0 = h.userData.rest.y - 0.052 * s;
      const f0 = R.bone(`f${sd}${f}a`, h, fx, y0, 0.002 * s), f1 = R.bone(`f${sd}${f}b`, f0, fx, y0 - 0.042 * s, 0.002 * s), f2 = R.bone(`f${sd}${f}c`, f1, fx, y0 - 0.078 * s, 0.002 * s);
      fs.push([f0, f1, f2]);
    }
    fingers.push(fs);
    const lx = sd * 0.062 * s;
    const hip = R.bone('hip' + sd, hips, lx, 0.62 * s, 0), knee = R.bone('knee' + sd, hip, lx, 0.44 * s, 0), ankle = R.bone('ankle' + sd, knee, lx, 0.25 * s, 0), toe = R.bone('toe' + sd, ankle, lx, 0.075 * s, 0.004 * s);
    legs.push({ hip, knee, ankle, toe });
  }
  const I = b => b.userData.i;

  // ---- the head
  const hr = 0.123 * s * hs, HC = new THREE.Vector3(0, HEADY + 0.112 * s * hs, 0.012 * s);
  R.add(at(headGeo(), HC.x, HC.y, HC.z, 0, 0, 0, hr, hr * 1.02, hr * 0.98), { col: (x, y, z, nx, ny, nz) => mix(skinC, pale, 0.3 * clamp(nz) * ss(HC.y + 0.04 * s, HC.y - 0.06 * s, y)), bone: headB, skin: 1, lo: 0.7 });
  const top = HC.y + hr * 1.02 * 1.34;      // (the crown: the height the colour waves are measured against)
  // the eyes: large almonds in the sockets, tilted up at the outer corner, a lens over a dark iris; an inner lid folded
  // at each inner corner that sweeps across to blink
  const eyes = [], lids = [], er = 0.05 * s * hs * Math.sqrt(V.eye);
  for (const sd of [-1, 1]) {
    const dir = new THREE.Vector3(sd * 0.5, -0.04, 0.86).normalize();
    const c = HC.clone().add(new THREE.Vector3(dir.x * hr * 0.76, dir.y * hr * 1.02 * 0.8, dir.z * hr * 0.98 * 0.74));
    const yaw = Math.atan2(dir.x, dir.z), roll = -sd * 0.58;
    const eb = R.bone('eye' + sd, headB, c.x, c.y, c.z); eyes.push(eb);
    // the eye's face: near black, a ring of deep violet round a darker pupil a little towards the nose (they look at you)
    const toLocal = new THREE.Matrix4().compose(c, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, roll, 'YXZ')), new THREE.Vector3(er * 1.2, er * 0.82, er * 0.5)).invert(), q = new THREE.Vector3();
    const iris = (x, y, z) => { q.set(x, y, z).applyMatrix4(toLocal); const r = Math.hypot(q.x + sd * 0.12, q.y * 0.9); if (q.z < 0.2) return [0.02, 0.015, 0.04];
      return mix(mix([0.025, 0.02, 0.06], [0.2, 0.12, 0.42], ss(0.22, 0.38, r) * ss(0.62, 0.44, r)), [0.004, 0.004, 0.012], ss(0.24, 0.16, r)); };
    R.add(at(ball(1, 26, 18), c.x, c.y, c.z, 0, yaw, roll, er * 1.2, er * 0.82, er * 0.5), { col: iris, bone: eb, gloss: 1, lo: 1 });
    // a soft fold of lid over the top of it
    R.add(at(new THREE.TorusGeometry(1, 0.07, 6, 24, Math.PI), c.x, c.y + er * 0.04, c.z, -0.25, yaw, roll, er * 1.33, er * 0.88, er * 0.6), { rgb: mix(skinC, deep, 0.12), bone: eb, skin: 1 });
    // the inner lid: a pearly shell over the front of the eye, pivoting at the inner corner
    const inner = new THREE.Vector3(-sd * er * 1.25, 0, 0).applyEuler(new THREE.Euler(0, yaw, roll, 'YXZ')).add(c);
    const lb = R.bone('lid' + sd, eb, inner.x, inner.y, inner.z); lids.push(lb);
    R.add(at(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI), c.x, c.y, c.z, 0, yaw, roll, er * 1.35, er * 0.83, er * 0.56), { rgb: mix(pale, [0.75, 0.8, 0.95], 0.4), bone: lb, gloss: 1, lo: 0.9 });
  }
  // a small mouth, smiling
  R.add(at(new THREE.TorusGeometry(0.0145 * s * hs, 0.0026 * s, 5, 14, Math.PI), HC.x, HC.y - 0.76 * hr, HC.z + 0.74 * hr, 0.62, 0, Math.PI), { rgb: [0.2, 0.1, 0.24], bone: headB });
  // the crest: soft fins down the back of the crown
  for (let i = 0; i < V.crest; i++) {
    const a = 0.55 + i * 0.42, y = HC.y + Math.cos(a) * hr * 1.3, z = HC.z - Math.sin(a) * hr * 1.25;
    R.add(at(ball(1, 14, 10), 0, y, z, -0.4 + a, 0, 0, 0.011 * s, (0.062 - i * 0.012) * s * hs, (0.046 - i * 0.008) * s * hs), { rgb: mix(skinC, [0.6, 0.4, 0.9], 0.45), bone: headB, skin: 1 });
  }
  if (V.beret) {      // a red beret, pulled to one side, its stalk
    R.add(at(ball(1, 22, 12), -0.03 * s, HC.y + hr * 1.12, HC.z - 0.012 * s, 0.1, 0, 0.26, hr * 1.02, hr * 0.33, hr * 1.04), { rgb: V.beret, bone: headB });
    R.add(at(new THREE.TorusGeometry(hr * 0.82, 0.006 * s, 6, 30).rotateX(Math.PI / 2), -0.024 * s, HC.y + hr * 1.02, HC.z - 0.01 * s, 0.1, 0, 0.26), { rgb: mix(V.beret, [0, 0, 0], 0.35), bone: headB });
    R.add(at(new THREE.CylinderGeometry(0.004 * s, 0.006 * s, 0.026 * s, 6), -0.06 * s, HC.y + hr * 1.45, HC.z - 0.012 * s, 0.1, 0, 0.26), { rgb: V.beret, bone: headB });
  }

  // ---- the neck: slender, a little long; it reaches when they are interested
  R.add(tube(0, 0.004 * s, 1.17 * s, HEADY + 0.06 * s, y => (0.023 + 0.006 * ss(1.26 * s, 1.17 * s, y)) * s, 14, 14), { col: skinCol, w: chain([[2, I(spine)], [1.22 * s, I(neckB)], [HEADY + 0.01 * s, I(headB)]], 0.03 * s), skin: 1 });

  // ---- the robe (elder) or smock (young), with folds that deepen to the hem
  const prof = V.long
    ? [[0, 1.215], [0.048, 1.205], [0.1, 1.185], [0.142, 1.16], [0.156, 1.12], [0.142, 1.05], [0.128, 0.97], [0.134, 0.9], [0.15, 0.74], [0.166, 0.56], [0.176, 0.4], [0.18, 0.345], [0.12, 0.35], [0, 0.36]]
    : [[0, 1.21], [0.048, 1.2], [0.1, 1.18], [0.14, 1.155], [0.152, 1.11], [0.138, 1.04], [0.128, 0.97], [0.134, 0.9], [0.146, 0.76], [0.156, 0.62], [0.16, 0.565], [0.11, 0.57], [0, 0.58]];
  const P = prof.map(([r, y]) => [r * s, y * s]), HEM = (V.long ? 0.345 : 0.565) * s;
  const fold = (a, y) => {
    const k = ss(WAIST, HEM, y), w = 0.012 + (V.long ? 0.09 : 0.05) * k;
    let f = 1 + w * (0.55 * Math.sin(7 * a + 0.9) + 0.3 * Math.sin(12 * a + 2.1) + 0.16 * Math.sin(19 * a + 0.3));
    if (!V.long) f += 0.006 * Math.sin(64 * a) * ss(0.6 * s, 0.62 * s, y) * ss(1.12 * s, 1.08 * s, y);      // (knitted ribs)
    if (V.long && Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) + 0.04) < 0.05 && y < 1.15 * s) f += 0.035;      // (the front's overlap)
    return f;
  };
  const robeW = (x, y) => { const w = ss(WAIST + 0.05 * s, WAIST - 0.07 * s, y); return [I(spine), 1 - w, I(skirt), w]; };
  const dabs = V.paint || [];
  const robeCol = (x, y, z) => {
    let c = V.coat;
    const a = Math.atan2(x, z);
    if (!V.long) { for (const b of [0.68, 0.82, 0.96]) if (Math.abs(y - b * s) < 0.011 * s) c = V.trim; }
    if (!V.long && dabs.length && y < 1.06 * s) {      // (dabs of paint, here and there)
      const U = a * 6, Vv = y / s * 22, cu = Math.floor(U), cv = Math.floor(Vv);
      for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) {
        const iu = cu + du, iv = cv + dv; if (hash(iu, iv) < 0.82) continue;
        const ox = iu + 0.2 + 0.6 * hash(iv, iu), oy = iv + 0.2 + 0.6 * hash(iu + 7, iv), rr = 0.18 + 0.2 * hash(iu, iv + 3);
        if (Math.hypot((U - ox) * 1.3, Vv - oy) < rr) c = mix(c, dabs[Math.floor(hash(iv + 1, iu) * dabs.length)], 0.85);
      }
    }
    return mix(c, [0, 0, 0], 0.18 * ss(0.4, 1, Math.cos(a - Math.PI)));      // (the back in its own shade)
  };
  R.add(revolve(P, 72, 56, fold), { col: robeCol, w: robeW });
  if (V.long) {
    // the gold edge down the front, the hem's band, the standing collar with its gold lip, buttons of knotted cord
    R.add(revolve(P, 3, 160, fold, -0.032, 0.006, 0.0035 * s, 1.13 * s, HEM, 0.12 * s), { rgb: V.trim, w: robeW });
    R.add(revolve(P, 72, 600, fold, 0, TAU, 0.003 * s, HEM + 0.03 * s, HEM, 0.14 * s), { rgb: V.trim, w: robeW });
    R.add(tube(0, 0.002 * s, 1.245 * s, 1.165 * s, y => (0.052 + 0.02 * ss(1.17 * s, 1.245 * s, y)) * s, 30, 6), { rgb: V.coat, bone: spine });
    R.add(at(new THREE.TorusGeometry(0.073 * s, 0.004 * s, 6, 34).rotateX(Math.PI / 2), 0, 1.245 * s, 0.002 * s), { rgb: V.trim, bone: spine });
  } else {
    R.add(revolve(P, 72, 600, fold, 0, TAU, 0.003 * s, HEM + 0.022 * s, HEM, 0.13 * s), { rgb: V.trim, w: robeW });      // (the smock's ribbed hem)
    R.add(tube(0, 0.002 * s, 1.215 * s, 1.17 * s, () => 0.05 * s, 26, 3), { rgb: V.trim, bone: spine });      // (its neckband)
  }
  // the scarf round the neck
  {
    const sc = (x, y, z) => { if (!V.scarf2) return V.scarf; return Math.floor((Math.atan2(x, z) + 7) * 2.5 + y * 120) % 2 ? V.scarf : V.scarf2; };
    R.add(at(new THREE.TorusGeometry(0.07 * s, 0.026 * s, 10, 28).rotateX(Math.PI / 2), 0, 1.192 * s, 0.006 * s, -0.12), { col: sc, bone: spine });
    // its ends: long down the front (and over the shoulder, the elder's), a fringe
    const ribbon = (x0, y0, z0, len, wid, lean, side, back = false) => {
      const g = new THREE.BoxGeometry(wid, len, 0.012 * s, 1, 14, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = (len / 2 - y) / len; p.setZ(i, p.getZ(i) + 0.012 * s * Math.sin(u * 6.5) + (back ? -1 : 1) * 0.04 * s * u * u); p.setX(i, p.getX(i) + side * 0.01 * s * u); }
      g.computeVertexNormals(); at(g, x0, y0 - len / 2, z0, lean, back ? Math.PI : 0, side * 0.06);
      const stripe = (x, y) => V.scarf2 && Math.floor((y0 - y) / (0.045 * s)) % 2 ? V.scarf2 : V.scarf;
      R.add(g, { col: stripe, bone: spine });
      for (let k = 0; k < 5; k++) R.add(at(new THREE.CylinderGeometry(0.0022 * s, 0.0015 * s, 0.035 * s, 4), x0 + (k - 2) * wid / 5 + side * 0.01 * s, y0 - len - 0.016 * s, z0 + (back ? -1 : 1) * 0.045 * s, lean), { rgb: V.long ? V.trim : V.scarf2 || V.scarf, bone: spine });
    };
    if (V.long) { ribbon(0.05 * s, 1.17 * s, 0.13 * s, 0.38 * s, 0.056 * s, 0.05, 1); ribbon(-0.08 * s, 1.2 * s, -0.09 * s, 0.34 * s, 0.05 * s, -0.12, -1, true); }
    else ribbon(0.055 * s, 1.16 * s, 0.125 * s, 0.22 * s, 0.05 * s, 0.08, 1);
  }
  if (V.long) {      // the pendant: a gold ring on two thin cords, a stone in it that holds a little light
    R.add(at(new THREE.TorusGeometry(0.021 * s, 0.0042 * s, 8, 26), 0, 0.99 * s, 0.142 * s, -0.12), { rgb: V.trim, bone: spine, lo: 0.85 });
    R.add(at(ball(0.0125 * s, 14, 10), 0, 0.99 * s, 0.142 * s, 0, 0, 0, 1, 1, 0.6), { rgb: [1.6, 1.15, 0.5], bone: spine, gloss: 1, lo: 1 });
    for (const sd of [-1, 1]) R.add(at(new THREE.CylinderGeometry(0.0018 * s, 0.0018 * s, 0.2 * s, 4), sd * 0.033 * s, 1.09 * s, 0.152 * s, -0.16, 0, -sd * 0.3), { rgb: V.trim, bone: spine });
  }

  // ---- the arms: a sleeve down three bones (two elbows), a cuff, a slender wrist, a palm, four fingers of three joints
  arms.forEach((a, k) => {
    const sd = k ? 1 : -1, x = a.userData.rest.x, e1 = e1s[k], e2 = e2s[k], h = hands[k];
    const W = chain([[9, I(a)], [e1.userData.rest.y, I(e1)], [e2.userData.rest.y, I(e2)]], 0.03 * s);
    const sleeveR = V.long ? y => (0.034 + 0.02 * ss(SH - 0.2 * s, h.userData.rest.y, y)) * s : y => (0.034 - 0.004 * ss(SH, h.userData.rest.y, y)) * s;
    const sfold = (q, y) => 1 + 0.05 * Math.sin(5 * q + y * 40) * ss(SH, h.userData.rest.y, y);
    R.add(tube(x, 0, SH + 0.025 * s, h.userData.rest.y + 0.012 * s, sleeveR, 16, 28, sfold), { rgb: V.coat, w: W });
    R.add(at(ball(0.036 * s, 16, 12), x * 0.96, SH - 0.006 * s, 0, 0, 0, 0, 1, 0.9, 1), { rgb: V.coat, w: () => [I(spine), 0.45, I(a), 0.55] });      // (the shoulder)
    R.add(at(new THREE.TorusGeometry(sleeveR(h.userData.rest.y + 0.012 * s) * 0.97, 0.0045 * s, 6, 24).rotateX(Math.PI / 2), x, h.userData.rest.y + 0.016 * s, 0), { rgb: V.trim, bone: e2 });      // (the cuff)
    R.add(tube(x, 0, h.userData.rest.y + 0.03 * s, h.userData.rest.y - 0.02 * s, y => 0.0155 * s, 12, 6), { col: skinCol, w: chain([[9, I(e2)], [h.userData.rest.y + 0.002 * s, I(h)]], 0.012 * s), skin: 1 });
    R.add(at(ball(1, 16, 12), x, h.userData.rest.y - 0.03 * s, 0.002 * s, 0, 0, 0, 0.029 * s, 0.036 * s, 0.013 * s), { col: skinCol, bone: h, skin: 1, lo: 0.75 });
    fingers[k].forEach((f, j) => {
      const [f0, f1, f2] = f, fx = f0.userData.rest.x, y0 = f0.userData.rest.y + 0.012 * s, len = (j === 0 || j === 3 ? 0.098 : 0.112) * s;
      const tip = y0 - len, stain = dabs.length ? dabs[(j + k) % dabs.length] : skinC;
      const fc = (x, y, z) => y < tip + 0.016 * s ? mix(skinC, stain, 0.85) : mix(skinC, deep, 0.25 * Math.exp(-(((y - f1.userData.rest.y) / (0.004 * s)) ** 2)) + 0.25 * Math.exp(-(((y - f2.userData.rest.y) / (0.004 * s)) ** 2)));
      R.add(tube(fx, 0.002 * s, y0, tip, y => (0.0058 - 0.0022 * ss(y0, tip, y)) * s * (1 + 0.14 * Math.exp(-(((y - f1.userData.rest.y) / (0.005 * s)) ** 2)) + 0.12 * Math.exp(-(((y - f2.userData.rest.y) / (0.005 * s)) ** 2))), 8, 18),
        { col: fc, w: chain([[9, I(f0)], [f1.userData.rest.y, I(f1)], [f2.userData.rest.y, I(f2)]], 0.006 * s), skin: 1, lo: 0.75 });
      R.add(at(ball(0.0037 * s, 8, 6), fx, tip, 0.002 * s), { rgb: stain, bone: f2, lo: 0.8 });
    });
  });

  // ---- the legs: a heron's, bare (the young one's in leggings), the joints a little knobbly, scaled below the knee;
  // long feet of three toes and one behind
  legs.forEach(({ hip, knee, ankle, toe }, k) => {
    const x = hip.userData.rest.x, yA = ankle.userData.rest.y, yK = knee.userData.rest.y, yT = toe.userData.rest.y;
    const legCol = (px, y) => {
      if (!V.long && y > yA + 0.02 * s) return mix(V.trouser, V.trim, Math.floor(y / (0.03 * s)) % 2 ? 0 : 0.1);
      return mix(skinC, deep, y < yK ? 0.22 * (0.5 + 0.5 * Math.sin(y / s * 260)) : 0);
    };
    const knob = (y, yj, a) => a * Math.exp(-(((y - yj) / (0.014 * s)) ** 2));
    R.add(tube(x, 0, 0.66 * s, yT, y => (0.012 + 0.016 * ss(yK, 0.66 * s, y) + 0.003 * ss(yT, yA, y) + knob(y, yK, 0.005) + knob(y, yA, 0.006)) * s, 12, 40),
      { col: legCol, w: chain([[9, I(hip)], [yK, I(knee)], [yA, I(ankle)], [yT + 0.004 * s, I(toe)]], 0.018 * s), skin: V.long ? 1 : (x2, y) => (y > yA + 0.02 * s ? 0 : 1) });
    R.add(at(ball(0.0145 * s, 12, 8), x, yT, 0.002 * s), { col: legCol, w: () => [I(ankle), 0.5, I(toe), 0.5], skin: 1 });
    for (const [ang, L] of [[-0.48, 0.07], [0, 0.085], [0.48, 0.07], [Math.PI, 0.035]]) {
      const g = new THREE.CylinderGeometry(0.0055 * s, 0.0022 * s, L * s, 7, 6); g.translate(0, -L * s / 2, 0); g.rotateX(-Math.PI / 2 + 0.25); g.rotateY(ang);
      R.add(at(g, x, yT, 0.002 * s), { col: (px, y, z) => mix(skinC, deep, 0.3), bone: toe, skin: 1 });
    }
  });

  // ---- one mesh of it all, on its skeleton
  for (const p of R.parts) { const K = p.attributes.aK; for (let i = 0; i < K.count; i++) K.setZ(i, K.getZ(i) / top); }
  const geo = mergeGeometries(R.parts); for (const p of R.parts) p.dispose();
  const g = new THREE.Group(); g.name = 'visitor: ' + V.id;
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.name = 'visitor body'; g.add(mesh);
  mesh.add(hips); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(R.bones));
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8 * s, 0), 1.1 * s);      // (posed and floating, never further than this)
  mesh.computeBoundingSphere = () => mesh.boundingSphere;
  const restY = { hips: hips.position.y, head: headB.position.y };

  // ---- the glows: the spot at the brow (and its halo), and the ripple of a thought leaving or arriving
  const browMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.18, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });      // (as browMat, so the one shader serves both: warmed with the brow, though the ring is hidden then)
  const bd = new THREE.Vector3(0, 0.5, 0.86).normalize(), bp = new THREE.Vector3(HC.x, HC.y + bd.y * hr * 1.3, HC.z + bd.z * hr * 0.95).sub(headB.userData.rest);
  const brow = new THREE.Mesh(ball(0.008 * s * hs, 10, 8), browMat); brow.position.copy(bp); brow.scale.z = 0.5; headB.add(brow);
  const halo = new THREE.Mesh(ball(0.017 * s * hs, 12, 8), browMat); halo.position.copy(bp).add(new THREE.Vector3(0, 0, -0.004 * s)); halo.scale.set(1, 1, 0.3); headB.add(halo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.008, 6, 64).rotateX(Math.PI / 2), ringMat); ring.position.set(0, HC.y - WAIST + 0.06 * s, 0); ring.visible = false; spine.add(ring);
  const mats = [mat, browMat, ringMat];

  // ---- how it moves
  let yaw = 0, pitch = 0, tilt = 0, glance = { t: 0, y: 0, p: 0, r: 0 }, glide = 0, roll = 0, stretch = 0, clock = Math.random() * 20;
  let blinkAt = 1 + Math.random() * 3, blinkLen = 0.36, last = null;
  const _w = new THREE.Vector3();
  const me = {
    id: V.id, spec: V, g, mesh, body: spine, head: headB, neck: neckB, eyes, lids, arms, hands, fingers, legs, brow, mats, mat, eyeMat: mat, link: null,
    /** st: see the top of the file. dt for the easing. */
    live(t, st = {}, dt = 1 / 60) {
      dt = Math.min(0.1, Math.max(0, dt || 0));
      const w = clamp(st.wake || 0), th = clamp(st.think || 0), re = clamp(st.reach || 0), pa = clamp(st.paint || 0), calm = !!st.calm;
      const free = st.free == null ? w : clamp(st.free);
      clock += dt * (calm ? 0.5 : 1);
      // carried along? (the legs trail) Measured in what holds the figure, so a moving ship's cabin doesn't count
      _w.copy(g.position);
      let sp = 0; if (last && dt > 0) { const d = _w.distanceTo(last); if (d < 1) sp = d / dt; } last = (last || new THREE.Vector3()).copy(_w);
      const gl = Math.max(clamp(st.glide || 0), clamp((sp - 0.08) / 0.6));
      glide += (gl - glide) * Math.min(1, dt * 3);
      // ---- hovering: a hand's breadth up, a slow bob, the body swaying against it
      const bobA = (calm ? 0.005 : 0.012) * s;
      hips.position.y = restY.hips + 0.075 * s + Math.sin(t * 1.9) * bobA;
      const br = Math.sin(t * 1.25) * 0.5 + 0.5;
      spine.scale.set(1 + br * 0.012, 1 + br * 0.006, 1 + br * 0.015);
      spine.rotation.set((1 - w) * 0.07 + (st.lean || 0) + glide * 0.1, yaw * 0.12, Math.sin(t * 0.43) * 0.025 * (1 - w * 0.6), 'YXZ');
      skirt.rotation.set(glide * 0.16 + Math.sin(t * 1.9 - 0.9) * (calm ? 0.006 : 0.018), 0, Math.sin(t * 0.43 - 0.6) * 0.02, 'YXZ');
      // ---- the telepathy: a thought runs up the one, leaves its head, reaches the other's, runs down it
      let pulseY = -1, pulseA = 0, ringK = 0, ringS = 0, recv = 0, sendBoost = 0;
      const L = me.link;
      if (L) {
        if (L.lead === me) { L.clock += dt; if (L.clock > L.at + 4.4) { L.at = L.clock + (calm ? 12 : 8) + Math.random() * 7; L.from = 1 - L.from; } }
        const p = L.clock - L.at, sender = L.figs[L.from] === me;
        if (p > 0 && p < 4.4) {
          if (sender) {
            if (p < 1.4) { pulseY = -0.1 + 1.15 * (p / 1.4); pulseA = Math.sin(Math.PI * clamp(p / 1.4)) * 0.9; }
            if (p > 1.1 && p < 2.6) { const u = (p - 1.1) / 1.5; ringS = 0.1 + 0.75 * u; ringK = Math.sin(Math.PI * u) * 0.7; }
            sendBoost = Math.exp(-(((p - 1.3) / 0.5) ** 2));
          } else {
            if (p > 1.8 && p < 3.1) { const u = (p - 1.8) / 1.3; ringS = 0.85 - 0.75 * u; ringK = Math.sin(Math.PI * u) * 0.6; }
            if (p > 2.8 && p < 4.2) { const u = (p - 2.8) / 1.4; pulseY = 1.05 - 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; }
            recv = ss(1.6, 2.4, p) * ss(4.4, 3.6, p);
          }
        }
      }
      if (st.send != null) { const u = clamp(st.send); pulseY = -0.1 + 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; ringS = 0.1 + 0.75 * u; ringK = Math.sin(Math.PI * u) * 0.7; sendBoost = Math.sin(Math.PI * u); }
      if (st.recv != null) { const u = clamp(st.recv); pulseY = 1.05 - 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; ringS = 0.85 - 0.75 * u; ringK = Math.sin(Math.PI * u) * 0.6; recv = Math.sin(Math.PI * u); }
      ring.visible = ringK > 0.01; if (ring.visible) { ring.scale.setScalar(ringS * s); ringMat.color.setRGB(0.35 * ringK, 0.3 * ringK, 0.75 * ringK); }
      // ---- the bird's head: still, then a quick glance; cocked to one side; the neck reaching when interested
      const looking = !!(st.lookYaw || st.lookPitch);
      glance.t -= dt;
      if (glance.t <= 0) {
        glance.t = (calm ? 3 : 1.1) + Math.random() * (calm ? 3 : 2.6);
        const big = Math.random() < 0.3;
        glance.y = (Math.random() - 0.5) * (looking ? 0.35 : big ? 2.0 : 0.9);
        glance.p = (Math.random() - 0.5) * 0.25;
        glance.r = Math.random() < 0.55 ? (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.2) : 0;
      }
      const wan = 0.35 + 0.65 * w;
      const ty = clamp((st.lookYaw || 0) * w + glance.y * wan * (calm ? 0.5 : 1), -1.75, 1.75);
      const tp = clamp((st.lookPitch || 0) * w + (1 - w) * 0.32 + glance.p * wan, -0.8, 0.75);
      const tr = (st.tilt || 0) + glance.r * wan * (calm ? 0.6 : 1) + recv * 0.28;
      const k = 1 - Math.exp(-dt * (calm ? 2.2 : 7.5));
      yaw += (ty - yaw) * k; pitch += (tp - pitch) * k; tilt += (tr - tilt) * k;
      neckB.rotation.set(pitch * 0.35, yaw * 0.42, tilt * 0.25, 'YXZ');
      headB.rotation.set(pitch * 0.65, yaw * 0.58, tilt * 0.75 + Math.sin(t * 0.29) * 0.03, 'YXZ');
      stretch += ((looking ? 0.7 * w : 0) + th * 0.35 + recv * 0.5 - stretch) * Math.min(1, dt * 2.5);
      headB.position.y = restY.head + stretch * 0.03 * s;
      // ---- the eyes: half shut adrift, open alert; the blink an inner lid sweeping across from the inner corner
      if (t > blinkAt + blinkLen) { blinkAt = t + 2 + Math.random() * 3.6; blinkLen = Math.random() < 0.2 ? 0.7 : 0.36; }
      let lid = 0.001;
      if (t > blinkAt && t < blinkAt + blinkLen) { const u = (t - blinkAt) / blinkLen; lid = blinkLen > 0.5 ? Math.max(Math.sin(Math.PI * clamp(u * 2)), Math.sin(Math.PI * clamp(u * 2 - 1))) : Math.sin(Math.PI * u); lid = 0.001 + 0.999 * lid; }
      const open = 0.62 + 0.38 * w;
      eyes.forEach(e => e.scale.set(1, open, 1));
      lids.forEach(l => l.scale.set(lid, lid > 0.02 ? 1 : 0.001, lid > 0.02 ? 1 : 0.001));      // (folded away into the inner corner between blinks)
      // ---- the colour: bands rolling when they feel something, the thought's pulse, the glow inside the head
      roll += (clamp(st.love == null ? th * 1.1 + pa * 0.9 + sendBoost * 0.3 + recv * 0.4 : st.love) * (calm ? 0.6 : 1) - roll) * Math.min(1, dt * 1.5);
      const U = mat.uniforms;
      U.uTime.value = clock; U.uRoll.value = roll; U.uPulseY.value = pulseY; U.uPulseA.value = pulseA * (calm ? 0.7 : 1); U.uWake.value = th;
      const glowSp = calm ? 0.6 : 0.7 + 1.0 * free;
      const glow = (th * (0.75 + 0.25 * Math.sin(t * glowSp)) + sendBoost * 0.6 + recv * 0.3) * (0.3 + 0.7 * free);
      U.uThink.value = glow;
      browMat.color.setRGB(0.5 * (0.06 + glow), 0.42 * (0.06 + glow), 0.9 * (0.06 + glow));
      halo.scale.set(1 + glow * 0.5, 1 + glow * 0.5, 0.3);
      // ---- the arms: hanging in a soft S, a slow wave down them; the right up flat (to the glass) or cupped (a mouse);
      // painting, conducting: the left leads in a wave from the shoulder out, the right follows
      const ca = calm ? 0.5 : 1, sw = t * 0.9;
      // poses as numbers: shoulder (x forward/back, z out), the two elbows, the hand (x, and a turn y)
      const hang = (k2, ph) => ({ ax: -0.06 + Math.sin(sw + ph) * 0.035 * ca, az: (k2 ? 1 : -1) * (0.08 + glide * 0.12), e1: -0.16 + Math.sin(sw + ph - 0.7) * 0.05 * ca + glide * 0.1,
        e2: -0.22 + Math.sin(sw + ph - 1.4) * 0.06 * ca + glide * 0.15, hx: -0.12 + Math.sin(sw + ph - 2.1) * 0.06 * ca, hy: 0 });
      const conduct = (k2, ph) => { const c = t * (calm ? 0.8 : 1.35) + ph; return { ax: -0.95 - 0.22 * Math.sin(c) * ca, az: (k2 ? 1 : -1) * (0.1 + 0.35 * (0.5 + 0.5 * Math.sin(c * 0.6))),
        e1: -0.3 - 0.25 * Math.sin(c - 0.8) * ca, e2: -0.35 - 0.3 * Math.sin(c - 1.6) * ca, hx: -0.25 - 0.35 * Math.sin(c - 2.4) * ca, hy: 0.3 * Math.sin(c - 2.0) * ca }; };
      const blend = (a, b, u) => { const o = {}; for (const q in a) o[q] = a[q] + (b[q] - a[q]) * u; return o; };
      const apply = (k2, p) => { arms[k2].rotation.set(p.ax, 0, p.az, 'XYZ'); e1s[k2].rotation.set(p.e1, 0, 0); e2s[k2].rotation.set(p.e2, 0, 0); hands[k2].rotation.set(p.hx, p.hy, 0); };
      // left: conducting, or hanging
      apply(0, pa > 0.001 ? blend(hang(0, 0), conduct(0, 0), pa) : hang(0, 0));
      // right: to the glass (or cupped, holding), conducting a little behind the left, or hanging
      if (re > 0.001) {
        const cup = Math.sin(Math.PI * clamp(re / 0.84));
        apply(1, blend(hang(1, 1.1), { ax: -1.25, az: 0, e1: -0.18 - 0.1 * cup / Math.max(re, 0.2), e2: -0.25 - 0.25 * cup / Math.max(re, 0.2), hx: -0.9 + 0.2 * cup / Math.max(re, 0.2), hy: 0 }, re));
      } else apply(1, pa > 0.001 ? blend(hang(1, 1.1), conduct(1, -1.1), pa * 0.55) : hang(1, 1.1));
      // the fingers: rippling one after another, an anemone in a slow current (quick when painting); spread, flat to
      // the glass, cupped round a mouse
      fingers.forEach((fs, hk) => {
        const paint = hk === 0 ? pa : pa * 0.55 * (1 - re), flat = hk === 1 ? re : 0, cup = hk === 1 ? Math.sin(Math.PI * clamp(re / 0.84)) * (1 - ss(0.75, 1, re)) : 0;
        const spd = (1.3 + 3.2 * paint) * (calm ? 0.5 : 1), amp = (0.09 + 0.26 * paint) * (calm ? 0.5 : 1) * (1 - flat * 0.7);
        const spread = 1 + paint * 0.9 + flat * 0.7;
        fs.forEach((seg, f) => {
          seg[0].rotation.set(-0.12 - cup * 0.5 + flat * 0.1 + amp * Math.sin(t * spd - f * 0.9), 0, (f - 1.5) * 0.12 * spread);      // (fanned: the outer fingers out)
          seg[1].rotation.set(-0.14 - cup * 0.55 + flat * 0.12 + amp * Math.sin(t * spd - f * 0.9 - 0.7), 0, 0);
          seg[2].rotation.set(-0.12 - cup * 0.45 + flat * 0.1 + amp * Math.sin(t * spd - f * 0.9 - 1.4), 0, 0);
        });
      });
      // the legs: dangling as they float, treading slowly; carried along, folded back and trailing
      legs.forEach((l, lk) => {
        const ph = lk ? Math.PI : 0, tr2 = Math.sin(t * 0.8 + ph) * 0.06 * ca;
        l.hip.rotation.set(-0.22 + tr2 + glide * 0.6, 0, (lk ? 1 : -1) * 0.03, 'XYZ');
        l.knee.rotation.set(0.5 - tr2 * 0.5 + glide * 0.55, 0, 0);
        l.ankle.rotation.set(-0.62 + tr2 * 0.6 + glide * 0.5, 0, 0);
        l.toe.rotation.set(0.75 + Math.sin(t * 0.8 + ph - 0.8) * 0.08 * ca + glide * 0.35, 0, 0);
      });
    },
    dispose() { if (me.link) { const L = me.link; L.figs.forEach(f => { if (f !== me) f.link = null; }); me.link = null; } g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); mesh.skeleton.dispose(); for (const m of mats) m.dispose(); },
  };
  me.live(0, {}, 0);
  return me;
}

/** The two in touch: now and then a thought passes from the one to the other (each `live` plays its part; it does not
 * matter how far apart they are, or that there are walls between). */
export function linkVisitors(a, b) {
  if (!a || !b) return null;
  const L = { figs: [a, b], lead: a, clock: 0, at: 4 + Math.random() * 4, from: Math.random() < 0.5 ? 0 : 1 };
  a.link = L; b.link = L; return L;
}

// Stand a built visitor on a spot {x, y, z, yaw} (e.g. one of cabinlayout.js guestSpots().aliens), optionally into a parent.
// yaw turns the figure about y; at yaw 0 it faces +z.
export function placeVisitor(v, spot, parent) {
  v.g.position.set(spot.x || 0, spot.y || 0, spot.z || 0); v.g.rotation.set(0, spot.yaw || 0, 0);
  if (parent) parent.add(v.g);
  return v;
}

// Both visitors at once, elder first, in touch: buildPair(guestSpots().aliens, cabinGroup). Spots are optional.
export function buildPair(spots = [], parent, opts = {}) {
  const two = VISITORS.map((sp, i) => { const v = buildVisitor(sp.id, opts); if (spots[i]) placeVisitor(v, spots[i], parent); else if (parent) parent.add(v.g); return v; });
  linkVisitors(two[0], two[1]);
  return two;
}
