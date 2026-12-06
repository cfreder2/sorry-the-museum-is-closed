// Out of the Bouquet of Flowers in an Earthenware Vase, attributed to Jan Brueghel the Elder (Gallery 230): the small
// tortoiseshell butterfly that rests in the dark by the fritillaries on the left of it, and in the show comes down to
// bask on the white rose. Out in the rooms it is the same butterfly, in the same painted wings (the show's own cards
// and texture: his fine scales of orange, black and cream, the blue crescents in the border, the furred body), only
// bigger, so that it can be seen across a room. It flies as a butterfly flies, lilting and wandering, a few beats and a
// glide, never higher than a toy's aerial is above the floor and far below every picture; when it stops it comes down
// on the floor, holds its wings shut a moment, and opens them flat to bask, closing them now and then.
// It goes its own way. It does not come to the toy or follow it: a toy driving up behind it sets it off home, the way
// anyone shoos a butterfly out of a window, with no timing and no aim needed. A robot's lamp is a stranger: it lifts off
// and drifts away out of the light. It goes home in his small fine strokes, orange, black, cream and blue.
//
// One draw call: six painted cards (two wings, the body crossed, two feelers), the show's own.

import * as THREE from 'three';
import { escapeFor, paint, CELL } from './kit.js';
import { Cards, flyCards, poseFly, beat, bouquetAtlas } from '../life/64029-bouquet-earthenware-vase.js';

const SPAN = 0.34;                                  // its wingspan, out on the floor (a little more than the show's 0.30)
const FLY_H = 0.5, LIE = 0.012;                     // how high it flies (the middle of its lilt); its body on the floor
const SHUT = 1.52, FLAT = 0.06;                     // its wings shut over its back; open flat to bask
const HUES = ['#d2622c', '#c9592a', '#e0753a', '#1f150f', '#2b1f17', '#e9c35b', '#f1ebdd', '#5d86c8', '#8a6a48'];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _P = new THREE.Vector3();

// The kit's paint, on the show's texture: it glows a little in the wings' own colours, and each card is seen from its
// own side only (a wing's upperside and underside are two cards back to back).
function wingPaint() {
  const m = paint({ glow: 0.44, rough: 0.8, map: bouquetAtlas() }), was = m.onBeforeCompile;
  m.side = THREE.FrontSide; m.alphaTest = 0.42;
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance *= vColor.rgb;', 'totalEmissiveRadiance *= diffuseColor.rgb;'); };
  m.customProgramCacheKey = () => 'escapepaint-butterfly';
  return m;
}

escapeFor(64029, {
  name: 'the butterfly', tag: 'BUTTERFLY', tall: true,
  line: 'A butterfly is out.',
  back: 'The butterfly is home.',
  count: 1, speed: 0.6, herd: 1.25, radius: 0.45, height: 0.95, need: 0.42, rest: [3, 8], react: 'off', hold: 1.6, shade: 1.5, chips: 20,
  colors: HUES,
  // his touch on a wing is a fine short stroke, laid along the scales
  mark: { cell: CELL.dab, w: [0.012, 0.02], long: [1.3, 1.9], turn: 0, jit: 0.6 },
  parts(E) { const B = E.build || {}; return [{ x: E.x + (B.ox || 0), y: E.y + Math.max(0.06, B.h || 0.06), z: E.z + (B.oz || 0), r: 0.17, ry: 0.1 }]; },

  async build(E, L, { group }) {
    const B = E.build, C = B.C = new Cards(6);
    B.i = flyCards(C, 'tort');
    const m = B.mesh = new THREE.Mesh(C.geo, wingPaint()); m.frustumCulled = false; group.add(m);
    B.f = 0; B.head = E.yaw; B.ph = 0; B.down = 0; B.h = LIE; B.ox = 0; B.oz = 0; B.q = new THREE.Quaternion(); B.open = SHUT;
    B.hues = HUES.map(h => new THREE.Color(h));
  },

  pose(E, dt, k) {
    const B = E.build, C = B.C, t = E.t, calm = E.calm, going = E.state === 'going';
    if (E.hues !== B.hues) E.hues = B.hues;      // (it comes apart in its own colours, which are in its texture)
    // on the wing while it is going anywhere; down on the floor when it stops
    const fly = E.v > 0.05 && !going ? 1 : 0;
    B.f += (fly - B.f) * Math.min(1, dt * (fly ? 2.4 : 1.1)); const f = sm(B.f);
    if (E.v > 0.05) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * 3);
    // its lilt: up and down on each few beats, wandering a little to either side of its way, now and then a glide
    const lilt = calm ? 0.5 : 1, side = 0.14 * lilt * Math.sin(t * 1.15) + 0.05 * lilt * Math.sin(t * 2.9 + 1);
    const h = LIE + (FLY_H + 0.12 * Math.sin(t * 0.7) - LIE) * f + 0.05 * lilt * f * Math.sin(t * 4.3);
    const hx = Math.cos(B.head), hz = -Math.sin(B.head);      // (to its right)
    B.ox = hx * side * f; B.oz = hz * side * f; B.h = h;
    const glide = !calm && ((t * 0.42) % 1) < 0.18 ? 1 : 0;
    B.ph += dt * (calm ? 4.2 : 7.2) * f;
    let open;
    if (f > 0.04) { const w = beat(B.ph, -0.3, 1.4); open = glide ? 0.25 + 0.05 * Math.sin(t * 3) : w; open = open * Math.min(1, f * 1.6) + SHUT * (1 - Math.min(1, f * 1.6)); B.down = 0; }
    else {
      // down: shut a moment, then open flat to bask, and close now and then
      B.down += dt; const x = B.down, cyc = (x - 1.4) % 6.5;
      open = x < 1.4 ? SHUT : cyc < 4.6 ? FLAT + (SHUT - FLAT) * (1 - sm((cyc) / 0.7)) : FLAT + (SHUT - FLAT) * Math.sin(Math.PI * (cyc - 4.6) / 1.9) ** 2;
      if (x >= 1.4 && x < 2.1) open = SHUT + (FLAT - SHUT) * sm((x - 1.4) / 0.7);
    }
    B.open = open;
    // nose up a little on the wing; level on the floor
    _e.set(-0.18 * f + 0.06 * f * Math.sin(t * 4.3), B.head, 0); B.q.setFromEuler(_e);
    _P.set(B.ox, h, B.oz);
    poseFly(C, B.i, _P, B.q, open, SPAN, t * 2.6);
    C.flush();
  },

  // The show, while it is out: no tortoiseshell comes from behind the frame, and the little blue one keeps to its sprig.
  hide(L, Sp) { Sp.loose = L.t; },

  // its wings: the softest brush of air
  voice(E, k, vol) { if (E.v > 0.05 && Math.random() < 0.5) k.synth.noise(0.12, { vol: 0.004 * vol, lp: 1100 }); },
});
