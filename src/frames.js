// The picture frames: a catalogue of real mouldings, each swept round its picture with mitred corners, and which frame
// each work hangs in.
//
// The owner, 2026-12-08, from the photographs taken in the Art Institute (Hodler's Grand Muveran in its carved Louis XIV
// frame, Gauguin's Merahi metua no Tehamana in a deep-coved gilt one, the Caillebotte, the Seurat in white): the frames
// were stacks of flat boxes with a camouflage of noise over them, in a lemon gilt. Now:
//
//   PROFILES  a moulding is a 2D profile (the section through one side of the frame, from the picture's edge out to the
//             wall): rounds (a torus), coves, ogees, beads, flats and the fillets between, each band of it with its own
//             finish and its own carving or none. It is swept round the picture, the four sides meeting on mitres. Some
//             frames have more than the sweep: the Louis XIV and XV frames carved cartouches at the corners and the
//             middles that break the outline, a gothic frame its pinnacles, a tabernacle its pilasters, entablature and
//             base.
//   FINISHES  bright gilt, aged (rubbed) gilt, silver gilt, ebony, walnut, oak, painted white, black or a colour; and the
//             linen of a liner or a slip. Every vertex carries its finish explicitly (a number into FIN), never guessed
//             from its colour: gilt is gilt because it says so.
//   CARVING   only where a band says so (a run of beads, egg and dart, a scroll of leaves, ripples, reeds, punchwork...),
//             with plain burnished bands between. It is worked out in the shader from where on the band the point is (along
//             the side, across the band), as a height: the normal is bent by its slope and the hollows darken, the high
//             points catch the light. Fades to its average where it would be finer than a pixel.
//   LIGHT     the galleries light their frames by glow (the room's wake); here that glow is shaded as the picture lamp
//             over the frame would light it: from above and a little in front, the tops of the mouldings bright, the
//             undersides and the coves in shadow (each point's hollowness is worked out from the profile, once), and on
//             gilt a highlight that moves as you go past. Old gilt is warm and dark, with the red-brown bole showing in
//             the hollows and rubbed through on the high points.
//
// WHICH FRAME: data/frames.json, work id -> { profile, finish, width[, liner] }, chosen by looking at each painting (see
// tools/dev/frames.html for the catalogue). A work not in it gets one by when and where it was made (ruleFrame), so
// nothing is dealt at random at run time.
//
// HOW WIDE: from the picture's size (a small picture's frame is a good fifth of its width each side, a big one's much
// less), the profile's own proportion and the table's width; but never further than the hang left room for: the hang
// spaced the pictures for `frame` (plan.js frameFor), and a frame may reach a few centimetres past that only where its
// neighbours, its label and the floor allow (museum.js: the `room` given to frameSize). frameSize's reach is how far the
// frame (cartouches and all) stands out from the canvas: museum.js places the label from it, src/framecrystals.js grows
// from under it. Nothing is ever inside the canvas's edge, and nothing stands in front of it.

import * as THREE from 'three';
import { LOWMEM } from './budget.js';

// ------------------------------------------------------------------------------------------------------ finishes --
// The colours (linear) and the kind of surface: 0 paint, 1 bright gilt, 2 aged gilt, 3 silver gilt, 4 wood, 5 ebony,
// 6 linen. The index is what each vertex carries.
const FIN = [
  ['gilt', [0.36, 0.215, 0.064], 1],
  ['aged', [0.25, 0.15, 0.046], 2],
  ['silver', [0.46, 0.46, 0.43], 3],
  ['ebony', [0.02, 0.018, 0.016], 5],
  ['walnut', [0.13, 0.068, 0.034], 4],
  ['oak', [0.27, 0.165, 0.075], 4],
  ['white', [0.80, 0.78, 0.72], 0],
  ['black', [0.026, 0.025, 0.024], 0],
  ['colour', [0.2, 0.23, 0.2], 0],
  ['linen', [0.66, 0.62, 0.52], 6],
  ['bole', [0.26, 0.07, 0.035], 0],
  ['brass', [0.5, 0.38, 0.15], 1],
  ['mat', [0.78, 0.76, 0.69], 0],
  ['gap', [0.012, 0.011, 0.01], 0],
];
const FI = Object.fromEntries(FIN.map((f, i) => [f[0], i]));
export const FINISHES = ['gilt', 'aged', 'silver', 'ebony', 'walnut', 'oak', 'white', 'black', 'colour'];
const GILT = new Set(['gilt', 'aged', 'silver']);

// What each role in a profile is made of, given the frame's finish: the main body; the mouldings of a two-tone frame (gilt
// edges on a black or a wooden cassetta); its frieze; a liner or slip; the bole of a gothic frame's hollow.
function roleFinish(role, finish) {
  if (role === 'liner') return finish === 'white' ? 'linen' : 'linen';
  if (role === 'bole') return GILT.has(finish) ? 'bole' : finish;
  if (role === 'mould') return GILT.has(finish) || finish === 'ebony' || finish === 'oak' || finish === 'white' ? finish : 'gilt';
  if (role === 'mat' || role === 'gap' || role === 'brass') return role;
  return finish;
}

// Carving: the patterns the shader knows (frH below). 0 is plain.
const CARVE = { none: 0, scroll: 1, beads: 2, beadreel: 3, egg: 4, ripple: 5, reed: 6, vine: 7, leaf: 8, shell: 9, punch: 10, rope: 11, sanded: 12, gadroon: 13, flute: 15, guilloche: 16, cartouche: 17 };

// ------------------------------------------------------------------------------------------------------ profiles --
// A profile: from the sight edge (r = 0, at the canvas's edge) out to the frame's outer edge (r = 1), z its height in
// front of the canvas, both in units of the frame's width (z of its depth: see depthOf). The ops move from where the last
// left off: L straight, R round (convex), C cove (concave), S ogee; [dr, dz], b how far it bows (of its chord), with the
// role of the band and its carving. A lip runs up from the canvas to where the first starts (lip), and the last drops to
// the wall. `k`: its width, for a picture of a given size, against the others; `reach`: how far it stands out from the
// canvas, all of it, in widths; `bosses`: the carved pieces set over it.
const L = (dr, dz, o = {}) => ({ k: 'L', d: [dr, dz], ...o }), R = (dr, dz, b = 0.28, o = {}) => ({ k: 'R', d: [dr, dz], b, ...o }),
  C = (dr, dz, b = 0.28, o = {}) => ({ k: 'C', d: [dr, dz], b, ...o }), S = (dr, dz, b = 0.18, o = {}) => ({ k: 'S', d: [dr, dz], b, ...o });

