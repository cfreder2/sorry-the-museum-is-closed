// Ghasi's sky and ground, made into things in the room: for src/life/49195-bhim-singh-in-procession.js (Maharana Bhim
// Singh in Procession, Mewar, about 1820) and the rain cloud that gets out of it (src/escape/raincloud.js).
//
// The painter's manner, as the top of his page has it: the clouds are flat heaps of deep indigo, laid on thick and a
// little unevenly (paler blue drags through it where the brush ran thin), each heap's edge a chain of small round
// scallops picked out in a hair-line of gold, and inside it a curl, the same scalloped gold line turning in on itself.
// Under them, on his green, small clumps: pink rounded lobes splayed on the ground with a crinkled heap of gold leaf on
// top and a dark green shadow round their foot; and along his horizon, tufts of long pointed dark leaves. Nothing is
// modelled by light. So everything here is a flat painted card cut from one sheet, turned to the eye.
//
//   paintSheet(low)      a generator: paints the sheet a cloud at a time (yield between) and returns its texture
//   sheetNow(low)        the sheet at once (the escapee, if the show has not painted it); keepSheet(tex) shares the show's
//   rect(name)           a cell of the sheet (CELLS: cloud0-5, clump0-3, tuft0-3) as the cards want it
//   Cards(n, map)        n flat cards in one draw call (an instanced quad): set(i, p, r, s, d), put(), dyn(), flush()
//   rainMesh(n, nc)      n drops of his rain (fine straight silver lines) and their rings on the floor, falling from nc
//                        clouds, all in the shader; m.userData.u = { uT, uCA (x, bottom, z, width), uCB (rain, -, -, -),
//                        uFloor, uWind (slant along and out, per metre of fall), uAlong, uOut, uK }
//   CLOUD, PLANT         the hexes, from the page
import * as THREE from 'three';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2;
export const CLOUD = { ink: '#1a2b5a', deep: '#111c40', mid: '#2f4c86', pale: '#6a8cc4', gold: '#d6b25a', gold2: '#f2dea0', white: '#e9ecef' };
export const PLANT = { leaf: '#1d3819', leaf2: '#35612c', rib: '#4f8240', pink: '#d9aba2', pink2: '#f4e2dc', rose: '#9a6560', gold: '#b8963f', gold2: '#ead38c', gold3: '#5d4718', shade: '#223b1d' };

// The sheet: 1024 x 512 (half that where memory is short). Six clouds, 256 x 192 each, in the top two rows (four, then
// two); then four clumps, 128 x 96, and four tufts, 128 x 128.
const SW = 1024, SH = 512;
export const CELLS = (() => {
  const c = {};
  for (let i = 0; i < 6; i++) c['cloud' + i] = [(i % 4) * 256, Math.floor(i / 4) * 192, 256, 192];
  for (let j = 0; j < 3; j++) c['clump' + j] = [512 + j * 128, 192, 128, 96];
  c.clump3 = [896, 192, 128, 96];
  for (let j = 0; j < 4; j++) c['tuft' + j] = [j * 128, 384, 128, 128];
  return c;
})();
// (a cell as the shader wants it: u0, v0 (from the bottom: a canvas texture is flipped), du, dv)
export const rect = name => { const [x, y, w, h] = CELLS[name]; return [x / SW, 1 - (y + h) / SH, w / SW, h / SH]; };

