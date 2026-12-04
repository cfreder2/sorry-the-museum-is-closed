// Thomas Doughty, Coming Squall (Nahant Beach with a Summer Shower) (1835), Gallery 10. The word: coming.
//
// A wide beach under a sky that is half bright and half slate. Over the sea, from the right, a grey veil of rain is
// on its way: you can see it hanging from the cloud in slanting streaks, with the far shore gone pale behind it. One
// long green wave is breaking white. A string of gulls goes low over the water ahead of the weather, white with dark
// wingtips; a small boat under two cream sails is running along the horizon; dark rocks stand on the left with a
// leaning spar, a piece of timber lies by them; and in front the wet sand still holds the light, gold, with pebbles
// and the curved ruts of a cart in it. The museum says he caught "changing atmospheric conditions and their effect on
// the surroundings without any hint of a narrative". Nothing has happened yet. The title's first word is the whole
// picture: it is the minute before the rain, and everything in it is about what is coming.
//
// So what comes out is that minute, and then the shower. Look at it and his beach lies down on the floor under the
// picture as he composed it, seen from where he stood: the lit sand towards you, the rocks and the spar on the left,
// the breaker rolling in along the foot of the wall and running up the sand in lace, the little boat far out. The
// gulls come first, in from the right in a long ragged line, low over the surf, calling. Behind them, small and pale
// at first, the shower: a shelf of his slate cloud, cream where the sun still catches its top, and the veil hanging
// under it, slanting the way it is driven. It comes along the sea and swings in over the sand; its shadow goes before
// it and the light on the sand narrows and seems brighter for it. Then the first drops pock the sand, the veil
// crosses, and behind it the sun is already back: the wet sand shines, brighter than before. While you keep looking
// the waves go on breaking, the gulls go round, and another shower is on its way. When you stop, the rain thins away,
// the gulls go up under the frame and the beach draws back to the wall.
//
// The shower can get out (src/escape/shower.js): while it is loose in the rooms the show plays without it, and it is
// simply the bright beach, waiting.
//
// Two draw calls. The ground is one mesh with one shader: the sea, the two waves (ridges that rise, lean, break and
// roll in white, moved in the vertex shader), the wash, and the sand with its light, its wet, its ruts and pebbles, the
// shower's shadow and its drops. Everything else is flat marks of paint in one instanced mesh, drawn far to near: the
// rocks (dark blunt masses under broad planes of thick paint, lit from the left and above), the spar and the timber
// (each one stroke), the boat, the gulls (two wings of two joints and a body), spray, and the shower itself. Nothing
// stands much higher than a metre, and the frame starts at 1.29 m: from the look camera nothing passes in front of a
// picture, and the guard has nothing to cut.
//
// What it does not do: the cask in the surf and the broken timbers on the right-hand rock are left in the picture (they
// read as a wreck, and nothing is wrecked here), the boat is never in trouble, there is no thunder and no flash, and
// the rain never falls anywhere but on his own beach.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, canvasTexture, flight, rng } from '../paintlife.js';
import { strokes } from './brush.js';
import { score } from './stagecraft.js';
import { LOWMEM as LOW } from '../budget.js';

const TAU = Math.PI * 2;
const HALF = 1.7;                                   // the beach: half its length along the wall
const SHORE = 0.46;                                 // the still water's edge, out from the wall
const WAVE = { P: 4.8, H: 0.17, c0: 0.07, c1: 0.34 }; // a wave: its period, its height, where it starts and where it breaks
// The shower: when the first sets out, where from, how fast it comes (to the left), and how long till the next.
const VEIL = { t0: 1.3, u0: 1.9, v: 0.44, P: 11.6 };
const cloudOut = u => 0.3 + 0.08 * Math.exp(-(((u + 0.1) / 0.75) ** 2));      // its cloud keeps over the sea
const FOOT0 = 0.34, FOOT1 = 0.4;                    // where its rain lands: FOOT0 + FOOT1 * (the same bump), out on the sand in the middle
const footOut = u => FOOT0 + FOOT1 * Math.exp(-(((u + 0.1) / 0.75) ** 2));
const T_GULL = 0.9, N_GULL = LOW ? 8 : 12, N_SPRAY = LOW ? 10 : 18;
const sm = ease.smooth;

