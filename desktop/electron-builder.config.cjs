// electron-builder's settings for the desktop builds. See README.md here for the whole story.
//
// The game is whatever `node tools/build.mjs` left in ../dist, copied in beside the app as resources/game. The version
// comes from the game's BUILD stamp in src/main.js (2026.12.09.240 becomes 2026.12.9, build 240).
//
// Signing turns itself on when its credentials are in the environment, and the build is otherwise unsigned (ad-hoc on
// the Mac, which Apple silicon needs to run it at all). Nothing here fails for want of a certificate.
//   Mac:      CSC_LINK + CSC_KEY_PASSWORD (or CSC_NAME, a Developer ID identity already in the keychain) signs, with the
//             hardened runtime; then APPLE_API_KEY + APPLE_API_KEY_ID + APPLE_API_ISSUER (or APPLE_KEYCHAIN_PROFILE)
//             notarizes and staples the app, and the dmg after it.
//   Windows:  AZURE_TENANT_ID + AZURE_CLIENT_ID + AZURE_CLIENT_SECRET with AZURE_SIGNING_ENDPOINT,
//             AZURE_SIGNING_ACCOUNT, AZURE_CERT_PROFILE and AZURE_PUBLISHER_NAME signs with Azure Trusted Signing.
//             (A certificate file instead: WIN_CSC_LINK + WIN_CSC_KEY_PASSWORD, which electron-builder reads itself.)
//   Linux:    no signing in the package; scripts/stage.mjs writes SHA256SUMS and signs it with GPG if a key is there.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const env = n => (process.env[n] || '').trim();
const has = (...names) => names.every(n => env(n));
const DIST = path.resolve(__dirname, '..', 'dist');

const mainJs = path.join(DIST, 'src', 'main.js');
if (!fs.existsSync(mainJs)) throw new Error(`no game in ${DIST}: run node tools/build.mjs in the repository first`);
const BUILD = (fs.readFileSync(mainJs, 'utf8').match(/const BUILD = '(\d+)\.(\d+)\.(\d+)\.(\d+)'/) || []).slice(1).map(Number);
const version = BUILD.length ? `${BUILD[0]}.${BUILD[1]}.${BUILD[2]}` : '0.0.0';
const buildVersion = BUILD.length ? String(BUILD[3]) : '0';

const macSign = has('CSC_LINK') || has('CSC_NAME');
const macNotarize = macSign && (has('APPLE_API_KEY', 'APPLE_API_KEY_ID', 'APPLE_API_ISSUER') || has('APPLE_KEYCHAIN_PROFILE'));
const azure = has('AZURE_TENANT_ID', 'AZURE_CLIENT_ID', 'AZURE_CLIENT_SECRET', 'AZURE_SIGNING_ENDPOINT', 'AZURE_SIGNING_ACCOUNT', 'AZURE_CERT_PROFILE', 'AZURE_PUBLISHER_NAME');
console.log(`  museum: version ${version} (${buildVersion}); mac ${macSign ? 'Developer ID' : 'ad-hoc'}${macNotarize ? ', notarized' : ''}; windows ${azure ? 'Azure Trusted Signing' : has('WIN_CSC_LINK') ? 'certificate file' : 'unsigned'}`);

// The dmg: electron-builder notarizes and staples the app inside it, but not the disk image itself. Done here so the
// dmg opens with no warning even offline.
async function afterAllArtifactBuild(result) {
  if (!macNotarize) return [];
  const auth = has('APPLE_KEYCHAIN_PROFILE') ? ['--keychain-profile', env('APPLE_KEYCHAIN_PROFILE')]
    : ['--key', env('APPLE_API_KEY'), '--key-id', env('APPLE_API_KEY_ID'), '--issuer', env('APPLE_API_ISSUER')];
  for (const f of result.artifactPaths.filter(p => p.endsWith('.dmg'))) {
    console.log(`  museum: notarizing ${path.basename(f)}`);
    execFileSync('xcrun', ['notarytool', 'submit', f, ...auth, '--wait'], { stdio: 'inherit' });
    execFileSync('xcrun', ['stapler', 'staple', f], { stdio: 'inherit' });
  }
  return [];
}

