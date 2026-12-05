// The specimens: what floats in the five jars on Sub-level 9, and what each of them makes for you when you tap the glass.
//
// Five jars (src/secretfit.js stands them: three along the store's north wall, two out on the specimen room's floor; the
// glass, the green and the rising bubbles are src/secret.js's), and in each a different being, modelled for the game:
//   the long one     tall and thin, lavender-grey, a crest at the back of a big head, two great almond eyes
//   the bell         a jelly: a bell of light, a bright core, tendrils that trail and sway
//   the watcher      small and round and amber, seven eyes on stalks, every one of them on you
//   the geode        faceted, violet, a body of crystals that turn
//   the sleeper      rose-pink, curled round its own tail, asleep: it wakes when tapped
// Pull up to a jar and TAP the glass (the look button: E, a pad's A, TAP on glass). A knock, a burst of bubbles, the thing
// turns to the toy and its eyes light; then, right there in the air in front of its jar, things lift by themselves and
// come together into a picture: the long one raises crystal shards from the floor into a great wave with a mountain under
// it (after Hokusai); the bell lets its bubbles out of the jar and sets them as stars, a constellation of a mouse; the
// watcher stacks packing chips into a turning golden spiral; the geode swirls motes of paint into a portrait of the toy;
// the sleeper folds scraps of tarp into a swan. It holds a while, and lets it all drift down. About fifteen seconds; a
// tap afterwards makes it again. Reduce motion: everything slower, nothing flickers.
//
// And the Director's notes: a clipboard leant on each jar's plinth, read as you pull up (few words, the Director's own),
// and a line from the same notes when the picture is finished. Seeing all five makes a secret ('specimens').
//
// What it costs. Built once, the first time the toy is down there; drawn only while it is (active()). Each being is a
// dozen or so small meshes on one material of its own; each picture one instanced mesh, moved only while it plays. No
// light is added: everything here is unlit colour, the glows additive.
//
// For tests: G.specimens = { list: [{ id, room, x, z }], tap(i), playing, seen }.

import * as THREE from 'three';
import { feature } from './features.js';

const KEY = 'after-hours.specimens';
const TAU = Math.PI * 2;
const T = { lift: 1.5, fly: 2.6, spread: 3.2, hold: 11.2, end: 15.0 };      // the picture's beats, seconds from the tap

// (Their colours deep and saturated: the jar's green is added over them, and paler ones came out white.)
const SPECIES = [
  { id: 'long', title: 'The long one', note: 'What do they want??', after: 'A wave. Every time, a wave.', skin: [0.36, 0.33, 0.56], glow: [0.85, 0.75, 1.6], art: 'wave' },
  { id: 'bell', title: 'The bell', note: 'DO NOT TAP THE GLASS.', again: 'It liked being tapped.', after: 'It drew a mouse. Who told it about the mice?', skin: [0.12, 0.55, 0.85], glow: [0.6, 1.4, 1.7], art: 'stars' },
  { id: 'watcher', title: 'The watcher', note: 'It watches the door. All night.', after: 'Packing chips. A perfect spiral. Again.', skin: [0.78, 0.36, 0.06], glow: [1.7, 1.2, 0.5], art: 'spiral' },
  { id: 'geode', title: 'The geode', note: 'Hums when the lift comes down.', after: 'A portrait. Of you, apparently.', skin: [0.42, 0.16, 0.78], glow: [1.2, 0.8, 1.8], art: 'portrait' },
  { id: 'sleeper', title: 'The sleeper', note: 'Asleep since we found it. Let it sleep.', after: 'It made the tarp into a swan. Why a swan.', skin: [0.8, 0.28, 0.42], glow: [1.6, 0.9, 1.0], art: 'swan' },
];

// ------------------------------------------------------------------ geometry helpers
// Colour every vertex, lit from above and a little in front (these are unlit materials: the shading is in the colours).
function tint(geo, rgb, lo = 0.5) {
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const f = lo + (1 - lo) * Math.max(0, Math.min(1, 0.55 + 0.35 * n.getY(i) + 0.25 * n.getZ(i)));
    c[i * 3] = rgb[0] * f; c[i * 3 + 1] = rgb[1] * f; c[i * 3 + 2] = rgb[2] * f;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
const cyl = (r0, r1, h, seg = 10) => new THREE.CylinderGeometry(r0, r1, h, seg);
const ball = (r, s = 16) => new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75 | 0));

