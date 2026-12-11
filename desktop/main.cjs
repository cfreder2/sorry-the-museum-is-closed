// The desktop builds: the web game (what tools/build.mjs writes to dist/) in an Electron window.
//
// The files are served from a privileged scheme of our own, app://museum/, never from bare file://, so the page is a
// secure origin like the web one: ES modules and the import map, fetch(), Web Workers made from blobs, WebGL with images
// from other sites, localStorage (saves and the telemetry identity) all behave as they do on GitHub Pages or itch.
//
// Packaged, the game is in <resources>/game (electron-builder's extraResources). Run from the repo (`npm start` in
// desktop/), it is ../dist, so run `node tools/build.mjs` first.
//
// Switches, all optional:
//   --profile-dir=<dir>   keep saves and settings there instead of the usual place (the smoke test uses a fresh one)
//   --windowed / --fullscreen   start that way this once, whatever was used last
//   --devtools            open the developer tools
'use strict';
const { app, BrowserWindow, Menu, net, protocol, screen, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const NAME = 'Sorry, the Museum is Closed';
const SCHEME = 'app', HOST = 'museum', ORIGIN = `${SCHEME}://${HOST}`;
const ROOT = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.resolve(__dirname, '..', 'dist');
const arg = name => process.argv.some(a => a === `--${name}`);
const val = name => { const a = process.argv.find(x => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };

app.setName(NAME);
if (val('profile-dir')) app.setPath('userData', path.resolve(val('profile-dir')));

// Must be said before the app is ready. standard: relative URLs and an origin of its own; secure: crypto.randomUUID and
// the rest that wants a secure context; supportFetchAPI and corsEnabled: fetch() of the game's own data files; stream:
// media read as it arrives; codeCache: V8 keeps compiled modules between launches, as it would for https.
protocol.registerSchemesAsPrivileged([{
  scheme: SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true },
}]);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webm': 'video/webm', '.mp4': 'video/mp4',
  '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream',
};

async function serve(request) {
  const url = new URL(request.url);
  if (url.host !== HOST) return new Response('not found', { status: 404 });
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { return new Response('bad path', { status: 400 }); }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(ROOT, '.' + rel);       // (the query, `?h=<hash>` from the import map, is not part of the file)
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return new Response('not found', { status: 404 });
  try { if (!fs.statSync(file).isFile()) throw new Error('not a file'); } catch { return new Response('not found', { status: 404 }); }
  const res = await net.fetch(pathToFileURL(file).toString());
  return new Response(res.body, {
    status: 200,
    headers: { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' },
  });
}

// ------------------------------------------------------------------------------------------------ the window --
const STATE = () => path.join(app.getPath('userData'), 'window.json');
function readState() {
  try { return JSON.parse(fs.readFileSync(STATE(), 'utf8')); } catch { return {}; }
}
function saveState(win) {
  try {
    const s = { fullscreen: win.isFullScreen(), maximized: win.isMaximized(), bounds: win.isFullScreen() || win.isMaximized() ? readState().bounds : win.getBounds() };
    fs.writeFileSync(STATE(), JSON.stringify(s));
  } catch { /* not worth stopping a quit for */ }
}

function createWindow() {
  const st = readState();
  const area = screen.getPrimaryDisplay().workAreaSize;
  // 16:9 and as big as fits, the first time; then whatever the player left it at.
  const w = Math.min(1600, area.width), h = Math.min(900, area.height, Math.round(w * 9 / 16));
  // (only the size is kept: a position could be on a screen that is no longer there)
  const b = st.bounds && st.bounds.width >= 640 && st.bounds.height >= 400 ? { width: Math.min(st.bounds.width, area.width), height: Math.min(st.bounds.height, area.height) } : { width: w, height: h };
  const fullscreen = arg('windowed') ? false : arg('fullscreen') ? true : !!st.fullscreen;

  const win = new BrowserWindow({
    ...b,
    minWidth: 640, minHeight: 400,
    title: NAME,
    backgroundColor: '#06080e',                   // the loading screen's own colour, so there is no white flash
    show: false,
    fullscreen,
    fullscreenable: true,
    autoHideMenuBar: true,
    icon: process.platform === 'linux' ? path.join(__dirname, 'build', 'icon-512.png') : undefined,
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      autoplayPolicy: 'no-user-gesture-required', // the title music may start before the first click, as an app should
      spellcheck: false,
    },
  });
  if (process.platform !== 'darwin') win.setMenuBarVisibility(false);
  if (st.maximized && !fullscreen) win.maximize();
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.on('close', () => saveState(win));

  // F11 or Alt+Enter: full screen and back, on every platform (the Mac also has ^⌘F from its menu). Nothing in the game
  // uses either.
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.key === 'Enter' && input.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });

  // Links out (artic.edu, Open Library, Wikimedia) open in the player's own browser; the window stays on the game.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith(ORIGIN + '/')) return;
    e.preventDefault();
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
  });
  win.webContents.on('render-process-gone', (_e, d) => console.error(`[museum] the page stopped: ${d.reason} (exit ${d.exitCode})`));
  win.webContents.on('did-fail-load', (_e, code, desc, url) => console.error(`[museum] could not load ${url}: ${desc} (${code})`));

  win.loadURL(`${ORIGIN}/index.html`);
  if (arg('devtools')) win.webContents.openDevTools({ mode: 'detach' });
  return win;
}

function menu() {
  // Windows and Linux: no menu bar at all (a game, full screen most of the time). The Mac keeps the menu every app has,
  // for ⌘Q, ⌘H, ⌘M and full screen.
  if (process.platform !== 'darwin') { Menu.setApplicationMenu(null); return; }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
  ]));
}

// ----------------------------------------------------------------------------------------------------- start --
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    if (!fs.existsSync(path.join(ROOT, 'index.html'))) console.error(`[museum] no game at ${ROOT}: run node tools/build.mjs first`);
    protocol.handle(SCHEME, serve);
    // What the page may ask for. Full screen and the gamepad need nothing; nothing in the game wants the camera, the
    // microphone, notifications or where the player is.
    const ALLOW = new Set(['fullscreen', 'pointerLock', 'clipboard-sanitized-write']);
    session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(ALLOW.has(perm)));
    session.defaultSession.setPermissionCheckHandler((_wc, perm) => ALLOW.has(perm));
    menu();
    win = createWindow();
    win.on('closed', () => { win = null; });
  });
  app.on('window-all-closed', () => app.quit());    // a game: closing its window ends it, on the Mac too
}
