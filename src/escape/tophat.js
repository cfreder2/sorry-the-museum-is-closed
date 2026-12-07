// Out of Mount's Bar-room Scene (Gallery 161): the dark beaver hat off the floor, out on its own.
//
// It is the one that lies on its side by the chair at the left of the picture, the hat of the man in the long pale
// coat, who has taken it off (src/life/30709-bar-room-scene.js, where it rolls round and stands itself up). Out in the
// building it does what a tall hat on its side does: it rolls on the edge of its brim, round and round towards its
// crown, lolloping a little as the brim's curl comes under it, and when it slows it goes up on its brim, round and
// round faster, rattling, and stands, as a hat set down on a table. Then, after a while, it tips over and is off again.
// Nothing carries it and it is not blown: it rolls as a hat rolls, at a walk, along the floor, never higher than the
// toy. Drive up behind it and it rolls home in front of the toy. A robot's lamp on it and it stops and stands where it
// is. It is the show's own hat (the same shape, the same touches of paint, his light from the upper left painted into
// it), made two and a half times life, as it is in the show: as tall as the toy's mast when it stands.
//
// It leaves no mark: nothing behind it on the floor. One draw call.

import * as THREE from 'three';
import { escapeFor, col, TAU, CELL } from './kit.js';
import { rng } from '../paintlife.js';
import { hatGeometry, hatMaterial, HAT } from '../life/30709-bar-room-scene.js';

const PI = Math.PI;
const TIP = 0.3, SETTLE = 1.7, UP = 0.36;             // seconds: going over onto its side; coming up onto its brim and down
                                                      // flat (UP of it the coming up)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0), _X = new THREE.Vector3(1, 0, 0);

