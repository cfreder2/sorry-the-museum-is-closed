// Horses in line: the drawn Percherons of Rosa Bonheur's Study for The Horse Fair (src/life/93781-study-for-horse-fair.js),
// and the one that gets out (src/escape/sketchhorse.js). Nothing here is a solid model. A horse is a skeleton and, on each
// bone, one card of her drawing: her bare tan ground inside a brushed umber contour, a thin wash of sienna where she laid
// one, a little white. Every card turns about its own bone to face whoever is looking, and is as wide as that part of a
// horse is from there (a neck is deep from the side and narrow from in front), so the drawing holds from the toy's eye,
// from across the room and from the look camera alike, and never goes edge-on as a flat cut-out would. From in front or
// behind, where a barrel has no length, the breast, the face and the quarters are drawn as she drew them on the horses
// that come at you and go away. The cards are soft-edged and laid back to front, so a lost contour is really lost.
// The feet are set down by the stride (a trot, two beats, by diagonals; or a walk, four) and the legs worked back from
// them, so no foot slides; a horse that rears bends at the loins and stands on feet that stay where they are.
//
//   const A = atlas();                      the drawing: one small texture, made once, the first time it is wanted
//   const M = cards(n, { ground, ink });    one draw call: M.mesh (add it through L.add or the escape kit, which guard it)
//   const h = horse(coat);                  a horse: h.pose(M, state) lays its cards (state: where, which way, its stride)
//   M.begin(camera); ...pose...; M.end();   each frame: the cards are sorted for that camera and sent
//
// Only three.js is imported, so the drawing can be looked at on a page of its own.
import * as THREE from 'three';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const HH = 0.44;                       // a horse stands this high at the withers (metres): a heavy horse beside a 0.5 m toy
const PPH = 280;                              // texture pixels to one withers-height
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
function rng(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
// smooth noise along a line (for a brush's pressure and where it lifts off)
function wobble(seed) { const R = rng(seed), v = Array.from({ length: 64 }, () => R()); return t => { t = ((t % 64) + 64) % 64; const i = Math.floor(t), f = t - i, a = v[i], b = v[(i + 1) % 64]; return a + (b - a) * f * f * (3 - 2 * f); }; }

// ------------------------------------------------------------------ the drawing --
// Every part is drawn in its bone's own terms, in withers-heights: x runs along the bone from its first joint (0), y
// across it, positive towards the back of a horse's neck, the front of its leg, the top of its barrel.
// rect: [x0, x1, hw] (the card runs from x0 to x1 along the bone and hw either side of it); len: the bone's length;
// tr: how wide the part is seen end-on to a horse's side (from in front), as a share of its width from the side.
const PARTS = {};
const part = (name, rect, len, tr, draw) => { PARTS[name] = { name, x0: rect[0], x1: rect[1], hw: rect[2], len, tr, draw }; };
const mirror = pts => pts.concat(pts.slice().reverse().filter(p => Math.abs(p[0]) > 1e-4).map(p => [-p[0], p[1]]));

// The barrel, facing right; the bone is the line of the back, at 0.73 high (so y here is height less 0.73).
const T = (z, y) => [z, y - 0.73];
part('trunk', [-0.62, 0.52, 0.35], 1, 0.57, p => {
  const out = [[0.27, 1.0], [0.16, 0.972], [0.02, 0.956], [-0.12, 0.96], [-0.25, 0.988], [-0.36, 1.008], [-0.46, 0.978], [-0.535, 0.9], [-0.57, 0.79], [-0.565, 0.67], [-0.52, 0.57], [-0.42, 0.495], [-0.3, 0.468], [-0.2, 0.478], [-0.06, 0.44], [0.1, 0.428], [0.22, 0.446], [0.33, 0.5], [0.42, 0.6], [0.462, 0.7], [0.455, 0.8], [0.41, 0.9], [0.35, 0.97]].map(q => T(q[0], q[1]));
  p.fill(out);
  // where she shaded: under the barrel, behind the shoulder, the hollow of the flank, under the quarters
  for (let i = 0; i < 9; i++) p.wash(...T(-0.3 + i * 0.075, 0.485 + 0.02 * Math.sin(i * 1.7)), 0.085, 0.05, 0.1 * Math.sin(i), 0.36);
  p.wash(...T(0.2, 0.62), 0.05, 0.13, 0.2, 0.36); p.wash(...T(-0.23, 0.62), 0.06, 0.13, -0.25, 0.32); p.wash(...T(-0.47, 0.68), 0.075, 0.12, 0.25, 0.4);
  p.wash(...T(0.37, 0.62), 0.07, 0.1, -0.5, 0.3); p.wash(...T(-0.05, 0.58), 0.2, 0.09, 0, 0.2);
  // her white, scumbled thin and dry over the top of the back, the round of the quarters and the shoulder
  p.white(...T(-0.1, 0.9), 0.2, 0.06, 0, 0.42); p.white(...T(-0.4, 0.87), 0.11, 0.09, 0.4, 0.5); p.white(...T(0.3, 0.82), 0.08, 0.11, -0.5, 0.42); p.white(...T(0.02, 0.76), 0.2, 0.09, 0, 0.22);
  // the contour: the line of the back, over the croup and round the quarters; the breast; the belly, broken
  p.line([[0.31, 0.985], [0.27, 1.0], [0.16, 0.972], [0.02, 0.956], [-0.12, 0.96], [-0.25, 0.988], [-0.36, 1.008], [-0.46, 0.978], [-0.535, 0.9], [-0.57, 0.79], [-0.565, 0.68], [-0.54, 0.61]].map(q => T(q[0], q[1])), { w: 0.018, a: 0.95, lift: 0.16, ends: [0.5, 0.35], twin: 0.55 });
  p.line([[-0.24, 0.48], [-0.06, 0.44], [0.1, 0.428], [0.22, 0.446], [0.31, 0.49]].map(q => T(q[0], q[1])), { w: 0.013, a: 0.85, lift: 0.4, twin: 0.4 });
  p.line([[0.44, 0.84], [0.462, 0.72], [0.43, 0.61], [0.35, 0.515]].map(q => T(q[0], q[1])), { w: 0.016, a: 0.9, lift: 0.2, twin: 0.5 });
  p.line([[0.27, 0.965], [0.31, 0.87], [0.38, 0.75], [0.432, 0.67]].map(q => T(q[0], q[1])), { w: 0.008, a: 0.45, lift: 0.35 });
  p.line([[0.225, 0.63], [0.205, 0.54], [0.235, 0.47]].map(q => T(q[0], q[1])), { w: 0.008, a: 0.45, lift: 0.3 });
  p.line([[-0.29, 0.85], [-0.25, 0.73], [-0.262, 0.61], [-0.315, 0.51]].map(q => T(q[0], q[1])), { w: 0.009, a: 0.5, lift: 0.3 });
  p.line([[-0.43, 0.935], [-0.495, 0.83], [-0.5, 0.71]].map(q => T(q[0], q[1])), { w: 0.007, a: 0.4, lift: 0.35 });
});

// The neck, from the middle of its root to the poll: a Percheron's, thick and deep, the crest high and arched, the
// throat full; and the mane: a heavy horse's, standing up off the crest in tufts and falling back along this side of the
// neck in long locks. It is open at its root for a long way: it goes down into the shoulder and the withers without an edge.
part('neck', [-0.32, 0.66, 0.31], 0.58, 0.52, p => {
  const crest = [[-0.28, 0.15], [-0.12, 0.178], [0.04, 0.214], [0.18, 0.232], [0.32, 0.218], [0.46, 0.174], [0.57, 0.116], [0.62, 0.035]], throat = [[0.6, -0.085], [0.52, -0.14], [0.4, -0.168], [0.26, -0.176], [0.12, -0.196], [-0.02, -0.236], [-0.14, -0.276], [-0.28, -0.3]];
  const cy = x => { let i = 0; while (i < crest.length - 2 && crest[i + 1][0] < x) i++; const a = crest[i], b = crest[i + 1]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
  p.fill(crest.concat(throat));
  for (let i = 0; i < 7; i++) p.wash(-0.04 + i * 0.1, -0.13 + i * 0.012, 0.08, 0.055, -0.1, 0.3);
  p.wash(0.08, 0.0, 0.14, 0.12, 0, 0.14); p.white(0.26, -0.01, 0.17, 0.065, -0.12, 0.3);
  p.line(crest.slice(1), { w: 0.017, a: 0.9, lift: 0.14, ends: [0.15, 0.6] });
  p.line(throat.slice(0, -1), { w: 0.015, a: 0.9, lift: 0.1, ends: [0.7, 0.1], twin: 0.45 });      // (the throat drawn all the way down, so that from three-quarters, where it is the outline, it is a line and not an edge)
  p.line([[0.52, -0.076], [0.38, -0.108], [0.24, -0.128]], { w: 0.006, a: 0.35, lift: 0.4 });
  const R = rng(5);
  for (let i = 0; i < 10; i++) p.wash(0.02 + i * 0.058, cy(0.02 + i * 0.058) - 0.032, 0.058, 0.042, 0.2, 0.5, true);      // the mane's mass, darker than the coat
  for (let i = 0; i < 22; i++) {      // locks down this side of the neck, lying back the way the wind of its going lays them
    const x = 0.02 + i * 0.026 + R() * 0.012, y = cy(x), l = 0.055 + R() * 0.06 - Math.max(0, x - 0.44) * 0.2, back = 0.05 + R() * 0.04;
    p.line([[x + 0.008, y + 0.006], [x - back * 0.45, y - l * 0.45], [x - back * 1.0, y - l * 0.85], [x - back * 1.5, y - l + (R() - 0.5) * 0.02]], { w: 0.009 + R() * 0.007, a: 0.45 + R() * 0.4, lift: 0.08, ends: [0.8, 0.12] });
  }
  for (let i = 0; i < 13; i++) {      // and standing up off the crest, blown back in tufts
    const x = 0.06 + i * 0.043 + R() * 0.016, y = cy(x), l = 0.022 + R() * 0.026, back = 0.05 + R() * 0.035;
    p.line([[x + 0.01, y - 0.012], [x - back * 0.4, y + l * 0.8], [x - back, y + l + (R() - 0.5) * 0.008]], { w: 0.011 + R() * 0.006, a: 0.6 + R() * 0.3, lift: 0, ends: [0.9, 0.1] });
  }
  p.open(-0.32, 0.36);
});

// The head, from the poll to the lip: a heavy horse's long face, a little roman in the nose, a big round jowl, a
// deep muzzle.
part('head', [-0.06, 0.47, 0.17], 0.4, 0.66, p => {
  const out = [[-0.03, 0.074], [0.07, 0.096], [0.16, 0.092], [0.26, 0.08], [0.34, 0.072], [0.392, 0.054], [0.42, 0.0], [0.41, -0.056], [0.37, -0.084], [0.3, -0.074], [0.22, -0.092], [0.15, -0.136], [0.07, -0.142], [0.0, -0.108], [-0.04, -0.03]];
  p.fill(out);
  p.wash(0.1, -0.08, 0.09, 0.06, 0, 0.36); p.wash(0.38, -0.02, 0.05, 0.065, 0, 0.5); p.wash(0.24, -0.05, 0.1, 0.04, 0, 0.24); p.wash(0.03, 0.03, 0.06, 0.06, 0, 0.24);
  p.white(0.22, 0.035, 0.11, 0.03, -0.1, 0.34);
  p.line(out.slice(0, 9), { w: 0.015, a: 0.95, lift: 0.1, twin: 0.4 });
  p.line([[0.37, -0.084], [0.3, -0.074], [0.22, -0.092], [0.15, -0.136], [0.07, -0.142], [0.0, -0.108]], { w: 0.012, a: 0.85, lift: 0.25 });
  p.line([[0.04, 0.0], [0.085, -0.06], [0.145, -0.115]], { w: 0.008, a: 0.45, lift: 0.3 });                            // the jowl
  p.line([[0.088, 0.046], [0.108, 0.055], [0.128, 0.042]], { w: 0.009, a: 0.7, lift: 0 });                               // the brow
  p.line([[0.096, 0.035], [0.108, 0.04], [0.12, 0.032]], { w: 0.012, a: 0.85, lift: 0, ends: [0.5, 0.5] });                        // the eye: a dark touch, no more
  p.line([[0.374, 0.026], [0.39, 0.014], [0.384, -0.002]], { w: 0.01, a: 0.8, lift: 0 });                              // the nostril
  p.line([[0.35, -0.056], [0.38, -0.05], [0.408, -0.038]], { w: 0.006, a: 0.6, lift: 0 });                              // the mouth
  p.line([[0.276, 0.078], [0.286, 0.0], [0.28, -0.078]], { w: 0.008, a: 0.6, lift: 0.1 });                             // a head collar: the noseband
  p.line([[0.282, 0.006], [0.16, 0.0], [0.05, 0.055], [0.0, 0.068]], { w: 0.007, a: 0.55, lift: 0.15 });                // and its cheek strap
  const R = rng(9);
  for (let i = 0; i < 5; i++) p.line([[-0.02 + i * 0.008, 0.078], [0.03 + i * 0.012, 0.083 - R() * 0.01], [0.06 + i * 0.014, 0.058 - R() * 0.02]], { w: 0.009, a: 0.6, lift: 0.1, ends: [0.9, 0.2] });      // the forelock
});
// The same head from in front, as she drew the horses that come at you: a long face, broad between the eyes, the
// forelock down the middle of it, the eyes two dark touches at its edges, the nostrils two more. It has no top edge: the
// poll goes up into the neck, the colour fading into it, and the lines of the cheeks begin below the ears.
part('face', [-0.1, 0.45, 0.14], 0.4, 1, p => {
  const half = [[-0.08, 0.0], [-0.06, 0.09], [0.0, 0.104], [0.05, 0.108], [0.11, 0.112], [0.17, 0.094], [0.25, 0.072], [0.31, 0.068], [0.37, 0.08], [0.405, 0.06], [0.418, 0.0]];
  p.fill(half.concat(half.slice(1, -1).reverse().map(q => [q[0], -q[1]])));
  p.wash(0.2, -0.05, 0.15, 0.045, 0, 0.36); p.wash(0.2, 0.05, 0.15, 0.035, 0, 0.2); p.wash(0.38, 0.0, 0.045, 0.075, 0, 0.55); p.wash(0.02, 0.0, 0.09, 0.1, 0, 0.3); p.white(0.24, 0.015, 0.09, 0.022, 0, 0.26);
  for (let sd = 1; sd >= -1; sd -= 2) {
    p.line(half.slice(4).map(q => [q[0], q[1] * sd]), { w: 0.013, a: sd > 0 ? 0.92 : 0.85, lift: sd > 0 ? 0.14 : 0.24, seed: sd + 5, twin: sd > 0 ? 0.35 : 0, ends: [0.1, 0.6] });
    p.line([[0.095, sd * 0.1], [0.11, sd * 0.088], [0.127, sd * 0.096]], { w: 0.012, a: 0.85, lift: 0, ends: [0.5, 0.5], seed: sd });      // an eye
    p.line([[0.362, sd * 0.03], [0.376, sd * 0.044], [0.39, sd * 0.036]], { w: 0.009, a: 0.8, lift: 0, seed: sd + 2 });                    // a nostril
  }
  p.line([[0.27, 0.07], [0.275, 0.0], [0.27, -0.07]], { w: 0.008, a: 0.6, lift: 0.1 });                                 // the noseband
  p.line([[0.13, 0.006], [0.21, -0.004], [0.3, 0.004]], { w: 0.006, a: 0.3, lift: 0.4 });                               // the bridge of the nose, hardly there
  const R = rng(13);
  for (let i = 0; i < 7; i++) { const y = (i - 3) * 0.016; p.line([[-0.02, y * 0.6], [0.03 + R() * 0.02, y + (R() - 0.5) * 0.01], [0.07 + R() * 0.05, y * 1.5 + (R() - 0.5) * 0.02]], { w: 0.009, a: 0.6, lift: 0.1, ends: [0.9, 0.2] }); }      // the forelock
  p.open(-0.1, 0.16);
});
part('ear', [-0.012, 0.105, 0.04], 0.09, 1, p => {
  const out = [[0, 0.02], [0.04, 0.031], [0.082, 0.01], [0.097, 0], [0.084, -0.009], [0.04, -0.027], [0, -0.02]];
  p.fill(out); p.wash(0.045, 0.0, 0.035, 0.016, 0, 0.5);
  p.line(out, { w: 0.008, a: 0.9, lift: 0.05 });
});

// A tail worn long (the chestnut's, the bay's): strands from the dock, spreading and gathering again.
part('tail', [-0.03, 0.56, 0.14], 0.5, 0.8, p => {
  p.fill([[0, 0.028], [0.12, 0.06], [0.26, 0.07], [0.38, 0.04], [0.44, 0.0], [0.38, -0.036], [0.26, -0.062], [0.12, -0.05], [0, -0.028]], 0.55);
  for (let i = 0; i < 7; i++) p.wash(0.06 + i * 0.065, 0.02 * Math.sin(i * 2), 0.07, 0.05 + 0.02 * Math.sin(i), 0, 0.3);
  const R = rng(21);
  for (let i = 0; i < 15; i++) {
    const k = (i / 14) * 2 - 1, y1 = k * (0.08 + 0.02 * R()), e = 0.3 + R() * 0.24 - Math.abs(k) * 0.06;
    p.line([[0, k * 0.022], [0.14, y1 * 0.72], [0.3, y1 + 0.014 * Math.sin(i * 1.9)], [e, y1 * 0.45 + 0.02 * (R() - 0.5)]], { w: 0.007 + R() * 0.007, a: 0.45 + R() * 0.45, lift: 0.12, ends: [0.9, 0.12] });
  }
});
// A tail put up for the fair, as the greys' are: a short thick dock, the hair doubled up and bound into a lump, a few
// ends standing out of it. A mass, not a ring.
part('knot', [-0.03, 0.27, 0.1], 0.2, 0.9, p => {
  p.fill([[0, 0.034], [0.06, 0.046], [0.12, 0.064], [0.18, 0.066], [0.225, 0.04], [0.235, -0.002], [0.215, -0.044], [0.16, -0.062], [0.1, -0.056], [0.05, -0.044], [0, -0.034]]);
  p.wash(0.15, -0.012, 0.075, 0.05, 0, 0.42); p.wash(0.04, 0, 0.05, 0.03, 0, 0.25); p.white(0.15, 0.03, 0.05, 0.018, 0.3, 0.3);
  p.line([[0, 0.034], [0.06, 0.046], [0.12, 0.064], [0.18, 0.066], [0.225, 0.04], [0.236, -0.004]], { w: 0.011, a: 0.85, lift: 0.2, ends: [0.5, 0.3] });
  p.line([[0.0, -0.034], [0.05, -0.044], [0.1, -0.056], [0.16, -0.062], [0.212, -0.046]], { w: 0.01, a: 0.75, lift: 0.3 });
  const R = rng(25);
  for (let i = 0; i < 6; i++) { const x = 0.09 + i * 0.024; p.line([[x, 0.05 - i * 0.004], [x + 0.012, 0.0 + (R() - 0.5) * 0.02], [x + 0.004, -0.046 + i * 0.002]], { w: 0.006 + R() * 0.004, a: 0.4 + R() * 0.25, lift: 0.35, ends: [0.6, 0.3] }); }      // the hair, bound round
  for (let i = 0; i < 4; i++) { const y = -0.03 + i * 0.022; p.line([[0.21, y * 0.8], [0.25 + R() * 0.012, y * 1.1 + 0.006], [0.262 + R() * 0.006, y * 1.3 + (R() - 0.5) * 0.02]], { w: 0.006, a: 0.5, lift: 0.2, ends: [0.8, 0.1] }); }      // its ends
});

// A leg, joint by joint. Each is open at its top, where it goes up into the body: the colour and the line fade out there.
// (th: a heavy horse's bone, thicker than the points as set down.)
const limb = (name, rect, len, tr, front, back, o = {}) => part(name, rect, len, tr, p => {
  const th = o.th || 1; front = front.map(q => [q[0], q[1] * th]); back = back.map(q => [q[0], q[1] * th]);
  p.fill(front.concat(back.slice().reverse()));
  const n = front.length;
  for (let i = 1; i < n; i++) p.wash((back[i][0] + back[i - 1][0]) / 2, back[i][1] * 0.5, (back[i][0] - back[i - 1][0]) * 0.8, Math.abs(back[i][1]) * 0.75, 0, o.shade || 0.34);
  if (o.white) p.white((front[1][0] + front[n - 2][0]) / 2, front[2][1] * 0.35, (front[n - 2][0] - front[1][0]) * 0.5, 0.02, 0, 0.4);
  p.line(front, { w: o.w || 0.013, a: 0.92, lift: 0.16, ends: [o.open ? 0.05 : 0.6, 0.6], twin: o.twin || 0 });
  p.line(back, { w: o.w || 0.013, a: 0.88, lift: 0.22, ends: [o.open ? 0.05 : 0.6, 0.6] });
  if (o.extra) o.extra(p);
  if (o.open) p.open(rect[0], o.open);
});
limb('forearm', [-0.22, 0.33, 0.115], 0.275, 0.75, [[-0.2, 0.094], [-0.08, 0.088], [0.0, 0.08], [0.1, 0.062], [0.2, 0.047], [0.255, 0.046], [0.3, 0.05]], [[-0.2, -0.098], [-0.08, -0.092], [0.0, -0.08], [0.1, -0.058], [0.2, -0.041], [0.265, -0.04], [0.3, -0.044]], { th: 1.16, open: 0.2, white: true, twin: 0.35, extra: p => p.line([[0.255, 0.045], [0.28, 0.0], [0.265, -0.04]], { w: 0.006, a: 0.4, lift: 0.2 }) });
limb('cannon', [-0.06, 0.27, 0.085], 0.225, 0.85, [[-0.045, 0.05], [0.0, 0.052], [0.045, 0.04], [0.1, 0.031], [0.17, 0.032], [0.215, 0.042], [0.25, 0.04]], [[-0.045, -0.044], [0.0, -0.045], [0.05, -0.035], [0.1, -0.031], [0.17, -0.036], [0.215, -0.054], [0.25, -0.05]], { th: 1.18, w: 0.012 });
limb('gaskin', [-0.22, 0.39, 0.13], 0.33, 0.7, [[-0.2, 0.094], [-0.09, 0.09], [0.0, 0.086], [0.1, 0.07], [0.2, 0.05], [0.28, 0.04], [0.33, 0.04], [0.365, 0.04]], [[-0.2, -0.104], [-0.09, -0.1], [0.0, -0.095], [0.1, -0.08], [0.2, -0.06], [0.28, -0.055], [0.33, -0.066], [0.365, -0.06]], { th: 1.15, open: 0.2, white: true, twin: 0.35 });
limb('hcannon', [-0.07, 0.32, 0.095], 0.275, 0.8, [[-0.055, 0.045], [0.0, 0.046], [0.06, 0.036], [0.14, 0.032], [0.22, 0.034], [0.265, 0.043], [0.3, 0.04]], [[-0.055, -0.07], [0.0, -0.066], [0.05, -0.043], [0.14, -0.034], [0.22, -0.038], [0.265, -0.054], [0.3, -0.05]], { th: 1.16, w: 0.012 });
// The thigh: the great muscle of the quarter, which is mostly inside the barrel's outline; its front edge is the stifle.
part('haunch', [-0.06, 0.37, 0.16], 0.28, 0.5, p => {
  p.fill([[0.06, 0.07], [0.16, 0.1], [0.26, 0.07], [0.315, 0.015], [0.29, -0.05], [0.2, -0.09], [0.08, -0.08]], 0.7);
  p.wash(0.2, -0.04, 0.09, 0.06, -0.4, 0.3); p.white(0.14, 0.03, 0.08, 0.04, 0.3, 0.4);
  p.line([[0.12, 0.128], [0.21, 0.115], [0.285, 0.078], [0.332, 0.02], [0.315, -0.04]], { w: 0.011, a: 0.7, lift: 0.25, ends: [0.2, 0.5] });
});
// The pastern and the hoof, from the fetlock to the middle of the sole. It stands at about 55 degrees, so the sole is
// drawn aslant to the bone and lies level when the foot is down.
part('hoof', [-0.05, 0.19, 0.09], 0.125, 0.92, p => {
  p.fill([[-0.04, 0.044], [0.0, 0.041], [0.05, 0.038], [0.078, 0.048], [0.158, 0.056], [0.094, -0.044], [0.06, -0.044], [0.0, -0.044], [-0.04, -0.05]]);
  p.wash(0.108, 0.008, 0.045, 0.04, 0.9, 0.75); p.wash(0.1, 0.0, 0.03, 0.03, 0, 0.5);
  p.line([[-0.04, 0.04], [0.0, 0.037], [0.05, 0.034], [0.078, 0.044], [0.158, 0.052]], { w: 0.011, a: 0.9, lift: 0.08 });
  p.line([[0.158, 0.052], [0.126, 0.006], [0.094, -0.04]], { w: 0.014, a: 0.95, lift: 0 });                              // the sole
  p.line([[0.094, -0.04], [0.06, -0.04], [0.0, -0.04], [-0.04, -0.046]], { w: 0.01, a: 0.85, lift: 0.1 });
  p.line([[0.078, 0.044], [0.072, 0.0], [0.062, -0.038]], { w: 0.006, a: 0.5, lift: 0.1 });                               // the coronet
  const R = rng(31);
  for (let i = 0; i < 5; i++) p.line([[-0.02 + i * 0.012, -0.04], [0.0 + i * 0.014, -0.056 - R() * 0.012], [0.03 + i * 0.012, -0.064 - R() * 0.014]], { w: 0.007, a: 0.55, lift: 0.1, ends: [0.9, 0.2] });      // a little feather at the heel
});

// From in front: the breast, between the points of the shoulders; from behind: the two round quarters. Upright cards
// (x across, y up), there only when the barrel is seen end-on, and each only from its own end.
part('chest', [-0.24, 0.24, 0.34], 1, 1, p => {
  const half = [[0, 0.31], [0.07, 0.3], [0.12, 0.24], [0.175, 0.16], [0.215, 0.06], [0.212, -0.05], [0.185, -0.15], [0.14, -0.225], [0.08, -0.262], [0.03, -0.25], [0, -0.215]];
  p.fill(mirror(half));
  p.wash(0, -0.17, 0.1, 0.09, 0, 0.42); p.wash(-0.13, -0.1, 0.06, 0.12, 0.3, 0.3); p.wash(0.13, -0.1, 0.06, 0.12, -0.3, 0.24); p.wash(0, 0.2, 0.09, 0.08, 0, 0.2); p.white(-0.05, 0.08, 0.12, 0.08, 0, 0.36);
  for (const sd of [1, -1]) {
    p.line([[sd * 0.115, 0.25], [sd * 0.172, 0.165], [sd * 0.216, 0.06], [sd * 0.213, -0.05], [sd * 0.186, -0.15], [sd * 0.14, -0.226], [sd * 0.08, -0.264], [sd * 0.03, -0.252], [sd * 0.004, -0.215]], { w: 0.015, a: 0.9, lift: 0.18, seed: sd + 3, twin: 0.35 });
    p.line([[sd * 0.2, 0.02], [sd * 0.13, -0.04], [sd * 0.06, -0.12], [sd * 0.02, -0.2]], { w: 0.008, a: 0.5, lift: 0.3, seed: sd + 7 });      // the muscle of the breast, each side
    p.line([[sd * 0.1, 0.27], [sd * 0.075, 0.16], [sd * 0.05, 0.06]], { w: 0.008, a: 0.45, lift: 0.3, seed: sd + 9 });                         // the root of the neck
  }
  p.line([[0, -0.02], [0.005, -0.12], [0, -0.215]], { w: 0.009, a: 0.6, lift: 0.15 });
});
part('rump', [-0.25, 0.25, 0.33], 1, 1, p => {
  const half = [[0, 0.235], [0.08, 0.285], [0.17, 0.25], [0.225, 0.14], [0.236, 0.0], [0.21, -0.14], [0.15, -0.255], [0.07, -0.31], [0, -0.24]];
  p.fill(mirror(half));
  p.wash(0, -0.12, 0.05, 0.16, 0, 0.42); p.wash(-0.13, -0.16, 0.07, 0.1, 0.4, 0.28); p.wash(0.13, -0.16, 0.07, 0.1, -0.4, 0.28); p.white(-0.05, 0.14, 0.13, 0.08, 0, 0.36);
  for (const s of [1, -1]) p.line([[s * 0.01, 0.24], [s * 0.08, 0.287], [s * 0.17, 0.252], [s * 0.226, 0.14], [s * 0.237, 0.0], [s * 0.21, -0.14], [s * 0.15, -0.255], [s * 0.07, -0.31]], { w: 0.015, a: 0.92, lift: 0.18, seed: s + 11 });
  p.line([[0, 0.2], [-0.006, 0.0], [0, -0.23]], { w: 0.01, a: 0.65, lift: 0.12 });
});

// Her shadows: a few strokes of thin umber dragged along the ground under each horse. And the dust a foot puts up.
part('shadow', [-0.5, 0.5, 0.15], 1, 1, p => {
  const R = rng(41);
  for (let i = 0; i < 13; i++) { const y = (R() - 0.5) * 0.17, x = (R() - 0.5) * 0.42, l = 0.22 + R() * 0.3; p.wash(x, y, l, 0.022 + R() * 0.03, (R() - 0.5) * 0.1, 0.3 + R() * 0.2); }
  p.wash(0, 0, 0.36, 0.07, 0, 0.3);
});
part('dust', [-0.2, 0.2, 0.2], 1, 1, p => {
  const R = rng(43);
  for (let i = 0; i < 12; i++) { const a = R() * TAU, r = R() * 0.09; p.puff(Math.cos(a) * r, Math.sin(a) * r, 0.05 + R() * 0.06, 0.16 + R() * 0.12); }
});

// The atlas is made in slices of a few milliseconds each, off the frames that matter: it is asked for when the show is
// built (the toy coming near the room), and done long before a look starts it. atlas() packs it and starts the job (the
// texture is there at once, empty until it is done); atlasDone() finishes it now if it is not finished (a look that
// came at once, a test); atlasReady() is a promise of it.
let ATLAS = null, JOB = null, DONE = null;
const _idle = typeof requestIdleCallback === 'function' ? f => requestIdleCallback(f, { timeout: 60 }) : f => setTimeout(f, 8);
// (ATLAS.cost: how many steps it took, the longest of them and all of them together, in ms: for the checks)
function step() { const t = performance.now(), d = JOB.next().done, c = ATLAS.cost, e = performance.now() - t; c.steps++; c.total += e; if (e > c.max) c.max = e; if (d) JOB = null; return d; }
function slice() { if (!JOB) return; const t0 = performance.now(); while (performance.now() - t0 < 5) if (step()) return; _idle(slice); }
export function atlasDone() { const A = atlas(); if (JOB) { const t = performance.now(); while (JOB) step(); A.cost.sync = performance.now() - t; } return A; }
export function atlasReady() { atlas(); return DONE; }
export function atlas() {
  if (ATLAS) return ATLAS;
  let res; DONE = new Promise(r => { res = r; });
  // Pack the parts in rows.
  const W = 1024, GUT = 6, list = Object.values(PARTS).map(q => ({ q, w: Math.ceil((q.x1 - q.x0) * PPH), h: Math.ceil(q.hw * 2 * PPH) })).sort((a, b) => b.h - a.h);
  let x = GUT, y = GUT, row = 0;
  for (const c of list) { if (x + c.w + GUT > W) { x = GUT; y += row + GUT; row = 0; } c.x = x; c.y = y; x += c.w + GUT; row = Math.max(row, c.h); }
  let Ht = 256; while (Ht < y + row + GUT) Ht *= 2;
  const out = new Uint8Array(W * Ht * 4), tex = new THREE.DataTexture(out, W, Ht, THREE.RGBAFormat);
  tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4;
  ATLAS = { tex, parts: PARTS, W, H: Ht, ready: false, cost: { steps: 0, max: 0, total: 0, sync: 0 } };
  for (const c of list) c.q.uv = [c.x / W, c.y / Ht, c.w / W, c.h / Ht];
  JOB = make(); _idle(slice);
  return ATLAS;
  function* make() {
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = Ht; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; return g; };
  const gF = mk(), gL = mk(), gW = mk(), gB = mk(), gM = mk();
  const curve = (pts, closed, step = 1.2) => {                      // a smooth line through the points, as pixels a step apart
    const n = pts.length, P = i => pts[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))], out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), len = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.ceil(len / step));
      for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; out.push(0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)); }
    }
    if (!closed) out.push(pts[n - 1][0], pts[n - 1][1]);
    return out;
  };
  let seed = 100;
  for (const c of list) {
    const q = c.q, X = v => c.x + (v - q.x0) * PPH, Y = v => c.y + (q.hw - v) * PPH, px = pts => pts.map(p => [X(p[0]), Y(p[1])]);
    for (const g of [gF, gL, gW, gB]) { g.save(); g.beginPath(); g.rect(c.x - 2, c.y - 2, c.w + 4, c.h + 4); g.clip(); }
    const blob = (g, x, y, rx, ry, rot, a) => { g.save(); g.translate(X(x), Y(y)); g.rotate(-rot); g.scale(Math.max(1, rx * PPH), Math.max(1, ry * PPH)); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.6})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
    // A brushed line: its width swells and thins with the hand's pressure, it runs dry and lifts off here and there
    // (lift: how much of it is lost), and it starts and ends as a brush does (ends: how blunt, 0 a point to 1 full).
    const brush = (g, pts, { w = 0.012, a = 0.9, lift = 0.2, ends = [0.4, 0.4], seed: sd = 0 } = {}) => {
      const s = curve(px(pts), false, 1.1), n = s.length / 2, press = wobble(seed + sd * 13), dry = wobble(seed + 57 + sd * 7), wd = w * PPH * 1.18; seed += 7;
      g.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), tip = Math.min(1, ends[0] + (1 - ends[0]) * Math.min(1, t * 7)) * Math.min(1, ends[1] + (1 - ends[1]) * Math.min(1, (1 - t) * 6));
        const lost = sm((dry(i / 26 + 3) - (1 - lift * 1.5)) / 0.16), r = Math.max(0.55, wd * 0.5 * tip * (0.72 + 0.56 * press(i / 17)));
        const al = a * (1 - lost) * (0.62 + 0.38 * dry(i / 5.5 + 20)); if (al < 0.03) continue;
        g.globalAlpha = Math.min(1, al * 0.6); g.beginPath(); g.arc(s[i * 2] + (press(i / 9 + 9) - 0.5) * 0.9, s[i * 2 + 1] + (press(i / 9 + 31) - 0.5) * 0.9, r, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    };
    q.draw({
      // her ground, inside the contour (a: how solid); its edge is feathered inwards, so where the line is lost the edge is too
      fill(pts, a = 1) {
        const s = curve(px(pts), true, 3), path = g => { g.beginPath(); g.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) g.lineTo(s[i], s[i + 1]); g.closePath(); };
        gM.clearRect(c.x - 4, c.y - 4, c.w + 8, c.h + 8);
        gM.save(); gM.globalAlpha = 1; gM.fillStyle = '#fff'; path(gM); gM.fill(); gM.globalCompositeOperation = 'destination-out'; gM.strokeStyle = '#000';
        for (const [w, al] of [[9, 0.28], [5.5, 0.4], [2.5, 0.7]]) { gM.lineWidth = w; gM.globalAlpha = al; path(gM); gM.stroke(); }
        gM.restore(); gF.save(); gF.globalAlpha = a; gF.drawImage(gM.canvas, c.x - 4, c.y - 4, c.w + 8, c.h + 8, c.x - 4, c.y - 4, c.w + 8, c.h + 8); gF.restore();
      },
      line(pts, o = {}) { brush(gL, pts, o); if (o.twin) { const k = (o.w || 0.012) * 1.1, j = wobble(seed + 3); brush(gL, pts.map((q, i) => [q[0] + (j(i * 1.7) - 0.5) * k * 2.2, q[1] + (j(i * 1.7 + 11) - 0.5) * k * 2.2]), { ...o, twin: 0, w: (o.w || 0.012) * 0.55, a: (o.a || 0.9) * o.twin, lift: 0.45 }); } },
      wash(x, y, rx, ry, rot, a, deep) { blob(gW, x, y, rx, ry, rot, a); if (deep) blob(gL, x, y, rx * 0.85, ry * 0.85, rot, a * (deep === true ? 0.3 : deep)); },
      white(x, y, rx, ry, rot, a) { blob(gB, x, y, rx, ry, rot, a); },
      puff(x, y, r, a) { blob(gF, x, y, r, r, 0, a); },
      // open at one end: everything fades out over `d` from x0 (it goes up into the body there)
      open(x0, d) { for (const g of [gF, gL, gW, gB]) { g.save(); g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(X(x0), 0, X(x0 + d), 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(c.x - 2, c.y - 2, (d * PPH) + 4, c.h + 4); g.restore(); } },
    });
    for (const g of [gF, gL, gW, gB]) g.restore();
    yield;
  }
  // One texture: red her line, green her wash, blue her white, alpha what is there at all (the ground inside the contour
  // is not quite solid, so what stands behind a horse ghosts through, as the first lines of a sketch do).
  // (the wash is not laid evenly: it streaks along the bone, as a brush dragged along a limb leaves it; and under it all
  // inside the contour there is the thin coat a chestnut or a bay is given, which a grey hardly has.)
  const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = h2(xi, yi), b = h2(xi + 1, yi), cc = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v; };
  // (in bands of rows, a slice at a time)
  for (let y0 = 0; y0 < Ht; y0 += 48) {
    const bh = Math.min(48, Ht - y0), F = gF.getImageData(0, y0, W, bh).data, Ln = gL.getImageData(0, y0, W, bh).data, Ws = gW.getImageData(0, y0, W, bh).data, Bl = gB.getImageData(0, y0, W, bh).data;
    for (let y = y0, j = 0, i = y0 * W * 4; y < y0 + bh; y++) for (let x = 0; x < W; x++, i += 4, j += 4) {
      const f = F[j + 3] * 0.94, l = Ln[j + 3]; if (f < 1 && l < 1 && Ws[j + 3] < 1) continue;
      const st = 0.6 * vn(x / 23, y / 3.4) + 0.4 * vn(x / 8, y / 2.1), st2 = vn(x / 9 + 40, y / 1.9 + 7);
      const w = Math.min(255, Ws[j + 3] * (0.66 + 0.68 * st) + f * (0.3 + 0.22 * st)), b = Bl[j + 3] * (0.25 + 1.1 * st2 * st2);
      const a = Math.max(f, l, Math.min(255, Ws[j + 3] * 0.85));
      out[i] = l; out[i + 1] = Math.min(w, a); out[i + 2] = Math.min(b, f, 255); out[i + 3] = a;
    }
    yield;
  }
  for (const g of [gF, gL, gW, gB, gM]) g.canvas.width = g.canvas.height = 1;
  ATLAS.ready = true; tex.needsUpdate = true; res(ATLAS);
  }
}

