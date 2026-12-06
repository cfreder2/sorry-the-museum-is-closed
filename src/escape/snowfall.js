// Out of Xia Kui's Visiting Dai Kui on a Snowy Night (Gallery 133): a little of his snow.
// Nothing in the story leaves the picture: Wang Huizhi turns his boat round at the gate and goes home, and the boatman,
// the house, the trees and the hills all stay. What has no place to stay is the snow. It falls over his whole night, and a
// flurry of it drifts out of the silk and goes about the galleries by itself: a small column of falling flakes, about as
// tall as a bench, that sways as it goes and trails behind it when it moves (the flakes high up are left behind first,
// the way a squall leans). His snow is flicked white on dark silk; on a pale floor that would be lost, so each flake keeps
// a breath of grey round its white, the silk it fell through. Where it stops, it falls straight and slower, and leaves a
// faint dusting on the floor that melts away. In a robot's lamp it stands still and its flakes hang, warm in the light.
// It is easy to bring home: it is slow, it never runs, and the toy only has to drive behind it.
//
// While it is out, no snow falls in the show (src/life/13954-visiting-dai-kui.js reads `away`): the boat goes to the
// gate and home under a clear night, the snow on the roofs and boughs still there.
//
// One draw call: the flakes, each a quad turned to the eye.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const N = LOW ? 56 : 96;
const TOP = 0.62, R0 = 0.24;                                   // the top of the flurry above the floor; its radius
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

function flakes(R) {
  const base = new THREE.PlaneGeometry(1, 1);
  const aS = new Float32Array(N * 4), aT = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    // where round the middle (angle, how far out), when in the fall, and how fast
    aS.set([R() * Math.PI * 2, Math.sqrt(R()), R(), 0.75 + 0.5 * R()], i * 4);
    // size, how much it sways, a seed, and how white (a few greyer, further in the fall)
    aT.set([0.012 + 0.013 * R() * R(), 0.4 + 0.6 * R(), R(), 0.75 + 0.25 * R()], i * 4);
  }
  base.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4));
  base.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 4));
  const u = { uTime: { value: 0 }, uV: { value: new THREE.Vector2() }, uHang: { value: 0 }, uWarm: { value: 0 }, uK: { value: 0 } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', /* glsl */`#include <common>
attribute vec4 aS; attribute vec4 aT; uniform float uTime, uHang, uK; uniform vec2 uV;
varying vec2 vQ; varying float vA; varying float vW;`)
      .replace('#include <project_vertex>', /* glsl */`
  // each flake falls from the top to the floor and starts again; slower when it hangs (a lamp on it, or resting)
  float sp = aS.w * mix(0.16, 0.05, uHang), f = fract(aS.z + uTime * sp / ${TOP.toFixed(2)});
  float y = ${TOP.toFixed(2)} * (1.0 - f) + 0.01;
  float a = aS.x + uTime * 0.25 * (aT.y - 0.5), r = ${R0.toFixed(2)} * aS.y * (0.75 + 0.35 * f);
  float sw = 0.022 * aT.y * sin(uTime * (1.1 + aT.y) + aT.z * 30.0) * (1.0 - uHang * 0.7);
  vec3 c = vec3(cos(a) * r + sw, y, sin(a) * r + sw * 0.6);
  // the higher it is, the further behind it is left when the flurry moves (it leans like a squall)
  c.xz -= uV * (y / ${TOP.toFixed(2)}) * 0.32;
  vec4 mvPosition = modelViewMatrix * vec4(c, 1.0);
  float s = aT.x * (1.0 - 0.45 * smoothstep(0.82, 1.0, f));      // (it shrinks as it settles, melting)
  mvPosition.xy += position.xy * s;
  gl_Position = projectionMatrix * mvPosition;
  vQ = position.xy * 2.0;
  vA = uK * smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.86, 1.0, f));
  vW = aT.w;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
uniform float uWarm; varying vec2 vQ; varying float vA; varying float vW;`)
      .replace('#include <color_fragment>', /* glsl */`
  // a flick of white with a breath of the silk's grey round it, so that it shows on a pale floor as on a dark one
  float d = length(vQ);
  float core = 1.0 - smoothstep(0.38, 0.62, d), rim = (1.0 - smoothstep(0.62, 1.0, d)) - core;
  vec3 white = mix(vec3(0.95, 0.94, 0.9), vec3(1.0, 0.93, 0.78), uWarm) * vW;
  vec3 col = (white * core + vec3(0.36, 0.34, 0.31) * rim * 0.55) / max(core + rim * 0.55, 1.0e-3);
  float a = vA * (core + rim * 0.42);
  if (a < 0.01) discard;
  diffuseColor = vec4(col, a);`);
  };
  m.customProgramCacheKey = () => 'escape-snowfall';
  const mesh = new THREE.InstancedMesh(base, m, N); mesh.frustumCulled = false; mesh.renderOrder = 7;
  return mesh;
}

escapeFor(13954, {
  name: 'the snow', tag: 'SNOW',
  line: 'The snow is out.',
  back: 'The snow is home.',
  count: 1, speed: 0.4, herd: 1.0, radius: 0.36, height: 0.66, need: 0.4, rest: [3, 7], react: 'still', hold: 1.6, shade: 1.2, chips: 30, stroke: 0.9,
  colors: ['#f4f1e8', '#ebe6d9', '#ddd6c4', '#fbf8f0', '#cfc8b6', '#8f8676'],
  // his flicked snow: small round touches
  mark: { cell: CELL.dab, w: [0.012, 0.02], long: [1.0, 1.2], turn: 0, jit: 1.5 },
  parts(E) { return [{ x: E.x, y: E.y + TOP * 0.5, z: E.z, r: R0 + 0.04, ry: TOP * 0.5 }]; },

  async build(E, L, { group }) {
    const B = E.build; B.mesh = flakes(rng(13954 * 7 + 5)); group.add(B.mesh);
    B.t = 0; B.vx = 0; B.vz = 0; B.hang = 0; B.k = 0;
  },

  pose(E, dt) {
    const B = E.build, u = B.mesh.material.userData.u, calm = E.calm;
    B.t += dt * (calm ? 0.5 : 1);
    // moving, its flakes lean back the way it came; stopped (or in a lamp), they fall straight and slow
    const vx = Math.sin(E.yaw) * E.v, vz = Math.cos(E.yaw) * E.v, k = Math.min(1, dt * 2.5);
    B.vx += (vx - B.vx) * k; B.vz += (vz - B.vz) * k;
    const hang = E.lit > 0.02 ? 1 : E.v < 0.05 ? 0.35 : 0; B.hang += (hang - B.hang) * Math.min(1, dt * 1.5);
    B.k += (1 - B.k) * Math.min(1, dt * 3);
    u.uTime.value = B.t; u.uV.value.set(B.vx, B.vz).multiplyScalar(calm ? 0.3 : 1);
    u.uHang.value = B.hang; u.uWarm.value = sm(E.lit); u.uK.value = B.k;
  },

  // The show, while it is out: no snow falls over the river.
  hide(L, Sp) { Sp.away = true; },

  // a dusting where it has been, that melts
  trail() { return { color: Math.random() < 0.5 ? '#f4f1e8' : '#e4dfd2', size: 0.014, long: 1.0, cell: CELL.dab, every: 0.35, life: 7, turn: Math.random() * Math.PI * 2, dx: (Math.random() - 0.5) * 0.4, dz: (Math.random() - 0.5) * 0.4 }; },

  // snow makes almost no sound: a faint hush, now and then
  voice(E, k, vol) { k.synth.noise(0.9, { vol: 0.008 * vol, lp: 2600 }); },
});
