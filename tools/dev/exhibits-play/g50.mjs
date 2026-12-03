// Gallery 50: the sledge and the cartouche, played with the keys.   node g50.mjs [phone]
import { boot } from './boot.mjs';
import { sleep, drive, put, ex, at, toast, lessons, eye, toy } from './play.mjs';
const phone = process.argv[2] === 'phone', tag = phone ? 'phone-' : 'desk-';
const { b, p, errs, shot, pageErrs } = await boot({ phone });
await p.evaluate(() => { window.__ah.set.guards = false; }); if (phone) { const T = await import('./touch.mjs'), PL = await import('./play.mjs'); await T.useTouch(p); PL.setTouch(T.touchTick, T.lift); }
const log = (...a) => console.log(...a);
// ---- the sledge
{
  const id = 'sledge', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(-1.4, 2.6); await put(p, 'G50', x, z, Math.PI / 2); await sleep(800);
  await eye(p, id, [-0.5, 4.2, 1.5], [-0.3, 0.8, 0.6]); await sleep(1200); await shot(tag + 'sledge-1-before'); await eye(p, id);
  [x, z] = await P(-1.4, 0.95); let r = await drive(p, x, z, { speed: 1.2, tol: 0.2 }); log('to the rope', r.arrived, JSON.stringify(await ex(p, id)));
  [x, z] = await P(3.3, 0.95); const t0 = Date.now(); let wetAt = null, shotDry = false, shotWet = false;
  r = await drive(p, x, z, { speed: 2.5, tol: 0.25, timeout: 30000, until: async () => { const s = await ex(p, id); if (!shotDry && s.u > -1.9 && s.heap > 0.8) { shotDry = true; await shot(tag + 'sledge-2-dry'); log('dry: toast:', await toast(p), JSON.stringify(s)); } if (s.wet > 0 && wetAt == null) { wetAt = Date.now() - t0; log('wet after', wetAt, 'ms at u', s.u); } if (!shotWet && s.wet > 0.9 && s.u > 0.4) { shotWet = true; await shot(tag + 'sledge-3-wet'); log('wet: ', JSON.stringify(s)); } return s.done; } });
  log('hauled in', Date.now() - t0, 'ms', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  await sleep(600); await shot(tag + 'sledge-4-payoff');
  log('notebook', await lessons(p));
}
// ---- the cartouche
{
  const id = 'cartouche', P = (u, v) => at(p, id, u, v);
  let [x, z] = await P(0, 3.4); await put(p, 'G50', x, z, -Math.PI / 2); await sleep(800); await shot(tag + 'cartouche-1-before');
  const tile = { p: [-0.85, 0.85], w: [0, 0.85], kh: [0.85, 0.85], f: [-0.85, 1.65], t: [0, 1.65], i: [0.85, 1.65] };
  const go = async (name, off = [0, 0]) => { const [u, v] = tile[name]; [x, z] = await P(u + off[0], v + off[1]); return drive(p, x, z, { speed: 1.0, tol: 0.14 }); };
  await go('t'); log('wrong first (t):', await toast(p), JSON.stringify(await ex(p, id)));
  [x, z] = await P(1.25, 1.25); await drive(p, x, z, { speed: 1, tol: 0.15 });
  await go('kh'); log('kh', JSON.stringify(await ex(p, id)));
  [x, z] = await P(0.42, 0.42); await drive(p, x, z, { speed: 1, tol: 0.12 });
  await go('w'); log('w', JSON.stringify(await ex(p, id))); await shot(tag + 'cartouche-2-during');
  [x, z] = await P(-0.42, 1.25); await drive(p, x, z, { speed: 1, tol: 0.12 });
  await go('f'); log('f', JSON.stringify(await ex(p, id)));
  [x, z] = await P(-0.42, 1.25); await drive(p, x, z, { speed: 1, tol: 0.12 });
  await go('w'); log('w', JSON.stringify(await ex(p, id)), 'toast:', await toast(p));
  [x, z] = await P(0, 2.6); await drive(p, x, z, { speed: 1, tol: 0.2 }); const s = await toy(p);
  await p.evaluate(() => { const v = window.__ah.vehicle; v.place(v.pos.x, v.pos.z, -Math.PI / 2, v.pos.y); }); await sleep(1500); await shot(tag + 'cartouche-3-payoff');
  log('notebook', await lessons(p));
}
// ---- the notebook
await p.keyboard.press('KeyN'); await sleep(800); await shot(tag + 'notebook-g50');
log('notebook screen:', await p.evaluate(() => [...document.querySelectorAll('#nbGrid .lesson')].map(d => d.querySelector('b').textContent + ' | ' + d.querySelector('small').textContent + ' | ' + d.querySelector('p').textContent.slice(0, 60))));
{ const e = await pageErrs(); log(e.length ? 'ERRORS\n' + e.join('\n') : 'no page errors, nothing from console.error'); } await b.close();
