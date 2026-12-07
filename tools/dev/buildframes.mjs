#!/usr/bin/env node
// The living pictures' builds, frame by frame, on a drive: carry the toy through a line of rooms in real time (placed
// along the way at a driving speed, each frame) and count, for every drawn frame, how much show-building work landed in
// it (each show's build(), and each slice of a sliced build's generator) and whose; and how long the frames were.
// Reports, per route and run: the most build work in any one frame, the most shows building in one frame, the longest
// frame (and the longest one with build work in it), and each show's build: its first step and its longest slice.
//   node tools/dev/buildframes.mjs <port> [runs=3] [routes=asia,spiral,euro] [cpuThrottle=1]
// Serve the repo first with tools/dev/serve.py. A fresh browser for each run (nothing built, no shader cache).
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
const [port, runs = '3', which = 'asia,spiral,euro', thr = '1'] = process.argv.slice(2);
// A route: rooms in order (the toy goes centre, door, centre...), or [x, z, y] points of its own (the spiral stair).
const ROUTES = {
  asia: ['G131', 'G132', 'G133', 'G134e', 'G135'],
  // up the spiral stair from G134e and in to the Oudry (94126) in G234e
  spiral: ['G133', 'G134e', [76, 159.0, 0], [76, 160.3, 0], [73.85, 161.2, 0], [73.85, 161.8, 0], [73.85, 171.1, 2.6], [74.6, 172.3, 2.6], [76.75, 172.3, 2.6], [76.75, 171.1, 2.6], [76.75, 161.8, 5.2], [76.2, 160.6, 5.2], [76.2, 159.0, 5.2], [77.5, 156.5, 5.2], 'life:94126'],
  euro: ['G204', 'G202', 'G201', 'G226'],
  g262: ['G264', 'G263', 'G262', 'G261'],
  // the American rooms, from two rooms off: G161 (28849, 90048, 64729), G272 (15401, 109780), G273 (69780)
  amer: ['G262', 'G261', 'G161', 'G272', 'G273'],
  // the Monkey (210511) in G142, from G130
  monkey: ['G130', 'G140', 'G141', 'G142'],
  // Monet's train (16571) in G200
  monet: ['G124A', 'G101', 'G200', 'lobby'],
  // the euro drive on to the Corot (81512) in G224, by the Seine (81539) in G201
  corot: ['G204', 'G202', 'G201', 'G226', 'G224'],
  // from 150, two rooms off, through 160 into 161 and across to Mount's Bar-room Scene (30709) on its east wall
  mount: ['G150', 'G160', 'G161', 'life:30709'],
  // Jabbadar's horses (76869) in G143, from G141 through G142
  horses: ['G141', 'G142', 'G143', 'life:76869'],
  hubbard: ['G200', 'lobby-s', 'F1-library', 'life:59787'],      // from 200 through the south lobby into the Franke Reading Room, to Copley's Mrs. Daniel Hubbard (59787) on its east wall
};
const SPEED = 4;      // m/s
const med = a => { const s = a.slice().sort((p, q) => p - q); return s.length ? s[(s.length - 1) >> 1] : NaN; };
const all = {};
for (let run = 0; run < +runs; run++) {
  for (const name of which.split(',')) {
    const b = await puppeteer.launch({ headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], protocolTimeout: 900000 });
    const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); const errs = [];
    p.on('pageerror', e => errs.push('PAGE ' + String(e).slice(0, 200)));
    p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/artic\.edu|Failed to load resource|net::/.test(t)) errs.push(t.slice(0, 200)); });
    await p.evaluateOnNewDocument(() => {
      const B = window.__bf = { on: false, frames: [], cur: null, lastT: 0, builds: {} };
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = cb => raf(t => {
        if (B.on && t !== B.lastT) { const now = performance.now(); if (B.cur) { B.cur.dt = now - B.cur.at; B.frames.push(B.cur); for (const k in B.cur.by) { const r = B.builds[k]; if (r) r.maxFrame = Math.max(r.maxFrame || 0, B.cur.by[k]); } } B.cur = { at: now, work: 0, by: {} }; B.lastT = t; }
        cb(t);
      });
      B.add = (id, ms, kind) => {
        const c = B.cur; if (c) { c.work += ms; c.by[id] = (c.by[id] || 0) + ms; }
        const r = B.builds[id] || (B.builds[id] = { build: 0, slices: 0, maxSlice: 0, total: 0 });
        if (kind === 'build') r.build = Math.max(r.build, ms); else { r.slices++; r.maxSlice = Math.max(r.maxSlice, ms); }
        r.total += ms;
      };
    });
    await p.goto(`http://127.0.0.1:${port}/?mode=explore&saved&noopen&awake`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.__ah && window.__ah.state === "play" && window.__life', { timeout: 300000, polling: 500 });
    if (+thr > 1) { const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: +thr }); }
    const r = await p.evaluate(async (route, SPEED) => {
      const G = window.__ah, B = window.__bf, v = G.vehicle, P = G.plan; G.set.guards = false;
      // every show's build and its generator's slices, timed
      for (const { id } of window.__life.list()) {
        const s = window.__life.life(id).spec, ob = s.build;
        s.build = function (L) { const t0 = performance.now(); try { return ob.call(this, L); } finally { B.add(id, performance.now() - t0, 'build'); } };
        if (s.make) { const om = s.make; s.make = function (L) { const g = om.call(this, L); return { next(x) { const t0 = performance.now(); try { return g.next(x); } finally { B.add(id, performance.now() - t0, 'slice'); } }, return(x) { return g.return(x); }, throw(e) { return g.throw(e); }, [Symbol.iterator]() { return this; } }; }; }
      }
      const room = id => P.byId[id], mid = r => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, r.y];
      const door = (a, b) => { const d = P.doorsOf(a).find(q => q.a === b || q.b === b); return d ? [(d.x0 + d.x1) / 2, (d.z0 + d.z1) / 2, d.y] : null; };
      const pts = []; let prevRoom = null;
      for (const w of route) {
        if (Array.isArray(w)) { pts.push(w); prevRoom = null; continue; }
        if (w.startsWith('life:')) { const L = window.__life.life(+w.slice(5)), q = L.floor(0.3, 2.2); pts.push([q.x, q.z, L.y]); continue; }
        const r = room(w); if (prevRoom) { const d = door(prevRoom, w); if (d) pts.push(d); }
        pts.push(mid(r)); prevRoom = w;
      }
      const seg = []; let len = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); seg.push([a, c, len, l]); len += l; }
      const at = s => { for (const [a, c, s0, l] of seg) if (s <= s0 + l || c === pts[pts.length - 1]) { const k = l ? Math.min(1, Math.max(0, (s - s0) / l)) : 1; return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k, Math.atan2(c[0] - a[0], c[1] - a[1])]; } };
      const frame = () => new Promise(res => requestAnimationFrame(res));
      // stand at the start a while (what it builds is not counted), then drive, then wait at the end for the last of it
      const s0 = at(0); v.place(s0[0], s0[1], s0[3], s0[2] + 0.05);
      for (let i = 0; i < 40; i++) { v.place(s0[0], s0[1], s0[3], s0[2] + 0.05); await frame(); }
      await new Promise(res => setTimeout(res, 6000));
      for (const k in B.builds) delete B.builds[k];
      B.on = true; const rooms = [];
      const t0 = performance.now();
      for (;;) {
        const s = (performance.now() - t0) / 1000 * SPEED, q = at(Math.min(s, len));
        v.place(q[0], q[1], q[3], q[2] + 0.05); if (v.vel) v.vel.set(0, 0, 0);
        if (G.roomId && rooms[rooms.length - 1] !== G.roomId) rooms.push(G.roomId);
        await frame(); if (s >= len) break;
      }
      const t1 = performance.now(); while (performance.now() - t1 < 5000) { await frame(); }
      B.on = false; if (B.cur) B.frames.push(B.cur);
      const F = B.frames.slice(1), work = F.filter(f => f.work > 0);
      const worst = F.reduce((m, f) => (f.work > m.work ? f : m), { work: 0, by: {} });
      const maxShows = F.reduce((m, f) => Math.max(m, Object.keys(f.by).length), 0);
      const longest = F.reduce((m, f) => Math.max(m, f.dt || 0), 0), longestW = work.reduce((m, f) => Math.max(m, f.dt || 0), 0);
      const dts = F.map(f => f.dt || 0).sort((a, b) => a - b);
      const lives = window.__life.list().filter(l => l.made === true).map(l => l.id);
      return { rooms, frames: F.length, medFrame: dts[dts.length >> 1], longest, longestW, maxWork: worst.work, worstBy: worst.by, maxShows, framesWithWork: work.length, over6: work.filter(f => f.work > 6).length, builds: B.builds, built: lives.length };
    }, ROUTES[name], SPEED);
    await b.close();
    const f = x => Math.round(x * 10) / 10;
    console.log(JSON.stringify({ run, route: name, maxWork: f(r.maxWork), worstBy: Object.fromEntries(Object.entries(r.worstBy).map(([k, x]) => [k, f(x)])), maxShows: r.maxShows, longest: f(r.longest), longestWithWork: f(r.longestW), medFrame: f(r.medFrame), framesWithWork: r.framesWithWork, over6: r.over6, rooms: r.rooms.join('>'),
      builds: Object.fromEntries(Object.entries(r.builds).map(([k, x]) => [k, { build: f(x.build), slices: x.slices, maxSlice: f(x.maxSlice), maxFrame: f(x.maxFrame || 0), total: f(x.total) }])), errs: errs.slice(0, 4) }));
    (all[name] || (all[name] = [])).push(r);
  }
}
for (const [name, rs] of Object.entries(all)) {
  console.log(`MEDIAN ${name} over ${rs.length}: most build work in a frame ${med(rs.map(r => r.maxWork)).toFixed(1)} ms, most shows in a frame ${med(rs.map(r => r.maxShows))}, longest frame ${med(rs.map(r => r.longest)).toFixed(0)} ms, longest frame with build work ${med(rs.map(r => r.longestW)).toFixed(0)} ms, median frame ${med(rs.map(r => r.medFrame)).toFixed(1)} ms`);
}
