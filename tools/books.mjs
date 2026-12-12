#!/usr/bin/env node
// Finds real books about the works the game hangs, on Open Library, and writes data/books.json.
// Run by hand, now and then; the game only reads the file it writes (and fetches covers live).
//
//   node tools/books.mjs            asks what it has not asked before (answers are kept in tools/.cache/)
//   node tools/books.mjs --fresh    asks everything again
//
// Who to look for comes from the game's own hang: tonight's collection is asked of the museum exactly as the game asks
// for it (collection.js fetchLive, kept for the day in tools/.cache/), sorted into the rooms as the game does it (curate +
// hang), and every maker with a work up gets a book or more of their own (the most hung, more). A maker is looked up by the
// name makerOf gives ("Follower of Peter Paul Rubens" is Rubens; "French School" is nobody, and left to the topics). Every
// work also belongs to a period or a place (TOPICS in src/books.js), and each of those gets a few general books.
//
// Open Library is asked politely: a User-Agent naming the game, one request at a time, a pause between,
// and nothing asked twice. A book is kept only if it has a cover, an English edition, a title that is
// not a blank notebook or a colouring book, an art subject, and (for a maker) their name in its title
// or subjects; fiction is left out.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { curate, fetchLive } from '../src/collection.js';
import { buildPlan, hang } from '../src/plan.js';
import { TOPICS, surname, nameKey, makerOf, keepBook as keep, bookScore as score, bookRow, titleKey, OL_FIELDS } from '../src/books.js';
import { enrich, writeNotes } from './bookmore.mjs';      // (what can be read, how long, what it is about: for the open book and the shop's spines)

const UA = 'SorryTheMuseumIsClosed-books/1.0 (Snabbles Games; dev@snabblesgames.com; build-time reading list)';
const FRESH = process.argv.includes('--fresh');
const CACHE = fileURLToPath(new URL('./.cache/books/', import.meta.url));
const OUT = fileURLToPath(new URL('../data/books.json', import.meta.url));
const CAP = 900;                    // books in all, at most
mkdirSync(CACHE, { recursive: true });

let last = 0, asked = 0, cached = 0;
async function get(url, headers = {}) {
  const file = CACHE + createHash('sha1').update(url).digest('hex').slice(0, 20) + '.json';
  if (!FRESH && existsSync(file)) { cached++; return JSON.parse(readFileSync(file, 'utf8')); }
  for (let tries = 0; ; tries++) {
    const wait = last + 1200 - Date.now(); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    last = Date.now(); asked++;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(40000) });
      if (res.status === 429 || res.status >= 500) throw new Error('HTTP ' + res.status);
      if (!res.ok) { console.log(`  ${res.status} ${url}`); return null; }
      const json = await res.json();
      writeFileSync(file, JSON.stringify(json));
      return json;
    } catch (e) {
      if (tries >= 2) { console.log(`  gave up on ${url}: ${e.message}`); return null; }
      await new Promise(r => setTimeout(r, 5000 * (tries + 1)));
    }
  }
}

// ---------------------------------------------------------------- who the game hangs
const HANG = CACHE + 'hang-' + new Date().toISOString().slice(0, 10) + '.json';
let raw;
if (!FRESH && existsSync(HANG)) raw = JSON.parse(readFileSync(HANG, 'utf8'));
else { raw = await fetchLive(AbortSignal.timeout(120000)); writeFileSync(HANG, JSON.stringify(raw)); }
const placed = hang(buildPlan(), curate(raw));
const weight = new Map(), styles = new Map();
for (const p of placed) {
  const w = p.work, m = w.ar ? makerOf(w.a) : '';
  if (m) { const e = weight.get(m) || { n: 0, b: 0 }; e.n++; e.b += w.b ? 1 : 0; weight.set(m, e); }
}
const makers = [...weight].sort((x, y) => (y[1].n + 2 * y[1].b) - (x[1].n + 2 * x[1].b));
for (const p of placed) { const t = TOPICS.find(t => t.match.test(`${p.work.s || ''}|${p.work.a || ''}|${p.work.k || ''}|${p.work.g || ''}`)); if (t) styles.set(t.id, (styles.get(t.id) || 0) + 1); }
const before = (() => { try { const d = JSON.parse(readFileSync(OUT, 'utf8')), keys = new Set(Object.keys(d.artists).map(nameKey)); return { books: Object.keys(d.books).length, artists: Object.keys(d.artists).length, topics: Object.keys(d.topics).length, hungCovered: makers.filter(([m]) => keys.has(nameKey(m))).length, made: d.made }; } catch { return null; } })();
console.log(`${placed.length} works hung (of ${raw.works.length} asked for); ${makers.length} makers to look up; works per topic: ${[...styles].map(([k, n]) => k + ' ' + n).join(', ')}`);

