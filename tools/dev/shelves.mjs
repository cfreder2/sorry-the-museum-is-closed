#!/usr/bin/env node
// The shelving that can be knocked over (src/shelves.js), driven headless: boot, stills, scripted runs, films and frame cost.
//   node tools/dev/shelves.mjs <port> <outdir> <what> [...] [--film] [--tag=after] [--v]
// what: boot        errors, counts, and what it costs to be in the room (triangles, draw calls)
//       stills      the room's look, from the aisle and close up (named <tag>-...)
//       rock        drive slowly into a unit (it rocks, things are shaken off), then fast (it goes over)
//       domino      the longest run, from its first unit
//       jump        a jump through an empty bottom bay (counted as a trick, said on screen)
//       scatter     a jump through a loaded bottom bay: the stock blown out and settling
//       reload      a domino, then the page reloaded: everything where it fell
//       perf        phone view (390x844, 4x slower CPU): coming into the room, at rest in it, during the biggest domino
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
p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || (m.type() === 'warning' && /shelves|loose|plan:|visible/.test(t))) && !/artic\.edu|Failed to load resource|supabase/i.test(t)) errs.push(m.type() + ' ' + t.slice(0, 300)); });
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
    await p.evaluate(async () => { const G = window.__ah; G.vehicle.place(156.05, 160, 0, 0.05); G.testInput = null; await new Promise(r => setTimeout(r, 5000)); });
    const before = await p.evaluate(() => { const P = window.__P; return { units: P.units().filter(u => u.th), moved: P.L.stockState().length, sample: P.L.stockState().slice(0, 3), kept: !!localStorage.getItem('after-hours.shelves'), blocks: P.S.added.filter(o => o.y1 > -1).length }; });
    await hud(false); await eye(cam[0], cam[1]); await shot('reload-1-before'); await hud(true);
    await boot(true);
    const after = await p.evaluate(() => { const P = window.__P; return { units: P.units().filter(u => u.th), moved: P.L.stockState().length, sample: P.L.stockState().slice(0, 3), blocks: P.S.added.filter(o => o.y1 > -1).length }; });
    await hud(false); await eye(cam[0], cam[1]); await shot('reload-2-after'); await hud(true);
    console.log('== reload: before', JSON.stringify(before)); console.log('== reload: after ', JSON.stringify(after));
    console.log('== reload: units', JSON.stringify(before.units) === JSON.stringify(after.units) ? 'the same' : 'DIFFER', '· stock', JSON.stringify(before.sample) === JSON.stringify(after.sample) && before.moved === after.moved ? 'the same' : 'DIFFERS');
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
    await p.evaluate(() => { const P = window.__P, t = window.__own = { s: [], l: [] }; for (const [o, k] of [[P.S, 's'], [P.L, 'l']]) { const f = o.update; o.update = function (...a) { const t0 = performance.now(); const r = f.apply(this, a); t[k].push(performance.now() - t0); return r; }; } });
    const own = () => p.evaluate(() => { const t = window.__own, q = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? { med: +s[s.length >> 1].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), worst: +s[s.length - 1].toFixed(2) } : null; }, r = { shelves: q(t.s), loose: q(t.l) }; t.s.length = t.l.length = 0; return r; });
    await own();
    console.log('== perf rest:', JSON.stringify(await measure(5000)), 'own work ms', JSON.stringify(await own()));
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
