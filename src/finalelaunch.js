// Project Green Cheese, phase 3: the five notes, the tractor beam and the launch (docs/FINALE.md, beats 4 to 6).
//
// The tone console in the control room (src/finale.js draws it and calls G.finale.console.onUse; this file sets it).
//   * The five notes, as a little rhythm game (the owner, 2026-12-05: "start slower, 'bum bum' ... like Guitar Hero").
//     The craft's call is seven of its five notes (src/motif.js), new every game (callPhrases), learnt a phrase at a
//     time: the first two, slow, then three, four, five, six, then the whole call ending on the held violet, a little
//     quicker each time (PHRASES). It is played in the world, on the console itself, with nothing over the picture (the
//     owner, 2026-12-09, of the panel that used to cover the foot of the screen: "I thought we wanted to remove this ux
//     overlay, and do this all in game?"; and before, "let me use the arrow keys to move and press space when the ball
//     hits"). The camera eases round to face the five pads (framed to the screen's shape: _consoleCam). Each note is a ball
//     of light that falls down the column over its pad, a soft beat under them, into the ring round the pad: the ring
//     brightens as the ball comes in and is brightest while it can be played, and a ball played bursts in a ring of its
//     colour, the pad flashes and the note sounds. A white ring is the selector: the left and right arrows (or A and D)
//     move it along the five, and Space (or Enter) plays the pad it is on; the keys 1 to 5 play a pad straight off. A pad:
//     the D-pad or a stick moves it, A (or X) plays. On glass: tap the pad, or anywhere in its column (_lane). Esc, a pad's
//     B, or pausing (P, Menu, the pause button) steps away. The phrases are on the cargo display over the pads (_board):
//     a bar of dots for each, lit as they are played. The timing is generous. A note let go by or a slip: a soft sour
//     tone, and the mouse runs to lead the rest of the phrase; then the phrase comes again, a little slower. A phrase right and
//     the craft plays it back: the hangar and the saucer's rim answer in the notes' colours, the rim fills phrase by
//     phrase, and the archive's pictures light up on their easels, a few to a note. Nothing is said and nothing is lost.
//     The mouse teaches by doing: out of its vent the first time, it stamps each note of the first phrase on its pad as it
//     lands; after that it bops to the beat at the end of the console.
//     Done, the finale's state is 'played' (saved): a reload picks up at the beam.
//   * The beam. The ramp comes up and the saucer lifts off its cradle. A beam reaches out through the archive door
//     and takes the lit pictures one by one up into the craft; then a few books from the reading room and whatever
//     lost property you handed in. Then a cue, and it is your turn: down to the hangar floor, and the beam takes the
//     toy too (the car rides up it; the drone flies up and docks).
//   * The launch, a cinematic you can skip (a key, or SKIP): sirens and amber lamps, the silo doors part and snow
//     pours down the shaft, the platform carries the saucer up; a cut to her bedroom window across Monroe Street (the
//     opening's room, dark, the bulbs round the window) as it climbs out of the ballfield and goes east; then over Butler
//     Field, it hangs over the lake a moment, then streaks up. The state is 'launched' (saved) and the voyage takes over: startVoyage (src/voyage.js)
//     with the cargo: { arts: work records, books, items: [{ kind, name }] }. A reload in 'launched' goes straight
//     back to the voyage (src/voyage.js resumeVoyage, or from the cargo kept here if the voyage had not yet saved).
//
// Nothing here is built or run until the base is: then only while one of these is going on, and its few meshes are
// built as each part begins. The music is the game's own (src/motif.js); the call is original.
//
// For tests: G.finale.launch = { open(), close(), press(i), skip(), beam(), mode, run, phrase, phrases, done, slow, chart, auto (set:
// plays every note perfectly), cargo, want (the pad of the next note to play), sel (the pad the selector is on; settable),
// padAt(i) (where pad i is on the screen, in CSS pixels: to tap it), lt (the launch's clock), flat (her window shown) }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature, features } from './features.js';
import { MOTIF, motifVoice, hz } from './motif.js';
import { KINDS } from './lostfound.js';
import { loadBooks, booksFor } from './books.js';
import { readingList } from './taste.js';      // (the player's own reading list goes up first)
import { startVoyage, voyageSaved, voyageFinished } from './voyage.js';
import * as TX from './textures.js';
import { drawGlyph } from './glyphs.js';      // (the cargo display: the twenty slots in the visitors' numerals)
import { mice, buildMouse, poseTail } from './mice.js';
import { buildSet, lightRoom } from './openingset.js';      // (her bedroom: the launch is seen for a moment from her window)
import { EYE as FLAT_EYE } from './opening.js';
import { keepTrue } from './finish.js';
import { hazeMaterial, coneGeo } from './finale.js';      // (the call's coloured spots in the archive: _spots)
import './freeing.js';      // (the mice free the visitors, between the toy going up the beam and the launch)      // (a picture hung in the cabin: shown as it is)      // (the mouse on the console is one of the museum's own: their make, their coat)

const KEY = 'after-hours.launch';                                  // { toy, cargo }: kept at the launch, for a reload before the voyage saves
const ORDER = ['locked', 'found', 'played', 'launched', 'landed', 'opened'];
const past = (s, t) => ORDER.indexOf(s) >= ORDER.indexOf(t);
// The call, learnt a phrase at a time, as a little rhythm game (the owner, 2026-12-05: "start slower, 'bum bum', then
// gradually increase ... like Guitar Hero, giving players plenty of time"). The call is five notes (seven before 2026-12-05), new every game; each
// phrase is the first n of them, so it grows from two notes to the whole call, the last the held violet. Notes fall as balls
// of light down the five columns over the console's pads, into the rings round them, and are played as they land (_world).
//   n     notes in the phrase (the first n of the call)
//   beat  seconds between its notes (it quickens a little each phrase)
//   win   how near its landing a press still counts, either side, in seconds (generous; tighter as it goes)
// A note takes fallOf(beat) seconds to fall from the top of its column (FALL_H) to its pad. A phrase with a miss in it is played
// again, a little slower each time (SLOW, to SLOW_MAX), the mouse stamping every note of it; nothing is ever lost.
// The owner, 2026-12-05: "I don't like how large the Guitar Hero game has become; it's now too hard to complete. I need the
// kids to be able to finish it." So four short phrases (14 notes, was 27 in six), barely quickening, wide windows; a phrase
// with a miss comes again once, slower, the mouse leading, and the second time it counts whatever happens (_phraseDone).
const PHRASES = [
  { n: 2, beat: 1.05, win: 0.40 },
  { n: 3, beat: 1.00, win: 0.38 },
  { n: 4, beat: 0.95, win: 0.36 },
  { n: 5, beat: 0.90, win: 0.34 },
];
const CALL_N = PHRASES[PHRASES.length - 1].n;
const NOTES = PHRASES.reduce((s, p) => s + p.n, 0);      // (every note of every phrase: the archive's pictures light a few to a note)
const HOLD = 3;                                         // the last note of the whole call: held, three beats
const SLOW = 1.12, SLOW_MAX = 1.36;
const fallOf = beat => Math.max(1.75, beat * 2.4);
// What the craft plays: never the pads in order (1, 12, 123, 1234, 12345 was too easy to see coming: the owner,
// 2026-12-04). No note twice running, no three in a row stepping up or down the pads, at least four of the five in it,
// and it ends on the violet, held, as the motif does.
function callPhrases() {
  for (;;) {
    const s = [];
    for (let j = 0; j < CALL_N; j++) s.push(j === CALL_N - 1 ? 4 : Math.floor(Math.random() * 5));
    let ok = s[CALL_N - 2] !== 4;
    for (let j = 1; j < s.length && ok; j++) if (s[j] === s[j - 1]) ok = false;
    for (let j = 2; j < s.length && ok; j++) { const a = s[j - 1] - s[j - 2], b = s[j] - s[j - 1]; if (Math.abs(a) === 1 && a === b) ok = false; }
    if (ok && new Set(s).size >= 4) return PHRASES.map(P => s.slice(0, P.n));
  }
}
const LIFT = 1.6;
const CROSS = 9.4;      // seconds from the platform's top to over the lake (3 of them climbing out of the field: seen from her window)
const PAD_U = i => (i - 2) * 0.72, REST_U = 2.15, PAD_D = 0.12, BESIDE_D = -0.25, STAMP_D = -0.1;      // (STAMP_D: leading a phrase it stamps on the back of the pad, so the ball and the ring it falls into stay in sight in front of it)      // (BESIDE_D: just behind a pad, towards the window, where the mouse waits by the one to press without hiding it)
//      // (where along the console each pad is, and where the mouse sits and watches)                                                  // how far the craft hovers off its cradle while the beam works
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const easeIn = t => { t = Math.max(0, Math.min(1, t)); return t * t; };
const easeOut = t => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) * (1 - t); };
const COL = MOTIF.map(n => new THREE.Color(n.colour));
const VEIL_K = 0.84;                      // how much of the archive's own light goes while the craft is called (_spots)
const SPOT_K = 0.34;                      // how strong a picture's coloured spot hangs in the dark archive (_spot)
const AMBER = new THREE.Color(2.6, 1.3, 0.15), WHITE = new THREE.Color(1, 1, 1), HAZE0 = new THREE.Color(0xcfe3ff), BLACK = new THREE.Color(0, 0, 0);
// The game in the world (_world): how high over its pad a note's ball appears (m), the ball's radius, the ring round a pad it falls into.
const FALL_H = 1.45, BALL_R = 0.12, RING_R = 0.31;

const CSS = `
body.fcine #hud > :not(#toast):not(#trick) { display: none !important; }
body.fflat #toast { visibility: hidden !important; }      /* her window: no words over it (the owner wants it wordless) */
body.ftones #toast { visibility: hidden !important; }      /* the console's game: no words over it (the notes, the lights and the mouse say it) */
/* At the console, the pause button stays (and nothing else): on glass it is the way to step away (pausing leaves the pads). */
body.fcine.ftones #hud > #topleft:not(#toast):not(#trick) { display: flex !important; }
body.ftones #topleft > :not([data-act="pause"]) { display: none !important; }
#fskip[hidden] { display: none; }
#fskip { position: fixed; pointer-events: auto; height: 38px; padding: 0 16px; border-radius: 19px; border: 1px solid rgba(160,220,255,.32); background: rgba(6,10,14,.62); color: #dff3ff; font: 700 11px var(--mono, ui-monospace, monospace); letter-spacing: .18em; z-index: 26; -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); }
#fskip { right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); }
#fskip kbd { margin-left: 6px; font-size: 10px; padding: 1px 5px; }
.touch #fskip kbd { display: none; }
#ffade { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; transition: opacity .9s ease; z-index: 24; }
#ffade.white { background: #f4f7ff; }
/* Reduce motion: the fade is a slow dip to dark. Never a cut (style.css turns transitions off under .reduce: a hard flash), and never to white. */
.reduce #ffade { transition: opacity .9s linear !important; }
.reduce #ffade.white { background: #0a0c12; }
`;

