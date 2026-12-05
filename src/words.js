// Words on the screen: ONE channel for every line the game says (the owner, 2026-12-05: "You put instructions on the
// screen all the time... we don't want to tell the player all that information. The mouse should guide the player
// automatically; the game should handle it, not the text.").
//
// Everything that used to go to the toast (#toast, 34% down) or the callout (#trick, the big gilt words) comes through
// here, from main.js's say(), once() and callout(), and so from every feature's k.say / k.once / k.callout. The rules:
//
//   * One line on the screen at a time. A toast and a callout are never up together: a callout takes the place of the
//     toast, and a toast waits for the callout to finish.
//   * Nothing is replaced before it can be read (minRead: about a second and a half, more for a long line). A line said
//     `now` (danger: a robot has seen you) goes up as soon as the one showing has been read, ahead of the rest.
//   * A big callout (THROWN OUT, LOCKDOWN) is never cut short, not even by danger, and while it is up the room name, the
//     action card and the lamp card step aside (body.wcall).
//   * A small stunt callout (SECONDS OF AIR, a trick) is dropped if anything else is up: the stunt line at the foot says it.
//   * Lines go stale. A line still waiting after STALE seconds is dropped; so is one about a room you have since left.
//     During the lockdown (the alarm in the base) only lines said `now` and callouts get through: no calm room lines
//     over the sirens.
//   * NO DIRECTIONS. A sentence that tells the player what to press, where to go or how to play ("E to read it",
//     "Pull up to...", "Follow...", "Head for...") is cut from the line before it is shown; a line that was nothing but
//     directions is dropped. The world says those things instead: the action card at the foot of the screen and the USE
//     button name the key and the verb, the glowing guide mouse (src/guide.js) runs ahead to where you are wanted.
//     The handful of lines that live inside a panel the player opened, where a rule is wanted, pass { keep: true }.
//
// Adding a line (helpers, read this):  k.say('A short line.', hold)  — a few words, what just happened or what this is.
// Never a key, never a way to go. If it is about a room, it is dropped once you leave it (automatic). If it is danger,
// say it now (k.say(text, 0, hold, true)). If it must show even though it reads like a direction (a panel's own rule),
// pass { keep: true } as the fifth argument, and expect to be asked why.
//
// For tests: G.words = { log: [{ t, text, ch }], dropped: [{ t, text, why }], showing, queue, direction(text) }.

const STALE = 8;                    // seconds a line may wait for its turn before it is no longer worth saying
const ROOM_STALE = 2;               // ...and a line about a room, once you have left that room
const MIN_READ = 1.5;

