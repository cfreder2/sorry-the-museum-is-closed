// The mice's own base, under the cheese of the Moon. The museum on the plain is for the art; this is where the glowing mice
// live and work, and it is theirs to show you.
//
//   The way down: a ramp cut into the plain west of the craft, open to the sky for its first few metres, then a tunnel
//   lined with green crystal, down to a cavern eight metres under the plain, as wide as a city block:
//     the hangar     their saucers (small, mouse-shaped) resting in bays round a shaft up to the sky, mice at work round them
//     the control    a desk of screens and a board of the day's errands, three mice at it
//     the hall       their sculptures: a monument to every toy you drove tonight, a mouse holding up a saucer, the museum's
//                    lions and a few of its famous pictures done again in cheese and moon rock, the mousey way
//     the garden     glowing plants that sway, a pond of light with moonfish in it (the glowing fish of Monroe Harbor)
//   and on the plain, their landing pad, and great green crystals catching the light.
//
// moonBasePlan(P) puts what is solid into the Moon's plan (src/moon.js moonPlan); opening(x, z) is where the plain has a
// hole in it (the ramp's open cut, the shaft); buildMoonBase(P, opts) makes the meshes. The cavern is lit by nothing but
// its own glow: the crystals' and the garden's light is worked into its colours once (bake), and a shader lays the cheese's
// holes, veins and sheen, the chisel's marks and the moon-stone over that (surfMat), so it needs no light in the scene. It
// is drawn only while the camera is down there or looking in.

import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { crystalUnit, crystalGlass, crystalCore } from './crystal.js';
import { fbm } from './cosmos.js';
import { buildVehicle, VEHICLES } from './garage.js';
import { buildKind, Fish } from './fishkit.js';
import { mouseFigure, NECK, TAIL_AT } from './moonmice.js';

const TAU = Math.PI * 2, NOWHERE = -1e9;
export const CAVE = { x: -78, z: 8, rx: 28, rz: 34, y: -8 };
export const TUN = { x0: -50.5, x1: -24, z0: 4, z1: 10, open: -34, bottom: -48 };     // the ramp down: from the plain at x1 to the floor at `bottom`; open to the sky to `open`
export const SHAFT = { x: -80, z: -12, r: 3.2 };                                       // the hangar's shaft up to the sky
export const PAD = { x: -32, z: 24, r: 4.2 };                                          // their landing pad on the plain
export const MOUTH = { x: (TUN.x1 + TUN.open) / 2 + 2, z: (TUN.z0 + TUN.z1) / 2 };      // the head of the ramp
export const POND = { x: -80, z: 31, r: 4.2 };
export const DAIS = { x: -76, z: 9, r: 5.2 };                                          // the monument to your toys
export const ZONES = [
  { id: 'mouth', name: 'The way down', in: (x, z, y) => y > -1.5 && x < TUN.x1 + 3 && x > TUN.open && z > TUN.z0 - 3 && z < TUN.z1 + 3 },
  { id: 'hangar', name: 'The mouse hangar', in: (x, z, y) => y < -6 && inCave(x, z) && z < -3 },
  { id: 'control', name: 'The control room', in: (x, z, y) => y < -6 && inCave(x, z) && x < -94 && z > -5 && z < 12 },
  { id: 'monument', name: 'The monument', in: (x, z, y) => y < -6 && Math.hypot(x - DAIS.x, z - DAIS.z) < DAIS.r + 3 },
  { id: 'hall', name: 'The sculpture hall', in: (x, z, y) => y < -6 && inCave(x, z) && z > -3 && z < 22 && x > -94 },
  { id: 'garden', name: 'The moon garden', in: (x, z, y) => y < -6 && inCave(x, z) && z > 22 },
  { id: 'pad', name: 'The landing pad', in: (x, z, y) => y > -1 && Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 2 },
];
export const inCave = (x, z) => ((x - CAVE.x) / CAVE.rx) ** 2 + ((z - CAVE.z) / CAVE.rz) ** 2 < 1;
export const rampH = x => x >= TUN.x1 ? 0 : x <= TUN.bottom ? CAVE.y : CAVE.y * (TUN.x1 - x) / (TUN.x1 - TUN.bottom);
export const opening = (x, z) => (x > TUN.open && x < TUN.x1 && z > TUN.z0 && z < TUN.z1) || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r;
const cnoise = fbm(57);
// The ceiling, lumpy, and lifted in a vault over the tunnel's end to the tunnel's own roof, so the two meet (it hung lower
// than the roof there, and a strip of the sky showed between them, under the plain: the owner, 2026-12-08).
export const PORTAL = { x: TUN.x0 + 0.4, z: (TUN.z0 + TUN.z1) / 2, top: -1.22 };
export const caveCeil = (x, z) => {
  const b = -2.1 - 1.5 * cnoise(x * 0.06 + 3, z * 0.06 + 7, 3), d = Math.hypot((x - PORTAL.x) * 0.8, z - PORTAL.z);
  if (d >= 10) return b; const u = d <= 3.6 ? 1 : 1 - (d - 3.6) / 6.4, k = u * u * (3 - 2 * u); return b + (PORTAL.top - b) * k;
};
// The cavern's floor (the owner, 2026-12-09: "The floor is just so flat, mice wouldn't be that neat."): dug out of the cheese,
// not cut level. A slow roll to it and lumps over that, round pits like the ceiling's holes (a dip with a crumbled lip), worn
// smoother along the ways the mice go most, and rising rough to the foot of the wall. Level where something stands on it (the
// plinths, the dais, the desk, the bays, the crates, the pond) and where the tunnel comes in, easing into the rest. Gentle
// everywhere a toy drives (a tenth or so in slope; a fifth at the steepest, down a pit's side). The plan's floor is this
// (moonBasePlan), the drawn floor is this, and what stands loose on it is set on it (onFloor). Heights off CAVE.y.
const fRoll = fbm(311), fLump = fbm(733), fEdge = fbm(929);
let FK = null;
function floorKit() {
  if (FK) return FK;
  const P = PIECES, flat = [[P.lifter.x, P.lifter.z, 2.4], [P.gothic.x, P.gothic.z, 1.95], [P.sunday.x, P.sunday.z, 1.8], [P.bedroom.x, P.bedroom.z, 2.25], [P.cairn.x, P.cairn.z, 1.0],
    ...P.lions.map(l => [l.x, l.z, 1.6]), [DAIS.x, DAIS.z, DAIS.r + 0.5], [P.desk.x, P.desk.z, P.desk.r + 0.8], ...P.bays.map(b => [b.x, b.z, 1.6]), ...P.crates.map(([x, z]) => [x, z, 1.1]), [POND.x, POND.z, POND.r + 1.2]];
  // the ways worn smooth: in from the tunnel to the dais, and from it to the desk, the garden and the hangar
  const mid = (TUN.z0 + TUN.z1) / 2, ways = [[TUN.bottom - 2, mid, DAIS.x + DAIS.r, DAIS.z], [DAIS.x - DAIS.r, DAIS.z - 1, P.desk.x + P.desk.r, P.desk.z], [DAIS.x - 1, DAIS.z + DAIS.r, POND.x + 1, POND.z - POND.r - 1], [DAIS.x - 1, DAIS.z - DAIS.r, SHAFT.x + 1, SHAFT.z + 9]];
  const segD = (x, z, [x0, z0, x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t); };
  // the pits: their own dice, each clear of where things stand and of the ways
  const pits = []; let sd = 4242; const rr = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = 0, tries = 0; i < 44 && tries < 600; tries++) {
    const a = rr() * TAU, d = Math.sqrt(rr()) * 0.82, x = CAVE.x + Math.sin(a) * CAVE.rx * d, z = CAVE.z + Math.cos(a) * CAVE.rz * d, r = 0.8 + rr() * 1.0;
    if (flat.some(([fx, fz, fr]) => Math.hypot(x - fx, z - fz) < fr + r * 1.5 + 1.2) || ways.some(w => segD(x, z, w) < r * 1.5 + 0.8) || x > TUN.bottom - r * 1.5 - 4 || pits.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < (pr + r) * 1.5)) continue;
    pits.push([x, z, r, 0.06 + 0.06 * r]); i++;
  }
  return (FK = { flat, ways, segD, pits });
}
/** How far the floor is off level at (x, z): what caveFloor adds to CAVE.y; and with `parts`, its pieces { pit, way } (for the
 * floor's colours: the pits darker, the ways a little polished). */
export function floorRelief(x, z, parts = null) {
  const F = floorKit(); let keep = 1;
  for (const [fx, fz, fr] of F.flat) { const d = Math.hypot(x - fx, z - fz) - fr; if (d < 1.6) { if (d <= 0) { keep = 0; break; } const u = d / 1.6; keep = Math.min(keep, u * u * (3 - 2 * u)); } }
  { const d = TUN.bottom - 1 - x, w = Math.abs(z - (TUN.z0 + TUN.z1) / 2) - 4; if (d < 4 && w < 3) { const u = Math.max(0, Math.min(1, Math.max(d / 4, w / 3))); keep = Math.min(keep, u * u * (3 - 2 * u)); } }      // (where the ramp comes down: level)
  if (parts) { parts.pit = 0; parts.way = 0; }
  if (keep <= 0) return 0;
  let way = 0; for (const w of F.ways) { const d = F.segD(x, z, w); if (d < 1.8) way = Math.max(way, 1 - (d / 1.8) ** 2); }
  const roll = 0.26 * (fRoll(x * 0.1 + 4, z * 0.1 - 2, 3) - 0.5), lump = 0.08 * (fLump(x * 0.5, z * 0.5, 2) - 0.5);
  let pit = 0; for (const [px, pz, pr, pd] of F.pits) { const q = Math.hypot(x - px, z - pz) / pr; if (q > 1.5) continue; if (q < 1) pit -= pd * (1 - q * q) ** 2; pit += pd * 0.3 * Math.exp(-(((q - 1.1) / 0.18) ** 2)); }
  const rho = Math.hypot((x - CAVE.x) / CAVE.rx, (z - CAVE.z) / CAVE.rz), e = Math.max(0, Math.min(1.4, (rho - 0.86) / 0.14));
  const edge = 0.34 * e * e + 0.16 * e * (fEdge(x * 0.8 + 9, z * 0.8, 2) - 0.5);
  if (parts) { parts.pit = pit * keep; parts.way = way * keep; }
  return keep * ((roll + lump) * (1 - 0.6 * way) + pit + edge);
}
/** The cavern's floor at (x, z), as drawn and as driven on. */
export const caveFloor = (x, z) => CAVE.y + floorRelief(x, z);
/** Where the cavern's wall stands at z, on its east side (where the tunnel comes in). */
export const ringX = z => CAVE.x + CAVE.rx * Math.sqrt(Math.max(0, 1 - ((z - CAVE.z) / CAVE.rz) ** 2));
export const inTunnel = (x, z) => x > TUN.x0 - 1 && x < TUN.x1 && z > TUN.z0 && z < TUN.z1;

// The sculptures and what else stands on the cavern floor: [x, z, half-width, height] (solid, for the plan and the camera).
const STANDS = [];

