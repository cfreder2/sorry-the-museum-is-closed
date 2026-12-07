// Pieter Gerritsz. van Roestraeten, Still Life with Ostrich Egg Cup and the Whitfield Heirlooms (about 1670),
// Galleries 231-233. The word: tick.
//
// One family's treasures on a table under a green cloth, coming out of near-black: the tall gilt cup that holds an
// ostrich egg (the museum has the cup itself, made in 1590), a cup tipped over to show its mother-of-pearl lining, an
// agate bowl with silver mounts on a black lacquer box, a pearl spoon, two medals, a branch of coral, a sealed letter,
// a candle just put out. Nothing in it moves, and nothing in it could, but one thing: among them lies a small watch,
// open, and its key hangs on its chain over the table's edge, towards us. Everything else on the table is kept. The
// watch has to be kept going. So the show is the watch, and the light it is seen by.
//
// Look at it and his dark gathers under the picture. In it, the ember on the candle's wick; and a watch ticking,
// each tick a little later than the last. With every tick a few small lights come out of the black where his window
// finds polished metal (the watch glass, the cup's finial and its knop, the egg's long sheen, the pearl of the spoon,
// the silver lid), until the table can just be made out by its highlights alone, as he painted it. Then the watch
// runs down. No tick comes. The lights sink a little. The key stirs on its chain, a small warm light about it: it lifts over the table's edge,
// swings up, stands upright in the dial and winds, its small iron bow taking the light face on and losing it edge on, four turns, the click of the ratchet at each; and with each turn the whole
// table comes up a step out of the dark in its own colours, gilt and eggshell and pearl and coral and the green of
// the cloth. The key lets go, drops back over the edge and swings there on its chain, less and less. The watch runs,
// quick and even; the light goes out over the table from it like a ripple, the watch glass throws a small patch of
// his window onto the floor, which trembles with the tick, and it is his picture. While you keep looking it stays,
// ticking; once a second the light passes from one thing to the next. When you stop, the lights go out from the far
// things inwards, the watch last, and the tick goes on a moment in the dark.
//
// Nothing here has the room's light on it: his light, from the upper left, is in the paint (one smooth mesh, painted
// in its shader, as the other still lifes here are: src/life/120154-strawberries-nuts.js). Metal is painted as he
// paints it: dark, its own colour only where it gives the room back, and one pale touch for the window, worked out
// from where you stand, so the touches slide over the gilt as you drive round it. The eggshell is a cream that goes
// to umber and has a little light come back into its shadow; the pearl takes a breath of rose and green; the velvet
// is nearly black and mossy only where the light lies along its pile. Everything is 1.9 times the size he painted
// it, which was the size of life (the watch and its key more than twice as large again, and the watch tipped up a
// little on the cloth, where he laid it flat: they have to carry the look across a long gallery, and the key, standing
// in it, has to be seen to turn from a toy's height). The dial, the gold sprigs on the lacquer and the two medals' reliefs are
// ours, a few loose touches in the manner of his: the dial has one hand, as watches of 1670 had; the medals are a
// rim and a bust in profile and nothing that could be read, the silver one worn to a soft head. The key is his: dark iron,
// a small bow, hanging at a slant from its chain.
//
// There is no tune, and no note: the only voice is the watch (its tick, the ratchet, the chain). The room it hangs
// in holds twelve clocks, none of them going; this is the one thing in it that keeps time.
// Two draw calls: the table with all that is on it, and one soft mesh (his dark on the wall and floor, the shade the
// table stands in, the patch of light). The table is soft to the toy (it is eased round it, never stopped, and nothing
// on it can be touched). Nothing stands higher than 0.97 m under a frame that begins at 1.22 m, with clear wall on
// either side (the vulture's case is 1.1 m to the left of the cloth, the portrait of Thomas Bulwer 2.3 m to the
// right; his dark is paint on the wall and the floor, fading out within three metres: it lies behind the case and
// stops short of the portrait); from the checks' nine cameras the guard has nothing to cut. With
// "Reduce motion and flashing" on: the lights come up slowly and never flare, the winding brings the table up in one
// slow rise and not in steps, the key makes one slow turn (the ratchet ticking slowly through it) and swings half as far at half the pace, the patch of
// light does not tremble, and everything is quieter.
//
// What gets out (src/escape/watchlight.js): only that patch of light, never a thing off the table. While it is
// loose in the rooms the show plays without it.
//
// What it does not do: nothing is taken off the table, knocked, dropped, opened or worn, and the toy cannot reach
// any of it, because these are one family's heirlooms and the picture is the keeping of them. The candle is not lit
// again (he painted it just put out). No hand winds the watch, the letter stays sealed, and the two heads on the
// medals are given no names (the museum gives none). The watch runs down and is wound as any watch was every day; it
// is not made a figure for anyone's death.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { score, noise } from './stagecraft.js';

const PI = Math.PI, TAU = PI * 2;
// The table's own metres: x along the wall (to the viewer's right), y up from the floor, z out from the picture's
// plane into the room.
const S = 1.9, PXM = 0.75 / 843 * S, px = x => (x - 421.5) * PXM;      // (a place across the picture, from its file's pixels)
const TH = 0.33, SX = 0.72, Z1 = 0.7, RB = 0.016, RC = 0.05;            // the table: its top, half its width, its front edge; the cloth's turn
const WS = 2.2;                                                          // the watch, chain and key: larger again
const HANG = Z1 + 0.04;                                                  // what hangs over the edge hangs this far out, clear of the cloth's folds
const SUN = new THREE.Vector3(-0.6, 0.62, 0.5).normalize();             // the way to his light: upper left, in front
const WIN = new THREE.Vector3(-0.52, 0.6, 0.6).normalize();             // and to his window, as polished things give it back
const KEY = 0.5;                                                         // (the game's film curve lifts what the room does not light: the paint is laid that much lower)
const CANDLE = [px(250), 0.17], DISH = [px(205), 0.27], PEARL = [px(305), 0.4], SEAL = [px(263), 0.53], LETTER = [px(98), 0.45];
const WATCH = [px(416), 0.49], CUP = [px(515), 0.33], SPOON = [px(583), 0.53], BOX = [px(712), 0.36], BOOK = [px(600), 0.19];
const BOX_R = 0.144, BOX_H = 0.186, TILT = 0.4;                        // the lacquer box; how far the watch is tipped towards you
const NCH = 14, CH_R = 0.0028, CH_D = 0.008;                      // the chain: points along it, its thickness, how far apart its two strands run
const KEY_L = 0.085 * WS;                                                // the key, bow to tip
// The show, in seconds.
const T_TICK = [0.55, 0.95, 1.4, 1.95];                                 // the watch running down: its last four ticks
const T_STIR = 2.6, T_UP = [2.72, 3.44], T_SEAT = 3.58;
const T_WIND = [3.68, 4.08, 4.48, 4.88], WIND = 0.28;
const T_OUT = 5.2, T_DROP = [5.32, 5.7], T_GO = 5.78, BEAT = 0.25;
let TOLD = false;                                                        // (the game says what happens once, the first time)
const sstep = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const K_CLOTH = 0, K_METAL = 1, K_EGG = 2, K_PEARL = 3, K_WOOD = 4, K_AGATE = 5, K_LACQ = 6, K_DIAL = 7, K_RELIEF = 8, K_SILK = 9, K_MATTE = 10, K_LID = 11, K_CHAIN = 12, K_WICK = 13;
const M_STILL = 0, M_KEY = 1, M_CHAIN = 2;
const P_DARK = 0, P_FLOOR = 1;
// The things, by number: when each first shows (which of the four ticks), and how far it is from the watch (0..1).
const O = { watch: 0, key: 1, cup: 2, pearl: 3, spoon: 4, agate: 5, box: 6, medal2: 7, ribbon: 8, coral: 9, candle: 10, seal: 11, letter: 12, strap: 13, book: 14, cloth: 15 };
const FIRST = [0, 0, 1, 2, 2, 2, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3];
const FAR = [0, 0.05, 0.3, 0.3, 0.5, 0.85, 0.8, 0.85, 0.45, 0.15, 0.55, 0.4, 1, 0.7, 0.6, 0.2];
const ROUND = [O.cup, O.spoon, O.agate, O.medal2, O.ribbon, O.watch, O.coral, O.pearl, O.candle, O.letter];      // the light's round, once the watch runs
const SOFT = [[-0.46, 0.3, 0.42], [0, 0.3, 0.42], [0.46, 0.3, 0.42]];      // the table, to the toy: three rounds it is eased out of

// ---------------------------------------------------------------- geometry
// A smooth surface from a rule: f(u, v, o) sets o.p (a point), and may set o.c (its colour, or what the shader is to
// know of it) and o.t (where on its part it lies; u, v if it does not), for u, v in 0..1. Its normals are taken from
// the rule. Every vertex says what it is (aK: kind, what moves it, which part) and whose it is (aC.w: the thing's number).
const _o = { p: new THREE.Vector3(), c: new THREE.Color(), t: new THREE.Vector2() }, _q = [0, 1, 2, 3].map(() => new THREE.Vector3()), _n = new THREE.Vector3(), WHITE = new THREE.Color(1, 1, 1);
function surf(nu, nv, f, kind = 0, move = 0, sub = 0, col = null, id = 0) {
  const W = nv + 1, n = (nu + 1) * W, e = 2e-3;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cl = new Float32Array(n * 3), uv = new Float32Array(n * 2), ak = new Float32Array(n * 3), ac = new Float32Array(n * 4);
  const at = (u, v, into) => { f(u, v, _o); return into.copy(_o.p); };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, k = i * W + j;
    _o.t.set(u, v); _o.c.copy(col || WHITE); f(u, v, _o);
    pos[k * 3] = _o.p.x; pos[k * 3 + 1] = _o.p.y; pos[k * 3 + 2] = _o.p.z; cl[k * 3] = _o.c.r; cl[k * 3 + 1] = _o.c.g; cl[k * 3 + 2] = _o.c.b; uv[k * 2] = _o.t.x; uv[k * 2 + 1] = _o.t.y;
    ak[k * 3] = kind; ak[k * 3 + 1] = move; ak[k * 3 + 2] = sub; ac[k * 4 + 3] = id;
    const uu = Math.min(1 - e, Math.max(e, u)), vv = Math.min(1 - e, Math.max(e, v));
    at(uu + e, vv, _q[0]).sub(at(uu - e, vv, _q[1])); at(uu, vv + e, _q[2]).sub(at(uu, vv - e, _q[3]));
    _n.crossVectors(_q[0], _q[2]); if (_n.lengthSq() < 1e-24) _n.set(0, 1, 0); else _n.normalize();
    nor[k * 3] = _n.x; nor[k * 3 + 1] = _n.y; nor[k * 3 + 2] = _n.z;
  }
  const idx = new Uint16Array(nu * nv * 6); let w = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = (i + 1) * W + j, c = (i + 1) * W + j + 1, d = i * W + j + 1; idx[w++] = a; idx[w++] = b; idx[w++] = d; idx[w++] = b; idx[w++] = c; idx[w++] = d; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aK', new THREE.BufferAttribute(ak, 3)); g.setAttribute('aC', new THREE.BufferAttribute(ac, 4));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
// Many of them as one (each keeps its own corners, shared between its faces).
function merge(list) {
  let n = 0, m = 0; for (const g of list) { n += g.attributes.position.count; m += g.index.count; }
  const out = new THREE.BufferGeometry();
  for (const [name, k] of [['position', 3], ['normal', 3], ['color', 3], ['aUv', 2], ['aK', 3], ['aC', 4]]) { const a = new Float32Array(n * k); let o = 0; for (const g of list) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(a, k)); }
  const idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let o = 0, base = 0;
  for (const g of list) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[o++] = a[i] + base; base += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
