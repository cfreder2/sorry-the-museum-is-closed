// Gallery 227's three, played with the keys.   node g227.mjs [phone] [only]
import { boot } from './boot.mjs';
import { sleep, drive, put, ex, at, toast, lessons, eye, toy } from './play.mjs';
const phone = process.argv[2] === 'phone', tag = phone ? 'phone-' : 'desk-', only = process.argv[3] || (phone ? '' : process.argv[2]) || '';
const { b, p, errs, shot, pageErrs } = await boot({ phone });
await p.evaluate(() => { window.__ah.set.guards = false; }); if (phone) { const T = await import('./touch.mjs'), PL = await import('./play.mjs'); await T.useTouch(p); PL.setTouch(T.touchTick, T.lift); }
const log = (...a) => console.log(...a), want = id => !only || only === id;
const waitFor = async (fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await sleep(150); } return false; };
if (want('lostwax')) {
  const id = 'lostwax', P = (u, v) => at(p, id, u, v), go = async (u, v, o = {}) => { const [x, z] = await P(u, v); return drive(p, x, z, { speed: 1, tol: 0.14, ...o }); };
  let [x, z] = await P(0.2, 3.5); await put(p, 'G227', x, z, -Math.PI / 2); await sleep(1200); await shot(tag + 'lostwax-1-before');
  await go(0.65, 1.7); log('3 first:', await toast(p)); await go(-0.95, 2.3);
  await go(-0.95, 1.7); log('1:', await toast(p), JSON.stringify(await ex(p, id))); await sleep(1100);
  await go(-0.15, 1.7); log('2:', await toast(p), JSON.stringify(await ex(p, id))); await sleep(1100);
  await go(0.65, 1.7); log('fire:', await waitFor(async () => (await ex(p, id)).step >= 3, 6000), await toast(p));
  await eye(p, id, [-0.2, 2.8, 1.2], [0.85, 0.7, 0.4]); await sleep(300); await shot(tag + 'lostwax-2-fire'); await eye(p, id);
  await go(1.45, 1.7); await sleep(600); await eye(p, id, [-0.2, 2.8, 1.2], [0.85, 0.7, 0.4]); await sleep(300); await shot(tag + 'lostwax-3-pour'); await eye(p, id);
  log('poured, cooled:', await waitFor(async () => (await ex(p, id)).step >= 5, 8000), await toast(p));
  await go(0.85, 0.95, { tol: 0.1, timeout: 5000, until: async () => (await ex(p, id)).step >= 6 }); await sleep(1500);
  log('lostwax', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await go(0.85, 2.2); await eye(p, id, [0.1, 2.6, 1.1], [0.85, 0.6, 0.4]); await sleep(700); await shot(tag + 'lostwax-4-payoff'); await eye(p, id);
}
if (want('drum')) {
  const id = 'drum', P = (u, v) => at(p, id, u, v), go = async (u, v, o = {}) => { const [x, z] = await P(u, v); return drive(p, x, z, { speed: 1.1, tol: 0.14, ...o }); };
  let [x, z] = await P(0.2, 3.6); await put(p, 'G227', x, z, Math.PI); await sleep(1200); await shot(tag + 'drum-1-before');
  const pad = [[-0.95, 1.5], [0, 2.35], [0.95, 1.5]], off = [[-1.75, 1.6], [0, 3.2], [1.75, 1.6]], SAY = [[0, 0], [0, 2], [1, 0, 2], [1, 2, 0, 0]]; let was = -1;
  let tries = 0; for (let r = 0; r < SAY.length; r++) {
    for (const tn of SAY[r]) { if (tn === was) await go(...off[tn], { tol: 0.22 }); await go(...pad[tn]); was = tn; }      // (the same note twice: off the plate and on again)
    log('said', r, JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
    if (r === 2) { await eye(p, id, [0.2, 4.2, 1.5], [0.3, 0.8, 0.5]); await sleep(400); await shot(tag + 'drum-2-during'); await eye(p, id); }
    if (!(await waitFor(async () => { const s = await ex(p, id); return s.r > r || s.done; }, 5000)) && (tries = (tries || 0) + 1) < 8) { log('  not said: again'); await go(...off[1], { tol: 0.25 }); was = -1; r--; }      // (a plate crossed on the way spoils the word: it is begun again, as a player would)
  }
  await sleep(600); log('drum', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [0.2, 4.2, 1.5], [0.3, 0.8, 0.5]); await sleep(900); await shot(tag + 'drum-3-payoff'); await eye(p, id);
}
if (want('kente')) {
  const id = 'kente', P = (u, v) => at(p, id, u, v), go = async (u, v, o = {}) => { const [x, z] = await P(u, v); return drive(p, x, z, { speed: 1.1, tol: 0.14, ...o }); };
  let [x, z] = await P(0, 3.6); await put(p, 'G227', x, z, Math.PI / 2); await sleep(1200); await shot(tag + 'kente-1-before');
  await go(-0.5, 1.8); log('left:', JSON.stringify(await ex(p, id)), await toast(p));
  await go(-0.5, 2.6, { tol: 0.2 }); await go(-0.5, 1.8); log('left again:', await toast(p));
  for (let i = 1; i < 8; i++) { await go(i % 2 ? 0.3 : -0.5, 1.8); if (i === 4) { await sleep(500); await eye(p, id, [-0.4, 3.0, 1.3], [0.9, 0.9, 0.5]); await sleep(300); await shot(tag + 'kente-2-during'); await eye(p, id); } }
  log('woven:', await waitFor(async () => (await ex(p, id)).sew >= 1, 6000), JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await eye(p, id, [-0.3, 3.2, 1.3], [0.7, 0.9, 0.4]); await sleep(800); await shot(tag + 'kente-3-payoff'); await eye(p, id);
}
log('notebook', await lessons(p));
{ const e = await pageErrs(); log(e.length ? 'ERRORS\n' + e.join('\n') : 'no page errors, nothing from console.error'); } await b.close();
