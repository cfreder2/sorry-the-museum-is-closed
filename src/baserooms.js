// Each room of the base does one thing (the owner, 2026-12-05: "Something unique must be in each room that you interact
// with. For example, you can combine two beakers to make an explosion or something. But every room must do SOMETHING."
// The list, room by room, with what each gives: docs/BASE-ROOMS.md). Worked by driving: into a thing, onto a plate.
// No words: what happens is seen and heard. What stands still of each is src/finalefit.js's (placed with the rest of the
// room, solid like the rest); what moves is here, at the marks it left. Built with the run (src/baserun.js _build), ticked
// with it, drawn only while the camera is down in the base (the run's root).
//
//   Laboratory          the reaction rig: knock the bench, the blue flask slides into the green vat, and it foams up and
//                       over: every robot near is knocked out, foam over the floor
//   Crystal laboratory  the tuning fork: drive onto its plate and it is struck; its ring sets the crystals ringing, one
//                       after another, softer each time, a cascade of notes; and
//                       every robot in the room is stunned
//   Crew quarters       the alarm clock on the footlocker: bump it and it rings, and every robot about goes to see
//   Mess hall           the drinks machine: bump it and it spills a fan of cans across the floor; a robot that runs over
//                       one slips and goes down
//   Robot bay           the charging plate: drive over it and the toy is charged up, quicker for a while, sparking
//   Records room        a row of filing cabinets standing on their own: knock one and they go over like dominoes, either
//                       way from it, flattening any robot beside them
//   Stores              the box trap: drive under the box on its rope and it drops over the toy; drive about in it and the
//                       robots cannot see you
//   Situation room      the plan table: drive up to it and it lights up with the base under the park, the way to the
//                       craft, and the breakers (red not thrown, green thrown)
//   (the Archive's is the ending's: its twenty easels, src/finaleplan.js; its middle is kept clear to drive down)
// Each puts itself back once the toy has left its room. A new game puts them all back.

import * as THREE from 'three';
import * as TX from './textures.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildLabKit } from './labkit.js';      // (the Laboratory's glass to knock off, its fridge, coil and burner)

const TAU = Math.PI * 2;
const std = (color, k = 0.3, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, emissive: color, emissiveIntensity: k, ...o });
const glow = (r, g, b, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), ...o });
// The still parts of a moving thing, one mesh a material (a cabinet was thirteen draws; the row of them ninety)
const flatten = (parent, keep = []) => {
  const by = new Map();
  for (const o of [...parent.children]) if (o.isMesh && !keep.includes(o)) { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g); parent.remove(o); o.geometry.dispose(); }
  for (const [m, gs] of by) parent.add(new THREE.Mesh(mergeGeometries(gs), m));
};
const add = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });

export function buildRooms(run) {
  const k = run.k, plan = k.plan, marks = plan.marks || [], root = run.root, things = [];
  const mk = kind => marks.filter(m => m.kind === kind && /^B-/.test(m.room));
  const toy = () => k.G.vehicle;
  const speed = () => { const v = toy(); return v && v.vel ? Math.hypot(v.vel.x, v.vel.z) : 0; };
  const near = (x, y, z, r) => { const p = k.pos; return Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - y) < 1.4; };
  const robots = (x, y, z, r, fn) => { for (const c of run.chasers) if (c.on && !c.down && !c.reveal && Math.abs(c.p.y - y) < 1.6 && Math.hypot(c.p.x - x, c.p.z - z) < r) fn(c); };
  const playing = () => k.G.state === 'play' && !k.G.held;
  const calm = () => !!(k.G.set && k.G.set.reduce);
  const group = (name, moves) => { const g = new THREE.Group(); g.name = name; g.userData.moves = !!moves; root.add(g); return g; };      // (moves: drawn wherever the run's culling thinks it is)

  // ---- foam (the laboratory's): blobs thrown up and out, that land and lie on the floor, shrinking
  const foamT = TX.radial(0, 1.0), foam = [];
  const foamG = group('foam', true);
  for (let i = 0; i < 56; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: foamT, alphaMap: foamT, color: 0xdfffe8, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; foamG.add(s); foam.push({ s, life: 0, v: new THREE.Vector3(), floor: 0, size: 1, landed: false }); }
  const throwFoam = (x, y, z, n, floorY, col) => {
    for (let i = 0; i < n; i++) {
      const f = foam.find(q => q.life <= 0); if (!f) return;
      const a = Math.random() * TAU, sp = 1.2 + Math.random() * 4.2;
      f.life = 9 + Math.random() * 4; f.landed = false; f.floor = floorY; f.size = 0.5 + Math.random() * 0.8;
      f.v.set(Math.cos(a) * sp, 3.5 + Math.random() * 4.5, Math.sin(a) * sp); f.s.position.set(x + Math.cos(a) * 0.3, y, z + Math.sin(a) * 0.3);
      f.s.material.color.setHex(col[i % col.length]); f.s.visible = true;
    }
  };
  const tickFoam = dt => {
    for (const f of foam) {
      if (f.life <= 0) continue;
      f.life -= dt; const s = f.s;
      if (!f.landed) { f.v.y -= 9.8 * dt; s.position.addScaledVector(f.v, dt); if (s.position.y <= f.floor + f.size * 0.3) { s.position.y = f.floor + f.size * 0.3; f.landed = true; } }
      const fade = Math.min(1, f.life / 3); s.scale.setScalar(f.size * (f.landed ? 0.6 + 0.4 * fade : 1)); s.material.opacity = 0.9 * fade;
      if (f.life <= 0) s.visible = false;
    }
  };

  // ================================================================ the Laboratory: the reaction rig
  for (const fm of mk('rigflask')) {
    const vm = mk('rigvat').find(m => m.room === fm.room), bm = mk('rigbench').find(m => m.room === fm.room); if (!vm || !bm) continue;
    const g = group('reaction rig');
    const glass = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    const liquid = glow(0.22, 1.25, 0.5), surf = glow(0.5, 1.6, 0.75);
    const vat = new THREE.Mesh(new THREE.CylinderGeometry(vm.r, vm.r, vm.h, 28, 1, true), glass); vat.position.set(vm.x, vm.y + vm.h / 2, vm.z); vat.renderOrder = 2;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(vm.r * 0.95, vm.r * 0.95, 1, 24), liquid); liq.position.set(vm.x, vm.y, vm.z);
    const top = new THREE.Mesh(new THREE.CircleGeometry(vm.r * 0.95, 24), surf); top.rotation.x = -Math.PI / 2;
    g.add(liq, top, vat);
    const level = h => { liq.scale.y = Math.max(0.01, h); liq.position.y = vm.y + h / 2; top.position.set(vm.x, vm.y + h + 0.002, vm.z); };
    // bubbles rising in it
    const bubT = TX.radial(0, 1.0), bubs = [];
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubT, color: new THREE.Color(0.7, 1.8, 1.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.06); g.add(s); bubs.push({ s, y: Math.random(), a: Math.random() * TAU, r: Math.random() * vm.r * 0.8, sp: 0.2 + Math.random() * 0.3 }); }
    // the flask: a round blue one, a neck, a cork
    const flask = new THREE.Group(); flask.position.set(fm.x, fm.y, fm.z);
    const fb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), glass); fb.position.y = 0.09;
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10, 0, TAU, Math.PI * 0.35, Math.PI * 0.65), glow(0.35, 0.7, 2.0)); fl.position.y = 0.09;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 10, 1, true), glass); neck.position.y = 0.22;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.04, 8), std(0x8a6038, 0.2)); cork.position.y = 0.29;
    flask.add(fl, fb, neck, cork); g.add(flask);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.3, 0.55, 1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); halo.scale.setScalar(0.5); flask.add(halo); halo.position.y = 0.1;
    const home = flask.position.clone(), lip = new THREE.Vector3(vm.x - (vm.x - fm.x) * 0.15, vm.y + vm.h + 0.12, vm.z - (vm.z - fm.z) * 0.15), into = new THREE.Vector3(vm.x, vm.y + vm.h * 0.5, vm.z);
    const T = { room: fm.room, state: 'ready', t: 0, mix: 0 };
    level(vm.h * 0.62);
    T.tick = (dt) => {
      const t = run.t;
      // bubbles: lazy, then a boil
      const boil = T.state === 'react' ? 1 : T.state === 'drop' ? 0.5 : 0.1;
      for (const b of bubs) { b.y += dt * b.sp * (1 + boil * 5); if (b.y > 1) { b.y = 0; b.a = Math.random() * TAU; b.r = Math.random() * vm.r * 0.8; } const h = (liq.scale.y || 0.6); b.s.position.set(vm.x + Math.cos(b.a) * b.r, vm.y + b.y * h, vm.z + Math.sin(b.a) * b.r); b.s.visible = liq.scale.y > 0.05; }
      if (T.state === 'ready') {
        flask.position.copy(home); flask.rotation.set(0, 0, 0); halo.material.opacity = 0.35 + 0.15 * Math.sin(t * 3);
        if (playing() && near(bm.x, vm.y, bm.z, 1.15) && (speed() > 0.6 || near(bm.x, vm.y, bm.z, 0.95))) { T.state = 'tip'; T.t = 0; k.synth.noise(0.15, { vol: 0.05, lp: 1800 }); k.synth.note(1320, 0.05, { type: 'triangle', vol: 0.02 }); }
      } else if (T.state === 'tip') {      // it wobbles on the edge, and goes
        T.t += dt; const w = Math.min(1, T.t / 0.55);
        flask.rotation.z = Math.sin(T.t * 22) * 0.25 * (1 - w) + w * 0.6;
        if (T.t > 0.55) { T.state = 'slide'; T.t = 0; k.synth.note(988, 0.4, { type: 'sine', vol: 0.02, to: 1480 }); }
      } else if (T.state === 'slide') {      // down the chute and over the lip
        T.t += dt; const e = Math.min(1, T.t / 0.55);
        flask.position.lerpVectors(home, lip, e); flask.rotation.z = 0.6 + e * 1.6;
        if (e >= 1) { T.state = 'drop'; T.t = 0; }
      } else if (T.state === 'drop') {      // in
        T.t += dt; const e = Math.min(1, T.t / 0.3); flask.position.lerpVectors(lip, into, e); flask.rotation.z += dt * 8;
        if (e >= 1) { T.state = 'react'; T.t = 0; flask.visible = false; k.synth.noise(0.3, { vol: 0.05, lp: 900 }); k.synth.note(110, 1.4, { type: 'sawtooth', vol: 0.03, to: 440 }); }
      } else if (T.state === 'react') {      // the two meet: blue into green, a boil, the level rising, the colour turning
        T.t += dt; const e = Math.min(1, T.t / 1.3);
        liquid.color.setRGB(0.22 + 0.1 * e, 1.25 - 0.2 * e, 0.5 + 1.2 * e); surf.color.setRGB(0.5 + 0.5 * e, 1.6, 0.75 + 1.0 * e);
        level(vm.h * (0.62 + 0.36 * e)); if (!calm()) vat.position.x = vm.x + Math.sin(t * 60) * 0.012 * e;
        if (Math.random() < dt * 12) run._spark(vm.x + (Math.random() - 0.5) * vm.r, vm.y + vm.h, vm.z + (Math.random() - 0.5) * vm.r, 1);
        if (e >= 1) {      // and up it goes
          T.state = 'foam'; T.t = 0; vat.position.x = vm.x;
          throwFoam(vm.x, vm.y + vm.h, vm.z, 54, vm.y, [0xdfffe8, 0xc8f0ff, 0xb9ffd0, 0xe6e0ff]);
          for (let i = 0; i < 8; i++) run._puff(vm.x + (Math.random() - 0.5) * 2, vm.y + vm.h + Math.random(), vm.z + (Math.random() - 0.5) * 2, 1.4, 0xd8f6e4);
          run._shake(0.25, 0.8); k.synth.noise(1.4, { vol: 0.1, lp: 600 }); k.synth.noise(0.6, { vol: 0.06, lp: 3200, at: 0.05 });
          for (const [f, at] of [[392, 0.1], [523, 0.2], [659, 0.3], [784, 0.4]]) k.synth.note(f, 0.5, { type: 'triangle', vol: 0.02, at });
          robots(vm.x, vm.y, vm.z, 10, c => run._down(c, k, 'foam'));
          T.used = true;
        }
      } else if (T.state === 'foam') {      // foaming over for a while: anything that comes near is knocked out
        T.t += dt; level(vm.h * Math.max(0.15, 0.98 - T.t * 0.2));
        if (T.t < 4 && Math.random() < dt * 6) throwFoam(vm.x, vm.y + vm.h, vm.z, 2, vm.y, [0xdfffe8, 0xc8f0ff]);
        if (T.t < 8) robots(vm.x, vm.y, vm.z, 6, c => run._down(c, k, 'foam'));
        if (T.t > 4) T.state = 'done';
      }
    };
    T.rearm = () => { T.state = 'ready'; flask.visible = true; liquid.color.setRGB(0.22, 1.25, 0.5); surf.color.setRGB(0.5, 1.6, 0.75); level(vm.h * 0.62); };
    T.done = () => T.state === 'done';
    things.push(T);
  }

  // ================================================================ the Crystal laboratory: the tuning fork
  // Drive onto the plate (or into the fork) and the fork is struck: it sings, and a ring runs out from it over the floor.
  // Where the ring reaches a crystal in its jar, the crystal rings too, on a note of its own (each one a little out from the
  // next), lights up and sends out a ring of its own, a little weaker; that one sets off the crystals it reaches, and so on,
  // softer each time, until it dies away: a cascade of notes running round the room. (The owner, 2026-12-09: "you hit the
  // fork, and then the waves hit a crystal and they make waves and play a sound and those waves hit crystals, each time a
  // little less, but each crystal slightly different. so it plays sort of a cascading thing that fades away". The fork was
  // two flat bars on a block: "the fork looks like crap".) The strike still stuns every robot in the room.
  const XCOL = { green: [0.4, 2.2, 0.8], violet: [1.4, 0.7, 2.6], amber: [2.4, 1.4, 0.3] };
  for (const m of mk('resonate')) {
    const g = group('resonance'), fx = m.fx || 0, fz = m.fz == null ? 1 : m.fz;
    // The fork: a polished steel fork on a dark sound box with a brass top, at the back of the plate, its prongs across.
    const fork = new THREE.Group(); fork.position.set(m.x - fx * 0.82, m.y, m.z - fz * 0.82); fork.rotation.y = Math.atan2(fx, fz); g.add(fork);
    const steel = std(0xe8edf3, 0.35, { metalness: 0.85, roughness: 0.2 }), boxM = std(0x23282f, 0.08, { metalness: 0.4, roughness: 0.55 }), brass = std(0xc9a040, 0.3, { metalness: 0.75, roughness: 0.3 });
    const R = 0.16, TUBE = 0.048, Y0 = 0.66, LEN = 0.9;
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.32), boxM); sb.position.y = 0.08; fork.add(sb);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.02, 0.26), brass); top.position.y = 0.17; fork.add(top);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18), glow(0.01, 0.01, 0.012)); hole.position.set(0, 0.08, 0.161); fork.add(hole);      // (the sound box's mouth, to the room)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, Y0 - R - 0.18, 14), steel); stem.position.y = 0.18 + (Y0 - R - 0.18) / 2; fork.add(stem);
    const bend = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE, 10, 22, Math.PI).rotateZ(Math.PI), steel); bend.position.y = Y0; fork.add(bend);
    flatten(fork);
    const prongs = [-1, 1].map(s => {
      const pv = new THREE.Group(); pv.position.set(s * R, Y0, 0); fork.add(pv);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(TUBE, TUBE, LEN, 14), steel); c.position.y = LEN / 2; pv.add(c);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(TUBE, 12, 8, 0, TAU, 0, Math.PI / 2), steel); cap.position.y = LEN; pv.add(cap);
      return { pv, s };
    });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.7, 0.75, 1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set(0, Y0 + LEN * 0.6, 0); halo.scale.set(0.9, 1.4, 1); fork.add(halo);
    const forkAt = new THREE.Vector3(); fork.updateMatrixWorld(true); halo.getWorldPosition(forkAt);
    // The crystals of the room that can ring (not the one that has been got into), each with its note and its glow.
    const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
    const xs = marks.filter(q => q.kind === 'crystal' && q.room === m.room && !q.cracked)
      .map(q => ({ q, d: Math.hypot(q.x - forkAt.x, q.z - forkAt.z) })).sort((a, b) => a.d - b.d)
      .map(({ q }, i) => {
        const c = XCOL[q.col] || XCOL.green, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(c[0] * 0.5, c[1] * 0.5, c[2] * 0.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
        const h = q.cracked ? q.h * 0.45 : q.h; sp.position.set(q.x, q.y + h * 0.5, q.z); sp.scale.setScalar(q.r * 4); sp.visible = false; g.add(sp);
        const f = NOTES[(i * 3 + 7) % NOTES.length] * (q.big ? 0.5 : 1) * (1 + (((i * 37) % 11) / 10 - 0.5) * 0.014);      // (its note: one of the scale, a few cents off true, the big one an octave down)
        return { q, sp, f, col: c, base: q.r * 4, lit: 0, rung: -1 };
      });
    // The rings on the floor: a pool, each running out from where it started, fading as it goes.
    const WAVES = [], SPEED = 4.2, RMAX = 12, ringG = new THREE.RingGeometry(0.992, 1.0, 128).rotateX(-Math.PI / 2);      // (thin: scaled up, a ring's band widens with it)
    for (let i = 0; i < 16; i++) { const r = new THREE.Mesh(ringG, add(1, 1, 1)); r.visible = false; g.add(r); WAVES.push({ r, on: false, x: 0, z: 0, t: 0, amp: 0, id: 0 }); }
    const wave = (x, z, amp, c, id) => { const w = WAVES.find(q => !q.on) || WAVES.reduce((a, q) => (q.t > a.t ? q : a)); w.on = true; w.x = x; w.z = z; w.t = 0; w.amp = amp; w.id = id; w.r.material.color.setRGB(c[0] * 0.45, c[1] * 0.45, c[2] * 0.45); w.r.position.set(x, m.y + 0.035, z); w.r.visible = true; };
    // (no column of light over the plate: it stood between the player and the room. The owner, 2026-12-09: "Remove the
    // overlay, let the game itself be how I play.")
    const T = { room: m.room, t: 99, cool: 0, id: 0 };
    const ring = (x, amp) => { k.synth.note(x.f, 2.6 * amp + 0.8, { type: 'sine', vol: 0.034 * amp, attack: 0.004 }); k.synth.note(x.f * 2.756, 0.5, { type: 'sine', vol: 0.01 * amp, attack: 0.002 }); };
    T.tick = (dt) => {
      T.t += dt; T.cool = Math.max(0, T.cool - dt);
      // struck
      if (T.force || (!T.cool && playing() && (near(m.x, m.y, m.z, m.r) || near(forkAt.x, m.y, forkAt.z, 0.75)))) {
        T.force = false; T.t = 0; T.cool = 6; T.used = true; T.id++;
        k.synth.note(523.25, 4.2, { type: 'sine', vol: 0.05, attack: 0.003 }); k.synth.note(523.25 * 6.27, 0.22, { type: 'sine', vol: 0.016, attack: 0.001 }); k.synth.noise(0.04, { vol: 0.03, lp: 5000 });      // (the fork: a pure tone, and the clink of the strike)
        wave(forkAt.x, forkAt.z, 1, [0.7, 0.75, 1.6], T.id);
        robots(m.x, m.y, m.z, 14, c => { c.stun = Math.max(c.stun || 0, 4.5); c.dazed = true; for (let i = 0; i < 6; i++) run._spark(c.p.x, c.p.y + 0.8, c.p.z, 1); });
      }
      // the fork's prongs, shivering as it sounds, and the light about them
      const sing = T.t < 4 ? Math.exp(-T.t * 0.9) : 0;
      for (const p of prongs) p.pv.rotation.z = calm() ? 0 : p.s * 0.03 * sing * Math.sin(T.t * 74);
      halo.material.opacity = 0.5 * sing;
      // the rings run out; a crystal a ring reaches rings, if it has not this time, and sends out its own, weaker
      for (const w of WAVES) {
        if (!w.on) continue;
        w.t += dt; const r = 0.3 + w.t * SPEED;
        if (r > RMAX) { w.on = false; w.r.visible = false; continue; }
        w.r.scale.setScalar(r); w.r.material.opacity = 0.9 * w.amp * (1 - r / RMAX) ** 1.6;
        for (const x of xs) if (x.rung !== w.id && Math.hypot(x.q.x - w.x, x.q.z - w.z) <= r && (x.q.x !== w.x || x.q.z !== w.z)) {
          const amp = w.amp * 0.78; x.rung = w.id;
          if (amp < 0.1) continue;
          x.lit = Math.max(x.lit, amp); ring(x, amp);
          wave(x.q.x, x.q.z, amp, x.col, w.id);
        }
      }
      for (const x of xs) {
        if (x.lit <= 0.002) { if (x.sp.visible) { x.sp.visible = false; x.lit = 0; } continue; }
        x.lit *= Math.exp(-dt * 1.1); x.sp.visible = true; x.sp.material.opacity = Math.min(1, x.lit * 1.2);
        x.sp.scale.setScalar(x.base * (1 + (calm() ? 0 : 0.12 * Math.sin(run.t * 30) * x.lit)));
      }
    };
    T.rearm = () => {}; T.done = () => false;
    T.test = { strike: () => { T.cool = 0; T.force = true; }, xs, forkAt };
    things.push(T);
  }

  // ================================================================ Crew quarters: the alarm clock
  for (const m of mk('alarmclock')) {
    const g = group('alarm clock'), clock = new THREE.Group(); clock.position.set(m.x, m.y, m.z); clock.rotation.y = Math.atan2(m.fx, m.fz); g.add(clock);
    const red = std(0xc8261e, 0.4, { metalness: 0.5, roughness: 0.35 }), brass = std(0xc9a040, 0.35, { metalness: 0.7, roughness: 0.3 }), face = std(0xf2eee2, 0.55), ink = std(0x16161a, 0.1);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24), red); body.rotation.x = Math.PI / 2; body.position.y = 0.24; clock.add(body);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), face); dial.position.set(0, 0.24, 0.051); clock.add(dial);
    const hh = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.08, 0.004), ink); hh.position.set(0, 0.27, 0.054); hh.rotation.z = -0.6; clock.add(hh);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.12, 0.004), ink); mh.position.set(0.03, 0.28, 0.056); mh.rotation.z = -2.6; clock.add(mh);
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.003), ink); const a = i / 12 * TAU; t.position.set(Math.sin(a) * 0.125, 0.24 + Math.cos(a) * 0.125, 0.053); t.rotation.z = -a; clock.add(t); }
    const bells = [];
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 8, 0, TAU, 0, Math.PI / 2), brass); b.position.set(s * 0.1, 0.39, -0.01); b.rotation.z = -s * 0.5; clock.add(b); bells.push(b); }
    const ham = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), brass); ham.position.set(0, 0.4, -0.01); clock.add(ham);
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.12, 8), brass); leg.position.set(s * 0.11, 0.1, 0); leg.rotation.z = s * 0.4; clock.add(leg); }
    flatten(clock, [ham]);
    const T = { room: m.room, ring: 0, cool: 0, ding: 0 };
    T.tick = (dt) => {
      T.cool = Math.max(0, T.cool - dt);
      if (!T.ring && !T.cool && playing() && near(m.x, m.y - 0.46, m.z, 0.95)) {
        T.ring = 9; T.used = true;
        robots(m.x, m.y, m.z, 34, c => { c.lure = { x: m.x + (Math.random() - 0.5) * 1.6, z: m.z + (Math.random() - 0.5) * 1.6, until: run.t + 9 }; });
      }
      if (T.ring > 0) {
        T.ring = Math.max(0, T.ring - dt); if (!T.ring) T.cool = 5;
        const q = calm() ? 0.2 : 1; clock.rotation.z = Math.sin(run.t * 70) * 0.06 * q; clock.position.y = m.y + Math.abs(Math.sin(run.t * 35)) * 0.025 * q;
        ham.rotation.z = Math.sin(run.t * 60) * 0.7;
        if ((T.ding -= dt) <= 0) { T.ding = 0.07; k.synth.note(Math.random() < 0.5 ? 2093 : 2349, 0.06, { type: 'square', vol: 0.016 }); }
      } else { clock.rotation.z = 0; clock.position.y = m.y; ham.rotation.z = 0; }
    };
    T.rearm = () => {}; T.done = () => false;
    things.push(T);
  }

  // ================================================================ the Mess hall: the drinks machine
  for (const m of mk('vendo')) {
    const g = group('cans', true), N = 16, geo = new THREE.CylinderGeometry(0.055, 0.055, 0.17, 10); geo.rotateZ(Math.PI / 2);
    const cansM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.5, emissive: 0x555555 });
    const inst = new THREE.InstancedMesh(geo, cansM, N); inst.count = 0; inst.frustumCulled = false; g.add(inst);
    const cols = [0x3ad0ff, 0x4dff8a, 0xffb347, 0xb07bff, 0xff4a3a], c3 = new THREE.Color();
    for (let i = 0; i < N; i++) inst.setColorAt(i, c3.setHex(cols[i % cols.length]));
    const cans = [], R = plan.byId[m.room], mat = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
    const T = { room: m.room, state: 'ready', t: 0 };
    T.tick = (dt) => {
      if (T.state === 'ready' && playing() && near(m.x + m.fx * 0.25, m.y - 0.12, m.z + m.fz * 0.25, 0.95) && speed() > 0.5) {
        T.state = 'spill'; T.t = 0; T.used = true; k.synth.noise(0.25, { vol: 0.07, lp: 900 });
      }
      if (T.state === 'spill') {
        T.t += dt;
        if (cans.length < N && T.t > 0.25 + cans.length * 0.07) {
          const a = Math.atan2(m.fx, m.fz) + (Math.random() - 0.5) * 2.2, sp = 2.2 + Math.random() * 2.6;
          cans.push({ x: m.x, z: m.z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, yaw: Math.random() * TAU, roll: 0 });
          k.synth.note(1500 + Math.random() * 600, 0.05, { type: 'triangle', vol: 0.015 }); k.synth.noise(0.04, { vol: 0.03, lp: 5000 });
        }
        if (cans.length >= N && T.t > 3) T.state = 'out';
      }
      if (!cans.length) return;
      for (const c of cans) {
        const sp = Math.hypot(c.vx, c.vz);
        if (sp > 0.01) { const f = Math.max(0, 1 - dt * 0.9); c.vx *= f; c.vz *= f; c.x += c.vx * dt; c.z += c.vz * dt; c.roll += sp * dt / 0.055; c.yaw = Math.atan2(c.vx, c.vz) + Math.PI / 2; }
        if (R) { if (c.x < R.x0 + 0.2 || c.x > R.x1 - 0.2) { c.vx = -c.vx * 0.5; c.x = Math.max(R.x0 + 0.2, Math.min(R.x1 - 0.2, c.x)); } if (c.z < R.z0 + 0.2 || c.z > R.z1 - 0.2) { c.vz = -c.vz * 0.5; c.z = Math.max(R.z0 + 0.2, Math.min(R.z1 - 0.2, c.z)); } }
        // a robot running over one: its feet go
        robots(c.x, m.y, c.z, 0.45, r => { if ((r.speed || 0) > 1.2) { run._down(r, k, 'slip'); c.vx += (Math.random() - 0.5) * 3; c.vz += (Math.random() - 0.5) * 3; } });
      }
      inst.count = cans.length;
      cans.forEach((c, i) => { e.set(c.roll, c.yaw, 0, 'YXZ'); q.setFromEuler(e); pos.set(c.x, m.y - 0.12 + 0.055, c.z); mat.compose(pos, q, one); inst.setMatrixAt(i, mat); });
      inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    };
    T.rearm = () => { cans.length = 0; inst.count = 0; T.state = 'ready'; };
    T.done = () => T.state !== 'ready';
    things.push(T);
  }

  // ================================================================ the Robot bay: the charging plate
  for (const m of mk('chargepad')) {
    const g = group('charge', true), padM = add(0.3, 1.4, 1.9), pad = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 40), padM); pad.rotation.x = -Math.PI / 2; pad.position.set(m.x, m.y + 0.04, m.z); g.add(pad);
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.0), color: new THREE.Color(0.3, 1.2, 2.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); aura.scale.set(1.3, 0.7, 1); g.add(aura);
    const T = { room: m.room, cool: 0, on: 0, spark: 0, spec: null, v: null };
    const off = () => { if (T.v && T.spec) T.v.spec = T.spec; T.v = null; T.spec = null; T.on = 0; aura.material.opacity = 0; };
    T.tick = (dt) => {
      T.cool = Math.max(0, T.cool - dt);
      padM.opacity = T.cool ? 0.15 : 0.55 + 0.35 * Math.sin(run.t * 4);
      const v = toy();
      if (!T.cool && !T.on && v && playing() && near(m.x, m.y, m.z, m.r)) {
        T.on = 10; T.cool = 14; T.used = true; T.v = v; T.spec = v.spec; v.spec = { ...v.spec, top: (v.spec.top || 1) * 1.45, accel: (v.spec.accel || 1) * 1.35 };
        k.synth.noise(0.5, { vol: 0.06, lp: 5000 }); k.synth.note(220, 0.6, { type: 'sawtooth', vol: 0.03, to: 880 });
        for (let i = 0; i < 16; i++) run._spark(m.x + (Math.random() - 0.5) * 1.2, m.y + Math.random() * 1.0, m.z + (Math.random() - 0.5) * 1.2, 1);
      }
      if (T.on > 0) {
        T.on = Math.max(0, T.on - dt);
        if (!T.on || v !== T.v) { off(); return; }
        const p = v.pos; aura.position.set(p.x, p.y + 0.22, p.z); aura.material.opacity = 0.45 * Math.min(1, T.on / 2) * (0.75 + 0.25 * Math.sin(run.t * 30));
        if ((T.spark -= dt) <= 0) { T.spark = 0.05; run._spark(p.x - Math.sin(v.yaw) * 0.25, p.y + 0.15, p.z - Math.cos(v.yaw) * 0.25, 1); }
      }
    };
    T.rearm = () => {}; T.done = () => false; T.reset = off;
    things.push(T);
  }

  // ================================================================ the Records room: the dominoes
  for (const m of mk('domino')) {
    const g = group('dominoes'), n = m.n, ux = m.fz, uz = -m.fx, step = m.w / n, H = 1.35, Wc = 0.46, D = 0.6;
    const steelM = std(0x6f7880, 0.32, { metalness: 0.55, roughness: 0.45 }), lineM = std(0x2a2e33, 0.15), plateM = std(0xd8d4c8, 0.4);
    const cab = [];
    for (let i = 0; i < n; i++) {
      const u = -m.w / 2 + step * (i + 0.5), cx = m.x + ux * u + m.fx * 0.15, cz = m.z + uz * u + m.fz * 0.15;
      const pivot = new THREE.Group(); pivot.position.set(cx, m.y, cz); pivot.rotation.y = Math.atan2(ux, uz) - Math.PI / 2; g.add(pivot);
      const hinge = new THREE.Group(), body = new THREE.Group(); pivot.add(hinge); hinge.add(body);      // (hinge: at its foot on the side it goes over)
      const b = new THREE.Mesh(new THREE.BoxGeometry(Wc, H, D), steelM); b.position.y = H / 2; body.add(b);
      for (let j = 0; j < 4; j++) { const l = new THREE.Mesh(new THREE.BoxGeometry(Wc + 0.004, 0.012, D * 0.9), lineM); l.position.y = 0.33 * (j + 1); body.add(l); const h = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.025, 0.14), plateM); h.position.set(Wc / 2 + 0.003, 0.33 * j + 0.2, 0); body.add(h); const h2 = h.clone(); h2.position.x = -Wc / 2 - 0.003; body.add(h2); }
      flatten(body);
      const ob = { x0: cx - Math.max(Math.abs(ux) * Wc, Math.abs(m.fx) * D) / 2 - 0.02, x1: cx + Math.max(Math.abs(ux) * Wc, Math.abs(m.fx) * D) / 2 + 0.02, z0: cz - Math.max(Math.abs(uz) * Wc, Math.abs(m.fz) * D) / 2 - 0.02, z1: cz + Math.max(Math.abs(uz) * Wc, Math.abs(m.fz) * D) / 2 + 0.02, y0: m.y, y1: m.y + H, gate: { off: false }, domino: true };
      plan.obstacles.push(ob);
      cab.push({ pivot, hinge, body, ob, u, cx, cz, a: 0, dir: 0, at: -1, fell: false });
    }
    const T = { room: m.room, state: 'ready', t: 0 };
    const Y0 = m.y;
    T.tick = (dt) => {
      if (T.state === 'ready') {
        if (!playing()) return;
        const p = k.pos; let hit = -1;
        cab.forEach((c, i) => { if (hit < 0 && Math.abs(p.y - Y0) < 1.2 && p.x > c.ob.x0 - 0.35 && p.x < c.ob.x1 + 0.35 && p.z > c.ob.z0 - 0.35 && p.z < c.ob.z1 + 0.35 && speed() > 0.4) hit = i; });
        if (hit < 0) return;
        // away from the toy: those on its far side the way it was going, the rest the other way
        const pu = (p.x - m.x) * ux + (p.z - m.z) * uz, side = pu < cab[hit].u ? 1 : -1;
        T.state = 'fall'; T.t = 0; T.used = true;
        cab.forEach((c, i) => { const away = side > 0 ? i >= hit : i <= hit; c.dir = away ? side : -side; c.at = Math.abs(i - hit) * 0.24 + (away ? 0 : 0.12); });
      }
      if (T.state !== 'fall') return;
      T.t += dt; let all = true;
      for (const c of cab) {
        if (T.t < c.at) { all = false; continue; }
        if (!c.ob.gate.off) { c.ob.gate.off = true; k.synth.noise(0.12, { vol: 0.04, lp: 1400 }); }
        const last = c.dir > 0 ? c === cab[cab.length - 1] : c === cab[0], end = last ? Math.PI / 2 : Math.asin(Math.min(1, (step - 0.05) / H)) + 0.12;      // (leaning on the next one down)
        if (c.a < end) {
          c.a = Math.min(end, c.a + dt * (1.2 + c.a * 6));
          c.hinge.position.x = c.dir * Wc / 2; c.body.position.x = -c.dir * Wc / 2; c.hinge.rotation.z = -c.dir * c.a; all = false;
          if (c.a >= end && !c.fell) { c.fell = true; k.synth.noise(0.35, { vol: 0.07, lp: 700 }); k.synth.note(150, 0.25, { type: 'square', vol: 0.02 }); run._puff(c.cx, Y0 + 0.3, c.cz, 0.9, 0x8a8680); if (last) run._shake(0.08, 0.3); }
          // what it comes down on
          const tipX = c.cx + ux * c.dir * Math.sin(c.a) * H, tipZ = c.cz + uz * c.dir * Math.sin(c.a) * H;
          robots((c.cx + tipX) / 2, Y0, (c.cz + tipZ) / 2, 0.9, r => run._down(r, k, 'domino'));
        }
      }
      if (all) T.state = 'down';
    };
    T.rearm = () => { for (const c of cab) { c.a = 0; c.fell = false; c.hinge.rotation.z = 0; c.hinge.position.x = 0; c.body.position.x = 0; c.ob.gate.off = false; } T.state = 'ready'; };
    T.done = () => T.state !== 'ready';
    things.push(T);
  }

  // ================================================================ the Stores: the box trap
  for (const m of mk('boxtrap')) {
    const R = plan.byId[m.room], g = group('box trap', true), Y0 = m.y, top = (R && R.h ? R.h : 5) - 0.1;
    const card = TX.canvas ? null : null;      // (a plain card colour, a tape stripe and a stamp: no texture needed)
    const boxM = std(0xb08850, 0.3, { roughness: 0.9 }), tapeM = std(0xcfae70, 0.35, { roughness: 0.5 }), stampM = std(0x2a2218, 0.1);
    const box = new THREE.Group(); g.add(box);
    const BW = 1.0, BH = 0.72, wall = 0.02;
    for (const [w, h, d, x, y, z] of [[BW, wall, BW, 0, BH, 0], [BW, BH, wall, 0, BH / 2, BW / 2], [BW, BH, wall, 0, BH / 2, -BW / 2], [wall, BH, BW, BW / 2, BH / 2, 0], [wall, BH, BW, -BW / 2, BH / 2, 0]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxM); s.position.set(x, y, z); box.add(s); }
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.004, BW + 0.004), tapeM); tape.position.y = BH + 0.012; box.add(tape);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.004), stampM); st.position.set(0.1, BH * 0.55, s * (BW / 2 + 0.012)); box.add(st); }
    flatten(box);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), std(0xa08a60, 0.3)); g.add(rope);
    const hang = Y0 + 1.05;      // (low enough to be seen from the toy)
    const T = { room: m.room, state: 'up', t: 0, y: hang, under: 0 };
    const put = () => {
      if (T.state === 'up') { box.position.set(m.x, hang + Math.sin(run.t * 1.3) * 0.02, m.z); box.rotation.set(0, Math.sin(run.t * 0.7) * 0.08, 0); rope.visible = true; rope.scale.y = Y0 + top - (hang + BH); rope.position.set(m.x, hang + BH + rope.scale.y / 2, m.z); }
      else rope.visible = false;
    };
    T.tick = (dt) => {
      const v = toy(), p = k.pos;
      if (T.state === 'up') {
        put();
        if (v && playing() && near(m.x, Y0, m.z, 0.5)) { T.state = 'drop'; T.t = 0; T.used = true; k.synth.noise(0.12, { vol: 0.03, lp: 3000 }); }
      } else if (T.state === 'drop') {
        T.t += dt; const e = Math.min(1, (T.t / 0.28) ** 2); box.position.set(p.x, hang + (p.y - 0.02 - hang) * e, p.z); box.rotation.set(0, v ? v.yaw : 0, 0); rope.visible = false;
        if (e >= 1) { T.state = 'on'; T.t = 0; k.synth.noise(0.2, { vol: 0.07, lp: 400 }); run._puff(p.x, p.y + 0.1, p.z, 0.8, 0x9a8a70); }
      } else if (T.state === 'on') {      // over the toy, going where it goes: the robots cannot see it
        T.t += dt; box.position.set(p.x, p.y - 0.02 + Math.abs(Math.sin(run.t * 9)) * Math.min(0.03, speed() * 0.006), p.z); if (v) box.rotation.set(0, v.yaw, 0);
        run.hidden = run.t + 0.3;
        if (k.G.roomId !== m.room || T.t > 30 || (v && v.kind === 'car' && v.air)) { T.state = 'off'; T.t = 0; T.ox = p.x; T.oz = p.z; T.oy = p.y; k.synth.noise(0.15, { vol: 0.03, lp: 1200 }); }
      } else if (T.state === 'off') {      // it slides off behind and lies there, on its side
        T.t += dt; const e = Math.min(1, T.t / 0.45); box.rotation.x = -e * Math.PI / 2; box.position.y = T.oy - 0.02 + (BW / 2 - 0.02) * e * 0;
        if (e >= 1) T.state = 'lying';
      }
    };
    T.rearm = () => { T.state = 'up'; box.rotation.set(0, 0, 0); put(); };
    T.done = () => T.state === 'lying' || T.state === 'off';
    things.push(T);
  }

  // ================================================================ the Situation room: the plan table lights up
  for (const m of mk('plantable')) {
    if (!/^B-sit/.test(m.room)) continue;
    const g = group('plan table'), W = 1024, Hh = 600, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    // (standing up off the table, as a picture of light: its top is above a toy's eye, so a sheet laid on it was never seen)
    const HW = Math.min(2.4, m.w * 0.6), HH = HW * Hh / W;
    const over = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    over.rotation.y = Math.atan2(m.fx, m.fz); over.position.set(m.x, m.y + 0.08 + HH / 2, m.z); over.renderOrder = 4; g.add(over);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(HW, 0.05), add(0.3, 1.4, 0.8)); beam.rotation.copy(over.rotation); beam.position.set(m.x, m.y + 0.06, m.z); beam.visible = false; g.add(beam);
    const stepAt = { x: m.x + m.fx * (m.d / 2 + 0.9), z: m.z + m.fz * (m.d / 2 + 0.9) };
    const plate = new THREE.Mesh(new THREE.CircleGeometry(0.45, 28), add(0.3, 1.5, 0.6)); plate.rotation.x = -Math.PI / 2; plate.position.set(stepAt.x, m.y - 0.88 + 0.03, stepAt.z); g.add(plate);
    // the base, to fit the table: every B- room at its own place
    const B = (plan.rooms || []).filter(r => /^B-/.test(r.id)), bx0 = Math.min(...B.map(r => r.x0)), bx1 = Math.max(...B.map(r => r.x1)), bz0 = Math.min(...B.map(r => r.z0)), bz1 = Math.max(...B.map(r => r.z1));
    const sc = Math.min((W - 60) / (bx1 - bx0), (Hh - 60) / (bz1 - bz0)), X = x => 30 + (x - bx0) * sc, Z = z => 30 + (z - bz0) * sc;
    const route = (run.R && run.R.route) || [], brk = (run.R && run.R.breakers) || [], H = plan.byId['B-hangar'];
    const draw = (t) => {
      cx.clearRect(0, 0, W, Hh); cx.fillStyle = 'rgba(20,70,60,.35)'; cx.fillRect(0, 0, W, Hh); cx.strokeStyle = 'rgba(110,255,200,.6)'; cx.lineWidth = 6; cx.strokeRect(3, 3, W - 6, Hh - 6);
      cx.strokeStyle = 'rgba(90,200,255,.9)'; cx.lineWidth = 4; for (const r of B) cx.strokeRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * sc, (r.z1 - r.z0) * sc);
      cx.setLineDash([14, 10]); cx.lineDashOffset = -t * 40; cx.strokeStyle = 'rgba(110,255,160,.95)'; cx.lineWidth = 12; cx.beginPath();
      route.forEach((q, i) => { if (i) cx.lineTo(X(q.x), Z(q.z)); else cx.moveTo(X(q.x), Z(q.z)); });
      if (H) { const e = route[route.length - 1]; if (e) { cx.lineTo(X(e.x), Z(H.z0 + 2)); cx.lineTo(X((H.x0 + H.x1) / 2), Z((H.z0 + H.z1) / 2)); } }
      cx.stroke(); cx.setLineDash([]);
      if (H) { const q = 0.5 + 0.5 * Math.sin(t * 5); cx.fillStyle = `rgba(110,255,160,${0.5 + 0.5 * q})`; cx.beginPath(); cx.arc(X((H.x0 + H.x1) / 2), Z((H.z0 + H.z1) / 2), 12 + 6 * q, 0, TAU); cx.fill(); }
      brk.forEach((b, i) => { const on = run.st.breakers && run.st.breakers[i]; cx.fillStyle = on ? 'rgba(110,255,160,1)' : `rgba(255,80,60,${0.6 + 0.4 * Math.sin(t * 8)})`; cx.beginPath(); cx.arc(X(b.x), Z(b.z), 9, 0, TAU); cx.fill(); });
      const p = k.pos; cx.fillStyle = 'rgba(255,230,120,1)'; cx.beginPath(); cx.arc(X(p.x), Z(p.z), 7, 0, TAU); cx.fill();
      tex.needsUpdate = true;
    };
    const T = { room: m.room, on: 0, redraw: 0 };
    T.tick = (dt) => {
      const inRoom = k.G.roomId === m.room;
      plate.material.opacity = T.on ? 0.25 : 0.5 + 0.3 * Math.sin(run.t * 3);
      if (!T.on && inRoom && playing() && near(stepAt.x, m.y - 0.88, stepAt.z, 0.7)) { T.on = 1e-3; T.used = true; k.synth.note(660, 0.3, { type: 'sine', vol: 0.02 }); k.synth.note(880, 0.4, { type: 'sine', vol: 0.02, at: 0.12 }); }
      beam.visible = !!T.on;
      if (T.on) { T.on += dt; over.material.opacity = Math.min(0.95, T.on * 1.5); if ((T.redraw -= dt) <= 0) { T.redraw = 0.1; draw(run.t); } }
      if (!inRoom && T.on) { T.on = 0; over.material.opacity = 0; }
    };
    T.rearm = () => {}; T.done = () => false;
    things.push(T);
  }

  // ================================================================ the Laboratory's kit besides: src/labkit.js
  try { things.push(...buildLabKit(run, { group, playing, calm, robots })); } catch (e) { console.warn('lab kit', e); }

  // warm what was built, so its first frame does not wait for shaders
  if (k.G.warm) { for (const c of root.children) if (c.name && /rig|reson|clock|cans|charge|domino|box trap|plan table|shelves|foam/.test(c.name)) { const p = k.G.warm(c); if (p && p.catch) p.catch(() => {}); } }

  // ---- each frame; and each thing put back once the toy has left its room
  return {
    things,
    tick(dt) {
      tickFoam(dt);
      const id = k.G.roomId;
      for (const T of things) {
        if (T.done() && id !== T.room) { if (!T.away) T.away = 0; T.away += dt; if (T.away > 2) { T.away = 0; T.rearm(); } } else T.away = 0;
        T.tick(dt);
      }
    },
    fresh() { for (const T of things) { if (T.reset) T.reset(); T.rearm(); } for (const f of foam) { f.life = 0; f.s.visible = false; } },
    used() { return things.filter(T => T.used).map(T => T.room); },
  };
}
