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
// How the pictures are made: each is drawn as a small painting on a canvas (the portrait from the toy's own meshes, as it
// is that night) and sampled into a thousand-odd pieces, more along its outlines; they fly in with a little overshoot,
// glint as they land, glow while it holds, and drift down like leaves. Where: _frame() looks round the jar for a spot in
// the air and a place for the camera with open room behind the picture, not a board, a sign or a stack of crates.
// What it costs. Built once, the first time the toy is down there; drawn only while it is (active()). Each being is a
// dozen or so small meshes with its own shading (a key, the jar's green round its edges, a glow when it works); the glass
// a shell of edges; each picture one cloud of points, moved only while it plays (drawing and sampling it at the tap: 2 to
// 5 ms, the portrait about 15). No light is added: everything here is unlit colour, the glows additive.
//
// For tests: G.specimens = { list: [{ id, room, x, z }], tap(i), playing, seen }.

import * as THREE from 'three';
import { feature } from './features.js';

const KEY = 'after-hours.specimens';
const TAU = Math.PI * 2;
const T = { lift: 1.5, fly: 2.6, spread: 3.2, hold: 11.2, end: 15.0 };      // the picture's beats, seconds from the tap

// (Their colours deep and saturated: the jar's green is added over them, and paler ones came out white.)
const SPECIES = [
  { id: 'long', title: 'The long one', note: 'What do they want??', after: 'A wave. Every time, a wave.', skin: [0.28, 0.25, 0.48], glow: [0.85, 0.75, 1.6], art: 'wave' },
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
const glintMat = (() => { let m = null; return () => m || (m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false })); })();
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
const cyl = (r0, r1, h, seg = 10) => new THREE.CylinderGeometry(r0, r1, h, seg);
const ball = (r, s = 16) => new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75 | 0));

