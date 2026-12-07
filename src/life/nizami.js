// A page of a Persian manuscript made into things in the room: for src/life/92975-anushirwan-and-the-owls.js (King
// Anushirwan and the Owls, from the Khamsa of Nizami; Tabriz, about 1535) and the lizard that gets out of it
// (src/escape/lizard.js).
//
// The painter's manner: opaque colour laid flat, a fine dark line round every form, a pattern on every wall (brick,
// star tiles, a lattice), and nothing modelled by light (there is no shadow anywhere on the page). So everything here is
// flat colour in a fine line, and it comes into the room as paint does onto paper, soaking in, in small pools.
//
//   pagePaint(map, o)   the material: vertex colour times the atlas, glowing a little in its own colours (the gallery
//                       is dim), a slight darkening only where a round form turns right away, and paint that soaks in
//                       and out. Each vertex's aInk is (kind: 0 a form, 1 its line, a shell seen from inside; 2 a flat
//                       card cut from the atlas; when it begins to soak in, in seconds of uT (-1: always there); which
//                       group it is in: 0 the ruin, 1 and 2 the owls, 3 the lizards). m.userData.u = { uT, uSoak, uGone
//                       (all of it soaks out), uGoneG (x, y, z: the groups 1, 2, 3 by themselves), uEdge }.
//   creatures()         the atlas the owls and lizards are cut from, in the layout of src/life/gongbi.js (eight
//                       columns, two rows), so its Ink, loft, ribbon and tube draw from it; NC names the cells.
//   owlGeos(c, o)       an owl in parts: body (its folded wings on it), head, wingR and wingL (open, for flight), tail, lid
//   lizardGeos(c, o)    a lizard in parts: head, fore and hind body, three lengths of tail, fore and hind legs
//   brickGeo(c, col)    a loose brick, with its line
//   poseOwl, poseLizard stand them (see their poses, owlPose() and lizardPose())
import * as THREE from 'three';
import { canvasTexture } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { Ink, loft, ribbon, tube, stroke } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const INK = '#2a1c18';

