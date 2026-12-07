// The horses of 'Aliquli Jabbadar's Royal Horse Inspection (src/life/76869-royal-horse-inspection.js), and the grey that
// gets out (src/escape/safavidgrey.js). Nothing here is a solid model. A horse is a skeleton and, on each bone, one card
// of his painting of that part: opaque colour laid flat and smoothed, a smoke of darker colour worked into it along the
// back, the croup, the belly and the legs (he learnt that modelling from European prints), the pale dapples of his greys,
// and a fine, even dark line round every form. His horses are not the heavy horses of the Bonheur next door in the
// building (src/life/linehorse.js, whose skeleton, gait and cards this is built on): they are fine-boned and long in the
// leg, with deep chests and tucked-up bellies, high arched necks, small heads with fine muzzles, short dark manes and
// long dark tails carried out behind them. Every card turns about its own bone to face whoever is looking, and is as
// wide as that part of a horse is from there, so the painting holds from the toy's eye, from across the room and from
// the look camera, and never goes edge-on as a flat cut-out would; from in front and behind, the breast, the face and
// the quarters are drawn as he drew the horses that come at you and go away. The feet are set down by the stride (a
// walk, four beats; a trot, two; a canter, three and a moment in the air) and the legs worked back from them, so no
// foot slides.
//
//   atlasJob()                              the painting, a generator: hand it to L.slices (atlasReady(): a promise, sliced on idle)
//   const M = cards(n, { coats, ground, ink });  one draw call: M.mesh (add it through L.add or the escape kit, which guard it)
//   const h = horse(i);                     a horse in coat i of coats: h.pose(M, state) lays its cards
//   M.begin(camera); ...pose...; M.end();   each frame: the cards are sorted for that camera and sent
//
// Only three.js is imported.
import * as THREE from 'three';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const HH = 0.36;                       // a horse stands this high at the withers (metres): a fine horse beside a 0.5 m toy
const PPH = 256;                              // texture pixels to one withers-height
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
function rng(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function wobble(seed) { const R = rng(seed), v = Array.from({ length: 64 }, () => R()); return t => { t = ((t % 64) + 64) % 64; const i = Math.floor(t), f = t - i, a = v[i], b = v[(i + 1) % 64]; return a + (b - a) * f * f * (3 - 2 * f); }; }

const PARTS = {};
const part = (name, rect, len, tr, draw) => { PARTS[name] = { name, x0: rect[0], x1: rect[1], hw: rect[2], len, tr, draw }; };      // rect [x0, x1, hw] along and across the bone, in withers-heights; tr: its width end-on, as a share
const mirror = pts => pts.concat(pts.slice().reverse().filter(p => Math.abs(p[0]) > 1e-4).map(p => [-p[0], p[1]]));

const T = (z, y) => [z, y - 0.73];      // the barrel is drawn as it stands (z forward, y up), its bone the line of the back at 0.73
const TRUNK = [[0.27, 1.0], [0.15, 0.976], [0.02, 0.958], [-0.12, 0.96], [-0.25, 0.976], [-0.36, 0.992], [-0.45, 0.972], [-0.52, 0.915], [-0.553, 0.83], [-0.55, 0.73], [-0.52, 0.64], [-0.45, 0.575], [-0.36, 0.545], [-0.26, 0.535], [-0.15, 0.51], [-0.02, 0.48], [0.1, 0.462], [0.21, 0.462], [0.3, 0.49], [0.39, 0.56], [0.45, 0.66], [0.46, 0.77], [0.43, 0.87], [0.37, 0.945]];
part('trunk', [-0.62, 0.52, 0.33], 1, 0.5, p => {
  p.fill(TRUNK.map(q => T(q[0], q[1])));
  for (let i = 0; i < 10; i++) p.shade(...T(0.3 - i * 0.08, 0.95 - 0.012 * Math.sin(i * 1.3)), 0.09, 0.07, 0, 0.42);      // his smoke along the back
  p.shade(...T(-0.43, 0.9), 0.11, 0.09, 0.3, 0.5); p.shade(...T(-0.5, 0.74), 0.07, 0.15, 0, 0.55);      // the round of the croup, the back of the thigh
  for (let i = 0; i < 8; i++) p.shade(...T(-0.38 + i * 0.09, 0.5 + 0.03 * Math.cos(i)), 0.09, 0.05, 0, 0.5);      // under the belly
  p.shade(...T(0.36, 0.64), 0.07, 0.12, -0.3, 0.5); p.shade(...T(0.2, 0.55), 0.06, 0.08, 0, 0.42);      // the breast, behind the elbow
  p.shade(...T(-0.3, 0.68), 0.07, 0.1, 0.2, 0.22); p.shade(...T(0.08, 0.66), 0.16, 0.08, 0, 0.12);      // the hollow of the flank; a breath over the ribs
  p.spots(T(-0.36, 0.78), 0.18, 0.18, 110, 0.006, 0.012, 11); p.spots(T(-0.06, 0.74), 0.24, 0.2, 130, 0.0055, 0.011, 12); p.spots(T(0.27, 0.75), 0.15, 0.19, 80, 0.0055, 0.011, 13);      // his dapples: small, close, all over the barrel
  const line = (pts, o) => p.line(pts.map(q => T(q[0], q[1])), o);
  line([[0.33, 0.965], [0.27, 1.0], [0.15, 0.976], [0.02, 0.958], [-0.12, 0.96], [-0.25, 0.976], [-0.36, 0.992], [-0.45, 0.972], [-0.52, 0.915], [-0.553, 0.83], [-0.55, 0.73], [-0.53, 0.66]], { w: 0.0085 });
  line([[-0.3, 0.537], [-0.15, 0.51], [-0.02, 0.48], [0.1, 0.462], [0.21, 0.462], [0.29, 0.486]], { w: 0.008 });
  line([[0.455, 0.8], [0.46, 0.72], [0.445, 0.64], [0.395, 0.565]], { w: 0.008 });
  line([[0.25, 0.68], [0.22, 0.58], [0.235, 0.5]], { w: 0.005, a: 0.5 });      // the elbow
  line([[-0.33, 0.86], [-0.3, 0.75], [-0.32, 0.64], [-0.37, 0.56]], { w: 0.005, a: 0.45 });      // the stifle
  line([[-0.425, 0.79], [-0.425, 0.735]], { w: 0.006, a: 0.8 }); line([[-0.445, 0.745], [-0.405, 0.745]], { w: 0.005, a: 0.8 });      // the royal brand on the quarter: his trident, small
  line([[-0.448, 0.775], [-0.445, 0.748], [-0.425, 0.742], [-0.405, 0.748], [-0.402, 0.775]], { w: 0.005, a: 0.8 });
});

const CREST = [[-0.3, 0.13], [-0.16, 0.158], [-0.02, 0.186], [0.12, 0.208], [0.24, 0.22], [0.34, 0.214], [0.42, 0.19], [0.49, 0.148], [0.54, 0.09], [0.565, 0.035]], THROAT = [[0.56, -0.055], [0.48, -0.075], [0.38, -0.08], [0.26, -0.088], [0.13, -0.11], [0.0, -0.15], [-0.14, -0.2], [-0.3, -0.25]];      // the neck, from the middle of its root to the poll: long, carried high and arched, the crest a swan's, the throat clean; the crest arched like a swan's, the throat clean and hollow
part('neck', [-0.32, 0.6, 0.27], 0.56, 0.88, p => {
  const cy = x => { let i = 0; while (i < CREST.length - 2 && CREST[i + 1][0] < x) i++; const a = CREST[i], b = CREST[i + 1]; return a[1] + (b[1] - a[1]) * clamp01((x - a[0]) / (b[0] - a[0])); };
  p.fill(CREST.concat(THROAT));
  for (let i = 0; i < 7; i++) p.shade(-0.08 + i * 0.09, cy(-0.08 + i * 0.09) - 0.05, 0.08, 0.05, 0, 0.36);      // darker along the crest
  for (let i = 0; i < 6; i++) p.shade(-0.04 + i * 0.1, -0.09 + i * 0.006, 0.08, 0.035, 0, 0.3);      // and down the throat
  p.spots([0.08, 0.02], 0.24, 0.09, 40, 0.0055, 0.01, 21);
  p.line(THROAT.slice(0, -1), { w: 0.0075, ends: [0.7, 0.1] });
  const R = rng(5), mane = [];
  for (let i = 0; i <= 16; i++) { const x = -0.14 + i * 0.044; mane.push([x, cy(x) + 0.004]); }
  for (let i = 16; i >= 0; i--) { const x = -0.14 + i * 0.044 - 0.012, d = 0.03 + 0.012 * Math.sin(i * 2.3) + 0.008 * R(); mane.push([x, cy(x + 0.012) - d * (i > 14 ? 0.6 : 1)]); }
  p.mane(mane);      // the mane: short and dark, a soft mass lying on the crest
  for (let i = 0; i < 16; i++) { const x = -0.1 + i * 0.042 + R() * 0.01, y = cy(x), l = 0.035 + R() * 0.025; p.hair([[x + 0.01, y], [x - 0.002, y - l * 0.6], [x - 0.016, y - l]], { w: 0.006, a: 0.8 }); }      // a few locks loose below it
  p.line(CREST.slice(1), { w: 0.008, ends: [0.15, 0.6] });
  p.open(-0.32, 0.34);
});

const HEAD = [[-0.03, 0.07], [0.06, 0.084], [0.15, 0.072], [0.24, 0.058], [0.31, 0.046], [0.35, 0.03], [0.365, -0.005], [0.355, -0.04], [0.33, -0.058], [0.28, -0.052], [0.2, -0.068], [0.12, -0.11], [0.05, -0.118], [-0.01, -0.09], [-0.04, -0.02]];      // the head, from the poll to the lip: small and fine, the profile straight, the jowl clean, the muzzle small
part('head', [-0.06, 0.4, 0.15], 0.36, 0.62, p => {
  p.fill(HEAD);
  p.shade(0.32, -0.015, 0.05, 0.06, 0, 0.62); p.shade(0.08, -0.07, 0.08, 0.05, 0, 0.36); p.shade(0.2, 0.05, 0.12, 0.025, 0, 0.3); p.shade(0.0, 0.04, 0.05, 0.05, 0, 0.3);      // the dark muzzle, the jowl, the line of the face
  p.line(HEAD.slice(0, 9), { w: 0.0075 });
  p.line([[0.33, -0.058], [0.28, -0.052], [0.2, -0.068], [0.12, -0.11], [0.05, -0.118], [-0.01, -0.09]], { w: 0.007 });
  p.line([[0.02, -0.01], [0.06, -0.06], [0.11, -0.1]], { w: 0.004, a: 0.4 });      // the jowl
  p.line([[0.072, 0.03], [0.09, 0.038], [0.106, 0.03]], { w: 0.0065, a: 0.9 }); p.line([[0.08, 0.028], [0.091, 0.031], [0.1, 0.026]], { w: 0.009, a: 0.95, ends: [0.6, 0.6] });      // the eye, a dark almond under its lid
  p.line([[0.318, 0.012], [0.334, 0.004], [0.33, -0.012]], { w: 0.006, a: 0.85 });      // the nostril
  p.line([[0.31, -0.044], [0.34, -0.04], [0.36, -0.03]], { w: 0.0045, a: 0.6 });      // the mouth
  const R = rng(9);
  for (let i = 0; i < 4; i++) p.hair([[-0.02 + i * 0.008, 0.074], [0.03 + i * 0.01, 0.075 - R() * 0.01], [0.055 + i * 0.012, 0.05 - R() * 0.015]], { w: 0.011, a: 0.8 });      // the forelock
});
part('face', [-0.1, 0.39, 0.12], 0.36, 1, p => {      // the same head from in front: a long narrow face, the eyes at its edges, the nostrils at its foot
  const half = [[-0.08, 0.0], [-0.06, 0.08], [0.0, 0.094], [0.06, 0.098], [0.12, 0.092], [0.2, 0.07], [0.27, 0.056], [0.33, 0.058], [0.36, 0.042], [0.372, 0.0]];
  p.fill(half.concat(half.slice(1, -1).reverse().map(q => [q[0], -q[1]])));
  p.shade(0.34, 0.0, 0.05, 0.07, 0, 0.62); p.shade(0.02, 0.0, 0.08, 0.09, 0, 0.32); p.shade(0.2, 0.05, 0.12, 0.03, 0, 0.25); p.shade(0.2, -0.05, 0.12, 0.03, 0, 0.25);
  for (let sd = 1; sd >= -1; sd -= 2) {
    p.line(half.slice(3).map(q => [q[0], q[1] * sd]), { w: 0.0075, ends: [0.1, 0.6] });
    p.line([[0.085, sd * 0.088], [0.1, sd * 0.08], [0.115, sd * 0.088]], { w: 0.008, a: 0.9, ends: [0.6, 0.6] });      // an eye
    p.line([[0.322, sd * 0.026], [0.334, sd * 0.038], [0.346, sd * 0.03]], { w: 0.0055, a: 0.85 });      // a nostril
  }
  const R = rng(13);
  for (let i = 0; i < 5; i++) { const y = (i - 2) * 0.012; p.hair([[-0.02, y * 0.6], [0.03 + R() * 0.02, y + (R() - 0.5) * 0.01], [0.06 + R() * 0.03, y * 1.4]], { w: 0.011, a: 0.8 }); }
  p.open(-0.1, 0.14);
});
part('ear', [-0.012, 0.1, 0.032], 0.085, 1, p => {
  const out = [[0, 0.018], [0.04, 0.026], [0.078, 0.01], [0.092, 0], [0.078, -0.008], [0.04, -0.022], [0, -0.018]];
  p.fill(out); p.shade(0.04, 0.0, 0.03, 0.012, 0, 0.5);
  p.line(out, { w: 0.006 });
});

part('tail', [-0.03, 0.7, 0.12], 0.6, 0.8, p => {      // the tail: set high, long and dark, a mass of hair that spreads from the dock and falls in long fine locks
  p.mane([[0, 0.018], [0.094, 0.03], [0.212, 0.046], [0.33, 0.052], [0.401, 0.044], [0.437, 0.02], [0.413, -0.012], [0.354, -0.036], [0.236, -0.04], [0.118, -0.03], [0, -0.016]]);      // the dark mass of the hair from the dock; it breaks into locks
  const R = rng(21);
  for (let i = 0; i < 11; i++) {      // the locks, long and fine, falling free of the mass, each its own length
    const k = (i / 10) * 2 - 1, y0 = k * 0.03, y1 = k * (0.05 + 0.015 * R()), e = 0.5 + R() * 0.17 - Math.abs(k) * 0.07;
    p.hair([[0.118, y0 * 0.6], [0.283, y1 * 0.9], [0.425, y1 + 0.012 * Math.sin(i * 1.9)], [e, y1 * 0.7 + 0.02 * (R() - 0.5)]], { w: 0.012 + 0.006 * R(), a: 0.9 });
  }
  p.line([[0, 0.018], [0.094, 0.03], [0.212, 0.046], [0.33, 0.052]], { w: 0.0055, a: 0.6, ends: [0.354, 0.05] });
});

const limb = (name, rect, len, tr, front, back, o = {}) => part(name, rect, len, tr, p => {      // a leg, joint by joint, fine-boned; open at its top, where it goes up into the body
  p.fill(front.concat(back.slice().reverse()));
  const n = front.length;
  for (let i = 1; i < n; i++) p.shade((back[i][0] + back[i - 1][0]) / 2, back[i][1] * 0.45, (back[i][0] - back[i - 1][0]) * 0.8, Math.abs(back[i][1]) * 0.7, 0, o.shade || 0.4);
  if (o.dark) for (let i = 1; i < n; i++) p.shade((front[i][0] + front[i - 1][0]) / 2, 0, (front[i][0] - front[i - 1][0]) * 0.8, 0.05, 0, o.dark * i / n);      // greys' legs darken towards the foot
  if (o.spots) p.spots([(front[1][0] + front[2][0]) / 2, 0], 0.08, 0.03, o.spots, 0.007, 0.012, o.seed || 31);
  p.line(front, { w: o.w || 0.0075, ends: [o.open ? 0.05 : 0.6, 0.6] });
  p.line(back, { w: o.w || 0.0075, ends: [o.open ? 0.05 : 0.6, 0.6] });
  if (o.extra) o.extra(p);
  if (o.open) p.open(rect[0], o.open);
});
limb('forearm', [-0.2, 0.31, 0.09], 0.27, 0.75, [[-0.18, 0.07], [-0.08, 0.066], [0.0, 0.058], [0.1, 0.046], [0.2, 0.036], [0.25, 0.036], [0.29, 0.04]], [[-0.18, -0.074], [-0.08, -0.07], [0.0, -0.06], [0.1, -0.044], [0.2, -0.032], [0.255, -0.031], [0.29, -0.034]], { open: 0.18, spots: 8, seed: 33, extra: p => p.line([[0.248, 0.035], [0.27, 0.0], [0.255, -0.031]], { w: 0.004, a: 0.4 }) });
limb('cannon', [-0.05, 0.25, 0.06], 0.225, 0.85, [[-0.035, 0.036], [0.0, 0.036], [0.05, 0.028], [0.1, 0.024], [0.17, 0.025], [0.205, 0.032], [0.235, 0.03]], [[-0.035, -0.034], [0.0, -0.034], [0.05, -0.027], [0.1, -0.024], [0.17, -0.028], [0.205, -0.04], [0.235, -0.036]], { dark: 0.35 });
limb('gaskin', [-0.2, 0.37, 0.1], 0.33, 0.7, [[-0.18, 0.074], [-0.08, 0.07], [0.0, 0.066], [0.1, 0.052], [0.2, 0.038], [0.28, 0.03], [0.33, 0.031], [0.355, 0.031]], [[-0.18, -0.082], [-0.08, -0.078], [0.0, -0.074], [0.1, -0.06], [0.2, -0.046], [0.28, -0.044], [0.33, -0.052], [0.355, -0.048]], { open: 0.18, spots: 8, seed: 35 });
limb('hcannon', [-0.06, 0.3, 0.07], 0.275, 0.8, [[-0.045, 0.034], [0.0, 0.034], [0.06, 0.027], [0.14, 0.024], [0.22, 0.026], [0.255, 0.033], [0.285, 0.03]], [[-0.045, -0.054], [0.0, -0.05], [0.05, -0.033], [0.14, -0.026], [0.22, -0.03], [0.255, -0.042], [0.285, -0.038]], { dark: 0.35 });
part('haunch', [-0.06, 0.36, 0.14], 0.28, 0.5, p => {      // the thigh: the muscle of the quarter, mostly inside the barrel's outline; its front edge is the stifle
  p.fill([[0.06, 0.06], [0.16, 0.085], [0.26, 0.06], [0.31, 0.012], [0.28, -0.045], [0.19, -0.078], [0.08, -0.07]], 0.85);
  p.shade(0.2, -0.04, 0.09, 0.05, -0.4, 0.4); p.spots([0.16, 0.0], 0.08, 0.04, 10, 0.009, 0.015, 37);
  p.line([[0.12, 0.11], [0.21, 0.1], [0.28, 0.066], [0.322, 0.015], [0.305, -0.035]], { w: 0.0055, a: 0.55, ends: [0.2, 0.5] });
});
part('hoof', [-0.04, 0.17, 0.07], 0.11, 0.92, p => {      // the pastern and the hoof, from the fetlock to the middle of the sole: small and neat, the sole aslant to the bone
  const out = [[-0.03, 0.032], [0.0, 0.03], [0.045, 0.028], [0.07, 0.036], [0.142, 0.044], [0.086, -0.034], [0.055, -0.034], [0.0, -0.033], [-0.03, -0.038]];
  p.fill(out);
  p.shade(0.1, 0.006, 0.04, 0.035, 0.9, 1); p.shade(0.02, 0.0, 0.04, 0.03, 0, 0.5);
  p.line([[-0.03, 0.03], [0.0, 0.028], [0.045, 0.026], [0.07, 0.034], [0.142, 0.042]], { w: 0.0065 });
  p.line([[0.142, 0.042], [0.114, 0.004], [0.086, -0.032]], { w: 0.008 });
  p.line([[0.086, -0.032], [0.055, -0.032], [0.0, -0.031], [-0.03, -0.036]], { w: 0.006 });
  p.line([[0.07, 0.034], [0.066, 0.0], [0.056, -0.03]], { w: 0.0045, a: 0.6 });      // the coronet
});

part('chest', [-0.2, 0.2, 0.3], 1, 1, p => {      // from in front: the breast between the points of the shoulders; from behind: the two round quarters and the dock
  const half = [[0, 0.28], [0.06, 0.27], [0.1, 0.22], [0.145, 0.15], [0.178, 0.06], [0.176, -0.05], [0.154, -0.14], [0.115, -0.205], [0.065, -0.235], [0.025, -0.225], [0, -0.195]];
  p.fill(mirror(half));
  p.shade(0, -0.16, 0.08, 0.08, 0, 0.45); p.shade(-0.11, -0.1, 0.05, 0.1, 0.3, 0.42); p.shade(0.11, -0.1, 0.05, 0.1, -0.3, 0.36); p.shade(0, 0.2, 0.07, 0.07, 0, 0.3);
  p.spots([0, 0.0], 0.12, 0.12, 24, 0.009, 0.015, 41);
  for (const sd of [1, -1]) {
    p.line([[sd * 0.095, 0.23], [sd * 0.143, 0.152], [sd * 0.178, 0.06], [sd * 0.176, -0.05], [sd * 0.155, -0.14], [sd * 0.116, -0.206], [sd * 0.065, -0.236], [sd * 0.025, -0.226], [sd * 0.004, -0.196]], { w: 0.008, seed: sd + 3 });
    p.line([[sd * 0.16, 0.02], [sd * 0.105, -0.04], [sd * 0.05, -0.11], [sd * 0.018, -0.18]], { w: 0.0045, a: 0.45, seed: sd + 7 });
  }
});
part('rump', [-0.21, 0.21, 0.3], 1, 1, p => {
  const half = [[0, 0.215], [0.07, 0.255], [0.145, 0.225], [0.188, 0.13], [0.198, 0.0], [0.176, -0.13], [0.125, -0.235], [0.06, -0.28], [0, -0.22]];
  p.fill(mirror(half));
  p.shade(0, -0.1, 0.045, 0.15, 0, 0.5); p.shade(-0.11, -0.15, 0.06, 0.09, 0.4, 0.4); p.shade(0.11, -0.15, 0.06, 0.09, -0.4, 0.4); p.shade(0, 0.2, 0.12, 0.06, 0, 0.42);
  p.spots([-0.1, 0.04], 0.07, 0.12, 20, 0.009, 0.015, 43); p.spots([0.1, 0.04], 0.07, 0.12, 20, 0.009, 0.015, 44);
  for (const s of [1, -1]) p.line([[s * 0.01, 0.22], [s * 0.07, 0.256], [s * 0.145, 0.226], [s * 0.189, 0.13], [s * 0.199, 0.0], [s * 0.177, -0.13], [s * 0.126, -0.236], [s * 0.06, -0.28]], { w: 0.008, seed: s + 11 });
  p.shade(0, 0.14, 0.035, 0.12, 0, 1); p.fill([[0.03, 0.24], [0.04, 0.1], [0.03, -0.04], [-0.03, -0.04], [-0.04, 0.1], [-0.03, 0.24]], 0.9);      // the root of the tail, down the middle
});

part('shadow', [-0.5, 0.5, 0.14], 1, 1, p => {      // the shadow under a horse, as he lays one: a little soft grey on the ground, darkest under the feet; and the dust a hoof puts up
  const R = rng(41);
  for (let i = 0; i < 9; i++) p.puff((R() - 0.5) * 0.5, (R() - 0.5) * 0.06, 0.12 + R() * 0.1, 0.22 + R() * 0.12, 0.05 + R() * 0.03);
  p.puff(0, 0, 0.36, 0.3, 0.09);
});
part('dust', [-0.2, 0.2, 0.2], 1, 1, p => {
  const R = rng(43);
  for (let i = 0; i < 6; i++) { const a = R() * TAU, r = R() * 0.04; p.puff(Math.cos(a) * r, Math.sin(a) * r * 0.6, 0.11 + R() * 0.05, 0.12 + R() * 0.08, 0.08 + R() * 0.04); }      // a breath of his pale earth, no edge to it
});

let ATLAS = null, JOB = null, DONE = null, RES = null, IDLE = false;      // The atlas: made in slices of a few milliseconds each (atlasJob(), for the kit's L.slices; or atlasReady(), which slices it on idle for the escapee if no show has); atlasDone() finishes it at once (a test).
const _idle = typeof requestIdleCallback === 'function' ? f => requestIdleCallback(f, { timeout: 60 }) : f => setTimeout(f, 8);
function step() { if (!JOB) return true; const t = performance.now(), d = JOB.next().done, c = ATLAS.cost, e = performance.now() - t; c.steps++; c.total += e; if (e > c.max) c.max = e; if (d) JOB = null; return !JOB; }
function idleSlice() { if (!JOB) { IDLE = false; return; } const t0 = performance.now(); while (performance.now() - t0 < 4) if (step()) { IDLE = false; return; } _idle(idleSlice); }
export function atlasDone() { const A = atlas(); if (JOB) { const t = performance.now(); while (JOB) step(); A.cost.sync = performance.now() - t; } return A; }
export function atlasReady() { atlas(); if (JOB && !IDLE) { IDLE = true; _idle(idleSlice); } return DONE; }
export function* atlasJob() { atlas(); while (JOB) { step(); yield; } }
export function atlas() {
  if (ATLAS) return ATLAS;
  DONE = new Promise(r => { RES = r; });
  const W = 1024, GUT = 6, list = Object.values(PARTS).map(q => ({ q, w: Math.ceil((q.x1 - q.x0) * PPH), h: Math.ceil(q.hw * 2 * PPH) })).sort((a, b) => b.h - a.h);
  let x = GUT, y = GUT, row = 0;
  for (const c of list) { if (x + c.w + GUT > W) { x = GUT; y += row + GUT; row = 0; } c.x = x; c.y = y; x += c.w + GUT; row = Math.max(row, c.h); }
  let Ht = 256; while (Ht < y + row + GUT) Ht *= 2;
  const out = new Uint8Array(W * Ht * 4), tex = new THREE.DataTexture(out, W, Ht, THREE.RGBAFormat);
  tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4;
  ATLAS = { tex, parts: PARTS, W, H: Ht, ready: false, cost: { steps: 0, max: 0, total: 0, sync: 0 } };
  for (const c of list) c.q.uv = [c.x / W, c.y / Ht, c.w / W, c.h / Ht];
  JOB = make();
  return ATLAS;
  function* make() {
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = Ht; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; return g; };
    const cv = [];
    for (let i = 0; i < 4; i++) { yield; const g = mk(); g.fillStyle = 'rgba(255,255,255,0.004)'; g.fillRect(0, 0, 1, 1); g.getImageData(0, 0, 1, 1); cv.push(g); yield; }      // (each canvas made and first touched in a step of its own: that is the slow part)
    const [gF, gL, gS, gB] = cv;
    const curve = (pts, closed, stp = 1.2) => {      // a smooth line through the points, as pixels a step apart
      const n = pts.length, P = i => pts[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))], o = [];
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), len = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.ceil(len / stp));
        for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; o.push(0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)); }
      }
      if (!closed) o.push(pts[n - 1][0], pts[n - 1][1]);
      return o;
    };
    let seed = 100;
    for (const c of list) {
      const q = c.q, X = v => c.x + (v - q.x0) * PPH, Y = v => c.y + (q.hw - v) * PPH, px = pts => pts.map(p => [X(p[0]), Y(p[1])]);
      for (const g of [gF, gL, gS, gB]) { g.save(); g.beginPath(); g.rect(c.x - 2, c.y - 2, c.w + 4, c.h + 4); g.clip(); }
      const blob = (g, x, y, rx, ry, rot, a) => { g.save(); g.translate(X(x), Y(y)); g.rotate(-rot); g.scale(Math.max(1, rx * PPH), Math.max(1, ry * PPH)); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.5, `rgba(255,255,255,${a * 0.7})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
      const pen = (g, pts, { w = 0.008, a = 0.95, ends = [0.5, 0.5], seed: sd = 0 } = {}) => {      // his line: fine and even, a miniaturist's brush, swelling a little and tapering at its ends
        const s = curve(px(pts), false, 0.8), n = s.length / 2, press = wobble(seed + sd * 13), wd = w * PPH; seed += 7;
        g.fillStyle = '#fff';
        for (let i = 0; i < n; i++) {
          const t = i / Math.max(1, n - 1), tip = Math.min(1, ends[0] + (1 - ends[0]) * Math.min(1, t * 6)) * Math.min(1, ends[1] + (1 - ends[1]) * Math.min(1, (1 - t) * 6)), r = Math.max(0.5, wd * 0.5 * tip * (0.85 + 0.3 * press(i / 23)));
          g.globalAlpha = Math.min(1, a * 0.7); g.beginPath(); g.arc(s[i * 2], s[i * 2 + 1], r, 0, TAU); g.fill();
        }
        g.globalAlpha = 1;
      };
      q.draw({
        fill(pts, a = 1) {      // his opaque colour inside the line, its edge crisp (a: how solid; 0: only the outline's room, for a shadow)
          if (a <= 0) return;
          const s = curve(px(pts), true, 2); gF.save(); gF.globalAlpha = a; gF.fillStyle = '#fff'; gF.beginPath(); gF.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) gF.lineTo(s[i], s[i + 1]); gF.closePath(); gF.fill(); gF.restore();
        },
        line(pts, o = {}) { pen(gL, pts, o); },
        hair(pts, o = {}) { pen(gS, pts, { ...o, ends: [0.9, 0.05] }); pen(gF, pts, { ...o, ends: [0.9, 0.05] }); pen(gL, pts, { ...o, w: (o.w || 0.01) * 0.3, a: 0.35, ends: [0.8, 0.1] }); },      // a lock of mane: the dark of the coat, a hair of line down it
        shade(x, y, rx, ry, rot, a) { blob(gS, x, y, rx, ry, rot, a); },
        mane(pts) { const sm2 = curve(px(pts), true, 2), path = g => { g.beginPath(); g.moveTo(sm2[0], sm2[1]); for (let i = 2; i < sm2.length; i += 2) g.lineTo(sm2[i], sm2[i + 1]); g.closePath(); }; for (const g of [gS, gF]) { g.save(); g.fillStyle = '#fff'; g.filter = 'blur(1.2px)'; path(g); g.fill(); g.restore(); } },      // a mass of the coat's dark, soft-edged
        spots(c0, rx, ry, n, r0, r1, sd) {      // dapples: small pale rounds, scattered thick in the middle and thinning to the edge
          const R = rng(sd * 7 + 3);
          for (let i = 0; i < n; i++) {
            const a = R() * TAU, d = Math.pow(R(), 0.35), x = c0[0] + Math.cos(a) * rx * d, y = c0[1] + Math.sin(a) * ry * d, r = (r0 + (r1 - r0) * R()) * PPH;
            gB.save(); gB.globalAlpha = 0.9 * (1 - 0.6 * Math.pow(d, 4)); gB.fillStyle = '#fff'; gB.beginPath(); gB.ellipse(X(x), Y(y), r * (0.9 + 0.25 * R()), r * (0.8 + 0.2 * R()), R() * 3, 0, TAU); gB.fill(); gB.restore();
          }
        },
        puff(x, y, r, a, ry = r) { blob(gF, x, y, r, ry, 0, a); },
        open(x0, d) { for (const g of [gF, gL, gS, gB]) { g.save(); g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(X(x0), 0, X(x0 + d), 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.3, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(c.x - 2, c.y - 2, (d * PPH) + 4, c.h + 4); g.restore(); } },
      });
      for (const g of [gF, gL, gS, gB]) g.restore();
      yield;
    }
    const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = h2(xi, yi), b = h2(xi + 1, yi), cc = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v; };
    for (const g of [gF, gL, gS, gB]) { g.getImageData(0, 0, 1, 1); yield; }      // (and the first read back of what is drawn on each)
    for (let y0 = 0; y0 < Ht; y0 += 32) {      // one texture, in bands of rows: red his line, green his smoke, blue the dapples, alpha what is there
      const bh = Math.min(32, Ht - y0), F = gF.getImageData(0, y0, W, bh).data, Ln = gL.getImageData(0, y0, W, bh).data, Sh = gS.getImageData(0, y0, W, bh).data, Bl = gB.getImageData(0, y0, W, bh).data;
      for (let y = y0, j = 0, i = y0 * W * 4; y < y0 + bh; y++) for (let x = 0; x < W; x++, i += 4, j += 4) {
        const f = F[j + 3], l = Ln[j + 3]; if (f < 1 && l < 1) continue;
        const a = Math.max(f, l), mot = 0.8 + 0.4 * (0.6 * vn(x / 9, y / 7) + 0.4 * vn(x / 3.1 + 17, y / 2.7));      // his smoke is laid in fine stippled touches: a little uneven
        out[i] = l; out[i + 1] = Math.min(a, Sh[j + 3] * mot); out[i + 2] = Math.min(f, Bl[j + 3]); out[i + 3] = a;
      }
      yield;
    }
    for (const g of [gF, gL, gS, gB]) g.canvas.width = g.canvas.height = 1;
    ATLAS.ready = true; tex.needsUpdate = true; RES(ATLAS);
  }
}

const FLOATS = 24, MAXC = 12;      // the cards: one draw call Each card: a bone (a to b), turned about it to face the camera; s, the horse's own left. Kind 0: such a card; 4: only from the side (the head in profile); 3: only near head-on, from in front (the face); 1: upright, always facing you (the breast, the quarters, dust; fade > 0: only when the horse is seen end-on, and only from the way it faces); 2: lying on the floor. coats: [{ base, shade, light, patch, dapple (0..1), patchy (0..1), smoke (0..1) }], up to 12 (THREE.Colors), by index.
let PW = 1;      // how much of a pied coat's patches the card being laid takes (a leg less: on a leg they read as bands)
export function cards(n, { coats = [], ink = '#2a1e18', bright = 1, low = 0.8, grey = 0.1, tint = '#ffffff' } = {}) {
  const A = atlas(), base = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
  const names = ['aA', 'aB', 'aS', 'aUv', 'aInk', 'aX'], at = names.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); return a; });
  geo.instanceCount = 0;
  const V4 = () => Array.from({ length: MAXC }, () => new THREE.Vector4());
  const U = { uInk: { value: new THREE.Color(ink) }, uBright: { value: bright }, uGone: { value: 0 }, uFloor: { value: 0 }, uNear: { value: 0.1 }, uLow: { value: low }, uGrey: { value: grey }, uTint: { value: new THREE.Color(tint) },
    uBase: { value: V4() }, uShade: { value: V4() }, uLight: { value: V4() }, uPatch: { value: V4() }, uHair: { value: V4() } };
  const setCoat = (i, c) => { const v = (o, k, w) => U[k].value[i].set(o.r, o.g, o.b, w); v(c.base, 'uBase', c.dapple || 0); v(c.shade, 'uShade', c.patchy || 0); v(c.light, 'uLight', c.smoke == null ? 1 : c.smoke); v(c.patch || c.shade, 'uPatch', c.seed || i * 1.7); v(c.hair || c.shade, 'uHair', 1); };
  coats.forEach((c, i) => setCoat(i, c));
  const mat = new THREE.MeshBasicMaterial({ map: A.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  mat.userData.u = U;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aA, aB, aS, aUv, aInk, aX; uniform float uFloor, uNear; uniform vec4 uBase[${MAXC}], uShade[${MAXC}], uLight[${MAXC}], uPatch[${MAXC}], uHair[${MAXC}];
varying vec4 vBase, vShade, vLight, vPatch, vHair, vInk; varying vec2 vQ, vP; varying float vQx, vH, vNear;`)
      .replace('#include <uv_vertex>', '')
      .replace('#include <project_vertex>', `
  vec3 wp; float kind = aS.w, show = 1.0; vec2 q = position.xy + 0.5;
  if (kind < 0.5 || kind > 2.5) {
    vec3 ax = aB.xyz - aA.xyz; float len = max(length(ax), 1e-5); vec3 an = ax / len;
    vec3 toC = cameraPosition - (aA.xyz + ax * 0.5), vp = toC - an * dot(toC, an); vp /= max(length(vp), 1e-5);
    float c = abs(dot(vp, normalize(aS.xyz)));
    vec3 side = cross(an, vp), up = cross(aS.xyz, an);
    if (kind > 2.5 && kind < 3.5) {
      vec3 th = normalize(vec3(toC.x, 0.0, toC.z) + 1e-5), fw = -cross(normalize(aS.xyz), vec3(0.0, 1.0, 0.0));
      show = (1.0 - smoothstep(0.2, 0.34, c)) * smoothstep(-0.2, 0.15, dot(th, fw));
      if (dot(side, aS.xyz) < 0.0) side = -side;
      wp = aA.xyz + ax * q.x + side * (q.y - 0.5) * aA.w;
    } else {
      if (dot(side, up) < 0.0) side = -side;
      wp = aA.xyz + ax * q.x + side * (q.y - 0.5) * aA.w * mix(aB.w, 1.0, c);
      if (kind > 3.5) show = smoothstep(0.1, 0.24, c);
      show *= 1.0 - smoothstep(0.88, 0.98, abs(dot(an, normalize(toC))));      // a bone seen end-on (a tail flung out straight at you) has no width to show: let it go
    }
  } else if (kind < 1.5) {
    vec3 toC = cameraPosition - aA.xyz, th = normalize(vec3(toC.x, 0.0, toC.z) + 1e-5); float c = abs(dot(th, normalize(aS.xyz)));
    vec3 rt = normalize(vec3(toC.z, 0.0, -toC.x) + 1e-6);
    wp = aA.xyz + rt * (q.x - 0.5) * aA.w + vec3(0.0, 1.0, 0.0) * (q.y - 0.5) * aB.w;
    if (aB.x > 0.0) show = 1.0 - smoothstep(aB.x - 0.2, aB.x, c);
    if (abs(aB.y) + abs(aB.z) > 0.0) show *= smoothstep(0.05, 0.3, th.x * aB.y + th.z * aB.z);
  } else {
    vec3 ax = aB.xyz - aA.xyz; vec3 sd = normalize(vec3(ax.z, 0.0, -ax.x) + 1e-6);
    wp = aA.xyz + ax * q.x + sd * (q.y - 0.5) * aA.w;
  }
  int ci = int(aX.x + 0.5);
  vBase = uBase[ci]; vShade = uShade[ci]; vLight = uLight[ci]; vPatch = uPatch[ci]; vHair = uHair[ci];
  vQ = aUv.xy + vec2(q.x, 1.0 - q.y) * aUv.zw; vP = vQ * vec2(${A.W.toFixed(1)}, ${A.H.toFixed(1)}) / ${PPH.toFixed(1)}; vInk = aInk; vInk.y *= show; vQx = q.x; vH = wp.y - uFloor;
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0); vNear = -mvPosition.z - uNear;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uInk, uTint; uniform float uBright, uGone, uLow, uGrey; varying vec4 vBase, vShade, vLight, vPatch, vHair, vInk; varying vec2 vQ, vP; varying float vQx, vH, vNear;
float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
  vec4 tx = texture2D(map, vQ);
  float ia = 1.0 / max(tx.a, 0.02), ln = clamp(tx.r * ia, 0.0, 1.0), sh = clamp(tx.g * ia, 0.0, 1.0), dp = clamp(tx.b * ia, 0.0, 1.0);
  vec3 col = vBase.rgb;
  if (vShade.w > 0.0) { float pn = 0.65 * vn(vP * 5.0 + vPatch.w) + 0.35 * vn(vP * 11.0 + vPatch.w * 3.1); col = mix(col, vPatch.rgb, smoothstep(0.5 + 0.2 * (1.0 - vInk.z), 0.56 + 0.2 * (1.0 - vInk.z), pn) * vShade.w); }
  col = mix(col, vShade.rgb, clamp(sh * vLight.w, 0.0, 1.0));
  col = mix(col, vHair.rgb, smoothstep(0.8, 0.97, sh) * vLight.w);
  col = mix(col, vLight.rgb, dp * vBase.w * (1.0 - 0.45 * sh));
  col = mix(col, uInk, clamp(ln * vInk.x, 0.0, 1.0));
  float al = tx.a * vInk.y;
  al *= smoothstep(0.02, 0.22, vNear);
  if (vInk.w > 0.0) { float f0 = floor(vInk.w) / 100.0, f1 = fract(vInk.w); if (f0 > 0.0) al *= smoothstep(0.0, f0, vQx); if (f1 > 0.0) al *= smoothstep(0.0, f1, 1.0 - vQx); }
  col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), uGrey) * uTint * mix(uLow, 1.0, smoothstep(0.0, 0.4, vH));
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  if (al < 0.012) discard;
  diffuseColor = vec4(col * uBright, al);`);
  };
  mat.customProgramCacheKey = () => 'safavidhorse';
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.name = 'safavidhorse'; mesh.renderOrder = 8;      // (8: after the galleries' case glass, 7)
  const stage = new Float32Array(n * FLOATS), key = new Float32Array(n), order = new Uint16Array(n), arr = at.map(a => a.array);
  let cx = 0, cy = 0, cz = 0, fx = 0, fy = 0, fz = 1;
  const fwd = new THREE.Vector3();
  const M = {
    mesh, U, n: 0, max: n, parts: A.parts, setCoat,
    begin(cam) { M.n = 0; U.uNear.value = cam.near || 0.1; cam.getWorldDirection(fwd); cx = cam.position.x; cy = cam.position.y; cz = cam.position.z; fx = fwd.x; fy = fwd.y; fz = fwd.z; },
    put(uv, ax, ay, az, w, bx, by, bz, bw, sx, sy, sz, kind, coat, al, bias, fe = 0, ink = 1) {      // the raw card (coat: its index)
      const i = M.n; if (i >= n || al <= 0.004) return; M.n = i + 1; const o = i * FLOATS;
      stage[o] = ax; stage[o + 1] = ay; stage[o + 2] = az; stage[o + 3] = w; stage[o + 4] = bx; stage[o + 5] = by; stage[o + 6] = bz; stage[o + 7] = bw;
      stage[o + 8] = sx; stage[o + 9] = sy; stage[o + 10] = sz; stage[o + 11] = kind; stage[o + 12] = uv[0]; stage[o + 13] = uv[1]; stage[o + 14] = uv[2]; stage[o + 15] = uv[3];
      stage[o + 16] = ink; stage[o + 17] = al; stage[o + 18] = PW; stage[o + 19] = fe; stage[o + 20] = coat; stage[o + 21] = 0; stage[o + 22] = 0; stage[o + 23] = 0;
      const mx = kind === 1 ? ax : (ax + bx) / 2, my = kind === 1 ? ay : (ay + by) / 2, mz = kind === 1 ? az : (az + bz) / 2;
      key[i] = (mx - cx) * fx + (my - cy) * fy + (mz - cz) * fz - bias + (kind === 2 ? 50 : 0);      // (what lies on the floor goes down first)
    },
    bone(name, a, b, s, flip, sc, coat, al = 1, bias = 0, kind = 0, fe = 0) {      // a part on its bone from joint a to b (world), at scale sc; s: the horse's left
      const q = A.parts[name], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, k = 1 / (q.len * HH * sc), e0 = q.x0 * HH * sc * k, e1 = q.x1 * HH * sc * k;
      M.put(q.uv, a.x + dx * e0, a.y + dy * e0, a.z + dz * e0, q.hw * 2 * HH * sc, a.x + dx * e1, a.y + dy * e1, a.z + dz * e1, q.tr, s.x * flip, s.y * flip, s.z * flip, kind, coat, al, bias, fe);
    },
    facing(name, c, s, sc, coat, al = 1, bias = 0, fade = 0, fx = 0, fz = 0) { const q = A.parts[name]; M.put(q.uv, c.x, c.y, c.z, (q.x1 - q.x0) * HH * sc, fade, fx, fz, q.hw * 2 * HH * sc, s.x, s.y, s.z, 1, coat, al, bias); },
    lying(name, ax, ay, az, bx, bz, w, coat, al = 1) { const q = A.parts[name]; M.put(q.uv, ax, ay, az, w, bx, ay, bz, 0, 0, 1, 0, 2, coat, al, 0); },
    end() {
      const m = M.n;
      for (let i = 0; i < m; i++) order[i] = i;
      for (let i = 1; i < m; i++) { const v = order[i], kv = key[v]; let j = i - 1; while (j >= 0 && key[order[j]] < kv) { order[j + 1] = order[j]; j--; } order[j + 1] = v; }      // far to near (an insertion sort: the order hardly changes a frame)
      for (let i = 0; i < m; i++) { const o = order[i] * FLOATS, d = i * 4; for (let a = 0; a < 6; a++) { const S = arr[a], so = o + a * 4; S[d] = stage[so]; S[d + 1] = stage[so + 1]; S[d + 2] = stage[so + 2]; S[d + 3] = stage[so + 3]; } }
      for (const a of at) { a.clearUpdateRanges(); a.addUpdateRange(0, m * 4); a.needsUpdate = true; }
      geo.instanceCount = m; mesh.visible = m > 0;
    },
  };
  return M;
}

