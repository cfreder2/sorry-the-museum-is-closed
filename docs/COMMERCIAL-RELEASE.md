# Commercial release punch list

What has to change before *Sorry, the Museum is Closed* is sold (Steam first, perhaps the Mac App Store later).
The free itch.io release ships the same build, so everything in parts 1–4 lands on itch as well.

Written 12 Dec 2026, from the code at build .250; ticked off at build .252. This is not legal advice. Before Steam, pay an IP lawyer to read
the finished store page and the credits.

Order of work: parts 1–3 before the itch launch; 4–5 before the Steam "Coming Soon" page; 6 before the Steam release.

## 1. The museum's name (trademark)

The game must not read as the Art Institute's, or as made or endorsed by it. Naming it as the *source* of the art
is fine.

- [x] Carving over the Columbus Drive entrance (`src/eastside.js`): blank stone now.
- [x] The name on the bridge's wall (`src/bridgeway.js`): taken off; the wall stays.
- [x] The frieze on the Michigan Avenue front (`src/grounds.js`): `ANNO DOMINI · MDCCCXCII` only.
- [x] Opening TV line: "…and the Art Institute stays closed tonight…" (`src/opening.js:47`). Change it to "the museum".
- [x] Moon map label "Art Institute" (`src/moondome.js:173`). Change it to "Museum".
- [x] Park signpost "Art Institute" (`src/parkdress.js:42`). Change it to "Museum".
- [x] Page description: "…through the Art Institute of Chicago after closing" (`index.html:14`).
- [x] README opening line: rewritten; the repo is private now anyway.
- [ ] Every store page, devlog, trailer and capsule: no museum name, no logo. The lions are 1894 bronzes and can stay
      in the game, but they shouldn't be the face of the store art.
- [x] Keep the factual credits: the collection line in `src/main.js:527`, the end credits in `src/voyage.js:762`,
      the About text in `index.html:702`. Added wherever credits appear (end credits, About, LICENSE.txt): "Not affiliated with or
      endorsed by the Art Institute of Chicago."
- [ ] The secret file's "Director" (`src/secfiles.js`, `src/secterm.js`) must stay unnamed and fictional.
- [ ] Books shelf topic "The Art Institute of Chicago" (`src/books.js:47`, `src/reading.js:147`) names books *about*
      the museum, which is fine as a subject heading. Check it reads that way on screen.

## 2. Rights in what is shown

- [x] Artwork cards' "shown for non-commercial use" (`src/main.js`): shows only on an in-copyright work, and
      `SHOW_IN_COPYRIGHT` is off, so no player sees it. Reword it if that switch is ever turned on.
- [x] **American Gothic** (`PUBLIC_ANYWAY` in `src/collection.js`): the painting is treated as US public domain (the
      renewal came too late), on the owner's word. Its picture is no longer the museum's: the Google Art Project
      photograph from Wikimedia Commons (PD-Art), in `assets/art/`.
- [ ] Still worth asking the IP lawyer about American Gothic: the Figge Art Museum claims it, and no court has ruled.
- [ ] `SHOW_IN_COPYRIGHT` stays off (`src/collection.js`). Confirm no in-copyright work reaches the shipped build.
- [ ] Public domain abroad: Steam sells worldwide. Spot-check works by artists who died after 1955 (life + 70 in
      the EU and UK): "public domain in the US" is not always public domain there.
- [x] Books (see `docs/OPEN-LIBRARY.md`): the desktop builds show drawn cloth bindings, not hot-linked covers, never
      ask Open Library live, and link out to the Internet Archive for public-domain books instead of embedding its
      reader. Borrowable (in-copyright) books are gone from every build.
- [ ] Ask openlibrary@archive.org for a written OK for the web build's covers and reader.
- [ ] Films streamed from Wikimedia Commons (`src/cinema.js`): public domain, CC BY 3.0 and CC BY-SA 3.0 NL. Showing
      them unaltered with their credit is fine commercially; keep each credit on screen as now.
- [x] OpenStreetMap data for the grounds (ODbL): the credit "© OpenStreetMap contributors" must appear in the game's
      credits, not only the README. (End credits and About.)
- [x] **The lion model** (`assets/models/lion_north.glb`): made on a paid Tripo plan from the owner's photo, so
      commercial use is allowed. Listed in THIRD-PARTY-NOTICES.md.
- [ ] itch's AI disclosure line: add the lion model (Graphics).
- [x] Space textures (`assets/space/`) were made with OpenAI image generation, which allows commercial use. Keep the
      credit.
- [ ] **The robots' voice** (`assets/sfx/intruder-alert.mp3`, `warning.mp3`) was recorded from macOS's "Fred" voice
      (commit 93192f5). Apple's macOS licence allows its system voices only for personal, non-commercial use.
      Re-record it: the owner's own voice through the same ring modulator, or a text-to-speech service whose terms
      allow commercial use.
