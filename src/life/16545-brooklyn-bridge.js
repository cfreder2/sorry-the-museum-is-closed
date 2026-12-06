// Henry Ward Ranger, Brooklyn Bridge (1899), Gallery 1, on the lower level. The word: sail.
//
// He looks down from a roof in Brooklyn, over chimney pots, smoke and red-brown walls, a yellow warehouse among them,
// to the East River in his turquoise and cerulean and the bridge laid across it, under a sky streaked with gold. Down
// on the right, at a wharf behind the last roofs, a tall ship stands among the chimneys: three masts and their yards,
// every sail furled. Out on the river, small under the right-hand span, one boat has a white sail up. The ship in port
// with her canvas furled is the thing in the picture that is waiting to happen; the white touch on the river says what
// it is. So the word is sail, and the show is her setting it.
//
// What comes out: his roofs and his river, under the picture, and the ship at her wharf. Look at it and they are laid
// in from the floor up, ragged and wet at the edge: the quay first, then the roofs row by row (the yellow warehouse
// with the waterfront row, the chimneys smoking), the river spreading out from the wall's foot, and the ship from her
// waterline to her trucks. A tug comes out of the river at the wall's foot on the right and goes round to lie ahead of
// her; her bell is rung, two and two; the mooring lines are let go and the towline comes up straight, and the tug
// draws her off the wharf into the stream. The towline is let go and the tug turns back into the river at the wall's
// foot. Then her sails are let fall, one after another, and hang grey and slack in their folds; a gust comes off the
// river out of the picture's foot (you see it on the water, a dark band going out over it, and in the chimney smoke,
// which bends), reaches her, and every sail fills at once with a thump of canvas: she heels, gathers way, and the cloth
// turns gold where the low sun is on it. She sails away to the left under the picture, and at the wall's foot goes
// back into the strokes she came out of. While you keep looking it goes round again (twelve seconds): the next ship is
// laid in at the wharf as the last goes; the caption says it once, as she fills. When you stop, all of it goes back
// into the strokes where it is.
//
// How it is made. The ship, the tug, the city and the quay are one BatchedMesh in his paint (a shader of the show's
// own: each part laid in from the water up with a wet light edge; faces broken at the edges; a scumble of dabs a few
// centimetres across over every surface, a dab here and there pulled to violet-grey or ochre, as his broken colour
// is). The sails are one mesh: fifteen sails (eleven square, the mizzen has no course; two jibs; the spanker) whose
// shape is set in the vertex shader from their corners, furled in a roll under the yard, hanging slack, or full with
// the belly low in the middle; the yards are braced round to the wind. The water, smoke, windows, touches of light and
// the crew are one instanced set of cards; the river is one of them, a single laid sheet whose fragment shader paints
// his level strokes, with the boats' shadows, bow waves and wakes, and the gust, in it, so it is never a slab, and its
// edges run out raggedly into the wall's foot. The colours are sampled off the canvas. Three draw calls, about 270
// marks (room for 420), under 0.15 ms of update a frame.
//
// The neighbours: two Chinese scrolls on the same wall 3.74 m either side (Water Pavilion and Flight of Geese, neither
// alive) are well clear; the funerary urn's case stands 1.8 m to the left, 1.26 m out, and nothing of the show comes
// within 0.35 m of it (the river ends at 1.6 m left, the roofs at 1.13 m). Nothing is ever drawn over a canvas.
// Reduce motion: the sails drop and fill smoothly, with no overshoot; no shake in the cloth, no rocking, the smoke
// rises without waving, the river drifts at half speed and does not shimmer, and every sound comes in softer.
// The little white sail on the river is what gets out (src/escape/sailboat.js).
//
// It leaves out the bridge itself, the gold sky and the far shore: the museum's own text says he set the bridge into
// the landscape rather than making a show of its building, so it stays in the picture, and the eye goes back up to it.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture, rng } from '../paintlife.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the clock of one sailing (seconds)
// While you keep looking it goes round again: the next ship is laid in at the wharf as the last goes into the strokes.
const P = 12;
const C = {
  tugIn: [0.3, 1.95],          // the tug comes out of the river at the wall's foot, on the right, and lies ahead of her
  tugGone: 5.1,                // and, the towline let go, goes back into it at the wall's foot under the picture
  bell: 2.0,                   // her bell: two strokes, twice
  tow: [2.2, 3.7],             // the tug draws her off the wharf into the stream
  loose: 3.75,                 // the sails are let fall, one after another, and hang
  gust: 4.15,                  // the wind comes off the river out of the picture's foot, on the right
  fill: 4.75,                  // and fills them
  vmax: 0.4,                   // her speed under sail, metres a second
};
// Where things are (u along the wall to the right of the picture's middle, o out from the wall), in metres.
const BERTH = [0.9, 0.69], OFF = [0.68, 0.42], LEFT = [0.66, 0.42];
const RUN = [[0.66, 0.42], [0.2, 0.405], [-0.35, 0.375], [-0.8, 0.32], [-1.15, 0.22], [-1.38, 0.09], [-1.47, -0.02]];
const TUG_OUT = [1.66, 0.05];
const TOWD = 0.86;             // from her middle to the tug's, towing
const WIND = [-0.55, 0.85];    // the way the wind blows once it comes (left, out into the room), on the floor

// ---------------------------------------------------------------- the ship (z forward, y up from the water, x to her
// starboard: towards the room while she heads left)
const SHIP = { len: 0.7, beam: 0.118, free: 0.05, bow: 0.017, stern: 0.009, pb: 2.1, ps: 4.2, keel: -0.03 };
const TUGH = { len: 0.25, beam: 0.074, free: 0.032, bow: 0.013, stern: 0.004, pb: 1.7, ps: 3.0, keel: -0.024 };
const halfBeam = (S, z) => { const e = z / (S.len / 2), ae = Math.min(1, Math.abs(e)); return S.beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(ae, e > 0 ? S.pb : S.ps)), 0.6); };
const deckAt = (S, z) => { const e = z / (S.len / 2); return S.free + (e > 0 ? S.bow : S.stern) * Math.pow(Math.min(1, Math.abs(e)), 2.2); };
const keelAt = (S, z) => { const e = z / (S.len / 2); return S.keel + (-S.keel * 0.85) * Math.pow(Math.min(1, Math.abs(e)), 3); };
// Three masts, each with four yards: [height, half width] for the course, topsail, topgallant and royal.
const MASTS = [
  { z: 0.185, top: 0.47, yards: [[0.165, 0.104], [0.272, 0.088], [0.362, 0.068], [0.43, 0.05]] },
  { z: -0.005, top: 0.5, yards: [[0.176, 0.112], [0.287, 0.094], [0.382, 0.073], [0.457, 0.054]] },
  { z: -0.19, top: 0.42, yards: [[0.152, 0.088], [0.247, 0.075], [0.327, 0.058], [0.392, 0.042]] },
];
const SS = 1.2;                // she is built at this scale in her frame (all her measures above are before it)
const SHIP_H = 0.52 * SS;      // her height to the main truck (the paint is laid in from the water up to there)
// The sails: [kind (0 square, 1 a jib, 2 the spanker), group (the mast whose yards brace it), corners: foot left, foot
// right, head right, head left as [x, y, z], and the order they are let fall in]
function sailList() {
  const out = [];
  MASTS.forEach((m, mi) => {
    for (let k = mi === 2 ? 1 : 0; k < 4; k++) {
      const [hy, hw] = m.yards[k], fy = k === 0 ? 0.083 : m.yards[k - 1][0] + 0.007, fw = k === 0 ? hw * 1.0 : m.yards[k - 1][1] * 0.96, z = m.z + 0.009;
      // (the topsails first, then the topgallants, the courses, the royals: as a crew working down from aloft would not,
      // but as the eye reads best, the big middle ones first)
      const ord = [2, 0, 1, 3][k] * 3 + mi;
      out.push({ kind: 0, g: mi, c: [[-fw, fy, z], [fw, fy, z], [hw * 0.93, hy - 0.006, z], [-hw * 0.93, hy - 0.006, z]], ord });
    }
  });
  // the jibs: tack on the bowsprit, head up the fore stay, clew aft and low
  out.push({ kind: 1, g: -1, c: [[0, 0.083, 0.425], [0, 0.11, 0.285], [0, 0.338, 0.2], [0, 0.338, 0.2]], ord: 12 });
  out.push({ kind: 1, g: -1, c: [[0, 0.092, 0.49], [0, 0.13, 0.33], [0, 0.405, 0.2], [0, 0.405, 0.2]], ord: 13 });
  // the spanker: luff up the mizzen, foot along its boom, head along its gaff
  out.push({ kind: 2, g: -1, c: [[0, 0.09, -0.205], [0, 0.094, -0.375], [0, 0.265, -0.33], [0, 0.245, -0.205]], ord: 14 });
  return out;
}
const SAILS = sailList();
const NS = SAILS.length;

// ---------------------------------------------------------------- the city on the near bank: his roofs
// [u, o, w (along the wall), d (out), h, roof ('flat' | 'ridge' along the wall | 'gable' end to you), chimneys
// [[x, z] in the building's own frame, from its middle], wall colour, rows of windows, order laid in]
const CITY = [
  // the waterfront row, the yellow warehouse tallest among them, as he has it by the river
  { u: -1.0, o: 0.95, w: 0.26, d: 0.2, h: 0.12, roof: 'flat', ch: [[-0.08, -0.03], [0.08, 0.04]], wall: 'brick', rows: 2, ord: 0 },
  { u: -0.73, o: 0.94, w: 0.26, d: 0.18, h: 0.1, roof: 'ridge', ch: [[0.07, 0.0]], wall: 'brickD', rows: 2, ord: 0 },
  { u: -0.46, o: 0.95, w: 0.28, d: 0.18, h: 0.165, roof: 'flat', ch: [[-0.1, -0.04], [0.1, 0.03]], wall: 'yellow', rows: 3, ord: 1 },
  { u: -0.19, o: 0.96, w: 0.24, d: 0.2, h: 0.11, roof: 'gable', ch: [[0.05, -0.05]], wall: 'brickL', rows: 2, ord: 1 },
  { u: 0.03, o: 0.95, w: 0.18, d: 0.18, h: 0.08, roof: 'ridge', ch: [[-0.04, 0.0]], wall: 'brick', rows: 1, ord: 2 },
  // the next row back
  { u: -0.98, o: 1.21, w: 0.3, d: 0.24, h: 0.09, roof: 'flat', ch: [[-0.1, 0.05], [0.09, -0.04]], wall: 'brickD', rows: 1, ord: 2 },
  { u: -0.67, o: 1.2, w: 0.3, d: 0.22, h: 0.13, roof: 'flat', ch: [[-0.09, 0.0], [0.1, 0.05]], wall: 'brick', rows: 2, ord: 2 },
  { u: -0.37, o: 1.21, w: 0.28, d: 0.24, h: 0.085, roof: 'ridge', ch: [[-0.08, 0.0], [0.09, 0.0]], wall: 'brickD', rows: 1, ord: 3 },
  { u: -0.08, o: 1.2, w: 0.28, d: 0.22, h: 0.1, roof: 'flat', ch: [[0.09, -0.04]], wall: 'brickL', rows: 2, ord: 3 },
  // behind the wharf, on the right: lower, the ship's masts standing up among them as his do
  { u: 0.43, o: 1.11, w: 0.26, d: 0.2, h: 0.075, roof: 'ridge', ch: [[-0.06, 0.0]], wall: 'brickD', rows: 1, ord: 1 },
  { u: 0.71, o: 1.11, w: 0.3, d: 0.2, h: 0.095, roof: 'flat', ch: [[-0.09, -0.04], [0.08, 0.03]], wall: 'brick', rows: 2, ord: 1 },
  { u: 1.0, o: 1.12, w: 0.28, d: 0.22, h: 0.085, roof: 'gable', ch: [[0.05, 0.05]], wall: 'brickL', rows: 1, ord: 2 },
  { u: 1.29, o: 1.11, w: 0.3, d: 0.2, h: 0.11, roof: 'flat', ch: [[-0.1, 0.0], [0.09, -0.05]], wall: 'brick', rows: 2, ord: 2 },
  { u: 1.55, o: 1.13, w: 0.22, d: 0.24, h: 0.085, roof: 'ridge', ch: [[0.04, 0.0]], wall: 'brickD', rows: 1, ord: 3 },
];
const QUAY = { u0: 0.22, u1: 1.66, o0: 0.775, o1: 1.0, h: 0.028 };
const BOLLARDS = [0.45, 0.66, 1.06, 1.27];

