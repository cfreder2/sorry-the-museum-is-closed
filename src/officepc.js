// The office computers: in each back-of-house office the one desk with a screen on it (src/furnish.js leaves an
// 'officePC' mark there; there is no wall of monitors anywhere but the two security control rooms). Pull up to it and
// USE it (the look button): a short boot, and the desktop of whoever works there, left logged in. Two things on it: their
// mail (two or three short messages) and a note. Written for the room it is in, in the museum's own voice, about its
// night: nothing on them sends anyone off on an errand that is not there to be done.
//
// The same make of machine as the security desk's (src/secdesk.js: the bone-coloured case, the teal glass), cut down: no
// typing, nothing kept between visits. The toy stands still while it is up (k.hold); E, Escape or LEAVE puts it away. Nothing is done per frame unless it is open.

import { feature } from './features.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// What is on each machine, by the office's name (first match). mail: [from, subject, body]; note: lines.
const DESKS = [
  [/Director's office/i, { who: 'director', mail: [
    ['Facilities', 'Your desk drawer', 'We can\'t open it without the key either. Did you try the spare?'],
    ['D.', 'Note to self', 'Do NOT let anyone wipe the whiteboard.'],
    ['Security (days)', 'Robots', 'All units charged and running. Dave says hello.'],
  ], note: ['Tonight:', '- lock up', '- feed the goldfish (we have no goldfish)', '- check on the thing downstairs'] }],
  [/Registrar/i, { who: 'registrar', mail: [
    ['Loans desk', 'Back from Boston', 'The Monet is home. Its crate is in the crate store. Nobody "just have a look".'],
    ['Registrar', 'Re: count', 'Counted the works on view twice. Got two different numbers. Counting again Monday.'],
  ], note: ['Every work has a number.', 'Some of them keep moving.', 'I have stopped asking.'] }],
  [/Finance|Accounts/i, { who: 'finance', mail: [
    ['Security (days)', 'Expenses', 'Donuts, 3 dozen. Marked "operational".'],
    ['Finance', 'Re: Expenses', 'Donuts are not operational. Approved anyway.'],
    ['Facilities', 'Floors', 'Quote for re-polishing every floor the robots go round: attached. Sit down first.'],
  ], note: ['Robots: 9', 'Floor polish: a lot', 'Donuts: see above'] }],
  [/Curators/i, { who: 'curator', mail: [
    ['Curator, European painting', 'Odd one', 'Has anyone else noticed the paintings moving a little at night? Probably the heating.'],
    ['Conservation', 'Re: Odd one', 'It is not the heating.'],
  ], note: ['Wall labels: reprint them.', 'The ink came out green again.'] }],
  [/Information technology/i, { who: 'it', mail: [
    ['Helpdesk', 'Password resets this week', 'Dave: 14. Everyone else: 0.'],
    ['Helpdesk', 'Server room', 'Please do not plug the vending machine into the server room again.'],
  ], note: ['Have you tried turning it', 'off and on again?', '(The robots: yes. They came back on.)'] }],
  [/Publications/i, { who: 'publications', mail: [
    ['Editor', 'Catalogue proofs', 'There is a mouse on page 40 that is not in the painting. Please check the scan.'],
    ['Photography', 'Re: proofs', 'Checked. It is not in the scan either. It is in the proof.'],
  ], note: ['Deadline: Friday.', 'Mice: not our department.'] }],
  [/Human resources/i, { who: 'hr', mail: [
    ['HR', 'Reminder', 'Robots are not staff and cannot join the staff social.'],
    ['Security (days)', 'Re: Reminder', 'Unit 7 is very upset.'],
  ], note: ['Staff of the month:', 'the night janitor, Jim.', '(Again.)'] }],
  [/Membership/i, { who: 'membership', mail: [
    ['A member', 'Opening hours', 'Is the museum open at night?'],
    ['Membership', 'Re: Opening hours', 'Sorry, the Museum is Closed.'],
  ], note: ['New members this month: 212', 'Members who are mice: 0 (that we know of)'] }],
  [/Building engineers/i, { who: 'engineers', mail: [
    ['Engineers', 'Boiler room', 'The pressure valve sticks. Give it a good turn and stand back.'],
    ['Facilities', 'Re: Boiler room', 'Who keeps leaving the cones in there?'],
  ], note: ['Boiler: noisy, fine.', 'Pipes: knocking, fine.', 'Robots: scuffing the floors, NOT fine.'] }],
  [/Deputy directors/i, { who: 'deputy', mail: [
    ['The Director', 'Whiteboard', 'Please leave the whiteboard in my office as it is. I mean it.'],
    ['Deputy director', 'Re: Whiteboard', 'Nobody has touched it. It is a bit cryptic, though.'],
  ], note: ['Ask D. what is downstairs.', 'Ask again.', 'Stop asking.'] }],
  [/Conservation records/i, { who: 'conservation', mail: [
    ['Paintings conservation', 'Condition report', 'Varnish fine. Frame fine. The little figures look as if they have been somewhere.'],
  ], note: ['Light: 50 lux.', 'Damp: fine.', 'Green glow: under investigation.'] }],
  [/faculty/i, { who: 'faculty', mail: [
    ['School office', 'Tuesday', 'The drawing class has moved. The drawing studio has mice.'],
    ['Faculty', 'Re: Tuesday', 'Draw the mice.'],
  ], note: ['Still life, Thursday.', 'Bring your own fruit.', 'Do not feed it to anything.'] }],
  [/./, { who: 'staff', mail: [
    ['Facilities', 'Tonight', 'The building is closed. The robots are on. Have a good evening.'],
    ['Security (days)', 'Donuts', 'There are donuts in the security office. There WERE donuts in the security office.'],
  ], note: ['Out of office.', 'Back in the morning.'] }],
];

