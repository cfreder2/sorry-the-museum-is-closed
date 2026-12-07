// Juan de Zurbarán, Flowers and Fruit in a Porcelain Bowl (c. 1645), Gallery 234. The word: ripe.
//
// A fluted Chinese bowl heaped with pears on a stone block, against his near-black: a branch of quinces up at the left,
// red carnations, white lilies and two white roses behind the heap, two big orange carnations at the right, jasmine
// laid on the ledge and hanging from the bowl, its five-petalled flowers white on their faces and pink on their backs.
// The museum's note: long thought his father's, now his, "exquisitely painted", "precise, sensuous application of
// paint and dramatic lighting", and the porcelain an expensive import for a wealthy buyer. It is a picture of fruit at
// the moment it is best: every pear has its red cheek on the side his light comes from, and one of them, at the front
// of the heap, has rolled over the rim and hangs there stalk down, about to go. That pear is the picture's one moment.
// Ripe is the word for it, and a word for a dining room in Seville: what you say of a pear when it is ready, and what
// it does when it is ready, which is let go.
//
// Look at it and his dark comes down over the wall and the floor under the picture (the pictures and their label keep
// their light), and his ledge is there in it, with the block, the bowl and all that is in it and round it, as he set
// it, a little larger than he painted it (which was a little larger than life). Then his light comes on from the
// left, as his does, and finds them: the bowl's white first, then the fruit, the flowers, the stone. In it the pears
// are green; and, left to right, a little behind the light, they ripen: the green goes to his straw and gold and the red
// comes up on each cheek. The one at the rim is last. When it is as red as the rest it stirs: it rocks out over the
// lip and back, twice, the second time further, the porcelain ticking under it; then it turns over the rim (the bowl
// rings faintly as it leaves it), drops, lands on the ledge with a soft knock and a small bounce, and rolls, as a
// pear rolls, round in a curve about a point beyond its stalk, slower and slower, onto its side, until it comes up
// against the jasmine he laid on the right and rocks to rest. The sprig shivers; the flower at its tip lets go, slips
// off the ledge's edge, turns over once as it drops and lies on the floor. Then it is still, and the light holds, and
// breathes a very little, for as long as you look. When you stop, his light goes and the still life goes back into his
// dark, and the dark lifts.
//
// How it is made: two draw calls. Everything in the still life is one mesh with one shader, and his light (from the
// upper left, a little in front) is in the paint, not in the room's lamps: the stone smooth and grey, its tops lit and
// its fronts in shade, the shade of everything on it laid to the right; the bowl a white made of greys, its forty
// flutes, its scalloped lip, and his decoration in a warm faint grey (a border, a sprig in each flute, a lattice of
// pointed arches below, a line of dots on the foot); the pears turned on a lathe from his pear's own profile (round
// below, waisted, a long neck), each a little lumpy and bent its own way, painted straw going to olive in the shade, with
// a faint brown speckle, a dull sheen and one broad, smooth dusty-rose flush where he puts the cheek; the apple among
// them striped; the quinces large and pale, hanging together in two clusters half hidden in broad leaves;
// stalks, stems and branches thin rods. The flowers and leaves are flat cards of a texture painted once, at the start,
// in his manner (white made of greys, the carnations' fringed petals, the needled sprays). The front of the heap is his,
// pear for pear, read off the picture (where each is, how long, which way its stalk points, how red); the rest of the
// heap, which you see from above and he did not paint, is packed in behind them. The other call is one soft mesh: his
// dark on the wall, the skirting and the floor, and the shade the ledge stands in. About 32,000 triangles and 66 cards.
// The build is sliced over frames (about 45 ms of work at full speed, never more than about 6 ms of it to any frame the
// browser draws, counted from that frame's requestAnimationFrame), its texture is
// sent up and its shaders warmed before the look can use them; a look that comes before it is done waits, the picture
// still. Its update allocates nothing.
//
// Where it stands: the ledge is 1.5 m long and comes 0.98 m out from the wall; nothing stands higher than 1.0 m (the top
// leaf of the quince branch), under a frame whose rail is at 1.12 m. Nothing else in Gallery 234 is alive (Oudry's monkey is
// through the door, in 234 east). Nothing is solid: the toy drives through it.
//
// The sounds are its own and there is no music: the dark coming, the pear on the glaze, the bowl's faint ring, the knock
// on the stone, the roll, the sprig's shiver and the flower's tick on the boards. With "Reduce motion and flashing" on
// (read as it runs), the dark comes more slowly, the pear rocks less at the rim and on the ledge, the sprig shivers less,
// the jasmine flower drops without turning over, and every sound is softer and slower to start; nothing here flashes.
// The line on screen: "A ripe pear falls."
//
// What gets out: that jasmine flower (src/escape/jasmine.js), as big as a dinner plate, wheeling on its petals' tips over
// the floors of the rooms near by. While it is out, the sprig keeps its other flowers and none falls.
//
// What it does not do: nothing is eaten, cut or bruised, no hand comes into it, and no flower but the one jasmine moves,
// because the pear at the rim is the only thing in his picture that is about to move, and the jasmine is what it touches.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score } from './stagecraft.js';

const PI = Math.PI, TAU = PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const sstep = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };

// ---------------------------------------------------------------- where everything is
// The still life's own metres: x along the wall (to the viewer's right) from the picture's middle, y up from the floor,
// z out from the picture's plane into the room. It is built 1.1 times the size he painted it (the bowl was painted a
// little over the size of life): K metres to a pixel of the 843-pixel picture. Heights are read off the picture from
// the bowl's rim (RIM, at picture y 300) up and down.
const K = 0.00141, PXC = 421.5, S = 1.25;      // (and the whole of it is then drawn S times larger again, in the room)
const X = px => (px - PXC) * K;
const RIM = 0.431;
const Y = py => RIM + (300 - py) * K;
const LH = 0.08, LX = 0.6, LZ = 0.78;                // the long ledge: its height, half its length, its front edge
const BH = 0.12, BT = LH + BH, BX0 = -0.272, BX1 = 0.292, BZ0 = 0.07, BZ1 = 0.56;      // the block on it
const BOWL = { x: 0.004, z: 0.32, r: 0.303, h: RIM - BT };                              // the bowl: its middle, rim radius, height
const NF = 40;                                        // its flutes
// The ripe pear's roll on the ledge: round a point (ax, az) beyond its stalk, ra out from it, from psi0 to psi1.
const ROLL = { ax: 0.092, az: 0.782, ra: 0.17, psi0: 2.7, psi1: 2.14 };
const SUN = new THREE.Vector3(-0.58, 0.66, 0.48).normalize();      // the way to his light: upper left, a little in front

// The show, in seconds (from the start of the look's show; the kit's Wake is the first two).
const T = {
  dark: [0, 1.0], show: [0.35, 1.05],                 // his dark gathers; the still life is there in it
  light: [0.8, 2.2], front: [0.9, 2.9],               // his light comes up, and comes on from the left
  ripe: [2.1, 4.1], deep: [3.9, 4.7],                 // the pears ripen in it, left to right; the last one last
  stir: 4.75, slip: 5.75, fall: 0.27, drop: 0.36,     // the ripe one stirs at the rim, slips over, drops
  roll: 1.0, rock: 1.2,                               // rolls along the ledge in a pear's curve, rocks to rest
  star: 0.18, starFall: 0.42,                         // the jasmine it touches lets a flower go: it falls
};
T.land = T.slip + T.fall + T.drop; T.stop = T.land + T.roll; T.touch = T.stop - 0.12; T.starGo = T.touch + T.star; T.starLand = T.starGo + T.starFall;

// Kinds of surface (what the shader paints), what moves them, and the parts of each.
const K_STONE = 0, K_PORC = 1, K_FRUIT = 2, K_STEM = 3, K_CARD = 4, K_HEAP = 5;
const M_STILL = 0, M_FALL = 1, M_STAR = 2, M_SPRIG = 3;
const F_PEAR = 0, F_APPLE = 1, F_QUINCE = 2;

// ---------------------------------------------------------------- geometry
// A smooth surface from a rule: f(u, v, o) sets o.p, and may set o.c (what the shader is to know), o.t (aUv), o.l (aP),
// for u, v in 0..1. Normals are taken from the rule. Every vertex says what it is (aK: kind, move, part) and carries aC (a
// middle to move about, and a number) and aP (where it is on its own body, and one more number).
const _o = { p: new THREE.Vector3(), c: new THREE.Color(), t: new THREE.Vector2(), l: new THREE.Vector4() }, _q = [0, 1, 2, 3].map(() => new THREE.Vector3()), _n = new THREE.Vector3();
const ATTR = [['position', 3], ['normal', 3], ['color', 3], ['aUv', 2], ['aK', 3], ['aC', 4], ['aP', 4]];
function surf(nu, nv, f, kind = 0, move = 0, sub = 0) {
  const W = nv + 1, n = (nu + 1) * W, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), Tt = new Float32Array(n * 2), Lp = new Float32Array(n * 4), e = 2e-3;
  const at = (u, v, into) => { f(u, v, _o); return into.copy(_o.p); };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, k = i * W + j;
    _o.t.set(u, v); _o.c.setRGB(1, 1, 1); _o.l.set(0, 0, 0, 0); f(u, v, _o);
    P[k * 3] = _o.p.x; P[k * 3 + 1] = _o.p.y; P[k * 3 + 2] = _o.p.z; C[k * 3] = _o.c.r; C[k * 3 + 1] = _o.c.g; C[k * 3 + 2] = _o.c.b;
    Tt[k * 2] = _o.t.x; Tt[k * 2 + 1] = _o.t.y; Lp[k * 4] = _o.l.x; Lp[k * 4 + 1] = _o.l.y; Lp[k * 4 + 2] = _o.l.z; Lp[k * 4 + 3] = _o.l.w;
    const uu = Math.min(1 - e, Math.max(e, u)), vv = Math.min(1 - e, Math.max(e, v));
    at(uu + e, vv, _q[0]).sub(at(uu - e, vv, _q[1])); at(uu, vv + e, _q[2]).sub(at(uu, vv - e, _q[3]));
    _n.crossVectors(_q[0], _q[2]); if (_n.lengthSq() < 1e-24) _n.set(0, 1, 0); else _n.normalize();
    N[k * 3] = _n.x; N[k * 3 + 1] = _n.y; N[k * 3 + 2] = _n.z;
  }
  // (one vertex for each point of the grid, and the triangles by index: what the phone has to take in is a sixth as much)
  const Kk = new Float32Array(n * 3), Cc = new Float32Array(n * 4), idx = new Uint32Array(nu * nv * 6);
  for (let k = 0; k < n; k++) { Kk[k * 3] = kind; Kk[k * 3 + 1] = move; Kk[k * 3 + 2] = sub; }
  let w = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = (i + 1) * W + j, c = (i + 1) * W + j + 1, d = i * W + j + 1; idx[w++] = a; idx[w++] = b; idx[w++] = d; idx[w++] = b; idx[w++] = c; idx[w++] = d; }
  return { position: P, normal: N, color: C, aUv: Tt, aK: Kk, aC: Cc, aP: Lp, index: idx };
}
function merge(list) {
  let n = 0, m = 0; for (const g of list) { n += g.position.length / 3; m += g.index.length; }
  const out = new THREE.BufferGeometry();
  for (const [name, s] of ATTR) { const a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g[name], o); o += g[name].length; } out.setAttribute(name, new THREE.BufferAttribute(a, s)); }
  const I = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let o = 0, base = 0;
  for (const g of list) { for (let i = 0; i < g.index.length; i++) I[o + i] = g.index[i] + base; o += g.index.length; base += g.position.length / 3; }
  out.setIndex(new THREE.BufferAttribute(I, 1));
  return out;
}
// Set down: moved by m (positions and normals); its middle, and its number, written into every vertex.
const _v = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Vector3();
function place(g, m, w = 0, mid = null) {
  _nm.getNormalMatrix(m); if (mid) _c.copy(mid); else _c.setFromMatrixPosition(m);
  const P = g.position, N = g.normal, C = g.aC;
  for (let i = 0; i < P.length / 3; i++) {
    _v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(m); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z;
    _v.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).applyMatrix3(_nm).normalize(); N[i * 3] = _v.x; N[i * 3 + 1] = _v.y; N[i * 3 + 2] = _v.z;
    C[i * 4] = _c.x; C[i * 4 + 1] = _c.y; C[i * 4 + 2] = _c.z; C[i * 4 + 3] = w;
  }
  return g;
}
// (a middle and a number, written in without moving it)
function mark(g, mid, w) { const C = g.aC; for (let i = 0; i < C.length / 4; i++) { C[i * 4] = mid.x; C[i * 4 + 1] = mid.y; C[i * 4 + 2] = mid.z; C[i * 4 + 3] = w; } return g; }
// Turned: a profile [[r, y], ...] round the y axis, eased through its points. aUv: how far round (0 at the front), how far
// along the profile. wave(ph, v) scales the radius; paint(v, ph, o) may set the rest.
function turned(pts, seg, rings, kind, move, sub, wave = null, paint = null, lift = null) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal'), q = new THREE.Vector3();
  // (the profile is the same all the way round: each point of it is worked out once, not at every turn)
  const memo = new Map(), at = v => { let p = memo.get(v); if (!p) memo.set(v, p = curve.getPoint(v)); return p; };
  return surf(seg, rings, (u, v, o) => {
    q.copy(at(v)); const ph = u * TAU, r = Math.max(1e-4, q.x) * (wave ? wave(ph, v) : 1);
    o.p.set(r * Math.sin(ph), q.y + (lift ? lift(ph, v) : 0), r * Math.cos(ph)); if (paint) paint(v, ph, o);
  }, kind, move, sub);
}
// A rod along a path of points, r thick (a rule of v if it tapers).
function rod(pts, r, nu, nv, kind, move, sub) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const Tn = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), c = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), Xv = new THREE.Vector3(1, 0, 0);
  return surf(nu, nv, (u, v, o) => {
    curve.getPoint(v, c); curve.getTangent(v, Tn); n1.crossVectors(Math.abs(Tn.z) > 0.9 ? Xv : Z, Tn).normalize(); n2.crossVectors(Tn, n1);
    const a = u * TAU, rr = typeof r === 'function' ? r(v) : r;
    o.p.copy(c).addScaledVector(n1, rr * Math.cos(a)).addScaledVector(n2, rr * Math.sin(a)); o.t.set(u, v);
  }, kind, move, sub);
}
// A flat card of the atlas: centre c, half-width along r, half-height along up (both Vector3s, not unit), cell (and a
// mirror: -1 flips it); sub says which side is which for the shader, w is its number.
function card(c, r, up, cell, move = M_STILL, sub = 0, flip = 1) {
  const g = surf(1, 1, (u, v, o) => { o.p.copy(c).addScaledVector(r, (u * 2 - 1)).addScaledVector(up, (v * 2 - 1)); o.t.set(cellU(cell, flip > 0 ? u : 1 - u), cellV(cell, v)); }, K_CARD, move, sub);
  _v.crossVectors(r, up).normalize(); for (let i = 0; i < g.normal.length / 3; i++) { g.normal[i * 3] = _v.x; g.normal[i * 3 + 1] = _v.y; g.normal[i * 3 + 2] = _v.z; }
  for (let i = 0; i < g.aP.length / 4; i++) g.aP[i * 4 + 3] = cell;
  return g;
}
// A card facing (nearly) along n, upright along upHint, w by h metres, turned `spin` about n.
const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();
function cardAt(c, n, upHint, w, h, spin, cell, move, sub, flip = 1) {
  _f.copy(n).normalize(); _r.crossVectors(upHint, _f).normalize(); _u.crossVectors(_f, _r);
  const cs = Math.cos(spin), sn = Math.sin(spin), r = new THREE.Vector3().addScaledVector(_r, cs * w / 2).addScaledVector(_u, sn * w / 2), up = new THREE.Vector3().addScaledVector(_u, cs * h / 2).addScaledVector(_r, -sn * h / 2);
  return card(c.clone(), r, up, cell, move, sub, flip);
}