// ------------------------------------------------------------------ the cards: one draw call --
// Each card: a bone (from a to b), turned about it to face the camera; `s` is the horse's own left (which way its side
// faces), so the card knows how nearly it is seen from the side, and which of its edges is the top. Kind 0: such a card;
// 4: one that is there only from the side (the head in profile); 3: only when that is not, and from in front of the
// horse (its face). Kind 1: an upright card that always faces you (the breast, the quarters, dust), `fade` > 0: only
// when the horse is seen end-on, and only from the way it faces. Kind 2: lying on the floor (a shadow).
// coat = [wash colour r, g, b, how much wash, how much line, how much white]; al: how much of it is there at all.
const FLOATS = 24;
// (the room's light on it: low, how much of it reaches the feet, as a share of what reaches the back; grey, how much of
// the colour the dim room takes out of it; tint, the room's light; floor, the floor's height, set as it moves.)
export function cards(n, { ground = '#b99a5c', ink = '#5a3018', white = '#efe6cf', bright = 1, low = 0.78, grey = 0.14, tint = '#ffffff' } = {}) {
  const A = atlas(), base = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
  const names = ['aA', 'aB', 'aS', 'aUv', 'aWash', 'aInk'], at = names.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); return a; });
  geo.instanceCount = 0;
  const U = { uGround: { value: new THREE.Color(ground) }, uInk: { value: new THREE.Color(ink) }, uWhite: { value: new THREE.Color(white) }, uBright: { value: bright }, uGone: { value: 0 }, uWeave: { value: 1 }, uFloor: { value: 0 }, uNear: { value: 0.1 }, uLow: { value: low }, uGrey: { value: grey }, uTint: { value: new THREE.Color(tint) } };
  const mat = new THREE.MeshBasicMaterial({ map: A.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  mat.userData.u = U;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aA, aB, aS, aUv, aWash, aInk; uniform float uFloor, uNear; varying vec4 vWash, vInk; varying vec2 vQ; varying float vQx, vH, vNear;`)
      .replace('#include <uv_vertex>', '')
      .replace('#include <project_vertex>', `
  vec3 wp; float kind = aS.w, show = 1.0; vec2 q = position.xy + 0.5;
  if (kind < 0.5 || kind > 2.5) {                     // on a bone, turned about it to face you
    vec3 ax = aB.xyz - aA.xyz; float len = max(length(ax), 1e-5); vec3 an = ax / len;
    vec3 toC = cameraPosition - (aA.xyz + ax * 0.5), vp = toC - an * dot(toC, an); vp /= max(length(vp), 1e-5);
    float c = abs(dot(vp, normalize(aS.xyz)));
    vec3 side = cross(an, vp), up = cross(aS.xyz, an);
    if (kind > 2.5 && kind < 3.5) {                   // a face: there when the head is not seen from the side, from in front of the horse; as wide as it is
      vec3 th = normalize(vec3(toC.x, 0.0, toC.z) + 1e-5), fw = -cross(normalize(aS.xyz), vec3(0.0, 1.0, 0.0));
      show = (1.0 - smoothstep(0.2, 0.34, c)) * smoothstep(-0.2, 0.15, dot(th, fw));      // (only near head-on: from three-quarters the head is drawn as she drew it, from the side)
      if (dot(side, aS.xyz) < 0.0) side = -side;
      wp = aA.xyz + ax * q.x + side * (q.y - 0.5) * aA.w;
    } else {
      if (dot(side, up) < 0.0) side = -side;
      wp = aA.xyz + ax * q.x + side * (q.y - 0.5) * aA.w * mix(aB.w, 1.0, c);
      if (kind > 3.5) show = smoothstep(0.1, 0.24, c);  // there unless it is seen head-on
    }
  } else if (kind < 1.5) {                            // upright, facing you
    vec3 toC = cameraPosition - aA.xyz, th = normalize(vec3(toC.x, 0.0, toC.z) + 1e-5); float c = abs(dot(th, normalize(aS.xyz)));
    vec3 rt = normalize(vec3(toC.z, 0.0, -toC.x) + 1e-6);
    wp = aA.xyz + rt * (q.x - 0.5) * aA.w + vec3(0.0, 1.0, 0.0) * (q.y - 0.5) * aB.w;
    if (aB.x > 0.0) show = 1.0 - smoothstep(aB.x - 0.2, aB.x, c);
    if (abs(aB.y) + abs(aB.z) > 0.0) show *= smoothstep(0.05, 0.3, th.x * aB.y + th.z * aB.z);      // (and only from the side it faces)
  } else {                                            // lying on the floor
    vec3 ax = aB.xyz - aA.xyz; vec3 sd = normalize(vec3(ax.z, 0.0, -ax.x) + 1e-6);
    wp = aA.xyz + ax * q.x + sd * (q.y - 0.5) * aA.w;
  }
  vQ = aUv.xy + vec2(q.x, 1.0 - q.y) * aUv.zw; vWash = aWash; vInk = aInk; vInk.y *= show; vQx = q.x; vH = wp.y - uFloor;
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0); vNear = -mvPosition.z - uNear;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uGround, uInk, uWhite, uTint; uniform float uBright, uGone, uWeave, uLow, uGrey; varying vec4 vWash, vInk; varying vec2 vQ; varying float vQx, vH, vNear;`)
      .replace('#include <map_fragment>', `
  vec4 tx = texture2D(map, vQ);
  float ia = 1.0 / max(tx.a, 0.02), ln = clamp(tx.r * ia, 0.0, 1.0), ws = clamp(tx.g * ia, 0.0, 1.0), wh = clamp(tx.b * ia, 0.0, 1.0);
  // the weave of her canvas shows in the thin paint: a fine grain across the ground and through the wash
  vec2 wv = vQ * vec2(${ATLAS.W.toFixed(1)}, ${ATLAS.H.toFixed(1)}) * 0.55;
  float grain = (sin(wv.x * 6.2832) * sin(wv.y * 6.2832)) * 0.5 + 0.5;
  vec3 col = uGround * (0.97 + 0.05 * grain * uWeave);
  col = mix(col, vWash.rgb, clamp(ws * vWash.a * (0.92 + 0.1 * grain * uWeave), 0.0, 1.0));
  col = mix(col, uWhite, wh * vInk.z * (0.7 + 0.3 * grain));
  col = mix(col, uInk, clamp(ln * vInk.x, 0.0, 1.0));
  float al = tx.a * vInk.y;
  // a card that overlaps the next on its bone fades in or out over its ends (vInk.w: a hundredth of the start's share in
  // its whole part, and the end's share in its fraction), so a seam has no edge
  // and what comes right up to the eye is let go before the camera's near plane cuts it off in a straight line
  al *= smoothstep(0.02, 0.22, vNear);
  if (vInk.w > 0.0) { float f0 = floor(vInk.w) / 100.0, f1 = fract(vInk.w); if (f0 > 0.0) al *= smoothstep(0.0, f0, vQx); if (f1 > 0.0) al *= smoothstep(0.0, f1, 1.0 - vQx); }
  // the room's light: dim, and dimmer towards the floor; the colour a little lowered by it
  col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), uGrey) * uTint * mix(uLow, 1.0, smoothstep(0.0, 0.42, vH));
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  if (al < 0.012) discard;
  diffuseColor = vec4(col * uBright, al);`);
  };
  mat.customProgramCacheKey = () => 'linehorse';
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.name = 'linehorse'; mesh.renderOrder = 8;      // (8: after the galleries' case glass, 7, which would otherwise be laid over it)
  const stage = new Float32Array(n * FLOATS), key = new Float32Array(n), order = new Uint16Array(n), arr = at.map(a => a.array);
  let cx = 0, cy = 0, cz = 0, fx = 0, fy = 0, fz = 1;
  const fwd = new THREE.Vector3();
  const M = {
    mesh, U, n: 0, max: n, parts: A.parts,
    begin(cam) { M.n = 0; U.uNear.value = cam.near || 0.1; cam.getWorldDirection(fwd); cx = cam.position.x; cy = cam.position.y; cz = cam.position.z; fx = fwd.x; fy = fwd.y; fz = fwd.z; },
    // the raw card
    put(uv, ax, ay, az, w, bx, by, bz, bw, sx, sy, sz, kind, coat, al, bias, fe = 0) {
      const i = M.n; if (i >= n || al <= 0.004) return; M.n = i + 1; const o = i * FLOATS;
      stage[o] = ax; stage[o + 1] = ay; stage[o + 2] = az; stage[o + 3] = w; stage[o + 4] = bx; stage[o + 5] = by; stage[o + 6] = bz; stage[o + 7] = bw;
      stage[o + 8] = sx; stage[o + 9] = sy; stage[o + 10] = sz; stage[o + 11] = kind; stage[o + 12] = uv[0]; stage[o + 13] = uv[1]; stage[o + 14] = uv[2]; stage[o + 15] = uv[3];
      stage[o + 16] = coat[0]; stage[o + 17] = coat[1]; stage[o + 18] = coat[2]; stage[o + 19] = coat[3]; stage[o + 20] = coat[4]; stage[o + 21] = al; stage[o + 22] = coat[5]; stage[o + 23] = fe;
      const mx = kind === 1 ? ax : (ax + bx) / 2, my = kind === 1 ? ay : (ay + by) / 2, mz = kind === 1 ? az : (az + bz) / 2;      // (kinds: see the shader)
      key[i] = (mx - cx) * fx + (my - cy) * fy + (mz - cz) * fz - bias + (kind === 2 ? 50 : 0);       // (what lies on the floor goes down first)
    },
    // a part on its bone from joint a to joint b (world), at scale sc; s: the horse's left; flip: which edge is its top
    // (fe: its ends feathered, see the shader)
    bone(name, a, b, s, flip, sc, coat, al = 1, bias = 0, kind = 0, fe = 0) {
      const q = A.parts[name], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, k = 1 / (q.len * HH * sc), e0 = q.x0 * HH * sc * k, e1 = q.x1 * HH * sc * k;
      M.put(q.uv, a.x + dx * e0, a.y + dy * e0, a.z + dz * e0, q.hw * 2 * HH * sc, a.x + dx * e1, a.y + dy * e1, a.z + dz * e1, q.tr, s.x * flip, s.y * flip, s.z * flip, kind, coat, al, bias, fe);
    },
    // an upright part centred at c (fade: gone when the horse is seen within this of side-on, as a cosine; 0: always there)
    // (fx, fz: the way it faces, if it is to be seen only from in front of that: a breast is not seen from behind)
    facing(name, c, s, sc, coat, al = 1, bias = 0, fade = 0, fx = 0, fz = 0) { const q = A.parts[name]; M.put(q.uv, c.x, c.y, c.z, (q.x1 - q.x0) * HH * sc, fade, fx, fz, q.hw * 2 * HH * sc, s.x, s.y, s.z, 1, coat, al, bias); },
    // a part lying on the floor from a to b, w wide
    lying(name, ax, ay, az, bx, bz, w, coat, al = 1) { const q = A.parts[name]; M.put(q.uv, ax, ay, az, w, bx, ay, bz, 0, 0, 1, 0, 2, coat, al, 0); },
    end() {
      const m = M.n;
      for (let i = 0; i < m; i++) order[i] = i;
      for (let i = 1; i < m; i++) { const v = order[i], kv = key[v]; let j = i - 1; while (j >= 0 && key[order[j]] < kv) { order[j + 1] = order[j]; j--; } order[j + 1] = v; }      // far to near (a short, steady list: an insertion sort)
      for (let i = 0; i < m; i++) { const o = order[i] * FLOATS, d = i * 4; for (let a = 0; a < 6; a++) { const S = arr[a], so = o + a * 4; S[d] = stage[so]; S[d + 1] = stage[so + 1]; S[d + 2] = stage[so + 2]; S[d + 3] = stage[so + 3]; } }
      for (const a of at) { a.clearUpdateRanges(); a.addUpdateRange(0, m * 4); a.needsUpdate = true; }
      geo.instanceCount = m; mesh.visible = m > 0;
    },
  };
  return M;
}

// ------------------------------------------------------------------ a horse --
// Two bones reaching from a root to a target in the horse's upright plane (z forward, y up): where the joint between
// them is (bend +1: it goes forward, a knee; -1: back, a hock), and where the chain really ends if the target is out of reach.
function reach(rz, ry, tz, ty, a, b, bend, o) {
  let dz = tz - rz, dy = ty - ry, d = Math.hypot(dz, dy); const lo = Math.abs(a - b) + 0.004, hi = (a + b) * 0.998;
  if (d < 1e-5) { dz = 0; dy = -1; d = 1; }
  const dd = Math.max(lo, Math.min(hi, d)), base = Math.atan2(dy, dz), A = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd)))), ang = base + bend * A;
  o.kz = rz + Math.cos(ang) * a; o.ky = ry + Math.sin(ang) * a; o.ez = rz + dz / d * dd; o.ey = ry + dy / d * dd;
  return o;
}
const STRIDE = 1.26, DUTY = 0.44;              // the trot: one stride, in withers-heights, and the share of it a foot is down (two feet at a time, by diagonals)
const WSTRIDE = 1.02, WDUTY = 0.62;            // the walk: four beats, each foot by itself, near hind first
const TROT = [0, 0, 0.5, 0.5], WALK = [0.25, 0.5, 0.75, 1];      // when each foot comes down: near fore, off hind, off fore, near hind
const FORE = { z: 0.25, y: 0.545, a: 0.275, b: 0.225, x: 0.125, home: 0.27, lift: 0.2 }, HIND = { hz: -0.34, hy: 0.8, a: 0.33, b: 0.275, x: 0.14, home: -0.37, lift: 0.125 };
const HOOF = 0.125, PIV = [-0.34, 0.8], LOIN = [-0.2, 0.86];      // the fetlock to the sole; what a horse rears about: its hips; and where its back bends
const REAR_F = 47, REAR_H = 18;                // at the top of a rear: the forehand this many degrees up, the quarters this many
const UVA = [0, 0, 0, 0], UVB = [0, 0, 0, 0];
// (the feathered ends: the quarters' card fades out over the last 0.08 of it, the forehand's in over its first 0.08, the
// face in from the poll; see put())
const FE_Q = 0.16, FE_F = 10, FE_FACE = 22;

// (One horse is posed at a time: where it stands and how its barrel is turned are kept here while it is, so that nothing
// is made anew each frame.) W: horse space (x to its left, y up, z forward, in withers-heights) to the room. hz, hy: a
// point of the quarters (z, y as the horse stands square), as they are turned and sunk; tz, ty: of the forehand.
let _x0 = 0, _y0 = 0, _z0 = 0, _cy = 1, _sy = 0, _S = 1, _lean = 0, _pz = 0, _py = 0, _ch = 1, _sh = 0, _lz = 0, _ly = 0, _cp = 1, _sp = 0;
const W = (o, x, y, z) => o.set(_x0 + ((x + _lean * y) * _cy + z * _sy) * _S, _y0 + y * _S, _z0 + (-(x + _lean * y) * _sy + z * _cy) * _S);
const hz = (z, y) => _pz + (z - PIV[0]) * _ch - (y - PIV[1]) * _sh, hy = (z, y) => _py + (y - PIV[1]) * _ch + (z - PIV[0]) * _sh;
const tz = (z, y) => _lz + (z - LOIN[0]) * _cp - (y - LOIN[1]) * _sp, ty = (z, y) => _ly + (y - LOIN[1]) * _cp + (z - LOIN[0]) * _sp;

// coat: { wash: THREE.Color, k (how much wash), ink, white, tail: 'tail' | 'knot' }
export function horse(coat) {
  const V = () => new THREE.Vector3(), J = { a: V(), b: V(), c: V(), d: V(), e: V(), f: V(), s: V() }, K = {}, ft = [{}, {}, {}, {}];
  const c6 = [coat.wash.r, coat.wash.g, coat.wash.b, coat.k, coat.ink == null ? 1 : coat.ink, coat.white || 0], dark = [coat.wash.r * 0.6, coat.wash.g * 0.56, coat.wash.b * 0.55, Math.max(0.9, coat.k), c6[4], 0];
  const shade = [0.17, 0.068, 0.03, 1, 0, 0];      // (her shadows: thin umber)
  const h = {
    coat, c6, feet: ft, pitch: 0, poll: V(), mouth: V(),      // (feet: where each hoof is; poll, mouth: where its head is, as last posed)
    // st: { x, y (the floor), z, yaw, phi (strides gone), go (0 standing .. 1 trotting: how high it steps), rear (0..1),
    //       nod (radians, the neck lower), toss, look (the head turned, -1..1), ear (-1 back .. 1 pricked), tail (0 hanging
    //       .. 1 flung out), lean, sink (the body lower, in withers-heights), gather (its hind feet brought under it), walk
    //       (0 the trot .. 1 the walk), stride (its length, as a share of the usual: a horse going faster than its beat, on
    //       the outside of a turn, reaches further), carry (radians, its head and neck carried higher), bob (how much it
    //       rises and falls, as a share of the usual), sc (size), al (how much of it is there), shadow (0..1),
    //       lock (false: its feet are not held where they are put down) }
    pose(M, st) {
      const sc = st.sc || 1, S = HH * sc, al = st.al == null ? 1 : st.al, go = st.go == null ? 1 : st.go, rear = st.rear || 0, yaw = st.yaw, sy = Math.sin(yaw), cyw = Math.cos(yaw);
      const x0 = st.x, y0 = st.y, z0 = st.z, gather = st.gather || 0, lock = st.lock !== false;
      _x0 = x0; _y0 = y0; _z0 = z0; _cy = cyw; _sy = sy; _S = S; _lean = st.lean || 0;
      J.s.set(cyw, 0, -sy);
      const walk = st.walk || 0, stride = mix(STRIDE, WSTRIDE, walk) * (st.stride || 1), duty = mix(DUTY, WDUTY, walk), spring = go * (1 - 0.65 * walk);
      // (a heavy horse's trot: the body is lowest just after each pair of feet comes down, and goes up off them)
      const phi = st.phi, two = Math.sin(phi * 2 * TAU), bob = -0.04 * (st.bob == null ? 1 : st.bob) * Math.cos((phi - 0.16) * 2 * TAU) * spring - (st.sink || 0);
      // The barrel is two: the quarters, which turn about the hips, and the forehand, which turns on the loins. A horse
      // that rears tucks its quarters under it and lifts its forehand off them: the back bends there.
      const pitchH = rear * REAR_H * RAD + 0.014 * two * go, pitch = rear * REAR_F * RAD + 0.014 * two * go;
      _ch = Math.cos(pitchH); _sh = Math.sin(pitchH); _cp = Math.cos(pitch); _sp = Math.sin(pitch);
      _pz = PIV[0] + 0.02 * rear; _py = PIV[1] + bob - 0.055 * sm(rear * 1.2); _lz = hz(LOIN[0], LOIN[1]); _ly = hy(LOIN[0], LOIN[1]);
      const air = sm((rear - 0.1) / 0.25);
      // ---- the legs: near fore, off hind (one diagonal), off fore, near hind (the other)
      for (let i = 0; i < 4; i++) {
        const fore = i === 0 || i === 2, side = i === 0 || i === 3 ? 1 : -1, ph = phi + mix(TROT[i], WALK[i], walk), p = ph - Math.floor(ph), G = fore ? FORE : HIND, lift = G.lift * (1 - 0.55 * walk);
        const travel = stride * duty, home = G.home + (fore ? 0 : 0.15 * gather); let fz, fyy, hoofA, down, X = side * G.x * (1 - 0.12 * air * (fore ? 1 : 0)), fx = X;
        if (p < duty) { const s = p / duty; fz = home + travel * (0.5 - s); down = Math.sin(Math.PI * s); fyy = 0.102 - 0.022 * down * go; hoofA = 55 - 12 * down * go; }
        else { const q = (p - duty) / (1 - duty), up = Math.pow(Math.sin(Math.PI * q), 0.85); fz = home + travel * (-0.5 + sm(q) * 0.92 + 0.08 * q); fyy = 0.102 + lift * up * go; hoofA = 55 + (fore ? 88 : 62) * Math.sin(Math.PI * Math.min(1, q * 1.25)) * go; down = 0; }
        // A foot that is down stays where it was put down, on the floor, however the body goes over it and turns above it
        // (in a turn, the feet do not sweep round with it). A foot too far from where the stride would have it is set down afresh.
        const f = ft[i];
        if (lock && p < duty && air < 0.01 && go > 0.3) {
          let fresh = !f.down;
          if (!fresh) { const u = (f.wx - x0) / S, v = (f.wz - z0) / S, lx = u * cyw - v * sy, lz = u * sy + v * cyw; if (Math.abs(lz - fz) > 0.3 || Math.abs(lx - X) > 0.25) fresh = true; else { fz = lz; fx = lx; } }
          if (fresh) { W(J.d, X, 0, fz); f.wx = J.d.x; f.wz = J.d.z; f.down = true; }
        } else f.down = false;
        let rz, ry, uz = 0, uy = 0;
        if (fore) {
          const sw = 0.085 * Math.max(-1.3, Math.min(1.3, (fz - home) / (travel * 0.5 + 1e-4))); rz = tz(G.z + sw, G.y); ry = ty(G.z + sw, G.y);
          if (air > 0) {      // off the ground: folded under the breast, as hers are, and held there: the near one tight, the off one a little forward
            const az = G.z + (side > 0 ? 0.2 : 0.3), ay = G.y - (side > 0 ? 0.28 : 0.2);
            fz = mix(fz, tz(az, ay), air); fyy = mix(fyy, ty(az, ay), air); hoofA = mix(hoofA, (side > 0 ? 156 : 172) - pitch / RAD, air); fx = mix(fx, X, air);
          }
          reach(rz, ry, fz, fyy, G.a, G.b, 1, K);
        } else {
          // the thigh swings a little with the foot; the stifle is its lower end
          const th = Math.atan2(-0.245, 0.14) + 0.2 * Math.max(-1.3, Math.min(1.3, (fz - home) / (travel * 0.5 + 1e-4))) + pitchH - 0.12 * rear;
          uz = hz(G.hz, G.hy); uy = hy(G.hz, G.hy); rz = uz + Math.cos(th) * 0.282; ry = uy + Math.sin(th) * 0.282;
          reach(rz, ry, fz, fyy, G.a, G.b, -1, K);
        }
        const ha = hoofA * RAD, hz2 = K.ez + Math.cos(ha) * HOOF, hy2 = Math.max(0, K.ey - Math.sin(ha) * HOOF);
        W(J.a, X, ry, rz); W(J.b, mix(X, fx, 0.55), K.ky, K.kz); W(J.c, fx, K.ey, K.ez); W(J.d, fx, hy2, hz2);
        if (!fore) { W(J.e, X * 0.98, uy, uz); M.bone('haunch', J.e, J.a, J.s, -1, sc, c6, al, 0.004); }
        M.bone(fore ? 'forearm' : 'gaskin', J.a, J.b, J.s, -1, sc, c6, al, 0.002);
        M.bone(fore ? 'cannon' : 'hcannon', J.b, J.c, J.s, -1, sc, c6, al, 0.004);
        M.bone('hoof', J.c, J.d, J.s, -1, sc, dark, al, 0.006);
        f.x = J.d.x; f.z = J.d.z;
      }
      // ---- the barrel: one card, the whole of her drawing of it, on the line of the back; and when the back bends (a
      // horse going up) in its two parts, the quarters about the hips and the forehand on the loins, sharing the one
      // drawing and overlapping at the loins, each fading out over the other so that the seam has no edge. End-on, the
      // breast and the quarters.
      {
        const q = PARTS.trunk;
        if (rear < 0.015) { W(J.a, 0, hy(q.x0, 0.73), hz(q.x0, 0.73)); W(J.b, 0, ty(q.x1, 0.73), tz(q.x1, 0.73)); M.put(q.uv, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, c6, al, 0); }
        else {
          const w = q.x1 - q.x0, a0 = q.x0, a1 = -0.12, b0 = -0.28, b1 = q.x1;
          W(J.a, 0, hy(a0, 0.73), hz(a0, 0.73)); W(J.b, 0, hy(a1, 0.73), hz(a1, 0.73));
          UVA[0] = q.uv[0]; UVA[1] = q.uv[1]; UVA[2] = q.uv[2] * (a1 - a0) / w; UVA[3] = q.uv[3];
          M.put(UVA, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, c6, al, 0, FE_Q);
          W(J.a, 0, ty(b0, 0.73), tz(b0, 0.73)); W(J.b, 0, ty(b1, 0.73), tz(b1, 0.73));
          UVB[0] = q.uv[0] + q.uv[2] * (b0 - a0) / w; UVB[1] = q.uv[1]; UVB[2] = q.uv[2] * (b1 - b0) / w; UVB[3] = q.uv[3];
          M.put(UVB, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, c6, al, 0.001, FE_F);
        }
      }
      W(J.c, 0, ty(0.3, 0.72), tz(0.3, 0.72)); M.facing('chest', J.c, J.s, sc, c6, al, -0.004, 0.62, sy, cyw);
      W(J.c, 0, hy(-0.36, 0.74), hz(-0.36, 0.74)); M.facing('rump', J.c, J.s, sc, c6, al, -0.004, 0.62, -sy, -cyw);
      // ---- the neck and the head: a heavy horse carries them low and long, and they nod down on each beat as the body
      // comes down on its feet
      const nb = 0.3, nby = 0.8, ne = pitch + (46 - 18 * rear) * RAD + (st.carry || 0) - (st.nod || 0) - 0.05 * Math.cos((phi - 0.2) * 2 * TAU) * spring + 0.06 * Math.sin(phi * TAU * 2 + 0.4) * go * walk + (st.toss || 0) * 0.3;
      const n0z = tz(nb, nby), n0y = ty(nb, nby), n1z = n0z + Math.cos(ne) * 0.58, n1y = n0y + Math.sin(ne) * 0.58, look = st.look || 0;
      const he = ne - (104 + 14 * rear) * RAD - 0.4 * (st.carry || 0) + (st.toss || 0) * 0.55 + (st.nod || 0) * 0.35, m1z = n1z + Math.cos(he) * 0.4, m1y = n1y + Math.sin(he) * 0.4;
      W(J.a, 0, n0y, n0z); W(J.b, look * 0.17, n1y, n1z - Math.abs(look) * 0.04); W(J.c, look * 0.44, m1y, m1z - Math.abs(look) * 0.16);      // (look: its head brought round to one side)
      M.bone('neck', J.a, J.b, J.s, -1, sc, c6, al, 0.012); M.bone('head', J.b, J.c, J.s, -1, sc, c6, al, 0.024, 4); M.bone('face', J.b, J.c, J.s, -1, sc, c6, al, 0.026, 3, FE_FACE);
      h.poll.copy(J.b); h.mouth.copy(J.c);
      const ea = ne + (18 - 50 * (1 - (st.ear == null ? 1 : st.ear)) * 0.5) * RAD;
      for (let sd = 1; sd >= -1; sd -= 2) { W(J.d, sd * 0.045 + look * 0.17, n1y + 0.01, n1z - 0.012 - Math.abs(look) * 0.04); W(J.e, sd * 0.06 + look * 0.17, n1y + 0.01 + Math.sin(ea) * 0.09, n1z - 0.012 - Math.abs(look) * 0.04 + Math.cos(ea) * 0.09); M.bone('ear', J.d, J.e, J.s, -1, sc, c6, al, 0.03); }
      // ---- the tail
      const tl = st.tail || 0, knot = coat.tail === 'knot', ta = (knot ? 58 - 12 * tl : 12 + 52 * tl) * RAD - pitchH * 0.5 + 0.07 * Math.sin(phi * 2 * TAU + 2.2) * go, dz0 = hz(-0.545, 0.905), dy0 = hy(-0.545, 0.905), tlen = knot ? 0.2 : 0.5;
      W(J.a, 0, dy0, dz0); W(J.b, 0, dy0 - Math.cos(ta) * tlen, dz0 - Math.sin(ta) * tlen); M.bone(knot ? 'knot' : 'tail', J.a, J.b, J.s, -1, sc, knot ? c6 : dark, al, -0.006);
      // ---- her shadow on the ground under it all
      const shd = (st.shadow == null ? 1 : st.shadow) * al;
      if (shd > 0.01) { const l = (0.62 + 0.1 * rear) * S; M.lying('shadow', x0 + sy * (-l - 0.04 * S) + cyw * 0.05 * S, y0 + 0.017, z0 + cyw * (-l - 0.04 * S) - sy * 0.05 * S, x0 + sy * (l - 0.04 * S) + cyw * 0.05 * S, z0 + cyw * (l - 0.04 * S) - sy * 0.05 * S, 0.44 * S, shade, shd * 0.85); }
      h.pitch = pitch;
    },
  };
  return h;
}

export const STRIDE_M = STRIDE * HH, WALK_M = WSTRIDE * HH;      // metres to a stride of the trot and of the walk, at full size
