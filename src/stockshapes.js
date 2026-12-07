// What stands on the shelves of a store (src/shelfplan.js says where; src/loose.js moves it): each kind one shape, made once
// and drawn instanced. Made to be looked at from a toy's height, a metre away, and to be worth knocking over: a carton has
// its tape, its label and its arrows; an archive box its lid and its label holder; a crate its battens and its stencils; a
// cast reads as what it is a cast of (a bust on its socle, a horse, a seated figure, a hand).
//
// Every shape is in its own frame: x across the shelf, y up, z out towards the aisle, its middle at the origin (the middle
// of its box, so that it can be turned about it), and it lies as it stands on the shelf. Colours are vertex colours; the
// instance's own colour tints them (a vase's glaze, a carton's shade of brown).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
function tint(g, c) { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); const k = g.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
// a box, w x h x d, its middle at (x, y, z); turned ry about y and rz about z if asked
const bx = (w, h, d, x, y, z, c, ry = 0, rz = 0, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return tint(g.translate(x, y, z), C(c)); };
// a flat patch facing +z (face 'z'), -z ('-z'), +x ('x') or -x ('-x'), its middle at (x, y, z): a label, a stencil, a hole
const pl = (w, h, x, y, z, c, face = 'z', rot = 0) => { const g = new THREE.PlaneGeometry(w, h); if (rot) g.rotateZ(rot); if (face === '-z') g.rotateY(Math.PI); else if (face === 'x') g.rotateY(Math.PI / 2); else if (face === '-x') g.rotateY(-Math.PI / 2); else if (face === 'y') g.rotateX(-Math.PI / 2); return tint(g.translate(x, y, z), C(c)); };
const cy = (r0, r1, h, x, y, z, c, seg = 10, axis = 'y', open = false) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open); if (axis === 'x') g.rotateZ(Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2); return tint(g.translate(x, y, z), C(c)); };
const sp = (r, x, y, z, c, sx = 1, sy = 1, sz = 1, ws = 10, hs = 7) => tint(new THREE.SphereGeometry(r, ws, hs).scale(sx, sy, sz).translate(x, y, z), C(c));
const lathe = (pts, seg, c, y0 = 0, sx = 1, sz = 1) => tint(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg).scale(sx, 1, sz).translate(0, y0, 0), C(c));
// a bar from a to b ([x, y, z]), r thick
const bar = (a, b, r, c, seg = 6) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, seg); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return tint(g.translate(a[0], a[1], a[2]), C(c)); };

const CARD = 0xb08a58, CARD_D = 0x8a6a42, TAPE = 0xd8c08a, INK = 0x202022, WHITE = 0xf4f2ec, PLASTER = 0xf0ece2, PINE = 0xd4b886, PLY = 0xc8ad80;

