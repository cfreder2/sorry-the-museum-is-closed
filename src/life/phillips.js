// Ammi Phillips's little grey horse, drawn: for src/life/55706-cornelius-allerton.js and the horse that gets out of it
// (src/escape/saddledhorse.js).
//
// In his portrait of Dr Cornelius Allerton the horse stands far off on a strip of turf at the left, saddled, in profile to
// the right: a smooth dapple-less grey, lighter along the back and the neck, darker down the legs; a dark ragged mane and a
// long dark tail; a pale long head with a dark muzzle, ears up, a fine black bridle and the reins hanging slack back to the
// withers; an orange-brown saddle edged in red, a yellow girth under its flap, the leather and a silver stirrup iron
// hanging. A sign painter's horse: a clean silhouette, the forms modelled smoothly inside it, no brushwork to see. So here
// it is what he made, not a model: its parts drawn once by the 2D canvas into one sheet, in his outline (traced from his
// horse) and his greys, and set on flat cards, all in one instanced draw, like a jointed paper horse turned to the eye:
// barrel and saddle, neck and mane, head, tail, the stirrup, the reins, and each leg in two (forearm or gaskin, and the
// cannon with its hoof), the far legs a shade darker as he paints them. Seen near head on or from behind it has a drawing
// for each of those too, dissolving in as the side view goes (never an edge, never a pop).
//
//   makeAtlas(col, { low })   a generator (a drawing at a time, so a build can be spread over frames) -> { tex, F }
//   new HorseCards(n, tex)    n cards in one draw call (the horse takes HORSE_CARDS of them; the rest are free: grass)
//   poseHorse(C, F, P, eye, dt)  the horse, posed (P, see newPose) and seen from eye: its cards put after C.begin(), in
//                             order; dt eases the end view in and out (none: as it would settle, for a test)
//   newPose()                 where it stands and how: x, y, z, heading (hx, hz), scale, gait phase and how much it walks,
//                             neck, head, tail, paw, rest, reach (grazing), stirrup swing, show
//   grassCard(C, fr, ...)     a tuft of his grass, turned to the eye
//   MPP                       metres to one of his drawing's pixels at scale 1 (the horse is 250 of them, muzzle to tail)
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

export const MPP = 0.00172;                 // (muzzle to tail 0.43 m, 0.29 m at the withers, 0.40 m to the ear tips)
export const HORSE_CARDS = 21;               // the profile's 14 cards and an end view's 7: both while one dissolves into the other

// ------------------------------------------------------------------ his drawing, part by part --
// Each part is drawn in the horse's own coordinates (his pixels, traced from the painting: x forward, y up from the
// ground under the girth), its box [x0, y0, x1, y1] and its pivot (where it hangs from) in the same terms; legs, reins and
// the stirrup each in their own small frame, hanging from (0, 0).
const PARTS = {
  body: { box: [-110, 84, 84, 182], pivot: [0, 120] },
  neck: { box: [4, 108, 102, 236], pivot: [30, 150] },
  head: { box: [80, 166, 156, 238], pivot: [90, 204] },
  tail: { box: [-118, 0, -68, 164], pivot: [-84, 152] },
  stirrup: { box: [-7, -38, 9, 3], pivot: [0, 0] },
  rein: { box: [-2, -18, 102, 4], pivot: [0, 0] },
  foreUp: { box: [-18, -53, 17, 24], pivot: [0, 0] },
  foreLo: { box: [-9, -57, 14, 7], pivot: [0, 0] },
  hindUp: { box: [-29, -60, 20, 28], pivot: [0, 0] },
  hindLo: { box: [-9, -62, 14, 6], pivot: [0, 0] },
  fBody: { box: [-44, 86, 44, 172], pivot: [0, 0] },
  fNeck: { box: [-24, 140, 24, 212], pivot: [0, 150] },
  fFace: { box: [-22, 158, 22, 250], pivot: [0, 158] },
  bBody: { box: [-44, 2, 44, 176], pivot: [0, 0] },
  bHead: { box: [-24, 160, 24, 238], pivot: [0, 164] },
  fLeg: { box: [-13, -104, 13, 9], pivot: [0, 0] },
  bLeg: { box: [-14, -106, 14, 11], pivot: [0, 0] },
  grassA: { box: [-64, -2, 64, 34], pivot: [0, 0] },
  grassB: { box: [-44, -2, 44, 26], pivot: [0, 0] },
};
// The legs as they stand in his picture: the top joint (elbow or stifle) and the foot, and the lengths of the two parts.
export const LEGS = {
  fore: { L1: 47, L2: 53, knee: 1 },        // (the knee bends forward)
  hind: { L1: 55, L2: 58, knee: -1 },       // (the hock bends back)
};
// [near fore, far fore, near hind, far hind]: top joint (body frame) and where the foot stands
const NP = [30, 150];                         // the neck's root, under the withers: it turns about this
const HEAD_TILT = -0.17;                      // (his head hangs from the poll nose-down, the muzzle tucked: a little more than traced)
const LEG_AT = [[47, 101, 50], [57, 101, 60], [-42, 112, -46], [-54, 112, -60]];
// The walk: each foot's phase in the stride (a four-beat walk: near hind, near fore, far hind, far fore)
const LEG_PH = [0.75, 0.25, 0, 0.5];
const DUTY = 0.62;                            // of a stride, each foot on the ground
export const STRIDE = 150;                    // his pixels a stride (0.26 m at scale 1)
const K = 2.4;                                // atlas pixels to one of his
// The game grades the frame after it is drawn (src/finish.js: ACES at 1.15 and a lift of the mids), which drew his greys
// a fifth too light: the cards are tinted down (linear) so that on screen they sit at his photograph's values (measured)
export const TINT = [0.68, 0.69, 0.72];

function rngOf(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const css = (c, a = 1) => { const h = c.getHex(); return `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`; };

// ---- marks
function path(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) g.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); g.closePath(); }
function grad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [t, c, a] of stops) gr.addColorStop(t, css(c, a == null ? 1 : a)); return gr; }
function glow(g, x, y, r, c, a, sy = 1) { g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, css(c, a)); gr.addColorStop(1, css(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
// a fine line that swells a little and lifts at its ends (his bridle and his reins, the mane's hairs)
function line(g, pts, w, c, a = 1, taper = 0.25) {
  const n = pts.length / 2; if (n < 2) return;
  g.fillStyle = css(c, a);
  for (let i = 0; i < n - 1; i++) {
    const t0 = i / (n - 1), t1 = (i + 1) / (n - 1), w0 = w * Math.min(1, t0 / taper + 0.25, (1 - t0) / taper + 0.25), w1 = w * Math.min(1, t1 / taper + 0.25, (1 - t1) / taper + 0.25);
    const x0 = pts[i * 2], y0 = pts[i * 2 + 1], x1 = pts[i * 2 + 2], y1 = pts[i * 2 + 3], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.closePath(); g.fill();
    g.beginPath(); g.arc(x1, y1, w1 / 2, 0, TAU); g.fill();
  }
}
// a closed smooth outline through points [x, y, ...] (Catmull-Rom), in the form path() takes
function shape(q) {
  const n = q.length / 2, P = i => [q[((i + n) % n) * 2], q[((i + n) % n) * 2 + 1]], o = [q[0], q[1]];
  for (let i = 0; i < n; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); o.push(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  return o;
}
// a bezier sampled to points (for line)
function bez(x0, y0, x1, y1, x2, y2, x3, y3, n = 10) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); } return o; }
// soft away an edge: a fade to nothing across a band (in the part's own frame), for a part that goes in under another
function fadeBand(g, x0, y0, x1, y1) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = grad(g, x0, y0, x1, y1, [[0, new THREE.Color(0, 0, 0), 1], [1, new THREE.Color(0, 0, 0), 0]]); g.fillRect(-400, -400, 800, 800); g.restore(); }
// keep only what is inside the shape just drawn as a path (the modelling stays within his silhouette)
function inside(g, pts, f) { g.save(); path(g, pts); g.clip(); f(); g.restore(); }

