// Attributed to Jan Brueghel the Elder, Bouquet of Flowers in an Earthenware Vase (c. 1610), Gallery 230. The word: alight.
//
// A bouquet no garden ever held at once (tulips, irises, a fritillary, narcissi, peonies, a white rose), glowing out of a
// dark ground, in a speckled brown jug on a wooden table. Look closely and it is full of small lives that have just
// landed: a beetle on the red ranunculus, a fly on the pink peony, a hoverfly on the white one, a ladybird on a leaf, a
// small orange butterfly (a tortoiseshell) resting in the dark by the fritillaries on the left, and, down on the table,
// a little blue butterfly with its wings shut, perched on a cut sprig of rose that lies there beside a white rose and
// its forget-me-nots, a ring and some pearls. Everything alive in it has just alighted, so that is what happens.
//
// The two cut sprigs on his table slip off its front edge: each comes out at the foot of the picture, under the place
// where it lies in it and the size he painted it, its face to you as his table shows it; it is pushed forward over the
// edge and straight over, and falls, coming into our size as it falls, turning over once, and lands half a
// metre out on the floor, bounces and lies still; the little blue butterfly holds on to its sprig all the way down and
// flicks its wings as it lands. A petal is knocked off the white rose. Then the tortoiseshell comes out from behind the
// frame's left side, just where it is painted, and comes down in the lilting, wandering way a butterfly flies, looking
// for somewhere to land; it tries the white rose, its feet nearly on it, and lifts off again, for the blue one has
// opened its wings. The blue one rises to meet it, and the two come out towards you and dance, round and round each
// other, climbing to a metre off the floor; at the top they part. The blue one comes
// down to its sprig and folds its wings; the tortoiseshell comes round in a wide loop and alights on the white rose,
// holds its wings shut a moment, and then opens them flat to bask: orange, black and cream, with its blue border. For
// as long as you keep looking it basks, opening and closing its wings now and then, and the blue one shows its blue now
// and then; every so often the two go up and dance again. When you stop, everything goes back the way it came: the
// butterflies fly back into the picture, and the sprigs (and the petal) rise from the floor, growing smaller, back over
// the edge of his table and in.
//
// Everything is made of his own touch: flat painted marks (one draw call of cards, each a petal, a leaf, a bud, a
// wing or a body), painted at the start in small, fine strokes in his clear enamel colour, lit from the upper left as
// he lit them; the wings in fine scales of colour from the root out, with their veins and fringes, the bodies in hairs;
// each petal of the white rose a cup and a lip rolled back, cool grey in the hollow and light on the lip.
// On the floor the sprigs are one and a half times life and the butterflies larger still, as he paints them large
// against the dark, so that they read. The look stands level with the foot of the picture: the dance, a metre and
// more out from it and under its foot (wingtips and all), is seen whole against the plain wall and never over it.
// Nothing is solid. There is no music: what you hear is the sprigs landing, the petal, and the butterflies' wings.
// With "Reduce motion and flashing" on, the sprigs turn less as they fall and the dance goes round at half speed.
//
// What it does not do: it leaves the bouquet itself, the jug, the jewels and the other small creatures in the picture
// (they are his to keep, and a crowd of insects let loose in a room is not everyone's pleasure), and it never brings
// a creature towards you or the toy: the butterflies keep to the flowers and to each other.
//
// The tortoiseshell is also the escapee (src/escape/butterfly.js): while it is out in the rooms the show plays without
// it, and the little blue one, with nobody to dance with, stays on its sprig and shows its blue now and then.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, rng, canvasTexture } from '../paintlife.js';
import { noise } from './stagecraft.js';

const PI = Math.PI, TAU = PI * 2;
const CM = 0.015;                                  // (the sprigs are drawn in centimetres of life, and made one and a half times that)

// ------------------------------------------------------------------ the atlas: his marks, painted once --
// 8 x 4 cells of 128 px. A cell is drawn in its own coordinates, s across (-1..1) and t up (-1..1).
export const CELL = {
  tortUp: 0, tortUnder: 1, blueUp: 2, blueUnder: 3, tortBody: 4, blueBody: 5, antenna: 6, petal: 7,
  petalIn: 8, heart: 9, leaf: 10, leafBack: 11, stem: 12, thorny: 13, budWhite: 14, budGreen: 15,
  floret: 16, fmnBuds: 17, sepal: 18, smallLeaf: 19, petalBack: 20, leafGrey: 21,
};
const COLS = 8, ROWS = 4, PX = 128, PAD = 4, AW = COLS * PX, AH = ROWS * PX;
export function cellUV(c, s, t) {
  const col = c % COLS, row = Math.floor(c / COLS), h = PX / 2 - PAD;
  return [(col * PX + PX / 2 + s * h) / AW, 1 - (row * PX + PX / 2 - t * h) / AH];
}