// ------------------------------------------------------------------ the cards: his marks, in one mesh --
// One texture of marks (white, each cut out by its alpha, lighter and darker as the paint is), sixteen cells.
export const MARK = { dab: 0, lump: 1, haze: 2, streak: 3, wingIn: 4, body: 5, boat: 6, crown: 7, stroke: 8, dot: 10, wingOut: 11, facet: 12 };
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS;
  const R = rng(185185);
  ATLAS = canvasTexture(512, 512, g => {
    g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round';
    const grey = (v, a = 1) => { v = Math.max(0, Math.min(255, Math.round(v))); return `rgba(${v},${v},${v},${a})`; };
    const cell = (i, fn) => { g.save(); g.translate((i % 4) * 128, Math.floor(i / 4) * 128); g.beginPath(); g.rect(2, 2, 124, 124); g.clip(); fn(); g.restore(); };
    const blob = (x, y, r, a, lum = 255) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, grey(lum, a)); gr.addColorStop(0.6, grey(lum, a * 0.6)); gr.addColorStop(1, grey(lum, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    // a dab of thick paint: a rounded patch, ragged round its edge, lighter above, a few bristle marks in it
    cell(MARK.dab, () => {
      const pts = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = 1 + (R() - 0.5) * 0.3; pts.push([64 + Math.cos(a) * 54 * r, 64 + Math.sin(a) * 42 * r]); }
      const gr = g.createLinearGradient(0, 18, 0, 110); gr.addColorStop(0, grey(255)); gr.addColorStop(0.5, grey(236)); gr.addColorStop(1, grey(186));
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(pts[12], pts[0]);
      g.fillStyle = gr; g.beginPath(); g.moveTo(m0[0], m0[1]); for (let i = 0; i < 13; i++) { const q = mid(pts[i], pts[(i + 1) % 13]); g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } g.fill();
      for (let i = 0; i < 7; i++) { const y = 34 + R() * 60, x0 = 26 + R() * 24, x1 = 102 - R() * 24; g.strokeStyle = grey(170 + R() * 85, 0.3); g.lineWidth = 4 + R() * 5; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(64, y - 5 + R() * 10, x1, y + (R() - 0.5) * 8); g.stroke(); }
    });
    // a heap of cloud: lumps, lighter above, flat and dark underneath
    cell(MARK.lump, () => {
      blob(64, 70, 40, 0.55, 150);
      for (let i = 0; i < 30; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 40, x = 64 + Math.cos(a) * rr * 1.15, y = Math.min(84, 64 + Math.sin(a) * rr * 0.62); blob(x, y, 9 + R() * 15 * (1 - Math.max(0, y - 66) / 40), 0.4, 250 - (y - 30) * 2.1 + (R() - 0.5) * 40); }
    });
    // the veil: wide and soft
    cell(MARK.haze, () => { blob(64, 64, 60, 0.75); blob(50, 74, 34, 0.3); blob(80, 52, 32, 0.3); });
    // a streak of rain (it runs up the cell): thin, faint at both ends
    cell(MARK.streak, () => {
      for (const [w, a] of [[11, 0.16], [6, 0.4], [2.6, 1]]) { const gr = g.createLinearGradient(0, 8, 0, 120); gr.addColorStop(0, grey(255, 0)); gr.addColorStop(0.3, grey(255, a)); gr.addColorStop(0.75, grey(255, a)); gr.addColorStop(1, grey(255, 0)); g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 116); g.stroke(); }
    });
    // a gull's wing in two joints (the root at the left, the leading edge up): the arm white; the hand grey, going to black at the tip
    cell(MARK.wingIn, () => {
      g.fillStyle = grey(255); g.beginPath(); g.moveTo(2, 28); g.quadraticCurveTo(64, 20, 126, 30); g.lineTo(126, 86); g.quadraticCurveTo(70, 104, 2, 96); g.closePath(); g.fill();
      for (let i = 0; i < 9; i++) { g.strokeStyle = grey(190 + R() * 40, 0.8); g.lineWidth = 3 + R() * 3; const x = 8 + i * 13; g.beginPath(); g.moveTo(x, 74 + R() * 8); g.lineTo(x + 10, 96 - R() * 6); g.stroke(); }
      g.strokeStyle = grey(232); g.lineWidth = 5; g.beginPath(); g.moveTo(4, 60); g.quadraticCurveTo(64, 54, 124, 58); g.stroke();
    });
    cell(MARK.wingOut, () => {
      const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, grey(250)); gr.addColorStop(0.42, grey(205)); gr.addColorStop(0.6, grey(70)); gr.addColorStop(1, grey(18));
      g.fillStyle = gr; g.beginPath(); g.moveTo(2, 30); g.quadraticCurveTo(70, 26, 122, 62); g.quadraticCurveTo(70, 96, 2, 86); g.closePath(); g.fill();
      for (let i = 0; i < 6; i++) { g.strokeStyle = grey(40 + R() * 40, 0.7); g.lineWidth = 3; const x = 60 + i * 9; g.beginPath(); g.moveTo(x, 50 + i * 2); g.lineTo(x + 12, 78 - i * 2.4); g.stroke(); }
    });
    // its body (it runs up the cell, the head at the top): white, a grey back, a dark bill
    cell(MARK.body, () => {
      g.fillStyle = grey(255); g.beginPath(); g.moveTo(64, 12); g.bezierCurveTo(92, 22, 96, 70, 76, 108); g.lineTo(64, 122); g.lineTo(52, 108); g.bezierCurveTo(32, 70, 36, 22, 64, 12); g.fill();
      g.fillStyle = grey(196); g.beginPath(); g.ellipse(64, 72, 12, 30, 0, 0, TAU); g.fill();
      g.fillStyle = grey(150); g.beginPath(); g.moveTo(54, 104); g.lineTo(64, 122); g.lineTo(74, 104); g.fill();
      g.fillStyle = grey(60); g.beginPath(); g.ellipse(64, 12, 5, 8, 0, 0, TAU); g.fill();
    });
    // the boat, far out: a dark hull, two cream sails on their yards leaning aft, a white feather at her bow (she heads left)
    cell(MARK.boat, () => {
      g.fillStyle = grey(70); g.beginPath(); g.moveTo(10, 98); g.quadraticCurveTo(64, 112, 120, 96); g.lineTo(112, 108); g.quadraticCurveTo(64, 118, 20, 108); g.closePath(); g.fill();
      g.strokeStyle = grey(225); g.lineWidth = 3; g.beginPath(); g.moveTo(12, 99); g.quadraticCurveTo(64, 111, 118, 97); g.stroke();
      const sail = (x0, y0, x1, y1, bx) => { g.fillStyle = grey(255); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.quadraticCurveTo(bx + 16, (y0 + y1) / 2 + 26, bx, 98); g.quadraticCurveTo(x0 + 4, (y0 + 98) / 2, x0, y0); g.fill();
        g.strokeStyle = grey(190, 0.9); g.lineWidth = 3; g.beginPath(); g.moveTo((x0 + x1) / 2, (y0 + y1) / 2); g.lineTo(bx - 6, 96); g.stroke(); g.strokeStyle = grey(120); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 - 3, y0 + 3); g.lineTo(x1 + 3, y1 - 3); g.stroke(); };
      sail(16, 72, 72, 14, 64); sail(58, 78, 114, 22, 106);
      g.fillStyle = grey(250, 0.9); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(8 + R() * 10, 100 + R() * 12, 2 + R() * 3, 0, TAU); g.fill(); }
    });
    // where a drop lands: a little crown of spray
    cell(MARK.crown, () => { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + 0.76 * (i + R() * 0.6) / 7), l = 30 + R() * 22; g.strokeStyle = grey(255, 0.9); g.lineWidth = 5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 8, 112 + Math.sin(a) * 4); g.lineTo(64 + Math.cos(a) * l * 1.1, 112 + Math.sin(a) * l * 1.6); g.stroke(); } blob(64, 112, 22, 0.8); });
    // one long loaded stroke (it runs up the cell): bristles, a light ridge down one edge
    cell(MARK.stroke, () => {
      for (let i = 0; i < 16; i++) { const x = 36 + (i / 15) * 56 + (R() - 0.5) * 5, y0 = 5 + R() * 9, y1 = 123 - R() * 9; g.strokeStyle = grey(250 - (i / 15) * 130 + (R() - 0.5) * 30); g.lineWidth = 6 + R() * 3; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + (R() - 0.5) * 5, 64, x + (R() - 0.5) * 3, y1); g.stroke(); }
    });
    // a speck of spray
    cell(MARK.dot, () => { blob(64, 64, 56, 1); });
    // a plane of rock: a broad, blunt patch of thick paint, a little broken along its edge, the bristles' drag in it
    cell(MARK.facet, () => {
      const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = (i + (R() - 0.5) * 0.55) / n * TAU, r = 0.74 + R() * 0.26; pts.push([64 + Math.cos(a) * 56 * r, 64 + Math.sin(a) * 47 * r]); }
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(pts[n - 1], pts[0]);
      g.fillStyle = grey(236); g.beginPath(); g.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } g.fill();
      // (its edge: short touches lying along it, so it is broken but not toothed)
      for (let i = 0; i < 22; i++) { const q = pts[i % n], w = pts[(i + 1) % n], f = R(), x = 64 + (q[0] + (w[0] - q[0]) * f - 64) * 0.9, y = 64 + (q[1] + (w[1] - q[1]) * f - 64) * 0.9, a = Math.atan2(w[1] - q[1], w[0] - q[0]) + (R() - 0.5) * 0.5, l = 5 + R() * 8; g.strokeStyle = grey(236); g.lineWidth = 6 + R() * 7; g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      for (let i = 0; i < 9; i++) { const y = 32 + R() * 64, a = (R() - 0.5) * 0.4, x0 = 30 + R() * 18; g.strokeStyle = grey(R() > 0.5 ? 255 : 208, 0.35); g.lineWidth = 5 + R() * 7; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 34 + R() * 28, y + Math.sin(a) * 24); g.stroke(); }
    });
  }, false);
  return ATLAS;
}

