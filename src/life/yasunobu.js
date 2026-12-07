// Kano Yasunobu's ink, for src/life/158485-monkey-trainers.js and the donkey that gets out of it (src/escape/donkey.js).
//
// His screen is ink and a little light colour on paper: forms laid in as a thin wash of grey, darker where they turn
// away, edged with a line that swells and gives out; fur and straw put on with a drier brush, the bristles parting.
// The geometry helpers are gongbi.js's (a wash: loft; a line: the form's shell turned inside out, seen only round its
// edge; a card: ribbon, stroke), drawn here with an atlas of his own marks and one material of its own.
//
//   sumiPaint()            the material. m.userData.u = { uGone (0..1 it comes apart), uDraw (what has a `birth` is drawn
//                          up to here), uShowA, uShowB (0..1: how far the monkey (A) and the donkey (B) are drawn in: wash,
//                          then the dry brush, then the line; run back to 0 they are taken out the same way) }
//   CELL                   the atlas: solid, hair, tuft, straw, blot, heads, tassel, fringe
//   monkeyGeos(c)          the monkey in parts; MONKEY_PARTS their order; poseMonkey(rig, ids, P, R) stands it
//   donkeyGeos(c)          the donkey with its two sheaves in parts; poseDonkey(rig, ids, P, R)
//   mark(geo, who)         a geometry drawn in by uShowA (1) or uShowB (2)
//
// Every creature here has its own frame: z the way it faces, y up, the origin on the ground under it, in metres.
import * as THREE from 'three';
import { canvasTexture } from '../paintlife.js';
import { Ink, loft, ribbon, stroke } from './gongbi.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ------------------------------------------------------------------ the atlas --
// Eight cells of 128 by 256 in a row, two rows, as gongbi.js lays its own (its helpers cut marks from these places). Each
// mark is white, cut out by its alpha: the colour is the vertex's. A mark's root is at the foot of its cell.
const COLS = 8, ROWS = 2, CW = 128, CH = 256;
export const CELL = { solid: 0, hair: 1, tuft: 2, straw: 3, blot: 4, heads: 5, tassel: 6, fringe: 7 };
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = canvasTexture(COLS * CW, ROWS * CH, g => {
    let s = 158485; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const cell = (i, draw) => { g.save(); g.translate((i % COLS) * CW, Math.floor(i / COLS) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); draw(); g.restore(); };
    g.clearRect(0, 0, COLS * CW, ROWS * CH);
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
    cell(CELL.solid, () => g.fillRect(0, 0, CW, CH));
    // a dry stroke of the brush laid along the hair: set down full at the root, parting into bristles, out to a point
    cell(CELL.hair, () => {
      g.beginPath(); g.moveTo(40, 256); g.quadraticCurveTo(50, 150, 64, 20); g.quadraticCurveTo(78, 150, 88, 256); g.closePath(); g.fill();
      for (let i = 0; i < 7; i++) {
        const x0 = 46 + i * 6 + (R() - 0.5) * 4, len = 170 + R() * 80, bend = (R() - 0.5) * 18;
        g.lineWidth = 4 + R() * 3; g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + bend, 256 - len * 0.6, 64 + (x0 - 64) * 1.6 + bend, 256 - len); g.stroke();
      }
    });
    // a tuft of grass, as he flicks one in under a tree: seven blades from one root, leaning and bending away
    cell(CELL.tuft, () => {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.2 + (R() - 0.5) * 0.18, len = 130 + R() * 110, bx = 64 + (i - 3) * 4;
        const tx = bx + Math.sin(a) * len, ty = 252 - Math.cos(a) * len, mx = bx + Math.sin(a) * len * 0.4, my = 252 - Math.cos(a) * len * 0.55;
        g.beginPath(); g.moveTo(bx - 5, 252); g.quadraticCurveTo(mx - 2, my, tx, ty); g.quadraticCurveTo(mx + 3, my, bx + 5, 252); g.closePath(); g.fill();
      }
    });
    // straw: a bundle of stalks, side by side, the cut ends ragged at the foot and the tops ragged too
    cell(CELL.straw, () => {
      for (let i = 0; i < 34; i++) {
        const x = 4 + R() * 120, top = 4 + R() * 40, bot = 252 - R() * 26, w = 1.6 + R() * 2.6, lean = (R() - 0.5) * 10;
        if (R() < 0.12) continue;
        g.lineWidth = w; g.beginPath(); g.moveTo(x, bot); g.quadraticCurveTo(x + lean, (top + bot) / 2, x + lean * 0.4, top); g.stroke();
      }
    });
    // a blot: an eye, a nostril, a dot of moss (in the middle of the cell)
    cell(CELL.blot, () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 50 * (0.88 + 0.12 * Math.sin(a * 3 + 1) * Math.sin(a * 5 + 0.4)); g.lineTo(64 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); });
    // the heads of a sheaf: stalks fanning out and bowing over, each ear a run of small grains
    cell(CELL.heads, () => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 13 - 0.5) * 1.6, len = 120 + R() * 80, x0 = 64 + (i / 13 - 0.5) * 50;
        const tx = x0 + Math.sin(a) * len * 0.9, ty = 250 - len * 0.75 + Math.abs(Math.sin(a)) * 50;
        g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, 252); g.quadraticCurveTo(x0 + Math.sin(a) * len * 0.3, 250 - len, tx, ty); g.stroke();
        for (let k = 0; k < 6; k++) { const q = 0.62 + k * 0.07, gx = x0 + (tx - x0) * q + Math.sin(a) * 8 * (1 - q), gy = 252 - (252 - ty) * q - (1 - Math.abs(q - 0.7)) * 22; g.beginPath(); g.ellipse(gx, gy, 3.2, 5.5, a, 0, TAU); g.fill(); }
      }
    });
    // a tassel: strands from a root, hanging and parting (the donkey's switch of tail, its forelock)
    cell(CELL.tassel, () => {
      for (let i = 0; i < 16; i++) {
        const x0 = 64 + (R() - 0.5) * 22, len = 170 + R() * 80, sw = (R() - 0.5) * 70;
        g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(x0, 252); g.quadraticCurveTo(x0 + sw * 0.3, 252 - len * 0.6, x0 + sw, 252 - len); g.stroke();
      }
    });
    // a fringe: short hairs side by side along an edge, uneven, for the outline of a furred form
    cell(CELL.fringe, () => {
      for (let i = 0; i < 26; i++) {
        const x = 4 + i * 4.8 + (R() - 0.5) * 3, len = 60 + R() * 170, lean = (R() - 0.5) * 24;
        g.lineWidth = 1.8 + R() * 2.4; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + lean * 0.4, 256 - len * 0.5, x + lean, 256 - len); g.stroke();
      }
    });
  });
  _atlas.anisotropy = 4;
  return _atlas;
}

