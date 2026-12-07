// Out of Whistler's Nocturne: Blue and Gold—Southampton Water (Gallery 200): the moonlight on the water (its tag is
// MOONLIGHT, not MOON, so it is never confused with the Moon of the finale). In the show his moon
// comes out across the water from the foot of the wall in broken level touches of orange; this is that light, loose in
// the rooms near by, with a little round of his night water to lie in: a patch of grey-blue sweeps, and on it the moon
// as he paints it, an orange disc cut across by level strokes, with a few more touches of its orange under it, shivering.
// Like the moon's light on real water it is always the same to whoever looks: from any side the disc lies on the far
// side of the patch and its broken path runs from it towards the eye, and the sweeps of the water lie across the line of
// sight, level, as they do in his picture. It drifts slowly about, rests, drifts on, as a patch of calm drifts; with the
// toy behind it it goes on ahead and home. In a robot's lamp it pales, as moonlight does in a lamp, and its water draws
// in a little; then it goes home in his strokes of grey-blue and orange. It has no body: it is light on water, flat on
// the floor, and it watches nothing and comes to nobody.
//
// While it is out the show plays without it (src/life/56905-nocturne-blue-and-gold.js reads `moonOut`): the lights come
// on, and nothing comes across the water from under the moon.
//
// One draw call: one flat sheet with one shader (the water, the moon and its path), never higher than 2 cm.

import * as THREE from 'three';
import { escapeFor, CELL, col } from './kit.js';
import { MOON_GLSL } from '../life/whistler.js';

const Y = 0.014, R = 0.46;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

function sheet(pal) {
  const g = new THREE.PlaneGeometry(2 * R + 0.1, 2 * R + 0.1); g.rotateX(-Math.PI / 2);
  const c = h => col(pal, h, 0.08);
  const u = { uGone: { value: 0 }, uK: { value: 1 }, uGrow: { value: 1 }, uT: { value: 0 }, uCalm: { value: 0 },
    cWater: { value: c('#3f4850') }, cWater2: { value: c('#48515a') }, cHaze: { value: c('#555e66') }, cMoonL: { value: c('#cc965c') }, cMoonD: { value: c('#9e7450') } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vW, vC0;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vW = (modelMatrix * vec4(position, 1.0)).xyz; vC0 = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;');
    sh.fragmentShader = `uniform float uGone, uK, uGrow, uT, uCalm; uniform vec3 cWater, cWater2, cHaze, cMoonL, cMoonD; varying vec3 vW, vC0;
${MOON_GLSL}
` + sh.fragmentShader.replace('#include <map_fragment>', /* glsl */`
  vec3 C0 = vC0;
  vec2 q = vW.xz - C0.xz, e = cameraPosition.xz - C0.xz; float D = max(0.05, length(e)), hE = max(0.04, cameraPosition.y - C0.y);
  vec2 d = e / D, n = vec2(-d.y, d.x);
  float a = dot(q, d), b = dot(q, n);                 // a: towards the eye; b: across
  float tt = uT * mix(1.0, 0.5, uCalm);
  // the round of water: its edge the ends of his level sweeps, which lie across the line of sight
  float row = floor(a / 0.03), hr = wh1(row * 3.7 + 2.0);
  float rr = length(q) / (${R.toFixed(2)} * uGrow);
  float edge = 1.0 - rr + 0.12 * (wn(vec2(b * 6.0, row)) - 0.5) - 0.06 * hr;
  float alpha = smoothstep(0.0, 0.08, edge) * step(0.001, uGrow);
  float sw = wn(vec2(b * 3.0 + tt * 0.02, a * 30.0)) * 0.6 + wn(vec2(b * 9.0, a * 75.0)) * 0.4;
  vec3 c = mix(cWater, cWater2, sw);
  c = mix(c, cHaze, 0.3 * smoothstep(0.1, -0.4, a / ${R.toFixed(2)}));       // (the far side hazier, as his far water is)
  // the moon: a disc on the far side, round to the eye whatever its height (drawn out along the line of sight to make up
  // for the floor's slant, as far as is sensible), cut across by his level strokes and a dark band low through it
  float sl = clamp(hE / sqrt(hE * hE + D * D), 0.2, 1.0);
  float ac = -0.15, mr = 0.1;
  vec2 mq = vec2(b, (a - ac) * sl);
  float md = length(mq) / mr + 0.08 * (wn(vec2(b * 50.0, a * 20.0)) - 0.5);
  float disc = 1.0 - smoothstep(0.9, 1.0, md);
  float yy = mq.y / mr;                                  // -1 far, +1 near (on the screen: top and bottom)
  float strokes = 0.66 + 0.34 * smoothstep(0.15, 0.65, wn(vec2(b * 14.0, yy * 9.0)));
  float band = 1.0 - 0.75 * (1.0 - smoothstep(0.06, 0.16, abs(yy - 0.42)));
  vec3 moon = mix(cMoonD, cMoonL, 0.45 + 0.4 * wn(vec2(b * 25.0, yy * 3.0)));
  // its path: broken touches of the same orange from under the disc towards the eye, thinning
  float pa = a - (ac + mr / sl * 0.9);
  vec2 mb = moonBars(pa, b, 0.06 + 0.05 * max(pa, 0.0), 0.05, tt, 3.0);
  float path = mb.x * step(0.0, pa) * (0.35 + 0.65 * exp(-pa * 4.0)) * smoothstep(0.0, 0.08, edge);
  c = mix(c, mix(cMoonD, cMoonL, mb.y), path * uK);
  c = mix(c, moon * strokes * band, disc * uK);
  c += cMoonD * 0.12 * uK * exp(-dot(mq, mq) / (mr * mr * 4.0));
  vec2 gq = floor(gl_FragCoord.xy / 2.0); float keep = step(uGone * 1.02, wh2(gq * 0.37 + 3.1));      // (sent home, it goes speck by speck)
  diffuseColor = vec4(c, 0.95 * alpha * keep);`);
  };
  m.customProgramCacheKey = () => 'escape-moon';
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.position.y = Y;
  return mesh;
}

