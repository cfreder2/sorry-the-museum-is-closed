// The visitors' children, and the family coming home (the owner, 2026-12-09: "when you get there, you are on the ship with
// the two "visitors". They should go down the ramp, and meet up with their children and walk in. then there are the two
// artists and their children, who browse and view art once the museum opens after the mice have loaded it. The children
// were painted by the mother if you interacted with them in their holding tubes on earth prior to their release.").
//
// The children: two, smaller, as the young one paints them in "Home" on Sub-level 9 (src/livecanvas.js paintHome: a family
// of four holding hands outside a museum): the elder of the two in a crimson dress, the little one in an amber jumper, the
// paler blue-lavender skin, big heads, the short crest; each in a pinafore of its own colour, a brush or two in its
// pocket (they are the artists' children). They are on the Moon whether or not you had her paint them; if she
// did, the picture is there too, on an easel inside the door (src/moonvisit.js), so you know them when you see them.
// Built by src/visitor.js like their parents (one skinned mesh, two small glows each), so they hover, glance and giggle
// as the young one does.
//
// The coming home (`arrival`): once the craft's ramp is down, the two walk out of the passage and down it; at its foot
// the children, waiting a little way off, come racing to them; each parent bends to its child, a hand to its head, the
// colour rolling over all four and the call's five notes, softly; then they turn together and go off towards the museum,
// each child at a parent's side, while the toy is let out after them (src/voyage.js holds its camera on them for the
// greeting: SKIP, Space, Enter or E cuts to the toy). Inside, they go to the spots the dome keeps for the two and the
// visit begins (src/moonvisit.js, with the children at their parents' sides). Reduce motion: no racing, the children come
// at a walk; nothing flashes. A landing picked up later (a save past the ramp) finds them in the dome already.
//
//   const kids = buildKids(parent)                         // [fig, fig] (src/visitor.js figures), in parent
//   paintedHome()                                          // true if the young one painted "Home" on Sub-level 9
//   const A = arrival({ pair, kids, P, ground, spots, voyage, reduce })
//   A.tick(dt, rampT)    rampT: seconds since the ramp came down (negative before; Infinity once the voyage has moved on)
//   A.st[i]              the state each of the four lives this frame (pair 0, 1, then the children 2, 3): merge into live()
//   A.hold, A.shot(u, at, look), A.skip(), A.finish(), A.walking, A.done

import * as THREE from 'three';
import { buildVisitor, VISITORS } from './visitor.js';
import { DOME } from './moon.js';
import { MOTIF, motifVoice } from './motif.js';
import { groundAt } from './plan.js';

const young = VISITORS.find(v => v.id === 'young');
// (the colours are the painting's: the dress #b0284a, the jumper #e0a030, the skins #a8b4d8 and #b6c0e0, the crest #7a5cc0)
export const CHILDREN = [
  { ...young, id: 'child', name: 'Their daughter', h: 0.98, head: 1.3, eye: 1.28, skin: [0.6, 0.64, 0.82], coat: [0.62, 0.12, 0.24], apron: [0.72, 0.2, 0.3], beret: null, scarf: [0.92, 0.86, 0.66], scarf2: [0.62, 0.12, 0.24], trouser: [0.16, 0.12, 0.26], shoe: [0.22, 0.16, 0.3], crest: [0.48, 0.36, 0.75], iris: [0.18, 0.82, 0.78], paint: [[0.92, 0.18, 0.2]], waveA: [1.0, 0.4, 0.55], waveB: [0.55, 0.45, 1.0] },
  { ...young, id: 'little', name: 'Their little one', h: 0.8, head: 1.38, eye: 1.36, skin: [0.66, 0.7, 0.86], coat: [0.86, 0.58, 0.16], apron: [0.92, 0.68, 0.26], beret: null, scarf: [0.95, 0.9, 0.8], scarf2: [0.86, 0.58, 0.16], trouser: [0.2, 0.18, 0.3], shoe: [0.5, 0.12, 0.14], crest: [0.48, 0.36, 0.75], iris: [0.95, 0.62, 0.16], paint: [[0.2, 0.74, 0.36], [0.18, 0.42, 0.92]], waveA: [1.0, 0.75, 0.2], waveB: [0.3, 0.85, 0.75] },
];

export function buildKids(parent) {
  return CHILDREN.map(sp => { const v = buildVisitor(sp, { rim: [0.5, 0.62, 0.86] }); parent.add(v.g); return v; });
}

export function paintedHome() {
  try { const s = JSON.parse(localStorage.getItem('after-hours.visitors') || 'null'); return !!(s && Array.isArray(s.painted) && s.painted.includes('young')); } catch { return false; }
}

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const _v = new THREE.Vector3();

