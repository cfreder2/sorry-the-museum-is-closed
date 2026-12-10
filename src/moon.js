// The Moon, where the voyage lands: a grey plain on the floor of a wide crater, a domed museum waiting for its
// collection, the way down to the mice's base under the cheese (src/moonbase.js), and out to the east a jump park.
//
// Two things are made here from the same numbers, so that what the toy drives on is what is drawn:
//   moonPlan()     the world the vehicles read (src/vehicles.js, through src/plan.js): the ground as one hill
//                  surface with a height function, the dome and the saucer as shells and rings, rocks and kickers;
//                  everything plan.js asks of a plan, most of it empty.
//   buildMoon()    the meshes: the ground, the dome inside and out, the sign, the shelves, the cabinet, the rocks,
//                  the kickers; and the mice's base (src/moonbase.js) in both.
// And the moving part: the dust (Dust). The mice are src/moonmice.js, their saucers src/moonfleet.js.
//
// Units are metres; the toy car is 46 cm long. The saucer (src/craft.js) stands at SAUCER with its door, at its
// own +x, turned to face the dome.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightOf } from './plan.js';
import { CRAFT, craftSolids } from './craft.js';
import { CABIN, passRoof } from './cabinlayout.js';
import { CRAFT as HULL, hullY } from './finaleplan.js';      // (the craft's own shape, as the hangar's plan has it)
import { fbm, dirAE } from './cosmos.js';
import { moonBasePlan, buildMoonBase, opening, SHAFT, PAD, TUN, MOUTH } from './moonbase.js';      // (the mice's own base, under the cheese)
import { trackPlan, buildTrack, onTrack, bankAt } from './moontrack.js';      // (the track the mice built you, in the jump park)
import { buildDomeInside } from './moondome.js';      // (the museum's room, under the dome)
import { Beacon } from './moonfleet.js';      // (the saucer over the museum, the crystal rising up its beam)
import { groundsPlan, buildGrounds, paved, CARPET } from './moongrounds.js';      // (the forecourt, the long water, the mice's sculpture garden)

export const MOON_G = 9.8 / 6;
export const DOME = { x: 0, z: -22, R: 16, IN: 15.75, OUT: 16.25, WALL: 4.8, DOOR_W: 5, DOOR_H: 3.0, PORCH: 3.4 };      // (WALL: the drum, tall enough for the art with room above and below it: src/moondome.js)
export const SAUCER = { x: 0, z: 30, yaw: -Math.PI / 2 };         // its -x (the door) faces the dome, -z in the world
export const HATCH = MOUTH;                                       // (where the mice come up from: the head of the way down to their base)
export const BOUND = 290;
const TAU = Math.PI * 2;
const DOOR_A = (DOME.DOOR_W / 2) / DOME.R;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// The saucer's frame to the world's: its -x (the door) is the world's -z.
export const craftToWorld = (lx, lz) => ({ x: SAUCER.x - lz, z: SAUCER.z + lx });

// Craters: [x, z, radius, how far the floor goes below the plain (at most 0.8: see moonH), rim height].
const CRATERS = [
  [96, 2, 14, 0.8, 2.4], [136, 34, 10, 0.6, 1.9], [146, -32, 18, 0.8, 2.8], [182, 8, 9, 0.5, 1.6],
  [-92, -64, 26, 0.8, 3.2], [-126, 74, 34, 0.8, 3.6], [42, 124, 22, 0.8, 2.6], [-44, 146, 15, 0.7, 2], [72, -146, 30, 0.8, 3.2],
  [-160, -150, 40, 0.8, 4.2], [182, 172, 45, 0.8, 4], [-206, 40, 20, 0.8, 2.4], [12, -112, 12, 0.6, 1.6], [-64, 62, 9, 0.5, 1.2],
  [-150, -20, 7, 0.4, 0.9], [100, 90, 8, 0.5, 1], [-20, -190, 18, 0.8, 2.2], [220, -90, 16, 0.8, 2],
];
export const PARK = { x0: 44, x1: 214, z0: -72, z1: 72 };
// And the many small ones the Moon is covered in: rims and bowls of every size, some in each other, none in the flat round
// the base, the mice's shaft and pad, or the park's lanes (a toy drives over them all: the rims are low).
(() => {
  let sd = 4471; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = 0, n = 0; i < 900 && n < 70; i++) {
    const x = (r() * 2 - 1) * 220, z = (r() * 2 - 1) * 220, R = 3.2 + Math.pow(r(), 2.4) * 11;
    if (Math.hypot(x, z - 4) < 50 + R || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + 8 + R || Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 6 + R) continue;
    if (x > PARK.x0 - R && x < PARK.x1 + R && z > PARK.z0 - R && z < PARK.z1 + R) continue;
    CRATERS.push([x, z, R, Math.min(0.8, 0.22 + R * 0.05), 0.18 + R * 0.08]); n++;
  }
})();
// The Sun on the Moon: low in the east, as src/voyage.js has it (MOON_SUN), so the shadows baked into the ground fall
// where its light says they should, long and black, away to the west.
const SUN = dirAE(100, 13), SUN_H = Math.hypot(SUN.x, SUN.z), SUN_X = SUN.x / SUN_H, SUN_Z = SUN.z / SUN_H, SUN_T = SUN.y / SUN_H;
const noise = fbm(31);
// The holes in the cheese: round, smooth-sided pits with clean edges (no rim thrown up, as a crater has), [x, z, radius,
// depth]. A few by hand where they are seen first, the rest scattered, never in the flat round the base.
export const HOLES = (() => {
  const out = [[-14, 46, 2.6, 0.7], [22, 52, 1.8, 0.55], [30, -48, 3.4, 0.8], [-40, -40, 2.2, 0.6], [62, 30, 2.8, 0.75]];
  let sd = 9; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = 0; i < 400 && out.length < 70; i++) {
    const x = (r() * 2 - 1) * 215, z = (r() * 2 - 1) * 215, R = 0.9 + Math.pow(r(), 1.8) * 4.2;
    if (Math.hypot(x, z - 4) < 44 || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + 12 || Math.hypot(x - PAD.x, z - PAD.z) < 10 || out.some(([hx, hz, hr]) => Math.hypot(x - hx, z - hz) < hr + R + 3)) continue;
    out.push([x, z, R, Math.min(0.8, 0.3 + R * 0.14)]);
  }
  return out;
})();

// How high the ground is. Never below -0.85: plan.js counts a hill surface as ground at any height above -1, so the
// bottom of every crater is kept above that and the floor of a bowl is always underfoot.
export function moonH(x, z) {
  let b = 0.5 + 0.42 * Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017 - 0.4) + 0.3 * Math.sin(x * 0.047 + z * 0.031) + 0.6 * (noise(x * 0.018 + 40, z * 0.018 + 40, 3) - 0.5);
  b *= smooth(58, 92, Math.hypot(x - SAUCER.x * 0.5, z - 4));                                    // flat round the dome and the saucer
  b *= smooth(SHAFT.r + 4, SHAFT.r + 16, Math.hypot(x - SHAFT.x, z - SHAFT.z));                    // and round the mice's shaft
  if (x > PARK.x0 - 10 && x < PARK.x1 + 10 && z > PARK.z0 - 10 && z < PARK.z1 + 10) b *= 0.3;   // and fairly flat in the park
  let h = b;
  for (const [cx, cz, R, dep, rim] of CRATERS) {
    const d = Math.hypot(x - cx, z - cz) / R;
    if (d < 1) { const q = 1 - d * d; h += rim - (dep + rim) * q * q; }
    else if (d < 2.4) h += rim * Math.exp(-Math.pow((d - 1) / 0.42, 2));
  }
  for (const [hx, hz, R, dep] of HOLES) { const dx = x - hx, dz = z - hz; if (dx * dx + dz * dz < R * R) { const d = Math.sqrt(dx * dx + dz * dz) / R; h -= dep * Math.sqrt(1 - d * d * d * d); } }
  const ax = Math.abs(x), az = Math.abs(z), m = Math.max(ax, az);
  if (m > 225) {      // the wall of the great crater round it all: rounder at the corners, its rim higher and lower round it, the inner face slumped into terraces
    const r4 = Math.sqrt(Math.sqrt(ax ** 4 + az ** 4)), w = Math.max(m, r4 * 0.97 + m * 0.03), a = Math.atan2(x, -z);
    const A = 1 + 0.2 * Math.sin(a * 3 + 1.1) + 0.12 * Math.sin(a * 7 + 2.3) + 0.06 * Math.sin(a * 13 + 0.4);
    if (w < 300) { const u = Math.max(0, (w - 225) / 75), st = u * 4, f = Math.floor(st), steps = (f + smooth(0.55, 1, st - f)) / 4; h += 32 * A * (0.55 * u * u + 0.45 * steps * u); }
    else h += 32 * A - Math.min(32 * A, (w - 300) * 0.045);
  }
  return Math.max(-0.85, h);
}

// ---------------------------------------------------------------- the plan --
// A shell over a round footprint: its top at fn(r), so thick. Outside the circle it is nowhere.
const NOWHERE = -1e9;
function shell(cx, cz, r0, r1, top, thick, extra = {}) {
  return { x0: cx - r1, x1: cx + r1, z0: cz - r1, z1: cz + r1, axis: null, thick, skin: 'shell', fixed: true, fn: (x, z) => { const r = Math.hypot(x - cx, z - cz); return r < r0 || r > r1 ? NOWHERE : top(r); }, ...extra };
}
// A ring of little blocks round a circle, missing where `gap(angle)` says (angle from +z towards +x, as in three's cylinders).
function ring(out, cx, cz, r, half, y0, y1, gap = () => false, spacing = half * 1.6) {
  const n = Math.ceil(TAU * r / spacing);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; if (gap(a)) continue; const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; out.push({ x0: x - half, x1: x + half, z0: z - half, z1: z + half, y0, y1, ring: true }); }
}
const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// The furniture of the dome: where each thing stands, the same for the plan and for the meshes (src/moondome.js).
//   slots      the pictures, round the drum on one line (two, past 24), each in its own bay between pilasters: the
//              middle of its canvas (at the wall), the angle round, its turn, and the room it has (room wide, tall high)
//   bays       either side of the door: the reading bay (books) and the cabinet bay (the lost property)
//   centre     the dais, the round ottoman on it, the armillary's pedestal
//   jars       a round of floor at the back kept clear (inlaid, nothing on it): for the five beings in jars, one day
export const LINE = 1.85;
export function domeLayout(nArts = 12) {
  const D = DOME, bays = {};
  for (const [k, a] of [['books', 0.47], ['cabinet', -0.47]]) bays[k] = { a, half: 0.125, depth: 2.1, h: D.WALL };
  const a0 = 0.47 + 0.125 + 0.16, a1 = TAU - a0, n = Math.max(1, nArts), rows = n > 24 ? 2 : 1, per = Math.ceil(n / rows), slots = [], pilasters = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per), k = i % per, cnt = Math.min(per, n - row * per), da = (a1 - a0) / cnt, a = a0 + da * (k + 0.5), r = D.IN - 0.05, panel = da * D.IN;
    slots.push({ a, x: D.x + Math.sin(a) * r, z: D.z + Math.cos(a) * r, y: rows === 1 ? LINE : row ? 3.05 : 1.35, rot: a + Math.PI, room: Math.min(3.1, panel - 0.75), tall: rows === 1 ? 2.45 : 1.3, panel, row });
  }
  { const cnt = Math.min(per, n), da = (a1 - a0) / cnt; for (let j = 0; j <= cnt; j++) pilasters.push(a0 + da * j); }
  return { slots, bays, pilasters, a0, a1, line: LINE,
    centre: { dais: 3.0, daisH: 0.08, seat0: 1.2, seat1: 2.0, seatH: 0.45, ped: 0.55, pedH: 1.0, top: 3.2 },
    jars: { x: D.x, z: D.z - 9, r: 2.4 },
    // two spots of floor among the pictures, each room for one of the two visitors (tall, slender) to stand looking at the
    // wall with the mice (face: the angle round to the picture it looks at); clear of the mice's own places, of the carts'
    // way in, and of the toy's way round
    visitors: [2.2, TAU - 2.2].map(a => ({ a, x: D.x + Math.sin(a) * 11.6, z: D.z + Math.cos(a) * 11.6, r: 0.9, face: a })) };
}

