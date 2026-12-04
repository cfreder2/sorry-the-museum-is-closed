// Out of Rosa Bonheur's Study for The Horse Fair (Gallery 124A): the chestnut, loose.
// The most finished horse in her study, the one at the left with its mane and tail flying, has walked out of the ring
// and is about the next rooms by itself, in her line: bare tan ground inside a brushed umber contour, a wash of sienna,
// her dragged shadow under it, and a hoof-mark of thin umber left behind at every step. It goes at a walk, four beats,
// its head nodding; it stands, looks about it, puts its nose down to the floor, blows. It is a heavy horse: a robot's
// lamp does not make it run. It stops where it is, lifts its head and looks round at the light, and stands while the
// lamp goes warm; then it goes home in her strokes. With the toy behind it, it is driven home as a horse is driven: it
// picks up its trot and goes in under its picture by itself.
//
// One draw call: the show's own drawn horse (src/life/linehorse.js), 27 cards.
import * as THREE from 'three';
import { escapeFor, col, CELL } from './kit.js';
import { cards, horse, atlasReady, HH, STRIDE_M, WALK_M } from '../life/linehorse.js';

const S = 1.2;                                     // a little bigger than in the show, out on the floor (0.53 m at the withers)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));

escapeFor(93781, {
  name: 'the chestnut', tag: 'CHESTNUT', tall: true,
  line: 'A horse is loose.',
  back: 'The horse is home.',
  count: 1, speed: 0.46, herd: 0.98, radius: 0.62, height: 0.78, need: 0.5, rest: [4, 9], react: 'still', hold: 2.6, chips: 30, stroke: 0.8, strokeLong: 2.4,
  colors: ['#a35c34', '#8a4a28', '#b99a5c', '#c4a569', '#6a4426', '#55301a', '#b57a5e', '#a88a52'],
  // her line: a long thin stroke of the brush, laid the way it is going
  mark: { cell: CELL.wet, w: [0.014, 0.022], long: [3.2, 4.6], turn: 0, jit: 0.5 },
  // (its barrel, and its head and neck: where a lamp throws its shadow from, and where its strokes are born)
  parts(E) { const B = E.build, h = B.h, f = Math.sin(B.yaw || 0), c = Math.cos(B.yaw || 0), s = HH * S; return [{ x: E.x - f * 0.08 * s, y: E.y + 0.72 * s, z: E.z - c * 0.08 * s, r: 0.5 * s, ry: 0.3 * s }, { x: h ? h.poll.x : E.x, y: h ? h.poll.y - 0.1 * s : E.y + s, z: h ? h.poll.z : E.z, r: 0.24 * s, ry: 0.3 * s }, { x: E.x, y: E.y + 0.25 * s, z: E.z, r: 0.3 * s, ry: 0.25 * s }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, c = (h, k = 0.35) => col(pal, h, k);
    await atlasReady();
    const M = B.M = cards(34, { ground: c('#ac9462', 0.5), ink: c('#4c2c16', 0.15), white: c('#e6dcc4', 0.3), bright: 0.62, low: 0.74, grey: 0.16, tint: '#f4f3f6' });
    group.add(M.mesh);
    B.h = horse({ wash: c('#8a5a32', 0.3), k: 0.8, ink: 1, tail: 'tail' });
    B.st = { x: E.x, y: E.y, z: E.z, yaw: E.yaw, phi: 0, go: 0, rear: 0, nod: 0, toss: 0, look: 0, ear: 1, tail: 0.2, lean: 0, sink: 0, gather: 0, walk: 1, sc: S, al: 1, shadow: 1 };
    B.yaw = E.yaw; B.phi = 0; B.go = 0; B.walk = 1; B.look = 0; B.nod = 0; B.seed = Math.random() * 10;
  },

  pose(E, dt, k) {
    const B = E.build, M = B.M, st = B.st, t = E.t + B.seed, calm = E.calm, v = E.v || 0, lit = sm(E.lit * 2.5), going = E.state === 'going';
    // a heavy horse comes round slowly; herded, it trots; otherwise it walks
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * 2.8);
    const trot = sm((v - 0.6) / 0.22);
    B.walk += ((1 - trot) - B.walk) * Math.min(1, dt * 3);
    B.go += ((v > 0.05 ? 1 : 0) - B.go) * Math.min(1, dt * (v > 0.05 ? 5 : 3));
    B.phi += v * dt / ((B.walk * WALK_M + (1 - B.walk) * STRIDE_M) * S);
    // standing, it looks about, and now and then puts its nose down; in a lamp its head comes up and round to the light
    const idle = 1 - B.go, cyc = t % 13;
    let look = idle * 0.75 * Math.sin(t * 0.37) * (1 - hump(cyc, 5, 11)), nod = idle * 0.6 * sm(hump(cyc, 5, 11) * 1.6) + B.go * B.walk * 0.16, ear = 1;
    if (lit > 0 && E.by) { const side = (E.by.x - E.x) * Math.cos(B.yaw) - (E.by.z - E.z) * Math.sin(B.yaw); look = look * (1 - lit) + lit * (side >= 0 ? 0.95 : -0.95); nod = nod * (1 - lit) - 0.14 * lit; }
    else if (lit > 0) nod *= 1 - lit;
    B.look += (look - B.look) * Math.min(1, dt * (calm ? 1.2 : 2.4)); B.nod += (nod - B.nod) * Math.min(1, dt * (calm ? 1.2 : 2.2));
    st.x = E.x; st.y = E.y; st.z = E.z; st.yaw = B.yaw; st.phi = B.phi; st.go = B.go; st.walk = B.walk; st.look = B.look; st.nod = B.nod; st.ear = ear;
    st.tail = 0.12 + 0.3 * trot * B.go + (calm ? 0 : 0.12 * idle * Math.max(0, Math.sin(t * 1.7)) * Math.max(0, Math.sin(t * 0.23)));       // (a swish, standing)
    st.toss = 0; st.shadow = going ? 1 - sm(E.gone * 1.5) : 1;
    M.U.uFloor.value = E.y; M.begin(k.G.camera); B.h.pose(M, st); M.end();
  },

  // The show, while it is out: the ring goes round without the chestnut.
  hide(L, Sp) { Sp.awayN = 2; },

  // a hoof-mark of thin umber at every step, one side and then the other
  trail() { return { color: '#6a4426', size: 0.034, long: 1.25, cell: CELL.dab, every: 0.27, life: 10, side: 0.062, turn: (Math.random() - 0.5) * 0.4 }; },

  // its feet on the gallery floor; standing, a breath blown through its nose
  voice(E, k, vol) {
    if (E.v > 0.05) { for (let i = 0; i < 4; i++) k.synth.noise(0.08, { vol: 0.045 * vol, at: i * (E.v > 0.7 ? 0.27 : 0.33) + (i % 2) * 0.03, lp: 340 + 60 * (i % 2) }); }
    else for (let i = 0; i < 6; i++) k.synth.noise(0.06, { vol: 0.016 * vol * (1 - i / 8), at: i * 0.045, lp: 620 });
  },
});