// Each builder: the being in its own frame (feet at y 0, facing +z), and what moves when it lives.
function buildLong(sp) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), skin = sp.skin, dark = [0.05, 0.05, 0.08];
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.05, 0.07) });
  for (const s of [-1, 1]) mesh(tint(cyl(0.028, 0.022, 0.56), skin), mat, s * 0.055, 0.28, 0, g);                        // legs
  mesh(tint(cyl(0.075, 0.1, 0.52, 14), skin), mat, 0, 0.82, 0, g);                                                    // body
  mesh(tint(ball(0.1, 14).scale(1, 0.55, 0.8), skin), mat, 0, 1.07, 0, g);                                            // shoulders
  mesh(tint(cyl(0.028, 0.034, 0.16), skin), mat, 0, 1.18, 0, g);                                                       // neck
  const head = new THREE.Group(); head.position.set(0, 1.34, 0.01); g.add(head);
  mesh(tint(ball(0.15, 22).scale(1, 1.22, 0.96), skin), mat, 0, 0.02, 0, head);
  for (const [z, y, s] of [[-0.1, 0.12, 1], [-0.13, 0.03, 0.8], [-0.12, -0.06, 0.6]]) { const f = mesh(tint(new THREE.BoxGeometry(0.012, 0.09 * s, 0.07 * s), mix(skin, [0.5, 0.4, 0.8], 0.5)), mat, 0, y, z, head); f.rotation.x = 0.6; }      // the crest
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = mesh(ball(0.055, 16).scale(1.35, 0.72, 0.42), eyeMat, s * 0.062, 0.02, 0.118, head); e.rotation.z = -s * 0.42; eyes.push(e);
    mesh(ball(0.011, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), s * 0.052, 0.04, 0.142, head);           // a glint in each
  }
  mesh(tint(new THREE.BoxGeometry(0.04, 0.004, 0.01), dark), mat, 0, -0.1, 0.135, head);                              // a mouth, just
  const arms = [];
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * 0.1, 1.06, 0); g.add(a); arms.push(a);
    mesh(tint(cyl(0.022, 0.016, 0.62), skin), mat, 0, -0.31, 0, a);
    for (let f = -1; f <= 1; f++) { const fi = mesh(tint(cyl(0.007, 0.004, 0.12, 5), skin), mat, f * 0.012, -0.67, 0, a); fi.rotation.z = f * 0.18; }
  }
  return { g, head, eyes, eyeMat, arms, mats: [mat],
    live(t, w) { g.rotation.z = Math.sin(t * 0.5) * 0.04; head.rotation.x = -0.12 + Math.sin(t * 0.37) * 0.06 - w * 0.12; for (const [i, a] of arms.entries()) { a.rotation.z = (i ? -1 : 1) * (0.06 + w * 1.15); a.rotation.x = -w * 0.5; } } };
}
function buildBell(sp) {
  const g = new THREE.Group(), skin = sp.skin;
  const bellMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...skin).multiplyScalar(0.55), transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 1.6, 1.8), toneMapped: false });
  const tMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...skin).multiplyScalar(0.7), transparent: true, opacity: 0.75, depthWrite: false });
  const body = new THREE.Group(); body.position.y = 1.05; g.add(body);
  const bell = mesh(new THREE.SphereGeometry(0.33, 28, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.82, 1), bellMat, 0, 0, 0, body);
  mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 36).rotateX(Math.PI / 2), tMat, 0, 0.0, 0, body);
  const core = mesh(ball(0.09, 14), coreMat, 0, 0.11, 0, body);
  const eyes = [];
  for (const s of [-1, 1]) eyes.push(mesh(ball(0.028, 10), coreMat, s * 0.1, 0.1, 0.24, body));
  const tendrils = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU, p = new THREE.Group(); p.position.set(Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27); body.add(p);
    const len = 0.55 + (i % 3) * 0.18; mesh(cyl(0.014, 0.003, len, 5), tMat, 0, -len / 2, 0, p); tendrils.push({ p, a, ph: i * 0.9 });
  }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, p = new THREE.Group(); p.position.set(Math.cos(a) * 0.08, -0.02, Math.sin(a) * 0.08); body.add(p); mesh(cyl(0.03, 0.006, 0.8, 6), bellMat, 0, -0.4, 0, p); tendrils.push({ p, a, ph: i * 1.7, arm: true }); }
  return { g, head: body, eyes, eyeMat: coreMat, mats: [bellMat, coreMat, tMat],
    live(t, w) {
      const pulse = Math.sin(t * (1.6 + w * 1.4));
      bell.scale.set(1 + pulse * 0.06, 1 - pulse * 0.08, 1 + pulse * 0.06); body.position.y = 1.05 + Math.sin(t * 0.8) * 0.05 + pulse * 0.02;
      core.scale.setScalar(1 + w * 0.5);
      for (const q of tendrils) { q.p.rotation.x = Math.sin(t * 1.3 + q.ph) * (q.arm ? 0.18 : 0.3) * (1 + w); q.p.rotation.z = Math.cos(t * 1.1 + q.ph) * 0.22 * (1 + w); }
    } };
}
function buildWatcher(sp) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), skin = sp.skin;
  const white = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.95, 0.88) }), pupil = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.03, 0.03) });
  const body = new THREE.Group(); body.position.y = 0.72; g.add(body);
  mesh(tint(ball(0.25, 24).scale(1, 0.92, 1), skin, 0.45), mat, 0, 0, 0, body);
  for (let i = 0; i < 40; i++) { const a = i * 2.4, yy = -0.8 + (i / 40) * 1.6, r = Math.sqrt(1 - yy * yy); const n = new THREE.Vector3(Math.cos(a) * r, yy, Math.sin(a) * r); mesh(tint(ball(0.03, 6), mix(skin, [0.6, 0.3, 0.1], 0.4)), mat, n.x * 0.24, n.y * 0.22, n.z * 0.24, body); }      // tufts
  mesh(tint(new THREE.TorusGeometry(0.07, 0.014, 6, 16, Math.PI), [0.25, 0.08, 0.05]), mat, 0, -0.07, 0.235, body).rotation.z = Math.PI;      // a mouth, smiling
  for (const [x, z] of [[-0.12, 0.08], [0.12, 0.08], [0, -0.13]]) mesh(tint(ball(0.06, 10).scale(1, 0.6, 1.3), mix(skin, [0.3, 0.15, 0.05], 0.4)), mat, x, -0.24, z, body);      // feet
  const stalks = [];
  for (let i = 0; i < 7; i++) {
    const a = -1.2 + i / 6 * 2.4, up = 0.55 + (i % 2) * 0.3, s = new THREE.Group();
    s.position.set(Math.sin(a) * 0.15, 0.16, Math.cos(a) * 0.1); s.rotation.set(-0.2 - (i % 2) * 0.15, 0, -a * 0.7); body.add(s);
    const len = 0.14 + up * 0.18; mesh(tint(cyl(0.014, 0.02, len, 6), skin), mat, 0, len / 2, 0, s);
    const eye = new THREE.Group(); eye.position.y = len + 0.04; s.add(eye);
    mesh(ball(0.045, 12), white, 0, 0, 0, eye); mesh(ball(0.02, 8), pupil, 0, 0, 0.036, eye);
    stalks.push({ s, eye, ph: i * 1.3 });
  }
  const eyeMat = white;
  return { g, head: body, eyes: stalks.map(q => q.eye), eyeMat, mats: [mat, white, pupil], stalks,
    live(t, w, look) {
      body.position.y = 0.72 + Math.sin(t * 2.2) * 0.03 * (1 + w); body.rotation.y = Math.sin(t * 0.4) * 0.2;
      g.updateMatrixWorld(true);
      for (const q of stalks) { q.s.rotation.x = -0.25 + Math.sin(t * 1.7 + q.ph) * 0.12; if (look) q.eye.lookAt(look); }
    } };
}
function buildGeode(sp) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), skin = sp.skin;
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.95, 1.6), toneMapped: false });
  const facet = (geo, base, seed) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.computeVertexNormals(); const n = geo.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) { const k = 0.55 + 0.45 * Math.abs(Math.sin((i + seed) * 12.9898)), e = Math.max(0, geo.attributes.normal.getY(i)) * 0.25; for (let q = 0; q < 3; q++) { c[(i + q) * 3] = base[0] * (k + e); c[(i + q) * 3 + 1] = base[1] * (k + e); c[(i + q) * 3 + 2] = base[2] * (k + e); } }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
  mesh(facet(new THREE.IcosahedronGeometry(0.24, 0).scale(0.85, 1.25, 0.7), skin, 1), mat, 0, 0.82, 0, g);              // body
  for (const s of [-1, 1]) mesh(facet(new THREE.OctahedronGeometry(0.1, 0).scale(0.6, 2.4, 0.6), mix(skin, [0.3, 0.2, 0.6], 0.3), 3 + s), mat, s * 0.07, 0.3, 0, g);      // legs
  const head = new THREE.Group(); head.position.set(0, 1.27, 0); g.add(head);
  mesh(facet(new THREE.OctahedronGeometry(0.15, 0).scale(1, 1.15, 0.9), mix(skin, [0.9, 0.8, 1], 0.25), 5), mat, 0, 0, 0, head);
  const eyes = []; for (const s of [-1, 1]) eyes.push(mesh(new THREE.OctahedronGeometry(0.022, 0), eyeMat, s * 0.05, 0.02, 0.115, head));
  const shards = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, p = new THREE.Group(); p.position.set(Math.cos(a) * 0.18, 1.0 + (i % 3) * 0.12, Math.sin(a) * 0.12); p.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.8); g.add(p);
    mesh(facet(new THREE.OctahedronGeometry(0.06, 0).scale(0.5, 2.6, 0.5), mix(skin, [1, 0.9, 1], i % 2 ? 0.15 : 0.4), 7 + i), mat, 0, 0.12, 0, p); shards.push({ p, a, ph: i });
  }
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.2, 1.02, 0); g.add(a); mesh(facet(new THREE.OctahedronGeometry(0.06, 0).scale(0.7, 4.2, 0.7), skin, 11 + s), mat, 0, -0.24, 0, a); a.rotation.z = s * 0.25; arms.push(a); }
  return { g, head, eyes, eyeMat, mats: [mat, eyeMat], arms,
    live(t, w) {
      for (const q of shards) q.p.rotation.y = t * (0.25 + w * 1.2) + q.ph;
      head.rotation.y = Math.sin(t * 0.33) * 0.25; for (const [i, a] of arms.entries()) a.rotation.z = (i ? -1 : 1) * (0.25 + w * 0.9);
    } };
}
function buildSleeper(sp) {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), skin = sp.skin;
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.05, 0.06) }), lid = mat;
  const curl = new THREE.Group(); curl.position.y = 0.82; g.add(curl);
  const body = mesh(tint(new THREE.TorusGeometry(0.24, 0.12, 16, 32, Math.PI * 1.45), skin, 0.45), mat, 0, 0, 0, curl); body.rotation.z = 0.5;
  const tail = mesh(tint(new THREE.TorusGeometry(0.13, 0.035, 8, 20, Math.PI * 1.3), mix(skin, [0.8, 0.4, 0.5], 0.3)), mat, 0.05, -0.02, 0.05, curl); tail.rotation.z = 2.4;
  const head = new THREE.Group(); head.position.set(0.15, 0.2, 0.02); curl.add(head);
  mesh(tint(ball(0.15, 18).scale(1, 0.92, 0.95), skin, 0.45), mat, 0, 0, 0, head);
  for (const s of [-1, 1]) { const e = mesh(tint(new THREE.ConeGeometry(0.05, 0.1, 8), mix(skin, [1, 0.4, 0.5], 0.3)), mat, s * 0.08, 0.13, -0.02, head); e.rotation.z = -s * 0.4; }
  const shut = [], eyes = [];
  for (const s of [-1, 1]) {
    shut.push(mesh(tint(new THREE.TorusGeometry(0.028, 0.006, 4, 10, Math.PI), [0.2, 0.08, 0.1]), lid, s * 0.055, 0.01, 0.135, head));
    const e = mesh(ball(0.026, 10), eyeMat, s * 0.055, 0.015, 0.132, head); e.visible = false; eyes.push(e);
  }
  for (const s of [-1, 1]) mesh(tint(ball(0.045, 8).scale(1, 0.7, 1.2), skin), mat, s * 0.1, -0.12, 0.13, curl);      // paws, folded
  return { g, head, eyes, eyeMat, mats: [mat, eyeMat], shut,
    live(t, w) {
      curl.scale.setScalar(1 + Math.sin(t * 0.9) * 0.025); curl.rotation.z = w * 0.55; head.rotation.x = -w * 0.35;
      for (const e of this.eyes) e.visible = w > 0.15; for (const s of this.shut) s.visible = w <= 0.15;
    } };
}
const BUILD = { long: buildLong, bell: buildBell, watcher: buildWatcher, geode: buildGeode, sleeper: buildSleeper };

