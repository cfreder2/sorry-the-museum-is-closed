// The hands-on exhibits in the Egyptian rooms (src/exhibits.js is the kit; docs/EXHIBITS.md has what each one states and
// where it can be checked). Gallery 50: hauling a block on a sledge over wet sand, and writing a king's name. Gallery 57:
// a pyramid built course by course, papyrus made, a block raised on a lever. Gallery 61: a shaduf, and a game of senet.
// Gallery 153 (Cretan, Egypt, Roman): an obelisk stood up, and a water screw.
//
// What is said is what is well established, in plain words; where nobody knows (how the top of a pyramid was reached, how
// an obelisk was stood up, how senet was played) it says so. Nothing sacred or funerary in the rooms is made a toy of.
import * as THREE from 'three';
import { exhibit, GEO } from './exhibits.js';
import { SANS, fitText } from './textures.js';

const SAND = '#d9b877', WETSAND = '#8f6f41', STONE = '#e6dcc0', STONE2 = '#cfc3a2', WOOD = '#7a5230', WOOD2 = '#5a3a20', ROPE = '#c9a968', WATER = '#3d9fd6', GOLD = '#f0c24a', INK = '#1f1a12', CREAM = '#f4ecd8', REED = '#5d9a4a', CLAY = '#b5633a';
const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => x * x * (3 - 2 * x);
const label = (g, text, x, y, px, col = CREAM, weight = '700') => { g.fillStyle = col; g.font = `${weight} ${px}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
// Speckled ground: sand, stone.
const speck = (g, w, h, base, dots, n = 220) => { g.fillStyle = base; g.fillRect(-8, -8, w + 16, h + 16); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); } };
// A little person for a diagram: a head, a body, two legs, an arm reaching forward.
const person = (g, x, y, h, col, reach = 0.5) => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(2, h * 0.11); g.lineCap = 'round'; g.beginPath(); g.arc(x, y - h * 0.86, h * 0.13, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y - h * 0.72); g.lineTo(x, y - h * 0.34); g.lineTo(x - h * 0.14, y); g.moveTo(x, y - h * 0.34); g.lineTo(x + h * 0.16, y); g.moveTo(x, y - h * 0.62); g.lineTo(x + h * reach, y - h * 0.5); g.stroke(); };
const arrow = (g, x0, y0, x1, y1, col, wd = 5) => { const a = Math.atan2(y1 - y0, x1 - x0); g.strokeStyle = g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 14 * Math.cos(a - 0.5), y1 - 14 * Math.sin(a - 0.5)); g.lineTo(x1 - 14 * Math.cos(a + 0.5), y1 - 14 * Math.sin(a + 0.5)); g.fill(); };
// A plate's picture: a ground, a big mark (drawn by `icon` about its middle) and a word under it.
const plate = (E, word, bg, icon, ink = INK) => E.cell(128, 128, g => { const w = 160, h = 160; g.scale(0.8, 0.8); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); if (icon) { g.save(); g.translate(w / 2, word ? 66 : 80); icon(g); g.restore(); } if (word) { g.fillStyle = ink; fitText(g, word, { x: w / 2, y: 132, w: w - 28, h: 30, px: 26, weight: '700', family: SANS }); } });
const drop = g => { g.fillStyle = WATER; g.beginPath(); g.moveTo(0, -42); g.bezierCurveTo(34, 0, 26, 34, 0, 34); g.bezierCurveTo(-26, 34, -34, 0, 0, -42); g.fill(); };
const num = n => g => { g.fillStyle = INK; g.font = `700 76px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4); };