/** opts.monument: how many toys the mice's monument has (src/moonbase.js). */
export function moonPlan(nArts = 12, opts = {}) {
  const B = BOUND, D = DOME, S = SAUCER, C = CRAFT;
  const P = {
    made: 'moon', moon: true,
    rooms: [], floors: [], surfaces: [], roofs: null, boxes: [], masses: [], obstacles: [], doors: [], skylights: [], slabs: [],
    wells: [], pits: [{ x0: -1e5, x1: 1e5, z0: -1e5, z1: 1e5 }], paved: [], ice: [], decals: [], puddles: [], loops: [], lifts: [], ramps: [],
    street: null, cut: null, allow: [], byId: {}, under: null, locked: false, secretOpen: true, grounds: {}, outdoorArt: [], lamps: [],
    bounds: { x0: -B, x1: B, z0: -B, z1: B },
  };
  // the ground: one hill, everywhere
  P.surfaces.push({ x0: -B - 20, x1: B + 20, z0: -B - 20, z1: B + 20, hill: true, fn: (x, z) => opening(x, z) ? -60 : moonH(x, z), skin: 'regolith' });      // (no ground where the plain is open: the way down, the shaft)
  moonBasePlan(P, opts);

  // ---- the dome: a ring wall with a door in it facing the saucer (+z), a shell over it, a porch out in front
  ring(P.obstacles, D.x, D.z, (D.IN + D.OUT) / 2, (D.OUT - D.IN) / 2 + 0.02, -1, D.WALL + 0.2, a => angDist(a, 0) < DOOR_A);
  const domeTop = r => D.WALL + Math.sqrt(Math.max(0, D.OUT * D.OUT - r * r));
  const domeShell = shell(D.x, D.z, 0, D.OUT, domeTop, 0.5);
  P.surfaces.push(domeShell); P.slabs.push(domeShell);
  // over the door: the wall above it, to the shell
  P.obstacles.push({ x0: D.x - D.DOOR_W / 2, x1: D.x + D.DOOR_W / 2, z0: D.z + D.IN - 0.05, z1: D.z + D.OUT + 0.05, y0: D.DOOR_H, y1: D.WALL + 0.6 });
  const pz0 = D.z + D.OUT - 0.2, pz1 = D.z + D.OUT + D.PORCH, pw = D.DOOR_W / 2;
  for (const s of [-1, 1]) P.obstacles.push({ x0: D.x + s * pw + (s < 0 ? -0.3 : 0), x1: D.x + s * pw + (s > 0 ? 0.3 : 0), z0: pz0, z1: pz1, y0: -1, y1: D.DOOR_H + 0.3 });
  const porchRoof = { x0: D.x - pw - 0.35, x1: D.x + pw + 0.35, z0: pz0, z1: pz1 + 0.1, axis: null, h0: D.DOOR_H + 0.3, h1: D.DOOR_H + 0.3, thick: 0.3, skin: 'porch', fixed: true };
  P.surfaces.push(porchRoof); P.slabs.push(porchRoof);
  P.obstacles.push({ x0: D.x - 3.7, x1: D.x + 3.7, z0: pz1 - 0.15, z1: pz1 + 0.12, y0: D.DOOR_H - 0.05, y1: D.DOOR_H + 2.0, sign: true });   // the sign on the porch
  // inside, the dome is as solid from below as a deck: its inner surface a ceiling (the steep part near the wall, where a
  // jump can carry a toy sideways into it, src/voyage.js keeps it in)
  const inTop = r => D.WALL + Math.sqrt(Math.max(0, D.IN * D.IN - r * r));
  P.slabs.push(shell(D.x, D.z, 0, D.IN, r => inTop(r) + 0.35, 0.4, { skin: 'ceiling' }));
  groundsPlan(P);      // (outside: the sculptures, the gates' legs and arches, the banners' poles: src/moongrounds.js)
  // inside: the furniture (src/moondome.js), in short pieces so their boxes keep close to it. A thing in a bay is placed in
  // that bay's frame: u along the wall (to the right, facing it), w out from it into the room.
  const L = domeLayout(nArts);
  const inBay = (b, u, w) => { const a = b.a; return { x: D.x + Math.sin(a) * D.IN - Math.cos(a) * u - Math.sin(a) * w, z: D.z + Math.cos(a) * D.IN + Math.sin(a) * u - Math.cos(a) * w }; };
  const block = (b, u0, u1, w0, w1, h, n) => { for (let i = 0; i < n; i++) for (let j = 0, m = Math.max(1, Math.round((w1 - w0) / 0.35)); j < m; j++) { const p = inBay(b, u0 + (u1 - u0) * (i + 0.5) / n, w0 + (w1 - w0) * (j + 0.5) / m), hu = (u1 - u0) / n / 2, hw = (w1 - w0) / m / 2, ca = Math.abs(Math.cos(b.a)), sa = Math.abs(Math.sin(b.a)), hx = ca * hu + sa * hw, hz = sa * hu + ca * hw; P.obstacles.push({ x0: p.x - hx, x1: p.x + hx, z0: p.z - hz, z1: p.z + hz, y0: -1, y1: h }); } };
  for (const b of Object.values(L.bays)) { const half = D.IN * Math.sin(b.half); for (const s of [-1, 1]) block(b, s * half - 0.16, s * half + 0.16, 0.05, b.depth + 0.1, b.h + 0.1, 1); }      // the wing walls
  { const b = L.bays.books; block(b, -1.52, 1.52, 0.1, 0.58, 1.3, 6); block(b, -0.3, 0.3, 1.2, 1.62, 1.15, 1); }      // the book case; the lectern
  { const b = L.bays.cabinet; block(b, -1.16, 1.16, 0.08, 0.76, 2.3, 5); }                                          // the glazed case
  { const c = L.centre;                                                                                               // the dais, the ottoman on it, the armillary's pedestal
    P.surfaces.push(shell(D.x, D.z, 0, c.dais, () => c.daisH, 0.3));
    const seat = shell(D.x, D.z, c.seat0, c.seat1, () => c.daisH + c.seatH, 0.5); P.surfaces.push(seat);
    ring(P.obstacles, D.x, D.z, c.seat1 - 0.12, 0.13, -1, c.daisH + c.seatH - 0.02); ring(P.obstacles, D.x, D.z, c.seat0 + 0.1, 0.11, -1, c.daisH + c.seatH - 0.02);
    P.obstacles.push({ x0: D.x - c.ped, x1: D.x + c.ped, z0: D.z - c.ped, z1: D.z + c.ped, y0: -1, y1: c.top }); }

  // ---- the saucer on its legs, door to the dome: the hangar's plan of it (src/finaleplan.js), with the voyage's cabin in it
  // (src/craft.js buildCraft): the well under the dome and the passage out to the door, along the slot in the hull
  const H = HULL, fy = C.LEG, cx = S.x, cz = S.z, doorDir = Math.PI;     // the door is towards -z in the world: angle pi from +z
  const inSlot = (x, z) => angDist(Math.atan2(x - cx, z - cz), doorDir) < C.DOOR;
  // the floor, its slab down to the hull underneath (stepped, as the hull curves up towards the rim), and out to the hinge in the slot
  for (const [r0, r1, bot] of [[0, 4.6, H.belly], [4.6, 6.2, H.belly + 0.38], [6.2, H.cabinR, H.skirtY]]) { const sl = shell(cx, cz, r0, r1, () => fy, fy - bot); P.surfaces.push(sl); P.slabs.push(sl); }
  const sill = { x0: cx - C.RAMP_W / 2 - 0.1, x1: cx + C.RAMP_W / 2 + 0.1, z0: cz - C.HINGE - 0.05, z1: cz - H.cabinR + 0.4, axis: null, h0: fy, h1: fy, thick: 0.5, skin: 'craft', fixed: true };
  P.surfaces.push(sill); P.slabs.push(sill);
  // the hull's top, from the foot of the dome out to the rim, to land a drone on (not over the slot); and the glass, a roof
  const deck = shell(cx, cz, H.domeR, H.R + 0.1, r => hullY(Math.min(H.R, r)), 0.3); { const f = deck.fn; deck.fn = (x, z) => inSlot(x, z) ? NOWHERE : f(x, z); } P.surfaces.push(deck); P.slabs.push(deck);
  // the passage's ceiling (src/cabinlayout.js passRoof), over the slot: a drone flies under it, and lands on it from outside
  const lid = shell(cx, cz, C.PIT - 0.05, C.HINGE + 0.05, r => fy + passRoof(r) + CABIN.ROOF.skin, CABIN.ROOF.skin); { const f = lid.fn; lid.fn = (x, z) => inSlot(x, z) ? f(x, z) : NOWHERE; } P.surfaces.push(lid); P.slabs.push(lid);
  const glassTop = r => H.domeY + (H.top - H.domeY) * Math.sqrt(Math.max(0, 1 - (r / H.domeR) ** 2));
  const glass = shell(cx, cz, 0, H.domeR, glassTop, 0.3); P.surfaces.push(glass); P.slabs.push(glass);
  ring(P.obstacles, cx, cz, H.domeR + 0.05, 0.08, H.domeY - 0.1, H.domeY + 1.0);          // the glass at its foot, where it stands nearly straight up
  // the well's wall, the door's gap in it; the passage's two walls, each up to the hull over it; the helm (src/cabinlayout.js,
  // as the voyage's cabin has them, turned to the world); the rim all round but the door
  for (const b of craftSolids()) { const a = craftToWorld(b.x0, b.z1), c = craftToWorld(b.x1, b.z0); P.obstacles.push({ x0: a.x, x1: c.x, z0: a.z, z1: c.z, y0: fy + b.y0, y1: fy + b.y1 }); }
  ring(P.obstacles, cx, cz, H.cabinR + 0.35, 0.3, H.rimLow - 0.15, fy + 0.7, a => angDist(a, doorDir) < C.DOOR + 0.05);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = cx + Math.cos(a) * H.legR, z = cz + Math.sin(a) * H.legR; P.obstacles.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, y0: -1, y1: H.belly + 0.4 }); }
  // the ramp, from the hinge down to the ground, towards the dome
  const hz = cz - C.HINGE;
  P.ramp = { x0: cx - C.RAMP_W / 2, x1: cx + C.RAMP_W / 2, z0: hz - C.RUN, z1: hz, axis: 'z', h0: 0.02, h1: fy, thick: 0.15, skin: 'ramp', fixed: true, off: true };
  P.rampOn = on => { const i = P.surfaces.indexOf(P.ramp); if (on && i < 0) P.surfaces.push(P.ramp); if (!on && i >= 0) P.surfaces.splice(i, 1); };
  P.spawn = { x: cx, z: cz - 2.5, yaw: Math.PI, y: fy };
  P.reset = { x: cx, z: hz - C.RUN - 1.6 };                                                   // (R: at the foot of the ramp)


  // ---- the jump park
  const K = P.kickers = [
    { x0: 62, x1: 69, z0: -3, z1: 3, axis: 'x', h0: 0, h1: 2.3, ease: true },                       // the lift-off, over the first crater
    { x0: 118, x1: 124, z0: 46, z1: 52, axis: 'z', h0: 2.0, h1: 0, ease: true },                   // a kicker heading north, past the small crater
    { x0: 150, x1: 156, z0: -66, z1: -58, axis: 'x', h0: 0, h1: 1.8 },                               // up onto the table
    { x0: 156, x1: 172, z0: -66, z1: -58, axis: null, h0: 1.8, h1: 1.8 },                            // the table
    { x0: 172, x1: 178, z0: -66, z1: -58, axis: 'x', h0: 1.8, h1: 0 },                               // and down off it
    { x0: 206, x1: 212, z0: -12, z1: 12, axis: 'x', h0: 0, h1: 4, curve: 6 },                         // a quarter pipe at the far end (out past the track's Rim Turn)
    { x0: 70, x1: 76, z0: -48, z1: -42, axis: 'x', h0: 0, h1: 1.5, ease: true },
    { x0: 104, x1: 110, z0: 56, z1: 62, axis: 'x', h0: 1.5, h1: 0, ease: true },
  ];
  K.push(...trackPlan(P, moonH));      // the mice's track: its banked turn and its arches (and these, its kickers)
  for (const k of K) P.surfaces.push({ ...k, skin: 'kicker', fixed: true, kit: false });
  // boulders: never in the flat round the base or across the park's lanes
  const rr = (s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; })(77);
  P.rocks = [];
  for (let i = 0; i < 700 && P.rocks.length < 150; i++) {
    const x = (rr() * 2 - 1) * (B - 20), z = (rr() * 2 - 1) * (B - 20), s = 0.45 + Math.pow(rr(), 2.2) * 2.4;
    if (Math.hypot(x - S.x * 0.5, z - 4) < 74 || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + 8 || Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 4) continue;
    if (x > PARK.x0 - 4 && x < PARK.x1 + 4 && z > PARK.z0 - 4 && z < PARK.z1 + 4 && rr() < 0.85) continue;
    if (K.some(k => x > k.x0 - 4 && x < k.x1 + 4 && z > k.z0 - 4 && z < k.z1 + 4)) continue;
    if (onTrack(x, z, s + 2)) continue;      // (nor on the mice's track)
    const h = moonH(x, z); P.rocks.push({ x, z, s, h, yaw: rr() * TAU });
    P.obstacles.push({ x0: x - s * 0.72, x1: x + s * 0.72, z0: z - s * 0.72, z1: z + s * 0.72, y0: h - 0.3, y1: h + s * 0.95, rock: true });
  }
  return P;
}

// ------------------------------------------------------------- the meshes --
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const paintVC = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; };

