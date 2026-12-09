// What in the back rooms is not fixed down: which of src/furnish.js's items can be knocked about, and where. (The owner,
// 2026-12-08: "did we expand the physics to the rest of the rooms? I think desks in offices, etc. basically across the board,
// we want you to be able to knock stuff around!")
//
// src/furnish.js asks knockOf() of every item it sets down. An item that is knockable there is drawn apart from the room's
// batches, in its own frame, with its solid parts kept with it and not put in plan.obstacles (Room._draw: the dice are thrown as
// they always were, so the room comes out as it did, and no batch is split); src/carts.js then moves it, draws it and stops the
// toy with it. What stands on top of it (a desk's papers, its mug, its lamp) is drawn as parts of its own, named 'top:<kind>',
// and rides it until it is shoved from under them.
//
// Each table (src/knock/office.js, src/knock/public.js, src/knock/teaching.js) names the recipes it is for and, for each item,
// the kind of body it becomes there (src/carts.js KIND), or a function of the item's options, its room and the recipe that says
// so (or null: not this one). Nothing is knockable in a room that is shut, secret (the base and the vault), quiet
// (src/quietrooms.js), a gallery (galleries have no recipe) or a way through; nothing that holds art; no interaction spot.
//
// Knocked furniture is put back every session (the owner, 2026-12-08: Continue is a tidy building), and a crash has no effect on
// the robots. No three.js in here: src/furnish.js reads it, and it runs headless too.

import { QUIET } from './quietrooms.js';
import { OFFICE } from './knock/office.js';
import { PUBLIC } from './knock/public.js';
import { TEACHING } from './knock/teaching.js';

const TABLES = [OFFICE, PUBLIC, TEACHING];
/** The kinds of body a table brings of its own (src/carts.js KIND takes them in): how heavy, how it slides, tips and sounds. */
export const KINDS = Object.assign({}, ...TABLES.map(T => T.kinds || {}));

/** The kind of body item `name` (with options o) becomes in this room, or null if it stays fixed down. */
export function knockKind(name, o, room, recipe) { const t = knockOf(name, o, room, recipe); return t ? t.kind : null; }
/** The same, and whether where it stands to begin with is kept clear of what is set down after the fit-out (a table's `homes`:
 *  src/furnish.js plan.homes, src/placing.js), so that every mouse, note and lost thing is put just where it was when the thing
 *  was fixed down. (The offices' table has none: its rooms have been as they are since build .205.) Or null. */
export function knockOf(name, o, room, recipe) {
  if (!room || !recipe || room.shut || room.secret || room.use === 'secret' || room.passage || QUIET.has(room.id)) return null;
  for (const T of TABLES) {
    if (!T.recipes.has(recipe)) continue;
    const f = T.items[name]; if (!f) continue;
    const k = typeof f === 'function' ? f(o || {}, room, recipe) : f;
    if (k) return { kind: k, home: !!T.homes };
  }
  return null;
}

/** Where the steel shelving is real and what stands on wheels rolls (the owner, 2026-12-08: "We need the physics shelves and
 *  rolling things everywhere now"): every furnished room but one that is shut, secret, quiet (src/quietrooms.js) or a way
 *  through (a service corridor is one: a trolley pushed along it would block it), and but those on NO_PHYS. Its 'shelf' items
 *  (of the sorts src/shelfplan.js can stock: SHELF_STOCK) become units src/shelves.js knocks over, and its roll cages,
 *  trolleys, pallet trucks, forklifts, crates, pallets, wrapped furniture and folded-table stands bodies src/carts.js moves.
 *  The rooms in SHELF_ROOMS (src/shelfplan.js) are laid out for dominoes as well; the rest keep the layout they always had. */
export function physRoom(room, recipe) {
  return !!(room && recipe && !room.shut && !room.secret && room.use !== 'secret' && !room.passage && !QUIET.has(room.id) && !NO_PHYS.has(room.id) && !NO_PHYS_RECIPE.has(recipe));
}
// Not these: the railway-side range is to be a toy-track stunt course (its furniture cleared); the library stacks and the
// bookshop's rooms are books, not stock. Projection booth B2-213 keeps its amp racks fixed: rolling, one could shove the toy
// into its north-west corner, where a wall fixture pins it.
const NO_PHYS = new Set(['B1-rail', 'B2-213']);
/** Stores that are also the way through to somewhere (the owner, 2026-12-09: "the north range part of the building doesn't
 *  have the physics boxes and shelves"; it is the way from Member Services to the track room): their shelving is real, but no
 *  unit may go over across the aisle or the way from a door to it (src/furnish.js physShelf), as in the shelving store, so
 *  that however much of it has been knocked down the way through is still there. And nothing that moves there comes to rest
 *  on that floor either (src/carts.js: it is a wall to all of it, as it is everywhere to a heavy one): a pallet truck shoved at
 *  the aisle stops at its edge. */
export const LANES = new Set(['B1-north']);
const NO_PHYS_RECIPE = new Set(['stacks', 'library', 'liftLobby', 'serviceCorridor']);
/** The conservation studios: a work is on the easels and the benches there (drawn into the fit-out, not one of the museum's
 *  arts, so artGuards cannot see it). Their shelving rocks and sheds what is on it, but never goes over; nothing there rolls. */
export const STUDIOS = new Set(['paintingsStudio', 'paperStudio', 'objectsStudio', 'varnishing', 'xray', 'wetRoom']);
/** The sorts of shelf (its `k`) that src/shelfplan.js can stock, and with what (null: as a general store is). A shelf of
 *  anything else (pots, linen, lights, film, coats) stays fixed down, as it was. */
export const SHELF_STOCK = { boxes: null, objects: 'objects', tins: 'tins', archive: 'archive', supplies: 'supplies' };
/** The kind of body each wheeled or movable thing becomes (src/carts.js KIND). */
export const MOVER_KIND = { rollcage: 'cage', trolley: 'cart', foldedTables: 'tables', pallettruck: 'jack', forklift: 'lift', crate: 'crate', pallets: 'pallets',
  // and whatever else stands on castors (the owner, 2026-12-08: "the carts in the mail room pushed about like any other mover")
  slimTrolley: 'cart', janitorCart: 'cart', trayRack: 'cage', trayReturn: 'cage', dryingRack: 'cage', toolchest: 'dolly', ampRack: 'dolly', aframe: 'dolly', dumpster: 'dumpster',
  ladder: 'cage' };      // (a rolling platform ladder, on its castors)

/** The floor kept clear of anything knocked about in front of a work of art: [{ x0, x1, z0, z1, y0, y1, art }] for the works in
 *  room R (deep metres out from the wall, the work's width and 0.15 m each side, floor to ceiling). Nothing leans on a picture. */
export function artGuards(arts, R, deep = 0.5) {
  const out = [];
  for (const a of arts || []) {
    if (a.room !== R.id || !(a.nx || a.nz)) continue;
    const hw = (a.w || 1) / 2 + 0.15, y0 = a.fy != null ? a.fy : R.y, nx = a.nx, nz = a.nz;
    if (Math.abs(nx) >= Math.abs(nz)) out.push({ x0: Math.min(a.x - nx * 0.05, a.x + nx * deep), x1: Math.max(a.x - nx * 0.05, a.x + nx * deep), z0: a.z - hw, z1: a.z + hw, y0, y1: y0 + 6, art: true });
    else out.push({ x0: a.x - hw, x1: a.x + hw, z0: Math.min(a.z - nz * 0.05, a.z + nz * deep), z1: Math.max(a.z - nz * 0.05, a.z + nz * deep), y0, y1: y0 + 6, art: true });
  }
  return out;
}
