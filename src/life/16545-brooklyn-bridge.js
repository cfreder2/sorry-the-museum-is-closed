// Henry Ward Ranger, Brooklyn Bridge (1899), Gallery 1, on the lower level. The word: sail.
//
// He looks down from a roof in Brooklyn, over chimney pots, smoke and red-brown walls, a yellow warehouse among them,
// to the East River in his grey sea-green and the bridge laid across it, under a sky streaked with gold. Down
// on the right, at a wharf behind the last roofs, a tall ship stands among the chimneys: three masts and their yards,
// every sail furled. Out on the river, small under the right-hand span, one boat has a white sail up. The ship in port
// with her canvas furled is the thing in the picture that is waiting to happen; the white touch on the river says what
// it is. So the word is sail, and the show is her setting it.
//
// What comes out: his roofs and his river, under the picture, and the ship at her wharf. Look at it and they are laid
// in from the floor up, ragged and wet at the edge: the quay first, then the roofs from the river outwards (the yellow
// warehouse with the waterfront, the chimneys smoking), the river spreading out from the wall's foot, and the ship from her
// waterline to her trucks. A tug comes out of the river at the wall's foot on the right and goes round to lie ahead of
// her; her bell is rung, two and two; the mooring lines are let go and the towline comes up straight, and the tug
// draws her off the wharf into the stream. The towline is let go and the tug turns back into the river at the wall's
// foot. Then her sails are let fall, one after another, and hang grey and slack in their folds; a gust comes off the
// river out of the picture's foot (you see it on the water, a dark band going out over it, and in the chimney smoke,
// which bends), reaches her, and every sail fills at once with a thump of canvas: she heels, gathers way, and the cloth
// turns gold where the low sun is on it. She sails away to the left under the picture, and at the wall's foot goes
// back into the strokes she came out of. While you keep looking it goes round again (twelve seconds): the next ship is
// laid in at the wharf as the last goes; the caption says it once, as she fills. When you stop, all of it goes back
// into the strokes where it is.
//
// How it is made. The ship, the tug, the city, the quay and the ground are one BatchedMesh in his paint. The city is
// one tumbling mass of about thirty houses, in twelve knots of two or three that overlap and are each turned a little,
// so there are no rows and no streets: stepped heights, some with a part carried up higher, broken parapets, flat
// roofs and a few pitched ones, all in his dark plum, umber and rust with ochre where the low sun falls. Every house
// wears a shell of his dabs (geometry, laid once: blobs of rust, ochre, plum and umber laid every way over its walls
// and roofs, a third of them on an edge and hanging over it), more of them stand proud of its roofline, ridges and
// corners, so no outline is a rectangle; its chimney stacks are dabbed the same way, and its windows are a few touches
// of gold and dark, never rows. The houses stand on the dark of their streets, a little above the floor (the room's
// pools of light lie just over it, and would pale their feet). The ship's hull and masts carry his strokes the same
// way. The shader lays each part in from the water up with a wet light edge, breaks every face's edge, and pulls the
// tone and colour of each dab from one small tile of his strokes made once (a texture: a phone's GPU is quick at
// those and slow at noise), with the low sun along the roofs' ridges. The sails are one mesh: fifteen sails (eleven
// square, the mizzen has no course; two jibs; the spanker) shaped in the vertex shader from their corners: furled, a
// lumpy bundle of cloth on its yard (a jib's along its stay); hanging slack; or full with the belly low in the middle;
// the yards braced round. The river is one laid card on two textures painted once: his level strokes in a grey
// sea-green with grey and silver in it (the sky's light near the far side, the city's dark by the near bank), drifting
// slowly left, lighter and glassy until the wind comes; and its shape, a body of water that thins at every edge into
// separate strokes lying on the floor. The boats' shadows, bow waves and wakes and the gust's dark ruffled front are
// worked into it. Each smoking chimney's smoke is one card too, bent up its length in the vertex shader: one soft
// tapering stroke of grey-violet that rises to between 0.7 and 0.9 m, leaning a little, its paint going up it, bent
// over and drawn out when the gust reaches it. The tug's smoke and the crew are the other cards. Three draw calls,
// about 30 marks, and the update touches the city only while it is being laid in or taken out (about 0.1 ms a frame
// on a phone-slowed processor).
//
// The neighbours: two Chinese scrolls on the same wall 3.74 m either side (Water Pavilion and Flight of Geese, neither
// alive) are well clear; the funerary urn's case stands 1.8 m to the left, 1.26 m out, and nothing of the show comes
// within 0.3 m of it (the river ends at 1.6 m left, the roofs at 1.3 m). Nothing is ever drawn over a canvas.
// Reduce motion: the sails drop and fill smoothly, with no overshoot; no shake in the cloth, no rocking, the smoke
// rises without swaying, the river drifts at half speed and does not shimmer, and every sound comes in softer.
// The little white sail on the river is what gets out (src/escape/sailboat.js).
//
// It leaves out the bridge itself, the gold sky and the far shore: the museum's own text says he set the bridge into
// the landscape rather than making a show of its building, so it stays in the picture, and the eye goes back up to it.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture, rng } from '../paintlife.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the clock of one sailing (seconds)
// While you keep looking it goes round again: the next ship is laid in at the wharf as the last goes into the strokes.
const P = 12;
const C = {
  tugIn: [0.3, 1.95],          // the tug comes out of the river at the wall's foot, on the right, and lies ahead of her
  tugGone: 5.1,                // and, the towline let go, goes back into it at the wall's foot under the picture
  bell: 2.0,                   // her bell: two strokes, twice
  tow: [2.2, 3.7],             // the tug draws her off the wharf into the stream
  loose: 3.75,                 // the sails are let fall, one after another, and hang
  gust: 4.15,                  // the wind comes off the river out of the picture's foot, on the right
  fill: 4.75,                  // and fills them
  vmax: 0.4,                   // her speed under sail, metres a second
};
// Where things are (u along the wall to the right of the picture's middle, o out from the wall), in metres.
const BERTH = [0.9, 0.69], OFF = [0.68, 0.42], LEFT = [0.66, 0.42];
const RUN = [[0.66, 0.42], [0.2, 0.405], [-0.35, 0.375], [-0.8, 0.32], [-1.15, 0.22], [-1.38, 0.09], [-1.47, -0.02]];
const TUG_OUT = [1.66, 0.05];
const bez = (f, a, b, k) => (1 - f) * (1 - f) * a + 2 * (1 - f) * f * k + f * f * b, dz = (f, a, b, k) => 2 * (1 - f) * (k - a) + 2 * f * (b - k);
const TOWD = 1.08;             // from her middle to the tug's, towing (a towline's length beyond her jib-boom)
const WIND = [-0.55, 0.85];    // the way the wind blows once it comes (left, out into the room), on the floor
const SMOKE_WIND = [-0.93, 0.36];   // (the chimneys' smoke is laid along the wall by it, not out over the ship)

// ---------------------------------------------------------------- the ship (z forward, y up from the water, x to her
// starboard: towards the room while she heads left)
const SHIP = { len: 0.7, beam: 0.118, free: 0.05, bow: 0.017, stern: 0.009, pb: 2.1, ps: 4.2, keel: -0.03 };
const TUGH = { len: 0.25, beam: 0.074, free: 0.032, bow: 0.013, stern: 0.004, pb: 1.7, ps: 3.0, keel: -0.024 };
const halfBeam = (S, z) => { const e = z / (S.len / 2), ae = Math.min(1, Math.abs(e)); return S.beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(ae, e > 0 ? S.pb : S.ps)), 0.6); };
const deckAt = (S, z) => { const e = z / (S.len / 2); return S.free + (e > 0 ? S.bow : S.stern) * Math.pow(Math.min(1, Math.abs(e)), 2.2); };
const keelAt = (S, z) => { const e = z / (S.len / 2); return S.keel + (-S.keel * 0.85) * Math.pow(Math.min(1, Math.abs(e)), 3); };
// Three masts, each with four yards: [height, half width] for the course, topsail, topgallant and royal.
const MASTS = [
  { z: 0.185, top: 0.47, yards: [[0.165, 0.104], [0.272, 0.088], [0.362, 0.068], [0.43, 0.05]] },
  { z: -0.005, top: 0.5, yards: [[0.176, 0.112], [0.287, 0.094], [0.382, 0.073], [0.457, 0.054]] },
  { z: -0.19, top: 0.42, yards: [[0.152, 0.088], [0.247, 0.075], [0.327, 0.058], [0.392, 0.042]] },
];
const SS = 1.5;                // she is built at this scale in her frame (all her measures above are before it)
const SHIP_H = 0.52 * SS;      // her height to the main truck (the paint is laid in from the water up to there)
// The sails: [kind (0 square, 1 a jib, 2 the spanker), group (the mast whose yards brace it), corners: foot left, foot
// right, head right, head left as [x, y, z], and the order they are let fall in]
function sailList() {
  const out = [];
  MASTS.forEach((m, mi) => {
    for (let k = mi === 2 ? 1 : 0; k < 4; k++) {
      const [hy, hw] = m.yards[k], fy = k === 0 ? 0.083 : m.yards[k - 1][0] + 0.007, fw = k === 0 ? hw * 1.0 : m.yards[k - 1][1] * 0.96, z = m.z + 0.009;
      // (the topsails first, then the topgallants, the courses, the royals: as a crew working down from aloft would not,
      // but as the eye reads best, the big middle ones first)
      const ord = [2, 0, 1, 3][k] * 3 + mi;
      out.push({ kind: 0, g: mi, c: [[-fw, fy, z], [fw, fy, z], [hw * 0.93, hy - 0.006, z], [-hw * 0.93, hy - 0.006, z]], ord });
    }
  });
  // the jibs: tack on the bowsprit, head up the fore stay, clew aft and low
  out.push({ kind: 1, g: -1, c: [[0, 0.083, 0.425], [0, 0.11, 0.285], [0, 0.338, 0.2], [0, 0.338, 0.2]], ord: 12 });
  out.push({ kind: 1, g: -1, c: [[0, 0.092, 0.49], [0, 0.13, 0.33], [0, 0.405, 0.2], [0, 0.405, 0.2]], ord: 13 });
  // the spanker: luff up the mizzen, foot along its boom, head along its gaff
  out.push({ kind: 2, g: -1, c: [[0, 0.09, -0.205], [0, 0.094, -0.375], [0, 0.265, -0.33], [0, 0.245, -0.205]], ord: 14 });
  return out;
}
const SAILS = sailList();
const NS = SAILS.length;

// ---------------------------------------------------------------- the city on the near bank: his roofs
// One tumbling mass of them, as he saw it from a roof: no rows and no streets. It is made of knots of two or three
// houses each, overlapping their neighbours and turned a little every way; a knot is one part of the rig, laid in
// with the others nearest the river first. [u, o (out from the wall), order laid in, the heights of its houses, how
// many; the yellow warehouse is the first house of its knot, and a gable end towards you the last of some]
const KNOTS = [
  // left of the picture's middle: the waterfront, tallest, the yellow warehouse among them as he has it by the river;
  // then the roofs going back from it, lower and lower towards you
  { u: -1.04, o: 0.99, ord: 0, h: [0.09, 0.14], n: 3 },
  { u: -0.72, o: 0.96, ord: 0, h: [0.09, 0.13], n: 3 },
  { u: -0.43, o: 1.0, ord: 1, h: [0.08, 0.12], n: 3, yellow: true },
  { u: -0.13, o: 0.98, ord: 1, h: [0.08, 0.12], n: 2, gable: true },
  { u: -0.95, o: 1.24, ord: 2, h: [0.06, 0.1], n: 3 },
  { u: -0.62, o: 1.3, ord: 2, h: [0.06, 0.1], n: 3, gable: true },
  { u: -0.3, o: 1.27, ord: 3, h: [0.05, 0.09], n: 2 },
  { u: 0.04, o: 1.21, ord: 2, h: [0.05, 0.09], n: 2 },
  // right, behind the wharf: lower, the ship's masts standing up among them as his do
  { u: 0.44, o: 1.19, ord: 1, h: [0.06, 0.1], n: 2 },
  { u: 0.8, o: 1.24, ord: 1, h: [0.06, 0.1], n: 3, gable: true },
  { u: 1.16, o: 1.19, ord: 2, h: [0.06, 0.11], n: 3 },
  { u: 1.5, o: 1.25, ord: 3, h: [0.05, 0.09], n: 2 },
];
// (the room's pools of light lie a centimetre over the floor and pale whatever is lower: so the houses stand on the
// dark of their streets just above them, and their walls go down behind it)
const LIFT = 0.014;
const QUAY = { u0: 0.22, u1: 1.66, o0: 0.775, o1: 1.0, h: 0.028 };
const BOLLARDS = [0.45, 0.66, 1.06, 1.27];

// ---------------------------------------------------------------- his colours, off the canvas
const GROUND = ['#373027', '#43382c', '#3a382d', '#494435', '#4a3a2d', '#5b3c2c'];
const SMOKE = ['#aca6b8', '#9c98ac', '#8e8aa0', '#827e94'];
const TSMOKE = ['#2c2a24', '#3f3c33', '#5a584c', '#7a7a6a'];