// ------------------------------------------------------------------ the material --
// aInk: x the kind (0 a wash, 1 a line, 2 a card, 3 ground), y its birth (drawn once uDraw has passed it; -1 always),
// z who draws it in (0 nobody: it is there; 1 uShowA, the monkey; 2 uShowB, the donkey).
export function sumiPaint({ glow = 0.5, edge = 0.62, flat = 1, lum = 1.0, line = 0.0062 } = {}) {
  const u = { uGone: { value: 0 }, uDraw: { value: 1 }, uEdge: { value: edge }, uShowA: { value: 1 }, uShowB: { value: 1 },
    uFlat: { value: flat }, uLum: { value: lum }, uLine: { value: line }, uPaper: { value: new THREE.Color(0xd8ccb4) }, uInk: { value: new THREE.Color(0x0c0a08) } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    // the line: the form's shell, pushed out a little more everywhere (a brush's weight), swelling and thinning along it
    sh.vertexShader = 'attribute vec3 aInk; varying vec3 vInk; varying vec3 vObj; uniform float uLine;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vInk = aInk; vObj = position;
  if (aInk.x > 0.5 && aInk.x < 1.5) transformed += normalize(objectNormal) * uLine * (0.62 + 0.38 * sin(position.x * 61.0 + position.y * 47.0 + position.z * 53.0) * sin(position.y * 23.0 - position.z * 31.0 + 1.3));`);
    sh.fragmentShader = 'uniform float uGone, uDraw, uEdge, uShowA, uShowB, uFlat, uLum; uniform vec3 uPaper, uInk; varying vec3 vInk; varying vec3 vObj;\n' + sh.fragmentShader
      .replace('#include <alphatest_fragment>', /* glsl */`#include <alphatest_fragment>
  if (vInk.x > 0.5 && vInk.x < 1.5 && !gl_FrontFacing) discard;            // the line: a shell, seen only from inside it
  if (vInk.y > uDraw) discard;                                               // not drawn yet
  float inkH = fract(sin(dot(floor(gl_FragCoord.xy / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
  if (uGone > 0.0 && inkH < uGone * 1.02) discard;                           // coming apart
  float inkS = vInk.z > 1.5 ? uShowB : uShowA;
  if (vInk.z > 0.5 && inkS < 0.999) {
    // drawn in as he would: first the pale wash of the form, soaking in from many small pools that spread and meet;
    // then the dry brush of fur or straw, in drifts; then the line round it all (a shell behind the form, so it can
    // only come once the form is there). Run backwards, the line lifts first and the wash dries out last.
    bool inkLine = vInk.x > 0.5 && vInk.x < 1.5, inkCard = vInk.x > 1.5 && vInk.x < 2.5;
    vec3 q = vObj * (inkLine ? 70.0 : inkCard ? 16.0 : 46.0);
    float oh = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6) + 0.9 * sin(q.z * 1.21)) * sin(q.y * 1.13 + 1.5 * sin(q.z * 0.71 + 2.1) + 0.8 * sin(q.x * 0.93));
    oh = 0.7 * oh + 0.3 * (0.5 + 0.5 * sin(q.z * 2.9 + 2.0 * sin(q.x * 2.3)) * sin(q.x * 3.1 + q.y * 2.7));
    float os = inkLine ? (inkS - 0.62) * 3.0 : inkCard ? (inkS - 0.3) * 2.6 : inkS * 2.6;
    if (oh * 0.8 + 0.1 > os) discard;
  }`)
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
  if (vInk.x < 0.5 || vInk.x > 2.5) {
    // a wash, laid flat: one tone, a little darker in a band where the form turns away (the wash pools at its edge),
    // and broken here and there where the brush ran dry and the paper shows through
    float inkF = abs(dot(normalize(normal), normalize(vViewPosition)));
    // (the wash a little uneven in broad pools; and here and there a thin streak where the brush ran dry, drawn out
    // along the form as the stroke went, the paper showing in it)
    vec3 wq = vObj * 26.0;
    float pool = sin(wq.x + 1.9 * sin(wq.y * 0.7 + 0.4) + 1.1 * sin(wq.z * 1.3)) * sin(wq.y * 1.2 + 1.6 * sin(wq.z * 0.8 + 2.0) + 0.7 * sin(wq.x * 1.1));
    diffuseColor.rgb *= 1.0 + 0.07 * pool;
    float st = sin(vObj.x * 260.0 + 2.5 * sin(vObj.y * 31.0) + vObj.z * 190.0) * (0.5 + 0.5 * sin(vObj.y * 23.0 + vObj.x * 7.0 + 1.7));
    float paper = smoothstep(0.82, 0.97, st) * 0.4;
    diffuseColor.rgb = mix(diffuseColor.rgb, uPaper, paper);
    diffuseColor.rgb *= mix(uEdge, 1.0, smoothstep(0.08, 0.32, inkF));
    if (vInk.x > 2.5) {
      float lv = vObj.y * 30.0, lw = clamp(fwidth(lv), 1.0e-4, 0.25);
      float foot = (1.0 - smoothstep(lw * 1.0, lw * 2.6, lv)) * (0.45 + 0.55 * sin(vObj.x * 19.0 + vObj.z * 23.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.017, 0.012), 0.8 * clamp(foot, 0.0, 1.0));
    }
  }
  if (vInk.x > 0.5 && vInk.x < 1.5) diffuseColor.rgb = uInk;
  totalEmissiveRadiance *= diffuseColor.rgb;`)
      // ink on paper takes no modelling from the room's lamps: the tone is the tone (uFlat 1), the line is black
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, diffuseColor.rgb * ((vInk.x > 0.5 && vInk.x < 1.5) ? 1.0 : uLum), uFlat);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'sumi';
  return m;
}
// Mark a geometry (all of it) as drawn in by uShowA (1) or uShowB (2).
export function mark(geo, who) { const a = geo.attributes.aInk; for (let i = 0; i < a.count; i++) a.setZ(i, who); a.needsUpdate = true; return geo; }

// ------------------------------------------------------------------ small makers --
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _one = V(1, 1, 1);
// A matrix: at (x, y, z), turned (pitch about x, yaw about y, roll about z, YXZ)
const M4 = (x, y, z, pitch = 0, yaw = 0, roll = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), _one);
// A limb: lofted along -y from its joint (a loft runs along z; turned so z goes down and its y faces forward)
const DOWN = new THREE.Matrix4().makeRotationX(Math.PI / 2), UP = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
const along = (M, base) => new THREE.Matrix4().multiplyMatrices(M || new THREE.Matrix4(), base);
// an ellipsoid as a loft: centre c, radii r (x, y, z), turned by M about its centre
function egg(G, c, r, col, { n = 12, rings = 7, hull = 0, M = null, seed = 1, gap = 0, ink = null } = {}) {
  const secs = []; for (let i = 0; i <= rings; i++) { const a = -Math.PI / 2 + Math.PI * i / rings, k = Math.cos(a); secs.push({ z: Math.sin(a) * r[2], rx: Math.max(1e-4, r[0] * k), ry: Math.max(1e-4, r[1] * k) }); }
  const T = new THREE.Matrix4().makeTranslation(c[0], c[1], c[2]); if (M) T.multiply(M);
  loft(G, secs, n, col, { M: T, hull, seed, gap, cap: 0, ink });
}
// cards of dry brush lying on a surface: list of { p, d (the way the hair lies), n (out of the surface), l, w, c }
function hairs(G, list, cell = CELL.hair, lift = 0.0015) {
  for (const h of list) {
    const a = h.p.clone().addScaledVector(h.n, lift), b = a.clone().addScaledVector(h.d, h.l), mid = a.clone().lerp(b, 0.5).addScaledVector(h.n, h.l * (h.rise || 0.12));
    ribbon(G, [a, mid, b], [h.w * 0.5, h.w * 0.46, h.w * 0.2], h.n, cell, h.c, { lift: 0 });
  }
}

