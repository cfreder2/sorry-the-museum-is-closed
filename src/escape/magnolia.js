// Out of Martin Johnson Heade's Magnolias on Light Blue Velvet Cloth (Gallery 262): the open magnolia, on its two leaves.
//
// It is the wide-open flower that lies on the velvet in the show (src/life/100829-magnolias.js), the one in the middle of
// his picture with its pale green cone standing in its cup: the same flower by the same hand (src/life/magnolia.js), a
// little smaller than in the show and still as big as a hat, so it can be seen from across a room. A cut magnolia lies on
// its own leaves, and on the boards it goes on them as a leaf goes on still water: it slides, slowly, turning a little as
// it goes, its leaves under it like a raft, and rocks to rest. While it wanders in the dark rooms it is a little less than wide open;
// in a robot's lamp it stops where it is and opens wide to the light, as a magnolia opens to the morning. It never comes
// to the toy or follows it: a toy behind it is the draught that slides it on, home. It goes home in small smooth
// touches of his white, cream and green. With "Reduce motion and flashing" on it turns and rocks half as much and opens
// and closes more slowly. It leaves nothing behind it.
//
// One draw call: the flower's nine tepals (shaped on the GPU from how open they are), its cone and stamens, two leaves.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { bloom, leaf, merge, pose, rod, material, aim } from '../life/magnolia.js';

const SIZE = 0.25;                                   // its outer tepals' length (the show's is 0.34)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _ax = new THREE.Vector3(), _p = new THREE.Vector3();

escapeFor(100829, {
  name: 'the magnolia', tag: 'MAGNOLIA',
  line: 'A magnolia is out.',
  back: 'The magnolia is home.',
  count: 1, speed: 0.32, herd: 0.7, radius: 0.26, height: 0.28, need: 0.4, rest: [3, 8], react: 'still', hold: 1.8, shade: 1.3, chips: 25,
  colors: ['#f1ebd6', '#ddd6bf', '#bdb8a2', '#a9ab6c', '#5c6152', '#aab874', '#3e5a22', '#22381a'],
  // his touch is smooth and close: small soft dabs
  mark: { cell: CELL.dab, w: [0.012, 0.02], long: [1.2, 1.6], turn: 0, jit: 0.8 },
  parts(E) { return [{ x: E.x, y: E.y + 0.1, z: E.z, r: 0.22, ry: 0.1 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build;
    const col = (h, a = 0.06) => (pal ? pal.near(h, a) : new THREE.Color(h));
    const parts = [...bloom(0, SIZE, 0.31)];
    // its two leaves, fore and aft, both glossy side up (a rusty back down there reads as a stain on the boards); and the stub of its stalk between
    parts.push(leaf(pose(0.0, 0.012, 0.03, -Math.PI / 2, 0.05, 0.08), 0.42, 0.18, { fold: 0.2, arch: 0.04, twist: 0.2 }));
    parts.push(leaf(pose(0.0, 0.016, -0.02, Math.PI / 2 + 0.25, 0.06, 0.1), 0.38, 0.17, { fold: 0.2, arch: 0.05, twist: -0.25 }));
    parts.push(rod([[0, 0.02, -0.05], [0, 0.035, -0.015], [0, 0.05, 0.0]], 0.007, 6, 5, 2, 0, 2));
    const m = material({ nb: 1, col, cloth: false, key: 'heade-esc' }), u = m.userData.u;
    u.uSun.value.set(-0.35, 0.82, 0.45).normalize(); u.uLight.value = 1; u.uFront.value = 9; u.uLx.value.set(0, 0, 0);
    B.u = u; B.o = 0.92; B.spin = 0; B.head = E.yaw; B.k = 0;
    aim(u.uBM.value[0], _p.set(0, 0.05, 0.0), _ax.set(0, 1, 0.25), 0.5);      // (its face a little to one side: as it turns, it shows its cup and its cone)
    u.uOp.value[0].set(0.92, 0.92, 0.92, 1);
    const mesh = B.mesh = new THREE.Mesh(merge(parts), m); mesh.frustumCulled = false; mesh.renderOrder = 6;
    // (its own shader paints his light into it; the kit's guard is put on it with the rest)
    group.add(mesh);
  },

  pose(E, dt, k) {
    const B = E.build, m = B.mesh, t = E.t, calm = E.calm, lit = E.lit > 0.02, u = B.u;
    const going = E.v > 0.04 ? 1 : 0;
    B.k += (going - B.k) * Math.min(1, dt * (going ? 2.2 : 1.2)); const g = sm(B.k);
    if (E.v > 0.04) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * 1.5);
    // it turns slowly as it slides (a flower on a draught), and rocks on its leaves
    B.spin += dt * E.v * (calm ? 0.6 : 1.3);
    const rock = (calm ? 0.5 : 1) * (0.05 * g * Math.sin(t * 1.6) + 0.025 * Math.sin(t * 0.7 + 1));
    _e.set(rock * 0.6, B.head + B.spin, rock, 'YXZ'); m.quaternion.setFromEuler(_e);
    m.position.set(0, 0.004 + 0.004 * g * Math.abs(Math.sin(t * 1.6)), 0);
    // how open: a little closed in the dark rooms, wide in a lamp's light; eased, never a jump
    const want = lit ? 1.06 : E.led > 0 ? 0.96 : 0.92 - 0.05 * g;
    B.o += (want - B.o) * Math.min(1, dt * (calm ? 0.5 : 0.9));
    const o = u.uOp.value[0]; o.set(B.o, Math.max(0, B.o * 1.04 - 0.04), Math.max(0, B.o * 1.08 - 0.1), calm ? 0.4 : 1);
    u.uT.value = t * (calm ? 0.5 : 1);
  },

  // The show, while it is out: the bud opens alone on the velvet.
  hide(L, Sp) { if (Sp.u) { Sp.u.uVis.value.x = 0; Sp.u.uOcc.value[0].w = 0; } },

  // the faintest hush of its leaves on the boards as it slides
  voice(E, k, vol) { if (E.v > 0.05 && E.lit < 0.02 && Math.random() < 0.6) k.synth.noise(0.18, { vol: 0.004 * vol, lp: 1800 }); },
});