// ---------------------------------------------------------------- his strokes, made once
// One small tile shared by the rig and the sails (r: the tone of each dab, g: which way its colour is pulled, b and a:
// soft unevenness, coarse and fine), so their shaders read a texture instead of working out noise (a phone's GPU is
// slow at noise and quick at textures).
function tileNoise(R, w, h, fx, fy) {
  const g = Float32Array.from({ length: fx * fy }, () => R()), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const ty0 = y / h * fy, iy = Math.floor(ty0), ty = ty0 - iy, sy = ty * ty * (3 - 2 * ty), r0 = (iy % fy) * fx, r1 = ((iy + 1) % fy) * fx;
    for (let x = 0; x < w; x++) {
      const tx0 = x / w * fx, ix = Math.floor(tx0), tx = tx0 - ix, sx = tx * tx * (3 - 2 * tx), c0 = ix % fx, c1 = (ix + 1) % fx;
      const a = g[r0 + c0] + (g[r0 + c1] - g[r0 + c0]) * sx, b = g[r1 + c0] + (g[r1 + c1] - g[r1 + c0]) * sx;
      out[y * w + x] = a + (b - a) * sy;
    }
  }
  return out;
}
// dabs rasterised onto a w × h tile that wraps: each a loaded stroke, rounder at its head, dragged out at its tail;
// put(index, along 0..1, across -1..1, the dab) paints a pixel of it
function dabsInto(R, w, h, count, len, wid, tilt, make, put) {
  for (let i = 0; i < count; i++) {
    const cx = R() * w, cy = R() * h, a = (R() - 0.5) * 2 * tilt, l = len[0] + (len[1] - len[0]) * R(), wd = wid[0] + (wid[1] - wid[0]) * R(), ca = Math.cos(a), sa = Math.sin(a), d = make(R, cx, cy);
    if (!d) continue;
    const ex = Math.ceil(Math.abs(ca) * l + Math.abs(sa) * wd), ey = Math.ceil(Math.abs(sa) * l + Math.abs(ca) * wd), x0 = Math.floor(cx), y0 = Math.floor(cy);
    for (let dy = -ey; dy <= ey; dy++) for (let dx = -ex; dx <= ex; dx++) {
      const u = (dx * ca + dy * sa) / l, v = (-dx * sa + dy * ca) / wd, taper = u < 0 ? 1 : 1 - 0.55 * u * u;
      if (u * u + (v * v) / (taper * taper) > 1) continue;
      const px = ((x0 + dx) % w + w) % w, py = ((y0 + dy) % h + h) % h;
      put(py * w + px, u * 0.5 + 0.5, v, d);
    }
  }
}
// The river, painted once: his level strokes in a grey sea-green, with grey and silver in it, the light of the sky in them near the far
// side and the city's dark in them by the near bank (u across the sheet, repeating, so it can drift; v out from the
// wall). And its shape: r, where there is water (a body of it, thinning at every edge into separate strokes, so it
// has no outline); g, a soft unevenness for the gust's ragged front and the laying in.
const RIVER = [['#58745f', 3], ['#627f69', 3], ['#708a76', 2], ['#4a6454', 2.2], ['#5e6c66', 1.4], ['#728274', 1.0], ['#92a692', 1.0], ['#b0bea8', 0.4], ['#526e5e', 1.4], ['#3c5446', 1.2]];
const RIVER_FAR = [['#b8b48e', 1], ['#c4c09c', 0.5], ['#a8b6a0', 1.2], ['#9aac98', 1]], RIVER_NEAR = [['#3c4a42', 1.5], ['#464a40', 1], ['#4a4438', 0.8], ['#384640', 1.2]];
function riverTexture(R) {
  const W = 1024, H = 256, pick = list => { let t = 0; for (const q of list) t += q[1]; let r = R() * t; for (const q of list) if ((r -= q[1]) <= 0) return q[0]; return list[0][0]; };
  const tex = canvasTexture(W, H, g => {
    g.fillStyle = '#56705e'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
    for (let i = 0; i < 7000; i++) {
      const y = R() * H, v = y / H, x = R() * W, len = 8 + 26 * R() * (v < 0.3 ? 1.5 : 1), wd = 1.6 + 2.6 * R();
      const hex = v < 0.28 && R() < 0.35 * (1 - v / 0.28) + 0.05 ? pick(RIVER_FAR) : v > 0.62 && R() < (v - 0.62) * 1.6 ? pick(RIVER_NEAR) : pick(RIVER);
      g.strokeStyle = hex; g.globalAlpha = 0.45 + 0.4 * R(); g.lineWidth = wd;
      const dy = (R() - 0.5) * 1.5;
      for (const ox of [0, -W, W]) { if (x + ox + len < 0 || x + ox - len > W) continue; g.beginPath(); g.moveTo(x + ox - len / 2, y); g.lineTo(x + ox + len / 2, y + dy); g.stroke(); }
    }
    g.globalAlpha = 1;
  });
  tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
function riverShape(R) {
  const W = 1024, H = 256, D = new Uint8Array(W * H * 4), u0 = SHEET[0], du = SHEET[2] - SHEET[0], o0 = SHEET[1], dov = SHEET[3] - SHEET[1];
  const nz = tileNoise(R, W, H, 24, 6), nz2 = tileNoise(R, W, H, 64, 16);
  // how far inside the water a point is (metres): from the wall's foot, the near bank and the two ends
  const inside = (u, o) => Math.min((o + 0.01) * 2.0, nearEdgeU(u) - o, (u + 1.5) * 0.45, (1.7 - u) * 0.45);
  const M = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const o = o0 + (y + 0.5) / H * dov; for (let x = 0; x < W; x++) { const u = u0 + (x + 0.5) / W * du, i = y * W + x, d = inside(u, o) - 0.03 * (nz2[i] - 0.5); M[i] = sm(d, 0.07, 0.12); D[i * 4 + 1] = Math.round(255 * (0.7 * nz[i] + 0.3 * nz2[i])); } }
  // at the edges, his strokes: level dashes thinning out, the outermost a stroke or two alone on the floor
  const pxU = W / du, pxO = H / dov;
  dabsInto(R, W, H, 2600, [0.025 * pxU, 0.07 * pxU], [0.004 * pxO, 0.008 * pxO], 0.06, (R2, cx, cy) => {
    const d = inside(u0 + cx / pxU, o0 + cy / pxO); return d > -0.06 && d < 0.13 && R2() < sm(d, -0.07, 0.1) ? { a: 0.75 + 0.25 * R2() } : null;
  }, (i, al, ac, dd) => { M[i] = Math.max(M[i], dd.a * (1 - 0.35 * al)); });
  for (let i = 0; i < W * H; i++) D[i * 4] = Math.round(255 * M[i]);
  const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
let _strokeTile = null;
function strokeTile() {
  if (_strokeTile) return _strokeTile;
  const n = 256, R = rng(16546), D = new Uint8Array(n * n * 4), B = tileNoise(R, n, n, 8, 8), A = tileNoise(R, n, n, 32, 32), A2 = tileNoise(R, n, n, 16, 16);
  for (let i = 0; i < n * n; i++) { D[i * 4] = 128; D[i * 4 + 1] = 128; D[i * 4 + 2] = Math.round(255 * B[i]); D[i * 4 + 3] = Math.round(255 * (0.6 * A[i] + 0.4 * A2[i])); }
  dabsInto(R, n, n, 2600, [7, 17], [2.2, 4.2], 0.3, R2 => ({ t: 0.1 + 0.9 * Math.pow(R2(), 0.8), h: R2() }), (i, al, ac, d) => { D[i * 4] = Math.round(255 * Math.min(1, d.t * (1.08 - 0.16 * al) + 0.05 * (1 - Math.abs(ac)))); D[i * 4 + 1] = Math.round(255 * d.h); });
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (_strokeTile = t);
}

// ---------------------------------------------------------------- geometry, painted
// Every part of the rig has a position, a normal, a colour (his light is in it: from the left, low and gold) and
// aFace: where on its face each point is (x, y in metres, the face's w and h; h < 0 when its foot is ragged too), so
// the shader can break each edge into the ragged ends of strokes.
class Geo {
  constructor() { this.p = []; this.c = []; this.f = []; this.faces = []; this.rec = false; }
  tri(a, b, c, ca, cb, cc, fa, fb, fc) {
    for (const [p, k, f] of [[a, ca, fa], [b, cb, fb], [c, cc, fc]]) { this.p.push(p[0], p[1], p[2]); this.c.push(k.r, k.g, k.b); this.f.push(f[0], f[1], f[2], f[3]); }
  }
  // corners: foot left, foot right, head right, head left (as seen from outside); w, h the face's size
  quad(p0, p1, p2, p3, c0, c1, c2, c3, w, h) {
    const H = Math.abs(h), f0 = [0, 0, w, h], f1 = [w, 0, w, h], f2 = [w, H, w, h], f3 = [0, H, w, h];
    this.tri(p0, p1, p2, c0, c1, c2, f0, f1, f2); this.tri(p0, p2, p3, c0, c2, c3, f0, f2, f3);
    if (this.rec) this.faces.push({ p0, p1, p2, p3, c0, c2, w, h: H });
  }
  // a dab of his paint lying a hair proud of a surface: centre p, along a and up b (unit, in the surface), out n;
  // w × h; ragged all round (so it is a blob of paint, and where it hangs over an edge it breaks the edge)
  leaf(p, a, b, n, w, h, k0, k1, lift = 0.0022) {
    const o = [p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift], at = (x, y) => [o[0] + a[0] * x + b[0] * y, o[1] + a[1] * x + b[1] * y, o[2] + a[2] * x + b[2] * y];
    const rec = this.rec; this.rec = false;
    this.quad(at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2), k0, k0, k1, k1, w, -h);
    this.rec = rec;
  }
  // a geometry from three (non-indexed, with colours), not ragged
  add(g) {
    const p = g.attributes.position.array, c = g.attributes.color.array;
    for (let i = 0; i < p.length; i += 3) { this.p.push(p[i], p[i + 1], p[i + 2]); this.c.push(c[i], c[i + 1], c[i + 2]); this.f.push(1, 1, 2, 2); }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aFace', new THREE.Float32BufferAttribute(this.f, 4)); g.computeVertexNormals();
    return g;
  }
}
// A tapering pole from a to b ([x, y, z]), its lit side to the light (L, a unit Vector3 in the same frame)
function pole(a, b, r0, r1, base, lit, dark, Lt, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true).toNonIndexed();
  g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z);
  g.computeVertexNormals();
  const n = g.attributes.normal, col = new Float32Array(n.count * 3), k = new THREE.Color(), nv = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { nv.fromBufferAttribute(n, i); const l = nv.dot(Lt); k.copy(dark).lerp(base, sm(l, -0.6, 0.1)).lerp(lit, sm(l, 0.2, 0.9)); col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// A box from (x0, y0, z0) to (x1, y1, z1), each face its own tone (fn(face) -> [foot colour, head colour]), its top
// edges ragged; the top face ragged all round.
function boxInto(G, x0, x1, y0, y1, z0, z1, fn, { top = true, back = true } = {}) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  let [a, b] = fn('front'); G.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], a, a, b, b, w, h);
  [a, b] = fn('left'); G.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], a, a, b, b, d, h);
  [a, b] = fn('right'); G.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], a, a, b, b, d, h);
  if (back) { [a, b] = fn('back'); G.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], a, a, b, b, w, h); }
  if (top) { [a, b] = fn('top'); G.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], a, a, b, b, w, -d); }
}
// A shell of his strokes over the faces a part has recorded: n dabs, more where a face is bigger; a third of them on an
// edge (most on the top edge), half over it, so no edge of a house is ever a ruled line. tint(face, s, t, R) gives
// each its colour: the face's own at that height, pulled to one of his.
const _v = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], _n3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const _x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function shell(G, R, n, size, tint, turn = 0.5) {
  const F = G.faces; if (!F.length) return;
  const area = F.map(f => f.w * f.h), tot = area.reduce((x, y) => x + y, 0);
  for (let i = 0; i < n; i++) {
    let r = R() * tot, fi = 0; while (fi < F.length - 1 && (r -= area[fi]) > 0) fi++;
    const f = F[fi], A = _v(f.p0, f.p1), Bv = _v(f.p0, f.p3), a0 = _n3(A), b0 = _n3(Bv), nn = _n3(_x3(A, Bv));
    let sx = R(), ty = R(); const ed = R();
    if (ed < 0.18) ty = 1; else if (ed < 0.26) sx = 0; else if (ed < 0.34) sx = 1;
    const pt = [f.p0[0] + A[0] * sx + Bv[0] * ty, f.p0[1] + A[1] * sx + Bv[1] * ty, f.p0[2] + A[2] * sx + Bv[2] * ty];
    // (turned a little in the face: his dabs are never quite level)
    const an = (R() - 0.5) * turn + (R() < 0.12 * turn ? Math.PI / 2 : 0), ca = Math.cos(an), sa = Math.sin(an);
    const a = [a0[0] * ca + b0[0] * sa, a0[1] * ca + b0[1] * sa, a0[2] * ca + b0[2] * sa], b = [b0[0] * ca - a0[0] * sa, b0[1] * ca - a0[1] * sa, b0[2] * ca - a0[2] * sa];
    const w = Math.min(size[0] + (size[1] - size[0]) * R(), f.w * 0.9 + 0.01), h = size[2] + (size[3] - size[2]) * R();
    const k = tint(f, sx, ty, R, nn);
    G.leaf(pt, a, b, nn, w, h, k, k.clone().multiplyScalar(1.06), 0.0018 + 0.0012 * R());
  }
}
// A hull lofted from stern to bow (Sisley's tow, src/life/58984-landscape-along-the-seine.js, is lofted the same way)
function hullInto(G, S, paint, nu = 36, nv = 10) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= nu; i++) {
    const e = i / nu * 2 - 1, z = e * S.len / 2, hb = halfBeam(S, z) + 0.0006, top = deckAt(S, z), yb = keelAt(S, z);
    for (let j = 0; j <= nv; j++) {
      const a = j / nv * Math.PI, cs = Math.cos(a), sn = Math.sin(a), y = yb + (top - yb) * Math.pow(sn, 0.22);
      pos.push(hb * Math.sign(cs) * Math.pow(Math.abs(cs), 0.35), y, z); paint(e, y / top, cs, c); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  G.add(g.toNonIndexed());
  // her deck, a little under the rail, in planks
  const N = 18;
  for (let i = 0; i < N; i++) {
    const za = (i / N * 2 - 1) * S.len / 2 * 0.985, zb = ((i + 1) / N * 2 - 1) * S.len / 2 * 0.985, ya = deckAt(S, za) - 0.006, yb2 = deckAt(S, zb) - 0.006, ha = halfBeam(S, za) * 0.93, hb2 = halfBeam(S, zb) * 0.93;
    const ca = paint(9, za / (S.len / 2), 0, new THREE.Color()), cb = paint(9, zb / (S.len / 2), 0, new THREE.Color());
    G.quad([-ha, ya, za], [ha, ya, za], [hb2, yb2, zb], [-hb2, yb2, zb], ca, ca, cb, cb, 1, 2);
  }
}

// ---------------------------------------------------------------- one of his houses
// In its own frame (x along the wall, z out, y up), into H: its walls and roof; on some, a part carried up higher, so
// no outline is one rectangle; a parapet broken into lengths; his dabs over all of it, and more of them standing proud
// along its roofline and at its corners; a few windows; its chimney stacks, dabbed too, a dark pot on each. Returns the
// tops of its pots. B: { w, d, h, roof, wall, step, ch: [[x, z]], win }; P: { k, WALLS, ROOFS, DAB, street }.
function houseInto(H, B, R, P) {
  const { k, DAB } = P, wc = P.WALLS[B.wall], rc = P.ROOFS[Math.floor(R() * P.ROOFS.length)], j = 0.92 + 0.16 * R();
  const hw = B.w / 2, hd = B.d / 2;
  const tone = f => {
    const base = f === 'front' ? wc[0] : f === 'left' ? wc[1] : f === 'right' ? wc[2] : f === 'back' ? wc[3] : rc[0];
    const top = f === 'top' ? rc[1] : base.clone().multiplyScalar(1.06 * j), foot = f === 'top' ? rc[0] : base.clone().multiplyScalar(0.62 * j);
    return [foot, top];
  };
  const tops = [];      // the flat roofs: [x0, x1, z0, z1, y]
  let y1 = B.h;
  H.rec = true;
  boxInto(H, -hw, hw, -LIFT - 0.004, B.h, -hd, hd, tone, { top: B.roof === 'flat' });
  if (B.roof === 'flat') {
    tops.push([-hw, hw, -hd, hd, B.h]);
    // part of it carried up higher: a back building, a stair tower
    if (B.step) {
      const left = R() < 0.5, f = 0.3 + 0.3 * R(), x0 = left ? -hw : hw - B.w * f, x1 = left ? -hw + B.w * f : hw, z0 = -hd, z1 = hd - B.d * (0.25 + 0.35 * R()), yt = B.h + 0.022 + 0.04 * R();
      boxInto(H, x0, x1, B.h - 0.002, yt, z0, z1, tone);
      tops.push([x0, x1, z0, z1, yt]); y1 = yt;
    }
    // a parapet along the front, in lengths of different heights, lit along its top
    for (let x = -hw - 0.004; x < hw - 0.008;) {
      const l = Math.min(hw + 0.004 - x, 0.05 + 0.08 * R()), yt = B.h + 0.006 + 0.014 * R();
      boxInto(H, x, x + l, B.h - 0.002, yt, hd - 0.012, hd + 0.005, f => f === 'top' ? [k('#6a4a3a'), k('#9a7452')] : f === 'front' ? [wc[0].clone().multiplyScalar(0.7), wc[1]] : tone(f));
      x += l;
    }
    // a bulkhead or a skylight
    if (R() < 0.6) { const x = (R() - 0.5) * B.w * 0.5; boxInto(H, x - 0.025, x + 0.025, B.h, B.h + 0.02, -hd * 0.6, -hd * 0.6 + 0.045, f => f === 'top' ? [rc[1], rc[3]] : tone(f)); }
  } else if (B.roof === 'ridge') {
    // a pitched roof, its ridge along the wall: the slope towards you, the slope away, and the two gable ends
    const rh = B.d * 0.42, y0 = B.h; y1 = B.h + rh;
    H.quad([-hw - 0.006, y0, hd + 0.008], [hw + 0.006, y0, hd + 0.008], [hw + 0.006, y1, 0], [-hw - 0.006, y1, 0], rc[0], rc[0], rc[1], rc[1], B.w + 0.012, Math.hypot(rh, hd));
    H.quad([hw + 0.006, y0, -hd - 0.008], [-hw - 0.006, y0, -hd - 0.008], [-hw - 0.006, y1, 0], [hw + 0.006, y1, 0], rc[2], rc[2], rc[0], rc[0], B.w + 0.012, Math.hypot(rh, hd));
    const gl = wc[1], gr = wc[2];
    H.tri([-hw, y0, hd], [-hw, y0, -hd], [-hw, y1, 0], gl, gl, gl.clone().multiplyScalar(1.05), [0, 0, B.d, 1], [B.d, 0, B.d, 1], [B.d / 2, 0.5, B.d, 1]);
    H.tri([hw, y0, -hd], [hw, y0, hd], [hw, y1, 0], gr, gr, gr, [0, 0, B.d, 1], [B.d, 0, B.d, 1], [B.d / 2, 0.5, B.d, 1]);
  } else {
    // a gable end towards you: the two slopes go back from it, the light on the left one
    const rh = B.w * 0.45, y0 = B.h; y1 = B.h + rh;
    H.quad([-hw - 0.008, y0, hd + 0.006], [-hw - 0.008, y0, -hd - 0.006], [0, y1, -hd - 0.006], [0, y1, hd + 0.006], rc[1], rc[1], rc[3], rc[3], B.d + 0.012, Math.hypot(rh, hw));
    H.quad([hw + 0.008, y0, -hd - 0.006], [hw + 0.008, y0, hd + 0.006], [0, y1, hd + 0.006], [0, y1, -hd - 0.006], rc[2], rc[2], rc[0], rc[0], B.d + 0.012, Math.hypot(rh, hw));
    const gf = wc[0].clone().multiplyScalar(1.04), gb = wc[3];
    H.tri([-hw, y0, hd], [hw, y0, hd], [0, y1, hd], gf, gf, gf.clone().multiplyScalar(1.1), [0, 0, B.w, 1], [B.w, 0, B.w, 1], [B.w / 2, 0.5, B.w, 1]);
    H.tri([hw, y0, -hd], [-hw, y0, -hd], [0, y1, -hd], gb, gb, gb, [0, 0, B.w, 1], [B.w, 0, B.w, 1], [B.w / 2, 0.5, B.w, 1]);
  }
  // his strokes over all of it: rust, ochre and plum on the walls; the roofs plum, umber and rust, ochre where the low
  // sun is on them and light along their ridges. Where they hang over an edge the box is gone.
  const roofDab = (pick, ty) => (ty > 0.93 && pick < 0.45 ? DAB.ridge : pick < 0.32 ? DAB.plum : pick < 0.55 ? DAB.umber : pick < 0.75 ? DAB.rust : pick < 0.86 ? DAB.umber : DAB.dark);
  const tint = (f, sx, ty, R2, nn) => {
    const roof = nn[1] > 0.3, base = f.c0.clone().lerp(f.c2, ty), pick = R2();
    const to = roof ? roofDab(pick, ty) : (pick < 0.22 ? DAB.rust : pick < 0.42 ? DAB.plum : pick < 0.52 ? DAB.umber : pick < 0.66 ? DAB.dark : null);
    const k2 = base.multiplyScalar(0.86 + 0.28 * R2()); return to ? k2.lerp(to, (roof ? 0.3 : 0.14) + (roof ? 0.27 : 0.2) * R2()) : k2;
  };
  H.rec = false;
  const area = H.faces.reduce((a, f) => a + f.w * f.h, 0);
  shell(H, R, Math.round(40 + 1300 * area), [0.024, 0.055, 0.01, 0.022], tint, 0.7);
  // his dabs standing proud of the outline: along the roofline, the ridge and the rakes, and at the corners, each in
  // the plane of its face and half above its edge (so no edge of a house is ever a ruled line against what is behind)
  const proud = (a0, a1, n, s0, s1, cnt, lit) => {
    const A = _v(a0, a1), len = Math.hypot(A[0], A[1], A[2]), a = _n3(A); let b = _n3(_x3(n, a)); if (b[1] < 0) b = [-b[0], -b[1], -b[2]];
    for (let i = 0; i < cnt; i++) {
      const s = (i + 0.5 + (R() - 0.5) * 0.9) / cnt, w = s0[0] + (s0[1] - s0[0]) * R(), h = s1[0] + (s1[1] - s1[0]) * R(), off = h * (0.12 + 0.3 * R());
      const pt = [a0[0] + A[0] * s + b[0] * off, a0[1] + A[1] * s + b[1] * off, a0[2] + A[2] * s + b[2] * off], pick = R();
      const kc = rc[pick < 0.5 ? 0 : 2].clone().lerp(lit && pick > 0.82 ? DAB.ochre : roofDab(R(), 0.5), 0.35 + 0.3 * R()).multiplyScalar(0.85 + 0.3 * R());
      H.leaf(pt, a, b, n, w, h, kc, kc.clone().multiplyScalar(1.08), 0.0016);
    }
  };
  const per = l => Math.max(1, Math.round(l / 0.03)), SW = [0.016, 0.04], SH = [0.012, 0.028];
  if (B.roof === 'flat') {
    for (const [x0, x1, z0, z1, y] of tops) {
      proud([x1, y, z0], [x0, y, z0], [0, 0, -1], SW, SH, per(x1 - x0), false);
      proud([x0, y, z0], [x0, y, z1], [-1, 0, 0], SW, SH, per(z1 - z0), true);
      proud([x1, y, z1], [x1, y, z0], [1, 0, 0], SW, SH, per(z1 - z0), false);
    }
    proud([-hw, B.h + 0.014, hd + 0.005], [hw, B.h + 0.014, hd + 0.005], [0, 0, 1], SW, [0.01, 0.02], per(B.w), true);
  } else if (B.roof === 'ridge') {
    proud([-hw, y1, 0], [hw, y1, 0], [0, 0, 1], SW, SH, per(B.w), true);
    for (const sx of [-1, 1]) { proud([sx * hw, B.h, hd], [sx * hw, y1, 0], [sx, 0, 0], SW, SH, per(B.d * 0.6), sx < 0); proud([sx * hw, y1, 0], [sx * hw, B.h, -hd], [sx, 0, 0], SW, SH, per(B.d * 0.6), sx < 0); }
  } else {
    proud([0, y1, hd], [0, y1, -hd], [1, 0, 0], SW, SH, per(B.d), true);
    for (const sz of [-1, 1]) { proud([-hw, B.h, sz * hd], [0, y1, sz * hd], [0, 0, sz], SW, SH, per(B.w * 0.6), true); proud([0, y1, sz * hd], [hw, B.h, sz * hd], [0, 0, sz], SW, SH, per(B.w * 0.6), false); }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const ys = [B.h * (0.15 + 0.7 * R()), B.h * (0.15 + 0.7 * R())];
    for (const y of ys) { const wv = 0.014 + 0.016 * R(), kc = wc[sz > 0 ? 0 : 3].clone().lerp(R() < 0.5 ? DAB.rust : DAB.dark, 0.3 * R()).multiplyScalar(0.8 + 0.3 * R()); H.leaf([sx * hw, y, sz * hd], [1, 0, 0], [0, 1, 0], [0, 0, sz], wv, 0.012 + 0.012 * R(), kc, kc, 0.0016); }
  }
  // the dark of the street round its foot, in a few broad flat strokes
  for (const [ax, az, len, ox, oz] of [[1, 0, B.w, 0, hd], [1, 0, B.w, 0, -hd], [0, 1, B.d, hw, 0], [0, 1, B.d, -hw, 0]]) {
    const nx = ox ? Math.sign(ox) : 0, nz = oz ? Math.sign(oz) : 0;
    for (let i = 0, cnt = Math.max(2, Math.round((len + 0.04) / 0.04)); i < cnt; i++) {
      const s = ((i + 0.5) / cnt - 0.5) * (len + 0.04), out = 0.003 + 0.006 * R(), kc = P.street[Math.floor(R() * P.street.length)].clone().multiplyScalar(0.85 + 0.3 * R());
      H.leaf([ox + ax * s + nx * out, -0.0015, oz + az * s + nz * out], [ax, 0, az], [nx, 0, nz], [0, 1, 0], 0.03 + 0.025 * R(), 0.014 + 0.01 * R(), kc, kc, 0);
    }
  }
  // the windows: a few touches where the sun is in the glass, and a dark one or two; never rows
  for (let wi = 0, nw = B.win || 1 + Math.floor(R() * 2.5); wi < nw; wi++) {
    const front = R() < 0.6, along = front ? B.w : B.d, f = (R() - 0.5) * along * 0.75, y = B.h * (0.3 + 0.55 * R()), lit = R() < (front ? 0.45 : 0.7);
    const kc = (lit ? DAB.win : DAB.glass).clone().multiplyScalar(0.85 + 0.3 * R()), ww = 0.011 + 0.008 * R(), wh = 0.014 + 0.008 * R();
    if (front) H.leaf([f, y, hd], [1, 0, 0], [0, 1, 0], [0, 0, 1], ww, wh, kc, kc, 0.0035);
    else H.leaf([-hw, y, f], [0, 0, -1], [0, 1, 0], [-1, 0, 0], ww, wh, kc, kc, 0.0035);
  }
  // the chimney stacks: brick in his strokes, lit on the left, a dark pot on top
  const pots = [];
  H.faces = []; H.rec = true;
  for (const [cx, cz] of B.ch) {
    let y0 = B.h;
    if (B.roof === 'flat') { for (const [x0, x1, z0, z1, y] of tops) if (cx > x0 && cx < x1 && cz > z0 && cz < z1) y0 = Math.max(y0, y); }
    else if (B.roof === 'ridge') y0 = B.h + B.d * 0.42 * (1 - Math.abs(cz) / hd);
    else y0 = B.h + B.w * 0.45 * (1 - Math.abs(cx) / hw);
    const yt = y0 + 0.03 + 0.03 * R(), s = 0.011 + 0.006 * R(), s2 = s * (0.8 + 0.4 * R());
    boxInto(H, cx - s, cx + s, y0 - 0.012, yt, cz - s2, cz + s2, f => f === 'top' ? [k('#2a2220'), k('#3a2e28')] : f === 'left' ? [wc[1].clone().multiplyScalar(0.8), wc[1].clone().multiplyScalar(1.15)] : tone(f));
    const ps = s * 0.4;
    H.rec = false;
    boxInto(H, cx - ps, cx + ps, yt - 0.002, yt + 0.006 + 0.005 * R(), cz - ps, cz + ps, f => f === 'left' ? [k('#5a4232'), k('#7a5a40')] : f === 'top' ? [k('#241c18'), k('#241c18')] : [k('#3a2c24'), k('#4a382c')]);
    H.rec = true;
    pots.push([cx, yt + 0.008, cz]);
  }
  H.rec = false;
  if (B.ch.length) shell(H, R, 14 * B.ch.length, [0.008, 0.016, 0.004, 0.008], (f, sx, ty, R2, nn) => {
    const pick = R2(), base = f.c0.clone().lerp(f.c2, ty).multiplyScalar(0.85 + 0.3 * R2());
    return base.lerp(pick < 0.35 ? DAB.rust : pick < 0.6 ? DAB.plum : pick < 0.8 ? DAB.umber : DAB.dark, 0.25 + 0.3 * R2());
  });
  H.faces = [];
  return pots;
}
// H's points into G, turned by yaw about the up and moved to (x, z)
function setInto(G, H, x, z, yaw) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw), P = H.p;
  for (let i = 0; i < P.length; i += 3) G.p.push(x + P[i] * cs + P[i + 2] * sn, P[i + 1], z - P[i] * sn + P[i + 2] * cs);
  for (let i = 0; i < H.c.length; i++) G.c.push(H.c[i]);
  for (let i = 0; i < H.f.length; i++) G.f.push(H.f[i]);
  return (q => [x + q[0] * cs + q[2] * sn, q[1], z - q[0] * sn + q[2] * cs]);
}

