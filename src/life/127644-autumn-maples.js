// Tosa Mitsuoki, Autumn Maples with Poem Slips (c. 1675), Gallery 109. The word: tied.
//
// A six-panel screen, one of a pair that the museum says was commissioned by or given to the Empress Tofukumon-in.
// An old maple, its trunk a grey wash of ink that goes by elbows and knuckles, patched with green lichen, in full leaf
// on a ground of gold: fans of red, with orange, gold and a yellow green among them. And tied all through its
// branches, long narrow slips of coloured paper, each with a poem written on it, hanging at every height on strings
// long and short, in long S-curves, here and there turned over so that a dark back shows as a band. The museum's note
// says what hour it is: the courtiers who wrote the poems and tied them there have gone home, and the slips "flutter
// in the gentle breeze" in the hours after. So the picture is two things in one air: the leaves, which are about to
// go, and the poems, which were tied on so that they would stay. That is the show.
//
// Look at it and a limb of the maple comes out from behind the screen's bottom rail, under the place where the trunk
// stands in the picture, drawn the way a brush would draw it, root to tip, thick and then thin, elbow by elbow, with
// its lichen; spurs, twigs and fans of leaves open right behind the brush, so the line is never bare. The slips come
// down from their strings one after another, each unrolling: white with a band of blue, cream, vermilion, sage, pale
// blue, orange, pink, their backs dark. Ours are blank: paper, its dyed bands and its dust of gold, and nothing
// written, because the poems on his are real ones in a real hand.
//
// Then the air comes, from the left, where the gallery's door stands open on the winter garden. Three light airs
// first, and at each the slips lift and sway and turn a little on their strings, and leaves let go, one at a time,
// and spin down to the floor: five, then seven, then five. It drops. Then the breath itself: it runs down the bough
// from the wall to the tip, and each slip as it comes to it is carried out on its string and wrung, its own way and in
// its own time, so that face and dark back show together all along the bough, no two alike; and seven leaves go
// streaming off. And as it dies, the beat: the faces come round to you, one slip after another along the bough as the
// air went, each keeping its own fold or twist and its curl, and hang so for a breath, while the last seven leaves come
// down straight. Thirty-one leaves in five phrases of five, seven,
// five, seven and seven: the measure of a court poem, kept by the leaves and not by any word of ours. All of it is
// over by eight seconds. Then it is still: the slips ease back to their own ways of hanging, the leaves lie on the
// floor and creep towards the corner when a light air comes, and every slip is still on its string. Look up: they are
// still on theirs.
//
// When you stop looking the air turns: the fallen leaves lift and go back in under the screen, the slips roll up to
// their strings, the leaves close and the bough draws back the way it was drawn. If the toy is near it all stays out
// a while: the slips swing aside from the toy as it drives under them, and the leaves on the floor scatter from it.
//
// No music: the picture's sound is leaves, paper and air, and those are all there is (a dry tick for each leaf that
// lands, so the five phrases can be heard as well as seen).
//
// How it is made: two draw calls. One mesh holds the bough (ribbons of ink that face you, as a brushed line does),
// the lichen, the strings, the slips (strips of paper bent along their length, laid again each frame, a face and a
// back) and every leaf (a flat card cut to a maple leaf, as flat as he painted them); one painted texture. The
// second is the soft shadows on the floor. About 1,150 triangles. Nothing is solid. Everything keeps under 0.8 m and
// low where it comes out into the room (the screen hangs low: its foot is under a metre up), so that from where you
// look and from the toy's eye on the floor it all lies below the screen, and the kit's guard has next to nothing to
// cut. With "Reduce motion and flashing" on (read as it runs), the slips swing half as far and are wrung and turned
// slowly, nothing flutters or shivers, the leaves come down at half the spin without tumbling, and the sounds are softer.
//
// What it does not do: nothing is written, drawn or scribbled on any slip, nobody comes out to tie or read them (the
// poets have gone home, which is the picture), no slip comes off its string in the show, and there is no koto, bell,
// flute or tune of any kind standing for Japan, because this is a Japanese court painter's own picture of his own
// court's pastime and needs nothing added to say where it is from; and no gold is laid on the gallery floor, because
// the gold is the screen's light and stays in it.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, rng } from '../paintlife.js';
import { score, hump } from './stagecraft.js';

const TAU = Math.PI * 2;
// The stage, in metres: u along the wall from the picture's middle (to your right), h up from the floor, out from the wall.
const N_MAIN = 44, N_FORK = 20;                   // the bough and its fork: ribbon pieces
const WIND = [0.866, 0.5];                        // the way the air goes: along the wall from the door, and out into the room
const U_ROOT = -0.8, FRONT = 2.7;                 // a breath's front: where it starts, and how fast it runs along (m/s)
const SWING = 0.95;                               // radians a slip is carried out by the whole breath
const ROWS = 10;                                  // a slip is laid in this many pieces along its length
const FLOOR = 0.012;                              // a leaf on the floor lies this far up
const HOME = [-0.7, 0.76, 0.03];                  // where it all goes back in: under the screen's rail, at the bough's root
const U_MAX = 1.93, O_MIN = 0.1, O_MAX = 1.62;    // the floor the leaves keep to (the corner is at 2.1)

// The air: three light airs, the breath, and its dying fall. n: the leaves that let go in it (5, 7, 5, 7, 7). The last
// leaf is down before eight seconds.
const BREATHS = [
  { t: 2.1, s: 0.36, d: 0.85, n: 5, gap: 0.11 },
  { t: 2.75, s: 0.5, d: 0.95, n: 7, gap: 0.1 },
  { t: 3.55, s: 0.3, d: 0.8, n: 5, gap: 0.11 },
  { t: 4.7, s: 1.0, d: 1.35, n: 7, gap: 0.1, big: true },
  { t: 5.85, s: -0.14, d: 1.0, n: 7, gap: 0.125, eddy: true },
];
const BIG = BREATHS[3];
const T_FACES = BIG.t + 1.2;                      // the beat: the faces come round, one after another along the bough (+ S.fl)
const AIR0 = 10.5, AIR = 6.5, AIR_D = 1.6;        // afterwards: a light air every so often
const env = x => (x <= 0 || x >= 1 ? 0 : x < 0.25 ? ease.smooth(x / 0.25) : 1 - ease.smooth((x - 0.25) / 0.75));
const env2 = x => (x <= 0 || x >= 1 ? 0 : x < 0.2 ? ease.smooth(x / 0.2) : x < 0.5 ? 1 : 1 - ease.smooth((x - 0.5) / 0.5));
const airS = n => 0.2 + 0.06 * ((n * 5) % 3);