export const PROFILES = {
  // Carved Louis XIV, as Hodler's Grand Muveran: a run of beads at the sight, a hollow, a carved ribbon, then the broad
  // carved band of scrolling foliage rising to the outer bead; shaped cartouches at the corners and the middles of the
  // sides break the outline.
  louis14: { name: 'Louis XIV, carved', k: 1.2, reach: 1.12, lip: 0.1, finish: 'aged', ops: [
    R(0.06, 0.06, 0.3, { carve: 'beads' }), C(0.1, -0.03, 0.3), R(0.08, 0.05, 0.3, { carve: 'guilloche' }), L(0.025, -0.012),
    R(0.58, 0.16, 0.16, { carve: 'scroll' }), R(0.09, -0.05, 0.35, { carve: 'rope' }), L(0.04, -0.05)],
    bosses: [{ at: 'corner', r: 0.64, size: 0.5, h: 0.05, shape: 'cartouche', carve: 'scroll', planar: true }, { at: 'centre', r: 0.66, size: 0.4, h: 0.04, shape: 'cartouche', carve: 'scroll', planar: true, long: 1.6, out: 0.95 }] },
  // Swept Louis XV: leaf tips at the sight, a deep sanded hollow, a plain burnished torus; shells at the corners and middles.
  louis15: { name: 'Louis XV, swept', k: 1.1, reach: 1.1, lip: 0.08, finish: 'gilt', ops: [
    R(0.06, 0.05, 0.3, { carve: 'leaf' }), C(0.3, 0.1, 0.3, { carve: 'sanded' }), L(0.02, 0.02), S(0.34, 0.08, -0.14), R(0.14, -0.02, 0.3, { carve: 'beads' }),
    R(0.08, -0.04, 0.35), L(0.04, -0.06)],
    bosses: [{ at: 'corner', r: 0.5, size: 0.6, h: 0.04, shape: 'shell', carve: 'shell', long: 0.95, out: 1.2 }, { at: 'centre', r: 0.52, size: 0.44, h: 0.035, shape: 'shell', carve: 'shell', long: 1.3, out: 1.05 }] },
  // The Barbizon / salon frame, as the Gauguin's: a flat at the sight, a rope bead, a deep plain cove sweeping up to a
  // rounded outer edge whose top carries a band of low carving.
  barbizon: { name: 'Barbizon cove', k: 1.25, reach: 1, lip: 0.06, finish: 'aged', ops: [
    L(0.06, 0.012), R(0.07, 0.06, 0.32, { carve: 'rope' }), C(0.48, 0.3, 0.22), L(0.02, 0.015), R(0.26, 0.03, 0.22, { carve: 'vine' }),
    R(0.1, -0.2, 0.4), L(0.01, -0.04)] },
  // The Italian cassetta: a flat frieze sunk between a raised inner and outer moulding.
  cassetta: { name: 'Italian cassetta', k: 1, reach: 1, lip: 0.12, finish: 'black', ops: [
    R(0.05, 0.06, 0.3, { role: 'mould', carve: 'beads' }), L(0.025, -0.02, { role: 'mould' }), C(0.07, -0.09, 0.25, { role: 'mould' }),
    L(0.6, 0, { role: 'frieze', carve: 'punch' }), C(0.07, 0.09, 0.25, { role: 'mould' }), R(0.09, 0.07, 0.3, { role: 'mould', carve: 'egg' }), R(0.07, -0.08, 0.35, { role: 'mould' }), L(0.02, -0.06, { role: 'mould' })] },
  // The Dutch ebony frame: ripple mouldings and plain polished bands, ogee and cove.
  ripple: { name: 'Dutch ebony ripple', k: 0.95, reach: 1, lip: 0.1, finish: 'ebony', ops: [
    R(0.05, 0.05, 0.3, { carve: 'ripple' }), L(0.03, 0), C(0.14, -0.05, 0.25, { carve: 'ripple' }), R(0.1, 0.09, 0.3), S(0.3, 0.14, 0.16, { carve: 'ripple' }),
    L(0.04, 0.0), R(0.16, 0.02, 0.25, { carve: 'ripple' }), R(0.1, -0.1, 0.35), L(0.02, -0.05)] },
  // The tabernacle: an altarpiece's little building. Its inner moulding all round, then (tabernacle(), below) fluted
  // pilasters either side, an entablature over and a base under.
  tabernacle: { name: 'Tabernacle', k: 0.85, reach: 1.05, lip: 0.08, finish: 'gilt', ops: [
    R(0.05, 0.05, 0.3, { carve: 'beads' }), C(0.12, 0.04, 0.25, { role: 'bole' }), R(0.12, 0.08, 0.3, { carve: 'egg' }), L(0.04, -0.02), L(0.01, -0.13)], inner: 0.36 },
  // A gothic frame: a cavetto showing its red bole, a flat of punchwork, a twisted colonnette and pinnacles.
  gothic: { name: 'Gothic', k: 0.95, reach: 1.08, lip: 0.06, finish: 'aged', ops: [
    C(0.1, 0.07, 0.3, { role: 'bole' }), R(0.05, 0.04, 0.3, { carve: 'rope' }), L(0.42, 0.015, { carve: 'punch' }), R(0.2, 0.12, 0.45, { carve: 'rope' }),
    L(0.12, 0.0), R(0.07, -0.08, 0.35), L(0.01, -0.06)],
    bosses: [{ at: 'corner', r: 0.82, size: 0.3, h: 0.3, shape: 'finial', carve: 'none' }] },
  // Neoclassical: bead and reel at the sight, a cavetto, a plain frieze, egg and dart on the ovolo, leaf tips outside.
  neoclassical: { name: 'Neoclassical', k: 0.95, reach: 1, lip: 0.08, finish: 'gilt', ops: [
    R(0.06, 0.04, 0.3, { carve: 'beadreel' }), L(0.03, 0.02), C(0.16, 0.06, 0.25), L(0.18, 0.015), R(0.2, 0.1, 0.3, { carve: 'egg' }), L(0.03, 0),
    C(0.14, 0.06, 0.25, { carve: 'leaf' }), R(0.07, -0.07, 0.35), L(0.01, -0.05)] },
  // Whistler's reeded frame: a broad flat of reeds, gilt, nothing else.
  whistler: { name: 'Whistler reeded', k: 0.85, reach: 1, lip: 0.05, finish: 'gilt', ops: [
    R(0.04, 0.04, 0.3, { carve: 'beads' }), L(0.03, 0), L(0.72, 0.05, { carve: 'reed' }), R(0.09, 0.05, 0.3, { carve: 'reed' }), R(0.07, -0.08, 0.35), L(0.01, -0.04)] },
  // The flat Arts and Crafts frame in oak: a chamfer in, a broad plain flat, a chamfer out.
  arts: { name: 'Arts and Crafts flat', k: 0.85, reach: 1, lip: 0.05, finish: 'oak', ops: [
    L(0.07, 0.09), L(0.82, 0.03), L(0.07, -0.08), L(0.01, -0.02)] },
  // The Impressionists' painted white frame (Seurat's): a little linen at the sight, a broad white flat, a rounded edge.
  white: { name: 'Impressionist white', k: 0.68, reach: 1, lip: 0.08, finish: 'white', ops: [
    L(0.08, 0.012, { role: 'liner' }), L(0.01, -0.02), L(0.74, 0.05), R(0.11, 0.0, 0.3), L(0.06, -0.06)] },
  // The modern strip, the canvas floating in it: a shadow gap round the canvas, a thin strip outside it.
  strip: { name: 'Modern strip', k: 1, reach: 1, lip: -0.55, finish: 'black', strip: true, ops: [
    L(0.38, 0, { role: 'gap' }), L(0, 1.25), L(0.62, 0), L(0, -0.3)] },
  // The American Hudson River School gilt frame: beads, a sanded slope, a deep cove, a carved ogee and a rounded edge.
  hudson: { name: 'Hudson River gilt', k: 1.2, reach: 1, lip: 0.07, finish: 'gilt', liner: false, ops: [
    R(0.04, 0.04, 0.3, { carve: 'beads' }), L(0.12, 0.06, { carve: 'sanded' }), R(0.05, 0.04, 0.3, { carve: 'leaf' }), C(0.32, 0.22, 0.22), S(0.22, 0.08, 0.15, { carve: 'leaf' }),
    R(0.13, -0.02, 0.3), R(0.1, -0.1, 0.35, { carve: 'beads' }), L(0.02, -0.06)] },
  // Works on paper: a mat with its bevelled window, and a thin moulding outside it.
  print: { name: 'Mat and moulding', k: 1, reach: 1, lip: 0.02, finish: 'black', mat: true, ops: [
    L(0.03, 0.05, { role: 'mat' }), L(0.66, 0.0, { role: 'mat' }), L(0.0, 0.3), R(0.2, 0.06, 0.3), R(0.1, -0.12, 0.35), L(0.01, -0.1)] },
  // The miniature rooms: a dark box with a brass edge.
  box: { name: 'Miniature box', k: 1, reach: 1, lip: 0.1, finish: 'ebony', ops: [
    L(0.25, 0.08, { role: 'brass' }), L(0.0, 0.05), L(0.74, 0.0), L(0.01, -0.05)] },
};
export const CATALOGUE = Object.keys(PROFILES).filter(k => k !== 'box');