// ---------------------------------------------------------------- Gallery 50: hauling a block
// A block on a sledge, a rope, and five metres of sand. The toy takes the rope and hauls. On dry sand it is a crawl, and
// the sand heaps up in front of the runners; over the blue plate a jar tips, the sand ahead is wetted, and the rest of
// the way takes half the pull (the needle on the board says so, and the sledge comes twice as fast).
const SL = { start: -2.4, end: 1.6, v: 0.95, rope: 0.95, slow: 0.42, fast: 0.9, plate: 0.35 };
exhibit({
  id: 'sledge', room: 'G50', at: [177.9, 114.2], face: 'w', size: [7.4, 1.8],
  title: 'Haul a block', where: 'Gallery 50',
  label: 'Heavy stones went on sledges. Wet sand halves the pull.',
  how: 'Take the rope and pull.',
  done: 'Half the pull.',
  text: 'Egyptian builders dragged their heaviest stones on wooden sledges, with teams of people on the ropes. A painting recorded in the tomb of Djehutihotep, nearly 3,900 years ago, shows a man pouring water on the sand in front of a sledge. Experiments show why that helps: damp sand is firmer and does not heap up in front of the runners, so the pull needed is about half.',
  build(E) {
    const S = E.S, s = this.s = { u: SL.start, hitched: false, wet: 0, pour: 0, heap: 0, slack: 0, done: false, back: false, rest: 0, pull: 0, told: 0 };
    E.mat('#1c3a45');
    const sand = E.cell(256, 64, (g, w, h) => speck(g, w, h, SAND, ['#c9a560', '#e8cf95', '#b8935a']));
    const wet = E.cell(256, 64, (g, w, h) => speck(g, w, h, WETSAND, ['#7a5c34', '#a07e4d', '#6b4f2c']));
    const stone = this.stone = E.cell(96, 96, (g, w, h) => { speck(g, w, h, STONE, ['#d6caa8', '#f2ead2', '#c9bd9c'], 60); g.strokeStyle = '#b8ab88'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3); });
    S.flat(sand, -3.1, 3.1, 0.45, 1.45, 0.02);
    for (const v of [0.4, 1.45]) S.box(WOOD, -3.1, 3.1, 0, 0.04, v, v + 0.05);
    this.plate = E.pad(SL.plate, SL.v, 0.5, plate(E, 'WATER', '#bfe3f5', drop), '#2a79a8');
    // where the block is wanted: a course of a wall, part laid, behind the end of the track
    for (let i = 0; i < 5; i++) if (i !== 3) S.add(GEO.box, stone, 1.3 + i * 0.36, 0.17, 0.24, 0, 0, 0, 0.34, 0.34, 0.3);
    for (let i = 0; i < 3; i++) S.add(GEO.box, stone, 1.48 + i * 0.36, 0.51, 0.24, 0, 0, 0, 0.34, 0.34, 0.3);
    E.solid(1.1, 2.95, 0.05, 0.4, 0.7);
    // the jar on its stand beside the plate
    S.box(WOOD2, SL.plate - 0.12, SL.plate + 0.12, 0, 0.3, 0.12, 0.36);
    E.solid(SL.plate - 0.14, SL.plate + 0.14, 0.1, 0.38, 0.5);
    this.jar = E.part(B => { B.add(GEO.cyl(10, 0.32, 0.5), CLAY, 0, 0.13, 0, 0, 0, 0, 0.2, 0.26, 0.2); B.add(GEO.cyl(10, 0.5, 0.3), CLAY, 0, 0.29, 0, 0, 0, 0, 0.13, 0.06, 0.13); });
    this.jar.position.set(SL.plate, 0.3, 0.24);
    this.stream = E.part(B => B.box(WATER, -0.02, 0.02, -1, 0, -0.02, 0.02), true); this.stream.visible = false;
    this.damp = E.part(B => B.flat(wet, 0, 1, 0.46, 1.44, 0.026)); this.damp.position.x = SL.plate - 0.2; this.damp.scale.x = 0.001; this.damp.visible = false;
    // the sledge: two runners turned up at the front, three bars, the block lashed on
    this.sledge = E.part(B => {
      for (const v of [-0.2, 0.2]) { B.box(WOOD, -0.45, 0.4, 0, 0.07, v - 0.035, v + 0.035); B.add(GEO.box, WOOD, 0.45, 0.075, v, 0, 0, 0.5, 0.16, 0.07, 0.07); }
      for (const u of [-0.32, 0, 0.32]) B.box(WOOD2, u - 0.03, u + 0.03, 0.07, 0.1, -0.26, 0.26);
      B.add(GEO.box, stone, -0.02, 0.33, 0, 0, 0, 0, 0.62, 0.46, 0.5);
      for (const u of [-0.2, 0.16]) B.box(ROPE, u - 0.012, u + 0.012, 0.1, 0.565, -0.255, 0.255);
    });
    this.heap = E.part(B => B.add(GEO.ball(8, 5), SAND, 0, 0, 0, 0, 0, 0, 0.3, 0.2, 0.62)); this.heap.visible = false;
    this.rope = E.part(B => B.box(ROPE, 0, 1, -0.012, 0.012, -0.012, 0.012));
    this.loop = E.part(B => B.add(GEO.ring(0.07, 12), ROPE, 0, 0, 0, Math.PI / 2, 0, 0, 0.3, 0.3, 0.3));
    this.block = E.solid(0, 1, 0, 1, 0.6, { moves: true });
    const b = this.board = E.board(-0.2, 2.0, { draw: (g, w, h) => {
      g.fillStyle = SAND; g.fillRect(0, 150, 330, 40); g.fillStyle = WETSAND; g.fillRect(212, 150, 118, 40);
      g.fillStyle = WOOD; g.fillRect(64, 139, 140, 11); g.fillStyle = STONE; g.fillRect(84, 78, 96, 61);
      g.strokeStyle = ROPE; g.lineWidth = 4; g.beginPath(); g.moveTo(204, 143); g.lineTo(322, 118); g.stroke();
      person(g, 262, 150, 50, CREAM, 0.42); person(g, 298, 150, 50, CREAM, 0.42);
      person(g, 190, 139, 46, GOLD, 0.5); g.fillStyle = CLAY; g.beginPath(); g.ellipse(216, 116, 9, 7, 0.5, 0, 7); g.fill();
      g.fillStyle = WATER; for (const [x, y] of [[222, 126], [225, 136], [221, 145]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
      g.strokeStyle = CREAM; g.lineWidth = 7; g.beginPath(); g.arc(420, 150, 62, Math.PI, 2 * Math.PI); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = 7; g.beginPath(); g.arc(420, 150, 62, 1.5 * Math.PI, 2 * Math.PI); g.stroke();
      label(g, 'THE PULL', 420, 42, 20); label(g, 'none', 352, 172, 15); label(g, 'half', 420, 72, 15, CREAM); label(g, 'all', 488, 172, 15);
    } });
    this.needle = E.part(B => { B.box('#e2462e', 0, 0.22, -0.012, 0.012, 0, 0.012); B.add(GEO.cyl(10), '#e2462e', 0, 0, 0.008, Math.PI / 2, 0, 0, 0.05, 0.016, 0.05); }, true);
    this.needle.position.set(b.u0 + 420 * b.px, b.y1 - (b.top + 150) * b.px, b.v + 0.004);
    this.place(E);
  },
  // Everything set where the sledge is.
  place(E) {
    const s = this.s, u = s.u;
    this.sledge.position.set(u, 0.022, SL.v);
    E.move(this.block, u - 0.47, u + 0.5, SL.v - 0.27, SL.v + 0.27);
    this.heap.position.set(u + 0.56, 0.02, SL.v); this.heap.visible = s.heap > 0.02; this.heap.scale.set(1, Math.max(0.01, s.heap), 1);
    this.loop.visible = !s.hitched && !s.done && !s.back; this.loop.position.set(u + 0.5 + 0.5, 0.045, SL.v);
    this.needle.rotation.z = Math.PI * (1 - s.pull);
  },
  update(dt, E) {
    const s = this.s, t = E.t, k = E.k, ax = s.u + 0.5;
    let hauling = false;
    if (s.back) {      // sent back for the next go
      s.u = Math.max(SL.start, s.u - 1.6 * dt); s.wet = Math.max(0, s.wet - dt * 0.8);
      if (s.u <= SL.start && s.wet <= 0) { s.back = false; s.done = false; }
    } else if (s.done) {
      if ((s.rest += dt) > 6 && (!E.here || s.rest > 40)) s.back = true;
    } else if (!s.hitched) {
      if (t.low && hyp(t.u - (ax + 0.5), t.v - SL.v) < 0.42) { s.hitched = true; s.slack = 0; E.note(196, 0.12, { type: 'square', vol: 0.04 }); E.note(262, 0.16, { type: 'square', vol: 0.04, at: 0.09 }); }
    } else {
      // the rope: it holds the toy to its length, and the sledge comes on only as fast as the sand lets it
      let du = t.u - ax, dv = t.v - SL.v, d = hyp(du, dv);
      if (d > SL.rope) {
        if (du / d > 0.35) { const adv = Math.min((s.wet > 0.5 ? SL.fast : SL.slow) * dt, d - SL.rope, SL.end - s.u); s.u += adv; hauling = adv > 1e-5; s.slack = 0; }
        else if ((s.slack += dt) > 0.6) s.hitched = false;      // pulled sideways or back: the loop slips off
        const a = E.at(s.u + 0.5, SL.v), p = k.pos, dx = p.x - a.x, dz = p.z - a.z, dd = hyp(dx, dz);
        if (dd > SL.rope) { const nx = dx / dd, nz = dz / dd, v = k.v.vel, out = v.x * nx + v.z * nz; p.x = a.x + nx * SL.rope; p.z = a.z + nz * SL.rope; if (out > 0) { const keep = hauling ? (s.wet > 0.5 ? SL.fast : SL.slow) : 0; v.x -= nx * (out - Math.min(out, keep)); v.z -= nz * (out - Math.min(out, keep)); } }
      } else s.slack = 0;
      if (!t.low || !E.here) s.hitched = false;
      if (s.hitched && !s.wet && E.on(this.plate, 0.1)) { s.wet = 0.01; s.pour = 0.001; k.synth.noise(1.2, { vol: 0.05, lp: 2400 }); }
      if (s.u >= SL.end - 1e-4) { s.done = true; s.hitched = false; s.rest = 0; E.puff(s.u, 0.6, SL.v, 16, { spread: 0.4, up: 0.7 }); E.win(); }
    }
    if (s.wet > 0 && !s.back) s.wet = Math.min(1, s.wet + dt / 1.4);
    if (s.pour > 0) { s.pour += dt; if (s.pour > 2.2) s.pour = 0; }
    // what shows it: the heap of dry sand before the runners, the dark of the wet, the jar, the needle
    const dry = hauling && s.wet < 0.5;
    s.heap = clamp(s.heap + (dry ? dt / 0.8 : -dt / 0.5), 0, 1);
    const want = hauling ? (s.wet > 0.5 ? 0.5 : 1) + Math.sin(E.k.G.t * 23) * 0.025 : 0; s.pull += (want - s.pull) * Math.min(1, dt * 6);
    if (hauling && (s.grit = (s.grit || 0) + dt) > (dry ? 0.16 : 0.3)) { s.grit = 0; k.synth.noise(0.14, { vol: dry ? 0.035 : 0.018, lp: dry ? 900 : 1500 }); if (dry) E.puff(s.u + 0.6, 0.08, SL.v, 2, { spread: 0.15, up: 0.25, life: 0.6, color: 0xd9b877 }); }
    const tip = s.pour > 0 ? Math.sin(Math.min(1, s.pour / 0.5) * Math.PI / 2) * (s.pour > 1.7 ? (2.2 - s.pour) / 0.5 : 1) : 0;
    this.jar.rotation.x = tip * 1.25; this.stream.visible = tip > 0.6; if (this.stream.visible) this.stream.position.set(SL.plate, 0.52, 0.44), this.stream.scale.y = 0.5;
    this.damp.visible = s.wet > 0; if (this.damp.visible) this.damp.scale.x = Math.max(0.001, ease(s.wet) * (3.1 - SL.plate + 0.2));
    const a = this.rope; a.visible = s.hitched;
    if (s.hitched) { const du = t.u - (s.u + 0.5), dv = t.v - SL.v, d = Math.max(0.05, hyp(du, dv)); a.position.set(s.u + 0.5, 0.09, SL.v); a.rotation.y = -Math.atan2(dv, du); a.scale.x = d; }
    this.place(E);
  },
  reset(E) { Object.assign(this.s, { u: SL.start, hitched: false, wet: 0, pour: 0, heap: 0, done: false, back: false, pull: 0 }); this.damp.visible = false; this.place(E); },
});

// ---------------------------------------------------------------- Gallery 50: a king's name
// The signs of an alphabet, as near as hieroglyphs come to one, on the floor; a cartouche on the board with four places
// in it. Driven over in the right order they write the name of Khufu, kh-w-f-w, the king the Great Pyramid was built for.
// (The signs are drawn here, not set in a font: a phone may have none with hieroglyphs in it. They face left, the way
// the line is read from.)
const GLYPH = {
  // kh: a circle with lines across it (what it pictures is not known for certain)
  kh(g, s) { g.lineWidth = s * 0.07; g.beginPath(); g.arc(0, 0, s * 0.34, 0, 7); g.stroke(); g.lineWidth = s * 0.05; for (const y of [-0.17, 0, 0.17]) { const x = Math.sqrt(0.34 * 0.34 - y * y) * s - s * 0.03; g.beginPath(); g.moveTo(-x, y * s); g.lineTo(x, y * s); g.stroke(); } },
  // w: a quail chick
  w(g, s) { g.beginPath(); g.ellipse(s * 0.07, s * 0.04, s * 0.27, s * 0.18, -0.25, 0, 7); g.fill(); g.beginPath(); g.arc(-s * 0.2, -s * 0.2, s * 0.115, 0, 7); g.fill(); g.beginPath(); g.moveTo(-s * 0.29, -s * 0.25); g.lineTo(-s * 0.44, -s * 0.19); g.lineTo(-s * 0.29, -s * 0.14); g.fill(); g.beginPath(); g.moveTo(-s * 0.26, -s * 0.12); g.lineTo(-s * 0.1, 0); g.lineTo(-s * 0.1, -s * 0.2); g.fill(); g.beginPath(); g.moveTo(s * 0.3, -s * 0.05); g.lineTo(s * 0.42, s * 0.12); g.lineTo(s * 0.24, s * 0.12); g.fill(); g.lineWidth = s * 0.05; g.lineCap = 'round'; for (const x of [0.0, 0.14]) { g.beginPath(); g.moveTo(x * s, s * 0.18); g.lineTo(x * s, s * 0.4); g.lineTo(x * s - s * 0.1, s * 0.4); g.stroke(); } },
  // f: a horned viper
  f(g, s) { g.lineWidth = s * 0.085; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-s * 0.36, -s * 0.04); g.bezierCurveTo(-s * 0.2, -s * 0.2, -s * 0.12, s * 0.2, s * 0.06, s * 0.08); g.bezierCurveTo(s * 0.2, 0, s * 0.3, s * 0.12, s * 0.44, s * 0.13); g.stroke(); g.beginPath(); g.ellipse(-s * 0.37, -s * 0.03, s * 0.085, s * 0.055, 0.2, 0, 7); g.fill(); g.lineWidth = s * 0.04; for (const x of [-0.38, -0.31]) { g.beginPath(); g.moveTo(x * s, -s * 0.07); g.lineTo(x * s - s * 0.03, -s * 0.2); g.stroke(); } },
  // p: a stool of reed matting
  p(g, s) { g.lineWidth = s * 0.06; g.strokeRect(-s * 0.27, -s * 0.27, s * 0.54, s * 0.54); g.lineWidth = s * 0.035; for (const x of [-0.13, 0, 0.13]) { g.beginPath(); g.moveTo(x * s, -s * 0.27); g.lineTo(x * s, s * 0.27); g.stroke(); } },
  // t: a loaf of bread
  t(g, s) { g.beginPath(); g.arc(0, s * 0.14, s * 0.32, Math.PI, 2 * Math.PI); g.closePath(); g.fill(); },
  // i: a flowering reed
  i(g, s) { g.lineWidth = s * 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.02, s * 0.4); g.lineTo(-s * 0.02, -s * 0.1); g.stroke(); g.beginPath(); g.moveTo(-s * 0.02, s * 0.22); g.bezierCurveTo(s * 0.2, s * 0.1, s * 0.2, -s * 0.25, -s * 0.02, -s * 0.42); g.bezierCurveTo(-s * 0.1, -s * 0.2, -s * 0.08, 0, -s * 0.02, s * 0.22); g.fill(); },
};
const glyph = (g, id, x, y, s, col) => { g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = col; GLYPH[id](g, s); g.restore(); };
const SOUND = { kh: 'kh', w: 'w / u', f: 'f', p: 'p', t: 't', i: 'i' };
const NAME = ['kh', 'w', 'f', 'w'];
exhibit({
  id: 'cartouche', room: 'G50', at: [172.5, 104.2], face: 'e', size: [2.9, 2.2],
  title: 'Write a king’s name', where: 'Gallery 50',
  label: 'Signs for sounds. A loop of rope marks a king’s name.',
  how: 'Spell Khufu: kh, u, f, u.',
  done: 'Khufu.',
  text: 'Some hieroglyphs stand for single sounds, about two dozen of them, like an alphabet. A king’s name was written inside an oval loop of rope, called a cartouche. These four signs, kh-w-f-w, write Khufu, the king the Great Pyramid was built for. Egyptian writing left out the vowels, so nobody knows exactly how the name sounded.',
  build(E) {
    const s = this.s = { n: 0, rest: 0, nag: 0 };
    E.mat('#3a2a1c', GOLD);
    const tile = id => E.cell(128, 128, g => { const w = 160, h = 160; g.scale(0.8, 0.8); speck(g, w, h, '#e9d7a4', ['#dcc78f', '#f3e6bd'], 50); g.strokeStyle = '#8a6a2c'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); glyph(g, id, w / 2, 68, 108, INK); g.fillStyle = '#6b1f14'; fitText(g, SOUND[id], { x: w / 2, y: 137, w: w - 30, h: 28, px: 26, weight: '700', family: SANS }); });
    this.tiles = [['p', -0.85, 0.85], ['w', 0, 0.85], ['kh', 0.85, 0.85], ['f', -0.85, 1.65], ['t', 0, 1.65], ['i', 0.85, 1.65]].map(([id, u, v]) => ({ id, box: E.pad(u, v, 0.56, tile(id), '#8a6a2c') }));
    const slots = [118, 206, 294, 382];
    const b = E.board(0, 2.2, { accent: GOLD, bg: '#2a1d12', draw: (g, w, h) => {
      // the cartouche: a loop of rope round the name, tied off at the end of it
      for (const [lw, col] of [[11, '#8a6a2c'], [5, GOLD]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.roundRect(64, 22, 372, 112, 56); g.stroke(); g.beginPath(); g.moveTo(450, 20); g.lineTo(450, 136); g.stroke(); }
      slots.forEach((x, i) => { glyph(g, NAME[i], x, 78, 74, 'rgba(240,194,74,0.16)'); label(g, ['kh', 'u', 'f', 'u'][i], x, 162, 22, CREAM); });
    } });
    const lit = Object.fromEntries(['kh', 'w', 'f'].map(id => [id, E.cell(96, 96, (g, w, h) => { g.fillStyle = '#2a1d12'; g.fillRect(0, 0, w, h); glyph(g, id, w / 2, h / 2, 92, '#ffd866'); })]));
    this.signs = slots.map((x, i) => { const m = E.part(B => B.wall(lit[NAME[i]], -0.17, 0.17, -0.17, 0.17, 0), true); m.position.set(b.u0 + x * b.px, b.y1 - (b.top + 78) * b.px, b.v + 0.006); m.visible = false; return m; });
  },
  update(dt, E) {
    const s = this.s;
    if (s.n >= NAME.length) { if (!E.here && (s.rest += dt) > 8) this.reset(E); return; }
    for (const t of this.tiles) {
      if (!E.enter(t.id, t.box)) continue;
      if (t.id === NAME[s.n]) {
        this.signs[s.n].visible = true; E.note([330, 392, 440, 523][s.n], 0.5, { type: 'triangle', vol: 0.08 }); E.puff(t.box.u, 0.1, t.box.v, 6, { spread: 0.25, up: 0.5 });
        if (++s.n >= NAME.length) { s.rest = 0; E.puff(0, 1.2, 0.3, 24, { spread: 0.9, up: 0.4 }); E.win(); }
      } else { E.note(120, 0.25, { type: 'sawtooth', vol: 0.04 }); }
    }
  },
  reset(E) { this.s.n = 0; this.s.rest = 0; for (const m of this.signs) m.visible = false; E.was.clear(); },
});

