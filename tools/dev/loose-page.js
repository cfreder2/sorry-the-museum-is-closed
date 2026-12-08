// In the page, for tools/dev/loose.mjs: what can be knocked about in the back rooms (src/knockables.js, moved by src/carts.js;
// the chairs and the bins of src/loose.js), the stepped clock and the scripted toy of tools/dev/shelves-page.js, and the stuck test.
import { confine } from '/src/plan.js';
import { hand, step, seed, unseed, drive as drive0, tick, stop, release, car } from '/tools/dev/shelves-page.js';
export { hand, step, seed, unseed, tick, stop, release, car };
/** As tools/dev/shelves-page.js's, on the floor o.y (the toy is set down there, not on the ground floor). */
export function drive(o) { drive0(o); if (o.y != null) { const v = G.vehicle; v.place(o.x, o.z, o.yaw, o.y); v.vel.set(Math.sin(o.yaw) * (o.v0 || 0), 0, Math.cos(o.yaw) * (o.v0 || 0)); } }

const G = window.__ah, C = G.carts, L = G.loose;

/** Every body that can be knocked about (not those of a shelving store), as plain numbers. */
export function knocks() {
  const by = {}, rooms = new Set();
  for (const b of C.bodies) if (!b.keep) { by[b.kind] = (by[b.kind] || 0) + 1; rooms.add(b.R.id); }
  return { bodies: C.knocks, kept: C.kept.length, rooms: rooms.size, by, meshes: C.meshes.length, initMs: +(C.initMs || 0).toFixed(1), looseMeshes: L.meshes.length };
}
export function knockRooms() { const only = window.__onlyRooms; return [...new Set(C.bodies.filter(b => !b.keep && (!only || only.includes(b.R.id))).map(b => b.R.id))]; }      // (--rooms: only these)
export function room(id) { const R = G.plan.byId[id]; return { id, name: R.gallery, x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1, y: R.y, h: R.h }; }
export function bodiesIn(id) { return C.bodies.filter(b => b.R.id === id).map(b => ({ i: b.i, kind: b.kind, x: +b.x.toFixed(2), z: +b.z.toFixed(2), y: +(b.y - b.R.y).toFixed(2), yaw: +b.yaw.toFixed(2), hu: +b.hu.toFixed(2), hd: +b.hd.toFixed(2), tip: +b.tip.toFixed(2), lying: b.lying, rest: b.rest, rider: !!b.under })); }
/** How many in a room (or all) are off where they stood: moved, gone over, fallen off what they stood on. */
export function moved(id) {
  let n = 0, over = 0, off = 0;
  for (const b of C.bodies) { if (b.keep || (id && b.R.id !== id)) continue; const h = b.home; if (Math.hypot(b.x - h.x, b.z - h.z) > 0.03 || Math.abs(b.yaw - h.yaw) > 0.03 || b.lying || Math.abs(b.y - h.y) > 0.03) n++; if (b.lying) over++; if (b.under0 && !b.under) off++; }
  let ln = 0; for (const b of L.bodies) { if (id && b.def.room !== id) continue; if (Math.hypot(b.x - b.def.x, b.z - b.def.z) > 0.03 || b.tip > 0.1) ln++; }
  const ropes = (C.links || []).filter(l => !id || l.R.id === id), down = ropes.filter(l => l.drop).length;      // (a row of stanchions' ropes: how many have come off their hooks)
  return { moved: n, over, offTop: off, loose: ln, awake: C.awake.length, ...(ropes.length ? { ropes: ropes.length, ropesDown: down } : {}) };
}
export function fresh() { L.reset(); C.reset(C.k); }
export function kick(i, vx, vz, w = 0) { const b = C.bodies[i]; C._wake(b); b.vx = vx; b.vz = vz; b.w = w; }

