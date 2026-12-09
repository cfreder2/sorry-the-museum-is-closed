// The craft's cabin, as numbers: where everything inside the saucer stands, in the cabin's own frame (its floor at y = 0,
// forward -z, the door at -x; three's angles, from +z towards +x: x = sin a, z = cos a). One layout for the three places that
// need it: the build (src/craft.js buildCabin), the voyage's plan of the cabin (src/craft.js cabinPlan), the hangar's plan of
// the craft (src/finaleplan.js) and the Moon's (src/moon.js). No imports, so the hangar's plan can read it (src/craft.js
// reads src/finaleplan.js).
//
//   the well      round, under the dome, PIT across the middle; its wall as high as the hull (where the glass begins)
//   the helm      a low curved desk at the front against the wall, its top sloping up away from you: the five pads on the
//                 slope, the star map standing over its back as a hologram, a glowing mouse on its ledge
//   the pictures  round the rest of the wall, evenly, never overlapping: a lamp over each, a plate under it
//   the passage   out along the slot in the hull to the door: the books on shelves let into one wall, the lost things
//                 strapped in a bay let into the other

const TAU = Math.PI * 2;
export const CABIN = {
  PIT: 3.5,                                   // the well's radius
  DOOR_T: Math.PI * 1.5,                      // the door's angle (-x)
  HELM: { a: Math.PI, half: 0.45, r0: 2.55, ledge: 2.76, r1: 3.42, lip: 0.3, top: 0.58 },
  ART: { y: 0.6, tall: 0.66, gap: 0.13, f: 0.06, keepHelm: 0.56, keepDoor: 0.14 },
  SHELF: { side: 1, r0: 4.35, r1: 5.75, depth: 0.32, h: 0.78 },      // the books: the +z wall of the passage
  BAY: { side: -1, r0: 4.35, r1: 5.35, depth: 0.34, h: 0.62 },       // the lost things: the -z wall
  // the passage's ceiling: its underside y0 over the floor at the well, falling `fall` a metre out to the door, `skin` thick
  // (no thinner: a drone under a slab finds it overhead only while the slab's top is a good way over it, src/plan.js headAt)
  ROOF: { y0: 1.12, fall: 0.055, skin: 0.15 },
};
/** The passage's ceiling, its underside's height over the floor at r (the owner, 2026-12-09: "I don't like how there is no
 * ceiling here": the passage ran along the open slot in the hull, and over its walls was the sky). Under the well's cornice
 * where it leaves the well, over the door's top at the hinge: a lid over the slot, standing a little proud of the hull
 * outside. The walls go up to it, the camera stays under it, a drone flies under it (src/craft.js, src/moon.js). */
export const passRoof = r => CABIN.ROOF.y0 - Math.max(0, r - CABIN.PIT) * CABIN.ROOF.fall;
const angD = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Where n pictures hang round the well's wall: in the two runs between the helm and the door, each run's share of them
 * spaced evenly in it, all the same room, a gap between frames. { t, x, z, y, rot, room, tall } (rot turns a frame built
 * facing +z to face the middle). `door` is half the slot's angle. */
export function hangSpots(n, door) {
  const A = CABIN.ART, H = CABIN.HELM, R = CABIN.PIT - 0.04;
  const runs = [[H.a + A.keepHelm, CABIN.DOOR_T - door - A.keepDoor], [CABIN.DOOR_T + door + A.keepDoor, TAU + H.a - A.keepHelm]];
  const lens = runs.map(([a, b]) => b - a), total = lens[0] + lens[1];
  let n0 = Math.round(n * lens[0] / total); n0 = Math.max(n > 1 ? 1 : 0, Math.min(n, n0));
  const counts = [n0, n - n0], pitch = Math.min(...counts.map((c, i) => c ? lens[i] / c : 1e9)) * R;
  const room = Math.min(1.3, pitch - A.gap - 2 * A.f), out = [];
  runs.forEach(([a], i) => { for (let j = 0; j < counts[i]; j++) out.push(a + (j + 0.5) * lens[i] / counts[i]); });
  return out.map(t => ({ t: t % TAU, x: Math.sin(t) * R, z: Math.cos(t) * R, y: A.y, rot: t + Math.PI, room, tall: A.tall }));
}
/** How much a picture w x h (metres) is scaled to hang in a spot. */
export const fitIn = (s, w, h) => Math.min(s.tall / h, s.room / w, 1);

/** A recess let into one of the passage's walls (SHELF, BAY): its frame. The group's local x runs along the wall, its z points
 * out into the passage (the recess goes back in -z, `depth` deep), y up; its origin on the wall's line, halfway along. */
export function recessFrame(R, door) {
  const a = CABIN.DOOR_T + R.side * door, rm = (R.r0 + R.r1) / 2;
  return { x: Math.sin(a) * rm, z: Math.cos(a) * rm, rotY: a - R.side * Math.PI / 2, len: R.r1 - R.r0, a };
}

/** What stands in the cabin, as boxes in its frame ({ x0, x1, z0, z1, y0, y1 }, y off the floor): the well's wall (the door's
 * gap left), the passage's two walls up to its ceiling (`roof(r)`, its height over the floor: passRoof), and the helm. `sill`
 * is the wall's height, `door` half the slot's angle, `hinge` how far out the passage runs. */
