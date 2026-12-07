// Xugu, Wisteria and Goldfish (Qing dynasty, mid/late 19th century), Gallery 135. The word: ease.
//
// A tall hanging scroll in ink and light colour on paper. From the top hangs a wisteria: grey ink branches, racemes of
// pale blue-violet florets, broad lobed leaves washed green and going orange; one orange leaf has come away and is
// falling at the left, and his inscription and seals stand at the right. Below it nothing is painted but water weed (a
// few long grey-green strokes, some soft blue-green touches among them) and the fish: three goldfish seen from above,
// one behind another, heads down the scroll, the telescope kind with eyes that stand out from a broad head, short round
// bodies and a double tail spread like a fan of quick coral strokes (one white with coral fins and tail, one white with a
// crimson head and a pale tail, one white with a red stripe down its back, a red head and a coral tail), and a little
// grey fish beside the lowest. There is no water in it: the water is the bare paper, and you know it only by the weed and
// by the way the fish hang in it. They are going nowhere in particular, at their ease, and that is the word: one a
// scholar of his day would have known for fish like these (Zhuangzi's minnows, which come out and swim about at their
// ease: the joy of fish; the museum says nothing of it, and nothing on screen does), and it is how the show goes.
//
// Look at it and the room's air is the water. His weed draws itself up out of the floor in broad beds of fine strokes
// either side of the work, root to tip, soft blue-green washes among them, a slow current running through them. Then the
// fish come out of the foot of the scroll, as they are swimming down it, one after another in his order from the bottom
// (the striped one, the little grey one close behind it, the crimson-headed one, the coral one last), nose down and out
// from under the frame, down to a toy's height, and away each to its side of the frame among the weed, tails stirring,
// fins sculling. The orange leaf comes out from behind the frame's left side, where he has it falling, and goes down
// through the water beside it as a leaf does, tipping to and fro, face out to the room; five broken-off tips of the
// wisteria come down beside the right side, turning over and over, and catch in the weed there. A few bubbles go up from
// each fish's mouth as it goes, quiet rings of pale ink (he painted none: the weed and the way the fish hang say water;
// these only say it a little more). The fish see the leaf. The striped one comes in beside it and noses it: it bobs up
// and turns (a soft plip); the crimson-headed one comes across low along the wall and noses it from the near side, and
// then the little grey one from in front; it comes to rest low on the tips of a darker tuft of weed beside the frame,
// tipped towards you, which gives a little under it and bobs once, and the four of them go round it there, all the same
// way, slowly, turning it with them. Then they swim off at their ease, each its own round of the weed on its own side of
// the frame, and now and then one comes back to the leaf, for as long as you keep looking. When you stop, they swim back
// up under the scroll and into it the way they came, the leaf and the florets go back up past the frame, and the weed
// draws itself back down to the floor.
// Where they swim is kept out of the line between a toy's eye, low in the room, and the picture, so that the guard never
// has a fish to cut: beside the frame they go as they please; in front of it only low and near the wall, crossing.
//
// How it is made: two draw calls. (1) Everything is one buffer of his marks, moved on the CPU and drawn with one
// material and one small atlas (a wash, a tail stroke, a weed, a leaf, a floret, a bubble, an eye, a line of ink): each
// fish is a short deep body under some thirty soft washes laid over it and bent to its curve, melting into each other
// (so its outline is his, lost and found), his small red-orange dabs for eyes, the mouth, and its fins and
// double tail as broad dry strokes that fan out, curl away from the middle and trail; the whole fish bends with a wave
// that runs from the head to the tip of the tail and curls into its turns. The weed are long strokes turned to the eye
// about their own length. The little grey fish has no body under it: it is his few strokes of ink, a dark one down its
// back and a paler one under it, the head a darker dab, crossed so that it reads from any side. (2) Soft shadows on the floor under the fish and the leaf, faint, as light comes down through
// water. Nothing is solid: the toy swims through them. The fish are his, a little larger than life (a fifth), so they read
// at a toy's height; everything swims under the foot of the frame and to its sides, and the guard is on every mark.
// Nothing changes the number of lights.
// With "Reduce motion and flashing" on (read as the show runs): the tails beat slower and shorter, the fins scull less,
// the weed barely sways, the leaf rocks half as much and the florets turn more slowly, and every sound is quieter. The
// round the fish swim about the leaf is slow at any setting (a turn takes six seconds). Nothing flashes.
// Sound: the water, and nothing else. A soft plip each time a fish noses the leaf, a hush as it
// settles (no tune: care rules 3, 5 and 10; nothing is added to say where the picture is from).
//
// The striped goldfish is also what gets out (src/escape/goldfish.js); while it is out, the other three come out without
// it, and the crimson-headed one and the little grey one nose the leaf.
//
// What it does not do: his inscription and seals are never moved, copied, read out or lit, and no character or seal-like
// mark is drawn anywhere; the wisteria stays in the picture (only the leaf he lets fall and five broken-off tips come down beside
// it); and no fish is fed, caught, chased or startled, because his fish are at their ease and the show is that.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, canvasTexture, guardBlock } from '../paintlife.js';
import { noise } from './stagecraft.js';

const PI = Math.PI, TAU = PI * 2;
const sm = ease.smooth;

// ------------------------------------------------------------------ the atlas: his marks --
// Eleven cells side by side, each 128 wide and 256 high; a mark's root is at the foot of its cell, its tip at the top.
export const CELL = { solid: 0, wash: 1, tail: 2, weed: 3, blot: 4, eye: 5, leaf: 6, floret: 7, bubble: 8, line: 9, back: 10 };
const COLS = 11, PX = 128, PY = 256, PAD = 3;
// (s across, -1..1; t along, -1 at the root to 1 at the tip) -> the texture's u, v
export function cellUV(c, s, t, out) {
  out[0] = (c * PX + PAD + (s + 1) * 0.5 * (PX - 2 * PAD)) / (COLS * PX);
  out[1] = (PAD + (t + 1) * 0.5 * (PY - 2 * PAD)) / PY;
  return out;
}
let _atlas = null;
export function fishAtlas() {
  if (_atlas) return _atlas;
  _atlas = canvasTexture(COLS * PX, PY, g => {
    let seed = 46472; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const cell = (i, draw) => { g.save(); g.translate(i * PX, 0); g.beginPath(); g.rect(0, 0, PX, PY); g.clip(); draw(); g.restore(); };
    const rgba = (r, gg, b, a) => `rgba(${r | 0},${gg | 0},${b | 0},${a})`;
    cell(CELL.solid, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, PX, PY); });
    // a wash: a pale soft pool of colour, its outline uneven and lost: thick in the middle, thinning out to nothing at its
    // edge (the paint stipples that thinning, so that one wash melts into the next)
    cell(CELL.wash, () => {
      for (let k = 0; k < 7; k++) {
        const cx = 64 + (R() - 0.5) * 24, cy = 128 + (R() - 0.5) * 100, rx = 38 + R() * 16, ry = 60 + R() * 40;
        g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, rgba(255, 255, 255, 0.8)); gr.addColorStop(0.55, rgba(253, 252, 250, 0.55)); gr.addColorStop(1, rgba(250, 248, 245, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
      }
    });
    // a tail stroke: his loaded brush pressed at the root and dragged out dry, so that it splits into hairs at the tip
    cell(CELL.tail, () => {
      // broad where the brush was pressed down, its sides feathered, thinning and splitting only towards the tip
      const W = 60;
      const body = () => { g.beginPath(); g.moveTo(64 - W * 0.55, 256); g.bezierCurveTo(64 - W * 1.05, 190, 64 - W * 0.85, 90, 64 - 6, 6); g.lineTo(64 + 6, 6); g.bezierCurveTo(64 + W * 0.85, 90, 64 + W * 1.05, 190, 64 + W * 0.55, 256); g.closePath(); };
      body(); g.fillStyle = rgba(255, 255, 255, 1); g.fill();
      g.save(); body(); g.clip();
      for (let k = 0; k < 22; k++) {
        const x0 = 64 + (R() - 0.5) * W * 1.6, sh = 214 + R() * 41;
        g.strokeStyle = rgba(sh, sh, sh, 0.45 + R() * 0.4); g.lineWidth = 2 + R() * 4;
        g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + (64 - x0) * 0.2, 130, 64 + (x0 - 64) * 0.35, 0); g.stroke();
      }
      g.restore();
      // the feathered sides and the split tip: thin cuts along the hairs, from the edges in and from the tip down
      g.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 7; k++) { const x = 64 + (k - 3) * 15 + (R() - 0.5) * 6, y0 = 30 + R() * 70; g.strokeStyle = rgba(0, 0, 0, 1); g.lineWidth = 1.2 + R() * 1.6; g.beginPath(); g.moveTo(x * 0.9 + 6.4, y0); g.quadraticCurveTo(x, y0 * 0.45, 64 + (x - 64) * 0.4, -4); g.stroke(); }
      for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) { const y = 60 + k * 30 + R() * 14, x = 64 + sd * (W * 0.95 - k * 1.5); g.strokeStyle = rgba(0, 0, 0, 1); g.lineWidth = 1.5 + R() * 1.5; g.beginPath(); g.moveTo(x + sd * 10, y + 16); g.quadraticCurveTo(x - sd * 4, y - 10, x - sd * 16, y - 46); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    });
    // a water weed: a long thin stroke, swelling a little in the middle, its core darker, broken where the brush lifted
    cell(CELL.weed, () => {
      g.fillStyle = rgba(255, 255, 255, 1);
      g.beginPath(); g.moveTo(58, 254); g.bezierCurveTo(30, 170, 36, 60, 66, 2); g.bezierCurveTo(92, 60, 98, 170, 72, 254); g.closePath(); g.fill();
      g.strokeStyle = rgba(170, 170, 170, 0.8); g.lineWidth = 7; g.beginPath(); g.moveTo(65, 250); g.quadraticCurveTo(62, 120, 66, 10); g.stroke();
      g.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 3; k++) { const y = 40 + R() * 170; g.fillStyle = rgba(0, 0, 0, 0.9); g.beginPath(); g.ellipse(64 + (R() - 0.5) * 20, y, 26, 3 + R() * 4, (R() - 0.5) * 0.3, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over';
    });
    // a blot: the soft blue-green touches among his weeds, a thin wash thinning out to nothing
    cell(CELL.blot, () => {
      for (let k = 0; k < 7; k++) {
        const cx = 64 + (R() - 0.5) * 34, cy = 128 + (R() - 0.5) * 60, r = 34 + R() * 26;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, rgba(255, 255, 255, 0.5)); gr.addColorStop(0.6, rgba(240, 240, 240, 0.3)); gr.addColorStop(1, rgba(232, 232, 232, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      }
    });
    // an eye: his is a small dab of red-orange at the front of the head, soft at its edge, a little deeper at its heart
    cell(CELL.eye, () => {
      const gr = g.createRadialGradient(64, 128, 0, 64, 128, 60); gr.addColorStop(0, rgba(214, 84, 58, 1)); gr.addColorStop(0.45, rgba(226, 112, 74, 0.95)); gr.addColorStop(1, rgba(232, 130, 90, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(64, 128, 60, 0, TAU); g.fill();
    });
    // a leaf: the lobed leaf he lets fall at the left of the picture, warm orange going green, its veins in ink
    cell(CELL.leaf, () => {
      // (drawn in a space as wide as the leaf's card is for its length, then squeezed into the cell)
      g.scale(128 / 184, 1);
      const cx = 92, cy = 142, P = [];
      for (let i = 0; i <= 140; i++) {
        const th = -PI + TAU * i / 140, lobe = 1 + 0.17 * Math.pow(Math.abs(Math.cos(3.5 * th)), 3) - 0.05, ser = 1 + 0.025 * Math.sin(th * 41);
        const r = 104 * (0.8 + 0.2 * Math.cos(th)) * lobe * ser * (1 - 0.3 * Math.exp(-((Math.abs(th) - PI) ** 2) / 0.05));
        P.push([cx + Math.sin(th) * r * 0.86, cy - Math.cos(th) * r * 1.0]);
      }
      const path = () => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
      path(); const gr = g.createLinearGradient(20, 250, 170, 30); gr.addColorStop(0, '#d48659'); gr.addColorStop(0.45, '#dd9d6d'); gr.addColorStop(0.75, '#bfa77c'); gr.addColorStop(1, '#a4ad87'); g.fillStyle = gr; g.fill();
      g.save(); path(); g.clip();
      for (let k = 0; k < 9; k++) { g.fillStyle = R() < 0.55 ? rgba(206, 118, 78, 0.16 + R() * 0.2) : rgba(146, 160, 120, 0.16 + R() * 0.2); g.beginPath(); g.ellipse(20 + R() * 150, 30 + R() * 200, 20 + R() * 26, 12 + R() * 20, R() * 3, 0, TAU); g.fill(); }
      g.restore();
      path(); g.strokeStyle = 'rgba(150,92,60,0.55)'; g.lineWidth = 2.5; g.stroke();
      // the veins: from the foot of the blade out to each lobe, in his warm ink
      g.strokeStyle = 'rgba(92,66,48,0.7)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx, 256); g.lineTo(cx, 214); g.quadraticCurveTo(cx - 4, 140, cx, 42); g.stroke();
      g.lineWidth = 2;
      for (const a of [-2.1, -1.25, -0.5, 0.5, 1.25, 2.1]) { const r = 92 * (0.8 + 0.2 * Math.cos(a)); g.beginPath(); g.moveTo(cx, 208 - Math.abs(a) * 22); g.quadraticCurveTo(cx + Math.sin(a) * r * 0.35, cy - Math.cos(a) * r * 0.4, cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8); g.stroke(); }
    });
    // a floret of the wisteria: the broken-off tip of one of his racemes, a fine stalk hung with dabs of pale blue violet,
    // biggest at the top and smaller down to its tip (the stalk's end is at the top of the cell, the tip at its foot)
    cell(CELL.floret, () => {
      g.strokeStyle = 'rgba(110,104,118,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(66, 4); g.quadraticCurveTo(58, 120, 64, 236); g.stroke();
      for (let k = 0; k < 8; k++) {
        const y = 34 + k * 27, r = 27 - k * 2.4, x = 64 + (k % 2 ? 1 : -1) * (15 - k * 1.2) + (R() - 0.5) * 6;
        g.fillStyle = k % 3 === 2 ? '#9196cb' : '#aab0de'; g.beginPath(); g.ellipse(x, y, r, r * 0.82, (R() - 0.5) * 0.8, 0, TAU); g.fill();
        g.fillStyle = 'rgba(108,112,168,0.85)'; g.beginPath(); g.ellipse(x + 2, y + r * 0.3, r * 0.5, r * 0.4, 0, 0, TAU); g.fill();
      }
    });
    // a bubble: he painted none, so it is only a quiet ring of pale ink, broken where the brush lifted, clear inside
    cell(CELL.bubble, () => {
      g.lineCap = 'round';
      for (const [a0, a1, w] of [[0.35, 1.95, 8], [2.2, 3.85, 6], [4.15, 5.75, 7]]) { g.strokeStyle = rgba(255, 255, 255, 0.85); g.lineWidth = w; g.beginPath(); g.arc(64, 128, 48, a0, a1); g.stroke(); }
    });
    // a line of ink: a light touch, swelling in the middle and lifting off at both ends, dry in places
    cell(CELL.line, () => {
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(30, 80, 30, 180, 64, 252); g.bezierCurveTo(98, 180, 98, 80, 64, 4); g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 3 + R() * 3; g.beginPath(); const x = 46 + R() * 36; g.moveTo(x, 20 + R() * 60); g.lineTo(x + (R() - 0.5) * 8, 150 + R() * 80); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    });
    // a fish's back in one stroke: the brush pressed down full at the head and lifted away to the tail, solid, with one
    // short break near the tail where it ran dry (the head is at the top of the cell)
    cell(CELL.back, () => {
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 250); g.bezierCurveTo(52, 200, 22, 110, 30, 46); g.bezierCurveTo(36, 8, 92, 8, 98, 46); g.bezierCurveTo(106, 110, 76, 200, 64, 250); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,1)'; g.lineWidth = 3; g.beginPath(); g.moveTo(54, 206); g.lineTo(74, 200); g.stroke(); g.globalCompositeOperation = 'source-over';
    });
  });
  _atlas.generateMipmaps = true; _atlas.minFilter = THREE.LinearMipmapLinearFilter; _atlas.anisotropy = 4;
  return _atlas;
}