// ------------------------------------------------------------------ the monkey --
// Measured off his: a macaque, standing about 0.44 m to the crown here; a compact body, the back a deeper grey and the
// chest and belly paler, done in fine hairs; a round head dark on the crown, the face a pale mask with a low brow, a
// short muzzle and a deep-set eye; long fingers and toes; the tail hanging down behind to the ground. Parts, each in
// its own frame (the joint at the origin): hips (the lower trunk, up from the hip joints), chest (from the waist up to
// the neck), head (from the top of the neck), upper arms and forearms and thighs and shins (down from their joints),
// hands and feet (from wrist and ankle, the fingers and toes along +z), the tail in three, and his stick.
export const MONKEY_PARTS = ['hips', 'chest', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'tail0', 'tail1', 'tail2', 'stick'];
export const MK = {
  waist: 0.07, neck: [0, 0.128, 0.008], shoulder: [0.05, 0.098, -0.004], hip: [0.032, 0, -0.004],
  arm: 0.088, fore: 0.082, thigh: 0.092, shin: 0.088, ankle: 0.016, tail: [0, -0.01, -0.045], tailSeg: [0.07, 0.065, 0.06],
};
// (as generators, a part at a time, so a build can be spread over frames; monkeyGeos and donkeyGeos run them through)
const run = g => { let r; do r = g.next(); while (!r.done); return r.value; };
export const monkeyGeos = (c, o) => run(monkeyGeosGen(c, o));
export const donkeyGeos = (c, o) => run(donkeyGeosGen(c, o));
export function* monkeyGeosGen(c, { seed = 3, line = 0.0056 } = {}) {
  const R = (() => { let s = seed * 7919 + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
  const INK = c('#2a231c', 0.05), BACK = c('#4c4640', 0.1), MID = c('#6a6259', 0.1), PALE = c('#91877a', 0.1), FACE = c('#c2b59f', 0.1), CROWN = c('#3a352f', 0.08);
  const HAIR_D = c('#3e3832', 0.08), HAIR_M = c('#554e46', 0.1), HAIR_L = c('#a49a8b', 0.1);
  const tone = (a, b, k, into) => into.copy(a).lerp(b, clamp(k, 0, 1));
  const out = {};
  const part = (fn) => { const G = new Ink(); fn(G); return G.drawnIn().geo(); };
  // the wash of a furred form: deeper on the back (-z), paler under and in front (+z), lighter down a limb
  const furTone = (front = 0.5) => (p, n, into) => tone(BACK, PALE, 0.5 + 0.14 * n.z * front + 0.04 * Math.sin(p.x * 90 + p.y * 70), into);
  // hairs over a lofted form: n of them at (t along it 0..1, round it a), lying along its length (down the form)
  const coat = (G, n, at, { len = [0.018, 0.032], w = [0.0035, 0.006], dark = 0.6, keep = null, flip = false, cell = CELL.hair, rise = 0.12, wash = null, light = 0.35 } = {}) => {
    const list = [];
    for (let i = 0; i < n; i++) {
      const t = R(), a = R() * TAU, s = at(t, a); if (!s || (keep && !keep(s, t, a))) continue;
      // each hair a little darker than the wash it lies on, or (fewer) a little paler: the dry brush over the wet
      const k = R(), base = wash ? wash(s.p, s.n, new THREE.Color()) : MID.clone();
      const col = k < dark ? base.multiplyScalar(0.3 + 0.16 * R()) : base.lerp(FACE, light * (0.7 + 0.6 * R()));
      list.push({ p: s.p, n: s.n, d: (flip ? s.d.clone().negate() : s.d).normalize(), l: len[0] + R() * (len[1] - len[0]), w: w[0] + R() * (w[1] - w[0]), c: col, rise });
    }
    hairs(G, list, cell);
  };
  // a point on a loft along y (secs: [{ y, rx, rz (front), rb (back), x?, z? }]) at t (0..1 up it) and round a
  const onTrunk = (secs) => (t, a) => {
    const f = t * (secs.length - 1), i = Math.min(secs.length - 2, Math.floor(f)), q = f - i, A = secs[i], B = secs[i + 1];
    const y = A.y + (B.y - A.y) * q, rx = A.rx + (B.rx - A.rx) * q, zf = (A.rz + (B.rz - A.rz) * q), zb = (A.rb + (B.rb - A.rb) * q), z0 = (A.z || 0) + ((B.z || 0) - (A.z || 0)) * q;
    const ca = Math.cos(a), sa = Math.sin(a), rz = sa >= 0 ? zf : zb;
    const p = V(rx * ca, y, z0 + rz * sa), n = V(ca / rx, 0, sa / rz).normalize();
    return { p, n, d: V(0, -1, 0).addScaledVector(n, -0.1) };
  };
  // a trunk lofted along y: secs as above (rz: front, toward +z; rb: back)
  const trunk = (G, secs, col, hull, M = null) => {
    // (the loft's y above its axis turns to -z under UP, so: ry = back, rb = front)
    loft(G, secs.map(s => ({ z: s.y, x: s.x || 0, y: -(s.z || 0), rx: s.rx, ry: s.rb, rb: s.rz })), 14, col, { M: along(M, UP), hull, seed: R() * 9, gap: 0.05 });
  };
  // a limb lofted down -y from its joint: secs [{ y (down, positive), r, rf (front), rb (back) }]
  const limb = (G, secs, col, hull, M = null) => loft(G, secs.map(s => ({ z: s.y, x: s.x || 0, y: s.z || 0, rx: s.r, ry: s.rf || s.r, rb: s.rb || s.r })), 10, col, { M: along(M, DOWN), hull, seed: R() * 9, gap: 0.08 });
  const onLimb = (secs) => (t, a) => {
    const f = t * (secs.length - 1), i = Math.min(secs.length - 2, Math.floor(f)), q = f - i, A = secs[i], B = secs[i + 1];
    const y = A.y + (B.y - A.y) * q, r = A.r + (B.r - A.r) * q, ca = Math.cos(a), sa = Math.sin(a);
    const rf = (A.rf || A.r) + ((B.rf || B.r) - (A.rf || A.r)) * q, rb = (A.rb || A.r) + ((B.rb || B.r) - (A.rb || A.r)) * q, rz = sa >= 0 ? rf : rb;
    return { p: V(r * ca, -y, rz * sa), n: V(ca / r, 0, sa / rz).normalize(), d: V(0, -1, 0) };
  };

  // ---- the hips: the lower trunk, the rump round and full, the belly paler
  const HIPS = [{ y: -0.04, rx: 0.02, rz: 0.02, rb: 0.022, z: -0.006 }, { y: -0.03, rx: 0.038, rz: 0.036, rb: 0.04, z: -0.006 }, { y: -0.008, rx: 0.048, rz: 0.044, rb: 0.048 }, { y: 0.025, rx: 0.05, rz: 0.046, rb: 0.046 }, { y: 0.06, rx: 0.047, rz: 0.044, rb: 0.044 }, { y: 0.085, rx: 0.043, rz: 0.04, rb: 0.042 }];
  out.hips = part(G => {
    trunk(G, HIPS, furTone(0.9), line);
    coat(G, 162, onTrunk(HIPS), { wash: furTone(0.9), dark: 0.75, keep: (s) => s.p.y > -0.03 });
    coat(G, 40, onTrunk(HIPS), { wash: furTone(0.9), cell: CELL.fringe, len: [0.012, 0.02], w: [0.01, 0.016], dark: 1, keep: (s) => s.n.z < -0.3, rise: 0.35 });
  }); yield;
  // ---- the chest: broad at the shoulders, the back deeper grey, the chest paler with fine hairs, the neck short
  const CHEST = [{ y: -0.02, rx: 0.043, rz: 0.04, rb: 0.042 }, { y: 0.02, rx: 0.048, rz: 0.044, rb: 0.046 }, { y: 0.06, rx: 0.053, rz: 0.044, rb: 0.05 }, { y: 0.095, rx: 0.056, rz: 0.038, rb: 0.05, z: -0.004 }, { y: 0.115, rx: 0.042, rz: 0.03, rb: 0.04, z: -0.002 }, { y: 0.13, rx: 0.028, rz: 0.024, rb: 0.03, z: 0.004 }, { y: 0.145, rx: 0.022, rz: 0.02, rb: 0.024, z: 0.008 }];
  out.chest = part(G => {
    trunk(G, CHEST, furTone(1.1), line);
    coat(G, 216, onTrunk(CHEST), { wash: furTone(1.1), dark: 0.75 });
    // the fine hairs on the chest he draws in short pale strokes, and a fringe along the back's outline
    coat(G, 72, onTrunk(CHEST), { wash: furTone(1.1), dark: 0.0, light: 0.4, len: [0.012, 0.02], w: [0.0025, 0.004], keep: (s) => s.n.z > 0.5 && s.p.y < 0.1 });
    coat(G, 47, onTrunk(CHEST), { wash: furTone(1.1), cell: CELL.fringe, len: [0.012, 0.022], w: [0.012, 0.018], dark: 1, keep: (s) => s.n.z < -0.2, rise: 0.4 });
  }); yield;
  // ---- the head: the crown dark, a ruff of hair round the face, the face a pale mask under a low brow, a short muzzle
  out.head = part(G => {
    const crownTone = (p, n, into) => tone(CROWN, MID, 0.25 + 0.5 * Math.max(0, n.z) - 0.3 * Math.max(0, n.y), into);
    egg(G, [0, 0.036, -0.004], [0.04, 0.039, 0.041], crownTone, { hull: line * 0.9, seed: 4, gap: 0.1 });
    // the face: a flattened pale mask set into the front of the head, the brow over it, the muzzle out from it
    const faceTone = (p, n, into) => tone(FACE, PALE, 0.15 + 0.35 * Math.max(0, -n.y) + 0.25 * Math.abs(n.x), into);
    egg(G, [0, 0.028, 0.024], [0.029, 0.031, 0.018], faceTone, { hull: line * 0.7, seed: 7, gap: 0.25 });
    egg(G, [0, 0.012, 0.038], [0.018, 0.017, 0.016], faceTone, { hull: line * 0.75, seed: 9, gap: 0.1 });
    egg(G, [0, 0.046, 0.034], [0.03, 0.008, 0.012], (p, n, into) => tone(CROWN, MID, 0.3, into), { hull: line * 0.6, seed: 11, gap: 0.2 });
    // the ears, small, round, flat to the head; the eyes deep under the brow (a lid line and a dot); nostrils; the mouth
    for (const s of [-1, 1]) {
      egg(G, [s * 0.038, 0.038, -0.006], [0.006, 0.013, 0.011], (p, n, into) => tone(MID, FACE, 0.4, into), { hull: line * 0.6, n: 8, rings: 4, seed: 13 + s });
      egg(G, [s * 0.0135, 0.034, 0.0405], [0.0055, 0.0045, 0.003], (p, n, into) => into.copy(INK), { n: 8, rings: 4 });
      stroke(G, V(s * 0.006, 0.0415, 0.042), V(s * 0.022, 0.039, 0.036), 0.0032, V(0, 0.2, 1).normalize(), INK);
      egg(G, [s * 0.005, 0.017, 0.053], [0.0025, 0.0018, 0.0015], (p, n, into) => into.copy(INK), { n: 6, rings: 3 });
    }
    stroke(G, V(-0.013, 0.003, 0.046), V(0.013, 0.003, 0.046), 0.0028, V(0, -0.1, 1).normalize(), INK, { bow: V(0, -0.0035, 0.002) });
    // the ruff: hair standing out round the face and over the crown, in his dry strokes
    const list = [];
    for (let i = 0; i < 70; i++) {
      const a = R() * TAU, b = (R() - 0.35) * 2.2, n = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).normalize();
      if (n.z > 0.62 && n.y < 0.5) continue;      // (not over the face)
      const p = V(n.x * 0.04, 0.036 + n.y * 0.039, -0.004 + n.z * 0.041), d = V(0, -1, -0.6).addScaledVector(n, 0.5).normalize();
      if (n.z > 0.2) d.set(n.x * 1.4, -0.2, 0.3).normalize();
      const k = R(); list.push({ p, n, d, l: 0.012 + R() * 0.012, w: 0.008 + R() * 0.008, c: k < 0.5 ? HAIR_D : HAIR_M, rise: 0.25 });
    }
    hairs(G, list, CELL.hair);
  }); yield;
  // ---- arms: the upper arm full at the shoulder, the forearm tapering to a narrow wrist
  const ARM = [{ y: -0.012, r: 0.019 }, { y: 0.0, r: 0.021 }, { y: 0.04, r: 0.018 }, { y: 0.08, r: 0.0145 }, { y: 0.094, r: 0.012 }];
  const FORE = [{ y: -0.006, r: 0.0135 }, { y: 0.02, r: 0.014 }, { y: 0.06, r: 0.0105 }, { y: 0.082, r: 0.0085 }, { y: 0.09, r: 0.007 }];
  const limbTone = (p, n, into) => tone(BACK, PALE, 0.48 + 0.1 * n.z, into);
  for (const s of ['L', 'R']) {
    out['arm' + s] = part(G => { limb(G, ARM, limbTone, line); coat(G, 72, onLimb(ARM), { wash: limbTone, dark: 0.75, len: [0.016, 0.028] }); }); yield;
    out['fore' + s] = part(G => { limb(G, FORE, limbTone, line); coat(G, 50, onLimb(FORE), { wash: limbTone, dark: 0.7, len: [0.012, 0.022], keep: s => s.p.y > -0.075 }); }); yield;
  }
  // ---- hands: a narrow palm and long fingers, drawn in a few sure lines; the fingers along +z, curled down a little
  const handTone = (p, n, into) => tone(MID, FACE, 0.18 + 0.22 * Math.max(0, -n.y), into);
  const hand = G => {
    egg(G, [0, -0.004, 0.012], [0.011, 0.006, 0.016], handTone, { hull: line * 0.65, n: 10, rings: 5, seed: 21 });
    for (let f = 0; f < 4; f++) {
      const x = (f - 1.5) * 0.0055, a = V(x, -0.005, 0.024), b = V(x * 1.15, -0.008, 0.038), c2 = V(x * 1.2, -0.013, 0.046);
      stroke(G, a, b, 0.0055, V(0, 1, 0), handTone(a, V(0, 1, 0), new THREE.Color())); stroke(G, b, c2, 0.0048, V(0, 1, 0), handTone(a, V(0, 1, 0), new THREE.Color()));
      stroke(G, a.clone().add(V(0, 0.0012, 0)), c2.clone().add(V(0, 0.0012, 0)), 0.0016, V(0, 1, 0), INK, { lift: 0.0003 });
    }
    // the thumb, set low and apart
    stroke(G, V(0.009, -0.005, 0.006), V(0.016, -0.008, 0.024), 0.006, V(0, 1, 0), handTone(V(), V(0, 1, 0), new THREE.Color()));
    stroke(G, V(0.0095, -0.0035, 0.006), V(0.0165, -0.0065, 0.024), 0.0016, V(0, 1, 0), INK);
  };
  out.handL = part(G => hand(G)); out.handR = part(G => hand(G)); yield;
  // ---- legs: a full thigh, a shin, and the long foot with its long toes (from the ankle, toes along +z)
  const THIGH = [{ y: -0.014, r: 0.024 }, { y: 0.0, r: 0.027, rf: 0.028 }, { y: 0.04, r: 0.023, rf: 0.025 }, { y: 0.082, r: 0.016 }, { y: 0.097, r: 0.013 }];
  const SHIN = [{ y: -0.006, r: 0.0145 }, { y: 0.02, r: 0.015, rb: 0.018 }, { y: 0.055, r: 0.012, rb: 0.013 }, { y: 0.088, r: 0.0085 }, { y: 0.096, r: 0.0075 }];
  for (const s of ['L', 'R']) {
    out['thigh' + s] = part(G => { limb(G, THIGH, limbTone, line); coat(G, 86, onLimb(THIGH), { wash: limbTone, dark: 0.75, len: [0.018, 0.03] }); }); yield;
    out['shin' + s] = part(G => { limb(G, SHIN, limbTone, line); coat(G, 47, onLimb(SHIN), { wash: limbTone, dark: 0.7, len: [0.012, 0.022], keep: s => s.p.y > -0.08 }); }); yield;
    out['foot' + s] = part(G => {
      egg(G, [0, -0.006, 0.016], [0.011, 0.0065, 0.024], handTone, { hull: line * 0.65, n: 10, rings: 5, seed: 31 });
      for (let f = 0; f < 4; f++) {
        const x = (f - 1.5) * 0.0058, a = V(x, -0.009, 0.036), b = V(x * 1.2, -0.012, 0.054);
        stroke(G, a, b, 0.0055, V(0, 1, 0), handTone(a, V(0, 1, 0), new THREE.Color())); stroke(G, a.clone().add(V(0, 0.0012, 0)), b.clone().add(V(0, 0.0012, 0)), 0.0015, V(0, 1, 0), INK, { lift: 0.0003 });
      }
      stroke(G, V(0.01, -0.008, 0.012), V(0.02, -0.011, 0.032), 0.006, V(0, 1, 0), handTone(V(), V(0, 1, 0), new THREE.Color()));
    }); yield;
  }
  // ---- the tail, in three lengths, each from its root down -y, tapering, darker; hair along it
  for (let i = 0; i < MK.tailSeg.length; i++) { const len = MK.tailSeg[i];
    const r0 = 0.0105 - i * 0.0025, r1 = r0 - 0.0025, T = [{ y: -0.006, r: r0 }, { y: len * 0.5, r: (r0 + r1) / 2 }, { y: len + 0.004, r: Math.max(0.003, r1) }];
    out['tail' + i] = part(G => { limb(G, T, (p, n, into) => tone(BACK, MID, 0.3 + 0.2 * n.z, into), line * 0.85); coat(G, 25, onLimb(T), { wash: (p, n, into) => tone(BACK, MID, 0.3, into), dark: 0.8, len: [0.016, 0.026], w: [0.004, 0.007] }); });
  yield; }
  // ---- his stick: a thin peeled switch, the tip curled over in a little hook, in one line of ink. Along +z from the grip.
  out.stick = part(G => {
    const pts = []; for (let i = 0; i <= 12; i++) { const q = i / 12; pts.push(V(0.002 * Math.sin(q * 5), 0.006 * Math.sin(q * 3.1), -0.03 + q * 0.17)); }
    for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 1.15; pts.push(V(0.001, 0.012 - Math.cos(a) * 0.012 + 0.0, 0.14 + Math.sin(a) * 0.014)); }
    const w = pts.map((_, i) => (i < 13 ? 0.0024 - i * 0.00006 : 0.0016 - (i - 13) * 0.00012));
    ribbon(G, pts, w, V(1, 0, 0), CELL.solid, INK, { lift: 0 });
    ribbon(G, pts, w, V(0, 1, 0), CELL.solid, INK, { lift: 0 });
  }); yield;
  for (const k of MONKEY_PARTS) mark(out[k], 1);
  return out;
}