// Set down: moved by m; whose it is written into every vertex.
function place(g, m, id = null) {
  if (m) g.applyMatrix4(m);
  if (id != null) { const a = g.attributes.aC; for (let i = 0; i < a.count; i++) a.setW(i, id); }
  return g;
}
const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// Turned to face along n: its own y to n, its x level and to the viewer's right, so that its -z is "up" on its face.
function facing(n, x, y, z, twist = 0) {
  const Y = n.clone().normalize(), X = new THREE.Vector3().crossVectors(V3(0, 1, 0), Y); if (X.lengthSq() < 1e-8) X.set(1, 0, 0); X.normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y), m = new THREE.Matrix4().makeBasis(X, Y, Z);
  if (twist) m.multiply(new THREE.Matrix4().makeRotationY(twist));
  return m.setPosition(x, y, z);
}
// Turned on a lathe, raised or spun: a profile [[r, y], ...] round the y axis, eased through its points.
// aUv: how far round (0 at the front, towards you), how far along the profile. paint(v, ph, o) may set o.c, o.t.
function turned(pts, seg, rings, kind, sub, col, paint = null, wave = null) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal'), q = new THREE.Vector3();
  return surf(seg, rings, (u, v, o) => { curve.getPoint(v, q); const ph = u * TAU, r = Math.max(1e-4, q.x) * (wave ? wave(ph, v) : 1); o.p.set(r * Math.sin(ph), q.y, r * Math.cos(ph)); if (paint) paint(v, ph, o); }, kind, M_STILL, sub, col);
}
// A rod along a path, [across, through] thick (a strap if they differ), tapering if r is a rule of v. ref: what its
// width lies across (its `across` runs along ref x the path).
function rod(pts, r, nu, nv, kind, sub, col, { ref = V3(0, 0, 1), paint = null, move = M_STILL } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const T = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), c = new THREE.Vector3();
  return surf(nu, nv, (u, v, o) => {
    curve.getPoint(v, c); curve.getTangent(v, T); n1.crossVectors(ref, T); if (n1.lengthSq() < 1e-8) n1.set(1, 0, 0); n1.normalize(); n2.crossVectors(T, n1);
    const a = u * TAU, rr = typeof r === 'function' ? r(v) : r;
    o.p.copy(c).addScaledVector(n1, rr[0] * Math.cos(a)).addScaledVector(n2, rr[1] * Math.sin(a)); if (paint) paint(v, a, o);
  }, kind, move, sub, col);
}
// A round flat thing, its face to its own +y: the face (o.t: where on it, -1..1, x to the right and y up when it is
// set upright with facing()), and its edge and back.
function disc(r, th, kind, sub, col, edgeCol, dome = 0) {
  return [
    surf(26, 3, (u, v, o) => { const a = u * TAU, rr = r * v; o.p.set(rr * Math.sin(a), th + dome * (1 - v * v), rr * Math.cos(a)); o.t.set(v * Math.sin(a), -v * Math.cos(a)); }, kind, M_STILL, sub, col),
    turned([[r, th], [r * 1.012, th * 0.5], [r, 0], [r * 0.6, -th * 0.2], [0.0005, -th * 0.25]], 26, 4, K_METAL, 0, edgeCol),
  ];
}
// A slab, w along x, h up, d deep, about its middle.
function slab(w, h, d, kind, sub, col, move = M_STILL) {
  const f = (a, b, c) => surf(1, 1, (u, v, o) => o.p.copy(a).addScaledVector(b, u).addScaledVector(c, v), kind, move, sub, col);
  const x = w / 2, y = h / 2, z = d / 2;
  return [f(V3(-x, -y, z), V3(w, 0, 0), V3(0, h, 0)), f(V3(x, -y, -z), V3(-w, 0, 0), V3(0, h, 0)), f(V3(-x, y, z), V3(w, 0, 0), V3(0, 0, -d)), f(V3(-x, -y, -z), V3(w, 0, 0), V3(0, 0, d)), f(V3(x, -y, z), V3(0, 0, -d), V3(0, h, 0)), f(V3(-x, -y, -z), V3(0, 0, d), V3(0, h, 0))];
}
// The edge of the cloth, round three sides of the table (down its left side from the wall, along the front, back up
// its right side): at l metres along, where it is (x, z) and which way is out (nx, nz).
function hem(Z0) {
  const side = Z1 - RB - RC - Z0, arc = PI / 2 * RC, front = 2 * (SX - RB - RC), total = 2 * side + 2 * arc + front, X = SX - RB, Zf = Z1 - RB;
  const pt = (l, o) => {
    l = Math.max(0, Math.min(total, l));
    if (l < side) return o.set(-X, Z0 + l, -1, 0);
    l -= side; if (l < arc) { const a = l / RC; return o.set(-X + RC - RC * Math.cos(a), Zf - RC + RC * Math.sin(a), -Math.cos(a), Math.sin(a)); }
    l -= arc; if (l < front) return o.set(-X + RC + l, Zf, 0, 1);
    l -= front; if (l < arc) { const a = l / RC; return o.set(X - RC + RC * Math.sin(a), Zf - RC + RC * Math.cos(a), Math.sin(a), Math.cos(a)); }
    l -= arc; return o.set(X, Zf - RC - l, 1, 0);
  };
  return { total, pt, corners: [side + arc / 2, side + arc + front + arc / 2] };
}

const NOISE = /* glsl */`
float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mH(i), mH(i + vec2(1.0, 0.0)), f.x), mix(mH(i + vec2(0.0, 1.0)), mH(i + vec2(1.0, 1.0)), f.x), f.y); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }`;
const f3 = x => x.toFixed(3), v2 = (x, y) => `vec2(${x.toFixed(4)}, ${y.toFixed(4)})`, v3g = v => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;

// ---------------------------------------------------------------- what is drawn once, small: the dial, the lacquer's gold, the two medals
// One canvas, 512 x 256: the watch's dial (left), the sprigs of gold on the lacquer box (upper right), and the two
// medals as heights (lower right: white is raised). Ours, in the manner of his: a few loose touches each.
function drawAtlas(g) {
  const ring = (x, y, r, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
  const blob = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const line = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 256);
  // ---- the dial: white enamel, a ring of hours, a gilt middle worked in a rose, one blued hand
  g.save(); g.beginPath(); g.rect(0, 0, 256, 256); g.clip();
  g.fillStyle = '#3a3226'; g.fillRect(0, 0, 256, 256);
  blob(128, 128, 125, 125, '#ddd6c2'); ring(128, 128, 121, '#2b241b', 3); ring(128, 128, 79, '#2b241b', 2.5);
  g.fillStyle = '#231c14'; g.font = 'bold 31px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * TAU; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.scale(s.length > 3 ? 0.62 : s.length > 2 ? 0.76 : 0.9, 1); g.fillText(s, 0, 1); g.restore(); });
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a + PI / 4); g.fillRect(-3, -3, 6, 6); g.restore(); }
  blob(128, 128, 76, 76, '#8f6e38');
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.save(); g.translate(128, 128); g.rotate(a); blob(0, -40, 15, 30, i % 2 ? '#a9853f' : '#77592a'); line([[0, -12], [0, -66]], '#5a4220', 2); g.restore(); }
  ring(128, 128, 74, '#5a4220', 3); ring(128, 128, 22, '#5a4220', 2);
  g.save(); g.translate(128, 128); g.rotate(-1.15);                    // the hand: where it stands is of no account
  g.fillStyle = '#141a26'; g.beginPath(); g.moveTo(-5, 8); g.lineTo(-7, -40); g.lineTo(0, -96); g.lineTo(7, -40); g.lineTo(5, 8); g.closePath(); g.fill(); blob(0, -52, 10, 10, '#141a26'); blob(0, -52, 4.5, 4.5, '#8f6e38'); g.restore();
  blob(128, 128, 9, 9, '#c9a85a'); blob(128, 128, 4, 4, '#2a2118');
  g.restore();
  // ---- the lacquer's gold: a flowering plant on a rock at the left, reeds and a small bird at the right
  g.save(); g.beginPath(); g.rect(256, 0, 256, 128); g.clip(); g.translate(256, 0);
  const gold = ['#b08a3c', '#8a6a2c', '#d0b060'];
  // (the rock: its edge, and a few strokes of hatching; the ground under it)
  line([[38, 110], [44, 98], [58, 92], [72, 96], [80, 90], [92, 100], [96, 112]], gold[1], 2); line([[48, 104], [58, 98]], gold[1], 1.4); line([[62, 106], [72, 100]], gold[1], 1.4); line([[78, 104], [86, 100]], gold[1], 1.4); line([[52, 112], [60, 108]], gold[1], 1.2);
  for (let i = 0; i < 9; i++) line([[26 + i * 10, 116 + (i % 3) * 3], [34 + i * 10 + (i % 2) * 4, 116 + (i % 3) * 3]], gold[1], 1.6);
  line([[70, 94], [66, 70], [56, 48], [48, 34]], gold[1], 1.8); line([[66, 70], [84, 52], [92, 38]], gold[1], 1.6); line([[60, 58], [40, 56]], gold[1], 1.4);
  for (const [x, y, r] of [[48, 30, 9], [93, 34, 8], [36, 54, 7], [76, 60, 6]]) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + x; blob(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.36, gold[k % 2 ? 0 : 2], a); } blob(x, y, r * 0.22, r * 0.22, gold[1]); }
  for (const [x, y, a] of [[58, 80, 0.7], [78, 84, -0.6], [50, 66, 1.2], [88, 66, -0.9]]) blob(x, y, 9, 3.4, gold[1], a);
  for (let i = 0; i < 7; i++) { const x = 176 + i * 9 + (i % 2) * 3; line([[x, 124], [x + 2 - i, 86 - (i * 13) % 30], [x + 6 - i * 1.5, 58 - (i * 7) % 22]], gold[i % 2 ? 1 : 0], 1.7); }
  blob(214, 36, 11, 4.5, gold[0], -0.25); line([[206, 36], [194, 26], [200, 38]], gold[0], 2.4); line([[218, 33], [232, 22]], gold[0], 2.4); line([[224, 36], [233, 40]], gold[2], 1.6);
  for (let i = 0; i < 26; i++) blob(150 + ((i * 37) % 100), 108 + ((i * 53) % 18), 1.6, 1.6, gold[1]);
  g.restore();
  // ---- the two medals, as heights: a raised rim, a ring of lettering too small to read, a bust in profile to the right
  const medal = (x0, y0, cap) => {
    g.save(); g.beginPath(); g.rect(x0, y0, 128, 128); g.clip(); g.translate(x0, y0);
    g.fillStyle = '#4c4c4c'; g.fillRect(0, 0, 128, 128);
    ring(64, 64, 59, '#b8b8b8', 6); ring(64, 64, 59, '#e0e0e0', 2);
    for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; if (Math.abs(a - PI) < 0.5) continue; g.save(); g.translate(64 + Math.sin(a) * 49, 64 - Math.cos(a) * 49); g.rotate(a); g.fillStyle = '#909090'; g.fillRect(-1.5, -3.5, 3 - (i % 3), 7); g.restore(); }
    // (every mass soft at its edge, so the light rolls over it)
    const grey = v => `rgb(${v},${v},${v})`, soft = (v, b) => { g.fillStyle = g.shadowColor = grey(v); g.shadowBlur = b; };
    const shape = (pts, v, b = 3) => { soft(v, b); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) { const q = pts[i + 1] || pts[0]; g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } g.closePath(); g.fill(); };
    const mass = (x, y, rx, ry, rot, v, b = 3) => { soft(v, b); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
    // the bust, cut off in a curve below; the neck; the head, with its brow, nose, lips and chin to the right
    shape([[30, 104], [34, 90], [47, 85], [62, 82], [79, 88], [92, 96], [99, 105], [80, 119], [52, 117], [34, 116]], 132);
    shape([[48, 88], [47, 74], [50, 62], [66, 60], [78, 80], [80, 90], [64, 94]], 150);
    shape([[50, 30], [62, 22], [76, 27], [85, 33], [87, 46], [88, 50], [89, 54], [93, 59], [96.5, 63.5], [93, 66], [89.5, 66.5], [91.5, 70], [89.5, 72.5], [91, 75], [89, 77], [90, 82], [84, 85.5], [78, 86], [72, 82], [56, 80], [46, 70], [40, 50]], 168, 2);
    mass(75, 61, 9, 11, 0.2, 206, 5); mass(82, 44, 5, 5, 0, 196, 3); mass(83, 79, 4.5, 4, 0, 196, 3); mass(83.5, 53.5, 2.6, 1.8, 0.2, 112, 2); mass(63, 60, 3.2, 5, 0.1, 210, 2);      // cheek, brow, chin, the hollow of the eye, the ear
    for (const [x1, y1, x2, y2] of [[38, 96, 60, 112], [50, 92, 76, 114], [66, 92, 92, 106]]) { g.shadowBlur = 2; g.strokeStyle = g.shadowColor = grey(172); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }      // the folds of the drapery
    if (cap) {
      // a flat cap, its brim out over the brow; short hair under it at the back
      shape([[36, 35], [60, 26], [92, 31], [97, 35], [92, 38.5], [60, 37], [36, 40]], 226, 2); shape([[46, 32], [50, 19], [64, 16], [78, 19], [80, 31], [62, 30]], 204, 3);
      for (const [x, y, r] of [[48, 48, 7], [46, 60, 7], [50, 71, 6], [56, 45, 5]]) mass(x, y, r, r * 1.15, 0, 200, 3);
    } else {
      // long hair, in curls from the crown to the shoulder
      for (const [x, y, r] of [[66, 25, 8], [54, 28, 9], [46, 38, 9], [42, 50, 9], [44, 62, 9], [40, 74, 9], [46, 84, 8], [38, 88, 8], [52, 46, 7], [54, 60, 6], [52, 73, 6], [72, 30, 6]]) { mass(x, y, r, r * 0.9, 0, 214, 3); mass(x + 1.5, y + 1.5, r * 0.4, r * 0.36, 0, 150, 2); }
    }
    g.shadowBlur = 0; g.restore();
  };
  medal(256, 128, false); medal(384, 128, true);
}
// Where a face's own place t (-1..1 each way) lies in that canvas (x0, y0, w, h in its pixels), as GLSL.
const region = (x0, y0, w, h, t = 'vUv2') => `vec2((${(x0 + w / 2).toFixed(1)} + ${t}.x * ${(w / 2 - 1.5).toFixed(1)}) / 512.0, 1.0 - (${(y0 + h / 2).toFixed(1)} - ${t}.y * ${(h / 2 - 1.5).toFixed(1)}) / 256.0)`;