// His paint: the atlas, lit by the room, glowing a little in its own colours (the galleries are dark at night). Both
// faces of every mark are drawn. A wash, a blot, an eye or a bubble's rim thins out at its edge in a fine stipple (nothing is
// blended: a mark is there or not), so that his washes melt into each other; the stipple is laid on the mark itself, so it
// goes with it, in steps never finer than a pixel of the screen, so that it does not fizz. The strokes keep their dry edge.
// In the 20 cm beyond the camera's near plane (or 12 cm from the eye) every mark dissolves, so nothing is sliced by it.
export function fishPaint({ glow = 0.72, rough = 1, gone = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: fishAtlas(), vertexColors: true, roughness: rough, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, side: THREE.DoubleSide });
  // (gone: the escapee's, which comes apart in specks as it goes home: uGone 0 to 1, as the escape kit's own paint does)
  const u = gone ? (m.userData.u = { uGone: { value: 0 } }) : null;
  m.onBeforeCompile = sh => {
    if (u) sh.uniforms.uGone = u.uGone;
    // (the camera's near plane, from its projection, for the fade before it)
    sh.vertexShader = 'varying float vNearC;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vNearC = projectionMatrix[3][2] / (projectionMatrix[2][2] - 1.0);');
    sh.fragmentShader = 'varying float vNearC;\n' + (u ? 'uniform float uGone;\n' : '') + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;')
      .replace('#include <lights_physical_fragment>', '  { float fr = abs(dot(normalize(normal), normalize(vViewPosition))); float k = mix(0.56, 1.0, smoothstep(0.06, 0.38, fr)); diffuseColor.rgb *= k; totalEmissiveRadiance *= k; }\n#include <lights_physical_fragment>')
      .replace('#include <alphatest_fragment>', '  { float ci = floor(vMapUv.x * ' + COLS + '.0); if (ci == 1.0 || ci == 4.0 || ci == 5.0 || ci == 8.0) { vec2 tx = vMapUv * vec2(' + COLS * PX + '.0, ' + PY + '.0); float fp = exp2(ceil(log2(max(1.0, max(fwidth(tx).x, fwidth(tx).y))))); vec2 bq = mod(floor(tx / fp), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0; if (diffuseColor.a < 0.04 + 0.9 * bt) discard; } else if (diffuseColor.a < 0.42) discard;\n'
        + '    { vec2 sq = mod(floor(gl_FragCoord.xy), 4.0); float st = (mod(sq.x + sq.y * 2.0, 4.0) * 4.0 + mod(sq.x * 3.0 + sq.y, 4.0) + 0.5) / 16.0; if (clamp((vViewPosition.z - max(vNearC, 0.12)) / 0.2, 0.0, 1.0) < st) discard; } }' + (u ? '\n  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }' : ''));
  };
  m.customProgramCacheKey = () => 'xugu-goldfish' + (u ? '-gone' : '');
  return m;
}

