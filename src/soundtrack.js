// The score: music under the play in two places the slow chords (src/audio.js) are not enough for. All of it made here,
// note by note, on the game's own buses (dry and the room); nothing recorded, nothing borrowed: original tunes, in the
// game's world of a secret store, an alien craft, mice and a cheese Moon. Playful and mysterious, never horror.
//
//   * BELOW (Sub-level 9): every room on no drawing (plan rooms marked `secret`: the store, the specimen room, the
//     Debriefing room, the goods lift and its lobby, the passage, the tunnel and the base under Butler Field). 72 bpm in
//     D lydian (the raised fourth, G#, is what makes it wonder): a low pulsing bass on D, a glassy arpeggio over four
//     chords (D maj7, E over D, B minor 9, E), now and then a theremin-like line that glides between notes, and every
//     sixteen bars the visitors' five-note call (src/motif.js) on the glass, quietly. It takes over from the slow chords
//     while you are down there (they duck out), crossfading over a couple of seconds.
//   * ACTION ("Lockdown"): 156 bpm in D minor (D minor, B flat, C, A: a bar each). Three levels:
//       0  driving eighth-note bass and closed hats: something is coming;
//       1  + a four-on-the-floor kick, a clap on two and four, the bass jumping octaves, a low pad;
//       2  + sixteenth hats, saw stabs on the off-beats, and the call turned into a square-wave riff.
//     It plays for: whatever asks for it by key (G.soundtrack.action(key, level) / G.soundtrack.calm(key): the run to the ship), a robot
//     chasing the toy in the museum (G.robots.modes: alert 0, chase or charge 1), the vault's robots having spotted it
//     (G.vault.state 'spot': 2), a race (1) and the heist (1). The highest wins. A change of level waits for the next
//     bar; when it all ends the cue plays on two more bars at its lowest, fading, and stops: never cut.
// Under a look at a painting the score goes silent (the look's own sounds have it); paused, the action goes and Sub-level
// 9's theme drops low; on the voyage (its own music, src/cosmicmusic.js) and the title, nothing. All at the "Music and
// lamp chimes" volume; muted with everything else. Scheduled ahead on the audio clock in short windows, as the carol and
// the chords are: a few oscillators a beat.
//
// For tests and the sound book: G.soundtrack = { action(key, level), calm(key), state, drive(o) }; state = { below, level,
// running, keys }. drive({ below, level, quiet, study }) runs it without the game (tools/soundbook/entries/music.mjs).

import { MOTIF } from './motif.js';

const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// ---- Below: D lydian, 72 bpm
const B_BEAT = 60 / 72, B_8 = B_BEAT / 2, B_BAR = B_BEAT * 4;
const B_CHORDS = [[62, 66, 69, 73], [64, 68, 71, 76], [59, 62, 66, 73], [64, 68, 71, 80]];        // Dmaj7, E/D, Bm9 (no root doubled), E (the G# on top)
const B_ARP = [0, 1, 2, 3, 2, 1, 3, 2];                                                              // the order the arpeggio takes each bar's chord in, by eighth
const B_LINES = [[81, 80, 78, 76], [83, 85, 80], [78, 80, 81, 76], [85, 83, 80, 78, 76]];             // the theremin's phrases (one every other cycle)

// ---- Action: D minor, 156 bpm
const A_BEAT = 60 / 156, A_16 = A_BEAT / 4, A_BAR = A_BEAT * 4;
const A_ROOTS = [38, 34, 36, 33];                                                                    // D, Bb, C, A
const A_CHORDS = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]];
const RIFF = MOTIF.map(n => (n.midi === 71 ? 70 : n.midi) + 12);                                     // the call, its B made B flat for the minor: D G Bb A E

export class Soundtrack {
  constructor(sound) {
    this.S = sound; this.keys = new Map(); this.bus = null;
    this.below = { on: false, g: null, next: 0, step: 0 };
    this.act = { running: false, g: null, next: 0, step: 0, level: -1, want: -1, tail: 0, start: 0 };
    this.state = { below: false, level: -1, running: false, keys: [] };
  }
  action(key, level = 1) { this.keys.set(String(key), Math.max(0, Math.min(2, level | 0))); }
  calm(key) { this.keys.delete(String(key)); }

  _build() {
    const S = this.S, c = S.ctx; if (!c || this.bus) return !!this.bus;
    this.bus = c.createGain(); this.bus.gain.value = 1;
    this.bus.connect(S.dry || S.master);
    const send = c.createGain(); send.gain.value = 0.28; this.bus.connect(send); send.connect(S.send || S.master);
    this.below.g = c.createGain(); this.below.g.gain.value = 0; this.below.g.connect(this.bus);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000;
    this.act.g = c.createGain(); this.act.g.gain.value = 0; this.act.g.connect(lp); lp.connect(this.bus);
    return true;
  }