// ---- the stuck test ----
// Is (x, z) clear for the toy (fixed things, the walls of room R, every body at the toy's height)?
function free(R, x, z, r = 0.3) {
  if (x < R.x0 + r || x > R.x1 - r || z < R.z0 + r || z > R.z1 - r) return false;
  if (G.plan.obstacles.some(o => o.y0 < R.y + 0.3 && o.y1 > R.y + 0.05 && x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r)) return false;
  return !inBody(x, z, R.y, r);
}
// Inside a body (its boxes at the toy's height, a car's): how far, or 0.
function inBody(x, z, y, r = 0) {
  let deep = 0;
  for (const b of C.byRoom.get(G.roomId || '') ? C.byRoom.get(G.roomId).list : C.bodies) for (const o of b.aabb || []) {
    if (o.y0 > y + 0.24 || o.y1 < y + 0.03) continue;
    const dx = Math.min(x - o.x0, o.x1 - x), dz = Math.min(z - o.z0, o.z1 - z), d = Math.min(dx, dz) + r;
    if (dx > -r && dz > -r && d > deep) deep = d;
  }
  return deep;
}
/** Where to start a run at body i from: `off` metres out from one of its sides, clear all the way in; facing it. Or null. */
export function approach(i, off = 2.4) {
  const b = C.bodies[i], R = b.R, f = b.fp;
  for (const [dx, dz, e] of [[f.ax, f.az, f.a], [f.az, -f.ax, f.b], [-f.az, f.ax, f.b], [-f.ax, -f.az, f.a]]) {
    let ok = true; for (let t = e + 0.35; t <= e + off && ok; t += 0.1) ok = free(R, f.x + dx * t, f.z + dz * t, 0.22);
    if (ok) { const x = f.x + dx * (e + off), z = f.z + dz * (e + off); return { x, z, y: R.y + 0.05, yaw: Math.atan2(-dx, -dz) }; }
  }
  return null;
}
/** One try at trapping the toy among what can be knocked about, then driving it out (pressed in, then reversing, steering and
 *  jumping), watched every frame on the stepped clock. kind: ram (driven fast at a heavy one), wedge (a heavy one sent at the toy
 *  standing by a wall), under (under a desk, the desk shoved), pile (everything in the room sent at it), drop (dropped onto one). */