// Each builder: the being in its own frame (feet at y 0, facing +z), and what moves when it lives.
function buildLong(sp) {
  const g = new THREE.Group(), mat = skinMaterial(undefined, sp.glow), skin = sp.skin, dark = [0.05, 0.05, 0.08];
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
  const bellMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...skin).multiplyScalar(0.55), transparent: true, opacity: 0.74, side: THREE.DoubleSide, depthWrite: false });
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
  const g = new THREE.Group(), mat = skinMaterial(undefined, sp.glow), skin = sp.skin;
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
    mesh(ball(0.045, 12), white, 0, 0, 0, eye); mesh(ball(0.02, 8), pupil, 0, 0, 0.036, eye); mesh(ball(0.006, 6), glintMat(), 0.007, 0.008, 0.054, eye);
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
  const g = new THREE.Group(), mat = skinMaterial([0.5, 1.1, 0.75], sp.glow), skin = sp.skin;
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
  const g = new THREE.Group(), mat = skinMaterial(undefined, sp.glow), skin = sp.skin;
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
    const e = mesh(ball(0.026, 10), eyeMat, s * 0.055, 0.015, 0.132, head); e.visible = false; eyes.push(e); mesh(ball(0.007, 6), glintMat(), 0.008, 0.01, 0.022, e);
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
// Each picture is drawn first, as a small painting on a canvas (paths, fills, strokes: the shape plainly what it is), and
// the canvas is then sampled: a piece for every few pixels of what is drawn, more of them along the edges, each the colour
// of its pixel. So the swan is a swan and the wave a wave, made of a thousand-odd pieces (sampled(), below). In the
// picture's own frame: u across (-0.7 to 0.7), v up (0 to 1.4), w towards the camera.
const R1 = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const PW = 1.4, PH = 1.4, PX = 200;            // the frame, in metres, and the canvas it is drawn on, in pixels
const _c0 = new THREE.Color();
const lin = (r, g, b) => { _c0.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); return [_c0.r, _c0.g, _c0.b]; };
// draw(g) paints the picture; N pieces are taken from it, edgeShare of them from its outlines
function sampled(draw, N, edgeShare = 0.4) {
  const cv = document.createElement('canvas'); cv.width = cv.height = PX; const g = cv.getContext('2d', { willReadFrequently: true });
  g.lineCap = g.lineJoin = 'round'; draw(g);
  const d = g.getImageData(0, 0, PX, PX).data, A = i => d[i * 4 + 3] > 140, fill = [], edge = [];
  for (let y = 1; y < PX - 1; y++) for (let x = 1; x < PX - 1; x++) { const i = y * PX + x; if (!A(i)) continue; (A(i - 1) && A(i + 1) && A(i - PX) && A(i + PX) ? fill : edge).push(i); }
  const ne = Math.min(edge.length, Math.round(N * edgeShare)), nf = N - ne, out = [];
  const take = (list, n, isEdge) => { if (!list.length) return; for (let k = 0; k < n; k++) { const i = list[Math.floor((k + R1() * 0.9) * list.length / n) % list.length], x = i % PX, y = (i / PX) | 0;
    out.push({ u: ((x + R1()) / PX - 0.5) * PW, v: (1 - (y + R1()) / PX) * PH, w: (R1() - 0.5) * 0.03, c: lin(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), edge: isEdge }); } };
  take(edge, ne, true); take(fill.length ? fill : edge, nf, false);
  return out;
}
const DRAW = {
  // the great wave off the coast, and the mountain small in its trough (after Hokusai): the wave's body in Prussian blue
  // with a paler band inside it, the lip of foam breaking into claws, a smaller wave in front, Fuji white-capped
  wave: (g) => {
    g.fillStyle = '#16325f'; g.beginPath(); g.moveTo(4, 196); g.bezierCurveTo(30, 140, 52, 64, 118, 34); g.bezierCurveTo(160, 16, 196, 40, 182, 72); g.bezierCurveTo(172, 94, 146, 92, 150, 72); g.bezierCurveTo(132, 74, 108, 112, 116, 196); g.closePath(); g.fill();
    g.fillStyle = '#3f72ad'; g.beginPath(); g.moveTo(30, 196); g.bezierCurveTo(48, 150, 70, 96, 112, 64); g.bezierCurveTo(98, 100, 86, 150, 92, 196); g.closePath(); g.fill();
    g.fillStyle = '#f2f4f1';
    for (let k = 0; k < 26; k++) { const t = k / 25, x = 70 + t * 108, y = 58 - Math.sin(t * Math.PI) * 30 + t * 10; g.beginPath(); g.arc(x, y, 5 + 3 * Math.sin(t * 9), 0, TAU); g.fill();
      g.beginPath(); g.moveTo(x - 3, y); g.quadraticCurveTo(x + 2, y + 14, x + 9, y + 12); g.quadraticCurveTo(x + 4, y + 8, x + 4, y); g.fill(); }      // the claws of foam
    g.fillStyle = '#16325f'; g.beginPath(); g.moveTo(96, 198); g.bezierCurveTo(108, 168, 126, 158, 146, 160); g.bezierCurveTo(138, 170, 136, 184, 150, 198); g.closePath(); g.fill();
    g.fillStyle = '#f2f4f1'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(110 + k * 5.5, 162 - Math.sin(k / 6 * Math.PI) * 6, 3.2, 0, TAU); g.fill(); }
    g.fillStyle = '#7c8aa6'; g.beginPath(); g.moveTo(150, 196); g.lineTo(172, 150); g.lineTo(196, 196); g.closePath(); g.fill();
    g.fillStyle = '#f2f4f1'; g.beginPath(); g.moveTo(164, 166); g.lineTo(172, 150); g.lineTo(181, 167); g.lineTo(176, 163); g.lineTo(172, 168); g.lineTo(168, 163); g.closePath(); g.fill();
  },
  // a mouse sitting up, drawn in starlight: the outline as fine strokes of stars, its brightest stars joined (NODES)
  stars: (g) => {
    g.strokeStyle = '#d8f2ff'; g.lineWidth = 2.2;
    const S = (f) => { g.beginPath(); f(); g.stroke(); };
    S(() => g.ellipse(98, 128, 38, 50, 0.05, 0, TAU)); S(() => g.arc(96, 64, 25, 0, TAU)); S(() => g.arc(73, 40, 14, 0, TAU)); S(() => g.arc(120, 40, 14, 0, TAU));
    S(() => { g.moveTo(130, 168); g.bezierCurveTo(172, 182, 186, 136, 160, 116); g.bezierCurveTo(150, 108, 150, 98, 158, 94); });
    S(() => { g.moveTo(76, 70); g.lineTo(48, 64); g.moveTo(76, 74); g.lineTo(50, 80); g.moveTo(116, 70); g.lineTo(140, 62); g.moveTo(116, 74); g.lineTo(140, 80); });
    S(() => { g.moveTo(74, 120); g.quadraticCurveTo(86, 108, 92, 116); g.moveTo(104, 116); g.quadraticCurveTo(112, 106, 122, 118); });
  },
  // the swan on the water, made of the tarp's scraps: white body and lifted wing, the neck's S, black knob and orange bill
  swan: (g) => {
    g.fillStyle = '#e9e6dd'; g.beginPath(); g.ellipse(112, 140, 58, 24, -0.05, 0, TAU); g.fill();
    g.fillStyle = '#f7f5ef'; g.beginPath(); g.moveTo(74, 132); g.bezierCurveTo(88, 78, 140, 66, 176, 92); g.bezierCurveTo(168, 104, 160, 112, 168, 124); g.bezierCurveTo(140, 140, 104, 146, 74, 132); g.fill();
    g.strokeStyle = '#b9b6ad'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(100 + k * 14, 128 - k * 4); g.quadraticCurveTo(116 + k * 12, 104 - k * 3, 136 + k * 8, 96 - k * 2); g.stroke(); }      // the feathers
    g.strokeStyle = '#f2efe7'; g.lineWidth = 13; g.beginPath(); g.moveTo(66, 138); g.bezierCurveTo(40, 112, 84, 82, 64, 52); g.stroke();
    g.fillStyle = '#f2efe7'; g.beginPath(); g.arc(60, 46, 10, 0, TAU); g.fill();
    g.fillStyle = '#e88a2c'; g.beginPath(); g.moveTo(52, 42); g.lineTo(30, 50); g.lineTo(52, 51); g.closePath(); g.fill();
    g.fillStyle = '#17181a'; g.beginPath(); g.arc(52, 46, 4.5, 0, TAU); g.fill(); g.beginPath(); g.arc(61, 43, 2, 0, TAU); g.fill();
    g.strokeStyle = '#3a78b2'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 20 + k * 8; x < 190 - k * 10; x += 4) { const y = 170 + k * 8 + Math.sin(x * 0.12 + k) * 2.5; if (x === 20 + k * 8) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  },
};
// the bright stars of the mouse, joined in this order (canvas pixels); a jump where the next is far
const NODES = [[73, 26], [60, 40], [73, 54], [86, 40], [96, 39], [110, 40], [120, 26], [134, 40], [120, 54], [121, 64], [112, 85], [96, 89], [78, 82], [71, 64], [60, 128], [70, 170], [98, 178], [128, 168], [136, 128], [130, 168], [172, 170], [166, 116], [158, 94]];
// The toy as it is tonight, from the side: its own meshes flattened onto the canvas far side first, each triangle in its
// own colour, a little lighter where it faces up and towards us. Its nose to the right.
function drawToy(g, k) {
  const V = k && k.G && k.G.vehicle, grp = V && V.group;
  if (!grp) { g.fillStyle = '#c8261c'; g.fillRect(30, 110, 140, 40); g.fillStyle = '#111'; g.beginPath(); g.arc(60, 152, 16, 0, TAU); g.arc(140, 152, 16, 0, TAU); g.fill(); return; }
  grp.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), M = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), tris = [];
  grp.traverse(o => {
    if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position || o.isInstancedMesh) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (!mat || (mat.transparent && mat.opacity < 0.4)) return;
    M.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position, I = o.geometry.index, C = mat.vertexColors && o.geometry.attributes.color, base = mat.color || new THREE.Color(0.8, 0.2, 0.2);
    const n3 = (I ? I.count : P.count) / 3, stepT = Math.max(1, Math.floor(n3 / 6000));
    for (let t = 0; t < n3; t += stepT) {
      const ia = I ? I.getX(t * 3) : t * 3, ib = I ? I.getX(t * 3 + 1) : t * 3 + 1, ic = I ? I.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(P, ia).applyMatrix4(M); b.fromBufferAttribute(P, ib).applyMatrix4(M); c.fromBufferAttribute(P, ic).applyMatrix4(M);
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
      const col = C ? new THREE.Color(C.getX(ia), C.getY(ia), C.getZ(ia)).multiply(base) : base.clone();
      tris.push({ p: [a.z, a.y, b.z, b.y, c.z, c.y], x: (a.x + b.x + c.x) / 3, col, f: 0.62 + 0.3 * Math.max(0, n.y) + 0.22 * Math.max(0, -n.x) });
    }
  });
  if (!tris.length) return;
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const T2 of tris) for (let q = 0; q < 6; q += 2) { u0 = Math.min(u0, T2.p[q]); u1 = Math.max(u1, T2.p[q]); v0 = Math.min(v0, T2.p[q + 1]); v1 = Math.max(v1, T2.p[q + 1]); }
  const sc = Math.min(190 / (u1 - u0), 150 / (v1 - v0)), ox = 100 - (u0 + u1) / 2 * sc, oy = 100 + (v1 - v0) * sc / 2;      // (as big as the frame takes, in its middle)
  tris.sort((p2, q2) => q2.x - p2.x);      // far side (+x, the toy's left) first
  for (const T2 of tris) { g.fillStyle = T2.col.clone().multiplyScalar(Math.min(1.25, T2.f)).getStyle(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.beginPath(); g.moveTo(ox + T2.p[0] * sc, oy - (T2.p[1] - v0) * sc); g.lineTo(ox + T2.p[2] * sc, oy - (T2.p[3] - v0) * sc); g.lineTo(ox + T2.p[4] * sc, oy - (T2.p[5] - v0) * sc); g.closePath(); g.fill(); g.stroke(); }
}
// what each picture is made of: how many pieces, how big, how they move there, and what they make
const ARTS = {
  wave: { N: 1150, size: 0.034, from: 'floor', path: 'arc', make: N => sampled(DRAW.wave, N, 0.35) },
  stars: { N: 900, size: 0.026, from: 'jar', path: 'stream', add: true, make: N => {
    const pts = sampled(DRAW.stars, N - NODES.length - 140, 1).map(q => ({ ...q, c: [0.55, 0.85, 1.05] }));
    for (const [x, y] of NODES) pts.push({ u: (x / PX - 0.5) * PW, v: (1 - y / PX) * PH, w: 0.01, c: [1.6, 1.9, 2.1], edge: true, big: 2.6, node: true });
    for (let k = 0; k < 140; k++) pts.push({ u: (R1() - 0.5) * PW * 1.1, v: R1() * PH, w: (R1() - 0.5) * 0.3, c: [0.25, 0.35, 0.45], edge: false, big: 0.6 });
    return pts; } },
  spiral: { N: 950, size: 0.03, from: 'floor', path: 'hop', spin: true, make: N => Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1), th = t * TAU * 3.1, r = 0.04 + 0.52 * Math.pow(t, 1.25), wid = (R1() - 0.5) * (0.03 + 0.08 * t), gold = 0.55 + 0.45 * Math.sin(t * 9 + R1());
    return { u: Math.cos(th) * (r + wid), v: 0.06 + t * 1.18 + (R1() - 0.5) * 0.03, w: Math.sin(th) * (r + wid), c: [1.05 * gold + 0.25, 0.72 * gold + 0.12, 0.22 * gold], edge: i % 9 === 0 }; }) },
  portrait: { N: 1250, size: 0.03, from: 'floor', path: 'vortex', make: (N, k) => sampled(g => drawToy(g, k), N, 0.45) },
  swan: { N: 1100, size: 0.033, from: 'floor', path: 'flutter', make: N => sampled(DRAW.swan, N, 0.35) },
};
// The pieces: one cloud of points, each a little rounded chip of its colour that turns as it flies (a squashed disc),
// catches the light as it lands (a glint: four fine rays, brief) and glows with the picture while it holds (a band of light
// runs across it once). Unlit: its colours are its own.
function pieceMaterial(add) {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 800 }, uHold: { value: 0 }, uSweep: { value: -1 }, uCalm: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uScale; uniform float uHold; uniform float uSweep;
      attribute vec3 aCol; attribute float aSize; attribute float aGlint; attribute float aA; attribute float aU; attribute float aSpin;
      varying vec3 vCol; varying float vGlint; varying float vA; varying float vSpin;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float sweep = exp(-pow((aU - uSweep) * 5.0, 2.0));
        vCol = aCol * (1.0 + 0.3 * uHold + 0.9 * sweep * uHold); vGlint = aGlint; vA = aA; vSpin = aSpin;
        gl_PointSize = max(1.5, aSize * uScale / max(0.1, -mv.z) * (1.0 + 0.6 * aGlint));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uCalm; varying vec3 vCol; varying float vGlint; varying float vA; varying float vSpin;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float cs = cos(vSpin), sn = sin(vSpin); vec2 p = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
        float flt = 0.45 + 0.55 * abs(cos(vSpin * 1.7));                                  // a chip turning edge-on as it flies
        float d = length(vec2(p.x, p.y / flt)); float body = 1.0 - smoothstep(0.86, 1.0, d * 1.15);
        float rays = (exp(-abs(q.x) * 22.0) * (1.0 - abs(q.y)) + exp(-abs(q.y) * 22.0) * (1.0 - abs(q.x))) * vGlint * (1.0 - uCalm * 0.7);
        float a = max(body, rays) * vA; if (a < 0.02) discard;
        vec3 col = vCol * (0.82 + 0.3 * (1.0 - d)) + vec3(1.0) * (rays * 1.3 + vGlint * body * 0.6);
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false, fog: false,
  });
}

