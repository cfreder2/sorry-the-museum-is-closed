// The offline copy of the pictures, for the desktop builds: every work in data/collection.json at the museum's standard
// size (843 px), saved as data/img/<image id>-843.jpg, with data/img/index.json listing them.
//
// The browser build never uses this copy (it asks the museum's IIIF server); the desktop builds ship it beside the game
// (desktop/electron-builder.config.cjs) and use nothing else (src/main.js, loadLocalImages(true)), so they work with no
// network. Unlike `node tools/fetch_collection.mjs --images` it does not ask the API for a new hang: it fetches the
// pictures for the hang already saved, and only those it does not have yet. CI runs it before the desktop builds
// (.github/workflows/desktop.yml, cached on data/collection.json).
//
// usage: node tools/fetch_images.mjs [--dir <folder>] [--prune]
//   --prune  delete pictures no longer in the collection
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { remoteUrl, AGENT, PUBLIC_ANYWAY } from '../src/collection.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const at = process.argv.indexOf('--dir');
const DIR = at > 0 ? path.resolve(process.argv[at + 1]) : path.join(ROOT, 'data', 'img');
const SIZE = 843;      // the size the museum asks apps to use, and keeps cached
const own = id => (PUBLIC_ANYWAY instanceof Set ? PUBLIC_ANYWAY.has(id) : !!(PUBLIC_ANYWAY && PUBLIC_ANYWAY[id]));      // (the game carries its own picture of an exception: assets/art/)

const { works } = JSON.parse(readFileSync(path.join(ROOT, 'data', 'collection.json'), 'utf8'));
const want = new Map();
for (const w of works) if (w.img && !w.c && !own(w.id)) want.set(w.img, w);      // (public domain only: nothing in copyright is ever saved)

mkdirSync(DIR, { recursive: true });
let got = 0, had = 0, bad = 0;
for (const [img, w] of want) {
  const file = path.join(DIR, `${img}-${SIZE}.jpg`);
  if (existsSync(file)) { had++; continue; }
  let res;
  for (let tries = 0; tries < 4; tries++) {
    res = await fetch(remoteUrl(w, SIZE), { headers: { 'User-Agent': AGENT, 'AIC-User-Agent': AGENT } }).catch(() => null);
    if (res && res.ok) break;
    // 403: the museum's own picture is narrower than 843 px and it will not enlarge it. Take it at its own size
    // (asked for at its width, iw: the museum refuses full and max; saved under the same name: the game asks for it by size class, and scales it to the frame anyway).
    if (res && res.status === 403) {
      res = w.iw && w.iw < SIZE && await fetch(remoteUrl(w, SIZE).replace(/\/full\/\d+,\//, `/full/${w.iw},/`), { headers: { 'User-Agent': AGENT, 'AIC-User-Agent': AGENT } }).catch(() => null);
      if (res && res.ok) break;
    }
    await new Promise(r => setTimeout(r, 2000 * (tries + 1)));      // a refusal (429) or a dropped connection: wait, then again
  }
  if (!res || !res.ok) { bad++; console.log(`  ${res ? res.status : 'no answer'}  ${w.t}`); continue; }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  if (++got % 50 === 0) console.log(`  ${got} fetched`);
  await new Promise(r => setTimeout(r, 150));      // one at a time, unhurried
}

const suffix = `-${SIZE}.jpg`;
let pruned = 0;
for (const f of readdirSync(DIR)) {
  if (!f.endsWith(suffix) || want.has(f.slice(0, -suffix.length))) continue;
  if (process.argv.includes('--prune')) { rmSync(path.join(DIR, f)); pruned++; }
}
const ids = readdirSync(DIR).filter(f => f.endsWith(suffix)).map(f => f.slice(0, -suffix.length));
writeFileSync(path.join(DIR, 'index.json'), JSON.stringify({ sizes: [SIZE], ids }));
console.log(`images: ${want.size} in the collection; ${got} fetched, ${had} already here, ${bad} refused${pruned ? `, ${pruned} pruned` : ''}; ${ids.length} in ${path.relative(ROOT, DIR) || DIR}`);
if (bad) process.exitCode = 1;
