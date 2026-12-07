#!/usr/bin/env node
// The shelving that can be knocked over (src/shelves.js), driven headless: boot, stills, scripted runs, films and frame cost.
//   node tools/dev/shelves.mjs <port> <outdir> <what> [...] [--film] [--tag=after] [--v]
// what: boot        errors, counts, and what it costs to be in the room (triangles, draw calls)
//       stills      the room's look, from the aisle and close up (named <tag>-...)
//       rock        drive slowly into a unit (it rocks, things are shaken off), then fast (it goes over)
//       domino      the longest run, from its first unit
//       jump        a jump through an empty bottom bay (counted as a trick, said on screen)
//       scatter     a jump through a loaded bottom bay: the stock blown out and settling
//       reload      a domino and what is on wheels sent rolling, then the page reloaded: everything where it fell
//       perf        phone view (390x844, 4x slower CPU): coming into the room, at rest in it, with everything on wheels rolling,
//                   during the biggest domino
//       stuck       the toy trapped (the owner, 2026-12-08): landing on units at the walls, jumping at them, a unit toppled
//                   onto it, driving under a leaning one into the wall, landing on a fallen one; each try driven to get out
//                   and failed if the toy is ever 3 cm into a wall, the camera out of the room, or the toy left inside
//                   something (--tries=N, --kinds=land,jump,topple,lean,landfallen, --from=N)
//   what is on wheels, and the crates and pallets (src/carts.js):
//       carts       what there is, how heavy, stills of each kind
//       feel        one of each kind set down in the aisle and hit at 3 and 6 m/s: how far it goes, rocks, goes over
//       cage        the lightest roll cage pushed by the toy into the first unit of the longest run (CART CRASH!)
//       jack        the pallet truck nudged, then hit fast (--only=jack-nudge,jack-fast)
//       crate       a crate with a crate on it hit slowly, then hard: the top one comes off (--only=crate-slow,crate-topple)
//       door        everything on wheels sent at the doorway from Gallery 161: is the way in, and the aisle, still open?
// --film: each run is played twice on a stepped clock (30 frames a game second) with the same dice, filmed from the chase
// camera and from a camera standing in the room; frames to <outdir>/frames, films (mp4) to <outdir>.
// Serve the repo first: python3 tools/dev/serve.py <port> .   (ffmpeg: $FFMPEG, or ~/Desktop/Avara-trailer/ffmpeg)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const FF = process.env.FFMPEG || path.join(os.homedir(), 'Desktop/Avara-trailer/ffmpeg');
const puppeteer = (await import(PUP)).default;
const args = process.argv.slice(2), flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const [port, out, ...what] = args.filter(a => !a.startsWith('--'));
fs.mkdirSync(out, { recursive: true });
const phone = what.includes('perf');
const b = await puppeteer.launch({ headless: 'new', protocolTimeout: 1800000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
const p = await b.newPage();
if (phone) await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); else await p.setViewport({ width: 960, height: 540 });
p.on('pageerror', e => errs.push('PAGE ' + String(e).slice(0, 300)));
p.on('console', async m => { let t = m.text(); if (m.type() === 'error' && /JSHandle/.test(t)) try { t = (await Promise.all(m.args().map(a => a.evaluate(x => (x && x.stack) || String(x))))).join(' '); } catch {} if ((m.type() === 'error' || (m.type() === 'warning' && /shelves|loose|carts|plan:|visible/.test(t))) && !/artic\.edu|Failed to load resource|supabase/i.test(t)) errs.push(m.type() + ' ' + t.slice(0, 300)); });
await p.setRequestInterception(true); p.on('request', q => (/supabase/.test(q.url()) ? q.abort() : q.continue()));
// each frame's own work (the frame function, then gl.finish), its draw calls and triangles (all of its passes)
await p.evaluateOnNewDocument(() => { window.__ft = []; window.__fc = []; window.__fq = []; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { const r0 = window.__ah && window.__ah.renderer; if (r0) { r0.info.autoReset = false; r0.info.reset(); } const t0 = performance.now(); cb(t); const G = window.__ah, r = G && G.renderer; if (r && window.__ftOn) { r.getContext().finish(); window.__ft.push(performance.now() - t0); window.__fc.push(r.info.render.calls); window.__fq.push(r.info.render.triangles); } }); });
// a fresh game (once: a reload keeps what was kept)
await p.evaluateOnNewDocument(() => { if (!sessionStorage.getItem('kept')) { try { localStorage.clear(); localStorage.setItem('after-hours.controls-seen', '1'); } catch {} sessionStorage.setItem('kept', '1'); } });
async function boot(reload) {
  const t0 = Date.now();
  if (reload) await p.reload({ waitUntil: 'domcontentloaded', timeout: 300000 }); else await p.goto(`http://127.0.0.1:${port}/?mode=explore&saved&noopen&nofps`, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction('window.__ah && window.__ah.state === "play"', { timeout: 600000, polling: 500 });
  console.log(reload ? 'reloaded in' : 'booted in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await p.evaluate(async () => { window.__ah.set.guards = false; window.__P = await import('/tools/dev/shelves-page.js'); });
  await sleep(2500);
}
await boot(false);
const shot = async name => { await p.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 85 }); };
const eye = async (at, look, ms = 1800) => { await p.evaluate((at, look) => { window.__ah.testEye = { at, look }; }, at, look); if (ms) await sleep(ms); };
const hud = async on => p.evaluate(on => { let s = document.getElementById('__hh'); if (!on) { if (!s) { s = document.createElement('style'); s.id = '__hh'; s.textContent = 'body > *:not(#view) { visibility: hidden !important; }'; document.head.appendChild(s); } } else if (s) s.remove(); }, on);