// What a direction looks like. Tuned against docs/ON-SCREEN-WORDS.md: it finds the key prompts and the imperatives
// without touching the feedback and story lines (a handful of false alarms are fenced off below).
const KEYWORD = /(?:^|[\s(·:,])(?:E|X|Space|Enter|Shift|Tab|Esc|[A-Z]{2,8})(?: or [A-Z][A-Za-z]*)? (?:to|works|lights|opens|reads|turns|starts|swaps|jumps|hops|again)\b/;
const KEYLIST = /(?:^|[\s(·:,])(?:E|X|Space)(?:,| and| or) /;
const IMPERATIVE = /^(?:Press|Hold|Tap|Pull (?:up|in|into)|Drive (?:in|into|up|to|through|round|over|out|back|onto)|Head (?:for|to|up|down|back|in|out)|Follow|Find|Go (?:in|up|down|to|back|through|round|on|near|once)|Bring|Look (?:for|round|up|at|through|down)|Fly (?:in|up|down|to|through|round|over|out)|Get (?:in|to|back|out)|Take (?:it|them|that|the) |Hand (?:it|them) in|Ride |Turn |Steer|Aim |Swing|Climb|Jump|Use the|Keep (?:up|out)|Duck|Hide|Squeeze in|Herd|Wake them|Stop and|Back up|Land it|Clear them|Stack them|Knock them|Thread|Touch all|Make one|Start at|Hop|Watch the sky|Come back in)\b/;
const PULLUP = /\bpull up (?:to|by|beside|at)\b/i;
const CONTROLS = /\b(?:W A S D|W S |A D |left stick|right stick|right trigger|left thumb|right thumb|arrows to)\b/i;
const NOT_A_DIRECTION = /\bworks seen\b|^Back where you left off|^Back at the front/;

const sentences = t => t.split(/(?<=[.!?])\s+(?=[A-Z“"‘(])|\s+·\s+/).filter(Boolean);
export const isDirection = s => !NOT_A_DIRECTION.test(s) && (KEYWORD.test(s) || KEYLIST.test(s) || IMPERATIVE.test(s) || PULLUP.test(s) || CONTROLS.test(s));
/** The line with every sentence that directs taken out ('' if nothing is left). */
export function undirected(text) {
  const parts = sentences(String(text));
  const kept = parts.filter(s => !isDirection(s));
  return kept.length === parts.length ? String(text) : kept.join(' ');
}

const words = t => String(t).split(/\s+/).length;
const readTime = t => Math.max(MIN_READ, Math.min(3.2, 0.9 + words(t) * 0.22));
const holdFor = (t, hold) => Math.max(readTime(t) + 0.6, Math.min(hold, 2.2 + words(t) * 0.32, 7));

export function createWords(G, { toastEl, callEl, alarm = () => false }) {
  const queue = [], log = [], dropped = [];
  if (typeof document !== 'undefined' && !document.getElementById('wordsCss')) {
    const css = document.createElement('style'); css.id = 'wordsCss';
    css.textContent = 'body.wcall #room, body.wcall #placard, body.wcall #gcard, body.wcall #stunt { opacity: 0 !important; transition: opacity .15s; } #toast.quick { transition: opacity .15s !important; }';      // (a toast's 1.2 s fade would sit under a callout: it goes at once)
    document.head.appendChild(css);
  }
  let cur = null;                      // { e, from, until }
  const note = (arr, o) => { arr.push(o); if (arr.length > 300) arr.shift(); };
  const drop = (e, why) => note(dropped, { t: +(G.t || 0).toFixed(2), text: e.text, why });

  function hide() {
    if (!cur) return;
    if (cur.e.kind === 'call') { callEl.classList.remove('on'); document.body.classList.remove('wcall'); } else if (cur.e.kind === 'toast') toastEl.classList.remove('on');
    cur = null;
  }
  function show(e) {
    if (cur) hide();
    if (e.kind === 'call') {
      toastEl.classList.add('quick');
      callEl.textContent = e.text; callEl.classList.remove('on'); void callEl.offsetWidth; callEl.classList.add('on');
      cur = { e, from: G.t, until: G.t + 2.2 };
      if (!e.minor) document.body.classList.add('wcall');      // (THROWN OUT, LOCKDOWN: the room name and the action card step aside while it is up)
    } else {
      toastEl.classList.remove('quick'); toastEl.textContent = e.text; toastEl.classList.add('on');
      cur = { e, from: G.t, until: G.t + holdFor(e.text, e.hold) };
    }
    note(log, { t: +G.t.toFixed(2), text: e.text, ch: e.kind });
  }

  const W = {
    log, dropped, queue,
    get showing() { return cur ? cur.e.text : null; },
    direction: isDirection,
    /** A toast. delay: seconds before it may show; hold: how long it stays; now: danger, ahead of the queue; o.keep: a panel's own rule. */
    say(text, delay = 0, hold = 5, now = false, o = {}) {
      if (text == null || text === '') return;
      let t = String(text);
      if (!o.keep) { const u = undirected(t); if (u !== t) { if (!u) { drop({ text: t }, 'direction'); return; } drop({ text: t }, 'direction cut: kept "' + u + '"'); t = u; } }
      const e = { text: t, at: G.t + delay, hold, now: !!now, kind: 'toast', room: G.roomId == null ? null : G.roomId, keep: !!o.keep };
      if (now) queue.unshift(e); else queue.push(e);
    },
    /** The big gilt words. minor: a stunt's, dropped if anything else is on the screen. */
    callout(text, o = {}) {
      if (o.minor && (cur || queue.some(e => G.t >= e.at))) { drop({ text }, 'minor callout over a line'); return; }
      queue.unshift({ text: String(text), at: G.t, hold: 2.2, now: true, kind: 'call', room: null, keep: true, minor: !!o.minor });
    },
    /** Something else has the middle of the screen for a while (a race's lap board in #trick): the toast steps aside. */
    occupy(sec) { if (cur && cur.e.kind !== 'other') hide(); cur = { e: { kind: 'other', text: '' }, from: G.t, until: G.t + sec }; },
    /** Every waiting line waits this much longer (the opening, a cutscene). */
    shift(s) { for (const e of queue) e.at += s; },
    clear() { queue.length = 0; hide(); },
    /** Once a frame. */
    run() {
      const dt = Math.max(0, Math.min(0.25, G.t - (W.lastT ?? G.t))); W.lastT = G.t;
      const freeing = document.body.classList.contains('ffree');
      if (G.cutscene || freeing) { if (freeing && cur && cur.e.kind !== 'other') hide(); W.shift(dt); return; }        // (a cutscene has the screen, src/entry.js, src/freeing.js: what there is to say waits until it is over)
      if (cur && G.t >= cur.until) hide();
      // what is waiting and no longer worth saying
      const loud = alarm();
      for (let i = queue.length - 1; i >= 0; i--) {
        const e = queue[i], age = G.t - e.at;
        if (age < 0) continue;
        if (loud && e.kind === 'toast' && !e.now) { queue.splice(i, 1); drop(e, 'lockdown'); }
        else if (!e.keep && age > STALE) { queue.splice(i, 1); drop(e, 'stale'); }
        else if (!e.now && e.room != null && e.room !== G.roomId && age > ROOM_STALE) { queue.splice(i, 1); drop(e, 'left the room'); }
      }
      // the next: an urgent one as soon as the line up has been read; any other when it has had its time
      let i = queue.findIndex(e => e.kind === 'call' && !e.minor && G.t >= e.at);      // (a big callout first: it is the event)
      if (i < 0) i = queue.findIndex(e => e.now && G.t >= e.at);
      const urgent = i >= 0;
      if (!urgent) i = queue.findIndex(e => G.t >= e.at);
      if (i < 0) return;
      // (a big callout is never cut short: everything waits for it, the urgent too)
      const held = cur && cur.e.kind === 'call' && !cur.e.minor;
      if (cur && !(urgent && !held ? G.t - cur.from >= readTime(cur.e.text) : G.t >= cur.until - 0.15)) return;
      show(queue.splice(i, 1)[0]);
    },
  };
  return W;
}