// ---------------------------------------------------------------- the rig's paint (one material for every solid thing)
// Unlit: his light is in the vertex colours. The shader scumbles each part in its own frame (so the paint stays put
// as it moves), breaks every edge into the ragged ends of strokes, and lays each part in from the water up as it is
// painted, or takes it out the same way: the per-part colour of the batch carries r, how far it is laid in, and g, one
// over its height.
function rigMaterial(u) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aFace; varying vec4 vFace; varying vec2 vP2; varying float vWy; varying float vNy; varying vec3 vInst;')
      .replace('#include <color_vertex>', `
#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
  vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
  vColor *= color;
#endif
#ifdef USE_BATCHING_COLOR
  vInst = getBatchingColor( getIndirectIndex( gl_DrawID ) );
#else
  vInst = vec3( 1.0 );
#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  vFace = aFace; vNy = normal.y;
  // (where on the tile of strokes: a slant through the part's own space, so every face, top or side, has its dabs and
  // they stay put as the part moves; level dabs on walls, as courses of brick)
  vP2 = vec2(position.x + position.z, position.y - 0.5 * position.z);
  #ifdef USE_BATCHING
  vWy = (modelMatrix * (batchingMatrix * vec4(transformed, 1.0))).y;
  #else
  vWy = (modelMatrix * vec4(transformed, 1.0)).y;
  #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uFloor; uniform sampler2D tStroke; uniform vec3 cRidge; varying vec4 vFace; varying vec2 vP2; varying float vWy; varying float vNy; varying vec3 vInst;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec4 nz = texture2D(tStroke, vP2 * 4.0), dz = texture2D(tStroke, vP2 * 6.5 + 0.37);
    // laid in from the water up (or taken out the same way), raggedly, a lighter wet edge at the front of it
    float hh = (vWy - uFloor) * vInst.g;
    float g = vInst.r * 1.32 - 0.16 - hh - 0.2 * nz.b - 0.08 * nz.a;
    if (g < 0.0) discard;
    // every edge of a face is the ragged end of a stroke (h < 0: its foot too); a small dab is ragged all round
    float fw = vFace.z, fh = abs(vFace.w);
    float e = min(min(vFace.x, fw - vFace.x), fh - vFace.y); if (vFace.w < 0.0) e = min(e, vFace.y);
    float rt = min(0.0065, 0.32 * min(fw, fh));
    if (e < rt * (0.3 + 0.7 * nz.a + 0.3 * (nz.b - 0.5))) discard;
    // (a dab of paint laid over a face is a blob, loaded at its head and dragged thin at its tail)
    if (vFace.w < 0.0 && fh < 0.055) { vec2 q = vFace.xy / vec2(fw, fh) * 2.0 - 1.0; float tp = 1.0 - 0.45 * max(0.0, q.x) * max(0.0, q.x); if (q.x * q.x + q.y * q.y / (tp * tp) > 0.78 + 0.35 * nz.a) discard; }
    // his dabs: the tone of each, and its colour pulled to plum, rust or ochre, as his broken colour is
    vec3 c = diffuseColor.rgb * (0.7 + 0.55 * dz.r);
    float hu = dz.g;
    c *= mix(vec3(1.0), vec3(0.9, 0.82, 0.96), smoothstep(0.2, 0.06, hu));           // plum
    c *= mix(vec3(1.0), vec3(1.04, 0.97, 0.9), smoothstep(0.14, 0.0, abs(hu - 0.45)));   // rust
    c *= mix(vec3(1.0), vec3(1.06, 1.02, 0.9), smoothstep(0.8, 0.95, hu));            // ochre
    // the low sun along a roof's ridge and a wall's top: a broken line of light
    float rid = (1.0 - smoothstep(0.004, 0.02, fh - vFace.y)) * smoothstep(0.25, 0.5, vNy) * step(fh, 1.5) * step(0.0, vFace.w);
    c = mix(c, cRidge * (0.8 + 0.4 * dz.r), rid * smoothstep(0.3, 0.7, dz.r) * 0.8);
    c *= 1.0 + 0.35 * (1.0 - smoothstep(0.0, 0.05, g)) * step(vInst.r, 0.995);
    diffuseColor.rgb = c * vInst.b;
  }`);
  };
  m.customProgramCacheKey = () => 'ranger-brooklyn-rig2';
  return m;
}

