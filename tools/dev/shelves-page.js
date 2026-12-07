// In the page, for tools/dev/shelves.mjs: the shelving's feature and its units, a clock that is stepped by hand (so a film is
// 30 frames to the second of game time however long each frame takes to shoot), seeded dice, and the toy driven by script.
import { features } from '/src/features.js';
import { confine } from '/src/plan.js';

const G = window.__ah;
export const S = features.find(f => f.id === 'shelves');
export const L = G.loose;
const KEY = 'after-hours.shelves';

// Rows of units back to back (a run): by the line across them, in order along it.
export function runs() {
  const by = new Map();
  for (const u of S.units) { const key = (u.alongX ? 'x' : 'z') + Math.round((u.plo + u.phi) * 5); let l = by.get(key); if (!l) by.set(key, l = []); l.push(u); }
  const out = [];
  for (const l of by.values()) { l.sort((a, b) => a.lo - b.lo); let cur = [l[0]]; for (let i = 1; i < l.length; i++) { if (l[i].lo - l[i - 1].hi < 1.5) cur.push(l[i]); else { out.push(cur); cur = [l[i]]; } } out.push(cur); }
  return out.map(r => r.map(u => u.i));
}
export function unit(i) { const u = S.units[i]; return { i, x: u.x, z: u.z, w: u.w, bays: u.bays, fx: u.fx, fz: u.fz, ux: u.ux, uz: u.uz, lo: u.lo, hi: u.hi, fall: u.fall, th: u.th, state: u.state, items: u.items.length, onShelf: u.items.filter(b => b.att).length }; }
export function units() { return S.units.map(u => ({ i: u.i, th: +u.th.toFixed(3), state: u.state, att: u.items.filter(b => b.att).length })); }
export function stock() {
  let att = 0, moving = L.moving.length, floor = 0, held = 0, floating = 0;
  for (const b of L.stock) {
    if (b.att) { att++; continue; } if (!b.rest) continue;
    const foot = b.cy - b.ey; if (foot < b.set.R.y + 0.05) { floor++; continue; }
    const s = S.support(b.x, b.z, foot + 0.12, b); if (Math.abs(s - foot) < 0.06) held++; else floating++;      // (at rest above the floor: on something, or on nothing)
  }
  return { all: L.stock.length, onShelves: att, moving, onFloor: floor, onSomething: held, floating };
}

// The bays of a unit's bottom deck with nothing on them (0 is at its -u end), and where each bay's middle is.
export function emptyBays(i) {
  const u = S.units[i], bw = u.w / u.bays, out = [];
  for (let b = 0; b < u.bays; b++) {
    const lo = -u.w / 2 + b * bw, hi = lo + bw;
    const busy = L.stock.some(s => s.unit === u.id && Math.abs(s.def.y - u.y - 0.15) < 0.02 && (() => { const uu = (s.def.x - u.x) * u.ux + (s.def.z - u.z) * u.uz; return uu > lo && uu < hi; })());
    if (!busy) { const uc = (lo + hi) / 2; out.push({ b, x: u.x + u.ux * uc, z: u.z + u.uz * uc }); }
  }
  return out;
}
// Is the floor clear along a straight line (nothing fixed down a toy would hit)?
export function clear(x0, z0, x1, z1, r = 0.3) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (G.plan.obstacles.some(o => !o.shelf && o.y0 < 0.3 && o.y1 > 0.05 && x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r)) return false; }
  return true;
}
// a fresh night: everything standing, nothing kept
export function fresh() { try { localStorage.removeItem(KEY); } catch {} L.reset(); S.reset(S.k); if (G.carts) G.carts.reset(S.k); }

// ---- the clock, stepped by hand ----
// (The clock never goes back: stepped ahead of the real one, the real one is read that far ahead from then on. A frame with time going
// backwards, dt < 0, is one no frame of the game ever sees, and something in it then never finished that frame.)
let realRaf = null, queue = [], now = 0, off = 0;
const RAF0 = window.requestAnimationFrame.bind(window), ahead = cb => RAF0(t => cb(t + off));
export async function hand(on) {
  if (on && !realRaf) { realRaf = ahead; now = performance.now() + off; window.requestAnimationFrame = cb => { queue.push(cb); return 1; }; for (let i = 0; i < 50 && !queue.length; i++) await new Promise(r => setTimeout(r, 20)); }
  else if (!on && realRaf) { const q = queue; queue = []; off = Math.max(off, now - performance.now()); window.requestAnimationFrame = ahead; realRaf = null; for (const cb of q) ahead(cb); }
}
export function step(ms = 1000 / 30) { now += ms; const q = queue; queue = []; for (const cb of q) cb(now); return G.t; }