// ------------------------------------------------------------------ marks: one buffer, moved on the CPU --
const _uv = [0, 0];
export class Marks {
  constructor(maxV, maxI) {
    this.maxV = maxV; this.maxI = maxI; this.nv = 0; this.ni = 0;
    this.pos = new Float32Array(maxV * 3); this.nor = new Float32Array(maxV * 3); this.uv = new Float32Array(maxV * 2); this.col = new Float32Array(maxV * 3).fill(1);
    this.idx = new Uint16Array(maxI);
    for (let v = 0; v < maxV; v++) { this.pos[v * 3 + 1] = -50; this.nor[v * 3 + 1] = 1; }
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setIndex(new THREE.BufferAttribute(this.idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  }
  verts(n) { const b = this.nv; this.nv += n; if (this.nv > this.maxV) throw new Error('Marks: too many corners'); return b; }
  tri(a, b, c) { if (this.ni + 3 > this.maxI) throw new Error('Marks: too many triangles'); this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
  uvAt(v, cell, s, t) { cellUV(cell, s, t, _uv); this.uv[v * 2] = _uv[0]; this.uv[v * 2 + 1] = _uv[1]; }
  tint(v, c, k = 1) { this.col[v * 3] = c.r * k; this.col[v * 3 + 1] = c.g * k; this.col[v * 3 + 2] = c.b * k; }
  // a quad: four corners, in order round it (s, t: -1,-1  1,-1  1,1  -1,1)
  quad(cell, c, t0 = -1, t1 = 1) {
    const b = this.verts(4);
    for (let k = 0; k < 4; k++) { const s = k === 1 || k === 2 ? 1 : -1, t = k < 2 ? t0 : t1; this.uvAt(b + k, cell, s, t); this.tint(b + k, c); }
    this.tri(b, b + 1, b + 2); this.tri(b, b + 2, b + 3);
    return b;
  }
  // a patch: (n + 1) x (n + 1) corners over one cell, row by row (s across, t along), to be bent over a form
  patch(cell, c, n = 2) {
    const b = this.verts((n + 1) * (n + 1));
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const v = b + j * (n + 1) + i; this.uvAt(v, cell, -1 + 2 * i / n, -1 + 2 * j / n); this.tint(v, c); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i; this.tri(a, a + 1, a + n + 2); this.tri(a, a + n + 2, a + n + 1); }
    return b;
  }
  // a ribbon of n segments: (n + 1) pairs of corners, left and right, root to tip
  ribbon(cell, n, c, cTip = c) {
    const b = this.verts((n + 1) * 2);
    for (let j = 0; j <= n; j++) { const t = -1 + 2 * j / n; this.uvAt(b + j * 2, cell, -1, t); this.uvAt(b + j * 2 + 1, cell, 1, t); _cm.copy(c).lerp(cTip, j / n); this.tint(b + j * 2, _cm); this.tint(b + j * 2 + 1, _cm); }
    for (let j = 0; j < n; j++) { const a = b + j * 2; this.tri(a, a + 1, a + 3); this.tri(a, a + 3, a + 2); }
    return b;
  }
  put(v, x, y, z) { const o = v * 3; this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z; }
  norm(v, x, y, z) { const o = v * 3; this.nor[o] = x; this.nor[o + 1] = y; this.nor[o + 2] = z; }
  hide(b, n) { for (let v = b; v < b + n; v++) { this.pos[v * 3] = 0; this.pos[v * 3 + 1] = -50; this.pos[v * 3 + 2] = 0; } }
  done() { this.geo.setDrawRange(0, this.ni); }
  flush() { this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; }
}
const _cm = new THREE.Color();

// ------------------------------------------------------------------ his goldfish --
// The three in the picture are telescope goldfish seen from above, heads down the scroll: short round bodies, eyes that
// stand out from the sides of a broad head, and a double tail spread like a fan of quick strokes. One is white with coral
// fins and tail; one white with a crimson head and a pale tail; one white with a red stripe down its back, a red head
// and a coral tail; and a little dark one, grey ink, swims beside the last.
// Local space: z forward (the head), y up, x to its right; metres.
const HEX = {
  white: '#f3ebe0', cream: '#e6d9c6', blush: '#eeb79c', coral: '#e57d5b', coralTip: '#f0a586', crimson: '#c4434a', red: '#cd4f4c',
  pale: '#ddd1c1', paleTip: '#efe8de', ink: '#5f5852', inkDark: '#48423d', inkPale: '#9a9088', inkTip: '#958b82', crimsonPale: '#de8a80', crimsonDeep: '#9a2732', eye: '#e2845a', mouth: '#cf8f7c',
};
export const KINDS = {
  coral: { len: 0.18, wid: 0.092, hgt: 0.104, tail: 0.165, fin: 'coral', tailC: 'coral', tailTip: 'coralTip', body: 'white', eyes: true },
  crown: { len: 0.172, wid: 0.09, hgt: 0.1, tail: 0.15, fin: 'pale', tailC: 'pale', tailTip: 'paleTip', body: 'redhead', eyes: true },
  stripe: { len: 0.186, wid: 0.094, hgt: 0.108, tail: 0.16, fin: 'coral', tailC: 'coral', tailTip: 'coralTip', body: 'stripe', eyes: true },
  little: { len: 0.115, wid: 0.036, hgt: 0.044, tail: 0.058, fin: 'ink', tailC: 'ink', tailTip: 'inkTip', body: 'ink', eyes: false, slim: true },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
// The colour of its body at a point (x, y, z as fractions of its half width, half height, half length).
function bodyColor(K, x, y, z, R, out) {
  if (K.body === 'ink') {
    // grey ink, darker along the back, paler under
    out.set(HEX.ink).lerp(_c1.set(HEX.inkDark), clamp01(y * 0.9 + 0.1)).lerp(_c2.set(HEX.inkPale), clamp01(-y * 1.1));
  } else {
    out.set(HEX.white);
    if (K.body === 'redhead') {
      // (his red: laid over the front of the head with an uneven edge, paler where it runs out wet, deeper at the snout and
      // between the eyes)
      const ang = Math.atan2(y, x), edge = 0.3 + 0.1 * Math.sin(ang * 3 + 1.3) + 0.05 * Math.sin(ang * 7 + 0.4);
      _c1.set(HEX.crimsonPale).lerp(_c2.set(HEX.crimson), sm(ramp(z, edge + 0.06, edge + 0.38)));
      _c1.lerp(_c2.set(HEX.crimsonDeep), Math.max(sm(ramp(z, 0.78, 1.0)), 0.7 * sm(ramp(y, 0.05, 0.55)) * sm(ramp(z, 0.42, 0.7))));
      out.lerp(_c1, sm(ramp(z, edge, edge + 0.18)));
    }
    else if (K.body === 'stripe') {
      const s = sm(ramp(y, 0.25, 0.7)) * sm(1 - ramp(Math.abs(x), 0.25, 0.6)) * sm(ramp(z, -0.92, -0.62)), h = sm(ramp(z, 0.45, 0.75)) * sm(ramp(y, -0.55, -0.1));
      out.lerp(_c1.set(HEX.red), Math.max(s, h * 0.9));
    } else out.lerp(_c1.set(HEX.blush), 0.45 * sm(ramp(z, 0.45, 0.85)) * sm(ramp(y, -0.4, 0.1)));
    // the white of his fish is a thin chalky wash: warmer underneath, and where it turns away
    out.lerp(_c1.set(HEX.cream), clamp01(-y * 0.6) * 0.55);
  }
  const j = 1 + (R() - 0.5) * 0.1, w = (R() - 0.5) * 0.05; out.r *= j + w; out.g *= j; out.b *= j - w;
  return out;
}
// Its body's half height and half width at a point along it (zf from -1 at the root of the tail to 1 at the snout), as
// fractions: short and deep, fullest a little behind the head, the head broad and blunt, narrowing fast to the tail.
const curve = keys => z => { if (z <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (z <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i], t = (z - a) / (b - a), e = t * t * (3 - 2 * t); return va + (vb - va) * e; } return keys[keys.length - 1][1]; };
const DEEP = curve([[-1, 0.2], [-0.82, 0.32], [-0.5, 0.7], [-0.15, 0.96], [0.12, 1], [0.42, 0.9], [0.68, 0.7], [0.88, 0.46], [1, 0.16]]);
const BROAD = curve([[-1, 0.16], [-0.82, 0.26], [-0.5, 0.62], [-0.15, 0.92], [0.12, 1], [0.42, 0.98], [0.68, 0.88], [0.88, 0.62], [1, 0.2]]);
const SLIM_DEEP = curve([[-1, 0.26], [-0.7, 0.45], [-0.3, 0.85], [0.1, 1], [0.5, 0.9], [0.82, 0.62], [1, 0.2]]);
const SLIM_BROAD = curve([[-1, 0.24], [-0.7, 0.45], [-0.3, 0.85], [0.1, 1], [0.5, 0.9], [0.82, 0.62], [1, 0.22]]);
// A point on the body's skin: a (round it, from its right side, up positive) and zf along it; into [x, y, z] and its normal
function skin(K, a, zf, k, P, N) {
  const L2 = K.len / 2, dp = K.slim ? SLIM_DEEP(zf) : DEEP(zf), br = K.slim ? SLIM_BROAD(zf) : BROAD(zf), s = Math.sin(a), c = Math.cos(a);
  const ry = K.hgt / 2 * dp * (s < 0 ? 1.08 : 1), rx = K.wid / 2 * br;
  P[0] = c * rx * k; P[1] = s * ry * k; P[2] = zf * L2;
  const nx = c / Math.max(1e-4, rx), ny = s / Math.max(1e-4, ry), d = (K.slim ? SLIM_DEEP(Math.min(1, zf + 0.02)) - SLIM_DEEP(Math.max(-1, zf - 0.02)) : DEEP(Math.min(1, zf + 0.02)) - DEEP(Math.max(-1, zf - 0.02))) / 0.04;
  const nz = -d * 0.5 / L2 * 0.6, l = Math.hypot(nx, ny, nz) || 1; N[0] = nx / l; N[1] = ny / l; N[2] = nz / l;
}

// One fish's marks in the buffer: its body (a form under his washes), its eyes and mouth, its fins and its tail.
export function makeFish(M, kindName, R) {
  const K = KINDS[kindName], F = { K, name: kindName };
  const L2 = K.len / 2, W2 = K.wid / 2, H2 = K.hgt / 2, c = new THREE.Color(), P = [0, 0, 0], N = [0, 0, 0];
  const rest = [], nrm = [];
  const v0 = M.nv;
  // the form under the washes, a little smaller than they are and almost their colour, so that nothing shows between them
  // (the little one has none: it is only his strokes of ink, below)
  if (!K.slim) {
    const NR = 10, NA = 12, core = M.verts((NR + 1) * NA + 2);
    for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) {
      const a = (i / NA) * TAU, zf = 0.985 - 1.97 * j / NR, v = core + j * NA + i;
      skin(K, a, zf, 0.87, P, N); rest.push(...P); nrm.push(...N);
      M.uvAt(v, CELL.solid, 0, 0); bodyColor(K, P[0] / W2, P[1] / H2, P[2] / L2, R, c); M.tint(v, c, 0.94);
    }
    const tip = core + (NR + 1) * NA, tail0 = tip + 1;
    rest.push(0, -H2 * 0.05, L2); nrm.push(0, 0, 1); M.uvAt(tip, CELL.solid, 0, 0); bodyColor(K, 0, 0, 1, R, c); M.tint(tip, c, 0.94);
    rest.push(0, 0, -L2); nrm.push(0, 0, -1); M.uvAt(tail0, CELL.solid, 0, 0); bodyColor(K, 0, 0, -1, R, c); M.tint(tail0, c, 0.94);
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = core + j * NA + i, b = core + j * NA + (i + 1) % NA, d = a + NA, e = b + NA; M.tri(a, d, b); M.tri(b, d, e); }
    for (let i = 0; i < NA; i++) { M.tri(tip, core + i, core + (i + 1) % NA); M.tri(tail0, core + NR * NA + (i + 1) % NA, core + NR * NA + i); }
  }
  // his washes over it: soft-edged pools of the body's colour laid along it, overlapping, a little darker where each dried,
  // so that its outline is broken and lost and found
  // (smooth: each corner takes the body's own normal where it lies, so that the washes are lit as one form, not as tiles)
  const card = (cell, cx, cy, cz, n, ex, ey, hx, hy, col, t0 = -1, t1 = 1, smooth = false) => {
    M.quad(cell, col, t0, t1);
    for (let k = 0; k < 4; k++) {
      const s = k === 1 || k === 2 ? 1 : -1, t = k < 2 ? -1 : 1, x = cx + ex[0] * s * hx + ey[0] * t * hy, y = cy + ex[1] * s * hx + ey[1] * t * hy, z = cz + ex[2] * s * hx + ey[2] * t * hy;
      rest.push(x, y, z);
      if (!smooth) { nrm.push(...n); continue; }
      const zf = Math.max(-1, Math.min(1, z / L2)), rx = W2 * (K.slim ? SLIM_BROAD(zf) : BROAD(zf)), ry = H2 * (K.slim ? SLIM_DEEP(zf) : DEEP(zf));
      const nx = x / (rx * rx + 1e-6), ny = y / (ry * ry + 1e-6), nz = zf * 0.6 / L2, l = Math.hypot(nx, ny, nz) || 1; nrm.push(nx / l, ny / l, nz / l);
    }
  };
  // (each wash is a small patch laid over the form and bent to it, so that the outline stays his: broken only where a
  // wash's edge gives out, not lumped where a flat card would stand off the curve)
  const ND = 32, PN = 2, Q = [0, 0, 0], QN = [0, 0, 0];
  if (!K.slim) for (let n = 0; n < ND; n++) {
    const zf = 0.93 - 1.8 * ((n + 0.5) / ND) ** 0.92, a0 = n * 2.39996 + R() * 0.5;
    skin(K, a0, zf, 1.0, P, N);
    const col = bodyColor(K, P[0] / W2, P[1] / H2, P[2] / L2, R, c).clone();
    // its size, in the form's own terms: so far round it (radians) and so far along it (of its half length)
    const big = 1 - 0.4 * Math.abs(zf) ** 2, da = (K.slim ? 1.0 : 1.05) * (0.8 + R() * 0.4) * big, dz = (K.slim ? 0.62 : 0.66) * (0.8 + R() * 0.4) * big, tw = (R() - 0.5) * 0.5;
    const lift = 1 + (K.slim ? 0.03 : 0.025) + R() * 0.025;
    M.patch(CELL.wash, col, PN);
    for (let j = 0; j <= PN; j++) for (let i = 0; i <= PN; i++) {
      const sx = -1 + 2 * i / PN, sy = -1 + 2 * j / PN, ra = sx * da * 0.5, rz = sy * dz * 0.5;
      const aa = a0 + ra * Math.cos(tw) - rz * Math.sin(tw) * 1.6, zz = Math.max(-0.99, Math.min(0.995, zf + rz * Math.cos(tw) + ra * Math.sin(tw) * 0.4));
      skin(K, aa, zz, lift, Q, QN); rest.push(...Q); nrm.push(...QN);
    }
  } else {
    // the little one is a few strokes of grey ink: one solid dark stroke down its back, a wash under it for the belly, the head
    // a darker dab; each laid both side-on and from above, crossed, and a dab across it for when it swims at you or away (a
    // hair apart, not one plane), so that it reads from anywhere
    const inkD = new THREE.Color(HEX.inkDark), inkM = new THREE.Color(HEX.ink), inkP = new THREE.Color(HEX.inkPale);
    card(CELL.back, 0, H2 * 0.3, -L2 * 0.02, [1, 0, 0], [0, 1, 0], [0, 0, 1], H2 * 1.1, L2 * 1.04, inkD);
    card(CELL.back, 0, H2 * 0.2, -L2 * 0.02, [0, 1, 0], [1, 0, 0], [0, 0, 1], W2 * 1.15, L2 * 1.0, inkD);
    card(CELL.wash, 0.0015, -H2 * 0.45, L2 * 0.05, [1, 0, 0], [0, 1, 0], [0, 0, 1], H2 * 0.6, L2 * 0.66, inkM);
    card(CELL.wash, -0.0015, H2 * 0.2, L2 * 0.6, [1, 0, 0], [0, 1, 0], [0, 0, 1], H2 * 0.95, L2 * 0.38, inkD);
    card(CELL.wash, 0, H2 * 0.24, L2 * 0.6, [0, 1, 0], [1, 0, 0], [0, 0, 1], W2 * 1.3, L2 * 0.38, inkD);
    card(CELL.wash, 0, H2 * 0.1, L2 * 0.2, [0, 0, 1], [1, 0, 0], [0, 1, 0], W2 * 1.6, H2 * 1.4, inkM);
  }
  // the mouth: a small round of pink at the front of the blunt head
  card(CELL.wash, 0, -H2 * 0.1, L2 * 0.985, [0, 0, 1], [1, 0, 0], [0, 1, 0], K.len * 0.045, K.len * 0.036, c.set(K.slim ? HEX.inkPale : HEX.mouth));
  // the eyes: his are small dabs of red-orange at the front of the head, standing out a little either side (a telescope's);
  // the little one's are only a dot each side
  if (K.eyes) {
    const er = K.len * 0.056, ex = W2 * 0.74, ey = H2 * 0.2, ez = L2 * 0.66, NE = 8, NEr = 5;
    for (const sd of [-1, 1]) {
      const b = M.verts(NE * (NEr + 1));
      for (let j = 0; j <= NEr; j++) for (let i = 0; i < NE; i++) {
        const th = (j / NEr) * PI, ph = (i / NE) * TAU, nx = Math.cos(th), ny = Math.sin(th) * Math.cos(ph), nz = Math.sin(th) * Math.sin(ph);
        rest.push(sd * (ex + nx * er * 0.9), ey + ny * er * 0.92, ez + nz * er); nrm.push(sd * nx, ny, nz);
        const v = b + j * NE + i; M.uvAt(v, CELL.solid, 0, 0); M.tint(v, c.set(HEX.eye).lerp(_c1.set(HEX.red), 0.3 + 0.3 * nx), K.body === 'redhead' ? 0.74 : 0.95);
      }
      for (let j = 0; j < NEr; j++) for (let i = 0; i < NE; i++) { const a = b + j * NE + i, bb = b + j * NE + (i + 1) % NE; if (sd > 0) { M.tri(a, a + NE, bb); M.tri(bb, a + NE, bb + NE); } else { M.tri(a, bb, a + NE); M.tri(bb, bb + NE, a + NE); } }
      const n = [sd * 0.94, 0.15, 0.3], nl = Math.hypot(...n); n[0] /= nl; n[1] /= nl; n[2] /= nl;
      card(CELL.eye, sd * (ex + er * 0.9 + 0.002), ey + er * 0.1, ez + er * 0.2, n, [0, 0, -sd], [0, 1, 0], er * 1.1, er * 1.1, c.set(0xffffff), -0.5, 0.5);
    }
  } else for (const sd of [-1, 1]) card(CELL.wash, sd * (W2 * 0.3 + 0.002), H2 * 0.22, L2 * 0.58, [sd, 0, 0], [0, 0, -sd], [0, 1, 0], K.len * 0.05, K.len * 0.06, c.setRGB(0.24, 0.23, 0.22), -0.6, 0.6);
  F.rigid = { v0, n: M.nv - v0, rest: new Float32Array(rest), nrm: new Float32Array(nrm) };
  // the strokes that move: the double tail, two fans spread to either side and a little down (the little one's tail is
  // single, forked up and down); the paired fins under the body, the anal fins, the dorsal fin along the back
  const fin = new THREE.Color(HEX[K.fin]), tailC = new THREE.Color(HEX[K.tailC]), tailTip = new THREE.Color(HEX[K.tailTip]);
  F.strokes = [];
  const NT = K.slim ? 4 : 8, SEG = 4;
  for (const sd of [-1, 1]) for (let i = 0; i < NT; i++) {
    const f = (i + 0.5) / NT, j = 1 + (R() - 0.5) * 0.2;
    F.strokes.push({
      kind: 'tail', sd, a: K.slim ? 0.08 + f * 0.5 : 0.04 + f * 1.12 + (R() - 0.5) * 0.08, len: K.tail * (K.slim ? 0.9 + 0.25 * f : 0.72 + 0.38 * Math.sin(PI * (0.2 + f * 0.65))) * j,
      w: K.tail * (K.slim ? 0.36 : 0.42) * (0.85 + R() * 0.3), ph: R() * TAU, b: M.ribbon(CELL.tail, SEG, tailC, tailTip), n: SEG, cv: (K.slim ? 0.25 : 0.2 + 0.5 * f) * (0.8 + R() * 0.4), droop: K.slim ? 1.45 : 0.45 + (R() - 0.5) * 0.16,
    });
  }
  const finStroke = (kind, sd, root, dir, len, w, c0, c1 = c0) => F.strokes.push({ kind, sd, root, dir, len, w, ph: R() * TAU, b: M.ribbon(CELL.tail, 2, c0, c1), n: 2 });
  const finTip = fin.clone().lerp(tailTip, 0.6);
  for (const sd of [-1, 1]) {
    finStroke('pec', sd, [sd * W2 * 0.5, -H2 * 0.38, L2 * 0.3], [sd * 0.72, -0.42, -0.55], K.len * 0.34, K.len * 0.2, fin, finTip);
    finStroke('pel', sd, [sd * W2 * 0.22, -H2 * 0.78, -L2 * 0.08], [sd * 0.4, -0.72, -0.56], K.len * 0.3, K.len * 0.17, fin, finTip);
    if (!K.slim) finStroke('pel', sd, [sd * W2 * 0.1, -H2 * 0.62, -L2 * 0.62], [sd * 0.25, -0.62, -0.74], K.len * 0.26, K.len * 0.15, fin, finTip);
  }
  for (let i = 0; i < 2; i++) finStroke('dor', 0, [0, H2 * (0.86 - i * 0.08), L2 * (0.0 - i * 0.26)], [0, 0.42, -0.9], K.len * (0.26 - i * 0.05), K.len * 0.16, fin, finTip);
  F.mouth = 0;
  return F;
}

// Bending: a fish swims by a wave that runs down its body to the tail, and curls as it turns.
const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _m = new THREE.Matrix4();
const ME = new Float32Array(9);
const BEND = { L2: 0, A: 0, ph: 0, kk: 0, C: 0, s: 1, px: 0, py: 0, pz: 0 };
const _o = [0, 0, 0], _n = [0, 0, 0];
function bend(x, y, z) {
  // (sB: 0 at the snout, 1 at the root of the tail, more in the tail; g, how far it swings there: the square of sB along
  // the body, and past the root of the tail growing more and more slowly, so that the tail trails and does not lash)
  const B = BEND, sB = Math.max(0, (B.L2 - z) / (2 * B.L2)), e = sB - 1;
  const g = sB < 1 ? sB * sB : 1 + 2 * e - 0.8 * e * e, dg = sB < 1 ? 2 * sB : Math.max(0, 2 - 1.6 * e);
  const wv = Math.sin(B.ph - B.kk * sB), wc = Math.cos(B.ph - B.kk * sB);
  const w = B.A * g * wv + B.C * g;
  const dw = (B.A * (dg * wv - B.kk * g * wc) + B.C * dg) * (-1 / (2 * B.L2));
  const inv = 1 / Math.sqrt(1 + dw * dw), lx = w + x * inv, lz = z - x * dw * inv;
  const s = B.s, X = lx * s, Y = y * s, Z = lz * s;
  _o[0] = B.px + ME[0] * X + ME[3] * Y + ME[6] * Z; _o[1] = B.py + ME[1] * X + ME[4] * Y + ME[7] * Z; _o[2] = B.pz + ME[2] * X + ME[5] * Y + ME[8] * Z;
  return dw;
}
function turnN(nx, ny, nz, dw) {
  const inv = 1 / Math.sqrt(1 + dw * dw), x = nx * inv + nz * dw * inv, z = nz * inv - nx * dw * inv;
  _n[0] = ME[0] * x + ME[3] * ny + ME[6] * z; _n[1] = ME[1] * x + ME[4] * ny + ME[7] * z; _n[2] = ME[2] * x + ME[5] * ny + ME[8] * z;
}
// Pose a fish. P: where its middle is; yaw (0 faces +z), pitch (nose up is negative), roll; S: { ph (its tail's beat,
// radians), amp (how far it swings, metres at the tail root), curl (bend into a turn), flare (0 tail folded, 1 spread),
// fin (how hard the fins scull), k (size) }.
export function poseFish(M, F, P, yaw, pitch, roll, S) {
  const K = F.K;
  _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')); _m.makeRotationFromQuaternion(_q); const me = _m.elements;
  ME[0] = me[0]; ME[1] = me[1]; ME[2] = me[2]; ME[3] = me[4]; ME[4] = me[5]; ME[5] = me[6]; ME[6] = me[8]; ME[7] = me[9]; ME[8] = me[10];
  const B = BEND; B.L2 = K.len / 2; B.A = S.amp; B.ph = S.ph; B.kk = 2.4; B.C = S.curl * K.len * 0.16; B.s = S.k; B.px = P.x; B.py = P.y; B.pz = P.z;
  const R = F.rigid, rs = R.rest, rn = R.nrm;
  for (let i = 0; i < R.n; i++) {
    const dw = bend(rs[i * 3], rs[i * 3 + 1], rs[i * 3 + 2]); M.put(R.v0 + i, _o[0], _o[1], _o[2]);
    turnN(rn[i * 3], rn[i * 3 + 1], rn[i * 3 + 2], dw); M.norm(R.v0 + i, _n[0], _n[1], _n[2]);
  }
  // the strokes
  const flare = S.flare, fin = S.fin, t = S.ph;
  for (let si = 0, SN = F.strokes.length; si < SN; si++) {
    const st = F.strokes[si];
    let rx, ry, rz, dx, dy, dz, ox, oy, oz;      // root; its way; the way across it
    if (st.kind === 'tail') {
      // a fan to its side: the angle from straight back opens with the flare; each stroke stirs a little of itself
      const a = st.a * (0.62 + 0.38 * flare), ca = Math.cos(a), sa = Math.sin(a), dr = st.droop * (0.7 + 0.3 * flare);
      const oxs = K.slim ? st.sd * 0.15 : st.sd * Math.cos(dr), oys = K.slim ? st.sd * 0.99 : -Math.sin(dr);
      rx = st.sd * 0.004; ry = K.hgt * 0.06; rz = -K.len / 2 * 0.9;
      dx = oxs * sa; dy = oys * sa; dz = -ca;
      ox = oxs * ca; oy = oys * ca; oz = sa;
    } else {
      const d = st.dir, r = st.root, sw = st.kind === 'dor' ? 0.12 * Math.sin(t * 0.5 + st.ph) : fin * Math.sin(t * 1.7 + st.ph + (st.sd > 0 ? 0 : 1.3));
      rx = r[0]; ry = r[1]; rz = r[2];
      // (a paired fin sculls: turned about the body's long axis and forward and back; the dorsal fin leans)
      const cs = Math.cos(sw), sn = Math.sin(sw);
      if (st.kind === 'dor') { dx = d[0]; dy = d[1] * cs - d[2] * sn * 0.4; dz = d[2] * cs + d[1] * sn * 0.4; ox = 0.0; oy = -dz; oz = dy; }
      else { dx = d[0] * cs; dy = d[1]; dz = d[2] + d[0] * sn * st.sd; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; ox = -dz * st.sd; oy = 0; oz = dx * st.sd; const ol = Math.hypot(ox, oz) || 1; ox /= ol; oz /= ol; }
    }
    // the normal of the stroke, for the light
    const nx = dy * oz - dz * oy, ny = dz * ox - dx * oz, nz = dx * oy - dy * ox;
    // (a tail stroke curls away from the middle of its fan as it goes, as his do: walked out a segment at a time)
    let cx = rx, cy = ry, cz = rz, ddx = dx, ddy = dy, ddz = dz;
    const curl = st.kind === 'tail' ? st.cv * (0.7 + 0.3 * flare) / st.n : 0;
    for (let j = 0; j <= st.n; j++) {
      const q = j / st.n, hw = st.w * 0.5 * (1 - 0.5 * q);
      if (j > 0) {
        const seg = st.len / st.n;
        // (turned a little further out across the fan: towards its own 'across' direction)
        if (curl) { const cs = Math.cos(curl * j), sn = Math.sin(curl * j); ddx = dx * cs + ox * sn; ddy = dy * cs + oy * sn; ddz = dz * cs + oz * sn; }
        cx += ddx * seg; cy += ddy * seg; cz += ddz * seg;
      }
      // (the far part of each stroke trails and stirs: across the fan, as a fin's rays do in water)
      const fl = st.kind === 'tail' ? 0.16 * st.len * q * q * Math.sin(t * 1.3 + st.ph + q * 1.6) * (0.6 + 0.4 * flare) : 0;
      const px = cx + nx * fl, py = cy + ny * fl, pz = cz + nz * fl;
      // (across the stroke: its own across, turned with it)
      const qx = curl ? ox * Math.cos(curl * j) - dx * Math.sin(curl * j) : ox, qy = curl ? oy * Math.cos(curl * j) - dy * Math.sin(curl * j) : oy, qz = curl ? oz * Math.cos(curl * j) - dz * Math.sin(curl * j) : oz;
      let dw = bend(px - qx * hw, py - qy * hw, pz - qz * hw); M.put(st.b + j * 2, _o[0], _o[1], _o[2]);
      dw = bend(px + qx * hw, py + qy * hw, pz + qz * hw); M.put(st.b + j * 2 + 1, _o[0], _o[1], _o[2]);
      turnN(nx, ny, nz, dw); M.norm(st.b + j * 2, _n[0], _n[1], _n[2]); M.norm(st.b + j * 2 + 1, _n[0], _n[1], _n[2]);
    }
  }
}
export function hideFish(M, F) {
  M.hide(F.rigid.v0, F.rigid.n);
  for (let si = 0; si < F.strokes.length; si++) { const st = F.strokes[si]; M.hide(st.b, (st.n + 1) * 2); }
}

// ------------------------------------------------------------------ paths through time --
// keys: [t, x, y, z]; a smooth path through them (each key's way from its neighbours); loop: the keys from index `from`
// to the end repeat, the last the same as the first.
export function track(keys, loopFrom = -1) {
  const n = keys.length, P = loopFrom >= 0 ? keys[n - 1][0] - keys[loopFrom][0] : 0, m = keys.map(() => [0, 0, 0]);
  const tan = (i, out) => {
    let a = i - 1, b = i + 1, ta, tb, A, B;
    if (loopFrom >= 0 && (i === loopFrom || i === n - 1)) { A = keys[n - 2]; ta = A[0] - (i === loopFrom ? P : 0); B = keys[loopFrom + 1]; tb = B[0] + (i === n - 1 ? P : 0); }
    else { A = keys[Math.max(0, a)]; B = keys[Math.min(n - 1, b)]; ta = A[0]; tb = B[0]; }
    const d = tb - ta; for (let k = 0; k < 3; k++) out[k] = d > 0 ? (B[k + 1] - A[k + 1]) / d : 0;
  };
  for (let i = 0; i < n; i++) tan(i, m[i]);
  return {
    keys, end: keys[n - 1][0],
    // where at t, into out (an array or a Vector3 via .set); and its velocity into vel (optional)
    at(t, out, vel) {
      if (loopFrom >= 0 && t > keys[n - 1][0]) t = keys[loopFrom][0] + ((t - keys[loopFrom][0]) % P);
      if (t <= keys[0][0]) { out.set(keys[0][1], keys[0][2], keys[0][3]); if (vel) vel.set(0, 0, 0); return out; }
      if (t >= keys[n - 1][0]) { const k = keys[n - 1]; out.set(k[1], k[2], k[3]); if (vel) vel.set(0, 0, 0); return out; }
      let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1], d = b[0] - a[0], x = (t - a[0]) / d, x2 = x * x, x3 = x2 * x;
      const h00 = 2 * x3 - 3 * x2 + 1, h10 = x3 - 2 * x2 + x, h01 = -2 * x3 + 3 * x2, h11 = x3 - x2;
      const g00 = (6 * x2 - 6 * x) / d, g10 = (3 * x2 - 4 * x + 1), g01 = (-6 * x2 + 6 * x) / d, g11 = (3 * x2 - 2 * x);
      const ma = m[i], mb = m[i + 1];
      out.set(a[1] * h00 + ma[0] * h10 * d + b[1] * h01 + mb[0] * h11 * d, a[2] * h00 + ma[1] * h10 * d + b[2] * h01 + mb[1] * h11 * d, a[3] * h00 + ma[2] * h10 * d + b[3] * h01 + mb[2] * h11 * d);
      if (vel) vel.set(a[1] * g00 + ma[0] * g10 + b[1] * g01 + mb[0] * g11, a[2] * g00 + ma[1] * g10 + b[2] * g01 + mb[1] * g11, a[3] * g00 + ma[2] * g10 + b[3] * g01 + mb[2] * g11);
      return out;
    },
  };
}

