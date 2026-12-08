#!/usr/bin/env node
// What can be knocked about in the back rooms (src/knockables.js, src/carts.js, src/loose.js), driven headless.
//   node tools/dev/loose.mjs <port> <outdir> <what> [...] [--phone] [--film] [--tries=N] [--kinds=ram,wedge,under,pile,drop] [--v]
//                            [--room=ID] (trash, reload) [--max=N] (trash: at most N things rammed) [--rooms=ID,ID] (draws: stand in these instead; stuck: try only in these)
// what: boot     errors, and what there is: bodies by kind, rooms, meshes, how long it took to make
//       draws    draw calls and frame time (median, one in twenty) standing in the lobby and in the office cluster on B2,
//                and the knocking-about's own work each frame (src/carts.js and src/loose.js updates); --phone: 390x844, ?lowmem,
//                the CPU 4x slower
//       trash    an office trashed from the chase camera: desks rammed, the plants, the bins and the coat stands knocked over,
//                what was on the desks knocked off (stills to <outdir>; --film: a film too)
//       stuck    the toy trapped among what can be knocked about (rammed, wedged against a wall, under a desk that is shoved,
//                everything in a room sent at it, dropped onto one), each try driven to get out; failed if the toy is ever
//                3 cm into a wall, is still inside something at the end, never gets 0.3 m from where it was, or a doorway is
//                left under something heavy (--tries=N each kind, 20 by default: 5 kinds, 100 tries)
//       reload   an office trashed, then the page reloaded: everything back where it stood (nothing is kept)
//       robots   a crash (into a desk, and into the shelving) does not move the robots' quiet clock (src/telemetry.js lastAt)
// Serve the repo first: python3 tools/dev/serve.py <port> .   (ffmpeg: $FFMPEG, or ~/Desktop/Avara-trailer/ffmpeg)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const FF = process.env.FFMPEG || path.join(os.homedir(), 'Desktop/Avara-trailer/ffmpeg');
const puppeteer = (await import(PUP)).default;
const args = process.argv.slice(2), flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const [port, out, ...what] = args.filter(a => !a.startsWith('--'));
fs.mkdirSync(out, { recursive: true });
const phone = !!flags.phone;
const b = await puppeteer.launch({ headless: 'new', protocolTimeout: 1800000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errs = [];
const p = await b.newPage();
if (phone) await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); else await p.setViewport({ width: 960, height: 540 });
p.on('pageerror', e => errs.push('PAGE ' + String(e).slice(0, 300)));
p.on('console', async m => { let t = m.text(); if (m.type() === 'error' && /JSHandle/.test(t)) try { t = (await Promise.all(m.args().map(a => a.evaluate(x => (x && x.stack) || String(x))))).join(' '); } catch {} if ((m.type() === 'error' || (m.type() === 'warning' && /loose|carts|knock|plan:|visible/.test(t))) && !/artic\.edu|Failed to load resource|supabase/i.test(t)) errs.push(m.type() + ' ' + t.slice(0, 300)); });
await p.setRequestInterception(true); p.on('request', q => (/supabase/.test(q.url()) ? q.abort() : q.continue()));
await p.evaluateOnNewDocument(() => { window.__ft = []; window.__fc = []; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { const r0 = window.__ah && window.__ah.renderer; if (r0) { r0.info.autoReset = false; r0.info.reset(); } const t0 = performance.now(); cb(t); const G = window.__ah, r = G && G.renderer; if (r && window.__ftOn) { r.getContext().finish(); window.__ft.push(performance.now() - t0); window.__fc.push(r.info.render.calls); } }); });
await p.evaluateOnNewDocument(() => { if (!sessionStorage.getItem('kept')) { try { localStorage.clear(); localStorage.setItem('after-hours.controls-seen', '1'); } catch {} sessionStorage.setItem('kept', '1'); } });
async function boot(reload) {
  const t0 = Date.now();
  if (reload) await p.reload({ waitUntil: 'domcontentloaded', timeout: 300000 }); else await p.goto(`http://127.0.0.1:${port}/?mode=explore&saved&noopen${flags.fps ? '' : '&nofps'}${phone ? '&lowmem' : ''}`, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction('window.__ah && window.__ah.state === "play"', { timeout: 600000, polling: 500 });
  console.log(reload ? 'reloaded in' : 'booted in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await p.evaluate(async () => { window.__ah.set.guards = false; if (window.__ah.carts) window.__P = await import('/tools/dev/loose-page.js'); });
  await sleep(2500);
}
await boot(false);
const shot = async name => { await p.screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 85 }); };
const hud = async on => p.evaluate(on => { let s = document.getElementById('__hh'); if (!on) { if (!s) { s = document.createElement('style'); s.id = '__hh'; s.textContent = 'body > *:not(#view):not(#fps) { visibility: hidden !important; }'; document.head.appendChild(s); } } else if (s) s.remove(); }, on);
const has = await p.evaluate(() => !!(window.__P && window.__ah.carts.kept));      // (an older build, for a before and after: src/carts.js in the shelving store only)
if (has) console.log(JSON.stringify(await p.evaluate(() => window.__P.knocks())));
else console.log('(no knockables in this build: src/carts.js only)');

