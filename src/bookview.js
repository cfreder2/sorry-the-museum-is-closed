// A book, opened: the screen any real book in the building opens to (the shop's shelves, tables and racks, src/bookshop.js;
// the reading room's display, src/reading.js). Its cover, title, author and year, a few lines on what it is (data/booknotes.json),
// and, where the Internet Archive has a copy, the book itself in the Archive's reader, right there: the whole of it if it
// is out of copyright, a preview of a lent one. And always the way to it on Open Library, in a tab of its own.
// ‹ › leafs through the other books where it was found (the shelf, the rack, the display). The game waits while it is open.
//
// Nothing is asked of the network until a book is opened: then its cover (covers.openlibrary.org) and its reader (archive.org).

import * as THREE from 'three';
import { coverUrl, bookUrl, previewUrl, readUrl, loadNotes } from './books.js';

const CSS = `
#bookView { position: fixed; inset: 0; z-index: 41; display: flex; align-items: center; justify-content: center; background: rgba(4,5,9,.84); padding: max(12px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); font-family: var(--serif, Georgia, serif); color: var(--cream, #f1ead8); touch-action: manipulation; }
#bookView[hidden] { display: none; }
#bookView .box { outline: none; width: min(1180px, 100%); height: min(760px, 100%); display: flex; flex-direction: column; gap: 10px; min-height: 0; }
#bookView .top { display: flex; align-items: baseline; gap: 12px; }
#bookView .kick { flex: 1; min-width: 0; font: 600 12px var(--mono, ui-monospace, monospace); letter-spacing: .12em; text-transform: uppercase; color: var(--gilt, #e2cd94); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#bookView .body { flex: 1; min-height: 0; display: flex; gap: 16px; }
#bookView .info { flex: 0 0 300px; min-width: 0; display: flex; flex-direction: column; gap: 8px; overflow: auto; border: 1px solid rgba(226,205,148,.35); border-radius: 10px; padding: 14px; background: rgba(12,14,20,.72); }
#bookView .cv { align-self: center; width: 180px; height: 270px; position: relative; flex: 0 0 auto; border-radius: 3px; overflow: hidden; box-shadow: 0 6px 22px rgba(0,0,0,.55); background: #3a3030; }
#bookView .cv canvas, #bookView .cv img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
#bookView h2 { margin: 6px 0 0; font: italic 400 23px/1.22 var(--serif, Georgia, serif); text-transform: none; letter-spacing: normal; color: #fbf6e8; overflow-wrap: anywhere; }
#bookView .by { font-size: 15px; color: #d8cfb8; }
#bookView .about { font-size: 14px; line-height: 1.45; color: #cfc8b4; }
#bookView .about[hidden] { display: none; }
#bookView .can { font: 600 11px var(--mono, ui-monospace, monospace); letter-spacing: .08em; text-transform: uppercase; color: #9fe0b0; }
#bookView .can.no { color: var(--gilt-dim, #a8996c); }
#bookView a.ol { margin-top: auto; display: block; text-align: center; text-decoration: none; padding: 11px 10px; border-radius: 8px; border: 1px solid rgba(226,205,148,.6); background: rgba(226,205,148,.92); color: #14120c; font: 700 12px var(--mono, ui-monospace, monospace); letter-spacing: .04em; white-space: nowrap; }
#bookView a.ol:hover, #bookView a.ol:focus-visible { background: #f2e2b0; }
#bookView .read { flex: 1; min-width: 0; position: relative; border: 1px solid rgba(226,205,148,.35); border-radius: 10px; overflow: hidden; background: #0c0e14; }
#bookView .read iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #fff; }
#bookView .read .none { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px; text-align: center; color: #cfc8b4; font-size: 15px; line-height: 1.5; }
#bookView .read .none img, #bookView .read .none canvas { max-width: min(300px, 70%); max-height: 62%; box-shadow: 0 8px 30px rgba(0,0,0,.6); border-radius: 3px; }
#bookView .read .wait { position: absolute; left: 0; right: 0; top: 46%; text-align: center; font: 600 12px var(--mono, ui-monospace, monospace); letter-spacing: .12em; color: var(--gilt-dim, #a8996c); pointer-events: none; }
#bookView .foot { display: flex; gap: 8px; align-items: center; }
#bookView button { height: 40px; min-width: 44px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(226,205,148,.6); background: rgba(8,9,14,.66); color: var(--gilt, #e2cd94); font: 700 12px var(--mono, ui-monospace, monospace); letter-spacing: .1em; cursor: pointer; }
#bookView button:hover, #bookView button:focus-visible { background: rgba(226,205,148,.18); }
#bookView button[hidden] { display: none; }
#bookView .n { min-width: 120px; text-align: center; font: 600 12px var(--mono, ui-monospace, monospace); letter-spacing: .08em; color: #cfc8b4; }
#bookView .gap { flex: 1; }
@media (max-width: 760px) and (orientation: portrait) {
  #bookView .body { flex-direction: column; overflow: auto; }
  #bookView .info { flex: 0 0 auto; display: grid; grid-template-columns: 92px 1fr; column-gap: 12px; align-items: start; }
  #bookView .cv { width: 92px; height: 138px; grid-row: span 4; align-self: start; }
  #bookView h2 { font-size: 19px; margin: 0; }
  #bookView .about, #bookView a.ol { grid-column: 1 / -1; }
  #bookView .read { flex: 0 0 auto; height: 62vh; }
  #bookView .n { min-width: 64px; }
}
@media (max-height: 520px) and (orientation: landscape) {
  #bookView .box { gap: 6px; }
  #bookView .body { gap: 8px; }
  #bookView .info { flex-basis: 230px; padding: 8px; gap: 5px; display: grid; grid-template-columns: 64px 1fr; column-gap: 8px; align-content: start; }
  #bookView .cv { width: 64px; height: 96px; grid-row: span 3; }
  #bookView h2 { font-size: 16px; margin: 0; }
  #bookView .by { font-size: 12px; }
  #bookView .can { grid-column: 1 / -1; font-size: 10px; }
  #bookView .about { grid-column: 1 / -1; font-size: 12px; }
  #bookView a.ol { grid-column: 1 / -1; margin-top: 4px; padding: 8px 6px; font-size: 11px; }
  #bookView button { height: 34px; }
  #bookView .n { min-width: 64px; }
}
`;

