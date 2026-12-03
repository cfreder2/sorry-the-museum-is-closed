// Playing the exhibits with the keys (or by touch), headless. Shared by the scenario scripts.
import { sleep } from './boot.mjs';
export { sleep };
const down = new Set();
async function key(p, code, on) { if (on === down.has(code)) return; if (on) { down.add(code); await p.keyboard.down(code); } else { down.delete(code); await p.keyboard.up(code); } }
export async function release(p) { for (const c of [...down]) await key(p, c, false); }
export const toy = p => p.evaluate(() => { const v = window.__ah.vehicle; return { x: v.pos.x, y: v.pos.y, z: v.pos.z, yaw: v.yaw, vf: v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw), room: window.__ah.roomId }; });
export const put = (p, room, x, z, yaw = 0) => p.evaluate((room, x, z, yaw) => { const G = window.__ah, r = G.plan.byId[room]; G.testEye = null; G.vehicle.place(x, z, yaw, r.y + 0.05); }, room, x, z, yaw);
// Drive to (x, z) with W, A, D (and S to slow): a little loop that looks where the toy is and presses what a hand would.
let hand = null, letGo = null; export const setTouch = (t, l) => { hand = t; letGo = l; };      // (touch.mjs's thumb, for a run by touch)
export const step = (p, s, x, z, speed, st) => (hand || tick)(p, s, x, z, speed, st);
export const stop = p => (letGo || release)(p);
export async function drive(p, x, z, { tol = 0.22, speed = 1.5, timeout = 25000, until = null } = {}) {
  const t0 = Date.now(), st = {}; let s;
  for (;;) {
    s = await toy(p);
    if (Math.hypot(x - s.x, z - s.z) < tol || (until && await until(s)) || Date.now() - t0 > timeout) break;
    await step(p, s, x, z, speed, st);
    await sleep(30);
  }
  await stop(p);
  if (!hand) { for (let i = 0; i < 40 && s.vf > 0.2; i++) { await key(p, 'KeyS', true); await sleep(20); s = await toy(p); } await release(p); }      // (pulled up: it would roll a metre on)
  return { ...s, arrived: Math.hypot(x - s.x, z - s.z) < tol + 0.05, ms: Date.now() - t0 };
}
// One moment of it: the keys a hand would have down, for the toy where it is (s) and the place wanted. `st` is kept between
// moments: a place too near and too far round to turn into (the toy turns in about 0.4 m) is backed away from, nose swinging
// towards it, for a second at most, and then gone at again.
export async function tick(p, s, x, z, speed, st) {
  const dx = x - s.x, dz = z - s.z, dist = Math.hypot(dx, dz), now = Date.now();
  let d = Math.atan2(dx, dz) - s.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  if (!st.back && dist < 1.3 && Math.abs(d) > 1.0 && now > (st.cool || 0)) { st.back = true; st.since = now; }
  else if (st.back && (Math.abs(d) < 0.35 || dist > 1.9 || now - st.since > 1100)) { st.back = false; st.cool = now + 1300; }
  if (st.back) { await key(p, 'KeyW', false); await key(p, 'KeyS', s.vf > -0.7); await key(p, 'KeyA', d < -0.1); await key(p, 'KeyD', d > 0.1); return; }
  const want = Math.abs(d) > 0.9 ? Math.min(speed, 0.8) : Math.min(speed, 0.3 + dist * 1.5);
  await key(p, 'KeyA', d > 0.1); await key(p, 'KeyD', d < -0.1);
  await key(p, 'KeyW', s.vf < want); await key(p, 'KeyS', s.vf > want + 1.2);
}
// The same by touch: the left thumb on the stick (see touchDrive in the scenario for the game's own pads).
export const ex = (p, id) => p.evaluate(async id => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === id), s = E.def.s; const out = { here: E.here, done: E.done }; for (const k in s) if (typeof s[k] !== 'object') out[k] = typeof s[k] === 'number' ? +s[k].toFixed(3) : s[k]; return out; }, id);
export const at = (p, id, u, v) => p.evaluate(async (id, u, v) => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === id), q = E.at(u, v); return [q.x, q.z]; }, id, u, v);
export const toast = p => p.evaluate(() => { const e = document.getElementById('toast'); return e && e.classList.contains('on') ? e.textContent : ''; });
export const lessons = p => p.evaluate(() => JSON.parse(localStorage.getItem('after-hours.learned') || '[]').map(e => e.id + ': ' + e.title));
// Stand the camera at a place in an exhibit's own measure, looking at another.
export const eye = (p, id, from, to) => p.evaluate(async (id, from, to) => { const G = window.__ah; if (!from) { G.testEye = null; return; } const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === id), a = E.at(from[0], from[1], from[2]), b = E.at(to[0], to[1], to[2]); G.testEye = { at: [a.x, a.y, a.z], look: [b.x, b.y, b.z] }; }, id, from, to);