// --------------------------------------------------------------------------------------------- which frame, how wide --
let TABLE = null;
/** data/frames.json, loaded once at the start (before the building goes up). Without it every work gets ruleFrame's. */
export async function loadFrames() {
  if (TABLE) return TABLE;
  try { const r = await fetch(new URL('../data/frames.json', import.meta.url)); TABLE = r.ok ? (await r.json()).works || {} : {}; } catch { TABLE = {}; }
  return TABLE;
}
export function setFrameTable(t) { TABLE = t || {}; }

const yearOf = work => +(/(\d{4})/.exec(work.d || '') || [])[1] || 1800;
const hashOf = n => { let h = (n | 0) * 2654435761; h ^= h >>> 15; return (h >>> 0) % 997; };

// By when and where: for a work data/frames.json does not name.
export function ruleFrame(work) {
  const y = yearOf(work), h = hashOf(work.id), a = work.a || '', s = work.s || '', k = work.k || 'Painting';
  const pick = list => list[h % list.length];
  if (/Print|Drawing|Photograph/.test(k)) return { profile: 'print', finish: y < 1800 ? pick(['gilt', 'walnut', 'black']) : y < 1900 ? pick(['gilt', 'oak', 'black']) : pick(['black', 'oak', 'white']), width: 1 };
  if (/Textile/.test(k)) return { profile: 'strip', finish: pick(['oak', 'black', 'walnut']), width: 1 };
  if (/pointill/i.test(s) || /Seurat|Signac/.test(a)) return { profile: 'white', finish: 'white', width: 1 };
  if (y < 1400) return { profile: 'gothic', finish: 'aged', width: 1 };
  if (y < 1520) return { profile: pick(['tabernacle', 'gothic', 'cassetta']), finish: pick(['aged', 'gilt']), width: 1 };
  if (y < 1600) return { profile: pick(['cassetta', 'louis14']), finish: pick(['black', 'aged', 'walnut']), width: 1 };
  if (y < 1700) return /Dutch|Flemish|Netherland|Rijn|Hals|Steen|Ruisdael|Hobbema|Claesz|Heda|Witte|Hoogstraten|Ostade|Netscher|Borch|Ochtervelt|Codde|Potter|Honthorst/.test(a + s)
    ? { profile: 'ripple', finish: 'ebony', width: 1 } : { profile: pick(['louis14', 'louis14', 'cassetta']), finish: pick(['aged', 'gilt', 'aged']), width: 1 };
  if (y < 1785) return { profile: pick(['louis15', 'louis15', 'louis14']), finish: pick(['gilt', 'aged']), width: 1 };
  if (y < 1840) return { profile: pick(['neoclassical', 'neoclassical', 'louis14']), finish: pick(['gilt', 'aged']), width: 1 };
  if (y < 1875) return { profile: /American|Hudson|Church|Cole|Bierstadt|Kensett|Durand|Heade|Inness/.test(a + s) ? 'hudson' : pick(['barbizon', 'hudson', 'louis14']), finish: pick(['gilt', 'aged']), width: 1 };
  if (y < 1910) return { profile: pick(['barbizon', 'louis14', 'louis15', 'whistler', 'barbizon']), finish: pick(['gilt', 'aged', 'aged']), width: 1 };
  if (y < 1945) return { profile: pick(['arts', 'whistler', 'strip', 'barbizon']), finish: pick(['oak', 'gilt', 'black', 'walnut']), width: 1 };
  return { profile: 'strip', finish: pick(['black', 'white', 'oak']), width: 1 };
}

/** The frame a work hangs in: { profile, finish, width, liner }. */
export function frameFor(work, mini) {
  if (mini) return { profile: 'box', finish: 'ebony', width: 1, liner: false };
  const t = TABLE && TABLE[work.id], r = t && PROFILES[t.profile] ? t : ruleFrame(work);
  const P = PROFILES[r.profile];
  return { profile: r.profile, finish: FINISHES.includes(r.finish) ? r.finish : P.finish, width: Math.min(1.5, Math.max(0.6, +r.width || 1)), liner: !!r.liner };
}

// How deep a frame of width W is (the z of a profile is in these): a narrow frame as deep as it is wide, a broad one less.
const depthOf = W => W * Math.min(1, Math.sqrt(0.1 / Math.max(W, 1e-3)));
const LINER = 0.16;          // of the width, a liner's

/** A frame's width (W, m) and how far it stands out from the canvas, all of it (reach, m), for a picture w x h, given
 *  how far the hang lets it reach (room, m). */
export function frameSize(spec, w, h, room = Infinity) {
  const P = PROFILES[spec.profile], area = Math.sqrt(w * h);
  let W = spec.profile === 'strip' ? (0.03 + 0.008 * area) * spec.width
    : spec.profile === 'box' ? room
    : (0.05 + 0.065 * area) * P.k * spec.width * (spec.liner ? 1.12 : 1);
  W = Math.max(spec.profile === 'strip' ? 0.022 : 0.035, Math.min(W, room / P.reach));
  return { W, reach: W * P.reach };
}

// How far each hung work's frame reaches out from its canvas, all of it (museum.js sets it as it hangs them): for what is
// placed round a frame (src/framecrystals.js). A work not hung, or not yet: f, the room the hang left it.
const REACHES = new Map();
export function setReach(work, reach) { REACHES.set(work.id, reach); }
export function frameReach(work, f) { const r = work && REACHES.get(work.id); return r != null ? r : f; }

