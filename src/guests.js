// The guests aboard: the two visitors the mice freed on Sub-level 9 (src/freeing.js), and twenty-four of the mice who freed
// them, at the spots the cabin keeps for them (src/cabinlayout.js guestSpots). Built in the cabin's frame, so they go where
// the craft goes: the hangar's craft for the launch, the voyage's out to the Moon (src/voyage.js). The young one has a mouse
// in its hand. On the Moon the two step out to their places in the dome among the pictures (src/moon.js domeLayout
// visitors), and the mice aboard join the Moon's own. There they go round the pictures, wake them, come to you, talk and
// paint you gifts (src/moonvisit.js, given the voyage: tick's moon.voyage). Since 2026-12-09 their children are waiting there:
// given moon.arrive (the ramp coming down), the two walk down it, meet them and go in together (src/moonfamily.js); the
// voyage holds its camera on the greeting (g.greeting). Then the four browse the pictures.
//
// Cheap: the visitors are unlit (their own colour), the mice one instanced set (src/moonmice.js: three draws, two for their
// glow), the held mouse one more such set of one (and a berry, a bead, while it is fed). Nothing here lights anything.
//
//   const g = cabinGuests(cabin, { synth, reduce, toy })     // toy(): { x, y, z, yaw, speed, kind } in the cabin's frame, or null
//   g.tick(dt, camera, moon)                                // every frame; moon: { layout, ground(x, z), parent } once landed
//   heldMouse(scale, { synth, reduce }) -> a Group with tick(dt, fig, { calm, solo }) (the mouse alive on the palm; above)
//   g.boxes                                                 // the visitors' footprints, for the cabin's plan (the toy drives round them)
//   g.dispose()

import * as THREE from 'three';
import { buildPair } from './visitor.js';
import { guestSpots, CABIN } from './cabinlayout.js';
import { MoonMice, MOUSE_SCALE } from './moonmice.js';
import { moonVisit, forgetGifts } from './moonvisit.js';
import { buildKids, arrival, besideParents } from './moonfamily.js';      // (their children, on the Moon, and the coming home)

// Kept between visits: the visitors are free (their cylinders on Sub-level 9 broken and empty). A new game forgets it.
export const FREED_KEY = 'after-hours.freed';
export function isFreed() { try { return localStorage.getItem(FREED_KEY) === '1'; } catch { return false; } }
export function setFreed(on) { try { if (on) localStorage.setItem(FREED_KEY, '1'); else localStorage.removeItem(FREED_KEY); } catch { /* a private window: it lasts the visit */ } if (!on) forgetGifts(); }      // (a new game: src/freeing.js fresh. The gifts they painted you on the Moon go with it)

const RIM = [0.5, 0.62, 0.86];      // (out of the jar's green: a pale blue round their edges, as the cabin's light)
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion();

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

// ---- the held mouse: one of the Moon's mice (src/moonmice.js, its rig and fur: three draws) in a holder of its own, kept on
// the young one's right palm and alive there. It shifts about, sits up, sniffs, grooms its face, turns round, its tail
// curled over the fingers; now and then it runs up the arm to the shoulder, sits there a while and runs back down. The
// young one feeds it a berry from its apron pocket (a bead of light, no lamp: it takes it in its paws and nibbles) and
// strokes it with one finger. tick() puts it on the palm (call it after the figure's live()) and returns what the young
// one should do next frame: { reach, tend, tendAt, tendMode, look, smile, love, busy } (see cabinGuests).
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _hq = new THREE.Quaternion(), _fq = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const CAM0 = { position: new THREE.Vector3(0, 1, 5), quaternion: new THREE.Quaternion() };