// ------------------------------------------------------------------ painting --
// One heap of cloud, about (cx, cy), rx by ry: an outline that is a chain of small scallops (b0, their radius), flat
// indigo, the thin places paler, perhaps a curl inside drawn with the same scalloped line (turn: 1 or -1, 0 for none),
// and the gold hair-line (line, its width) over every scallop.
function heap(g, cx, cy, rx, ry, b0, line, R, turn) {
  const w = rx / 0.29, h = ry / 0.29;
  // the heap: rounder on top, flatter underneath, with a lobe or two standing up
  const ph = [R() * TAU, R() * TAU, R() * TAU], amp = [0.08 + R() * 0.05, 0.05 + R() * 0.04, 0.03];
  const P = th => {
    let r = 1 + amp[0] * Math.sin(2 * th + ph[0]) + amp[1] * Math.sin(3 * th + ph[1]) + amp[2] * Math.sin(5 * th + ph[2]);
    const s = Math.sin(th), under = s > 0 ? 1 - 0.32 * Math.pow(s, 1.6) : 1;      // (canvas y down: s > 0 is underneath)
    return [cx + Math.cos(th) * rx * r, cy + s * ry * r * under];
  };
  // the scallops round the edge: small bumps, centred a little outside the outline, close enough to overlap
  const bumps = [];
  let th = R() * TAU; const end = th + TAU;
  while (th < end - 0.05) {
    const [x, y] = P(th), [x2, y2] = P(th + 0.01), tx = x2 - x, ty = y2 - y, tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl;
    const b = b0 * (0.8 + 0.4 * R()) * (Math.sin(th) > 0.4 ? 0.85 : 1.05);
    bumps.push({ x: x + nx * b * 0.35, y: y + ny * b * 0.35, b, nx, ny });
    // (the next one along by about one and a third of this one's radius, in arc)
    const step = (b * 1.32) / Math.max(1, Math.hypot(Math.cos(th) * rx, Math.sin(th) * ry));
    th += step;
  }
  const body = () => { g.beginPath(); for (let i = 0; i <= 64; i++) { const [x, y] = P(i / 64 * TAU); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); for (const q of bumps) { g.moveTo(q.x + q.b, q.y); g.arc(q.x, q.y, q.b, 0, TAU); } };
  g.save();
  // the flat indigo
  g.fillStyle = CLOUD.ink; body(); g.fill('nonzero');
  g.clip('nonzero');
  // where the brush ran thin: paler blue dragged through, mostly low and towards one side (his clouds are lit from below
  // by the pale sky, not modelled)
  for (let k = 0; k < 24; k++) {
    // (each a soft arc round the heap's middle, as the brush went round it)
    const rr = (0.25 + 0.7 * R()), a0 = R() * TAU, span = 0.5 + 0.9 * R();
    g.strokeStyle = R() < 0.6 ? CLOUD.mid : CLOUD.pale; g.globalAlpha = 0.1 + 0.2 * R(); g.lineCap = 'round';
    g.lineWidth = h * (0.035 + 0.06 * R()); g.beginPath(); g.ellipse(cx + (R() - 0.5) * rx * 0.3, cy + ry * 0.12, rx * rr, ry * rr * 0.9, 0, a0, a0 + span); g.stroke();
  }
  // and darker where it lies thick
  for (let k = 0; k < 10; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.8; g.fillStyle = CLOUD.deep; g.globalAlpha = 0.18 + 0.2 * R(); g.beginPath(); g.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d - ry * 0.2, w * (0.05 + 0.07 * R()), h * (0.04 + 0.05 * R()), R() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  // the curl: from the heap's edge a scalloped line turning in on itself, three quarters of a turn or so (to the left or
  // the right, as his turn), in its upper part
  const r0 = Math.min(rx, ry) * (0.72 + R() * 0.06), sx = cx + turn * rx * (0.04 + R() * 0.06), sy = cy - ry * (0.0 + R() * 0.08);
  const curl = [], span = turn ? TAU * (0.6 + R() * 0.12) : 0;
  for (let a = 0, r = r0; a < span; ) {
    const ang = -Math.PI / 2 - turn * Math.PI * 0.35 + turn * a, x = sx + Math.cos(ang) * r * 1.2, y = sy + Math.sin(ang) * r * 0.85, bb = Math.max(2.2, r * 0.2);
    curl.push({ x, y, b: bb, nx: Math.cos(ang), ny: Math.sin(ang) });
    const st = (bb * 1.3) / Math.max(4, r); a += st; r = r0 * (1 - 0.5 * a / span);
  }
  g.restore();
  // the gold: a hair-line over the outward half of each scallop, a paler gold along it where it catches
  const scallop = (list, col, wid, sweep) => {
    g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round';
    for (const q of list) { const a = Math.atan2(q.ny, q.nx); g.beginPath(); g.arc(q.x, q.y, q.b, a - sweep, a + sweep); g.stroke(); }
  };
  scallop(bumps, CLOUD.gold, line * 1.25, 1.45);
  scallop(bumps, CLOUD.gold2, line * 0.5, 1.05);
  scallop(curl, CLOUD.gold, line, 1.3);
  scallop(curl, CLOUD.gold2, line * 0.4, 0.9);
  // a few of his flecks of white, where the gold has a white line inside it
  g.strokeStyle = CLOUD.white; g.globalAlpha = 0.5; g.lineWidth = line * 0.45;
  for (const q of bumps) if (R() < 0.18) { const a = Math.atan2(q.ny, q.nx); g.beginPath(); g.arc(q.x, q.y, q.b - line * 1.3, a - 0.8, a + 0.8); g.stroke(); }
  g.globalAlpha = 1;
}

// A cloud in the cell (x0, y0, w, h), as he heaps them: a big heap with a curl, a smaller one overlapping it low on one
// side and in front of it (its own gold line across the big one's indigo), and a third behind, higher on the other side.
// (One curl to a cloud: two side by side, a big one and a small one, read as a pair of eyes.)
function cloud(g, x0, y0, w, h, R, v) {
  const s = v.turn || 1, line = Math.max(1.1, h * 0.011), cx = x0 + w * 0.5, cy = y0 + h * 0.58, b = h * 0.088;
  heap(g, cx - s * w * 0.13, cy - h * 0.2, w * 0.15, h * 0.17, b * 0.85, line, R, 0);
  heap(g, cx + s * w * 0.04, cy - h * 0.02, w * 0.25, h * 0.24, b, line, R, s);
  heap(g, cx - s * w * 0.21, cy + h * 0.1, w * 0.16, h * 0.16, b * 0.85, line, R, 0);
}

// A clump on his ground: pink rounded lobes splayed on the ground line, a crinkled heap of gold leaf on top, a dark
// green shade round its foot and a few short leaves.
function clump(g, x0, y0, w, h, R) {
  const cx = x0 + w / 2, base = y0 + h * 0.82;
  g.save();
  g.fillStyle = PLANT.shade; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(cx, base + 1, w * 0.44, h * 0.1, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  // short grass round it, his fine dark strokes
  g.strokeStyle = PLANT.leaf; g.lineCap = 'round';
  for (let k = 0; k < 26; k++) { const x = cx + (R() - 0.5) * w * 0.86, l = h * (0.08 + 0.12 * R()), a = (R() - 0.5) * 0.9; g.lineWidth = 1 + R() * 0.8; g.beginPath(); g.moveTo(x, base + 2); g.lineTo(x + Math.sin(a) * l, base + 2 - Math.cos(a) * l); g.stroke(); }
  // a dark leaf or two under it, then the lobes: four to six long rounded tongues splayed out from under the gold, to
  // the sides and towards you, each paler towards its tip, with a fine rose line round it
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; g.fillStyle = PLANT.leaf2; g.beginPath(); g.ellipse(cx + s * w * 0.2, base - h * 0.04, w * 0.2, h * 0.08, s * 0.08, 0, TAU); g.fill(); }
  const n = 4 + Math.floor(R() * 3), ox = cx, oy = base - h * 0.2;
  const dirs = [];
  for (let i = 0; i < n; i++) { const side = i % 2 ? 0 : Math.PI, tilt = (-0.35 + 0.8 * (Math.floor(i / 2) / Math.max(1, Math.ceil(n / 2) - 1))) * (side ? -1 : 1); dirs.push(side + tilt + (R() - 0.5) * 0.12); }
  dirs.sort((p, q) => Math.abs(Math.sin(p)) - Math.abs(Math.sin(q)));      // (those to the sides first, those towards you over them)
  for (const a of dirs) {
    const c = Math.cos(a), sn = Math.sin(a), len = w * (0.22 + 0.06 * R()), th = h * (0.085 + 0.02 * R());
    const lx = ox + c * len * 0.9, ly = oy + sn * len * 0.35 + th * 0.6;
    const gr = g.createLinearGradient(ox, oy, ox + c * len * 1.7, ly + sn * th); gr.addColorStop(0, PLANT.pink); gr.addColorStop(1, PLANT.pink2);
    g.fillStyle = gr; g.beginPath(); g.ellipse(lx, ly, len, th, Math.atan2(sn * 0.35, c), 0, TAU); g.fill();
    g.strokeStyle = PLANT.rose; g.lineWidth = 0.9; g.globalAlpha = 0.8; g.stroke(); g.globalAlpha = 1;
  }
  // the gold: a low crinkled heap
  const gx = cx + (R() - 0.5) * w * 0.08, gy = base - h * 0.25, gw = w * 0.29, gh = h * 0.24;
  // (lumpy all round: leaf laid on in pieces, higher in one or two places)
  const lp = [R() * TAU, R() * TAU, R() * TAU];
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, up = Math.sin(a) < 0 ? 1 : 0.55, r = 1 + 0.14 * Math.sin(a * 3 + lp[0]) + 0.08 * Math.sin(a * 7 + lp[1]) + 0.05 * Math.sin(a * 13 + lp[2]); const x = gx + Math.cos(a) * gw * r, y = gy + Math.sin(a) * gh * r * up; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.closePath();
  g.fillStyle = PLANT.gold; g.fill();
  g.save(); g.clip();
  // (gold leaf: laid in pieces, so it is crinkled, pale where it catches and dark in its cracks)
  for (let k = 0; k < 70; k++) { g.fillStyle = R() < 0.6 ? PLANT.gold2 : PLANT.gold3; g.globalAlpha = 0.3 + 0.55 * R(); const x = gx + (R() - 0.5) * gw * 2, y = gy - gh + R() * gh * 1.6, sz = 2 + R() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sz, y + (R() - 0.5) * 3); g.lineTo(x + sz * 0.5, y + 1.5 + R() * 3); g.closePath(); g.fill(); }
  g.restore(); g.globalAlpha = 1;
  g.strokeStyle = PLANT.gold3; g.lineWidth = 0.8; g.stroke();
  g.restore();
}

