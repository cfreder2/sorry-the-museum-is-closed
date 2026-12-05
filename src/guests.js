// The guests aboard: the two visitors the mice freed on Sub-level 9 (src/freeing.js), and twenty-four of the mice who freed
// them, at the spots the cabin keeps for them (src/cabinlayout.js guestSpots). Built in the cabin's frame, so they go where
// the craft goes: the hangar's craft for the launch, the voyage's out to the Moon (src/voyage.js). The young one has a mouse
// in its hand. On the Moon the two step out to their places in the dome among the pictures (src/moon.js domeLayout
// visitors), and the mice aboard join the Moon's own.
//
// Cheap: the visitors are unlit (their own colour), the mice one instanced set (src/moonmice.js: three draws, two for their
// glow), the held mouse one mesh. Nothing here lights anything.
//
//   const g = cabinGuests(cabin, { synth, reduce, toy })     // toy(): { x, y, z, yaw, speed, kind } in the cabin's frame, or null
//   g.tick(dt, camera, moon)                                // every frame; moon: { layout, ground(x, z), parent } once landed
//   g.boxes                                                 // the visitors' footprints, for the cabin's plan (the toy drives round them)
//   g.dispose()

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildPair } from './visitor.js';
import { guestSpots, CABIN } from './cabinlayout.js';
import { MoonMice, mouseFigure, NECK, TAIL_AT } from './moonmice.js';
import { furMaterial } from './mice.js';

// Kept between visits: the visitors are free (their cylinders on Sub-level 9 broken and empty). A new game forgets it.
export const FREED_KEY = 'after-hours.freed';
export function isFreed() { try { return localStorage.getItem(FREED_KEY) === '1'; } catch { return false; } }
export function setFreed(on) { try { if (on) localStorage.setItem(FREED_KEY, '1'); else localStorage.removeItem(FREED_KEY); } catch { /* a private window: it lasts the visit */ } }

const RIM = [0.5, 0.62, 0.86];      // (out of the jar's green: a pale blue round their edges, as the cabin's light)
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion();

/** One of the museum's glowing mice as a single still mesh (the voyage's pilot's make): for one held in a hand. */
export function heldMouse(scale = 1.7) {
  const F = mouseFigure(), m = new THREE.Mesh(mergeGeometries([F.body, F.head.clone().translate(...NECK), F.tail.clone().translate(...TAIL_AT)]), furMaterial());
  m.scale.setScalar(scale); const g = new THREE.Group(); g.name = 'a mouse, held'; g.add(m); return g;
}
/** Where a visitor's right hand holds something, in `parent`'s frame (into out). */
export function palm(fig, parent, out) {
  const h = fig.hands[1], s = fig.spec.h / 1.55;
  h.updateWorldMatrix(true, false); out.set(0, -0.05 * s, 0.03 * s); h.localToWorld(out);
  parent.updateWorldMatrix(true, false); return parent.worldToLocal(out);
}
/** A camera as seen from inside `group` (MoonMice turns its glow to the camera: in a frame that moves and turns, it must be
 * told where the camera is in that frame). */
export function camIn(group, cam, proxy) {
  group.updateWorldMatrix(true, false);
  cam.getWorldPosition(proxy.position); group.worldToLocal(proxy.position);
  group.getWorldQuaternion(_p); cam.getWorldQuaternion(_q); proxy.quaternion.copy(_p.invert().multiply(_q));
  return proxy;
}