const CLOTH = ['#6e2a22', '#2a3c5c', '#3c5a3a', '#7a6a3c', '#4a2a4a', '#8a4a28', '#243a44', '#5a2a2a', '#2e4a4a', '#3a3a52'];
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
/** A plain cloth binding with the title in gilt: what a book looks like with no cover to show (or until it comes). */
export function clothCover(b, W = 240, H = 360) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = CLOTH[hash(b && b.k) % CLOTH.length]; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, W * 0.06, H);
  g.strokeStyle = '#d9bf78'; g.lineWidth = Math.max(1, W / 70); g.strokeRect(W * 0.13, H * 0.05, W * 0.81, H * 0.9);
  if (!b) return c;
  g.fillStyle = '#d9bf78'; g.textAlign = 'center'; g.textBaseline = 'top';
  const words = String(b.t).split(/\s+/), maxW = W * 0.7;
  for (let fs = Math.round(W * 0.13); fs >= Math.round(W * 0.07); fs--) {
    g.font = `italic ${fs}px "Iowan Old Style", Palatino, Georgia, serif`;
    const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    if (lines.length <= 6 || fs === Math.round(W * 0.07)) { lines.slice(0, 6).forEach((l, n) => g.fillText(l, W * 0.535, H * 0.17 + n * fs * 1.18)); break; }
  }
  if (b.a) { g.font = `${Math.round(W * 0.06)}px "Iowan Old Style", Palatino, Georgia, serif`; g.fillText(b.a.length > 26 ? b.a.slice(0, 25) + '…' : b.a, W * 0.535, H * 0.83); }
  return c;
}