// ---------------------------------------------------------------- the plan --
/** opts.monument: how many toys stand round the dais (buildMoonBase's opts.driven, as it will draw them). */
export function moonBasePlan(P, opts = {}) {
  const S = P.surfaces, O = P.obstacles, Y = CAVE.y;
  // the ramp down, its walls (a kerb along the top of the cut, out on the plain), the tunnel's roof
  S.push({ x0: TUN.bottom, x1: TUN.x1, z0: TUN.z0, z1: TUN.z1, axis: 'x', h0: Y, h1: 0, thick: 0.6, fixed: true, skin: 'cheese' });
  // (the kerb stands only along the open cut, as it is drawn; over the buried stretch the walls go up to the roof, not
  // through the plain: they stood 0.42 out of it there, an invisible wall across the way to the saucer, the owner 2026-12-05)
  for (const [z0, z1] of [[TUN.z0 - 0.5, TUN.z0], [TUN.z1, TUN.z1 + 0.5]]) O.push({ x0: TUN.open - 0.6, x1: TUN.x1, z0, z1, y0: Y - 1, y1: 0.47 }, { x0: TUN.x0 - 1, x1: TUN.open - 0.6, z0, z1, y0: Y - 1, y1: -1.25 });
  O.push({ x0: TUN.open - 0.45, x1: TUN.open + 0.05, z0: TUN.z0 - 0.5, z1: TUN.z1 + 0.5, y0: -1.6, y1: 0.47 });      // the face of the cut over the tunnel's mouth (a toy flying off the top meets it, and drops to the ramp)
  const roof = { x0: TUN.x0, x1: TUN.open, z0: TUN.z0 - 0.5, z1: TUN.z1 + 0.5, axis: null, h0: -1.25, h1: -1.25, thick: 0.3, fixed: true, skin: 'cheese' }; S.push(roof); P.slabs.push(roof);
  // the cavern: its floor, its wall round an ellipse (the tunnel comes in on the east), its ceiling (not over the shaft)
  S.push({ x0: CAVE.x - CAVE.rx - 2, x1: TUN.bottom, z0: CAVE.z - CAVE.rz - 2, z1: CAVE.z + CAVE.rz + 2, axis: null, thick: 1, fixed: true, skin: 'cheese', fn: caveFloor });      // (dug, not level: caveFloor)
  const n = 150;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, x = CAVE.x + Math.sin(a) * (CAVE.rx + 0.3), z = CAVE.z + Math.cos(a) * (CAVE.rz + 0.3); if (x > CAVE.x && z > TUN.z0 - 0.2 && z < TUN.z1 + 0.2) continue; O.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7, y0: Y - 1, y1: -1.3, ring: true }); }
  const ceil = { x0: CAVE.x - CAVE.rx - 1, x1: TUN.x0, z0: CAVE.z - CAVE.rz - 1, z1: CAVE.z + CAVE.rz + 1, axis: null, thick: 0.35, fixed: true, skin: 'cheese', fn: (x, z) => Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r ? NOWHERE : caveCeil(x, z) + 0.35 };
  S.push(ceil); P.slabs.push(ceil);
  // the shaft: its wall from the cavern's ceiling up to a lip on the plain (a kerb a toy can hop; fall in and you land below)
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, x = SHAFT.x + Math.sin(a) * (SHAFT.r + 0.25), z = SHAFT.z + Math.cos(a) * (SHAFT.r + 0.25); O.push({ x0: x - 0.38, x1: x + 0.38, z0: z - 0.38, z1: z + 0.38, y0: -3.6, y1: 0.18 }); }
  // the landing pad, a disc a hand high
  S.push({ x0: PAD.x - PAD.r, x1: PAD.x + PAD.r, z0: PAD.z - PAD.r, z1: PAD.z + PAD.r, axis: null, thick: 0.4, fixed: true, skin: 'pad', fn: (x, z) => Math.hypot(x - PAD.x, z - PAD.z) < PAD.r ? 0.08 : NOWHERE });
  // what stands on the cavern floor
  for (const [x, z, w, h] of STANDS_PLAN()) O.push({ x0: x - w, x1: x + w, z0: z - w, z1: z + w, y0: Y - 0.5, y1: Y + h });
  const nm = Math.max(1, opts.monument || 2);
  for (let i = 0; i < nm; i++) { const a = i / nm * TAU + 0.4, x = DAIS.x + Math.sin(a) * (DAIS.r - 0.4), z = DAIS.z + Math.cos(a) * (DAIS.r - 0.4); O.push({ x0: x - 0.58, x1: x + 0.58, z0: z - 0.58, z1: z + 0.58, y0: Y - 0.5, y1: Y + 2.0 }); }
  // the dais and the bays' pads, a few centimetres up (low enough to drive onto)
  const disc = (cx, cz, r, h) => S.push({ x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, axis: null, thick: 0.3, fixed: true, skin: 'cheese', fn: (x, z) => Math.hypot(x - cx, z - cz) < r ? Y + h : NOWHERE });
  disc(DAIS.x, DAIS.z, DAIS.r + 0.1, 0.08); for (const b of PIECES.bays) disc(b.x, b.z, 1.05, 0.06);
  // the pond's rim of stones
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = POND.x + Math.sin(a) * (POND.r + 0.3), z = POND.z + Math.cos(a) * (POND.r + 0.3); O.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, y0: Y - 0.5, y1: Y + 0.32 }); }
  P.base = { CAVE, TUN, SHAFT, PAD, ZONES };
}
// The pieces on the cavern floor, where they stand (the same list for the plan and the meshes).
export const PIECES = {
  lifter: { x: -91, z: 16, w: 1.6, h: 6 }, lions: [{ x: -62, z: 3, w: 1.0, h: 1.6, yaw: Math.PI / 2 }, { x: -62, z: 13, w: 1.0, h: 1.6, yaw: Math.PI / 2 }],
  gothic: { x: -89, z: 1.5, w: 1.1, h: 2.4 }, sunday: { x: -66, z: 19.5, w: 1.0, h: 2.6 }, bedroom: { x: -87, z: -2.5, w: 1.3, h: 1.4 }, cairn: { x: -70, z: -1, w: 0.8, h: 2.2 },
  desk: { x: -101, z: 3, r: 4.2 }, board: { x: -105.2, z: 3 },
  bays: Array.from({ length: 8 }, (_, i) => { const a = Math.PI + (i - 3.5) * 0.24; return { x: SHAFT.x + Math.sin(a) * 10.5, z: SHAFT.z + Math.cos(a) * 10.5 + 1.0, a }; }),
  crates: [[-66, -16], [-67.5, -17.2], [-94, -16], [-92.6, -18]],
};
function STANDS_PLAN() {
  const P = PIECES, out = [[P.lifter.x, P.lifter.z, P.lifter.w, P.lifter.h], [P.gothic.x, P.gothic.z, P.gothic.w, P.gothic.h], [P.sunday.x, P.sunday.z, P.sunday.w, P.sunday.h], [P.bedroom.x, P.bedroom.z, P.bedroom.w, P.bedroom.h], [P.cairn.x, P.cairn.z, P.cairn.w, P.cairn.h]];
  for (const l of P.lions) out.push([l.x, l.z, l.w, l.h]);
  for (const [x, z] of P.crates) out.push([x, z, 0.6, 1.0]);
  for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25, x = P.desk.x + Math.sin(a + Math.PI / 2) * -1.3 + 1.3, z = P.desk.z + Math.sin(a) * 3.2; out.push([x + 0.6, z, 0.45, 0.85]); }
  return out;
}
void STANDS;

// ---------------------------------------------------------------- materials --
// Cheese lit by its own glow: a colour per vertex, worked out once from where the lights of the place are.
// crease: shade smooth across edges gentler than this angle and keep the sharper ones (a carved mouse is round, a plinth's
// edges are crisp); -1, smooth all over, its corners shared (a wall, a ceiling: a fifth of the work); without it, every
// face flat.
function bake(geo, base, lights, amb = 0.13, cheesy = true, tint = null, crease = 0) {
  if (crease === -1 && geo.index) geo.computeVertexNormals();
  else if (crease) geo = toCreasedNormals(P0(geo), crease);
  else { geo = geo.index ? geo.toNonIndexed() : geo; geo.computeVertexNormals(); }
  const keepUV = !!tint;
  const p = geo.attributes.position, nn = geo.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color(base), n = fbm(91);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let r = amb, g = amb, b = amb;
    for (const L of lights) { const dx = L.x - x, dy = L.y - y, dz = L.z - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1; const face = Math.max(0.25, (dx * nn.getX(i) + dy * nn.getY(i) + dz * nn.getZ(i)) / d); const q = 1 + d2 / (L.r * L.r), k = L.k * face / (q * q); r += L.c[0] * k; g += L.c[1] * k; b += L.c[2] * k; }      // (falling away quickly: a pool of light round each, darkness between)
    const hole = cheesy ? (n(x * 0.35 + 5, (y + z) * 0.35, 2) > 0.66 ? 0.55 : 1) * (0.88 + 0.24 * n(x * 0.9, z * 0.9 + y, 2)) : 1;      // (the holes in the cheese: darker pockets)
    const T = v => 1 - Math.exp(-1.25 * v);      // (a soft knee: lit up close, never washed out to white)
    const k2 = hole * (cheesy ? 0.55 : 1);      // (the cavern's own stone kept dim, so its lights and the mice stand out in it)
    col[i * 3] = c.r * T(r) * k2; col[i * 3 + 1] = c.g * T(g) * k2; col[i * 3 + 2] = c.b * T(b) * k2;
    if (tint) { const q = tint(x, y, z); col[i * 3] *= q[0]; col[i * 3 + 1] *= q[1]; col[i * 3 + 2] *= q[2]; }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (geo.attributes.uv && !keepUV) geo.deleteAttribute('uv');
  return geo;
}
const basic = new THREE.MeshBasicMaterial({ vertexColors: true });
// (pieces to be merged and baked: positions only, the rest worked out after)
const P0 = g => { const t = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(t.attributes)) if (k !== 'position') t.deleteAttribute(k); return t; };
const merge = list => mergeGeometries(list.map(P0));
// A box without the faces named ('px' 'nx' 'py' 'ny' 'pz' 'nz', BoxGeometry's own order): a face that lies on another (a
// kerb's against the cut's wall, a top under a steel cap, a foot on the floor) is never seen, and the two would fight.
const BOXF = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
const boxLess = (g, ...drop) => { const ix = g.index.array, keep = []; for (const q of g.groups) if (!drop.includes(BOXF[q.materialIndex])) for (let i = q.start; i < q.start + q.count; i++) keep.push(ix[i]); g.setIndex(keep); g.clearGroups(); return g; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---- the cavern's looks (the owner, 2026-12-08: "less than impressive. The models are just flat polygons. No texture.")
// Still no light of the scene's: the glow baked into the vertex colours is the light, and a shader works the detail over it.
// Detail pictures, drawn here and tiling: R how light the surface is, G how high (holes are low, chisel cuts are grooves),
// B a vein (crystal in the cheese, which glows; or a vein in moon-stone, which darkens). Laid on from three sides
// (no seams on a wall, a ceiling or a statue), bumped by G against a light from above, with a wet sheen of the local glow
// and a faint haze with distance.
const SH = { t: { value: 0 }, haze: { value: new THREE.Color(0.045, 0.07, 0.03) }, hazeK: { value: 0.02 } };
function detailTex(kind, S) {
  let sd = kind === 'cheese' ? 71 : 113; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const k = S / 512, nz = fbm(kind === 'cheese' ? 7 : 19);
  const chan = (base, draw) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = `rgb(${base},${base},${base})`; x.fillRect(0, 0, S, S); draw(x); return x.getImageData(0, 0, S, S).data; };
  const wrap = (cx, cy, rad, f) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = cx + ox, Y = cy + oy; if (X + rad < 0 || X - rad > S || Y + rad < 0 || Y - rad > S) continue; f(X, Y); } };
  const dot = (x, v, a, cx, cy, rad) => { x.fillStyle = `rgba(${v},${v},${v},${a})`; wrap(cx, cy, rad, (X, Y) => { x.beginPath(); x.arc(X, Y, rad, 0, TAU); x.fill(); }); };
  const line = (x, v, a, w, pts) => { x.strokeStyle = `rgba(${v},${v},${v},${a})`; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px + ox, py + oy) : x.moveTo(px + ox, py + oy))); x.stroke(); } };
  // the features, once, so the three channels agree
  const holes = [], pores = [], veins = [], cuts = [];
  for (let i = 0, n = kind === 'cheese' ? 34 : 7; i < n; i++) holes.push([r() * S, r() * S, (kind === 'cheese' ? 3 + Math.pow(r(), 2.2) * 34 : 2 + r() * 6) * k]);
  for (let i = 0, n = kind === 'cheese' ? 2200 : 1400; i < n; i++) pores.push([r() * S, r() * S, (0.6 + r() * 1.5) * k, r()]);
  for (let i = 0, n = kind === 'cheese' ? 4 : 5; i < n; i++) { let x = r() * S, y = r() * S, a = r() * TAU; const pts = [[x, y]], w = (kind === 'cheese' ? 0.7 + r() * 1.1 : 0.6 + r() * 0.9) * k; for (let j = 0, m = 50 + r() * 90; j < m; j++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 5 * k; y += Math.sin(a) * 5 * k; pts.push([x, y]); } veins.push([pts, w]); }
  if (kind === 'carved') for (let i = 0; i < 1100; i++) { const x = r() * S, y = r() * S, a = nz(x / S * 3, y / S * 3, 2) * TAU * 1.5 + (r() - 0.5) * 0.5, l = (12 + r() * 20) * k, w = (5 + r() * 6) * k; cuts.push([x, y, Math.cos(a) * l / 2, Math.sin(a) * l / 2, w]); }
  const A = chan(kind === 'cheese' ? 205 : 200, x => {
    for (const [px, py, rad, q] of pores) dot(x, q < 0.5 ? 160 : 236, 0.5, px, py, rad);
    for (const [cx, cy, dx, dy, w] of cuts) { line(x, 186, 0.22, w, [[cx - dx, cy - dy], [cx + dx, cy + dy]]); line(x, 226, 0.25, w * 0.35, [[cx - dx + dy * 0.12, cy - dy - dx * 0.12], [cx + dx + dy * 0.12, cy + dy - dx * 0.12]]); }
    for (const [hx, hy, hr] of holes) { wrap(hx, hy, hr * 1.4, (X, Y) => { const g = x.createRadialGradient(X, Y + hr * 0.18, hr * 0.8, X, Y + hr * 0.18, hr * 1.35); g.addColorStop(0, 'rgba(240,240,240,0.7)'); g.addColorStop(1, 'rgba(240,240,240,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y + hr * 0.18, hr * 1.35, 0, TAU); x.fill(); }); wrap(hx, hy, hr, (X, Y) => { const g = x.createRadialGradient(X, Y - hr * 0.25, 0, X, Y, hr); g.addColorStop(0, 'rgb(64,44,16)'); g.addColorStop(0.75, 'rgb(118,86,40)'); g.addColorStop(1, 'rgb(186,150,96)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, hr, 0, TAU); x.fill(); }); }
  });
  const H = chan(kind === 'cheese' ? 170 : 190, x => {
    for (const [px, py, rad] of pores) dot(x, 120, 0.6, px, py, rad);
    for (const [cx, cy, dx, dy, w] of cuts) { line(x, 165, 0.35, w, [[cx - dx, cy - dy], [cx + dx, cy + dy]]); line(x, 140, 0.3, w * 0.5, [[cx - dx, cy - dy], [cx + dx, cy + dy]]); }
    for (const [hx, hy, hr] of holes) { wrap(hx, hy, hr * 1.45, (X, Y) => { const g = x.createRadialGradient(X, Y, hr * 0.85, X, Y, hr * 1.45); g.addColorStop(0, 'rgba(205,205,205,0.9)'); g.addColorStop(1, 'rgba(205,205,205,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, hr * 1.45, 0, TAU); x.fill(); }); wrap(hx, hy, hr, (X, Y) => { const g = x.createRadialGradient(X, Y, 0, X, Y, hr); g.addColorStop(0, 'rgb(0,0,0)'); g.addColorStop(0.6, 'rgb(60,60,60)'); g.addColorStop(1, 'rgb(190,190,190)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, hr, 0, TAU); x.fill(); }); }
  });
  const V = chan(0, x => { for (const [pts, w] of veins) { if (kind === 'cheese') line(x, 255, 0.12, w * 3.5, pts); line(x, 255, kind === 'cheese' ? 1 : 0.7, w, pts); } });
  const D = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) { D[i * 4] = A[i * 4]; D[i * 4 + 1] = H[i * 4]; D[i * 4 + 2] = V[i * 4]; D[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
  return t;
}
const SURF_VS = `varying vec3 vW, vN, vC;
void main() {
  vec4 p = vec4(position, 1.0); vec3 nn = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
  #endif
  vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * nn);
  #ifdef USE_COLOR
    vC = color;
  #else
    vC = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const SURF_FS = `uniform sampler2D uTex; uniform float uScale, uAlb, uBump, uSheen, uShape, uVeinDark, uT, uHazeK; uniform vec3 uTint, uVein, uHaze;
varying vec3 vW, vN, vC;
void main() {
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z);
  vec3 t = texture2D(uTex, vW.zy * uScale).rgb * w.x + texture2D(uTex, vW.xz * uScale).rgb * w.y + texture2D(uTex, vW.xy * uScale).rgb * w.z;
  // the bump: the height's slope across the pixel tilts the normal (as three.js's bump map)
  vec3 dpx = dFdx(vW), dpy = dFdy(vW); vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);
  vec3 nb = normalize(abs(det) * n - sign(det) * (dFdx(t.g) * r1 + dFdy(t.g) * r2) * uBump);
  vec3 K = normalize(vec3(0.3, 0.85, 0.42)), V = normalize(cameraPosition - vW);
  float rel = clamp(1.0 + 1.1 * (dot(nb, K) - dot(n, K)), 0.35, 1.8);
  float form = mix(1.0, 0.55 + 0.6 * max(dot(n, K), 0.0) + 0.35 * pow(1.0 - abs(dot(V, n)), 3.0), uShape);
  float deep = mix(0.45, 1.0, smoothstep(0.05, 0.55, t.g));
  vec3 col = vC * uTint * mix(1.0, t.r * 1.25, uAlb) * rel * form * deep * (1.0 - uVeinDark * t.b);
  float sp = pow(max(dot(reflect(-V, nb), K), 0.0), 22.0) + 0.25 * pow(1.0 - max(dot(V, nb), 0.0), 5.0);
  col += (vC * 1.6 + 0.012) * uSheen * sp * deep;
  float vm = smoothstep(0.15, 0.85, sin(vW.x * 0.21 + sin(vW.z * 0.17) * 2.0) * sin(vW.z * 0.23 + vW.y * 0.4 + sin(vW.x * 0.13) * 1.5));      // (veins in a seam here and there)
  col += uVein * t.b * vm * (0.7 + 0.3 * sin(uT * 0.9 + dot(vW, vec3(0.6, 0.4, 0.5))));
  col = mix(col, uHaze, (1.0 - exp(-length(cameraPosition - vW) * uHazeK)) * 0.55);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** o: scale (repeats a metre), alb, bump, sheen, shape (how much its own form is shaded, for statues), veinDark, tint, vein (glow colour), side */