export function cabinGuests(parent, { synth = null, reduce = () => false, toy = () => null } = {}) {
  const S = guestSpots(), group = new THREE.Group(); group.name = 'the guests'; parent.add(group);
  const pair = buildPair(S.aliens, group, { rim: RIM });
  const held = heldMouse(); group.add(held);
  // the mice at their spots: each its spot's height (the helm's top, its ledge, the floor)
  const ground = (x, z) => { let y = 0, bd = 0.3; for (const s of S.mice) { const d = Math.hypot(x - s.x, z - s.z); if (d < bd) { bd = d; y = s.y; } } return y; };
  // where a mouse may go aside to: the well's floor clear of its wall and the helm, or the passage (MoonMice keepIn)
  const H = CABIN.HELM, wellR = CABIN.PIT - 0.18, slot = 0.125;
  const keepIn = p => {
    const r = Math.hypot(p.x, p.z), a = Math.atan2(p.x, p.z);
    if (Math.abs(angD(a, CABIN.DOOR_T)) < slot && r < 7.1) return;
    let k = r > wellR ? wellR / r : 1;
    if (Math.abs(angD(a, H.a)) < H.half + 0.06 && r * k > H.r0 - 0.14) k = (H.r0 - 0.14) / r;
    p.x *= k; p.z *= k;
  };
  const mice = new MoonMice({ max: S.mice.length, ground, synth, reduce, keepIn });
  group.add(mice.group);
  mice.halo.material.opacity = 0.15; mice.pool.material.color.multiplyScalar(0.5);      // a small lit cabin: their glow kept low
  S.mice.forEach(s => {
    const m = mice.add('work'); if (!m) return;
    mice.work(m, [{ x: s.x, z: s.z, wait: 6 + Math.random() * 10, face: { x: s.x + Math.sin(s.yaw) * 3, z: s.z + Math.cos(s.yaw) * 3 }, up: s.y > 0.1 ? 0.2 : 0.45 }]);
    m.yaw = s.yaw; m.startleCd = 1e9;      // (no dashing off: there is nowhere aboard to dash to)
    m.perch = s.y > 0.1;      // (on the helm: out of the toy's way already, and nowhere to step aside to)
    m.waved = m.i < 4 ? -16 + m.i * 4 : 1e12;      // (four of them wave at the toy now and then; two dozen waving was a chorus of squeaks)
  });
  const proxy = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() };
  const far = { x: 1e5, y: 0, z: 1e5, yaw: 0, speed: 0, kind: 'none', still: 99, at() { return this; } };
  const T = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, kind: 'car', still: 0, at(d) { return { x: this.x - Math.sin(this.yaw) * d, z: this.z - Math.cos(this.yaw) * d }; } };
  let t = Math.random() * 10, landed = false;
  const boxes = S.aliens.map(a => ({ x0: a.x - 0.4, x1: a.x + 0.4, z0: a.z - 0.4, z1: a.z + 0.4, y0: -0.1, y1: 1.6, guest: true }));
  return {
    group, pair, mice, held, boxes,
    tick(dt, cam, moon = null) {
      t += dt;
      const calm = !!reduce();
      // landed: the two out to their places in the dome, looking at the pictures; the mice aboard gone to join the Moon's
      if (moon && moon.layout && moon.layout.visitors && !landed) {
        landed = true; mice.group.visible = false;
        moon.layout.visitors.forEach((sp, i) => { const f = pair[i]; if (!f) return; moon.parent.add(f.g); f.g.position.set(sp.x, moon.ground(sp.x, sp.z), sp.z); f.g.rotation.set(0, sp.face, 0); });
        moon.parent.add(held);
      }
      if (!landed) {
        const p = toy && toy();
        let q = far;
        if (p) { T.still = p.speed < 0.2 ? T.still + dt : 0; Object.assign(T, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, speed: p.speed, kind: p.kind }); q = T; }
        const e = cam ? camIn(mice.group, cam, proxy) : proxy, c = e.position;
        for (const m of mice.list) m.hidden = !!cam && Math.hypot(m.x - c.x, m.z - c.z) < 1.0 && Math.abs(m.y - c.y) < 1.8;      // (none right under the lens: a chase camera low behind the toy sat in the crowd)
        mice.update(dt, q, e);
      }
      // the visitors: awake, at ease, looking round the cabin (or the pictures), now and then at the toy going by; the young
      // one with its mouse in its hand, looking down at it
      const p = !landed && toy && toy();
      pair.forEach((f, i) => {
        let ly = Math.sin(t * 0.23 + i * 2) * 0.45, lp = 0.05 + Math.sin(t * 0.31 + i) * 0.08;
        if (p && Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 2.6) { ly = angD(Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z), f.g.rotation.y); lp = 0.45; }
        if (f.id === 'young' && Math.sin(t * 0.4) > 0.3) { ly = 0.15; lp = 0.6; }
        f.live(calm ? t * 0.5 : t, { wake: 1, think: 0.15 + 0.1 * Math.sin(t * 0.5 + i), reach: f.id === 'young' ? 0.42 : 0, lookYaw: Math.max(-1, Math.min(1, ly)), lookPitch: lp, calm }, dt);
      });
      const y = pair.find(f => f.id === 'young');
      if (y) { palm(y, held.parent, held.position); held.rotation.set(0, y.g.rotation.y + Math.PI, 0); }
    },
    dispose() { group.parent && group.parent.remove(group); for (const f of pair) { f.g.parent && f.g.parent.remove(f.g); f.dispose(); } held.parent && held.parent.remove(held); mice.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); },
  };
}