// ---------------------------------------------------------------- the sails: one mesh, worked out in its shader
// Each sail is a sheet of cloth whose four corners are uniforms (in the ship's frame). Furled it is a roll along its
// yard (or its stay, or its mast); let fall, it drops and hangs in folds and stirs; filled, it bellies out to leeward
// and the yards come round to the wind. The light is worked out from the cloth's own curve: gold where the low sun is
// on it, a cool grey-blue where it is not.
const NU = 9, NV = 8;
const PSEG = 14;                // a plume of smoke is one card bent up its length in this many pieces
const GL = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const SHEET = [-1.6, -0.04, 1.8, 0.92];      // the river's sheet: u0, o0, u1, o1
// the river's near bank, out from the wall, along it (under the wharf and the houses; it runs in at either end)
const nearEdgeU = u => 0.8 + 0.035 * Math.sin(u * 7.1) + 0.02 * Math.sin(u * 17.3 + 1.3) - (u < -1.25 ? (u + 1.25) * -1.6 : 0) - (u > 1.55 ? (u - 1.55) * 3 : 0);
function sailGeometry() {
  const pos = [], aS = [], idx = [];
  let base = 0;
  for (let s = 0; s < NS; s++) {
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { pos.push(0, 0, 0); aS.push(s, i / NU, j / NV); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = base + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    base += (NU + 1) * (NV + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  return g;
}
function sailMaterial(u) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    const decl = `uniform vec4 uC[${NS * 4}]; uniform vec4 uSt[${NS}]; uniform vec3 uBrace; uniform float uTime, uRev, uFloor, uHs; uniform vec3 uLd;`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${decl}
attribute vec3 aS; varying vec3 vN; varying vec2 vUV; varying float vLo; varying float vFi; varying vec2 vWH; varying float vS; varying float vHw; varying vec3 vSp;
vec3 sailAt(int s, float u, float v) {
  vec4 c0 = uC[s * 4], c1 = uC[s * 4 + 1], c2 = uC[s * 4 + 2], c3 = uC[s * 4 + 3];
  vec4 st = uSt[s]; float kind = c0.w, lo = st.x, fi = st.y;
  vec3 p, f;
  // furled: all its cloth bundled in a lumpy roll, on top of and under its yard (a jib's along its stay, the spanker's
  // against its mast): the grid goes round the roll (v) and along it (u)
  {
    vec3 a0 = kind < 0.5 ? c3.xyz : c3.xyz, a1 = kind < 0.5 ? c2.xyz : c0.xyz, ax = normalize(a1 - a0);
    vec3 n1 = kind < 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), n2 = normalize(cross(ax, n1));
    float th = v * 6.2832, lump = 0.75 + 0.25 * sin(u * 23.0 + c1.w * 5.0) + 0.2 * sin(u * 9.0 + c1.w), r = (kind < 0.5 ? 0.0095 : 0.007) * (0.45 + 0.55 * sin(3.1416 * (0.04 + 0.92 * u))) * lump;
    vec3 ctr = mix(a0, a1, kind < 0.5 ? u : u * 0.92) - n1 * (kind < 0.5 ? r * 0.55 : 0.0) + n2 * (kind < 0.5 ? 0.003 : r * 0.6);
    f = ctr + r * (cos(th) * n1 + sin(th) * n2 * 1.15) * (1.0 + 0.12 * sin(th * 3.0 + u * 17.0));
  }
  if (kind < 0.5) {
    // square: let fall, it drops to its foot
    p = mix(mix(c3.xyz, c2.xyz, u), mix(c0.xyz, c1.xyz, u), v * max(lo, 0.08));
  } else {
    // a jib down its stay, the spanker against its mast
    float dw = v * max(lo, 0.08);
    p = mix(mix(c3.xyz, c2.xyz, dw), mix(c0.xyz, c1.xyz, dw), u);
  }
  p = mix(f, p, smoothstep(0.0, 0.35, lo));
  float H = length(c3.xyz - c0.xyz), W = length(c2.xyz - c3.xyz), hw = c0.w < 0.5 ? 1.0 : 0.0;
  vec3 bd = kind < 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
  // hanging slack in its gear: folds, and a stir in them
  float slack = lo * (1.0 - fi), x = 2.0 * u - 1.0;
  p += bd * slack * ((0.007 * sin(u * 10.0 + c1.w * 3.0) + 0.006 * sin(v * 7.0 + u * 4.0 + uTime * st.z)) * (0.25 + v));
  if (kind < 0.5) p.x *= 1.0 - slack * 0.06 * v;
  // full: the belly, deepest low in the middle, and the leeches curling
  float bel = kind < 0.5 ? (1.0 - x * x * 0.85) * sin(3.1416 * (0.1 + 0.9 * v)) : sin(3.1416 * u) * sin(3.1416 * (0.15 + 0.85 * v));
  p += bd * fi * bel * (kind < 0.5 ? 0.26 * H : 0.17 * W) * (1.0 + st.w * 0.015 * sin(uTime * 9.0 + u * 5.0));
  // the yards come round to the wind
  if (kind < 0.5) { float a = c2.w < 0.5 ? uBrace.x : c2.w < 1.5 ? uBrace.y : uBrace.z, mz = c3.w; vec2 d = vec2(p.x, p.z - mz); p.x = d.x * cos(a) + d.y * sin(a); p.z = mz - d.x * sin(a) + d.y * cos(a); }
  return p;
}`).replace('#include <begin_vertex>', `
  int si = int(aS.x + 0.5);
  vec3 transformed = sailAt(si, aS.y, aS.z);
  vec3 pu = sailAt(si, aS.y + 0.02, aS.z) - transformed, pv = sailAt(si, aS.y, aS.z + 0.02) - transformed;
  vN = normalize(mat3(modelMatrix) * normalize(cross(pv, pu)));
  vUV = aS.yz; vLo = uSt[si].x; vFi = uSt[si].y; vS = aS.x;
  { vec4 c0 = uC[si * 4], c2 = uC[si * 4 + 2], c3 = uC[si * 4 + 3]; vWH = vec2(length(c2.xyz - c3.xyz), length(c3.xyz - c0.xyz)); vHw = c0.w; }
  vSp = transformed;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  vSp = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uRev, uFloor, uHs, uGold; uniform sampler2D tStroke; uniform vec3 uLd, cLit, cMid, cShade, cRoll; varying vec3 vN; varying vec2 vUV; varying float vLo; varying float vFi; varying vec2 vWH; varying float vS; varying float vHw; varying vec3 vSp;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec2 q = vUV * vec2(1.0, 0.7) + vS * 0.37;
    vec4 nz = texture2D(tStroke, q * 0.8), dz = texture2D(tStroke, vec2(vUV.x * vWH.x, vUV.y * vWH.y) * 5.0 + vS * 0.21);
    // laid in with the ship, from the water up
    float g = uRev * 1.32 - 0.16 - (vSp.y - uFloor) * uHs - 0.2 * nz.b - 0.08 * nz.a;
    if (g < 0.0) discard;
    // the edges of the cloth: never a ruled line (furled, it is a roll, and has none)
    float w = vWH.x, h = max(vWH.y * vLo, 0.05);
    float e = min(min(vUV.x, 1.0 - vUV.x) * w, min(vUV.y, 1.0 - vUV.y) * h * (vHw < 0.5 ? 1.0 : 3.0));
    if (vHw > 0.5) e = min(vUV.x, 1.0 - vUV.x) * w * 0.5 + min(vUV.y, 1.0 - vUV.y) * vWH.y * 0.5;
    if (vLo > 0.3 && e < 0.004 * (0.4 + nz.a)) discard;
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    float l = dot(n, uLd), k = smoothstep(-0.35, 0.85, l);
    vec3 c = mix(cShade, cMid, smoothstep(0.0, 0.5, k));
    c = mix(c, cLit, smoothstep(0.4, 1.0, k) * (0.15 + 0.85 * uGold * vFi));
    c *= mix(0.82, 1.0, max(vFi, 1.0 - vLo));
    // furled, a roll of his cream and umber
    // furled, a bundle of his cream and umber, lit along its top, its folds dark
    c = mix(cRoll * (0.6 + 0.7 * smoothstep(-0.4, 0.8, l)) * (0.75 + 0.45 * dz.r), c, smoothstep(0.15, 0.6, vLo));
    // the cloth in his strokes, broken, a lighter loaded touch here and there, the leeches a little darker
    c *= 0.74 + 0.4 * dz.r + 0.12 * (nz.b - 0.5) - 0.06 * smoothstep(0.82, 1.0, abs(2.0 * vUV.x - 1.0));
    c *= mix(vec3(1.0), vec3(0.93, 0.92, 1.04), smoothstep(0.2, 0.06, dz.g));
    c *= 1.0 + 0.35 * (1.0 - smoothstep(0.0, 0.05, g)) * step(uRev, 0.995);
    diffuseColor.rgb = c;
  }`);
  };
  m.customProgramCacheKey = () => 'ranger-brooklyn-sails';
  return m;
}

lifeFor(16545, {
  title: /^Brooklyn Bridge/,
  word: 'sail',
  stage: { out: 1.6, half: 1.7, cam: { dist: 2.4, height: 0.8, side: 0.36, fov: 60, lookU: 0.3, lookOut: 0.45, lookH: 0.92, floorOut: 0.95 } },
  wake: 2, ret: 2.2,

  build(L) {
    const P0 = L.pal, col = (h, a = 0.15) => P0.near(h, a);
    this.col = col;
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3();
    this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.qt = new THREE.Quaternion(); this.s3 = new THREE.Vector3(1, 1, 1); this.sc3 = new THREE.Vector3(1, 1, 1); this.m4 = new THREE.Matrix4(); this.m5 = new THREE.Matrix4();
    this.kc = new THREE.Color(); this.ic = new THREE.Color();
    this.calm = false; this.told = -1; this.bT = 0;
    // his light: low, from the left of the picture, a little from the room and from above
    this.Lw = new THREE.Vector3().addScaledVector(this.T3, -0.7).addScaledVector(this.N3, 0.45).addScaledVector(this.UP, 0.55).normalize();
    this.ship = { M: new THREE.Matrix4(), u: BERTH[0], o: BERTH[1], du: -1, dv: 0, rev: 0, sp: 0, roll: 0 };
    this.tug = { M: new THREE.Matrix4(), u: TUG_OUT[0], o: TUG_OUT[1], du: -1, dv: 0, rev: 0, sp: 0 };
    this.makePaths();
    this.buildRig(L, col);
    this.buildSails(L, col);
    this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.lap = L.voice().loop({ lp: 900, hp: 220 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- her way out, worked out once
  makePaths() {
    const c = new THREE.CatmullRomCurve3(RUN.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
    const N = 256, T = new Float32Array((N + 1) * 4), v = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { c.getPointAt(i / N, v); c.getTangentAt(i / N, d); T[i * 4] = v.x; T[i * 4 + 1] = v.z; T[i * 4 + 2] = d.x; T[i * 4 + 3] = d.z; }
    const len = c.getLength();
    this.run = {
      len,
      at(s, o) {
        const q = clamp01(s / len) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, j = i * 4;
        o.u = T[j] + (T[j + 4] - T[j]) * f; o.o = T[j + 1] + (T[j + 5] - T[j + 1]) * f; o.du = T[j + 2] + (T[j + 6] - T[j + 2]) * f; o.dv = T[j + 3] + (T[j + 7] - T[j + 3]) * f;
        if (s > len) { o.u += o.du * (s - len); o.o += o.dv * (s - len); }
        return o;
      },
    };
    // how far she has run under sail by cycle time c: her speed comes up over a second and a half once she fills
    const HZ = 60, n = Math.ceil((P - C.fill) * HZ) + 2, S = this.runS = new Float32Array(n); let s = 0;
    for (let i = 0; i < n; i++) { S[i] = s; const t = C.fill + i / HZ; s += C.vmax * sm(t, C.fill + 0.05, C.fill + 1.6) / HZ; }
    this.sAt = cc => { if (cc <= C.fill) return 0; const f = (cc - C.fill) * HZ, i = Math.min(n - 2, Math.floor(f)); return S[i] + (S[i + 1] - S[i]) * Math.min(1, f - i); };
    // (when she is three-quarters gone into the strokes at the wall's foot: the chimneys' smoke comes back from then)
    this.tClear = P - 1.4; for (let cc = C.fill; cc < P; cc += 1 / HZ) if (sm(this.sAt(cc), len - 0.62, len - 0.04) >= 0.75) { this.tClear = cc; break; }
    this.q = { u: 0, o: 0, du: 0, dv: 0 };
  },

  // ---------------------------------------------------------------- the rig: the city, the wharf, the ship, the tug
  buildRig(L, col) {
    this.ru = { uFloor: { value: L.y }, tStroke: { value: strokeTile() }, cRidge: { value: col('#e0b878', 0.06) } };
    const rig = this.rig = L.rig(40, 110000, rigMaterial(this.ru));
    const R = rng(16545);
    const k = (h, a) => col(h, a == null ? 0.12 : a);
    // (his city is dusky: every brick and roof colour below is taken down in value and in saturation, towards umber and
    // plum, from the colour named; the yellow warehouse, the lit ridges and the windows keep theirs)
    const hsl = { h: 0, s: 0, l: 0 }, dusk = (h, kv = 0.75, ks = 0.65) => { const c = new THREE.Color(h); c.getHSL(hsl); c.setHSL(hsl.h < 0.12 ? hsl.h + (0.09 - hsl.h) * 0.4 : hsl.h, hsl.s * ks, hsl.l * kv); return '#' + c.getHexString(); };
    const kd = (h, a) => k(dusk(h, 0.75, 0.48), a);
    // ---- his buildings: brick in his reds, the faces to the light warm and loaded, the far faces dark
    const Lc = new THREE.Vector3(-0.7, 0.55, 0.45).normalize();      // (in a building's frame: x along the wall, z out)
    const WALLS = {
      brick: ['#5b3c2c', '#7e4e36', '#3a2a22', '#4a3328'].map(h => dusk(h, 0.75, 0.48)), brickL: ['#614533', '#86573a', '#3e2e24', '#503a2c'].map(h => dusk(h, 0.75, 0.48)),
      brickD: ['#4f3528', '#6e4630', '#33261f', '#43302a'].map(h => dusk(h, 0.75, 0.48)), yellow: ['#8a7240', '#a6884a', '#5a4c30', '#6a5a38'].map(h => dusk(h, 0.92, 0.72)),
    };
    // his roofs: dark plum, umber and rust, ochre where the light falls (no green in them)
    const ROOFS = [['#4a3036', '#6a4640', '#2c1c20', '#8a6048'], ['#46322a', '#664634', '#2a1e1a', '#8e6a44'], ['#5a3424', '#784a2c', '#331e16', '#9c7044'], ['#3c2a2c', '#5a3e36', '#22181a', '#7a5a40']];
    const DAB = { rust: kd('#8a4a2e', 0.06), ochre: k('#b08a4a', 0.06), plum: kd('#5a3a46', 0.04), umber: kd('#4a3426', 0.05), dark: k('#2a221e', 0.06), ridge: k('#d8ac6a', 0.05), win: k('#e8b860', 0.04), glass: k('#2a2228', 0.04) };
    const PH = { k, DAB, street: ['#2c241e', '#322820', '#382c22', '#2a221c'].map(h => k(h, 0.04)), WALLS: Object.fromEntries(Object.entries(WALLS).map(([n, l]) => [n, l.map(h => k(h))])), ROOFS: ROOFS.map(l => l.map(h => k(dusk(h, 0.68, 0.48), 0.03))) };
    this.parts = []; this.city = [];
    for (const K of KNOTS) {
      const G = new Geo(), pots = [];
      for (let b = 0; b < K.n; b++) {
        const yel = K.yellow && b === 0, gab = K.gable && b === K.n - 1, rp = R();
        const w = yel ? 0.27 : 0.12 + 0.12 * R(), d = yel ? 0.19 : 0.12 + 0.1 * R(), h = yel ? 0.165 : K.h[0] + (K.h[1] - K.h[0]) * R();
        const roof = yel ? 'flat' : gab ? 'gable' : rp < 0.68 ? 'flat' : rp < 0.92 ? 'ridge' : 'gable';
        const wall = yel ? 'yellow' : ['brick', 'brickL', 'brickD'][Math.floor(R() * 3)];
        const x = (b - (K.n - 1) / 2) * 0.15 + (R() - 0.5) * 0.07, yaw = (R() - 0.5) * 0.32;
        let z = (R() - 0.5) * 0.16;
        // (never into the river, nor onto the wharf; nor further out than the stage)
        const lim = K.u + x > 0.18 ? QUAY.o1 + 0.02 : nearEdgeU(K.u + x) + 0.05, r = Math.max(w, d) * 0.55;
        if (K.o + z - r < lim) z = lim - K.o + r;
        const far = 1.47 + 0.1 * R(); if (K.o + z + r > far) z = far - K.o - r;
        const ch = []; for (let c = 0, nc = 1 + Math.floor(R() * 1.6); c < nc; c++) ch.push([(R() - 0.5) * w * 0.7, roof === 'ridge' ? (R() - 0.5) * d * 0.3 : (R() - 0.5) * d * 0.6]);
        const H = new Geo(), tops = houseInto(H, { w, d, h, roof, wall, step: roof === 'flat' && !yel && R() < 0.6, ch, win: yel ? 7 : 0 }, R, PH);
        const to = setInto(G, H, x, z, yaw);
        for (const q of tops) pots.push(to(q));
      }
      let top = 0; for (let i = 1; i < G.p.length; i += 3) top = Math.max(top, G.p[i]);
      const id = rig.add(rig.geo(G.geo()));
      this.parts.push(id);
      const p = L.floor(K.u, K.o, new THREE.Vector3());
      this.city.push({ B: { u: K.u, o: K.o, ord: K.ord, h: top }, id, x: p.x, z: p.z, ch: pots, r: 0 });
    }
    // ---- the wharf: his dark timber edge to the river, the planks of its deck going back to the street, the posts
    {
      const G = new Geo(), Q = QUAY, w = Q.u1 - Q.u0, d = Q.o1 - Q.o0, hw = w / 2, hd = d / 2;
      const plank = k('#463b30'), plankL = k('#564a3c'), timber = k('#2a221c'), timberL = k('#423629');
      // the deck in planks, laid across the wharf, each its own tone
      const n = 34;
      for (let i = 0; i < n; i++) {
        const x0 = -hw + w * i / n, x1 = -hw + w * (i + 1) / n - 0.002, t = 0.85 + 0.3 * R(), cc = plank.clone().lerp(plankL, R() * 0.8).multiplyScalar(t), cf = cc.clone().multiplyScalar(0.8);
        G.quad([x0, Q.h, hd], [x1, Q.h, hd], [x1, Q.h, -hd], [x0, Q.h, -hd], cf, cf, cc, cc, x1 - x0, -d);
      }
      // the stringer along its edge (towards the river), and the posts standing in the water under it
      boxInto(G, -hw, hw, -0.01, Q.h + 0.006, -hd, -hd + 0.018, f => f === 'top' ? [timberL, timberL] : [timber, timberL], { back: true });
      for (let x = -hw + 0.03; x < hw; x += 0.085 + 0.02 * R()) boxInto(G, x - 0.007, x + 0.007, -0.01, Q.h + 0.004, -hd - 0.008, -hd + 0.004, () => [timber, timberL]);
      for (const bu of BOLLARDS) G.add(pole([bu - (Q.u0 + Q.u1) / 2, Q.h, -hd + 0.03], [bu - (Q.u0 + Q.u1) / 2, Q.h + 0.024, -hd + 0.03], 0.008, 0.007, k('#2a2420'), k('#5a4a3e'), k('#1a1512'), Lc));
      this.iQuay = rig.add(rig.geo(G.geo())); this.parts.push(this.iQuay);
      this.quayP = L.floor((Q.u0 + Q.u1) / 2, (Q.o0 + Q.o1) / 2, new THREE.Vector3());
    }
    // ---- the ground: the street behind the wharf and the waterfront at the left, in his deep browns, a part of its own
    // (laid on the floor in the work's own frame: x along the wall, z out from it)
    {
      const G = new Geo(), GC = GROUND.map(h => k(h, 0.1));
      const lay = (u, o, len, wid, turn, kc) => { const ca = Math.cos(turn), sa = Math.sin(turn); G.leaf([u, LIFT + 0.002, o], [ca, 0, sa], [sa, 0, -ca], [0, 1, 0], len, wid, kc, kc.clone().multiplyScalar(1.1), 0.002); };
      for (let i = 0; i < 26; i++) lay(QUAY.u0 - 0.05 + (QUAY.u1 - QUAY.u0 + 0.05) * R(), QUAY.o1 + 0.01 + 0.07 * R(), 0.08 + 0.08 * R(), 0.03 + 0.02 * R(), (R() - 0.5) * 0.3, GC[Math.floor(R() * GC.length)].clone().multiplyScalar(0.8 + 0.3 * R()));
      for (let i = 0; i < 16; i++) { const u = -1.2 + 1.35 * R(); lay(u, nearEdgeU(u) + 0.02 + 0.1 * R(), 0.08 + 0.08 * R(), 0.03 + 0.02 * R(), (R() - 0.5) * 0.3, GC[Math.floor(R() * GC.length)].clone().multiplyScalar(0.8 + 0.3 * R())); }
      this.iGround = rig.add(rig.geo(G.geo())); this.parts.push(this.iGround);
      this.groundP = L.floor(0, 0, new THREE.Vector3());
    }
    // ---- the ship: a black hull, a line of gold along her sheer where the low sun is on it, red at the water;
    // her deck; three masts and the bowsprit in his ochre, a few dark stays
    const Ls = new THREE.Vector3(0.45, 0.55, 0.65).normalize();     // (his light in her frame, as she heads left)
    {
      const G = new Geo();
      const hullD = k('#1c1716', 0.08), hullM = k('#2c2420', 0.1), hullL = k('#46382e', 0.1), gold = k('#c79c55'), boot = k('#6e3326', 0.12), deck = k('#9a7b52'), deckD = k('#6b5238');
      hullInto(G, SHIP, (e, y, side, c) => {
        if (e > 5) return c.copy(deckD).lerp(deck, 0.5 + 0.5 * Math.sin(y * 9.0)); // (the deck, by z)
        c.copy(hullD).lerp(hullM, sm(y, 0.1, 0.7)).lerp(hullL, 0.5 * sm(y, 0.6, 0.95) * sm(side, -0.2, 0.6));
        if (y > 0.8 && y < 0.92) c.lerp(gold, 0.85 * sm(side, -0.3, 0.4));
        if (y < 0.16) c.lerp(boot, 0.75);
        return c;
      });
      // his strokes laid along her: slate, umber, a violet; the gold along her sheer on the side the sun is on; red at
      // the water
      const HD = [k('#3a4250', 0.04), k('#4a3a30', 0.05), k('#463e52', 0.03), k('#1e1a1a', 0.05), k('#5a4a3c', 0.05), k('#52607a', 0.03)];
      for (let i = 0; i < 170; i++) {
        const z = (R() * 2 - 1) * 0.92 * SHIP.len / 2, sd = R() < 0.6 ? 1 : -1, f = 0.12 + 0.86 * R(), yb = keelAt(SHIP, z), top = deckAt(SHIP, z), y = yb + (top - yb) * f;
        const hb = halfBeam(SHIP, z) * (f > 0.45 ? 1 : 0.75 + 0.55 * f), kc = f > 0.8 && sd > 0 && R() < 0.7 ? gold.clone().multiplyScalar(0.8 + 0.3 * R()) : f < 0.2 ? boot.clone().multiplyScalar(0.8 + 0.3 * R()) : HD[Math.floor(R() * HD.length)].clone().multiplyScalar(0.8 + 0.5 * R());
        const tilt = (R() - 0.5) * 0.12;
        G.leaf([sd * hb, y, z], [0, Math.sin(tilt), Math.cos(tilt)], [0, Math.cos(tilt), -Math.sin(tilt)], [sd, 0, 0], 0.035 + 0.04 * R(), 0.007 + 0.006 * R(), kc, kc, 0.0024);
      }
      // a deckhouse amidships, a little house aft, the wheel
      boxInto(G, -0.03, 0.03, SHIP.free - 0.008, SHIP.free + 0.02, 0.06, 0.13, f => f === 'top' ? [k('#8a7a62'), k('#a89878')] : f === 'right' ? [k('#b7a988'), k('#d8c9a2')] : [k('#6c6250'), k('#958670')]);
      boxInto(G, -0.035, 0.035, SHIP.free - 0.006, SHIP.free + 0.016, -0.31, -0.24, f => f === 'top' ? [k('#7a6a52'), k('#9a8a6a')] : f === 'right' ? [k('#a8987a'), k('#c8b892')] : [k('#5c5244'), k('#857a66')]);
      // the masts, a little raked, and their tops; the bowsprit and jib-boom
      const mast = k('#b08a4e'), mastL = k('#e0b870'), mastD = k('#5e4a2e');
      for (const m of MASTS) {
        G.add(pole([0, SHIP.free - 0.01, m.z], [0, m.top, m.z - 0.012], 0.0062, 0.0026, mast, mastL, mastD, Ls, 7));
        // (the tops: a small platform at the head of each lower mast)
        const ty = (m.yards[0][0] + m.yards[1][0]) / 2 - 0.02;
        boxInto(G, -0.02, 0.02, ty, ty + 0.004, m.z - 0.012, m.z + 0.014, () => [mastD, mast]);
      }
      G.add(pole([0, SHIP.free + 0.012, 0.3], [0, 0.098, 0.53], 0.0055, 0.0025, mast, mastL, mastD, Ls, 6));
      // (his strokes down the masts: light on the sunny side, umber on the other)
      for (const m of MASTS) for (let i = 0; i < 9; i++) {
        const y = SHIP.free + (m.top - SHIP.free) * (0.06 + 0.88 * R()), r = 0.0062 + (0.0026 - 0.0062) * (y - SHIP.free) / (m.top - SHIP.free), sd = R() < 0.65 ? 1 : -1, z = m.z - 0.012 * (y - SHIP.free) / (m.top - SHIP.free);
        const kc = (sd > 0 ? mastL : mastD).clone().multiplyScalar(0.85 + 0.3 * R());
        G.leaf([sd * r, y, z], [0, 1, 0], [0, 0, 1], [sd, 0, 0], 0.025 + 0.03 * R(), 0.004 + 0.002 * R(), kc, kc, 0.0008);
      }
      // the stays: forward from each masthead, down to the bowsprit; and the backstays to her rail
      const rope = k('#2b231c', 0.06), ropeL = k('#4a3c2c', 0.06);
      const stay = (a, b) => G.add(pole(a, b, 0.0014, 0.0012, rope, ropeL, rope, Ls, 3));
      stay([0, 0.338, 0.2], [0, 0.083, 0.425]); stay([0, 0.405, 0.2], [0, 0.092, 0.49]); stay([0, 0.46, 0.18], [0, 0.098, 0.53]);
      stay([0, 0.49, -0.01], [0, 0.29, 0.18]); stay([0, 0.41, -0.195], [0, 0.29, -0.012]);
      for (const m of MASTS) for (const sd of [-1, 1]) { stay([0, m.yards[1][0] - 0.01, m.z], [sd * halfBeam(SHIP, m.z - 0.05) * 0.95, SHIP.free + 0.004, m.z - 0.055]); stay([0, m.yards[2][0] + 0.01, m.z - 0.004], [sd * halfBeam(SHIP, m.z - 0.1) * 0.95, SHIP.free + 0.004, m.z - 0.1]); }
      // the spanker's boom and gaff
      G.add(pole([0, 0.093, -0.2], [0, 0.093, -0.385], 0.003, 0.0024, mast, mastL, mastD, Ls, 5));
      G.add(pole([0, 0.245, -0.2], [0, 0.268, -0.335], 0.0026, 0.002, mast, mastL, mastD, Ls, 5));
      this.iShip = rig.add(rig.geo(G.geo()));
    }
    // the yards of each mast, which come round together to the wind (one part a mast)
    this.iYard = MASTS.map(m => {
      const G = new Geo(), mast = k('#a7834a'), mastL = k('#dcb46c'), mastD = k('#57442a');
      for (const [y, hw] of m.yards) G.add(pole([-hw, y, 0], [hw, y, 0], 0.0026, 0.0026, mast, mastL, mastD, Ls, 5));
      return rig.add(rig.geo(G.geo()));
    });
    // her lines to the wharf, bow and stern (a part each, stretched)
    {
      const G = new Geo(); G.add(pole([0, 0, 0], [0, 1, 0], 0.0018, 0.0018, k('#3a3026'), k('#5a4a38'), k('#2a2218'), new THREE.Vector3(1, 0, 0), 4));
      const gl = rig.geo(G.geo()); this.iLine = [rig.add(gl), rig.add(gl), rig.add(gl)];
    }
    // ---- the tug: black hull, a cream house with dark windows, a tall black funnel with a band, a short mast
    {
      const G = new Geo();
      hullInto(G, TUGH, (e, y, side, c) => {
        if (e > 5) return c.copy(k('#4c3c2e'));
        c.copy(k('#1a1614', 0.08)).lerp(k('#3a2c26', 0.1), sm(y, 0.2, 0.9) * sm(side, -0.2, 0.6));
        if (y > 0.84) c.lerp(k('#6e3326'), 0.55);
        return c;
      }, 24, 8);
      for (let i = 0; i < 30; i++) {
        const z = (R() * 2 - 1) * 0.9 * TUGH.len / 2, sd = R() < 0.5 ? 1 : -1, f = 0.15 + 0.8 * R(), yb = keelAt(TUGH, z), top = deckAt(TUGH, z), y = yb + (top - yb) * f;
        const kc = (f > 0.8 ? k('#6e3326') : [k('#2c3440', 0.05), k('#3a2c24', 0.06), k('#1e1a1a', 0.05)][i % 3]).clone().multiplyScalar(0.8 + 0.4 * R());
        G.leaf([sd * halfBeam(TUGH, z) * (f > 0.45 ? 1 : 0.8), y, z], [0, 0, 1], [0, 1, 0], [sd, 0, 0], 0.02 + 0.02 * R(), 0.004 + 0.003 * R(), kc, kc, 0.0015);
      }
      const cr = f => f === 'top' ? [k('#4a4236'), k('#5a5042')] : f === 'right' ? [k('#a89c7c'), k('#c4b690')] : f === 'front' ? [k('#8c8268'), k('#a89c7c')] : [k('#5e5646'), k('#7a705a')];
      boxInto(G, -0.02, 0.02, TUGH.free - 0.004, TUGH.free + 0.032, 0.0, 0.06, cr);
      boxInto(G, -0.016, 0.016, TUGH.free + 0.032, TUGH.free + 0.05, 0.03, 0.06, cr);
      G.add(pole([0, TUGH.free + 0.02, -0.02], [0, TUGH.free + 0.115, -0.03], 0.0085, 0.008, k('#1a1716'), k('#4a4440'), k('#0e0c0b'), Ls, 8));
      G.add(pole([0, TUGH.free + 0.088, -0.028], [0, TUGH.free + 0.096, -0.029], 0.0089, 0.0089, k('#6e3326'), k('#9a4a30'), k('#3a1a12'), Ls, 8));
      G.add(pole([0, TUGH.free + 0.03, 0.085], [0, TUGH.free + 0.13, 0.08], 0.0022, 0.0014, k('#8a6c44'), k('#c09858'), k('#4a3a24'), Ls, 4));
      this.iTug = rig.add(rig.geo(G.geo()));
    }
    this.boatParts = [this.iShip, ...this.iYard, ...this.iLine, this.iTug];
    // every part laid out of sight to begin with (r = 0), with one over its height
    for (const c of this.city) this.inst(c.id, 0, c.B.h + 0.12);
    this.inst(this.iQuay, 0, 0.06);
    for (const i of this.boatParts) this.inst(i, 0, SHIP_H);
    this.inst(this.iTug, 0, 0.16);
    // the city and the wharf do not move
    for (const c of this.city) rig.put(c.id, c.x, L.y + LIFT, c.z, L.yawOut);
    rig.put(this.iQuay, this.quayP.x, L.y, this.quayP.z, L.yawOut);
    this.inst(this.iGround, 0, 0.06); rig.put(this.iGround, this.groundP.x, L.y, this.groundP.z, L.yawOut);
  },
  // a part's paint: how far it is laid in (0..1), its height, its brightness
  inst(i, r, h, b = 1) { this.ic.setRGB(r, 1 / h, b); this.rig.mesh.setColorAt(i, this.ic); },

  // ---------------------------------------------------------------- the sails
  buildSails(L, col) {
    const C4 = Array.from({ length: NS * 4 }, () => new THREE.Vector4()), ST = Array.from({ length: NS }, () => new THREE.Vector4());
    SAILS.forEach((s, i) => {
      for (let j = 0; j < 4; j++) C4[i * 4 + j].set(s.c[j][0], s.c[j][1], s.c[j][2], 0);
      C4[i * 4].w = s.kind; C4[i * 4 + 1].w = i * 1.7; C4[i * 4 + 2].w = s.g < 0 ? 0 : s.g; C4[i * 4 + 3].w = s.g < 0 ? 0 : MASTS[s.g].z;
    });
    this.su = {
      uC: { value: C4 }, uSt: { value: ST }, uBrace: { value: new THREE.Vector3() }, uTime: { value: 0 }, uRev: { value: 0 }, uFloor: { value: L.y }, uHs: { value: 1 / SHIP_H },
      uLd: { value: this.Lw.clone() }, uGold: { value: 0 }, tStroke: { value: strokeTile() },
      cLit: { value: col('#f2d68c', 0.04) }, cMid: { value: col('#a29e86', 0.08) }, cShade: { value: col('#857c6a', 0.08) }, cRoll: { value: col('#9a8a62', 0.1) },
    };
    const m = this.sails = new THREE.Mesh(sailGeometry(), sailMaterial(this.su));
    m.matrixAutoUpdate = false;
    L.add(m);
  },

  // ---------------------------------------------------------------- his touches: the river, the ground, the windows,
  // the smoke, the people aboard
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 512, g => {
      g.clearRect(0, 0, 512, 512);
      const blob = (x, y, rx, ry, a, lum = 255) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.55, `rgba(${lum},${lum},${lum},${a * 0.55})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
      const cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); f(x, y); g.restore(); };
      const vignette = (X, Y, rx, ry) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.translate(X + 128, Y + 128); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.62, 'rgba(0,0,0,1)'); gr.addColorStop(0.86, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-256, -256, 512, 512); g.restore(); };
      // 0: smoke, and the washes: soft, uneven, torn at the edge
      cell(0, 0, () => { blob(128, 128, 92, 92, 0.55); for (let i = 0; i < 14; i++) blob(128 + (R() - 0.5) * 150, 128 + (R() - 0.5) * 110, 26 + R() * 40, 20 + R() * 28, 0.3); });
      // 1: one level stroke of his: a loaded dash split by the bristles, dragged dry at both ends (red: the ridge)
      cell(256, 0, X => {
        g.lineCap = 'round'; g.filter = 'blur(1.5px)';
        for (let i = 0; i < 40; i++) {
          const yy = 128 + (R() - 0.5) * 150, e = Math.abs(yy - 128) / 80; if (e >= 1) continue;
          const half = 104 * (0.7 + 0.3 * Math.sqrt(1 - e * e)), x0 = X + 128 - half * (0.55 + 0.45 * R()), x1 = X + 128 + half * (0.5 + 0.5 * R());
          const v = Math.floor(165 + 90 * clamp01(0.55 - (yy - 128) / 170 + (R() - 0.5) * 0.45));
          g.strokeStyle = `rgba(${v},${v},${v},${0.5 + 0.5 * R()})`; g.lineWidth = 7 + R() * 11; g.beginPath(); g.moveTo(x0, yy + 10); g.quadraticCurveTo(X + 128, yy - 20 + R() * 12, x1, yy + 8 + (R() - 0.5) * 12); g.stroke();
        }
        g.filter = 'none'; vignette(X, 0, 128, 92);
      });
      // 2: one touch: a soft loaded dab, a few strokes over each other, its edge lost (red: lit to shaded)
      cell(0, 256, () => {
        blob(128, 384, 70, 56, 0.9, 190);
        g.lineCap = 'round'; g.filter = 'blur(3px)';
        for (let i = 0; i < 11; i++) {
          const a = (R() - 0.5) * 0.9, l = 50 + 50 * R(), cx = 128 + (R() - 0.5) * 70, cy = 384 + (R() - 0.5) * 70, dx = Math.cos(a) * l, dy = Math.sin(a) * l;
          const v = Math.floor(130 + 125 * clamp01(0.55 - (cy - 384) / 130 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgba(${v},${v},${v},${0.6 + 0.4 * R()})`; g.lineWidth = 22 + R() * 22; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.quadraticCurveTo(cx + (R() - 0.5) * 20, cy + (R() - 0.5) * 20, cx + dx, cy + dy); g.stroke();
        }
        g.filter = 'none'; vignette(0, 256, 118, 104);
      });
      // 3: a glint: soft and round
      cell(256, 256, X => { blob(X + 128, 384, 96, 96, 1); });
    }, false);
    // what there is, at most (the river, the ground and the windows are painted once, elsewhere: these are what moves)
    const n = this.NC = 96;
    const geo = new THREE.PlaneGeometry(1, 1, 1, PSEG);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol);
    const cu = this.cu = {
      tAtlas: { value: atlas }, tStroke: { value: strokeTile() }, tRiver: { value: riverTexture(rng(16547)) }, tShape: { value: riverShape(rng(16548)) }, uTime: { value: 0 }, uSheet: { value: new THREE.Vector4(SHEET[0], SHEET[1], SHEET[2] - SHEET[0], SHEET[3] - SHEET[1]) },
      uGust: { value: new THREE.Vector3(0, 0, -1) }, uS1: { value: new THREE.Vector4() }, uS2: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector4() }, uCalm: { value: 0 },
      cDarkW: { value: new THREE.Color('#1c2621') }, cGoldW: { value: new THREE.Color('#c8bc94') }, cSilver: { value: new THREE.Color('#c4ccbc') },
      cFoam: { value: new THREE.Color('#e6e6dc') }, cShadW: { value: new THREE.Color('#2c3830') }, cGlass: { value: new THREE.Color('#a4b8a2') },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      // (aInfo: kind, alpha, turn on the screen, laid: 1 when the matrix lays it in the room, 0 when it faces the eye, 2
      // when it is a plume of smoke, whose matrix holds where it goes instead: see plume())
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ; varying vec2 vPl; varying vec2 vCut; uniform float uTime;')
        .replace('#include <project_vertex>', `vec4 mvPosition;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol; vPl = vec2(0.0); vCut = vec2(0.0, 1.0);
  if (aInfo.w > 1.5) {
    // a plume: up from the pot, leaning a little always, bent over and drawn out by the wind the higher it is, a slow
    // sway in it; as wide as it is at that height, turned square to the eye
    vec4 A = instanceMatrix[0], B = instanceMatrix[1], K = instanceMatrix[2]; vec3 base = instanceMatrix[3].xyz;
    float s = position.y + 0.5, wind = K.y;
    vec3 dir = vec3(A.x, 0.0, A.y), side = vec3(-A.y, 0.0, A.x);
    float sway = B.z * s * sin(K.x * 6.2832 + uTime * 0.9 - s * 3.0);
    vec3 c = base + vec3(0.0, A.w * s * (1.0 - 0.35 * wind * s), 0.0) + dir * (A.z * s * s) + side * sway;
    vec3 tg = vec3(0.0, A.w * (1.0 - 0.7 * wind * s), 0.0) + dir * (2.0 * A.z * s) + side * (B.z * sin(K.x * 6.2832 + uTime * 0.9 - s * 3.0));
    vec3 ac = normalize(cross(normalize(tg), normalize(cameraPosition - c)));
    c += ac * position.x * mix(B.x, B.y, s) * (0.3 + 0.7 * smoothstep(0.0, 0.2, s));
    mvPosition = modelViewMatrix * vec4(c, 1.0);
    vPl = vec2(B.w, K.x); vCut = K.wz;
  }
  else if (aInfo.w > 0.5) mvPosition = modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
  else {
    mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
    float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
    mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D tAtlas, tStroke, tRiver, tShape; uniform float uTime, uCalm; uniform vec4 uSheet, uS1, uS2, uK; uniform vec3 uGust;
uniform vec3 cDarkW, cGoldW, cSilver, cFoam, cShadW, cGlass;
varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ; varying vec2 vPl; varying vec2 vCut;
// the water round a boat: under her shadow, at her bow and in her wake, white (S: u, o, du, dv; sp: her speed, on: her paint)
vec3 boat(vec3 c, vec2 m, vec4 S, float hl, float hb, float sp, float on, float n) {
  vec2 d = m - S.xy; float a = dot(d, S.zw), l = abs(d.x * S.w - d.y * S.z);
  c = mix(c, cShadW, 0.55 * on * (1.0 - smoothstep(hl * 0.9, hl * 1.15, abs(a))) * (1.0 - smoothstep(hb * 0.55, hb * 1.3, l)));
  float k = clamp(sp / 0.3, 0.0, 1.0) * on;
  float bow = (1.0 - smoothstep(0.0, 0.05, abs(a - hl * 1.0))) * (1.0 - smoothstep(hb * 0.4, hb * 1.4, l)) + (1.0 - smoothstep(hl * 0.5, hl * 1.05, abs(a - hl * 0.5))) * smoothstep(hb * 0.45, hb * 0.6, l) * (1.0 - smoothstep(hb * 0.6, hb * 1.0, l));
  float ast = -a - hl; float wk = step(0.0, ast) * (1.0 - smoothstep(0.0, 0.7, ast)) * (1.0 - smoothstep(hb * 0.25 + ast * 0.12, hb * 0.45 + ast * 0.2, l));
  float foam = clamp(bow * 0.9 + wk * 0.75, 0.0, 1.0) * smoothstep(0.35, 0.7, n);
  return mix(c, cFoam, foam * k * 0.7);
}`)
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = kd < 1.5 ? vec2(1.0, 1.0) : kd < 2.5 ? vec2(0.0, 1.0) : (kd < 3.5 || kd > 4.5) ? vec2(0.0, 0.0) : vec2(1.0, 0.0);
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.5);
  vec3 c = vCol; float a;
  if (kd < 1.5) a = smoothstep(0.25, 0.75, tx.a) * vInfo.y;                                              // a glint, a lit window's glow
  else if (kd < 2.5) { c = vCol * (0.72 + 0.42 * tx.r); a = smoothstep(0.05, 0.5, tx.a) * vInfo.y; }    // a touch of paint
  else if (kd < 3.5) a = smoothstep(0.04, 0.6, tx.a) * vInfo.y;                                         // smoke
  else if (kd < 4.5) { c = vCol * (0.82 + 0.28 * tx.r); a = smoothstep(0.1, 0.62, tx.a) * vInfo.y; }    // a stroke of the river, or of the ground
  else if (kd < 5.5) a = smoothstep(0.0, 0.9, tx.a) * vInfo.y;                                         // a wash
  else if (kd > 6.5) {
    // a plume of smoke: one soft stroke of his grey-violet, its edges lost, the paint in it going up as the smoke
    // does, thinning as it rises
    float s = vQ.y, x = vQ.x * 2.0 - 1.0;
    vec4 n1 = texture2D(tStroke, vec2(vQ.x * 0.22 + vPl.y, s * 0.45 - vPl.x)), n2 = texture2D(tStroke, vec2(vQ.x * 0.4 + vPl.y * 1.7, s * 0.9 - vPl.x * 1.5));
    float ed = 1.0 - smoothstep(0.3 + 0.3 * n1.b, 0.95, abs(x + 0.35 * (n2.b - 0.5)));
    float body = smoothstep(0.0, 0.07, s) * (1.0 - smoothstep(0.35, 1.0, s + 0.25 * (n1.a - 0.5)));
    a = ed * body * (0.45 + 0.75 * n1.b * (0.6 + 0.6 * n2.r)) * (1.0 - 0.45 * s) * vInfo.y;
    // (once the wind has it, torn into wisps)
    a *= mix(1.0, smoothstep(0.38, 0.68, n2.a + 0.25 * (n1.b - 0.5)), vInfo.z * smoothstep(0.1, 0.45, s));
    // (torn away as she passes behind it: its upper part first, then all of it, as her bow comes up to it)
    a *= 1.0 - vCut.x * mix(smoothstep(0.1, 0.3, s + 0.1 * (n1.a - 0.5)), 1.0, smoothstep(0.45, 0.9, vCut.x));
    // (coming back once she has gone: a fresh puff rising from the pot, the plume growing up behind it)
    float gw = vCut.y * 1.2; a *= 1.0 - smoothstep(gw - 0.18, gw, s + 0.06 * (n1.a - 0.5));
    c = vCol * (0.86 + 0.24 * n2.r);
  }
  else {
    // the river itself: his strokes, painted once, drifting slowly downstream (left); its shape, painted once, still
    vec2 m = uSheet.xy + vQ * uSheet.zw;
    vec4 sh = texture2D(tShape, vQ);
    float drift = uTime * mix(0.012, 0.006, uCalm) / uSheet.z;
    c = texture2D(tRiver, vec2(vQ.x + drift, vQ.y)).rgb;
    // before the wind it lies glassy, the sky's light on it near the far side; the gust's front goes over it a dark
    // ruffled band; behind it, it is broken (a second, finer layer of his strokes over the first) and glitters
    float gd = uGust.z - length((m - uGust.xy) * vec2(1.0, 0.75)) + 0.1 * (sh.g - 0.5), front = uGust.z > 0.0 ? smoothstep(-0.12, 0.03, gd) * (1.0 - smoothstep(0.12, 0.6, gd)) : 0.0, after = uGust.z > 0.0 ? smoothstep(0.15, 0.8, gd) : 0.0;
    float lum = dot(c, vec3(0.3, 0.5, 0.2));
    // (glassy before the wind: lighter, the sky in it, so the dark front reads when it comes)
    c = mix(c, cGlass, 0.14 * (1.0 - clamp(after + front * 1.5, 0.0, 1.0)) * (0.5 + 0.5 * sh.g));
    if (after + front > 0.01) { vec3 c2 = texture2D(tRiver, vec2(vQ.x * 1.9 + drift * 2.6 + 0.31, vQ.y * 0.8 + 0.1)).rgb; c = mix(c, c2 * 0.92, 0.5 * after + 0.3 * front); }
    c = mix(c, cGoldW, smoothstep(0.24, 0.4, lum) * (1.0 - smoothstep(0.05, 0.42, m.y)) * 0.45 * (1.0 - 0.7 * after));
    c = mix(c, cDarkW, 0.92 * front * (0.75 + 0.25 * sh.g));
    c = mix(c, cSilver, smoothstep(0.28, 0.44, lum) * after * (1.0 - uCalm) * (0.35 + 0.35 * sin(uTime * 2.3 + m.x * 9.0 + sh.g * 6.0)));
    c = boat(c, m, uS1, ${GL(SHIP.len / 2 * SS)}, ${GL(SHIP.beam * SS)}, uK.x, uK.y, sh.g);
    c = boat(c, m, uS2, ${GL(TUGH.len / 2)}, ${GL(TUGH.beam)}, uK.z, uK.w, sh.g);
    a = sh.r;
    // laid from the wall's foot outwards as the show begins (vCol.x: how far out it has come); back into it at the end
    a *= smoothstep(0.0, 0.08, vCol.x - m.y - 0.08 * sh.g) * vInfo.y;
  }
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`);
    };
    m.customProgramCacheKey = () => 'ranger-brooklyn-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    this.cM = mesh.instanceMatrix.array; this.n = 0;
    L.add(mesh);

    // ---- the smoke from the chimneys: one soft stroke of his grey-violet to a chimney, going up (and over, once the wind
    // comes); not every chimney has its fire lit, and only those at the back of the city, by the river, and left of the
    // wharf (a plume from the near roofs, or from the houses behind her berth, stands between the eye and her and would
    // draw as a line across her). Each its own height and lean.
    this.SC = SMOKE.map(h => new THREE.Color(h)); this.TC = TSMOKE.map(h => col(h, 0.06));
    this.chim = [];
    for (const c of this.city) for (const ch of c.ch) if (c.B.o + ch[2] < 1.2 && c.B.u + ch[0] < 0.25 && R() < 0.45 && this.chim.length < 7) this.chim.push({ i: this.chim.length, c, x: ch[0], y: ch[1], z: ch[2], ph: R(), rate: 0.5 + 0.3 * R(), big: 0.8 + 0.4 * R(), k: SMOKE.length * R(), hi: R(), lean: R(), turn: R() - 0.5 });
    this.SR = Array.from({ length: 64 }, () => [R(), R(), R(), R()]);
    // ---- the people aboard, as he would put them in: a dark touch, a smaller one for the head, a fleck of light.
    // Three aloft on the yards, letting the sails fall; one at her wheel.
    this.crew = [{ m: 0, k: 1, x: -0.05 }, { m: 1, k: 1, x: 0.05 }, { m: 2, k: 2, x: -0.03 }];
    this.cMan = col('#241d1a', 0.06); this.cMan2 = col('#3a3440', 0.06); this.cHead = col('#1c1614', 0.06); this.cFleck = col('#d8c49a', 0.08);
  },

  // ---------------------------------------------------------------- sound: the bell, the tug's engine, the canvas
  // falling and filling, the water
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.55 : 1, att = calm ? 0.04 : 0.008, ev = [];
    // the tug's engine: from when it comes out to when it goes in; slower and heavier while it pulls
    for (let t = C.tugIn[0] + 0.1, ph = 0; t < C.tugGone;) {
      const pull = t > C.tow[0] && t < C.tow[1] ? 1 : 0, far = t > 4.0 ? 1 - sm(t, 4.0, C.tugGone) : 1;
      if (pull || ph % 2 === 0) ev.push({ t, noise: true, d: 0.12 + 0.08 * pull, vol: (0.008 + 0.009 * pull) * v * far, lp: 420 - 120 * pull, attack: att + 0.01 * pull });
      ev.push({ t, f: 74 - 12 * pull, d: 0.12 + 0.06 * pull, type: 'sine', vol: (0.014 + 0.02 * pull) * v * far, attack: att });
      t += pull ? 0.52 : 0.34; ph++;
    }
    // her bell: two strokes, twice (struck in pairs, as a ship's bell is)
    for (const [dt, vol] of [[0, 1], [0.32, 0.85], [0.95, 0.9], [1.27, 0.8]]) {
      ev.push({ t: C.bell + dt, f: 1046.5, d: calm ? 1.6 : 1.9, type: 'sine', vol: 0.03 * vol * v, attack: calm ? 0.02 : 0.003, over: 2.76, overVol: 0.35 });
    }
    // the lines come off the bollards
    ev.push({ t: C.tow[0] - 0.05, noise: true, d: 0.18, vol: 0.012 * v, bp: 700, q: 2, attack: calm ? 0.04 : 0.01 });
    ev.push({ t: C.tow[0] + 0.2, noise: true, d: 0.14, vol: 0.009 * v, bp: 600, q: 2, attack: calm ? 0.04 : 0.01 });
    // the sails let fall: a soft drop of canvas (every other one: they come close together)
    for (const sl of SAILS) { if (sl.ord % 2) continue; const t = C.loose + this.dropAt(sl.ord); ev.push({ t: t + 0.1, noise: true, d: 0.16, vol: 0.008 * v, bp: 900, q: 1.2, attack: calm ? 0.05 : 0.015 }); }
    // the gust coming over the water, and the sails filling: a deep soft whump, and the yards and masts taking it
    ev.push({ t: C.gust, noise: true, d: 0.9, vol: 0.016 * v, hp: 260, lp: 1600, attack: 0.45 });
    ev.push({ t: C.fill - 0.02, noise: true, d: calm ? 0.6 : 0.38, vol: (calm ? 0.03 : 0.05) * v, lp: 240, attack: calm ? 0.12 : 0.02 });
    ev.push({ t: C.fill, f: 66, d: 0.4, type: 'sine', vol: 0.05 * v, to: 52, attack: calm ? 0.1 : 0.02 });
    ev.push({ t: C.fill + 0.1, f: 104, d: 0.5, type: 'sawtooth', vol: 0.004 * v, to: 132, attack: 0.1 });
    ev.push({ t: C.fill + 0.32, f: 92, d: 0.4, type: 'sawtooth', vol: 0.003 * v, to: 110, attack: 0.1 });
    s.loop(0, P, ev.sort((p, q) => p.t - q.t));
    return s.done();
  },
  // when each sail is let fall, after the first (s)
  dropAt(ord) { return ord * 0.055 + (ord > 11 ? 0.08 : 0); },

  hideAll() {
    this.qr = -1; if (this.city) for (const ci of this.city) ci.set = false;
    this.cards.count = 0; this.cards.visible = false;
    this.rig.mesh.visible = false; this.sails.visible = false;
  },
  start(L, resumed) { if (!resumed) this.hideAll(); this.told = -1; this.band.from(L.t); },
  back(L) { this.bT = L.t; },
  end() { this.hideAll(); this.lap.set(0); },
  reset() { this.hideAll(); this.lap.set(0); this.told = -1; },

  // ---------------------------------------------------------------- cards
  bill(x, y, z, sx, sy, kind, a, rot, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C3 = this.aCol.array;
    M[m] = sx; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = sy; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = rot; I[n * 4 + 3] = 0;
    C3[n * 3] = c.r * k; C3[n * 3 + 1] = c.g * k; C3[n * 3 + 2] = c.b * k;
  },
  // a card laid in the room: its length along (ax, ay, az), its width along (bx, by, bz), both already scaled
  laid(x, y, z, ax, ay, az, bx, by, bz, kind, a, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C3 = this.aCol.array;
    M[m] = ax; M[m + 1] = ay; M[m + 2] = az; M[m + 3] = 0; M[m + 4] = bx; M[m + 5] = by; M[m + 6] = bz; M[m + 7] = 0;
    M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 0; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = 0; I[n * 4 + 3] = 1;
    C3[n * 3] = c.r * k; C3[n * 3 + 1] = c.g * k; C3[n * 3 + 2] = c.b * k;
  },
  // how far a plume standing at (pu, po) and leaning `lean` along the wall is torn away by her at Q: it is carried on to
  // her line from the eye at (cu, co), and set against where her bow and stern are (1 when she is behind it)
  torn(Q, pu, po, lean, cu, co) {
    const kp = co > po + 0.05 ? (co - Q.o) / (co - po) : 1, pr = cu + (pu - cu) * kp, f0 = Q.u + Q.du * 0.82, f1 = Q.u - Q.du * 0.55;
    return 1 - sm(Math.max(0, Math.min(f0, f1) - pr - 0.03, pr - lean * 0.93 * kp - Math.max(f0, f1)), 0.1, 0.45);
  },
  // a plume of smoke from (x, y, z): its way over with the wind on the floor (dx, dz, unit) and how far over it goes by
  // its top, how high it rises, its width at the pot and at the top, its sway, how far its paint has gone up it, its
  // phase, the wind on it (0..1), how far it has grown up from the pot again (0..1), and how much of it is torn away
  plume(x, y, z, dx, dz, lean, rise, w0, w1, sway, flow, ph, wind, grow, a, c, cut = 0) {
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C3 = this.aCol.array;
    M[m] = dx; M[m + 1] = dz; M[m + 2] = lean; M[m + 3] = rise; M[m + 4] = w0; M[m + 5] = w1; M[m + 6] = sway; M[m + 7] = flow;
    M[m + 8] = ph; M[m + 9] = wind; M[m + 10] = grow; M[m + 11] = cut; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = 7; I[n * 4 + 1] = a; I[n * 4 + 2] = wind; I[n * 4 + 3] = 2;
    C3[n * 3] = c.r; C3[n * 3 + 1] = c.g; C3[n * 3 + 2] = c.b;
  },
  // a card on the floor at (u, o): turned `turn` from level along the wall
  floorCard(L, u, o, y, len, wid, turn, kind, a, c, k = 1) {
    const T = this.T3, N = this.N3, cs = Math.cos(turn), sn = Math.sin(turn), dx = cs * T.x + sn * N.x, dz = cs * T.z + sn * N.z;
    L.floor(u, o, this.v);
    this.laid(this.v.x, L.y + y, this.v.z, dx * len, 0, dz * len, dz * wid, 0, -dx * wid, kind, a, c, k);
  },

  // ---------------------------------------------------------------- where the boats are, by cycle time
  shipAt(c, o) {
    if (c <= C.tow[0]) { o.u = BERTH[0]; o.o = BERTH[1]; o.du = -1; o.dv = 0; o.sp = 0; return o; }
    if (c <= C.tow[1]) {
      const f = ease.inOut(ramp(c, C.tow[0], C.tow[1])), f2 = sm(c, C.tow[0], C.tow[1]);
      o.u = lerp(BERTH[0], OFF[0], f); o.o = lerp(BERTH[1], OFF[1], Math.pow(f2, 0.8));
      const turn = 0.12 * Math.sin(Math.PI * f2); o.du = -Math.cos(turn); o.dv = -Math.sin(turn);
      o.sp = 0.25 * Math.sin(Math.PI * f2); return o;
    }
    if (c <= C.fill) { const f = ramp(c, C.tow[1], C.fill); o.u = lerp(OFF[0], LEFT[0], f); o.o = OFF[1]; o.du = -1; o.dv = 0; o.sp = 0.02; return o; }
    const s = this.sAt(c), q = this.run.at(s, this.q);
    o.u = q.u; o.o = q.o; o.du = q.du; o.dv = q.dv; o.sp = C.vmax * sm(c, C.fill + 0.05, C.fill + 1.6); o.s = s;
    return o;
  },
  // the tug: out of the river at the wall's foot, alongside her quarter, with her into the stream, and away again
  // alongside her quarter, on her river side (towards the wall)
  // where the tug lies to tow her: ahead of her bow, a towline's length beyond her jib-boom, a little towards the wall
  ahead(S, o) { const d = TOWD; o.u = S.u + S.du * d - S.dv * 0.04; o.o = S.o + S.dv * d + S.du * 0.04; o.du = S.du; o.dv = S.dv; o.sp = S.sp; return o; },
  tugAt(c, o) {
    if (c <= C.tow[0]) {
      // out of the wall's foot, down the river on her far side, and round to lie ahead of her
      const A = this.ahead(this.shipAt(0, this.sq), this.tq0), f = ease.inOut(ramp(c, C.tugIn[0], C.tugIn[1])), u0 = TUG_OUT[0], o0 = TUG_OUT[1], u1 = 0.72, o1 = 0.14;
      o.u = bez(f, u0, A.u, u1); o.o = bez(f, o0, A.o, o1);
      const du = dz(f, u0, A.u, u1), dv = dz(f, o0, A.o, o1), l = Math.hypot(du, dv) || 1, k = sm(f, 0.6, 1);
      o.du = lerp(du / l, A.du, k); o.dv = lerp(dv / l, A.dv, k); const l2 = Math.hypot(o.du, o.dv) || 1; o.du /= l2; o.dv /= l2;
      o.sp = 0.4 * Math.sin(Math.PI * f) + 0.03;
      return o;
    }
    if (c <= C.tow[1]) return this.ahead(this.shipAt(c, this.sq), o);
    // the line let go: she turns in towards the wall and goes back into the river at its foot, under the picture
    const A = this.ahead(this.shipAt(C.tow[1], this.sq), this.tq0), f = ease.inOut(ramp(c, C.tow[1] + 0.05, C.tugGone)), u1 = A.u + A.du * 0.22, o1 = A.o + A.dv * 0.22, u2 = A.u - 0.26, o2 = 0.02;
    o.u = bez(f, A.u, u2, u1); o.o = bez(f, A.o, o2, o1);
    const du = dz(f, A.u, u2, u1), dv = dz(f, A.o, o2, o1), l = Math.hypot(du, dv) || 1; o.du = du / l; o.dv = dv / l;
    o.sp = 0.3 * Math.sin(Math.PI * Math.min(1, f * 1.3)) + 0.05;
    return o;
  },
  place(L, B, st, pitch, roll, bob, sc = 1) {
    B.u = st.u; B.o = st.o; B.du = st.du; B.dv = st.dv; B.sp = st.sp;
    L.floor(st.u, st.o, this.v); this.v.y = L.y + 0.006 * sc + bob;
    this.e.set(pitch, L.yawOf(st.du, st.dv), roll, 'YXZ'); this.qt.setFromEuler(this.e);
    B.M.compose(this.v, this.qt, this.sc3.set(sc, sc, sc));
  },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) return;
    const R = back ? L.ret : 0, t = showing ? L.t : this.bT + R * L.retDur;
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(t); }
    const gr = back ? ease.inOut(R) : 0, keep = 1 - gr, wob = calm ? 0.5 : 1;
    const cam = L.k.G.camera, v = this.v, T = this.T3, N = this.N3, rig = this.rig;
    const cyc = Math.floor(t / P), c = t - cyc * P;
    if (!this.sq) { this.sq = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.tq0 = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.st = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; this.tt = { u: 0, o: 0, du: 0, dv: 0, sp: 0 }; }

    // ---- the ship
    const S = this.shipAt(c, this.st), run = c > C.fill ? S.s : 0, endGo = c > C.fill ? sm(run, this.run.len - 0.62, this.run.len - 0.04) : 0;
    const fillK = c < C.fill ? 0 : calm ? ease.smooth(ramp(c, C.fill, C.fill + 0.8)) : ease.outBack(ramp(c, C.fill, C.fill + 0.42));
    const heel = (-0.07 * clamp01(fillK) - 0.012 * Math.max(0, fillK - 1) * 8) * wob;
    const surge = c > C.fill ? -0.025 * Math.exp(-(c - C.fill) * 3) * Math.sin((c - C.fill) * 9) * wob : 0;
    const bob = 0.0015 * Math.sin(t * 1.6) * wob, rock = 0.012 * Math.sin(t * 1.15 + 0.7) * wob;
    this.place(L, this.ship, S, surge + 0.006 * Math.sin(t * 1.3) * wob, heel + rock, bob, SS);
    const shipRev = (cyc === 0 ? sm(c, 0.05, 1.5) : sm(c, 0.0, 1.4)) * (1 - endGo) * keep;
    // ---- the tug
    const Tg = this.tugAt(c, this.tt);
    this.place(L, this.tug, Tg, -0.02 * clamp01(Tg.sp * 3) * wob + 0.01 * Math.sin(t * 2.1) * wob, 0.02 * Math.sin(t * 1.7 + 1) * wob, 0.001 * Math.sin(t * 2.3));
    const tugRev = sm(c, C.tugIn[0] - 0.05, C.tugIn[0] + 0.6) * (1 - sm(c, C.tugGone - 0.6, C.tugGone + 0.05)) * keep;

    // ---- the city and the wharf: laid in from the water outwards as the show begins; taken out as it ends
    // (a part's paint is only touched when it changes: once the city is laid in, it costs nothing a frame)
    for (const ci of this.city) {
      const r0 = 0.3 + 0.16 * ci.B.ord, r = Math.min(sm(t, r0, r0 + 1.1), 1 - sm(gr, 0.05 + 0.08 * (4 - ci.B.ord), 0.75 + 0.06 * (4 - ci.B.ord)));
      if (r !== ci.r || !ci.set) { ci.r = r; ci.set = true; this.inst(ci.id, r, ci.B.h + 0.12); rig.show(ci.id, r > 0.002); }
    }
    const qr = Math.min(sm(t, 0.15, 1.1), 1 - sm(gr, 0.2, 0.85));
    if (qr !== this.qr) { this.qr = qr; this.inst(this.iQuay, qr, 0.06); rig.show(this.iQuay, qr > 0.002); this.inst(this.iGround, qr, 0.06); rig.show(this.iGround, qr > 0.002); }
    // ---- the ship's parts
    rig.show(this.iShip, shipRev > 0.002); rig.mat(this.iShip, this.ship.M); this.inst(this.iShip, shipRev, SHIP_H);
    // the yards come round to the wind as the sails fill
    const brace = 0.62 * clamp01(sm(c, C.fill - 0.1, C.fill + 0.7)), braces = this.su.uBrace.value; braces.set(brace, brace * 0.97, brace * 0.94);
    for (let i = 0; i < MASTS.length; i++) {
      const m = MASTS[i], id = this.iYard[i]; rig.show(id, shipRev > 0.002); this.inst(id, shipRev, SHIP_H);
      this.e.set(0, braces.getComponent(i), 0, 'YXZ'); this.qt.setFromEuler(this.e); this.m5.compose(this.a.set(0, 0, m.z), this.qt, this.s3);
      this.m4.multiplyMatrices(this.ship.M, this.m5); rig.mat(id, this.m4);
    }
    // her lines to the wharf: bow and stern, made fast to bollards, until they are let go
    const linesOn = c < C.tow[0] + 0.05 && shipRev > 0.05;
    for (let j = 0; j < 2; j++) {
      const id = this.iLine[j]; rig.show(id, linesOn); if (!linesOn) continue;
      this.inst(id, shipRev, SHIP_H);
      this.a.set(0.04, SHIP.free + 0.006, j ? 0.3 : -0.31).applyMatrix4(this.ship.M);
      const bu = j ? BOLLARDS[1] - 0.04 : BOLLARDS[2] + 0.06; L.floor(bu, QUAY.o0 + 0.03, this.b); this.b.y = L.y + QUAY.h + 0.02;
      // (a line with a little sag in it: two straight pieces would be truer; one, dipped, is enough at this size)
      this.b.sub(this.a); const len = this.b.length(); this.b.normalize();
      this.qt.setFromUnitVectors(this.UP, this.b); this.m4.compose(this.a, this.qt, this.v.set(1, len, 1)); rig.mat(id, this.m4);
    }
    // the towline: from her bow to the tug's stern, from when the tug is ahead of her to when it is let go
    {
      const id = this.iLine[2], on = c > C.tow[0] - 0.25 && c < C.tow[1] && shipRev > 0.05 && tugRev > 0.05; rig.show(id, on);
      if (on) {
        this.inst(id, Math.min(shipRev, tugRev), SHIP_H);
        this.a.set(0, SHIP.free + 0.012, 0.3).applyMatrix4(this.ship.M); this.b.set(0, TUGH.free + 0.014, -0.11).applyMatrix4(this.tug.M);
        // (it is passed and made fast first, lying in a curve; then it comes up straight as she takes the strain)
        const taut = sm(c, C.tow[0] - 0.05, C.tow[0] + 0.2); this.b.y -= 0.012 * (1 - taut);
        this.b.sub(this.a); const len = this.b.length(); this.b.normalize();
        this.qt.setFromUnitVectors(this.UP, this.b); this.m4.compose(this.a, this.qt, this.v.set(1, len, 1)); rig.mat(id, this.m4);
      }
    }
    rig.show(this.iTug, tugRev > 0.002); rig.mat(this.iTug, this.tug.M); this.inst(this.iTug, tugRev, 0.16);
    rig.mesh.visible = true;

    // ---- the sails: furled until they are let fall; then hanging, stirring; then full
    {
      const STv = this.su.uSt.value, gold = sm(c, C.fill, C.fill + (calm ? 1.2 : 0.6));
      for (let i = 0; i < NS; i++) {
        const sl = SAILS[i], t0 = C.loose + this.dropAt(sl.ord), df = (c - t0) / (calm ? 0.65 : 0.45);
        // (dropping: it falls, overshoots a little in its gear and settles)
        const lo = df <= 0 ? 0 : df >= 1 ? 1 : calm ? ease.smooth(df) : Math.min(1.04, ease.outBack(df) * 0.98 + 0.02 * df);
        const fi = c < C.fill ? 0 : calm ? ease.smooth(ramp(c, C.fill + 0.03 * sl.ord / 14, C.fill + 0.9)) : ease.outBack(ramp(c, C.fill + 0.025 * sl.ord / 14, C.fill + 0.38));
        STv[i].set(Math.min(1, lo), fi, (calm ? 2.5 : 5.5) * (1 - 0.6 * fi), calm ? 0 : 1);
      }
      this.su.uTime.value = t; this.su.uRev.value = shipRev; this.su.uGold.value = gold;
      this.sails.matrix.copy(this.ship.M); this.sails.matrixWorldNeedsUpdate = true; this.sails.visible = shipRev > 0.002;
    }

    // ---- the cards
    this.n = 0;
    const wk = keep * sm(t, 0.0, 0.1);
    // the gust: from the picture's foot on the right, out across the river; before it the water lies glassy
    const gc = c - C.gust, gR = gc > 0 ? gc * (calm ? 1.3 : 1.75) : -1, gU = 1.75, gO = 0.25;
    // (her place and heading on the floor, for the water round her)
    const sU = S.u, sO = S.o, hdu = S.du, hdv = S.dv, half = SHIP.len / 2 * SS, beam = SHIP.beam * SS, sp = S.sp * (shipRev > 0.3 ? 1 : 0);
    const tU = Tg.u, tO = Tg.o, tdu = Tg.du, tdv = Tg.dv, tsp = Tg.sp * (tugRev > 0.3 ? 1 : 0);
    // the river: one sheet, his level strokes worked out in its shader
    {
      const cu = this.cu; cu.uTime.value = t; cu.uCalm.value = calm ? 1 : 0;
      cu.uGust.value.set(gU, gO, gR); cu.uS1.value.set(sU, sO, hdu, hdv); cu.uS2.value.set(tU, tO, tdu, tdv); cu.uK.value.set(sp, clamp01(shipRev * 1.5), tsp, clamp01(tugRev * 1.5));
      const front = Math.min(t * 0.75, (keep * 1.2 - 0.1) * 1.0), uc = (SHEET[0] + SHEET[2]) / 2, oc = (SHEET[1] + SHEET[3]) / 2;
      if (front > -0.05 && wk > 0) { L.floor(uc, oc, v); this.kc.setRGB(front, 0, 0); this.laid(v.x, L.y + 0.005, v.z, T.x * (SHEET[2] - SHEET[0]), 0, T.z * (SHEET[2] - SHEET[0]), N.x * (SHEET[3] - SHEET[1]), 0, N.z * (SHEET[3] - SHEET[1]), 6, 1, this.kc); }
    }
    // the people aboard: three aloft until the sails are down, then down the rigging; one at her wheel
    if (shipRev > 0.3) {
      const al = clamp01((shipRev - 0.3) / 0.4), M = this.ship.M;
      for (let i = 0; i < this.crew.length; i++) {
        const cr = this.crew[i];
        const m = MASTS[cr.m], yd = m.yards[cr.k], down = sm(c, C.loose + 0.35 + i * 0.12, C.loose + 0.95 + i * 0.12);
        const y = lerp(yd[0] - 0.006, SHIP.free + 0.008, down), z = m.z - 0.012, x = cr.x * (1 - down * 0.7);
        const k2 = al * (1 - sm(down, 0.85, 1));
        if (k2 > 0.01) this.man(L, M, x, y, z, k2, i % 2 ? this.cMan2 : this.cMan, braces.getComponent(cr.m) * (1 - down), m.z);
      }
      this.man(L, M, 0.0, SHIP.free + 0.004, -0.33, al, this.cMan, 0, 0);
    }
    // the chimneys' smoke: one soft stroke of his grey-violet to a chimney, going up from the pot and leaning a little in
    // the still air, bent over and drawn out once the wind has reached it, thinning as it goes
    {
      const ex = cam.position.x - L.cx, ez = cam.position.z - L.cz, cu = ex * L.tx + ez * L.tz, co = ex * L.nx + ez * L.nz;
      const S2 = c > this.tClear ? this.shipAt(this.tClear, this.sq2 || (this.sq2 = { u: 0, o: 0, du: 0, dv: 0, sp: 0 })) : null;      // (where she was when she had all but gone)
      const SC = this.SC, wx = T.x * SMOKE_WIND[0] + N.x * SMOKE_WIND[1], wz = T.z * SMOKE_WIND[0] + N.z * SMOKE_WIND[1], wl = Math.hypot(wx, wz);
      for (const ch of this.chim) {
        const B = ch.c.B, rv = sm(ch.c.r, 0.7, 1) * wk; if (rv <= 0.01) continue;
        if (!ch.p) { L.floor(B.u + ch.x, B.o + ch.z, v); ch.p = [v.x, L.y + LIFT + ch.y, v.z]; ch.dW = Math.hypot(B.u + ch.x - gU, (B.o + ch.z - gO) * 0.75); }
        // (the wind on it; going round again, it was in the wind at the end of the last sailing, and the air stills over
        // two seconds)
        const wind = 0.3 + 0.7 * Math.max(gR > 0 ? sm(gR - ch.dW, 0, 0.6) : 0, cyc > 0 ? 1 - sm(c, 0, 1.8) : 0), i0 = Math.floor(ch.k) % SC.length;
        // (it rises to between 0.55 and 0.9 m in the still air, under the picture's frame; the wind bends it over, lower,
        // and along the wall, not out over her)
        const rise = 0.55 + 0.35 * ch.hi - (ch.p[1] - L.y), tw = ch.turn * (0.5 - 0.3 * wind), cs = Math.cos(tw), sn = Math.sin(tw);
        const dx = (wx * cs - wz * sn) / wl, dzw = (wx * sn + wz * cs) / wl;
        // (as she comes behind it, seen from where the eye is, it is torn away, its upper part first: where it stands
        // and how far it leans, carried on to her line from the eye, against where her bow and stern are)
        const lean = (0.02 + 0.14 * ch.lean + (0.16 + 0.16 * ch.lean) * wind) * ch.big, pu = B.u + ch.x, po = B.o + ch.z;
        // (once she has all but gone, one that was torn away comes back on its own clock, a little after the last,
        // growing up from its pot; one only partly torn away comes whole again over half a second)
        let cut = 0, grow = 1;
        if (c > this.tClear) { const c0 = this.torn(S2, pu, po, lean, cu, co); if (c0 > 0.9) grow = clamp01((c - this.tClear - 0.75 * ch.ph) / 0.6); else cut = c0 * (1 - sm(c, this.tClear, this.tClear + 0.5)); }
        else if (shipRev > 0.01) cut = this.torn(S, pu, po, lean, cu, co) * (c < 2 ? sm(shipRev, 0.01, 0.35) : 1);      // (as she is laid in at the wharf)
        this.kc.copy(SC[i0]).lerp(SC[(i0 + 1) % SC.length], ch.k - Math.floor(ch.k));
        this.plume(ch.p[0], ch.p[1], ch.p[2], dx, dzw, lean, rise, 0.022 * ch.big, (0.075 - 0.03 * wind) * ch.big, calm ? 0 : 0.02, t * ch.rate * 0.35, ch.ph, wind, grow, 0.2 * (1 - 0.35 * wind) * rv, this.kc, cut);
      }
    }
    // the tug's smoke: dark, a puff to each beat of the engine, lying back from the funnel
    if (tugRev > 0.05) {
      const M = this.tug.M, nb = 5;
      this.a.set(0, TUGH.free + 0.122, -0.03).applyMatrix4(M);
      for (let k = 0; k < nb; k++) {
        const r = this.SR[(40 + k) % 64], life = ((t * 0.9 + k / nb) % 1);
        const wind = gR > 0 ? sm(gR - Math.hypot(Tg.u - gU, (Tg.o - gO) * 0.75), 0, 0.5) : 0;
        const back = (0.02 + 0.22 * life), dx = -this.tug.du * 0.6, dz = -this.tug.dv * 0.6;
        const px = this.a.x + (T.x * (dx + WIND[0] * wind * 0.8) + N.x * (dz + WIND[1] * wind * 0.8)) * back, pz = this.a.z + (T.z * (dx + WIND[0] * wind * 0.8) + N.z * (dz + WIND[1] * wind * 0.8)) * back;
        const py = this.a.y + (0.015 + 0.12 * life) * (1 - 0.4 * wind);
        const size = (0.035 + 0.08 * life) * (0.85 + 0.3 * r[2]), a = 0.5 * sm(life, 0, 0.1) * (1 - sm(life, 0.4, 1)) * tugRev;
        const ci = Math.min(2.99, life * 3.2 + r[3] * 0.4), i0 = Math.floor(ci);
        this.kc.copy(this.TC[i0]).lerp(this.TC[i0 + 1], ci - i0);
        this.bill(px, py, pz, size * 1.5, size, 3, a, (r[0] - 0.5) * 0.7, this.kc);
      }
    }
    this.cards.count = this.n; this.cards.visible = this.n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true;

    // ---- the caption, once a look (the first sailing), as she fills
    if (showing && !L.quiet && c > C.fill && c < C.fill + 1 && this.told < 0) { this.told = cyc; L.k.say('The ship sets sail.', 3); }
    // ---- sound
    // (a tenth of a second at a time is often enough for the sound: the score looks 0.3 s ahead, and the water's lap and
    // the place it comes from change slowly)
    if (!(Math.abs(t - this.sT) < 0.1) || back) {
      this.sT = t;
      if (showing) this.band.play(t, 0.42);
      const near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 11);
      this.lap.set((calm ? 0.6 : 1) * near * keep * (0.002 + 0.006 * clamp01((sp + tsp) / 0.5)), calm ? 0.6 : 0.3);
      L.voice().place(L.cx + L.nx, L.cz + L.nz);
    }
  },
  // a person aboard: a dark touch, a smaller one for the head, a fleck of light on the side the sun is (x, y, z in her
  // frame; a man aloft goes round with his yard)
  man(L, M, x, y, z, al, cBody, yaw, mz) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw), dz = z - mz, xx = x * cs + dz * sn, zz = mz - x * sn + dz * cs;
    const v = this.v.set(xx, y + 0.014, zz).applyMatrix4(M);
    this.bill(v.x, v.y, v.z, 0.016 * SS, 0.03 * SS, 2, al, 0, cBody);
    v.set(xx, y + 0.032, zz).applyMatrix4(M);
    this.bill(v.x, v.y, v.z, 0.011 * SS, 0.011 * SS, 2, al, 0, this.cHead);
    v.set(xx, y + 0.02, zz).applyMatrix4(M);
    this.bill(v.x - this.T3.x * 0.003, v.y, v.z - this.T3.z * 0.003, 0.006 * SS, 0.01 * SS, 2, 0.6 * al, 0, this.cFleck);
  },
});
