// Thomas Doughty, Coming Squall (Nahant Beach with a Summer Shower) (1835), Gallery 10. The word: coming.
//
// A wide beach under a sky split in two: bright on the left and overhead, where cream heaps of cloud stand up in a pale
// opening, and slate on the right, where a long, low bank of cloud lies along the sea. Under that bank, far out, the
// rain is falling: a long grey curtain hanging from the bank's flat base down to the water, slanting, the headland of
// Nahant gone behind it. Nearer, one glassy green breaker curls over and bursts white; a boat under two cream
// sails runs along the horizon; gulls go low over the surf, flecks; dark rounded rocks hold the left side and a low
// rock in the surf the right; and across the middle of the sand the light still falls, gold, raking in under the
// cloud, with the wet sand at the water's edge holding the sky. The museum says he caught "changing atmospheric
// conditions and their effect on the surroundings without any hint of a narrative". Nothing has happened yet: the
// title's first word is the whole picture. It is the minute before the rain, and the rain is still far out.
//
// So what comes out is that minute. Look at it and his beach lies down on the floor under the picture, as he composed
// it, from where he stood: the sea along the foot of the wall, the breaker, the wet sand, the lit sand, the dark front
// of the beach with its pebbles and cart ruts; the rocks rise out of the sand, the tall heap holding the left, his dark
// boulder out in the breaker. And on the wall under the frame his sky comes up, the far side of his sea, split on his
// diagonal: slate above on the left, the great cumulus mass rising cream out of the middle, the slate bank low on the
// right, the far shore at the horizon. His light lies across the middle of the sand from the start. The event is the
// squall. Far off at the right, under the bank, the curtain of rain begins: darker than the air behind it, in
// slanting streaks, in sheets with gaps between; it spreads along the horizon, the far shore goes behind it, the air
// to its left still lit; and it comes nearer: its foot steps off the horizon onto the sea and comes across the water,
// darkening it and pocking it, as far as the breaker line. The gulls come in low over the surf ahead of it. As it
// comes, the sun strengthens in a gap under the left end of the bank and its light rakes in from the left across the
// beach, long shadows thrown from the rocks, the wet sand flaring, the sun's path glinting down it, the rocks' lit
// sides warming; and the big breaker curls over, lit through green where it is thin, and bursts white against the
// slate of the rain just behind it. The rain stops at the surf: it is coming, not come. While you keep looking it hangs there, the waves go on breaking, the gulls go round;
// it moves off along the coast, and another comes. When you stop, the rain thins, the gulls fly off into his sky on
// the wall, the sky fades, and the beach draws back to the wall.
//
// Three draw calls. The ground is one mesh with one shader: his sky on the wall under the frame (painted once, the
// curtain, the bank's darkening and the sun's blaze laid on it as it runs), the sea, the two waves (ridges that rise,
// curl, break and roll in white, moved in the vertex shader), the wash, and the sand with its light, its rocks'
// shadows, its wet and the sky mirrored in it (worked out for each pixel from wherever the eye is). The rocks are one
// rig: rounded bodies in warm umber, matte, painted vertex by vertex, his dabs over their lit sides. Everything else is soft marks of paint in one
// instanced mesh, drawn far to near: dabs over the rocks, the spray, the boat, the gulls, and the rain's streaks where
// its foot crosses the sea. Nothing stands higher than about 0.45 m, and the sky on the wall has faded out by about
// 1.05 m on the left and 0.85 m on the label's side, well under the frame's rail (1.29 m): it lies on the wall behind the canvas plane, so no pixel of it is in
// front of any picture, and it touches neither the frame nor the label. With "Reduce motion and flashing" on, the rain's
// streaks fall at half speed, the gulls beat slowly, and the sun's light comes in over two seconds as it always does.
//
// Nothing gets out of this one: the squall's whole meaning here is that it is far out and has not come, so a patch of
// its rain loose on a gallery floor would undo the show; and without its bank, rain falling from nothing reads as a leak.
//
// What it does not do: the rain never reaches the beach (the picture's whole point is that it has not yet); there is
// no thunder and no flash; the cask and the wreck's timbers on the right-hand rock, and the spar on the left (the same
// kind of timber), stay in the picture, because nothing is wrecked here; the boat is never in trouble.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, canvasTexture, flight, rng, shape } from '../paintlife.js';
import { strokes } from './brush.js';
import { score } from './stagecraft.js';
import { LOWMEM as LOW } from '../budget.js';

const TAU = Math.PI * 2;
const HALF = 1.7;                                   // the beach: half its length along the wall
const SHORE = 0.64;                                 // the still water's edge, out from the canvas plane
const WAVE = { P: 4.8, H: 0.2, c0: 0.1, c1: 0.42 }; // a wave: its period, its height, where it starts and where it breaks
const CUR = { t0: 1.0, P: 13.0 };                   // the squall: when the first begins, and how long till the next
const SKY = { w: 1.95, h: 1.12 };                   // his sky on the wall: half its width, its height
const T_GULL = 1.6, N_GULL = LOW ? 7 : 10, N_SPRAY = LOW ? 12 : 20, N_RAIN = LOW ? 28 : 44;
const sm = ease.smooth;
const fr = x => x - Math.floor(x);
const curl = u => 0.7 + 0.75 * Math.exp(-(((u + 0.3) / 0.42) ** 2));     // the big breaker stands tallest left of the middle

// ------------------------------------------------------------------ the cards: his marks, in one mesh --
// One texture of marks (white, each cut out by its alpha, lighter and darker as the paint is), sixteen cells.
const MARK = { dab: 0, burst: 1, streak: 3, wingIn: 4, body: 5, boat: 6, dot: 10, wingOut: 11 };
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS;
  const R = rng(185185);
  ATLAS = canvasTexture(512, 512, g => {
    g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round';
    const grey = (v, a = 1) => { v = Math.max(0, Math.min(255, Math.round(v))); return `rgba(${v},${v},${v},${a})`; };
    const cell = (i, fn) => { g.save(); g.translate((i % 4) * 128, Math.floor(i / 4) * 128); g.beginPath(); g.rect(2, 2, 124, 124); g.clip(); fn(); g.restore(); };
    const blob = (x, y, r, a, lum = 255) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, grey(lum, a)); gr.addColorStop(0.6, grey(lum, a * 0.6)); gr.addColorStop(1, grey(lum, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    // a dab of his paint: a small rounded patch, opaque, its edge broken
    cell(MARK.dab, () => {
      for (let i = 0; i < 14; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 22; g.fillStyle = grey(225 + R() * 30); g.beginPath(); g.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.8, 14 + R() * 12, 10 + R() * 9, R() * Math.PI, 0, TAU); g.fill(); }
    });
    // a burst of foam: a heap of white, lit above, grey underneath, torn at its edge
    cell(MARK.burst, () => {
      for (let i = 0; i < 26; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 40, x = 64 + Math.cos(a) * rr * 1.1, y = 70 + Math.sin(a) * rr * 0.8; blob(x, y, 8 + R() * 13, 0.55, 255 - Math.max(0, y - 58) * 2.2 + (R() - 0.5) * 30); }
      for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + 0.8 * R()), l = 26 + R() * 30; blob(64 + Math.cos(a) * l, 66 + Math.sin(a) * l * 0.9, 3 + R() * 4, 0.8, 250); }
    });
    // a streak of rain (it runs up the cell): thin, faint at both ends
    cell(MARK.streak, () => {
      for (const [w, a] of [[9, 0.14], [4.5, 0.4], [2.2, 1]]) { const gr = g.createLinearGradient(0, 8, 0, 120); gr.addColorStop(0, grey(255, 0)); gr.addColorStop(0.3, grey(255, a)); gr.addColorStop(0.75, grey(255, a)); gr.addColorStop(1, grey(255, 0)); g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 116); g.stroke(); }
    });
    // a gull's wing in two joints (the root at the left, the leading edge up): the arm pale; the hand grey, dark at the tip
    cell(MARK.wingIn, () => {
      const gr = g.createLinearGradient(0, 24, 0, 100); gr.addColorStop(0, grey(255)); gr.addColorStop(1, grey(196));
      g.fillStyle = gr; g.beginPath(); g.moveTo(2, 30); g.quadraticCurveTo(64, 20, 126, 32); g.lineTo(126, 84); g.quadraticCurveTo(70, 100, 2, 94); g.closePath(); g.fill();
    });
    cell(MARK.wingOut, () => {
      const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, grey(236)); gr.addColorStop(0.5, grey(176)); gr.addColorStop(0.75, grey(80)); gr.addColorStop(1, grey(30));
      g.fillStyle = gr; g.beginPath(); g.moveTo(2, 32); g.quadraticCurveTo(70, 28, 122, 62); g.quadraticCurveTo(70, 92, 2, 84); g.closePath(); g.fill();
    });
    // its body (it runs up the cell, the head at the top)
    cell(MARK.body, () => {
      g.fillStyle = grey(240); g.beginPath(); g.moveTo(64, 14); g.bezierCurveTo(90, 24, 92, 70, 74, 106); g.lineTo(64, 120); g.lineTo(54, 106); g.bezierCurveTo(36, 70, 38, 24, 64, 14); g.fill();
      g.fillStyle = grey(176); g.beginPath(); g.ellipse(64, 74, 11, 28, 0, 0, TAU); g.fill();
    });
    // the boat, far out: a dark hull, two cream sails on their yards leaning aft (she heads left)
    cell(MARK.boat, () => {
      g.fillStyle = grey(60); g.beginPath(); g.moveTo(10, 98); g.quadraticCurveTo(64, 112, 120, 96); g.lineTo(112, 108); g.quadraticCurveTo(64, 118, 20, 108); g.closePath(); g.fill();
      g.strokeStyle = grey(215); g.lineWidth = 3; g.beginPath(); g.moveTo(12, 99); g.quadraticCurveTo(64, 111, 118, 97); g.stroke();
      const sail = (x0, y0, x1, y1, bx) => { const gr = g.createLinearGradient(x0, 0, bx + 16, 0); gr.addColorStop(0, grey(255)); gr.addColorStop(1, grey(206)); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.quadraticCurveTo(bx + 16, (y0 + y1) / 2 + 26, bx, 98); g.quadraticCurveTo(x0 + 4, (y0 + 98) / 2, x0, y0); g.fill();
        g.strokeStyle = grey(110); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 - 3, y0 + 3); g.lineTo(x1 + 3, y1 - 3); g.stroke(); };
      sail(16, 72, 72, 14, 64); sail(58, 78, 114, 22, 106);
    });
    // a speck of spray
    cell(MARK.dot, () => { blob(64, 64, 56, 1); });
  }, false);
  return ATLAS;
}

