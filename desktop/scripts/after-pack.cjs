// electron-builder's afterPack hook: runs on each packed app before it is signed and before the installers are made.
//
// 1. Flips Electron's fuses, on every platform: the app cannot be turned into a plain Node.js (ELECTRON_RUN_AS_NODE,
//    NODE_OPTIONS, --inspect), and it only runs the code in its own app.asar. Done here rather than with
//    electron-builder's `electronFuses` option because of step 2: that option flips them after this hook, by the
//    executable's name, which on Linux is about to be a shell script.
// 2. Linux only: the executable becomes a small launcher script, and Electron itself moves to <name>.bin. Chromium's
//    sandbox needs unprivileged user namespaces, which Ubuntu 23.10 and later shut off with AppArmor unless an app ships
//    a profile, and a folder unpacked from a download (itch, the tar.gz) cannot have the setuid helper either: Electron
//    then stops at once with "The SUID sandbox helper binary was found, but is not configured correctly". The launcher
//    runs it without that sandbox only when neither is available, the same test electron-builder's AppImage makes.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const LAUNCHER = bin => `#!/bin/sh
# Starts the game. See desktop/scripts/after-pack.cjs in the game's repository for why this script exists.
HERE="$(dirname "$(readlink -f "$0")")"
BIN="$HERE/${bin}"
for a in "$@"; do [ "$a" = --no-sandbox ] && exec "$BIN" "$@"; done
SANDBOX="$HERE/chrome-sandbox"
if [ -u "$SANDBOX" ] && [ "$(stat -c %u "$SANDBOX" 2>/dev/null)" = 0 ]; then exec "$BIN" "$@"; fi
if unshare -Ur true 2>/dev/null; then exec "$BIN" "$@"; fi
exec "$BIN" --no-sandbox "$@"
`;

exports.default = async function afterPack(context) {
  const { FuseV1Options, FuseVersion } = require('@electron/fuses');
  await context.packager.addElectronFuses(context, {
    version: FuseVersion.V1,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false,
    [FuseV1Options.OnlyLoadAppFromAsar]: true,
    [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
  });

  if (context.electronPlatformName !== 'linux') return;
  const name = context.packager.executableName;
  const exe = path.join(context.appOutDir, name);
  fs.renameSync(exe, exe + '.bin');
  fs.writeFileSync(exe, LAUNCHER(name + '.bin'), { mode: 0o755 });
};