function reach(rz, ry, tz, ty, a, b, bend, o) {      // two bones from a root to a target in the horse's upright plane: where the joint is (bend +1 a knee, -1 a hock)
  let dz = tz - rz, dy = ty - ry, d = Math.hypot(dz, dy); const lo = Math.abs(a - b) + 0.004, hi = (a + b) * 0.998;
  if (d < 1e-5) { dz = 0; dy = -1; d = 1; }
  const dd = Math.max(lo, Math.min(hi, d)), base = Math.atan2(dy, dz), A = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd)))), ang = base + bend * A;
  o.kz = rz + Math.cos(ang) * a; o.ky = ry + Math.sin(ang) * a; o.ez = rz + dz / d * dd; o.ey = ry + dy / d * dd;
  return o;
}
const GAIT = [      // the gaits, by g: 0 the walk, 1 the trot, 2 the canter (on the near lead: off hind, then the near hind with the off fore, then the near fore, then a moment in the air)
  { stride: 1.0, duty: 0.62, off: [0.25, 0.5, 0.75, 1], lf: 0.09, lh: 0.06 },
  { stride: 1.22, duty: 0.44, off: [0, 0, 0.5, 0.5], lf: 0.2, lh: 0.13 },
  { stride: 1.75, duty: 0.36, off: [0.55, 0, 0.75, 0.75], lf: 0.3, lh: 0.19 },
];
const gv = (g, f) => { const i = Math.min(1, Math.floor(g)), k = g - i; return mix(GAIT[i][f], GAIT[i + 1][f], k); };
const goff = (g, j) => { const i = Math.min(1, Math.floor(g)), k = g - i; return mix(GAIT[i].off[j], GAIT[i + 1].off[j], k); };
export const strideM = (g, sc = 1) => gv(Math.max(0, Math.min(2, g)), 'stride') * HH * sc;      // metres to a stride at gait g
const FORE = { z: 0.25, y: 0.55, a: 0.27, b: 0.225, x: 0.1, home: 0.3 }, HIND = { hz: -0.34, hy: 0.8, a: 0.33, b: 0.275, x: 0.11, home: -0.37 };
const HOOF = 0.11, PIV = [-0.34, 0.8], LOIN = [-0.2, 0.86];
const REAR_F = 50, REAR_H = 18;
const UVA = [0, 0, 0, 0], UVB = [0, 0, 0, 0];
const FE_Q = 0.16, FE_F = 10, FE_FACE = 22;