// Cards: up to n flat marks in one draw call, drawn far to near. Three ways of standing:
//   S.bb(x, y, z, w, h, cell, alpha, spin, color)             facing the eye (a dab, a burst)
//   S.ax(x, y, z, bx, by, bz, w, cell, alpha, color)          lying along (bx, by, bz), its full length, turned to the eye about that (a streak)
//   S.quad(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, color) where it is put: across (a) and up (b), full sizes (a wing, a sail)
// S.begin(), the marks, S.flush(camera).
function squallCards(n) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aInfo', aInfo); geo.setAttribute('aCol', aCol);
  const u = { tAtlas: { value: atlas() }, uRoom: { value: 1 } };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <project_vertex>', `vec3 cC = instanceMatrix[3].xyz, cA = instanceMatrix[0].xyz, cB = instanceMatrix[1].xyz;
  vec4 mvPosition = modelViewMatrix * vec4(cC, 1.0);
  if (aInfo.z < 0.5) { float cs = cos(aInfo.w), sn = sin(aInfo.w); vec2 q = vec2(position.x * cA.x, position.y * cB.y); mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y); }
  else if (aInfo.z < 1.5) { vec3 b = (modelViewMatrix * vec4(cB, 0.0)).xyz, sd = cross(b, mvPosition.xyz); float sl = length(sd); sd = sl > 1.0e-6 ? sd / sl : vec3(1.0, 0.0, 0.0); mvPosition.xyz += position.y * b + position.x * sd * cA.x; }
  else mvPosition.xyz += (modelViewMatrix * vec4(position.x * cA + position.y * cB, 0.0)).xyz;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; uniform float uRoom; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <map_fragment>', `{
  float ci = floor(vInfo.x + 0.5); vec2 cell = vec2(mod(ci, 4.0), 3.0 - floor(ci / 4.0));
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.25);
  float a = tx.a * vInfo.y; if (a < 0.012) discard;
  diffuseColor = vec4(vCol * tx.rgb * uRoom, a);
}`);
  };
  m.customProgramCacheKey = () => 'squall-cards';
  const mesh = new THREE.InstancedMesh(geo, m, n);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 6;
  const D = new Float32Array(n * 16), dep = new Float32Array(n), ord = new Uint16Array(n);
  let last = 0;
  const S = {
    mesh, u, n: 0,
    begin() { S.n = 0; },
    put(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, mode, w, c) {
      if (S.n >= n || alpha <= 0.004) return;
      const o = S.n++ * 16; D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = ax; D[o + 4] = ay; D[o + 5] = az; D[o + 6] = bx; D[o + 7] = by; D[o + 8] = bz;
      D[o + 9] = cell; D[o + 10] = alpha > 1 ? 1 : alpha; D[o + 11] = mode; D[o + 12] = w; D[o + 13] = c.r; D[o + 14] = c.g; D[o + 15] = c.b;
    },
    bb(x, y, z, w, h, cell, alpha, spin, c) { S.put(x, y, z, w, 0, 0, 0, h, 0, cell, alpha, 0, spin, c); },
    ax(x, y, z, bx, by, bz, w, cell, alpha, c) { S.put(x, y, z, w, 0, 0, bx, by, bz, cell, alpha, 1, 0, c); },
    quad(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, c) { S.put(x, y, z, ax, ay, az, bx, by, bz, cell, alpha, 2, 0, c); },
    // Drawn far to near from this eye. (An insertion sort, started from the last frame's order, which is nearly
    // right: no allocation, and next to no work when little has moved.)
    flush(cam) {
      const k = S.n, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10];
      for (let i = 0; i < k; i++) dep[i] = D[i * 16] * fx + D[i * 16 + 1] * fy + D[i * 16 + 2] * fz;
      if (k !== last) { for (let i = 0; i < k; i++) ord[i] = i; last = k; }
      for (let i = 1; i < k; i++) { const v = ord[i], d = dep[v]; let j = i - 1; while (j >= 0 && dep[ord[j]] < d) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = v; }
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

// ------------------------------------------------------------------ his sky, painted once --
// The far side of his sea, on the wall under the frame: u along the wall (-SKY.w..SKY.w), h up from the floor
// (0..SKY.h). Warm mauve haze on the left; the pale opening, its heaps of cumulus cream where the light is on them,
// mauve-grey underneath; slate to the right and along the top; the long low bank, flat underneath, darkest at the
// right; the air under it; the far sea, its far rollers, and the far shore: Nahant's headland on the right with its
// houses, a small island, a pale shore far off on the left. Smooth: everything is soft gradients laid over each
// other, his glazes, no strokes.
function paintSky(col) {
  return canvasTexture(1024, 280, (g, W, H) => {
    const R = rng(18350), css = hex => col(hex).getStyle(), rgba = (hex, a) => css(hex).replace('rgb(', 'rgba(').replace(')', `,${a})`);
    // (the masses are laid in small and then brought up to size, so they come out as soft as his glazes: no hard
    // edge, only light and dark going over into each other)
    const lo = document.createElement('canvas'); lo.width = 512; lo.height = 140; const q = lo.getContext('2d');
    const w = lo.width, h = lo.height, X = u => (u + SKY.w) / (2 * SKY.w) * w, Y = v => (1 - v / SKY.h) * h, M = w / (2 * SKY.w);
    const blob = (u, v, ru, rv, hex, a, edge = 0.5) => {
      q.save(); q.translate(X(u), Y(v)); q.scale(1, rv / ru); const r = ru * M;
      const gr = q.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(edge, rgba(hex, a * 0.85)); gr.addColorStop(1, rgba(hex, 0));
      q.fillStyle = gr; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
    };
    const band = (v0, v1, stops) => { const gr = q.createLinearGradient(0, Y(v0), 0, Y(v1)); stops.forEach(([f, c, a]) => gr.addColorStop(f, rgba(c, a))); q.fillStyle = gr; q.fillRect(0, Y(v1), w, Y(v0) - Y(v1)); };
    const across = (u0, u1, v0, v1, stops) => { const gr = q.createLinearGradient(X(u0), 0, X(u1), 0); stops.forEach(([f, c, a]) => gr.addColorStop(f, rgba(c, a))); q.fillStyle = gr; q.fillRect(0, Y(v1), w, Y(v0) - Y(v1)); };
    // the ground of it: warm grey low down, greyer above
    band(0, SKY.h, [[0, '#b6aca6', 1], [0.5, '#a39a98', 1], [1, '#8e8689', 1]]);
    // the split, on his diagonal: heavy slate above and to the left, the pale opening above the middle, slate again
    // low on the right where the bank lies
    across(-1.95, 1.95, 0.3, SKY.h, [[0, '#5a5464', 0.75], [0.3, '#6c6472', 0.45], [0.5, '#a09898', 0], [0.75, '#5c5866', 0.35], [1, '#55515f', 0.8]]);
    band(0.7, SKY.h, [[0, '#625c6c', 0], [1, '#57515f', 0.7]]);
    for (let i = 0; i < 8; i++) blob(-0.1 + R() * 0.75, 0.84 + R() * 0.2, 0.25 + R() * 0.25, 0.09 + R() * 0.06, i % 3 ? '#cfcac4' : '#bfc3c9', 0.45, 0.3);
    // his cumulus: one great mass rising from the left of the middle, smaller heaps to the right; a big mauve-grey body,
    // lobes of every size piled on it, cream on top where the light from the opening falls (softly: he keeps it low in
    // contrast), the outer lobes going dark into the slate
    const mass = (u0, u1, v0, peakU, peakV, n, rMax) => {
      const prof = u => { const f = u < peakU ? (u - u0) / (peakU - u0) : (u1 - u) / (u1 - peakU); return v0 + (peakV - v0) * Math.pow(Math.max(0, Math.sin(Math.PI * 0.5 * f)), 1.4); };
      // the body
      for (let i = 0; i < 9; i++) { const u = u0 + (u1 - u0) * (i + 0.5) / 9, top = prof(u), r = Math.max(0.08, (top - v0) * 0.7); blob(u, v0 + (top - v0) * 0.45, r * 1.3, r, '#958688', 0.8, 0.5); }
      // (a few lobes inside it, for its modelling; then the lobes along its top, each overlapping the next, lit)
      for (let i = 0; i < 8; i++) { const u = u0 + (u1 - u0) * (0.15 + 0.7 * R()), top = prof(u), r = rMax * (0.4 + 0.5 * R()); blob(u, v0 + (top - v0) * (0.25 + 0.4 * R()), r * 1.2, r * 0.9, '#a2949a', 0.55, 0.5); }
      const L = [];
      for (let i = 0; i < n; i++) {
        const u = u0 + (u1 - u0) * (i + 0.2 + 0.6 * R()) / n, top = prof(u), hgt = (top - v0) / (peakV - v0), r = rMax * (0.35 + 0.65 * hgt) * (0.6 + 0.6 * R()), c = 1 - Math.abs(u - peakU) / Math.max(peakU - u0, u1 - peakU);
        L.push([u, Math.max(v0 + r * 0.3, top - r * (0.55 + 0.2 * R())), r, c]);
      }
      L.sort((a, b) => a[1] - b[1]);
      for (const [u, v, r, c] of L) {
        blob(u, v, r * 1.25, r, c > 0.3 ? '#ac9e9c' : '#8a8088', 0.75, 0.5);
        blob(u + r * 0.18, v + r * 0.3, r * 1.0, r * 0.66, c > 0.25 ? '#e6d8c2' : '#b4aaa8', 0.74 * (0.35 + 0.65 * c), 0.45);
      }
    };
    mass(-1.35, 0.55, 0.38, -0.4, 1.0, 18, 0.2);
    mass(0.62, 1.4, 0.38, 0.95, 0.66, 8, 0.12);
    // the air under the bank, before the rain: pale, a little warm at the left
    band(0.045, 0.33, [[0, '#c4b9ae', 1], [0.8, '#b0a7a4', 1], [1, '#a59ca0', 0.9]]);
    across(-1.95, 1.95, 0.045, 0.33, [[0, '#d2c2ae', 0.6], [0.35, '#c4b6a8', 0.3], [0.55, '#b0a8a8', 0], [1, '#8a8690', 0.55]]);
    // the bank: one long low shelf, flat underneath, ragged along its top, darkest at the right; its left end thins out
    across(-0.95, 1.95, 0.302, 0.36, [[0, '#6c6674', 0], [0.15, '#6c6674', 0.85], [0.6, '#58535f', 0.95], [1, '#4a4654', 1]]);
    for (let i = 0; i < 46; i++) { const u = -0.85 + 2.85 * (i + R()) / 46, f = clamp01((u + 0.85) / 1.2), r = (0.045 + 0.04 * R()) * (0.5 + 0.5 * f); blob(u, 0.345 + r * 0.5 + 0.015 * R(), r * 1.5, r, f < 0.5 ? '#6c6674' : u > 1.0 ? '#4c4856' : '#57525e', 0.55 + 0.4 * f, 0.55); }
    // (its top catching a little light from the heaps; its flat base darkest)
    across(-0.9, 1.95, 0.302, 0.318, [[0, '#45414e', 0], [0.25, '#45414e', 0.6], [1, '#3e3a48', 0.8]]);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.filter = 'blur(3px)'; g.drawImage(lo, -4, -4, W + 8, H + 8); g.filter = 'none';
    // the far sea, its far rollers, and the far shore: Nahant's headland on the right with its houses, a small
    // island, a pale shore far off on the left (fine, at the full size)
    const FX = u => (u + SKY.w) / (2 * SKY.w) * W, FY = v => (1 - v / SKY.h) * H, FM = W / (2 * SKY.w);
    let gr = g.createLinearGradient(0, FY(0.047), 0, FY(0)); gr.addColorStop(0, css('#86828c')); gr.addColorStop(1, css('#6a6a72')); g.fillStyle = gr; g.fillRect(0, FY(0.047), W, H - FY(0.047));
    for (let i = 0; i < 46; i++) { const x = R() * W, y = FY(0.004 + R() * 0.036), l = 3 + R() * 12; g.strokeStyle = rgba('#e6e0d6', 0.18 + 0.3 * R()); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    const land = (u0, u1, top, hex, rough) => {
      g.fillStyle = css(hex); g.beginPath(); g.moveTo(FX(u0), FY(0.046));
      for (let i = 0; i <= 30; i++) { const f = i / 30, u = u0 + (u1 - u0) * f; g.lineTo(FX(u), FY(0.046 + (top - 0.046) * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.25 + 0.02)), 0.45) * (1 + rough * Math.sin(f * 23 + u0)))); }
      g.lineTo(FX(u1), FY(0.046)); g.closePath(); g.fill();
    };
    land(1.0, 1.95, 0.088, '#776a5e', 0.07); land(0.3, 0.47, 0.082, '#846e60', 0.05); land(-1.6, -0.98, 0.058, '#a29a98', 0.1);
    for (const [u, ww] of [[1.24, 0.035], [1.33, 0.022], [1.52, 0.03]]) { g.fillStyle = css('#c8beb0'); g.fillRect(FX(u), FY(0.104), ww * FM, 0.016 * FM); g.fillStyle = css('#5e5450'); g.fillRect(FX(u) - 1, FY(0.109), ww * FM + 2, 0.006 * FM); }
  });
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
  pb = p + 0.3 * (nu - 0.5) - 0.08 * exp(-pow((su + 0.3) / 0.45, 2.0));      // (the big one, left of the middle, holds its curl longest)
  float c = mix(${WAVE.c0.toFixed(3)}, ${WAVE.c1.toFixed(3)}, smoothstep(0.0, 0.42, pb)) + 0.12 * smoothstep(0.42, 0.82, pb);
  float h = smoothstep(0.02, 0.38, pb) * (1.0 - 0.9 * smoothstep(0.47, 0.6, pb)) * (1.0 - smoothstep(0.72, 0.9, pb));
  float b = smoothstep(0.38, 0.5, pb);
  float w = clamp((pb - 0.66) / 0.34, 0.0, 1.0);
  float f = ${(SHORE + 0.02).toFixed(3)} + (0.14 + 0.18 * nu) * sin(3.14159 * pow(w, 0.6)) * uSurf;
  return vec4(c, h, b, f);
}`;
const ss = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function waveAt(k, su, time, o) {
  const ph = time / WAVE.P + 0.5 * k, cyc = Math.floor(ph), p = ph - cyc, sd = cyc * 1.618 + k * 3.7;
  const nu = 0.5 + 0.3 * Math.sin(su * 2.1 + sd * 2.4) + 0.2 * Math.sin(su * 4.7 - sd * 1.3), pb = p + 0.3 * (nu - 0.5) - 0.08 * Math.exp(-(((su + 0.3) / 0.45) ** 2));
  o.pb = pb; o.c = WAVE.c0 + (WAVE.c1 - WAVE.c0) * ss(0, 0.42, pb) + 0.12 * ss(0.42, 0.82, pb);
  return o;
}