// ------------------------------------------------------------------ the pictures: where each piece ends up
// In the picture's own frame: u across (about -0.65 to 0.65), v up (0 to about 1.3), w towards the toy.
function along(pts, n) {      // n points spread along a polyline
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = [], tot = L[L.length - 1] || 1;
  for (let k = 0; k < n; k++) { const d = (k + 0.5) / n * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); }
  return out;
}
const arc = (cx, cy, r0, r1, a0, a1, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const R1 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const SHAPES = {
  // the great wave and the mountain under it (after Hokusai): a sea line, the wave rising and curling over, claws of foam, Fuji
  wave(N) {
    const sea = Array.from({ length: 30 }, (_, i) => { const x = -0.66 + i / 29 * 1.32; return [x, 0.12 + 0.04 * Math.sin(x * 18)]; });
    const rise = [...Array.from({ length: 24 }, (_, i) => { const t = i / 23; return [-0.62 + t * 0.66, 0.14 + Math.pow(t, 1.6) * 0.92]; }), ...arc(0.14, 0.82, 0.25, 0.06, Math.PI * 0.6, -Math.PI * 1.2, 36)];
    const under = Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [-0.5 + t * 0.55, 0.16 + Math.pow(t, 2) * 0.55]; });
    const fuji = [[0.28, 0.13], [0.43, 0.42], [0.58, 0.13]], cap = [[0.39, 0.35], [0.43, 0.42], [0.47, 0.35]];
    const segs = [[sea, 0.2], [rise, 0.38], [under, 0.12], [fuji, 0.15], [cap, 0.05]], out = [];
    for (const [p, wt] of segs) out.push(...along(p, Math.round(N * wt)));
    while (out.length < N) { const a = R1() * Math.PI * 1.2 - 0.2; out.push([0.14 + Math.cos(a) * (0.27 + R1() * 0.06), 0.82 + Math.sin(a) * (0.27 + R1() * 0.06)]); }      // spray off the crest
    return out.slice(0, N).map(([u, v]) => [u, v, (R1() - 0.5) * 0.04]);
  },
  // a mouse sitting up, in stars: the outline, and the brightest of them joined
  stars(N) {
    const out = [...arc(-0.05, 0.42, 0.3, 0.3, -Math.PI * 0.45, Math.PI * 0.6, 22), ...arc(-0.1, 0.95, 0.16, 0.16, -0.6, Math.PI + 0.9, 20), ...arc(-0.28, 1.13, 0.08, 0.08, 0, TAU, 12), ...arc(0.06, 1.13, 0.08, 0.08, 0, TAU, 12),
      ...along([[0.05, 0.9], [0.15, 0.86], [0.08, 0.82]], 5), ...along([[0.22, 0.14], [0.45, 0.1], [0.58, 0.28], [0.5, 0.5]], 18)];
    const N2 = Math.min(N, out.length);
    return out.slice(0, N2).map(([u, v]) => [u, v, (R1() - 0.5) * 0.06]).concat(Array.from({ length: N - N2 }, () => [(R1() - 0.5) * 1.3, R1() * 1.3, (R1() - 0.5) * 0.3]));
  },
  // a golden spiral of chips, rising as it opens: a sculpture, turned
  spiral(N) { return Array.from({ length: N }, (_, i) => { const t = i / (N - 1), th = t * TAU * 2.6, r = 0.05 + 0.5 * Math.pow(t, 1.4); return [Math.cos(th) * r, 0.05 + t * 1.15, Math.sin(th) * r]; }); },
  // the toy from the side, in dabs of paint: the body, the cabin, the wing, two wheels
  portrait(N) {
    // (drawn as an artist would: the outlines in strokes, a little fill, then the wheels and the stripe)
    const out = [], put = (pts, n, tag, w = 0) => { for (const q of along(pts, n)) out.push([q[0], q[1], w, tag]); };
    put([[-0.58, 0.3], [0.56, 0.3], [0.6, 0.44], [0.5, 0.58], [-0.52, 0.58], [-0.6, 0.44], [-0.58, 0.3]], Math.round(N * 0.3), 'edge');
    put([[-0.32, 0.58], [-0.18, 0.8], [0.14, 0.8], [0.28, 0.58]], Math.round(N * 0.12), 'edge');
    for (let i = 0; i < Math.round(N * 0.06); i++) { const v = R1(); out.push([-0.02 + (R1() - 0.5) * (0.44 - v * 0.26), 0.6 + v * 0.18, -0.01, 'glass']); }
    for (const cx of [-0.33, 0.33]) { put(arc(cx, 0.2, 0.15, 0.15, 0, TAU, 20), Math.round(N * 0.11), 'tyre', 0.01); put(arc(cx, 0.2, 0.05, 0.05, 0, TAU, 8), Math.round(N * 0.03), 'hub', 0.02); }
    put([[0.34, 0.84], [0.64, 0.86]], Math.round(N * 0.05), 'wing'); put([[0.42, 0.6], [0.42, 0.84]], 3, 'wing'); put([[0.58, 0.58], [0.58, 0.86]], 3, 'wing');
    put([[-0.5, 0.45], [0.52, 0.45]], Math.round(N * 0.06), 'stripe', 0.01);
    while (out.length < N) out.push([-0.5 + R1() * 1.0, 0.34 + R1() * 0.2, -0.01, 'body']);
    return out.slice(0, N);
  },
  // a swan on the water, in scraps of tarp
  swan(N) {
    const bodyP = [...arc(0.12, 0.36, 0.42, 0.42, Math.PI, TAU, 26).map(([x, y]) => [x, 0.36 - (0.36 - y) * 0.45]), ...along([[0.54, 0.36], [0.62, 0.52], [0.4, 0.62], [0.1, 0.55], [-0.2, 0.42]], 20)];
    const neck = along([[-0.2, 0.42], [-0.32, 0.6], [-0.2, 0.8], [-0.24, 1.0], [-0.32, 1.08], [-0.42, 1.02]], 24), beak = along([[-0.42, 1.02], [-0.55, 0.97]], 4);
    const water = along([[-0.66, 0.08], [0.66, 0.08]], 14), wing = along([[0.05, 0.5], [0.25, 0.72], [0.45, 0.7], [0.3, 0.52]], 14);
    const out = [...bodyP, ...neck, ...beak, ...water, ...wing].map(([u, v]) => [u, v, (R1() - 0.5) * 0.05]);
    while (out.length < N) { const a = R1() * Math.PI, r = Math.sqrt(R1()) * 0.38; out.push([0.12 + Math.cos(a) * r, 0.36 + Math.sin(a) * r * 0.3, (R1() - 0.5) * 0.06]); }
    return out.slice(0, N);
  },
};
// what each picture is made of, and how it moves there
const ARTS = {
  wave: { N: 150, geo: () => new THREE.OctahedronGeometry(0.026, 0), col: (i, p) => (p[1] > 0.38 && p[0] < 0.25 && i % 4 === 0 ? [1.4, 1.5, 1.6] : i % 3 ? [0.3, 1.0, 0.55] : [0.55, 0.45, 1.1]), from: 'floor', path: 'arc' },
  stars: { N: 130, geo: () => new THREE.SphereGeometry(0.014, 8, 6), col: (i) => (i < 89 ? [0.75, 1.05, 1.15] : [0.18, 0.3, 0.34]), from: 'jar', path: 'stream', add: true, lines: 89 },      // (the first 89 are the mouse's outline: SHAPES.stars)
  spiral: { N: 140, geo: () => new THREE.BoxGeometry(0.05, 0.022, 0.035), col: (i) => (i % 5 ? [0.92, 0.9, 0.82] : [0.75, 0.95, 0.6]), from: 'floor', path: 'hop', spin: true },
  portrait: { N: 170, geo: () => new THREE.SphereGeometry(0.03, 8, 6).scale(1.5, 0.8, 0.35), col: (i, p) => ({ edge: [0.62, 0.05, 0.04], body: [0.95, 0.2, 0.14], glass: [0.15, 0.2, 0.28], tyre: [0.05, 0.05, 0.06], hub: [0.95, 0.75, 0.25], wing: [0.9, 0.18, 0.12], stripe: [0.98, 0.8, 0.3] }[p[3]] || [0.85, 0.12, 0.1]), from: 'floor', path: 'vortex' },
  swan: { N: 120, geo: () => new THREE.PlaneGeometry(0.075, 0.055), col: (i) => (i % 4 ? [0.82, 0.86, 0.8] : [0.36, 0.42, 0.32]), from: 'floor', path: 'flutter', side: THREE.DoubleSide },
};