export function trapTry(kind, n) {
  let a = (n * 7919 + 17) >>> 0; const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  fresh(); if (G.words) G.words.clear();
  const v = G.vehicle, rooms = knockRooms();
  const pick = l => l[Math.floor(rnd() * l.length)];
  let id = pick(rooms), list = C.byRoom.get(id).list, heavy = list.filter(b => b.K.nudge);
  if (kind === 'under') { const ds = rooms.filter(q => C.byRoom.get(q).list.some(b => b.kind === 'desk')); id = pick(ds); list = C.byRoom.get(id).list; heavy = list.filter(b => b.kind === 'desk'); }
  const R = G.plan.byId[id], b = pick(heavy.length ? heavy : list.filter(q => !q.under));
  const res = { kind, n, room: id, body: b.kind };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // somewhere clear round the body, on one of its four sides, `off` out from it
  const side = off => { const f = b.fp, s = [[f.ax, f.az, f.a], [-f.ax, -f.az, f.a], [f.az, -f.ax, f.b], [-f.az, f.ax, f.b]]; for (let t = 0; t < 4; t++) { const [dx, dz, e] = s[(t + Math.floor(rnd() * 4)) % 4]; const x = f.x + dx * (e + off), z = f.z + dz * (e + off); if (free(R, x, z, 0.22)) return { x, z, dx, dz }; } return null; };
  G.testInput = { throttle: 0, steer: 0, jump: false, trick: false };
  let at = null;
  if (kind === 'ram') { at = side(1.6 + rnd() * 1.5); if (!at) return { ...res, skip: true }; const y = yawTo(at.x, at.z, b.x, b.z) + (rnd() - 0.5) * 0.5, sp = 3 + rnd() * 4; v.place(at.x, at.z, y, R.y + 0.05); v.vel.set(Math.sin(y) * sp, 0, Math.cos(y) * sp); }
  else if (kind === 'wedge') { at = side(0.3 + rnd() * 0.25); if (!at) return { ...res, skip: true }; v.place(at.x, at.z, yawTo(at.x, at.z, b.x, b.z), R.y + 0.05); kick(b.i, at.dx * (2 + rnd() * 2), at.dz * (2 + rnd() * 2), (rnd() - 0.5) * 2); }
  else if (kind === 'under') {
    const cs = Math.cos(b.yaw), sn = Math.sin(b.yaw); let ok = null;
    for (let t = 0; t < 30 && !ok; t++) { const u = (rnd() - 0.5) * b.hu * 1.8, d = (rnd() - 0.5) * b.hd * 1.6, x = b.x + u * cs + d * sn, z = b.z - u * sn + d * cs; if (!inBody(x, z, R.y, 0.2)) ok = { x, z }; }
    if (!ok) return { ...res, skip: true };
    v.place(ok.x, ok.z, rnd() * 6.28, R.y + 0.05); const s = rnd() < 0.5 ? 1 : -1; kick(b.i, cs * s * 3, -sn * s * 3, (rnd() - 0.5) * 3);
  } else if (kind === 'pile') {
    let ok = null; for (let t = 0; t < 40 && !ok; t++) { const x = R.x0 + 0.5 + rnd() * (R.x1 - R.x0 - 1), z = R.z0 + 0.5 + rnd() * (R.z1 - R.z0 - 1); if (free(R, x, z, 0.25)) ok = { x, z }; }
    if (!ok) return { ...res, skip: true };
    v.place(ok.x, ok.z, rnd() * 6.28, R.y + 0.05);
    for (const o of list) { if (o.under) continue; const dx = ok.x - o.x, dz = ok.z - o.z, d = Math.hypot(dx, dz) || 1, sp = 2.5 + rnd() * 2.5; kick(o.i, dx / d * sp, dz / d * sp, (rnd() - 0.5) * 2); }
  } else if (kind === 'drop') { v.place(b.x + (rnd() - 0.5) * b.hu, b.z + (rnd() - 0.5) * b.hd, rnd() * 6.28, R.y + 0.05); v.pos.y = R.y + 1.2 + rnd() * 0.8; v.air = true; v.vy = 0; v.vel.set((rnd() - 0.5) * 2, 0, (rnd() - 0.5) * 2); }
  const camAt = [], wallAt = []; let wallF = 0, camF = 0, deepWall = 0, inside = 0, worstIn = 0, ex0 = null, far = 0;
  const q = { x: 0, y: 0, z: 0 };
  for (let fr = 0; fr < 150; fr++) {
    const p = v.pos;
    if (fr < 45) { const ty = yawTo(p.x, p.z, b.x, b.z); let dy = ty - v.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.testInput = { throttle: kind === 'ram' && fr < 20 ? 1 : 0.8, steer: Math.max(-1, Math.min(1, -dy * 2)), jump: false, trick: false }; }
    else { if (!ex0) ex0 = { x: p.x, z: p.z }; const ph = Math.floor(fr / 20) % 3; G.testInput = { throttle: ph === 1 ? 1 : -1, steer: ph === 2 ? 1 : ph === 0 ? -0.6 : 0, jump: fr % 25 === 0, trick: false }; far = Math.max(far, Math.hypot(p.x - ex0.x, p.z - ex0.z)); }
    step();
    q.x = p.x; q.y = p.y; q.z = p.z; confine(G.plan, q, v.radius, false, null, true); const ow = Math.hypot(q.x - p.x, q.z - p.z);
    if (ow > 0.03) { wallF++; deepWall = Math.max(deepWall, ow); if (wallAt.length < 4) wallAt.push([fr, +ow.toFixed(2), +p.x.toFixed(2), +p.z.toFixed(2)]); }
    inside = inBody(p.x, p.z, p.y) > 0.04 ? inside + 1 : 0; worstIn = Math.max(worstIn, inside);
    const c = G.camera.position; q.x = c.x; q.y = c.y; q.z = c.z; confine(G.plan, q, 0.02, true, null, true); { const cd = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z); if (cd > 0.02 && fr >= 10) { camF++; if (camAt.length < 3) camAt.push([fr, +cd.toFixed(2)]); } }
  }
  G.testInput = { throttle: 0, steer: 0, jump: false, trick: false };
  for (let i = 0; i < 20; i++) step();
  // and the ways through the room: is any doorway (or the floor before one) under something heavy?
  const F = G.plan.fitout[id], blocked = [];
  for (const z of (F && F.doors) || []) for (const o of list) if (o.K.nudge && o.aabb.some(s => s.y0 < R.y + 0.3 && s.x1 > z.x0 + 0.05 && s.x0 < z.x1 - 0.05 && s.z1 > z.z0 + 0.05 && s.z0 < z.z1 - 0.05)) blocked.push(o.kind + ' ' + o.i);
  const endIn = +inBody(v.pos.x, v.pos.z, v.pos.y).toFixed(2);
  return { ...res, wallFrames: wallF, deepWall: +deepWall.toFixed(2), camFrames: camF, longestInside: +(worstIn / 30).toFixed(2), insideAtEnd: endIn > 0.04, endIn, escaped: +far.toFixed(2), stuck: far < 0.3, doorBlocked: blocked, camAt, wallAt, end: car() };
}
