// The bird of Bierstadt's Mountain Brook (src/life/146701-mountain-brook.js), and the same bird loose in the rooms
// (src/escape/kingfisher.js): the small bird on the broken branch over the fall. His bird is a few touches, and they are
// a belted kingfisher's: a ragged crest, a big slate-blue head, a white collar right round the neck, a dark band across a
// white breast, a blue-grey back, the dagger of a bill; it stands up on the broken end of the branch over the water, as
// kingfishers do. It is painted here as he paints, tight and small, with his light on it from the upper left: the crown
// and the back caught by it, the white of the breast warm where it is lit and cool grey where it turns away.
//
// It is flat painted cards, not a model: a side card for the body and one for the head (the drawing), and round them
// smaller cards for the other ways it can be seen (from the front, from behind, from above, from below), each fading in
// only as the card before it turns edge-on to the eye, so from every side there is a painting of the bird facing that
// way and never a sliver (those fades are blended, never a scatter of specks). Taking off, the body's drawing turns into
// its flight drawing in the paint itself, and the wings, two cards painted above and below, open out from folded along
// its back; landing, they fold back into it.
//
//   kingfisherAtlas(low)        the texture (1024 px square; 512 on a phone), painted once: KC, its cells
//   kingfisherAtlasJob(low)     the same, a cell at a time (a generator: the show builds in slices)
//   new BirdCards(max)          the cards' buffer (one mesh): add(front, back, fade), set(i, P, X, Y), hide(i), flush()
//   bird = new Kingfisher(C, size)  takes its cards from C; bird.pose(B) puts it where B says (see POSE)
//   birdPaint({ glow })         its material (lit by the room, glowing a little in its own colours; the angle fade; a clip
//                               under the water). Not guarded: L.add() or the escape kit guards it.
import * as THREE from 'three';

const TAU = Math.PI * 2;

// ------------------------------------------------------------------ the atlas --
// Cells in pixels of a 1024 square: [x, y, w, h]. The bird faces +x (to the right) in every side view, up is -y.
export const KC = {
  bodySide: [0, 0, 512, 256], headSide: [512, 0, 256, 256], headFront: [768, 0, 128, 256], headBack: [896, 0, 128, 256],
  flySide: [0, 256, 512, 256], bodyFront: [512, 256, 128, 256], bodyBack: [640, 256, 128, 256], fern: [768, 256, 256, 256],
  wingUp: [0, 512, 512, 256], wingUnder: [512, 512, 512, 256],
  bodyTop: [0, 768, 512, 128], bodyUnder: [0, 896, 512, 128], headTop: [512, 768, 256, 128], headUnder: [512, 896, 256, 128],
  flyTop: [768, 768, 256, 64], flyUnder: [768, 832, 256, 64], drop: [768, 896, 64, 64], streak: [832, 896, 64, 64],
  leaf: [896, 896, 64, 64], spark: [960, 896, 64, 64], water: [768, 960, 256, 64],
};
const ATLAS = 1024;

