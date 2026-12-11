// After the builds: ready the folders butler pushes, and write the checksums.
//
// 1. Each unpacked app folder in out/ gets an .itch.toml naming what to launch, so the itch app starts the game and not
//    one of Electron's helpers (Linux has several executables in its folder). These are the folders to push:
//      out/mac-universal    -> channel mac       (the .app)
//      out/win-unpacked     -> channel windows   (the .exe and its files; the itch app needs no installer)
//      out/linux-unpacked   -> channel linux     (x64; the launcher script, see after-pack.cjs)
// 2. out/SHA256SUMS lists every installer and archive in out/. When GPG_KEY_ID names a secret key in the keyring (CI
//    imports one from the GPG_PRIVATE_KEY secret), out/SHA256SUMS.asc is its detached, armoured signature; with
//    GPG_PASSPHRASE when the key has one.
//
// usage: node scripts/stage.mjs            (after npm run build:<os>)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'out');
const NAME = 'Sorry, the Museum is Closed';
const LAUNCH = {
  'mac-universal': `${NAME}.app`,
  'win-unpacked': `${NAME}.exe`,
  'linux-unpacked': 'sorry-the-museum-is-closed',
  'linux-arm64-unpacked': 'sorry-the-museum-is-closed',
};
if (!fs.existsSync(OUT)) { console.error('stage: no out/ folder; build first'); process.exit(1); }

for (const [dir, file] of Object.entries(LAUNCH)) {
  const d = path.join(OUT, dir);
  if (!fs.existsSync(path.join(d, file))) continue;
  fs.writeFileSync(path.join(d, '.itch.toml'), `[[actions]]\nname = "play"\npath = ${JSON.stringify(file)}\n`);
  console.log(`  ${path.relative(process.cwd(), d)}: ready for butler (launches ${file})`);
}

const RELEASE = /\.(dmg|zip|exe|AppImage|tar\.gz)$/;
const files = fs.readdirSync(OUT).filter(f => RELEASE.test(f) && fs.statSync(path.join(OUT, f)).isFile()).sort();
if (!files.length) { console.error('stage: nothing to checksum in out/'); process.exit(1); }
const sha = f => new Promise((res, rej) => {
  const h = crypto.createHash('sha256');
  fs.createReadStream(path.join(OUT, f)).on('data', b => h.update(b)).on('end', () => res(h.digest('hex'))).on('error', rej);
});
const lines = [];
for (const f of files) lines.push(`${await sha(f)}  ${f}`);
fs.writeFileSync(path.join(OUT, 'SHA256SUMS'), lines.join('\n') + '\n');
console.log(`  out/SHA256SUMS: ${files.length} files`);
for (const f of files) console.log(`    ${(fs.statSync(path.join(OUT, f)).size / 1048576).toFixed(1).padStart(7)} MB  ${f}`);

const key = (process.env.GPG_KEY_ID || '').trim();
fs.rmSync(path.join(OUT, 'SHA256SUMS.asc'), { force: true });
if (key) {
  const pass = process.env.GPG_PASSPHRASE || '';
  const args = ['--batch', '--yes', '--local-user', key, '--armor', '--detach-sign', '--output', path.join(OUT, 'SHA256SUMS.asc')];
  if (pass) args.unshift('--pinentry-mode', 'loopback', '--passphrase-fd', '0');
  const r = spawnSync('gpg', [...args, path.join(OUT, 'SHA256SUMS')], { input: pass ? pass + '\n' : undefined, stdio: [pass ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  if (r.status !== 0) { console.error(`stage: gpg could not sign SHA256SUMS (exit ${r.status}${r.error ? ', ' + r.error.message : ''})`); process.exit(1); }
  console.log(`  out/SHA256SUMS.asc: signed by ${key}`);
} else {
  console.log('  SHA256SUMS not signed: no GPG_KEY_ID');
}
