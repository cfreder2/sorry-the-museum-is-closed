// The loop, kept in sight while you play: one small pill by the pause button, the twenty and the art viewed
// ("◯◯◯◯◯… 7 / 20   ▢ 12 viewed"). The twenty (src/twenty.js) is the craft's count in the visitors' numerals
// (src/glyphs.js): twenty slots, filled in the order the works were woken. It is there only once the saucer has given the
// lamp its green (src/greenlamp.js), and is drawn out as the saucer's projected row was (settle()). Each waking fills the next
// slot with a flare; at twenty the row breathes, and past it the count goes on ("20 / 20 +3") with the row full. On a phone the
// slots are two rows of ten, to keep the pill narrow. (The secrets found used to sit here: they are on the pause screen.)
// The pill pulses when a count goes up (once the card for a secret or a trophy, src/trophies.js, has gone), and goes with
// the rest of the corner while you look at a work (.studying), in a race, and in a cutscene (.cine).
//
// And the map's faint green "?" (the next clue of the Green Cheese file, src/story.js): the first time one appears, and
// whenever it moves on, a green ring pulses round the radar for a few seconds; the very first time, a line says what it is.
//
//   const loop = new LoopHud(G, { secrets, score, say });   loop.update() from main.js's hud(), every frame of play

import { ROOM, glyphSVG, rowSVG, countParts } from './glyphs.js';

const TIPS = 'after-hours.tips';

export class LoopHud {
  constructor(G, { secrets, score, say }) {
    this.G = G; this.secrets = secrets; this.score = score; this.say = say;
    this.n = 0; this.art = -1; this.tw = -1; this.clueKey = null; this.clueUntil = 0;
    const st = document.createElement('style');
    st.textContent = `#loop { display: flex; gap: 14px; align-items: center; font: 12px/1 var(--mono); letter-spacing: .08em; color: #cfc8b6; text-shadow: 0 1px 3px #000; white-space: nowrap; background: rgba(8,9,14,.55); border: 1px solid rgba(226,205,148,.28); border-radius: 19px; padding: 7px 13px 6px; }
#loop > span { display: inline-flex; align-items: baseline; gap: 5px; transform-origin: 0 60%; }
#loop b { font-size: 15px; font-weight: 600; color: var(--cream); }
#loop i { font-style: normal; color: var(--gilt); font-size: 13px; }
#loop i.fr { display: inline-block; width: 9px; height: 7px; border: 1.5px solid var(--gilt); border-radius: 1px; margin-right: 1px; }
#loop small { font-size: 11px; }
#loop > span.pulse { animation: loopPulse .9s ease-out 2; }
#loop > span.pulse b, #loop > span.pulse i { color: #fff3c4; }
@keyframes loopPulse { 0% { transform: scale(1); } 30% { transform: scale(1.18); text-shadow: 0 0 14px rgba(255,226,140,.95), 0 1px 6px #000; } 100% { transform: scale(1); } }
#loop .tw { align-items: center; gap: 7px; color: #9dffb0; }
#loop .tw[hidden] { display: none; }
#loop .tw b { color: #c8ffd4; }
#loop > span.tw.pulse { animation: twPulse .9s ease-out 2; }      /* (not grown, as the others are: it is the widest thing in the corner) */
#loop > span.tw.pulse b { color: #f2fff4; }
@keyframes twPulse { 0%, 100% { text-shadow: 0 1px 3px #000; } 30% { text-shadow: 0 0 12px rgba(140,255,170,.95), 0 1px 6px #000; } }
.tw20 { display: grid; grid-template-columns: repeat(20, 12px); gap: 2px; color: #7dffa0; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)); }
.tw20 .gl { width: 12px; height: 12px; display: block; }
.tw20 .gl.e { opacity: .38; }
.tw20 .gl.flare { animation: glFlare 1.1s ease-out; }
@keyframes glFlare { 0% { transform: scale(1); filter: none; } 25% { transform: scale(1.7); filter: drop-shadow(0 0 4px #b6ffc8) drop-shadow(0 0 8px #5dff8a); } 100% { transform: scale(1); filter: none; } }
.tw20.full { animation: glFull 3.2s ease-in-out infinite; }
@keyframes glFull { 0%, 100% { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)); } 50% { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 5px rgba(120,255,160,.75)); } }
.in-race #loop { display: none; }
#map.clue { animation: clueRing 1.5s ease-in-out 4; }
@keyframes clueRing { 0%, 100% { box-shadow: 0 2px 14px rgba(0,0,0,.6), 0 0 0 0 rgba(157,255,176,0); } 50% { box-shadow: 0 2px 14px rgba(0,0,0,.6), 0 0 0 5px rgba(157,255,176,.75), 0 0 26px 8px rgba(157,255,176,.45); } }
.reduce #loop > span.pulse, .reduce .tw20.full, .reduce .tw20 .gl.flare { animation: none; }
.reduce #map.clue { animation: none; box-shadow: 0 2px 14px rgba(0,0,0,.6), 0 0 0 4px rgba(157,255,176,.7); }
.bigtext #loop { font-size: 15px; background: rgba(0,0,0,.82); padding: 6px 10px; border-radius: 4px; color: #fff; } .bigtext #loop b { font-size: 18px; }
.bigtext .tw20 { grid-template-columns: repeat(20, 15px); } .bigtext .tw20 .gl { width: 15px; height: 15px; }
@media (max-height: 460px) { #loop { font-size: 10.5px; gap: 8px; padding: 5px 10px 4px; } #loop b { font-size: 13px; } #loop .tw { gap: 5px; }
  #loop .tw20 { grid-template-columns: repeat(10, 11px); gap: 2px; } #loop .tw20 .gl { width: 11px; height: 11px; } }`;
    document.head.append(st);
    const el = this.el = document.createElement('div');
    el.id = 'loop'; el.setAttribute('role', 'status');
    el.innerHTML = `<span class="tw" hidden title="Pictures woken, of the twenty"><span class="tw20">${rowSVG(0)}</span><b>0</b><small>/ ${ROOM}</small></span><span class="art" title="Works you have looked at closely"><i class="fr" aria-hidden="true"></i><b>0</b><small>viewed</small></span>`;
    const corner = document.getElementById('topleft');
    if (corner) corner.append(el); else document.getElementById('hud').append(el);
    this.twEl = el.firstElementChild; this.rowEl = this.twEl.firstElementChild; this.artEl = el.lastElementChild;
  }