// The rocks, as he has them: the tall heap on the left holding that third of the picture (overlapping rounded bodies,
// flat on top), the two round ones at the water's edge by it, his dark round boulder out in the breaker with the white
// bursting round it, the low rock in the surf on the right and its neighbour. [along, out, half sizes along and out,
// height, turn, which body (0, 1 rounded; 2 flat-topped)].
const ROCKS = [
  [-1.42, 0.82, 0.24, 0.2, 0.42, 0.3, 2], [-1.17, 0.78, 0.2, 0.18, 0.36, -0.5, 2], [-1.57, 0.62, 0.17, 0.15, 0.3, 0.9, 1], [-0.99, 0.72, 0.15, 0.14, 0.22, 1.4, 0], [-1.3, 1.0, 0.17, 0.12, 0.17, 1.7, 1],
  [-0.74, 0.68, 0.095, 0.085, 0.085, 0.5, 1], [-0.58, 0.75, 0.08, 0.075, 0.07, 2.2, 0],
  [-0.42, 0.33, 0.14, 0.12, 0.13, 1.1, 0],
  [1.3, 0.6, 0.24, 0.16, 0.15, -0.2, 0], [1.08, 0.7, 0.1, 0.085, 0.07, 0.8, 1],
];
const SURF_ROCK = 7;      // (his boulder in the breaker)
let TOLD = false;