const measure = async ms => p.evaluate(async ms => { window.__ft.length = window.__fc.length = 0; window.__ftOn = true; await new Promise(r => setTimeout(r, ms)); window.__ftOn = false; const s = a => a.slice().sort((p, q) => p - q), t = s(window.__ft); return { frames: t.length, ms: +t[t.length >> 1].toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1), calls: s(window.__fc)[window.__fc.length >> 1] }; }, ms);
const own = () => p.evaluate(() => { const t = window.__own; if (!t) return null; const q = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? { med: +s[s.length >> 1].toFixed(3), p95: +s[Math.floor(s.length * 0.95)].toFixed(3), worst: +s[s.length - 1].toFixed(2) } : null; }, r = { carts: q(t.c), loose: q(t.l) }; t.c.length = t.l.length = 0; return r; });
const spots = { lobby: null, office: ['B2-36', 0.5, 0.75, 0], cluster: ['B2-35', 0.5, 0.2, 0], seminar: ['B2-190', 0.15, 0.5, Math.PI / 2] };
const named = flags.rooms ? String(flags.rooms).split(',') : null;
if (named) for (const id of named) spots[id] = [id, 0.5, 0.5, 0];      // (the middle of each room named, facing along +z)
async function standAt(name) {
  return p.evaluate((s, name) => { const G = window.__ah; let x, z, y = 0, yaw = 0; if (!s) { const L = G.plan.byId.lobby || G.plan.rooms.find(r => /lobby/i.test(r.id)); x = (L.x0 + L.x1) / 2; z = (L.z0 + L.z1) / 2; y = L.y; } else { const R = G.plan.byId[s[0]]; x = R.x0 + (R.x1 - R.x0) * s[1]; z = R.z0 + (R.z1 - R.z0) * s[2]; y = R.y; yaw = s[3]; } G.vehicle.place(x, z, yaw, y + 0.05); G.vehicle.vel.set(0, 0, 0); return { x: +x.toFixed(1), z: +z.toFixed(1), room: name }; }, spots[name], name);
}

