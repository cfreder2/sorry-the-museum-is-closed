// John Smibert, Richard Bill (1733), Research Center Franke Reading Room. The word: calm.
//
// A Boston merchant, painted the year Smibert had been five years in the town: a long white wig, a red-orange velvet coat
// and waistcoat, a folded letter held out in his right hand, his left on a writing table under a blue-green cloth (an
// inkstand with a quill, a written sheet), a carved chair behind. At the right the wall opens on a window, and in it his
// ship: a merchantman of three masts seen from her stern quarter, the stern gilded round its windows, her topsails and
// main course hanging half full, a lateen on the mizzen, on a glassy evening sea that holds her reflection, under heaped
// clouds lit warm from below by a low sun. The museum: "A large ship is visible through the window in the background.
// These details hint at Bill's success and prestige." What moves in the picture is the one thing in it that can: and
// what the picture shows of it is a calm. The sea is a mirror, the sails hang, she waits for wind.
//
// So the show is the calm coming. Look at it and his sea comes out over the floor from under the window, ruffled by a
// breeze, in his grey water with the evening lying warm on it under the picture; and his ship comes out after it, bow
// first, from under the window, her sails full, leaning a little, the water white at her stem, and sails round to lie as
// he painted her, her stern to us and her bow away to the right. As she goes the breeze dies: the calm comes out from
// under the window over the water, a glassy edge going out across the ruffle; it reaches her, and her sails fall in one
// after another (the fore topsail, the main topsail, the main course, the mizzen), back a little, and hang; she stands
// up, loses way and lies still; and her reflection comes together under her in the still water, as it is in the window.
// That is the moment, and it is quiet: the eye goes back up to the window, where she is lying the same way on the same
// calm. While you keep looking she lies there, rocking a little, the cloth stirring. When you stop she goes back into his
// touches and the sea is taken back under the frame. The one line, as the calm reaches her: "The sea goes still."
//
// Who is in it: a clothed adult merchant, and nobody else. He stays in his picture (nothing is made of him; a smooth
// doll of a sitter in a wig would be the opposite of what Smibert did); the show is his ship and his sea, and ends with
// her lying under the window he stands beside. Nobody is aboard her: there is nobody to be seen on her in the picture.
// No music: the sounds are the air and the water at her stem, the sails falling in, a yard's creak, the water lapping.
// It is not Brooklyn Bridge's moment (16545: a ship towed out and her sails filling on a gust) but the opposite one,
// the wind going out of her, which is what this picture shows.
//
// How it is made: two draw calls. Her, one mesh (hull, spars, rigging, the four sails and his touches on them; the
// sails and pennant shaped in the vertex shader from a few numbers a frame), in his own muted ochres and grey-browns,
// sampled from his ship; and his sea, one flat mesh with one shader (two stroke textures and a picture of her side,
// painted once; the ruffle, the calm's edge, her reflection met by each pixel's reflected ray, her bow wave and wake).
// Built a slice at a time. With "Reduce motion and flashing" (read every frame): the sails empty without a spring, the
// cloth does not stir, she does not rock, the water moves at half speed and every sound is softer.
// What gets out: the ship, becalmed on a round of her own calm (src/escape/merchantman.js); while she is out the sea
// comes out without her and the calm comes over it.
//
// What it leaves out: the merchant himself, his letter and his desk, because the picture's one moving thing is the ship
// and a made figure of the sitter would only be a worse likeness of the one on the wall.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
import { strokesJob } from './brush.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint as shipPaint, solid, dabs, merge, CELL } from '../escape/kit.js';
import { noise } from './stagecraft.js';
import { LOWMEM as LOW } from '../budget.js';

const PI = Math.PI;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ================================================================== his ship ==
// Metres, z forward (to the bow), y up from the water, x across. She is a merchant ship of three masts as he painted her:
// a warm grey-brown hull with a high stern gilded round its windows, the fore topsail, the main course and the main
// topsail set on yards braced round, a lateen on the mizzen, the fore course furled on its yard, bare topgallant yards,
// a long pennant at the main masthead. The sails are shaped in the vertex shader (each point of cloth knows where on its
// sail it is; a handful of numbers a frame say how full each sail is, how the yards are braced, which side the air is on),
// so a frame costs the processor nothing but those numbers.
export const HULL = { stern: -0.22, bow: 0.22, beam: 0.074 };
const MAST = { fore: 0.115, main: 0.0, miz: -0.135 };
// the square sails: 0 the fore topsail, 1 the main course, 2 the main topsail (yt, yb: the yard and the foot; ht, hb: half
// the width at the head and at the foot; d: how deep it bellies when full)
const SQ = [
  { zm: MAST.fore, yt: 0.385, yb: 0.242, ht: 0.084, hb: 0.118, d: 0.036 },
  { zm: MAST.main, yt: 0.247, yb: 0.107, ht: 0.138, hb: 0.148, d: 0.05 },
  { zm: MAST.main, yt: 0.41, yb: 0.26, ht: 0.09, hb: 0.13, d: 0.04 },
];
// the mizzen's lateen: its tack, its peak (the yard's two ends: z, y) and its clew
const LAT = { a: [-0.07, 0.14], b: [-0.27, 0.35], c: [-0.255, 0.14], d: 0.024 };
const PEN = { top: [0, 0.512, MAST.main], len: 0.105, w: 0.013 };
// (a picture of her from the side, painted once, that the water reflects: along her from SIDE_A, SIDE_W long, SIDE_H high)
const SIDE_A = -0.315, SIDE_W = 0.7, SIDE_H = 0.53;

