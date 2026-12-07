// Out of 'Aliquli Jabbadar's Royal Horse Inspection (Gallery 143): the dapple grey, loose.
//
// The picture is a roundup of loose horses, and the one most plainly loose in it is the dapple grey at the left, up on its
// hind legs with nobody at its head. This is that grey, the first of the herd in the show (src/life/76869-royal-horse-
// inspection.js), out of the yard and about the rooms by itself, painted as he painted it: the warm grey of his page with
// a smoke of darker grey along its back and down its legs, small pale dapples all over it, a short dark mane, a long dark
// tail, the royal brand small on its quarter, a fine dark line round it all (src/life/safavidhorse.js). It walks, stops,
// looks about, puts its nose down to the floor, blows, swishes its tail and rests a hind foot. Its head goes round only to
// the side away from whoever is looking, and it never comes up to the toy. A robot's lamp on it: it lifts its head, stands
// a moment, and walks off, as a horse moves off from a stranger; nobody chases or corners it. Herded home, it picks up a
// trot, then a canter, and goes back in under its picture by itself. It leaves a little of his pale earth at its steps.
//
// A little bigger than in the show (0.45 m at the withers), so it reads from the toy's eye and the chase camera. One draw
// call, about 26 cards.
import { escapeFor, col, CELL } from './kit.js';
import { cards, horse, atlasReady, HH, strideM } from '../life/safavidhorse.js';

const S = 1.25;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));

escapeFor(76869, {
  name: 'the grey horse', tag: 'GREY HORSE', tall: true,
  line: 'A grey horse is loose.',
  back: 'The grey is home.',
  count: 1, speed: 0.42, herd: 1.05, radius: 0.6, height: 0.72, need: 0.5, rest: [4, 9], react: 'off', hold: 2.4, chips: 30,
  colors: ['#a79d8e', '#7d7366', '#e8ddcc', '#5e554a', '#c6ad96', '#4a3626'],
  mark: { cell: CELL.dab, w: [0.014, 0.022], long: [1.3, 1.9], turn: 0, jit: 0.5 },      // his small flat touches, laid the way it goes
  parts(E) { const B = E.build, h = B.h, f = Math.sin(B.yaw || 0), c = Math.cos(B.yaw || 0), s = HH * S; return [{ x: E.x - f * 0.06 * s, y: E.y + 0.72 * s, z: E.z - c * 0.06 * s, r: 0.48 * s, ry: 0.28 * s }, { x: h ? h.poll.x : E.x, y: h ? h.poll.y - 0.1 * s : E.y + s, z: h ? h.poll.z : E.z, r: 0.22 * s, ry: 0.28 * s }, { x: E.x, y: E.y + 0.25 * s, z: E.z, r: 0.28 * s, ry: 0.25 * s }]; },      // its barrel, its head and neck, its legs

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.05) => col(pal, h, k);
    await atlasReady();
    const M = B.M = cards(36, { coats: [
      { base: c('#a79d8e'), shade: c('#7d7366'), light: c('#e8ddcc'), hair: c('#5e554a'), dapple: 0.55, smoke: 1 },
      { base: c('#85745f'), shade: c('#85745f'), light: c('#85745f'), smoke: 0 },
    ], ink: c('#4a3626', 0), bright: 0.72, low: 0.8, grey: 0.08, tint: '#f6f2ea' });
    group.add(M.mesh);
    B.h = horse(0, 1);
    B.st = { x: E.x, y: E.y, z: E.z, yaw: E.yaw, phi: 0, g: 0, go: 0, square: 1, sc: S, al: 1, shadow: 1, tail: 0.15, look: 0, nod: 0, ear: 1 };
    B.yaw = E.yaw; B.phi = 0; B.go = 0; B.g = 0; B.look = 0; B.nod = 0; B.seed = Math.random() * 10;
  },

  pose(E, dt, k) {
    const B = E.build, M = B.M, st = B.st, t = E.t + B.seed, calm = E.calm, v = E.v || 0, lit = sm(E.lit * 2.5), cam = k.G.camera;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 3);
    const g = sm((v - 0.25) / 0.35) + sm((v - 0.8) / 0.3);      // a walk, a trot, a canter, by its pace
    B.g += (g - B.g) * Math.min(1, dt * 4);
    B.go += ((v > 0.04 ? 1 : 0) - B.go) * Math.min(1, dt * (v > 0.04 ? 5 : 3));
    B.phi += v * dt / strideM(B.g, S);
    const idle = 1 - B.go, cyc = t % 14;
    if (cyc < 0.9 || B.side == null) B.side = Math.cos(B.yaw) * (cam.position.x - E.x) - Math.sin(B.yaw) * (cam.position.z - E.z) > 0 ? -1 : 1;      // (the side away from the camera, chosen while its head is straight: it goes round only that way)
    const away = B.side;
    let look = idle * 0.45 * away * sm(hump(cyc, 1, 4.5) * 1.6), nod = idle * 0.55 * sm(hump(cyc, 6, 12) * 1.6) + B.go * (1 - Math.min(1, B.g)) * 0.12, carry = 0;
    if (lit > 0) { look *= 1 - lit; nod *= 1 - lit; carry = 0.16 * lit; }      // in a lamp: its head comes up
    B.look += (look - B.look) * Math.min(1, dt * (calm ? 1.2 : 2.4)); B.nod += (nod - B.nod) * Math.min(1, dt * (calm ? 1.2 : 2.2));
    st.x = E.x; st.y = E.y; st.z = E.z; st.yaw = B.yaw; st.phi = B.phi; st.g = B.g; st.go = B.go; st.square = 1 - sm(v / 0.1); st.look = B.look; st.nod = B.nod; st.carry = carry;
    st.rest = idle * sm(hump(t % 17, 8, 15) * 2) * (1 - lit);
    st.tail = 0.15 + 0.5 * sm((v - 0.5) / 0.6); st.swish = calm ? 0 : 0.14 * idle * Math.sin(t * 3.1) * hump(t % 7, 0, 1.6);
    st.shadow = E.state === 'going' ? 1 - sm(E.gone * 1.5) : 1;
    M.U.uFloor.value = E.y; M.begin(cam); B.h.pose(M, st); M.end();
  },

  hide(L, Sp) { Sp.awayN = 2; },      // the show, while it is out: the herd comes round without it

  trail() { return { color: '#c6ad96', size: 0.03, long: 1.2, cell: CELL.dab, every: 0.26, life: 9, side: 0.05, turn: (Math.random() - 0.5) * 0.4 }; },      // a little of his pale earth at its steps

  voice(E, k, vol) {      // its feet on the gallery floor; standing, a breath blown through its nose
    if (E.v > 0.05) { const n = E.v > 0.8 ? 3 : 4, gap = E.v > 0.8 ? 0.2 : E.v > 0.4 ? 0.25 : 0.32; for (let i = 0; i < n; i++) k.synth.noise(0.07, { vol: 0.04 * vol, at: i * gap + (i % 2) * 0.03, lp: 360 + 60 * (i % 2) }); }
    else for (let i = 0; i < 6; i++) k.synth.noise(0.06, { vol: 0.015 * vol * (1 - i / 8), at: i * 0.045, lp: 620 });
  },
});
