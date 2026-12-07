// Out of Sargent's Thistles (Gallery 124B): a little of the thistledown.
//
// In the picture the wind goes through a tangle of dry thistles; in its show the heads have gone to seed, and the gust
// tears the silk off them and carries it away over the room. This is some of that down, still riding the air: a loose
// cloud of two dozen seeds, each a seed under its spreading plume of silk, a hand's breadth across, drifting about the rooms near its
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
// One draw call: one quad to each seed (26, or 18 where memory is short), turned to the eye, all its motion in its shader.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const N = LOW ? 18 : 26;
const R0 = 0.34, H0 = 0.14, H1 = 0.66;                 // the cloud's radius; its lowest and highest seeds above the floor
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

// one seed of the down, big enough to read across a room: a dark seed with a short beak, and over it the pappus, a
// spreading plume of fine silky hairs (each with its own feathery barbs), thin and see-through at its edges; a breath
// of warm grey round it so that it still shows on a pale floor
let TEX = null;
function seedTexture() {
  if (TEX) return TEX;
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = rng(145807 * 11);
  const ox = S / 2, oy = S * 0.74;                     // where the hairs spring from (the top of the beak)
  const rad = g.createRadialGradient(ox, S * 0.48, 0, ox, S * 0.48, S * 0.5);
  rad.addColorStop(0, 'rgba(110,100,86,0.22)'); rad.addColorStop(0.7, 'rgba(110,100,86,0.1)'); rad.addColorStop(1, 'rgba(110,100,86,0)');
  g.fillStyle = rad; g.fillRect(0, 0, S, S);
  g.lineCap = 'round';
  for (let k = 0; k < 64; k++) {
    // each hair rises from the beak and arches out, the outer ones furthest over
    const a = -Math.PI / 2 + (R() + R() - 1) * 1.35, l = S * (0.36 + 0.16 * R()), bend = (a + Math.PI / 2) * 0.5;
    const x1 = ox + Math.cos(a + bend) * l, y1 = oy + Math.sin(a + bend) * l, cx = ox + Math.cos(a) * l * 0.55, cy = oy + Math.sin(a) * l * 0.55;
    g.strokeStyle = `rgba(252,249,240,${0.35 + 0.35 * R()})`; g.lineWidth = 0.9 + 0.7 * R();
    g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    // its barbs: fine, soft, off both sides of its outer half
    for (let j = 0; j < 4; j++) {
      const q = 0.45 + 0.13 * j, bx = (1 - q) * (1 - q) * ox + 2 * (1 - q) * q * cx + q * q * x1, by = (1 - q) * (1 - q) * oy + 2 * (1 - q) * q * cy + q * q * y1, side = j % 2 ? 1 : -1, ba = a + bend * q + side * 0.9;
      g.strokeStyle = `rgba(250,247,238,${0.18 + 0.2 * R()})`; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(ba) * S * 0.05, by + Math.sin(ba) * S * 0.05); g.stroke();
    }
  }
  // a soft gathering of silk where the hairs start
  g.fillStyle = 'rgba(246,242,232,0.5)'; g.beginPath(); g.ellipse(ox, oy - S * 0.04, S * 0.05, S * 0.07, 0, 0, Math.PI * 2); g.fill();
  // the beak and the seed
  g.strokeStyle = 'rgba(200,190,170,0.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox, oy + S * 0.07); g.stroke();
  g.fillStyle = 'rgba(92,72,50,0.95)'; g.beginPath(); g.ellipse(ox, oy + S * 0.12, S * 0.022, S * 0.055, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(150,126,96,0.8)'; g.beginPath(); g.ellipse(ox - S * 0.006, oy + S * 0.105, S * 0.008, S * 0.025, 0, 0, Math.PI * 2); g.fill();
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
    aT.set([0.11 + 0.045 * R(), (R() - 0.5) * 2, 0.4 + 0.6 * R(), 0.86 + 0.14 * R()], i * 4);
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
  // it hangs under its plume, rocking, and turns slowly about its stem (narrower as it turns edge-on)
  float rot = 0.45 * sin(t * 0.5 * (0.6 + 0.4 * abs(aT.y)) * uSpin + aS.w) * (0.4 + 0.6 * live), cr = cos(rot), sr = sin(rot);
  float turn = aS.w * 3.0 + t * 0.7 * aT.y * uSpin * (0.3 + 0.7 * live);
  vec2 q = vec2(position.x * (0.45 + 0.55 * abs(cos(turn))), position.y);
  mvPosition.xy += vec2(cr * q.x - sr * q.y, sr * q.x + cr * q.y) * aT.x;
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
