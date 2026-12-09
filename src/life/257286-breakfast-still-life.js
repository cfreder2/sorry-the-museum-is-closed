// Willem Claesz. Heda, Breakfast Still Life (1647), Gallery 212. The word: window.
//
// A breakfast left on a table: oysters opened on pewter plates, pepper in a twist of printed paper, a knife with an
// ivory handle, a standing salt, a glass ewer and a tall flute, a roemer of white wine in a gilt holder, and a pewter
// jug and a silver cup lying over on their sides; a white cloth pulled back into a heap and down over the edge. The
// museum's note says it "may look like a snapshot of an abandoned meal, but the scene is carefully arranged", in "a
// limited palette of neutral colors", and points to "the window reflected on the pitcher's surface". That window is
// the whole light of the picture. It is never seen, only given back: a small cross of light in the jug's belly, on the
// salt, in the glass, along the rims. This is a morning picture made of nothing but that light on grey things.
//
// Look at it and his table comes out of the wall under the picture, 2.3 times the size he painted it (which was the size
// of life), in the dusk of a shuttered room: the window's two leaded upper lights are open, the shutters on the two
// below are shut, and the table is grey on grey, a faint lattice of the upper lights on the wall under the picture. A
// bar is lifted. A crack of light comes past the edge of the left shutter and lies across the board, the jug and the
// floor. Then the window itself comes in, seen in its own light: the left shutter swings in, and the shape of its light
// and the shadow of its cross-bar widen over the board, the salt and the jug, and the roemer's wine kindles;
// the right shutter swings in, and the second light's shape sweeps over the heap of linen and out across the floor in
// front of the table, so that the whole window and its cross lie on the floor, warm, softer at its edges the further
// the light has come (the leads of its small quarries show only faintly, on the wall). Then the window is whole
// in the jug's belly too, and shines a moment. A blackbird is heard outside, and sparrows. Then it is his picture, and
// holds; a cloud goes over now and then and the light eases and comes back.
//
// When you stop looking it stays out while the toy is near. The two things that lie on their sides are the toy's to
// rock: jostle the table and the jug rocks in its arc about its foot, the cup in its own, quicker, the window sliding
// over them as they go, and the wine shivers in the roemer; then they settle where he laid them. Nothing can roll off
// or knock into anything (at the ends of their swings, the nearest anything comes to anything else is 1.6 cm). Drive
// off, or leave it half a minute, and the shutters close, the light goes, and the table goes back into the wall.
//
// It is his paint, not a set. The linen is pulled back into a heap on the board and falls in one big uneven mass under
// the jug and the roemer, the dark front of the table showing beside it; elsewhere only its edge turns down. It is a
// few large planes, light ones of silver grey and cream, soft warm ones in shade, turning softly into each other; only
// the two sharpest folds, under the jug and the roemer, come to a thin dark crease, which curves as the cloth falls. The table has his turned and carved legs, and the board's edge takes the light in a
// few broken strokes.
//
// Nothing here has the room's light on it: his light, from a window at the upper left, is in the paint (one smooth
// mesh, painted in its shader, as the other still lifes here are: src/life/198905-ostrich-egg-cup.js). Pewter and
// silver give back his room (the olive grey of his wall, a dark band where the table's far side would be, the pale
// linen below), a mid warm grey darker than the linen, graded softly, with a few broken marks where the form turns away
// and a dark edge, the lights as small loaded flicks; the window in them is a soft, small, warm cross, larger in the
// jug. The window is a Dutch cross window:
// two leaded lights above, always open, two below behind the shutters. Silver is keener and darker than pewter; the
// gilt holder is chased; the glass is hardly there but at its edges and in its touch of window. And everything is
// brought to his key: each colour keeps only a little of its own hue and takes the warm brown, olive and silver grey
// of the picture for its value, so the table is in the monochrome he is known for (the wood, the gilt and the wine
// keep more of theirs, as in the picture).
//
// There is no tune: only the table out of the wall, the bar, the latch, the two shutters on their hinges and against
// the wall, and what comes in at the open window. With "Reduce motion and flashing" on, the crack comes slowly, the
// shutters open slower, the light does not breathe, the rocking is half as far, and everything is quieter; nothing
// flashes at any setting. Two draw calls: the table with all that is on it, and one soft mesh (the dusk on the
// floor, the window's light on the wall and the floor, the glass, the wine). The table is soft to the toy (eased round it, never
// stopped). Nothing stands higher than 0.93 m under a frame that begins at 1.28 m; the big Vanitas to the left hangs
// lower (its canvas from 1.13 m) and the corner is 1.16 m to the right; from the checks' nine cameras the guard has
// nothing to cut on the work (on the Vanitas it takes off a few hundred pixels of the roemer's rim, seen from the
// lowest camera at the side: the roemer stands back and to the right of where he set it, for that). The window's light
// on the wall is kept clear of every frame and label, feathered, and reaches nowhere near the Crucifixion or the Calvary.
//
// What gets out: nothing. These are a painter's props held in an arrangement, and pewter dents and glass breaks; the
// light is the room's own window, which cannot leave it.
//
// What it does not do: nothing falls, breaks or spills, and nothing is eaten or drunk; no hand opens the shutters;
// the oysters are not made to move (they are food on a plate, not creatures), and the meal is not set again or
// cleared: the table is his, as he arranged it.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { score, noise } from './stagecraft.js';

const PI = Math.PI, TAU = PI * 2;
// The table's own metres: x along the wall (to the viewer's right), y up from the floor, z out from the picture's
// plane into the room. Everything is twice the size he painted it (he painted it the size of life), and KS more again.
const KS = 1.15;                                                          // (and then all of it this much larger again, so it holds from the toy's eye)
const S = 2.0, PXM = 0.8 / 843 * S, px = x => (x - 421.5) * PXM;     // (a place across the picture, from its file's pixels)
const TH = 0.3, XL = -0.8, XR = 0.86, Z1 = 0.74, TOP = 0.045;          // the table: its top, its two ends, its front edge, the board's thickness
const LIN = -0.36;                                                        // where his linen begins on the table (to the right of it: cloth; to the left: bare wood)
const SUN = new THREE.Vector3(-0.55, 0.74, 0.39).normalize();            // the way to the window's light: upper left, in front
const WIN = new THREE.Vector3(-0.5, 0.52, 0.69).normalize();             // and to the window itself, as polished things give it back
const KEY = 0.55;                                                         // (the game's film curve lifts what the room does not light: the paint is laid that much lower)
// Where things stand on the table ([x, z]).
const CARAFE = [-0.69, 0.27], SALT = [-0.55, 0.2], FLUTE = [-0.43, 0.065], ROEMER = [-0.02, 0.29];
const JUG = { c: [-0.32, 0.3], dir: [0.72, -0.69], rb: 0.16, rf: 0.112, yb: 0.235 };      // belly centre, the way from foot to mouth, belly and foot radii, belly centre along the axis
const TAZ = { f: [-0.045, 0.105], dir: [1, -0.3], rb: 0.088, rf: 0.064, len: 0.21 };
const CHARGER = [0.33, 0.31, 0.235], PLATE2 = [0.27, 0.29, 0.155], LPLATE = [-0.56, 0.7, 0.19], RPLATE = [0.19, 0.735, 0.19];
// The show, in seconds.
const T_SLIDE = 1.2, T_BAR = 1.42, T_AJAR = [1.62, 1.95], T_LEFT = [2.3, 3.45], T_RIGHT = [3.7, 4.75];
let TOLD = false;
const SOFT = [[-0.5, 0.36, 0.42], [0.05, 0.36, 0.42], [0.55, 0.36, 0.42]];      // (the table, to the toy: three rounds it is eased out of)
const sstep = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const K_WOOD = 0, K_LINEN = 1, K_PEW = 2, K_SIL = 3, K_GILT = 4, K_GREEN = 5, K_SHELL = 6, K_PAPER = 7, K_IVORY = 8, K_STEEL = 9, K_SALT = 10, K_HOLLOW = 11;
const M_STILL = 0, M_JUG = 1, M_TAZ = 2, M_WINE = 3;
const P_WALL = 0, P_FLOOR = 1, P_GLASS = 2, P_WINE = 3;

// ---------------------------------------------------------------- geometry
// A smooth surface from a rule: f(u, v, o) sets o.p (a point), and may set o.c (its colour) and o.t (where on its part
// it lies; u, v if it does not), for u, v in 0..1. Its normals are taken from the rule (du x dv: the side its corners
// wind to, so a face's front is the side its normal points to). Every vertex says what it is (aK: kind, what moves it,
// which part of the kind).
const _o = { p: new THREE.Vector3(), c: new THREE.Color(), t: new THREE.Vector2() }, _q = [0, 1, 2, 3].map(() => new THREE.Vector3()), _n = new THREE.Vector3(), WHITE = new THREE.Color(1, 1, 1);
function surf(nu, nv, f, kind = 0, move = 0, sub = 0, col = null) {
  const W = nv + 1, n = (nu + 1) * W, e = 2e-3;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cl = new Float32Array(n * 3), uv = new Float32Array(n * 2), ak = new Float32Array(n * 3);
  const at = (u, v, into) => { f(u, v, _o); return into.copy(_o.p); };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, k = i * W + j;
    _o.t.set(u, v); _o.c.copy(col || WHITE); f(u, v, _o);
    pos[k * 3] = _o.p.x; pos[k * 3 + 1] = _o.p.y; pos[k * 3 + 2] = _o.p.z; cl[k * 3] = _o.c.r; cl[k * 3 + 1] = _o.c.g; cl[k * 3 + 2] = _o.c.b; uv[k * 2] = _o.t.x; uv[k * 2 + 1] = _o.t.y;
    ak[k * 3] = kind; ak[k * 3 + 1] = move; ak[k * 3 + 2] = sub;
    const uu = Math.min(1 - e, Math.max(e, u)), vv = Math.min(1 - e, Math.max(e, v));
    at(uu + e, vv, _q[0]).sub(at(uu - e, vv, _q[1])); at(uu, vv + e, _q[2]).sub(at(uu, vv - e, _q[3]));
    _n.crossVectors(_q[0], _q[2]); if (_n.lengthSq() < 1e-24) _n.set(0, 1, 0); else _n.normalize();
    nor[k * 3] = _n.x; nor[k * 3 + 1] = _n.y; nor[k * 3 + 2] = _n.z;
  }
  const idx = new Uint16Array(nu * nv * 6); let w = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = (i + 1) * W + j, c = (i + 1) * W + j + 1, d = i * W + j + 1; idx[w++] = a; idx[w++] = b; idx[w++] = d; idx[w++] = b; idx[w++] = c; idx[w++] = d; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aK', new THREE.BufferAttribute(ak, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
// Many of them as one.
function merge(list) {
  let n = 0, m = 0; for (const g of list) { n += g.attributes.position.count; m += g.index.count; }
  const out = new THREE.BufferGeometry();
  for (const [name, k] of [['position', 3], ['normal', 3], ['color', 3], ['aUv', 2], ['aK', 3]]) { const a = new Float32Array(n * k); let o = 0; for (const g of list) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(a, k)); }
  const idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let o = 0, base = 0;
  for (const g of list) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[o++] = a[i] + base; base += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Turned to lie along n: its own y to n, so that a thing turned on a lathe lies along it.