for (const w of what) {
  if (w === 'boot') {
    const r = await p.evaluate(() => { const G = window.__ah; return { prog: G.renderer.info.programs.length, geo: G.renderer.info.memory.geometries }; });
    console.log('== boot', JSON.stringify(r));
  }
  if (w === 'draws') {
    const c = phone ? await p.createCDPSession() : null; if (c) await c.send('Emulation.setCPUThrottlingRate', { rate: +(flags.cpu || 4) });
    await p.evaluate(() => { const t = window.__own = { c: [], l: [] }, G = window.__ah; for (const [o, k] of [[G.carts, 'c'], [G.loose, 'l']]) { if (!o) continue; const f = o.update; o.update = function (...a) { const t0 = performance.now(); const r = f.apply(this, a); t[k].push(performance.now() - t0); return r; }; } });
    for (const name of named ? ['lobby', ...named] : ['lobby', 'office', 'cluster', 'seminar']) {
      const at = await standAt(name); await sleep(3500); await own();
      const m = await measure(4000), o = await own(), fps = await p.evaluate(() => { const e = document.getElementById('fps'); return e ? e.textContent : null; });
      console.log(`== draws ${phone ? 'phone' : 'desktop'} ${name}:`, JSON.stringify({ ...at, ...m, fps, own: o, room: await p.evaluate(() => window.__ah.roomId) }));
    }
    if (has) {      // everything in the office cluster on the move at once
      await standAt(named ? named[0] : 'office'); await sleep(1500);
      await p.evaluate(ids => { const P = window.__P, G = window.__ah; G.carts.peak = 0; for (const id of ids) for (const b of P.bodiesIn(id)) if (!b.rider) { const a = Math.random() * 6.28; P.kick(b.i, Math.sin(a) * 2.5, Math.cos(a) * 2.5, (Math.random() - 0.5) * 2); } }, named ? [named[0]] : ['B2-35', 'B2-36', 'B2-37']);
      await own(); const m = await measure(2500), o = await own();
      console.log(`== draws ${phone ? 'phone' : 'desktop'} all moving:`, JSON.stringify({ ...m, own: o, peak: await p.evaluate(() => window.__ah.carts.peak) }));
    }
    if (c) await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  if (w === 'trash' || w === 'reload') {
    const id = flags.room || 'B2-36';
    const info = await p.evaluate(id => ({ R: window.__P.room(id), list: window.__P.bodiesIn(id) }), id);
    console.log('trash', id, info.R.name, info.list.map(q => q.kind).join(','));
    // a route: from the doorway round the room, at each body in turn, fast; the drone takes what is on the desks
    await p.evaluate(async () => { const P = window.__P; P.fresh(); await P.hand(true); const G = window.__ah; if (G.shell && G.shell.chase) G.shell.chase(); });
    if (flags.film) { fs.rmSync(path.join(out, 'frames'), { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'frames'), { recursive: true }); }
    await hud(false);
    let f = 0;
    const TOPS = ['desk', 'ctable', 'mtable', 'cafetable', 'kidstable', 'taboret'];      // (what has things on it: the drone goes over these)
    let order = info.list.filter(q => !q.rider).sort((a, b) => TOPS.includes(b.kind) - TOPS.includes(a.kind));      // (the desks and tables first: what is on them comes off)
    if (flags.max && order.length > +flags.max) { const n = +flags.max, all = order; order = []; for (let i = 0; i < n; i++) order.push(all[Math.floor(i * all.length / n)]); }      // (at most N, spread over the kinds)
    for (const tgt of order) {
      const r = await p.evaluate((tgt, id) => {
        const G = window.__ah, R = G.plan.byId[id], v = G.vehicle, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;
        // start 2.4 m back from it towards the middle of the room (or wherever is clear), facing it
        let best = null; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, x = tgt.x + Math.sin(a) * 2.4, z = tgt.z + Math.cos(a) * 2.4; if (x < R.x0 + 0.4 || x > R.x1 - 0.4 || z < R.z0 + 0.4 || z > R.z1 - 0.4) continue; if (G.plan.obstacles.some(o => o.y0 < R.y + 0.3 && o.y1 > R.y + 0.05 && x > o.x0 - 0.3 && x < o.x1 + 0.3 && z > o.z0 - 0.3 && z < o.z1 + 0.3)) continue; const d = Math.hypot(x - cx, z - cz); if (!best || d < best.d) best = { x, z, d }; }
        if (!best) return false;
        const yaw = Math.atan2(tgt.x - best.x, tgt.z - best.z); window.__P.drive({ x: best.x, z: best.z, y: R.y + 0.05, yaw, v0: 5.5, th: 1 }); return true;
      }, tgt, id);
      if (!r) continue;
      for (let i = 0; i < 40; i++) { await p.evaluate(() => window.__P.tick()); if (flags.film) await p.screenshot({ path: path.join(out, 'frames', String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 86 }); f++; if (i === 14 && !flags.film) await shot(`trash-${id}-${f}`); }
    }
    // the drone over the desks: what is on them knocked off
    const desks = info.list.filter(q => TOPS.includes(q.kind) && info.list.some(o => o.rider)).slice(0, flags.max ? Math.ceil(+flags.max / 3) : 99);
    if (desks.length) {
      await p.evaluate(() => { const G = window.__ah; G.shell.setVehicle('drone'); if (G.shell.chase) G.shell.chase(); });
      for (const d of desks) {
        await p.evaluate(i => { const G = window.__ah, v = G.vehicle, b = G.carts.bodies[i]; if (v.kind !== 'drone') return; const yaw = b.yaw + Math.PI / 2, x = b.x - Math.sin(yaw) * 1.5, z = b.z - Math.cos(yaw) * 1.5; v.place(x, z, yaw, b.R.y + 0.86); v.pos.y = b.R.y + 0.86; v.vel.set(Math.sin(yaw) * 3.5, 0, Math.cos(yaw) * 3.5); G.testInput = { pitch: 1, roll: 0, yaw: 0, climb: 0 }; if (G.shell.chase) G.shell.chase(); }, d.i);      // (along the desk, at the height of what is on it; the camera put straight behind it)
        for (let i = 0; i < 30; i++) { await p.evaluate(() => window.__P.step()); if (flags.film) await p.screenshot({ path: path.join(out, 'frames', String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 86 }); f++; }
      }
    }
    for (let i = 0; i < 60; i++) await p.evaluate(() => window.__P.step());
    await p.evaluate(async () => { const P = window.__P; P.stop(); await P.hand(false); P.release(); });
    const mv = await p.evaluate(id => window.__P.moved(id), id);
    console.log('== trashed', id, JSON.stringify(mv));
    // a still of the room afterwards, from where the toy is
    await sleep(1200); await shot(`trash-${id}-after`);
    await hud(true);
    if (flags.film && f) { const mp4 = path.join(out, `trash-${id}-chase.mp4`); execFileSync(FF, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(out, 'frames', '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4]); fs.rmSync(path.join(out, 'frames'), { recursive: true, force: true }); console.log('  film', mp4); }
    if (w === 'reload') {
      await boot(true);
      console.log('== after the reload', JSON.stringify(await p.evaluate(id => window.__P.moved(id), id)), 'whole building', JSON.stringify(await p.evaluate(() => window.__P.moved())));
    }
  }
  if (w === 'stuck') {
    const kinds = (flags.kinds || 'ram,wedge,under,pile,drop').split(','), N = +(flags.tries || 20), all = [];
    await p.evaluate(async only => { const G = window.__ah; window.__onlyRooms = only; await window.__P.hand(true); G.testEye = null; if (G.shell && G.shell.chase) G.shell.chase(); }, named);      // (--rooms: the tries only in these)
    const bad = r => r.wallFrames || r.insideAtEnd || r.stuck || r.doorBlocked.length;
    for (const kind of kinds) {
      const rs = [];
      for (let n = 0; rs.length < N && n < 3 * N; n++) { const r = await p.evaluate((kind, n) => window.__P.trapTry(kind, n), kind, n); if (!r.skip) rs.push(r); }      // (a try with nowhere to set it up is skipped, and another made)
      console.log(`== stuck ${kind}: ${rs.length} tries · in a wall ${rs.filter(r => r.wallFrames).length} (deepest ${Math.max(0, ...rs.map(r => r.deepWall))} m) · inside at the end ${rs.filter(r => r.insideAtEnd).length} · never got out ${rs.filter(r => r.stuck).length} · a doorway blocked ${rs.filter(r => r.doorBlocked.length).length} · camera out ${rs.filter(r => r.camFrames).length} · longest inside ${Math.max(0, ...rs.map(r => r.longestInside))} s`);
      for (const r of (flags.v ? rs : rs.filter(bad)).slice(0, 6)) console.log('   ', JSON.stringify(r));
      all.push(...rs);
    }
    await p.evaluate(async () => { const P = window.__P; P.release(); await P.hand(false); });
    console.log(`== stuck all: ${all.length} tries, ${all.filter(bad).length} failed (camera out of the room in ${all.filter(r => r.camFrames).length}, not counted)`);
  }
  if (w === 'robots') {
    const r = await p.evaluate(async () => {
      const G = window.__ah, P = window.__P, tm = G.tm, out = {};
      const t0 = tm.lastAt; tm.event('shelf', null, { unit: 'x', v: 5 }); out.shelf = tm.lastAt === t0;
      tm.event('cart', null, {}); out.cart = tm.lastAt === t0; tm.event('trick', null, { kind: 'cart-crash' }); out.cartCrash = tm.lastAt === t0; tm.event('trick', null, { kind: 'shelf-over' }); out.shelfOver = tm.lastAt === t0;
      // a desk rammed hard: nothing sent, the clock not moved
      P.fresh(); const d = G.carts.bodies.find(b => b.kind === 'desk' && P.approach(b.i)), a = P.approach(d.i), seen = [], ev = tm.event; tm.event = function (kind, ...a) { seen.push(kind); return ev.call(this, kind, ...a); };
      await P.hand(true); P.drive({ ...a, v0: 0, th: 0 }); for (let i = 0; i < 60; i++) P.tick();      // (into the room first: whatever going in sets off is done with)
      const t1 = tm.lastAt; seen.length = 0; P.drive({ ...a, v0: 6, th: 1 }); for (let i = 0; i < 40; i++) P.tick(); P.stop(); await P.hand(false); P.release(); tm.event = ev;
      out.desk = tm.lastAt === t1; out.deskMoved = P.moved(d.R.id); out.events = seen;
      // and the same for what the public rooms and the teaching rooms have (a café table, a kids' table, a row of stanchions)
      for (const kind of ['cafetable', 'kidstable', 'stanchion']) {
        P.fresh(); const o = G.carts.bodies.find(b => b.kind === kind && P.approach(b.i)); if (!o) continue; const q = P.approach(o.i);
        tm.event = function (k2, ...a) { seen.push(k2); return ev.call(this, k2, ...a); }; await P.hand(true); P.drive({ ...q, v0: 0, th: 0 }); for (let i = 0; i < 60; i++) P.tick();
        const t2 = tm.lastAt; seen.length = 0; P.drive({ ...q, v0: 6, th: 1 }); for (let i = 0; i < 40; i++) P.tick(); P.stop(); await P.hand(false); P.release(); tm.event = ev;
        out[kind] = tm.lastAt === t2; out[kind + 'Moved'] = P.moved(o.R.id).moved; out[kind + 'Events'] = seen.slice();
      }
      // and a real one, for comparison: something happening does move it
      tm.event('piano'); out.other = tm.lastAt !== t1;
      return out;
    });
    console.log('== robots (true: the quiet clock did not move):', JSON.stringify(r));
  }
}
console.log(errs.length ? errs.slice(0, 20).join('\n') : 'no errors');
await b.close();