module.exports = {
  appId: 'io.itch.cfreder2.sorry-the-museum-is-closed',
  productName: 'Sorry, the Museum is Closed',
  copyright: 'Copyright © 2026 Snabbles Games, LLC',
  buildVersion,
  extraMetadata: { version },
  directories: { output: 'out', buildResources: 'build' },
  // The app is main.cjs and the window icon; the game goes beside it, outside the asar, as plain files.
  files: ['main.cjs', 'package.json', { from: '../assets', to: 'build', filter: ['icon-512.png'] }],
  // data/pvs.json, the table of what can be seen from where (src/visible.js), is fetched by the game at the end of boot
  // but tools/build.mjs does not copy it to dist/ (as of build .240), so it is added here; without it nothing is culled.
  // data/img: the offline copy of every picture (tools/fetch_images.mjs), so the app never needs the museum's server; it is
  // not in git, so CI fetches it first (.github/workflows/desktop.yml). LICENSE.txt and THIRD-PARTY-NOTICES.md go beside the game.
  extraResources: [
    { from: '../dist', to: 'game', filter: ['**/*'] }, { from: '../data', to: 'game/data', filter: ['pvs.json'] },
    { from: '../data/img', to: 'game/data/img', filter: ['*.jpg', 'index.json'] },
    { from: '../LICENSE.txt', to: 'LICENSE.txt' }, { from: '../THIRD-PARTY-NOTICES.md', to: 'THIRD-PARTY-NOTICES.md' },
  ],
  asar: true,
  afterPack: './scripts/after-pack.cjs',
  afterAllArtifactBuild,
  publish: null,

  mac: {
    category: 'public.app-category.games',
    icon: 'build/icon-mac.png',
    target: [{ target: 'dmg', arch: ['universal'] }, { target: 'zip', arch: ['universal'] }],
    artifactName: 'sorry-the-museum-is-closed-${version}-mac.${ext}',
    darkModeSupport: true,
    // Unsigned: ad-hoc ('-'), without the hardened runtime, which an ad-hoc signature cannot load Electron under.
    identity: macSign ? undefined : '-',
    hardenedRuntime: macSign,
    entitlements: 'build/entitlements.mac.plist',
    entitlementsInherit: 'build/entitlements.mac.plist',
    notarize: macNotarize,
  },
  dmg: { sign: macSign, writeUpdateInfo: false, title: 'Sorry, the Museum is Closed' },

  win: {
    icon: '../assets/icon-512.png',
    target: [{ target: 'nsis', arch: ['x64'] }, { target: 'zip', arch: ['x64'] }],
    artifactName: 'sorry-the-museum-is-closed-${version}-windows.${ext}',
    ...(azure ? {
      azureSignOptions: {
        endpoint: env('AZURE_SIGNING_ENDPOINT'),
        codeSigningAccountName: env('AZURE_SIGNING_ACCOUNT'),
        certificateProfileName: env('AZURE_CERT_PROFILE'),
        publisherName: env('AZURE_PUBLISHER_NAME'),
      },
    } : {}),
  },
  nsis: {
    oneClick: true,                 // one click, into the player's own folder, no administrator needed
    perMachine: false,
    deleteAppDataOnUninstall: false, // saves stay, as they would in a browser
    createDesktopShortcut: true,
    shortcutName: 'Sorry, the Museum is Closed',
    artifactName: 'sorry-the-museum-is-closed-${version}-windows-setup.${ext}',
    differentialPackage: false,
  },

  linux: {
    icon: '../assets/icon-512.png',
    executableName: 'sorry-the-museum-is-closed',
    category: 'Game',
    synopsis: 'Drive a toy car or fly a toy drone through the Art Institute of Chicago after closing.',
    target: [{ target: 'AppImage', arch: ['x64', 'arm64'] }, { target: 'tar.gz', arch: ['x64', 'arm64'] }],
    artifactName: 'sorry-the-museum-is-closed-${version}-linux-${arch}.${ext}',
    desktop: { entry: { Name: 'Sorry, the Museum is Closed', StartupWMClass: 'sorry-the-museum-is-closed' } },
  },
};