const F = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));
// The sails in the vertex shader. aSail = (u, v, kind, side): kind 1-3 a square sail's cloth, 4 the lateen's, 5-8 a dab of
// paint on one of the four (side: which face, +1 or -1), 9 the pennant, 10 and 11 a yard (and what is furled on it) of the
// fore and the main mast, which turn with the brace; 0 everything that stays where it is.
// uFill: how full each of the four is; uSh = (brace, time, slat, lee); uPen = (the air's way across and along her, how far
// the pennant streams, 0).
const SAIL_GLSL = /* glsl */`
uniform vec4 uFill, uSh, uPen; attribute vec4 aSail;
vec3 brace(vec3 p, float zm) { float c = cos(uSh.x), s = sin(uSh.x), dz = p.z - zm; return vec3(p.x * c + dz * s, p.y, zm - p.x * s + dz * c); }
vec3 sqSail(int k, float u, float v) {
  float zm = k == 0 ? ${F(SQ[0].zm)} : ${F(SQ[1].zm)}, yt = k == 0 ? ${F(SQ[0].yt)} : k == 1 ? ${F(SQ[1].yt)} : ${F(SQ[2].yt)};
  float yb = k == 0 ? ${F(SQ[0].yb)} : k == 1 ? ${F(SQ[1].yb)} : ${F(SQ[2].yb)}, ht = k == 0 ? ${F(SQ[0].ht)} : k == 1 ? ${F(SQ[1].ht)} : ${F(SQ[2].ht)};
  float hb0 = k == 0 ? ${F(SQ[0].hb)} : k == 1 ? ${F(SQ[1].hb)} : ${F(SQ[2].hb)}, d = k == 0 ? ${F(SQ[0].d)} : k == 1 ? ${F(SQ[1].d)} : ${F(SQ[2].d)};
  float f = k == 0 ? uFill.x : k == 1 ? uFill.y : uFill.z, sk = clamp(1.0 - f, 0.0, 1.0), hb = hb0 * (1.0 - 0.2 * sk);
  float x = (-ht + 2.0 * ht * u) * (1.0 - v) + (-hb + 2.0 * hb * u) * v, y = yt + (yb - 0.03 * sk - yt) * v;
  float bel = sin(PI * u) * (0.3 + 0.7 * sin(PI * (0.08 + 0.92 * v)));
  float z = 0.006 + f * d * bel + sk * 0.008 * sin(u * 18.0 + 1.3) * v + uSh.z * 0.008 * sin(u * 6.0 - uSh.y * 7.0 + v * 2.5) * v;
  x += f * d * 0.35 * uSh.w * bel;
  return brace(vec3(x, y, zm + z), zm);
}
vec3 latSail(float u, float v) {
  float tz = ${F(LAT.a[0])} + ${F(LAT.b[0] - LAT.a[0])} * u, ty = ${F(LAT.a[1])} + ${F(LAT.b[1] - LAT.a[1])} * u;
  float bz = ${F(LAT.a[0])} + ${F(LAT.c[0] - LAT.a[0])} * u, by = ${F(LAT.a[1])} + ${F(LAT.c[1] - LAT.a[1])} * u;
  float bel = sin(PI * u) * sin(PI * (0.1 + 0.9 * v));
  float x = (0.004 + uFill.w * ${F(LAT.d)}) * bel * clamp(uSh.w * 4.0, -1.0, 1.0) + uSh.z * 0.006 * sin(u * 7.0 - uSh.y * 8.0) * v;
  return vec3(x, ty + (by - ty) * v, tz + (bz - tz) * v);
}
vec3 pennant(float u, float v) {
  vec3 top = vec3(${F(PEN.top[0])}, ${F(PEN.top[1])}, ${F(PEN.top[2])});
  float st = uPen.z; vec3 wd = vec3(uPen.x, 0.0, uPen.y);
  vec3 hang = vec3(0.0, -0.8 * u, -0.08 * u), str = wd * u + vec3(0.0, -0.12 * u * u, 0.0);
  vec3 p = top + mix(hang, str, st) * ${F(PEN.len)};
  vec3 across = mix(vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), st);
  p += across * ${F(PEN.w)} * max(1.0 - u, 0.1) * (v - 0.5);
  vec3 sd = normalize(cross(vec3(0.0, 1.0, 0.0), wd + vec3(1e-4, 0.0, 0.0)));
  p += sd * st * 0.009 * u * sin(u * 9.0 - uSh.y * 11.0);
  return p;
}
vec3 sailAt(float kind, float u, float v) {
  int k = int(kind + 0.5);
  if (k == 9) return pennant(u, v);
  if (k == 4 || k == 8) return latSail(u, v);
  return sqSail(k >= 5 ? k - 5 : k - 1, u, v);
}`;
// (a sail hanging empty loses the evening's light in it: its cloth a shade duller as it empties)
const SLACK_COLOUR = /* glsl */`
  { int kk = int(aSail.z + 0.5);
    if (kk >= 1 && kk <= 8) { int si = kk >= 5 ? kk - 5 : kk - 1; float ff = si == 0 ? uFill.x : si == 1 ? uFill.y : si == 2 ? uFill.z : uFill.w; vColor.rgb *= 1.0 - 0.24 * clamp(1.0 - ff, 0.0, 1.0); } }`;
const SAIL_MAIN = /* glsl */`
  vec3 sailP = position;
  if (aSail.z > 0.5 && aSail.z < 9.5) {
    vec3 q = sailAt(aSail.z, aSail.x, aSail.y);
    vec3 cr = cross(sailAt(aSail.z, aSail.x + 0.02, aSail.y) - q, sailAt(aSail.z, aSail.x, aSail.y + 0.02) - q);
    vec3 sn = dot(cr, cr) > 1e-14 ? normalize(cr) : vec3(1.0, 0.0, 0.0);
    if (aSail.z > 4.5 && aSail.z < 8.5) { sn *= aSail.w; q += sn * 0.0022; }
    objectNormal = sn; sailP = q;
  } else if (aSail.z > 9.5) {
    float zm = aSail.z < 10.5 ? ${F(MAST.fore)} : ${F(MAST.main)};
    sailP = brace(position, zm); objectNormal = brace(objectNormal + vec3(0.0, 0.0, zm), zm) - vec3(0.0, 0.0, zm);
  }`;

// The same, on the processor: where a point of sail k (0-3) is at rest (empty, the yards square), for the geometry as it
// first lies (so it is her shape wherever it is drawn without the shader).
function sailRest(k, u, v, o) {
  if (k < 3) {
    const s = SQ[k], hb = s.hb * 0.8;
    const x = (-s.ht + 2 * s.ht * u) * (1 - v) + (-hb + 2 * hb * u) * v, y = s.yt + (s.yb - 0.03 - s.yt) * v;
    return o.set(x, y, s.zm + 0.006 + 0.008 * Math.sin(u * 18 + 1.3) * v);
  }
  const tz = LAT.a[0] + (LAT.b[0] - LAT.a[0]) * u, ty = LAT.a[1] + (LAT.b[1] - LAT.a[1]) * u, bz = LAT.a[0] + (LAT.c[0] - LAT.a[0]) * u, by = LAT.a[1] + (LAT.c[1] - LAT.a[1]) * u;
  return o.set(0.004 * Math.sin(PI * u) * Math.sin(PI * (0.1 + 0.9 * v)), ty + (by - ty) * v, tz + (bz - tz) * v);
}
// (a sail's size in metres, across and down, to turn a dab's size into its own u and v)
const sailSpan = k => (k < 3 ? [SQ[k].ht + SQ[k].hb, SQ[k].yt - SQ[k].yb] : [0.27, 0.2]);

