// The Field-trip notebook's Clues page, as a scrapbook (the owner, 2026-12-06: "make the clues like a scrapbook with the
// actual image of the clue, not just the text").
//
// Each clue in the log (src/cluelog.js) is shown as a picture of the thing itself, as it looked in the game, taped or
// cornered onto ruled notebook paper at a slight tilt (the same tilt every time: it comes from the clue's id), with where
// it was found written under it in pencil. Tap or click one (a pad's A) and it opens large, with its words in full under
// it; Esc, a pad's B, Close, or a tap outside the picture puts it back.
//
// The pictures are the game's own: wherever a thing has a drawer, that drawer paints it here too.
//   note    the guard's sticky note          notes.js paper()
//   staff   Jim's pad page, Dave's pink note staffnotes.js paper()            look: { paper }
//   board   a whiteboard in marker           whiteboards.js drawBoard()       look: { lines, doodle, wrap, ar }
//   page    a chewed Green Cheese page       nests.js card()                  look: { card } (and the nests' letters:
//           the little painting, the key ring, the Director's folder)
//   plate   a TOP SECRET plate               topsecret.js drawPlate()
//   fax     the Terzo Piano fax              level3-back.js drawFax(), its foot curled up here
//   notice  the corridor's notice board      level3-back.js drawNotice()
//   book    the party's guest book           welcome.js bookCard()
//   log     Clarice's log, the note pinned   probe.js logCard(), noteCard()
//   dfile   a file from the Director's cabinet  dirfiletext.js drawPage(), its first page
//   letter  the Director's note (story.js noteCard), the party note (welcome.js noteCard), the groundskeeper's
//           (tuxportal.js noteCanvas), the grounds crew's (fieldcall.js noteCanvas)
// and where it has none, a look-alike painted here in the same style:
//   file    a security computer file, printed on green-bar printer paper (the terminal has no paper of its own)
//   mail    an office mail, as the office computer's inbox window shows it
//   desk    an office NOTE.TXT: the window's yellow note in marker
//   story   a Green Cheese file page: a manila card, typed
//   letter  anything else: a note in pen on cream paper
// Nothing is stored but the log's own words (and a clue's small `look`): every picture is painted from them when it is
// scrolled into view (a few a frame), and painted again, full size, when it is opened. A save from before the scrapbook
// (no `look`) is drawn from its kind and its words.
import { paper as guardNote } from './notes.js';
import { paper as staffPaper, NOTES as STAFF } from './staffnotes.js';
import { drawBoard } from './whiteboards.js';
import { BOARD, plainText } from './boardtext.js';
import { card as nestCard } from './nests.js';
import { noteCard as directorNote } from './story.js';
import { drawPlate } from './topsecret.js';
import { noteCard as partyNote, bookCard as guestBook } from './welcome.js';
import { drawFax, drawNotice } from './level3-back.js';
import { logCard, noteCard as harbourNote } from './probe.js';
import { noteCanvas as portalNote } from './tuxportal.js';
import { noteCanvas as crewNote } from './fieldcall.js';
import { filePicture } from './dirfiletext.js';

const PEN = '"Bradley Hand", "Segoe Print", "Marker Felt", "Comic Sans MS", cursive';
const MARKER = '"Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
const MONO = '"Courier New", Courier, monospace';
const SANS = 'Helvetica, Arial, sans-serif';
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };      // (as whiteboards.js has it: a board is wiped the same way here)
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); draw(c.getContext('2d'), c.width, c.height); return c; };
// Lines of `text` no wider than `w` in the canvas's current font (a '\n' starts a new one).
function wrap(g, text, w) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
    out.push(line);
  }
  return out;
}