// ------------------------------------------------------------------------------------------------------ geometry --
// The builder: positions, normals, and two vec4s a vertex: frA (along the side m, across the band 0..1, the band's width
// m, the carving), frB (finish index + hollowness * 0.9, the wall's normal x and z, how far below the picture lamp it is).
export class FrameGeo {
  constructor() { this.p = []; this.n = []; this.a = []; this.b = []; this.idx = []; }
  get count() { return this.p.length / 3; }
  get empty() { return this.idx.length === 0; }
  v(p, n, a, b) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.a.push(a[0], a[1], a[2], a[3]); this.b.push(b[0], b[1], b[2], b[3]); return this.count - 1; }
  // a quad of vertices i..l (in order round it), wound to face n
  quad(i, j, k, l, n) {
    const P = this.p, ax = P[3 * j] - P[3 * i], ay = P[3 * j + 1] - P[3 * i + 1], az = P[3 * j + 2] - P[3 * i + 2], bx = P[3 * l] - P[3 * i], by = P[3 * l + 1] - P[3 * i + 1], bz = P[3 * l + 2] - P[3 * i + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    if (cx * n[0] + cy * n[1] + cz * n[2] >= 0) this.idx.push(i, j, k, i, k, l); else this.idx.push(i, l, k, i, k, j);
  }
  tri(i, j, k, n) {
    const P = this.p, ax = P[3 * j] - P[3 * i], ay = P[3 * j + 1] - P[3 * i + 1], az = P[3 * j + 2] - P[3 * i + 2], bx = P[3 * k] - P[3 * i], by = P[3 * k + 1] - P[3 * i + 1], bz = P[3 * k + 2] - P[3 * i + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    if (cx * n[0] + cy * n[1] + cz * n[2] >= 0) this.idx.push(i, j, k); else this.idx.push(i, k, j);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('frA', new THREE.Float32BufferAttribute(this.a, 4));
    g.setAttribute('frB', new THREE.Float32BufferAttribute(this.b, 4));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    return g;
  }
  mesh(mat) { const m = new THREE.Mesh(this.build(), mat); m.matrixAutoUpdate = false; this.p = []; this.n = []; this.a = []; this.b = []; this.idx = []; return m; }
}

// A profile laid out in metres for a frame of width W: strips of points { r, z (from the wall), nr, nz, t, hollow }, each
// strip a band with one finish and one carving (and a hard edge between bands). Kept, by profile, width and liner.
const LAID = new Map();
const RES = LOWMEM ? 0.6 : 1;          // how finely the curves are cut (a phone: fewer)
const CANVAS = 0.04;                   // the canvas's face, in front of the wall
function layOut(name, W, liner) {
  const key = name + '|' + Math.round(W * 400) + '|' + (liner ? 1 : 0);
  if (LAID.has(key)) return LAID.get(key);
  const P = PROFILES[name], Wd = depthOf(W);
  const sumR = P.ops.reduce((s, o) => s + o.d[0], 0), r0 = liner ? LINER : 0, kr = ((P.inner || 1) - r0) / sumR;
  const strips = [];
  let cr = r0, cz = P.lip;
  const Z = z => CANVAS + z * Wd;
  if (liner) {      // a linen liner: sloping up from the canvas, and a little step to the frame
    strips.push({ role: 'liner', carve: 0, pts: [[0, Z(0.0)], [0, Z(0.03)]].map(([r, z]) => ({ r, z })) });
    strips.push({ role: 'liner', carve: 0, pts: [[0, Z(0.03)], [LINER * W, Z(0.06)]].map(([r, z]) => ({ r, z })) });
    cz = Math.max(P.lip, 0.06) + 0.04;
    strips.push({ role: P.ops[0].role || 'main', carve: 0, pts: [{ r: LINER * W, z: Z(0.06) }, { r: LINER * W, z: Z(cz) }] });
  } else {
    // the lip, from the canvas's face (or the bottom of a floater's gap) up to where the moulding starts
    const z0 = P.strip ? Z(P.lip) : Z(0) + 0.002;
    if (Math.abs(Z(cz) - z0) > 0.001) strips.push({ role: P.ops[0].role || 'main', carve: 0, pts: [{ r: 0, z: z0 }, { r: 0, z: Z(cz) }] });
  }
  for (const o of P.ops) {
    const dr = o.d[0] * kr, dz = o.d[1], n = o.k === 'L' ? 1 : Math.max(2, Math.round((o.k === 'S' ? 7 : 5) * RES * Math.min(1.6, Math.max(0.6, Math.hypot(dr * W, dz * Wd) / 0.025))));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n; let br = cr + dr * u, bz = cz + dz * u;
      const ch = Math.hypot(dr * W, dz * Wd) || 1e-6, nr = -dz * Wd / ch, nzz = dr * W / ch;      // the chord's left normal (metres)
      let off = 0;
      if (o.k === 'R') off = o.b * ch * 4 * u * (1 - u);
      else if (o.k === 'C') off = -o.b * ch * 4 * u * (1 - u);
      else if (o.k === 'S') off = o.b * ch * Math.sin(2 * Math.PI * u) * 0.5;
      pts.push({ r: br * W + nr * off, z: Z(bz) + nzz * off });
    }
    strips.push({ role: o.role || 'main', carve: CARVE[o.carve || 'none'] || 0, pts });
    cr += dr; cz += dz;
  }
  // and down to the wall
  const last = strips[strips.length - 1].pts.at(-1);
  if (last.z > 0.0005) strips.push({ role: P.ops.at(-1).role || 'main', carve: 0, pts: [{ r: last.r, z: last.z }, { r: last.r, z: 0 }] });
  // normals (from the neighbours within a strip) and where each band's point is across it
  for (const st of strips) {
    const p = st.pts; let len = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], tr = b.r - a.r, tz = b.z - a.z, l = Math.hypot(tr, tz) || 1;
      p[i].nr = -tz / l; p[i].nz = tr / l;
      if (i) len += Math.hypot(p[i].r - p[i - 1].r, p[i].z - p[i - 1].z);
      p[i].s = len;
    }
    st.bw = Math.max(len, 1e-4);
    for (const q of p) q.t = q.s / st.bw;
  }
  // How hollow each point is: rays round its normal, in the plane of the profile, stopped by the profile itself, the canvas
  // (inside the sight edge) and the wall.
  const segs = [];
  for (const st of strips) for (let i = 1; i < st.pts.length; i++) segs.push([st.pts[i - 1], st.pts[i]]);
  segs.push([{ r: -1, z: CANVAS }, { r: 0, z: CANVAS }], [{ r: last.r, z: 0 }, { r: last.r + 1, z: 0 }]);
  const reachRay = 0.45 * W;
  for (const st of strips) for (const q of st.pts) {
    let hit = 0, tot = 0;
    for (let k = -4; k <= 4; k++) {
      const ang = k * 0.34, c = Math.cos(ang), s = Math.sin(ang), dx = q.nr * c - q.nz * s, dz = q.nr * s + q.nz * c, w = Math.cos(ang);
      const ox = q.r + q.nr * 1e-4, oz = q.z + q.nz * 1e-4;
      let near = Infinity;
      for (const [A, B] of segs) {
        const ex = B.r - A.r, ez = B.z - A.z, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-12) continue;
        const tt = ((A.r - ox) * ez - (A.z - oz) * ex) / den, uu = ((A.r - ox) * dz - (A.z - oz) * dx) / den;
        if (tt > 1e-5 && uu >= 0 && uu <= 1 && tt < near) near = tt;
      }
      tot += w; if (near < reachRay) hit += w * (1 - near / reachRay);
    }
    q.hollow = Math.min(1, hit / tot * 1.6);
  }
  // the top surface's height at r, for what is set over it
  const top = []; for (const st of strips) for (const q of st.pts) top.push([q.r, q.z]);
  const lay = { strips, W, Wd, top, outer: last.r };
  LAID.set(key, lay);
  return lay;
}
const heightAt = (lay, r) => { let best = 0; for (const [qr, qz] of lay.top) if (Math.abs(qr - r) < lay.W * 0.06) best = Math.max(best, qz); return best || CANVAS; };