export function arrival({ pair, kids, P, ground, spots, voyage, reduce = () => false }) {
  const R = P.ramp, cx = (R.x0 + R.x1) / 2, top = R.z1, foot = R.z0, fy = R.h1, D = DOME;
  const calm = () => !!reduce();
  // the height under a point: the passage's floor, the ramp, the ground
  // (from where it is, not from on high: the porch's roof is not the ground under the porch)
  const hy = (x, z, y = 0.5) => (z > top ? fy : z >= foot && x > R.x0 - 0.3 && x < R.x1 + 0.3 ? R.h0 + (R.h1 - R.h0) * (z - foot) / (top - foot) : Math.max(-1, groundAt(P, x, z, y + 0.1, 0.4)));
  void ground;
  const door = D.z + D.OUT + D.PORCH, inside = D.z + D.IN - 1.8;
  const figs = [...pair, ...kids];
  // each of the four: where it is, which way it faces, where it is going
  const A = figs.map((f, i) => {
    const kid = i >= 2, side = (i % 2 ? -1 : 1);
    const at = kid ? { x: cx + side * 1.3, z: foot - 7.5 } : { x: cx + side * 0.45, z: top + 0.4 };
    return { f, i, kid, side, x: at.x, z: at.z, y: kid ? 0 : fy, yaw: kid ? 0 : Math.PI, v: 0, path: [], st: {} };
  });
  const S = { u: -1e9, started: false, walking: false, done: false, notes: 0, skipped: false };
  const put = a => { a.y = hy(a.x, a.z, a.y); a.f.g.position.set(a.x, a.y, a.z); a.f.g.rotation.set(0, a.yaw, 0); };
  A.forEach(put);
  // the ways: down the ramp; the children's run to them; then to the museum, through the door, to the two spots inside
  const footSpot = i => ({ x: cx + (i % 2 ? -1 : 1) * 0.75, z: foot - 1.0 });
  const meetSpot = i => ({ x: cx + (i % 2 ? -1 : 1) * 0.8, z: foot - 1.95 });
  const home = i => spots[i % 2] || { x: D.x, z: D.z + D.IN - 4 };
  function go(a, x, z, speed, dt) {
    const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz);
    const want = d > 0.04 ? Math.min(speed, d * 1.4 + 0.05) : 0;
    a.v += (want - a.v) * Math.min(1, dt * (want > a.v ? 2.2 : 4));
    if (d > 1e-4) { const k = Math.min(d, a.v * dt); a.x += dx / d * k; a.z += dz / d * k; }
    if (a.v > 0.08) turn(a, Math.atan2(dx, dz), dt);
    return d;
  }
  function turn(a, yaw, dt) { a.yaw += clamp(angD(yaw, a.yaw), -2.6 * dt, 2.6 * dt); }
  // (seconds from the ramp down: they set off down it as it touches; the children set off to meet them; the greeting; away)
  const OFF = -0.3, RUN = 2.9, MEET = 5.6, GREET = 8.2, HOLD = 8.8;
  const me = {
    st: A.map(a => a.st), hold: HOLD,
    get walking() { return S.walking; }, get done() { return S.done; },
    tick(dt, rampT) {
      dt = Math.min(0.1, Math.max(0, dt || 0));
      if (Number.isFinite(rampT)) S.u = rampT; else S.u = Math.max(S.u, HOLD) + dt;      // (the voyage's clock while it holds on them; then their own)
      const u = S.u, c = calm(), ph = voyage && voyage.phase;
      if (!S.done && (ph === 'ending' || ph === 'credits' || ph === 'summary')) { me.finish(); return; }      // (the opening's film: they are inside)
      for (const a of A) {
        const st = a.st; for (const k in st) delete st[k];
        const p = a.kid ? A[a.i - 2] : null, k = a.kid ? null : A[a.i + 2];
        if (u < OFF) { if (a.kid) { st.idle = true; turn(a, Math.atan2(cx - a.x, top - a.z), dt); } }
        else if (u < MEET) {
          if (!a.kid) go(a, footSpot(a.i).x, footSpot(a.i).z, 1.85, dt);
          else if (u > RUN) { const m = meetSpot(a.i - 2); go(a, m.x, m.z, c ? 1.6 : 2.4, dt); } else st.idle = true;
          if (a.kid) { _v.set(p.x, p.y + p.f.spec.h * 0.9, p.z); st.look = _v.clone(); st.smile = ss(1, RUN + 1, u); st.love = 0.4 + 0.5 * ss(RUN - 1, RUN + 1, u); }
          else if (u > RUN) { st.look = new THREE.Vector3(k.x, k.y + k.f.spec.h * 0.85, k.z); st.smile = 0.6; }
        } else if (u < GREET) {
          // the greeting: the parent bends to its child, a hand to its head; the child looks up, glowing
          const g = ss(MEET, MEET + 0.8, u) * ss(GREET, GREET - 0.6, u);
          if (!a.kid) {
            go(a, a.x, a.z, 0.5, dt); turn(a, Math.atan2(k.x - a.x, k.z - a.z), dt);
            st.look = new THREE.Vector3(k.x, k.y + k.f.spec.h * 0.8, k.z); st.lean = 0.32 * g; st.smile = 0.9; st.love = 0.9; st.think = 0.6;
            st.tendAt = new THREE.Vector3(k.x, k.y + k.f.spec.h * 1.0, k.z); st.tend = g; st.tendMode = 'stroke'; st.busy = true;
          } else {
            go(a, a.x, a.z, 0.5, dt); turn(a, Math.atan2(p.x - a.x, p.z - a.z), dt);
            st.look = new THREE.Vector3(p.x, p.y + p.f.spec.h * 0.92, p.z); st.smile = 1; st.love = 1; st.think = 0.8; st.tilt = 0.25 * a.side * g;
          }
          // the call, softly, a note as each pair meets
          if (S.notes < 5 && u > MEET + 0.15 + S.notes * 0.34) { chime(S.notes); S.notes++; }
        } else {
          // to the museum together, each child at its parent's side
          S.walking = true;
          if (!a.kid) {
            if (!a.path.length && !a.went) { a.went = true; const h = home(a.i), sx = a.side * 0.9; a.path = [{ x: cx + sx, z: door + 1.5 }, { x: D.x + sx, z: inside }, { x: h.x, z: h.z }]; }
            if (a.path.length) { const n = a.path[0], d = go(a, n.x, n.z, c ? 0.9 : 1.2, dt); if (d < (a.path.length > 1 ? 0.6 : 0.12)) a.path.shift(); }
            else go(a, a.x, a.z, 0.5, dt);
            st.smile = 0.5; st.love = 0.5;
          } else {
            // (on its parent's outer side: the daughter on the elder's left, the little one on the young one's right)
            const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), tx = p.x - rx * a.side * 0.75 - fx * 0.1, tz = p.z - rz * a.side * 0.75 - fz * 0.1;
            go(a, tx, tz, c ? 1.3 : 1.7, dt); if (a.v < 0.1) turn(a, p.yaw, dt);
            if (Math.sin(u * 0.7 + a.i) > 0.6) st.look = new THREE.Vector3(p.x, p.y + p.f.spec.h * 0.92, p.z);
            st.smile = 0.6; st.idle = true;
          }
        }
        put(a);
      }
      if (S.walking && A.slice(0, 2).every(a => a.went && !a.path.length && a.v < 0.05)) S.done = true;
    },
    // where the voyage's camera stands while it holds on them: out in front of the ramp's foot and to one side, low, the
    // ramp behind them as they come down it, then closer on the greeting
    shot(u, at, look) {
      const k1 = ss(2.4, MEET, u), k2 = ss(GREET - 0.4, HOLD, u);
      at.set(cx + 1.3 - 0.4 * k1, 1.5 - 0.15 * k1, foot - 5.8 + 0.6 * k1);      // (on the carpet's line, clear of its posts)
      look.set(cx, 1.35 - 0.45 * k1, (top + foot) / 2 * (1 - k1) + (foot - 1.45) * k1 - 1.0 * k2);
      return at;
    },
    // cut to the end of the greeting: the four at the ramp's foot, together, about to go
    skip() {
      if (S.u >= GREET) return; S.skipped = true; S.notes = 5;
      for (const a of A) { const s = a.kid ? meetSpot(a.i - 2) : footSpot(a.i); a.x = s.x; a.z = s.z; a.yaw = a.kid ? 0 : Math.PI; a.v = 0; put(a); }
      S.u = GREET;
    },
    // all of them in the dome at once (the opening's film has begun)
    finish() {
      for (const a of A) {
        if (!a.kid) { const h = home(a.i); a.x = h.x; a.z = h.z; a.yaw = Math.atan2(D.x - a.x, D.z - a.z); }
        else { const p = A[a.i - 2], rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw); a.x = p.x - rx * a.side * 0.75; a.z = p.z - rz * a.side * 0.75; a.yaw = p.yaw; }
        a.v = 0; a.path.length = 0; a.went = true; put(a);
      }
      S.walking = true; S.done = true;
    },
  };
  function chime(n) { const m = voyage && voyage.music; try { if (m && m.ctx && m.out) motifVoice(m.ctx, m.out, MOTIF[n % 5].midi + 12, m.ctx.currentTime + 0.02, 0.9, calm() ? 0.022 : 0.034); } catch { /* no sound yet */ } }
  return me;
}

/** The children beside their parents, in the dome, for a visit begun there (a landing picked up later). */
export function besideParents(pair, kids, ground) {
  kids.forEach((k, j) => {
    const p = pair[j].g, side = j % 2 ? -1 : 1, yaw = p.rotation.y, x = p.position.x + Math.cos(yaw) * side * 0.75, z = p.position.z - Math.sin(yaw) * side * 0.75;
    k.g.position.set(x, ground(x, z), z); k.g.rotation.set(0, yaw, 0);
  });
}