export function heldMouse(scale = 1.7, { synth = null, reduce = () => false } = {}) {
  const g = new THREE.Group(); g.name = 'a mouse, held';
  const mm = new MoonMice({ max: 1, ground: () => 0, synth, reduce });
  mm.halo.visible = false; mm.pool.visible = false;      // (in a hand: no glow on the floor under it)
  const K = scale / MOUSE_SCALE, holder = mm.group; holder.name = 'the held mouse'; holder.scale.setScalar(K); g.add(holder);
  const m = mm.add('held'); m.hidden = false; m.yaw = Math.PI; m.sniff = 0.4; m.lift = -0.4;      // (yaw PI: facing out, the way the young one faces)
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.55, 0.85), toneMapped: false, fog: false }));
  berry.name = 'a berry'; berry.visible = false; g.add(berry);
  const R = Math.random;
  const L = { mode: 'palm', act: null, gap: 0.6, seq: null, dist: 0, len: 1, wait: 0, hx: 0, hz: 0, tx: 0, tz: 0, ty: Math.PI, pts: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()), seg: [], v: 0,
    next: { stroke: 6 + R() * 6, feed: 12 + R() * 8, climb: 24 + R() * 12 }, quiet: 0 };
  const W = { reach: 0.42, tend: 0, tendAt: new THREE.Vector3(), tendMode: 'pinch', look: null, lookAt: new THREE.Vector3(), smile: 0, love: null, busy: false };
  const local = (v, out) => holder.worldToLocal(out.copy(v));
  const world = (x, y, z, out) => holder.localToWorld(out.set(x, y, z));
  // the way up the arm, in the world: the palm, the wrist, the two elbows, the shoulder, a seat on top of it. Each point lifted
  // off the bone onto the top of the sleeve (the arm's own up, square to the bone)
  function armPath(fig, s) {
    const P = L.pts, h = fig.hands[1], e2 = h.parent, e1 = e2.parent, sh = e1.parent;
    g.getWorldPosition(P[0]); h.getWorldPosition(P[1]); e2.getWorldPosition(P[2]); e1.getWorldPosition(P[3]); sh.getWorldPosition(P[4]);
    fig.g.getWorldQuaternion(_fq); _c.set(1, 0, 0).applyQuaternion(_fq);      // (the figure's right)
    const r = [0, 0.02, 0.028, 0.036, 0.04];
    for (let i = 1; i <= 4; i++) {
      _d.subVectors(P[i === 4 ? 4 : i + 1], P[i === 4 ? 3 : i]).normalize();
      _a.copy(UP).addScaledVector(_d, -UP.dot(_d)); if (_a.lengthSq() < 0.04) _a.copy(_c); _a.normalize();
      P[i].addScaledVector(_a, r[i] * s);
    }
    P[5].copy(P[4]).addScaledVector(UP, 0.03 * s).addScaledVector(_c, 0.025 * s);
    let len = 0; L.seg.length = 0; for (let i = 0; i < 5; i++) { const d = P[i].distanceTo(P[i + 1]); L.seg.push(d); len += d; }
    L.len = len; return len;
  }
  function along(d, out, dir) {
    let i = 0; while (i < 4 && d > L.seg[i]) { d -= L.seg[i]; i++; }
    const u = Math.max(0, Math.min(1, d / Math.max(1e-6, L.seg[i]))), P = L.pts;
    out.lerpVectors(P[i], P[i + 1], u); dir.subVectors(P[i + 1], P[i]).normalize(); return out;
  }
  // the mouse's own little life on the palm: one thing, then another
  const ACTS = [['shift', 3], ['sit', 2], ['sniff', 3], ['groom', 2], ['turn', 1.4], ['look', 2]];
  function nextAct(calm) {
    let r = R() * ACTS.reduce((q, a) => q + a[1], 0), k = ACTS[0][0]; for (const [n, q] of ACTS) { if ((r -= q) <= 0) { k = n; break; } }
    const a = { k, t: 0, d: { shift: 1.2, sit: 2 + R() * 2, sniff: 1.2 + R() * 1.4, groom: 1.6 + R() * 1.6, turn: 1.1, look: 1.5 + R() * 1.5 }[k] * (calm ? 1.5 : 1), look: (R() - 0.5) * 1.6 };
    if (k === 'shift') { const ang = R() * TAU, rr = 0.014 / K; L.tx = Math.sin(ang) * rr; L.tz = Math.cos(ang) * rr; L.ty = Math.PI + (R() - 0.5) * 1.6; }
    // turning round: to face out again, or to one side, or (less often) in, to the one holding it
    if (k === 'turn') { const opts = [Math.PI, Math.PI - 1.4, Math.PI + 1.4, Math.PI - 0.6, Math.PI + 0.6, 0.3].filter(a => Math.abs(Math.atan2(Math.sin(a - L.ty), Math.cos(a - L.ty))) > 1.1); L.ty = opts[Math.floor(R() * opts.length)]; }
    return a;
  }
  const ease = (dt, k) => Math.min(1, dt * k);
  g.tick = (dt, fig, o = {}) => {
    dt = Math.min(0.1, Math.max(0, dt || 0));
    const calm = !!o.calm || reduce(), s = fig.spec.h / 1.55, sp = calm ? 0.6 : 1;
    mm.t += dt; const T = mm.t;
    W.look = null; W.smile = 0; W.love = null; W.tend = 0; W.busy = false; W.reach = 0.42;
    // on the palm, turned to face the one holding it
    const par = g.parent; if (!par) return W;
    palm(fig, par, g.position);
    fig.g.getWorldQuaternion(_fq); par.getWorldQuaternion(_hq); _hq.invert().multiply(_fq); _a.set(0, 0, 1).applyQuaternion(_hq);
    g.rotation.set(0, Math.atan2(_a.x, _a.z) + Math.PI, 0);
    g.updateWorldMatrix(true, true);
    holder.getWorldQuaternion(_hq).invert();
    // what it does: the young one's doing first (a berry, a stroke), then its own (up the arm, or a little thing on the palm)
    let sit = 0, fore = 0, rub = 0, up = 0, look = 0, tilt = 0, sn = 0.3, bob = 0, earB = 0, curl = 0.7 * Math.sin(T * 0.5 + m.ph) + (m.ph > 3 ? 1.1 : -1.1), lift = -0.4, v = 0, pitch = 0, yawTo = null, lookW = null;
    for (const k in L.next) L.next[k] -= dt;
    if (L.mode === 'palm' && !L.seq && !o.solo && (L.quiet -= dt) <= 0) {
      if (L.next.feed <= 0) { L.seq = { k: 'feed', t: 0 }; L.next.feed = 30 + R() * 16; }
      else if (L.next.stroke <= 0) { L.seq = { k: 'stroke', t: 0 }; L.next.stroke = 14 + R() * 10; }
      else if (L.next.climb <= 0 && !o.noClimb) { L.mode = 'up'; L.dist = 0; L.v = 0; L.wait = 0; L.next.climb = 28 + R() * 16; armPath(fig, s); mm.squeak(1, 0.009); }
      if (L.seq || L.mode !== 'palm') L.act = null;
    }
    if (L.seq) {
      const q = L.seq; q.t += dt * sp; W.busy = true;
      // where its paws are, and its back: in the world
      const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw);
      if (q.k === 'feed') {
        const t = q.t, pocket = fig.pocket ? fig.pocket(_b) : null;
        world(m.x + fx * 0.05, m.y + 0.22, m.z + fz * 0.05, _c);      // (where the berry is offered: just over its paws as it sits up)
        if (!pocket || t > 9) { L.seq = null; berry.visible = false; L.quiet = 4; }
        else {
          W.tendMode = t < 1.6 ? 'pocket' : t < 3.6 ? 'pinch' : 'offer';
          if (t < 1.1) { W.tend = sm(0, 1.1, t); W.tendAt.copy(pocket); }
          else if (t < 1.6) { W.tend = 1; W.tendAt.copy(pocket).y -= 0.03 * s * Math.sin(Math.PI * (t - 1.1) / 0.5); }
          else if (t < 2.9) { W.tend = 1; W.tendAt.lerpVectors(pocket, _c, sm(1.6, 2.9, t)); }
          else if (t < 3.6) { W.tend = 1; W.tendAt.copy(_c); }
          else { W.tend = 1 - sm(3.6, 4.5, t); W.tendAt.copy(_c).y += 0.06 * s * sm(3.6, 4.5, t); }
          // the berry: from the pocket on a fingertip, into its paws, nibbled away
          if (t > 1.45 && t < 3.5) { berry.visible = true; fig.tip(0, _a); g.worldToLocal(_a); berry.position.copy(_a); berry.scale.setScalar(1); }
          else if (t >= 3.5 && t < 7.4) { berry.visible = true; mm.paw(m, _a); _a.y += 0.004 / K; holder.localToWorld(_a); g.worldToLocal(_a); berry.position.copy(_a); berry.scale.setScalar(1 - 0.75 * sm(3.8, 7.3, t)); }
          else berry.visible = false;
          if (t > 3.5 && !q.got) { q.got = true; mm.squeak(2, 0.011); }
          // the mouse: it notices, sits up and reaches for it, takes it, and nibbles, head bobbing; then washes its face
          if (t < 2.9) { sit = sm(1.2, 2.4, t) * 0.9; sn = 1; up = 0.3 + 0.3 * sm(1.6, 2.9, t); fore = -0.5 * sit; lookW = fig.tip(0, _d); }
          else if (t < 3.6) { sit = 1; fore = -1.05 - 0.1 * Math.sin(T * 10); sn = 1; up = 0.6; lookW = _c; }
          else if (t < 7.4) { sit = 1; fore = -1.32; rub = 0.1 * Math.sin(T * 9 * sp); up = -0.28; bob = 0.11 * Math.abs(Math.sin(T * 13 * sp)); sn = 1; tilt = 0.08 * Math.sin(T * 2.3); }
          else { sit = 1; fore = -1.55; rub = 0.28 * Math.sin(T * 15 * sp + m.ph); up = -0.55; tilt = 0.14 * Math.sin(T * 7.5 * sp); }
          // the young one: eyes on it all the while, a smile once it has it, its colour going over (the crest flushing)
          W.look = t < 1.2 ? null : t < 1.6 ? W.lookAt.copy(pocket) : g.getWorldPosition(W.lookAt); W.smile = 0.25 + 0.6 * sm(3.4, 4.2, t); W.love = 0.25 + 0.65 * sm(3.4, 4.4, t) * sm(8.6, 7.4, t);
        }
      } else if (q.k === 'stroke') {
        const t = q.t, n = 3, t0 = 0.7, per = 0.75, k = Math.max(0, Math.min(n, (t - t0) / per)), u = k % 1, going = u < 0.65, ph = going ? u / 0.65 : 1 - (u - 0.65) / 0.35;
        const a = 0.05 - 0.13 * ph, hgt = 0.135 + (going ? 0 : 0.035 * Math.sin(Math.PI * (u - 0.65) / 0.35));
        world(m.x + fx * a, m.y + hgt, m.z + fz * a, W.tendAt); W.tendMode = 'stroke';
        W.tend = sm(0, 0.7, t) * (1 - sm(t0 + n * per, t0 + n * per + 0.6, t));
        if (t > t0 + n * per + 0.7) { L.seq = null; L.quiet = 3; }
        // it settles into it: low, ears back, eyes half shut (the nose still), tail curled round
        sit = 0.15; earB = -0.45 * W.tend; sn = 0.1; up = -0.1; curl = 1.4 * (m.ph > 3 ? 1 : -1);
        W.look = g.getWorldPosition(W.lookAt); W.smile = 0.6 * W.tend; W.love = 0.6 * W.tend;
      }
    } else berry.visible = false;
    // up the arm, a sit on the shoulder, and down again
    if (L.mode !== 'palm') {
      W.busy = true; armPath(fig, s);
      if (L.mode === 'shoulder') {
        L.dist = L.len; L.wait -= dt;
        along(L.len, _a, _b); local(_a, _c); m.x = _c.x; m.y = _c.y; m.z = _c.z;
        _d.set(0, 0, 1).applyQuaternion(_fq).applyQuaternion(_hq); yawTo = Math.atan2(_d.x, _d.z);      // (facing the way the young one does)
        const ph = (L.sw - L.wait) / L.sw;
        if (ph < 0.25) { sit = 0.95; fore = -0.55; up = 0.2; lookW = fig.brow.getWorldPosition(_d); }
        else if (ph < 0.6) { sit = 1; fore = -1.55; rub = 0.28 * Math.sin(T * 15 * sp + m.ph); up = -0.55; tilt = 0.14 * Math.sin(T * 7.5 * sp); }
        else { sit = 0.8; sn = 1; up = 0.35; look = Math.sin(T * 0.9) * 0.8; }
        lift = -1.1; curl = 1.2 * Math.sin(T * 0.6);
        W.reach = 0.12; W.look = ph < 0.35 || ph > 0.8 ? W.lookAt.copy(_a) : null; W.smile = 0.45;
        if (L.wait <= 0) { L.mode = 'down'; L.v = 0; }
      } else {
        const upw = L.mode === 'up', top = calm ? 0.16 : 0.32;
        if (L.wait > 0) { L.wait -= dt; L.v = 0; sn = 1; }
        else { L.v += (top - L.v) * ease(dt, 6); if (R() < dt * 0.5) L.wait = 0.2 + R() * 0.3; }      // (in scurries, a pause to sniff)
        L.dist += (upw ? 1 : -1) * L.v * dt; L.dist = Math.max(0, Math.min(L.len, L.dist));
        along(L.dist, _a, _b); if (!upw) _b.negate();
        local(_a, _c); m.x = _c.x; m.y = _c.y; m.z = _c.z;
        _d.copy(_b).applyQuaternion(_hq);
        if (Math.hypot(_d.x, _d.z) > 0.2) yawTo = Math.atan2(_d.x, _d.z);
        pitch = -Math.asin(Math.max(-1, Math.min(1, _d.y)));
        v = L.v / K; lift = -0.9; curl = 0.3 * Math.sin(m.gp * 0.5);
        W.reach = upw ? 0.42 : 0.12 + 0.3 * sm(0.5, 0, L.dist / L.len); W.look = W.lookAt.copy(_a); W.smile = 0.3;
        if (upw && L.dist >= L.len - 1e-4) { L.mode = 'shoulder'; L.sw = L.wait = (4 + R() * 3) * (calm ? 1.4 : 1); mm.squeak(2, 0.009); }
        if (!upw && L.dist <= 1e-4) { L.mode = 'palm'; L.hx = L.hz = L.tx = L.tz = 0; L.ty = m.yaw; L.quiet = 3; L.act = null; L.gap = 0.5; }
      }
    }
    // on the palm, its own little doings
    if (L.mode === 'palm') {
      if (!L.seq) {
        if (L.act) { L.act.t += dt; if (L.act.t >= L.act.d) { L.act = null; L.gap = (0.3 + R() * 1.2) * (calm ? 2 : 1); } }
        else if ((L.gap -= dt) <= 0) L.act = nextAct(calm);
        const A = L.act ? L.act.k : null;
        if (A === 'sit') { sit = 0.95; fore = -0.55; up = 0.25; look = L.act.look * 0.6; }
        else if (A === 'sniff') { sn = 1; up = 0.35; look = L.act.look; }
        else if (A === 'groom') { sit = 1; fore = -1.55; rub = 0.28 * Math.sin(T * 15 * sp + m.ph); up = -0.55; tilt = 0.14 * Math.sin(T * 7.5 * sp); }
        else if (A === 'look') { sit = 0.6; up = 0.55; lookW = fig.brow.getWorldPosition(_d); }
        else if (A === 'turn' || A === 'shift') sn = 0.7;
      }
      // the little steps about the palm and round
      const dx = L.tx - L.hx, dz = L.tz - L.hz, d = Math.hypot(dx, dz), st = Math.min(d, 0.05 * dt / K);
      if (d > 1e-5) { L.hx += dx / d * st; L.hz += dz / d * st; }
      m.x = L.hx + Math.sin(m.yaw) * 0.03 * m.sit; m.y = 0; m.z = L.hz + Math.cos(m.yaw) * 0.03 * m.sit; yawTo = L.ty;      // (sitting up, it rocks back onto its hind feet: kept over the middle of the palm)
      v = d > 1e-4 ? 0.05 / K : 0;
    }
    // the body: turned (stepping round on the spot), pitched up a slope, up on its haunches, the gait
    const y0 = m.yaw; if (yawTo != null) m.yaw += Math.atan2(Math.sin(yawTo - m.yaw), Math.cos(yawTo - m.yaw)) * ease(dt, L.mode === 'palm' ? 3 : 9);
    const turning = Math.abs(Math.atan2(Math.sin(m.yaw - y0), Math.cos(m.yaw - y0))) / Math.max(dt, 1e-4);
    const stepTurn = Math.min(1, turning / 2.5), f = v > 0.02 ? Math.min(v / 0.084, 3.5 + 2.2 * v, 11.5) : stepTurn * 6;
    m.gp = (m.gp + f * TAU * dt * sp) % (TAU * 64);
    m.amp += ((v > 0.02 ? Math.min(1, v / 0.35) : stepTurn * 0.55) - m.amp) * ease(dt, 12);
    m.bound += ((v > 0.35 ? Math.min(1, (v - 0.35) / 0.65) : 0) - m.bound) * ease(dt, 8);
    if (v > 0.02 || stepTurn > 0.1) { sit = 0; fore = 0; }
    m.sit += (sit - m.sit) * ease(dt, sit > m.sit ? 6 : 8); m.fore += (fore - m.fore) * ease(dt, 10); m.rub = rub; m.wave = 0; m.scratch = 0;
    m.climb = (m.climb || 0) + (pitch - (m.climb || 0)) * ease(dt, 10);
    const B = m.bound * m.amp, Wk = (1 - m.bound) * m.amp;
    m.pitch = m.climb - 0.85 * m.sit + B * 0.11 * Math.cos(m.gp) + (L.seq && L.seq.k === 'stroke' ? 0.05 : 0);
    m.roll += (Wk * 0.07 * Math.sin(m.gp) - m.roll) * ease(dt, 10);
    m.bounce = B * 0.02 * Math.max(0, Math.sin(m.gp)) + Wk * 0.0035 * Math.abs(Math.sin(m.gp)); m.stretch = B * 0.07 * Math.sin(m.gp + 0.8);
    m.moving = v > 0.02;
    // the head: where it looks (at a point, or off to one side), how far up; the nose and the ears; the tail over the fingers
    if (lookW) { local(lookW, _c); look = Math.atan2(Math.sin(Math.atan2(_c.x - m.x, _c.z - m.z) - m.yaw), Math.cos(Math.atan2(_c.x - m.x, _c.z - m.z) - m.yaw)); up = Math.max(up, Math.min(0.9, Math.atan2(_c.y - m.y - 0.1, Math.max(0.05, Math.hypot(_c.x - m.x, _c.z - m.z))))); }
    m.look += (Math.max(-1.1, Math.min(1.1, look)) - m.look) * ease(dt, 6); m.up += (up - m.up) * ease(dt, 5); m.tilt += (tilt - m.tilt) * ease(dt, 6);
    m.sniff += (sn - m.sniff) * ease(dt, 6);
    m.nose = m.sniff * 0.0016 * Math.sin(T * (calm ? 12 : 30) + m.ph);
    m.bob = bob + m.sniff * 0.07 * Math.max(0, Math.sin(T * (calm ? 4 : 9) + m.ph * 1.7));
    for (let k = 0; k < 2; k++) { if (m.flick[k] > 0) m.flick[k] -= dt; else if (R() < dt * (calm ? 0.06 : 0.3)) m.flick[k] = 0.22; }
    const fl = k => m.flick[k] > 0 ? -0.75 * Math.sin(Math.PI * m.flick[k] / 0.22) : 0;
    m.earL += (0.1 + earB + fl(0) - m.earL) * ease(dt, 18); m.earR += (0.1 + earB + fl(1) - m.earR) * ease(dt, 18);
    m.curl += (curl - m.curl) * ease(dt, 3); m.lift += (lift - m.lift) * ease(dt, 4);
    mm._draw(CAM0);
    return W;
  };
  g.dispose = () => { holder.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); berry.geometry.dispose(); berry.material.dispose(); };
  g.mice = mm; g.mouse = m; g.berry = berry; g.life = L;
  mm._draw(CAM0);
  return g;
}

