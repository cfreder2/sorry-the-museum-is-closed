#!/usr/bin/env node
// Do the hands-on exhibits (src/exhibits.js) stand clear of everything they must? To be run after the hang, the plan or an
// exhibit's place changes.
//   python3 tools/dev/serve.py 8924 "$PWD" &
//   node tools/dev/exhibits.mjs 8924
// For each exhibit: its patch of floor, what it shuts off, and how near that comes to
//   a picture's own space (the wall it hangs on, out 3 m, as wide as its frame and 0.8 m either side: plan.js, storeCases);
//   a case, a bench, the stunt kit, or anything else that stands on the floor;
//   a doorway (a metre either side of it, 2.5 m into the room), and the straight way from each doorway to every other;
//   a light switch; a hoop, a cone, a puddle, a lion; a lost thing, a guard's note, a mouse and its run; a robot's beat;
//   and in Gallery 227 the scavengers' corner.
// (To play them, headless, to the end: tools/dev/exhibits-play/, whose boot.mjs says how.)
// A line beginning ! is too near, and the exhibit should be moved. Exit code 1 if there is any. (A line beginning ~ is one known
// and left: it says why where it is made.)
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
const [port = '8924', extra = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: 'new', protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
await p.setRequestInterception(true); p.on('request', q => (/supabase/.test(q.url()) ? q.abort() : q.continue()));
await p.goto(`http://127.0.0.1:${port}/?mode=explore&saved&noopen&nofps${extra ? '&' + extra : ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction('window.__ah && window.__ah.state === "play"', { timeout: 300000, polling: 500 });
await new Promise(r => setTimeout(r, 6000));      // (the lost things, the notes and the mice are put down in the first frames)
const out = await p.evaluate(async () => {
  const G = window.__ah, P = G.plan, F = (await import('/src/features.js')).features, fb = Object.fromEntries(F.map(f => [f.id, f])), X = fb.exhibits, { SPOTS } = await import('/src/racecourses.js');
  const gap = (a, b) => Math.hypot(Math.max(a.x0 - b.x1, b.x0 - a.x1, 0), Math.max(a.z0 - b.z1, b.z0 - a.z1, 0)), pt = (x, z) => ({ x0: x, x1: x, z0: z, z1: z });
  const seg = (ax, az, bx, bz, r) => { let d = 1e9; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1) || 1; for (let i = 0; i <= n; i++) d = Math.min(d, gap(pt(ax + (bx - ax) * i / n, az + (bz - az) * i / n), r)); return d; };
  const lines = []; let bad = 0;
  for (const E of X.list) {
    const r = E.room, y = r.y, mat = E.rect(-E.wide / 2, E.wide / 2, 0, E.deep), solids = E.solids.filter(o => !o.moves || o.surface).map(o => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1 }));
    const near = (box, pad = 0) => Math.min(...solids.map(s => gap(s, box))) - pad, f = v => v.toFixed(2);
    const say = (ok, text) => { if (!ok) bad++; lines.push((ok ? '    ' : '  ! ') + text); };
    lines.push(`${E.id} (${E.def.title}), ${r.id}: floor x ${f(mat.x0)} to ${f(mat.x1)}, z ${f(mat.z0)} to ${f(mat.z1)}; ${solids.length} solid pieces; settled ${X.X.settled}`);
    say(mat.x0 >= r.x0 - 0.01 && mat.x1 <= r.x1 + 0.01 && mat.z0 >= r.z0 - 0.01 && mat.z1 <= r.z1 + 0.01, 'inside its room');
    for (const a of G.museum.arts.filter(a => a.room === r.id)) {
      if (a.kind === 'object' || a.obj) continue;
      const tx = Math.abs(Math.cos(a.rot)), half = a.w / 2 + (a.frame || 0) + 0.8, ax = a.x + a.nx * 3, az = a.z + a.nz * 3, zone = { x0: Math.min(a.x, ax) - tx * half, x1: Math.max(a.x, ax) + tx * half, z0: Math.min(a.z, az) - (1 - tx) * half, z1: Math.max(a.z, az) + (1 - tx) * half };
      const d = near(zone), dm = gap(mat, zone); if (dm < 1.5) say(d > 0, `the space before “${a.work.t}”: nearest solid piece ${f(d)} m off (its floor ${f(dm)} m)`);
    }
    for (const o of P.obstacles) { if (o.exhibit || o.y1 < y + 0.05 || o.y0 > y + 2.5 || gap(o, mat) > 2.5 || (o.x1 - o.x0) * (o.z1 - o.z0) < 0.02) continue; const d = near(o), need = o.case ? 0.9 : 0.55; if (d < 1.8) say(d >= need, `${o.case ? 'a case' : o.bench ? 'a bench' : 'something standing'} at (${f((o.x0 + o.x1) / 2)}, ${f((o.z0 + o.z1) / 2)}): ${f(d)} m (wants ${need})`); }
    for (const s of P.surfaces) { if (s.exhibit || s.hill || s.roof || Math.max(s.h0, s.h1) < y + 0.02 || Math.min(s.h0, s.h1) > y + 2.5 || gap(s, mat) > 2.5) continue; const d = near(s); say(d >= 2, `a piece of the stunt kit or a deck at (${f((s.x0 + s.x1) / 2)}, ${f((s.z0 + s.z1) / 2)}): ${f(d)} m (wants 2)`); }
    const doors = P.doorsOf(r.id).filter(d => Math.abs(d.y - y) < 1.2), mids = doors.map(d => [(d.x0 + d.x1) / 2, (d.z0 + d.z1) / 2]);
    for (const d of doors) { const zone = d.along === 'z' ? { x0: d.x0 - 1, x1: d.x1 + 1, z0: Math.min(d.z0, d.z1) - 2.5, z1: Math.max(d.z0, d.z1) + 2.5 } : { x0: Math.min(d.x0, d.x1) - 2.5, x1: Math.max(d.x0, d.x1) + 2.5, z0: d.z0 - 1, z1: d.z1 + 1 }; const dd = near(zone); if (dd < 1) say(dd > 0, `the doorway at (${f((d.x0 + d.x1) / 2)}, ${f((d.z0 + d.z1) / 2)})${d.vent ? ' (a vent)' : ''}: ${f(dd)} m outside its space`); }
    // (two doorways in the same wall: the straight way between them is the wall itself, and is no way)
    const wallOf = ([x, z]) => (Math.abs(x - r.x0) < 0.7 ? 'w' : Math.abs(x - r.x1) < 0.7 ? 'e' : Math.abs(z - r.z0) < 0.7 ? 'n' : Math.abs(z - r.z1) < 0.7 ? 's' : '?');
    let way = 1e9, which = ''; for (let i = 0; i < mids.length; i++) for (let j = i + 1; j < mids.length; j++) for (const s of solids) { if (wallOf(mids[i]) !== '?' && wallOf(mids[i]) === wallOf(mids[j])) continue; const d = seg(...mids[i], ...mids[j], s); if (d < way) { way = d; which = `(${f(mids[i][0])}, ${f(mids[i][1])}) to (${f(mids[j][0])}, ${f(mids[j][1])})`; } }
    // (Gallery 153 has five doorways, and no stretch of its walls is clear of every straight way between two of them. The obelisk stands on the one from the
    // north door to the west, which runs along the north wall; 4.7 m of clear floor is left beside it, and no mouse or robot uses the room. Known, and the owner's to move.)
    if (mids.length > 1) { if (way < 1 && E.id === 'obelisk') lines.push(`  ~ the straight way between doorways: ${f(way)} m at the nearest, ${which} (known: see the note in this tool)`); else say(way >= 1, `the straight way between doorways: ${f(way)} m at the nearest, ${which} (wants 1; a case from the stores keeps 1.4)`); }
    for (const s of (G.lights && G.lights.list) || []) { if ((s.room && s.room.id || s.room) !== r.id) continue; const d = near(pt(s.x, s.z)); if (d < 1.5) say(d >= 0.6, `a light switch at (${f(s.x)}, ${f(s.z)}): ${f(d)} m (wants 0.6)`); }
    // Gallery 227's north-east corner is the scavengers' (src/scavengers.js): nothing in it, and nothing tall within 4 m west or south of it, where its cameras look from
    if (r.id === 'G227') { const box = { x0: 46.4, x1: 54.2, z0: 119.8, z1: 127.2 }, d = near(box), dm = gap(mat, box); say(d >= 4 && dm > 0, `the scavengers' corner: nearest solid piece ${f(d)} m off (wants 4); its floor ${f(dm)} m`); }
    const things = [];
    for (const h of P.hoops || []) if (Math.abs(h.y - y) < 4) things.push(['a hoop', h.x, h.z, 2]);
    for (const q of P.props || []) if (Math.abs((q.y || 0) - y) < 1) things.push(['a ' + q.type, q.x, q.z, 1.2]);
    for (const q of P.puddles || []) if (Math.abs((q.y || 0) - y) < 1) things.push(['a puddle', q.x, q.z, (q.r || 1) + 1]);
    for (const q of P.lions || []) things.push(['a lion', q.x, q.z, 2.5]);
    for (const q of (fb.lionhunt && fb.lionhunt.lions) || []) if (q.x != null && Math.abs((q.y || 0) - y) < 2) things.push(['a lion of the hunt', q.x, q.z, 1.5]);
    const inRoom = q => (q.room && q.room.id || q.room) === r.id;
    for (const q of (fb.lostfound && fb.lostfound.items) || []) if (inRoom(q)) things.push(['a lost thing', q.x, q.z, 1]);
    for (const q of (fb.notes && fb.notes.list) || []) if (inRoom(q)) things.push(['a guard’s note', q.x, q.z, 0.8]);
    for (const n of P.nests || []) if (n.room === r.id) things.push(['a mouse grille', n.vent.x, n.vent.z, 2]);
    for (const [name, x, z, need] of things) { const d = gap(pt(x, z), mat), ds = near(pt(x, z)); if (d < need + 1.5) say(ds >= need, `${name} at (${f(x)}, ${f(z)}): ${f(ds)} m from the nearest solid piece (wants ${need}); ${f(d)} m from its floor`); }
    const paths = [];
    for (const bot of (fb.guards && fb.guards.bots) || []) if (bot.P && Math.abs(bot.P.fy - y) < 1) paths.push(['the beat of robot ' + bot.P.id, Array.from(bot.P.pts), 1.2]);
    for (const m of (fb.mice && (fb.mice.list || fb.mice.mice)) || []) if (m.pts && Math.abs((m.y || 0) - y) < 1) paths.push(['a mouse’s run', Array.from(m.pts), 1]);
    for (const S of SPOTS) if (Math.abs(S.fy - y) < 1) paths.push(['the race course ' + S.id, S.way.flat().filter((v, i) => i % (S.way[0].length) < 2), 2.5]);
    for (const [name, pts, need] of paths) { let d = 1e9; for (let i = 0; i + 1 < pts.length; i += 2) d = Math.min(d, gap(pt(pts[i], pts[i + 1]), mat)); if (d < need + 3) say(d >= need, `${name}: ${f(d)} m from its floor (wants ${need})`); }
  }
  if (X.X.atlas.full) { bad++; lines.push('  ! the shared picture is full: some patch of some exhibit has been given plain grey (src/exhibits.js, Atlas)'); }
  lines.push(`the shared picture: ${X.X.atlas.shelves.length} shelves, ${Math.round(100 * X.X.atlas.y / 2048)}% of its height in use`);
  return { lines, bad, n: X.list.length };
});
console.log(out.lines.join('\n'));
console.log(`${out.n} exhibits; ${out.bad ? out.bad + ' thing(s) too near' : 'all clear'}; page errors: ${errs.length ? errs.join(' | ') : 'none'}`);
await b.close(); process.exit(out.bad || errs.length ? 1 : 0);
