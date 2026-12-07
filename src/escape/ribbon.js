// Out of Copley's Mrs. Daniel Hubbard (Mary Greene) (Research Center Franke Reading Room): the satin ribbon, tied in its bow.
//
// It is the ribbon of the show (src/life/59787-mrs-daniel-hubbard.js), the one that comes out from under the frame below
// the ribbon hanging at her waist and ties itself into a bow in the air: the same ribbon in the same paint
// (src/life/copley.js), his warm pearl in the light, grey in the half tone, deep where it turns away, its two cut ends
// frayed as his are. A bow of ribbon is a light thing, and out in the rooms it goes on a draught: at about the height of a
// chair seat, turning slowly to and fro as it goes (its face more or less to the eye, as a bow is seen), rocking, its two tails streaming out behind it and fluttering, and settling to
// hang still when the air is still. It never comes to the toy or follows it: a toy behind it is the draught that carries
// it on, home. A robot's lamp on it and the air stops: it sinks a little and hangs, its tails fall straight, and the warm
// light comes up on the satin. It goes home in long smooth touches of his pearl and grey. With "Reduce motion and
// flashing" on it turns, rocks and flutters half as much. It leaves nothing behind it.
//
// One draw call: the ribbon, laid every frame from the bow's line (a hundred and ten points along it).

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { ribbon, bow, bowShade, HW } from '../life/copley.js';
import { LOWMEM } from '../budget.js';

const NS = LOWMEM ? 90 : 110, S = 1.1, H = 0.52;      // points along it, its size (the show's is 1.25), its knot's height above the floor
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _w = new THREE.Vector3();

