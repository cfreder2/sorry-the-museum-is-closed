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
import { CRAFT } from './craft.js';
import { CRAFT as HULL, hullY } from './finaleplan.js';      // (the craft's own shape, as the hangar's plan has it)
import { fbm, dirAE } from './cosmos.js';
import { moonBasePlan, buildMoonBase, opening, SHAFT, PAD, TUN, MOUTH } from './moonbase.js';      // (the mice's own base, under the cheese)
import { trackPlan, buildTrack, onTrack, bankAt } from './moontrack.js';      // (the track the mice built you, in the jump park)

export const MOON_G = 9.8 / 6;
export const DOME = { x: 0, z: -22, R: 16, IN: 15.75, OUT: 16.25, WALL: 3.2, DOOR_W: 5, DOOR_H: 3.0, PORCH: 3.4 };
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
  const m = Math.max(Math.abs(x), Math.abs(z));
  if (m > 225) h += m < 300 ? Math.pow((m - 225) / 65, 2) * 24 : 32 - Math.min(32, (m - 300) * 0.045);   // the wall of the great crater round it all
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

// The furniture of the dome: where each thing stands, the same for the plan and for the meshes.
export function domeLayout(nArts = 12) {
  const D = DOME, shelves = [-0.44, 0.44].map(a => ({ a, w: 3.2, d: 0.45, h: 2.4 }));
  // the art: round the wall from just past the shelves on one side to just past them on the other
  const a0 = 0.72, a1 = TAU - 0.72, n = Math.max(1, nArts), rows = n > 24 ? 2 : 1, per = Math.ceil(n / rows), slots = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per), k = i % per, cnt = Math.min(per, n - row * per), a = a0 + (a1 - a0) * (k + 0.5) / cnt;
    slots.push({ a, x: D.x + Math.sin(a) * (D.IN - 0.05), z: D.z + Math.cos(a) * (D.IN - 0.05), y: rows === 1 ? 1.75 : row ? 2.5 : 1.15, rot: a + Math.PI, room: Math.min(3.2, (a1 - a0) * D.IN / cnt - 0.6), tall: rows === 1 ? 2.7 : 1.15 });
  }
  return { shelves, slots, cabinet: { x: D.x, z: D.z, w: 2.6, d: 0.9, h: 1.7, plinth: 2.1 } };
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
  // inside: the two bookcases (in short pieces, so their boxes keep close to them) and the cabinet on its plinth
  const L = domeLayout(nArts);
  for (const sh of L.shelves) {
    const a = sh.a, cx = D.x + Math.sin(a) * (D.IN - sh.d / 2 - 0.05), cz = D.z + Math.cos(a) * (D.IN - sh.d / 2 - 0.05), tx = Math.cos(a), tz = -Math.sin(a);
    for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4 * sh.w - sh.w / 2, x = cx + tx * u, z = cz + tz * u, hx = Math.abs(tx) * sh.w / 8 + Math.abs(Math.sin(a)) * sh.d / 2, hz = Math.abs(tz) * sh.w / 8 + Math.abs(Math.cos(a)) * sh.d / 2; P.obstacles.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: -1, y1: sh.h }); }
  }
  { const c = L.cabinet; P.surfaces.push(shell(c.x, c.z, 0, c.plinth + 0.1, () => 0.22, 0.4)); P.obstacles.push({ x0: c.x - c.w / 2, x1: c.x + c.w / 2, z0: c.z - c.d / 2, z1: c.z + c.d / 2, y0: 0, y1: c.h + 0.22 }); }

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
  const glassTop = r => H.domeY + (H.top - H.domeY) * Math.sqrt(Math.max(0, 1 - (r / H.domeR) ** 2));
  const glass = shell(cx, cz, 0, H.domeR, glassTop, 0.3); P.surfaces.push(glass); P.slabs.push(glass);
  ring(P.obstacles, cx, cz, H.domeR + 0.05, 0.08, H.domeY - 0.1, H.domeY + 1.0);          // the glass at its foot, where it stands nearly straight up
  // the well's wall, the door's gap in it; the passage's two walls, each up to the hull over it; the rim all round but the door
  ring(P.obstacles, cx, cz, C.PIT + 0.1, 0.12, fy - 0.15, fy + C.SILL + 0.05, a => angDist(a, doorDir) < C.DOOR + 0.03);
  for (const sg of [-1, 1]) { const a = doorDir + sg * (C.DOOR + 0.012); for (let r = C.PIT + 0.1; r < C.HINGE; r += 0.22) { const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; P.obstacles.push({ x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1, y0: fy - 0.1, y1: hullY(r) + 0.05 }); } }
  ring(P.obstacles, cx, cz, H.cabinR + 0.35, 0.3, H.rimLow - 0.15, fy + 0.7, a => angDist(a, doorDir) < C.DOOR + 0.05);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = cx + Math.cos(a) * H.legR, z = cz + Math.sin(a) * H.legR; P.obstacles.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, y0: -1, y1: H.belly + 0.4 }); }
  // the ramp, from the hinge down to the ground, towards the dome
  const hz = cz - C.HINGE;
  P.ramp = { x0: cx - C.RAMP_W / 2, x1: cx + C.RAMP_W / 2, z0: hz - C.RUN, z1: hz, axis: 'z', h0: 0.02, h1: fy, thick: 0.15, skin: 'ramp', fixed: true, off: true };
  P.rampOn = on => { const i = P.surfaces.indexOf(P.ramp); if (on && i < 0) P.surfaces.push(P.ramp); if (!on && i >= 0) P.surfaces.splice(i, 1); };
  // in the well: the pedestal of controls, and the two seats behind it (src/craft.js buildCraftBody)
  P.obstacles.push({ x0: cx - 0.85, x1: cx + 0.85, z0: cz - 0.85, z1: cz + 0.85, y0: fy - 0.1, y1: fy + 1.03 });
  for (const sg of [-1, 1]) { const w = craftToWorld(sg * Math.sin(0.6) * 2.2, Math.cos(0.6) * 2.2); P.obstacles.push({ x0: w.x - 0.42, x1: w.x + 0.42, z0: w.z - 0.42, z1: w.z + 0.42, y0: fy - 0.1, y1: fy + 1.42 }); }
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
  const k = (1.02 + 0.34 * w) * (1 - 0.3 * mare) + Math.max(0, y - 0.6) * 0.05 - Math.max(0, -y) * 0.06;
  return [k, k * 0.975, k * 0.93];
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
  { const N = seg + 1, x0 = p.getX(0), z0 = p.getZ(0), d = (p.getX(1) - x0) || size / seg, dz = (p.getZ(N) - z0) || size / seg;
    const H = new Float32Array(N * N); for (let i = 0; i < N * N; i++) H[i] = p.getY(i);
    const at = (x, z) => { const fx = (x - x0) / d, fz = (z - z0) / dz; if (fx < 0 || fz < 0 || fx >= N - 1 || fz >= N - 1) return -1e9; const ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, k = iz * N + ix; return (H[k] * (1 - tx) + H[k + 1] * tx) * (1 - tz) + (H[k + N] * (1 - tx) + H[k + N + 1] * tx) * tz; };
    const step = Math.abs(d), reach = Math.min(size * 0.2, step * 28);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i); let occ = 0;
      for (let t = step; t <= reach && occ < 1; t += step) { const h = at(x + SUN_X * t, z + SUN_Z * t); if (h < -1e8) break; occ = Math.max(occ, smooth(0.0, 0.22 + step * 0.04, h - (y + t * SUN_T + 0.04))); }
      if (occ > 0) { const f = 1 - 0.88 * occ; col[i * 3] *= f; col[i * 3 + 1] *= f; col[i * 3 + 2] *= f; }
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