escapeFor(30709, {
  name: 'the top hat', tag: 'TOP HAT',
  line: 'A top hat is out.',
  back: 'The top hat is home.',
  count: 1, speed: 0.42, herd: 0.7, radius: 0.36, height: 0.5, need: 0.45, rest: [3, 7], react: 'still', hold: 2.2, shade: 1.4, chips: 30,
  colors: ['#1d1814', '#2a231d', '#463f35', '#5a584c', '#36302a', '#56402b'],
  // his soft touch, a little long, as on the crown
  mark: { cell: CELL.dab, w: [0.016, 0.026], long: [1.6, 2.4], turn: 0, jit: 0.8 },
  parts(E) { const B = E.build, m = B && B.mesh, h = m ? m.position.y : HAT.R; return [{ x: E.x + (m ? m.position.x : 0), y: E.y + Math.max(0.2, h), z: E.z + (m ? m.position.z : 0), r: 0.3, ry: 0.24 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = rng(30709), c = (h, k = 0.15) => col(pal, h, k);
    // his light, painted in: from above and to one side, as a gallery's lamps fall
    const Ld = new THREE.Vector3(-0.45, 0.8, 0.4).normalize();
    const m = B.mesh = new THREE.Mesh(hatGeometry(R), hatMaterial(c, Ld, { floorY: E.y }));
    m.scale.setScalar(HAT.S); m.renderOrder = 6; group.add(m);
    B.R = R; B.mode = 'stand'; B.t = 0; B.psi = R() * TAU; B.sig = 0; B.phi = 0; B.still = 0; B.ts = 1; B.w = 0; B.from = null; B.taps = 0; B.ox = B.oz = 0; B.p0 = { x: 0, z: 0, c: 1, phi: 0 };
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, calm = E.calm, going = E.v > 0.05;
    const U = m.material.userData.u; U.uFloor.value = E.y; U.uLamp.value = Math.min(1, E.lit || 0);
    B.still = going ? 0 : B.still + dt;
    const hx = Math.sin(E.yaw), hz = Math.cos(E.yaw);
    // its crown to one side of the way it goes (the side it fell to), and that is the way it turns
    const cx = B.ts > 0 ? hz : -hz, cz = B.ts > 0 ? -hx : hx, want = Math.atan2(cx, cz);
    // (going over, or coming up, it turns over the edge of its brim on the floor, which stays where it is: so the middle of
    // its brim moves, by this, from where it was when it began; B.ox, B.oz: where that middle is from E, the kit's point)
    const pivot = () => { const c = Math.cos(B.phi) - B.p0.c; B.ox = B.p0.x - Math.sin(B.psi) * HAT.R * c; B.oz = B.p0.z - Math.cos(B.psi) * HAT.R * c; };
    const from = () => { B.p0 = { x: B.ox, z: B.oz, c: Math.cos(B.phi), phi: B.phi }; };
    if (B.mode === 'stand') {
      if (going) {
        // over it goes, to one side of the way it is to roll; standing, its yaw and its spin are traded (the same hat)
        B.mode = 'tip'; B.t = 0; B.ts = B.R() < 0.5 ? 1 : -1; from();
        const w = Math.atan2(B.ts > 0 ? hz : -hz, B.ts > 0 ? -hx : hx); B.sig += wrap(B.psi - w); B.psi = w;
      }
    } else if (B.mode === 'tip') {
      B.t += dt;
      B.psi += wrap(want - B.psi) * Math.min(1, dt * 8);
      B.phi = B.p0.phi + (HAT.LIE - B.p0.phi) * sm(B.t / TIP); pivot();
      if (B.t >= TIP) B.mode = 'roll';
    } else if (B.mode === 'roll') {
      const p0 = B.psi;
      B.psi += wrap(want - B.psi) * Math.min(1, dt * 6); B.phi = HAT.LIE;
      B.sig += B.ts * E.v * dt / HAT.R;
      if (dt > 0) B.w = B.w * 0.8 + 0.2 * wrap(B.psi - p0) / dt;
      // (rolling, it comes back over the kit's point, no faster than a quarter of a metre a second)
      const o = Math.hypot(B.ox, B.oz), q = o > 1e-4 ? Math.max(0, o - 0.25 * dt) / o : 0; B.ox *= q; B.oz *= q;
      if (B.still > 0.25) { B.mode = 'settle'; B.t = 0; from(); B.from = { psi: B.psi, sig: B.sig, w: Math.abs(B.w) > 0.2 ? B.w : 0.6 * B.ts }; B.taps = 0; B.landed = false; B.calmS = calm; }
    } else if (B.mode === 'settle') {
      // two beats, as in the show: up onto its brim, over the edge of it on the floor, to a lean; then round on that edge,
      // faster and faster, leaning less and less, rattling, and down flat
      B.t += dt; const x = Math.min(1, B.t / SETTLE), lean = B.calmS ? 0.2 : 0.3, cam = k.G.camera.position, near = Math.max(0, 1 - Math.hypot(cam.x - E.x, cam.z - E.z) / 7);
      if (x < UP) { B.phi = HAT.LIE + (lean - HAT.LIE) * sm(x / UP); pivot(); }
      else {
        const xb = (x - UP) / (1 - UP);
        if (!B.landed) { B.landed = true; if (near > 0.05 && dt > 0) k.synth.note(160, 0.09, { type: 'sine', vol: 0.014 * near, attack: 0.002 }); }
        B.phi = lean * Math.pow(1 - xb, 0.8);
        B.psi = B.from.psi + Math.sign(B.from.w) * TAU * (B.calmS ? 0.5 : 1) * (xb * xb + 1.6 * xb * xb * xb);
        // (the rattle of its brim, each time its low side comes round: heard only near it)
        const n = Math.floor(Math.abs(B.psi - B.from.psi) / PI);
        if (n > B.taps) { B.taps = n; if (near > 0.05 && dt > 0) k.synth.note(200 + 40 * x, 0.06, { type: 'sine', vol: (B.calmS ? 0.005 : 0.009) * (0.4 + x) * near, attack: 0.002 }); }
      }
      if (x >= 1) B.mode = 'stand', B.phi = 0;
      else if (going) { B.mode = 'tip'; B.t = 0; from(); }
    }
    // where it is: the middle of its brim over the floor, as high as its brim's edge holds it
    const R = B.mode === 'roll' ? HAT.reach(B.sig) : HAT.R, sp = Math.sin(B.phi);
    m.position.set(B.ox, Math.max(0, R * sp) + 0.0045 * HAT.S * (1 - Math.min(1, sp * 4)) + 0.006, B.oz);
    _qa.setFromAxisAngle(_Y, B.psi); _qb.setFromAxisAngle(_X, B.phi); _qc.setFromAxisAngle(_Y, B.sig);
    m.quaternion.copy(_qa).multiply(_qb).multiply(_qc);
  },

  // The show, while it is out: his floor is laid and nothing is on it.
  hide(L, Sp) { Sp.hidden = true; if (Sp.hat) Sp.hat.visible = false; if (Sp.fu) Sp.fu.uHat.value.w = 0; },

  // the soft roll of felt on the floor while it goes; a small knock of its brim when it is standing
  voice(E, k, vol) {
    if (E.lit > 0.02) return;
    if (E.v > 0.05) k.synth.noise(0.8, { vol: 0.011 * vol, lp: 230 });
    else k.synth.note(170, 0.08, { type: 'sine', vol: 0.012 * vol, attack: 0.003 });
  },
});