// ---- her hull: stations from the stern to the stem; at each the rail, the tumblehome, the turn of the bilge and the keel
const halfBeam = f => HULL.beam * (f < 0.45 ? 0.6 + 0.4 * Math.pow(Math.sin(PI / 2 * f / 0.45), 0.75) : Math.pow(Math.max(0, Math.cos(PI / 2 * (f - 0.45) / 0.55)), 0.62));
const sheer = f => 0.08 + 0.066 * sm((0.32 - f) / 0.32) + 0.024 * sm((f - 0.72) / 0.28);
// (lean: how far aft her stern overhangs at the rail, as his does; the stem rakes forward the same way)
const leanAt = f => 0.032 * sm((0.16 - f) / 0.16);
const ringAt = f => {
  const hb = halfBeam(f), sh = sheer(f), z = HULL.stern + f * (HULL.bow - HULL.stern), rake = 0.022 * sm((f - 0.84) / 0.16) - leanAt(f);
  return [[hb * 0.86, sh, z + rake], [hb, sh * 0.6, z + rake * 0.6], [hb * 0.97, 0.008, z], [hb * 0.72, -0.016, z], [0, -0.026, z], [-hb * 0.72, -0.016, z], [-hb * 0.97, 0.008, z], [-hb, sh * 0.6, z + rake * 0.6], [-hb * 0.86, sh, z + rake]];
};
// the transom: her stern's face, raked aft with her quarters and swelling aft in the middle (a point on it: xn across
// from -1 to 1, k up it from 0 to 1; its edge is the hull's own section there, so the two meet)
const transomAt = (xn, k, o) => {
  const hb = halfBeam(0), sh = sheer(0), y = 0.008 + (sh - 0.008) * k, half = y > sh * 0.6 ? hb * (1 - 0.14 * (y - sh * 0.6) / (sh * 0.4)) : hb * (0.97 + 0.03 * (y - 0.008) / (sh * 0.6 - 0.008));
  return o.set(xn * half, y, HULL.stern - leanAt(0) * (y / sh) - 0.02 * (1 - xn * xn) * Math.sin(PI * (0.15 + 0.7 * k)));
};
// (colours: c(hex, k) is his palette's nearest swatch to the colour meant, mixed in k)
function hullGeo(c) {
  const st = 24, P = [];
  const quad = (a, b, d, e) => P.push(...a, ...b, ...d, ...a, ...d, ...e);
  for (let i = 0; i < st; i++) { const A = ringAt(i / st), B = ringAt((i + 1) / st); for (let j = 0; j < 8; j++) quad(A[j], A[j + 1], B[j + 1], B[j]); }
  // the deck, a little under the rail
  for (let i = 0; i < st; i++) { const A = ringAt(i / st), B = ringAt((i + 1) / st), d = q => [q[0] * 0.9, q[1] - 0.007, q[2]]; quad(d(A[8]), d(B[8]), d(B[0]), d(A[0])); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g = mergeVertices(g, 1e-5); g.computeVertexNormals();      // (smooth: his hull is one rounded form, not planks of light)
  const rail = c('#463c30'), wale = c('#3c3329'), water = c('#3a3329'), lo = c('#544a3d'), hi = c('#786b57'), gilt = c('#86704a'), deck = c('#62564a');
  const o = new THREE.Color();
  const side = solid(g, 0xffffff, (x, y, z, out) => {
    const f = Math.max(0, Math.min(1, (z - HULL.stern) / (HULL.bow - HULL.stern))), sh = sheer(f), hb = halfBeam(f);
    if (Math.abs(x) < hb * 0.8 && y > sh - 0.012) return out.copy(deck);
    if (y > sh - 0.008) return out.copy(rail);
    if (y < 0.009) return out.copy(water);
    if (Math.abs(y - sh * 0.5) < 0.004) return out.copy(wale);
    o.copy(lo).lerp(hi, sm(y / sh) * 0.85);
    if (f < 0.1 && y > sh * 0.45) o.lerp(gilt, 0.35 * sm((0.1 - f) / 0.05));                                // (the gilt round the quarter, faint)
    return out.copy(o);
  });
  // the transom: raked aft, swelling, a soft dull gilt, darker low down
  const T = [], NX = 8, NK = 6, a = V3();
  for (let i = 0; i < NX; i++) for (let k = 0; k < NK; k++) {
    const x0 = -1 + 2 * i / NX, x1 = -1 + 2 * (i + 1) / NX, k0 = k / NK, k1 = (k + 1) / NK, p = (x, kk) => transomAt(x, kk, a).toArray();
    T.push(...p(x0, k0), ...p(x0, k1), ...p(x1, k1), ...p(x0, k0), ...p(x1, k1), ...p(x1, k0));
  }
  let tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3));
  tg = mergeVertices(tg, 1e-5); tg.computeVertexNormals();
  const gLo = c('#5e5040'), gMid = c('#7f6a48'), gHi = c('#94805a');
  const transom = solid(tg, 0xffffff, (x, y, z, out) => out.copy(gLo).lerp(gMid, sm((y - 0.01) / 0.05)).lerp(gHi, 0.5 * sm((y - 0.07) / 0.05)));
  return [side, transom];
}
// his touches on the hull: thin long strokes in rows along her sheer, close in value to the paint under them (a grain
// along the planks, not spots); a few along the rail; on the stern, a band of dull gilt round one row of small dark windows that wraps round her quarters, as his does
function hullDabs(c, R, low) {
  const list = [], lo = c('#544a3d'), hi = c('#786b57'), rows = low ? 6 : 9, q = new THREE.Color(), L = HULL.bow - HULL.stern;
  for (const side of [-1, 1]) for (let r = 0; r < rows; r++) {
    const k = 0.1 + 0.82 * (r + 0.5) / rows;
    for (let f = 0.12 + 0.05 * R(); f < 0.9;) {
      // (shorter where her quarter rounds in, so a straight stroke never stands off the curve)
      const len = (0.03 + 0.03 * R()) * (0.4 + 0.6 * sm((f - 0.12) / 0.3)), fm = f + len / 2 / L; if (fm > 0.92) break;
      const hb = halfBeam(fm), sh = sheer(fm), y = sh * k, lean = leanAt(fm) * (y / sh);
      // (a point on her side at that height, and the way her side faces there)
      let x, nx, ny;
      if (k > 0.6) { const t = (k - 0.6) / 0.4; x = hb * (1 - 0.14 * t); nx = 0.4 * sh; ny = 0.14 * hb; }
      else { const t = k / 0.6; x = hb * (0.97 + 0.03 * t); nx = 0.6 * sh; ny = -0.03 * hb; }
      q.copy(lo).lerp(hi, sm(k) * 0.85).multiplyScalar(0.95 + 0.1 * R());
      const w = 0.0028 + 0.0016 * R();
      // (turned with her side as it rounds in towards the stern, so the stroke lies on it)
      const dhb = (halfBeam(Math.min(1, fm + 0.01)) - halfBeam(Math.max(0, fm - 0.01))) / (0.02 * L);
      list.push({ p: V3(side * x, y, HULL.stern + fm * L - lean), n: V3(side * nx, ny, -dhb * nx), s: w, l: len / w, a: PI / 2, c: q.clone() });
      f += len / L * (0.8 + 0.35 * R());
    }
  }
  // along her rail, a little proud of it, so her line is his and not a ruled one
  for (let i = 0; i < 18; i++) { const f = 0.12 + 0.82 * (i + R()) / 18, side = i % 2 ? 1 : -1, hb = halfBeam(f), sh = sheer(f); list.push({ p: V3(side * hb * 0.9, sh + 0.001, HULL.stern + f * L - leanAt(f)), n: V3(side, 0.5, 0), s: 0.004 + 0.002 * R(), l: 5 + 3 * R(), a: PI / 2, c: c(['#463c30', '#544a3d', '#5e5244'][i % 3], 0.1) }); }
  // the stern: his gilt band, in long level strokes; one row of small dark windows in it
  const gold = ['#7f6a48', '#8c7652', '#74613f'], at = V3(), ta = V3(), tb = V3();
  // (the way the transom faces at a point of it: its touches lie on its swelling, not off it)
  const tnAt = (x, k) => { transomAt(x + 0.02, k, ta).sub(transomAt(x - 0.02, k, tb)); const ex = ta.clone(); transomAt(x, k + 0.02, ta).sub(transomAt(x, k - 0.02, tb)); const n = ta.clone().cross(ex).normalize(); return n.z > 0 ? n.negate() : n; };
  for (let i = 0; i < 8; i++) { const x = (R() - 0.5) * 0.7, k = 0.3 + R() * 0.6; transomAt(x, k, at); list.push({ p: at.clone(), n: tnAt(x, k), s: 0.006, l: 3 + 1.5 * R(), a: PI / 2, c: c(gold[i % 3], 0.06) }); }
  // (and his gilt along the taffrail and the counter: long level strokes across the stern)
  for (const [k, n] of [[0.93, 3], [0.8, 2], [0.44, 2]]) for (let i = 0; i < n; i++) { transomAt((i - (n - 1) / 2) * 0.42, k, at); list.push({ p: at.clone(), n: tnAt((i - (n - 1) / 2) * 0.42, k), s: 0.004, l: 5 + 1.5 * R(), a: PI / 2, c: c(gold[(i + 1) % 3], 0.06) }); }
  for (const [k, nw] of [[0.62, 5]]) for (let i = 0; i < nw; i++) { transomAt((i - (nw - 1) / 2) * 0.24, k, at); list.push({ p: at.clone(), n: tnAt((i - (nw - 1) / 2) * 0.24, k), s: 0.0065, l: 1.45, a: 0, c: c('#4c4134', 0.05), cell: CELL.solid }); }
  // the row carried on round each quarter: three more small dark lights
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const f = 0.02 + i * 0.022, hb = halfBeam(f), sh = sheer(f); list.push({ p: V3(sd * hb * 0.99, sh * 0.62, HULL.stern + f * L - leanAt(f) * 0.62), n: V3(sd, 0, 0), s: 0.0055, l: 1.5, a: 0, c: c('#4c4134', 0.05), cell: CELL.solid }); }
  return dabs(list, 0.0015, CELL.dab);
}
// a geometry made plain for the kit's merge (as solid() does), keeping the colours it was painted
function keepColours(g) {
  const q = g.toNonIndexed(), n = q.attributes.position.count, uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { uv[i * 2] = (CELL.solid + 0.5) / 8; uv[i * 2 + 1] = 0.5; }
  q.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) q.deleteAttribute(k);
  return q;
}
// a spar or a line from a to b, radius r0 at a and r1 at b
function spar(a, b, r0, r1, seg = 5) {
  const A = V3(...a), B = V3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true); g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z);
  return g;
}