function facing(n, x, y, z, twist = 0) {
  const Y = n.clone().normalize(), X = new THREE.Vector3().crossVectors(V3(0, 1, 0), Y); if (X.lengthSq() < 1e-8) X.set(1, 0, 0); X.normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y), m = new THREE.Matrix4().makeBasis(X, Y, Z);
  if (twist) m.multiply(new THREE.Matrix4().makeRotationY(twist));
  return m.setPosition(x, y, z);
}
// Turned on a lathe: a profile [[r, y], ...] round the y axis, eased through its points. aUv: how far round (0 at the
// front), how far along the profile. wave(ph, v) shapes it round (lobes, flats); paint(v, ph, o) may set o.c, o.t.
function turned(pts, seg, rings, kind, sub, col, { wave = null, paint = null, move = M_STILL, ease: cr = 'centripetal' } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, cr), q = new THREE.Vector3();
  return surf(seg, rings, (u, v, o) => { curve.getPoint(v, q); const ph = u * TAU, r = Math.max(1e-4, q.x) * (wave ? wave(ph, v) : 1); o.p.set(r * Math.sin(ph), q.y, r * Math.cos(ph)); if (paint) paint(v, ph, o); }, kind, move, sub, col);
}
// A rod along a path, [across, through] thick, tapering if r is a rule of v.
function rod(pts, r, nu, nv, kind, sub, col, { ref = V3(0, 0, 1), move = M_STILL } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const T = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), c = new THREE.Vector3();
  return surf(nu, nv, (u, v, o) => {
    curve.getPoint(v, c); curve.getTangent(v, T); n1.crossVectors(ref, T); if (n1.lengthSq() < 1e-8) n1.set(1, 0, 0); n1.normalize(); n2.crossVectors(T, n1);
    const a = u * TAU, rr = typeof r === 'function' ? r(v) : r;
    o.p.copy(c).addScaledVector(n1, rr[0] * Math.cos(a)).addScaledVector(n2, rr[1] * Math.sin(a));
  }, kind, move, sub, col);
}
// A box, w along x, h up, d deep, about its middle.
function slab(w, h, d, kind, sub, col, move = M_STILL) {
  const f = (a, b, c) => surf(1, 1, (u, v, o) => o.p.copy(a).addScaledVector(b, u).addScaledVector(c, v), kind, move, sub, col);
  const x = w / 2, y = h / 2, z = d / 2;
  return [f(V3(-x, -y, z), V3(w, 0, 0), V3(0, h, 0)), f(V3(x, -y, -z), V3(-w, 0, 0), V3(0, h, 0)), f(V3(-x, y, z), V3(w, 0, 0), V3(0, 0, -d)), f(V3(-x, -y, -z), V3(w, 0, 0), V3(0, 0, d)), f(V3(x, -y, z), V3(0, 0, -d), V3(0, h, 0)), f(V3(-x, -y, -z), V3(0, 0, d), V3(0, h, 0))];
}
// A plate, turned: its well, the rise, the broad rim, the edge, and its underside; r its radius. The top is at y = 0.021 r/0.2.
function plate(r, kind, sub, col) {
  const k = r / 0.2;
  return turned([[0.0005, 0.004 * k], [r * 0.5, 0.004 * k], [r * 0.58, 0.007 * k], [r * 0.64, 0.016 * k], [r * 0.7, 0.019 * k], [r * 0.95, 0.021 * k], [r * 1.0, 0.0205 * k], [r * 1.006, 0.017 * k], [r * 0.99, 0.014 * k], [r * 0.7, 0.012 * k], [r * 0.62, 0.006 * k], [r * 0.55, 0.0], [0.0005, 0.0]], 44, 26, kind, sub, col);
}
// An oyster's half shell, cupped, its hinge to -x: o.t carries (across the shell, out from its middle). The face that
// looks up (the hollow) is its front. len and wid its size, dep how deep, seed its own frills.
function oyster(len, wid, dep, seed, sub, col) {
  const outline = (ph, v, p) => {
    const cph = Math.cos(ph), sph = Math.sin(ph), hinge = Math.pow(Math.max(0, -cph), 3);
    const r = 1 - 0.34 * hinge + 0.07 * Math.sin(2 * ph + seed * 1.7) + 0.04 * Math.sin(7 * ph + 2 * seed) + 0.022 * Math.sin(13 * ph + seed * 3) + 0.012 * Math.sin(29 * ph + seed);
    const vv = Math.pow(v, 0.85);
    return p.set(len / 2 * r * vv * cph, -dep * (1 - Math.pow(v, 1.7)) + 0.0025 * Math.sin(13 * ph + seed) * Math.pow(v, 4) + 0.004 * v * v * cph, wid / 2 * r * vv * sph);
  };
  // (the shell's thick edge, rough, round the hollow: what tells an oyster from a dish)
  const ring = [], q = new THREE.Vector3(); for (let i = 0; i <= 40; i++) { outline(i / 40 * TAU, 1, q); ring.push([q.x * 1.0, q.y - 0.001, q.z * 1.0]); }
  const lip = rod(ring, v => { const r = (0.003 + 0.0012 * Math.sin(v * 50 + seed)) * len / 0.19; return [r, r * 0.7]; }, 5, 40, K_SHELL, 3, col, { ref: V3(0, 1, 0) });
  if (sub === 2) return surf(28, 7, (u, v, o) => { outline(u * TAU, v, o.p); o.t.set(u, v); }, K_SHELL, M_STILL, sub, col);
  return [surf(28, 7, (u, v, o) => { outline(u * TAU, v, o.p); o.t.set(u, v); }, K_SHELL, M_STILL, sub, col), lip];
}

const NOISE = /* glsl */`
float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mH(i), mH(i + vec2(1.0, 0.0)), f.x), mix(mH(i + vec2(0.0, 1.0)), mH(i + vec2(1.0, 1.0)), f.x), f.y); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }`;
const f3 = x => x.toFixed(3), v2 = (x, y) => `vec2(${x.toFixed(4)}, ${y.toFixed(4)})`, v3g = v => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;

// The light, shared by both materials. uOpen: (left leaf, right leaf, the crack); uBand.w: how bright the day is. The
// window is a cross window, as Dutch rooms had: two leaded lights above, always open, and two below behind shutters.
// Its light is the window itself, laid on whatever it falls on: every point is taken back along the light into the
// window's own measure (a across, b up), and lit if it sees the sky through an open pane. So its shape lies on the
// board, the cloth, the floor in front and the wall under the picture, with the shadows of its cross-bars, and each
// shutter's edge sweeps over them as the leaf swings in.
const WU = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), WV = SUN.clone().cross(WU).normalize();
const W = { al: -0.6, ar: 1.35, am: 0.55, bar: 0.02, b0: -0.8, bt: 0.36, bh: 0.02, b1: 0.7, s: 0.022 };
const LIGHT = /* glsl */`
uniform vec4 uOpen, uBand;
const vec3 SUN = ${v3g(SUN)}, WIN = ${v3g(WIN)}, WU = ${v3g(WU)}, WV = ${v3g(WV)};
// How much of the open window's light falls on p (table metres).
float litW(vec3 p, float leadK) {
  vec2 ab = vec2(dot(p, WU), dot(p, WV)); float s = ${f3(W.s)} + 0.03 * (1.0 - clamp(p.y / 0.9, 0.0, 1.0));      // (softer low down, the further it has come from the window)
  float across = smoothstep(${f3(W.al)} - s, ${f3(W.al)} + s, ab.x) * (1.0 - smoothstep(${f3(W.ar)} - s, ${f3(W.ar)} + s, ab.x)) * smoothstep(${f3(W.bar)}, ${f3(W.bar)} + s, abs(ab.x - ${f3(W.am)}));
  float lower = smoothstep(${f3(W.b0)} - s, ${f3(W.b0)} + s, ab.y) * (1.0 - smoothstep(${f3(W.bt - W.bh)} - s, ${f3(W.bt - W.bh)} + s, ab.y));
  float upper = smoothstep(${f3(W.bt + W.bh)} - s, ${f3(W.bt + W.bh)} + s, ab.y) * (1.0 - smoothstep(${f3(W.b1)} - s, ${f3(W.b1)} + s, ab.y));
  // (each lower light uncovered from the mullion outward as its leaf swings in; the crack first, beside the bar)
  float lo = ${f3(W.am - W.bar)} - 0.03 * uOpen.z - ${f3(W.am - W.bar - W.al)} * uOpen.x, hi = ${f3(W.am + W.bar)} + ${f3(W.ar - W.am - W.bar)} * uOpen.y;
  float open = max(smoothstep(lo - s, lo + s, ab.x) * (1.0 - smoothstep(${f3(W.am)} - s, ${f3(W.am)}, ab.x)), (1.0 - smoothstep(hi - s, hi + s, ab.x)) * smoothstep(${f3(W.am)}, ${f3(W.am)} + s, ab.x) * step(0.001, uOpen.y));
  // (the leads of the small quarries show only faintly, and only where asked: on the wall under the picture)
  vec2 q = abs(fract(ab * vec2(5.2, 6.0)) - 0.5);
  float lead = 1.0 - leadK * (1.0 - smoothstep(0.0, 0.06, 0.5 - max(q.x, q.y)));
  return across * lead * (lower * open + 0.36 * upper) * uBand.w;
}
float lit(vec3 p) { return litW(p, 0.0); }
// The window as a polished thing gives it back along r (soft: how blurred the thing leaves it): its two upper lights
// always, leaded, a little dim; its two lower lights as far as the shutters are open; the cross between them dark.
float window(vec3 r, float soft, float sc) {
  vec3 Wu = normalize(cross(vec3(0.0, 1.0, 0.0), WIN)), Wv = cross(WIN, Wu); float rw = dot(r, WIN); if (rw <= 0.0) return 0.0;
  vec2 ab = vec2(dot(r, Wu), dot(r, Wv)) / rw;
  float wa = 0.3 * sc, wb = 0.42 * sc, tr = 0.12 * sc;                // half its width, half its height, where the transom is
  float inside = (1.0 - smoothstep(wa - soft, wa + soft, abs(ab.x))) * (1.0 - smoothstep(wb - soft, wb + soft, abs(ab.y)));
  float cross = smoothstep(0.012 * sc, 0.024 * sc + soft, abs(ab.x)) * smoothstep(0.012 * sc, 0.024 * sc + soft, abs(ab.y - tr));
  float upper = smoothstep(tr - soft, tr + soft, ab.y) * (0.5 + 0.08 * smoothstep(0.35, 0.6, abs(fract(ab.x * 9.0 + ab.y * 6.0) - 0.5) * 2.0));
  float lo = -wa * uOpen.x - 0.014 * sc * uOpen.z, hi = wa * uOpen.y + 0.014 * sc * uOpen.z;
  float lower = (1.0 - smoothstep(tr - soft, tr + soft, ab.y)) * smoothstep(lo - soft - 0.003, lo + soft + 0.003, ab.x) * (1.0 - smoothstep(hi - soft - 0.003, hi + soft + 0.003, ab.x));
  return inside * cross * (upper + lower);
}`;
// His key: the monochrome of the picture. A colour is brought to his ramp for its value (warm brown in the darks,
// olive in the middle, a silver grey in the lights) and keeps only so much of its own hue.
const HISKEY = C => /* glsl */`
vec3 hisKey(vec3 c, float keep) {
  float l = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1.0e-4);
  vec3 h = mix(${C('#3d2f1e', 0)}, ${C('#6b6450', 0)}, smoothstep(0.008, 0.1, l));
  h = mix(h, ${C('#aeaa98', 0)}, smoothstep(0.1, 0.45, l));
  h = mix(h, ${C('#e6e4dc', 0)}, smoothstep(0.45, 0.85, l));
  h *= l / max(dot(h, vec3(0.2126, 0.7152, 0.0722)), 1.0e-4);
  return mix(h, c, keep);
}`;