// ---------------------------------------------------------------- the atlas: his flowers and leaves, painted once
// Eight cells across and four down. Each is drawn in [-1, 1] squared, lit from the upper left as he lit them, on a
// transparent ground (the card's shape is its alpha).
const AX = 8, AY = 4;
const A = { star: 0, starBack: 1, bud: 2, jleaf: 3, spray: 4, qleaf: 5, qleaf2: 6, red: 7, redSide: 8, orange: 9, orange2: 10, rose: 11, rose2: 12, lily: 13, lilySide: 14, grass: 15, starSide: 16, leafLit: 17 };
const cellU = (cell, u) => ((cell % AX) + 0.02 + 0.96 * u) / AX;
const cellV = (cell, v) => 1 - (Math.floor(cell / AX) + 0.02 + 0.96 * (1 - v)) / AY;

// Each cell's painting, in the order of A: (g, R) with g a 2D context already moved to the cell's middle and scaled so
// that the cell is [-1, 1] squared.
function petal(g, len, wid, tip, bend) {
  // a petal from the middle out along +y: its widest at 0.6 of its length, a pointed-round tip, its line bent a little
  g.beginPath(); g.moveTo(0, 0.06);
  g.bezierCurveTo(wid * 0.9 + bend * 0.2, len * 0.3, wid * 1.05 + bend * 0.6, len * 0.75, bend + tip * 0.1, len);
  g.bezierCurveTo(-wid * 1.0 + bend * 0.6, len * 0.78, -wid * 0.8 + bend * 0.2, len * 0.3, 0, 0.06);
  g.closePath();
}
const PAINT = [
  // the jasmine: five petals, a pinwheel (each a little turned), white made of greys, a breath of pink at the base
  (g, R, back = false) => {
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate(i * TAU / 5 + 0.15);
      petal(g, 0.92, 0.27, 0.1, 0.1);
      const gr = g.createLinearGradient(-0.3, 0, 0.3, 0.2);
      if (back) { gr.addColorStop(0, '#e4c1bf'); gr.addColorStop(0.55, '#c98a8e'); gr.addColorStop(1, '#9a5c62'); }
      else { gr.addColorStop(0, '#fbf8ef'); gr.addColorStop(0.45, '#ebe7dc'); gr.addColorStop(1, '#a7a299'); }
      g.fillStyle = gr; g.fill();
      // the petal's crease, a hair darker, and its lit edge
      g.strokeStyle = back ? 'rgba(120,60,64,0.35)' : 'rgba(140,134,124,0.45)'; g.lineWidth = 0.025; g.beginPath(); g.moveTo(0, 0.12); g.quadraticCurveTo(0.06, 0.5, 0.1, 0.84); g.stroke();
      if (!back) { const b = g.createRadialGradient(0, 0, 0, 0, 0, 0.35); b.addColorStop(0, 'rgba(214,168,166,0.55)'); b.addColorStop(1, 'rgba(214,168,166,0)'); g.fillStyle = b; petal(g, 0.92, 0.27, 0.1, 0.1); g.fill(); }
      g.restore();
    }
    g.fillStyle = back ? '#7c4448' : '#9a8a5a'; g.beginPath(); g.arc(0, 0, 0.07, 0, TAU); g.fill();
    if (!back) { g.fillStyle = '#5d4e32'; g.beginPath(); g.arc(0.01, 0.01, 0.035, 0, TAU); g.fill(); }
  },
  (g, R) => PAINT[0](g, R, true),
  // a jasmine bud: a long pale tube, its closed tip flushed red
  (g) => {
    g.fillStyle = '#d9cfc2'; g.beginPath(); g.moveTo(-0.05, 0.95); g.quadraticCurveTo(-0.07, 0.1, -0.12, -0.35); g.quadraticCurveTo(-0.1, -0.9, 0, -0.95); g.quadraticCurveTo(0.1, -0.9, 0.12, -0.35); g.quadraticCurveTo(0.07, 0.1, 0.05, 0.95); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -0.95, 0, -0.1); gr.addColorStop(0, '#a8414a'); gr.addColorStop(0.6, '#c97a7a'); gr.addColorStop(1, 'rgba(217,207,194,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, -0.5, 0.13, 0.48, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(90,70,60,0.5)'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(0.04, 0.9); g.quadraticCurveTo(0.06, 0, 0.08, -0.5); g.stroke();
  },
  // a jasmine leaf: a stalk and seven small leaflets in pairs, dark, lit along their upper edges
  (g, R) => {
    g.strokeStyle = '#2f3a20'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0, 0.98); g.quadraticCurveTo(0.05, 0, -0.02, -0.9); g.stroke();
    const lf = (x, y, a, s) => {
      g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(0.12, -0.08, 0.32, -0.08, 0.42, 0); g.bezierCurveTo(0.32, 0.09, 0.12, 0.08, 0, 0); g.closePath();
      const gr = g.createLinearGradient(0, -0.08, 0, 0.08); gr.addColorStop(0, '#62744a'); gr.addColorStop(0.45, '#384a28'); gr.addColorStop(1, '#1f2a16'); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(150,160,110,0.4)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(0.03, 0); g.lineTo(0.38, 0); g.stroke(); g.restore();
    };
    for (let i = 0; i < 3; i++) { const y = 0.55 - i * 0.48; lf(0.01, y, -0.35 - 0.1 * i, 1.25 - 0.08 * i); lf(-0.01, y + 0.04, PI + 0.35 + 0.1 * i, 1.2 - 0.08 * i); }
    lf(-0.02, -0.88, -PI / 2 - 0.1, 1.15);
  },
  // a spray of his dark needled green (the sprigs in among the flowers): a stem, short needles both sides, lighter tips
  (g, R) => {
    g.lineCap = 'round';
    const stem = t => [0.12 * Math.sin(t * 2.4), 0.95 - t * 1.9];
    g.strokeStyle = '#2a3320'; g.lineWidth = 0.03; g.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = stem(i / 20); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 0; i < 44; i++) {
      const t = 0.04 + 0.94 * (i / 44), [x, y] = stem(t), side = i % 2 ? 1 : -1, l = (0.34 - 0.2 * t) * (0.8 + 0.4 * R());
      g.strokeStyle = R() < 0.4 ? '#5d6b3c' : '#34422a'; g.lineWidth = 0.028;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + side * l * 0.9, y - l * 0.45); g.stroke();
      if (R() < 0.35) { g.strokeStyle = '#7d8a52'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x + side * l * 0.45, y - l * 0.2); g.lineTo(x + side * l * 0.9, y - l * 0.45); g.stroke(); }
    }
  },
  // a quince leaf: an oval with a short point, the half towards the light lit, a pale rib
  (g, R, dark = false) => {
    g.beginPath(); g.moveTo(0, 0.96); g.bezierCurveTo(0.5, 0.55, 0.5, -0.45, 0, -0.98); g.bezierCurveTo(-0.5, -0.45, -0.52, 0.55, 0, 0.96); g.closePath();
    const gr = g.createLinearGradient(-0.5, -0.3, 0.5, 0.3);
    if (dark) { gr.addColorStop(0, '#3e4a2c'); gr.addColorStop(0.5, '#28321d'); gr.addColorStop(1, '#161c10'); }
    else { gr.addColorStop(0, '#8b9a64'); gr.addColorStop(0.48, '#5a6a3c'); gr.addColorStop(0.52, '#3a4828'); gr.addColorStop(1, '#222c17'); }
    g.fillStyle = gr; g.fill();
    g.strokeStyle = dark ? 'rgba(120,130,90,0.35)' : 'rgba(190,196,150,0.55)'; g.lineWidth = 0.025; g.beginPath(); g.moveTo(0, 0.9); g.quadraticCurveTo(0.04, 0, 0, -0.9); g.stroke();
    g.lineWidth = 0.012; for (let i = 0; i < 5; i++) { const y = 0.6 - i * 0.32; g.beginPath(); g.moveTo(0.01, y); g.quadraticCurveTo(0.2, y - 0.08, 0.32, y - 0.2); g.moveTo(-0.01, y); g.quadraticCurveTo(-0.2, y - 0.08, -0.32, y - 0.2); g.stroke(); }
  },
  (g, R) => PAINT[5](g, R, true),
  // a red carnation from the front: rings of frilled petals, crimson, dark in the folds, light on the lit edges
  (g, R, hues = ['#6e1410', '#a8261a', '#c8402a', '#e0644a']) => frilled(g, R, hues, 1),
  // a red carnation from the side: a frilled cup on its green calyx
  (g, R) => {
    g.fillStyle = '#3c4a2c'; g.beginPath(); g.moveTo(-0.14, 0.95); g.lineTo(-0.2, 0.15); g.lineTo(0.2, 0.15); g.lineTo(0.14, 0.95); g.closePath(); g.fill();
    g.save(); g.translate(0, -0.15); g.scale(1, 0.75); frilled(g, R, ['#6e1410', '#a8261a', '#c8402a', '#e0644a'], 0.85); g.restore();
  },
  // the two big flowers he has at the right and on the ledge (carnations, deep-fringed): yellow and orange; salmon
  (g, R) => frilled(g, R, ['#8a4a1e', '#c8782e', '#d9a246', '#ecd27a'], 1, true),
  (g, R) => frilled(g, R, ['#8a3a26', '#c4603e', '#e08a62', '#efc078'], 1, true),
  // a white cabbage rose: cupped outer petals and a close heart of curled ones; white made of greys
  (g, R) => rose(g, R),
  (g, R) => { g.rotate(1.3); rose(g, R); },
  // a white lily from in front: six narrow pointed petals, curving back at their tips, a grey line down each
  (g, R) => {
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate(i * TAU / 6 + 0.2 + 0.08 * (R() - 0.5));
      g.beginPath(); g.moveTo(-0.07, 0); g.bezierCurveTo(-0.26, 0.35, -0.16, 0.75, 0.04, 0.98); g.bezierCurveTo(0.16, 0.7, 0.24, 0.35, 0.07, 0); g.closePath();
      const gr = g.createLinearGradient(-0.15, 0, 0.15, 0); gr.addColorStop(0, '#f4f2ea'); gr.addColorStop(0.6, '#dedbd0'); gr.addColorStop(1, '#8e8b84'); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(120,118,108,0.5)'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(0, 0.05); g.quadraticCurveTo(-0.02, 0.5, 0.03, 0.9); g.stroke();
      g.restore();
    }
    g.fillStyle = '#b8b098'; g.beginPath(); g.arc(0, 0, 0.08, 0, TAU); g.fill();
    g.strokeStyle = '#8e8460'; g.lineWidth = 0.02; for (let i = 0; i < 5; i++) { const a = i * 1.25 + 0.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0.3 * Math.cos(a), 0.3 * Math.sin(a)); g.stroke(); }
  },
  // a white lily from the side: a trumpet whose petals turn out and back
  (g, R) => {
    g.fillStyle = '#c9c6ba'; g.beginPath(); g.moveTo(-0.07, 0.98); g.quadraticCurveTo(-0.08, 0.4, -0.2, -0.1); g.lineTo(0.2, -0.1); g.quadraticCurveTo(0.08, 0.4, 0.07, 0.98); g.closePath(); g.fill();
    for (const [a, l, s] of [[-0.9, 0.85, 1], [0.9, 0.85, -1], [-0.25, 0.95, 1], [0.3, 0.9, -1]]) {
      g.save(); g.translate(0, -0.05); g.rotate(a + PI);
      g.beginPath(); g.moveTo(-0.08, 0); g.bezierCurveTo(-0.14, 0.4 * l, -0.05 + s * 0.15, 0.8 * l, s * 0.22, l); g.bezierCurveTo(s * 0.05 + 0.05, 0.75 * l, 0.14, 0.4 * l, 0.08, 0); g.closePath();
      const gr = g.createLinearGradient(-0.15, 0, 0.15, 0); gr.addColorStop(0, '#f2f0e8'); gr.addColorStop(1, '#9c998f'); g.fillStyle = gr; g.fill(); g.restore();
    }
  },
  // carnation leaves: a few narrow grey-green blades
  (g, R) => {
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.28; g.strokeStyle = i % 2 ? '#56684a' : '#3c4c34'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(0, 0.95); g.quadraticCurveTo(Math.sin(a) * 0.5, 0.1, Math.sin(a) * 0.9, -0.85 + Math.abs(a) * 0.4); g.stroke(); }
  },
  // the jasmine seen edge on (for one at an angle): a tube and the five petals foreshortened
  (g, R) => { g.scale(1, 0.4); PAINT[0](g, R); },
  // a lit leaf for the jasmine sprig's tips
  (g, R) => { g.scale(0.6, 1); PAINT[5](g, R); },
];
function frilled(g, R, hues, k, deep = false) {
  // rings of short fringed petals from outside in, each a fan with a toothed edge, light on its upper left
  const rings = deep ? 5 : 4;
  for (let ring = 0; ring < rings; ring++) {
    const r0 = (0.95 - ring * (deep ? 0.17 : 0.2)) * k, n = deep ? 16 - ring * 2 : 13 - ring * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + ring * 0.37 + R() * 0.2, w = (TAU / n) * 0.75, lit = 0.5 + 0.5 * Math.cos(a - 2.4 + PI / 2);
      g.save(); g.rotate(a);
      g.beginPath(); g.moveTo(0, 0);
      const teeth = 5; for (let j = 0; j <= teeth; j++) { const b = -w / 2 + (w * j) / teeth, rr = r0 * (j % 2 ? 0.88 : 1) * (0.92 + 0.12 * R()); g.lineTo(rr * Math.sin(b), rr * Math.cos(b)); }
      g.closePath();
      const c = ring === 0 ? hues[1] : hues[Math.min(3, 1 + Math.round(lit * 2 + R() * 0.6 - (ring > 2 ? 0.6 : 0)))];
      const gr = g.createLinearGradient(0, 0, 0, r0); gr.addColorStop(0, hues[0]); gr.addColorStop(0.5, c); gr.addColorStop(1, lit > 0.6 ? hues[3] : c);
      g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(40,10,6,0.25)'; g.lineWidth = 0.012; g.stroke();
      g.restore();
    }
  }
  const h = g.createRadialGradient(0, 0, 0, 0, 0, 0.25); h.addColorStop(0, hues[0]); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 0.25, 0, TAU); g.fill();
}
function rose(g, R) {
  const shell = (r, a0, n, light) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU + R() * 0.3, w = (TAU / n) * 0.9, lit = 0.5 + 0.5 * Math.cos(a - 2.3 + PI / 2);
      g.save(); g.rotate(a);
      g.beginPath(); g.moveTo(-r * Math.sin(w / 2) * 0.6, r * 0.25);
      g.quadraticCurveTo(-r * Math.sin(w / 2) * 1.3, r * 0.9, 0, r); g.quadraticCurveTo(r * Math.sin(w / 2) * 1.3, r * 0.9, r * Math.sin(w / 2) * 0.6, r * 0.25); g.closePath();
      const gr = g.createLinearGradient(0, r * 0.2, 0, r); gr.addColorStop(0, '#77756c'); gr.addColorStop(0.55, lit > 0.5 ? '#dedbd0' : '#aeaba2'); gr.addColorStop(1, lit * light > 0.45 ? '#f6f3ea' : '#c8c5bb');
      g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(80,78,70,0.35)'; g.lineWidth = 0.015; g.stroke();
      g.restore();
    }
  };
  g.fillStyle = '#5e5c55'; g.beginPath(); g.arc(0, 0, 0.88, 0, TAU); g.fill();
  shell(0.95, 0, 7, 1); shell(0.78, 0.4, 7, 1); shell(0.6, 0.1, 6, 0.9); shell(0.44, 0.7, 6, 0.8); shell(0.3, 0.3, 5, 0.7);
  // the curled heart
  g.strokeStyle = 'rgba(96,94,86,0.7)'; g.lineWidth = 0.03;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0.02 * i, -0.02 * i, 0.08 + i * 0.05, 0.4 + i, 2.6 + i); g.stroke(); }
}