feature({
  id: 'finalelaunch',

  init(k) {
    this.k = k; this.fin = features.find(f => f.id === 'finale');
    if (!this.fin || !this.fin.F) { this.fin = null; return; }
    this.run = null;          // 'tones' | 'beam' | 'cue' | 'take' | 'free' (src/freeing.js) | 'launch' while something is going on
    this.mode = null;         // in the tones: 'play' (notes falling) | 'between' (a phrase over) | 'answer' (the craft plays it back)
    this.phrase = 0; this.idx = 0; this.lit = 0; this.done = 0; this.slow = 1; this.again = false;
    this.chart = null; this.groove = null; this.auto = false; this.laneK = [0, 0, 0, 0, 0]; this.beatK = 0;
    this.q = []; this.clock = 0; this.tw = []; this.flights = [];
    this.padK = [0, 0, 0, 0, 0]; this.rim = { mode: 'chase', c: new THREE.Color(), k: 0 };
    this.booted = false; this.hooked = false; this.autoTried = false; this.artGone = false;
    this.cargo = { arts: [], books: [], items: [] };
    this.hold = (dt, inp) => this._hold(dt, inp);
    const me = this;
    k.G.finale.launch = {
      open: () => this.use(), close: () => this.closeTones(), press: i => this.press(i), skip: () => this.skip(), beam: () => this.startBeam(),
      get sel() { return me.run === 'tones' ? me.sel : null; }, set sel(i) { me._move(i - (me.sel ?? 0)); },
      padAt: i => this._padAt(i),
      get run() { return me.run; }, get mode() { return me.mode; }, get phrase() { return me.phrase; }, get idx() { return me.idx; },
      get want() { const n = me.mode === 'play' && me.chart && me.chart.notes.find(q => q.st === 0); return n ? n.i : null; },
      // (tests: auto = true plays every note perfectly as it lands; chart: the phrase now, its notes' pads, times and states)
      get auto() { return me.auto; }, set auto(v) { me.auto = !!v; },
      get frozen() { return !!me.frozen; }, set frozen(v) { me.frozen = !!v; },      // (tests: the console's clock stops, for a still at an exact moment)
      get chart() { const C = me.chart; return C && { now: me.clock, beat: C.beat, win: C.win, fall: C.fall, guided: C.guided, notes: C.notes.map(n => ({ i: n.i, at: n.at, st: n.st, hold: n.hold })) }; },
      get phrases() { return PHRASES.length; }, get done() { return me.done; }, get slow() { return me.slow; },
      get cargo() { return me.cargo; }, get lit() { return me.lit; }, get lt() { return me.run === 'launch' ? me.lt : -1; }, get flat() { return !!(me.flat && me.flat.room.visible); },
      get flights() { return me.flights.map(f => f.kind + ' ' + f.obj.position.toArray().map(v => v.toFixed(1)).join(',') + (f.obj.visible ? '' : ' hidden')); },
    };
  },

  // Asleep until the base is built; then only while something is going on (or there is something to set up once).
  active(k) {
    if (!this.fin) return false;
    if (this.run || !this.booted || this.q.length) return true;
    if (!this.fin.built) return false;
    if (!this.hooked) return true;
    const st = this.fin.save.state, vis = this.fin.baseG && this.fin.baseG.visible, T = this.teach;
    if (vis && T && (T.intro || T.plan.length || this.padK.some(v => v > 0))) return true;      // (the mouse on its way: out of its vent, or to a pad)
    if (vis && this.consoleApi && (!this.demoed || (T && T.d < 0)) && !past(st, 'played') && this.consoleApi.near()) return true;      // (pulled up to the console: it comes out; then waits by its pad, bobbing)
    return !!vis && ((st === 'played' && !this.autoTried) || (past(st, 'launched') && !this.artGone));
  },

  update(dt, k) {
    const G = k.G, fin = this.fin, st = fin.save.state;
    // Once, at the start of a game: a launch that happened but whose voyage never got going (the page left in between).
    if (!this.booted) {
      this.booted = true;
      if (st === 'launched' && G.mode === 'explore' && !G.voyage && !voyageSaved()) {
        let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* none */ }
        if (s && s.cargo) { setTimeout(() => { if (!G.voyage && G.state === 'play') startVoyage(G, { cargo: s.cargo, toy: s.toy || G.vehicle.kind, stage: 'space' }); }, 0); return; }
      }
    }
    if (!fin.built) return;
    if (!this.hooked) this._hook(k);
    if (this.frozen) { if (this.run === 'tones') this._world(0); return; }
    if (!this.run) {
      if (st === 'played' && !this.autoTried && /^B-(ctrl|hangar|archive)$/.test(G.roomId || '')) { this.autoTried = true; this._after(1.2, () => { if (!this.run && fin.save.state === 'played') this.startBeam(); }); }
      if (past(st, 'launched')) this._artGone();
      if (!this.q.length && !this.padK.some(v => v > 0)) { this.clock += dt; this._consoleIdle(k); this._teachTick(dt); return; }      // (nothing queued, no pad still fading: only the console's mouse and display)
    }
    // The clock, the queue of things to happen, the things in motion.
    this.clock += dt; this._fNow = performance.now(); this._dt = dt;
    while (this.q.length && this.q[0].t <= this.clock) this.q.shift().fn();
    if (this.run === 'tones') this._rhythmTick();
    for (let i = this.tw.length - 1; i >= 0; i--) { const w = this.tw[i]; w.t += dt; const u = Math.min(1, w.t / w.dur); w.fn(u, dt); if (u >= 1) { this.tw.splice(i, 1); if (w.done) w.done(); } }
    if (this.flights.length) this._fly(dt);
    // The pads fade, the rim answers.
    for (let i = 0; i < 5; i++) {
      if (this.holdPad && this.holdPad.i === i) this.padK[i] = 1;      // (the held note: its pad stays lit while it sounds)
      else if (this.padK[i] > 0) { this.padK[i] = Math.max(0, this.padK[i] - dt * 2.2); }
      const p = this.consoleApi && this.consoleApi.pads[i], cl = this.wld ? this.wld.close[i] : 0; if (p) p.light(Math.max(this.padK[i], this.run === 'tones' && this.mode === 'play' ? 0.2 + 0.25 * cl : 0.04));      // (and warming as a ball comes down to it: _world)
    }
    this.rim.k = Math.max(0, this.rim.k - dt * 1.6);
    this._teachTick(dt);
    if (!this.run) this._consoleIdle(k);
    { const hm = this.fin && this.fin.hazeMat; if (hm && hm.uniforms.uK.value > 0.16) { hm.uniforms.uK.value = Math.max(0.16, hm.uniforms.uK.value - dt * 0.2); hm.uniforms.uCol.value.lerp(HAZE0, Math.min(1, dt * 1.2)); } }
    if (this.beam) this._beamTick(dt);
    if (this.cam) { this.cam.t += dt; G.cineEye = this.cam.fn(this.cam.t); }
    if (this.run === 'cue') this._cueTick(dt, k);
    if (this.run === 'launch' || this.run === 'take') this._launchTick(dt, k);
  },

  // ---------------------------------------------------------------- the console wakes with the base
  _hook(k) {
    this.hooked = true;
    const fin = this.fin, c = this.consoleApi = fin.consoleApi;
    this.hangar = fin.hangar;
    if (c) c.onUse = () => this.use();
    const me = this;
    if (this.hangar) this.hangar.rim.colour((i, t) => me._rimColour(i, t));
    this._teacher(); this._display();
    if (fin.save.state === 'played') { this._screen(['CRAFT: AWAKE', 'USE TO CALL IT']); for (const e of this._easels()) e.light(1); this.lit = NOTES; }
    else if (past(fin.save.state, 'launched')) this._screen(['CRAFT: AWAY', 'LUNAR BASE']);
  },
  // Whatever is pressed at the console.
  use() {
    const k = this.k, st = this.fin.save.state;
    if (this.run === 'cue') return;
    if (this.run) return;
    if (!this.fin.built) this.fin._build();
    if (!this.hooked) this._hook(k);
    if (st === 'played') { this.startBeam(); return; }
    if (past(st, 'launched')) {
      // A voyage flown home before the Moon museum had opened (older builds offered Fly home too soon): the craft is back and
      // still loaded, and nothing else would ever start it again. The console sends it back up.
      const G = k.G, s = voyageSaved();
      if (s && s.stage === 'home' && !voyageFinished() && !G.voyage) { this._after(1.6, () => { if (!G.voyage && G.state === 'play') startVoyage(G, { cargo: s.cargo, toy: G.vehicle.kind, stage: 'space' }); }); return; }      // (no "The craft is still loaded. Off it goes again.": it is seen going. The owner, 2026-12-09: alerts purged)
      k.say('The pads are dark. The craft is resting.', 4); return;
    }
    if (!this.consoleApi) { k.say('Five pads, dark. Nothing answers.', 4); return; }
    if (!this._room()) return;
    this.openTones();
  },

  // The craft carries twenty pictures, and wakes only once ten of the living works you have woken with the green lamp (src/finale.js
  // choice(), src/greenlamp.js): until there are enough, the console says how many more.
  _room() {
    const k = this.k, c = this.fin.choice(), n = c.looked, more = c.want - n;
    if (more <= 0) return true;
    this._screen([`PICTURES ${n} / ${c.want}`, 'AWAKE ONLY']);
    // Said in the world: the display's empty slots flash, the mouse runs to it, points, and shakes its head. The line is short.
    this._refuse();
    // (no "The craft wants n more pictures.": its screen says PICTURES n / m. The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
    k.sound.tick && k.sound.tick(0.05, 520, 0.04);
    return false;
  },
  // ---------------------------------------------------------------- the five notes
  openTones() {
    const k = this.k;
    this._ui();
    this.run = 'tones'; this.mode = null; this.idx = 0; this.chart = null;
    if (!this.seq) this.seq = callPhrases();      // (kept until the call has been answered or the game starts again)
    // The selector starts on the pad of the phrase's first note (the one the mouse waits by): the first note is Space alone.
    this.sel = this.seq[this.phrase] ? this.seq[this.phrase][0] : 2; this.selX = this.sel;
    this._grip(true);
    document.body.classList.add('fcine', 'ftones');
    this._world(0); this._board();
    this._screenProg('CRAFT: LISTENING');
    this._consoleCam(true);
    this._spots(true);
    this._after(0.8, () => this._startPhrase());
    k.sound.unlock && k.sound.unlock();
  },
  closeTones() {
    if (this.run !== 'tones') return;
    this.run = null; this.mode = null; this.q.length = 0; this.chart = null; this.groove = null; this.holdPad = null;
    document.body.classList.remove('fcine', 'ftones'); this._spots(false);
    this._grip(false); this.cam = null; this.camOn = null; this.k.G.cineEye = null; this._chair(true);
    this._world(0); this._display(); if (this.teach) this._teachRun([{ u: REST_U, at: this.clock + 0.6 }], 0.6);
  },
  // Facing the five pads from the toy's side, a little above them: the five columns the balls fall down stand across the
  // middle of the picture, the rings they fall into below, the cargo display (the phrases, _board) behind them and the
  // window over it. Framed to the screen's shape every frame (a phone turned, a window made narrow): stood back until the
  // rings at both ends and the chevron over the columns are all inside the picture, a long lens on a wide screen (the
  // columns stand straighter from further off), a wider one on a tall screen rather than stand right back. glide: eased
  // round from wherever the camera was (pulling up to play); otherwise straight there (back from a shot of the craft
  // answering). The big chair is put away while you play, as the furniture is while you read a board: it stands right in
  // the way.
  _consoleCam(glide = false) {
    const c = this.consoleApi, m = c.mark, G = this.k.G, cam = G.camera, P0 = c.pads[0].mesh.position, P4 = c.pads[4].mesh.position;
    const ux = m.fz, uz = -m.fx, yR = P0.y + 0.07, yTop = P0.y + 0.17 + FALL_H + 0.3, el = 0.42;
    const look = V((P0.x + P4.x) / 2, (yR + yTop) / 2 - 0.08, (P0.z + P4.z) / 2), at = V(), out = { at, look, fov: 40 };
    // (what must be in the picture: the outer edge of each end ring, the front of the rings, the chevron at the top)
    const E = RING_R + 0.12, pts = [V(P0.x - ux * E, yR, P0.z - uz * E), V(P4.x + ux * E, yR, P4.z + uz * E), V(look.x + m.fx * (RING_R + 0.1), yR, look.z + m.fz * (RING_R + 0.1)), V(P0.x, yTop, P0.z), V(P4.x, yTop, P4.z)];
    const dir = V(m.fx * Math.cos(el), Math.sin(el), m.fz * Math.cos(el)), fw = V(), rt = V(), up = V(), d = V(), Y = V(0, 1, 0);
    let D = 3.5, asp0 = 0;
    const frame = () => {
      const asp = Math.max(0.3, cam.aspect || 16 / 9), fov = asp < 0.8 ? 60 : asp < 1.3 ? 50 : 40, t = Math.tan(fov * Math.PI / 360);
      if (asp !== asp0 || out.fov !== fov) {      // (worked out again only when the screen changes shape)
        asp0 = asp; out.fov = fov;
        for (let n = 0; n < 6; n++) {
          at.copy(look).addScaledVector(dir, D); fw.copy(look).sub(at).normalize(); rt.crossVectors(fw, Y).normalize(); up.crossVectors(rt, fw);
          let k2 = 0;
          for (const q of pts) { d.copy(q).sub(at); const z = d.dot(fw); k2 = Math.max(k2, Math.abs(d.dot(rt)) / (z * t * asp), Math.abs(d.dot(up)) / (z * t)); }
          D *= k2 / 0.9;
        }
      }
      at.copy(look).addScaledVector(dir, D);
      return out;
    };
    let fn = frame;
    if (glide && cam) {
      const a0 = cam.position.clone(), l0 = cam.getWorldDirection(V()).multiplyScalar(3).add(a0), f0 = cam.fov, dur = G.set.reduce ? 0.6 : 1.1;
      const mix = { at: V(), look: V(), fov: 50 };
      fn = t => { const to = frame(); if (t >= dur) return to; const u = ease(t / dur); mix.at.lerpVectors(a0, to.at, u); mix.look.lerpVectors(l0, to.look, u); mix.fov = f0 + (to.fov - f0) * u; return mix; };
    }
    this.cam = { t: 0, fn }; this.camOn = 'console';
    this._chair(false);
  },
  _chair(on) { if (this.fin.chair) this.fin.chair.visible = on; },
  // A phrase: its notes start falling at once, the beat pulsing under them from the first that shows. The first phrase (and
  // any phrase played again after a miss) the mouse stamps every note on its pad as it lands; otherwise it bops to the beat
  // at the end of the console, and only after a miss runs to lead the rest.
  _startPhrase() {
    if (this.run !== 'tones') return;
    const P = PHRASES[this.phrase], calm = !!this.k.G.set.reduce, slow = (this.slow || 1) * (calm ? 1.15 : 1);
    const beat = P.beat * slow, fall = fallOf(beat) * (calm ? 1.1 : 1), win = P.win * Math.min(1.3, slow);
    const S = this.seq[this.phrase], last = this.phrase === PHRASES.length - 1, h0 = this.clock + 0.5 + fall;
    const notes = S.map((i, j) => ({ i, j, at: h0 + j * beat, hold: last && j === S.length - 1 ? HOLD * beat : 0, st: 0, ht: 0 }));
    let b = h0; while (b - beat >= this.clock + 0.5 - 1e-6) b -= beat;
    const end = notes[notes.length - 1].at;
    this.chart = { beat, fall, win, notes, h0, beatAt: b, beatEnd: end + 1e-6, guided: this.phrase === 0 || !!this.again, missed: false, slip: false, end };
    this.mode = 'play'; this.idx = 0; this._board();
    this.groove = { beat, at: h0 };
    if (this.camOn !== 'console') this._consoleCam(); this._screenProg('CRAFT: LISTENING');
    if (this.chart.guided) this._lead(notes);
    else if (this.teach) this._teachRun([{ u: REST_U, at: this.clock + 0.5 }], 0.5);
  },
  // The mouse leads: on each pad as its note lands, a stamp; then back to the end to watch.
  _lead(notes) {
    const way = notes.filter(n => n.st === 0).map(n => ({ u: PAD_U(n.i), d: STAMP_D, at: n.at, stamp: true }));
    if (!way.length) return;
    way.push({ u: REST_U, at: way[way.length - 1].at + 0.9 });
    this._teachRun(way, 0.6);
  },
  // The game's clock now, between frames too: a key pressed half a frame after it was drawn is judged then.
  _now() { return this.clock + Math.max(0, Math.min(0.05, (performance.now() - (this._fNow || 0)) / 1000)); },
  press(i) {
    if (this.run !== 'tones' || !(i >= 0 && i <= 4)) return;
    this.k.sound.unlock && this.k.sound.unlock();
    const C = this.chart;
    this.sel = i; this.pressT = this.clock;      // (the selector goes to the pad played: a key, a tap, or Space where it already is)
    this.laneK[i] = Math.max(this.laneK[i], 0.5);
    if (this.mode !== 'play' || !C) return;      // (between phrases, or while the craft answers: the pad's column glows, nothing sounds)
    const t = this._now();
    let best = null;
    for (const n of C.notes) if (n.st === 0 && n.i === i && Math.abs(n.at - t) <= C.win && (!best || Math.abs(n.at - t) < Math.abs(best.at - t))) best = n;
    if (best) { this._hit(best, t); return; }
    // Not a note there: a soft sour tone. If a note was at the line in another lane, it was a slip, and the phrase comes again.
    const near = C.notes.find(n => n.st === 0 && Math.abs(n.at - t) <= C.win);
    if (near) { C.slip = true; this._sour(true); if (this.teach) this.teach.shrugT = this.clock; }
    else this._sour(true, 0.5);
  },
  _hit(n, t) {
    const C = this.chart;
    n.st = 1; n.ht = this.clock; n.off = t - n.at;
    if (this.wld) this.wld.burst[n.i] = this.clock;
    this.idx = C.notes.filter(q => q.st !== 0).length; this._board();
    this._note(n.i, n.hold ? n.hold + 0.2 : Math.min(0.55, C.beat * 0.85), false);
    if (n.hold) this.holdPad = { i: n.i, until: this.clock + n.hold };
    this.streak = (this.streak || 0) + 1;
  },
  _miss(n) {
    const C = this.chart;
    n.st = -1; n.ht = this.clock; C.missed = true; this.streak = 0;
    this.idx = C.notes.filter(q => q.st !== 0).length; this._board();
    this._sour(true);
    // The mouse to the rescue: it runs to lead what is left of the phrase, stamping each note on its pad as it lands.
    if (!C.guided) { C.guided = true; this._lead(C.notes); }
    if (this.teach) this.teach.shrugT = this.clock;
  },
  // Every frame of a phrase: the beat, notes let go by, a perfect player for tests, the end of the phrase, the drawing.
  _rhythmTick() {
    const C = this.chart, now = this.clock;
    if (C && this.mode === 'play') {
      while (C.beatAt <= now && C.beatAt <= C.beatEnd) { this._pulse(C.beatAt < C.h0 - 1e-6); C.beatAt += C.beat; }
      for (const n of C.notes) {
        if (n.st !== 0) continue;
        if (this.auto && now >= n.at) { this.sel = n.i; this._hit(n, now); continue; }
        if (now > n.at + C.win) this._miss(n);
      }
      const last = C.notes[C.notes.length - 1];
      if (C.notes.every(n => n.st !== 0) && now > last.at + Math.max(C.win, last.hold * (last.st > 0 ? 0.85 : 0)) + 0.3) this._phraseDone();
    }
    if (this.holdPad && now > this.holdPad.until) this.holdPad = null;
    this._world(this._dt || 0);
  },
  _phraseDone() {
    const C = this.chart; this.mode = 'between';
    if (C.missed && !this.again) {
      // Again, once, a little slower, the mouse leading it. (Nothing said: the notes come again.) A wrong key alone does not
      // send it round again, and a second go counts whatever happens: a child always gets through.
      this.slow = Math.min(SLOW_MAX, (this.slow || 1) * SLOW); this.again = true;
      this._after(1.3, () => { this.chart = null; this._after(0.5, () => this._startPhrase()); });
      return;
    }
    this.slow = 1; this.again = false; this.groove = null;
    this._after(0.35, () => { this.chart = null; this._answer(); });
  },
  // Right: the craft plays the phrase back, and the hangar, the rim and the archive answer in colour, a few pictures to a note.
  _answer() {
    const k = this.k, G = k.G, P = PHRASES[this.phrase], last = this.phrase === PHRASES.length - 1;
    this.mode = 'answer';
    if (this.teach) this.teach.hopT = this.clock;
    this.done = this.phrase + 1; this._board();
    this._screenProg(last ? 'CRAFT: AWAKE' : 'CRAFT: ANSWERING');
    if (G.lights && G.lights.active && !G.lights.isOn('B-hangar')) G.lights.set('B-hangar', true);
    this._answerCam(last ? 2 : this.phrase % 2);
    const easels = this._easels(), E = easels.length, beat = P.beat * 1.05;
    let t = 0.6;
    const S = this.seq[this.phrase];
    for (let j = 0; j < P.n; j++) {
      const i = S[j], dur = (last && j === P.n - 1 ? HOLD : 1) * beat, g = this.lit + j, some = easels.slice(Math.floor(g * E / NOTES), Math.floor((g + 1) * E / NOTES));      // (27 notes in all, twenty pictures: most notes light one)
      this._after(t, () => { this._note(i, dur, true, true); for (const e of some) this._lightEasel(e, i); });
      t += Math.max(dur, beat);
    }
    this.lit += P.n;
    if (!last) {
      this._after(t + 0.9, () => { if (this.run !== 'tones') return; this.phrase++; this._board(); this._consoleCam(); this._screenProg('CRAFT: LISTENING'); this._after(0.6, () => this._startPhrase()); });
      return;
    }
    // The whole call: it is awake.
    this._after(t + 0.4, () => { this.rim.mode = 'bands'; k.sound.finish && k.sound.finish(); });
    this._after(t + 1.8, () => {
      this.fin.setState('played'); this.autoTried = true;
      document.body.classList.remove('ftones'); this.run = null; this.mode = null; this.groove = null; this._chair(true); this._world(0);
      this.startBeam(true);
    });
  },
  _answerCam(p) {
    // Across the hangar from its south-east corner: the craft on the right, the archive through its door on the left.
    const shots = [
      [V(404.5, -15.0, 161.4), V(385, -16.6, 179.5), 62],            // in the archive, along the easels
      [V(407.6, -15.6, 170.0), V(380, -16.6, 178.5), 62],            // from its door
      [V(440, -14.0, 194.5), V(400, -16.4, 176), 46],                // across the hangar: the craft, and the archive through its door
    ];
    const [at, look, fov] = shots[p] || shots[0], at2 = at.clone().add(V(-0.8, 0.1, -0.6));
    this.cam = { t: 0, fn: t => ({ at: this.k.G.set.reduce ? at : at.clone().lerp(at2, ease(t / 6)), look, fov }) }; this.camOn = 'answer';
  },
  // One note: its pad, its colour on the rim and in the hangar, its sound. `craft`: the craft's own voice (louder, ringing).
  _note(i, dur, craft, answer = false) {
    const k = this.k;
    this.padK[i] = 1; if (this.laneK) this.laneK[i] = 1;
    this.rim.mode = 'flash'; this.rim.c.copy(COL[i]); this.rim.k = craft ? 1 : 0.6;
    { const hm = this.fin.hazeMat; if (hm && answer) { hm.uniforms.uCol.value.copy(WHITE).lerp(COL[i], 0.6); hm.uniforms.uK.value = 0.3; } }      // (the light in the hangar's air takes the note's colour, and settles back)
    if (answer) { const t = k.tint('B-hangar'); if (t) { t.set(WHITE.clone().lerp(COL[i], 0.55), 0.08); clearTimeout(this._tintT); this._tintT = setTimeout(() => t.off(0.9), Math.max(250, dur * 900)); } }
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx;
    motifVoice(c, out, MOTIF[i].midi, c.currentTime + 0.005, dur, craft ? 0.07 : 0.06);
    if (craft && answer) motifVoice(c, out, MOTIF[i].midi - 12, c.currentTime + 0.005, dur, 0.03);
  },
  // A gentle sour chord: a cluster round the D, soft and low. `soft`: shorter and quieter (a note let go by, a stray key).
  _sour(soft = false, k2 = 1) {
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx, t = c.currentTime, peak = (soft ? 0.018 : 0.03) * k2, len = soft ? 0.45 : 1.6;
    for (const m of [61, 62, 66.5]) {
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = hz(m - 12); f.type = 'lowpass'; f.frequency.value = 900;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.04); g.gain.setTargetAtTime(0.0001, t + (soft ? 0.12 : 0.35), soft ? 0.1 : 0.25);
      o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + len);
    }
  },
  // The beat: a soft low pulse. The count-in (before the first note lands) a little quieter.
  _pulse(count) {
    this.beatK = 1;
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx, t = c.currentTime + 0.003, g = c.createGain(), o = c.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(count ? 0.05 : 0.07, t + 0.008); g.gain.setTargetAtTime(0.0001, t + 0.03, 0.06);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4);
  },
  _easels() {
    if (this._order) return this._order;
    const h = this.fin.hangar, list = h ? h.easels.slice() : [];
    // Nearest the hangar first, from the middle of the room out.
    list.sort((a, b) => (b.position.x - a.position.x) || (Math.abs(a.position.z - 176) - Math.abs(b.position.z - 176)));
    return (this._order = list);
  },
  _lightEasel(e, i) {
    this.tw.push({ t: 0, dur: 0.5, fn: u => { e.light(ease(u)); this._spot(e, i, ease(u)); } });
    this._pools();
    const n = this._easels().indexOf(e); if (n >= 0 && this.poolMesh) { this.poolOn[n] = i; this._poolsTo(n, 1); }
  },
  // The archive dark for the call, and a spot of its note's colour on each picture as it lights (the owner, 2026-12-06: "the
  // lights need to be off where the paintings are so that there is a spotlight effect in the color of each"). The room's own
  // lights go out (src/lights.js) and the warm haze under its ceiling lamps with them; each picture lit gets a cone of haze in
  // its note's colour from the lamp over it, and its pool on the floor. No light is added: haze and glow only (artSafe, so
  // nothing is laid over the picture itself). on false: the room as it was (the call left, the beam done, a reset).
  _spots(on) {
    const G = this.k.G, fin = this.fin, L = G.lights, hz = fin && fin.archHaze;
    if (on) {
      if (this.darkWas == null && L && L.active && L.isOn) { this.darkWas = !!L.isOn('B-archive'); if (this.darkWas) L.set('B-archive', false); }
      if (hz) { if (this.warmK == null) this.warmK = hz.uniforms.uK.value; hz.uniforms.uK.value = 0; }
      this._spotBuild();
      if (this.veil) { const U = this.veil.material.uniforms.uK; this.veil.visible = true; this.tw.push({ t: 0, dur: 0.8, fn: u => { U.value = VEIL_K * ease(u); } }); }
      this._easels().forEach((e, n) => { if (!(this.poolOn && this.poolOn[n] >= 0)) e.art.mat.emissiveIntensity = 0.05; });      // (the pictures not yet lit, nearly dark)
      this.darkOn = true;
      return;
    }
    if (this.darkOn) { this._easels().forEach((e, n) => { if (!(this.poolOn && this.poolOn[n] >= 0)) e.light(0); }); this.darkOn = false; }
    if (this.veil) { this.veil.visible = false; this.veil.material.uniforms.uK.value = 0; }
    if (this.darkWas && L && L.active) L.set('B-archive', true);
    this.darkWas = null;
    if (hz && this.warmK != null) { hz.uniforms.uK.value = this.warmK; this.warmK = null; }
    for (const c of this.spotCones || []) { c.material.uniforms.uK.value = 0; c.visible = false; }
  },
  _spotBuild() {
    if (this.spotCones || !this.fin || this.fin.archTop == null) return;
    const top = this.fin.archTop, grp = new THREE.Group();
    this.spotCones = this._easels().map(q => {
      const a = q.at, m = new THREE.Mesh(coneGeo(V(a.x + 2.35, top - 0.36, a.z), V(a.x + 0.12, a.y + 1.2, a.z), 0.12, 1.15), hazeMaterial(0xffffff, 0));
      m.renderOrder = 8; m.frustumCulled = false; m.visible = false; grp.add(m); return m;
    });
    // The dark: a box just inside the archive's walls, floor and ceiling, seen from within (its back faces), that takes most of
    // the light out of whatever is behind it: the room's own surfaces. Everything standing in the room is in front of it and
    // untouched: the pictures keep their own colours, the lit ones bright under their spots, the rest let down to a glimmer.
    { const AR = this.k.plan.byId['B-archive'];
      if (AR) {
        const i = 0.03, w = AR.x1 - AR.x0 - 2 * i, d = AR.z1 - AR.z0 - 2 * i, hh = (this.fin.archTop + 0.12) - AR.y - 0.5 - i;      // (its top under the ceiling's strips and lamp heads: they go dark too)
        const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uK; void main() { gl_FragColor = vec4(vec3(uK), 1.0); }',
          side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor,
          blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
        const v = this.veil = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m);
        v.position.set((AR.x0 + AR.x1) / 2, AR.y + i + hh / 2, (AR.z0 + AR.z1) / 2); v.renderOrder = 4.5; v.frustumCulled = false; v.visible = false; grp.add(v);      // (after the warm pools on the floor, src/finale.js, 4; before the notes' coloured pools, 5, and spots, 8)
      } }
    this.fin.baseG.add(grp);
    if (this.k.G.warm) { const all = [...this.spotCones, ...(this.veil ? [this.veil] : [])]; for (const m of all) m.visible = true; const w = this.k.G.warm(grp); (w && w.then ? w : Promise.resolve()).then(() => { for (const m of this.spotCones) if (m.material.uniforms.uK.value <= 0.001) m.visible = false; if (this.veil && !this.darkOn) this.veil.visible = false; }); }
  },
  _spot(e, i, k2) {
    const n = this._easels().indexOf(e), c = this.spotCones && this.spotCones[n]; if (!c) return;
    if (i != null) c.material.uniforms.uCol.value.copy(COL[i]);
    c.material.uniforms.uK.value = SPOT_K * k2; c.visible = k2 > 0.001;
  },
  // A pool of the note's colour on the floor in front of each lit picture.
  _pools() {
    if (this.poolMesh) return;
    const E = this._easels(), n = E.length; if (!n) return;
    const m = this.poolMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false }), n);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), S = V(2.6, 2.6, 1), c = new THREE.Color(0, 0, 0);
    E.forEach((e, i) => { m.setMatrixAt(i, M4.compose(V(e.position.x + 0.9, this.fin.F.fl + 0.015, e.position.z), Q, S)); m.setColorAt(i, c); });
    m.frustumCulled = false; m.renderOrder = 5; this.fin.baseG.add(m);
    this.poolOn = new Array(n).fill(-1);
  },
  _poolsTo(n, k2) {
    const m = this.poolMesh; if (!m) return;
    const i = this.poolOn[n]; const c = i >= 0 ? COL[i].clone().multiplyScalar(0.42 * k2) : new THREE.Color(0, 0, 0);
    m.setColorAt(n, c); m.instanceColor.needsUpdate = true;
  },

  // ---------------------------------------------------------------- the beam
  startBeam(now = false) {      // (not async: nothing in it waits, and a throw after it had gripped the toy was an unhandled rejection that nothing let go of)
    const k = this.k, G = k.G, h = this.hangar || (this.hangar = this.fin.hangar);
    if (this.run && this.run !== 'tones') return;
    if (!this.hooked) this._hook(k);
    this.run = 'beam'; this.mode = null; this.q.length = 0; this.tw.length = 0;
    this._ui(); this._grip(true);
    this._flatBuild();      // (her room, for the launch: built now and its shaders warmed while the beam works, so the cut does not stall)
    document.body.classList.add('fcine'); this.skipEl.hidden = false;
    if (G.lights && G.lights.active && !G.lights.isOn('B-hangar')) G.lights.set('B-hangar', true);      // (the archive is left to its spots: its own lights on, the beam crossed a flat grey room)
    for (const e of this._easels()) e.light(1);
    this.lit = this._easels().length; this.rim.mode = 'bands';
    this._screen(['CRAFT: AWAKE', 'LOADING']);
    // The cargo: the pictures on the easels (public domain only, counted when the beam reaches them), a few books about
    // them, what you handed in.
    this.cargo = { arts: [], books: [], items: this._items() }; this.beamArts = null; this.waitArt = 0;
    // The craft wakes: the ramp in, the lift off its cradle, a hum.
    const d0 = now ? 0.6 : 0.2;
    this._shot('wake');
    this._after(d0, () => { h.ramp.raise(); this._hum(1); });      // (no "It wakes.": it is seen and heard. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    this._after(d0 + 1.9, () => this.tw.push({ t: 0, dur: 2.2, fn: u => h.craft.set(LIFT * ease(u)) }));
    this._after(d0 + 4.3, () => { this._beamOn(); this._shot('archive'); this._artsUp(); });
  },
  _cargoArts() {
    const arts = this.beamArts = this._easels().filter(e => e.art.work && !e.art.work.c && e.art.mesh.visible);
    this.cargo.arts = arts.map(e => compact(e.art.work));
    const gal = this.fin.craft && this.fin.craft.gallery; if (gal && arts.length) gal.lay(arts.length, arts.map(e => [e.art.w, e.art.h]));      // (the cabin's frames, laid out for these, empty)
    loadBooks().then(B => { if (B && !this.cargo.books.length) this.cargo.books = pickBooks(B, arts.map(e => e.art.work)); }).catch(() => {});
    return arts;
  },
  // The pictures, one by one (waiting a moment for them, if they have only just been hung).
  _artsUp() {
    const arts = this._cargoArts();
    if (!arts.length && ++this.waitArt < 12) { this._after(0.5, () => this._artsUp()); return; }
    let t = 0.9;
    arts.forEach((e, n) => { this._after(t, () => this._liftArt(e, n)); t += n < 4 ? 1.15 : 0.8; });
    this._after(0.9 + Math.min(4, arts.length) * 1.15 + 0.4, () => this._shot('stream'));
    this._after(t + 1.4, () => this._cargoIn());
  },
  _cargoIn() {
    const k = this.k, books = this.cargo.books, items = this.cargo.items;
    this._aimAt(V(386, this.fin.F.fl + 0.6, 176));
    let t = 0;
    // (no "Books from the reading room." nor "And the lost property you handed in." as they go aboard: they are seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    if (books.length) { books.forEach((b, i) => { this._after(t, () => this._liftThing('book', b, i)); t += 0.32; }); t += 1.0; }
    if (items.length) { items.forEach((it, i) => { this._after(t, () => this._liftThing('item', it, i)); t += 0.28; }); t += 1.0; }
    this._after(t + 1.6, () => this._cue());
  },
  // The cue: the beam turns down under the craft and waits. Your turn.
  _cue() {
    const k = this.k, G = k.G, F = this.fin.F;
    this.flights.length = 0;
    this.run = 'cue'; this.skipEl.hidden = true;
    this._aimAt(V(F.cx, F.fl, F.cz));
    this.cam = null; G.cineEye = null; document.body.classList.remove('fcine');
    this._grip(false);
    this._screen(['PASSENGER', 'HANGAR FLOOR']);
    const out = this._out(); if (out) { const c = k.sound.ctx; motifVoice(c, out, MOTIF[3].midi, c.currentTime + 0.05, 0.42, 0.07); motifVoice(c, out, MOTIF[4].midi, c.currentTime + 0.47, 1.4, 0.07); }
    k.callout('YOUR TURN');
    // (YOUR TURN only: no "It wants you too." The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    this.mark = { x: F.cx - 6, y: F.fl, z: F.cz, colour: '#d78cff', ring: true };
    G.mapMarks = [...(G.mapMarks || []), this.mark];
  },
  _cueTick(dt, k) {
    const v = k.v, p = v.pos, H = this.hangar.hangarRoom;
    if (!H || p.x < H.x0 + 0.3 || p.x > H.x1 - 0.3 || p.z < H.z0 + 3.2 || p.z > H.z1 - 0.3 || p.y > H.y + 3.4 || p.y < H.y - 0.5) return;
    if (this.mark) { k.G.mapMarks = (k.G.mapMarks || []).filter(m => m !== this.mark); this.mark = null; }
    this._take(v);
  },
  // The beam takes the toy: the car rides up it, turning slowly; the drone flies up it and docks.
  _take(v) {
    const k = this.k, G = k.G, port = this.hangar.beamOrigin.clone();
    this.run = 'take'; this.toy = v.kind === 'drone' ? 'drone' : 'car';
    this._grip(true); document.body.classList.add('fcine'); this.skipEl.hidden = false;
    const from = v.pos.clone(), yaw0 = v.yaw, dur = this.toy === 'drone' ? 2.3 : 3.2;
    this._aimAt(from, 0.5);
    // the camera stands in the corner of the hangar nearest the toy (but not on top of it), low, and watches it go up
    const H = this.hangar.hangarRoom, y = H.y + 1.6;
    const corners = [V(H.x0 + 3, y, H.z1 - 2.5), V(449.5, y, H.z1 - 2.5), V(H.x0 + 3, y, H.z0 + 5.5), V(448.5, y + 0.6, H.z0 + 5.5)];
    let at = corners[0], best = 1e9;
    for (const c of corners) { const d = Math.hypot(c.x - from.x, c.z - from.z); const score = d < 7 ? 1e6 - d : d; if (score < best) { best = score; at = c; } }
    this.cam = { t: 0, fn: t => ({ at, look: from.clone().lerp(port, 0.2 + 0.55 * ease(t / (dur + 0.7))), fov: 58 }) };
    this.toyPath = { from, port, yaw0, t: -0.7, dur };
    this._say(null);
    k.sound.tick(0.08, 900, 0.06);
  },

  // The mice free the visitors (src/freeing.js): Sub-level 9, then out of black aboard with them all, then the launch.
  _freeing() {
    const Fr = this.k.G.freeing;
    if (!Fr || !Fr.play) { this._launch(); return; }
    this.run = 'free';
    Fr.play(() => { if (this.run === 'free') this._launch(); });
  },

  // ---------------------------------------------------------------- the launch
  _launch() {
    const k = this.k, G = k.G, h = this.hangar, F = this.fin.F;
    this.run = 'launch'; this.lt = 0; this.lphase = -1;
    this.toyPath = null;
    const v = G.vehicle; v.group.visible = false; this._shadow(v, false);
    this._beamOff();
    this.rimOwn = false;
    this._snow(); this._amber(true);
    this._sirens(true);
    // The script: [when, what]. Times in seconds from now.
    this.script = [
      [0.0, () => this._shot('hangarUp')],
      [0.6, () => h.doors.open(5.2)],
      [1.8, () => { this.snowT = 0; this.snowM.visible = true; }],
      [5.6, () => { this._shot('field'); this.rise = 0; }],
      [11.2, () => { this._flyFree(); if (this.flat) { this._flatShow(true); this._shot('flat'); } else this._shot('over'); }],      // from her window, across the street: up it comes out of the ballfield
      [16.2, () => { if (this.flat && this.flat.room.visible) { this._flatShow(false); this._shot('over'); } }],
      [19.6, () => { this._shot('lake'); this._sirens(false); }],
      [21.6, () => this._callOver()],
      [25.4, () => { this.streak = 0; this._swell(); }],
      [28.4, () => this._fade(true, true)],
      [29.6, () => this._toVoyage()],
    ];
  },
  _launchTick(dt, k) {
    const h = this.hangar, F = this.fin.F, G = k.G, v = G.vehicle;
    // the toy on its way up the beam
    if (this.run === 'take' && this.toyPath) {
      const P = this.toyPath; P.t += dt;
      const u = Math.max(0, P.t) / P.dur;
      this._aimAt(v.pos, 0.25);
      if (P.t > 0) {
        const e = this.toy === 'drone' ? ease(u) : easeIn(u) * 0.35 + ease(u) * 0.65;
        const lift = Math.sin(Math.min(1, u) * Math.PI) * 0.6;
        v.pos.lerpVectors(P.from, P.port, e); v.pos.y += lift * (1 - u) - (this.toy === 'drone' ? 0 : 0.15 * u);
        if (this.toy === 'car') { v.yaw = P.yaw0 + u * 2.6; v.tilt = Math.sin(u * 5) * 0.12; } else { v.yaw = P.yaw0 + ease(u) * 0.8; }
        v.sync(0);
      }
      if (u >= 1) {
        v.group.visible = false; this._shadow(v, false);
        this._portFlash(); k.sound.bump && k.sound.bump(this.toy === 'drone' ? 2.4 : 3.2);
        if (this.toy === 'drone') k.sound.bell && k.sound.bell(880, 0, 0.04, 1.2);
        this.toyPath = null;
        this._after(0.9, () => this._freeing());
      }
      return;
    }
    if (this.run !== 'launch') return;
    this.lt += dt;
    while (this.script.length && this.script[0][0] <= this.lt) this.script.shift()[1]();
    if (this.run !== 'launch') return;
    // amber lamps and the hangar wash, flashing
    if (this.amberOn) {
      // (Reduce motion: the amber is on and steady, the lamps round the silo too. It does not flash.)
      const calm = !!G.set.reduce, on = calm || Math.sin(this.lt * 7.5) > 0;
      if (on !== this._amb) { this._amb = on; for (const b of this.fin.beacons || []) b.material.color.copy(on ? AMBER : new THREE.Color(0.4, 0.22, 0.04)); const t = k.tint('B-hangar'); if (t && this.lt < 11) t.set(on ? 0xffc27a : 0xffe6c8, 0.15); }
      if (this.ambG) this.ambG.children.forEach((s, i) => { const q = calm ? 0.6 : 0.5 + 0.5 * Math.sin(this.lt * 5 - i * 0.8); s.material.opacity = 0.25 + 0.75 * q; });
    }
    if (this.snowT != null) { this.snowT += dt; this.snowM.material.uniforms.t.value = this.snowT; if (this.snowT > 14) { this.snowM.visible = false; this.snowT = null; } }
    // up the shaft on the platform
    if (this.rise != null && this.rise < 1) {
      this.rise = Math.min(1, this.rise + dt / 5.4);
      h.platform.set((-F.platformTop) * ease(this.rise));
    }
    // free of the platform: up, out over the field, over the lake; then up and away
    if (this.free) this._freeTick(dt);
    if (this.flat && this.flat.room.visible) this._flatTick(dt, k);
    // the toy goes where the craft goes, inside it
    const s = h.saucer.position; v.pos.set(s.x, s.y + 2.9, s.z); v.vel.set(0, 0, 0);
    this._rimOwn(true);
  },
  // ---- her window, for the launch: the opening's own room (src/openingset.js), turned to face the silo (from outside nobody
  // sees which way her window faces), lit as the house is asleep, its outdoor things (the penguins, the dancing lights) hidden.
  // Built at the beam and warmed; shown for one shot; thrown away with the launch.
  _flatBuild() {
    if (this.flat) return;
    const G = this.k.G, F = this.fin.F;
    // (aimed a little east of the silo, so that the craft comes up in the glass, left of the middle, and goes off to the right
    // over the lake: aimed 40 m east, the silo stood behind the snow globe on the sill and the craft came up out of sight. The
    // owner, 2026-12-09: "You can't see the saucer, it like disappears at the top of the lift?")
    try { this.flat = buildSet(G, { eye: V(...FLAT_EYE), aim: V(F.cx + 10, 10, F.cz - 2) }); } catch (e) { console.error('launch: her room', e); this.flat = null; return; }
    const f = this.flat; f.out.visible = false; f.rig.visible = false; f.room.visible = false; f.frost.material.opacity = 0.5;
    lightRoom(f.U, { dark: 1 }); f.U.uGain.value = 0.3; f.held.value = 0.3;      // (darker than the opening's night: the house asleep, only the bulbs and the park's colours)
    f.room.visible = true; (G.warm ? G.warm(f.room) : Promise.resolve()).catch(() => {}); f.room.visible = false;
  },
  _flatShow(on) {
    const f = this.flat; if (!f) return;
    f.room.visible = !!on; f.breath.visible = false; this.flatT = 0;
    document.body.classList.toggle('fflat', !!on);
    if (!on && this.flare && this.streak == null) this.flare.visible = false;
  },
  _flatTick(dt, k) {
    const f = this.flat, t = (this.flatT += dt), calm = !!k.G.set.reduce, U = f.U;
    lightRoom(U, { dark: 1, w: calm ? 0 : t + 7 });
    // the craft's green on her ceiling as it clears the field, and gone again as it goes
    const g = Math.min(1, Math.max(0, (t - 0.6) / 1.4)) * (1 - Math.min(1, Math.max(0, (t - 3.6) / 1.4)));
    U.uShowB.value.lerp(new THREE.Color(0.25, 1.6, 0.6), g * 0.8);
    f.twinkle(calm ? 0 : t);
    // the craft, two hundred metres off: its light, so that it reads at that distance (the launch's own flare, small)
    const fl = this.flare, sp = this.hangar.saucer.position;
    if (fl) { fl.visible = true; fl.position.copy(sp).add(V(0, 1.2, 0)); const q = 18 + (calm ? 0 : 2 * Math.sin(t * 5)); fl.scale.set(q, q, 1); }
  },
  _flatDrop() { document.body.classList.remove('fflat'); if (this.flat) { this.flat.dispose(); this.flat = null; } },
  _flyFree() {
    const h = this.hangar, s = h.saucer, F = this.fin.F;
    // From here the craft is moved by itself, not with its collision (nobody can drive into it up there): out of the base's
    // group, so that it is drawn wherever the camera has got to.
    this.root().attach(s);
    const p0 = s.position.clone();
    this.free = { t: 0, p0, path: [p0, V(p0.x + 8, 26, p0.z - 4), V(520, 40, 158), V(598, 44, 146)] };
    void F;
  },
  _freeTick(dt) {
    const f = this.free, s = this.hangar.saucer; f.t += dt;
    const [a, b, c, d] = f.path, t = f.t;
    if (t < 3) { const u = ease(t / 3); s.position.lerpVectors(a, b, u); }
    else if (t < CROSS) { const u = ease((t - 3) / (CROSS - 3)); bez(s.position, b, c, d, u); }
    else if (this.streak == null) { s.position.copy(d); s.position.y += Math.sin((t - CROSS) * 2.2) * 0.35; }
    if (this.streak != null) {
      this.streak += dt;
      const u = this.streak, rise = 14 * u * u * u + 4 * u * u;
      s.position.set(d.x + u * 6, d.y + rise * (1 + u * 3), d.z - u * 4);
      if (this.trail) { this.trail.visible = true; const L = Math.min(260, 6 + rise * 0.9); this.trail.scale.set(1 + u * 1.5, L, 1 + u * 1.5); this.trail.position.copy(s.position); this.trail.material.opacity = Math.min(1, u * 2); }
      if (this.flare) { this.flare.visible = true; this.flare.position.copy(s.position).add(V(0, 2.5, 0)); const g = 8 + u * 30; this.flare.scale.set(g, g, 1); }
      this._humTo(55 + u * 300, 0.04);
    }
    s.rotation.y += dt * (0.4 + (this.streak || 0) * 3);
    s.updateMatrixWorld(true);
  },
  _toVoyage(intro = true) {      // (intro: the flight out past the Earth to the Moon, src/voyage.js _intro; not after a skip)
    const k = this.k, G = k.G, v = G.vehicle, toy = this.toy || v.kind;
    this.fin.setState('launched');
    try { localStorage.setItem(KEY, JSON.stringify({ toy, cargo: this.cargo })); } catch { /* fine */ }
    this._reset();
    v.group.visible = true; this._shadow(v, true);
    const H = this.hangar.hangarRoom; if (v.kind === 'drone') v.place(H.x0 + 4, (H.z0 + H.z1) / 2, Math.PI / 2, H.y + 0.6); else v.place(H.x0 + 4, (H.z0 + H.z1) / 2, Math.PI / 2, H.y);
    startVoyage(G, { cargo: this.cargo, toy, stage: 'space', intro });
    setTimeout(() => this._fade(false, intro), 300);      // (out of the flare the white stays white as it clears: dropping .white here turned it black for a moment)
  },
  // Skip: the tones are not skipped; the beam goes straight to the cue (everything aboard); the launch straight to the voyage.
  skip() {
    if (this.run === 'free') { const Fr = this.k.G.freeing; if (Fr && Fr.running) Fr.skip(); else this._launch(); return; }
    if (this.run === 'beam') {
      this.q.length = 0; this.tw.length = 0; this.flights.length = 0;
      if (!this.beamArts) this._cargoArts();
      const h = this.hangar; h.craft.set(LIFT);
      if (h.ramp.down) h.ramp.raise(); this._hum(1);      // (skipped before the ramp came up and the hum began)
      for (const e of this.beamArts || []) { e.art.mesh.visible = false; if (e.fly) { this.fin.baseG.attach(e.art.mesh); e.art.mesh.visible = false; e.fly.parent && e.fly.parent.remove(e.fly); } this._aboard(e); }
      if (this.hangar.frames) this.hangar.frames.visible = false;
      this._clearThings();
      if (!this.beam) this._beamOn();
      this._cue();
      return;
    }
    if (this.run === 'take' && this.toyPath) { this.toyPath.t = this.toyPath.dur; return; }
    if (this.run === 'launch' && !this.skipping) {
      this.skipping = true; this._fade(true);
      this._after(0.9, () => { this.skipping = false; if (this.run !== 'launch') return; this.script = []; this._sirens(false); this._toVoyage(false); });      // (on the launch's own clock, which stands still in the pause menu: a wall-clock timer started the voyage under it)
    }
  },
  // Everything back as it was (the craft on its platform, the platform down, the doors shut, the ramp down), drawn
  // nowhere while the voyage runs; and the archive's easels empty.
  _reset() {
    const k = this.k, G = k.G, h = this.hangar, fin = this.fin;
    this.run = null; this.cam = null; G.cineEye = null; this.free = null; this.streak = null; this.rise = null; this.script = []; this.skipping = false; this.toyPath = null;
    this.q.length = 0; this.tw.length = 0; this.flights.length = 0;
    document.body.classList.remove('fcine'); if (this.skipEl) this.skipEl.hidden = true;
    this._grip(false); this._spots(false);
    this._beamOff(); this._amber(false); this._sirens(false); this._hum(0);
    if (this.snowM) this.snowM.visible = false; if (this.trail) this.trail.visible = false; if (this.flare) this.flare.visible = false;
    this._flatDrop();
    const s = h.saucer; fin.baseG.attach(s); s.rotation.set(0, 0, 0); s.position.set(fin.F.cx, fin.F.platformTop + (fin.F.hover || 0), fin.F.cz);
    h.platform.set(0); h.craft.set(0); h.doors.set(0);
    fin.rampTo = 0; fin.rampU = 0; if (fin.craft) fin.craft.setRamp(0); fin.F.setRamp(true);
    if (fin.craft && fin.craft.gallery) fin.craft.gallery.lay(20);      // (the pictures are on their way: the frames empty again)
    const t = k.tint('B-hangar'); if (t) t.off(0.1);
    for (const b of fin.beacons || []) b.material.color.setRGB(0.5, 0.3, 0.05);
    this.rimOwn = false; this.rim.mode = 'chase';
    this._artGone();
    this._screen(['CRAFT: AWAY', 'LUNAR BASE']);
  },
  // After the launch the pictures are on the Moon: the easels stay empty (a reload too, once the pictures have come in).
  _artGone() {
    const h = this.fin.hangar; if (!h) return;
    for (const e of h.easels) e.art.mesh.visible = false;
    if (h.frames) { h.frames.visible = false; this.artGone = true; }
    if (this.poolMesh) this.poolMesh.visible = false;
  },

  // ---------------------------------------------------------------- the beam, drawn
  _beamOn() {
    if (!this.beamG) this._buildBeam();
    this.beam = true; this.beamG.visible = true;
    this.beamU.op.value = 0; this.tw.push({ t: 0, dur: 0.7, fn: u => { this.beamU.op.value = u; } });
    const out = this._out(); if (out) this._whoosh(out);
    if (!this.aim) this.aim = { p: this.hangar.beamOrigin.clone().add(V(0, -3, 0)), to: V(), rate: 2 };
    this._aimAt(V(394, this.fin.F.fl + 0.8, 176));
  },
  _beamOff() { this.beam = false; if (this.beamG) this.beamG.visible = false; },      // (the hum carries on into the launch: _reset stops it)
  _aimAt(p, rate = 2) { if (!this.aim) this.aim = { p: p.clone(), to: p.clone(), rate }; this.aim.to.copy(p); this.aim.rate = 1 / Math.max(0.05, rate); },
  _beamTick(dt) {
    const o = this.hangar.beamOrigin, a = this.aim;
    a.p.lerp(a.to, 1 - Math.exp(-dt * 3 * a.rate));
    const dir = a.p.clone().sub(o), len = Math.max(1, dir.length()); dir.divideScalar(len);
    this.beamG.position.copy(o); this.beamG.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    this.beamU.len.value = len; this.beamU.r1.value = Math.max(1.4, Math.min(4.2, len * 0.085)); this.beamU.t.value += dt;
  },
  _buildBeam() {
    const g = this.beamG = new THREE.Group(); g.name = 'beam'; this.root().add(g);
    const U = this.beamU = { t: { value: 0 }, len: { value: 10 }, r0: { value: 1.7 }, r1: { value: 3 }, op: { value: 0 }, col: { value: new THREE.Color(0.55, 1.0, 0.85) }, px: { value: 700 * Math.min(2, window.devicePixelRatio || 1) } };
    const vs = `uniform float len, r0, r1; varying float vA; varying vec3 vN, vV;
      void main() { vec3 p = position; float a = p.y; p.xz *= mix(r0, r1, a); p.y = a * len;
        vec4 w = modelMatrix * vec4(p, 1.0); vV = normalize(cameraPosition - w.xyz); vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); vA = a;
        gl_Position = projectionMatrix * viewMatrix * w; }`;
    const fs = `uniform float t, op; uniform vec3 col; varying float vA; varying vec3 vN, vV;
      void main() { float e = abs(dot(vN, vV)); float soft = pow(e, 1.6);
        float bands = 0.62 + 0.38 * sin(vA * 26.0 + t * 7.0);
        float ends = smoothstep(0.0, 0.05, vA) * (1.0 - smoothstep(0.82, 1.0, vA));
        gl_FragColor = vec4(col * soft * bands * ends * op * (1.15 - 0.55 * vA) * 0.55, 1.0); }`;
    const geo = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true); geo.translate(0, 0.5, 0);
    const cone = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    cone.frustumCulled = false; cone.renderOrder = 7; g.add(cone);
    // sparks drawn up it, all in the shader: nothing per frame but the clock
    const N = 260, seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); pg.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    const pvs = `uniform float t, len, r0, r1, px; attribute vec3 seed; varying float vK;
      void main() { float a = 1.0 - fract(seed.x + t * (0.22 + seed.y * 0.2)); float r = mix(r0, r1, a) * (0.15 + 0.8 * seed.y); float th = seed.z * 6.2832 + t * (0.6 + seed.x);
        vec4 mv = modelViewMatrix * vec4(cos(th) * r, a * len, sin(th) * r, 1.0); vK = smoothstep(0.0, 0.1, a) * (1.0 - smoothstep(0.85, 1.0, a));
        gl_PointSize = px * 0.07 / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`;
    const pfs = `uniform float op; uniform vec3 col; varying float vK; void main() { vec2 d = gl_PointCoord - 0.5; float q = smoothstep(0.5, 0.0, length(d)); gl_FragColor = vec4((col * 0.6 + 0.6) * q * vK * op, 1.0); }`;
    const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: pvs, fragmentShader: pfs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false; pts.renderOrder = 8; g.add(pts);
    g.visible = false;
  },
  _portFlash() {
    const port = this.fin.craft && this.fin.craft.port; if (!port) return;
    this.tw.push({ t: 0, dur: 0.5, fn: u => port.material.color.setRGB(0.15 + 2.2 * (1 - u), 0.7 + 1.6 * (1 - u), 0.4 + 1.8 * (1 - u)) });
  },

  // ---------------------------------------------------------------- things going up the beam
  // A picture lifts off its easel, frame and all, and goes up the beam into the port.
  _liftArt(e, n) {
    const a = e.art, base = this.fin.baseG, fly = new THREE.Group();
    fly.position.copy(a.mesh.position); base.add(fly);
    fly.attach(a.mesh); a.mesh.position.set(0, 0, 0);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.035, a.h + 0.12, a.w + 0.12), this._frameMat());
    fr.position.x = -0.03; fly.add(fr);
    e.fly = fly;
    if (n === 0 && this.hangar.frames) this.hangar.frames.visible = false;      // (the frames go with their pictures)
    if (this.poolMesh) { const i = this._easels().indexOf(e); if (i >= 0) this._poolsTo(i, 0); }
    this._spot(e, null, 0);      // (its coloured spot goes with it)
    this._aimAt(fly.position.clone(), 0.6); this.lastArt = fly;
    this.flights.push({ kind: 'art', obj: fly, from: fly.position.clone(), t: 0, dur: 3.3, spin: (n % 2 ? 1 : -1) * (0.6 + (n % 3) * 0.3), note: n % 5, e, size: 1 });
  },
  _frameMat() { return this._fm || (this._fm = new THREE.MeshStandardMaterial({ color: 0xa8843a, roughness: 0.4, metalness: 0.6, emissive: 0xa8843a, emissiveIntensity: 0.35 })); },
  // A book or a lost thing: in from the far end of the archive, along the beam and up.
  _liftThing(kind, x, i) {
    const F = this.fin.F, obj = kind === 'book' ? this._bookMesh(x, i) : this._itemMesh(x);
    if (!obj) return;
    const from = V(368 + (i % 3), F.fl + 0.5 + (i % 2) * 0.6, 176 + ((i * 7) % 9 - 4) * 0.9);
    obj.position.copy(from); this.root().add(obj);
    (this.things || (this.things = [])).push(obj);
    this.flights.push({ kind, obj, from, t: 0, dur: 3.2, spin: 1.4 + (i % 3) * 0.5, note: i % 5, size: 1 });
  },
  _bookMesh(b, i) {
    const pal = [0x7a1f24, 0x1f3b6a, 0x2f5a3a, 0x6b4a1e, 0x3b2a52, 0x8a6a2a, 0x2a2a2e, 0x5a1e3a];
    const h = String(b.k || b.t || i).split('').reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
    const g = new THREE.Group(), cover = new THREE.MeshBasicMaterial({ color: new THREE.Color(pal[h % pal.length]).multiplyScalar(1.4) }), pages = new THREE.MeshBasicMaterial({ color: 0xe9e0c8 });
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.25, 0.04), [pages, cover, pages, pages, cover, cover]); g.add(bk);
    g.scale.setScalar(1.6);
    return g;
  },
  _itemMesh(it) {
    const K = KINDS.find(q => q.id === it.kind); if (!K) return null;
    const cache = this._ig || (this._ig = {});
    if (!cache[K.id]) { try { cache[K.id] = mergeGeometries(K.make()); cache[K.id].computeBoundingSphere(); } catch { return null; } }
    const m = new THREE.Mesh(cache[K.id], this._im || (this._im = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.15, 1.15, 1.15) })));
    const g = new THREE.Group(); g.add(m); m.position.y = -0.03;
    g.scale.setScalar(Math.min(4, 0.5 / Math.max(0.06, cache[K.id].boundingSphere.radius)));      // (small things made big enough to see in the light)
    return g;
  },
  _fly(dt) {
    const port = this.hangar.beamOrigin, below = V(port.x, port.y - 2.2, port.z);
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i]; f.t += dt;
      const u = Math.min(1, f.t / f.dur), o = f.obj;
      if (f.kind === 'art') {
        // a moment's lift off the easel, then along the beam, faster and faster, curling up into the port
        const up = ease(Math.min(1, f.t / 0.8)) * 0.45, w = Math.max(0, (f.t - 0.8) / (f.dur - 0.8));
        const st = f.from.clone(); st.y += up; st.x += Math.sin(f.t * 9) * 0.015 * (1 - w);
        bezQ(o.position, st, below, port, easeIn(w) * 0.6 + ease(w) * 0.4);
        o.rotation.y = f.spin * w * 1.6; o.rotation.z = Math.sin(w * 3) * 0.2;
        o.scale.setScalar(1 - 0.55 * easeIn(w));
      } else {
        const mid = V(392, port.y - 1.6, 176);
        bezQ(o.position, f.from, mid, port, easeIn(u) * 0.5 + ease(u) * 0.5);
        o.rotation.y += dt * f.spin; o.rotation.x += dt * f.spin * 0.6;
        if (u > 0.85) o.scale.multiplyScalar(1 - dt * 3);
      }
      if (u >= 1) {
        this.flights.splice(i, 1);
        if (f.kind === 'art') { o.visible = false; f.e.art.mesh.visible = false; this._aboard(f.e); }
        else { o.parent && o.parent.remove(o); }
        this._portFlash(); this._chime(f.note, f.kind === 'art' ? 0.05 : 0.025);
      }
    }
  },
  // A picture come up the beam: into its frame in the cabin (src/craft.js gallery), a work of art there as on its easel.
  _aboard(e) {
    const gal = this.fin.craft && this.fin.craft.gallery, i = (this.beamArts || []).indexOf(e);
    if (!gal || i < 0 || !e.art.mat.map) return;
    const o = gal.hang(i, e.art.mat.map, e.art.w, e.art.h); if (o) keepTrue(o.userData.mat);
  },
  _clearThings() { for (const o of this.things || []) if (o.parent) o.parent.remove(o); this.things = []; },
  _items() {
    const lf = features.find(f => f.id === 'lostfound'), out = [];
    if (!lf || !lf.tally) return out;
    for (let i = 0; i < 30; i++) if (lf.tally.has('lost' + i)) { const K = KINDS[i % KINDS.length]; out.push({ kind: K.id, name: K.name }); }
    return out;
  },

  // ---------------------------------------------------------------- the camera
  _shot(name) {
    const F = this.fin.F, h = this.hangar, s = () => h.saucer.position;
    // (Reduce motion: every shot is taken from where it starts. The camera does not travel or zoom; it only turns to keep the craft in view.)
    const calm = !!this.k.G.set.reduce, mv = t => (calm ? 0 : t);
    const fixed = (at, look, fov = 62) => ({ t: 0, fn: () => ({ at, look, fov }) });
    const dolly = (a0, l0, a1, l1, dur, fov = 62) => ({ t: 0, fn: t => { const u = ease(mv(t) / dur); return { at: a0.clone().lerp(a1, u), look: l0.clone().lerp(l1, u), fov }; } });
    const shots = {
      // the craft lifting off its cradle, from the hangar floor
      wake: dolly(V(414.5, -17.0, 192.5), V(431, -15.2, 177), V(413.5, -16.6, 190.8), V(431, -14.6, 177), 6, 64),
      // in the archive, by the door: the beam comes in over your shoulder
      archive: { t: 0, fn: t => { const base = V(388, -16.6, 177), f = this.lastArt; return { at: V(413.2 - mv(t) * 0.12, -13.7, 167.4), look: f && f.parent ? base.lerp(f.position, 0.45) : base, fov: 62 }; } },
      // across the hangar: the pictures streaming from the door into the port
      stream: dolly(V(419, -16.6, 195.3), V(422, -15.6, 176), V(421.5, -16.3, 195.3), V(423.5, -15.5, 176), 12, 68),
      // under the craft: the doors parting, the snow coming down the shaft
      hangarUp: dolly(V(418.6, -17.3, 193.4), V(432, -6, 176.4), V(419.4, -17.0, 192.6), V(432, -4, 176.2), 6, 74),
      // out on the field, by the hole: up it comes
      field: { t: 0, fn: t => ({ at: V(456 - mv(t) * 0.15, 1.7 + mv(t) * 0.1, 182 + mv(t) * 0.1), look: V(432, Math.max(-2, s().y + 3.2), 176), fov: 66 }) },
      // her bedroom, dark, across Monroe Street and eight floors up: the window and its bulbs framing the view, the craft
      // coming up out of the ballfield and climbing away east. From the middle of the room, narrow, so the craft reads at
      // that distance; the eye goes slowly towards the glass. (The window looks at the silo: _flatBuild.)
      flat: { t: 0, fn: t => { const f = this.flat, z = 2.5 - 0.08 * Math.min(5, mv(t)); return { at: f.L(0.05, 1.25, z, V(0, 0, 0)), look: f.L(0.05, 1.25 - 0.017 * (z + 10), -10, V(0, 0, 0)), fov: 30 }; } },      // (her eye under the window's transom: the craft climbs in the lower pane)
      // over Butler Field, the museum and the city behind it
      over: { t: 0, fn: t => ({ at: V(522 - mv(t) * 1.2, 18 + mv(t) * 0.5, 232 - mv(t) * 0.6), look: s().clone().add(V(0, 2, 0)), fov: 58 }) },
      // out over the lake, looking back at the city; then up
      lake: { t: 0, fn: t => ({ at: V(656, 30, 176), look: this.streak != null ? s().clone().lerp(V(598, 44, 146), Math.max(0, 0.6 - this.streak * 0.3)) : s().clone().add(V(0, 1.5, 0)), fov: this.streak != null && !calm ? 58 - Math.min(14, this.streak * 6) : 58 }) },
    };
    this.cam = shots[name];
    void F;
  },

  // ---------------------------------------------------------------- the toy, held
  _grip(on) {
    const G = this.k.G, gd = features.find(f => f.id === 'guards');
    if (on) {
      if (G.ride !== this.hold) G.ride = this.hold;
      if (gd) gd.grace = Math.max(gd.grace || 0, G.t + 1e6);      // (no robot takes the toy in the middle of all this)
      G.vehicle.vel.set(0, 0, 0);
      this._keys(true);
    } else {
      if (G.ride === this.hold) G.ride = null;
      if (gd) gd.grace = G.t + 1.5;
      this._keys(false);
    }
  },
  _hold(dt, inp) {
    const v = this.k.G.vehicle;
    v.vel.set(0, 0, 0); if (v.kind === 'car') { v.speed = 0; v.throttle = 0; v.air = false; v.vy = 0; v.landed = null; v.launched = 0; } else v.landed = true;
    v.bump = 0; v.sync(dt);
    this._pad(inp);
  },
  // A gamepad, while the console or the cinematic has the screen. (Driving, a pad's buttons are actions and never keys, src/input.js,
  // so the key handler below never hears them.) At the pads: the D-pad or a stick moves the selector along the five, A (or X)
  // plays the one it is on, B steps away, Menu steps away and pauses. In the cinematic: X or B skips.
  _pad(inp) {
    const I = this.k.G.input; if (!I || !this.run || this.run === 'cue') return;
    if (this.run !== 'tones') { I.took('swap'); if (I.pad && (I.took('look') || I.took('back'))) this.skip(); return; }      // (and no swapping toys while the beam has this one)
    for (const q of ['swap', 'camera', 'info', 'reset', 'map']) I.took(q);      // (B is the view too, the D-pad's sides a label and a stop, its top the map: none of them here)
    if (I.queue.has('pause')) { this.closeTones(); return; }      // (left in the queue: the game pauses as well)
    // A, read off the pad itself: driving, A is the jump, which a toy held still never asks for (and a drone's reading has none).
    const gp = I._first && I._first(), a = !!(gp && gp.buttons[0] && gp.buttons[0].pressed), aNow = a && !this._padA; this._padA = a;
    if (!I.pad) { I.took('left'); I.took('right'); if (I.took('look')) this.press(this.sel); return; }
    const x = !inp ? 0 : inp.steer != null ? inp.steer : Math.abs(inp.roll) > Math.abs(inp.yaw) ? inp.roll : inp.yaw, lean = x > 0.6 ? 1 : x < -0.6 ? -1 : 0;
    const dir = I.took('right') ? 1 : I.took('left') ? -1 : lean !== this._lean ? lean : 0; this._lean = lean;
    if (dir) this._move(dir);
    if (I.took('look') || aNow) this.press(this.sel);
    if (I.took('back')) this.closeTones();
  },
  // The selector along the pads: a step left or right (it stops at the ends).
  _move(d) { if (this.run !== 'tones') return; this.sel = Math.max(0, Math.min(4, (this.sel ?? 2) + d)); this.selT = this.clock; },
  _shadow(v, on) { if (v.shadow) v.shadow.visible = on; },
  // While the console or the cinematic has the screen. At the pads: the arrows (or A and D) move the selector, Space or Enter
  // plays the pad it is on, the keys 1 to 5 play a pad; Esc steps away; P steps away and pauses. In the cinematic: Space,
  // Enter, E or Esc skips. And at the pads, a tap or a click on the picture plays the pad under it (_lane).
  _keys(on) {
    if (on && !this._onKey) {
      this._onKey = e => {
        if (!this.run || this.run === 'cue' || this.k.G.state !== 'play') return;      // (not in the pause menu or on the title: Esc, Enter and Space there are the menu's)
        if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        const code = e.code;
        if (this.run === 'tones') {
          const m = /^(Digit|Numpad)([1-5])$/.exec(code);
          if (m) { if (!e.repeat) this.press(+m[2] - 1); }
          else if (code === 'ArrowLeft' || code === 'KeyA') this._move(-1);
          else if (code === 'ArrowRight' || code === 'KeyD') this._move(1);
          else if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { if (!e.repeat) this.press(this.sel); }
          else if (code === 'Escape') this.closeTones();
          else if (code === 'KeyP') { this.closeTones(); return; }      // (on to the game: it pauses)
          else if (!/^(Arrow|Key[WS]$)/.test(code)) return;
        } else if (code === 'Escape' || code === 'Space' || code === 'Enter' || code === 'KeyE') { if (!e.repeat) this.skip(); }
        e.preventDefault(); e.stopPropagation();
      };
      addEventListener('keydown', this._onKey, true);
      // (pointerdown, so a thumb already down on the glass does not stop the tap; passive, and nothing prevented: in itch's
      // frame a pointerdown's preventDefault keeps the keyboard from the game. The pause button is a button of its own, not
      // the picture: it pauses, and that steps away from the pads too.)
      this._onTap = e => {
        if (this.run !== 'tones' || this.k.G.state !== 'play') return;
        if (e.target && e.target.closest && e.target.closest('[data-act="pause"]')) { this.closeTones(); return; }
        if (e.target !== this.k.G.renderer.domElement || (e.pointerType === 'mouse' && e.button !== 0)) return;
        const i = this._lane(e.clientX, e.clientY); if (i < 0) return;
        this.k.sound.unlock && this.k.sound.unlock();
        this.press(i);
      };
      addEventListener('pointerdown', this._onTap, { capture: true, passive: true });
    } else if (!on && this._onKey) {
      removeEventListener('keydown', this._onKey, true); this._onKey = null;
      removeEventListener('pointerdown', this._onTap, { capture: true }); this._onTap = null;
    }
  },
  // Where pad i is on the screen (CSS pixels), or a point `up` metres up its column: from the camera as it is.
  _padAt(i, up = 0) {
    const c = this.consoleApi, G = this.k.G, cam = G.camera, el = G.renderer && G.renderer.domElement; if (!c || !cam || !el || !c.pads[i]) return null;
    const r = el.getBoundingClientRect(), p = (this._pp || (this._pp = V())).copy(c.pads[i].mesh.position); p.y += 0.07 + up;
    p.project(cam);
    return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height];
  },
  // The pad a tap is on: the nearest column, each column from its pad up to the top of the fall as the camera sees it (they
  // lean in towards the top). Anywhere across the picture counts, so long as it is nearer one column than half the way to
  // the next but one; -1 if it is nowhere near.
  _lane(x, y) {
    let best = -1, bd = 1e9, gap = 0;
    for (let i = 0; i < 5; i++) {
      const a = this._padAt(i), b = this._padAt(i, FALL_H); if (!a || !b) return -1;
      if (i === 1) gap = Math.abs(a[0] - this._padAt(0)[0]);
      const u = Math.max(-0.4, Math.min(1.25, (y - a[1]) / ((b[1] - a[1]) || 1))), cx = a[0] + (b[0] - a[0]) * u, d = Math.abs(x - cx);
      if (d < bd) { bd = d; best = i; }
    }
    return bd < Math.max(24, gap * 0.9) ? best : -1;
  },

  // ---------------------------------------------------------------- the buttons, the fade
  _ui() {
    if (this.skipEl) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const sk = this.skipEl = document.createElement('button'); sk.id = 'fskip'; sk.hidden = true; sk.dataset.tone = 'skip'; sk.innerHTML = `SKIP<kbd data-key="Space" data-pad="X">${this.k.G.input && this.k.G.input.pad ? 'X' : 'Space'}</kbd>`;      // (data-pad: main.js keycaps() swaps the caption when a pad is picked up)
    // (pointerdown, so a thumb already down on the glass does not stop the tap. No preventDefault on a pointerdown: it would
    // cancel the focus a click gives, and in itch's frame the keys would never arrive.)
    sk.addEventListener('pointerdown', () => { if (!document.hasFocus()) window.focus(); if (this.k.G.state === 'play') this.skip(); });
    document.body.append(sk);
    const fd = this.fadeEl = document.createElement('div'); fd.id = 'ffade'; document.body.append(fd);
  },
  // ---- the mouse on the console: it shows the call. One of the museum's mice, three times life size, on the console's
  // top in front of the pads. In the first phrase (and any phrase played again) it runs to each coloured pad in turn and
  // stamps on it as its note lands; otherwise it bops to the beat at the end of the console, and runs to lead the rest of a
  // phrase the moment a note is let go by; a phrase right, it hops; a slip, it shrugs; asked to fly with too few
  // pictures, it runs to the display, points at the empty slots and shakes its head.
  _teacher() {
    if (this.teach || !this.consoleApi || !this.fin.baseG) return this.teach;
    const m = this.consoleApi.mark, ux = m.fz, uz = -m.fx;
    const src = mice.list && mice.list[0] && mice.list[0].fig && mice.list[0].fig.children[0];
    const mat = src && src.material ? src.material : new THREE.MeshStandardMaterial({ vertexColors: false, color: 0xb8d8b4, roughness: 0.55, emissive: 0x55cc66, emissiveIntensity: 0.6 });
    const B = buildMouse(mat), g = new THREE.Group(); g.name = 'console mouse'; B.fig.scale.setScalar(3.8); g.add(B.fig); this.fin.baseG.add(g);
    const face = Math.atan2(m.fx, m.fz);
    g.rotation.order = 'YXZ';      // (its pitch about its own nose-to-tail: it climbs the console's end nose up)
    this.teach = { g, B, ux, uz, m, face, u: REST_U, d: PAD_D, leave: 0, plan: [], ph: 0, stampT: -9, hopT: -9, shrugT: -9, noT: -9, yaw: face, intro: null };
    // Not yet met: it is in its vent, and comes out the first time the toy pulls up (_intro). (Once the call has been answered, it is simply there.)
    const V = this.fin.ctrl && this.fin.ctrl.vent;
    if (V && !past(this.fin.save.state, 'played')) { this.teach.pending = true; g.visible = false; }
    this._teachTick(0);
    return this.teach;
  },
  _teachRun(way, lead = 0.4) { const T = this._teacher(); if (!T) return; this._introDone(); T.plan = way; T.leave = Math.max(this.clock, (way[0] ? way[0].at : this.clock) - lead); },
  // Out of its vent (src/ctrlroom.js), across the floor, up the console's end and onto its top; then `then`. The grille swings up
  // as it comes and drops behind it. Reduce motion: the same way, quicker, no hop.
  _intro(then) {
    const T = this._teacher(), V = this.fin.ctrl && this.fin.ctrl.vent; if (!T) return;
    if (!V) { T.pending = false; T.g.visible = true; if (then) then(); return; }
    const calm = !!this.k.G.set.reduce, sp = calm ? 2 : 1, f = V.foot, M = this.consoleApi.mark, e = Math.sign(f.u) || 1;
    const top = new THREE.Vector3(M.x + T.ux * f.uTop + M.fx * PAD_D, f.top, M.z + T.uz * f.uTop + M.fz * PAD_D);
    const foot = new THREE.Vector3(f.x + T.ux * e * 0.05, f.y + 0.02, f.z + T.uz * e * 0.05), inside = V.inside.clone().setY(f.y + 0.02), mouth = V.mouth.clone().setY(f.y + 0.02);
    const run = mouth.distanceTo(foot) / 2.4, up = foot.clone().setY(f.top - 0.04);
    const legs = [[0.35, 'wait'], [0.55, 'out', inside, mouth], [run, 'run', mouth, foot], [0.6, 'climb', foot, up], [0.4, 'hop', up, top]].map(([dur, kind, a, b]) => ({ dur: dur / sp, kind, a, b }));
    T.pending = false; T.intro = { t: 0, legs, then, u: f.uTop, calm, closed: false, e };
    V.open(this.k);
  },
  _introDone() {
    const T = this.teach; if (!T || (!T.intro && !T.pending)) return;
    const I = T.intro; T.intro = null; T.pending = false; T.g.visible = true;
    if (I) { T.u = I.u; T.d = PAD_D; const V = this.fin.ctrl && this.fin.ctrl.vent; if (V && !I.closed) V.close(this.k); }
    else T.u = REST_U;
  },
  _introTick(dt) {
    const T = this.teach, I = T.intro; I.t += dt;
    let t = I.t, L = null; for (const l of I.legs) { if (t <= l.dur) { L = l; break; } t -= l.dur; }
    if (!L) { const then = I.then; this._introDone(); if (then) then(); return; }
    const q = Math.min(1, t / L.dur), V = this.fin.ctrl.vent, P = this._v1 || (this._v1 = new THREE.Vector3());
    let yaw = T.yaw, pitch = 0, moving = false;
    if (L.kind === 'wait') { T.g.visible = false; return; }
    T.g.visible = true;
    if (L.kind === 'out' || L.kind === 'run') { P.lerpVectors(L.a, L.b, L.kind === 'run' ? q : ease(q)); yaw = Math.atan2(L.b.x - L.a.x, L.b.z - L.a.z); moving = true; if (L.kind === 'run' && !I.closed && q > 0.3) { I.closed = true; V.close(this.k); } }
    else if (L.kind === 'climb') { P.lerpVectors(L.a, L.b, ease(q)); yaw = Math.atan2(-T.ux * I.e, -T.uz * I.e); pitch = -1.35 * Math.min(1, q * 4) * (1 - Math.max(0, q - 0.85) / 0.15); moving = true; }
    else if (L.kind === 'hop') { P.lerpVectors(L.a, L.b, ease(q)); if (!I.calm) P.y += Math.sin(Math.PI * q) * 0.12; yaw = Math.atan2(L.b.x - L.a.x, L.b.z - L.a.z); }
    T.ph += dt * (moving ? 24 : 3);
    if (moving && L.kind !== 'climb') P.y += Math.abs(Math.sin(T.ph)) * 0.02;
    T.yaw += Math.atan2(Math.sin(yaw - T.yaw), Math.cos(yaw - T.yaw)) * Math.min(1, dt * 16);
    T.g.position.copy(P); T.g.rotation.set(pitch, T.yaw, 0);
    T.B.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(T.ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.7 : 0; });
    poseTail(T.B.tail.geometry, T.ph, moving ? 0.012 : 0.03, 0.02, 0.022);
  },
  _teachTick(dt) {
    const T = this.teach; if (!T) return;
    if (T.pending) return;
    if (T.intro) return this._introTick(dt);
    const now = this.clock, calm = !!this.k.G.set.reduce;
    while (T.plan.length && T.plan[0].at <= now) { const w = T.plan.shift(); T.u = w.u; T.d = w.d ?? PAD_D; T.leave = now + (w.stamp ? 0.08 : 0); if (w.stamp) T.stampT = now; }
    let u = T.u, d = T.d ?? PAD_D, run = 0, hopArc = 0;
    if (T.plan.length) {
      const w = T.plan[0], d0 = T.d ?? PAD_D, wd = w.d ?? PAD_D, dist = Math.hypot(w.u - T.u, wd - d0), start = Math.max(T.leave, w.at - Math.max(w.stamp ? 0.3 : 0.16, dist / (w.stamp ? 4 : 5.5)));
      if (now > start && dist > 0.001) {
        const k2 = Math.min(1, (now - start) / Math.max(0.05, w.at - start)); u = T.u + (w.u - T.u) * ease(k2); d = d0 + (wd - d0) * ease(k2);
        if (w.hop || w.stamp) hopArc = Math.sin(Math.PI * k2) * (calm ? 0.04 : w.stamp ? 0.16 : 0.11); else run = k2 < 1 ? 1 : 0;      // (a stamp: it jumps onto the pad and lands as the note does)
        T.dir = Math.sign(w.u - T.u) || T.dir || 1;
      }
    }
    const beside = !T.plan.length && d < 0, m = T.m, x = m.x + T.ux * u + m.fx * d, z = m.z + T.uz * u + m.fz * d, sinceStamp = now - T.stampT, sinceHop = now - T.hopT, sinceShrug = now - T.shrugT, sinceNo = now - T.noT;
    let y = m.y + 0.06 + hopArc, yaw = run ? Math.atan2(T.ux * T.dir, T.uz * T.dir) : T.face, roll = 0, pitch = 0;
    T.ph += dt * (run ? 22 : 3);
    if (run) y += Math.abs(Math.sin(T.ph)) * 0.035;
    const gr = this.run === 'tones' && this.groove && !T.plan.length && !run ? this.groove : null;
    if (gr) { const b = Math.abs(Math.sin(Math.PI * (now - gr.at) / gr.beat)); y += b * (calm ? 0.015 : 0.06); pitch = (calm ? 0.05 : 0.16) * (1 - b); }      // (between notes it bops to the beat: down on each beat, nodding)
    else if (beside && !calm) { const b = Math.abs(Math.sin(now * 5.2)); y += b * 0.05; pitch = 0.18 * b; }      // (by the pad to press: bobbing, nodding at it)
    if (sinceStamp < 0.24) { const q = sinceStamp / 0.24; y -= Math.sin(Math.PI * q) * 0.025; pitch = -0.3 * Math.sin(Math.PI * q); }      // (landed on the pad: a squash, its nose down at it)
    if (sinceHop < 1.0 && !calm) y += Math.abs(Math.sin(sinceHop * Math.PI * 2)) * 0.16 * (1 - sinceHop);
    if (sinceShrug < 1.0) roll = Math.sin(sinceShrug * 14) * 0.3 * (1 - sinceShrug) * (calm ? 0.4 : 1);
    if (sinceNo < 2.2) { yaw = T.face + Math.PI + Math.sin(sinceNo * 9) * 0.45 * (1 - sinceNo / 2.2); pitch = -0.2; }      // (its back to the room, looking up at the display, shaking its head)
    T.yaw += Math.atan2(Math.sin(yaw - T.yaw), Math.cos(yaw - T.yaw)) * Math.min(1, dt * 14 || 1);
    T.g.position.set(x, y, z); T.g.rotation.set(pitch, T.yaw, roll);
    T.B.legs.forEach((l, i) => { l.rotation.x = run ? Math.sin(T.ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.7 : 0; });
    poseTail(T.B.tail.geometry, T.ph, run ? 0.012 : 0.03, 0.02, 0.022);
  },
  // Near the console with nothing going on: the first time, the mouse shows the five pads; the display is kept up to date.
  _consoleIdle(k) {
    const c = this.consoleApi; if (!c || k.G.state !== 'play') return;
    const near = c.near(); if (!near) return;
    if (!this.demoed && !past(this.fin.save.state, 'played')) this._demo();
    if ((this.flashT || 0) < this.clock) { this.flashT = this.clock + 0.5; this._display(); }
  },
  // Pulled up to the console for the first time: the mouse runs along the five pads, one to five, and each one sounds.
  // (The owner, 2026-12-05: the mouse comes out of a vent, goes up, plays the first note and jumps next to the button for you.)
  // Out of its vent and up onto the console (_intro), it runs to the pad of the call's first note and stamps on it, and it
  // sounds; then it hops to stand by that pad and waits there for you.
  _demo() {
    this.demoed = true;
    if (!this.seq) this.seq = callPhrases();
    const T = this._teacher(); if (!T) return;
    const go = () => {
      const i = this.seq[0][0];
      this._teachRun([{ u: PAD_U(i), at: this.clock + 0.7, stamp: true }, { u: PAD_U(i), d: BESIDE_D, at: this.clock + 1.25, hop: true }], 0.6);
      this._after(0.7, () => this._note(i, 0.42, true));
    };
    if (T.pending) this._intro(go); else go();
  },
  _refuse() {
    const T = this._teacher(); this.flashUntil = this.clock + 4; this._display();
    if (T && T.pending) { this.demoed = true; this._intro(() => this._refuse()); return; }      // (still in its vent: out it comes first)
    if (T) { T.plan = [{ u: 0, at: this.clock + 0.6 }]; T.leave = this.clock; T.noT = this.clock + 0.65; this._after(3.0, () => { if (!this.run) this._teachRun([{ u: REST_U, at: this.clock + 0.8 }], 0.8); }); }
  },
  // The cargo display: twenty slots in the visitors' numerals, lit for the works woken, and in few words what the craft
  // still wants. Short of pictures, the empty slots flash (Reduce motion: they are ringed in amber, still).
  _display() {
    const d = this.consoleApi && this.consoleApi.display; if (!d) return;
    const c = d.ctx, w = d.w, h = d.h, ch = this.fin.choice(), want = ch.want || 20, n = Math.min(ch.looked, want), more = Math.max(0, want - n);      // (more awake than it takes: it is full)
    const flash = more > 0 && (this.clock < (this.flashUntil || 0) || this.consoleApi.near()), calm = !!this.k.G.set.reduce, on = calm || Math.floor(this.clock * 2) % 2 === 0;
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#04140c'); bg.addColorStop(1, '#010604'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const slot = (w - 60) / 20;
    for (let i = 0; i < 20; i++) {
      const x = 30 + slot * (i + 0.5), y = 112, lit = i < n, need = !lit && i < want;
      if (need && flash && on) { c.fillStyle = 'rgba(255,170,60,.16)'; c.fillRect(x - slot / 2 + 3, y - 30, slot - 6, 60); }
      drawGlyph(c, lit ? i + 1 : 0, x, y, 38, { colour: lit ? '#7dffa0' : need && flash && on ? '#ffb347' : 'rgba(125,255,160,.28)' });
    }
    c.font = 'bold 30px ui-monospace, Menlo, monospace'; c.textBaseline = 'alphabetic';
    c.font = 'bold 34px ui-monospace, Menlo, monospace'; c.fillStyle = '#7dffb0'; c.fillText(`PICTURES ${n} / ${want}`, 30, 50);
    c.textAlign = 'right'; c.fillStyle = more ? (flash && on ? '#ffb347' : '#c98a3a') : '#7dffb0';
    c.fillText(more ? `${more} MORE NEEDED` : 'CARGO READY', w - 30, 50); c.textAlign = 'left';
    c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    d.tex.needsUpdate = true;
  },
  _say() { this._board(); },      // (nothing is said at the console now: the notes, the lights and the mouse do it)
  // The phrases on the cargo display over the pads while the call is played (it shows the pictures again after): a row of
  // dots for each phrase, a dot to a note, a bar under it. A phrase answered: its dots in its notes' colours, its bar green.
  // The phrase now: its bar white, breathing on the beat, a dot lit in its colour as each note is played (grey, let go
  // by), the rest hollow. To come: hollow and dim. No words, and no colours before they are played: it does not give the
  // call away.
  _board() {
    const d = this.consoleApi && this.consoleApi.display; if (!d || this.run !== 'tones') return;
    this.boardT = this.clock;
    const c = d.ctx, w = d.w, h = d.h, calm = !!this.k.G.set.reduce, C = this.mode === 'play' || this.mode === 'between' ? this.chart : null;
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#04140c'); bg.addColorStop(1, '#010604'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const gapP = 46, step = 46, R = 15, used = NOTES * step + (PHRASES.length - 1) * gapP - step, y = 74;
    let x = (w - used) / 2;
    PHRASES.forEach((P, p) => {
      const S = this.seq ? this.seq[p] : [], done = p < this.done, now = p === this.phrase && !done, x0 = x;
      for (let j = 0; j < P.n; j++, x += step) {
        const n = now && C ? C.notes[j] : null, st = done ? 1 : n ? n.st : 0;
        c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2);
        if (st === 1) { c.fillStyle = MOTIF[S[j]].colour; c.shadowColor = MOTIF[S[j]].colour; c.shadowBlur = 14; c.fill(); c.shadowBlur = 0; }
        else if (st === -1) { c.fillStyle = 'rgba(120,135,150,.55)'; c.fill(); }
        else { c.lineWidth = 3; c.strokeStyle = now ? 'rgba(215,255,230,.7)' : 'rgba(125,255,160,.22)'; c.stroke(); }
      }
      const bx0 = x0 - R, bx1 = x - step + R, breathe = calm ? 0.8 : 0.55 + 0.45 * (this.beatK || 0);
      c.fillStyle = done ? '#7dffa0' : now ? `rgba(235,255,245,${breathe.toFixed(2)})` : 'rgba(125,255,160,.16)';
      c.fillRect(bx0, y + R + 18, bx1 - bx0, 6);
      x += gapP - step + step;
    });
    c.fillStyle = 'rgba(0,0,0,.2)'; for (let yy = 0; yy < h; yy += 3) c.fillRect(0, yy, w, 1);
    d.tex.needsUpdate = true;
  },
  // ---- the game, in the world. Over each pad a column the notes fall down, as balls of light in its colour, and a ring round
  // the pad they fall into: the ring brightens as a ball comes in and is brightest while it can be played; a ball played
  // bursts in a ring of its colour (and the pad flashes, _note); one let go by goes grey and sinks into the pad. The held
  // last note trails a bar of its colour that drains into the pad as it sounds. Faint lines across the columns are the
  // beats coming down with the notes. The selector, a white ring round a pad and a chevron over the top of its column (its
  // rail whiter), slides along to the pad it is on. All of it additive (it lights nothing) and in a few instanced meshes, built the first
  // time the pads are played and drawn only while they are.
  _worldBuild() {
    if (this.wld) return this.wld;
    const c = this.consoleApi; if (!c || !this.fin.baseG || !c.pads[4]) return null;
    const g = new THREE.Group(); g.name = 'tone game'; g.visible = false;
    const mat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const inst = (geo, n, order) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.frustumCulled = false; m.renderOrder = order; for (let i = 0; i < n; i++) m.setColorAt(i, BLACK); m.count = 0; g.add(m); return m; };
    const m = c.mark, yaw = Math.atan2(m.fx, m.fz), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
    const P0 = c.pads[0].mesh.position.clone(), P4 = c.pads[4].mesh.position.clone(), base = P0.y + 0.05 + BALL_R;
    const W = this.wld = {
      g, q, P0, P4, base, yaw,
      balls: inst(new THREE.SphereGeometry(BALL_R, 20, 14), 12, 9),
      cores: inst(new THREE.SphereGeometry(BALL_R * 0.5, 12, 8), 12, 10),
      tails: inst(new THREE.CylinderGeometry(BALL_R * 0.62, BALL_R * 0.2, 1, 12, 1, true).translate(0, 0.5, 0), 12, 8),      // (a unit long, up from its foot: scaled to length)
      rails: inst(new THREE.BoxGeometry(0.016, 1, 0.016).translate(0, 0.5, 0), 5, 7),
      rings: inst(new THREE.TorusGeometry(RING_R, 0.022, 8, 48).rotateX(Math.PI / 2), 5, 9),
      bursts: inst(new THREE.TorusGeometry(RING_R, 0.03, 8, 48).rotateX(Math.PI / 2), 5, 9),
      beats: inst(new THREE.BoxGeometry(1, 0.01, 0.01), 8, 7),
      sel: new THREE.Mesh(new THREE.TorusGeometry(RING_R + 0.075, 0.03, 8, 56).rotateX(Math.PI / 2), mat()),
      chev: null, M: new THREE.Matrix4(), p: V(), s: V(1, 1, 1), col: new THREE.Color(), q0: new THREE.Quaternion(),
      burst: [-9, -9, -9, -9, -9], close: [0, 0, 0, 0, 0],
    };
    W.sel.renderOrder = 9; W.sel.frustumCulled = false; g.add(W.sel);
    // the chevron: over the top of the column, facing the toy's side, its point down the column at the pad
    { const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.07, 0, -0.1, 0.06, 0, 0.1, 0.06, 0], 3));
      const ch = W.chev = new THREE.Mesh(t, mat()); ch.material.side = THREE.DoubleSide; ch.renderOrder = 9; ch.frustumCulled = false; ch.rotation.y = yaw; g.add(ch); }
    this.fin.baseG.add(g);
    if (this.k.G.warm) { g.visible = true; const w = this.k.G.warm(g); (w && w.then ? w : Promise.resolve()).then(() => { if (this.run !== 'tones') g.visible = false; }); }
    return W;
  },
  _world(dt) {
    const W = this.run === 'tones' ? this._worldBuild() : this.wld; if (!W) return;
    const on = this.run === 'tones'; W.g.visible = on;
    if (!on) { W.close.fill(0); return; }
    const C = this.mode === 'play' ? this.chart : null, now = this.clock, calm = !!this.k.G.set.reduce, M = W.M, p = W.p, s = W.s, col = W.col;
    for (let i = 0; i < 5; i++) this.laneK[i] = Math.max(0, this.laneK[i] - dt * 2.6);
    this.beatK = Math.max(0, (this.beatK || 0) - dt * 3.2);
    const at = (u, out) => out.lerpVectors(W.P0, W.P4, u / 4);      // (along the pads: u 0 to 4, the first pad to the last)
    // How near each column's next ball is to its ring: 1 while it can be played, rising to it over the last moment.
    W.close.fill(0);
    if (C) for (const n of C.notes) {
      if (n.st !== 0) continue;
      const left = n.at - now, k2 = Math.abs(left) <= C.win ? 1 : left > 0 ? Math.max(0, 1 - (left - C.win) / 0.9) : 0;
      if (k2 > W.close[n.i]) W.close[n.i] = k2;
    }
    const playing = !!C, dim = playing ? 1 : 0.45, speed = C ? FALL_H / C.fall : 0;
    // the rails, the rings, the bursts
    const sel = this.sel ?? 2;
    for (let i = 0; i < 5; i++) {
      const cl = W.close[i], on2 = i === sel ? 1 : 0;      // (the selected column's rail stands out, whiter)
      at(i, p); p.y = W.base - BALL_R; s.set(1 + on2, FALL_H + BALL_R, 1 + on2);
      W.rails.setMatrixAt(i, M.compose(p, W.q0, s)); W.rails.setColorAt(i, col.copy(COL[i]).lerp(WHITE, 0.5 * on2).multiplyScalar((0.1 + 0.3 * cl + 0.35 * this.laneK[i] + 0.35 * on2) * dim));
      at(i, p); p.y = W.P0.y + 0.07; const rs = calm ? 1 : 1 + 0.1 * cl; s.set(rs, 1, rs);
      W.rings.setMatrixAt(i, M.compose(p, W.q0, s)); W.rings.setColorAt(i, col.copy(COL[i]).lerp(WHITE, 0.35 * cl).multiplyScalar((0.3 + (calm ? 0 : 0.25 * this.beatK) + 1.8 * cl + 1.4 * this.laneK[i]) * dim));
      const age = now - W.burst[i], b = age < 0.5 ? 1 - age / 0.5 : 0, bs = b > 0 ? (calm ? 1.1 : 1 + age * 2.4) : 0.0001;
      s.set(bs, 1, bs); W.bursts.setMatrixAt(i, M.compose(p, W.q0, s)); W.bursts.setColorAt(i, col.copy(COL[i]).lerp(WHITE, 0.3).multiplyScalar(2.6 * b));
    }
    W.rails.count = W.rings.count = W.bursts.count = 5;
    // the balls, their tails, the held note's bar
    let nb = 0, nt = 0;
    if (C) for (const n of C.notes) {
      if (nb >= 12) break;
      const left = n.at - now;
      if (left > C.fall + 0.05) continue;
      at(n.i, p);
      if (n.st === 1) {      // played: only the held note's bar is left, draining into the pad
        const rest = n.hold ? n.hold - (now - n.ht) : 0; if (rest <= 0) continue;
        p.y = W.base; s.set(1.15, rest * speed, 1.15); W.tails.setMatrixAt(nt, M.compose(p, W.q0, s)); W.tails.setColorAt(nt++, col.copy(COL[n.i]).multiplyScalar(1.6));
        continue;
      }
      let h = Math.max(0, left / C.fall) * FALL_H, k2 = 2.2, sc = 1, grey = false;
      const born = Math.min(1, (C.fall - left) / 0.3);      // (it comes out of the dark at the top of its column)
      k2 *= born; sc *= 0.45 + 0.55 * born;
      if (n.st === -1) { const age = now - n.ht; if (age > 0.5) continue; grey = true; k2 = 1.1 * (1 - age / 0.5); h = -age * 0.18; }
      else if (left < 0) { h = 0; if (!calm) sc *= 1 + Math.min(0.35, -left * 1.6); k2 = 3; }      // (on its pad, waiting: a little bigger, bright)
      else if (left < C.win) k2 = 2.6 + 0.4 * (1 - left / C.win);
      p.y = W.base + h; s.set(sc, sc, sc);
      W.balls.setMatrixAt(nb, M.compose(p, W.q0, s)); W.balls.setColorAt(nb, grey ? col.setRGB(0.42, 0.46, 0.5).multiplyScalar(k2) : col.copy(COL[n.i]).multiplyScalar(k2));
      W.cores.setMatrixAt(nb, M); W.cores.setColorAt(nb++, grey ? col.setRGB(0.3, 0.32, 0.35).multiplyScalar(k2) : col.copy(COL[n.i]).lerp(WHITE, 0.7).multiplyScalar(k2 * 0.8));
      if (nt < 12 && !grey && h > 0.02) {      // a short tail of light above it (the held note's: as long as it is held)
        const len = n.hold ? n.hold * speed : Math.min(0.34, h) * born;
        if (len > 0.01) { p.y = W.base + h; s.set(sc, len, sc); W.tails.setMatrixAt(nt, M.compose(p, W.q0, s)); W.tails.setColorAt(nt++, col.copy(COL[n.i]).multiplyScalar(n.hold ? 1.2 : 0.7 * born)); }
      }
    }
    W.balls.count = W.cores.count = nb; W.tails.count = nt;
    // the beats coming down the columns: a faint line across all five for each, from the first that shows to the last note
    let nB = 0;
    if (C) for (let b = C.h0 - Math.ceil((C.h0 - now + 0.2) / C.beat) * C.beat, j = 0; j < 40 && nB < 8; b += C.beat, j++) {
      if (b > C.end + 1e-6) break;
      const left = b - now; if (left < 0 || left > C.fall) continue;
      at(2, p); p.y = W.base - BALL_R * 0.6 + left / C.fall * FALL_H; s.set(4 * 0.72 + 0.5, 1, 1);
      W.beats.setMatrixAt(nB, M.compose(p, W.q, s)); W.beats.setColorAt(nB++, col.setRGB(1, 1, 1).multiplyScalar(b < C.h0 - 1e-6 ? 0.08 : 0.16));
    }
    W.beats.count = nB;
    for (const q of [W.rails, W.rings, W.bursts, W.balls, W.cores, W.tails, W.beats]) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; }
    // the selector this.selX = calm || this.selX == null ? sel : this.selX + (sel - this.selX) * Math.min(1, dt * 20);
    const ps = now - (this.pressT ?? -9), flash = ps < 0.2 ? 1 - ps / 0.2 : 0, nudge = calm ? 0 : Math.max(0, 1 - (now - (this.selT ?? -9)) / 0.18);
    at(this.selX, W.sel.position); W.sel.position.y = W.P0.y + 0.07; W.sel.scale.setScalar(1 + 0.06 * nudge + 0.05 * flash);
    W.sel.material.color.setRGB(1, 1, 1).multiplyScalar((1.5 + 1.5 * flash) * (playing ? 1 : 0.6));
    at(this.selX, W.chev.position); W.chev.position.y = W.base + FALL_H + 0.2 - (calm ? 0 : 0.03 * (this.beatK || 0)); W.chev.material.color.copy(W.sel.material.color);
    if (now - (this.boardT ?? -9) > 0.12) this._board();
  },
  // The console's own screen: what the craft is doing, in two words, and under it the phrases as blocks of the call's
  // colours, lit as they are answered (no instructions: the state of the thing).
  _screenProg(head) {
    const s = this.consoleApi && this.consoleApi.screen; if (!s) return;
    this._screen([head, '']);
    const c = s.ctx, n = PHRASES.length, bw = 52, gap = 10, x0 = 22, y0 = 126;
    for (let p = 0; p < n; p++) {
      const x = x0 + p * (bw + gap), on = p < this.done, now = p === this.phrase && !on;
      c.fillStyle = on ? MOTIF[p % 5].colour : now ? 'rgba(200,255,220,.55)' : 'rgba(60,255,138,.16)';
      c.fillRect(x, y0, bw, 18);
    }
    s.tex.needsUpdate = true;
  },
  _fade(on, white = false) { const f = this.fadeEl; if (!f) return; f.classList.toggle('white', !!white); f.style.opacity = on ? '1' : '0'; },
  _screen(lines) {
    const s = this.consoleApi && this.consoleApi.screen; if (!s) return;
    const c = s.ctx, w = s.w, h = s.h;
    // A deep green glass: a thin band of the call's five colours along its top, the words low on it (the console's hood
    // hides the top of it from where you stand), a faint grid and scanlines.
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#03140c'); bg.addColorStop(1, '#010805'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(60,255,138,.07)'; c.lineWidth = 1; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, h); c.stroke(); }
    MOTIF.forEach((n, i) => { c.fillStyle = n.colour; c.globalAlpha = 0.85; c.fillRect(22 + i * 58, 70, 48, 6); }); c.globalAlpha = 1;
    c.shadowColor = '#3cff8a'; c.shadowBlur = 10; c.fillStyle = '#7dffb0';
    c.font = 'bold 32px ui-monospace, Menlo, monospace'; c.fillText(lines[0] || '', 22, 112);
    c.shadowBlur = 0; c.fillStyle = '#3cff8a'; c.font = '26px ui-monospace, Menlo, monospace'; c.fillText(lines[1] || '', 22, 148);
    c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    s.tex.needsUpdate = true;
  },
  _after(t, fn) { const at = this.clock + t; let i = this.q.length; while (i > 0 && this.q[i - 1].t > at) i--; this.q.splice(i, 0, { t: at, fn }); },
  root() { if (!this._root) { this._root = new THREE.Group(); this._root.name = 'finale launch'; this.k.group.add(this._root); } return this._root; },

  // ---------------------------------------------------------------- the rim
  _rimColour(i, t) {
    const r = this.rim, c = this._rc || (this._rc = new THREE.Color());
    if (this.run === 'launch' && this.lt != null) {
      if (this.streak != null) return c.setRGB(3, 3, 3);
      const q = this.k.G.set.reduce ? 0.5 : Math.max(0, Math.sin(t * 6 - i * 0.9)); return c.copy(this.lt < 11 ? AMBER : COL[Math.floor(i / 6) % 5]).multiplyScalar(0.35 + 1.4 * q);      // (Reduce motion: lit evenly, no chase round the rim)
    }
    if (r.mode === 'flash' && r.k > 0) return c.copy(r.c).multiplyScalar(0.4 + 2.2 * r.k);
    // Playing the call: the rim comes up phrase by phrase, its lamps lit round from the front in the call's colours, the rest dark.
    if (this.run === 'tones' && this.fin.save.state !== 'played') {
      const N = (this.hangar && this.hangar.rim.lamps && this.hangar.rim.lamps.count) || 30, on = Math.round(N * this.done / PHRASES.length);
      return i < on ? c.copy(COL[Math.floor(i * 5 / N) % 5]).multiplyScalar(1.3 + 0.3 * Math.sin(t * 3 - i * 0.4)) : c.setRGB(0.06, 0.07, 0.08);
    }
    if (r.mode === 'flash' || r.mode === 'bands' || this.fin.save.state === 'played') {
      const j = Math.floor(((i + t * 6) % 30) / 6) % 5, q = 0.6 + 0.4 * Math.sin(t * 3 - i * 0.5);
      return c.copy(COL[j]).multiplyScalar(0.9 + 1.0 * q * (r.mode === 'flash' ? 0.6 : 1));
    }
    return null;
  },
  // Up in the air the base's own drawing of the rim stops (it is drawn only while you are in the base): done here.
  _rimOwn(on) {
    if (on) this.rimOwn = true;
    if (this.fin.baseG.visible && Math.abs(this.k.G.camera.position.x - this.fin.F.cx) < 90) return;
    const L = this.hangar.rim.lamps, t = this.fin.t;
    for (let i = 0; i < L.count; i++) L.setColorAt(i, this._rimColour(i, t) || WHITE);
    L.instanceColor.needsUpdate = true;
  },

  // ---------------------------------------------------------------- the launch, drawn
  // Snow down the shaft: drawn in the shader from a seed and the clock.
  _snow() {
    if (this.snowM) return;
    const sq = this.fin.F.silo, N = 900, seed = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) seed[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
    const U = { t: { value: 0 }, sq: { value: new THREE.Vector4(sq.x0, sq.z0, sq.x1 - sq.x0, 0) }, px: { value: 700 * Math.min(2, window.devicePixelRatio || 1) } };
    const vs = `uniform float t, px; uniform vec4 sq; attribute vec4 seed; varying float vA;
      void main() { float d = seed.w * 4.5; float tt = max(0.0, t - d);
        float open = min(1.0, 0.3 + d / 4.5); float sx = sq.x + sq.z * (0.5 + (seed.x - 0.5) * open); float sz = sq.y + sq.z * seed.y;
        vec3 p = vec3(sx, sq.w + 0.4 + seed.z * 0.8, sz);
        p.y -= tt * (1.6 + seed.z * 2.2) + 0.45 * tt * tt;
        p.x += sin(tt * 1.7 + seed.x * 30.0) * 0.5; p.z += cos(tt * 1.3 + seed.y * 30.0) * 0.5;
        vA = step(d, t) * (1.0 - smoothstep(13.0, 18.0, -p.y)) * (1.0 - smoothstep(0.0, 1.5, tt - 9.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = px * (0.05 + 0.05 * seed.z) / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`;
    const fs = `varying float vA; void main() { vec2 d = gl_PointCoord - 0.5; float q = smoothstep(0.5, 0.15, length(d)); if (q * vA < 0.02) discard; gl_FragColor = vec4(vec3(0.92, 0.95, 1.0), q * vA * 0.9); }`;
    const m = this.snowM = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 6; this.root().add(m);
    // and the streak the craft leaves going up, and the flare round it
    const tg = new THREE.CylinderGeometry(0.4, 2.2, 1, 16, 1, true); tg.translate(0, -0.5, 0);
    const tm = new THREE.MeshBasicMaterial({ map: TX.radial(0, 1), color: new THREE.Color(0.7, 1.2, 1.1), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.trail = new THREE.Mesh(tg, tm); this.trail.visible = false; this.trail.frustumCulled = false; this.root().add(this.trail);
    this.flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(1.6, 1.9, 1.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.flare.visible = false; this.root().add(this.flare);
  },
  // Amber lamps round the silo on the field, flush with the snow, and their glow; the hangar's beacons flash.
  _amber(on) {
    this.amberOn = on; this._amb = null;
    if (on && !this.ambG) {
      const sq = this.fin.F.silo, g = this.ambG = new THREE.Group(), tex = TX.radial(0, 1.3);
      const pts = []; for (const fx of [0, 0.5, 1]) for (const fz of [0, 0.5, 1]) if (fx !== 0.5 || fz !== 0.5) pts.push([sq.x0 - 0.6 + (sq.x1 - sq.x0 + 1.2) * fx, sq.z0 - 0.6 + (sq.z1 - sq.z0 + 1.2) * fz]);
      for (const [x, z] of pts) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(2.4, 1.2, 0.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, 0.35, z); s.scale.set(1.5, 1.5, 1); g.add(s); }
      this.root().add(g);
    }
    if (this.ambG) this.ambG.visible = on;
    if (!on) { const t = this.k.tint('B-hangar'); if (t) t.off(0.6); for (const b of this.fin.beacons || []) b.material.color.setRGB(0.5, 0.3, 0.05); }
  },

  // ---------------------------------------------------------------- sound
  _out() {
    const S = this.k.sound, c = S && S.ctx; if (!c || !S.dry) return null;
    if (this.outNode && this.outNode.context === c) return this.outNode;
    const o = this.outNode = c.createGain(); o.gain.value = 1; o.connect(S.world || S.dry);      // (the hum and the sirens go on and on: the world's, silent while a menu is up, audio.js quiet())
    if (S.send) { const w = c.createGain(); w.gain.value = 0.45; o.connect(w); w.connect(S.worldWet || S.send); }
    return o;
  },
  _chime(i, gain = 0.04) { const out = this._out(); if (!out) return; const c = this.k.sound.ctx; motifVoice(c, out, MOTIF[i].midi + 12, c.currentTime + 0.01, 0.25, gain); },
  _whoosh(out) {
    const c = this.k.sound.ctx, t = c.currentTime, n = Math.ceil(c.sampleRate * 1.2), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t + 1.1); f.Q.value = 1.4; g.gain.value = 0.05;
    s.connect(f); f.connect(g); g.connect(out); s.start(t);
  },
  // The craft's hum: two low sines, on while it is awake.
  _hum(on) {
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx;
    if (on && !this.humN) {
      const g = c.createGain(); g.gain.value = 0; g.connect(out);
      const os = [55, 110.5, 165.2].map((f, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const og = c.createGain(); og.gain.value = [1, 0.5, 0.18][i]; o.connect(og); og.connect(g); o.start(); return o; });
      g.gain.setTargetAtTime(0.035, c.currentTime, 1.2);
      this.humN = { g, os };
    } else if (!on && this.humN) {
      const h = this.humN; this.humN = null;
      h.g.gain.setTargetAtTime(0, c.currentTime, 0.4); for (const o of h.os) o.stop(c.currentTime + 2);
    }
  },
  _humTo(f, gain) { const h = this.humN; if (!h) return; const c = this.k.sound.ctx; h.os.forEach((o, i) => o.frequency.setTargetAtTime(f * (i + 1), c.currentTime, 0.1)); h.g.gain.setTargetAtTime(gain, c.currentTime, 0.2); },
  // Sirens: a slow two-note wail, through a low-pass, from the shaft.
  _sirens(on) {
    const out = this._out();
    if (on && out && !this.sirenN) {
      const c = this.k.sound.ctx, g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 1500; f.connect(g); g.connect(out);
      const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 560; lfo.frequency.value = 0.55; lg.gain.value = 150;
      lfo.connect(lg); lg.connect(o.frequency); o.connect(f); o.start(); lfo.start();
      g.gain.setTargetAtTime(0.022, c.currentTime, 0.4);
      this.sirenN = { g, o, lfo };
    } else if (!on && this.sirenN) {
      const s = this.sirenN, c = this.k.sound.ctx; this.sirenN = null;
      s.g.gain.setTargetAtTime(0, c.currentTime, 0.8); s.o.stop(c.currentTime + 4); s.lfo.stop(c.currentTime + 4);
    }
  },
  // Over the lake: the call, slow, in the craft's own voice.
  _callOver() {
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx; let t = c.currentTime + 0.3;
    MOTIF.forEach((n, i) => { const dur = n.beats * 0.55; motifVoice(c, out, n.midi, t, dur, 0.07); motifVoice(c, out, n.midi - 12, t, dur, 0.035); this._after(t - c.currentTime, () => { this.rim.mode = 'flash'; this.rim.c.copy(COL[i]); this.rim.k = 1; }); t += dur; });
  },
  // And as it goes, the music swells: a D chord that opens out, and the call an octave up.
  _swell() {
    const out = this._out(); if (!out) return;
    const c = this.k.sound.ctx, t = c.currentTime;
    for (const m of [38, 50, 57, 62, 64, 66, 69, 74]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = m < 45 ? 'sine' : 'triangle'; o.frequency.value = hz(m);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(m < 45 ? 0.05 : 0.016, t + 2.6); g.gain.setTargetAtTime(0, t + 3.6, 0.9);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 8);
    }
    let tt = t + 0.6; MOTIF.forEach(n => { motifVoice(c, out, n.midi + 12, tt, n.beats * 0.32, 0.05); tt += n.beats * 0.32; });
  },

  // Quit to the title, or a new start, in the middle of any of it: everything is let go of (the toy, the camera, the pads, the
  // sounds) and it stands as a reload would find it. Left running, the pads and the held toy were still there on the title screen.
  reset(k) {
    if (!this.fin || !this.run) return;
    if (this.run === 'tones') { this.closeTones(); return; }
    const G = k.G, v = G.vehicle, st = this.fin.save.state;
    if (this.mark) { G.mapMarks = (G.mapMarks || []).filter(m => m !== this.mark); this.mark = null; }
    this._reset(); this._clearThings(); this._fade(false);
    v.group.visible = true; this._shadow(v, true);
    if (past(st, 'launched')) return;
    // (not launched: the pictures are still on their easels, and the craft is awake and will call again)
    this.artGone = false; this.autoTried = false; this._artBack(1);
    if (this.poolMesh) this.poolMesh.visible = true;
    this.rim.mode = st === 'played' ? 'bands' : 'chase';
    this._screen(st === 'played' ? ['CRAFT: AWAKE', 'USE TO CALL IT'] : ['CRAFT: ASLEEP', 'AWAITING TONES  _']);
  },
  // The pictures back on their easels (lit this much), whatever the beam had done with them.
  _artBack(lit) {
    const h = this.fin.hangar && this.fin.built ? this.fin.hangar : null; if (!h) return null;
    for (const e of h.easels) { e.light(lit); if (e.art.work) e.art.mesh.visible = true; if (e.fly) { this.fin.baseG.attach(e.art.mesh); e.fly.parent && e.fly.parent.remove(e.fly); e.fly = null; e.art.mesh.scale.set(e.art.w, e.art.h, 1); e.art.mesh.rotation.set(0, Math.PI / 2, 0); e.art.mesh.position.copy(e.position); } }
    if (h.frames) h.frames.visible = true;
    return h;
  },
  // A new game: none of it has happened.
  fresh(k) {
    if (!this.fin) return;
    try { localStorage.removeItem(KEY); } catch { /* fine */ }
    if (this.run === 'tones') this.closeTones(); else if (this.run) this._reset();
    this._chair(true);
    this.phrase = 0; this.lit = 0; this.autoTried = false; this.artGone = false; this.mode = null; this.seq = null; this.done = 0; this.slow = 1; this.again = false; this.chart = null; this.groove = null;
    if (this._artBack(0)) {
      if (this.poolMesh) { this.poolMesh.visible = true; for (let i = 0; i < this.poolOn.length; i++) { this.poolOn[i] = -1; this._poolsTo(i, 0); } }
      this._screen(['CRAFT: ASLEEP', 'AWAITING TONES  _']);
    }
    this.rim.mode = 'chase';
  },
});