lifeFor(198905, {
  title: /^Still Life with Ostrich Egg Cup/,
  word: 'tick',
  // (a small work hung at eye height: the kit keeps the whole of it in view, in the upper part, with his table below it)
  stage: { out: 1.5, half: 1.05, cam: { dist: 2.2, side: 0.16, height: 0.66, fov: 54, lookU: 0, lookOut: 0.5, lookH: 0.95, floorOut: 0.95 } },
  wake: 2, ret: 2.2,

  // The build is long for one frame (some fifteen turned and lofted things, each painted vertex by vertex, and the medals'
  // relief worn soft on the canvas), so it is done a slice at a time (the kit's L.slices: a few ms of every drawn frame,
  // from when the toy comes into the next room). A look that comes before it is done waits for it, the picture still, and
  // the show begins when it is; a test posing it has it finished at once.
  build(L) {
    this.done = false; this.ready = false; this.wait = false; this.begun = false;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;      // (all of it, as it is drawn: a compile skips what is hidden)
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }      // (and its shaders: drawn before they are ready, they would compile in its first frame)
      L.group.visible = was;
    }
  },
  live(L) { return this.done === true && (this.ready !== false || !!L.quiet); },
  // A look begun before it was built: held, the picture still, until it is; then the show begins from its start.
  held(L) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.wait) return false;
    if (!this.live(L) || (L.phase !== 'wake' && L.phase !== 'play')) { L.group.visible = false; return true; }
    L.t = 0; L.wake = 0; L.phase = 'wake'; L.group.visible = true; this.start(L, false); return false;
  },
  *make(L) {
    const P = L.pal, col = (h, a = 0.06) => P.near(h, a), C = (h, a) => { const c = col(h, a); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    const V = this.V = { a: new THREE.Matrix4(), v: new THREE.Vector3(), w: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), one: new THREE.Vector3(1, 1, 1), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3() };
    this.B = new THREE.Matrix4().makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.floor(0, 0));
    this.Binv = this.B.clone().invert();
    const wall = this.wall = L.wall, Z0 = -wall + 0.004;
    const parts = [], add = (g, m, id) => { for (const q of [].concat(g)) parts.push(place(q, m, id)); };
    const GILT = col('#8a6238'), GILT_D = col('#6b4a2a'), BRASS = col('#6e5230'), SILVER = col('#a39b80'), SILVER_D = col('#6a6350'), BRONZE = col('#6a4526'), STEEL = col('#8a836c');
    const shadows = [];      // what stands on the cloth: [x, z, how wide, how long its shadow lies, how dark]

    // ------------------------------------------------------------ the table under its green cloth
    {
      add(surf(1, 1, (u, v, o) => o.p.set(lerp(-SX + RB, SX - RB, u), TH, lerp(Z1 - RB, Z0, v)), K_CLOTH, M_STILL, 0), null, O.cloth);
      const H = hem(Z0), e = new THREE.Vector4();
      add(surf(84, 8, (u, v, o) => {
        const l = u * H.total; H.pt(l, e);
        let out, y;
        if (v < 0.12) { const a = v / 0.12 * PI / 2; out = RB * Math.sin(a); y = TH - RB * (1 - Math.cos(a)); }
        else {
          const w = (v - 0.12) / 0.88, corner = Math.exp(-Math.pow((l - H.corners[0]) / 0.07, 2)) + Math.exp(-Math.pow((l - H.corners[1]) / 0.07, 2));
          y = lerp(TH - RB, 0.004, w);
          out = RB + 0.03 * w * w + w * (0.017 * Math.sin(l * 8.3 + 0.7) * (0.55 + 0.45 * Math.sin(l * 2.3 + 1)) + 0.008 * Math.sin(l * 19.7 + 2.1) + 0.003 * Math.sin(l * 43 + 0.4)) * (0.4 + 0.6 * w) + 0.03 * w * corner;
        }
        o.p.set(e.x + e.z * out, y, e.y + e.w * out); o.t.set(l, v);
      }, K_CLOTH, M_STILL, 1), null, O.cloth);
    }

    yield;
    // ------------------------------------------------------------ the candlestick, and the candle just put out
    {
      const m = at(CANDLE[0], TH, CANDLE[1]);
      add(turned([[0.0005, 0.0], [0.05, 0.0], [0.054, 0.005], [0.05, 0.012], [0.04, 0.018], [0.036, 0.034], [0.041, 0.04], [0.036, 0.046], [0.02, 0.06], [0.013, 0.085], [0.012, 0.1], [0.021, 0.113], [0.012, 0.127], [0.013, 0.15], [0.026, 0.166], [0.031, 0.184], [0.033, 0.214], [0.035, 0.221], [0.03, 0.223], [0.021, 0.219]], 20, 28, K_METAL, 3, BRASS), m, O.candle);
      add(turned([[0.019, 0.205], [0.0195, 0.225], [0.0185, 0.25], [0.014, 0.254], [0.0005, 0.2545]], 14, 6, K_MATTE, 0, col('#7a6444')), m, O.candle);
      add(rod([[0, 0.253, 0], [0.0012, 0.262, 0.0004], [0.003, 0.27, 0.001]], [0.0019, 0.0019], 5, 4, K_WICK, 0, col('#1a1410')), m, O.candle);
      shadows.push([CANDLE[0], CANDLE[1], 0.055, 0.16, 0.7]);
    }

    yield;
    // ------------------------------------------------------------ the tipped cup's cover: a turned dish, leaning on the candlestick
    {
      const n = V3(-0.42, 0.62, 0.66).normalize(), r = 0.093, m = facing(n, DISH[0], TH + r * Math.sqrt(1 - n.y * n.y) + 0.002, DISH[1]), WOOD = col('#643a20');
      add(turned([[0.0005, 0.004], [0.03, 0.004], [0.055, 0.006], [0.075, 0.01], [0.089, 0.016], [0.094, 0.0175]], 26, 8, K_WOOD, 1, WOOD), m, O.pearl);
      add(turned([[0.094, 0.0175], [0.0955, 0.012], [0.082, 0.003], [0.05, -0.002], [0.0005, -0.003]], 26, 4, K_WOOD, 0, WOOD), m, O.pearl);
      shadows.push([DISH[0] + 0.02, DISH[1], 0.07, 0.1, 0.6]);
    }

    yield;
    // ------------------------------------------------------------ the cup tipped over, to show its mother-of-pearl
    {
      const d = V3(-0.86, 0.2, 0.47).normalize(), H = 0.2, R = 0.114, rim = V3(PEARL[0], TH + R * Math.sqrt(1 - d.y * d.y) + 0.002, PEARL[1]), foot = rim.clone().addScaledVector(d, -H);
      const m = facing(d, foot.x, foot.y, foot.z), WOOD = col('#643a20');
      add(turned([[0.0005, 0.0], [0.06, 0.0], [0.072, 0.004], [0.07, 0.01], [0.042, 0.018], [0.021, 0.03], [0.018, 0.046], [0.023, 0.06], [0.034, 0.067], [0.07, 0.08], [0.099, 0.108], [0.111, 0.148], [0.114, 0.188], [0.1145, H]], 30, 20, K_WOOD, 0, WOOD), m, O.pearl);
      add(turned([[0.1145, H], [0.112, H + 0.002], [0.108, 0.19], [0.104, 0.15], [0.09, 0.106], [0.052, 0.08], [0.0005, 0.074]], 30, 10, K_PEARL, 0, col('#95876e')), m, O.pearl);
      shadows.push([(rim.x + foot.x) / 2 + 0.01, (rim.z + foot.z) / 2, 0.1, 0.2, 0.8]);
    }

    yield;
    // ------------------------------------------------------------ the little seal, enamelled in ribs
    {
      const en = col('#3f5a52'), gd = col('#8a6a36');
      add(turned([[0.0005, 0.0], [0.024, 0.001], [0.032, 0.012], [0.031, 0.028], [0.02, 0.05], [0.009, 0.06], [0.012, 0.066], [0.007, 0.073], [0.0005, 0.078]], 24, 10, K_MATTE, 2, en, (v, ph, o) => { o.c.copy(en).lerp(gd, Math.abs(Math.sin(ph * 5)) < 0.22 || v > 0.72 ? 1 : 0); }), at(SEAL[0], TH, SEAL[1]), O.seal);
      shadows.push([SEAL[0], SEAL[1], 0.032, 0.06, 0.6]);
    }

    yield;
    // ------------------------------------------------------------ the sealed letter, the ring lying on it, the stick of wax
    {
      const m = new THREE.Matrix4().makeRotationY(0.22).setPosition(LETTER[0], TH + 0.006, LETTER[1]);
      add(slab(0.19, 0.008, 0.11, K_MATTE, 0, col('#8f8a74')), m, O.letter);
      add(turned([[0.0005, 0.004], [0.012, 0.004], [0.017, 0.002], [0.018, 0.0]], 14, 4, K_MATTE, 1, col('#9a2a1a')), m.clone().multiply(at(0.02, 0.004, 0.004)), O.letter);
      const loop = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; loop.push([0.022 * Math.cos(a), 0.022 * Math.sin(a), 0]); }
      add(rod(loop, [0.0032, 0.0032], 5, 14, K_METAL, 0, GILT, { ref: V3(0, 0, 1) }), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.5, 0.5, 0.2, 'YXZ')).setPosition(LETTER[0] + 0.085, TH + 0.03, LETTER[1] + 0.006), O.letter);
      add(rod([[LETTER[0] - 0.07, TH + 0.01, LETTER[1] - 0.105], [LETTER[0] + 0.03, TH + 0.011, LETTER[1] - 0.1], [LETTER[0] + 0.125, TH + 0.01, LETTER[1] - 0.092]], [0.009, 0.009], 8, 6, K_MATTE, 1, col('#8a2c1b')), null, O.letter);
      shadows.push([LETTER[0], LETTER[1], 0.085, 0.03, 0.45]);
    }

    yield;
    // ------------------------------------------------------------ the jewelled strap and its black ribbon, over the edge
    {
      const x = px(183), gd = col('#7a5a34'), stones = [gd, gd, col('#2a1410'), gd, gd, col('#5e1f14')];
      add(rod([[x + 0.03, TH + 0.004, 0.5], [x + 0.012, TH + 0.005, 0.62], [x, TH + 0.002, Z1 - 0.004], [x - 0.003, TH - 0.03, HANG - 0.012], [x - 0.006, TH - 0.19, HANG - 0.006]], [0.003, 0.0095], 5, 48, K_METAL, 1, GILT, { ref: V3(1, 0, 0), paint: (v, a, o) => o.c.copy(stones[Math.floor(v * 48) % 6]) }), null, O.strap);
      add(rod([[x - 0.03, TH + 0.003, 0.56], [x - 0.012, TH + 0.003, 0.66], [x + 0.03, TH - 0.01, Z1 + 0.012], [x + 0.06, TH - 0.06, HANG - 0.01], [x + 0.1, TH - 0.085, HANG - 0.008]], [0.0012, 0.0065], 6, 18, K_MATTE, 0, col('#1a1a18'), { ref: V3(1, 0, 0) }), null, O.strap);
    }

    yield;
    // ------------------------------------------------------------ the branch of coral, lying to the edge and over it
    {
      const red = col('#9c321d'), th = (a, b) => v => { const r = lerp(a, b, v) * (1 + 0.16 * Math.sin(v * 23 + a * 900) + 0.1 * Math.sin(v * 51 + 1)); return [r, r * 0.92]; };
      const y = TH + 0.012;
      add(rod([[px(302), y + 0.008, 0.635], [px(325), y + 0.01, 0.655], [px(355), y + 0.002, 0.672], [px(385), y, 0.684], [px(407), y - 0.004, 0.7]], th(0.014, 0.007), 8, 18, K_MATTE, 1, red), null, O.coral);
      add(rod([[px(303), y + 0.008, 0.635], [px(296), y + 0.026, 0.628], [px(300), y + 0.04, 0.622]], th(0.012, 0.009), 7, 6, K_MATTE, 1, red), null, O.coral);
      add(rod([[px(352), y + 0.002, 0.672], [px(345), y + 0.004, 0.7], [px(336), y - 0.012, Z1 + 0.022]], th(0.008, 0.005), 6, 6, K_MATTE, 1, red), null, O.coral);
      add(rod([[px(400), y - 0.002, 0.695], [px(404), y - 0.012, Z1 + 0.014], [px(412), y - 0.04, Z1 + 0.026]], th(0.007, 0.004), 6, 6, K_MATTE, 1, red), null, O.coral);
      shadows.push([px(350), 0.665, 0.02, 0.1, 0.5]);
    }

    yield;
    // ------------------------------------------------------------ the watch: its case, its dial, its lid standing open
    {
      // (tipped up a little on a ruck of the cloth, its dial to the room, so that the key stands in it nearly upright: in
      // the picture it lies flat)
      const CASE = [[0.0005, -0.001], [0.028, -0.001], [0.044, 0.004], [0.05, 0.014], [0.051, 0.024], [0.0485, 0.032], [0.0465, 0.036]];
      const sink = Math.max(...CASE.map(([r, y]) => r * Math.sin(TILT) - y * Math.cos(TILT)));      // (how far its lowest edge comes below its middle)
      const Mw = this.Mw = new THREE.Matrix4().makeRotationX(TILT).scale(V3(WS, WS, WS)).setPosition(WATCH[0], TH + sink * WS + 0.002, WATCH[1]);
      add(turned(CASE, 30, 10, K_METAL, 1, SILVER_D), Mw, O.watch);
      add(surf(30, 3, (u, v, o) => { const a = u * TAU, rr = 0.0465 * v; o.p.set(rr * Math.sin(a), 0.036 + 0.003 * (1 - v * v), rr * Math.cos(a)); o.t.set(v * Math.sin(a), -v * Math.cos(a)); }, K_DIAL, M_STILL, 0), Mw, O.watch);
      // its lid: hinged at the top of the dial, stood up behind it, its glass to the room and a little to the left
      const hinge = V3(0, 0.036, -0.047).applyMatrix4(Mw), ln = V3(-0.34, 0.1, 0.93).normalize(), rise = V3(-0.42, 1, 0); rise.addScaledVector(ln, -rise.dot(ln)).normalize();
      const lc = hinge.clone().addScaledVector(rise, 0.05 * WS), Ml = facing(ln, lc.x, lc.y, lc.z).scale(V3(WS, WS, WS));
      add(surf(26, 3, (u, v, o) => { const a = u * TAU, rr = 0.05 * v; o.p.set(rr * Math.sin(a), 0.004, rr * Math.cos(a)); o.t.set(v * Math.sin(a), -v * Math.cos(a)); }, K_LID, M_STILL, 0), Ml, O.watch);
      add(turned([[0.05, 0.004], [0.0508, 0.002], [0.05, 0.0], [0.04, -0.004], [0.0005, -0.006]], 26, 4, K_METAL, 0, SILVER_D), Ml, O.watch);
      shadows.push([WATCH[0] + 0.03, WATCH[1] - 0.03, 0.12, 0.12, 0.75]);
      // where the chain is made fast (low on the case, in front), the middle of the dial and the way it faces, the lid's glass
      this.fast = V3(0.012, 0.012, 0.052).applyMatrix4(Mw); this.dial = V3(0, 0.039, 0).applyMatrix4(Mw); this.up = V3(0, Math.cos(TILT), Math.sin(TILT));
      this.glass = lc.clone();
    }

    yield;
    // ------------------------------------------------------------ its chain (two strands, drawn out along a line that is set each frame) and its key
    for (const strand of [0, 1]) add(surf(5, 36, (u, v, o) => { o.p.set(Math.cos(u * TAU), Math.sin(u * TAU), 0); o.t.set(u, v); }, K_CHAIN, M_CHAIN, strand, STEEL), null, O.key);
    {
      // the key, in its own space: hung from the top of its bow (0, 0, 0), its shank down -y, its bow and its bit flat to
      // z. It is his: dark iron, a small bow, a thin shank. Standing in the dial and turning, its bow catches the window
      // face on and goes dark edge on: that is how it is seen to turn.
      const k = WS, o = { move: M_KEY }, IRON = col('#2c2721', 0.02), bow = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; bow.push([0.0105 * k * Math.sin(a), -0.0095 * k + 0.0095 * k * Math.cos(a), 0]); }
      add(rod(bow, [0.0025 * k, 0.0025 * k], 6, 28, K_METAL, 4, IRON, o), null, O.key);
      add(rod([[0, -0.0175 * k, 0], [0, -0.0215 * k, 0], [0, -0.0255 * k, 0]], v => { const r = (0.0026 + 0.0018 * Math.sin(PI * v)) * k; return [r, r]; }, 8, 4, K_METAL, 4, IRON, { ...o, ref: V3(1, 0, 0) }), null, O.key);
      add(rod([[0, -0.024 * k, 0], [0, -0.06 * k, 0], [0, KEY_L * -1, 0]], [0.0021 * k, 0.0021 * k], 6, 4, K_METAL, 4, IRON, { ...o, ref: V3(1, 0, 0) }), null, O.key);
      add(slab(0.0095 * k, 0.011 * k, 0.003 * k, K_METAL, 4, IRON, M_KEY), at(0.0062 * k, -(KEY_L / k - 0.0095) * k, 0), O.key);      // (its bit)
    }

    yield;
    // ------------------------------------------------------------ the ostrich egg cup
    {
      const m = at(CUP[0], TH, CUP[1]), EY = 0.36, EA = 0.127, EB = 0.152;
      // its foot and stem
      add(turned([[0.0005, 0.002], [0.076, 0.0], [0.083, 0.003], [0.083, 0.009], [0.076, 0.014], [0.07, 0.021], [0.062, 0.038], [0.047, 0.058], [0.031, 0.074], [0.023, 0.084], [0.034, 0.091], [0.036, 0.097], [0.021, 0.104], [0.017, 0.114], [0.029, 0.133], [0.036, 0.153], [0.03, 0.174], [0.018, 0.189], [0.014, 0.2], [0.021, 0.213], [0.034, 0.224], [0.046, 0.236]], 30, 40, K_METAL, 1, GILT), m, O.cup);
      // the three scrolls about the stem
      for (let i = 0; i < 3; i++) {
        const a = 0.9 + i * TAU / 3, sx = Math.sin(a), cz = Math.cos(a), pts = [[0.02, 0.124], [0.047, 0.136], [0.06, 0.158], [0.048, 0.18], [0.03, 0.193], [0.036, 0.21], [0.05, 0.218], [0.045, 0.232]].map(([r, y]) => [r * sx, y, r * cz]);
        add(rod(pts, [0.0045, 0.0055], 5, 12, K_METAL, 0, GILT, { ref: V3(cz, 0, -sx) }), m, O.cup);
      }
      // the egg
      add(surf(36, 18, (u, v, o) => { const ph = u * TAU, th = lerp(-1.28, 1.05, v), r = EA * Math.cos(th); o.p.set(r * Math.sin(ph), EY + EB * Math.sin(th) * (th > 0 ? 0.93 : 1), r * Math.cos(ph)); }, K_EGG, M_STILL, 0, col('#c5ac80')), m, O.cup);
      // the three straps that hold it, from the calyx to the lip
      for (let i = 0; i < 3; i++) {
        const ph = -0.16 + i * TAU / 3, sx = Math.sin(ph), cz = Math.cos(ph), pts = [];
        for (let j = 0; j <= 8; j++) { const th = lerp(-1.24, 0.5, j / 8), r = (EA + 0.003) * Math.cos(th); pts.push([r * sx, EY + EB * Math.sin(th), r * cz]); }
        add(rod(pts, v => [0.0085 + 0.0022 * Math.sin(v * 26) * Math.sin(PI * v), 0.0042], 5, 20, K_METAL, 1, col('#b08a50'), { ref: V3(sx, 0, cz) }), m, O.cup);
      }
      // its lip, its cover, the finial
      add(turned([[0.123, 0.412], [0.13, 0.416], [0.134, 0.424], [0.1335, 0.44], [0.141, 0.446], [0.146, 0.45], [0.1465, 0.457], [0.139, 0.461]], 36, 8, K_METAL, 3, GILT), m, O.cup);
      add(turned([[0.139, 0.461], [0.131, 0.469], [0.113, 0.488], [0.088, 0.503], [0.063, 0.513], [0.056, 0.518], [0.056, 0.533], [0.047, 0.538], [0.041, 0.55], [0.029, 0.558], [0.014, 0.563]], 36, 18, K_METAL, 1, GILT), m, O.cup);
      add(turned([[0.014, 0.563], [0.009, 0.573], [0.019, 0.581], [0.0225, 0.587], [0.019, 0.592], [0.008, 0.596], [0.007, 0.604], [0.0135, 0.612], [0.0145, 0.62], [0.007, 0.628], [0.0035, 0.636], [0.0005, 0.642]], 14, 24, K_METAL, 0, GILT), m, O.cup);
      shadows.push([CUP[0], CUP[1], 0.085, 0.3, 0.85]);
    }

    yield;
    // ------------------------------------------------------------ the black lacquer box, and the silver medal leaning on it
    {
      const m = at(BOX[0], TH, BOX[1]), black = col('#151310');
      add(turned([[0.14, 0.0], [BOX_R, 0.004], [BOX_R, 0.128], [BOX_R + 0.0012, 0.132], [BOX_R, 0.137], [BOX_R, BOX_H - 0.008], [BOX_R - 0.004, BOX_H]], 36, 7, K_LACQ, 0, black), m, O.box);
      add(turned([[BOX_R - 0.004, BOX_H], [0.08, BOX_H + 0.002], [0.0005, BOX_H + 0.002]], 36, 2, K_LACQ, 1, black), m, O.box);
      shadows.push([BOX[0], BOX[1], 0.15, 0.26, 0.88]);
      const n = V3(0.04, 0.3, 0.95).normalize(), r = 0.052;
      add(disc(r, 0.005, K_RELIEF, 1, SILVER, SILVER_D, 0.0015), facing(n, px(722), TH + r * Math.sqrt(1 - n.y * n.y) + 0.002, BOX[1] + BOX_R + 0.022), O.medal2);
      shadows.push([px(722) + 0.01, BOX[1] + BOX_R + 0.02, 0.045, 0.05, 0.6]);
    }

    yield;
    // ------------------------------------------------------------ the agate bowl on the box: silver foot, silver lid, a strap between
    {
      const m = at(px(708), TH + BOX_H + 0.002, BOX[1] - 0.01);
      add(turned([[0.0005, 0.001], [0.058, 0.0], [0.064, 0.004], [0.061, 0.01], [0.049, 0.021], [0.036, 0.034], [0.031, 0.04]], 32, 8, K_METAL, 2, SILVER), m, O.agate);
      add(turned([[0.031, 0.04], [0.072, 0.054], [0.111, 0.084], [0.138, 0.124], [0.1465, 0.158], [0.148, 0.176]], 34, 12, K_AGATE, 0, col('#5a3a26')), m, O.agate);
      add(turned([[0.148, 0.176], [0.1515, 0.179], [0.1525, 0.186], [0.1565, 0.19], [0.157, 0.196], [0.141, 0.202], [0.111, 0.216], [0.076, 0.227], [0.041, 0.233], [0.03, 0.237], [0.014, 0.239]], 36, 14, K_METAL, 2, SILVER), m, O.agate);
      add(turned([[0.014, 0.239], [0.011, 0.246], [0.023, 0.253], [0.027, 0.262], [0.021, 0.272], [0.009, 0.277], [0.0005, 0.278]], 14, 10, K_METAL, 1, SILVER), m, O.agate);
      add(rod([[0.004, 0.184, 0.151], [0.006, 0.15, 0.153], [0.005, 0.11, 0.137], [0.003, 0.07, 0.097], [0.002, 0.045, 0.05]], v => [0.0075 + 0.003 * Math.sin(v * 25), 0.0035], 5, 14, K_METAL, 1, SILVER, { ref: V3(0, 0, 1) }), m, O.agate);
    }

    yield;
    // ------------------------------------------------------------ the pearl spoon, its bowl on the cloth, its handle against the box
    {
      const b = V3(SPOON[0], TH + 0.03, SPOON[1]), end = V3(SPOON[0] + 0.118, TH + 0.215, SPOON[1] - 0.1), n = V3(-0.3, 0.5, 0.82).normalize();
      const hd = end.clone().sub(b).normalize(), Z = hd.clone().addScaledVector(n, -hd.dot(n)).normalize().negate(), X = new THREE.Vector3().crossVectors(n, Z), m = new THREE.Matrix4().makeBasis(X, n, Z).setPosition(b);
      add(surf(26, 7, (u, v, o) => { const a = u * TAU, w = 0.031 * (1 + 0.2 * Math.cos(a)); o.p.set(w * v * Math.sin(a), 0.013 * v * v - 0.013, 0.046 * v * Math.cos(a)); }, K_PEARL, M_STILL, 1, col('#b2a887')), m, O.spoon);
      const neck = V3(0, 0, -0.045).applyMatrix4(m);
      add(rod([[neck.x, neck.y, neck.z], [lerp(neck.x, end.x, 0.3), lerp(neck.y, end.y, 0.3) + 0.004, lerp(neck.z, end.z, 0.3)], [lerp(neck.x, end.x, 0.7), lerp(neck.y, end.y, 0.7) + 0.002, lerp(neck.z, end.z, 0.7)], [end.x, end.y, end.z]], v => { const r = 0.0034 + 0.0022 * sstep(0.2, 0, v) + 0.003 * sstep(0.93, 1, v); return [r, r]; }, 5, 10, K_METAL, 0, SILVER, { ref: V3(1, 0, 0) }), null, O.spoon);
      shadows.push([SPOON[0] + 0.02, SPOON[1] - 0.01, 0.04, 0.07, 0.55]);
    }

    yield;
    // ------------------------------------------------------------ the blue ribbon across the cloth and over the edge, and the bronze medal on it
    {
      const mx = px(575), ringY = TH - 0.14, r = 0.066, silk = col('#55665f');
      const wide = v => [0.0013, lerp(0.037, 0.011, sstep(0.3, 1, v))], o = { ref: V3(1, 0, 0) };
      add(rod([[px(474), TH + 0.003, 0.585], [px(482), TH + 0.003, 0.64], [px(490), TH - 0.002, Z1 + 0.004], [px(525), TH - 0.065, HANG - 0.006], [mx - 0.012, ringY + 0.004, HANG]], wide, 5, 20, K_SILK, 0, silk, o), null, O.ribbon);
      add(rod([[px(712), TH + 0.003, 0.47], [px(704), TH + 0.004, 0.56], [px(698), TH + 0.004, 0.64], [px(688), TH, Z1 - 0.001], [px(677), TH - 0.022, Z1 + 0.01], [px(638), TH - 0.065, HANG - 0.002], [mx + 0.012, ringY + 0.004, HANG]], wide, 5, 20, K_SILK, 0, silk, o), null, O.ribbon);
      const loop = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; loop.push([mx + 0.011 * Math.cos(a), ringY - 0.006 + 0.011 * Math.sin(a), HANG + 0.002]); }
      add(rod(loop, [0.0026, 0.0026], 5, 12, K_METAL, 0, BRONZE), null, O.ribbon);
      add(disc(r, 0.006, K_RELIEF, 0, BRONZE, col('#4b301c'), 0.002), facing(V3(0.06, 0.03, 1).normalize(), mx, ringY - 0.017 - r, HANG - 0.002), O.ribbon);
    }

    yield;
    // ------------------------------------------------------------ the book behind, leaning
    add(slab(0.15, 0.215, 0.034, K_MATTE, 0, col('#2e1a15')), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.2, -0.35, -0.42, 'YXZ')).setPosition(BOOK[0], TH + 0.115, BOOK[1]), O.book);

    yield;
    // ------------------------------------------------------------ his paint on them: one material, one draw call
    // (as canvasTexture paints it, here, so the wear can be done a pass at a time)
    const tex = this.tex = yield* (function* () {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
      g.scale(2, 2); drawAtlas(g); g.setTransform(1, 0, 0, 1, 0, 0);
      yield; g.getImageData(0, 0, 1, 1); yield;      // (the drawing is done on the graphics side when it is first read: that, a step of its own)
      // (the medals' heights, worn: the bronze a little, the silver to a soft head that cannot be read. A box blur three
      // times over is near enough a Gaussian, and smooth, so the light rolls over the relief and never steps)
      const wear = function* (x, r) {
        const im = g.getImageData(x, 256, 256, 256), d = im.data, N = 256, a = new Float32Array(N * N), b = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) a[i] = d[i * 4];
        // (one line at a time, a running sum along it: the edges keep what they have)
        const pass = (src, dst, step, line) => { for (let l = 0; l < N; l++) { const o = l * line; let sum = 0, n = 0; for (let k = 0; k <= r; k++) { sum += src[o + k * step]; n++; }
          for (let i = 0; i < N; i++) { dst[o + i * step] = sum / n; const add = i + r + 1, drop = i - r; if (add < N) { sum += src[o + add * step]; n++; } if (drop >= 0) { sum -= src[o + drop * step]; n--; } } } };
        for (let it = 0; it < 3; it++) { pass(a, b, 1, N); pass(b, a, N, 1); yield; }
        for (let i = 0; i < N * N; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = a[i]; }
        g.putImageData(im, x, 256);
      };
      yield* wear(512, 2); yield* wear(768, 6);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })(); tex.anisotropy = 4;      // (drawn at twice its size: the medals hold together close to)
    const u = this.u = {
      uInv: { value: this.Binv }, uTex: { value: tex }, uWall: { value: wall }, uEmber: { value: 0 }, uIn: { value: 0 }, uKF: { value: new THREE.Vector4() }, uKL: { value: new THREE.Vector4() }, uKey: { value: new THREE.Matrix4() },
      uObj: { value: Array.from({ length: 16 }, () => new THREE.Vector2()) }, uCh: { value: Array.from({ length: NCH }, () => new THREE.Vector3()) },
    };
    const sd = new THREE.Vector2(-SUN.x, -SUN.z).normalize();      // the way the shadows fall along the cloth
    const SHADE = /* glsl */`
float tableShade(vec2 q) {
  vec2 sd = ${v2(sd.x, sd.y)}; float s = 0.0;
${shadows.map(([x, z, r, len, k]) => `  s = max(s, ${f3(k)} * smoothstep(${f3(r * 1.3)}, ${f3(r * 0.6)}, seg(q, ${v2(x, z)}, ${v2(x, z)} + sd * ${f3(len)})));`).join('\n')}
  return s;
}`;
    const tm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: true, forceSinglePass: true });      // (transparent only for its fading up and away)
    tm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aK; attribute vec2 aUv; attribute vec4 aC; uniform mat4 uKey; uniform vec3 uCh[${NCH}];