lifeFor(185185, {
  title: /^Coming Squall/,
  word: 'coming',
  stage: { out: 1.4, half: HALF, cam: { dist: 3.1, height: 1.12, side: 0.28, fov: 50, lookU: 0, lookOut: 0.3, lookH: 0.98, floorOut: 1.45 } },
  wake: 2, ret: 2,

  build(L) {
    const P = L.pal, col = (h, a = 0.2) => P.near(h, a);
    this.railH = L.rail - L.y; this.wv = {}; this.cv = {}; this.sv = new THREE.Vector3(); this.tc = new THREE.Color();
    // a point of the scene: along the wall, out from the canvas plane
    this.X = (u, o) => L.cx + L.tx * u + L.nx * o; this.Z = (u, o) => L.cz + L.tz * u + L.nz * o;
    this.buildGround(L, col);
    this.buildRocks(L, col);
    this.cards = squallCards(LOW ? 260 : 320); L.add(this.cards.mesh);
    this.buildScene(L, col);
    this.band = this.makeScore(L);
    const V = L.voice(); this.surf = V.loop({ lp: 620, hp: 70 }); this.hiss = V.loop({ lp: 5200, hp: 1500 }); this.rainS = V.loop({ lp: 2600, hp: 700 }); this.windS = V.loop({ lp: 460, hp: 110 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the ground: his sky on the wall, sea, waves, sand
  buildGround(L, col) {
    const pos = [], kind = [], us = [];
    const F = (u, o) => L.floor(u, o, new THREE.Vector3()), W = (u, h) => L.at(u, h - (L.cy - L.y), -L.wall + 0.004, new THREE.Vector3());
    // (the flat part: a strip of columns cut near the beach's own outline, so few pixels are shaded for nothing)
    const NQ = 14, lim = u => 1.5 - 0.5 * Math.pow(Math.min(1, Math.abs(u + 0.03) / HALF), 2.6);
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
    // his sky, on the wall
    for (const p of [W(-SKY.w, 0), W(SKY.w, 0), W(SKY.w, SKY.h), W(-SKY.w, 0), W(SKY.w, SKY.h), W(-SKY.w, SKY.h)]) { pos.push(p.x, p.y, p.z); kind.push(3); us.push(0, 0); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1)); g.setAttribute('aUS', new THREE.Float32BufferAttribute(us, 2));
    // his sand, smooth: short soft strokes, little contrast; and the grain of the water (grey: the shader gives it its colours)
    const tSand = strokes({ size: 256, seed: 185185, n: 1700, len: [12, 30], width: [4, 9], bend: 0.3, lift: 0.03, base: col('#b08f66', 0.2).getStyle(),
      colors: [['#b39169', 4], ['#b9976d', 3], ['#ad8c64', 3], ['#bf9f75', 1.5], ['#a98962', 2], ['#b5966f', 1.2]].map(([c, w]) => [col(c, 0.2).getStyle(), w]), angle: (x, y, r) => (r() - 0.5) * 0.4 });
    const tSea = strokes({ size: 256, seed: 1835, n: 1500, len: [22, 80], width: [3, 9], bend: 0.18, lift: 0.22, base: '#808080',
      colors: [['#5c5c5c', 3], ['#777777', 4], ['#8e8e8e', 3], ['#a8a8a8', 2], ['#c4c4c4', 1]], angle: (x, y, r) => (r() - 0.5) * 0.24 });
    // long thin streaks (the rain; the sheen on wet sand)
    const R = rng(1835 * 3);
    const tStreak = canvasTexture(64, 256, (c, w, h) => {
      c.fillStyle = 'rgb(60,60,60)'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        const x = R() * w, lw = 1 + R() * 3, v = 110 + Math.floor(R() * 145), y0 = R() * h, len = 40 + R() * 180;
        c.strokeStyle = `rgba(${v},${v},${v},${0.35 + 0.5 * R()})`; c.lineWidth = lw;
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.beginPath(); c.moveTo(x + ox, y0 + oy); c.lineTo(x + ox + (R() - 0.5) * 2, y0 + oy + len); c.stroke(); }
      }
    }, false);
    tStreak.wrapS = tStreak.wrapT = THREE.RepeatWrapping;
    const tSky = paintSky(col);
    const u = this.gu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uWall: { value: L.wall - 0.004 },
      uTime: { value: 0 }, uSurf: { value: 0 }, uSpread: { value: 0 }, uSky: { value: 0 }, uCalm: { value: 0 }, uRoom: { value: 1 },
      uCur: { value: new THREE.Vector4(2, 2.4, 0, 0) }, uSun: { value: new THREE.Vector4(-1.9, 0, -2.3, 0) },
      uRk: { value: ROCKS.map(() => new THREE.Vector4()) },
      tSand: { value: tSand }, tSea: { value: tSea }, tStreak: { value: tStreak }, tSky: { value: tSky },
      cLit: { value: col('#e8c890', 0.12) }, cShadeS: { value: col('#5c4a38', 0.2) }, cFront: { value: col('#46362a', 0.2) }, cPebA: { value: col('#5a4030', 0.2) }, cPebB: { value: col('#9a7a62', 0.2) },
      cSeaFar: { value: col('#6f6c74', 0.2) }, cSeaMid: { value: col('#4f5038', 0.2) }, cSeaNear: { value: col('#7c7a62', 0.2) }, cWash: { value: col('#a49c84', 0.2) }, cFoam: { value: col('#e8dfcf', 0.1) }, cFoamSh: { value: col('#8e8470', 0.2) },
      cFace: { value: col('#2c2414', 0.2) }, cGreen: { value: col('#4f5232', 0.15) }, cGlass: { value: col('#8f9a68', 0.05) },
      cRainDk: { value: col('#4f4b57', 0.12) }, cRainLt: { value: col('#7e7a86', 0.12) }, cSunSky: { value: col('#fff1d2', 0.05) }, cRoom: { value: col('#3a3026', 0.2) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: true, fog: false, side: THREE.DoubleSide });
    const DECL = 'uniform vec3 uO; uniform vec4 uAx; varying float vKind; varying vec2 vUS; varying vec4 vW; varying vec4 vPS;\nfloat sq(float x) { return x * x; }\n' + WAVE_GLSL;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; attribute vec2 aUS;\n' + DECL)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vKind = aKind; vUS = aUS; vW = vec4(0.0); vPS = vec4(0.0);
  if (aKind > 0.5 && aKind < 2.5) {
    // a wave: a swell far out, gathering as it comes in; it steepens and leans, its crest curls forward over its face
    float pb; vec4 w = wave(aKind - 1.0, aUS.x, pb); vW = w;
    float s = aUS.y, lean = smoothstep(0.14, 0.42, pb) * (1.0 - smoothstep(0.5, 0.62, pb));
    float pw = 1.0 + 2.2 * lean, pk = pow(0.5, 1.0 / pw), sh = sin(3.14159 * pow(s, pw));
    sh = mix(sh, sh * sh, 0.35 * (1.0 - lean));
    float ends = 1.0 - smoothstep(${(HALF - 0.5).toFixed(2)}, ${(HALF - 0.1).toFixed(2)}, abs(aUS.x + 0.03));
    ends *= 0.6 + 0.3 * sin(aUS.x * 5.1 + aKind * 2.0 + floor(uTime / ${WAVE.P.toFixed(3)} + 0.5 * (aKind - 1.0)) * 1.9) + 0.1 * sin(aUS.x * 13.0 + aKind);
    ends *= 0.8 + 0.75 * exp(-sq((aUS.x + 0.3) / 0.42));
    float y = ${WAVE.H.toFixed(3)} * w.y * sh * ends * uSurf;
    float o = max(0.004, w.x - 0.27 + 0.34 * s + lean * 0.2 * sh * sh * sh);
    transformed = uO + vec3(uAx.x, 0.0, uAx.y) * aUS.x + vec3(uAx.z, 0.0, uAx.w) * o; transformed.y += 0.019 + y;
    vPS = vec4(pb, sh * w.y * ends * uSurf, (s - pk) / (s > pk ? 1.0 - pk : pk), sh);
  }`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
${DECL}
uniform vec4 uCur, uSun, uRk[${ROCKS.length}]; uniform float uSpread, uSky, uCalm, uWall, uRoom;
uniform sampler2D tSand, tSea, tStreak, tSky; uniform vec3 cLit, cShadeS, cFront, cPebA, cPebB, cSeaFar, cSeaMid, cSeaNear, cWash, cFoam, cFoamSh, cFace, cGreen, cGlass, cRainDk, cRainLt, cSunSky, cRoom;
uniform sampler2D tRefl; uniform mat4 reflMatrix; uniform float reflOn; uniform float reflY;
vec3 fCol; float fA;
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float bankBase(float u) { return 0.305 + 0.012 * sin(u * 2.3 + 0.7) + 0.006 * sin(u * 6.1) - 0.02 * uCur.w; }
// how much of the squall there is along the coast here (sl: along the wall, along its slant)
float curSide(float sl) { return smoothstep(uCur.x - 0.32, uCur.x + 0.12, sl) * (1.0 - smoothstep(uCur.y - 0.12, uCur.y + 0.32, sl)) * uCur.z; }
// his sky at a point of the wall: its colour, and how much of it there is (a)
vec3 skyAt(float u, float h, out float a) {
  vec3 c = texture2D(tSky, vec2((u + ${SKY.w.toFixed(2)}) / ${(2 * SKY.w).toFixed(2)}, clamp(h / ${SKY.h.toFixed(2)}, 0.002, 0.998))).rgb;
  float top = mix(1.04, 0.8, smoothstep(0.15, 0.6, u)) + 0.03 * sin(u * 2.3 + 0.4) + 0.02 * sin(u * 5.3 + 1.0), side = smoothstep(1.1, 1.8, abs(u) + 0.08 * sin(h * 7.0 + u) + 0.3 * smoothstep(0.3, 0.8, h));
  a = (1.0 - smoothstep(top - 0.16, top, h)) * (1.0 - side) * step(-0.01, h);
  c *= 1.0 - 0.7 * smoothstep(0.0, 0.6, side);      // (its ends go dark before they go: the wall past the lamp's light is dark)
  // the bank darkens as the squall comes on
  float bb = bankBase(u);
  float bank = smoothstep(bb - 0.012, bb + 0.02, h) * (1.0 - smoothstep(bb + 0.09, bb + 0.17, h)) * smoothstep(-1.0, -0.3, u);
  c = mix(c, c * vec3(0.7, 0.69, 0.77), bank * uCur.z * (0.3 + 0.5 * uCur.w));
  // the curtain: from the bank's flat base down to the sea, slanting (its foot to the left), darker than the air behind it
  float sl = u - (h - 0.045) * 0.5, cur = curSide(sl) * (1.0 - smoothstep(bb - 0.05, bb + 0.02, h));
  float s = texture2D(tStreak, vec2(sl * 2.3, h * 0.7 + uTime * mix(0.5, 0.25, uCalm))).r, s2 = texture2D(tStreak, vec2(sl * 5.7 + 0.37, h * 1.2 + uTime * mix(0.9, 0.45, uCalm))).r;
  // (in sheets, with gaps between where the far air shows)
  float dens = smoothstep(0.22, 0.72, 0.5 + 0.5 * sin(sl * 4.1 + 1.3 * sin(sl * 1.7) + 0.4) * (0.65 + 0.35 * sin(sl * 2.3 + 2.0)));
  cur *= 0.3 + 0.7 * dens;
  // (the air to the left of it, still in the light)
  float airL = smoothstep(uCur.x + 0.2, uCur.x - 0.3, sl) * smoothstep(uCur.x - 1.5, uCur.x - 0.6, sl) * (1.0 - smoothstep(bb - 0.04, bb + 0.01, h)) * uCur.z;
  c = mix(c, cSunSky * 0.9, airL * 0.42);
  vec3 cc = mix(cRainDk, cRainLt, smoothstep(0.3, 1.0, 0.55 * s + 0.45 * s2) * 0.8);
  cc *= 1.0 - 0.22 * uCur.w - 0.1 * smoothstep(0.15, 0.0, h);
  c = mix(c, cc, cur * clamp(0.5 + 0.12 * s + 0.3 * uCur.w, 0.0, 0.9));
  // the sun, breaking in low under the bank's left end
  float bl = exp(-sq((u - uSun.z) / 0.45) - sq((h - bb + 0.02) / 0.09)), kc = 1.0 - 0.95 * smoothstep(0.05, 0.4, cur);
  c = mix(c, cSunSky, bl * uSun.y * 0.95 * kc);
  c += cSunSky * exp(-sq((u - uSun.z) / 0.6) - sq((h - bb + 0.06) / 0.3)) * uSun.y * 0.4 * kc;
  return pow(c, vec3(1.3)) * 1.04;
}
// the sky as the floor mirrors it, from this eye (the wall's own picture of it, reflected): where it lands on the wall
// (uw, hw) and how much of the painted sky is there (ra); jit: a sideways nudge, for streaks
vec3 mirrorSky(vec3 P, float jit, out float ra, out vec2 hit) {
  vec3 V = P - cameraPosition; float vn = dot(V.xz, uAx.zw); ra = 0.0; hit = vec2(9.0);
  if (vn > -1.0e-4 || V.y > -1.0e-4) return cRoom;
  vec2 q = P.xz - uO.xz; float t = (-uWall - dot(q, uAx.zw)) / vn;
  float hw = (P.y - uO.y) - V.y * t, uw = dot(q, uAx.xy) + dot(V.xz, uAx.xy) * t + jit;
  hit = vec2(uw, hw);
  vec3 c = skyAt(uw, hw, ra);
  return mix(cRoom, c, ra);
}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
if (vKind > 2.5) {
  // ---- his sky, on the wall under the frame
  float a; fCol = skyAt(su, lifeP.y - uO.y, a); fA = a * 0.95 * uSky;
} else if (vKind > 0.5) {
  // ---- a wave: the sky's slate on its back; his glassy green in its face, lit through under the lip; dark olive low
  // down; white feathering along the crest as it steepens, pouring down the face as it breaks, then a lace rolling in
  float b = vW.z, pb = vPS.x, hh = vPS.y, fc = vPS.z, sh = vPS.w;
  vec4 tw = texture2D(tSea, vec2(vUS.x / 0.7, vUS.y * 0.7 + 0.2 * vKind)), tf = texture2D(tSea, vec2(vUS.y * 0.5 + 0.13, vUS.x / 0.26));
  float front = clamp(fc, 0.0, 1.0), behind = clamp(-fc, 0.0, 1.0), steep = smoothstep(0.14, 0.4, pb);
  float ra; vec2 hit; vec3 mir = mirrorSky(lifeP, 0.0, ra, hit);
  vec3 face = mix(cGreen, cFace, smoothstep(0.15, 0.95, front));
  face = mix(face, cGlass, (1.0 - smoothstep(0.05, 0.6, front)) * steep * (0.7 + 0.3 * uSun.y));
  face *= 1.0 - 0.38 * smoothstep(0.3, 0.42, front) * (1.0 - smoothstep(0.46, 0.62, front)) * steep * (1.0 - b);      // (the lip's own shadow)
  face = mix(face, mir, smoothstep(0.02, 0.1, front) * (1.0 - smoothstep(0.12, 0.3, front)) * steep * 0.32 * ra);
  vec3 bk = mix(mix(cGreen * 0.85, cSeaFar, smoothstep(0.0, 0.7, behind)), mir, 0.35 * ra * smoothstep(0.1, 0.8, behind));
  vec3 c = mix(bk, face, step(0.0, fc));
  c = mix(mix(cSeaFar, mir, 0.35 * ra) * 0.86, c, steep * steep);
  c *= 0.88 + 0.18 * tw.r;
  // (his foam: clots of white, lit on top and grey in their own shade, with the water showing between)
  vec4 tb = texture2D(tSand, vec2(vUS.x / 0.16 + 0.37 * vKind, vUS.y * 0.9 + pb * 0.5)), tc = texture2D(tSand, vec2(vUS.x / 0.07 + 0.11, vUS.y * 1.7 - pb * 0.8));
  float clot = tb.a * 0.6 + tc.a * 0.4;
  float crest = smoothstep(-0.04, 0.0, fc) * (1.0 - smoothstep(0.03, 0.16, fc)) * smoothstep(0.28, 0.44, pb) * step(0.62 - 0.22 * steep, clot);
  float pour = b * (1.0 - smoothstep(b * 1.25 - 0.25, b * 1.25, front + (clot - 0.6) * 0.5)) * step(-0.05, fc) * smoothstep(0.3, 0.5, clot + 0.3 * (1.0 - front));
  float lace = smoothstep(0.5, 0.66, clot + 0.15 * (1.0 - smoothstep(0.5, 0.8, pb)));
  float foam = max(max(crest, pour), smoothstep(0.5, 0.58, pb) * lace * step(-0.02, fc));
  vec3 cf = mix(cFoamSh, cFoam, smoothstep(0.35, 0.8, tc.g * 0.5 + sh * 0.6 - front * 0.25 + 0.1));
  c = mix(c, cf, clamp(foam, 0.0, 1.0));
  fCol = c; fA = smoothstep(0.0, 0.16, hh * 1.7 + (tw.a - 0.6) * 0.08) * mix(1.0, lace * (1.0 - 0.6 * behind), smoothstep(0.52, 0.62, pb)) * smoothstep(0.05, 0.4, uSurf);
} else {
  vec2 st = vec2(su, so);
  vec4 ts = texture2D(tSand, st / 0.62), tw = texture2D(tSea, vec2(su / 0.9, so / 0.42));
  // the beach's edge: ragged, in lobes, broken stroke by stroke
  float lobes = 0.09 * sin(su * 2.3 + 0.6) + 0.055 * sin(su * 5.9 + 2.0) + 0.035 * sin(su * 12.0 + 1.0);
  float ax = abs(su + 0.03) / ${HALF.toFixed(2)};
  float E = (1.28 - 0.5 * pow(ax, 2.6) + lobes) * uSpread;
  float inside = min(E - so, (1.0 - ax) * 1.5 * uSpread + 0.01) + (ts.a - 0.64) * 0.12 + 0.012 * sin(su * 31.0 + so * 7.0);
  fA = smoothstep(0.0, 0.035, inside) * smoothstep(0.0, 0.12, uSpread);      // (and none left at the wall's foot when it has drawn back)
  if (fA > 0.02) {
  // the water's edge: where it lies when it is still, and how far each wave's wash has run up
  float p0, p1; vec4 w0 = wave(0.0, su, p0), w1 = wave(1.0, su, p1);
  float shore = ${SHORE.toFixed(3)} + 0.02 * sin(su * 2.3 + 1.0);
  float r0 = step(0.66, p0) * w0.w, r1 = step(0.66, p1) * w1.w, run = max(r0, r1), edge = max(shore, run);
  float thin = r0 > r1 ? smoothstep(0.8, 1.05, p0) : smoothstep(0.8, 1.05, p1);
  float water = 1.0 - smoothstep(edge - 0.014, edge + 0.004, so + (tw.a - 0.6) * 0.035);
  float deep = 1.0 - smoothstep(shore - 0.1, shore + 0.01, so);
  // the sky in it, from this eye: streaked on the sand, and a little broken on the water
  float stk = texture2D(tStreak, vec2(su * 2.4, so * 0.5)).r;
  float ra; vec2 hit; vec3 mir = mirrorSky(lifeP, (stk - 0.5) * 0.08 + (tw.r - 0.5) * 0.06 * deep, ra, hit);
  vec4 rp = reflMatrix * vec4(lifeP, 1.0); vec3 room = min(texture2D(tRefl, rp.xy / rp.w).rgb, vec3(1.6));
  float ron = reflOn * (1.0 - step(0.08, abs(lifeP.y - reflY)));
  mir = mix(mix(cRoom, room, 0.6 * ron), mir, ra);
  // ---- the sand: his ochres; the light raking in across its middle from the left, the rocks' long shadows thrown
  // from it; the front of the beach dark, as he has it; his pebbles, the cart's ruts
  vec3 sd = ts.rgb;
  float band = exp(-sq((so - 0.93) / 0.17));
  float Lg = band * (uSun.w * exp(-sq((su - 0.05) / 1.05)) + 1.25 * uSun.y * smoothstep(uSun.x + 0.35, uSun.x - 0.25, su + 0.1 * sin(so * 9.0)) * smoothstep(-1.75, -0.7, su));
  float shd = 0.0, ao = 0.0;
  for (int i = 0; i < ${ROCKS.length}; i++) {
    vec4 r = uRk[i]; if (r.z < 0.002) continue;
    vec2 d = st - r.xy; float al = dot(d, vec2(0.76, 0.65)), ac = dot(d, vec2(-0.65, 0.76)), Ls = r.w * 4.2 + r.z;
    shd = max(shd, smoothstep(-0.02, 0.06, al) * (1.0 - smoothstep(Ls * 0.55, Ls, al)) * (1.0 - smoothstep(r.z * 0.5, r.z * 0.95, abs(ac) + al * 0.1)));
    ao = max(ao, 1.0 - smoothstep(r.z * 0.85, r.z * 1.45, length(d * vec2(1.0, 1.15))));
  }
  Lg *= 1.0 - 0.8 * shd;
  sd = mix(sd * 0.5, sd * 1.02, clamp(Lg, 0.0, 1.2)); sd = mix(sd, cLit, clamp(Lg - 0.25, 0.0, 1.0) * 0.42);
  sd = mix(sd, cShadeS * (0.7 + 0.4 * ts.g), smoothstep(1.0, 1.22, so) * 0.85);
  sd = mix(sd, cFront * (0.78 + 0.3 * ts.g), smoothstep(E - 0.24, E - 0.04, so) * 0.92);
  vec4 tp = texture2D(tSand, st / 0.18 + 0.37);
  float peb = step(0.88, tp.a) * smoothstep(0.95, 1.2, so) * (0.6 + 0.4 * smoothstep(0.2, -0.8, su));
  sd = mix(sd, mix(cPebA, cPebB, step(0.5, fract(tp.a * 37.0))) * (0.6 + 0.6 * tp.g) * (0.7 + 0.5 * Lg), peb * 0.85);
  float rd = length(st - vec2(-0.75, 2.12)) + 0.008 * sin(su * 11.0), rut = 0.0;
  rut += smoothstep(0.012, 0.004, abs(rd - 1.4)) + smoothstep(0.012, 0.004, abs(rd - 1.47)) + 0.7 * smoothstep(0.01, 0.003, abs(rd - 1.61));
  rut *= smoothstep(0.86, 0.96, so) * smoothstep(-0.75, -0.5, su) * step(0.42, ts.a);
  sd = mix(sd, sd * vec3(0.55, 0.5, 0.44), clamp(rut, 0.0, 1.0) * 0.8);
  sd *= 1.0 - 0.45 * ao * (1.0 - smoothstep(shore, shore + 0.1, so) * 0.0);
  // ---- wet sand: darker, and the sky in it, in streaks running down the beach; the sun's glint where it is mirrored
  float wet = 1.0 - smoothstep(shore + 0.05, shore + 0.28 + lobes * 0.6, so);
  vec3 wc = sd * vec3(0.5, 0.48, 0.47) * (1.0 + 0.4 * Lg);
  float sheen = 0.32 + 0.5 * smoothstep(0.25, 0.85, stk);
  wc += mir * sheen * 0.72;
  float glint = exp(-sq((hit.x - uSun.z) / 0.3) - sq((hit.y - 0.29) / 0.06)) * uSun.y;
  wc += cSunSky * glint * smoothstep(0.35, 0.9, stk) * 0.9;
  wc += cSunSky * exp(-sq((su - uSun.z - 0.4) / 0.34)) * smoothstep(0.4, 0.85, stk) * uSun.y * 0.9;      // (the sun's path down the wet sand)
  sd = mix(sd, wc, wet);
  // ---- the sea: the sky's slate in it far out, olive nearer, milky where it shoals; far rollers coming in; churned
  // white behind a broken wave; and the wash
  vec3 cs = mix(mix(cSeaNear, cSeaMid, smoothstep(shore, shore - 0.18, so)), cSeaFar, smoothstep(0.3, 0.02, so)) * (0.76 + 0.46 * tw.r);
  cs = mix(cs, mir, 0.3 * ra * (0.5 + 0.5 * smoothstep(0.35, 0.0, so)));
  float roll = fract(so / 0.1 - uTime * 0.045 + 0.3 * sin(su * 1.7)), rl = smoothstep(0.0, 0.05, roll) * (1.0 - smoothstep(0.05, 0.16, roll)) * smoothstep(0.55, 0.75, tw.a) * (1.0 - smoothstep(0.08, 0.36, so));
  cs = mix(cs, cFoam * 0.92, rl * 0.6);
  float churn = max(w0.z * smoothstep(w0.x - 0.26, w0.x - 0.1, so) * (1.0 - smoothstep(w0.x, w0.x + 0.06, so)) * (1.0 - smoothstep(0.7, 0.95, p0)), w1.z * smoothstep(w1.x - 0.26, w1.x - 0.1, so) * (1.0 - smoothstep(w1.x, w1.x + 0.06, so)) * (1.0 - smoothstep(0.7, 0.95, p1)));
  float lace = smoothstep(0.46, 0.66, texture2D(tSea, vec2(su / 0.6 + 0.3, (so - 0.5 * run) / 0.22)).r);
  cs = mix(cs, cFoam * 0.9, smoothstep(0.8, 0.9, tw.a) * 0.25);
  cs = mix(cs, mix(cFoamSh, cFoam, tw.r), churn * (0.2 + 0.8 * lace) * 0.8);
  // (the surf round the rocks that stand in it)
  for (int i = 0; i < ${ROCKS.length}; i++) { vec4 r = uRk[i]; if (r.z < 0.002) continue; float d = length((st - r.xy) * vec2(1.0, 1.2)) / r.z; cs = mix(cs, mix(cFoamSh, cFoam, tw.r), smoothstep(1.55, 1.05, d) * smoothstep(0.4, 0.7, lace + 0.3 * tw.a) * 0.7); }
  // ---- where the squall's foot is on the water: darker, roughened (the sky goes out of it), pocked by its drops
  float front = -0.04 + 0.5 * uCur.w;
  float rainF = curSide(su - so * 0.3) * smoothstep(0.05, 0.25, uCur.w) * (1.0 - smoothstep(front - 0.06, front + 0.02, so + (tw.a - 0.6) * 0.08));
  float ruffle = smoothstep(front - 0.1, front - 0.02, so) * (1.0 - smoothstep(front - 0.02, front + 0.02, so + (tw.a - 0.6) * 0.08));
  cs = mix(cs, cs * vec3(0.48, 0.48, 0.55), rainF * (0.85 + 0.15 * ruffle));
  if (rainF > 0.01) {
    vec2 gq = st / 0.035, id = floor(gq); float h1 = h21(id), h2 = h21(id + 7.3);
    float ph = fract(uTime * mix(1.3, 0.6, uCalm) * (1.0 + h2) + h1 * 5.0), r = length(fract(gq) - 0.5 + (vec2(h1, h2) - 0.5) * 0.5);
    float ring = smoothstep(0.07, 0.0, abs(r - ph * 0.42)) * (1.0 - ph);
    cs = mix(cs, cRainLt * 1.3, ring * rainF * 0.75);
  }
  float lip = smoothstep(0.022, 0.0, edge - so) * step(shore + 0.012, run);
  vec3 film = mix(mix(cWash, mir, 0.35 * ra), cFoam, max(lace * 0.8, lip));
  vec3 c = mix(sd, cs, deep);
  c = mix(c, film, water * (1.0 - deep) * mix(0.3 + 0.6 * max(lace, lip), 0.12 + 0.5 * lip, thin));
  fCol = c;
  }
}
if (fA < 0.02) discard;
fCol *= uRoom;`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'squall-ground2';
    this.ground = new THREE.Mesh(g, m); this.ground.renderOrder = 5;
    L.add(this.ground);
    Object.assign(u, L.mirrored(this.ground));
  },

  // ---------------------------------------------------------------- the rocks: smooth rounded bodies, glazed
  buildRocks(L, col) {
    const C = { shade: col('#3a2a1a', 0.12), body: col('#5a4329', 0.12), lit: col('#7f6444', 0.12), top: col('#a08a66', 0.1) };
    this.rockC = C;
    // his light on them: from above, and from the left; warm umber all through, a warm soft light on top
    const paintAt = (nx, ny, nz, foot, out) => {
      const l = -0.45 * nx + 0.82 * ny + 0.2 * nz;
      out.copy(C.shade).lerp(C.body, sm(clamp01((l + 0.45) * 1.5))).lerp(C.lit, sm(clamp01((l - 0.15) * 1.6)));
      out.lerp(C.top, sm(clamp01((ny - 0.72 + 0.2 * nx) / 0.25)) * 0.55);
      if (foot) out.multiplyScalar(0.62);
      return out;
    };
    this.paintAt = paintAt;
    // a body: a ball swelled into a boulder, flat underneath where it is sunk in the sand; its normals smoothed (no
    // facets: his are rounded, the paint smooth over them)
    const body = (detail, seed, flat = false) => {
      const g = shape.ball(1, 0xffffff, detail), p = g.attributes.position, n = g.attributes.normal, cl = g.attributes.color, N = p.count;
      for (let i = 0; i < N; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
        const k = 1 + 0.13 * Math.sin(x * 2.4 + z * 1.7 + seed) + 0.07 * Math.sin(y * 3.4 - x * 2.1 + seed * 1.7) + 0.03 * Math.sin(z * 5.3 + y * 4.1 + seed * 2.3) + 0.08 * Math.max(0, x * Math.cos(seed) + z * Math.sin(seed));
        let yy = y < -0.3 ? -0.3 + (y + 0.3) * 0.25 : y; if (flat && yy > 0.45) yy = 0.45 + (yy - 0.45) * 0.35;
        p.setXYZ(i, x * k, (yy * k + 0.3) / 1.3, z * k);       // (its foot at about 0, its top at about 1)
      }
      const acc = new Map(), key = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (let f = 0; f < N; f += 3) {
        a.fromBufferAttribute(p, f); b.fromBufferAttribute(p, f + 1); c.fromBufferAttribute(p, f + 2);
        b.sub(a); c.sub(a); b.cross(c);
        for (let j = 0; j < 3; j++) { const kk = key(f + j), s = acc.get(kk); if (s) s.add(b); else acc.set(kk, b.clone()); }
      }
      const cc = new THREE.Color();
      for (let i = 0; i < N; i++) {
        const v = acc.get(key(i)).clone().normalize(); n.setXYZ(i, v.x, v.y, v.z);
        paintAt(v.x, v.y, v.z, p.getY(i) < 0.2, cc); const w = 0.93 + 0.1 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7 + seed); cl.setXYZ(i, cc.r * w, cc.g * w, cc.b * w);
      }
      return g;
    };
    const rig = this.rig = L.rig(ROCKS.length, LOW ? 3000 : 12000, L.paint({ rough: 0.9, glow: 0.16 }));
    const gs = [rig.geo(body(LOW ? 2 : 3, 0.7)), rig.geo(body(LOW ? 2 : 3, 2.9)), rig.geo(body(LOW ? 2 : 3, 4.3, true))];
    {
      const m = rig.mesh.material, prev = m.onBeforeCompile, key = m.customProgramCacheKey;
      const ru = this.ru = { cRockTop: { value: C.top.clone() }, uRoomL: { value: 1 } };
      m.onBeforeCompile = (sh, r) => {
        prev.call(m, sh, r); Object.assign(sh.uniforms, ru);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 cRockTop; uniform float uRoomL;
float rkH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float rkN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rkH(i), rkH(i + vec3(1, 0, 0)), f.x), mix(rkH(i + vec3(0, 1, 0)), rkH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(rkH(i + vec3(0, 0, 1)), rkH(i + vec3(1, 0, 1)), f.x), mix(rkH(i + vec3(0, 1, 1)), rkH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
          .replace('#include <lights_physical_fragment>', `{
  // (his touches: small dabs, close in tone, lying on the surface; a warm glaze where it faces up; darker in the shade)
  float d1 = rkN(lifeP * 38.0), d2 = rkN(lifeP * 83.0 + 3.1), dab = smoothstep(0.38, 0.62, d1) * 0.65 + 0.35 * d2;
  vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float fu = dot(normal, upV);
  float k = (0.86 + 0.24 * dab) * mix(0.6, 1.0, smoothstep(-0.45, 0.4, fu));
  float top = smoothstep(0.5, 0.92, fu) * (0.55 + 0.45 * d1);
  diffuseColor.rgb = mix(diffuseColor.rgb * k, cRockTop, top * 0.42);
  totalEmissiveRadiance = mix(totalEmissiveRadiance * k, cRockTop * 0.4, top * 0.3) * uRoomL;
}
#include <lights_physical_fragment>`);
      };
      m.customProgramCacheKey = () => key() + '|squall-rock';
      m.needsUpdate = true;
    }
    const R = rng(185185 * 5);
    this.rocks = ROCKS.map(([u, o, A, Cz, B, turn, which]) => {
      // (the paint on it lies on its surface, in its own shader below; only its outline on the shaded side, away from
      // his light, is broken by a few dark dabs of the shadow colour)
      const dabs = [], cs = Math.cos(turn), sn = Math.sin(turn), n = A > 0.15 ? 9 : 4, flat = which === 2;
      const at = (x, y, z, r, s, c, al) => {
        const yy = Math.max(-0.3, y), yf = flat && yy > 0.45 ? 0.45 + (yy - 0.45) * 0.35 : yy;
        const lx = x * A * r, ly = ((yf + 0.3) / 1.3) * B * r, lz = z * Cz * r;
        dabs.push({ u: lx * cs + lz * sn, o: -lx * sn + lz * cs, y: ly, s, spin: R() * TAU, c, al });
      };
      for (let j = 0; j < n; j++) {
        // (round its right-hand side and low down, where it turns away from the light: the edge as the eye sees it)
        const a = -0.9 + 1.9 * R(), y = Math.sin(a) * 0.9, x = Math.cos(a) * (0.75 + 0.25 * R()), z = Math.sqrt(Math.max(0, 1 - x * x - y * y)) * (R() < 0.5 ? 0.4 : -0.2);
        const c = C.shade.clone().multiplyScalar(0.55 + 0.25 * R());
        at(x, y, z, 1.0, Math.min(A, Cz, B) * (0.22 + 0.16 * R()), c, 0.85);
      }
      return { u, o, A, Cz, B, turn, id: rig.add(gs[which]), dabs, d: o + 0.25 * Math.abs(u) };
    });
  },

  // ---------------------------------------------------------------- the gulls' ways, the spray's numbers, the rain's streaks
  buildScene(L, col) {
    const R = () => L.rand();
    this.white = col('#ece8e0', 0.05); this.under = col('#9e9a93', 0.1); this.sail = col('#ecd6b6', 0.1); this.foamC = col('#f2ece0', 0.06); this.foamSh = col('#b4ad9e', 0.1);
    this.rainC = col('#4c4854', 0.15);
    // the gulls: low over the surf, in from the right ahead of the weather, along to the left and round
    const pts = [[1.85, 0.2, 0.42], [1.0, 0.15, 0.34], [0.1, 0.19, 0.38], [-0.6, 0.24, 0.46], [-0.95, 0.3, 0.42], [-0.7, 0.28, 0.6], [0.1, 0.22, 0.6], [0.9, 0.2, 0.55], [1.55, 0.24, 0.5]];
    this.loop = flight(pts.map(([u, hh, o]) => new THREE.Vector3(this.X(u, o), L.y + hh, this.Z(u, o))), { closed: true });
    this.gulls = Array.from({ length: N_GULL }, (_, i) => ({ lag: i * 0.24 + R() * 0.16, side: (R() - 0.5) * 0.16, up: (R() - 0.5) * 0.08, ph: R() * TAU, rate: 0.9 + 0.25 * R(), s: 0.85 + 0.3 * R(), home: (i / (N_GULL - 1) - 0.5) * 1.6, p: new THREE.Vector3(), d: new THREE.Vector3() }));
    this.spray = Array.from({ length: N_SPRAY * 2 }, (_, i) => ({ k: i % 2, u: -HALF * 0.85 + 1.7 * HALF * (Math.floor(i / 2) + R()) / N_SPRAY, a: R(), b: R(), c: R() }));
    // (against the right-hand rock as the broken wave reaches it; round his boulder in the breaker as the crest goes over it)
    this.rockSpray = [...Array.from({ length: 5 }, (_, i) => ({ u: 1.08 + 0.4 * i / 4 + 0.05 * R(), o: 0.47, p0: 0.56, up: 0.4, s: 1, a: R(), b: R(), c: R() })),
      ...Array.from({ length: 7 }, (_, i) => ({ u: -0.56 + 0.28 * i / 6 + 0.03 * R(), o: 0.31 + 0.06 * R(), p0: 0.34, up: 0.55, s: 1.5, a: R(), b: R(), c: R() }))];
    this.rain = Array.from({ length: N_RAIN }, () => ({ a: R(), b: R(), c: R(), d: R() }));
    const sx = -0.45, so = 0.15, sl = Math.hypot(sx, 1, so);
    this.fall = new THREE.Vector3((L.tx * sx + L.nx * so) / sl, -1 / sl, (L.tz * sx + L.nz * so) / sl);
  },

  makeScore(L) {
    const s = score(L);
    // the gulls: a herring gull's long call, falling, and again
    const cry = (t, f = 1) => { s.note(t, 1650 * f, 0.16, { type: 'sine', vol: 0.01, to: 1180 * f, attack: 0.02 }); s.note(t + 0.2, 1560 * f, 0.3, { type: 'sine', vol: 0.012, to: 980 * f, attack: 0.02 }); };
    cry(T_GULL + 0.5); cry(T_GULL + 1.4, 1.07); cry(T_GULL + 2.9, 0.95);
    s.loop(7.3, 5.7, [{ t: 0, f: 1600, d: 0.18, type: 'sine', vol: 0.008, to: 1150, attack: 0.02 }, { t: 0.22, f: 1500, d: 0.3, type: 'sine', vol: 0.01, to: 960, attack: 0.02 }]);
    return s.done();
  },

  hideAll() {
    this.cards.mesh.count = 0; this.cards.mesh.visible = false; this.rig.mesh.visible = false;
    const u = this.gu; u.uSpread.value = 0; u.uSurf.value = 0; u.uSky.value = 0; u.uCur.value.z = 0; u.uCur.value.w = 0; u.uSun.value.y = 0; u.uSun.value.w = 0;
    for (const r of u.uRk.value) r.set(0, 0, 0, 0);
    this.ground.material.visible = false;
  },
  quietAll() { for (const l of [this.surf, this.hiss, this.rainS, this.windS]) l.set(0); },
  start(L, resumed) { if (!resumed) this.hideAll(); this.band.from(L.t); this.ground.material.visible = true; this.rig.mesh.visible = true; },
  back(L) { this.bT = L.t; },
  end(L) { this.hideAll(); this.quietAll(); },
  reset(L) { this.hideAll(); this.quietAll(); },

  // The squall at show-time t: k how much of it there is; ul, ur its left and right ends along the coast; near how far
  // its foot has come off the horizon towards you (0..1); sun the low sun under the bank's end, strengthening the light
  // that lies on the middle of the beach all along; rake how far that light has come in across it from the left.
  curAt(t, o) {
    const q = t - CUR.t0; o.k = 0; o.ul = 1.45; o.ur = 2.4; o.near = 0; o.sun = 0; o.rake = -1.6;
    if (q < 0) return o;
    const tau = q - Math.floor(q / CUR.P) * CUR.P;
    o.k = sm(tau / 1.8) * (1 - sm((tau - 10.6) / 2.0));
    o.ul = 1.45 - 2.45 * ease.inOut(ramp(tau, 0.2, 5.8)) - 0.85 * ease.in(ramp(tau, 9.2, 12.6));
    o.ur = 2.4 - 2.6 * ease.in(ramp(tau, 9.6, 12.6));
    o.near = ease.inOut(ramp(tau, 1.4, 5.9)) * (1 - ease.inOut(ramp(tau, 9.6, 12.4)));
    o.sun = sm(ramp(tau, 2.4, 6.2)) * (1 - sm(ramp(tau, 10.0, 12.8)));
    o.rake = -1.6 + 2.8 * ease.inOut(ramp(tau, 2.4, 6.4));
    return o;
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return', ret = L.ret;
    const t = showing ? L.t : (this.bT || 0) + ret * 2, gu = this.gu, cam = L.k.G.camera, S = this.cards, calm = L.calm, X = this.X, Z = this.Z, y0 = L.y;
    // ---- the beach: out from the wall; back to it. His sky comes up on the wall.
    const spread = showing ? ease.out(ramp(t, 0.05, 1.9)) : 1 - ease.inOut(ramp(ret, 0.25, 1.0)), gone = back ? ease.inOut(ramp(ret, 0.0, 0.6)) : 0, live = 1 - gone;
    gu.uTime.value = t; gu.uSpread.value = spread; gu.uCalm.value = calm ? 1 : 0;
    gu.uSurf.value = showing ? sm(ramp(t, 0.5, 1.9)) : live;
    gu.uSky.value = showing ? sm(ramp(t, 0.15, 1.6)) : 1 - ease.inOut(ramp(ret, 0.05, 0.85));
    // ---- the squall, and the light
    const C = this.curAt(t, this.cv), room = 0.16 + 0.84 * clamp01(L.art.lit == null ? 1 : L.art.lit);
    gu.uRoom.value = room; this.cards.u.uRoom.value = room;
    gu.uCur.value.set(C.ul, C.ur, C.k * live, C.near * live);
    const sun = C.sun * live * sm(ramp(spread, 0.6, 1));
    gu.uSun.value.set(C.rake, sun, Math.min(C.rake - 0.65, -1.32), 0.62 * sm(ramp(t, 0.3, 1.8)) * (showing ? 1 : live));
    this.rig.mesh.material.emissiveIntensity = 0.12 + 0.24 * sun;
    this.ru.uRoomL.value = room;      // (the rocks' lit sides warm as the sun comes)
    S.begin();
    // ---- the rocks, up out of the sand as it reaches them, and the paint over them
    const reach = spread * 1.6, rig = this.rig, sv = this.sv, yaw = L.yawOut;
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], k = ease.outBack(clamp01((reach - r.d) / 0.34)), on = k > 0.01; rig.show(r.id, on);
      if (!on) { gu.uRk.value[i].set(0, 0, 0, 0); continue; }
      const sink = r.B * 1.05 * (1 - Math.min(1, k)), a = Math.min(1, k * 1.5);
      rig.put(r.id, X(r.u, r.o), y0 - sink, Z(r.u, r.o), yaw + r.turn, 0, 0, sv.set(r.A, r.B, r.Cz));
      gu.uRk.value[i].set(r.u, r.o, Math.max(r.A, r.Cz) * Math.min(1, k), r.B * Math.min(1, k));
      for (const d of r.dabs) S.bb(X(r.u + d.u, r.o + d.o), y0 - sink + d.y, Z(r.u + d.u, r.o + d.o), d.s, d.s * 0.8, MARK.dab, a * d.al, d.spin, d.c);
    }
    // ---- the squall's foot on the sea: its streaks, slanting, darker than what is behind them
    const vk = C.k * live, near = C.near * live;
    if (vk > 0.02 && near > 0.06) {
      const u0 = Math.max(C.ul, -HALF), u1 = Math.min(C.ur, HALF), span = u1 - u0, front = -0.04 + 0.5 * near, F = this.fall;
      if (span > 0.05) for (const q of this.rain) {
        const p = fr(t * (calm ? 0.5 : 1.0) * (0.8 + 0.4 * q.c) + q.a * 7.0), top = 0.26 + 0.14 * q.d, len = 0.07 + 0.08 * q.d, fall = top * p;
        const u = u0 + span * q.a + 0.45 * fall / 1.1, o = front - 0.13 * q.b - 0.02 - 0.15 * fall / 1.1, hc = top - fall;
        const al = vk * sm(near / 0.4) * 0.55 * sm(p / 0.2) * (1 - sm((p - 0.82) / 0.18)) * sm((u - u0) / 0.2) * sm((u1 - u) / 0.2);
        S.ax(X(u, o), y0 + hc, Z(u, o), F.x * len, F.y * len, F.z * len, 0.008 + 0.006 * q.c, MARK.streak, al, this.rainC);
      }
    }
    // ---- the boat, far out, running along the horizon to the left, ahead of the weather
    {
      const tb = fr(t / 13) * 13, bu = 0.35 - 0.12 * tb, a = sm(ramp(t, 0.9, 1.9)) * sm(ramp(tb, 0, 1.2)) * live * (1 - sm(ramp(-bu, 1.0, 1.2))) * sm(ramp(spread, 0.5, 0.9));
      if (a > 0.01) { const rock = calm ? 0 : 0.05 * Math.sin(t * 1.3), bw = 0.15, bh = 0.15; S.quad(X(bu, 0.04), y0 + 0.08 + (calm ? 0 : 0.005 * Math.sin(t * 1.9)), Z(bu, 0.04), L.tx * bw, -rock * bw, L.tz * bw, L.tx * rock * bh, bh, L.tz * rock * bh, MARK.boat, a, this.sail); }
    }
    // ---- the gulls
    this.stepGulls(L, t, back, ret, S, calm);
    // ---- the white bursting up and out where a wave breaks (most where the big one curls), and against the right-hand rock
    const wv = this.wv, surf = gu.uSurf.value; let crash = 0, swell = 0;
    for (const q of this.spray) {
      waveAt(q.k, q.u, t, wv); const tau = (wv.pb - 0.38) * WAVE.P; if (tau < 0 || tau > 0.9 || surf < 0.3) continue;
      const big = curl(q.u), tt = tau * (0.75 + 0.5 * q.a), hh = 0.03 + WAVE.H * big * (0.75 - 0.3 * tt) + (0.3 + 0.45 * q.b) * big * tt - 2.4 * tt * tt; if (hh < 0.02) continue;
      const uu = q.u - (0.06 + 0.12 * q.c) * tt, oo = wv.c + 0.04 + (0.1 + 0.14 * q.c) * tt, sz = (0.045 + 0.06 * q.b) * Math.pow(big, 1.7) * (0.75 + 0.9 * tt), al = 0.88 * surf * (1 - tt / 0.9) * sm(tt / 0.06);
      S.bb(X(uu, oo), y0 + hh, Z(uu, oo), sz * 1.25, sz, MARK.burst, al, (q.a - 0.5) * 0.8, q.b > 0.4 ? this.foamC : this.foamSh);
      if (q.c > 0.45) S.bb(X(uu - 0.03, oo + 0.02), y0 + hh + sz * 0.6, Z(uu - 0.03, oo + 0.02), sz * 0.3, sz * 0.24, MARK.dot, al * 0.8, 0, this.foamC);
    }
    for (const q of this.rockSpray) {
      waveAt(0, q.u, t, wv); let tau = (wv.pb - q.p0) * WAVE.P; waveAt(1, q.u, t, this.wv2 || (this.wv2 = {})); const tau1 = (this.wv2.pb - q.p0) * WAVE.P; if (tau < 0 || tau > 0.9) tau = tau1;
      if (tau < 0 || tau > 0.9 || surf < 0.3) continue;
      const tt = tau * (0.8 + 0.4 * q.a), hh = 0.06 + (q.up + 0.3 * q.b) * tt - 2.3 * tt * tt; if (hh < 0.03) continue;
      const uu = q.u + (q.c - 0.5) * 0.12 * tt, oo = q.o + 0.06 * tt, sz = (0.05 + 0.04 * q.b) * q.s * (0.7 + 0.8 * tt);
      S.bb(X(uu, oo), y0 + hh, Z(uu, oo), sz * 1.2, sz, MARK.burst, 0.8 * surf * (1 - tt / 0.9) * sm(tt / 0.06), (q.a - 0.5) * 0.8, this.foamC);
    }
    for (let k = 0; k < 2; k++) { const p = fr(t / WAVE.P + 0.5 * k); crash = Math.max(crash, Math.exp(-(((p - 0.45) / 0.1) ** 2))); swell = Math.max(swell, Math.exp(-(((p - 0.32) / 0.2) ** 2))); }
    S.flush(cam);
    // ---- words, and sound
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    if (showing) this.band.play(t);
    if (L.quiet) { this.quietAll(); return; }
    const nearCam = Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 12);
    this.surf.set((0.012 + 0.016 * swell + 0.02 * crash * (calm ? 0.6 : 1)) * surf * nearCam); this.hiss.set((0.004 + 0.014 * crash) * surf * nearCam);
    this.rainS.set(0.022 * vk * (0.2 + 0.8 * near) * nearCam); this.windS.set((0.006 + 0.016 * vk * (0.4 + 0.6 * near)) * surf * nearCam);
  },

  // The gulls: each along the loop behind the first, a little to one side and above or below; a few beats and a glide.
  // Flecks: about 0.1 m across, white above and grey beneath (seen from below, they are grey).
  stepGulls(L, t, back, ret, S, calm) {
    const len = this.loop.length, sp = 0.62, y0 = L.y, cy = L.k.G.camera.position.y;
    for (const g of this.gulls) {
      const tg = t - T_GULL - g.lag; if (tg < 0) continue;
      const s = tg * sp / len; this.loop.at(s, g.p); this.loop.dir(s, g.d);
      let hx = g.d.x, hz = g.d.z; const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
      const bank = this.loop.bank(s) * 0.5, wob = calm ? 0 : 0.012 * Math.sin(t * 1.7 + g.ph);
      let px = g.p.x - hz * g.side, py = g.p.y + g.up + wob, pz = g.p.z + hx * g.side, a = sm(tg / 0.45), sc = g.s;
      if (back) {
        // away: out over the sea, into his sky on the wall, smaller, and gone
        const k = ease.inOut(ramp(ret, 0.02 + 0.2 * (g.lag / 3), 0.86)), tx = this.X(g.home, -0.02), tz = this.Z(g.home, -0.02), ty = y0 + 0.45;
        hx += (tx - px) * k * 2; hz += (tz - pz) * k * 2; const l2 = Math.hypot(hx, hz) || 1; hx /= l2; hz /= l2;
        px += (tx - px) * k; pz += (tz - pz) * k; py += (ty - py) * k; sc *= 1 - 0.6 * k; a *= 1 - sm((k - 0.6) / 0.35);
      }
      if (a <= 0.01) continue;
      const beat = t * (calm ? 1.6 : 3.1) * TAU * g.rate + g.ph, cyc = fr(t * 0.23 * g.rate + g.ph), fl = calm ? 0.35 : 1 - sm((cyc - 0.56) / 0.12) * (1 - sm((cyc - 0.9) / 0.1));
      const ai = 0.16 + 0.5 * fl * Math.sin(beat), ao = (0.16 - 0.3) * (1 - fl) + fl * (ai - 0.2 + 0.5 * Math.sin(beat - 1.1));
      const sx = -hz, sz = hx, c = cy < py ? this.under : this.white;
      S.ax(px, py, pz, hx * 0.045 * sc, 0.004 * sc, hz * 0.045 * sc, 0.018 * sc, MARK.body, a, c);
      for (let side = -1; side <= 1; side += 2) {
        const ci = Math.cos(ai + side * bank), si = Math.sin(ai + side * bank), co = Math.cos(ao + side * bank), so = Math.sin(ao + side * bank), Li = 0.022 * sc, Lo = 0.028 * sc;
        const ix = sx * side * ci * Li, iy = si * Li, iz = sz * side * ci * Li, rx = px + sx * side * 0.003 * sc + hx * 0.004 * sc, rz = pz + sz * side * 0.003 * sc + hz * 0.004 * sc;
        S.quad(rx + ix / 2, py + 0.0015 + iy / 2, rz + iz / 2, ix, iy, iz, hx * 0.02 * sc, 0, hz * 0.02 * sc, MARK.wingIn, a, c);
        const ox = (sx * side * co - hx * 0.28) * Lo, oy = so * Lo, oz = (sz * side * co - hz * 0.28) * Lo;
        S.quad(rx + ix + ox / 2, py + 0.0015 + iy + oy / 2, rz + iz + oz / 2, ox, oy, oz, hx * 0.017 * sc, 0, hz * 0.017 * sc, MARK.wingOut, a, c);
      }
    }
  },
});
