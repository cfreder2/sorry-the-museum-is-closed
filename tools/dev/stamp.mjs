#!/usr/bin/env node
// Stamp every game file into index.html's import map with a hash of what is in it, so a browser never mixes two builds.
//
// GitHub Pages lets a browser keep each file for ten minutes, and the game is some two hundred modules imported by plain
// path: straight after a publish a browser could hold the old copy of one file and fetch the new copy of another that needs
// something the old one lacks, and the game stood on its loading screen (the owner, 2026-12-07, after five publishes in an
// hour). With every module mapped to `./src/x.js?h=<hash>`, a page asks for exactly the files it was built with: a new page
// fetches what changed and keeps what did not, an old page keeps to the old set. Run before every publish (land-painting.sh
// does); it is safe to run any time and changes nothing when nothing has changed.
//   node tools/dev/stamp.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '../..');
const files = execFileSync('git', ['ls-files', '-z', '--', 'src'], { cwd: root, encoding: 'utf8' }).split('\0').filter(f => /\.js$/.test(f) && fs.existsSync(path.join(root, f)));
const imports = { three: './vendor/three.module.min.js', 'three/addons/': './vendor/addons/' };
for (const f of files.sort()) {
  const h = crypto.createHash('sha1').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
  imports['./' + f] = './' + f + '?h=' + h;
}
const map = '<script type="importmap">\n' + JSON.stringify({ imports }, null, 0).replace(/","/g, '",\n"') + '\n</script>';
const page = path.join(root, 'index.html');
let html = fs.readFileSync(page, 'utf8');
const was = html;
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, map);
// The game starts through the map (a <script src> would not go through it), and a page that cannot load its modules (a
// file missing mid-publish) asks for the page again, once.
const start = `<script type="module">import('./src/main.js').then(() => { try { sessionStorage.removeItem('ah.reloaded'); } catch { /* fine */ } }, e => { console.error('start', e); try { if (!sessionStorage.getItem('ah.reloaded')) { sessionStorage.setItem('ah.reloaded', '1'); location.reload(); } } catch { /* a private window: no second try */ } });</script>`;
html = html.replace(/<script type="module" src="src\/main\.js"><\/script>|<script type="module">import\('\.\/src\/main\.js'\)[\s\S]*?<\/script>/, start);
if (html !== was) { fs.writeFileSync(page, html); console.log(`stamped ${files.length} modules into index.html`); } else console.log('index.html already stamped');