// ------------------------------------------------------------------ the show --
// Times (show seconds): the weeds come up; the fish come out one after another; the leaf comes down; each fish noses it.
const T = {
  weeds: 0.15, out: [0.45, 0.75, 1.1, 1.45],
  leaf: 3.0, nose: [4.9, 5.55, 6.15], land: 6.75, gather: 7.0, free: 9.4,
};
const ORDER = ['stripe', 'little', 'crown', 'coral'];      // (the order they come out in)
const TUFT = { u: -0.85, out: 1.0, h: 0.3 };       // (the tuft of weed the leaf settles on: beside the frame's left side, set at build)
const SIZE = 1.2;                                     // (his fish, a little larger than life, so they read at a toy's height)
const _p = new THREE.Vector3(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _w = new THREE.Vector3();
const SWIM = { ph: 0, amp: 0, curl: 0, flare: 1, fin: 0.3, k: 1 };
const DOT = [0, 0, 0.1, 0, 0, 0.15, 0, 0, 0.26, 0, 0, 0.2], DOT0 = [0, 0, 0.2];      // (the points the dodge tests, about its middle, x, z and size: head, middle, tail, the tail's tips)

lifeFor(46472, {
  title: /^Wisteria and Goldfish/,
  word: 'ease',
  stage: { out: 2.0, half: 1.3, cam: { dist: 2.4, side: -0.8, height: 0.55, fov: 64, lookU: -0.35, lookOut: 0, lookH: 0.92, floorOut: 1.2 } },
  wake: 2, ret: 2.2,

  build(L) {
    const R = L.rand;
    const M = this.M = new Marks(7200, 21000);
    // the fish
    this.fish = ORDER.map(k => makeFish(M, k, R));
    // where things are: u along the wall from the picture's middle, out from it, h above the floor (into a Vector3)
    this.W = (u, out, h, o) => { L.floor(u, out, o); o.y += h; return o; };
    // (the leaf comes to rest beside the frame's left side, where he has it falling, low: nothing that happens there comes
    // between a toy's eye and the picture)
    TUFT.u = -(L.hw + L.fw + 0.36);
    this.buildWeeds(L, M, R);
    this.buildLeaf(L, M, R);
    M.done();
    this.mesh = new THREE.Mesh(M.geo, fishPaint()); this.mesh.renderOrder = 6;
    L.add(this.mesh);
    this.shadow = L.blobs(6, { fade: true }); this.shadow.count = 0;
    this.makeTracks(L);
    this.loose = null;
  },

  // ---------------------------------------------------------------- his water weeds: long grey-green strokes
  buildWeeds(L, M, R) {
    const cols = ['#6f7a5e', '#67735a', '#7a8366', '#5f6b55', '#737c61', '#6a755f'].map(h => new THREE.Color(h));
    const tipC = new THREE.Color('#9c9d84');
    this.weeds = [];
    const plant = (u, out, h, lean, c0, w0 = 0.009) => {
      const c = c0 || cols[Math.floor(R() * cols.length)];
      this.W(u, out, 0, _p);
      this.weeds.push({ u, out, h, w: w0 + R() * 0.009, lean, bend: (R() - 0.5) * 0.5, ph: R() * TAU, born: T.weeds + R() * 0.9, b: M.ribbon(CELL.weed, 5, c, c.clone().lerp(tipC, 0.5)), n: 5, gv: 0, sw: 0, cw: 0, cp: 0, g: 0, x: _p.x, y: _p.y, z: _p.z });
    };
    // two broad beds either side of the swim, in tufts of many fine strokes, thinning towards the middle; low ones near the
    // wall and in front
    for (const sd of [-1, 1]) for (let tuft = 0; tuft < 9; tuft++) {
      const tu = sd * (0.6 + R() * 0.75), to = 0.1 + R() * 1.9, n = 8 + Math.floor(R() * 6), th = 0.3 + R() * 0.42;
      for (let i = 0; i < n; i++) plant(tu + (R() - 0.5) * 0.2, to + (R() - 0.5) * 0.16, th * (0.55 + R() * 0.55), sd * (0.05 + R() * 0.2) + (R() - 0.5) * 0.3);
    }
    for (let i = 0; i < 10; i++) plant((R() - 0.5) * 1.1, 0.06 + R() * 0.18, 0.12 + R() * 0.14, (R() - 0.5) * 0.4);
    // and one tuft out in the swim, darker and thicker, where the leaf will come to rest on its tips: these give a little
    // under its weight
    const tc = [new THREE.Color('#4c5744'), new THREE.Color('#56614b'), new THREE.Color('#47513f')];
    for (let i = 0; i < 13; i++) { plant(TUFT.u + (R() - 0.5) * 0.16, TUFT.out + (R() - 0.5) * 0.12, TUFT.h * (0.86 + R() * 0.2), (R() - 0.5) * 0.3, tc[i % 3], 0.014); this.weeds[this.weeds.length - 1].tuft = true; }
    for (let i = 0; i < 10; i++) plant(-0.6 + R() * 0.95, 1.45 + R() * 0.45, 0.08 + R() * 0.12, (R() - 0.5) * 0.4);
    // and the soft blue-green washes among them, low on the weeds
    const bc = ['#8a9a8c', '#93a294', '#9aa89a'].map(h => new THREE.Color(h));
    this.blots = [];
    const bed = this.weeds.filter(w => !w.tuft);
    for (let i = 0; i < 40; i++) {
      const w = bed[Math.floor(R() * bed.length)];
      this.blots.push({ w, q: 0.1 + R() * 0.45, s: 0.04 + R() * 0.03, a: (R() - 0.5) * 2.4, tip: 0.04 + R() * 0.2, ph: R() * TAU, b: M.quad(CELL.blot, bc[i % 3]) });
    }
  },
  // a point up a weed (q, 0 at the root to 1 at the tip, of its grown length) as it is posed this frame, into o
  weedPt(L, w, q, o) {
    const hq = q * w.g, y = hq * (w.h - w.gv * q * q), off = w.lean * y + w.bend * y * hq + w.sw * hq * hq + w.cw * Math.sin(w.cp - q * 2.4) * hq;
    return o.set(w.x + L.tx * off, w.y + y, w.z + L.tz * off);
  },

  // ---------------------------------------------------------------- the leaf, and a few florets of the wisteria
  buildLeaf(L, M, R) {
    this.leaf = { b: M.quad(CELL.leaf, new THREE.Color(1, 1, 1)), s: 0.4, p: new THREE.Vector3() };
    this._ls = { tilt: 0, spin: 0, roll: 0 };
    this.florets = [];
    // bubbles: a few from each mouth that touches the leaf, and from the fish going round it on the weed
    this.bubbles = [];
    for (let i = 0; i < 15; i++) this.bubbles.push({ b: M.quad(CELL.bubble, new THREE.Color(0.6, 0.66, 0.58), -0.5, 0.5), s: 0.022 + R() * 0.01, ph: R() * TAU, dx: (R() - 0.5) * 0.05, dz: (R() - 0.5) * 0.05, t0: 0, o: new THREE.Vector3() });
    // (each floret comes down beside the frame's right side and catches on a weed of the bed there, and hangs from it)
    const hang = this.weeds.filter(w => w.u > 0.55 && !w.tuft && w.h > 0.26);
    for (let i = 0; i < 5; i++) this.florets.push({ b: M.quad(CELL.floret, new THREE.Color(1, 1, 1)), s: 0.03 + R() * 0.008, t0: T.leaf + 0.5 + i * 0.4, ph: R() * TAU, u0: R(), w: hang[Math.floor(R() * hang.length)], q: 0.62 + R() * 0.3 });
    // and each fish's own trail of bubbles, from its mouth as it goes: three at a time
    this.trail = [];
    for (let i = 0; i < 12; i++) this.trail.push({ b: M.quad(CELL.bubble, new THREE.Color(0.6, 0.66, 0.58), -0.5, 0.5), s: 0.025 + R() * 0.012, ph: R() * TAU, dx: (R() - 0.5) * 0.04, dz: (R() - 0.5) * 0.04, o: new THREE.Vector3(), tb: -99 });
  },

  // ---------------------------------------------------------------- the ways they go
  makeTracks(L) {
    const H = L.rail - L.y;                                    // (the underside of the frame, above the floor)
    const side = -(L.hw + L.fw + 0.1);                         // (beside the frame's left side, where his leaves fall)
    const TU = TUFT.u, TO = TUFT.out, TH = TUFT.h;
    // (where they go is kept out of the line between a toy's eye, low in the room, and the picture: beside the frame they go
    // as they please; in front of it only low and near the wall)
    // the leaf: out from behind the frame's left side, turning down through the water beside it, nosed three times, to rest
    // on the tuft there
    const lk = [
      [T.leaf, side - 0.02, -L.wall - 0.04, H + 0.48],
      [T.leaf + 0.5, side - 0.08, 0.16, H + 0.38],
      [T.leaf + 1.1, side - 0.12, 0.42, H + 0.02],
      [T.nose[0], TU + 0.13, 0.68, 0.62],
      [T.nose[1], TU + 0.06, 0.82, 0.48],
      [T.nose[2], TU + 0.02, 0.93, 0.38],
      [T.land, TU, TO, TH + 0.02],
    ];
    this.leafTrack = track(lk.map(k => [k[0], k[1], k[3], k[2]]));      // (u, h, out)
    const lp = (t, o) => { const q = this.leafTrack.at(t, _a); return o.set(q.x, q.z, q.y); };      // -> (u, out, h)
    const at = (t, du, dout, dh) => { lp(t, _b); return [t, _b.x + du, _b.y + dout, _b.z + dh]; };
    // each fish: [t, u, out, h]; out of the wall under the scroll, down and away to its side, to the leaf, round it, free
    const emerge = (t0, u, dir) => [[t0, u, -L.wall - 0.16, H - 0.06], [t0 + 0.5, u, 0.08, H - 0.2], [t0 + 1.1, u + dir * 0.3, 0.3, 0.32]];
    const rest = T.land, leafAt = lp(rest, new THREE.Vector3());
    const ring = (a, r, h) => [leafAt.x + Math.cos(a) * r, leafAt.y + Math.sin(a) * r, h];
    // the loop they keep to while you keep looking: a slow round of the weed on its own side of the frame; those on the
    // leaf's side come back to it now and then
    const loop = (t0, cu, a0, r, h, dir, dip) => {
      const out = [], P = 10.0, n = 6;
      for (let i = 0; i <= n; i++) {
        const a = a0 + dir * (i / n) * TAU, rr = r * (1 + 0.18 * Math.sin(i * 1.7 + a0)), hh = h + 0.05 * Math.sin(i * 2.1 + a0);
        const pt = [t0 + (i / n) * P, cu + Math.cos(a) * rr * 0.75, 1.05 + Math.sin(a) * rr * 0.95, hh];
        if (i === dip) { pt[1] = leafAt.x + Math.cos(a) * 0.46; pt[2] = leafAt.y + Math.sin(a) * 0.36; pt[3] = TH - 0.02; }
        out.push(pt);
      }
      out[n] = [t0 + P, out[0][1], out[0][2], out[0][3]];
      out[0].first = true;
      return out;
    };
    const tr = (keys, from) => track(keys.map(k => [k[0], k[1], k[3], k[2]]), from);      // (stored u, h, out)
    // round the leaf on its tuft, all four the same way, a quarter of the ring apart, low
    const W0 = 1.0, ringR = 0.42;
    const round = (a0, t0, t1 = F - 0.3) => { const out = []; for (let tt = t0; tt < t1; tt += 0.42) { const a = a0 - W0 * (tt - T.gather); out.push([tt, leafAt.x + Math.cos(a) * ringR * 1.1, leafAt.y + Math.sin(a) * ringR * 0.85, TH - 0.03 + 0.03 * Math.sin(tt * 2.3 + a0)]); } return out; };
    const F = T.free;
    const keys = {
      // the lead: out first, away to the left among the weed, round, and in beside the falling leaf to nose it from its far side
      stripe: [...emerge(T.out[0], 0.04, -1), [2.4, TU - 0.1, 0.75, 0.42], [3.3, TU - 0.4, 1.3, 0.48], [4.1, TU - 0.35, 0.9, 0.58], at(T.nose[0] - 0.5, -0.5, 0.04, -0.06), at(T.nose[0], -0.26, 0.02, -0.02),
        [T.nose[0] + 0.75, TU - 0.4, TO + 0.15, 0.36], ...round(3.07, T.gather - 0.3), ...loop(F, TU - 0.15, 0.4, 0.55, 0.36, 1, 3)],
      // the little dark one, close beside the lead as in the picture, and quicker, low
      little: [...emerge(T.out[1], 0.14, -1), [2.6, TU + 0.15, 0.6, 0.34], [3.3, TU - 0.15, 1.1, 0.33], [4.1, TU - 0.4, 1.55, 0.36], [5.0, TU - 0.1, 1.6, 0.36], at(T.nose[2] - 0.4, 0.05, 0.32, -0.06), at(T.nose[2], 0.02, 0.1, -0.02),
        ...round(1.5, T.gather - 0.1), ...loop(F, TU - 0.15, -0.9, 0.42, 0.33, -1, 2)],
      // the one with the crimson head, out to the right, back across low along the wall, and in to the leaf's near side
      crown: [...emerge(T.out[2], -0.12, 1), [3.1, -TU - 0.1, 0.85, 0.42], [3.9, -TU + 0.15, 1.4, 0.45], [4.5, -TU - 0.1, 0.6, 0.4], [4.85, 0.1, 0.3, 0.27], at(T.nose[1] - 0.4, 0.36, -0.1, -0.14), at(T.nose[1], 0.2, 0.14, -0.05),
        [T.nose[1] + 0.7, TU + 0.2, TO - 0.45, 0.33], ...round(-1.64, T.gather - 0.1, 8.3), [8.9, -0.05, 0.3, 0.27], ...loop(F, -TU + 0.15, PI + 0.6, 0.5, 0.33, 1, -1)],
      // the white one with coral fins, last out, wide and slow, round the right; it comes across low along the wall to the leaf last
      coral: [...emerge(T.out[3], -0.02, 1), [3.4, -TU - 0.15, 0.75, 0.42], [4.2, -TU + 0.2, 1.3, 0.48], [5.1, -TU + 0.05, 1.55, 0.42], [5.7, -TU - 0.2, 0.55, 0.36], [6.2, 0.0, 0.3, 0.27], [6.7, ...ring(-0.3, 0.5, TH - 0.04)],
        ...round(-0.07, T.gather + 0.1, 8.9), [9.45, 0.05, 0.3, 0.27], ...loop(F + 0.5, -TU + 0.15, PI + 0.9, 0.6, 0.32, -1, -1)],
    };
    this.tracks = ORDER.map(k => { const ks = keys[k], from = ks.findIndex(q => q.first); return tr(ks, from); });
    // home: back up under the scroll and into the wall, the way they came out
    this.homes = ORDER.map((k, i) => ({ via: this.W(keys[k][1][1], 0.12, H - 0.17, new THREE.Vector3()), end: this.W(keys[k][0][1], -L.wall - 0.16, H - 0.06, new THREE.Vector3()) }));
    // the noses: who, when (the leaf is bumped up and turned a little each time)
    this.noses = [[0, T.nose[0]], [2, T.nose[1]], [1, T.nose[2]]];
    // (each bubble's moment and where it starts: three at each touch of the leaf, the rest from the fish going round it)
    this.bubbles.forEach((b, i) => {
      if (i < 9) { const tn = T.nose[Math.floor(i / 3)] + (i % 3) * 0.16; b.t0 = tn; b.lead = i < 3; lp(T.nose[Math.floor(i / 3)], _b); this.W(_b.x, _b.y, _b.z - 0.03, b.o); }
      else { const k = i - 9, a = [0.25, 2.9, -1.45, 0.95][k % 4]; b.lead = k % 4 === 0; b.t0 = T.gather + 1.0 + k * 0.42; this.W(leafAt.x + Math.cos(a) * 0.36, leafAt.y + Math.sin(a) * 0.3, TH - 0.02, b.o); }
    });
  },

  // where the leaf is at show-time t, and how it lies; into the marks
  leafAt(L, t, o) {
    this.leafTrack.at(t, _a);
    let bump = 0, spin = 0;
    for (let j = 0; j < this.noses.length; j++) { const tn = this.noses[j][1]; if (!(t > tn) || (this.out0 && j === 0)) continue; const x = t - tn; bump += 0.05 * Math.exp(-x * 3.2) * Math.sin(Math.min(PI, x * 5)); spin += 0.9 * (1 - Math.exp(-x * 2.5)); }
    const fall = clamp01((t - T.leaf) / (T.land - T.leaf)), landed = t >= T.land;
    // the see-saw of a leaf going down through water: side to side, tipping as it goes
    const ss = landed ? 0 : Math.sin((t - T.leaf) * 2.1) * (1 - fall * 0.6), calm = L.calm ? 0.5 : 1;
    this.W(_a.x + ss * 0.07 * calm, _a.z, Math.max(0.012, _a.y + bump - this.give(t)), o);
    // (it goes down face out to the room, tipping to and fro, and settles on the tuft tipped back a little, still towards you)
    const lie = sm(ramp(t, T.land - 0.5, T.land));
    // (and at rest, turned slowly round by the fish going round it)
    const turned = 0.3 * Math.max(0, Math.min(t, T.free) - T.gather) * calm;
    const st = this._ls; st.tilt = (0.95 + ss * 0.35 * calm) * (1 - lie) + 0.6 * lie; st.spin = (t - T.leaf) * 0.3 * calm * (1 - 0.7 * lie) + spin * (1 - 0.8 * lie) + turned; st.roll = ss * 0.3 * calm * (1 - lie);
    return st;
  },
  // how far the leaf has pressed the tuft down, at t (it lands, sinks a little, bobs once and rests)
  give(t) { if (t < T.land) return 0; const x = t - T.land; return 0.035 * (1 - Math.exp(-x * 5)) + 0.012 * Math.exp(-x * 2.5) * Math.sin(x * 9); },
  poseLeaf(L, t, k) {
    const M = this.M, lf = this.leaf;
    if (t < T.leaf || k <= 0.001) { M.hide(lf.b, 4); return null; }
    const P = lf.p, st = this.leafAt(L, t, P), s = lf.s * k * this.dodge(L, P, DOT0, 0.04);
    // its face tipped out to the room as it goes down (rocked by the see-saw), turned about its face by the noses
    const ct = Math.cos(st.tilt), stt = Math.sin(st.tilt), cr = Math.cos(st.roll), sr = Math.sin(st.roll);
    _c.set(L.nx * stt * cr + L.tx * sr, ct * cr, L.nz * stt * cr + L.tz * sr).normalize();      // (its face)
    _w.set(L.tx, 0, L.tz).addScaledVector(_c, -(_c.x * L.tx + _c.z * L.tz)).normalize();          // (along the wall, in its plane)
    _v2.crossVectors(_c, _w);
    const yaw = st.spin + 0.6, cy = Math.cos(yaw), sy = Math.sin(yaw);
    _a.copy(_w).multiplyScalar(cy).addScaledVector(_v2, sy).multiplyScalar(s * 0.5);                // (its long way)
    _b.crossVectors(_c, _a).normalize().multiplyScalar(s * 0.36);                                     // (and across it)
    for (let q = 0; q < 4; q++) { const sx = q === 1 || q === 2 ? 1 : -1, tq = q < 2 ? -1 : 1; M.put(lf.b + q, P.x + _b.x * sx + _a.x * tq, P.y + 0.004 + _b.y * sx + _a.y * tq, P.z + _b.z * sx + _a.z * tq); M.norm(lf.b + q, _c.x, _c.y, _c.z); }
    return P;
  },

  start(L) { this.told = false; this.heard = [false, false, false]; this.splash = false; this.retFrom = null; },
  back(L) {
    const t = L.t;
    this.retFrom = { t, fish: this.fish.map((F, i) => { this.tracks[i].at(t, _a); return this.W(_a.x, _a.z, _a.y, new THREE.Vector3()); }) };
  },
  end(L) { const M = this.M; M.hide(0, M.nv); M.flush(); this.shadow.count = 0; this.retFrom = null; },
  reset(L) { this.end(L); },
  hide(L, S) { S.loose = L.t; },

  update(L, dt) {
    const M = this.M, ph = L.phase, calm = L.calm, showing = ph === 'wake' || ph === 'play';
    const back = ph === 'return' && this.retFrom, r = back ? ease.inOut(L.ret) : 0;
    const t = back ? this.retFrom.t : L.t;
    // (the leaf's own time: on the way home it goes back up the way it came)
    const tl = back ? T.leaf + (Math.min(t, T.land + 0.01) - T.leaf) * (1 - r) : t;
    const loose = this.out0 = this.loose != null && Math.abs(this.loose - L.t) < 0.6;
    const v = L.quiet ? null : L.voice();
    const cam = L.k.G.camera.position;
    const ce = L.k.G.camera.matrixWorld.elements, rx = ce[0], ry = ce[1], rz = ce[2], ux = ce[4], uy = ce[5], uz = ce[6];
    // ---- the weeds: drawn up from the root, swaying in a slow current; drawn back down to the root at the end
    const grow = back ? 1 - ease.inOut(clamp01(L.ret * 1.25)) : 1, cur = calm ? 0.5 : 1;
    for (let wi = 0, WN = this.weeds.length; wi < WN; wi++) {
      const w = this.weeds[wi];
      const g = w.g = back ? grow : sm(clamp01((L.t - w.born) / 0.9));
      if (g <= 0.002) { M.hide(w.b, (w.n + 1) * 2); continue; }
      _p.set(w.x, w.y, w.z);
      // (the stroke turned to face the eye about its own length: a weed is seen from any side as his stroke)
      let ax = cam.x - _p.x, az = cam.z - _p.z; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
      const sx = -az, sz = ax;
      w.sw = (0.06 * Math.sin(L.t * 0.9 * cur + w.ph + w.u * 1.3) + 0.025 * Math.sin(L.t * 1.7 * cur + w.ph * 2)) * cur * (w.h / 0.5);
      // (and the current: a slow wave running through the beds along the wall, each stroke rippling up its length)
      w.cp = L.t * 1.5 * cur - w.u * 2.4 + w.out * 0.8; w.cw = 0.05 * cur * (w.h / 0.5); w.gv = w.tuft ? this.give(tl) : 0;
      for (let j = 0; j <= w.n; j++) {
        const q = j / w.n, hq = q * g, y = hq * (w.h - w.gv * q * q), off = w.lean * y + w.bend * y * hq + w.sw * hq * hq + w.cw * Math.sin(w.cp - q * 2.4) * hq, hw = w.w * 0.5 * (1 - 0.7 * q) * (0.4 + 0.6 * g);
        const x = _p.x + L.tx * off, z = _p.z + L.tz * off;
        const yy = _p.y + (j === 0 ? -0.012 : y);
        M.put(w.b + j * 2, x - sx * hw, yy, z - sz * hw); M.put(w.b + j * 2 + 1, x + sx * hw, yy, z + sz * hw);
        M.norm(w.b + j * 2, ax, 0.2, az); M.norm(w.b + j * 2 + 1, ax, 0.2, az);
      }
    }
    // ---- the small leaves on them, each on its stem and stirring with it
    for (let bi = 0, BN = this.blots.length; bi < BN; bi++) {
      const b = this.blots[bi];
      const w = b.w, g = w.g;
      if (!(g > 0.05) || b.q > g) { M.hide(b.b, 4); continue; }
      const s = b.s * sm(clamp01((g - b.q) * 4)); this.weedPt(L, w, b.q, _p);
      const cx = _p.x, cy = _p.y, cz = _p.z;
      // (a little leaf out to one side of the stem, tipped up, turning a little in the current)
      const a = b.a + 0.25 * Math.sin(L.t * 1.1 * cur + b.ph), ca = Math.cos(a), sa = Math.sin(a);
      _a.set(L.tx * ca + L.nx * sa, b.tip, L.tz * ca + L.nz * sa).normalize(); _b.set(-_a.z, 0, _a.x).normalize();
      const px = cx + _a.x * s * 1.1, py = cy + _a.y * s * 1.1, pz = cz + _a.z * s * 1.1;
      for (let q = 0; q < 4; q++) { const sx = q === 1 || q === 2 ? 1 : -1, tq = q < 2 ? -1 : 1; M.put(b.b + q, px + _b.x * sx * s * 0.85 + _a.x * tq * s, py + _b.y * sx * s * 0.85 + _a.y * tq * s, pz + _b.z * sx * s * 0.85 + _a.z * tq * s); M.norm(b.b + q, 0, 1, 0); }
    }
    // (the bubbles' own clock: on the way home no more are made, and those already going up go on up and are gone)
    const tB = back ? t + L.ret * this.retDurOf(L) : t;
    // ---- the leaf and the florets (on the way home they rise back up the way they came, and behind the frame)
    const lp = this.poseLeaf(L, tl, 1);
    for (let fi = 0; fi < this.florets.length; fi++) this.poseFloret(L, this.florets[fi], tl);
    for (let bi = 0, BN = this.bubbles.length; bi < BN; bi++) {
      const b = this.bubbles[bi];
      const x = tB - b.t0, life = 2.2;
      if (x < 0 || x > life || ph === 'after' || (back && b.t0 > t) || (loose && b.lead)) { M.hide(b.b, 4); continue; }
      // rising, wobbling, a little bigger as they go, gone at the end
      const s = b.s * (0.6 + 0.5 * x / life) * (1 - sm(ramp(x, life - 0.3, life)));
      _p.set(b.o.x + b.dx * x + 0.008 * Math.sin(x * 9 + b.ph), b.o.y + 0.09 * x + 0.02 * x * x, b.o.z + b.dz * x + 0.008 * Math.cos(x * 8 + b.ph));
      for (let q = 0; q < 4; q++) { const sx = q === 1 || q === 2 ? 1 : -1, tq = q < 2 ? -1 : 1; M.put(b.b + q, _p.x + (rx * sx + ux * tq) * s, _p.y + (ry * sx + uy * tq) * s, _p.z + (rz * sx + uz * tq) * s); M.norm(b.b + q, -ce[8], -ce[9], -ce[10]); }
    }
    // ---- the fish
    const sh = this.shadow; let ns = 0;
    for (let i = 0; i < this.fish.length; i++) {
      const F = this.fish[i];
      if ((loose && i === 0) || t < T.out[i]) { hideFish(M, F); continue; }
      this.swim(L, i, t, back ? r : 0, calm);
      // (and out of the way of the picture, from where the eye is now)
      const fl = F.K.len * SIZE, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); DOT[0] = sy * fl * 0.5; DOT[1] = cy * fl * 0.5; DOT[6] = -sy * fl * 1.2; DOT[7] = -cy * fl * 1.2; DOT[9] = -sy * fl * 1.75; DOT[10] = -cy * fl * 1.75;
      const dk = this.dodge(L, _p, DOT, 0.12); SWIM.k *= dk;
      if (dk < 0.02) { hideFish(M, F); continue; }
      poseFish(M, F, _p, this.yaw, this.pitch, this.roll, SWIM);
      const h = _p.y - L.y; if (h < 0.7 && ns < 5) { sh.set(ns++, _p.x, _p.z, 0.07 + h * 0.08, 0.22 * clamp01(1 - h / 0.7) * (back ? 1 - r : sm(clamp01((t - T.out[i] - 0.6) / 0.8)))); }
    }
    if (lp && ns < 6) { const h = lp.y - L.y; sh.set(ns++, lp.x, lp.z, 0.07, 0.18 * clamp01(1 - h / 0.8) * (back ? 1 - r : 1)); }
    sh.count = ns;
    // ---- each fish's trail of bubbles: one from its mouth every half second or so, going up wobbling, a little bigger as
    // they go (worked from t: each slot's bubble left the fish when it was there)
    const TP = calm ? 1.1 : 0.8, TL = 2.4;
    for (let i = 0; i < 4; i++) {
      const ph0 = i * 0.21, now = Math.floor((t - ph0) / TP), Kl = this.fish[i].K.len * SIZE * 0.55;
      for (let m = 0; m < 3; m++) {
        const b = this.trail[i * 3 + m], tb = (now - m) * TP + ph0, x = tB - tb;
        if (ph === 'after' || tb < T.out[i] + 0.7 || x > TL || (loose && i === 0)) { M.hide(b.b, 4); continue; }
        if (b.tb !== tb) {
          b.tb = tb; this.tracks[i].at(tb, _a, _v); this.W(_a.x, _a.z, _a.y, b.o);
          const fx = L.tx * _v.x + L.nx * _v.z, fz = L.tz * _v.x + L.nz * _v.z, fl = Math.hypot(fx, fz);
          if (fl > 0.02) { b.o.x += fx / fl * Kl; b.o.z += fz / fl * Kl; }
        }
        const sz = b.s * (0.7 + 0.45 * x / TL) * (1 - sm(ramp(x, TL - 0.4, TL))) * sm(clamp01(x / 0.2));
        _p.set(b.o.x + b.dx * x + 0.014 * Math.sin(x * 5 + b.ph), b.o.y + 0.08 * x + 0.025 * x * x, b.o.z + b.dz * x + 0.014 * Math.cos(x * 4.4 + b.ph));
        for (let q = 0; q < 4; q++) { const sx = q === 1 || q === 2 ? 1 : -1, tq = q < 2 ? -1 : 1; M.put(b.b + q, _p.x + (rx * sx + ux * tq) * sz, _p.y + (ry * sx + uy * tq) * sz, _p.z + (rz * sx + uz * tq) * sz); M.norm(b.b + q, -ce[8], -ce[9], -ce[10]); }
      }
    }
    M.flush();
    // ---- sound: a soft plip as each fish noses the leaf; nothing else but the water
    if (v && showing) {
      for (let j = 0; j < this.noses.length; j++) { const who = this.noses[j][0], tn = this.noses[j][1]; if (!this.heard[j] && t >= tn && t < tn + 0.3) { this.heard[j] = true; if (loose && who === 0) continue; v.chirp(520 + j * 70, 1250 + j * 90, 0.07, { vol: calm ? 0.012 : 0.02 }); noise(v, 0.01, { d: 0.06, vol: calm ? 0.004 : 0.007, bp: 1800, q: 1.4 }); } }
      if (!this.splash && t > T.land && t < T.land + 0.3) { this.splash = true; noise(v, 0, { d: 0.18, vol: calm ? 0.004 : 0.006, lp: 900 }); }
      if ((this.placeN = ((this.placeN || 0) + 1) % 8) === 1) { this.W(0, 0.8, 0, _p); v.place(_p.x, _p.z, 12); }
    }
    if (showing && !this.told && !L.quiet && t > 2.2) { this.told = true; L.k.say('The goldfish swim out.', 3); }
  },

  // a fish's place and pose at show-time t (r: how far home it is, 0 to 1): into _p, this.yaw/pitch/roll and SWIM
  swim(L, i, t, r, calm) {
    const tr = this.tracks[i], F = this.fish[i];
    tr.at(t, _a, _v);                                          // (u, h, out) and its rate
    this.W(_a.x, _a.z, _a.y, _p);
    // its velocity in the room
    _w.set(L.tx * _v.x + L.nx * _v.z, _v.y, L.tz * _v.x + L.nz * _v.z);
    if (r > 0) {
      // home: from where it was, round by the way it came out, and into the wall under the scroll, head first
      const H = this.homes[i], from = this.retFrom.fish[i], a = 1 - r;
      _p.set(a * a * from.x + 2 * a * r * H.via.x + r * r * H.end.x, a * a * from.y + 2 * a * r * H.via.y + r * r * H.end.y, a * a * from.z + 2 * a * r * H.via.z + r * r * H.end.z);
      _w.set(2 * a * (H.via.x - from.x) + 2 * r * (H.end.x - H.via.x), 2 * a * (H.via.y - from.y) + 2 * r * (H.end.y - H.via.y), 2 * a * (H.via.z - from.z) + 2 * r * (H.end.z - H.via.z)).multiplyScalar(1 / this.retDurOf(L));
    }
    const sp = Math.hypot(_w.x, _w.z), sp3 = Math.hypot(sp, _w.y);
    // which way it faces: its way, eased (a fish hanging still keeps its heading)
    const want = sp > 0.02 ? Math.atan2(_w.x, _w.z) : (F.yaw != null ? F.yaw : Math.atan2(_w.x, _w.z));
    // (worked from t, not added up: the heading a little ahead and behind gives the turn)
    tr.at(t + 0.12, _b, _v2); const wx2 = L.tx * _v2.x + L.nx * _v2.z, wz2 = L.tz * _v2.x + L.nz * _v2.z;
    const ahead = Math.hypot(wx2, wz2) > 0.02 ? Math.atan2(wx2, wz2) : want;
    let turn = Math.atan2(Math.sin(ahead - want), Math.cos(ahead - want)) / 0.12;
    if (r > 0) turn = 0;
    F.yaw = want;
    this.yaw = want; this.pitch = -Math.atan2(_w.y, Math.max(0.08, sp)) * 0.8; this.roll = -turn * 0.06;
    // nosing: at its moment, a little dip of the head and the tail flared
    let nose = 0; for (let j = 0; j < this.noses.length; j++) if (this.noses[j][0] === i) nose = Math.exp(-((t - this.noses[j][1]) ** 2) / 0.04);
    // going round the leaf: looking in at it a little, leaning into the round
    const nib = r > 0 ? 0 : sm(ramp(t, T.gather + 0.3, T.gather + 0.9)) * (1 - sm(ramp(t, T.free - 0.6, T.free)));
    this.pitch += 0.22 * nib - 0.2 * nose; this.roll += 0.25 * nib;
    // the beat: quicker and wider when it goes faster; a slow scull when it hangs
    const beat = (calm ? 0.6 : 1) * (1.6 + 2.6 * clamp01(sp3 / 0.4)) * (F.K.slim ? 1.4 : 1);
    const S = SWIM; S.ph = (t + i * 0.37) * beat * TAU * 0.5 + i; S.amp = F.K.len * (0.05 + 0.1 * clamp01(sp3 / 0.45)) * (calm ? 0.7 : 1);
    S.curl = Math.max(-1, Math.min(1, -turn * 0.5)); S.flare = clamp01(1 - sp3 * 1.1) * 0.6 + 0.4 + 0.3 * nose; S.fin = 0.35 + 0.35 * (1 - clamp01(sp3 / 0.3)); S.k = SIZE;
    if (calm) { S.fin *= 0.6; }
  },
  retDurOf(L) { return L.retDur || 2.2; },

  // The dodge. Where a fish (or the leaf) would be seen from the eye in front of a canvas, it goes down until its line to
  // the eye passes under the canvas; if that would take it below floorH, it goes down to there and then aside along the
  // wall, to the nearer side, just far enough; and if that is far, it shrinks away. It is tested at a few points along it
  // (pts: offsets about P in x and z, and the size of each, in threes), its tail as well as its head, so that a fish whose middle
  // is beside the eye but whose tail reaches in front of the picture is moved too. It is worked each frame from where it is
  // and where the eye is, with nothing remembered, so it follows the eye smoothly, is right in a held frame, and never
  // moves a fish towards the eye. Moves P; returns the size to draw it at (0 to 1).
  dodge(L, P, pts, floorH) {
    const g = guardBlock(L.art), R = g.uLifeR.value, n = g.uLifeN.value, E = L.k.G.camera.position, lo = L.y + floorH;
    let k = 1;
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < pts.length; j += 3) for (let i = 0; i < n; i++) {
      const C = R[i * 3], A = R[i * 3 + 1], H = R[i * 3 + 2], X = P.x + pts[j], Z = P.z + pts[j + 1], r = pts[j + 2];
      const s = (E.x - C.x) * A.z + (E.z - C.z) * A.w, f = (X - C.x) * A.z + (Z - C.z) * A.w;
      if (s <= 0 || f <= -r || f >= s + r) continue;
      if (f > s - r) {
        // (right beside the eye, across its own plane: below the eye, or to one side of it, or not there)
        if (P.y + r < E.y) continue;
        const d = (X - E.x) * A.x + (Z - E.z) * A.y, need = r + 0.06;
        if (Math.abs(d) >= need) continue;
        if (E.y - r - 0.01 >= lo) { P.y = Math.min(P.y, E.y - r - 0.01); continue; }
        P.y = Math.min(P.y, lo); const da = (d < 0 ? -need : need) - d; P.x += A.x * da; P.z += A.y * da;
        k = Math.min(k, 1 - sm(clamp01((Math.abs(da) - 0.2) / 0.2)));
        continue;
      }
      // (grown by the guard's own soft edge, 8 cm, and a little)
      const q = s / Math.max(s - f, 1e-4), gr = r * q + 0.1;
      const hu = (E.x + (X - E.x) * q - C.x) * A.x + (E.z + (Z - E.z) * q - C.z) * A.y, hv = E.y + (P.y - E.y) * q - C.y;
      if (!(Math.abs(hu) < H.x + gr && Math.abs(hv) < H.y + gr)) continue;
      const yNeed = E.y + (C.y - H.y - gr - E.y) / q;
      if (yNeed >= lo) { P.y = Math.min(P.y, yNeed); continue; }
      P.y = Math.min(P.y, lo);
      const da = ((hu < 0 ? -1 : 1) * (H.x + gr) - hu) / q;
      P.x += A.x * da; P.z += A.y * da;
      k = Math.min(k, 1 - sm(clamp01((Math.abs(da) - 0.35) / 0.3)));
    }
    return k;
  },

  // a floret of the wisteria, out from behind the frame's right side, turning over and over down through the water, until
  // it catches on a weed of the bed there and hangs from it, swaying with it (it never lies on the floor)
  poseFloret(L, f, t) {
    const M = this.M;
    if (t < f.t0 || !(f.w.g > 0.05)) { M.hide(f.b, 4); return; }
    const x = t - f.t0, H = L.rail - L.y, D = 3.2, q = clamp01(x / D), s = f.s, sp = L.calm ? 0.5 : 1;
    this.W(L.hw + L.fw + 0.08 + f.u0 * 0.12, -L.wall, H + 0.75, _a);          // (where it comes from)
    this.weedPt(L, f.w, f.q, _b); _b.y -= s * 1.7;                            // (where it hangs, from its stalk)
    const eh = ease.out(clamp01(x / 1.7)), ev = ease.inOut(q), fl = 0.03 * Math.sin(x * 2.2 + f.ph) * (1 - q);
    _p.set(_a.x + (_b.x - _a.x) * eh + L.tx * fl, _a.y + (_b.y - _a.y) * ev, _a.z + (_b.z - _a.z) * eh + L.tz * fl);
    // (its face to the eye, turning in its own plane and fluttering edge-on now and then; hanging, it only sways)
    const ce = L.k.G.camera.matrixWorld.elements, k = sm(ramp(q, 0.8, 1));
    const tum = x * 1.9 * sp + f.ph, hang = 0.2 * Math.sin(L.t * 0.8 * sp + f.ph);
    const a = tum + Math.atan2(Math.sin(hang - tum), Math.cos(hang - tum)) * k, flt = (0.35 + 0.65 * Math.abs(Math.cos(x * 2.6 * sp + f.ph))) * (1 - k) + k;
    const ca = Math.cos(a), sa = Math.sin(a);
    _a.set(ce[0] * ca + ce[4] * sa, ce[1] * ca + ce[5] * sa, ce[2] * ca + ce[6] * sa).multiplyScalar(flt);      // (across it)
    _b.set(-ce[0] * sa + ce[4] * ca, -ce[1] * sa + ce[5] * ca, -ce[2] * sa + ce[6] * ca);                         // (along it, twice as long)
    for (let qq = 0; qq < 4; qq++) { const sx = qq === 1 || qq === 2 ? 1 : -1, tq = qq < 2 ? -1 : 1; M.put(f.b + qq, _p.x + (_a.x * sx + _b.x * tq * 2) * s, _p.y + (_a.y * sx + _b.y * tq * 2) * s, _p.z + (_a.z * sx + _b.z * tq * 2) * s); M.norm(f.b + qq, -ce[8], -ce[9], -ce[10]); }
  },
});