function regolith() {
  const n = fbm(12);
  const t = canvasTex(256, 256, (x, w, h) => {
    const img = x.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const u = i / w * 8, v = y / h * 8, g = 120 + (n(u, v, 4) - 0.5) * 70 + (Math.random() - 0.5) * 26, k = (y * w + i) * 4; img.data[k] = g; img.data[k + 1] = g * 0.98; img.data[k + 2] = g * 0.95; img.data[k + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 60; k++) { const px = Math.random() * w, py = Math.random() * h, r = 1 + Math.random() * 5; x.strokeStyle = 'rgba(40,40,40,0.35)'; x.lineWidth = 1; x.beginPath(); x.arc(px, py, r, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(220,220,215,0.25)'; x.beginPath(); x.arc(px - 0.6, py - 0.6, r, Math.PI, Math.PI * 1.6); x.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// The ground's colour at a point, and where its texture lies: the same for the terrain and anything laid over it. Grey
// regolith, as the Apollo pictures have it: lighter highland, darker patches of mare, the fresh rims a little brighter.
// (The cheese is under it: it shows in the holes, src/moonbase.js and the holes' bowls below, not on the surface.)
const gN = fbm(44), mN = fbm(61);
export function groundColour(x, z, y) {
  const w = gN(x * 0.012 + 9, z * 0.012 + 9, 3), mare = smooth(0.46, 0.64, mN(x * 0.0045 + 3, z * 0.0045 + 7, 2));
  let k = (1.02 + 0.34 * w) * (1 - 0.3 * mare) + Math.min(0.3, Math.max(0, y - 0.6) * 0.05) - Math.max(0, -y) * 0.06;      // (the rims a little brighter; the great crater's wall no brighter than a rim)
  // the bigger craters' rays: streaks of bright ejecta flung out across the plain, and a bright apron round the rim
  for (let i = 0; i < RAYED.length; i++) { const c = RAYED[i], dx = x - c[0], dz = z - c[1], d = Math.sqrt(dx * dx + dz * dz) / c[2];
    if (d < 0.85 || d > 7.5) continue;
    const a = Math.atan2(dz, dx), ray = Math.pow(Math.max(0, 0.55 * Math.sin(a * 7 + i * 1.7) + 0.45 * Math.sin(a * 13 + i * 0.6 + 1.3)), 5);
    k += (ray * 0.42 * Math.exp(-(d - 1) * 0.5) + 0.16 * Math.exp(-(d - 1) * 2.2)) * smooth(0.85, 1.05, d); }
  return [k, k * 0.975, k * 0.93];
}
const RAYED = CRATERS.filter(c => c[2] >= 14);
// The regolith's grain at three scales, so it never shows its tiles: the texture as it is, a broad drift of it (lighter and
// darker patches tens of metres across) and a fine grain under the wheels. (One program for the near ground, the far and
// the collars.)
function detailed(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  vec3 broad = texture2D( map, vMapUv * 0.123 + 0.31 ).rgb, fine = texture2D( map, vMapUv * 4.7 + 0.17 ).rgb;
  sampledDiffuseColor.rgb *= mix( vec3( 1.0 ), broad * 5.2, 0.5 ) * mix( vec3( 1.0 ), fine * 5.2, 0.3 );
  diffuseColor *= sampledDiffuseColor;
#endif`); };
  m.customProgramCacheKey = () => 'moonground'; return m;
}
function terrain(size, seg, drop = null, rep = 60, tex, cut = null) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); let y = moonH(x, z);
    if (drop && Math.abs(x) < drop - 0.5 && Math.abs(z) < drop - 0.5) y -= 3;
    p.setY(i, y);
    col.set(groundColour(x, z, y), i * 3);
  }
  // The shadows, baked in: from each point, along the ground towards the low Sun; where the ground rises over the line to it
  // (a crater's far rim, the wall of a bowl, a ridge) the point is in shadow, near black, as on the Moon (no air, no fill).
  // (Out past the crater's wall, on the far ground, a shade lighter: the wall's long shadow there read as a black lake.)
  { const N = seg + 1, x0 = p.getX(0), z0 = p.getZ(0), d = (p.getX(1) - x0) || size / seg, dz = (p.getZ(N) - z0) || size / seg;
    const H = new Float32Array(N * N); for (let i = 0; i < N * N; i++) H[i] = p.getY(i);
    const at = (x, z) => { const fx = (x - x0) / d, fz = (z - z0) / dz; if (fx < 0 || fz < 0 || fx >= N - 1 || fz >= N - 1) return -1e9; const ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, k = iz * N + ix; return (H[k] * (1 - tx) + H[k + 1] * tx) * (1 - tz) + (H[k + N] * (1 - tx) + H[k + N + 1] * tx) * tz; };
    const step = Math.abs(d), reach = Math.min(size * 0.2, step * 28);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i); let occ = 0;
      for (let t = step; t <= reach && occ < 1; t += step) { const h = at(x + SUN_X * t, z + SUN_Z * t); if (h < -1e8) break; occ = Math.max(occ, smooth(0.0, 0.22 + step * 0.04, h - (y + t * SUN_T + 0.04))); }
      if (occ > 0) { const f = 1 - (drop ? 0.72 : 0.88) * occ; col[i * 3] *= f; col[i * 3 + 1] *= f; col[i * 3 + 2] *= f; }
    } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep, uv.getY(i) * rep);
  // where the plain is open (the way down to the mice's base, their shaft), no ground is drawn: those triangles are left out
  if (cut) { const ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2]; if (!cut(Math.min(p.getX(a), p.getX(b), p.getX(c)), Math.max(p.getX(a), p.getX(b), p.getX(c)), Math.min(p.getZ(a), p.getZ(b), p.getZ(c)), Math.max(p.getZ(a), p.getZ(b), p.getZ(c)))) keep.push(a, b, c); } g.setIndex(keep); }
  return new THREE.Mesh(g, std(0xffffff, { map: tex, vertexColors: true, roughness: 1 }));      // (no light of its own: in the shadows the Moon is black)
}

// A sign's face: the words fitted to the board, the largest size that fits.
export function signFace(text, open) {
  return canvasTex(1024, 192, (x, w, h) => {
    x.fillStyle = open ? '#f3e7c4' : '#0c1a2c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = open ? '#b88a2a' : '#e2cd94'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
    let size = 120; x.textAlign = 'center'; x.textBaseline = 'middle';
    do { x.font = `${open ? 700 : 400} ${size}px "Iowan Old Style", Palatino, Georgia, serif`; size -= 2; } while (x.measureText(text).width > w * 0.88 && size > 20);
    x.fillStyle = open ? '#3a2408' : '#fff3cf'; x.fillText(text, w / 2, h / 2 + 4);
  });
}

function rampGeo(s) {
  // the top sampled along the slope, closed down the sides and ends to the ground
  const n = s.axis ? 14 : 1, top = [], parts = [];
  const along = (t, u) => s.axis === 'z' ? [s.x0 + (s.x1 - s.x0) * u, s.z0 + (s.z1 - s.z0) * t] : [s.x0 + (s.x1 - s.x0) * t, s.z0 + (s.z1 - s.z0) * u];
  const pos = [], idx = [];
  const add = (x, y, z) => { pos.push(x, y, z); return pos.length / 3 - 1; };
  for (let i = 0; i <= n; i++) { const t = i / n, [x0, z0] = along(t, 0), [x1, z1] = along(t, 1); const h0 = s.axis ? heightOf(s, Math.min(s.x1, x0), Math.min(s.z1, z0)) : s.h0, h1 = s.axis ? heightOf(s, Math.min(s.x1, x1), Math.min(s.z1, z1)) : s.h0; top.push([add(x0, h0, z0), add(x1, h1, z1), add(x0, -0.3, z0), add(x1, -0.3, z1)]); }
  for (let i = 0; i < n; i++) { const [a, b, a0, b0] = top[i], [c, d, c0, d0] = top[i + 1]; idx.push(a, b, d, a, d, c, a0, a, c, a0, c, c0, b0, d, b, b0, d0, d); }
  const [a, b, a0, b0] = top[0], [c, d, c0, d0] = top[n]; idx.push(a0, b0, b, a0, b, a, c0, c, d, c0, d, d0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); void parts; return ng;
}