// Cards: up to n flat marks in one draw call, drawn far to near. Three ways of standing:
//   S.bb(x, y, z, w, h, cell, alpha, spin, color)             facing the eye (a dab, a lump of cloud)
//   S.ax(x, y, z, bx, by, bz, w, cell, alpha, color)          lying along (bx, by, bz), its full length, turned to the eye about that (a streak, a spar)
//   S.quad(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, color) where it is put: across (a) and up (b), full sizes (a wing, a sail)
// S.begin(), the marks, S.flush(camera). Positions are in the mesh's own space (the world, for a show; an escapee's group).
// The material carries uGone (0..1: it comes apart in specks), as the escape kit's paint does.
export function squallCards(n) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aInfo', aInfo); geo.setAttribute('aCol', aCol);
  const u = { tAtlas: { value: atlas() }, uGone: { value: 0 } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <project_vertex>', `vec3 cC = instanceMatrix[3].xyz, cA = instanceMatrix[0].xyz, cB = instanceMatrix[1].xyz;
  vec4 mvPosition = modelViewMatrix * vec4(cC, 1.0);
  float cms = length(modelMatrix[0].xyz);
  if (aInfo.z < 0.5) { float cs = cos(aInfo.w), sn = sin(aInfo.w); vec2 q = vec2(position.x * cA.x, position.y * cB.y) * cms; mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y); }
  else if (aInfo.z < 1.5) { vec3 b = (modelViewMatrix * vec4(cB, 0.0)).xyz, sd = cross(b, mvPosition.xyz); float sl = length(sd); sd = sl > 1.0e-6 ? sd / sl : vec3(1.0, 0.0, 0.0); mvPosition.xyz += position.y * b + position.x * sd * cA.x * cms; }
  else mvPosition.xyz += (modelViewMatrix * vec4(position.x * cA + position.y * cB, 0.0)).xyz;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; uniform float uGone; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <map_fragment>', `{
  float ci = floor(vInfo.x + 0.5); vec2 cell = vec2(mod(ci, 4.0), 3.0 - floor(ci / 4.0));
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.25);
  float a = tx.a * vInfo.y; if (a < 0.012) discard;
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  diffuseColor = vec4(vCol * tx.rgb, a);
}`);
  };
  m.customProgramCacheKey = () => 'squall-cards';
  const mesh = new THREE.InstancedMesh(geo, m, n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 6;
  const D = new Float32Array(n * 16), dep = new Float32Array(n), ord = new Uint16Array(n), byDepth = (a, b) => dep[b] - dep[a];
  const S = {
    mesh, u, n: 0, cap: n,
    begin() { S.n = 0; },
    put(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, mode, w, c) {
      if (S.n >= n || alpha <= 0.004) return;
      const o = S.n++ * 16; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = ax; D[o + 4] = ay; D[o + 5] = az; D[o + 6] = bx; D[o + 7] = by; D[o + 8] = bz;
      D[o + 9] = cell; D[o + 10] = alpha > 1 ? 1 : alpha; D[o + 11] = mode; D[o + 12] = w; D[o + 13] = c.r; D[o + 14] = c.g; D[o + 15] = c.b;
    },
    bb(x, y, z, w, h, cell, alpha, spin, c) { S.put(x, y, z, w, 0, 0, 0, h, 0, cell, alpha, 0, spin, c); },
    ax(x, y, z, bx, by, bz, w, cell, alpha, c) { S.put(x, y, z, w, 0, 0, bx, by, bz, cell, alpha, 1, 0, c); },
    quad(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, c) { S.put(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, 2, 0, c); },
    // (drawn far to near from this eye; `inv`: the mesh's world matrix inverted, when it is not the world's own)
    flush(cam, obj = null) {
      const k = S.n, e = cam.matrixWorld.elements; let fx = -e[8], fy = -e[9], fz = -e[10], ox = 0, oy = 0, oz = 0;
      if (obj) { ox = obj.position.x; oy = obj.position.y; oz = obj.position.z; }
      for (let i = 0; i < k; i++) { ord[i] = i; dep[i] = (D[i * 16] + ox) * fx + (D[i * 16 + 1] + oy) * fy + (D[i * 16 + 2] + oz) * fz; }
      ord.subarray(0, k).sort(byDepth);
      const M = mesh.instanceMatrix.array, I = aInfo.array, C = aCol.array;
      for (let j = 0; j < k; j++) {
        const o = ord[j] * 16, q = j * 16;
        M[q] = D[o + 3]; M[q + 1] = D[o + 4]; M[q + 2] = D[o + 5]; M[q + 3] = 0; M[q + 4] = D[o + 6]; M[q + 5] = D[o + 7]; M[q + 6] = D[o + 8]; M[q + 7] = 0;
        M[q + 8] = 0; M[q + 9] = 0; M[q + 10] = 1; M[q + 11] = 0; M[q + 12] = D[o]; M[q + 13] = D[o + 1]; M[q + 14] = D[o + 2]; M[q + 15] = 1;
        I[j * 4] = D[o + 9]; I[j * 4 + 1] = D[o + 10]; I[j * 4 + 2] = D[o + 11]; I[j * 4 + 3] = D[o + 12];
        C[j * 3] = D[o + 13]; C[j * 3 + 1] = D[o + 14]; C[j * 3 + 2] = D[o + 15];
      }
      mesh.count = k; mesh.visible = k > 0;
      mesh.instanceMatrix.needsUpdate = true; aInfo.needsUpdate = true; aCol.needsUpdate = true;
    },
  };
  return S;
}

// ------------------------------------------------------------------ the shower --
// His shower, in cards: a shelf of slate cloud (cream where the sun is still on its top), the veil hanging from it and
// the streaks in the veil, slanting the way they are driven, and the little crowns where they land. Shared with what
// gets out (src/escape/shower.js), so the one in the rooms is the one in the show.
//   S: the cards. o = { x, y, z: the middle of where it lands; ex, ez: the way it is going (a unit); lx, lz: from under
//   its cloud to where its rain lands (metres: it leans); t: seconds; k: 0..1 how much of it there is; sun: 0..1 the
//   sun on it (the rain thins, the cloud pales); ra, rd: half its length (the way it goes) and half its depth where it
//   lands; top: how high its cloud's top is; lead: how far its foot runs ahead of its cloud; veil: how thick the soft
//   of the veil is (1); calm: slower; n: how many streaks }
const SHN = (() => { const R = rng(1835), q = () => R(); return { lump: Array.from({ length: 18 }, () => [q(), q(), q(), q(), q()]), haze: Array.from({ length: 9 }, () => [q(), q(), q()]), rain: Array.from({ length: 96 }, () => [q(), q(), q(), q(), q()]), crown: Array.from({ length: 12 }, () => [q(), q(), q()]) }; })();
const SHC = { slate: new THREE.Color('#7d7778'), belly: new THREE.Color('#5c5759'), cream: new THREE.Color('#e6dccf'), rose: new THREE.Color('#c4b2ac'), veil: new THREE.Color('#878080'), pale: new THREE.Color('#cfc7c1'), dark: new THREE.Color('#6c6566'), deep: new THREE.Color('#524c4e'), drop: new THREE.Color('#efe8dc') };
const _c = new THREE.Color();
const fr = x => x - Math.floor(x);
export function showerCards(S, o) {
  const k = o.k; if (k <= 0.004) return;
  const { x, y, z, ex, ez, t } = o, lx = o.lx || 0, lz = o.lz || 0, sun = o.sun || 0, ra = o.ra || 0.4, rd = o.rd || 0.2, top = o.top || 0.98, calm = !!o.calm;
  const nx = -ez, nz = ex;                           // across the way it goes
  const base = top - 0.25, lead = o.lead == null ? 0.2 : o.lead, soft = o.veil == null ? 1 : o.veil;      // the cloud's flat base; how far the rain's foot runs on ahead of it
  const cx = x - lx - ex * lead, cz = z - lz - ez * lead;      // under the middle of the cloud
  // the cloud: a long low shelf of slate, flat and dark underneath, ragged, trailing off behind; only its top catches the sun
  for (let i = 0; i < 5; i++) {
    const q = SHN.haze[i], a = (i / 4 * 2 - 1) * 1.1 - 0.12;
    S.bb(cx + ex * a * ra, y + base + 0.035 + 0.02 * q[0], cz + ez * a * ra, 0.62 + 0.2 * q[1], 0.16 + 0.05 * q[2], MARK.haze, k * 0.82 * (1 - 0.4 * sun), 0, SHC.belly);
  }
  for (let i = 0; i < SHN.lump.length; i++) {
    const q = SHN.lump[i], a = (q[0] * 2 - 1), heap = 1 - a * a, d = (q[1] - 0.5) * 0.16, h = base + 0.05 + q[2] * 0.14 * (0.3 + 0.7 * heap);
    const w = (0.3 + 0.2 * q[3]) * (0.7 + 0.4 * heap), bil = calm ? 0 : 0.012 * Math.sin(t * 0.7 + q[4] * TAU), al = (a * 1.5 - 0.16) * ra + bil;
    const lit = clamp01((h - base - 0.09) / 0.1) * (0.4 + 0.6 * clamp01(0.5 + a * 0.9)) + 0.6 * sun;      // (the sun is ahead of it: the top of its leading end is cream)
    _c.copy(h < base + 0.1 ? SHC.belly : SHC.slate).lerp(q[4] > 0.5 ? SHC.cream : SHC.rose, clamp01(lit) * 0.7);
    S.bb(cx + ex * al + nx * d, y + h + bil * 0.5, cz + ez * al + nz * d, w, w * 0.5, MARK.lump, k * (0.8 - 0.2 * sun) * (0.55 + 0.45 * heap), (q[4] - 0.5) * 0.4, _c);
  }
  // the veil: soft, slanting from under the cloud to where it lands
  const rain = k * (1 - 0.85 * sun);
  for (let i = 0; i < 5; i++) {
    const q = SHN.haze[i + 4], a = (i / 4 * 2 - 1) * 0.86, tx0 = cx + ex * a * ra, tz0 = cz + ez * a * ra, bx0 = x + ex * a * ra, bz0 = z + ez * a * ra;
    S.ax((tx0 + bx0) / 2, y + base * 0.5 + 0.03, (tz0 + bz0) / 2, (bx0 - tx0) * 1.12, -base * 1.2, (bz0 - tz0) * 1.12, (0.54 + 0.16 * q[0]) * Math.min(1, ra / 0.42), MARK.haze, rain * soft * (0.9 + 0.2 * q[1]) * (1 - 0.4 * a * a), q[2] > 0.5 ? SHC.veil : SHC.dark);
  }
  // the streaks in it, falling along the slant
  const n = Math.min(SHN.rain.length, o.n || SHN.rain.length), rate = calm ? 0.9 : 1.75, top0 = base + 0.05;
  for (let i = 0; i < n; i++) {
    const q = SHN.rain[i], a = (q[0] * 2 - 1) * (0.55 + 0.45 * q[3]), d = (q[1] * 2 - 1), p = fr(t * rate * (0.8 + 0.4 * q[2]) + q[4]);
    const tx0 = cx + ex * a * ra + nx * d * 0.06, tz0 = cz + ez * a * ra + nz * d * 0.06, bx0 = x + ex * a * ra + nx * d * rd, bz0 = z + ez * a * ra + nz * d * rd;
    const len = 0.2 + 0.16 * q[3], dx = bx0 - tx0, dz = bz0 - tz0, dl = Math.hypot(dx, top0, dz), f = p * (1 - len / dl) + len / dl * 0.5;
    S.ax(tx0 + dx * f, y + top0 * (1 - f), tz0 + dz * f, dx / dl * len, -top0 / dl * len, dz / dl * len, 0.032 + 0.022 * q[2], MARK.streak, rain * (0.5 + 0.5 * q[3]) * sm(p / 0.06) * (1 - sm((p - 0.84) / 0.16)) * (1 - 0.4 * a * a), q[2] > 0.7 ? SHC.pale : q[2] > 0.36 ? SHC.dark : SHC.deep);
  }
  // where it lands: little crowns of spray, gone as soon as seen
  for (let i = 0; i < SHN.crown.length; i++) {
    const q = SHN.crown[i], c = t * (calm ? 1.3 : 2.6) + q[0] * 5, p = fr(c), s = Math.floor(c), a = fr(Math.sin(s * 12.9898 + i * 78.233) * 43758.5453) * 2 - 1, d = fr(Math.sin(s * 39.3468 + i * 11.135) * 24634.6345) * 2 - 1;
    S.bb(x + ex * a * ra * 0.8 + nx * d * rd, y + 0.012 + 0.02 * p, z + ez * a * ra * 0.8 + nz * d * rd, 0.035 + 0.03 * p, 0.03 + 0.035 * p, MARK.crown, rain * 0.8 * (1 - p) * (1 - 0.5 * a * a), 0, SHC.drop);
  }
}

// ------------------------------------------------------------------ the sea --
// One wave of the two, at a place along the wall, the same on the processor and in the shaders: where its crest stands
// (out from the wall), how high (0..1), how far it has broken (0..1), how far up the sand its wash has run, and its own
// time there (pb: 0 a swell far out, 0.5 breaking, 1 drained away). It does not break all at once along its length.
const WAVE_GLSL = /* glsl */`
uniform float uTime, uSurf;
vec4 wave(float k, float su, out float pb) {
  float ph = uTime / ${WAVE.P.toFixed(3)} + 0.5 * k, cyc = floor(ph), p = ph - cyc, sd = cyc * 1.618 + k * 3.7;
  float nu = 0.5 + 0.3 * sin(su * 2.1 + sd * 2.4) + 0.2 * sin(su * 4.7 - sd * 1.3);
  pb = p + 0.22 * (nu - 0.5);
  float c = mix(${WAVE.c0.toFixed(3)}, ${WAVE.c1.toFixed(3)}, smoothstep(0.0, 0.42, pb)) + 0.13 * smoothstep(0.42, 0.82, pb);
  float h = smoothstep(0.02, 0.36, pb) * (1.0 - 0.68 * smoothstep(0.46, 0.76, pb)) * (1.0 - smoothstep(0.76, 0.93, pb));
  float b = smoothstep(0.37, 0.5, pb);
  float w = clamp((pb - 0.68) / 0.32, 0.0, 1.0);
  float f = ${(SHORE + 0.02).toFixed(3)} + (0.2 + 0.22 * nu) * sin(3.14159 * pow(w, 0.6)) * uSurf;
  return vec4(c, h, b, f);
}`;
const ss = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function waveAt(k, su, time, o) {
  const ph = time / WAVE.P + 0.5 * k, cyc = Math.floor(ph), p = ph - cyc, sd = cyc * 1.618 + k * 3.7;
  const nu = 0.5 + 0.3 * Math.sin(su * 2.1 + sd * 2.4) + 0.2 * Math.sin(su * 4.7 - sd * 1.3), pb = p + 0.22 * (nu - 0.5);
  o.pb = pb; o.p = p; o.c = WAVE.c0 + (WAVE.c1 - WAVE.c0) * ss(0, 0.42, pb) + 0.13 * ss(0.42, 0.82, pb); o.h = ss(0.02, 0.36, pb) * (1 - 0.68 * ss(0.46, 0.76, pb)) * (1 - ss(0.76, 0.93, pb)); o.b = ss(0.37, 0.5, pb);
  return o;
}

// The rocks, as he has them: the dark mass on the left with its spar, the wave-washed boulder in the surf, a low rock on
// the right, a few stones on the sand. [along, out, half sizes (along, up, out), how many dabs, kind (0 dark, 1 the pale boulder, 2 a warm stone)]
const ROCKS = [
  [-1.26, 0.8, 0.3, 0.33, 0.24, 26, 0], [-1.0, 0.63, 0.2, 0.27, 0.17, 18, 0], [-1.44, 0.55, 0.19, 0.21, 0.16, 12, 0],
  [-0.74, 0.86, 0.11, 0.075, 0.08, 6, 0], [-0.7, 0.6, 0.09, 0.08, 0.075, 5, 0], [-0.92, 1.05, 0.1, 0.045, 0.07, 5, 2], [-0.52, 1.02, 0.05, 0.028, 0.04, 3, 2],
  [-0.3, 0.38, 0.13, 0.1, 0.1, 6, 1],
  [1.22, 0.54, 0.2, 0.135, 0.15, 15, 0], [1.02, 0.66, 0.09, 0.06, 0.07, 4, 0], [1.4, 0.72, 0.06, 0.035, 0.05, 3, 2], [-0.2, 1.1, 0.04, 0.022, 0.032, 2, 2],
];
let TOLD = false;

lifeFor(185185, {
  title: /^Coming Squall/,
  word: 'coming',
  stage: { out: 1.3, half: HALF, cam: { dist: 3.1, height: 1.12, side: 0.28, fov: 50, lookU: 0, lookOut: 0.3, lookH: 0.98, floorOut: 1.38 } },
  wake: 2, ret: 2,

  build(L) {
    const P = L.pal, col = (h, a = 0.2) => P.near(h, a);
    this.col = col; this.railH = L.rail - L.y; this.v = new THREE.Vector3(); this.w = new THREE.Vector3(); this.wv = {};
    // a point of the scene: along the wall, up from the floor, out from the canvas plane
    this.X = (u, o) => L.cx + L.tx * u + L.nx * o; this.Z = (u, o) => L.cz + L.tz * u + L.nz * o;
    this.buildGround(L, col);
    const S = this.cards = squallCards(LOW ? 320 : 420); L.add(S.mesh);
    this.buildScene(L, col);
    this.bands = [this.makeScore(L, true), this.makeScore(L, false)];
    const V = L.voice(); this.surf = V.loop({ lp: 620, hp: 70 }); this.hiss = V.loop({ lp: 5200, hp: 1500 }); this.rainS = V.loop({ lp: 7400, hp: 2600 }); this.windS = V.loop({ lp: 460, hp: 110 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the ground: sea, waves, wash, sand
  buildGround(L, col) {
    const pos = [], kind = [], us = [];
    const F = (u, o) => L.floor(u, o, new THREE.Vector3());
    // (the flat part: a strip of columns cut near the beach's own outline, so few pixels are shaded for nothing)
    const NQ = 14, lim = u => 1.43 - 0.5 * Math.pow(Math.min(1, Math.abs(u + 0.03) / HALF), 2.6);
    for (let i = 0; i < NQ; i++) {
      const u0 = -HALF - 0.12 + (2 * HALF + 0.2) * i / NQ, u1 = -HALF - 0.12 + (2 * HALF + 0.2) * (i + 1) / NQ, o = Math.max(lim(u0), lim(u1));
      for (const p of [F(u0, -L.wall), F(u1, -L.wall), F(u1, o), F(u0, -L.wall), F(u1, o), F(u0, o)]) { pos.push(p.x, p.y + 0.015, p.z); kind.push(0); us.push(0, 0); }
    }
    // the two waves: a strip each, bent into a wave by the vertex shader (along the wall; across it, back to front)
    const NU = LOW ? 40 : 64, NS = 10;
    for (let k = 0; k < 2; k++) for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) {
      const u0 = -HALF + 2 * HALF * i / NU, u1 = -HALF + 2 * HALF * (i + 1) / NU, s0 = j / NS, s1 = (j + 1) / NS;
      for (const [u, s] of [[u0, s0], [u1, s0], [u1, s1], [u0, s0], [u1, s1], [u0, s1]]) { pos.push(L.cx, L.y, L.cz); kind.push(1 + k); us.push(u, s); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1)); g.setAttribute('aUS', new THREE.Float32BufferAttribute(us, 2));
    // his sand, in short level strokes; and the grain of the water (grey: the shader gives it its colours)
    const tSand = strokes({ size: 256, seed: 185185, n: 2300, len: [8, 24], width: [3, 7], bend: 0.3, lift: 0.14, base: col('#b08c62', 0.2).getStyle(),
      colors: [['#b59064', 4], ['#c7a473', 3], ['#a8845a', 3], ['#d1b185', 2], ['#9a7a58', 2], ['#bd9a78', 1.5], ['#8f7256', 1]].map(([c, w]) => [col(c, 0.2).getStyle(), w]), angle: (x, y, r) => (r() - 0.5) * 0.5 });
    const tSea = strokes({ size: 256, seed: 1835, n: 1500, len: [22, 80], width: [3, 9], bend: 0.18, lift: 0.22, base: '#808080',
      colors: [['#5c5c5c', 3], ['#777777', 4], ['#8e8e8e', 3], ['#a8a8a8', 2], ['#c4c4c4', 1]], angle: (x, y, r) => (r() - 0.5) * 0.24 });
    const u = this.gu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
      uTime: { value: 0 }, uSurf: { value: 0 }, uSpread: { value: 0 }, uLight: { value: 0 }, uCalm: { value: 0 },
      uRain: { value: new THREE.Vector4(0, 0, 0.4, 0) }, uShade: { value: new THREE.Vector4(0, 0, 0.8, 0) }, uTrail: { value: new THREE.Vector4(9, VEIL.v, 0, VEIL.P) }, uWet: { value: 0 },
      tSand: { value: tSand }, tSea: { value: tSea },
      cLit: { value: col('#e6c896', 0.12) }, cDry: { value: col('#93745a', 0.2) }, cPebA: { value: col('#6a4a36', 0.2) }, cPebB: { value: col('#a47a5c', 0.2) }, cSheen: { value: col('#fff0c8', 0.05) },
      cSeaFar: { value: col('#6c6366', 0.2) }, cSeaMid: { value: col('#4f4534', 0.2) }, cSeaNear: { value: col('#84745a', 0.2) }, cWash: { value: col('#a99878', 0.2) }, cFoam: { value: col('#e6dcc8', 0.08) }, cFoamSh: { value: col('#9c8c72', 0.2) },
      cFace: { value: col('#33291a', 0.2) }, cGreen: { value: col('#6f7850', 0.1) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false, side: THREE.DoubleSide });
    const DECL = 'uniform vec3 uO; uniform vec4 uAx; varying float vKind; varying vec2 vUS; varying vec4 vW; varying vec4 vPS;\nfloat sq(float x) { return x * x; }\n' + WAVE_GLSL;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; attribute vec2 aUS;\n' + DECL)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vKind = aKind; vUS = aUS; vW = vec4(0.0); vPS = vec4(0.0);
  if (aKind > 0.5) {
    // a wave: a swell far out, gathering as it comes in; it steepens and leans, its crest moves forward over its face
    float pb; vec4 w = wave(aKind - 1.0, aUS.x, pb); vW = w;
    float s = aUS.y, lean = smoothstep(0.14, 0.42, pb) * (1.0 - smoothstep(0.5, 0.64, pb));
    float pw = 1.0 + 1.9 * lean, pk = pow(0.5, 1.0 / pw), sh = sin(3.14159 * pow(s, pw));
    sh = mix(sh, sh * sh, 0.35 * (1.0 - lean));
    float ends = 1.0 - smoothstep(${(HALF - 0.5).toFixed(2)}, ${(HALF - 0.1).toFixed(2)}, abs(aUS.x + 0.03));
    ends *= 0.72 + 0.28 * sin(aUS.x * 6.3 + aKind * 2.0 + floor(uTime / ${WAVE.P.toFixed(3)} + 0.5 * (aKind - 1.0)) * 1.9) + 0.1 * sin(aUS.x * 17.0 + aKind);
    float y = ${WAVE.H.toFixed(3)} * w.y * sh * ends * uSurf;
    float o = max(0.004, w.x - 0.24 + 0.31 * s + lean * 0.07 * sh * sh);
    transformed = uO + vec3(uAx.x, 0.0, uAx.y) * aUS.x + vec3(uAx.z, 0.0, uAx.w) * o; transformed.y += 0.019 + y;
    vPS = vec4(pb, sh * w.y * ends * uSurf, (s - pk) / (s > pk ? 1.0 - pk : pk), sh);
  }`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
