// The deer of the Joyous Banquet of Guo Ziyi (src/life/36610-joyous-banquet-guo-ziyi.js), and the stag that gets out of
// it (src/escape/stag.js), drawn as that screen's painter drew his pair on the hill behind the garden wall, by the red
// plum: a warm brown laid on thin, darker along the back, pale at the belly and the throat, a fine ink line round all of
// it, the dark eye and muzzle, the stag's pale antlers.
//
// Made of the marks of src/life/gongbi.js (a wash, a line that is the form's shell turned inside out, flat cards cut
// from an atlas), with an atlas of its own (deerAtlas(): an ear, a blot for the eye and the spots, the tail), and its colour laid on flat (deerPaint()).
//
//   deerGeosJob(c, { stag })  a deer in parts, made a part at a time (a generator; deerGeos() makes it all at once):
//                             body, three lengths of neck, head (with antlers for the stag), two ears, tail, and per leg
//                             an upper and a lower length and a hoof (front and hind are different)
//   deerList(geos) / deerParts(add, ids) / showDeer(rig, D, on)
//   newDeerPose(), poseDeer(rig, D, P)        P: see POSE below
//   pace(P, ph, stride, go, calm)            its walk: four legs, each in turn, the head nodding
//   DNECK                                    the neck's shapes
import * as THREE from 'three';
import { canvasTexture } from '../paintlife.js';
import { Ink, loft, ribbon, tube, inkPaint } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ------------------------------------------------------------------ the atlas --
// gongbi.js's layout (eight cells of 128 by 256 in each of two rows; a mark's root at the foot of its cell, its tip at the
// top), so its ribbon() cuts from it; cell 0 is solid white, as there.
const COLS = 8, ROWS = 2, CW = 128, CH = 256;
export const DC = { solid: 0, hair: 1, ear: 2, blot: 3, hoof: 4, tail: 5 };
let _atlas = null;
export function deerAtlas() {
  if (_atlas) return _atlas;
  _atlas = canvasTexture(COLS * CW, ROWS * CH, g => {
    let s = 36611; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const cell = (i, draw) => { g.save(); g.translate((i % COLS) * CW, Math.floor(i / COLS) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); draw(); g.restore(); };
    const lin = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; };
    cell(DC.solid, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH); });
    // a lock of short hair: a soft tapering shape in the wash's own colour (the vertex colour), with a few fine ink hairs
    // drawn down it and its tip a little darker, as his hair strokes are
    cell(DC.hair, () => {
      const path = () => { g.beginPath(); g.moveTo(34, 254); g.bezierCurveTo(14, 180, 26, 80, 62, 6); g.bezierCurveTo(100, 80, 112, 180, 94, 254); g.closePath(); };
      path(); g.fillStyle = lin(0, 254, 0, 6, [[0, '#f2f0ec'], [0.6, '#ffffff'], [1, '#dcd6cc']]); g.fill();
      g.save(); path(); g.clip(); g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = 36 + i * 7 + (R() - 0.5) * 4; g.strokeStyle = `rgba(48,30,18,${0.18 + 0.2 * R()})`; g.lineWidth = 1.2 + R(); g.beginPath(); g.moveTo(x, 250); g.quadraticCurveTo(x + (64 - x) * 0.4, 130, 62 + (R() - 0.5) * 10, 18 + 30 * R()); g.stroke(); }
      g.restore();
    });
    // an ear: a long leaf, dark-edged, pale and a little pink inside
    cell(DC.ear, () => {
      const path = () => { g.beginPath(); g.moveTo(50, 254); g.bezierCurveTo(4, 190, 10, 70, 64, 8); g.bezierCurveTo(118, 70, 124, 190, 78, 254); g.closePath(); };
      path(); g.fillStyle = '#ffffff'; g.fill();
      g.beginPath(); g.moveTo(58, 240); g.bezierCurveTo(26, 180, 32, 90, 64, 40); g.bezierCurveTo(96, 90, 102, 180, 70, 240); g.closePath(); g.fillStyle = 'rgba(232,206,196,0.9)'; g.fill();
      path(); g.strokeStyle = 'rgba(30,20,14,0.95)'; g.lineWidth = 5; g.stroke();
    });
    // a blot: an eye, a nose, the dark of the muzzle (in the middle half of the cell)
    cell(DC.blot, () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 52 * (0.9 + 0.1 * Math.sin(a * 3 + 1)); g.lineTo(64 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fff'; g.fill(); });
    // a hoof, seen side on: two dark toes
    cell(DC.hoof, () => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(20, 250); g.lineTo(40, 120); g.lineTo(88, 120); g.lineTo(108, 250); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 140); g.stroke(); });
    // the tail: brown above, white below and round its edge
    cell(DC.tail, () => {
      const path = () => { g.beginPath(); g.moveTo(40, 254); g.bezierCurveTo(10, 170, 22, 60, 64, 10); g.bezierCurveTo(106, 60, 118, 170, 88, 254); g.closePath(); };
      path(); g.fillStyle = '#f4f1ea'; g.fill();
      g.beginPath(); g.moveTo(54, 254); g.bezierCurveTo(40, 170, 46, 80, 64, 40); g.bezierCurveTo(82, 80, 88, 170, 74, 254); g.closePath(); g.fillStyle = '#7a5434'; g.fill();
      path(); g.strokeStyle = 'rgba(30,20,14,0.8)'; g.lineWidth = 3.5; g.stroke();
    });
  });
  _atlas.anisotropy = 4;
  return _atlas;
}
// The deer's material: gongbi.js's marks (a fill, a line, cards) on the deer's atlas, but laid on flat, as colour is
// laid on silk: no light and shade on the form, only its own colour (uFlat: how bright it shows in the dark room), so
// that the line round it does the drawing.
export function deerPaint(o = {}) {
  const m = inkPaint({ edge: 1, ...o }); m.map = deerAtlas();
  const u = m.userData.u; u.uFlat = { value: o.flat == null ? 0.6 : o.flat };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = sh => {
    prev(sh); sh.uniforms.uFlat = u.uFlat;
    // (flat, but as pigment on silk: the weave's fine grain, and the wash a very little uneven, both fixed to the animal)
    sh.fragmentShader = 'uniform float uFlat;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = diffuseColor.rgb * uFlat;
  if (vInk.x < 0.5 || vInk.x > 1.5) {
    vec3 sq = vObj * 170.0;
    float weave = 0.5 + 0.25 * sin(sq.x + sq.z) * sin(sq.y * 1.07) + 0.25 * sin(sq.y + sq.z * 0.9) * sin(sq.x * 1.13);
    float wash = sin(vObj.x * 37.0 + vObj.y * 23.0 + 1.3) * sin(vObj.y * 41.0 - vObj.z * 29.0) + 0.5 * sin(vObj.z * 53.0 + vObj.x * 19.0);
    outgoingLight *= 0.95 + 0.07 * weave + 0.035 * wash;
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gongbi-flat';
  return m;
}

// ------------------------------------------------------------------ its measures --
// Its own frame: z the way it faces, y up, the origin on the ground between its feet. Metres, for a deer about 0.4 m at
// the shoulder (scaled by the pose's s). His deer: a short body on long slender legs, a short neck, a small head with
// large ears, a short tail; the stag's antlers rising up and a little forward from the crown.
const BODY = [
  { z: -0.2, y: 0.008, rx: 0.024, ry: 0.03, rb: 0.026 }, { z: -0.182, y: 0.006, rx: 0.05, ry: 0.058, rb: 0.05 }, { z: -0.13, y: 0.002, rx: 0.062, ry: 0.068, rb: 0.06 },
  { z: -0.06, y: 0.0, rx: 0.062, ry: 0.066, rb: 0.06 }, { z: 0.01, y: 0.002, rx: 0.063, ry: 0.066, rb: 0.074 }, { z: 0.08, y: 0.006, rx: 0.061, ry: 0.068, rb: 0.09 },
  { z: 0.13, y: 0.012, rx: 0.053, ry: 0.064, rb: 0.086 }, { z: 0.168, y: 0.02, rx: 0.037, ry: 0.05, rb: 0.06 }, { z: 0.19, y: 0.028, rx: 0.014, ry: 0.022, rb: 0.02 },
];
export const DEER = {
  bodyY: 0.33,                                      // the body's middle above the ground, standing
  neck: [0.06, 0.057, 0.054], neckR: [0.042, 0.033, 0.026, 0.022], neckAt: [0, 0.045, 0.14],
  front: { at: [0.036, -0.03, 0.11], up: 0.15, low: 0.155 },     // the leg from the elbow to the knee, and the knee to the hoof
  hind: { at: [0.042, -0.005, -0.135], up: 0.17, low: 0.17 },   // from the stifle to the hock, and the hock to the hoof
  hoof: 0.014, tailAt: [0, 0.04, -0.19],
};
// A point on the body's skin: z along it, phi round it from the top (radians), and the way out.
function skin(z, phi, p, n) {
  let i = 0; while (i < BODY.length - 2 && BODY[i + 1].z < z) i++;
  const a = BODY[i], b = BODY[i + 1], k = clamp((z - a.z) / (b.z - a.z), 0, 1), L = (q, w) => q + (w - q) * k;
  const rx = L(a.rx, b.rx), ry = L(a.ry, b.ry), rb = L(a.rb, b.rb), y = L(a.y, b.y), cs = Math.cos(phi), sn = Math.sin(phi), rv = cs >= 0 ? ry : rb;
  p.set(rx * sn, y + rv * cs, z);
  if (n) n.set(sn / rx, cs / rv, 0).normalize();
  return p;
}
// A smooth closed form as gongbi.js's loft() makes one, but with his line: the shell round it is the same width all the
// way round (a sure, thin, even line, not a brush's swelling one). Its colour is laid on by the quad, not the corner:
// col(P, N, into, ang) is asked once for each quad at its middle (ang: how far round its ring, from +x towards +y), so
// where two colours meet the edge runs clean along the form's own lines. Returns the rings ([section][column] points),
// for a drawn edge to follow.
const SOLID_UV = [0.0625, 0.75];
function form(G, secs, n, col, { M = null, line = 0.003, ink, cap = 0.35 } = {}) {
  const m = secs.length, pos = [], idx = [];
  for (let i = 0; i < m; i++) { const q = secs[i]; for (let j = 0; j < n; j++) { const a = j / n * TAU, sn = Math.sin(a); pos.push((q.x || 0) + q.rx * Math.cos(a), (q.y || 0) + (sn >= 0 ? q.ry : (q.rb == null ? q.ry : q.rb)) * sn, q.z); } }
  const f = secs[0], l = secs[m - 1], p0 = pos.length / 3; pos.push(f.x || 0, f.y || 0, f.z - cap * Math.min(f.rx, f.ry), l.x || 0, l.y || 0, l.z + cap * Math.min(l.rx, l.ry));
  const quad = [];      // (for each triangle: the quad it belongs to, as [i, j], so both halves of a quad share a colour)
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); quad.push(i + 0.5, j + 0.5, i + 0.5, j + 0.5); }
  for (let j = 0; j < n; j++) { idx.push(p0, (j + 1) % n, j); idx.push(p0 + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n); quad.push(0, j + 0.5, m - 1, j + 0.5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (M) g.applyMatrix4(M);
  const P = g.attributes.position, N = g.attributes.normal, cc = new THREE.Color(), pv = V(), nv = V(), pc = V(), nc = V();
  for (let q = 0; q < idx.length; q += 3) {
    pc.set(0, 0, 0); nc.set(0, 0, 0);
    for (let o = 0; o < 3; o++) { pv.fromBufferAttribute(P, idx[q + o]); nv.fromBufferAttribute(N, idx[q + o]); pc.add(pv); nc.add(nv); }
    pc.multiplyScalar(1 / 3); nc.normalize(); col(pc, nc, cc, quad[(q / 3) * 2 + 1] / n * TAU);
    for (let o = 0; o < 3; o++) { pv.fromBufferAttribute(P, idx[q + o]); nv.fromBufferAttribute(N, idx[q + o]); G.vert(pv, nv, cc, SOLID_UV[0], SOLID_UV[1], 0, -1); }
  }
  if (line > 0) for (let q = 0; q < idx.length; q += 3) for (const o of [0, 2, 1]) { pv.fromBufferAttribute(P, idx[q + o]); nv.fromBufferAttribute(N, idx[q + o]); pv.addScaledVector(nv, line); G.vert(pv, nv, ink, SOLID_UV[0], SOLID_UV[1], 1, -1); }
  const rings = []; for (let i = 0; i < m; i++) { const r = []; for (let j = 0; j < n; j++) { pv.fromBufferAttribute(P, i * n + j); nv.fromBufferAttribute(N, i * n + j); r.push({ p: pv.clone(), n: nv.clone() }); } rings.push(r); }
  g.dispose();
  return rings;
}
// A fine ink line drawn along points on a form (each { p, n }), lifted just off it: a drawn edge, or an inner line.
function inkLine(G, pts, w, ink, lift = 0.0012) {
  const sp = pts.map(q => q.p.clone().addScaledVector(q.n, lift)), face = V();
  for (const q of pts) face.add(q.n); face.normalize();
  ribbon(G, sp, w, face, DC.solid, ink, { kind: 2 });
}
// A line with body and his line round it: a tube, and a tube a little wider seen only from inside (the outline).
function stem(G, pts, r, sides, col, ink, line = 0.0022) {
  tube(G, pts, r, sides, col);
  // (the outline tube turned inside out, as loft()'s shell is: each triangle's corners the other way round)
  const T = new Ink(); tube(T, pts, r.map(x => x + line), sides, ink, { kind: 1 });
  for (let t = 0; t < T.P.length / 9; t++) for (const o of [0, 2, 1]) { const v = t * 3 + o; G.P.push(T.P[v * 3], T.P[v * 3 + 1], T.P[v * 3 + 2]); G.N.push(T.N[v * 3], T.N[v * 3 + 1], T.N[v * 3 + 2]); G.C.push(T.C[v * 3], T.C[v * 3 + 1], T.C[v * 3 + 2]); G.U.push(T.U[v * 2], T.U[v * 2 + 1]); G.K.push(T.K[v * 3], T.K[v * 3 + 1], T.K[v * 3 + 2]); }
}

export function deerGeos(c, o) { const g = deerGeosJob(c, o); let r; do r = g.next(); while (!r.done); return r.value; }
export function* deerGeosJob(c, { seed = 11, stag = true } = {}) {
  let s = seed * 7919 + 17; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  // his colours, laid flat: a plain dull brown, a little darker along the back, a pale belly and throat with a clean
  // edge, a faint paler dapple, dark ink
  const K = {
    coat: c('#7c5838', 0.08), back: c('#654629', 0.08), pale: c('#d9c7a6', 0.05), spot: c('#9a7651', 0.06), dark: c('#3a2617', 0.04),
    ink: new THREE.Color(0x1d120b), horn: c('#b08a5c', 0.05), hoof: c('#2c2119', 0.03), one: new THREE.Color(1, 1, 1),
  };
  const out = {}, p = V(), n = V();
  const LINE = 0.0028;
  // flat: the coat, a little darker along the back, the pale of the belly underneath; each by how far round its ring
  // the quad lies, so the edges between them run clean along the form
  const coat = (ang, into, belly = true) => { const sn = Math.sin(ang); return into.copy(belly && sn < -0.66 ? K.pale : sn > 0.83 ? K.back : K.coat); };

  // ---- the body: the flat coat, the pale belly, and his white spots in rows along the flank
  { const G = new Ink();
    const rings = form(G, BODY, 18, (P, N, into, ang) => { coat(ang, into); if (P.z < -0.183 && Math.sin(ang) < 0.5) into.copy(K.pale); return into; }, { line: LINE, ink: K.ink });
    yield;
    // (the belly's edge, drawn: along the two lines of the form where the pale meets the coat, from the chest to the flank)
    for (const j of [11, 16]) inkLine(G, rings.slice(1, 8).map(r => r[j]), 0.0011, K.ink);
    // (and his few fine inner lines: the shoulder's curve down from the withers, the haunch's round the thigh)
    for (const side of [-1, 1]) {
      const at = (z, ph) => { skin(z, side * ph, p, n); return { p: p.clone(), n: n.clone() }; };
      inkLine(G, [at(0.105, 0.55), at(0.112, 0.9), at(0.108, 1.25), at(0.098, 1.6), at(0.085, 1.9)], 0.0009, K.ink);
      inkLine(G, [at(-0.07, 0.75), at(-0.1, 1.05), at(-0.125, 1.35), at(-0.14, 1.65), at(-0.142, 1.95)], 0.0009, K.ink);
    }
    // (the dapple: two loose rows along the flank, small, only a little paler than the coat)
    for (const side of [-1, 1]) for (const [phi, n0, z0, z1, r0] of [[0.9, 5, 0.1, -0.13, 0.005], [1.3, 5, 0.08, -0.14, 0.0048]]) for (let i = 0; i < n0; i++) {
      const z = z0 + (z1 - z0) * (i + 0.25 * (R() - 0.5)) / (n0 - 1), ph = side * (phi + (R() - 0.5) * 0.08); skin(z, ph, p, n);
      const up = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), r = r0 * (0.85 + 0.3 * R()), cen = V(p.x + n.x * 0.0012, p.y + n.y * 0.0012, p.z + n.z * 0.0012);
      ribbon(G, [cen.clone().addScaledVector(up, -r), cen.clone().addScaledVector(up, r)], r, n.clone(), DC.blot, K.spot, { v: [0.25, 0.75] });
    }
    out.body = G.drawnIn().geo(); }
  yield;

  // ---- the neck, in three: short, all one colour (a pale throat read as a hard wedge when the head went up)
  out.neck = DEER.neck.map((len, i) => {
    const G = new Ink(), r0 = DEER.neckR[i], r1 = DEER.neckR[i + 1];
    form(G, [{ z: -r0 * 0.8, rx: r0 * 0.55, ry: r0 * 0.6 }, { z: -r0 * 0.4, rx: r0 * 0.82, ry: r0 * 0.92 }, { z: 0, rx: r0 * 0.86, ry: r0 }, { z: len * 0.5, rx: (r0 + r1) * 0.43, ry: (r0 + r1) / 2 }, { z: len, rx: r1 * 0.86, ry: r1 }, { z: len + r1 * 0.5, rx: r1 * 0.72, ry: r1 * 0.85 }, { z: len + r1 * 0.85, rx: r1 * 0.45, ry: r1 * 0.5 }], 12,
      (P, N, into, ang) => coat(ang, into, false), { line: LINE * 0.9, ink: K.ink });
    return G.drawnIn().geo();
  });
  yield;

  // ---- the head: small, a short face to a dark muzzle, the eye with its line; the stag's antlers
  { const G = new Ink();
    form(G, [{ z: -0.026, y: 0.005, rx: 0.016, ry: 0.018 }, { z: -0.01, y: 0.007, rx: 0.025, ry: 0.027, rb: 0.023 }, { z: 0.016, y: 0.003, rx: 0.024, ry: 0.025, rb: 0.021 }, { z: 0.048, y: -0.005, rx: 0.017, ry: 0.018, rb: 0.016 }, { z: 0.076, y: -0.012, rx: 0.012, ry: 0.013, rb: 0.012 }, { z: 0.092, y: -0.015, rx: 0.009, ry: 0.009, rb: 0.009 }], 14,
      (P, N, into, ang) => { coat(ang, into, false); if (P.z > 0.078) into.copy(K.dark); return into; }, { line: LINE * 0.85, ink: K.ink, cap: 0.5 });
    for (const side of [-1, 1]) {
      const f = V(side, 0.2, 0.15).normalize();
      ribbon(G, [V(side * 0.0228, 0.0085, 0.013), V(side * 0.0228, 0.0175, 0.013)], 0.0062, f, DC.blot, K.ink, { v: [0.25, 0.75], lift: 0.0015 });
      ribbon(G, [V(side * 0.0232, 0.0128, 0.0145), V(side * 0.0232, 0.0152, 0.0145)], 0.0016, f, DC.blot, K.one, { v: [0.25, 0.75], lift: 0.0026 });
    }
    if (stag) for (const side of [-1, 1]) {
      // his antlers: from the crown up and a little out, curving forward, a brow tine forward low, a second tine forward
      // halfway up, and the beam's top forked
      const beam = [V(side * 0.013, 0.022, -0.004), V(side * 0.02, 0.06, -0.002), V(side * 0.028, 0.1, 0.006), V(side * 0.032, 0.14, 0.02), V(side * 0.03, 0.17, 0.036)];
      stem(G, beam, [0.0052, 0.0044, 0.0036, 0.003, 0.0018], 6, K.horn, K.ink);
      stem(G, [V(side * 0.018, 0.046, -0.002), V(side * 0.022, 0.058, 0.022), V(side * 0.022, 0.066, 0.04)], [0.0034, 0.0026, 0.0014], 5, K.horn, K.ink);
      stem(G, [V(side * 0.029, 0.108, 0.008), V(side * 0.034, 0.126, 0.03), V(side * 0.035, 0.138, 0.048)], [0.003, 0.0024, 0.0013], 5, K.horn, K.ink);
      stem(G, [V(side * 0.032, 0.148, 0.024), V(side * 0.038, 0.17, 0.018), V(side * 0.04, 0.188, 0.012)], [0.0026, 0.002, 0.0012], 5, K.horn, K.ink);
    }
    out.head = G.drawnIn().geo(); }
  yield;
  // ---- an ear: a large leaf with its ink edge, on its own so it can turn
  // (and a second leaf across it, so seen edge-on it is still an ear, not a sliver)
  { const G = new Ink(); ribbon(G, [V(0, 0, 0), V(0, 0.032, 0), V(0, 0.062, 0)], [0.012, 0.019, 0.006], V(0, 0, 1), DC.ear, K.coat.clone()); ribbon(G, [V(0, 0, 0), V(0, 0.032, 0.002), V(0, 0.06, 0)], [0.008, 0.012, 0.004], V(1, 0, 0), DC.ear, K.coat.clone()); out.ear = G.drawnIn().geo(); }
  // ---- the tail: short, white under, with its line
  { const G = new Ink(); ribbon(G, [V(0, 0, 0), V(0, -0.02, -0.01), V(0, -0.042, -0.013)], [0.013, 0.016, 0.01], V(0, 0.3, -1).normalize(), DC.tail, K.one); out.tail = G.drawnIn().geo(); }

  // ---- the legs: slender, each hangs down its own -y from its joint, a little fuller at the joint below (drawn by the
  // line as a knee or a hock), and a small dark hoof
  const down = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  const leg = (len, r0, r1, joint) => { const G = new Ink(); form(G, [{ z: -r0 * 0.6, rx: r0 * 0.7, ry: r0 * 0.7 }, { z: 0, rx: r0, ry: r0 * 1.15 }, { z: len * 0.4, rx: (r0 + r1) * 0.52, ry: (r0 + r1) * 0.6 }, { z: len * 0.88, rx: r1, ry: r1 * 1.1 }, { z: len, rx: r1 * joint, ry: r1 * joint * 1.15 }, { z: len + r1 * 0.7, rx: r1 * 0.8, ry: r1 * 0.85 }], 8, (P, N, into) => into.copy(K.coat), { M: down, line: LINE * 0.75, ink: K.ink }); return G.drawnIn().geo(); };
  out.frontUp = leg(DEER.front.up, 0.017, 0.0072, 1.35); out.frontLow = leg(DEER.front.low, 0.0062, 0.0056, 1.2);
  yield;
  out.hindUp = leg(DEER.hind.up, 0.022, 0.0075, 1.45); out.hindLow = leg(DEER.hind.low, 0.0064, 0.0056, 1.2);
  { const G = new Ink(); form(G, [{ z: -0.01, rx: 0.0068, ry: 0.0078 }, { z: 0.0, rx: 0.0085, ry: 0.01 }, { z: 0.013, rx: 0.009, ry: 0.012, y: -0.002 }, { z: 0.02, rx: 0.006, ry: 0.008, y: -0.003 }], 8, (P, N, into) => into.copy(K.hoof), { line: LINE * 0.5, ink: K.ink });
    out.hoof = G.drawnIn().geo(); }
  out.K = K;
  return out;
}

// The order the parts go into a rig: body, neck0-2, head, ear, tail, frontUp, frontLow, hindUp, hindLow, hoof.
export function deerList(g) { return [g.body, ...g.neck, g.head, g.ear, g.tail, g.frontUp, g.frontLow, g.hindUp, g.hindLow, g.hoof]; }
export const DEER_N = 12;
// legs: 0 left front, 1 right front, 2 left hind, 3 right hind
export function deerParts(add, ids) {
  return { body: add(ids[0]), neck: [add(ids[1]), add(ids[2]), add(ids[3])], head: add(ids[4]), ear: [add(ids[5]), add(ids[5])], tail: add(ids[6]),
    up: [add(ids[7]), add(ids[7]), add(ids[9]), add(ids[9])], low: [add(ids[8]), add(ids[8]), add(ids[10]), add(ids[10])], hoof: [add(ids[11]), add(ids[11]), add(ids[11]), add(ids[11])] };
}
export const DEER_PARTS = 20;       // rig instances one deer takes
export function showDeer(rig, D, on) {
  rig.show(D.body, on); rig.show(D.head, on); rig.show(D.tail, on);
  for (const i of D.neck) rig.show(i, on); for (const i of D.ear) rig.show(i, on);
  for (let k = 0; k < 4; k++) { rig.show(D.up[k], on); rig.show(D.low[k], on); rig.show(D.hoof[k], on); }
}

// POSE: what poseDeer reads.
//   x, y, z, yaw, s         where it is, which way it faces, its size
//   lift, fwd, pitch, roll  the body: above its standing height, carried forward, nose down (+), its +x side up
//   neck [3], neckYaw, head, headYaw, headRoll
//   ears [l, r]             { turn (round to the side, + back), droop }
//   tail                    0 down .. 1 up (flagged)
//   feet [lf, rf, lh, rh]   { x, y, z (its own frame: y above the ground), lift (how far the hoof is tipped up, 0..1),
//                           px, py, pz (the way its joint bends: the knee forward, the hock back, unless told otherwise) }
export const newDeerPose = () => ({ x: 0, y: 0, z: 0, yaw: 0, s: 1, lift: 0, fwd: 0, pitch: 0, roll: 0, neck: [0, 0, 0], neckYaw: 0, head: 0, headYaw: 0, headRoll: 0,
  ears: [{ turn: 0, droop: 0 }, { turn: 0, droop: 0 }], tail: 0, feet: [0, 1, 2, 3].map(k => ({ x: 0, y: 0, z: 0, lift: 0, px: 0, py: 0, pz: k < 2 ? 1 : -1 })) });
// The neck's shapes: three bends and the head's (radians; a bend up is negative; the first is at the shoulders).
export const DNECK = {
  rest: [-0.95, -0.12, 0.1, 1.2],          // standing easy, the head up
  alert: [-1.2, -0.12, 0.0, 1.3],          // up and alert
  walk: [-0.72, -0.08, 0.1, 1.05],
  graze: [0.28, 0.42, 0.42, 0.42],         // the muzzle down to the ground in front
  drink: [0.9, 0.35, 0.15, -0.1],         // the muzzle down to the water in front of its forefeet (drinkDown() has the whole pose)
  look: [-1.3, -0.25, -0.2, 0.6],          // up, looking up at something above it
  lie: [-0.7, -0.1, 0.12, 1.15],           // lying down, the head up
  groom: [-0.2, 0.4, 0.6, 1.0],            // round to its own flank
};
export function neckMix(P, a, b, k) { for (let i = 0; i < 3; i++) P.neck[i] = a[i] + (b[i] - a[i]) * k; P.head = a[3] + (b[3] - a[3]) * k; return P; }
export function neckAdd(P, a, k) { for (let i = 0; i < 3; i++) P.neck[i] += (a[i] - P.neck[i]) * k; P.head += (a[3] - P.head) * k; return P; }

const _root = new THREE.Matrix4(), _body = new THREE.Matrix4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _l = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _p = V(), _sc = V(1, 1, 1);
const _h = V(), _f = V(), _d1 = V(), _d2 = V(), _x = V(), _y = V(), _z = V(), _k = V(), _pole = V(), _jnt = V(), FWD = V(0, 0, 1);
const local = (out, x, y, z, yaw, pitch, roll) => out.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _sc.set(1, 1, 1));
function aim(out, parent, at, dir) {
  _y.copy(dir).multiplyScalar(-1); _x.crossVectors(_y, FWD); if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _y).normalize();
  _l.makeBasis(_x, _y, _z).setPosition(at); return out.multiplyMatrices(parent, _l);
}
export function poseDeer(rig, D, P) {
  const Z = DEER;
  _root.compose(_p.set(P.x, P.y, P.z), _q.setFromEuler(_e.set(0, P.yaw, 0, 'YXZ')), _sc.setScalar(P.s)); _sc.set(1, 1, 1);
  local(_l, 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll); _body.multiplyMatrices(_root, _l); rig.mat(D.body, _body);
  local(_l, Z.tailAt[0], Z.tailAt[1], Z.tailAt[2], 0, -0.5 - 1.2 * (P.tail || 0), 0); rig.mat(D.tail, _m.multiplyMatrices(_body, _l));
  // the neck and the head (the turn of the neck shared out along it, about each length's own upright)
  const ny = P.neckYaw / 3.4; let cum = P.pitch + P.neck[0];
  local(_l, Z.neckAt[0], Z.neckAt[1], Z.neckAt[2], ny * Math.cos(cum), P.neck[0], -ny * Math.sin(cum)); _m.multiplyMatrices(_body, _l); rig.mat(D.neck[0], _m);
  for (let i = 1; i < 3; i++) { cum += P.neck[i]; local(_l, 0, 0, Z.neck[i - 1], ny * Math.cos(cum), P.neck[i], -ny * Math.sin(cum)); _m2.multiplyMatrices(_m, _l); _m.copy(_m2); rig.mat(D.neck[i], _m); }
  cum += P.head; const hy = ny + P.headYaw;
  local(_l, 0, 0, Z.neck[2], hy * Math.cos(cum), P.head, P.headRoll - hy * Math.sin(cum)); _m2.multiplyMatrices(_m, _l); rig.mat(D.head, _m2);
  // (the ears, at the poll, out to the sides and up, turning)
  for (let k = 0; k < 2; k++) { const side = k ? 1 : -1, e = P.ears[k]; local(_l, side * 0.022, 0.026, -0.016, side * (0.5 + 0.8 * e.turn), -0.3, -side * (1.05 + 0.5 * e.droop)); rig.mat(D.ear[k], _m.multiplyMatrices(_m2, _l)); }
  // the legs: from the elbow or the stifle to the hoof, two lengths; the joint between them bends the way the foot's pole
  // says (the knee forward, the hock back; lying, the hocks out to the side)
  local(_l, 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll);
  for (let k = 0; k < 4; k++) {
    const side = k % 2 ? 1 : -1, hind = k >= 2, L = hind ? Z.hind : Z.front, ft = P.feet[k];
    _h.set(side * L.at[0], L.at[1], L.at[2]).applyMatrix4(_l); _f.set(ft.x, ft.y + Z.hoof, ft.z);
    _k.subVectors(_f, _h); let D2 = _k.length(); const a = L.up, b = L.low;
    if (D2 > (a + b) * 0.998) D2 = (a + b) * 0.998; if (D2 < Math.abs(a - b) + 0.02) D2 = Math.abs(a - b) + 0.02;
    _k.normalize(); _f.copy(_h).addScaledVector(_k, D2);
    // (the bend: the pole, less its part along the leg)
    _pole.set(ft.px, ft.py, ft.pz); _pole.addScaledVector(_k, -_pole.dot(_k)); if (_pole.lengthSq() < 1e-8) _pole.set(0, 0, hind ? -1 : 1).addScaledVector(_k, -_k.z * (hind ? -1 : 1)); _pole.normalize();
    const c1 = clamp((a * a + D2 * D2 - b * b) / (2 * a * D2), -1, 1), s1 = Math.sqrt(1 - c1 * c1);
    _d1.copy(_k).multiplyScalar(c1).addScaledVector(_pole, s1);
    _jnt.copy(_h).addScaledVector(_d1, a); _d2.subVectors(_f, _jnt).normalize();
    aim(_m, _root, _h, _d1); rig.mat(D.up[k], _m);
    aim(_m, _root, _jnt, _d2); rig.mat(D.low[k], _m);
    _jnt.addScaledVector(_d2, b); local(_l, _jnt.x, _jnt.y - Z.hoof * 0.6, _jnt.z, 0, -1.1 * (ft.lift || 0), 0); rig.mat(D.hoof[k], _m.multiplyMatrices(_root, _l));
    local(_l, 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll);
  }
}
// Where the hooves stand, standing square.
const STAND = [[-0.04, 0.128], [0.04, 0.128], [-0.044, -0.152], [0.044, -0.152]];
export function stand(P) { for (let k = 0; k < 4; k++) { const f = P.feet[k]; f.x = STAND[k][0]; f.z = STAND[k][1]; f.y = 0; f.lift = 0; f.px = 0; f.py = 0; f.pz = k < 2 ? 1 : -1; } return P; }
// Its walk: each leg in turn (left hind, left front, right hind, right front), a hoof lifted and swung forward while the
// other three bear it; the body rocks a little and the head nods. ph: strides taken; stride in metres. Returns the nod.
const PHASE = [0.25, 0.75, 0.0, 0.5];
export function pace(P, ph, stride = 0.24, go = 1, calm = false) {
  const half = stride * 0.5 * go;
  for (let k = 0; k < 4; k++) {
    const f = ((ph + PHASE[k]) % 1 + 1) % 1, ft = P.feet[k];
    ft.x = STAND[k][0]; ft.lift = 0; ft.y = 0;
    if (f < 0.7) ft.z = STAND[k][1] + half - (f / 0.7) * 2 * half;
    else { const q = (f - 0.7) / 0.3, e = q * q * (3 - 2 * q); ft.z = STAND[k][1] - half + e * 2 * half; ft.y = (k < 2 ? 0.045 : 0.035) * go * Math.sin(Math.PI * q); ft.lift = 0.6 * go * Math.sin(Math.PI * q); }
  }
  P.roll = (calm ? 0.006 : 0.014) * Math.sin(ph * TAU) * go; P.lift += 0.004 * go * Math.cos(ph * TAU * 2);
  return Math.sin(ph * TAU * 2) * go;
}
export const strideFor = v => Math.max(0.2, Math.min(0.4, 0.16 + 0.45 * v));
// Lying down: k 0 standing .. 1 lying (the hind end going down first and the front after it; getting up, the other way
// round). Lying, as a deer lies: the belly on the ground and the body nearly level; the forearms folded back under the
// chest, the elbows near the floor; both hind legs folded to one side (her right), the near one with its hock on the
// ground just beside the haunch and its hoof forward under the belly, the far one tucked in under her; the body rolled a
// little that way.
// [x, y, z of the hoof; the pole's x, y, z]
const LIE = [[-0.03, 0.01, 0.1, 0, -1, 1], [0.03, 0.01, 0.1, 0, -1, 1], [0.025, 0.02, -0.12, 0.05, -0.2, -1], [0.075, 0.01, -0.115, 0.2, -0.45, -1]];
export function lieDown(P, k, getUp = false) {
  if (k <= 0) return P;
  const back = sm(getUp ? k / 0.55 : k / 0.6), front = sm(getUp ? (k - 0.0) / 0.45 : (k - 0.35) / 0.65), low = Math.min(back, front);
  P.lift -= LIE_LIFT * low + 0.05 * Math.abs(back - front);
  P.pitch += -0.02 * low - 0.3 * (back - front); P.roll += 0.12 * back;
  for (let q = 0; q < 4; q++) {
    const f = P.feet[q], kk = q >= 2 ? back : front, L = LIE[q];
    f.x += (L[0] - f.x) * kk; f.y += (L[1] - f.y) * kk; f.z += (L[2] - f.z) * kk; f.lift = Math.max(f.lift, kk);
    f.px += (L[3] - f.px) * kk; f.py += (L[4] - f.py) * kk; f.pz += (L[5] - f.pz) * kk;
  }
  neckAdd(P, DNECK.lie, low);
  return P;
}
const LIE_LIFT = 0.243;
// Head down to the water (or the grass): k 0..1; alt 0 or 1, two stances a little different (so a pair is not in step).
// The neck alone does not reach, as a deer's does not: the body goes down, mostly by bending its legs (only a little
// tipped forward), the forelegs a little wider apart with the knees over the hooves, and the face reaches forward and
// down so the muzzle meets the ground some 4 to 6 cm ahead of the forefeet, the face short of upright (measured off
// the pose: the muzzle within about a centimetre of the floor, every antler tip well above it).
const DRINK = [
  { lift: -0.09, pitch: 0.12, sx: 0.06, fz: 0.01, fz2: 0.01, neck: [0.9, 0.35, 0.15, -0.1] },
  { lift: -0.1, pitch: 0.09, sx: 0.07, fz: 0.015, fz2: -0.01, neck: [0.8, 0.42, 0.22, -0.24] },
];
export function drinkDown(P, k, alt = 0) {
  if (k <= 0) return P;
  const D = DRINK[alt];
  for (let i = 0; i < 3; i++) P.neck[i] += (D.neck[i] - P.neck[i]) * k; P.head += (D.neck[3] - P.head) * k;
  P.pitch += D.pitch * k; P.lift += D.lift * k;
  P.feet[0].x -= D.sx * k; P.feet[1].x += D.sx * k; P.feet[0].z += D.fz * k; P.feet[1].z += D.fz2 * k;
  P.feet[0].px = -0.3 * k; P.feet[1].px = 0.3 * k;
  return P;
}
