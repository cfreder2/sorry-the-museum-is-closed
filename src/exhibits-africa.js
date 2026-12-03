// The hands-on exhibits for Gallery 227 (src/exhibits.js is the kit; docs/EXHIBITS.md has what each one states and where
// it can be checked): brass cast by the lost-wax way, as the Edo casters of Benin City cast it; a Yorùbá phrase said on a
// dùndún; a strip of kente woven and sewn into a cloth, as Asante and Ewe weavers make it.
//
// Each is about a craft and the people whose craft it is, named, and in the present where it is still done. Nothing that
// stands in the room is made a toy of: no figure is touched, moved or copied, and what is cast here is a plain armlet.
//
// WHERE THEY STAND: Gallery 227 has a scene of its own in its north-east corner (src/scavengers.js: the wrecked robot, x 46.4 to
// 54.2, z 119.8 to 127.2), whose cameras look across that corner from the room side, so nothing tall stands within four
// metres west or south of it. The drum is on the north wall between its two doorways, the casting on the west wall and
// the loom on the east, both south of the side doors: clear of the scene, the works, the cases, the stunt kit under the
// skylight, the hoops, the cones and the lion (tools/dev/exhibits.mjs checks).
import * as THREE from 'three';
import { exhibit, GEO } from './exhibits.js';
import { SANS, fitText } from './textures.js';

const PLACE = {
  lostwax: { room: 'G227', at: [30, 137.9], face: 'e' },
  drum: { room: 'G227', at: [38.3, 119.8], face: 's' },
  kente: { room: 'G227', at: [54.2, 137.6], face: 'w' },
};
const put = (id, def) => { const p = PLACE[id]; if (p) exhibit({ id, room: p.room, at: p.at, face: p.face, ...def }); };

const INK = '#1f1a12', CREAM = '#f4ecd8', WOOD = '#7a5230', WOOD2 = '#5a3a20', CLAY = '#9a6a48', WAX = '#f2cf5a', BRASS = '#e9b83a', FIRE = '#ff8a2a', STONE = '#8d8a84';
const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => x * x * (3 - 2 * x);
const label = (g, text, x, y, px, col = CREAM, weight = '700') => { g.fillStyle = col; g.font = `${weight} ${px}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); };
const arrow = (g, x0, y0, x1, y1, col, wd = 5) => { const a = Math.atan2(y1 - y0, x1 - x0); g.strokeStyle = g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 14 * Math.cos(a - 0.5), y1 - 14 * Math.sin(a - 0.5)); g.lineTo(x1 - 14 * Math.cos(a + 0.5), y1 - 14 * Math.sin(a + 0.5)); g.fill(); };
const plate = (E, word, bg, icon, ink = INK) => E.cell(128, 128, g => { const w = 160, h = 160; g.scale(0.8, 0.8); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12); if (icon) { g.save(); g.translate(w / 2, word ? 66 : 80); icon(g); g.restore(); } if (word) { g.fillStyle = ink; fitText(g, word, { x: w / 2, y: 132, w: w - 28, h: 30, px: 26, weight: '700', family: SANS }); } });
const num = (n, col = INK) => g => { g.fillStyle = col; g.font = `700 76px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4); };