/**
 * Build a picture's frame into G (a FrameGeo). p: the placement (x, y, z, nx, nz, w, h); spec: frameFor's; W: its width
 * (frameSize's); lampY: the height of its picture lamp, or of where the light comes from.
 */
export function buildFrame(G, p, spec, W, lampY) {
  const P = PROFILES[spec.profile], hw = p.w / 2, hh = p.h / 2;
  const at = [p.x - p.nx * CANVAS, p.y, p.z - p.nz * CANVAS], wn = [p.nx, 0, p.nz], ux = p.nz !== 0 ? 1 : 0, uz = p.nz !== 0 ? 0 : 1;
  const ly = lampY != null ? lampY : p.y + hh + W + 0.17;
  const world = (u, v, d) => [at[0] + ux * u + wn[0] * d, at[1] + v, at[2] + uz * u + wn[2] * d];
  const dir = (ou, ov, d) => { const x = ux * ou + wn[0] * d, y = ov, z = uz * ou + wn[2] * d, l = Math.hypot(x, y, z); return l > 1e-9 ? [x / l, y / l, z / l] : [wn[0], 0, wn[2]]; };
  const fin = role => FI[roleFinish(role === 'main' ? 'main' : role, spec.finish)];
  const lay = layOut(spec.profile, W, spec.liner);
  const B = (fi, hollow, y) => [fi + Math.min(0.99, hollow) * 0.9, p.nx, p.nz, ly - y];
  // the sweep: each band, each side, from mitre to mitre
  const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const st of lay.strips) {
    const fi = fin(st.role);
    for (const [ou, ov] of SIDES) {
      const ids = [];
      for (const q of st.pts) {
        const ex = hw + q.r, ey = hh + q.r;
        // the two ends of this side at this offset (corners of the rectangle at q.r)
        const ends = ov !== 0 ? [[-ex, ov * ey], [ex, ov * ey]] : [[ou * ex, -ey], [ou * ex, ey]];
        const n = dir(ou * q.nr, ov * q.nr, q.nz);
        for (const [u, v] of ends) {
          const s = ov !== 0 ? u : v;
          ids.push(G.v(world(u, v, q.z), n, [s, q.t, st.bw, st.carve], B(fi, q.hollow, at[1] + v)));
        }
      }
      for (let i = 0; i + 1 < st.pts.length; i++) {
        const a = ids[2 * i], b = ids[2 * i + 1], c = ids[2 * i + 3], d = ids[2 * i + 2];
        const q = st.pts[i], q2 = st.pts[i + 1], nr = (q.nr + q2.nr) / 2, nz = (q.nz + q2.nz) / 2;
        G.quad(a, b, c, d, dir(ou * nr, ov * nr, nz));
      }
    }
  }
  if (P.bosses) for (const bo of P.bosses) bosses(G, lay, bo, hw, hh, W, world, dir, fin('main'), B, at[1]);
  if (spec.profile === 'tabernacle') tabernacle(G, lay, hw, hh, W, world, fin('main'), fin('bole'), B, at[1], p);
}

// Carved pieces set over the moulding: a lobed outline, domed, its rim sloping down to the frame (or past its edge, to
// near the wall). At the corners (on the diagonal) or the middle of each side.
function bosses(G, lay, bo, hw, hh, W, world, dir, fi, B, y0) {
  const N = LOWMEM ? 10 : 16, rings = LOWMEM ? [[1, 'base'], [0.86, 0.45], [0.45, 0.9]] : [[1, 'base'], [0.93, 0.3], [0.7, 0.72], [0.36, 0.93]], size = bo.size * W, h = bo.h * depthOf(W);
  const places = [];
  if (bo.at === 'corner') for (const [su, sv] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) places.push({ u: su * (hw + bo.r * W), v: sv * (hh + bo.r * W), a: [su, sv], corner: true });
  else for (const [su, sv] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) places.push({ u: su * (hw + bo.r * W), v: sv * (hh + bo.r * W), a: [su, sv], corner: false });
  for (const pl of places) {
    if (bo.shape === 'finial' && pl.a[1] < 0) continue;      // pinnacles on the top corners only
    // local axes: `out` away from the picture, `along` across it
    let ox = pl.a[0], oy = pl.a[1]; const l = Math.hypot(ox, oy); ox /= l; oy /= l;
    const ax = -oy, ay = ox, eA = (bo.long || 1) * size, eO = size * (bo.out || (pl.corner ? 1 : 0.62));
    let topZ = 0; for (let k = -2; k <= 2; k++) topZ = Math.max(topZ, heightAt(lay, (bo.r + k * 0.12) * W)); topZ -= 0.003;
    const grid = [];
    for (let k = 0; k < rings.length; k++) {
      const [sg, hz] = rings[k], row = [];
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
        let rho = 1;
        if (bo.shape === 'cartouche') rho = 0.92 + 0.1 * Math.cos(5 * th) + 0.05 * Math.cos(9 * th + 0.4) + (s > 0 ? 0.14 * s : -0.08 * s);
        else if (bo.shape === 'shell') rho = 0.62 + 0.45 * Math.max(0, s) + 0.1 * Math.abs(Math.cos(6 * th)) * Math.max(0, s) + 0.12 * Math.abs(c);
        else if (bo.shape === 'finial') rho = 1 / Math.max(Math.abs(c), Math.abs(s)) * 0.8;
        const du = (ax * c * eA + ox * s * eO) * rho * sg, dv = (ay * c * eA + oy * s * eO) * rho * sg;
        const z = hz === 'base' ? Math.max(0.004, topZ * 0.55) : topZ + h * hz;
        row.push({ u: pl.u + du, v: pl.v + dv, z, th });
      }
      grid.push(row);
    }
    const apex = { u: pl.u, v: pl.v, z: topZ + h };
    // normals: from the faces round each point
    const pos = (q) => [q.u, q.v, q.z];
    const nrm = (k, i) => {
      const q = grid[k][i], A = grid[k][(i + 1) % N], Bq = grid[k][(i + N - 1) % N], up = k + 1 < grid.length ? grid[k + 1][i] : apex, dn = k > 0 ? grid[k - 1][i] : { u: q.u + (q.u - up.u), v: q.v + (q.v - up.v), z: q.z - (up.z - q.z) };
      const t1 = [A.u - Bq.u, A.v - Bq.v, A.z - Bq.z], t2 = [up.u - dn.u, up.v - dn.v, up.z - dn.z];
      let n = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]];
      if (n[2] < 0) n = n.map(x => -x);
      return n;
    };
    const idx = grid.map((row, k) => row.map((q, i) => { const n = nrm(k, i); const s = bo.planar ? (q.u - pl.u) * ax + (q.v - pl.v) * ay : q.th * size, t = bo.planar ? 0.5 + 0.5 * ((q.u - pl.u) * ox + (q.v - pl.v) * oy) / (eO * 1.15) : k / rings.length; return G.v(world(...pos(q)), dir(n[0], n[1], n[2]), [s, t, size, CARVE[bo.carve] || 0], B(fi, k === 0 ? 0.5 : 0.1 * (1 - k / rings.length), y0 + q.v)); }));
    const ai = G.v(world(apex.u, apex.v, apex.z), dir(0, 0, 1), [0, bo.planar ? 0.5 : 1, size, CARVE[bo.carve] || 0], B(fi, 0, y0 + apex.v));
    for (let k = 0; k + 1 < grid.length; k++) for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, n = nrm(k, i);
      G.quad(idx[k][i], idx[k][j], idx[k + 1][j], idx[k + 1][i], dir(n[0], n[1], n[2]));
    }
    const kk = grid.length - 1;
    for (let i = 0; i < N; i++) G.tri(idx[kk][i], idx[kk][(i + 1) % N], ai, dir(0, 0, 1));
  }
}