lifeFor(257286, {
  title: /^Breakfast Still Life/,
  word: 'window',
  stage: { out: 1.4, half: 1.0, cam: { dist: 1.75, side: -0.14, height: 0.66, fov: 56, lookU: -0.02, lookOut: 0.42, lookH: 1.02, floorOut: 0.9 } },
  wake: 2, ret: 2.2,
  linger: { near: 3.5, max: 30 },

  build(L) {
    const P = L.pal, col = (h, a = 0.05) => P.near(h, a), C = (h, a) => { const c = col(h, a); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    const V = this.V = { v: new THREE.Vector3(), w: new THREE.Vector3(), q: new THREE.Quaternion(), m: new THREE.Matrix4(), m2: new THREE.Matrix4() };
    this.B = new THREE.Matrix4().makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.floor(0, 0)).multiply(new THREE.Matrix4().makeScale(KS, KS, KS));
    this.Binv = this.B.clone().invert();
    const wall = this.wall = L.wall / KS, Z0 = -wall + 0.004;
    const parts = [], glass = [], add = (g, m) => { for (const q of [].concat(g)) { if (m) q.applyMatrix4(m); parts.push(q); } }, addG = (g, m) => { for (const q of [].concat(g)) { if (m) q.applyMatrix4(m); glass.push(q); } };
    const PEW = col('#8c897c', 0.1), SIL = col('#8e8d86', 0), GILT = col('#8f7444', 0.15), WOOD = col('#4a321e', 0.3), LINEN = col('#d8d2c2', 0.02);
    const shadows = [];      // what stands on the table: [x, z, how wide, how long its shadow lies, how dark]

    // ------------------------------------------------------------ the table: its board, its frieze, its legs
    {
      const W = XR - XL, D = Z1 - Z0;
      add(slab(W, TOP, D, K_WOOD, 0, WOOD), at((XL + XR) / 2, TH - TOP / 2, (Z0 + Z1) / 2));
      // (the moulded edge of the board, along the front and the left end, where the wood shows)
      add(rod([[XL - 0.004, TH - TOP * 0.55, Z0 + 0.01], [XL - 0.004, TH - TOP * 0.55, Z1 + 0.004]], [0.01, 0.017], 6, 2, K_WOOD, 1, WOOD, { ref: V3(0, 1, 0) }));
      add(rod([[XL - 0.004, TH - TOP * 0.55, Z1 + 0.004], [LIN + 0.2, TH - TOP * 0.55, Z1 + 0.004]], [0.017, 0.01], 6, 2, K_WOOD, 1, WOOD, { ref: V3(1, 0, 0) }));
      // the frieze under the board, set back a little, and the front left leg, square and fluted, as his is
      const FR = 0.1, fy = TH - TOP - FR / 2, LW = 0.13;
      add(slab(W - 0.12, FR, 0.03, K_WOOD, 2, col('#4a2e19', 0.3)), at((XL + XR) / 2 + 0.01, fy, Z1 - 0.05));
      add(slab(0.03, FR, D - 0.12, K_WOOD, 2, col('#4a2e19', 0.3)), at(XL + 0.05, fy, (Z0 + Z1) / 2));
      add(rod([[XL + 0.04, TH - TOP - 0.012, Z1 - 0.034], [XR - 0.06, TH - TOP - 0.012, Z1 - 0.034]], [0.012, 0.009], 6, 2, K_WOOD, 1, WOOD, { ref: V3(1, 0, 0) }));      // (a moulding under the board)
      const legH = TH - TOP;
      // (turned and carved, a bulb and its rings, as his is; the two at the right show under the shorter hang)
      const leg = [[0.0005, 0.0], [0.05, 0.0], [0.052, 0.022], [0.04, 0.03], [0.026, 0.045], [0.03, 0.06], [0.05, 0.08], [0.062, 0.11], [0.058, 0.14], [0.04, 0.162], [0.026, 0.172], [0.032, 0.18], [0.04, 0.186], [0.03, 0.192], [0.045, 0.2], [0.045, legH - 0.012], [0.0005, legH]];
      for (const [x, z] of [[XL + 0.075, Z1 - 0.08], [XL + 0.075, Z0 + 0.08], [XR - 0.075, Z1 - 0.08], [XR - 0.075, Z0 + 0.08]]) add(turned(leg, 24, 34, K_WOOD, 3, WOOD, { ease: 'catmullrom' }), at(x, 0, z));
    }

    // ------------------------------------------------------------ his linen: laid over the right of the table, pulled into a heap under the jug, and down over the front
    {
      // the cloth on the board: gathered from under the jug's belly into two long folds that run down to the edge and
      // over it, as if it had been pulled
      const segd = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return [Math.hypot(x - ax - dx * t, z - az - dz * t), t]; };
      const heap = (x, z) => {
        const [d1, t1] = segd(x, z, -0.42, 0.44, -0.2, Z1 + 0.02), [d2, t2] = segd(x, z, -0.28, 0.5, -0.06, Z1 + 0.02), [d3] = segd(x, z, -0.46, 0.5, -0.36, Z1);
        return 0.05 * Math.exp(-Math.pow(d1 / 0.06, 2)) * sstep(0, 0.25, t1) + 0.03 * Math.exp(-Math.pow(d2 / 0.05, 2)) * sstep(0, 0.3, t2) + 0.016 * Math.exp(-Math.pow(d3 / 0.04, 2));
      };
      this.heap = heap;
      const edge = z => LIN + 0.035 * Math.sin(z * 8.0 + 1.3) + 0.08 * sstep(0.42, Z1, z) - 0.04 * sstep(0.3, 0.0, z);      // (its left edge, wandering)
      add(surf(70, 44, (u, v, o) => {
        const z = lerp(Z0, Z1, v), x0 = edge(z), x = lerp(x0, XR, Math.pow(u, 1.25));
        const e = x - x0; o.p.set(x, TH + 0.002 + heap(x, z) + 0.009 * sstep(0.0, 0.03, e) * sstep(0.07, 0.03, e) + 0.002 * sstep(0.03, 0.08, e), z); o.t.set(x, z);
        o.c.setRGB(0.62 + 0.38 * sstep(0.0, 0.045, e), 0, 0);
      }, K_LINEN, M_STILL, 0, LINEN));
      // (its edge there, turned under: a soft roll, not a cut)
      const hemPts = []; for (let i = 0; i <= 24; i++) { const z = lerp(Z0 + 0.01, Z1 - 0.004, i / 24), x = edge(z) + 0.012; hemPts.push([x, TH + 0.006 + heap(x, z), z]); }
      add(rod(hemPts, [0.007, 0.0055], 8, 40, K_LINEN, 0, new THREE.Color().setRGB(0.78, 0, 0), { ref: V3(0, 1, 0) }));
      // and down the front and round the right end: long folds, deeper as they fall; two great ones under the heap
      const HX0 = edge(Z1), RC = 0.03, front = XR - RC - HX0, side = Z1 - RC - Z0, arc = PI / 2 * RC, total = front + arc + side;
      const pt = (l, o) => {
        if (l < front) return o.set(HX0 + l, Z1, 0, 1);
        l -= front; if (l < arc) { const a = l / RC; return o.set(XR - RC + RC * Math.sin(a), Z1 - RC + RC * Math.cos(a), Math.sin(a), Math.cos(a)); }
        l -= arc; return o.set(XR, Z1 - RC - l, 1, 0);
      };
      const e4 = new THREE.Vector4(), h0 = -0.2 - HX0, h1 = -0.06 - HX0;
      const tri = x => 1 - 2 * Math.abs(x - Math.floor(x) - 0.5);      // (a crease: straight up to the ridge and straight down: flat planes between)
      // (the folds are round, the cloth turning softly from one plane to the next; only two of them, under the jug and the
      // roemer, come to a sharp crease; the same phase draws those two creases in the paint, curving as the cloth falls)
      const fph = (l, w) => l * 2.2 + 0.67 + 0.08 * w + 0.05 * Math.sin(w * 3.1 + l * 4);
      const fold = (l, w = 1) => {
        const x = fph(l, w), fr = x - Math.floor(x), kv = Math.round(x), sharp = kv === 1 || kv === 2 ? 0.9 : 0.15;
        return 0.055 * (lerp(0.5 - 0.5 * Math.cos(TAU * fr), tri(x), sharp) - 0.5) + 0.01 * (0.5 - 0.5 * Math.cos(TAU * (l * 5.3 + 0.7)) - 0.5) * w;
      };
      const great = l => 0.075 * Math.max(0, 1 - Math.abs(l - h0) / 0.1) + 0.05 * Math.max(0, 1 - Math.abs(l - h1) / 0.075);
      // (where it falls: one big mass under the jug and the roemer, its sides uneven; beyond it, the edge only turned down)
      const mass = l => sstep(-0.02, 0.1, l + 0.03 * Math.sin(l * 13)) * (1 - sstep(0.5, 0.78, l + 0.05 * Math.sin(l * 7 + 1)));
      const hemY = l => lerp(TH - 0.05 - 0.012 * Math.sin(l * 9 + 0.5), 0.07 + 0.03 * Math.sin(l * 4.3 + 0.4) + 0.012 * Math.sin(l * 11 + 1), mass(l));
      add(surf(240, 22, (u, v, o) => {
        const l = u * total; pt(l, e4);
        let out, y, occ = 1;
        if (v < 0.1) { const a = v / 0.1 * PI / 2; out = 0.012 * Math.sin(a); y = TH + 0.002 - 0.012 * (1 - Math.cos(a)); }
        else {
          const w = (v - 0.1) / 0.9, m = mass(l), f = fold(l, w) * (0.25 + 0.75 * m) * (l < front ? 1 : 0.5), g = great(l) * m;
          y = lerp(TH - 0.01, hemY(l), w);
          out = 0.012 + (w * w * 0.04 + 0.03 * Math.sin(PI * w) * Math.sin(l * 3.3 + 0.5)) * m + w * f * (0.6 + 0.6 * w) + g * Math.sin(PI * Math.min(1, 0.25 + w * 1.1)) + 0.025 * sstep(0.12, 0, l) * w;
          occ = 1 - 0.3 * Math.pow(w, 0.6) * sstep(0.25, -0.9, f / 0.034 + g / 0.05);
        }
        o.p.set(e4.x + e4.z * out, y, e4.y + e4.w * out); o.t.set(l, v); o.c.setRGB(occ, 0, 0);
      }, K_LINEN, M_STILL, 1, LINEN));
      // (its left end: the edge of the cloth, a narrow strip turned back on itself as it falls)
      add(surf(6, 20, (u, v, o) => {
        const w = v, y = lerp(TH + 0.002, hemY(0) + 0.02, w), out = 0.018 + 0.03 * w * w + 0.02 * Math.sin(PI * Math.min(1, 0.25 + w * 1.1)) + 0.025 * w;
        o.p.set(HX0 + 0.004 - 0.03 * u * (0.3 + w), y, Z1 + out * (1 - 0.6 * u)); o.t.set(-0.01 * u, v); o.c.setRGB(0.8 - 0.2 * u, 0, 0);
      }, K_LINEN, M_STILL, 1, LINEN));
    }

    // ------------------------------------------------------------ the pewter plates: the charger, the plate on it, the plate at the left with its oysters, the plate jutting at the front
    const plateTop = (r) => 0.021 * r / 0.2;
    const yLin = (x, z) => TH + 0.002 + this.heap(x, z);
    {
      add(plate(CHARGER[2], K_PEW, 1, PEW), at(CHARGER[0], yLin(CHARGER[0], CHARGER[1]) + 0.001, CHARGER[1]));
      add(plate(PLATE2[2], K_PEW, 1, PEW), at(PLATE2[0], yLin(CHARGER[0], CHARGER[1]) + 0.001 + 0.013, PLATE2[1]));
      add(plate(LPLATE[2], K_PEW, 1, PEW), at(LPLATE[0], TH + 0.001, LPLATE[1]));
      add(plate(RPLATE[2], K_PEW, 1, PEW), at(RPLATE[0], yLin(RPLATE[0], RPLATE[1]) + 0.001, RPLATE[1]));
      shadows.push([CHARGER[0] + 0.06, CHARGER[1] - 0.04, 0.24, 0.06, 0.35], [LPLATE[0] + 0.03, LPLATE[1] - 0.02, 0.19, 0.04, 0.4], [RPLATE[0] + 0.03, RPLATE[1] - 0.03, 0.19, 0.04, 0.35]);
    }
    const yCh = yLin(CHARGER[0], CHARGER[1]) + 0.001 + plateTop(CHARGER[2]), yP2 = yLin(CHARGER[0], CHARGER[1]) + 0.014 + plateTop(PLATE2[2]), yL = TH + 0.001 + plateTop(LPLATE[2]), yR = yLin(RPLATE[0], RPLATE[1]) + 0.001 + plateTop(RPLATE[2]);

    // ------------------------------------------------------------ the oysters: open ones, their hollows up; others lying on their backs, rough side up
    {
      const SHC = new THREE.Color();
      const open = (x, y, z, yaw, s, seed, full = false, tilt = 0) => add(oyster(0.19 * s, 0.12 * s, 0.024 * s, seed, full ? 1 : 0, SHC.setScalar((seed % 1 + seed / 37) % 1)), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')).setPosition(x, y + 0.022 * s, z));
      const rough = (x, y, z, yaw, s, seed, tilt = 0) => add(oyster(0.2 * s, 0.125 * s, 0.028 * s, seed, 2, SHC.setScalar((seed % 1 + seed / 37) % 1)), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(PI + tilt, yaw, 0, 'YXZ')).setPosition(x, y + 0.004, z));
      // on the left plate
      open(-0.64, yL, 0.655, 0.4, 1.0, 1.0); open(-0.51, yL, 0.635, -0.5, 1.05, 2.3); open(-0.62, yL, 0.775, 2.6, 0.9, 3.1, true); open(-0.49, yL, 0.765, 2.9, 1.0, 4.4);
      rough(-0.41, yL - 0.002, 0.61, 0.3, 1.0, 5.2, 0.08);
      // loose on the board at the left, and one on the cloth by the jug's belly
      rough(-0.735, TH + 0.002, 0.6, 1.2, 0.95, 6.1);
      rough(-0.165, yLin(-0.165, 0.6) + 0.002, 0.61, -0.5, 0.85, 7.7, -0.05);
      // round the back of the charger, rough; and two open on its right
      rough(0.33, yCh - 0.004, 0.085, -0.3, 1.05, 9.1, 0.1); rough(0.45, yCh - 0.004, 0.12, 0.6, 1.0, 10.3, 0.08);
      open(0.44, yCh, 0.3, 2.0, 1.05, 11.4); open(0.4, yCh, 0.42, -2.5, 0.95, 12.6, true);
      // on the plate at the front
      open(0.09, yR, 0.69, 0.3, 1.0, 13.1); open(0.27, yR, 0.67, -0.4, 1.05, 14.9);
      for (const [x, z, r] of [[-0.64, 0.655, 0.08], [-0.51, 0.635, 0.08], [0.44, 0.3, 0.08], [0.09, 0.69, 0.08], [0.27, 0.67, 0.08]]) shadows.push([x + 0.02, z - 0.01, r, 0.05, 0.35]);
    }

    // ------------------------------------------------------------ the paper cornet (of pepper), lying on the front plate, and the knife
    {
      const a = V3(0.07, yR + 0.03, 0.8), b = V3(0.27, yR + 0.012, 0.86), dir = b.clone().sub(a), len = dir.length(); dir.normalize();
      const m = facing(dir, a.x, a.y, a.z);
      add(surf(22, 10, (u, v, o) => {
        const ph = u * TAU, r = lerp(0.034, 0.003, Math.pow(v, 0.9)) * (1 + 0.04 * Math.sin(ph * 2 + v * 6)), spiral = 0.004 * (u);
        // (the open end cut on the slant, a flap of the page standing up from it)
        const y = v * len - (v < 0.02 ? 0 : 0) + 0.018 * (1 - v) * Math.max(0, Math.cos(ph)) * sstep(0.15, 0, v);
        o.p.set((r + spiral) * Math.sin(ph), y, (r + spiral) * Math.cos(ph)); o.t.set(u, v);
      }, K_PAPER, M_STILL, 0, col('#cfc6ae')), m);
      shadows.push([0.17, 0.82, 0.03, 0.06, 0.45]);
      // the knife: its blade along the plate under the oysters, its ivory handle out over the rim and onto the cloth
      const kb = [V3(0.1, yR + 0.004, 0.62), V3(0.34, yR + 0.004, 0.61)], kh = [V3(0.36, yR + 0.008, 0.61), V3(0.6, yLin(0.6, 0.6) + 0.016, 0.62)];
      add(rod([[kb[0].x, kb[0].y, kb[0].z], [lerp(kb[0].x, kb[1].x, 0.5), kb[0].y + 0.001, lerp(kb[0].z, kb[1].z, 0.5) + 0.002], [kb[1].x, kb[1].y, kb[1].z]], v => [0.002, lerp(0.008, 0.013, sstep(0, 0.8, v))], 6, 8, K_STEEL, 0, col('#8f8e86'), { ref: V3(0, 1, 0) }));
      add(rod([[0.34, yR + 0.008, 0.61], [0.36, yR + 0.009, 0.61]], [0.016, 0.016], 10, 2, K_GILT, 0, col('#5e4a2c')));
      add(rod([[kh[0].x, kh[0].y, kh[0].z], [lerp(kh[0].x, kh[1].x, 0.5), lerp(kh[0].y, kh[1].y, 0.5) + 0.004, lerp(kh[0].z, kh[1].z, 0.5)], [kh[1].x, kh[1].y, kh[1].z]], v => { const r = 0.013 + 0.004 * sstep(0.2, 1, v); return [r, r * 0.9]; }, 12, 10, K_IVORY, 0, col('#cdbf9c')));
      shadows.push([0.47, 0.61, 0.02, 0.08, 0.4]);
    }

    // ------------------------------------------------------------ the standing salt, silver, its salt heaped in its top, three balls on scrolls above
    {
      const m = at(SALT[0], TH, SALT[1]);
      const hex = (ph, v) => 1 + 0.07 * Math.pow(Math.abs(Math.cos(ph * 3)), 3) * sstep(0.2, 0.3, v) * (1 - sstep(0.62, 0.72, v));
      add(turned([[0.0005, 0.0], [0.084, 0.0], [0.088, 0.008], [0.082, 0.018], [0.07, 0.028], [0.06, 0.05], [0.052, 0.09], [0.05, 0.14], [0.052, 0.18], [0.06, 0.215], [0.078, 0.238], [0.094, 0.252], [0.1, 0.262], [0.096, 0.27], [0.084, 0.272], [0.06, 0.264], [0.0005, 0.26]], 36, 40, K_SIL, 1, SIL, { wave: hex }), m);
      add(surf(26, 6, (u, v, o) => { const a = u * TAU, rr = 0.064 * v, n = 0.7 + 0.3 * Math.sin(a * 5 + v * 9) * Math.sin(a * 3 + 1); o.p.set(rr * Math.sin(a), 0.262 + 0.03 * (1 - v * v) * n + 0.004 * Math.sin(a * 13) * v, rr * Math.cos(a)); }, K_SALT, M_STILL, 0, col('#e4e0d4', 0)), m);
      for (let i = 0; i < 3; i++) {
        const a = 0.5 + i * TAU / 3, sx = Math.sin(a), cz = Math.cos(a);
        add(rod([[0.088 * sx, 0.268, 0.088 * cz], [0.1 * sx, 0.29, 0.1 * cz], [0.088 * sx, 0.304, 0.088 * cz], [0.078 * sx, 0.31, 0.078 * cz]], [0.005, 0.005], 6, 8, K_SIL, 0, SIL, { ref: V3(cz, 0, -sx) }), m);
        add(turned([[0.0005, -0.018], [0.013, -0.014], [0.0185, 0.0], [0.013, 0.014], [0.0005, 0.018]], 14, 8, K_SIL, 0, SIL), m.clone().multiply(at(0.078 * sx, 0.33, 0.078 * cz)));
      }
      shadows.push([SALT[0] + 0.02, SALT[1] - 0.02, 0.09, 0.2, 0.7]);
    }

    // ------------------------------------------------------------ the pewter jug, over on its side, its foot to the front and left
    {
      const prof = [[0.0005, 0.03], [0.04, 0.028], [0.075, 0.02], [JUG.rf - 0.016, 0.012], [JUG.rf - 0.01, 0.002], [JUG.rf, 0.0], [JUG.rf + 0.003, 0.006], [JUG.rf - 0.008, 0.013], [0.085, 0.03], [0.055, 0.052], [0.038, 0.07], [0.044, 0.08], [0.05, 0.092], [0.09, 0.12], [0.135, 0.16], [JUG.rb - 0.002, 0.205], [JUG.rb, JUG.yb], [0.157, 0.268], [0.135, 0.31], [0.098, 0.345], [0.07, 0.37], [0.061, 0.395], [0.062, 0.42], [0.069, 0.438], [0.071, 0.446], [0.066, 0.45]];
      // (it lies on its belly and the rim of its foot: the axis rises from the foot that much)
      let beta = 0; { let lo = 0, hi = 0.6; for (let i = 0; i < 40; i++) { beta = (lo + hi) / 2; const f = JUG.yb * Math.sin(beta) + JUG.rf * Math.cos(beta) - JUG.rb; if (f > 0) hi = beta; else lo = beta; } }
      const h = V3(JUG.dir[0], 0, JUG.dir[1]).normalize(), ax = h.clone().multiplyScalar(Math.cos(beta)).add(V3(0, Math.sin(beta), 0));
      const Cb = V3(JUG.c[0], TH + 0.002 + JUG.rb, JUG.c[1]), F = Cb.clone().addScaledVector(ax, -JUG.yb);
      const m = this.mJug = facing(ax, F.x, F.y, F.z, -1.2);
      add(turned(prof, 40, 46, K_PEW, 0, PEW, { move: M_JUG }), m);
      // the hollow of its mouth, dark, and its lid, standing open on its hinge
      add(turned([[0.066, 0.45], [0.06, 0.446], [0.05, 0.43], [0.0005, 0.42]], 30, 4, K_HOLLOW, 0, col('#2a2722'), { move: M_JUG }), m);
      const lidM = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.452, -0.068)).multiply(new THREE.Matrix4().makeRotationX(-1.75)).multiply(at(0, 0, 0.068));
      add(turned([[0.0005, 0.012], [0.03, 0.011], [0.06, 0.006], [0.073, 0.002], [0.074, -0.002], [0.06, -0.003], [0.0005, -0.002]], 30, 8, K_PEW, 0, PEW, { move: M_JUG }), lidM);
      add(turned([[0.0005, 0.0], [0.012, 0.004], [0.016, 0.014], [0.009, 0.026], [0.0005, 0.03]], 12, 6, K_PEW, 0, PEW, { move: M_JUG }), lidM.clone().multiply(at(0, 0.012, 0)));
      // its handle: a strap from the neck to the shoulder, on the side away from you
      const hp = [[0, 0.41, -0.068], [0, 0.42, -0.12], [0, 0.37, -0.175], [0, 0.3, -0.18], [0, 0.26, -0.158]];
      add(rod(hp, v => [0.016 - 0.004 * v, 0.007], 8, 16, K_PEW, 0, PEW, { ref: V3(1, 0, 0), move: M_JUG }), m);
      // where it touches the cloth (the belly) and the board (its foot): the line it rocks about
      this.jugB = V3(Cb.x, TH + 0.002, Cb.z);
      const down = V3(0, -1, 0).addScaledVector(ax, ax.y).normalize();
      this.jugF = F.clone().addScaledVector(down, JUG.rf);
      this.jugAx = ax.clone(); this.jugMouth = Cb.clone().addScaledVector(ax, 0.45 - JUG.yb);
      shadows.push([Cb.x + 0.02, Cb.z - 0.02, 0.15, 0.17, 0.8], [F.x + 0.03, F.z - 0.02, 0.09, 0.12, 0.6]);
    }

    // ------------------------------------------------------------ the silver cup, over on its side behind the roemer: its foot to the left, its bowl chased in lobes
    {
      let beta = Math.asin((TAZ.rb - TAZ.rf) / TAZ.len);
      const h = V3(TAZ.dir[0], 0, TAZ.dir[1]).normalize(), ax = h.clone().multiplyScalar(Math.cos(beta)).add(V3(0, Math.sin(beta), 0));
      const down = V3(0, -1, 0).addScaledVector(ax, ax.y).normalize();
      const F = V3(TAZ.f[0], TH + 0.002, TAZ.f[1]).addScaledVector(down, -TAZ.rf);
      const m = facing(ax, F.x, F.y, F.z, 0.3), L_ = TAZ.len;
      const lobe = (ph, v) => 1 + 0.07 * Math.pow(Math.abs(Math.cos(ph * 5)), 2) * sstep(0.55, 0.7, v) * (1 - sstep(0.9, 0.98, v));
      add(turned([[0.0005, 0.0], [TAZ.rf, 0.0], [TAZ.rf + 0.002, 0.005], [TAZ.rf - 0.006, 0.01], [0.032, 0.02], [0.016, 0.034], [0.012, 0.055], [0.019, 0.066], [0.011, 0.076], [0.014, 0.088], [0.036, 0.098], [0.056, 0.11], [0.068, 0.13], [TAZ.rb - 0.002, 0.155], [TAZ.rb, L_ - 0.004], [TAZ.rb, L_]], 36, 36, K_SIL, 2, SIL, { wave: lobe, move: M_TAZ }), m);
      add(turned([[TAZ.rb, L_], [TAZ.rb - 0.004, L_ - 0.002], [0.066, 0.15], [0.045, 0.125], [0.0005, 0.115]], 36, 8, K_SIL, 3, SIL, { move: M_TAZ }), m);
      this.tazF = F.clone().addScaledVector(down, TAZ.rf); this.tazB = F.clone().addScaledVector(ax, L_).addScaledVector(down, TAZ.rb);
      shadows.push([F.x + 0.1, F.z - 0.01, 0.07, 0.1, 0.6]);
    }

    // ------------------------------------------------------------ the roemer in its gilt holder: the openwork foot, the pierced knops, the dragons; the prunted green glass, the bowl of white wine
    {
      const m = at(ROEMER[0], TH + 0.002, ROEMER[1]);
      add(turned([[0.0005, 0.0], [0.09, 0.0], [0.093, 0.007], [0.088, 0.017], [0.078, 0.032], [0.062, 0.05], [0.042, 0.066], [0.03, 0.074], [0.026, 0.08], [0.034, 0.087], [0.046, 0.1], [0.044, 0.114], [0.03, 0.124], [0.021, 0.13], [0.031, 0.138], [0.031, 0.149], [0.02, 0.156], [0.019, 0.163], [0.03, 0.17], [0.048, 0.186], [0.052, 0.2], [0.043, 0.214], [0.03, 0.222], [0.026, 0.228], [0.036, 0.236], [0.043, 0.246], [0.045, 0.254]], 40, 60, K_GILT, 1, GILT), m);
      // the dragons, two up from the top knop to the glass, and two smaller scrolls lower down
      for (const s of [-1, 1]) {
        add(rod([[0.03 * s, 0.226, 0], [0.06 * s, 0.232, 0], [0.074 * s, 0.252, 0.004], [0.066 * s, 0.276, 0.004], [0.05 * s, 0.29, 0], [0.052 * s, 0.305, 0], [0.064 * s, 0.31, 0]], v => { const r = 0.0065 - 0.003 * v + 0.002 * Math.sin(v * 30); return [r, r]; }, 6, 22, K_GILT, 2, GILT), m);
        add(rod([[0.024 * s, 0.13, 0.002], [0.044 * s, 0.14, 0.004], [0.05 * s, 0.158, 0.004], [0.04 * s, 0.168, 0]], [0.0045, 0.0045], 6, 10, K_GILT, 2, GILT), m);
      }
      // the roemer's stem: green glass, hollow, its prunts in two rows
      add(turned([[0.038, 0.238], [0.04, 0.25], [0.04, 0.33], [0.043, 0.338]], 30, 6, K_GREEN, 0, col('#3e4a2c', 0)), m);
      for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
        const a = (i + row * 0.5) / 6 * TAU + 0.3, r = 0.04, y = 0.268 + row * 0.036;
        add(turned([[0.0005, -0.0125], [0.009, -0.009], [0.0125, 0.0], [0.009, 0.009], [0.0005, 0.0125]], 10, 6, K_GREEN, 1, col('#4a5832', 0)), m.clone().multiply(at(r * Math.sin(a), y, r * Math.cos(a))).multiply(new THREE.Matrix4().makeRotationX(PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(-a)));
      }
      // the bowl (glass) and the wine in it, in the soft draw
      const bowl = [[0.043, 0.338], [0.05, 0.35], [0.064, 0.385], [0.074, 0.42], [0.08, 0.46], [0.082, 0.5], [0.082, 0.51]];
      addG(turned(bowl, 36, 12, P_GLASS, 2, col('#a8ab8a', 0)), m);
      const WL = 0.452;
      addG(turned([[0.04, 0.342], [0.05, 0.355], [0.062, 0.385], [0.072, 0.42], [0.077, WL]], 30, 6, P_WINE, 0, col('#8a8040', 0)), m);
      addG(surf(30, 5, (u, v, o) => { const a = u * TAU, rr = 0.077 * v; o.p.set(rr * Math.sin(a), WL, rr * Math.cos(a)); }, P_WINE, M_WINE, 1, col('#8a8040', 0)), m);
      this.wine = V3(ROEMER[0], TH + 0.4, ROEMER[1]);
      shadows.push([ROEMER[0] + 0.02, ROEMER[1] - 0.02, 0.09, 0.12, 0.6], [ROEMER[0] + 0.05, ROEMER[1] - 0.04, 0.035, 0.3, 0.45]);
    }

    // ------------------------------------------------------------ the glass ewer at the back on the bare board, and the tall flute behind the jug
    {
      const m = at(CARAFE[0], TH, CARAFE[1]);
      addG(turned([[0.0005, 0.0], [0.042, 0.0], [0.052, 0.006], [0.062, 0.022], [0.069, 0.05], [0.067, 0.08], [0.052, 0.112], [0.028, 0.132], [0.018, 0.15], [0.016, 0.19], [0.02, 0.212], [0.026, 0.222]], 32, 20, P_GLASS, 0, col('#b0b4a8', 0)), m);
      addG(rod([[-0.016, 0.2, 0], [-0.045, 0.2, 0], [-0.06, 0.17, 0], [-0.058, 0.12, 0], [-0.05, 0.095, 0]], [0.0055, 0.0055], 6, 14, P_GLASS, 3, col('#b0b4a8', 0)), m);
      shadows.push([CARAFE[0] + 0.03, CARAFE[1] - 0.02, 0.06, 0.12, 0.3]);
      const f = at(FLUTE[0], TH, FLUTE[1]);
      addG(turned([[0.0005, 0.0], [0.042, 0.0], [0.044, 0.004], [0.012, 0.012], [0.007, 0.03], [0.009, 0.06], [0.012, 0.072], [0.015, 0.08], [0.022, 0.15], [0.03, 0.28], [0.037, 0.4], [0.041, 0.47]], 28, 24, P_GLASS, 1, col('#b0b4a8', 0)), f);
      shadows.push([FLUTE[0] + 0.03, FLUTE[1] - 0.02, 0.03, 0.2, 0.25]);
    }

    // ------------------------------------------------------------ his paint on them: one material, one draw call
    // (where the roemer's wine, with the window's light through it, throws its light down: on the far side of its shadow)
    const cw = this.wine.clone(), lift = (cw.y - TH) / SUN.y; this.cau = V3(cw.x - SUN.x * lift * 0.85, 0, cw.z - SUN.z * lift * 0.85);
    const u = this.u = { uWall: { value: wall }, uSlide: { value: 0 }, uClip: { value: -wall }, uJug: { value: new THREE.Matrix4() }, uTaz: { value: new THREE.Matrix4() }, uInv: { value: this.Binv }, uOpen: { value: new THREE.Vector4() }, uBand: { value: new THREE.Vector4() }, uCau: { value: new THREE.Vector4(this.cau.x, this.cau.z, 0, 0.05) }, uKin: { value: 0 }, uBeat: { value: 1 }, uRip: { value: new THREE.Vector4() } };
    const sd = new THREE.Vector2(-SUN.x, -SUN.z).normalize();
    const SHADE = /* glsl */`
float tableShade(vec2 q) {
  vec2 sd = ${v2(sd.x, sd.y)}; float s = 0.0;
${shadows.map(([x, z, r, len, k]) => `  s = max(s, ${f3(k)} * smoothstep(${f3(r * 1.25)}, ${f3(r * 0.55)}, seg(q, ${v2(x, z)}, ${v2(x, z)} + sd * ${f3(len)})));`).join('\n')}
  return s;
}`;
    const VERT = (extra = '') => [/* glsl */`#include <common>
attribute vec3 aK; attribute vec2 aUv; uniform mat4 uJug, uTaz; uniform float uSlide; uniform vec4 uRip;
varying vec3 vK, vOP, vLP, vN; varying vec2 vUv2;${extra}`, /* glsl */`vec3 transformed = vec3(position); vec3 ln = normal;
  int mv = int(aK.y + 0.5);
  if (mv == ${M_JUG}) { transformed = (uJug * vec4(position, 1.0)).xyz; ln = mat3(uJug) * normal; }
  else if (mv == ${M_TAZ}) { transformed = (uTaz * vec4(position, 1.0)).xyz; ln = mat3(uTaz) * normal; }
  else if (mv == ${M_WINE}) { vec2 d = position.xz - ${v2(ROEMER[0], ROEMER[1])}; float r = length(d); transformed.y += uRip.x * sin(r * 160.0 - uRip.y) * (0.4 + r * 12.0); }
  vK = aK; vUv2 = aUv; vOP = position; vLP = transformed; vN = ln;
  transformed.z += uSlide;`];
    const tm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    tm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      const [vc, vb] = VERT();
      sh.vertexShader = sh.vertexShader.replace('#include <common>', vc).replace('#include <begin_vertex>', vb);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform mat4 uInv; uniform float uWall, uSlide, uKin, uClip, uBeat; uniform vec4 uCau;