// ---------------------------------------------------------------- the pictures
// A whiteboard: the board as it was written, in a thin aluminium frame. An old save, or the Director's board kept before
// boards had a look: its words, put back on the board line by line.
function board(c, big) {
  const L = c.look || {}, key = c.id.replace(/^board:/, ''), def = BOARD[key];
  let lines = Array.isArray(L.lines) ? L.lines : def && plainText(def.lines) === c.text ? def.lines : null;
  if (!lines) lines = c.text.split('\n').map((l, i) => (/^Done: /.test(l) ? '[x' + l.slice(6) : /^Not done: /.test(l) ? '[' + l.slice(10) : i === 0 && c.title && l.length < 24 && l === l.toUpperCase() ? '#' + l : l));
  const doodle = L.doodle != null ? L.doodle : def && def.doodle, wrapIt = L.wrap != null ? L.wrap : def ? !!def.wrap : true;
  const ar = L.ar > 0.2 && L.ar < 3 ? L.ar : 0.6, W = big ? 1024 : 640, H = Math.round(W * ar), F = Math.round(W * 0.022);
  const face = cv(W, H, g => drawBoard(g, W, H, lines, doodle, hash(key), wrapIt));
  return cv(W + F * 2, H + F * 2, g => {
    const gr = g.createLinearGradient(0, 0, 0, H + F * 2); gr.addColorStop(0, '#d9dde2'); gr.addColorStop(0.5, '#a9afb6'); gr.addColorStop(1, '#868c93');
    g.fillStyle = gr; g.fillRect(0, 0, W + F * 2, H + F * 2); g.drawImage(face, F, F);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.strokeRect(F - 0.5, F - 0.5, W + 1, H + 1);
  });
}
// A file off the security computer, printed: green-bar paper, the feed holes punched down both sides, the path at the top.
function printout(c) {
  const W = 640, M = 46, LH = 25, rows = [], g0 = document.createElement('canvas').getContext('2d'); g0.font = `18px ${MONO}`;
  const COLS = Math.max(30, Math.min(50, Math.floor((W - 2 * M - 16) / g0.measureText('M').width)));      // (the files are typed about 44 wide)
  for (const raw of c.text.split('\n')) { let l = raw.replace(/\t/g, '  '); if (!l) { rows.push(''); continue; } const ind = l.match(/^ */)[0]; while (l.length > COLS) { let k = l.lastIndexOf(' ', COLS); if (k <= ind.length + 4) k = COLS; rows.push(l.slice(0, k)); l = ind + l.slice(k).replace(/^ /, ''); } rows.push(l); }
  const torn = rows.length > 64; if (torn) rows.length = 64;
  const H = 96 + rows.length * LH + 40;
  return cv(W, H, g => {
    g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(150,205,160,.32)'; for (let y = 84, i = 0; y < H - 20; y += LH * 3, i++) if (i % 2 === 0) g.fillRect(M - 6, y, W - 2 * M + 12, LH * 3);
    g.strokeStyle = 'rgba(120,120,110,.35)'; g.setLineDash([4, 4]); g.lineWidth = 1;
    for (const x of [M - 10, W - M + 10]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.setLineDash([]);
    g.fillStyle = '#2b2c2a'; g.font = `bold 18px ${MONO}`; g.fillText(c.title.length > COLS ? '…' + c.title.slice(1 - COLS) : c.title, M + 6, 46);
    g.fillRect(M + 6, 60, W - 2 * M - 12, 2);
    g.font = `18px ${MONO}`; g.fillStyle = 'rgba(30,32,30,.88)';
    rows.forEach((l, i) => g.fillText(l, M + 6, 104 + i * LH));
    g.save(); g.globalCompositeOperation = 'destination-out';
    for (let y = 14; y < H; y += 26) for (const x of [M / 2 - 4, W - M / 2 + 4]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    if (torn) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 14) g.lineTo(x, H - 10 - (x / 14 % 2) * 8); g.lineTo(W, H); g.fill(); }
    g.restore();
  });
}
// An office mail, as the office computer's inbox shows it: the navy bar, the subject, who from, the words.
function mail(c) {
  const W = 520, [first, ...rest] = c.text.split('\n'), from = /^From: /.test(first) ? first : '', body = from ? rest.join('\n') : c.text;
  const g0 = document.createElement('canvas').getContext('2d'); g0.font = `22px ${SANS}`; const lines = wrap(g0, body, W - 64);
  g0.font = `bold 24px ${SANS}`; const subj = wrap(g0, c.title || '', W - 64);
  const H = 64 + subj.length * 30 + 34 + lines.length * 30 + 34;
  return cv(W, H, g => {
    g.fillStyle = '#efe8d8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1d2a44'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
    g.fillStyle = '#1d2a44'; g.fillRect(0, 0, W, 38); g.fillStyle = '#e2cd94'; g.font = `bold 17px ${MONO}`; g.fillText('INBOX', 16, 25);
    let y = 76; g.fillStyle = '#1e2226'; g.font = `bold 24px ${SANS}`; for (const l of subj) { g.fillText(l, 32, y); y += 30; }
    g.fillStyle = '#6a6458'; g.font = `19px ${SANS}`; g.fillText(from, 32, y); y += 40;
    g.fillStyle = '#1e2226'; g.font = `22px ${SANS}`; for (const l of lines) { g.fillText(l, 32, y); y += 30; }
    g.fillStyle = '#cfc6b0'; g.fillRect(16, H - 14, W - 32, 2);
  });
}
// An office NOTE.TXT, as the office computer shows it: the navy bar, and the note in marker on yellow.
function deskNote(c) {
  const W = 440, g0 = document.createElement('canvas').getContext('2d'); g0.font = `28px ${MARKER}`; const lines = wrap(g0, c.text, W - 56);
  const H = Math.max(W * 0.8, 38 + 34 + lines.length * 40 + 30);
  return cv(W, H, g => {
    g.fillStyle = '#f7e36a'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 38, W, 26);
    g.fillStyle = '#1d2a44'; g.fillRect(0, 0, W, 38); g.fillStyle = '#e2cd94'; g.font = `bold 17px ${MONO}`; g.fillText(c.title || 'NOTE.TXT', 16, 25);
    g.strokeStyle = '#1d2a44'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
    g.fillStyle = '#1f2b55'; g.font = `28px ${MARKER}`; lines.forEach((l, i) => g.fillText(l, 28, 38 + 46 + i * 40));
  });
}
// A page of the Green Cheese file: a manila card, typed, the project's name in green across the top.
function greenPage(c) {
  const W = 520, g0 = document.createElement('canvas').getContext('2d'); g0.font = `23px ${MONO}`; const lines = wrap(g0, c.text, W - 90);
  const H = 150 + lines.length * 34 + 50;
  return cv(W, H, g => {
    g.fillStyle = '#e8d9ae'; g.fillRect(0, 12, W, H - 12); g.fillRect(24, 0, 150, 20);
    g.fillStyle = 'rgba(120,95,40,.08)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, 14 + (i * 61) % (H - 20), 3 + (i * 13) % 40, 1);
    g.strokeStyle = 'rgba(160,60,60,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(20, 104); g.lineTo(W - 20, 104); g.stroke();
    g.fillStyle = '#1d7a3e'; g.font = `bold 20px ${MONO}`; g.fillText('PROJECT GREEN CHEESE', 36, 48);
    g.fillStyle = '#1e2226'; g.font = `bold 25px ${MONO}`; g.fillText(c.title || '', 36, 88, W - 72);
    g.font = `23px ${MONO}`; g.fillStyle = '#2a2c30'; lines.forEach((l, i) => g.fillText(l, 36, 146 + i * 34));
    g.save(); g.translate(W - 110, H - 46); g.rotate(-0.12); g.strokeStyle = 'rgba(190,30,30,.75)'; g.lineWidth = 3; g.strokeRect(-80, -20, 160, 36); g.fillStyle = 'rgba(190,30,30,.75)'; g.font = `bold 20px ${MONO}`; g.textAlign = 'center'; g.fillText('TOP SECRET', 0, 6); g.restore();
  });
}
// Anything else: a note in pen on cream paper, ruled.
function handNote(c) {
  const W = 480, g0 = document.createElement('canvas').getContext('2d'); g0.font = `28px ${PEN}`; const lines = wrap(g0, c.text, W - 80);
  const H = Math.max(360, 70 + lines.length * 42 + 40);
  return cv(W, H, g => {
    g.fillStyle = '#efe7d2'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(60,90,140,.18)'; g.lineWidth = 1.5; for (let y = 74; y < H - 20; y += 42) { g.beginPath(); g.moveTo(24, y); g.lineTo(W - 24, y); g.stroke(); }
    g.fillStyle = '#1f2b55'; g.font = `28px ${PEN}`; lines.forEach((l, i) => g.fillText(l, 40, 66 + i * 42));
  });
}
// The fax, as it came out of the machine: thermal paper, its foot curling back up into a roll.
function fax() {
  const W = 256, H = 360, CURL = 44, page = cv(W, H, drawFax);
  return cv(W + 20, H - CURL + 40, g => {
    g.drawImage(page, 0, 0, W, H - CURL, 10, 4, W, H - CURL);
    const y = 4 + H - CURL, sh = g.createLinearGradient(0, y - 24, 0, y); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = sh; g.fillRect(10, y - 24, W, 24);
    const roll = g.createLinearGradient(0, y - 4, 0, y + 30); roll.addColorStop(0, '#d8d4c8'); roll.addColorStop(0.35, '#fbfaf4'); roll.addColorStop(0.75, '#e6e2d6'); roll.addColorStop(1, '#a9a597');
    g.fillStyle = roll; g.beginPath(); g.moveTo(8, y - 4); g.lineTo(W + 12, y - 4); g.quadraticCurveTo(W + 20, y + 13, W + 10, y + 30); g.lineTo(10, y + 30); g.quadraticCurveTo(0, y + 13, 8, y - 4); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.stroke();
  });
}
// Clarice's log, and the note pinned to the door over it, as the card on the screen lays them out.
function harbour() {
  const a = logCard(), b = harbourNote(), s = 0.72;
  return cv(a.width + 250, a.height + 30, g => {
    g.save(); g.translate(a.width / 2 + 8, a.height / 2 + 15); g.rotate(-0.02); g.drawImage(a, -a.width / 2, -a.height / 2); g.restore();
    g.save(); g.translate(a.width + 250 - b.width * s / 2 - 8, a.height * 0.56); g.rotate(0.05); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.drawImage(b, -b.width * s / 2, -b.height * s / 2, b.width * s, b.height * s); g.restore();
  });
}
const NEST_LOOK = t => (/painting/i.test(t) ? 'painting' : /DESK$/.test(t) ? 'key' : /ACCESS/.test(t) ? 'folder' : 'file');