export function cabinGuests(parent, { synth = null, reduce = () => false, toy = () => null } = {}) {
  const S = guestSpots(), group = new THREE.Group(); group.name = 'the guests'; parent.add(group);
  const pair = buildPair(S.aliens, group, { rim: RIM });
  const held = heldMouse(1.7, { synth, reduce }); group.add(held);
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
  let t = Math.random() * 10, landed = false, want = null, reachNow = 0.42, spots = S.aliens, mv = null, kids = [], fam = null;
  // a point to look at (in the world) as the head's turn and nod, for a figure
  const lookTo = (f, p, st) => { _v.copy(p); f.g.updateWorldMatrix(true, false); f.g.worldToLocal(_v); st.lookYaw = Math.max(-1.4, Math.min(1.4, Math.atan2(_v.x, _v.z))); st.lookPitch = Math.max(-0.6, Math.min(0.8, Math.atan2(f.spec.h * 0.9 - _v.y, Math.max(0.2, Math.hypot(_v.x, _v.z))))); };
  const boxes = S.aliens.map(a => ({ x0: a.x - 0.4, x1: a.x + 0.4, z0: a.z - 0.4, z1: a.z + 0.4, y0: -0.1, y1: 1.6, guest: true }));
  return {
    group, pair, mice, held, boxes, get moon() { return mv || null; }, get kids() { return kids; },
    /** the coming home, while the voyage should hold its camera on it (the greeting at the ramp's foot): { hold, shot, skip } */
    get greeting() { return fam && !fam.walking ? fam : null; },
    get family() { return fam; },
    tick(dt, cam, moon = null) {
      t += dt;
      const calm = !!reduce();
      // landed: the two out to their places in the dome, looking at the pictures; the mice aboard gone to join the Moon's
      if (moon && moon.layout && moon.layout.visitors && !landed) {
        landed = true; mice.group.visible = false;
        spots = moon.layout.visitors;
        for (const f of pair) moon.parent.add(f.g);
        try { kids = buildKids(moon.parent); } catch (e) { console.error('guests: the children', e); kids = []; }
        const V = moon.voyage;
        if (moon.arrive && V && V.P && V.P.ramp && kids.length === 2) { try { fam = arrival({ pair, kids, P: V.P, ground: moon.ground, spots, voyage: V, reduce }); } catch (e) { console.error('guests: the coming home', e); fam = null; } }
        if (!fam) {
          moon.layout.visitors.forEach((sp, i) => { const f = pair[i]; if (!f) return; f.g.position.set(sp.x, moon.ground(sp.x, sp.z), sp.z); f.g.rotation.set(0, sp.face, 0); });
          if (kids.length === 2) besideParents(pair, kids, moon.ground);
        }
        moon.parent.add(held);
      }
      // the coming home: down the ramp, the children, in together; then the visit
      if (fam) { fam.tick(dt, moon ? moon.rampT : Infinity); if (fam.done) fam = null; }
      // on the Moon, given the voyage: round the pictures, to you, painting (src/moonvisit.js)
      if (landed && !fam && !mv && moon && moon.voyage && moon.voyage.moonW && moon.voyage.phase !== 'ramp') { try { mv = moonVisit({ pair, held, parent: moon.parent, voyage: moon.voyage, reduce, kids }); } catch (e) { console.error('guests: on the Moon', e); mv = false; } }
      if (!landed) {
        const p = toy && toy();
        let q = far;
        if (p) { T.still = p.speed < 0.2 ? T.still + dt : 0; Object.assign(T, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, speed: p.speed, kind: p.kind }); q = T; }
        const e = cam ? camIn(mice.group, cam, proxy) : proxy, c = e.position;
        for (const m of mice.list) m.hidden = !!cam && Math.hypot(m.x - c.x, m.z - c.z) < 1.0 && Math.abs(m.y - c.y) < 1.8;      // (none right under the lens: a chase camera low behind the toy sat in the crowd)
        mice.update(dt, q, e);
      }
      // the visitors: awake, at ease, looking round the cabin (or the pictures), now and then at the toy going by; each
      // drifting about its spot and finding things to do (src/visitor.js st.idle); the young one with its mouse, looking
      // at it, feeding it, stroking it (what the mouse's life asked for last frame: heldMouse tick)
      const p = !landed && toy && toy();
      pair.forEach((f, i) => {
        let ly = Math.sin(t * 0.23 + i * 2) * 0.45, lp = 0.05 + Math.sin(t * 0.31 + i) * 0.08;
        const young = f.id === 'young', sp = spots[i];
        const st = { wake: 1, think: 0.15 + 0.1 * Math.sin(t * 0.5 + i), reach: 0, calm, idle: true, roam: landed ? Math.max(0.3, ((sp && sp.r) || 0.9) - 0.1) : 0.25 };
        if (young) {
          const w = want || { reach: 0.42, tend: 0, look: null, busy: false };
          reachNow += (w.reach - reachNow) * Math.min(1, dt * 2.5); st.reach = reachNow;
          if (w.tend > 0) { st.tend = w.tend; st.tendAt = w.tendAt; st.tendMode = w.tendMode; }
          if (w.smile) st.smile = w.smile;
          if (w.love != null) st.love = w.love;
          st.busy = w.busy; st.idle = !w.busy;
          const at = w.look || (Math.sin(t * 0.4) > 0.45 ? held.getWorldPosition(_v) : null);
          if (at) { _v.copy(at); f.g.worldToLocal(_v); ly = Math.atan2(_v.x, _v.z); lp = Math.atan2(f.spec.h * 0.9 - _v.y, Math.max(0.12, Math.hypot(_v.x, _v.z))); }
        }
        if (p && Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 2.6 && !(young && want && want.busy)) { ly = angD(Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z), f.g.rotation.y); lp = 0.45; }
        st.lookYaw = Math.max(-1.5, Math.min(1.5, ly)); st.lookPitch = Math.max(-0.6, Math.min(0.8, lp));
        if (fam) { const fs = fam.st[i]; st.roam = 0; st.idle = !!fs.idle; for (const k in fs) if (k !== 'look') st[k] = fs[k]; if (fs.look) lookTo(f, fs.look, st); }
        else if (mv) mv.drive(i, f, st, dt);
        f.live(calm ? t * 0.5 : t, st, dt);
      });
      // the children: with their parents (the coming home; then at their sides round the pictures, src/moonvisit.js kid)
      kids.forEach((f, j) => {
        const st = { wake: 1, think: 0.2 + 0.1 * Math.sin(t * 0.6 + j), calm, idle: true, roam: 0, lookYaw: Math.sin(t * 0.3 + j * 2) * 0.4, lookPitch: 0.1 };
        if (fam) { const fs = fam.st[2 + j]; st.idle = fs.idle !== false; for (const k in fs) if (k !== 'look') st[k] = fs[k]; if (fs.look) lookTo(f, fs.look, st); }
        else if (mv && mv.kid) mv.kid(j, f, st, dt);
        f.live(calm ? t * 0.5 : t, st, dt);
      });
      if (mv) mv.after(dt);
      const y = pair.find(f => f.id === 'young');
      if (y) want = held.tick(dt, y, { calm, solo: !!(mv && mv.quiet(y)) });
    },
    dispose() { if (mv) mv.dispose(); group.parent && group.parent.remove(group); for (const f of [...pair, ...kids]) { f.g.parent && f.g.parent.remove(f.g); f.dispose(); } held.parent && held.parent.remove(held); held.dispose(); mice.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); },
  };
}
