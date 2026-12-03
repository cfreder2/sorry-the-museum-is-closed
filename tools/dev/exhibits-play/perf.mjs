// What the exhibits cost, room by room: draw calls and each frame's own work, with them and with them hidden.
//   node perf.mjs <desk|phone> [extra]
// For each room: the toy stood facing the exhibits (the game's own camera behind it), 150 frames timed (the frame function, then
// gl.finish), the draw calls of the view and of the floor's reflection counted, and how many of them are the exhibits' own.
import { boot, sleep } from './boot.mjs';
const [size = 'desk', extra = ''] = process.argv.slice(2), phone = size === 'phone';
const pre = p => p.evaluateOnNewDocument(() => { window.__ft = []; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { const t0 = performance.now(); cb(t); const G = window.__ah, r = G && G.renderer; if (r && window.__ftOn) { r.getContext().finish(); window.__ft.push(performance.now() - t0); } }); });
const { b, p, pageErrs } = await boot({ phone, extra: '&nofps' + extra, pre });
const VIEWS = { G50: [[174.6, 113.0, 1.17], [175.6, 107.0, -2.37]], G57: [[200.8, 143.5, 2.01], [197.5, 146.3, -0.13], [201.0, 149.2, 1.18]], G61: [[172.6, 138.6, 0.22], [165.6, 137.8, -0.08]], G153: [[217.0, 129.6, 2.94], [223.6, 128.9, 0.22]], G227: [[33.8, 137.2, -1.36], [38.9, 123.8, -2.97], [50.4, 137.0, 1.39]] };
await p.evaluate(async () => {
  const G = window.__ah, r = G.renderer; G.set.guards = false;
  const M = window.__d = { on: false, calls: 0, own: 0, frames: 0 }, orig = r.renderBufferDirect.bind(r);
  const mine = o => { for (let q = o; q; q = q.parent) if (q.name === 'exhibits') return true; return false; };
  r.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => { if (M.on) { M.calls++; if (mine(obj)) M.own++; } return orig(cam, scene, geo, mat, obj, grp); };
});
const rooms = await p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'); return [...F.rooms.keys()]; });
const measure = async () => p.evaluate(async () => {
  const M = window.__d; await new Promise(r => setTimeout(r, 1500));
  M.calls = M.own = 0; M.on = true; window.__ft = []; window.__ftOn = true; const f0 = performance.now();
  await new Promise(res => { let n = 0; const tick = () => (++n >= 150 ? res() : requestAnimationFrame(tick)); requestAnimationFrame(tick); });
  M.on = false; window.__ftOn = false; const ft = window.__ft.slice().sort((a, b) => a - b), n = ft.length || 1;
  return { draws: Math.round(M.calls / n), own: +(M.own / n).toFixed(1), ms: +ft[Math.floor(n / 2)].toFixed(2), p95: +ft[Math.floor(n * 0.95)].toFixed(2), frames: n };
});
console.log(`${size}: draw calls a frame (all passes), of which the exhibits' own; each frame's own work, median and 95th centile (ms)`);
for (const id of rooms) {
  for (const [i, [x, z, yaw]] of (VIEWS[id] || []).entries()) {
    await p.evaluate(async (id, x, z, yaw) => { const G = window.__ah, F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'); F.root.visible = true; G.vehicle.place(x, z, yaw, G.plan.byId[id].y + 0.05); }, id, x, z, yaw);
    await sleep(1200); const a = await measure();
    await p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'); F.root.visible = false; }); const c = await measure();
    await p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'); F.root.visible = true; });
    console.log(`${id} view ${i + 1}: with ${a.draws} draws (${a.own} the exhibits'), ${a.ms} ms (95th ${a.p95}); hidden ${c.draws} draws, ${c.ms} ms (95th ${c.p95}); cost ${a.draws - c.draws} draws, ${(a.ms - c.ms).toFixed(2)} ms`);
  }
}
const tex = await p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), t = F.X.atlas.tex, G = window.__ah; let tris = 0, meshes = 0; F.root.traverse(o => { if (o.isMesh) { meshes++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return { atlas: t.image ? t.image.width + ' x ' + t.image.height : '?', meshes, tris: Math.round(tris), programs: G.renderer.info.programs.length }; });
console.log('the shared picture: ' + tex.atlas + '; meshes ' + tex.meshes + ', triangles ' + tex.tris + '; shader programs in the game ' + tex.programs);
const e = await pageErrs(); console.log(e.length ? 'ERRORS\n' + e.join('\n') : 'no errors'); await b.close();
