// The visitors: the two who came in the craft. Art lovers, and telepathic (their dreaming is what wakes the pictures);
// they look at a work and copy it, and never take one. The Director has them in two glass cylinders on Sub-level 9
// (src/specimens.js), and at the end the mice break the glass and they ride home with you.
//
// One people, two of them, easy to tell apart:
//   elder   tall and slow, lavender-grey, a long teal coat with a gold scarf, three fins of crest: dressed for an opening
//   young   smaller, silver-blue, bigger eyes, a violet jumper, a red beret, a striped scarf, two little fins
// Big almond eyes, a small kind mouth, long three-fingered hands, and at the brow a spot that glows when they think.
//
//   import { buildVisitor, VISITORS, visitorSkin } from './visitor.js';
//   const v = buildVisitor('elder');                  // or 'young', or a VISITORS entry
//   scene.add(v.g);                                   // feet at y 0, facing +z, about 1.55 m (young 1.36 m) tall
//   v.live(t, { wake, think, reach, paint, lookYaw, lookPitch, rim });   // every frame (all optional, 0 to 1; angles in radians)
//     wake   0 adrift (head bowed, eyes half shut) .. 1 alert          think  the brow's glow
//     reach  the right hand up flat, as on the glass                    paint  the left hand up and its fingers working
//     lookYaw / lookPitch  the head's turn and nod (clamped), the body following a little
//   v.mats (the materials, for G.warm), v.brow (the glowing spot: its world position is where a thought starts).
// Unlit: everything is its own colour (a key from above, a rim of the colour round it: green in a jar, pass rim otherwise),
// so it needs no light in the scene.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const VISITORS = [
  { id: 'elder', name: 'The elder', h: 1.55, skin: [0.47, 0.43, 0.64], coat: [0.06, 0.27, 0.31], trouser: [0.07, 0.08, 0.12], trim: [0.86, 0.66, 0.22], scarf: [0.78, 0.46, 0.14], shoe: [0.12, 0.08, 0.06], crest: 3, head: 1, eye: 1, long: true },
  { id: 'young', name: 'The young one', h: 1.36, skin: [0.5, 0.56, 0.74], coat: [0.36, 0.14, 0.52], trouser: [0.1, 0.12, 0.22], trim: [0.92, 0.86, 0.66], scarf: [0.16, 0.58, 0.62], scarf2: [0.95, 0.9, 0.8], shoe: [0.5, 0.12, 0.14], beret: [0.66, 0.1, 0.16], crest: 2, head: 1.1, eye: 1.14, long: false },
];

const TAU = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// Every vertex coloured, a little darker underneath (the material does the rest).
function tint(geo, rgb, lo = 0.62) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const f = lo + (1 - lo) * Math.max(0, Math.min(1, 0.6 + 0.4 * n.getY(i))); c[i * 3] = rgb[0] * f; c[i * 3 + 1] = rgb[1] * f; c[i * 3 + 2] = rgb[2] * f; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (geo.attributes.uv) geo.deleteAttribute('uv'); return geo;
}

/** The skin (and cloth) shader: a key from above and in front, a rim of `rim` round the edges, a glow from within on uWake. */
export function visitorSkin(rim = [0.32, 1.15, 0.55]) {
  return new THREE.ShaderMaterial({
    uniforms: { uWake: { value: 0 }, uRim: { value: new THREE.Color(...rim) }, uGlow: { value: new THREE.Color(0.7, 0.6, 1.1) } },
    vertexShader: /* glsl */`
      attribute vec3 color; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() { vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uWake; uniform vec3 uRim; uniform vec3 uGlow; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float key = 0.5 + 0.62 * max(0.0, dot(n, normalize(vec3(0.3, 0.8, 0.55))));
        float fr = pow(1.0 - max(0.0, dot(n, v)), 2.6);
        vec3 col = vC * key * 1.1 + uRim * fr * 0.45 + uGlow * uWake * fr * 0.25;
        gl_FragColor = vec4(col, 1.0);
      }`,
    fog: false,
  });
}

const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
const ball = (r, s = 16) => new THREE.SphereGeometry(r, s, Math.max(8, (s * 0.75) | 0));
const cyl = (r0, r1, h, s = 12) => new THREE.CylinderGeometry(r0, r1, h, s);
const lathe = (pts, s = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), s);

