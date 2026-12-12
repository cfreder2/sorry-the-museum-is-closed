// Smoke test for a packaged desktop build: launch it, wait for the title screen, save a screenshot, quit.
//
// It drives the app over Chromium's remote debugging port (the DevTools protocol, with Node's own WebSocket: nothing to
// install), so it tests the build exactly as shipped. The run passes when the game reaches its title (the game's state is
// 'title' and the Start button is enabled), the WebGL canvas is alive, and the screenshot is not one flat colour.
// It fails (exit 1) when the app quits, or the title is not reached in time, or the screenshot is blank.
//
// usage (from desktop/, after `npm run build:<os>`):
//   node scripts/smoke.mjs                          the build for this computer, found in out/
//   node scripts/smoke.mjs --app "<path>"           a given .app, .exe, AppImage or Linux binary
//   node scripts/smoke.mjs --label mac-dmg          names the screenshot and logs (default: the platform)
//   node scripts/smoke.mjs --software-gl            draw with SwiftShader, for machines with no GPU (CI)
//   node scripts/smoke.mjs --timeout 300            seconds to wait for the title (default 240)
//   node scripts/smoke.mjs --out <dir>              where results go (default out/smoke)
//
// Written to <out>: <label>-title.png, <label>-console.log (everything the page logged), <label>-app.log (the app's own
// stdout and stderr), and <label>-result.json (the numbers). The page is flagged as automated (navigator.webdriver), so
// its telemetry rows are marked synthetic and every summary leaves them out.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.dirname(HERE);
const NAME = 'Sorry, the Museum is Closed';
const opt = n => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const flag = n => process.argv.includes(`--${n}`);
const label = opt('label') || { darwin: 'mac', win32: 'windows', linux: 'linux' }[process.platform] || process.platform;
const OUT = path.resolve(opt('out') || path.join(DESKTOP, 'out', 'smoke'));
const TIMEOUT = +(opt('timeout') || 240) * 1000;
fs.mkdirSync(OUT, { recursive: true });
const outFile = s => path.join(OUT, `${label}-${s}`);
// (written straight out: console.log to a pipe can be lost when the process exits)
const log = (...a) => fs.writeSync(1, `[smoke ${label}] ${a.join(' ')}\n`);
const die = msg => { log('FAIL: ' + msg); finish(false, msg); };

// ----------------------------------------------------------------------------------------- which program --
function findApp() {
  const o = path.join(DESKTOP, 'out');
  const first = (...c) => c.find(p => p && fs.existsSync(p));
  if (process.platform === 'darwin') return first(...['mac-universal', 'mac-arm64', 'mac'].map(d => path.join(o, d, `${NAME}.app`)));
  if (process.platform === 'win32') return first(path.join(o, 'win-unpacked', `${NAME}.exe`));
  return first(path.join(o, 'linux-unpacked', 'sorry-the-museum-is-closed'));
}
function executable(p) {
  if (p.endsWith('.app')) {
    const dir = path.join(p, 'Contents', 'MacOS');
    return path.join(dir, fs.readdirSync(dir)[0]);
  }
  return p;
}
const appPath = opt('app') ? path.resolve(opt('app')) : findApp();
if (!appPath || !fs.existsSync(appPath)) { console.error(`[smoke ${label}] no build found${appPath ? ' at ' + appPath : ''}: run npm run build:<os> first, or pass --app`); process.exit(1); }
const exe = executable(appPath);

const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.on('error', rej); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

// --------------------------------------------------------------------------------------------- launch --
const port = await freePort();
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'museum-smoke-'));
const args = [`--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--profile-dir=${profile}`, '--windowed', '--enable-automation'];
// No GPU watchdog with SwiftShader: a title frame there takes 3 s on a fast machine and more on a CI runner, and the
// watchdog took that for a hang and killed the GPU process (exit code 2), leaving a flat screenshot (build .250, linux).
if (flag('software-gl')) args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog');
log(`launching ${exe}`);
log(`  ${args.join(' ')}`);
const t0 = Date.now();
const appLog = fs.createWriteStream(outFile('app.log'));
const child = spawn(exe, args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, APPIMAGE_EXTRACT_AND_RUN: process.env.APPIMAGE_EXTRACT_AND_RUN || '1' } });
child.stdout.pipe(appLog); child.stderr.pipe(appLog);
let exited = null;
child.on('exit', (code, sig) => { exited = { code, sig }; });
child.on('error', e => { exited = { code: -1, sig: String(e) }; });

