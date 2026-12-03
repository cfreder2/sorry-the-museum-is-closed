// Playing the hands-on exhibits (src/exhibits.js) headless, with the keys or by touch: what these scripts share.
//   python3 tools/dev/serve.py 8924 "$PWD" &            (one run at a time: the server is single-threaded; PORT=... for another port)
//   node tools/dev/exhibits-play/g50.mjs [phone]         Gallery 50: the sledge, the cartouche (and the notebook's page)
//   node tools/dev/exhibits-play/g57.mjs [phone] [id]    Gallery 57: pyramid, papyrus, lever
//   node tools/dev/exhibits-play/g61.mjs [phone] [id]    Galleries 61 and 153: shaduf, senet, obelisk, screw
//   node tools/dev/exhibits-play/g227.mjs [phone] [id]   Gallery 227: lostwax, drum, kente
//   node tools/dev/exhibits-play/perf.mjs <desk|phone>   what they cost a frame, room by room
//   node tools/dev/exhibits-play/errs.mjs [phone]        console.error and page errors with the toy stood at each
//   node tools/dev/exhibits-play/dealt.mjs <desk|phone> <out.txt> [repo]   everything dealt, a line each, to diff against another checkout's
// 'phone' is an 844 x 390 touch screen with ?lowmem, driven by a thumb on the glass (touch.mjs); otherwise the keys (play.mjs).
// Each plays its exhibits to the end as a hand would, says what happened, and leaves stills (before, during, at the end) in EXHIBITS_OUT.
import fs from 'node:fs'; import path from 'node:path';
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const OUT = path.resolve(process.env.EXHIBITS_OUT || 'exhibits-stills');      // where the stills go: say with EXHIBITS_OUT (not kept in the repo)
fs.mkdirSync(OUT, { recursive: true });
// Boots the game to play, in a computer's window or a phone's (844 x 390, touch, ?lowmem). What the page logs with console.error
// and what it throws are kept from the load that is played (the first load only empties what a browser had kept, and is thrown away).
export async function boot({ phone = false, extra = '', port = +(process.env.PORT || 8924), clear = true, hide = false, pre = null } = {}) {
  const b = await puppeteer.launch({ headless: 'new', protocolTimeout: 900000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport(phone ? { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1280, height: 800 });
  const errs = []; let live = !clear;
  p.on('pageerror', e => { if (live) errs.push('PAGE ' + String(e).slice(0, 400)); });
  await p.evaluateOnNewDocument(() => { window.__errs = []; const ce = console.error.bind(console); console.error = (...a) => { try { window.__errs.push(a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 600)); } catch {} ce(...a); }; });
  if (pre) await pre(p);
  await p.setRequestInterception(true); p.on('request', q => (/supabase/.test(q.url()) ? q.abort() : q.continue()));
  const url = `http://127.0.0.1:${port}/?mode=explore&saved&noopen${phone ? '&lowmem' : ''}${extra}`;
  if (clear) { await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.evaluate(() => localStorage.clear()); live = true; }
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.__ah && window.__ah.state === "play"', { timeout: 300000, polling: 500 });
  await sleep(2500);
  if (hide) await p.addStyleTag({ content: 'body > *:not(#view) { visibility: hidden !important; }' });
  const shot = name => p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 85 });
  // (what was thrown, and what console.error said, less what the harness itself causes: the telemetry it refuses, pictures asked of the museum)
  const pageErrs = async () => [...errs, ...(await p.evaluate(() => window.__errs || [])).filter(t => !/artic\.edu|Failed to fetch|supabase|telemetry/i.test(t)).map(t => 'console.error ' + t)];
  return { b, p, errs, shot, pageErrs };
}