// ---- the body: barrel, chest, quarters, with the saddle on it
const BODY = [19, 171, 8, 166, -4, 161, -14, 160, -30, 159, -44, 161, -54, 161, -64, 161, -70, 160, -76, 158, -86, 154, -95, 146, -98, 134,
  -101, 124, -100, 112, -96, 103, -90, 98, -66, 99, -50, 104, -40, 100, -28, 97, -12, 96, 8, 95, 30, 97, 46, 102, 56, 106, 64, 111, 68, 118,
  72, 125, 73, 132, 72, 140, 70, 152, 60, 160, 48, 164, 38, 168, 28, 171, 19, 171];
const SADDLE = shape([-24, 170, -21, 176, -16, 175, -12, 168, 0, 164, 10, 166, 16, 172, 21, 181, 25, 177, 24, 166, 22, 150, 21, 134, 19, 122, 12, 117, 2, 117, -5, 121, -8, 132, -11, 146, -16, 158]);
function drawBody(g, C, R) {
  path(g, BODY); g.fillStyle = css(C.grey); g.fill();
  inside(g, BODY, () => {
    // his modelling: lighter along the top of the back and over the shoulder and the quarters, darker down the belly
    g.fillStyle = grad(g, 0, 170, 0, 94, [[0, C.light, 0.9], [0.45, C.grey, 0], [0.8, C.shade, 0.55], [1, C.dark, 0.85]]); g.fillRect(-120, 90, 220, 90);
    glow(g, 38, 132, 34, C.light, 0.75, 1.1); glow(g, -74, 134, 32, C.light, 0.7, 1.05); glow(g, -20, 150, 40, C.light, 0.35, 0.5);
    glow(g, 10, 108, 46, C.shade, 0.5, 0.35); glow(g, -58, 104, 18, C.dark, 0.5);
    // the shoulder and the quarter turning away, in soft shade (no line: his forms meet without one)
    glow(g, 18, 128, 16, C.shade, 0.22, 1.8); glow(g, -46, 128, 14, C.shade, 0.2, 1.9);
  });
  // the outline: his edge is clean, a shade darker where the form turns away
  path(g, BODY); g.strokeStyle = css(C.dark, 0.35); g.lineWidth = 1.1; g.stroke();
  // the girth, yellow, under the flap and round the belly
  g.fillStyle = css(C.girth); g.beginPath(); g.moveTo(5, 122); g.lineTo(13, 122); g.lineTo(14, 96); g.lineTo(6, 95); g.closePath(); g.fill();
  g.fillStyle = css(C.girthDark, 0.6); g.fillRect(11.5, 96, 2.5, 26);
  // the saddle: flap and seat in orange-brown, edged in red at the front and the top, its creases darker
  path(g, SADDLE); g.fillStyle = css(C.saddle); g.fill();
  inside(g, SADDLE, () => {
    g.fillStyle = grad(g, 0, 176, 0, 124, [[0, C.saddleLight, 0.85], [0.5, C.saddle, 0], [1, C.saddleDark, 0.5]]); g.fillRect(-30, 120, 60, 60);
    glow(g, 4, 150, 12, C.saddleLight, 0.5, 1.4);
    g.strokeStyle = css(C.saddleRim, 0.95); g.lineWidth = 3.4; g.beginPath(); g.moveTo(25, 178); g.bezierCurveTo(25, 162, 23, 146, 21, 130); g.stroke();
    g.beginPath(); g.moveTo(-23, 172); g.bezierCurveTo(-20, 177, -15, 176, -12, 169); g.bezierCurveTo(-4, 164, 8, 164, 14, 169); g.bezierCurveTo(17, 174, 20, 181, 25, 178); g.lineWidth = 2.4; g.stroke();
    // the seat's edge and the flap's
    g.strokeStyle = css(C.saddleDark, 0.75); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-15, 162); g.bezierCurveTo(-6, 157, 8, 157, 17, 163); g.stroke();
    g.beginPath(); g.moveTo(-6, 155); g.bezierCurveTo(-8, 140, -5, 126, 2, 120); g.stroke();
    g.strokeStyle = css(C.saddleDark, 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(15, 156); g.bezierCurveTo(17, 144, 16, 132, 12, 122); g.stroke();
  });
  path(g, SADDLE); g.strokeStyle = css(C.saddleDark, 0.6); g.lineWidth = 0.9; g.stroke();
  // the stirrup leather's buckle at the bar
  g.fillStyle = css(C.leather); g.fillRect(12, 124, 5, 6);
  void R;
}

// ---- the neck and the mane
const NECK = shape([10, 150, 14, 170, 20, 184, 30, 198, 44, 210, 60, 219, 76, 225, 90, 227, 97, 220, 97, 206, 93, 198, 86, 188, 79, 177, 74, 164, 70, 152,
  68, 140, 69, 128, 73, 116, 56, 110, 36, 114, 20, 124, 12, 136]);
// the mane, lying along the crest: its top edge (poll to withers) and its lower edge on the near side of the neck
const MANE = shape([94, 230, 78, 228.5, 60, 222.5, 43, 213.5, 29, 201.5, 19, 188, 12, 176, 7, 168, 15, 167, 22, 179, 31, 191, 45, 203, 61, 212, 78, 218, 93, 222]);
function drawNeck(g, C, R) {
  path(g, NECK); g.fillStyle = css(C.grey); g.fill();
  inside(g, NECK, () => {
    g.fillStyle = grad(g, 40, 200, 74, 150, [[0, C.light, 0.3], [0.45, C.pale, 0.6], [1, C.grey, 0]]); g.fillRect(0, 110, 120, 120);
    glow(g, 66, 196, 15, C.pale, 0.55, 1.5);
    g.fillStyle = grad(g, 60, 170, 74, 140, [[0, C.shade, 0.0], [1, C.shade, 0.4]]); g.fillRect(40, 110, 50, 70);
  });
  path(g, NECK); g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 1; g.stroke();
  // the mane: a dark band over the crest from the poll back to the withers, ragged along its top, a few lighter hairs in it
  path(g, MANE); g.fillStyle = css(C.mane, 0.97); g.fill();
  const R2 = rngOf(55706);
  for (let i = 0; i < 40; i++) {
    const t = i / 39, bx = 92 - t * 82, by = 228 - t * 60 + Math.sin(Math.PI * t) * 10, a = Math.atan2(228 - 168, 92 - 10) + Math.PI / 2 + 0.5 + (R2() - 0.5) * 0.5, len = 3 + R2() * 5 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08));
    line(g, bez(bx, by, bx + Math.cos(a) * len * 0.4, by + Math.sin(a) * len * 0.4, bx + Math.cos(a - 0.4) * len * 0.8, by + Math.sin(a - 0.4) * len * 0.8, bx + Math.cos(a - 0.6) * len, by + Math.sin(a - 0.6) * len, 4), 1.6 + R2() * 1.2, C.mane, 0.95, 0.45);
  }
  for (let i = 0; i < 10; i++) { const t = 0.1 + R2() * 0.8, bx = 92 - t * 82, by = 225 - t * 60 + Math.sin(Math.PI * t) * 9; line(g, bez(bx, by, bx - 6, by - 3, bx - 12, by - 6, bx - 17, by - 10, 5), 0.7, C.maneLight, 0.6, 0.3); }
  fadeBand(g, 22, 128, 42, 146);      // (the root of the neck goes in under the shoulder: soft, so it never shows an edge)
  void R;
}

// ---- the head: long, pale, the dark muzzle, ears up, the bridle
const HEAD = shape([88, 224, 94, 226, 102, 221, 110, 214, 118, 205, 128, 196, 138, 190, 146, 186, 150, 181, 149, 176, 145, 174, 138, 175, 128, 179, 120, 183,
  112, 187, 105, 192, 99, 198, 94, 205, 89, 212, 86, 218]);