// ---------------------------------------------------------------- his colours, off the canvas
// The river: his turquoise and cerulean, laid level, with cream and a little of the sky's gold in it near the far side.
const WATER = [['#90a98b', 2.0], ['#a3b694', 1.4], ['#3f6a5a', 2.0], ['#4d7a6a', 1.6], ['#7e9e86', 1.4], ['#b4bf98', 0.8], ['#6a6749', 0.6]];
const GOLDW = ['#c9c48e', '#d8cf9c', '#b8b47e'];
const WASH = ['#4f7a68', '#557f6c', '#4a7464', '#527c72'];
const GROUND = ['#373027', '#43382c', '#3a382d', '#494435', '#4a3a2d', '#5b3c2c'];
const SMOKE = ['#e2dfcc', '#cfcdb9', '#b4b5a2', '#919482'];
const TSMOKE = ['#2c2a24', '#3f3c33', '#5a584c', '#7a7a6a'];

// ---------------------------------------------------------------- geometry, painted
// Every part of the rig has a position, a normal, a colour (his light is in it: from the left, low and gold) and
// aFace: where on its face each point is (x, y in metres, the face's w and h; h < 0 when its foot is ragged too), so
// the shader can break each edge into the ragged ends of strokes.
class Geo {
  constructor() { this.p = []; this.c = []; this.f = []; }
  tri(a, b, c, ca, cb, cc, fa, fb, fc) {
    for (const [p, k, f] of [[a, ca, fa], [b, cb, fb], [c, cc, fc]]) { this.p.push(p[0], p[1], p[2]); this.c.push(k.r, k.g, k.b); this.f.push(f[0], f[1], f[2], f[3]); }
  }
  // corners: foot left, foot right, head right, head left (as seen from outside); w, h the face's size
  quad(p0, p1, p2, p3, c0, c1, c2, c3, w, h) {
    const H = Math.abs(h), f0 = [0, 0, w, h], f1 = [w, 0, w, h], f2 = [w, H, w, h], f3 = [0, H, w, h];
    this.tri(p0, p1, p2, c0, c1, c2, f0, f1, f2); this.tri(p0, p2, p3, c0, c2, c3, f0, f2, f3);
  }
  // a geometry from three (non-indexed, with colours), not ragged
  add(g) {
    const p = g.attributes.position.array, c = g.attributes.color.array;
    for (let i = 0; i < p.length; i += 3) { this.p.push(p[i], p[i + 1], p[i + 2]); this.c.push(c[i], c[i + 1], c[i + 2]); this.f.push(1, 1, 2, 2); }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aFace', new THREE.Float32BufferAttribute(this.f, 4)); g.computeVertexNormals();
    return g;
  }
}
// A tapering pole from a to b ([x, y, z]), its lit side to the light (L, a unit Vector3 in the same frame)
function pole(a, b, r0, r1, base, lit, dark, Lt, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true).toNonIndexed();
  g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z);
  g.computeVertexNormals();
  const n = g.attributes.normal, col = new Float32Array(n.count * 3), k = new THREE.Color(), nv = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { nv.fromBufferAttribute(n, i); const l = nv.dot(Lt); k.copy(dark).lerp(base, sm(l, -0.6, 0.1)).lerp(lit, sm(l, 0.2, 0.9)); col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// A box from (x0, y0, z0) to (x1, y1, z1), each face its own tone (fn(face) -> [foot colour, head colour]), its top
// edges ragged; the top face ragged all round.
function boxInto(G, x0, x1, y0, y1, z0, z1, fn, { top = true, back = true } = {}) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  let [a, b] = fn('front'); G.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], a, a, b, b, w, h);
  [a, b] = fn('left'); G.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], a, a, b, b, d, h);
  [a, b] = fn('right'); G.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], a, a, b, b, d, h);
  if (back) { [a, b] = fn('back'); G.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], a, a, b, b, w, h); }
  if (top) { [a, b] = fn('top'); G.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], a, a, b, b, w, -d); }
}
// A hull lofted from stern to bow (Sisley's tow, src/life/58984-landscape-along-the-seine.js, is lofted the same way)
function hullInto(G, S, paint, nu = 36, nv = 10) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= nu; i++) {
    const e = i / nu * 2 - 1, z = e * S.len / 2, hb = halfBeam(S, z) + 0.0006, top = deckAt(S, z), yb = keelAt(S, z);
    for (let j = 0; j <= nv; j++) {
      const a = j / nv * Math.PI, cs = Math.cos(a), sn = Math.sin(a), y = yb + (top - yb) * Math.pow(sn, 0.22);
      pos.push(hb * Math.sign(cs) * Math.pow(Math.abs(cs), 0.35), y, z); paint(e, y / top, cs, c); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  G.add(g.toNonIndexed());
  // her deck, a little under the rail, in planks
  const N = 18;
  for (let i = 0; i < N; i++) {
    const za = (i / N * 2 - 1) * S.len / 2 * 0.985, zb = ((i + 1) / N * 2 - 1) * S.len / 2 * 0.985, ya = deckAt(S, za) - 0.006, yb2 = deckAt(S, zb) - 0.006, ha = halfBeam(S, za) * 0.93, hb2 = halfBeam(S, zb) * 0.93;
    const ca = paint(9, za / (S.len / 2), 0, new THREE.Color()), cb = paint(9, zb / (S.len / 2), 0, new THREE.Color());
    G.quad([-ha, ya, za], [ha, ya, za], [hb2, yb2, zb], [-hb2, yb2, zb], ca, ca, cb, cb, 1, 2);
  }
}

// ---------------------------------------------------------------- the rig's paint (one material for every solid thing)
// Unlit: his light is in the vertex colours. The shader scumbles each part in its own frame (so the paint stays put
// as it moves), breaks every edge into the ragged ends of strokes, and lays each part in from the water up as it is
// painted, or takes it out the same way: the per-part colour of the batch carries r, how far it is laid in, and g, one
// over its height.
function rigMaterial(u) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aFace; varying vec4 vFace; varying vec3 vLp; varying vec3 vWp; varying vec3 vInst;')
      .replace('#include <color_vertex>', `
#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
  vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
  vColor *= color;
#endif
#ifdef USE_BATCHING_COLOR
  vInst = getBatchingColor( getIndirectIndex( gl_DrawID ) );
#else
  vInst = vec3( 1.0 );
#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  vLp = position; vFace = aFace;
  #ifdef USE_BATCHING
  vWp = (modelMatrix * (batchingMatrix * vec4(transformed, 1.0))).xyz;
  #else
  vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uFloor; varying vec4 vFace; varying vec3 vLp; varying vec3 vWp; varying vec3 vInst;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    // laid in from the water up (or taken out the same way), raggedly, a lighter wet edge at the front of it
    float hh = (vWp.y - uFloor) * vInst.g;
    float g = vInst.r * 1.32 - 0.16 - hh - 0.2 * vn3(vLp * 38.0) - 0.08 * vn3(vLp * 140.0);
    if (g < 0.0) discard;
    // every edge of a face is the ragged end of a stroke (h < 0: its foot too)
    float fw = vFace.z, fh = abs(vFace.w);
    float e = min(min(vFace.x, fw - vFace.x), fh - vFace.y); if (vFace.w < 0.0) e = min(e, vFace.y);
    float rn = vn3(vLp * vec3(90.0, 30.0, 90.0)) * 0.7 + 0.3 * vn3(vLp * 260.0);
    if (e < 0.0065 * rn) discard;
    // his scumble: broken tone in short dabs, and a lighter loaded touch here and there
    float k1 = vn3(vLp * vec3(34.0, 70.0, 34.0)), k2 = vn3(vLp * vec3(120.0, 80.0, 120.0) + 4.3), k3 = vn3(vLp * vec3(18.0, 14.0, 18.0) + 1.7), k4 = vn3(vLp * vec3(48.0, 48.0, 48.0) + 9.1);
    diffuseColor.rgb *= 0.74 + 0.38 * k1 + 0.16 * (k2 - 0.5) + 0.18 * (k3 - 0.5);
    // (a dab here and there pulled towards violet-grey, another towards ochre, as his broken colour is)
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.88, 1.1), smoothstep(0.62, 0.85, k4) * 0.8 * vInst.b);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.14, 1.04, 0.8), smoothstep(0.62, 0.85, 1.0 - k4) * 0.6 * vInst.b);
    diffuseColor.rgb *= 1.0 + 0.35 * (1.0 - smoothstep(0.0, 0.05, g)) * step(vInst.r, 0.995);
    diffuseColor.rgb *= vInst.b;
  }`);
  };
  m.customProgramCacheKey = () => 'ranger-brooklyn-rig';
  return m;
}