// ---------------------------------------------------------------- Gallery 57: a pyramid, course by course
// Six blocks loose on the floor, a bay to push them into, and a corner of a pyramid to be built against the wall: three
// blocks, then two on those, then one. A block pushed into the bay is hauled up the ramp and set; when a course is
// full the ramp is raised for the next. (The blocks are shoved about by the game's own k.push, as the mosaic's tiles are,
// and moved in no other way: where one meets another, or is brought back from an edge, it is by the kit's own slide.)
const stoneCell = E => E.cell(96, 96, (g, w, h) => { speck(g, w, h, STONE, ['#d6caa8', '#f2ead2', '#c9bd9c'], 60); g.strokeStyle = '#b8ab88'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3); });
const MUD = '#a8845a';
const PY = {
  slots: [[0.5, 0], [0.95, 0], [1.4, 0], [0.725, 1], [1.175, 1], [0.95, 2]], rise: 0.45, v: 0.33,
  bay: { u0: 0.35, u1: 1.55, v0: 1.92, v1: 2.72 }, yard: [-2.1, 2.15, 0.8, 2.8], field: [-1.5, 1.7, 1.6, 2.4],      // (the yard the blocks are kept to, and the middle of it they are brought back into: a block's middle can come no nearer the yard's edge than 0.26)
  home: [[-1.45, 1.65], [-0.75, 1.75], [-0.1, 1.65], [-1.4, 2.35], [-0.6, 2.4], [1.7, 2.1]],
};
exhibit({
  id: 'pyramid', room: 'G57', at: [204.8, 142.0], face: 'w', size: [4.4, 2.9],
  title: 'Build a pyramid', where: 'Gallery 57',
  label: 'Built course by course, up ramps. How the top was reached is still argued over.',
  how: 'Push the blocks into the bay.',
  done: 'Course by course.',
  text: 'A pyramid went up in level courses, each laid on the one below: the Great Pyramid has about 2.3 million blocks. They were hauled up ramps, and just how the highest courses were reached is still argued over. The builders were Egyptian workers, housed and fed in a town beside the site. They were not slaves.',
  build(E) {
    const S = E.S, stone = stoneCell(E), s = this.s = { n: 0, ramp: 0.06, rest: 0, busy: false };
    E.mat('#3b2f1e', GOLD);
    E.board(-1.25, 1.7, { accent: GOLD, bg: '#2b2114', draw: (g, w, h) => {
      // a pyramid in courses, a ramp up one face, a block on its sledge on the way up
      g.fillStyle = SAND; g.fillRect(0, 160, w, 30);
      for (let c = 0; c < 6; c++) { const y = 160 - (c + 1) * 22, half = 150 - c * 25; g.fillStyle = c % 2 ? '#e9dfc3' : '#d8cca9'; g.fillRect(200 - half, y, half * 2, 22); g.strokeStyle = '#b8ab88'; g.lineWidth = 1.5; for (let x = 200 - half; x <= 200 + half; x += 25) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); } }
      g.fillStyle = MUD; g.beginPath(); g.moveTo(500, 160); g.lineTo(300, 160); g.lineTo(300, 94); g.fill();
      g.fillStyle = STONE; g.save(); g.translate(392, 119); g.rotate(-0.32); g.fillRect(-14, -20, 28, 20); g.fillStyle = WOOD; g.fillRect(-18, 0, 36, 4); g.restore();
      arrow(g, 470, 138, 426, 122, GOLD, 4); label(g, 'course by course', 110, 14, 17, CREAM); label(g, 'up the ramp', 446, 96, 15, CREAM);
    } });
    // the wall behind what is built: the whole of it, faint, so that what is missing can be seen
    const back = E.cell(256, 224, (g, w, h) => { const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#0f1b33'); sky.addColorStop(1, '#3a4c6b'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(233,223,195,0.34)'; g.beginPath(); g.moveTo(8, h); g.lineTo(w - 8, h); g.lineTo(w / 2, 22); g.fill(); g.strokeStyle = 'rgba(233,223,195,0.5)'; g.lineWidth = 2; for (let y = h - 30; y > 30; y -= 30) { const k = (h - y) / (h - 22) * (w / 2 - 8); g.beginPath(); g.moveTo(8 + k, y); g.lineTo(w - 8 - k, y); g.stroke(); } for (const [x, y] of [[30, 20], [70, 44], [200, 16], [228, 60], [150, 8]]) { g.fillStyle = '#f4ecd8'; g.fillRect(x, y, 2, 2); } });
    S.box('#2b2114', -0.02, 1.92, 0, 1.7, 0.02, 0.07); S.wall(back, 0.02, 1.88, 0.02, 1.66, 0.074);
    S.box(STONE2, 0.24, 1.66, 0, 0.022, 0.09, 0.57);
    S.flat(MUD, 0.64, 1.26, 0.57, 1.9, 0.02); for (const u of [0.6, 1.26]) S.box(WOOD, u, u + 0.04, 0, 0.1, 0.57, 1.9);
    E.solid(-0.02, 1.92, 0, 0.57, 1.7); E.solid(0.6, 1.3, 0.57, 1.9, 0.5);
    const bay = E.cell(256, 180, (g, w, h) => { g.fillStyle = '#e9d7a4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b1f14'; g.lineWidth = 8; g.setLineDash([22, 12]); g.strokeRect(10, 10, w - 20, h - 20); g.setLineDash([]); g.fillStyle = '#6b1f14'; fitText(g, 'PUSH A BLOCK IN HERE', { x: w / 2, y: h / 2 + 22, w: w - 50, h: 60, px: 30, weight: '700', family: SANS, lines: 2, wrapAt: 0.99 }); arrow(g, w / 2, 62, w / 2, 26, '#6b1f14', 7); });
    S.flat(bay, PY.bay.u0, PY.bay.u1, PY.bay.v0, PY.bay.v1, 0.012);
    this.ramp = E.part(B => B.add(GEO.wedge, MUD, 0, 0, 0, 0, Math.PI / 2, 0, 1.33, 1, 0.62)); this.ramp.position.set(0.95, 0.02, 1.9);
    this.cap = E.part(B => B.add(GEO.cone(4), GOLD, 0, 0, 0, 0, Math.PI / 4, 0, 0.36, 0.26, 0.36), true); this.cap.position.set(0.95, 1.37 + 0.14, PY.v); this.cap.visible = false;
    this.yard = E.rect(...PY.yard);
    this.blocks = PY.home.map(([u, v]) => { const p = E.at(u, v), b = { x: p.x, z: p.z, y: E.fy, hw: 0.21, hd: 0.21, vx: 0, vz: 0, state: 'loose', t: 0, mesh: E.part(B => B.add(GEO.box, stone, 0, 0, 0, 0, 0, 0, 0.42, 0.42, 0.42)) }; b.mesh.position.set(u, 0.215, v); return b; });
  },
  update(dt, E) {
    const s = this.s, k = E.k, loose = this.blocks.filter(b => b.state === 'loose'), F = PY.field;
    const far = (u, v) => hyp(E.t.u - u, E.t.v - v) > 0.7;
    for (const b of this.blocks) {
      if (b.state === 'loose') {
        k.push(b, dt, { room: this.yard, r: (k.v.radius || 0.19) + 0.02 });
        // (one block shoved into another shoves it on: each gives half the way, by the kit's own slide, so neither goes through the yard's edge or the ramp)
        for (const q of loose) { if (q === b || q.state !== 'loose') continue; const dx = q.x - b.x, dz = q.z - b.z, ox = b.hw + q.hw - Math.abs(dx), oz = b.hd + q.hd - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; if (ox < oz) { const g = (dx < 0 ? -1 : 1) * ox / 2; k._slide(q, g, 0, this.yard, []); k._slide(b, -g, 0, this.yard, []); } else { const g = (dz < 0 ? -1 : 1) * oz / 2; k._slide(q, 0, g, this.yard, []); k._slide(b, 0, -g, this.yard, []); } }
        let [u, v] = E.local(b.x, b.z);
        // left against an edge where the toy cannot get behind it, or in beside the ramp, a block is brought back out a little (the gang's work)
        if (far(u, v) && !b.vx && !b.vz) { const tu = clamp(u, F[0], F[1]), tv = clamp(v, u > 0.25 ? 2.08 : F[2], F[3]), d = hyp(tu - u, tv - v); if (d > 0.02) { const st = Math.min(d, 0.4 * dt), p = E.at(u + (tu - u) / d * st, v + (tv - v) / d * st); k._slide(b, p.x - b.x, p.z - b.z, null, []); [u, v] = E.local(b.x, b.z); } }
        b.mesh.position.set(u, 0.215, v);
        if (!s.busy && s.n < 6 && u > PY.bay.u0 - 0.08 && u < PY.bay.u1 + 0.08 && v > PY.bay.v0 - 0.08 && v < PY.bay.v1 + 0.08) { b.state = 'up'; b.t = 0; b.from = [u, v]; b.slot = PY.slots[s.n]; s.busy = true; b.vx = b.vz = 0; b.x = b.z = 1e6; k.synth.noise(0.5, { vol: 0.04, lp: 700 }); }
      } else if (b.state === 'up') {
        // across to the foot of the ramp, up it, and over onto its place
        b.t = Math.min(1, b.t + dt / 2.6); const t = b.t, [su, lv] = b.slot, top = lv * PY.rise + 0.215 + 0.022, m = b.mesh.position;
        if (t < 0.25) { const q = ease(t / 0.25); m.set(b.from[0] + (0.95 - b.from[0]) * q, 0.235, b.from[1] + (1.9 - b.from[1]) * q); }
        else if (t < 0.7) { const q = (t - 0.25) / 0.45; m.set(0.95, 0.235 + (top - 0.235) * q, 1.9 - 1.3 * q); }
        else { const q = ease((t - 0.7) / 0.3); m.set(0.95 + (su - 0.95) * q, top, 0.6 + (PY.v - 0.6) * q); }
        if ((b.grit = (b.grit || 0) + dt) > 0.22) { b.grit = 0; k.synth.noise(0.12, { vol: 0.025, lp: 800 }); }
        if (t >= 1) {
          b.state = 'set'; s.busy = false; s.n++; E.note(98, 0.25, { type: 'sine', vol: 0.12 }); k.synth.noise(0.15, { vol: 0.06, lp: 500 }); E.puff(su, top, PY.v + 0.25, 6, { spread: 0.3, up: 0.3, color: 0xd9b877, life: 0.7 });
          if (s.n === 6) { this.cap.visible = true; s.rest = 0; E.puff(0.95, 1.6, PY.v, 26, { spread: 0.5, up: 0.5 }); E.win(); }
        }
      }
    }
    const want = s.n < 3 ? 0.06 : s.n < 5 ? PY.rise : 2 * PY.rise; s.ramp += clamp(want - s.ramp, -dt * 0.5, dt * 0.5); this.ramp.scale.y = s.ramp;
    if (s.n >= 6 && !E.here && (s.rest += dt) > 10) this.reset(E);
  },
  reset(E) {
    const s = this.s; s.n = 0; s.busy = false; s.ramp = 0.06; s.rest = 0; this.cap.visible = false; this.ramp.scale.y = 0.06;
    this.blocks.forEach((b, i) => { const [u, v] = PY.home[i], p = E.at(u, v); Object.assign(b, { x: p.x, z: p.z, vx: 0, vz: 0, state: 'loose', t: 0 }); b.mesh.position.set(u, 0.215, v); });
  },
});