// A tuft: long pointed dark leaves from one root, with a pale rib, and a few blades of grass.
function tuft(g, x0, y0, w, h, R) {
  const cx = x0 + w / 2, base = y0 + h * 0.97, n = 6 + Math.floor(R() * 4);
  g.save(); g.lineCap = 'round';
  for (let k = 0; k < 14; k++) { const a = (R() - 0.5) * 1.3, l = h * (0.15 + 0.25 * R()); g.strokeStyle = PLANT.leaf; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(cx + (R() - 0.5) * w * 0.3, base); g.lineTo(cx + Math.sin(a) * l, base - Math.cos(a) * l); g.stroke(); }
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1) - 0.5) * 2, a = s * (0.85 + 0.2 * R()) + (R() - 0.5) * 0.15, len = h * (0.55 + 0.35 * R()) * (1 - 0.25 * Math.abs(s)), wid = w * (0.045 + 0.02 * R());
    const ex = cx + Math.sin(a) * len, ey = base - Math.cos(a) * len * (0.95 - 0.1 * Math.abs(s));
    const mx = cx + Math.sin(a) * len * 0.45 + s * w * 0.04, my = base - Math.cos(a) * len * 0.5;
    const px = Math.cos(a) * wid, py = Math.sin(a) * wid;
    g.fillStyle = R() < 0.5 ? PLANT.leaf : PLANT.leaf2;
    g.beginPath(); g.moveTo(cx - px * 0.4, base); g.quadraticCurveTo(mx - px, my - py, ex, ey); g.quadraticCurveTo(mx + px, my + py, cx + px * 0.4, base); g.closePath(); g.fill();
    g.strokeStyle = PLANT.rib; g.lineWidth = 0.8; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(cx, base); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
}

