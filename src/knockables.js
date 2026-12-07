// What in the back rooms is not fixed down: which of src/furnish.js's items can be knocked about, and where. (The owner,
// 2026-12-08: "did we expand the physics to the rest of the rooms? I think desks in offices, etc. basically across the board,
// we want you to be able to knock stuff around!")
//
// src/furnish.js asks knockKind() of every item it sets down. An item that is knockable there is drawn apart from the room's
// batches, in its own frame, with its solid parts kept with it and not put in plan.obstacles (Room._draw: the dice are thrown as
// they always were, so the room comes out as it did, and no batch is split); src/carts.js then moves it, draws it and stops the
// toy with it. What stands on top of it (a desk's papers, its mug, its lamp) is drawn as parts of its own, named 'top:<kind>',
// and rides it until it is shoved from under them.
//
// Each table (src/knock/office.js, and later the public and the teaching rooms) names the recipes it is for and, for each item,
// the kind of body it becomes there (src/carts.js KIND), or a function of the item's options, its room and the recipe that says
// so (or null: not this one). Nothing is knockable in a room that is shut, secret (the base and the vault), quiet
// (src/quietrooms.js), a gallery (galleries have no recipe) or a way through; nothing that holds art; no interaction spot.
//
// Knocked furniture is put back every session (the owner, 2026-12-08: Continue is a tidy building), and a crash has no effect on
// the robots. No three.js in here: src/furnish.js reads it, and it runs headless too.

import { QUIET } from './quietrooms.js';
import { OFFICE } from './knock/office.js';

const TABLES = [OFFICE];

/** The kind of body item `name` (with options o) becomes in this room, or null if it stays fixed down. */
export function knockKind(name, o, room, recipe) {
  if (!room || !recipe || room.shut || room.secret || room.use === 'secret' || room.passage || QUIET.has(room.id)) return null;
  for (const T of TABLES) {
    if (!T.recipes.has(recipe)) continue;
    const f = T.items[name]; if (!f) continue;
    const k = typeof f === 'function' ? f(o || {}, room, recipe) : f;
    if (k) return k;
  }
  return null;
}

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