let _x0 = 0, _y0 = 0, _z0 = 0, _cy = 1, _sy = 0, _S = 1, _lean = 0, _pz = 0, _py = 0, _ch = 1, _sh = 0, _lz = 0, _ly = 0, _cp = 1, _sp = 0;      // (one horse posed at a time: its frame, kept here so nothing is made anew)
const W = (o, x, y, z) => o.set(_x0 + ((x + _lean * y) * _cy + z * _sy) * _S, _y0 + y * _S, _z0 + (-(x + _lean * y) * _sy + z * _cy) * _S);
const hz = (z, y) => _pz + (z - PIV[0]) * _ch - (y - PIV[1]) * _sh, hy = (z, y) => _py + (y - PIV[1]) * _ch + (z - PIV[0]) * _sh;
const tz = (z, y) => _lz + (z - LOIN[0]) * _cp - (y - LOIN[1]) * _sp, ty = (z, y) => _ly + (y - LOIN[1]) * _cp + (z - LOIN[0]) * _sp;

export function horse(coat, shadow = coat) {      // coat: an index into the cards' coats; shadow: the index of the shadow's coat
  const V = () => new THREE.Vector3(), J = { a: V(), b: V(), c: V(), d: V(), e: V(), s: V() }, K = {}, ft = [{}, {}, {}, {}];
  const h = {
    coat, feet: ft, pitch: 0, poll: V(), mouth: V(), withers: V(),
    pose(M, st) {      // st: { x, y (the floor), z, yaw, phi (strides gone), g (gait: 0 walk, 1 trot, 2 canter), go (0 standing .. 1 going: how high it steps), square (0..1: standing square, its feet drawn under it), rear (0..1), nod (radians, the neck lower), toss, look (-1..1, the head round to its left), ear (-1 back .. 1 pricked), tail (0 hanging .. 1 flung out), lean, sink, gather, stride (a share of the usual), carry (radians, head and neck higher), bob (a share), rest (0..1, a hind foot rested), sc, al, shadow, lock }
      const sc = st.sc || 1, S = HH * sc, al = st.al == null ? 1 : st.al, go = st.go == null ? 1 : st.go, rear = st.rear || 0, yaw = st.yaw, sy = Math.sin(yaw), cyw = Math.cos(yaw);
      const x0 = st.x, y0 = st.y, z0 = st.z, gather = st.gather || 0, lock = st.lock !== false, g = Math.max(0, Math.min(2, st.g == null ? 1 : st.g)), cant = clamp01(g - 1), sq = st.square || 0;
      _x0 = x0; _y0 = y0; _z0 = z0; _cy = cyw; _sy = sy; _S = S; _lean = st.lean || 0;
      J.s.set(cyw, 0, -sy);
      const stride = gv(g, 'stride') * (st.stride || 1), duty = gv(g, 'duty'), walk = clamp01(1 - g), spring = go * (1 - 0.65 * walk) * (1 - sq);
      const phi = st.phi, two = Math.sin(phi * 2 * TAU), trotK = 1 - cant;
      const bob = (-0.035 * Math.cos((phi - 0.16) * 2 * TAU) * trotK + 0.03 * Math.cos((phi - 0.88) * TAU) * cant) * (st.bob == null ? 1 : st.bob) * spring - (st.sink || 0);
      const rock = 6.5 * RAD * Math.cos((phi - 0.12) * TAU) * cant * spring;      // the canter's rocking: the forehand up as the hind feet take the weight, down on the leading fore
      const pitchH = rear * REAR_H * RAD + 0.012 * two * go * trotK + rock * 0.4, pitch = rear * REAR_F * RAD + 0.012 * two * go * trotK + rock;
      _ch = Math.cos(pitchH); _sh = Math.sin(pitchH); _cp = Math.cos(pitch); _sp = Math.sin(pitch);
      _pz = PIV[0] + 0.02 * rear; _py = PIV[1] + bob - 0.055 * sm(rear * 1.2); _lz = hz(LOIN[0], LOIN[1]); _ly = hy(LOIN[0], LOIN[1]);
      const air = sm((rear - 0.1) / 0.25);
      for (let i = 0; i < 4; i++) {      // the legs: near fore, off hind, off fore, near hind
        const fore = i === 0 || i === 2, side = i === 0 || i === 3 ? 1 : -1, ph = phi + goff(g, i), p = ph - Math.floor(ph), G = fore ? FORE : HIND, lift = (fore ? gv(g, 'lf') : gv(g, 'lh')) * (1 - sq);
        const travel = stride * duty, home = G.home + (fore ? 0 : 0.15 * gather); let fz, fyy, hoofA, X = side * G.x * (1 - 0.12 * air * (fore ? 1 : 0)), fx = X;
        if (p < duty) { const s = p / duty, down = Math.sin(Math.PI * s); fz = home + travel * (0.5 - s); fyy = 0.092 - 0.02 * down * go; hoofA = 55 - 12 * down * go; }
        else { const q = (p - duty) / (1 - duty), up = Math.pow(Math.sin(Math.PI * q), 0.85); fz = home + travel * (-0.5 + sm(q) * 0.92 + 0.08 * q); fyy = 0.092 + lift * up * go; hoofA = 55 + (fore ? 90 + 25 * cant : 62) * Math.sin(Math.PI * Math.min(1, q * 1.25)) * go * (1 - sq); }
        if (sq > 0) { const sz = home + (fore ? 0.01 : -0.01) * side; fz = mix(fz, sz, sq); fyy = mix(fyy, 0.092 + (i === 3 ? 0.012 * (st.rest || 0) : 0), sq); hoofA = mix(hoofA, 55 + (i === 3 ? 25 * (st.rest || 0) : 0), sq); }
        const f = ft[i];
        if (lock && p < duty && air < 0.01 && go > 0.3 && sq < 0.5) {      // a foot that is down stays where it was put down, however the body turns above it
          let fresh = !f.down;
          if (!fresh) { const u = (f.wx - x0) / S, v = (f.wz - z0) / S, lx = u * cyw - v * sy, lz = u * sy + v * cyw; if (Math.abs(lz - fz) > 0.3 || Math.abs(lx - X) > 0.22) fresh = true; else { fz = lz; fx = lx; } }
          if (fresh) { W(J.d, X, 0, fz); f.wx = J.d.x; f.wz = J.d.z; f.down = true; }
        } else f.down = false;
        let rz, ry, uz = 0, uy = 0;
        if (fore) {
          const sw = 0.085 * Math.max(-1.3, Math.min(1.3, (fz - home) / (travel * 0.5 + 1e-4))) * (1 - sq); rz = tz(G.z + sw, G.y); ry = ty(G.z + sw, G.y);
          if (air > 0) { const az = G.z + (side > 0 ? 0.2 : 0.28), ay = G.y - (side > 0 ? 0.27 : 0.19); fz = mix(fz, tz(az, ay), air); fyy = mix(fyy, ty(az, ay), air); hoofA = mix(hoofA, (side > 0 ? 156 : 170) - pitch / RAD, air); fx = mix(fx, X, air); }      // up: folded under the breast
          reach(rz, ry, fz, fyy, G.a, G.b, 1, K);
        } else {
          const th = Math.atan2(-0.245, 0.14) + 0.2 * Math.max(-1.3, Math.min(1.3, (fz - home) / (travel * 0.5 + 1e-4))) * (1 - sq) + pitchH - 0.12 * rear;
          uz = hz(G.hz, G.hy); uy = hy(G.hz, G.hy); rz = uz + Math.cos(th) * 0.282; ry = uy + Math.sin(th) * 0.282;
          reach(rz, ry, fz, fyy, G.a, G.b, -1, K);
        }
        const ha = hoofA * RAD, hz2 = K.ez + Math.cos(ha) * HOOF, hy2 = Math.max(0.004, K.ey - Math.sin(ha) * HOOF);
        W(J.a, X, ry, rz); W(J.b, mix(X, fx, 0.55), K.ky, K.kz); W(J.c, fx, K.ey, K.ez); W(J.d, fx, hy2, hz2);
        if (!fore) { W(J.e, X * 0.98, uy, uz); M.bone('haunch', J.e, J.a, J.s, -1, sc, coat, al, 0.004); }
        PW = 0.6; M.bone(fore ? 'forearm' : 'gaskin', J.a, J.b, J.s, -1, sc, coat, al, 0.002);
        PW = 0; M.bone(fore ? 'cannon' : 'hcannon', J.b, J.c, J.s, -1, sc, coat, al, 0.004);
        M.bone('hoof', J.c, J.d, J.s, -1, sc, coat, al, 0.006); PW = 1;
        f.x = J.d.x; f.z = J.d.z; f.y = J.d.y;
      }
      {      // the barrel: one card on the line of the back; when the back bends (a horse going up) two, overlapping at the loins
        const q = PARTS.trunk;
        if (rear < 0.015) { W(J.a, 0, hy(q.x0, 0.73), hz(q.x0, 0.73)); W(J.b, 0, ty(q.x1, 0.73), tz(q.x1, 0.73)); M.put(q.uv, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, coat, al, 0); }
        else {
          const w = q.x1 - q.x0, a0 = q.x0, a1 = -0.12, b0 = -0.28, b1 = q.x1;
          W(J.a, 0, hy(a0, 0.73), hz(a0, 0.73)); W(J.b, 0, hy(a1, 0.73), hz(a1, 0.73));
          UVA[0] = q.uv[0]; UVA[1] = q.uv[1]; UVA[2] = q.uv[2] * (a1 - a0) / w; UVA[3] = q.uv[3];
          M.put(UVA, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, coat, al, 0, FE_Q);
          W(J.a, 0, ty(b0, 0.73), tz(b0, 0.73)); W(J.b, 0, ty(b1, 0.73), tz(b1, 0.73));
          UVB[0] = q.uv[0] + q.uv[2] * (b0 - a0) / w; UVB[1] = q.uv[1]; UVB[2] = q.uv[2] * (b1 - b0) / w; UVB[3] = q.uv[3];
          M.put(UVB, J.a.x, J.a.y, J.a.z, q.hw * 2 * S, J.b.x, J.b.y, J.b.z, q.tr, -J.s.x, -J.s.y, -J.s.z, 0, coat, al, 0.001, FE_F);
        }
      }
      W(J.c, 0, ty(0.3, 0.72), tz(0.3, 0.72)); M.facing('chest', J.c, J.s, sc, coat, al, -0.004, 0.62, sy, cyw);
      W(J.c, 0, hy(-0.36, 0.74), hz(-0.36, 0.74)); M.facing('rump', J.c, J.s, sc, coat, al, -0.004, 0.62, -sy, -cyw);
      W(h.withers, 0, ty(0.27, 1.0), tz(0.27, 1.0));
      const nb = 0.3, nby = 0.82, carry = st.carry || 0, nod = st.nod || 0, toss = st.toss || 0;      // the neck carried high and the head small, nodding with the stride (at the canter against the rock of the body)
      const ne = pitch + (65 - 10 * sq - 20 * rear) * RAD + carry - nod - 0.045 * Math.cos((phi - 0.2) * 2 * TAU) * spring * trotK - 1.3 * rock + 0.06 * Math.sin(phi * TAU * 2 + 0.4) * go * walk + toss * 0.3;
      const n0z = tz(nb, nby), n0y = ty(nb, nby), n1z = n0z + Math.cos(ne) * 0.56, n1y = n0y + Math.sin(ne) * 0.56, look = st.look || 0;
      const he = ne - (122 + 12 * rear) * RAD - 0.4 * carry + toss * 0.55 + nod * 0.4 + 0.6 * rock, m1z = n1z + Math.cos(he) * 0.36, m1y = n1y + Math.sin(he) * 0.36;
      W(J.a, 0, n0y, n0z); W(J.b, look * 0.17, n1y, n1z - Math.abs(look) * 0.04); W(J.c, look * 0.42, m1y, m1z - Math.abs(look) * 0.15);
      M.bone('neck', J.a, J.b, J.s, -1, sc, coat, al, 0.012); M.bone('head', J.b, J.c, J.s, -1, sc, coat, al, 0.024, 4); M.bone('face', J.b, J.c, J.s, -1, sc, coat, al, 0.026, 3, FE_FACE);
      h.poll.copy(J.b); h.mouth.copy(J.c);
      const ea = ne + (22 - 50 * (1 - (st.ear == null ? 1 : st.ear)) * 0.5) * RAD;
      for (let sd = 1; sd >= -1; sd -= 2) { W(J.d, sd * 0.038 + look * 0.17, n1y + 0.01, n1z - 0.012 - Math.abs(look) * 0.04); W(J.e, sd * 0.05 + look * 0.17, n1y + 0.01 + Math.sin(ea) * 0.085, n1z - 0.012 - Math.abs(look) * 0.04 + Math.cos(ea) * 0.085); M.bone('ear', J.d, J.e, J.s, -1, sc, coat, al, 0.03); }
      const tl = st.tail || 0, ta = (14 + 66 * tl) * RAD - pitchH * 0.5 + 0.08 * Math.sin(phi * 2 * TAU + 2.2) * go + (st.swish || 0), dz0 = hz(-0.52, 0.93), dy0 = hy(-0.52, 0.93), tlen = 0.6;      // the tail, set high: hanging, or carried out behind
      W(J.a, 0, dy0, dz0); W(J.b, (st.swishX || 0) * 0.2, dy0 - Math.cos(ta) * tlen, dz0 - Math.sin(ta) * tlen); M.bone('tail', J.a, J.b, J.s, -1, sc, coat, al, -0.006);
      const shd = (st.shadow == null ? 1 : st.shadow) * al;
      if (shd > 0.01) { const l = (0.6 + 0.1 * rear) * S; M.lying('shadow', x0 + sy * (-l - 0.04 * S), y0 + 0.012, z0 + cyw * (-l - 0.04 * S), x0 + sy * (l - 0.04 * S), z0 + cyw * (l - 0.04 * S), 0.4 * S, shadow, shd * 0.8); }
      h.pitch = pitch;
    },
  };
  return h;
}