let ATLAS = null;
export function bouquetAtlas() {
  if (ATLAS) return ATLAS;
  ATLAS = canvasTexture(AW, AH, (g) => {
    g.clearRect(0, 0, AW, AH);
    const R = rng(64029);
    const into = c => { const col = c % COLS, row = Math.floor(c / COLS), h = PX / 2 - PAD; g.setTransform(h, 0, 0, -h, col * PX + PX / 2, row * PX + PX / 2); };
    const path = pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i], q = pts[i - 1]; g.quadraticCurveTo(q[0], q[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.closePath(); };
    const line = (x0, y0, x1, y1, w, c, a = 1, bend = 0) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend, x1, y1); g.stroke(); g.globalAlpha = 1; };
    const dot = (x, y, r, c, a = 1, sx = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * sx, r, 0, 0, TAU); g.fill(); g.globalAlpha = 1; };
    const mixc = (a, b, k) => { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); };
    // fine strokes inside the current clip, radiating from (bx, by): a painter's scales, or a petal's grain
    const grain = (bx, by, n, len, w, cols, a, spread = TAU, dir = 0, from = 0.1) => {
      for (let i = 0; i < n; i++) {
        const ang = dir + (R() - 0.5) * spread, r0 = from + R() * len, r1 = r0 + 0.08 + R() * 0.22;
        line(bx + Math.cos(ang) * r0, by + Math.sin(ang) * r0, bx + Math.cos(ang) * r1, by + Math.sin(ang) * r1, w * (0.6 + 0.8 * R()), cols[Math.floor(R() * cols.length)], a * (0.5 + 0.5 * R()), (R() - 0.5) * 0.2);
      }
    };
    const clipTo = pts => { g.save(); path(pts); g.clip(); };

    // ---- the wings. A right-hand pair seen from above: its root at the left middle (s = -1), the forewing's leading
    // edge along the top, the hindwing below. (The left wing is the same card turned over.)
    const T_FORE = [[-0.92, 0.1], [-0.55, 0.36], [-0.05, 0.62], [0.45, 0.82], [0.8, 0.92], [0.92, 0.84], [0.9, 0.66], [0.8, 0.46], [0.74, 0.4], [0.64, 0.22], [0.48, 0.04], [0.1, -0.02], [-0.6, -0.02], [-0.92, 0.02]];
    const T_HIND = [[-0.9, 0.04], [-0.3, 0.1], [0.3, 0.08], [0.46, -0.06], [0.44, -0.24], [0.36, -0.42], [0.22, -0.6], [0.06, -0.76], [-0.16, -0.86], [-0.3, -0.92], [-0.42, -0.78], [-0.62, -0.62], [-0.8, -0.36], [-0.93, -0.08]];
    const B_FORE = [[-0.92, 0.1], [-0.5, 0.42], [0.05, 0.7], [0.55, 0.86], [0.84, 0.86], [0.86, 0.66], [0.78, 0.44], [0.62, 0.18], [0.44, 0.0], [-0.3, -0.02], [-0.92, 0.02]];
    const B_HIND = [[-0.9, 0.04], [-0.1, 0.08], [0.38, 0.02], [0.48, -0.16], [0.42, -0.4], [0.26, -0.6], [0.04, -0.74], [-0.22, -0.8], [-0.48, -0.7], [-0.72, -0.46], [-0.9, -0.12]];
    const veins = (pts, base, c, a) => { for (let i = 1; i < pts.length - 2; i += 2) { const p = pts[i]; line(base[0], base[1], p[0] * 0.94 + base[0] * 0.06, p[1] * 0.94 + base[1] * 0.06, 0.016, c, a, 0.05); } };
    const fringe = (pts, from, to, c, a) => { for (let i = from; i < to; i++) { const p = pts[i], q = pts[i + 1]; for (let k = 0; k < 4; k++) { const f = (k + R()) / 4; dot(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0.018, c, a); } } };
    // the small tortoiseshell, upperside: orange, a dark furred root, black bars and yellow on the leading edge, a
    // white mark by the tip, a dark border set with blue crescents
    into(CELL.tortUp);
    clipTo(T_HIND); g.fillStyle = '#c9592a'; g.fillRect(-1, -1, 2, 2);
    { const r = g.createRadialGradient(-0.92, 0.02, 0.05, -0.92, 0.02, 1.0); r.addColorStop(0, '#22160f'); r.addColorStop(0.62, '#2f2017'); r.addColorStop(0.8, 'rgba(60,34,20,0.4)'); r.addColorStop(1, 'rgba(60,34,20,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
    grain(-0.92, 0.02, 220, 0.95, 0.03, ['#3b2618', '#4a2c1a', '#d36a33', '#b84d22', '#e07a3c'], 0.35, 1.6, -0.55);
    grain(-0.92, 0.02, 70, 0.45, 0.022, ['#8a6a50', '#a07e60', '#5a4232'], 0.5, 1.6, -0.55, 0.02);            // (the fur at the root)
    veins(T_HIND, [-0.92, 0.02], '#2a1a12', 0.45);
    for (let i = 3; i < 11; i++) { const p = T_HIND[i], q = T_HIND[i + 1]; dot((p[0] + q[0]) / 2 * 0.86 - 0.1, (p[1] + q[1]) / 2 * 0.86, 0.075, '#211612', 0.92, 1.1); dot((p[0] + q[0]) / 2 * 0.86 - 0.1, (p[1] + q[1]) / 2 * 0.86 - 0.01, 0.034, '#5d86c8', 0.95, 1.5); }
    g.restore(); g.save(); path(T_HIND); g.lineWidth = 0.06; g.strokeStyle = '#1e140f'; g.stroke(); g.restore();
    fringe(T_HIND, 2, 12, '#d8cfbf', 0.8);
    clipTo(T_FORE); g.fillStyle = '#d2622c'; g.fillRect(-1, -1, 2, 2);
    { const r = g.createRadialGradient(-0.92, 0.06, 0.02, -0.92, 0.06, 0.62); r.addColorStop(0, '#2a1b13'); r.addColorStop(0.55, 'rgba(58,36,22,0.75)'); r.addColorStop(1, 'rgba(60,34,20,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
    grain(-0.92, 0.06, 260, 1.1, 0.026, ['#e0753a', '#c4552a', '#d86a32', '#a9441f', '#e8894a'], 0.32, 1.3, 0.45);
    for (const [x, y, w, h] of [[-0.3, 0.42, 0.18, 0.16], [0.08, 0.62, 0.2, 0.17], [0.46, 0.8, 0.2, 0.14]]) { g.fillStyle = '#1d1410'; g.beginPath(); g.ellipse(x, y, w, h, 0.45, 0, TAU); g.fill(); }
    for (const [x, y] of [[-0.1, 0.56], [0.28, 0.74]]) dot(x, y, 0.07, '#e9c35b', 0.95, 1.4);
    dot(0.72, 0.78, 0.065, '#f1ebdd', 0.95, 1.3);
    dot(0.0, 0.25, 0.07, '#1f1510', 0.9); dot(0.24, 0.3, 0.06, '#1f1510', 0.9); dot(0.36, 0.08, 0.09, '#1f1510', 0.9, 1.2);
    veins(T_FORE, [-0.92, 0.06], '#3a2216', 0.4);
    for (let i = 5; i < 11; i++) { const p = T_FORE[i], q = T_FORE[i + 1]; const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; line(p[0], p[1], q[0], q[1], 0.14, '#1f150f', 0.95); dot(x - 0.07, y - 0.02, 0.026, '#5d86c8', 0.9, 1.4); }
    g.restore(); g.save(); path(T_FORE); g.lineWidth = 0.05; g.strokeStyle = '#1e140f'; g.stroke(); g.restore();
    fringe(T_FORE, 4, 10, '#e2d8c6', 0.85);
    // underside: dark and bark-like at the root, a paler brown band, darker again to the edge
    into(CELL.tortUnder);
    clipTo(T_HIND); g.fillStyle = '#2b1f17'; g.fillRect(-1, -1, 2, 2);
    { const r = g.createRadialGradient(-0.92, 0.02, 0.6, -0.92, 0.02, 1.25); r.addColorStop(0, 'rgba(110,84,58,0)'); r.addColorStop(0.35, 'rgba(110,84,58,0.85)'); r.addColorStop(0.8, 'rgba(60,44,32,0.9)'); r.addColorStop(1, 'rgba(40,30,22,1)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
    grain(-0.92, 0.02, 260, 1.0, 0.028, ['#3a2a1e', '#58422e', '#2a1d15', '#6e5638', '#4a3524'], 0.4, 1.6, -0.55);
    veins(T_HIND, [-0.92, 0.02], '#1c140e', 0.5);
    g.restore(); fringe(T_HIND, 2, 12, '#bdb2a0', 0.6);
    clipTo(T_FORE); g.fillStyle = '#3a2a1e'; g.fillRect(-1, -1, 2, 2);
    { const r = g.createRadialGradient(-0.92, 0.06, 0.5, -0.92, 0.06, 1.4); r.addColorStop(0, 'rgba(150,112,70,0)'); r.addColorStop(0.3, 'rgba(150,112,70,0.9)'); r.addColorStop(0.75, 'rgba(110,84,58,0.9)'); r.addColorStop(1, 'rgba(50,38,28,1)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
    grain(-0.92, 0.06, 260, 1.1, 0.026, ['#8a6a48', '#6e5238', '#a8865e', '#4a3626', '#bfa074'], 0.35, 1.3, 0.45);
    dot(0.0, 0.6, 0.1, '#c9a86a', 0.7, 1.6); veins(T_FORE, [-0.92, 0.06], '#2a1d14', 0.45);
    g.restore(); fringe(T_FORE, 4, 10, '#cfc4b0', 0.6);
    // the little blue, upperside: violet-blue, silvered towards the root, a fine black edge and a white fringe
    into(CELL.blueUp);
    for (const P of [B_HIND, B_FORE]) {
      clipTo(P); g.fillStyle = '#5a6fc4'; g.fillRect(-1, -1, 2, 2);
      { const r = g.createRadialGradient(-0.9, 0.04, 0.05, -0.9, 0.04, 1.2); r.addColorStop(0, '#4a5478'); r.addColorStop(0.35, '#6f86d6'); r.addColorStop(0.75, '#5c72c8'); r.addColorStop(1, '#3f4f98'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      grain(-0.9, 0.04, 240, 1.1, 0.024, ['#93a8ea', '#526ab8', '#7b92dc', '#aebff0', '#43559e'], 0.32, P === B_FORE ? 1.3 : 1.6, P === B_FORE ? 0.45 : -0.55);
      grain(-0.9, 0.04, 50, 0.35, 0.02, ['#c8ccd8', '#9aa2b8'], 0.45, 1.4, 0, 0.02);
      veins(P, [-0.9, 0.04], '#3d4a78', 0.3);
      g.restore(); g.save(); path(P); g.lineWidth = 0.055; g.strokeStyle = '#1c1f2c'; g.stroke(); g.restore();
    }
    fringe(B_FORE, 3, 8, '#f4f2ec', 0.95); fringe(B_HIND, 2, 10, '#f4f2ec', 0.95);
    // underside: pale grey-fawn, a bloom of blue at the root, black spots ringed in white, an orange crescent row
    into(CELL.blueUnder);
    for (const P of [B_HIND, B_FORE]) {
      clipTo(P); g.fillStyle = '#cdc6b8'; g.fillRect(-1, -1, 2, 2);
      { const r = g.createRadialGradient(-0.9, 0.04, 0.02, -0.9, 0.04, 0.6); r.addColorStop(0, 'rgba(110,140,190,0.9)'); r.addColorStop(1, 'rgba(110,140,190,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      grain(-0.9, 0.04, 220, 1.1, 0.024, ['#d9d3c6', '#bdb5a6', '#e4dfd4', '#a9a294'], 0.3, P === B_FORE ? 1.3 : 1.6, P === B_FORE ? 0.45 : -0.55);
      g.restore(); g.save(); path(P); g.lineWidth = 0.035; g.strokeStyle = '#7a7468'; g.stroke(); g.restore();
    }
    for (const [x, y] of [[-0.05, 0.38], [0.2, 0.48], [0.4, 0.56], [0.58, 0.62], [0.34, 0.3], [0.52, 0.36], [-0.35, 0.2], [-0.2, -0.22], [0.05, -0.18], [-0.45, -0.3], [0.1, -0.42], [-0.12, -0.5], [-0.35, -0.5]]) { dot(x, y, 0.065, '#f7f4ee', 1); dot(x, y, 0.036, '#1d1a17', 1); }
    for (let i = 3; i < 9; i++) { const p = B_HIND[i], q = B_HIND[i + 1], x = (p[0] + q[0]) / 2 * 0.84 - 0.08, y = (p[1] + q[1]) / 2 * 0.84; dot(x, y, 0.06, '#e08a3c', 0.95, 1.3); dot(x * 1.08 + 0.04, y * 1.08, 0.025, '#24201c', 0.9); }
    fringe(B_FORE, 3, 8, '#faf8f2', 0.95); fringe(B_HIND, 2, 10, '#faf8f2', 0.95);

    // ---- the bodies: along s, tail (s = -1) to head; furred
    const body = (c, dark, hair, light) => {
      into(c);
      const prof = [[-0.94, 0.15], [-0.8, 0.4], [-0.5, 0.52], [-0.15, 0.6], [0.1, 0.72], [0.32, 0.9], [0.55, 0.82], [0.66, 0.6], [0.72, 0.66], [0.86, 0.57], [0.94, 0.24]];
      const pts = prof.map(([s, w]) => [s, w]).concat(prof.slice().reverse().map(([s, w]) => [s, -w]));
      clipTo(pts); g.fillStyle = dark; g.fillRect(-1, -1, 2, 2);
      for (let i = 0; i < 7; i++) line(-0.85 + i * 0.14, -0.9, -0.85 + i * 0.14 + 0.02, 0.9, 0.04, light, 0.35);        // (the rings of the abdomen)
      for (let i = 0; i < 240; i++) { const s = -0.95 + R() * 1.9; line(s, (R() - 0.5) * 1.5, s + (R() - 0.5) * 0.08, (R() - 0.5) * 1.8, 0.03, R() < 0.5 ? hair : dark, 0.6); }
      { const r = g.createLinearGradient(0, -0.9, 0, 0.9); r.addColorStop(0, 'rgba(0,0,0,0.45)'); r.addColorStop(0.6, 'rgba(255,255,255,0.08)'); r.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      g.restore();
      for (let i = 0; i < 40; i++) { const s = 0.05 + R() * 0.6, a = (R() - 0.5) * PI; line(s, 0, s + Math.cos(a) * 0.08, Math.sin(a) * 0.98, 0.03, hair, 0.55); }      // (the fur stands off the thorax)
      dot(0.84, 0.36, 0.1, '#0d0b0a', 1, 0.8); dot(0.84, -0.36, 0.1, '#0d0b0a', 1, 0.8); dot(0.86, 0.4, 0.03, '#d8d2c8', 0.8);
    };
    body(CELL.tortBody, '#22170f', '#8c5c34', '#5b3e28');
    body(CELL.blueBody, '#3a4054', '#b4bccf', '#79829a');
    into(CELL.antenna);
    line(-0.95, 0, 0.7, 0, 0.55, '#17120f', 1);
    for (let i = 0; i < 9; i++) line(-0.8 + i * 0.17, -0.22, -0.8 + i * 0.17, 0.22, 0.05, '#e9e4da', 0.7);
    g.fillStyle = '#17120f'; g.beginPath(); g.ellipse(0.8, 0, 0.2, 0.9, 0, 0, TAU); g.fill(); dot(0.88, 0.25, 0.1, '#c9a86a', 0.9);

    // ---- a petal of the white rose: from its foot (t = -1) to its rounded, rolled lip; cream, cool in the shade, the
    // lip loaded with light
    const PETAL = [[0, -0.96], [0.3, -0.82], [0.62, -0.45], [0.86, 0.05], [0.92, 0.48], [0.74, 0.84], [0.36, 0.95], [0.04, 0.86], [-0.3, 0.97], [-0.7, 0.86], [-0.92, 0.46], [-0.86, 0.02], [-0.6, -0.48], [-0.3, -0.84]];
    const petal = (c, ground, shade, lip, blush, cool) => {
      into(c); clipTo(PETAL); g.fillStyle = ground; g.fillRect(-1, -1, 2, 2);
      { const r = g.createLinearGradient(0, -1, 0, 1); r.addColorStop(0, shade); r.addColorStop(0.62, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      { const r = g.createLinearGradient(-1, 0, 1, 0); r.addColorStop(0, 'rgba(255,250,240,0.3)'); r.addColorStop(0.55, 'rgba(0,0,0,0)'); r.addColorStop(1, cool); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      // the strokes, fanning from the foot along the petal's length, each a little different in tone
      for (let i = 0; i < 320; i++) { const s0 = (R() - 0.5) * 0.5, t0 = -0.95 + R() * 0.7, s1 = s0 * 2.4 + (R() - 0.5) * 0.5, t1 = t0 + 0.5 + R() * 0.9, k = R();
        line(s0, t0, s1, t1, 0.02 + R() * 0.035, k < 0.42 ? lip : k < 0.7 ? ground : k < 0.88 ? shade : blush, 0.18 + 0.28 * R(), (R() - 0.5) * 0.2); }
      // the fold down its middle and the creases either side, in the cool grey
      line(0, -0.95, 0.04, 0.55, 0.05, cool, 0.35, 0.05); for (const x of [-0.45, 0.42]) line(x * 0.3, -0.8, x, 0.5, 0.03, cool, 0.28, x * 0.15);
      for (let i = 0; i < 30; i++) { const a = PI * R(), x = Math.cos(a) * (0.7 + 0.14 * R()), y = 0.84 * Math.sin(a) * 0.95 + 0.04 - 0.1 * R(); line(x - 0.12 * R(), y - 0.05, x + 0.12 * R(), y + 0.02, 0.03 + 0.04 * R(), lip, 0.35 + 0.35 * R(), 0.1); }      // (the lip, rolled back, catching the light)
      g.restore();
      g.save(); path(PETAL); g.lineWidth = 0.035; g.strokeStyle = cool; g.globalAlpha = 0.5; g.stroke(); g.restore(); g.globalAlpha = 1;      // (and a cool edge where it turns away)
    };
    petal(CELL.petal, '#e9e0cc', 'rgba(138,128,118,0.85)', '#fdf9f0', '#ead0c2', 'rgba(118,116,128,0.5)');
    petal(CELL.petalIn, '#e0d2b6', 'rgba(124,104,78,0.95)', '#f8f1e2', '#e8cbb6', 'rgba(112,104,100,0.55)');
    petal(CELL.petalBack, '#d6cfbf', 'rgba(112,116,112,0.8)', '#ece6d9', '#cfd0c4', 'rgba(100,104,112,0.55)');
    // the heart of the rose, looked into: petals folded tight round a shadow, warm
    into(CELL.heart);
    clipTo([[0, -0.96], [0.7, -0.68], [0.96, 0], [0.7, 0.68], [0, 0.96], [-0.7, 0.68], [-0.96, 0], [-0.7, -0.68]]);
    { const r = g.createRadialGradient(0.05, -0.05, 0.02, 0, 0, 1); r.addColorStop(0, '#6a5a3c'); r.addColorStop(0.25, '#b9a57e'); r.addColorStop(0.7, '#e7dcc6'); r.addColorStop(1, '#d9ccb2'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
    for (let i = 0; i < 26; i++) { const rr = 0.12 + i * 0.03, a = i * 2.3; g.globalAlpha = 0.75; g.strokeStyle = i % 3 ? '#f8f2e6' : '#9c8a66'; g.lineWidth = 0.05 - i * 0.001; g.beginPath(); g.arc(0.02 * Math.sin(i), 0.02 * Math.cos(i), rr, a, a + 1.3 + R() * 1.2); g.stroke(); }
    g.globalAlpha = 1; g.restore();

    // ---- leaves: a rose leaflet, finely toothed, dark green with a pale stroke along the half towards the light; and its paler back
    const LEAF = []; for (let i = 0; i <= 28; i++) { const k = i / 28, t = -0.94 + 1.88 * k, w = 0.72 * Math.pow(Math.sin(PI * Math.pow(k, 0.85)), 0.8) * (1 + (i % 2 ? 0.07 : -0.04)); LEAF.push([w, t]); }
    const LEAFP = LEAF.concat(LEAF.slice().reverse().map(([w, t]) => [-w, t]));
    const leaf = (c, ground, dark, light, vein, va) => {
      into(c); clipTo(LEAFP); g.fillStyle = ground; g.fillRect(-1, -1, 2, 2);
      { const r = g.createLinearGradient(-0.8, 0, 0.8, 0); r.addColorStop(0, light); r.addColorStop(0.48, 'rgba(0,0,0,0)'); r.addColorStop(1, dark); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); }
      for (let i = 0; i < 260; i++) { const t = -0.9 + R() * 1.8, s = (R() - 0.5) * 1.4; line(s * 0.2, t - 0.1, s, t + 0.15, 0.022 + 0.025 * R(), R() < 0.5 ? light : dark, 0.16 + 0.2 * R()); }
      line(0, -0.96, 0, 0.92, 0.04, vein, va);
      for (let i = 0; i < 8; i++) { const t = -0.7 + i * 0.2; line(0, t, 0.6 * Math.sin(PI * (t + 1) / 2), t + 0.25, 0.018, vein, va * 0.7, -0.08); line(0, t, -0.6 * Math.sin(PI * (t + 1) / 2), t + 0.25, 0.018, vein, va * 0.7, 0.08); }
      g.restore();
      g.save(); path(LEAFP); g.lineWidth = 0.03; g.strokeStyle = dark; g.globalAlpha = 0.6; g.stroke(); g.restore(); g.globalAlpha = 1;
    };
    leaf(CELL.leaf, '#2f4a2a', '#16241a', 'rgba(132,160,92,0.9)', '#8da36a', 0.55);
    leaf(CELL.leafBack, '#6f7f62', '#47553f', 'rgba(170,182,150,0.8)', '#c2c8ae', 0.6);
    leaf(CELL.leafGrey, '#4d6046', '#25321f', 'rgba(150,170,120,0.85)', '#a2b088', 0.5);
    // a narrow leaf, soft and hairy (the forget-me-not's)
    into(CELL.smallLeaf);
    { const P = []; for (let i = 0; i <= 20; i++) { const k = i / 20; P.push([0.42 * Math.pow(Math.sin(PI * Math.pow(k, 0.9)), 0.7), -0.94 + 1.88 * k]); } clipTo(P.concat(P.slice().reverse().map(([w, t]) => [-w, t]))); }
    g.fillStyle = '#4f6a3e'; g.fillRect(-1, -1, 2, 2); for (let i = 0; i < 80; i++) { const t = -0.9 + R() * 1.8; line(-0.4 + R() * 0.8, t, -0.4 + R() * 0.8, t + 0.2, 0.025, R() < 0.5 ? '#86a266' : '#2f4527', 0.4); }
    line(0, -0.95, 0, 0.9, 0.035, '#a8bb88', 0.5); g.restore();
    // a stalk, along t: a rod of green with a lit edge; and a rose's, darker, reddened, with thorns
    into(CELL.stem);
    g.fillStyle = '#3f5a30'; g.fillRect(-0.85, -1, 1.7, 2); line(-0.42, -1, -0.42, 1, 0.3, '#87a462', 0.8); line(0.55, -1, 0.55, 1, 0.26, '#22331b', 0.8);
    for (let i = 0; i < 40; i++) { const t = -1 + R() * 2; line(-0.7 + R() * 1.4, t, -0.7 + R() * 1.4, t + 0.3, 0.08, R() < 0.5 ? '#5d7a40' : '#2f4524', 0.4); }
    into(CELL.thorny);
    g.fillStyle = '#4a4a2a'; g.fillRect(-0.55, -1, 1.1, 2); line(-0.27, -1, -0.27, 1, 0.2, '#8c8a52', 0.8); line(0.36, -1, 0.36, 1, 0.18, '#2a2416', 0.8);
    for (let i = 0; i < 40; i++) { const t = -1 + R() * 2; line(-0.45 + R() * 0.9, t, -0.45 + R() * 0.9, t + 0.25, 0.06, R() < 0.4 ? '#7a4a32' : '#3a3a22', 0.45); }
    for (const [t, s] of [[-0.7, 1], [-0.2, -1], [0.35, 1], [0.8, -1]]) { g.fillStyle = '#8a4a34'; g.beginPath(); g.moveTo(0.5 * s, t - 0.16); g.lineTo(0.97 * s, t + 0.1); g.lineTo(0.5 * s, t + 0.06); g.closePath(); g.fill(); }
    // buds: a round one, cream flushed with pink, cupped in its green; a tight green one with a pink tip
    const bud = (c, body, flush, light) => {
      into(c);
      g.fillStyle = body; g.beginPath(); g.ellipse(0, 0.12, 0.58, 0.66, 0, 0, TAU); g.fill();
      { const r = g.createRadialGradient(-0.25, 0.35, 0.05, 0, 0.1, 0.72); r.addColorStop(0, light); r.addColorStop(0.5, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(40,30,20,0.35)'); g.fillStyle = r; g.beginPath(); g.ellipse(0, 0.12, 0.58, 0.66, 0, 0, TAU); g.fill(); }
      for (let i = 0; i < 30; i++) { const a = R() * TAU, r0 = 0.2 + 0.35 * R(); line(Math.cos(a) * r0, 0.12 + Math.sin(a) * r0, Math.cos(a + 0.5) * r0, 0.12 + Math.sin(a + 0.5) * r0, 0.04, R() < 0.5 ? flush : light, 0.35); }
      for (const a of [-1.1, -0.4, 0.4, 1.1]) { g.fillStyle = a > 0 ? '#3d5a2e' : '#577a3c'; g.beginPath(); g.moveTo(0, -0.95); g.quadraticCurveTo(Math.sin(a) * 0.9, -0.5, Math.sin(a) * 0.55 + Math.sin(a) * 0.2, 0.25 + 0.2 * Math.cos(a)); g.quadraticCurveTo(Math.sin(a) * 0.3, -0.4, 0, -0.95); g.fill(); }
      line(0, -1, 0, -0.75, 0.16, '#3d5a2e', 1);
    };
    bud(CELL.budWhite, '#e9dccd', '#e2b9b0', '#fbf6ee');
    bud(CELL.budGreen, '#58763e', '#d58e8a', '#9ab878');
    // a forget-me-not: five round blue petals, a white ring, a yellow eye; and a curl of its buds, pink and blue
    into(CELL.floret);
    for (let i = 0; i < 5; i++) { const a = PI / 2 + i * TAU / 5, x = Math.cos(a) * 0.46, y = Math.sin(a) * 0.46; dot(x, y, 0.42, '#5f84cc', 1); dot(x - 0.06, y + 0.05, 0.3, '#86a6e2', 0.7); line(x * 0.5, y * 0.5, x * 1.3, y * 1.3, 0.03, '#3e5c9e', 0.35); }
    dot(0, 0, 0.26, '#f5f1e2', 1); dot(0, 0, 0.13, '#e8b83a', 1); dot(0.02, -0.02, 0.05, '#7a5a20', 0.8);
    into(CELL.fmnBuds);
    line(-0.8, -0.9, 0.2, 0.1, 0.07, '#4f6a3e', 1, 0.3); line(0.2, 0.1, 0.55, 0.6, 0.06, '#4f6a3e', 1, -0.4);
    for (const [x, y, r, c] of [[-0.5, -0.45, 0.17, '#7a96d6'], [-0.15, -0.1, 0.16, '#c792a8'], [0.15, 0.12, 0.15, '#d9a2b4'], [0.38, 0.42, 0.13, '#c792a8'], [0.55, 0.66, 0.11, '#d7b2c0'], [0.0, 0.32, 0.12, '#90a6dc'], [-0.3, 0.15, 0.13, '#d9a2b4']]) { dot(x, y, r, c, 1); dot(x - r * 0.3, y + r * 0.3, r * 0.45, '#f0e4ea', 0.5); }
    // a sepal: long, narrow, feathered at its edge
    into(CELL.sepal);
    g.fillStyle = '#4c6a36'; g.beginPath(); g.moveTo(-0.22, -0.95); g.quadraticCurveTo(-0.34, 0.1, 0, 0.96); g.quadraticCurveTo(0.34, 0.1, 0.22, -0.95); g.closePath(); g.fill();
    for (let i = 0; i < 8; i++) { const t = -0.5 + i * 0.16, s = i % 2 ? 1 : -1; line(s * 0.2, t, s * 0.48, t + 0.12, 0.04, '#5f7e44', 0.9); }
    line(-0.06, -0.9, 0, 0.85, 0.05, '#86a462', 0.6);
    g.setTransform(1, 0, 0, 1, 0, 0);
  });
  ATLAS.generateMipmaps = true; ATLAS.minFilter = THREE.LinearMipmapLinearFilter; ATLAS.magFilter = THREE.LinearFilter; ATLAS.anisotropy = 4;
  return ATLAS;
}

// ------------------------------------------------------------------ cards: many painted marks, one draw call --
// Each card is a flat four-cornered mark at P, spanning P +/- X +/- Y, with a face (cell f) and a back (cell b): two
// quads wound opposite ways, so each is seen from its own side only. Moved on the CPU (a few hundred corners a frame).
const QUAD = [[-1, -1], [1, -1], [1, 1], [-1, 1]], QS = [-1, 1, 1, -1], QT = [-1, -1, 1, 1];
const _n = new THREE.Vector3();
export class Cards {
  constructor(max) {
    this.max = max; this.count = 0;
    const g = this.geo = new THREE.BufferGeometry(), nv = max * 8;
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3); this.uv = new Float32Array(nv * 2); this.col = new Float32Array(nv * 3).fill(1);
    const idx = new Uint32Array(max * 12);
    for (let i = 0; i < max; i++) { const v = i * 8, o = i * 12; idx.set([v, v + 1, v + 2, v, v + 2, v + 3, v + 4, v + 6, v + 5, v + 4, v + 7, v + 6], o); }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  }
  // A new card: its cells and tints (THREE.Colors), once; tr = [t0, t1]: only that stretch of the cells, along t.
  add(f, b = f, tf = null, tb = tf, tr = null) {
    if (this.count >= this.max) throw new Error('Cards: more than ' + this.max);
    const i = this.count++;
    for (let k = 0; k < 4; k++) {
      const [s, t0] = QUAD[k], t = tr ? tr[0] + (t0 + 1) / 2 * (tr[1] - tr[0]) : t0, a = cellUV(f, s, t), c = cellUV(b, s, t);
      this.uv[(i * 8 + k) * 2] = a[0]; this.uv[(i * 8 + k) * 2 + 1] = a[1];
      this.uv[(i * 8 + 4 + k) * 2] = c[0]; this.uv[(i * 8 + 4 + k) * 2 + 1] = c[1];
    }
    this.tint(i, tf, tb); this.hide(i);
    return i;
  }
  tint(i, tf, tb = tf) {
    for (let k = 0; k < 8; k++) { const c = k < 4 ? tf : tb, j = (i * 8 + k) * 3; this.col[j] = c ? c.r : 1; this.col[j + 1] = c ? c.g : 1; this.col[j + 2] = c ? c.b : 1; }
    this.geo.attributes.color.needsUpdate = true;
  }
  set(i, P, X, Y) {
    _n.crossVectors(X, Y); const l = _n.length(); if (l < 1e-12) { this.hide(i); return; } _n.multiplyScalar(1 / l);
    const pos = this.pos, nor = this.nor, nx = _n.x, ny = _n.y, nz = _n.z;
    for (let k = 0; k < 4; k++) {
      const s = QS[k], t = QT[k], x = P.x + X.x * s + Y.x * t, y = P.y + X.y * s + Y.y * t, z = P.z + X.z * s + Y.z * t;
      let j = (i * 8 + k) * 3; pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; nor[j] = nx; nor[j + 1] = ny; nor[j + 2] = nz;
      j += 12; pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; nor[j] = -nx; nor[j + 1] = -ny; nor[j + 2] = -nz;
    }
  }
  hide(i) { for (let v = i * 8; v < i * 8 + 8; v++) { this.pos[v * 3] = 0; this.pos[v * 3 + 1] = -50; this.pos[v * 3 + 2] = 0; } }
  flush() { this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; }
}

// The show's material: the atlas, lit by the room, glowing a little in its own colours (the galleries are dark at night).
export function cardPaint({ glow = 0.42, rough = 0.8 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: bouquetAtlas(), vertexColors: true, roughness: rough, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, alphaTest: 0.42, side: THREE.FrontSide });
  m.alphaToCoverage = true;
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); };
  m.customProgramCacheKey = () => 'brueghel-cards';
  return m;
}

// ------------------------------------------------------------------ a butterfly --
// Six cards from slot i: two wings, a body (two crossed), two feelers. P: where its body is; q: which way it faces
// (local z forward, y up, x to its right); open: the wings' angle up from flat (0 basking, about PI/2 shut over its
// back, a little below 0 at the bottom of a beat); span: wingspan in metres.
export const KINDS = {
  tort: { up: CELL.tortUp, under: CELL.tortUnder, body: CELL.tortBody, chord: 1.0 },
  blue: { up: CELL.blueUp, under: CELL.blueUnder, body: CELL.blueBody, chord: 0.96 },
};
export function flyCards(C, kind) {
  const K = KINDS[kind], i = C.add(K.under, K.up);      // (the right wing's face is its underside: see poseFly)
  C.add(K.up, K.under); C.add(K.body); C.add(K.body); C.add(CELL.antenna); C.add(CELL.antenna);
  return i;
}
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3(), _s = new THREE.Vector3(), _P = new THREE.Vector3(), _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _a = new THREE.Vector3();
export function poseFly(C, i, P, q, open, span, feel = 0) {
  _f.set(0, 0, 1).applyQuaternion(q); _u.set(0, 1, 0).applyQuaternion(q); _r.set(1, 0, 0).applyQuaternion(q);
  const h = span / 2, co = Math.cos(open), so = Math.sin(open);
  // the wings, hinged a little forward of the middle of the body
  for (const side of [1, -1]) {
    _s.copy(_r).multiplyScalar(side * co).addScaledVector(_u, so);                         // root to tip
    _X.copy(_s).multiplyScalar(h * 0.5);
    _Y.copy(_f).multiplyScalar(h * 0.5);
    _P.copy(P).addScaledVector(_f, span * 0.05).addScaledVector(_s, h * 0.5 + span * 0.012).addScaledVector(_u, span * 0.01);
    C.set(i + (side > 0 ? 0 : 1), _P, _X, _Y);
  }
  // the body: a card upright along it and one lying flat, so it has a body from any side
  _X.copy(_f).multiplyScalar(span * 0.21); _P.copy(P).addScaledVector(_f, -span * 0.02);
  C.set(i + 2, _P, _X, _Y.copy(_u).multiplyScalar(span * 0.04));
  C.set(i + 3, _P, _X, _Y.copy(_r).multiplyScalar(span * 0.042));
  // the feelers, forward and up and a little apart, clubbed at the end
  for (const side of [1, -1]) {
    _a.copy(_f).multiplyScalar(0.86).addScaledVector(_u, 0.42 + 0.06 * Math.sin(feel + side)).addScaledVector(_r, side * 0.3).normalize();
    _P.copy(P).addScaledVector(_f, span * 0.21).addScaledVector(_a, span * 0.13);
    _X.copy(_a).multiplyScalar(span * 0.13);
    _Y.crossVectors(_a, _r).normalize().multiplyScalar(span * 0.018);
    C.set(i + (side > 0 ? 4 : 5), _P, _X, _Y);
  }
}
export function hideFly(C, i) { for (let k = 0; k < 6; k++) C.hide(i + k); }
// A wingbeat: quick down, slower up. ph in turns. Returns the opening (radians).
export function beat(ph, lo = -0.35, hi = 1.35) { const x = ph - Math.floor(ph), w = x < 0.42 ? 1 - ease.inOut(x / 0.42) : ease.inOut((x - 0.42) / 0.58); return lo + (hi - lo) * w; }

// ------------------------------------------------------------------ the show --
const SPAN = { tort: 0.3, blue: 0.22 };            // wingspans (metres): large, as he paints them large against the dark
// When things happen (seconds of show)
const T = {
  d1: 0.3, d1Out: 0.95, d1Land: 1.5,             // the rose sprig with the blue butterfly: out over his table's edge, off it, lands
  d2: 0.8, d2Out: 1.45, d2Land: 2.0,              // the white rose
  petal: 2.04, petalDown: 3.05,                   // a petal knocked off it
  tOut: 1.7,                                      // the tortoiseshell comes out
  tTry: 3.55, tLift: 3.85,                        // it tries the rose, and lifts off again
  bFlash: 3.15, bOff: 3.8,                        // the blue one opens its wings; and rises
  dance: 4.45, danceEnd: 5.9,                     // the two go up round each other, out in front of the picture
  bLand: 6.95, tLand: 7.05, tOpen: 7.4,           // and come down, and alight; and it opens its wings to bask (open by 8 s)
  again: 15, period: 13,                          // while you keep looking: they dance again, now and then
};
const ROSE_UP = new THREE.Vector3(-0.42, 0.72, 0.55).normalize();      // which way the white rose faces as it lies (sprig space)

const tmpV = new THREE.Vector3(), tmpW = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4(), tmpE = new THREE.Euler(0, 0, 0, 'YXZ');
const _st = new THREE.Vector3(), _sq = new THREE.Quaternion(), _ax = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _c1 = new THREE.Vector3(), _c2 = new THREE.Vector3(), _c3 = new THREE.Vector3(), _c4 = new THREE.Vector3(), _va = new THREE.Vector3();
const sm = x => ease.smooth(x);
// A path through timed keys [[t, Vector3, hold]], smooth (Hermite, with the speed at each key from its neighbours;
// zero where it holds). at(t, out); vel(t, out).
function track(keys) {
  const m = keys.map((k, i) => {
    if (k[2]) return new THREE.Vector3();
    const a = keys[Math.max(0, i - 1)], b = keys[Math.min(keys.length - 1, i + 1)];
    return b[0] > a[0] ? b[1].clone().sub(a[1]).multiplyScalar(1 / (b[0] - a[0])) : new THREE.Vector3();
  });
  const seg = t => { let k = 0; while (k < keys.length - 2 && t >= keys[k + 1][0]) k++; return k; };
  return {
    keys,
    at(t, out) {
      if (t <= keys[0][0]) return out.copy(keys[0][1]); if (t >= keys[keys.length - 1][0]) return out.copy(keys[keys.length - 1][1]);
      const k = seg(t), t0 = keys[k][0], p0 = keys[k][1], t1 = keys[k + 1][0], p1 = keys[k + 1][1], d = t1 - t0, x = (t - t0) / d, x2 = x * x, x3 = x2 * x;
      const h00 = 2 * x3 - 3 * x2 + 1, h10 = x3 - 2 * x2 + x, h01 = -2 * x3 + 3 * x2, h11 = x3 - x2;
      return out.set(0, 0, 0).addScaledVector(p0, h00).addScaledVector(m[k], h10 * d).addScaledVector(p1, h01).addScaledVector(m[k + 1], h11 * d);
    },
  };
}

lifeFor(64029, {
  title: /^Bouquet of Flowers in an Earthenware Vase/,
  word: 'alight',
  stage: { out: 1.7, half: 1.2, cam: { dist: 2.45, side: 0.0, height: 1.25, fov: 60, lookU: -0.06, lookOut: 0, lookH: 0.95, floorOut: 0.95 } },
  wake: 2, ret: 1.9,

  build(L) {
    const P = L.pal, col = (h, a = 0.12) => P.near(h, a), R = L.rand;
    const C = this.C = new Cards(180);
    const white = new THREE.Color(1, 1, 1);
    this.mesh = L.add(new THREE.Mesh(C.geo, cardPaint()));
    this.shadow = L.blobs(7, { fade: true }); this.shadow.count = 0;
    // the light he lays on his table, warm, from the left: a pool on the floor where the sprigs come to lie
    this.light = L.glows([{ w: 1.5, d: 0.9, u: -0.2, out: 0.5, color: col('#e9b47a', 0.2), strength: 0.3 }]);

    // where things are: u along the wall from the picture's middle, out from it, h above the floor
    const W = this.W = (u, out, h, o = new THREE.Vector3()) => L.at(u, h + L.y - L.cy, out, o);
    const yawOf = a => { const dx = L.tx * Math.cos(a) + L.nx * Math.sin(a), dz = L.tz * Math.cos(a) + L.nz * Math.sin(a); return Math.atan2(-dz, dx); };
    this.yawOf = yawOf;
    const qYaw = (a, o = new THREE.Quaternion()) => o.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawOf(a));

    // ---------------------------------------------------------- the two sprigs from his table (sprig space, cm: x along
    // it, y up, z across it; laid on the floor later)
    const v = (x, y, z) => new THREE.Vector3(x * CM, y * CM, z * CM);
    const cards = [];
    const card = (sprig, f, b, P0, X0, Y0, tf = white, tb = tf, tag = null, tr = null) => { const i = C.add(f, b, tf, tb, tr); cards.push({ i, sprig, P: P0, X: X0, Y: Y0, tag }); return cards[cards.length - 1]; };
    // a stalk through points (cm), its flat side up
    const stalk = (sprig, pts, w, cell, tint) => { for (let k = 1; k < pts.length; k++) { const a = v(...pts[k - 1]), b = v(...pts[k]), d = b.clone().sub(a), mid = a.clone().add(b).multiplyScalar(0.5), Y = d.clone().multiplyScalar(0.54), X = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(w * CM / 2); if (X.lengthSq() < 1e-10) X.set(w * CM / 2, 0, 0); card(sprig, cell, cell, mid, X, Y, tint, tint.clone().multiplyScalar(0.8)); } };
    // a leaf from its foot (cm) along dir, len x wid (cm), turned about its own length by roll
    const leafAt = (sprig, foot, dir, len, wid, roll, face, back, tint) => {
      const d = new THREE.Vector3(...dir).normalize(), a = v(...foot), side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize();
      side.applyAxisAngle(d, roll); const up = new THREE.Vector3().crossVectors(d, side);
      if (up.y < 0) side.negate();
      const Y = d.clone().multiplyScalar(len * CM / 2), X = side.multiplyScalar(-wid * CM / 2);
      return card(sprig, face, back, a.clone().addScaledVector(d, len * CM / 2), X, Y, tint, tint);
    };
    // a round thing (a bud, a floret) of two cards crossed, standing along dir
    const roundAt = (sprig, at, dir, size, cell, tint, flat = false) => {
      const d = new THREE.Vector3(...dir).normalize(), c = v(...at), s1 = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)); if (s1.lengthSq() < 1e-6) s1.set(1, 0, 0); s1.normalize();
      const s2 = new THREE.Vector3().crossVectors(d, s1).normalize();
      if (flat) { card(sprig, cell, cell, c, s1.multiplyScalar(size * CM / 2), s2.multiplyScalar(size * CM / 2), tint, tint.clone().multiplyScalar(0.7)); return; }
      card(sprig, cell, cell, c, s1.clone().multiplyScalar(size * CM / 2), d.clone().multiplyScalar(size * CM / 2), tint, tint);
      card(sprig, cell, cell, c, s2.clone().multiplyScalar(size * CM / 2), d.clone().multiplyScalar(size * CM / 2), tint, tint);
    };
    const green = col('#ffffff', 0.08), leafT = col('#f2fff0', 0.06), greyT = col('#e8efe6', 0.06);
    // (1) the rose sprig on the left of his table: three broad dark leaves, round buds at its foot, a stalk curling up at
    // its end; the little blue butterfly perched on the leaf at the top
    stalk(0, [[-22, 0.9, 3], [-14, 1.0, 1.6], [-6, 1.2, 0.4], [2, 1.4, -0.8], [9, 1.7, -1.8], [15, 2.4, -2.4], [19.5, 4.2, -1.6], [21, 6.6, 0.4], [19.2, 8.4, 2.2]], 1.0, CELL.thorny, green);
    stalk(0, [[-14, 1.0, 1.6], [-17, 1.4, 4.5], [-19, 2.0, 6.8]], 0.6, CELL.thorny, green);
    stalk(0, [[-17.5, 1.2, 2.6], [-22, 1.6, 4.2]], 0.55, CELL.thorny, green);
    stalk(0, [[-14, 1.0, 1.6], [-13.5, 1.6, 7.5]], 0.55, CELL.thorny, green);
    roundAt(0, [-19.6, 2.9, 7.6], [-0.4, 0.55, 0.7], 3.6, CELL.budWhite, white);
    roundAt(0, [-23.4, 2.2, 4.6], [-0.85, 0.5, 0.2], 3.2, CELL.budWhite, white);
    roundAt(0, [-13.4, 2.6, 8.6], [0.05, 0.6, 0.8], 2.8, CELL.budWhite, white);
    stalk(0, [[-4, 1.2, 0.2], [-4.5, 1.9, -2.4]], 0.6, CELL.thorny, green);
    const perch = leafAt(0, [-4.5, 1.9, -2.4], [-0.91, 0.5, 0.41], 11, 7.6, 0.1, CELL.leaf, CELL.leafBack, leafT);
    leafAt(0, [-3.5, 1.3, 0.6], [0.55, 0.12, 0.85], 10, 7, -0.15, CELL.leaf, CELL.leafBack, leafT);
    leafAt(0, [-5, 1.25, 0.4], [-0.85, 0.16, 0.5], 9.5, 6.6, 0.2, CELL.leaf, CELL.leafBack, leafT);
    leafAt(0, [5, 1.5, -1.2], [0.5, 0.3, -0.8], 6, 4.2, 0.1, CELL.leaf, CELL.leafBack, leafT);
    // where the blue one perches: near the top of that leaf, facing up it, its feet on it
    { const c = cards.find(q => q === perch), d = c.Y.clone().normalize(), n = new THREE.Vector3().crossVectors(c.X, c.Y).normalize(); if (n.y < 0) n.negate();
      this.bluePerch = { p: c.P.clone().addScaledVector(c.Y, 0.35).addScaledVector(n, 0.013), f: d, n }; }
    // (2) the white rose, lying with its face turned up towards you, its leaves, two green buds, and the forget-me-nots
    stalk(1, [[24, 0.8, -1.2], [14, 0.9, -0.2], [4, 1.3, 0.4], [-4, 2.4, 1.0], [-9, 4.6, 1.6], [-11.5, 6.8, 2.2]], 1.0, CELL.stem, green);
    const H = v(-14, 9.4, 3.4), A = ROSE_UP.clone();
    const cool = new THREE.Color(0.84, 0.85, 0.9);
    const ring = (n, open, foot, len, wid, cell, back, tint, turn, lift = 0, curl = 0.3, flat = false) => {
      const s1 = new THREE.Vector3().crossVectors(A, new THREE.Vector3(1, 0, 0)).normalize(), s2 = new THREE.Vector3().crossVectors(A, s1).normalize(), out = [];
      const dir = o => (rad) => A.clone().multiplyScalar(Math.cos(o)).addScaledVector(rad, Math.sin(o)).normalize();
      for (let k = 0; k < n; k++) {
        const a = turn + k / n * TAU, rad = s1.clone().multiplyScalar(Math.cos(a)).addScaledVector(s2, Math.sin(a));
        const o = open * (0.92 + 0.16 * Math.sin(k * 2.3)), tg = new THREE.Vector3().crossVectors(A, rad).normalize(), base = H.clone().addScaledVector(rad, foot * CM).addScaledVector(A, lift * CM);
        const tk = tint.clone().multiplyScalar(0.93 + 0.07 * Math.sin(k * 2.7 + turn * 5));
        const side = (X, Y) => { if (new THREE.Vector3().crossVectors(X, Y).dot(rad) > 0) X.negate(); return X; };      // (its face, the inside of the cup, towards the middle)
        // the whole petal, flat, as it was: the one knocked off falls as this
        const dF = dir(o)(rad), F = { P: base.clone().addScaledVector(dF, len * CM / 2), X: side(tg.clone().multiplyScalar(wid * CM / 2), dF.clone().multiplyScalar(len * CM / 2)), Y: dF.clone().multiplyScalar(len * CM / 2) };
        if (flat) { out.push({ cards: [card(1, cell, back, F.P, F.X, F.Y, tk, tk)], F }); continue; }
        // its foot rising steep, making the cup; its lip turned out and over
        const d0 = dir(o * 0.6)(rad), d1 = dir(Math.min(PI * 0.62, o * 1.3 + curl))(rad), L0 = len * 0.56 * CM, L1 = len * 0.5 * CM;
        const lo = card(1, cell, back, base.clone().addScaledVector(d0, L0 / 2), side(tg.clone().multiplyScalar(wid * 0.4 * CM), d0.clone().multiplyScalar(L0 / 2)), d0.clone().multiplyScalar(L0 / 2), tk.clone().multiply(cool), tk.clone().multiply(cool), null, [-1, 0.12]);
        const m = base.clone().addScaledVector(d0, L0 * 0.94);
        const hi = card(1, cell, back, m.addScaledVector(d1, L1 / 2), side(tg.clone().multiplyScalar(wid * 0.52 * CM), d1.clone().multiplyScalar(L1 / 2)), d1.clone().multiplyScalar(L1 / 2), tk, tk, null, [0.08, 1]);
        out.push({ cards: [lo, hi], F });
      }
      return out;
    };
    ring(5, 1.95, 2.2, 6.4, 1.7, CELL.sepal, CELL.sepal, green, 0.3, -2.4, 0, true);
    const outer = ring(7, 1.12, 2.4, 9.2, 8.4, CELL.petal, CELL.petalBack, white, 0.0, -1.6, 0.42);
    ring(7, 0.94, 2.0, 8.4, 7.4, CELL.petal, CELL.petalBack, white, 0.22, -1.1, 0.3);
    ring(6, 0.72, 1.5, 7.4, 6.8, CELL.petal, CELL.petalBack, col('#fbf6ee', 0.05), 0.45, -0.6, 0.18);
    ring(5, 0.34, 0.8, 5.6, 5.2, CELL.petalIn, CELL.petalBack, white, 0.9, 0.3, -0.05);
    { const s1 = new THREE.Vector3().crossVectors(A, new THREE.Vector3(1, 0, 0)).normalize(), s2 = new THREE.Vector3().crossVectors(A, s1).normalize(); card(1, CELL.heart, CELL.heart, H.clone().addScaledVector(A, 1.6 * CM), s1.multiplyScalar(2.4 * CM), s2.multiplyScalar(2.4 * CM), white, white); }
    this.rose = { H: H.clone(), A: A.clone() };
    // the petal that is knocked off: the outer one nearest you
    // (its cup and lip stay on the rose until it is knocked; then one flat petal falls)
    { let best = null, bd = -9; for (const q of outer) { const d = q.F.P.z; if (d > bd) { bd = d; best = q; } } for (const c of best.cards) c.tag = 'petalOn'; this.petalCard = card(1, CELL.petal, CELL.petalBack, best.F.P, best.F.X, best.F.Y, white, white, 'petal'); }
    stalk(1, [[12, 0.9, -0.1], [11, 1.4, 3.6]], 0.6, CELL.stem, green);
    leafAt(1, [11, 1.4, 3.6], [0.3, 0.14, 1], 8, 4.8, -0.1, CELL.leafGrey, CELL.leafBack, greyT);
    leafAt(1, [11, 1.4, 3.6], [0.95, 0.12, 0.35], 6.5, 4, 0.15, CELL.leafGrey, CELL.leafBack, greyT);
    leafAt(1, [11, 1.4, 3.6], [-0.6, 0.15, 0.85], 6.5, 4, -0.2, CELL.leafGrey, CELL.leafBack, greyT);
    stalk(1, [[2, 1.4, 0.4], [1, 2.0, -3.4]], 0.55, CELL.stem, green);
    leafAt(1, [1, 2.0, -3.4], [-0.15, 0.3, -1], 8.5, 5, 0.1, CELL.leafGrey, CELL.leafBack, greyT);
    leafAt(1, [-6, 3.3, 1.2], [0.15, 0.25, 1], 6.5, 4, -0.2, CELL.leafGrey, CELL.leafBack, greyT);
    stalk(1, [[6, 1.1, 0.2], [4.5, 1.8, 3.8], [3.2, 2.6, 5.6]], 0.5, CELL.stem, green);
    roundAt(1, [2.8, 3.6, 6.2], [-0.2, 0.75, 0.5], 3.0, CELL.budGreen, white);
    stalk(1, [[-1, 1.6, 0.6], [-2.5, 2.6, -2.6]], 0.5, CELL.stem, green);
    roundAt(1, [-3, 3.6, -3.4], [-0.3, 0.8, -0.4], 2.6, CELL.budGreen, white);
    // the forget-me-nots: a fine stalk across the front, a spray of florets at its end, the buds curled at its tip
    stalk(1, [[8, 0.6, 6], [1, 0.7, 8], [-6, 1.1, 9.5], [-12, 1.8, 10], [-16, 2.4, 9]], 0.4, CELL.stem, green);
    leafAt(1, [3, 0.7, 7.4], [0.3, 0.1, 1], 5.5, 2.6, 0, CELL.smallLeaf, CELL.leafBack, white);
    leafAt(1, [-4, 1.0, 9.2], [-0.2, 0.15, 1], 5, 2.4, 0, CELL.smallLeaf, CELL.leafBack, white);
    for (const [x, y, z, s] of [[-8, 2.0, 10.6, 2.6], [-10.5, 2.4, 8.8, 2.5], [-12.5, 2.8, 11.2, 2.4], [-14.5, 3.1, 9.6, 2.3], [-6, 1.8, 8.4, 2.2], [-16.6, 3.4, 10.6, 2.0]]) roundAt(1, [x, y, z], [-0.15, 1, 0.35], s, CELL.floret, white, true);
    roundAt(1, [-18.2, 3.2, 8.4], [-0.6, 0.6, -0.2], 2.6, CELL.fmnBuds, white, true);
    this.cards = cards;
    this.roseTop = H.clone().addScaledVector(A, 5.4 * CM);

    // where each lies on the floor (u, out, which way along it) and where it comes out under the frame (u)
    const restH = 0.004;
    // (lead: which end comes out first, +x or -x: the rose sprig its curling end, the white rose its head)
    this.sprigs = [
      { u: -0.44, out: 0.56, a: 0.42, from: -0.15, k0: 0.36, t0: T.d1, tOut: T.d1Out, tLand: T.d1Land, roll: 1.0, lead: 1 },
      { u: 0.08, out: 0.66, a: -0.2, from: 0.0, k0: 0.4, t0: T.d2, tOut: T.d2Out, tLand: T.d2Land, roll: 0.85, lead: -1 },
    ].map(s => {
      s.rest = W(s.u, s.out, restH); s.restQ = qYaw(s.a);
      // on his table as he painted it, lying along its front edge, its face to you (his table is seen from above)
      s.inQ = qYaw(0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.05));
      s.tipQ = s.inQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.55));
      s.drop = L.rail - L.y - 0.035;
      s.p = new THREE.Vector3(); s.q = new THREE.Quaternion(); s.M = new THREE.Matrix4(); s.k = 1; s.kv = new THREE.Vector3(1, 1, 1); s.still = false; s.e = { vis: null, x: NaN, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 0, k: 0 };
      return s;
    });

    // ---------------------------------------------------------- the butterflies
    this.tort = flyCards(C, 'tort'); this.blue = flyCards(C, 'blue'); this.petalE = { x: NaN, on: null };
    // the landed sprigs, to fly between
    this.place(L, this.sprigs[0], 99); this.place(L, this.sprigs[1], 99);
    const toWorld = (s, p) => p.clone().applyMatrix4(s.M);
    this.restM1 = this.sprigs[1].M.clone();
    { const rh = toWorld(this.sprigs[1], this.rose.H); this.petalLand = new THREE.Vector3(rh.x + L.nx * 0.24 + L.tx * 0.1, L.y + 0.007, rh.z + L.nz * 0.24 + L.tz * 0.1); }
    this.bluePerchW = toWorld(this.sprigs[0], this.bluePerch.p);
    this.roseTopW = toWorld(this.sprigs[1], this.roseTop);
    const rt = this.roseTopW, bp = this.bluePerchW;
    const lo = L.local(rt.x, rt.z), lb = L.local(bp.x, bp.z), hr = rt.y - L.y, hb = bp.y - L.y;
    const sideU = -(L.hw + L.fw);
    this.tortHome = W(sideU - 0.08, -L.wall - 0.05, (L.cy - L.y) - 0.02); this.tortHomeVia = W(sideU - 0.35, 0.05, 0.7);      // (home low and wide, then up along the wall)
    this.blueHome = W(-0.19, -L.wall - 0.04, L.rail - L.y - 0.1);
    const ch = L.cy - L.y - 0.02;
    this.danceC0 = W(-0.06, 1.76, 0.86); this.danceC1 = W(-0.1, 1.66, 0.96);      // well out, against the plain wall below the picture
    // its way out and down, looking; trying the rose; off to the blue one (the dance takes over from about 4.3 s)
    this.tortWay = track([
      [T.tOut, this.tortHome.clone(), true],
      [T.tOut + 0.28, W(sideU - 0.16, 0.08, ch + 0.02)],
      [T.tOut + 0.62, W(sideU - 0.3, 0.12, ch - 0.42)],
      [T.tOut + 0.98, W(-0.66, 0.52, 0.85)],
      [T.tOut + 1.32, W(-0.42, 1.05, 0.7)],
      [T.tOut + 1.62, W(lo.u + 0.2, lo.out + 0.16, 0.45)],
      [T.tTry - 0.15, W(lo.u + 0.06, lo.out + 0.05, hr + 0.15)],
      [T.tTry, W(lo.u, lo.out, hr + 0.06), true],
      [T.tLift, W(lo.u - 0.1, lo.out + 0.1, hr + 0.25)],
      [T.tLift + 0.3, W(lo.u - 0.12, 1.25, 0.58)],
      [T.dance, this.danceC0.clone()],
      [T.danceEnd, this.danceC1.clone()],
      // (down and wide to the right, well out, before it comes in low to the rose)
      [T.danceEnd + 0.3, W(0.42, 1.76, 0.6)],
      [T.danceEnd + 0.55, W(0.66, 1.42, 0.34)],
      [T.tLand - 0.3, W(lo.u + 0.3, lo.out + 0.22, hr + 0.16)],
      [T.tLand - 0.1, W(lo.u + 0.04, lo.out + 0.02, hr + 0.07)],
      [T.tLand, rt.clone(), true],
    ]);
    this.blueWay = track([
      [T.bOff, bp.clone(), true],
      [T.bOff + 0.38, W(lb.u + 0.22, lb.out + 0.78, hb + 0.5)],
      [T.dance, this.danceC0.clone()],
      [T.danceEnd, this.danceC1.clone()],
      [T.danceEnd + 0.3, W(-0.4, 1.64, 0.54)],
      [T.danceEnd + 0.55, W(-0.75, 1.36, 0.34)],
      [T.danceEnd + 0.8, W(lb.u - 0.26, lb.out + 0.2, hb + 0.18)],
      [T.bLand - 0.12, W(lb.u, lb.out + 0.01, hb + 0.06)],
      [T.bLand, bp.clone(), true],
    ]);
    // and a short dance again, now and then, while you keep looking: from where they are, up, round and down
    this.againC0 = W((lo.u + lb.u) / 2, (lo.out + lb.out) / 2 + 0.3, 0.3); this.againC1 = W((lo.u + lb.u) / 2 - 0.04, (lo.out + lb.out) / 2 + 0.45, 0.8);
    // (the ways, as functions of time, for their velocities: made once here, so nothing is made while it plays)
    this._ag0 = { t0: 0, t1: 0, w: 0 }; this._ag1 = { t0: 0, t1: 0, w: 0 }; this._ag2 = { t0: 0, t1: 0, w: 0 };
    const way = (track, sd) => (tt, o) => { track.at(tt, o); const w = this.weightIn(tt, T.dance, T.danceEnd); if (w > 0) { this.danceAt(L, tt, T.dance, T.danceEnd, this.danceC0, this.danceC1, sd, tmpW, 1.35); o.lerp(tmpW, w); } return o; };
    const again = (home, sd) => (tt, o) => { const a = this.againAt(tt, this._ag2); o.copy(home); if (a) { this.danceAt(L, tt, a.t0, a.t1, this.againC0, this.againC1, sd, tmpW, 1.2); o.lerp(tmpW, a.w); } return o; };
    this.fTort = way(this.tortWay, 0); this.fBlue = way(this.blueWay, 1); this.fTortWay = (tt, o) => this.tortWay.at(tt, o);
    this.fTortAgain = again(this.roseTopW, 0); this.fBlueAgain = again(this.bluePerchW, 1);
    this.tortQ = new THREE.Quaternion(); this.blueQ = new THREE.Quaternion(); this.tp = new THREE.Vector3(); this.bpos = new THREE.Vector3(); this.tv = new THREE.Vector3(); this.bv = new THREE.Vector3();
    // how each sits when it has alighted: the blue one along its leaf, the tortoiseshell on the rose, across your view
    { const s = this.sprigs[0], f = this.bluePerch.f.clone().transformDirection(s.M), n = this.bluePerch.n.clone().transformDirection(s.M), r = new THREE.Vector3().crossVectors(n, f).normalize(); f.crossVectors(r, n).normalize(); this.blueRestQ = new THREE.Quaternion().setFromRotationMatrix(tmpM.makeBasis(r, n, f)); this.blueLocalQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(this.bluePerch.n, this.bluePerch.f).normalize(), this.bluePerch.n, new THREE.Vector3().crossVectors(new THREE.Vector3().crossVectors(this.bluePerch.n, this.bluePerch.f).normalize(), this.bluePerch.n))); }
    { const up = new THREE.Vector3(0, 1, 0).lerp(ROSE_UP.clone().transformDirection(this.sprigs[1].M), 0.35).normalize(), f = new THREE.Vector3(-L.tx, 0, -L.tz).addScaledVector(new THREE.Vector3(L.nx, 0, L.nz), 0.35).normalize(), r = new THREE.Vector3().crossVectors(up, f).normalize(); f.crossVectors(r, up).normalize(); this.tortRestQ = new THREE.Quaternion().setFromRotationMatrix(tmpM.makeBasis(r, up, f)); }
    this.retFrom = null;
  },

  // A sprig's pose at show-time t: in the wall, out from under the frame head first, off, falling and turning, and on
  // the floor with a bounce. Sets s.p, s.q, s.M; returns how hard it has just landed (for the butterflies to feel).
  place(L, s, t) {
    const calm = L.calm, edgeOut = 0.07, v0 = s.drop - (L.cy - L.y);
    if (t < s.tOut) {
      // the size he painted it, lying on his table: pushed forward over its front edge at the foot of the picture (out
      // through the frame), slowly and then faster, and over
      const x = clamp01((t - s.t0) / (s.tOut - s.t0)), e = ease.in(x);
      L.at(s.from, v0, -0.05 + e * (edgeOut + 0.05), s.p); s.k = s.k0;
      // (tipping as soon as it is clear of the frame)
      s.q.copy(s.inQ).slerp(s.tipQ, ease.in(ramp(x, 0.55, 1)));
    } else if (t < s.tLand) {
      // off, and falling with its weight, out to where it will lie, coming into our size as it falls, turning over once
      const x = (t - s.tOut) / (s.tLand - s.tOut), start = L.at(s.from, v0, edgeOut, _st);
      const hx = x * (1.3 - 0.3 * x); s.p.x = start.x + (s.rest.x - start.x) * hx; s.p.z = start.z + (s.rest.z - start.z) * hx;
      s.p.y = start.y + (s.rest.y - start.y) * x * x;
      s.k = s.k0 + (1 - s.k0) * ease.smooth(clamp01(x * 1.15));
      s.q.copy(s.tipQ).slerp(s.restQ, ease.inOut(x)).multiply(_sq.setFromAxisAngle(_ax.set(1, 0, 0), Math.sin(PI * x) * s.roll * (calm ? 0.5 : 1)));
    } else {
      // down: a bounce, a rock, and still
      const x = t - s.tLand; s.k = 1;
      s.p.copy(s.rest); s.p.y += Math.exp(-x * 7) * Math.abs(Math.sin(x * 17)) * 0.035;
      s.q.copy(s.restQ).multiply(_sq.setFromAxisAngle(_ax.set(1, 0, 0), Math.exp(-x * 5) * Math.sin(x * 13) * 0.06 * (calm ? 0.5 : 1)));
    }
    s.M.compose(s.p, s.q, s.kv.setScalar(s.k));
    return t >= s.tLand ? Math.exp(-(t - s.tLand) * 6) : 0;
  },

  start(L) { this.shadowSet = false; for (const sp of this.sprigs) sp.e.x = NaN; this.petalE.x = NaN; this.told = false; this.heard = [false, false, false]; this.lastBeat = 0; },
  back(L) {
    // where everything is as the look ends: they go home from there
    const t = L.t;
    this.retFrom = { t, sp: this.sprigs.map(s => { this.place(L, s, t); return { p: s.p.clone(), q: s.q.clone() }; }) };
  },
  end(L) { this.shadowSet = false; for (const sp of this.sprigs) sp.e.x = NaN; this.petalE.x = NaN; const C = this.C; for (let i = 0; i < C.count; i++) C.hide(i); C.flush(); this.shadow.count = 0; this.light.set(0, 0); this.retFrom = null; this.retTort = null; this.retBlue = null; },
  reset(L) { this.end(L); },
  hide(L, S) { S.loose = L.t; },

  // The knocked-off petal at x (0 still on the rose, 1 lying on the floor), into the card: lifted away, sailing down
  // turning, and laid flat.
  petalAt(L, c, M, x, sink = 0) {
    const calm = L.calm, p0 = _c1.copy(c.P).applyMatrix4(M), land = this.petalLand;
    const P1 = _c2.lerpVectors(p0, land, ease.out(x)); P1.y = p0.y + (land.y - sink - p0.y) * ease.in(x) + Math.sin(PI * x) * 0.05 + Math.sin(x * 14) * 0.012 * (1 - x);
    const X1 = _c3.copy(c.X).transformDirection(M).multiplyScalar(c.X.length() * 0.9), Y1 = _c4.copy(c.Y).transformDirection(M).multiplyScalar(c.Y.length() * 0.9);
    _st.crossVectors(X1, Y1).normalize();
    tmpQ.setFromUnitVectors(_st, _ax.set(0, 1, 0)); _sq.identity().slerp(tmpQ, ease.inOut(x)).premultiply(tmpQ.setFromAxisAngle(_ax, x * (calm ? 1.2 : 2.6)));
    X1.applyQuaternion(_sq); Y1.applyQuaternion(_sq);
    this.C.set(c.i, P1, X1, Y1);
  },

  update(L, dt) {
    const C = this.C, ph = L.phase, calm = L.calm, showing = ph === 'wake' || ph === 'play';
    const back = ph === 'return' && this.retFrom, s = back ? ease.inOut(L.ret) : 0;
    const t = back ? this.retFrom.t : L.t;
    const loose = this.loose != null && Math.abs(this.loose - L.t) < 0.6;
    const v = L.quiet ? null : L.voice();
    // ---- the light on his table
    this.light.set(0, back ? (1 - s) : ease.smooth(ramp(L.t, 0.2, 2.2)));
    // ---- the sprigs
    let thump = 0;
    const tEnd = back ? Math.min(this.retFrom.t, T.petalDown + 0.05) : 0, ts = back ? tEnd + (this.sprigs[0].t0 - 0.02 - tEnd) * ease.inOut(L.ret) : t;
    for (let j = 0; j < this.sprigs.length; j++) {
      const sp = this.sprigs[j], h = this.place(L, sp, ts); if (j === 0 && !back) thump = h;
      // (still since the last frame, and seen as it was: its cards need not be set again)
      const vis = ts >= sp.t0, e = sp.e;
      sp.still = vis === e.vis && sp.p.x === e.x && sp.p.y === e.y && sp.p.z === e.z && sp.q.x === e.qx && sp.q.y === e.qy && sp.q.z === e.qz && sp.q.w === e.qw && sp.k === e.k;
      e.vis = vis; e.x = sp.p.x; e.y = sp.p.y; e.z = sp.p.z; e.qx = sp.q.x; e.qy = sp.q.y; e.qz = sp.q.z; e.qw = sp.q.w; e.k = sp.k;
      if (!back && t >= sp.tLand && t < sp.tLand + 0.4 && !this.heard[j]) { this.heard[j] = true; if (v) { noise(v, 0, { d: 0.24, vol: calm ? 0.012 : 0.02, bp: 2600, q: 0.8, attack: 0.004 }); noise(v, 0.04, { d: 0.14, vol: calm ? 0.006 : 0.01, lp: 700 }); } }
    }
    if (!back && t >= T.petalDown && t < T.petalDown + 0.4 && !this.heard[2]) { this.heard[2] = true; if (v) noise(v, 0, { d: 0.09, vol: 0.006, bp: 3800, q: 1.2, attack: 0.003 }); }
    const shown = ts >= this.sprigs[0].t0, cards = this.cards, pe = this.petalE, px = clamp01((ts - T.petal) / (T.petalDown - T.petal)), pOn = ts >= T.petal;
    const petalStill = this.sprigs[1].still && pe.x === px && pe.on === pOn; pe.x = px; pe.on = pOn;
    for (let ci = 0, all = !(petalStill && this.sprigs[0].still && this.sprigs[1].still) ? cards.length : 0; ci < all; ci++) {
      const c = cards[ci], sp = this.sprigs[c.sprig];
      if (c.tag === 'petal' || c.tag === 'petalOn') { if (petalStill) continue; } else if (sp.still) continue;
      if (!shown || ts < sp.t0) { C.hide(c.i); continue; }
      if (c.tag === 'petal') { if (!pOn) C.hide(c.i); else this.petalAt(L, c, sp.M, px); continue; }
      if (c.tag === 'petalOn' && pOn) { C.hide(c.i); continue; }
      C.set(c.i, _c1.copy(c.P).applyMatrix4(sp.M), _c2.copy(c.X).applyQuaternion(sp.q).multiplyScalar(sp.k), _c3.copy(c.Y).applyQuaternion(sp.q).multiplyScalar(sp.k));
    }
    // ---- the butterflies
    const tortOn = !loose && t >= T.tOut;
    this.flyTort(L, t, back, s, tortOn);
    this.flyBlue(L, t, back, s, thump, loose);
    C.flush();
    // the wings heard in the dance: a soft brush of air on each beat, very quiet
    if (v && showing) { const k = Math.floor(t * 5.6); if (k !== this.lastBeat) { this.lastBeat = k; const ag = this.againAt(t, this._ag1), w = this.weightIn(t, T.dance, T.danceEnd) + (ag ? ag.w : 0); if (w > 0.3) noise(v, 0, { d: 0.07, vol: (calm ? 0.0025 : 0.004) * w, bp: 900, q: 0.7, attack: 0.01 }); } }
    // ---- shadows: under each sprig, and under a butterfly near the floor
    const sh = this.shadow, fade = back ? 1 - s : 1; let n = 0;
    if (shown) {
      for (const sp of this.sprigs) {
        if (t < sp.tOut) continue;
        if (sp.still && !back && this.shadowSet) { n += 2; continue; }
        const h = Math.max(0, sp.p.y - L.y), k = clamp01(1 - h / 0.9) * fade;
        for (let e = -0.12; e < 0.2; e += 0.24) { _c1.set(e, 0, 0).applyQuaternion(sp.q).add(sp.p); sh.set(n++, _c1.x, _c1.z, 0.11 + h * 0.06, 0.32 * k); }
      }
      if (tortOn) { const h = this.tp.y - L.y; if (h < 0.5) sh.set(n++, this.tp.x, this.tp.z, 0.04 + h * 0.1, 0.3 * (1 - h / 0.5) * fade); }
      { const h = this.bpos.y - L.y; if (h < 0.5) sh.set(n++, this.bpos.x, this.bpos.z, 0.03 + h * 0.08, 0.3 * (1 - h / 0.5) * fade); }
    }
    sh.count = n; this.shadowSet = shown;
    if (showing && !this.told && !L.quiet && !loose && t > T.dance + 0.3) { this.told = true; L.k.say('Two butterflies dance.', 3); }
    if (v && (this.placeN = ((this.placeN || 0) + 1) % 8) === 1) v.place(this.danceC0.x, this.danceC0.z, 12);      // (a few times a second is enough)
  },

  // The dance at show-time t, for the one that goes round on side `sd` (0 or 1): round a line from c0 to c1 over
  // [t0, t1], both always opposite, a little apart in height by turns.
  danceAt(L, t, t0, t1, c0, c1, sd, out, turns) {
    const x = clamp01((t - t0) / (t1 - t0)), rise = ease.inOut(x), ph = (t - t0) * turns * TAU * (L.calm ? 0.5 : 1) + sd * PI;
    const r = 0.13 + 0.03 * Math.sin(x * PI) + 0.012 * Math.sin(ph * 1.7);
    out.lerpVectors(c0, c1, rise);
    out.x += (L.tx * Math.cos(ph) + L.nx * Math.sin(ph)) * r; out.z += (L.tz * Math.cos(ph) + L.nz * Math.sin(ph)) * r;
    out.y += 0.03 * Math.sin(ph * 2 + sd);
    return out;
  },

  // Its body's turn from its going: heading along it, nose up when it climbs, banked into its turn.
  aim(q, v, flat = 0) {
    const h = Math.hypot(v.x, v.z), yaw = Math.atan2(v.x, v.z), pitch = -Math.atan2(v.y, Math.max(0.05, h)) * 0.5 * (1 - flat);
    return q.setFromEuler(tmpE.set(pitch, yaw, 0, 'YXZ'));
  },

  flyTort(L, t, back, s, on) {
    const C = this.C, i = this.tort, p = this.tp, v = this.tv, q = this.tortQ, span = SPAN.tort;
    if (!on) { hideFly(C, i); return; }
    let open = 1.5, feel = t * 2.1;
    const fr = L.calm ? 4.2 : 5.6;
    const danceW = this.weightIn(t, T.dance, T.danceEnd), again = this.againAt(t);
    if (t < T.tTry - 0.15 || (t > T.tLift && t < T.tLand - 0.1)) {
      this.tortWay.at(t, p);
      if (danceW > 0) { this.danceAt(L, t, T.dance, T.danceEnd, this.danceC0, this.danceC1, 0, tmpV, 1.35); p.lerp(tmpV, danceW); }
      // the lilt of its flight: it rises a little on each downstroke and sinks between; bursts of beats, short glides
      const glide = t < T.dance && Math.sin(t * 5.1) > 0.55 ? 1 : 0;
      const ph = t * fr; open = glide ? 0.12 + 0.08 * Math.sin(t * 3) : beat(ph);
      p.y += (glide ? -0.01 : 0.012 * Math.cos(ph * TAU)) + 0.015 * Math.sin(t * 2.3);
      p.x += 0.012 * Math.sin(t * 7.1) * L.tx; p.z += 0.012 * Math.sin(t * 7.1) * L.tz;
      this.vel(t, v, this.fTort);
      this.aim(q, v);
    } else if (t < T.tLift) {
      // trying the rose: hovering over it, its feet nearly down, beating fast; then up and off
      this.tortWay.at(t, p); open = beat(t * fr * 1.25, -0.2, 1.25); p.y += 0.006 * Math.sin(t * 31);
      this.vel(t, v, this.fTortWay); v.y *= 0.3; if (Math.hypot(v.x, v.z) < 0.05) v.set(-L.tx, 0, -L.tz);
      this.aim(q, v, 1);
    } else if (t < T.tLand) {
      // coming in to land: flaring, wings up and slowing
      this.tortWay.at(t, p); const x = ramp(t, T.tLand - 0.1, T.tLand); open = beat(t * fr * 1.2, -0.1, 1.4) * (1 - x) + 1.5 * x;
      this.vel(t, v, this.fTortWay); v.y = 0; if (v.lengthSq() < 1e-4) v.set(-L.tx, 0, -L.tz);
      this.aim(q, v, 1).slerp(this.tortRestQ, ease.smooth(x * 0.6 + 0.4));
    } else {
      // alighted: wings shut a moment; then open, flat, to bask; now and then closed and opened again
      p.copy(this.roseTopW); q.copy(this.tortRestQ);
      const k = t - T.tLand;
      if (t < T.tOpen) open = 1.5 - 0.06 * Math.sin(k * 9) * Math.exp(-k * 6);
      else { const x = t - T.tOpen; open = 1.5 - 1.42 * ease.inOut(clamp01(x / 0.55)); const cyc = (x - 3.2) % 4.6; if (x > 3.2 && cyc < 1.6) open += 0.9 * Math.sin(PI * cyc / 1.6) ** 2; open += 0.03 * Math.sin(x * 1.7); }
      if (again) { this.danceAt(L, t, again.t0, again.t1, this.againC0, this.againC1, 0, tmpV, 1.2); const w = again.w; p.lerp(tmpV, w); if (w > 0.05) { open = open * (1 - w) + beat(t * fr) * w; this.vel(t, v, this.fTortAgain); if (w > 0.5) this.aim(q, v); } }
    }
    if (back) {
      // home: away to the left, low, and up along the wall round the frame's left side, into the dark it was resting in
      const F = this.retTort || (this.retTort = { p: p.clone(), q: q.clone() });
      const a = 1 - s, mid = tmpW.copy(this.tortHomeVia);
      p.set(a * a * F.p.x + 2 * a * s * mid.x + s * s * this.tortHome.x, a * a * F.p.y + 2 * a * s * mid.y + s * s * this.tortHome.y, a * a * F.p.z + 2 * a * s * mid.z + s * s * this.tortHome.z);
      v.set(2 * a * (mid.x - F.p.x) + 2 * s * (this.tortHome.x - mid.x), 2 * a * (mid.y - F.p.y) + 2 * s * (this.tortHome.y - mid.y), 2 * a * (mid.z - F.p.z) + 2 * s * (this.tortHome.z - mid.z));
      this.aim(q, v); open = beat(L.r * fr);
    } else this.retTort = null;
    poseFly(C, i, p, q, open, span, feel);
  },

  flyBlue(L, t, back, s, thump, loose = false) {
    const C = this.C, i = this.blue, p = this.bpos, v = this.bv, q = this.blueQ, span = SPAN.blue;
    const sp = this.sprigs[0];
    if (t < sp.t0) { hideFly(C, i); return; }
    let open = 1.52, k = 1;
    const fr = L.calm ? 4.8 : 6.4, again = this.againAt(t);
    if (t < T.bOff) {
      // holding on to its sprig, all the way down; a flick of its wings as it lands; then, a little before it rises, its blue
      p.copy(this.bluePerch.p).applyMatrix4(sp.M); q.copy(sp.q).multiply(this.blueLocalQ); k = sp.k;
      open = 1.52 - 0.9 * thump * Math.abs(Math.sin((t - sp.tLand) * 22));
      if (t > T.bFlash) { const x = t - T.bFlash; open = 1.52 - 1.3 * Math.sin(PI * clamp01(x / 0.5)) ** 2 - (x > 0.62 ? 0.7 * Math.sin(PI * clamp01((x - 0.62) / 0.3)) ** 2 : 0); }
    } else if (loose) {
      // (the tortoiseshell is out in the rooms: with nobody to dance with, it keeps to its sprig and shows its blue now and then)
      p.copy(this.bluePerchW); q.copy(this.blueRestQ);
      const cyc = (t - T.bOff) % 5.3; open = 1.52 - (cyc < 1.3 ? 1.1 * Math.sin(PI * cyc / 1.3) ** 2 : 0);
    } else if (t < T.bLand) {
      this.blueWay.at(t, p); const danceW = this.weightIn(t, T.dance, T.danceEnd);
      if (danceW > 0) { this.danceAt(L, t, T.dance, T.danceEnd, this.danceC0, this.danceC1, 1, tmpV, 1.35); p.lerp(tmpV, danceW); }
      const ph = t * fr; open = beat(ph, -0.3, 1.4); p.y += 0.01 * Math.cos(ph * TAU);
      this.vel(t, v, this.fBlue);
      this.aim(q, v);
      const x = ramp(t, T.bLand - 0.12, T.bLand); if (x > 0) { q.slerp(this.blueRestQ, x); open = open * (1 - x) + 1.52 * x; }
    } else {
      p.copy(this.bluePerchW); q.copy(this.blueRestQ);
      const x = t - T.bLand, cyc = (x + 1.2) % 5.3; open = 1.52 - 0.05 * Math.exp(-x * 5) * Math.sin(x * 20);
      if (x > 1.5 && cyc < 1.3) open -= 1.1 * Math.sin(PI * cyc / 1.3) ** 2;      // (and shows its blue, now and then)
      if (again) { this.danceAt(L, t, again.t0, again.t1, this.againC0, this.againC1, 1, tmpV, 1.2); const w = again.w; p.lerp(tmpV, w); if (w > 0.05) { open = open * (1 - w) + beat(t * fr, -0.3, 1.4) * w; this.vel(t, v, this.fBlueAgain); if (w > 0.5) this.aim(q, v); } }
    }
    if (back) {
      const F = this.retBlue || (this.retBlue = { p: p.clone(), q: q.clone() });
      const a = 1 - s, mid = tmpW.copy(F.p).lerp(this.blueHome, 0.5); mid.y = Math.max(F.p.y, this.blueHome.y) + 0.06; mid.addScaledVector(tmpV.set(L.nx, 0, L.nz), 0.2);
      p.set(a * a * F.p.x + 2 * a * s * mid.x + s * s * this.blueHome.x, a * a * F.p.y + 2 * a * s * mid.y + s * s * this.blueHome.y, a * a * F.p.z + 2 * a * s * mid.z + s * s * this.blueHome.z);
      v.set(2 * a * (mid.x - F.p.x) + 2 * s * (this.blueHome.x - mid.x), 2 * a * (mid.y - F.p.y) + 2 * s * (this.blueHome.y - mid.y), 2 * a * (mid.z - F.p.z) + 2 * s * (this.blueHome.z - mid.z));
      this.aim(q, v); open = beat(L.r * fr, -0.3, 1.4);
    } else this.retBlue = null;
    poseFly(C, i, p, q, open, span * k, t * 2.6 + 1);
  },

  // how far into a stretch [t0, t1] it is, eased in and out over a third of a second at each end
  weightIn(t, t0, t1) { return ease.smooth(ramp(t, t0 - 0.18, t0 + 0.18)) * (1 - ease.smooth(ramp(t, t1 - 0.2, t1 + 0.25))); },
  // the dance again, while you keep looking: { t0, t1, w } or null
  againAt(t, out = this._ag0) {
    if (t < T.again) return null;
    const k = Math.floor((t - T.again) / T.period), t0 = T.again + k * T.period + 0.4, t1 = t0 + 2.2;
    if (t > t1 + 0.6) return null;
    const w = ease.smooth(ramp(t, t0 - 0.4, t0 + 0.1)) * (1 - ease.smooth(ramp(t, t1 - 0.1, t1 + 0.55)));
    if (!(w > 0)) return null;
    out.t0 = t0; out.t1 = t1; out.w = w; return out;
  },
  vel(t, out, f) { const a = f(t - 0.03, _va); _st.copy(a); f(t + 0.03, out); return out.sub(_st).multiplyScalar(1 / 0.06); },
});
