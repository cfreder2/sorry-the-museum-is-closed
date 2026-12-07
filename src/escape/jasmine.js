// Out of Juan de Zurbarán's Flowers and Fruit in a Porcelain Bowl (Gallery 234): one jasmine flower, let go.
//
// In the show the ripe pear rolls up against the sprig of jasmine he laid on the ledge, and one of its flowers lets go
// and drops to the floor (src/life/111059-flowers-and-fruit.js). Jasmine does that: its flowers fall whole, a star of
// five petals on a short tube, white on its face and pink on its back. This is that flower, out on the floors of the
// rooms near it, made big enough to see from across a room (as big as a dinner plate: stood on its edge it is nearly as
// tall as the toy). A breath of air stands it up on its petals' tips and it goes wheeling over the boards, a little
// unsteady, white and pink by turns as it rolls; then it tips over and lies flat, face up, and now and then the draught
// lifts one side of it a little and lets it down. It never comes to the toy or follows it: a toy behind it is the
// draught that wheels it on, home. A robot's lamp on it and the air goes still: it lies down flat in the light where it
// is. It goes home in his small smooth touches, white, grey and pink. With "Reduce motion and flashing" on it wheels at
// half the turn (it slides as much as it rolls), wobbles less, and lies quite still when it stops.
//
// One draw call: two cards back to back (its face and its back), the show's own painting of it (jasmineTexture).
// Nothing is left behind it.

import * as THREE from 'three';
import { escapeFor, paint, CELL } from './kit.js';
import { jasmineTexture } from '../life/111059-flowers-and-fruit.js';

const SPAN = 0.36, RAD = SPAN / 2 * 0.93;           // across its petals; the radius it wheels on (the tips are not quite round)
const LIE = 0.012;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _qh = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _x = new THREE.Vector3(1, 0, 0), _y = new THREE.Vector3(0, 1, 0);
const STAND = new THREE.Quaternion().setFromAxisAngle(_y, Math.PI / 2);      // its face turned to the side: it stands on edge along its way
const FACE_UP = new THREE.Quaternion().setFromAxisAngle(_x, -Math.PI / 2);      // lying, its face to the ceiling

// The two cards: its face (the left half of the texture) towards +z, its back (the right half) towards -z, a hair apart.
function flowerGeo() {
  const h = SPAN / 2, P = [], N = [], U = [], C = [];
  // (its face, wound to be seen from +z)
  for (const [x, y] of [[-h, -h], [h, -h], [h, h], [-h, -h], [h, h], [-h, h]]) { P.push(x, y, 0.001); N.push(0, 0, 1); C.push(1, 1, 1); U.push((x / h * 0.5 + 0.5) * 0.5, y / h * 0.5 + 0.5); }
  // (its back, wound to be seen from -z: from behind, its own left is the face's right, so the texture is read the other way)
  for (const [x, y] of [[-h, -h], [-h, h], [h, h], [-h, -h], [h, h], [h, -h]]) { P.push(x, y, -0.001); N.push(0, 0, -1); C.push(1, 1, 1); U.push(0.5 + (0.5 - x / h * 0.5) * 0.5, y / h * 0.5 + 0.5); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}
// The kit's paint, on the show's flower: it glows a little in its own colours, and each card is seen from its own side.
function petalPaint() {
  const m = paint({ glow: 0.46, rough: 0.75, map: jasmineTexture() }), was = m.onBeforeCompile;
  m.side = THREE.FrontSide; m.alphaTest = 0.5;
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance *= vColor.rgb;', 'totalEmissiveRadiance *= diffuseColor.rgb;'); };
  m.customProgramCacheKey = () => 'escapepaint-jasmine';
  return m;
}

escapeFor(111059, {
  name: 'the jasmine flower', tag: 'JASMINE',
  line: 'A jasmine flower is out.',
  back: 'The jasmine is home.',
  count: 1, speed: 0.4, herd: 0.8, radius: 0.24, height: 0.4, need: 0.36, rest: [3, 8], react: 'still', hold: 1.8, shade: 1.4, chips: 25,
  colors: ['#f4f1e8', '#e9e4d8', '#d8d2c4', '#bdb7aa', '#e0c0bd', '#c98f93', '#9a8a5a'],
  // his touch is smooth and small: short soft dabs
  mark: { cell: CELL.dab, w: [0.012, 0.02], long: [1.2, 1.6], turn: 0, jit: 0.8 },
  parts(E) { const B = E.build || {}; return [{ x: E.x, y: E.y + Math.max(0.03, B.h || 0.03), z: E.z, r: 0.19, ry: Math.max(0.03, B.h || 0.03) }]; },

  async build(E, L, { group }) {
    const B = E.build, m = B.mesh = new THREE.Mesh(flowerGeo(), petalPaint()); m.frustumCulled = false; m.renderOrder = 6; group.add(m);
    B.f = 0; B.head = E.yaw; B.roll = 0; B.h = LIE; B.down = 0; B.up = false; B.k = 0;
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, t = E.t, calm = E.calm, lit = E.lit > 0.02, going = E.state === 'going';
    // up on its edge and wheeling while the air takes it anywhere; down flat when it stops, or a lamp is on it
    const go = E.v > 0.04 && !lit && !going ? 1 : 0;
    B.f += (go - B.f) * Math.min(1, dt * (go ? 3.2 : 1.6)); const f = sm(B.f);
    if (E.v > 0.04) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * 3);
    // the wheel turns with the ground it covers (with motion reduced, at half the turn: it slides as much as it rolls)
    B.roll -= dt * E.v / RAD * (calm ? 0.5 : 1) * f;
    // (a flower blown along is no true wheel: it goes a little crabwise and leans, so its face and its pink back turn to
    // whoever is behind it by turns, swinging over from one to the other now and then; and it wobbles as it goes)
    const lean = (calm ? 0.1 : 0.26) * f * Math.sin(t * 1.3) + (calm ? 0.02 : 0.06) * f * Math.sin(t * 6.1 + 1), crab = (calm ? 0.45 : 0.75) * f * Math.tanh(2.5 * Math.sin(t * (calm ? 0.35 : 0.7) + 0.5));
    // lying still: now and then a breath lifts one side a little and lets it down (not with motion reduced, nor in a lamp)
    let lift = 0;
    if (f < 0.05) { B.down += dt; if (!calm && !lit) { const c = (B.down + 2) % 7; if (c < 1.1) lift = 0.22 * Math.sin(Math.PI * c / 1.1); } } else B.down = 0;
    _qa.copy(FACE_UP); _qb.copy(STAND);
    _q.copy(_qa).slerp(_qb, f);
    _e.set(0, B.head + crab, lean, 'YXZ'); _qh.setFromEuler(_e);
    m.quaternion.copy(_qh).multiply(_q).multiply(_qa.setFromAxisAngle(_z, B.roll)).multiply(_qb.setFromAxisAngle(_x, lift));
    const hop = (calm ? 0.003 : 0.008) * f * Math.abs(Math.sin(B.roll * 2.5));
    B.h = LIE + (RAD - LIE) * f + hop;
    m.position.set(0, B.h, 0);
  },

  // The show, while it is out: the sprig keeps its other flowers, and none falls when the pear comes to it.
  hide(L, Sp) { Sp.away = true; },

  // the faintest papery tick of its petals on the boards as it wheels
  voice(E, k, vol) { if (E.v > 0.05 && E.lit < 0.02 && Math.random() < 0.6) k.synth.noise(0.05, { vol: 0.006 * vol, lp: 6000 }); },
});