const info = await p.evaluate(() => { const G = window.__ah, P = window.__P; return { units: P.S.units.length, stock: P.L.stock.length, kinds: P.L.stockMeshes.length, frameTris: P.S.tris, stockTris: P.L.stockMeshes.reduce((n, m) => n + m.geometry.attributes.position.count / 3 * m.count, 0), perKind: Object.fromEntries(P.L.stockMeshes.map(m => [m.name.slice(8), m.geometry.attributes.position.count / 3])), initMs: +P.S.initMs.toFixed(1), geoMs: +(P.S.geoMs || 0).toFixed(1), stockMs: +P.L.stockMs.toFixed(1), arts: G.museum.arts.filter(a => a.room === 'B1-riceW').length, runs: P.runs().length, falls: P.S.units.map(u => u.fall.map(Number).join('')).join(' ') }; });
console.log(JSON.stringify(info));

// ---- a run, played and (with --film) filmed from two cameras ----
// `set` (source of a function run in the page) puts the toy where it starts and says how it is driven; frames: how long, at
// 30 a second; cam: [at, look] for the camera standing in the room.
async function play(name, set, frames, cam, o = {}) {
  const takes = flags.film ? [['chase', null], ['room', cam]] : [['run', null]];
  let res = null;
  for (const [view, c] of takes) {
    const dir = path.join(out, 'frames', name + '-' + view); if (flags.film) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
    await p.evaluate(async (set, seed, c) => { const P = window.__P, G = window.__ah; P.fresh(); if (G.words) G.words.clear(); await P.hand(true); P.seed(seed); (0, eval)('(' + set + ')')(P, G); G.testEye = c ? { at: c[0], look: c[1] } : null; if (!c && G.shell && G.shell.chase) G.shell.chase(); for (let i = 0; i < 3; i++) P.step(0.0001); }, set, o.seed || 11, c);
    await hud(view === 'chase');
    const log = [];
    for (let f = 0; f < frames; f++) {
      const s = await p.evaluate((f, every) => { const P = window.__P; P.tick(); return f % every === 0 ? { f, car: P.car(), units: P.units().filter(u => u.state !== 'rest' || u.th), stock: P.stock() } : null; }, f, o.every || 15);
      if (s) log.push(s);
      if (flags.film) await p.screenshot({ path: path.join(dir, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 88 });
    }
    res = await p.evaluate(async () => { const P = window.__P, G = window.__ah, r = { units: P.units().filter(u => u.state !== 'rest' || u.th), stock: P.stock(), hits: P.S.hits.slice(-4), tricks: P.S.tricks || 0, words: G.words ? G.words.log.slice(-4).map(e => e.text) : [], dropped: G.words ? G.words.dropped.slice(-3).map(e => e.text + ' (' + e.why + ')') : [] }; P.stop(); P.unseed(); await P.hand(false); P.release(); return r; });
    res.log = log;
    if (flags.film) { const mp4 = path.join(out, `${name}-${view}.mp4`); execFileSync(FF, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4]); fs.rmSync(dir, { recursive: true, force: true }); console.log('  film', mp4); }      // (the frames go once the film is made)
    await hud(true);
  }
  return res;
}
const show = (name, r) => { console.log(`== ${name}: ${JSON.stringify({ units: r.units, stock: r.stock, hits: r.hits, tricks: r.tricks, words: r.words, dropped: r.dropped })}`); if (flags.v) for (const l of r.log) console.log('   ', JSON.stringify(l)); };