// The beings' skin: lit by nothing in the scene, so the shading is its own — a key from above and in front, the jar's green
// coming round its edges (a rim), a little light through its thin parts, and a glow from inside that rises when it works
// (uWake). Eyes, glints and the like keep their own plain colours.
function skinMaterial(rim = [0.32, 1.15, 0.55], glow = [0.6, 0.6, 0.6]) {
  return new THREE.ShaderMaterial({
    uniforms: { uWake: { value: 0 }, uRim: { value: new THREE.Color(...rim) }, uGlow: { value: new THREE.Color(...glow) } },
    vertexShader: /* glsl */`
      attribute vec3 color; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() { vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uWake; uniform vec3 uRim; uniform vec3 uGlow; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float key = 0.42 + 0.58 * max(0.0, dot(n, normalize(vec3(0.35, 0.8, 0.55))));
        float fr = pow(1.0 - max(0.0, dot(n, v)), 2.4);
        float sss = pow(max(0.0, dot(-n, normalize(vec3(-0.2, -0.3, -1.0)))), 2.0) * 0.25;
        vec3 col = vC * key * 1.05 + uRim * fr * (0.42 + 0.4 * uWake) + vC * sss + uGlow * uWake * (0.2 + 0.45 * fr);
        gl_FragColor = vec4(col, 1.0);
      }`,
    fog: false,
  });
}
// The glass: a shell just outside each jar that shows only at its edges and in a bright streak down its side, as a glass
// cylinder does, with a slow ripple of light in it (additive: it lightens, never veils).
function glassMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vN; varying vec3 vV; varying float vY; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform float uT; varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, normalize(vV))), 3.0);
        float streak = exp(-pow((n.x - 0.62) * 10.0, 2.0)) * 0.5 + exp(-pow((n.x + 0.5) * 16.0, 2.0)) * 0.16;
        float caustic = 0.05 * (0.5 + 0.5 * sin(vY * 9.0 - uT * 1.3 + n.x * 6.0));
        vec3 col = vec3(0.55, 1.0, 0.75) * f * 0.7 + vec3(0.9, 1.0, 0.95) * streak + vec3(0.3, 0.9, 0.5) * caustic;
        gl_FragColor = vec4(col, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
  });
}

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