// The tabernacle's architecture round its inner moulding (which reaches P.inner of the width): fluted pilasters either
// side, an entablature (frieze and cornice) over, a base (a moulding and a predella) under. Each a bar: a profile across
// it, swept straight along it, its ends closed.
function tabernacle(G, lay, hw, hh, W, world, fi, fb, B, y0) {
  const Wd = depthOf(W), Z = z => CANVAS + z * Wd, i0 = lay.outer;
  // bar(alongU, a0, a1, prof): prof is [[b, z], ...] across it (b in metres from the picture's centre line, rising order)
  const bar = (alongU, a0, a1, prof, carve) => {
    const pts = prof.map(([b, z]) => ({ b, z: Z(z) }));
    let len = 0; pts.forEach((q, i) => { if (i) len += Math.hypot(q.b - pts[i - 1].b, q.z - pts[i - 1].z); q.s = len; });
    for (let i = 0; i + 1 < pts.length; i++) {
      const q = pts[i], q2 = pts[i + 1], tb = q2.b - q.b, tz = q2.z - q.z, l = Math.hypot(tb, tz) || 1, nb = -tz / l, nz = tb / l;
      const P = (a, b, z) => (alongU ? world(a, b, z) : world(b, a, z)), N = alongU ? dirW(0, nb, nz) : dirW(nb, 0, nz);
      const flat = Math.abs(nb) < 0.2 && carve, cv = flat ? CARVE[carve] : 0, bw = Math.abs(tb) || 0.01;
      const vs = [[a0, q], [a1, q], [a1, q2], [a0, q2]].map(([a, qq]) => G.v(P(a, qq.b, qq.z), N, [a, flat ? (qq.b - q.b) / (tb || 1) : 0, bw, cv], B(fi, 0.1, y0 + (alongU ? qq.b : a))));
      G.quad(vs[0], vs[1], vs[2], vs[3], N);
    }
    for (const [a, sg] of [[a0, -1], [a1, 1]]) {      // the ends
      const N = alongU ? dirW(sg, 0, 0) : dirW(0, sg, 0), P = (b, z) => (alongU ? world(a, b, z) : world(b, a, z));
      for (let i = 0; i + 1 < pts.length; i++) {
        const q = pts[i], q2 = pts[i + 1];
        const vs = [[q.b, q.z], [q2.b, q2.z], [q2.b, 0], [q.b, 0]].map(([b, z]) => G.v(P(b, z), N, [0, 0, 0.01, 0], B(fi, 0.3, y0 + (alongU ? b : a))));
        G.quad(vs[0], vs[1], vs[2], vs[3], N);
      }
    }
  };
  const ux = world(1, 0, 0), o = world(0, 0, 0), dw = world(0, 0, 1), u = [ux[0] - o[0], ux[1] - o[1], ux[2] - o[2]], n = [dw[0] - o[0], dw[1] - o[1], dw[2] - o[2]];
  const dirW = (a, b, c) => { const x = u[0] * a + n[0] * c, y = b, z = u[2] * a + n[2] * c, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const pw = 0.55 * W, top = hh + i0, bot = -hh - i0;
  for (const sg of [-1, 1]) {      // pilasters (b across them, along u)
    const b0 = sg > 0 ? hw + i0 : -(hw + i0 + pw), q = [[0, 0], [0, 0.3], [0.07, 0.34], [0.48, 0.34], [0.55, 0.3], [0.55, 0]].map(([b, z]) => [b0 + b * W / 0.55 * 0.55, z]);
    bar(false, bot, top, q, 'flute');
  }
  const E = hw + i0 + pw, C = E + 0.12 * W;
  bar(true, -E, E, [[top, 0], [top, 0.32], [top + 0.36 * W, 0.32]], 'vine');                                 // the frieze
  bar(true, -C, C, [[top + 0.36 * W, 0.3], [top + 0.36 * W, 0.38], [top + 0.44 * W, 0.44], [top + 0.52 * W, 0.56], [top + 0.62 * W, 0.56], [top + 0.66 * W, 0.48], [top + 0.66 * W, 0]], 'egg');      // the cornice
  bar(true, -E, E, [[bot - 0.62 * W, 0], [bot - 0.62 * W, 0.4], [bot - 0.56 * W, 0.42], [bot - 0.5 * W, 0.34], [bot, 0.34], [bot, 0]], 'punch');      // the base
  void fb;
}

// ------------------------------------------------------------------------------------------------------ material --
// One per room (its glow follows the room's wake: museum.js). The shading is in the glow; three.js's own lights (the sky,
// the toy's lamp) still fall on it as on anything, through the carved normal.
const FRAG_PARS = /* glsl */`
varying vec3 vFrW; varying vec3 vFrN; varying vec4 vFrA; varying vec4 vFrB; varying vec3 vFrWN;
const vec3 FR_COL[14] = vec3[14](${FIN.map(f => `vec3(${f[1].map(x => x.toFixed(4)).join(',')})`).join(',')});
const float FR_KIND[14] = float[14](${FIN.map(f => f[2].toFixed(1)).join(',')});
float frSq(float x) { return x * x; }
float frHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float frNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(frHash(i), frHash(i + vec3(1,0,0)), f.x), mix(frHash(i + vec3(0,1,0)), frHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(frHash(i + vec3(0,0,1)), frHash(i + vec3(1,0,1)), f.x), mix(frHash(i + vec3(0,1,1)), frHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
// The carving's height (0 the ground, 1 the top) at s along the side and q across the band (m); per: its repeat (m).
float frH(int id, float s, float q, float bw, out float per) {
  float t = clamp(q / bw, 0.0, 1.0), e = smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.9, t);
  per = bw;
  if (id == 1) {        // scroll: C-scrolls of acanthus, each cell turning the other way
    per = bw * 1.5; float c = s / per, k = floor(c); float x = (fract(c) - 0.5) * 1.5; if (mod(k, 2.0) > 0.5) x = -x;
    vec2 p = vec2(x, t - 0.5); vec2 cs = p - vec2(0.18, 0.02); float r = length(cs), a = atan(cs.y, cs.x);
    float spiral = smoothstep(0.42, 0.18, r) * mix(1.0 - r * 4.0, 0.5 + 0.5 * sin(a - r * 30.0), smoothstep(0.05, 0.15, r));      // (a domed eye at the centre, where the turns would pinch to a point)
    vec2 lp = p + vec2(0.3, 0.0); float lr = length(lp * vec2(1.0, 1.4)), la = atan(lp.y, lp.x);
    float leaf = smoothstep(0.5, 0.2, lr) * mix(0.75, 0.55 + 0.45 * cos(la * 5.0 + lr * 9.0), smoothstep(0.06, 0.2, lr));
    float stem = exp(-frSq((t - 0.5 - 0.18 * sin(c * 6.2832)) / 0.07)) * 0.6;
    return clamp(max(max(spiral, leaf), stem) * e * 1.1, 0.0, 1.0);
  }
  if (id == 2) {        // beads
    per = bw * 1.05; float x = (fract(s / per) - 0.5) * 2.0, y = (t - 0.5) * 2.0;
    return sqrt(max(0.0, 1.0 - x * x * 1.05 - y * y));
  }
  if (id == 3) {        // bead and reel
    per = bw * 2.4; float x = fract(s / per), y = (t - 0.5) * 2.0;
    if (x < 0.56) { float xx = (x - 0.28) / 0.28; return sqrt(max(0.0, 1.0 - xx * xx - y * y)); }
    float xx = (x - 0.78) / 0.22; return 0.75 * sqrt(max(0.0, 1.0 - y * y * 1.1)) * smoothstep(1.0, 0.7, abs(xx)) * (0.55 + 0.45 * abs(cos(xx * 3.1416)));
  }
  if (id == 4) {        // egg and dart
    per = bw * 1.15; float x = (fract(s / per) - 0.5) * 1.15;
    float d = length(vec2(x / 0.32, (t - 0.46) / 0.4)); float egg = sqrt(max(0.0, 1.0 - d * d));
    float rim = exp(-frSq((d - 1.25) / 0.12)) * 0.7 * smoothstep(0.95, 0.7, t);
    float dart = exp(-frSq((abs(x) - 0.575) / 0.05)) * smoothstep(0.95, 0.2, t) * 0.85;
    return max(egg, max(rim, dart)) * e;
  }
  if (id == 5) {        // ripple: fine waves across the band, wavering
    per = max(0.0035, bw * 0.22); float w = s / per + 0.6 * sin(t * 6.2832 + floor(s / (per * 9.0)));
    return 0.5 + 0.5 * sin(w * 6.2832);
  }
  if (id == 6) {        // reeds along the band
    float n = max(3.0, floor(bw / 0.0065 + 0.5)); per = bw / n; return pow(abs(sin(t * n * 3.1416)), 0.6) * e;
  }
  if (id == 7) {        // a low running vine: a wavering stem, small leaves off it either side
    per = bw * 1.3; float c = s / per; float y = 0.5 + 0.18 * sin(c * 6.2832);
    float stem = exp(-frSq((t - y) / 0.06)) * 0.7;
    float lc = fract(c * 3.0) - 0.5; float side = mod(floor(c * 3.0), 2.0) > 0.5 ? 1.0 : -1.0;
    vec2 lp = vec2(lc * 1.6 - (t - y) * side * 0.8, (t - y) * side - 0.2); float lr = length(lp * vec2(1.0, 1.9));
    float leaf = smoothstep(0.3, 0.12, lr) * (0.7 + 0.3 * cos(atan(lp.y, lp.x) * 5.0));
    return (0.35 + 0.65 * max(stem, leaf)) * e;
  }
  if (id == 8) {        // leaf tips, pointing out
    per = bw * 0.75; float x = (fract(s / per) - 0.5) / 0.75 * 1.0; float wdt = 0.44 * pow(1.0 - t, 0.65) + 0.02;
    float inside = smoothstep(wdt, wdt - 0.08, abs(x)); float rib = exp(-frSq(x / 0.05)) * 0.25;
    return inside * (0.55 + rib + 0.3 * (1.0 - t)) * smoothstep(0.0, 0.08, t);
  }
  if (id == 9) {        // shell: ribs radiating (s round the shell, t from its rim to its top)
    per = bw * 0.6; float a = s / bw; return (0.45 + 0.55 * pow(abs(cos(a * 5.0)), 0.7)) * (0.5 + 0.5 * t) * smoothstep(0.0, 0.25, t) + 0.3 * smoothstep(0.75, 1.0, t);
  }
  if (id == 17) {       // cartouche: acanthus lobes round the rim, curling scrolls inside, a boss on top
    per = bw * 0.4; float a = s / bw; float lobes = 0.5 + 0.5 * cos(a * 10.0);
    float rim = smoothstep(0.0, 0.25, t) * smoothstep(0.55, 0.35, t) * (0.35 + 0.65 * lobes);
    float curl = smoothstep(0.42, 0.58, t) * smoothstep(0.88, 0.72, t) * (0.5 + 0.5 * sin(a * 4.0 + t * 16.0));
    return clamp(rim + curl * 0.9 + smoothstep(0.8, 1.0, t) * 0.8, 0.0, 1.0);
  }
  if (id == 10) {       // punchwork: rows of rings punched in
    per = 0.006; vec2 g = vec2(s, q) / per; vec2 c = fract(g) - 0.5; float d = length(c);
    return 0.75 - 0.6 * smoothstep(0.32, 0.18, d) * smoothstep(0.02, 0.12, d) * e - 0.25 * step(d, 0.08) * e;
  }
  if (id == 11) {       // a twisted rope
    per = bw * 1.1; return pow(max(0.0, 0.5 + 0.5 * cos(6.2832 * (s / per + t * 0.9))), 0.8) * (0.4 + 0.6 * sin(t * 3.1416));
  }
  if (id == 12) {       // a sanded ground
    per = 0.0025; return 0.5 + 0.35 * (frNoise(vec3(s, q, 0.0) * 700.0) - 0.5);
  }
  if (id == 13) {       // gadroons
    per = bw * 0.6; return sqrt(abs(sin(3.1416 * (s / per + t * 0.6)))) * e;
  }
  if (id == 15) {       // flutes, sunk along the band
    float n = max(3.0, floor(bw / 0.012 + 0.5)); per = bw / n; return 1.0 - pow(abs(sin(t * n * 3.1416)), 0.5) * e;
  }
  if (id == 16) {       // guilloche: interlaced rings
    per = bw * 0.9; float x = (fract(s / per) - 0.5) * 0.9, x2 = (fract(s / per + 0.5) - 0.5) * 0.9; float y = t - 0.5;
    float r1 = exp(-frSq((length(vec2(x, y)) - 0.34) / 0.07)), r2 = exp(-frSq((length(vec2(x2, y)) - 0.34) / 0.07));
    float boss = smoothstep(0.16, 0.05, length(vec2(x, y)));
    return max(max(r1, r2 * 0.8), boss) * e;
  }
  return 0.6;
}`;

const FRAG_COLOR = /* glsl */`
  vec3 frNw = normalize(vFrN), frWn = normalize(vFrWN);
  float frFin = floor(vFrB.x + 0.001), frHollow = clamp((vFrB.x - frFin) / 0.9, 0.0, 1.0);
  int frFi = int(frFin); float frKind = FR_KIND[frFi]; vec3 frBase = FR_COL[frFi];
  int frId = int(vFrA.w + 0.5);
  float frS = vFrA.x, frBw = max(vFrA.z, 1e-4), frQ = vFrA.y * frBw;
  vec2 frDs = vec2(dFdx(frS), dFdy(frS)), frDq = vec2(dFdx(frQ), dFdy(frQ));
  vec3 frSx = dFdx(vFrW), frSy = dFdy(vFrW);
  float frFoot = max(length(frDs), length(frDq));
  float frHh = 0.6, frCarved = 0.0; vec2 frG = vec2(0.0);
  if (frId > 0) {
    float per; float h = frH(frId, frS, frQ, frBw, per);
    float dd = per * 0.02, p2;
    float hs = frH(frId, frS + dd, frQ, frBw, p2), hq = frH(frId, frS, frQ + dd, frBw, p2);
    float fade = 1.0 - smoothstep(per * 0.05, per * 0.22, frFoot);
    frCarved = fade; frHh = mix(0.6, h, fade);
    float amp = min(0.005, frBw * 0.14) * (frId == 12 || frId == 10 ? 0.25 : frId == 7 ? 0.4 : 1.0);
    frG = vec2(hs - h, hq - h) / dd * amp * fade;
  }
  // the carving's slope bends the normal (bump mapping by the surface's own derivatives: Mikkelsen 2010)
  if (frCarved > 0.0 && abs(dot(frSx, cross(frSy, frNw))) > 1e-14) {
    vec2 dH = vec2(frG.x * frDs.x + frG.y * frDq.x, frG.x * frDs.y + frG.y * frDq.y);
    vec3 R1 = cross(frSy, frNw), R2 = cross(frNw, frSx); float det = dot(frSx, R1);
    vec3 nb = abs(det) * frNw - sign(det) * (dH.x * R1 + dH.y * R2); if (dot(nb, nb) > 1e-20) frNw = normalize(nb);
  }
  // what it is made of, here
  vec3 frW = vFrW * 1.0;
  float frN1 = frNoise(frW * 37.0), frN2 = frNoise(frW * 210.0);
  float frLow = 1.0 - frHh;                       // how deep in the carving
  if (frKind > 0.5 && frKind < 3.5) {             // gilt
    vec3 bole = frKind > 2.5 ? vec3(0.16, 0.13, 0.09) : vec3(0.26, 0.075, 0.035), grime = frKind > 2.5 ? vec3(0.05, 0.05, 0.045) : vec3(0.075, 0.045, 0.02);
    float aged = frKind > 1.5 ? 1.0 : 0.35;
    float rub = smoothstep(0.7, 0.95, frHh * frCarved + 0.35 * frN1 + 0.25 * (1.0 - frHollow) * aged - 0.2) * aged * 0.55;
    frBase = mix(frBase, bole, rub);
    frBase = mix(frBase, grime, clamp(frLow * frCarved * (0.45 + 0.35 * aged) + frHollow * 0.3 * aged, 0.0, 0.85));
    frBase *= 0.9 + 0.2 * frN2;
  } else if (frKind > 3.5 && frKind < 4.5) {      // wood: its grain along the side
    float g = frNoise(vec3(frS * 9.0, frQ * 160.0, frFin)); float lines = 0.5 + 0.5 * sin(frQ * 900.0 + g * 9.0 + frS * 4.0);
    frBase *= 0.78 + 0.22 * lines + 0.1 * (g - 0.5);
    frBase *= mix(1.0, 0.55, frLow * frCarved);
  } else if (frKind > 4.5 && frKind < 5.5) {      // ebony
    frBase *= mix(1.0, 0.6, frLow * frCarved) * (0.92 + 0.16 * frN1);
  } else if (frKind > 5.5) {                       // linen
    frBase *= 0.9 + 0.12 * frN2 + 0.06 * sin(frS * 1800.0) * sin(frQ * 1800.0);
  } else {                                         // paint
    frBase *= mix(1.0, 0.72, frLow * frCarved) * (0.97 + 0.06 * frN1);
  }
  float frAo = (1.0 - 0.62 * frHollow) * mix(1.0, 0.45 + 0.55 * frHh, frCarved);
  diffuseColor.rgb = frBase * frAo;
`;

const FRAG_EMIT = /* glsl */`
  {
    // the picture lamp: above the frame, a little out from the wall
    vec3 L = normalize(vec3(0.0, max(vFrB.w, 0.05), 0.0) + frWn * 0.34);
    vec3 V = normalize(cameraPosition - vFrW);
    float ndl = dot(frNw, L);
    vec3 col = frBase * (0.1 + 0.8 * max(ndl, 0.0)) * frAo;
    vec3 H = normalize(L + V); float nh = max(dot(frNw, H), 0.0);
    if (frKind > 0.5 && frKind < 3.5) {
      vec3 sc = mix(frBase * 2.2, vec3(1.0, 0.86, 0.6), 0.25);
      float rv = max(dot(reflect(-V, frNw), frWn), 0.0);
      float sp = (pow(nh, 14.0) * 0.5 + pow(nh, 70.0) * 1.3) * step(0.0, ndl) + 0.22 * rv * rv * rv;
      col += sc * sp * (0.25 + 0.75 * frAo) * (frKind > 1.5 ? 0.7 : 1.0);
    } else if (frKind > 4.5 && frKind < 5.5) col += vec3(0.5) * pow(nh, 60.0) * 0.6 * frAo;
    else if (frKind > 3.5 && frKind < 4.5) col += frBase * pow(nh, 20.0) * 0.6 * frAo;
    else col += vec3(0.05) * pow(nh, 10.0) * frAo;
    totalEmissiveRadiance *= clamp(col, 0.0, 8.0);
  }
`;

export function frameMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.2, emissive: new THREE.Color(1.0, 0.93, 0.8), emissiveIntensity: 0.05 });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 frA; attribute vec4 frB;\nvarying vec3 vFrW; varying vec3 vFrN; varying vec4 vFrA; varying vec4 vFrB; varying vec3 vFrWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFrW = (modelMatrix * vec4(transformed, 1.0)).xyz; vFrN = mat3(modelMatrix) * objectNormal; vFrA = frA; vFrB = frB; vFrWN = mat3(modelMatrix) * vec3(frB.y, 0.0, frB.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = frKind > 0.5 && frKind < 3.5 ? 0.32 : frKind > 4.5 && frKind < 5.5 ? 0.3 : 0.7;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = frKind > 0.5 && frKind < 3.5 ? 0.75 : 0.0;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(frNw, 0.0)).xyz);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_EMIT);
  };
  mat.customProgramCacheKey = () => 'frame-moulded';
  return mat;
}
