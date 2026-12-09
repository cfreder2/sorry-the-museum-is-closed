#!/usr/bin/env node
// The frame catalogue as a picture: tools/dev/frames.html drawn headless and saved.
//   node tools/dev/framebook.mjs <port> <out.png|jpg> [query, e.g. "p=louis14,barbizon&finish=aged"]
// Serve the repo first: python3 tools/dev/serve.py <port> .
import fs from 'node:fs';
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
const [port, out, query = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 400)); });
  await p.setViewport({ width: 1800, height: 1200 });
  await p.goto(`http://127.0.0.1:${port}/tools/dev/frames.html?${query}`, { waitUntil: 'load' });
  await p.waitForFunction('window.done', { timeout: 60000 });
  const url = await p.evaluate(() => window.shot());
  const buf = Buffer.from(url.split(',')[1], 'base64');
  if (/\.jpe?g$/.test(out)) {
    const j = await p.evaluate(async u => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/jpeg', 0.9); }, url);
    fs.writeFileSync(out, Buffer.from(j.split(',')[1], 'base64'));
  } else fs.writeFileSync(out, buf);
  console.log('saved', out, errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 5)) : 'no errors');
} finally { await b.close(); }
