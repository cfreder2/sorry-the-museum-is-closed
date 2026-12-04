// Fine line and wash: what a bird-and-flower painting on silk is made of, for the lives in this folder. Used by
// src/life/212492-geese-on-a-riverbank.js (Shen Kai's two geese, his reeds, chrysanthemums and bare tree) and by the
// goose that gets out of it (src/escape/goose.js).
//
// A thing here is three kinds of mark, all in one material and one draw call:
//   a wash    a smooth form in thin colour, a little uneven, darker where it turns away from the eye (as wash pools at
//             the edge of a form), with no hard light on it;
//   a line    the same form's shell, a hair bigger and turned inside out, in ink: it shows only round the form's edge,
//             and its width wanders and breaks as a brush line's does (lost and found);
//   a card    a flat cut-out from the atlas below: one feather, one leaf, one flower, drawn with its own ink outline.
//
//   atlas()                 the one texture: CELL.covert, flight, tail, down (feathers), reed, leaf, flower, web, blot, clump
//   inkPaint()              the material; m.userData.u = { uGone (0..1: it comes apart), uDraw (0..1: how much of what
//                           has a `birth` is drawn yet), uShow (0..1: how far the geese are drawn in: wash, feathers, line),
//                           uOver (0..1: a goose drawn two ways, twoWay(), goes from its upright self to its upended one) }
//   new Ink()               gathers triangles; loft(), ribbon(), stroke(), tube() add to it; g.geo() is the geometry
//   gooseGeos(c)            a goose in parts (body, two wings, tail, five lengths of neck, head, thigh, shank, foot)
//   gooseParts(rig, ids)    one goose's parts in a rig (L.rig or the escape kit's batch)
//   poseGoose(rig, G, P)    stand it: P is the pose (see POSE below); waddle(P, phase, ...) is its walk
import * as THREE from 'three';
import { canvasTexture } from '../paintlife.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ------------------------------------------------------------------ the atlas --
const COLS = 8, ROWS = 2, CW = 128, CH = 256;
export const CELL = { solid: 0, covert: 1, flight: 2, tail: 3, reed: 4, leaf: 5, flower: 6, web: 7, blot: 8, clump: 9, down: 10, tailBar: 11, webSoft: 12 };
let _atlas = null;
// Each cell is 128 wide and 256 high; a mark's root is at the foot of its cell and its tip at the top.
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = canvasTexture(COLS * CW, ROWS * CH, g => {
    let s = 212492; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const INK = '#2a231c';
    const cell = (i, draw) => { g.save(); g.translate((i % COLS) * CW, Math.floor(i / COLS) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); draw(); g.restore(); };
    const up = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; };
    cell(CELL.solid, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH); });
    // a wing covert: slate in the middle, a white edge round its tip (the scallop he gives every feather), a fine shaft
    cell(CELL.covert, () => {
      const path = () => { g.beginPath(); g.moveTo(50, 251); g.bezierCurveTo(6, 205, 2, 112, 13, 72); g.bezierCurveTo(26, 16, 102, 16, 115, 72); g.bezierCurveTo(126, 112, 122, 205, 78, 251); g.closePath(); };
      path(); g.fillStyle = up(0, 251, 0, 20, [[0, '#646469'], [0.5, '#7b7b80'], [1, '#8d8c90']]); g.fill();
      g.save(); path(); g.clip();
      g.strokeStyle = 'rgba(40,36,34,0.22)'; g.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const y = 215 - i * 17; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(40, y - 14, 20 - i, y - 34); g.moveTo(64, y); g.quadraticCurveTo(88, y - 14, 108 + i, y - 34); g.stroke(); }
      path(); g.strokeStyle = up(0, 205, 0, 110, [[0, 'rgba(200,192,178,0)'], [0.55, 'rgba(200,192,178,0.85)'], [1, 'rgba(206,198,184,1)']]); g.lineWidth = 28; g.stroke();
      g.restore();
      g.strokeStyle = 'rgba(42,35,28,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 58); g.stroke();
      path(); g.strokeStyle = 'rgba(42,35,28,0.9)'; g.lineWidth = 3.2; g.stroke();
    });
    // a body feather: pale all over (its shape is cut in the geometry, so no dark edge creeps in from outside it), a
    // soft grey scallop at its tip and a slightly darker root (the white of his geese is a thin chalky wash, and the
    // feathers show in it only as these soft edges)
    cell(CELL.down, () => {
      g.fillStyle = up(0, 256, 0, 0, [[0, '#dcd6ca'], [0.4, '#eeeae2'], [0.8, '#f9f7f2'], [0.92, '#ebe6dc'], [1, '#cbc3b5']]); g.fillRect(0, 0, CW, CH);
      g.strokeStyle = 'rgba(96,86,74,0.1)'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const y = 215 - i * 22; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(40, y - 14, 8, y - 34); g.moveTo(64, y); g.quadraticCurveTo(88, y - 14, 120, y - 34); g.stroke(); }
    });
    // a flight feather: long, dark slate, a pale edge down one side
    cell(CELL.flight, () => {
      const path = () => { g.beginPath(); g.moveTo(48, 252); g.bezierCurveTo(26, 185, 30, 70, 62, 7); g.bezierCurveTo(96, 70, 100, 185, 82, 252); g.closePath(); };
      path(); g.fillStyle = up(0, 252, 0, 8, [[0, '#57575c'], [0.5, '#66666b'], [1, '#48474b']]); g.fill();
      g.save(); path(); g.clip();
      g.strokeStyle = 'rgba(190,182,170,0.85)'; g.lineWidth = 15; g.beginPath(); g.moveTo(84, 252); g.bezierCurveTo(102, 185, 98, 70, 62, 7); g.stroke();
      g.strokeStyle = 'rgba(190,182,170,0.4)'; g.lineWidth = 7; g.beginPath(); g.moveTo(46, 252); g.bezierCurveTo(24, 185, 28, 70, 62, 7); g.stroke();
      g.restore();
      g.strokeStyle = 'rgba(28,24,22,0.7)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(64, 252); g.quadraticCurveTo(60, 120, 62, 16); g.stroke();
      path(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    });
    // a tail feather: grey-brown, white at the tip
    cell(CELL.tail, () => {
      const path = () => { g.beginPath(); g.moveTo(42, 252); g.bezierCurveTo(20, 172, 18, 72, 38, 22); g.quadraticCurveTo(64, 2, 90, 22); g.bezierCurveTo(110, 72, 108, 172, 86, 252); g.closePath(); };
      path(); g.fillStyle = up(0, 252, 0, 8, [[0, '#4f4b49'], [0.62, '#5c5754'], [0.74, '#c3bbad'], [1, '#cdc5b7']]); g.fill();
      g.save(); path(); g.clip(); path(); g.strokeStyle = 'rgba(214,206,193,0.7)'; g.lineWidth = 12; g.stroke(); g.restore();
      g.strokeStyle = 'rgba(42,35,28,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 252); g.lineTo(64, 40); g.stroke();
      path(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    });
    // a reed's long leaf: outlined in ink, a thin wash inside, a midrib
    cell(CELL.reed, () => {
      const path = () => { g.beginPath(); g.moveTo(56, 254); g.bezierCurveTo(26, 205, 22, 120, 62, 3); g.bezierCurveTo(104, 120, 100, 205, 72, 254); g.closePath(); };
      path(); g.fillStyle = up(0, 0, 128, 0, [[0, '#7c6d50'], [0.5, '#98876a'], [1, '#877759']]); g.fill();
      g.save(); path(); g.clip(); g.strokeStyle = 'rgba(50,42,30,0.35)'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const y = 230 - i * 30; g.beginPath(); g.moveTo(64, y); g.lineTo(34, y - 40); g.moveTo(64, y); g.lineTo(94, y - 40); g.stroke(); } g.restore();
      g.strokeStyle = 'rgba(42,35,28,0.8)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(64, 254); g.quadraticCurveTo(66, 120, 62, 10); g.stroke();
      path(); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    });
    // a small narrow leaf of the bare tree: a darker wash, hardly an outline
    cell(CELL.leaf, () => {
      const path = () => { g.beginPath(); g.moveTo(58, 254); g.bezierCurveTo(30, 200, 34, 110, 66, 4); g.bezierCurveTo(98, 110, 96, 200, 70, 254); g.closePath(); };
      path(); g.fillStyle = up(0, 254, 0, 4, [[0, '#5d5039'], [0.6, '#77684c'], [1, '#65573d']]); g.fill();
      g.strokeStyle = 'rgba(30,25,20,0.7)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(64, 254); g.quadraticCurveTo(62, 120, 66, 12); g.stroke();
      path(); g.strokeStyle = '#30281f'; g.lineWidth = 4; g.stroke();
    });
    // a chrysanthemum, full face: white petals each with its line, an ochre heart (in the lower half of the cell)
    cell(CELL.flower, () => {
      const cx = 64, cy = 190;
      for (const [n, len, wd, off] of [[17, 58, 8.5, 0], [13, 42, 8, 0.2], [9, 26, 7, 0.5]]) for (let i = 0; i < n; i++) {
        const a = (i + off + (R() - 0.5) * 0.3) / n * TAU, l = len * (0.86 + 0.14 * R());
        g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.ellipse(l / 2 + 4, 0, l / 2, wd, 0, 0, TAU);
        g.fillStyle = ['#cdc4b3', '#c3baa9', '#d4ccbc'][i % 3]; g.fill(); g.strokeStyle = 'rgba(60,50,38,0.85)'; g.lineWidth = 1.8; g.stroke(); g.restore();
      }
      g.beginPath(); g.arc(cx, cy, 11, 0, TAU); g.fillStyle = '#a58a55'; g.fill(); g.strokeStyle = 'rgba(60,48,30,0.9)'; g.lineWidth = 1.6; g.stroke();
      g.fillStyle = 'rgba(70,56,34,0.9)'; for (let i = 0; i < 9; i++) { const a = R() * TAU, r = R() * 8; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.4, 0, TAU); g.fill(); }
    });
    // a webbed foot from above: three toes from the heel, the web scalloped between them
    cell(CELL.web, () => {
      const path = () => { g.beginPath(); g.moveTo(55, 250); g.lineTo(9, 50); g.quadraticCurveTo(12, 34, 22, 44); g.quadraticCurveTo(44, 70, 58, 22); g.quadraticCurveTo(64, 6, 70, 22); g.quadraticCurveTo(84, 70, 106, 44); g.quadraticCurveTo(116, 34, 119, 50); g.lineTo(73, 250); g.closePath(); };
      path(); g.fillStyle = up(0, 250, 0, 10, [[0, '#b98f80'], [1, '#cfa898']]); g.fill();
      g.strokeStyle = '#8c6457'; g.lineWidth = 6; g.lineCap = 'round'; for (const [x, y] of [[15, 46], [64, 16], [113, 46]]) { g.beginPath(); g.moveTo(64, 246); g.lineTo(x, y); g.stroke(); }
      path(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
    });
    // a blot: a moss dot, an eye, a drop (in the middle half of the cell)
    cell(CELL.blot, () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 52 * (0.86 + 0.16 * Math.sin(a * 3 + 1) * Math.sin(a * 5 + 0.4)); g.lineTo(64 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fff'; g.fill(); });
    // a chrysanthemum's leaf: lobed, a dark wash with pale veins
    // a short tail feather of the goose that is over: grey-brown with two pale bars and a white tip, a soft line
    cell(CELL.tailBar, () => {
      const path = () => { g.beginPath(); g.moveTo(42, 252); g.bezierCurveTo(22, 172, 20, 72, 38, 22); g.quadraticCurveTo(64, 2, 90, 22); g.bezierCurveTo(108, 72, 106, 172, 86, 252); g.closePath(); };
      path(); g.fillStyle = up(0, 252, 0, 8, [[0, '#6a635d'], [0.2, '#7b736c'], [0.31, '#aea597'], [0.42, '#78706a'], [0.54, '#847b73'], [0.65, '#b3aa9c'], [0.76, '#7f766e'], [0.88, '#9e9589'], [1, '#bdb4a6']]); g.fill();
      g.strokeStyle = 'rgba(42,35,28,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 252); g.lineTo(64, 40); g.stroke();
      path(); g.strokeStyle = 'rgba(42,35,28,0.75)'; g.lineWidth = 3; g.stroke();
    });
    // a small webbed foot, folded, with no hard outline: pink, its toes a little darker
    cell(CELL.webSoft, () => {
      const path = () => { g.beginPath(); g.moveTo(55, 250); g.lineTo(9, 50); g.quadraticCurveTo(12, 34, 22, 44); g.quadraticCurveTo(44, 70, 58, 22); g.quadraticCurveTo(64, 6, 70, 22); g.quadraticCurveTo(84, 70, 106, 44); g.quadraticCurveTo(116, 34, 119, 50); g.lineTo(73, 250); g.closePath(); };
      path(); g.fillStyle = up(0, 250, 0, 10, [[0, '#b48b7c'], [1, '#c9a294']]); g.fill();
      g.strokeStyle = '#9a7163'; g.lineWidth = 7; g.lineCap = 'round'; for (const [x, y] of [[15, 46], [64, 16], [113, 46]]) { g.beginPath(); g.moveTo(64, 246); g.lineTo(x, y); g.stroke(); }
      path(); g.strokeStyle = 'rgba(120,82,70,0.8)'; g.lineWidth = 4; g.stroke();
    });
    cell(CELL.clump, () => {
      const path = () => { g.beginPath(); g.moveTo(60, 252); g.bezierCurveTo(52, 220, 14, 226, 10, 196); g.bezierCurveTo(8, 176, 40, 180, 46, 164); g.bezierCurveTo(30, 150, 6, 130, 14, 104); g.bezierCurveTo(22, 86, 46, 110, 52, 96); g.bezierCurveTo(40, 60, 46, 20, 64, 6); g.bezierCurveTo(82, 20, 88, 60, 76, 96); g.bezierCurveTo(82, 110, 106, 86, 114, 104); g.bezierCurveTo(122, 130, 98, 150, 82, 164); g.bezierCurveTo(88, 180, 120, 176, 118, 196); g.bezierCurveTo(114, 226, 76, 220, 68, 252); g.closePath(); };
      path(); g.fillStyle = up(0, 252, 0, 6, [[0, '#3f3728'], [1, '#544a35']]); g.fill();
      g.strokeStyle = 'rgba(128,114,86,0.8)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 20); g.moveTo(64, 190); g.lineTo(22, 198); g.moveTo(64, 190); g.lineTo(106, 198); g.moveTo(64, 130); g.lineTo(24, 112); g.moveTo(64, 130); g.lineTo(104, 112); g.stroke();
      path(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    });
  });
  _atlas.anisotropy = 4;
  return _atlas;
}
const cellUV = (cell, across, along, into) => { into[0] = ((cell % COLS) + 0.035 + across * 0.93) / COLS; into[1] = 1 - (Math.floor(cell / COLS) + 1) / ROWS + (0.012 + along * 0.976) / ROWS; return into; };
const SOLID = cellUV(CELL.solid, 0.5, 0.5, [0, 0]);

// ------------------------------------------------------------------ the material --
// aInk: x the kind (0 a wash, 1 a line, 2 a card, 3 ground), y its birth (0..1: drawn once uDraw has passed it; -1
// always), z 1 for what uShow draws in (a goose: the wash of its form, then its feathers, then its line).
export function inkPaint({ glow = 0.5, edge = 0.6 } = {}) {
  const u = { uGone: { value: 0 }, uDraw: { value: 1 }, uEdge: { value: edge }, uShow: { value: 1 }, uOver: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 aInk; varying vec3 vInk; varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vInk = aInk; vObj = position;');
    sh.fragmentShader = 'uniform float uGone, uDraw, uEdge, uShow, uOver; varying vec3 vInk; varying vec3 vObj;\n' + sh.fragmentShader
      .replace('#include <alphatest_fragment>', /* glsl */`#include <alphatest_fragment>
  if (vInk.x > 0.5 && vInk.x < 1.5 && !gl_FrontFacing) discard;            // the line: a shell, seen only from inside it
  if (vInk.y > uDraw) discard;                                               // not drawn yet
  float inkH = fract(sin(dot(floor(gl_FragCoord.xy / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
  if (uGone > 0.0 && inkH < uGone * 1.02) discard;                           // coming apart
  if (vInk.z > 0.5 && uShow < 0.999) {
    // drawn in: first the pale wash of its form, in touches; then its feathers, one by one; then the line round it
    // (the line is a shell behind the form, so it can only come once the form is there to hide the rest of it)
    bool inkLine = vInk.x > 0.5 && vInk.x < 1.5, inkCard = vInk.x > 1.5 && vInk.x < 2.5;
    // (the wash soaks in from many small pools that spread and meet: a smooth unevenness with no grid in it, and a
    // ragged edge where each pool is still spreading; the feathers come in drifts, the line runs round last)
    vec3 q = vObj * (inkLine ? 70.0 : inkCard ? 16.0 : 46.0);
    float oh = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6) + 0.9 * sin(q.z * 1.21)) * sin(q.y * 1.13 + 1.5 * sin(q.z * 0.71 + 2.1) + 0.8 * sin(q.x * 0.93));
    oh = 0.7 * oh + 0.3 * (0.5 + 0.5 * sin(q.z * 2.9 + 2.0 * sin(q.x * 2.3)) * sin(q.x * 3.1 + q.y * 2.7));
    float os = inkLine ? (uShow - 0.62) * 3.0 : inkCard ? (uShow - 0.3) * 2.6 : uShow * 2.6;
    if (oh * 0.8 + 0.1 > os) discard;
  }
  if (vInk.z > 1.5) {
    // a goose drawn two ways (2: as it is when it is over, 3: as it is upright), the one soaking into the other in
    // pools of wash as uOver goes from 0 (upright) to 1 (over)
    vec3 q = vObj * 40.0;
    float oh = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6) + 0.9 * sin(q.z * 1.21)) * sin(q.y * 1.13 + 1.5 * sin(q.z * 0.71 + 2.1) + 0.8 * sin(q.x * 0.93));
    oh = 0.7 * oh + 0.3 * (0.5 + 0.5 * sin(q.z * 2.9 + 2.0 * sin(q.x * 2.3)) * sin(q.x * 3.1 + q.y * 2.7));
    float gone = vInk.z > 2.5 ? uOver : 1.0 - uOver;
    if (oh * 0.8 + 0.1 < gone * 1.02) discard;
  }`)
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
  if (vInk.x < 0.5 || vInk.x > 2.5) {
    // a wash: pooled darker where the form turns from the eye, and never quite even
    float inkF = abs(dot(normalize(normal), normalize(vViewPosition)));
    float inkN = sin(vObj.x * 71.0 + vObj.y * 53.0) * sin(vObj.y * 67.0 - vObj.z * 59.0) + 0.5 * sin(vObj.z * 131.0 + vObj.x * 113.0);
    diffuseColor.rgb *= mix(uEdge, 1.0, smoothstep(0.05, 0.6, inkF)) * (1.0 + 0.04 * inkN);
    if (vInk.x > 2.5) {
      // ground (a bank, a rock): one line of ink round its foot, where it meets the wash
      float lv = vObj.y * 30.0, lw = clamp(fwidth(lv), 1.0e-4, 0.25);
      float foot = (1.0 - smoothstep(lw * 1.0, lw * 2.6, lv)) * (0.45 + 0.55 * sin(vObj.x * 19.0 + vObj.z * 23.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.017, 0.012), 0.8 * clamp(foot, 0.0, 1.0));
    }
  }
  totalEmissiveRadiance *= diffuseColor.rgb;`);
  };
  m.customProgramCacheKey = () => 'gongbi';
  return m;
}

// ------------------------------------------------------------------ gathering triangles --
const _a = V(), _b = V(), _c = V(), _t = V(), _s = V(), _n = V(), _uv = [0, 0];
export class Ink {
  constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.K = []; }
  vert(p, n, c, u, v, kind = 0, birth = -1) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.C.push(c.r, c.g, c.b); this.U.push(u, v); this.K.push(kind, birth, 0); }
  get tris() { return this.P.length / 9; }
  drawnIn() { for (let i = 2; i < this.K.length; i += 3) this.K[i] = 1; return this; }      // (all of it is drawn in by uShow)
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2));
    g.setAttribute('aInk', new THREE.Float32BufferAttribute(this.K, 3));
    return g;
  }
}
// The same geometry marked as one of a goose drawn two ways (2: over, 3: upright; see uOver), on a copy.
export function twoWay(geo, which) { const g = geo.clone(), a = g.attributes.aInk; for (let i = 0; i < a.count; i++) a.setZ(i, which); a.needsUpdate = true; return g; }
// how wide the line is just here: it swells, thins and now and then gives out
const lineW = (p, seed) => clamp(0.4 + 0.72 * Math.sin(p.x * 83 + p.z * 61 + seed) + 0.5 * Math.sin(p.y * 97 - p.z * 71 + seed * 2.3), 0, 1.6);

// A smooth closed form: rings of n points round an axis that runs along z, a pole at either end.
//   secs: [{ z, x = 0, y = 0, rx, ry (above the axis), rb (below it; ry if not given) }]
//   col(p, n, into) colours a vertex; M (a Matrix4) stands the whole form somewhere else; hull: the line's width (0: none);
//   gap: how much more often the line gives out (0..1: lost and found)
export function loft(G, secs, n, col, { M = null, hull = 0, ink = null, birth = -1, seed = 1, cap = 0.35, gap = 0 } = {}) {
  const m = secs.length, pos = [], idx = [];
  for (let i = 0; i < m; i++) { const s = secs[i]; for (let j = 0; j < n; j++) { const a = j / n * TAU, sn = Math.sin(a); pos.push((s.x || 0) + s.rx * Math.cos(a), (s.y || 0) + (sn >= 0 ? s.ry : (s.rb == null ? s.ry : s.rb)) * sn, s.z); } }
  const f = secs[0], l = secs[m - 1], p0 = pos.length / 3; pos.push(f.x || 0, f.y || 0, f.z - cap * Math.min(f.rx, f.ry), l.x || 0, l.y || 0, l.z + cap * Math.min(l.rx, l.ry));
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  for (let j = 0; j < n; j++) { idx.push(p0, (j + 1) % n, j); idx.push(p0 + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (M) g.applyMatrix4(M);
  const P = g.attributes.position, N = g.attributes.normal, cc = new THREE.Color(), pv = V(), nv = V(), k = ink || new THREE.Color(0x2a231c);
  for (let q = 0; q < idx.length; q++) { pv.fromBufferAttribute(P, idx[q]); nv.fromBufferAttribute(N, idx[q]); col(pv, nv, cc); G.vert(pv, nv, cc, SOLID[0], SOLID[1], 0, birth); }
  if (hull > 0) for (let q = 0; q < idx.length; q += 3) for (const o of [0, 2, 1]) {
    pv.fromBufferAttribute(P, idx[q + o]); nv.fromBufferAttribute(N, idx[q + o]); pv.addScaledVector(nv, hull * Math.max(0, lineW(pv, seed) - gap));
    G.vert(pv, nv, k, SOLID[0], SOLID[1], 1, birth);
  }
  g.dispose();
}

// A flat mark along a spine: pts (Vector3s), half width w (a number, or one for each point), facing `face` (which way its
// flat side looks, roughly), cut from `cell`. col: a colour, or col(i) for each point. birth: [at its root, at its tip].
export function ribbon(G, pts, w, face, cell, col, { birth = null, kind = 2, v = null, lift = 0 } = {}) {
  const n = pts.length, v0 = v ? v[0] : 0, v1 = v ? v[1] : 1, L = [], Rr = [], Ns = [], isF = typeof col === 'function';
  for (let i = 0; i < n; i++) {
    _t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); _s.crossVectors(_t, face); if (_s.lengthSq() < 1e-8) _s.set(1, 0, 0); _s.normalize(); _n.crossVectors(_s, _t).normalize();
    const hw = Array.isArray(w) ? w[i] : w, p = pts[i];
    L.push(V(p.x - _s.x * hw + _n.x * lift, p.y - _s.y * hw + _n.y * lift, p.z - _s.z * hw + _n.z * lift)); Rr.push(V(p.x + _s.x * hw + _n.x * lift, p.y + _s.y * hw + _n.y * lift, p.z + _s.z * hw + _n.z * lift)); Ns.push(_n.clone());
  }
  for (let i = 0; i < n - 1; i++) {
    const a0 = i / (n - 1), a1 = (i + 1) / (n - 1), c0 = isF ? col(i) : col, c1 = isF ? col(i + 1) : col, b0 = birth ? birth[0] + (birth[1] - birth[0]) * a0 : -1, b1 = birth ? birth[0] + (birth[1] - birth[0]) * a1 : -1;
    const put = (p, nn, c, ac, al, b) => { cellUV(cell, ac, v0 + (v1 - v0) * al, _uv); G.vert(p, nn, c, _uv[0], _uv[1], kind, b); };
    put(L[i], Ns[i], c0, 0, a0, b0); put(Rr[i], Ns[i], c0, 1, a0, b0); put(Rr[i + 1], Ns[i + 1], c1, 1, a1, b1);
    put(L[i], Ns[i], c0, 0, a0, b0); put(Rr[i + 1], Ns[i + 1], c1, 1, a1, b1); put(L[i + 1], Ns[i + 1], c1, 0, a1, b1);
  }
}
// One touch of the brush from a to b: set down, pressed, and lifted to a point.
export function stroke(G, a, b, w, face, col, o = {}) { const mid = V().lerpVectors(a, b, 0.38); if (o.bow) mid.addScaledVector(o.bow, 1); ribbon(G, [a, mid, b], [w * 0.3, w * 0.5, w * 0.04], face, CELL.solid, col, o); }

// A line with body: a thin tube through pts (Vector3s), radius r (a number, or one for each point), `sides` round.
// birth: [at its start, at its end]. A stem, a twig, a root.
export function tube(G, pts, r, sides, col, { birth = null, kind = 0 } = {}) {
  const n = pts.length, rings = [], nor = V(), bin = V(), prevN = V();
  for (let i = 0; i < n; i++) {
    _t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
    if (i === 0) { nor.set(1, 0, 0); if (Math.abs(_t.x) > 0.9) nor.set(0, 0, 1); } else nor.copy(prevN);
    nor.addScaledVector(_t, -nor.dot(_t)).normalize(); bin.crossVectors(_t, nor).normalize(); prevN.copy(nor);
    const rr = Array.isArray(r) ? r[i] : r, ring = [];
    for (let j = 0; j < sides; j++) { const a = j / sides * TAU, cs = Math.cos(a), sn = Math.sin(a), nn = V(nor.x * cs + bin.x * sn, nor.y * cs + bin.y * sn, nor.z * cs + bin.z * sn); ring.push({ p: V(pts[i].x + nn.x * rr, pts[i].y + nn.y * rr, pts[i].z + nn.z * rr), n: nn }); }
    rings.push(ring);
  }
  for (let i = 0; i < n - 1; i++) {
    const b0 = birth ? birth[0] + (birth[1] - birth[0]) * i / (n - 1) : -1, b1 = birth ? birth[0] + (birth[1] - birth[0]) * (i + 1) / (n - 1) : -1;
    for (let j = 0; j < sides; j++) {
      const A = rings[i][j], B = rings[i][(j + 1) % sides], C = rings[i + 1][j], D = rings[i + 1][(j + 1) % sides];
      G.vert(A.p, A.n, col, SOLID[0], SOLID[1], kind, b0); G.vert(B.p, B.n, col, SOLID[0], SOLID[1], kind, b0); G.vert(C.p, C.n, col, SOLID[0], SOLID[1], kind, b1);
      G.vert(B.p, B.n, col, SOLID[0], SOLID[1], kind, b0); G.vert(D.p, D.n, col, SOLID[0], SOLID[1], kind, b1); G.vert(C.p, C.n, col, SOLID[0], SOLID[1], kind, b1);
    }
  }
}

// ------------------------------------------------------------------ the goose --
// Measured off his standing goose: an egg of a body, deep behind the legs; a long neck in five lengths; a small head
// with the knob at the root of the bill; wings laid back along the body, feather over feather, crossing above the
// tail; short pink legs set well back, and broad webbed feet. Its own frame: z the way it faces, y up, the origin on
// the ground between its feet. Lengths in metres for a goose about half a metre to the crown.
const BODY = [
  { z: -0.212, y: 0.024, rx: 0.04, ry: 0.026, rb: 0.042 }, { z: -0.195, y: 0.02, rx: 0.068, ry: 0.042, rb: 0.07 }, { z: -0.15, y: 0.012, rx: 0.09, ry: 0.062, rb: 0.1 },
  { z: -0.09, y: 0.006, rx: 0.097, ry: 0.08, rb: 0.112 }, { z: -0.03, y: 0, rx: 0.102, ry: 0.094, rb: 0.12 }, { z: 0.035, y: 0, rx: 0.103, ry: 0.1, rb: 0.122 },
  { z: 0.09, y: 0.008, rx: 0.093, ry: 0.098, rb: 0.108 }, { z: 0.135, y: 0.022, rx: 0.072, ry: 0.084, rb: 0.082 }, { z: 0.165, y: 0.038, rx: 0.046, ry: 0.058, rb: 0.052 }, { z: 0.183, y: 0.048, rx: 0.02, ry: 0.028, rb: 0.024 },
];
// (the goose that goes over: the same body, fuller and rounder behind, so that upended it is a tear, full at the tail, and
// the folded wing shows only low on its side, by the water, as his does)
const BODY_OVER = [
  { z: -0.222, y: 0.022, rx: 0.044, ry: 0.032, rb: 0.046 }, { z: -0.205, y: 0.018, rx: 0.078, ry: 0.054, rb: 0.08 }, { z: -0.17, y: 0.012, rx: 0.1, ry: 0.074, rb: 0.106 },
  { z: -0.11, y: 0.006, rx: 0.106, ry: 0.088, rb: 0.118 }, { z: -0.04, y: 0, rx: 0.104, ry: 0.096, rb: 0.12 }, { z: 0.035, y: 0, rx: 0.103, ry: 0.1, rb: 0.122 },
  { z: 0.09, y: 0.008, rx: 0.093, ry: 0.098, rb: 0.108 }, { z: 0.135, y: 0.022, rx: 0.072, ry: 0.084, rb: 0.082 }, { z: 0.165, y: 0.038, rx: 0.046, ry: 0.058, rb: 0.052 }, { z: 0.183, y: 0.048, rx: 0.02, ry: 0.028, rb: 0.024 },
];
export const GOOSE = {
  bodyY: 0.222,                                 // the body's middle above the ground, standing
  neck: [0.05, 0.049, 0.048, 0.046, 0.044],     // the neck's five lengths
  neckR: [0.04, 0.035, 0.031, 0.0275, 0.025, 0.0235],
  neckAt: [0, 0.066, 0.132],                    // where the neck leaves the body (the body's own frame)
  wingAt: [0.07, 0.056, 0.108],                 // the shoulder (x for one wing, -x for the other)
  tailAt: [0, 0.03, -0.186],
  hip: [0.052, -0.07, -0.03],
  thigh: 0.07, shank: 0.095, ankle: 0.012,
};
// A point on the body's skin: z along it, phi round it from the top (radians; positive to the right), and the way out.
function skin(z, phi, p, n) {
  let i = 0; while (i < BODY.length - 2 && BODY[i + 1].z < z) i++;
  const a = BODY[i], b = BODY[i + 1], k = clamp((z - a.z) / (b.z - a.z), 0, 1), L = (q, w) => q + (w - q) * k;
  const rx = L(a.rx, b.rx), ry = L(a.ry, b.ry), rb = L(a.rb, b.rb), y = L(a.y, b.y), cs = Math.cos(phi), sn = Math.sin(phi), rv = cs >= 0 ? ry : rb;
  p.set(rx * sn, y + rv * cs, z);
  if (n) { const drx = (b.rx - a.rx) / (b.z - a.z), drv = ((cs >= 0 ? b.ry - a.ry : b.rb - a.rb)) / (b.z - a.z); n.set(sn / rx, cs / rv, -(drx * sn * sn + drv * cs * cs) / Math.max(1e-4, rx * sn * sn + rv * cs * cs) * 0.9).normalize(); }
  return p;
}

// upend: the goose that goes over (the show's swimmer): its own body, wings, tail and feet, made for how it is seen
// upended, as he painted it: a soft tear of his opaque white, a little warm, fuller at the tail, with a line that is lost
// and found, no feathers marked on it; the crossed wing tips a small dark accent on the back by the tail; a short barred
// tail fan; small feet, mostly folded. (Its neck, head and legs are the other goose's.)
export function gooseGeos(c, { seed = 5, light = 1, upend = false } = {}) {
  let s = seed * 7919 + 13; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const K = { white: c('#bdb3a2'), shade: c('#93897b'), buff: c('#a89c88'), slate: c('#6c6c71'), slateDk: c('#515156'), slateLt: c('#8f8e90'), ink: c('#2a231c'), inkSoft: c('#5a4e40'), pink: c('#bb9383'), pinkDk: c('#946b5d'), bill: c('#4e4d50'), one: new THREE.Color(1, 1, 1) };
  if (light !== 1) for (const k of Object.keys(K)) if (k !== 'one' && k !== 'ink') K[k].multiplyScalar(light);
  const mix = (a, b, k, into) => into.copy(a).lerp(b, clamp(k, 0, 1)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const out = {}, p = V(), n = V(), q = V(), tz = V(), tp = V(), d = V(), tmp = new THREE.Color();
  const LINE = 0.003;

  // ---- the body: white, left almost as the ground under a thin chalky wash; greyed under and behind; slate along the back
  { const G = new Ink();
    const bodyCol = (P, N, into) => {
      const under = sm((-N.y + 0.15) / 0.9), rear = sm((-P.z - 0.02) / 0.14), back = sm((N.y - 0.45) / 0.4) * sm((0.1 - P.z) / 0.06);
      mix(K.white, K.shade, 0.5 * under + 0.35 * rear * (1 - under * 0.5), into); if (back > 0) into.lerp(K.slate, back * 0.85); return into;
    };
    if (upend) {
      // (his white is a warm, chalky one, not a bright one: lightest on the round of it behind, going down softly and
      // warmer towards the water at the breast and under it)
      const W = c('#b9a894', 0.04), Wm = c('#a8967f', 0.04), Wd = c('#8b7a67', 0.04);
      const col = (P, N, into) => {
        const low = sm((P.z + 0.07) / 0.2), under = sm((-N.y + 0.1) / 0.9), back = sm((N.y - 0.55) / 0.35) * sm((P.z + 0.06) / 0.08), rear = sm((-P.z - 0.12) / 0.09);
        mix(W, Wm, 0.7 * low + 0.25 * under, into).lerp(Wd, 0.55 * low * low + 0.2 * under * low); into.lerp(W, 0.3 * rear); if (back > 0) into.lerp(K.slateLt, back * 0.45); return into;
      };
      loft(G, BODY_OVER, 18, col, { hull: LINE * 1.1, ink: K.ink, seed: 1.7, gap: 0.62 });
      out.body = G.drawnIn().geo();
    } else {
    loft(G, BODY, 16, bodyCol, { hull: LINE, ink: K.ink, seed: 1.3 });
    // his soft feathers over the flanks, the belly, the breast and the stern, row on row, their tips standing a little
    // off the form: seen upended it is these, not a smooth dome, and the outline is theirs
    const feather = (z, phi, len, hw, droop) => {
      skin(z, phi, p, n); skin(z - 0.01, phi, q, null); tz.subVectors(q, p).normalize(); skin(z, phi + Math.sign(phi || 1) * 0.08, q, null); tp.subVectors(q, p).normalize();
      d.copy(tz).multiplyScalar(Math.cos(droop)).addScaledVector(tp, Math.sin(droop)).addScaledVector(n, 0.12 + 0.26 * R()).normalize();
      const root = V(p.x + n.x * 0.004, p.y + n.y * 0.004, p.z + n.z * 0.004), tone = 0.98 + 0.08 * R();
      bodyCol(p, n, tmp); tmp.lerp(K.white, 0.45); const tip = root.clone().addScaledVector(d, len);      // (his white is whitest in the feathers over it)
      ribbon(G, [root, V().lerpVectors(root, tip, 0.38), V().lerpVectors(root, tip, 0.74), tip], [hw * 0.5, hw, hw * 0.92, hw * 0.34], n.clone(), CELL.down, new THREE.Color(tmp.r * tone, tmp.g * tone, tmp.b * tone));
    };
    // (not in rows: scattered over the form as a brush lays them, a few at a time, each its own size and set, so
    // nothing reads as tiles; larger and looser towards the stern, smaller up the breast)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) {
        if (R() < 0.12) continue;
        const z = 0.14 - 0.33 * (i + 0.15 + 0.7 * R()) / 12, phi = 1.92 + 1.12 * (j + 0.1 + 0.8 * R()) / 5, big = 0.7 + 0.42 * R() + 0.2 * (0.14 - z) / 0.33;
        feather(z, side * phi, (0.04 + 0.01 * R()) * big, (0.018 + 0.006 * R()) * big, (R() - 0.5) * 0.5);
      }
      for (let i = 0; i < 5; i++) feather(0.158 - 0.006 * R(), side * (0.35 + 0.33 * i + (R() - 0.5) * 0.2), 0.034 + 0.012 * R(), 0.017 + 0.004 * R(), (R() - 0.5) * 0.4);      // (the upper breast, in front of the wing)
      for (let i = 0; i < 4; i++) feather(-0.183 - 0.012 * R(), side * (0.45 + 0.44 * i + (R() - 0.5) * 0.2), 0.038 + 0.014 * R(), 0.019 + 0.005 * R(), (R() - 0.5) * 0.5);     // (the stern, under the tail)
    }
    out.body = G.drawnIn().geo(); } }

  // ---- a wing: a slate pad close on the body, and his feathers over it, row on row, each with its white edge
  const wing = side => {
    const G = new Ink(), S = V(side * GOOSE.wingAt[0], GOOSE.wingAt[1], GOOSE.wingAt[2]);
    if (upend) {
      // over, as he painted it: the folded wing's long feathers stand up its flank in a loose column, slate with white
      // edges, each its own length and set, and a few short ones fan out low by the water; the rest of the wing is
      // lost in the white
      const F = [[0.065, 1.25, 0.058, 0.02, 0.95], [0.055, 1.05, 0.064, 0.02, 1.05], [0.045, 0.88, 0.058, 0.019, 1.15],
        [0.025, 1.12, 0.11, 0.024, 0.6], [0.005, 0.98, 0.132, 0.025, 0.52], [-0.015, 0.88, 0.142, 0.025, 0.44], [-0.035, 0.78, 0.126, 0.023, 0.38], [-0.055, 0.7, 0.1, 0.021, 0.32]];
      for (let i = 0; i < F.length; i++) {
        const [z, ph, len, hw, out] = F[i]; skin(z, side * ph, p, n);
        const root = V(p.x + n.x * 0.006 - S.x, p.y + n.y * 0.006 - S.y, p.z + n.z * 0.006 - S.z);
        d.set(side * (0.1 + 0.1 * R()), 0.08 + 0.08 * R(), -1).normalize().addScaledVector(n, out).normalize();
        const tip = root.clone().addScaledVector(d, len), mid = V().lerpVectors(root, tip, 0.55).addScaledVector(n, 0.01 * (R() - 0.3)), tone = 0.86 + 0.12 * R();
        ribbon(G, [root, mid, tip], [hw * 0.6, hw * 0.82, hw * 0.7], V(side * 0.55, -0.85, 0).addScaledVector(n, 0.4).normalize(), CELL.covert, new THREE.Color(tone * 0.98, tone * 0.93, tone * 0.87));      // (their faces turned from the back towards the belly side, as a folded wing's feathers lie)
      }
      return G.drawnIn().geo();
    }
    const at = (z, phi, lift) => { skin(z, side * phi, p, n); return V(p.x + n.x * lift - S.x, p.y + n.y * lift - S.y, p.z + n.z * lift - S.z); };
    // the pad
    const NZ = 9, NP = 6, grid = [];
    for (let i = 0; i <= NZ; i++) { const row = []; for (let j = 0; j <= NP; j++) { const z = 0.125 - 0.27 * i / NZ, k = i / NZ, phi = 0.2 + (1.95 - 0.2 - 0.25 * k * k) * j / NP; const P = at(z, phi, 0.0035); skin(z, side * phi, p, n); row.push({ P, N: n.clone(), k, j: j / NP }); } grid.push(row); }
    const padC = (g, into) => mix(K.slate, K.slateDk, 0.35 + 0.4 * g.k, into);
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NP; j++) {
      const A = grid[i][j], B = grid[i][j + 1], C = grid[i + 1][j], D = grid[i + 1][j + 1];
      for (const t of (side > 0 ? [A, B, C, B, D, C] : [A, C, B, B, C, D])) G.vert(t.P, t.N, padC(t, tmp), SOLID[0], SOLID[1], 0, -1);
    }
    // the feathers: [phi, z0, z1, how many, long, half wide, which, how far it droops]
    const rows = [[0.38, 0.1, -0.08, 8, 0.04, 0.016, CELL.covert, 0.1], [0.66, 0.112, -0.095, 9, 0.042, 0.017, CELL.covert, 0.12], [0.94, 0.118, -0.105, 9, 0.045, 0.018, CELL.covert, 0.13],
      [1.22, 0.118, -0.115, 9, 0.05, 0.019, CELL.covert, 0.13], [1.5, 0.11, -0.12, 8, 0.062, 0.02, CELL.covert, 0.1], [1.78, 0.085, -0.12, 7, 0.098, 0.0175, CELL.flight, -0.04]];
    rows.forEach(([phi, z0, z1, cnt, len, hw, cell, droop], ri) => {
      for (let i = 0; i < cnt; i++) {
        const z = z0 + (z1 - z0) * (i + (R() - 0.5) * 0.25) / (cnt - 1), ph = phi + (R() - 0.5) * 0.07, grow = 1 + 0.28 * i / cnt;
        skin(z, side * ph, p, n); skin(z - 0.01, side * ph, q, null); tz.subVectors(q, p).normalize(); skin(z, side * (ph + 0.08), q, null); tp.subVectors(q, p).normalize();
        d.copy(tz).multiplyScalar(Math.cos(droop)).addScaledVector(tp, Math.sin(droop)).addScaledVector(n, 0.2).normalize();
        const root = V(p.x + n.x * 0.005 - S.x, p.y + n.y * 0.005 - S.y, p.z + n.z * 0.005 - S.z), tip = root.clone().addScaledVector(d, len * grow);
        const tone = 0.9 + 0.14 * R();
        ribbon(G, [root, tip], hw * grow, n.clone(), cell, new THREE.Color(tone, tone, tone * (0.98 + 0.04 * R())));
      }
    });
    // the long flight feathers, laid back past the tail and in towards the other wing's
    for (let i = 0; i < 4; i++) {
      const z = -0.105 - i * 0.014, ph = 1.3 - i * 0.2; skin(z, side * ph, p, n);
      const root = V(p.x + n.x * (0.007 + i * 0.0015) - S.x, p.y + n.y * (0.007 + i * 0.0015) - S.y, p.z + n.z * 0.007 - S.z);
      d.set(-side * (0.26 + 0.06 * i), 0.1 + 0.07 * i, -1).normalize();
      const tip = root.clone().addScaledVector(d, 0.155 - i * 0.01), tone = 0.86 + 0.12 * R();
      ribbon(G, [root, tip], 0.017, V(side * 0.75, 0.66, 0), CELL.flight, new THREE.Color(tone, tone, tone));
    }
    return G.drawnIn().geo();
  };
  out.wingR = wing(1); out.wingL = wing(-1);

  // ---- the tail: a short fan
  { const G = new Ink();
    const nt = 7, tl = upend ? 0.072 : 0.095;
    for (let i = 0; i < nt; i++) {
      const m = (nt - 1) / 2, a = (i - m) * (upend ? 0.2 : 0.2), root = V(Math.sin(a) * 0.012, 0.002 - Math.abs(i - m) * 0.002, 0.012), tip = V(Math.sin(a) * tl * 0.95, 0.012 - Math.abs(i - m) * 0.0032, -tl * Math.cos(a) - 0.004);
      const tone = 0.88 + 0.12 * R(); ribbon(G, [root, tip], upend ? 0.0105 : 0.02, V(0, 1, 0.05), upend ? CELL.tailBar : CELL.tail, new THREE.Color(tone, tone, tone));
    }
    out.tail = G.drawnIn().geo(); }

  // ---- the neck, in five: slate down the nape, paler at the throat, whitening into the breast
  out.neck = GOOSE.neck.map((len, i) => {
    const G = new Ink(), r0 = GOOSE.neckR[i], r1 = GOOSE.neckR[i + 1];
    loft(G, [{ z: -r0 * 0.86, rx: r0 * 0.5, ry: r0 * 0.5 }, { z: -r0 * 0.5, rx: r0 * 0.87, ry: r0 * 0.87 }, { z: 0, rx: r0, ry: r0 }, { z: len * 0.5, rx: (r0 + r1) / 2, ry: (r0 + r1) / 2 }, { z: len, rx: r1, ry: r1 }, { z: len + r1 * 0.5, rx: r1 * 0.87, ry: r1 * 0.87 }, { z: len + r1 * 0.86, rx: r1 * 0.5, ry: r1 * 0.5 }], 10, (P, N, into) => {
      const along = (i + clamp(P.z / len, 0, 1)) / 5, nape = sm((N.y + 0.25) / 1.0);
      mix(K.white, K.slateLt, sm((along - 0.12) / 0.45), into).lerp(K.slate, nape * (0.35 + 0.65 * sm((along - 0.05) / 0.4))).lerp(K.slateDk, sm((N.y - 0.55) / 0.4) * 0.6 * sm(along / 0.3));
    }, { hull: LINE * 0.9, ink: K.ink, seed: 2.1 + i });
    // the furrows of a goose's neck: fine lines down its sides
    for (const side of [-1, 1]) for (let j = 0; j < 2; j++) {
      const a = side * (0.5 + 0.9 * j + (R() - 0.5) * 0.2), rr = (r0 + r1) / 2 + 0.0012, z0 = len * (0.05 + 0.2 * R()), z1 = z0 + len * (0.45 + 0.3 * R());
      stroke(G, V(Math.sin(a) * rr, Math.cos(a) * rr * 0.4 + 0.004 * j, z0), V(Math.sin(a) * rr, Math.cos(a) * rr * 0.4 + 0.004 * j, z1), 0.0026, V(Math.sin(a), Math.cos(a) * 0.4, 0), mix(K.slateDk, K.ink, 0.3, new THREE.Color()));
    }
    return G.drawnIn().geo();
  });

  // ---- the head: slate, darker on the crown; the knob; a pale line at the root of the bill; the bill; a dark eye
  { const G = new Ink(), H = 1.2, hs = a => a.map(q => ({ z: q.z * H, y: (q.y || 0) * H, rx: q.rx * H, ry: q.ry * H, rb: (q.rb == null ? q.ry : q.rb) * H }));
    loft(G, hs([{ z: -0.02, rx: 0.013, ry: 0.014 }, { z: -0.01, y: 0.001, rx: 0.0205, ry: 0.0215 }, { z: 0.006, y: 0.002, rx: 0.0245, ry: 0.0265, rb: 0.024 }, { z: 0.022, y: 0.003, rx: 0.0235, ry: 0.0255, rb: 0.022 }, { z: 0.035, y: 0.002, rx: 0.019, ry: 0.021, rb: 0.017 }, { z: 0.044, y: 0, rx: 0.013, ry: 0.0145, rb: 0.012 }]), 12, (P, N, into) => {
      mix(K.slate, K.slateDk, sm((N.y - 0.1) / 0.7) * 0.8, into).lerp(K.slateLt, sm((-N.y - 0.2) / 0.6) * 0.6); if (P.z > 0.036 * H) into.lerp(K.white, 0.7);
    }, { hull: LINE * 0.85, ink: K.ink, seed: 4.2 });
    loft(G, hs([{ z: 0.026, y: 0.02, rx: 0.006, ry: 0.004 }, { z: 0.034, y: 0.021, rx: 0.0095, ry: 0.008 }, { z: 0.042, y: 0.018, rx: 0.0085, ry: 0.0075 }, { z: 0.049, y: 0.012, rx: 0.005, ry: 0.004 }]), 8, (P, N, into) => into.copy(K.slateDk), { hull: LINE * 0.7, ink: K.ink, seed: 5.5 });
    loft(G, hs([{ z: 0.038, y: -0.002, rx: 0.0125, ry: 0.0115, rb: 0.008 }, { z: 0.054, y: -0.0055, rx: 0.0118, ry: 0.0078, rb: 0.0055 }, { z: 0.072, y: -0.0085, rx: 0.0108, ry: 0.005, rb: 0.004 }, { z: 0.085, y: -0.0098, rx: 0.0078, ry: 0.0034, rb: 0.003 }]), 10, (P, N, into) => mix(K.bill, K.ink, sm((P.z - 0.074 * H) / 0.014) * 0.6 + sm((-N.y - 0.3) / 0.6) * 0.3, into), { hull: LINE * 0.8, ink: K.ink, seed: 6.1 });
    for (const side of [-1, 1]) {
      const f = V(side, 0.12, 0.1).normalize();
      ribbon(G, [V(side * 0.0238 * H, 0.0025 * H, 0.0155 * H), V(side * 0.0238 * H, 0.0185 * H, 0.0155 * H)], 0.008 * H, f, CELL.blot, K.slateLt, { v: [0.25, 0.75], lift: 0.0012 });
      ribbon(G, [V(side * 0.0242 * H, 0.0055 * H, 0.016 * H), V(side * 0.0242 * H, 0.0155 * H, 0.016 * H)], 0.005 * H, f, CELL.blot, K.ink, { v: [0.25, 0.75], lift: 0.0026 });
    }
    out.head = G.drawnIn().geo(); }

  // ---- a leg: the feathered thigh, the pink shank, the webbed foot (each hangs down its own -y from its joint)
  const down = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  { const G = new Ink();
    loft(G, [{ z: -0.014, rx: 0.016, ry: 0.016 }, { z: 0.004, rx: 0.025, ry: 0.028 }, { z: 0.036, rx: 0.019, ry: 0.021 }, { z: GOOSE.thigh, rx: 0.0105, ry: 0.0115 }], 9, (P, N, into) => mix(K.white, K.shade, 0.3 + 0.5 * sm((-P.y - 0.02) / 0.05), into), { M: down, hull: LINE * 0.7, ink: K.ink, seed: 7.7 });
    out.thigh = G.drawnIn().geo(); }
  { const G = new Ink();
    loft(G, [{ z: -0.004, rx: 0.0102, ry: 0.0115 }, { z: 0.014, rx: 0.0082, ry: 0.009 }, { z: GOOSE.shank - 0.016, rx: 0.0074, ry: 0.008 }, { z: GOOSE.shank, rx: 0.0098, ry: 0.0106 }], 8, (P, N, into) => mix(K.pink, K.pinkDk, 0.25 + 0.45 * sm((-N.z + 0.2) / 0.9), into), { M: down, hull: LINE * 0.75, ink: K.ink, seed: 8.3 });
    out.shank = G.drawnIn().geo(); }
  { const G = new Ink();
    const f = upend ? 0.34 : 1; ribbon(G, [V(0, 0.004 * f, -0.016 * f), V(0, 0.007 * f, 0.035 * f), V(0, 0.003 * f, 0.092 * f)], 0.047 * f, V(0, 1, 0), upend ? CELL.webSoft : CELL.web, K.one);
    out.foot = G.drawnIn().geo(); }
  out.K = K;
  return out;
}

// The order the goose's parts go into a rig, and one goose's worth of them.
export const GOOSE_PARTS = ['body', 'wingL', 'wingR', 'tail', 'neck0', 'neck1', 'neck2', 'neck3', 'neck4', 'head', 'thigh', 'shank', 'foot'];
export function gooseList(geos) { return [geos.body, geos.wingL, geos.wingR, geos.tail, ...geos.neck, geos.head, geos.thigh, geos.shank, geos.foot]; }
// ids: the rig's numbers for the geometries of gooseList(), in that order; add(id) makes a part of one.
export function gooseParts(add, ids) {
  return { body: add(ids[0]), wing: [add(ids[1]), add(ids[2])], tail: add(ids[3]), neck: [4, 5, 6, 7, 8].map(i => add(ids[i])), head: add(ids[9]), thigh: [add(ids[10]), add(ids[10])], shank: [add(ids[11]), add(ids[11])], foot: [add(ids[12]), add(ids[12])] };
}
export function showGoose(rig, G, on, legs = on) {
  rig.show(G.body, on); rig.show(G.wing[0], on); rig.show(G.wing[1], on); rig.show(G.tail, on); for (const i of G.neck) rig.show(i, on); rig.show(G.head, on);
  for (let k = 0; k < 2; k++) { rig.show(G.thigh[k], legs); rig.show(G.shank[k], legs); rig.show(G.foot[k], legs); }
}

// POSE: what poseGoose reads.
//   x, y, z, yaw, s         where it is (y: the ground, or the water, under it), which way it faces, its size
//   lift, fwd, pitch, roll  the body: above its standing height, carried forward, nose down (+), its +x side up (+)
//   neck [5], neckYaw       each length's bend (+ down), and the turn of the whole neck, shared out along it
//   head, headYaw, headRoll the head on the neck
//   wing [l, r], tailUp, tailWag, tailRoll (the fan turned on its own length)
//   legs                    'stand': feet [l, r] = { x, y, z (in its own frame: y above the ground under it), toe }
//                           'kick':  kick [l, r] = { toe (the foot's opening from the flank, 0 folded) }: upended, the feet
//                                    folded against the flanks where the water meets them
//                           'none':  out of sight
export const newPose = () => ({ x: 0, y: 0, z: 0, yaw: 0, s: 1, lift: 0, fwd: 0, pitch: 0, roll: 0, sway: 0, neck: [0, 0, 0, 0, 0], neckYaw: 0, head: 0, headYaw: 0, headRoll: 0, wing: [0, 0], tailUp: 0, tailWag: 0, legs: 'stand',
  feet: [{ x: -0.056, y: 0, z: 0, toe: 0 }, { x: 0.056, y: 0, z: 0, toe: 0 }], kick: [{ a: 0, b: 0, out: 0, toe: 0 }, { a: 0, b: 0, out: 0, toe: 0 }] });
// The neck's shapes: five bends and the head's (radians; a bend up is negative).
export const NECK = {
  rest: [-1.0, -0.3, -0.05, 0.2, 0.35, 0.82],        // standing easy, an S
  tall: [-1.1, -0.2, -0.05, 0.05, 0.1, 1.25],        // up and alert
  watch: [-0.85, -0.2, 0.1, 0.35, 0.5, 0.75],        // arched over, looking down at the water (as he painted it)
  up: [-1.15, -0.2, -0.1, 0, 0.05, 0.45],            // looking up
  walk: [-0.92, -0.28, 0, 0.22, 0.3, 0.72],
  swim: [-0.95, -0.4, -0.05, 0.25, 0.35, 0.8],
  dip: [-0.34, 0.16, 0.3, 0.3, 0.26, 0.24],          // the bill to the water
  under: [0.5, 0.28, 0.1, 0, 0, 0.1],                // curled down and under, upended
  swallow: [-1.05, -0.2, -0.08, -0.02, 0, 0.45],     // up from the water, the bill lifted to let it run down
  back: [-1.35, -0.75, -0.6, -0.45, -0.3, 0.4],      // the long neck laid back, the head on its own back
  preen: [-1.0, -0.3, 0.45, 0.95, 0.95, 1.1],        // the bill to its own breast
  call: [-1.0, -0.22, -0.05, 0.05, 0.12, 0.85],      // stretched, the bill a little up
};
export function neckMix(P, a, b, k) { for (let i = 0; i < 5; i++) P.neck[i] = a[i] + (b[i] - a[i]) * k; P.head = a[5] + (b[5] - a[5]) * k; return P; }

const _root = new THREE.Matrix4(), _body = new THREE.Matrix4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _l = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _p = V(), _sc = V(1, 1, 1);
const _h = V(), _f = V(), _d1 = V(), _d2 = V(), _x = V(), _y = V(), _z = V(), _k = V(), FWD = V(0, 0, 1);
const local = (out, x, y, z, yaw, pitch, roll) => out.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _sc);
// A part that hangs down its own -y, stood at `at` and pointed along `dir` (unit), in the frame of `parent`.
function aim(out, parent, at, dir, twist = FWD) {
  _y.copy(dir).multiplyScalar(-1); _x.crossVectors(_y, twist); if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _y).normalize();
  _l.makeBasis(_x, _y, _z).setPosition(at); return out.multiplyMatrices(parent, _l);
}
// (a foot lies along its own z: toes that way, its flat up)
function lay(out, parent, at, dir, up) {
  _z.copy(dir).normalize(); _x.crossVectors(up, _z); if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x).normalize();
  _l.makeBasis(_x, _y, _z).setPosition(at); return out.multiplyMatrices(parent, _l);
}
export function poseGoose(rig, G, P) {
  const Z = GOOSE;
  _root.compose(_p.set(P.x, P.y, P.z), _q.setFromEuler(_e.set(0, P.yaw, 0, 'YXZ')), _sc.setScalar(P.s)); _sc.set(1, 1, 1);
  local(_l, P.sway || 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll); _body.multiplyMatrices(_root, _l); rig.mat(G.body, _body);
  // wings: lifted off the back, hinged at the shoulder
  for (let k = 0; k < 2; k++) { const side = k ? 1 : -1, w = P.wing[k]; local(_l, side * Z.wingAt[0], Z.wingAt[1], Z.wingAt[2], side * w * 0.25, -w * 0.3, side * w); rig.mat(G.wing[k], _m.multiplyMatrices(_body, _l)); }
  local(_l, Z.tailAt[0], Z.tailAt[1], Z.tailAt[2], P.tailWag, P.tailUp, P.tailRoll || 0); rig.mat(G.tail, _m.multiplyMatrices(_body, _l));
  // the neck and the head
  // (the turn of the head is about the upright: where a length of neck stands up, it turns about its own length;
  // where it lies level, it swings to the side)
  const ny = P.neckYaw / 5.5; let cum = P.pitch + P.neck[0];
  local(_l, Z.neckAt[0], Z.neckAt[1], Z.neckAt[2], ny * 0.5 * Math.cos(cum), P.neck[0], -ny * 0.5 * Math.sin(cum)); _m.multiplyMatrices(_body, _l); rig.mat(G.neck[0], _m);
  for (let i = 1; i < 5; i++) { cum += P.neck[i]; local(_l, 0, 0, Z.neck[i - 1], ny * Math.cos(cum), P.neck[i], -ny * Math.sin(cum)); _m2.multiplyMatrices(_m, _l); _m.copy(_m2); rig.mat(G.neck[i], _m); }
  cum += P.head; const hy = ny + P.headYaw;
  local(_l, 0, 0, Z.neck[4], hy * Math.cos(cum), P.head, P.headRoll - hy * Math.sin(cum)); rig.mat(G.head, _m2.multiplyMatrices(_m, _l));
  // the legs
  if (P.legs === 'none') return;
  local(_l, P.sway || 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll);                                   // the body in the goose's own frame
  for (let k = 0; k < 2; k++) {
    const side = k ? 1 : -1;
    if (P.legs === 'stand') {
      const ft = P.feet[k]; _h.set(side * Z.hip[0], Z.hip[1], Z.hip[2]).applyMatrix4(_l); _f.set(ft.x, ft.y + Z.ankle, ft.z);
      // two lengths from the hip to the ankle, the joint between them behind (a bird's)
      _k.subVectors(_f, _h); let D = _k.length(); const a = Z.thigh, b = Z.shank; if (D > (a + b) * 0.995) { D = (a + b) * 0.995; _k.setLength(D); _f.addVectors(_h, _k); } if (D < Math.abs(a - b) + 0.005) D = Math.abs(a - b) + 0.005;
      const down = Math.hypot(_k.x, _k.y), base = Math.atan2(_k.z, down), a1 = base - Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)), a2 = base + Math.acos(clamp((b * b + D * D - a * a) / (2 * b * D), -1, 1));
      const ex = down > 1e-5 ? _k.x / down : 0, ey = down > 1e-5 ? _k.y / down : -1;
      _d1.set(ex * Math.cos(a1), ey * Math.cos(a1), Math.sin(a1)); _d2.set(ex * Math.cos(a2), ey * Math.cos(a2), Math.sin(a2));
      aim(_m, _root, _h, _d1); rig.mat(G.thigh[k], _m);
      _h.addScaledVector(_d1, a); aim(_m, _root, _h, _d2); rig.mat(G.shank[k], _m);
      _f.y -= Z.ankle; local(_l, _f.x, _f.y, _f.z, side * 0.14, ft.toe, 0); rig.mat(G.foot[k], _m.multiplyMatrices(_root, _l));
      local(_l, P.sway || 0, Z.bodyY + P.lift, P.fwd || 0, 0, P.pitch, P.roll);
    } else {
      // upended: the thigh stays in the feathers; the shank only just shows, folded, from the flank where the water
      // meets it on the belly side; the foot lies folded against the flank from there, and now and then opens out from
      // it and sweeps back (a paddle), just at the surface. (Where the water is on the body: the root of the frame is the
      // water's surface, so it is where the body's own height above it comes to nothing.)
      const kk = P.kick[k], th = P.pitch, cs = Math.cos(th), sn = Math.max(0.3, Math.sin(th)), c0 = Z.bodyY + P.lift;
      const zw = clamp((c0 - 0.064 * cs - 0.006) / sn, -0.16, 0.06);
      _h.set(side * 0.05, -0.07, zw + 0.02);
      local(_l, _h.x, _h.y, _h.z, 0, 0, 0); _l.scale(_k.set(0.5, 0.5, 0.5)); rig.mat(G.thigh[k], _m.multiplyMatrices(_body, _l));
      _f.set(side * 0.094, -0.064, zw); _d2.subVectors(_f, _h); const sl = _d2.length(); _d2.multiplyScalar(1 / sl);
      aim(_m, _body, _h, _d2); _m.multiply(_l.makeScale(0.8, sl / Z.shank, 0.8)); rig.mat(G.shank[k], _m);
      _k.set(side * (0.06 + 0.85 * kk.toe), -0.45 * kk.toe, -1).normalize(); lay(_m, _body, _f, _k, _d1.set(side, -0.3, 0));
      rig.mat(G.foot[k], _m);
    }
  }
}
// A goose's walk, in its own frame: where its two feet are (and which is off the ground). `ph`: how many strides it has
// taken (a stride is a step of each foot: whoever walks it adds metres gone over `stride` to it, so the stride can
// lengthen with the pace and the feet never patter); `stride`: metres. Fills P.feet, P.roll, P.sway, P.lift.
export function waddle(P, ph, { stride = 0.25, go = 1, calm = false } = {}) {
  const half = stride * 0.25 * go;
  for (let k = 0; k < 2; k++) {
    const f = ((ph + (k ? 0.5 : 0)) % 1 + 1) % 1, ft = P.feet[k], side = k ? 1 : -1;
    if (f < 0.6) { ft.z = half - (f / 0.6) * 2 * half; ft.y = 0; ft.toe = 0; }
    else { const q = (f - 0.6) / 0.4, e = q * q * (3 - 2 * q); ft.z = -half + e * 2 * half; ft.y = 0.03 * go * Math.sin(Math.PI * q); ft.toe = 0.7 * go * Math.sin(Math.PI * q); }
    ft.x = side * (0.056 - 0.01 * go); ft.z -= 0.014;
  }
  const w = Math.sin(ph * TAU) * go;                                           // + : the weight is on the -x foot
  P.roll = (calm ? 0.035 : 0.075) * w; P.sway = -0.013 * w; P.lift = -0.004 * go + 0.004 * go * Math.abs(Math.cos(ph * TAU));
  return ph;
}
// The stride for a pace (metres a second): longer as it hurries, so a goose walked home takes about three steps a second.
export const strideFor = v => Math.max(0.22, Math.min(0.36, 0.17 + 0.28 * v));