// ------------------------------------------------------------------ the Director's notes on the plinths
function noteTex(text) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const c = cv.getContext('2d');
  c.fillStyle = '#6b4a2a'; c.fillRect(0, 0, 256, 320);                                  // the board
  c.fillStyle = '#f2ecdc'; c.fillRect(18, 38, 220, 266);                                // the paper
  c.fillStyle = 'rgba(80,110,160,.25)'; for (let y = 78; y < 300; y += 26) c.fillRect(26, y, 204, 1.5);
  c.fillStyle = '#8f949a'; c.fillRect(84, 14, 88, 34); c.fillStyle = '#5c6066'; c.fillRect(100, 22, 56, 10);      // the clip
  c.fillStyle = '#1d2a4a'; c.font = 'bold 28px "Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive'; c.textBaseline = 'alphabetic';
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > 196 && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  lines.slice(0, 6).forEach((l, i) => c.fillText(l, 30, 100 + i * 34));
  c.font = 'italic 24px Georgia, serif'; c.fillText('— D.', 168, 290);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

feature({
  id: 'specimens',
  secrets: [['specimens', 'Five works, made for you']],

  init(k) {
    this.k = k; this.t = 0; this.built = false;
    const P = k.plan;
    this.jars = (P.marks || []).filter(m => m.kind === 'jar' && P.byId[m.room] && P.byId[m.room].secret).sort((a, b) => (a.room < b.room ? -1 : a.room > b.room ? 1 : a.x - b.x || a.z - b.z));
    this.rooms = new Set(this.jars.map(j => j.room));
    this.walls = (P.marks || []).filter(m => (m.kind === 'board' || m.kind === 'label') && this.rooms.has(m.room));      // (what a picture is kept clear of)
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
    this.seen = new Set(st && Array.isArray(st.seen) ? st.seen : []); this.tapped = new Set(st && Array.isArray(st.tapped) ? st.tapped : []);
    const me = this;
    k.G.specimens = { get list() { return me.jars.map((j, i) => ({ id: SPECIES[i % SPECIES.length].id, room: j.room, x: j.x, y: j.y, z: j.z, fx: j.fx || 0, fz: j.fz == null ? 1 : j.fz })); }, tap: i => me._tap(me.list && me.list[i]), get playing() { return me.play ? me.play.s.sp.id : null; }, get seen() { return [...me.seen]; } };
  },
  _save() { try { localStorage.setItem(KEY, JSON.stringify({ seen: [...this.seen], tapped: [...this.tapped] })); } catch { /* a private window: it lasts the visit */ } },

  // Built the first time the toy is down there: the beings, the notes, the pictures' pieces.
  _build(k) {
    this.built = true;
    const g = this.group = new THREE.Group(); g.name = 'the specimens'; g.userData.always = true; k.group.add(g);
    this.list = this.jars.map((j, i) => {
      const sp = SPECIES[i % SPECIES.length], b = BUILD[sp.id](sp), face = Math.atan2(j.fx || 0, j.fz || 1);
      const k2 = Math.min(1, (j.h - 0.35) / 1.6);      // (a smaller jar, a smaller being)
      b.g.scale.setScalar(k2 * 0.95); b.g.position.set(j.x, j.y + 0.18 + (j.h - 0.35 - 1.6 * k2) * 0.4, j.z); b.g.rotation.y = face; g.add(b.g);
      // the clipboard, leant on the plinth's front
      const note = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.325), new THREE.MeshBasicMaterial({ map: noteTex(sp.note), color: new THREE.Color(0.78, 0.8, 0.76) }));
      const fx = j.fx || 0, fz = j.fz == null ? 1 : j.fz, fl = j.y - (j.big === false ? 0.5 : 0.22);
      note.position.set(j.x + fx * (j.r + 0.13), fl + 0.18, j.z + fz * (j.r + 0.13)); note.rotation.order = 'YXZ'; note.rotation.y = face; note.rotation.x = -0.32; g.add(note);
      // the picture's pieces: one instanced mesh, hidden till it plays
      const A = ARTS[sp.art], pm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: A.side || THREE.FrontSide, ...(A.add ? { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false } : {}) });
      const im = new THREE.InstancedMesh(A.geo(), pm, A.N); im.frustumCulled = false; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const shape = SHAPES[sp.art](A.N);
      for (let q = 0; q < A.N; q++) im.setColorAt(q, _c.setRGB(...A.col(q, shape[q])));
      g.add(im);
      let lines = null;
      if (A.lines) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(A.lines * 2 * 3), 3)); lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 0.9, 1.0), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); lines.frustumCulled = false; lines.visible = false; g.add(lines); }
      return { j, sp, b, face, fl, im, shape, lines, A, w: 0, yaw: face, i };
    });
    // a burst of bubbles for the jar that has been tapped
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
    this.burst = new THREE.Points(bg, new THREE.PointsMaterial({ color: new THREE.Color(0.8, 1.5, 1.0), size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.burst.frustumCulled = false; this.burst.visible = false; g.add(this.burst);
    this.bub = Array.from({ length: 40 }, () => ({ a: Math.random() * TAU, r: Math.random(), sp: 0.6 + Math.random() * 0.8, ph: Math.random() }));
    if (k.G.warm) { const p = k.G.warm(g); if (p && p.catch) p.catch(() => {}); }
  },

  active(k) {
    const on = this.jars.length > 0 && !!k.room && this.rooms.has(k.room.id) && k.G.state !== 'title';
    if (on && !this.built) this._build(k);
    if (this.group && this.group.visible !== on) this.group.visible = on;
    return on;
  },

  update(dt, k) {
    const calm = !!(k.G.set && k.G.set.reduce), rate = calm ? 0.7 : 1;
    this.t += dt; const t = this.t, p = k.pos;
    const look = _v.set(p.x, p.y + 0.2, p.z);
    for (const s of this.list) {
      if (s.j.room !== k.room.id) continue;
      const playing = this.play && this.play.s === s, pt = playing ? this.play.t : 0;
      // its life: woken by the tap, turned to the toy, then settling back
      const want = playing ? (pt < 0.6 ? 0.4 : pt < T.hold + 1.5 ? 1 : 0.3) : 0;
      s.w += (want - s.w) * Math.min(1, dt * (playing ? 2.2 : 0.6));
      const toYaw = playing ? Math.atan2(p.x - s.j.x, p.z - s.j.z) : s.face + Math.sin(t * 0.21 + s.i) * 0.35;
      let dy = toYaw - s.yaw; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; s.yaw += dy * Math.min(1, dt * (playing ? 1.8 : 0.4));
      s.b.g.rotation.y = s.yaw;
      s.b.live(t * rate, s.w, s.sp.id === 'watcher' ? look : null);
      // its eyes light up when it works (steadily: no flashing)
      const eg = s.sp.glow, e = s.w;
      if (s.sp.id === 'long' || s.sp.id === 'sleeper') s.b.eyeMat.color.setRGB(0.04 + eg[0] * e * 0.9, 0.05 + eg[1] * e * 0.9, 0.07 + eg[2] * e * 0.9);
      else if (s.sp.id === 'bell' || s.sp.id === 'geode') s.b.eyeMat.color.setRGB(eg[0] * (0.6 + 0.6 * e), eg[1] * (0.6 + 0.6 * e), eg[2] * (0.6 + 0.6 * e));
    }
    if (this.play) this._playing(dt * rate, k, calm);
  },

  // ------------------------------------------------------------------ a tap, and the picture
  near(v, k) {
    if (!this.built || !k.room || !this.rooms.has(k.room.id) || Math.hypot(v.vel.x, v.vel.z) > 3) return null;
    let best = null, bd = 1.9;
    for (const s of this.list) { if (s.j.room !== k.room.id || Math.abs(v.pos.y - s.fl) > 1.2) continue; const d = Math.hypot(v.pos.x - s.j.x, v.pos.z - s.j.z); if (d < bd) { bd = d; best = s; } }
    if (!best) return null;
    if (this.play && this.play.s === best) return { verb: 'TAP', hint: 'Watch.', card: [best.sp.title, 'It is busy.', 'watch'], act: () => {} };
    const note = best.sp.again && this.tapped.has(best.sp.id) ? best.sp.again : best.sp.note;
    return { verb: 'TAP', hint: 'E to tap the glass.', card: [best.sp.title, note, 'tap the glass'], act: () => this._tap(best) };
  },
  _tap(s) {
    if (!s || (this.play && this.play.t < T.end)) return;
    const k = this.k, j = s.j, p = k.pos;
    // the glass: two knocks, and the bubbles go up
    k.synth.note(1850, 0.06, { type: 'sine', vol: 0.05 }); k.synth.note(1650, 0.07, { type: 'sine', vol: 0.045, at: 0.13 }); k.synth.noise(0.05, { vol: 0.03, lp: 3200 }); k.synth.noise(0.05, { vol: 0.025, lp: 3200, at: 0.13 });
    for (let i = 0; i < 8; i++) k.synth.note(500 + i * 90 + Math.random() * 60, 0.05, { type: 'sine', vol: 0.012, at: 0.25 + i * 0.07 });
    // the picture's frame: beside the jar (against the room, not the glowing glass), turned to the toy, on whichever side
    // has more room, kept in the room
    const R = k.plan.byId[j.room], room = (x, z, ux, uz) => (R ? Math.min(ux > 0 ? (R.x1 - x) / ux : ux < 0 ? (R.x0 - x) / ux : 99, uz > 0 ? (R.z1 - z) / uz : uz < 0 ? (R.z0 - z) / uz : 99) : 99);
    let dx = p.x - j.x, dz = p.z - j.z, dl = Math.hypot(dx, dz) || 1, fx = dx / dl, fz = dz / dl;
    // (a toy squeezed in between the jar and a wall: the picture is turned to the room instead, where it can be stood back from)
    if (R && room(j.x, j.z, fx, fz) < 4.2) { const cx = (R.x0 + R.x1) / 2 - j.x, cz = (R.z0 + R.z1) / 2 - j.z, cl = Math.hypot(cx, cz) || 1; if (room(j.x, j.z, cx / cl, cz / cl) > room(j.x, j.z, fx, fz)) { fx = cx / cl; fz = cz / cl; } }
    // (and clear of the boards and the lettering on the walls round about, as far as it can be: it is never drawn on them)
    const side = sd => { let x = j.x + fx * (j.r + 0.45) + fz * sd * (j.r + 1.0), z = j.z + fz * (j.r + 0.45) - fx * sd * (j.r + 1.0); const cx = R ? (R.x0 + R.x1) / 2 : x, cz = R ? (R.z0 + R.z1) / 2 : z;
      let clear = 9; for (const m of this.walls || []) if (m.room === j.room) clear = Math.min(clear, Math.hypot(m.x - x, m.z - z));
      return { x, z, d: Math.hypot(x - cx, z - cz), out: R ? Math.max(R.x0 + 0.9 - x, x - R.x1 + 0.9, R.z0 + 0.9 - z, z - R.z1 + 0.9, 0) : 0, clear }; };
    const sa = side(1), sb = side(-1), score = q => q.out * 10 - Math.min(q.clear, 2.5) * 2 + q.d * 0.1, pick = score(sa) <= score(sb) ? sa : sb;
    let ox = pick.x, oz = pick.z;
    if (R) { ox = Math.max(R.x0 + 0.9, Math.min(R.x1 - 0.9, ox)); oz = Math.max(R.z0 + 0.9, Math.min(R.z1 - 0.9, oz)); }
    const O = new THREE.Vector3(ox, s.fl + 0.7, oz), F = new THREE.Vector3(fx, 0, fz), Rt = new THREE.Vector3(fz, 0, -fx), U = new THREE.Vector3(0, 1, 0);
    // where each piece starts: on the floor round about (crystals, chips, motes, scraps), or in the jar (the bell's bubbles)
    const A = s.A, from = [], rot = [];
    for (let q = 0; q < A.N; q++) {
      if (A.from === 'jar') from.push(new THREE.Vector3(j.x + (Math.random() - 0.5) * j.r, j.y + 0.3 + Math.random() * (j.h - 0.5), j.z + (Math.random() - 0.5) * j.r));
      else { const a = Math.random() * TAU, r = 0.5 + Math.sqrt(Math.random()) * 1.6; let x = ox + Math.cos(a) * r, z = oz + Math.sin(a) * r; if (R) { x = Math.max(R.x0 + 0.2, Math.min(R.x1 - 0.2, x)); z = Math.max(R.z0 + 0.2, Math.min(R.z1 - 0.2, z)); } from.push(new THREE.Vector3(x, s.fl + 0.02, z)); }
      rot.push([Math.random() * TAU, Math.random() * TAU, Math.random() * TAU]);
    }
    const to = s.shape.map(([u, v2, w]) => O.clone().addScaledVector(Rt, u).addScaledVector(U, v2).addScaledVector(F, w || 0));
    const delay = Array.from({ length: A.N }, (_, q) => (A.path === 'stream' ? q / A.N : Math.random()) * T.spread);
    this.play = { s, t: 0, O, F, Rt, U, from, to, rot, delay, fall: null, said: false };
    s.im.visible = true; this.burst.visible = true;
    const first = !this.tapped.has(s.sp.id); this.tapped.add(s.sp.id); this._save();
    if (first && s.sp.id === 'bell') k.say('It liked being tapped.', 0, 3, true);
    [392, 523, 659].forEach((f, i) => k.synth.note(f * (1 + s.i * 0.06), 1.4, { type: 'sine', vol: 0.025, at: T.lift + i * 0.18 }));      // (and as the pieces lift, its own three notes)
    try { const G = k.G; if (G.tm && G.tm.event) G.tm.event('specimen', s.sp.id, {}); } catch { /* fine */ }
  },
  _playing(dt, k, calm) {
    const P = this.play, s = P.s, A = s.A, j = s.j; P.t += dt; const t = P.t;
    // the bubbles off the tap
    { const pos = this.burst.geometry.attributes.position, f0 = Math.min(1, t / 2.2);
      this.bub.forEach((b, i) => { const f = (b.ph + t * b.sp) % 1, a = b.a + f * 3; pos.setXYZ(i, j.x + Math.cos(a) * j.r * 0.8 * b.r, j.y + 0.1 + f * j.h * 0.9, j.z + Math.sin(a) * j.r * 0.8 * b.r); });
      pos.needsUpdate = true; this.burst.material.opacity = 0.9 * (1 - f0); if (t > 2.3) this.burst.visible = false; }
    // the pieces
    const im = s.im, out = t > T.hold;
    if (out && !P.fall) P.fall = P.to.map(() => ({ vy: 0, vx: (Math.random() - 0.5) * 0.3, vz: (Math.random() - 0.5) * 0.3, at: null }));
    let spinA = 0; if (A.spin) spinA = Math.max(0, t - T.lift - T.fly) * 0.35;
    for (let q = 0; q < A.N; q++) {
      const st = t - T.lift - P.delay[q], f = ease(st / T.fly), from = P.from[q], to = P.to[q], r = P.rot[q];
      let x, y, z;
      if (st <= 0) { x = from.x; y = from.y; z = from.z; }
      else {
        // to its place: up and over, the way this being moves things
        const mid = _v.set((from.x + to.x) / 2, Math.max(from.y, to.y) + 0.6, (from.z + to.z) / 2);
        if (A.path === 'vortex' || A.path === 'stream') { const a = (1 - f) * (A.path === 'vortex' ? 5 : 3) + q, rr = (1 - f) * 0.7; mid.x = P.O.x + Math.cos(a) * rr; mid.z = P.O.z + Math.sin(a) * rr; mid.y = P.O.y + 0.6; }
        const u = f, iu = 1 - u;
        x = iu * iu * from.x + 2 * iu * u * mid.x + u * u * to.x; y = iu * iu * from.y + 2 * iu * u * mid.y + u * u * to.y; z = iu * iu * from.z + 2 * iu * u * mid.z + u * u * to.z;
        if (A.path === 'flutter' && f < 1) { x += Math.sin(st * 7 + q) * 0.08 * (1 - f); y += Math.sin(st * 5.3 + q * 2) * 0.05 * (1 - f); }
        if (A.path === 'hop' && f < 1) y += Math.abs(Math.sin(f * Math.PI * 3)) * 0.12 * (1 - f);
      }
      if (A.spin && st > T.fly) { const dx0 = x - P.O.x, dz0 = z - P.O.z, c = Math.cos(spinA), sn = Math.sin(spinA); x = P.O.x + dx0 * c - dz0 * sn; z = P.O.z + dx0 * sn + dz0 * c; }
      if (!calm && st > T.fly && !out) y += Math.sin(t * 2 + q * 0.7) * 0.006;      // (held: breathing, a little)
      // let go: down it all drifts, and lies where it lands, and goes
      if (out) { const fl = P.fall[q]; if (fl.at == null) fl.at = [x, y, z]; const dtf = t - T.hold, g = 0.8; const yy = fl.at[1] - 0.5 * g * dtf * dtf * (A.add ? 0.15 : 1); x = fl.at[0] + fl.vx * dtf; z = fl.at[2] + fl.vz * dtf; y = Math.max(s.fl + 0.015, yy); }
      // it turns as it flies, and lies flat in the picture when it is there (scraps and dabs face the toy)
      const settle = st > 0 ? ease((st - T.fly * 0.6) / (T.fly * 0.4)) : 0;
      if (A.path === 'flutter' || A.path === 'vortex') { _e.set(r[0] * (1 - settle), Math.atan2(P.F.x, P.F.z) + r[1] * (1 - settle), r[2] * (1 - settle)); }
      else _e.set(r[0] + t * (st > 0 && st < T.fly ? 2 : 0), r[1], r[2]);
      _q.setFromEuler(_e);
      const sc = out && t > T.end - 1.2 ? Math.max(0.001, (T.end - t) / 1.2) : st > 0 || A.from !== 'jar' ? 1 : 0.001;
      im.setMatrixAt(q, _m.compose(_s.set(x, y, z), _q, _v.set(sc, sc, sc)));
    }
    im.instanceMatrix.needsUpdate = true;
    // the bell's stars joined, while it holds
    if (s.lines) {
      const show = t > T.lift + T.spread + T.fly && t < T.hold + 0.6;
      s.lines.visible = show; if (show) { const pos = s.lines.geometry.attributes.position, n = A.lines; for (let q = 0; q < n - 1; q++) { const a = P.to[q], b = P.to[q + 1]; const jump = a.distanceTo(b) > 0.2; pos.setXYZ(q * 2, a.x, a.y, a.z); pos.setXYZ(q * 2 + 1, jump ? a.x : b.x, jump ? a.y : b.y, jump ? a.z : b.z); } pos.needsUpdate = true;
        s.lines.material.opacity = Math.min(0.55, (t - (T.lift + T.spread + T.fly)) * 0.4) * (t > T.hold ? Math.max(0, 1 - (t - T.hold) / 0.6) : 1); }
    }
    // the camera stands back to see it while it is made (unless the toy has gone off)
    const p = k.pos, near = Math.hypot(p.x - j.x, p.z - j.z) < 3.4;
    if (near && t < T.hold + 1.2 && k.G.view !== 'fpv') {
      const look = new THREE.Vector3((P.O.x + j.x) / 2, s.fl + 1.25, (P.O.z + j.z) / 2), at = look.clone().addScaledVector(P.F, 3.3); at.y = s.fl + 1.2;      // (the jar and the picture beside it, both)
      const R = k.plan.byId[j.room]; if (R) { at.x = Math.max(R.x0 + 0.3, Math.min(R.x1 - 0.3, at.x)); at.z = Math.max(R.z0 + 0.3, Math.min(R.z1 - 0.3, at.z)); }
      k.camClose = { at, look, fov: 62 };
    }
    // finished: a line from the Director's notes; all five seen, a secret
    if (!P.said && t > T.hold - 1.5) {
      P.said = true; k.say(s.sp.after, 0, 4, true);
      k.synth.chime([523, 659, 784, 1047].map(f => f * (1 + s.i * 0.06)), { gap: 0.12, dur: 1.6, vol: 0.022 });
      if (!this.seen.has(s.sp.id)) { this.seen.add(s.sp.id); this._save(); if (this.seen.size >= SPECIES.length && k.find('specimens')) k.say('Five works, made for you.', 3); }
    }
    if (t >= T.end) { s.im.visible = false; if (s.lines) s.lines.visible = false; this.play = null; }
  },

  spots() { return (this.jars || []).map((j, i) => ({ kind: 'secret', id: 'specimens', name: `${SPECIES[i % SPECIES.length].title}: tap the glass`, x: j.x, y: j.y, z: j.z })); },
  reset() { if (this.play) { this.play.s.im.visible = false; if (this.play.s.lines) this.play.s.lines.visible = false; this.play = null; } if (this.burst) this.burst.visible = false; },
  fresh() { this.seen.clear(); this.tapped.clear(); this._save(); },
});
