// Galleries 61 and 153: the shaduf, senet, the obelisk and the screw, played with the keys.   node g61.mjs [phone] [only]
import { boot } from './boot.mjs';
import { sleep, drive, put, ex, at, toast, lessons, eye, toy } from './play.mjs';
const phone = process.argv[2] === 'phone', tag = phone ? 'phone-' : 'desk-', only = process.argv[3] || (phone ? '' : process.argv[2]) || '';
const { b, p, errs, shot, pageErrs } = await boot({ phone });
await p.evaluate(() => { window.__ah.set.guards = false; }); if (phone) { const T = await import('./touch.mjs'), PL = await import('./play.mjs'); await T.useTouch(p); PL.setTouch(T.touchTick, T.lift); }
const log = (...a) => console.log(...a), want = id => !only || only === id;
const waitFor = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await sleep(150); } return false; };
if (want('shaduf')) {
  const id = 'shaduf', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0.4, 3.4); await put(p, 'G61', x, z, 0); await sleep(1200); await shot(tag + 'shaduf-1-before');
  for (let n = 0; n < 3; n++) {
    [x, z] = await P(1.3, 1.78); await drive(p, x, z, { speed: 1, tol: 0.14 });
    log('on the plate; full:', await waitFor(async () => (await ex(p, id)).full, 6000), 'toast:', await toast(p));
    if (n === 1) { await eye(p, id, [0.2, 3.2, 1.3], [0.9, 0.9, 0.5]); await sleep(900); await shot(tag + 'shaduf-2-during'); await eye(p, id); }
    [x, z] = await P(0.3, 2.0); await drive(p, x, z, { speed: 1, tol: 0.2 });
    log('off; poured:', await waitFor(async () => (await ex(p, id)).n > n, 9000), JSON.stringify(await ex(p, id)));
  }
  await sleep(700); log('shaduf', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [-0.2, 3.0, 1.2], [0.7, 0.8, 0.5]); await sleep(900); await shot(tag + 'shaduf-3-payoff'); await eye(p, id);
}
if (want('senet')) {
  const id = 'senet', P = (u, v) => at(p, id, u, v);
  const st = () => p.evaluate(async () => { const F = (await import('/src/features.js')).features.find(f => f.id === 'exhibits'), E = F.list.find(e => e.id === 'senet'), d = E.def; return { ...d.s, told: undefined, pos: d.pos, legal: d.legal.map(m => m.from) }; });
  let [x, z] = await P(0, 3.6); await put(p, 'G61', x, z, 0); await sleep(1200); await shot(tag + 'senet-1-before');
  const [tx, tz] = await P(0, 2.42); let shots = 0, last = '', t0 = Date.now(), turns = 0;
  await drive(p, tx, tz, { speed: 1, tol: 0.14 });
  while (Date.now() - t0 < 420000) {
    const s = await st(); if (s.phase === 'over') break;
    if (s.phase === 'pick' && s.t > 0.9 && s.legal.length > 1) {
      // more than one may move: the one furthest back, by driving onto it, and then back to THROW
      const from = Math.min(...s.legal), i = from, r = Math.floor(i / 10), c = r === 1 ? 9 - (i % 10) : i % 10; [x, z] = await P(-1.8 + c * 0.4, 0.95 + r * 0.4);
      await drive(p, x, z, { speed: 1.3, tol: 0.12, timeout: 7000, until: async () => (await st()).phase !== 'pick' }); turns++;
      if (shots === 0 && turns > 3) { shots = 1; await shot(tag + 'senet-2-during'); log('during: toast:', await toast(p)); }
      await drive(p, tx, tz, { speed: 1.3, tol: 0.14, timeout: 7000 });
    } else if (s.phase === 'throw' && s.turn === 'you' && s.t > 2.5) await drive(p, tx, tz, { speed: 1.2, tol: 0.14, timeout: 7000 });      // (not on the plate after all: back onto it)
    else await sleep(150);
    const sig = JSON.stringify(s.pos); if (sig !== last) { last = sig; }
  }
  const s = await st(); log('senet over:', s.phase, 'moves', s.moves, JSON.stringify(s.pos), 'in', Math.round((Date.now() - t0) / 1000), 's; toast:', await toast(p));
  await sleep(800); await eye(p, id, [0, 3.6, 2.3], [0, 1.3, 0.5]); await sleep(900); await shot(tag + 'senet-3-payoff'); await eye(p, id);
}
if (want('obelisk')) {
  const id = 'obelisk', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0.2, 3.2); await put(p, 'G153', x, z, Math.PI); await sleep(1200); await shot(tag + 'obelisk-1-before');
  [x, z] = await P(0.75, 1.3); await drive(p, x, z, { speed: 1, tol: 0.14 }); await sleep(1700);
  await eye(p, id, [0.2, 3.0, 1.2], [1.0, 0.7, 0.5]); await sleep(600); await shot(tag + 'obelisk-2-sand'); await eye(p, id);
  log('sand out:', await waitFor(async () => (await ex(p, id)).q >= 1, 6000), 'toast:', await toast(p));
  [x, z] = await P(1.63, 1.3); await drive(p, x, z, { speed: 0.9, tol: 0.14 }); log('rope:', JSON.stringify(await ex(p, id)));
  [x, z] = await P(1.63, 3.4); let done = false; await drive(p, x, z, { speed: 1.5, tol: 0.2, timeout: 12000, until: async () => { const s = await ex(p, id); if (!done && s.r > 0.5) { done = true; await shot(tag + 'obelisk-3-rope'); } return s.done; } });
  log('obelisk', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [0.3, 3.0, 1.3], [1.0, 0.9, 0.5]); await sleep(900); await shot(tag + 'obelisk-4-payoff'); await eye(p, id);
}
if (want('screw')) {
  const id = 'screw', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0.3, 3.2); await put(p, 'G153', x, z, 0); await sleep(1200); await shot(tag + 'screw-1-before');
  [x, z] = await P(0.75, 1.42); await drive(p, x, z, { speed: 1, tol: 0.14 }); await sleep(3000);
  await eye(p, id, [0.1, 2.6, 1.2], [0.8, 0.5, 0.5]); await sleep(600); await shot(tag + 'screw-2-during'); await eye(p, id); log('treading:', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  log('watered:', await waitFor(async () => (await ex(p, id)).done, 9000), JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [0.2, 2.6, 1.3], [0.9, 0.6, 0.5]); await sleep(900); await shot(tag + 'screw-3-payoff'); await eye(p, id);
}
log('notebook', await lessons(p));
{ const e = await pageErrs(); log(e.length ? 'ERRORS\n' + e.join('\n') : 'no page errors, nothing from console.error'); } await b.close();