// The whole of her, one geometry (position, normal, colour, uv and aSail). c(hex, k): a colour; R: a seeded random.
// (a generator, so a show can build her between frames: shipGeometryJob; shipGeometry builds her at once)
export function shipGeometry(c, R, o) { const j = shipGeometryJob(c, R, o); let r; do r = j.next(); while (!r.done); return r.value; }
export function* shipGeometryJob(c, R, { low = LOW } = {}) {
  const parts = [];       // [geometry, kind, per-vertex (u, v, side) or null]
  const add = (g, kind = 0, uvs = null) => { parts.push([g, kind, uvs]); return g; };
  const wood = c('#544634', 0.12), mast = c('#6a6250', 0.12), line = c('#4e4636', 0.1), furl = c('#a3936a', 0.12);
  for (const g of hullGeo(c)) add(g);
  add(hullDabs(c, R, low));
  yield;
  // masts (lower mast and topmast in one taper), the tops, the bowsprit
  for (const [z, h] of [[MAST.fore, 0.445], [MAST.main, 0.505], [MAST.miz, 0.36]]) add(solid(spar([0, 0.02, z], [0, h, z], 0.0062, 0.0026, 6), mast.getHex()));
  for (const [z, y] of [[MAST.fore, 0.248], [MAST.main, 0.262]]) { const g = new THREE.BoxGeometry(0.034, 0.004, 0.026); g.translate(0, y, z); add(solid(g, wood.getHex())); }
  add(solid(spar([0, 0.07, 0.2], [0, 0.138, 0.365], 0.0055, 0.0025, 6), mast.getHex()));
  // the yards (with the fore course furled on its yard), braced with their masts
  const yard = (zm, y, hw, kind) => { const g = new THREE.BoxGeometry(hw * 2, 0.0042, 0.0042); g.translate(0, y, zm + 0.004); add(solid(g, wood.getHex()), kind); };
  yard(MAST.fore, 0.232, 0.122, 10); yard(MAST.fore, 0.388, 0.09, 10); yard(MAST.fore, 0.43, 0.056, 10);
  yard(MAST.main, 0.25, 0.146, 11); yard(MAST.main, 0.414, 0.097, 11); yard(MAST.main, 0.476, 0.06, 11);
  { const g = spar([-0.112, 0.224, MAST.fore + 0.006], [0.112, 0.224, MAST.fore + 0.006], 0.0078, 0.0078, 6); add(solid(g, furl.getHex()), 10); }
  // the spritsail yard under the bowsprit, its sail furled; the lateen's yard
  { const g = new THREE.BoxGeometry(0.11, 0.0036, 0.0036); g.translate(0, 0.112, 0.31); add(solid(g, wood.getHex())); add(solid(spar([-0.05, 0.106, 0.31], [0.05, 0.106, 0.31], 0.005, 0.005, 5), furl.getHex())); }
  add(solid(spar([0, LAT.a[1] - 0.004, LAT.a[0] + 0.01], [0, LAT.b[1] + 0.004, LAT.b[0] - 0.01], 0.003, 0.0018, 5), wood.getHex()));
  // the standing rigging, fine and dark: stays, shrouds, backstays
  const L1 = (a, b, r = 0.001) => add(solid(spar(a, b, r, r, 4), line.getHex()));
  L1([0, 0.44, MAST.fore], [0, 0.136, 0.36]); L1([0, 0.262, MAST.main], [0, 0.085, 0.17]); L1([0, 0.49, MAST.main], [0, 0.4, MAST.fore]);
  L1([0, 0.35, MAST.miz], [0, 0.22, MAST.main]); L1([0, 0.248, MAST.fore], [0, 0.11, 0.33]);
  for (const s of [-1, 1]) {
    for (const [zm, top, n] of [[MAST.fore, 0.248, 3], [MAST.main, 0.262, 3], [MAST.miz, 0.2, 2]]) {
      const f = (zm - HULL.stern) / (HULL.bow - HULL.stern), hb = halfBeam(f) * 1.04, sh = sheer(f);
      for (let i = 0; i < n; i++) L1([s * 0.004, top, zm], [s * hb, sh, zm - 0.012 - i * 0.016]);
    }
    L1([0, 0.495, MAST.main], [s * halfBeam(0.38), sheer(0.38), -0.055]); L1([0, 0.435, MAST.fore], [s * halfBeam(0.62), sheer(0.62), 0.05]);
  }
  // the four sails: a grid of cloth each, and his touches on both faces of it
  const NU = low ? 6 : 8, NV = low ? 5 : 7, o = V3();
  const SC = [
    // [lit, middle, under the yard, at the foot, the gold of the evening on it]
    ['#bcaa7c', '#a3926a', '#7a6e54', '#8a7e62', '#c4ac74'],
    ['#c4b07a', '#a99668', '#7e7154', '#928462', '#ccb274'],
    ['#b0a27c', '#998c6c', '#746a58', '#847a64', '#b6a476'],
    ['#8c7a62', '#7c6c58', '#665a4a', '#726452', '#957f5e'],
  ];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.PlaneGeometry(1, 1, NU, NV), p = g.attributes.position, uv = [];
    const sc = SC[k].map(h => c(h, 0.08)), cc = new Float32Array(p.count * 3), q = new THREE.Color();
    // (the cloth's colour at a point: shade under the yard, light in the belly, the evening's gold where it is full on)
    const clothAt = (u, v, out) => {
      out.copy(sc[2]).lerp(sc[1], sm(v / 0.22)).lerp(sc[0], 0.8 * Math.sin(PI * clamp01(u)) * sm((0.85 - v) / 0.5) * sm(v / 0.3)).lerp(sc[3], sm((v - 0.75) / 0.25) * 0.6);
      out.lerp(sc[4], 0.45 * Math.sin(PI * Math.min(1, clamp01(u) * 1.1)) * sm((0.7 - v) / 0.5) * sm(v / 0.25));
      if (u < 0.06 || u > 0.94) out.multiplyScalar(0.92);
      return out;
    };
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i);
      uv.push(u, v, 0); sailRest(k, u, v, o); p.setXYZ(i, o.x, o.y, o.z);
      clothAt(u, v, q); cc[i * 3] = q.r; cc[i * 3 + 1] = q.g; cc[i * 3 + 2] = q.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.computeVertexNormals();
    const sg = keepColours(g), n0 = g.index ? g.index.array : null;
    // (the cloth, made plain: each vertex's place on the sail, taken back through the index)
    const uvs = new Float32Array(sg.attributes.position.count * 3);
    if (n0) for (let i = 0; i < n0.length; i++) { uvs[i * 3] = uv[n0[i] * 3]; uvs[i * 3 + 1] = uv[n0[i] * 3 + 1]; }
    add(sg, k < 3 ? k + 1 : 4, uvs);
    // his touches: soft, long, falling the way the cloth hangs; cream and gold where it is lit, grey in its shade
    const nd = low ? 14 : 26, [spanU, spanV] = sailSpan(k), list = [], at = [], Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < nd * 2; i++) {
      const edge = R() < 0.22, ue = R() < 0.5 ? 0.04 : 0.96, u = edge ? ue + (R() - 0.5) * 0.015 : 0.07 + 0.86 * R(), v = edge ? 0.08 + 0.84 * R() : 0.06 + 0.86 * R(), side = i < nd ? 1 : -1, lit = Math.sin(PI * u) * sm((0.8 - v) / 0.5);
      // (each touch the cloth's own colour where it lies, a shade lighter or darker: a soft grain, not spots)
      clothAt(u, v, q); q.multiplyScalar(0.94 + 0.12 * R());
      const w = edge ? 0.0035 + 0.0015 * R() : 0.005 + 0.004 * R(), h = w * (3.2 + 2 * R()), ang = PI / 2 + (edge ? 0 : (R() - 0.5) * 0.25);
      list.push({ p: V3(), n: V3(1, 0, 0), s: w, l: h / w, a: 0, c: q.clone() });
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (const [qx, qy] of Q) { const ox = qx * w / 2, oy = qy * h / 2, du = (ox * ca - oy * sa) / spanU, dv = (ox * sa + oy * ca) / spanV; at.push(u + du, v + dv, side); }
    }
    const dg = dabs(list, 0, CELL.dab), dp = dg.attributes.position;
    for (let i = 0; i < dp.count; i++) { sailRest(k, at[i * 3], at[i * 3 + 1], o); dp.setXYZ(i, o.x + 0.002 * at[i * 3 + 2], o.y, o.z); }
    add(dg, k + 5, Float32Array.from(at));
    yield;
  }
  // the pennant, dull red, hanging in the calm
  {
    const g = new THREE.PlaneGeometry(1, 1, 6, 1), p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; uv.push(u, v, 0); p.setXYZ(i, PEN.top[0], PEN.top[1] - u * PEN.len * 0.8 + (v - 0.5) * 0.004, PEN.top[2] + PEN.w * (1 - u) * (v - 0.5)); }
    const sg = solid(g, c('#8c4030', 0.12).getHex()), idx = g.index.array, uvs = new Float32Array(sg.attributes.position.count * 3);
    for (let i = 0; i < idx.length; i++) { uvs[i * 3] = uv[idx[i] * 3]; uvs[i * 3 + 1] = uv[idx[i] * 3 + 1]; }
    add(sg, 9, uvs);
  }
  yield;
  const geo = merge(parts.map(q => q[0]));
  const aS = new Float32Array(geo.attributes.position.count * 4); let at = 0;
  for (const [g, kind, uvs] of parts) {
    const n = g.attributes.position.count;
    for (let i = 0; i < n; i++) { const j = (at + i) * 4; aS[j + 2] = kind; if (uvs) { aS[j] = uvs[i * 3]; aS[j + 1] = uvs[i * 3 + 1]; aS[j + 3] = uvs[i * 3 + 2]; } }
    at += n;
  }
  geo.setAttribute('aSail', new THREE.BufferAttribute(aS, 4));
  geo.boundingSphere = new THREE.Sphere(V3(0, 0.22, 0.04), 0.4);
  return geo;
}