// The jasmine flower, front and back, in a small texture of its own: for the one that gets out (src/escape/jasmine.js),
// which is the show's flower, painted by the same hand.
let _jas = null;
export function jasmineTexture() {
  if (_jas) return _jas;
  const CS = 128, cv = document.createElement('canvas'); cv.width = CS * 2; cv.height = CS;
  const g = cv.getContext('2d');
  for (let i = 0; i < 2; i++) { g.save(); g.translate((i + 0.5) * CS, CS / 2); g.scale(CS / 2 * 0.98, CS / 2 * 0.98); PAINT[i](g, rng(1000 + i)); g.restore(); }
  _jas = new THREE.CanvasTexture(cv); _jas.colorSpace = THREE.SRGBColorSpace; _jas.anisotropy = 4;
  return _jas;
}

// ---------------------------------------------------------------- the pears
// A pear along its own y, bottom (the eye) at y = -0.38 len, the neck's top at 0.62 len. Its profile, as a fraction of its
// widest: round at the bottom, widest a third of the way up, waisted, a narrow neck.
const PEAR = [[0, 0], [0.02, 0.42], [0.07, 0.75], [0.17, 0.95], [0.3, 1.0], [0.43, 0.93], [0.55, 0.76], [0.66, 0.6], [0.77, 0.5], [0.87, 0.44], [0.95, 0.33], [0.99, 0.16], [1.0, 0]];
const pearCurve = new THREE.CatmullRomCurve3(PEAR.map(([s, r]) => new THREE.Vector3(r, s, 0)), false, 'centripetal');
const _pc = new THREE.Vector3();