const consoleLines = [];
const result = { label, app: appPath, ok: false, secondsToTitle: null, secondsToWindow: null, gpu: null, telemetry: null, exceptions: 0, consoleErrors: 0, screenshot: null };
let finished = false, ws = null;
async function finish(ok, why) {
  if (finished) return; finished = true;
  result.ok = ok; if (why) result.error = why;
  fs.writeFileSync(outFile('console.log'), consoleLines.join('\n') + '\n');
  fs.writeFileSync(outFile('result.json'), JSON.stringify(result, null, 2) + '\n');
  // (the app can close the connection before it answers, so the answer is not waited for long)
  try { if (ws && ws.readyState === 1) await Promise.race([send('Browser.close').catch(() => {}), sleep(2000)]); } catch { /* going anyway */ }
  // Browser.close is the clean way; then make sure, the whole tree on Windows.
  for (let i = 0; i < 50 && !exited; i++) await sleep(100);
  if (!exited) { if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/t', '/f']); else child.kill('SIGKILL'); }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* a locked file on Windows: left in temp */ }
  log(ok ? `PASS: title in ${result.secondsToTitle} s, screenshot ${result.screenshot}` : `results in ${OUT}`);
  process.exit(ok ? 0 : 1);
}
setTimeout(() => die(`no title screen after ${TIMEOUT / 1000} s`), TIMEOUT).unref();

// ------------------------------------------------------------------------------- the DevTools protocol --
let target = null;
while (!target) {
  if (exited) die(`the app quit before it opened a window (exit ${exited.code}${exited.sig ? ', ' + exited.sig : ''}); see ${outFile('app.log')}`);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    target = list.find(t => t.type === 'page' && t.url.startsWith('app://museum/'));
  } catch { /* not listening yet */ }
  if (!target) await sleep(250);
}
result.secondsToWindow = +((Date.now() - t0) / 1000).toFixed(1);
log(`page open after ${result.secondsToWindow} s: ${target.url}`);

let nextId = 1;
const pending = new Map();
ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('could not connect to the page')); });
const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const requests = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); return; }
  const at = ((Date.now() - t0) / 1000).toFixed(1).padStart(6);
  if (m.method === 'Runtime.consoleAPICalled') {
    const text = m.params.args.map(a => a.value !== undefined ? (typeof a.value === 'string' ? a.value : JSON.stringify(a.value)) : a.description || a.type).join(' ');
    if (m.params.type === 'error') result.consoleErrors++;
    consoleLines.push(`${at} ${m.params.type}: ${text}`);
  } else if (m.method === 'Runtime.exceptionThrown') {
    result.exceptions++;
    const d = m.params.exceptionDetails;
    consoleLines.push(`${at} EXCEPTION: ${(d.exception && d.exception.description) || d.text} (${d.url || ''}:${d.lineNumber})`);
  } else if (m.method === 'Log.entryAdded') {
    const e = m.params.entry; consoleLines.push(`${at} ${e.level} [${e.source}]: ${e.text}${e.url ? ' ' + e.url : ''}`);
  } else if (m.method === 'Network.requestWillBeSent') {
    requests.set(m.params.requestId, m.params.request.url);
  } else if (m.method === 'Network.responseReceived') {
    // The telemetry: the page-open record, sent from the desktop origin (app://museum) to Supabase.
    const u = m.params.response.url;
    if (/supabase\.co\/rest\/v1\/rpc\/museum_record_open/.test(u)) result.telemetry = { status: m.params.response.status, url: u.replace(/\?.*/, '') };
  } else if (m.method === 'Network.loadingFailed') {
    const u = requests.get(m.params.requestId) || '';
    if (/supabase\.co/.test(u)) result.telemetry = { status: 0, error: m.params.errorText, url: u };
    if (/^app:/.test(u)) consoleLines.push(`${at} FAILED: ${u} ${m.params.errorText}`);
  }
};
ws.onclose = () => { if (!finished) die(`the page went away (app ${exited ? 'quit with ' + exited.code : 'still running'}); see ${outFile('app.log')}`); };
await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable'); await send('Page.enable');