// The parts of one group that share the skin and have nothing hung on them, merged into one mesh (fewer draw calls).
function merge(group, mat) {
  const parts = group.children.filter(o => o.isMesh && o.material === mat && !o.children.length);
  if (parts.length < 2) return;
  const geos = parts.map(o => { o.updateMatrix(); return o.geometry.clone().applyMatrix4(o.matrix); });
  for (const o of parts) { group.remove(o); o.geometry.dispose(); }
  group.add(new THREE.Mesh(mergeGeometries(geos), mat)); for (const q of geos) q.dispose();
}

/** One visitor. `who`: 'elder' | 'young' | a VISITORS entry. opts.rim: the colour round their edges (the jar's green by default). */
export function buildVisitor(who = 'elder', opts = {}) {
  const V = typeof who === 'string' ? (VISITORS.find(q => q.id === who) || VISITORS[0]) : who;
  const s = V.h / 1.55, hs = V.head, skinC = V.skin;
  const mat = visitorSkin(opts.rim);
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.035, 0.06) });
  const glintMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.6), toneMapped: false });
  const browMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.18, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const g = new THREE.Group(); g.name = 'visitor: ' + V.id;
  const body = new THREE.Group(); g.add(body);                      // (what leans and breathes; the legs stay put)
  // legs and shoes
  for (const x of [-0.062, 0.062]) {
    mesh(tint(cyl(0.034 * s, 0.027 * s, 0.6 * s, 10), V.trouser), mat, x * s, 0.33 * s, 0, g);
    mesh(tint(ball(0.045 * s, 12).scale(1, 0.55, 1.85), V.shoe), mat, x * s, 0.026 * s, 0.03 * s, g);
  }
  // the coat (the elder's long, to the knee; the young one's a jumper to the hip, and a short skirt of it)
  const coatPts = V.long
    ? [[0.0, 0.36], [0.17, 0.36], [0.172, 0.4], [0.158, 0.58], [0.138, 0.78], [0.124, 0.93], [0.134, 1.05], [0.15, 1.12], [0.112, 1.18], [0.05, 1.205], [0, 1.205]]
    : [[0.0, 0.58], [0.15, 0.58], [0.152, 0.62], [0.14, 0.72], [0.13, 0.86], [0.125, 0.96], [0.137, 1.06], [0.15, 1.12], [0.112, 1.18], [0.05, 1.205], [0, 1.205]];
  mesh(tint(lathe(coatPts.map(([r, y]) => [r * s, y * s]), 22), V.coat), mat, 0, 0, 0, body);
  if (V.long) {
    mesh(tint(new THREE.BoxGeometry(0.03 * s, 0.68 * s, 0.012 * s), V.trim), mat, 0.018 * s, 0.76 * s, 0.132 * s, body);       // the coat's edge
    for (const y of [0.72, 0.84, 0.96]) mesh(tint(ball(0.011 * s, 8), V.trim, 0.8), mat, -0.022 * s, y * s, 0.134 * s, body);  // buttons
  } else {
    for (const y of [0.66, 0.8, 0.94]) mesh(tint(new THREE.TorusGeometry(0.135 * s * (y < 0.7 ? 1.08 : 0.98), 0.006 * s, 4, 26).rotateX(Math.PI / 2), V.trim), mat, 0, y * s, 0, body);      // stripes knitted in
  }
  // the scarf: round the neck, an end hanging down the front
  mesh(tint(new THREE.TorusGeometry(0.072 * s, 0.03 * s, 8, 18).rotateX(Math.PI / 2), V.scarf), mat, 0, 1.18 * s, 0.006 * s, body);
  const tail = mesh(tint(new THREE.BoxGeometry(0.055 * s, 0.26 * s, 0.022 * s), V.scarf), mat, 0.055 * s, 1.06 * s, 0.1 * s, body); tail.rotation.z = 0.12;
  if (V.scarf2) for (const y of [-0.06, 0.02, 0.1]) mesh(tint(new THREE.BoxGeometry(0.057 * s, 0.022 * s, 0.024 * s), V.scarf2), mat, 0, y * s, 0, tail);
  // the neck and the head
  mesh(tint(cyl(0.028 * s, 0.034 * s, 0.13 * s, 10), skinC), mat, 0, 1.24 * s, 0, body);
  const head = new THREE.Group(); head.position.set(0, 1.37 * s, 0.005 * s); body.add(head);
  const hr = 0.135 * s * hs;
  mesh(tint(ball(hr, 24).scale(1, 1.12, 1.0), skinC, 0.7), mat, 0, 0.025 * s, 0, head);                         // the dome of it
  mesh(tint(ball(hr * 0.64, 16).scale(1, 0.95, 0.92), skinC, 0.7), mat, 0, -0.07 * s * hs, 0.032 * s * hs, head);      // the narrow chin
  // the eyes: large, almond, tilted up at the outer corner, each with a glint
  const eyes = [], er = 0.05 * s * hs * V.eye;
  for (const sd of [-1, 1]) {
    const e = mesh(ball(er, 16).scale(1.3, 0.8, 0.5), eyeMat, sd * 0.057 * s * hs, -0.004 * s, 0.104 * s * hs, head); e.rotation.z = -sd * 0.36; eyes.push(e);
    mesh(ball(er * 0.15, 8), glintMat, 0.25 * er * -sd, 0.18 * er, 0.5 * er * 0.98, e);      // (on the eye, so it shuts with it)
  }
  // a small mouth, smiling
  const mouth = mesh(tint(new THREE.TorusGeometry(0.017 * s * hs, 0.0032 * s, 4, 12, Math.PI), [0.2, 0.12, 0.22]), mat, 0, -0.088 * s * hs, 0.104 * s * hs, head); mouth.rotation.z = Math.PI;
  // the crest: soft fins down the back of the head
  for (let i = 0; i < V.crest; i++) {
    const f = mesh(tint(new THREE.SphereGeometry(1, 10, 6).scale(0.012 * s, (0.07 - i * 0.014) * s * hs, (0.05 - i * 0.008) * s * hs), mix(skinC, [0.55, 0.38, 0.85], 0.45)), mat, 0, (0.15 - i * 0.07) * s * hs, -(0.09 + i * 0.03) * s * hs, head);
    f.rotation.x = 0.5 + i * 0.25;
  }
  if (V.beret) { const b = mesh(tint(ball(hr * 0.95, 18).scale(1.08, 0.36, 1.08), V.beret), mat, -0.03 * s, 0.15 * s * hs, -0.01 * s, head); b.rotation.z = 0.22; mesh(tint(cyl(0.006 * s, 0.006 * s, 0.03 * s, 6), V.beret), mat, -0.05 * s, 0.205 * s * hs, -0.01 * s, head); }
  // the spot at the brow that glows when they think
  const brow = mesh(ball(0.016 * s * hs, 10), browMat, 0, 0.075 * s * hs, 0.128 * s * hs, head);
  const halo = mesh(ball(0.026 * s * hs, 10), browMat, 0, 0.075 * s * hs, 0.122 * s * hs, head); halo.scale.set(1, 1, 0.3);
  // the arms: a sleeve, and a long hand of three fingers, from the shoulder; the hand can turn flat to the glass
  const arms = [], hands = [], fingers = [];
  for (const sd of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sd * 0.152 * s, 1.13 * s, 0); body.add(a); arms.push(a);
    mesh(tint(new THREE.CapsuleGeometry(0.033 * s, 0.4 * s, 4, 10), V.coat), mat, 0, -0.22 * s, 0, a);
    mesh(tint(new THREE.TorusGeometry(0.034 * s, 0.008 * s, 4, 14).rotateX(Math.PI / 2), V.long ? V.trim : V.coat), mat, 0, -0.43 * s, 0, a);      // the cuff
    const h = new THREE.Group(); h.position.set(0, -0.47 * s, 0); a.add(h); hands.push(h);
    mesh(tint(ball(0.034 * s, 12).scale(0.82, 1.15, 0.42), skinC, 0.75), mat, 0, -0.03 * s, 0, h);
    const fs = [];
    for (let f = -1; f <= 1; f++) { const fg = new THREE.Group(); fg.position.set(f * 0.016 * s, -0.06 * s, 0); h.add(fg); mesh(tint(cyl(0.0068 * s, 0.0048 * s, 0.085 * s, 6), skinC, 0.75), mat, 0, -0.04 * s, 0, fg); fg.rotation.z = f * 0.14; fs.push(fg); }
    fingers.push(fs);
  }
  for (const grp of [g, body, head, ...arms, ...hands]) merge(grp, mat);
  const mats = [mat, eyeMat, glintMat, browMat];
  const eye0 = eyes.map(e => e.scale.y);
  let blinkAt = 1.5 + Math.random() * 3, yaw = 0, pitch = 0;
  return {
    id: V.id, spec: V, g, body, head, eyes, arms, hands, brow, mats, eyeMat, mat,
    /** st: { wake, think, reach, paint, lookYaw, lookPitch } (see the top of the file). dt for the head's easing. */
    live(t, st = {}, dt = 1 / 60) {
      const w = st.wake || 0, th = st.think || 0, re = st.reach || 0, pa = st.paint || 0, calm = !!st.calm;
      // breathing, and a slow sway adrift
      const br = Math.sin(t * 1.25) * 0.5 + 0.5;
      body.scale.set(1 + br * 0.012, 1 + br * 0.008, 1 + br * 0.015);
      body.rotation.z = Math.sin(t * 0.43) * 0.025 * (1 - w * 0.7);
      body.rotation.x = (1 - w) * 0.07 + (st.lean || 0);
      // the head: bowed adrift, up and turned when alert (eased, clamped)
      const ty = Math.max(-1.1, Math.min(1.1, (st.lookYaw || 0) * w + Math.sin(t * 0.21) * 0.25 * (1 - w)));
      const tp = Math.max(-0.75, Math.min(0.7, (st.lookPitch || 0) * w + (1 - w) * 0.32 + Math.sin(t * 0.37) * 0.04));
      const k = Math.min(1, dt * (calm ? 1.6 : 3.2)); yaw += (ty - yaw) * k; pitch += (tp - pitch) * k;
      head.rotation.set(pitch, yaw * 0.75, Math.sin(t * 0.29) * 0.05 + (st.tilt || 0), 'YXZ');
      body.rotation.y = yaw * 0.25;
      // the eyes: half shut adrift, open alert, a blink now and then
      if (t > blinkAt + 0.15) blinkAt = t + 2.2 + Math.random() * 3.4;
      const blink = t > blinkAt && t < blinkAt + 0.15 ? Math.sin((t - blinkAt) / 0.15 * Math.PI) : 0;
      const open = (0.72 + 0.28 * w) * (1 - 0.92 * blink);
      eyes.forEach((e, i) => { e.scale.y = eye0[i] * open; });
      eyeMat.color.setRGB(0.03 + th * 0.18, 0.035 + th * 0.1, 0.06 + th * 0.32);
      // the brow: a soft glow when they think (steady, rising and falling: no flicker)
      const glow = 0.12 + th * (0.75 + 0.25 * Math.sin(t * 2.4));
      browMat.color.setRGB(0.55 * glow, 0.45 * glow, 1.0 * glow);
      halo.scale.setScalar(1 + th * 0.5); halo.scale.z = 0.3;
      mat.uniforms.uWake.value = th;
      // the arms: hanging, a little drift; the right up flat (to the glass); the left up and working (to the canvas)
      const [L, R] = arms, [HL, HR] = hands, sw = Math.sin(t * 0.6);
      R.rotation.set(-0.05 - re * 1.45 + sw * 0.03, 0, -0.06 - re * 0.08 + (1 - re) * sw * 0.02);
      HR.rotation.set(-re * 1.69, 0, 0);      // (turned over, fingers up, flat to the glass)
      L.rotation.set(-0.05 - pa * 1.2 - Math.sin(t * 0.9) * 0.05 * pa, 0, 0.06 + pa * 0.25);
      HL.rotation.set(-pa * 0.37, 0, 0);      // (fingers out towards the canvas)
      fingers[0].forEach((f, i) => { f.rotation.x = pa * (0.2 + 0.25 * Math.sin(t * 5.5 + i * 1.3)); });
      fingers[1].forEach((f, i) => { f.rotation.x = re ? -re * 0.1 : 0.15 + 0.05 * Math.sin(t * 0.8 + i); });
    },
    dispose() { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) m.dispose(); },
  };
}

// Stand a built visitor on a spot {x, y, z, yaw} (e.g. one of cabinlayout.js guestSpots().aliens), optionally into a parent.
// yaw turns the figure about y; at yaw 0 it faces +z.
export function placeVisitor(v, spot, parent) {
  v.g.position.set(spot.x || 0, spot.y || 0, spot.z || 0); v.g.rotation.set(0, spot.yaw || 0, 0);
  if (parent) parent.add(v.g);
  return v;
}

// Both visitors at once, elder first: buildPair(guestSpots().aliens, cabinGroup). Spots are optional.
export function buildPair(spots = [], parent, opts = {}) {
  return VISITORS.map((sp, i) => { const v = buildVisitor(sp.id, opts); if (spots[i]) placeVisitor(v, spots[i], parent); else if (parent) parent.add(v.g); return v; });
}