// ---------------------------------------------------------------- brass, by the lost-wax way
// Four plates and a hearth. One: the armlet is modelled in wax. Two: it is cased in clay, with a cup left to pour by.
// Three: the bellows, the fire comes up, and the wax runs out. Four: the crucible is tipped and the brass
// goes in where the wax was. Then the clay has to be broken, and the toy does it: a bump, and there is the casting.
const LW = { u: 0.85, v: 0.7, y: 0.2 };
put('lostwax', {
  size: [3.6, 2.3],
  title: 'Cast it in brass', where: 'Gallery 227',
  label: 'Lost-wax casting, as in Benin City: brass takes the place of a wax model.',
  how: 'Plates one to four. Then bump the mould.',
  done: 'Cast in brass.',
  text: 'This is lost-wax casting. The caster models the thing in beeswax, cases it in clay and bakes it: the wax melts and runs out, and molten brass is poured into the hollow it leaves. The clay has to be broken to get the casting out, so each one is made only once. The brass casters’ guild of Benin City in Nigeria, Igun Eronmwon, has cast this way for centuries, and still does. The Edo head in this room was made like this.',
  build(E) {
    const S = E.S, s = this.s = { step: 0, a: 0, fire: 0, pour: 0, crack: 0, rest: 0, nag: 0 };
    if (!E.k.museum.arts.some(a => a.room === E.room.id && /Uhunmwun|Head/i.test(a.work.t || '') && /Edo/i.test(a.work.a || ''))) this.text = this.text.replace(' The Edo head in this room was made like this.', '');
    E.mat('#3a1f14', '#f0a640');
    E.board(-0.9, 1.6, { accent: '#f0a640', bg: '#24130c', draw: (g, w, h) => {
      // the five states of it, in a row: wax, cased, the wax run out, the brass in, broken out
      const at = (i, word, pic) => { const x = 54 + i * 101; g.save(); g.translate(x, 84); pic(); g.restore(); label(g, String(i + 1), x - 30, 22, 20, '#f0a640'); label(g, word, x, 164, 14, CREAM, '600'); };
      const ring = col => { g.strokeStyle = col; g.lineWidth = 11; g.beginPath(); g.arc(0, 4, 24, 0, 7); g.stroke(); };
      const lump = () => { g.fillStyle = CLAY; g.beginPath(); g.ellipse(0, 6, 42, 38, 0, 0, 7); g.fill(); g.fillRect(-12, -46, 24, 20); };
      at(0, 'wax', () => ring(WAX));
      at(1, 'clay', () => { lump(); g.globalAlpha = 0.5; ring(WAX); g.globalAlpha = 1; });
      at(2, 'fire', () => { lump(); ring('#3a1f14'); g.fillStyle = WAX; for (const y of [50, 60]) { g.beginPath(); g.arc(0, y, 4, 0, 7); g.fill(); } g.fillStyle = FIRE; g.beginPath(); g.moveTo(-40, 60); g.lineTo(-30, 30); g.lineTo(-22, 60); g.moveTo(22, 60); g.lineTo(32, 30); g.lineTo(40, 60); g.fill(); });
      at(3, 'pour', () => { lump(); ring(FIRE); g.fillStyle = FIRE; g.fillRect(-3, -70, 6, 30); });
      at(4, 'break', () => { ring(BRASS); g.fillStyle = CLAY; for (const [x, y, a] of [[-44, 30, 0.4], [40, 36, -0.6], [-30, -34, 1], [36, -30, 2]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-9, -6, 18, 12); g.restore(); } });
    } });
    // the hearth: a ring of stones with the work on a block in the middle, the furnace wall behind, the bellows beside
    S.add(GEO.cyl(12), STONE, LW.u, 0.03, LW.v, 0, 0, 0, 0.9, 0.06, 0.9); S.add(GEO.cyl(8), '#55524c', LW.u, 0.13, LW.v, 0, 0, 0, 0.36, 0.14, 0.36); E.solid(LW.u - 0.19, LW.u + 0.19, LW.v - 0.19, LW.v + 0.19, 0.6);
    S.box('#6b3a26', LW.u - 0.5, LW.u + 0.5, 0, 0.7, 0.12, 0.26);
    S.add(GEO.cone(4), WOOD2, LW.u - 0.62, 0.12, LW.v + 0.05, 0, 0, Math.PI / 2, 0.24, 0.4, 0.3);
    E.solid(LW.u - 0.52, LW.u + 0.52, 0.1, 0.28, 0.75);
    const tag = ['WAX', 'CLAY', 'FIRE', 'POUR'];
    this.plates = [-0.75, 0.05, 0.85, 1.65].map((u, i) => E.pad(u - 0.2, 1.7, 0.56, plate(E, tag[i], '#f6dfb4', num(i + 1, '#5a2410'), '#5a2410'), '#a55a22'));
    const here = m => { m.position.set(LW.u, LW.y, LW.v); return m; };
    const ring = col => B => B.add(GEO.ring(0.16, 14), col, 0, 0.05, 0, Math.PI / 2, 0, 0, 0.3, 0.3, 0.3);
    this.wax = here(E.part(ring(WAX)));
    this.mould = here(E.part(B => { B.add(GEO.ball(10, 7), CLAY, 0, 0.09, 0, 0, 0, 0, 0.48, 0.3, 0.48); B.add(GEO.cyl(8, 0.5, 0.3), CLAY, 0, 0.26, 0, 0, 0, 0, 0.14, 0.1, 0.14); }));
    this.brass = here(E.part(ring(BRASS), true));
    this.flame = here(E.part(B => { for (let i = 0; i < 7; i++) { const a = i * 0.9; B.add(GEO.cone(5), i % 2 ? FIRE : '#ffc23a', Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3, 0, a, 0, 0.14, 0.3 + (i % 3) * 0.08, 0.14); } }, true));
    this.pot = E.part(B => { B.add(GEO.cyl(8, 0.5, 0.34), '#3b3f45', 0, 0, 0, 0, 0, 0, 0.2, 0.18, 0.2); B.add(GEO.cyl(8), FIRE, 0, 0.085, 0, 0, 0, 0, 0.16, 0.02, 0.16); B.box('#3b3f45', -0.5, -0.1, -0.012, 0.012, -0.012, 0.012); }); this.pot.position.set(LW.u + 0.22, LW.y + 0.62, LW.v);
    this.run = E.part(B => B.box(FIRE, -0.02, 0.02, -1, 0, -0.02, 0.02), true);
    this.show();
  },
  show() {
    const s = this.s, grow = s.step === 1 ? ease(Math.min(1, s.a)) : 1, coat = s.step === 2 ? ease(Math.min(1, s.a)) : 1;
    this.wax.visible = s.step >= 1 && s.step < 3; this.wax.scale.setScalar(Math.max(0.001, grow));
    this.mould.visible = s.step >= 2 && s.step < 6; this.mould.scale.setScalar(Math.max(0.001, coat) * (s.step === 5 ? 1 + 0.05 * Math.sin(s.a * 9) : 1));
    this.flame.visible = s.fire > 0.02; if (this.flame.visible) this.flame.scale.set(1, s.fire * (0.8 + 0.3 * Math.sin(s.a * 31)), 1);
    const tip = ease(clamp(s.pour * 2.5, 0, 1)) * (s.pour >= 1 ? 0 : 1); this.pot.rotation.z = tip * 1.1; this.pot.visible = s.step >= 3 && s.step < 6;
    this.run.visible = s.pour > 0.3 && s.pour < 1; if (this.run.visible) { this.run.position.set(LW.u + 0.04, LW.y + 0.58, LW.v); this.run.scale.y = 0.28; }
    this.brass.visible = s.step >= 6; if (this.brass.visible) { this.brass.rotation.y = s.a * 0.8; this.brass.position.y = LW.y + 0.1 + 0.25 * ease(Math.min(1, s.crack)); this.brass.rotation.x = 1.1 * ease(Math.min(1, s.crack)); }
  },
  update(dt, E) {
    const s = this.s, k = E.k, t = E.t;
    s.a += dt;
    const on = this.plates.map(b => E.on(b)), hit = this.plates.map((b, i) => E.enter('p' + i, b)), next = Math.min(3, s.step);
    if (on[0] && s.step === 0) { s.step = 1; s.a = 0; E.note(520, 0.2, { type: 'triangle', vol: 0.06 }); }
    else if (on[1] && s.step === 1 && s.a > 1) { s.step = 2; s.a = 0; k.synth.noise(0.6, { vol: 0.04, lp: 500 }); }
    if (s.step < 4 && hit.some((h, i) => h && i !== next && i !== next - 1)) E.note(120, 0.2, { type: 'sawtooth', vol: 0.035 });      // (out of turn: a low note, and nothing happens)
    // the bellows: the fire comes up when the toy comes onto the third plate, and the wax runs out (once begun, it burns to the end)
    if (s.step === 2 && s.a > 1 && (s.fire > 0 || on[2])) { s.fire = Math.min(1, s.fire + dt / 1.6); if ((s.puff = (s.puff || 0) + dt) > 0.22) { s.puff = 0; k.synth.noise(0.2, { vol: 0.03, lp: 900 }); E.puff(LW.u, LW.y + 0.02, LW.v + 0.3, 2, { spread: 0.1, up: 0.1, color: 0xf2cf5a, life: 0.8 }); } if (s.fire >= 1) { s.step = 3; s.a = 0; E.note(330, 0.3, { type: 'sine', vol: 0.06 }); } }
    else if (s.step === 2) s.fire = Math.max(0, s.fire - dt);
    if (s.step === 3 && (s.pour > 0 || on[3])) { if (s.pour <= 0) k.synth.noise(1.2, { vol: 0.05, lp: 1500 }); s.pour += dt / 1.5; if (s.pour >= 1) { s.step = 4; s.a = 0; } }      // (once begun it is poured to the end)
    if (s.step >= 4) s.fire = Math.max(0, s.fire - dt / 2);
    if (s.step === 4 && s.a > 1.2) s.step = 5;      // (cooled: the mould stirs on its block until it is bumped, show())
    // broken open by the toy itself
    if (s.step === 5 && t.low && hyp(t.u - LW.u, t.v - LW.v) < 0.5) { s.step = 6; s.crack = 0.001; s.a = 0; k.synth.noise(0.25, { vol: 0.09, lp: 2600 }); E.note(1568, 0.9, { type: 'sine', vol: 0.05 }); E.puff(LW.u, LW.y + 0.15, LW.v, 22, { spread: 0.45, up: 0.5, color: 0xb07a55, life: 0.9 }); }
    if (s.step === 6) { if (s.crack < 1) { s.crack = Math.min(1, s.crack + dt / 0.8); if (s.crack >= 1) { s.rest = 0; E.puff(LW.u, LW.y + 0.5, LW.v, 20, { spread: 0.3, up: 0.4 }); E.win(); } } else if (!E.here && (s.rest += dt) > 12) this.reset(E); }
    this.show();
  },
  reset(E) { Object.assign(this.s, { step: 0, a: 0, fire: 0, pour: 0, crack: 0, rest: 0 }); E.was.clear(); this.show(); },
});