// ------------------------------------------------------------------ his paint, in one texture --
// Eight slips (seven faces and the dark back all of them share), three maple leaves, the bough's ink, lichen, and a
// plain patch for the strings. Colour and cut-out are painted apart and put together, so no edge has a dark fringe.
// The slips carry what his carry under the writing (a dyed band, clouds and dust of gold) and no writing at all.
const AW = 1024, AH = 512;
export const CELLS = {
  slip: i => [(i * 64 + 4) / AW, 4 / AH, (i * 64 + 60) / AW, 444 / AH],
  back: [(7 * 64 + 4) / AW, 4 / AH, (7 * 64 + 60) / AW, 444 / AH],
  leaf: i => [(512 + i * 128 + 1) / AW, 1 / AH, (512 + i * 128 + 127) / AW, 127 / AH],
  ink: [516 / AW, 131 / AH, 1020 / AW, 189 / AH],
  solid: [524 / AW, 204 / AH, 564 / AW, 244 / AH],
  lichen: i => [(592 + i * 64 + 1) / AW, 193 / AH, (592 + i * 64 + 63) / AW, 255 / AH],
};
export const SLIP_FACES = 7, LOOSE_FACE = 0;      // (the face of the slip that gets out: white, with the band of blue)
const LOBES = [
  [[0, 1, 0.2], [34, 0.9, 0.2], [-34, 0.9, 0.2], [70, 0.7, 0.21], [-70, 0.7, 0.21], [112, 0.42, 0.24], [-112, 0.42, 0.24]],
  [[0, 1, 0.22], [40, 0.86, 0.22], [-40, 0.86, 0.22], [82, 0.6, 0.24], [-82, 0.6, 0.24]],
  [[-4, 1, 0.2], [30, 0.92, 0.2], [-38, 0.84, 0.21], [66, 0.72, 0.21], [-74, 0.64, 0.22], [108, 0.44, 0.24], [-114, 0.38, 0.24]],
];
let ATLAS = null;
export function mapleAtlas() {
  if (ATLAS) return ATLAS;
  const r = rng(1675), mk = () => { const c = document.createElement('canvas'); c.width = AW; c.height = AH; return c.getContext('2d', { willReadFrequently: true }); };
  const g = mk(), ga = mk();
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, AW, AH); ga.fillStyle = '#000'; ga.fillRect(0, 0, AW, AH);
  // ---- the slips
  const GOLD = '#d8a653', GOLD2 = '#c9963f';
  const dust = (x0, y0, y1, n, color, big = 1.5) => { g.fillStyle = color; for (let i = 0; i < n; i++) { g.globalAlpha = 0.45 + 0.5 * r(); const s = 0.5 + big * r() * r(); g.fillRect(x0 + 3 + r() * 58, y0 + r() * (y1 - y0), s, s); } g.globalAlpha = 1; };
  const cloud = (x0, y, h, color, a) => { g.fillStyle = color; for (let i = 0; i < 7; i++) { g.globalAlpha = a * (0.35 + 0.4 * r()); g.beginPath(); g.ellipse(x0 + 6 + r() * 52, y + (r() - 0.5) * h, 14 + r() * 20, h * (0.2 + 0.25 * r()), 0, 0, TAU); g.fill(); } g.globalAlpha = 1; };
  const waves = (x0, y0, y1, color, line) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(x0, y0);
    g.lineTo(x0 + 64, y0); for (let x = 64; x >= 0; x -= 4) g.lineTo(x0 + x, y1 + 5 * Math.sin(x * 0.2 + y1) + 2.5 * Math.sin(x * 0.47)); g.closePath(); g.fill();
    g.strokeStyle = line; g.lineWidth = 1.1; g.globalAlpha = 0.7;
    for (let k = 0; k < 4; k++) { const y = y0 + 6 + (y1 - y0 - 8) * k / 4; g.beginPath(); for (let x = 0; x <= 64; x += 3) { const yy = y + 2.6 * Math.sin(x * 0.24 + k * 1.7); if (x) g.lineTo(x0 + x, yy); else g.moveTo(x0 + x, yy); } g.stroke(); }
    g.globalAlpha = 1;
  };
  const edge = (x0, y0, y1, color) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, color + '00'); gr.addColorStop(1, color + 'ee'); g.fillStyle = gr; g.fillRect(x0, y0, 64, y1 - y0); };
  const slip = (i, paper, deco) => {
    const x0 = i * 64; g.fillStyle = paper; g.fillRect(x0, 0, 64, 448);
    g.save(); g.beginPath(); g.rect(x0, 0, 64, 448); g.clip();
    for (let k = 0; k < 26; k++) { g.globalAlpha = 0.05 + 0.05 * r(); g.fillStyle = r() < 0.5 ? '#5a4630' : '#fff6e6'; g.beginPath(); g.ellipse(x0 + r() * 64, r() * 448, 10 + r() * 22, 16 + r() * 50, 0, 0, TAU); g.fill(); }      // (old paper is never one flat colour)
    g.globalAlpha = 1; deco(x0); g.restore();
    // (old paper: a little darker along its edges)
    const gr = g.createLinearGradient(x0, 0, x0 + 64, 0); gr.addColorStop(0, 'rgba(70,50,30,0.16)'); gr.addColorStop(0.16, 'rgba(70,50,30,0)'); gr.addColorStop(0.84, 'rgba(70,50,30,0)'); gr.addColorStop(1, 'rgba(70,50,30,0.16)');
    g.fillStyle = gr; g.fillRect(x0, 0, 64, 448);
    ga.fillStyle = '#fff'; ga.fillRect(x0 + 1, 1, 62, 446);
  };
  slip(0, '#f0e3d0', x => { waves(x, 0, 62, '#8da3ac', '#e9eef0'); dust(x, 70, 430, 90, GOLD); edge(x, 396, 448, GOLD2); });                      // white, a band of blue water at its head
  slip(1, '#e9d6b2', x => { cloud(x, 90, 34, GOLD, 0.8); cloud(x, 250, 40, GOLD, 0.7); cloud(x, 390, 30, GOLD2, 0.8); dust(x, 0, 448, 120, GOLD2); });      // cream, with clouds of gold
  slip(2, '#bb3524', x => { cloud(x, 60, 30, '#d2553a', 0.7); dust(x, 0, 448, 150, '#e0b25e', 1.9); cloud(x, 330, 36, '#a82a1c', 0.6); edge(x, 410, 448, GOLD2); });      // vermilion, dusted with gold
  slip(3, '#8d9f78', x => { cloud(x, 140, 44, '#a3b38c', 0.7); dust(x, 0, 448, 110, GOLD); edge(x, 0, 30, '#6f8560'); edge(x, 404, 448, GOLD2); });      // sage
  slip(4, '#97abb2', x => { cloud(x, 110, 36, '#e6ecec', 0.55); cloud(x, 300, 40, '#dfe7e8', 0.5); dust(x, 0, 448, 70, '#f1f1ea'); edge(x, 400, 448, '#c9a45a'); });      // pale blue
  slip(5, '#d87438', x => { cloud(x, 200, 50, '#e58f4e', 0.7); dust(x, 0, 448, 130, '#ecc272', 1.8); edge(x, 408, 448, '#b8522a'); });      // orange
  slip(6, '#eed8cb', x => { waves(x, 0, 46, '#e3b3aa', '#f6e9e2'); cloud(x, 260, 40, '#e9c2b6', 0.6); dust(x, 50, 440, 100, GOLD); edge(x, 400, 448, GOLD2); });      // pink and white
  slip(7, '#625a52', x => { for (let i = 0; i < 46; i++) { g.globalAlpha = 0.22 + 0.2 * r(); g.fillStyle = r() < 0.5 ? '#766c62' : '#4a423b'; g.beginPath(); g.ellipse(x + r() * 64, r() * 448, 8 + r() * 16, 14 + r() * 40, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; dust(x, 0, 448, 70, '#a39a8d'); });      // every back: silver gone dark
  // ---- the leaves: white (the colour is each leaf's own), a darker rim for his fine outline, the veins
  LOBES.forEach((lobes, i) => {
    const x0 = 512 + i * 128, cx = x0 + 64, cy = 92, S = 84;
    const path = c => { c.beginPath(); for (const [deg, len, wid] of lobes) { const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx, Ln = len * S, w = wid * Ln * 1.5, mx = cx + dx * Ln * 0.42, my = cy + dy * Ln * 0.42, tx = cx + dx * Ln, ty = cy + dy * Ln; c.moveTo(cx, cy); c.quadraticCurveTo(mx + px * w, my + py * w, tx, ty); c.quadraticCurveTo(mx - px * w, my - py * w, cx, cy); } };
    g.fillStyle = '#8f8f8f'; g.fillRect(x0, 0, 128, 128);
    path(ga); ga.fillStyle = '#fff'; ga.fill(); ga.strokeStyle = '#fff'; ga.lineWidth = 3; ga.lineJoin = 'round'; ga.stroke();
    ga.lineWidth = 3; ga.lineCap = 'round'; ga.beginPath(); ga.moveTo(cx, cy); ga.quadraticCurveTo(cx + 3, cy + 16, cx - 2, cy + 30); ga.stroke();
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy - 20, 80); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f4f4f4'); gr.addColorStop(1, '#dedede');
    path(g); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(96,96,96,0.5)'; g.lineWidth = 1.3; g.lineCap = 'round';
    for (const [deg, len] of lobes) { const a = deg * Math.PI / 180; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * len * S * 0.86, cy - Math.cos(a) * len * S * 0.86); g.stroke(); }
    g.strokeStyle = '#9a9a9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 3, cy + 16, cx - 2, cy + 30); g.stroke();
  });
  // ---- the lichen: his dots of green, in clusters longer than they are wide
  for (let i = 0; i < 3; i++) {
    const x0 = 592 + i * 64; g.fillStyle = '#d2d2d2'; g.fillRect(x0, 192, 64, 64);
    for (let k = 0; k < 8 + i * 2; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 20, x = x0 + 32 + Math.cos(a) * d, y = 224 + Math.sin(a) * d * 0.62, s = 5 + r() * 5.5;
      ga.fillStyle = '#fff'; ga.beginPath(); ga.arc(x, y, s, 0, TAU); ga.fill();
      g.fillStyle = r() < 0.3 ? '#e9e9e9' : '#ffffff'; g.beginPath(); g.arc(x, y, s * 0.74, 0, TAU); g.fill(); }
  }
  // ---- a plain patch
  g.fillStyle = '#fff'; g.fillRect(512, 192, 64, 64); ga.fillStyle = '#fff'; ga.fillRect(513, 193, 62, 62);
  const a = g.getImageData(0, 0, AW, AH).data, b = ga.getImageData(0, 0, AW, AH).data, out = new Uint8Array(AW * AH * 4);
  for (let i = 0; i < AW * AH * 4; i += 4) { out[i] = a[i]; out[i + 1] = a[i + 1]; out[i + 2] = a[i + 2]; out[i + 3] = b[i]; }
  // ---- the ink of the bough: his grey wash, lighter in its middle, darker at its contour and where it pooled, dry and
  // pale in streaks; a brushed, uneven edge; and its first hand's breadth dragged dry, so that it never has a cut end
  const hash = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); };
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), sx), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), sx), sy); };
  const MID = [128, 121, 107], DARK = [72, 66, 58], LIGHT = [166, 158, 139];
  for (let y = 128; y < 192; y++) for (let x = 512; x < 1024; x++) {
    const v = (y - 159.5) / 30, av = Math.abs(v), along = (x - 512) / 512, e = 0.8 + 0.1 * Math.sin(x * 0.047 + (v > 0 ? 1 : 4)) + 0.07 * Math.sin(x * 0.131 + (v > 0 ? 2 : 0)) + 0.05 * (noise(x * 0.3, v > 0 ? 3 : 9) - 0.5);
    const pool = noise(x * 0.022, y * 0.09 + 5), dry = noise(x * 0.09, y * 0.9 + 11);
    const dk = clamp01(0.45 * av * av * av + 1.5 * Math.max(0, pool - 0.55) + (av > e - 0.2 ? 0.55 * clamp01((av - e + 0.2) / 0.12) : 0)), lt = clamp01(Math.max(0, dry - 0.58) * 2.2) * (1 - dk);
    const o = (y * AW + x) * 4; for (let j = 0; j < 3; j++) out[o + j] = Math.round(lerp(lerp(MID[j], DARK[j], dk), LIGHT[j], lt));
    let al = clamp01((e - av) * 9); if (along < 0.016) al *= noise(x * 0.3, y * 1.7 + 2) < along / 0.016 * 1.15 - 0.08 ? 1 : 0;
    out[o + 3] = Math.round(255 * al);
  }
  const t = new THREE.DataTexture(out, AW, AH, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return (ATLAS = t);
}
// The paint the texture goes on: lit by the room, and glowing a little in its own colours (the galleries are dark).
export function mapleMaterial(tex, glow = 0.44) {
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.93, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, side: THREE.DoubleSide, alphaTest: 0.5 });
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); };
  mat.customProgramCacheKey = () => 'mitsuoki-maple';
  return mat;
}
// A leaf's colours, at its stalk and at its tips: his reds, his orange and gold, and the yellow greens among them.
const FAMILIES = [['#c54225', '#d2552a'], ['#b63a22', '#c84a26'], ['#c84a26', '#dd7434'], ['#d96f35', '#e39a52'], ['#e08c44', '#ecc070'], ['#b7a455', '#d2bd6c'], ['#97984f', '#bdb062']];
export const LEAF_HUES = FAMILIES.slice(0, 5);