// ---- dice ----
const R0 = Math.random;
export function seed(n) { let a = n >>> 0; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function unseed() { Math.random = R0; }

// ---- driving ----
// Put the toy at (x, z) facing yaw, already going v0, and hold the throttle at `th`; jump(f) / trick(f) say when to press.
let plan = null, f = 0;
export function drive(o) { const v = G.vehicle; v.place(o.x, o.z, o.yaw, 0.05); v.vel.set(Math.sin(o.yaw) * (o.v0 || 0), 0, Math.cos(o.yaw) * (o.v0 || 0)); plan = o; f = 0; G.testInput = { throttle: typeof o.th === 'function' ? 0 : o.th ?? 0, steer: 0, jump: false, trick: false }; }
export function tick() {
  if (plan) { const v = G.vehicle, p = v.pos; G.testInput = { throttle: typeof plan.th === 'function' ? plan.th(p, f, v) : plan.th ?? 0, steer: 0, jump: !!(plan.jump && plan.jump(p, f, v)), trick: !!(plan.trick && plan.trick(p, f, v)) }; f++; }
  return step();
}
export function stop() { plan = null; G.testInput = { throttle: 0, steer: 0, jump: false, trick: false }; }
export function release() { plan = null; G.testInput = null; }
export function car() { const v = G.vehicle; return { x: +v.pos.x.toFixed(2), y: +v.pos.y.toFixed(2), z: +v.pos.z.toFixed(2), sp: +Math.hypot(v.vel.x, v.vel.z).toFixed(2), air: v.air }; }
export function words() { return G.words ? G.words.log.slice(-6).map(e => e.text) : []; }

// ---- the toy trapped: one try of a way it used to get stuck (the owner, 2026-12-08: "jump on the shelves... trapped in a wall"),
// set up, then driven to get out (pressed at the wall, then reversing, steering and jumping), watched every frame. In the page, on
// the stepped clock. kind: land (dropped onto a standing unit near a wall), jump (driven and jumped at one), topple (a unit pushed
// over onto it), lean (driven into the wall under a leaning one), landfallen (dropped onto one lying down). Returns what it saw.
export function trapTry(kind, n) {
  const v = G.vehicle, R = G.plan.byId['B1-riceW'], r = v.radius;
  let a = (n * 7919 + 17) >>> 0; const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  fresh(); if (G.words) G.words.clear();
  const k = S.k, W = 0.57, us = S.units.filter(u => u.R === R);
  const near = u => (rnd() < 0.5 ? -1 : 1) * (u.w / 2 - 0.05 - rnd() * 0.45);      // across it, near one end (one end of every unit is at a wall)
  const at = (u, uu, d) => ({ x: u.x + u.ux * uu + u.fx * d, z: u.z + u.uz * uu + u.fz * d });
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const wallX = x => (x < (R.x0 + R.x1) / 2 ? R.x0 : R.x1);
  const settle = s => { for (let i = 0; i < s * 30; i++) step(); };
  let u = us[Math.floor(rnd() * us.length)];
  if (kind === 'topple' || kind === 'landfallen') { const c = us.filter(q => q.fall[0] || q.fall[1]); u = c[Math.floor(rnd() * c.length)]; }
  if (kind === 'lean') { const c = us.filter(q => (q.fall[1] && q.ahead[q.fe > 0 ? 1 : 0]) || (q.fall[0] && q.ahead[q.fe > 0 ? 0 : 1])); u = c[Math.floor(rnd() * c.length)] || u; }
  const s = kind === 'lean' ? (u.fall[1] && u.ahead[u.fe > 0 ? 1 : 0] ? 1 : -1) : u.fall[1] && (!u.fall[0] || rnd() < 0.5) ? 1 : -1;
  plan = null; G.testInput = { throttle: 0, steer: 0, jump: false, trick: false };
  const uu = near(u);
  if (kind === 'land') { const p = at(u, uu, 0.5 * rnd()); v.place(p.x, p.z, rnd() * 6.28); v.pos.y = R.y + 2.25 + 0.3 + rnd() * 0.6; v.air = true; v.vy = 0; v.vel.set((rnd() - 0.5) * 3, 0, (rnd() - 0.5) * 3); }
  else if (kind === 'jump') { const d = rnd() < 0.5 ? -2.6 : 3.1, p = at(u, uu, d), q = at(u, uu, 0.25), y = yawTo(p.x, p.z, q.x, q.z), sp = 4 + rnd() * 3.5; v.place(p.x, p.z, y); v.vel.set(Math.sin(y) * sp, 0, Math.cos(y) * sp); plan = { th: 1, jump: (pp, fr) => fr > 3 && fr < 9, trick: (pp, fr) => fr > 3 && fr < 14 }; f = 0; }
  else if (kind === 'topple' || kind === 'landfallen') {
    const p = at(u, uu, s > 0 ? 0.8 + rnd() * 1.6 : -0.3 - rnd() * 1.6);
    if (kind === 'topple') v.place(p.x, p.z, rnd() * 6.28); else v.place((R.x0 + R.x1) / 2, u.z + 3, 0);
    S._push(k, u, s * W * (1.6 + rnd() * 1.2)); settle(kind === 'topple' ? 2.5 : 3.5);
    if (kind === 'landfallen') { v.place(p.x, p.z, rnd() * 6.28); v.pos.y = R.y + 1.2 + rnd() * 0.8; v.air = true; v.vy = 0; v.vel.set((rnd() - 0.5) * 2, 0, (rnd() - 0.5) * 2); }
  } else if (kind === 'lean') {
    v.place((R.x0 + R.x1) / 2, u.z + 4, 0); S._push(k, u, s * W * (1.3 + rnd() * 0.4)); settle(3);
    const p = at(u, uu, s > 0 ? 1.0 + rnd() * 0.6 : -0.5 - rnd() * 0.6); v.place(p.x, p.z, yawTo(p.x, p.z, wallX(p.x), p.z));
  }
  const obs = () => G.plan.obstacles.filter(o => o.x1 > R.x0 - 0.5 && o.x0 < R.x1 + 0.5 && o.z1 > R.z0 - 0.5 && o.z0 < R.z1 + 0.5 && o.y1 > R.y - 1);
  const inObs = (list, p) => { for (const o of list) if (p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1 && p.y < o.y1 - 0.02 && p.y + 0.24 > o.y0) return true; return false; };
  const camAt = [], wallAt = []; let list = obs(), inside = 0, worstIn = 0, wallF = 0, camF = 0, deepWall = 0;
  const q = { x: 0, y: 0, z: 0 }, res = { kind, n, unit: u.i, state0: u.state, th0: +u.th.toFixed(2) };
  watchWalls();
  for (let fr = 0; fr < 150; fr++) {
    if (fr % 15 === 0) list = obs();
    const p = v.pos;
    if (kind !== 'jump' || fr > 60) {      // pressed into the nearest wall, then trying to get out
      plan = null;
      if (fr < 45 && kind !== 'jump') { let dy = yawTo(p.x, p.z, wallX(p.x), p.z) - v.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.testInput = { throttle: 1, steer: Math.max(-1, Math.min(1, -dy * 2)), jump: false, trick: false }; }
      else { const ph = Math.floor(fr / 20) % 3; G.testInput = { throttle: ph === 1 ? 1 : -1, steer: ph === 2 ? 1 : ph === 0 ? -0.6 : 0, jump: fr % 25 === 0, trick: fr % 25 < 6 }; }
    }
    tick();
    // in a wall: where the walls alone would put it is more than 3 cm from where it is (out of every room and doorway)
    q.x = p.x; q.y = p.y; q.z = p.z; confine(G.plan, q, r, false, null, true); const ow = Math.hypot(q.x - p.x, q.z - p.z);
    if (ow > 0.03) { wallF++; deepWall = Math.max(deepWall, ow); wallAt.push([fr, +ow.toFixed(2), +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), S.ease ? 1 : 0, v.air ? 1 : 0, +q.x.toFixed(2), +q.z.toFixed(2)]); }
    inside = inObs(list, p) ? inside + 1 : 0; worstIn = Math.max(worstIn, inside);
    const c = G.camera.position; q.x = c.x; q.y = c.y; q.z = c.z; confine(G.plan, q, 0.02, true, null, true); { const cd = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z); if (cd > 0.02 && fr >= 10) { camF++; camAt.push([fr, +cd.toFixed(2), +c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2), +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]); } }
  }
  plan = null; G.testInput = { throttle: 0, steer: 0, jump: false, trick: false };
  for (let i = 0; i < 20; i++) step();
  return { ...res, who: whoWall.splice(0), state: u.state, th: +u.th.toFixed(2), wallFrames: wallF, deepWall: +deepWall.toFixed(2), longestInside: +(worstIn / 30).toFixed(2), insideAtEnd: inObs(obs(), v.pos), camFrames: camF, camAt: camAt.slice(0, 4), wallAt: wallAt.slice(0, 4), freed: S.freed || 0, end: car() };
}

