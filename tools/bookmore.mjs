#!/usr/bin/env node
// What more Open Library knows about the books in data/books.json: whether the Internet Archive has a copy to read (and
// which, so the game can show its preview in the book it opens), how many pages it has (how thick its spine is on a
// shop shelf), and what it is about (a few lines, for the open book). Run at build time, by hand, like tools/books.mjs
// (which calls it before it writes); the game itself asks Open Library for nothing but covers and the preview, and only
// when a book is opened or in front of you.
//
//   node tools/bookmore.mjs           adds to data/books.json and writes data/booknotes.json (answers kept in tools/.cache/)
//   node tools/bookmore.mjs --fresh   asks everything again
//
// data/books.json: each book's row [title, author, first published, cover id] gets three more: [.., ia, access, pages]:
//   ia      the Internet Archive identifier of a copy that can be read (public, or lent: its preview), or ''
//   access  'public' (read it all), 'borrowable' (a preview, borrow the rest), or '' (no copy to read: a link only)
//   pages   the median page count of its editions, or 0
// data/booknotes.json: work key -> a few sentences on what the book is, from its Open Library page (only where it has some).

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const UA = 'SorryTheMuseumIsClosed-books/1.0 (Snabbles Games; dev@snabblesgames.com; build-time reading list)';
const FRESH = process.argv.includes('--fresh');
const CACHE = fileURLToPath(new URL('./.cache/books/', import.meta.url));
const OUT = fileURLToPath(new URL('../data/books.json', import.meta.url));
const NOTES = fileURLToPath(new URL('../data/booknotes.json', import.meta.url));
mkdirSync(CACHE, { recursive: true });

let last = 0, asked = 0, cached = 0;
async function get(url) {
  const file = CACHE + createHash('sha1').update(url).digest('hex').slice(0, 20) + '.json';
  if (!FRESH && existsSync(file)) { cached++; return JSON.parse(readFileSync(file, 'utf8')); }
  for (let tries = 0; ; tries++) {
    const wait = last + 1100 - Date.now(); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    last = Date.now(); asked++;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(40000) });
      if (res.status === 429 || res.status >= 500) throw new Error('HTTP ' + res.status);
      if (!res.ok) { writeFileSync(file, 'null'); return null; }
      const json = await res.json();
      writeFileSync(file, JSON.stringify(json));
      return json;
    } catch (e) {
      if (tries >= 2) { console.log(`  gave up on ${url}: ${e.message}`); return null; }
      await new Promise(r => setTimeout(r, 5000 * (tries + 1)));
    }
  }
}

