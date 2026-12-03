// What players actually did: how many, for how long, how they got in, which rooms they reached,
// what they stopped to look at, and which of the side games they found.
//
//   node tools/telemetry.mjs                 everything, people only
//   node tools/telemetry.mjs --days 7        only the last week
//   node tools/telemetry.mjs --synthetic     the test rows instead (headless, the test handle, ?mode and friends)
//   node tools/telemetry.mjs --not e68fa7,054849   leave out these devices (the start of their user id: your own)
//
// The rows live in the VECTRENCH Supabase project (supabase/001-telemetry.sql) and are closed to
// clients, so this needs that project's service-role key, the same one the other games' tools read:
//
//   export VECTRENCH_SUPABASE_KEY=...        (service_role, from the dashboard)
//
// or, on the Mac, the login-keychain entry vectrench already uses:
//
//   security add-generic-password -a vectrench -s vectrench-supabase-secret -w <key>
import { execSync } from 'node:child_process';

const URL_BASE = process.env.VECTRENCH_SUPABASE_URL || 'https://csicwkbfgmjtuharranh.supabase.co';
const args = process.argv.slice(2), days = Number(args[args.indexOf('--days') + 1]) || 0, synthetic = args.includes('--synthetic');

function key() {
  if (process.env.VECTRENCH_SUPABASE_KEY) return process.env.VECTRENCH_SUPABASE_KEY;
  try { return execSync('security find-generic-password -w -s vectrench-supabase-secret -a vectrench', { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }).trim(); } catch { return ''; }
}
const KEY = key();
if (!KEY) { console.error('no service key: export VECTRENCH_SUPABASE_KEY, or park it in the keychain (see the header)'); process.exit(2); }