// ---------------------------------------------------------------- the talking drum
// Three plates, low, middle and high (set in a triangle, so that the way from any one to another does not cross the
// third), and four things to say on them: the word for a drum, the drum's own name, the
// name of the language, and a welcome. The marks over the letters are the tune: that is the whole of the lesson.
const TONE = [196, 233, 277], SAY = [
  { w: 'ìlù', m: 'a drum', t: [0, 0] },
  { w: 'dùndún', m: 'this kind of drum', t: [0, 2] },
  { w: 'Yorùbá', m: 'the language', t: [1, 0, 2] },
  { w: 'Ẹ káàbọ̀', m: 'welcome', t: [1, 2, 0, 0] },
];
const dotX = (i, n) => 128 + (i - (n - 1) / 2) * 46;
put('drum', {
  size: [3.4, 2.8],
  title: 'Make the drum talk', where: 'Gallery 227',
  label: 'Yorùbá is spoken high, middle and low. The dùndún follows those tones, so it talks.',
  how: 'Play the dots: low, middle, high.',
  done: 'The drum talks.',
  text: 'Yorùbá, spoken by millions of people in Nigeria and beyond, is a tone language: each part of a word is said high, middle or low, and the marks over the letters show which. The dùndún, an hourglass-shaped drum, can follow those tones, because squeezing its cords tightens the skins and raises the note. So a drummer can make the drum speak: greetings, proverbs, praise.',
  build(E) {
    const S = E.S, s = this.s = { r: 0, i: 0, wait: 0, beat: 0, rest: 0, done: false };
    E.mat('#2d1a3a', '#f08a5a');
    E.board(-0.95, 1.5, { accent: '#f08a5a', bg: '#1e1128', draw: (g, w, h) => {
      // how the spelling shows the tune
      const row = (y, mark, word, col) => { label(g, mark, 190, y, 40, col); label(g, word, 300, y, 26, CREAM, '600'); };
      row(38, 'á', 'high', '#ffd866'); row(94, 'a', 'middle', '#f4ecd8'); row(150, 'à', 'low', '#8ec7f0');
    } });
    // the drum on its stand: two bowls joined at a narrow waist, a skin at each end, the cords from skin to skin
    S.box(WOOD2, -0.05, 0.05, 0, 0.42, 0.55, 0.65); S.box(WOOD2, -0.25, 0.25, 0, 0.04, 0.4, 0.8); E.solid(-0.4, 0.4, 0.3, 0.9, 0.9);
    this.drum = E.part(B => {
      for (const d of [-1, 1]) { B.add(GEO.cyl(12, 0.5, 0.26), WOOD, d * 0.17, 0, 0, 0, 0, -d * Math.PI / 2, 0.36, 0.34, 0.36); B.add(GEO.cyl(12), '#f1e2c2', d * 0.345, 0, 0, 0, 0, Math.PI / 2, 0.4, 0.02, 0.4); }
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; B.add(GEO.box, '#e9d9b0', 0, Math.cos(a) * 0.15, Math.sin(a) * 0.15, a, 0, 0, 0.68, 0.012, 0.012); }
    }); this.drum.position.set(0, 0.62, 0.6); this.drum.rotation.y = 0.5;
    // what is to be said: the word with its marks, what it means, and its tune as dots on three lines
    S.box('#1e1128', 0.42, 1.62, 0.5, 1.26, 0.04, 0.085); E.solid(0.4, 1.64, 0, 0.1, 1.3);
    this.words = SAY.map(q => { const c = E.cell(256, 160, (g, w, h) => { g.fillStyle = '#1e1128'; g.fillRect(0, 0, w, h); label(g, q.w, w / 2, 34, 42, '#ffd866'); label(g, '“' + q.m + '”', w / 2, 70, 17, CREAM, '600'); g.strokeStyle = 'rgba(244,236,216,0.35)'; g.lineWidth = 2; for (const y of [96, 118, 140]) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 24, y); g.stroke(); } q.t.forEach((tn, i) => { g.fillStyle = ['#8ec7f0', '#f4ecd8', '#ffd866'][tn]; g.beginPath(); g.arc(dotX(i, q.t.length), 140 - tn * 22, 10, 0, 7); g.fill(); }); }), m = E.part(B => B.wall(c, -0.58, 0.58, -0.3625, 0.3625, 0), true); m.position.set(1.02, 0.88, 0.09); m.visible = false; return m; });
    this.here = E.part(B => B.add(GEO.cone(3), '#ff5a3a', 0, 0, 0, 0, 0, 0, 0.07, 0.07, 0.03), true);
    const col = ['#8ec7f0', '#f4ecd8', '#ffd866'], word = ['LOW', 'MID', 'HIGH'];
    this.plates = [[-0.95, 1.5], [0, 2.35], [0.95, 1.5]].map(([u, v], i) => E.pad(u, v, 0.62, plate(E, word[i], col[i], g => { g.fillStyle = INK; for (let q = 0; q < 3; q++) g.fillRect(-36, -30 + q * 28, 72, 3); g.beginPath(); g.arc(0, 26 - i * 28, 13, 0, 7); g.fill(); }), '#5a2a3a'));
    this.show();
  },
  show() {
    const s = this.s, q = SAY[Math.min(s.r, SAY.length - 1)];
    this.words.forEach((m, i) => { m.visible = i === Math.min(s.r, SAY.length - 1); });
    const px = 1.16 / 256, i = Math.min(s.i, q.t.length - 1); this.here.visible = !s.done && s.wait <= 0;
    this.here.position.set(1.02 + (dotX(i, q.t.length) - 128) * px, 0.88 + 0.3625 - (166 - q.t[i] * 22 + 0) * px + 0.02, 0.1);
    const b = 1 + 0.12 * Math.max(0, s.beat); this.drum.scale.set(1, b, b);
  },
  hit(E, tn, at = 0) { E.note(TONE[tn], 0.32, { type: 'sine', vol: 0.16, at }); E.note(TONE[tn] * 2.02, 0.08, { type: 'triangle', vol: 0.05, at }); E.k.synth.noise(0.05, { vol: 0.05, lp: 1200, at }); },
  update(dt, E) {
    const s = this.s;
    s.beat = Math.max(0, s.beat - dt * 6);
    if (s.wait > 0) { if ((s.wait -= dt) <= 0) { s.r++; s.i = 0; if (s.r >= SAY.length) { s.done = true; s.rest = 0; E.puff(0, 1.1, 0.6, 26, { spread: 0.6, up: 0.5 }); E.win(); } } }
    else if (!s.done) this.plates.forEach((b, tn) => {
      if (!E.enter('t' + tn, b)) return;
      const q = SAY[s.r]; this.hit(E, tn); s.beat = 1;
      if (tn === q.t[s.i]) { if (++s.i >= q.t.length) { q.t.forEach((x, n) => this.hit(E, x, 0.7 + n * 0.26)); s.wait = 0.9 + q.t.length * 0.26 + 0.5; } }
      else { s.i = tn === q.t[0] ? 1 : 0; }      // a wrong note: the word is begun again (with this note, if it is the first)
    });
    if (s.done && !E.here && (s.rest += dt) > 12) this.reset(E);
    this.show();
  },
  reset(E) { Object.assign(this.s, { r: 0, i: 0, wait: 0, beat: 0, rest: 0, done: false }); E.was.clear(); this.show(); },
});