varying vec3 vK, vOP, vLP, vN; varying vec2 vUv2;${NOISE}${SHADE}${LIGHT}${HISKEY(C)}
vec3 worked(vec3 N, vec3 p, float h) {
  vec3 dpx = dFdx(p), dpy = dFdy(p); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
  return normalize(abs(det) * N - sign(det) * (hx * r1 + hy * r2));
}
// His room, as a polished thing gives it back along r: the olive grey of his wall above and behind, paler toward the
// window; a dark band where the far side of the table and the shade under things would be; the pale linen below.
vec3 room(vec3 r, float Ld, float dk) {
  float up = r.y, rw = max(dot(r, WIN), 0.0), amb = 0.38 + 0.62 * Ld;
  vec3 c = ${C('#8a7f66', 0.03)} * (0.62 + 0.6 * pow(rw, 1.4)) * amb * (1.0 - 0.35 * dk - 0.4 * dk * smoothstep(0.6, -0.2, dot(r, WIN)));
  c = mix(c, ${C('#2e2a22', 0)} * (0.6 + 0.4 * amb), (0.6 + 0.35 * dk) * smoothstep(0.24 + 0.2 * dk, 0.04, up) * smoothstep(-0.2, -0.02, up));
  c = mix(c, ${C('#c8c1ad', 0)} * (0.45 + 0.55 * Ld), smoothstep(-0.08, -0.34, up));
  return c;
}
// Metal as he paints it in this picture: the room in it, broken by his brush along the turn of the form (uv: where on
// the part), and his window in it (sp). keen: how sharp (pewter soft, silver keen).
void metal(vec3 base, vec3 N, vec3 Vd, float keen, float Ld, vec2 uv, float sc, float beat, out vec3 c, out vec3 sp) {
  vec3 r = reflect(-Vd, N);
  vec2 g = vec2(uv.x * 7.0, uv.y * 46.0);
  vec3 j = vec3(mN(g) - 0.5, mN(g + 17.3) - 0.5, mN(g + 41.7) - 0.5);
  vec3 rr = normalize(r + j * (0.16 - 0.08 * keen));
  float nl = dot(N, SUN);
  c = base * (0.82 + 0.28 * keen) * room(rr, Ld, smoothstep(0.5, 1.0, keen)) + base * (0.45 - 0.25 * keen) * (0.25 + 0.75 * smoothstep(-0.4, 0.9, nl)) * (0.35 + 0.65 * Ld);
  // (his tone graded softly, with only a few broken marks of the brush where the form turns away, and a dark edge)
  float turn = 1.0 - abs(dot(N, Vd)), nb = mN(vec2(uv.x * 6.0, uv.y * 40.0));
  c *= 1.0 + 0.22 * (smoothstep(0.58, 0.78, nb) - 0.8 * smoothstep(0.24, 0.06, nb)) * smoothstep(0.35, 0.75, turn);
  c *= 1.0 - 0.32 * smoothstep(0.82, 0.98, turn);
  c *= 0.96 + 0.08 * mN(vec2(uv.x * 9.0, uv.y * 60.0));
  float soft = 0.012 + 0.04 * (1.0 - keen);
  // the window, small and sharp; and beside it the lights as loaded flicks of the brush along the form
  float rw = max(dot(rr, WIN), 0.0), flick = smoothstep(0.55, 0.8, mN(vec2(uv.x * 26.0, uv.y * 7.0) + 3.0)) * smoothstep(0.86 - 0.06 * keen, 0.97, rw);
  sp = vec3(1.0, 0.9, 0.74) * (0.62 * (0.5 + 0.5 * keen) * beat * window(rr, soft + 0.012 * sc, sc) + 0.3 * flick * (0.3 + 0.7 * Ld));
}`)
        .replace('#include <opaque_fragment>', `{
  if (vLP.z + uSlide < uClip) discard;
  int kind = int(vK.x + 0.5), sub = int(vK.z + 0.5);
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 eye = (uInv * vec4(cameraPosition, 1.0)).xyz - vec3(0.0, 0.0, uSlide), Vd = normalize(eye - vLP), R = reflect(-Vd, N);
  float nl = dot(N, SUN), rw = max(dot(R, WIN), 0.0), Ld = lit(vLP);
  float amb = 0.3;                                                 // (the upper lights are always open: never dark, only dim)
  vec3 base = diffuseColor.rgb, c = vec3(0.0), sp = vec3(0.0), add = vec3(0.0);
  float shade = 0.0;
  if (kind == ${K_WOOD}) {
    // oak, brown, its grain along the board; the top lit, the frieze and the legs in shade
    float grain = mN(vec2(vOP.x * 5.0, vOP.z * 90.0 + vOP.y * 90.0)) * 0.6 + 0.4 * mN(vec2(vOP.x * 40.0, vOP.z * 300.0 + vOP.y * 300.0));
    if (sub == 2) grain = mN(vec2(vOP.x * 60.0 + vOP.z * 60.0, vOP.y * 8.0));
    if (sub == 3) { float fl = abs(cos(vUv2.x * 6.2832 * 8.0)); N = worked(N, vLP, 0.003 * fl * smoothstep(0.2, 0.3, vUv2.y) * smoothstep(0.62, 0.5, vUv2.y)); nl = dot(N, SUN); base *= 0.8 + 0.3 * fl; grain = mN(vec2(vUv2.x * 30.0, vUv2.y * 8.0)); }
    float tone = smoothstep(-0.35, 0.95, nl);
    c = base * (0.75 + 0.5 * grain);
    if (N.y > 0.8) shade = tableShade(vLP.xz);
    c *= (amb * (0.4 + 0.4 * tone) + Ld * (0.2 + 1.05 * tone) * (1.0 - 0.85 * shade));
    sp = vec3(1.0, 0.92, 0.8) * 0.18 * pow(max(dot(N, normalize(SUN + Vd)), 0.0), 18.0) * Ld;
    // (the board's edge: the light caught in a few broken strokes)
    if (sub == 1) sp += ${C('#d8b884', 0)} * 0.55 * smoothstep(0.35, 0.8, dot(N, SUN)) * smoothstep(0.45, 0.65, mN(vec2(vLP.x * 22.0 + vLP.z * 22.0, 1.0))) * Ld;
  } else if (kind == ${K_LINEN}) {
    // his linen: a few large crumpled planes, the light ones silver grey and cream, the shade soft and warm, with a few
    // long, thin, dark creases between them; never white (r: how deep in its fold; g: a crease drawn in already)
    float occ = base.r, tone = dot(N, SUN);
    if (sub == 0) shade = tableShade(vLP.xz);
    tone = mix(tone * 0.45 - 0.3, tone, Ld) - 0.7 * shade * Ld - 0.35 * (1.0 - occ);
    if (sub == 1) tone -= 0.18 * smoothstep(0.4, 1.0, vUv2.y) + 0.15 * smoothstep(0.6, 1.0, vOP.x);      // (lost into the shade as it falls, and to the right)
    float nb = mN(sub == 0 ? vLP.xz * vec2(6.0, 14.0) : vec2(vUv2.x * 12.0, vUv2.y * 1.5));
    float x = tone + 0.08 * (nb - 0.5);
    vec3 cc = mix(${C('#6c6152', 0)}, ${C('#8f8878', 0)}, smoothstep(-0.15, 0.15, x));
    cc = mix(cc, ${C('#aaa391', 0)}, smoothstep(0.32, 0.55, x));
    cc = mix(cc, ${C('#bdb6a1', 0)}, smoothstep(0.72, 0.92, x));
    float cr = base.g;
    if (sub == 1) {
      // (the creases are where his two waves of fold go in: the long ones from high on the hang, a few short ones lower)
      float l = vUv2.x, w = clamp((vUv2.y - 0.1) / 0.9, 0.0, 1.0);
      float fx = l * 2.2 + 0.67 + 0.08 * w + 0.05 * sin(w * 3.1 + l * 4.0), kv = floor(fx + 0.5), d = abs(fx - kv);
      float px = fwidth(fx) * 1.5;
      float sharpK = (kv == 1.0 || kv == 2.0) ? 1.0 : 0.0;
      cr = max(cr, 0.6 * sharpK * (1.0 - smoothstep(px, px + 0.03, d)) * smoothstep(0.12, 0.4, w) * (1.0 - 0.4 * smoothstep(0.75, 1.0, w)) * (0.6 + 0.4 * nb));
    }
    cc = mix(cc, ${C('#3b332a', 0)}, 0.72 * cr);
    cc = mix(cc, cc * vec3(0.93, 0.96, 1.05), 1.0 - Ld);
    c = cc * (0.96 + 0.06 * mN(vec2(vLP.x * 30.0 + vLP.z * 30.0, vLP.y * 30.0)));
    sp = ${C('#d8d4c6', 0)} * 0.1 * smoothstep(0.85, 0.97, tone) * Ld;
    c /= ${KEY.toFixed(2)} * 1.25;                                                                         // (his values are laid directly: the key below gives them back)
  } else if (kind == ${K_PEW} || kind == ${K_SIL} || kind == ${K_STEEL}) {
    vec3 Nm = N; float keen = kind == ${K_PEW} ? 0.55 : kind == ${K_SIL} ? 1.0 : 0.8;
    if (kind == ${K_PEW} && sub == 0) Nm = worked(N, vLP, 0.0005 * mN(vUv2 * vec2(30.0, 40.0)));               // (hammered, a little)
    if (kind == ${K_SIL} && sub == 1) Nm = worked(N, vLP, 0.0012 * smoothstep(0.35, 0.8, mN(vec2(vUv2.x * 40.0, vUv2.y * 30.0))));
    if (kind == ${K_SIL} && sub == 2) Nm = worked(N, vLP, 0.0022 * smoothstep(0.35, 0.75, mN(vec2(vUv2.x * 26.0, vUv2.y * 16.0))) * smoothstep(0.3, 0.45, vUv2.y));      // chased in relief
    bool jug = kind == ${K_PEW} && sub == 0;
    metal(base, Nm, Vd, keen, Ld, vUv2, jug ? 1.15 : 0.62, jug ? uBeat : 1.0, c, sp);
    c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, kind == ${K_PEW} ? 0.5 : 0.35);      // (pewter is grey: the room's olive only tinges it)
    if (kind == ${K_PEW} && sub == 1) {
      // a plate's face: the well a little duller than the rim, and on its face the shadows of what lies on it; its rim
      // takes the light in one crisp line
      sp += vec3(1.0, 0.98, 0.92) * 0.55 * smoothstep(0.5, 0.72, dot(N, SUN)) * (1.0 - smoothstep(0.25, 0.55, abs(N.y))) * (0.3 + 0.7 * Ld);
      shade = tableShade(vLP.xz); c *= 1.0 - 0.55 * shade * Ld; sp *= 1.0 - shade;
      c *= 0.9 + 0.12 * mN(vLP.xz * 30.0);
    }
    if (kind == ${K_SIL} && sub == 3) { c *= 0.55; sp *= 0.6; }                                                    // (inside the cup)
  } else if (kind == ${K_GILT}) {
    // silver-gilt: the room in it, gold; the pierced knops and the foot dark through their small holes
    metal(base, N, Vd, 0.8, Ld, vUv2, 0.7, 1.0, c, sp); c *= 1.15; sp *= vec3(1.0, 0.9, 0.66);
    if (sub == 1) {
      float v = vUv2.y;
      vec2 g = vec2(vUv2.x * 40.0, v * 120.0); vec2 f = fract(g) - 0.5; float n = mH(floor(g));
      float band = step(0.14, v) * (1.0 - step(0.29, v)) + step(0.64, v) * (1.0 - step(0.8, v)) + step(0.02, v) * (1.0 - step(0.11, v));
      float work = band * smoothstep(0.35, 0.7, mN(vec2(vUv2.x * 30.0, v * 60.0)));
      c *= 1.0 - 0.4 * work * smoothstep(0.5, 0.9, mN(vec2(vUv2.x * 90.0, v * 200.0)));
      sp *= 1.0 - 0.6 * work;
      c *= 0.85 + 0.3 * mN(g * 0.3);
    }
  } else if (kind == ${K_GREEN}) {
    // the roemer's green glass, thick: dark, the bottle-green coming up where the light is behind it, a wet touch
    c = base * (0.45 + 1.1 * smoothstep(-0.2, 0.9, nl) * (0.3 + 0.7 * Ld)) + ${C('#6a7a3a', 0)} * (0.15 + 0.4 * uKin) * pow(1.0 - abs(dot(N, Vd)), 1.5);
    sp = vec3(0.95, 1.0, 0.85) * (1.1 * window(R, 0.02, 0.7) + 0.5 * pow(rw, 24.0));
  } else if (kind == ${K_SHELL}) {
    // an oyster: the hollow a pearly grey going violet in its shade and olive at its thick edge, or the meat in it; or
    // the rough back, in its flaky layers
    bool hollow = gl_FrontFacing && sub != 3;
    float v = vUv2.y, ph = vUv2.x * 6.2832, seed = base.r * 37.0, nz = mN(vec2(ph * 2.0, v * 5.0) + seed);
    float tone = smoothstep(-0.4, 0.9, nl);
    if (hollow) {
      vec3 nacre = mix(${C('#5a5652', 0)}, ${C('#d4d2ca', 0)}, smoothstep(0.98, 0.35, v) * (0.75 + 0.25 * nz));
      vec3 hue = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.3 * dot(N, Vd) + 1.1 * nz));
      nacre *= 0.95 + 0.08 * (hue - 0.5);
      nacre = mix(nacre, ${C('#5e5644')}, smoothstep(0.8, 0.97, v + 0.05 * sin(ph * 7.0 + seed)));
      if (sub == 1) { float meat = 1.0 - smoothstep(0.6, 0.7, v + 0.05 * sin(ph * 9.0)); float frill = smoothstep(0.42, 0.64, v) * meat; nacre = mix(nacre, mix(${C('#a09884')}, ${C('#57503f')}, frill * (0.55 + 0.45 * sin(ph * 23.0 + v * 30.0))), meat); }
      c = nacre * (amb * 0.75 + Ld * (0.45 + 0.75 * tone));
      vec3 rr = normalize(R + 0.08 * vec3(nz - 0.5, mN(vec2(ph * 3.0, v * 9.0)) - 0.5, 0.0));
      sp = vec3(1.0, 0.99, 0.96) * (0.85 * window(rr, 0.03, 0.7) + 0.16 * pow(max(dot(rr, WIN), 0.0), 5.0)) * (0.4 + 0.6 * Ld) * smoothstep(0.95, 0.6, v);
    } else {
      float layer = fract(v * 5.5 + 0.9 * nz + 0.2 * sin(ph * 3.0 + seed));
      vec3 sh = mix(${C('#4a4436')}, ${C('#7a7260')}, 0.45 + 0.4 * nz);
      sh = mix(sh, ${C('#a29a84')}, 0.3 * smoothstep(0.75, 0.97, layer) * smoothstep(0.2, 0.7, v) * mN(vec2(ph * 6.0, v * 3.0) + seed));
      if (sub == 3) sh = mix(${C('#3e382c')}, ${C('#7a7260')}, mN(vec2(ph * 40.0, v * 8.0) + seed)) * (0.8 + 0.3 * nz);
      sh *= 0.85 + 0.3 * mN(vec2(ph * 11.0, v * 30.0) + seed);
      c = sh * (amb * 0.65 + Ld * (0.25 + 0.85 * tone));
      sp = vec3(1.0, 0.97, 0.9) * 0.1 * pow(max(dot(N, normalize(SUN + Vd)), 0.0), 5.0) * Ld;
    }
  } else if (kind == ${K_PAPER}) {
    // the page the pepper is wrapped in: off-white, a little foxed, its print in faint lines across the turn of it
    float tone = smoothstep(-0.5, 0.9, nl), line = smoothstep(0.32, 0.45, abs(fract(vUv2.y * 26.0) - 0.5)) * step(0.15, vUv2.y) * step(mH(vec2(floor(vUv2.y * 26.0), floor(vUv2.x * 14.0))), 0.8);
    c = base * (0.9 + 0.1 * mN(vUv2 * 30.0)) * (1.0 - 0.32 * line * smoothstep(0.1, 0.3, fract(vUv2.x * 14.0)));
    c *= amb * 0.6 + Ld * (0.35 + 0.85 * tone);
  } else if (kind == ${K_IVORY}) {
    float tone = smoothstep(-0.4, 0.9, nl);
    c = base * (0.92 + 0.12 * mN(vUv2 * vec2(6.0, 40.0))) * (amb * 0.55 + Ld * (0.3 + 0.9 * tone));
    sp = vec3(1.0, 0.96, 0.86) * (0.5 * window(R, 0.06, 0.7) + 0.25 * pow(rw, 12.0)) * (0.3 + 0.7 * Ld);
  } else if (kind == ${K_SALT}) {
    float tone = smoothstep(-0.4, 0.9, nl), grit = mN(vOP.xz * 900.0);
    c = base * (amb * 0.6 + Ld * (0.35 + 0.8 * tone)) * (0.85 + 0.2 * grit);
    sp = vec3(1.0) * 0.6 * step(0.93, mH(floor(vOP.xz * 700.0) + floor(vOP.y * 700.0))) * Ld * tone;
  } else {
    c = base * (0.3 + 0.3 * Ld);
  }
  // (the wine's light, thrown through the glass onto what lies beyond its shadow)
  vec2 cd = (vLP.xz - uCau.xy) * mat2(0.84, 0.54, -0.54, 0.84) / vec2(uCau.w * 1.5, uCau.w);
  float cau = uCau.z * (exp(-dot(cd, cd) * 1.6) * 0.7 + 0.5 * exp(-dot(cd - vec2(0.15, 0.0), cd - vec2(0.15, 0.0)) * 9.0)) * step(0.5, N.y);
  add = ${C('#e8d48a', 0)} * cau * 0.6;
  float keep = kind == ${K_WOOD} ? 0.55 : kind == ${K_GILT} ? 0.62 : kind == ${K_GREEN} ? 0.7 : kind == ${K_PAPER} || kind == ${K_IVORY} ? 0.5 : kind == ${K_SHELL} ? 0.35 : 0.22;
  outgoingLight = hisKey(c * ${KEY.toFixed(2)}, keep) + sp * ${KEY.toFixed(2)} + add;
}
#include <opaque_fragment>`);
    };
    tm.customProgramCacheKey = () => 'heda-table';
    this.things = new THREE.Mesh(merge(parts), tm); this.things.name = 'heda-table';
    this.tris = this.things.geometry.index.count / 3;
    this.things.matrixAutoUpdate = false; this.things.matrix.copy(this.B); this.things.matrixWorldNeedsUpdate = true;
    this.things.renderOrder = 10;
    L.add(this.things);

    // ------------------------------------------------------------ the soft draw: the shuttered dim and the daylight on the wall and floor; the glass; the wine
    const soft = [];
    const R = L.room; let left = 2.6, right = 2.6, deep = 3.0, up = 3.0;
    if (R) {
      const a = Math.abs(L.tx) > 0.5 ? [(R.x0 - L.cx) * L.tx, (R.x1 - L.cx) * L.tx] : [(R.z0 - L.cz) * L.tz, (R.z1 - L.cz) * L.tz];
      left = Math.min(left, -Math.min(a[0], a[1]) - 0.05); right = Math.min(right, Math.max(a[0], a[1]) - 0.05);
      deep = Math.min(deep, (Math.abs(L.nx) > 0.5 ? Math.max((R.x0 - L.cx) * L.nx, (R.x1 - L.cx) * L.nx) : Math.max((R.z0 - L.cz) * L.nz, (R.z1 - L.cz) * L.nz)) - 0.05);
      up = Math.min(up, (R.ceil || R.h || 4) - 0.25);
    }
    left /= KS; right /= KS; deep /= KS; up /= KS;      // (the room's metres, in the table's)
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), 0.02, lerp(deep, -wall + 0.01, vv)), P_FLOOR));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, up, vv), -wall + 0.006), P_WALL));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, 0.3, vv), 0.03), P_WALL, M_STILL, 1));      // (the skirting stands out from the wall)
    for (const g of soft) for (let i = 0; i < g.attributes.aK.count; i++) g.attributes.aK.setY(i, -1);       // (the room does not slide)
    const labels = [];
    try {
      const cards = L.k.museum.cards, M = new THREE.Matrix4(), Pp = new THREE.Vector3(), Qq = new THREE.Quaternion(), Sc = new THREE.Vector3();
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || a.i == null || labels.length >= 4) continue;
        cards.getMatrixAt(a.i, M); M.decompose(Pp, Qq, Sc); if (Sc.x < 0.01) continue;
        const q = L.local(Pp.x, Pp.z); if (Math.abs(q.out) > 0.3 || q.u / KS < -left - 0.3 || q.u / KS > right + 0.3) continue;
        labels.push(new THREE.Vector4(q.u / KS, (Pp.y - L.y) / KS, (Sc.x / 2 + 0.045) / KS, (Sc.y / 2 + 0.045) / KS));
      }
    } catch (e) { /* (no labels to keep) */ }
    while (labels.length < 4) labels.push(new THREE.Vector4(99, 99, 1, 1));
    // (and the other pictures on this wall: the dusk and the daylight stop short of them, so nothing of this show is
    // ever laid over a canvas, even where the guard would take it off again)
    const others = [];
    try {
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || others.length >= 5) continue;
        const q = L.local(a.x, a.z); if (Math.abs(q.out) > 0.3 || q.u / KS < -left - 0.6 || q.u / KS > right + 0.6) continue;
        others.push(new THREE.Vector4(q.u / KS, (a.y - L.y) / KS, (a.w / 2 + 0.12) / KS, (a.h / 2 + 0.12) / KS));
      }
    } catch (e) { /* (none) */ }
    while (others.length < 5) others.push(new THREE.Vector4(99, 99, 1, 1));
    const gu = this.gu = { uDim: { value: 0 }, uDay: { value: 0 }, uOut: { value: 0 }, uLabel: { value: labels }, uArts: { value: others } };
    const gm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u, gu);
      const [vc, vb] = VERT();
      sh.vertexShader = sh.vertexShader.replace('#include <common>', vc).replace('#include <begin_vertex>', vb.replace('transformed.z += uSlide;', 'if (aK.y > -0.5) transformed.z += uSlide;'));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform mat4 uInv; uniform float uWall, uSlide, uKin, uDim, uDay, uOut, uClip; uniform vec4 uLabel[4], uArts[5];
