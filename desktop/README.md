# Desktop builds

Sorry, the Museum is Closed for macOS, Windows and Linux: the same files the browser build ships (`dist/`, from
`node tools/build.mjs`), in an Electron window.

| File | What it does |
| --- | --- |
| `main.cjs` | The app. Serves `dist/` from `app://museum/` (a privileged scheme, not `file://`), opens the window, handles full screen and links. |
| `electron-builder.config.cjs` | What gets built, and the signing that turns on when its secrets are set. |
| `scripts/after-pack.cjs` | Flips Electron's fuses; on Linux, adds the launcher that copes with Ubuntu's sandbox rules. |
| `scripts/smoke.mjs` | Launches a packaged build, waits for the title screen, takes a screenshot. Fails if the game doesn't get there. |
| `scripts/stage.mjs` | Writes `.itch.toml` into each app folder for butler, and `SHA256SUMS` (GPG-signed when there's a key). |
| `scripts/make-icon.cjs` | Makes `build/icon-mac.png` from `assets/icon-512.png`. |
| `../.github/workflows/desktop.yml` | CI: on every push to main, builds, signs and smoke-tests all three and pushes the ones that pass to itch. |

The game itself doesn't change for the desktop, with one exception. Telemetry reports desktop sessions with the host
`app-mac`, `app-win` or `app-linux` instead of `pages`/`itch`, so `node tools/telemetry.mjs` lists them separately.
Smoke-test runs are marked synthetic, like every other automated run.

## Build on your Mac

```sh
export PATH="$HOME/.nvm/versions/node/v24.10.0/bin:$PATH"
node tools/build.mjs                # from the repository root: makes dist/
cd desktop
npm ci                              # once, or after package-lock.json changes
npm start                           # run it from source (uses ../dist), no packaging
npm run build:mac                   # out/mac-universal/*.app, out/*-mac.dmg, out/*-mac.zip
node scripts/smoke.mjs              # launch it, wait for the title, screenshot to out/smoke/mac-title.png
node scripts/stage.mjs              # .itch.toml + out/SHA256SUMS
```

With no certificate the Mac build is ad-hoc signed. It runs on your own Mac. On anyone else's Mac, Gatekeeper says
the app "is damaged" or "can't be checked" until the build is signed and notarized (see below).

`npm run build:win` and `npm run build:linux` also work on this Mac up to the folders and zips (`out/win-unpacked`,
`out/linux-unpacked`, the tar.gz). The NSIS installer and the AppImage are built with x86_64-only tools. Without Rosetta
those fail with `spawn Unknown system error -86`. CI builds them natively. (`softwareupdate --install-rosetta` would
let them build here too.)

Switches the app takes: `--windowed`, `--fullscreen`, `--devtools`, `--profile-dir=<dir>`. F11 or Alt+Enter toggles full
screen everywhere, and ⌃⌘F does too on the Mac.

Measured on an M4 Pro, build .240: the universal app is 505 MB on disk. The dmg is 223 MB and the zip 216 MB. The
window opens in 0.3 s and the title screen appears in 7–10 s with a fresh profile. The first launch after a build took
19 s, because macOS checks a new binary. The Windows zip is 155 MB and the Linux x64 tar.gz 123 MB. Universal doubles
the Mac download. Separate arm64 and x64 builds would be about half each, but would need two itch channels.

## Secrets, in the order to get them

All are GitHub repository secrets (Settings → Secrets and variables → Actions). Every one is optional. Without them,
builds still run unsigned, and the workflow prints a warning.

### 1. Mac: Apple Developer Program (US$99 a year)

Join at developer.apple.com/programs as an individual. Approval usually takes a day or two. Then:

**Developer ID Application certificate** (the one for apps distributed outside the App Store; the "Apple Development"
ones already in your keychain won't do):
1. Keychain Access → Certificate Assistant → Request a Certificate From a Certificate Authority → saved to disk.
2. developer.apple.com → Certificates → + → **Developer ID Application** → upload the request → download, double-click.
3. In Keychain Access, find "Developer ID Application: Snabbles Games, LLC (TEAMID)", right-click → Export → `.p12`, with a
   password.
4. Secrets: `MAC_CSC_LINK` = `base64 -i cert.p12 | pbcopy`, and `MAC_CSC_KEY_PASSWORD` = that password.

**App Store Connect API key** (for notarization):
1. appstoreconnect.apple.com → Users and Access → Integrations → App Store Connect API → Team Keys → +, access
   **Developer**.
2. Download the `.p8` (you can only download it once). Note the Key ID, and the Issuer ID shown above the list.
3. Secrets: `APPLE_API_KEY_P8` = the whole text of the .p8 file, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`.

With those, CI signs with the hardened runtime, notarizes the app, staples it, then notarizes and staples the dmg.
To do the same locally, the certificate can stay in your keychain:
`CSC_NAME="Developer ID Application: Snabbles Games, LLC (TEAMID)" APPLE_API_KEY=~/keys/AuthKey_XXXX.p8 APPLE_API_KEY_ID=… APPLE_API_ISSUER=… npm run build:mac`.
You can also run `xcrun notarytool store-credentials museum` once and set `APPLE_KEYCHAIN_PROFILE=museum` instead of
the three `APPLE_API_*` variables.
Check a result with `spctl -a -vv "out/mac-universal/Sorry, the Museum is Closed.app"` (it should say "Notarized
Developer ID").

### 2. Windows: Azure Trusted Signing, now called Azure Artifact Signing (about US$10 a month)

The Basic tier is US$9.99 a month and covers 5,000 signatures, far more than needed. Microsoft verifies your identity,
and the certificate carries your legal name. Eligibility changes, so check the current docs before paying. When
written: individual developers could apply from the US and Canada; organisations needed a verifiable history (in some
regions, three years). Validation can take from hours to over a week.

1. An Azure subscription (pay as you go). Under Subscription → Resource providers, register `Microsoft.CodeSigning`.
2. Create a **Trusted Signing account**. The region sets the endpoint, for example East US is
   `https://eus.codesigning.azure.net/`.
3. Give yourself the role **Trusted Signing Identity Verifier** on the account. Then do Identity validation →
   **Public** → Individual. Wait for "Completed".
4. Create a **Certificate profile** of type **Public Trust**, using that validation.
5. Microsoft Entra ID → App registrations → New (for example "museum-ci") → Certificates & secrets → new client
   secret. On the Trusted Signing account, give this app the role **Trusted Signing Certificate Profile Signer**.
6. Secrets: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID` (the app registration's ids), `AZURE_CLIENT_SECRET`,
   `AZURE_SIGNING_ENDPOINT` (the URL in step 2), `AZURE_SIGNING_ACCOUNT` (account name), `AZURE_CERT_PROFILE` (profile
   name), and `AZURE_PUBLISHER_NAME`. The last one is the certificate's subject CN exactly, normally your validated
   legal name.

electron-builder signs through Microsoft's `TrustedSigning` PowerShell module. It works only on a Windows runner,
which CI uses.

The alternative is a standard OV code-signing certificate, about US$200–400 a year from Sectigo, DigiCert, SSL.com or
Certum. Since June 2023 its key must live on a hardware token or a cloud HSM, so you usually don't get a `.pfx` you can
put in a secret. If you do have one: `WIN_CSC_LINK` (base64 of the .pfx) and `WIN_CSC_KEY_PASSWORD`. A cloud HSM such
as SSL.com eSigner or DigiCert KeyLocker needs its own signing tool instead, through electron-builder's `win.signtoolOptions.sign`
hook. Neither kind of certificate removes the SmartScreen warning at first. SmartScreen builds reputation from
downloads over time, with both kinds.

### 3. Linux: a GPG key (free)

Linux has no OS-level signing gate. Players who care check `SHA256SUMS` and its signature.

```sh
gpg --quick-generate-key "Snabbles Games, LLC <dev@snabblesgames.com>" ed25519 sign 3y
gpg --armor --export-secret-keys <fingerprint>   # → secret GPG_PRIVATE_KEY
gpg --armor --export <fingerprint>               # publish: keys.openpgp.org, and/or the itch page
```

Set `GPG_PASSPHRASE` too if the key has one. Players check with
`gpg --verify SHA256SUMS.asc SHA256SUMS && sha256sum -c SHA256SUMS --ignore-missing`.

### 4. itch.io: `BUTLER_API_KEY`

This is the same secret `itch.yml` already uses. The desktop workflow pushes on every push to main (a newer push
cancels a run still building), or when you start it by hand with **Push to itch.io** ticked. Each build goes up only
if it passed its own smoke test, signed or not (the owner launches unsigned: Gatekeeper and SmartScreen
each ask once, and the itch page says how to get past them). Signing turns on by itself once its secrets are set.
Each folder goes to its channel: `out/mac-universal` → `mac`, `out/win-unpacked` → `windows`, `out/linux-unpacked` → `linux` (x64). The
`html` channel is not touched. After the first push, set each upload's platform on the itch Edit game page if itch
didn't detect it.

## Testing Windows and Linux in CI

`desktop.yml` runs on every push to main, by hand, or for a `desktop-v*` tag. A tag or a run by hand without
**Push to itch.io** builds and tests without uploading anything.

```sh
git tag desktop-v2026.12.9-test1 && git push origin desktop-v2026.12.9-test1
~/bin/gh run watch $(~/bin/gh run list -w desktop -L 1 --json databaseId -q '.[0].databaseId')
```

Or Actions → desktop → Run workflow, or `~/bin/gh workflow run desktop.yml -f push_itch=false`.

Each OS job builds the app, then launches it and waits for the title screen:
- **mac**: the universal app, on the runner's GPU.
- **windows**: the unpacked folder (what itch installs), then the NSIS installer installed silently and the installed
  copy launched.
- **linux**: the unpacked folder and the AppImage, under Xvfb. The runner blocks user namespaces as Ubuntu 24.04 does,
  so this also exercises the sandbox fallback in the launcher.

Windows and Linux have no GPU, so they draw with SwiftShader (`--software-gl`). Reaching the title takes minutes there,
and the time limit is 10 minutes. SwiftShader doesn't start on macOS, which is why the Mac job uses the runner's GPU.

**Reading the results**: open the run → Artifacts.
- `smoke-<os>` holds, for each launch: `<label>-title.png` (the screenshot), `<label>-result.json`, `<label>-console.log`
  (everything the page logged, with seconds since launch) and `<label>-app.log` (Electron's own output).
- `result.json` has `ok`, `secondsToTitle`, `gpu` (the WebGL renderer: "SwiftShader" in CI), `telemetry` (the HTTP
  status of the page-open record sent to Supabase from the desktop origin; 204 is right) and `consoleErrors`.
- A failed job still uploads these. `error` says why: the app quit, no title in time, or a blank screen.
- `desktop-<os>` has the installers and archives plus `SHA256SUMS`.

```sh
~/bin/gh run download <run-id> -n smoke-windows -D /tmp/smoke-windows && open /tmp/smoke-windows/windows-title.png
```

## Trying them by hand on an Apple-silicon Mac (UTM)

UTM (mac.getutm.app, free) runs ARM virtual machines at near-native speed. Both guests below are ARM. Windows
runs the x64 build through its own emulation. Linux has a native arm64 build (CI makes `-linux-arm64.AppImage` and
`.tar.gz` alongside x64).

**Windows 11 ARM**
1. Get the Windows 11 ARM64 ISO from Microsoft's download page, or use CrystalFetch (from the UTM site) to build one.
2. UTM → Create → Virtualize → Windows → the ISO. 8 GB RAM and 4 cores help. Tick "Install drivers and SPICE tools".
3. Install Windows. With no internet during setup, Shift+F10 then `OOBE\BYPASSNRO` lets you skip the account.
4. In the VM, download `desktop-windows` from the Actions run (sign in to GitHub in Edge), or share a Mac folder through
   UTM's shared directory. Run the `-windows-setup.exe`, or unzip and run `Sorry, the Museum is Closed.exe`.
5. Expect the SmartScreen "Windows protected your PC" box while unsigned: More info → Run anyway. That box is what
   signing is for. The VM has no 3D acceleration, so the game renders in software and is slow. This tests that it
   starts and plays, not how it performs.

**Ubuntu 24.04 ARM**
1. Download the Ubuntu 24.04 Desktop arm64 ISO (ubuntu.com/download/desktop, the ARM link, or cdimage.ubuntu.com).
2. UTM → Create → Virtualize → Linux → the ISO. Under Display, pick a `virtio-gpu-gl-pci` card ("GPU Supported") for 3D.
3. In the VM, get the `desktop-linux` artifact. Then either:
   - `chmod +x sorry-the-museum-is-closed-*-linux-arm64.AppImage && ./sorry-…AppImage`. Ubuntu 24.04 needs
     `sudo apt install libfuse2t64` for AppImages first, or add `--appimage-extract-and-run`.
   - or `tar xzf …-linux-arm64.tar.gz` and run `./sorry-the-museum-is-closed` in the folder.
4. To test the x64 build as itch players get it, use an x86-64 PC. Alternatively, create the VM with "Use Apple
   Virtualization" and "Enable Rosetta" and set up Rosetta for Linux (UTM's docs explain it). That route is slower to
   set up.

Smoke-test a build in either VM the same way CI does: install Node, then
`node scripts/smoke.mjs --app <path to the exe or binary>`.

## Notes

- The game is served from `app://museum/`, a standard, secure scheme with fetch and CORS. Saves live in Electron's
  profile: `~/Library/Application Support/Sorry, the Museum is Closed`, `%APPDATA%\Sorry, the Museum is Closed`,
  `~/.config/Sorry, the Museum is Closed`. They are separate from the browser's saves.
- `tools/build.mjs` leaves `data/pvs.json` (the visibility table) out of `dist/`, as of build .240. The game then logs
  "visible: no data/pvs.json" and culls nothing. That happens in the itch browser build too. The desktop config copies
  the file in itself. Adding `'data/pvs.json'` to `SHIP` in `tools/build.mjs` would fix itch as well.
- The frame-rate readout at the top of the screen comes from the game (`SHOW_FPS` in `src/main.js`), not from the
  wrapper.