  // Each frame, from the game: what it wants is read off G (read only), then drive() does it.
  tick(G) {
    const S = this.S; if (!S || !S.ctx || S.ctx.state !== 'running') return;
    const st = G.state, live = st === 'play' || st === 'study' || st === 'paused' || st === 'heist' || st === 'board' || st === 'arcade' || st === 'poker';
    const r = G.roomId && G.plan && G.plan.byId[G.roomId];
    const below = !!(live && S.musicOn && !G.voyage && r && r.secret);
    let level = -1;
    if (live && S.musicOn && !G.voyage) {
      for (const v of this.keys.values()) level = Math.max(level, v);
      const modes = G.robots && G.robots.modes;
      if (modes && modes.length) { if (modes.some(m => m === 'chase' || m === 'charge' || m === 'hold')) level = Math.max(level, 1); else if (modes.includes('alert')) level = Math.max(level, 0); }
      if (G.vault && G.vault.state === 'spot') level = Math.max(level, 2);
      if (G.racing) level = Math.max(level, 1);
      if (G.heist && G.heist.active) level = Math.max(level, 1);
    }
    this.drive({ below, level, quiet: st === 'paused', study: st === 'study' || !!G.study });
  }

  drive({ below = false, level = -1, quiet = false, study = false } = {}) {
    const S = this.S, c = S && S.ctx; if (!c || c.state !== 'running' || !this._build()) return;
    const now = c.currentTime, vol = (S.vol && S.vol.music != null ? S.vol.music : 0.8) * (1 - Math.min(1, S.duck || 0));
    // the action cue: start, change level at bar lines, wind down
    const A = this.act;
    A.want = level;
    if (!A.running && level >= 0) { A.running = true; A.start = now + 0.06; A.next = A.start; A.step = 0; A.level = level; A.tail = 0; }
    const actK = A.running ? (study ? 0 : quiet ? 0 : 1) : 0;
    // below: under the action it gives way
    const belowK = below ? (study ? 0 : (A.running && A.tail === 0 ? 0 : 1) * (quiet ? 0.35 : 1)) : 0;
    A.g.gain.setTargetAtTime(actK * vol * 0.55, now, actK ? 0.25 : 0.4);
    this.below.g.gain.setTargetAtTime(belowK * vol * 0.6, now, 0.9);
    if (below && !this.below.on) { this.below.on = true; this.below.next = Math.max(now + 0.05, this.below.next); this.below.step = 0; }
    if (!below && this.below.on && now > (this.below.offAt || (this.below.offAt = now + 3))) { this.below.on = false; this.below.offAt = 0; }
    if (below) this.below.offAt = 0;
    // (the slow chords and their stray tunes duck out under the score, and come back after)
    S.scoreDuck = Math.max(belowK, actK);
    if (this.below.on) this._belowAhead(now);
    if (A.running) this._actAhead(now);
    this.state = { below: !!below, level: A.running ? A.level : -1, running: A.running, keys: [...this.keys.entries()].map(([k, v]) => `${k}:${v}`) };
  }

  // ---------------------------------------------------------------- the voices
  _env(t, a, peak, d, out) { const c = this.S.ctx, e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(peak, t + a); e.gain.setTargetAtTime(0, t + a, d); e.connect(out); return e; }
  _osc(type, f, t, end, out, det = 0) { const o = this.S.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(out); o.start(t); o.stop(end); return o; }
  _noise(t, dur, out) { const c = this.S.ctx, s = c.createBufferSource(); s.buffer = this.S.noise; s.connect(out); s.start(t, Math.random() * 1.5, dur + 0.05); return s; }