varying vec3 vK, vOP, vLP, vN; varying vec2 vUv2; varying float vId;
// the chain: where it is s of the way along, and which way it runs there
vec3 chainAt(float s, out vec3 T) {
  float f = clamp(s, 0.0, 1.0) * ${(NCH - 1).toFixed(1)}; int i = int(min(floor(f), ${(NCH - 2).toFixed(1)})); float t = f - float(i);
  vec3 p0 = uCh[max(i - 1, 0)], p1 = uCh[i], p2 = uCh[i + 1], p3 = uCh[min(i + 2, ${NCH - 1})];
  vec3 a = 2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3, b = -p0 + 3.0 * p1 - 3.0 * p2 + p3;
  T = normalize(0.5 * ((p2 - p0) + 2.0 * a * t + 3.0 * b * t * t) + vec3(0.0, 1.0e-5, 0.0));
  return 0.5 * (2.0 * p1 + (p2 - p0) * t + a * t * t + b * t * t * t);
}`)
        .replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vec3 ln = normal;
  int mv = int(aK.y + 0.5);
  if (mv == ${M_KEY}) { transformed = (uKey * vec4(position, 1.0)).xyz; ln = mat3(uKey) * normal; }
  else if (mv == ${M_CHAIN}) {
    vec3 T; vec3 c = chainAt(aUv.y, T);
    vec3 n1 = normalize(cross(T, vec3(1.0, 0.0, 0.0)) + vec3(0.0, 1.0e-4, 0.0)), n2 = normalize(cross(n1, T));
    c += n2 * (aK.z < 0.5 ? -1.0 : 1.0) * ${f3(CH_D)} * sin(3.14159 * aUv.y);
    ln = n1 * position.x + n2 * position.y; transformed = c + ln * ${CH_R.toFixed(4)};
  }
  vK = aK; vUv2 = aUv; vOP = position; vLP = transformed; vN = ln; vId = aC.w;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform mat4 uInv; uniform sampler2D uTex; uniform float uWall, uEmber, uIn; uniform vec4 uKL, uKF; uniform vec2 uObj[16];
varying vec3 vK, vOP, vLP, vN; varying vec2 vUv2; varying float vId;${NOISE}${SHADE}
const vec3 SUN = ${v3g(SUN)}, WIN = ${v3g(WIN)};
// A surface with a height worked into it (h, in metres, at point p): the way it faces now.
vec3 worked(vec3 N, vec3 p, float h) {
  vec3 dpx = dFdx(p), dpy = dFdy(p); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
  return normalize(abs(det) * N - sign(det) * (hx * r1 + hy * r2));
}
// His window, as a polished thing gives it back along r: a small upright light (soft: how blurred the thing leaves it).
float window(vec3 r, float soft) {
  vec3 Wu = normalize(cross(vec3(0.0, 1.0, 0.0), WIN)), Wv = cross(WIN, Wu); float rw = dot(r, WIN); if (rw <= 0.0) return 0.0;
  vec2 ab = vec2(dot(r, Wu), dot(r, Wv)) / rw;
  return (1.0 - smoothstep(0.2 - soft, 0.2 + soft, abs(ab.x))) * (1.0 - smoothstep(0.3 - soft, 0.3 + soft, abs(ab.y)));
}
// Polished metal as he paints it: dark; its own colour only where it gives the lit side of the room back; a little of
// the green cloth from below and a dull light from the right; and (sp) the pale touch that is the window.
void metal(vec3 base, vec3 N, vec3 Vd, float keen, out vec3 c, out vec3 sp) {
  vec3 r = reflect(-Vd, N); float rw = max(dot(r, WIN), 0.0), nl = dot(N, SUN);
  float tone = 0.62 * pow(rw, 2.4) + 0.38 * smoothstep(-0.25, 0.95, nl);
  c = base * (0.09 + 1.5 * tone * tone + 0.35 * tone);
  c += base * vec3(0.55, 0.7, 0.3) * 0.13 * smoothstep(0.0, 0.9, -r.y);
  c += base * 0.2 * pow(max(dot(r, vec3(0.78, 0.2, 0.3)), 0.0), 3.0);
  vec3 pale = mix(base, vec3(1.0, 0.94, 0.78), 0.72) * 2.3;
  sp = pale * (1.3 * window(r, 0.06 + 0.1 * (1.0 - keen)) * keen + 1.0 * pow(rw, 30.0) + 0.14 * pow(rw, 5.0));
}`)
        .replace('#include <opaque_fragment>', `{
  if (vLP.z < -uWall) discard;
  int kind = int(vK.x + 0.5), sub = int(vK.z + 0.5);
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 eye = (uInv * vec4(cameraPosition, 1.0)).xyz, Vd = normalize(eye - vLP), R = reflect(-Vd, N);
  float nl = dot(N, SUN), rw = max(dot(R, WIN), 0.0);
  vec3 base = diffuseColor.rgb, c = vec3(0.0), sp = vec3(0.0), add = vec3(0.0);
  vec2 lv = uObj[int(vId + 0.5)];
  if (kind == ${K_CLOTH}) {
    // velvet: nearly black; mossy where the light lies on the top; a thread of it along the turn of the edge
    float nap = mN(vOP.xz * 150.0 + vOP.y * 110.0), cloud = mN(vOP.xz * 3.3 + 2.0);
    if (sub == 0) {
      vec2 q = vOP.xz;
      float lit = smoothstep(-0.05, 0.6, q.y) * mix(1.0, 0.42, smoothstep(-0.7, 0.7, q.x)) * (0.5 + 0.5 * cloud);
      c = mix(${C('#11130d')}, ${C('#313c18')}, lit);
      c *= 1.0 - 0.85 * tableShade(q);
    } else {
      float v = vUv2.y, tone = dot(N, normalize(vec3(-0.45, 0.5, 0.74)));
      c = mix(${C('#0b0c09')}, ${C('#283018')}, smoothstep(0.25, 1.0, tone) * mix(1.0, 0.5, smoothstep(-0.7, 0.7, vOP.x)));
      c = mix(c, ${C('#313c18')} * (0.55 + 0.45 * cloud), 0.85 * smoothstep(0.14, 0.02, v));
      c *= mix(1.0, 0.6, smoothstep(0.12, 1.0, v));
    }
    c += ${C('#313c18')} * 0.2 * pow(1.0 - abs(dot(N, Vd)), 3.0);
    c *= 0.8 + 0.4 * nap;
  } else if (kind == ${K_METAL}) {
    vec3 Nm = N; float keen = 1.0;
    if (sub == 1) { float h = 0.0017 * smoothstep(0.3, 0.7, mN(vec2(vUv2.x * 44.0, vUv2.y * 30.0) + vId)) + 0.0006 * mN(vUv2 * vec2(150.0, 110.0)); Nm = worked(N, vLP, h); keen = 0.85; }      // chased and raised work
    else if (sub == 2) { Nm = worked(N, vLP, 0.0035 * abs(cos(vUv2.x * 6.2832 * 13.0)) * smoothstep(0.02, 0.2, vUv2.y) * smoothstep(1.0, 0.8, vUv2.y)); }      // gadrooned
    else if (sub == 3) { Nm = worked(N, vLP, 0.0007 * sin(vUv2.y * 260.0)); }
    else if (sub == 4) keen = 1.2;                                                                                                                  // turned on a lathe: fine rings
    metal(base, Nm, Vd, keen, c, sp);
    if (sub == 1) c *= 0.8 + 0.3 * mN(vec2(vUv2.x * 44.0, vUv2.y * 30.0) + vId);
    // (while it winds, its bow takes the warm light full when it is face on to you and loses it edge on: so it is seen to turn)
    if (sub == 4) add = vec3(1.0, 0.74, 0.42) * uKF.w * pow(abs(dot(uKF.xyz, Vd)), 3.0) * smoothstep(${f3(-0.02 * WS)}, ${f3(-0.017 * WS)}, vOP.y);
    if (sub == 4) { c = max(c, base * 0.22); sp += mix(base, vec3(1.0, 0.94, 0.8), 0.6) * 0.35 * pow(max(dot(Nm, normalize(SUN + Vd)), 0.0), 10.0); }      // the key: small, and it has to be seen: it takes the light whichever way it turns
  } else if (kind == ${K_EGG}) {
    // the egg: a cream that goes to umber round its right side, a little light coming back into the shadow; a long soft sheen
    float pore = mN(vUv2 * vec2(190.0, 120.0)), tone = nl * 0.8 + 0.18 + 0.07 * (mN(vUv2 * vec2(9.0, 7.0)) - 0.5);
    c = mix(${C('#2c1e15')}, ${C('#7f6c4f')}, smoothstep(-0.45, 0.22, tone)); c = mix(c, ${C('#c9b185')}, smoothstep(0.15, 0.7, tone)); c = mix(c, ${C('#e2d2ab', 0.03)}, 0.8 * smoothstep(0.6, 1.05, tone));
    c = mix(c, ${C('#6a5238')}, 0.5 * smoothstep(0.35, 0.95, dot(N, vec3(0.86, -0.2, 0.4))) * smoothstep(0.1, -0.4, tone));
    c *= 0.955 + 0.09 * pore;
    c = mix(c, ${C('#4a3018')}, 0.5 * smoothstep(0.1, 0.0, vUv2.y) + 0.45 * smoothstep(0.86, 1.0, vUv2.y));      // (in the shade of its calyx and under its lip)
    sp = vec3(1.0, 0.95, 0.82) * (0.7 * window(R, 0.1) + 0.45 * pow(rw, 5.0));
  } else if (kind == ${K_PEARL}) {
    // mother-of-pearl: a pale buff with a breath of rose and green in it, and his window, broad and soft
    float cloud = mN(vUv2 * vec2(7.0, 5.0) + 3.0), tone = (sub == 0 ? 0.55 + 0.5 * dot(N, normalize(vec3(-0.3, 0.6, 0.75))) : 0.3 + 0.75 * nl) + 0.16 * (cloud - 0.5);
    c = mix(${C('#3d3024')}, ${C('#95876e')}, smoothstep(0.0, 0.6, tone)); c = mix(c, ${C('#c9bf9f', 0.03)}, smoothstep(0.55, 1.1, tone));
    vec3 hue = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.4 * dot(N, Vd) + 0.9 * cloud));
    c *= 0.9 + 0.22 * (hue - 0.5);
    if (sub == 0) c *= mix(0.5, 1.0, smoothstep(1.0, 0.45, vUv2.y)) * (0.9 + 0.2 * mN(vec2(vUv2.x * 40.0, vUv2.y * 6.0)));
    sp = vec3(1.0, 0.97, 0.88) * (0.6 * window(R, 0.16) + 0.35 * pow(rw, 6.0)) * (0.8 + 0.4 * hue);
  } else if (kind == ${K_WOOD}) {
    // the cup's own outside, and its cover: turned, brown as copper, polished
    float ringv = sin(vUv2.y * (sub == 1 ? 44.0 : 60.0)), grain = mN(vec2(vUv2.x * 5.0, vUv2.y * 60.0));
    vec3 Nw = worked(N, vLP, 0.0004 * ringv);
    float tone = 0.5 * pow(max(dot(reflect(-Vd, Nw), WIN), 0.0), 2.0) + 0.5 * smoothstep(-0.3, 0.95, dot(Nw, SUN));
    c = base * (0.12 + 1.4 * tone) * (0.85 + 0.3 * grain);
    c *= 1.0 - 0.18 * smoothstep(0.7, 1.0, ringv);
    sp = vec3(1.0, 0.86, 0.62) * (0.5 * window(reflect(-Vd, Nw), 0.1) + 0.2 * pow(rw, 16.0));
  } else if (kind == ${K_AGATE}) {
    // agate: brown, clouded and veined, with a wet light on it
    float vein = mN(vec2(vUv2.x * 9.0 + 2.0 * mN(vUv2 * 4.0), vUv2.y * 5.0)), speck = mN(vUv2 * vec2(60.0, 40.0));
    float tone = 0.3 + 0.7 * smoothstep(-0.4, 0.9, nl);
    c = mix(${C('#2a1a12')}, ${C('#5e3e28')}, vein) * (0.25 + 1.2 * tone) * (0.9 + 0.2 * speck);
    c = mix(c, ${C('#8f6a48')} * tone, 0.35 * smoothstep(0.62, 0.8, vein));
    sp = vec3(1.0, 0.92, 0.78) * (0.5 * window(R, 0.07) + 0.15 * pow(rw, 14.0));
  } else if (kind == ${K_LACQ}) {
    // black lacquer, and the gold laid on it
    float tone = 0.3 + 0.7 * smoothstep(-0.3, 0.9, nl);
    c = ${C('#12100d')} * (0.5 + 0.9 * tone) + ${C('#3a3428')} * 0.35 * pow(rw, 3.0);
    if (sub == 0) {
      float uu = fract(vUv2.x + 0.5), y = vOP.y - ${f3(TH)};
      vec2 d = vec2((uu - 0.5) / 0.3, (y / ${f3(BOX_H)} - 0.45) / 0.42);
      if (abs(d.x) < 1.0 && abs(d.y) < 1.0) { vec3 g = texture2D(uTex, ${region(256, 0, 256, 128, 'd')}).rgb; c += g * (0.3 + 1.1 * tone) * 0.8; }
      c *= 1.0 - 0.5 * smoothstep(0.004, 0.001, abs(y - 0.132));
    } else {
      c += ${C('#a37c33')} * (0.3 + tone) * 0.5 * smoothstep(0.62, 0.7, mN(vOP.xz * 46.0)) * smoothstep(0.03, 0.09, length(vOP.xz - ${v2(BOX[0], BOX[1])}));
    }
    sp = vec3(1.0, 0.95, 0.85) * (0.55 * window(R, 0.04) + 0.12 * pow(rw, 30.0));
  } else if (kind == ${K_DIAL}) {
    vec3 d = texture2D(uTex, ${region(0, 0, 256, 256)}).rgb; float tone = 0.35 + 0.65 * smoothstep(-0.2, 0.9, nl);
    c = d * (0.2 + 0.95 * tone);
    sp = vec3(1.0, 0.96, 0.86) * (0.35 * window(R, 0.2) + 0.25 * pow(rw, 8.0)) * (0.4 + d.g);
  } else if (kind == ${K_RELIEF}) {
    // a medal: a height, and his light across it
    float h = texture2D(uTex, sub == 0 ? ${region(256, 128, 128, 128)} : ${region(384, 128, 128, 128)}).r;
    vec3 Nm = worked(N, vLP, 0.0075 * h);
    metal(base, Nm, Vd, 0.6, c, sp);
    float rake = smoothstep(-0.2, 0.9, dot(Nm, SUN));
    c = base * (0.16 + 1.25 * rake * rake + 0.5 * h * rake); sp *= 0.6 + 0.8 * h;
  } else if (kind == ${K_SILK}) {
    // the ribbon: watered blue-grey silk, its long lights where it turns
    float along = vUv2.y, water = mN(vec2(along * 26.0, vUv2.x * 3.0)) - 0.5, tone = nl + 0.5 * water + 0.25 * sin(along * 17.0 + 1.0);
    c = mix(${C('#141a18')}, ${C('#394843')}, smoothstep(-0.5, 0.35, tone)); c = mix(c, ${C('#6c827c', 0.03)}, smoothstep(0.3, 1.0, tone));
    c *= 0.9 + 0.2 * mN(vec2(vUv2.x * 9.0, along * 300.0));
    sp = ${C('#c8dcd4', 0)} * 0.35 * pow(max(dot(N, normalize(SUN + Vd)), 0.0), 18.0);
  } else if (kind == ${K_MATTE}) {
    // paper, wax, coral, enamel, leather, tallow: its own colour, turned to the light; a wet touch on what is polished
    float tone = nl + 0.14 * (mN(vOP.xz * 70.0 + vOP.y * 50.0) - 0.5);
    c = base * (0.13 + 1.15 * smoothstep(-0.45, 0.95, tone));
    if (sub > 0) sp = mix(base, vec3(1.0, 0.92, 0.8), 0.65) * (0.9 * pow(max(dot(N, normalize(SUN + Vd)), 0.0), sub == 2 ? 60.0 : 34.0) + 0.3 * window(R, 0.12));
  } else if (kind == ${K_LID}) {
    // the watch's lid, open: its rim, the red inside it, and the dark of its glass, which holds his window
    float rr = length(vUv2);
    c = mix(${C('#0e0c0a')}, ${C('#8a3a22')} * (0.35 + 0.8 * smoothstep(-0.2, 0.9, nl)), smoothstep(0.7, 0.74, rr) * (0.75 + 0.25 * mN(vUv2 * 9.0)));
    c = mix(c, ${C('#8f876e')} * (0.2 + smoothstep(-0.2, 0.9, nl)), smoothstep(0.9, 0.93, rr));
    vec2 w = (vUv2 - vec2(-0.2, 0.22)) * mat2(0.97, 0.26, -0.26, 0.97); w.x += 0.25 * w.y;
    float pane = (1.0 - smoothstep(0.08, 0.2, abs(w.x))) * (1.0 - smoothstep(0.12, 0.27, abs(w.y))) * (1.0 - smoothstep(0.6, 0.7, rr));
    pane *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.05, abs(w.y + 0.02)));
    float arc = smoothstep(0.1, 0.0, abs(rr - 0.6)) * smoothstep(0.2, 0.9, dot(normalize(vUv2 + 1.0e-4), vec2(0.55, -0.83)));
    sp = vec3(1.0, 0.96, 0.84) * (1.25 * pane + 0.22 * arc + 0.5 * smoothstep(0.9, 0.95, rr) * pow(rw, 6.0));
  } else if (kind == ${K_CHAIN}) {
    // the chain: links too small to make, painted as he paints them, a light and a dark to each
    float lk = fract(vUv2.y * 30.0 + (sub == 0 ? 0.0 : 0.5)), on = smoothstep(0.08, 0.2, lk) * smoothstep(0.95, 0.8, lk);
    metal(base, N, Vd, 0.8, c, sp);
    c = c * (0.5 + 1.2 * on) + base * 0.5 * on * smoothstep(-0.3, 0.8, nl); sp = (sp + vec3(1.0, 0.95, 0.85) * 0.7 * pow(max(nl, 0.0), 2.0)) * on * smoothstep(0.3, 0.5, lk) * smoothstep(0.8, 0.6, lk) * 1.8;
  } else {
    // the wick, and the ember on it
    c = base * 0.5; add = ${C('#ff5a1e', 0)} * 2.2 * uEmber * smoothstep(0.45, 1.0, vUv2.y);
  }
  // (the key, while it is about its work, has a small warm light with it: what it passes is seen by it)
  vec3 kd = vLP - uKL.xyz; float kl = uKL.w / (1.0 + dot(kd, kd) * 60.0); if (kind == ${K_METAL} && sub == 4) kl *= 0.9;      // (and on the key itself: it is what is to be seen)
  outgoingLight = (c * (mix(0.004, 1.0, lv.x) + 1.5 * kl * vec3(1.0, 0.9, 0.72)) + sp * (lv.y + kl)) * ${KEY.toFixed(2)} + add;
  // (it comes up out of his dark, in the dark's own colour, and goes back into it the same way: never a black cut-out)
  outgoingLight = max(outgoingLight, ${C('#0f0d0a')}); diffuseColor.a = uIn;
}
#include <opaque_fragment>`);
    };
    tm.customProgramCacheKey = () => 'roestraeten-table';
    tm.atlas = tex;      // (so that the kit, letting the show go, lets the canvas go with it)
    this.things = new THREE.Mesh(merge(parts), tm); this.things.name = 'table-heirlooms';
    this.tris = this.things.geometry.index.count / 3;
    this.things.matrixAutoUpdate = false; this.things.matrix.copy(this.B); this.things.matrixWorldNeedsUpdate = true;
    this.things.renderOrder = 10;      // (after his dark: fading up, it is laid over the dark and not over the lit wall behind it)
    L.add(this.things);
    yield;

    // ------------------------------------------------------------ his dark behind it, the shade on the boards, the patch of light
    const soft = [];
    // (his dark is laid over the floor, the skirting and the wall, as far as the room goes, and no further)
    const R = L.room; let left = 3.0, right = 3.0, deep = 3.2, up = 3.6;
    if (R) {
      const a = Math.abs(L.tx) > 0.5 ? [(R.x0 - L.cx) * L.tx, (R.x1 - L.cx) * L.tx] : [(R.z0 - L.cz) * L.tz, (R.z1 - L.cz) * L.tz];
      left = Math.min(left, -Math.min(a[0], a[1]) - 0.08); right = Math.min(right, Math.max(a[0], a[1]) - 0.08);
      deep = Math.min(deep, (Math.abs(L.nx) > 0.5 ? Math.max((R.x0 - L.cx) * L.nx, (R.x1 - L.cx) * L.nx) : Math.max((R.z0 - L.cz) * L.nz, (R.z1 - L.cz) * L.nz)) - 0.05);
      up = Math.min(up, (R.ceil || R.h || 4) - 0.25);
    }
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), 0.022, lerp(deep, -wall + 0.01, vv)), P_FLOOR));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, up, vv), -wall + 0.006), P_DARK));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, 0.44, vv), 0.04), P_DARK));      // (the skirting stands out from the wall: it is shaded too)
    // (the wall labels keep their light, and a little of the wall's round them)
    const labels = [];
    try {
      const cards = L.k.museum.cards, M = new THREE.Matrix4(), Pp = new THREE.Vector3(), Qq = new THREE.Quaternion(), Sc = new THREE.Vector3();
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || a.i == null || labels.length >= 4) continue;
        cards.getMatrixAt(a.i, M); M.decompose(Pp, Qq, Sc); if (Sc.x < 0.01) continue;
        const q = L.local(Pp.x, Pp.z); if (Math.abs(q.out) > 0.3 || q.u < -left - 0.3 || q.u > right + 0.3) continue;
        labels.push(new THREE.Vector4(q.u, Pp.y - L.y, Sc.x / 2 + 0.045, Sc.y / 2 + 0.045));
      }
    } catch (e) { /* (no labels to keep) */ }
    while (labels.length < 4) labels.push(new THREE.Vector4(99, 99, 1, 1));
    const gu = this.gu = { uDk: { value: 0 }, uB: { value: 0 }, uOut: { value: 0 }, uLab: { value: 0.6 }, uSpot: { value: new THREE.Vector4(0, 0, 0, 0) }, uLabel: { value: labels } };
    const gm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, gu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aK; varying vec3 vOP; varying float vPart;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPart = aK.x; vOP = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uDk, uB, uOut, uLab; uniform vec4 uSpot; uniform vec4 uLabel[4];