function rockGeo(seed = 5, ao = false) {
  // (angular: few faces, pushed about hard, as broken rock is; flat-shaded where it is drawn)
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, n = fbm(seed), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.62 + 0.7 * n(v.x * 2.6 + 3, v.y * 2.6 + v.z * 2.1 + 3, 1); v.multiplyScalar(k); if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  // (ao: darker low down where it sits in the dust, lighter on its crown, a few lighter flecks: vertex colour)
  if (ao) { const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = (0.5 + 0.55 * smooth(-0.2, 0.9, y)) * (0.9 + 0.2 * n(p.getX(i) * 5, p.getZ(i) * 5 + y, 1)); c.set([f, f, f * 0.97], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  return g;
}

// The highlands beyond the great crater, round the whole horizon (the owner, 2026-12-08: "The moon background mountains in
// the distance look off": they were thin grey cones, cut-outs on the skyline). Now as the Apollo pictures have them: soft,
// rounded massifs, worn smooth by the ages, kilometres off and hundreds of metres high, crowding one behind another to a
// far skyline of higher ground; grey, a little warmer or cooler from one to the next, the regolith's grain on them (the
// ground's own program); lit hard by the low Sun on the faces that turn to it, and black on the others and in the shadows
// they throw across each other (baked, as the plain's are: no air, no fill). One mesh, a grid round the horizon.
function mountains(lowmem, tex) {
  const NA = lowmem ? 320 : 600, NR = lowmem ? 26 : 40, R0 = 820, R1 = 2900, rad = j => R0 + (R1 - R0) * Math.pow(j / NR, 1.5);
  const n = fbm(83), q = fbm(29), w = fbm(53);
  let sd = 4049; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  // the massifs: [x, z, radius, height, stretch, and the cosine and sine of its turn], nearer ones lower, the far ones the great heights
  const MS = [];
  for (let i = 0; i < 64; i++) { const a = r() * TAU, f = Math.pow(r(), 0.8), d = 1300 + f * 1400, s = 380 + r() * 620, H = s * (0.17 + 0.2 * r()) * (0.42 + 0.68 * f); const k = 1 + r() * 1.3, t = r() * Math.PI; MS.push([Math.sin(a) * d, -Math.cos(a) * d, s, H, k, Math.cos(t), Math.sin(t)]); }
  const height = (x, z) => {
    const rr = Math.hypot(x, z);
    let sum = 0, top = 0;      // (merged softly: the highest, and a little of the rest, so neighbours make a range, not a pile)
    for (const [mx, mz, s, H, k, c, sn] of MS) { const dx = x - mx, dz = z - mz, L = s * k; if (dx > L || dx < -L || dz > L || dz < -L) continue; const u = (dx * c + dz * sn) / L, v = (-dx * sn + dz * c) / s, d = Math.sqrt(u * u + v * v); if (d < 1) { const b = 1 - d, h = H * b * b * (3 - 2 * b); sum += h; top = Math.max(top, h); } }
    const spur = 1 - Math.abs(2 * n(x * 0.0042 + 7, z * 0.0042 + 7, 3) - 1);
    return -4 + 30 * smooth(R0, 1700, rr) + 130 * smooth(1900, R1, rr) + (top + 0.3 * (sum - top)) * (0.9 + 0.2 * spur) + 30 * (w(x * 0.003 + 2, z * 0.003 + 2, 3) - 0.5) * smooth(R0, 1300, rr);
  };
  const N1 = NR + 1, pos = new Float32Array((NA + 1) * N1 * 3), col = new Float32Array((NA + 1) * N1 * 3), uv = new Float32Array((NA + 1) * N1 * 2), Hg = new Float32Array((NA + 1) * N1);
  for (let i = 0; i <= NA; i++) {
    const a = i / NA * TAU, sa = Math.sin(a), ca = Math.cos(a);
    for (let j = 0; j <= NR; j++) {
      const R = rad(j), x = sa * R, z = -ca * R, y = height(x, z), k = i * N1 + j;
      pos.set([x, y, z], k * 3); Hg[k] = y; uv.set([x / 150, z / 150], k * 2);
      // the colour: the plain's where it rises out of it, then highland grey, warmer here, cooler there, the crests paler
      const g = groundColour(x, z, 0), tone = 0.93 + 0.22 * (q(x * 0.0021 + 5, z * 0.0021 + 5, 3) - 0.5) * 2, warm = q(x * 0.0013 + 11, z * 0.0013 - 4, 2) - 0.5;
      const hi = smooth(R0 + 80, R0 + 420, R) * (0.98 + 0.1 * smooth(80, 420, y)), b = tone * (1 + 0.1 * smooth(150, 450, y));
      col.set([g[0] + (b * (1 + 0.05 * warm) - g[0]) * hi, g[1] + (b * 0.975 - g[1]) * hi, g[2] + (b * (0.93 - 0.06 * warm) - g[2]) * hi], k * 3);
    }
  }
  const idx = [];
  for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * N1 + j, b = a + N1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  geo.computeVertexNormals();
  // the dark: faces turned from the Sun go black, and so does all that another massif stands between the Sun and
  const at = (x, z) => { const R = Math.hypot(x, z); if (R < R0 || R >= R1) return -1e9; const fj = NR * Math.pow((R - R0) / (R1 - R0), 1 / 1.5), fi = ((Math.atan2(x, -z) + TAU) % TAU) / TAU * NA, i0 = Math.floor(fi), j0 = Math.min(NR - 1, Math.floor(fj)), ti = fi - i0, tj = fj - j0, k = i0 * N1 + j0; return (Hg[k] * (1 - tj) + Hg[k + 1] * tj) * (1 - ti) + (Hg[k + N1] * (1 - tj) + Hg[k + N1 + 1] * tj) * ti; };
  const nrm = geo.attributes.normal, step = lowmem ? 34 : 26;
  for (let k = 0; k < Hg.length; k++) {
    const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2];
    const face = smooth(-0.04, 0.16, nrm.getX(k) * SUN.x + nrm.getY(k) * SUN.y + nrm.getZ(k) * SUN.z);
    let occ = 0; for (let t = step; t < 1400 && occ < 1; t += step) { const h = at(x + SUN_X * t, z + SUN_Z * t); if (h < -1e8) break; occ = Math.max(occ, smooth(0, 6, h - (y + t * SUN_T))); }
    const f = 0.05 + 0.95 * Math.min(face, 1 - occ); col[k * 3] *= f; col[k * 3 + 1] *= f; col[k * 3 + 2] *= f;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(geo, detailed(std(0xffffff, { map: tex, vertexColors: true, roughness: 1 })));
  mesh.name = 'far mountains'; mesh.frustumCulled = false; return mesh;
}

// ------------------------------------------------------------ glows, the dome outside --
const EARTH_DIR = dirAE(27, 15);      // (as src/voyage.js MOON_EARTH: the Earth's light falls on the dome's far side)

// Soft glows round the lamps (there is no bloom here): one draw call of additive points, each [x, y, z, size (metres),
// r, g, b, kind]. kind 0 always lit; 1 comes up with the house lights (setLights); 2 twinkles a little (not in Reduce motion).
export function makeHalos(list) {
  const n = list.length, pos = new Float32Array(n * 3), tint = new Float32Array(n * 3), size = new Float32Array(n), kind = new Float32Array(n), ph = new Float32Array(n);
  list.forEach((h, i) => { pos.set(h.slice(0, 3), i * 3); size[i] = h[3]; tint.set(h.slice(4, 7), i * 3); kind[i] = h[7] || 0; ph[i] = i * 2.39; });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('tint', new THREE.BufferAttribute(tint, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1)); g.setAttribute('kind', new THREE.BufferAttribute(kind, 1)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const U = { uScale: { value: 600 }, uOpen: { value: 0 }, uT: { value: 0 }, uCalm: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 tint; attribute float size, kind, ph; uniform float uScale, uOpen, uT, uCalm; varying vec3 vC;
      void main() { float on = kind > 0.5 && kind < 1.5 ? 0.25 + 0.75 * uOpen : 1.0; float tw = kind > 1.5 ? (1.0 - uCalm) * 0.3 * sin(uT * 2.3 + ph) : 0.0;
        vC = tint * on * (1.0 + tw); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(size * uScale / max(0.1, -mv.z), 0.0, 256.0); }`,
    fragmentShader: `varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.4) * 0.7 + 0.8 * pow(max(0.0, 1.0 - d * 3.0), 2.0); if (a < 0.004) discard; gl_FragColor = vec4(vC * a, 1.0); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9; pts.name = 'halos'; pts.userData.u = U;
  return pts;
}

// The dome from outside (the owner, 2026-12-05, of the plain grey grid ball: "the dome itself appears weak from the
// outside; overall, it isn't impressive"). An observatory of glass and brass on a drum of pale stone: brass ribs over the
// glass that catch the low Sun; the glass dark, with the galaxy map inside glimmering through it high up and the cove's warm
// light washing up it low down; tall arched windows round the drum, the warm red room and the gilt of a frame in each; a
// cornice and a plinth; a lantern on the crown, lit, a copper cap and a crystal on it; lamps set in the ground round the
// foot washing up the pilasters; the Earth's blue-white on the side that faces it, and a rim of it round the silhouette
// against the black. The porch: a portico of columns, an entablature under the sign, a pediment over it; its floor the forecourt's paving.
// No light of its own (emissive, additive and painted only); the lamps come up with setLights.
function domeOutside(d, D, lampMat, P, halos) {
  const R = D.OUT, Y0 = D.WALL, NB = 22, span = TAU - 2 * DOOR_A, mats = [];
  let s = 3; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // ---- the glass
  const paneTex = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { const px = rnd() * w, py = rnd() * h * 0.78, rad = 18 + rnd() * 80, c = rnd() < 0.5 ? '130,95,210' : '70,125,230', gr = x.createRadialGradient(px, py, 0, px, py, rad); gr.addColorStop(0, `rgba(${c},${0.16 + rnd() * 0.2})`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    for (let i = 0; i < 320; i++) { x.fillStyle = `rgba(235,238,255,${0.3 + rnd() * 0.6})`; const z = rnd() < 0.1 ? 2.5 : 1.5; x.fillRect(rnd() * w, rnd() * h * 0.85, z, z); }
    const gr = x.createLinearGradient(0, h, 0, h * 0.6); gr.addColorStop(0, 'rgba(255,184,104,0.8)'); gr.addColorStop(0.35, 'rgba(225,120,70,0.25)'); gr.addColorStop(1, 'rgba(160,60,40,0)'); x.fillStyle = gr; x.fillRect(0, h * 0.6, w, h * 0.4);
    x.strokeStyle = 'rgba(0,0,0,0.92)'; x.lineWidth = 3;      // (the glazing bars between the ribs: the ribs are geometry)
    for (let i = 0; i < 48; i++) { x.beginPath(); x.moveTo(i * w / 48 + 0.5, h * 0.12); x.lineTo(i * w / 48 + 0.5, h); x.stroke(); }
    for (const th of [15, 35, 55, 75, 84]) { const y = th / 90 * h; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
  });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1d2836, roughness: 0.16, metalness: 0.55, emissive: 0xffffff, emissiveMap: paneTex, emissiveIntensity: 0.75 }); mats.push(glass);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 28, 0, TAU, 0, Math.PI / 2), glass); shell.position.y = Y0; shell.name = 'dome glass'; d.add(shell);
  // ---- the drum: pale stone, a pilaster at each bay's edge, an arched window in each, lit from within
  const win = (x, w, h) => { const x0 = w * 0.3, x1 = w * 0.7, ya = h * 0.3, y1 = h * 0.8; x.beginPath(); x.moveTo(x0, y1); x.lineTo(x0, ya); x.arc(w / 2, ya, (x1 - x0) / 2, Math.PI, 0); x.lineTo(x1, y1); x.closePath(); };
  const drumTex = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#e6dcc6'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,100,70,0.3)'; x.lineWidth = 1.5;
    for (let j = 1; j < 9; j++) { const y = j * h / 9; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let i = 0; i < 4; i++) { const xx = (i + (j % 2) * 0.5) * w / 4; x.beginPath(); x.moveTo(xx, y - h / 9); x.lineTo(xx, y); x.stroke(); } }
    for (let i = 0; i < 700; i++) { const v = rnd() < 0.5 ? '255,250,235' : '110,95,70'; x.fillStyle = `rgba(${v},${0.06 + rnd() * 0.1})`; x.fillRect(rnd() * w, rnd() * h, 2, 2); }
    for (const [x0, dir] of [[0, 1], [w, -1]]) { x.fillStyle = '#f3ebdb'; x.fillRect(dir > 0 ? 0 : w - 24, 0, 24, h); x.fillStyle = 'rgba(80,62,36,0.4)'; x.fillRect(dir > 0 ? 24 : w - 27, 0, 3, h); void x0; }
    x.fillStyle = '#cbbd9d'; x.fillRect(0, h - 20, w, 20); x.fillStyle = '#d6c9ac'; x.fillRect(0, 0, w, 12);
    x.fillStyle = '#16110e'; win(x, w, h); x.fill(); x.strokeStyle = '#b48d43'; x.lineWidth = 5; win(x, w, h); x.stroke();
    x.fillStyle = '#d7caa9'; x.fillRect(w * 0.27, h * 0.8, w * 0.46, 8);      // (the sill)
  });
  const drumGlow = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    x.save(); win(x, w, h); x.clip();
    const gr = x.createLinearGradient(0, h * 0.2, 0, h * 0.8); gr.addColorStop(0, '#ffd590'); gr.addColorStop(0.4, '#b8503a'); gr.addColorStop(1, '#5e2216'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#ffd27a'; x.lineWidth = 6; x.strokeRect(w * 0.38, h * 0.42, w * 0.24, h * 0.22);      // (the gilt of a frame on the far wall, no more: the picture is not drawn)
    x.fillStyle = '#2a0c08'; x.fillRect(w * 0.4, h * 0.44, w * 0.2, h * 0.18);
    x.fillStyle = 'rgba(0,0,0,0.85)'; x.fillRect(w * 0.495, 0, 4, h); x.fillRect(0, h * 0.52, w, 4);      // (the window's bars)
    x.restore();
    for (const cx of [0, w]) { const g2 = x.createRadialGradient(cx, h, 0, cx, h, h * 0.85); g2.addColorStop(0, 'rgba(255,196,120,0.62)'); g2.addColorStop(0.5, 'rgba(255,170,90,0.18)'); g2.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); }      // (the lamp in the ground below each pilaster, washing up it)
  });
  for (const t of [drumTex, drumGlow]) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(NB, 1); }
  const drum = new THREE.MeshStandardMaterial({ map: drumTex, emissive: 0xffffff, emissiveMap: drumGlow, emissiveIntensity: 0.6, roughness: 0.78, metalness: 0.02 }); mats.push(drum);
  const wallGeo = new THREE.CylinderGeometry(R, R, Y0, 132, 1, true, DOOR_A, span); wallGeo.translate(0, Y0 / 2, 0);
  d.add(new THREE.Mesh(wallGeo, drum));
  const stone = std(0xe9e1cd, { roughness: 0.72, metalness: 0.02, emissive: 0x2c261a, emissiveIntensity: 0.6, side: THREE.DoubleSide }); mats.push(stone);
  const brass = std(0xd2a850, { metalness: 0.7, roughness: 0.3, emissive: 0x3a2808, emissiveIntensity: 0.7 }); mats.push(brass);
  const copper = std(0x5fa48e, { metalness: 0.45, roughness: 0.42, emissive: 0x0d2a22, emissiveIntensity: 0.7 }); mats.push(copper);
  const V2 = (r, y) => new THREE.Vector2(r, y);
  const stoneParts = [
    new THREE.LatheGeometry([V2(R - 0.02, Y0 - 0.38), V2(R + 0.12, Y0 - 0.34), V2(R + 0.14, Y0 - 0.2), V2(R + 0.34, Y0 - 0.1), V2(R + 0.38, Y0 + 0.08), V2(R + 0.2, Y0 + 0.14), V2(R + 0.02, Y0 + 0.2)], 132),      // the cornice
    new THREE.LatheGeometry([V2(R - 0.02, 0), V2(R + 0.24, 0), V2(R + 0.24, 0.3), V2(R + 0.1, 0.4), V2(R - 0.02, 0.44)], 120, DOOR_A + 0.02, span - 0.04),      // the plinth
  ];
  // ---- the ribs over the glass: meridians from the cornice to the lantern, rings across them
  const ribs = [], rr = R + 0.05, thL = Math.asin(2.0 / rr);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, pts = []; for (let k = 0; k <= 18; k++) { const th = thL + (Math.PI / 2 - thL) * k / 18; pts.push(new THREE.Vector3(Math.sin(a) * Math.sin(th) * rr, Y0 + Math.cos(th) * rr, Math.cos(a) * Math.sin(th) * rr)); } ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.11, 5, false)); }
  for (const deg of [25, 45, 65]) { const th = deg * Math.PI / 180; ribs.push(new THREE.TorusGeometry(Math.sin(th) * rr, 0.09, 5, 96).rotateX(Math.PI / 2).translate(0, Y0 + Math.cos(th) * rr, 0)); }
  // ---- the lantern on the crown: a ring, eight brass posts round lit glass, a copper cap, a crystal on a spike
  const yb = Y0 + Math.sqrt(R * R - 1.95 * 1.95);
  ribs.push(new THREE.CylinderGeometry(2.05, 2.15, 0.5, 32).translate(0, yb + 0.1, 0), new THREE.CylinderGeometry(1.9, 1.9, 0.24, 32).translate(0, yb + 2.2, 0));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; ribs.push(new THREE.BoxGeometry(0.16, 1.75, 0.16).translate(Math.sin(a) * 1.66, yb + 1.22, Math.cos(a) * 1.66)); }
  const yCap = yb + 2.32, yTip = yCap + 1.25 + 1.0;
  ribs.push(new THREE.ConeGeometry(0.1, 1.0, 8).translate(0, yCap + 1.25 + 0.4, 0));
  d.add(new THREE.Mesh(new THREE.SphereGeometry(1.98, 28, 8, 0, TAU, 0, Math.PI / 2).scale(1, 0.64, 1).translate(0, yCap, 0), copper));
  const lanternMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.55, 0.3) }); mats.push(lanternMat);
  d.add(new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 1.75, 24, 1, true).translate(0, yb + 1.22, 0), lanternMat));
  const orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.0, 0.82) }); mats.push(orbMat);
  d.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0).scale(0.8, 1.5, 0.8).translate(0, yTip, 0), orbMat));
  halos.push([D.x, yb + 1.2, D.z, 9, 0.55, 0.36, 0.16, 1], [D.x, yTip, D.z, 3.2, 0.35, 0.8, 0.55, 0]);
  P.obstacles.push({ x0: D.x - 2.15, x1: D.x + 2.15, z0: D.z - 2.15, z1: D.z + 2.15, y0: yb - 0.4, y1: yTip + 0.5 });
  // ---- the lamps in the ground round the foot, one under each pilaster, and their pools on the regolith
  const fixtures = [], pools = [];
  for (let k = 1; k < NB; k++) { const a = DOOR_A + k * span / NB, sx = Math.sin(a), sz = Math.cos(a), r = R + 0.7;
    ribs.push(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 12).translate(sx * r, 0.035, sz * r)); fixtures.push(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 10).translate(sx * r, 0.045, sz * r));
    pools.push(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2).translate(sx * (R + 0.9), 0.03, sz * (R + 0.9)));
    halos.push([D.x + sx * (R + 0.75), 0.3, D.z + sz * (R + 0.75), 1.1, 0.9, 0.62, 0.34, 1]); }
  // ---- the portico: four columns, an entablature under the sign, a pediment over it
  const pw = D.DOOR_W / 2, pz0 = R - 0.2, pz1 = R + D.PORCH, cz = pz1 - 0.35;
  // (the doorway's cheeks and lintel run in through the drum's whole thickness, to just inside the inner wall's cut ends, and
  // the cheeks' faces stand just inside those ends: the owner, 2026-12-09, saw the stars through a slit where the inner wall
  // stopped short of a cheek that began only 0.2 m in from the outer face)
  const zi = D.IN * Math.cos(DOOR_A) - 0.04, xi = D.IN * Math.sin(DOOR_A) - 0.006, cw = pw + 0.3 - xi;
  stoneParts.push(
    new THREE.BoxGeometry(cw, D.DOOR_H + 0.3, pz1 - zi).translate(-(xi + cw / 2), (D.DOOR_H + 0.3) / 2, (zi + pz1) / 2),
    new THREE.BoxGeometry(cw, D.DOOR_H + 0.3, pz1 - zi).translate(xi + cw / 2, (D.DOOR_H + 0.3) / 2, (zi + pz1) / 2),
    new THREE.BoxGeometry(D.DOOR_W + 0.7, 0.3, pz1 - zi + 0.1).translate(0, D.DOOR_H + 0.15, (zi + pz1) / 2 + 0.05),
    new THREE.BoxGeometry(9.4, 0.36, 0.9).translate(0, 3.44, cz));
  { const sh = new THREE.Shape(); sh.moveTo(-4.8, 0); sh.lineTo(4.8, 0); sh.lineTo(0, 1.55); sh.closePath();
    stoneParts.push(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }).translate(0, 5.25, cz - 0.45));
    ribs.push(new THREE.BoxGeometry(9.7, 0.08, 0.606).translate(0, 5.25, cz - 0.153), new THREE.TorusGeometry(0.38, 0.06, 6, 24).translate(0, 5.8, cz + 0.08)); }      // (the brass strip's back 6 mm proud of the pediment's: they were one plane, brass and stone in turn)
  for (const sx of [-1, 1]) for (const cx of [3.25, 4.2]) { const x = sx * cx;
    stoneParts.push(new THREE.CylinderGeometry(0.2, 0.24, 2.86, 16).translate(x, 0.26 + 1.43, cz), new THREE.BoxGeometry(0.62, 0.26, 0.62).translate(x, 0.13, cz), new THREE.BoxGeometry(0.6, 0.16, 0.6).translate(x, 3.22, cz));
    ribs.push(new THREE.CylinderGeometry(0.3, 0.22, 0.1, 16).translate(x, 3.094, cz));      // (its top 4 mm up in the capital: they were one plane, brass and two-sided stone)
    P.obstacles.push({ x0: D.x + x - 0.32, x1: D.x + x + 0.32, z0: D.z + cz - 0.32, z1: D.z + cz + 0.32, y0: -1, y1: 3.4 }); }
  for (const sx of [-1, 1]) { fixtures.push(new THREE.SphereGeometry(0.17, 12, 8).translate(sx * 4.2, 3.95, cz + 0.1)); ribs.push(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6).translate(sx * 4.2, 3.72, cz + 0.1)); halos.push([D.x + sx * 4.2, 3.95, D.z + cz + 0.15, 2.6, 0.9, 0.66, 0.36, 1]); }
  fixtures.push(new THREE.SphereGeometry(0.16, 12, 8).translate(0, 5.8, cz + 0.08));      // (a lamp in the pediment's brass ring)
  halos.push([D.x, 5.8, D.z + cz + 0.2, 1.8, 0.7, 0.5, 0.26, 1], [D.x, 1.7, D.z + pz1 - 0.6, 5.0, 0.32, 0.2, 0.1, 1]);      // (and the warm of the open door)
  // (no steps drawn before the door: the porch is paved with the forecourt, flush, as the toy drives it: src/moongrounds.js)
  // (no underside on what stands on the ground, the plinth, the cheeks, the columns' bases: under the paving, never seen, and
  // the stone being two-sided, they showed through the regolith they lay on as a flicker)
  const noFoot = geo => { const p = geo.attributes.position, keep = []; for (let t = 0; t < p.count; t += 3) if (Math.max(Math.abs(p.getY(t)), Math.abs(p.getY(t + 1)), Math.abs(p.getY(t + 2))) > 1e-4) keep.push(t);
    const out = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(geo.attributes)) { const s = a.itemSize, arr = new a.array.constructor(keep.length * 3 * s); keep.forEach((t, i) => arr.set(a.array.subarray(t * s, (t + 3) * s), i * 3 * s)); out.setAttribute(k, new THREE.BufferAttribute(arr, s)); } return out; };
  d.add(new THREE.Mesh(noFoot(mergeGeometries(stoneParts.map(q => q.index ? q.toNonIndexed() : q))), stone));
  d.add(new THREE.Mesh(mergeGeometries(ribs.map(q => q.index ? q.toNonIndexed() : q)), brass));
  d.add(new THREE.Mesh(mergeGeometries(fixtures.map(q => q.index ? q.toNonIndexed() : q)), lampMat));
  const poolMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), color: new THREE.Color(0.2, 0.13, 0.06), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); mats.push(poolMat);
  const pm = new THREE.Mesh(mergeGeometries(pools), poolMat); pm.renderOrder = 2; d.add(pm);
  // ---- the Earth's light on the side that faces it, and a rim of it (and of the Sun, and of the lamps) round the silhouette
  const rimU = { uE: { value: EARTH_DIR.clone() }, uS: { value: SUN.clone() }, uOpen: { value: 0 } };
  const rimM = new THREE.ShaderMaterial({ uniforms: rimU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uE, uS; uniform float uOpen; varying vec3 vN, vW;
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(n, v)), fr = f * f * f;
        float e = max(0.0, dot(n, uE)), s = max(0.0, dot(n, uS));
        vec3 c = vec3(0.42, 0.6, 1.0) * (e * e * 0.2 + fr * e * 1.2) + vec3(1.0, 0.86, 0.62) * fr * s * 0.3 + vec3(1.0, 0.58, 0.3) * fr * (0.06 + 0.14 * uOpen) * (1.0 - s);
        gl_FragColor = vec4(c, 1.0); }` }); mats.push(rimM);
  const rim = new THREE.Mesh(mergeGeometries([new THREE.SphereGeometry(R + 0.17, 64, 16, 0, TAU, 0, Math.PI / 2).translate(0, Y0, 0), new THREE.CylinderGeometry(R + 0.4, R + 0.4, Y0, 72, 1, true, DOOR_A + 0.3, span - 0.6).translate(0, Y0 / 2, 0)]), rimM);
  rim.renderOrder = 3; rim.name = 'dome rim'; d.add(rim);
  return { mats, top: new THREE.Vector3(D.x, yTip + 0.4, D.z), cz, pz1, poolMat,
    setLights(k) { glass.emissiveIntensity = 0.55 + 0.4 * k; drum.emissiveIntensity = 0.35 + 0.55 * k; lanternMat.color.setRGB(0.6 + 0.4 * k, 0.42 + 0.4 * k, 0.22 + 0.3 * k); poolMat.color.setRGB(0.08 + 0.22 * k, 0.05 + 0.15 * k, 0.02 + 0.07 * k); rimU.uOpen.value = k; } };
}

// What stands on the Moon. `P` is moonPlan(); `arts` how many slots the dome needs.
/** opts: what the mice's base needs (src/moonbase.js buildMoonBase): lowmem, driven, caught. */
export function buildMoon(P, nArts = 12, opts = {}) {
  const g = new THREE.Group(); g.name = 'moon';
  const tex = regolith(), extraMats = [];
  // (the cut: a triangle whose box meets a hole's, grown by a margin the collars laid round them cover, src/moonbase.js)
  const hole = m => (x0, x1, z0, z1) => (x1 > TUN.open - m && x0 < TUN.x1 + m && z1 > TUN.z0 - m && z0 < TUN.z1 + m) || (Math.max(Math.abs(Math.max(x0, Math.min(SHAFT.x, x1)) - SHAFT.x), 0) ** 2 + (Math.max(z0, Math.min(SHAFT.z, z1)) - SHAFT.z) ** 2 < (SHAFT.r + m) ** 2);
  // (and any triangle under the kerbs either side of the way down: their undersides, two-sided, lay in the ground's plane and
  // flickered through it. What that takes away, 2.5 m at most past a kerb, is all under the collar, below)
  const kerbs = (x0, x1, z0, z1) => x1 > TUN.open - 0.6 && x0 < TUN.x1 + 0.02 && ((z1 > TUN.z0 - 0.5 && z0 < TUN.z0) || (z1 > TUN.z1 && z0 < TUN.z1 + 0.5));
  const ground = terrain(600, 240, null, 70, tex, (x0, x1, z0, z1) => hole(1.0)((x0 + x1) / 2, (x0 + x1) / 2, (z0 + z1) / 2, (z0 + z1) / 2) || kerbs(x0, x1, z0, z1)); g.add(ground);
  const far = terrain(3000, 75, 300, 300, tex, hole(2)); far.position.y = -0.02; g.add(far);
  const hills = mountains(opts.lowmem, tex); g.add(hills);
  for (const m of [ground.material, far.material]) detailed(m);
  // collars of ground laid round the holes, over the ragged edge the grid leaves (the plain is flat there): the same colour and grain
  { const parts = [], add = geo => { const p = geo.attributes.position, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.006); col.set(groundColour(x, z, 0), i * 3); uv[i * 2] = (x + 300) / 600 * 70; uv[i * 2 + 1] = (300 - z) / 600 * 70; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); parts.push(geo.index ? geo.toNonIndexed() : geo); };
    const m = 3.2, x0 = TUN.open, x1 = TUN.x1, z0 = TUN.z0, z1 = TUN.z1;
    for (const [ax, bx, az, bz] of [[x0 - m, x1 + m, z1, z1 + m], [x0 - m, x1 + m, z0 - m, z0], [x0 - m, x0, z0, z1], [x1, x1 + m, z0, z1]]) add(new THREE.PlaneGeometry(bx - ax, bz - az, 4, 2).rotateX(-Math.PI / 2).translate((ax + bx) / 2, 0, (az + bz) / 2));
    add(new THREE.RingGeometry(SHAFT.r, SHAFT.r + m, 40, 2).rotateX(-Math.PI / 2).translate(SHAFT.x, 0, SHAFT.z));
    const cm = detailed(ground.material.clone()); cm.polygonOffset = true; cm.polygonOffsetFactor = -1; cm.polygonOffsetUnits = -1;
    const collar = new THREE.Mesh(mergeGeometries(parts), cm); collar.geometry.computeVertexNormals(); g.add(collar); g.userData.collarMat = cm; }

  // ---- the dome
  const D = DOME, d = new THREE.Group(); d.position.set(D.x, 0, D.z); g.add(d);
  const white = std(0xe9e1cd, { roughness: 0.72, metalness: 0.02, emissive: 0x2c261a, emissiveIntensity: 0.6 });      // (the stone over the door)
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.45, 0.35) });
  const halos = [], outside = domeOutside(d, D, lampMat, P, halos);
  // (the inside, the room and the galaxy map on the dome over it: src/moondome.js, below)
  // over the door
  const lintel = new THREE.CylinderGeometry(D.OUT, D.OUT, D.WALL - D.DOOR_H, 8, 1, true, -DOOR_A, 2 * DOOR_A); lintel.translate(0, D.DOOR_H + (D.WALL - D.DOOR_H) / 2, 0);
  d.add(new THREE.Mesh(lintel, white));
  const pz1 = D.OUT + D.PORCH;
  const doorLamp = new THREE.Mesh(new THREE.BoxGeometry(D.DOOR_W, 0.06, 0.12).translate(0, D.DOOR_H - 0.05, pz1 - 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.8) }));
  d.add(doorLamp);
  const sign = new THREE.Group(); sign.position.set(0, D.DOOR_H + 1.3, pz1); d.add(sign);
  const closed = signFace('Sorry, the Museum is Closed', false), open = signFace('The Museum is Open', true);
  const edge = std(0xc9a24e, { metalness: 0.7, roughness: 0.35 });
  const signFront = new THREE.MeshStandardMaterial({ map: closed, emissiveMap: closed, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 });
  const signBack = new THREE.MeshStandardMaterial({ map: open, emissiveMap: open, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.6 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(7, 1.31, 0.12), [edge, edge, edge, edge, signFront, signBack]);
  sign.add(board);
  for (const s of [-1, 1]) d.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1).translate(s * 3.2, D.DOOR_H + 0.55, pz1), edge));
  // lamps: the cove along the cornice, the picture lights, the cabinet's: they come up when the museum opens (lampMat, above)
  const light = new THREE.PointLight(0xfff0d8, 30, 46, 1.2); light.position.set(D.x, 9, D.z); g.add(light);      // (beside the dome's group, not in it: the dome is put away while the camera is under the cheese, and a light that comes and goes changes every material)
  // the room: walls, the hang, the bays, the centre, the floor, the galaxy map over it all
  const L = domeLayout(nArts);
  d.updateMatrixWorld(true);
  const room = buildDomeInside(d, D, L, { lowmem: opts.lowmem, nBooks: opts.books || 0, nItems: opts.items || 0, lampMat });
  const { wallInMat, ceilMat, shelfSpots, cabSpots } = room;

  // ---- opening night. Outside: a red carpet from the porch towards the saucer, brass lamp posts along it, banners on
  // tall poles either side of the porch, bunting from the dome's crown down to them, and two searchlights behind the dome
  // sweeping the black sky (setLights brings the lamps up; update() swings the beams). Inside: a lamp over each picture,
  // a pool of warm light on the floor before it, two benches, and a chandelier of the mice's crystal under the crown.
  const gala = new THREE.Group(); gala.name = 'opening night'; g.add(gala);
  const porchZ = D.z + D.OUT + D.PORCH, carpetL = 13;
  // the carpet: unbroken from just inside the door, over the porch and the forecourt, to under the foot of the saucer's
  // ramp (the owner, 2026-12-08: "the ramp and carpet don't meet"), a brass sill where it meets the ramp and the door; laid
  // flat on the paving, a hair over it, so the toy's wheels are on it and nothing steps (src/moongrounds.js CARPET)
  { const CL = CARPET.z1 - CARPET.z0;
    const red = canvasTex(128, 1024, (x, w, h) => { x.fillStyle = '#7a1018'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '168,34,44' : '58,6,10'},${0.12 + Math.random() * 0.22})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 1 + Math.random() * 3); }      // (the pile)
      x.fillStyle = '#d9b25a'; x.fillRect(0, 0, 8, h); x.fillRect(w - 8, 0, 8, h); x.fillStyle = '#4e080d'; x.fillRect(8, 0, 3, h); x.fillRect(w - 11, 0, 3, h);
      x.fillStyle = 'rgba(217,178,90,0.85)'; for (let y = 0; y < h; y += 16) for (const cx of [17, w - 17]) { x.beginPath(); x.moveTo(cx, y); x.lineTo(cx + 4, y + 8); x.lineTo(cx, y + 16); x.lineTo(cx - 4, y + 8); x.closePath(); x.fill(); }      // (a gold chain of lozenges inside the border)
      x.fillRect(23, 0, 1, h); x.fillRect(w - 24, 0, 1, h); });
    red.wrapT = THREE.RepeatWrapping; red.repeat.set(1, CL / 5.5);
    const cg = new THREE.PlaneGeometry(CARPET.half * 2, CL, 1, 24).rotateX(-Math.PI / 2).translate(D.x, 0, (CARPET.z0 + CARPET.z1) / 2), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setY(i, moonH(cp.getX(i), cp.getZ(i)) + 0.014);
    const carpet = new THREE.Mesh(cg, std(0xffffff, { map: red, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); carpet.renderOrder = 1; carpet.name = 'red carpet'; gala.add(carpet);
    // the brass: a low wedge at the ramp's foot (from the carpet up to the ramp's deck, so its edge is no step), a rod at the door
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.34, 0); sh.lineTo(0.34, 0.07); sh.closePath();
    const wedge = new THREE.ExtrudeGeometry(sh, { depth: CRAFT.RAMP_W + 0.08, bevelEnabled: false }).translate(0, 0, -(CRAFT.RAMP_W + 0.08) / 2).rotateY(-Math.PI / 2).translate(D.x, 0.012, SAUCER.z - CRAFT.HINGE - CRAFT.RUN - 0.33);
    const rod = new THREE.CylinderGeometry(0.018, 0.018, CARPET.half * 2 + 0.06, 8).rotateZ(Math.PI / 2).translate(D.x, 0.02, CARPET.z0 + 0.04);
    const sill = std(0xc9a24e, { metalness: 0.75, roughness: 0.32, emissive: 0x2a1c06, emissiveIntensity: 0.6 }); extraMats.push(sill);
    gala.add(new THREE.Mesh(mergeGeometries([wedge.toNonIndexed(), rod.toNonIndexed()].map(q => { q.deleteAttribute('uv'); return q; })), sill)); }
  const brass = std(0xc9a24e, { metalness: 0.75, roughness: 0.3 }), posts = [], lampHeads = [];
  const rope = [], cpools = [], line = { [-1]: [], [1]: [] };
  for (let z = porchZ + 2.5; z < porchZ + carpetL; z += 3.4) for (const sx of [-1, 1]) { const x = D.x + sx * 1.9, y = moonH(x, z); posts.push(new THREE.CylinderGeometry(0.035, 0.05, 1.5, 8).translate(x, y + 0.75, z), new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12).translate(x, y + 0.02, z), new THREE.CylinderGeometry(0.09, 0.05, 0.1, 10).translate(x, y + 1.47, z)); lampHeads.push(new THREE.SphereGeometry(0.13, 12, 8).translate(x, y + 1.6, z)); P.obstacles.push({ x0: x - 0.14, x1: x + 0.14, z0: z - 0.14, z1: z + 0.14, y0: -1, y1: y + 1.75, post: true });
    line[sx].push(new THREE.Vector3(x, y, z)); halos.push([x, y + 1.6, z, 1.5, 0.95, 0.7, 0.4, 1]); cpools.push(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2).translate(x - sx * 0.5, y + 0.04, z)); }
  // the velvet rope between the posts, hung from a brass ring on each, from the porch's columns down the carpet (opening night)
  for (const sx of [-1, 1]) { const L = [new THREE.Vector3(D.x + sx * 3.25, moonH(D.x + sx * 3.25, porchZ - 0.35), porchZ - 0.35), ...line[sx]];
    for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10, p = a.clone().lerp(b, u); p.y = a.y + (b.y - a.y) * u + 0.95 - Math.sin(u * Math.PI) * 0.32; if (i === 0 && u === 0) p.x -= sx * 0.22; pts.push(p); } rope.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.03, 5, false)); }
    for (const q of line[sx]) posts.push(new THREE.TorusGeometry(0.05, 0.012, 4, 10).translate(q.x, q.y + 0.95, q.z)); }
  { const velvet = std(0x8a1420, { roughness: 0.9, emissive: 0x2a0408, emissiveIntensity: 0.8 }); gala.add(new THREE.Mesh(mergeGeometries(rope), velvet)); gala.userData.fresh = [velvet]; }
  { const cp = new THREE.Mesh(mergeGeometries(cpools), outside.poolMat); cp.renderOrder = 2; gala.add(cp); }
  // the banners' poles, either side of the porch, and their banners: the museum's name, and the night
  const banTex = (top, bot) => canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#0f1d33'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24e'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#e2cd94'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 40px "Iowan Old Style", Palatino, Georgia, serif'; top.forEach((t, i) => x.fillText(t, w / 2, 110 + i * 52)); x.fillStyle = '#6dff9e'; x.beginPath(); x.arc(w / 2, h * 0.55, 56, 0, TAU); x.fill(); x.fillStyle = '#0f1d33'; x.beginPath(); x.arc(w / 2 + 22, h * 0.55 - 14, 50, 0, TAU); x.fill();
    x.fillStyle = '#fff3cf'; x.font = 'italic 600 42px "Iowan Old Style", Palatino, Georgia, serif'; bot.forEach((t, i) => x.fillText(t, w / 2, h * 0.76 + i * 52)); });
  const bans = [banTex(['LUNAR', 'MUSEUM', 'OF ART'], ['Opening', 'night']), banTex(['THE ART', 'OF THE', 'EARTH'], ['brought by', 'a friend'])];
  [-1, 1].forEach((sx, k) => { const x = D.x + sx * 5.6, z = porchZ + 0.6, y0 = moonH(x, z);
    posts.push(new THREE.CylinderGeometry(0.06, 0.08, 7.2, 10).translate(x, y0 + 3.6, z), new THREE.SphereGeometry(0.14, 10, 8).translate(x, y0 + 7.3, z), new THREE.BoxGeometry(1.4, 0.05, 0.24).translate(x, y0 + 6.6, z + 0.08));      // (the crossarm reaches forward: the banner hangs in front of its pole, not threaded on it)
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.9), new THREE.MeshStandardMaterial({ map: bans[k], side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: bans[k], emissiveIntensity: 0.25 })); b.position.set(x, y0 + 4.6, z + 0.2); gala.add(b); P.obstacles.push({ x0: x - 0.67, x1: x + 0.67, z0: z + 0.1, z1: z + 0.3, y0: y0 + 2.6, y1: y0 + 6.7 });      // (the cloth, solid for a drone)
    P.obstacles.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, y0: -1, y1: y0 + 7.4 }); });
  gala.add(new THREE.Mesh(mergeGeometries(posts), brass));
  gala.add(new THREE.Mesh(mergeGeometries(lampHeads), lampMat));
  // bunting: little pennants in the mice's colours on lines from the crown of the dome down to the banner poles, and round
  { const flags = [], cols = [0x7dffa8, 0x7ad8ff, 0xffd27a, 0xd7a0ff, 0xff9fc0], crown = new THREE.Vector3(D.x, D.WALL + D.OUT - 0.2, D.z);
    const ends = [[D.x - 5.6, porchZ + 0.6], [D.x + 5.6, porchZ + 0.6], [D.x - 14, D.z + 12], [D.x + 14, D.z + 12], [D.x - 19, D.z - 6], [D.x + 19, D.z - 6]];
    for (const [ex, ez] of ends) {
      const e = new THREE.Vector3(ex, moonH(ex, ez) + 7, ez), n = 22;
      for (let i = 1; i < n; i++) { const t = i / n, p = crown.clone().lerp(e, t); p.y += -Math.sin(t * Math.PI) * 1.2; const r = Math.hypot(p.x - D.x, p.z - D.z); if (r < D.OUT + 0.1) p.y = Math.max(p.y, D.WALL + Math.sqrt(Math.max(0, D.OUT * D.OUT - r * r)) + 0.12);
        const f = new THREE.ConeGeometry(0.16, 0.38, 3).rotateX(Math.PI).rotateY(Math.atan2(e.x - crown.x, e.z - crown.z)); f.translate(p.x, p.y - 0.2, p.z); flags.push(paintVC(f, cols[i % cols.length])); }
    }
    gala.add(new THREE.Mesh(mergeGeometries(flags), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.15 }))); }
  // the searchlights: two drums on stands behind the dome, their beams up into the sky, crossing and parting
  const beams = [];
  // (a soft cone of light, not a flat strip: bright down its middle, fading to nothing at its edges and along its length,
  // slow ripples of light running up it; the owner, 2026-12-05, of the two flat white beams)
  const searchU = { t: { value: 0 }, k: { value: 1 } };
  { const bg = new THREE.CylinderGeometry(4.2, 0.4, 150, 24, 1, true).translate(0, 75, 0);
    const bm = new THREE.ShaderMaterial({ uniforms: searchU, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying float vA; varying vec3 vN, vW; void main() { vA = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t, k; varying float vA; varying vec3 vN, vW;
        void main() { vec3 v = normalize(cameraPosition - vW); float e = abs(dot(normalize(vN), v)), core = pow(e, 3.0);
          float along = pow(1.0 - vA, 2.2) * smoothstep(0.0, 0.02, vA), rip = 0.78 + 0.22 * sin(vA * 46.0 - t * 1.4);
          gl_FragColor = vec4(vec3(1.0, 0.95, 0.84) * core * along * rip * 0.16 * k, 1.0); }` });
    const drum = [];
    for (const sx of [-1, 1]) { const x = D.x + sx * 9, z = D.z - D.OUT - 4, y0 = moonH(x, z);
      drum.push(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 16).rotateX(Math.PI / 2).translate(x, y0 + 1.3, z), new THREE.BoxGeometry(0.2, 1.0, 0.6).translate(x, y0 + 0.5, z), new THREE.CylinderGeometry(0.7, 0.8, 0.2, 14).translate(x, y0 + 0.1, z));
      const b = new THREE.Mesh(bg, bm); b.position.set(x, y0 + 1.3, z); b.renderOrder = 8; gala.add(b); beams.push({ b, ph: sx > 0 ? 0 : Math.PI }); halos.push([x, y0 + 1.6, z, 2.6, 0.9, 0.86, 0.75, 0]);
      P.obstacles.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9, y0: -1, y1: y0 + 1.9 }); }
    gala.add(new THREE.Mesh(mergeGeometries(drum), std(0x2a2e33, { metalness: 0.6, roughness: 0.4 }))); }
  // inside: a pool of warm light on the floor before each picture (its lamp is the hang's, src/moondome.js)
  { const pools = [];
    for (const sl of L.slots) { const a = sl.a, r = D.IN - 0.05, x = Math.sin(a) * r, z = Math.cos(a) * r, ox = -Math.sin(a), oz = -Math.cos(a); pools.push(new THREE.PlaneGeometry(2.4, 1.8).rotateX(-Math.PI / 2).rotateY(a).translate(x + ox * 1.6, 0.012, z + oz * 1.6)); }
    const poolMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), color: new THREE.Color(0.1, 0.08, 0.05), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const pm = new THREE.Mesh(mergeGeometries(pools), poolMat); pm.renderOrder = 2; d.add(pm); gala.userData.poolMat = poolMat;
    gala.userData.chM = room.chM; }

  // ---- the jump park's kickers, the rocks, a board saying what it is
  const kick = std(0xb9bec4, { roughness: 0.75, metalness: 0.1, emissive: 0x3a3f46, emissiveIntensity: 0.8, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(mergeGeometries(P.kickers.map(rampGeo)), kick));
  // the boulders: three shapes of broken rock, each sunk a little into the dust, a shade of its own (vertex-shaded darker
  // where it sits, lighter on its crown)
  const rockMat = std(0xffffff, { roughness: 1, flatShading: true, vertexColors: true }); extraMats.push(rockMat);
  const rockSets = [0, 1, 2].map(k => { const list = P.rocks.filter((r, i) => i % 3 === k), m = new THREE.InstancedMesh(rockGeo([5, 23, 57][k], true), rockMat, Math.max(1, list.length)); m.count = list.length; return { m, list }; });
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
    for (const { m, list } of rockSets) { list.forEach((r, i) => { E.set((r.yaw * 7 % 1 - 0.5) * 0.35, r.yaw, (r.yaw * 13 % 1 - 0.5) * 0.35); Q.setFromEuler(E); M.compose(V.set(r.x, r.h - r.s * 0.06, r.z), Q, S.set(r.s * (0.9 + (r.yaw * 3 % 0.3)), r.s * (0.62 + (r.yaw * 5 % 0.3)), r.s * 0.9)); m.setMatrixAt(i, M); const v = 0.5 + (r.yaw * 11 % 1) * 0.14; m.setColorAt(i, C.setRGB(v, v * 0.985, v * 0.95)); }); g.add(m); } }
  // and the shadow each one throws, long and black across the ground away from the low Sun (laid on the ground, tipped to
  // its slope; the ground's own shadows are baked into it, terrain() above)
  { const st = canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(w / 2, h * 0.08, w * 0.46, h * 0.08, 0, Math.PI, 0); x.lineTo(w * 0.96, h * 0.7); x.quadraticCurveTo(w / 2, h * 1.02, w * 0.04, h * 0.7); x.closePath(); x.fill(); }, false);
    const sg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).translate(0.5, 0, 0);      // (one end at the rock, the length along +x)
    const shadows = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ map: st, color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), P.rocks.length);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), yaw = Math.atan2(SUN_Z, -SUN_X);
    P.rocks.forEach((r, i) => { const L = r.s * 0.85 / SUN_T, x1 = r.x - SUN_X * L, z1 = r.z - SUN_Z * L, rise = moonH(x1, z1) - r.h; E.set(0, yaw, Math.atan2(rise, L)); Q.setFromEuler(E); M.compose(V.set(r.x - SUN_X * r.s * 0.2, r.h + 0.03, r.z - SUN_Z * r.s * 0.2), Q, S.set(L, 1, r.s * 1.35)); shadows.setMatrixAt(i, M); });
    shadows.renderOrder = 1; g.add(shadows); }
  const pebbles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), std(0x908e8a, { roughness: 1, flatShading: true }), 700);
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), e = new THREE.Euler(); let s = 5;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 700; i++) { const x = (r() * 2 - 1) * 250, z = (r() * 2 - 1) * 250; if (Math.hypot(x - D.x, z - D.z) < D.OUT + 1 || paved(x, z) || opening(x, z) || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + 1 || Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 0.5) { i--; continue; } const k = 0.05 + r() * 0.12; e.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(e); M.compose(V.set(x, moonH(x, z) + 0.005, z), Q, S.set(k, k * 0.35, k * 0.8)); pebbles.setMatrixAt(i, M); } }
  g.add(pebbles);
  // the holes in the cheese, drawn over the ground's dip in them (its grid is too coarse for their clean round edges): a
  // smooth bowl, deeper gold in the middle, a soft shadow inside the lip on the side away from the low sun
  { const eye = canvasTex(256, 256, (x, w, h) => {
      // the dust to the lip; under it a rind of darker, waxier cheese; inside, the cheese itself, pale gold, mottled, with
      // smaller holes in it (it is Swiss: holes in the holes); the side towards the low Sun in shadow, the far side lit
      let sd = 13; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      const c = w / 2, gr = x.createRadialGradient(c, c, 0, c, c, c);
      gr.addColorStop(0, '#c89234'); gr.addColorStop(0.45, '#e2b14e'); gr.addColorStop(0.7, '#f0c868'); gr.addColorStop(0.76, '#c4802c'); gr.addColorStop(0.8, '#8c4f18'); gr.addColorStop(0.83, '#6c6660'); gr.addColorStop(0.88, '#8e8b86'); gr.addColorStop(0.97, 'rgba(142,139,134,0.6)'); gr.addColorStop(1, 'rgba(142,139,134,0)');
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.save(); x.beginPath(); x.arc(c, c, w * 0.37, 0, TAU); x.clip();
      for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? 'rgba(150,95,30,0.18)' : 'rgba(255,236,170,0.16)'; const q = 1 + r() * 3; x.fillRect(r() * w, r() * h, q, q); }
      for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * w * 0.27, hx = c + Math.cos(a) * d, hy = c + Math.sin(a) * d, hr = 4 + r() * 11;
        x.fillStyle = 'rgba(255,232,160,0.55)'; x.beginPath(); x.ellipse(hx - hr * 0.18, hy, hr * 1.08, hr * 1.02, 0, 0, TAU); x.fill();
        const hg = x.createRadialGradient(hx + hr * 0.25, hy, 0, hx, hy, hr); hg.addColorStop(0, '#5a3208'); hg.addColorStop(0.7, '#8a5416'); hg.addColorStop(1, '#b8792a'); x.fillStyle = hg; x.beginPath(); x.arc(hx, hy, hr, 0, TAU); x.fill(); }
      x.restore();
      const sh = x.createRadialGradient(w * 0.64, h * 0.5, w * 0.26, w * 0.5, h * 0.5, w * 0.42); sh.addColorStop(0, 'rgba(60,30,4,0)'); sh.addColorStop(0.75, 'rgba(60,30,4,0.55)'); sh.addColorStop(1, 'rgba(60,30,4,0)');
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = sh; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,244,210,0.22)'; x.beginPath(); x.ellipse(w * 0.31, h * 0.5, w * 0.05, h * 0.25, 0, 0, TAU); x.fill();       // a glint on the far wall, where the sun reaches
    });
    const parts = [];
    for (const [hx, hz, R] of HOLES) { const c = new THREE.CircleGeometry(R * 1.04, 28, 0, TAU).rotateX(-Math.PI / 2), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + hx, z = p.getZ(i) + hz; p.setXYZ(i, x, moonH(x, z) + 0.03, z); } c.rotateY(0); parts.push(c); }
    const holes = new THREE.Mesh(mergeGeometries(parts), std(0xffffff, { map: eye, transparent: true, depthWrite: false, roughness: 0.42, emissive: 0x3a280c, emissiveIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    holes.renderOrder = 1; g.add(holes); }
  // the craters' rims, crumbly: small lumps of cheese broken off round each lip (too small to stop a toy: as the pebbles)
  { let n = 0; for (const c of CRATERS) n += Math.round(c[2] * 2.2);
    const crumbs = new THREE.InstancedMesh(rockGeo(), std(0x99978f, { roughness: 1, flatShading: true }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), e = new THREE.Euler(); let sd = 21, i = 0;
    const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (const [cx, cz, R] of CRATERS) for (let j = 0, m = Math.round(R * 2.2); j < m; j++) { const a = r() * TAU, d = R * (0.92 + r() * 0.3), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, k = 0.08 + Math.pow(r(), 2) * 0.22; e.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(e); crumbs.setMatrixAt(i++, M.compose(V.set(x, moonH(x, z) + k * 0.2, z), Q, S.set(k * 1.3, k, k * 1.1))); }
    g.add(crumbs); }
  const parkSign = canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#0c1a2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e2cd94'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#fff3cf'; x.textAlign = 'center'; x.font = '700 56px Georgia, serif'; x.fillText('CRATER', w / 2, 66); x.font = '400 40px Georgia, serif'; x.fillText('jump park  →', w / 2, 122); });
  const ps = new THREE.Group(); ps.position.set(40, moonH(40, 8), 8); ps.rotation.y = -Math.PI / 2 + 0.4; g.add(ps);
  ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75).translate(0, 1.6, 0), new THREE.MeshStandardMaterial({ map: parkSign, emissiveMap: parkSign, emissive: 0xffffff, emissiveIntensity: 0.4, side: THREE.DoubleSide })));
  ps.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08).translate(0, 0.62, -0.02), edge));
  P.obstacles.push({ x0: 39.8, x1: 40.2, z0: 7.8, z1: 8.2, y0: -1, y1: 2 });
  for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6 * 2.4 - 1.2, bx = 40 + Math.cos(ps.rotation.y) * u, bz = 8 - Math.sin(ps.rotation.y) * u, y = moonH(40, 8); P.obstacles.push({ x0: bx - 0.24, x1: bx + 0.24, z0: bz - 0.24, z1: bz + 0.24, y0: y + 1.15, y1: y + 2.05 }); }

  // the mice's track
  const track = buildTrack(P, (x, z) => moonH(x, z) + bankAt(x, z)); g.add(track.group);
  // the mice's base: its pieces on the plain, and the cavern under it
  const base = buildMoonBase(P, { ...opts, ground: moonH }); g.add(base.surface, base.cave);
  // the beacon over the museum: a saucer on a beam down to the lantern, crystal rising up it (src/moonfleet.js); the glows
  const beacon = new Beacon({ top: outside.top, lowmem: opts.lowmem }); g.add(beacon.group);
  // the grounds: the forecourt, the long water, the mice's sculptures and gates, the banners, the lit ways in (src/moongrounds.js)
  // (the grounds' shadows kept off the way down's slot and its walls, a margin round them, and off any ground that is not flat)
  const clip = (x, z) => (x > TUN.open - 2 && x < TUN.x1 + 2 && z > TUN.z0 - 2 && z < TUN.z1 + 2) || Math.abs(moonH(x, z)) > 0.04;
  const grounds = buildGrounds(g, { tex, groundColour, ground: moonH, lampMat, halos, sun: SUN, earth: EARTH_DIR, clip, lowmem: opts.lowmem });
  const halo = makeHalos(halos); g.add(halo);
  const fresh = [...outside.mats, ...beacon.materials, halo.material, ...(gala.userData.fresh || []), ...extraMats, ...grounds.mats];      // (new tonight: warmed before they are first seen, src/voyage.js)

  return {
    group: g, fresh, beacon, halo, terrainMats: [ground.material, far.material, g.userData.collarMat, hills.material, ...grounds.terrainMats], dome: d, base, track, heavy: [ground, far, ...rockSets.map(q => q.m), pebbles, track.group, hills, grounds.group], sign, board, signFront, signBack, light, lampMat, ceilMat, wallInMat, doorLamp, shelfSpots, cabSpots, layout: L, room, hang: room.hang,
    // the sign turns over: 0 closed, 1 open
    setSign(k) { const e = k * k * (3 - 2 * k); board.rotation.y = e * Math.PI; board.position.y = Math.sin(e * Math.PI) * 0.25; signBack.emissiveIntensity = 0.25 + 0.6 * e; },
    // the searchlights sweeping (Reduce motion: still, crossed); the galaxy map turning, the armillary (src/moondome.js)
    update(dt, t, calm, cam, pxH) { room.update(dt, t, calm, cam, pxH); grounds.update(dt); beacon.update(dt, calm, cam, pxH); const hu = halo.userData.u; hu.uT.value = t; hu.uCalm.value = calm ? 1 : 0; if (cam) hu.uScale.value = (pxH || 720) / 2 / Math.tan(cam.fov * Math.PI / 360); searchU.t.value += dt * (calm ? 0.1 : 1); for (const B of beams) { const a = calm ? 0.35 : 0.42 * Math.sin(t * 0.23 + B.ph), b = calm ? 0.1 : 0.18 * Math.cos(t * 0.31 + B.ph); B.b.rotation.set(b, 0, (B.ph ? 1 : -1) * 0.18 + a); } },
    // the house lights: 0 the night light, 1 open
    setLights(k) { outside.setLights(k); grounds.setLights(k); halo.userData.u.uOpen.value = k; if (gala.userData.poolMat) gala.userData.poolMat.color.setRGB(0.1 + 0.36 * k, 0.08 + 0.27 * k, 0.05 + 0.15 * k); if (gala.userData.chM) gala.userData.chM.emissiveIntensity = 0.6 + 1.4 * k; light.intensity = 30 + 170 * k; lampMat.color.setRGB(0.5 + 2.2 * k, 0.45 + 1.8 * k, 0.35 + 1.1 * k); room.lights(k); wallInMat.emissiveIntensity = 0.5 + 0.5 * k; void ceilMat; },
  };
}