/** The clue `c` (a cluelog entry) as it looked in the game: a canvas at its own size. `big`: for the large view. */
export function picture(c, big = false) {
  const id = c.id || '', look = c.look || {};
  try {
    switch (id) {
      case 'story:dnote': return directorNote();
      case 'party:note': return partyNote();
      case 'party:book': return guestBook();
      case 'portal:note': return portalNote();
      case 'crew:backstop': return crewNote();
      case 'harbour:log': return harbour();
      case 'l3:fax': return fax();
      case 'l3:notice': return cv(512, 320, drawNotice);
    }
    if (id.startsWith('dfile:')) { const p = filePicture(id); if (p) return p; }      // (the Director's files, src/dirfiles.js: the file's first page)
    if (id.startsWith('nest:')) return nestCard({ kind: look.card || (c.kind === 'page' ? 'file' : NEST_LOOK(c.title)), title: c.title, lines: c.text.split('\n') });
    switch (c.kind) {
      case 'note': return guardNote(c.text, 360);
      case 'staff': { const n = STAFF[id.replace(/^staff:/, '')]; return staffPaper({ text: c.text, by: c.title || (n && n.by) || '', paper: look.paper || (n && n.paper) || 'pink' }, 420); }
      case 'board': return board(c, big);
      case 'file': return printout(c);
      case 'mail': return mail(c);
      case 'desk': return deskNote(c);
      case 'page': return nestCard({ kind: 'file', title: c.title, lines: c.text.split('\n') });
      case 'story': return greenPage(c);
      case 'plate': return cv(768, 96, (g, w, h) => drawPlate(g, w, h, c.text.split('\n').filter(l => l && l !== '— D.')));
      case 'fax': return fax();
      case 'notice': return cv(512, 320, drawNotice);
      case 'book': return guestBook();
      case 'log': return harbour();
    }
  } catch (e) { console.warn('scrapbook: could not draw', id, e); }
  return handNote(c);
}