function drawHead(g, C, R) {
  // the far ear, behind
  g.fillStyle = css(C.shade); path(g, shape([97, 222, 101, 228, 107, 233, 107, 227, 104, 221])); g.fill();
  path(g, HEAD); g.fillStyle = css(C.pale); g.fill();
  inside(g, HEAD, () => {
    g.fillStyle = grad(g, 112, 214, 120, 176, [[0, C.pale, 0], [0.6, C.light, 0.3], [1, C.shade, 0.6]]); g.fillRect(80, 160, 80, 72);
    glow(g, 104, 206, 10, C.whiteish, 0.45, 1.1); glow(g, 122, 196, 10, C.whiteish, 0.4, 0.6);
    // the muzzle darkening to its end, as he paints it
    g.fillStyle = grad(g, 128, 196, 150, 178, [[0, C.muzzle, 0], [0.55, C.muzzle, 0.6], [1, C.muzzle, 0.92]]); g.fillRect(118, 160, 40, 46);
    // the jaw's round, a little shadow under it
    g.strokeStyle = css(C.shade, 0.35); g.lineWidth = 2; g.beginPath(); g.arc(103, 204, 8, Math.PI * 0.8, Math.PI * 1.5); g.stroke();
  });
  path(g, HEAD); g.strokeStyle = css(C.dark, 0.35); g.lineWidth = 1; g.stroke();
  // the near ear, up and a little forward
  const EAR = shape([87, 223, 88, 228, 91, 233, 94, 233, 96, 227, 95, 222, 91, 221]);
  path(g, EAR); g.fillStyle = css(C.pale); g.fill();
  inside(g, EAR, () => { g.fillStyle = css(C.shade, 0.5); path(g, shape([90, 224, 91, 228, 93, 231, 94, 227, 93, 223])); g.fill(); });
  path(g, EAR); g.strokeStyle = css(C.dark, 0.4); g.lineWidth = 0.9; g.stroke();
  // the forelock, a few dark locks over the brow between the ears
  for (let i = 0; i < 5; i++) line(g, bez(93 + i * 1.4, 225, 97 + i * 1.6, 222, 101 + i * 1.8, 219, 104 + i * 2, 216 - i * 0.5, 4), 1.4, C.mane, 0.85, 0.4);
  // the eye: a dark almond, its lid line over it, a glint of the pale rim behind
  g.save(); g.translate(104, 210); g.rotate(-0.6);
  g.fillStyle = css(C.eyeRim, 0.8); g.beginPath(); g.ellipse(0, 0, 5.6, 2.9, 0, 0, TAU); g.fill();
  g.fillStyle = css(C.eye); g.beginPath(); g.ellipse(1.3, -0.1, 3.7, 2.4, 0, 0, TAU); g.fill();
  g.restore();
  line(g, bez(97, 212, 100, 216, 106, 216, 110, 212.5, 5), 1.1, C.dark, 0.8);
  // the nostril and the mouth
  line(g, bez(143, 184, 145, 186, 147.5, 185.5, 148, 182, 4), 1.8, C.nostril, 0.95);
  line(g, bez(148, 176, 144, 175.5, 139, 176, 133, 177, 4), 1.1, C.nostril, 0.85);
  // the bridle: headpiece behind the ears, browband, cheekpiece to the bit, noseband, throatlatch; the ring of the bit
  const B = C.bridle;
  line(g, bez(94, 224, 94, 216, 95, 208, 98, 200, 6), 1.5, B, 0.95, 0.15);
  line(g, bez(95, 221, 101, 219, 107, 217, 111, 214, 4), 1.4, B, 0.95, 0.15);
  line(g, bez(98, 200, 106, 194, 116, 187, 123, 181, 8), 1.4, B, 0.95, 0.15);
  line(g, bez(134, 193, 131, 188, 129, 183, 128, 178, 6), 1.5, B, 0.95, 0.15);
  line(g, bez(93, 221, 90, 214, 91, 206, 95, 200, 6), 1.2, B, 0.85, 0.15);
  g.strokeStyle = css(C.iron, 0.95); g.lineWidth = 1.1; g.beginPath(); g.arc(124, 180, 2.4, 0, TAU); g.stroke();
  void R;
}

// ---- the tail: long, dark, hanging straight to near the hocks, a few lighter hairs
const TAIL = shape([-82, 160, -94, 158, -105, 150, -112, 136, -115, 114, -114, 88, -110, 60, -105, 36, -101, 16, -97, 4, -93, 1, -91, 12, -91, 34, -91, 60, -90, 88, -88, 112, -85, 132, -80, 148]);
function drawTail(g, C, R) {
  path(g, TAIL); g.fillStyle = css(C.mane); g.fill();
  inside(g, TAIL, () => { glow(g, -100, 118, 9, C.maneLight, 0.5, 4); g.fillStyle = grad(g, 0, 160, 0, 0, [[0, C.mane, 0], [1, C.dark, 0.4]]); g.fillRect(-120, 0, 60, 164); });
  const R2 = rngOf(5571);
  for (let i = 0; i < 22; i++) { const x = -108 + R2() * 20, y0 = 140 - R2() * 30, y1 = 14 + R2() * 40; line(g, bez(x, y0, x - 2, (y0 + y1) / 2 + 20, x + 1, y1 + 10, x + (R2() - 0.5) * 6, y1, 6), 0.8 + R2() * 0.8, R2() < 0.6 ? C.maneLight : C.dark, 0.5, 0.3); }
  for (let i = 0; i < 9; i++) { const x = -102 + R2() * 10; line(g, bez(x, 22, x - 1, 14, x + (R2() - 0.5) * 4, 8, x + (R2() - 0.5) * 7, 2 + R2() * 4, 4), 1.4, C.mane, 0.85, 0.4); }
  fadeBand(g, -82, 164, -82, 150);
  void R;
}