// Her material: the escape kit's paint (vertex colours that glow a little in themselves, his touches cut out by the
// kit's marks, uGone to come apart with), with the sails shaped in its vertex shader. su: the sails' numbers.
export function shipUniforms() { return { uFill: { value: new THREE.Vector4(0, 0, 0, 0) }, uSh: { value: new THREE.Vector4(0.3, 0, 0, 0) }, uPen: { value: new THREE.Vector4(0, -1, 0, 0) } }; }
export function shipMaterial(su, { glow = 0.5 } = {}) {
  const m = shipPaint({ glow, rough: 0.85 }), was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r); Object.assign(sh.uniforms, su);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + SAIL_GLSL)
      .replace('#include <color_vertex>', '#include <color_vertex>' + SLACK_COLOUR)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + SAIL_MAIN).replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed = sailP;');
  };
  m.customProgramCacheKey = () => 'escapepaint-smibert-ship';
  return m;
}

// ================================================================== his sea ==
// The calm water of his window, laid on the floor: long level strokes of grey-blue, lighter and warmer where the evening
// lies on it, with her reflection in it (a picture of her from the side, painted once, met by each pixel's reflected ray:
// it wavers on glassy water and breaks into level strokes when the air ruffles it). A breeze is a front of ruffled water,
// darker, with small light flecks, that runs out across it from a point; behind her, her wake and her bow's wave. One flat
// mesh, one shader, for the show's stage or (disc) a round of it that goes with her when she is out.
export function* seaTexturesJob(c, { low = LOW, seed = 49702 } = {}) {
  const css = (h, k = 0.14) => '#' + c(h, k).getHexString();
  const sea = yield* strokesJob({ size: low ? 128 : 256, seed, n: low ? 360 : 1000, len: low ? [7, 18] : [14, 36], width: low ? [3, 5] : [5, 10], bend: 0.08, lift: 0.06, base: css('#5c6567'),
    colors: [['#5a6365', 3], ['#606a6b', 4], ['#677070', 3], ['#6e7674', 2], ['#535d60', 2], ['#787d76', 1], ['#88836f', 0.6], ['#4d575a', 1]].map(([h, w]) => [css(h), w]),
    angle: (x, y, r) => (r() - 0.5) * 0.1 });
  yield;
  const chop = yield* strokesJob({ size: 128, seed: seed + 1, n: low ? 380 : 700, len: [4, 11], width: [1.5, 3.2], bend: 0.3, lift: 0.3, base: css('#4d5658'),
    colors: [['#434c4f', 3], ['#4c5759', 3], ['#59635f', 2], ['#6c736c', 1.4], ['#95978a', 0.6], ['#c2b99c', 0.25]].map(([h, w]) => [css(h), w]),
    angle: (x, y, r) => (r() - 0.5) * 0.5 });
  return { sea, chop };
}
// her side, as the water shows it: a soft picture of her (no lines finer than the water would keep)
export function paintSide(c) {
  const W = 256, H = 192, css = (h, k = 0.12) => '#' + c(h, k).getHexString();
  return canvasTexture(W, H, g => {
    g.clearRect(0, 0, W, H);
    const X = z => (z - SIDE_A) / SIDE_W * W, Y = y => H - y / SIDE_H * H;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // masts and yards, soft
    g.strokeStyle = css('#4a3a2a'); g.lineWidth = 2.2;
    for (const [z, h] of [[MAST.fore, 0.445], [MAST.main, 0.505], [MAST.miz, 0.36]]) { g.beginPath(); g.moveTo(X(z), Y(0.05)); g.lineTo(X(z), Y(h)); g.stroke(); }
    // sails (seen as the picture has them, half turned to us)
    const sail = (z, yt, yb, w0, w1, a, b) => { const gr = g.createLinearGradient(0, Y(yt), 0, Y(yb)); gr.addColorStop(0, css(a)); gr.addColorStop(1, css(b)); g.fillStyle = gr; g.beginPath(); g.moveTo(X(z - w0), Y(yt)); g.lineTo(X(z + w0), Y(yt)); g.lineTo(X(z + w1), Y(yb)); g.lineTo(X(z - w1), Y(yb)); g.closePath(); g.fill(); };
    sail(SQ[1].zm, SQ[1].yt, SQ[1].yb, 0.07, 0.078, '#9f8b5e', '#b6a06a');
    sail(SQ[2].zm, SQ[2].yt, SQ[2].yb, 0.045, 0.065, '#938560', '#a89a6e');
    sail(SQ[0].zm, SQ[0].yt, SQ[0].yb, 0.04, 0.06, '#9f8b5e', '#b6a06a');
    g.fillStyle = css('#7c6c58'); g.beginPath(); g.moveTo(X(LAT.a[0]), Y(LAT.a[1])); g.lineTo(X(LAT.b[0]), Y(LAT.b[1])); g.lineTo(X(LAT.c[0]), Y(LAT.c[1])); g.closePath(); g.fill();
    // the hull: warm grey-brown, lighter up her side, the gilt stern
    const hb = g.createLinearGradient(0, Y(0.12), 0, Y(0)); hb.addColorStop(0, css('#7f6e48')); hb.addColorStop(0.6, css('#5c4f36')); hb.addColorStop(1, css('#3e3628'));
    g.fillStyle = hb; g.beginPath(); g.moveTo(X(HULL.stern), Y(0)); g.lineTo(X(HULL.stern - 0.004), Y(sheer(0)));
    for (let i = 1; i <= 20; i++) { const f = i / 20; g.lineTo(X(HULL.stern + f * 0.44 + 0.022 * sm((f - 0.84) / 0.16)), Y(sheer(f))); }
    g.lineTo(X(HULL.bow), Y(0.01)); g.closePath(); g.fill();
    g.fillStyle = css('#8c7342'); g.beginPath(); g.moveTo(X(HULL.stern - 0.004), Y(sheer(0))); g.lineTo(X(HULL.stern + 0.06), Y(sheer(0.14))); g.lineTo(X(HULL.stern + 0.06), Y(0.035)); g.lineTo(X(HULL.stern), Y(0.03)); g.closePath(); g.fill();
    // the bowsprit
    g.strokeStyle = css('#4a3a2a'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(0.2), Y(0.07)); g.lineTo(X(0.365), Y(0.138)); g.stroke();
  });
}
const SEA_GLSL = /* glsl */`
uniform sampler2D tSea, tChop, tSide;
uniform vec3 uO, cGlow, cFoam, cDeep; uniform vec4 uAx, uShip, uDisc; uniform vec2 uSrc, uWake[8];
uniform float uY, uT, uSpread, uGrow, uRuff, uFront, uPaw, uWakeK, uBright;
varying vec3 vW;
float segD(vec2 p, vec2 a, vec2 b) { vec2 ab = b - a; float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0); return length(p - a - ab * h); }
`;
const SEA_MAIN = /* glsl */`
{
  vec2 lq = vW.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  bool disc = uDisc.w > 0.5;
  vec2 pc = disc ? vW.xz - uDisc.xy : vec2(su, so);
  // glassy, it is a smooth glaze (his strokes only just showing); ruffled, his short strokes break it up
  vec4 s1 = texture2D(tSea, vec2(pc.x * 0.7, pc.y * 1.5)), s2 = texture2D(tSea, vec2(pc.x * 0.33 + 0.31, pc.y * 0.9 + 0.17), 3.0);
  vec3 c = mix(s2.rgb, s1.rgb, 0.24);
  // the evening on it: lighter and warmer towards the window it came from (some strokes catch it), deeper out in the room
  float far = disc ? 0.12 : 1.0 - smoothstep(-0.1, 1.35, so);
  c = mix(c, cGlow, far * (0.12 + 0.2 * smoothstep(0.55, 0.9, s2.a)));
  c = mix(c, cDeep, (1.0 - far) * 0.3);
  // the breeze ruffles it (uRuff); the calm comes out over it from under the window (uFront: how far out), glassy
  // behind its edge, with a faint sheen along the edge itself
  float dq = length(vec2(su, so) - uSrc) + (texture2D(tSea, vec2(pc.x * 0.37 + 0.2, pc.y * 0.5)).a - 0.62) * 0.45;
  float still = disc ? 0.0 : uPaw * (1.0 - smoothstep(uFront - 0.35, uFront + 0.02, dq));
  float band = disc ? 0.0 : uPaw * uRuff * exp(-pow((dq - uFront + 0.08) / 0.08, 2.0)) * smoothstep(0.0, 0.3, uFront);
  float rough = clamp(uRuff * (1.0 - still), 0.0, 1.0);
  vec4 ch = texture2D(tChop, vec2(pc.x * 3.3, pc.y * 4.6 - uT * 0.11));
  c = mix(c, ch.rgb, rough * 0.78);
  c = mix(c, cGlow, 0.1 * band);
  // still, it holds the evening: lighter and warmer under the window, where the sky is in it
  c = mix(c, cGlow, (disc ? 0.04 : 0.1 + 0.3 * far) * (1.0 - rough) * smoothstep(0.0, 1.0, uPaw + (disc ? 1.0 : 0.0)));
  // her, in it: where she sits on it, her reflection, her bow wave and her wake
  vec2 S = uShip.xy, fw = vec2(sin(uShip.z), cos(uShip.z)), rt = vec2(fw.y, -fw.x), ds = vW.xz - S;
  float lz = dot(ds, fw), lx = dot(ds, rt), hs = pow(lx / 0.085, 2.0) + pow(lz / 0.24, 2.0);
  if (uShip.w > 0.0) {
    vec3 E = cameraPosition, d = vW - E, r = vec3(d.x, -d.y, d.z);
    vec2 nrm = E.xz - S; float nl = length(nrm); nrm = nl > 1e-4 ? nrm / nl : fw;
    float den = dot(r.xz, nrm);
    if (den < -1e-5) {
      float tt = dot(S - vW.xz, nrm) / den;
      vec3 H = vW + r * tt; float hg = H.y - uY;
      vec2 tg = vec2(-nrm.y, nrm.x); float fs = dot(fw, tg), fo = (fs < 0.0 ? -1.0 : 1.0) * max(abs(fs), 0.3);
      float wav = 0.004 * sin(so * 95.0 + pc.x * 7.0 + uT * 1.7) * (1.0 - rough) + rough * (ch.g - 0.45) * 0.08;
      vec2 q = vec2((dot(H.xz - S, tg) / fo + wav - ${F(SIDE_A)}) / ${F(SIDE_W)}, hg / ${F(SIDE_H)});
      if (tt > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
        vec4 r1 = texture2D(tSide, vec2(q.x, 1.0 - q.y)), r2 = texture2D(tSide, vec2(q.x, 1.0 - min(0.999, q.y * 1.1 + 0.01))), r3 = texture2D(tSide, vec2(q.x, 1.0 - q.y * 0.9));
        vec4 rr = (r1 + r2 + r3) / 3.0;
        float k = rr.a * uShip.w * mix(0.8, 0.45 * smoothstep(0.45, 0.7, ch.a), rough) * (1.0 - smoothstep(0.75, 1.0, q.y));
        c = mix(c, rr.rgb * 0.62 + c * 0.38, k * 0.85);
      }
    }
    // (where she sits on it: a little darker round her at the water)
    c *= 1.0 - 0.4 * uShip.w * (1.0 - smoothstep(0.75, 1.35, hs));
    // her bow wave: two lines thrown back and out from the stem; her wake, back along where she has been
    float bz = 0.235 - lz, bw = abs(lx) - (0.06 + bz * 0.4);
    float bow = uWakeK * step(0.0, bz) * (1.0 - smoothstep(0.0, 0.2, bz)) * exp(-pow(bw / 0.013, 2.0));
    float wk = 0.0;
    for (int i = 0; i < 7; i++) { float sd = segD(vW.xz, uWake[i], uWake[i + 1]), w = 0.03 + 0.011 * float(i); wk = max(wk, (1.0 - float(i) / 7.0) * exp(-pow(sd / w, 2.0))); }
    wk *= uWakeK * smoothstep(0.95, 1.4, hs);
    c = mix(c, cFoam, clamp(max(bow * 0.9, wk * 0.55), 0.0, 1.0) * (0.35 + 0.65 * smoothstep(0.45, 0.75, ch.a)));
  }
  // its edge: broken, a stroke at a time
  float al;
  if (disc) {
    vec2 q = pc / uDisc.z; float th = atan(q.y, q.x);
    float rr = length(q) / (1.0 + 0.08 * sin(3.0 * th + 1.0) + 0.05 * sin(5.0 * th + 0.3) + 0.03 * sin(8.0 * th + 2.1));
    al = smoothstep(0.0, 0.08, uGrow - rr + (s1.a - 0.62) * 0.22);
  } else {
    vec2 q = vec2((su - 0.15) / (su > 0.15 ? 0.98 : 1.28), (so - 0.62) / (so > 0.62 ? 1.24 : 2.2)); float th = atan(q.y, q.x);
    float rr = length(q) / (1.0 + 0.07 * sin(3.0 * th + 0.4) + 0.05 * sin(5.0 * th + 2.1) + 0.035 * sin(9.0 * th + 0.9));
    float body = smoothstep(0.0, 0.12, 1.0 - rr + (s1.a - 0.6) * 0.3 + (texture2D(tSea, vec2(pc.x * 0.21 + 0.5, pc.y * 0.6 + 0.2)).a - 0.6) * 0.35);
    float grow = length(vec2((su - 0.33) * 0.7, so + 0.1));
    al = body * smoothstep(0.0, 0.06, uSpread * 2.25 - grow + (s1.a - 0.6) * 0.25);
  }
  diffuseColor = vec4(c * uBright, al * 0.97);
}`;
export function seaUniforms(L, tex, c) {
  return {
    tSea: { value: tex.sea }, tChop: { value: tex.chop }, tSide: { value: tex.side },
    uO: { value: L ? L.floor(0, 0) : V3() }, uAx: { value: L ? new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) : new THREE.Vector4(1, 0, 0, 1) },
    uShip: { value: new THREE.Vector4(0, 0, 0, 0) }, uDisc: { value: new THREE.Vector4(0, 0, 0, 0) }, uSrc: { value: new THREE.Vector2(0.33, -0.05) },
    uWake: { value: Array.from({ length: 8 }, () => new THREE.Vector2()) },
    cGlow: { value: c('#a89a78', 0.1) }, cFoam: { value: c('#cfc8b0', 0.08) }, cDeep: { value: c('#454f52', 0.12) },
    uY: { value: 0 }, uT: { value: 0 }, uSpread: { value: 0 }, uGrow: { value: 1 }, uRuff: { value: 0 }, uFront: { value: -1 }, uPaw: { value: 0 }, uWakeK: { value: 0 }, uBright: { value: 0.6 },
  };
}
export function seaMaterial(u, key = 'smibert-sea') {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  m.userData.su = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SEA_GLSL).replace('#include <map_fragment>', '#include <map_fragment>\n' + SEA_MAIN);
  };
  m.customProgramCacheKey = () => key;
  return m;
}