// ------------------------------------------------------------------ posing the monkey --
// P, a pose in the monkey's own frame (see newMonkeyPose): where the hip joints are and how the body is turned; how the
// chest bends from the waist and the head from the neck; where each hand and foot is (it reaches them, two bones each,
// the elbows behind, the knees in front); how each hand and foot is turned; the tail; and a turn of the whole about a
// point (the somersault). R: the creature's place in the room (a Matrix4, its scale in it).
export const newMonkeyPose = () => ({
  hip: [0, 0.185, 0], pitch: 0, yaw: 0, roll: 0,
  chest: [0, 0, 0], head: [0, 0, 0],
  hand: [[0.06, 0.1, 0.06], [-0.06, 0.1, 0.06]], foot: [[0.04, 0.016, 0.02], [-0.04, 0.016, 0.02]],
  handTurn: [[0, 0, 0], [0, 0, 0]], footTurn: [[0, 0, 0], [0, 0, 0]],
  tail: [0.5, 0.25, 0.15, 0], stick: [0, 0, 0], spin: 0, spinAt: [0, 0.2, 0],
});
const _M = {}; for (const k of [...MONKEY_PARTS, 'root', 'spin', 'tmp', 'W']) _M[k] = new THREE.Matrix4();
const _a = V(), _b = V(), _c = V(), _d = V(), _x = V(), _y = V(), _z = V(), _p = V(), _t = V();
const setM = (m, x, y, z, pitch, yaw, roll) => { _e.set(pitch, yaw, roll, 'YXZ'); _q.setFromEuler(_e); return m.compose(_p.set(x, y, z), _q, _one); };
const local = (m, x, y, z, pitch = 0, yaw = 0, roll = 0) => setM(_M.tmp, x, y, z, pitch, yaw, roll) && m.multiply(_M.tmp);
// A bone's matrix: from `from`, with its -y along `dir`, its +z as near `pole` as it can be (in the frame both are in).
function boneTo(m, from, dir, pole) {
  _y.copy(dir).normalize().negate();
  _z.copy(pole).addScaledVector(_y, -pole.dot(_y)); if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize();
  _x.crossVectors(_y, _z).normalize();
  m.makeBasis(_x, _y, _z); m.setPosition(from); return m;
}
// Two bones from S (lengths a, b) reaching T, the bend toward `bend` (a direction); fills m1, m2, and returns the end.
const _s = V(), _e2 = V(), _k = V(), _n = V();
function reach(m1, m2, S, T, a, b, bend, pole) {
  _d.subVectors(T, S); let L = _d.length(); const mx = (a + b) * 0.995, mn = Math.abs(a - b) + 1e-3;
  if (L > mx) { _d.multiplyScalar(mx / L); L = mx; } else if (L < mn) { _d.multiplyScalar(mn / Math.max(L, 1e-6)); L = mn; }
  _n.copy(_d).normalize();
  // the joint between: off the line toward bend
  const ca = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), h = a * Math.sqrt(1 - ca * ca);
  _k.copy(bend).addScaledVector(_n, -bend.dot(_n)); if (_k.lengthSq() < 1e-8) _k.set(0, 0, 1); _k.normalize();
  _e2.copy(S).addScaledVector(_n, a * ca).addScaledVector(_k, h);
  boneTo(m1, S, _t.subVectors(_e2, S), pole);
  _s.copy(S).add(_d);
  boneTo(m2, _e2, _t.subVectors(_s, _e2), pole);
  return _s;
}
const _bendKnee = V(), _bendElbow = V(), _pole = V(), _tgt = V(), _sh = V();
// The stick's matrix: W (the whole), its grip at (x, y, z) in the whole's frame, its tip pitched down and turned by yaw.
export function stickAt(m, W, x, y, z, pitch, yaw) { setM(_M.tmp, x, y, z, pitch, yaw, 0); return m.multiplyMatrices(W, _M.tmp); }
// The pose: every part's matrix, in the room (R), set in the rig. ids: { part: instance }.
export function poseMonkey(rig, ids, P, R) {
  const M = _M;
  // the whole, turned about spinAt by spin (the somersault: about the creature's own x)
  M.spin.copy(R); local(M.spin, P.spinAt[0], P.spinAt[1], P.spinAt[2], P.spin, 0, 0); local(M.spin, -P.spinAt[0], -P.spinAt[1], -P.spinAt[2]);
  const W = M.W.copy(M.spin);
  // hips, chest, head
  M.hips.copy(W); local(M.hips, P.hip[0], P.hip[1], P.hip[2], P.pitch, P.yaw, P.roll);
  M.chest.copy(M.hips); local(M.chest, 0, MK.waist, 0, P.chest[0], P.chest[1], P.chest[2]);
  M.head.copy(M.chest); local(M.head, MK.neck[0], MK.neck[1], MK.neck[2], P.head[0], P.head[1], P.head[2]);
  for (const k of ['hips', 'chest', 'head']) rig.mat(ids[k], M[k]);
  // the tail, from the back of the hips, hanging and curving
  M.tail0.copy(M.hips); local(M.tail0, MK.tail[0], MK.tail[1], MK.tail[2], -P.tail[0], P.tail[3], 0);
  M.tail1.copy(M.tail0); local(M.tail1, 0, -MK.tailSeg[0], 0, -P.tail[1], P.tail[3] * 0.6, 0);
  M.tail2.copy(M.tail1); local(M.tail2, 0, -MK.tailSeg[1], 0, -P.tail[2], P.tail[3] * 0.4, 0);
  for (const k of ['tail0', 'tail1', 'tail2']) rig.mat(ids[k], M[k]);
  // limbs: reached in the frame of the whole (W), from their joints. Elbows go back and a little out; knees forward and out.
  _M.inv = _M.inv || new THREE.Matrix4(); const inv = _M.inv.copy(W).invert();
  for (let i = 0; i < 2; i++) {
    const sd = i === 0 ? 1 : -1, S = i === 0 ? 'L' : 'R';
    // (joint positions in the whole's frame)
    _sh.set(sd * MK.shoulder[0], MK.shoulder[1], MK.shoulder[2]).applyMatrix4(M.chest).applyMatrix4(inv);
    _tgt.set(P.hand[i][0], P.hand[i][1], P.hand[i][2]);
    _bendElbow.set(sd * 0.35, -0.25, -1).normalize(); _pole.set(sd * 0.3, 0, 1);
    reach(M['arm' + S], M['fore' + S], _sh, _tgt, MK.arm, MK.fore, _bendElbow, _pole);
    M['arm' + S].premultiply(W); M['fore' + S].premultiply(W);
    // the hand at the wrist, turned by handTurn (pitch, yaw, roll) from the forearm's line
    M['hand' + S].copy(M['fore' + S]); local(M['hand' + S], 0, -MK.fore, 0, Math.PI / 2 + P.handTurn[i][0], P.handTurn[i][1], P.handTurn[i][2]);
    _sh.set(sd * MK.hip[0], MK.hip[1], MK.hip[2]).applyMatrix4(M.hips).applyMatrix4(inv);
    _tgt.set(P.foot[i][0], P.foot[i][1] + MK.ankle, P.foot[i][2]);
    _bendKnee.set(sd * 0.25, 0.05, 1).normalize(); _pole.set(sd * 0.2, 0, 1);
    reach(M['thigh' + S], M['shin' + S], _sh, _tgt, MK.thigh, MK.shin, _bendKnee, _pole);
    M['thigh' + S].premultiply(W); M['shin' + S].premultiply(W);
    // the foot flat in the whole's frame (as on the ground), turned by footTurn
    M['foot' + S].copy(W); local(M['foot' + S], P.foot[i][0], P.foot[i][1] + MK.ankle, P.foot[i][2], P.footTurn[i][0], P.footTurn[i][1] + sd * 0.12, P.footTurn[i][2]);
    for (const k of ['arm', 'fore', 'hand', 'thigh', 'shin', 'foot']) rig.mat(ids[k + S], M[k + S]);
  }
  // the stick, in the left hand: at the grip, laid in the whole's frame by stick (pitch: the tip down from level; yaw:
  // round to its left from straight ahead)
  _p.set(0, -0.009, 0.014).applyMatrix4(M.handL).applyMatrix4(inv);
  stickAt(M.stick, W, _p.x, _p.y, _p.z, P.stick[0], P.stick[1]);
  rig.mat(ids.stick, M.stick);
}