// ---- the legs: each two parts, hanging from (0, 0); the top of the upper part goes in under the body, softly
function drawForeUp(g, C) {
  const P = shape([-16, 22, -16, 8, -13, -8, -10, -24, -7, -38, -6, -47, -5, -51, 6, -51, 7, -47, 8, -38, 10, -24, 13, -8, 15, 8, 14, 22]);
  path(g, P); g.fillStyle = grad(g, 0, 22, 0, -50, [[0, C.grey], [0.35, C.legTop], [1, C.legMid]]); g.fill();
  inside(g, P, () => { g.fillStyle = grad(g, -12, 0, 12, 0, [[0, C.light, 0.35], [0.5, C.light, 0], [1, C.dark, 0.35]]); g.fillRect(-18, -53, 36, 78); });
  g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.9; path(g, P); g.stroke();
  fadeBand(g, 0, 22, 0, 6);
}
function drawForeLo(g, C) {
  // knee, cannon, fetlock, the pastern sloping forward, the hoof
  const P = shape([-6, 5, -6.5, -3, -5, -10, -4, -22, -4, -34, -4.8, -41, -5, -46, -4.2, -49, -6, -55, 11, -55, 9, -51, 6.5, -47, 6, -42, 5, -34, 5, -22, 5.5, -10, 7, -3, 6.5, 5]);
  path(g, P); g.fillStyle = grad(g, 0, 5, 0, -46, [[0, C.legMid], [0.5, C.legLow], [1, C.legLow]]); g.fill();
  inside(g, P, () => {
    g.fillStyle = grad(g, -6, 0, 8, 0, [[0, C.light, 0.25], [0.5, C.light, 0], [1, C.dark, 0.3]]); g.fillRect(-8, -56, 18, 64);
    g.fillStyle = css(C.hoof); g.beginPath(); g.moveTo(-6, -48); g.lineTo(7, -46.5); g.lineTo(10, -55); g.lineTo(-6, -55); g.closePath(); g.fill();
  });
  g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.8; path(g, P); g.stroke();
}
function drawHindUp(g, C) {
  // the gaskin, from the thigh to the hock, its point jutting back
  const P = shape([-26, 26, -27, 10, -23, -6, -17, -20, -12, -34, -10, -46, -12, -53, -13, -57, 5, -58, 6, -50, 6, -40, 8, -28, 12, -14, 15, 0, 18, 14, 17, 26]);
  path(g, P); g.fillStyle = grad(g, 0, 26, 0, -56, [[0, C.grey], [0.4, C.legTop], [1, C.legMid]]); g.fill();
  inside(g, P, () => { g.fillStyle = grad(g, -20, 0, 14, 0, [[0, C.dark, 0.3], [0.45, C.light, 0.25], [1, C.shade, 0.35]]); g.fillRect(-30, -60, 52, 90); });
  g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.9; path(g, P); g.stroke();
  fadeBand(g, 0, 26, 0, 4);
}
function drawHindLo(g, C) {
  const P = shape([-7, 4, -7.5, -4, -5, -12, -4, -24, -4, -38, -4.8, -46, -5, -51, -4.2, -54, -6, -60, 11, -60, 9, -56, 6.5, -52, 6, -47, 5, -38, 5, -24, 5.5, -12, 6.5, -4, 6, 4]);
  path(g, P); g.fillStyle = grad(g, 0, 4, 0, -50, [[0, C.legMid], [0.5, C.legLow], [1, C.legLow]]); g.fill();
  inside(g, P, () => {
    g.fillStyle = grad(g, -6, 0, 8, 0, [[0, C.light, 0.2], [0.5, C.light, 0], [1, C.dark, 0.3]]); g.fillRect(-8, -62, 18, 68);
    g.fillStyle = css(C.hoof); g.beginPath(); g.moveTo(-6, -53); g.lineTo(7, -51.5); g.lineTo(10, -60); g.lineTo(-6, -60); g.closePath(); g.fill();
  });
  g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.8; path(g, P); g.stroke();
}
function drawStirrup(g, C) {
  // the leather from the bar to the iron, and the iron, silver, open
  line(g, [0, 0, 0.5, -10, 1, -20, 1.4, -27], 2.6, C.leather, 1, 0.08);
  g.strokeStyle = css(C.iron); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2.5, -27); g.bezierCurveTo(-6, -29, -6, -35, -4, -35.5); g.lineTo(6, -35.5); g.bezierCurveTo(8, -35, 8, -29, 5, -27); g.closePath(); g.stroke();
  g.fillStyle = css(C.ironDark, 0.9); g.fillRect(-4.5, -36.2, 11, 1.6);
}
function drawRein(g, C) {
  // the two reins, slack, from the bit back to the withers (stretched between them as the head goes)
  line(g, bez(0, 0, 30, -19, 66, -19, 100, -1, 18), 1.3, C.bridle, 0.95, 0.06);
  line(g, bez(0, 0, 34, -14, 64, -15, 100, 1, 18), 1.0, C.bridle, 0.8, 0.06);
}
// ---- seen head on: one broad breast with the forearm's muscle at each side and the shadow under it, the barrel beyond,
// the saddle's flaps just showing past the shoulders; the neck and the face are their own cards (so the head can go down)
function drawFront(g, C) {
  g.fillStyle = css(C.shade); g.beginPath(); g.ellipse(0, 128, 36, 26, 0, 0, TAU); g.fill();
  for (const s of [-1, 1]) {
    const FL = shape([s * 28, 156, s * 34, 154, s * 37, 144, s * 36, 132, s * 32, 128, s * 28, 132]);
    path(g, FL); g.fillStyle = css(C.saddleDark); g.fill();
    line(g, [s * 35, 132, s * 35.5, 116, s * 36, 102], 2, C.leather, 0.9, 0.08);
    g.strokeStyle = css(C.iron, 0.9); g.lineWidth = 1.3; g.beginPath(); g.ellipse(s * 36, 98, 2.8, 4.2, 0, 0, TAU); g.stroke();
  }
  g.fillStyle = css(C.saddle); g.beginPath(); g.ellipse(0, 163, 15, 5, 0, 0, TAU); g.fill();
  const CH = shape([-31, 150, -33, 130, -29, 110, -19, 99, 0, 96, 19, 99, 29, 110, 33, 130, 31, 150, 17, 160, 0, 162, -17, 160]);
  path(g, CH); g.fillStyle = css(C.grey); g.fill();
  inside(g, CH, () => {
    glow(g, 0, 134, 24, C.light, 0.65, 1.2);
    for (const s of [-1, 1]) { g.fillStyle = grad(g, s * 30, 0, s * 14, 0, [[0, C.shade, 0.55], [1, C.shade, 0]]); g.fillRect(s > 0 ? 14 : -34, 92, 20, 70); }
    g.fillStyle = grad(g, 0, 118, 0, 95, [[0, C.shade, 0], [1, C.dark, 0.7]]); g.fillRect(-40, 90, 80, 30);
  });
  path(g, CH); g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 1; g.stroke();
}
// the neck from in front, the mane lying along its right side (our left)
function drawFrontNeck(g, C) {
  const NK = shape([-15, 146, -16, 168, -14, 188, -11, 204, 11, 204, 14, 188, 16, 168, 15, 146]);
  path(g, NK); g.fillStyle = css(C.grey); g.fill(); inside(g, NK, () => { glow(g, 3, 180, 13, C.pale, 0.5, 1.8); glow(g, -13, 176, 7, C.shade, 0.5, 2.4); });
  path(g, shape([-11, 203, -14.5, 192, -16, 178, -15.5, 166, -13, 168, -12.5, 180, -10.5, 192])); g.fillStyle = css(C.mane, 0.8); g.fill();      // (the edge of the mane, lying on the far side of the neck)
  fadeBand(g, 0, 141, 0, 152);
}
// the long face toward the eye, carried a little to one side: broad at the brow, the eyes at its very edges, tapering to
// a soft muzzle; the ears up
function drawFrontFace(g, C) {
  for (const s of [-1, 1]) { const E = shape([s * 6, 232, s * 10, 240, s * 14, 248, s * 16, 243, s * 14, 234, s * 11, 229]); path(g, E); g.fillStyle = css(C.pale); g.fill(); g.strokeStyle = css(C.dark, 0.4); g.lineWidth = 0.9; g.stroke(); }
  const FACE = shape([-14, 234, -17, 222, -16, 210, -12, 198, -9, 186, -7, 176, -8.5, 168, -6, 162, 0, 160, 6, 162, 8.5, 168, 7, 176, 9, 186, 12, 198, 16, 210, 17, 222, 14, 234, 0, 237]);
  path(g, FACE); g.fillStyle = css(C.pale); g.fill();
  inside(g, FACE, () => {
    glow(g, 2, 210, 12, C.whiteish, 0.45, 2.0);
    for (const s of [-1, 1]) { g.fillStyle = grad(g, s * 16, 0, s * 5, 0, [[0, C.shade, 0.55], [1, C.shade, 0]]); g.fillRect(s > 0 ? 5 : -18, 160, 13, 78); }
    g.fillStyle = grad(g, 0, 186, 0, 161, [[0, C.muzzle, 0], [1, C.muzzle, 0.6]]); g.fillRect(-16, 158, 32, 30);
  });
  path(g, FACE); g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.9; g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = css(C.eye, 0.85); g.beginPath(); g.ellipse(s * 15.8, 212, 1.1, 2.4, 0, 0, TAU); g.fill(); }
  line(g, [-4.5, 168, -3.5, 165.5, -4, 163.5], 1.4, C.nostril, 0.7); line(g, [4.5, 168, 3.5, 165.5, 4, 163.5], 1.4, C.nostril, 0.7);
  line(g, bez(-14, 224, -5, 222, 5, 222, 14, 224, 6), 1.2, C.bridle, 0.85, 0.15);
  line(g, bez(-8, 182, -3, 180.5, 3, 180.5, 8, 182, 6), 1.2, C.bridle, 0.85, 0.15);
  fadeBand(g, 0, 158, 0, 166);
}
// ---- seen from behind: the round quarters with the tail down between them, the cantle, the flaps and stirrups; the neck
// and the ears beyond are their own card (so the head can go down out of sight)
function drawBack(g, C) {
  g.fillStyle = css(C.shade); g.beginPath(); g.ellipse(0, 126, 36, 25, 0, 0, TAU); g.fill();
  for (const s of [-1, 1]) {
    const FL = shape([s * 28, 158, s * 34, 156, s * 37, 146, s * 36, 132, s * 32, 128, s * 28, 132]);
    path(g, FL); g.fillStyle = css(C.saddleDark); g.fill();
    line(g, [s * 35, 132, s * 35.5, 116, s * 36, 102], 2, C.leather, 0.9, 0.08);
    g.strokeStyle = css(C.iron, 0.9); g.lineWidth = 1.3; g.beginPath(); g.ellipse(s * 36, 98, 2.8, 4.2, 0, 0, TAU); g.stroke();
  }
  g.fillStyle = css(C.saddle); g.beginPath(); g.ellipse(0, 166, 16, 6, 0, 0, TAU); g.fill(); g.strokeStyle = css(C.saddleRim, 0.9); g.lineWidth = 2; g.beginPath(); g.ellipse(0, 167, 15, 5, 0, Math.PI, TAU); g.stroke();
  const Q = shape([-34, 138, -35, 120, -31, 104, -21, 96, -8, 94, 8, 94, 21, 96, 31, 104, 35, 120, 34, 138, 28, 152, 16, 160, 0, 162, -16, 160, -28, 152]);
  path(g, Q); g.fillStyle = css(C.grey); g.fill();
  inside(g, Q, () => { glow(g, -14, 140, 18, C.light, 0.6, 1.2); glow(g, 14, 140, 18, C.light, 0.6, 1.2); g.fillStyle = grad(g, 0, 116, 0, 92, [[0, C.shade, 0], [1, C.dark, 0.6]]); g.fillRect(-40, 88, 80, 30); });
  path(g, Q); g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 1; g.stroke();
  const T = shape([-5, 162, -10, 152, -12, 124, -12, 90, -12, 56, -11, 28, -7, 10, 0, 5, 7, 10, 11, 28, 12, 56, 12, 90, 12, 124, 10, 152, 5, 162]);
  path(g, T); g.fillStyle = css(C.mane); g.fill();
  const R2 = rngOf(5573); for (let i = 0; i < 12; i++) { const x = -8 + R2() * 16; line(g, bez(x, 150, x - 1, 110, x + 1, 60, x + (R2() - 0.5) * 6, 10 + R2() * 20, 6), 0.8, C.maneLight, 0.5, 0.3); }
}
function drawBackHead(g, C) {
  const NK = shape([-11, 164, -13, 186, -10, 204, -5, 214, 5, 214, 10, 204, 13, 186, 11, 164]);
  path(g, NK); g.fillStyle = css(C.grey); g.fill(); inside(g, NK, () => glow(g, -3, 194, 10, C.light, 0.4, 1.6));
  path(g, shape([11, 210, 15, 196, 17, 176, 17, 166, 13, 166, 12, 180, 10, 198])); g.fillStyle = css(C.mane, 0.95); g.fill();
  for (const s of [-1, 1]) { path(g, shape([s * 4, 212, s * 7, 219, s * 10, 226, s * 12, 223, s * 11, 216, s * 8, 210])); g.fillStyle = css(C.shade); g.fill(); g.strokeStyle = css(C.dark, 0.4); g.lineWidth = 0.9; g.stroke(); }
}
function drawEndLeg(g, C, back) {
  // a leg seen from in front or behind: the forearm or the gaskin wide at its top, the knee or the hock, the cannon, the hoof
  const P = shape(back
    ? [-13, 10, -13, -10, -10, -30, -8, -46, -10, -52, -7, -60, -5.5, -72, -5.5, -88, -7, -96, -8.5, -103, 8.5, -103, 7, -96, 5.5, -88, 5.5, -72, 7, -60, 10, -52, 8, -46, 10, -30, 13, -10, 13, 10]
    : [-12, 8, -12, -10, -9, -30, -7, -44, -8.5, -50, -6, -58, -5, -72, -5, -88, -7, -96, -8.5, -101, 8.5, -101, 7, -96, 5, -88, 5, -72, 6, -58, 8.5, -50, 7, -44, 9, -30, 12, -10, 12, 8]);
  path(g, P); g.fillStyle = grad(g, 0, 8, 0, -100, [[0, C.grey], [0.25, C.legTop], [0.55, C.legMid], [1, C.legLow]]); g.fill();
  inside(g, P, () => {
    g.fillStyle = grad(g, -10, 0, 10, 0, [[0, C.dark, 0.3], [0.45, C.light, 0.25], [1, C.dark, 0.35]]); g.fillRect(-14, -106, 28, 118);
    g.fillStyle = css(C.hoof); g.beginPath(); g.ellipse(0, -101, 9, 5, 0, 0, TAU); g.fill();
  });
  g.strokeStyle = css(C.dark, 0.3); g.lineWidth = 0.8; path(g, P); g.stroke();
  fadeBand(g, 0, back ? 10 : 8, 0, -8);
}
// his grass: a dark mass along the ground, flicked blades over it, a few lighter
function drawGrass(g, C, big, seed) {
  const R2 = rngOf(seed), W = big ? 58 : 40, H = big ? 26 : 19;
  for (let i = 0; i < (big ? 70 : 46); i++) {
    const x0 = (R2() * 2 - 1) * W, edge = 1 - Math.abs(x0) / W, h = H * (0.25 + 0.75 * R2()) * (0.35 + 0.65 * Math.sqrt(edge)), lean = (R2() - 0.5) * 0.9;
    const c = R2() < 0.7 ? C.grassDark : R2() < 0.6 ? C.grassMid : C.grassLight;
    line(g, bez(x0, -1, x0 + lean * h * 0.3, h * 0.4, x0 + lean * h * 0.7, h * 0.8, x0 + lean * h, h, 5), 1.6 + R2() * 1.6, c, 0.85 + R2() * 0.15, 0.6);
  }
}