  _pulse(span) { span.classList.remove('pulse'); void span.offsetWidth; span.classList.add('pulse'); clearTimeout(span._t); span._t = setTimeout(() => span.classList.remove('pulse'), 1900); }
  _tip(key) { let t = {}; try { t = JSON.parse(localStorage.getItem(TIPS) || '{}') || {}; } catch { /* none kept */ } if (t[key]) return false; t[key] = 1; try { localStorage.setItem(TIPS, JSON.stringify(t)); } catch { /* fine */ } return true; }

  // The twenty: the row as it is for `n` woken (never more than its twenty slots), the slots from `from` on flared as they fill.
  _twenty(n, from) {
    const slots = this.rowEl.children;
    for (let i = 0; i < ROOM; i++) {
      const want = i < n ? i + 1 : 0;
      if (slots[i].dataset.n === String(want)) continue;
      slots[i].outerHTML = glyphSVG(want).replace('<svg', `<svg data-n="${want}"`);
      if (want && i >= from) { const q = slots[i]; q.classList.add('flare'); setTimeout(() => q.classList.remove('flare'), 1200); }
    }
    const [b, rest] = countParts(n); this.twEl.children[1].textContent = b; this.twEl.children[2].textContent = rest; this.rowEl.classList.toggle('full', n >= ROOM);
    this.twEl.setAttribute('aria-label', `${n} of ${ROOM} pictures woken`);
  }

  // The row the saucer projected (src/greenlamp.js) is drawn out again here, in the corner, as it was in the room: slot by
  // slot from the left, each coming up green and settling, then the numerals of the works already awake lit. (Not flown
  // across the screen from where it hung: the way to the corner crosses the pictures on the walls, and nothing is drawn
  // over a picture.) drawn: false (the scene skipped, or Reduce motion) and the row simply shows, with a pulse.
  settle(drawn) {
    const G = this.G, n = G.twenty ? G.twenty.count : 0;
    this.twEl.hidden = false; this.tw = n;
    if (!drawn || (G.set && G.set.reduce)) { this._twenty(n, ROOM); this._pulse(this.twEl); return; }
    this._twenty(0, ROOM);
    [...this.rowEl.children].forEach((s, i) => s.animate([
      { opacity: 0, transform: 'scale(1.9)' },
      { opacity: 1, transform: 'scale(1)' },
    ], { duration: 420, delay: 120 + i * 45, easing: 'ease-out', fill: 'backwards' }));
    this.twEl.children[1].textContent = countParts(n)[0]; this.twEl.children[2].textContent = countParts(n)[1];
    clearTimeout(this.flyT);
    this.flyT = setTimeout(() => { if (this.tw === n) this._twenty(n, 0); this._pulse(this.twEl); }, 120 + ROOM * 45 + 250);
  }

  update() {
    const G = this.G;
    if (++this.n % 6) return;
    document.body.classList.toggle('in-race', !!G.racing);
    const art = this.score.looked;
    // The twenty: only once the lamp has been given its green (and not while the saucer is still giving it: settle()).
    const T = G.twenty, on = !!(T && T.given);
    if (!on) { if (!this.twEl.hidden) { this.twEl.hidden = true; this.tw = -1; } }
    else if (!(G.greenlamp && G.greenlamp.busy)) {
      const n = T.count;
      if (this.twEl.hidden) { this.twEl.hidden = false; this.tw = n; this._twenty(n, ROOM); }
      else if (n !== this.tw) { const up = n > this.tw; this._twenty(n, up ? this.tw : ROOM); this.tw = n; if (up) this.twDue = true; }
    }
    if (art !== this.art) {
      const up = this.art >= 0 && art > this.art; this.art = art;
      this.artEl.children[1].textContent = art.toLocaleString(); this.artEl.setAttribute('aria-label', `${art} works viewed`);
      if (up) this.artDue = true;
    }
    // The card that says what was found lies over this corner while it is up: the count pulses as it slides away, so the eye goes from one to the other.
    const card = document.getElementById('trophyToast'), covered = card && !card.hidden;
    if (!covered) { if (this.twDue) { this.twDue = false; this._pulse(this.twEl); } if (this.artDue) { this.artDue = false; this._pulse(this.artEl); } }
    // The next clue's "?" on the map: noticed when it appears and whenever it moves on.
    const marks = (G.mapMarks || []).filter(m => m.story), key = marks.map(m => `${Math.round(m.x)},${Math.round(m.z)}`).join('|');
    if (key !== this.clueKey) {
      const fresh = !!key && this.clueKey !== null; this.clueKey = key;
      if (key && (fresh || this._seenClue !== true)) {
        this._seenClue = true;
        const map = document.getElementById('map'); map.classList.remove('clue'); void map.offsetWidth; map.classList.add('clue'); this.clueUntil = G.t + 6.5;
        // (no line about it: the radar's pulse is the notice, and the guide mouse goes where the ? is: src/guide.js)
      }
    }
    if (this.clueUntil && G.t > this.clueUntil) { this.clueUntil = 0; document.getElementById('map').classList.remove('clue'); }
  }
}