// ------------------------------------------------------------------ small vector work, in the stage's own metres --
const cross = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
const nrm = o => { const l = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; };
const _t = [0, 0, 0], _c = [0, 0, 0], _s = [0, 0, 0], _n = [0, 0, 0], _a = [0, 0, 0], _b = [0, 0, 0], _p = [0, 0, 0], _f = [0, 0, 0], _q = [0, 0, 0];
const hash1 = x => { const q = Math.sin(x * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q); };
const TWIG_W = new Float32Array([0.0058, 0.0046, 0.0034, 0.002]), SPUR_W = new Float32Array([0.0064, 0.0042, 0.0016]);      // a twig's half width, along it
// A point s (0..1) along a limb, from one of its arrays (rest, cur, side), into o.
const at = (B, s, o, arr) => { const x = clamp01(s) * B.n, i = Math.min(B.n - 1, Math.floor(x)), f = x - i, k = i * 3; o[0] = lerp(arr[k], arr[k + 3], f); o[1] = lerp(arr[k + 1], arr[k + 4], f); o[2] = lerp(arr[k + 2], arr[k + 5], f); return o; };
const wAt = (B, s) => { const x = clamp01(s) * B.n, i = Math.min(B.n - 1, Math.floor(x)); return lerp(B.w[i], B.w[i + 1], x - i); };
// When the brush reaches a place on the bough (seconds of show).
const G0 = 0.08, G1 = 1.55, grown = t => ease.smooth(ramp(t, G0, G1));      // (an even hand: no rush through the middle that the leaves could not keep up with)
const tAt = g => { let a = G0, b = G1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (grown(m) < g) a = m; else b = m; } return a; };