// ------------------------------------------------------------------ the donkey --
// The little donkey of his fifth panel, led home under the harvest: long ears up, a long pale face, a short upright
// mane, a rounded barrel, slim legs and small hooves, a thin tail with a switch at its end; a grey-brown wash, paler
// under the belly and round the muzzle and eye. Over its back two sheaves of rice straw tied upright on either side,
// bound round the middle with straw rope, the cut ends ragged below and the heavy heads bowing over above.
// About 0.48 m to the withers here. Parts: body (with the mane), neck, head, two ears, four upper legs and four lower
// legs with their hooves, the tail in two, and the sheaves on either side.
export const DONKEY_PARTS = ['body', 'neck', 'head', 'earL', 'earR', 'ulFL', 'ulFR', 'ulHL', 'ulHR', 'llFL', 'llFR', 'llHL', 'llHR', 'tail0', 'tail1', 'sheafL', 'sheafR'];
export const DK = {
  body: [0, 0.33, 0], neck: [0, 0.055, 0.165], neckLen: 0.15, neckA: 0.88, headA: 1.05, ear: [0.02, 0.022, -0.006],
  hipF: [0.05, -0.06, 0.13], hipH: [0.052, -0.05, -0.15], upper: 0.13, lower: 0.14, tail: [0, 0.02, -0.215], tailSeg: [0.11, 0.1], sheaf: [0.105, 0.03, 0],
};
export function* donkeyGeosGen(c, { seed = 5, line = 0.0066, light = 1 } = {}) {
  const R = (() => { let s = seed * 7919 + 3; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
  const INK = c('#2a231c', 0.05), DARK = c('#4d463f', 0.1), MID = c('#776d61', 0.1), PALE = c('#a39783', 0.1), MUZZ = c('#c4b8a2', 0.1);
  const STRAW_D = c('#3f392f', 0.08), STRAW_M = c('#60584a', 0.1), STRAW_L = c('#8d8268', 0.1), ROPE = c('#3a332a', 0.08);
  const tone = (a, b, k, into) => into.copy(a).lerp(b, clamp(k, 0, 1));
  const out = {}, part = fn => { const G = new Ink(); fn(G); return G.drawnIn().geo(); };
  const coatTone = (p, n, into) => tone(DARK, PALE, 0.66 - 0.1 * n.y + 0.04 * Math.sin(p.z * 40 + p.x * 30), into);
  // ---- the body: a barrel, along z, deepest behind the girth; a short upright mane along the neck is the neck's
  out.body = part(G => {
    const secs = [{ z: -0.225, y: 0.0, rx: 0.035, ry: 0.04 }, { z: -0.205, y: 0.005, rx: 0.075, ry: 0.078, rb: 0.075 }, { z: -0.15, y: 0.01, rx: 0.094, ry: 0.09, rb: 0.096 }, { z: -0.07, y: 0.0, rx: 0.098, ry: 0.088, rb: 0.112 },
      { z: 0.02, y: 0.0, rx: 0.096, ry: 0.088, rb: 0.116 }, { z: 0.1, y: 0.01, rx: 0.09, ry: 0.092, rb: 0.104 }, { z: 0.16, y: 0.02, rx: 0.074, ry: 0.086, rb: 0.086 }, { z: 0.2, y: 0.03, rx: 0.048, ry: 0.058, rb: 0.055 }];
    loft(G, secs, 14, coatTone, { hull: line, seed: 2, gap: 0.12 });
    // the hair, short, laid back along the barrel, a few dry strokes where the form turns
    const list = [];
    for (let i = 0; i < 84; i++) {
      const z = -0.19 + R() * 0.37, a = R() * TAU, k = Math.sin(Math.PI * (z + 0.22) / 0.44), n = V(Math.cos(a), Math.sin(a) * 1.05, 0).normalize();
      if (Math.abs(n.x) < 0.35) continue;
      const p = V(Math.cos(a) * 0.09 * k, Math.sin(a) * 0.085 * k + 0.005, z);
      list.push({ p, n, d: V(0, -0.35, -1).normalize(), l: 0.022 + R() * 0.024, w: 0.008 + R() * 0.008, c: R() < 0.6 ? INK : DARK, rise: 0.08 });
    }
    hairs(G, list, CELL.hair);
  }); yield;
  // ---- the neck: up and forward from the chest, deep at the root; the mane a short upright brush along its top
  out.neck = part(G => {
    const T = M4(0, 0, 0, -DK.neckA, 0, 0);
    loft(G, [{ z: -0.045, y: 0, rx: 0.044, ry: 0.05 }, { z: 0.0, y: 0, rx: 0.048, ry: 0.058, rb: 0.062 }, { z: 0.06, y: 0.004, rx: 0.037, ry: 0.046, rb: 0.048 }, { z: 0.12, y: 0.004, rx: 0.029, ry: 0.037 }, { z: DK.neckLen + 0.012, y: 0.002, rx: 0.026, ry: 0.031 }], 12, coatTone, { M: T, hull: line, seed: 6, gap: 0.12 });
    const list = [];
    for (let i = 0; i < 16; i++) { const z = 0.0 + i / 15 * (DK.neckLen - 0.01), top = 0.058 - z * 0.15, p = V(0, top - 0.004, z).applyMatrix4(T), up = V(0, 1, 0.12).normalize().transformDirection(T); list.push({ p, n: V(1, 0, 0), d: up, l: 0.02 + R() * 0.01, w: 0.016, c: R() < 0.6 ? DARK : INK, rise: 0.0 }); }
    hairs(G, list, CELL.fringe, 0);
    // short dry hair laid down the neck's sides
    const nl = [];
    for (let i = 0; i < 26; i++) { const z = 0.01 + R() * (DK.neckLen - 0.02), sd = R() < 0.5 ? 1 : -1, rx = 0.046 - z * 0.12, p = V(sd * rx, (R() - 0.3) * 0.03, z).applyMatrix4(T); nl.push({ p, n: V(sd, 0, 0), d: V(0, -0.6, -0.4).normalize(), l: 0.02 + R() * 0.015, w: 0.008 + R() * 0.006, c: R() < 0.5 ? DARK : MID, rise: 0.06 }); }
    hairs(G, nl, CELL.hair);
  }); yield;
  // ---- the head: a long face, deep at the jaw, narrowing to a soft pale muzzle; a pale ring round a dark eye
  out.head = part(G => {
    const T = M4(0, 0, 0, DK.headA, 0, 0), Ti = T.clone().invert(), q = V();
    const ht = (p, n, into) => { q.copy(p).applyMatrix4(Ti); return tone(MID, MUZZ, 0.55 + 4.5 * Math.max(0, q.z - 0.11), into); };
    const secs = [{ z: -0.022, y: 0, rx: 0.018, ry: 0.018, rb: 0.02 }, { z: 0.0, y: 0, rx: 0.029, ry: 0.026, rb: 0.034 }, { z: 0.035, y: 0, rx: 0.032, ry: 0.025, rb: 0.044 }, { z: 0.075, y: 0, rx: 0.026, ry: 0.023, rb: 0.03 },
      { z: 0.12, y: 0, rx: 0.021, ry: 0.02, rb: 0.022 }, { z: 0.155, y: 0, rx: 0.022, ry: 0.021, rb: 0.023 }, { z: 0.176, y: 0, rx: 0.015, ry: 0.015, rb: 0.016 }];
    loft(G, secs, 12, ht, { M: T, hull: line * 0.85, seed: 8, gap: 0.12 });
    const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z).premultiply(T);
    for (const s of [-1, 1]) {
      egg(G, [0, 0, 0], [0.006, 0.0085, 0.009], (p, n, into) => into.copy(MUZZ), { M: at(s * 0.027, 0.012, 0.036), n: 8, rings: 4 });
      egg(G, [0, 0, 0], [0.004, 0.0048, 0.0055], (p, n, into) => into.copy(INK), { M: at(s * 0.03, 0.012, 0.037), n: 8, rings: 4 });
      egg(G, [0, 0, 0], [0.0035, 0.004, 0.003], (p, n, into) => into.copy(INK), { M: at(s * 0.011, 0.006, 0.173), n: 6, rings: 3 });
    }
    // a forelock between the ears; the line of the mouth
    hairs(G, [{ p: V(0, 0.024, 0.004).applyMatrix4(T), n: V(0, 1, 0).transformDirection(T), d: V(0, 0.1, 1).transformDirection(T), l: 0.03, w: 0.022, c: DARK, rise: 0.1 }], CELL.tassel, 0.003);
    stroke(G, V(-0.016, -0.017, 0.163).applyMatrix4(T), V(0.016, -0.017, 0.163).applyMatrix4(T), 0.0032, V(0, -1, 0.3).normalize().transformDirection(T), INK, { bow: V(0, 0, -0.006).transformDirection(T) });
  }); yield;
  // ---- the ears: long, upright, a pale inside edged in ink
  for (const s of ['L', 'R']) out['ear' + s] = part(G => {
    loft(G, [{ z: 0, rx: 0.012, ry: 0.008 }, { z: 0.03, rx: 0.017, ry: 0.009 }, { z: 0.07, rx: 0.014, ry: 0.007 }, { z: 0.1, rx: 0.006, ry: 0.004 }, { z: 0.11, rx: 0.002, ry: 0.002 }], 8,
      (p, n, into) => tone(DARK, PALE, n.z > 0.3 ? 0.8 : 0.2, into), { M: M4(0, 0, 0, -Math.PI / 2, 0, 0), hull: line * 0.8, seed: 10, cap: 0.2 });
  }); yield;
  // ---- legs: an upper leg (the forearm or the gaskin), full at the top; a lower leg slim to the fetlock, a small hoof
  const legTone = (p, n, into) => tone(DARK, PALE, 0.62 + 0.06 * n.z, into);
  const lowTone = (p, n, into) => (p.y < -0.114 ? into.copy(INK) : tone(DARK, PALE, 0.62, into));
  const legLoft = (G, secs, col, h) => loft(G, secs.map(s => ({ z: s.y, rx: s.r, ry: s.rf || s.r, rb: s.rb || s.r })), 7, col, { M: DOWN, hull: h, seed: R() * 9, gap: 0.15 });
  for (const s of ['FL', 'FR', 'HL', 'HR']) {
    const hind = s[0] === 'H';
    out['ul' + s] = part(G => legLoft(G, hind ? [{ y: -0.04, r: 0.04 }, { y: 0.0, r: 0.045, rb: 0.05 }, { y: 0.065, r: 0.03, rb: 0.034 }, { y: 0.122, r: 0.02 }, { y: 0.138, r: 0.018 }] : [{ y: -0.03, r: 0.036 }, { y: 0.0, r: 0.038 }, { y: 0.065, r: 0.027 }, { y: 0.122, r: 0.019 }, { y: 0.138, r: 0.017 }], legTone, line));
    out['ll' + s] = part(G => legLoft(G, [{ y: -0.008, r: 0.018 }, { y: 0.03, r: 0.0145 }, { y: 0.085, r: 0.0125 }, { y: 0.104, r: 0.0135 }, { y: 0.116, r: 0.0145, rf: 0.018 }, { y: 0.134, r: 0.018, rf: 0.021 }, { y: 0.142, r: 0.013 }], lowTone, line * 0.85)); yield;
  }
  // ---- the tail: a thin rope, and the switch of hair at its end
  out.tail0 = part(G => legLoft(G, [{ y: -0.01, r: 0.012 }, { y: 0.05, r: 0.008 }, { y: DK.tailSeg[0] + 0.004, r: 0.0065 }], (p, n, into) => into.copy(DARK), line * 0.8));
  out.tail1 = part(G => {
    legLoft(G, [{ y: -0.005, r: 0.0065 }, { y: 0.05, r: 0.0055 }, { y: 0.06, r: 0.005 }], (p, n, into) => into.copy(DARK), line * 0.7);
    for (const a of [0, Math.PI / 2]) ribbon(G, [V(0, -0.045, 0), V(0, -0.075, 0.0), V(0, -0.11, 0)], [0.012, 0.016, 0.014], V(Math.cos(a), 0, Math.sin(a)), CELL.tassel, DARK);
  }); yield;
  // ---- the sheaves: on each side two bundles stood upright side by side, bound round the middle; the cut ends below,
  // the heads bowing over above. One part a side, from the place on the back where they are slung (x out, y up). Each
  // bundle is its straw: a ring of dry strokes standing round a pale core, so the paper shows between the stalks.
  const PROF = [[0, 0.9], [0.16, 0.84], [0.46, 0.63], [0.52, 0.6], [0.58, 0.64], [0.82, 1.0], [0.93, 0.96], [1, 0.8]];
  const prof = q => { for (let i = 1; i < PROF.length; i++) if (q <= PROF[i][0]) { const [a0, r0] = PROF[i - 1], [a1, r1] = PROF[i], k = (q - a0) / (a1 - a0); return r0 + (r1 - r0) * (0.5 - 0.5 * Math.cos(Math.PI * k)); } return PROF[PROF.length - 1][1]; };
  for (const s of ['L', 'R']) { out['sheaf' + s] = part(G => {
    const sd = s === 'L' ? 1 : -1;
    for (const [z0, h0, r0] of [[-0.062, 0.0, 0.046], [0.052, 0.014, 0.043]]) {
      const top = 0.14 + h0, bot = -0.16 + h0 * 0.5, Hh = top - bot, cx = sd * (0.012 + r0 * 0.72);
      const y = q => bot + q * Hh, band = (0.0 - bot) / Hh;
      // (the band at q 0.52: the profile's waist)
      const core = new THREE.Color().copy(STRAW_L).lerp(MUZZ, 0.35);
      loft(G, PROF.map(([q, k]) => ({ z: y(q), rx: r0 * k * 0.84, ry: r0 * k * 0.76 })), 10, (p, n, into) => into.copy(core).multiplyScalar(0.92 + 0.1 * n.y), { M: new THREE.Matrix4().makeTranslation(cx, 0, z0).multiply(UP), hull: 0, seed: 12 });
      for (let i = 0; i < 28; i++) {
        const a = (i + R() * 0.7) / 28 * TAU, ca = Math.cos(a), sa = Math.sin(a), q0 = R() * 0.06, q1 = 0.86 + R() * 0.1, pts = [];
        for (const q of [q0, (q0 + 0.52) / 2, 0.52, (0.52 + q1) / 2, q1]) { const r = r0 * prof(q) * (0.98 + 0.06 * R()); pts.push(V(cx + ca * r, y(q), z0 + sa * r * 0.9)); }
        const k = R(); ribbon(G, pts, 0.0095 + R() * 0.006, V(ca, 0, sa * 1.1).normalize(), CELL.straw, k < 0.35 ? STRAW_D : k < 0.75 ? STRAW_M : STRAW_L, { v: [0, 1] });
      }
      // the heads: bowing over and out, all round the top
      for (let i = 0; i < 12; i++) {
        const a = (i + R() * 0.6) / 12 * TAU, ca = Math.cos(a), sa = Math.sin(a), b = V(cx + ca * r0 * 0.45, top - 0.025, z0 + sa * r0 * 0.45), e = V(cx + ca * r0 * 1.45, top - 0.03 - R() * 0.03, z0 + sa * r0 * 1.35);
        ribbon(G, [b, b.clone().lerp(e, 0.4).add(V(0, 0.04, 0)), e], [0.012, 0.022, 0.018], V(-sa, 0.25, ca).normalize(), CELL.heads, R() < 0.6 ? STRAW_D : STRAW_M, { v: [0, 1] });
      }
      // the band of straw rope round the waist
      const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, r = r0 * prof(band) * 1.04; ring.push(V(cx + Math.cos(a) * r, 0.004 * Math.sin(a * 3), z0 + Math.sin(a) * r * 0.9)); }
      for (let i = 0; i < 12; i++) stroke(G, ring[i], ring[i + 1], 0.009, V(Math.cos((i + 0.5) / 12 * TAU), 0, Math.sin((i + 0.5) / 12 * TAU)), ROPE, { lift: 0.0015 });
    }
    // the rope that slings them over the back
    stroke(G, V(sd * 0.05, 0.0, -0.062), V(-sd * 0.004, 0.075, -0.062), 0.007, V(0, 0, 1), ROPE, { bow: V(sd * 0.012, 0.02, 0) });
    stroke(G, V(sd * 0.05, 0.0, 0.052), V(-sd * 0.004, 0.077, 0.052), 0.007, V(0, 0, 1), ROPE, { bow: V(sd * 0.012, 0.02, 0) });
  }); yield; }
  for (const k of DONKEY_PARTS) mark(out[k], 2);
  return out;
}