// The whole sheet, a piece at a time.
export function* paintSheet(low = false) {
  const k = low ? 0.5 : 1, c = document.createElement('canvas'); c.width = SW * k; c.height = SH * k;
  const g = c.getContext('2d'); g.scale(k, k);
  const R = rng(49195);
  const kinds = [{ turn: 1 }, { turn: -1 }, { turn: 1 }, { turn: -1 }, { turn: -1 }, { turn: 1 }];      // (which way each one's curl turns)
  for (let i = 0; i < 6; i++) { const [x, y, w, h] = CELLS['cloud' + i]; g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); cloud(g, x + 6, y + 6, w - 12, h - 12, R, kinds[i]); g.restore(); yield; }
  for (let j = 0; j < 4; j++) { const [x, y, w, h] = CELLS['clump' + j]; clump(g, x + 4, y + 4, w - 8, h - 8, R); }
  yield;
  for (let j = 0; j < 4; j++) { const [x, y, w, h] = CELLS['tuft' + j]; tuft(g, x + 4, y + 4, w - 8, h - 8, R); }
  yield;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
let SHEET = null;
export function sheetNow(low = false) {
  if (SHEET && SHEET.image) return SHEET;
  const it = paintSheet(low); let r; do r = it.next(); while (!r.done);
  return (SHEET = r.value);
}
export function keepSheet(tex) { SHEET = tex; return tex; }