// ---- what can be pushed about (src/carts.js) ----
export function bodies() { const c = G.carts; return c ? c.bodies.filter(b => b.keep !== false).map(b => ({ i: b.i, kind: b.kind, type: b.type, M: +b.M.toFixed(1), load: b.load, x: +b.x.toFixed(2), z: +b.z.toFixed(2), yaw: +b.yaw.toFixed(2), hu: +b.hu.toFixed(2), hd: +b.hd.toFixed(2), h: +b.h.toFixed(2), tip: +b.tip.toFixed(2), lying: b.lying, rest: b.rest, y: +(b.y - b.R.y).toFixed(2) })) : []; }
// Set one down somewhere else (for a film or a test), facing yaw, at rest; what rides on it goes with it.
export function putBody(i, x, z, yaw) {
  const c = G.carts, b = c.bodies[i], dx = x - b.x, dz = z - b.z;
  b.x = x; b.z = z; b.yaw = b.psi = yaw ?? b.yaw; b.vx = b.vz = b.w = b.tip = b.tw = 0; b.lying = false; c._fp(b); c._place(b);
  for (const o of c.bodies) if (o.under === b) { o.x += dx; o.z += dz; o.yaw = b.yaw; c._fp(o); c._place(o); }
}
export function kick(i, vx, vz, w = 0) { const c = G.carts, b = c.bodies[i]; c._wake(b); b.vx = vx; b.vz = vz; b.w = w; }
// Is the floor clear for the toy along a line (fixed things, what has fallen, and every body), at its radius? null, or where not.
export function way(x0, z0, x1, z1, r = 0.25, skip = -1) {
  const c = G.carts, n = Math.min(2000, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1)) || 0, R = G.plan.byId['B1-riceW'];
  for (const [x, z] of [[x0, z0], [x1, z1]]) if (x < R.x0 + r || x > R.x1 - r || z < R.z0 + r || z > R.z1 - r) return { x, z, by: 'wall' };
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
    if (G.plan.obstacles.some(o => o.y0 < 0.3 && o.y1 > 0.05 && x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r)) return { x: +x.toFixed(2), z: +z.toFixed(2), by: 'fixed' };
    for (const b of c ? c.bodies : []) { if (b.i === skip || (skip >= 0 && b.under === c.bodies[skip])) continue; const f = b.fp, rx = x - f.x, rz = z - f.z, la = Math.abs(rx * f.ax + rz * f.az), lb = Math.abs(rx * f.az - rz * f.ax); if (la < f.a + r && lb < f.b + r && b.y < b.R.y + 0.3) return { x: +x.toFixed(2), z: +z.toFixed(2), by: b.kind + ' ' + b.i }; }
  }
  return null;
}

