// A first sieve for the copy-review skill: reads docs/ON-SCREEN-WORDS.md and src/, tags lines that trip the mechanical
// rules (leaked internals, stock literary words, directions, length, decoration, formulas), and writes a markdown list.
//   node .claude/skills/copy-review/scan.mjs [out.md] [--all]      (--all also lists rows already marked done or cut)
// It is a sieve, not a judge: read every hit in context, and read each file's rows by eye for voice.
import fs from 'node:fs'; import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const OUT = process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(ROOT, 'scratch', 'copy-review.md');
const DOC = path.join(ROOT, 'docs', 'ON-SCREEN-WORDS.md');

const RULES = [
  ['A', 'leaked internals', /\b(show|escapee|living painting|guard(ed)?|slices?|build|shader|telemetry|api|fetch(ed|ing)?|feature|quiet works?|textures?|uniform|mesh|render(ing)?|frame ?rate|localStorage|json|W\d{3})\b/i],
  ['B', 'stock literary word', /\b(whisper\w*|danc\w*|tapestry|testament|echo(es|ing)?|symphon\w*|journey|magical|whimsical|breathtaking|immersive|delve|embark|timeless|ethereal|haunting\w*|truly|simply|once more|beckon\w*|await\w*|stirs?|secrets? await|holds? (its|their) breath|remembers?|lingers?|softly|gently|silently|quietly)\b/i],
  ['B', 'formula: not X, it is Y', /\bnot (just|only|merely)\b|\bit'?s not\b[^.]*\.\s*it'?s\b/i],
  ['B', 'tells the player what to feel', /\byou (feel|sense|can't help|wonder)\b/i],
  ['B', 'rhetorical question or ellipsis', /\?\s*$|\?\s+\S|…|\.\.\./],
  ['B', 'em-dash drama', /—.*—|\s—\s/],
  ['B', 'triad of fragments', /(^|\.\s)(\w+\.\s+){2}\w+\.(\s|$)/],
  ['C', 'reads as a direction', /\b(head (for|to)|follow|go to|drive (in|to|up)|pull up|press|tap|click|hold [A-Z]\b|\bE to\b|find the|look for|try (to|the)|use the)\b/i],
  ['D', 'status word', /\b(READY|ONLINE|ACTIVE|VERIFIED|SYNCED|LIVE|OPTIMAL|ENABLED)\b/],
  ['E', 'decoration', /[\u{1F300}-\u{1FAFF}✨⭐★☆❤\u{1F680}]|\/\/|\b\d{2} —/u],
];

const rows = [];
for (const line of fs.readFileSync(DOC, 'utf8').split('\n')) {
  if (!line.startsWith('| ')) continue;
  const c = line.split('|').map(s => s.trim());
  const id = c[1], text = c[2], where = c[3] || '', channel = c[4] || '', kind = c[5] || '', status = c[c.length - 2] || '';
  if (!/^W\d/.test(id) || !text || text === 'Text') continue;      // (only the W rows are lines; C rows are pile-up notes, and other tables are layout)
  if (!process.argv.includes('--all') && /^(done|cut)\b/i.test(status)) continue;      // (lines already fixed in a words pass; --all keeps them)
  rows.push({ id, text: text.replace(/&lt;/g, '<').replace(/&gt;/g, '>'), where, channel, kind, status });
}

const words = t => t.replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(Boolean).length;
const hits = [];
for (const r of rows) {
  const why = [];
  for (const [k, name, re] of RULES) if (re.test(r.text)) why.push(`${k}: ${name}`);
  const n = words(r.text), toast = /toast|callout/i.test(r.channel);
  if (toast && n > 12) why.push(`F: ${n} words`); else if (toast && n > 8) why.push(`F: ${n} words (suspect)`);
  if ((r.text.match(/[.!?](\s|$)/g) || []).length > 2) why.push('F: more than two sentences');
  if (why.length) hits.push({ ...r, why });
}

// player-facing string literals in src/ that the catalogue does not list (say/once/callout/textContent/hint/label/line/back)
const known = new Set(rows.map(r => r.text.toLowerCase().replace(/\s+/g, ' ').slice(0, 40)));
const unlisted = [];
const CALL = /(?:\.say|\.once|\.callout|textContent\s*=|\bhint:|\blabel:|\bline:|\bback:|\btitle:)\s*\(?\s*(['"`])((?:(?!\1).){6,160})\1/g;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
for (const f of walk(path.join(ROOT, 'src'))) {
  const src = fs.readFileSync(f, 'utf8').split('\n');
  src.forEach((ln, i) => {
    if (/^\s*\/\//.test(ln)) return;
    for (const m of ln.matchAll(CALL)) {
      const t = m[2]; if (/\$\{|^[a-z0-9_.-]+$|\.(js|png|jpg|json)$|^#|^https?:/i.test(t) || !/[a-z] [a-z]/i.test(t)) continue;
      if (!known.has(t.toLowerCase().replace(/\s+/g, ' ').slice(0, 40))) unlisted.push({ where: `${path.relative(ROOT, f)}:${i + 1}`, text: t });
    }
  });
}

const tally = {}; for (const h of hits) for (const w of h.why) { const k = w[0]; tally[k] = (tally[k] || 0) + 1; }
const esc = s => s.replace(/\|/g, '\\|');
let md = `# Copy review: first sieve\n\n${rows.length} catalogued lines; ${hits.length} tripped a rule; ${unlisted.length} player-facing strings in src/ not in the catalogue.\n\n`;
md += `By smell: ${Object.entries(tally).sort().map(([k, n]) => `${k} ${n}`).join(', ')}\n\nRead each in context. Voice (smell B) needs a human pass over every row, not only these.\n\n`;
md += '| ID | Line | Where | Channel | Status | Tripped |\n|---|---|---|---|---|---|\n';
for (const h of hits) md += `| ${h.id} | ${esc(h.text)} | ${esc(h.where)} | ${esc(h.channel)} | ${esc(h.status)} | ${h.why.join('; ')} |\n`;
md += `\n## Not in the catalogue (${unlisted.length})\n\nMay be player-facing; check, and add a row if it is.\n\n| Where | Text |\n|---|---|\n`;
for (const u of unlisted) md += `| ${u.where} | ${esc(u.text)} |\n`;
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, md);
console.log(`${rows.length} lines, ${hits.length} hits, ${unlisted.length} unlisted -> ${OUT}`);
console.log('by smell:', JSON.stringify(tally));
