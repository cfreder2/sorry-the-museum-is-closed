// What the player is drawn to, and the reading list it makes (the owner, 2026-12-07: "When you view art does it make realtime
// recommendations about books you may want to check out if the painting inspires you? ... so we need to update the books.").
//
// Kept for each work: how long it has been looked at (seconds, across every look), how many times, and whether the green lamp
// has scanned it. Read as they are: the works woken this game (src/paintlife.js), and the works in the notebook (G.seen). From
// those, an interest in each maker and each period or place (books.js makerOf, topicOf), and a short reading list: the books on
// what the player has lingered with most, ranked, each with the reason ("You lingered at Monet’s Stacks of Wheat"). It is
// worked out again as each look ends (src/reading.js), and kept under after-hours.reading; a new game forgets it.
//
// Shown in the notebook (its Reading page), on the reading room's display (the list's books stand at the front), and on the
// label (its Further reading line picks the books for the work given what the player has liked: pickFor).
//
// For tests: G.taste = { works, list, interest(), score(id), rank(), forget() }.

import { makerOf, makerBooks, topicOf, topicBooks, nameKey, surname, booksReady, TOPICS } from './books.js';
import { features } from './features.js';

const KEY = 'after-hours.reading';
const LIST = 8;                 // books on the list
const WORKS = 160;              // works remembered, at most (the least liked go first)
const LEAST = 12;               // a book's score below this (a glance: a look of under about six seconds) does not put it on the list

// st.w: id -> [seconds, looks, scans, maker, title, topic]; st.o: book keys opened; st.list: [[k, t, a, y, c, why]]
let st = null;
function load() {
  if (st) return st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
  if (!st || typeof st !== 'object' || !st.w || typeof st.w !== 'object' || Array.isArray(st.w)) st = { w: {}, o: [], list: [] };      // (a record of another shape is started again)
  if (!Array.isArray(st.o)) st.o = []; if (!Array.isArray(st.list)) st.list = [];
  return st;
}
function save() {
  const ids = Object.keys(st.w);
  if (ids.length > WORKS) ids.sort((a, b) => workScore(a) - workScore(b)).slice(0, ids.length - WORKS).forEach(id => delete st.w[id]);
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* full or blocked: kept for this visit */ }
}
let version = 0;                // bumped whenever the list changes (the reading room restocks on it)

// ---------------------------------------------------------------- what a look adds
const rec = w => { const s = load(), id = String(w.id); let r = s.w[id]; if (!r) r = s.w[id] = [0, 0, 0, w.a || '', String(w.t || '').slice(0, 80), (topicOf(w) || {}).id || '']; return r; };
/** A look has begun at this work. */
export function lookBegin(w) { if (w && w.id != null) rec(w)[1]++; }
/** Seconds of a look (called each frame of it: no saving here). */
export function lookTick(w, dt) { if (w && w.id != null && dt > 0 && dt < 1) { const r = rec(w); r[0] = Math.min(3600, r[0] + dt); } }
/** The green lamp has scanned it. */
export function scanned(w) { if (w && w.id != null) rec(w)[2]++; }
/** A book was opened (its Open Library link): the label then offers another first. */
export function opened(k) { const s = load(); if (k && !s.o.includes(k)) { s.o.push(k); if (s.o.length > 60) s.o.shift(); save(); } }