lifeFor(111059, {
  title: /^Flowers and Fruit in a Porcelain Bowl/,
  word: 'ripe',
  stage: { out: 1.3, half: 1.0, cam: { dist: 2.3, height: 0.62, side: 0.2, fov: 60, lookU: 0.02, lookOut: 0.5, lookH: 0.86, floorOut: 1.06 } },
  wake: 2, ret: 1.9,

  // The build is long for one frame, so it is done a little at a time from the moment the toy comes into the next room,
  // and never more than about 6 ms of it to any one frame the browser draws: a frame's budget is counted from that frame's
  // requestAnimationFrame, and once it is spent the work waits for the next one (slices posted between frames would
  // otherwise run back to back before the next frame is drawn). A look that comes before it is done waits for it with the
  // picture still, and the build then takes most of each frame (see update); a test posing it has it finished at once.
  build(L) {
    this.done = false; this.ready = false; this.stepMs = [];
    const job = this.job = this.make(L);
    let spent = 0, waiting = false, last = 0, frame = 16;
    const live = () => this.job === job && !this.done;
    const onFrame = now => { if (last) frame = frame * 0.8 + Math.min(200, now - last) * 0.2; last = now; spent = 0; waiting = false; if (live()) next(); };      // (the work itself after this frame is drawn, never inside it)
    const nextFrame = () => { if (!waiting) { waiting = true; requestAnimationFrame(onFrame); } };
    const step = () => {
      if (!live()) return;
      const budget = this.hurry ? Math.max(10, frame * 0.6) : 6;
      if (spent > budget - 0.75) { nextFrame(); return; }
      // (a piece is not begun if the last one, as long again, would run past what is left of the frame's budget)
      const t0 = performance.now(), cap = budget - spent;
      let r, t1 = t0, seg = 0; do { r = job.next(); const t2 = performance.now(); seg = t2 - t1; t1 = t2; } while (!r.done && t1 - t0 + seg < cap);
      spent += t1 - t0; this.stepMs.push(t1 - t0);
      // (and the last of it, which sends the texture up and warms the shaders, has a frame to itself)
      if (r.done) requestAnimationFrame(() => { if (live()) this.finished(L); });
      else if (spent > budget - 0.75) nextFrame(); else next();
    };
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    nextFrame();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      if (r.initTexture && this.atlas) try { r.initTexture(this.atlas); } catch (e) { /* (uploaded on first use instead) */ }
      const was = [L.group.visible, this.mesh.visible, this.soft.visible];
      L.group.visible = this.mesh.visible = this.soft.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      [L.group.visible, this.mesh.visible, this.soft.visible] = was;
    }
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = (h, a = 0.06) => P.near(h, a), C = (h, a) => { const c = col(h, a); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    const f3 = x => x.toFixed(4), v3 = v => `vec3(${f3(v.x)}, ${f3(v.y)}, ${f3(v.z)})`;
    const R = rng(111059);
    this.B = new THREE.Matrix4().makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.floor(0, 0)).multiply(new THREE.Matrix4().makeScale(S, S, S));
    this.Binv = this.B.clone().invert();
    const wall = this.wall = L.wall / S, Z0 = -wall + 0.006;      // (in its own metres, which are S of the room's)
    const parts = [];
    const turn = (q, x, y, z) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
    const qa = (ax, ay, az, roll = 0) => {      // a turn that takes the y axis to (ax, ay, az), then rolls about it
      const d = new THREE.Vector3(ax, ay, az).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      return new THREE.Quaternion().setFromAxisAngle(d, roll).multiply(q);
    };

    // ------------------------------------------------------------ the atlas
    const CS = LOWMEM ? 64 : 128, cv = document.createElement('canvas'); cv.width = CS * AX; cv.height = CS * AY;
    const g2 = cv.getContext('2d');
    for (let i = 0; i < PAINT.length; i++) {
      g2.save(); g2.translate((i % AX + 0.5) * CS, (Math.floor(i / AX) + 0.5) * CS); g2.scale(CS / 2 * 0.98, CS / 2 * 0.98);
      PAINT[i](g2, rng(1000 + i)); g2.restore();
      yield;
    }
    const atlas = this.atlas = new THREE.CanvasTexture(cv); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4;
    yield;

    // ------------------------------------------------------------ his ledge, and the block on it
    const box = (x0, x1, y0, y1, z0, z1, top, front, ends) => {
      parts.push(surf(1, 1, (u, v, o) => o.p.set(lerp(x0, x1, u), y1, lerp(z1, z0, v)), K_STONE, M_STILL, top));
      parts.push(surf(1, 1, (u, v, o) => o.p.set(lerp(x0, x1, u), lerp(y0, y1, v), z1), K_STONE, M_STILL, front));
      parts.push(surf(1, 1, (u, v, o) => o.p.set(x1, lerp(y0, y1, v), lerp(z1, z0, u)), K_STONE, M_STILL, ends));
      parts.push(surf(1, 1, (u, v, o) => o.p.set(x0, lerp(y0, y1, v), lerp(z0, z1, u)), K_STONE, M_STILL, ends));
    };
    box(-LX, LX, 0.001, LH, Z0, LZ, 0, 1, 2);
    box(BX0, BX1, LH - 0.002, BT, BZ0, BZ1, 3, 4, 5);
    yield;

    // ------------------------------------------------------------ the bowl: fluted, its rim scalloped, on a low foot
    {
      const m = turn(new THREE.Quaternion(), BOWL.x, BT, BOWL.z), H = BOWL.h, r0 = BOWL.r;
      const flute = (ph, v) => 1 + 0.012 * Math.cos(ph * NF) * sstep(0.08, 0.35, v);
      const scallop = (ph, v) => 0.004 * (Math.cos(ph * NF / 2) ** 2 - 0.5) * sstep(0.9, 1, v);
      const prof = [[0.118, 0.03], [0.14, 0.04], [0.172, 0.062], [0.205, 0.093], [0.236, 0.128], [0.262, 0.162], [0.284, 0.195], [0.297, 0.217], [r0, H]];
      parts.push(place(turned(prof, NF * 3, 22, K_PORC, M_STILL, 0, flute, (v, ph, o) => { o.t.set(ph / TAU, v); o.l.set(0, 0, 0, 0); }, scallop), m));
      yield;
      // the lip, rolled over, and the inside just below it
      parts.push(place(turned([[r0, H], [r0 - 0.003, H + 0.003], [r0 - 0.007, H], [r0 - 0.012, H - 0.02], [r0 - 0.03, H - 0.05]], NF * 3, 4, K_PORC, M_STILL, 1, (ph, v) => 1 + 0.01 * Math.cos(ph * NF) * (1 - v), (v, ph, o) => o.t.set(ph / TAU, v), (ph, v) => 0.004 * (Math.cos(ph * NF / 2) ** 2 - 0.5) * (1 - v * 0.6)), m));
      // the foot ring
      parts.push(place(turned([[0.128, 0.0], [0.132, 0.004], [0.131, 0.016], [0.124, 0.028], [0.118, 0.032]], 72, 5, K_PORC, M_STILL, 2, null, (v, ph, o) => o.t.set(ph / TAU, v)), m));
      // what the fruit lies on, so that the gaps between them are dark
      parts.push(place(turned([[r0 - 0.02, H - 0.02], [r0 - 0.05, H + 0.0], [0.2, H + 0.03], [0.12, H + 0.055], [0.001, H + 0.065]], 40, 6, K_HEAP, M_STILL, 0), m));
    }
    yield;

    // ------------------------------------------------------------ the pears, the apple, the quinces
    // A pear, len long, its axis (bottom to stalk) along d, rolled about it; blush: which way its red cheek faces (in the
    // still life's metres, as he painted it, towards the light) and how much; tone: 1 his straw, 0 the olive of one in
    // shade. Returns the geometry, set down at c.
    const pear = (len, c, q, { blush = 0.7, tone = 1, bend = 0.06, seed = 1, move = M_STILL, fat = 1 } = {}) => {
      const Rw = len / 2.55 * fat, inv = q.clone().invert(), bd = SUN.clone().applyQuaternion(inv), hiCheek = new THREE.Vector3(-0.3, 0.6, 0.6).normalize().applyQuaternion(inv);
      const lump = seed * 7.13;
      const g = surf(16, 14, (u, v, o) => {
        const s = v; pearCurve.getPoint(s, _pc); const ph = u * TAU;
        const rr = Math.max(1e-4, _pc.x) * Rw * (1 + 0.035 * Math.sin(3 * ph + lump) * Math.sin(PI * s) + 0.02 * Math.sin(2 * ph + lump * 2) * s);
        const yy = (_pc.y - 0.38) * len, bx = bend * len * Math.pow(Math.max(0, s - 0.35), 2) * 1.6;
        o.p.set(rr * Math.sin(ph) + bx, yy, rr * Math.cos(ph));
        // the blush: on the side to the light, most over the shoulder and up the neck, broken at its edge
        const nx = Math.sin(ph), nz = Math.cos(ph), side = nx * bd.x + nz * bd.z, cheek = nx * hiCheek.x + nz * hiCheek.z;
        const b = blush * clamp01(0.6 * side + 0.5 + 0.45 * sstep(0.45, 0.9, s) * (0.5 + 0.5 * side) + 0.05 * Math.sin(ph * 2 + lump) * Math.sin(PI * s) + 0.12 * cheek);
        o.c.setRGB(b, tone, seed);
        o.l.set(o.p.x, o.p.y, o.p.z, s);
      }, K_FRUIT, move, F_PEAR);
      // its stalk: out of the neck's top, bent a little
      const top = new THREE.Vector3(bend * len * Math.pow(0.65, 2) * 1.6, 0.62 * len, 0), sl = len * (0.28 + 0.12 * ((seed * 3.7) % 1));
      const st = rod([[top.x, top.y - 0.004, 0], [top.x + 0.01 * len, top.y + sl * 0.5, 0.004], [top.x + 0.08 * len, top.y + sl, 0.01 * len]], v => 0.0028 * (1 - 0.4 * v) * (len / 0.1), 5, 5, K_STEM, move, 0);
      const mid = c.clone(), m = turn(q, c.x, c.y, c.z);
      return [place(g, m, seed, mid), place(st, m, seed, mid)];
    };
    const addPear = (len, c, q, o) => { const [g, s] = pear(len, c, q, o); parts.push(g, s); };
    // As he painted them, the front of the heap, left to right (picture x and y of the pear's middle; its length in
    // pixels; which way its stalk points, as an angle in the picture's plane from straight up, clockwise, and how much it
    // comes towards you; the blush; the tone), then where it lies in depth.
    const FRONT = [
      [232, 272, 86, -28, -0.15, 0.95, 1, 0.47],
      [300, 224, 82, -22, -0.35, 0.95, 1, 0.31],
      [343, 252, 76, 12, -0.25, 0.85, 1, 0.45],
      [300, 294, 80, -158, 0.3, 0.45, 1, 0.55],
      [357, 300, 76, -12, 0.15, 0.7, 1, 0.585],
      [420, 302, 86, 112, 0.2, 0.3, 1, 0.6],
      [408, 234, 62, 8, 0.75, 0.6, 1, 0.42],
      [455, 263, 80, 4, 0.05, 0.55, 1, 0.48],
      [548, 286, 86, -104, 0.25, 0.75, 0.95, 0.52],
      [590, 262, 76, 58, -0.2, 0.15, 0.3, 0.38],
      [628, 284, 64, 20, -0.3, 0.1, 0.2, 0.3],
      [268, 300, 70, 30, -0.2, 0.5, 0.7, 0.4],
    ];
    for (let i = 0; i < FRONT.length; i++) { const [px, py, ln, ang, az, blush, tone, z] = FRONT[i];
      const a = ang * PI / 180, d = new THREE.Vector3(Math.sin(a), Math.cos(a), az);
      addPear(ln * K, new THREE.Vector3(X(px), Y(py), z), qa(d.x, d.y, d.z, R() * TAU), { blush, tone, seed: 0.1 + i * 0.07, bend: (R() - 0.5) * 0.16 });
      if (i % 3 === 2) yield;
    }
    // and behind them, the rest of the heap, which you see from above: lying any way, each on the mound
    const mound = (x, z) => { const r = Math.hypot(x - BOWL.x, (z - BOWL.z) * 1.05); return RIM + 0.125 * Math.pow(clamp01(1 - (r / 0.3) ** 2), 0.55) - 0.01; };
    // (placed round those, as they would pack: nothing nearer another than their widths allow, the front left to his)
    const taken = FRONT.map(([px, py, ln, , , , , z]) => [X(px), z, ln * K / 2.55]);
    taken.push([X(497), 0.565, 0.053], [X(505), 0.47, 0.044]);
    for (let n = 0, tries = 0; n < 34 && tries < 6000; tries++) {
      if (tries % 400 === 399) yield;      // (most tries miss: they are paused on too, so no slice runs long)
      const a = R() * TAU, rr = 0.265 * Math.sqrt(R()), x = BOWL.x + rr * Math.cos(a), z = BOWL.z + rr * Math.sin(a) * 0.95;
      if (z > 0.56) continue;
      const ln = 0.088 + 0.03 * R(), rw = ln / 2.55;
      if (taken.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < (tr + rw) * 0.82)) continue;
      taken.push([x, z, rw]);
      const y = mound(x, z) + rw * 0.55, ya = R() * TAU, up = (R() - 0.35) * 1.6;
      const d = new THREE.Vector3(Math.cos(ya), up, Math.sin(ya));
      const sh = clamp01(0.35 - x * 0.9 + (z - 0.1) * 1.1);
      addPear(ln, new THREE.Vector3(x, y, z), qa(d.x, d.y, d.z, R() * TAU), { blush: 0.35 + 0.55 * R(), tone: 0.45 + 0.55 * sh, seed: 0.9 + n * 0.053, bend: (R() - 0.5) * 0.2 });
      if (++n % 4 === 0) yield;
    }
    // the ripe one: at the front of the heap, its stalk down over the rim, as he painted it (picture x 497)
    {
      const len = 96 * K, c = this.fallC = new THREE.Vector3(X(497), RIM + 0.025, 0.565), d = new THREE.Vector3(0.06, -0.86, 0.5);
      const q = this.fallQ = qa(d.x, d.y, d.z, 0.4); this.fallQi = q.clone().invert();
      const [g, s] = pear(len, c, q, { blush: 0.6, tone: 1, seed: 0.777, bend: 0.05, move: M_FALL });
      this.fallR = len / 2.55;
      parts.push(g, s);
    }
    yield;
    // the apple among them (picture 505, 250), and two small ones down in the heap at the front
    {
      const Ra = 31 * K, c = new THREE.Vector3(X(505), Y(250), 0.47);
      const g = surf(18, 12, (u, v, o) => {
        const ph = u * TAU, th = (v - 0.5) * PI, top = Math.exp(-Math.pow((PI / 2 - th) / 0.25, 2)), bot = Math.exp(-Math.pow((PI / 2 + th) / 0.3, 2));
        const rr = Ra * (1 - 0.18 * top - 0.08 * bot + 0.02 * Math.sin(5 * ph));
        o.p.set(rr * Math.cos(th) * Math.sin(ph), rr * Math.sin(th) * 0.9 - 0.06 * Ra * top, rr * Math.cos(th) * Math.cos(ph));
        const side = -0.6 * Math.sin(ph) + 0.6 * Math.cos(ph);
        o.c.setRGB(clamp01(0.5 + 0.45 * side + 0.1 * Math.sin(ph * 7)), 1, 0.33); o.l.set(o.p.x, o.p.y, o.p.z, v);
      }, K_FRUIT, M_STILL, F_APPLE);
      parts.push(place(g, turn(qa(0.15, 1, 0.5), c.x, c.y, c.z), 0.33));
    }
    yield;
    // the quinces, up on their two leafy branches at the left, behind the heap
    // Two clusters, as he has them: at the far left two big ones side by side, one under them and a small one above; at the
    // middle left a big one with a smaller above it and a little one beside. They hang together, touching, on their
    // branches, half in among the leaves. [x, y, z, radius], in the still life's metres.
    const QU = [[-0.43, 0.628, 0.21, 0.043], [-0.358, 0.634, 0.235, 0.046], [-0.396, 0.566, 0.19, 0.037], [-0.452, 0.7, 0.18, 0.026],
      [-0.152, 0.664, 0.21, 0.043], [-0.204, 0.712, 0.19, 0.033], [-0.256, 0.672, 0.2, 0.022]];
    QU.forEach(([qx, qy, qzz, rq], i) => {
      const Rq = rq * 1.18, c = new THREE.Vector3(qx, qy, qzz), sd = i * 1.7 + 0.3;
      const g = surf(16, 12, (u, v, o) => {
        const ph = u * TAU, th = (v - 0.5) * PI, top = Math.exp(-Math.pow((PI / 2 - th) / 0.3, 2)), bot = Math.exp(-Math.pow((PI / 2 + th) / 0.28, 2));
        const lump = 1 + 0.03 * Math.sin(5 * ph + sd) * Math.cos(th) + 0.025 * Math.sin(3 * ph - sd) * Math.sin(th * 2) + 0.03 * Math.sin(2 * ph + 1);
        const rr = Rq * lump * (1 - 0.1 * top - 0.12 * bot);
        o.p.set(rr * Math.cos(th) * Math.sin(ph), rr * Math.sin(th) * 0.92, rr * Math.cos(th) * Math.cos(ph));
        o.c.setRGB(clamp01(0.25 + 0.3 * Math.sin(ph * 2 + sd)), 1, sd); o.l.set(o.p.x, o.p.y, o.p.z, v);
      }, K_FRUIT, M_STILL, F_QUINCE);
      parts.push(place(g, turn(qa(0.2 * Math.sin(sd), 1, 0.3 * Math.cos(sd)), c.x, c.y, c.z), sd));
    });
    yield;

    // ------------------------------------------------------------ the branches, stalks and sprigs
    const BR = [
      // the quince branch at the left: up from behind the heap's left, out to the left, to the cluster
      [[-0.2, 0.44, 0.22], [-0.27, 0.52, 0.21], [-0.33, 0.6, 0.21], [-0.38, 0.64, 0.2], [-0.44, 0.68, 0.19]],
      // and the one at the middle left, standing up into its own
      [[-0.13, 0.47, 0.2], [-0.15, 0.56, 0.19], [-0.16, 0.63, 0.19], [-0.19, 0.69, 0.18], [-0.23, 0.7, 0.18]],
    ];
    for (const b of BR) parts.push(rod(b, v => 0.0038 * (1 - 0.45 * v), 5, 10, K_STEM, M_STILL, 1));
    yield;

    // ------------------------------------------------------------ the cards: leaves and flowers
    const fwd = new THREE.Vector3(0, 0.15, 1), upV = new THREE.Vector3(0, 1, 0), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const leaf = (c, w, h, spin, dark = false, n = fwd) => parts.push(cardAt(c, n, upV, w, h, spin, dark ? A.qleaf2 : A.qleaf, M_STILL, 0, R() < 0.5 ? 1 : -1));
    // the quince leaves: big, in a crown round each cluster (some in front, half over the fruit, as his are), and along the
    // branches, so that no bare stick shows. Each points away from where its stalk is.
    const crown = (cx, cy, cz, n, r0, r1, a0, a1) => {
      for (let i = 0; i < n; i++) {
        const a = lerp(a0, a1, (i + 0.3 + 0.4 * R()) / n), r = lerp(r0, r1, R()), dx = Math.cos(a), dy = Math.sin(a);
        const front = R() < 0.25, z = cz + (front ? 0.035 + 0.02 * R() : -0.03 - 0.04 * R());
        const sz = 0.09 + 0.04 * R();
        leaf(V3(cx + dx * r, cy + dy * r, z), sz * 0.78, sz, Math.atan2(-dx, dy) + (R() - 0.5) * 1.3, R() < 0.35, V3(dx * 0.5 + (R() - 0.5) * 0.4, 0.3 + 0.3 * R(), 1));
      }
    };
    crown(-0.405, 0.63, 0.21, 12, 0.055, 0.1, -0.5, TAU - 0.9);
    crown(-0.18, 0.68, 0.19, 10, 0.05, 0.09, -0.3, TAU - 1.2);
    // along the branches, low down, where they come up from behind the heap
    for (const [x, y, z, a] of [[-0.25, 0.5, 0.2, 0.7], [-0.3, 0.57, 0.23, -0.6], [-0.14, 0.54, 0.21, -0.5], [-0.12, 0.6, 0.18, 0.9], [-0.22, 0.47, 0.24, 2.4]])
      leaf(V3(x, y, z), 0.06, 0.095, a, R() < 0.4, V3((R() - 0.5) * 0.5, 0.4, 1));
    yield;
    // the feathery green among the flowers (behind the heap at the right, and under the ledge's flowers at the left)
    const spray = (c, w, h, spin, n = fwd) => parts.push(cardAt(c, n, upV, w, h, spin, A.spray, M_STILL, 0, R() < 0.5 ? 1 : -1));
    spray(V3(X(650), Y(230), 0.3), 0.07, 0.17, -0.5); spray(V3(X(690), Y(290), 0.34), 0.06, 0.15, -1.2); spray(V3(X(640), Y(300), 0.38), 0.06, 0.15, -2.2);
    spray(V3(X(470), Y(210), 0.22), 0.05, 0.12, 0.4); spray(V3(X(345), Y(205), 0.22), 0.05, 0.12, -0.4);
    // the red carnations, the lilies and the roses behind the heap; the two big flowers at the right
    const flower = (px, py, z, size, cell, spin, n = fwd) => parts.push(cardAt(V3(X(px), Y(py), z), n, upV, size * 1.18, size * 1.18, spin, cell, M_STILL, 0, R() < 0.5 ? 1 : -1));
    flower(322, 196, 0.25, 0.05, A.red, 0.3, V3(-0.2, 0.3, 1)); flower(362, 190, 0.26, 0.052, A.red, -0.2, V3(0.1, 0.25, 1));
    flower(476, 143, 0.21, 0.05, A.red, 0.5, V3(0, 0.2, 1)); flower(516, 143, 0.22, 0.05, A.red, -0.4, V3(0.25, 0.2, 1)); flower(452, 132, 0.18, 0.03, A.redSide, 0.1);
    parts.push(rod([[X(330), Y(260), 0.27], [X(325), Y(205), 0.25]], 0.002, 4, 3, K_STEM, M_STILL, 2), rod([[X(370), Y(260), 0.28], [X(364), Y(200), 0.26]], 0.002, 4, 3, K_STEM, M_STILL, 2));
    parts.push(rod([[X(480), Y(250), 0.24], [X(486), Y(180), 0.22], [X(492), Y(120), 0.2]], 0.0025, 4, 4, K_STEM, M_STILL, 2), rod([[X(540), Y(255), 0.25], [X(552), Y(170), 0.23], [X(560), Y(125), 0.21]], 0.0025, 4, 4, K_STEM, M_STILL, 2));
    flower(492, 108, 0.2, 0.115, A.lily, 0.1, V3(-0.15, 0.55, 1)); flower(560, 106, 0.21, 0.1, A.lilySide, -0.5, V3(0.3, 0.2, 1)); flower(453, 176, 0.24, 0.075, A.lily, 0.6, V3(-0.3, 0.2, 1)); flower(548, 152, 0.23, 0.045, A.lilySide, 0.3);
    flower(590, 165, 0.26, 0.088, A.rose, 0, V3(0.15, 0.1, 1)); flower(548, 213, 0.33, 0.09, A.rose2, 0, V3(-0.05, 0.15, 1));
    flower(697, 205, 0.3, 0.08, A.orange, 0.2, V3(0.35, 0.3, 1)); flower(697, 254, 0.34, 0.082, A.orange, -0.3, V3(0.4, 0.15, 1));
    parts.push(rod([[X(620), Y(290), 0.33], [X(660), Y(255), 0.32], [X(690), Y(215), 0.3]], 0.0025, 4, 4, K_STEM, M_STILL, 2));
    yield;
    // the jasmine at the left, out over the ledge from behind the bowl: a long sprig arching out and down, its stars at
    // the ends of the stalks, buds among them, its small pinnate leaves
    const star = (c, size, spin, n, move = M_STILL, mid = null, w = 0) => { const g = cardAt(c, n, upV, size, size, spin, A.star, move, 1); if (mid) mark(g, mid, w); parts.push(g); return g; };
    const bud = (c, len, spin, n = fwd, move = M_STILL, mid = null) => { const g = cardAt(c, n, upV, len * 0.4, len, spin, A.bud, move, 0); if (mid) mark(g, mid, 0.5); parts.push(g); };
    const jleaf = (c, len, spin, n = fwd, move = M_STILL, mid = null) => { const g = cardAt(c, n, upV, len * 0.6, len, spin, A.jleaf, move, 0, R() < 0.5 ? 1 : -1); if (mid) mark(g, mid, 0.2); parts.push(g); };
    {
      const z = 0.36;
      parts.push(rod([[-0.25, 0.42, 0.3], [-0.33, 0.46, 0.33], [-0.42, 0.46, 0.35], [-0.5, 0.42, 0.37], [-0.55, 0.36, 0.38]], v => 0.0024 * (1 - 0.4 * v), 4, 12, K_STEM, M_STILL, 3));
      parts.push(rod([[-0.42, 0.46, 0.35], [-0.47, 0.51, 0.36], [-0.5, 0.53, 0.36]], 0.0018, 4, 4, K_STEM, M_STILL, 3));
      parts.push(rod([[-0.36, 0.45, 0.34], [-0.36, 0.4, 0.36], [-0.34, 0.37, 0.37]], 0.0018, 4, 4, K_STEM, M_STILL, 3));
      for (const [px, py, s, a] of [[20, 348, 0.047, 0.2], [24, 384, 0.045, 1.1], [86, 384, 0.044, 0.6], [128, 380, 0.046, -0.3], [158, 379, 0.045, 0.9], [50, 266, 0.04, 0.3], [78, 266, 0.042, -0.5]])
        star(V3(X(px), Y(py), z + 0.02 * R()), s * 1.25, a, V3((R() - 0.5) * 0.5, 0.2 + 0.3 * R(), 1));
      for (const [px, py, a] of [[66, 240, 0.3], [140, 405, 0.2], [100, 420, -0.1]]) bud(V3(X(px), Y(py), z), 0.03, a);
      for (const [px, py, a] of [[60, 312, 0.8], [120, 330, -0.6], [175, 350, -1.2], [40, 300, 2.2], [150, 290, 0.3]]) jleaf(V3(X(px), Y(py), z - 0.01), 0.075, a, V3(0, 0.6, 1));
      // and one star alone at the right of the rim (picture 663, 320)
      star(V3(X(663), Y(320), 0.47), 0.045, 0.4, V3(0.2, 0.3, 1)); jleaf(V3(X(650), Y(332), 0.45), 0.05, -0.8);
    }
    yield;
    // on the ledge at the left: his two big flowers lying with their needled green, in front of the block's corner
    {
      spray(V3(-0.27, 0.13, 0.62), 0.07, 0.2, 1.1, V3(0, 0.6, 1)); spray(V3(-0.2, 0.1, 0.66), 0.06, 0.18, 1.6, V3(0, 1, 0.4)); spray(V3(-0.34, 0.14, 0.6), 0.06, 0.16, 0.5, V3(0, 0.4, 1));
      parts.push(rod([[-0.29, 0.17, 0.6], [-0.18, 0.12, 0.6], [-0.05, 0.1, 0.6]], 0.0028, 4, 6, K_STEM, M_STILL, 2), rod([[-0.2, 0.12, 0.66], [-0.1, 0.095, 0.64], [0.0, 0.092, 0.62]], 0.0028, 4, 6, K_STEM, M_STILL, 2));
      parts.push(cardAt(V3(-0.295, 0.17, 0.61), V3(-0.1, 0.35, 1), upV, 0.082, 0.082, 0.2, A.orange, M_STILL, 0));
      parts.push(cardAt(V3(-0.205, 0.115, 0.67), V3(0.05, 0.75, 1), upV, 0.085, 0.085, -0.4, A.orange2, M_STILL, 0));
    }
    // on the ledge at the right: the jasmine sprig lying there, against the block's end (it shivers when the pear comes to
    // it, and one star lets go)
    {
      const base = V3(0.23, 0.088, 0.6);
      const st = rod([[0.23, 0.088, 0.6], [0.29, 0.09, 0.64], [0.34, 0.092, 0.69], [0.37, 0.094, 0.74]], 0.0022, 4, 10, K_STEM, M_SPRIG, 3); mark(st, base, 0); parts.push(st);
      const st2 = rod([[0.29, 0.09, 0.64], [0.32, 0.13, 0.6], [0.35, 0.17, 0.585]], 0.0018, 4, 6, K_STEM, M_SPRIG, 3); mark(st2, base, 0); parts.push(st2);
      star(V3(0.33, 0.165, 0.6), 0.046, 0.3, V3(0.3, 0.2, 1), M_SPRIG, base);
      star(V3(0.345, 0.1, 0.7), 0.046, 1.0, V3(0.1, 1, 0.35), M_SPRIG, base);
      star(V3(0.285, 0.097, 0.69), 0.043, -0.4, V3(-0.1, 1, 0.4), M_SPRIG, base);
      for (const [x, y, z, a] of [[0.28, 0.1, 0.61, 0.9], [0.32, 0.11, 0.66, -0.6], [0.36, 0.13, 0.62, 2.0]]) jleaf(V3(x, y, z), 0.06, a, V3(0, 1, 0.3), M_SPRIG, base);
      bud(V3(0.315, 0.098, 0.725), 0.03, -1.2, V3(0, 1, 0.3), M_SPRIG, base);
      // the one that lets go: at the sprig's tip, over the ledge's front edge
      const sc = this.starC = V3(0.368, 0.096, 0.765);
      parts.push(mark(cardAt(V3(0, 0, 0), V3(0.05, 1, 0.25), upV, 0.066, 0.066, 0.7, A.star, M_STAR, 1), sc, 0.9));      // (a little larger than its fellows: it has to be seen on the floor)
    }
    yield;

    // ------------------------------------------------------------ his paint on all of it: one material, one draw call
    const geo = merge(parts); parts.length = 0;
    this.tris = geo.index.count / 3; this.verts = geo.attributes.position.count;
    yield;
    const u = this.u = {
      uAtlas: { value: atlas }, uInv: { value: this.Binv }, uT: { value: 0 }, uLight: { value: 0 }, uFront: { value: -1 }, uRipe: { value: -1 }, uDeep: { value: 0 },
      uShow: { value: 0 }, uFall: { value: new THREE.Matrix4() }, uStar: { value: new THREE.Matrix4() }, uSprig: { value: 0 }, uFallC: { value: new THREE.Vector3() }, uStarOn: { value: 1 }, uCalm: { value: 0 },
    };
    const sd = new THREE.Vector2(-SUN.x, -SUN.z).normalize();
    const NOISE = /* glsl */`
float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mH(i), mH(i + vec2(1.0, 0.0)), f.x), mix(mH(i + vec2(0.0, 1.0)), mH(i + vec2(1.0, 1.0)), f.x), f.y); }
float mN3(vec3 p) { return 0.5 * mN(p.xy + p.z * 1.7) + 0.5 * mN(p.zx * 1.3 + p.y * 2.1 + 7.0); }`;
    // The shade things throw on the stone, to the right of each, away from his light (q: x, z on the stone's top).
    const SHADE = /* glsl */`
uniform vec3 uFallC;
float stoneShade(vec2 q, float top) {
  vec2 sd = vec2(${f3(sd.x)}, ${f3(sd.y)}); float s = 0.0;
  if (top > 1.5) {
    // the block's top: the bowl's foot and its body over it
    s = max(s, 0.85 * smoothstep(0.17, 0.12, length(q - vec2(${f3(BOWL.x)}, ${f3(BOWL.z)}))));
    s = max(s, 0.7 * smoothstep(0.3, 0.16, length((q - vec2(${f3(BOWL.x)}, ${f3(BOWL.z)}) - sd * 0.1) * vec2(1.0, 1.15))));
  } else {
    // the ledge: the block's own shade off to the right, the bowl's lip over it, the flowers lying on it
    vec2 e = abs(q - vec2(${f3((BX0 + BX1) / 2 + 0.07)}, ${f3((BZ0 + BZ1) / 2)})) - vec2(${f3((BX1 - BX0) / 2)}, ${f3((BZ1 - BZ0) / 2 + 0.02)});
    s = max(s, 0.62 * (1.0 - smoothstep(-0.01, 0.07, length(max(e, 0.0)) + min(max(e.x, e.y), 0.0))));
    s = max(s, 0.5 * smoothstep(0.38, 0.2, length((q - vec2(${f3(BOWL.x + 0.1)}, ${f3(BOWL.z + 0.2)})) * vec2(0.8, 1.6))));
    s = max(s, 0.45 * smoothstep(0.09, 0.02, length(q - vec2(-0.22, 0.65))));
    s = max(s, 0.35 * smoothstep(0.07, 0.015, length(q - vec2(0.29, 0.67))));
  }
  // the ripe pear, wherever it is
  float hgt = max(0.0, uFallC.y - (top > 1.5 ? ${f3(BT)} : ${f3(LH)}) - 0.035);
  s = max(s, 0.7 * smoothstep(0.065 + hgt * 0.5, 0.015, length(q - uFallC.xz - sd * 0.03 * (1.0 + hgt * 6.0))) * smoothstep(0.35, 0.05, hgt));
  return s;
}`;
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aK; attribute vec2 aUv; attribute vec4 aC; attribute vec4 aP; uniform mat4 uFall, uStar; uniform float uT, uSprig;
varying vec3 vK, vLP, vN; varying vec2 vUv2; varying vec4 vC, vP;`)
        .replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vec3 ln = normal;
  int mv = int(aK.y + 0.5);
  if (mv == ${M_FALL}) { transformed = (uFall * vec4(position - aC.xyz, 1.0)).xyz; ln = mat3(uFall) * normal; }
  else if (mv == ${M_STAR}) { transformed = (uStar * vec4(position, 1.0)).xyz; ln = mat3(uStar) * normal; }
  else if (mv == ${M_SPRIG}) { vec3 d = position - aC.xyz; float k = length(d); transformed += vec3(0.25, 1.0, 0.15) * uSprig * k * 0.22 * sin(uT * 31.0 + k * 40.0 + aC.w * 3.0); }
  vK = aK; vUv2 = aUv; vLP = transformed; vN = ln; vC = aC; vP = aP;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform mat4 uInv; uniform sampler2D uAtlas; uniform float uT, uLight, uFront, uRipe, uDeep, uShow, uStarOn;
varying vec3 vK, vLP, vN; varying vec2 vUv2; varying vec4 vC, vP;${NOISE}${SHADE}
// how much of his light has come to x (it comes on from the left)
float lightAt(float x) { return uLight * smoothstep(x - 0.2, x + 0.45, uFront); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  {
  // (the still life is there in his dark before his light finds it: it comes in through a fine dither as the dark gathers)
  if (uShow < 1.0) { vec2 bq = mod(floor(gl_FragCoord.xy), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0; if (uShow < bt) discard; }
  int kind = int(vK.x + 0.5), sub = int(vK.z + 0.5), mv = int(vK.y + 0.5);
  if (mv == ${M_STAR} && uStarOn < 0.5) discard;
  vec3 N = normalize(vN); bool back = !gl_FrontFacing; if (back) N = -N;
  // (a fruit is only ever seen from outside: if the guard has taken the near side of one, nothing of its inside shows)
  if (back && kind == ${K_FRUIT}) discard;
  vec3 eye = (uInv * vec4(cameraPosition, 1.0)).xyz, Vd = normalize(eye - vLP);
  vec3 Lk = ${v3(SUN)}, Hh = normalize(Lk + Vd);
  float nl = dot(N, Lk), lit = lightAt(vLP.x);
  vec3 c = vec3(0.0), add = vec3(0.0);
  if (kind == ${K_STONE}) {
    // his stone: a dull warm grey, smoothly laid; the tops take his light, the fronts are in shade, a thread of light on
    // each front edge
    vec2 q = vLP.xz; float cloud = mN(q * 5.0 + 3.0), fine = mN(vec2(vLP.x * 60.0, vLP.y * 90.0 + vLP.z * 60.0));
    if (sub == 0 || sub == 3) {
      c = mix(${C('#4c4436')}, ${C('#7d7563')}, 0.25 + 0.5 * cloud) * (0.95 + 0.08 * fine);
      float edge = sub == 0 ? ${f3(LZ)} : ${f3(BZ1)};
      c *= mix(0.55, 1.0, smoothstep(${f3(-wall)}, edge * 0.7, q.y));
      c = mix(c, ${C('#8f8672')}, 0.55 * smoothstep(edge - 0.014, edge - 0.002, q.y));
      c = mix(c, c * 0.32, stoneShade(q, sub == 3 ? 2.0 : 0.0));
      c *= mix(0.55, 1.0, lit) * mix(1.05, 0.7, smoothstep(-0.8, 0.9, q.x));
    } else if (sub == 1 || sub == 4) {
      float top = sub == 1 ? ${f3(LH)} : ${f3(BT)}, h = sub == 1 ? ${f3(LH)} : ${f3(BH)};
      c = mix(${C('#2e281f')}, ${C('#1c1813')}, smoothstep(0.0, 1.0, (top - vLP.y) / h) * 0.7 + 0.3 * cloud);
      c = mix(c, ${C('#6d6553')}, 0.6 * smoothstep(top - 0.008, top - 0.001, vLP.y));
      c *= mix(0.6, 1.0, lit) * mix(1.1, 0.75, smoothstep(-0.8, 0.9, vLP.x));
    } else {
      c = ${C('#2a241c')} * (0.8 + 0.3 * cloud) * (N.x < 0.0 ? 1.25 : 0.7) * mix(0.6, 1.0, lit);
    }
    c *= 0.75 + 0.25 * lit;
    // (the long ledge goes off into his dark at either end, as it runs off his canvas)
    if (sub <= 2) c *= mix(1.0, 0.28, smoothstep(${f3(LX - 0.34)}, ${f3(LX)}, abs(vLP.x)));
  } else if (kind == ${K_PORC}) {
    // porcelain: a white made of greys, warm where his light is, a cool grey turning away, darkest past the turn, the
    // stone's light coming back up into the shade; the flutes; the painted decoration, faint and warm; the glaze's light
    float ph = vUv2.x * 6.28318, tv = vUv2.y, h = vLP.y - ${f3(BT)};
    float fl = fract(vUv2.x * ${NF.toFixed(1)} + 0.5), flu = sin(3.14159 * fl);
    float mott = mN(vec2(ph * 2.3 + 4.0, h * 11.0)), brush = mN(vec2(ph * 9.0, h * 70.0));
    float tone = nl * 0.95 + 0.12 * (mott - 0.5) + 0.05 * (brush - 0.5);
    c = mix(${C('#3a362c')}, ${C('#827d6c')}, smoothstep(-0.35, 0.25, tone)); c = mix(c, ${C('#d4cdb6')}, smoothstep(0.18, 0.85, tone));
    c *= 1.0 - 0.2 * smoothstep(0.15, -0.05, tone) * smoothstep(-0.55, -0.15, tone);
    c += ${C('#3a3022')} * 0.35 * max(-N.y, 0.0) * smoothstep(0.3, -0.3, tone);
    if (sub == 0) {
      // the decoration, from the rim down: a border, sprigs in each flute, a lattice of pointed arches, a line at the foot
      float W = ${(TAU * 0.25 / NF).toFixed(4)}, fx = (fl - 0.5) * W + 0.0009 * sin(h * 260.0 + ph * 7.0);      // (across the flute, in metres, roughly)
      float d = 1.0;
      d = min(d, abs(h - ${f3(BOWL.h - 0.007)})); d = min(d, abs(h - ${f3(BOWL.h - 0.016)}));
      // sprigs: a stem with three pairs of leaves, in every flute, in the upper band
      float sy = h - 0.165, inS = step(abs(sy), 0.03);
      if (inS > 0.5) {
        d = min(d, abs(fx) + step(0.026, abs(sy)));
        for (int i = 0; i < 3; i++) { float ly = -0.018 + float(i) * 0.015; vec2 a = vec2(abs(fx) - 0.004, sy - ly - abs(fx) * 0.5); d = min(d, length(a * vec2(1.0, 1.8)) - 0.0028); }
      }
      // small flowers between the sprigs
      float fe = fract(vUv2.x * ${NF.toFixed(1)}); fe = min(fe, 1.0 - fe) * W;
      d = min(d, length(vec2(fe, h - 0.12)) - 0.004);
      // the lattice: arches across two flutes, and the same set off by one
      float ah = (h - 0.045) / 0.075;
      if (ah > 0.0 && ah < 1.0) {
        float a1 = abs(fract(vUv2.x * ${(NF / 2).toFixed(1)}) - 0.5) * 2.0, a2 = abs(fract(vUv2.x * ${(NF / 2).toFixed(1)} + 0.5) - 0.5) * 2.0;
        float arch = pow(1.0 - ah, 0.7);
        d = min(d, abs(a1 - arch) * W * 1.6); d = min(d, abs(a2 - arch) * W * 1.6);
      }
      d = min(d, abs(h - 0.043)); d = min(d, abs(h - 0.036));
      float deco = (1.0 - smoothstep(0.0006, 0.0024, d)) * (0.75 + 0.5 * mN(vec2(ph * 40.0, h * 300.0)));
      c = mix(c, c * ${C('#9a8456', 0)} * 1.2, 0.5 * deco);
      // each flute's hollow
      c *= 0.94 + 0.09 * flu;
    } else if (sub == 2) {
      float d = min(abs(h - 0.012), abs(h - 0.022)), dots = length(vec2((fract(vUv2.x * 64.0) - 0.5) * 0.012, h - 0.017)) - 0.0018;
      c = mix(c, c * ${C('#9a8456', 0)} * 1.15, 0.6 * (1.0 - smoothstep(0.0007, 0.0018, min(d, dots))));
    } else c *= 1.05;
    add = ${C('#fffbea', 0)} * 0.55 * pow(max(dot(N, Hh), 0.0), 70.0);
    c = c * mix(0.08, 1.0, lit); add *= lit;
  } else if (kind == ${K_FRUIT}) {
    int fk = sub; vec3 lp = vP.xyz; float s = vP.w, bl = vColor.r, tone = vColor.g, sd = vC.w;
    // how ripe: his light reaches it, and a little after, it ripens (the ripe one at the rim last of all)
    float rp = smoothstep(vC.x - 0.15, vC.x + 0.35, uRipe);
    if (mv == ${M_FALL}) rp = min(rp, 0.35) + 0.65 * uDeep;
    float sp = mN(lp.xy * 420.0 + lp.z * 300.0 + sd * 17.0), sp2 = mN(lp.zy * 900.0 + sd * 3.0);
    float speck = smoothstep(0.88, 0.95, mN(lp.zy * 2400.0 + sd * 3.0) * 0.6 + sp2 * 0.4) * 0.18;
    vec3 green = ${C('#7c7a40')}, straw = ${C('#c4a464')}, strawLit = ${C('#e6d29c')}, olive = ${C('#5a4426')}, rose = ${C('#a9543f')}, roseLit = ${C('#d08a6e')}, roseDk = ${C('#5c2a1e')};
    vec3 base;
    float shade = smoothstep(-0.4, 0.55, nl + 0.04 * (sp - 0.5));
    if (fk == ${F_QUINCE}) {
      // a quince: a pale lemon-cream, greener in its shade, a faint russet here and there, a dark eye
      vec3 q0 = mix(${C('#4e4020')}, ${C('#b89a54')}, shade); q0 = mix(q0, ${C('#e2cc8c')}, smoothstep(0.45, 0.95, nl));
      q0 = mix(q0, ${C('#a4744a')}, 0.25 * bl * smoothstep(0.4, 0.8, sp));
      q0 = mix(q0, ${C('#3e3420')}, smoothstep(0.08, 0.0, s) + smoothstep(0.93, 1.0, s) * 0.7);
      base = q0;
    } else if (fk == ${F_APPLE}) {
      vec3 a0 = mix(${C('#8a7a38')}, ${C('#d0bd76')}, shade);
      vec3 ar = mix(${C('#7a2418')}, ${C('#c84a34')}, shade);
      float stripe = 0.5 + 0.5 * sin(atan(lp.x, lp.z) * 13.0 + mN(lp.xy * 120.0) * 5.0);
      base = mix(a0, ar, clamp(bl * (0.75 + 0.25 * stripe) * mix(0.4, 1.0, rp), 0.0, 1.0));
      base = mix(base, ${C('#2e2214')}, smoothstep(0.93, 1.0, s) * 0.8);
    } else {
      // a pear: straw where the light is, going to ochre-olive in its shade, the red cheek coming up as it ripens, and
      // over it his fine brown speckle; the eye at its bottom dark
      vec3 unripe = mix(${C('#3c4022')}, mix(green, ${C('#a8a262')}, smoothstep(0.5, 0.95, nl)), shade);
      vec3 ripe = mix(olive, straw, shade); ripe = mix(ripe, strawLit, smoothstep(0.45, 0.95, nl) * 0.8);
      ripe = mix(mix(${C('#3a3420')}, olive, shade), ripe, 0.35 + 0.65 * tone);
      base = mix(unripe, ripe, rp);
      float b = bl * rp * (mv == ${M_FALL} ? 0.7 + 0.5 * uDeep : 1.0);
      vec3 rc = mix(roseDk, rose, shade); rc = mix(rc, roseLit, smoothstep(0.5, 0.95, nl) * 0.6);
      // one broad flush, smooth over the cheek; the grain of the skin only where it thins out into the straw
      float bn = mN(lp.xy * 60.0 + lp.z * 45.0 + sd * 5.0), edge = smoothstep(0.05, 0.35, b) * smoothstep(0.95, 0.6, b);
      base = mix(base, rc, 0.86 * smoothstep(0.06, 0.7, b + 0.22 * (bn - 0.5) * edge) * (0.55 + 0.45 * tone));
      base = mix(base, base * ${C('#5a3a22', 0)} * 1.4, speck * (0.4 + 0.6 * rp));
      base = mix(base, ${C('#2b1f12')}, smoothstep(0.045, 0.0, s));
    }
    // deep in the heap, the shade between them
    float occ = smoothstep(${f3(RIM - 0.03)}, ${f3(RIM + 0.07)}, vLP.y) * 0.6 + 0.4;
    if (mv == ${M_FALL}) occ = 1.0;
    c = base * occ;
    // a little of the porcelain's white thrown back up into a fruit's under-side at the rim, and his small sharp light
    c += ${C('#5a5446')} * 0.12 * max(-N.y, 0.0) * smoothstep(${f3(RIM + 0.02)}, ${f3(RIM - 0.02)}, vLP.y);
    add = ${C('#fff6dc', 0)} * (fk == ${F_PEAR} ? 0.12 : 0.3) * pow(max(dot(N, Hh), 0.0), fk == ${F_QUINCE} ? 18.0 : 30.0) * occ;
    c = c * mix(0.07, 1.0, lit); add *= lit;
  } else if (kind == ${K_STEM}) {
    c = mix(${C('#211a10')}, ${C('#5a4a2c')}, smoothstep(-0.3, 0.7, nl)) * (sub == 2 || sub == 3 ? vec3(0.9, 1.25, 0.75) : vec3(1.0));
    c *= mix(0.12, 1.0, lit);
  } else if (kind == ${K_HEAP}) {
    c = mix(${C('#1c130b')}, ${C('#3e2c18')}, mN(vLP.xz * 40.0)) * mix(0.3, 1.0, lit);
  } else {
    // a card: his painted flower or leaf. The light on it is mostly in the paint; it is a little darker turned from him.
    vec2 uv = vUv2; int cell = int(vP.w + 0.5);
    if (back && sub == 1) uv.x += ${(1 / AX).toFixed(5)};      // (a jasmine's back is pink)
    vec4 tx = texture2D(uAtlas, uv);
    if (tx.a < 0.5) discard;
    c = tx.rgb * (0.62 + 0.24 * smoothstep(-0.5, 0.8, nl));
    c *= mix(0.06, 1.0, lit);
  }
  diffuseColor.rgb = c + add;
  }`);
    };
    m.customProgramCacheKey = () => 'zurbaran-111059';
    const mesh = this.mesh = new THREE.Mesh(geo, m); mesh.name = 'zurbaran-still-life'; mesh.visible = false;
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(this.B); mesh.matrixWorldNeedsUpdate = true; mesh.frustumCulled = false; mesh.renderOrder = 6;
    L.add(mesh);
    yield;

    // ------------------------------------------------------------ his dark: on the wall under the picture, the skirting and the floor
    const soft = [];
    const Rm = L.room; let left = 3.4, right = 3.4, deep = 3.6, upY = 3.6;
    if (Rm) {
      const a = Math.abs(L.tx) > 0.5 ? [(Rm.x0 - L.cx) * L.tx, (Rm.x1 - L.cx) * L.tx] : [(Rm.z0 - L.cz) * L.tz, (Rm.z1 - L.cz) * L.tz];
      left = Math.min(left, -Math.min(a[0], a[1]) - 0.08); right = Math.min(right, Math.max(a[0], a[1]) - 0.08);
      deep = Math.min(deep, (Math.abs(L.nx) > 0.5 ? Math.max((Rm.x0 - L.cx) * L.nx, (Rm.x1 - L.cx) * L.nx) : Math.max((Rm.z0 - L.cz) * L.nz, (Rm.z1 - L.cz) * L.nz)) - 0.05);
      upY = Math.min(upY, (Rm.ceil || Rm.h || 4) - 0.25);
    }
    left /= S; right /= S; deep /= S; upY /= S;
    soft.push(surf(1, 1, (uu, vv, o) => { o.p.set(lerp(-left, right, uu), 0.014, lerp(deep, -wall + 0.01, vv)); o.l.set(0, 0, 0, 0); }, 1));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, upY, vv), -wall + 0.005), 0));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, 0.16, vv), -wall + 0.03), 0));
    // (the wall labels keep their light, and a little of the wall round them)
    const labels = [];
    try {
      const cards = L.k.museum.cards, Mx = new THREE.Matrix4(), Pp = new THREE.Vector3(), Qq = new THREE.Quaternion(), Sc = new THREE.Vector3();
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || a.i == null || labels.length >= 6) continue;
        cards.getMatrixAt(a.i, Mx); Mx.decompose(Pp, Qq, Sc); if (Sc.x < 0.01) continue;
        const q = L.local(Pp.x, Pp.z); if (Math.abs(q.out) > 0.3 || q.u < -left - 0.3 || q.u > right + 0.3) continue;
        labels.push(new THREE.Vector4(q.u / S, (Pp.y - L.y) / S, (Sc.x / 2 + 0.045) / S, (Sc.y / 2 + 0.045) / S));
      }
    } catch (e) { /* (no labels to keep) */ }
    while (labels.length < 6) labels.push(new THREE.Vector4(99, 99, 1, 1));
    const gu = this.gu = { uDk: { value: 0 }, uLight: u.uLight, uFront: u.uFront, uLabel: { value: labels }, uFallC: u.uFallC, uStarC: { value: new THREE.Vector3(0, -1, 0) } };
    const gm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, gu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aK; varying vec3 vOP; varying float vPart;`).replace('#include <begin_vertex>', `#include <begin_vertex>
  vOP = position; vPart = aK.x;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uDk, uLight, uFront; uniform vec4 uLabel[6]; uniform vec3 uFallC, uStarC;