  // ---- below
  _belowAhead(now) {
    const B = this.below, out = B.g;
    while (B.next < now + 0.35) {
      const t = B.next, i = B.step, bar = Math.floor(i / 8), e8 = i % 8, chord = B_CHORDS[bar % 4];
      // the pulse: D low, every eighth, the first of each beat a little stronger, a slow filter breathing
      { const f = this.S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260 + 120 * Math.sin(i * 0.2); f.connect(out);
        const e = this._env(t, 0.03, e8 % 2 ? 0.035 : 0.06, B_8 * 0.45, f); this._osc('triangle', hz(38), t, t + B_8 * 2, e); this._osc('sine', hz(26), t, t + B_8 * 2, e); }
      // the glass: one note of the chord an eighth, a high quiet partial over it
      { const n = chord[B_ARP[e8]] + (e8 >= 4 ? 12 : 0), e = this._env(t, 0.008, 0.022, 0.55, out); this._osc('sine', hz(n), t, t + 2.4, e); const e2 = this._env(t, 0.004, 0.006, 0.18, out); this._osc('sine', hz(n) * 3.01, t, t + 0.8, e2); }
      // the theremin: a phrase at the top of every other four-bar cycle (bars 1 and 9 of sixteen), gliding
      if (e8 === 0 && (bar % 16 === 1 || bar % 16 === 9)) this._theremin(t, B_LINES[Math.floor(bar / 8) % B_LINES.length]);
      // the call, on the glass, slow, once every sixteen bars
      if (e8 === 0 && bar % 16 === 12) MOTIF.forEach((m, j) => { const tt = t + j * B_BEAT, e = this._env(tt, 0.01, 0.03, m.beats > 1 ? 1.6 : 0.7, out); this._osc('sine', hz(m.midi + 12), tt, tt + 3, e); this._osc('triangle', hz(m.midi + 24), tt, tt + 1.2, this._env(tt, 0.01, 0.006, 0.3, out)); });
      B.step++; B.next += B_8;
    }
  }
  _theremin(t, notes) {
    const c = this.S.ctx, out = this.below.g, dur = notes.length * B_BEAT * 1.5;
    const o = c.createOscillator(), e = c.createGain(), vib = c.createOscillator(), vg = c.createGain();
    o.type = 'sine'; vib.frequency.value = 5.2; vg.gain.value = 14; vib.connect(vg); vg.connect(o.detune);
    o.frequency.setValueAtTime(hz(notes[0]), t);
    notes.forEach((n, j) => o.frequency.setTargetAtTime(hz(n), t + j * B_BEAT * 1.5, 0.12));
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.028, t + 0.6); e.gain.setValueAtTime(0.028, t + dur - 0.8); e.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(e); e.connect(out); o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
  }

  // ---- action
  _actAhead(now) {
    const A = this.act, out = A.g;
    while (A.next < now + 0.2) {
      const t = A.next, i = A.step, s = i % 16, bar = Math.floor(i / 16), b4 = bar % 4;
      if (s === 0) {      // a bar line: the level changes here, or the cue winds down
        if (A.want >= 0) { A.level = A.want; A.tail = 0; }
        else { A.tail++; A.level = 0; if (A.tail > 2) { A.running = false; A.level = -1; return; } }
      }
      const L = A.level, fade = A.tail ? 1 - (A.tail - 1 + s / 16) / 2 : 1, root = A_ROOTS[b4];
      // bass: eighths (on level 1 up, the off-beat jumps an octave)
      if (s % 2 === 0) { const n = root + (L >= 1 && s % 4 === 2 ? 12 : 0), f = this.S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.setTargetAtTime(220, t, 0.06); f.connect(out);
        const e = this._env(t, 0.005, 0.09 * fade, 0.09, f); this._osc('sawtooth', hz(n), t, t + 0.3, e); this._osc('square', hz(n - 12), t, t + 0.3, e); }
      // hats: eighths, sixteenths on 2
      if (L >= 2 || s % 2 === 0) { const f = this.S.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7200; f.connect(out); this._noise(t, 0.05, this._env(t, 0.001, (s % 4 === 2 ? 0.05 : 0.03) * fade, 0.012, f)); }
      if (L >= 1) {
        if (s % 4 === 0) { const o = this.S.ctx.createOscillator(), e = this._env(t, 0.002, 0.24 * fade, 0.09, out); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); o.connect(e); o.start(t); o.stop(t + 0.4); }      // kick
        if (s === 4 || s === 12) { const f = this.S.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600; f.Q.value = 0.8; f.connect(out); this._noise(t, 0.16, this._env(t, 0.002, 0.11 * fade, 0.05, f)); this._osc('triangle', 190, t, t + 0.08, this._env(t, 0.002, 0.04 * fade, 0.03, out)); }      // clap
        if (s === 0) { const e = this._env(t, 0.3, 0.012 * fade, A_BAR * 0.5, out); for (const n of A_CHORDS[b4]) this._osc('triangle', hz(n - 12), t, t + A_BAR + 0.2, e, n % 2 ? 4 : -4); }      // pad
      }
      if (L >= 2) {
        if (s === 6 || s === 14) { const f = this.S.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; f.connect(out); const e = this._env(t, 0.003, 0.04 * fade, 0.05, f); for (const n of A_CHORDS[b4]) this._osc('sawtooth', hz(n), t, t + 0.25, e, n % 2 ? 7 : -7); }      // stabs
        if ((b4 === 0 || b4 === 2) && s < 10) { const j = Math.floor(s / 2); if (s % 2 === 0 && j < RIFF.length) { const n = RIFF[j], len = j === RIFF.length - 1 ? A_16 * 6 : A_16 * 1.8; this._osc('square', hz(n), t, t + len + 0.05, this._env(t, 0.004, 0.028 * fade, len * 0.5, out)); } }      // the riff
      }
      A.step++; A.next += A_16;
    }
  }
}
