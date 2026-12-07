// Out of Sargent's Thistles (Gallery 124B): a little of the thistledown.
//
// In the picture the wind goes through a tangle of dry thistles; in its show the heads have gone to seed, and the gust
// tears the silk off them and carries it away over the room. This is some of that down, still riding the air: a loose
// cloud of seeds, each a soft ball of fine silk with a dark fleck of seed in it, drifting about the rooms near its
// picture at a toy's height and a little over. The seeds never keep still: each rises and sinks on its own slow
// breath, turning as it goes, and the cloud breathes in and out. When it moves the seeds stream out behind it, the high
// ones left furthest back, the way down goes on a draught; where it stops they gather in again and drift. It goes
// where the air goes, so the toy herds it simply by driving behind it: its draught pushes the cloud on ahead, home.
// In a robot's lamp the air goes still: the seeds hang where they are, warm in the light, and glint. Now and then one
// comes down and lies on the floor a while.
//
// While it is out the show (src/life/145807-thistles.js reads `away`) has no silk on its heads: the gust only bends the
// thistles, and their heads are already the bare silver stars he painted.
//
// It is nothing that watches or follows: it never comes to the toy, and it keeps far under the pictures.
// One draw call: one quad to each seed, turned to the eye, all its motion in its shader.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const N = LOW ? 34 : 56;
const R0 = 0.26, H0 = 0.1, H1 = 0.58;                 // the cloud's radius; its lowest and highest seeds above the floor
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// a seed of the down, as the show draws it: a soft ball of curled silk, a faint seed in it, and a breath of warm grey
// round it so that it still shows on a pale floor
let TEX = null;
function seedTexture() {
  if (TEX) return TEX;
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = rng(145807 * 11);
  const rad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rad.addColorStop(0, 'rgba(120,112,100,0.35)'); rad.addColorStop(0.6, 'rgba(120,112,100,0.18)'); rad.addColorStop(1, 'rgba(120,112,100,0)');
  g.fillStyle = rad; g.fillRect(0, 0, S, S);
  g.lineCap = 'round';
  for (let k = 0; k < 90; k++) {
    const r = Math.sqrt(R()) * S * 0.3, a = R() * Math.PI * 2, x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r, d = R() * Math.PI * 2, l = S * (0.07 + 0.12 * R()), b = (R() - 0.5) * 1.2;
    g.strokeStyle = `rgba(250,247,238,${(0.3 + 0.4 * R()) * (1 - r / (S * 0.34))})`; g.lineWidth = 0.7 + 0.6 * R();
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(d + b) * l * 0.5, y + Math.sin(d + b) * l * 0.5, x + Math.cos(d) * l, y + Math.sin(d) * l); g.stroke();
  }
  g.fillStyle = 'rgba(248,244,234,0.55)'; g.beginPath(); g.arc(S / 2, S / 2, S * 0.1, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(96,78,58,0.6)'; g.beginPath(); g.ellipse(S / 2 + 1, S / 2 + 4, 1.4, 2.4, 0.3, 0, Math.PI * 2); g.fill();
  TEX = new THREE.CanvasTexture(c); TEX.colorSpace = THREE.SRGBColorSpace;
  return TEX;
}

