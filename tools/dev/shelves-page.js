// In the page, for tools/dev/shelves.mjs: the shelving's feature and its units, a clock that is stepped by hand (so a film is
// 30 frames to the second of game time however long each frame takes to shoot), seeded dice, and the toy driven by script.
import { features } from '/src/features.js';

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
export function fresh() { try { localStorage.removeItem(KEY); } catch {} L.reset(); S.reset(S.k); }

// ---- the clock, stepped by hand ----
let realRaf = null, queue = [], now = 0;
export async function hand(on) {
  if (on && !realRaf) { realRaf = window.requestAnimationFrame; now = performance.now(); window.requestAnimationFrame = cb => { queue.push(cb); return 1; }; for (let i = 0; i < 50 && !queue.length; i++) await new Promise(r => setTimeout(r, 20)); }
  else if (!on && realRaf) { const q = queue, rr = realRaf; queue = []; window.requestAnimationFrame = rr; realRaf = null; for (const cb of q) rr(cb); }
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