varying vec3 vOP; varying float vPart;${NOISE}
vec3 gCol, gAdd; float gA;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  gAdd = vec3(0.0); gCol = vec3(0.0); gA = 0.0;
  if (vPart < 0.5) {
    // his ground: near black, a little warmer low on the right; a depth of shade laid on the wall round the picture,
    // broken at its edge
    float x = vOP.x, y = vOP.y, n1 = mN(vec2(x, y) * 1.7) - 0.5, n2 = mN(vec2(x * 13.0, y * 8.0));
    float d = length(vec2(x / 2.9, (y - 0.9) / (y > 0.9 ? 2.3 : 1.7))), sh = 1.0 - smoothstep(0.08, 1.0, d + 0.06 * n1);
    float halo = 1.0;
    for (int i = 0; i < 4; i++) { vec2 lq = abs(vec2(x, y) - uLabel[i].xy) - uLabel[i].zw; halo *= mix(uLab, 1.0, smoothstep(0.0, 0.05, max(lq.x, lq.y))); }
    float low = 1.0 + 3.0 * uB * (1.0 - smoothstep(${f3(SX + 0.1)}, ${f3(SX + 0.9)}, abs(x - 0.04))) * (1.0 - smoothstep(0.2, 0.28, y));      // (deeper over the skirting behind the table and either side of it, in step with the table's coming up and going: it is never a dark slot of its own)
    gA = 1.0 - exp(-7.0 * uDk * halo * low * pow(sh, 1.8) * (vOP.z > 0.0 ? 1.0 - smoothstep(0.14, 0.44, y) : 1.0));
    float warm = smoothstep(-0.3, 0.9, x + 0.2 * n1) * smoothstep(1.9, 0.8, x) * smoothstep(1.5, 0.5, y);
    gCol = mix(${C('#0b0a08')}, ${C('#211c12')}, 0.7 * warm) * (0.8 + 0.4 * n2);
  } else {
    // the floor goes down into the same dark, deepest at the wall's foot; in it the shade the table stands in; and,
    // once the watch runs, the patch of his window that its glass throws down
    float n1 = mN(vOP.xz * 1.9 + 5.0) - 0.5;
    float foot = 1.0 - smoothstep(0.2, 1.0, length(vec2(vOP.x / 2.6, max(vOP.z, 0.0) / 2.7)) + 0.14 * n1);
    float dusk = 1.0 - exp(-5.0 * uDk * foot * foot * foot);
    vec2 e = abs(vec2(vOP.x - 0.08, vOP.z) - vec2(0.0, ${f3((Z1 - wall) / 2)})) - vec2(${f3(SX + 0.03)}, ${f3((Z1 + wall) / 2 + 0.03)});
    float dist = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
    float shade = 0.75 * (1.0 - smoothstep(-0.02, 0.3, dist)) * uOut;
    gA = 1.0 - (1.0 - dusk) * (1.0 - shade); gCol = ${C('#090807')};
    if (uSpot.z > 0.002) {
      vec2 q = (vOP.xz - uSpot.xy) * mat2(0.93, 0.37, -0.37, 0.93) / vec2(0.09, 0.064);
      q += 0.16 * (vec2(mN(q * 2.3 + 1.0), mN(q * 2.3 + 7.0)) - 0.5);
      float box = length(max(abs(q) - 0.45, 0.0)), pane = 1.0 - smoothstep(0.0, 0.6, box);
      pane *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.2, abs(q.x))) - 0.3 * (1.0 - smoothstep(0.0, 0.2, abs(q.y)));
      float halo = exp(-dot(q, q) * 0.4);
      gAdd = vec3(1.0, 0.9, 0.68) * uSpot.z * (0.4 * pane + 0.1 * halo) * (0.93 + 0.14 * mN(vOP.xz * 130.0));
    }
  }`)
        .replace('#include <opaque_fragment>', '  outgoingLight = gCol * gA + gAdd; diffuseColor.a = gA;\n#include <opaque_fragment>');
    };
    gm.customProgramCacheKey = () => 'roestraeten-dark';
    this.soft = new THREE.Mesh(merge(soft), gm); this.soft.name = 'dark-shade-light';
    this.tris += this.soft.geometry.index.count / 3;
    this.soft.matrixAutoUpdate = false; this.soft.matrix.copy(this.B); this.soft.matrixWorldNeedsUpdate = true; this.soft.renderOrder = 9;
    L.add(this.soft);

    // ------------------------------------------------------------ the chain's line and the key's places
    {
      // (it hangs between the coral's end and the ribbon, well to the left of the medal, and what swing it has it
      // takes to the left first: at its furthest right its tip is a hand's width short of the medal's rim)
      const fast = this.fast, edge = this.edge = V3(fast.x - 0.02, TH + CH_R, Z1 + 0.004);
      this.run = fast.distanceTo(edge); this.drop = 0.06; this.len = this.run + this.drop;
      this.rest = V3(edge.x, TH - this.drop, HANG);                                     // the key's top, hanging
      this.seat = this.dial.clone().addScaledVector(this.up, KEY_L + 0.0015);           // and standing on the dial
      this.over = this.seat.clone().addScaledVector(this.up, 0.05);
      // (as he has it: hanging at a slant, its tip down to the right and a little out from the cloth, its bow half turned)
      this.qHang = new THREE.Quaternion().setFromUnitVectors(V3(0, -1, 0), V3(Math.sin(0.72), -Math.cos(0.72), 0.16).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), 0.35));
      this.qWind = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), this.up);
      this.kp = new THREE.Vector3(); this.kq = new THREE.Quaternion(); this.pts = u.uCh.value;
    }

    // ------------------------------------------------------------ the sounds, on the show's clock: there is only the watch
    const s = this.sc = score(L);
    T_TICK.forEach((t, i) => this.tick(s, t, 0.9 - 0.14 * i, i % 2 === 0, 1 - 0.05 * i));
    s.hit(T_STIR, { d: 0.03, vol: 0.006, hp: 6200 }); s.hit(T_STIR + 0.09, { d: 0.025, vol: 0.005, hp: 6800 });      // the chain stirs
    for (let i = 0; i < 6; i++) s.hit(T_UP[0] + 0.08 + i * 0.1, { d: 0.02, vol: 0.004, hp: 6000 + 300 * (i % 3) });   // and runs over the edge
    s.hit(T_SEAT, { d: 0.02, vol: 0.012, bp: 2600, q: 3 }); s.note(T_SEAT, 1760, 0.05, { type: 'sine', vol: 0.004, attack: 0.002 });
    s.hit(T_OUT, { d: 0.02, vol: 0.008, bp: 2200, q: 3 });
    for (let i = 0; i < 5; i++) s.hit(T_DROP[0] + 0.05 + i * 0.07, { d: 0.02, vol: 0.004, hp: 6000 + 300 * (i % 3) });
    const beat = []; this.tick({ hit: (t, o) => beat.push({ t, noise: true, ...o }), note: (t, f, d, o) => beat.push({ t, f, d, ...o }) }, 0, 1, true, 1); this.tick({ hit: (t, o) => beat.push({ t, noise: true, ...o }), note: (t, f, d, o) => beat.push({ t, f, d, ...o }) }, BEAT, 0.8, false, 1);
    s.loop(T_GO, BEAT * 2, beat);
    s.done();

    // (the ratchet is not on the score: it goes with the turning, four quick bursts, a little tighter each turn; or, with
    // motion reduced, slowly through the one slow turn)
    this.clicks = [[], []];
    T_WIND.forEach((t, i) => { for (let j = 0; j < 6; j++) this.clicks[0].push({ t: t + 0.02 + j * 0.04, d: 0.016, vol: 0.016 + 0.001 * j, bp: 1650 + 170 * i + 25 * j, q: 5 }); });
    for (let j = 0; j < 12; j++) this.clicks[1].push({ t: T_WIND[0] + 0.08 + j * 0.11, d: 0.016, vol: 0.011, bp: 1650 + 45 * j, q: 5 });

    this.at = 0; this.hold = null; this.clkT = 0; this.hide();
  },

  // One tick of the watch, onto a score: a hair of noise and a small bright note; k how loud; the two sides of the
  // escapement a little apart in pitch (hi), and lower as it runs down (p).
  tick(s, t, k, hi, p) {
    s.hit(t, { d: 0.012, vol: 0.02 * k, hp: (hi ? 5200 : 4300) * p, attack: 0.001 });
    s.note(t, (hi ? 3320 : 2790) * p, 0.04, { type: 'sine', vol: 0.007 * k, attack: 0.001 });
  },

  // ---------------------------------------------------------------- the key and its chain, by the show's clock
  // At clock t: where the key's bow is (kp), how it is turned (kq), how far the chain has left the table's edge for the
  // air (returns 0: draped over the edge; 1: free between the watch and the key), and the swing of what hangs (o.sw).
  keyAt(t, calm, o) {
    const V = this.V, kp = this.kp, kq = this.kq, slow = calm ? 0.5 : 1;
    let free = 0, sw = 0, spin = 0;
    if (t < T_STIR) { kp.copy(this.rest); kq.copy(this.qHang); }
    else if (t < T_UP[0]) { sw = (calm ? 0.03 : 0.07) * Math.sin((t - T_STIR) * 42) * Math.exp(-(t - T_STIR) * 9); kp.copy(this.rest); kq.copy(this.qHang); }
    else if (t < T_OUT) {
      // up over the edge in a curve, to stand over the dial; down into it; and the four turns
      const a = ease.inOut(ramp(t, T_UP[0], T_UP[1])), b = 1 - a, mid = V.v.set(this.edge.x + 0.03, TH + 0.34, Z1 + 0.1);
      kp.set(0, 0, 0).addScaledVector(this.rest, b * b).addScaledVector(mid, 2 * a * b).addScaledVector(this.over, a * a);
      kp.lerp(this.seat, ease.inOut(ramp(t, T_UP[1], T_SEAT)));
      kq.copy(this.qHang).slerp(this.qWind, sstep(0.15, 0.9, a)); free = sstep(0.05, 0.6, a);
      if (calm) spin = TAU * ease.smooth(ramp(t, T_WIND[0], T_OUT - 0.08));      // (one slow turn, where it is else four quick ones)
      else for (const tw of T_WIND) spin += PI * ease.out(ramp(t, tw, tw + WIND));
    } else if (t < T_DROP[1]) {
      // let go: lifted out, and back over the edge to hang
      const a = ease.in(ramp(t, T_DROP[0], T_DROP[1])) * 0.55 + 0.45 * ramp(t, T_DROP[0], T_DROP[1]), b = 1 - a, mid = V.v.set(this.edge.x - 0.03, TH + 0.2, Z1 + 0.22);      // (out in front and over to the left, clear of the cloth's edge and the ribbon)
      kp.copy(this.seat).lerp(this.over, ease.smooth(ramp(t, T_OUT, T_DROP[0])));
      if (a > 0) { V.w.copy(kp); kp.set(0, 0, 0).addScaledVector(V.w, b * b).addScaledVector(mid, 2 * a * b).addScaledVector(this.rest, a * a); }
      kq.copy(this.qWind).slerp(this.qHang, sstep(0.1, 0.7, a)); free = 1 - sstep(0.45, 1, a); spin = 4 * PI;
    } else {
      // and it swings there, less and less
      const q = (t - T_DROP[1]) * slow; sw = -(calm ? 0.06 : 0.12) * Math.exp(-q * 0.85) * Math.sin(q * TAU / 0.82);
      kp.copy(this.rest); kq.copy(this.qHang);
    }
    if (spin) kq.multiply(V.q.setFromAxisAngle(V.y.set(0, 1, 0), -spin));
    o.free = free; o.sw = sw; return o;
  },
  // The chain's line, from where it is made fast to the key's bow: draped along the cloth, over the edge and down
  // (swinging by sw about the edge), or free in the air, or part way between. Sets the key's place from the swing.
  chain(free, sw) {
    const pts = this.pts, V = this.V, fast = this.fast, edge = this.edge, kp = this.kp, n = NCH - 1;
    if (sw) { kp.set(edge.x + Math.sin(sw) * this.drop, TH - Math.cos(sw) * this.drop, HANG); }
    const slack = Math.max(0, this.len - fast.distanceTo(kp)), d = Math.max(0.02, fast.distanceTo(kp)), sag = Math.sqrt(0.375 * d * slack);
    for (let i = 0; i <= n; i++) {
      const s = i / n, l = s * this.len, p = pts[i];
      // draped
      if (l < this.run) { const q = l / this.run; p.lerpVectors(fast, edge, q); p.y = Math.max(TH + CH_R, lerp(fast.y, TH + CH_R, sstep(0, 0.3, q))); }
      else { const q = (l - this.run) / this.drop; p.set(lerp(edge.x, kp.x, q), lerp(edge.y, kp.y, q), lerp(edge.z, HANG, sstep(0, 0.25, q))); }
      if (free > 0) {
        // free: a curve from the watch to the bow, sagging by what slack there is, lying on the cloth where it reaches it
        const b = 1 - s; V.w.set(0, 0, 0).addScaledVector(fast, b * b).addScaledVector(kp, s * s);
        V.w.x += 2 * s * b * ((fast.x + kp.x) / 2 + 0.03); V.w.y += 2 * s * b * ((fast.y + kp.y) / 2 - 2 * sag); V.w.z += 2 * s * b * ((fast.z + kp.z) / 2 + 0.03);
        if (V.w.z < Z1 - 0.01) V.w.y = Math.max(V.w.y, TH + CH_R);
        p.lerp(V.w, free);
      }
    }
    pts[n].copy(kp);
  },

  // ---------------------------------------------------------------- the light on each thing, by the show's clock
  // lv[i]: how far thing i has come up out of the dark (x), and how bright its touches of the window are (y).
  levels(t, calm) {
    const lv = this.u.uObj.value, go = t - T_GO;
    let W = 0;
    if (calm) W = ease.smooth(ramp(t, T_WIND[0], T_WIND[3] + WIND + 0.5));
    else for (const tw of T_WIND) W += 0.25 * ease.outBack(ramp(t, tw + 0.02, tw + WIND + 0.08));
    const hush = 1 - 0.3 * sstep(T_TICK[3] + 0.3, T_STIR, t) * (1 - sstep(T_WIND[0], T_WIND[0] + 0.25, t));
    const n = Math.floor((go - 1.5) / 1), who = n >= 0 ? ROUND[n % ROUND.length] : -1, f = go - 1.5 - n;
    for (let i = 0; i < 16; i++) {
      const tk = T_TICK[FIRST[i]];
      let gl = 1.25 * sstep(tk - 0.02, tk + (calm ? 0.7 : 0.2), t) * hush, bd = 0.2 * sstep(tk + 0.05, tk + 0.9, t) * (0.5 + 0.5 * hush);
      bd = lerp(bd, 0.94, W); gl = lerp(gl, 1, clamp01(W));
      const g = go - FAR[i] * 0.55;
      if (g > 0) { bd = lerp(bd, 1, sstep(0, 0.4, g)); if (!calm) gl *= 1 + 0.75 * Math.exp(-g * 1.7) * sstep(0, 0.12, g); }
      if (i === who) gl *= 1 + (calm ? 0.2 : 0.6) * Math.pow(Math.sin(PI * clamp01(f / (calm ? 1 : 0.8))), 2);
      lv[i].set(bd, gl);
    }
    // (the key shows itself as it stirs; the cloth has no touches of the window in it)
    lv[O.key].y = Math.max(lv[O.key].y * (1 - 0.5 * sstep(T_GO, T_GO + 1.5, t)), 1.25 * sstep(T_STIR, T_STIR + 0.2, t) * (1 - 0.65 * sstep(T_GO, T_GO + 1.5, t)));      // (hanging again, it is his dark iron, a touch of light on it and no more)
    lv[O.key].x = Math.max(lv[O.key].x, 0.5 * sstep(T_STIR, T_STIR + 0.3, t));
    lv[O.watch].x = Math.max(lv[O.watch].x, 0.4 * sstep(T_STIR, T_UP[1], t));
    // (nothing of it is to be seen until his dark has closed behind it: then it comes up by its own lights)
    const vis = calm ? 1.0 : 0.5, upk = sstep(vis + 0.05, vis + (calm ? 0.6 : 0.35), t); if (upk < 1) for (const q of lv) q.multiplyScalar(upk);
    return W;
  },

  // The table is soft to the toy: it is eased out round it (never stopped dead), so nothing on the cloth is driven through.
  soften(L, dt) {
    const G = L.k.G, v = G.vehicle;
    if (L.quiet || dt <= 0 || G.state !== 'play' || !v || !v.group.visible || Math.abs(v.pos.y - L.y) > 0.45) return;
    for (const [x, z, r] of SOFT) {
      const p = L.floor(x, z, this.V.v), dx = v.pos.x - p.x, dz = v.pos.z - p.z, d = Math.hypot(dx, dz), reach = r + (v.radius || 0.19);
      if (d >= reach || d < 1e-4) continue;
      const nx = dx / d, nz = dz / d, k = Math.min(1, dt * 10), into = v.vel.x * nx + v.vel.z * nz;
      v.pos.x += nx * (reach - d) * k; v.pos.z += nz * (reach - d) * k;
      if (into < 0) { v.vel.x -= nx * into * k; v.vel.z -= nz * into * k; }
    }
  },

  hide() { this.things.visible = false; this.soft.visible = false; },
  start(L, resumed) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live(L) || (resumed && !this.begun)) { this.wait = true; L.group.visible = false; return; }      // (not built yet: held)
    this.wait = false; this.begun = true;
    this.sc.from(0); this.hold = null; this.clkT = 0;
  },
  back(L) {
    if (!this.begun) return;
    this.hold = { t: this.at, kp: this.kp.clone(), kq: this.kq.clone(), free: this.lo ? this.lo.free : 0, dk: this.gu.uDk.value, out: this.gu.uOut.value, spot: this.gu.uSpot.value.z };
    // (the watch, if it has been wound, goes on a moment in the dark)
    if (!L.quiet && this.at > T_GO) { const v = L.voice(); for (let i = 0; i < 9; i++) { const k = (1 - i / 9) * (L.calm ? 0.6 : 1); v.note(i % 2 ? 2790 : 3320, 0.04, { at: 0.05 + i * BEAT, vol: 0.007 * k, type: 'sine', attack: 0.001 }); } }
  },
  end() { this.wait = false; if (this.begun) this.hide(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); if (this.done === true) this.hide(); this.at = 0; this.hold = null; },

  update(L, dt) {
    if (this.held(L)) return;
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) { this.hide(); return; }
    const calm = L.calm, u = this.u, gu = this.gu, lo = this.lo || (this.lo = {});
    const t = showing ? (this.at = L.t) : this.at;
    const voice = L.voice(); voice.level = calm ? 0.55 : 1; voice.place();
    this.things.visible = true; this.soft.visible = true;
    if (showing) this.sc.play(t);
    if (showing && !L.quiet) { for (const c of this.clicks[calm ? 1 : 0]) if (c.t > this.clkT && c.t <= t + 0.12) noise(voice, c.t - t, c); this.clkT = t + 0.12; }
    if (showing && !TOLD && !L.quiet && t > T_WIND[0] + 0.25) { TOLD = true; L.k.say('The key winds the watch.', 3); }

    // ---- each thing's light
    this.levels(t, calm);
    const lv = u.uObj.value;
    const vis = calm ? 1.0 : 0.5; let dk = ease.smooth(ramp(t, 0, vis)), out = ramp(t, 0.1, 1.2), tin = sstep(vis - 0.08, vis + (calm ? 0.6 : 0.35), t), kl = sstep(T_STIR, T_STIR + 0.3, t) * (1 - sstep(T_DROP[1], T_DROP[1] + 1.2, t)) * (calm ? 0.8 : 1), spot = sstep(T_GO + 0.05, T_GO + (calm ? 1.4 : 0.55), t), ember = sstep(vis, vis + 0.5, t) * (0.75 + (calm ? 0 : 0.25 * Math.sin(t * 2.1))) * (1 - 0.55 * sstep(T_GO, T_GO + 6, t));

    // ---- the key, and its chain
    this.keyAt(t, calm, lo);
    if (back) {
      // the lights go out from the far things inwards, the watch last; whatever the key was doing, it goes home to hang
      const R_ = L.ret, h = this.hold || { dk: 1, out: 1, spot: 0, free: 0, kp: this.rest, kq: this.qHang };
      for (let i = 0; i < 16; i++) { const a = 0.34 * (1 - FAR[i]), k = 1 - sstep(a, a + 0.24, R_); lv[i].x *= k; lv[i].y *= k * k; }
      dk = h.dk * (1 - ease.smooth(ramp(R_, 0.66, 1))); out = h.out * (1 - ramp(R_, 0.4, 0.62)); tin *= 1 - sstep(0.5, 0.66, R_); kl *= 1 - sstep(0, 0.3, R_); spot = h.spot * (1 - sstep(0, 0.3, R_)); ember *= 1 - sstep(0.3, 0.58, R_);
      const home = ease.inOut(ramp(R_, 0, 0.45));
      if (t >= T_UP[0] && t < T_DROP[1]) {
        // (lifted out along the dial's axis first, if it is in the dial; then out in front and over to hang)
        const lift = this.V.w.copy(h.kp).addScaledVector(this.up, 0.07 * (t >= T_UP[1] - 0.1 && t < T_DROP[0] ? 1 : 0) * ease.smooth(ramp(R_, 0, 0.16)));
        const g = ease.inOut(ramp(R_, 0.12, 0.5)), b = 1 - g, mid = this.V.v.set(this.edge.x - 0.03, TH + 0.2, Z1 + 0.22);
        this.kp.set(0, 0, 0).addScaledVector(lift, b * b).addScaledVector(mid, 2 * g * b).addScaledVector(this.rest, g * g);
        this.kq.copy(h.kq).slerp(this.qHang, sstep(0.1, 0.7, g)); lo.free = h.free * (1 - sstep(0.3, 1, home)); lo.sw = 0;
      } else lo.sw *= 1 - home;
    }
    this.chain(lo.free, lo.sw);
    // (hanging, the key leans with the swing of its chain)
    if (lo.sw) this.kq.premultiply(this.V.q.setFromAxisAngle(this.V.z.set(0, 0, 1), lo.sw));
    u.uKey.value.compose(this.kp, this.kq, this.V.one);

    gu.uDk.value = dk; gu.uOut.value = out; u.uEmber.value = ember; u.uIn.value = tin; gu.uB.value = tin; this.things.visible = tin > 0.001;
    gu.uLab.value = lerp(0.6, 0.12, sstep(0.2, 0.9, lv[O.cup].x));      // (the label next to it sits down a little while the table is dark)
    u.uKL.value.copy(this.V.w.set(0, -KEY_L * 0.5, 0).applyQuaternion(this.kq).add(this.kp)); u.uKL.value.w = kl;
    u.uKF.value.copy(this.V.w.set(0, 0, 1).applyQuaternion(this.kq)); u.uKF.value.w = 0.55 * (calm ? 0.4 : 1) * kl * sstep(T_UP[1], T_SEAT, t) * (1 - sstep(T_OUT, T_DROP[0], t)) * (back ? 1 - sstep(0, 0.2, L.ret) : 1);
    // ---- the patch of his window on the floor: where the watch glass throws it, trembling with the tick
    const beat = (t - T_GO) / BEAT, since = beat - Math.floor(beat), shake = calm || t < T_GO ? 0 : 0.0035 * Math.exp(-since * 5) * (Math.floor(beat) % 2 ? 1 : -1);
    gu.uSpot.value.set(this.glass.x - 0.3 + 0.012 * Math.sin(t * 0.7) + shake, 0.95 + 0.008 * Math.sin(t * 0.9 + 1) + shake * 0.6, spot * (calm ? 0.8 : 1), 0);
    this.soften(L, dt);
    if (back && L.ret >= 1) this.hide();
  },
});