// ================================================================== the show ==
// On the stage: u along the wall from the picture's middle (to the right, the window's side), out from the canvas.
// She sails out from under the window, bow first, on a breeze, and round to lie as he painted her (her stern to the
// left, her bow away to the right); the breeze dies as she goes, and she comes to rest in the calm.
const WAY = [[0.24, -0.36], [0.12, 0.24], [0.1, 0.74], [0.56, 0.64]];     // her way, a curve (stage u, out)
const T_DIE = 4.0, CALM_V = 0.62, SRC = [0.33, -0.05], T_SLOW = 5.2, SLOW = 2.6;
const EMPTY = [0.0, 0.5, 0.25, 0.8];          // after the calm reaches her: fore topsail, main course, main topsail, mizzen
const S_SHIP = 1.35, BRACE = 0.6;                          // (she is seen from three or four metres)
const bez = (q, o) => {
  const a = 1 - q, w0 = a * a * a, w1 = 3 * a * a * q, w2 = 3 * a * q * q, w3 = q * q * q, d0 = 3 * a * a, d1 = 6 * a * q, d2 = 3 * q * q;
  o.u = w0 * WAY[0][0] + w1 * WAY[1][0] + w2 * WAY[2][0] + w3 * WAY[3][0]; o.o = w0 * WAY[0][1] + w1 * WAY[1][1] + w2 * WAY[2][1] + w3 * WAY[3][1];
  o.du = d0 * (WAY[1][0] - WAY[0][0]) + d1 * (WAY[2][0] - WAY[1][0]) + d2 * (WAY[3][0] - WAY[2][0]);
  o.dout = d0 * (WAY[1][1] - WAY[0][1]) + d1 * (WAY[2][1] - WAY[1][1]) + d2 * (WAY[3][1] - WAY[2][1]);
  return o;
};
// a sail emptying as the air goes out of it: it falls in, backs a little, and hangs
const emptying = (q, calm) => (q <= 0 ? 1 : calm ? 1 - sm(q / 1.2) : Math.max(-0.14, Math.exp(-3.4 * q) * Math.cos(5.2 * q)));
// how far along her way she is at show time t, given the whole way's length (steady, then slowing to rest at its end)
function wayAt(t, len) {
  const v0 = len / (T_SLOW + SLOW / 2), x = clamp01((t - T_SLOW) / SLOW);
  return t < T_SLOW ? v0 * t : v0 * T_SLOW + v0 * SLOW * (x - (x * x * x - x * x * x * x / 2));
}
const speedAt = (t, len) => len / (T_SLOW + SLOW / 2) * (1 - sm((t - T_SLOW) / SLOW));
let TOLD = false;