// ------------------------------------------------------------------ the cards --
// n flat cards in one draw call. Each card's four vec4s (fill them, then flush()):
//   p   x, y, z (its middle, or its foot for one that stands), scale
//   r   its cell (rect(name))
//   s   width, height (metres at scale 1), mode (0: turned full to the eye, as a cloud; 1: standing on the floor and
//       turned to the eye about the upright only, as a plant), anchor (0: about its middle, 0.5: about its foot)
//   d   roll (radians, in its own plane), there (0..1: how much of it is painted in; it comes and goes in flecks),
//       light (its brightness), toward (metres nearer the eye, to sit in front of its neighbours)
// u = m.userData.u: uBright, uGlint (the gold catching the light, 0..1), uT (for the glint's travel)
export class Cards {
  constructor(n, map) {
    this.n = n;
    const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.setAttribute('normal', base.attributes.normal);
    this.a = {};
    for (const k of ['p', 'r', 's', 'd']) { const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('a' + k.toUpperCase(), at); this.a[k] = at; }
    g.instanceCount = n;
    const u = { uBright: { value: 0.9 }, uGlint: { value: 0 }, uT: { value: 0 } };
    const m = new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
    m.userData.u = u;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aP, aR, aS, aD; varying vec4 vD; varying vec2 vC; varying vec3 vW;')
        .replace('#include <uv_vertex>', '#ifdef USE_MAP\n  vMapUv = aR.xy + uv * aR.zw;\n#endif\n  vD = aD; vC = uv;')
        .replace('#include <project_vertex>', /* glsl */`
  vec2 cq = position.xy; cq.y += aS.w;
  float cr = cos(aD.x), sr = sin(aD.x); cq = vec2(cq.x * cr - cq.y * sr, cq.x * sr + cq.y * cr);
  vec2 q = cq * aS.xy * aP.w;
  vec4 mvPosition;
  if (aS.z < 0.5) { mvPosition = viewMatrix * vec4(aP.xyz, 1.0); mvPosition.xy += q; vW = aP.xyz + vec3(q, 0.0); }
  else {
    vec3 to = cameraPosition - aP.xyz; vec3 rt = normalize(vec3(to.z, 0.0, -to.x) + vec3(1.0e-5, 0.0, 0.0));
    vec3 wp = aP.xyz + rt * q.x + vec3(0.0, q.y, 0.0); vW = wp;
    mvPosition = viewMatrix * vec4(wp, 1.0);
  }
  mvPosition.xyz += normalize(-mvPosition.xyz) * aD.w;
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uBright, uGlint, uT; varying vec4 vD; varying vec2 vC; varying vec3 vW;')
        .replace('#include <alphatest_fragment>', /* glsl */`#include <alphatest_fragment>
  // (it comes and goes in flecks of paint: a fine unevenness in the card's own space, so the flecks stay on it)
  if (vD.y < 0.999) { vec2 fq = floor(vC * vec2(90.0, 70.0)); float fh = fract(sin(dot(fq, vec2(12.9898, 78.233))) * 43758.5453);
    float fs = 0.5 + 0.5 * sin(vC.x * 9.0 + vC.y * 7.0) * sin(vC.y * 11.0 - vC.x * 5.0); if (fh * 0.7 + fs * 0.3 > vD.y) discard; }
  // the gold: whatever on the sheet is gold (much red, little blue) catches the light when it comes, a band of it
  // travelling slowly across
  float gk = step(0.28, diffuseColor.r) * (1.0 - smoothstep(0.22, 0.42, diffuseColor.b / max(diffuseColor.r, 1.0e-3)));
  float band = 0.55 + 0.45 * sin(dot(vW, vec3(5.0, 3.5, 4.0)) - uT * 1.3);
  diffuseColor.rgb *= uBright * vD.z;
  diffuseColor.rgb += gk * uGlint * band * vec3(0.55, 0.42, 0.16);`);
    };
    m.customProgramCacheKey = () => 'ghasi-cards';
    this.m = m;
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false;
  }
  // card i: p, r, s, d as arrays (any left out are kept)
  set(i, p, r, s, d) {
    const A = this.a;
    if (p) A.p.array.set(p, i * 4); if (r) A.r.array.set(r, i * 4); if (s) A.s.array.set(s, i * 4); if (d) A.d.array.set(d, i * 4);
  }
  put(i, x, y, z, sc) { const a = this.a.p.array; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; a[i * 4 + 3] = sc; }
  dyn(i, roll, there, light, toward) { const a = this.a.d.array; a[i * 4] = roll; a[i * 4 + 1] = there; a[i * 4 + 2] = light; a[i * 4 + 3] = toward; }
  flush(all = false) { this.a.p.needsUpdate = true; this.a.d.needsUpdate = true; if (all) { this.a.r.needsUpdate = true; this.a.s.needsUpdate = true; } }
}

// ------------------------------------------------------------------ the rain --
// His rain, as the painters of his school draw it: fine straight lines, silver, all at one slant. Each drop falls from
// under its cloud to the floor and leaves a small ring there; then falls again, somewhere else under the same cloud.
// All of it in the shader, from the clouds' places (uCA) and how hard each is raining (uCB.x): nothing per drop on the CPU.
export function rainMesh(n, nc, seed = 1) {
  const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4), R = rng(seed);
  for (let i = 0; i < n; i++) {
    A.set([i % nc, R(), R(), R()], i * 4);                                   // cloud, -, -, phase
    B.set([2.3 + 0.7 * R(), 0.07 + 0.06 * R(), R(), 0.75 + 0.25 * R()], i * 4);      // speed, length, which of the drops (against the rain's amount), brightness
  }
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4));
  g.instanceCount = n;
  const u = {
    uT: { value: 0 }, uCA: { value: Array.from({ length: nc }, () => new THREE.Vector4(0, 1, 0, 0.4)) }, uCB: { value: Array.from({ length: nc }, () => new THREE.Vector4()) },
    uFloor: { value: 0 }, uWind: { value: new THREE.Vector2(0.18, 0) }, uAlong: { value: new THREE.Vector3(1, 0, 0) }, uOut: { value: new THREE.Vector3(0, 0, 1) }, uK: { value: 1 },
  };
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aA, aB; uniform float uT, uFloor, uK; uniform vec4 uCA[${nc}]; uniform vec4 uCB[${nc}]; uniform vec2 uWind; uniform vec3 uAlong, uOut;
varying vec2 vQ; varying float vA; varying float vRing; varying float vB;`)
      .replace('#include <project_vertex>', /* glsl */`
  int ci = int(aA.x + 0.5); vec4 C = uCA[ci]; float rain = uCB[ci].x;
  float H = max(0.05, C.y - uFloor), sp = aB.x, fallT = H / sp, splT = 0.17, P = fallT + splT;
  float tt = uT + aA.w * P, cyc = floor(tt / P), f = tt - cyc * P;
  float h1 = fract(sin((cyc + 1.0) * 12.9898 + aB.z * 78.233) * 43758.5453), h2 = fract(sin((cyc + 1.0) * 39.3468 + aB.z * 11.135 + 3.1) * 24634.6345);
  vec3 wind = vec3(uWind.x * uAlong.x + uWind.y * uOut.x, 0.0, uWind.x * uAlong.z + uWind.y * uOut.z);
  // (under the cloud's body, not its whole card: a little narrower than it, and leaning back against the wind)
  vec3 foot = vec3(C.x, uFloor, C.z) + uAlong * ((h1 - 0.5) * C.w * 0.62) + uOut * ((h2 - 0.5) * C.w * 0.3) - wind * H * 0.5;
  float on = clamp((rain - aB.z * 0.9) * 10.0, 0.0, 1.0) * uK;      // (each drop fades in as the rain comes on: none pops into the air)
  vec4 mvPosition;
  if (f < fallT) {
    // a line falling: its foot from the cloud's underside to the floor, along the slant; turned to face the eye about its length
    float y = C.y - f * sp, len = min(aB.y, C.y - y + 0.001);
    vec3 dir = normalize(vec3(wind.x, -1.0, wind.z)), tip = foot + wind * (y - uFloor) + vec3(0.0, y - uFloor, 0.0);
    vec3 mid = tip - dir * len * (0.5 - position.y);
    float ed = length(cameraPosition - mid);
    vec3 side = normalize(cross(dir, cameraPosition - mid)) * 0.0055 * clamp(ed / 3.0, 0.3, 1.0);      // (about two pixels wide near or far)
    mvPosition = viewMatrix * vec4(mid + side * position.x * 2.0, 1.0);
    vQ = vec2(position.x * 2.0, position.y + 0.5); vRing = 0.0;
    vA = on * smoothstep(0.0, 0.06, f) * aB.w * smoothstep(0.25, 0.7, ed);      // (a drop right by the eye is let go: it would be a white stick)
  } else {
    // its ring on the floor, opening and fading
    float s = (f - fallT) / splT, r = 0.012 + 0.03 * s;
    vec3 p = foot + vec3(0.0, 0.004, 0.0) + vec3(position.x * 2.0 * r, 0.0, -position.y * 2.0 * r);
    mvPosition = viewMatrix * vec4(p, 1.0);
    vQ = position.xy * 2.0; vRing = 1.0; vA = on * (1.0 - s) * 0.75 * aB.w;
  }
  vB = aB.w;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying float vA; varying float vRing; varying float vB;')
      .replace('#include <color_fragment>', /* glsl */`
  float a; vec3 col;
  if (vRing < 0.5) {
    // a silver line with a breath of blue-grey at its edges (so it shows on a pale floor as on the dark of a cloud)
    float d = abs(vQ.x), core = 1.0 - smoothstep(0.25, 0.55, d), rim = (1.0 - smoothstep(0.55, 1.0, d)) - core;
    col = (vec3(0.86, 0.9, 0.95) * core + vec3(0.34, 0.4, 0.5) * rim * 0.6) / max(core + rim * 0.6, 1.0e-3);
    a = vA * (core + rim * 0.45) * smoothstep(0.0, 0.25, vQ.y);
  } else {
    float d = length(vQ), ring = 1.0 - smoothstep(0.08, 0.2, abs(d - 0.75));
    col = vec3(0.82, 0.87, 0.93); a = vA * ring;
  }
  if (a < 0.01) discard;
  diffuseColor = vec4(col, a);`);
  };
  m.customProgramCacheKey = () => 'ghasi-rain' + nc;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  return mesh;
}
