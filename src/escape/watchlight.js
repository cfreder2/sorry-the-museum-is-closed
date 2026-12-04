// Out of van Roestraeten's Still Life with Ostrich Egg Cup and the Whitfield Heirlooms (Galleries 231-233): the small
// patch of his window that the open watch's glass throws on the floor, once the watch has been wound.
// Nothing leaves the table: these are one family's heirlooms, and every one of them stays in its picture. Only the
// reflection is loose, as a watch glass's light gets loose on a ceiling: a bright, four-paned patch on the floorboards,
// trembling with the tick (which is how you find it: you hear a watch), sliding off over the floor when the toy comes
// after it, a little drawn out the way it goes. A robot's lamp on it and it stops and pales, as a small light does in a
// greater one; then it goes home in his own pale touches. It is light on the floor and nothing else: it has no body to
// knock, it climbs nothing, and it is never on a wall.
//
// One draw call: one flat sheet, the show's own patch (src/life/198905-ostrich-egg-cup.js), about three times the size
// and warm and steady, so that it can be seen from a toy's height across a room.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';

const BEAT = 0.25, Y = 0.016;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

function sheet() {
  const g = new THREE.PlaneGeometry(1.8, 1.8); g.rotateX(-Math.PI / 2);
  const u = { uGone: { value: 0 }, uK: { value: 0 }, uV: { value: new THREE.Vector2() } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec2 vQ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQ = position.xz;');
    sh.fragmentShader = /* glsl */`uniform float uGone, uK; uniform vec2 uV; varying vec2 vQ;
float wH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wH(i), wH(i + vec2(1.0, 0.0)), f.x), mix(wH(i + vec2(0.0, 1.0)), wH(i + vec2(1.0, 1.0)), f.x), f.y); }
` + sh.fragmentShader.replace('#include <map_fragment>', /* glsl */`
  // his window, four panes of it, as the watch glass gives it to the floor; drawn out a little the way it is going
  vec2 p = vQ; float sp = length(uV); if (sp > 1.0e-4) { vec2 d = uV / sp; p -= d * dot(p, d) * (sp / (1.0 + sp)); }
  vec2 q = p * mat2(0.93, 0.37, -0.37, 0.93) / vec2(0.3, 0.24);
  q += 0.16 * (vec2(wN(q * 2.3 + 1.0), wN(q * 2.3 + 7.0)) - 0.5);
  float box = length(max(abs(q) - 0.45, 0.0)), pane = 1.0 - smoothstep(0.0, 0.6, box);
  pane *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.16, abs(q.x))) - 0.5 * (1.0 - smoothstep(0.0, 0.16, abs(q.y)));
  float halo = exp(-dot(q, q) * 0.4) * (1.0 - smoothstep(0.7, 0.9, max(abs(vQ.x), abs(vQ.y)))), heart = exp(-dot(q, q) * 1.6);
  vec2 gq = floor(gl_FragCoord.xy / 2.0); float keep = step(uGone * 1.02, wH(gq * 0.37 + 3.1));      // (sent home, it goes speck by speck)
  // (its brightest under 1, so that the bars between the panes still show when it is seen from the floor)
  diffuseColor = vec4(vec3(1.0, 0.86, 0.6) * (pane * (0.66 + 0.18 * heart) + 0.1 * halo) * (0.94 + 0.12 * wN(vQ * 65.0)) * uK * keep, 1.0);`);
  };
  m.customProgramCacheKey = () => 'escape-watchlight';
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.position.y = Y;
  return mesh;
}

escapeFor(198905, {
  name: 'the patch of light', tag: 'LIGHT PATCH',
  line: 'A patch of light is loose.',
  back: 'The patch of light is home.',
  count: 1, speed: 0.85, herd: 1.5, radius: 0.75, height: 0.06, need: 0.4, rest: [2.5, 6.5], react: 'still', hold: 1.8, chips: 30, stroke: 0.9,
  colors: ['#fff1cf', '#f0dfae', '#d9c48c', '#b19b74', '#e8d9b8', '#c9b185'],
  // his small pale touches, the ones he puts where metal gives the window back
  mark: { cell: CELL.dab, w: [0.012, 0.022], long: [1.0, 1.5], turn: 0, jit: 1.2 },
  // (light: it has no height, and a lamp throws no shadow from it)
  parts(E) { return [{ x: E.x, y: E.y + 0.02, z: E.z, r: 0.22, ry: 0.012, sr: 0.001 }]; },

  async build(E, L, { group }) {
    const B = E.build; B.mesh = sheet(); B.k = 0; B.vx = 0; B.vz = 0; group.add(B.mesh);
  },

  pose(E, dt) {
    const B = E.build, m = B.mesh, u = m.material.userData.u, t = E.t, calm = E.calm;
    // it trembles with the tick, as it does under the picture
    const beat = t / BEAT, since = beat - Math.floor(beat), kick = calm ? 0 : Math.exp(-since * 5), shake = 0.02 * kick * (Math.floor(beat) % 2 ? 1 : -1);
    m.position.set(shake, Y, shake * 0.6);
    // in a robot's lamp it pales a little, as a small light does in a greater one, but it is still there to be seen
    B.k += (1 - 0.25 * sm(E.lit) - B.k) * Math.min(1, dt * 4);
    u.uK.value = B.k * (calm ? 0.92 : 1);      // (it trembles with the tick; its light holds steady)
    B.vx += (Math.sin(E.yaw) * E.v - B.vx) * Math.min(1, dt * 5); B.vz += (Math.cos(E.yaw) * E.v - B.vz) * Math.min(1, dt * 5);
    u.uV.value.set(B.vx, B.vz).multiplyScalar(calm ? 0.2 : 0.5);
  },

  // The show, while it is out: the watch is wound and runs, and its glass throws nothing on the floor.
  hide(L, Sp) { if (Sp.gu) Sp.gu.uSpot.value.z = 0; },

  // what gives it away: a watch, ticking, where there is no watch
  voice(E, k, vol) { for (let i = 0; i < 10; i++) k.synth.note(i % 2 ? 2790 : 3320, 0.04, { type: 'sine', vol: 0.016 * vol, at: i * BEAT, attack: 0.001 }); },
});
