// Books asked of Open Library while playing, for a maker data/books.json has no book on (src/books.js).
//
// The museum changes what is on view, and the hang tonight may have a maker the saved list (tools/books.mjs) never looked up.
// When a look at their work has lasted a few seconds (src/reading.js says when), Open Library's search is asked for books on
// them, by their name alone: nothing about the player goes with it (no cookies, no referrer). The answer is filtered by the
// same rules as the saved list (books.js bestBooks), and kept in localStorage under after-hours.olcache, so a name is asked
// for once: a maker with books, for two months; one with none, for a week. Asked politely: one question at a time, a pause
// of GAP seconds between, no more than MAX in a visit, and never while the browser says it is offline. A question that fails
// (offline, blocked, slow) is let go without a word, and may be asked again on a later look.

import { addFound, bestBooks, surname, OL_FIELDS, APP } from './books.js';

const KEY = 'after-hours.olcache';
const GAP = 20;                 // seconds between two questions, at least
const MAX = 10;                 // questions in a visit, at most
const KEEP = 60 * 864e5, KEEP_NONE = 7 * 864e5, ENTRIES = 120;
const TIMEOUT = 9000;

let cache = null, busy = false, last = -1e9, asked = 0;
const stats = { asked: 0, failed: 0, kept: 0, skipped: 0, log: [] };      // (for tests: G.booksLive)
function load() {
  if (cache) return cache;
  try { const c = JSON.parse(localStorage.getItem(KEY) || '{}'); cache = c && typeof c === 'object' && !Array.isArray(c) ? c : {}; } catch { cache = {}; }
  const now = Date.now();
  for (const [k, e] of Object.entries(cache)) {
    if (!Array.isArray(e) || !Array.isArray(e[1]) || now - e[0] > (e[1].length ? KEEP : KEEP_NONE)) { delete cache[k]; continue; }
    addFound(k, e[1].map(([kk, t, a, y, c]) => ({ k: kk, t, a, y, c })));
  }
  return cache;
}
function save() {
  const ks = Object.keys(cache);
  if (ks.length > ENTRIES) ks.sort((a, b) => cache[a][0] - cache[b][0]).slice(0, ks.length - ENTRIES).forEach(k => delete cache[k]);      // (the oldest go)
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* full or blocked: kept for this visit only */ }
}

/** Has this maker or topic been asked about (and answered) already? Loads what was kept, the first time. */
export function known(key) { return !!load()[key]; }

/**
 * Ask Open Library for books on want ({ key, name, topic? } from books.js wanting) if the rules allow it now.
 * Resolves to the books found ([] for none), or null when it was not asked (too soon, too many, offline, failed).
 */
export async function ask(want) {
  load();
  if (!want || cache[want.key] || APP) return null;      // (the desktop builds ask Open Library nothing while playing: docs/OPEN-LIBRARY.md)
  const now = performance.now() / 1000;
  if (busy || now - last < GAP || asked >= MAX || (typeof navigator !== 'undefined' && navigator.onLine === false)) { stats.skipped++; return null; }
  busy = true; last = now; asked++; stats.asked++;
  const T = want.topic, q = T ? T.q : `"${want.name}"`;      // (a maker by name, wherever it stands: author, title or subject; the filter wants it in the title or subjects)
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&fields=${OL_FIELDS}&limit=40`;
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, timer = ctl && setTimeout(() => ctl.abort(), TIMEOUT);
  stats.log.push({ q, at: Math.round(now) });
  try {
    const res = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'default', signal: ctl ? ctl.signal : undefined });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const docs = ((await res.json()) || {}).docs || [];
    const books = T ? bestTopic(docs, T) : bestBooks(docs, 2, want.name, surname(want.name));
    cache[want.key] = [Date.now(), books.map(b => [b.k, b.t, b.a, b.y, b.c])]; save();
    addFound(want.key, books); stats.kept += books.length;
    return books;
  } catch { stats.failed++; return null; } finally { busy = false; if (timer) clearTimeout(timer); }
}
// A topic's books: as the saved list's (its title rule), the most reprinted first.
function bestTopic(docs, T) {
  return bestBooks(docs, 2, null, '', T.title);
}
export { stats };