// A small copy of `src`, no bigger than w by h (CSS pixels), sharp on the screen it is for: halved a step at a time,
// so small writing stays writing.
function shrinkTo(src, w, h) {
  const s = Math.min(w / src.width, h / src.height, 1), cw = Math.max(1, Math.round(src.width * s)), ch = Math.max(1, Math.round(src.height * s));
  const d = Math.min(2, window.devicePixelRatio || 1), tw = Math.max(1, Math.round(cw * d)), th = Math.max(1, Math.round(ch * d));
  let cur = src;
  while (cur.width / 2 > tw * 1.05) { const n = cv(cur.width / 2, cur.height / 2, g => { g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, Math.round(cur.width / 2), Math.round(cur.height / 2)); }); cur = n; }
  const out = cv(tw, th, g => { g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, tw, th); });
  out.style.width = cw + 'px'; out.style.height = ch + 'px';
  return out;
}

// ---------------------------------------------------------------- the page
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const STICK = ['tape1', 'tape2', 'corners'];
let io = null, queue = [], pumping = false, big = null, back = null;

/** Fill `grid` with the clues in `found` (in the order found) as a scrapbook. kinds: what each kind is called. */
export function scrapbookPage(grid, found, kinds) {
  closeBig(false);
  if (io) io.disconnect(); queue = [];
  io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); } pump(); }, { root: grid, rootMargin: '240px 0px' }) : null;
  found.forEach((c, i) => {
    const h = hash(c.id), b = el('button', 'sb'); b.type = 'button';
    const wide = c.kind === 'plate'; if (wide) b.classList.add('wide');
    const box = el('span', 'sbBox'), pic = el('span', 'sbPic ' + (wide ? 'tape1' : STICK[h % 3]));
    pic.style.setProperty('--tilt', (((h >>> 3) % 900) / 100 - 4.5).toFixed(2) + 'deg');
    pic.style.setProperty('--tape', (((h >>> 7) % 600) / 100 - 3).toFixed(2) + 'deg');
    box.append(pic); b.append(box);
    const cap = el('span', 'sbCap'); cap.append(el('i', '', String(i + 1))); if (c.where) cap.append(' ' + c.where); b.append(cap);
    // the words, for a screen reader (and they are all in the large view)
    b.append(el('span', 'sr', [kinds[c.kind] || '', c.title, c.text].filter(Boolean).join('. ')));
    b._clue = c; b._n = i + 1; b._kind = kinds[c.kind] || '';
    b.addEventListener('click', () => openBig(b));
    grid.append(b);
    if (io) io.observe(b); else queue.push(b);
  });
  pump();
}
// Paint what has come into view, a few a frame, the earliest first.
function pump() {
  if (pumping || !queue.length) return;
  pumping = true;
  requestAnimationFrame(function step() {
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < 10) paintThumb(queue.shift());
    if (queue.length) requestAnimationFrame(step); else pumping = false;
  });
}
function paintThumb(b) {
  if (!b.isConnected || b._done) return;
  const box = b.firstChild, pic = box.firstChild, w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) { if (io) io.observe(b); return; }      // (not laid out yet: when it is)
  b._done = true;
  pic.prepend(shrinkTo(picture(b._clue), w * 0.9, h * 0.9)); pic.classList.add('on');
}

