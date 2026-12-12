#!/usr/bin/env node
// Saves the copy of the collection the game falls back to when the Art
// Institute's API cannot be reached. Run from anywhere:
//
//   node tools/fetch_collection.mjs            the list of works
//   node tools/fetch_collection.mjs --images   and an offline copy of every image (about 35 MB,
//                                              kept out of git; for a kiosk, or a network that
//                                              cannot reach artic.edu)
//   node tools/fetch_collection.mjs --stores   only the works from the stores (src/reserve.js) asked for again;
//                                              what the saved copy has on view is kept as it is
//
// It asks the API the same questions the game asks at start-up, keeps only the
// works the rooms can hold, and writes data/collection.json. The paintings from the stores
// are among them: the museum has them but does not show them; each is hung where a room
// would otherwise have no painting (src/reserve.js says which, and why).

import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fetchLive, fetchStores, trim, curate, remoteUrl, AGENT, CASE, PUBLIC_ANYWAY } from '../src/collection.js';
import { RESERVE_IDS } from '../src/reserve.js';
import { buildPlan, hang } from '../src/plan.js';

// The saved copy holds public-domain works only (and the exceptions in src/collection.js, PUBLIC_ANYWAY). Works in copyright are shown live from the museum or not at all.
const out = fileURLToPath(new URL('../data/collection.json', import.meta.url));
let raw;
if (process.argv.includes('--stores')) {
  const saved = JSON.parse(readFileSync(out, 'utf8')), keep = saved.works.filter(w => w.g), have = new Set(keep.map(w => w.id));
  const stores = (await fetchStores()).filter(w => !have.has(w.id) && (w.k === 'Painting' || CASE.includes(w.k)) && !w.c).sort((a, b) => RESERVE_IDS.indexOf(a.id) - RESERVE_IDS.indexOf(b.id));      // (in a steady order: the API's changes)
  raw = { fetched: saved.fetched, works: [...keep, ...stores] };
} else raw = trim(await fetchLive(undefined, { inCopyright: false }));
writeFileSync(out, JSON.stringify(raw));

const c = curate(raw);
const placed = hang(buildPlan(), c);
const count = k => placed.filter(p => p.kind === k).length;
console.log(`${raw.works.length} works saved; ${count('painting')} hung, ${count('object')} in cases, ${count('miniature')} miniature rooms`);
const rows = Object.entries(c.rooms).map(([id, r]) => `${id.replace(/^G/, '')}:${placed.filter(p => p.room === id && p.kind !== 'object').length}/${r.wall.length}+${placed.filter(p => p.room === id && p.kind === 'object').length}`);
console.log('  room: hung/offered + cases   ' + rows.join('  '));
console.log(`  raised to clear a ramp: ${placed.filter(p => p.high).length}`);
const kept = placed.filter(p => p.store), wanted = Object.values(c.rooms).reduce((n, r) => n + (r.store ? r.store.length : 0) + (r.cases ? r.cases.length : 0), 0);
console.log(`  from the stores: ${kept.length} shown of ${wanted} found (${RESERVE_IDS.length} asked for), in ${new Set(kept.map(p => p.room)).size} rooms; ${kept.filter(p => p.kind === 'object').length} of them in cases`);
for (const [id, r] of Object.entries(c.rooms)) for (const w of [...(r.store || []), ...(r.cases || [])]) if (!kept.some(p => p.work.id === w.id)) console.log(`    no ${w.k === 'Painting' ? 'wall' : 'floor'} in ${id} for ${w.a}, ${w.t}`);

if (process.argv.includes('--images')) {
  const dir = fileURLToPath(new URL('../data/img/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const size = 843;                      // the size the museum asks apps to use, and keeps cached
  let got = 0, had = 0, bad = 0;
  for (const p of placed) {
    if (PUBLIC_ANYWAY[p.work.id]) continue;      // (the game carries its own picture of an exception: assets/art/)
    const file = `${dir}${p.work.img}-${size}.jpg`;
    if (existsSync(file)) { had++; continue; }
    const res = await fetch(remoteUrl(p.work, size), { headers: { 'User-Agent': AGENT } });
    if (!res.ok) { bad++; console.log(`  ${res.status} ${p.work.t}`); continue; }
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    got++;
    if (got % 25 === 0) console.log(`  ${got + had} of ${placed.length} images`);
    await new Promise(r => setTimeout(r, 150));      // one at a time, unhurried
  }
  const ids = readdirSync(dir).filter(f => f.endsWith(`-${size}.jpg`)).map(f => f.slice(0, -`-${size}.jpg`.length));
  writeFileSync(dir + 'index.json', JSON.stringify({ sizes: [size], ids }));
  console.log(`images: ${got} fetched, ${had} already here, ${bad} refused`);
}