// The colours: his, as measured on the photograph, put through col (the work's palette, the swatch nearest). They are
// lifted where the game's finish (src/finish.js) would otherwise sit them too dark, and held down where it would lift them:
// measured on the look camera against his page (see the show's notes).
function colours(col) {
  return {
    grey: col('#6c6e6b', 0.05), light: col('#8d918c', 0.05), pale: col('#9a9e98', 0.05), whiteish: col('#b4b6ae', 0.05), shade: col('#525452', 0.05), dark: col('#2e302f', 0.05),
    legTop: col('#5e5f5b', 0.05), legMid: col('#474644', 0.05), legLow: col('#302f2d', 0.05), hoof: col('#22201e', 0.03),
    mane: col('#37322e', 0.03), maneLight: col('#57514b', 0.05), muzzle: col('#5f5750', 0.05), nostril: col('#191716', 0.03), eye: col('#221c18', 0.03), eyeRim: col('#8a7d76', 0.05),
    bridle: col('#191817', 0.03), iron: col('#a9a8a2', 0.05), ironDark: col('#4c4b47', 0.05), leather: col('#5e3f2a', 0.05),
    saddle: col('#8c6446', 0.05), saddleLight: col('#a87b5a', 0.05), saddleDark: col('#664330', 0.05), saddleRim: col('#9c4a32', 0.05), girth: col('#a08c3c', 0.05), girthDark: col('#6e5f2a', 0.05),
    grassDark: col('#283220', 0.04), grassMid: col('#384a24', 0.04), grassLight: col('#557832', 0.04),
  };
}

// The sheet: 2048 x 1024, each part in its own cell, packed in rows. Returns { tex, F }: F[name] = { r: [u0, v0, du, dv],
// box, pivot }.
const AW = 2048, AH = 1024, PAD = 4;
const DRAW = { body: drawBody, neck: drawNeck, head: drawHead, tail: drawTail, stirrup: drawStirrup, rein: drawRein, foreUp: drawForeUp, foreLo: drawForeLo, hindUp: drawHindUp, hindLo: drawHindLo,
  fBody: drawFront, bBody: drawBack, fNeck: drawFrontNeck, fFace: drawFrontFace, bHead: drawBackHead, fLeg: (g, C) => drawEndLeg(g, C, false), bLeg: (g, C) => drawEndLeg(g, C, true), grassA: (g, C) => drawGrass(g, C, true, 263), grassB: (g, C) => drawGrass(g, C, false, 264) };