function surfMat(tex, o = {}) {
  const m = new THREE.ShaderMaterial({ vertexColors: true, side: o.side || THREE.FrontSide, vertexShader: SURF_VS, fragmentShader: SURF_FS,
    uniforms: { uTex: { value: tex }, uScale: { value: o.scale ?? 0.3 }, uAlb: { value: o.alb ?? 0.85 }, uBump: { value: o.bump ?? 0.04 }, uSheen: { value: o.sheen ?? 0.3 }, uShape: { value: o.shape ?? 0 }, uVeinDark: { value: o.veinDark ?? 0 },
      uTint: { value: new THREE.Vector3(...(o.tint || [1, 1, 1])) }, uVein: { value: new THREE.Vector3(...(o.vein || [0, 0, 0])) }, uT: SH.t, uHaze: SH.haze, uHazeK: o.hazeK != null ? { value: o.hazeK } : SH.hazeK } });
  m.name = 'moonbase ' + (o.name || 'surface'); return m;
}
// Crystal under the cheese: six-sided prisms that are their own light, brightest at the foot, a rim where they turn from
// you, bands along them, a fleck now and then that catches; it breathes slowly. (Instanced; the colour per prism.)
const XTAL_VS = `varying vec3 vW, vN, vCol; varying float vH;
void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vH = position.y;
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor;
  #else
    vCol = vec3(0.1, 0.8, 0.3);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const XTAL_FS = `uniform float uT, uHazeK; uniform vec3 uHaze; varying vec3 vW, vN, vCol; varying float vH;
void main() {
  vec3 V = normalize(cameraPosition - vW), n = normalize(vN); float fr = pow(1.0 - abs(dot(V, n)), 2.0);
  float band = 0.82 + 0.18 * sin(vH * 23.0 + vW.x * 3.0 + vW.z * 2.0), pulse = 0.86 + 0.14 * sin(uT * 1.1 + vW.x * 0.7 + vW.z * 0.9);
  float fl = fract(sin(dot(floor(vW * 9.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453), tw = step(0.965, fl) * (0.5 + 0.5 * sin(uT * 3.0 + fl * 40.0));
  vec3 c = vCol * ((0.22 + 0.95 * (1.0 - vH) * (1.0 - vH)) * band * pulse + 1.15 * fr + 0.7 * smoothstep(0.8, 1.0, vH)) + vec3(0.7, 1.0, 0.8) * tw * 0.55;
  c = mix(c, uHaze, (1.0 - exp(-length(cameraPosition - vW) * uHazeK)) * 0.4);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const xtalMat = () => { const m = new THREE.ShaderMaterial({ vertexShader: XTAL_VS, fragmentShader: XTAL_FS, uniforms: { uT: SH.t, uHaze: SH.haze, uHazeK: SH.hazeK } }); m.name = 'moonbase crystal'; return m; };
// A glow seen from anywhere: a soft disc always facing the camera, added to what is behind it (it lights nothing). drift:
// the motes in the air, each wandering round its own place; core: a bright heart (a drop of glowing cheese).
const HALO_VS = `uniform float uT, uDrift; varying vec2 vUv; varying vec3 vCol;
void main() { vec3 c = instanceMatrix[3].xyz; float s = length(instanceMatrix[0].xyz);
  if (uDrift > 0.0) { float ph = fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 6.2832; c += vec3(sin(uT * 0.11 + ph) * 0.9, sin(uT * 0.07 + ph * 1.7) * 0.5, cos(uT * 0.09 + ph * 2.3) * 0.9) * uDrift; s *= 0.55 + 0.45 * sin(uT * 0.8 + ph * 3.0); }
  vec4 mv = modelViewMatrix * vec4(c, 1.0); mv.xyz += normalize(-mv.xyz) * min(s * 0.5, -mv.z * 0.5); mv.xy += position.xy * s; vUv = position.xy;      // (drawn a little nearer than its place, so the wall behind it does not cut it square)
  #ifdef USE_INSTANCING_COLOR
    vCol = instanceColor;
  #else
    vCol = vec3(0.2);
  #endif
  gl_Position = projectionMatrix * mv; }`;
const HALO_FS = `uniform float uCore; varying vec2 vUv; varying vec3 vCol;
void main() { float d = length(vUv) * 2.0; float g = exp(-d * d * 3.2) * (1.0 - smoothstep(0.75, 1.0, d)) + uCore * exp(-d * d * 60.0); gl_FragColor = vec4(vCol * g, 1.0);
  #include <colorspace_fragment>
}`;
const haloMat = (core = 0, drift = 0) => { const m = new THREE.ShaderMaterial({ vertexShader: HALO_VS, fragmentShader: HALO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: SH.t, uDrift: { value: drift }, uCore: { value: core } } }); m.name = 'moonbase glow'; return m; };

// A sign in the game's serif, cream on dark with a gold rule. Two kinds (the owner, 2026-12-08, of THE WAY DOWN: "notice the
// post and the sign": its post stood in front of the board and cut through the words):
//   a plaque     a small board leaning back on a lectern, its one post BEHIND it, out of the words
//   o.big        a signpost: the board upright between two posts BESIDE it, a cap over it
// o.lit: out on the plain, its wood and brass are lit by the Sun; under the cheese, plain colour (no light there).
let SIGN_M = null;
function plaque(lines, w = 0.9, o = {}) {
  const H = Math.round(70 + lines.length * 46), tex = canvasTex(512, H, (x, W, h) => {
    x.fillStyle = '#16120a'; x.fillRect(0, 0, W, h); x.strokeStyle = '#c9a24e'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, h - 12);
    x.lineWidth = 1.5; x.strokeRect(15, 15, W - 30, h - 30); x.fillStyle = '#c9a24e'; for (const [cx, cy] of [[22, 22], [W - 22, 22], [22, h - 22], [W - 22, h - 22]]) { x.beginPath(); x.arc(cx, cy, 3.5, 0, TAU); x.fill(); }
    x.textAlign = 'center'; lines.forEach((t, i) => { let s = i ? 30 : 40; do { x.font = `${i ? 'italic 400' : '700'} ${s}px "Iowan Old Style", Palatino, Georgia, serif`; s -= 2; } while (x.measureText(t).width > W - 48 && s > 14); x.fillStyle = i ? '#e6d8b0' : '#fff3cf'; x.fillText(t, W / 2, 56 + i * 44); });
  });
  if (!SIGN_M) SIGN_M = {
    wood: [new THREE.MeshBasicMaterial({ color: 0x2a1f10 }), new THREE.MeshStandardMaterial({ color: 0x3a2a16, roughness: 0.75 })],
    brass: [new THREE.MeshBasicMaterial({ color: 0x9a7a34 }), new THREE.MeshStandardMaterial({ color: 0xc9a24e, metalness: 0.8, roughness: 0.35 })],
  };
  const L = o.lit ? 1 : 0, wood = SIGN_M.wood[L], brass = SIGN_M.brass[L];
  const g = new THREE.Group(), hh = w * H / 512, face = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.85, 0.85, 0.85) });
  const board = new THREE.Group();      // (its centre at the origin, facing +z: the face, and a backing board with a rim round it)
  board.add(new THREE.Mesh(new THREE.PlaneGeometry(w, hh).translate(0, 0, 0.031), face), new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, hh + 0.06, 0.05), wood));
  g.add(board);
  if (o.big) {
    const y0 = 0.32, top = y0 + hh + 0.12, px = w / 2 + 0.09;
    board.position.set(0, y0 + hh / 2, 0);
    const posts = [], caps = [];
    for (const s of [-1, 1]) { posts.push(new THREE.BoxGeometry(0.09, top, 0.09).translate(s * px, top / 2, -0.01)); caps.push(new THREE.SphereGeometry(0.06, 10, 6).translate(s * px, top + 0.1, -0.01)); }
    posts.push(new THREE.BoxGeometry(w + 0.36, 0.06, 0.16).translate(0, top + 0.03, -0.01), new THREE.BoxGeometry(w + 0.18, 0.035, 0.07).translate(0, y0 - 0.06, -0.01));      // (the cap over it, a rail under it)
    g.add(new THREE.Mesh(mergeGeometries(posts), wood), new THREE.Mesh(mergeGeometries(caps), brass));
    g.userData.plaque = { w: w + 0.3, top: top + 0.16 };
  } else {
    const tilt = 0.35, yc = 0.3 + Math.cos(tilt) * hh / 2, ny = Math.sin(tilt), nz = Math.cos(tilt);      // (n: the board's face, leaning back)
    board.position.set(0, yc, 0); board.rotation.x = -tilt;
    const py = yc - ny * 0.06 - 0.01, pz = -nz * 0.06;
    g.add(new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(0.06, py, 0.06).translate(0, py / 2, pz), new THREE.BoxGeometry(0.22, 0.03, 0.18).translate(0, 0.015, pz)]), wood));      // (the post, behind the board; a foot)
    g.userData.plaque = { w, top: yc + Math.cos(tilt) * hh / 2 + 0.05 };
  }
  return g;
}

// ---- the great crystals out on the plain: each a cluster of six-sided prisms with pointed ends, leaning out from a big
// one at the heart, at their own angles and lengths; glass you can see into (a fresnel rim, the light inside brightest
// at the foot), a core of light in each, a few flecks that catch as you pass; most the visitors' green, some teal, some
// pale mint, now and then violet. Small ones beside the greater. Two shapes of point: four instanced draws in all, and a
// pool of their own colour on the ground under each. Solid prism by prism. No light of their own: emissive.
const XTAL_HUES = [[0.16, 0.95, 0.42], [0.16, 0.95, 0.42], [0.2, 1.0, 0.5], [0.12, 0.88, 0.36], [0.1, 0.85, 0.78], [0.55, 1.0, 0.78], [0.62, 0.38, 1.0]];
function plainCrystals(P, root, on, pt, ground) {
  let sd = 9157; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const keepOff = [[TUN.x1, (TUN.z0 + TUN.z1) / 2, 9], [PAD.x, PAD.z, PAD.r + 4], [SHAFT.x, SHAFT.z, SHAFT.r + 4], [0, -22, 24], [0, 30, 14], [0, 0, 6]];
  const clusters = [];
  for (const [x, , z, s] of on) {
    clusters.push({ x, z, s, hue: XTAL_HUES[Math.floor(r() * 4)] });
    for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const a = r() * TAU, d = s * (1.3 + r() * 1.1), cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d;
      if (keepOff.some(([kx, kz, kr]) => Math.hypot(cx - kx, cz - kz) < kr)) continue;
      const roll = r(); clusters.push({ x: cx, z: cz, s: s * (0.28 + r() * 0.3), hue: XTAL_HUES[roll < 0.12 ? 6 : roll < 0.3 ? 5 : roll < 0.5 ? 4 : Math.floor(r() * 4)] }); }
  }
  // the unit prism and the glass and its core: src/crystal.js (the same crystal grows on the frames of the sleeping works)
  const shapes = [crystalUnit(0.17), crystalUnit(0.34)];
  const glass = crystalGlass(), core = crystalCore();
  // the prisms, by shape of point: [matrix, colour]
  const items = [[], []], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), tip = new THREE.Vector3();
  for (const cl of clusters) {
    const n = cl.s > 1.6 ? 6 + Math.floor(r() * 4) : 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, d = k ? cl.s * (0.12 + r() * 0.3) : 0, lean = k ? 0.18 + r() * 0.62 : r() * 0.12;
      const rad = cl.s * (k ? 0.08 + r() * 0.13 : 0.24 + r() * 0.06), len = cl.s * (k ? 0.55 + r() * 1.2 : 2.0 + r() * 0.6);
      const bx = cl.x + Math.cos(a) * d, bz = cl.z + Math.sin(a) * d, by = ground(bx, bz) - 0.15 - rad * 0.3;
      ax.set(Math.cos(a) * Math.sin(lean), Math.cos(lean), Math.sin(a) * Math.sin(lean)).normalize(); Q.setFromUnitVectors(up, ax).multiply(T.setFromAxisAngle(up, r() * TAU));
      M.compose(V.set(bx, by, bz), Q, S.set(rad, len, rad));
      const h = cl.hue, j = 0.85 + r() * 0.3, col = new THREE.Color(h[0] * j, Math.min(1, h[1] * (0.9 + r() * 0.15)), h[2] * j);
      items[r() < 0.55 ? 0 : 1].push([M.clone(), col]);
      // solid: the box round the prism from its foot to its point
      tip.copy(ax).multiplyScalar(len).add(V); const pad = rad * 0.9;
      P.obstacles.push({ x0: Math.min(bx, tip.x) - pad, x1: Math.max(bx, tip.x) + pad, z0: Math.min(bz, tip.z) - pad, z1: Math.max(bz, tip.z) + pad, y0: -1, y1: Math.max(by, tip.y) + 0.05, crystal: true });
    }
  }
  const coreM = new THREE.Matrix4(), cS = new THREE.Matrix4().makeScale(0.45, 0.8, 0.45);
  items.forEach((list, s) => {
    if (!list.length) return;
    const shell = new THREE.InstancedMesh(shapes[s], glass, list.length), heart = new THREE.InstancedMesh(shapes[1], core, list.length);
    list.forEach(([m, col], i) => { shell.setMatrixAt(i, m); shell.setColorAt(i, col); heart.setMatrixAt(i, coreM.copy(m).multiply(cS)); heart.setColorAt(i, col.clone().multiplyScalar(0.9)); });
    shell.renderOrder = 3; shell.frustumCulled = heart.frustumCulled = false; shell.name = 'plain crystal'; heart.name = 'plain crystal core';
    root.add(heart, shell);
  });
  // the pool of each cluster's own light on the ground under it (additive: it is the light, it lights nothing)
  const pp = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), clusters.length);
  clusters.forEach((cl, i) => { M.compose(V.set(cl.x, ground(cl.x, cl.z) + 0.03, cl.z), Q.identity(), S.set(1.6 + cl.s * 2.6, 1, 1.6 + cl.s * 2.6)); pp.setMatrixAt(i, M); pp.setColorAt(i, new THREE.Color(cl.hue[0] * 0.28, cl.hue[1] * 0.3, cl.hue[2] * 0.28)); });
  pp.frustumCulled = false; pp.renderOrder = 2; root.add(pp);
}