const CSS = `
#officepc { position: fixed; inset: 0; z-index: 35; display: flex; align-items: center; justify-content: center; background: rgba(3,5,8,.78); color: #d9d4c4; font: 14px/1.4 var(--mono, ui-monospace, Menlo, monospace); }
#officepc[hidden] { display: none; }
body.bigtext #officepc { font-size: 17px; }
#officepc button { font: inherit; color: inherit; cursor: pointer; }
#officepc .op-case { position: relative; width: min(760px, calc(100% - 28px)); height: min(520px, calc(100% - 28px)); box-sizing: border-box; padding: 14px 14px 28px; border-radius: 20px; background: linear-gradient(#d2cab5, #a39a83); box-shadow: 0 18px 60px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.5); display: flex; }
#officepc .op-case::after { content: 'DESKMATE'; position: absolute; left: 0; right: 0; bottom: 7px; text-align: center; font: 700 10px var(--mono, monospace); letter-spacing: .5em; color: rgba(60,54,40,.7); }
#officepc .op-glass { position: relative; flex: 1; min-width: 0; border-radius: 9px; overflow: hidden; background: #0c2228; box-shadow: 0 0 0 3px #19191b; display: flex; flex-direction: column; }
#officepc .op-bar { flex: none; display: flex; align-items: center; gap: 10px; height: 30px; padding: 0 4px 0 10px; background: #1d2a44; color: #e2cd94; font-weight: 700; letter-spacing: .08em; font-size: 12px; }
#officepc .op-bar .op-host { flex: 1; min-width: 0; font-weight: 400; color: #9fb0d0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#officepc .op-btn { flex: none; height: 22px; padding: 0 10px; background: #c9c3b2; color: #1e2226; font-weight: 700; font-size: 12px; letter-spacing: .06em; border: 2px solid; border-color: #f4eedc #5b5648 #5b5648 #f4eedc; }
#officepc .op-body { position: relative; flex: 1; min-height: 0; display: flex; background: radial-gradient(ellipse at 28% 18%, #1b4a54 0%, #0f2c33 55%, #091b20 100%); }
#officepc .op-boot { position: absolute; inset: 0; padding: 18px; color: #9fe6a0; white-space: pre; background: #04110a; }
#officepc .op-icons { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 14px 10px; width: 92px; box-sizing: border-box; }
#officepc .op-icon { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 2px; background: none; border: 1px dotted transparent; border-radius: 3px; color: #efe8d8; font-size: 12px; }
#officepc .op-icon.on, #officepc .op-icon:hover { background: rgba(255,255,255,.08); border-color: rgba(226,205,148,.6); }
#officepc .op-icon svg { width: 40px; height: 40px; }
#officepc .op-win { flex: 1; min-width: 0; margin: 12px 12px 12px 0; background: #efe8d8; color: #1e2226; border: 2px solid #1d2a44; display: flex; flex-direction: column; overflow: hidden; }
#officepc .op-win h3 { margin: 0; padding: 5px 10px; background: #1d2a44; color: #e2cd94; font: 700 12px var(--mono, monospace); letter-spacing: .1em; }
#officepc .op-list { overflow: auto; padding: 4px 0; }
#officepc .op-msg { padding: 8px 12px; border-bottom: 1px solid #cfc6b0; }
#officepc .op-msg b { display: block; }
#officepc .op-msg small { color: #6a6458; }
#officepc .op-msg p { margin: 4px 0 0; }
#officepc .op-note { padding: 14px 16px; font: 17px/1.5 "Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive; color: #1f2b55; background: #f7e36a; flex: 1; white-space: pre-line; }
`;
const ICON = {
  mail: '<rect x="5" y="11" width="38" height="26" rx="2" fill="#efe8d8" stroke="#8f8876" stroke-width="2"/><path d="M6 13l18 13 18-13" fill="none" stroke="#a02c22" stroke-width="2.5"/>',
  note: '<path d="M9 6h30v36H9z" fill="#f7e36a" stroke="#8f7a20" stroke-width="2"/><path d="M14 16h20M14 23h20M14 30h12" stroke="#1f2b55" stroke-width="2.2"/>',
};