// ---------------------------------------------------------------- helpers
// A work record, as small as the voyage needs it (src/voyage.js cargoOf; saved with the voyage).
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
function compact(w) { return { id: w.id, t: w.t, a: w.a, d: w.d, img: w.img, w: w.w, h: w.h, iw: w.iw, ih: w.ih, k: w.k, s: w.s, c: w.c || '' }; }
// A few books for the shelves on the Moon: one about each of the first pictures, then a spread of the rest.
function pickBooks(B, works, n = 8) {
  const out = [], seen = new Set(), add = b => { if (b && !seen.has(b.k) && out.length < n) { seen.add(b.k); out.push({ k: b.k, t: b.t, a: b.a, y: b.y, c: b.c }); } };
  for (const b of readingList().slice(0, 3)) add(b);      // (the books on what the player lingered with most: src/taste.js)
  for (const w of works) { for (const b of booksFor(w, 1)) add(b); if (out.length >= 5) break; }
  const all = B.all || [], step = Math.max(1, Math.floor(all.length / n));
  for (let i = 0; out.length < n && i < all.length; i += step) add(all[i]);
  return out;
}
// Points along curves.
function bezQ(out, a, b, c, u) { const v = 1 - u; return out.set(v * v * a.x + 2 * v * u * b.x + u * u * c.x, v * v * a.y + 2 * v * u * b.y + u * u * c.y, v * v * a.z + 2 * v * u * b.z + u * u * c.z); }
function bez(out, a, b, c, u) { return bezQ(out, a, b, c, u); }