${DECL}
uniform vec4 uRain, uShade, uTrail; uniform float uSpread, uLight, uCalm, uWet;
uniform sampler2D tSand, tSea; uniform vec3 cLit, cDry, cPebA, cPebB, cSheen, cSeaFar, cSeaMid, cSeaNear, cWash, cFoam, cFoamSh, cFace, cGreen;
uniform sampler2D tRefl; uniform mat4 reflMatrix; uniform float reflOn; uniform float reflY;
vec3 fCol; float fA;
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float shadeAt(float su, float so) { return uShade.w * exp(-sq((su - uShade.x) / uShade.z) - sq((so - uShade.y) / (uShade.z * 0.7))); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
if (vKind > 0.5) {
  // a wave: slate on its back, where it holds the sky; his green where the light comes through under the crest, dark
  // olive down in its face; white feathering along the crest as it steepens, and white pouring down the face where it
  // has broken, a stretch at a time
  float b = vW.z, pb = vPS.x, hh = vPS.y, fc = vPS.z, sh = vPS.w;
  vec4 tw = texture2D(tSea, vec2(vUS.x / 0.7, vUS.y * 0.7 + 0.2 * vKind)), tf = texture2D(tSea, vec2(vUS.y * 0.5 + 0.13, vUS.x / 0.26));
  float front = clamp(fc, 0.0, 1.0), behind = clamp(-fc, 0.0, 1.0), steep = smoothstep(0.14, 0.4, pb);
  vec3 face = mix(cFace, cGreen, exp(-front * 3.6) * (0.55 + 0.45 * tf.r));
  vec3 c = mix(mix(cGreen * 0.8, cSeaFar, smoothstep(0.0, 0.7, behind)), face, step(0.0, fc));
  c = mix(cSeaMid, c, 0.3 + 0.7 * steep);
  c *= 0.72 + 0.4 * tw.r;
  // (white: feathering along the crest; pouring down the face from the crest as it breaks; then all of it, rolling in)
  float crest = (1.0 - smoothstep(0.03, 0.3, abs(fc - 0.03))) * smoothstep(0.2, 0.38, pb) * step(0.5 - 0.22 * steep, tw.a * 0.6 + tf.a * 0.4);
  float pour = b * (1.0 - smoothstep(b * 1.3 - 0.3, b * 1.3, front + (tf.a - 0.6) * 0.35)) * step(-0.2, fc);
  float foam = max(max(crest, pour), smoothstep(0.5, 0.6, pb));
  vec3 cf = mix(cFoamSh, cFoam, smoothstep(0.2, 0.75, tf.r * 0.45 + sh * 0.7 - front * 0.3));
  c = mix(c, cf, clamp(foam, 0.0, 1.0));
  c = mix(c, c * vec3(0.5, 0.49, 0.57), shadeAt(su, so));
  fCol = c; fA = smoothstep(0.0, 0.16, hh * 1.7 + (tw.a - 0.6) * 0.08);
} else {
  vec2 st = vec2(su, so);
  vec4 ts = texture2D(tSand, st / 0.62), tw = texture2D(tSea, vec2(su / 0.9, so / 0.42));
  // the beach's edge: ragged, in lobes, and broken stroke by stroke
  float lobes = 0.09 * sin(su * 2.3 + 0.6) + 0.055 * sin(su * 5.9 + 2.0) + 0.035 * sin(su * 12.0 + 1.0);
  float ax = abs(su + 0.03) / ${HALF.toFixed(2)};
  float E = (1.13 - 0.5 * pow(ax, 2.6) + lobes) * uSpread;
  float inside = min(E - so, (1.0 - ax) * 1.5 * uSpread + 0.01) + (ts.a - 0.64) * 0.26;
  fA = smoothstep(0.0, 0.05, inside);
  if (fA > 0.02) {
  // the water's edge: where it lies when it is still, and how far each wave's wash has run up
  float p0, p1; vec4 w0 = wave(0.0, su, p0), w1 = wave(1.0, su, p1);
  float shore = ${SHORE.toFixed(3)} + 0.02 * sin(su * 2.3 + 1.0);
  float r0 = step(0.68, p0) * w0.w, r1 = step(0.68, p1) * w1.w, run = max(r0, r1), edge = max(shore, run);
  float thin = r0 > r1 ? smoothstep(0.8, 1.05, p0) : smoothstep(0.8, 1.05, p1);      // (the wash draining: it thins)
  float water = 1.0 - smoothstep(edge - 0.014, edge + 0.004, so + (tw.a - 0.6) * 0.035);
  float deep = 1.0 - smoothstep(shore - 0.1, shore + 0.01, so);
  // ---- the sand: his ochres, gold where it holds the light, drier and pinker at its edge, his pebbles and the cart's ruts
  vec3 sd = ts.rgb;
  float Lg = exp(-sq((su - 0.1) / 0.92) - sq((so - 0.86) / 0.3)) * uLight;
  sd *= mix(0.5, 1.02, Lg); sd = mix(sd, cLit, Lg * 0.34);
  float rim = smoothstep(E - 0.4, E - 0.02, so);
  sd = mix(sd, cDry * (0.62 + 0.5 * ts.g), rim * 0.55);
  vec4 tp = texture2D(tSand, st / 0.2 + 0.37);
  float peb = step(0.9, tp.a) * smoothstep(0.58, 0.95, so + 0.3 * rim);
  sd = mix(sd, mix(cPebA, cPebB, step(0.5, fract(tp.a * 37.0))) * (0.7 + 0.5 * tp.g), peb * 0.85);
  float rd = length(st - vec2(-0.75, 2.12)) + 0.008 * sin(su * 11.0), rut = 0.0;
  rut += smoothstep(0.012, 0.004, abs(rd - 1.4)) + smoothstep(0.012, 0.004, abs(rd - 1.47)) + 0.7 * smoothstep(0.01, 0.003, abs(rd - 1.61));
  rut *= smoothstep(0.64, 0.74, so) * smoothstep(-0.75, -0.5, su) * step(0.42, ts.a);
  sd = mix(sd, sd * vec3(0.55, 0.5, 0.44), clamp(rut, 0.0, 1.0) * 0.8);
  // wet: where the waves keep it wet, and where the shower has just been (it dries behind it)
  float wetS = 1.0 - smoothstep(shore + 0.06, shore + 0.34 + lobes, so);
  float age = (su - uTrail.x) / uTrail.y; if (age < 0.0) age = uTrail.z > 0.5 ? age + uTrail.w : 99.0;
  float bump = exp(-sq((su + 0.1) / 0.75));
  float band = 1.0 - smoothstep(0.16, 0.34, abs(so - (${FOOT0.toFixed(2)} + ${FOOT1.toFixed(2)} * bump)) + (ts.a - 0.6) * 0.1);
  float wetR = band * (1.0 - smoothstep(2.4, 6.6, age)) * uWet;
  float wet = max(wetS * 0.9, wetR), shd = shadeAt(su, so);
  sd = mix(sd, sd * vec3(0.6, 0.54, 0.5), wet * 0.75);
  vec4 rp = reflMatrix * vec4(lifeP, 1.0); vec3 refl = min(texture2D(tRefl, rp.xy / rp.w).rgb, vec3(1.6));
  float ron = reflOn * (1.0 - step(0.08, abs(lifeP.y - reflY)));
  sd = mix(sd, sd * 0.72 + refl * 0.5, wet * 0.36 * ron);
  // (the light it holds: wet sand with the sun on it shines)
  sd += cSheen * wet * (1.0 - shd) * uLight * (0.06 + 0.3 * smoothstep(0.45, 0.9, ts.a)) * (0.3 + 0.7 * Lg);
  sd = mix(sd, sd * 0.55 + cSheen * (0.3 + 0.5 * smoothstep(0.42, 0.85, ts.a)), wetR * (1.0 - smoothstep(0.1, 0.5, shd)) * uLight * 0.52);
  // ---- the sea: slate far out, olive, milky where it shoals; churned white behind a broken wave; and the wash
  vec3 cs = mix(mix(cSeaNear, cSeaMid, smoothstep(shore, shore - 0.16, so)), cSeaFar, smoothstep(0.24, 0.02, so)) * (0.74 + 0.5 * tw.r);
  float churn = max(w0.z * smoothstep(w0.x - 0.26, w0.x - 0.1, so) * (1.0 - smoothstep(w0.x, w0.x + 0.06, so)) * (1.0 - smoothstep(0.7, 0.95, p0)), w1.z * smoothstep(w1.x - 0.26, w1.x - 0.1, so) * (1.0 - smoothstep(w1.x, w1.x + 0.06, so)) * (1.0 - smoothstep(0.7, 0.95, p1)));
  float lace = smoothstep(0.46, 0.66, texture2D(tSea, vec2(su / 0.6 + 0.3, (so - 0.5 * run) / 0.22)).r);
  cs = mix(cs, cFoam * 0.9, smoothstep(0.8, 0.9, tw.a) * 0.3);      // (old foam, in streaks along the water)
  cs = mix(cs, mix(cFoamSh, cFoam, tw.r), churn * (0.2 + 0.8 * lace) * 0.8);
  float lip = smoothstep(0.022, 0.0, edge - so) * step(shore + 0.012, run);
  vec3 film = mix(cWash, cFoam, max(lace * 0.8, lip));
  vec3 c = mix(sd, cs, deep);
  c = mix(c, film, water * (1.0 - deep) * mix(0.3 + 0.6 * max(lace, lip), 0.12 + 0.5 * lip, thin));
  // ---- the shower: its drops, each a dark spot and a ring going out; and its shadow over everything
  float fp = uRain.w * exp(-sq((su - uRain.x) / uRain.z) - sq((so - uRain.y) / (uRain.z * 0.62)));
  if (fp > 0.01) {
    vec2 gq = st / 0.05, id = floor(gq); float h1 = h21(id), h2 = h21(id + 7.3);
    float ph = fract(uTime * mix(1.0, 0.45, uCalm) * (1.1 + h2) + h1 * 5.0), r = length(fract(gq) - 0.5 + (vec2(h1, h2) - 0.5) * 0.5);
    float spot = smoothstep(0.22, 0.07, r) * (1.0 - smoothstep(0.1, 0.75, ph)), ring = smoothstep(0.06, 0.0, abs(r - ph * 0.44)) * (1.0 - ph) * (1.0 - uCalm);
    c = mix(c, c * 0.5, spot * fp * (1.0 - deep * 0.5)); c += cFoam * ring * fp * 0.35;
  }
  c = mix(c, c * vec3(0.38, 0.37, 0.44), shd);
  fCol = c;
  }
}
if (fA < 0.02) discard;`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'squall-ground';
    this.ground = new THREE.Mesh(g, m); this.ground.renderOrder = 5;
    L.add(this.ground);
    Object.assign(u, L.mirrored(this.ground));
  },

  // ---------------------------------------------------------------- the rocks' dabs, the gulls' ways, the spray's numbers
  buildScene(L, col) {
    const R = () => L.rand();
    const lit = [col('#463a2a'), col('#4e402d'), col('#3f3325')], mid = [col('#32271a'), col('#372a1b'), col('#2c2215')], dark = [col('#21170c'), col('#261a0e')], warm = [col('#3a2618'), col('#40291a')];
    const pale = [col('#917a68'), col('#a8927e'), col('#6e5a4c')], stone = [col('#5e4334'), col('#57493e'), col('#6c5546')];
    this.core = dark[0].clone().multiplyScalar(0.9); this.coreP = pale[2].clone().multiplyScalar(0.8);
    // each rock: where it is and how soon the beach reaches it; a dark core; and its planes, on its upper side, lit from the
    // left and above (the boulder in the surf and the stones on the sand are rounder: dabs)
    this.rocks = ROCKS.map(([u, o, ra, rh, rd, n, kind]) => {
      const dabs = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - 1.2 * (i + 0.5) / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + R() * 0.6, nx = Math.cos(a) * q, nz = Math.sin(a) * q;
        const sun = clamp01(0.5 * y - 0.42 * nx + 0.16 * nz + 0.22 + (R() - 0.5) * 0.24);
        const c = kind === 1 ? pale[sun > 0.62 ? 1 : sun > 0.32 ? 0 : 2] : kind === 2 ? stone[i % 3] : sun > 0.78 ? lit[i % 3] : sun > 0.44 ? (nz > 0.3 && y < 0.35 ? warm[i % 2] : mid[i % 3]) : dark[i % 2];
        const big = (ra + rh + rd) / 3 * (kind === 0 ? 0.86 + 0.4 * R() : 0.7 + 0.3 * R());
        const in_ = kind === 1 ? 0.42 : 0.82;
        dabs.push({ x: nx * ra * in_, y: rh * (0.5 + (kind === 1 ? 0.5 : 0.86) * y), z: nz * rd * in_, s: kind === 1 ? big * 1.5 : big, spin: kind === 0 ? R() * TAU : (R() - 0.5) * 0.7, c: c.clone().multiplyScalar(0.94 + 0.14 * R()), m: kind === 0 ? MARK.facet : MARK.dab });
      }
      return { u, o, ra, rh, rd, dabs, kind, d: o + 0.25 * Math.abs(u) };
    });
    this.sparC = [col('#3e2f1e'), col('#c98a45', 0.12), col('#5a4630')];
    this.white = col('#f6f1e6', 0.04); this.sail = col('#ecd6b6', 0.1); this.foamC = col('#f4eddd', 0.06);
    // the gulls: one long ragged line, round a loop: along the surf to the left, out over the sand and back
    const h = this.railH, pts = [[1.72, 0.44, 0.3], [0.8, 0.33, 0.27], [-0.2, 0.36, 0.3], [-0.95, 0.6, 0.42], [-1.5, 0.82, 0.8], [-1.05, 0.7, 1.18], [0.0, 0.42, 1.24], [0.95, 0.5, 1.12], [1.62, 0.56, 0.72]];
    this.loop = flight(pts.map(([u, hh, o]) => new THREE.Vector3(this.X(u, o), L.y + hh, this.Z(u, o))), { closed: true });
    this.gulls = Array.from({ length: N_GULL }, (_, i) => ({ lag: i * 0.2 + R() * 0.13, side: (R() - 0.5) * 0.13, up: (R() - 0.5) * 0.11, ph: R() * TAU, rate: 0.9 + 0.25 * R(), s: 0.88 + 0.24 * R(), home: (i / (N_GULL - 1) - 0.5) * 0.5, p: new THREE.Vector3(), d: new THREE.Vector3(), b: new THREE.Vector3(), a: 0 }));
    this.spray = Array.from({ length: N_SPRAY * 2 }, (_, i) => ({ k: i % 2, u: -HALF * 0.8 + 1.6 * HALF * (Math.floor(i / 2) + R()) / N_SPRAY, a: R(), b: R(), c: R() }));
  },

  makeScore(L, rain) {
    const s = score(L);
    // the gulls: a herring gull's long call, falling, and again
    const cry = (t, f = 1) => { s.note(t, 1650 * f, 0.16, { type: 'sine', vol: 0.012, to: 1180 * f, attack: 0.02 }); s.note(t + 0.2, 1560 * f, 0.3, { type: 'sine', vol: 0.014, to: 980 * f, attack: 0.02 }); };
    cry(T_GULL + 0.35); cry(T_GULL + 1.25, 1.07); cry(T_GULL + 2.6, 0.95);
    s.loop(7.3, 5.7, [{ t: 0, f: 1600, d: 0.18, type: 'sine', vol: 0.009, to: 1150, attack: 0.02 }, { t: 0.22, f: 1500, d: 0.3, type: 'sine', vol: 0.011, to: 960, attack: 0.02 }]);
    // the first drops on the sand, before the veil
    if (rain) [0, 0.33, 0.52, 0.8, 0.93, 1.1, 1.22, 1.37].forEach((d, i) => s.hit(VEIL.t0 + 2.2 + d, { d: 0.035, vol: 0.012 + 0.002 * i, lp: 5200, hp: 1800 }));
    return s.done();
  },

  hideAll() {
    this.cards.mesh.count = 0; this.cards.mesh.visible = false;
    const u = this.gu; u.uSpread.value = 0; u.uSurf.value = 0; u.uLight.value = 0; u.uRain.value.w = 0; u.uShade.value.w = 0; u.uWet.value = 0;
    this.ground.material.visible = false;
  },
  quietAll() { for (const l of [this.surf, this.hiss, this.rainS, this.windS]) l.set(0); },
  start(L, resumed) { if (!resumed) this.hideAll(); for (const b of this.bands) b.from(L.t); this.ground.material.visible = true; },
  back(L) { this.bT = L.t; },
  end(L) { this.hideAll(); this.quietAll(); },
  reset(L) { this.hideAll(); this.quietAll(); },

  // The shower at show-time t: where its rain lands (u, out), how much of it there is (k), which one it is (cyc).
  veilAt(t, o) {
    const q = t - VEIL.t0; o.k = 0; o.cyc = 0; o.u = VEIL.u0; o.out = footOut(VEIL.u0); if (q < 0) return o;
    const cyc = Math.floor(q / VEIL.P), tau = q - cyc * VEIL.P;
    o.cyc = cyc; o.u = VEIL.u0 - VEIL.v * tau; o.out = footOut(o.u);
    // (far off and pale at first; thinning away as it goes off to the left)
    o.k = Math.pow(sm(tau / 2.3), 1.4) * (1 - sm((tau - 6.6) / 1.4));
    return o;
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return', ret = L.ret;
    const t = showing ? L.t : (this.bT || 0) + ret * 2, gu = this.gu, cam = L.k.G.camera, S = this.cards, calm = L.calm, X = this.X, Z = this.Z, y0 = L.y;
    const away = typeof L.after === 'function';      // (its shower is out in the rooms: src/escape/shower.js)
    // ---- the beach: out from the wall; back to it
    const spread = showing ? ease.out(ramp(t, 0.05, 1.9)) : 1 - ease.inOut(ramp(ret, 0.25, 1.0)), gone = back ? ease.inOut(ramp(ret, 0.0, 0.6)) : 0;
    gu.uTime.value = t; gu.uSpread.value = spread; gu.uCalm.value = calm ? 1 : 0;
    gu.uSurf.value = showing ? sm(ramp(t, 0.5, 1.9)) : 1 - gone;
    // ---- the shower
    const V = this.veilAt(t, this.wv), vk = away ? 0 : V.k * (1 - gone) * sm(ramp(spread, 0.6, 1));
    gu.uLight.value = (showing ? sm(ramp(t, 0.2, 1.8)) : 1 - gone) * (1 + 0.14 * vk);      // (what light is left seems the brighter for the shadow coming)
    gu.uRain.value.set(V.u, V.out, 0.4, vk); gu.uShade.value.set(V.u - 0.16, V.out + 0.08, 0.86, vk * 0.8);
    gu.uTrail.value.set(V.u, VEIL.v, V.cyc > 0 ? 1 : 0, VEIL.P); gu.uWet.value = away ? 0 : (t > VEIL.t0 ? 1 - gone : 0);
    S.begin();
    if (vk > 0.004) showerCards(S, { x: X(V.u, V.out), y: y0, z: Z(V.u, V.out), ex: -L.tx, ez: -L.tz, lx: L.nx * (V.out - cloudOut(V.u)), lz: L.nz * (V.out - cloudOut(V.u)), t, k: vk, sun: 0, ra: 0.42, rd: 0.19, top: 0.98, calm, n: LOW ? 56 : 96 });
    // ---- the rocks, up out of the sand as it reaches them; the spar on the left-hand rock, and the timber
    const reach = spread * 1.5;
    for (const r of this.rocks) {
      const k = ease.outBack(clamp01((reach - r.d) / 0.34)); if (k <= 0.01) continue;
      const bx = X(r.u, r.o), bz = Z(r.u, r.o), by = y0 - r.rh * 0.9 * (1 - k), a = Math.min(1, k * 1.5);
      S.bb(bx, by + r.rh * 0.5, bz, r.ra * 2.0, r.rh * 1.6, r.kind === 0 ? MARK.facet : MARK.dab, a, r.kind === 0 ? 0.3 : 0, r.kind === 1 ? this.coreP : this.core);
      if (r.kind === 0 && r.ra > 0.15) { S.bb(bx - L.tx * r.ra * 0.3 - L.nx * 0.02, by + r.rh * 0.72, bz - L.tz * r.ra * 0.3 - L.nz * 0.02, r.ra * 1.5, r.rh * 1.25, MARK.facet, a, 2.2, this.core); S.bb(bx + L.tx * r.ra * 0.32 + L.nx * 0.02, by + r.rh * 0.42, bz + L.tz * r.ra * 0.32 + L.nz * 0.02, r.ra * 1.5, r.rh * 1.1, MARK.facet, a, 4.1, this.core); }
      for (const d of r.dabs) S.bb(bx + L.tx * d.x + L.nx * d.z, by + d.y, bz + L.tz * d.x + L.nz * d.z, d.s * 1.35, d.s * 1.05, d.m, a, d.spin, d.c);
    }
    {
      const r = this.rocks[1], k = ease.outBack(clamp01((reach - r.d - 0.1) / 0.4));
      if (k > 0.01) {
        // (a spar: one stroke, leaning, its top catching the light as his does)
        const u0 = -0.99, o0 = 0.61, h0 = 0.4 * k, u1 = -1.1, h1 = 0.4 * k + 0.52 * k, o1 = 0.58, a = Math.min(1, k * 1.4);
        S.ax(X((u0 + u1) / 2, (o0 + o1) / 2), y0 + (h0 + h1) / 2, Z((u0 + u1) / 2, (o0 + o1) / 2), X(u1, o1) - X(u0, o0), h1 - h0, Z(u1, o1) - Z(u0, o0), 0.05, MARK.stroke, a, this.sparC[0]);
        const f = 0.8, uu = u0 + (u1 - u0) * f, hh = h0 + (h1 - h0) * f, oo = o0 + (o1 - o0) * f + 0.012;
        S.ax(X(uu, oo), y0 + hh, Z(uu, oo), (X(u1, o1) - X(u0, o0)) * 0.38, (h1 - h0) * 0.38, (Z(u1, o1) - Z(u0, o0)) * 0.38, 0.034, MARK.stroke, a, this.sparC[1]);
        // (the timber: one more stroke, lying on the sand by the rocks)
        const tu0 = -0.56, to0 = 0.72, tu1 = -0.16, to1 = 0.9;
        S.ax(X((tu0 + tu1) / 2, (to0 + to1) / 2), y0 + 0.03 * k, Z((tu0 + tu1) / 2, (to0 + to1) / 2), X(tu1, to1) - X(tu0, to0), -0.02 * k, Z(tu1, to1) - Z(tu0, to0), 0.05, MARK.stroke, a, this.sparC[2]);
      }
    }
    // ---- the boat, far out, standing along the horizon ahead of the weather
    {
      const bu = Math.max(-1.02, 0.42 - 0.07 * t), a = sm(ramp(t, 0.9, 1.9)) * (1 - gone) * (1 - sm(ramp(-bu, 0.82, 1.0))) * sm(ramp(spread, 0.5, 0.9));
      if (a > 0.01) { const rock = calm ? 0 : 0.05 * Math.sin(t * 1.3), bw = 0.2, bh = 0.2; S.quad(X(bu, 0.05), y0 + 0.105 + (calm ? 0 : 0.006 * Math.sin(t * 1.9)), Z(bu, 0.05), L.tx * bw, -rock * bw, L.tz * bw, L.tx * rock * bh, bh, L.tz * rock * bh, MARK.boat, a, this.sail); }
    }
    // ---- the gulls
    this.stepGulls(L, t, showing, back, ret, S, calm);
    // ---- spray, torn off each wave where it is breaking, and blown along
    const wv = this.wave || (this.wave = {}), surf = gu.uSurf.value; let crash = 0, swell = 0;
    for (const q of this.spray) {
      waveAt(q.k, q.u, t, wv); const tau = (wv.pb - 0.36) * WAVE.P; if (tau < 0 || tau > 0.75 || surf < 0.3) continue;
      const tt = tau * (0.75 + 0.5 * q.a), hh = 0.019 + WAVE.H * (0.9 - 0.4 * tt) + (0.35 + 0.5 * q.b) * tt - 2.6 * tt * tt; if (hh < 0.02) continue;
      const uu = q.u - (0.16 + 0.3 * q.c) * tt, oo = wv.c + 0.03 + 0.1 * tt, sz = 0.014 + 0.026 * q.b + 0.04 * tt;      // (specks, a little larger as they thin)
      S.bb(X(uu, oo), y0 + hh, Z(uu, oo), sz * 1.3, sz, MARK.dot, 0.8 * surf * (1 - tt / 0.75) * sm(tt / 0.08), q.a * TAU, this.foamC);
    }
    for (let k = 0; k < 2; k++) { const p = fr(t / WAVE.P + 0.5 * k); crash = Math.max(crash, Math.exp(-(((p - 0.47) / 0.1) ** 2))); swell = Math.max(swell, Math.exp(-(((p - 0.34) / 0.2) ** 2))); }
    S.flush(cam);
    // ---- words, and sound
    if (showing && !away && !TOLD && !L.quiet && t > 2.4) { TOLD = true; L.k.say('The rain is coming.', 4); }
    if (showing) { this.bands[away ? 1 : 0].play(t); this.bands[away ? 0 : 1].from(t + 0.3); }
    if (L.quiet) { this.quietAll(); return; }
    const near = Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 12), mid = Math.exp(-((V.u / 1.3) ** 2));
    this.surf.set((0.012 + 0.016 * swell + 0.02 * crash * (calm ? 0.6 : 1)) * surf * near); this.hiss.set((0.004 + 0.014 * crash) * surf * near);
    this.rainS.set(0.03 * vk * (0.25 + 0.75 * mid) * near); this.windS.set((0.006 + 0.016 * vk) * surf * near);
  },

  // The gulls: each along the loop behind the first, a little to one side and above or below; a few beats and a glide.
  stepGulls(L, t, showing, back, ret, S, calm) {
    const len = this.loop.length, sp = 0.92, y0 = L.y;
    for (const g of this.gulls) {
      const tg = t - T_GULL - g.lag; if (tg < 0) continue;
      const s = tg * sp / len; this.loop.at(s, g.p); this.loop.dir(s, g.d);
      let hx = g.d.x, hz = g.d.z; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
      const bank = this.loop.bank(s) * 0.5, wob = calm ? 0 : 0.02 * Math.sin(t * 1.7 + g.ph);
      let px = g.p.x - hz * g.side, py = g.p.y + g.up + wob, pz = g.p.z + hx * g.side, a = sm(tg / 0.45), sc = g.s * (0.55 + 0.45 * sm(tg / 0.7));
      if (back) {
        // home: up to the underside of the frame, small, and gone under it
        const k = ease.inOut(ramp(ret, 0.02 + 0.2 * (g.lag / 3), 0.86)), tx = this.X(g.home, 0.05), tz = this.Z(g.home, 0.05), ty = y0 + this.railH - 0.07;
        hx += (tx - px) * k * 2; hz += (tz - pz) * k * 2; const l2 = Math.hypot(hx, hz) || 1; hx /= l2; hz /= l2;
        px += (tx - px) * k; pz += (tz - pz) * k; py += (ty - py) * k * k; sc *= 1 - 0.55 * k; a *= 1 - sm((k - 0.72) / 0.28);
      }
      if (a <= 0.01) continue;
      // wings: three beats and a glide; the hand follows the arm
      const beat = t * 3.1 * TAU * g.rate + g.ph, cyc = fr(t * 0.23 * g.rate + g.ph), fl = calm ? 0.35 : 1 - sm((cyc - 0.56) / 0.12) * (1 - sm((cyc - 0.9) / 0.1));
      const ai = 0.16 + 0.52 * fl * Math.sin(beat), ao = (0.16 - 0.3) * (1 - fl) + fl * (ai - 0.2 + 0.5 * Math.sin(beat - 1.1));
      const sx = -hz, sz = hx;                        // to its right
      S.ax(px, py, pz, hx * 0.14 * sc, 0.012 * sc, hz * 0.14 * sc, 0.06 * sc, MARK.body, a, this.white);
      for (const side of [-1, 1]) {
        const ci = Math.cos(ai + side * bank), si = Math.sin(ai + side * bank), co = Math.cos(ao + side * bank), so = Math.sin(ao + side * bank), Li = 0.062 * sc, Lo = 0.078 * sc;
        const ix = sx * side * ci * Li, iy = si * Li, iz = sz * side * ci * Li, rx = px + sx * side * 0.008 * sc + hx * 0.012 * sc, rz = pz + sz * side * 0.008 * sc + hz * 0.012 * sc;
        S.quad(rx + ix / 2, py + 0.004 + iy / 2, rz + iz / 2, ix, iy, iz, hx * 0.058 * sc, 0, hz * 0.058 * sc, MARK.wingIn, a, this.white);
        const ox = (sx * side * co - hx * 0.28) * Lo, oy = so * Lo, oz = (sz * side * co - hz * 0.28) * Lo;
        S.quad(rx + ix + ox / 2, py + 0.004 + iy + oy / 2, rz + iz + oz / 2, ox, oy, oz, hx * 0.05 * sc, 0, hz * 0.05 * sc, MARK.wingOut, a, this.white);
      }
    }
  },
});
