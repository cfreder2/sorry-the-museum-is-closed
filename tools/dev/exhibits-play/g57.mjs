// Gallery 57: the pyramid, the papyrus and the lever, played with the keys.   node g57.mjs [phone] [only]
import { boot } from './boot.mjs';
import { sleep, drive, put, ex, at, toast, lessons, eye, toy, step, stop } from './play.mjs';
const phone = process.argv[2] === 'phone', tag = phone ? 'phone-' : 'desk-', only = process.argv[3] || (phone ? '' : process.argv[2]) || '';
const { b, p, errs, shot, pageErrs } = await boot({ phone });
await p.evaluate(() => { window.__ah.set.guards = false; }); if (phone) { const T = await import('./touch.mjs'), PL = await import('./play.mjs'); await T.useTouch(p); PL.setTouch(T.touchTick, T.lift); }
const log = (...a) => console.log(...a), want = id => !only || only === id;
const blocks = () => p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === 'pyramid'); return E.def.blocks.map(b => ({ state: b.state, uv: E.local(b.x, b.z) })); });
if (want('pyramid')) {
  const id = 'pyramid', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(-0.6, 3.3); await put(p, 'G57', x, z, Math.PI / 2); await sleep(600);
  await eye(p, id, [-0.4, 4.6, 1.7], [0.2, 0.9, 0.6]); await sleep(1500); await shot(tag + 'pyramid-1-before'); await eye(p, id);
  // Herding: each moment, where the toy and the blocks are (in the exhibit's own measure), and the keys for it. Round behind the
  // block nearest the bay, on the far side of it from the bay, then at the bay through it; again when it slips off the nose.
  const look = () => p.evaluate(async () => { const G = window.__ah, F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === 'pyramid'), v = G.vehicle, d = E.def; return { n: d.s.n, busy: d.s.busy, toy: E.local(v.pos.x, v.pos.z), yaw: v.yaw, vf: v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw), x: v.pos.x, z: v.pos.z, blocks: d.blocks.filter(b => b.state === 'loose').map(b => E.local(b.x, b.z)), w: [E.cs, E.sn, E.ox, E.oz] }; });
  const bay = [0.95, 2.32], st = {}, t0 = Date.now(); let shots = 0, last = -1, target = null, since = 0;
  while (Date.now() - t0 < 420000) {
    const L = await look(); if (L.n >= 6 && !L.busy) break;
    if (L.n !== last) { last = L.n; target = null; log('placed', L.n, 'after', Math.round((Date.now() - t0) / 1000), 's'); if (L.n === 4 && !shots) { shots = 1; await stop(p); await sleep(900); await shot(tag + 'pyramid-2-during'); log('toast', await toast(p)); } }
    if (!L.blocks.length || L.busy) { await stop(p); await sleep(200); continue; }
    // (one block at a time, and a change of block if this one has not gone in after twenty seconds)
    if (!target || Date.now() - since > 20000) { const list = L.blocks.map((b, i) => [Math.hypot(b[0] - bay[0], b[1] - bay[1]), i]).sort((a, b) => a[0] - b[0]); target = { pick: target ? (target.pick + 1) % list.length : 0 }; since = Date.now(); }
    const order = L.blocks.map((b, i) => [Math.hypot(b[0] - bay[0], b[1] - bay[1]), b]).sort((a, b) => a[0] - b[0]), B = order[Math.min(target.pick, order.length - 1)][1];
    const d = Math.hypot(bay[0] - B[0], bay[1] - B[1]) || 1, nu = (bay[0] - B[0]) / d, nv = (bay[1] - B[1]) / d, ru = L.toy[0] - B[0], rv = L.toy[1] - B[1], along = ru * nu + rv * nv, side = ru * -nv + rv * nu;
    let aim;
    if (along < -0.3 && Math.abs(side) < 0.16) aim = [bay[0] + nu * 0.4, bay[1] + nv * 0.4];      // behind it and in line: push
    else if (along < -0.15) aim = [B[0] - nu * 0.75, B[1] - nv * 0.75];      // behind it: get in line
    else { const sg = side >= 0 ? 1 : -1; aim = [B[0] + -nv * sg * 0.85 - nu * 0.45, B[1] + nu * sg * 0.85 - nv * 0.45]; }      // beside or ahead of it: round to the back, wide of it
    aim[1] = Math.max(0.78, Math.min(3.4, aim[1])); aim[0] = Math.max(-2.9, Math.min(3.2, aim[0]));
    // (the ramp stands between the two halves of the yard: from one side of it to the other is round its foot, by the front)
    if ((L.toy[0] - 0.95) * (aim[0] - 0.95) < 0 && Math.abs(L.toy[0] - aim[0]) > 0.4) { if (L.toy[1] < 2.35 && Math.abs(L.toy[0] - 0.95) < 1.3) aim = [L.toy[0] > 0.95 ? 1.75 : 0.15, 2.75]; else if (aim[1] < 2.35 && L.toy[1] < 2.6) aim = [aim[0] > 0.95 ? 1.75 : 0.15, 2.75]; }
    const [cs, sn, ox, oz] = L.w, wx = ox + aim[0] * cs + aim[1] * sn, wz = oz - aim[0] * sn + aim[1] * cs;
    if (Date.now() - (st.said || 0) > 4000) { st.said = Date.now(); log('  toy', L.toy.map(q => q.toFixed(2)).join(','), 'block', B.map(q => q.toFixed(2)).join(','), 'aim', aim.map(q => q.toFixed(2)).join(','), 'all', L.blocks.map(b => b.map(q => q.toFixed(2)).join(',')).join(' | ')); }
    await step(p, L, wx, wz, along < -0.3 && Math.abs(side) < 0.16 ? 1.0 : 1.2, st); await sleep(25);
  }
  await stop(p); await sleep(3400); log('pyramid', JSON.stringify(await ex(p, id)), 'in', Math.round((Date.now() - t0) / 1000), 's; toast:', await toast(p));
  await put(p, 'G57', ...(await P(0.6, 3.3)), Math.PI / 2); await sleep(1300); await shot(tag + 'pyramid-3-payoff');
}
if (want('papyrus')) {
  const id = 'papyrus', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0, 3.2); await put(p, 'G57', x, z, Math.PI / 2); await sleep(1200); await shot(tag + 'papyrus-1-before');
  [x, z] = await P(0.85, 1.55); await drive(p, x, z, { speed: 1, tol: 0.15 }); log('3 first:', await toast(p));
  [x, z] = await P(-0.85, 2.3); await drive(p, x, z, { speed: 1, tol: 0.2 });
  [x, z] = await P(-0.85, 1.55); await drive(p, x, z, { speed: 1, tol: 0.15 }); log('1:', await toast(p), JSON.stringify(await ex(p, id))); await sleep(1300);
  [x, z] = await P(0, 1.55); await drive(p, x, z, { speed: 1, tol: 0.15 }); log('2:', await toast(p), JSON.stringify(await ex(p, id))); await sleep(1300);
  await eye(p, id, [-0.3, 2.6, 1.3], [0.7, 0.9, 0.4]); await sleep(900); await shot(tag + 'papyrus-2-during'); await eye(p, id);
  [x, z] = await P(0.85, 1.55); await drive(p, x, z, { speed: 1, tol: 0.15 }); await sleep(900); log('3:', await toast(p), JSON.stringify(await ex(p, id)));
  await sleep(4200); log('papyrus', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [-0.2, 2.4, 1.2], [0.7, 0.9, 0.4]); await sleep(900); await shot(tag + 'papyrus-3-payoff'); await eye(p, id);
}
if (want('lever')) {
  const id = 'lever', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0, 4.0); await put(p, 'G57', x, z, 0); await sleep(600);
  await eye(p, id, [-0.6, 4.4, 1.6], [0.2, 1.1, 0.3]); await sleep(1500); await shot(tag + 'lever-1-before'); await eye(p, id);
  // the beam propped in the middle
  [x, z] = await P(-2.2, 0.75); await put(p, 'G57', x, z, -Math.PI / 2); await sleep(500);
  [x, z] = await P(-0.2, 0.75); let r = await drive(p, x, z, { speed: 1.2, tol: 0.2, timeout: 8000 }); await sleep(700);
  log('beam A:', r.arrived, 'y', (r.y + 4.6).toFixed(2), JSON.stringify(await ex(p, id)), 'toast:', await toast(p)); await shot(tag + 'lever-2-short');
  // the long one
  [x, z] = await P(-2.7, 1.65); await put(p, 'G57', x, z, -Math.PI / 2); await sleep(500);
  [x, z] = await P(-0.45, 1.65); r = await drive(p, x, z, { speed: 1.3, tol: 0.15, timeout: 9000 }); await sleep(400); await shot(tag + 'lever-3-long');
  log('beam B:', r.arrived, 'y', (r.y + 4.6).toFixed(2), JSON.stringify(await ex(p, id))); await sleep(1800);
  log('lever', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [1.2, 3.6, 1.3], [1.6, 1.6, 0.3]); await sleep(900); await shot(tag + 'lever-4-payoff'); await eye(p, id);
}
log('notebook', await lessons(p));
{ const e = await pageErrs(); log(e.length ? 'ERRORS\n' + e.join('\n') : 'no page errors, nothing from console.error'); } await b.close();
