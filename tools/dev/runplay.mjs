#!/usr/bin/env node
// Play a stretch of the run to the ship (src/baserun.js) as a player would, in real time with the game's own loop: steer
// the toy down the run's route (G.testInput), cuts left to play out, crashes and robots as they come. Reports, per
// second, each frame's own work (the frame function then gl.finish), the gaps between frames, the camera's judder (how
// much its velocity jumps frame to frame) and the toy's speed, marked with what was going on (a reveal, the loader's cut,
// held by a robot, a cinematic eye); then the worst frames and where.
//   node tools/dev/runplay.mjs <port> <stage: tunnel|check|lab|crates|power|way> [secs] [w h dpr] [speed m/s]
// Serve the repo first with tools/dev/serve.py.
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
const [port, at = 'lab', SECS = '40', W = '1440', H = '900', DPR = '2', SPEED = '6'] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: 'new', protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage(); await p.setViewport({ width: +W, height: +H, deviceScaleFactor: +DPR });
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
await p.evaluateOnNewDocument(() => {
  window.__f = []; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(t => {
    const t0 = performance.now(); cb(t); const G = window.__ah, r = G && G.renderer;
    if (r && window.__on) { r.getContext().finish(); const c = window.__cam, v = G.vehicle, B = G.baserun;
      window.__f.push({ t, ms: performance.now() - t0, cx: c ? c.position.x : 0, cy: c ? c.position.y : 0, cz: c ? c.position.z : 0, x: v.pos.x, z: v.pos.z, y: v.pos.y,
        sp: Math.hypot(v.vel.x, v.vel.z), bump: v.bump || 0, yaw: v.yaw, air: !!v.air, ev: [G.cineEye ? 'eye' : '', G.held ? 'held' : '', B && B.lcut ? 'loader' : '', G.cutscene ? 'cut' : ''].filter(Boolean).join('+'),
        chase: B ? B.chasers.filter(c => c.on && !c.down).length : 0 }); }
  });
});
if (process.env.REDUCE) await p.evaluateOnNewDocument(() => { window.__reduce = true; });
await p.goto(`http://127.0.0.1:${port}/?at=${at}&noopen&nofps`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction('window.__ah && window.__ah.state === "play" && window.__ah.baserun', { timeout: 300000, polling: 500 });
await new Promise(r => setTimeout(r, 2500));
const out = await p.evaluate(async (secs, SP) => {
  const G = window.__ah, v = G.vehicle, R = G.plan.finale.run, rt = R.route, r = G.renderer;
  const orig = r.render.bind(r); r.render = (s, c) => { if (c && c.isPerspectiveCamera) window.__cam = c; return orig(s, c); };
  let i0 = 0, best = 1e9; for (let i = 0; i < rt.length; i++) { const d = Math.hypot(rt[i].x - v.pos.x, rt[i].z - v.pos.z) + (Math.abs(rt[i].y - v.pos.y) > 1.5 ? 1e6 : 0); if (d < best) { best = d; i0 = i; } }
  if (window.__reduce) G.set.reduce = true;
  let near = i0; const inp = { throttle: 0, steer: 0, jump: false, trick: false }; G.testInput = inp;
  const steer = () => {
    let bd = 1e9; for (let i = Math.max(0, near - 3); i < Math.min(rt.length, near + 12); i++) { const d = Math.hypot(rt[i].x - v.pos.x, rt[i].z - v.pos.z); if (d < bd) { bd = d; near = i; } }
    // a point 2.5 m on along the route from the nearest point's foot
    const a = rt[near], c = rt[Math.min(rt.length - 1, near + 1)], dx = c.x - a.x, dz = c.z - a.z, l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((v.pos.x - a.x) * dx + (v.pos.z - a.z) * dz) / l2));
    let s = a.s + u * Math.sqrt(l2) + 2.5, j = near; while (j < rt.length - 1 && rt[j + 1].s < s) j++;
    const A = rt[j], C = rt[Math.min(rt.length - 1, j + 1)], k = Math.max(0, Math.min(1, (s - A.s) / Math.max(1e-6, C.s - A.s))), tx = A.x + (C.x - A.x) * k, tz = A.z + (C.z - A.z) * k;
    let err = Math.atan2(tx - v.pos.x, tz - v.pos.z) - v.yaw; err = Math.atan2(Math.sin(err), Math.cos(err));
    const sp = Math.hypot(v.vel.x, v.vel.z);
    inp.steer = Math.max(-1, Math.min(1, -err * 2.6)); inp.throttle = Math.abs(err) > 1.3 ? 0.4 : Math.max(-0.5, Math.min(1, (SP - sp) * 0.8 + 0.15));
  };
  window.__f.length = 0; window.__on = true; const t0 = performance.now();
  while (performance.now() - t0 < secs * 1000 && near < rt.length - 2) { steer(); await new Promise(res => requestAnimationFrame(res)); }
  window.__on = false; G.testInput = null;
  // one sample a frame: every callback of a frame shares its timestamp (the game's, this script's, others'); their work adds up
  const f = []; for (const q of window.__f) { const l = f[f.length - 1]; if (l && l.t === q.t) { const ms = l.ms + q.ms; Object.assign(l, q); l.ms = ms; } else f.push({ ...q }); }
  const room = q => { const rr = G.plan.rooms.find(r => q.x > r.x0 && q.x < r.x1 && q.z > r.z0 && q.z < r.z1 && Math.abs(r.y - q.y) < 2); return rr ? rr.id : '?'; };
  // camera judder: the jump in its velocity from one frame to the next (m/s), out of a cut only
  for (let i = 2; i < f.length; i++) { const d1 = (f[i].t - f[i - 1].t) / 1000 || 1 / 60, d0 = (f[i - 1].t - f[i - 2].t) / 1000 || 1 / 60;
    const v1 = [(f[i].cx - f[i - 1].cx) / d1, (f[i].cz - f[i - 1].cz) / d1, (f[i].cy - f[i - 1].cy) / d1], v0 = [(f[i - 1].cx - f[i - 2].cx) / d0, (f[i - 1].cz - f[i - 2].cz) / d0, (f[i - 1].cy - f[i - 2].cy) / d0];
    f[i].jud = Math.hypot(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]); f[i].gap = f[i].t - f[i - 1].t; }
  const secsOut = []; const T0 = f[0].t;
  for (let s = 0; ; s++) { const w = f.filter(q => q.t - T0 >= s * 1000 && q.t - T0 < (s + 1) * 1000); if (!w.length) break;
    const j = w.filter(q => q.jud != null && !q.ev).map(q => q.jud).sort((a, b) => a - b);
    secsOut.push({ s, room: room(w[Math.floor(w.length / 2)]), n: w.length, msMax: +Math.max(...w.map(q => q.ms)).toFixed(0), gapMax: +Math.max(...w.map(q => q.gap || 0)).toFixed(0),
      jud95: j.length ? +j[Math.floor(j.length * 0.95)].toFixed(1) : null, judMax: j.length ? +j[j.length - 1].toFixed(1) : null,
      sp: +(w.reduce((a, q) => a + q.sp, 0) / w.length).toFixed(1), spMin: +Math.min(...w.map(q => q.sp)).toFixed(1), ev: [...new Set(w.map(q => q.ev).filter(Boolean))].join(','), chase: Math.max(...w.map(q => q.chase)) }); }
  const worst = f.map((q, i) => ({ ms: +q.ms.toFixed(0), gap: +(q.gap || 0).toFixed(0), x: +q.x.toFixed(1), z: +q.z.toFixed(1), room: room(q), ev: q.ev, s: +((q.t - T0) / 1000).toFixed(1) })).sort((a, b) => b.gap - a.gap).slice(0, 6);
  const jolts = f.filter(q => q.jud > 6 && !q.ev).map(q => ({ s: +((q.t - T0) / 1000).toFixed(2), jud: +q.jud.toFixed(0), x: +q.x.toFixed(2), z: +q.z.toFixed(2), sp: +q.sp.toFixed(1), bump: +q.bump.toFixed(2), air: q.air, room: room(q) }));
  return { jolts, frames: f.length, reached: `${near}/${rt.length - 1}`, secs: secsOut, worst, spawned: G.baserun.spawned };
}, +SECS, +SPEED);
console.log('reached', out.reached, 'frames', out.frames, 'spawned', out.spawned.join(','));
console.log(' s  room       fps msMax gapMax jud95 judMax speed(min) chase events');
for (const s of out.secs) console.log(String(s.s).padStart(2), s.room.padEnd(10), String(s.n).padStart(4), String(s.msMax).padStart(5), String(s.gapMax).padStart(6), String(s.jud95).padStart(5), String(s.judMax).padStart(6), `${s.sp}(${s.spMin})`.padStart(10), String(s.chase).padStart(5), s.ev);
console.log('jolts', out.jolts.length); for (const j of out.jolts.slice(0, 40)) console.log('  ', JSON.stringify(j));
console.log('worst gaps', JSON.stringify(out.worst));
if (errs.length) console.log('ERR', errs.slice(0, 3).join(' | '));
await b.close();