const ORDER = ['tail', 'fBody', 'bBody', 'body', 'neck', 'hindUp', 'head', 'fFace', 'bHead', 'fNeck', 'fLeg', 'bLeg', 'foreUp', 'foreLo', 'hindLo', 'stirrup', 'rein', 'grassA', 'grassB'];
export function* makeAtlas(col, { low = false } = {}) {
  const k = low ? 0.5 : 1, cv = document.createElement('canvas'); cv.width = AW * k; cv.height = AH * k;
  // (drawn on the processor: each drawing is done in its own slice of the build, not all at once when the sheet goes up)
  const g = cv.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round'; g.lineJoin = 'round';
  const C = colours(col), F = {};
  let x = 0, y = 0, rowH = 0;
  for (const name of ORDER) {
    const P = PARTS[name], [x0, y0, x1, y1] = P.box, w = Math.ceil((x1 - x0) * K) + PAD * 2, h = Math.ceil((y1 - y0) * K) + PAD * 2;
    if (x + w > AW) { x = 0; y += rowH; rowH = 0; }
    rowH = Math.max(rowH, h);
    g.save(); g.scale(k, k); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.setTransform(K * k, 0, 0, -K * k, (x + PAD - x0 * K) * k, (y + PAD + y1 * K) * k);
    DRAW[name](g, C, rngOf(name.length * 977));
    g.restore();
    g.getImageData(x * k, y * k, 1, 1);      // (the canvas does its drawing now, in this slice)
    // (the sheet goes up as it is, not turned over: its top row is v 0, so the box's foot is at (y + PAD + h') / AH)
    const iw = (x1 - x0) * K, ih = (y1 - y0) * K;
    F[name] = { r: [(x + PAD) / AW, (y + PAD + ih) / AH, iw / AW, -ih / AH], box: P.box, pivot: P.pivot };
    x += w;
    yield;
  }
  if (y + rowH > AH) console.error('phillips: the sheet is too small for his drawings');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.premultiplyAlpha = true; tex.flipY = false;
  return { tex, F };
}

// ------------------------------------------------------------------ the cards --
// n flat cards in one draw call, drawn in the order they are put (the horse back to front: no sorting, no depth written).
// Each is a quad (x -0.5..0.5, y 0..1) placed by its own matrix, with its cell of the sheet, a shade (the far legs are
// darker), how much of it shows, and a cross-fade key: the side view and the end view share one dissolve, in the horse's
// own frame (uRoot), so where one gives a pixel up the other takes it, and together they always cover the horse.
export class HorseCards {
  constructor(n, tex) {
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    this.rect = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.misc = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.rect.setUsage(THREE.DynamicDrawUsage); this.misc.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aRect', this.rect); geo.setAttribute('aMisc', this.misc);
    const u = this.u = { uRoot: { value: new THREE.Vector4(0, 0, 0, 1) }, uRight: { value: new THREE.Vector2(1, 0) }, uTint: { value: new THREE.Color(TINT[0], TINT[1], TINT[2]) }, uGone: { value: 0 } };
    const m = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.userData.u = u;      // (uGone: an escapee coming apart, src/escapes.js)
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'attribute vec4 aRect; attribute vec4 aMisc; uniform vec4 uRoot; uniform vec2 uRight; varying vec3 vCard; varying vec2 vHorse;\n' + sh.vertexShader
        .replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = aRect.xy + uv * aRect.zw; vCard = aMisc.xyz;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 hw = modelMatrix * instanceMatrix * vec4(position, 1.0); vHorse = vec2(dot(hw.xz - uRoot.xz, uRight), hw.y - uRoot.y) / uRoot.w; }`);
      sh.fragmentShader = 'uniform vec3 uTint; uniform float uGone; varying vec3 vCard; varying vec2 vHorse;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (sampledDiffuseColor.a > 0.0) diffuseColor.rgb /= sampledDiffuseColor.a;
  diffuseColor.rgb *= uTint * vCard.y;
  {
    // (coming and going, it comes in and goes out in soft pools over the whole horse at once, not card by card, so no card
    // is ever seen through another)
    vec2 q = vHorse * 0.06;
    float m3 = 0.5 + 0.5 * sin(q.x * 1.1 + 1.3 * sin(q.y * 0.9 + 1.9)) * sin(q.y * 1.2 + 1.4 * sin(q.x * 0.8 + 0.4));
    float show = vCard.x;
    if (show < 0.999) diffuseColor.a *= smoothstep(m3 - 0.08, m3 + 0.08, show * 1.2 - 0.1);
  }
  if (uGone > 0.0) { float hh = fract(sin(dot(floor(gl_FragCoord.xy / 2.0), vec2(12.9898, 78.233))) * 43758.5453); if (hh < uGone * 1.02) discard; }
  {
    // (the side view going and the end view coming, in soft pools on the horse itself, the same pools for every card of it)
    float xf = vCard.z;
    if (xf != 0.0) {
      vec2 q = vHorse * 0.09;
      float m2 = 0.5 + 0.5 * sin(q.x * 0.9 + 1.7 * sin(q.y * 0.8 + 0.6)) * sin(q.y * 1.0 + 1.5 * sin(q.x * 0.7 + 2.1));
      float kx = abs(xf) * 1.6 - 0.3; diffuseColor.a *= smoothstep(-0.3, 0.3, xf > 0.0 ? kx - m2 : m2 - kx);      // (soft-edged pools, the key stretched so each side starts and ends clean: no floating shards mid-change)
    }
  }
  if (diffuseColor.a < 0.01) discard;`);
    };
    m.forceSinglePass = true; m.customProgramCacheKey = () => 'phillips-cards';
    this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.renderOrder = 6;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.n = n; this.k = 0;
  }
  begin() { this.k = 0; }
  // the next card: its matrix (quad to world), its cell, shade, show (0..1), cross-fade key
  push(M, fr, shade, show, xf) {
    if (this.k >= this.n || show <= 0.002) return;
    const i = this.k++; this.mesh.setMatrixAt(i, M);
    const R = this.rect.array, Q = this.misc.array;
    R[i * 4] = fr.r[0]; R[i * 4 + 1] = fr.r[1]; R[i * 4 + 2] = fr.r[2]; R[i * 4 + 3] = fr.r[3];
    Q[i * 4] = show; Q[i * 4 + 1] = shade; Q[i * 4 + 2] = xf; Q[i * 4 + 3] = 0;
  }
  end() { this.mesh.count = this.k; this.mesh.instanceMatrix.needsUpdate = true; this.rect.needsUpdate = true; this.misc.needsUpdate = true; }
}

// ------------------------------------------------------------------ the horse, posed --
export function newPose() {
  return {
    x: 0, y: 0, z: 0, hx: 1, hz: 0, scale: 1, show: 1,
    phase: 0, walk: 0,                   // the stride (in strides) and how much it is walking (0 standing .. 1)
    neck: 0, head: 0, nod: 0,             // radians: the neck up (+) or down (-) from his pose, the head's nose up (+) or down
    tail: 0, swish: 0,                    // the tail's hang (radians, + out behind) and a swish (0..1, its sideways squash)
    paw: 0,                               // the near forefoot pawing: 0..1 through one scrape
    rest: 0,                              // resting the near hind (0..1): the hip let down, the hoof tipped up
    reach: 0,                             // grazing: the shoulders let down and forward, the near forefoot a step on (0..1)
    pawK: 1,                              // (and how big a paw: less with Reduce motion)
    stir: 0,                              // the stirrup's swing (radians)
    pitch: 0, bob: 0,                     // the body's tilt (radians, nose up +) and rise (his pixels)
    sideK: 1, endK: 0, front: true,       // (worked out: the side view's share, the end view's, which end)
    endOn: false, endS: 0, mir: 1,        // (kept from frame to frame: the end view chosen, how far it has come in, the side drawn)
  };
}