// ---------------------------------------------------------------- the sails: one mesh, worked out in its shader
// Each sail is a sheet of cloth whose four corners are uniforms (in the ship's frame). Furled it is a roll along its
// yard (or its stay, or its mast); let fall, it drops and hangs in folds and stirs; filled, it bellies out to leeward
// and the yards come round to the wind. The light is worked out from the cloth's own curve: gold where the low sun is
// on it, a cool grey-blue where it is not.
const NU = 9, NV = 8;
const GL = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const SHEET = [-1.6, -0.04, 1.8, 0.92];      // the river's sheet: u0, o0, u1, o1
function sailGeometry() {
  const pos = [], aS = [], idx = [];
  let base = 0;
  for (let s = 0; s < NS; s++) {
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { pos.push(0, 0, 0); aS.push(s, i / NU, j / NV); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = base + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    base += (NU + 1) * (NV + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  return g;
}
function sailMaterial(u) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    const decl = `uniform vec4 uC[${NS * 4}]; uniform vec4 uSt[${NS}]; uniform vec3 uBrace; uniform float uTime, uRev, uFloor, uHs; uniform vec3 uLd;`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${decl}
attribute vec3 aS; varying vec3 vN; varying vec2 vUV; varying float vLo; varying float vFi; varying vec2 vWH; varying float vS; varying float vHw; varying vec3 vSp;
vec3 sailAt(int s, float u, float v) {
  vec4 c0 = uC[s * 4], c1 = uC[s * 4 + 1], c2 = uC[s * 4 + 2], c3 = uC[s * 4 + 3];
  vec4 st = uSt[s]; float kind = c0.w, lo = st.x, fi = st.y;
  vec3 p;
  if (kind < 0.5) {
    // square: furled, all its cloth is in a roll under the yard; let fall, it drops to its foot
    float dv = v * mix(0.16, 1.0, lo);
    p = mix(mix(c3.xyz, c2.xyz, u), mix(c0.xyz, c1.xyz, u), dv);
    p.z += (1.0 - lo) * (0.012 + 0.005 * sin(u * 19.0 + c1.w)) * sin(3.1416 * v) * (1.0 - (2.0 * u - 1.0) * (2.0 * u - 1.0) * 0.6);
  } else {
    // a jib gathers down its stay, the spanker in against its mast
    float g = mix(0.12, 1.0, lo), du = kind < 1.5 ? u * g : u, dw = kind < 1.5 ? v : v * g;
    p = mix(mix(c3.xyz, c2.xyz, dw), mix(c0.xyz, c1.xyz, dw), du);
    p.x += (1.0 - lo) * 0.004;
  }
  float H = length(c3.xyz - c0.xyz), W = length(c2.xyz - c3.xyz), hw = c0.w < 0.5 ? 1.0 : 0.0;
  vec3 bd = kind < 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  // hanging slack in its gear: folds, and a stir in them
  float slack = lo * (1.0 - fi), x = 2.0 * u - 1.0;
  p += bd * slack * ((0.007 * sin(u * 10.0 + c1.w * 3.0) + 0.006 * sin(v * 7.0 + u * 4.0 + uTime * st.z)) * (0.25 + v));
  if (kind < 0.5) p.x *= 1.0 - slack * 0.06 * v;
  // full: the belly, deepest low in the middle, and the leeches curling
  float bel = kind < 0.5 ? (1.0 - x * x * 0.85) * sin(3.1416 * (0.1 + 0.9 * v)) : sin(3.1416 * u) * sin(3.1416 * (0.15 + 0.85 * v));
  p += bd * fi * bel * (kind < 0.5 ? 0.26 * H : 0.17 * W) * (1.0 + st.w * 0.015 * sin(uTime * 9.0 + u * 5.0));
  // the yards come round to the wind
  if (kind < 0.5) { float a = c2.w < 0.5 ? uBrace.x : c2.w < 1.5 ? uBrace.y : uBrace.z, mz = c3.w; vec2 d = vec2(p.x, p.z - mz); p.x = d.x * cos(a) + d.y * sin(a); p.z = mz - d.x * sin(a) + d.y * cos(a); }
  return p;
}`).replace('#include <begin_vertex>', `
  int si = int(aS.x + 0.5);
  vec3 transformed = sailAt(si, aS.y, aS.z);
  vec3 pu = sailAt(si, aS.y + 0.02, aS.z) - transformed, pv = sailAt(si, aS.y, aS.z + 0.02) - transformed;
  vN = normalize(mat3(modelMatrix) * normalize(cross(pv, pu)));
  vUV = aS.yz; vLo = uSt[si].x; vFi = uSt[si].y; vS = aS.x;
  { vec4 c0 = uC[si * 4], c2 = uC[si * 4 + 2], c3 = uC[si * 4 + 3]; vWH = vec2(length(c2.xyz - c3.xyz), length(c3.xyz - c0.xyz)); vHw = c0.w; }
  vSp = transformed;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  vSp = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uRev, uFloor, uHs, uGold; uniform vec3 uLd, cLit, cMid, cShade, cRoll; varying vec3 vN; varying vec2 vUV; varying float vLo; varying float vFi; varying vec2 vWH; varying float vS; varying float vHw; varying vec3 vSp;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec2 q = vUV * vec2(7.0, 5.0) + vS * 3.7;
    // laid in with the ship, from the water up
    float g = uRev * 1.32 - 0.16 - (vSp.y - uFloor) * uHs - 0.2 * vn(q * 2.3) - 0.08 * vn(q * 9.0);
    if (g < 0.0) discard;
    // the edges of the cloth: never a ruled line
    float w = vWH.x, h = max(vWH.y * mix(0.16, 1.0, vLo), 0.05);
    float e = min(min(vUV.x, 1.0 - vUV.x) * w, min(vUV.y, 1.0 - vUV.y) * h * (vHw < 0.5 ? 1.0 : 3.0));
    if (vHw > 0.5) e = min(vUV.x, 1.0 - vUV.x) * w * 0.5 + min(vUV.y, 1.0 - vUV.y) * vWH.y * 0.5;
    if (e < 0.004 * (0.4 + vn(q * 6.0))) discard;
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    float l = dot(n, uLd), k = smoothstep(-0.35, 0.85, l);
    vec3 c = mix(cShade, cMid, smoothstep(0.0, 0.5, k));
    c = mix(c, cLit, smoothstep(0.4, 1.0, k) * (0.15 + 0.85 * uGold * vFi));
    c *= mix(0.82, 1.0, max(vFi, 1.0 - vLo));
    // furled, a roll of his cream and umber
    c = mix(cRoll * (0.75 + 0.5 * vn(q * 4.0)), c, smoothstep(0.1, 0.6, vLo));
    // the cloth in his strokes: up and down it as the cloths run, broken, a lighter loaded touch here and there
    float s1 = vn(vec2(vUV.x * 26.0 + vS, vUV.y * 3.0)), s2 = vn(vec2(vUV.x * 9.0, vUV.y * 9.0) + vS * 2.0);
    c *= 0.78 + 0.32 * s1 + 0.2 * (s2 - 0.5) - 0.06 * smoothstep(0.82, 1.0, abs(2.0 * vUV.x - 1.0));
    c *= 1.0 + 0.35 * (1.0 - smoothstep(0.0, 0.05, g)) * step(uRev, 0.995);
    diffuseColor.rgb = c;
  }`);
  };
  m.customProgramCacheKey = () => 'ranger-brooklyn-sails';
  return m;
}

lifeFor(16545, {
  title: /^Brooklyn Bridge/,
  word: 'sail',
  stage: { out: 1.6, half: 1.7, cam: { dist: 2.4, height: 0.8, side: 0.36, fov: 60, lookU: 0.3, lookOut: 0.45, lookH: 0.92, floorOut: 0.95 } },
  wake: 2, ret: 2.2,

  build(L) {
    const P0 = L.pal, col = (h, a = 0.15) => P0.near(h, a);
    this.col = col;
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
    this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.qt = new THREE.Quaternion(); this.s3 = new THREE.Vector3(1, 1, 1); this.sc3 = new THREE.Vector3(1, 1, 1); this.m4 = new THREE.Matrix4(); this.m5 = new THREE.Matrix4();
    this.kc = new THREE.Color(); this.ic = new THREE.Color();
    this.calm = false; this.told = -1; this.bT = 0;
    // his light: low, from the left of the picture, a little from the room and from above
    this.Lw = new THREE.Vector3().addScaledVector(this.T3, -0.7).addScaledVector(this.N3, 0.45).addScaledVector(this.UP, 0.55).normalize();
    this.ship = { M: new THREE.Matrix4(), u: BERTH[0], o: BERTH[1], du: -1, dv: 0, rev: 0, sp: 0, roll: 0 };
    this.tug = { M: new THREE.Matrix4(), u: TUG_OUT[0], o: TUG_OUT[1], du: -1, dv: 0, rev: 0, sp: 0 };
    this.makePaths();
    this.buildRig(L, col);
    this.buildSails(L, col);
    this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.lap = L.voice().loop({ lp: 900, hp: 220 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- her way out, worked out once
  makePaths() {
    const c = new THREE.CatmullRomCurve3(RUN.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
    const N = 256, T = new Float32Array((N + 1) * 4), v = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { c.getPointAt(i / N, v); c.getTangentAt(i / N, d); T[i * 4] = v.x; T[i * 4 + 1] = v.z; T[i * 4 + 2] = d.x; T[i * 4 + 3] = d.z; }
    const len = c.getLength();
    this.run = {
      len,
      at(s, o) {
        const q = clamp01(s / len) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, j = i * 4;
        o.u = T[j] + (T[j + 4] - T[j]) * f; o.o = T[j + 1] + (T[j + 5] - T[j + 1]) * f; o.du = T[j + 2] + (T[j + 6] - T[j + 2]) * f; o.dv = T[j + 3] + (T[j + 7] - T[j + 3]) * f;
        if (s > len) { o.u += o.du * (s - len); o.o += o.dv * (s - len); }
        return o;
      },
    };
    // how far she has run under sail by cycle time c: her speed comes up over a second and a half once she fills
    const HZ = 60, n = Math.ceil((P - C.fill) * HZ) + 2, S = this.runS = new Float32Array(n); let s = 0;
    for (let i = 0; i < n; i++) { S[i] = s; const t = C.fill + i / HZ; s += C.vmax * sm(t, C.fill + 0.05, C.fill + 1.6) / HZ; }
    this.sAt = cc => { if (cc <= C.fill) return 0; const f = (cc - C.fill) * HZ, i = Math.min(n - 2, Math.floor(f)); return S[i] + (S[i + 1] - S[i]) * Math.min(1, f - i); };
    this.q = { u: 0, o: 0, du: 0, dv: 0 };
  },

  // ---------------------------------------------------------------- the rig: the city, the wharf, the ship, the tug
  buildRig(L, col) {
    this.ru = { uFloor: { value: L.y } };
    const rig = this.rig = L.rig(40, 24000, rigMaterial(this.ru));
    const R = rng(16545);
    const k = (h, a) => col(h, a == null ? 0.12 : a);
    // ---- his buildings: brick in his reds, the faces to the light warm and loaded, the far faces dark; tar and
    // slate roofs, gold where the low sun lies along them
    const Lc = new THREE.Vector3(-0.7, 0.55, 0.45).normalize();      // (in a building's frame: x along the wall, z out)
    const WALLS = {
      brick: ['#5b3c2c', '#7e4e36', '#3a2a22', '#4a3328'], brickL: ['#614533', '#86573a', '#3e2e24', '#503a2c'],
      brickD: ['#4f3528', '#6e4630', '#33261f', '#43302a'], yellow: ['#8e7e4d', '#aa9452', '#5e5738', '#6e6542'],
    };
    const ROOFS = [['#43382c', '#635943', '#2f2a24', '#7d7556'], ['#3e3a36', '#5e5852', '#2a2724', '#827a6a'], ['#4a3426', '#6a4a34', '#2e2219', '#8a6a4c'], ['#383a30', '#56584a', '#26271f', '#787a62']];
    this.parts = []; this.city = [];
    for (const B of CITY) {
      const G = new Geo(), wc = WALLS[B.wall].map(h => k(h)), rc = ROOFS[Math.floor(R() * ROOFS.length)].map(h => k(h, 0.08)), j = 0.92 + 0.16 * R();
      const hw = B.w / 2, hd = B.d / 2;
      const tone = f => {
        const base = f === 'front' ? wc[0] : f === 'left' ? wc[1] : f === 'right' ? wc[2] : f === 'back' ? wc[3] : rc[0];
        const top = f === 'top' ? rc[1] : base.clone().multiplyScalar(1.06 * j), foot = f === 'top' ? rc[0] : base.clone().multiplyScalar(0.62 * j);
        return [foot, top];
      };
      // its lot: the dark ground of the streets round it, a little wider than it, ragged at its edge (the lots overlap,
      // so the houses stand in one dark mass, as his do)
      const gd = k('#2c2620', 0.08), gl = k('#3d3428', 0.08);
      boxInto(G, -hw - 0.04, hw + 0.04, -0.004, 0.006, -hd - 0.045, hd + 0.045, f => f === 'top' ? [gd, gl] : [gd, gd]);
      boxInto(G, -hw, hw, 0, B.h, -hd, hd, tone, { top: B.roof === 'flat' });
      if (B.roof === 'flat') {
        // a parapet and cornice along the front, lit along its top
        boxInto(G, -hw - 0.004, hw + 0.004, B.h, B.h + 0.012, hd - 0.012, hd + 0.005, f => f === 'top' ? [k('#c7a77a'), k('#d9b98a')] : f === 'front' ? [wc[0].clone().multiplyScalar(0.7), wc[1]] : tone(f));
        // a skylight or a bulkhead on the roof
        if (R() < 0.7) { const x = (R() - 0.5) * B.w * 0.5; boxInto(G, x - 0.03, x + 0.03, B.h, B.h + 0.022, -hd * 0.6, -hd * 0.6 + 0.05, f => f === 'top' ? [rc[1], rc[3]] : tone(f)); }
      } else if (B.roof === 'ridge') {
        // a pitched roof, its ridge along the wall: the slope towards you, the slope away, and the two gable ends
        const rh = B.d * 0.42, y0 = B.h, y1 = B.h + rh;
        G.quad([-hw - 0.006, y0, hd + 0.008], [hw + 0.006, y0, hd + 0.008], [hw + 0.006, y1, 0], [-hw - 0.006, y1, 0], rc[0], rc[0], rc[1], rc[1], B.w + 0.012, Math.hypot(rh, hd));
        G.quad([hw + 0.006, y0, -hd - 0.008], [-hw - 0.006, y0, -hd - 0.008], [-hw - 0.006, y1, 0], [hw + 0.006, y1, 0], rc[2], rc[2], rc[0], rc[0], B.w + 0.012, Math.hypot(rh, hd));
        const gl = wc[1], gr = wc[2];
        G.tri([-hw, y0, hd], [-hw, y0, -hd], [-hw, y1, 0], gl, gl, gl.clone().multiplyScalar(1.05), [0, 0, B.d, 1], [B.d, 0, B.d, 1], [B.d / 2, 0.5, B.d, 1]);
        G.tri([hw, y0, -hd], [hw, y0, hd], [hw, y1, 0], gr, gr, gr, [0, 0, B.d, 1], [B.d, 0, B.d, 1], [B.d / 2, 0.5, B.d, 1]);
      } else {
        // a gable end towards you: the two slopes go back from it, the light on the left one
        const rh = B.w * 0.45, y0 = B.h, y1 = B.h + rh;
        G.quad([-hw - 0.008, y0, hd + 0.006], [-hw - 0.008, y0, -hd - 0.006], [0, y1, -hd - 0.006], [0, y1, hd + 0.006], rc[1], rc[1], rc[3], rc[3], B.d + 0.012, Math.hypot(rh, hw));
        G.quad([hw + 0.008, y0, -hd - 0.006], [hw + 0.008, y0, hd + 0.006], [0, y1, hd + 0.006], [0, y1, -hd - 0.006], rc[2], rc[2], rc[0], rc[0], B.d + 0.012, Math.hypot(rh, hw));
        const gf = wc[0].clone().multiplyScalar(1.04), gb = wc[3];
        G.tri([-hw, y0, hd], [hw, y0, hd], [0, y1, hd], gf, gf, gf.clone().multiplyScalar(1.1), [0, 0, B.w, 1], [B.w, 0, B.w, 1], [B.w / 2, 0.5, B.w, 1]);
        G.tri([hw, y0, -hd], [-hw, y0, -hd], [0, y1, -hd], gb, gb, gb, [0, 0, B.w, 1], [B.w, 0, B.w, 1], [B.w / 2, 0.5, B.w, 1]);
      }
      // the chimney stacks: brick, lit on the left, a dark pot on top
      const chTop = [];
      for (const [cx, cz] of B.ch) {
        const ridge = B.roof === 'flat' ? 0 : B.roof === 'ridge' ? B.d * 0.42 * (1 - Math.abs(cz) / hd) : B.w * 0.45 * (1 - Math.abs(cx) / hw);
        const y0 = B.h + ridge - 0.01, y1 = B.h + ridge + 0.035 + 0.015 * R(), s = 0.012 + 0.005 * R();
        boxInto(G, cx - s, cx + s, y0, y1, cz - s, cz + s, f => f === 'top' ? [k('#2a2220'), k('#3a2e28')] : f === 'left' ? [wc[1].clone().multiplyScalar(0.8), wc[1].clone().multiplyScalar(1.15)] : tone(f));
        chTop.push([cx, y1 + 0.004, cz]);
      }
      const g = rig.geo(G.geo()), id = rig.add(g);
      this.parts.push(id);
      const p = L.floor(B.u, B.o, new THREE.Vector3());
      this.city.push({ B, id, x: p.x, z: p.z, ch: chTop, r: 0 });
    }
    // ---- the wharf: his dark timber edge to the river, the planks of its deck going back to the street, the posts
    {
      const G = new Geo(), Q = QUAY, w = Q.u1 - Q.u0, d = Q.o1 - Q.o0, hw = w / 2, hd = d / 2;
      const plank = k('#463b30'), plankL = k('#564a3c'), timber = k('#2a221c'), timberL = k('#423629');
      // the deck in planks, laid across the wharf, each its own tone
      const n = 34;
      for (let i = 0; i < n; i++) {
        const x0 = -hw + w * i / n, x1 = -hw + w * (i + 1) / n - 0.002, t = 0.85 + 0.3 * R(), cc = plank.clone().lerp(plankL, R() * 0.8).multiplyScalar(t), cf = cc.clone().multiplyScalar(0.8);
        G.quad([x0, Q.h, hd], [x1, Q.h, hd], [x1, Q.h, -hd], [x0, Q.h, -hd], cf, cf, cc, cc, x1 - x0, -d);
      }
      // the stringer along its edge (towards the river), and the posts standing in the water under it
      boxInto(G, -hw, hw, -0.01, Q.h + 0.006, -hd, -hd + 0.018, f => f === 'top' ? [timberL, timberL] : [timber, timberL], { back: true });
      for (let x = -hw + 0.03; x < hw; x += 0.085 + 0.02 * R()) boxInto(G, x - 0.007, x + 0.007, -0.01, Q.h + 0.004, -hd - 0.008, -hd + 0.004, () => [timber, timberL]);
      for (const bu of BOLLARDS) G.add(pole([bu - (Q.u0 + Q.u1) / 2, Q.h, -hd + 0.03], [bu - (Q.u0 + Q.u1) / 2, Q.h + 0.024, -hd + 0.03], 0.008, 0.007, k('#2a2420'), k('#5a4a3e'), k('#1a1512'), Lc));
      this.iQuay = rig.add(rig.geo(G.geo())); this.parts.push(this.iQuay);
      this.quayP = L.floor((Q.u0 + Q.u1) / 2, (Q.o0 + Q.o1) / 2, new THREE.Vector3());
    }
    // ---- the ship: a black hull, a line of gold along her sheer where the low sun is on it, red at the water;
    // her deck; three masts and the bowsprit in his ochre, a few dark stays
    const Ls = new THREE.Vector3(0.45, 0.55, 0.65).normalize();     // (his light in her frame, as she heads left)
    {
      const G = new Geo();
      const hullD = k('#1c1716', 0.08), hullM = k('#2c2420', 0.1), hullL = k('#46382e', 0.1), gold = k('#c79c55'), boot = k('#6e3326', 0.12), deck = k('#9a7b52'), deckD = k('#6b5238');
      hullInto(G, SHIP, (e, y, side, c) => {
        if (e > 5) return c.copy(deckD).lerp(deck, 0.5 + 0.5 * Math.sin(y * 9.0)); // (the deck, by z)
        c.copy(hullD).lerp(hullM, sm(y, 0.1, 0.7)).lerp(hullL, 0.5 * sm(y, 0.6, 0.95) * sm(side, -0.2, 0.6));
        if (y > 0.8 && y < 0.92) c.lerp(gold, 0.85 * sm(side, -0.3, 0.4));
        if (y < 0.16) c.lerp(boot, 0.75);
        return c;
      });
      // a deckhouse amidships, a little house aft, the wheel
      boxInto(G, -0.03, 0.03, SHIP.free - 0.008, SHIP.free + 0.02, 0.06, 0.13, f => f === 'top' ? [k('#8a7a62'), k('#a89878')] : f === 'right' ? [k('#b7a988'), k('#d8c9a2')] : [k('#6c6250'), k('#958670')]);
      boxInto(G, -0.035, 0.035, SHIP.free - 0.006, SHIP.free + 0.016, -0.31, -0.24, f => f === 'top' ? [k('#7a6a52'), k('#9a8a6a')] : f === 'right' ? [k('#a8987a'), k('#c8b892')] : [k('#5c5244'), k('#857a66')]);
      // the masts, a little raked, and their tops; the bowsprit and jib-boom
      const mast = k('#b08a4e'), mastL = k('#e0b870'), mastD = k('#5e4a2e');
      for (const m of MASTS) {
        G.add(pole([0, SHIP.free - 0.01, m.z], [0, m.top, m.z - 0.012], 0.0062, 0.0026, mast, mastL, mastD, Ls, 7));
        // (the tops: a small platform at the head of each lower mast)
        const ty = (m.yards[0][0] + m.yards[1][0]) / 2 - 0.02;
        boxInto(G, -0.02, 0.02, ty, ty + 0.004, m.z - 0.012, m.z + 0.014, () => [mastD, mast]);
      }
      G.add(pole([0, SHIP.free + 0.012, 0.3], [0, 0.098, 0.53], 0.0055, 0.0025, mast, mastL, mastD, Ls, 6));
      // the stays: forward from each masthead, down to the bowsprit; and the backstays to her rail
      const rope = k('#2b231c', 0.06), ropeL = k('#4a3c2c', 0.06);
      const stay = (a, b) => G.add(pole(a, b, 0.0014, 0.0012, rope, ropeL, rope, Ls, 3));
      stay([0, 0.338, 0.2], [0, 0.083, 0.425]); stay([0, 0.405, 0.2], [0, 0.092, 0.49]); stay([0, 0.46, 0.18], [0, 0.098, 0.53]);
      stay([0, 0.49, -0.01], [0, 0.29, 0.18]); stay([0, 0.41, -0.195], [0, 0.29, -0.012]);
      for (const m of MASTS) for (const sd of [-1, 1]) { stay([0, m.yards[1][0] - 0.01, m.z], [sd * halfBeam(SHIP, m.z - 0.05) * 0.95, SHIP.free + 0.004, m.z - 0.055]); stay([0, m.yards[2][0] + 0.01, m.z - 0.004], [sd * halfBeam(SHIP, m.z - 0.1) * 0.95, SHIP.free + 0.004, m.z - 0.1]); }
      // the spanker's boom and gaff
      G.add(pole([0, 0.093, -0.2], [0, 0.093, -0.385], 0.003, 0.0024, mast, mastL, mastD, Ls, 5));
      G.add(pole([0, 0.245, -0.2], [0, 0.268, -0.335], 0.0026, 0.002, mast, mastL, mastD, Ls, 5));
      this.iShip = rig.add(rig.geo(G.geo()));
    }
    // the yards of each mast, which come round together to the wind (one part a mast)
    this.iYard = MASTS.map(m => {
      const G = new Geo(), mast = k('#a7834a'), mastL = k('#dcb46c'), mastD = k('#57442a');
      for (const [y, hw] of m.yards) G.add(pole([-hw, y, 0], [hw, y, 0], 0.0026, 0.0026, mast, mastL, mastD, Ls, 5));
      return rig.add(rig.geo(G.geo()));
    });
    // her lines to the wharf, bow and stern (a part each, stretched)
    {
      const G = new Geo(); G.add(pole([0, 0, 0], [0, 1, 0], 0.0018, 0.0018, k('#3a3026'), k('#5a4a38'), k('#2a2218'), new THREE.Vector3(1, 0, 0), 4));
      const gl = rig.geo(G.geo()); this.iLine = [rig.add(gl), rig.add(gl), rig.add(gl)];
    }
    // ---- the tug: black hull, a cream house with dark windows, a tall black funnel with a band, a short mast
    {
      const G = new Geo();
      hullInto(G, TUGH, (e, y, side, c) => {
        if (e > 5) return c.copy(k('#4c3c2e'));
        c.copy(k('#1a1614', 0.08)).lerp(k('#3a2c26', 0.1), sm(y, 0.2, 0.9) * sm(side, -0.2, 0.6));
        if (y > 0.84) c.lerp(k('#6e3326'), 0.55);
        return c;
      }, 24, 8);
      const cr = f => f === 'top' ? [k('#4a4236'), k('#5a5042')] : f === 'right' ? [k('#a89c7c'), k('#c4b690')] : f === 'front' ? [k('#8c8268'), k('#a89c7c')] : [k('#5e5646'), k('#7a705a')];
      boxInto(G, -0.02, 0.02, TUGH.free - 0.004, TUGH.free + 0.032, 0.0, 0.06, cr);
      boxInto(G, -0.016, 0.016, TUGH.free + 0.032, TUGH.free + 0.05, 0.03, 0.06, cr);
      G.add(pole([0, TUGH.free + 0.02, -0.02], [0, TUGH.free + 0.115, -0.03], 0.0085, 0.008, k('#1a1716'), k('#4a4440'), k('#0e0c0b'), Ls, 8));
      G.add(pole([0, TUGH.free + 0.088, -0.028], [0, TUGH.free + 0.096, -0.029], 0.0089, 0.0089, k('#6e3326'), k('#9a4a30'), k('#3a1a12'), Ls, 8));
      G.add(pole([0, TUGH.free + 0.03, 0.085], [0, TUGH.free + 0.13, 0.08], 0.0022, 0.0014, k('#8a6c44'), k('#c09858'), k('#4a3a24'), Ls, 4));
      this.iTug = rig.add(rig.geo(G.geo()));
    }
    this.boatParts = [this.iShip, ...this.iYard, ...this.iLine, this.iTug];
    // every part laid out of sight to begin with (r = 0), with one over its height
    for (const c of this.city) this.inst(c.id, 0, c.B.h + 0.12);
    this.inst(this.iQuay, 0, 0.06);
    for (const i of this.boatParts) this.inst(i, 0, SHIP_H);
    this.inst(this.iTug, 0, 0.16);
    // the city and the wharf do not move
    for (const c of this.city) rig.put(c.id, c.x, L.y, c.z, L.yawOut);
    rig.put(this.iQuay, this.quayP.x, L.y, this.quayP.z, L.yawOut);
  },
  // a part's paint: how far it is laid in (0..1), its height, its brightness
  inst(i, r, h, b = 1) { this.ic.setRGB(r, 1 / h, b); this.rig.mesh.setColorAt(i, this.ic); },

  // ---------------------------------------------------------------- the sails
  buildSails(L, col) {
    const C4 = Array.from({ length: NS * 4 }, () => new THREE.Vector4()), ST = Array.from({ length: NS }, () => new THREE.Vector4());
    SAILS.forEach((s, i) => {
      for (let j = 0; j < 4; j++) C4[i * 4 + j].set(s.c[j][0], s.c[j][1], s.c[j][2], 0);
      C4[i * 4].w = s.kind; C4[i * 4 + 1].w = i * 1.7; C4[i * 4 + 2].w = s.g < 0 ? 0 : s.g; C4[i * 4 + 3].w = s.g < 0 ? 0 : MASTS[s.g].z;
    });
    this.su = {
      uC: { value: C4 }, uSt: { value: ST }, uBrace: { value: new THREE.Vector3() }, uTime: { value: 0 }, uRev: { value: 0 }, uFloor: { value: L.y }, uHs: { value: 1 / SHIP_H },
      uLd: { value: this.Lw.clone() }, uGold: { value: 0 },
      cLit: { value: col('#f2d68c', 0.04) }, cMid: { value: col('#a29e86', 0.08) }, cShade: { value: col('#6f7c6a', 0.1) }, cRoll: { value: col('#9a8a62', 0.1) },
    };
    const m = this.sails = new THREE.Mesh(sailGeometry(), sailMaterial(this.su));
    m.matrixAutoUpdate = false;
    L.add(m);
  },

  // ---------------------------------------------------------------- his touches: the river, the ground, the windows,
  // the smoke, the people aboard
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 512, g => {
      g.clearRect(0, 0, 512, 512);
      const blob = (x, y, rx, ry, a, lum = 255) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.55, `rgba(${lum},${lum},${lum},${a * 0.55})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
      const cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); f(x, y); g.restore(); };
      const vignette = (X, Y, rx, ry) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.translate(X + 128, Y + 128); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.62, 'rgba(0,0,0,1)'); gr.addColorStop(0.86, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-256, -256, 512, 512); g.restore(); };
      // 0: smoke, and the washes: soft, uneven, torn at the edge
      cell(0, 0, () => { blob(128, 128, 92, 92, 0.55); for (let i = 0; i < 14; i++) blob(128 + (R() - 0.5) * 150, 128 + (R() - 0.5) * 110, 26 + R() * 40, 20 + R() * 28, 0.3); });
      // 1: one level stroke of his: a loaded dash split by the bristles, dragged dry at both ends (red: the ridge)
      cell(256, 0, X => {
        g.lineCap = 'round'; g.filter = 'blur(1.5px)';
        for (let i = 0; i < 40; i++) {
          const yy = 128 + (R() - 0.5) * 150, e = Math.abs(yy - 128) / 80; if (e >= 1) continue;
          const half = 104 * (0.7 + 0.3 * Math.sqrt(1 - e * e)), x0 = X + 128 - half * (0.55 + 0.45 * R()), x1 = X + 128 + half * (0.5 + 0.5 * R());
          const v = Math.floor(165 + 90 * clamp01(0.55 - (yy - 128) / 170 + (R() - 0.5) * 0.45));
          g.strokeStyle = `rgba(${v},${v},${v},${0.5 + 0.5 * R()})`; g.lineWidth = 7 + R() * 11; g.beginPath(); g.moveTo(x0, yy + 10); g.quadraticCurveTo(X + 128, yy - 20 + R() * 12, x1, yy + 8 + (R() - 0.5) * 12); g.stroke();
        }
        g.filter = 'none'; vignette(X, 0, 128, 92);
      });
      // 2: one touch: a soft loaded dab, a few strokes over each other, its edge lost (red: lit to shaded)
      cell(0, 256, () => {
        blob(128, 384, 70, 56, 0.9, 190);
        g.lineCap = 'round'; g.filter = 'blur(3px)';
        for (let i = 0; i < 11; i++) {
          const a = (R() - 0.5) * 0.9, l = 50 + 50 * R(), cx = 128 + (R() - 0.5) * 70, cy = 384 + (R() - 0.5) * 70, dx = Math.cos(a) * l, dy = Math.sin(a) * l;
          const v = Math.floor(130 + 125 * clamp01(0.55 - (cy - 384) / 130 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgba(${v},${v},${v},${0.6 + 0.4 * R()})`; g.lineWidth = 22 + R() * 22; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.quadraticCurveTo(cx + (R() - 0.5) * 20, cy + (R() - 0.5) * 20, cx + dx, cy + dy); g.stroke();
        }
        g.filter = 'none'; vignette(0, 256, 118, 104);
      });
      // 3: a glint: soft and round
      cell(256, 256, X => { blob(X + 128, 384, 96, 96, 1); });
    }, false);
    // what there is, at most
    this.NR = 70; this.NW = 0;
    const n = this.NC = 420;
    const geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol);
    const cu = this.cu = {
      tAtlas: { value: atlas }, uTime: { value: 0 }, uSheet: { value: new THREE.Vector4(SHEET[0], SHEET[1], SHEET[2] - SHEET[0], SHEET[3] - SHEET[1]) },
      uGust: { value: new THREE.Vector3(0, 0, -1) }, uS1: { value: new THREE.Vector4() }, uS2: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4() }, uCalm: { value: 0 },
      cDeepW: { value: col('#43705f', 0.08) }, cMidW: { value: col('#5e8c78', 0.08) }, cPaleW: { value: col('#8aa88c', 0.08) }, cDarkW: { value: col('#355a4e', 0.08) },
      cGoldW: { value: col('#c4bd8a', 0.06) }, cBlueW: { value: col('#5d8a8e', 0.08) }, cFoam: { value: col('#e4e6d6', 0.04) }, cShadW: { value: col('#2a463e', 0.06) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      // (aInfo: kind, alpha, turn on the screen, laid: 1 when the matrix lays it in the room, 0 when it faces the eye)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <project_vertex>', `vec4 mvPosition;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  if (aInfo.w > 0.5) mvPosition = modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
  else {
    mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
    float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
    mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D tAtlas; uniform float uTime, uCalm; uniform vec4 uSheet, uS1, uS2, uK; uniform vec3 uGust;
uniform vec3 cDeepW, cMidW, cPaleW, cDarkW, cGoldW, cBlueW, cFoam, cShadW;
varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float nearEdge(float u) { return 0.8 + 0.035 * sin(u * 7.1) + 0.02 * sin(u * 17.3 + 1.3) - max(0.0, -1.25 - u) * 1.6 - max(0.0, u - 1.55) * 3.0; }
// the water round a boat: under her shadow, at her bow and in her wake, white (S: u, o, du, dv; sp: her speed, on: her paint)
vec3 boat(vec3 c, vec2 m, vec4 S, float hl, float hb, float sp, float on, float n) {
  vec2 d = m - S.xy; float a = dot(d, S.zw), l = abs(d.x * S.w - d.y * S.z);
  c = mix(c, cShadW, 0.55 * on * (1.0 - smoothstep(hl * 0.9, hl * 1.15, abs(a))) * (1.0 - smoothstep(hb * 0.55, hb * 1.3, l)));
  float k = clamp(sp / 0.3, 0.0, 1.0) * on;
  float bow = (1.0 - smoothstep(0.0, 0.05, abs(a - hl * 1.0))) * (1.0 - smoothstep(hb * 0.4, hb * 1.4, l)) + (1.0 - smoothstep(hl * 0.5, hl * 1.05, abs(a - hl * 0.5))) * smoothstep(hb * 0.45, hb * 0.6, l) * (1.0 - smoothstep(hb * 0.6, hb * 1.0, l));
  float ast = -a - hl; float wk = step(0.0, ast) * (1.0 - smoothstep(0.0, 0.7, ast)) * (1.0 - smoothstep(hb * 0.25 + ast * 0.12, hb * 0.45 + ast * 0.2, l));
  float foam = clamp(bow * 0.9 + wk * 0.75, 0.0, 1.0) * smoothstep(0.35, 0.7, n);
  return mix(c, cFoam, foam * k);
}`)
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = kd < 1.5 ? vec2(1.0, 1.0) : kd < 2.5 ? vec2(0.0, 1.0) : (kd < 3.5 || kd > 4.5) ? vec2(0.0, 0.0) : vec2(1.0, 0.0);
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.5);
  vec3 c = vCol; float a;
  if (kd < 1.5) a = smoothstep(0.25, 0.75, tx.a) * vInfo.y;                                              // a glint, a lit window's glow
  else if (kd < 2.5) { c = vCol * (0.72 + 0.42 * tx.r); a = smoothstep(0.05, 0.5, tx.a) * vInfo.y; }    // a touch of paint
  else if (kd < 3.5) a = smoothstep(0.04, 0.6, tx.a) * vInfo.y;                                         // smoke
  else if (kd < 4.5) { c = vCol * (0.82 + 0.28 * tx.r); a = smoothstep(0.1, 0.62, tx.a) * vInfo.y; }    // a stroke of the river, or of the ground
  else if (kd < 5.5) a = smoothstep(0.0, 0.9, tx.a) * vInfo.y;                                         // a wash
  else {
    // the river itself: his level strokes worked out where they lie (m: metres along the wall and out from it)
    vec2 m = uSheet.xy + vQ * uSheet.zw, p = vec2(m.x + uTime * mix(0.012, 0.006, uCalm), m.y);
    float a1 = vn(p * vec2(6.0, 34.0)), a2 = vn(p * vec2(13.0, 66.0) + 3.1), a3 = vn(p * vec2(2.2, 7.0) + 7.7), a4 = vn(p * vec2(24.0, 110.0) + 1.3);
    // before the wind it lies glassy: long smooth strokes, the sky's gold in it near the far side; the gust's front
    // goes over it dark and ruffled; behind the front it is broken and lively
    float gd = uGust.z - length(m - uGust.xy) + 0.06 * (vn(p * 9.0) - 0.5), front = uGust.z > 0.0 ? smoothstep(-0.1, 0.03, gd) * (1.0 - smoothstep(0.05, 0.38, gd)) : 0.0, after = uGust.z > 0.0 ? smoothstep(0.05, 0.6, gd) : 0.0;
    float br = mix(a1, mix(a2, a4, 0.5), after * 0.6 + front * 0.8);
    c = mix(cDeepW, cMidW, smoothstep(0.2, 0.7, a3));
    c = mix(c, cBlueW, smoothstep(0.55, 0.85, vn(p * vec2(4.0, 20.0) + 9.0)) * 0.6);
    c = mix(c, cPaleW, smoothstep(0.6, 0.88, br) * 0.85);
    c = mix(c, cDarkW, smoothstep(0.66, 0.95, a2) * (0.35 + 0.4 * after));
    c = mix(c, cGoldW, smoothstep(0.72, 0.95, a1 * 0.6 + a4 * 0.5) * (1.0 - smoothstep(0.08, 0.5, m.y)) * (1.0 - 0.7 * after));
    c = mix(c, cDarkW, 0.5 * front * smoothstep(0.3, 0.6, a2));
    c = boat(c, m, uS1, ${GL(SHIP.len / 2 * SS)}, ${GL(SHIP.beam * SS)}, uK.x, uK.y, a4);
    c = boat(c, m, uS2, ${GL(TUGH.len / 2)}, ${GL(TUGH.beam)}, uK.z, uK.w, a4);
    // its edges: the wall's foot, the near bank (ragged, under the wharf and the houses), the two ends
    float rag = vn(p * vec2(16.0, 22.0)), e = nearEdge(m.x) - m.y - 0.045 * rag;
    a = smoothstep(0.0, 0.04, e) * smoothstep(-0.03, 0.02, m.y) * smoothstep(uSheet.x, uSheet.x + 0.22, m.x - 0.16 * rag + 0.05 * m.y) * (1.0 - smoothstep(uSheet.x + uSheet.z - 0.3, uSheet.x + uSheet.z, m.x + 0.18 * rag + 0.1 * m.y));
    // laid from the wall's foot outwards as the show begins (vCol.x: how far out it has come); back into it at the end
    a *= smoothstep(0.0, 0.08, vCol.x - m.y - 0.06 * rag) * vInfo.y;
  }
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`);
    };
    m.customProgramCacheKey = () => 'ranger-brooklyn-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    this.cM = mesh.instanceMatrix.array; this.n = 0;
    L.add(mesh);

    // ---- the river, laid level as he laid it: broad faint washes under, so the floor never shows between, and his
    // strokes over them, in a band from the wall's foot to the wharf and the houses, ragged at its near edge
    let total = 0; for (const w of WATER) total += w[1];
    this.WC = WATER.map(w => col(w[0], 0.12)); this.GW = GOLDW.map(h => col(h, 0.1));
    const pick = () => { let r = R() * total; for (let i = 0; i < WATER.length; i++) if ((r -= WATER[i][1]) <= 0) return i; return 0; };
    const nearEdge = u => 0.8 + 0.035 * Math.sin(u * 7.1) + 0.02 * Math.sin(u * 17.3 + 1.3) - (u < -1.25 ? (u + 1.25) * -1.6 : 0) - (u > 1.55 ? (u - 1.55) * 3 : 0);
    this.nearEdge = nearEdge;
    this.wash = Array.from({ length: this.NW }, (_, i) => {
      const u = -1.45 + 3.1 * (i % 8 + 0.5) / 8 + (R() - 0.5) * 0.15, o = i < 8 ? 0.22 : 0.56;
      return { u, o: Math.min(o, nearEdge(u) - 0.18), len: 0.55 + 0.2 * R(), wid: 0.42 + 0.1 * R(), al: 0.5 + 0.12 * R(), c: col(WASH[i % WASH.length], 0.1), ph: R() * TAU };
    });
    this.riv = [];
    for (let i = 0; i < this.NR; i++) {
      const u = -1.5 + 3.2 * R(), ne = nearEdge(u), o = 0.02 + (ne - 0.0) * Math.pow(R(), 0.85);
      if (o > ne + 0.02) { i--; continue; }
      const farK = 1 - sm(o, 0.05, 0.4);
      const gold = R() < 0.12 * farK + 0.02;
      this.riv.push({ u, o, len: 0.1 + 0.12 * R(), wid: 0.014 + 0.01 * R(), turn: (R() - 0.5) * 0.12, ci: pick(), gold: gold ? Math.floor(R() * 3) : -1, ph: R() * TAU, flip: R() < 0.5 ? -1 : 1, r: R(), edge: sm(o, ne - 0.08, ne + 0.02) });
    }
    this.cDeep = col('#1f4a56', 0.1); this.cWhite = col('#eef0e4', 0.05); this.cDark = col('#2a5a68', 0.1); this.cW = new THREE.Color();
    // ---- the ground round the houses and behind the wharf: the street in his deep browns, broken and ragged
    this.gnd = [];
    const GC = GROUND.map(h => col(h, 0.1));
    // the street behind the wharf, and the waterfront at the left where the houses come down to the river
    for (let i = 0; i < 22; i++) {
      const u = QUAY.u0 - 0.05 + (QUAY.u1 - QUAY.u0 + 0.05) * R(), o = QUAY.o1 + 0.005 + 0.07 * R();
      this.gnd.push({ u, o, len: 0.1 + 0.08 * R(), wid: 0.04 + 0.02 * R(), turn: (R() - 0.5) * 0.3, c: GC[Math.floor(R() * GC.length)].clone().multiplyScalar(0.8 + 0.3 * R()), city: null });
    }
    for (let i = 0; i < 10; i++) {
      const u = -1.2 + 1.35 * R(), o = nearEdge(u) + 0.01 + 0.1 * R();
      this.gnd.push({ u, o, len: 0.1 + 0.08 * R(), wid: 0.04 + 0.02 * R(), turn: (R() - 0.5) * 0.3, c: GC[Math.floor(R() * GC.length)].clone().multiplyScalar(0.8 + 0.3 * R()), city: null });
    }
    // ---- the windows: his touches of yellow where the low sun is in the glass, and dark ones
    this.win = [];
    const lit = [col('#f2c45c', 0.05), col('#e9b04a', 0.05), col('#f7d98a', 0.05)], dark = [col('#3a2a24', 0.08), col('#2c2422', 0.08), col('#4a3a34', 0.08)];
    for (const c of this.city) {
      const B = c.B;
      for (const face of ['front', 'left']) {
        const along = face === 'front' ? B.w : B.d, ncol = Math.max(2, Math.round(along / 0.065));
        for (let r = 0; r < B.rows; r++) for (let i = 0; i < ncol; i++) {
          if (R() < 0.18) continue;
          const f = (i + 0.5) / ncol - 0.5, y = B.h * (0.3 + 0.55 * (r + 0.5) / B.rows) + (R() - 0.5) * 0.006;
          const isLit = face === 'left' ? R() < 0.55 : R() < 0.3;
          this.win.push({ c, face, f: f * along * 0.86, y, w: 0.016 + 0.006 * R(), h: 0.02 + 0.006 * R(), col: isLit ? lit[Math.floor(R() * 3)] : dark[Math.floor(R() * 3)], lit: isLit, ph: R() * TAU });
        }
      }
    }
    // ---- the smoke from every chimney: his white touches going up (and over, once the wind comes)
    this.SC = SMOKE.map(h => col(h, 0.06)); this.TC = TSMOKE.map(h => col(h, 0.06));
    this.chim = [];
    for (const c of this.city) for (const ch of c.ch) if (R() < 0.45) this.chim.push({ i: this.chim.length, c, x: ch[0], y: ch[1], z: ch[2], ph: R(), rate: 0.55 + 0.25 * R(), big: 0.8 + 0.4 * R() });
    this.SR = Array.from({ length: 64 }, () => [R(), R(), R(), R()]);
    // ---- the people aboard, as he would put them in: a dark touch, a smaller one for the head, a fleck of light.
    // Three aloft on the yards, letting the sails fall; one at her wheel.
    this.crew = [{ m: 0, k: 1, x: -0.05 }, { m: 1, k: 1, x: 0.05 }, { m: 2, k: 2, x: -0.03 }];
    this.cMan = col('#241d1a', 0.06); this.cMan2 = col('#3a3440', 0.06); this.cHead = col('#1c1614', 0.06); this.cFleck = col('#d8c49a', 0.08);
    this.cGlint = col('#fff2c8', 0.04); this.cBow = col('#f4f1e2', 0.04);
  },

  // ---------------------------------------------------------------- sound: the bell, the tug's engine, the canvas
  // falling and filling, the water
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.55 : 1, att = calm ? 0.04 : 0.008, ev = [];
    // the tug's engine: from when it comes out to when it goes in; slower and heavier while it pulls
    for (let t = C.tugIn[0] + 0.1, ph = 0; t < C.tugGone;) {
      const pull = t > C.tow[0] && t < C.tow[1] ? 1 : 0, far = t > 4.0 ? 1 - sm(t, 4.0, C.tugGone) : 1;
      ev.push({ t, noise: true, d: 0.12 + 0.08 * pull, vol: (0.008 + 0.009 * pull) * v * far, lp: 420 - 120 * pull, attack: att + 0.01 * pull });
      ev.push({ t, f: 74 - 12 * pull, d: 0.12 + 0.06 * pull, type: 'sine', vol: (0.014 + 0.02 * pull) * v * far, attack: att });
      t += pull ? 0.52 : 0.34; ph++;
    }
    // her bell: two strokes, twice (struck in pairs, as a ship's bell is)
    for (const [dt, vol] of [[0, 1], [0.32, 0.85], [0.95, 0.9], [1.27, 0.8]]) {
      ev.push({ t: C.bell + dt, f: 1046.5, d: calm ? 1.6 : 1.9, type: 'sine', vol: 0.03 * vol * v, attack: calm ? 0.02 : 0.003, over: 2.76, overVol: 0.35 });
      ev.push({ t: C.bell + dt, f: 1046.5 * 4.07, d: 0.25, type: 'sine', vol: 0.006 * vol * v, attack: 0.002 });
    }
    // the lines come off the bollards
    ev.push({ t: C.tow[0] - 0.05, noise: true, d: 0.18, vol: 0.012 * v, bp: 700, q: 2, attack: calm ? 0.04 : 0.01 });
    ev.push({ t: C.tow[0] + 0.2, noise: true, d: 0.14, vol: 0.009 * v, bp: 600, q: 2, attack: calm ? 0.04 : 0.01 });
    // each sail let fall: a soft drop of canvas
    for (const sl of SAILS) { const t = C.loose + this.dropAt(sl.ord); ev.push({ t: t + 0.1, noise: true, d: 0.16, vol: 0.008 * v, bp: 900, q: 1.2, attack: calm ? 0.05 : 0.015 }); }
    // the gust coming over the water, and the sails filling: a deep soft whump, and the yards and masts taking it
    ev.push({ t: C.gust, noise: true, d: 0.9, vol: 0.016 * v, hp: 260, lp: 1600, attack: 0.45 });
    ev.push({ t: C.fill - 0.02, noise: true, d: calm ? 0.6 : 0.38, vol: (calm ? 0.03 : 0.05) * v, lp: 240, attack: calm ? 0.12 : 0.02 });
    ev.push({ t: C.fill, f: 66, d: 0.4, type: 'sine', vol: 0.05 * v, to: 52, attack: calm ? 0.1 : 0.02 });
    ev.push({ t: C.fill + 0.1, f: 104, d: 0.5, type: 'sawtooth', vol: 0.004 * v, to: 132, attack: 0.1 });
    ev.push({ t: C.fill + 0.32, f: 92, d: 0.4, type: 'sawtooth', vol: 0.003 * v, to: 110, attack: 0.1 });
    s.loop(0, P, ev.sort((p, q) => p.t - q.t));
    return s.done();
  },
  // when each sail is let fall, after the first (s)
  dropAt(ord) { return ord * 0.055 + (ord > 11 ? 0.08 : 0); },

  hideAll() {
    this.cards.count = 0; this.cards.visible = false;
    this.rig.mesh.visible = false; this.sails.visible = false;
  },
  start(L, resumed) { if (!resumed) this.hideAll(); this.told = -1; this.band.from(L.t); },
  back(L) { this.bT = L.t; },
  end() { this.hideAll(); this.lap.set(0); },
  reset() { this.hideAll(); this.lap.set(0); this.told = -1; },

  // ---------------------------------------------------------------- cards
  bill(x, y, z, sx, sy, kind, a, rot, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C3 = this.aCol.array;
    M[m] = sx; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = sy; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = rot; I[n * 4 + 3] = 0;
    C3[n * 3] = c.r * k; C3[n * 3 + 1] = c.g * k; C3[n * 3 + 2] = c.b * k;
  },
  // a card laid in the room: its length along (ax, ay, az), its width along (bx, by, bz), both already scaled
  laid(x, y, z, ax, ay, az, bx, by, bz, kind, a, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C3 = this.aCol.array;
    M[m] = ax; M[m + 1] = ay; M[m + 2] = az; M[m + 3] = 0; M[m + 4] = bx; M[m + 5] = by; M[m + 6] = bz; M[m + 7] = 0;
    M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 0; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = 0; I[n * 4 + 3] = 1;
    C3[n * 3] = c.r * k; C3[n * 3 + 1] = c.g * k; C3[n * 3 + 2] = c.b * k;
  },
  // a card on the floor at (u, o): turned `turn` from level along the wall
  floorCard(L, u, o, y, len, wid, turn, kind, a, c, k = 1) {
    const T = this.T3, N = this.N3, cs = Math.cos(turn), sn = Math.sin(turn), dx = cs * T.x + sn * N.x, dz = cs * T.z + sn * N.z;
    L.floor(u, o, this.v);
    this.laid(this.v.x, L.y + y, this.v.z, dx * len, 0, dz * len, dz * wid, 0, -dx * wid, kind, a, c, k);
  },

  // ---------------------------------------------------------------- where the boats are, by cycle time
  shipAt(c, o) {
    if (c <= C.tow[0]) { o.u = BERTH[0]; o.o = BERTH[1]; o.du = -1; o.dv = 0; o.sp = 0; return o; }
    if (c <= C.tow[1]) {
      const f = ease.inOut(ramp(c, C.tow[0], C.tow[1])), f2 = sm(c, C.tow[0], C.tow[1]);
      o.u = lerp(BERTH[0], OFF[0], f); o.o = lerp(BERTH[1], OFF[1], Math.pow(f2, 0.8));
      const turn = 0.12 * Math.sin(Math.PI * f2); o.du = -Math.cos(turn); o.dv = -Math.sin(turn);
      o.sp = 0.25 * Math.sin(Math.PI * f2); return o;
    }
    if (c <= C.fill) { const f = ramp(c, C.tow[1], C.fill); o.u = lerp(OFF[0], LEFT[0], f); o.o = OFF[1]; o.du = -1; o.dv = 0; o.sp = 0.02; return o; }
    const s = this.sAt(c), q = this.run.at(s, this.q);
    o.u = q.u; o.o = q.o; o.du = q.du; o.dv = q.dv; o.sp = C.vmax * sm(c, C.fill + 0.05, C.fill + 1.6); o.s = s;
    return o;
  },
  // the tug: out of the river at the wall's foot, alongside her quarter, with her into the stream, and away again
  // alongside her quarter, on her river side (towards the wall)
  // where the tug lies to tow her: ahead of her bow, a towline's length beyond her jib-boom, a little towards the wall
  ahead(S, o) { const d = TOWD; o.u = S.u + S.du * d - S.dv * 0.04; o.o = S.o + S.dv * d + S.du * 0.04; o.du = S.du; o.dv = S.dv; o.sp = S.sp; return o; },
  tugAt(c, o) {
    const bez = (f, a, b, k) => (1 - f) * (1 - f) * a + 2 * (1 - f) * f * k + f * f * b, dz = (f, a, b, k) => 2 * (1 - f) * (k - a) + 2 * f * (b - k);
    if (c <= C.tow[0]) {
      // out of the wall's foot, down the river on her far side, and round to lie ahead of her
      const A = this.ahead(this.shipAt(0, this.sq), this.tq0), f = ease.inOut(ramp(c, C.tugIn[0], C.tugIn[1])), u0 = TUG_OUT[0], o0 = TUG_OUT[1], u1 = 0.72, o1 = 0.14;
      o.u = bez(f, u0, A.u, u1); o.o = bez(f, o0, A.o, o1);
      const du = dz(f, u0, A.u, u1), dv = dz(f, o0, A.o, o1), l = Math.hypot(du, dv) || 1, k = sm(f, 0.6, 1);
      o.du = lerp(du / l, A.du, k); o.dv = lerp(dv / l, A.dv, k); const l2 = Math.hypot(o.du, o.dv) || 1; o.du /= l2; o.dv /= l2;
      o.sp = 0.4 * Math.sin(Math.PI * f) + 0.03;
      return o;
    }
    if (c <= C.tow[1]) return this.ahead(this.shipAt(c, this.sq), o);
    // the line let go: she turns in towards the wall and goes back into the river at its foot, under the picture
    const A = this.ahead(this.shipAt(C.tow[1], this.sq), this.tq0), f = ease.inOut(ramp(c, C.tow[1] + 0.05, C.tugGone)), u1 = A.u + A.du * 0.22, o1 = A.o + A.dv * 0.22, u2 = A.u - 0.26, o2 = 0.02;
    o.u = bez(f, A.u, u2, u1); o.o = bez(f, A.o, o2, o1);
    const du = dz(f, A.u, u2, u1), dv = dz(f, A.o, o2, o1), l = Math.hypot(du, dv) || 1; o.du = du / l; o.dv = dv / l;
    o.sp = 0.3 * Math.sin(Math.PI * Math.min(1, f * 1.3)) + 0.05;
    return o;
  },
  place(L, B, st, pitch, roll, bob, sc = 1) {
    B.u = st.u; B.o = st.o; B.du = st.du; B.dv = st.dv; B.sp = st.sp;
    L.floor(st.u, st.o, this.v); this.v.y = L.y + 0.006 * sc + bob;
    this.e.set(pitch, L.yawOf(st.du, st.dv), roll, 'YXZ'); this.qt.setFromEuler(this.e);
    B.M.compose(this.v, this.qt, this.sc3.set(sc, sc, sc));
  },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) return;
    const R = back ? L.ret : 0, t = showing ? L.t : this.bT + R * L.retDur;
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(t); }
    const gr = back ? ease.inOut(R) : 0, keep = 1 - gr, wob = calm ? 0.5 : 1;
    const cam = L.k.G.camera, v = this.v, T = this.T3, N = this.N3, rig = this.rig;
    const cyc = Math.floor(t / P), c = t - cyc * P;
    if (!this.sq) { this.sq = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.tq0 = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.st = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.tt = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; }

    // ---- the ship
    const S = this.shipAt(c, this.st), run = c > C.fill ? S.s : 0, endGo = c > C.fill ? sm(run, this.run.len - 0.62, this.run.len - 0.04) : 0;
    const fillK = c < C.fill ? 0 : calm ? ease.smooth(ramp(c, C.fill, C.fill + 0.8)) : ease.outBack(ramp(c, C.fill, C.fill + 0.42));
    const heel = (-0.07 * clamp01(fillK) - 0.012 * Math.max(0, fillK - 1) * 8) * wob;
    const surge = c > C.fill ? -0.025 * Math.exp(-(c - C.fill) * 3) * Math.sin((c - C.fill) * 9) * wob : 0;
    const bob = 0.0015 * Math.sin(t * 1.6) * wob, rock = 0.012 * Math.sin(t * 1.15 + 0.7) * wob;
    this.place(L, this.ship, S, surge + 0.006 * Math.sin(t * 1.3) * wob, heel + rock, bob, SS);
    const shipRev = (cyc === 0 ? sm(c, 0.05, 1.5) : sm(c, 0.0, 1.4)) * (1 - endGo) * keep;
    // ---- the tug
    const Tg = this.tugAt(c, this.tt);
    this.place(L, this.tug, Tg, -0.02 * clamp01(Tg.sp * 3) * wob + 0.01 * Math.sin(t * 2.1) * wob, 0.02 * Math.sin(t * 1.7 + 1) * wob, 0.001 * Math.sin(t * 2.3));
    const tugRev = sm(c, C.tugIn[0] - 0.05, C.tugIn[0] + 0.6) * (1 - sm(c, C.tugGone - 0.6, C.tugGone + 0.05)) * keep;

    // ---- the city and the wharf: laid in from the water outwards as the show begins; taken out as it ends
    for (const ci of this.city) { const r0 = 0.3 + 0.16 * ci.B.ord; ci.r = Math.min(sm(t, r0, r0 + 1.1), 1 - sm(gr, 0.05 + 0.08 * (4 - ci.B.ord), 0.75 + 0.06 * (4 - ci.B.ord))); this.inst(ci.id, ci.r, ci.B.h + 0.12); }
    const qr = Math.min(sm(t, 0.15, 1.1), 1 - sm(gr, 0.2, 0.85)); this.inst(this.iQuay, qr, 0.06);
    rig.show(this.iQuay, qr > 0.002);
    for (const ci of this.city) rig.show(ci.id, ci.r > 0.002);
    // ---- the ship's parts
    rig.show(this.iShip, shipRev > 0.002); rig.mat(this.iShip, this.ship.M); this.inst(this.iShip, shipRev, SHIP_H);
    // the yards come round to the wind as the sails fill
    const brace = 0.62 * clamp01(sm(c, C.fill - 0.1, C.fill + 0.7)), braces = this.su.uBrace.value; braces.set(brace, brace * 0.97, brace * 0.94);
    MASTS.forEach((m, i) => {
      const id = this.iYard[i]; rig.show(id, shipRev > 0.002); this.inst(id, shipRev, SHIP_H);
      this.e.set(0, braces.getComponent(i), 0, 'YXZ'); this.qt.setFromEuler(this.e); this.m5.compose(this.a.set(0, 0, m.z), this.qt, this.s3);
      this.m4.multiplyMatrices(this.ship.M, this.m5); rig.mat(id, this.m4);
    });
    // her lines to the wharf: bow and stern, made fast to bollards, until they are let go
    const linesOn = c < C.tow[0] + 0.05 && shipRev > 0.05;
    for (let j = 0; j < 2; j++) {
      const id = this.iLine[j]; rig.show(id, linesOn); if (!linesOn) continue;
      this.inst(id, shipRev, SHIP_H);
      this.a.set(0.04, SHIP.free + 0.006, j ? 0.3 : -0.31).applyMatrix4(this.ship.M);
      const bu = j ? BOLLARDS[1] - 0.04 : BOLLARDS[2] + 0.06; L.floor(bu, QUAY.o0 + 0.03, this.b); this.b.y = L.y + QUAY.h + 0.02;
      // (a line with a little sag in it: two straight pieces would be truer; one, dipped, is enough at this size)
      this.b.sub(this.a); const len = this.b.length(); this.b.normalize();
      this.qt.setFromUnitVectors(this.UP, this.b); this.m4.compose(this.a, this.qt, this.v.set(1, len, 1)); rig.mat(id, this.m4);
    }
    // the towline: from her bow to the tug's stern, from when the tug is ahead of her to when it is let go
    {
      const id = this.iLine[2], on = c > C.tow[0] - 0.25 && c < C.tow[1] && shipRev > 0.05 && tugRev > 0.05; rig.show(id, on);
      if (on) {
        this.inst(id, Math.min(shipRev, tugRev), SHIP_H);
        this.a.set(0, SHIP.free + 0.012, 0.3).applyMatrix4(this.ship.M); this.b.set(0, TUGH.free + 0.014, -0.11).applyMatrix4(this.tug.M);
        // (it is passed and made fast first, lying in a curve; then it comes up straight as she takes the strain)
        const taut = sm(c, C.tow[0] - 0.05, C.tow[0] + 0.2); this.b.y -= 0.012 * (1 - taut);
        this.b.sub(this.a); const len = this.b.length(); this.b.normalize();
        this.qt.setFromUnitVectors(this.UP, this.b); this.m4.compose(this.a, this.qt, this.v.set(1, len, 1)); rig.mat(id, this.m4);
      }
    }
    rig.show(this.iTug, tugRev > 0.002); rig.mat(this.iTug, this.tug.M); this.inst(this.iTug, tugRev, 0.16);
    rig.mesh.visible = true;

    // ---- the sails: furled until they are let fall; then hanging, stirring; then full
    {
      const STv = this.su.uSt.value, gold = sm(c, C.fill, C.fill + (calm ? 1.2 : 0.6));
      for (let i = 0; i < NS; i++) {
        const sl = SAILS[i], t0 = C.loose + this.dropAt(sl.ord), df = (c - t0) / (calm ? 0.65 : 0.45);
        // (dropping: it falls, overshoots a little in its gear and settles)
        const lo = df <= 0 ? 0 : df >= 1 ? 1 : calm ? ease.smooth(df) : Math.min(1.04, ease.outBack(df) * 0.98 + 0.02 * df);
        const fi = c < C.fill ? 0 : calm ? ease.smooth(ramp(c, C.fill + 0.03 * sl.ord / 14, C.fill + 0.9)) : ease.outBack(ramp(c, C.fill + 0.025 * sl.ord / 14, C.fill + 0.38));
        STv[i].set(Math.min(1, lo), fi, (calm ? 2.5 : 5.5) * (1 - 0.6 * fi), calm ? 0 : 1);
      }
      this.su.uTime.value = t; this.su.uRev.value = shipRev; this.su.uGold.value = gold;
      this.sails.matrix.copy(this.ship.M); this.sails.matrixWorldNeedsUpdate = true; this.sails.visible = shipRev > 0.002;
    }

    // ---- the cards
    this.n = 0;
    const wk = keep * sm(t, 0.0, 0.1);
    // the gust: from the picture's foot on the right, out across the river; before it the water lies glassy
    const gc = c - C.gust, gR = gc > 0 ? gc * (calm ? 1.2 : 1.6) : -1, gU = 1.75, gO = -0.05;
    // (her place and heading on the floor, for the water round her)
    const sU = S.u, sO = S.o, hdu = S.du, hdv = S.dv, half = SHIP.len / 2 * SS, beam = SHIP.beam * SS, sp = S.sp * (shipRev > 0.3 ? 1 : 0);
    const tU = Tg.u, tO = Tg.o, tdu = Tg.du, tdv = Tg.dv, tsp = Tg.sp * (tugRev > 0.3 ? 1 : 0);
    // the river: one sheet, his level strokes worked out in its shader
    {
      const cu = this.cu; cu.uTime.value = t; cu.uCalm.value = calm ? 1 : 0;
      cu.uGust.value.set(gU, gO, gR); cu.uS1.value.set(sU, sO, hdu, hdv); cu.uS2.value.set(tU, tO, tdu, tdv); cu.uK.value.set(sp, clamp01(shipRev * 1.5), tsp, clamp01(tugRev * 1.5));
      const front = Math.min(t * 0.75, (keep * 1.2 - 0.1) * 1.0), uc = (SHEET[0] + SHEET[2]) / 2, oc = (SHEET[1] + SHEET[3]) / 2;
      if (front > -0.05 && wk > 0) { L.floor(uc, oc, v); this.kc.setRGB(front, 0, 0); this.laid(v.x, L.y + 0.005, v.z, T.x * (SHEET[2] - SHEET[0]), 0, T.z * (SHEET[2] - SHEET[0]), N.x * (SHEET[3] - SHEET[1]), 0, N.z * (SHEET[3] - SHEET[1]), 6, 1, this.kc); }
    }
    // his strokes on the water
    const cw = this.cW, shim = calm ? 0 : 1;
    for (const w of this.riv) {
      // laid from the wall's foot outwards as the show begins; back into the wall's foot as it ends
      const rv = sm(t * 1.05 - w.o * 1.05, 0, 0.18) * sm(keep * 1.15 - w.o * 1.1, -0.05, 0.12); if (rv <= 0.01) continue;
      // the stream: everything slides slowly left (downstream), and comes round again
      let u = w.u - (calm ? 0.006 : 0.012) * t; u = -1.5 + ((u + 1.5) % 3.2 + 3.2) % 3.2; const ne = this.nearEdge(u);
      if (w.o > ne + 0.03) continue;
      let al = 0.7 * rv * (1 - 0.7 * sm(w.o, ne - 0.06, ne + 0.03)) * (1 - sm(u, 1.62, 1.72)) * (1 - sm(-u, 1.48, 1.55));
      let len = w.len, wid = w.wid, turn = w.turn, br = 1;
      if (w.gold >= 0) cw.copy(this.GW[w.gold]); else cw.copy(this.WC[w.ci]);
      // glassy before the wind, a long slow glitter; the gust's front a dark ruffled band; after it, broken and lively
      const d = Math.hypot(u - gU, w.o - gO), behind = gR > 0 ? gR - d : -1;
      if (behind > 0) {
        const front = 1 - sm(behind, 0.0, 0.32), after = sm(behind, 0.1, 0.6);
        cw.lerp(this.cDark, 0.55 * front); turn += (w.r - 0.5) * (0.5 * front + 0.25 * after) * wob; len *= 1 - 0.3 * front - 0.15 * after;
        br += shim * after * 0.12 * Math.pow(Math.max(0, Math.sin(t * 2.3 + w.ph * 3 + u * 6)), 4);
      } else {
        len *= 1.18; br += shim * 0.06 * Math.pow(Math.max(0, Math.sin(u * 2.2 + w.o * 1.6 - t * 0.6)), 3);
      }
      // the boats on it: under a hull nothing is seen; in her shadow it is darker; at the bow and astern, white
      for (let b = 0; b < 2; b++) {
        const bu = b ? tU : sU, bo = b ? tO : sO, bdu = b ? tdu : hdu, bdv = b ? tdv : hdv, bh = b ? TUGH.len / 2 : half, bb = b ? TUGH.beam : beam, bs = b ? tsp : sp, on = b ? tugRev : shipRev;
        if (on < 0.05) continue;
        const du = u - bu, dv = w.o - bo, a = du * bdu + dv * bdv, l = Math.abs(-du * bdv + dv * bdu);
        if (Math.abs(a) < bh * 0.88 && l < bb * 0.38) { al *= 1 - on; continue; }
        if (Math.abs(a) < bh * 1.1 && l < bb * 1.1) cw.lerp(this.cDeep, 0.5 * on);
        const sp2 = clamp01(bs / 0.3);
        if (a > bh * 0.65 && a < bh * 1.25 && l < bb * 0.9) cw.lerp(this.cBow, 0.7 * sp2 * (w.r > 0.35 ? 1 : 0.3));
        else if (a < -bh * 0.7 && a > -bh - 0.7 && l < bb * 0.5 + (-a - bh) * 0.16) cw.lerp(this.cBow, 0.6 * sp2 * (1 - sm(-a, bh, bh + 0.7)) * (w.r > 0.45 ? 1 : 0.2));
      }
      L.floor(u + (calm ? 0 : 0.006 * Math.sin(t * 1.1 + w.ph)), w.o, v);
      const ct = Math.cos(turn), st = Math.sin(turn), dx = ct * T.x + st * N.x, dz = ct * T.z + st * N.z;
      this.laid(v.x, L.y + 0.007 + 0.003 * w.r, v.z, dx * len * w.flip, 0, dz * len * w.flip, dz * wid, 0, -dx * wid, 4, al, cw, br);
    }
    // the ground round the houses
    for (const g of this.gnd) {
      const rv = (g.city ? Math.min(1, g.city.r * 1.3) : Math.min(sm(t, 0.2, 1.0), 1 - sm(gr, 0.25, 0.8))) * wk; if (rv <= 0.01) continue;
      this.floorCard(L, g.u, g.o, 0.006, g.len, g.wid, g.turn, 4, 0.95 * rv, g.c);
    }
    // the windows: laid on their walls, a hair proud of them
    for (const w of this.win) {
      const B = w.c.B, rv = sm(w.c.r, 0.55, 0.95) * wk; if (rv <= 0.01) continue;
      let u, o, ax, az;
      if (w.face === 'front') { u = B.u + w.f; o = B.o + B.d / 2 + 0.004; ax = T.x; az = T.z; } else { u = B.u - B.w / 2 - 0.004; o = B.o + w.f; ax = N.x; az = N.z; }
      L.floor(u, o, v); const glim = w.lit ? 1 + (calm ? 0 : 0.08 * Math.sin(t * 0.9 + w.ph)) : 1;
      this.laid(v.x, L.y + w.y, v.z, ax * w.w, 0, az * w.w, 0, w.h, 0, 2, 0.95 * rv, w.col, glim);
    }
    // the people aboard: three aloft until the sails are down, then down the rigging; one at her wheel
    if (shipRev > 0.3) {
      const al = clamp01((shipRev - 0.3) / 0.4), M = this.ship.M;
      this.crew.forEach((cr, i) => {
        const m = MASTS[cr.m], yd = m.yards[cr.k], down = sm(c, C.loose + 0.35 + i * 0.12, C.loose + 0.95 + i * 0.12);
        const y = lerp(yd[0] - 0.006, SHIP.free + 0.008, down), z = m.z - 0.012, x = cr.x * (1 - down * 0.7);
        const k2 = al * (1 - sm(down, 0.85, 1));
        if (k2 > 0.01) this.man(L, M, x, y, z, k2, i % 2 ? this.cMan2 : this.cMan, braces.getComponent(cr.m) * (1 - down), m.z);
      });
      this.man(L, M, 0.0, SHIP.free + 0.004, -0.33, al, this.cMan, 0, 0);
    }
    // the chimneys' smoke: straight up in the still air; bent over and drawn out once the wind has reached them
    const SC = this.SC;
    for (const ch of this.chim) {
      const B = ch.c.B, rv = sm(ch.c.r, 0.7, 1) * wk; if (rv <= 0.01) continue;
      L.floor(B.u + ch.x, B.o + ch.z, v); const x0 = v.x, z0 = v.z, y0 = L.y + ch.y;
      const dW = Math.hypot(B.u + ch.x - gU, B.o + ch.z - gO), wind = gR > 0 ? sm(gR - dW, 0, 0.5) : 0;
      for (let k = 0; k < 6; k++) {
        const r = this.SR[(ch.i * 6 + k) % 64], life = ((t * ch.rate * 0.4 + ch.ph + k / 6) % 1);
        const rise = (0.02 + 0.24 * life) * ch.big, lean = wind * (0.04 + 0.2 * life) * ch.big, wv = calm ? 0 : 0.008 * Math.sin(t * 1.3 + r[0] * 6 + life * 4);
        const px = x0 + (T.x * WIND[0] + N.x * WIND[1]) * lean + T.x * (wv + (r[1] - 0.5) * 0.05 * life), pz = z0 + (T.z * WIND[0] + N.z * WIND[1]) * lean + T.z * (wv + (r[1] - 0.5) * 0.05 * life);
        const py = y0 + rise * (1 - 0.45 * wind);
        const size = (0.06 + 0.09 * life) * ch.big * (0.8 + 0.4 * r[2]);
        const a = 0.2 * sm(life, 0, 0.15) * (1 - sm(life, 0.35, 1)) * rv;
        const ci = Math.min(2.99, life * 2.6 + r[3] * 0.6), i0 = Math.floor(ci);
        this.kc.copy(SC[i0]).lerp(SC[i0 + 1], ci - i0);
        this.bill(px, py, pz, size * (1.0 + 0.35 * wind), size * (1.15 - 0.1 * wind), 3, a, (r[0] - 0.5) * 0.6 + wind * 0.4, this.kc);
      }
    }
    // the tug's smoke: dark, a puff to each beat of the engine, lying back from the funnel
    if (tugRev > 0.05) {
      const M = this.tug.M, nb = 8;
      this.a.set(0, TUGH.free + 0.122, -0.03).applyMatrix4(M);
      for (let k = 0; k < nb; k++) {
        const r = this.SR[(40 + k) % 64], life = ((t * 0.9 + k / nb) % 1);
        const wind = gR > 0 ? sm(gR - Math.hypot(Tg.u - gU, Tg.o - gO), 0, 0.5) : 0;
        const back = (0.02 + 0.22 * life), dx = -this.tug.du * 0.6, dz = -this.tug.dv * 0.6;
        const px = this.a.x + (T.x * (dx + WIND[0] * wind * 0.8) + N.x * (dz + WIND[1] * wind * 0.8)) * back, pz = this.a.z + (T.z * (dx + WIND[0] * wind * 0.8) + N.z * (dz + WIND[1] * wind * 0.8)) * back;
        const py = this.a.y + (0.015 + 0.12 * life) * (1 - 0.4 * wind);
        const size = (0.03 + 0.07 * life) * (0.85 + 0.3 * r[2]), a = 0.62 * sm(life, 0, 0.1) * (1 - sm(life, 0.4, 1)) * tugRev;
        const ci = Math.min(2.99, life * 3.2 + r[3] * 0.4), i0 = Math.floor(ci);
        this.kc.copy(this.TC[i0]).lerp(this.TC[i0 + 1], ci - i0);
        this.bill(px, py, pz, size * 1.5, size, 3, a, (r[0] - 0.5) * 0.7, this.kc);
      }
    }
    this.cards.count = this.n; this.cards.visible = this.n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true;

    // ---- the caption, once a look (the first sailing), as she fills
    if (showing && !L.quiet && c > C.fill && c < C.fill + 1 && this.told < 0) { this.told = cyc; L.k.say('The ship sets sail.', 3); }
    // ---- sound
    if (showing) this.band.play(t);
    const near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 11);
    this.lap.set((calm ? 0.6 : 1) * near * keep * (0.002 + 0.006 * clamp01((sp + tsp) / 0.5)), calm ? 0.6 : 0.3);
    L.voice().place(L.cx + L.nx, L.cz + L.nz);
  },
  // a person aboard: a dark touch, a smaller one for the head, a fleck of light on the side the sun is (x, y, z in her
  // frame; a man aloft goes round with his yard)
  man(L, M, x, y, z, al, cBody, yaw, mz) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw), dz = z - mz, xx = x * cs + dz * sn, zz = mz - x * sn + dz * cs;
    const v = this.v.set(xx, y + 0.014, zz).applyMatrix4(M);
    this.bill(v.x, v.y, v.z, 0.016 * SS, 0.03 * SS, 2, al, 0, cBody);
    v.set(xx, y + 0.032, zz).applyMatrix4(M);
    this.bill(v.x, v.y, v.z, 0.011 * SS, 0.011 * SS, 2, al, 0, this.cHead);
    v.set(xx, y + 0.02, zz).applyMatrix4(M);
    this.bill(v.x - this.T3.x * 0.003, v.y, v.z - this.T3.z * 0.003, 0.006 * SS, 0.01 * SS, 2, 0.6 * al, 0, this.cFleck);
  },
});