function rockGeo() {
  // (angular: few faces, pushed about hard, as broken rock is; flat-shaded where it is drawn)
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, n = fbm(5), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.62 + 0.7 * n(v.x * 2.6 + 3, v.y * 2.6 + v.z * 2.1 + 3, 1); v.multiplyScalar(k); if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}

// What stands on the Moon. `P` is moonPlan(); `arts` how many slots the dome needs.
/** opts: what the mice's base needs (src/moonbase.js buildMoonBase): lowmem, driven, caught. */
export function buildMoon(P, nArts = 12, opts = {}) {
  const g = new THREE.Group(); g.name = 'moon';
  const tex = regolith();
  // (the cut: a triangle whose box meets a hole's, grown by a margin the collars laid round them cover, src/moonbase.js)
  const hole = m => (x0, x1, z0, z1) => (x1 > TUN.open - m && x0 < TUN.x1 + m && z1 > TUN.z0 - m && z0 < TUN.z1 + m) || (Math.max(Math.abs(Math.max(x0, Math.min(SHAFT.x, x1)) - SHAFT.x), 0) ** 2 + (Math.max(z0, Math.min(SHAFT.z, z1)) - SHAFT.z) ** 2 < (SHAFT.r + m) ** 2);
  const ground = terrain(600, 240, null, 70, tex, (x0, x1, z0, z1) => hole(1.0)((x0 + x1) / 2, (x0 + x1) / 2, (z0 + z1) / 2, (z0 + z1) / 2)); g.add(ground);
  const far = terrain(3000, 75, 300, 300, tex, hole(2)); far.position.y = -0.02; g.add(far);
  // collars of ground laid round the holes, over the ragged edge the grid leaves (the plain is flat there): the same colour and grain
  { const parts = [], add = geo => { const p = geo.attributes.position, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.006); col.set(groundColour(x, z, 0), i * 3); uv[i * 2] = (x + 300) / 600 * 70; uv[i * 2 + 1] = (300 - z) / 600 * 70; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); parts.push(geo.index ? geo.toNonIndexed() : geo); };
    const m = 3.2, x0 = TUN.open, x1 = TUN.x1, z0 = TUN.z0, z1 = TUN.z1;
    for (const [ax, bx, az, bz] of [[x0 - m, x1 + m, z1, z1 + m], [x0 - m, x1 + m, z0 - m, z0], [x0 - m, x0, z0, z1], [x1, x1 + m, z0, z1]]) add(new THREE.PlaneGeometry(bx - ax, bz - az, 4, 2).rotateX(-Math.PI / 2).translate((ax + bx) / 2, 0, (az + bz) / 2));
    add(new THREE.RingGeometry(SHAFT.r, SHAFT.r + m, 40, 2).rotateX(-Math.PI / 2).translate(SHAFT.x, 0, SHAFT.z));
    const cm = ground.material.clone(); cm.polygonOffset = true; cm.polygonOffsetFactor = -1; cm.polygonOffsetUnits = -1;
    const collar = new THREE.Mesh(mergeGeometries(parts), cm); collar.geometry.computeVertexNormals(); g.add(collar); g.userData.collarMat = cm; }

  // ---- the dome
  const D = DOME, d = new THREE.Group(); d.position.set(D.x, 0, D.z); g.add(d);
  const white = std(0xe4e6e8, { roughness: 0.55, metalness: 0.1 });      // (painted metal in hard sun: bright on the sunny side, dark on the other)
  const panelTex = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#e8ebee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a9b1b8'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * w / 16, 0); x.lineTo(i * w / 16, h); x.stroke(); } for (let j = 0; j <= 8; j++) { x.beginPath(); x.moveTo(0, j * h / 8); x.lineTo(w, j * h / 8); x.stroke(); } });
  panelTex.wrapS = THREE.RepeatWrapping; panelTex.repeat.set(3, 1);
  const shellOut = new THREE.Mesh(new THREE.SphereGeometry(D.OUT, 64, 20, 0, TAU, 0, Math.PI / 2), std(0xf0f0f0, { map: panelTex, roughness: 0.5, metalness: 0.15 }));
  shellOut.position.y = D.WALL; d.add(shellOut);
  const ceilTex = canvasTex(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2433'); gr.addColorStop(1, '#2c3648'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const px = Math.random() * w, py = Math.random() * h * 0.9, r = Math.random() < 0.1 ? 1.6 : 0.8; x.globalAlpha = 0.3 + Math.random() * 0.7; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } x.globalAlpha = 1; x.strokeStyle = 'rgba(226,205,148,.45)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); } });
  ceilTex.wrapS = THREE.RepeatWrapping; ceilTex.repeat.set(4, 1);
  const ceilMat = std(0xffffff, { map: ceilTex, emissiveMap: ceilTex, emissive: 0xffffff, emissiveIntensity: 0.55, side: THREE.BackSide, roughness: 0.9 });
  const shellIn = new THREE.Mesh(new THREE.SphereGeometry(D.IN, 64, 20, 0, TAU, 0, Math.PI / 2), ceilMat); shellIn.position.y = D.WALL; d.add(shellIn);
  const wallGeo = new THREE.CylinderGeometry(D.OUT, D.OUT, D.WALL, 96, 1, true, DOOR_A, TAU - 2 * DOOR_A); wallGeo.translate(0, D.WALL / 2, 0);
  d.add(new THREE.Mesh(wallGeo, white));
  // the gallery wall: deep green silk, as the great picture galleries hang their old masters, a faint stripe in the weave,
  // a gilt picture rail under the dome and a dark wood skirting
  const wallInTex = canvasTex(1024, 256, (x, w, h) => { x.fillStyle = '#244a3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { x.fillStyle = i % 32 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)'; x.fillRect(i, 0, 8, h); }
    x.fillStyle = '#c9a24e'; x.fillRect(0, 6, w, 8); x.fillStyle = '#8a6a2a'; x.fillRect(0, 14, w, 3); x.fillStyle = '#2a1c12'; x.fillRect(0, h - 22, w, 22); x.fillStyle = '#6b4a2a'; x.fillRect(0, h - 24, w, 3); });
  wallInTex.wrapS = THREE.RepeatWrapping; wallInTex.repeat.set(8, 1);
  const wallIn = new THREE.CylinderGeometry(D.IN, D.IN, D.WALL, 96, 1, true, DOOR_A, TAU - 2 * DOOR_A); wallIn.translate(0, D.WALL / 2, 0);
  const wallInMat = std(0xffffff, { map: wallInTex, side: THREE.BackSide, roughness: 0.85, emissive: 0x0e1f19, emissiveIntensity: 0.5 });
  d.add(new THREE.Mesh(wallIn, wallInMat));
  // over the door, and its jambs
  const lintel = new THREE.CylinderGeometry(D.OUT, D.OUT, D.WALL - D.DOOR_H, 8, 1, true, -DOOR_A, 2 * DOOR_A); lintel.translate(0, D.DOOR_H + (D.WALL - D.DOOR_H) / 2, 0);
  d.add(new THREE.Mesh(lintel, white));
  // the porch: two walls, a roof, the sign on it
  const pw = D.DOOR_W / 2, pz0 = D.OUT - 0.2, pz1 = D.OUT + D.PORCH;
  const porch = mergeGeometries([
    new THREE.BoxGeometry(0.3, D.DOOR_H + 0.3, pz1 - pz0).translate(-pw - 0.15, (D.DOOR_H + 0.3) / 2, (pz0 + pz1) / 2),
    new THREE.BoxGeometry(0.3, D.DOOR_H + 0.3, pz1 - pz0).translate(pw + 0.15, (D.DOOR_H + 0.3) / 2, (pz0 + pz1) / 2),
    new THREE.BoxGeometry(D.DOOR_W + 0.7, 0.3, pz1 - pz0 + 0.1).translate(0, D.DOOR_H + 0.15, (pz0 + pz1) / 2 + 0.05),
  ]);
  d.add(new THREE.Mesh(porch, white));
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
  // the floor inside: dark oak boards, polished, and a compass rose of brass let into the middle
  const floorTex = canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#3a2a1e'; x.fillRect(0, 0, w, h);
    for (let yy = 0, r = 0; yy < h; yy += 9, r++) { x.fillStyle = `rgba(${r % 3 === 0 ? '96,68,42' : r % 3 === 1 ? '70,50,32' : '52,36,22'},0.45)`; x.fillRect(0, yy, w, 8); x.fillStyle = 'rgba(18,10,6,0.6)'; x.fillRect(0, yy + 8, w, 1); for (let xx = (r % 4) * 37; xx < w; xx += 148) x.fillRect(xx, yy, 1, 9); }
    for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '120,90,60' : '30,20,12'},0.12)`; x.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 12, 1); }
    x.strokeStyle = '#c9b48a'; x.lineWidth = 6; for (const r of [500, 330, 160]) { x.beginPath(); x.arc(w / 2, h / 2, r, 0, TAU); x.stroke(); }
    x.fillStyle = 'rgba(201,180,138,.85)'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = i % 2 ? 150 : 300; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * l, h / 2 + Math.sin(a) * l); x.lineTo(w / 2 + Math.cos(a + 0.18) * 40, h / 2 + Math.sin(a + 0.18) * 40); x.lineTo(w / 2 + Math.cos(a - 0.18) * 40, h / 2 + Math.sin(a - 0.18) * 40); x.closePath(); x.fill(); }
  });
  const floorM = new THREE.Mesh(new THREE.CircleGeometry(D.IN, 72).rotateX(-Math.PI / 2), std(0xffffff, { map: floorTex, roughness: 0.35, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  floorM.position.y = 0.004; d.add(floorM);
  // lamps round the top of the wall: they come up when the museum opens
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.45, 0.35) });
  const lampGeos = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (angDist(a, 0) < DOOR_A + 0.05) continue; lampGeos.push(new THREE.SphereGeometry(0.16, 10, 6).translate(Math.sin(a) * (D.IN - 0.3), D.WALL - 0.25, Math.cos(a) * (D.IN - 0.3))); const lx = D.x + Math.sin(a) * (D.IN - 0.25), lz = D.z + Math.cos(a) * (D.IN - 0.25); P.obstacles.push({ x0: lx - 0.22, x1: lx + 0.22, z0: lz - 0.22, z1: lz + 0.22, y0: D.WALL - 0.45, y1: D.WALL + 0.2 }); }
  d.add(new THREE.Mesh(mergeGeometries(lampGeos), lampMat));
  const light = new THREE.PointLight(0xfff0d8, 30, 46, 1.2); light.position.set(D.x, 9, D.z); g.add(light);      // (beside the dome's group, not in it: the dome is put away while the camera is under the cheese, and a light that comes and goes changes every material)
  // the shelves and the cabinet
  const L = domeLayout(nArts), wood = std(0x5a3a22, { roughness: 0.7 }), shelfSpots = [];
  for (const sh of L.shelves) {
    const u = new THREE.Group(); u.position.set(Math.sin(sh.a) * (D.IN - sh.d / 2 - 0.05), 0, Math.cos(sh.a) * (D.IN - sh.d / 2 - 0.05)); u.rotation.y = sh.a + Math.PI; d.add(u);
    const parts = [new THREE.BoxGeometry(sh.w, sh.h, 0.04).translate(0, sh.h / 2, -sh.d / 2 + 0.02)];
    for (const s of [-1, 1]) parts.push(new THREE.BoxGeometry(0.05, sh.h, sh.d).translate(s * (sh.w / 2 - 0.025), sh.h / 2, 0));
    for (let j = 0; j <= 4; j++) parts.push(new THREE.BoxGeometry(sh.w, 0.035, sh.d).translate(0, 0.08 + j * (sh.h - 0.12) / 4, 0));
    u.add(new THREE.Mesh(mergeGeometries(parts), wood));
    for (let j = 0; j < 4; j++) shelfSpots.push({ unit: u, y: 0.1 + j * (sh.h - 0.12) / 4, w: sh.w - 0.12, d: sh.d });
  }
  const cab = new THREE.Group(), c = L.cabinet; cab.position.set(0, 0, 0); d.add(cab);
  cab.add(new THREE.Mesh(new THREE.CylinderGeometry(c.plinth, c.plinth + 0.1, 0.22, 48).translate(0, 0.11, 0), std(0x3a3f47, { roughness: 0.4, metalness: 0.3 })));
  const frameParts = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) frameParts.push(new THREE.BoxGeometry(0.05, c.h, 0.05).translate(sx * c.w / 2, 0.22 + c.h / 2, sz * c.d / 2));
  for (const y of [0.25, 0.85, 1.38, c.h + 0.2]) frameParts.push(new THREE.BoxGeometry(c.w, 0.04, c.d).translate(0, y, 0));
  cab.add(new THREE.Mesh(mergeGeometries(frameParts), edge));
  const glassC = new THREE.Mesh(new THREE.BoxGeometry(c.w - 0.02, c.h - 0.05, c.d - 0.02).translate(0, 0.22 + c.h / 2, 0), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.1, depthWrite: false }));
  glassC.renderOrder = 4; cab.add(glassC);
  const label = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#0c1a2c'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2cd94'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 46; do { x.font = `italic ${s}px Georgia, serif`; s -= 2; } while (x.measureText('Curiosities from Earth').width > w * 0.9); x.fillText('Curiosities from Earth', w / 2, h / 2); });
  for (const s of [-1, 1]) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.225), new THREE.MeshStandardMaterial({ map: label, emissiveMap: label, emissive: 0xffffff, emissiveIntensity: 0.4 })); lb.position.set(0, 0.16, s * (c.plinth + 0.06)); lb.rotation.y = s > 0 ? 0 : Math.PI; lb.rotation.x = -0.18 * 0; cab.add(lb); }
  const cabSpots = [0.29, 0.89, 1.42].map(y => ({ y, w: c.w - 0.2, d: c.d - 0.2 }));

  // ---- opening night. Outside: a red carpet from the porch towards the saucer, brass lamp posts along it, banners on
  // tall poles either side of the porch, bunting from the dome's crown down to them, and two searchlights behind the dome
  // sweeping the black sky (setLights brings the lamps up; update() swings the beams). Inside: a lamp over each picture,
  // a pool of warm light on the floor before it, two benches, and a chandelier of the mice's crystal under the crown.
  const gala = new THREE.Group(); gala.name = 'opening night'; g.add(gala);
  const porchZ = D.z + D.OUT + D.PORCH, carpetL = 13;
  { const red = canvasTex(64, 512, (x, w, h) => { x.fillStyle = '#7a1018'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '160,30,40' : '60,6,10'},${0.2 + Math.random() * 0.25})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 2); } x.fillStyle = '#c9a24e'; x.fillRect(0, 0, 4, h); x.fillRect(w - 4, 0, 4, h); });
    red.wrapT = THREE.RepeatWrapping; red.repeat.set(1, 4);
    const cg = new THREE.PlaneGeometry(2.8, carpetL, 1, 16).rotateX(-Math.PI / 2).translate(D.x, 0, porchZ + carpetL / 2 - 0.2), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setY(i, moonH(cp.getX(i), cp.getZ(i)) + 0.025);
    const carpet = new THREE.Mesh(cg, std(0xffffff, { map: red, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); carpet.renderOrder = 1; gala.add(carpet); }
  const brass = std(0xc9a24e, { metalness: 0.75, roughness: 0.3 }), posts = [], lampHeads = [];
  for (let z = porchZ + 2.5; z < porchZ + carpetL; z += 3.4) for (const sx of [-1, 1]) { const x = D.x + sx * 1.9; posts.push(new THREE.CylinderGeometry(0.035, 0.05, 1.5, 8).translate(x, moonH(x, z) + 0.75, z), new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12).translate(x, moonH(x, z) + 0.02, z)); lampHeads.push(new THREE.SphereGeometry(0.13, 12, 8).translate(x, moonH(x, z) + 1.6, z)); P.obstacles.push({ x0: x - 0.14, x1: x + 0.14, z0: z - 0.14, z1: z + 0.14, y0: -1, y1: moonH(x, z) + 1.75, post: true }); }
  // the banners' poles, either side of the porch, and their banners: the museum's name, and the night
  const banTex = (top, bot) => canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#0f1d33'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24e'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#e2cd94'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 40px "Iowan Old Style", Palatino, Georgia, serif'; top.forEach((t, i) => x.fillText(t, w / 2, 110 + i * 52)); x.fillStyle = '#6dff9e'; x.beginPath(); x.arc(w / 2, h * 0.55, 56, 0, TAU); x.fill(); x.fillStyle = '#0f1d33'; x.beginPath(); x.arc(w / 2 + 22, h * 0.55 - 14, 50, 0, TAU); x.fill();
    x.fillStyle = '#fff3cf'; x.font = 'italic 400 34px "Iowan Old Style", Palatino, Georgia, serif'; bot.forEach((t, i) => x.fillText(t, w / 2, h * 0.75 + i * 44)); });
  const bans = [banTex(['LUNAR', 'MUSEUM', 'OF ART'], ['Opening', 'night']), banTex(['THE ART', 'OF THE', 'EARTH'], ['brought by', 'a friend'])];
  [-1, 1].forEach((sx, k) => { const x = D.x + sx * 5.6, z = porchZ + 0.6, y0 = moonH(x, z);
    posts.push(new THREE.CylinderGeometry(0.06, 0.08, 7.2, 10).translate(x, y0 + 3.6, z), new THREE.SphereGeometry(0.14, 10, 8).translate(x, y0 + 7.3, z), new THREE.BoxGeometry(1.4, 0.05, 0.05).translate(x, y0 + 6.6, z));
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.9), new THREE.MeshStandardMaterial({ map: bans[k], side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: bans[k], emissiveIntensity: 0.25 })); b.position.set(x, y0 + 4.6, z + 0.02); gala.add(b); P.obstacles.push({ x0: x - 0.67, x1: x + 0.67, z0: z - 0.08, z1: z + 0.12, y0: y0 + 2.6, y1: y0 + 6.7 });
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
  { const bg = new THREE.CylinderGeometry(1.6, 0.35, 120, 20, 1, true).translate(0, 60, 0), bc = [];
    { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 120, a = (1 - t) * (1 - t) * 0.5; bc.push(a, a * 0.97, a * 0.9); } bg.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); }
    const bm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const drum = [];
    for (const sx of [-1, 1]) { const x = D.x + sx * 9, z = D.z - D.OUT - 4, y0 = moonH(x, z);
      drum.push(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 16).rotateX(Math.PI / 2).translate(x, y0 + 1.3, z), new THREE.BoxGeometry(0.2, 1.0, 0.6).translate(x, y0 + 0.5, z), new THREE.CylinderGeometry(0.7, 0.8, 0.2, 14).translate(x, y0 + 0.1, z));
      const b = new THREE.Mesh(bg, bm); b.position.set(x, y0 + 1.3, z); b.renderOrder = 8; gala.add(b); beams.push({ b, ph: sx > 0 ? 0 : Math.PI });
      P.obstacles.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9, y0: -1, y1: y0 + 1.9 }); }
    gala.add(new THREE.Mesh(mergeGeometries(drum), std(0x2a2e33, { metalness: 0.6, roughness: 0.4 }))); }
  // inside: a lamp over each picture and a pool of warm light on the floor before it
  { const L2 = domeLayout(nArts), arms = [], bars = [], pools = [];
    for (const sl of L2.slots) {
      const a = sl.a, r = D.IN - 0.05, x = Math.sin(a) * r, z = Math.cos(a) * r, ox = -Math.sin(a), oz = -Math.cos(a), y = D.WALL - 0.08, w = Math.min(1.2, sl.room * 0.5);
      arms.push(new THREE.BoxGeometry(0.04, 0.04, 0.36).rotateY(a).translate(x + ox * 0.18, y, z + oz * 0.18));
      bars.push(new THREE.CylinderGeometry(0.045, 0.045, w, 10).rotateZ(Math.PI / 2).rotateY(a).translate(x + ox * 0.36, y - 0.03, z + oz * 0.36));
      pools.push(new THREE.PlaneGeometry(2.4, 1.8).rotateX(-Math.PI / 2).rotateY(a).translate(x + ox * 1.5, 0.012, z + oz * 1.5));
      for (let k = 0, n = Math.max(1, Math.round(w / 0.4)); k < n; k++) { const u = (k + 0.5) / n * w - w / 2, bx = D.x + x + ox * 0.3 + Math.cos(a) * u, bz = D.z + z + oz * 0.3 - Math.sin(a) * u; P.obstacles.push({ x0: bx - 0.24, x1: bx + 0.24, z0: bz - 0.24, z1: bz + 0.24, y0: y - 0.12, y1: y + 0.06 }); }
    }
    d.add(new THREE.Mesh(mergeGeometries(arms), brass), new THREE.Mesh(mergeGeometries(bars), lampMat));
    const poolMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), color: new THREE.Color(0.1, 0.08, 0.05), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const pm = new THREE.Mesh(mergeGeometries(pools), poolMat); pm.renderOrder = 2; d.add(pm); gala.userData.poolMat = poolMat;
    // two benches, east and west, under the pictures' gaze
    const bench = [], leather = std(0x5a2420, { roughness: 0.45 });
    for (const sx of [-1, 1]) { const x = sx * 6.6; bench.push(new THREE.BoxGeometry(0.62, 0.12, 2.6).translate(x, 0.44, 0)); for (const zz of [-1.1, 1.1]) bench.push(new THREE.BoxGeometry(0.5, 0.4, 0.08).translate(x, 0.2, zz)); P.obstacles.push({ x0: D.x + x - 0.35, x1: D.x + x + 0.35, z0: D.z - 1.35, z1: D.z + 1.35, y0: 0, y1: 0.52, bench: true }); }
    d.add(new THREE.Mesh(mergeGeometries(bench), leather));
    // the chandelier: a ring of crystal points hung from the crown on a chain, a cluster at its heart
    const ch = [], top = D.WALL + D.IN - 0.3, cy = top - 3.4;
    ch.push(new THREE.CylinderGeometry(0.02, 0.02, top - cy, 6).translate(0, (top + cy) / 2, 0));
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = i % 2 ? 1.0 : 0.7, c = new THREE.ConeGeometry(0.09, 0.55 + (i % 3) * 0.15, 6).rotateX(Math.PI); c.translate(Math.sin(a) * r, cy - 0.3 - (i % 3) * 0.08, Math.cos(a) * r); ch.push(c); }
    for (let i = 0; i < 7; i++) { const c = new THREE.ConeGeometry(0.12, 0.8, 6).rotateX(i ? Math.PI : 0); c.translate(Math.sin(i) * 0.2, cy - (i ? 0.5 : -0.2), Math.cos(i) * 0.2); ch.push(c); }
    const chM = new THREE.MeshStandardMaterial({ color: 0x9dffc0, emissive: 0x3dff86, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.2, flatShading: true });
    d.add(new THREE.Mesh(mergeGeometries(ch), chM)); gala.userData.chM = chM; }

  // ---- the jump park's kickers, the rocks, a board saying what it is
  const kick = std(0xb9bec4, { roughness: 0.75, metalness: 0.1, emissive: 0x3a3f46, emissiveIntensity: 0.8, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(mergeGeometries(P.kickers.map(rampGeo)), kick));
  const rocks = new THREE.InstancedMesh(rockGeo(), std(0x8b8985, { roughness: 1, flatShading: true }), P.rocks.length);      // (grey rock, as the Moon's)
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    P.rocks.forEach((r, i) => { Q.setFromAxisAngle(up, r.yaw); M.compose(V.set(r.x, r.h + r.s * 0.12, r.z), Q, S.set(r.s, r.s * 0.78, r.s * 0.9)); rocks.setMatrixAt(i, M); }); }
  g.add(rocks);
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
    for (let i = 0; i < 700; i++) { const x = (r() * 2 - 1) * 250, z = (r() * 2 - 1) * 250; if (Math.hypot(x - D.x, z - D.z) < D.OUT + 1 || opening(x, z) || Math.hypot(x - SHAFT.x, z - SHAFT.z) < SHAFT.r + 1 || Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 0.5) { i--; continue; } const k = 0.05 + r() * 0.12; e.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(e); M.compose(V.set(x, moonH(x, z) + 0.005, z), Q, S.set(k, k * 0.35, k * 0.8)); pebbles.setMatrixAt(i, M); } }
  g.add(pebbles);
  // the holes in the cheese, drawn over the ground's dip in them (its grid is too coarse for their clean round edges): a
  // smooth bowl, deeper gold in the middle, a soft shadow inside the lip on the side away from the low sun
  { const eye = canvasTex(256, 256, (x, w, h) => {
      const gr = x.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.5); gr.addColorStop(0, '#b8862e'); gr.addColorStop(0.58, '#d9a94a'); gr.addColorStop(0.76, '#e9c46c'); gr.addColorStop(0.86, '#8e8b86'); gr.addColorStop(0.97, 'rgba(142,139,134,0.6)'); gr.addColorStop(1, 'rgba(142,139,134,0)');      // (the grey dust to its lip, the cheese showing under it)
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      const sh = x.createRadialGradient(w * 0.62, h * 0.5, w * 0.3, w * 0.5, h * 0.5, w * 0.47); sh.addColorStop(0, 'rgba(70,40,8,0)'); sh.addColorStop(0.8, 'rgba(70,40,8,0.38)'); sh.addColorStop(1, 'rgba(70,40,8,0)');
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = sh; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,240,200,0.14)'; x.beginPath(); x.ellipse(w * 0.33, h * 0.5, w * 0.06, h * 0.26, 0, 0, TAU); x.fill();       // a glint on the far wall, where the sun reaches
    });
    const parts = [];
    for (const [hx, hz, R] of HOLES) { const c = new THREE.CircleGeometry(R * 1.04, 28, 0, TAU).rotateX(-Math.PI / 2), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + hx, z = p.getZ(i) + hz; p.setXYZ(i, x, moonH(x, z) + 0.03, z); } c.rotateY(0); parts.push(c); }
    const holes = new THREE.Mesh(mergeGeometries(parts), std(0xffffff, { map: eye, transparent: true, depthWrite: false, roughness: 0.55, emissive: 0x4a3410, emissiveIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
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

  return {
    group: g, terrainMats: [ground.material, far.material, g.userData.collarMat], dome: d, base, track, heavy: [ground, far, rocks, pebbles, track.group], sign, board, signFront, signBack, light, lampMat, ceilMat, wallInMat, doorLamp, shelfSpots, cabSpots, cabinet: cab, layout: L,
    // the sign turns over: 0 closed, 1 open
    setSign(k) { const e = k * k * (3 - 2 * k); board.rotation.y = e * Math.PI; board.position.y = Math.sin(e * Math.PI) * 0.25; signBack.emissiveIntensity = 0.25 + 0.6 * e; },
    // the searchlights sweeping (Reduce motion: still, crossed)
    update(dt, t, calm) { for (const B of beams) { const a = calm ? 0.35 : 0.42 * Math.sin(t * 0.23 + B.ph), b = calm ? 0.1 : 0.18 * Math.cos(t * 0.31 + B.ph); B.b.rotation.set(b, 0, (B.ph ? 1 : -1) * 0.18 + a); } },
    // the house lights: 0 the night light, 1 open
    setLights(k) { if (gala.userData.poolMat) gala.userData.poolMat.color.setRGB(0.1 + 0.5 * k, 0.08 + 0.38 * k, 0.05 + 0.22 * k); if (gala.userData.chM) gala.userData.chM.emissiveIntensity = 0.6 + 1.4 * k; light.intensity = 30 + 170 * k; lampMat.color.setRGB(0.5 + 2.2 * k, 0.45 + 1.8 * k, 0.35 + 1.1 * k); ceilMat.emissiveIntensity = 0.55 + 0.35 * k; wallInMat.emissiveIntensity = 0.5 + 0.5 * k; },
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
    const i = this.next; this.next = (this.next + 1) % this.n;
    this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.life[i] = life; this.max[i] = life; this.sz[i] = size;
  }
  burst(x, y, z, n, speed, size = 0.1) {
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, s = speed * (0.4 + Math.random() * 0.8); this.puff(x + Math.cos(a) * 0.1, y + 0.02, z + Math.sin(a) * 0.1, Math.cos(a) * s, speed * (0.3 + Math.random() * 0.8), Math.sin(a) * s, size * (0.6 + Math.random() * 0.9), 2 + Math.random() * 2.5); }
  }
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
// and a scuff where it came down. None on the carpet, the porch, the pad, the ramp's deck, or in the dome.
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
    const D = DOME;
    if (Math.hypot(x - D.x, z - D.z) < D.OUT + 0.4) return 0;                                              // the dome
    const pz1 = D.z + D.OUT + D.PORCH; if (Math.abs(x - D.x) < D.DOOR_W / 2 + 0.6 && z < pz1 + 0.2) return 0;   // its porch
    if (Math.abs(x - D.x) < 1.6 && z > pz1 - 0.4 && z < pz1 + 13) return 0;                                  // the red carpet
    if (opening(x, z) || Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 0.3) return 0;                            // the ramp's deck; the pad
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