const _M = new THREE.Matrix4(), _P = new THREE.Vector2(), _J = new THREE.Vector2(), _K = new THREE.Vector2(), _F = new THREE.Vector2(), _B = new THREE.Vector2();
// (the frame the horse is drawn in this frame: its foot on the floor, the eye's right along the floor, the way to the eye)
const W = { ox: 0, oy: 0, oz: 0, rx: 1, rz: 0, nx: 0, nz: 1, s: 1, mir: 1, sq: 1 };
// A card: the part's box (his pixels, quad 0..1 over it), turned by ang about its pivot, the pivot put at (jx, jy) in the
// horse's frame; then mirrored if it faces the eye's left, squashed along its length as it turns toward the eye, and stood
// in the room; d: how far toward the eye (metres) it is lifted, to keep it in front of the card under it.
function card(C, fr, ang, jx, jy, shade, show, xf, d = 0) {
  const fb = fr.box, x0 = fb[0], y0 = fb[1], x1 = fb[2], y1 = fb[3], px = fr.pivot[0], py = fr.pivot[1];
  const c = Math.cos(ang), s = Math.sin(ang), w = x1 - x0, h = y1 - y0;
  // quad (qx -0.5..0.5, qy 0..1) to his pixels: X = x0 + (qx + 0.5) w, Y = y0 + qy h; less the pivot, turned, plus the joint
  const ax = c * w, ay = s * w, bx = -s * h, by = c * h;
  const ox = x0 + 0.5 * w - px, oy = y0 - py, tx = c * ox - s * oy + jx, ty = s * ox + c * oy + jy;
  // to the card's plane: a = mir * sq * X * S, b = Y * S
  const S = W.s * MPP, ma = W.mir * W.sq * S;
  const A00 = ax * ma, A01 = bx * ma, A02 = tx * ma, A10 = ay * S, A11 = by * S, A12 = ty * S;
  _M.set(
    W.rx * A00, W.rx * A01, W.nx, W.ox + W.rx * A02 + W.nx * d,
    A10, A11, 0, W.oy + A12,
    W.rz * A00, W.rz * A01, W.nz, W.oz + W.rz * A02 + W.nz * d,
    0, 0, 0, 1);
  C.push(_M, fr, shade, show, xf);
}
// two-part leg: from the joint J to the foot F, lengths L1, L2, the knee bending forward (+1) or back (-1); fills _K (knee)
function ik(J, F, L1, L2, bend) {
  let dx = F.x - J.x, dy = F.y - J.y, d = Math.hypot(dx, dy);
  const dmax = (L1 + L2) * 0.9995, dmin = Math.abs(L1 - L2) + 1;
  if (d > dmax) { F.x = J.x + dx / d * dmax; F.y = J.y + dy / d * dmax; dx = F.x - J.x; dy = F.y - J.y; d = dmax; }
  if (d < dmin) d = dmin;
  const a = Math.atan2(dy, dx), cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), al = Math.acos(cosA);
  // (pointing down, a forward bend puts the knee on the +x side: turning toward +x from straight down is turning anticlockwise)
  const k = a + al * bend;
  _K.set(J.x + Math.cos(k) * L1, J.y + Math.sin(k) * L1);
}
// the angle of a leg part hanging from a to b (0 straight down)
const hang = (ax, ay, bx, by) => Math.atan2(bx - ax, -(by - ay));

// Where each foot is in the walk (his pixels, from its standing place), at phase p (strides): stance and swing
function footAt(i, P, out) {
  const ph = (((P.phase + LEG_PH[i]) % 1) + 1) % 1, fore = i < 2, ex = DUTY * STRIDE;
  if (ph < DUTY) { out.x = ex * (0.5 - ph / DUTY); out.y = 0; }
  else { const q = (ph - DUTY) / (1 - DUTY), e = sm(q); out.x = ex * (-0.5 + e); out.y = (fore ? 15 : 12) * Math.sin(Math.PI * Math.min(1, q * 1.1)); }
  out.x *= P.walk; out.y *= P.walk;
  return out;
}