// ----------------------------------------------------------------- the dust --
// With no air to hold it up, the dust thrown up flies in clean arcs and falls straight back down.
const DUST_V = `attribute float size; attribute float alpha; varying float vA; uniform float uScale;
void main() { vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uScale / max(0.1, -mv.z); }`;
const DUST_F = `varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.2, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.62, 0.61, 0.58) * 0.9, a); }`;
export class Dust {
  constructor(n = 900, pixel = 1) {
    this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.sz = new Float32Array(n); this.a = new Float32Array(n); this.next = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.sz, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(this.a, 1));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: DUST_V, fragmentShader: DUST_F, uniforms: { uScale: { value: 300 * pixel } }, transparent: true, depthWrite: false }));
    this.points.frustumCulled = false; this.live = 0;
  }
  puff(x, y, z, vx, vy, vz, size = 0.08, life = 3) {
    if (!Dust.bare(x, z)) return;      // (dust only off bare regolith: none from the carpet, the forecourt's stone, the glass, the pad, the dome's floor)
    const i = this.next; this.next = (this.next + 1) % this.n;
    this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.life[i] = life; this.max[i] = life; this.sz[i] = size;
  }
  burst(x, y, z, n, speed, size = 0.1) {
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, s = speed * (0.4 + Math.random() * 0.8); this.puff(x + Math.cos(a) * 0.1, y + 0.02, z + Math.sin(a) * 0.1, Math.cos(a) * s, speed * (0.3 + Math.random() * 0.8), Math.sin(a) * s, size * (0.6 + Math.random() * 0.9), 2 + Math.random() * 2.5); }
  }
  /** Is the ground here bare regolith, that dust can be thrown up from? (The owner, 2026-12-08: "when driving on the carpet,
   *  it should not show the moon dust.") */
  static bare(x, z) { return !paved(x, z) && Math.hypot(x - DOME.x, z - DOME.z) > DOME.OUT + 0.4 && !opening(x, z) && Math.hypot(x - PAD.x, z - PAD.z) > PAD.r + 0.3; }
  update(dt, g = MOON_G, ground = moonH) {
    let live = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.a[i] = 0; continue; }
      live++;
      this.life[i] -= dt; const k = i * 3;
      this.v[k + 1] -= g * dt;
      this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt;
      const gy = ground(this.p[k], this.p[k + 2]);
      if (this.p[k + 1] < gy) { this.p[k + 1] = gy; this.v[k] *= 0.3; this.v[k + 1] = 0; this.v[k + 2] *= 0.3; this.life[i] = Math.min(this.life[i], 0.6); }
      this.a[i] = Math.min(1, this.life[i] / Math.min(1, this.max[i])) * 0.55;
    }
    this.live = live;
    const geo = this.points.geometry; geo.attributes.position.needsUpdate = true; geo.attributes.alpha.needsUpdate = true; geo.attributes.size.needsUpdate = true;
  }
}