escapeFor(56905, {
  name: 'the moonlight on the water', tag: 'MOONLIGHT',
  line: 'The moonlight is out.',
  back: 'The moonlight is home.',
  count: 1, speed: 0.4, herd: 1.0, radius: 0.5, height: 0.03, need: 0.45, rest: [3, 8], react: 'still', hold: 1.6, chips: 30,
  colors: ['#3f4a4c', '#4e5a5a', '#5c676b', '#e2a866', '#ad6a3b', '#565950'],
  // his long level sweeps, lying across the way it goes
  mark: { cell: CELL.wet, w: [0.018, 0.03], long: [2.2, 3.4], turn: Math.PI / 2, jit: 0.25 },
  // (light on water: no height, and a lamp throws no shadow from it)
  parts(E) { return [{ x: E.x, y: E.y + 0.015, z: E.z, r: 0.3, ry: 0.012, sr: 0.001 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build; B.mesh = sheet(pal); B.k = 1; B.grow = 1; group.add(B.mesh);
  },

  pose(E, dt) {
    const B = E.build, u = B.mesh.material.userData.u, calm = E.calm;
    u.uT.value = E.t; u.uCalm.value = calm ? 1 : 0;
    // in a robot's lamp the moon pales (a lamp outshines it), and its water draws in a little
    B.k += (1 - 0.45 * sm(E.lit) - B.k) * Math.min(1, dt * 3);
    B.grow += (1 - 0.15 * sm(E.lit) - B.grow) * Math.min(1, dt * 2);
    u.uK.value = B.k; u.uGrow.value = B.grow * (1 - sm(E.gone / 0.9) * 0.3);
    // it rides a slow swell (less with "Reduce motion")
    B.mesh.position.y = Y + (calm ? 0 : 0.0015 * Math.sin(E.t * 1.3));
  },

  // The show, while it is out: no moon comes across the water.
  hide(L, Sp) { Sp.moonOut = L.t; },

  // what gives it away: water lapping where there is no water
  voice(E, k, vol) {
    k.synth.noise(0.7, { vol: 0.018 * vol, lp: 600 });
    if (Math.random() < 0.5) k.synth.noise(0.3, { vol: 0.012 * vol, lp: 900, at: 0.9 });
  },
});