// ---------------------------------------------------------------- asking Open Library
const search = (q, { limit = 30, sort = '' } = {}) => get(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&fields=${OL_FIELDS}&limit=${limit}${sort ? '&sort=' + sort : ''}`);

const books = {}, artists = {}, topics = {};
const count = () => Object.keys(books).length;
function take(docs, n, maker, must) {
  const out = [], titles = new Set();
  for (const d of docs) {
    const tk = titleKey(d.title);
    if (titles.has(tk)) continue;
    const k = d.key.slice('/works/'.length);
    if (!books[k] && count() >= CAP) break;
    titles.add(tk); out.push(k);
    books[k] = books[k] || bookRow(d, maker);
    if (out.length >= n) break;
  }
  return out;
}

for (const t of TOPICS) {
  let good = (((await search(t.q, { limit: 100, sort: 'editions' })) || {}).docs || []).filter(d => keep(d, { title: t.title }));
  if (good.length < 3 && t.q2) good = good.concat((((await search(t.q2, { limit: 100, sort: 'editions' })) || {}).docs || []).filter(d => keep(d, { title: t.title }) && !good.some(g => g.key === d.key)));
  const ks = take(good, 4, null, null);
  if (ks.length) topics[t.id] = ks;
  console.log(`  ${t.name}: ${ks.length}`);
}
for (const [i, [maker, e]] of makers.entries()) {
  if (count() >= CAP) break;
  const must = surname(maker), want = Math.min(3, e.n + e.b);      // one book for a maker with one work up, up to three for the most hung
  const plain = maker.replace(/\s*\(.*?\)\s*/g, ' ').trim();          // "Man Ray (Emmanuel Radnitzky)" is asked for as Man Ray
  let docs = ((await search(`person:"${plain}"`)) || {}).docs || [];
  let good = docs.filter(d => keep(d, { must, name: plain }));
  if (good.length < want) {
    docs = ((await search(plain)) || {}).docs || [];
    good = good.concat(docs.filter(d => keep(d, { must, name: plain }) && !good.some(g => g.key === d.key)));
  }
  // The museum's full names ("Eugène Louis Boudin") are not what books use: then the first name and the surname alone.
  const short = plain.split(/\s+/).length > 2 ? `${plain.split(/\s+/)[0]} ${must}` : '';
  if (!good.length && short && nameKey(short) !== nameKey(plain)) {
    docs = ((await search(`person:"${short}"`)) || {}).docs || [];
    good = docs.filter(d => keep(d, { must, name: short }));
  }
  // books with the maker's name in the title first (a book called "Correspondence" says little on a card)
  const named = d => nameKey(d.title).includes(nameKey(must));
  good.sort((a, b) => (named(b) - named(a)) || (score(b, must) - score(a, must)));
  const ks = take(good, want, maker, must);
  if (ks.length) artists[maker] = ks;
  if (i % 50 === 49) console.log(`  ${i + 1} makers looked up, ${count()} books so far`);
}

const out = {
  about: 'Books about the works on view, from Open Library (openlibrary.org). Written by tools/books.mjs and tools/bookmore.mjs. books: work key -> [title, author, first published, cover id, Internet Archive identifier to read or preview, access (public | borrowable | ""), pages].',
  made: new Date().toISOString().slice(0, 10),
  books, artists, topics,
};
const notes = await enrich(out);
writeFileSync(OUT, JSON.stringify(out));
writeNotes(notes);
const none = makers.filter(([m]) => !artists[m]).map(([m]) => m);
if (before) console.log(`before (${before.made}): ${before.books} books, ${before.artists} makers (${before.hungCovered} of the ${makers.length} hung now), ${before.topics} topics`);
console.log(`after: ${count()} books, ${Object.keys(artists).length} makers (of the ${makers.length} hung now), ${Object.keys(topics).length} topics; ${Math.round(JSON.stringify(out).length / 1024)} KB; ${asked} requests made, ${cached} answered from the cache`);
console.log(`  no book found for ${none.length}: ${none.slice(0, 30).join('; ')}${none.length > 30 ? '…' : ''}`);