escapeFor(59787, {
  name: 'the ribbon', tag: 'RIBBON',
  line: 'A ribbon is out.',
  back: 'The ribbon is home.',
  count: 1, speed: 0.36, herd: 0.8, radius: 0.34, height: 0.8, need: 0.45, rest: [3, 7], react: 'still', hold: 1.8, shade: 1.4, chips: 25,
  colors: ['#dcd8c8', '#c2bdab', '#8a8474', '#3e3427', '#f0ede2', '#a39c8a'],
  mark: { cell: CELL.dab, w: [0.012, 0.02], long: [2.2, 3.2], turn: 0, jit: 0.4 },      // (his touch on satin is smooth and long, along the fold)
  parts(E) { return [{ x: E.x, y: E.y + H - 0.08, z: E.z, r: 0.3, ry: 0.26 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, col = h => (pal ? pal.near(h, 0.05) : new THREE.Color(h));
    const R = B.R = ribbon(NS, col, 'hubbard-esc');
    R.u.uSun.value.set(-0.4, 0.75, 0.52).normalize(); R.u.uView.value = 1; R.u.uCrease.value = 0.3; R.u.uSoft.value = 0.08;      // (lit as he lights it, from the upper left as you see it, whichever way it turns; its creases soft, as the show's are in flight)
    const b = B.b = bow(1, NS);
    B.ds = (b.len * S) / (NS - 1);
    for (let i = 0; i < NS; i++) { R.AO[i * 2] = bowShade(b.P[i * 3], b.P[i * 3 + 1], b.P[i * 3 + 2]); R.AO[i * 2 + 1] = bowShade(b.P[i * 3], b.P[i * 3 + 1], b.P[i * 3 + 2], true); }
    B.k = 0; B.head = E.yaw; B.spin = 0; B.lit = 0; B.face = null;
    R.mesh.matrixAutoUpdate = false;
    group.add(R.mesh);
  },

  pose(E, dt, k) {
    const B = E.build, R = B.R, b = B.b, t = E.t, calm = E.calm ? 0.5 : 1;
    const going = E.v > 0.04 && E.lit < 0.02 ? 1 : 0;
    B.k += (going - B.k) * Math.min(1, dt * (going ? 1.6 : 0.8)); const g = sm(B.k);
    B.lit += ((E.lit > 0.02 ? 1 : 0) - B.lit) * Math.min(1, dt * 1.5); const lit = sm(B.lit);
    if (E.v > 0.04) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * 1.8);
    B.spin += dt * (0.25 + 0.35 * g) * calm * (1 - 0.8 * lit);      // (it turns slowly to and fro on the air, and hardly at all in a lamp)
    const cam = k && k.G && k.G.camera ? k.G.camera.position : null, want = cam ? Math.atan2(cam.x - E.x, cam.z - E.z) : B.head;      // (and it hangs with its face more or less to the eye, as a bow is seen, so its loops are never seen end on as tubes)
    if (B.face == null) B.face = want; else B.face += wrap(want - B.face) * Math.min(1, dt * 0.7);
    const yaw = B.face + 0.55 * Math.sin(B.spin);
    _e.set(calm * (0.05 * Math.sin(t * 0.73) + 0.07 * g * Math.sin(t * 1.9)), yaw, calm * 0.06 * Math.sin(t * 1.1 + 0.6) * (1 - lit), 'YXZ');
    _q.setFromEuler(_e);
    const bx = -Math.cos(B.head), bz = Math.sin(B.head), sx = -bz, sz = bx;      // (behind it, the way it is going; and across)
    const y0 = H - 0.07 * lit + (0.03 * g + 0.012) * Math.sin(t * 1.15) * calm;
    const P = R.P, W = R.W, G = R.G;
    for (let i = 0; i < NS; i++) {
      const o = i * 3, ly = b.P[o + 1];
      const lx = b.P[o], lp = Math.abs(lx) > 0.03 && ly > -0.05 ? Math.min(1, Math.abs(lx) / 0.17) : 0;      // (a loop: kept flatter than in the show, so it never reads as a tube, and breathing softly on the air so it never holds a hard fold)
      const lz = b.P[o + 2] * (1 - 0.65 * lp) + lp * (0.01 + 0.006 * g) * calm * Math.sin(t * 2.9 + (lx > 0 ? 1.3 : 0) + lx * 8), ly2 = ly + lp * 0.008 * calm * Math.sin(t * 2.2 + lx * 11);
      _p.set(lx * S, ly2 * S, lz * S).applyQuaternion(_q); _w.set(b.W[o], b.W[o + 1], b.W[o + 2]).applyQuaternion(_q);
      const d = Math.max(0, -ly - 0.045) / 0.3;      // (how far down a tail this point is)
      if (d > 0) {
        const e = Math.pow(d, 1.2), f = Math.sin(t * 6.3 * calm - d * 5.0 + (ly < 0 && b.P[o] > 0 ? 1.7 : 0));
        const back = (0.2 * g + 0.02 * (1 - lit)) * e, up = 0.09 * g * e * e, fl = (0.035 * g + 0.008 * (1 - lit)) * calm * e * f;
        _p.x += bx * back + sx * fl; _p.z += bz * back + sz * fl; _p.y += up;
      }
      P[o] = _p.x; P[o + 1] = _p.y + y0; P[o + 2] = _p.z; W[o] = _w.x; W[o + 1] = _w.y; W[o + 2] = _w.z; G[i] = b.G[i];
    }
    R.u.uFront.value.set(0, 0, 1).applyQuaternion(_q);      // (the group is not turned: the bow's own turn is all there is)
    R.write(B.ds, HW * S, 0.04);
    R.u.uLift.value = 0.1 * lit;
  },

  hide(L, Sp) { if (Sp && Sp.mesh) { Sp.mesh.visible = false; Sp.out = performance.now(); if (Sp.su) Sp.su.uSh.value.w = 0; } },      // the show, while it is out: no ribbon comes, only his weather under the picture

  voice(E, k, vol) { if (E.v > 0.05 && E.lit < 0.02 && Math.random() < 0.5) k.synth.noise(0.35, { vol: 0.004 * vol, lp: 2600 }); },      // the satin, a whisper now and then as it goes
});