// (the body's pose this frame, for onBody: its pitch's cosine and sine, and its rise; and a foot's place in the walk)
const BP = { pc: 1, ps: 0, bob: 0 }, FOOT = { x: 0, y: 0 };
// a point on the body (his pixels, standing) where it is now: turned by the pitch about the girth (0, 100), and risen
function onBody(x, y, out) { const dy = y - 100; return out.set(x * BP.pc - dy * BP.ps, 100 + x * BP.ps + dy * BP.pc + BP.bob); }
// one leg of the side view: its two cards, from the joint on the body to its foot (i: near fore, far fore, near hind, far hind)
function sideLeg(C, F, P, i, near, sh, dS, lift) {
  const L = LEG_AT[i], fore = i < 2, G = fore ? LEGS.fore : LEGS.hind;
  onBody(L[0], L[1] - (i === 2 ? 4 * P.rest : 0), _J);
  footAt(i, P, FOOT);
  _F.set(L[2] + FOOT.x + (i === 0 ? 16 : i === 1 ? 4 : 0) * P.reach, FOOT.y);
  // (the paw: up and forward, down by 0.6 of it, then drawn back along the ground to where it stood: 0 at both ends)
  if (i === 0 && P.paw > 0) { const q = P.paw, k = P.pawK == null ? 1 : P.pawK; _F.x += 12 * k * Math.sin(Math.PI * q); _F.y += 22 * k * Math.sin(Math.PI * Math.min(1, q / 0.6)); }
  if (i === 2 && P.rest > 0) { _F.x += 7 * P.rest; _F.y += 5 * P.rest; }
  ik(_J, _F, G.L1, G.L2, G.knee);
  const a1 = hang(_J.x, _J.y, _K.x, _K.y), a2 = hang(_K.x, _K.y, _F.x, _F.y);
  const shade = near ? 1 : 0.72, dd = near ? lift * 6 : -lift * 2;
  card(C, fore ? F.foreUp : F.hindUp, a1, _J.x, _J.y, shade, sh, dS, dd);
  card(C, fore ? F.foreLo : F.hindLo, a2 + (i === 2 ? -0.35 * P.rest : 0), _K.x, _K.y, shade, sh, dS, dd + lift * 0.5);
}
// one leg of the end view, hanging from the elbow's height: drawn up from its foot as the foot comes up
function endLeg(C, Lg, P, i, x, near, sh, endX, lift) {
  footAt(i, P, FOOT);
  const up = FOOT.y * 0.9, S = W.s * MPP, bx = Lg.box, w = bx[2] - bx[0], h = bx[3] - bx[1], fold = 1 - up / h;      // (its top stays under the body; its foot comes up)
  const ca = (x + (bx[0] + bx[2]) / 2) * S, cb = (100 + BP.bob + bx[3] - h * fold) * S, d = near ? lift * 3 : -lift * 3;
  _M.set(W.rx * w * S, 0, W.nx, W.ox + W.rx * ca + W.nx * d,
    0, h * fold * S, 0, W.oy + cb,
    W.rz * w * S, 0, W.nz, W.oz + W.rz * ca + W.nz * d,
    0, 0, 0, 1);
  C.push(_M, Lg, near ? 1 : 0.72, sh, endX);
}
// a card of the end view: the part's box scaled (sx, sy) about its pivot, the pivot put at (x, y) in the horse's frame
function endPart(C, fr, x, y, sx, sy, shade, sh, endX, d) {
  const bx = fr.box, S = W.s * MPP, w = (bx[2] - bx[0]) * sx, h = (bx[3] - bx[1]) * sy;
  const ca = (x + ((bx[0] + bx[2]) / 2 - fr.pivot[0]) * sx) * S, cb = (y + (bx[1] - fr.pivot[1]) * sy) * S;
  _M.set(W.rx * w * S, 0, W.nx, W.ox + W.rx * ca + W.nx * d,
    0, h * S, 0, W.oy + cb,
    W.rz * w * S, 0, W.nz, W.oz + W.rz * ca + W.nz * d,
    0, 0, 0, 1);
  C.push(_M, fr, shade, sh, endX);
}
// The horse, posed P, seen from eye (a Vector3): its cards put into C, from where C is now. Order: back to front.
// dt: seconds since the last frame (the end view comes and goes over a third of a second); without it (a test posing it),
// it is as it would settle. Nothing is made in it: a frame's work is its arithmetic and its cards' matrices.
export function poseHorse(C, F, P, eye, dt) {
  // the frame: the card faces the eye about the upright; the horse faces the eye's right or left; near head on, the end view
  const tx = eye.x - P.x, tz = eye.z - P.z, tl = Math.hypot(tx, tz) || 1, hl = Math.hypot(P.hx, P.hz) || 1;
  W.nx = tx / tl; W.nz = tz / tl; W.rx = W.nz; W.rz = -W.nx;
  const side = (P.hx * W.rx + P.hz * W.rz) / hl, along = (P.hx * W.nx + P.hz * W.nz) / hl, across = Math.sqrt(Math.max(0, 1 - along * along));
  W.ox = P.x; W.oy = P.y; W.oz = P.z; W.s = P.scale;
  // Near head on or tail on (within 24 degrees) the end view is chosen, and it is let go only past 31 (so it never flickers
  // between them); it comes and goes as a dissolve over a third of a second, never sitting half way. Turning toward the eye
  // the side view draws in along its length as a paper horse turned would; which way it faces is changed only while the
  // end view covers it (so it is never seen to flip).
  if (!P.endOn && across < 0.407) { P.endOn = true; P.front = along > 0; }
  else if (P.endOn && across > 0.515) P.endOn = false;
  const goal = P.endOn ? 1 : 0;
  P.endS = dt == null ? goal : P.endS + clamp(goal - P.endS, -dt / 0.33, dt / 0.33);
  const k = P.endS * P.endS * (3 - 2 * P.endS);
  if (k > 0.98 || dt == null || (k < 0.02 && !P.endOn)) P.mir = side >= 0 ? 1 : -1;
  if (k > 0.98 || dt == null) P.front = along > 0;
  W.mir = P.mir; W.sq = 0.45 + 0.55 * across;
  P.sideK = 1 - k; P.endK = k;
  C.u.uRoot.value.set(P.x, P.y, P.z, P.scale * MPP); C.u.uRight.value.set(W.rx, W.rz);
  const sh = P.show, sideX = k > 0.001 ? -k : 0, endX = k < 0.999 ? k : 0, lift = 0.0012 * P.scale;
  BP.bob = P.bob; BP.pc = Math.cos(P.pitch); BP.ps = Math.sin(P.pitch);
  if (P.sideK > 0.001) {
    const dS = sideX;
    // legs: far ones first (darker), then the body, tail, neck, head, reins, stirrup, then the near legs
    sideLeg(C, F, P, 3, false, sh, dS, lift); sideLeg(C, F, P, 1, false, sh, dS, lift);
    onBody(0, 120, _B); card(C, F.body, P.pitch, _B.x, _B.y, 1, sh, dS, 0);
    // the tail: hangs from its root, a little out behind as it walks, swung by a swish (squashed: it swings toward the eye)
    { onBody(-86, 150, _P); const sq = W.sq; W.sq = sq * (1 - 0.35 * P.swish); card(C, F.tail, P.pitch * 0.5 - P.tail, _P.x, _P.y, 1, sh, dS, lift); W.sq = sq; }
    // the neck from its root in the shoulder; the head from the poll at the end of the neck
    onBody(NP[0] + 6 * P.reach, NP[1] - 16 * P.reach, _P); const na = P.pitch + P.neck + P.nod;
    card(C, F.neck, na, _P.x, _P.y, 1, sh, dS, lift * 2);
    const cn = Math.cos(na), sn = Math.sin(na), qx = 90 - NP[0], qy = 204 - NP[1], hx = _P.x + cn * qx - sn * qy, hy = _P.y + sn * qx + cn * qy, ha = na + P.head + HEAD_TILT;
    card(C, F.head, ha, hx, hy, 1, sh, dS, lift * 3);
    // the reins: from the bit (on the head) to the withers in front of the pommel (on the body), stretched between them
    {
      const ch = Math.cos(ha), shh = Math.sin(ha), bx0 = 124 - 90, by0 = 180 - 204, bitX = hx + ch * bx0 - shh * by0, bitY = hy + shh * bx0 + ch * by0;
      onBody(20, 168, _B); const dx = _B.x - bitX, dy = _B.y - bitY, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
      // (the drawing runs 0..100 along its length: scaled along it to the gap, it hangs as slack as it is long)
      const fr = F.rein, bx = fr.box, sx = len / 100, c = Math.cos(ang), s = Math.sin(ang), w = (bx[2] - bx[0]) * sx, h = bx[3] - bx[1];
      const Sx = W.s * MPP, ma = W.mir * W.sq * Sx, ox = bx[0] * sx + 0.5 * w, oy = bx[1];
      const ax = c * w, ay = s * w, bxx = -s * h, byy = c * h, ttx = c * ox - s * oy + bitX, tty = s * ox + c * oy + bitY;
      const A00 = ax * ma, A01 = bxx * ma, A02 = ttx * ma, A10 = ay * Sx, A11 = byy * Sx, A12 = tty * Sx, d = lift * 4;
      _M.set(W.rx * A00, W.rx * A01, W.nx, W.ox + W.rx * A02 + W.nx * d, A10, A11, 0, W.oy + A12, W.rz * A00, W.rz * A01, W.nz, W.oz + W.rz * A02 + W.nz * d, 0, 0, 0, 1);
      C.push(_M, fr, 1, sh, dS);
    }
    onBody(14.5, 127, _P); card(C, F.stirrup, P.pitch + P.stir, _P.x, _P.y, 1, sh, dS, lift * 4.5);
    sideLeg(C, F, P, 2, true, sh, dS, lift); sideLeg(C, F, P, 0, true, sh, dS, lift);
  }
  if (P.endK > 0.001) {
    // the end view: the four legs, the body, and the neck and head on their own cards. From in front: the hind legs, the
    // chest, the neck, the forelegs, then the face (which, grazing, comes down in front of them); from behind: the forelegs,
    // the neck and ears beyond (which, grazing, go down out of sight behind the quarters), the hind legs, then the quarters
    // and the tail over their tops.
    const fr = P.front, B = fr ? F.fBody : F.bBody, Lg = fr ? F.fLeg : F.bLeg, W0 = W.mir, sq = W.sq; W.mir = 1; W.sq = 1;
    const down = clamp(-(P.neck + P.nod) / 1.55, 0, 1), up = clamp((P.neck + P.nod) / 0.3, 0, 1), bob = BP.bob;
    if (fr) {
      endLeg(C, Lg, P, 3, -15, false, sh, endX, lift); endLeg(C, Lg, P, 2, 15, false, sh, endX, lift);
      card(C, B, 0, 0, bob, 1, sh, endX, 0);
      // (the neck shortens toward the eye as the head comes down; the face comes down in front of the forelegs to the grass)
      endPart(C, F.fNeck, 0, 150 + bob, 1, 1 - 0.75 * down + 0.08 * up, 1, sh, endX, lift);
      endLeg(C, Lg, P, 1, -13, true, sh, endX, lift); endLeg(C, Lg, P, 0, 13, true, sh, endX, lift);
      endPart(C, F.fFace, 0, 158 + bob - 140 * down + 6 * up, 1 - 0.1 * down, 1 - 0.12 * down - 0.08 * up, 1, sh, endX, lift * 4);
    } else {
      endLeg(C, Lg, P, 1, -12, false, sh, endX, lift); endLeg(C, Lg, P, 0, 12, false, sh, endX, lift);
      endPart(C, F.bHead, 0, 164 + bob - 95 * down + 5 * up, 1, 1, 0.9, sh, endX, -lift);
      endLeg(C, Lg, P, 3, -15, true, sh, endX, lift); endLeg(C, Lg, P, 2, 15, true, sh, endX, lift);
      card(C, B, 0, 0, bob, 1, sh, endX, 0);
    }
    W.mir = W0; W.sq = sq;
  }
}
// the drawing of a tuft of his grass at (x, y, z), facing the eye, scale s, mirrored or not
export function grassCard(C, fr, x, y, z, eye, s, mir, show) {
  const tx = eye.x - x, tz = eye.z - z, tl = Math.hypot(tx, tz) || 1, nx = tx / tl, nz = tz / tl, rx = nz, rz = -nx;
  const bx = fr.box, x0 = bx[0], y0 = bx[1], x1 = bx[2], y1 = bx[3], S = s * MPP, w = (x1 - x0) * S * (mir ? -1 : 1), h = (y1 - y0) * S, cx = (x0 + x1) / 2 * S * (mir ? -1 : 1);
  _M.set(rx * w, 0, nx, x + rx * cx, 0, h, 0, y + y0 * S, rz * w, 0, nz, z + rz * cx, 0, 0, 0, 1);
  C.push(_M, fr, 1, show, 0);
}
// The sheet sent up a strip at a time (the same as the Yasunobu's): see src/life/yasunobu.js
export { sendUp } from './yasunobu.js';