varying vec3 vOP; varying float vPart;${NOISE}
float lightAt(float x) { return uLight * smoothstep(x - 0.2, x + 0.45, uFront); }
vec3 gCol; float gA;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  if (vPart < 0.5) {
    // his ground, warm and near black, laid on the wall under and round the picture, broken at its edge
    float x = vOP.x, y = vOP.y, n1 = mN(vec2(x, y) * 1.7) - 0.5, n2 = mN(vec2(x * 13.0, y * 8.0));
    float d = length(vec2(x / 3.1, (y - 0.55) / (y > 0.55 ? 4.4 : 1.4))), sh = 1.0 - smoothstep(0.2, 1.0, d + 0.06 * n1);      // (tall: it goes on up past the top of the lamp's wash on the wall, and fades there, so no band of lit wall is left over it)
    sh *= 1.0 - smoothstep(${f3(upY - 0.7)}, ${f3(upY)}, y);      // (and it is gone before the top of its sheet, so it never ends in a hard line under the ceiling)
    float halo = 1.0;
    for (int i = 0; i < 6; i++) { vec2 lq = abs(vec2(x, y) - uLabel[i].xy) - uLabel[i].zw; float ld = length(max(lq, 0.0)) + min(max(lq.x, lq.y), 0.0); halo *= mix(0.15, 1.0, smoothstep(-0.03, 0.12, ld)); }      // (a soft, round-cornered light round the label)
    gA = 1.0 - exp(-6.5 * uDk * halo * sh * sh);
    // (his ground is a little lighter, a warm brown, where his light comes in at the upper left)
    float warm = smoothstep(0.9, -0.6, x - 0.4 * (y - 0.6) + 0.25 * n1) * smoothstep(0.0, 0.8, y);
    gCol = mix(${C('#120d09')}, ${C('#2a2016')}, 0.75 * warm * lightAt(x)) * (0.85 + 0.3 * n2);
  } else {
    // the floor goes down into the same dark, deepest at the wall's foot; and in it the shade the ledge stands in, longer
    // to the right, away from his light; and the shade of the jasmine flower when it is down on the floor
    float n1 = mN(vOP.xz * 1.9 + 5.0) - 0.5;
    float foot = 1.0 - smoothstep(0.2, 1.0, length(vec2(vOP.x / 3.0, max(vOP.z, 0.0) / 3.3)) + 0.14 * n1);      // (out over the lamp's pool on the boards and what the floor gives back of the wall)
    float dusk = 1.0 - exp(-5.0 * uDk * foot * foot);
    vec2 q = vec2(vOP.x - 0.06, vOP.z);
    vec2 e = abs(q - vec2(0.0, ${f3((LZ - wall) / 2)})) - vec2(${f3(LX)}, ${f3((LZ + wall) / 2)});
    float dist = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
    float shade = 0.75 * (1.0 - smoothstep(-0.02, 0.2, dist)) * uDk;
    shade = max(shade, 0.6 * uDk * smoothstep(0.05, 0.01, length(vOP.xz - uStarC.xz - vec2(0.012, 0.01))) * step(0.0, uStarC.y));
    gA = 1.0 - (1.0 - dusk) * (1.0 - shade); gCol = ${C('#0c0907')};
  }
  diffuseColor = vec4(gCol * gA, gA);`)
        .replace('#include <opaque_fragment>', '  outgoingLight = diffuseColor.rgb;\n#include <opaque_fragment>');
    };
    gm.customProgramCacheKey = () => 'zurbaran-111059-dark';
    const sg = merge(soft);
    this.soft = new THREE.Mesh(sg, gm); this.soft.name = 'zurbaran-dark'; this.soft.visible = false;
    this.soft.matrixAutoUpdate = false; this.soft.matrix.copy(this.B); this.soft.matrixWorldNeedsUpdate = true; this.soft.renderOrder = 9; this.soft.frustumCulled = false;
    L.add(this.soft);
    yield;

    // ------------------------------------------------------------ the sounds, on the show's clock
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)];
    this.band = this.bands[0];
    this.tmp = { q: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), qr: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), w: new THREE.Vector3(), piv: new THREE.Vector3(), sp: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), one: new THREE.Vector3(1, 1, 1), ax: new THREE.Vector3(), ax2: new THREE.Vector3() };
    this.fp = new THREE.Vector3(); this.fq = new THREE.Quaternion();
    this.hideAll();
  },

  // ---------------------------------------------------------------- sound: his dark, the pear, the jasmine
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.55 : 1;
    s.hit(0.05, { d: 1.4, vol: 0.006 * v, lp: 380, attack: 0.6 });                                       // the dark, gathering
    // the rocking at the rim: the pear's skin on the glaze, a tick at the end of each rock
    for (const [dt, k] of [[0.33, 0.6], [0.98, 1]]) s.hit(T.stir + dt, { d: 0.02, vol: 0.005 * v * k, hp: 3800 });
    s.hit(T.slip + 0.05, { d: 0.03, vol: 0.008 * v, hp: 3000 });                                          // leaving the rim
    s.note(T.slip + 0.05, 1975, 1.6, { type: 'sine', vol: 0.007 * v, attack: 0.004 });                    // and the bowl's faint ring
    s.note(T.slip + 0.05, 2963, 0.6, { type: 'sine', vol: 0.0025 * v, attack: 0.004 });
    s.hit(T.land, { d: 0.14, vol: 0.03 * v, lp: 520, attack: calm ? 0.02 : 0.004 });                      // down on the stone
    s.note(T.land, 96, 0.18, { type: 'sine', vol: 0.03 * v, to: 62, attack: calm ? 0.02 : 0.004 });
    s.hit(T.land + 0.17, { d: 0.07, vol: 0.009 * v, lp: 600 });                                            // the small bounce
    s.hit(T.land + 0.2, { d: T.roll, vol: 0.006 * v, lp: 300, attack: 0.08 });                            // rolling
    for (const [dt, k] of [[0.25, 1], [0.6, 0.6], [0.9, 0.35]]) s.hit(T.stop + dt, { d: 0.04, vol: 0.004 * v * k, lp: 700 });
    s.hit(T.touch + 0.02, { d: 0.35, vol: 0.004 * v, bp: 3200, q: 1.5 });                                 // the sprig shivers
    s.hit(T.starLand, { d: 0.012, vol: 0.003 * v, hp: 5600 });                                             // the flower on the boards
    return s.done();
  },

  hideAll() { if (!this.done) return; this.mesh.visible = false; this.soft.visible = false; },
  start(L, resumed) { this.off = 0; this.shown = false; this.waited = !this.live(); if (!this.waited) this.band.from(L.t); this.k0 = null; if (!resumed && this.done) this.hideAll(); },
  back(L) { this.hurry = false; this.k0 = { t: L.t - (this.off || 0), light: this.u ? this.u.uLight.value : 0, dk: this.gu ? this.gu.uDk.value : 0 }; },
  end() { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },

  // Where the ripe pear is at show time t: its middle into p, its turn into q. From the rim: it rocks, slips over, drops,
  // bounces, rolls in a pear's curve (round a point beyond its stalk, as a cone rolls), and rocks to rest.
  // (where it lies on the ledge, at psi round the curve it rolls on, turned phi about its own length)
  lieAt(psi, phi, into, qi) {
    const W = this.tmp;
    into.set(ROLL.ax + ROLL.ra * Math.sin(psi), LH + this.fallR * 0.92, ROLL.az + ROLL.ra * Math.cos(psi));
    // lying: its axis (bottom to stalk) points back towards the point it rolls round, and it is turned phi about that
    W.ax2.set(-Math.sin(psi), 0.12, -Math.cos(psi)).normalize(); qi.setFromUnitVectors(W.up, W.ax2);
    W.qr.setFromAxisAngle(W.ax2, phi + 2.1); qi.premultiply(W.qr);
    return into;
  },
  // (turned out over the lip by a, about the point of the rim it lies on)
  overAt(a, into, qi) {
    const W = this.tmp; W.ax.set(1, 0, 0); W.q3.setFromAxisAngle(W.ax, a);
    into.copy(this.fallC).sub(W.piv).applyQuaternion(W.q3).add(W.piv); qi.copy(this.fallQ).premultiply(W.q3);
  },
  fallAt(t, p, q, calm) {
    const W = this.tmp, c0 = this.fallC, q0 = this.fallQ, r = this.fallR;
    W.piv.set(c0.x, RIM + 0.003, BOWL.z + Math.sqrt(BOWL.r * BOWL.r - (c0.x - BOWL.x) ** 2) - 0.006);
    const psi0 = ROLL.psi0, psi1 = ROLL.psi1, RA = ROLL.ra;
    if (t < T.stir) { p.copy(c0); q.copy(q0); return; }
    if (t < T.slip) {
      // it stirs: rocks out over the rim and back, twice, the second time further
      const x = t - T.stir, a = x > 0.98 ? 0 : 0.12 * sstep(0, 0.15, x) * (x < 0.5 ? 0.5 : 1) * (calm ? 0.6 : 1) * Math.sin(x / 0.98 * TAU * 1.5);
      this.overAt(Math.max(0, a), p, q);
      return;
    }
    const ts = t - T.slip, TIP = 1.25;
    if (ts < T.fall) { this.overAt(TIP * ease.in(ts / T.fall), p, q); return; }
    if (ts < T.fall + T.drop) {
      // and drops: from where it left the lip down to the ledge, turning as it falls into the way it will lie
      const s = (ts - T.fall) / T.drop, D = T.drop;
      this.overAt(TIP, W.w, W.q2);
      this.lieAt(psi0, 0, W.v, q);
      const vy0 = 0.3, g = 2 * (W.w.y - W.v.y + vy0 * D) / (D * D), tau = s * D;
      p.set(lerp(W.w.x, W.v.x, s), W.w.y + vy0 * tau - 0.5 * g * tau * tau, lerp(W.w.z, W.v.z, ease.out(s)));
      q.slerp(W.q2, 1 - ease.inOut(s));      // (q holds where it will lie; from the lip's turn into it)
      return;
    }
    const tl = t - T.land;
    // rolling on along the curve, slowing; then rocking on its belly where it stops
    const psi = lerp(psi0, psi1, ease.out(clamp01(tl / T.roll))), phi = (psi0 - psi) * RA / r;
    let rock = 0;
    if (tl > T.roll) { const x = tl - T.roll; rock = (calm ? 0.5 : 1) * 0.16 * Math.exp(-x * 2.6) * Math.sin(x * 9.5); }
    this.lieAt(psi, phi + rock, p, q);
    if (tl < 0.2) p.y += (calm ? 0.5 : 1) * 0.016 * Math.sin(tl / 0.2 * PI);
    p.x += Math.cos(psi) * rock * r * 0.4; p.z -= Math.sin(psi) * rock * r * 0.4;
  },
  // And the jasmine flower that lets go: at rest on its sprig's tip; it slides off the ledge's edge and drops to the floor,
  // turning over once, and lies there.
  starAt(t, m, calm) {
    const W = this.tmp, c = this.starC;
    if (t < T.starGo) { m.makeTranslation(c.x, c.y, c.z); return c.y; }
    const s = clamp01((t - T.starGo) / T.starFall), sl = Math.min(1, s / 0.3);
    const x = c.x + 0.025 * s, z = c.z + 0.035 * ease.out(sl) + 0.02 * Math.max(0, s - 0.3), y0 = c.y, yl = 0.017;
    const fallK = clamp01((s - 0.25) / 0.75), y = lerp(y0, yl, fallK * fallK) + (s >= 1 ? 0 : 0);
    const flip = (calm ? 0 : TAU) * ease.inOut(fallK);      // (with motion reduced it does not turn over: it drops and lies)
    W.e.set(flip + 0.35 * sl * (1 - fallK), 0.6 * fallK, 0, 'XYZ'); W.q.setFromEuler(W.e);
    let land = 0; if (t > T.starLand) { const x2 = t - T.starLand; land = 0.12 * Math.exp(-x2 * 5) * Math.sin(x2 * 18) * (calm ? 0.5 : 1); W.q.premultiply(W.q2.setFromAxisAngle(W.ax.set(0, 0, 1), land)); }
    m.compose(W.sp.set(x, y, z), W.q, W.one);
    return y;
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; if (this.done) this.hideAll(); return; }
    this.hurry = false;
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    if (ret && !this.k0) this.k0 = { t: Lt, light: this.u.uLight.value, dk: this.gu.uDk.value };
    const t = ret ? this.k0.t : Lt, Rr = ret ? L.ret : 0, U = this.u;
    this.mesh.visible = true; this.soft.visible = true;
    // his dark, and the still life in it; his light from the left; the ripening
    const slow = calm ? 1.35 : 1;
    let dk = sm(t, T.dark[0], T.dark[1] * slow), show = sm(t, T.show[0], T.show[1] * slow);
    let light = sm(t, T.light[0], T.light[1]), front = lerp(-1.1, 1.3, ease.inOut(ramp(t, T.front[0], T.front[1])));
    // (while you keep looking, the light breathes a very little)
    if (!ret && t > T.light[1]) light *= 1 - 0.04 * (0.5 - 0.5 * Math.cos((t - T.light[1]) * 0.6));
    if (ret) {
      light = this.k0.light * (1 - sm(Rr, 0, 0.45));
      show = Math.min(show, 1 - sm(Rr, 0.35, 0.62));
      dk = this.k0.dk * (1 - sm(Rr, 0.45, 1));
    }
    U.uLight.value = light; U.uFront.value = front; U.uShow.value = show; this.gu.uDk.value = dk;
    U.uRipe.value = lerp(-1.1, 1.3, ease.inOut(ramp(t, T.ripe[0], T.ripe[1]))); U.uDeep.value = sm(t, T.deep[0], T.deep[1]);
    U.uT.value = (ret ? this.k0.t + L.r : t) * (calm ? 0.5 : 1);
    // the ripe pear
    const W = this.tmp;
    this.fallAt(t, this.fp, this.fq, calm);
    W.q.copy(this.fq).multiply(this.fallQi);      // (its vertices are laid down as it lies at rest: turned from there)
    U.uFall.value.compose(this.fp, W.q, W.one); U.uFallC.value.copy(this.fp);
    // the sprig it comes to shivers; one of its flowers lets go (not while that flower is out in the rooms)
    const away = this.away; this.away = false;
    U.uSprig.value = t > T.touch ? (calm ? 0.45 : 1) * Math.exp(-(t - T.touch) * 3.2) * sstep(T.touch, T.touch + 0.05, t) : 0;
    U.uStarOn.value = away ? 0 : 1;
    const sy = this.starAt(t, U.uStar.value, calm);
    this.gu.uStarC.value.set(this.starC.x + 0.025 * clamp01((t - T.starGo) / T.starFall), t > T.starLand - 0.1 && !away ? 1 : -1, this.starC.z + 0.049 * clamp01((t - T.starGo) / T.starFall));
    // the line, once a night
    if (!L.quiet && !this.told && !ret && t > T.land + 0.4) { this.told = true; L.k.say('A ripe pear falls.', 3); }
    if (!ret) this.band.play(Lt);
  },
});