lifeFor(49702, {
  title: /^Richard Bill/,
  word: 'calm',
  stage: { out: 1.6, half: 1.2, cam: { dist: 3.5, side: -0.6, height: 1.2, fov: 54, lookU: 0.15, lookOut: 0.5, lookH: 0.91 } },
  wake: 2, ret: 2.6,

  // Built a slice at a time (the kit's L.slices): the two water textures are the long part.
  build(L) {
    this.done = false; this.ready = false; this.off = 0;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = this.sea.visible = this.ship.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },
  *make(L) {
    const P = L.pal, CC = new Map(), c = (h, a = 0.14) => { const k = h + '|' + a; let q = CC.get(k); if (!q) CC.set(k, q = P.near(h, a)); return q.clone(); };
    const R = (() => { const r = L.rand; return () => r(); })();
    this.s = { a: V3(), p: V3(), o: {}, w: {}, e: new THREE.Euler(0, 0, 0, 'YXZ'), wind: new THREE.Vector2(L.nx, L.nz) };
    // the ship
    this.su = shipUniforms();
    const geo = yield* shipGeometryJob(c, R);
    yield;
    this.ship = new THREE.Mesh(geo, shipMaterial(this.su, { glow: 0.42 })); this.ship.frustumCulled = false; this.ship.scale.setScalar(S_SHIP); L.add(this.ship);
    this.gone = this.ship.material.userData.u.uGone;
    yield;
    // the water
    const tex = yield* seaTexturesJob(c);
    tex.side = paintSide(c);
    yield;
    const u = this.u = seaUniforms(L, tex, c); u.uY.value = L.y + 0.014; u.uSrc.value.set(SRC[0], SRC[1]);
    const F2 = (a, o) => L.floor(a, o, V3()).toArray(), pos = [];
    const A = F2(-1.3, -L.wall), B = F2(1.3, -L.wall), C2 = F2(1.3, 2.0), D = F2(-1.3, 2.0);
    pos.push(...A, ...B, ...C2, ...A, ...C2, ...D);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.sea = new THREE.Mesh(g, seaMaterial(u)); this.sea.position.y = 0.014; this.sea.renderOrder = 5; L.add(this.sea);
    // her way, by distance: a table of the curve's parameter
    const N = 400, q = new Float32Array(N + 1), len = new Float32Array(N + 1), o = {}, o2 = {};
    bez(0, o); for (let i = 1; i <= N; i++) { q[i] = i / N; bez(q[i], o2); len[i] = len[i - 1] + Math.hypot(o2.u - o.u, o2.o - o.o); o.u = o2.u; o.o = o2.o; }
    this.way = { q, len, total: len[N], N };
    this.cue = 0; this.stem = -1; this.heel = 0; this.yawS = null; this.fade = 0; this.alone = false; this.noShip = false; this.lastT = 0;
  },

  hideAll() {
    if (this.done !== true) return;
    this.ship.visible = false; this.sea.visible = false; this.u.uSpread.value = 0; this.u.uShip.value.w = 0;
  },
  start(L) {
    this.off = 0; this.wt = null; this.hideAll(); this.cue = 0; this.stem = -1; this.lastT = 0;
    this.alone = typeof L.after === 'function'; this.noShip = this.alone; this.fade = this.alone ? 1 : 0;
    this.heel = 0; this.yawS = null;
  },
  end(L) { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  // her place, s along her way (before it: still in the wall, coming out; past it: lying where she came to rest)
  along(s, o) {
    const W = this.way;
    if (s <= 0) { bez(0, o); const n = Math.hypot(o.du, o.dout); o.u += o.du / n * s; o.o += o.dout / n * s; return o; }
    if (s >= W.total) return bez(1, o);
    let lo = 0, hi = W.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (W.len[m] <= s) lo = m; else hi = m; }
    return bez(W.q[lo] + (W.q[hi] - W.q[lo]) * (s - W.len[lo]) / Math.max(1e-6, W.len[hi] - W.len[lo]), o);
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }      // (not built yet: the picture still; his time starts when it is)
    const st = L.t - (this.off || 0);
    if (showing) this.lastT = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastT || 0), calm = L.calm, u = this.u, S = this.s, su = this.su, W = this.way;
    // ---- she may be out in the building: then the sea comes out without her (and if she got out while it played, she goes)
    if (this.noShip && !this.alone) this.fade = Math.min(1, (this.fade || 0) + dt / 0.8);
    const shipOn = this.fade < 1;
    // ---- the sea: out from under the window; taken back at the end
    const spread = (showing || ret ? ease.out(ramp(t, 0.0, 1.9)) : 0) * (ret ? 1 - ease.inOut(ramp(r, 1.1, 2.55)) : 1);
    u.uSpread.value = spread; this.sea.visible = spread > 0.002;
    // ("Reduce motion" eases in and out (cm), so switching it mid-show moves nothing at once: the water's own time runs on
    // from where it is, at half speed; posed, it is worked out from t)
    const cmTo = calm ? 1 : 0; this.cm = dt > 0 && this.cm != null ? this.cm + (cmTo - this.cm) * Math.min(1, dt * 2) : cmTo;
    const cm = this.cm, wrate = t < T_DIE ? 1 : 0.35 + 0.65 * (1 - sm((t - T_DIE) / 3));
    if (dt > 0 && this.wt != null) this.wt += dt * wrate * (1 - 0.5 * cm);
    else this.wt = (1 - 0.5 * cm) * (t < T_DIE ? t : T_DIE + (t - T_DIE) * (0.35 + 0.65 * (1 - sm((t - T_DIE) / 3))));
    u.uT.value = this.wt;
    // the breeze on it, ruffling it; then the calm, out from under the window over the whole of it
    u.uRuff.value = 0.85 * (1 - ramp(t, T_DIE + 2.6, T_DIE + 4.2));
    u.uFront.value = t < T_DIE ? -1 : (t - T_DIE) * CALM_V; u.uPaw.value = ramp(t, T_DIE, T_DIE + 0.3);
    const reach = T_DIE + 0.35 + Math.hypot(WAY[3][0] - SRC[0], WAY[3][1] - SRC[1]) / CALM_V;      // (about when the calm is at her)
    const air = 1 - ramp(t, reach - 0.4, reach + 0.6);
    // ---- her place: out from under the frame, round, slowing; at rest; easing on a little further as she goes back in
    let sNow = wayAt(t, W.total), v = speedAt(t, W.total);
    if (ret) { const k = Math.min(r, 1.6); sNow += v * (k - k * k / 3.2); v *= 1 - sm(r / 1.6); }
    const o = this.along(sNow, S.o), yaw = L.yawOf(o.du, o.dout);
    if (this.yawS == null || dt <= 0) this.yawS = yaw; else this.yawS += wrap(yaw - this.yawS) * Math.min(1, dt * 8);
    L.floor(o.u, o.o, S.p);
    // the air on her, in her own terms: across her (lee) and along her
    const fx = Math.sin(this.yawS), fz = Math.cos(this.yawS), rx = Math.cos(this.yawS), rz = -Math.sin(this.yawS);
    const wa = S.wind.x * fx + S.wind.y * fz, wl = S.wind.x * rx + S.wind.y * rz;
    // ---- her sails: full on the breeze; as the calm reaches her each falls in, backs a little and hangs
    const f4 = su.uFill.value;
    for (let i = 0; i < 4; i++) f4.setComponent(i, lerp(emptying(t - reach - EMPTY[i], false), emptying(t - reach - EMPTY[i], true), cm) * (i === 3 ? 0.8 : 1));
    const full = Math.max(0, (f4.x + f4.y + f4.z + f4.w) / 4);
    // (hanging in the calm, the cloth stirs now and then as she rocks)
    const slat = (1 - cm) * (1 - Math.min(1, full)) * 0.45 * sm(t - reach - 0.6) * (0.6 + 0.4 * Math.sin(t * 0.7));
    su.uSh.value.set(BRACE, t * 0.32, slat, wl * Math.min(1, full));
    { const n = Math.hypot(wl, wa) || 1; su.uPen.value.set(wl / n, wa / n, Math.max(0, air), 0); }
    // she leans away from the air while it fills her; on the calm she stands up and only rocks a little
    const heelTo = -0.1 * wl * Math.min(1, full) * (1 - 0.4 * cm);
    this.heel = dt > 0 && Number.isFinite(this.heel) ? this.heel + (heelTo - this.heel) * Math.min(1, dt * 1.8) : heelTo;
    const rest = sm((t - reach) / 2), rock = (1 - cm) * 0.014 * Math.sin(t * 1.1) * rest, pitch = (1 - cm) * 0.006 * Math.sin(t * 0.8 + 1) * rest - 0.025 * sm(v / 0.2);
    // coming out of the paint (and the wall), and going back into it
    const gone = Math.max(1 - ease.out(ramp(t, 0.0, 0.6)), ret ? sm((r - 0.7) / 1.6) : 0, sm(this.fade || 0));
    this.gone.value = gone;
    this.ship.visible = shipOn && gone < 0.995 && (showing || ret);
    this.ship.position.set(S.p.x, L.y + 0.016 + (1 - cm) * 0.0025 * Math.sin(t * 1.3) * rest, S.p.z);
    this.ship.quaternion.setFromEuler(S.e.set(pitch, this.yawS, this.heel + rock, 'YXZ'));
    // ---- the water round her: her reflection, where she sits, her bow wave and her wake (back along her way)
    u.uShip.value.set(S.p.x, S.p.z, this.yawS, this.ship.visible ? (1 - gone) : 0);
    u.uWakeK.value = this.ship.visible ? sm((v - 0.02) / 0.12) * (1 - gone) : 0;
    const wk = u.uWake.value;
    for (let i = 0; i < 8; i++) { this.along(sNow - 0.22 * S_SHIP - i * 0.085, S.w); L.floor(S.w.u, S.w.o, S.a); wk[i].set(S.a.x, S.a.z); }
    // ---- sound, and the one line
    if (showing && !L.quiet) this.sound(L, t, calm, reach, v);
    if (showing && !TOLD && !L.quiet && shipOn && t > reach) { TOLD = true; L.k.say('The sea goes still.', 0, 3.5); }
  },

  // The sounds of it: the air and the water at her stem while she sails; the air going; each sail falling in (a soft
  // flap of cloth); then the calm: a creak of a yard, and the water lapping. (Each sound once, at its time: a cue is
  // a bit in this.cue, and the water at her stem a count of how many it has made.)
  due(bit, when, t) { if (t < when || (this.cue & bit)) return false; this.cue |= bit; return t - when < 0.5; },
  sound(L, t, calm, reach, v) {
    const vo = L.voice(), k = calm ? 0.5 : 1, shipOn = !this.noShip;
    if (this.due(1, 0.2, t)) { noise(vo, 0, { d: 4.6, vol: 0.011 * k, lp: 800, attack: 0.9 }); noise(vo, 0.3, { d: 4.0, vol: 0.006 * k, hp: 1400, lp: 3400, attack: 0.9 }); }
    if (shipOn && t < reach + 1) { const n = Math.floor(t / 0.85); if (n > this.stem && v > 0.04) { this.stem = n; noise(vo, 0, { d: 0.45, vol: 0.007 * k * sm(v / 0.15), hp: 900, lp: 2600, attack: 0.1 }); } }
    if (shipOn) for (let i = 0; i < 4; i++) if (this.due(2 << i, reach + EMPTY[i] + 0.12, t)) { noise(vo, 0, { d: 0.12, vol: (calm ? 0.006 : 0.014) * (i === 3 ? 0.6 : 1), lp: 700, attack: calm ? 0.04 : 0.01 }); if (!calm) noise(vo, 0.16, { d: 0.1, vol: 0.008, lp: 700, attack: 0.01 }); }
    if (shipOn && this.due(64, reach + 2.0, t)) { vo.note(185, 0.4, { type: 'triangle', vol: 0.005 * k, to: 168, attack: 0.08 }); vo.note(207, 0.3, { at: 0.6, type: 'triangle', vol: 0.0035 * k, to: 190, attack: 0.08 }); }
    if (this.due(128, reach + 1.2, t)) { noise(vo, 0, { d: 1.3, vol: 0.008 * k, lp: 520, attack: 0.35 }); noise(vo, 1.6, { d: 1.2, vol: 0.006 * k, lp: 480, attack: 0.35 }); }
  },
});