// ---------------------------------------------------------------- a strip of kente
// A narrow loom, its warp stretched away along the wall to the stone that holds it taut, and two plates for the two
// feet. Left, right, left, right: each press changes over the two sets of threads and sends the shuttle across, and the
// strip grows out along the bench, a hand wide. Eight passes, and it is cut and sewn in beside the others on the wall.
const KE = { loom: 1.2, v: 0.75, picks: 8, col: ['#e9b83a', '#1f7a3a', '#c2281f', '#16161a', '#2f5fb0'] };
// The pattern of a strip, down its length: blocks of weft colour between stretches of warp stripes.
const stripPic = (g, w, h, seed) => { let q = seed; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let y = 0; y < h;) { const tall = 18 + Math.floor(R() * 14); if (Math.floor(y / 24) % 2) { for (let x = 0; x < w; x += w / 6) { g.fillStyle = KE.col[Math.floor(R() * 5)]; g.fillRect(x, y, w / 6 + 1, tall); } } else { g.fillStyle = KE.col[Math.floor(R() * 3)]; g.fillRect(0, y, w, tall); g.fillStyle = KE.col[3]; for (let k = 4; k < tall; k += 8) g.fillRect(0, y + k, w, 2); } y += tall; } };
put('kente', {
  size: [3.6, 2.4],
  title: 'Weave a strip of kente', where: 'Gallery 227',
  label: 'Asante and Ewe weavers make one long narrow strip, then sew lengths edge to edge.',
  how: 'Left foot, right foot.',
  done: 'Sewn in.',
  text: 'Kente is woven by Asante and Ewe weavers in Ghana and Togo, on narrow looms worked with the feet. The cloth comes off the loom as one long strip only about as wide as a hand. The strip is cut into lengths and these are sewn edge to edge: a big cloth takes twenty or more.',
  build(E) {
    const S = E.S, s = this.s = { n: 0, side: -1, shed: 0, fly: 1, sew: 0, rest: 0, nag: 0, done: false };
    E.mat('#12261c', '#e9b83a');
    E.board(-1.0, 1.4, { accent: '#e9b83a', bg: '#0d1b14', draw: (g, w, h) => {
      // one strip, long and narrow; then the same cut up and sewn side by side
      g.save(); g.translate(40, 20); g.rotate(0); g.beginPath(); g.rect(0, 0, 150, 26); g.clip(); g.translate(0, 26); g.rotate(-Math.PI / 2); stripPic(g, 26, 150, 5); g.restore();
      label(g, 'one long strip', 116, 66, 15, CREAM, '600'); arrow(g, 210, 34, 262, 60, CREAM, 4);
      for (let i = 0; i < 7; i++) { g.save(); g.translate(286 + i * 27, 14); g.beginPath(); g.rect(0, 0, 25, 150); g.clip(); stripPic(g, 25, 150, 11 + i * 7); g.restore(); }
      label(g, 'cut, and sewn edge to edge', 380, 178, 15, CREAM, '600');
    } });
    // the cloth on the wall, one strip short
    const cloth = E.cell(256, 200, (g, w, h) => { g.fillStyle = '#0d1b14'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { if (i === 5) continue; g.save(); g.translate(4 + i * 31, 4); g.beginPath(); g.rect(0, 0, 29, h - 8); g.clip(); stripPic(g, 29, h - 8, 3 + i * 13); g.restore(); } });
    const last = E.cell(32, 200, (g, w, h) => stripPic(g, w, h, 3 + 5 * 13));
    S.box('#0d1b14', 0.0, 1.0, 0.5, 1.3, 0.04, 0.085); S.wall(cloth, 0.02, 0.98, 0.52, 1.28, 0.089); E.solid(-0.02, 1.02, 0, 0.1, 1.3);
    this.sewn = E.part(B => B.wall(last, 0, 0.113, 0.535, 1.265, 0), true); this.sewn.position.set(0.02 + 0.96 * (4 + 5 * 31) / 256, 0, 0.092); this.sewn.visible = false;
    // the loom: four posts and their rails, the beam the cloth winds on, and the warp away to its stone
    const L = KE.loom, V = KE.v;
    for (const u of [L - 0.25, L + 0.3]) for (const v of [V - 0.3, V + 0.3]) S.box(WOOD, u - 0.025, u + 0.025, 0, 0.95, v - 0.025, v + 0.025);
    for (const v of [V - 0.3, V + 0.3]) S.box(WOOD, L - 0.27, L + 0.32, 0.92, 0.97, v - 0.025, v + 0.025);
    S.box(WOOD2, L - 0.02, L + 0.02, 0.92, 0.97, V - 0.3, V + 0.3);
    S.add(GEO.cyl(8), WOOD2, L + 0.3, 0.45, V, Math.PI / 2, 0, 0, 0.07, 0.62, 0.07);
    const warp = E.cell(32, 64, (g, w, h) => { for (let y = 0; y < h; y += 4) { g.fillStyle = KE.col[(y / 4) % 3]; g.fillRect(0, y, w, 4); } });
    { const u0 = -1.55, u1 = L + 0.28, y0 = 0.1, y1 = 0.47, len = Math.hypot(u1 - u0, y1 - y0); S.add(GEO.box, warp, (u0 + u1) / 2, (y0 + y1) / 2, V, 0, 0, Math.atan2(y1 - y0, u1 - u0), len, 0.006, 0.16); }
    S.add(GEO.box, STONE, -1.6, 0.06, V, 0, 0, 0, 0.3, 0.12, 0.26); S.box(WOOD2, -1.78, -1.42, 0, 0.025, V - 0.16, V + 0.16);
    E.solid(L - 0.3, L + 0.36, V - 0.34, V + 0.34, 1.0); E.solid(-1.8, -1.4, V - 0.18, V + 0.18, 0.2);
    // the bench the strip is laid out along as it grows, out from the loom
    S.box(WOOD, L - 0.02, L + 0.26, 0, 0.3, V + 0.36, 2.25); E.solid(L - 0.04, L + 0.28, V + 0.34, 2.27, 0.32);
    const strip = E.cell(48, 256, (g, w, h) => stripPic(g, w, h, 3 + 5 * 13));
    this.strip = E.part(B => B.flat(strip, L + 0.03, L + 0.21, 0, 1.1, 0.305)); this.strip.position.z = V + 0.38;
    const hed = col => E.part(B => { B.box(WOOD2, -0.012, 0.012, 0.18, 0.2, -0.26, 0.26); B.box(WOOD2, -0.012, 0.012, -0.2, -0.18, -0.26, 0.26); for (let i = -5; i <= 5; i++) B.box(col, -0.004, 0.004, -0.18, 0.18, i * 0.045 - 0.003, i * 0.045 + 0.003); });
    this.h1 = hed('#f4ecd8'); this.h2 = hed('#e9b83a'); this.h1.position.set(L - 0.02, 0.6, V); this.h2.position.set(L + 0.08, 0.6, V);
    this.shuttle = E.part(B => { B.add(GEO.box, '#f4ecd8', 0, 0, 0, 0, 0, 0, 0.05, 0.035, 0.2); B.add(GEO.box, KE.col[2], 0, 0.02, 0, 0, 0, 0, 0.03, 0.02, 0.1); }, true);
    const foot = (u, word) => E.pad(u, 1.8, 0.58, plate(E, word, '#f7e6b0', g => { g.fillStyle = '#12261c'; g.beginPath(); g.ellipse(0, 4, 17, 30, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-14 + i * 9.5, -34 - (i === 1 || i === 2 ? 3 : 0), 5, 0, 7); g.fill(); } }, '#12261c'), '#8a6a1c');
    this.left = foot(-0.5, 'LEFT'); this.right = foot(0.3, 'RIGHT');
    this.show();
  },
  show() {
    const s = this.s, d = 0.07 * (s.shed * 2 - 1);
    this.h1.position.y = 0.6 + d; this.h2.position.y = 0.6 - d;
    const f = ease(clamp(s.fly, 0, 1)), dir = s.side > 0 ? 1 : -1; this.shuttle.position.set(KE.loom + 0.16, 0.6, KE.v + dir * (0.34 - 0.68 * f) * -1);
    this.strip.visible = s.n > 0 && s.sew < 1; this.strip.scale.z = Math.max(0.001, (s.n - 1 + Math.min(1, s.fly)) / KE.picks) * (1 - ease(clamp(s.sew, 0, 1)));
    this.sewn.visible = s.sew >= 1;
  },
  update(dt, E) {
    const s = this.s, k = E.k, l = E.enter('l', this.left), r = E.enter('r', this.right);
    s.shed += clamp((s.side > 0 ? 1 : 0) - s.shed, -dt * 6, dt * 6); if (s.fly < 1) s.fly = Math.min(1, s.fly + dt / 0.45);
    if (!s.done && (l || r)) {
      const side = l ? -1 : 1;
      if (s.n > 0 && side === s.side) { if (k.G.t - s.nag > 3) { s.nag = k.G.t; E.note(110, 0.2, { type: 'sawtooth', vol: 0.03 }); } }
      else {
        s.side = side; s.fly = 0; s.n++; E.note(side < 0 ? 392 : 494, 0.12, { type: 'triangle', vol: 0.07 }); k.synth.noise(0.18, { vol: 0.03, lp: 3000, at: 0.1 }); E.note(140, 0.08, { type: 'square', vol: 0.03, at: 0.42 });
        if (s.n >= KE.picks) { s.done = true; s.sew = 0.001; }
      }
    }
    if (s.done && s.sew < 1 && s.fly >= 1) { s.sew = Math.min(1, s.sew + dt / 1.2); if (s.sew >= 1) { s.rest = 0; E.puff(0.5, 1.0, 0.2, 26, { spread: 0.6, up: 0.4 }); E.win(); } }
    if (s.done && s.sew >= 1 && !E.here && (s.rest += dt) > 12) this.reset(E);
    this.show();
  },
  reset(E) { Object.assign(this.s, { n: 0, side: -1, shed: 0, fly: 1, sew: 0, rest: 0, done: false }); E.was.clear(); this.show(); },
});