feature({
  id: 'officepc',

  init(k) {
    this.k = k; this.on = false;
    const P = k.plan;
    this.pcs = (P.marks || []).filter(m => m.kind === 'officePC').map(m => {
      const r = P.byId[m.room], name = String((r && r.gallery) || '');
      const d = (DESKS.find(([re]) => re.test(name)) || DESKS[DESKS.length - 1])[1];
      return { ...m, name, d, sx: m.x + m.fx * 1.25, sz: m.z + m.fz * 1.25 };
    });
    this.byRoom = new Set(this.pcs.map(p => p.room));
    this._onKey = e => this._key(e);
    addEventListener('keydown', this._onKey, true);
  },
  active(k) { return this.on || (!!k.room && this.byRoom.has(k.room.id)); },
  update() {},
  near(v, k) {
    if (this.on) return null;
    for (const p of this.pcs) {
      if (!k.room || k.room.id !== p.room) continue;
      const dy = v.pos.y - (p.y - 0.74); if (dy < -0.3 || dy > 2.2) continue;
      const dx = v.pos.x - p.sx, dz = v.pos.z - p.sz;
      if (dx * dx + dz * dz > 1.4 * 1.4 || (v.pos.x - p.x) * p.fx + (v.pos.z - p.z) * p.fz < 0.6 || Math.hypot(v.vel.x, v.vel.z) > 3) continue;
      return { verb: 'USE', hint: 'A computer, left logged in. E to use it.', card: [p.name || 'An office', 'A computer, left logged in.', 'use it'], act: () => this.open(p) };
    }
    return null;
  },
  spots() { return (this.pcs || []).map(p => ({ kind: 'thing', id: 'officepc', name: 'Computer: ' + p.name, x: p.sx, y: p.y, z: p.sz })); },

  _dom() {
    if (this.root) return;
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    const root = this.root = el('div'); root.id = 'officepc'; root.hidden = true; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'An office computer');
    const cs = el('div', 'op-case'), glass = el('div', 'op-glass'), bar = el('div', 'op-bar');
    bar.append(el('span', '', 'DESKMATE'), this.host = el('span', 'op-host'), this.leave = el('button', 'op-btn', 'LEAVE'));
    this.leave.type = 'button'; this.leave.addEventListener('click', () => this.close());
    const body = this.body = el('div', 'op-body');
    this.icons = el('div', 'op-icons');
    this.btn = {};
    for (const [id, label] of [['mail', 'Mail'], ['note', 'Note']]) {
      const b = el('button', 'op-icon'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 48 48">${ICON[id]}</svg>`; b.append(el('span', '', label));
      b.addEventListener('click', () => this._show(id)); this.icons.append(b); this.btn[id] = b;
    }
    this.win = el('div', 'op-win'); this.boot = el('div', 'op-boot');
    body.append(this.icons, this.win, this.boot);
    glass.append(bar, body); cs.append(glass); root.append(cs);
    root.addEventListener('click', e => { if (e.target === root) this.close(); });
    document.body.append(root);
  },
  _show(id) {
    const p = this.cur; if (!p) return;
    for (const [k, b] of Object.entries(this.btn)) b.classList.toggle('on', k === id);
    this.win.textContent = '';
    if (id === 'mail') {
      this.win.append(el('h3', '', 'INBOX'));
      const list = el('div', 'op-list');
      p.d.mail.forEach(([from, subj, text], i) => { const m = el('div', 'op-msg'); m.append(el('b', '', subj), el('small', '', 'From: ' + from), el('p', '', text)); list.append(m); clue(`pc:${p.d.who}:mail:${i}`, 'mail', subj, `From: ${from}\n${text}`, p.name); });
      this.win.append(list);
    } else {
      this.win.append(el('h3', '', 'NOTE.TXT'), el('div', 'op-note', p.d.note.join('\n')));
      clue(`pc:${p.d.who}:note`, 'desk', 'NOTE.TXT', p.d.note.join('\n'), p.name);
    }
    this._blip(700);
  },
  open(p) {
    const k = this.k; if (this.on) return;
    this._dom(); this.on = true; this.cur = p;
    k.hold(() => {});
    this.host.textContent = `${(p.name || 'office').replace(/ \(not public\)/i, '')} · ${p.d.who}`;
    this.win.hidden = true; this.icons.hidden = true; this.boot.hidden = false;
    const lines = ['DESKMATE 3.1', 'memory ok', `user: ${p.d.who}`, 'logged in'];
    this.boot.textContent = '';
    lines.forEach((l, i) => setTimeout(() => { if (this.on && this.cur === p) this.boot.textContent += (i ? '\n' : '') + l; }, 140 * i));
    this._bootT = setTimeout(() => { if (!this.on || this.cur !== p) return; this.boot.hidden = true; this.win.hidden = false; this.icons.hidden = false; this._show('mail'); }, 140 * lines.length + 260);
    this.root.hidden = false; document.body.classList.add('sd-open');
    this.root.focus({ preventScroll: true });
    this._blip(440);
    try { const G = k.G; if (G.tm && G.tm.event) G.tm.event('officepc', p.room); } catch { /* fine */ }
    const frame = () => { if (!this.on) return; requestAnimationFrame(frame); const G = this.k.G; if (G.held || (G.state !== 'play' && G.state !== 'paused')) this.close(); else this.root.style.visibility = G.state === 'paused' ? 'hidden' : ''; };      // (caught, or the game has gone somewhere else)
    requestAnimationFrame(frame);
  },
  close() {
    if (!this.on) return;
    clearTimeout(this._bootT);
    this.on = false; this.cur = null; this.root.hidden = true; document.body.classList.remove('sd-open');
    if (document.activeElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.k.hold(null);
    const cv = document.getElementById('view'); if (cv) cv.focus({ preventScroll: true });
  },
  _key(e) {
    if (!this.on) return;
    if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Enter' && !e.repeat && document.activeElement === this.root) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) this.close(); return; }
    if (e.code === 'Digit1' || e.code === 'KeyM') { e.stopPropagation(); this._show('mail'); return; }
    if (e.code === 'Digit2' || e.code === 'KeyN') { e.stopPropagation(); this._show('note'); return; }
    if (/^(Arrow|Key[WASD]$|Space)/.test(e.code)) e.stopPropagation();      // (nothing typed here drives the toy)
  },
  _blip(f) { const s = this.k && this.k.synth; if (s) s.note(f, 0.06, { type: 'square', vol: 0.012 }); },
  reset() { this.close(); },
});
