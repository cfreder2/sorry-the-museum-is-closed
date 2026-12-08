// The menus hang in a picture frame (the owner, 2026-12-08: "when the controls show, or when you pause, put the menu inside
// a picture frame"). One carved gilt frame is painted once, here, on a canvas, and set as a CSS border image (--menuFrame):
// style.css gives it to the pause menu, the Controls screen and the controls card shown at the start of a new game
// (.framed). It is drawn as the frames in the galleries are: a moulding seen from the front, the light from above, so the
// top rail is brightest, the bottom darkest, and the corners mitre where the rails meet. From the outside in: a dark lip,
// a rounded torus catching the light, a band of carved leaves and beads, a deep cove, a bright bead, then the sight edge.
// The band's carving repeats every TILE pixels, so the rails can be any length (border-image-repeat: round).

const B = 64;                 // the moulding's width in the picture (border-image-slice)
const W = 4 * B;              // the whole picture: two corners and a middle the rails repeat
const TILE = 32;              // the carving's period along a rail: divides the middle (2B) so it repeats seamlessly

function paint() {
  const c = document.createElement('canvas'); c.width = c.height = W;
  const g = c.getContext('2d'), img = g.createImageData(W, W), px = img.data;
  // The profile from the outer edge (t = 0) to the sight edge (t = 1): how much light each part of it catches.
  const prof = t =>
    t < 0.05 ? 0.35 + 3 * t :                                    // the outer lip, in shadow
    t < 0.24 ? 0.55 + 0.6 * Math.sin((t - 0.05) / 0.19 * Math.PI) : // the torus, its crown in the light
    t < 0.56 ? 0.78 :                                            // the carved band (the carving is added below)
    t < 0.86 ? 0.42 + 0.5 * Math.pow((t - 0.56) / 0.3, 1.6) :      // the cove: dark at its foot, rising to the bead
    t < 0.93 ? 0.8 + 0.45 * Math.sin((t - 0.86) / 0.07 * Math.PI) : // the bead
    0.3;                                                          // the sight edge, down into the shadow by the picture
  const SIDE = [1.16, 1.04, 0.9, 0.74];       // top, left, right, bottom: the light comes from above
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const ds = [y, x, W - 1 - x, W - 1 - y], d = Math.min(...ds);
    const i = (y * W + x) * 4;
    if (d >= B) { px[i + 3] = 0; continue; }           // the middle: not part of the frame
    const side = ds.indexOf(d), t = (d + 0.5) / B;
    const u = side === 0 || side === 3 ? x : y;          // along the rail
    let k = prof(t) * SIDE[side];
    if (t >= 0.24 && t < 0.56) {
      // The carving: a run of leaves on the rails, a rosette in each corner block, a line of beads at the band's inner edge.
      const v = (t - 0.24) / 0.32, near = Math.min(u, W - 1 - u), corner = near < B;
      let carve;
      if (corner) {
        const cx = near - B * 0.4, cy = (v - 0.5) * B * 0.32, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx);
        carve = 0.5 + 0.5 * Math.cos(a * 8) * Math.exp(-r / 9) + 0.25 * Math.cos(r * 0.9);
      } else {
        const p = (u % TILE) / TILE * Math.PI * 2;
        carve = 0.5 + 0.38 * Math.sin(p + 2.2 * Math.sin(v * Math.PI)) * Math.sin(v * Math.PI) + 0.18 * Math.cos(2 * p - v * 6);
      }
      if (v > 0.86) carve = 0.45 + 0.5 * Math.max(0, Math.sin(u / TILE * Math.PI * 8));      // the beads
      k *= 0.55 + 0.75 * carve;
    }
    // Gilt: brown in the hollows, gold, pale where it catches the light.
    const s = Math.max(0, Math.min(1.35, k));
    const lo = [70, 42, 16], mid = [188, 140, 60], hi = [255, 232, 168];
    const m = s < 0.75 ? s / 0.75 : (s - 0.75) / 0.6, a0 = s < 0.75 ? lo : mid, a1 = s < 0.75 ? mid : hi;
    // A little wear, so it is old gilt and not a printed stripe.
    const n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, w = 1 + 0.06 * (n - 0.5);
    for (let ch = 0; ch < 3; ch++) px[i + ch] = Math.max(0, Math.min(255, (a0[ch] + (a1[ch] - a0[ch]) * Math.min(1, m)) * w));
    px[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

try { document.documentElement.style.setProperty('--menuFrame', `url(${paint()})`); } catch { /* no canvas: the menus keep their plain panels */ }
