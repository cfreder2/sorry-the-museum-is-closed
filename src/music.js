// Gallery music, now only the clocks: in Galleries 231-234 the Cambridge quarters on a music box, with the ticking. The
// galleries' tunes of the time and place of what hangs there (Sakura on a koto in the Japanese rooms, the Seikilos
// epitaph, the can-can, Chopin, "Oh! Susanna") were taken out on 2026-12-04 (the owner: "remove the, I'm in Chinese, so I
// play Chinese music part"; the rooms' things that play, a piano, a record player, the anomalies, keep their sounds).
// It fades in as you go into the room and out as you leave. Settings: "Gallery music" turns it off, and it is as loud as
// "Music and lamp chimes".

import { feature } from './features.js';
import { galleryNo } from './placing.js';

const THEMES = {
  clock: { unit: 0.4, vol: 0.05, lp: 6000, voice: 'bell', tick: true, notes: [[76, 2], [72, 2], [74, 2], [67, 4], [67, 2], [74, 2], [76, 2], [72, 4], [76, 2], [74, 2], [72, 2], [67, 4], [67, 2], [74, 2], [76, 2], [72, 4]] },
};
const REST = 7;           // seconds between one time through a tune and the next

/** Which tune for a room, or null. */
export function themeFor(r) {
  if (!r || r.building === 'modern') return null;
  const n = galleryNo(r); if (!n) return null;
  return n >= 231 && n <= 234 ? 'clock' : null;
}

const hz = m => 440 * Math.pow(2, (m - 69) / 12);

feature({
  id: 'music',
  init(k) { this.k = k; this.key = null; this.cur = null; k.G.galleryMusic = this; },
  // What should be playing now.
  want(k) {
    const G = k.G, s = k.sound;
    if (!s || !s.ctx || s.ctx.state !== 'running' || !s.musicOn || G.set.gallerymusic === false) return null;
    if (G.state !== 'play' && G.state !== 'study') return null;
    if (G.racing) return null;
    const key = themeFor(k.room);
    return key;
  },
  update(dt, k) {
    const key = this.want(k), s = k.sound;
    if (key !== this.key) { this._switch(key); this.key = key; }
    if (!this.cur) return;
    const c = s.ctx, now = c.currentTime, T = this.cur.theme;
    this.cur.gain.gain.setTargetAtTime(T.vol * s.vol.music, now, 0.5);
    if (s.nextTune !== undefined) s.nextTune = Math.max(s.nextTune, now + 6);  // the ambient bells keep quiet meanwhile
    if (this.cur.next < now) this.cur.next = now + 0.05;
    while (this.cur.next < now + 0.4) {
      const [m, u] = T.notes[this.cur.i], dur = u * T.unit;
      this._note(T, m, this.cur.next, dur);
      if (T.tick) for (let j = 0; j < u; j++) this._tick(this.cur.next + j * T.unit);
      this.cur.next += dur;
      if (++this.cur.i >= T.notes.length) { this.cur.i = 0; this.cur.next += REST; this.cur.loops++; }
    }
  },
  _switch(key) {
    const s = this.k.sound;
    if (this.cur) { const g = this.cur.gain, now = s.ctx.currentTime; g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, 0.5); setTimeout(() => { try { g.disconnect(); } catch { } }, 4000); this.cur = null; }
    if (!key) return;
    const c = s.ctx, gain = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain(), theme = THEMES[key];
    gain.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = theme.lp; wet.gain.value = 0.35;
    gain.connect(lp); lp.connect(s.dry || s.master); lp.connect(wet); wet.connect(s.send || s.master);
    this.cur = { key, theme, gain, i: 0, next: c.currentTime + 1.2, loops: 0 };
  },
  // One note of the tune, in its instrument's voice.
  _note(T, m, t, dur) {
    const c = this.k.sound.ctx, f = hz(m), out = this.cur.gain, e = c.createGain(), o = c.createOscillator();
    let o2 = null, len = Math.max(dur * 1.4, 0.6);
    const amp = { piano: 0.9, koto: 1, lyre: 0.9, bell: 0.8, reed: 0.7, banjo: 0.9 }[T.voice];
    o.frequency.setValueAtTime(f, t);
    if (T.voice === 'koto') { o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); len = 1.3; }
    else if (T.voice === 'lyre') { o.type = 'triangle'; len = 1.7; }
    else if (T.voice === 'bell') { o.type = 'sine'; len = 1.8; o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76; }
    else if (T.voice === 'reed') { o.type = 'sawtooth'; len = dur * 0.95; }
    else if (T.voice === 'banjo') { o.type = 'square'; len = 0.45; }
    else { o.type = 'sine'; len = Math.max(dur * 1.6, 1.4); o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2; }
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(amp, t + (T.voice === 'reed' ? 0.015 : 0.006));
    if (T.voice === 'reed') { e.gain.setValueAtTime(amp, t + len * 0.7); e.gain.linearRampToValueAtTime(0, t + len); }
    else e.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + len + 0.05);
    if (o2) { const e2 = c.createGain(); e2.gain.value = T.voice === 'bell' ? 0.18 : 0.25; o2.connect(e2); e2.connect(e); o2.start(t); o2.stop(t + len + 0.05); }
  },
  _tick(t) {
    const c = this.k.sound.ctx, o = c.createOscillator(), e = c.createGain();
    o.type = 'square'; o.frequency.value = 2400; e.gain.setValueAtTime(0.12, t); e.gain.exponentialRampToValueAtTime(0.0005, t + 0.02);
    o.connect(e); e.connect(this.cur.gain); o.start(t); o.stop(t + 0.03);
  },
  reset() { if (this.cur) { this._switch(null); this.key = null; } },
});