let V = null;      // the one screen, made the first time a book is opened
function make(k) {
  const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
  const el = document.createElement('section'); el.id = 'bookView'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'A book');
  el.innerHTML = '<div class="box" tabindex="-1"><div class="top"><div class="kick"></div><button class="x" aria-label="Close the book">CLOSE ✕</button></div>'
    + '<div class="body"><div class="info"><div class="cv"></div><h2></h2><div class="by"></div><div class="can"></div><div class="about"></div>'
    + '<a class="ol" target="_blank" rel="noopener">CHECK IT OUT ON OPEN LIBRARY ↗</a></div><div class="read"></div></div>'
    + '<div class="foot"><button class="p" aria-label="The book before">‹</button><span class="n"></span><button class="nx" aria-label="The next book">›</button><span class="gap"></span><button class="spin" hidden>SPIN THE RACK</button></div></div>';
  document.body.append(el);
  const v = { k, el, on: false, list: [], i: 0, opts: {}, q: sel => el.querySelector(sel) };
  el.addEventListener('click', e => {
    if (e.target.closest('a.ol')) { const it = v.list[v.i]; if (it && v.opts.onLink) v.opts.onLink(it.b); return; }
    if (e.target === el || e.target.closest('.x')) return close();
    if (e.target.closest('.p')) return show(v.i - 1);
    if (e.target.closest('.nx')) return show(v.i + 1);
    if (e.target.closest('.spin')) { const f = v.opts.spin; close(); if (f) f(); }
  });
  // The keys, while it is open: Esc (a pad's B is Esc here, src/input.js PADKEY) or E closes it, ← → leaf. Nothing gets past to the game.
  addEventListener('keydown', e => {
    if (!v.on) return;
    const c = e.code;
    if (c === 'Tab' || ((c === 'Enter' || c === 'Space') && document.activeElement && el.contains(document.activeElement) && document.activeElement !== el)) return;      // (the buttons and the link work from the keyboard)
    e.stopPropagation();
    if (['Escape', 'KeyE', 'KeyF', 'Backspace'].includes(c)) { e.preventDefault(); if (!e.repeat) close(); }      // (F: a pad's X, the button that opened it)
    else if (c === 'ArrowLeft' || c === 'KeyA') { e.preventDefault(); show(v.i - 1); }
    else if (c === 'ArrowRight' || c === 'KeyD') { e.preventDefault(); show(v.i + 1); }
  }, true);
  return v;
}

function show(i) {
  const v = V, n = v.list.length; v.i = ((i % n) + n) % n;
  const it = v.list[v.i], b = it.b, q = v.q, want = v.i;
  q('.kick').textContent = it.why || v.opts.where || 'A book';
  q('h2').textContent = b.t;
  q('.by').textContent = [b.a, b.y || '', b.p ? `${b.p} pages` : ''].filter(Boolean).join(' · ');
  const pv = previewUrl(b), out = !pv && readUrl(b), can = q('.can');
  can.textContent = pv ? 'Free to read, the whole book' : out ? 'Free to read, the whole book, on the Internet Archive' : 'No copy to read here: see it on Open Library';
  can.className = pv || out ? 'can' : 'can no';
  const ol = q('a.ol'); ol.href = bookUrl(b);
  q('.n').textContent = n > 1 ? `${v.i + 1} / ${n}${v.opts.count ? ' ' + v.opts.count : ''}` : '';
  q('.p').hidden = q('.nx').hidden = n < 2;
  q('.spin').hidden = !v.opts.spin;
  // the cover: its cloth at once, the picture over it when it comes
  const cv = q('.cv'); cv.textContent = ''; cv.append(clothCover(b));
  const img = coverUrl(b, 'L') ? new Image() : null;
  if (img) { img.alt = ''; img.decoding = 'async'; img.referrerPolicy = 'no-referrer'; img.onload = () => { if (v.on && v.i === want && img.naturalWidth > 8) cv.append(img); }; img.src = coverUrl(b, 'L'); }
  // what it is about
  const about = q('.about'); about.hidden = true; about.textContent = '';
  loadNotes().then(m => { if (!v.on || v.i !== want) return; const t = m.get(b.k); if (t) { about.textContent = t; about.hidden = false; } });
  // the book itself, or its cover large and the way to it
  const read = q('.read'); read.textContent = '';
  if (pv) {
    const w = document.createElement('div'); w.className = 'wait'; w.textContent = 'OPENING THE BOOK…'; read.append(w);
    const f = document.createElement('iframe'); f.title = `${b.t}: read on the Internet Archive`; f.allow = 'fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'no-referrer-when-downgrade';
    f.onload = () => w.remove(); f.src = pv; read.append(f);
  } else {
    const box = document.createElement('div'); box.className = 'none';
    const pic = clothCover(b, 300, 450); box.append(pic);
    if (coverUrl(b, 'L')) { const big = new Image(); big.alt = ''; big.referrerPolicy = 'no-referrer'; big.onload = () => { if (v.on && v.i === want && big.naturalWidth > 8) pic.replaceWith(big); }; big.src = coverUrl(b, 'L'); }
    const p = document.createElement('div');
    if (out) {      // (the desktop builds: the public-domain copy opens in the player's browser, not in the game)
      const a = document.createElement('a'); a.href = out; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'READ IT ON THE INTERNET ARCHIVE ↗';
      p.append('The whole book is free to read on the Internet Archive. ', a);
    } else p.textContent = 'There is no copy of this one to read here. Open Library has where to find it: a library near you, or a shop.';
    box.append(p);
    read.append(box);
  }
}