const _v = new THREE.Vector3(), _c = new THREE.Color();
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const settleE = t => { t = Math.max(0, Math.min(1, t)); const c1 = 1.45, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };      // (to its place with a little overshoot, and back)

feature({
  id: 'specimens',
  secrets: [['specimens', 'Five works, made for you']],

  init(k) {
    this.k = k; this.t = 0; this.built = false;
    const P = k.plan;
    this.jars = (P.marks || []).filter(m => m.kind === 'jar' && P.byId[m.room] && P.byId[m.room].secret).sort((a, b) => (a.room < b.room ? -1 : a.room > b.room ? 1 : a.x - b.x || a.z - b.z));
    this.rooms = new Set(this.jars.map(j => j.room));
    // what a picture is kept clear of, seen behind it: the boards, the lettering, and anything tall standing in the room
    this.walls = (P.marks || []).filter(m => m.kind !== 'jar' && this.rooms.has(m.room));
    this.tall = (P.obstacles || []).filter(o => o.y1 - o.y0 > 0.9 && this.jars.some(j => j.room && o.x1 > (P.byId[j.room].x0 - 0.1) && o.x0 < (P.byId[j.room].x1 + 0.1) && o.z1 > (P.byId[j.room].z0 - 0.1) && o.z0 < (P.byId[j.room].z1 + 0.1) && Math.abs(o.y0 - j.y) < 3));
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
    this.seen = new Set(st && Array.isArray(st.seen) ? st.seen : []); this.tapped = new Set(st && Array.isArray(st.tapped) ? st.tapped : []);
    const me = this;
    k.G.specimens = { get list() { return me.jars.map((j, i) => ({ id: SPECIES[i % SPECIES.length].id, room: j.room, x: j.x, y: j.y, z: j.z, fx: j.fx || 0, fz: j.fz == null ? 1 : j.fz })); }, tap: i => me._tap(me.list && me.list[i]), get playing() { return me.play ? me.play.s.sp.id : null; }, get seen() { return [...me.seen]; }, get frame() { return me.play ? { O: me.play.O.toArray(), F: me.play.F.toArray(), cam: me.play.cam && me.play.cam.at.toArray(), look: me.play.cam && me.play.cam.look.toArray() } : null; } };
  },
  _save() { try { localStorage.setItem(KEY, JSON.stringify({ seen: [...this.seen], tapped: [...this.tapped] })); } catch { /* a private window: it lasts the visit */ } },

  // Built the first time the toy is down there: the beings, the notes, the glass, the pictures' pieces.
  _build(k) {
    this.built = true;
    const g = this.group = new THREE.Group(); g.name = 'the specimens'; g.userData.always = true; k.group.add(g);
    this.glassMat = glassMaterial();
    this.list = this.jars.map((j, i) => {
      const sp = SPECIES[i % SPECIES.length], b = BUILD[sp.id](sp), face = Math.atan2(j.fx || 0, j.fz || 1);
      const k2 = Math.min(1, (j.h - 0.35) / 1.6);      // (a smaller jar, a smaller being)
      const baseY = j.y + 0.18 + (j.h - 0.35 - 1.6 * k2) * 0.4;
      b.g.scale.setScalar(k2 * 0.95); b.g.position.set(j.x, baseY, j.z); b.g.rotation.y = face; g.add(b.g);
      const skins = []; b.g.traverse(o => { if (o.material && o.material.uniforms && o.material.uniforms.uWake && !skins.includes(o.material)) skins.push(o.material); });
      const eyes0 = (b.eyes || []).map(e => e.scale.y);
      // the glass's own edges
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(j.r * 1.015, j.r * 1.015, j.h * 0.98, 32, 1, true), this.glassMat); shell.position.set(j.x, j.y + j.h / 2, j.z); shell.renderOrder = 7; g.add(shell);
      // the clipboard, leant on the plinth's front
      const note = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.325), new THREE.MeshBasicMaterial({ map: noteTex(sp.note), color: new THREE.Color(0.78, 0.8, 0.76) }));
      const fx = j.fx || 0, fz = j.fz == null ? 1 : j.fz, fl = j.y - (j.big === false ? 0.5 : 0.22);
      note.position.set(j.x + fx * (j.r + 0.13), fl + 0.18, j.z + fz * (j.r + 0.13)); note.rotation.order = 'YXZ'; note.rotation.y = face; note.rotation.x = -0.32; g.add(note);
      // the picture's pieces: one cloud of points, made ready when the glass is tapped
      const A = ARTS[sp.art], pg = new THREE.BufferGeometry(), n = A.N;
      for (const [name, size] of [['position', 3], ['aCol', 3], ['aSize', 1], ['aGlint', 1], ['aA', 1], ['aU', 1], ['aSpin', 1]]) { const at = new THREE.BufferAttribute(new Float32Array(n * size), size); if (name !== 'aCol' && name !== 'aSize' && name !== 'aU') at.setUsage(THREE.DynamicDrawUsage); pg.setAttribute(name, at); }
      const pts = new THREE.Points(pg, pieceMaterial(!!A.add)); pts.frustumCulled = false; pts.renderOrder = 8; g.add(pts);
      let lines = null;
      if (A.add) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NODES.length * 2 * 3), 3)); lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: new THREE.Color(0.55, 0.95, 1.1), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); lines.frustumCulled = false; g.add(lines); }
      return { j, sp, b, face, fl, baseY, skins, eyes0, pts, lines, A, w: 0, yaw: face, i, blinkAt: 2 + i * 1.3 };
    });
    // a burst of bubbles for the jar that has been tapped
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
    this.burst = new THREE.Points(bg, new THREE.PointsMaterial({ color: new THREE.Color(0.8, 1.5, 1.0), size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.burst.frustumCulled = false; g.add(this.burst);
    this.bub = Array.from({ length: 40 }, () => ({ a: Math.random() * TAU, r: Math.random(), sp: 0.6 + Math.random() * 0.8, ph: Math.random() }));
    // (everything shown while it is compiled, then the pieces put away)
    const hide = () => { for (const s of this.list) { s.pts.visible = false; if (s.lines) s.lines.visible = false; } this.burst.visible = false; };
    if (k.G.warm) { const p = k.G.warm(g); if (p && p.then) p.then(hide, hide); else hide(); } else hide();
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
    if (this.glassMat) this.glassMat.uniforms.uT.value = calm ? 0 : t;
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
      // afloat: it drifts a little in the fluid and breathes
      s.b.g.position.y = s.baseY + Math.sin(t * 0.55 * rate + s.i * 1.7) * (calm ? 0.012 : 0.03);
      const br = 1 + Math.sin(t * 1.2 * rate + s.i) * 0.012; s.b.g.scale.set(s.b.g.scale.x, s.b.g.scale.x * br, s.b.g.scale.x);
      s.b.live(t * rate, s.w, s.sp.id === 'watcher' ? look : null);
      // it blinks now and then (not the sleeper while it sleeps; the bell has no lids)
      if (s.b.eyes && s.sp.id !== 'bell') {
        if (t > s.blinkAt + 0.16) s.blinkAt = t + 2.5 + ((s.i * 7.3 + t * 3.1) % 3);
        const shut = t > s.blinkAt && t < s.blinkAt + 0.16 ? Math.sin((t - s.blinkAt) / 0.16 * Math.PI) : 0;
        s.b.eyes.forEach((e, q) => { e.scale.y = s.eyes0[q] * (1 - 0.9 * shut); });
      }
      for (const m of s.skins) m.uniforms.uWake.value = s.w;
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
  // Where the picture goes, and where the camera stands to see it: the picture in the air beside the jar, the camera a few
  // metres off, both in the room, nothing between them, the jar in the shot too; and behind the picture, as the camera sees
  // it, as much empty room as there is (no board, no lettering, no shelves or crates there), so it reads against the dark.
  _frame(s, k) {
    const j = s.j, R = k.plan.byId[j.room], inR = (x, z, m) => !R || (x > R.x0 + m && x < R.x1 - m && z > R.z0 + m && z < R.z1 - m);
    const hitWall = (x, z, dx, dz) => { if (!R) return 30; let t = 99; if (dx > 1e-6) t = Math.min(t, (R.x1 - x) / dx); if (dx < -1e-6) t = Math.min(t, (R.x0 - x) / dx); if (dz > 1e-6) t = Math.min(t, (R.z1 - z) / dz); if (dz < -1e-6) t = Math.min(t, (R.z0 - z) / dz); return t; };
    const segBox = (ax, az, bx, bz, o, m) => { for (let q = 0; q <= 10; q++) { const x = ax + (bx - ax) * q / 10, z = az + (bz - az) * q / 10; if (x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m) return true; } return false; };
    let best = null;
    // (a jar stood against a wall leaves no room to stand back square to it: the camera may come nearer, or stand off at a
    // slant along the wall and look out into the room, and the picture may stand further out from the jar)
    for (let a = 0; a < 32; a++) {
      const pa = (a % 16) / 16 * TAU, pr = j.r + (a < 16 ? 1.05 : 1.6), px = j.x + Math.cos(pa) * pr, pz = j.z + Math.sin(pa) * pr;
      if (!inR(px, pz, 0.85)) continue;
      if (this.tall.some(o => px > o.x0 - 0.75 && px < o.x1 + 0.75 && pz > o.z0 - 0.75 && pz < o.z1 + 0.75 && o.y0 < s.fl + 2)) continue;      // (the picture's own room in the air)
      const mx = (px + j.x) / 2, mz = (pz + j.z) / 2;
      for (let c = 0; c < 48; c++) {
        const cd = [2.8, 3.3, 3.9][c % 3], ca = Math.floor(c / 3) / 16 * TAU, cx = mx + Math.cos(ca) * cd, cz = mz + Math.sin(ca) * cd;
        if (!inR(cx, cz, 0.3) || this.tall.some(o => cx > o.x0 - 0.35 && cx < o.x1 + 0.35 && cz > o.z0 - 0.35 && cz < o.z1 + 0.35 && o.y0 < s.fl + 1.6)) continue;      // (not standing in a crate)
        // the picture faces the camera; the jar must not stand in front of it, nor the picture in front of the jar
        const vx = px - cx, vz = pz - cz, vl = Math.hypot(vx, vz), ux = vx / vl, uz = vz / vl;
        if (vl < 2.7) continue;      // (stood back far enough to see the whole picture)
        const jx = j.x - cx, jz = j.z - cz, along = jx * ux + jz * uz, off = Math.abs(jx * uz - jz * ux);
        if (off < j.r + 0.75) continue;
        if (this.tall.some(o => o.y0 < s.fl + 1.8 && segBox(cx, cz, px, pz, o, 0.15))) continue;
        // what is seen behind it, out to the wall
        const dx = mx - cx, dz = mz - cz, dl = Math.hypot(dx, dz), bx = dx / dl, bz = dz / dl, far = hitWall(mx, mz, bx, bz), hx = mx + bx * far, hz = mz + bz * far;
        let pen = 0;
        // (a board or a sign close behind it is the worst; a stencilled crate across the room, small and dim, hardly counts)
        for (const m of this.walls) { if (m.room !== j.room) continue; const qx = m.x - mx, qz = m.z - mz, al = qx * bx + qz * bz; if (al < 0) continue; const side = Math.abs(qx * bz - qz * bx), spread = 1.0 + al * 0.35, near2 = Math.max(0.1, 1 - al / 7); if (side < spread) pen += (m.kind === 'board' ? 4 : 1.2) * near2 * (1 - side / spread); }
        for (const o of this.tall) { const ox = (o.x0 + o.x1) / 2 - mx, oz = (o.z0 + o.z1) / 2 - mz, al = ox * bx + oz * bz; if (al < 0 || al > far + 0.5) continue; const side = Math.abs(ox * bz - oz * bx), spread = 0.9 + al * 0.35 + Math.max(o.x1 - o.x0, o.z1 - o.z0) / 2; if (side < spread) pen += 2.0 * Math.max(0.1, 1 - al / 7) * (1 - side / spread); }
        if (far < 2.5) pen += (2.5 - far) * 1.5;      // (a wall right behind it: whatever is on it is in the picture's way)
        const toyBehind = Math.hypot(k.pos.x - cx, k.pos.z - cz) < 1.2 ? 0.5 : 0;
        const score = pen * 4 - Math.min(far, 14) * 0.5 - toyBehind + Math.abs(cd - 3.3) * 0.3;
        if (!best || score < best.score) best = { score, px, pz, cx, cz, hx, hz };
      }
    }
    if (!best) { const fx = j.fx || 0, fz = j.fz == null ? 1 : j.fz; best = { px: j.x + fz * (j.r + 1.1), pz: j.z - fx * (j.r + 1.1), cx: j.x + fx * 3.4, cz: j.z + fz * 3.4 }; }
    return best;
  },
  _tap(s) {
    if (!s || (this.play && this.play.t < T.end)) return;
    const k = this.k, j = s.j;
    // the glass: two knocks, and the bubbles go up
    k.synth.note(1850, 0.06, { type: 'sine', vol: 0.05 }); k.synth.note(1650, 0.07, { type: 'sine', vol: 0.045, at: 0.13 }); k.synth.noise(0.05, { vol: 0.03, lp: 3200 }); k.synth.noise(0.05, { vol: 0.025, lp: 3200, at: 0.13 });
    for (let i = 0; i < 8; i++) k.synth.note(500 + i * 90 + Math.random() * 60, 0.05, { type: 'sine', vol: 0.012, at: 0.25 + i * 0.07 });
    const R = k.plan.byId[j.room], fr = this._frame(s, k);
    const O = new THREE.Vector3(fr.px, s.fl + 0.55, fr.pz), fx0 = fr.cx - fr.px, fz0 = fr.cz - fr.pz, fl0 = Math.hypot(fx0, fz0) || 1;
    const F = new THREE.Vector3(fx0 / fl0, 0, fz0 / fl0), Rt = new THREE.Vector3(F.z, 0, -F.x), U = new THREE.Vector3(0, 1, 0);
    const cam = { at: new THREE.Vector3(fr.cx, s.fl + 1.15, fr.cz), look: new THREE.Vector3((fr.px + j.x) / 2, s.fl + 1.15, (fr.pz + j.z) / 2) };
    // the pieces: what they make (drawn now, so the portrait is of the toy as it is), where each starts, its size and colour
    const A = s.A, shape = A.make(A.N, k), n = Math.min(A.N, shape.length), geo = s.pts.geometry;
    const pos = geo.attributes.position, col = geo.attributes.aCol, size = geo.attributes.aSize, uu = geo.attributes.aU, aA = geo.attributes.aA, gl = geo.attributes.aGlint;
    const from = [], to = [], delay = [], spin0 = [];
    for (let q = 0; q < n; q++) {
      const sh = shape[q];
      if (A.from === 'jar') from.push(new THREE.Vector3(j.x + (Math.random() - 0.5) * j.r, j.y + 0.3 + Math.random() * (j.h - 0.5), j.z + (Math.random() - 0.5) * j.r));
      else { const a = Math.random() * TAU, r = 0.4 + Math.sqrt(Math.random()) * 1.7; let x = O.x + Math.cos(a) * r, z = O.z + Math.sin(a) * r; if (R) { x = Math.max(R.x0 + 0.2, Math.min(R.x1 - 0.2, x)); z = Math.max(R.z0 + 0.2, Math.min(R.z1 - 0.2, z)); } from.push(new THREE.Vector3(x, s.fl + 0.02, z)); }
      to.push(O.clone().addScaledVector(Rt, sh.u).addScaledVector(U, sh.v).addScaledVector(F, sh.w || 0));
      // the order they come in: an outline first, then the fill, sweeping across (the bell's stars stream out of the jar)
      const sweep = (sh.u / PW + 0.5) * 0.55 + (1 - sh.v / PH) * 0.25;
      delay.push((A.path === 'stream' ? q / n : (sh.edge ? 0.15 : 0.45) * Math.random() + sweep * 0.55) * T.spread);
      spin0.push(Math.random() * TAU);
      col.setXYZ(q, sh.c[0], sh.c[1], sh.c[2]); size.setX(q, A.size * (sh.big || (sh.edge ? 1.05 : 0.95)) * (0.85 + Math.random() * 0.3)); uu.setX(q, sh.u / PW + 0.5); aA.setX(q, 0); gl.setX(q, 0);
      pos.setXYZ(q, from[q].x, from[q].y, from[q].z);
    }
    geo.setDrawRange(0, n);
    for (const a of [pos, col, size, uu, aA, gl]) a.needsUpdate = true;
    this.play = { s, t: 0, O, F, Rt, U, from, to, delay, spin0, n, cam, fall: null, said: false };
    s.pts.visible = true; this.burst.visible = true;
    const first = !this.tapped.has(s.sp.id); this.tapped.add(s.sp.id); this._save();
    if (first && s.sp.id === 'bell') k.say('It liked being tapped.', 0, 3, true);
    [392, 523, 659].forEach((f, i) => k.synth.note(f * (1 + s.i * 0.06), 1.4, { type: 'sine', vol: 0.025, at: T.lift + i * 0.18 }));      // (and as the pieces lift, its own three notes)
    try { const G = k.G; if (G.tm && G.tm.event) G.tm.event('specimen', s.sp.id, {}); } catch { /* fine */ }
  },
  _playing(dt, k, calm) {
    const P = this.play, s = P.s, A = s.A, j = s.j; P.t += dt; const t = P.t, n = P.n;
    // the bubbles off the tap
    { const pos = this.burst.geometry.attributes.position, f0 = Math.min(1, t / 2.2);
      this.bub.forEach((b, i) => { const f = (b.ph + t * b.sp) % 1, a = b.a + f * 3; pos.setXYZ(i, j.x + Math.cos(a) * j.r * 0.8 * b.r, j.y + 0.1 + f * j.h * 0.9, j.z + Math.sin(a) * j.r * 0.8 * b.r); });
      pos.needsUpdate = true; this.burst.material.opacity = 0.9 * (1 - f0); if (t > 2.3) this.burst.visible = false; }
    // the pieces
    const geo = s.pts.geometry, pos = geo.attributes.position, aA = geo.attributes.aA, gl = geo.attributes.aGlint, sp = geo.attributes.aSpin, out = t > T.hold;
    if (out && !P.fall) P.fall = P.to.map(() => ({ vx: (Math.random() - 0.5) * 0.25, vz: (Math.random() - 0.5) * 0.25, sway: Math.random() * TAU, at: null, wait: Math.random() * 1.2 }));
    const spinA = A.spin ? Math.max(0, t - T.lift - T.fly - T.spread * 0.5) * (calm ? 0.18 : 0.35) : 0, cS = Math.cos(spinA), sS = Math.sin(spinA);
    for (let q = 0; q < n; q++) {
      const st = t - T.lift - P.delay[q], from = P.from[q], to = P.to[q];
      let x, y, z, alpha = 1, glint = 0, spin = P.spin0[q];
      if (st <= 0) { x = from.x; y = from.y; z = from.z; alpha = A.from === 'jar' ? 0 : 0.85; }
      else {
        const f = st < T.fly ? ease(st / T.fly) : 1, g2 = settleE(Math.min(1, st / T.fly));
        // up and over, the way this being moves things: an arc, a stream out of the jar, a whirl, hops, a flutter
        const mid = _v.set((from.x + to.x) / 2, Math.max(from.y, to.y) + 0.55, (from.z + to.z) / 2);
        if (A.path === 'vortex' || A.path === 'stream') { const a = (1 - f) * (A.path === 'vortex' ? 6 : 3) + q * 0.37, rr = (1 - f) * 0.8; mid.x = P.O.x + Math.cos(a) * rr; mid.z = P.O.z + Math.sin(a) * rr; mid.y = P.O.y + 0.7; }
        const iu = 1 - f; x = iu * iu * from.x + 2 * iu * f * mid.x + f * f * to.x; y = iu * iu * from.y + 2 * iu * f * mid.y + f * f * to.y; z = iu * iu * from.z + 2 * iu * f * mid.z + f * f * to.z;
        // the last of the way: into place with a little follow-through
        if (st > T.fly * 0.7) { const k3 = (g2 - 1) * 0.12; x += (to.x - from.x) * k3 * 0.15; y += (to.y - from.y) * k3; z += (to.z - from.z) * k3 * 0.15; }
        if (A.path === 'flutter' && f < 1) { x += Math.sin(st * 7 + q) * 0.07 * (1 - f) * P.Rt.x; z += Math.sin(st * 7 + q) * 0.07 * (1 - f) * P.Rt.z; y += Math.sin(st * 5.3 + q * 2) * 0.05 * (1 - f); }
        if (A.path === 'hop' && f < 1) y += Math.abs(Math.sin(f * Math.PI * 3)) * 0.12 * (1 - f);
        spin += st < T.fly ? st * (A.path === 'flutter' ? 6 : 9) : T.fly * 9;
        // a glint as it lands
        const land = st - T.fly; if (land > 0 && land < 0.6) glint = (1 - land / 0.6) * (calm ? 0.35 : 1);
        if (!calm && land > 0 && !out) y += Math.sin(t * 2 + q * 0.7) * 0.004;      // (held: breathing, a little)
      }
      if (A.spin && st > T.fly) { const dx0 = x - P.O.x, dz0 = z - P.O.z; x = P.O.x + dx0 * cS - dz0 * sS; z = P.O.z + dx0 * sS + dz0 * cS; }
      // let go: it drifts down, swaying like leaves, and fades as it settles
      if (out) {
        const fl = P.fall[q]; if (fl.at == null) fl.at = [x, y, z];
        const dtf = Math.max(0, t - T.hold - fl.wait), drop = (A.add ? 0.12 : 0.35) * Math.pow(dtf, 1.5);
        x = fl.at[0] + fl.vx * dtf + Math.sin(dtf * 2.2 + fl.sway) * 0.05 * Math.min(1, dtf); z = fl.at[2] + fl.vz * dtf; y = Math.max(s.fl + 0.015, fl.at[1] - drop);
        alpha = Math.max(0, 1 - Math.max(0, t - (T.end - 1.6)) / 1.6); spin += dtf * 3;
      }
      pos.setXYZ(q, x, y, z); aA.setX(q, alpha); gl.setX(q, glint); sp.setX(q, spin);
    }
    pos.needsUpdate = aA.needsUpdate = gl.needsUpdate = sp.needsUpdate = true;
    // held: the picture glows, and a band of light runs across it once
    { const U2 = s.pts.material.uniforms, h0 = T.lift + T.spread + T.fly; U2.uCalm.value = calm ? 1 : 0;
      U2.uHold.value = t < h0 ? 0 : t < T.hold ? Math.min(1, (t - h0) / 0.8) : Math.max(0, 1 - (t - T.hold) / 1.0);
      U2.uSweep.value = calm ? -1 : t < h0 ? -1 : -0.3 + (t - h0) / 2.4 * 1.6;
      const r = k.G.renderer, c = k.G.camera; if (r && c) U2.uScale.value = r.getContext().drawingBufferHeight / (2 * Math.tan(c.fov * Math.PI / 360)); }
    // the bell's brightest stars joined, while it holds
    if (s.lines) {
      const show = t > T.lift + T.spread + T.fly && t < T.hold + 0.6;
      s.lines.visible = show;
      if (show) { const lp = s.lines.geometry.attributes.position, base = n - NODES.length - 140; let w = 0;
        for (let q = 0; q < NODES.length - 1; q++) { const a = P.to[base + q], b = P.to[base + q + 1]; if (!a || !b) continue; const jump = Math.hypot(NODES[q][0] - NODES[q + 1][0], NODES[q][1] - NODES[q + 1][1]) > 46; lp.setXYZ(w * 2, a.x, a.y, a.z); lp.setXYZ(w * 2 + 1, jump ? a.x : b.x, jump ? a.y : b.y, jump ? a.z : b.z); w++; }
        lp.needsUpdate = true; s.lines.geometry.setDrawRange(0, w * 2);
        s.lines.material.opacity = Math.min(0.5, (t - (T.lift + T.spread + T.fly)) * 0.35) * (t > T.hold ? Math.max(0, 1 - (t - T.hold) / 0.6) : 1); }
    }
    // the camera stands back to see it while it is made (unless the toy has gone off)
    const p = k.pos, near = Math.hypot(p.x - j.x, p.z - j.z) < 3.4;
    if (near && t < T.hold + 1.2 && k.G.view !== 'fpv') k.camClose = { at: P.cam.at, look: P.cam.look, fov: 60 };
    // finished: a line from the Director's notes; all five seen, a secret
    if (!P.said && t > T.hold - 1.5) {
      P.said = true; k.say(s.sp.after, 0, 4, true);
      k.synth.chime([523, 659, 784, 1047].map(f => f * (1 + s.i * 0.06)), { gap: 0.12, dur: 1.6, vol: 0.022 });
      if (!this.seen.has(s.sp.id)) { this.seen.add(s.sp.id); this._save(); if (this.seen.size >= SPECIES.length && k.find('specimens')) k.say('Five works, made for you.', 3); }
    }
    if (t >= T.end) { s.pts.visible = false; if (s.lines) s.lines.visible = false; this.play = null; }
  },

  spots() { return (this.jars || []).map((j, i) => ({ kind: 'secret', id: 'specimens', name: `${SPECIES[i % SPECIES.length].title}: tap the glass`, x: j.x, y: j.y, z: j.z })); },
  reset() { if (this.play) { this.play.s.pts.visible = false; if (this.play.s.lines) this.play.s.lines.visible = false; this.play = null; } if (this.burst) this.burst.visible = false; },
  fresh() { this.seen.clear(); this.tapped.clear(); this._save(); },
});