- [x] three.js (MIT): its licence is in THIRD-PARTY-NOTICES.md, which ships beside the desktop builds with
      LICENSE.txt, and the end credits name it.
- [ ] Brand names in the game: none found beyond generic words (Tesla coil, nerf bars). Re-check any new text.

## 3. The building and security

- [ ] The Modern Wing (2009) is a copyrighted architectural work, and its rooms were traced from the architect's
      plans. A walkable 3D interior is untested ground. Ask the IP lawyer; the safe fallback is to make it clearly
      a fictional museum (its name is already off, part 1).
- [ ] Back-of-house: present it as invented (it is: `survey/README.md` says the uses are a guess). No in-game text
      should claim it is the real building's layout.
- [ ] README "How true the building is" sells the real-building angle. Fine for a free fan project; tone it down for
      a paid one.

## 4. Running without the museum's servers

Today the game asks `api.artic.edu` for the collection at start (about 25 requests, cached 12 hours) and loads
images from the museum's IIIF server.

- [x] Ship the collection and its images inside the build: `tools/fetch_images.mjs` saves all 1,648 at 843 px
      (about 400 MB); CI fetches them (cached) and packs them into every desktop build, which then never asks the
      museum's server. The web build still loads them live. A paid game must work offline and when the
      API changes or goes down, and must not put customer load on a museum's servers.
- [x] The API request header carries a personal contact address (`src/collection.js`). If any live call remains,
      change it to dev@snabblesgames.com.
- [x] The films (Wikimedia) skip quietly when they can't load, and the desktop builds draw the book covers. Bundling
      the films is optional (each is a few MB).

## 5. Business and store

- [ ] Decide what the paid Steam version gives that the free itch build doesn't, since they mirror each other.
      Options: itch stays free as the web version and Steam sells the desktop app (signed, offline, Steam features);
      or itch becomes pay-what-you-want; or itch becomes a demo.
- [x] Publisher and copyright: `desktop/electron-builder.config.cjs` says `copyright: 'Chris Frederick'`, and
      `desktop/package.json` has him as author. Both say Snabbles Games, LLC now. Do **not** change the appId
      (`io.itch.cfreder2.sorry-the-museum-is-closed`) once the Mac build is signed.
- [x] Source code: the repo is private, with a proprietary LICENSE.txt (all rights reserved; players may stream and
      post videos). GitHub Pages still serves the web build (GitHub Pro).
- [ ] Actions minutes: a private repo's CI counts against GitHub Pro's 3,000 minutes a month, and macOS runners count
      10×. Every push to main builds Mac, Windows and Linux. Move the desktop builds to tags or a manual run.
- [ ] The code belongs to the LLC only once the owner assigns it: sign a short IP assignment (Chris Frederick to
      Snabbles Games, LLC).
- [x] Privacy policy: <https://snabblesgames.com/privacy/>, linked from the About page.
- [ ] EU/UK: the anonymous device ID is still personal data under the GDPR. Ask the lawyer whether the Settings
      opt-out is enough or a first-run consent prompt is needed.
- [ ] AI disclosure: Steam's content survey asks about pre-generated AI content (code, the space images, the lion
      model, any sounds). Answer it fully; itch's disclosure already ticks Code, Graphics and Sounds.
- [ ] Age rating: Steam's content questionnaire (it covers the robot guards and anything frightening).
- [ ] Store page: capsule images in every size Steam asks for, screenshots, a trailer, a short and a long
      description, tags. No museum name or logo (part 1).
- [ ] Price, a launch discount, and the holiday sale plan.
- [ ] Christmas content (presents, the Candy Cane Express, the tree flag) shows only in December, so a mid-year launch
      doesn't feel off-season.

## 6. Build and quality

- [ ] Mac build signed and notarized under Snabbles Games' Apple Developer team (waiting on the LLC, D-U-N-S and
      enrollment).
- [ ] Windows build signed (Azure Trusted Signing, about $10 a month, or a code-signing certificate), or the
      SmartScreen warning accepted for now.
- [ ] Steam depots for Windows and Mac. Steam Deck: controller support and a Deck compatibility check.
- [ ] Culling check: it was failing on about 27% of views at build .244 (mostly the underground base). Holes and
      pop-in will show up in Steam reviews.
- [ ] Load time: one loading bar and lazy painting files landed (.245, .246); the escapees and collection.json are
      still to do.
- [ ] Copy review of all on-screen words (`.claude/skills/copy-review`) after the changes above.
- [ ] A full playthrough by someone who hasn't seen it, from the front door to the Moon.

## Then, only if itch goes well

- [ ] Approach the museum's licensing office with the itch numbers, if an official tie-in is wanted. Otherwise ship
      the version without the museum's name, which needs nobody's permission.