// ----------------------------------------------------------- the tyre tracks --
// The car leaves its tracks in the regolith (the owner, 2026-12-05, "I need to leave tracks in the moon"): two lines of
// tread behind the back wheels that stay, as tracks on the Moon do, with no wind to fill them. One instanced strip of
// short pieces in a ring: the oldest go when it comes round (faded out over the last of them, not popped). Deeper and
// darker on the soft plain than on the mice's packed track; wider and darker where the car slides; a gap where it flew,
// and a scuff where it came down. None on the carpet, the forecourt's stone and glass, the porch, the pad, the ramp's deck, or in the dome.
export class TyreTracks {
  constructor(n = 4000) {
    this.n = n; this.i = 0; this.seq = 0; this.prev = null;
    const tex = canvasTex(64, 64, (x, w, h) => {
      // (its colour is light, times the material's grey: a pale lip of pushed-up dust either side, the groove dark between)
      x.clearRect(0, 0, w, h);
      // left half: the tread (tiles along its length): soft lips, the groove, chevrons pressed in it
      const q = w / 2, lip = (x0, x1) => { const gr = x.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(220,220,220,0)'); gr.addColorStop(1, 'rgba(220,220,220,0.35)'); x.fillStyle = gr; x.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h); };
      lip(3, 8); lip(q - 3, q - 8);
      x.fillStyle = 'rgba(30,29,27,0.85)'; x.fillRect(8, 0, q - 16, h);
      x.fillStyle = 'rgba(10,10,10,0.95)';
      for (let k = 0; k < 4; k++) { const y = k * h / 4; x.beginPath(); x.moveTo(8, y + 9); x.lineTo(q / 2, y + 3); x.lineTo(q - 8, y + 9); x.lineTo(q - 8, y + 13); x.lineTo(q / 2, y + 7); x.lineTo(8, y + 13); x.closePath(); x.fill(); }
      // right half: a scuff, where it came down: dark in the middle, dust thrown pale round it
      const sc = x.createRadialGradient(w * 0.75, h / 2, 0, w * 0.75, h / 2, w / 4); sc.addColorStop(0, 'rgba(25,24,22,0.9)'); sc.addColorStop(0.55, 'rgba(60,58,54,0.6)'); sc.addColorStop(0.8, 'rgba(255,255,255,0.35)'); sc.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sc; x.fillRect(w / 2, 0, w / 2, h);
    }, false);
    tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter;
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.aA = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); this.aK = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    this.aL = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); this.aS = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    for (const a of [this.aA, this.aK, this.aL, this.aS]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', this.aA); g.setAttribute('aK', this.aK); g.setAttribute('aL', this.aL); g.setAttribute('aS', this.aS);
    const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.62, 0.6, 0.56), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.u = { uHead: { value: 0 }, uN: { value: n } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = 'attribute float aA; attribute float aK; attribute float aL; attribute float aS; uniform float uHead; uniform float uN; varying float vA;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = vec2(vMapUv.x * 0.5 + aK * 0.5, aK > 0.5 ? vMapUv.y : vMapUv.y * aL);
  vA = aA * clamp((aS - (uHead - uN)) / (uN * 0.2), 0.0, 1.0);`);
      sh.fragmentShader = 'varying float vA;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.a *= vA;');
    };
    m.customProgramCacheKey = () => 'moontyres';
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.name = 'tyre tracks';
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
    this._m = new THREE.Matrix4(); this._n = new THREE.Vector3(); this._t = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  // where the ground takes a mark (and how well): 0 none, else how deep
  static soft(x, z) {
    if (!Dust.bare(x, z)) return 0;                                                                          // the dome, the forecourt, its porch, the carpet, the glass; the ramp's deck; the pad
    return onTrack(x, z) ? 0.45 : 1;                                                                         // the mice's track is packed hard
  }
  _put(x0, z0, x1, z1, w, a, kind) {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 0.01, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, e = 0.25;
    const G = (x, z) => moonH(x, z) + bankAt(x, z);
    const y = G(mx, mz), n = this._n.set(G(mx - e, mz) - G(mx + e, mz), 2 * e, G(mx, mz - e) - G(mx, mz + e)).normalize();
    const t = this._t.set(dx / len, 0, dz / len); t.y = -(n.x * t.x + n.z * t.z) / n.y; t.normalize();
    const s = this._s.crossVectors(n, t).normalize(), L = kind ? len : len + 0.012;
    this._m.set(s.x * w, n.x, t.x * L, mx, s.y * w, n.y, t.y * L, y + 0.03, s.z * w, n.z, t.z * L, mz, 0, 0, 0, 1);
    const i = this.i; this.mesh.setMatrixAt(i, this._m); this.aA.array[i] = a; this.aK.array[i] = kind; this.aL.array[i] = L / 0.1; this.aS.array[i] = this.seq;
    this.i = (i + 1) % this.n; this.seq++; if (this.mesh.count < this.n) this.mesh.count++;
    this._dirty = this._dirty < 0 ? i : Math.min(this._dirty, i); this._dirtyHi = Math.max(this._dirtyHi, i);
  }
  /** Each frame, for the car: v (src/vehicles.js Car). */
  update(v) {
    this._dirty = -1; this._dirtyHi = -1;
    const c = Math.cos(v.yaw), sn = Math.sin(v.yaw), k = v.group ? v.group.scale.x : 1;
    const back = (v.wheels || []).filter(q => !q.front); const hx = back.length ? Math.abs(back[0].pivot.position.x) * k : 0.135, bz = back.length ? back[0].pivot.position.z * k : -0.14, ww = back.length ? Math.max(0.05, back[0].r * 0.95 * k) : 0.065;
    const wheel = side => ({ x: v.pos.x + c * side * hx + sn * bz, z: v.pos.z - sn * side * hx + c * bz });
    const onGround = !v.air && (!v.on || v.on.skin === 'regolith') && !v.rail && Math.abs(v.pos.y - (moonH(v.pos.x, v.pos.z) + bankAt(v.pos.x, v.pos.z))) < 0.08;
    if (v.landed && v.landed.air > 0.25 && onGround) {      // the scuff where it came down
      const f = TyreTracks.soft(v.pos.x, v.pos.z), big = Math.min(1, 0.4 + v.landed.impact * 0.25);
      if (f) for (const sd of [-1, 1]) { const p = wheel(sd); this._put(p.x - sn * 0.12, p.z - c * 0.12, p.x + sn * 0.12, p.z + c * 0.12, ww * 3.2 * (0.8 + big * 0.4), 0.55 * f * big + 0.15, 1); }
    }
    if (!onGround) { this.prev = null; return this._flush(); }
    const L = wheel(-1), R = wheel(1);
    if (!this.prev) { this.prev = { L, R }; return this._flush(); }
    const d = Math.hypot(L.x - this.prev.L.x, L.z - this.prev.L.z);
    if (d > 3) { this.prev = { L, R }; return this._flush(); }                          // put down somewhere else: no line to it
    if (d < 0.15) return this._flush();
    const mx = (L.x + R.x) / 2, mz = (L.z + R.z) / 2, f = TyreTracks.soft(mx, mz);
    if (f) {
      const slide = Math.abs(v.vel.x * c - v.vel.z * sn), w = ww * 1.8 * (1 + Math.min(0.6, slide * 0.25)), a = Math.min(1, (0.75 + Math.min(0.25, slide * 0.1)) * f + 0.1);
      this._put(this.prev.L.x, this.prev.L.z, L.x, L.z, w, a, 0); this._put(this.prev.R.x, this.prev.R.z, R.x, R.z, w, a, 0);
    }
    this.prev = { L, R }; this._flush();
  }
  _flush() {
    if (this._dirty < 0) return;
    this.u.uHead.value = this.seq;
    const lo = this._dirty, hi = this._dirtyHi, im = this.mesh.instanceMatrix;
    // (a wrap round the ring in one frame marks the whole run: rare, and only the cost of one upload)
    im.clearUpdateRanges(); im.addUpdateRange(lo * 16, (hi - lo + 1) * 16); im.needsUpdate = true;
    for (const a of [this.aA, this.aK, this.aL, this.aS]) { a.clearUpdateRanges(); a.addUpdateRange(lo, hi - lo + 1); a.needsUpdate = true; }
  }
  /** Started again (a new night): no tracks yet. */
  clear() { this.mesh.count = 0; this.i = 0; this.seq = 0; this.prev = null; }
}