async function table(name, col) {
  const since = days > 0 ? `&${col}=gte.${new Date(Date.now() - days * 86400e3).toISOString()}` : '', out = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${URL_BASE}/rest/v1/${name}?select=*&order=${col}.desc${since}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, Range: `${from}-${from + 999}` } });
    if (!r.ok) { console.error(`supabase said ${r.status}: ${await r.text()}`); process.exit(1); }
    const rows = await r.json(); out.push(...rows);
    if (rows.length < 1000) return out;
  }
}
const not = (args[args.indexOf('--not') + 1] && args.includes('--not') ? args[args.indexOf('--not') + 1].split(',') : []).filter(Boolean);
const keep = r => (synthetic ? r.synthetic != null : r.synthetic == null) && !(r.user_id && not.some(p => r.user_id.startsWith(p)));
const sessions = (await table('museum_sessions', 'started_at')).filter(keep), events = (await table('museum_events', 'created_at')).filter(keep);
const median = a => { const s = a.filter(v => v != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
const tally = (rows, f) => { const m = new Map(); for (const r of rows) { const k = f(r); if (k != null) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
const mins = s => (s == null ? '-' : s < 90 ? `${Math.round(s)} s` : `${(s / 60).toFixed(1)} min`);
const line = (label, v) => console.log(`  ${label.padEnd(34)} ${v}`);

console.log(`\nSorry, the Museum is Closed: ${synthetic ? 'test rows' : 'players'}${days ? `, last ${days} days` : ''}\n`);
const players = new Set(sessions.map(s => s.user_id)), fresh = sessions.filter(s => !s.resumed);
line('players', players.size); line('sessions', sessions.length);
line('time playing, median session', mins(median(sessions.map(s => s.play_secs))));
line('on a phone', `${sessions.filter(s => s.device === 'phone').length} of ${sessions.length}`);
line('by host', tally(sessions, s => s.host).map(([k, n]) => `${k} ${n}`).join(', ') || '-');
line('frame rate, median', median(sessions.map(s => s.stats && s.stats.fps)) ?? '-');
// Page opens, from the loading screen on (supabase/005-opens.sql): how many got as far as the title, and as far as playing.
{
  const r = await fetch(`${URL_BASE}/rest/v1/museum_opens?select=host,reached,load_secs,synthetic,opened_at&order=opened_at.desc&limit=5000${days > 0 ? `&opened_at=gte.${new Date(Date.now() - days * 86400e3).toISOString()}` : ''}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) line('page opens', '(not recorded yet: apply supabase/005-opens.sql)');
  else {
    const opens = (await r.json()).filter(keep);
    for (const [host, n] of tally(opens, o => o.host)) {
      const mine = opens.filter(o => o.host === host), title = mine.filter(o => o.reached !== 'loading').length, play = mine.filter(o => o.reached === 'play').length;
      line(`page opens, ${host}`, `${n}: ${title} reached the title (median ${mins(median(mine.map(o => o.load_secs)))}), ${play} started`);
    }
    if (!opens.length) line('page opens', '0 so far');
  }
}
console.log('\nGetting in (new games only)');
line('got in', `${fresh.filter(s => s.got_in).length} of ${fresh.length}`);
for (const [how, n] of tally(fresh.filter(s => s.got_in), s => s.got_in)) line(`  by the ${how}`, `${n}, median ${mins(median(fresh.filter(s => s.got_in === how).map(s => s.got_in_secs)))}`);
console.log('\nHow far');
line('rooms entered, median session', median(sessions.map(s => s.rooms)) ?? '-');
line('works first seen, median session', median(sessions.map(s => s.works_new)) ?? '-');
line('most works seen on one device', Math.max(0, ...sessions.map(s => s.works_seen)));
console.log('\nRooms reached by most players');
const byRoom = new Map(); for (const e of events) if (e.kind === 'room') (byRoom.get(e.ref) || byRoom.set(e.ref, new Set()).get(e.ref)).add(e.user_id);
for (const [room, set] of [...byRoom].sort((a, b) => b[1].size - a[1].size).slice(0, 12)) line(`  ${room}`, set.size);
console.log('\nWorks looked at closely');
const looks = events.filter(e => e.kind === 'look');
for (const [ref, n] of tally(looks, e => e.ref).slice(0, 12)) line(`  ${((looks.find(e => e.ref === ref).data || {}).t || ref).slice(0, 32)}`, n);
// ---- engagement (from build 2026.11.25.52 on: the opening's stages, the first drive, how long each look, living works seen alive)
const pct = (n, of) => `${n} of ${of}${of ? ` (${Math.round(100 * n / of)}%)` : ''}`;
const users = kind => new Set(events.filter(e => e.kind === kind).map(e => e.session_id));
console.log('\nThe opening (new games; sessions since the stages were recorded)');
{
  const op = events.filter(e => e.kind === 'opening'), withOp = new Set(op.map(e => e.session_id));
  if (!withOp.size) line('stages', '(none recorded yet)');
  else {
    const reached = st => new Set(op.filter(e => e.ref === st).map(e => e.session_id)).size;
    const cards = [...new Set(op.map(e => e.ref).filter(r => /^card\d+$/.test(r)))].sort((a, b) => +a.slice(4) - +b.slice(4));
    for (const c of cards) line(`  reached ${c}`, pct(reached(c), withOp.size));
    for (const st of ['night', 'fly']) line(`  reached the ${st === 'fly' ? 'flight' : 'night'}`, pct(reached(st), withOp.size));
    line('  skipped', `${reached('skip')} (on ${tally(op.filter(e => e.ref === 'skip'), e => e.data && e.data.phase === 'room' ? 'card' + e.data.card : e.data && e.data.phase).map(([k, n]) => `${k} ${n}`).join(', ') || '-'})`);
    line('  watched to the end', reached('done'));
    const drove = users('drive');
    line('  drove the car', pct([...withOp].filter(s => drove.has(s)).length, withOp.size));
    line('  left during it (last stage)', tally(sessions.filter(s => withOp.has(s.id) && !drove.has(s.id) && s.stats && s.stats.op && !['done', 'skip'].includes(s.stats.op)), s => s.stats.op).map(([k, n]) => `${k} ${n}`).join(', ') || '-');
  }
}
console.log('\nThe art');
{
  const st = sessions.filter(s => s.stats && s.stats.lit != null);
  line('works lit, median session', st.length ? median(st.map(s => s.stats.lit)) : '(not recorded yet)');
  line('works first seen, total', sessions.reduce((a, s) => a + (s.works_new || 0), 0));
  const ends = events.filter(e => e.kind === 'lookend'), lookP = new Set(events.filter(e => e.kind === 'look').map(e => e.user_id));
  line('stopped to look (players)', pct(lookP.size, players.size));
  if (ends.length) {
    line('looks, how long (median)', mins(median(ends.map(e => e.data && e.data.s))));
    const life = ends.filter(e => e.data && e.data.life), alive = life.filter(e => (e.data.alive || 0) >= 4);
    line('looks at living works', `${life.length}, median ${mins(median(life.map(e => e.data.s)))}`);
    line('  seen come alive (4 s or more)', `${alive.length} looks, ${new Set(alive.map(e => e.ref)).size} works, ${new Set(alive.map(e => e.user_id)).size} players`);
    line('  backed out before it woke', life.filter(e => !(e.data.alive > 0)).length);
    for (const [ref, n] of tally(alive, e => e.ref).slice(0, 10)) line(`    ${((alive.find(e => e.ref === ref).data || {}).t || ref).slice(0, 30)}`, `${n}, median alive ${mins(median(alive.filter(e => e.ref === ref).map(e => e.data.alive)))}`);
  } else line('look lengths', '(not recorded yet)');
}
// ---- the green lamp (src/greenlamp.js): the living works start asleep; the saucer gives the headlamp its green, and the lamp wakes them
console.log('\nThe green lamp');
{
  const given = events.filter(e => e.kind === 'greenlamp'), wakes = events.filter(e => e.kind === 'wake'), withStats = sessions.filter(s => s.stats && s.stats.woken != null);
  if (!given.length && !wakes.length && !withStats.length) line('the green lamp', '(not recorded yet)');
  else {
    line('given the green (players)', `${pct(new Set(given.map(e => e.user_id)).size, players.size)}, median ${mins(median(given.map(e => (e.data && e.data.play) ?? e.secs)))} of play in`);
    const lamp = wakes.filter(e => e.data && e.data.how === 'lamp'), touch = wakes.filter(e => e.data && e.data.how === 'touch'), wp = new Set(wakes.map(e => e.user_id));
    line('works woken', `${wakes.length} (${lamp.length} by the lamp, ${touch.length} by the monkey's touch), by ${wp.size} players`);
    const scans = events.filter(e => e.kind === 'scan'), cancels = events.filter(e => e.kind === 'scan-cancel');
    line('scans (E held at a sleeping work)', `${scans.length} begun, ${cancels.length} let go before it woke (median charge ${median(cancels.map(e => e.data && e.data.charge)) ?? '-'}), by ${new Set(scans.map(e => e.user_id)).size} players`);
    line('  woken, median session', withStats.length ? median(withStats.map(s => s.stats.woken)) : '-');
    line('  most woken in one session', withStats.length ? Math.max(0, ...withStats.map(s => s.stats.woken)) : '-');
    const gave = new Set(given.map(e => e.session_id)), woke = new Set(lamp.map(e => e.session_id));
    line('  given it, and woke one', pct([...gave].filter(s => woke.has(s)).length, gave.size));
    const tw = events.filter(e => e.kind === 'twenty');      // (the twenty reached: src/twenty.js, the play seconds when)
    line('  reached the twenty (players)', tw.length ? `${new Set(tw.map(e => e.user_id)).size}, median ${mins(median(tw.map(e => (e.data && e.data.play) ?? e.secs)))} of play in` : '-');
    for (const [ref, n] of tally(lamp, e => e.ref).slice(0, 10)) line(`    ${((lamp.find(e => e.ref === ref).data || {}).t || ref).slice(0, 30)}`, `${n}`);
  }
}
console.log('\nThe mystery, the secrets, the side games');
{ const sp = sessions.filter(s => s.stats && s.stats.story != null); line('the mystery: pages found', sp.length ? `${new Set(sp.filter(s => s.stats.story > 0).map(s => s.user_id)).size} players found one, most ${Math.max(0, ...sp.map(s => s.stats.story))}` : '(not recorded yet)'); }
{
  const sec = events.filter(e => e.kind === 'secret'), sp = new Set(sec.map(e => e.user_id));
  line('found a secret (players)', pct(sp.size, players.size));
  for (const [ref, n] of tally(sec, e => e.ref).slice(0, 15)) line(`  ${ref}`, `${new Set(sec.filter(e => e.ref === ref).map(e => e.user_id)).size} players`);
  const pages = events.filter(e => e.kind === 'story');
  for (const [ref, n] of tally(pages, e => e.ref)) line(`  page: ${ref}`, `${new Set(pages.filter(e => e.ref === ref).map(e => e.user_id)).size} players`);
  // The scavengers and the robots' off switch (src/scavengers.js, src/robotctl.js, src/vaultguard.js): who saw the mice at the wreck,
  // who got to the vent over Sub-level 9 (and when), who was caught at the saucer, who shut the robots down (and when).
  { const who = kind => new Set(events.filter(e => e.kind === kind).map(e => e.user_id)).size, med = kind => { const a = events.filter(e => e.kind === kind && e.data && e.data.play != null).map(e => +e.data.play).sort((p, q) => p - q); return a.length ? Math.round(a[Math.floor(a.length / 2)] / 60) + ' min in (median)' : ''; };
    line('saw the mice at the wreck (players)', pct(who('scavengers'), players.size));
    line('reached the vent over Sub-level 9', `${pct(who('overlook'), players.size)}  ${med('overlook')}`);
    line('  left by the short way out', `${who('scav-out')} players`);
    line('caught at the saucer by its guards', `${who('vault-caught')} players, ${events.filter(e => e.kind === 'vault-caught').length} times`);
    line('shut the robots down', `${pct(who('robots-off'), players.size)}  ${med('robots-off')}`);
    line('read a staff note', tally(events.filter(e => e.kind === 'staffnote'), e => e.ref).map(([k, n]) => `${k} ${n}`).join(', ') || '-'); }
  const other = tally(events.filter(e => !['start', 'room', 'look', 'lookend', 'stunt', 'secret', 'trophy', 'in', 'opening', 'drive', 'story', 'greenlamp', 'wake', 'scan', 'scan-cancel', 'twenty', 'scavengers', 'overlook', 'scav-out', 'robots-off', 'vault-caught', 'staffnote'].includes(e.kind)), e => e.kind);
  line('other things done (events)', other.map(([k, n]) => `${k} ${n}`).join(', ') || '-');
  line('trophies', tally(events.filter(e => e.kind === 'trophy'), e => e.ref).map(([k, n]) => `${k} ${n}`).join(', ') || '-');
}
console.log('\nThe rest');
line('got onto a roof', `${new Set(events.filter(e => e.kind === 'roof').map(e => e.user_id)).size} players (${tally(events.filter(e => e.kind === 'roof'), e => e.ref).map(([k, n]) => `${k} ${n}`).join(', ') || '-'})`);
line('sat down at the card table', `${new Set(events.filter(e => e.kind === 'poker').map(e => e.user_id)).size} players, median ${median(events.filter(e => e.kind === 'poker').map(e => e.data && e.data.hands)) ?? '-'} hands`);
line('hockey goals', `${events.filter(e => e.kind === 'hockey').length} (in ${new Set(events.filter(e => e.kind === 'hockey').map(e => e.session_id)).size} sessions)`);
line('races finished', events.filter(e => e.kind === 'race').length);
line('snowmen busted, total', sessions.reduce((a, s) => a + ((s.stats && s.stats.snowmen) || 0), 0));
line('where sessions ended', tally(sessions, s => s.stats && s.stats.at).slice(0, 6).map(([k, n]) => `${k} ${n}`).join(', ') || '-');
console.log('');
