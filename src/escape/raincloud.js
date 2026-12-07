// Out of Ghasi's Maharana Bhim Singh in Procession (Gallery 142): the little rain cloud.
//
// The show (src/life/49195-bhim-singh-in-procession.js) brings his sky out round the picture: six heaps of his indigo,
// scalloped and curled in gold, raining his fine silver rain. The smallest of them can get away. Nothing else on the page
// leaves it: the people are the court of Mewar and stay in the procession; the cheetah and the falcon are held on a lead
// and a glove, and to have either loose and herded home would act out its catching; the parasol, the standards and the
// sun disc are the state's and the clan's. A cloud is nobody's.
//
// Out in the rooms it is the same cloud, the same flat card cut from his sheet (src/life/ghasi.js), turned to the eye,
// at about the height of a table, well under every picture and over the toy's head. It drifts slowly, rocking a little,
// and where it stops it rains: a short shower of his straight silver lines and the small rings they make on the floor,
// right under it and nowhere else. Going, it lets only a few drops fall, slanting back the way it came. It does not
// follow or come to anyone. A robot's lamp on it and it stops where it is and its rain stops, and the warm light catches
// the gold round its scallops. The toy coming up behind it sends it home, drifting, and in under its frame.
//
// It leaves nothing behind it: the rain is gone where it lands (the floor is not wet, the paintings are not touched:
// it keeps clear floor all round it, and the guard keeps every drop off every canvas). It keeps away from the gods in
// this room and the next (their works are quiet works in src/escapes.js), and if it is brought past one on its way home
// it holds its rain within 3 m of it. Its sound is its own rain, a soft patter now and then, which carries a little
// through a wall. With "Reduce motion and flashing" on it rocks half as much.
//
// Two draw calls: its card, and its rain.
import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { LOWMEM } from '../budget.js';
import { Cards, rainMesh, rect, sheetNow } from '../life/ghasi.js';

const H = 0.98, W = 0.8;                      // its middle above the floor; its card's width (the heap is a little narrower)
// the gods in Galleries 142 and 141 (their works are quiet works in src/escapes.js)
const GODS = [13853, 101031, 146556, 148358, 148369, 151082, 142517, 24548, 153244, 130706, 99489, 130604, 153539];
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

escapeFor(49195, {
  name: 'the rain cloud', tag: 'RAIN CLOUD',
  line: 'A rain cloud is out.',
  back: 'The cloud is home.',
  count: 1, speed: 0.32, herd: 0.85, radius: 0.5, height: 1.35, need: 0.55, rest: [5, 10], react: 'still', hold: 1.8, shade: 1.1, chips: 30,
  colors: ['#16234a', '#101a3a', '#2c4579', '#5b7bb4', '#d6b25a', '#f2dea0'],
  // his indigo, laid on thick: soft dabs
  mark: { cell: CELL.dab, w: [0.025, 0.045], long: [1.0, 1.4], turn: 0, jit: 1.4 },
  parts(E) { const B = E.build || {}; return [{ x: E.x, y: E.y + (B.y == null ? H : B.y), z: E.z, r: W * 0.4, ry: W * 0.22 }]; },

  async build(E, L, { group }) {
    const B = E.build;
    const tex = sheetNow(LOWMEM);
    const C = B.C = new Cards(1, tex);
    C.set(0, [E.x, E.y + H, E.z, 1], rect('cloud5'), [W, W * 0.75, 0, 0], [0, 1, 1, 0]); C.flush(true);
    C.mesh.renderOrder = 6; group.add(C.mesh);
    const rain = B.rainM = rainMesh(LOWMEM ? 40 : 64, 1, 49195 * 3);
    const u = B.ru = rain.material.userData.u;
    u.uFloor.value = E.y; rain.renderOrder = 7; group.add(rain);
    // (the gods in this room and the next: near one it holds its rain, wherever it is being taken)
    B.gods = ((L.k && L.k.museum && L.k.museum.arts) || []).filter(a => GODS.includes(a.work.id)).map(a => [a.x, a.z]);
    B.t = 0; B.rain = 0; B.lit = 0; B.y = H; B.dir = new THREE.Vector3(1, 0, 0); B.side = new THREE.Vector3(0, 0, 1); B.lean = 0;
  },

  pose(E, dt) {
    const B = E.build, C = B.C, u = B.ru, calm = E.calm, moving = E.v > 0.05;
    B.t += dt;
    const t = B.t, rock = calm ? 0.5 : 1;
    // where it stops it rains; going it lets a few drops fall; in a lamp, or coming apart, none
    let near = false; for (const g of B.gods) if (Math.hypot(g[0] - E.x, g[1] - E.z) < 3) { near = true; break; }
    const want = E.lit > 0.02 || E.gone > 0 || near ? 0 : moving ? (E.led ? 0.12 : 0.22) : 1;
    B.rain += (want - B.rain) * Math.min(1, dt * (want > B.rain ? 0.9 : 3));
    B.lit += ((E.lit > 0.02 ? 1 : 0) - B.lit) * Math.min(1, dt * 2);
    B.lean += ((moving ? Math.min(1, E.v / 0.6) : 0) - B.lean) * Math.min(1, dt * 1.5);
    B.y = H + 0.025 * Math.sin(t * 0.8) * rock;
    const x = E.x, y = E.y + B.y, z = E.z;
    C.put(0, x, y, z, 1 + 0.015 * Math.sin(t * 0.7));
    C.dyn(0, 0.035 * Math.sin(t * 0.55) * rock, 1 - E.gone, 1 + 0.12 * B.lit, 0);
    C.flush();
    C.m.userData.u.uGlint.value = 0.9 * sm(B.lit); C.m.userData.u.uT.value = t * (calm ? 0.5 : 1);
    // its rain: from under it, slanting back the way it goes
    B.dir.set(Math.sin(E.yaw), 0, Math.cos(E.yaw)); B.side.set(B.dir.z, 0, -B.dir.x);
    u.uAlong.value.copy(B.dir); u.uOut.value.copy(B.side); u.uWind.value.set(-0.22 * B.lean, 0);
    u.uFloor.value = E.y; u.uT.value = t;
    u.uCA.value[0].set(x, y - W * 0.75 * 0.27, z, W * 0.85); u.uCB.value[0].x = B.rain;
  },

  // The show, while it is out: the bank has five clouds, and its rain and the garden under it do not come.
  hide(L, S) { S.awayAt = performance.now(); },

  // its own rain, a soft patter, now and then
  voice(E, k, vol) { const B = E.build; if (!B || B.rain < 0.3) return; k.synth.noise(0.9, { vol: 0.012 * vol * B.rain * (E.calm ? 0.6 : 1), lp: 3600 }); },
});