const MAKE = {
  // brown card, the flaps taped across and down each end, a white label on the front with its lines of type, the arrows
  // that say which way up on the end, and the handle cut in the side
  s_carton() {
    const W = 0.4, H = 0.3, D = 0.32, p = [];
    p.push(bx(W, H, D, 0, H / 2, 0, CARD), bx(W + 0.002, 0.006, 0.004, 0, H / 2 + 0.002, 0, CARD_D));       // (the seam where the flaps meet: under the tape)
    p.push(bx(W + 0.004, 0.004, 0.07, 0, H + 0.001, 0, TAPE), bx(0.004, 0.08, 0.07, W / 2 + 0.001, H - 0.04, 0, TAPE), bx(0.004, 0.08, 0.07, -W / 2 - 0.001, H - 0.04, 0, TAPE));
    p.push(pl(0.15, 0.095, 0.09, 0.15, D / 2 + 0.002, WHITE));
    for (let i = 0; i < 3; i++) p.push(pl(0.11 - i * 0.025, 0.009, 0.08 - i * 0.012, 0.177 - i * 0.022, D / 2 + 0.003, INK));
    p.push(pl(0.035, 0.035, 0.145, 0.12, D / 2 + 0.003, 0xc0392b));                                              // a red dot: checked
    for (const z of [-0.05, 0.05]) { p.push(pl(0.01, 0.05, W / 2 + 0.002, 0.19, z, INK, 'x'), pl(0.03, 0.03, W / 2 + 0.002, 0.225, z, INK, 'x', Math.PI / 4)); }      // this way up
    p.push(pl(0.09, 0.03, -W / 2 - 0.002, 0.22, 0, 0x2a2018, '-x'));                                                // the hand hole
    p.push(pl(0.12, 0.012, -0.08, 0.05, D / 2 + 0.002, INK));                                                        // a printed line along the foot
    return p;
  },
  // an archive box: grey-blue board, its lid a little bigger, a steel label holder with the card in it, the finger hole
  s_archive() {
    const W = 0.38, H = 0.26, D = 0.3, BLUE = 0x6f7b85, p = [];
    p.push(bx(W, H - 0.02, D, 0, (H - 0.02) / 2, 0, BLUE), bx(W + 0.012, 0.04, D + 0.012, 0, H - 0.02, 0, 0x7d8994));
    p.push(pl(0.13, 0.075, 0, 0.12, D / 2 + 0.002, 0xa8b0b8), pl(0.11, 0.055, 0, 0.12, D / 2 + 0.004, WHITE));
    for (let i = 0; i < 2; i++) p.push(pl(0.08 - i * 0.03, 0.008, -0.005 - i * 0.015, 0.132 - i * 0.02, D / 2 + 0.005, INK));
    p.push(pl(0.05, 0.022, 0, 0.045, D / 2 + 0.002, 0x1c2024));
    p.push(pl(0.06, 0.03, W / 2 + 0.002, 0.15, 0, 0x1c2024, 'x'), pl(0.06, 0.03, -W / 2 - 0.002, 0.15, 0, 0x1c2024, '-x'));
    return p;
  },
  // a travelling crate: plywood faces, pine battens round every face's edge and across, stencilled: the arrows, FRAGILE in
  // a red band, the museum's lot number
  s_crate() {
    const W = 0.55, H = 0.42, D = 0.42, t = 0.035, p = [];
    p.push(bx(W - 0.01, H - 0.01, D - 0.01, 0, H / 2, 0, PLY));
    for (const z of [-D / 2, D / 2]) {          // front and back: a frame of battens and a diagonal
      const s = z > 0 ? 1 : -1;
      p.push(bx(W, t, t, 0, t / 2, z - s * t / 2 + s * 0.006, PINE), bx(W, t, t, 0, H - t / 2, z - s * t / 2 + s * 0.006, PINE));
      for (const x of [-W / 2 + t / 2, W / 2 - t / 2]) p.push(bx(t, H - 2 * t, t, x, H / 2, z - s * t / 2 + s * 0.006, PINE));
    }
    for (const x of [-W / 2, W / 2]) { const s = x > 0 ? 1 : -1; p.push(bx(t, t, D - 2 * t, x - s * t / 2 + s * 0.006, H - t / 2, 0, PINE), bx(t, t, D - 2 * t, x - s * t / 2 + s * 0.006, t / 2, 0, PINE)); }
    const f = D / 2 + 0.008;
    p.push(pl(0.3, 0.055, -0.03, 0.27, f, 0xa82a1e), pl(0.24, 0.022, -0.03, 0.27, f + 0.001, 0xf0e6d8));             // FRAGILE
    for (const x of [0.13, 0.19]) p.push(pl(0.014, 0.07, x, 0.2, f, INK), pl(0.035, 0.035, x, 0.245, f, INK, 'z', Math.PI / 4));      // this way up
    for (let i = 0; i < 3; i++) p.push(pl(0.16 - i * 0.04, 0.018, -0.08 - i * 0.02, 0.16 - i * 0.034, f, INK));                       // the lot number and where it goes
    p.push(pl(0.12, 0.12, W / 2 + 0.008, 0.22, 0, INK, 'x'), pl(0.09, 0.09, W / 2 + 0.009, 0.22, 0, PLY, 'x'), pl(0.06, 0.014, W / 2 + 0.01, 0.22, 0, INK, 'x'));      // a stencil on the end
    return p;
  },
  // a canvas rolled on a card tube: lying along the shelf, white caps on its ends, a paper label round it
  s_tube() {
    const L = 0.84, R = 0.055, p = [];
    p.push(cy(R, R, L, 0, R, 0, 0x9a7a52, 12, 'x'), cy(R + 0.003, R + 0.003, 0.025, L / 2 - 0.012, R, 0, WHITE, 12, 'x'), cy(R + 0.003, R + 0.003, 0.025, -L / 2 + 0.012, R, 0, WHITE, 12, 'x'));
    p.push(cy(R + 0.0015, R + 0.0015, 0.13, 0.12, R, 0, 0xece6d6, 12, 'x'), cy(R + 0.002, R + 0.002, 0.008, 0.12, R, 0, INK, 12, 'x'));
    return p;
  },
  // a framed picture wrapped for store: glassine over it, corner protectors of brown card on all four corners, a cross of
  // tape, and a tag on a string. It stands on its edge, its face to the side (x)
  s_frame() {
    const T = 0.05, H = 0.42, D = 0.4, p = [];
    p.push(bx(T - 0.008, H - 0.004, D - 0.004, 0, H / 2, 0, 0x8a6a2e));                                                          // the frame itself, gilt, seen through the paper at its edges
    p.push(bx(T, H - 0.03, D - 0.03, 0, H / 2, 0, 0xcfc8b4), bx(T + 0.002, H - 0.1, D - 0.1, 0, H / 2, 0, 0xbdb5a0));        // the glassine, and the picture's shadow through it
    for (const y of [0.026, H - 0.026]) for (const z of [-D / 2 + 0.026, D / 2 - 0.026]) p.push(bx(T + 0.008, 0.052, 0.052, 0, y, z, 0x9a7a52));
    for (const s of [-1, 1]) { p.push(bx(0.003, 0.03, Math.hypot(H, D) * 0.8, s * (T / 2 + 0.002), H / 2, 0, 0xd8c08a, 0, 0, Math.atan2(H, D)), bx(0.003, 0.03, Math.hypot(H, D) * 0.8, s * (T / 2 + 0.002), H / 2, 0, 0xd8c08a, 0, 0, -Math.atan2(H, D))); }
    p.push(pl(0.05, 0.07, T / 2 + 0.004, H - 0.12, D / 2 - 0.09, 0xf2e8c8, 'x'), pl(0.03, 0.006, T / 2 + 0.005, H - 0.11, D / 2 - 0.09, INK, 'x'));
    return p;
  },
  // a vase, a jar: turned, glazed, a band of darker glaze round the shoulder
  s_vase() {
    const p = [], prof = [[0.001, 0], [0.05, 0], [0.058, 0.012], [0.085, 0.07], [0.105, 0.14], [0.1, 0.2], [0.075, 0.26], [0.045, 0.3], [0.036, 0.33], [0.042, 0.355], [0.052, 0.365], [0.046, 0.37]];
    p.push(lathe(prof, 14, 0xffffff), lathe([[0.106, 0.15], [0.107, 0.165], [0.104, 0.18]], 14, 0x7a8a8a), lathe([[0.059, 0.012], [0.06, 0.02]], 14, 0x6a6a64));
    for (const s of [-1, 1]) p.push(bar([s * 0.04, 0.3, 0], [s * 0.085, 0.27, 0], 0.008, 0xffffff), bar([s * 0.085, 0.27, 0], [s * 0.09, 0.2, 0], 0.008, 0xffffff));      // two handles
    return p;
  },
  s_jar() {
    const p = [], prof = [[0.001, 0], [0.06, 0], [0.068, 0.012], [0.1, 0.06], [0.112, 0.12], [0.098, 0.18], [0.07, 0.215], [0.055, 0.225]];
    p.push(lathe(prof, 14, 0xffffff), lathe([[0.001, 0.25], [0.04, 0.248], [0.06, 0.236], [0.062, 0.222], [0.05, 0.22]], 14, 0xffffff, 0), sp(0.016, 0, 0.255, 0, 0xffffff, 1, 0.8, 1, 8, 5));
    p.push(lathe([[0.113, 0.1], [0.114, 0.11], [0.112, 0.125]], 14, 0x2a3a6a));      // a painted band (darker for any glaze)
    return p;
  },
  // a plaster bust on its socle: a moulded base and stem, the shoulders and chest cut off square at the back, the neck,
  // the head (a nose, ears, the hair swept back), looking slightly to one side
  s_bust() {
    const p = [], S = PLASTER, S2 = 0xe2dccf;
    p.push(bx(0.15, 0.03, 0.15, 0, 0.015, 0, S2), cy(0.045, 0.055, 0.05, 0, 0.055, 0, S2, 10), bx(0.12, 0.018, 0.1, 0, 0.089, 0, S2));
    p.push(lathe([[0.001, 0.098], [0.08, 0.098], [0.1, 0.12], [0.104, 0.16], [0.09, 0.2], [0.06, 0.225], [0.034, 0.235], [0.03, 0.24]], 12, S, 0, 1.55, 0.78));
    p.push(cy(0.03, 0.033, 0.06, 0, 0.265, 0.004, S, 8));
    const hy = 0.335, turn = 0.25;
    const head = [sp(0.056, 0, hy, 0, S, 0.9, 1.12, 1.0, 12, 9), sp(0.058, 0, hy + 0.02, -0.012, 0xd8d0bf, 0.92, 0.95, 1.0, 10, 6),       // the hair, over the crown and back
      bx(0.014, 0.03, 0.025, 0, hy - 0.005, 0.054, S, 0, 0, -0.35), bx(0.03, 0.006, 0.01, 0, hy - 0.035, 0.05, 0xd0c8b8),                // the nose, the mouth
      bx(0.012, 0.026, 0.016, 0.051, hy, 0.0, S), bx(0.012, 0.026, 0.016, -0.051, hy, 0.0, S),                                          // ears
      bx(0.04, 0.006, 0.008, 0, hy + 0.022, 0.05, 0xd8d0bf), sp(0.03, 0, hy - 0.05, 0.02, S, 1.1, 0.7, 1, 8, 5)];                       // the brow, the chin
    for (const g of head) { g.translate(0, -hy, 0); g.rotateY(turn); g.translate(0, hy, 0.006); p.push(g); }
    return p;
  },
  // a small bronze horse, walking, on a dark stone base
  s_horse() {
    const p = [], B = 0xffffff, BASE = 0x2c2a28;
    p.push(bx(0.36, 0.03, 0.12, 0, 0.015, 0, BASE), bx(0.34, 0.006, 0.1, 0, 0.033, 0, 0x4a4640));
    p.push(tint(new THREE.CapsuleGeometry(0.052, 0.17, 4, 10).rotateZ(Math.PI / 2).scale(1, 1.05, 0.85).translate(0, 0.2, 0), C(B)));
    p.push(bar([0.1, 0.22, 0], [0.16, 0.31, 0], 0.03, B, 8), tint(new THREE.BoxGeometry(0.1, 0.04, 0.042).rotateZ(-0.7).translate(0.19, 0.3, 0), C(B)));
    p.push(bx(0.018, 0.035, 0.012, 0.155, 0.345, 0.012, B), bx(0.018, 0.035, 0.012, 0.155, 0.345, -0.012, B), bx(0.08, 0.012, 0.012, 0.13, 0.31, 0, 0x3a3020, 0, -0.95));      // ears, the mane
    for (const [x, z, fx] of [[0.085, 0.028, 0.03], [0.07, -0.028, -0.01], [-0.085, 0.028, -0.02], [-0.095, -0.028, 0.025]]) { p.push(bar([x, 0.19, z], [x + fx, 0.036, z], 0.011, B, 6), bx(0.02, 0.012, 0.02, x + fx + 0.004, 0.04, z, B)); }
    p.push(bar([-0.12, 0.22, 0], [-0.17, 0.11, 0], 0.012, B, 6));
    return p;
  },
  // a seated figure, plaster: on a block, leaning forward, an elbow on a knee, the chin on the hand
  s_seated() {
    const p = [], S = 0xffffff;
    p.push(bx(0.2, 0.03, 0.24, 0, 0.015, 0, 0xdad2c2), bx(0.12, 0.13, 0.1, 0, 0.095, -0.06, 0xe6dfd2));        // the base, the rock it sits on
    for (const s of [-1, 1]) { p.push(bar([s * 0.035, 0.17, -0.04], [s * 0.04, 0.165, 0.07], 0.024, S, 8), bar([s * 0.04, 0.165, 0.07], [s * 0.042, 0.03, 0.08], 0.019, S, 8), bx(0.03, 0.015, 0.05, s * 0.042, 0.037, 0.095, S)); }
    p.push(tint(new THREE.CapsuleGeometry(0.045, 0.1, 4, 8).scale(1.15, 1, 0.8).rotateX(0.45).translate(0, 0.25, -0.01), C(S)));
    p.push(sp(0.034, 0, 0.345, 0.045, S, 0.95, 1.1, 1, 10, 7), sp(0.035, 0, 0.355, 0.035, 0xe6dfd2, 0.95, 0.9, 1, 8, 5));
    p.push(bar([0.05, 0.29, 0.0], [0.04, 0.19, 0.07], 0.014, S), bar([0.04, 0.19, 0.07], [0.012, 0.31, 0.06], 0.012, S), bx(0.03, 0.03, 0.03, 0.01, 0.315, 0.06, S));       // the right arm: the elbow on the knee, the hand at the chin
    p.push(bar([-0.05, 0.29, 0.0], [-0.045, 0.2, 0.06], 0.014, S), bar([-0.045, 0.2, 0.06], [-0.02, 0.17, 0.11], 0.012, S));                                                  // the left, on the other knee
    return p;
  },
  // a cast of a hand, plaster, raised on a little block: the palm, four fingers a little apart, the thumb out
  s_hand() {
    const p = [], S = 0xffffff;
    p.push(bx(0.12, 0.03, 0.1, 0, 0.015, 0, 0xdad2c2), cy(0.03, 0.035, 0.05, 0, 0.055, 0, S, 10));
    p.push(bx(0.075, 0.09, 0.03, 0, 0.125, 0, S));
    [[-0.028, 0.072, -0.08], [-0.009, 0.085, -0.02], [0.01, 0.08, 0.03], [0.028, 0.064, 0.09]].forEach(([x, L, a]) => p.push(bar([x, 0.165, 0], [x + Math.sin(a) * L, 0.165 + Math.cos(a) * L, 0.006], 0.0085, S, 6)));
    p.push(bar([0.036, 0.11, 0.004], [0.072, 0.17, 0.012], 0.01, S, 6));
    return p;
  },
  // an open tray of pine full of packing straw, a pot sunk in it
  s_straw() {
    const W = 0.5, H = 0.14, D = 0.38, p = [], STRAW = 0xd8c27a, rnd = mulberry(7);
    p.push(bx(W, 0.012, D, 0, 0.006, 0, PINE));
    for (const z of [-D / 2 + 0.006, D / 2 - 0.006]) p.push(bx(W, H, 0.012, 0, H / 2, z, PINE));
    for (const x of [-W / 2 + 0.006, W / 2 - 0.006]) p.push(bx(0.012, H, D - 0.024, x, H / 2, 0, PINE));
    p.push(tint(new THREE.IcosahedronGeometry(0.2, 1).scale(1.18, 0.32, 0.88).translate(0, H - 0.01, 0), C(STRAW)));
    for (let i = 0; i < 34; i++) { const a = rnd() * Math.PI, x = (rnd() - 0.5) * (W + 0.04), z = (rnd() - 0.5) * (D + 0.04), y = H + rnd() * 0.05, L = 0.08 + rnd() * 0.1; const g = new THREE.PlaneGeometry(L, 0.006); g.rotateX(-Math.PI / 2 + (rnd() - 0.5) * 0.8); g.rotateY(a); p.push(tint(g.translate(x, y, z), C(i % 3 ? STRAW : 0xc8a85a))); }
    p.push(lathe([[0.001, 0.1], [0.07, 0.1], [0.085, 0.16], [0.08, 0.2], [0.05, 0.22], [0.045, 0.235]], 12, 0x9a5a3a, 0));
    return p;
  },
  // four lever-arch files, spines out: each its own colour, a white label and the ring to pull it out by
  s_binders() {
    const p = [], cols = [0x23395d, 0x19191b, 0x8a2a22, 0x4a6a4a];
    cols.forEach((c, i) => { const x = -0.12 + i * 0.08; p.push(bx(0.075, 0.31, 0.28, x, 0.155, 0, c), pl(0.05, 0.11, x, 0.2, 0.141, WHITE), pl(0.04, 0.007, x, 0.215, 0.142, INK), pl(0.03, 0.007, x, 0.195, 0.142, INK), cy(0.014, 0.014, 0.004, x, 0.08, 0.141, 0x0c0c0c, 10, 'z')); });
    return p;
  },
  // a tin of paint, its lid hammered on, a dribble down the side, the wire handle folded over
  s_tin() {
    const p = [];
    p.push(cy(0.085, 0.085, 0.19, 0, 0.095, 0, 0xc0c6cc, 14), cy(0.0855, 0.0855, 0.1, 0, 0.09, 0, 0xe8e2d2, 14, 'y', true), cy(0.082, 0.082, 0.008, 0, 0.192, 0, 0x8a9098, 14));
    p.push(pl(0.08, 0.03, 0, 0.1, 0.0862, 0x2c4f8a), pl(0.012, 0.06, 0.03, 0.16, 0.0862, 0x2c4f8a));
    p.push(bar([-0.085, 0.17, 0], [-0.03, 0.198, 0], 0.003, 0x6c7076, 4), bar([-0.03, 0.198, 0], [0.03, 0.198, 0], 0.003, 0x6c7076, 4), bar([0.03, 0.198, 0], [0.085, 0.17, 0], 0.003, 0x6c7076, 4));
    return p;
  },
};
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The shape of a kind, centred on the middle of its box, and half its size each way ({ geo, hx, hy, hz }).
const made = {};
export function stockShape(type) {
  if (made[type]) return made[type];
  const g = mergeGeometries(MAKE[type]()); g.computeBoundingBox();
  const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cyy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
  g.translate(-cx, -cyy, -cz); g.computeBoundingSphere();
  return (made[type] = { geo: g, hx: (b.max.x - b.min.x) / 2, hy: (b.max.y - b.min.y) / 2, hz: (b.max.z - b.min.z) / 2, tris: g.attributes.position.count / 3 });
}
export const STOCK_KINDS = Object.keys(MAKE);