// ---------------------------------------------------------------- how much each work is liked
function woken() {
  const pl = features.find(f => f.id === 'paintlife'); let order = [];
  try { order = (pl && pl.wokenOrder) || []; } catch { order = []; }
  const m = new Map(); for (const L of order) if (L && L.art && L.art.work) m.set(String(L.art.work.id), L.art.work);
  return m;
}
let G = null;                   // (the game, for the notebook: G.seen)
const inNotebook = id => !!(G && G.seen && G.seen.some(s => String(s.id) === id));
function workScore(id, wake) {
  const r = st.w[id] || [0, 0, 0];
  return 4 * Math.sqrt(Math.min(r[0], 180)) + 2 * Math.min(Math.max(0, r[1] - 1), 4) + 10 * Math.min(r[2], 2) + (wake && wake.has(id) ? 25 : 0) + (inNotebook(id) ? 2 : 0);
}
// What a work's strongest pull was, for the reason a book is on the list.
const verb = (id, wake) => { const r = st.w[id] || [0, 0, 0]; return wake.has(id) ? 'You woke' : r[2] ? 'You scanned' : r[0] >= 8 ? 'You lingered at' : 'You looked at'; };
const shortTitle = t => { let s = String(t || '').replace(/\s*\(.*$|,\s+from\b.*$/, '').trim() || String(t || ''); if (s.length > 38) s = s.slice(0, 37).replace(/\s+\S*$/, '') + '…'; return s; };      // ("Hour of the Boar (I no koku), from the series ...": Hour of the Boar)

// What a maker is called in a sentence: the surname, with a Dutch "van" kept ("Van Gogh’s", "Van der Weyden’s").
const calledBy = m => { const s = surname(m), w = m.split(/\s+/), i = w.lastIndexOf(s); let j = i; while (j > 0 && /^(van|der|den|de)$/i.test(w[j - 1])) j--; return i > 0 && j < i && /^van$/i.test(w[j]) ? ['Van', ...w.slice(j + 1, i), s].join(' ') : s; };
/** Interest in each maker and each topic: Map key -> { score, name, top (work id), n (works) }. */
export function interest() {
  load();
  const wake = woken();
  for (const [id, w] of wake) if (!st.w[id]) st.w[id] = [0, 0, 0, w.a || '', String(w.t || '').slice(0, 80), (topicOf(w) || {}).id || ''];      // (a work woken without a look of its own being counted)
  const makers = new Map(), topics = new Map();
  const add = (m, key, name, id, s) => { const e = m.get(key) || { score: 0, name, top: id, best: -1, n: 0 }; e.score += s; e.n++; if (s > e.best) { e.best = s; e.top = id; } m.set(key, e); };
  for (const id of Object.keys(st.w)) {
    const r = st.w[id], s = workScore(id, wake); if (s <= 0) continue;
    const m = makerOf(r[3]); if (m) add(makers, nameKey(m), m, id, s);
    if (r[5]) add(topics, r[5], (TOPICS.find(t => t.id === r[5]) || {}).name || '', id, s);
  }
  return { makers, topics, wake };
}

/** Work the reading list out again from what has been liked. Returns the books new to the top of it (for a line said). */
export function rank() {
  load();
  if (!booksReady()) { save(); return []; }      // (the books not in yet: the list is left as it was, not emptied)
  const { makers, topics, wake } = interest(), cands = [];
  const why = (e, maker) => {
    const r = st.w[e.top] || [], t = shortTitle(r[4]), who = maker && /\s/.test(maker) ? `${calledBy(maker)}’s ` : '';      // (a person's name: "Monet’s"; a people's, as "Dogon", is left out)
    return `${verb(e.top, wake)} ${who}${t}${e.n > 1 ? ` and ${e.n - 1} more` : ''}`;
  };
  for (const [key, e] of makers) makerBooks({ a: e.name }).slice(0, 2).forEach((b, i) => cands.push({ b, s: e.score * [1, 0.45][i], src: 'a:' + key, why: () => why(e, e.name) }));      // (two at most on one maker, one on a period or place: a spread)
  for (const [id, e] of topics) topicBooks(id).slice(0, 1).forEach(b => cands.push({ b, s: e.score * 0.5, src: 't:' + id, why: () => why(e, null) }));
  cands.sort((a, b) => b.s - a.s);
  const out = [], seen = new Set();
  const src = new Map();
  for (const c of cands) { if (c.s < LEAST || seen.has(c.b.k)) continue; seen.add(c.b.k); src.set(c.b.k, c.src); out.push([c.b.k, c.b.t, c.b.a, c.b.y, c.b.c, c.why()]); if (out.length >= LIST) break; }
  const before = new Set(st.list.map(e => e[0])), fresh = out.slice(0, 3).filter(e => !before.has(e[0]));
  if (JSON.stringify(out) !== JSON.stringify(st.list)) { st.list = out; version++; }
  save();
  return fresh.map(e => ({ k: e[0], t: e[1], a: e[2], y: e[3], c: e[4], why: e[5], src: src.get(e[0]) }));
}
/** The keys a work's books come under in the list ('a:' maker, 't:' topic), to tell a book about it from one about another. */
export function sourcesOf(w) { const m = makerOf(w && w.a), t = w && topicOf(w); return [m ? 'a:' + nameKey(m) : '', t ? 't:' + t.id : ''].filter(Boolean); }
/** Is this book on the reading list? */
export const listed = k => load().list.some(e => e[0] === k);
/** The reading list: [{ k, t, a, y, c, why }], best first. */
export function readingList() { return load().list.map(e => ({ k: e[0], t: e[1], a: e[2], y: e[3], c: e[4], why: e[5] })); }
export const listVersion = () => version;

/** Up to n books for the label of work w, given what the player has liked: its maker's first book, then their next or a book on
 *  the period or place, whichever the player has been drawn to more; a book already opened gives way to one not yet seen. */
export function pickFor(w, n = 2) {
  const { makers, topics } = interest();
  let top = 1; for (const m of [makers, topics]) for (const [, e] of m) top = Math.max(top, e.score);
  const mk = makerOf(w.a), t = topicOf(w), mI = mk ? ((makers.get(nameKey(mk)) || {}).score || 0) / top : 0, tI = t ? ((topics.get(t.id) || {}).score || 0) / top : 0;
  const onList = new Set(load().list.map(e => e[0])), open = new Set(st.o), c = [];
  makerBooks(w).forEach((b, i) => c.push({ b, s: 3 - 0.8 * i + 1.5 * mI }));      // (the maker's first book always leads)
  if (t) topicBooks(t.id).forEach((b, i) => c.push({ b, s: 1.2 - 0.4 * i + 1.2 * tI }));      // (the period's may take the second place, for one who keeps coming back to it)
  for (const x of c) x.s += (onList.has(x.b.k) ? 0.3 : 0) - (open.has(x.b.k) ? 1.5 : 0);
  c.sort((a, b) => b.s - a.s);
  const out = [], seen = new Set();
  for (const x of c) { if (seen.has(x.b.k)) continue; seen.add(x.b.k); out.push(x.b); if (out.length >= n) break; }
  return out;
}

/** A new game: nothing liked yet. */
export function forget() { st = { w: {}, o: [], list: [] }; version++; try { localStorage.removeItem(KEY); } catch { /* fine */ } }
export function bindTaste(g) {
  G = g;
  if (g) g.taste = { get works() { return load().w; }, get list() { return readingList(); }, interest, rank, forget, score: id => (load(), workScore(String(id), woken())) };
}