export function cabinSolids({ sill, door, hinge, roof }) {
  const out = [], box = (x, z, hx, hz, y0, y1) => out.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0, y1 });
  { const r = CABIN.PIT + 0.1, n = Math.ceil(TAU * r / 0.19); for (let i = 0; i < n; i++) { const a = i / n * TAU; if (angD(a, CABIN.DOOR_T) < door + 0.03) continue; box(Math.sin(a) * r, Math.cos(a) * r, 0.12, 0.12, -0.15, sill + 0.05); } }
  for (const sg of [-1, 1]) { const a = CABIN.DOOR_T + sg * (door + 0.012); for (let r = CABIN.PIT + 0.1; r < hinge; r += 0.22) box(Math.sin(a) * r, Math.cos(a) * r, 0.1, 0.1, -0.1, roof(r) + 0.05); }
  // the helm: its arc in short pieces, each box round its own piece
  const H = CABIN.HELM, n = 8;
  for (let i = 0; i < n; i++) {
    const a0 = H.a - H.half + i / n * 2 * H.half, a1 = a0 + 2 * H.half / n, xs = [], zs = [];
    for (const a of [a0, a1]) for (const r of [H.r0, H.r1]) { xs.push(Math.sin(a) * r); zs.push(Math.cos(a) * r); }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    out.push({ x0: x0 - 0.02, x1: x1 + 0.02, z0: z0 - 0.02, z1: z1 + 0.02, y0: -0.1, y1: H.top + 0.04, helm: true });
  }
  return out;
}

/** Is the point (x, y, z) clear inside the cabin, `pad` from its walls (for the camera): in the well under the glass and not in
 * the helm, or in the passage under its ceiling. `roof(r)` the ceiling's height over the floor at r, `glass(r)` the dome's. */
export function cabinClear(x, y, z, pad, { door, hinge, roof, glass }) {
  if (y < pad) return false;
  const r = Math.hypot(x, z), H = CABIN.HELM;
  if (r < CABIN.PIT - pad) {
    if (y > glass(r) - pad) return false;
    if (r > H.r0 - pad && y < H.top + pad && angD(Math.atan2(x, z), H.a) < H.half + pad / H.r0) return false;
    return true;
  }
  const d = angD(Math.atan2(x, z), CABIN.DOOR_T);
  if (d > Math.PI / 2) return false;
  return r * Math.cos(d) < hinge - pad && r * Math.sin(d) < r * Math.cos(d) * Math.tan(door) - pad && y < roof(r) - pad;
}

/** Room left aboard for the visitors freed on Sub-level 9 and the mice who freed them (the cutscene after the art is loaded:
 * built elsewhere). Spots in the cabin's frame, { x, y, z, yaw } (yaw: three's, the way a figure built facing +z turns to
 * face), all clear of the frames' sight lines, the helm's pads and the toy's ways (the ring path, the passage):
 *   aliens     two, standing either side of the middle, turned a little in towards the star map; room for a tall slender
 *              figure in a circle of 0.4 m round each (a box x +-0.4, z +-0.4 round it, for whoever adds their collision)
 *   mice       twenty-four: eight on the helm (its back edge and its ledge); twelve spread round the floor outside the ring
 *              path (r 2.6 to 3.1), alone or in twos, below the pictures, facing in; four at the visitors' feet, looking up at
 *              them. (The owner, 2026-12-05: in a heap round the toy they read as one green blob: "Spread mice out".) */
export function guestSpots() {
  const H = CABIN.HELM, aliens = [], mice = [];
  for (const sx of [-1, 1]) aliens.push({ x: sx * 1.05, y: 0, z: 0.6, yaw: Math.PI - sx * 0.25 });
  for (let i = 0; i < 6; i++) { const a = H.a + (i < 3 ? -1 : 1) * (0.14 + (i % 3) * 0.12); mice.push({ x: Math.sin(a) * 3.36, y: H.top, z: Math.cos(a) * 3.36, yaw: a + Math.PI }); }
  for (const da of [0.24, 0.38]) { const a = H.a + da, r = (H.r0 + H.ledge) / 2; mice.push({ x: Math.sin(a) * r, y: H.lip, z: Math.cos(a) * r, yaw: a + Math.PI }); }
  // round the floor, clear of the helm (H.a +- 0.6) and the door's slot (DOOR_T +- 0.4): [angle, radius, turn off facing in]
  for (const [a, r, t] of [[3.85, 2.75, 0.3], [4.1, 3.0, -0.2], [5.3, 2.9, 0.2], [5.75, 2.65, -0.4], [5.95, 3.05, 0.5], [0.4, 2.8, 0],
    [1.05, 3.0, 0.3], [1.22, 2.7, -0.5], [1.75, 2.9, 0.1], [2.15, 2.65, -0.3], [2.32, 3.05, 0.4], [6.25, 2.6, -0.1]]) {
    mice.push({ x: Math.sin(a) * r, y: 0, z: Math.cos(a) * r, yaw: a + Math.PI + t });
  }
  // at the visitors' feet, looking up at them
  for (const v of aliens) for (const [dx, dz] of [[-0.34, 0.3], [0.3, 0.36]]) { const x = v.x + dx, z = v.z + dz; mice.push({ x, y: 0, z, yaw: Math.atan2(v.x - x, v.z - z) }); }
  return { aliens, mice };
}