let _tex = null;
export function kingfisherAtlas(low = false) { if (_tex) return _tex; const j = kingfisherAtlasJob(low); let r; do r = j.next(); while (!r.done); return r.value; }
export function* kingfisherAtlasJob(low = false) {
  if (_tex) return _tex;
  const S = low ? 0.5 : 1, cv = document.createElement('canvas'); cv.width = cv.height = ATLAS * S;
  const g = cv.getContext('2d');
  let seed = 146701; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const P = { g, R, S };
  for (const [name, fn] of Object.entries(PAINT)) {
    const [x, y, w, h] = KC[name]; g.save(); g.scale(S, S); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(P, w, h); g.restore();
    yield;
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
  return (_tex = t);
}

// ---- painting helpers
const rgba = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const mixHex = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), m = (s) => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k); return '#' + ((m(16) << 16) | (m(8) << 8) | m(0)).toString(16).padStart(6, '0'); };
function path(g, pts, close = true) {
  // a smooth closed outline through points (Catmull-Rom as Béziers)
  const n = pts.length; g.beginPath();
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a = close || i > 0 ? p0 : p1, d = close || i < n - 2 ? p3 : p2;
    if (i === 0) g.moveTo(p1[0], p1[1]);
    g.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) g.closePath();
}
// short strokes of paint inside the current clip: n of them, at (x, y) from where(), each turned dir(x, y), coloured col(x, y)
function touches(P, n, where, dir, col, len = [4, 9], wid = [1.6, 3], alpha = [0.55, 0.95]) {
  const { g, R } = P; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const [x, y] = where(R), a = dir(x, y) + (R() - 0.5) * 0.35, l = len[0] + R() * (len[1] - len[0]), c = col(x, y, R);
    if (!c) continue;
    g.strokeStyle = rgba(c, alpha[0] + R() * (alpha[1] - alpha[0])); g.lineWidth = wid[0] + R() * (wid[1] - wid[0]);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (R() - 0.5) * l * 0.25;
    g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x - Math.sin(a) * b, y + Math.cos(a) * b, x + dx, y + dy); g.stroke();
  }
}
function dot(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ell(g, x, y, rx, ry, a, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
// a soft edge: the outline gone over with short strokes of its own colour, some reaching out past it, so it is lost and found
function edge(P, pts, col, n = 90, reach = 2.2) {
  const { g, R } = P, m = pts.length;
  for (let i = 0; i < n; i++) {
    const k = R() * m, j = Math.floor(k), f = k - j, a = pts[j], b = pts[(j + 1) % m];
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.strokeStyle = rgba(typeof col === 'function' ? col(x, y) : col, 0.35 + 0.4 * R()); g.lineWidth = 1 + R() * 1.6; g.lineCap = 'round';
    const l = 3 + R() * 5, o = (R() - 0.35) * reach;
    g.beginPath(); g.moveTo(x - Math.cos(ang) * l / 2 - Math.sin(ang) * o, y - Math.sin(ang) * l / 2 + Math.cos(ang) * o); g.lineTo(x + Math.cos(ang) * l / 2 - Math.sin(ang) * o, y + Math.sin(ang) * l / 2 + Math.cos(ang) * o); g.stroke();
  }
}
const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const box = pts => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };
const inPts = (pts, R) => { const [x0, y0, x1, y1] = box(pts); for (let k = 0; k < 40; k++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (inside(pts, x, y)) return [x, y]; } return [(x0 + x1) / 2, (y0 + y1) / 2]; };

// ---- his colours for the bird (the picture's, a little clearer: it is seen near)
const K = {
  crown: '#2a3038', head: '#3b4552', headL: '#626f7e', crestL: '#808b98',
  back: '#59636e', backL: '#89939e', backD: '#383f48', wing: '#2f353d', wingL: '#4e5864', prim: '#22262c',
  white: '#ebe4d3', whiteL: '#f6f1e4', whiteS: '#bdb8aa', whiteD: '#8f8c82', band: '#4b535d', bandD: '#353b43',
  bill: '#202226', billL: '#5d6062', eye: '#0d0d0e', tail: '#333a44', foot: '#3a3a3a',
};

// The body, side on, perched: horizontal along the cell (the card is pitched to stand it up), head end at the right.
// (Its scale is every side cell's: 17 px to the centimetre, so the head card sits on it at its own size.)
const BODY = [[448, 118], [444, 92], [432, 74], [404, 62], [366, 58], [326, 62], [288, 72], [254, 86], [226, 98], [204, 106], [160, 110], [120, 114], [92, 117], [84, 128], [92, 140], [120, 142], [160, 143], [204, 142], [226, 146], [258, 166], [300, 180], [346, 184], [388, 176], [420, 158], [440, 138]];
const WING = [[432, 84], [404, 68], [362, 66], [318, 74], [278, 88], [240, 102], [196, 116], [150, 127], [138, 131], [164, 135], [214, 140], [262, 148], [316, 152], [362, 146], [400, 128], [424, 106]];
const BACK = [[436, 84], [432, 74], [404, 62], [366, 58], [326, 62], [288, 72], [254, 86], [226, 98], [204, 106], [160, 110], [120, 114], [92, 117], [84, 128], [92, 140], [120, 142], [160, 143], [204, 140], [240, 126], [290, 116], [340, 110], [390, 104], [420, 96]];
// the collar's white, where it comes down the side of the neck between the back and the band
const NAPE = [[450, 120], [446, 90], [436, 76], [420, 88], [396, 104], [404, 118], [430, 120]];
const BAND = [[450, 118], [446, 138], [430, 160], [408, 176], [388, 182], [380, 170], [398, 154], [416, 134], [428, 116]];
const TAIL = [[214, 106], [160, 110], [120, 114], [92, 117], [84, 128], [92, 140], [120, 142], [160, 143], [212, 142]];
// neck: where the head card's pivot sits on this card (cell px)
export const NECK = [436, 100];
// an underpainting: a filled shape, blurred, so the passages melt into each other as his do at this size
function under(g, pts, fill, blur = 2.5) { g.save(); g.filter = `blur(${blur}px)`; path(g, pts); g.fillStyle = fill; g.fill(); g.restore(); }
function paintBody(P, w, h, fly = false) {
  const { g, R } = P;
  // the white underbody, in half shade below, and over it the blue-grey of the back; all clipped to the bird
  g.save(); path(g, BODY); g.clip();
  const gr = g.createLinearGradient(0, 100, 0, 186); gr.addColorStop(0, K.whiteL); gr.addColorStop(0.45, K.white); gr.addColorStop(0.8, K.whiteS); gr.addColorStop(1, K.whiteD);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const bg = g.createLinearGradient(0, 56, 0, 130); bg.addColorStop(0, K.backL); bg.addColorStop(0.35, K.back); bg.addColorStop(1, K.backD);
  under(g, BACK, bg, 2);
  under(g, NAPE, K.white, 2);
  under(g, BAND, K.band, 2);
  under(g, TAIL, K.tail, 1.2);
  // the white breast and belly: soft touches laid along the feathers, warm in the light
  touches(P, 150, R => { const p = inPts(BODY, R); return inside(BACK, p[0], p[1]) || inside(BAND, p[0], p[1]) ? [p[0], 999] : p; }, () => Math.PI + 0.3,
    (x, y, R) => (y > 400 ? null : y > 168 ? (R() < 0.5 ? K.whiteS : K.whiteD) : R() < 0.55 ? K.whiteL : K.white), [5, 10], [1.6, 2.6], [0.25, 0.55]);
  touches(P, 46, R => inPts(BAND, R), () => 2.0, (x, y, R) => (R() < 0.5 ? K.bandD : mixHex(K.band, K.backL, 0.4)), [4, 8], [1.4, 2.2], [0.35, 0.7]);
  // the back's feathers, fine, the light along its top
  touches(P, 170, R => inPts(BACK, R), () => Math.PI + 0.15, (x, y, R) => (y < 72 + Math.max(0, 300 - x) * 0.12 ? (R() < 0.6 ? K.backL : K.crestL) : R() < 0.5 ? K.back : K.backD), [5, 10], [1.3, 2.2], [0.3, 0.65]);
  // the tail: dark, its feathers' edges, small white bars across it
  touches(P, 40, R => inPts(TAIL, R), () => Math.PI + 0.02, (x, y, R) => (y < 122 ? K.wingL : R() < 0.6 ? K.tail : K.prim), [10, 18], [1.2, 2], [0.4, 0.7]);
  for (let i = 0; i < 9; i++) { const x = 96 + i * 12; for (const y of [122, 130, 137]) if (R() < 0.7 && x < 200) ell(g, x + R() * 3, y + R() * 2, 2.4, 1.1, 0.15, rgba(K.white, 0.45 + 0.3 * R())); }
  if (!fly) {
    // the folded wing: darker than the back, the coverts lighter at the shoulder, white spots in rows, the primaries dark
    const wg = g.createLinearGradient(430, 0, 140, 0); wg.addColorStop(0, K.wingL); wg.addColorStop(0.35, K.wing); wg.addColorStop(1, K.prim);
    under(g, WING, wg, 1.4);
    g.save(); path(g, WING); g.clip();
    touches(P, 120, R => inPts(WING, R), () => Math.PI + 0.16, (x, y, R) => (x > 330 && y < 100 ? (R() < 0.5 ? K.backL : K.wingL) : x < 230 ? (R() < 0.7 ? K.prim : K.wing) : R() < 0.6 ? K.wing : K.wingL), [7, 15], [1.3, 2.3], [0.35, 0.7]);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 15; i++) {
      const x = 396 - i * 15 - row * 7 + R() * 4, y = 90 + row * 11 + (396 - x) * 0.085 + R() * 3;
      if (inside(WING, x, y) && R() < (x > 230 ? 0.4 : 0.2)) ell(g, x, y, 1.2 + R() * 0.4, 0.8, 0.25, rgba(K.whiteS, 0.4 + 0.2 * R()));
    }
    // the edges of the long feathers
    for (let i = 0; i < 6; i++) { const y = 118 + i * 3.4, x0 = 330 - i * 22; g.strokeStyle = rgba(K.wingL, 0.45); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y + 8); g.quadraticCurveTo(x0 - 60, y + 6, 150 + i * 6, 128 + i * 1.4); g.stroke(); }
    g.restore();
    edge(P, WING.slice(8), mixHex(K.wing, K.whiteS, 0.3), 36, 1.4);
  } else {
    // in flight the wing is up and out of this card: the flank shows, white under a soft blue-grey shoulder
    under(g, [[430, 100], [400, 90], [340, 96], [280, 110], [300, 124], [360, 122], [420, 118]], mixHex(K.back, K.white, 0.25), 3);
    // seen as it goes over, the underside is in shade: slate along the lower flank and round the vent, the band broad
    // and dark across the breast, the white only a lit stripe down the middle of the side
    g.save(); g.filter = 'blur(6px)';
    path(g, [[450, 118], [430, 150], [380, 180], [300, 190], [230, 170], [200, 140], [260, 128], [340, 122], [420, 116]]); g.fillStyle = rgba(mixHex(K.whiteD, K.back, 0.35), 0.8); g.fill();
    path(g, [[440, 140], [410, 168], [350, 186], [290, 184], [240, 164], [210, 146], [260, 150], [330, 160], [400, 150]]); g.fillStyle = rgba(K.backD, 0.8); g.fill();
    path(g, [[456, 104], [450, 140], [428, 168], [396, 186], [360, 188], [356, 160], [392, 136], [420, 108]]); g.fillStyle = rgba(K.bandD, 0.95); g.fill();
    g.restore();
  }
  // the light round the top of the head end of the back, and the shade along the belly
  g.save(); g.filter = 'blur(3px)'; g.strokeStyle = rgba(K.crestL, 0.55); g.lineWidth = 4; g.beginPath(); g.moveTo(440, 84); g.quadraticCurveTo(400, 56, 330, 62); g.quadraticCurveTo(280, 72, 240, 94); g.stroke();
  g.strokeStyle = rgba('#5a5348', 0.45); g.lineWidth = 9; g.beginPath(); g.moveTo(236, 150); g.quadraticCurveTo(300, 188, 380, 180); g.stroke(); g.restore();
  g.restore();
  edge(P, BODY, (x, y) => (y < 120 || x < 214 ? K.backD : K.whiteS), 110, 2);
}