// ---------------------------------------------------------------- Gallery 57: papyrus
// Three plates in a row and a slab to work on. One: the stalk is cut and its strips laid side by side. Two: a second
// layer is laid across the first. Three: the pressing stone comes down, and the two layers come out one sheet, which
// is written on.
const PAP = { u: 0.78, y: 0.14, v: 0.9, tilt: 0.46, w: 0.8, d: 0.56 };
exhibit({
  id: 'papyrus', room: 'G57', at: [204.8, 150.5], face: 'w', size: [3.0, 2.2],
  title: 'Make a sheet of papyrus', where: 'Gallery 57',
  label: 'Strips of papyrus stem, crossed in two layers and pressed, make a sheet.',
  how: 'Plates one, two, three.',
  done: 'A sheet of papyrus.',
  text: 'Paper before paper: Egyptians cut the stem of the papyrus plant into thin strips, laid them in two layers crossing each other, and pressed them together until the plant’s own juice stuck them into a sheet. Sheets pasted end to end made a roll, like the funerary papyrus on the wall of this room.',
  build(E) {
    const S = E.S, s = this.s = { step: 0, a: 0, press: 0, write: 0, rest: 0, nag: 0 };
    if (!E.k.museum.arts.some(a => a.room === 'G57' && /Papyrus/i.test(a.work.t || ''))) this.text = this.text.replace(', like the funerary papyrus on the wall of this room.', '.');
    E.mat('#1f3a2a', '#8fc46a');
    E.board(-0.55, 1.5, { accent: '#8fc46a', bg: '#16281d', draw: (g, w, h) => {
      // the three steps, left to right
      const step = (x, n, word, pic) => { g.fillStyle = '#8fc46a'; g.beginPath(); g.arc(x - 52, 22, 15, 0, 7); g.fill(); label(g, String(n), x - 52, 23, 20, INK); label(g, word, x + 12, 23, 17, CREAM); g.save(); g.translate(x, 104); pic(); g.restore(); };
      step(86, 1, 'cut strips', () => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#e3d7a0' : '#d2c486'; g.fillRect(-54 + i * 18, -50, 16, 100); } });
      step(256, 2, 'lay across', () => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#e3d7a0' : '#d2c486'; g.fillRect(-54 + i * 18, -50, 16, 100); } for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#efe4b4' : '#dccf93'; g.fillRect(-54, -50 + i * 18, 106, 16); } });
      step(426, 3, 'press', () => { g.fillStyle = '#e9deb0'; g.fillRect(-54, 22, 108, 14); g.fillStyle = STONE2; g.fillRect(-60, -30, 120, 40); arrow(g, 0, -62, 0, -36, CREAM, 5); });
    } });
    // the slab, and the plant it comes from standing by it in a tub
    S.box(WOOD2, 0.3, 1.26, 0, 0.13, 0.36, 0.94);
    S.add(GEO.box, STONE2, PAP.u, PAP.y + 0.3 * Math.sin(PAP.tilt) - 0.03 * Math.cos(PAP.tilt), PAP.v - 0.3 * Math.cos(PAP.tilt) - 0.03 * Math.sin(PAP.tilt), PAP.tilt, 0, 0, 0.94, 0.06, 0.66);
    S.add(GEO.cyl(10, 0.5, 0.42), CLAY, -1.2 + 2.48, 0.11, 0.3, 0, 0, 0, 0.3, 0.22, 0.3);
    let q = 3; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 6; i++) { const a = i * 1.05, lean = 0.1 + rnd() * 0.12, len = 0.75 + rnd() * 0.4, u = 1.28 + Math.cos(a) * 0.05, v = 0.3 + Math.sin(a) * 0.05, ru = Math.sin(a) * lean, rv = -Math.cos(a) * lean; S.add(GEO.cyl(5), REED, u - Math.sin(rv) * len / 2, 0.2 + len / 2, v + Math.sin(ru) * len / 2, ru, 0, rv, 0.024, len, 0.024); S.add(GEO.cone(6), '#9ccf6a', u - Math.sin(rv) * len, 0.22 + len, v + Math.sin(ru) * len, Math.PI + ru, 0, rv, 0.24, 0.16, 0.24); }
    E.solid(0.28, 1.45, 0.1, 0.96, 0.9);
    const pic = n => plate(E, ['CUT', 'LAY ACROSS', 'PRESS'][n - 1], '#dcebc8', num(n));
    this.plates = [[-0.85, 1], [0, 2], [0.85, 3]].map(([u, n]) => E.pad(u, 1.55, 0.56, pic(n), '#4d7a3a'));
    // on the slab, in its own slope: the first strips, the second layer, the sheet, the writing, and the stone over them
    const slab = this.slab = new THREE.Group(); slab.position.set(PAP.u, PAP.y, PAP.v); slab.rotation.x = PAP.tilt; E.group.add(slab);
    const on = m => { slab.add(m); return m; }, W = PAP.w, D = PAP.d;
    this.l1 = on(E.part(B => { for (let i = 0; i < 8; i++) B.flat(i % 2 ? '#e3d7a0' : '#cfc07c', i * W / 8 + 0.004, (i + 1) * W / 8 - 0.004, -D, 0, 0.006); })); this.l1.position.x = -W / 2;
    this.l2 = on(E.part(B => { for (let i = 0; i < 6; i++) B.flat(i % 2 ? '#efe4b4' : '#dccf93', -W / 2, W / 2, -(i + 1) * D / 6 + 0.004, -i * D / 6 - 0.004, 0.011); }));
    const sheet = E.cell(256, 180, (g, w, h) => { g.fillStyle = '#e6d9a6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,128,70,0.35)'; g.lineWidth = 1; for (let x = 4; x < w; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 4; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const written = E.cell(256, 180, (g, w, h) => { g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.fillStyle = '#e6d9a6'; g.fillRect(0, 0, w, h); let r = 11; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let y = 34; y < h - 20; y += 30) for (let x = 22; x < w - 26; x += 15 + R() * 8) { g.strokeStyle = R() < 0.12 ? '#a3311f' : INK; g.beginPath(); g.moveTo(x, y + R() * 6); g.quadraticCurveTo(x + 5, y - 10 + R() * 14, x + 9, y + 2 + R() * 8); g.stroke(); } });
    this.sheet = on(E.part(B => B.flat(sheet, -W / 2, W / 2, -D, 0, 0.015)));
    this.words = on(E.part(B => B.flat(written, 0, W, -D, 0, 0.018))); this.words.position.x = -W / 2;
    this.stone = on(E.part(B => { B.box(STONE, -W / 2 - 0.04, W / 2 + 0.04, 0, 0.1, -D - 0.04, 0.04); B.box(WOOD, -0.05, 0.05, 0.1, 0.5, -D / 2 - 0.05, -D / 2 + 0.05); }));
    this.show();
  },
  show() {
    const s = this.s, k1 = s.step > 1 ? 1 : s.step === 1 ? ease(Math.min(1, s.a)) : 0, k2 = s.step > 2 ? 1 : s.step === 2 ? ease(Math.min(1, s.a)) : 0;
    this.l1.visible = s.step >= 1 && s.step < 4; this.l1.scale.x = Math.max(0.001, k1);
    this.l2.visible = s.step >= 2 && s.step < 4; this.l2.scale.z = Math.max(0.001, k2);
    this.sheet.visible = s.step >= 4; this.words.visible = s.step >= 4 && s.write > 0; this.words.scale.x = Math.max(0.001, Math.min(1, s.write));
    this.stone.position.y = 0.42 - 0.4 * ease(clamp(s.press, 0, 1));
  },
  update(dt, E) {
    const s = this.s, k = E.k;
    s.a += dt / 1.1;
    const hit = this.plates.map((b, i) => E.enter('p' + i, b)), on1 = E.on(this.plates[1]);
    if (hit[0] && s.step === 0) { s.step = 1; s.a = 0; for (let i = 0; i < 4; i++) E.note(1400 - i * 90, 0.05, { type: 'square', vol: 0.03, at: i * 0.2 }); }
    if (on1 && s.step === 1 && s.a >= 1) { s.step = 2; s.a = 0; for (let i = 0; i < 3; i++) k.synth.noise(0.1, { vol: 0.03, lp: 2600, at: i * 0.3 }); }
    if ((hit[1] && s.step < 1) || (hit[2] && s.step < 2)) E.note(120, 0.2, { type: 'sawtooth', vol: 0.035 });      // (out of turn: a low note, and nothing happens)
    // the press comes down when the toy comes onto the third plate, and once it has begun it comes all the way
    if (s.step === 2 && s.a >= 1 && (s.press > 0 || E.on(this.plates[2]))) { if (s.press <= 0) k.synth.noise(1.1, { vol: 0.05, lp: 420 }); s.press += dt / 1.3; if (s.press >= 1) { s.step = 3; s.a = 0; E.puff(PAP.u, 0.3, PAP.v + 0.1, 8, { spread: 0.35, up: 0.2, color: 0xa8d68a, life: 0.8 }); } }
    else if (s.step === 3) { if (s.a > 0.5) { s.step = 4; s.write = 0; } }      // held a moment, then the stone is lifted off
    else if (s.step >= 4) { s.press = Math.max(0, s.press - dt / 0.8); if (s.press <= 0 && s.write < 1) { s.write += dt / 1.6; if ((s.scr = (s.scr || 0) + dt) > 0.13) { s.scr = 0; E.note(900 + Math.random() * 500, 0.04, { type: 'sawtooth', vol: 0.012 }); } if (s.write >= 1) { s.rest = 0; E.puff(PAP.u, 0.6, PAP.v - 0.2, 20, { spread: 0.5, up: 0.4 }); E.win(); s.step = 5; } } }
    else if (s.step === 2) s.press = Math.max(0, s.press - dt);
    if (s.step === 5 && !E.here && (s.rest += dt) > 10) this.reset(E);
    this.show();
  },
  reset(E) { Object.assign(this.s, { step: 0, a: 0, press: 0, write: 0, rest: 0 }); E.was.clear(); this.show(); },
});

// ---------------------------------------------------------------- Gallery 57: the lever
// Two beams, each with a block on one end as heavy as two toys, and a ramp up to the other. One beam is propped in the
// middle: the toy cannot shift it. The other is propped close to its block, so the toy's side is four times as long: out
// on the end of that one the toy goes down and the block comes up, and is slid off onto the course waiting for it.
const LV = {
  A: { v: 0.75, pivot: 0.65, short: 1.3, long: 1.3 }, B: { v: 1.65, pivot: 1.45, short: 0.5, long: 2.1 },
  top: 0.16, tipLow: 0.05, endLow: 0.04, heavy: 2,
};
for (const q of [LV.A, LV.B]) { q.rest = Math.asin((LV.top - LV.tipLow) / q.short); q.down = -Math.asin((LV.top - LV.endLow) / q.long); q.end = q.pivot - q.long; q.high = LV.top + q.long * Math.sin(q.rest); q.foot = q.end - q.high / Math.tan(0.35); }
exhibit({
  id: 'lever', room: 'G57', at: [197.0, 150.6], face: 'n', size: [5.4, 2.4],
  title: 'Lift with a lever', where: 'Gallery 57',
  label: 'A lever trades distance for force: the longer your side, the more it lifts.',
  how: 'Drive out onto a beam.',
  done: 'The long beam lifts it.',
  text: 'A lever trades distance for force. Each block here weighs as much as two toys, so a toy can only lift one from out on a beam that is more than twice as long on its side of the prop as on the block’s. Egyptian builders are believed to have levered their great blocks into place with wooden beams like these.',
  build(E) {
    const S = E.S, stone = stoneCell(E), s = this.s = { a: LV.A.rest, b: LV.B.rest, held: 0, slide: 0, done: false, rest: 0, nag: 0, wob: 0 };
    E.mat('#2a2f3a', '#e0683a');
    E.board(-1.75, 1.6, { accent: '#e0683a', bg: '#1b1f28', draw: (g, w, h) => {
      const beam = (y, px, word) => { g.strokeStyle = WOOD; g.lineWidth = 8; g.lineCap = 'butt'; g.beginPath(); g.moveTo(60, y - (px - 60) * 0.12); g.lineTo(400, y + (400 - px) * 0.12); g.stroke(); g.fillStyle = '#9a6a3a'; g.beginPath(); g.moveTo(px, y + 4); g.lineTo(px - 16, y + 30); g.lineTo(px + 16, y + 30); g.fill(); g.fillStyle = STONE; g.fillRect(370, y + (400 - px) * 0.12 - 44, 44, 40); g.fillStyle = '#e2462e'; g.fillRect(52, y - (px - 60) * 0.12 - 22, 30, 16); label(g, word, 468, y + 2, 16, CREAM); };
      beam(52, 230, 'no'); beam(138, 340, 'yes');
    } });
    for (const q of [LV.A, LV.B]) {
      // the ramp up to the beam's high end, the prop it turns on, the course its block is wanted on
      S.add(GEO.wedge, '#e0683a', q.foot, 0, q.v, 0, 0, 0, q.end - 0.02 - q.foot, q.high, 0.5); E.surface(q.foot, q.end - 0.02, q.v - 0.25, q.v + 0.25, 0, q.high);
      S.add(GEO.cyl(10), WOOD2, q.pivot, 0.07, q.v, Math.PI / 2, 0, 0, 0.14, 0.62, 0.14);
    }
    S.add(GEO.box, stone, 2.44, 0.092, 1.2, 0, 0, 0, 0.44, 0.184, 1.5); E.solid(2.22, 2.66, 0.45, 1.95, 0.19);
    const plank = q => { const m = E.part(B => { B.box(WOOD, -q.long, q.short, -0.04, 0, -0.25, 0.25); B.box('#e2462e', -q.long, -q.long + 0.34, 0, 0.006, -0.25, 0.25); }); m.position.set(q.pivot, LV.top, q.v); return m; };
    this.pa = plank(LV.A); this.pb = plank(LV.B);
    this.sa = E.surface(LV.A.end, LV.A.pivot + LV.A.short - 0.26, LV.A.v - 0.25, LV.A.v + 0.25, 0, 0, { moves: true }); this.sb = E.surface(LV.B.end, LV.B.pivot + LV.B.short - 0.26, LV.B.v - 0.25, LV.B.v + 0.25, 0, 0, { moves: true });
    const block = q => { const m = E.part(B => B.add(GEO.box, stone, 0, 0, 0, 0, 0, 0, 0.5, 0.46, 0.5)); m.position.set(q.pivot + q.short, 0.28, q.v); return m; };
    this.ba = block(LV.A); this.bb = block(LV.B);
    E.solid(1.7, 2.2, LV.A.v - 0.25, LV.A.v + 0.25, 0.6); this.ob = E.solid(1.7, 2.2, LV.B.v - 0.25, LV.B.v + 0.25, 0.7, { moves: true });
    this.show(E);
  },
  show(E) {
    const s = this.s, A = LV.A, B = LV.B, tip = (q, a) => LV.top - q.short * Math.sin(a), end = (q, a) => LV.top + q.long * Math.sin(a);
    this.pa.rotation.z = -s.a; this.pb.rotation.z = -s.b;
    // (the beam is driven on from its end to just short of its block: the height of it at each end of that stretch)
    this.sa.set(end(A, s.a), LV.top - (A.short - 0.26) * Math.sin(s.a)); this.sb.set(end(B, s.b), LV.top - (B.short - 0.26) * Math.sin(s.b));
    this.ba.position.y = tip(A, s.a) + 0.23;
    const k = ease(s.slide); this.bb.position.set(B.pivot + B.short + 0.49 * k, (s.done ? 0.184 : tip(B, s.b)) * (1 - k) + 0.184 * k + 0.23, B.v);
    E.move(this.ob, 1.7 + 0.49 * k, 2.2 + 0.49 * k, B.v - 0.25, B.v + 0.25);
  },
  update(dt, E) {
    const s = this.s, t = E.t, A = LV.A, B = LV.B, k = E.k;
    const onBeam = q => t.y > 0.02 && t.y < 1.2 && t.v > q.v - 0.27 && t.v < q.v + 0.27 && t.u > q.end - 0.05 && t.u < q.pivot;
    // the long beam: far enough out, the toy outweighs the block
    const armB = onBeam(B) ? B.pivot - t.u : 0, lifts = !s.done && armB > LV.heavy * B.short;
    const wantB = s.done ? B.down : lifts ? B.down : B.rest, was = s.b;
    s.b += clamp(wantB - s.b, -dt * 0.9, dt * 0.9);
    if (was !== s.b && (s.creak = (s.creak || 0) + dt) > 0.18) { s.creak = 0; E.note(70 + Math.random() * 30, 0.1, { type: 'sawtooth', vol: 0.02 }); }
    if (!s.done && s.b <= B.down + 0.004) { if ((s.held += dt) > 0.12) { s.done = true; s.slide = 0.001; k.synth.noise(0.6, { vol: 0.05, lp: 600 }); } } else s.held = 0;
    if (s.slide > 0 && s.slide < 1) { s.slide = Math.min(1, s.slide + dt / 0.9); if (s.slide >= 1) { E.note(92, 0.3, { type: 'sine', vol: 0.12 }); E.puff(B.pivot + B.short + 0.5, 0.5, B.v, 18, { spread: 0.4, up: 0.5 }); s.rest = 0; E.win(); } }
    // the beam propped in its middle: the toy is on it, and nothing comes of it but a creak
    if (onBeam(A) && A.pivot - t.u > 0.6) { s.wob += dt; s.a = A.rest - 0.012 * Math.abs(Math.sin(s.wob * 7)); if (k.G.t - s.nag > 6) { s.nag = k.G.t; E.note(60, 0.3, { type: 'sawtooth', vol: 0.03 }); E.say('It will not budge.'); } } else s.a = A.rest;
    if (s.done && s.slide >= 1 && !E.here && (s.rest += dt) > 10) this.reset(E);
    this.show(E);
  },
  reset(E) { Object.assign(this.s, { a: LV.A.rest, b: LV.B.rest, held: 0, slide: 0, done: false, rest: 0 }); this.show(E); },
});

// A patch of young barley, to grow: rows of shoots, one mesh (its scale.y is how tall they stand).
const shoots = (B, u0, u1, v0, v1, rows, cols, y = 0) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) B.add(GEO.cone(4), (r + c) % 2 ? '#7fc45a' : '#5fa843', u0 + (u1 - u0) * (c + 0.5) / cols, y + 0.5, v0 + (v1 - v0) * (r + 0.5) / rows, 0, (r * 3 + c) * 0.9, 0, 0.05, 1, 0.05); };

// ---------------------------------------------------------------- Gallery 61: the shaduf
// A pole on a prop on the river bank, a bucket on a rope at the long end, a lump of mud on the short. On the plate the
// toy is the hand on the rope: the bucket goes down into the river and fills. Off the plate, the mud brings it up, it is
// swung in over the bank and tipped into the channel. Three buckets and the barley is up.
const SH = { pu: 0.9, py: 1.14, pv: 0.75, arm: 0.85, back: 0.5, rope: 0.5, down: 0.66, up: -0.35 };
exhibit({
  id: 'shaduf', room: 'G61', at: [173.4, 142.7], face: 'n', size: [3.6, 2.3],
  title: 'Water a field', where: 'Gallery 61',
  label: 'A bucket on one end of a pole, a weight on the other. The weight lifts the water.',
  how: 'Onto the plate, then off again.',
  done: 'Watered.',
  text: 'A shaduf is a long pole on a prop, with a bucket at one end and a weight at the other. Pulling the empty bucket down is easy work; then the weight lifts the full one for you. Egyptian tomb paintings more than 3,200 years old show gardens watered this way, and it is still used in places today. The other way was to carry every jar up the bank, like the water carriers in Sargent’s painting in this room.',
  build(E) {
    const S = E.S, s = this.s = { phi: SH.up, fill: 0, full: false, sw: 0, pour: 0, n: 0, rest: 0, nag: 0, told: 0, done: false };
    if (!E.k.museum.arts.some(a => a.room === 'G61' && /Water Carriers/i.test(a.work.t || ''))) this.text = this.text.replace(' The other way was to carry every jar up the bank, like the water carriers in Sargent’s painting in this room.', '');
    E.mat('#16323f', WATER);
    E.board(-0.95, 1.5, { accent: '#57b5e6', bg: '#10262f', draw: (g, w, h) => {
      g.fillStyle = WATER; g.fillRect(300, 150, 212, 40); g.fillStyle = MUD; g.fillRect(0, 118, 300, 72);
      g.strokeStyle = WOOD; g.lineWidth = 7; g.beginPath(); g.moveTo(270, 118); g.lineTo(270, 44); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(196, 22); g.lineTo(398, 82); g.stroke();
      g.fillStyle = '#8a6a48'; g.beginPath(); g.arc(196, 24, 22, 0, 7); g.fill(); label(g, 'weight', 196, 62, 15, CREAM);
      g.strokeStyle = ROPE; g.lineWidth = 3; g.beginPath(); g.moveTo(398, 82); g.lineTo(398, 128); g.stroke(); g.fillStyle = CLAY; g.fillRect(384, 128, 28, 24); label(g, 'bucket', 452, 122, 15, CREAM);
      for (let i = 0; i < 7; i++) { g.fillStyle = '#7fc45a'; g.beginPath(); g.moveTo(40 + i * 30, 118); g.lineTo(46 + i * 30, 92); g.lineTo(52 + i * 30, 118); g.fill(); }
      person(g, 330, 150, 52, CREAM, 0.5);
    } });
    // the river, the bank with its plot and its channel, the two posts and the bar the pole turns on
    S.box(MUD, 0.95, 1.7, 0, 0.07, 0.25, 1.25); S.flat(WATER, 1.0, 1.65, 0.3, 1.2, 0.075);
    S.box(MUD, 0, 0.9, 0, 0.34, 0.25, 1.25); S.flat('#5b4026', 0.05, 0.62, 0.3, 1.2, 0.345); S.flat('#3f2c1a', 0.62, 0.86, 0.62, 0.88, 0.345);
    for (const v of [0.47, 1.03]) S.box(WOOD, 0.86, 0.94, 0.34, SH.py, v - 0.035, v + 0.035);
    S.box(WOOD2, 0.87, 0.93, SH.py - 0.06, SH.py, 0.44, 1.06);
    E.solid(-0.02, 1.72, 0.22, 1.28, 1.2);
    this.plate = E.pad(1.3, 1.78, 0.56, plate(E, 'PULL DOWN', '#bfe3f5', g => arrow(g, 0, -34, 0, 30, '#12506e', 12), '#12506e'), '#2a79a8');
    this.pole = E.part(B => { B.box(WOOD, -SH.back, SH.arm, -0.025, 0.025, -0.025, 0.025); B.add(GEO.ball(8, 6), '#8a6a48', -SH.back, -0.02, 0, 0, 0, 0, 0.3, 0.26, 0.3); }); this.pole.position.set(SH.pu, SH.py + 0.03, SH.pv);
    this.cord = E.part(B => B.box(ROPE, 0, 1, -0.01, 0.01, -0.01, 0.01));
    this.bucket = E.part(B => B.add(GEO.cyl(8, 0.5, 0.36), CLAY, 0, -0.09, 0, 0, 0, 0, 0.2, 0.18, 0.2));
    this.brim = E.part(B => B.add(GEO.cyl(8), WATER, 0, -0.012, 0, 0, 0, 0, 0.17, 0.02, 0.17), true); this.bucket.add(this.brim);
    this.stream = E.part(B => B.box(WATER, -0.02, 0.02, -1, 0, -0.02, 0.02), true);
    this.wet = E.part(B => B.flat('#2f6f8f', -0.57, 0, 0.3, 1.2, 0.35)); this.wet.position.x = 0.62;
    this.crop = E.part(B => shoots(B, 0.08, 0.6, 0.34, 1.16, 5, 4)); this.crop.position.y = 0.345;
    this.show(E);
  },
  show(E) {
    const s = this.s, tu = SH.pu + SH.arm * Math.cos(s.phi), ty = SH.py + 0.03 - SH.arm * Math.sin(s.phi), k = ease(s.sw);
    this.pole.rotation.z = -s.phi;
    const bu = tu - 0.82 * k, by = ty - SH.rope + 0.12 * k;
    this.bucket.position.set(bu, by, SH.pv); this.bucket.rotation.z = 1.25 * ease(clamp(s.pour * 3, 0, 1)) * (s.pour > 0 ? 1 : 0);
    E.span(this.cord, [tu, ty, SH.pv], [bu, by, SH.pv]);
    this.brim.visible = s.full;
    this.stream.visible = s.pour > 0.2 && s.pour < 1; if (this.stream.visible) { this.stream.position.set(bu - 0.1, by - 0.02, SH.pv); this.stream.scale.y = Math.max(0.05, by - 0.37); }
    const g = clamp((s.n + (s.pour > 0.2 && s.pour < 1 ? s.pour : 0)) / 3, 0, 1);
    this.wet.visible = g > 0; this.wet.scale.x = Math.max(0.001, g);      // (it spreads from the channel back across the plot)
    this.crop.scale.y = Math.max(0.001, 0.22 * ease(g)); this.crop.visible = g > 0.02;
  },
  update(dt, E) {
    const s = this.s, k = E.k, on = E.on(this.plate, 0.05) && !s.done;
    if (s.sw > 0 || s.pour > 0) {      // swung in over the bank and tipped
      if (s.pour <= 0) { s.sw = Math.min(1, s.sw + dt / 0.7); if (s.sw >= 1) { s.pour = 0.001; k.synth.noise(0.9, { vol: 0.05, lp: 2600 }); } }
      else if (s.pour < 1) { s.pour = Math.min(1, s.pour + dt / 1.0); if (s.pour > 0.3) s.full = false; if (s.pour >= 1) { s.n++; if (s.n >= 3) { s.done = true; s.rest = 0; E.puff(0.35, 0.7, 0.75, 22, { spread: 0.5, up: 0.5, color: 0xb8f08a }); E.win(); } } }
      else { s.sw = Math.max(0, s.sw - dt / 0.6); if (s.sw <= 0) s.pour = 0; }
    } else if (on) {
      s.phi = Math.min(SH.down, s.phi + dt * 1.4);
      if (s.phi >= SH.down - 0.01 && !s.full) { if (s.fill <= 0) k.synth.noise(0.5, { vol: 0.05, lp: 1800 }); if ((s.fill += dt) > 0.6) { s.full = true; E.note(660, 0.2, { type: 'sine', vol: 0.06 }); E.puff(SH.pu + SH.arm * Math.cos(SH.down), 0.15, SH.pv, 6, { spread: 0.2, up: 0.4, color: 0x7fc8f0, life: 0.6 }); } }
    } else {
      s.fill = 0; const was = s.phi; s.phi = Math.max(SH.up, s.phi - dt * (s.full ? 0.9 : 1.6));
      if (was > SH.up && s.phi <= SH.up) { if (s.full) s.sw = 0.001; }
    }
    if (s.done && !E.here && (s.rest += dt) > 12) this.reset(E);
    this.show(E);
  },
  reset(E) { Object.assign(this.s, { phi: SH.up, fill: 0, full: false, sw: 0, pour: 0, n: 0, rest: 0, done: false }); this.show(E); },
});

// ---------------------------------------------------------------- Gallery 61: senet
// The board on the floor, thirty squares in three rows, two cones for the toy and two reels for the house (a short game:
// with three a side it ran to seven minutes and more). The toy drives onto THROW to begin, the four sticks fall, and it
// drives onto the piece it wants moved; after that the sticks are thrown for it each time its turn comes round. Nobody knows the rules the
// Egyptians played by: these are a short form of the ones people have worked out, and the board says so.
//   forward by the throw, along the S (the top row left to right, the middle row back, the bottom row left to right);
//   never onto a piece of your own; onto one of theirs, and the two change places;
//   square 27 is water: a piece landing there goes back to square 15;
//   off the far end is home. First to bring both home wins.
const SN = { sq: 0.4, u0: -1.8, v0: 0.95, water: 26, back: 14 };
const sqAt = i => { if (i >= 30) return null; const r = Math.floor(i / 10), c = r === 1 ? 9 - (i % 10) : i % 10; return [SN.u0 + c * SN.sq, SN.v0 + r * SN.sq]; };
exhibit({
  id: 'senet', room: 'G61', at: [165.3, 142.7], face: 'n', size: [5.2, 2.8],
  title: 'Play senet', where: 'Gallery 61',
  label: 'Cones against reels, moved by throwing sticks. The rules are a modern guess.',
  how: 'Throw. Then drive onto a cone to move it.',
  done: 'Both cones home.',
  text: 'Senet was played in Egypt from about 3000 BCE for well over 2,500 years, on a board of thirty squares. The two sides had cone-shaped and reel-shaped pieces, and moved them by the throw of flat sticks. The pieces crossed the board in an S. No ancient rules survive, so the way it is played here is a modern guess.',
  build(E) {
    const S = E.S;
    E.mat('#2c2238', '#c9a2e8');
    E.board(-1.75, 1.5, { accent: '#c9a2e8', bg: '#1d1727', draw: (g, w, h) => {
      // the way round, and what the special squares do
      for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { g.fillStyle = (r + c) % 2 ? '#e9d7a4' : '#d9c488'; g.fillRect(36 + c * 30, 8 + r * 30, 28, 28); }
      g.strokeStyle = '#a3311f'; g.lineWidth = 4; g.beginPath(); g.moveTo(48, 22); g.lineTo(322, 22); g.lineTo(322, 52); g.lineTo(48, 52); g.lineTo(48, 82); g.lineTo(330, 82); g.stroke(); arrow(g, 320, 82, 350, 82, '#a3311f', 4);
      label(g, 'home', 396, 82, 16, CREAM);
      g.textAlign = 'left'; g.fillStyle = CREAM; g.font = `600 15px ${SANS}`;
      ['Count the pale sticks. None is five.', 'Land on a reel: change places.', 'Water: back to 15.'].forEach((t, i) => g.fillText(t, 36, 118 + i * 24));
    } });
    const marks = { 25: g => { g.lineWidth = 4; g.beginPath(); g.arc(0, 8, 9, 0, 7); g.moveTo(0, -1); g.lineTo(0, -22); g.moveTo(-8, -14); g.lineTo(8, -14); g.stroke(); }, 26: g => { g.strokeStyle = '#1f6f9c'; g.lineWidth = 4; for (const y of [-12, 0, 12]) { g.beginPath(); for (let x = -20; x <= 20; x += 8) g.lineTo(x, y + ((x / 8) % 2 ? -4 : 4)); g.stroke(); } } };      // (26, marked “good”, and 27, water, as on many decorated boards; the other marks changed over the centuries and are left off)
    const board = E.cell(640, 192, (g, w, h) => {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
        const i = r * 10 + (r === 1 ? 9 - c : c), x = c * 64, y = r * 64;
        g.fillStyle = i === SN.water ? '#bfe3f5' : (r + c) % 2 ? '#e9d7a4' : '#dcc78f'; g.fillRect(x, y, 64, 64); g.strokeStyle = '#6b4a22'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, 61, 61);
        g.fillStyle = 'rgba(60,40,15,0.5)'; g.font = `600 13px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(String(i + 1), x + 6, y + 5);
        if (marks[i]) { g.save(); g.translate(x + 32, y + 36); g.fillStyle = g.strokeStyle = '#6b1f14'; marks[i](g); g.restore(); }
      }
    });
    S.box('#6b4a22', -2.04, 2.04, 0, 0.01, 0.71, 1.99); S.flat(board, -2, 2, 0.75, 1.95, 0.014);
    this.plate = E.pad(0, 2.42, 0.56, plate(E, 'THROW', '#ead9f7', g => { g.fillStyle = '#3a2a55'; for (const [x, a] of [[-30, -0.2], [-10, 0.1], [10, -0.05], [30, 0.25]]) { g.save(); g.translate(x, 0); g.rotate(a); g.fillRect(-5, -34, 10, 68); g.restore(); } }, '#3a2a55'), '#7d5aa8');
    // the four sticks, big, on the wall where both sides can read them, and the count beside them
    S.box('#1d1727', 0.1, 2.3, 0.5, 1.5, 0.03, 0.08); E.solid(0.08, 2.32, 0, 0.1, 1.5);
    this.sticks = [0, 1, 2, 3].map(i => { const m = E.part(B => { B.box(CREAM, -0.07, 0.07, -0.36, 0.36, 0, 0.02); B.box('#4a3320', -0.07, 0.07, -0.36, 0.36, -0.02, 0); }); m.position.set(0.42 + i * 0.3, 1.0, 0.11); return m; });
    this.count = [1, 2, 3, 4, 5].map(n => { const c = E.cell(96, 96, (g, w, h) => { g.fillStyle = '#1d1727'; g.fillRect(0, 0, w, h); label(g, String(n), w / 2, h / 2 + 3, 80, '#ffd866'); }), m = E.part(B => B.wall(c, -0.26, 0.26, -0.26, 0.26, 0), true); m.position.set(1.92, 1.0, 0.09); m.visible = false; return m; });
    const cone = () => E.part(B => { B.add(GEO.cyl(10, 0.12, 0.5), '#f6e7b0', 0, 0.1, 0, 0, 0, 0, 0.24, 0.2, 0.24); B.add(GEO.ball(8, 6), '#f6e7b0', 0, 0.21, 0, 0, 0, 0, 0.09, 0.09, 0.09); });
    const reel = () => E.part(B => { for (const y of [0.025, 0.155]) B.add(GEO.cyl(10), '#3d6fb5', 0, y, 0, 0, 0, 0, 0.24, 0.05, 0.24); B.add(GEO.cyl(8), '#2c5290', 0, 0.09, 0, 0, 0, 0, 0.12, 0.1, 0.12); });
    this.men = { you: [0, 1].map(cone), them: [0, 1].map(reel) };
    this.marks = [0, 1].map(() => { const m = E.part(B => B.add(GEO.cone(4), '#ffd866', 0, 0, 0, Math.PI, 0, 0, 0.14, 0.16, 0.14), true); m.visible = false; return m; });
    this.ring = E.part(B => B.add(GEO.ring(0.05, 16), '#ffd866', 0, 0, 0, Math.PI / 2, 0, 0, 0.78, 0.78, 0.78), true); this.ring.position.set(0, 0.03, 2.42);
    this.fresh(E);
  },
  // A new game: the four pieces on the first four squares, turn about, and the toy to throw.
  fresh(E) {
    this.s = { turn: 'you', phase: 'throw', t: 0, n: 0, moves: 0, rest: 0 };
    this.pos = { you: [0, 2], them: [1, 3] }; this.anim = null; this.legal = [];
    for (const side of ['you', 'them']) this.pos[side].forEach((i, n) => this.set(side, n, i)); this.faces = [1, 1, 0, 0]; for (const m of this.count) m.visible = false; E.was.clear();
  },
  where(side, n, i) { if (i < 30) return sqAt(i); return [2.3, (side === 'you' ? 0.95 : 1.65) + n * 0.28]; },
  set(side, n, i) { const [u, v] = this.where(side, n, i); this.men[side][n].position.set(u, 0.015, v); },
  other: side => (side === 'you' ? 'them' : 'you'),
  // Which of a side's pieces may move by n, and where each would land.
  options(side, n) { const mine = this.pos[side]; return mine.map((from, i) => (from >= 30 || (from + n < 30 && mine.includes(from + n)) ? null : { i, from, to: Math.min(30, from + n) })).filter(Boolean); },
  roll() { const f = [0, 1, 2, 3].map(() => (Math.random() < 0.5 ? 1 : 0)), n = f.reduce((a, b) => a + b, 0); this.faces = f; return n || 5; },
  go(E, side, m) {
    const s = this.s, P = this.pos, o = this.other(side), hit = m.to < 30 ? P[o].indexOf(m.to) : -1;
    let to = m.to, why = null;
    if (hit >= 0) { P[o][hit] = m.from; why = 'swap'; }
    if (to === SN.water) { let q = SN.back; while (q > 0 && (P.you.includes(q) || P.them.includes(q))) q--; to = q; why = 'water'; }
    P[side][m.i] = to;
    const path = []; for (let q = m.from + 1; q <= Math.min(29, m.to); q++) path.push(sqAt(q)); if (m.to >= 30 || to !== m.to) path.push(this.where(side, m.i, to));
    this.anim = { side, i: m.i, path, k: 0, from: sqAt(m.from), hit: hit >= 0 ? { side: o, i: hit, to: m.from } : null, why, home: to >= 30 };
    s.phase = 'moving'; s.moves++;
  },
  update(dt, E) {
    const s = this.s, k = E.k, P = this.pos;
    s.t += dt;
    // the sticks: turning over while they fall, then lying as they fell
    this.sticks.forEach((m, i) => { const spin = s.phase === 'sticks' ? (1 - s.t / 0.7) * (9 + i * 2) : 0; m.rotation.y = (this.faces[i] ? 0 : Math.PI) + spin; });
    if (s.phase === 'throw') {
      const mine = s.turn === 'you';
      if (mine ? E.enter('throw', this.plate) || (s.moves > 0 && s.t > 1.1 && E.here) : s.t > 0.6) { s.n = this.roll(); s.phase = 'sticks'; s.t = 0; for (const m of this.count) m.visible = false; for (let i = 0; i < 4; i++) E.note(700 + Math.random() * 500, 0.05, { type: 'square', vol: 0.03, at: i * 0.09 }); }
    } else if (s.phase === 'sticks') {
      if (s.t > 0.7) {
        this.count[s.n - 1].visible = true; this.legal = this.options(s.turn, s.n); s.t = 0;
        if (!this.legal.length) { if (s.turn === 'you') E.say('No move.'); s.turn = this.other(s.turn); s.phase = 'throw'; }
        else if (s.turn === 'them') { const score = m => (m.to >= 30 ? 100 : 0) + (P.you.includes(m.to) ? 30 : 0) - (m.to === SN.water ? 60 : 0) + m.to * 0.1 - m.from * 0.05; s.pick = this.legal.slice().sort((a, b) => score(b) - score(a))[0]; s.phase = 'think'; }
        else s.phase = 'pick';
      }
    } else if (s.phase === 'think') { if (s.t > 0.4) this.go(E, 'them', s.pick); }
    else if (s.phase === 'pick') {
      // the toy chooses by driving onto the piece (one choice only, and it is made for it)
      let m = this.legal.length === 1 && s.t > 0.6 ? this.legal[0] : null;
      for (const q of this.legal) { const [u, v] = sqAt(q.from); if (E.on({ u0: u - 0.2, u1: u + 0.2, v0: v - 0.2, v1: v + 0.2 })) m = q; }
      if (m) this.go(E, 'you', m);
    } else if (s.phase === 'moving') {
      const a = this.anim, mesh = this.men[a.side][a.i], n = a.path.length; a.k = Math.min(n, a.k + dt / 0.14);
      const j = Math.min(n - 1, Math.floor(a.k)), f = a.k >= n ? 1 : a.k - j, p0 = j ? a.path[j - 1] : a.from, p1 = a.path[j];
      mesh.position.set(p0[0] + (p1[0] - p0[0]) * f, 0.015 + Math.sin(f * Math.PI) * 0.1, p0[1] + (p1[1] - p0[1]) * f);
      if (Math.floor(a.k) !== a.tick) { a.tick = Math.floor(a.k); E.note(a.side === 'you' ? 520 : 390, 0.06, { type: 'triangle', vol: 0.05 }); }
      if (a.k >= n) {
        if (a.hit) { this.set(a.hit.side, a.hit.i, a.hit.to); E.note(240, 0.2, { type: 'triangle', vol: 0.06 }); }
        if (a.why === 'water') k.synth.noise(0.4, { vol: 0.05, lp: 2200 });
        if (a.home) { E.puff(2.3, 0.3, 1.2, 8, { spread: 0.2, up: 0.5 }); }
        const won = P[a.side].every(q => q >= 30); this.anim = null; s.t = 0;
        if (won) { s.phase = 'over'; s.rest = 0; if (a.side === 'you') { E.puff(0, 0.6, 1.35, 30, { spread: 1.6, up: 0.6 }); E.win(); } else E.win(true, 'The house wins.'); }
        else { s.turn = this.other(a.side); s.phase = 'throw'; }
      }
    } else if (s.phase === 'over') { if ((s.t > 4 && E.enter('throw', this.plate)) || (!E.here && (s.rest += dt) > 20)) this.fresh(E); }
    // what to do next, shown: the ring round THROW, an arrowhead over each cone that may move
    const pulse = 0.5 + 0.5 * Math.sin(k.G.t * 5);
    this.ring.visible = (s.phase === 'throw' && s.turn === 'you' && !s.moves) || s.phase === 'over'; this.ring.scale.setScalar(1 + pulse * 0.08);
    this.marks.forEach((m, i) => { const q = s.phase === 'pick' ? this.legal[i] : null; m.visible = !!q; if (q) { const [u, v] = sqAt(q.from); m.position.set(u, 0.42 + pulse * 0.06, v); m.rotation.y = k.G.t * 2; } });
  },
  reset(E) { this.fresh(E); },
});

// ---------------------------------------------------------------- Gallery 153: standing an obelisk up
// A model in section against the wall: a ramp of earth, a pit of sand at the top of it with the pedestal at the bottom,
// and the obelisk lying up the ramp with its foot over the pit. On the first plate the sand runs out and the foot goes
// down. Then the rope: hauled on, it brings the stone upright. (Nobody knows that this is how it was done: the board
// and the words say "one idea".)
const OB = { len: 1.25, lie: 2.094, lean: 0.25, ring: [1.63, 0.8], loop: [1.63, 1.3], rope: 0.5, haul: 0.9 };
exhibit({
  id: 'obelisk', room: 'G153', at: [217.35, 126.1], face: 's', size: [3.6, 1.75],
  title: 'Stand an obelisk up', where: 'Gallery 153',
  label: 'Nobody recorded how obelisks were raised. One idea: into a pit of sand, then pull.',
  how: 'Sit on the plate. Then pull the rope.',
  done: 'It stands.',
  text: 'An obelisk is one single piece of stone: the tallest stand about 30 metres high and weigh hundreds of tons. Nobody wrote down how they were stood up. One idea is to haul the obelisk up a ramp and let its foot down into a pit of sand, a little sand at a time, then pull it upright with ropes: in 1999 a team stood up a 25-ton obelisk that way. Roman emperors later shipped obelisks to Rome, where thirteen ancient ones still stand.',
  build(E) {
    const S = E.S, s = this.s = { q: 0, r: 0, hitched: false, slack: 0, done: false, rest: 0, told: 0 };
    E.mat('#3a2630', '#e58fb0');
    E.board(-0.95, 1.5, { accent: '#f0a3c0', bg: '#24161d', draw: (g, w, h) => {
      const pic = (x, q, word, n) => { g.save(); g.translate(x, 0); g.fillStyle = MUD; g.beginPath(); g.moveTo(0, 150); g.lineTo(78, 150); g.lineTo(78, 92); g.fill(); g.fillRect(118, 92, 14, 58); g.fillStyle = SAND; g.fillRect(78, 150 - 58 * (1 - q), 40, 58 * (1 - q)); g.fillStyle = STONE2; g.fillRect(88, 144, 20, 6);
        g.save(); g.translate(78 + 20 * q, 92 + 50 * q); g.rotate(-(2.1 - 1.85 * q) + (n === 3 ? -0.25 : 0)); g.fillStyle = '#e8b9c9'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.lineTo(4, -82); g.lineTo(0, -92); g.lineTo(-4, -82); g.fill(); g.restore();
        label(g, String(n), 16, 30, 26, '#f0a3c0'); label(g, word, 80, 172, 14, CREAM, '600'); g.restore(); };
      pic(14, 0, 'up the ramp', 1); pic(182, 1, 'sand let out', 2); pic(350, 1, 'pulled upright', 3);
    } });
    // the ramp, the top of it, the wall that holds the pit, the pedestal at the bottom, and a back to the pit
    S.add(GEO.wedge, MUD, 0, 0, 0.45, 0, 0, 0, 0.95, 0.55, 0.6); S.box(MUD, 0.95, 1.06, 0, 0.55, 0.15, 0.75);
    S.box('#8a6a48', 1.54, 1.72, 0, 0.55, 0.15, 0.75); S.box('#6b5038', 1.06, 1.54, 0, 0.55, 0.15, 0.2); S.box(STONE2, 1.2, 1.4, 0, 0.08, 0.3, 0.6);
    S.add(GEO.ring(0.2, 10), '#3b3f45', OB.ring[0], 0.05, OB.ring[1], Math.PI / 2, 0, 0, 0.12, 0.12, 0.12);
    E.solid(-0.02, 1.74, 0.13, 0.77, 1.3);
    this.plate = E.pad(0.75, 1.3, 0.56, plate(E, 'SAND OUT', '#f3dfb0', g => { g.fillStyle = '#b8935a'; g.beginPath(); g.moveTo(-34, -34); g.lineTo(34, -34); g.lineTo(5, 0); g.lineTo(5, 14); g.lineTo(-5, 14); g.lineTo(-5, 0); g.fill(); g.beginPath(); g.moveTo(-26, 34); g.lineTo(26, 34); g.lineTo(0, 16); g.fill(); }, '#5a3a20'), '#8a6a48');
    this.sand = E.part(B => B.box(SAND, 1.06, 1.54, 0, 1, 0.2, 0.75));
    this.stone = E.part(B => { B.add(GEO.cyl(4, 0.32, 0.5), '#e8b9c9', 0, OB.len / 2, 0, 0, Math.PI / 4, 0, 0.26, OB.len, 0.26); B.add(GEO.cone(4), GOLD, 0, OB.len + 0.06, 0, 0, Math.PI / 4, 0, 0.166, 0.12, 0.166); });
    this.r1 = E.part(B => B.box(ROPE, 0, 1, -0.01, 0.01, -0.01, 0.01)); this.r2 = E.part(B => B.box(ROPE, 0, 1, -0.012, 0.012, -0.012, 0.012));
    this.loop = E.part(B => B.add(GEO.ring(0.07, 12), ROPE, 0, 0, 0, Math.PI / 2, 0, 0, 0.3, 0.3, 0.3)); this.loop.position.set(OB.loop[0], 0.03, OB.loop[1]);
    this.show(E);
  },
  show(E) {
    const s = this.s, q = ease(s.q), th = OB.lie + (OB.lean - OB.lie) * q - OB.lean * ease(s.r) * (s.q >= 1 ? 1 : 0), m = this.stone;
    m.position.set(1.0 + 0.3 * q, 0.7 - 0.615 * q, 0.45); m.rotation.z = th;
    this.sand.scale.y = 0.55 - 0.47 * q;
    const top = [m.position.x - Math.sin(th) * OB.len, m.position.y + Math.cos(th) * OB.len, 0.45], ring = [OB.ring[0], 0.06, OB.ring[1]];
    this.r1.visible = s.q >= 1 && !s.done; if (this.r1.visible) E.span(this.r1, top, ring);
    this.r2.visible = s.hitched; if (s.hitched) E.span(this.r2, ring, [E.t.u, 0.09, E.t.v]);
    this.loop.visible = s.q >= 1 && !s.hitched && !s.done;
  },
  update(dt, E) {
    const s = this.s, k = E.k, t = E.t;
    if (s.q < 1) {
      if (E.on(this.plate, 0.05)) {
        s.q = Math.min(1, s.q + dt / 3.4); if ((s.hiss = (s.hiss || 0) + dt) > 0.25) { s.hiss = 0; k.synth.noise(0.3, { vol: 0.03, lp: 3200 }); E.puff(1.3, 0.12, 0.8, 3, { spread: 0.15, up: 0.15, color: 0xd9b877, life: 0.7 }); }
        if (s.q >= 1) { E.note(110, 0.3, { type: 'sine', vol: 0.1 }); }
      }
    } else if (!s.done) {
      if (!s.hitched) { if (t.low && hyp(t.u - OB.loop[0], t.v - OB.loop[1]) < 0.4) { s.hitched = true; s.slack = 0; E.note(196, 0.12, { type: 'square', vol: 0.04 }); E.note(262, 0.16, { type: 'square', vol: 0.04, at: 0.09 }); } }
      else {
        // the rope pays out round the ring as the stone comes over: as fast as the stone will come, and no faster
        const len = OB.rope + OB.haul * s.r, h = E.tether(OB.ring[0], OB.ring[1], len, 0.45);
        if (h.taut) { if (h.dv / (h.d || 1) > 0.35) { s.r = Math.min(1, s.r + dt * 0.45 / OB.haul); s.slack = 0; if ((s.creak = (s.creak || 0) + dt) > 0.2) { s.creak = 0; E.note(80 + Math.random() * 30, 0.1, { type: 'sawtooth', vol: 0.02 }); } } else if ((s.slack += dt) > 0.6) s.hitched = false; } else s.slack = 0;
        if (!t.low || hyp(t.u - OB.ring[0], t.v - OB.ring[1]) > 4) s.hitched = false;
        if (s.r >= 1) { s.done = true; s.hitched = false; s.rest = 0; E.note(65, 0.5, { type: 'sine', vol: 0.14 }); k.synth.noise(0.3, { vol: 0.07, lp: 400 }); E.puff(1.3, 1.4, 0.45, 26, { spread: 0.4, up: 0.6 }); E.win(); }
      }
    } else if (!E.here && (s.rest += dt) > 12) this.reset(E);
    this.show(E);
  },
  reset(E) { Object.assign(this.s, { q: 0, r: 0, hitched: false, slack: 0, done: false, rest: 0 }); this.show(E); },
});

// ---------------------------------------------------------------- Gallery 153: the water screw
// A screw in a trough, sloping up from a pool to a bed of earth. On the plate the toy treads it round, as it was worked,
// and water comes up it a pocket to each turn until the bed is wet and the seed is up.
const helix = (turns, segs, r0, r1) => {
  const P = [], n = turns * segs, at = (i, r) => { const a = i / segs * 2 * Math.PI; return [Math.cos(a) * r, i / n, Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) { const a = at(i, r0), b = at(i, r1), c = at(i + 1, r1), d = at(i + 1, r0); P.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); }      // (both faces)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2).fill(0.5), 2)); g.computeVertexNormals(); return g;
};
const SC = { a: [0.42, 0.11], b: [1.08, 0.63], v: 0.6, turns: 5 };
SC.len = Math.hypot(SC.b[0] - SC.a[0], SC.b[1] - SC.a[1]); SC.tilt = Math.atan2(SC.b[1] - SC.a[1], SC.b[0] - SC.a[0]) - Math.PI / 2;
exhibit({
  id: 'screw', room: 'G153', at: [224.95, 132.6], face: 'n', size: [2.8, 1.9],
  title: 'Lift water with a screw', where: 'Gallery 153',
  label: 'A turning screw lifts water, a pocketful a turn. It was worked by treading.',
  how: 'Sit on the plate.',
  done: 'Water, uphill.',
  text: 'A screw turning in a trough lifts water: every turn carries a pocketful up. A Greek historian wrote that it watered the fields of the Nile delta, and credited it to Archimedes, who lived about 2,250 years ago, though nobody is sure he invented it. It was turned by treading on it, as a wall painting from Pompeii shows. Screws like it still lift water in pumping stations today.',
  build(E) {
    const S = E.S, s = this.s = { spin: 0, w: 0, done: false, rest: 0, tick: 0, told: 0 };
    E.mat('#12303a', '#59c7b5');
    E.board(-0.68, 1.3, { accent: '#59c7b5', bg: '#0e242b', draw: (g, w, h) => {
      g.fillStyle = WATER; g.fillRect(40, 150, 150, 40); g.fillStyle = MUD; g.fillRect(360, 70, 152, 120);
      g.save(); g.translate(120, 160); g.rotate(-0.5); g.fillStyle = WOOD2; g.fillRect(0, -26, 300, 52); g.strokeStyle = '#e0b678'; g.lineWidth = 6; for (let x = 12; x < 296; x += 30) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 20, -22); g.stroke(); } g.fillStyle = WATER; for (let x = 20; x < 290; x += 30) { g.beginPath(); g.ellipse(x + 2, 16, 9, 5, 0, 0, 7); g.fill(); } g.restore();
      person(g, 258, 62, 48, CREAM, 0.3); arrow(g, 150, 110, 196, 84, CREAM, 4);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#7fc45a'; g.beginPath(); g.moveTo(392 + i * 28, 70); g.lineTo(398 + i * 28, 46); g.lineTo(404 + i * 28, 70); g.fill(); }
    } });
    // the pool, the bed of earth, and the trough the screw lies in
    S.box(MUD, 0.15, 0.78, 0, 0.1, 0.25, 0.95); S.flat(WATER, 0.2, 0.73, 0.3, 0.9, 0.105);
    S.box(MUD, 1.0, 1.38, 0, 0.52, 0.25, 0.95); S.flat('#5b4026', 1.04, 1.34, 0.29, 0.91, 0.525);
    const mu = (SC.a[0] + SC.b[0]) / 2, my = (SC.a[1] + SC.b[1]) / 2, sl = SC.tilt + Math.PI / 2, nx = -Math.sin(sl), ny = Math.cos(sl);
    S.add(GEO.box, WOOD2, mu - nx * 0.15, my - ny * 0.15, SC.v, 0, 0, sl, SC.len + 0.06, 0.03, 0.34);
    for (const v of [-0.17, 0.17]) S.add(GEO.box, WOOD2, mu - nx * 0.07, my - ny * 0.07, SC.v + v, 0, 0, sl, SC.len + 0.06, 0.16, 0.025);
    E.solid(0.12, 1.4, 0.2, 1.0, 0.9);
    this.plate = E.pad(0.75, 1.42, 0.6, plate(E, 'TREAD', '#c9efe8', g => { g.strokeStyle = '#0f5a50'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 30, 0.6, 5.4); g.stroke(); arrow(g, 22, -20, 30, -6, '#0f5a50', 9); }, '#0f5a50'), '#2f8f80');
    const frame = this.frame = new THREE.Group(); frame.position.set(SC.a[0], SC.a[1], SC.v); frame.rotation.z = SC.tilt; E.group.add(frame);
    this.screw = E.part(B => {
      B.add(GEO.cyl(8), WOOD, 0, SC.len / 2, 0, 0, 0, 0, 0.06, SC.len + 0.2, 0.06); B.add(helix(SC.turns, 14, 0.03, 0.135), '#e6bd7a', 0, 0, 0, 0, 0, 0, 1, SC.len, 1);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; B.add(GEO.box, '#e0683a', Math.cos(a) * 0.15, SC.len + 0.06, Math.sin(a) * 0.15, 0, -a, 0, 0.05, 0.1, 0.03); }      // the cleats the feet go on
      B.add(GEO.cyl(8), WOOD2, 0, SC.len + 0.06, 0, 0, 0, 0, 0.28, 0.08, 0.28);
    }); frame.add(this.screw);
    this.water = E.part(B => { for (let i = 0; i < SC.turns; i++) B.add(GEO.ball(8, 5), WATER, 0.07, i * SC.len / SC.turns, 0, 0, 0, 0, 0.11, 0.07, 0.2); }, true); frame.add(this.water); this.water.visible = false;
    this.wet = E.part(B => B.flat('#2f6f8f', 0, 0.3, 0.29, 0.91, 0.53)); this.wet.position.x = 1.04;
    this.crop = E.part(B => shoots(B, 1.06, 1.32, 0.32, 0.88, 5, 3)); this.crop.position.y = 0.525;
    this.show();
  },
  show() {
    const s = this.s, pitch = SC.len / SC.turns;
    this.screw.rotation.y = -s.spin; this.water.visible = s.w > 0.04; this.water.position.y = ((s.spin / (2 * Math.PI)) % 1) * pitch;
    const g = clamp((s.w - 0.2) / 0.8, 0, 1);
    this.wet.visible = g > 0; this.wet.scale.x = Math.max(0.001, Math.min(1, g * 1.6)); this.crop.visible = g > 0.05; this.crop.scale.y = Math.max(0.001, 0.2 * ease(g));
  },
  update(dt, E) {
    const s = this.s, k = E.k;
    if (!s.done && E.on(this.plate, 0.05)) {
      s.spin += dt * 3.4; s.w = Math.min(1, s.w + dt / 6.5);
      if (Math.floor(s.spin / (Math.PI / 2)) !== s.tick) { s.tick = Math.floor(s.spin / (Math.PI / 2)); E.note(s.tick % 2 ? 180 : 150, 0.05, { type: 'square', vol: 0.03 }); if (s.tick % 4 === 0 && s.w > 0.2) k.synth.noise(0.25, { vol: 0.035, lp: 2600 }); }
      if (s.w >= 1) { s.done = true; s.rest = 0; E.puff(1.19, 0.9, 0.6, 22, { spread: 0.4, up: 0.5, color: 0xb8f08a }); E.win(); }
    }
    if (s.done && !E.here && (s.rest += dt) > 12) this.reset(E);
    this.show();
  },
  reset(E) { Object.assign(this.s, { w: 0, done: false, rest: 0 }); this.show(); },
});