// ---------------------------------------------------------------- the large view
function makeBig() {
  big = el('div'); big.id = 'sbBig'; big.hidden = true; big.setAttribute('role', 'dialog'); big.setAttribute('aria-modal', 'true'); big.setAttribute('aria-labelledby', 'sbBigH');
  big.innerHTML = '<div class="sbIn"><div class="sbBigPic"></div><div class="sbHead" id="sbBigH"></div><div class="sbTitle"></div><div class="sbText"></div><div class="col"><button type="button">Close</button></div></div>';
  big.querySelector('button').addEventListener('click', () => closeBig());
  big.addEventListener('click', e => { if (e.target === big || e.target.classList.contains('sbIn') || e.target.classList.contains('sbBigPic')) closeBig(); });      // (a tap anywhere but the picture and its words)
  addEventListener('keydown', e => { if (big && !big.hidden && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeBig(); } }, true);
  (document.getElementById('notebook') || document.body).append(big);
}
function openBig(b) {
  if (!big) makeBig();
  const c = b._clue, p = big.querySelector('.sbBigPic'), head = big.querySelector('.sbHead');
  p.textContent = ''; const pc = picture(c, true); pc.className = 'sbFull'; p.append(pc);
  head.textContent = ''; head.append(el('span', 'cNo', String(b._n)), el('span', 'cKind', b._kind)); if (c.where) head.append(el('span', 'cWhere', c.where));
  big.querySelector('.sbTitle').textContent = c.title; big.querySelector('.sbTitle').hidden = !c.title;
  big.querySelector('.sbText').textContent = c.text;
  back = b; big.hidden = false; big.scrollTop = 0;
  big.querySelector('button').focus({ preventScroll: true });
}
function closeBig(refocus = true) {
  if (!big || big.hidden) return;
  big.hidden = true; big.querySelector('.sbBigPic').textContent = '';
  if (refocus && back && back.isConnected) back.focus({ preventScroll: true });
  back = null;
}