// Every plaque solid along its board, where it was put (a toy drove through them, 2026-12-05): short boxes along its width.
function solidPlaques(P, root) {
  for (const g of root.children) { const q = g.userData.plaque; if (!q) continue;
    const c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y), n = Math.max(1, Math.round(q.w / 0.4));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * q.w - q.w / 2, x = g.position.x + c * u, z = g.position.z - sn * u, h = q.w / n / 2 + 0.03;
      P.obstacles.push({ x0: x - h, x1: x + h, z0: z - h, z1: z + h, y0: g.position.y - 1, y1: g.position.y + q.top, plaque: true }); }
  }
}

// ---------------------------------------------------------------- the meshes --
/** opts: { lowmem, driven: [vehicle ids], caught: glowing fish caught on Monroe Harbor } */
export function buildMoonBase(P, opts = {}) {
  const low = !!opts.lowmem, Y = CAVE.y, rnd = (s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(404);
  const surface = new THREE.Group(); surface.name = 'mouse base (plain)';
  const cave = new THREE.Group(); cave.name = 'mouse base (under)';
  const r2 = (s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(8128);      // (the cavern's dressing: its own dice, so the rest stays where it was)
  const onFloor = (x, z) => inCave(x, z) ? caveFloor(x, z) - 0.02 : Y;      // (a thing set on the cavern's floor, a little into it)
  // ---- the looks (see surfMat): cheese with its holes and veins of crystal, carved cheese with the chisel's marks, moon rock,
  // polished moon-stone for the plinths; crystal; glows
  const TS = low ? 256 : 512, cheeseT = detailTex('cheese', TS), carvedT = detailTex('carved', TS), DS = THREE.DoubleSide;
  const M = {
    wall: surfMat(cheeseT, { name: 'cheese wall', scale: 0.3, bump: 0.05, sheen: 0.5, vein: [0.06, 0.55, 0.18], side: DS }),
    cut: surfMat(cheeseT, { name: 'cheese cut', scale: 0.36, bump: 0.04, sheen: 0.25, vein: [0.04, 0.3, 0.1], side: DS, hazeK: 0.003 }),
    ceil: surfMat(cheeseT, { name: 'cheese ceiling', scale: 0.24, bump: 0.05, sheen: 0.45, vein: [0.06, 0.5, 0.17] }),
    floor: surfMat(carvedT, { name: 'cheese floor', scale: 0.32, bump: 0.02, sheen: 0.75, alb: 0.5 }),      // (cut level by the mice: their tool marks)
    drip: surfMat(cheeseT, { name: 'stalactite', scale: 1.4, bump: 0.025, sheen: 0.7, shape: 0.6, alb: 0.6, tint: [0.85, 0.82, 0.75] }),
    carved: surfMat(carvedT, { name: 'carved cheese', scale: 0.9, bump: 0.018, sheen: 0.35, shape: 1, alb: 0.6, tint: [1.1, 1.04, 0.92] }),
    rock: surfMat(carvedT, { name: 'moon rock', scale: 0.8, bump: 0.02, sheen: 0.25, shape: 1, alb: 0.6, veinDark: 0.4, tint: [0.95, 1.05, 1.0] }),
    stone: surfMat(carvedT, { name: 'moon-stone', scale: 0.5, bump: 0.006, sheen: 1.1, shape: 0.5, veinDark: 0.6, alb: 0.35, tint: [0.62, 0.68, 0.66] }),
    xtal: xtalMat(), halo: haloMat(), drop: haloMat(1), mote: haloMat(0, 1),
  };
  // ---- where the light comes from, for the baking: crystals along the walls, the garden, the bays, the screens
  const crystals = [];       // [x, y, z, size, tint, plain, hanging]
  const L = [];
  const cl = (x, y, z, size, tint = 0) => { crystals.push([x, y, z, size, tint]); L.push({ x, y: y + size * 0.6, z, r: 1.6 + size * 1.6, k: 0.55 + size * 0.3, c: tint === 1 ? [0.2, 0.9, 0.85] : [0.25, 1.0, 0.35] }); };
  const nWall = low ? 18 : 30;
  for (let i = 0; i < nWall; i++) { const a = i / nWall * TAU + 0.1; const x = CAVE.x + Math.sin(a) * (CAVE.rx - 0.8), z = CAVE.z + Math.cos(a) * (CAVE.rz - 0.8); if (x > CAVE.x && Math.abs(z - 7) < 5) continue; cl(x, onFloor(x, z), z, 0.7 + rnd() * 0.9, i % 4 === 0 ? 1 : 0); }
  for (let x = TUN.x0 + 2; x < TUN.open; x += low ? 5 : 3.2) for (const z of [TUN.z0 + 0.35, TUN.z1 - 0.35]) cl(x, rampH(x), z, 0.35 + rnd() * 0.3);
  for (const b of PIECES.bays) cl(b.x + Math.sin(b.a) * 1.6, onFloor(b.x + Math.sin(b.a) * 1.6, b.z + Math.cos(b.a) * 1.6), b.z + Math.cos(b.a) * 1.6, 0.5, 1);
  L.push({ x: POND.x, y: Y + 1.5, z: POND.z, r: 6, k: 1.2, c: [0.25, 0.95, 0.8] });                       // the pond of light
  L.push({ x: SHAFT.x, y: Y + 5, z: SHAFT.z, r: 6, k: 0.8, c: [0.7, 0.85, 1.0] });                      // the sky down the shaft
  L.push({ x: PIECES.desk.x, y: Y + 1.5, z: PIECES.desk.z, r: 4, k: 0.9, c: [0.4, 1.0, 0.8] });          // the screens
  L.push({ x: DAIS.x, y: Y + 4, z: DAIS.z, r: 6, k: 1.1, c: [1.1, 0.95, 0.6] });                        // the monument, lit warm
  L.push({ x: (PIECES.lifter.x + PIECES.gothic.x) / 2 + 6, y: Y + 3.5, z: 9, r: 9, k: 0.55, c: [1.0, 0.85, 0.5] });      // the hall, a warm wash over the statues
  const ART = [PIECES.lifter, PIECES.gothic, PIECES.sunday, PIECES.bedroom, PIECES.cairn, ...PIECES.lions];      // (each statue in a pool of warm glow, as in a gallery)
  for (const a of ART) L.push({ x: a.x + 0.6, y: Y + 3.2, z: a.z + 0.6, r: 3.0, k: 0.75, c: [1.0, 0.82, 0.5] });
  const cheese = 0xe9c56a;
  // where the cavern is clear of things hanging (the shaft, the way in from the tunnel)
  const clearAbove = (x, z, m = 0) => Math.hypot(x - SHAFT.x, z - SHAFT.z) > SHAFT.r + 1 + m && Math.hypot(x - PORTAL.x, z - PORTAL.z) > 5.5 + m;
  // crystals hanging from the ceiling, here and there, points down
  for (let i = 0, n = low ? 4 : 9; i < n; i++) { let x, z, tries = 0; do { const a = r2() * TAU, d = 0.25 + Math.sqrt(r2()) * 0.6; x = CAVE.x + Math.sin(a) * CAVE.rx * d; z = CAVE.z + Math.cos(a) * CAVE.rz * d; } while (!clearAbove(x, z, 1.5) && ++tries < 20);
    const s = 0.5 + r2() * 0.5, y = caveCeil(x, z); crystals.push([x, y, z, s, i % 3 === 2 ? 1 : 0, false, true]); L.push({ x, y: y - s, z, r: 1.4 + s * 1.6, k: 0.6 + s * 0.3, c: i % 3 === 2 ? [0.2, 0.9, 0.85] : [0.25, 1.0, 0.35] }); }
  // the stalactites, before anything is baked: some of them drip glowing cheese, and the drips light the stone round them
  const stal = [], drips = [];
  for (let i = 0, n = low ? 40 : 95; i < n; i++) {
    const a = r2() * TAU, d = Math.sqrt(r2()) * 0.92, x = CAVE.x + Math.sin(a) * CAVE.rx * d, z = CAVE.z + Math.cos(a) * CAVE.rz * d; if (!clearAbove(x, z)) continue;
    const roll = r2(), kind = roll < 0.48 ? 'cone' : roll < 0.64 ? 'straw' : roll < 0.8 ? 'curtain' : 'cluster';
    const h = kind === 'straw' ? 0.8 + r2() * 1.4 : kind === 'curtain' ? 0.6 + r2() * 0.8 : 0.5 + r2() * 1.5, r = kind === 'straw' ? 0.05 + r2() * 0.04 : 0.14 + r2() * 0.3;
    const s = { x, z, top: caveCeil(x, z), h, r, kind, yaw: r2() * TAU }; stal.push(s);
    if ((kind === 'cone' || kind === 'straw') && drips.length < (low ? 5 : 12) && r2() < 0.35) { const tip = s.top - h; const fy = caveFloor(x, z); drips.push(s.drip = { x, z, tip, fy, fall: Math.sqrt(2 * (tip - fy) / 1.62), grow: 1.6 + r2() * 1.6, wait: r2() * 5, ph: r2() * 9 }); L.push(s.lit = { x, y: tip, z, r: 1.3, k: 0.45, c: [0.75, 1.0, 0.35] }); }
  }

  // ---- the cavern: floor, wall, ceiling
  {
    // the floor: caveFloor, on a grid fine enough for its pits (a smooth mesh, indexed: no more to draw than the flat one was)
    const fg = new THREE.PlaneGeometry(CAVE.rx * 2 + 1, CAVE.rz * 2 + 1, low ? 84 : 140, low ? 102 : 170); fg.rotateX(-Math.PI / 2); fg.translate(CAVE.x, 0, CAVE.z);
    { const fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, caveFloor(fp.getX(i), fp.getZ(i)) + 0.003); }
    { const fp = fg.attributes.position, ix = fg.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) { let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += fp.getX(ix[i + k]) / 3; mz += fp.getZ(ix[i + k]) / 3; } if (Math.hypot(mx - POND.x, mz - POND.z) > POND.r - 0.4) keep.push(ix[i], ix[i + 1], ix[i + 2]); } fg.setIndex(keep); }      // (a hole for the pond: the fish are under the floor's level)
    // its colours: the pits darker towards their bottoms, their lips and the lumps a little lighter, the ways a little darker
    // and smoother (worn), the foot of the wall darker where it rises
    const fparts = { pit: 0, way: 0 };
    const ftint = (x, y, z) => { const rel = floorRelief(x, z, fparts), k = Math.max(0.5, Math.min(1.25, 1 + fparts.pit * 4.5 + (rel - fparts.pit) * 1.6)) * (1 - 0.12 * fparts.way); return [k, k * 0.98, k * 0.94]; };
    cave.add(new THREE.Mesh(bake(fg, 0xcaa553, L, 0.05, true, ftint, -1), M.floor));
    // crumbs and rubble here and there: thrown up round the pits' lips and along the foot of the wall, a few loose on the floor
    // (none on the ways, none where things stand; too small to stop a toy)
    { const crumbs = [], F = floorKit(), n = low ? 70 : 170;
      for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
        let x, z; const k = r2();
        if (k < 0.4 && F.pits.length) { const [px, pz, pr] = F.pits[Math.floor(r2() * F.pits.length)], a = r2() * TAU, d = pr * (1.0 + r2() * 0.45); x = px + Math.sin(a) * d; z = pz + Math.cos(a) * d; }
        else if (k < 0.75) { const a = r2() * TAU, d = 0.9 + r2() * 0.08; x = CAVE.x + Math.sin(a) * CAVE.rx * d; z = CAVE.z + Math.cos(a) * CAVE.rz * d; }
        else { const a = r2() * TAU, d = Math.sqrt(r2()) * 0.85; x = CAVE.x + Math.sin(a) * CAVE.rx * d; z = CAVE.z + Math.cos(a) * CAVE.rz * d; }
        if (!inCave(x, z) || x > TUN.bottom - 3 || F.flat.some(([fx, fz, fr]) => Math.hypot(x - fx, z - fz) < fr + 0.3) || F.ways.some(w => F.segD(x, z, w) < 1.4)) continue;
        const sz = 0.025 + r2() * r2() * 0.07, g = new THREE.IcosahedronGeometry(sz, 0); g.scale(1 + r2() * 0.5, 0.55 + r2() * 0.3, 1 + r2() * 0.4); g.rotateY(r2() * TAU);
        crumbs.push(g.translate(x, caveFloor(x, z) + sz * 0.25, z)); i++;
      }
      if (crumbs.length) cave.add(new THREE.Mesh(bake(merge(crumbs), 0xd9b864, L, 0.06, true, null, 0), M.floor)); }
    // the wall: an ellipse of cheese from the floor up past the ceiling, bulging and pocked, leaning in at the top. Open where
    // the tunnel comes in, its two edges standing straight on the tunnel's own walls (it ran across the way in, drawn); kept
    // back from the errands board.
    const aA = Math.acos((TUN.z1 - CAVE.z) / CAVE.rz), aB = Math.acos((TUN.z0 - CAVE.z) / CAVE.rz), aM = (aA + aB) / 2, aH = (aB - aA) / 2;
    const N = low ? 120 : 180, R = low ? 8 : 14, angs = [aA, aB];
    for (let i = 0; i <= N; i++) { const a = i / N * TAU; if (a > aA - 0.004 && a < aB + 0.004) continue; angs.push(a); }
    angs.sort((p, q) => p - q);
    const pos = [], idx = [], brd = PIECES.board, wpk = []; for (let i = 0, n = low ? 14 : 30; i < n; i++) wpk.push([r2() * TAU, 0.25 + r2() * 0.55, 0.9 + r2() * 1.3, 0.025 + r2() * 0.04]);
    for (const a of angs) {
      const bx = Math.sin(a) * CAVE.rx, bz = Math.cos(a) * CAVE.rz, u = Math.min(1, Math.max(0, (Math.abs(a - aM) - aH) / 0.35)), damp = u * u * (3 - 2 * u), nearB = Math.hypot(CAVE.x + bx - brd.x, CAVE.z + bz - brd.z) < 5;
      for (let j = 0; j <= R; j++) { const t = j / R; let w = 1 + damp * (0.06 * cnoise(a * 4, t * 2, 2) + 0.035 * (cnoise(a * 13 + 5, t * 6, 2) - 0.5) - 0.08 * t * t); if (nearB) w = Math.max(w, 0.99);
        if (!nearB) for (const [pa, pt, pr, pd] of wpk) { const q = 1 - (((a - pa) * 28) ** 2 + ((t - pt) * 5) ** 2) / (pr * pr); if (q > 0) w += damp * pd * Math.sqrt(q); }      // (bubbles in the wall)
        const x = CAVE.x + bx * w, z = CAVE.z + bz * w; pos.push(x, Y + (caveCeil(x, z) + 0.25 - Y) * t, z); }
    }
    for (let i = 0; i < angs.length - 1; i++) { if (angs[i] === aA && angs[i + 1] === aB) continue; for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setIndex(idx);
    cave.add(new THREE.Mesh(bake(wg, cheese, L, 0.05, true, null, -1), M.wall));
    // the ceiling: lumpy, hanging lower here and there, a vault over the way in; a round hole for the shaft
    const CW = CAVE.rx * 2 + 2, CD = CAVE.rz * 2 + 2, CNX = low ? 56 : 84, CNZ = low ? 68 : 100;
    const cg = new THREE.PlaneGeometry(CW, CD, CNX, CNZ); cg.rotateX(Math.PI / 2); cg.translate(CAVE.x, 0, CAVE.z);
    // (and great bubbles in it, up into the cheese, deeper than the plan's ceiling: nothing reaches up there)
    const bub = []; for (let i = 0, n = low ? 18 : 40; i < n; i++) { const a = r2() * TAU, d = Math.sqrt(r2()) * 0.85, x = CAVE.x + Math.sin(a) * CAVE.rx * d, z = CAVE.z + Math.cos(a) * CAVE.rz * d; if (Math.hypot(x - PORTAL.x, z - PORTAL.z) > 7 && Math.hypot(x - SHAFT.x, z - SHAFT.z) > SHAFT.r + 3) bub.push([x, z, 1.5 + r2() * 2.2, 0.4 + r2() * 1.0]); }
    // (the ceiling as drawn: the plan's, a little lumpier, and the bubbles up into it)
    const ceilY = (x, z) => { let y = caveCeil(x, z) + 0.2 * (cnoise(x * 0.45 + 11, z * 0.45 + 3, 2) - 0.5); for (const [bx, bz, br, bd] of bub) { const q = 1 - ((x - bx) ** 2 + (z - bz) ** 2) / (br * br); if (q > 0) y += bd * Math.sqrt(q); } return y; };
    const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setY(i, ceilY(cp.getX(i), cp.getZ(i)));
    // The highest the drawn ceiling comes anywhere over a round of radius rad at (x, z): each spot's cell of the grid, its four
    // corners (a triangle of it lies between its corners, so none of it is higher than they are).
    const cx0 = CAVE.x - CW / 2, cz0 = CAVE.z - CD / 2, cdx = CW / CNX, cdz = CD / CNZ;
    const ceilTop = (x, z, rad) => { let m = -Infinity; for (let k = 0; k <= 12; k++) { const a = k / 12 * TAU, px = x + (k ? Math.sin(a) * rad : 0), pz = z + (k ? Math.cos(a) * rad : 0), i = Math.floor((px - cx0) / cdx), j = Math.floor((pz - cz0) / cdz);
      for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) m = Math.max(m, ceilY(cx0 + (i + di) * cdx, cz0 + (j + dj) * cdz)); } return m; };
    const cgi = cg.index.array, keep = []; for (let i = 0; i < cgi.length; i += 3) { let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += cp.getX(cgi[i + k]) / 3; mz += cp.getZ(cgi[i + k]) / 3; } if (Math.hypot(mx - SHAFT.x, mz - SHAFT.z) > SHAFT.r - 0.2) keep.push(cgi[i], cgi[i + 1], cgi[i + 2]); }
    cg.setIndex(keep);
    cave.add(new THREE.Mesh(bake(cg, 0xd8b45e, L, 0.035, true, null, -1), M.ceil));
    // the stalactites: cones of cheese, lumpy and ringed where they dripped; thin straws; curtains (a fold of it, flattened);
    // clusters of three. Each hangs from the ceiling as it is drawn, its root carried up into it past the highest the ceiling
    // comes anywhere over it, and closed there. (They hung from the plan's ceiling, sunk 0.2 into it: under the drawn one's
    // lumps and bubbles, up to a metre and a half higher, their open tops showed as flat rims under it, with a gap over them.
    // The owner, 2026-12-09: "stalactites don't touch the ceiling properly.")
    const st = [], seg = low ? 7 : 10, rows = low ? 7 : 11;
    const icicle = (x, z, top, h, r, sx = 1, sz = 1, yaw = 0) => {
      const root = Math.max(0.2, ceilTop(x, z, r * Math.max(sx, sz) * 1.15) - top + 0.15) + 0.004 * (st.length % 4);      // (how far up into the ceiling; its closed top a few millimetres off its neighbours', up in the cheese where a cluster's meet)
      const r0 = r * (1 + 0.16 * Math.sin(x * 3 + z)), pts = [new THREE.Vector2(0, root), new THREE.Vector2(r0, root)]; for (let j = 0; j <= rows; j++) { const t = j / rows; pts.push(new THREE.Vector2(j === rows ? 0 : r * Math.pow(1 - t, 0.85) * (1 + 0.16 * Math.sin(t * 11 + x * 3 + z) * (1 - t)), -t * h)); }
      const g = new THREE.LatheGeometry(pts.reverse(), seg); g.scale(sx, 1, sz); g.rotateY(yaw);
      const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const px = p.getX(k), py = p.getY(k), pz = p.getZ(k); if (px * px + pz * pz < 1e-8) continue; const f = 1 + 0.3 * (cnoise((px + x) * 3 + py * 2, (pz + z) * 3 - py * 2, 2) - 0.5); p.setXYZ(k, px * f, py, pz * f); }
      st.push(g.translate(x, top, z));
    };
    for (const s of stal) {
      s.top = ceilY(s.x, s.z);      // (hung from the drawn ceiling: its drip, and the drip's glow, with it)
      if (s.drip) { s.drip.tip = s.top - s.h; s.drip.fall = Math.sqrt(2 * Math.max(0.1, s.drip.tip - s.drip.fy) / 1.62); s.lit.y = s.drip.tip; }
      const { x, z, top, h, r } = s;
      if (s.kind === 'curtain') icicle(x, z, top, h, r, 2.2, 0.35, s.yaw);
      else if (s.kind === 'cluster') { icicle(x, z, top, h, r); for (let k = 0; k < 2; k++) { const a = s.yaw + k * 2.4, o = r * 0.9; icicle(x + Math.cos(a) * o, z + Math.sin(a) * o, ceilY(x + Math.cos(a) * o, z + Math.sin(a) * o), h * (0.35 + 0.3 * k), r * 0.55); } }
      else icicle(x, z, top, h, r);
      const k = r * 0.6 * (s.kind === 'curtain' ? 2.2 : 1); P.obstacles.push({ x0: x - k, x1: x + k, z0: z - k, z1: z + k, y0: top - h + 0.15, y1: top + 0.3 });
    }
    cave.add(new THREE.Mesh(bake(merge(st), 0xe0bb60, L, 0.06, false, null, 1.0), M.drip));
    // and the crystals hanging from it, up into it as they are (they hung from the plan's ceiling too)
    for (const c of crystals) if (c[6]) c[1] = ceilTop(c[0], c[2], 0.35 * c[3]) + 0.05;
  }
  // ---- the tunnel: walls, roof, the floor of the ramp drawn; the open cut's sides, a kerb along its top
  {
    // The cut through the cheese, seen from the plain (the owner, 2026-12-05: it "should not look like orange paint"): a crust of
    // grey dust on top, under it the rind, darker and waxy, and then the cheese, pale gold and full of holes. Its walls in
    // rows at those depths, so the bands are clean; the holes the cheese's own look (surfMat).
    const wallsG = [], bandG = [], n = 52, RIND = -0.08, DUST = 0.14;
    const wall = (zs, y0f, y1f, ys, out) => {
      const pos = [], uv = [], idx = [], m = ys.length, xs = ringX(zs);      // (from where the cavern's wall stands, so the two meet)
      for (let i = 0; i <= n; i++) { const x = xs + (TUN.x1 - xs) * i / n, lo = y0f(x), hi = y1f(x);
        for (let j = 0; j < m; j++) { const y = Math.max(lo, Math.min(hi, ys[j](lo, hi))); pos.push(x, y, zs); uv.push(x * 0.36, y * 0.36); }
        if (i < n) for (let j = 0; j < m - 1; j++) { const k = i * m + j; idx.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); out.push(g);
    };
    const topOf = x => x > TUN.open ? 0.42 : -1.25;
    for (const zs of [TUN.z0, TUN.z1]) {
      wall(zs, x => rampH(x) - 0.4, x => Math.min(topOf(x), RIND), [0, 0.06, 0.14, 0.25, 0.4, 0.6, 0.8, 1].map(f => (lo, hi) => lo + (hi - lo) * f), wallsG);
      wall(zs, () => RIND, x => Math.max(RIND, topOf(x)), [() => RIND, () => 0.0, () => DUST, () => 0.3, (lo, hi) => hi], bandG);
    }
    const band = (x, y) => y > DUST + 0.02 ? [0.5, 0.49, 0.47] : y > 0.02 ? [0.62, 0.27, 0.07] : [0.46, 0.2, 0.05];      // (the dust grey, the rind a deep brown-orange, darker at its foot)
    const lit = L.concat([{ x: TUN.x1, y: 4, z: 7, r: 14, k: 1.6, c: [1, 0.95, 0.85] }]);
    // the face of the cut over the tunnel's mouth: cheese below the rind, the bands above it, crisp (it was one box, one
    // smear from dust grey down to orange)
    // (its top is the bands' bottom, its ends in the cheese past the tunnel's walls: not drawn)
    wallsG.push(boxLess(new THREE.BoxGeometry(0.4, 1.52, TUN.z1 - TUN.z0 + 1, 1, 6, 8), 'py', 'pz', 'nz').translate(TUN.open - 0.2, (-1.6 + RIND) / 2, (TUN.z0 + TUN.z1) / 2));
    surface.add(new THREE.Mesh(bake(merge(wallsG), cheese, lit, 0.18, true), M.cut));      // (the cheese's own look, its holes, veins and sheen: surfMat)
    // (without the faces that lie on another, unseen: the tops under the steel caps, the face's foot on the cheese below it
    // and its ends inside the kerbs. Each kerb stands 4 mm back from the cut's wall, its inner side behind the wall's bands
    // (it shows only where they slope off over the tunnel's mouth), and reaches a little under the plain, its rows where they
    // were, so its foot is not drawn on it.)
    const lips = [boxLess(new THREE.BoxGeometry(0.4, 0.42 - RIND, TUN.z1 - TUN.z0 + 1, 1, 12, 1), 'py', 'ny', 'pz', 'nz').translate(TUN.open - 0.2, (0.42 + RIND) / 2, (TUN.z0 + TUN.z1) / 2)];      // the face over the mouth
    for (const [z0, z1] of [[TUN.z0 - 0.5, TUN.z0], [TUN.z1, TUN.z1 + 0.5]]) lips.push(boxLess(new THREE.BoxGeometry(TUN.x1 - TUN.open + 0.6, 0.56, z1 - z0, 8, 4, 1), 'py').translate((TUN.x1 + TUN.open) / 2 - 0.3, 0.14, (z0 + z1) / 2 + (z0 < TUN.z0 ? -0.004 : 0.004)));      // the kerb on the plain
    surface.add(new THREE.Mesh(bake(merge([...bandG, ...lips]), 0xffffff, lit, 0.35, false, (x, y) => band(x, y)), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    const rf = new THREE.PlaneGeometry(TUN.open - TUN.x0, TUN.z1 - TUN.z0 + 1, 24, 4); rf.rotateX(Math.PI / 2); rf.translate((TUN.open + TUN.x0) / 2, -1.25, (TUN.z0 + TUN.z1) / 2);
    cave.add(new THREE.Mesh(bake(rf, 0xd0ad5a, L.concat([{ x: TUN.open, y: -1, z: 7, r: 6, k: 0.9, c: [1, 0.95, 0.85] }]), 0.06), M.ceil));      // (the roof, meeting the cavern's vault at the far end: caveCeil)
    const fl = new THREE.PlaneGeometry(TUN.x1 - TUN.x0, TUN.z1 - TUN.z0, 64, 8); fl.rotateX(-Math.PI / 2); const fp = fl.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + (TUN.x1 + TUN.x0) / 2; fp.setXYZ(i, x, rampH(x) + 0.008, fp.getZ(i) + (TUN.z0 + TUN.z1) / 2); }      // (a hair over the cavern's floor where they overlap)
    // the ramp's deck: cheese packed hard, ribbed across for grip, two worn lanes where the carts run, darker at its edges
    // (it was plain tan, and read as a leftover slab: the owner, 2026-12-05)
    const deck = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = 215 + Math.random() * 40 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 16},0.3)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      for (const lane of [0.3, 0.7]) { const gr = x.createLinearGradient(0, h * (lane - 0.09), 0, h * (lane + 0.09)); gr.addColorStop(0, 'rgba(90,70,40,0)'); gr.addColorStop(0.5, 'rgba(90,70,40,0.14)'); gr.addColorStop(1, 'rgba(90,70,40,0)'); x.fillStyle = gr; x.fillRect(0, h * (lane - 0.09), w, h * 0.18); }
      for (let k = 0; k < 4; k++) { const u = (k + 0.5) * w / 4; x.fillStyle = 'rgba(70,52,26,0.4)'; x.fillRect(u - 4, h * 0.06, 8, h * 0.88); x.fillStyle = 'rgba(255,248,230,0.5)'; x.fillRect(u + 5, h * 0.06, 3, h * 0.88); }
      const eg = (y0, y1) => { const gr = x.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(60,44,20,0.6)'); gr.addColorStop(1, 'rgba(60,44,20,0)'); x.fillStyle = gr; x.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); };
      eg(0, h * 0.08); eg(h, h * 0.92);
    });
    deck.colorSpace = THREE.NoColorSpace; deck.wrapS = THREE.RepeatWrapping; deck.repeat.set((TUN.x1 - TUN.x0) / 2, 1);
    surface.add(new THREE.Mesh(bake(fl, 0xc9a557, L.concat([{ x: TUN.x1, y: 4, z: 7, r: 14, k: 1.6, c: [1, 0.95, 0.85] }]), 0.16, false), new THREE.MeshBasicMaterial({ vertexColors: true, map: deck })));
    // steel along the top of the cut: a cap on each kerb, a lintel over the mouth, a plate where the deck meets the plain,
    // and small green lamps set in the caps down the way (bright colour, no light of their own)
    { const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.7, roughness: 0.32, emissive: 0x1a2026, emissiveIntensity: 1 }), st = [], studs = [], len = TUN.x1 - TUN.open + 0.6;
      for (const [z0, z1] of [[TUN.z0 - 0.5, TUN.z0], [TUN.z1, TUN.z1 + 0.5]]) {
        st.push(new THREE.BoxGeometry(len + 0.04, 0.05, z1 - z0 + 0.06).translate((TUN.x1 + TUN.open) / 2 - 0.3, 0.445, (z0 + z1) / 2));
        const inner = z0 < TUN.z0 ? z1 : z0; st.push(boxLess(new THREE.BoxGeometry(len, 0.16, 0.04), z0 < TUN.z0 ? 'nz' : 'pz').translate((TUN.x1 + TUN.open) / 2 - 0.3, 0.36, inner + (z0 < TUN.z0 ? 0.02 : -0.02)));      // (its back on the cut's wall: not drawn)
        for (let x = TUN.open + 0.6; x < TUN.x1 - 0.3; x += 1.5) studs.push(new THREE.BoxGeometry(0.22, 0.03, 0.1).translate(x, 0.475, (z0 + z1) / 2));
      }
      st.push(new THREE.BoxGeometry(0.5, 0.05, TUN.z1 - TUN.z0 + 1.06).translate(TUN.open - 0.2, 0.445, (TUN.z0 + TUN.z1) / 2));
      st.push(new THREE.BoxGeometry(0.06, 0.16, TUN.z1 - TUN.z0 + 0.992).translate(TUN.open + 0.02, 0.36, (TUN.z0 + TUN.z1) / 2));      // (its ends just inside the kerbs, not on their outer faces)
      st.push(boxLess(new THREE.BoxGeometry(0.36, 0.03, TUN.z1 - TUN.z0), 'pz', 'nz').translate(TUN.x1 - 0.18, 0.012, (TUN.z0 + TUN.z1) / 2));      // (its ends on the cut's walls: not drawn)
      surface.add(new THREE.Mesh(mergeGeometries(st), steel), new THREE.Mesh(mergeGeometries(studs), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.0, 0.55) }))); }
    // a sign at the head of the ramp, in the mice's own hand
    const sign = plaque(['THE WAY DOWN', 'mice only (and friends)'], 1.6, { big: true, lit: true }); sign.position.set(TUN.x1 + 1.4, 0, TUN.z1 + 1.6); sign.rotation.y = Math.PI / 2 - 0.5; surface.add(sign);
  }
  // ---- the shaft: its wall, and a lip on the plain
  {
    const sh = new THREE.CylinderGeometry(SHAFT.r, SHAFT.r, 3.8, 32, 3, true); sh.translate(SHAFT.x, -1.7, SHAFT.z);
    cave.add(new THREE.Mesh(bake(sh, cheese, L.concat([{ x: SHAFT.x, y: 1, z: SHAFT.z, r: 4, k: 1.4, c: [0.8, 0.9, 1] }]), 0.15), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    const lip = new THREE.TorusGeometry(SHAFT.r + 0.25, 0.28, 8, 40); lip.rotateX(Math.PI / 2); lip.translate(SHAFT.x, 0.02, SHAFT.z);
    surface.add(new THREE.Mesh(lip, new THREE.MeshStandardMaterial({ color: 0xe2c06a, roughness: 0.9, emissive: 0x4a3410, emissiveIntensity: 0.5 })));
  }
  // ---- the landing pad on the plain: a disc with a ring of green lamps
  {
    const pad = new THREE.CylinderGeometry(PAD.r, PAD.r + 0.1, 0.1, 48); pad.translate(PAD.x, 0.04, PAD.z);
    const padT = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#2b2f36'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7cff9e'; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h / 2, w * 0.4, 0, TAU); x.stroke(); x.fillStyle = '#7cff9e'; x.font = '700 120px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', w / 2, h / 2 + 6); });
    surface.add(new THREE.Mesh(pad, [new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: padT, emissiveMap: padT, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: 0x3a3f46 })]));
    const lamps = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; lamps.push(new THREE.SphereGeometry(0.09, 8, 6).translate(PAD.x + Math.sin(a) * (PAD.r - 0.1), 0.14, PAD.z + Math.cos(a) * (PAD.r - 0.1))); }
    surface.add(new THREE.Mesh(mergeGeometries(lamps), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 0.9) })));
    const s = plaque(['LANDING PAD', 'errands in, errands out'], 1.2, { big: true, lit: true }); s.position.set(PAD.x + PAD.r + 0.9, 0, PAD.z - 1.2); s.rotation.y = Math.PI / 2 + 0.3; surface.add(s);
  }
  // ---- the hangar: the bays (pads, a green ring each), crates of cheese, a sign
  {
    const pads = [], rings = [];
    for (const b of PIECES.bays) { pads.push(new THREE.CylinderGeometry(1.0, 1.05, 0.06, 28).translate(b.x, Y + 0.03, b.z)); const r = new THREE.TorusGeometry(0.95, 0.035, 5, 32); r.rotateX(Math.PI / 2); r.translate(b.x, Y + 0.065, b.z); rings.push(r); }
    cave.add(new THREE.Mesh(bake(merge(pads), 0x5a6068, L, 0.25, false), basic));
    cave.add(new THREE.Mesh(mergeGeometries(rings), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 2.0, 0.8) })));
    const wheels = []; for (const [x, z] of PIECES.crates) for (let k = 0; k < 3; k++) wheels.push(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 18).translate(x + (k % 2) * 0.08, Y + 0.15 + k * 0.31, z - (k % 2) * 0.06));      // wheels of cheese, stacked
    cave.add(new THREE.Mesh(bake(merge(wheels), 0xf0cc6a, L, 0.3, false, null, 0.6), M.carved));
    const s = plaque(['THE HANGAR', 'saucers in for the night'], 1.4, { big: true }); s.position.set(SHAFT.x + 6, onFloor(SHAFT.x + 6, SHAFT.z + 7.5), SHAFT.z + 7.5); s.rotation.y = Math.PI + 0.6; cave.add(s);
  }
  // ---- the control room: a curved desk of screens, and the board of the day's errands on the wall
  {
    const D = PIECES.desk, parts = [], scr = [];
    for (let i = 0; i < 7; i++) { const a = -0.75 + i * 0.25, x = D.x + Math.sin(a + Math.PI / 2) * -1.3 + 1.9, z = D.z + Math.sin(a) * 3.2; const e = (i % 2) * 0.005; parts.push(boxLess(new THREE.BoxGeometry(0.8, 0.8 + e, 0.9), 'ny').rotateY(-a * 0.6).translate(x, Y + 0.4 + e / 2, z)); scr.push(new THREE.PlaneGeometry(0.62, 0.36).rotateY(Math.PI / 2 - a * 0.6).rotateZ(0).translate(x - 0.35, Y + 1.02, z)); }      // (where two blocks meet, their tops not in one plane: every other a few millimetres higher; their feet on the floor, not drawn)
    cave.add(new THREE.Mesh(bake(merge(parts), 0x4a5058, L, 0.3, false), basic));
    const scrT = canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#041a10'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3cff8a'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w * 0.5, h * 0.55, 14 + i * 14, 0, TAU); x.globalAlpha = 0.4; x.stroke(); } x.globalAlpha = 1; x.fillStyle = '#9fffc4'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(30 + (i * 73) % 200, 30 + (i * 41) % 110, 3, 0, TAU); x.fill(); } x.font = 'bold 16px ui-monospace, Menlo, monospace'; x.fillText('ERRANDS 14', 10, 18); });
    cave.add(new THREE.Mesh(mergeGeometries(scr), new THREE.MeshBasicMaterial({ map: scrT, color: new THREE.Color(1.3, 1.3, 1.3), side: THREE.DoubleSide })));
    const boardT = canvasTex(768, 448, (x, w, h) => { x.fillStyle = '#0d1410'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3cff8a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#7cffae'; x.font = 'bold 44px ui-monospace, Menlo, monospace'; x.fillText('ERRANDS TODAY', 34, 70); x.font = '30px ui-monospace, Menlo, monospace'; ['CHEESE TO THE GARDEN ..... OUT', 'MOON ROCKS TO THE HALL ... DONE', 'FLOWERS TO THE MUSEUM .... OUT', 'THE CARRIER ............. HERE', 'THE ART ............. UNLOADING', 'THE VISITOR ........ OUR FRIEND'].forEach((t, i) => x.fillText(t, 34, 132 + i * 50)); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.45), new THREE.MeshBasicMaterial({ map: boardT, color: new THREE.Color(1.15, 1.15, 1.15) })); board.position.set(PIECES.board.x + 0.6, Y + 2.6, PIECES.board.z); board.rotation.y = Math.PI / 2; cave.add(board);
  }
  // ---- the sculptures
  const fig = mouseFigure(), mouse = (pitch, s, x, y, z, yaw, headUp = 0) => {
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), new THREE.Vector3(s, s, s));
    const b = fig.body.clone().applyMatrix4(M), h = fig.head.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...NECK), new THREE.Quaternion().setFromEuler(new THREE.Euler(-headUp, 0, 0)), new THREE.Vector3(1, 1, 1)).premultiply(M));
    const t = fig.tail.clone().applyMatrix4(new THREE.Matrix4().makeTranslation(...TAIL_AT).premultiply(M));      // (its tail, apart in the figure now: src/moonmice.js)
    for (const g of [b, h, t]) g.deleteAttribute('color');
    return [b, h, t];
  };
  const carved = [], rock = [], stone = [], plaques = [];
  // A plinth of polished moon-stone with its mouldings (it was a plain box): a base, a cyma up to the die, a cornice under
  // the top. Four-sided, its edges crisp (a lathe of four, turned square). No underside: it stands on the floor (drawn a
  // hair over its foot), and on the dais its foot lay on the dais's own.
  const plinth = (x, z, w, h) => {
    const s = w / 2 * Math.SQRT2, b = Math.min(0.12, h * 0.24), c = Math.min(0.1, h * 0.2);
    const prof = [[1.14, 0], [1.14, b * 0.55], [1.08, b * 0.72], [1.04, b], [0.97, b * 1.25], [0.95, b * 1.45], [0.95, h - c * 1.5], [0.99, h - c * 1.2], [1.05, h - c * 0.85], [1.1, h - c * 0.55], [1.1, h], [0, h]];
    stone.push(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * s, y)), 4, Math.PI / 4).translate(x, Y, z));
  };
  // The rough of the block a statue was cut from, left round its feet: a lump, chiselled flat on top (it reads as carved).
  const hewn = (list, x, z, y, rx, h, rz = rx * 0.85) => {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), f = 1 + 0.28 * (cnoise(px * 2.3 + x, pz * 2.3 + py * 1.7 + z, 2) - 0.5); p.setXYZ(i, px * rx * f, Math.max(0, Math.min(0.82, py)) * h / 0.82, pz * rz * f); }
    list.push(g.translate(x, y - 0.02, z));
  };
  const pl = (lines, x, z, yaw) => { const p = plaque(lines, 1.0); p.position.set(x, onFloor(x, z), z); p.rotation.y = yaw; cave.add(p); plaques.push(p); };
  {
    const P2 = PIECES;
    // The Lifter: a great mouse, sitting up, holding a saucer over its head
    const lf = P2.lifter; plinth(lf.x, lf.z, 2.6, 0.5); hewn(carved, lf.x, lf.z, Y + 0.5, 1.05, 0.42);
    carved.push(...mouse(-1.25, 18, lf.x, Y + 0.5, lf.z, Math.PI * 0.75, 0.6));
    for (const s of [-1, 1]) { const arm = new THREE.CapsuleGeometry(0.11, 1.5, 3, 8); arm.rotateZ(s * 0.35); const off = new THREE.Vector3(s * 0.45, 3.0, 0.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.75); arm.translate(lf.x + off.x, Y + 0.5 + off.y, lf.z + off.z); carved.push(arm); }
    { const sy = Y + 4.6, sa = new THREE.LatheGeometry([[0, -0.24], [0.45, -0.22], [0.9, -0.16], [1.3, -0.07], [1.52, 0.0], [1.4, 0.07], [1.0, 0.15], [0.68, 0.22], [0.6, 0.34], [0.42, 0.46], [0.2, 0.52], [0, 0.53]].map(([r, y]) => new THREE.Vector2(r, y)), 40); sa.translate(lf.x, sy, lf.z); carved.push(sa);
      const rim = new THREE.TorusGeometry(1.5, 0.05, 6, 48); rim.rotateX(Math.PI / 2); carved.push(rim.translate(lf.x, sy, lf.z));
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; carved.push(new THREE.SphereGeometry(0.09, 10, 6).scale(1, 0.6, 1).translate(lf.x + Math.sin(a) * 0.95, sy - 0.15, lf.z + Math.cos(a) * 0.95)); } }
    pl(['The Lifter', 'A mouse holding up a saucer. Cheddar, carved by many mice.'], lf.x + 2.2, lf.z - 1.6, -Math.PI / 2 + 0.6);
    // Two Lions, after Edward Kemeys: two mice lying like the bronzes on the museum's steps, in moon rock gone green
    for (const l of P2.lions) { plinth(l.x, l.z, 1.6, 0.8); hewn(rock, l.x, l.z, Y + 0.8, 0.72, 0.16, 0.5); rock.push(...mouse(0, 9, l.x, Y + 0.8, l.z, l.yaw, 0.35)); }
    pl(['Two Lions', 'After Edward Kemeys: the pair on the museum’s front steps. Moon rock.'], (P2.lions[0].x + P2.lions[1].x) / 2 + 1.4, (P2.lions[0].z + P2.lions[1].z) / 2, Math.PI / 2);
    // The Farmers, after American Gothic: two mice standing straight, one holding a fork
    { const g = P2.gothic; plinth(g.x, g.z, 2.0, 0.3); hewn(carved, g.x, g.z, Y + 0.3, 0.85, 0.2, 0.6); for (const s of [-1, 1]) carved.push(...mouse(-1.45, 12, g.x + s * 0.45, Y + 0.3, g.z, Math.PI / 2, 0.1)); const fork = [new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6).translate(0, 0.95, 0)]; for (const k of [-1, 0, 1]) fork.push(new THREE.CylinderGeometry(0.02, 0.012, 0.4, 5).translate(k * 0.08, 2.05, 0)); fork.push(new THREE.BoxGeometry(0.2, 0.03, 0.03).translate(0, 1.86, 0)); const f = mergeGeometries(fork); f.translate(g.x + 0.85, Y + 0.3, g.z + 0.35); carved.push(f);
      pl(['The Farmers', 'After Grant Wood, American Gothic. Cheese, and a fork.'], g.x + 1.6, g.z + 1.6, Math.PI / 2 + 0.4); }
    // A Sunday, after Seurat: a mouse in profile, upright, under a parasol, and a small one beside it
    { const s = P2.sunday; plinth(s.x, s.z, 1.8, 0.3); hewn(carved, s.x + 0.2, s.z - 0.1, Y + 0.3, 0.75, 0.18); carved.push(...mouse(-1.4, 13, s.x, Y + 0.3, s.z, Math.PI, 0.05), ...mouse(-0.9, 7, s.x + 0.6, Y + 0.3, s.z - 0.3, Math.PI, 0.3)); carved.push(new THREE.ConeGeometry(0.75, 0.3, 14, 1, true).translate(s.x - 0.2, Y + 2.35, s.z + 0.1), new THREE.CylinderGeometry(0.02, 0.02, 1.4, 5).translate(s.x - 0.2, Y + 1.6, s.z + 0.1));
      pl(['A Sunday', 'After Georges Seurat, on the island of La Grande Jatte. Cheese.'], s.x + 1.5, s.z - 1.3, Math.PI * 0.75); }
    // The Bedroom, after van Gogh: a little bed and a chair, and a mouse asleep in the bed (its head and foot boards, and the
    // chair's back, 5 mm wider than the bed and the seat: their sides were in one plane, and fought)
    { const b = P2.bedroom; plinth(b.x, b.z, 2.4, 0.25); carved.push(new THREE.BoxGeometry(0.9, 0.3, 1.6).translate(b.x, Y + 0.5, b.z), new THREE.BoxGeometry(0.91, 0.7, 0.08).translate(b.x, Y + 0.6, b.z - 0.8), new THREE.BoxGeometry(0.91, 0.45, 0.08).translate(b.x, Y + 0.5, b.z + 0.8), new THREE.BoxGeometry(0.4, 0.06, 0.4).translate(b.x + 0.85, Y + 0.6, b.z + 0.2), new THREE.BoxGeometry(0.41, 0.5, 0.05).translate(b.x + 0.85, Y + 0.85, b.z + 0.0)); for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) carved.push(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 5).translate(b.x + 0.85 + dx, Y + 0.42, b.z + 0.2 + dz));
      carved.push(...mouse(0, 6, b.x, Y + 0.64, b.z - 0.2, 0, 0)); pl(['The Bedroom', 'After Vincent van Gogh. Somebody is asleep in it. Cheese.'], b.x + 1.6, b.z - 1.0, Math.PI / 2 + 0.3); }
    // Moon Mouse: a cairn of moon rocks in the shape of a mouse sitting up
    { const c = P2.cairn; for (const [r, y, z] of [[0.62, 0.55, 0], [0.48, 1.35, 0.05], [0.34, 1.95, 0.18], [0.14, 2.28, 0.08], [0.14, 2.28, 0.28]]) rock.push(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.85, 1).translate(c.x + (y > 2.2 ? (z > 0.2 ? 0.16 : -0.16) : 0), Y + y, c.z + (y > 2.2 ? 0.1 : z)));
      pl(['Moon Mouse', 'Stacked moon rocks.'], c.x + 1.1, c.z + 1.0, Math.PI / 2 + 0.8); }
  }
  // ---- the monument: every toy you drove tonight, on its own plinth round a dais, carved in cheese
  const monument = { ids: [] };
  {
    const ids = (opts.driven && opts.driven.length ? opts.driven : ['buggy', 'quad']).filter(id => VEHICLES.some(v => v.id === id)).slice(0, 12);
    monument.ids = ids;
    stone.push(new THREE.LatheGeometry([[DAIS.r + 0.1, 0], [DAIS.r + 0.1, 0.035], [DAIS.r + 0.03, 0.065], [DAIS.r - 0.02, 0.08], [0, 0.08]].map(([r, y]) => new THREE.Vector2(r, y)), 64).translate(DAIS.x, Y, DAIS.z));      // (the dais: a disc of moon-stone, its edge rounded; no underside, on the floor)
    ids.forEach((id, i) => {
      const a = i / ids.length * TAU + 0.4, x = DAIS.x + Math.sin(a) * (DAIS.r - 0.4), z = DAIS.z + Math.cos(a) * (DAIS.r - 0.4);
      plinth(x, z, 1.1, 0.9);
      try {
        const m = buildVehicle(id), parts = [], v = VEHICLES.find(q => q.id === id); m.group.updateMatrixWorld(true);
        m.group.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.material && (o.material.transparent || o.material.blending === THREE.AdditiveBlending)) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g.applyMatrix4(o.matrixWorld); parts.push(g); });
        if (parts.length) {
          const g = mergeGeometries(parts); g.computeBoundingBox(); const bb = g.boundingBox, size = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), k = 1.6 / size;
          g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(k, k, k); g.rotateY(a + Math.PI + 0.5); g.translate(x, Y + 0.9, z); g.computeVertexNormals(); carved.push(g);
        }
        pl([v ? v.name : id, 'Driven tonight. Carved in cheese by the mice.'], DAIS.x + Math.sin(a) * (DAIS.r + 0.9), DAIS.z + Math.cos(a) * (DAIS.r + 0.9), a);
      } catch (e) { console.warn('monument', id, e); }
    });
    const top = plaque(['The Toys That Came', 'Every one you drove tonight. The mice made this for you.'], 1.6); top.position.set(DAIS.x + 1.2, Y + 0.3, DAIS.z + 0.6); top.rotation.y = 0.9; cave.add(top);
  }
  // The hall's own sign, where you come in from the tunnel
  { const s = plaque(['THE SCULPTURE HALL', 'carved by the mice'], 1.5, { big: true }); s.position.set(TUN.x0 - 5.5, onFloor(TUN.x0 - 5.5, TUN.z1 + 2.8), TUN.z1 + 2.8); s.rotation.y = Math.PI / 2 + 0.35; cave.add(s); }
  // the carved pieces all one mesh, cheese carved with the chisel's marks, round where it is round and crisp at its edges;
  // the moon rock another; the plinths a third, polished moon-stone
  { cave.add(new THREE.Mesh(bake(merge(carved), 0xf3d27c, L, 0.22, false, null, 0.75), M.carved));
    cave.add(new THREE.Mesh(bake(merge(rock), 0x7d9878, L, 0.3, false, null, 0.9), M.rock));
    cave.add(new THREE.Mesh(bake(merge(stone), 0x98a49c, L, 0.2, false, null, 0.5), M.stone)); }

  // ---- the garden: plants that glow and sway, the pond of light, moonfish in it
  const garden = { plants: [], fish: [] };
  {
    const nP = low ? 26 : 60, stemG = new THREE.CylinderGeometry(0.03, 0.05, 1, 5).translate(0, 0.5, 0), bulbG = new THREE.IcosahedronGeometry(0.16, 1).scale(1, 1.3, 1);
    const stems = new THREE.InstancedMesh(stemG, new THREE.MeshBasicMaterial({ color: 0x3f8a5a }), nP), bulbs = new THREE.InstancedMesh(bulbG, new THREE.MeshBasicMaterial({ color: 0xffffff }), nP);
    const tints = [[0.08, 1.0, 0.3], [0.05, 0.55, 1.0], [0.55, 0.15, 1.0], [1.0, 0.75, 0.1]], c = new THREE.Color();      // (linear colours under one: they stay colours, not white)
    for (let i = 0; i < nP; i++) {
      let x, z, tries = 0; do { const a = rnd() * TAU, d = POND.r + 1.2 + rnd() * 8; x = POND.x + Math.sin(a) * d * 1.5; z = POND.z + Math.cos(a) * d * 0.7; tries++; } while ((!inCave(x, z) || ((x - CAVE.x) / (CAVE.rx - 2)) ** 2 + ((z - CAVE.z) / (CAVE.rz - 2)) ** 2 > 1 || z < 23) && tries < 30);
      const h = 0.5 + rnd() * 1.6, t = tints[i % 4];
      garden.plants.push({ x, z, y: onFloor(x, z), h, ph: rnd() * TAU, i }); bulbs.setColorAt(i, c.setRGB(t[0], t[1], t[2]));
      if (i % 3 === 0) L.push({ x, y: Y + h, z, r: 2.5, k: 0.6, c: [t[0] * 0.4, t[1] * 0.4, t[2] * 0.4] });
    }
    stems.frustumCulled = bulbs.frustumCulled = false; cave.add(stems, bulbs); garden.stems = stems; garden.bulbs = bulbs;
    // the pond: a dark basin, and over it a skin of moving light the fish swim under
    const basin = new THREE.SphereGeometry(POND.r, 32, 8, 0, TAU, Math.PI / 2, Math.PI / 2); basin.scale(1, 0.18, 1); basin.translate(POND.x, Y + 0.0, POND.z);
    cave.add(new THREE.Mesh(basin, new THREE.MeshBasicMaterial({ color: 0x041a16, side: THREE.BackSide })));
    const U = garden.u = { t: { value: 0 } };
    const water = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float t; varying vec2 vP; void main() { float r = length(vP); float w = 0.5 + 0.5 * sin(r * 5.0 - t * 1.6) * cos(vP.x * 2.0 + t * 0.7) ; float edge = smoothstep(${POND.r.toFixed(1)}, ${(POND.r - 0.8).toFixed(1)}, r); vec3 c = mix(vec3(0.05, 0.35, 0.3), vec3(0.3, 0.95, 0.75), w * 0.6); gl_FragColor = vec4(c * edge * 0.26, 1.0); }` }));
    water.position.set(POND.x, Y + 0.02, POND.z); water.renderOrder = 5; cave.add(water);
    const stones = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; stones.push(new THREE.IcosahedronGeometry(0.42, 0).scale(1, 0.7, 1).translate(POND.x + Math.sin(a) * (POND.r + 0.3), Y + 0.15, POND.z + Math.cos(a) * (POND.r + 0.3))); }
    cave.add(new THREE.Mesh(bake(merge(stones), 0x8a9a80, L, 0.4, false), basic));
    // moonfish: the glowing fish of Monroe Harbor, swimming round under the light
    const kit = { glow: buildKind('glow') }, r = rnd, nF = low ? 3 : 7;
    for (let i = 0; i < nF; i++) { const f = new Fish(kit, 'glow', r); f.g.scale.multiplyScalar(2.8); f.ring = 0.8 + r() * (POND.r - 1.6); f.ang = r() * TAU; f.sp = (0.25 + r() * 0.25) * (i % 2 ? 1 : -1); f.dep = 0.1 + r() * 0.1; cave.add(f.g); garden.fish.push(f); }
    if (opts.caught > 0 && garden.fish[0]) { const tag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.3, 0.2) })); tag.position.set(-0.03, 0.05, 0); garden.fish[0].g.add(tag); garden.tagged = garden.fish[0]; }      // (one with a little tag: you have caught one of these before)
    const fp = plaque(['Moonfish', opts.caught > 0 ? 'You have caught one before, on Monroe Harbor.' : 'They glow, like the mice.'], 1.2); fp.position.set(POND.x + POND.r + 1.3, onFloor(POND.x + POND.r + 1.3, POND.z - 1.4), POND.z - 1.4); fp.rotation.y = Math.PI / 2 + 0.4; cave.add(fp);
    const gs = plaque(['THE MOON GARDEN', 'please do not eat the flowers'], 1.3, { big: true }); gs.position.set(POND.x + 7, onFloor(POND.x + 7, POND.z - 7.5), POND.z - 7.5); gs.rotation.y = Math.PI * 0.8; cave.add(gs);
  }

  // ---- green crystals: in the cavern, along the tunnel, round the garden, a few hanging from the ceiling; a few great ones out
  // on the plain. Under the cheese, clusters of six-sided prisms that are their own light (xtalMat: they were flat-shaded
  // octahedra), a glow round each in the air, a pool of it on the floor.
  const fx = {};
  {
    if (!low) for (const [x, z, s] of [[-26, 18, 2.6], [-38, -6, 3.2], [-20, -14, 2.0], [-46, 30, 2.8], [-60, -32, 3.6], [-14, 64, 2.4], [24, -60, 3], [-70, 44, 2.6]]) crystals.push([x, 0, z, s, 0, true]);
    for (let i = 0; i < (low ? 6 : 14); i++) { const a = rnd() * TAU, d = POND.r + 2 + rnd() * 5; const x = POND.x + Math.sin(a) * d * 1.4, z = POND.z + Math.cos(a) * d * 0.7; if (inCave(x, z) && z > 22) crystals.push([x, onFloor(x, z), z, 0.4 + rnd() * 0.5, 1]); }
    const unit = tf => { const g = mergeGeometries([new THREE.CylinderGeometry(1, 1, 1 - tf, 6, 1, true).translate(0, (1 - tf) / 2, 0), new THREE.ConeGeometry(1, tf, 6, 1, true).translate(0, 1 - tf / 2, 0)].map(q => q.toNonIndexed())); g.computeVertexNormals(); return g; };
    const under = crystals.filter(q => !q[5]), per = low ? 4 : 6, items = [[], []];
    const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), c = new THREE.Color();
    const HUE = [[0.05, 0.85, 0.16], [0.03, 0.62, 0.5], [0.3, 0.12, 0.85], [0.35, 1.0, 0.5]];      // (the visitors' green; teal; now and then violet, or pale mint)
    const glows = [];      // [x, y, z, size, colour]
    for (const [x, y, z, s, tint, , hang] of under) {
      const hue = HUE[tint ? 1 : r2() < 0.08 ? 2 : r2() < 0.15 ? 3 : 0], dn = hang ? -1 : 1;
      for (let k = 0; k < per; k++) {
        const a = r2() * TAU, d = k ? s * (0.1 + r2() * 0.28) : 0, lean = k ? 0.25 + r2() * 0.6 : r2() * 0.15;
        const rad = s * (k ? 0.07 + r2() * 0.08 : 0.17 + r2() * 0.05), len = s * (k ? 0.6 + r2() * 0.9 : 1.7 + r2() * 0.6);
        ax.set(Math.cos(a) * Math.sin(lean), Math.cos(lean) * dn, Math.sin(a) * Math.sin(lean)).normalize(); Q.setFromUnitVectors(up, ax).multiply(T.setFromAxisAngle(up, r2() * TAU));
        Mx.compose(V.set(x + Math.cos(a) * d, y + (hang ? 0.15 : -0.12), z + Math.sin(a) * d), Q, S.set(rad, len, rad));
        const j = 0.8 + r2() * 0.35; items[r2() < 0.55 ? 0 : 1].push([Mx.clone(), c.setRGB(hue[0] * j, hue[1] * j, hue[2] * j).clone()]);
      }
      const inT = inTunnel(x, z), gx = inT ? x : x + (CAVE.x - x) * 0.04, gz = inT ? z + (7 - z) * 0.25 : z + (CAVE.z - z) * 0.04;      // (the glow a little off the wall, into the room)
      glows.push([gx, y + dn * s * 0.9, gz, 0.8 + s * 2.0, hue, hang]);
    }
    const shapes = [unit(0.2), unit(0.38)];
    items.forEach((list, s) => { if (!list.length) return; const m = new THREE.InstancedMesh(shapes[s], M.xtal, list.length); list.forEach(([mx, col], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, col); }); m.frustumCulled = false; m.name = 'cave crystal'; cave.add(m); });
    // the glow round each cluster, and round each drip's tip (hung in the air: additive, it lights nothing)
    const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M.halo, glows.length);
    glows.forEach(([x, y, z, s, h], i) => { Mx.compose(V.set(x, y, z), Q.identity(), S.set(s, s, s)); halos.setMatrixAt(i, Mx); halos.setColorAt(i, c.setRGB(h[0] * 0.09, h[1] * 0.09, h[2] * 0.09)); });
    halos.frustumCulled = false; halos.renderOrder = 6; cave.add(halos);
    // a pool of light on the floor round each cluster under the cheese, under each drip, and under the shaft (additive)
    const pt = canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    const spots = under.filter(q => !q[6]).map(([x, y, z, sz, tint]) => [x, y, z, 2.4 + sz * 3.2, tint ? [0.1, 0.6, 0.5] : [0.18, 0.75, 0.32]]);
    for (const d of drips) spots.push([d.x, Y, d.z, 1.6, [0.35, 0.5, 0.12]]);
    spots.push([SHAFT.x, Y, SHAFT.z, SHAFT.r * 3.2, [0.22, 0.27, 0.36]]);
    for (const a of ART) spots.push([a.x, Y, a.z, 5.5, [0.26, 0.2, 0.08]]);
    // (each pool laid on the floor as it is, a little grid of it lifted over the dug floor: flat, the floor's lumps cut it)
    const poolG = [], zA = new THREE.Vector3(0, 0, 1), slope = Math.atan(-Y / (TUN.x1 - TUN.bottom));      // (on the ramp, a pool lies along its slope: flat, the deck cut it square)
    for (const [x, y, z, s, col] of spots) {
      const onRamp = inTunnel(x, z) && x > TUN.bottom, cav = !onRamp && inCave(x, z) || Math.hypot((x - CAVE.x) / CAVE.rx, (z - CAVE.z) / CAVE.rz) < 1.15 && x < TUN.bottom, n = cav ? Math.max(2, Math.min(10, Math.ceil(s / 0.7))) : 1;
      const g = new THREE.PlaneGeometry(s, s, n, n).rotateX(-Math.PI / 2);
      if (onRamp) g.applyMatrix4(Mx.compose(V.set(x, y + 0.04, z), Q.setFromAxisAngle(zA, slope), S.set(1, 1, 1)));
      else { g.translate(x, 0, z); const gp = g.attributes.position; for (let k = 0; k < gp.count; k++) gp.setY(k, (cav ? caveFloor(gp.getX(k), gp.getZ(k)) : y) + 0.02); }
      { const n3 = g.attributes.position.count, ca = new Float32Array(n3 * 3); for (let k = 0; k < n3; k++) ca.set(col, k * 3); g.setAttribute('color', new THREE.BufferAttribute(ca, 3)); poolG.push(g); }
    }
    const pools = new THREE.Mesh(mergeGeometries(poolG.map(g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'uv' && k !== 'color') g.deleteAttribute(k); return g; })), new THREE.MeshBasicMaterial({ map: pt, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    pools.frustumCulled = false; pools.renderOrder = 2; cave.add(pools);
    // the drips: a bead of glowing cheese swells at the tip, lets go, and falls slowly (the Moon's gravity) to a ring on the
    // floor. Placed each frame (update).
    if (drips.length) {
      fx.drops = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M.drop, drips.length * 2);
      const ringT = canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
      fx.rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ringT, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), drips.length);
      for (let i = 0; i < drips.length; i++) { fx.drops.setColorAt(i * 2, c.setRGB(0.5, 0.75, 0.2)); fx.drops.setColorAt(i * 2 + 1, c.setRGB(0.55, 0.85, 0.22)); fx.rings.setColorAt(i, c.setRGB(0, 0, 0)); }
      fx.drops.frustumCulled = fx.rings.frustumCulled = false; fx.drops.renderOrder = 7; fx.rings.renderOrder = 3; cave.add(fx.drops, fx.rings);
    }
    // motes in the air, drifting (a faint haze of dust and spores, catching the glow)
    { const n = low ? 90 : 260, m = fx.motes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M.mote, n);
      for (let i = 0; i < n; i++) { const a = r2() * TAU, d = Math.sqrt(r2()) * 0.9, x = CAVE.x + Math.sin(a) * CAVE.rx * d, z = CAVE.z + Math.cos(a) * CAVE.rz * d, y = Y + 0.4 + r2() * (caveCeil(x, z) - Y - 0.9), s = 0.05 + r2() * 0.07;
        Mx.compose(V.set(x, y, z), Q.identity(), S.set(s, s, s)); m.setMatrixAt(i, Mx); const g = r2() < 0.6; m.setColorAt(i, g ? c.setRGB(0.12, 0.4, 0.14) : c.setRGB(0.32, 0.27, 0.12)); }
      m.frustumCulled = false; m.renderOrder = 8; cave.add(m); }
    // the light down the shaft from the sky: a soft beam, brightest high up, faint where it meets the floor
    { const g = new THREE.CylinderGeometry(SHAFT.r * 0.95, SHAFT.r * 1.45, -Y, 28, 1, true); g.translate(SHAFT.x, Y / 2, SHAFT.z);
      const beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: SH.t },
        vertexShader: `varying float vY; varying vec3 vW, vN; void main() { vY = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform float uT; varying float vY; varying vec3 vW, vN; void main() { float e = pow(abs(dot(normalize(cameraPosition - vW), normalize(vN))), 1.6); float a = (0.15 + 0.85 * vY * vY) * e * (0.9 + 0.1 * sin(uT * 0.7 + vW.y)); gl_FragColor = vec4(vec3(0.5, 0.6, 0.8) * 0.075 * a, 1.0);
          #include <colorspace_fragment>
        }` }));
      beam.material.name = 'moonbase beam'; beam.renderOrder = 7; beam.frustumCulled = false; cave.add(beam); M.beam = beam.material; }
    // Out on the plain, in the Sun: real crystal (the owner, 2026-12-05, "The crystals look fake, they should be translucent
    // crystals with variation"): plainCrystals.
    const on = crystals.filter(q => q[5]); if (on.length) plainCrystals(P, surface, on, pt, opts.ground || (() => 0));
    // The cavern's new looks warmed with the rest of the Moon: the Moon is compiled as it is drawn (src/voyage.js), and the
    // cavern is put away until you come near, so a speck of each look waits on the plain, under the ramp, until the cavern has
    // been drawn once (update takes them away).
    { const speck = new THREE.BufferGeometry(); speck.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); speck.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); speck.setAttribute('color', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); speck.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
      fx.specks = []; const at = (o, inst) => { if (inst) { o.setMatrixAt(0, new THREE.Matrix4()); o.setColorAt(0, new THREE.Color(0, 0, 0)); } o.position.set(MOUTH.x, -1, MOUTH.z); o.frustumCulled = false; o.name = 'warm speck'; surface.add(o); fx.specks.push(o); };
      for (const k of ['wall', 'ceil', 'floor', 'drip', 'carved', 'rock', 'stone', 'beam']) at(new THREE.Mesh(speck, M[k]));
      for (const k of ['xtal', 'halo', 'drop', 'mote']) at(new THREE.InstancedMesh(speck, M[k], 1), true); }
  }

  // ---- the stations of the base's workers: [{ x, z, wait, face, up }]
  const at = (x, z, wait = 2.5, face = null, up = 0) => ({ x, z, wait, face, up });
  const B = PIECES.bays, D = PIECES.desk;
  const stations = [
    [at(D.x + 2.6, D.z - 1.4, 5, { x: D.x, z: D.z - 1.4 }), at(D.x + 2.7, D.z - 0.6, 3, { x: D.x, z: D.z - 0.4 })],
    [at(D.x + 2.8, D.z + 0.6, 6, { x: D.x, z: D.z + 0.5 })],
    [at(D.x + 2.6, D.z + 1.8, 4, { x: PIECES.board.x, z: PIECES.board.z }, 0.5), at(D.x + 2.4, D.z + 1.2, 4, { x: D.x, z: D.z + 1.2 })],
    [at(B[1].x + 1.2, B[1].z - 0.5, 3, B[1]), at(PIECES.crates[0][0] - 1, PIECES.crates[0][1] + 0.6, 2, { x: PIECES.crates[0][0], z: PIECES.crates[0][1] })],
    [at(B[5].x - 1.1, B[5].z - 0.4, 4, B[5]), at(B[6].x + 1.1, B[6].z - 0.4, 3, B[6])],
    [at(PIECES.crates[2][0] + 1, PIECES.crates[2][1] + 0.6, 3, { x: PIECES.crates[2][0], z: PIECES.crates[2][1] }), at(B[3].x, B[3].z - 1.3, 3, B[3])],
    [at(POND.x + POND.r + 0.8, POND.z, 4, POND), at(POND.x + 3, POND.z - POND.r - 1.4, 3, POND)],
    [at(POND.x - POND.r - 1, POND.z + 1, 5, POND), at(POND.x - 5, POND.z + 4, 3, null)],
    [at(POND.x + 6, POND.z + 3, 4, null), at(POND.x + 8, POND.z - 2, 4, null)],
    [at(DAIS.x + DAIS.r + 1.2, DAIS.z, 5, DAIS, 0.3), at(DAIS.x, DAIS.z - DAIS.r - 1.2, 4, DAIS, 0.3)],
    [at(DAIS.x - DAIS.r - 1.2, DAIS.z + 1, 6, DAIS, 0.3)],
    [at(PIECES.lifter.x + 2.2, PIECES.lifter.z, 6, PIECES.lifter, 0.8)],
    [at(PAD.x + PAD.r + 0.8, PAD.z + 1, 5, PAD), at(PAD.x - 1, PAD.z + PAD.r + 0.8, 4, PAD)],
    [at(PAD.x - PAD.r - 0.8, PAD.z - 1, 5, PAD)],
    [at(MOUTH.x + 2, TUN.z1 + 1.4, 6, MOUTH), at(MOUTH.x + 4, TUN.z1 + 2.4, 3, null)],
  ].slice(0, low ? 9 : 15);

  solidPlaques(P, surface); solidPlaques(P, cave);
  return {
    surface, cave, garden, monument, stations, plaques,
    // each frame: the plants sway, the pond moves, the fish swim round
    update(dt, t, reduce) {
      if (!cave.visible) return;
      if (fx.specks && (this._drawn = (this._drawn || 0) + 1) > 3) { for (const o of fx.specks) o.removeFromParent(); fx.specks = null; }      // (the cavern drawn: its looks are made)
      SH.t.value = t * (reduce ? 0.35 : 1);
      if (fx.drops) {      // the drips: swell at the tip, fall, a ring where they land
        const Mx = this._dm || (this._dm = new THREE.Matrix4()), V = this._dv || (this._dv = new THREE.Vector3()), S = this._ds || (this._ds = new THREE.Vector3()), Q = this._dq || (this._dq = new THREE.Quaternion()), C = this._dc || (this._dc = new THREE.Color());
        drips.forEach((d, i) => {
          const per = d.grow + d.fall + 1.0 + d.wait, u = (t + d.ph) % per;
          let bead = 0.07, y = d.tip, drop = 0, ring = -1;
          if (u < d.grow) { const e = u / d.grow; bead = 0.07 + 0.09 * e * e; }
          else if (u < d.grow + d.fall) { const f = u - d.grow; y = d.tip - 0.81 * f * f; drop = 0.13; bead = 0.06; }
          else ring = (u - d.grow - d.fall) / 1.0;
          fx.drops.setMatrixAt(i * 2, Mx.compose(V.set(d.x, d.tip - 0.04, d.z), Q, S.setScalar(bead * 2.2)));
          fx.drops.setMatrixAt(i * 2 + 1, Mx.compose(V.set(d.x, y - 0.06, d.z), Q, S.setScalar(drop * 2.2)));
          const k = ring >= 0 && ring < 1 ? 1 - ring : 0;
          fx.rings.setMatrixAt(i, Mx.compose(V.set(d.x, d.fy + 0.025, d.z), Q, S.set(0.15 + ring * 1.1, 1, 0.15 + ring * 1.1)));
          fx.rings.setColorAt(i, C.setRGB(0.45 * k * k, 0.7 * k * k, 0.2 * k * k));
        });
        fx.drops.instanceMatrix.needsUpdate = fx.rings.instanceMatrix.needsUpdate = fx.rings.instanceColor.needsUpdate = true;
      }
      const g = garden, M = this._m || (this._m = new THREE.Matrix4()), Q = this._q || (this._q = new THREE.Quaternion()), E = this._e || (this._e = new THREE.Euler()), V = this._v || (this._v = new THREE.Vector3()), S = this._s || (this._s = new THREE.Vector3());
      const sway = reduce ? 0.04 : 0.12;
      for (const p of g.plants) { E.set(Math.sin(t * 0.7 + p.ph) * sway, 0, Math.cos(t * 0.53 + p.ph) * sway); Q.setFromEuler(E); M.compose(V.set(p.x, p.y, p.z), Q, S.set(1, p.h, 1)); g.stems.setMatrixAt(p.i, M); V.set(0, p.h, 0).applyQuaternion(Q).add({ x: p.x, y: p.y, z: p.z }); M.compose(V, Q, S.setScalar(1 + 0.12 * Math.sin(t * 1.3 + p.ph))); g.bulbs.setMatrixAt(p.i, M); }
      g.stems.instanceMatrix.needsUpdate = g.bulbs.instanceMatrix.needsUpdate = true;
      g.u.t.value = t * (reduce ? 0.4 : 1);
      for (const f of g.fish) { f.ang += f.sp * dt / f.ring * 1.6; f.g.position.set(POND.x + Math.cos(f.ang) * f.ring, Y - f.dep, POND.z + Math.sin(f.ang) * f.ring); f.g.rotation.set(0, f.ang + Math.sign(f.sp) * Math.PI / 2, 0); f.u.uT.value += dt * 6; f.u.uAmp.value = 0.12; }
    },
  };
}

/** Which of the base's places a point is in (the first that has it), or null. */
export function zoneAt(x, z, y) { for (const Z of ZONES) if (Z.in(x, z, y)) return Z; return null; }