// the runs, as the page knows them: for each, its first unit's bays, which are empty on the bottom deck, and which have a
// clear run-up from the open floor before it
const R = await p.evaluate(() => {
  const P = window.__P, out = [];
  for (const r of P.runs()) {
    const u = P.unit(r[0]), bays = [], empty = P.emptyBays(r[0]);
    for (let k = 0; k < u.bays; k++) { const bw = u.w / u.bays, uc = -u.w / 2 + (k + 0.5) * bw, x = u.x + u.ux * uc; bays.push({ k, x, empty: empty.some(e => e.b === k), clear: P.clear(x, u.lo - 3.6, x, u.lo - 0.1) }); }
    out.push({ run: r, n: r.length, falls: r.every(i => P.unit(i).fall[1]), x: u.x, lo: u.lo, w: u.w, bays, side: u.x < 156 ? -1 : 1 });
  }
  return out;
});
const roomCam = (r, back = 2.6, ahead = 3.5) => [[r.side < 0 ? 156.4 : 155.7, 1.75, r.lo - back], [r.x, 0.6, r.lo + ahead]];
const usable = R.filter(q => q.falls && q.bays.some(b => b.clear)).sort((a, b) => b.n - a.n);

for (const w of what) {
  if (w === 'stills') {
    const tag = flags.tag || 'after';
    await hud(false); await p.evaluate(() => { window.__ah.vehicle.place(156.05, 158, 0, 0.05); }); await sleep(1500);
    for (const [name, x, z, lx, lz, h] of [['riceW-aisle-north', 156.05, 160, 156.05, 190, 1.2], ['riceW-side-low', 154.3, 157.0, 154.3, 167, 0.5], ['riceW-across', 157.5, 182, 153, 186, 1.6], ['riceW-close', 155.6, 176.3, 153.4, 178.6, 1.0], ['riceW-bay', 154.6, 172.9, 153.6, 175.3, 0.9], ['riceW-casts', 156.9, 181.0, 158.6, 179.0, 1.15]]) {
      await eye([x, h, z], [lx, h - 0.15, lz]); await shot(`${tag}-${name}`);
    }
    await p.evaluate(() => { window.__ah.testEye = null; }); await hud(true);
  }
  if (w === 'boot') {
    const r = await p.evaluate(async () => {
      const G = window.__ah; G.vehicle.place(156.05, 160, 0, 0.05); await new Promise(r => setTimeout(r, 2500));
      window.__ft.length = window.__fc.length = window.__fq.length = 0; window.__ftOn = true; await new Promise(r => setTimeout(r, 3000)); window.__ftOn = false;
      const s = a => a.slice().sort((p, q) => p - q), t = s(window.__ft);
      return { ms: +t[t.length >> 1].toFixed(1), calls: s(window.__fc)[window.__fc.length >> 1], tris: s(window.__fq)[window.__fq.length >> 1], room: G.roomId };
    });
    console.log('in the room:', JSON.stringify(r));
  }
  if (w === 'rock') {
    const r = usable[0], bay = r.bays.find(b => b.clear);
    console.log('rock: run', r.run.join(','), 'bay', bay.k);
    const set = (v0, th) => `(P, G) => P.drive({ x: ${bay.x}, z: ${r.lo - 1.4}, yaw: 0, v0: ${v0}, th: ${th} })`;
    show('rock slow', await play('rock-slow', set(2.4, 0.2), 105, roomCam(r, 2.2, 2)));
    show('rock fast', await play('rock-fast', set(6.6, 0.15), 150, roomCam(r, 2.2, 3)));
  }
  if (w === 'domino') {
    const r = usable[0], bay = r.bays.find(b => b.clear);
    console.log('domino: run', r.run.join(','));
    show('domino', await play('domino', `(P, G) => P.drive({ x: ${bay.x}, z: ${r.lo - 2.4}, yaw: 0, v0: 6.8, th: 0.1 })`, 220, [[r.side < 0 ? 156.9 : 155.2, 2.2, r.lo - 1.5], [r.x, 0.4, r.lo + 6]]));
  }
  if (w === 'jump') {
    const r = R.find(q => q.bays.some(b => b.clear && b.empty)), bay = r.bays.find(b => b.clear && b.empty);
    console.log('jump: unit', r.run[0], 'bay', bay.k);
    show('jump', await play('jump', `(P, G) => P.drive({ x: ${bay.x}, z: ${r.lo - 3.2}, yaw: 0, v0: 4.6, th: 0.8, jump: p => p.z > ${r.lo - 0.8} && p.z < ${r.lo} })`, 60, [[r.x + (r.side < 0 ? 2.4 : -2.4), 0.55, r.lo + 0.25], [r.x - (r.side < 0 ? 1 : -1) * 0.3, 0.35, r.lo + 0.25]]));
  }
  if (w === 'scatter') {
    const r = R.find(q => q.bays.some(b => b.clear && !b.empty)), bay = r.bays.find(b => b.clear && !b.empty);
    console.log('scatter: unit', r.run[0], 'bay', bay.k);
    show('scatter', await play('scatter', `(P, G) => P.drive({ x: ${bay.x}, z: ${r.lo - 3.4}, yaw: 0, v0: 6.2, th: p => (p.z < ${r.lo} ? 0.9 : -0.6), jump: p => p.z > ${r.lo - 0.85} && p.z < ${r.lo} })`, 120, [[r.x + (r.side < 0 ? 2.6 : -2.6), 1.2, r.lo + 1.6], [r.x, 0.2, r.lo + 0.4]]));
  }
  if (w === 'reload') {
    const r = usable[1] || usable[0], bay = r.bays.find(b => b.clear), cam = roomCam(r, 2.4, 3);
    console.log('reload: run', r.run.join(','));
    show('before reload', await play('reload', `(P, G) => P.drive({ x: ${bay.x}, z: ${r.lo - 2.4}, yaw: 0, v0: 6.8, th: 0.1 })`, 240, cam));
    // the toy out of the way; everything comes to rest and is kept
    await p.evaluate(async () => { const G = window.__ah, P = window.__P; G.vehicle.place(156.05, 160, 0, 0.05); G.testInput = null; if (G.carts) for (const b of P.bodies()) if (b.kind === 'cart' || b.kind === 'cage') P.kick(b.i, (156.05 - b.x) * 0.8, 1.2, 0.5); await new Promise(r => setTimeout(r, 6000)); });      // (and what is on wheels sent rolling, to be kept too)
    const before = await p.evaluate(() => { const P = window.__P; return { units: P.units().filter(u => u.th), moved: P.L.stockState().length, sample: P.L.stockState().slice(0, 3), kept: !!localStorage.getItem('after-hours.shelves'), blocks: P.S.added.filter(o => o.y1 > -1).length, carts: window.__ah.carts ? window.__ah.carts.state() : null }; });
    await hud(false); await eye(cam[0], cam[1]); await shot('reload-1-before'); await hud(true);
    await boot(true);
    const after = await p.evaluate(() => { const P = window.__P; return { units: P.units().filter(u => u.th), moved: P.L.stockState().length, sample: P.L.stockState().slice(0, 3), blocks: P.S.added.filter(o => o.y1 > -1).length, carts: window.__ah.carts ? window.__ah.carts.state() : null }; });
    await hud(false); await eye(cam[0], cam[1]); await shot('reload-2-after'); await hud(true);
    console.log('== reload: before', JSON.stringify(before)); console.log('== reload: after ', JSON.stringify(after));
    console.log('== reload: units', JSON.stringify(before.units) === JSON.stringify(after.units) ? 'the same' : 'DIFFER', '· stock', JSON.stringify(before.sample) === JSON.stringify(after.sample) && before.moved === after.moved ? 'the same' : 'DIFFERS', '· carts', before.carts && before.carts.length ? (JSON.stringify(before.carts) === JSON.stringify(after.carts) ? `the same (${before.carts.length} moved)` : 'DIFFER') : 'none moved');
  }
  // ---- what can be pushed about (src/carts.js) ----
  if (w === 'carts') {
    const bs = await p.evaluate(() => window.__P.bodies());
    const by = {}; for (const b of bs) (by[b.kind] || (by[b.kind] = [])).push(b.M);
    console.log('== carts:', bs.length, 'bodies ·', Object.entries(by).map(([k, ms]) => `${k} ${ms.length} (m ${Math.min(...ms)}-${Math.max(...ms)})`).join(' · '));
    console.log('   tris', await p.evaluate(() => Math.round(window.__ah.carts.tris)), 'meshes', await p.evaluate(() => window.__ah.carts.meshes.length));
    if (flags.v) for (const b of bs) console.log('   ', JSON.stringify(b));
    await hud(false);
    for (const kind of ['cage', 'jack', 'crate', 'dolly', 'pallets']) {
      const b = bs.find(q => q.kind === kind); if (!b) continue;
      const side = b.x < 156 ? 1 : -1;
      await p.evaluate((x, z) => { window.__ah.vehicle.place(x, z, 0, 0.05); }, 156.05, b.z - 2);
      await eye([b.x + side * 2.2, 1.5, b.z - 2.2], [b.x, 0.5, b.z]); await shot(`${flags.tag || 'carts'}-${kind}`);
    }
    await p.evaluate(() => { window.__ah.testEye = null; }); await hud(true);
  }
  // a roll cage, pushed by the toy down the floor before a run of shelving, into its first unit (and on down the row)
  if (w === 'cage') {
    const r = usable[0], bay = r.bays.find(b => b.clear), bs = await p.evaluate(() => window.__P.bodies());
    const cage = bs.filter(b => b.kind === 'cage').sort((a, b) => a.M - b.M)[0];
    console.log('cage: body', cage.i, 'm', cage.M, 'into run', r.run.join(','));
    const set = `(P, G) => { P.putBody(${cage.i}, ${bay.x}, ${r.lo - 1.3}, 0); P.drive({ x: ${bay.x}, z: ${r.lo - 3.0}, yaw: 0, v0: 3.5, th: 1 }); }`;
    const res = await play('cage', set, +(flags.frames || 150), [[r.x + (r.side < 0 ? 1.3 : -1.3), 2.7, r.lo - 4.2], [r.x, 0.5, r.lo + 0.9]]);
    show('cage', res);
    console.log('   after:', JSON.stringify(await p.evaluate(i => window.__P.bodies()[i], cage.i)), 'crashes', await p.evaluate(() => window.__ah.carts.crashes || 0), 'over', JSON.stringify(await p.evaluate(() => window.__ah.carts.log.slice(-3))));
  }
  // the pallet truck, nudged slowly and then hit fast: how far it goes, how far it turns
  if (w === 'jack') {
    const bs = await p.evaluate(() => window.__P.bodies()), j = bs.find(b => b.kind === 'jack' || b.kind === 'lift');
    if (!j) console.log('jack: none'); else for (const [name, v0] of [['jack-nudge', 1.6], ['jack-fast', 7.5]].filter(([n]) => !flags.only || flags.only.split(',').includes(n))) {
      const a = await p.evaluate(i => window.__P.approach(i, 2.4), j.i), sx = a.sx, sz = a.sz, yaw = a.yaw, dir = [+Math.sin(yaw).toFixed(2), +Math.cos(yaw).toFixed(2)];
      const res = await play(name, `(P, G) => P.drive({ x: ${sx}, z: ${sz}, yaw: ${yaw}, v0: ${v0}, th: ${v0 > 3 ? 0.6 : 0.1} })`, 75, [[j.x + (j.x > 156 ? -2.2 : 2.2), 1.3, j.z - 2.2], [j.x, 0.3, j.z]]);
      const after = await p.evaluate(i => window.__P.bodies()[i], j.i);
      console.log(`== ${name}: hit at ${v0} m/s from ${dir} · moved ${(Math.hypot(after.x - j.x, after.z - j.z) * 100).toFixed(1)} cm, turned ${((after.yaw - j.yaw) * 180 / Math.PI).toFixed(1)} deg, tip ${after.tip}`);
    }
  }
  // a crate with a crate on it, hit hard: the top one comes off
  if (w === 'crate') {
    const bs = await p.evaluate(() => window.__P.bodies()), top = bs.find(b => b.kind === 'top'), low = top && bs[top.i - 1];
    if (!top) console.log('crate: no stack'); else for (const [name, v0] of [['crate-slow', 1.2], ['crate-topple', 7.5]].filter(([n]) => !flags.only || flags.only.split(',').includes(n))) {
      const ap = await p.evaluate(i => window.__P.approach(i, 2.6), low.i);
      const res = await play(name, `(P, G) => P.drive({ x: ${ap.sx}, z: ${ap.sz}, yaw: ${ap.yaw}, v0: ${v0}, th: ${v0 > 3 ? 1 : 0.15} })`, 90, [[low.x + (low.x > 156 ? -2.4 : 2.4), 1.5, low.z - 2.4], [low.x, 0.5, low.z]]);
      const a = await p.evaluate(i => window.__P.bodies().slice(i - 1, i + 1), top.i);
      console.log(`== ${name}: hit at ${v0} m/s · lower moved ${(Math.hypot(a[0].x - low.x, a[0].z - low.z) * 100).toFixed(0)} cm · top ${a[1].y > 0.05 ? 'still on it' : a[1].lying ? 'off, on its side' : 'off, upright'} (y ${a[1].y})`);
    }
  }
  // the feel of each kind: one of each, hit square at 3 and at 6 m/s; how far it goes
  if (w === 'feel') {
    const bs = await p.evaluate(() => { window.__P.fresh(); return window.__P.bodies(); }), seen = new Set();
    for (const b of bs) {
      if (seen.has(b.kind + (b.kind === 'cage' ? (b.load ? 'L' : 'E') : '')) || b.kind === 'top') continue; seen.add(b.kind + (b.kind === 'cage' ? (b.load ? 'L' : 'E') : ''));
      const out = [];
      for (const v0 of [3, 6]) {
        const r = await p.evaluate(async (b, v0) => {
          const P = window.__P, G = window.__ah; P.fresh(); await P.hand(true);
          // (set down in the open, in the aisle down the middle, square to it, and hit from behind: how far it goes on its own)
          let z0 = null; for (let z = 160; z < 225 && z0 == null; z += 0.5) if (!P.way(156.05, z - 2.6, 156.05, z + 9, 0.6, b.i)) z0 = z;
          if (z0 == null) return null; P.putBody(b.i, 156.05, z0, 0); const a = { sx: 156.05, sz: z0 - b.hd - 2.0, yaw: 0 };
          P.drive({ x: a.sx, z: a.sz, yaw: a.yaw, v0, th: 0 }); const s0 = P.bodies()[b.i];
          let maxTip = 0; for (let f = 0; f < 150; f++) { P.tick(); maxTip = Math.max(maxTip, G.carts.bodies[b.i].tip); if (f === 20) P.stop(); }
          const e = P.bodies()[b.i]; P.release(); return { moved: +Math.hypot(e.x - s0.x, e.z - s0.z).toFixed(2), turned: +((e.yaw - s0.yaw) * 57.3).toFixed(0), tip: +maxTip.toFixed(2), lying: e.lying };
        }, b, v0);
        out.push(`${v0} m/s: ${r ? `${r.moved} m${r.turned ? `, turned ${r.turned} deg` : ''}${r.tip > 0.02 ? `, rocked ${(r.tip * 57.3).toFixed(0)} deg` : ''}${r.lying ? ', went over' : ''}` : 'no clear run at it'}`);
      }
      console.log(`== feel ${b.kind}${b.kind === 'cage' ? (b.load ? ' laden ' + b.load : ' empty') : ''} (m ${b.M}): ${out.join(' · ')}`);
    }
    await p.evaluate(async () => { await window.__P.hand(false); });
  }
  // everything on wheels sent at the doorway from Gallery 161 and along the aisle; then: is the way in, and down the aisle, open?
  if (w === 'door') {
    const r = await p.evaluate(async () => {
      const P = window.__P, G = window.__ah, R = G.plan.byId['B1-riceW'], d = G.plan.doorsOf(R.id).find(q => q.x0 >= R.x1 - 0.1), dz = (d.z0 + d.z1) / 2;
      P.fresh(); await P.hand(true); G.vehicle.place(156.05, 200, 0, 0.05);
      for (const b of P.bodies()) { if (!['cage', 'cart', 'dolly', 'tables', 'pallets'].includes(b.kind)) continue; const tx = R.x1 - 0.5, tz = dz + (Math.random() - 0.5) * 2, l = Math.hypot(tx - b.x, tz - b.z); P.kick(b.i, (tx - b.x) / l * 4, (tz - b.z) / l * 4, (Math.random() - 0.5)); }
      for (let f = 0; f < 600; f++) P.step();
      const blocked = [P.way(R.x1 - 0.23, dz, 156.05, dz, 0.22), P.way(156.05, R.z0 + 1, 156.05, R.z1 - 1, 0.22)];
      // and the aisle as the toy would take it: is there a way past each thing in it?
      let worst = 9; for (let z = R.z0 + 1; z < R.z1 - 1; z += 0.1) { let open = 0, best = 0; for (let x = 154.6; x <= 157.5; x += 0.05) { open = P.way(x, z, x, z, 0.21) ? 0 : open + 0.05; best = Math.max(best, open); } worst = Math.min(worst, best); }      // (the widest way past, at the narrowest place: wider than 0 is a way through)
      const near = P.bodies().filter(b => Math.abs(b.x - R.x1) < 2 && Math.abs(b.z - dz) < 2).map(b => b.kind + ' ' + b.i + ' at ' + b.x + ',' + b.z);
      await P.hand(false); return { door: [d.x0, d.z0, d.z1], doorWay: blocked[0], aisleLine: blocked[1], narrowestAisleGap: +worst.toFixed(2), byTheDoor: near };
    });
    console.log('== door:', JSON.stringify(r));
  }
  if (w === 'stuck') {
    // the toy trapped (the owner, 2026-12-08): every way it used to get stuck, many times over, each driven to get out. A try
    // fails if the toy is ever more than 3 cm into a wall, if the camera is ever outside the room, or if the toy is still inside
    // something at the end; the longest it was inside something on the way is said too. (--tries=N each, --kinds=a,b)
    const kinds = (flags.kinds || 'land,jump,topple,lean,landfallen').split(','), N = +(flags.tries || 12), all = [];
    await p.evaluate(async () => { const G = window.__ah; await window.__P.hand(true); G.testEye = null; if (G.shell && G.shell.chase) G.shell.chase(); });
    for (const kind of kinds) {
      const rs = [];
      for (let n = +(flags.from || 0); n < N; n++) rs.push(await p.evaluate((kind, n) => window.__P.trapTry(kind, n), kind, n));
      const bad = rs.filter(r => r.wallFrames || r.camFrames || r.insideAtEnd);
      console.log(`== stuck ${kind}: ${rs.length} tries · in a wall ${rs.filter(r => r.wallFrames).length} (deepest ${Math.max(...rs.map(r => r.deepWall))} m) · camera out ${rs.filter(r => r.camFrames).length} · still inside at the end ${rs.filter(r => r.insideAtEnd).length} · longest inside ${Math.max(...rs.map(r => r.longestInside))} s`);
      for (const r of (flags.v ? rs : bad).slice(0, 6)) console.log('   ', JSON.stringify(r));
      all.push(...rs);
    }
    await p.evaluate(async () => { const P = window.__P; P.release(); await P.hand(false); });
    console.log(`== stuck all: ${all.length} tries, ${all.filter(r => r.wallFrames || r.camFrames || r.insideAtEnd).length} failed`);
  }
  if (w === 'perf') {
    const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: +(flags.cpu || 4) });
    const measure = async ms => p.evaluate(async ms => { window.__ft.length = window.__fc.length = window.__fq.length = 0; window.__ftOn = true; await new Promise(r => setTimeout(r, ms)); window.__ftOn = false; const s = a => a.slice().sort((p, q) => p - q), t = s(window.__ft); return { frames: t.length, ms: +t[t.length >> 1].toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1), worst: +t[t.length - 1].toFixed(1), calls: s(window.__fc)[window.__fc.length >> 1], tris: s(window.__fq)[window.__fq.length >> 1] }; }, ms);
    const gpu = () => p.evaluate(() => { const r = window.__ah.renderer.info; return { prog: r.programs.length, geo: r.memory.geometries, tex: r.memory.textures }; });
    // coming into the room for the first time: the longest frame, and what was compiled or uploaded on the way
    await p.evaluate(() => { window.__ah.vehicle.place(170, 175, 0, 0.05); }); await sleep(4000);
    const was = await gpu();
    await p.evaluate(() => { window.__ah.vehicle.place(156.05, 168.5, Math.PI, 0.05); });
    const enter = await measure(2500), now = await gpu();
    console.log('== perf enter:', JSON.stringify(enter), `programs ${was.prog} -> ${now.prog}, geometries ${was.geo} -> ${now.geo}, textures ${was.tex} -> ${now.tex}`);
    await sleep(2000);
    // the shelving's own work each frame (src/shelves.js's update and src/loose.js's), timed apart from the rest of the frame
    await p.evaluate(() => { const P = window.__P, t = window.__own = { s: [], l: [], c: [] }; for (const [o, k] of [[P.S, 's'], [P.L, 'l'], [window.__ah.carts, 'c']]) { if (!o) continue; const f = o.update; o.update = function (...a) { const t0 = performance.now(); const r = f.apply(this, a); t[k].push(performance.now() - t0); return r; }; } });
    const own = () => p.evaluate(() => { const t = window.__own, q = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? { med: +s[s.length >> 1].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), worst: +s[s.length - 1].toFixed(2) } : null; }, r = { shelves: q(t.s), loose: q(t.l), carts: q(t.c) }; t.s.length = t.l.length = t.c.length = 0; return r; });
    await own();
    console.log('== perf rest:', JSON.stringify(await measure(5000)), 'own work ms', JSON.stringify(await own()));
    // what can be pushed about, on the move: every one on wheels and the pallets sent rolling at once (src/carts.js)
    if (await p.evaluate(() => !!window.__ah.carts)) {
      const n = await p.evaluate(() => { const P = window.__P; let n = 0; window.__ah.carts.peak = 0; for (const b of P.bodies()) if (['cage', 'cart', 'tables', 'dolly', 'pallets'].includes(b.kind)) { const a = Math.random() * 6.28; P.kick(b.i, Math.sin(a) * 2.5 + (156.05 - b.x) * 0.5, Math.cos(a) * 2.5, (Math.random() - 0.5) * 2); n++; } return n; });
      const mv = await measure(2500), ow2 = await own(), still = await p.evaluate(() => ({ moving: window.__ah.carts.awake.length, peak: window.__ah.carts.peak }));
      console.log(`== perf carts moving (${n} sent, ${still.peak} at most at once, ${still.moving} still going at the end):`, JSON.stringify(mv), 'own work ms', JSON.stringify(ow2));
    }
    // the biggest domino: the longest run, hit flat out
    const r = usable[0], bay = r.bays.find(b => b.clear);
    await p.evaluate((x, z) => { window.__P.drive({ x, z, yaw: 0, v0: 6.8, th: 0.1 }); }, bay.x, r.lo - 2.4);
    const dom = await measure(6000), ow = await own();
    const st = await p.evaluate(() => { const P = window.__P, s = P.stock(); P.stop(); P.release(); return { fallen: P.units().filter(u => Math.abs(u.th) > 0.5).length, ...s, peak: P.L.peak }; });
    console.log('== perf domino:', JSON.stringify(dom), JSON.stringify(st), 'own work ms', JSON.stringify(ow));
    await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
}
console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
await b.close();