const evaluate = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text);
  return r.result.value;
};

// ---------------------------------------------------------------------------------- wait for the title --
// window.__ah is the game's test handle (src/main.js); reading it also marks the session as a test, like webdriver does.
const PROBE = `(() => {
  const G = window.__ah, b = document.querySelector('#title button[data-act=start]');
  const step = document.getElementById('lstep'), fill = document.getElementById('lfill');
  return { state: G ? G.state : null, start: !!b && !b.disabled, step: step ? step.textContent : '', bar: fill ? fill.style.width : '' };
})()`;
let last = '';
for (;;) {
  if (exited) die(`the app quit while loading (exit ${exited.code}); see ${outFile('app.log')}`);
  let s = null;
  try { s = await evaluate(PROBE); } catch (e) { /* the page is between documents */ }
  if (s) {
    const line = `${s.step} ${s.bar}`.trim();
    if (line && line !== last) { log(`  ${((Date.now() - t0) / 1000).toFixed(1)} s: ${line}`); last = line; }
    if ((s.state === 'title' || s.state === 'play') && s.start) break;
  }
  await sleep(250);
}
result.secondsToTitle = +((Date.now() - t0) / 1000).toFixed(1);
log(`title screen after ${result.secondsToTitle} s`);

// The loading screen fades out over the title; give it, and the first frames, time.
await sleep(3000);
const gl = await evaluate(`(() => {
  const c = document.getElementById('view'), g = c && (c.getContext('webgl2') || c.getContext('webgl'));
  if (!g) return { ok: false, why: 'no WebGL context on #view' };
  const i = g.getExtension('WEBGL_debug_renderer_info');
  return { ok: !g.isContextLost(), width: g.drawingBufferWidth, height: g.drawingBufferHeight,
    renderer: i ? g.getParameter(i.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), why: g.isContextLost() ? 'WebGL context lost' : '' };
})()`);
result.gpu = gl.renderer || null;
log(`WebGL: ${gl.ok ? `${gl.width}x${gl.height}, ${gl.renderer}` : gl.why}`);
if (!gl.ok) die(gl.why);

const shot = await send('Page.captureScreenshot', { format: 'png' });
const png = outFile('title.png');
fs.writeFileSync(png, Buffer.from(shot.data, 'base64'));
result.screenshot = png;
// Is there a picture in it? The page decodes its own screenshot and measures how much the pixels differ.
const spread = await evaluate(`new Promise(res => { const im = new Image(); im.onload = () => {
  const c = document.createElement('canvas'); c.width = 96; c.height = 54; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 96, 54);
  const d = x.getImageData(0, 0, 96, 54).data; let n = 0, s = 0, s2 = 0; const seen = new Set();
  for (let i = 0; i < d.length; i += 4) { const v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; s += v; s2 += v * v; n++; seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); }
  res({ sd: Math.sqrt(s2 / n - (s / n) ** 2), colours: seen.size }); }; im.onerror = () => res(null); im.src = 'data:image/png;base64,${shot.data}'; })`);
result.screenshotSpread = spread;
log(`screenshot ${png}: ${spread ? `brightness spread ${spread.sd.toFixed(1)}, ${spread.colours} colours` : 'could not be measured'}`);
if (spread && (spread.sd < 4 || spread.colours < 8)) die('the screenshot is one flat colour');

// The telemetry's page-open record should have gone by now; it is only reported, never a failure (CI may have no way out).
for (let i = 0; i < 20 && !result.telemetry; i++) await sleep(250);
log(`telemetry: ${result.telemetry ? (result.telemetry.status ? `HTTP ${result.telemetry.status}` : `failed, ${result.telemetry.error}`) : 'nothing seen'}`);
log(`console: ${result.consoleErrors} errors, ${result.exceptions} exceptions (${outFile('console.log')})`);
finish(true);