// A work's description, as a few plain sentences: no markdown links, no "Source:" lines or rules, not too long.
export function plain(d) {
  let s = typeof d === 'string' ? d : d && d.value ? d.value : '';
  s = s.replace(/\r/g, '').split(/\n-{3,}|\n\*{3,}|\n_{3,}/)[0]                                  // (what follows a rule is a list of sources or contents)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\[\d*\]/g, '$1').replace(/^\s*\[\d+\]:.*$/gm, '')
    .replace(/\(\s*(?:source|from)[^)]*\)/gi, '').replace(/^\s*(?:source|from)\s*:.*$/gim, '')
    .replace(/<[^>]+>/g, '').replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1').replace(/\s+/g, ' ').trim();
  s = s.replace(/\s*[-—–]*\s*(?:book ?jacket|jacket|(?:the )?publisher(?:'s)?(?: description)?)\.?\s*$/i, '').replace(/(["”])\s*[-—–]{1,2}\s*[^"”]{1,30}$/, '$1')
    .replace(/^["“](.*)["”]\s*[.,]?$/, '$1').replace(/^["“]([^"”]*)$/, '$1').trim();      // (and who said it: "--Dust jacket", "- Front flap")      // (a publisher's blurb, in quotation marks)
  if (s.length < 60 || /^(contents|table of contents|v\. ?\d)\b/i.test(s)) return '';
  if (s.length > 460) { const cut = s.slice(0, 460), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('." '), cut.lastIndexOf('? ')); s = end > 180 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…'; }
  return s;
}

// Which of a work's copies on the Internet Archive to show. Its identifiers are mostly made from the title ("floatingworld0000mich")
// or are a library's own numbers ("cu31924015712304", "bwb_P9-BJB-057", "isbn_..."); now and then the index has another book's
// scan filed under the work ("peachtwigborer449summ" for Art of the Etruscans). So: the lent copy for a lent book, unless
// another copy's name matches the title and its does not; and a copy named like some other book is not shown at all.
const flat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const common = (a, b) => { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length && b.includes(a.slice(i, j)); j++) best = j - i; return best; };
const LIBRARY = /^(cu\d|bwb_|isbn_|gri_|trent_|ert\d|b\d{7}|[a-z]+_\d{6,})/i;
function copyOf(d, title, acc) {
  const ids = [...new Set([acc === 'borrowable' ? d.lending_identifier_s : null, ...(d.ia || []), d.lending_identifier_s].filter(Boolean))], t = flat(title);
  const named = id => common(flat(id.replace(/\d{4,}.*$/, '')), t) >= Math.min(6, t.length);
  const first = ids[0]; if (!first) return '';
  if (named(first) || LIBRARY.test(first)) return first;
  return ids.find(named) || '';
}

/** Adds [ia, access, pages] to every row of out.books and returns the notes (work key -> description). */
export async function enrich(out) {
  const keys = Object.keys(out.books), info = new Map(), notes = {};
  // The search index, forty works at a time, for what can be read and how long it is.
  for (let i = 0; i < keys.length; i += 40) {
    const part = keys.slice(i, i + 40), q = 'key:(' + part.map(k => `"/works/${k}"`).join(' OR ') + ')';
    const res = await get(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&fields=key,ia,ebook_access,public_scan_b,lending_identifier_s,number_of_pages_median&limit=50`);
    for (const d of (res && res.docs) || []) info.set(d.key.slice(7), d);
  }
  let reads = 0, previews = 0;
  for (const k of keys) {
    const d = info.get(k) || {}, acc = d.ebook_access;
    const ia = acc === 'public' || acc === 'borrowable' ? copyOf(d, out.books[k][0], acc) : '';
    const access = ia ? acc : '';
    if (access === 'public') reads++; else if (access) previews++;
    const row = out.books[k]; row.length = 4; row.push(ia, access, Math.round(d.number_of_pages_median || 0));
  }
  // Each work's own page, for its description.
  let n = 0;
  for (const k of keys) {
    const w = await get(`https://openlibrary.org/works/${k}.json`);
    const s = plain(w && w.description); if (s) notes[k] = s;
    if (++n % 100 === 0) console.log(`  ${n} of ${keys.length} works read, ${Object.keys(notes).length} with a description`);
  }
  console.log(`more: ${keys.length} books; ${reads} to read whole, ${previews} with a preview, ${keys.length - reads - previews} a link only; ${Object.keys(notes).length} described; ${asked} requests made, ${cached} answered from the cache`);
  return notes;
}

export function writeNotes(notes) { writeFileSync(NOTES, JSON.stringify({ about: 'What each book in data/books.json is about, from its Open Library page. Written by tools/bookmore.mjs.', notes })); }

// Run on its own: the books already chosen, told more about.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = JSON.parse(readFileSync(OUT, 'utf8'));
  const notes = await enrich(out);
  out.about = 'Books about the works on view, from Open Library (openlibrary.org). Written by tools/books.mjs and tools/bookmore.mjs. books: work key -> [title, author, first published, cover id, Internet Archive identifier to read or preview, access (public | borrowable | ""), pages].';
  writeFileSync(OUT, JSON.stringify(out));
  writeNotes(notes);
}