/** Open a book. list: [{ b, why }] (b as books.js gives it), i: which of them. opts: { where (the line at the top), count
 *  ("on this shelf"), spin (a rack: a button that closes the book and spins it), onLink(b) (the Open Library link was followed) }. */
export function openBook(k, list, i = 0, opts = {}) {
  if (!list || !list.length) return;
  if (!V) V = make(k);
  const v = V; v.k = k; v.list = list; v.opts = opts;
  if (!v.on) {
    v.on = true; v.el.hidden = false; v.was = k.G.state; k.G.state = 'paused';
    // If something else takes the game back (a menu, a resume), the book closes too.
    const watch = () => { if (!v.on) return; if (k.G.state !== 'paused') { close(true); return; } requestAnimationFrame(watch); };
    requestAnimationFrame(watch);
  }
  show(i);
  v.q('.box').focus({ preventScroll: true });
  if (k.synth) k.synth.noise(0.12, { vol: 0.02, lp: 2400 });      // (a page turned)
}
/** Is a book open? */
export const bookOpen = () => !!(V && V.on);
/** Close the open book (quiet: the game has already been taken back by something else). */
export function close(quiet) {
  const v = V; if (!v || !v.on) return;
  v.on = false; v.el.hidden = true;
  const f = v.q('.read iframe'); if (f) f.src = 'about:blank';      // (the reader stops)
  v.q('.read').textContent = '';
  if (!quiet && v.k.G.state === 'paused') v.k.resume();
  const cv = document.getElementById('view'); if (cv) cv.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- a book clicked on, in the building
// A click with a mouse (pressed and let go where it was: a drag turns the camera, src/input.js) on a book in the 3D view opens
// it. Whatever has books to click says which of its objects they are in and what a hit on one opens (fn(hit) gives back the
// opening, or null for no book there). On glass a tap is driving: there the book's button (near(), E) opens it.
const picks = [];
let listening = false;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const seen = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
export function pickable(k, obj, fn) {
  picks.push({ obj, fn });
  if (listening) return; listening = true;
  const cv = document.getElementById('view'); if (!cv) return;
  let down = null;
  cv.addEventListener('pointerdown', e => { down = e.button === 0 && (e.pointerType === 'mouse' || e.pointerType === 'pen') ? { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId } : null; }, { passive: true });
  cv.addEventListener('pointerup', e => {
    const d = down; down = null;
    if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 600) return;
    const G = k.G, cam = G.camera; if (!cam || G.state !== 'play' || bookOpen()) return;
    const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ndc, cam); ray.far = 9;
    const live = picks.filter(p => seen(p.obj));
    for (const h of ray.intersectObjects(live.map(p => p.obj), true)) {
      const p = live.find(q => { for (let o = h.object; o; o = o.parent) if (o === q.obj) return true; return false; });
      const go = p && p.fn(h);
      if (go) { go(); return; }
    }
  }, { passive: true });
}
