// Out of John Smibert's Richard Bill (the Research Center's Franke Reading Room): his ship, with a round of the calm she
// lies on. She is the show's own ship (src/life/49702-richard-bill.js): a merchantman of three masts, a warm grey-brown
// hull, the stern gilded round its windows, her yards braced round, the fore topsail, the main course and the main
// topsail set, a lateen on the mizzen, a long pennant at the main. Her water is his calm water out of the window, a
// round of it about her, glassy, with the evening light in it and her reflection hanging in it, broken by its edge.
//
// She is becalmed, as she is in the picture: left to herself she lies on her calm, sails hanging, and now and then a
// breath of air takes her a little way (her sails fill a little, her water ruffles, her reflection breaks up) and drops
// her again. She has no air of her own: the toy brings it. Come up behind her and the round of water darkens and
// ruffles, her sails fill, she leans, and she ghosts on ahead of it, with a wave at her bow and a wake; stop, and the
// air goes out of her: the sails fall in and hang, she stands up, the water goes still and her reflection comes back.
// That is how she is herded home. Under a robot's lamp she is becalmed where she is (the lamp brings no air), and goes
// home in his soft strokes. Her wake lies behind her a little while, his grey-blue strokes on the floor, and fades.
// Nobody is aboard: there is nobody to be seen on her in the picture, and no person is ever one of these.
//
// Two draw calls: her (one mesh: hull, spars, rigging, the four sails and his touches on them, the sails and the
// pennant shaped in the vertex shader from a few numbers a frame) and her water (one flat round, one shader: the show's
// sea, in its round form). Her water's two small textures and the picture of her side it reflects are painted once
// when she is given a body.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';
import { HULL, shipGeometryJob, shipUniforms, shipMaterial, seaTexturesJob, paintSide, seaUniforms, seaMaterial } from '../life/49702-richard-bill.js';

const S = 1.2;                                     // (the show's ship, a little smaller: she goes through doorways)
const SEA_R = 0.62, BRACE = 0.6;
// his water: the calm's grey-blue, its lighter skin, the evening in it
const WATER = ['#56676b', '#617275', '#6d7d7d', '#7b8986'], WHITE = '#d8d2bd';
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
// a generator run a few milliseconds at a time, the rest of the frame left to the game (her body is made between frames)
async function run(gen) { let r; do { const t0 = performance.now(); do r = gen.next(); while (!r.done && performance.now() - t0 < 4); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done); return r.value; }

