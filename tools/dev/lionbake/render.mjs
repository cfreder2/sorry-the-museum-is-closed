import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const [, , port, ...models] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const m of models) {
  const p = await b.newPage(); p.on('console', c => console.log(m, c.text())); p.on('pageerror', e => console.log(m, 'ERR', e.message));
  await p.setViewport({ width: 900, height: 700 });
  await p.goto(`http://localhost:${port}/lionwork/viewer.html?m=${m}`); await p.waitForFunction('window.ready === true', { timeout: 600000 });
  for (const v of ['side', 'three4', 'head']) {
    const d = await p.evaluate(v => window.shot(v), v);
    fs.writeFileSync(`shot_${m.replace(/[^a-z0-9]+/gi, '_')}_${v}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await p.close();
}
await b.close();