// ------------------------------------------------------------------ the material --
export function pagePaint(map, { glow = 0.5, edge = 0.86, soak = 0.5 } = {}) {
  const u = { uT: { value: 0 }, uSoak: { value: soak }, uGone: { value: 0 }, uGoneG: { value: new THREE.Vector3() }, uEdge: { value: edge } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 aInk; varying vec3 vInk; varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vInk = aInk; vObj = position;');
    sh.fragmentShader = 'uniform float uT, uSoak, uGone, uEdge; uniform vec3 uGoneG; varying vec3 vInk; varying vec3 vObj;\n' + sh.fragmentShader
      .replace('#include <alphatest_fragment>', /* glsl */`#include <alphatest_fragment>
  bool pgLine = vInk.x > 0.5 && vInk.x < 1.5, pgCard = vInk.x > 1.5;
  if (pgLine && !gl_FrontFacing) discard;                                     // the line: a shell, seen only from inside it
  float pgG = vInk.z < 0.5 ? 0.0 : vInk.z < 1.5 ? uGoneG.x : vInk.z < 2.5 ? uGoneG.y : uGoneG.z;
  float pgGone = max(uGone, pgG), pgSince = uT - vInk.y;
  bool pgSoak = vInk.y > -0.5 && pgSince < uSoak;
  if (pgSince < 0.0 && vInk.y > -0.5) discard;                                 // not begun
  if (pgSoak || pgGone > 0.0) {
    // (the paint goes on and comes off in many small pools that spread and meet: a smooth unevenness with no grid in
    // it; the form first, then the cards on it, the line round it last)
    vec3 q = vObj * (pgLine ? 70.0 : pgCard ? 30.0 : 46.0);
    float oh = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6) + 0.9 * sin(q.z * 1.21)) * sin(q.y * 1.13 + 1.5 * sin(q.z * 0.71 + 2.1) + 0.8 * sin(q.x * 0.93));
    oh = 0.7 * oh + 0.3 * (0.5 + 0.5 * sin(q.z * 2.9 + 2.0 * sin(q.x * 2.3)) * sin(q.x * 3.1 + q.y * 2.7));
    if (pgSoak) { float k = pgSince / uSoak, os = pgLine ? (k - 0.6) * 3.0 : pgCard ? (k - 0.28) * 2.4 : k * 2.2; if (oh * 0.8 + 0.1 > os) discard; }
    if (pgGone > 0.0 && oh * 0.8 + 0.1 < pgGone * 1.02) discard;
  }`)
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
  if (vInk.x < 0.5) {
    float pgF = abs(dot(normalize(normal), normalize(vViewPosition)));
    diffuseColor.rgb *= mix(uEdge, 1.0, smoothstep(0.05, 0.5, pgF));
  }
  totalEmissiveRadiance *= diffuseColor.rgb;`);
  };
  m.customProgramCacheKey = () => 'nizami';
  return m;
}

// Every vertex of g begins to soak in at `start` (seconds of the show; -1: always there), in group `grp`.
export function soakAt(g, start, grp = 0) {
  const a = g.attributes.aInk; for (let i = 0; i < a.count; i++) { a.setY(i, start); a.setZ(i, grp); } a.needsUpdate = true; return g;
}

// ------------------------------------------------------------------ the creatures' atlas --
// Eight columns, two rows, each cell 128 wide and 256 high, a mark's root at the foot of its cell and its tip at the top
// (as src/life/gongbi.js's, whose drawing tools address cells so). Cell 0 is plain white: a form's flat colour.
export const NC = { solid: 0, breast: 1, covert: 2, flight: 3, tail: 4, face: 5, eye: 6, crown: 7, talon: 8, hand: 9, dot: 10, tuft: 11, lid: 12, back: 13 };
let _atlas = null;
export function creatures() {
  if (_atlas) return _atlas;
  const S = LOWMEM ? 0.5 : 1;
  _atlas = canvasTexture(1024 * S, 512 * S, g => {
    g.scale(S, S);
    let s = 92975; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const CW = 128, CH = 256;
    const cell = (i, draw) => { g.save(); g.translate((i % 8) * CW, Math.floor(i / 8) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); draw(); g.restore(); };
    const lin = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; };
    const line = (w = 3.2, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    cell(NC.solid, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH); });
    // a breast feather: his owls' breasts are a pale mauve with fine dark streaks; the feather's edge is only a faint line
    cell(NC.breast, () => {
      const path = () => { g.beginPath(); g.moveTo(40, 254); g.bezierCurveTo(10, 190, 8, 80, 24, 40); g.bezierCurveTo(40, 4, 88, 4, 104, 40); g.bezierCurveTo(120, 80, 118, 190, 88, 254); g.closePath(); };
      path(); g.fillStyle = '#8c7069'; g.fill();
      g.beginPath(); g.moveTo(64, 236); g.bezierCurveTo(54, 170, 54, 110, 64, 50); g.bezierCurveTo(74, 110, 74, 170, 64, 236); g.closePath(); g.fillStyle = '#3a2523'; g.fill();
      path(); line(1.6, 'rgba(60,40,36,0.25)');
    });
    // a wing covert: warm brown with two pale round spots, as owls' wings are spotted
    cell(NC.covert, () => {
      const path = () => { g.beginPath(); g.moveTo(44, 254); g.bezierCurveTo(8, 190, 4, 90, 20, 44); g.bezierCurveTo(36, 4, 92, 4, 108, 44); g.bezierCurveTo(124, 90, 120, 190, 84, 254); g.closePath(); };
      path(); g.fillStyle = lin(0, 254, 0, 10, [[0, '#664745'], [1, '#86635e']]); g.fill();
      g.save(); path(); g.clip();
      for (const [x, y, r] of [[46, 120, 13], [82, 162, 11], [70, 70, 9]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#dcc7b8'; g.fill(); }
      path(); g.strokeStyle = 'rgba(210,190,176,0.55)'; g.lineWidth = 10; g.stroke();
      g.restore(); path(); line(3.4);
    });
    // a flight feather: long, brown, barred across with pale bands
    cell(NC.flight, () => {
      const path = () => { g.beginPath(); g.moveTo(44, 254); g.bezierCurveTo(24, 180, 26, 70, 56, 8); g.quadraticCurveTo(64, 2, 74, 8); g.bezierCurveTo(102, 70, 104, 180, 84, 254); g.closePath(); };
      path(); g.fillStyle = '#6f5350'; g.fill();
      g.save(); path(); g.clip(); g.fillStyle = '#a3887e';
      for (let y = 220; y > 0; y -= 44) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(64, y - 10, 128, y); g.lineTo(128, y - 9); g.quadraticCurveTo(64, y - 19, 0, y - 9); g.closePath(); g.fill(); }
      g.restore(); g.beginPath(); g.moveTo(64, 254); g.quadraticCurveTo(62, 120, 64, 14); line(2, 'rgba(40,26,22,0.6)'); path(); line(3.6);
    });
    // a tail feather: shorter and broader, barred
    cell(NC.tail, () => {
      const path = () => { g.beginPath(); g.moveTo(40, 254); g.bezierCurveTo(14, 170, 14, 70, 36, 22); g.quadraticCurveTo(64, 0, 92, 22); g.bezierCurveTo(114, 70, 114, 170, 88, 254); g.closePath(); };
      path(); g.fillStyle = '#745653'; g.fill();
      g.save(); path(); g.clip(); g.fillStyle = '#a88d82';
      for (let y = 200; y > 0; y -= 46) { g.fillRect(0, y - 10, 128, 10); }
      g.restore(); path(); line(3.6);
    });
    // the face: one half of the facial disc, round, in the middle of the cell: pale, fine lines out from the eye, and the
    // dark rim round its outer edge
    cell(NC.face, () => {
      const cx = 64, cy = 128;
      g.beginPath(); g.arc(cx, cy, 60, 0, TAU); g.fillStyle = (() => { const r = g.createRadialGradient(cx, cy, 6, cx, cy, 60); r.addColorStop(0, '#d8c6ba'); r.addColorStop(0.7, '#cdb7aa'); r.addColorStop(1, '#b89c90'); return r; })(); g.fill();
      g.save(); g.beginPath(); g.arc(cx, cy, 58, 0, TAU); g.clip();
      g.strokeStyle = 'rgba(92,64,58,0.38)'; g.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20); g.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56); g.stroke(); }
      g.restore();
      g.beginPath(); g.arc(cx, cy, 57, 0, TAU); line(6, '#3e2a27');
    });
    // an eye: a dark ring, a pale yellow iris, a black pupil, the smallest glint
    cell(NC.eye, () => {
      const cx = 64, cy = 128;
      g.beginPath(); g.arc(cx, cy, 60, 0, TAU); g.fillStyle = '#21150f'; g.fill();
      g.beginPath(); g.arc(cx, cy, 50, 0, TAU); g.fillStyle = (() => { const r = g.createRadialGradient(cx, cy, 10, cx, cy, 50); r.addColorStop(0, '#f0dc8a'); r.addColorStop(1, '#d9b955'); return r; })(); g.fill();
      g.beginPath(); g.arc(cx, cy, 25, 0, TAU); g.fillStyle = '#140c09'; g.fill();
      g.beginPath(); g.arc(cx - 11, cy - 12, 6, 0, TAU); g.fillStyle = '#fff6e0'; g.fill();
    });
    // a small feather of the crown and back: mauve-brown, three pale specks
    cell(NC.crown, () => {
      const path = () => { g.beginPath(); g.moveTo(36, 254); g.bezierCurveTo(6, 180, 6, 90, 26, 50); g.bezierCurveTo(44, 14, 84, 14, 102, 50); g.bezierCurveTo(122, 90, 122, 180, 92, 254); g.closePath(); };
      path(); g.fillStyle = lin(0, 254, 0, 20, [[0, '#5f4442'], [1, '#7f605c']]); g.fill();
      g.save(); path(); g.clip(); for (const [x, y] of [[50, 90], [82, 120], [60, 168]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fillStyle = '#d6c2b4'; g.fill(); } g.restore();
      path(); line(3);
    });
    // an owl's foot from above: three toes forward, one back, feathered pale at the root, dark claws
    cell(NC.talon, () => {
      g.lineCap = 'round';
      for (const [x, y] of [[22, 60], [64, 30], [106, 60], [64, 250]]) { g.beginPath(); g.moveTo(64, 160); g.lineTo(x, y); g.strokeStyle = INK; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#bba68b'; g.lineWidth = 15; g.stroke(); }
      for (const [x, y] of [[22, 60], [64, 30], [106, 60]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fillStyle = '#1d1411'; g.fill(); }
      g.beginPath(); g.arc(64, 160, 24, 0, TAU); g.fillStyle = '#c9b6a6'; g.fill(); line(3);
    });
    // a lizard's hand from above: a small palm and five long slender fingers spread in a fan
    cell(NC.hand, () => {
      g.lineCap = 'round';
      const tips = [[14, 92], [30, 40], [64, 16], [98, 40], [114, 92]];
      for (const [x, y] of tips) { g.beginPath(); g.moveTo(64, 170); g.quadraticCurveTo((64 + x) / 2, (170 + y) / 2 + 8, x, y); g.strokeStyle = INK; g.lineWidth = 15; g.stroke(); }
      g.beginPath(); g.moveTo(64, 254); g.lineTo(64, 160); g.strokeStyle = INK; g.lineWidth = 30; g.stroke();
      for (const [x, y] of tips) { g.beginPath(); g.moveTo(64, 170); g.quadraticCurveTo((64 + x) / 2, (170 + y) / 2 + 8, x, y); g.strokeStyle = '#c8a46a'; g.lineWidth = 8; g.stroke(); }
      g.beginPath(); g.moveTo(64, 254); g.lineTo(64, 160); g.strokeStyle = '#c8a46a'; g.lineWidth = 22; g.stroke();
      g.beginPath(); g.ellipse(64, 166, 20, 16, 0, 0, TAU); g.fillStyle = '#c8a46a'; g.fill();
    });
    // a dot: a speck, an eye
    cell(NC.dot, () => { g.beginPath(); g.arc(64, 128, 56, 0, TAU); g.fillStyle = '#fff'; g.fill(); });
    // an ear tuft: a short pointed dark feather
    cell(NC.tuft, () => {
      const path = () => { g.beginPath(); g.moveTo(34, 254); g.bezierCurveTo(20, 170, 40, 70, 64, 6); g.bezierCurveTo(88, 70, 108, 170, 94, 254); g.closePath(); };
      path(); g.fillStyle = lin(0, 254, 0, 6, [[0, '#6e504c'], [1, '#4b3331']]); g.fill(); path(); line(3.4);
    });
    // an eyelid: a disc the colour of the face (it is tinted), its lower edge a dark lash line; it is drawn from the top of
    // the cell's middle square down, so a lid grows down over the eye from above
    cell(NC.lid, () => {
      g.beginPath(); g.arc(64, 128, 60, 0, TAU); g.fillStyle = '#fff'; g.fill();
      g.beginPath(); g.arc(64, 128, 57, 0.15, Math.PI - 0.15); line(7, '#3a2724');
    });
    // a feather of the back: as the crown's, larger, darker
    cell(NC.back, () => {
      const path = () => { g.beginPath(); g.moveTo(38, 254); g.bezierCurveTo(6, 186, 4, 86, 24, 44); g.bezierCurveTo(42, 8, 86, 8, 104, 44); g.bezierCurveTo(124, 86, 122, 186, 90, 254); g.closePath(); };
      path(); g.fillStyle = lin(0, 254, 0, 10, [[0, '#563c3a'], [1, '#74554f']]); g.fill();
      g.save(); path(); g.clip(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(30 + R() * 68, 60 + R() * 150, 5 + R() * 3, 0, TAU); g.fillStyle = '#cbb4a5'; g.fill(); } g.restore();
      path(); line(3.2);
    });
  });
  _atlas.anisotropy = 4;
  return _atlas;
}

// ------------------------------------------------------------------ small makers --
// A box (a brick) as forms and its line, coloured face by face: col(normal) -> THREE.Color.
export function boxInk(G, sx, sy, sz, col, { hull = 0.0024, at = null, ink = new THREE.Color(INK) } = {}) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2, o = at || V();
  const faces = [[V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)], [V(-1, 0, 0), V(0, 1, 0), V(0, 0, -1)], [V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)], [V(0, -1, 0), V(0, 0, -1), V(1, 0, 0)], [V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)], [V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)]];
  const H = V(hx, hy, hz), p = V(), q = V();
  const corner = (n, a, b, sa, sb, grow) => { p.set(n.x * H.x + a.x * sa * H.x + b.x * sb * H.x, n.y * H.y + a.y * sa * H.y + b.y * sb * H.y, n.z * H.z + a.z * sa * H.z + b.z * sb * H.z); if (grow) { q.set(Math.sign(p.x), Math.sign(p.y), Math.sign(p.z)).multiplyScalar(grow); p.add(q); } return p.add(o); };
  for (const [n, a, b] of faces) {
    const c = col(n), quad = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    for (const [sa, sb] of quad) G.vert(corner(n, a, b, sa, sb, 0), n, c, SOLID_U, SOLID_V, 0, -1);
    if (hull > 0) for (const [sa, sb] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) G.vert(corner(n, a, b, sa, sb, hull), n, ink, SOLID_U, SOLID_V, 1, -1);
  }
  return G;
}
const SOLID_U = (0 + 0.035 + 0.5 * 0.93) / 8, SOLID_V = 1 - 1 / 2 + (0.012 + 0.5 * 0.976) / 2;

// ------------------------------------------------------------------ the owl --
// Measured off his two owls on the broken wall: small, round-headed, a little taller than a hand; a mauve-brown body
// streaked down the breast, the wings spotted, pale round faces with a dark rim and big round eyes, two small tufts.
// Its frame: y up, z the way it faces, the origin on the perch between its feet. About 0.22 m to the crown.
export const OWL = { neck: [0, 0.142, -0.004], tail: [0, 0.03, -0.03], shoulder: [0.034, 0.112, -0.004], eye: [0.0185, 0.038, 0.0352], eyeR: 0.0108 };
// A point on the body: h above the perch, phi round from the front (to the owl's left, +x, positive).
const BODY = [[0.006, 0.016, 0.012, 0.014], [0.024, 0.04, 0.033, 0.041], [0.05, 0.052, 0.041, 0.052], [0.08, 0.055, 0.045, 0.051], [0.108, 0.05, 0.042, 0.045], [0.13, 0.043, 0.037, 0.037], [0.148, 0.034, 0.03, 0.03]];      // [h, rx, back, front]
function bodyAt(h, phi, p, n) {
  let i = 0; while (i < BODY.length - 2 && BODY[i + 1][0] < h) i++;
  const a = BODY[i], b = BODY[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1), L = j => a[j] + (b[j] - a[j]) * k;
  const rx = L(1), cs = Math.cos(phi), sn = Math.sin(phi), rz = cs >= 0 ? L(3) : L(2);
  p.set(rx * sn, h, rz * cs);
  if (n) { const drx = (b[1] - a[1]) / (b[0] - a[0]), drz = ((cs >= 0 ? b[3] - a[3] : b[2] - a[2])) / (b[0] - a[0]); n.set(sn / rx, -(drx * sn * sn + drz * cs * cs) * 0.9 / Math.max(1e-4, rx * sn * sn + rz * cs * cs), cs / rz).normalize(); }
  return p;
}
export function owlGeos(c, { seed = 1, tone = 1, soak = 0, grp = 1 } = {}) {
  let s = seed * 7919 + 17; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const K = { mauve: c('#6a4f4c'), breast: c('#86695f'), back: c('#4f3937'), belly: c('#9c8276'), face: c('#bba395'), beak: c('#8e8781'), ink: new THREE.Color(INK), one: new THREE.Color(1, 1, 1), brow: c('#e0d0c2') };
  if (tone !== 1) for (const k of ['mauve', 'breast', 'back', 'belly', 'face']) K[k].multiplyScalar(tone);
  const mix = (a, b, k, into) => into.copy(a).lerp(b, clamp(k, 0, 1)), tmp = new THREE.Color(), p = V(), n = V(), q = V();
  const LINE = 0.0026, out = {};
  const toned = (lo = 0.9, hi = 1.06) => { const t = lo + (hi - lo) * R(); return new THREE.Color(t, t, t); };

  // ---- the body, with its folded wings and its feet
  { const G = new Ink(), M = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    // (lofted along the loft's z, turned upright: the loft's y, "above the axis", is then the back, and below it the front)
    const secs = BODY.map(([h, rx, bk, fr]) => ({ z: h, rx, ry: bk, rb: fr }));
    loft(G, secs, 18, (P, N, into) => {
      mix(K.mauve, K.breast, sm((N.z + 0.15) / 0.8), into).lerp(K.back, sm((-N.z - 0.25) / 0.6) * 0.7).lerp(K.belly, sm((0.035 - P.y) / 0.03) * 0.6 * sm((N.z + 0.4) / 0.8));
    }, { M, hull: LINE, ink: K.ink, seed: 1.1 + seed, cap: 0.2 });
    const feather = (h, phi, len, hw, cell, droop = 0, back = 0, lift = 0.003, col = null) => {
      bodyAt(h, phi, p, n); const root = V().copy(p).addScaledVector(n, lift);
      const d = V(Math.sin(phi) * droop * 0.4, -1, -back).normalize().addScaledVector(n, 0.18).normalize();
      const tip = root.clone().addScaledVector(d, len), mid = V().lerpVectors(root, tip, 0.5).addScaledVector(n, 0.002);
      ribbon(G, [root, mid, tip], [hw * 0.7, hw, hw * 0.85], n.clone(), cell, col || toned());
    };
    // the breast: his owls are a flat dark brown, plain but for a few long dark streaks down the breast
    for (let r = 0; r < 3; r++) { const h = 0.125 - r * 0.03, cnt = r === 1 ? 4 : 3; for (let i = 0; i < cnt; i++) { const ph = (i - (cnt - 1) / 2) * 0.42 + (R() - 0.5) * 0.06; feather(h + (R() - 0.5) * 0.004, ph, 0.04 + 0.006 * R(), 0.0125 + 0.0015 * R(), NC.breast, 0, 0.1, 0.0026 + r * 0.0004, toned(0.97, 1.03)); } }
    // the folded wings down the sides: spotted coverts from the shoulder down, then the long barred feathers laid back
    // to cross over the tail
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) {
        const h = 0.122 - r * 0.026 + (R() - 0.5) * 0.004, ph = side * (1.2 + i * 0.42 + (r % 2 ? 0.2 : 0) + (R() - 0.5) * 0.06);
        feather(h, ph, 0.036 + 0.006 * R() + r * 0.002, 0.0145 + 0.002 * R(), NC.covert, 0.2, 0.25, 0.0036 + 0.0006 * r);
      }
      for (let i = 0; i < 5; i++) {
        bodyAt(0.064 - i * 0.004, side * (1.75 + i * 0.12), p, n); const root = V().copy(p).addScaledVector(n, 0.007 + i * 0.0009);
        const d = V(-side * (0.12 + 0.05 * i), -0.62 - 0.03 * i, -1).normalize(), tip = root.clone().addScaledVector(d, 0.07 - i * 0.004);
        ribbon(G, [root, V().lerpVectors(root, tip, 0.5).addScaledVector(n, 0.003), tip], [0.0085, 0.0095, 0.007], V(side * 0.8, 0.15, -0.3).normalize(), NC.flight, toned(0.88, 1.02));
      }
      // the back of the shoulders
      for (let i = 0; i < 2; i++) feather(0.136 - i * 0.012, side * (2.55 + 0.25 * i), 0.03, 0.013, NC.back, 0, 0.6, 0.0036);
    }
    for (let i = 0; i < 3; i++) feather(0.13 - i * 0.03, Math.PI + (R() - 0.5) * 0.3, 0.034, 0.014, NC.back, 0, 0.5, 0.0038);
    // the feet, gripping the perch's edge in front
    for (const side of [-1, 1]) ribbon(G, [V(side * 0.016, 0.003, 0.004), V(side * 0.0175, 0.003, 0.03)], 0.0115, V(0, 1, 0), NC.talon, K.one);
    out.body = soakAt(G.geo(), soak, grp); }

  // ---- the head: round, a pale face of two discs with dark rims, the eyes, a pale brow, a small hooked beak, two tufts
  { const G = new Ink(), y0 = 0.035;
    loft(G, [{ z: -0.043, y: y0, rx: 0.014, ry: 0.013 }, { z: -0.032, y: y0, rx: 0.036, ry: 0.034, rb: 0.033 }, { z: -0.012, y: y0, rx: 0.047, ry: 0.043, rb: 0.04 }, { z: 0.01, y: y0, rx: 0.047, ry: 0.042, rb: 0.038 }, { z: 0.025, y: y0, rx: 0.04, ry: 0.035, rb: 0.031 }, { z: 0.034, y: y0, rx: 0.028, ry: 0.024, rb: 0.02 }], 16, (P, N, into) => {
      mix(K.mauve, K.back, sm((N.y - 0.2) / 0.7) * 0.6, into).lerp(K.face, sm((N.z - 0.45) / 0.4) * 0.8);
    }, { hull: LINE * 0.9, ink: K.ink, seed: 3.3 + seed, cap: 0.25 });
    // the crown and nape: small spotted feathers laid back
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      const el = 0.5 + r * 0.28, az = (i - 2.5) * 0.42 + (r % 2 ? 0.2 : 0), cy = Math.cos(el);
      const dir = V(Math.sin(az) * Math.sin(el), Math.cos(el), Math.cos(az) * Math.sin(el) * -1).normalize();
      if (dir.z > 0.35) continue;
      const root = V(dir.x * 0.046, y0 + dir.y * 0.043, dir.z * 0.04 - 0.004).addScaledVector(dir, 0.003), tip = root.clone().add(V(dir.x * 0.004, -0.008 - 0.004 * cy, -0.018));
      ribbon(G, [root, V().lerpVectors(root, tip, 0.5).addScaledVector(dir, 0.002), tip], [0.007, 0.0085, 0.006], dir, NC.crown, toned());
    }
    for (const side of [-1, 1]) {
      const fn = V(side * 0.36, 0.06, 1).normalize(), fc = V(side * 0.0195, y0 + 0.002, 0.029);
      ribbon(G, [fc.clone().add(V(0, -0.0215, 0)), fc.clone().add(V(0, 0.0215, 0))], 0.0215, fn, NC.face, K.one, { v: [0.25, 0.75], lift: 0.002 });
      const ec = V(OWL.eye[0] * side, OWL.eye[1], OWL.eye[2]), en = V(side * 0.3, 0.05, 1).normalize();
      ribbon(G, [ec.clone().add(V(0, -OWL.eyeR, 0)), ec.clone().add(V(0, OWL.eyeR, 0))], OWL.eyeR, en, NC.eye, K.one, { v: [0.25, 0.75], lift: 0.0015 });
      // the pale brow, over the eye and down to the beak
      stroke(G, V(side * 0.034, y0 + 0.016, 0.027), V(side * 0.003, y0 + 0.005, 0.038), 0.007, V(side * 0.2, 0.3, 1).normalize(), K.brow, {});
      // a small tuft, up and out
      const tr = V(side * 0.027, y0 + 0.036, -0.002), tt = tr.clone().add(V(side * 0.012, 0.022, -0.004));
      ribbon(G, [tr, V().lerpVectors(tr, tt, 0.5), tt], [0.0065, 0.006, 0.003], V(side * 0.3, 0.1, 1).normalize(), NC.tuft, toned());
    }
    // the beak: small, hooked, pointing down between the eyes
    loft(G, [{ z: 0, rx: 0.0052, ry: 0.0042 }, { z: 0.006, rx: 0.0042, ry: 0.0036 }, { z: 0.011, rx: 0.0024, ry: 0.0022 }, { z: 0.0145, rx: 0.0008, ry: 0.0008 }], 8, (P, N, into) => mix(K.beak, K.ink, sm((P.y - 0.02) / -0.01) * 0.2, into), { M: new THREE.Matrix4().makeRotationX(1.05).setPosition(0, y0 + 0.002, 0.037), hull: LINE * 0.6, ink: K.ink, seed: 7.1 });
    out.head = soakAt(G.geo(), soak, grp); }

  // ---- a lid (one geometry for both): a disc in the colour of the face, hung from its top, so it is scaled down over the eye
  { const G = new Ink(), r = OWL.eyeR * 1.08;
    ribbon(G, [V(0, -2 * r, 0), V(0, 0, 0)], r, V(0, 0, 1), NC.lid, mix(K.face, K.mauve, 0.35, new THREE.Color()), { v: [0.25, 0.75] });
    out.lid = soakAt(G.geo(), soak + 0.2, grp); }

  // ---- the tail: a short barred fan, down and back
  { const G = new Ink();
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.17, root = V(Math.sin(a) * 0.006, 0, 0), tip = V(Math.sin(a) * 0.05, -0.028, -0.05); ribbon(G, [root, V().lerpVectors(root, tip, 0.5), tip], [0.008, 0.0105, 0.009], V(0, 0.85, -0.5).normalize(), NC.tail, toned()); }
    out.tail = soakAt(G.geo(), soak, grp); }

  // ---- an open wing, for flight: the arm's coverts in rows, the secondaries along the trailing edge, and the primaries
  // fanned out from the wrist like fingers; along +x (side 1) or -x
  const wing = side => {
    const G = new Ink(), up = V(0, 1, 0), O = [[0, 0.013], [0.06, 0.017], [0.115, 0.009], [0.17, -0.018], [0.212, -0.056], [0.218, -0.088], [0.19, -0.108], [0.14, -0.104], [0.09, -0.096], [0.045, -0.088], [0.0, -0.072]];
    // the pad: pale buff below (his owls' underwings), its outline a dark pad a little larger between the two faces
    const pad = (grow, y, col) => { const cx = 0.1, cz = -0.045; for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; const A = V(side * (cx + (a[0] - cx) * grow), y, cz + (a[1] - cz) * grow), B = V(side * (cx + (b[0] - cx) * grow), y, cz + (b[1] - cz) * grow), C = V(side * cx, y, cz); for (const q of side > 0 ? [C, B, A] : [C, A, B]) G.vert(q, up, col, SOLID_U, SOLID_V, 0, -1); } };
    pad(0.9, 0.0006, K.mauve); pad(0.9, -0.0006, K.belly);
    // the feathers over it, and (pale, barred at the tips) under it
    for (const [y, dn] of [[0, 1], [-0.0042, -1]]) {
      for (let i = 0; i < 9; i++) { const x = side * (0.012 + i * 0.012), root = V(x, y + dn * 0.002, 0.004), tip = V(x + side * 0.004, y + dn * 0.0015, -0.078 + i * 0.002); ribbon(G, [root, V().lerpVectors(root, tip, 0.5), tip], [0.0085, 0.011, 0.0095], up, NC.flight, dn > 0 ? toned(0.86, 1) : toned(1.05, 1.15)); }
      if (dn > 0) for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = side * (0.008 + i * 0.0125 + r * 0.006), root = V(x, 0.0035 + r * 0.001, 0.01 - r * 0.012), tip = V(x + side * 0.003, 0.003 + r * 0.001, -0.022 - r * 0.014); ribbon(G, [root, V().lerpVectors(root, tip, 0.5), tip], [0.0075, 0.0095, 0.0085], up, NC.covert, toned()); }
      for (let i = 0; i < 7; i++) { const a = -0.12 - i * 0.15, root = V(side * 0.108, y + dn * (0.0025 - i * 0.0002), -0.002 - i * 0.007), d = V(side * Math.cos(a), 0, Math.sin(a)), tip = root.clone().addScaledVector(d, 0.1 + 0.014 * Math.sin(i * 0.45)); ribbon(G, [root, V().lerpVectors(root, tip, 0.5), tip], [0.0095, 0.0118, 0.009], up, NC.flight, dn > 0 ? toned(0.85, 1) : toned(1.05, 1.15)); }
    }
    // (a dark core along the leading edge, so the wing has a body from the side)
    tube(G, [V(0, 0, 0.006), V(side * 0.06, 0.003, 0.012), V(side * 0.112, 0.002, 0.004)], [0.006, 0.005, 0.0035], 6, K.back);
    return soakAt(G.geo(), soak, grp);
  };
  out.wingR = wing(-1); out.wingL = wing(1);
  out.K = K;
  return out;
}

// The pose of an owl, in its own terms; poseOwl() stands it.
export const owlPose = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, bob: 0, puff: 0, headYaw: 0, headPitch: 0, headRoll: 0, wing: 0, flap: 0, fold: 1, tail: 0, blink: 0, lean: 0, show: true });
const _root = new THREE.Matrix4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _l = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _p = V(), _sc = V(1, 1, 1);
const local = (out, x, y, z, yaw, pitch, roll, sx = 1, sy = sx, sz = sx) => out.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _sc.set(sx, sy, sz));
// parts: { body, head, wing: [r, l], tail, lid: [r, l] } (the rig's instance numbers); base: a Matrix4 (the stage)
export function poseOwl(rig, parts, P, base) {
  local(_l, P.x, P.y + P.bob, P.z, P.yaw, P.pitch, P.roll, P.s); _root.multiplyMatrices(base, _l);
  // the body: a hoot swells the throat and breast (most at the front), a puff swells all of it
  // (the throat and breast push out in front, so the swelling is mostly forward)
  _m.copy(_root).multiply(local(_l, 0, 0, 0.004 * P.puff, 0, 0, 0, 1 + 0.045 * P.puff, 1 + 0.02 * P.puff, 1 + 0.1 * P.puff));
  rig.mat(parts.body, _m);
  local(_l, OWL.tail[0], OWL.tail[1], OWL.tail[2], 0, -P.tail, 0); rig.mat(parts.tail, _m2.multiplyMatrices(_root, _l));
  // the head turns about the upright, then nods and tilts (an owl's head turns a long way, the body staying put)
  // (lean: the head thrust forward and down, as an owl hoots)
  local(_l, OWL.neck[0], OWL.neck[1] + 0.004 * P.puff - 0.02 * P.lean, OWL.neck[2] + 0.03 * P.lean, P.headYaw, P.headPitch, P.headRoll); const H = _m2.multiplyMatrices(_root, _l); rig.mat(parts.head, H);
  // the lids: down over each eye from above (a blink), hidden when open
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1, b = P.blink;
    if (b < 0.02 || !P.show) { rig.show(parts.lid[k], false); continue; }
    rig.show(parts.lid[k], true);
    const r = OWL.eyeR * 1.08;
    local(_l, side * OWL.eye[0], OWL.eye[1] + r, OWL.eye[2] + 0.0028, side * 0.29, -0.05, 0, 1, b, 1);
    rig.mat(parts.lid[k], _m.multiplyMatrices(H, _l));
  }
  // the open wings: from the shoulder; folded away (fold 1) they are drawn into the side and gone
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1, f = P.fold;
    if (f > 0.98 || !P.show) { rig.show(parts.wing[k], false); continue; }
    rig.show(parts.wing[k], true);
    const span = 1 - 0.9 * f, a = P.flap + P.wing;
    // (roll about the body's length lifts and lowers it; folding it swings it down the side and draws it in)
    local(_l, side * OWL.shoulder[0], OWL.shoulder[1], OWL.shoulder[2], side * 0.12 * f, 0.1, side * (a - f * 1.2), span, 1, 1 - 0.4 * f);
    rig.mat(parts.wing[k], _m.multiplyMatrices(_root, _l));
  }
}

// ------------------------------------------------------------------ the lizard --
// His two lizards on the rock: slender, the colour of sand, a fine dark line round them, a row of dark marks down the
// back, a long tail going dark to its tip, legs spread wide and long-fingered hands. Its frame: z the way it faces, y
// up, the origin on the ground under the joint of its fore and hind body. About 0.34 m from snout to tail tip at s 1.
export const LIZ = { y: 0.012, fore: 0.045, hind: 0.05, tail: [0.06, 0.065, 0.085], legF: [0.013, -0.003, -0.012], legH: [0.012, -0.003, -0.034] };
export function lizardGeos(c, { soak = 0, grp = 3 } = {}) {
  const K = { back: c('#a98654'), side: c('#c9a76c'), belly: c('#dcc591'), dark: c('#4c4440'), spot: c('#6d5233'), eye: c('#1a120e'), ring: c('#e6d6a6'), ink: new THREE.Color(INK), one: new THREE.Color(1, 1, 1) };
  const mix = (a, b, k, into) => into.copy(a).lerp(b, clamp(k, 0, 1)), LINE = 0.0018, out = {};
  const skin = (N, into, dark = 0) => mix(K.side, K.back, sm((N.y - 0.2) / 0.6), into).lerp(K.belly, sm((-N.y - 0.1) / 0.5)).lerp(K.dark, dark);
  const spots = (G, z0, z1, rx, ry, n) => { for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; for (const side of [-1, 1]) ribbon(G, [V(side * rx * 0.42, ry + 0.0006, z - 0.0035), V(side * rx * 0.42, ry + 0.0006, z + 0.0035)], 0.0032, V(side * 0.3, 1, 0).normalize(), NC.dot, K.spot, { v: [0.25, 0.75] }); } };
  // ---- the head: a flat wedge to a rounded snout; the eye a dark bead in a pale ring; the mouth a fine shut line
  { const G = new Ink();
    loft(G, [{ z: -0.006, rx: 0.0105, ry: 0.0075, rb: 0.0055 }, { z: 0.006, rx: 0.0118, ry: 0.0085, rb: 0.0058 }, { z: 0.018, rx: 0.0095, ry: 0.0066, rb: 0.0044 }, { z: 0.027, rx: 0.0062, ry: 0.0043, rb: 0.003 }, { z: 0.033, rx: 0.0026, ry: 0.0019, rb: 0.0014 }], 12, (P, N, into) => skin(N, into), { hull: LINE, ink: K.ink, seed: 2.2 });
    for (const side of [-1, 1]) {
      const f = V(side, 0.55, 0.15).normalize(), e = V(side * 0.0088, 0.0042, 0.011);
      ribbon(G, [e.clone().add(V(0, -0.0034, 0)), e.clone().add(V(0, 0.0034, 0))], 0.0034, f, NC.dot, K.ring, { v: [0.25, 0.75], lift: 0.0008 });
      ribbon(G, [e.clone().add(V(0, -0.002, 0)), e.clone().add(V(0, 0.002, 0))], 0.002, f, NC.dot, K.eye, { v: [0.25, 0.75], lift: 0.0016 });
      stroke(G, V(side * 0.0062, -0.0016, 0.03), V(side * 0.0108, -0.0012, 0.008), 0.0016, V(side, -0.2, 0.1).normalize(), K.ink, {});
    }
    out.head = soakAt(G.geo(), soak, grp); }
  // ---- the fore body (from the neck back) and the hind body (from there to the root of the tail)
  { const G = new Ink();
    loft(G, [{ z: -0.052, rx: 0.0165, ry: 0.0105, rb: 0.0078 }, { z: -0.044, rx: 0.017, ry: 0.011, rb: 0.008 }, { z: -0.026, rx: 0.0165, ry: 0.0108, rb: 0.0078 }, { z: -0.008, rx: 0.0135, ry: 0.0095, rb: 0.0068 }, { z: 0.006, rx: 0.0085, ry: 0.0065, rb: 0.005 }], 12, (P, N, into) => skin(N, into), { hull: LINE, ink: K.ink, seed: 3.4 });
    spots(G, -0.04, -0.004, 0.017, 0.0106, 3);
    out.fore = soakAt(G.geo(), soak, grp); }
  { const G = new Ink();
    loft(G, [{ z: -0.058, rx: 0.0082, ry: 0.0064, rb: 0.0052 }, { z: -0.05, rx: 0.0098, ry: 0.0072, rb: 0.0058 }, { z: -0.034, rx: 0.0145, ry: 0.0095, rb: 0.007 }, { z: -0.012, rx: 0.0165, ry: 0.0106, rb: 0.0078 }, { z: 0.006, rx: 0.0168, ry: 0.0108, rb: 0.0079 }], 12, (P, N, into) => skin(N, into), { hull: LINE, ink: K.ink, seed: 4.6 });
    spots(G, -0.046, -0.004, 0.016, 0.0104, 3);
    out.hind = soakAt(G.geo(), soak, grp); }
  // ---- the tail, in three, going from sand to his dark grey by the tip
  const R0 = [0.0082, 0.0052, 0.0032, 0.0007];
  out.tail = LIZ.tail.map((len, i) => {
    const G = new Ink(), r0 = R0[i], r1 = R0[i + 1];
    loft(G, [{ z: -len - r1 * 0.6, rx: r1 * 0.7, ry: r1 * 0.6 }, { z: -len, rx: r1, ry: r1 * 0.9 }, { z: -len * 0.5, rx: (r0 + r1) / 2, ry: (r0 + r1) / 2 * 0.9 }, { z: 0, rx: r0, ry: r0 * 0.9 }, { z: r0 * 0.6, rx: r0 * 0.8, ry: r0 * 0.75 }], 9, (P, N, into) => skin(N, into, sm((i + clamp(-P.z / len, 0, 1)) / 3 * 1.4 - 0.2) * 0.9), { hull: LINE * (1 - 0.25 * i), ink: K.ink, seed: 5.1 + i, cap: 0.5 });
    return soakAt(G.geo(), soak, grp);
  });
  // ---- a leg (the right; the left is the same, mirrored): upper and lower and the hand spread flat on the ground
  const leg = (side, hind) => {
    const G = new Ink(), a = hind ? V(side * 0.028, 0.0, -0.004) : V(side * 0.022, -0.001, 0.007), b = hind ? V(side * 0.036, -0.0082, 0.01) : V(side * 0.03, -0.0082, 0.016);
    tube(G, [V(0, 0, 0), V().lerpVectors(V(), a, 0.5).add(V(0, 0.0015, 0)), a], [hind ? 0.0052 : 0.0044, hind ? 0.0045 : 0.004, 0.0034], 6, mix(K.side, K.back, 0.3, new THREE.Color()));
    tube(G, [a, V().lerpVectors(a, b, 0.5), b], [0.0034, 0.003, 0.0026], 6, K.side);
    const hl = hind ? 0.022 : 0.018, dir = hind ? V(side * 0.6, 0, 0.8).normalize() : V(side * 0.45, 0, 0.9).normalize();
    ribbon(G, [b.clone().addScaledVector(dir, -0.004).setY(-0.0087), b.clone().addScaledVector(dir, hl).setY(-0.0087)], hl * 0.42, V(0, 1, 0), NC.hand, K.one);
    return soakAt(G.geo(), soak, grp);
  };
  out.legFR = leg(1, false); out.legFL = leg(-1, false); out.legHR = leg(1, true); out.legHL = leg(-1, true);
  out.K = K;
  return out;
}
export const LIZARD_PARTS = ['head', 'fore', 'hind', 'tail0', 'tail1', 'tail2', 'legFR', 'legFL', 'legHR', 'legHL'];
export const lizardList = geos => [geos.head, geos.fore, geos.hind, geos.tail[0], geos.tail[1], geos.tail[2], geos.legFR, geos.legFL, geos.legHR, geos.legHL];
// add(i): a part made of the i-th geometry of lizardList (the caller maps it to its rig's geometry ids)
export const lizardParts = add => { const Z = { head: add(0), fore: add(1), hind: add(2), tail: [add(3), add(4), add(5)], legF: [add(6), add(7)], legH: [add(8), add(9)] }; Z.all = [Z.head, Z.fore, Z.hind, ...Z.tail, ...Z.legF, ...Z.legH]; return Z; };
export function showLizard(rig, Z, on) { for (let i = 0; i < Z.all.length; i++) rig.show(Z.all[i], on); }

// The pose of a lizard: where it is (x, z on its ground: the floor, or a rock's face, whose frame is `base`), which
// way it faces (yaw), its gait (ph: strides taken; go: 0 still to 1 running), a push-up (0..1: the fore body up on
// straight arms), the head lifted (head), a curl of the tail (curl), its size (s).
export const lizardPose = () => ({ x: 0, y: 0, z: 0, yaw: 0, ph: 0, go: 0, push: 0, head: 0, headYaw: 0, curl: 0, bend: 0, s: 1 });
const _r2 = new THREE.Matrix4(), _f = new THREE.Matrix4(), _h = new THREE.Matrix4(), _t = new THREE.Matrix4();
export function poseLizard(rig, Z, P, base) {
  const go = P.go, w = P.ph * TAU;
  // the body swings side to side as it runs (a wave going back down it), and the legs reach with it
  const A = 0.32 * go, sp = j => A * Math.sin(w - j * 0.9) + P.bend * (j < 2 ? 0.5 : 1) * (j > 2 ? 0.6 : 1);
  const sy = P.s * (P.sy || 1);      // (sy: taller than it is long, for the one loose on the floor: it stands up off the boards)
  local(_l, P.x, P.y + LIZ.y * sy + 0.0045 * P.push * sy, P.z, P.yaw, 0, 0, P.s, sy, P.s); _r2.multiplyMatrices(base, _l);
  // fore body: up on its arms in a push-up
  local(_l, 0, 0, 0, sp(1) * 0.5, -0.2 * P.push, 0); _f.multiplyMatrices(_r2, _l); _f.multiply(local(_l, 0, 0, LIZ.fore, 0, 0, 0));
  rig.mat(Z.fore, _f);
  local(_l, 0, 0.0005, 0.002, sp(0) * 0.6 + P.headYaw, -P.head + 0.12 * P.push, 0); rig.mat(Z.head, _m.multiplyMatrices(_f, _l));
  local(_l, 0, 0, 0, -sp(1) * 0.5, 0.04 * P.push, 0); _h.multiplyMatrices(_r2, _l); rig.mat(Z.hind, _h);
  _t.copy(_h); let off = LIZ.hind;
  for (let i = 0; i < 3; i++) { local(_l, 0, 0, -off, sp(i + 2) + P.curl * (0.35 + 0.25 * i), 0.02, 0); _t.multiply(_l); rig.mat(Z.tail[i], _t); off = LIZ.tail[i]; }
  // the legs: diagonal pairs together (fore right with hind left), each swinging back on the ground and lifted forward
  for (let k = 0; k < 2; k++) {
    const side = k ? -1 : 1;
    for (let hh = 0; hh < 2; hh++) {
      const hind = hh === 1;
      const f = (P.ph + (hind ? (k ? 0 : 0.5) : (k ? 0.5 : 0))) % 1, stance = f < 0.62, q = stance ? f / 0.62 : (f - 0.62) / 0.38;
      const swing = go * (stance ? 0.55 - 1.1 * q : -0.55 + 1.1 * sm(q)), lift = go * (stance ? 0 : 0.5 * Math.sin(Math.PI * q));
      const at = hind ? LIZ.legH : LIZ.legF, par = hind ? _h : _f, straight = hind ? 0 : P.push;
      local(_l, side * at[0], at[1], at[2], -side * (swing + (hind ? -0.1 : 0.1)), 0, side * (lift - 0.25 * straight));
      rig.mat(hind ? Z.legH[k] : Z.legF[k], _m.multiplyMatrices(par, _l));
    }
  }
}

// ------------------------------------------------------------------ a brick --
// One loose brick of the ruin: its faces in his flat colour (the top a little paler), its line round it.
export function brickGeo(col, { w = 0.052, h = 0.022, d = 0.03, soak = 0, grp = 0 } = {}) {
  const G = new Ink(), top = col.clone().lerp(new THREE.Color(1, 1, 1), 0.14), side = col.clone().multiplyScalar(0.9);
  boxInk(G, w, h, d, n => (n.y > 0.5 ? top : Math.abs(n.x) > 0.5 ? side : col));
  return soakAt(G.geo(), soak, grp);
}