// ------------------------------------------------------------------ posing the donkey --
// P: { x, y, z, yaw (in the room's frame R), lift, pitch, roll, neck (pitch), neckYaw, head (pitch), headYaw, ears: [[pitch,
// yaw] L, R], legs: [[upper pitch, lower bend] FL, FR, HL, HR], tail: [swing, lift], sheaf: roll }
export const newDonkeyPose = () => ({ lift: 0, pitch: 0, roll: 0, neck: 0, neckYaw: 0, head: 0, headYaw: 0, ears: [[0, 0], [0, 0]], legs: [[0, 0], [0, 0], [0, 0], [0, 0]], tail: [0, 0], sheaf: 0 });
const _D = {}; for (const k of [...DONKEY_PARTS, 'tmp']) _D[k] = new THREE.Matrix4();
const dl = (m, x, y, z, pitch = 0, yaw = 0, roll = 0) => { setM(_D.tmp, x, y, z, pitch, yaw, roll); return m.multiply(_D.tmp); };
export function poseDonkey(rig, ids, P, R) {
  const D = _D;
  D.body.copy(R); dl(D.body, DK.body[0], DK.body[1] + P.lift, DK.body[2], P.pitch, 0, P.roll);
  D.neck.copy(D.body); dl(D.neck, DK.neck[0], DK.neck[1], DK.neck[2], P.neck, P.neckYaw, 0);
  // (the head at the top of the neck: the neck's loft runs along z tipped up by 0.95)
  D.head.copy(D.neck); dl(D.head, 0, Math.sin(DK.neckA) * DK.neckLen, Math.cos(DK.neckA) * DK.neckLen, P.head, P.headYaw, 0);
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, k = i ? 'earR' : 'earL'; D[k].copy(D.head); dl(D[k], s * DK.ear[0], DK.ear[1], DK.ear[2], P.ears[i][0] - 0.3, s * (0.2 + P.ears[i][1]), s * 0.28); }
  ['FL', 'FR', 'HL', 'HR'].forEach((s, i) => {
    const h = s[0] === 'H' ? DK.hipH : DK.hipF, sd = s[1] === 'L' ? 1 : -1, u = 'ul' + s, l = 'll' + s;
    const hind = s[0] === 'H';
    D[u].copy(D.body); dl(D[u], sd * h[0], h[1], h[2], P.legs[i][0] + (hind ? 0.2 : -0.03), 0, 0);
    D[l].copy(D[u]); dl(D[l], 0, -DK.upper, 0, P.legs[i][1] + (hind ? -0.24 : 0.04), 0, 0);
  });
  D.tail0.copy(D.body); dl(D.tail0, DK.tail[0], DK.tail[1], DK.tail[2], 0.35 - P.tail[1], P.tail[0], 0);
  D.tail1.copy(D.tail0); dl(D.tail1, 0, -DK.tailSeg[0], 0, 0.08, P.tail[0] * 0.8, 0);
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, k = i ? 'sheafR' : 'sheafL'; D[k].copy(D.body); dl(D[k], s * DK.sheaf[0], DK.sheaf[1], DK.sheaf[2], 0, 0, s * P.sheaf); }
  for (const k of DONKEY_PARTS) rig.mat(ids[k], D[k]);
}
// A donkey's walk (four beats: hind, fore of the same side, the other hind, the other fore): ph, its phase in strides;
// go, 0 standing to 1 walking. Fills P.legs, P.lift, P.pitch, P.roll, P.sheaf.
export function donkeyWalk(P, ph, go, calm = false) {
  const off = [0.25, 0.75, 0.0, 0.5];      // FL, FR, HL, HR
  for (let i = 0; i < 4; i++) {
    const q = ((ph + off[i]) % 1 + 1) % 1, hind = i >= 2;
    // stance for the first 0.62 of each stride (the leg sweeping back), then the swing forward with the knee folding
    const st = q < 0.62, s = st ? q / 0.62 : (q - 0.62) / 0.38;
    const sweep = st ? 0.3 - 0.6 * s : -0.3 + 0.6 * (0.5 - 0.5 * Math.cos(Math.PI * s));
    const fold = st ? 0 : Math.sin(Math.PI * s);
    P.legs[i][0] = go * sweep * (hind ? 0.85 : 1) + (hind ? 0.03 : 0);
    P.legs[i][1] = go * fold * (hind ? -0.75 : 0.95);
  }
  P.lift = go * 0.006 * Math.cos(ph * TAU * 2); P.pitch = go * 0.012 * Math.sin(ph * TAU * 2);
  P.roll = go * (calm ? 0.01 : 0.02) * Math.sin(ph * TAU); P.sheaf = go * (calm ? 0.03 : 0.06) * Math.sin(ph * TAU - 0.5);
}