varying vec3 vK, vOP, vLP, vN; varying vec2 vUv2;${NOISE}${LIGHT}${HISKEY(C)}`)
        .replace('#include <opaque_fragment>', `{
  int kind = int(vK.x + 0.5), sub = int(vK.z + 0.5);
  vec3 gCol = vec3(0.0); float gA = 0.0;
  if (kind == ${P_WALL} || kind == ${P_FLOOR}) {
    float x = vOP.x, n1 = mN(vOP.xy * 1.6 + vOP.z * 1.6) - 0.5, n2 = mN(vOP.xz * 9.0 + vOP.y * 9.0);
    if (kind == ${P_WALL}) {
      // the room behind the table, shuttered: a grey dusk laid on the wall round it; then his daylight on it, the
      // olive grey of the wall he painted, lighter to the left, toward the window
      float y = vOP.y, d = length(vec2(x / 2.2, (y - 0.7) / (y > 0.7 ? 1.25 : 1.0))), sh = 1.0 - smoothstep(0.15, 1.0, d + 0.08 * n1);
      float halo = 1.0;
      for (int i = 0; i < 4; i++) { vec2 lq = abs(vec2(x, y) - uLabel[i].xy) - uLabel[i].zw; halo *= smoothstep(0.0, 0.16, max(lq.x, lq.y) + 0.04 * n1); }
      for (int i = 0; i < 5; i++) { vec2 aq = abs(vec2(x, y) - uArts[i].xy) - uArts[i].zw; halo *= smoothstep(0.0, 0.22, max(aq.x, aq.y) + 0.05 * n1); }
      float under = 1.0 - smoothstep(${f3(TH - 0.04)}, ${f3(TH + 0.1)}, y) * 0.0;
      float day = litW(vec3(x, y, vOP.z), 0.14) * (sub == 1 ? 0.8 : 1.0);
      gA = 0.0; gCol = vec3(0.0);
      // (daylight is added: the wall the table stands against takes his light, the table's shadow on it to the right)
      float tsh = smoothstep(${f3(TH + 0.02)}, ${f3(TH - 0.1)}, y - 0.5 * (x + 0.3)) * smoothstep(-0.9, -0.5, x);
      gCol = ${C('#b0a68a', 0.02)} * 0.42 * day * pow(sh, 0.6) * halo * (1.0 - 0.8 * tsh) * (0.93 + 0.14 * n2);
    } else {
      // the floor: the same dusk; then the window's light on it, a long soft shape from the left, with the table's shadow in it
      float z = vOP.z, foot = 1.0 - smoothstep(0.2, 1.0, length(vec2(x / 2.2, max(z, 0.0) / 2.4)) + 0.12 * n1);
      float dim = uDim * foot * foot;
      gA = 1.0 - exp(-2.2 * dim); gCol = ${C('#121316')} * gA;
      vec2 sp = vec2(x, z) - vec2(0.24, -0.17);                     // (the table's shadow: its board, cast down along the light)
      vec2 e = abs(sp - vec2(${f3((XL + XR) / 2)}, ${f3((Z1 - wall) / 2)})) - vec2(${f3((XR - XL) / 2)}, ${f3((Z1 + wall) / 2)});
      float tsh = 1.0 - smoothstep(-0.03, 0.12, length(max(e, 0.0)) + min(max(e.x, e.y), 0.0));
      float day = lit(vec3(x, 0.0, z)) * (1.0 - 0.85 * tsh);
      gCol += ${C('#b49a72', 0.02)} * 0.36 * day * (0.93 + 0.14 * n2);
      // (and right under the table, the shade it stands in)
      vec2 e2 = abs(vec2(x, z) - vec2(${f3((XL + XR) / 2)}, ${f3((Z1 - wall) / 2)})) - vec2(${f3((XR - XL) / 2 - 0.02)}, ${f3((Z1 + wall) / 2 - 0.02)});
      float under = (1.0 - smoothstep(-0.02, 0.1, length(max(e2, 0.0)) + min(max(e2.x, e2.y), 0.0))) * 0.6 * uOut;
      gCol *= 1.0 - under; gA = 1.0 - (1.0 - gA) * (1.0 - under);
    }
  } else if (kind == ${P_GLASS}) {
    if (vLP.z + uSlide < uClip) discard;
    // glass as he paints it: hardly there where you look through it; a hair of grey where it turns away, and dark at
    // its very edge; his window, small and sharp; the light through it laid along the far side
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
    vec3 eye = (uInv * vec4(cameraPosition, 1.0)).xyz - vec3(0.0, 0.0, uSlide), Vd = normalize(eye - vLP), R = reflect(-Vd, N);
    float Ld = lit(vLP), f = 1.0 - abs(dot(N, Vd)), rw = max(dot(R, WIN), 0.0);
    vec3 tint = sub == 2 ? ${C('#9ea47a', 0)} : ${C('#b8bab0', 0)};
    float edge = smoothstep(0.55, 0.98, f);
    gA = 0.03 + 0.55 * edge * edge;
    gCol = tint * (0.06 + 0.35 * smoothstep(0.3, 0.85, f) * (0.3 + 0.7 * Ld)) * gA * 2.0;
    gCol = mix(gCol, ${C('#2a2a26')} * gA, smoothstep(0.86, 0.99, f));
    gCol += vec3(1.0, 0.99, 0.95) * (1.5 * window(R, 0.012, 0.7) + 0.5 * pow(rw, 40.0) * Ld) * (sub == 3 ? 0.7 : 1.0);
    gCol += tint * 0.18 * Ld * pow(max(dot(-N, SUN), 0.0), 3.0) * smoothstep(0.2, 0.7, f);
    gCol *= ${KEY.toFixed(2)};
    gCol = hisKey(gCol, 0.5);
  } else {
    if (vLP.z + uSlide < uClip) discard;
    // the white wine: a gold that is half green, deep where it is thick; with the light through it, it kindles
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
    vec3 eye = (uInv * vec4(cameraPosition, 1.0)).xyz - vec3(0.0, 0.0, uSlide), Vd = normalize(eye - vLP), R = reflect(-Vd, N);
    float Ld = lit(vLP), f = 1.0 - abs(dot(N, Vd));
    vec3 w = mix(${C('#46452a', 0)}, ${C('#9a925a', 0)}, 0.35 + 0.4 * f);
    gA = sub == 1 ? 0.55 : 0.62;
    gCol = w * gA * (0.16 + 0.6 * Ld) + ${C('#c9bc80', 0)} * uKin * (sub == 1 ? 0.22 : 0.36) * (0.55 + 0.45 * f);
    gCol = hisKey(gCol, 0.75);
    if (sub == 1) gCol += vec3(1.0, 0.98, 0.9) * 1.2 * window(R, 0.03, 0.8);
    gCol *= ${KEY.toFixed(2)};
  }
  outgoingLight = gCol; diffuseColor.a = gA;
}
#include <opaque_fragment>`);
    };
    gm.customProgramCacheKey = () => 'heda-soft';
    this.soft = new THREE.Mesh(merge([...soft, ...glass]), gm); this.soft.name = 'heda-light-glass';
    this.tris += this.soft.geometry.index.count / 3;
    this.soft.matrixAutoUpdate = false; this.soft.matrix.copy(this.B); this.soft.matrixWorldNeedsUpdate = true; this.soft.renderOrder = 11;
    L.add(this.soft);

    // ------------------------------------------------------------ the sounds, on the show's clock
    const s = this.sc = score(L);
    s.hit(0.05, { d: 1.1, vol: 0.012, lp: 380, attack: 0.15 });                                        // the table out of the wall, wood on wood
    s.hit(T_BAR, { d: 0.05, vol: 0.03, bp: 700, q: 2 }); s.hit(T_BAR + 0.12, { d: 0.04, vol: 0.02, bp: 1100, q: 3 });      // the bar lifted from the shutters
    s.hit(T_AJAR[0], { d: 0.03, vol: 0.012, bp: 2400, q: 4 });                                           // the latch
    s.note(T_LEFT[0], 160, 0.9, { type: 'sawtooth', vol: 0.0035, to: 210, attack: 0.15 }); s.hit(T_LEFT[0], { d: 0.9, vol: 0.006, bp: 900, q: 6, attack: 0.2 });      // the left leaf on its hinges
    s.hit(T_LEFT[1] - 0.02, { d: 0.12, vol: 0.02, lp: 320 });                                            // and against the wall
    s.note(T_RIGHT[0], 190, 0.85, { type: 'sawtooth', vol: 0.003, to: 240, attack: 0.15 }); s.hit(T_RIGHT[0], { d: 0.85, vol: 0.005, bp: 1100, q: 6, attack: 0.2 });
    s.hit(T_RIGHT[1] - 0.02, { d: 0.12, vol: 0.018, lp: 300 });
    // what comes in at the open window: a blackbird out in the garden, and the sparrows
    const bird = (t0, k) => {
      const ph = [[2080, 1560, 0.16], [1560, 1750, 0.12], [1750, 2340, 0.1], [2340, 1980, 0.2], [2620, 2950, 0.06], [2950, 2400, 0.05]];
      let t = t0; for (const [a, b, d] of ph) { s.note(t, a, d, { type: 'sine', vol: 0.006 * k, to: b, attack: 0.02 }); t += d + 0.03; }
    };
    bird(T_LEFT[0] + 0.5, 0.7); bird(T_RIGHT[1] + 0.4, 1);
    for (const t of [3.0, 3.18, 5.6, 5.74, 5.85]) s.note(t, 4200, 0.05, { type: 'sine', vol: 0.0025, to: 3600, attack: 0.005 });
    s.loop(T_RIGHT[1] + 3.6, 3.9, [{ t: 0, f: 2080, d: 0.16, to: 1560, type: 'sine', vol: 0.004, attack: 0.02 }, { t: 0.19, f: 1560, d: 0.12, to: 1800, type: 'sine', vol: 0.004, attack: 0.02 }, { t: 0.34, f: 2300, d: 0.18, to: 1900, type: 'sine', vol: 0.0035, attack: 0.02 }, { t: 1.7, f: 4200, d: 0.05, to: 3600, type: 'sine', vol: 0.002, attack: 0.005 }]);
    s.done();

    // ------------------------------------------------------------ the two that lie on their sides: they rock where the toy jostles the table
    this.rock = { jug: { a: 0, w: 0, k: TAU / 0.95, m: 0.055 }, taz: { a: 0, w: 0, k: TAU / 0.72, m: 0.11 }, rip: 0, ripT: 0 }; this.rock.both = [this.rock.jug, this.rock.taz];
    this.at = 0; this.hold = null; this.hide();
  },

  // The table is soft to the toy: it is eased out round it (never stopped dead), and the push jostles the board.
  soften(L, dt) {
    const G = L.k.G, v = G.vehicle;
    if (L.quiet || dt <= 0 || G.state !== 'play' || !v || !v.group.visible || Math.abs(v.pos.y - L.y) > 0.45) return 0;
    let jolt = 0;
    for (const [x, z, r] of SOFT) {
      const p = L.floor(x * KS, z * KS, this.V.v), dx = v.pos.x - p.x, dz = v.pos.z - p.z, d = Math.hypot(dx, dz), reach = r * KS + (v.radius || 0.19);
      if (d >= reach || d < 1e-4) continue;
      const nx = dx / d, nz = dz / d, k = Math.min(1, dt * 10), into = v.vel.x * nx + v.vel.z * nz;
      v.pos.x += nx * (reach - d) * k; v.pos.z += nz * (reach - d) * k;
      if (into < 0) { v.vel.x -= nx * into * k; v.vel.z -= nz * into * k; jolt = Math.max(jolt, -into); }
    }
    return jolt;
  },

  // Rocking: each about the line it touches the table along (its foot and its belly, or its foot and its rim), a little
  // spring and a little friction, so it rocks in its arc and stops where he set it.
  rocking(L, dt, jolt) {
    const R = this.rock, calm = L.calm;
    if (jolt > 0.05 && R.cool <= 0) {
      const k = Math.min(1, jolt / 1.2) * (calm ? 0.5 : 1);
      R.jug.w += (R.jug.a > 0 ? -1 : 1) * 0.42 * k; R.taz.w += 0.85 * k; R.rip = Math.min(1, R.rip + 0.7 * k); R.cool = 0.35;
      if (!L.quiet) { const v = L.voice(); noise(v, 0, { d: 0.06, vol: 0.012 * k, lp: 500 }); noise(v, 0.05, { d: 0.04, vol: 0.006 * k, bp: 1800, q: 3 }); }
    }
    R.cool = (R.cool || 0) - dt;
    for (const r of R.both) {
      const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
      for (let i = 0; i < n; i++) { r.w += (-r.k * r.k * r.a - 2 * 0.13 * r.k * r.w) * h; r.a += r.w * h; }
      if (Math.abs(r.a) > r.m) { r.a = Math.sign(r.a) * r.m; r.w *= -0.3; }
    }
    R.rip *= Math.exp(-dt * 1.6); R.ripT += dt * 14;
  },
  pose(m, P1, P2, a) {
    // a turn by a about the line P1-P2
    const V = this.V, ax = V.w.copy(P2).sub(P1).normalize();
    m.makeTranslation(P1.x, P1.y, P1.z).multiply(V.m2.makeRotationAxis(ax, a)).multiply(V.m.makeTranslation(-P1.x, -P1.y, -P1.z));
  },

  // The shutters, at clock t: (left leaf, right leaf, the crack).
  shutters(t, calm, o) {
    const sl = calm ? 1.6 : 1;
    o.crack = sstep(T_AJAR[0], T_AJAR[1] + (calm ? 0.6 : 0), t);
    o.l = ease.inOut(ramp(t, T_LEFT[0], T_LEFT[0] + (T_LEFT[1] - T_LEFT[0]) * sl));
    o.r = ease.inOut(ramp(t, T_RIGHT[0] + (calm ? 0.4 : 0), T_RIGHT[0] + (calm ? 0.4 : 0) + (T_RIGHT[1] - T_RIGHT[0]) * sl));
    return o;
  },

  hide() { this.things.visible = false; this.soft.visible = false; },
  // (a look while it is still out carries on from where it is: the shutters stay open)
  start(L, resumed) { this.t0 = resumed ? Math.max(0, this.at - L.t) : 0; this.sc.from(L.t + this.t0); this.hold = null; },
  back(L) { this.hold = { t: this.at }; },
  end() { this.hide(); },
  reset() { this.hide(); this.at = 0; this.t0 = 0; this.hold = null; },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', linger = ph === 'linger', back = ph === 'return';
    if (!showing && !linger && !back) { this.hide(); return; }
    const calm = L.calm, u = this.u, gu = this.gu, sh = this.sh || (this.sh = {});
    const t = showing ? (this.at = L.t + (this.t0 || 0)) : this.at;
    const voice = L.voice(); voice.level = calm ? 0.6 : 1; voice.place();
    this.things.visible = true; this.soft.visible = true;
    if (showing) this.sc.play(t);
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")

    // ---- the table out of the wall, and back in
    let slide = ease.out(ramp(t, 0, T_SLIDE));
    this.shutters(t, calm, sh);
    let { l: oL, r: oR, crack } = sh, dim = sstep(0, 0.6, t);
    if (back) {
      const R_ = L.ret;
      oL *= 1 - ease.inOut(ramp(R_, 0.0, 0.32)); oR *= 1 - ease.inOut(ramp(R_, 0.08, 0.4)); crack *= 1 - sstep(0.36, 0.48, R_);
      slide *= 1 - ease.inOut(ramp(R_, 0.5, 1)); dim *= 1 - sstep(0.55, 1, R_);
    }
    u.uSlide.value = -(1 - slide) * (Z1 + 0.1 + this.wall); u.uClip.value = lerp(0.04, -this.wall, sstep(0.85, 1, slide));
    // ---- the light: a crack, then the left leaf, then the right; from the first, the upper lights' grey
    const open = Math.max(oL, oR);
    u.uOpen.value.set(oL, oR, crack, 0);
    u.uBand.value.set(0, 0, 0, 1);
    // (and once it is in, the light breathes a little as a cloud goes over and away; not with motion reduced)
    if (!calm && t > T_RIGHT[1] + 1) u.uBand.value.w *= 1 - 0.07 * sstep(T_RIGHT[1] + 1, T_RIGHT[1] + 3, t) * (0.5 + 0.5 * Math.sin((t - T_RIGHT[1]) * 0.55));
    gu.uDim.value = dim * (1 - 0.75 * open) * 0.6;
    gu.uDay.value = open; gu.uOut.value = slide;
    // the wine, as the light reaches it, kindles; its light falls on the plate beyond
    // (is the wine's pane open yet: the wine is in the right lower light, so the right shutter's edge has to pass it)
    const wa = this.wine.dot(WU), hiE = W.am + W.bar + (W.ar - W.am - W.bar) * oR, loE = W.am - W.bar - 0.03 * crack - (W.am - W.bar - W.al) * oL;
    const reach = (wa > W.am ? (oR > 0.001 ? sstep(wa - 0.04, wa + 0.04, hiE) : 0) : sstep(loE - 0.04, loE + 0.04, wa)) * u.uBand.value.w;
    const kin = Math.min(1, reach) * (back ? 1 - sstep(0, 0.3, L.ret) : 1);
    u.uKin.value = kin; u.uCau.value.z = kin * (calm ? 0.8 : 1);
    // the main moment: as the right shutter comes full open, the window in the jug's belly is whole, and shines out
    const beat = calm ? 0.15 * sstep(T_RIGHT[1] - 0.2, T_RIGHT[1] + 1.2, t) : 0.35 * Math.exp(-Math.pow((t - T_RIGHT[1] - 0.3) / 0.6, 2)) + 0.15 * sstep(T_RIGHT[1] - 0.3, T_RIGHT[1] + 0.6, t);
    u.uBeat.value = 1 + beat * (back ? 1 - sstep(0, 0.3, L.ret) : 1);

    // ---- the toy's jostle: what lies on its side rocks
    const jolt = (linger || showing) ? this.soften(L, dt) : 0;
    this.rocking(L, dt, jolt);
    if (back) { this.rock.jug.a *= 1 - L.ret; this.rock.taz.a *= 1 - L.ret; }
    this.pose(u.uJug.value, this.jugF, this.jugB, this.rock.jug.a);
    this.pose(u.uTaz.value, this.tazF, this.tazB, this.rock.taz.a);
    u.uRip.value.set(0.0012 * this.rock.rip * (calm ? 0.5 : 1), this.rock.ripT, 0, 0);
    if (back && L.ret >= 1) this.hide();
  },
});