lifeFor(127644, {
  title: /^Autumn Maples with Poem Slips/,
  word: 'tied',
  stage: { out: 1.8, half: 2.1, cam: { dist: 3.1, height: 0.8, side: 0.22, fov: 58, lookU: 0.2, lookOut: 0.5, lookH: 0.93 } },
  wake: 2, ret: 2.6,
  linger: { near: 4.5, max: 30 },

  build(L) {
    const P = L.pal, col = (h, k = 0.18) => P.near(h, k), R = rng(127644);
    // Everything is built in the stage's own metres (u, h, out) and stood in the room by one matrix.
    const root = this.root = new THREE.Group(); root.matrixAutoUpdate = false;
    root.matrix.makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.cx, L.y, L.cz);
    const tex = mapleAtlas(), mat = mapleMaterial(tex);

    // ---- the bough's line. It comes out from behind the screen's bottom rail, under the place where the trunk stands
    // (its first hand's breadth is hidden by the frame, so it has no cut end), thick as a limb, and goes by elbows, as
    // his trunk does: straight a little way, a knuckle, and off at another angle. Sampled once, by its length; it
    // sways a little in the air, so it is stood again each frame. (u, h, out)
    const rail = L.rail - L.y;
    // (straight runs of uneven length, and at each knuckle it goes off at a new angle, up or down: never a wave)
    const MAIN = [[-0.7, rail + 0.045, -0.012], [-0.715, rail - 0.05, 0.05], [-0.65, 0.7, 0.18], [-0.52, 0.64, 0.31], [-0.4, 0.6, 0.45], [-0.27, 0.612, 0.55], [-0.1, 0.535, 0.62], [0.07, 0.528, 0.66], [0.2, 0.562, 0.7], [0.44, 0.474, 0.66], [0.63, 0.468, 0.6], [0.79, 0.496, 0.55], [0.98, 0.462, 0.49], [1.12, 0.5, 0.44], [1.26, 0.555, 0.38]];
    const FORK = [MAIN[4], [-0.3, 0.53, 0.64], [-0.17, 0.47, 0.78], [0.0, 0.463, 0.88], [0.13, 0.49, 0.93], [0.3, 0.43, 0.98], [0.46, 0.42, 1.0]];
    const line = (pts, n, widths, seed) => {
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      const len = cum[cum.length - 1], raw = new Float32Array((n + 1) * 3);
      for (let i = 0; i <= n; i++) { const d = i / n * len; let k = 1; while (k < pts.length - 1 && cum[k] < d) k++; const f = (d - cum[k - 1]) / (cum[k] - cum[k - 1]); for (let j = 0; j < 3; j++) raw[i * 3 + j] = lerp(pts[k - 1][j], pts[k][j], f); }
      const rest = new Float32Array(raw);
      // (the elbows keep their angle: only the step of the sampling is taken off them; and no stretch is quite straight)
      for (let i = 1; i < n; i++) for (let j = 0; j < 3; j++) rest[i * 3 + j] = 0.18 * raw[i * 3 - 3 + j] + 0.64 * raw[i * 3 + j] + 0.18 * raw[i * 3 + 3 + j];
      for (let i = 4; i < n - 1; i++) { rest[i * 3 + 1] += (hash1(i * 1.7 + seed) - 0.5) * 0.012; rest[i * 3 + 2] += (hash1(i * 2.9 + seed + 4) - 0.5) * 0.01; }
      // thick and thin: it tapers by stages, swells at each elbow, and its edge is never even
      const elbows = cum.slice(1, -1).map(c => c / len), w = new Float32Array(n + 1);
      for (let i = 0; i <= n; i++) {
        const s = i / n; let k = 1; while (k < widths.length - 1 && widths[k][0] < s) k++;
        const a = widths[k - 1], b = widths[k]; let knob = 0; for (const e of elbows) knob += Math.exp(-Math.pow((s - e) / 0.02, 2));
        w[i] = lerp(a[1], b[1], clamp01((s - a[0]) / (b[0] - a[0]))) * (0.9 + 0.45 * Math.min(1, knob)) * (0.8 + 0.4 * hash1(i * 0.77 + seed + 9));
      }
      return { n, rest, cur: new Float32Array(rest), side: new Float32Array((n + 1) * 3), w, len, sOf: k => cum[k] / len };
    };
    const main = this.main = line(MAIN, N_MAIN, [[0, 0.05], [0.1, 0.043], [0.24, 0.031], [0.5, 0.019], [0.8, 0.011], [1, 0.0055]], 3);
    const fork = this.fork = line(FORK, N_FORK, [[0, 0.019], [0.5, 0.0115], [1, 0.0048]], 17);
    this.limbs = [main, fork];
    const FORK_S = this.forkS = main.sOf(4), FORK_G = this.forkG = (1 - FORK_S) / 1.2;      // where the fork leaves the bough; and how fast the brush draws it
    const gOf = (br, s) => (br ? FORK_S + 0.02 + s * FORK_G : s);      // (the fork is drawn as the brush goes by it)

    // ---- the mesh: where each thing's corners are kept
    const pos = [], nor = [], colr = [], uvs = [], idx = [];
    const vert = (c, u, v) => { pos.push(0, 0, 0); nor.push(0, 1, 0); colr.push(c.r, c.g, c.b); uvs.push(u, v); return pos.length / 3 - 1; };
    // a strip of rows + 1 pairs; flip: wound the other way (a back)
    const strip = (rows, cell, colOf, flip = false, along = false) => {
      const v0 = pos.length / 3;
      for (let i = 0; i <= rows; i++) { const q = i / rows, c = colOf(q);
        if (along) { const u = lerp(cell[0], cell[2], q); vert(c, u, cell[1]); vert(c, u, cell[3]); }      // (the cell's length runs along the strip: the bough's ink)
        else { const v = lerp(cell[1], cell[3], q); vert(c, cell[0], v); vert(c, cell[2], v); } }
      for (let i = 0; i < rows; i++) { const a = v0 + i * 2, b = a + 1, c = a + 2, d = a + 3; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
      return v0;
    };
    const quad = (cell, c0, c1) => { const v0 = vert(c0, cell[0], cell[3]); vert(c0, cell[2], cell[3]); vert(c1, cell[2], cell[1]); vert(c1, cell[0], cell[1]); idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); return v0; };

    // the bough and its fork: his grey wash (the grey is in the texture), a little warmer and paler towards the tip
    const ink0 = new THREE.Color(0.9, 0.88, 0.84), ink1 = new THREE.Color(1, 0.98, 0.92);
    const inkCell = (a, b) => [lerp(CELLS.ink[0], CELLS.ink[2], a), CELLS.ink[1], lerp(CELLS.ink[0], CELLS.ink[2], b), CELLS.ink[3]];
    main.v0 = strip(N_MAIN, inkCell(0, 0.8), q => ink0.clone().lerp(ink1, q), false, true);
    fork.v0 = strip(N_FORK, inkCell(0.58, 0.98), q => ink0.clone().lerp(ink1, 0.4 + 0.6 * q), false, true);
    // bare spurs along it, each with its own elbow
    this.spurs = [[0, 0.105, -0.05, 0.035, 0.05], [0, 0.3, 0.06, 0.05, -0.03], [0, 0.49, -0.02, 0.045, 0.06], [0, 0.61, 0.05, 0.04, -0.04], [0, 0.83, 0.03, 0.04, 0.05], [1, 0.22, 0.05, 0.035, 0.04], [1, 0.55, -0.02, 0.04, 0.05]]
      .map(([br, s, du, dh, dout]) => ({ br, s, vec: [du, dh, dout], t0: tAt(gOf(br, s)), pts: new Float32Array(9), kink: (R() - 0.5) * 0.03, v0: strip(2, inkCell(0.84, 0.96), () => ink1, false, true) }));

    // ---- the sprays of leaves: a twig off the bough, and a flat fan of leaves at its end, as he lays them: fans, with
    // the ground showing between; red below, and orange, gold and a yellow green among it where the fan catches the light
    // (each: which limb, how far along, how many leaves, the fan's reach, how far the twig stands up, and forward)
    // (a fan stands up clear of the limb, or hangs under it, or sits on it; with the gold ground between one fan and the next)
    const TW = [[0, 0.16, 3, 0.04, 0.03, 0.03], [0, 0.25, 9, 0.08, 0.045, -0.06], [0, 0.37, 12, 0.095, -0.1, 0.08], [0, 0.45, 3, 0.04, 0.04, -0.03], [0, 0.53, 12, 0.095, 0.08, -0.14], [0, 0.65, 9, 0.08, -0.09, 0.07],
      [0, 0.72, 2, 0.035, 0.035, -0.03], [0, 0.8, 11, 0.09, 0.085, -0.12], [0, 0.9, 7, 0.07, -0.07, 0.06], [0, 1, 10, 0.085, 0.005, -0.02], [1, 0.18, 3, 0.04, 0.03, -0.03], [1, 0.42, 10, 0.085, -0.07, 0.04], [1, 0.72, 10, 0.085, -0.08, -0.03], [1, 1, 9, 0.08, 0.02, -0.03]];
    const fam = FAMILIES.map(h => [col(h[0], 0.2), col(h[1], 0.2)]);
    const pick = top => { const w = [1.3 - 0.9 * top, 0.9 - 0.7 * top, 0.9 - 0.3 * top, 0.75, 0.2 + 0.5 * top, 0.06 + 0.75 * top, 0.03 + 0.45 * top]; let sum = 0; for (const x of w) sum += x; let q = R() * sum; for (let i = 0; i < w.length; i++) if ((q -= w[i]) <= 0) return fam[i]; return fam[0]; };
    this.twigs = []; this.leaves = [];
    TW.forEach(([br, s, n, rad, up, fwd], k) => {
      const B = br ? fork : main, tip = s >= 1;
      const vec = [(R() - 0.4) * 0.06 + (tip ? 0.07 : 0) + (up > 0.07 ? 0.06 : 0), up + 0.012 * R(), fwd + 0.02 * (R() - 0.5)];      // (one that stands up leans on towards the tip)
      const base = at(B, s, [0, 0, 0], B.rest), tw = { br, s, vec, n, t0: tAt(gOf(br, s)), u: base[0] + vec[0], rest: [base[0] + vec[0], base[1] + vec[1], base[2] + vec[2]], c: [0, 0, 0], k, pts: new Float32Array(12), kink: (R() - 0.5) * 0.03, w: 0, w2: 0, on: 0 };
      tw.v0 = strip(3, inkCell(0.84, 0.98), () => ink1, false, true);
      this.twigs.push(tw);
      for (let i = 0; i < n; i++) {
        // (two tiers, the outer leaves lower; each leaf's tip points out from the twig's end)
        const a = (i / n) * TAU + R() * 0.5, q = Math.sqrt((i % 4 + R()) / 4), rr = rad * (0.26 + 0.74 * q), ex = 1.22, ez = 0.72;
        const off = [Math.cos(a) * rr * ex, 0.022 - rr * 0.32 + (R() - 0.5) * 0.02, Math.sin(a) * rr * ez];
        const n0 = nrm([0.3 * Math.cos(a) + (R() - 0.5) * 0.3, 0.74, 0.58 + (R() - 0.5) * 0.3]);
        const a0 = [Math.cos(a) * ex, -0.12, Math.sin(a) * ez], d = a0[0] * n0[0] + a0[1] * n0[1] + a0[2] * n0[2]; a0[0] -= n0[0] * d; a0[1] -= n0[1] * d; a0[2] -= n0[2] * d; nrm(a0);
        const hue = pick(clamp01(1.15 - q * 1.1 + 0.25 * (R() - 0.5))), size = 0.068 + 0.034 * R();
        const lf = { tw, off, n0, a0, size, ph: R() * TAU, t0: tw.t0 + 0.01 + 0.07 * R(), fall: null, rest: [tw.rest[0] + off[0], tw.rest[1] + off[1], tw.rest[2] + off[2]], i: this.leaves.length };
        lf.v0 = quad(CELLS.leaf(Math.floor(R() * 3)), hue[0], hue[1]);
        this.leaves.push(lf);
      }
    });

    // ---- the lichen: his green, in patches that sit on the limb's edges, thickest where the limb is
    const lich = ['#76a083', '#64906f', '#8aad8f'].map(h => new THREE.Color(h).multiplyScalar(0.88));      // (his own green, measured; not brightened)
    this.lichen = [];
    const clump = (br, s0, n) => { for (let i = 0; i < n; i++) { const B = br ? fork : main, s = clamp01(s0 + (R() - 0.5) * 0.05), c = lich[Math.floor(R() * 3)], side = (i + (br ? 1 : 0)) % 2 ? 1 : -1;
      this.lichen.push({ br, s, k: side * (0.5 + 0.5 * R()), size: Math.min(0.07, wAt(B, s) * (1.5 + 1.1 * R())) + 0.008, turn: R() * TAU, v0: quad(CELLS.lichen(Math.floor(R() * 3)), c, c.clone().multiplyScalar(1.1)) }); } };
    for (const [s0, n] of [[0.05, 3], [0.1, 4], [0.165, 3], [0.23, 4], [0.3, 3], [0.39, 3], [0.47, 2], [0.56, 2], [0.66, 2], [0.8, 1]]) clump(0, s0, n);
    for (const [s0, n] of [[0.1, 2], [0.32, 2], [0.6, 1]]) clump(1, s0, n);

    // ---- the slips: where each hangs (which limb, how far along), which paper, how long, how long its string, and the
    // way it hangs at rest: no two alike, as his are not. face: turned this far from square to you. fold: where along it
    // (0..1) it is turned over, so that its tail shows its dark back as a band; or twist: how much further its tail is
    // turned than its head. curl: its long S.
    const SL = [
      { br: 0, s: 0.135, cell: 6, len: 0.5, str: 0.03, face: 0.2, fold: 0.6, curl: 0.75 },
      { br: 0, s: 0.215, cell: LOOSE_FACE, len: 0.3, str: 0.22, face: -0.35, twist: 0.9, curl: -0.7, loose: true },      // the white one with the band of blue: the one that gets out
      { br: 0, s: 0.355, cell: 2, len: 0.44, str: 0.1, face: 0.5, fold: 0.55, curl: 0.6 },
      { br: 0, s: 0.47, cell: 1, len: 0.2, str: 0.05, face: -0.15, twist: -0.8, curl: -0.8 },
      { br: 0, s: 0.53, cell: 0, len: 0.46, str: 0.02, face: 0.4, twist: 0.7, curl: 0.6 },
      { br: 0, s: 0.69, cell: 1, len: 0.22, str: 0.2, face: -0.3, fold: 0.58, curl: 0.75 },
      { br: 0, s: 0.815, cell: 6, len: 0.18, str: 0.04, face: 0.35, twist: 0.9, curl: 0.6 },
      { br: 0, s: 0.93, cell: 5, len: 0.5, str: 0.06, face: 0.25, twist: -0.6, curl: -0.7 },
      { br: 1, s: 0.3, cell: 4, len: 0.3, str: 0.05, face: -0.45, twist: 0.8, curl: 0.7 },
      { br: 1, s: 0.62, cell: 3, len: 0.42, str: 0.03, face: 0.3, fold: 0.6, curl: -0.75 },
      { br: 1, s: 0.95, cell: 0, len: 0.2, str: 0.12, face: -0.2, twist: 0.6, curl: 0.6 },
    ];
    const white = new THREE.Color(1, 1, 1), shade = new THREE.Color(0.9, 0.88, 0.86), thread = col('#f1e8d6');
    this.slips = SL.map((d, j) => {
      const B = d.br ? fork : main, a = at(B, d.s, [0, 0, 0], B.rest), sd = (R() - 0.5) * 0.8, sg = j % 2 ? -1 : 1;
      const S = { ...d, j, wid: 0.05, len: Math.min(d.len, a[1] - wAt(B, d.s) * 0.6 - d.str - 0.045), ph: R() * TAU, sg, u: a[0], o: a[2], h: a[1], lag: Math.max(0, (a[0] - U_ROOT) / FRONT), tu: tAt(gOf(d.br, d.s)) + 0.1 + 0.1 * R(), pu: 0, po: 0, end: [0, 0, 0],
        lu: (R() - 0.35) * 0.34, lo: (R() - 0.5) * 0.28,      // no slip hangs quite plumb
        // in the breath: how far its head is turned, how much further its tail, how late it is, how far out it is carried, and which way
        ba: sg * (0.22 + 0.34 * R()) * Math.PI, bt: -sg * (0.45 + 0.6 * R()) * Math.PI, bd: 0.22 * R(), gain: 0.72 + 0.5 * R(), wu: WIND[0] * Math.cos(sd) - WIND[1] * Math.sin(sd), wo: WIND[0] * Math.sin(sd) + WIND[1] * Math.cos(sd),
        sq: (R() - 0.5) * 0.24, bu: 0, bo: 0, bh: null, gone: false };
      S.tOver = BIG.t + S.lag + S.bd; S.fl = 0.8 * S.lag + 0.1 * R();      // (and its face comes round as late again as the front was in reaching it)
      S.vs = strip(1, CELLS.solid, () => thread);                                        // its string
      S.vf = strip(ROWS, CELLS.slip(d.cell), q => white.clone().lerp(shade, 0.5 * Math.abs(Math.sin(q * 5 + j))));      // its face
      S.vb = strip(ROWS, CELLS.back, () => white, true);                                  // its back
      return S;
    });
    this.LOOSE = this.slips.findIndex(S => S.loose);

    // ---- which leaves go, and when: five, seven, five, seven, seven
    const used = new Set(); this.fallers = [];
    const order = this.twigs.filter(tw => tw.n > 6).map(tw => tw.k).sort((a, b) => this.twigs[a].u - this.twigs[b].u);
    BREATHS.forEach((b, bi) => {
      for (let i = 0; i < b.n; i++) {
        // (in an air the leaves go as its front passes them, from the wall end to the tip; in the dying fall, from anywhere)
        const want = b.eddy ? Math.floor(R() * order.length) : Math.min(order.length - 1, Math.floor((i + 0.2 + 0.6 * R()) / b.n * order.length));
        let lf = null;
        for (let d = 0; d < order.length && !lf; d++) for (const k of [want + d, want - d]) { if (k < 0 || k >= order.length) continue; const c = this.leaves.filter(q => q.tw.k === order[k] && !used.has(q.i)); if (c.length > 6) { lf = c[Math.floor(R() * c.length)]; break; } }
        used.add(lf.i);
        const t0 = b.t + 0.14 + i * b.gap, p0 = lf.rest, far = b.eddy ? 0.06 + 0.1 * R() : (0.3 + 0.5 * R()) * (0.5 + b.s) * (b.big ? 1.25 : 1), side = (R() - 0.5) * (b.eddy ? 0.2 : 0.5);
        const lu = Math.min(U_MAX - 0.25 * R(), p0[0] + WIND[0] * far - WIND[1] * side), lo = Math.max(O_MIN + 0.12, Math.min(O_MAX - 0.2 * R(), p0[2] + WIND[1] * far * 0.9 + WIND[0] * side + 0.1));
        const du = lu - p0[0], dz = lo - p0[2], dl = Math.hypot(du, dz) || 1, tumble = !b.eddy && R() < 0.34;
        const tilt = 0.06 + 0.26 * R();
        lf.fall = { t0, T: (b.eddy ? 1.1 : 1.12) + 0.08 * R(), p0, lu, lo, du: du / dl, dz: dz / dl, tumble, b: bi, lift: b.big ? 0.07 + 0.06 * R() : 0.015, sway: 0.03 + 0.035 * R(), sf: 1.2 + 0.7 * R(), ph: R() * TAU,
          spin: (5 + 5 * R()) * (R() < 0.5 ? -1 : 1), prec: 4 + 3 * R(), flips: 1 + Math.floor(R() * 2), tilt, az: tumble ? Math.atan2(dz, du) : R() * TAU, yaw: tumble ? Math.atan2(du, -dz) : R() * TAU,
          g: 0.14 + 0.36 * R(), dl: 0.5 * R(), sk: (R() - 0.5) * 3, cap: U_MAX - 0.3 * R() * R(), y: FLOOR + this.fallers.length * 0.0004 + 0.45 * lf.size * Math.sin(tilt), pu: 0, po: 0, vu: 0, vo: 0, ht: 0, rt: 0.04 + 0.4 * R(), x: 0, z: 0, land: 0 };
        this.fallers.push(lf);
      }
    });

    const geo = this.geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos = new Float32Array(pos), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.nor = new Float32Array(nor), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colr), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    geo.setIndex(idx);
    this.things = new THREE.Mesh(geo, mat); this.things.name = 'the bough, its leaves and its slips'; root.add(this.things);
    L.add(root);
    this.nBlob = this.slips.length + this.fallers.length + 4; this.blobs = L.blobs(this.nBlob, { fade: true });
    this.air = L.k.loop({ lp: 480, hp: 110 });
    this.V = new THREE.Vector3(); this.cam = [0, 0, 0]; this.toyAt = [0, 0];
    this.lin = 0; this.run = 0; this.clock = 0; this.rust = 0; this.per = 0.82; this.sc = null; this.scCalm = null; this.wasCalm = null;
    this.hide();
  },

  hide() { if (this.things) this.things.visible = false; if (this.blobs) this.blobs.count = 0; if (this.air) this.air.set(0); },

  // ---------------------------------------------------------- the air --
  // How hard it blows at story-time t, at u along the wall (each breath is a front that runs along from the door's side).
  wind(t, u) {
    const lag = Math.max(0, (u - U_ROOT) / FRONT); let w = 0;
    for (let i = 0; i < BREATHS.length; i++) { const b = BREATHS[i]; w += b.s * (b.big ? env2 : env)((t - b.t - lag) / b.d); }
    const x = t - lag - AIR0; if (x > 0) { const n = Math.floor(x / AIR); w += airS(n) * env((x - n * AIR) / AIR_D); }
    return w;
  },
  // And what a thing hung in it does: carried out by it, and swinging on a little after it has gone by.
  swing(t, u) {
    const lag = Math.max(0, (u - U_ROOT) / FRONT); let w = this.wind(t - 0.04, u);
    for (let i = 0; i < BREATHS.length; i++) { const b = BREATHS[i], tau = t - (b.t + lag + b.d * (b.big ? 0.86 : 0.8)); if (tau > 0 && tau < 5) w -= 0.3 * b.s * Math.exp(-tau / 0.62) * Math.sin(TAU * tau / this.per); }
    const x = t - lag - AIR0; if (x > 0) for (let n = Math.floor(x / AIR), k = 0; k < 2 && n >= 0; k++, n--) { const tau = x - n * AIR - AIR_D * 0.8; if (tau > 0) w -= 0.3 * airS(n) * Math.exp(-tau / 0.62) * Math.sin(TAU * tau / this.per); }
    return w;
  },
  // How far round on its string a slip is turned, apart from the breath (radians from its own way of hanging): idly
  // back and forth, and a little more in a light air.
  idle(S, t, calm) {
    let f = (calm ? 0.1 : 0.24) * Math.sin(t * (calm ? 0.33 : 0.62) + S.ph);
    for (let i = 0; i < BREATHS.length; i++) { const b = BREATHS[i]; if (!b.big && !b.eddy) f += S.sg * 0.8 * b.s * hump(t, b.t + S.lag, b.t + S.lag + b.d * 1.2); }
    const x = t - S.lag - AIR0; if (x > 0) { const n = Math.floor(x / AIR); f += S.sg * 1.3 * airS(n) * hump(x - n * AIR, 0, AIR_D * 1.2); }
    return f;
  },
  // In the breath each slip is wrung on its string, its own way and in its own time (0..1: how far). And then the beat:
  faces(S, t, calm) { const t0 = T_FACES + S.fl; return ease.inOut(ramp(t, t0, t0 + (calm ? 0.9 : 0.4))) * (1 - ease.inOut(ramp(t, t0 + 1.2, t0 + 2.9))); },
  wrung(S, t, calm) { const t0 = T_FACES + S.fl; return ease.inOut(ramp(t, S.tOver, S.tOver + (calm ? 0.9 : 0.42))) * (1 - ease.inOut(ramp(t, t0 - 0.08, t0 + (calm ? 0.8 : 0.36)))); },

  // ---------------------------------------------------------- the sound: air, paper, a leaf on the floor --
  // (made twice, for "Reduce motion" off and on, so that the setting can change in the middle of a show)
  band(L, calm) {
    const s = score(L), r = rng(1617), soft = calm ? 0.6 : 1;
    // paper: a few dry grains over a breath of hiss (few: a whole show is under two hundred sounds)
    const paper = (t0, d, vol, bright = 1) => {
      const n = Math.max(2, Math.round(d * 9));
      for (let i = 0; i < n; i++) { const x = (i + r()) / n; s.hit(t0 + x * d, { d: 0.03 + 0.06 * r(), vol: 1.4 * vol * soft * (0.35 + 0.65 * r()) * (0.35 + 0.65 * Math.sin(Math.PI * x)), bp: (2200 + 3800 * r() * r()) * bright, q: 0.8 + 1.4 * r(), attack: 0.003 + 0.006 * r() }); }
      s.hit(t0, { d, vol: vol * soft * 0.35, hp: 2400 * bright, attack: d * 0.4 });
    };
    // leaves in the air: softer, higher
    const leaves = (t0, d, vol) => { const n = Math.max(2, Math.round(d * 11)); for (let i = 0; i < n; i++) { const x = (i + r()) / n; s.hit(t0 + x * d, { d: 0.02 + 0.04 * r(), vol: 1.5 * vol * soft * (0.3 + 0.7 * r()) * Math.sin(Math.PI * x), bp: 4200 + 3600 * r(), q: 1.2 + 1.5 * r(), attack: 0.002 }); } };
    // the slips unrolling, one after another: one rustle that runs along with them
    let u0 = 99, u1 = 0, f0 = 99, f1 = 0; for (const S of this.slips) { u0 = Math.min(u0, S.tu); u1 = Math.max(u1, S.tu); f0 = Math.min(f0, T_FACES + S.fl); f1 = Math.max(f1, T_FACES + S.fl); }
    paper(u0, u1 - u0 + 0.45, 0.005, 1.1);
    const front = (1.26 - U_ROOT) / FRONT;      // (how long an air takes to run the bough's length)
    for (const b of BREATHS) {
      if (b.eddy) continue;
      leaves(b.t - (b.big ? 0.3 : 0) + 0.05, b.d + (b.big ? 0.8 : 0.5), 0.0045 + 0.0075 * b.s);
      paper(b.t + 0.1, front + (b.big ? 0.6 : 0.4), (b.big ? 0.007 : 0.004 + 0.004 * b.s), b.big ? 0.9 : 1);      // one rustle for each air, along the bough as it goes
      if (b.big) for (const S of this.slips) s.hit(S.tOver + 0.05, { d: calm ? 0.2 : 0.11, vol: (calm ? 0.005 : 0.01) * (0.7 + 0.5 * r()), bp: 1150 + 600 * r(), q: 0.9, attack: calm ? 0.06 : 0.012 });      // (each slip, wrung)
    }
    // the faces come round, one after another along the bough: one soft sound of paper that runs with them
    paper(f0, f1 - f0 + 0.4, 0.013, 1.15);
    // every leaf, as it lands: a dry tick
    for (const lf of this.fallers) { const f = lf.fall, tl = f.t0 + f.T; s.hit(tl, { d: 0.03 + 0.02 * r(), vol: 0.011 * soft * (0.75 + 0.5 * r()), bp: 2900 + 2400 * r(), q: 2.4, attack: 0.0015 }); }
    // while you keep looking: a light air now and then
    const again = score(L), keep = s.ev; s.ev = again.ev; leaves(0.05, AIR_D + 0.4, 0.0045); paper(0.3, 0.9, 0.0035, 1.1); s.ev = keep;
    s.loop(AIR0, AIR, again.ev);
    return s.done();
  },

  start(L, resumed) {
    this.lin = resumed ? this.clock - L.t : 0; this.run = 0;
    if (!resumed || !this.sc) { this.sc = this.band(L, false); this.scCalm = this.band(L, true); }
    if (!resumed) { for (const S of this.slips) S.pu = S.po = 0; for (const lf of this.fallers) { const f = lf.fall; f.pu = f.po = f.vu = f.vo = f.ht = 0; f.land = 0; } }
    this.wasCalm = L.calm; (L.calm ? this.scCalm : this.sc).from(resumed ? this.clock : 0);
    if (!L.quiet) L.k.once('life-127644', 'The leaves fall; the slips stay tied.', 4);      // (once a night, however often it is built again)
  },
  back(L) { if (!L.quiet && L.voice().ctx) L.k.synth.noise(1.5, { vol: L.calm ? 0.004 : 0.007, lp: 2600 }); },
  end() { this.hide(); if (this.air) this.air.stop(); },
  reset() { this.hide(); if (this.air) this.air.stop(); this.clock = this.lin = this.run = 0; },

  // ---------------------------------------------------------- laying things in the mesh --
  // A ribbon that faces the eye: pts (n + 1 points), its half width at each (w), drawn as far along as `shown` (0..1).
  ribbon(v0, pts, n, w, shown, cam, sideOut) {
    const P = this.pos, N = this.nor, xs = clamp01(shown) * n;
    for (let i = 0; i <= n; i++) {
      const j = Math.min(i, Math.floor(xs)), f = i > xs ? xs - j : 0, k = j * 3, k1 = Math.min(n, j + 1) * 3, k0 = Math.max(0, j - 1) * 3;
      const px = lerp(pts[k], pts[k1], f), py = lerp(pts[k + 1], pts[k1 + 1], f), pz = lerp(pts[k + 2], pts[k1 + 2], f);
      _t[0] = pts[k1] - pts[k0]; _t[1] = pts[k1 + 1] - pts[k0 + 1]; _t[2] = pts[k1 + 2] - pts[k0 + 2];
      _c[0] = cam[0] - px; _c[1] = cam[1] - py; _c[2] = cam[2] - pz; nrm(_c); nrm(cross(_s, _t, _c));
      // (the brush's tip, where the line is still being drawn; and nothing past it)
      const hw = i > xs ? 0 : w[i] * Math.min(1, (xs - i) / 2.2 + 0.12), a = (v0 + i * 2) * 3;
      P[a] = px - _s[0] * hw; P[a + 1] = py - _s[1] * hw; P[a + 2] = pz - _s[2] * hw; P[a + 3] = px + _s[0] * hw; P[a + 4] = py + _s[1] * hw; P[a + 5] = pz + _s[2] * hw;
      N[a] = N[a + 3] = _c[0]; N[a + 1] = N[a + 4] = _c[1]; N[a + 2] = N[a + 5] = _c[2];
      if (sideOut) { sideOut[i * 3] = _s[0]; sideOut[i * 3 + 1] = _s[1]; sideOut[i * 3 + 2] = _s[2]; }
    }
  },
  // A flat card: its middle c, its long way a (a unit vector) and its face n, size metres across.
  card(v0, c, a, n, size) {
    const P = this.pos, N = this.nor, h = size / 2; cross(_b, a, n);
    const ax = a[0] * h, ay = a[1] * h, az = a[2] * h, bx = _b[0] * h, by = _b[1] * h, bz = _b[2] * h; let k = v0 * 3;
    P[k] = c[0] - bx - ax; P[k + 1] = c[1] - by - ay; P[k + 2] = c[2] - bz - az; k += 3;
    P[k] = c[0] + bx - ax; P[k + 1] = c[1] + by - ay; P[k + 2] = c[2] + bz - az; k += 3;
    P[k] = c[0] + bx + ax; P[k + 1] = c[1] + by + ay; P[k + 2] = c[2] + bz + az; k += 3;
    P[k] = c[0] - bx + ax; P[k + 1] = c[1] - by + ay; P[k + 2] = c[2] - bz + az;
    for (let i = 0, q = v0 * 3; i < 4; i++, q += 3) { N[q] = n[0]; N[q + 1] = n[1]; N[q + 2] = n[2]; }
  },
  // A slip taken out of the show (it is loose in the building: src/escape/slip.js): its string hangs empty.
  dropSlip(j) {
    const S = this.slips[j], P = this.pos; if (!S) return;
    for (let q = 0; q < 2; q++) for (let i = 0, k = (q ? S.vb : S.vf) * 3; i < (ROWS + 1) * 2; i++, k += 3) { P[k] = S.end[0]; P[k + 1] = S.end[1]; P[k + 2] = S.end[2]; }
    this.geo.attributes.position.needsUpdate = true; S.gone = true;
  },
  // A twig off a limb: from where it leaves it, out along vec by an elbow, as far grown as `on`; leaning in the air (w).
  twig(q, n, wArr, on, w, cam) {
    const B = this.limbs[q.br], b0 = at(B, q.s, _p, B.cur), pts = q.pts;
    for (let i = 0; i <= n; i++) { const f = i / n, bend = (i > 0 && i < n ? q.kink : 0) * on; pts[i * 3] = b0[0] + q.vec[0] * f * on + bend + WIND[0] * 0.016 * w * f; pts[i * 3 + 1] = b0[1] + q.vec[1] * f * on + Math.abs(bend) * 0.6; pts[i * 3 + 2] = b0[2] + q.vec[2] * f * on - bend * 0.5 + WIND[1] * 0.016 * w * f; }
    this.ribbon(q.v0, pts, n, wArr, on, cam, null);
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', linger = ph === 'linger', back = ph === 'return';
    if (!showing && !linger && !back) { this.hide(); return; }
    if (linger) this.lin += dt; else if (back) this.run += dt;
    const calm = L.calm, clock = this.clock = L.t + this.lin, t = clock + this.run, gone = back ? L.ret : 0;
    if (calm !== this.wasCalm) { this.wasCalm = calm; (calm ? this.scCalm : this.sc).from(clock); }      // ("Reduce motion" switched in the middle of it)
    if (showing) (calm ? this.scCalm : this.sc).play(clock);
    const voice = L.voice(); voice.level = calm ? 0.7 : 1; voice.place();
    const still = back ? 1 - ease.smooth(ramp(gone, 0, 0.22)) : 1, amp = (calm ? 0.5 : 1) * still;
    const cp = L.k.G.camera.position, dx = cp.x - L.cx, dz = cp.z - L.cz, cam = this.cam; cam[0] = dx * L.tx + dz * L.tz; cam[1] = cp.y - L.y; cam[2] = dx * L.nx + dz * L.nz;
    const P = this.pos, N = this.nor, main = this.main, fork = this.fork;
    this.things.visible = true; this.per = calm ? 1.3 : 0.82;      // (how long a slip takes to swing there and back)
    this.toy(L, dt, (showing || linger) && t > 2);

    // ---- the bough: drawn out from behind the screen's rail, root to tip; and drawn back
    const g = Math.min(grown(t), back ? 1 - ease.inOut(ramp(gone, 0.52, 0.98)) : 1), gf = clamp01((g - this.forkS - 0.02) / this.forkG);
    for (let q = 0; q < 2; q++) {
      const B = this.limbs[q], fk = q === 1; let wa = 0, wb = 0;      // (the air on it, worked out at every fourth point)
      for (let i = 0; i <= B.n; i++) {
        const s = i / B.n, k = i * 3, i0 = i - (i % 4), i1 = Math.min(B.n, i0 + 4); if (i === i0) { wa = i ? wb : this.swing(t, B.rest[0]) * amp; wb = this.swing(t, B.rest[i1 * 3]) * amp; }
        const w = wa + (wb - wa) * (i - i0) / 4, lean = (fk ? 0.03 : 0.036) * s * s * w + (fk ? 0.012 * w : 0);
        B.cur[k] = B.rest[k] + WIND[0] * lean; B.cur[k + 1] = B.rest[k + 1] - 0.3 * Math.abs(lean) + (calm ? 0 : 0.0025 * s * w * Math.sin(t * 9 + i)); B.cur[k + 2] = B.rest[k + 2] + WIND[1] * lean;
      }
    }
    { const o = at(main, this.forkS, _p, main.cur), ddx = o[0] - fork.cur[0], ddy = o[1] - fork.cur[1], ddz = o[2] - fork.cur[2];      // (the fork stays on the bough)
      for (let i = 0; i <= fork.n; i++) { const f = 1 - i / fork.n; fork.cur[i * 3] += ddx * f * f; fork.cur[i * 3 + 1] += ddy * f * f; fork.cur[i * 3 + 2] += ddz * f * f; } }
    this.ribbon(main.v0, main.cur, main.n, main.w, g, cam, main.side);
    this.ribbon(fork.v0, fork.cur, fork.n, fork.w, gf, cam, fork.side);
    for (let i = 0; i < this.lichen.length; i++) {
      const q = this.lichen[i], B = this.limbs[q.br], sh = q.br ? gf : g, on = clamp01((sh - q.s) * 18), c = at(B, q.s, _p, B.cur), sd = at(B, q.s, _q, B.side), w = wAt(B, q.s);
      _c[0] = cam[0] - c[0]; _c[1] = cam[1] - c[1]; _c[2] = cam[2] - c[2]; nrm(_c);
      c[0] += sd[0] * w * q.k * 0.6 + _c[0] * 0.004; c[1] += sd[1] * w * q.k * 0.6 + _c[1] * 0.004; c[2] += sd[2] * w * q.k * 0.6 + _c[2] * 0.004;
      cross(_a, _c, sd); const cs = Math.cos(q.turn), sn = Math.sin(q.turn); _a[0] = _a[0] * cs + sd[0] * sn; _a[1] = _a[1] * cs + sd[1] * sn; _a[2] = _a[2] * cs + sd[2] * sn; nrm(_a);
      this.card(q.v0, c, _a, _c, q.size * on);
    }
    // ---- its spurs, and its twigs, which open right behind the brush: the line is never bare for long
    for (let i = 0; i < this.spurs.length; i++) { const q = this.spurs[i], sh = q.br ? gf : g; this.twig(q, 2, SPUR_W, ease.smooth(ramp(t, q.t0, q.t0 + 0.14)) * clamp01((sh - q.s + 0.02) * 25), 0, cam); }
    for (let i = 0; i < this.twigs.length; i++) {
      const tw = this.twigs[i], sh = tw.br ? gf : g, on = ease.smooth(ramp(t, tw.t0, tw.t0 + 0.09)) * clamp01((sh - Math.min(tw.s, 0.97) + 0.01) * 30), w = this.swing(t, tw.u) * amp;
      this.twig(tw, 3, TWIG_W, on, w, cam);
      tw.c[0] = tw.pts[9]; tw.c[1] = tw.pts[10]; tw.c[2] = tw.pts[11]; tw.w = w; tw.on = on; tw.w2 = Math.max(Math.abs(w), Math.abs(this.wind(t + 0.22, tw.u)) * amp);      // (w2: the leaves shiver a moment before the air is on them)
    }

    // ---- the leaves: on their sprays; in the air; on the floor
    let nb = 0; const blobs = this.blobs, nBlob = this.nBlob;
    const shut = back ? 1 - ease.in(ramp(gone, 0.3, 0.62)) : 1;
    for (let li = 0; li < this.leaves.length; li++) {
      const lf = this.leaves[li], tw = lf.tw, f = lf.fall, open = ease.outBack(ramp(t, lf.t0, lf.t0 + 0.2)) * tw.on;
      // on the spray: leaning with the air, and shivering in it
      const w = tw.w2, sh = calm ? 0.05 * w * Math.sin(t * 2 + lf.ph) : 0.3 * w * Math.sin(t * 13 + lf.ph) + 0.12 * w * Math.sin(t * 21.7 + lf.ph * 2);
      _n[0] = lf.n0[0] + WIND[0] * 0.4 * w; _n[1] = lf.n0[1]; _n[2] = lf.n0[2] + WIND[1] * 0.4 * w - 0.25 * sh; nrm(_n);
      cross(_q, _n, lf.a0); const cs = Math.cos(sh), sn = Math.sin(sh);
      _a[0] = lf.a0[0] * cs + _q[0] * sn; _a[1] = lf.a0[1] * cs + _q[1] * sn; _a[2] = lf.a0[2] * cs + _q[2] * sn;
      { const d = _a[0] * _n[0] + _a[1] * _n[1] + _a[2] * _n[2]; _a[0] -= _n[0] * d; _a[1] -= _n[1] * d; _a[2] -= _n[2] * d; nrm(_a); }
      let size = lf.size * open;
      _p[0] = tw.c[0] + lf.off[0] * open + _a[0] * size * 0.25; _p[1] = tw.c[1] + lf.off[1] * open + _a[1] * size * 0.25; _p[2] = tw.c[2] + lf.off[2] * open + _a[2] * size * 0.25;
      if (!f || t < f.t0) { this.card(lf.v0, _p, _a, _n, size * shut); continue; }
      // let go
      const tau = t - f.t0, q = tau / f.T, k = calm ? 0.5 : 1; let x, y, z, land = 0;
      if (q < 1) {
        const eh = 1 - (1 - q) * (1 - q), sw = f.sway * Math.sin(TAU * f.sf * tau + f.ph) * Math.sin(Math.PI * Math.min(1, q * 1.15)) * (calm ? 0.6 : 1);
        x = lerp(f.p0[0], f.lu, eh) - f.dz * sw; z = lerp(f.p0[2], f.lo, eh) + f.du * sw;
        y = f.y + (f.p0[1] - f.y) * (1 - Math.pow(q, 1.35)) + f.lift * Math.sin(Math.PI * Math.min(1, q * 1.6)) * (1 - q);
        const left = f.T - tau;
        if (f.tumble && !calm) { const gm = f.tilt + TAU * f.flips * Math.pow(1 - q, 1.3); _f[0] = f.du * Math.sin(gm); _f[1] = Math.cos(gm); _f[2] = f.dz * Math.sin(gm); _b[0] = -f.dz; _b[1] = 0; _b[2] = f.du; }
        else { const be = lerp(0.55, f.tilt, q * q), az = f.az + f.prec * k * left, yw = f.yaw - f.spin * k * left * (0.5 + 0.5 * (1 - q)); _f[0] = Math.sin(be) * Math.cos(az); _f[1] = Math.cos(be); _f[2] = Math.sin(be) * Math.sin(az); _b[0] = Math.cos(yw); _b[1] = 0; _b[2] = Math.sin(yw); }
      } else {
        // on the floor: and moved on a little by each air that comes after
        land = 1; let mu = 0, hop = 0, yw = f.yaw, tl = f.tilt;
        const tl0 = f.t0 + f.T, lag = Math.max(0, (f.lu - U_ROOT) / FRONT);
        for (let bi = 0; bi < BREATHS.length; bi++) { const b = BREATHS[bi]; if (b.s <= 0) continue; const ta = b.t + lag + f.dl * 0.5; if (ta < tl0 - 0.05) continue; const e = ramp(t, ta, ta + 0.75), m = b.s * f.g * (calm ? 0.6 : 1); mu += m * ease.out(e); if (e > 0 && e < 1) { const hp = Math.sin(Math.PI * e); hop += 0.03 * b.s * hp * (calm ? 0.3 : 1); tl += 0.5 * b.s * hp * k; } yw += f.sk * b.s * ease.out(e) * k; }
        const xx = t - lag - AIR0 - f.dl; if (xx > 0) { const n = Math.floor(xx / AIR), e = ramp(xx - n * AIR, 0, 0.9); let done = 0; for (let i = 0; i < Math.min(n, 12); i++) done += airS(i); const m = f.g * 0.5; mu += m * (done + airS(n) * ease.out(e)); if (e > 0 && e < 1) { hop += 0.014 * Math.sin(Math.PI * e) * (calm ? 0.3 : 1); tl += 0.2 * Math.sin(Math.PI * e) * k; } yw += f.sk * 0.3 * (n + ease.out(e)); }
        x = Math.min(f.cap, f.lu + WIND[0] * mu) + f.pu; z = Math.min(O_MAX, f.lo + WIND[1] * mu * 0.55) + f.po;
        x = Math.min(U_MAX + 0.05, x); z = Math.max(O_MIN, z);
        tl += f.ht * 6; y = f.y + hop + f.ht + 0.45 * lf.size * (Math.abs(Math.sin(tl)) - Math.sin(f.tilt));
        _f[0] = Math.sin(tl) * Math.cos(f.az); _f[1] = Math.cos(tl); _f[2] = Math.sin(tl) * Math.sin(f.az); _b[0] = Math.cos(yw); _b[1] = 0; _b[2] = Math.sin(yw);
      }
      nrm(_f); { const d = _b[0] * _f[0] + _b[1] * _f[1] + _b[2] * _f[2]; _b[0] -= _f[0] * d; _b[1] -= _f[1] * d; _b[2] -= _f[2] * d; nrm(_b); }
      // (off the spray: the first tenth of a second it is still where it hung)
      const off = ease.smooth(ramp(tau, 0, 0.16));
      _c[0] = lerp(_p[0], x, off); _c[1] = lerp(_p[1], y, off); _c[2] = lerp(_p[2], z, off);
      _n[0] = lerp(_n[0], _f[0], off); _n[1] = lerp(_n[1], _f[1], off); _n[2] = lerp(_n[2], _f[2], off); nrm(_n);
      _a[0] = lerp(_a[0], _b[0], off); _a[1] = lerp(_a[1], _b[1], off); _a[2] = lerp(_a[2], _b[2], off);
      { const d = _a[0] * _n[0] + _a[1] * _n[1] + _a[2] * _n[2]; _a[0] -= _n[0] * d; _a[1] -= _n[1] * d; _a[2] -= _n[2] * d; nrm(_a); }
      size = lf.size;
      if (back) {
        // the air turns: up off the floor, and home under the screen
        const e = ease.inOut(ramp(gone, f.rt * 0.5, f.rt * 0.5 + 0.42)), up = Math.sin(Math.PI * e);
        _c[0] = lerp(_c[0], HOME[0], e); _c[2] = lerp(_c[2], HOME[2], e * e); _c[1] = lerp(_c[1], HOME[1], e * e) + 0.16 * up * (1 - e);
        if (e > 0 && e < 1) { const sp = (calm ? 3 : 7) * e * 2 + f.ph; _n[0] = Math.sin(0.5 * up) * Math.cos(sp); _n[1] = Math.cos(0.5 * up); _n[2] = Math.sin(0.5 * up) * Math.sin(sp); const d = _a[0] * _n[0] + _a[1] * _n[1] + _a[2] * _n[2]; _a[0] -= _n[0] * d; _a[1] -= _n[1] * d; _a[2] -= _n[2] * d; nrm(_a); }
        size *= 1 - ease.in(ramp(e, 0.72, 1));
      }
      this.card(lf.v0, _c, _a, _n, size);
      if (nb < nBlob && size > 0.01 && _c[1] < 0.2) { const p = L.floor(_c[0], _c[2], this.V); blobs.set(nb++, p.x, p.z, 0.032 + 0.2 * (_c[1] - f.y), 0.34 * (1 - (_c[1] - f.y) / 0.2) * (size / lf.size)); }
      f.x = _c[0]; f.z = _c[2]; f.land = land;
    }

    // ---- the slips, on their strings
    for (let si = 0; si < this.slips.length; si++) {
      const S = this.slips[si], B = this.limbs[S.br], sh = S.br ? gf : g, an = at(B, S.s, _p, B.cur), F = this.faces(S, t, calm) * still, hang = 1 - 0.4 * F;
      const un = ease.out(ramp(t, S.tu, S.tu + 0.5)) * (back ? 1 - ease.inOut(ramp(gone, 0.1 + 0.025 * S.j, 0.42 + 0.025 * S.j)) : 1) * clamp01((sh - S.s + 0.02) * 30);
      // (as it comes down it bounces once on its string)
      const drop = 0.05 * hump(t, S.tu + 0.25, S.tu + 1.1) * Math.sin((t - S.tu) * (calm ? 5 : 9));
      const ax = an[0], ay = an[1] - wAt(B, S.s) * 0.6, az = an[2], lu = S.lu * hang, lo = S.lo * hang;
      // the string: carried half as far out as the slip
      const s0 = this.swing(t, S.u) * SWING * S.gain * amp + drop, su0 = S.wu * s0 + S.pu + lu, so0 = S.wo * s0 + S.po + lo, m0 = Math.hypot(su0, so0), e0u = m0 > 1e-4 ? su0 / m0 : WIND[0], e0o = m0 > 1e-4 ? so0 / m0 : WIND[1];
      const sa = Math.min(1.2, m0 * 0.5), strOn = clamp01(un * 8);
      let px = ax + e0u * Math.sin(sa) * S.str * strOn, py = ay - Math.cos(sa) * S.str * strOn, pz = az + e0o * Math.sin(sa) * S.str * strOn;
      { _c[0] = cam[0] - ax; _c[1] = cam[1] - ay; _c[2] = cam[2] - az; nrm(_c); _t[0] = px - ax; _t[1] = py - ay; _t[2] = pz - az; nrm(cross(_s, _t, _c)); const w = 0.003 * strOn, k = S.vs * 3;
        P[k] = ax - _s[0] * w; P[k + 1] = ay - _s[1] * w; P[k + 2] = az - _s[2] * w; P[k + 3] = ax + _s[0] * w; P[k + 4] = ay + _s[1] * w; P[k + 5] = az + _s[2] * w;
        P[k + 6] = px - _s[0] * w; P[k + 7] = py - _s[1] * w; P[k + 8] = pz - _s[2] * w; P[k + 9] = px + _s[0] * w; P[k + 10] = py + _s[1] * w; P[k + 11] = pz + _s[2] * w;
        for (let i = 0; i < 4; i++) { N[k + i * 3] = _c[0]; N[k + i * 3 + 1] = _c[1]; N[k + i * 3 + 2] = _c[2]; } }
      S.end[0] = px; S.end[1] = py; S.end[2] = pz;
      const wAir = Math.abs(this.wind(t, S.u)) * still;
      // (its tail is a moment behind its head, in its swing and in its turning: worked out at the two ends, and between them by rule)
      const swTail = this.swing(t - 0.05, S.u) * SWING * S.gain * amp + drop, id0 = this.idle(S, t, calm), id1 = this.idle(S, t - 0.12, calm), wr0 = this.wrung(S, t, calm) * still, wr1 = this.wrung(S, t - 0.1, calm) * still;
      for (let i = 0; i <= ROWS; i++) {
        const s = Math.min(i / ROWS, un), ds = i ? (s - Math.min((i - 1) / ROWS, un)) * S.len : 0;
        // how far out this part of it is carried (its tail flies higher), and which way
        const sw = s0 + (swTail - s0) * s, su = S.wu * sw + S.pu + lu, so = S.wo * sw + S.po + lo, m = Math.hypot(su, so), eu = m > 1e-4 ? su / m : WIND[0], eo = m > 1e-4 ? so / m : WIND[1], al = Math.min(1.35, m * (0.62 + 0.62 * s));
        // which way it faces here: its own way of hanging (and where it is folded over), wrung by the breath; then, at the beat, square to you
        // (at the beat its face comes round to you, but its fold or its twist it keeps: that is the shape of the paper)
        const shape = S.fold ? Math.PI * S.sg * ease.smooth(ramp(s, S.fold - 0.17, S.fold + 0.17)) : S.twist * s;
        const fa = shape + (S.face + id0 + (id1 - id0) * s + (S.ba + S.bt * s) * (wr0 + (wr1 - wr0) * s)) * (1 - F) + S.sq * F, fu = Math.sin(fa), fo = Math.cos(fa);
        // its curl: the long S it hangs in, and the flutter that runs down it in the air
        const cu = S.curl * Math.sin(TAU * 0.85 * s - 0.35 + S.ph * 0.2) + (calm ? 0.1 * wAir * s * Math.sin(TAU * (1.1 * s - 0.8 * t) + S.ph) : 0.42 * wAir * s * Math.sin(TAU * (1.2 * s - 5.2 * t) + S.ph));
        _t[0] = eu * Math.sin(al) + fu * cu; _t[1] = -Math.cos(al); _t[2] = eo * Math.sin(al) + fo * cu; nrm(_t);
        px += _t[0] * ds; py += _t[1] * ds; pz += _t[2] * ds;
        if (py < 0.012) py = 0.012;
        _f[0] = fu; _f[1] = 0; _f[2] = fo; nrm(cross(_b, _t, _f)); nrm(cross(_n, _b, _t));
        const hw = S.wid / 2 * clamp01(un * 14), a = (S.vf + i * 2) * 3, b = (S.vb + i * 2) * 3, e = 0.0011;
        P[a] = px - _b[0] * hw; P[a + 1] = py - _b[1] * hw; P[a + 2] = pz - _b[2] * hw; P[a + 3] = px + _b[0] * hw; P[a + 4] = py + _b[1] * hw; P[a + 5] = pz + _b[2] * hw;
        N[a] = N[a + 3] = _n[0]; N[a + 1] = N[a + 4] = _n[1]; N[a + 2] = N[a + 5] = _n[2];
        P[b] = P[a] - _n[0] * e; P[b + 1] = P[a + 1] - _n[1] * e; P[b + 2] = P[a + 2] - _n[2] * e; P[b + 3] = P[a + 3] - _n[0] * e; P[b + 4] = P[a + 4] - _n[1] * e; P[b + 5] = P[a + 5] - _n[2] * e;
        N[b] = N[b + 3] = -_n[0]; N[b + 1] = N[b + 4] = -_n[1]; N[b + 2] = N[b + 5] = -_n[2];
      }
      S.bu = px; S.bo = pz; S.bh = py;
      if (!S.gone && un > 0.05 && nb < nBlob) { const p = L.floor(px, pz, this.V); blobs.set(nb++, p.x, p.z, 0.05 + 0.1 * py, 0.26 * un * (1 - clamp01(py / 0.5))); }
      S.gone = false;
    }
    // the bough's own shadow, where it is low
    for (let i = 0; i < 4 && nb < nBlob; i++) { const s = 0.45 + i * 0.17, c = at(main, s, _p, main.cur); if (g > s) { const p = L.floor(c[0], c[2], this.V); blobs.set(nb++, p.x, p.z, 0.16, 0.16 * clamp01((g - s) * 8)); } }
    blobs.count = nb;

    const ga = this.geo.attributes; ga.position.needsUpdate = true; ga.normal.needsUpdate = true;
    // ---- the air itself, hardly there
    const near = Math.max(0, 1 - Math.hypot(dx, dz) / 10);
    this.air.set(L.quiet ? 0 : 0.02 * Math.min(1.1, Math.abs(this.wind(t, 0.2))) * still * near * (calm ? 0.6 : 1), 0.3);
    if (back && L.ret >= 1) this.hide();
  },

  // The toy: the slips it drives under swing aside from it; the leaves on the floor scatter from it.
  toy(L, dt, on) {
    const G = L.k.G, veh = G.vehicle, here = on && veh && veh.group && veh.group.visible && Math.abs(veh.pos.y - L.y) < 0.5, h = Math.min(dt, 0.05);
    const vx = here ? veh.pos.x - L.cx : 0, vz = here ? veh.pos.z - L.cz : 0, pu = vx * L.tx + vz * L.tz, po = vx * L.nx + vz * L.nz, moving = here && dt > 0 && G.state === 'play';
    const vu = moving ? veh.vel.x * L.tx + veh.vel.z * L.tz : 0, vo = moving ? veh.vel.x * L.nx + veh.vel.z * L.nz : 0, sp = Math.hypot(vu, vo);
    let touched = false;
    for (let i = 0; i < this.slips.length; i++) {
      const S = this.slips[i]; let wu = 0, wo = 0;
      if (here && S.bh != null && S.bh < 0.34) { const du = (S.bu + S.u) / 2 - pu, dz = (S.bo + S.o) / 2 - po, d = Math.hypot(du, dz) || 1e-3, reach = 0.34; if (d < reach) { const k = (1 - d / reach) * 1.0 * clamp01((0.36 - S.bh) / 0.12); wu = du / d * k; wo = dz / d * k; if (sp > 0.1) touched = true; } }
      const r = Math.min(1, h * (wu || wo ? 9 : 3.5)); S.pu += (wu - S.pu) * r; S.po += (wo - S.po) * r;
    }
    for (let i = 0; i < this.fallers.length; i++) {
      const f = this.fallers[i].fall; if (!f.land) continue;
      if (moving && sp > 0.05) { const du = f.x - pu, dz = f.z - po, d = Math.hypot(du, dz) || 1e-3, reach = 0.27; if (d < reach) { const k = (1 - d / reach) * 9 * h; f.vu += (du / d * 0.55 + vu * 0.45) * k; f.vo += (dz / d * 0.55 + vo * 0.45) * k; f.ht = Math.min(0.05, f.ht + sp * 0.35 * h); touched = true; } }
      f.vu *= Math.exp(-h * 3.6); f.vo *= Math.exp(-h * 3.6); f.pu += f.vu * h; f.po += f.vo * h; f.ht *= Math.exp(-h * 6);
      const m = Math.hypot(f.pu, f.po); if (m > 0.6) { f.pu *= 0.6 / m; f.po *= 0.6 / m; }
    }
    if (touched && !L.quiet && (this.rust -= dt) < 0) { this.rust = 0.32; if (L.voice().ctx) L.k.synth.noise(0.22, { vol: L.calm ? 0.004 : 0.007, lp: 5200 }); }
  },
});