function cloud(R) {
  const base = new THREE.PlaneGeometry(1, 1);
  const aS = new Float32Array(N * 4), aT = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    // where in the cloud (angle, how far out, how high), and its own breath (a phase)
    aS.set([R() * Math.PI * 2, Math.sqrt(R()), R(), R() * Math.PI * 2], i * 4);
    // size, how fast it turns (and which way), how far it rises and sinks, how bright
    aT.set([0.052 + 0.026 * R(), (R() - 0.5) * 2, 0.4 + 0.6 * R(), 0.86 + 0.14 * R()], i * 4);
  }
  base.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4));
  base.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 4));
  const u = { uTime: { value: 0 }, uV: { value: new THREE.Vector2() }, uHang: { value: 0 }, uWarm: { value: 0 }, uK: { value: 0 }, uSpin: { value: 1 } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, map: seedTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aS; attribute vec4 aT; uniform float uTime, uHang, uK, uSpin; uniform vec2 uV;
varying float vA; varying float vW;`)
      .replace('#include <project_vertex>', /* glsl */`
  // each seed drifts round the cloud's middle and rises and sinks on its own slow breath (stiller in a lamp)
  float live = 1.0 - 0.85 * uHang, t = uTime;
  float a = aS.x + t * 0.12 * aT.y * live, r = ${R0.toFixed(2)} * aS.y * (0.85 + 0.15 * sin(t * 0.37 + aS.w));
  float y = mix(${H0.toFixed(2)}, ${H1.toFixed(2)}, aS.z) + 0.07 * aT.z * sin(t * (0.45 + 0.2 * aT.z) + aS.w) * live;
  vec3 c = vec3(cos(a) * r, y, sin(a) * r);
  c.x += 0.02 * sin(t * 1.1 + aS.w * 3.0) * live; c.z += 0.02 * cos(t * 0.9 + aS.w * 2.0) * live;
  // moving, the seeds stream out behind it, the high ones furthest
  c.xz -= uV * (0.12 + 0.55 * (y / ${H1.toFixed(2)})) * (0.6 + 0.4 * aS.y);
  vec4 mvPosition = modelViewMatrix * vec4(c, 1.0);
  float rot = aS.w + t * 0.6 * aT.y * live * uSpin, cr = cos(rot), sr = sin(rot);
  mvPosition.xy += vec2(cr * position.x - sr * position.y, sr * position.x + cr * position.y) * aT.x;
  gl_Position = projectionMatrix * mvPosition;
  vMapUv = position.xy + 0.5;
  vA = uK; vW = aT.w;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform float uWarm; varying float vA; varying float vW;`)
      .replace('#include <map_fragment>', /* glsl */`
  vec4 tx = texture2D(map, vMapUv);
  vec3 white = mix(vec3(1.0, 0.98, 0.94), vec3(1.0, 0.92, 0.76), uWarm) * vW * (1.0 + 0.25 * uWarm);
  diffuseColor = vec4(tx.rgb * white * 1.15, tx.a * vA);
  if (diffuseColor.a < 0.01) discard;`);
  };
  m.customProgramCacheKey = () => 'escape-thistledown';
  const mesh = new THREE.InstancedMesh(base, m, N); mesh.frustumCulled = false; mesh.renderOrder = 7;
  return mesh;
}

escapeFor(145807, {
  name: 'the thistledown', tag: 'THISTLEDOWN',
  line: 'Thistledown is loose.',
  back: 'The thistledown is home.',
  count: 1, speed: 0.34, herd: 0.9, radius: 0.36, height: 0.68, need: 0.4, rest: [3, 7], react: 'still', hold: 1.6, shade: 1.1, chips: 30, stroke: 0.8,
  colors: ['#f2ede2', '#e8e2d4', '#d8d0bc', '#c8bea6', '#b8a886', '#f8f4ea'],
  rooms: ['G124B', 'G124A', 'G126'],
  // his flicks of silver and straw
  mark: { cell: CELL.wet, w: [0.01, 0.018], long: [1.6, 2.4], turn: 0, jit: 1.4 },
  parts(E) { return [{ x: E.x, y: E.y + (H0 + H1) * 0.5, z: E.z, r: R0 + 0.04, ry: (H1 - H0) * 0.5 + 0.06 }]; },

  async build(E, L, { group }) {
    const B = E.build; B.mesh = cloud(rng(145807 * 7 + 3)); group.add(B.mesh);
    B.t = 0; B.vx = 0; B.vz = 0; B.hang = 0; B.k = 0;
  },

  pose(E, dt) {
    const B = E.build, u = B.mesh.material.userData.u, calm = E.calm;
    B.t += dt * (calm ? 0.5 : 1);
    const vx = Math.sin(E.yaw) * E.v, vz = Math.cos(E.yaw) * E.v, k = Math.min(1, dt * 2.2);
    B.vx += (vx - B.vx) * k; B.vz += (vz - B.vz) * k;
    const hang = E.lit > 0.02 ? 1 : 0; B.hang += (hang - B.hang) * Math.min(1, dt * 1.5);
    B.k += (1 - B.k) * Math.min(1, dt * 3);
    u.uTime.value = B.t; u.uV.value.set(B.vx, B.vz).multiplyScalar(calm ? 0.5 : 1);
    u.uHang.value = B.hang; u.uWarm.value = sm(E.lit); u.uK.value = B.k; u.uSpin.value = calm ? 0.5 : 1;
  },

  // The show, while it is out: no silk on the heads.
  hide(L, Sp) { Sp.away = true; },

  // a seed come down, lying on the floor a while
  trail() { return { color: Math.random() < 0.6 ? '#f2ede2' : '#e2dbca', size: 0.016, long: 1.0, cell: CELL.dab, every: 0.6, life: 6, turn: Math.random() * Math.PI * 2, dx: (Math.random() - 0.5) * 0.5, dz: (Math.random() - 0.5) * 0.5 }; },

  // down makes hardly a sound: a breath of silk, now and then
  voice(E, k, vol) { k.synth.noise(0.7, { vol: 0.006 * vol, lp: 5200 }); },
});