// Which way the toy can come at body i square to one of its sides, with `run` metres clear before it: its front first (what stands
// against a wall faces the room), then its sides, then its back. { sx, sz, yaw } where to start, facing it; or null.
export function approach(i, run = 2.2, beyond = 1.2) {
  const b = G.carts.bodies[i], f = b.fp, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  const sides = [[fx, fz, f.a], [fz, -fx, f.b], [-fz, fx, f.b], [-fx, -fz, f.a]];
  for (const room of [beyond, 1.2, 0]) for (const [dx, dz, e] of sides) {      // (with room beyond it for it to go, if any side has; else any)
    const ex = f.x + dx * (e + 0.3), ez = f.z + dz * (e + 0.3), sx = f.x + dx * (e + run), sz = f.z + dz * (e + run);
    if (!way(sx, sz, ex, ez, 0.22) && (!room || !way(f.x - dx * (e + 0.2), f.z - dz * (e + 0.2), f.x - dx * (e + room), f.z - dz * (e + room), 0.15, i))) return { sx, sz, yaw: Math.atan2(-dx, -dz), room };
  }
  return null;
}

// Who puts the toy in a wall: every update that moves it is watched, and the first to leave it more than 3 cm out of every room is named.
const whoWall = []; let watched = false;
function watchWalls() {
  if (watched) return; watched = true;
  const v = G.vehicle, q = { x: 0, y: 0, z: 0 }, out = () => { q.x = v.pos.x; q.y = v.pos.y; q.z = v.pos.z; confine(G.plan, q, v.radius, v.kind === 'drone', null, true); return Math.hypot(q.x - v.pos.x, q.z - v.pos.z); };
  const wrap = (o, name, label) => { const f = o[name]; if (!f) return; o[name] = function (...a) { const was = out(); const r = f.apply(this, a); const now = out(); if (now > 0.03 && was <= 0.03 && whoWall.length < 6) whoWall.push([label, +now.toFixed(2), +v.pos.x.toFixed(2), +v.pos.y.toFixed(2), +v.pos.z.toFixed(2), +G.t.toFixed(2)]); return r; }; };
  for (const f of features) wrap(f, 'update', 'feature ' + f.id);
  for (const v2 of [G.car, G.drone].filter(Boolean)) wrap(v2, 'update', 'vehicle');
  if (G.loose) wrap(G.loose, 'update', 'loose'); if (G.props) wrap(G.props, 'update', 'props');
}
