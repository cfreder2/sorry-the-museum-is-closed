// Everything dealt: where every work, mouse, whiteboard, note, lost thing, hoop, switch, lion, patrol and security zone is.
//   node dealt.mjs <desk|phone> <out.txt> [repo]
// One line a thing, sorted, so that two runs can be compared with diff.
import fs from 'node:fs'; import path from 'node:path';
import { boot, sleep } from './boot.mjs';
const [size, outFile, repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..')] = process.argv.slice(2);
const HERE = path.join(repo, 'tools/dev/roommap');
const { b, p, errs } = await boot({ phone: size === 'phone', extra: '&nofps' });
await sleep(6000);      // (the notes, the lost things and the mice are put down in the first frames of play)
const lib = fs.readFileSync(path.join(HERE, 'srctext.js'), 'utf8').replace(/^export /gm, '');
const body = fs.readFileSync(path.join(HERE, 'dump.page.js'), 'utf8');
const SHUT = [...fs.readFileSync(path.join(repo, 'src/shut.js'), 'utf8').matchAll(/^\s*'([^']+)',/gm)].map(m => m[1]);
const LIFE = JSON.parse(fs.readFileSync(path.join(HERE, 'life.json'), 'utf8'));
const res = JSON.parse(await p.evaluate(`(async () => { ${lib}\nconst SHUT = ${JSON.stringify(SHUT)}, LIFE = ${JSON.stringify(LIFE)};\nconst __r = await (async () => { ${body}\n})(); return JSON.stringify(__r); })()`));
const extra = await p.evaluate(async () => {
  const G = window.__ah, P = G.plan, F = (await import('/src/features.js')).features, fb = Object.fromEntries(F.map(f => [f.id, f])), r3 = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  const L = [];
  for (const a of G.museum.arts) L.push(['work', a.work.id, a.room, a.kind, r3(a.x), r3(a.y), r3(a.z), r3(a.w), r3(a.h), r3(a.rot), a.store ? 'store' : ''].join(' '));
  for (const s of (G.lights && G.lights.list) || []) L.push(['switch', s.room && s.room.id || s.room, r3(s.x), r3(s.y), r3(s.z), s.kind || ''].join(' '));
  for (const q of P.lions || []) L.push(['plan-lion', r3(q.x), r3(q.z), r3(q.y || 0)].join(' '));
  for (const h of P.hoops || []) L.push(['plan-hoop', r3(h.x), r3(h.y), r3(h.z), r3(h.r || 0)].join(' '));
  for (const q of P.props || []) L.push(['plan-prop', q.type, r3(q.x), r3(q.z), r3(q.y || 0)].join(' '));
  for (const q of P.puddles || []) L.push(['plan-puddle', r3(q.x), r3(q.z), r3(q.y || 0)].join(' '));
  for (const q of P.benches || []) L.push(['plan-bench', r3(q.x), r3(q.z), r3(q.y || 0)].join(' '));
  for (const n of P.nests || []) L.push(['plan-nest', n.id, n.room, r3(n.vent && n.vent.x), r3(n.vent && n.vent.z)].join(' '));
  for (const m of P.marks || []) L.push(['plan-mark', m.kind, m.room, r3(m.x), r3(m.y), r3(m.z), (m.text || '').slice(0, 30)].join(' '));
  for (const z of (G.systems && G.systems.zoneMarks) || []) L.push(['zone', z.id, z.heads, z.rooms.map(r => r.id).sort().join(',')].join(' '));
  const gd = fb.guards; for (const bot of (gd && gd.bots) || []) if (bot.P) L.push(['patrol', bot.P.id, bot.P.rooms.join(','), bot.P.n, Array.from(bot.P.pts).map(r3).join(',')].join(' '));
  for (const id of ['lostfound', 'notes', 'mice']) L.push(['placed', id, !!(fb[id] && fb[id].placed)].join(' '));
  for (const it of (fb.lostfound && fb.lostfound.items) || []) L.push(['lost', it.id, it.room && it.room.id || it.room, r3(it.x), r3(it.y), r3(it.z)].join(' '));
  for (const n of (fb.notes && fb.notes.list) || []) L.push(['note', n.id, n.room && n.room.id || n.room, r3(n.x), r3(n.y), r3(n.z)].join(' '));
  for (const m of (fb.mice && (fb.mice.list || fb.mice.mice)) || []) L.push(['mouse', m.id, r3(m.x ?? (m.pos && m.pos.x)), r3(m.y), r3(m.z ?? (m.pos && m.pos.z)), m.pts ? Array.from(m.pts).map(r3).join(',') : ''].join(' '));
  for (const s of G.spots()) L.push(['spot', s.kind, s.id, r3(s.x), r3(s.y), r3(s.z)].join(' '));
  return { L, obstacles: P.obstacles.length, surfaces: P.surfaces.length, build: (document.querySelector('#build') || {}).textContent || '' };
});
const lines = [...extra.L];
for (const it of res.data.items) lines.push(['item', it.kind, it.id, it.room, it.level, it.x, it.z, it.y ?? ''].join(' '));
for (const q of res.data.paths) lines.push(['path', q.kind, q.id, q.level, q.pts.map(a => a.join(':')).join(',')].join(' '));
for (const a of res.data.areas) lines.push(['area', a.kind, a.id, a.rooms.join(',')].join(' '));
lines.sort();
fs.writeFileSync(outFile, lines.join('\n') + '\n');
const kinds = {}; for (const l of lines) { const k = l.split(' ').slice(0, l.startsWith('item') || l.startsWith('path') ? 2 : 1).join(':'); kinds[k] = (kinds[k] || 0) + 1; }
console.log(`${size}: ${lines.length} lines to ${outFile}; obstacles ${extra.obstacles}, surfaces ${extra.surfaces}`);
console.log(Object.entries(kinds).sort().map(([k, n]) => `${k} ${n}`).join(', '));
console.log('roommap warnings', res.warnings.length, '| page errors:', errs.length ? errs.join('\n') : 'none');
await b.close();