// The head, side on, facing right: the pivot at the foot of the neck, where it meets the body card.
const HEAD = [[52, 150], [40, 122], [42, 94], [58, 72], [86, 58], [118, 58], [146, 70], [166, 88], [176, 104], [178, 126], [168, 142], [148, 154], [116, 160], [80, 160]];
const CREST = [[48, 104], [22, 96], [36, 86], [14, 76], [38, 70], [26, 54], [52, 60], [56, 44], [74, 56], [96, 50], [104, 58], [118, 58], [92, 66], [64, 78]];
export const HEADPIV = [112, 168];
function paintHead(P) {
  const { g, R } = P;
  // the white collar right round the neck, under the head; the white of the throat comes down into it
  const collar = [[48, 140], [84, 152], [124, 156], [158, 146], [174, 138], [180, 162], [164, 178], [130, 182], [96, 176], [66, 166], [50, 156]];
  g.save(); path(g, collar); g.clip();
  const cg = g.createLinearGradient(0, 144, 0, 202); cg.addColorStop(0, K.whiteL); cg.addColorStop(0.7, K.white); cg.addColorStop(1, K.white);
  g.fillStyle = cg; g.fillRect(0, 0, 256, 256);
  touches(P, 50, R => inPts(collar, R), () => 0.1, (x, y, R) => (R() < 0.6 ? K.whiteL : K.white), [5, 9], [1.4, 2.2], [0.3, 0.6]);
  g.restore(); edge(P, collar.slice(0, 6), K.whiteS, 24, 1.4);
  // the head: slate-blue, darker in the crown and round the eye, its top caught by the light
  g.save(); path(g, HEAD); g.clip();
  const hg = g.createLinearGradient(60, 50, 120, 170); hg.addColorStop(0, K.headL); hg.addColorStop(0.3, K.head); hg.addColorStop(1, K.crown);
  g.fillStyle = hg; g.fillRect(0, 0, 256, 256);
  under(g, [[96, 96], [130, 86], [160, 100], [150, 120], [120, 118]], K.crown, 5);
  touches(P, 150, R => inPts(HEAD, R), (x, y) => Math.atan2(y - 120, x - 100) + Math.PI * 0.55, (x, y, R) => (y < 78 ? (R() < 0.6 ? K.headL : K.crestL) : R() < 0.5 ? K.head : R() < 0.6 ? K.crown : K.headL), [4, 8], [1.3, 2.2], [0.3, 0.65]);
  // the white of the chin and throat, under the bill
  under(g, [[150, 132], [176, 126], [178, 142], [166, 156], [148, 162], [138, 152]], K.white, 1.5);
  g.restore();
  // the crest: a ragged tuft swept back off the crown, lit on top
  g.save(); path(g, CREST); g.clip();
  const crg = g.createLinearGradient(0, 30, 0, 90); crg.addColorStop(0, K.crestL); crg.addColorStop(0.5, K.head); crg.addColorStop(1, K.crown);
  g.fillStyle = crg; g.fillRect(0, 0, 256, 256);
  touches(P, 70, R => inPts(CREST, R), (x, y) => -2.3 + (x - 60) * 0.004, (x, y, R) => (R() < 0.5 ? K.crestL : R() < 0.5 ? K.head : K.crown), [7, 15], [1.3, 2.2], [0.35, 0.7]);
  g.restore();
  edge(P, CREST, K.crown, 50, 2.2);
  edge(P, HEAD, K.crown, 70, 1.8);
  // the eye, its light, and the white spot before it
  // (his eye is a dark touch in the dark of the head, no glint; the pale spot before it small and soft)
  dot(g, 140, 104, 5.2, rgba(K.eye, 0.9));
  g.save(); g.filter = 'blur(1.2px)'; ell(g, 157, 97, 4.6, 3.4, -0.4, rgba(K.whiteS, 0.85)); g.restore();
  // the bill: a long dagger, dark, the lower half greyer at its base, a line of light along the ridge
  g.fillStyle = K.bill; g.beginPath(); g.moveTo(168, 98); g.quadraticCurveTo(210, 106, 252, 120); g.lineTo(252, 122); g.quadraticCurveTo(212, 120, 176, 124); g.closePath(); g.fill();
  const lg = g.createLinearGradient(176, 0, 250, 0); lg.addColorStop(0, K.billL); lg.addColorStop(1, K.bill);
  g.fillStyle = lg; g.beginPath(); g.moveTo(176, 124); g.quadraticCurveTo(214, 120, 250, 122); g.quadraticCurveTo(212, 130, 172, 134); g.closePath(); g.fill();
  g.strokeStyle = rgba('#9aa2a8', 0.55); g.lineWidth = 1.3; g.beginPath(); g.moveTo(172, 99); g.quadraticCurveTo(210, 106, 246, 118); g.stroke();
  g.strokeStyle = rgba('#000000', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(176, 124); g.quadraticCurveTo(214, 121, 250, 122); g.stroke();
}
// The head from in front: the crest a ragged comb on top, the eyes at either side, the white spots before them, the bill
// coming at you as a short dark wedge, the white throat and the collar under it.
function paintHeadFront(P) {
  const { g, R } = P;
  // (the collar a narrow band under the head, in half shade; the head smooth slate, laid in strokes of its own tone)
  const collar = [[18, 146], [64, 154], [110, 146], [114, 174], [64, 184], [14, 174]];
  path(g, collar); g.fillStyle = K.whiteS; g.fill();
  const head = [[10, 120], [12, 84], [28, 58], [64, 48], [100, 58], [116, 84], [118, 120], [104, 148], [64, 160], [24, 148]];
  path(g, head); const gr = g.createLinearGradient(0, 40, 0, 160); gr.addColorStop(0, K.crown); gr.addColorStop(0.5, K.head); gr.addColorStop(1, K.crown); g.fillStyle = gr; g.fill();
  const crest = [[26, 62], [22, 36], [36, 40], [40, 16], [54, 32], [64, 10], [74, 32], [88, 16], [92, 40], [106, 36], [102, 62], [64, 52]];
  path(g, crest); g.fillStyle = K.crown; g.fill();
  g.save(); path(g, head); g.clip(); touches(P, 90, R => inPts(head, R), (x, y) => Math.atan2(y - 110, x - 64) + Math.PI / 2, (x, y, R) => (R() < 0.5 ? K.head : K.crown), [6, 12], [1.6, 2.6], [0.3, 0.55]); g.restore();
  g.save(); path(g, crest); g.clip(); touches(P, 40, R => inPts(crest, R), (x, y) => -Math.PI / 2 + (x - 64) * 0.01, (x, y, R) => (R() < 0.5 ? K.head : K.crown), [8, 14], [1.6, 2.6], [0.35, 0.6]); g.restore();
  edge(P, head, K.crown, 60, 2); edge(P, crest, K.crown, 30, 2);
  // the throat
  const throat = [[48, 132], [80, 132], [86, 146], [64, 156], [42, 146]]; path(g, throat); g.fillStyle = K.whiteS; g.fill(); edge(P, throat, K.head, 24, 1.2);
  // eyes and white spots
  dot(g, 20, 100, 3.6, rgba(K.eye, 0.85)); dot(g, 108, 100, 3.6, rgba(K.eye, 0.85)); g.save(); g.filter = 'blur(1.2px)'; ell(g, 40, 98, 4, 3, 0.3, rgba(K.whiteS, 0.8)); ell(g, 88, 98, 4, 3, -0.3, rgba(K.whiteS, 0.8)); g.restore();
  // the bill, end on: a dark wedge, lit along its ridge
  g.fillStyle = K.bill; g.beginPath(); g.moveTo(50, 106); g.lineTo(78, 106); g.lineTo(66, 140); g.lineTo(62, 140); g.closePath(); g.fill();
  g.strokeStyle = rgba('#9aa2a8', 0.55); g.lineWidth = 1.4; g.beginPath(); g.moveTo(64, 107); g.lineTo(64, 136); g.stroke();
}
function paintHeadBack(P) {
  const { g, R } = P;
  const collar = [[12, 150], [64, 160], [116, 150], [118, 196], [64, 212], [10, 196]];
  path(g, collar); g.fillStyle = K.white; g.fill(); touches(P, 50, R => inPts(collar, R), () => 0, (x, y, R) => (y > 196 ? K.whiteS : K.white), [4, 8], [1.4, 2.2]);
  const head = [[10, 120], [12, 84], [28, 58], [64, 48], [100, 58], [116, 84], [118, 120], [104, 150], [64, 158], [24, 150]];
  path(g, head); g.fillStyle = K.head; g.fill();
  const crest = [[20, 70], [8, 40], [26, 44], [30, 14], [48, 34], [64, 6], [80, 34], [98, 14], [102, 44], [120, 40], [108, 70], [64, 56]];
  path(g, crest); g.fillStyle = K.crown; g.fill();
  g.save(); path(g, head); g.clip(); touches(P, 120, R => inPts(head, R), () => Math.PI / 2, (x, y, R) => (y < 90 ? (R() < 0.5 ? K.headL : K.head) : R() < 0.6 ? K.head : K.crown), [5, 9], [1.4, 2.2]); g.restore();
  g.save(); path(g, crest); g.clip(); touches(P, 60, R => inPts(crest, R), (x, y) => -Math.PI / 2 + (x - 64) * 0.012, (x, y, R) => (R() < 0.5 ? K.crestL : K.crown), [6, 12], [1.4, 2.2]); g.restore();
  edge(P, head, K.crown, 60, 2); edge(P, crest, K.crown, 30, 2);
}
// The body from in front (white throat, the band, white belly, the wings' dark edges at the sides) and from behind.
function paintBodyFront(P) {
  const { g, R } = P;
  const body = [[64, 20], [100, 34], [116, 80], [118, 140], [104, 196], [64, 236], [24, 196], [10, 140], [12, 80], [28, 34]];
  path(g, body); g.fillStyle = K.white; g.fill();
  g.save(); path(g, body); g.clip();
  g.fillStyle = K.wing; g.fillRect(0, 0, 18, 256); g.fillRect(110, 0, 18, 256);
  const band = [[8, 64], [64, 82], [120, 64], [122, 98], [64, 116], [6, 98]]; path(g, band); g.fillStyle = K.band; g.fill();
  touches(P, 90, R => inPts(body, R), () => Math.PI / 2, (x, y, R) => (x < 20 || x > 108 ? K.wing : y > 64 && y < 112 && Math.abs(y - 90 - Math.abs(x - 64) * -0.28) < 18 ? (R() < 0.6 ? K.band : K.bandD) : y > 170 ? K.whiteS : R() < 0.6 ? K.white : K.whiteL), [5, 9], [1.4, 2.2]);
  g.restore(); edge(P, body, K.whiteS, 60, 2);
}
function paintBodyBack(P) {
  const { g, R } = P;
  const body = [[64, 20], [100, 34], [116, 80], [118, 140], [104, 196], [64, 236], [24, 196], [10, 140], [12, 80], [28, 34]];
  path(g, body); g.fillStyle = K.back; g.fill();
  g.save(); path(g, body); g.clip();
  // the two folded wings meeting down the back, spotted white; the white of the collar's back at the top
  touches(P, 160, R => inPts(body, R), (x) => Math.PI / 2 + (x < 64 ? 0.08 : -0.08), (x, y, R) => (y < 40 ? K.white : Math.abs(x - 64) < 14 ? (R() < 0.6 ? K.backL : K.back) : R() < 0.6 ? K.wing : K.wingL), [6, 12], [1.4, 2.4]);
  for (let i = 0; i < 40; i++) { const x = 24 + R() * 80, y = 60 + R() * 140; if (Math.abs(x - 64) > 14 && R() < 0.35) ell(g, x, y, 1.2, 0.8, 1.4, rgba(K.whiteS, 0.45)); }
  g.restore(); edge(P, body, K.backD, 60, 2);
}
// From above (the back, the folded wings along it, the tail) and from below (white, the band, the tail's barred underside).
const TOP = [[500, 64], [470, 38], [400, 26], [300, 30], [200, 44], [150, 52], [60, 54], [14, 58], [14, 70], [60, 74], [150, 76], [200, 84], [300, 98], [400, 102], [470, 90]];
function paintBodyTop(P, fly = false) {
  const { g, R } = P;
  const pts = fly ? [[500, 64], [470, 46], [400, 40], [300, 44], [200, 54], [60, 56], [14, 58], [14, 70], [60, 72], [200, 74], [300, 84], [400, 88], [470, 82]] : TOP;
  path(g, pts); g.fillStyle = K.back; g.fill(); g.save(); path(g, pts); g.clip();
  touches(P, fly ? 140 : 280, R => inPts(pts, R), () => Math.PI, (x, y, R) => (x < 150 ? (R() < 0.6 ? K.tail : K.prim) : fly ? (R() < 0.5 ? K.back : K.backL) : Math.abs(y - 64) < 12 ? (R() < 0.6 ? K.backL : K.back) : R() < 0.6 ? K.wing : K.wingL), [7, 14], [1.4, 2.6]);
  if (!fly) for (let i = 0; i < 70; i++) { const x = 160 + R() * 300, y = 30 + R() * 70; if (inside(pts, x, y) && Math.abs(y - 64) > 12 && R() < 0.45) ell(g, x, y, 1.2, 0.8, 0, rgba(K.white, 0.6)); }
  // the white collar's band across the front end
  if (!fly) { g.fillStyle = rgba(K.white, 0.9); g.fillRect(476, 30, 30, 70); }
  g.restore(); edge(P, pts, K.backD, 80, 2);
}
function paintBodyUnder(P, fly = false) {
  // From below: slate flanks down both sides (the wings' and the back's colour coming round), his dark band broad across
  // the breast, white only down the middle of the belly, in half shade; the tail's barred underside.
  const { g, R } = P;
  const pts = fly ? [[500, 64], [470, 46], [400, 40], [300, 44], [200, 54], [60, 56], [14, 58], [14, 70], [60, 72], [200, 74], [300, 84], [400, 88], [470, 82]] : TOP;
  path(g, pts); g.fillStyle = K.back; g.fill(); g.save(); path(g, pts); g.clip();
  g.save(); g.filter = 'blur(5px)';
  path(g, [[440, 64], [400, 52], [300, 54], [210, 60], [170, 64], [210, 68], [300, 74], [400, 76]]); g.fillStyle = K.whiteS; g.fill();
  g.fillStyle = K.band; g.fillRect(368, 30, 62, 68);
  g.fillStyle = K.whiteS; g.fillRect(440, 44, 40, 40);
  g.restore();
  touches(P, 160, R => inPts(pts, R), () => Math.PI, (x, y, R) => (x < 160 ? (R() < 0.5 ? K.tail : K.prim) : x > 368 && x < 430 ? (R() < 0.6 ? K.band : K.bandD) : Math.abs(y - 64) < 9 && x > 180 ? (R() < 0.5 ? K.whiteS : K.whiteD) : R() < 0.5 ? K.back : K.backD), [6, 12], [1.4, 2.4], [0.35, 0.65]);
  for (let i = 0; i < 8; i++) { const x = 30 + i * 15; ell(g, x, 64, 3, 1.2, 0, rgba(K.whiteS, 0.5)); }
  g.restore(); edge(P, pts, K.backD, 60, 2);
}
function paintHeadTop(P) {
  const { g, R } = P;
  const head = [[30, 64], [44, 30], [90, 18], [140, 24], [170, 40], [180, 64], [170, 88], [140, 104], [90, 110], [44, 98]];
  path(g, head); g.fillStyle = K.head; g.fill(); g.save(); path(g, head); g.clip();
  touches(P, 90, R => inPts(head, R), () => Math.PI, (x, y, R) => (R() < 0.55 ? K.head : K.crown), [7, 12], [1.6, 2.6], [0.3, 0.55]);
  // crest feathers back over the nape
  touches(P, 30, R => [30 + R() * 50, 40 + R() * 48], () => Math.PI, (x, y, R) => (R() < 0.5 ? K.head : K.crown), [9, 15], [1.6, 2.6], [0.35, 0.6]);
  g.restore(); edge(P, head, K.crown, 50, 2);
  ell(g, 150, 34, 3, 2.2, 0, rgba(K.whiteS, 0.8)); ell(g, 150, 94, 3, 2.2, 0, rgba(K.whiteS, 0.8));
  g.fillStyle = K.bill; g.beginPath(); g.moveTo(176, 52); g.lineTo(252, 64); g.lineTo(176, 76); g.closePath(); g.fill();
  g.strokeStyle = rgba('#9aa2a8', 0.5); g.lineWidth = 1.2; g.beginPath(); g.moveTo(178, 64); g.lineTo(246, 64); g.stroke();
}
function paintHeadUnder(P) {
  const { g, R } = P;
  const head = [[30, 64], [44, 30], [90, 18], [140, 24], [170, 40], [180, 64], [170, 88], [140, 104], [90, 110], [44, 98]];
  // (from below: the slate of the head round the sides and back, the white of chin and throat under the bill, in half shade)
  path(g, head); g.fillStyle = K.head; g.fill(); g.save(); path(g, head); g.clip();
  g.save(); g.filter = 'blur(6px)'; ell(g, 150, 64, 34, 26, 0, K.whiteS); g.restore();
  touches(P, 70, R => inPts(head, R), () => Math.PI, (x, y, R) => (Math.hypot((x - 150) / 34, (y - 64) / 26) < 0.8 ? K.whiteS : R() < 0.5 ? K.head : K.crown), [6, 10], [1.6, 2.4], [0.3, 0.55]);
  g.restore(); edge(P, head, K.crown, 40, 2);
  const lg = g.createLinearGradient(176, 0, 250, 0); lg.addColorStop(0, K.billL); lg.addColorStop(1, K.bill);
  g.fillStyle = lg; g.beginPath(); g.moveTo(176, 54); g.lineTo(250, 64); g.lineTo(176, 74); g.closePath(); g.fill();
}
// A wing, open: root at the left, tip at the right, the leading edge at the top. Feather by feather: the arm's
// secondaries, square-ended, overlapping along the trailing edge; the hand's ten primaries fanned from the wrist to a
// rounded point; over them the coverts in rows of small scales. Above: blue-grey coverts, the flight feathers dark slate
// with white spots, a white patch at the base of the primaries. Below: pale grey and white, the flight feathers barred.
const WROOT = [8, 44], WRIST = [236, 40];
function feather(g, x0, y0, x1, y1, w0, w1, fill, round = 1) {
  // a long feather from its base (x0, y0) to its tip (x1, y1), w0 wide at the base, w1 at the tip, the tip rounded
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  g.fillStyle = fill; g.beginPath();
  g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
  g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  g.quadraticCurveTo(x1 + dx / l * w1 * 0.8 * round, y1 + dy / l * w1 * 0.8 * round, x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.closePath(); g.fill();
}
function paintWing(P, under = false) {
  const { g, R } = P;
  // (below it is his slate, only a little paler than above: a pale underwing at full spread read as a paper fan)
  const dark = under ? '#2c3137' : K.prim, mid = under ? '#3d434b' : K.wing, edgeC = under ? '#22262b' : K.wingL;
  // a hull under all the feathers, so the spread hand has no gaps between its fingers
  path(g, [[8, 30], [236, 24], [330, 44], [430, 70], [500, 104], [470, 150], [400, 190], [330, 214], [200, 212], [8, 210]]); g.fillStyle = mid; g.fill();
  // the secondaries: from the arm's bones (along the leading third) back to the trailing edge
  for (let i = 0; i < 11; i++) {
    const bx = 16 + i * 21, by = 62, tx = bx + 10 + i * 1.5, ty = 190 - i * 3 + R() * 5;
    feather(g, bx, by, tx, ty, 26, 26, mixHex(dark, mid, 0.25 + 0.35 * R()), 0.7);
    g.strokeStyle = rgba(edgeC, 0.5); g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx + 10, by + 10); g.lineTo(tx + 10, ty - 4); g.stroke();
    if (!under) for (let k = 0; k < 4; k++) if (R() < 0.4) ell(g, bx + (tx - bx) * (0.35 + 0.15 * k) + 3, by + (ty - by) * (0.35 + 0.15 * k), 1.6, 1.0, 1.4, rgba(K.white, 0.6 + 0.3 * R()));
    else for (let k = 0; k < 5; k++) { const y = by + (ty - by) * (0.3 + 0.13 * k); g.strokeStyle = rgba(K.whiteD, 0.55); g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 9, y); g.lineTo(bx + 11, y + 2); g.stroke(); }
  }
  // the primaries: ten, fanned from the wrist; the outermost short, the third and fourth the longest (the wing's point)
  const tipA = [-0.12, -0.08, -0.03, 0.02, 0.07, 0.12, 0.17, 0.22, 0.28, 0.34], tipL = [196, 228, 250, 258, 252, 238, 222, 206, 190, 176];
  for (let i = 9; i >= 0; i--) {
    const a = tipA[i], l = tipL[i], bx = WRIST[0] + 4 - i * 6, by = WRIST[1] + 14 + i * 5;
    const tx = bx + Math.cos(a) * l, ty = by + Math.sin(a) * l;
    feather(g, bx, by, tx, ty, 26, 19, mixHex(dark, mid, 0.2 + 0.4 * R()), 1);
    g.strokeStyle = rgba(edgeC, 0.55); g.lineWidth = 1.1; g.beginPath(); g.moveTo(bx, by + 6); g.lineTo(tx - 2, ty + 4); g.stroke();
    if (!under) { for (let k = 1; k < 6; k++) if (R() < 0.4) ell(g, bx + (tx - bx) * k / 6.5, by + (ty - by) * k / 6.5 + 3, 1.5, 1.0, a, rgba(K.white, 0.55 + 0.35 * R())); }
    else for (let k = 1; k < 7; k++) { const x = bx + (tx - bx) * k / 7.5, y = by + (ty - by) * k / 7.5; g.strokeStyle = rgba(K.whiteD, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4 * Math.sin(a), y - 6); g.lineTo(x + 4 * Math.sin(a), y + 6); g.stroke(); }
  }
  // the white patch at the base of the primaries (above), and the coverts over the arm and the hand
  if (!under) { g.save(); g.filter = 'blur(1.2px)'; ell(g, WRIST[0] + 58, WRIST[1] + 40, 26, 11, 0.12, rgba(K.whiteL, 0.85)); g.restore(); }
  const cov = [[WROOT[0], WROOT[1] - 20], [WRIST[0], WRIST[1] - 18], [WRIST[0] + 70, WRIST[1] - 4], [WRIST[0] + 96, WRIST[1] + 14], [WRIST[0] + 40, WRIST[1] + 40], [WRIST[0] - 40, WRIST[1] + 50], [WROOT[0], WROOT[1] + 46]];
  path(g, cov); const cg = g.createLinearGradient(0, 20, 0, 100); cg.addColorStop(0, under ? '#5c636c' : K.backL); cg.addColorStop(1, under ? '#4a5058' : K.back); g.fillStyle = cg; g.fill();
  for (let row = 0; row < 4; row++) for (let i = 0; i < 22; i++) {
    const x = WROOT[0] + 6 + i * 13 + row * 5, y = WROOT[1] - 6 + row * 13 + (x > WRIST[0] ? (x - WRIST[0]) * (0.1 + row * 0.08) : 0);
    if (!inside(cov, x, y)) continue;
    g.fillStyle = under ? (R() < 0.5 ? '#525961' : '#5f666f') : row < 1 ? (R() < 0.5 ? K.backL : K.crestL) : R() < 0.5 ? K.back : K.wingL;
    g.beginPath(); g.ellipse(x, y, 8, 5, 0.25, 0, TAU); g.fill();
    g.strokeStyle = rgba(under ? K.whiteS : K.backD, 0.45); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 1, 8, 5, 0.25, 0.2, Math.PI - 0.2); g.stroke();
  }
  edge(P, cov.slice(0, 3), under ? K.whiteS : K.backL, 40, 1.6);
}
// A frond of his fern: lit yellow-green on the top, the pinnae in pairs along a curved stalk; root at the foot of the cell.
function paintFern(P) {
  const { g, R } = P, n = 15;
  const st = s => [128 + Math.sin(s * 1.3) * 18 * s, 250 - s * 236];
  g.strokeStyle = '#5c6a2a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = st(i / 30); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  for (let i = 1; i <= n; i++) {
    const s = i / (n + 1), [x, y] = st(s), L = 96 * Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.95)) * (1 - s * 0.45), w = 9 * (1 - s * 0.5);
    for (const side of [-1, 1]) {
      const a = side > 0 ? -0.35 - s * 0.25 : Math.PI + 0.35 + s * 0.25, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
      const lit = side > 0 ? 0.92 : 0.75, base = mixHex('#7c8a2c', '#c8c260', lit * (0.6 + 0.4 * R()));
      g.fillStyle = base; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo((x + ex) / 2 + Math.sin(a) * w, (y + ey) / 2 - Math.cos(a) * w, ex, ey);
      g.quadraticCurveTo((x + ex) / 2 - Math.sin(a) * w, (y + ey) / 2 + Math.cos(a) * w, x, y); g.fill();
      // the lobes: small notches of shade down each pinna
      for (let k = 1; k < 7; k++) { const f = k / 7, px = x + (ex - x) * f, py = y + (ey - y) * f; g.strokeStyle = rgba('#4f5a1e', 0.55); g.lineWidth = 1.1; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(a) * w * (1 - f) * 0.9, py - Math.cos(a) * w * (1 - f) * 0.9); g.stroke(); }
      g.strokeStyle = rgba('#e6dc8a', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    }
  }
}
function paintDrop(P) { const { g } = P; const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(240,244,240,0.8)'); r.addColorStop(1, 'rgba(240,244,240,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
function paintStreak(P) {
  const { g, R } = P; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = 18 + R() * 28; g.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * R()})`; g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(x, 6 + R() * 10); g.lineTo(x + (R() - 0.5) * 6, 58 - R() * 10); g.stroke(); }
}
function paintLeaf(P) { const { g } = P; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(58, 26, 32, 60); g.quadraticCurveTo(6, 26, 32, 4); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(32, 8); g.lineTo(32, 58); g.stroke(); }
function paintSpark(P) { const { g } = P; const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
// the fall's water: long white threads down a dark glassy sheet, tiling top to bottom
function paintWater(P) {
  const { g, R } = P; g.fillStyle = 'rgba(70,64,52,0.55)'; g.fillRect(0, 0, 256, 64);
  g.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = R() * 256, y = R() * 64, l = 10 + R() * 30, c = R();
    for (const ox of [-256, 0, 256]) { g.strokeStyle = c < 0.55 ? `rgba(236,232,220,${0.35 + 0.5 * R()})` : c < 0.8 ? 'rgba(180,176,160,0.6)' : 'rgba(120,112,92,0.6)'; g.lineWidth = 1.5 + R() * 3; g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + l, y + (R() - 0.5) * 2); g.stroke(); }
  }
}
const PAINT = {
  bodySide: P => paintBody(P, 512, 256, false), headSide: P => paintHead(P), headFront: P => paintHeadFront(P), headBack: P => paintHeadBack(P),
  flySide: P => paintBody(P, 512, 256, true), bodyFront: P => paintBodyFront(P), bodyBack: P => paintBodyBack(P), fern: P => paintFern(P),
  wingUp: P => paintWing(P, false), wingUnder: P => paintWing(P, true),
  bodyTop: P => paintBodyTop(P, false), bodyUnder: P => paintBodyUnder(P, false), headTop: P => paintHeadTop(P), headUnder: P => paintHeadUnder(P),
  flyTop: P => { P.g.scale(0.5, 0.5); paintBodyTop(P, true); }, flyUnder: P => { P.g.scale(0.5, 0.5); paintBodyUnder(P, true); },
  drop: paintDrop, streak: paintStreak, leaf: paintLeaf, spark: paintSpark, water: paintWater,
};
export { PAINT as _PAINT };

// ------------------------------------------------------------------ the cards --
// Each card is two quads back to back (the front one seen from the side its normal points to): a cell on each, a tint,
// a fade [lo, hi] (it shows fully once the eye is that far off its edge: |cos| of the angle to its normal from lo to hi;
// [0, 0] never fades) and k, how much of it there is (0 to 1). A card can also hold a second pair of cells (alt) and
// cross over to them by mix: the paint itself changes, the card never thins (the body's perched drawing becomes its
// flight drawing as the wings open). The cards are drawn in the order they were added, so add the ones that are always
// whole (the body, the head, the wings) before the ones that fade (the views from in front, above): those are blended
// over what is drawn already, and never dissolve into specks.
const QS = [-1, 1, 1, -1], QT = [-1, -1, 1, 1], _n = new THREE.Vector3();
const cellOf = c => (typeof c === 'string' ? KC[c] : c);
export class BirdCards {
  constructor(max) {
    this.max = max; this.count = 0;
    const g = this.geo = new THREE.BufferGeometry(), nv = max * 8;
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3); this.uv = new Float32Array(nv * 2); this.col = new Float32Array(nv * 3).fill(1); this.fade = new Float32Array(nv * 3); this.alt = new Float32Array(nv * 3);
    const idx = new Uint32Array(max * 12);
    for (let i = 0; i < max; i++) { const v = i * 8; idx.set([v, v + 1, v + 2, v, v + 2, v + 3, v + 4, v + 6, v + 5, v + 4, v + 7, v + 6], i * 12); }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('aFade', new THREE.BufferAttribute(this.fade, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlt', new THREE.BufferAttribute(this.alt, 3).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    for (let i = 0; i < max; i++) this.hide(i);
  }
  add(front, back = front, fade = [0, 0], tint = null, alt = null) {
    if (this.count >= this.max) throw new Error('BirdCards: more than ' + this.max);
    const i = this.count++; this.cells(i, front, back); this.alts(i, alt ? alt[0] : front, alt ? alt[1] : back);
    for (let v = 0; v < 8; v++) { const j = (i * 8 + v) * 3; this.fade[j] = fade[0]; this.fade[j + 1] = fade[1]; this.fade[j + 2] = 1; if (tint) { this.col[j] = tint.r; this.col[j + 1] = tint.g; this.col[j + 2] = tint.b; } }
    this.hide(i); return i;
  }
  cells(i, front, back = front) {
    const a = cellOf(front), b = cellOf(back);
    for (let k = 0; k < 4; k++) for (const [c, o] of [[a, 0], [b, 4]]) {
      const px = c[0] + (QS[k] + 1) / 2 * c[2], py = c[1] + (1 - QT[k]) / 2 * c[3], j = (i * 8 + o + k) * 2;
      this.uv[j] = px / ATLAS; this.uv[j + 1] = 1 - py / ATLAS;
    }
    this.geo.attributes.uv.needsUpdate = true;
  }
  alts(i, front, back = front) {
    const a = cellOf(front), b = cellOf(back);
    for (let k = 0; k < 4; k++) for (const [c, o] of [[a, 0], [b, 4]]) {
      const px = c[0] + (QS[k] + 1) / 2 * c[2], py = c[1] + (1 - QT[k]) / 2 * c[3], j = (i * 8 + o + k) * 3;
      this.alt[j] = px / ATLAS; this.alt[j + 1] = 1 - py / ATLAS;
    }
    this.geo.attributes.aAlt.needsUpdate = true;
  }
  tint(i, c) { for (let v = 0; v < 8; v++) { const j = (i * 8 + v) * 3; this.col[j] = c.r; this.col[j + 1] = c.g; this.col[j + 2] = c.b; } this.geo.attributes.color.needsUpdate = true; }
  // how much of card i there is (0 to 1); and how far its paint has crossed over to its alt cells
  k(i, v) { for (let q = 0; q < 8; q++) this.fade[(i * 8 + q) * 3 + 2] = v; this.dirtyK = true; }
  mix(i, v) { for (let q = 0; q < 8; q++) this.alt[(i * 8 + q) * 3 + 2] = v; this.dirtyM = true; }
  set(i, P, X, Y) {
    _n.crossVectors(X, Y); const l = _n.length(); if (l < 1e-12) { this.hide(i); return; } _n.multiplyScalar(1 / l);
    const pos = this.pos, nor = this.nor;
    for (let k = 0; k < 4; k++) {
      const s = QS[k], t = QT[k], x = P.x + X.x * s + Y.x * t, y = P.y + X.y * s + Y.y * t, z = P.z + X.z * s + Y.z * t;
      let j = (i * 8 + k) * 3; pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; nor[j] = _n.x; nor[j + 1] = _n.y; nor[j + 2] = _n.z;
      j += 12; pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; nor[j] = -_n.x; nor[j + 1] = -_n.y; nor[j + 2] = -_n.z;
    }
  }
  hide(i) { for (let v = i * 8; v < i * 8 + 8; v++) { this.pos[v * 3] = 0; this.pos[v * 3 + 1] = -50; this.pos[v * 3 + 2] = 0; } }
  flush() {
    const a = this.geo.attributes; a.position.needsUpdate = true; a.normal.needsUpdate = true;
    if (this.dirtyK) { a.aFade.needsUpdate = true; this.dirtyK = false; }
    if (this.dirtyM) { a.aAlt.needsUpdate = true; this.dirtyM = false; }
  }
}

// Its material: the atlas (each card's cells, crossed over to its alt cells by their mix), lit by the room and glowing
// a little in its own colours (the galleries are dark at night); cut out by the paint's own edge; each card's fade (by
// how square it is to the eye, and its k) a true transparency, blended (the mesh is drawn after the floor's water:
// renderOrder 6); nothing of it drawn below uClip (the water it goes into).
// gone: the escape kit's uGone (it comes apart: specks of it go, the kit's own way).
export function birdPaint({ glow = 0.5, rough = 0.85, low = false, gone = false, map = null } = {}) {
  const u = { uClip: { value: -1e4 }, uGone: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ map: map || kingfisherAtlas(low), vertexColors: true, roughness: rough, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, side: THREE.FrontSide, transparent: true, depthWrite: true });
  m.userData.u = gone ? u : { uClip: u.uClip };
  m.onBeforeCompile = sh => {
    sh.uniforms.uClip = u.uClip; sh.uniforms.uGone = u.uGone;
    sh.vertexShader = 'attribute vec3 aFade; attribute vec3 aAlt;\nvarying vec3 vFade; varying vec3 vAlt;\nvarying float vWy;\n' + sh.vertexShader
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vFade = aFade; vAlt = aAlt; vWy = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'uniform float uClip, uGone;\nvarying vec3 vFade; varying vec3 vAlt;\nvarying float vWy;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
  {
    vec4 s1 = texture2D(map, vMapUv);
    if (vAlt.z > 0.001) s1 = mix(s1, texture2D(map, vAlt.xy), vAlt.z);
    diffuseColor *= s1;
  }`)
      .replace('#include <alphatest_fragment>', `
  if (diffuseColor.a < 0.45 || vWy < uClip) discard;
  {
    float dv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float vis = vFade.z * (vFade.y > 0.0 ? smoothstep(vFade.x, vFade.y, dv) : 1.0);
    if (vis < 0.01) discard;
    if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
    diffuseColor.a = vis * smoothstep(0.45, 0.6, diffuseColor.a);
  }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  m.customProgramCacheKey = () => 'kingfisher-cards2';
  return m;
}

// ------------------------------------------------------------------ the bird --
// Its measures in metres at size 1 (the cells' 17 px to the centimetre): about 0.28 m from the bill's tip to the tail's.
const PXM = 1700, HS = 0.86;
const BH = [256 / PXM, 128 / PXM];                                    // the body cards' half length and half height
const NECKL = [(NECK[0] - 256) / PXM, (128 - NECK[1]) / PXM];         // the neck on the body (forward, up)
const FEET = [(330 - 256) / PXM, (128 - 184) / PXM];                  // where it stands on its perch: under the belly
const HC = [(128 - HEADPIV[0]) / PXM * HS, (HEADPIV[1] - 128) / PXM * HS];   // the head card's middle from its pivot
const HH = 128 / PXM * HS;
// the fades: the drawings from the side fade only when nearly edge-on; the ones from in front and from above come in
// only as the side drawing turns away; a wing thins away before it can be seen as a line
const SIDE = [0.06, 0.26], CROSS = [0.5, 0.72], FLAT = [0.55, 0.85], WINGF = [0.05, 0.3];
const _fb = new THREE.Vector3(), _ub = new THREE.Vector3(), _rb = new THREE.Vector3(), _fh = new THREE.Vector3(), _uh = new THREE.Vector3(), _rh = new THREE.Vector3();
const _P = new THREE.Vector3(), _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _N = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3();
// facing yaw (forward (sin, 0, cos)), nose up by pitch, banked by roll (the right wing down for roll > 0)
export function birdFrame(yaw, pitch, roll, f, u, r) {
  f.set(Math.sin(yaw), 0, Math.cos(yaw)); u.set(0, 1, 0); r.crossVectors(f, u);
  const cp = Math.cos(pitch), sp = Math.sin(pitch); _d.copy(f).multiplyScalar(cp).addScaledVector(u, sp); u.multiplyScalar(cp).addScaledVector(f, -sp); f.copy(_d);
  if (roll) { const cr = Math.cos(roll), sr = Math.sin(roll); _d.copy(u).multiplyScalar(cr).addScaledVector(r, -sr); r.multiplyScalar(cr).addScaledVector(u, sr); u.copy(_d); }
}
export const POSE = () => ({ pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, fly: 0, beat: 0, sweep: 0, hyaw: 0, hpitch: 0, fluff: 0, k: 1, size: 1 });
const smw = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export class Kingfisher {
  constructor(C) {
    this.C = C;
    // (in drawing order: what is always whole first; see BirdCards)
    this.body = C.add('bodySide', 'bodySide', SIDE, null, ['flySide', 'flySide']);
    this.head = C.add('headSide', 'headSide', SIDE);
    this.wr = C.add('wingUp', 'wingUnder', WINGF); this.wl = C.add('wingUnder', 'wingUp', WINGF);
    this.front = C.add('bodyFront', 'bodyBack', CROSS); this.hfront = C.add('headFront', 'headBack', CROSS);
    this.top = C.add('flyTop', 'flyUnder', FLAT); this.htop = C.add('headTop', 'headUnder', FLAT);
    this.all = [this.body, this.head, this.wr, this.wl, this.front, this.hfront, this.top, this.htop];
  }
  hide() { for (const i of this.all) this.C.hide(i); }
  // The point under its belly that stands on a perch, for a body posed as B, into out (the world).
  feet(B, out) { birdFrame(B.yaw, B.pitch, B.roll, _fb, _ub, _rb); const s = B.size; return out.copy(B.pos).addScaledVector(_fb, FEET[0] * s).addScaledVector(_ub, FEET[1] * s); }
  // And the body's middle for feet at P: B.pos set so that its feet are on P.
  stand(B, P) { birdFrame(B.yaw, B.pitch, B.roll, _fb, _ub, _rb); const s = B.size; B.pos.copy(P).addScaledVector(_fb, -FEET[0] * s).addScaledVector(_ub, -FEET[1] * s); return B.pos; }
  // The tip of its bill, for a pose.
  bill(B, out) {
    birdFrame(B.yaw, B.pitch, B.roll, _fb, _ub, _rb); const s = B.size;
    _N.copy(B.pos).addScaledVector(_fb, NECKL[0] * s).addScaledVector(_ub, NECKL[1] * s);
    birdFrame(B.yaw + B.hyaw, B.hpitch, 0, _fh, _uh, _rh);
    return out.copy(_N).addScaledVector(_fh, (252 - HEADPIV[0]) / PXM * HS * s).addScaledVector(_uh, (HEADPIV[1] - 121) / PXM * HS * s);
  }
  pose(B) {
    const C = this.C, s = B.size * (1 + 0.07 * B.fluff), fl = B.fly, k = B.k;
    if (k <= 0.001) { this.hide(); return; }
    birdFrame(B.yaw, B.pitch, B.roll, _fb, _ub, _rb);
    // the body: one card, its perched drawing (the wing folded on it) turning into its flight drawing as the wings open
    _X.copy(_fb).multiplyScalar(BH[0] * s); _Y.copy(_ub).multiplyScalar(BH[1] * s);
    C.set(this.body, B.pos, _X, _Y); C.k(this.body, k); C.mix(this.body, smw((fl - 0.15) / 0.5));
    // seen from in front and behind: across the body, a little forward of its middle
    _P.copy(B.pos).addScaledVector(_fb, 0.05 * s); _X.copy(_rb).multiplyScalar(-0.036 * s); _Y.copy(_ub).multiplyScalar(0.06 * s);
    C.set(this.front, _P, _X, _Y); C.k(this.front, k);
    // seen from above and below: only in flight (a bird standing up is not seen as a plank)
    if (fl > 0.02) { _P.copy(B.pos).addScaledVector(_ub, 0.012 * s); _X.copy(_fb).multiplyScalar(BH[0] * 0.98 * s); _Y.copy(_rb).multiplyScalar(-0.034 * s); C.set(this.top, _P, _X, _Y); C.k(this.top, k * smw(fl)); }
    else C.hide(this.top);
    // the head, on the neck: its own way (a turn from the body's), held level but for its own pitch
    _N.copy(B.pos).addScaledVector(_fb, NECKL[0] * s).addScaledVector(_ub, NECKL[1] * s);
    birdFrame(B.yaw + B.hyaw, B.hpitch, B.roll * 0.4, _fh, _uh, _rh);
    const hs = B.size;      // (the head does not fluff)
    _P.copy(_N).addScaledVector(_fh, HC[0] * hs).addScaledVector(_uh, HC[1] * hs); _X.copy(_fh).multiplyScalar(HH * hs); _Y.copy(_uh).multiplyScalar(HH * hs);
    C.set(this.head, _P, _X, _Y); C.k(this.head, k);
    _P.copy(_N).addScaledVector(_uh, HC[1] * hs); _X.copy(_rh).multiplyScalar(-64 / PXM * HS * hs); _Y.copy(_uh).multiplyScalar(HH * hs);
    C.set(this.hfront, _P, _X, _Y); C.k(this.hfront, k);
    if (fl > 0.02) { _P.copy(_N).addScaledVector(_fh, HC[0] * hs).addScaledVector(_uh, (HEADPIV[1] - 108) / PXM * HS * hs); _X.copy(_fh).multiplyScalar(HH * hs); _Y.copy(_rh).multiplyScalar(-64 / PXM * HS * hs); C.set(this.htop, _P, _X, _Y); C.k(this.htop, k * smw(fl)); }
    else C.hide(this.htop);
    // the wings: hinged at the shoulders, beating about the body's long axis. They open from folded: short and swept
    // back along the back while fly is small, out to their full span as it comes to 1 (and swept back again to dive).
    if (fl > 0.01) {
      const open = smw(fl), span = 0.22 * s * (0.22 + 0.78 * open) * (1 - 0.35 * B.sweep), chord = 0.05 * s * (0.6 + 0.4 * open);
      const sweep = Math.max(B.sweep, 1 - open), beat = B.beat * open + 0.25 * (1 - open);
      for (const side of [1, -1]) {
        _w.copy(_rb).multiplyScalar(side * Math.cos(beat)).addScaledVector(_ub, Math.sin(beat));
        const sw = sweep * 1.25; _w.multiplyScalar(Math.cos(sw)).addScaledVector(_fb, -Math.sin(sw)).normalize();
        _Y.copy(_fb).addScaledVector(_w, -_fb.dot(_w)).normalize().multiplyScalar(chord);
        _X.copy(_w).multiplyScalar(span / 2);
        _P.copy(B.pos).addScaledVector(_fb, 0.075 * s).addScaledVector(_ub, 0.026 * s).addScaledVector(_w, span / 2 + 0.004 * s).addScaledVector(_Y, -0.72);
        const i = side > 0 ? this.wr : this.wl; C.set(i, _P, _X, _Y); C.k(i, k);
      }
    } else { C.hide(this.wr); C.hide(this.wl); }
  }
}
// A wingbeat: a quick strong downstroke and a slower upstroke. ph in beats; the wing's angle up from level.
export function wingbeat(ph, lo = -0.75, hi = 1.05) { const x = ph - Math.floor(ph), w = x < 0.4 ? 1 - sm1(x / 0.4) : sm1((x - 0.4) / 0.6); return lo + (hi - lo) * w; }
function sm1(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