escapeFor(49702, {
  name: 'the ship', tag: 'SHIP',
  line: 'The ship is out.',
  back: 'The ship is home.',
  count: 1, speed: 0.14, herd: 0.42, radius: 0.7, height: 0.7, need: 0.55, rest: [3, 8], react: 'still', hold: 1.6, chips: 25,
  colors: ['#4e3d2c', '#6b5a46', '#8a7559', '#c9a052', '#d6c495', '#bfae84', '#56676b', '#7b8986', '#cdb497'],
  // his soft, smooth touches (he blends more than he strokes): short, round-ended, laid along the way she goes
  mark: { cell: CELL.dab, w: [0.018, 0.028], long: [1.6, 2.4], turn: Math.PI / 2, jit: 0.4 },
  parts(E) {
    const y = (E.build && E.build.yaw) || E.yaw || 0, fx = Math.sin(y), fz = Math.cos(y);
    return [{ x: E.x, y: E.y + 0.06 * S, z: E.z, r: 0.27 * S, ry: 0.07 * S }, { x: E.x + fx * 0.02, y: E.y + 0.3 * S, z: E.z + fz * 0.02, r: 0.17 * S, ry: 0.22 * S }];
  },

  async build(E, L, { group, pal }) {
    const R = rng(49702 * 3 + 1), CC = new Map(), B = E.build;
    const c = (h, a = 0.14) => { const k = h + '|' + a; let q = CC.get(k); if (!q) CC.set(k, q = pal ? pal.near(h, a) : new THREE.Color(h)); return q.clone(); };
    // her: the show's ship
    B.su = shipUniforms();
    const m = B.mesh = new THREE.Mesh(await run(shipGeometryJob(c, R, { low: true })), shipMaterial(B.su, { glow: 0.45 }));
    m.scale.setScalar(S); m.frustumCulled = false; group.add(m);
    // her water: the show's sea, a round of it
    const tex = await run(seaTexturesJob(c, { low: true, seed: 49703 }));
    await new Promise(res => setTimeout(res, 0));
    tex.side = paintSide(c);
    for (const t of [tex.sea, tex.chop, tex.side]) t.userData.own = true;
    const u = B.u = seaUniforms(null, tex, c);
    const g = new THREE.PlaneGeometry(SEA_R * 2.2, SEA_R * 2.2); g.rotateX(-Math.PI / 2);
    const sea = B.sea = new THREE.Mesh(g, seaMaterial(u, 'smibert-sea-round')); sea.renderOrder = 5; sea.frustumCulled = false; group.add(sea);
    u.uDisc.value.set(E.x, E.z, SEA_R, 1); u.uShip.value.set(E.x, E.z, E.yaw, 1);
    B.yaw = E.yaw; B.fill = 0; B.ruff = 0; B.heel = 0; B.puff = 0; B.puffT = 3 + 4 * R(); B.R = R; B.wide = 1;
    // where her stern has been, for her wake
    B.wake = Array.from({ length: 8 }, () => new THREE.Vector2(E.x, E.z)); B.wd = 0;
  },

  onPlace(E) { const B = E.build; if (B && B.wake) for (const w of B.wake) w.set(E.x, E.z); },

  pose(E, dt, k) {
    const B = E.build, u = B.u, su = B.su, t = E.t, calm = E.calm, lit = sm(E.lit / 0.4);
    // ("Reduce motion" eases in and out, so switching it moves nothing at once)
    B.cm = B.cm == null ? (calm ? 1 : 0) : B.cm + ((calm ? 1 : 0) - B.cm) * Math.min(1, dt * 2); const cm = B.cm;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 2.2);
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
    // now and then a breath of air of her own, if she is left alone (and never under a lamp)
    if (dt > 0) { B.puffT -= dt; if (B.puffT <= 0) { B.puffT = 6 + 6 * B.R(); B.puff = 1; } B.puff = Math.max(0, B.puff - dt / 2.4); }
    const going = sm(E.v / 0.22), want = Math.max(going, 0.35 * Math.sin(Math.PI * B.puff)) * (1 - lit) * (E.state === 'going' ? 0 : 1);
    B.fill += (want - B.fill) * Math.min(1, dt * (want > B.fill ? 1.4 : 0.9));
    B.ruff += (want * 0.85 - B.ruff) * Math.min(1, dt * (want > B.ruff ? 1.2 : 0.6));
    // her sails: each a little after the last as the air comes and goes
    const f4 = su.uFill.value, fl = B.fill;
    f4.set(sm(fl * 1.15), sm(fl * 1.05 - 0.05), sm(fl * 1.1 - 0.02), sm(fl - 0.08) * 0.8);
    const slat = (1 - cm) * (1 - fl) * 0.4 * (0.6 + 0.4 * Math.sin(t * 0.7));
    // (the air comes from astern of her, a little on one side: it is the toy's)
    su.uSh.value.set(BRACE, t * 0.32, slat, 0.35 * fl);
    su.uPen.value.set(0.3, 0.95, fl, 0);
    B.heel += (-0.06 * fl * (1 - 0.4 * cm) - B.heel) * Math.min(1, dt * 1.8);
    const still = 1 - fl, rock = (1 - cm) * 0.012 * Math.sin(t * 1.1) * still, pitch = (1 - cm) * 0.006 * Math.sin(t * 0.8 + 1) * still - 0.02 * going;
    // (her group stands where she is, and is scaled as she comes out: what is in it is placed from her middle)
    B.mesh.position.set(0, 0.016 * S + (1 - cm) * 0.0025 * Math.sin(t * 1.3) * still, 0);
    B.mesh.quaternion.setFromEuler(_e.set(pitch, B.yaw, B.heel + rock, 'YXZ'));
    // her water: with her; drawn in where the way is narrow (a doorway, past a case); draining as she goes home
    B.wide += ((0.62 + 0.38 * sm(((E.clear == null ? 1 : E.clear) - 0.5) / 0.5)) - B.wide) * Math.min(1, dt * 1.5);
    const em = E.emerge == null ? 1 : sm(E.emerge);
    u.uGrow.value = B.wide * (1 - 0.25 * lit) * (1 - sm(E.gone / 0.9)) * em;
    B.sea.position.set(0, 0.014, 0); u.uY.value = E.y + 0.014;
    u.uDisc.value.set(E.x, E.z, SEA_R, 1);
    u.uShip.value.set(E.x, E.z, B.yaw, 1 - E.gone);
    u.uRuff.value = B.ruff; u.uWakeK.value = going * (1 - E.gone);
    B.wt = (B.wt ?? t) + dt * (1 - 0.5 * cm); u.uT.value = B.wt;
    // her wake: back along where her stern has been
    const sx = E.x - fx * HULL.bow * S, sz = E.z - fz * HULL.bow * S, w = B.wake;
    w[0].set(sx, sz);
    if (Math.hypot(w[0].x - w[1].x, w[0].y - w[1].y) > 0.085) { for (let i = 7; i > 1; i--) w[i].copy(w[i - 1]); w[1].copy(w[0]); }
    for (let i = 1; i < 8; i++) { const d = Math.hypot(w[i].x - sx, w[i].y - sz); if (d > SEA_R * 1.1) w[i].lerp(w[0], 1 - SEA_R * 1.1 / d); }
  },

  // The show, while she is out: the sea comes out without her, and the calm comes over it (the show reads this when it
  // starts; set here too in case she gets out while it is playing).
  hide(L, Sp) { Sp.noShip = true; },

  // her wake, left lying on the floor: a few of his calm's strokes across the way she went, which fade
  trail(E) { if (!E.build || E.build.fill < 0.3) return null; const w = Math.random() < 0.1; return { color: w ? WHITE : WATER[Math.floor(Math.random() * WATER.length)], size: 0.026 + Math.random() * 0.012, long: 3, cell: CELL.dab, every: LOW ? 0.16 : 0.1, life: 4, turn: Math.PI / 2 + (Math.random() - 0.5) * 0.4, dx: (Math.random() - 0.5) * 0.3, dz: (Math.random() - 0.5) * 0.3 }; },

  // becalmed: a creak of a yard, the water lapping at her; going, the water at her stem
  voice(E, k, vol) {
    const soft = E.calm ? 0.5 : 1, B = E.build;
    if (B && B.fill > 0.4) { k.synth.noise(0.45, { vol: 0.012 * vol * soft, lp: 2400 }); k.synth.noise(0.3, { vol: 0.008 * vol * soft, lp: 1600, at: 0.5 }); return; }
    k.synth.noise(0.9, { vol: 0.012 * vol * soft, lp: 520 });
    if (Math.random() < 0.5) k.synth.note(185, 0.35, { type: 'triangle', vol: 0.012 * vol * soft, to: 168, at: 0.4, attack: 0.08 });
  },
});
