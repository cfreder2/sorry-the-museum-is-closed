# On-screen words

A tracker for every place the game puts words on the screen, so that the ones that tell the player where to go or
what to press can be found and taken out.

**The owner's rule (2026-12-05):** "We don't want to tell the player all that information. The mouse should guide the
player automatically; the game should handle it, not the text. Whenever we rely on words to direct the player, we need to
track those instances and eliminate them."

So a line that **directs** (where to go, what to press, how to play) is a defect to fix, unless it sits inside a panel
the player opened on purpose (a menu, a minigame's own screen). Lines that **report** what just happened (feedback),
lines that are **story** (the Director's notes, room lines), and **controls** (button labels, menus) stay. They stay
short (see the museum short-messages rule), and they must not pile on top of each other.

Built on 2026-12-05 from build 2026.11.25.123 (main at 111650d). It reads the code (every `say`, `once`, `callout`,
caption, hint, card and panel line in `src/`) and the screen: thirteen ?at= jumps and the cold opening were each played
headless for about two minutes, driving on a fixed pattern, with every visible piece of text logged against game time.
Two jumps were also played at phone size (844×390).

**In flux.** Other work is changing text right now: the story clues and TOP SECRET reveals (`story.js`, `staffnotes.js`,
`secfiles.js`, `nests.js`, the room lines in `finale.js`), the rhythm game (the tone panel in `finalelaunch.js`), the
lockdown and run to the ship (`baserun.js`, `guards.js`; the blaster is being removed), the alien families
(`specimens.js`), the begging mice (`mice.js`). Rows in those files are marked *in flux*. Check them again once that work
lands, before acting on them.

## The channel and the guide mouse (2026-12-05, words pass)

**One channel.** Every toast and callout now goes through `src/words.js` (`G.words`): `say`, `once`, `k.say`, `k.once`,
`callout`, `k.callout` all land there. One line on screen at a time; danger (`now`) goes first, but only after the line up
has had time to be read (1.5 s or more, by its length); a big callout (THROWN OUT, LOCKDOWN) is never cut short, and while it is up the room
name, the action card and the lamp card step aside; a stunt's callout is minor and is dropped if a line is up; a line
waiting more than 8 s, or for a room already left, is dropped; in the lockdown only danger lines are shown; a cutscene
holds the queue. A sentence that directs (a key prompt, "Head for…", "Follow…", "Drive in…", control keys) is cut from
the line before it is shown, so a direction left in a file we have not reached still never shows. `G.words.log` and
`G.words.dropped` list what was shown and what was cut or dropped, and why.

**The guide mouse** (`src/guide.js`, `G.guide`). A glowing mouse, the same figure as the mice in `src/mice.js`, comes out
when you have made no headway for 25–40 s, or just after a step of the story is done, and runs ahead to the green "?"
(the story's marks: it and the map always agree; out in the snow before you are in, the vent). It stops at doorways,
stairs, lifts and jumps, sits up and looks back until you come, and goes on as you follow; near the place it flares and
is gone. It keeps out of looks, cutscenes, races, the heist and the voyage. In the lockdown it shows only for the
generator hall's breakers (after the loader, until the power is on), and stays clear of the robots.

**Adding a line (for helpers).** Use `k.say(text, hold)` or `k.once(key, text, hold)`; keep it to a few words that say
what happened or what is there. Never say where to go or what to press: the action card shows the key and verb, and the
guide mouse shows the way. If it is danger, pass `now` (`k.say(text, 0, 3, true)`). If it is the rule of a panel the
player opened on purpose, pass `{ keep: true }` as the fifth argument (`k.say(text, 0, 4, false, { keep: true })`), and
nothing is cut from it. Do not write to `#toast` or `#trick` yourself. To check a line, `G.words.direction(text)` says
whether the channel would cut it.

Statuses in the tables: **done** (cut, shortened or kept, with who did it), **in flux** (in a file another helper is
changing: the channel cuts the direction on screen where it says so), **open**.

## Counts

785 distinct lines. The same words in one file are one row; a line that changes with the game state is one row, with
its versions written `[a | b]`.

| class | lines | meaning |
|---|---|---|
| **DIRECTION** | **180** | Tells the player where to go, what to press or how to play. These are the defects. |
| FEEDBACK | 309 | Reports what just happened: scores, "Lights on.", "THROWN OUT". Keep, short. |
| STORY | 264 | The Director's notes, room lines, the mice, the craft. Keep, short. |
| CONTROL | 31 | Button labels, action cards, menu words. Keep. |
| DEV | 1 | The ?at= jump line ("Jumped to museum: 20 awake."); never seen in normal play. |

By area:

| area | DIRECTION | FEEDBACK | STORY | CONTROL |
|---|---|---|---|---|
| outside (grounds, park, harbour, opening) | 21 | 34 | 26 | 3 |
| museum (galleries, features, minigames) | 92 | 190 | 138 | 15 |
| thread (story, lamp, mice, guards, HUD) | 37 | 28 | 31 | 3 |
| Sub-level 9 | 4 | 7 | 19 | 3 |
| base (lockdown, run, blast door) | 12 | 13 | 18 | 0 |
| launch (console, tones, hangar) | 8 | 17 | 5 | 1 |
| space and the Moon | 6 | 16 | 20 | 0 |
| menus | 0 | 4 | 7 | 6 |

The 180 DIRECTION lines, by kind and by proposed action:

| kind | lines | | action | lines |
|---|---|---|---|---|
| KEY: a button prompt ("E to read it") | 67 | | cut | 121 |
| WAY: where to go | 55 | | replace with guide | 26 |
| GOAL: a challenge's target | 25 | | shorten | 31 |
| RULES: how a minigame works | 15 | | keep (in a panel the player opened) | 2 |
| CTRL: control keys | 10 | | | |
| DANGER: a threat | 8 | | | |

Does the world already do the job of each DIRECTION line?

- **Yes, for 79.** The action card, the USE button, a lit door or an in-world screen already says it, so the line can
  simply go.
- **In part, for 83.**
- **No, for 18.** These need the guide mouse or a new cue before the words can go.

84 rows are in files that other helpers are changing (*in flux*); 40 of them are directions.

## Collisions: what the owner is seeing

Every collision below was either seen on screen in the headless runs (game time and screenshot given) or read in the
code where a run could not reach it (marked *code*). Ten of the screenshots are on one sheet, `docs/on-screen-words/collisions.jpg`; the
full set (120) was left in the helper's scratch folder and is not kept. "Stacked" means two lines up at once in different places;
the toast (34%) and the callout (40%) never shared pixels at 1280×720 or 844×390, but they read as one muddle.

The pattern behind most of them: **one thing is described by several channels at once** (a toast, the action card, the
USE button, an in-world screen), and **the toast queue delivers lines late**, so a line about the last room arrives in
the next one.

| # | what the player sees | lines | evidence | fix | status |
|---|---|---|---|---|---|
| C1 | **The start pile-up.** Four toasts back to back in the first 18 s of play, and more queued behind them: the drive keys, the vent ("left of the doors"), the ramps, the jump keys. The 30 s and 70 s vent hints, YOU'RE IN and "Every outside door has just unlocked behind you" are queued after. The entrance-hall cutscene holds the queue and lets it all out when it ends. | W127, W128, W129, W130, W131, W132, W029, W282 | cold opening, game time 221.8–240.0 s (the cutscene ran slowly headless) | Cut all four. The guide mouse runs to the vent; ramps are seen; keys go to the pause screen. | done (words pass): the start lines cut; out in the snow the guide mouse leads to the vent |
| C2 | **The light switch, said three ways at once.** A toast "Light switch by the door.", a second toast "A light switch, with a second one at skirting height for people your size. E works it.", and the action card "Light switch · the lights are off · E lights on". Seen in every indoor run, phone too. In museum-20 the first toast came in G200 and the second 8 s later in the lobby. | W143, W146, W511 | museum-3 70.6 s (card) + 70.8 s (toast), museum-3-multi-12; sl9 0.4 s and 56.1 s; crates 55.9 s; way 22.6 s; phone-museum-3 | Cut both toasts. The card already says it. | done (words pass): both toasts cut; the action card stays |
| C3 | **The console, four lines in 70 s about one thing.** "Five keys. A mouse on top." (feature hint), "A console with five keys, and a mouse on it." (room line), "Oh. Only a mouse. A glowing one, in the big chair.", "Five pads. The craft has something to say." | W682, W693, W684, W722 | console 8.8, 14.5, 26.3 s; phone-console 8.7, 26.7 s | Keep one story line (W684). Cut the hint and the room line. *In flux* (finale.js, finalelaunch.js). | in flux (finale.js, finalelaunch.js); the feature hint is an action card now |
| C4 | **The tone game's state, three times over.** The toast "Five pads. The craft has something to say." sits on the top edge of the tone panel, the panel says "PHRASE 1 OF 3 · LISTEN", and the control room's screens say "CRAFT: LISTENING / PHRASE 1 OF 3". On a desktop the panel hides the craft's own screen and the console behind it; on a phone it covers 240 of 390 px. | W722, W711, W710, W712, W699 | console-20-multi-08; phone-console 80.0–82.6 s, phone-console-20-multi-08 | Keep the in-world screen; cut the toast; the panel shows the pads only. *In flux* (rhythm game). | done (rhythm game, .131): no words over the tone game |
| C5 | **Lockdown start.** The LOCKDOWN callout, "Alarms. Drive!", two trophy cards, "A green ? on the map: where to look next.", a file card and "Shut tight. Something in the lab?" inside 13 s, while being chased. | W665, W653, W525, W660 | lab 0.3–12.9 s; crates, power, way 0.1–7.0 s; tunnel 18.9 s; check 0.2–17.4 s, where the LOCKDOWN and PROJECT GREEN CHEESE callouts came 0.4 s apart and the second wiped the first (the trophy cards are partly from the jump itself); lab-20-multi-01, tunnel-20-multi-02 | Keep LOCKDOWN (feedback). Cut "Alarms. Drive!" (the sirens say it) and the map line. *In flux* (baserun.js). **Done in the lockdown branch:** "Alarms. Drive!" and the s1 hint cut; nothing is called out within 1.5 s of LOCKDOWN; the base’s room lines wait for the alarm to stop. | done: the channel drops waiting lines in the lockdown; the map line cut; no "Drive!" (.134) |
| C6 | **"Caught. Back to the checkpoint." on a loop.** Sixteen times in 105 s in the tunnel run, eleven in the way run, with nothing to say what caught you or why. | W667 | tunnel 25.6–130.7 s (every ~6 s); way 12.9–124.0 s; check 28.9–102.2 s (seven times) | Say it once, or not at all: the jump back is the message. *In flux* (baserun.js). **Done in the lockdown branch:** no line at all; caught = into the SL9 bin, THROWN OUT, once. | done, lockdown branch (.134) |
| C7 | **The Light Run's start line, underground.** "The Light Run: through the arch to start the clock." fired in the base's Robot Bay, under Butler Field. lightshow.js:813 tests only the flat distance to the arch, not the height. | W013 | crates 73.3 s (logged; it was alone on screen, so no screenshot) | A real bug: add a height test (or `!G.plan.under`). The arch itself is the invitation; cut the line. | done (words pass): cut |
| C8 | **"A green ? on the map: where to look next."** fires whenever the story's next mark changes: mid-lockdown, at the console, 4 s after a jump. It points to a map the player has not opened. | W525 | museum-20 4.3 s; lab, crates, power, way 7.0 s; tunnel 10.0 s; console 20.3 s; sl9 8.8 s | Replace with guide: the mouse goes where the ? is. Keep the ? on the map. | done (topsecret helper and words pass): cut |
| C9 | **The security robot, said wrong.** "A security robot! Duck behind the coat check till it passes." fired in Gallery 200, where there is no coat check (the lobby bot was within 15 m through a doorway), over a picture's placard. | W522 | museum-20 13.8–15.3 s, museum-20-multi-10 to 13 | Cut. The beacon tick and its light cone are the warning. | done on screen: the channel shows only "A security robot!"; the words are still in guards.js (in flux) |
| C10 | **Toast stacked on a callout.** "A light switch…" over "1.4 SECONDS OF AIR"; at phone size "Lost & Found. Bring back what visitors dropped…" over "1.3 SECONDS OF AIR"; "Oh. Only a mouse…" over "1.3 SECONDS OF AIR". | W146, W125, W684, W287 | crates-20-multi-09 (toast, callout and the switch card all at once); phone-museum-3; phone-console 26.7 s | When the toast is up, drop the stunt callout to the stunt line (60%), or hold it. | done (words pass): one line at a time; stunt callouts are minor and give way |
| C11 | **Space: five voices at once.** The stage "OVER THE EARTH · NIGHT SIDE", the autopilot chip ("Auto pilot engaged · MANUAL CONTROL T"), a work's card ("Stacks of Wheat… E look closer"), the caption "The Moon, ahead. The art is aboard.", the key line "Drive round the cabin. The craft flies itself.", and a secret card in the top left lying over the stage line. | W734, W728 | space 0–6 s, space-20-multi-01 | Cut the key line (nothing to do but drive); hold trophy cards during the voyage captions. | in flux (voyage.js) |
| C12 | **The Moon: the mice said twice.** The caption "Back on the Moon. The mice have the art on their carts." and the key line "W A S D drive · Space jump (hold it: higher) · R back to the ramp · the mice carry the art · into the dome when you are ready", both up together. | W736, W729 | landed 0.3–13.6 s, landed-20-multi-01 | Cut the key line; the mice and their carts are on screen. The dome door is the guide's target. | in flux (voyage.js, moon*.js) |
| C13 | **SL9: a card asked for before any card exists.** "A blast door, and a card reader. It wants a card." 14 s after arriving, before the card has been seen or mentioned; then "A whiteboard somebody has left written on. E to read it." and the switch lines on top. | W664, W136, W146, W511 | sl9 14.5, 50.5, 52.7, 56.1 s | Cut. The reader's red light says it; the guide mouse goes to the card. *In flux* (finale.js). | in flux (finale.js) |
| C14 | **The guard catch, four channels for one event.** An immediate toast, the THROWN OUT callout, the "CAUGHT · Being escorted out of the building…" card, then "Caged, carried out and binned. It cost you nothing but the h…". | W562, W563, W564 | *code*: guards.js:918, 989, 992 | One: THROWN OUT. *In flux* (guards.js). **The base’s catch (lockdown branch):** THROWN OUT only, no toast. The museum’s own catch is unchanged. | partly: THROWN OUT now holds the screen (nothing else shows under it); the card and the binned line are in guards.js (in flux) |
| C15 | **Hands full, worded three ways.** "Your hands are full: take something back first." / "A lance, but your hands are full: take something back first." / "A small brass key, but your hands are full." | W199, W185, W384 | *code*: features.js:95, feature-upstairs.js:146, 410 | One short line for all: "Hands full." Better, show what you carry. | done (words pass): "Hands full." everywhere |
| C16 | **Lost & Found directs three times.** On pick-up ("Somebody will want that back: hand it in…"), on passing the desk ("Bring back what visitors dropped…"), and on handing in ("hand in what you found…"). | W123, W125, W126 | phone-museum-3; *code*: lostfound.js:123, 132, 134 | Keep the desk's card; cut the toasts. | done (words pass): shortened, no directions |
| C17 | **Who lights the way: four sources, which can disagree.** The gift shop ("The way is lit."), the crayon map present ("It shows the way to…"), main.js:823 ("The way to the {label} is lit on the floor…"), and the story's green ?. Two of these can be live at once and point to different places. | W226, W309, W310, W283, W525 | *code*: giftshop.js:339, presents.js:71, main.js:823, hud.js:126 | One "way" at a time, owned by the guide mouse; the others hand it a target. | open: the lit ways the player asks for (gift shop, crayon map, way offer) remain; the guide mouse follows only the story's marks |
| C18 | **"Follow a mouse", three ways.** The Green Cheese file's hint "Follow a glowing mouse home.", the green ? on the map, and mice.js:433 "A glowing mouse, right out in the open! Follow it home." | W548, W525, W526 | *code*; museum-3 run | The glowing mouse *is* the guide: no words. *In flux* (mice.js, story.js). | done: the file hint cut (topsecret helper); the channel cuts "Follow it home."; the guide mouse does the following |
| C19 | **The joust's 25-word rules, while you need to drive.** "A joust! Ride to the doors at the far end, turn, and charge…" as a toast at the moment the knight starts. | W091 | *code*: feature-upstairs.js:207 | Shorten to "A joust!"; the knight's charge shows the rest. | done (words pass): "A joust!" |
| C20 | **The heist: the brief three ways.** "THE HEIST IS ON" callout, a 20-word toast "To {room}, on {floor}: {clue}…", and the heist HUD with the same target. | W231, W102 | *code*: heist.js:373–374 | Keep the callout and the HUD; cut the toast. | done (words pass): the brief toast cut; callout and HUD stay |
| C21 | **The green lamp card sits on the room name.** `#gcard` is at 14% from the top, `#room` at 15%: entering a room during a lamp beat puts one on the other. | (`#gcard`, `#room`) | *code*: greenlamp.js:93–102, style.css | Move `#gcard` or hold `announce` during a lamp beat. | done (words pass): the room name hides while the lamp card is up |
| C22 | **The map, twice at the lobby.** "A museum map, by the doors." then "The museum map. Open it to see the whole building." | W273, W122 | museum-20 10.0 s; phone-museum-3 | Keep the first (feedback); cut the second. | done (words pass): the second line is an action card now |
| C23 | **Calm room lines during the alarm.** Arriving in the tunnel and the checkpoint mid-lockdown, after "Alarms. Drive!": "Under the railway, under Columbus Drive. The lights know you are coming." and "A base, under Butler Field. The guard on duty has not moved in years." The words say quiet; the sirens say run. | W683, W685, W653 | check 8.7, 11.6, 23.2 s; tunnel 4.2 s then LOCKDOWN at 18.9 s | Hold the arrival lines while the lockdown is on. *In flux* (finale.js `_arrive`). | done (words pass): waiting calm lines are dropped while the alarm is on |

Two things the runs did **not** show: no two toasts ever overlapped each other (the queue prevents it), and no run caught
two toasts with *opposite* directions on screen at the same moment. The contradictions are spread over time: C7 (a
Light Run line underground), C9 (a coat check that is not there), C13 (a card you have not met), C17 (two lit ways), C23 (calm words over an alarm).

## The guide mouse: what it needs to be told

The owner's fix for the DIRECTION rows is a mouse that leads the player, not a line that tells them. Most of what that
mouse needs already exists: **`story.js` already works out the next objective.** `_next()` (story.js, around line 324)
returns the next thing to do, and `_pointers()` (around line 300) writes it to `G.mapMarks` as an entry with
`story: true`. That entry is the green ? on the map, and it is what hud.js:119–126 pulses on the radar and announces with
"A green ? on the map: where to look next." (W525).

**Recommendation:** the guide mouse reads the same `story` mark. Then the map, the mouse and the Green Cheese file always
agree, and there is one source of "where next" instead of the four in C17. Extend `_next()` where it returns nothing
today:

- outside, while the museum is locked (it requires `!G.plan.locked`)
- after the museum is open (`S.open`)
- the ending, past `'found'`

The objectives in order, with the code that already knows where each one is:

| # | objective | the code that knows where it is | words that say it today (to cut once the mouse does) |
|---|---|---|---|
| 1 | Get in: the air vent left of the doors (or the roof pane) | plan.js:116 `vent`; the holes at plan.js:163–181 | W128, W131, W132 (main.js:547, 599, 600) |
| 2 | The entrance hall (cutscene) | entry.js `ENTRY_WORK` | W029 YOU'RE IN (feedback, keep) |
| 3 | The saucer comes back: herd it to the vent | `G.probe.where()`; probe.js:461, 690 | the probe's own lines (thread table) |
| 4 | The harbour light and the keeper's hut | probe.js `hut.log`; harbour.js `L.light` | harbour/probe rows (outside table) |
| 5 | Wake pictures with the green lamp | paintlife.js `spots(k)` and its `lives` | W521 "Look at a picture. Hold E to scan it." |
| 6 | The rings at Butler Field | story.js `this.silo` | the story's file hint |
| 7 | The mouse nests | story `_next()` → `nextNest`; `mice.list` `m.pts[0]`, `m.hole` | W526, W548 *in flux* |
| 8 | The Director's desk | `N._desk()` (staffnotes) | staff-note rows *in flux* |
| 9 | The whiteboard | `G.boards.byId.clue` | W136 |
| 10 | The clue picture, and the passage behind it | `S.clue.art` | story rows *in flux* |
| 11 | The lift down to Sub-level 9 | secret.js:408 | W622 and the lift lines (sl9 table) |
| 12 | The robot control panel | `G.robotctl.where` | robotctl.js:282–283 |
| 13 | The keycard | finale `cardAt` | — |
| 14 | The blast door | `F.F.blast` | W664 *in flux* |
| 15 | The run to the ship: checkpoints, breakers, the loader | baserun `R.checkpoints` (baserun.js:436, 540), `R.power`, `R.loader` | W653, W660, W667 *in flux* |
| 16 | The console | `G.finale.console.position` | W693, W682 *in flux* |
| 17 | More living pictures, if the craft is short | finalelaunch.js:238; paintlife `spots` | W698 "Wake them with the green lamp: hold E at a painting." |
| 18 | The hangar beam | finalelaunch `startBeam` | the beam lines (launch table) |
| 19 | The Moon: the ramp, the dome door, the file, the track arch, the base mouth | moon.js:25 `DOME`; voyage.js:1105 `fileIn`; voyage.js:926 (arch); `MOUTH` | W729, W731 |

Side activities (the Light Run, the joust, the heist, Lost & Found, the gift shop's lit way) should not take the mouse
unless the player starts them; then the activity hands the mouse its target (the gift shop's `gb.def`, the heist's `p.r`,
the Light Run's `gateAt`).

## How words reach the screen

| channel | where on screen | how long | notes |
|---|---|---|---|
| **toast**: `say()`, `k.say()` (main.js:765) | centred, 34% down, italic | 5 s default (each call sets its own) | One queue. One line at a time, so toasts never overlap *each other*: they **queue**, and a line can show a minute after the moment it was about. `say(…, now=true)` jumps the queue and cuts off what is showing. A cutscene holds the whole queue, then lets it all out at once when it ends. |
| **toast once**: `once()`, `k.once()` (main.js:766) | as toast | 6 s default | Once a game, keyed. Most "X. E to do it." prompts are these. |
| **feature hint** (`hint:` on a feature's `near()`) | as toast | 6 s | main.js:1656: shown once, through `keyed()`, when you first pull up to a feature. Same queue. |
| **callout**: `callout()` (main.js:1031) | centred, 40% down, large gilt capitals | 2.2 s | Its own element (`#trick`). It does **not** wait for the toast queue. A two-line toast at 34% and a callout at 40% overlap on any screen under about 900 px tall. |
| **room name** (`announce`, main.js:779) | centred, 15% down | 3.6 s | Gallery number and its artists, on entering a room. |
| **action card** (`#placard`: `actPrompt`, `card:`) | foot of screen, centred | while near | The thing's name, a line, and the key with its verb ("E lights on"). This already does the job of most "E to …" toasts. |
| **USE button** (`#bLook`) | touch, bottom right | while near | Its label is the verb: LOOK, READ, PLAY, OPEN, LIGHTS, TAKE… |
| **work label** (`#label`) | left middle | while studying a work | Title, artist, the numeral of the twenty. |
| **green lamp caption / card** (`#gcap` bottom 15%, `#gcard` top 14%) | bottom / top | set per beat | The lamp scene. `#gcard` sits on top of the room name (15%). |
| **scan hologram** (scanholo.js) | in the world, by the frame | the scan | "SCANNING", "NO ANOMALY DETECTED", "CRYSTAL DETECTED", "MARKED FOR TRANSPORT". In the world, not over it: the model to copy. |
| **trophy / secret / file card** (`#trophyToast`, trophies.js `toast()`) | top left | ~4 s each, queued | Covers the loop pill (the twenty). |
| **stunt line** (`#stunt`) | 60% down | 2.6 s | The trick being done in the air. |
| **voyage**: `_cap`, `_call`, `_hint`, `_stage` (voyage.js:351–357) | caption 24% down; call big; key line at the foot; stage top left | 3.5–6 s; key line and stage stay | Space and the Moon. The key line stays up until cleared. |
| **tone panel** (gone, 2026-12-09) | was over the console, foot of screen | was while playing | Taken out: the game is played on the console in the world, nothing over the picture (the owner, 2026-12-09: "I thought we wanted to remove this ux overlay, and do this all in game?"). Its LEAVE button and the keys' captions 1 to 5 went with it. The phrases are dots on the cargo display, no words; on glass the pause button stays (it steps away from the pads). |
| **in-world screens**: `_screen`, `_board` (finalelaunch.js) | the control room's monitors | while set | "CRAFT: LISTENING", "PICTURES 20 / 20". In the world: fine, unless a toast repeats them. While the call is played the cargo display shows the phrases as dots (no words) in place of PICTURES n / 20. |
| **minigame panels** (Simon, heist brief and HUD, ice fishing, Light Run HUD, the restoration, repair, poker, arcade, shop, vending) | their own | while open | The player opened them: rules there are acceptable, but short. |
| **Green Cheese file** (story.js, pause screen) | pause menu | on request | Each page's `line`, and a dim `hint` for the first page not yet found: a direction, but one the player asks for. |

## Every line, by area

Columns: **id**, the **text** exactly as written (`{…}` is filled in at run time, `[a | b]` means one or the other),
**file:line** (more lines where the same text appears again), **channel**, **class** (and for directions the kind:
KEY a button prompt, WAY where to go, RULES how a minigame is played, CTRL control keys, DANGER a threat, GOAL a
challenge's target), **when it fires** (the function and the condition around the call), **collides with** (ids seen on
screen at the same moment in the headless runs), **replacement in the world** (and whether the world already does it),
**action** (cut · replace with guide · shorten · keep as feedback · keep as story · keep), **status**.

Directions are listed first in each area. The other lines are folded away under each area's table.

### Opening, street and grounds

84 lines, 21 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W001 | Aim the bat with the stick, swing as the ball arrives: Space, or SWING. | ballpark.js:883 | toast once, on pulling up (feature hint), 6 s | DIRECTION · RULES | near: this.on |  | The bat follows the stick; the blue ring already shows where the pitch crosses. First pitch slow, with the ring pulsing. (world does it: part) | shorten | done (words pass): cut by the channel |
| W002 | [null \| A note pinned to the backstop. E to read it.] | ballpark.js:885 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: N && Math.hypot(p.x - N.spot.x, p.z - N.spot.z) &lt; 0.85 && Math.… |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “[null \| A note pinned to the backstop.” |
| W003 | The snowman pitches to cars: the drone can only watch. | ballpark.js:887 | toast once, on pulling up (feature hint), 6 s | DIRECTION · WAY | near: v.kind !== 'car' |  | A drone at the plate: the snowman shakes his head and points at the garage (a gesture, no words). (world does it: no) | cut | done (words pass): now “Cars only.” |
| W004 | The snowman pitches to cars. Come back in one. | ballpark.js:887 | toast, 5 s | DIRECTION · WAY | act: v.kind !== 'car' |  | A drone at the plate: the snowman shakes his head and points at the garage (a gesture, no words). (world does it: no) | cut | done (words pass): now “Cars only.” |
| W005 | Home Run Derby. E to step up to the plate. | ballpark.js:888 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Home Run Derby.” |
| W006 | [Ten pitches. The blue ring shows where each will cross: put the bat on it with your left thumb, then SWING as the ball arrives. \| Ten pitches. The b… | ballpark.js:908 | toast, 5 s | DIRECTION · RULES | _start |  | The blue ring and the bat already teach it: make the first pitch slow and the ring pulse; keep at most "Ten pitches." on the scoreboard. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W007 | A snowman on the mound, a ball in his hand. Pull into the batter’s box beside the plate. | ballpark.js:959 | toast once a game, 6 s | DIRECTION · WAY | update: k.close(this.H, 7, 1.2) && !this.on |  | The batter’s box chalk glows when the toy is near the field; the snowman waves the bat at it. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W008 | Snow Ball. E to dance. | bandshell.js:469 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.mode === 'idle' && (v.kind === 'car' \|\| v.kind === 'drone'… |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Snow Ball.” |
| W009 | The band shell. Up the ramp, onto the dance pad, and {k.key('DANCE')}. | bandshell.js:687 | toast once a game, 6 s | DIRECTION · WAY | update: this.mode === 'idle' && this.far &lt; 30 |  | The dance pad lights in time with the music; the ramp is already there. (world does it: part) | cut | done (words pass): now “The band shell.” |
| W010 | A hole in the ice, and a rod. Fish? | icefish.js:256 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The card at the foot already says Fish; the rod bobs. (world does it: yes) | cut | done (words pass): an action card now, “A hole in the ice, and a rod. Fish?” |
| W011 | [Three in the bucket. Fish on if you like. \| Watch the sonar: take the orange jig down to a green fish.] | icefish.js:264 | toast, 5 s | DIRECTION · RULES | open |  | The sonar already shows the jig and the fish: pulse the green fish the first time. (world does it: part) | shorten | done (words pass): now “Three in the bucket.” |
| W012 | Clear ice here. Fish under it. | icefish.js:294 | toast once a game, 4 s | DIRECTION · WAY | update: k.close(this.at, 7, 2) |  | The rod and the hole are the sign. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W013 | The Light Run: through the arch to start the clock. | lightshow.js:813 | toast once a game, 5 s | DIRECTION · GOAL | _runStep: Math.hypot(p.x - this.gateAt.x, p.z - this.gateAt.z) &lt; 14 |  | The start arch is lit and counts down when you near it. (world does it: yes) | cut | done (words pass): cut |
| W014 | A row of targets set up for a snowball fight. Knock them over. | parkplay.js:44 | toast once a game, 5 s | DIRECTION · GOAL | update: k.close(this.at, 32, 3) |  | The targets wobble as you come near; a snowball hit is its own lesson. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W015 | Someone is skating on the rink. Keep up with her for a whole lap. | parkplay.js:84 | toast once a game, 5 s | DIRECTION · GOAL | update: dist &lt; 12 |  | The skater waves you over and looks back as she goes, like the guide mouse. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W016 | Cars only. {KEY} swaps to the car. | racespots.js:182,331 | toast, 5 s | DIRECTION · KEY | go: G.vehicle.kind !== 'car' |  | The race card at the foot already says "Cars only: swap to the car". (world does it: yes) | cut | done (words pass): now “Cars only.” |
| W017 | E to sled. | sledhill.js:222 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: k.close(this.gate, 1.8, 1.2) && (v.kind === 'car' \|\| v.kind ===… |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut by the channel |
| W018 | Lean to steer. Lean back to brake. | sledhill.js:233 | toast once a game, 4 s | DIRECTION · CTRL | _on |  | Show it: the sled leans with the stick; Controls screen lists it. (world does it: no) | cut | done (words pass): cut |
| W019 | The top of the sledding hill. A sled at the gate: the clock starts as you go. | sledhill.js:1169 | toast once a game, 5 s | DIRECTION · GOAL | update: k.close(this.at, 5, 1.5) |  | The gate and the clock board at the top already say it. (world does it: yes) | cut | done (words pass): now “The top of the sledding hill.” |
| W020 | [null \| A note pinned by the portal. E to read it.] | tuxportal.js:334 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: dn &lt; 0.6 && dn &lt;= dm |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “[null \| A note pinned by the portal.” |
| W021 | A hole in the air, humming. E to go in. | tuxportal.js:335 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: dm &lt; 0.55 && this.phase === 'open' && !this.jump |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A hole in the air, humming.” |

<details><summary>Feedback, story and control lines (63)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W022 | FIVE HOMERS | ballpark.js:1231 | callout (big, mid-screen), 2.2 s | FEEDBACK | _homer: this.hr === 5 && k.find('derby5') |  |  | keep as feedback | open |
| W023 | [FIRST HOME RUN \| HOME RUN] | ballpark.js:1231 | callout (big, mid-screen), 2.2 s | FEEDBACK | _homer: this.hr === 5 && k.find('derby5') |  |  | keep as feedback | open |
| W024 | FULL COMBO | bandshell.js:563 | callout (big, mid-screen), 2.2 s | FEEDBACK | _finish: fc |  |  | keep as feedback | open |
| W025 | SIX SNOWMEN DOWN | butlerfield.js:155 | callout (big, mid-screen), 2.2 s | FEEDBACK | _snowmanDown: k.find('snowmen') |  |  | keep as feedback | open |
| W026 | Snowman down. {this.downed} of {this.snowmen.length}. | butlerfield.js:156 | toast, 5 s | FEEDBACK | _snowmanDown: this.downed >= this.snowmen.length |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W027 | BIG AIR | butlerfield.js:204 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('bigair') |  |  | keep as feedback | open |
| W028 | HOME RUN | butlerfield.js:215 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('homerun') |  |  | keep as feedback | open |
| W029 | YOU’RE IN (held back from the start of the cutscene, said at its end) | entry.js:410 | callout (big, mid-screen), 2.2 s | FEEDBACK | the entrance-hall cutscene ends |  |  | keep as feedback | open |
| W030 | BRR! TOO COLD! | harbour.js:394 | callout (big, mid-screen), 2.2 s | FEEDBACK | _fallIn |  |  | keep as feedback | open |
| W031 | YOU MADE IT! | harbour.js:432 | callout (big, mid-screen), 2.2 s | FEEDBACK | _arrive |  |  | keep as feedback | open |
| W032 | A hydrant has burst. The spray freezes as it lands. | hydrants.js:383 | toast once a game, 6 s | FEEDBACK | burst |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W033 | [FISH {this.caught} · SECRET FOUND \| FISH {this.caught} OF 3] | icefish.js:232 | panel / HUD text | FEEDBACK | _steps |  |  | keep as feedback | open |
| W034 | [Too soon: that was a nibble. Wait for the big tug and the ! \| Nothing on yet. Wait for the !] | icefish.js:290 | toast, 5 s | FEEDBACK · RULES | yank: f |  | The ! already shows; a shake of the rod tip on a nibble says "not yet". | shorten | kept (copy review 12-07): the ice-fishing panel’s own line (icefish.js say() writes to the panel, not the toast), its rule for a game the player opened |
| W035 | Missed it. Yank as soon as the ! shows. | icefish.js:346 | toast, 5 s | FEEDBACK · RULES | tick: playing && this.phase === 'fish' |  | Feedback on a miss: the fish darting away says it. | shorten | kept (copy review 12-07): the ice-fishing panel’s own line (icefish.js say() writes to the panel, not the toast), its rule for a game the player opened |
| W036 | {name}, {cm} cm.{more} Three! +10 chips. | icefish.js:412 | toast, 5 s | FEEDBACK | _land: this.caught === 3 |  |  | keep as feedback | open |
| W037 | ICE FISHING | icefish.js:412 | callout (big, mid-screen), 2.2 s | FEEDBACK | _land: k.find('icefish') |  |  | keep as feedback | open |
| W038 | {name}, {cm} cm.{more} +10 chips. | icefish.js:413 | toast, 5 s | FEEDBACK | _land: this.caught === 3 |  |  | keep as feedback | open |
| W039 | EVERY ORNAMENT | lightshow.js:801 | callout (big, mid-screen), 2.2 s | FEEDBACK | _take: this.run.orbs === this.orbs.length && k.find('ornaments') |  |  | keep as feedback | open |
| W040 | LIGHT RUN {fmt(R.t)} ✦ {R.orbs}/{this.orbs.length}[ best {fmt(b)} \| ] | lightshow.js:833 | minigame HUD line | FEEDBACK | _runStep |  |  | keep as feedback | open |
| W041 | WINTER WONDERLAND | lightshow.js:841 | callout (big, mid-screen), 2.2 s | FEEDBACK | _finish: k.find('wonderland') |  |  | keep as feedback | open |
| W042 | BULLSEYE | parkplay.js:40 | callout (big, mid-screen), 2.2 s | FEEDBACK | hit: k.find('bullseye') |  |  | keep as feedback | open |
| W043 | All six down again. | parkplay.js:40 | toast, 5 s | FEEDBACK | hit: k.find('bullseye') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W044 | One down, five to go. | parkplay.js:41 | toast, 5 s | FEEDBACK | hit: up === 5 |  | The targets left standing show it. | cut (the owner, 2026-12-09: alerts purged) | done |
| W045 | SKATING PARTNER | parkplay.js:90 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('skater') |  |  | keep as feedback | open |
| W046 | Another lap together. | parkplay.js:90 | toast, 5 s | FEEDBACK | update: k.find('skater') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W047 | The course is blocked tonight. | racespots.js:184 | toast, 5 s | FEEDBACK | go: !course |  |  | keep as feedback | open |
| W048 | RACE OFF | racespots.js:200 | callout (big, mid-screen), 2.2 s | FEEDBACK | quit |  |  | keep as feedback | open |
| W049 | [{why} \|\| Race off. They’ll be here.] | racespots.js:200 | toast, 3 s | FEEDBACK | quit |  |  | keep as feedback | open |
| W050 | BEAT THE PENGUIN | sledhill.js:170 | callout (big, mid-screen), 2.2 s | FEEDBACK | onFinish: k.find('penguinrace') |  |  | keep as feedback | open |
| W051 | SLEDDING | sledhill.js:171 | callout (big, mid-screen), 2.2 s | FEEDBACK | onFinish: k.find('sledding') |  |  | keep as feedback | open |
| W052 | {t.toFixed(2)} s. Under {GOOD} for the secret. | sledhill.js:172 | toast, 5 s | FEEDBACK | onFinish: !beat |  |  | keep as feedback | done (copy review 12-07, B G): was “{t.toFixed(2)} s. Under {GOOD} and the hill is yours.” |
| W053 | The penguin wins. | sledhill.js:1139 | toast, 5 s | FEEDBACK | _penSlide: this.riding && !this.finished |  |  | keep as feedback | open |
| W054 | THE HUT CAT | warminghut.js:762 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('hutcat') |  |  | keep as feedback | open |
| W055 | Asleep by the stove. One eye opens, then shuts. | warminghut.js:763 | toast, 5 s | FEEDBACK | update: cd &lt; 0.75 && p.y &lt; FL + 0.8 && !this.petted |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W056 | LINE DRIVE | ballpark.js:57 | shop/room panel | STORY |  |  |  | keep as story | open |
| W057 | The grounds crew. Five notes, hummed out in centre field. | ballpark.js:885 | toast, 5 s | STORY | act: !N.read |  |  | keep as story | open |
| W058 | null | ballpark.js:923 | minigame HUD line | STORY | _stop |  |  | keep as story | open |
| W059 | null | ballpark.js:923,961 | minigame call | STORY | _stop |  |  | keep as story | open |
| W060 | [Ten pitches, no home runs. The snowman tips his cap. \| {n} home run[ \| s] in ten pitches.[ A new best. \| Best {this.best}.]] | ballpark.js:1248 | toast, 5 s | STORY | _end |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: “Ten pitches, no home runs.” (no “The snowman tips his cap.”) |
| W061 | Big air! | butlerfield.js:204 | toast, 5 s | STORY | update: k.find('bigair') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W062 | First base! | butlerfield.js:212 | toast, 5 s | STORY | update: d.armed && d.step === 0 && Math.hypot(p.x - h.x, p.z - h.z) >… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W063 | Home run! | butlerfield.js:215 | toast, 5 s | STORY | update: k.find('homerun') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W064 | The rings in the outfield are lighting up. | fieldcall.js:154 | toast, 4 s | STORY | start |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W065 | Something small has come down to look. | fieldcall.js:186 | toast, 4 s | STORY | update: u &lt; dt * 1.5 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W066 | Got it! Reeling in… | icefish.js:286 | toast, 5 s | STORY | yank: f |  |  | keep as story | kept (copy review 12-07): the ice-fishing panel’s own line (icefish.js say() writes to the panel, not the toast), its rule for a game the player opened |
| W067 | It circles the jig… then comes in. | icefish.js:334 | toast, 5 s | STORY | tick: playing |  |  | keep as story | kept (copy review 12-07): the ice-fishing panel’s own line (icefish.js say() writes to the panel, not the toast), its rule for a game the player opened |
| W068 | Nibble… not yet. | icefish.js:340 | toast, 5 s | STORY | tick: playing |  |  | keep as story | kept (copy review 12-07): the ice-fishing panel’s own line (icefish.js say() writes to the panel, not the toast), its rule for a game the player opened |
| W069 | YANK! | icefish.js:341 | toast, 5 s | STORY | tick: playing |  |  | keep as story | open |
| W070 | LIGHT RUN {t.toFixed(2)} s[ BEST \| best {this.best[R.kind].toFixed(2)}] ✦ {R.orbs}/{this.orbs.length} | lightshow.js:838 | minigame HUD line | STORY | _finish |  |  | keep as story | open |
| W071 | null | lightshow.js:843,849 | minigame HUD line | STORY | _endRun |  |  | keep as story | open |
| W072 | {a.text} (a line for each outdoor sculpture) | main.js:1479 | toast once a game, 6 s | STORY | outdoors near a sculpture |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: the works’ names only (“Lorado Taft, Fountain of the Great Lakes.”, “Edward Kemeys, the lions.”); no “Off for the winter.” / “Wreathed for the season.”, and nothing at the courtyard tree or the Columbus Drive entrance |
| W073 | mutters | opening.js:68 | in-world note | STORY | lines |  |  | keep as story | open |
| W074 | Skating with her. | parkplay.js:88 | toast, 5 s | STORY | update: !this.lap |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W075 | [So close: she has skated on without you. \| She has skated on without you.] | parkplay.js:91 | toast, 5 s | STORY | update: this.lap > 0 && dist > 12 |  |  | keep as story | open |
| W076 | {rival.hello} (each racer’s hello) | racespots.js:254 | toast once a game, 6 s | STORY | within 16 m of a race spot |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W077 | You beat the penguin. | sledhill.js:170 | toast, 5 s | STORY | onFinish: k.find('penguinrace') |  |  | keep as story | open |
| W078 | Big air. | sledhill.js:301 | toast once a game, 1.5 s | STORY | _ride: !this.finished |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W079 | G. for groundskeeper. He has been shutting that thing for a while. | tuxportal.js:297 | toast, 6 s | STORY | _read: S && S.add('portal') |  |  | keep as story | open |
| W080 | Spat out at the bottom of the hill, like a penguin. | tuxportal.js:325 | toast, 5 s | STORY | _jumpStep: !this.jumped |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W081 | A hole in the air, behind the tuxedos. | tuxportal.js:382 | toast once a game, 5 s | STORY | update: ins |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W082 | ← → song · ↑ ↓ level | bandshell.js:467 | toast once, on pulling up (feature hint), 6 s | CONTROL · CTRL | near: this.mode === 'select' |  | Song/level picker keys, inside the dance game’s own panel. | keep | done (words pass): an action card now, “← → song · ↑ ↓ level” |
| W083 | RACE {S.rivals[0].name.toUpperCase()}? / Cars only: swap to the car / race | racespots.js:331 | action card (foot of screen), while near | CONTROL | near: v.kind !== 'car' |  | The action card is the model: name, line, key and verb, only while near. | keep | done (words pass): now “Cars only.” |
| W084 | RACE {S.rivals[0].name.toUpperCase()}? / {name} · {S.laps} laps[ · best {clockText(best)} \| ] / race | racespots.js:332 | action card (foot of screen), while near | CONTROL | near |  |  | keep | open |

</details>

### Museum floors, roofs and their games

435 lines, 92 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W085 | The pressure valve. E to turn it. | boilerroom.js:121 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “The pressure valve.” |
| W086 | A revolving rack of books. E to spin it. | bookshop.js:366 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A revolving rack of books.” |
| W087 | Land it on the ramp below. | bridgeplay.js:247 | toast, 5 s | DIRECTION · GOAL | update: v.landed && !v.landed.crash |  | The ramp below is lit; the drop is its own teacher. (world does it: yes) | cut | done (words pass): cut |
| W088 | [A tilting lance, put away in the corridor. The armour in Gallery 239 has been looking for it. \| The lance again.] | feature-upstairs.js:147 | toast, 5 s | DIRECTION · WAY | update: k.carry.list.length >= k.carry.max |  | The armour in 239 turns its helmet to watch you (already does: line 157); the guide mouse can lead there with the lance. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W089 | The helmet follows you round the room. Its lance is missing: put away somewhere behind the scenes. | feature-upstairs.js:157 | toast once a game, 4 s | DIRECTION · WAY | update: !k.carry.has('lance') && k.close(this.stand, 3) |  | The helmet following you is the clue; cut the second sentence. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W090 | The knight wants his lance back. E to accept the challenge. | feature-upstairs.js:204 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (copy review 12-07, F): was “The knight wants his lance back, at the gallop. E to accept the challenge.” |
| W091 | A joust! Ride to the doors at the far end, turn, and charge him down your side of the tilt, lance level. | feature-upstairs.js:207 | toast, 5 s | DIRECTION · RULES | act |  | Chalk the lane and light the far doors; the knight trots to his end and turns: copy him. (world does it: no) | cut (the owner, 2026-12-09: alerts purged) | done |
| W092 | RUN | feature-upstairs.js:259 | callout (big, mid-screen), 2.2 s | DIRECTION · DANGER | update: this.t > 0.5 |  | The shadow rising from the floor and the music are enough; doorways glow as safe places. (world does it: part) | shorten | done (words pass): kept, one word of danger |
| W093 | Something has got out of the painting. Run: three rooms away, or hide in a doorway. | feature-upstairs.js:259 | toast, 5 s | DIRECTION · DANGER | update: this.t > 0.5 |  | The shadow rising from the floor and the music are enough; doorways glow as safe places. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W094 | A gust of dragon breath, and it is gone. Look at Saint George again to try again. | feature-upstairs.js:294 | toast, 5 s | DIRECTION · WAY | update: Math.hypot(p.x - hx, p.z - hz) &lt; 0.8 && Math.abs(p.y - hy) &lt; 1 |  | The painting keeps a faint pulse to say it can be tried again. (world does it: no) | cut (the owner, 2026-12-09: alerts purged) | done |
| W095 | A small brass key. Something in the gallery to the south is locked. | feature-upstairs.js:411 | toast, 5 s | DIRECTION · WAY | update: k.carry.take({ id: 'clockkey', mesh: this.key, lift: 0.02 }) |  | The key glints and the cabinet in the next gallery rattles; the guide mouse can carry on to it. (world does it: no) | cut (the owner, 2026-12-09: alerts purged) | done |
| W096 | A little cabinet with a brass keyhole. E to try the key. | feature-upstairs.js:421 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: C && !C.opening && k.close(C.at, 0.9) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A little cabinet with a brass keyhole.” |
| W097 | A {c.name}. It says {fmt(c.t)}. E to put it on an hour. | feature-upstairs.js:432 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A {c.name}. It says {fmt(c.t)}.” |
| W098 | Fireworks. E to push the plunger. | fireworks.js:162 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Fireworks.” |
| W099 | The ring of flames he dances in is burning on the floor. Go once round inside it. | galleries1.js:110 | toast, 7 s | DIRECTION · GOAL | onLook: !was |  | The ring of flames on the floor already shows the path; a spark runs round it once. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W100 | It belongs on an empty stand in Gallery 103. Take it home. | galleries1.js:254 | toast, 7 s | DIRECTION · WAY | update: k.carry.take({ id: 'noh-mask', mesh: M.mesh, lift: 0.09 }) |  | The empty stand in 103 glows; the guide mouse leads there while you carry the mask. (world does it: no) | replace with guide | done (words pass): now “A NOH MASK” |
| W101 | The Museum Shop. Shake a globe; the till takes chips. | giftshop.js:351 | toast once a game, 5 s | DIRECTION · KEY | update: k.room && k.room.id === ROOM |  | The globes and the till already have their cards. (world does it: yes) | shorten | done (words pass): now “The Museum Shop.” |
| W102 | To {roomName(p.r)}, on {LEVEL[p.r.floor] \|\| 'another f}: {clock(p.par.out)} is par. Follow the arrow. One touch of a beam and the cage drops. | heist.js:374 | toast, 8 s | DIRECTION · RULES | go |  | The heist panel and the arrow (hArrow) already show the target and the clock; the cage is shown on the brief card. (world does it: yes) | cut | done (words pass): cut |
| W103 | A low beam right across the way is a hurdle: [JUMP \| Space] hops it. A tap. Hold it and you hit the bars above. | heist.js:427 | toast, 8 s | DIRECTION · RULES | update: !this.taught && v.kind === 'car' |  | The low beam glows a different colour; first time, the guide mouse hops it. (world does it: no) | cut | done (words pass): cut |
| W104 | Where the floor was, a pond. A frog waits on the far pad: hop from pad to pad. | latergalleries.js:128 | toast, 5 s | DIRECTION · GOAL | _open |  | The lily pads light in order. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W105 | Sawdust, and a ring. Three laps of it, at a gallop. | latergalleries.js:207 | toast, 5 s | DIRECTION · GOAL | update: !this.ring.visible |  | The ring is chalked; lap marks light on the post. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W106 | The can-can! Drive onto each square as it lights, in time with the band. | latergalleries.js:213 | toast, 5 s | DIRECTION · RULES | _strike |  | The squares already light in time: make the first one pulse and wait for you. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W107 | And… go: weave through the barres to the line by the far door, and don’t touch. | latergalleries.js:304 | toast, 5 s | DIRECTION · RULES | onPass: i === 0 |  | As above: the course is visible. (world does it: part) | cut | done (words pass): cut |
| W108 | An upright piano in an oak case. E to play: try a chord. | latergalleries.js:387 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “An upright piano in an oak case.” |
| W109 | An X-ray on a light box. E to look. | level3-back.js:61 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.at && k.close({ x: this.at.x + this.at.nx * 0.6, y: this.a… |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “An X-ray on a light box.” |
| W110 | Slides on a light table. E to look. | level3-back.js:111 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.at && k.close(this.front, 0.8, 0.6) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Slides on a light table.” |
| W111 | BLOW OUT THE CANDLES | level3-back.js:156 | callout (big, mid-screen), 2.2 s | DIRECTION · GOAL | update: k.find('l3cake') |  | The candles flicker toward the toy; a big callout is fine as the challenge name. (world does it: part) | keep | done (words pass): kept, the game’s own call |
| W112 | A fax. E to read it. | level3-back.js:191 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.at && this.t >= 3 && k.close(this.at, 1.2, 0.6) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A fax.” |
| W113 | A notice board. E to read it. | level3-back.js:268 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.board && k.close({ x: this.board.x + 0.6, y: this.y, z: th… |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A notice board.” |
| W114 | A coin viewer. E to look. | level3-terrace.js:254 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A coin viewer.” |
| W115 | The pass. E to ring for service. | level3-terrace.js:336 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “The pass.” |
| W116 | Table for two, far end. Before it goes cold. | level3-terrace.js:344 | toast, 5 s | DIRECTION · WAY | ring |  | The table glows and the plate steams; the waiter points. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W117 | Shapes that hum. Touch all seven. | level3.js:182 | toast once a game, 'Shapes that hum. Touch all seven.' s | DIRECTION · RULES | update |  | The shapes hum when near; a lit count on the floor. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W118 | Red square to yellow, on the black lines only. | level3.js:248 | toast once a game, 'Red square to yellow, on the black lines only.' s | DIRECTION · RULES | update: onFloor |  | The black lines glow, the red square pulses as the start. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W119 | Three drums, three plates. Make one creature. | level3.js:527 | toast once a game, 'Three drums, three plates. Make one creature.' s | DIRECTION · RULES | update: k.close(this.at, 3) |  | The drums are the puzzle. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W120 | Seven stars in the floor. Start at the end of the handle. | level3.js:624 | toast once a game, 'Seven stars in the floor. Start at the end of the handle.' s | DIRECTION · RULES | update |  | The first star pulses. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W121 | The whole corridor, flat out. Under {this.GOAL.toFixed(1)} seconds. | level3.js:673 | toast once a game, `The whole corridor, flat out. Under ${this.GOAL.toFixed(1)} seconds.` s | DIRECTION · GOAL | update: k.close(this.at, 2.5) |  | A start line and a clock board in the corridor. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W122 | The museum map. | lobby.js:246 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near | W511 | The map stand has its card; the map button is on screen. (world does it: yes) | cut | done (copy review 12-07, C): was “The museum map. Open it to see the whole building.” |
| W123 | [Picked up {it.kind.name}. Somebody will want that back: hand it in at the coat check in the lobby ({it.pay} chips). \| Picked up {it.kind.name} ({it.… | lostfound.js:123 | toast, 5 s | DIRECTION · WAY | update |  | The thing rides on the toy (already); the coat check glows on the map and the guide mouse can head there. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W124 | That is all the toy can carry. Take it to the coat check in the lobby. | lostfound.js:124 | toast, 5 s | DIRECTION · WAY | update: k.carry.list.length >= k.carry.max |  | As above: the full-hands bump, and the coat check lit. (world does it: part) | cut | done (words pass): now “Hands full.” |
| W125 | Lost & Found. Bring back what visitors dropped: {this.items.filter(i => i.state} of {this.items.length} returned. | lostfound.js:132 | toast once a game, 5 s | DIRECTION · GOAL | near: !mine.length | W287 | The count is feedback; the "bring back" instruction goes. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W126 | Lost & Found: hand in [what you found \| all {mine.length}] for {pay} chips. | lostfound.js:134 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The coat check card already says it. (world does it: yes) | cut | done (words pass): an action card now, “Lost & Found: hand in [what you found \| all {mine.length}] for {pay} chips.” |
| W127 | [[Left stick flies and turns · right stick climbs \| Right trigger to go · left stick to steer] \| [[Left thumb flies. UP and DOWN on the right. \| [Hol… | main.js:544 | toast, 4.5 s | DIRECTION · CTRL | the first start of a game (after Start) |  | Touch shows the sticks/buttons; keys belong on the Controls screen. Show a glyph the first time the toy stands still. (world does it: part) | cut | done (words pass): cut |
| W128 | [Locked. There is an air vent low in the wall, left of the doors: fly in low. \| Locked. There is an air vent low in the wall, left of the doors.] | main.js:547 | toast, 7 s | DIRECTION · WAY | pulling up to the locked front doors |  | The vent already glows and puffs steam; the guide mouse can sit at it and look back. (world does it: part) | replace with guide | done (words pass): cut |
| W129 | Somebody has left ramps out. And a loop. | main.js:549 | toast, 5 s | DIRECTION · CTRL | the first start (with "Somebody has left ramps out") |  | The ramps are already there; the JUMP button is on screen on touch; a glyph on the ramp the first time. (world does it: part) | cut | done (words pass): cut |
| W130 | [A to jump. Steer in the air for tricks. \| Space to jump. Steer in the air for tricks.] | main.js:549 | toast, 6 s | DIRECTION · CTRL | the first start (with "Somebody has left ramps out") |  | The ramps are already there; the JUMP button is on screen on touch; a glyph on the ramp the first time. (world does it: part) | cut | done (words pass): cut |
| W131 | [The way in is the open air vent at the foot of the wall, just left of the front doors: fly in low. Or find an open skylight on the roof. \| The way i… | main.js:599 | toast, 10 s | DIRECTION · WAY | 30 s outside, still locked out |  | Same as above (30 s outside): the guide mouse runs to the vent. (world does it: part) | replace with guide | done (words pass): cut |
| W132 | [Up on the roofs, a pane has been left propped open here and there, with light coming up out of it. \| There are other ways in all round the building:… | main.js:600 | toast, 10 s | DIRECTION · WAY | 70 s outside, still locked out |  | Light already comes up from the propped skylights; the guide mouse can show one. (world does it: part) | replace with guide | done (words pass): cut |
| W133 | Texas hold’em under the lights, and an empty place at the table. [PLAY \| {KEY}] to sit in. | main.js:1598 | toast once a game, 7 s | DIRECTION · KEY | play: G.pokerNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W134 | Somebody has left {a.Game.title} running on an old monitor. {KEY} to have a go. | main.js:1602 | toast, 7 s | DIRECTION · KEY | play: G.arcade.justFound |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W135 | A big red button, and a sign: IN CASE OF HEIST. {KEY} to press it. | main.js:1603 | toast once a game, 7 s | DIRECTION · KEY | play: G.heistNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W136 | A whiteboard somebody has left written on. {KEY} to read it. | main.js:1611 | toast once a game, 6 s | DIRECTION · KEY | play: G.boardNear | W511 | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W137 | A toy stall, up here of all places. Two for sale, 2,000 chips each. {KEY} to look. | main.js:1621 | toast once a game, 7 s | DIRECTION · KEY | play: stallNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W138 | The projector has been left running. {KEY} to sit down. | main.js:1625 | toast once a game, 6 s | DIRECTION · KEY | play: filmNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W139 | A vending machine, lit up. It sells spray paint, for chips. [VEND \| {KEY}] to look. | main.js:1626 | toast once a game, 7 s | DIRECTION · KEY | play: vendNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W140 | Four lit pads on a pedestal, under the coloured roof. [PLAY \| {KEY}] to play. | main.js:1627 | toast once a game, 7 s | DIRECTION · KEY | play: simonNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W141 | A grand piano, lid up, stool out. [PLAY \| {KEY}] to play. | main.js:1628 | toast once a game, 7 s | DIRECTION · KEY | play: pianoNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W142 | A parcel with nobody’s name on it. [OPEN \| {KEY}] to open it. | main.js:1629 | toast once a game, 6 s | DIRECTION · KEY | play: giftNear != null |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W143 | Light switch by the door. | main.js:1630 | toast once a game, 5 s | DIRECTION · WAY | entering any dark room with the switch off (once a game) | W300 W676 | The switch plate glows by the door (it is the only lit thing in a dark room) and clicks on approach. (world does it: part) | cut | done (words pass): cut |
| W144 | An easel, and paint. Whatever you make here hangs in the lobby. [PAINT \| {KEY}] to paint. | main.js:1638 | toast once a game, 7 s | DIRECTION · KEY | play: paintNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W145 | A conveyor belt, a lamp, and a queue of paintings that need seeing to. {KEY} to clock on. | main.js:1646 | toast once a game, 7 s | DIRECTION · KEY | play: G.repairNear |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W146 | A light switch, with a second one at skirting height for people your size. {KEY} works it. | main.js:1650 | toast once a game, 7 s | DIRECTION · KEY | play: G.switchNear | W287 W511 | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W147 | The {on.perch}. Look round: {KEY} works from here too. | main.js:1664 | toast, 6 s | DIRECTION · KEY | play: !G.perched.has(key) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W148 | A computer, left logged in. E to use it. | officepc.js:126 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A computer, left logged in.” |
| W149 | Books about the works on view tonight. E to read one. | reading.js:271 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Books about the works on view tonight.” |
| W150 | Robot patrol control, {fl} floor. E: {what}. | robotctl.js:188 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “Robot patrol control, {fl} floor. E: {what}.” |
| W151 | [Bellows painted these skaters; they hang just below. Once round the tree. \| A rink on the roof. Once round the tree.] | rooftops-east.js:107 | toast once a game, 6 s | DIRECTION · GOAL | update: near2(p, RK.cx, RK.cz) &lt; 15 * 15 |  | The tree and the skating marks are the course. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W152 | The museum’s beehives, wrapped for winter. Stop and listen. | rooftops-east.js:163 | toast once a game, 5 s | DIRECTION · GOAL | update: bd &lt; 6 * 6 |  | The hives hum louder as you slow; stopping is the lesson. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W153 | Solar panels under snow. Clear them. | rooftops-east.js:211 | toast once a game, 4 s | DIRECTION · GOAL | update: p.x > A.x0 - 3 && p.x &lt; A.x1 + 3 && p.z > A.z0 - 3 && p.z &lt; A… |  | Snow on the panels; the first one sparkles when touched. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W154 | [A weather vane. Fly through it. \| A weather vane, out of reach of wheels.] | rooftops-high.js:66 | toast once a game, 4 s | DIRECTION · GOAL | update: r2 &lt; 6 * 6 && Math.abs(p.y - this.at.y) &lt; 6 |  | The vane spins when you pass near. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W155 | Look through the telescope. | rooftops-high.js:114 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut by the channel |
| W156 | Steer to look round. Five things out there have names. | rooftops-high.js:131 | toast once a game, 5 s | DIRECTION · CTRL | enter |  | In the telescope view, the edges of the view show arrows. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W157 | [Stars, low over the roof. Fly through them in order. \| Stars, low over the roof. Only a drone can reach them.] | rooftops-high.js:191 | toast once a game, 5 s | DIRECTION · GOAL | update: near2(p, this.at.x, this.at.z) &lt; 30 * 30 |  | The next star pulses. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W158 | Got it. Now take it up high. | rooftops-high.js:335 | toast, 5 s | DIRECTION · GOAL | update: v.kind === 'drone' && p.distanceToSquared(K) &lt; 1.0 |  | The kite tugs upward on its string. (world does it: no) | cut (the owner, 2026-12-09: alerts purged) | done |
| W159 | Three snowballs. Stack them. | rooftops.js:63 | toast once a game, 4 s | DIRECTION · GOAL | update |  | The snowballs are the puzzle. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W160 | Five vents, five notes. Follow the glow. | rooftops.js:186 | toast once a game, 5 s | DIRECTION · WAY | update: near2(p, this.at.x, this.at.z) &lt; 8 * 8 |  | The vents glow already: keep "Five vents, five notes." at most. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W161 | A wave of snow, breaking. Go through it. | rooftops.js:292 | toast once a game, 5 s | DIRECTION · GOAL | update: near2(p, this.at.x, this.at.z) &lt; 12 * 12 |  | The wave is the invitation. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W162 | Look down through the glass. | rooftops.js:325 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: inBox(p, L.g, 0.9) && p.y > L.top - 0.3 && p.y &lt; L.top + 3 |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut by the channel |
| W163 | A run over the roofs starts here. Follow the flags. | rooftops.js:402 | toast once a game, 5 s | DIRECTION · GOAL | update: k.close(this.start, 3.5, 1.5) |  | The flags and a start gate show it. (world does it: yes) | cut | done (words pass): cut |
| W164 | [Three chimneys. One parcel down each. \| Three chimneys. Only something that flies can reach the pots.] | rooftops.js:470 | toast once a game, 5 s | DIRECTION · GOAL | act |  | Smoke from the chimneys that still want a parcel. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W165 | Only something that flies can reach the pots. | rooftops.js:481 | toast once a game, 4 s | DIRECTION · GOAL | update: v.kind !== 'drone' |  | The pot is out of reach: a bump; the drone is the hint. (world does it: no) | cut | done (words pass): cut |
| W166 | The night shift’s computer, left logged in. E to sit down at it. | secdesk.js:227 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “The night shift’s computer, left logged in.” |
| W167 | {name}. (DRIVE or FLY) | showroom.js near() | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “{name}.” |
| W168 | FIVE. LOOK UP. | simon.js:132 | Simon panel line | DIRECTION · WAY | _press: this.round === GOAL |  | The roof answers: keep as the reveal, it is two words. (world does it: part) | keep | done (words pass): kept, the game’s own call |
| W169 | Four of the miniature rooms, built big enough to drive into. A pane is cracked out at the foot of each case. | thorne.js:281 | toast once a game, 7 s | DIRECTION · WAY | update: !this.introduced |  | The cracked panes glow at floor level. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W170 | [null \| A note on the bar, signed D. E to read it.] | welcome.js:515 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: atNote |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “[null \| A note on the bar, signed D.” |
| W171 | [null \| The guest book. E to read it.] | welcome.js:516 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: onFloor && Math.hypot(p.x - B.x, p.z - B.z) &lt; 0.8 |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “[null \| The guest book.” |
| W172 | The foot of the Nichols Bridgeway. From here to the top in under 25 s: the clock starts up the ramp. | wingplay.js:79 | toast once a game, 6 s | DIRECTION · GOAL | update: k.close(this.at, 5, 1.2) |  | A start line and a clock board at the foot of the ramp. (world does it: part) | cut | done (words pass): now “The Nichols Bridgeway.” |
| W173 | The glass lift. E to ride to {names[to]}. | wingplay.js:258 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.inCar(k) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “The glass lift.” |
| W174 | A glass lift up the face of the wing. E to call it. | wingplay.js:262 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: mine >= 0 && mine !== here && p.x > b.x0 - 2 && p.x &lt; b.x1 + 2 … |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A glass lift up the face of the wing.” |
| W175 | Three rings hung under the sunshade. Thread the drone through all three. | wingplay.js:312 | toast once a game, 5 s | DIRECTION · GOAL | update: drone && p.y > this.S.y - 8 |  | The rings glow, the next one brighter. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W176 | A painting half cleaned on the conservator’s easel. E to carry on. | wingplay.js:431 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “A painting half cleaned on the conservator’s easel.” |

<details><summary>Feedback, story and control lines (343)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W177 | [{G.touch} \| {G.keys}. R starts again, Esc leaves]. | arcade.js:142 | panel / HUD text | FEEDBACK | open |  |  | keep as feedback | open |
| W178 | TRIPLE LOOP | bridgeplay.js:235 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('bridgeloop') |  |  | keep as feedback | open |
| W179 | OFF THE BRIDGEWAY | bridgeplay.js:246 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('bridgegap') |  |  | keep as feedback | open |
| W180 | ALL FIVE RINGS | bridgeplay.js:257 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: n === this.rings.length |  |  | keep as feedback | open |
| W181 | {n} of {this.rings.length} rings. | bridgeplay.js:258 | toast, 5 s | FEEDBACK | update: n === this.rings.length |  |  | cut (the owner, 2026-12-09: "Why are we tracking 1 of 5 rings") | done |
| W182 | [Sound off \| Sound] | cinema.js:521 | panel / HUD text | FEEDBACK | _soundLabel |  |  | keep as feedback | open |
| W183 | DONUT {this.round} | donut.js:129 | toast, 1.8 s | FEEDBACK | update: this.st > 2.3 |  |  | keep as feedback | open |
| W184 | [{words} \|\| [In your notebook: {d.title}. \| {d.done}]] | exhibits.js:171 | toast, 5 s | FEEDBACK | win |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: “In your notebook: {d.title}.” the first time, and results passed in; no {d.done} line the times after |
| W185 | A lance, but your hands are full: take something back first. | feature-upstairs.js:146 | toast once a game, 3 s | FEEDBACK · KEY | update: k.carry.list.length >= k.carry.max |  | Hands full: the toy rattles and the thing does not lift (a bump sound). | cut | done (words pass): now “Hands full.” |
| W186 | LANCE LEVEL | feature-upstairs.js:164 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.inLane(p) && p.z &lt; this.north + 2.5 |  |  | keep as feedback | open |
| W187 | CHARGE | feature-upstairs.js:167 | callout (big, mid-screen), 2.2 s | FEEDBACK · GOAL | update: this.t > 1.2 |  | The knight lowering his lance is the start. | keep | open |
| W188 | A HIT! | feature-upstairs.js:179 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: hit |  |  | keep as feedback | open |
| W189 | [No lance, no joust. \| [Too slow. \| You were in the air.]] | feature-upstairs.js:183 | toast, 5 s | FEEDBACK · RULES | update: hit |  | Show the miss: the knight sails past; the lane is chalked. | shorten | done (copy review 12-07, C): was “[No lance, no joust. \| [Too slow: you have to meet him at a gallop. \| You were in the air: keep your lance…” |
| W190 | He thunders past. | feature-upstairs.js:185 | toast, 5 s | FEEDBACK · RULES | update: kn.position.z &lt; this.north |  | As above. | cut (the owner, 2026-12-09: alerts purged) | done |
| W191 | He bows. | feature-upstairs.js:193 | toast, 5 s | FEEDBACK | update: this.t > 1 && this.t &lt; 1.1 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W192 | LOST THE DRAGON | feature-upstairs.js:307 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('dragon') |  |  | keep as feedback | open |
| W193 | MIDNIGHT | feature-upstairs.js:406 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('midnight') |  |  | keep as feedback | open |
| W194 | A little cabinet, locked. The key must be somewhere. | feature-upstairs.js:420 | toast once, on pulling up (feature hint), 6 s | FEEDBACK | near: !k.carry.has('clockkey') |  | The card says "Locked". | shorten | done (words pass): an action card now, “A little cabinet, locked. The key must be somewhere.” |
| W195 | A little cabinet, locked.', act: () => k.say('Locked.', 2.5) | feature-upstairs.js:420 | toast, 5 s | FEEDBACK | act: !k.carry.has('clockkey') |  | The card says "Locked". | cut (the owner, 2026-12-09: alerts purged) | done |
| W196 | +150 CHIPS | feature-upstairs.js:423 | callout (big, mid-screen), 2.2 s | FEEDBACK | act: !store.get('feature-clock-cabinet', false) |  |  | keep as feedback | open |
| W197 | Inside: a little stack of chips. | feature-upstairs.js:423 | toast, 5 s | FEEDBACK | act: !store.get('feature-clock-cabinet', false) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W198 | Empty. You took the chips on another night. | feature-upstairs.js:424 | toast, 5 s | FEEDBACK | act: !store.get('feature-clock-cabinet', false) |  |  | keep as feedback | done (copy review 12-07, F): was “The key turns. The cabinet is empty: you had the chips on an earlier night.” |
| W199 | Your hands are full: take something back first. | features.js:95 | toast, 5 s | FEEDBACK · KEY | take: this.list.length >= this.max |  | Hands full: bump sound, the thing will not lift; the HUD shows what you carry. | cut | done (words pass): now “Hands full.” |
| W200 | FIREWORKS! | fireworks.js:188 | callout (big, mid-screen), 2.2 s | FEEDBACK | start |  |  | keep as feedback | open |
| W201 | FIREWORKS OVER THE PARK | fireworks.js:213 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('fireworks') |  |  | keep as feedback | open |
| W202 | THE DANCE OF SHIVA | galleries1.js:139 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: s === 'done' |  |  | keep as feedback | open |
| W203 | [THE HOUR OF THE {p.animal.toUpperCase()} \| THE TWELVE HOURS] | galleries1.js:182 | callout (big, mid-screen), 2.2 s | FEEDBACK | onLook: !H.done && (now \|\| all) |  |  | keep as feedback | open |
| W204 | [The Hour of the {p.animal}: this hour, here and now. \| Every hour on these walls, seen.] | galleries1.js:182 | toast, 6 s | FEEDBACK | onLook: !H.done && (now \|\| all) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W205 | The Hour of the {p.animal}, from {from}. {H.prints.filter(q => H.seen.ha} of {H.prints.length} hours on view seen. | galleries1.js:183 | toast, 6 s | FEEDBACK | onLook: !H.done |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: “The Hour of the {p.animal}, from {from}.” (the secret’s clue); no “n of m hours seen” |
| W206 | A NOH MASK | galleries1.js:254 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.carry.take({ id: 'noh-mask', mesh: M.mesh, lift: 0.09 }) |  |  | keep as feedback | done (words pass): now “A NOH MASK” |
| W207 | THE MISSING MASK | galleries1.js:268 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: M.anim >= 1 |  |  | keep as feedback | open |
| W208 | THE FOUR SEASONS | galleries1.js:338 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: n === 4 |  |  | keep as feedback | open |
| W209 | {t.name[0].toUpperCase()}{t.name.slice(1)}, back in its place. {n} of 4. | galleries1.js:339 | toast, 3 s | FEEDBACK | update: n === 4 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W210 | Something silver is flapping on the floor. | galleries1.js:375 | toast, 6 s | FEEDBACK | onLook |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W211 | CAUGHT IT | galleries1.js:396 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: F.hops >= 4 |  |  | keep as feedback | open |
| W212 | One herring, back to the North Atlantic. | galleries1.js:396 | toast, 6 s | FEEDBACK | update: F.hops >= 4 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W213 | Big studded tyres. Hops higher, holds on ice, not as quick. | garage.js:78 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W214 | Low, quick and nervous. Hops a little lower. | garage.js:80 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W215 | Low, light and twitchy. Slides through the turns. | garage.js:84 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W216 | Far too long. Turns like a bus, carries five lost things. | garage.js:85 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W217 | Goes up to the glass. Meets a painting eye to eye. | garage.js:89 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W218 | Six rotors. Climbs hard, turns steadily. | garage.js:90 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W219 | Drifts. Good for standing off from a large canvas. | garage.js:91 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W220 | No rotors. Stops dead, turns on the spot, goes like nothing on Earth. | garage.js:96 | garage card (title screen) | FEEDBACK |  |  |  | keep as feedback | open |
| W221 | [{v.hint} \| [Locked. ??? \| Locked. {this.lockText(v)}.]] | garage.js:910 | panel / HUD text | FEEDBACK | show |  |  | keep as feedback | open |
| W222 | [[{this.statText(v)} \|\| Balanced.] \| {this.lockText(v)}] | garage.js:916 | panel / HUD text | FEEDBACK | show |  |  | keep as feedback | open |
| W223 | {this.open.size} of {VEHICLES.length} toys · change in the shop’s garage | garage.js:918 | panel / HUD text | FEEDBACK | show |  |  | keep as feedback | open |
| W224 | The till. | giftshop.js:326 | toast once, on pulling up (feature hint), 6 s | FEEDBACK | near: k.close(this.till, 1.3, 1) |  |  | keep as feedback | done (copy review 12-07, C): was “The till. Spend your chips.” |
| W225 | EVERY GLOBE SHAKEN | giftshop.js:336 | callout (big, mid-screen), 2.2 s | FEEDBACK | shake: this.state.globes.length >= GLOBES.length && k.find('globes') |  |  | keep as feedback | open |
| W226 | {gb.def.name}, {gb.def.where}. The way is lit. | giftshop.js:339 | toast, 5 s | FEEDBACK | shake: sp && G.nav && G.nav.goTo({ x: sp.x, y: sp.y, z: sp.z, label: … |  |  | keep as feedback | open |
| W227 | YOUR CHIPS: {chips.toLocaleString()} | giftshop.js:441 | panel / HUD text | FEEDBACK | _draw |  |  | keep as feedback | open |
| W228 | HOT CHOCOLATE | giftshop.js:479 | callout (big, mid-screen), 2.2 s | FEEDBACK | buy: kind === 'treat' |  |  | keep as feedback | open |
| W229 | A FULL SHELF | giftshop.js:485 | callout (big, mid-screen), 2.2 s | FEEDBACK | buy: this.state.shelf.length >= SHELF.length && k.find('shelf') |  |  | keep as feedback | open |
| W230 | The lasers would not come on. | heist.js:342 | toast, 5 s | FEEDBACK · KEY | go: !set \|\| !p |  | The button flashes. | cut | done (copy review 12-07, C): was “The lasers would not come on. Try the button again.” |
| W231 | THE HEIST IS ON | heist.js:373 | callout (big, mid-screen), 2.2 s | FEEDBACK | go |  |  | keep as feedback | open |
| W232 | GOT IT | heist.js:458 | callout (big, mid-screen), 2.2 s | FEEDBACK | _grab |  |  | keep as feedback | open |
| W233 | The beams have moved. | heist.js:460 | toast, 8 s | FEEDBACK · GOAL | _grab |  | The heist HUD shows the clock. | cut | done (copy review 12-07, F): was “{clock(this.left)} left to get it to the button; par for the way back is {clock(P.leave + P.back)}. The beam…” |
| W234 | ALARM! | heist.js:477 | callout (big, mid-screen), 2.2 s | FEEDBACK | _trip |  |  | keep as feedback | open |
| W235 | That was a hurdle. | heist.js:479 | toast, 7 s | FEEDBACK · RULES | _trip: this.lastTrip && this.lastTrip.hop && v.kind === 'car' |  | As 427. | cut | done (copy review 12-07, C F): was “That was a hurdle: a low beam with nothing over it. [JUMP \| Space] hops one. A tap will do.” |
| W236 | INTRUDER ALERT | heist.js:488 | callout (big, mid-screen), 2.2 s | FEEDBACK | _caged: !this.spoke && this.held > 0.55 |  |  | keep as feedback | open |
| W237 | Caged. The heist is off. | heist.js:503 | toast, 7 s | FEEDBACK | _finishCaught: say |  |  | shorten | done (copy review 12-07, F): was “Caged. The heist is off; it cost you nothing else. The button will be there when you are.” |
| W238 | HEIST COMPLETE {rank}[ +{pay} CHIPS \| ] | heist.js:521 | callout (big, mid-screen), 2.2 s | FEEDBACK | _win |  |  | keep as feedback | open |
| W239 | THE HEIST IS OFF | heist.js:528 | callout (big, mid-screen), 2.2 s | FEEDBACK | _lose |  |  | keep as feedback | open |
| W240 | INSIDE THE BEDROOM | l2-bedroom.js:159 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('bedroom') |  |  | keep as feedback | open |
| W241 | A DUET WITH RENOIR | l2-gallery201.js:99 | callout (big, mid-screen), 2.2 s | FEEDBACK | heard: k.find('duet') |  |  | keep as feedback | open |
| W242 | RIBBIT | latergalleries.js:108 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('lilypad') |  |  | keep as feedback | open |
| W243 | The frog has seen you before. Plop. | latergalleries.js:108 | toast, 5 s | FEEDBACK | update: k.find('lilypad') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W244 | ALL THE SEASONS | latergalleries.js:122 | callout (big, mid-screen), 2.2 s | FEEDBACK | _season: this.stacks.length >= 2 && this.seen.size >= this.stacks.len… |  |  | keep as feedback | open |
| W245 | CAN-CAN! | latergalleries.js:241 | callout (big, mid-screen), 2.2 s | FEEDBACK | _dance: k.find('cancan') |  |  | keep as feedback | open |
| W246 | Out of step, after {R.n} of {ROUND}. | latergalleries.js:243 | toast, 5 s | FEEDBACK | _dance: (R.left -= dt) &lt; 0 |  |  | keep as feedback | done (copy review 12-07, F): was “Out of step, after {R.n} of {ROUND}. The band plays on: again from the next bar.” |
| W247 | Off the ring. | latergalleries.js:250 | toast, 5 s | FEEDBACK | _laps: Math.abs(L.acc) > Math.PI |  |  | keep as feedback | done (copy review 12-07, C): was “Off the ring. Back on, and round again.” |
| W248 | [One lap! \| Two!] | latergalleries.js:263 | toast, 5 s | FEEDBACK | _laps: n &lt; 3 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W249 | THREE TIMES ROUND | latergalleries.js:264 | callout (big, mid-screen), 2.2 s | FEEDBACK | _laps: k.find('circus') |  |  | keep | open |
| W250 | Three laps! Hup! | latergalleries.js:264 | toast, 5 s | FEEDBACK | _laps: k.find('circus') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W251 | PAS DE DEUX | latergalleries.js:305 | callout (big, mid-screen), 2.2 s | FEEDBACK | onDone: k.find('pasdedeux') |  |  | keep as feedback | open |
| W252 | Clean, in {t.toFixed(1)} s. Bravo. | latergalleries.js:305 | toast, 5 s | FEEDBACK | onDone: k.find('pasdedeux') |  |  | keep as feedback | open |
| W253 | [Too slow for the music. \| [You touched the barre. \| Off the course.]] | latergalleries.js:306 | toast, 5 s | FEEDBACK · RULES | onFail |  | Reset to the mark says it. | shorten | done (copy review 12-07, C): was “[Too slow for the music. Back to the mark. \| [You touched the barre. Back to the mark, and lightly. \| Off …” |
| W254 | The barres rise. | latergalleries.js:326 | toast once a game, 6 s | FEEDBACK | _raise |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W255 | A chord in the music room. | latergalleries.js:366 | toast, 5 s | FEEDBACK | init: k.find('musicroom') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W256 | UNDER THE PAINT | level3-back.js:61 | callout (big, mid-screen), 2.2 s | FEEDBACK | act: k.find('l3xray') |  |  | keep as feedback | open |
| W257 | Snowballs. They grow as they roll. | level3-terrace.js:167 | toast once a game, 'Snowballs. They grow as they roll.' s | FEEDBACK | update: k.close(this.at, 4) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W258 | A SNOWMAN ON THE TERRACE | level3-terrace.js:217 | callout (big, mid-screen), 2.2 s | FEEDBACK | finish: k.find('l3snowman') |  |  | keep as feedback | open |
| W259 | UP THE BRIDGEWAY | level3-terrace.js:264 | callout (big, mid-screen), 2.2 s | FEEDBACK | start: k.find('l3viewer') |  |  | keep as feedback | open |
| W260 | SERVICE! | level3-terrace.js:350 | callout (big, mid-screen), 2.2 s | FEEDBACK | deliver: k.find('l3service') |  |  | keep as feedback | open |
| W261 | Cold. Back to the pass. | level3-terrace.js:358 | toast, 5 s | FEEDBACK · WAY | update: was === 'running' && this.timer.state === 'idle' && this.carr… |  | The plate frosts over; the pass bell rings. | cut in part (the owner, 2026-12-09: alerts purged) | done: “Cold.” (why the plate went); no “Back to the pass.” |
| W262 | THE GUITAR, WHOLE | level3.js:120 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3cubist') |  |  | keep as feedback | open |
| W263 | COLOURS THAT SING | level3.js:204 | callout (big, mid-screen), 2.2 s | FEEDBACK | finale: k.find('l3kandinsky') |  |  | keep as feedback | open |
| W264 | BLACK LINES ONLY | level3.js:253 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3mondrian') |  |  | keep as feedback | open |
| W265 | LEMONS ON A PLATE | level3.js:306 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3lemons') |  |  | keep as feedback | open |
| W266 | HATCHED | level3.js:370 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3bird') |  |  | keep as feedback | open |
| W267 | THE DOOR ACROSS THE ROOM | level3.js:441 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3doors') |  |  | keep as feedback | open |
| W268 | EXQUISITE CORPSE | level3.js:540 | callout (big, mid-screen), 2.2 s | FEEDBACK | check: k.find('l3corpse') |  |  | keep as feedback | open |
| W269 | A DOZEN SOAP BUBBLES | level3.js:585 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3bubbles') |  |  | keep as feedback | open |
| W270 | THE BIG DIPPER | level3.js:630 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('l3stars') |  |  | keep as feedback | open |
| W271 | LINES OF FORCE | level3.js:666 | callout (big, mid-screen), 2.2 s | FEEDBACK · GOAL | onFinish: k.find('l3sprint') |  | The clock board shows the time and the target. | shorten | open |
| W272 | {t.toFixed(2)} s. Under {GOAL.toFixed(1)} for the secret. | level3.js:666 | toast, 5 s | FEEDBACK · GOAL | onFinish: t &lt; GOAL |  | The clock board shows the time and the target. | shorten | open |
| W273 | A museum map, by the doors. | lobby.js:249 | toast once a game, 4 s | FEEDBACK | update: b && k.close(b, 7, 1.5) | W300 |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W274 | RETURNED · +{total} CHIPS | lostfound.js:143 | callout (big, mid-screen), 2.2 s | FEEDBACK | act |  |  | keep as feedback | open |
| W275 | {{ head: `Secret ${f.count} of ${f.total}} | main.js:225 | trophy/secret card (top left), 4 s | FEEDBACK | onFind |  |  | keep as feedback | open |
| W276 | {name} · ALL {st.arts.length} SEEN | main.js:338 | callout (big, mid-screen), 2.2 s | FEEDBACK | boot: complete |  |  | keep as feedback | open |
| W277 | You have seen every work on view tonight. | main.js:340 | toast, 10 s | FEEDBACK | boot: G.museum.seenCount === G.museum.arts.length |  |  | keep as feedback | open |
| W278 | THE ROOF LETS GO | main.js:361 | callout (big, mid-screen), 2.2 s | FEEDBACK | onWin |  |  | keep as feedback | open |
| W279 | [EVERY SNOWMAN \| SNOWMAN {n} / {all}] | main.js:416 | callout (big, mid-screen), 2.2 s | FEEDBACK | boot |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: EVERY SNOWMAN only; no SNOWMAN n / m for each |
| W280 | Back where you left off. {G.museum.seenCount} of {G.museum.arts.length} works seen. | main.js:541 | toast, 6 s | FEEDBACK | start: resumed |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W281 | YOU’RE IN | main.js:592 | callout (big, mid-screen), 2.2 s | FEEDBACK | letIn |  |  | keep as feedback | open |
| W282 | Every outside door has just unlocked behind you. Come and go as you like. | main.js:593 | toast, 8 s | FEEDBACK | letIn |  |  | keep as feedback | done (words pass): cut |
| W283 | The way to the {G.wayOffer.label} is lit. | main.js:854 | toast, 6 s | FEEDBACK · WAY | act: G.wayOffer && G.nav |  | The lit path itself is the answer (pressed on purpose from the map). | cut (the owner, 2026-12-09: alerts purged) | done |
| W284 | [Sound off. \| Sound on.] | main.js:837 | toast, 2 s | FEEDBACK | act |  |  | keep as feedback | open |
| W285 | WRONG WAY UP | main.js:1099 | callout (big, mid-screen), 2.2 s | FEEDBACK | flight: v.landed.crash |  |  | keep as feedback | done (words pass): cut |
| W286 | PERFECT LANDING! {trick} | main.js:1100 | callout (big, mid-screen), 2.2 s | FEEDBACK | flight: v.landed.perfect |  |  | keep as feedback | open |
| W287 | {v.landed.air.toFixed(1)} SECONDS OF AIR | main.js:1102 | callout (big, mid-screen), 2.2 s | FEEDBACK | flight: v.landed.air > 1.1 | W125 W146 W511 W525 W667 W684 |  | keep as feedback | done (words pass): cut |
| W288 | {score.yours(w.id)} · Seen {n.toLocaleString()} time[ \| s] by everyone | main.js:1165 | panel / HUD text | FEEDBACK | beginStudy: n > 0 && G.study && G.study.art === art |  |  | keep as feedback | open |
| W289 | [{w.c}. Image: Art Institute of Chicago, shown for non-commercial use. \| ] | main.js:1171 | panel / HUD text | FEEDBACK | beginStudy |  |  | keep as feedback | open |
| W290 | [EVERY HOOP \| HOOP {n} / {all}] | main.js:1489 | callout (big, mid-screen), 2.2 s | FEEDBACK | play: h |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: EVERY HOOP only; no HOOP n / m for each |
| W291 | ON THE ROOF | main.js:1547 | callout (big, mid-screen), 2.2 s | FEEDBACK | play: aloft && v.kind === 'car' && !v.air && !G.roofed |  |  | keep as feedback | open |
| W292 | Every roof is a floor. Mind the edge, and the open skylights. | main.js:1699 | toast, 7 s | FEEDBACK | play: aloft && v.kind === 'car' && !v.air && !G.roofed |  |  | keep as feedback | cut (copy review 12-07, C F): the line is gone |
| W293 | The Thorne Miniature Rooms. Built at one inch to the foot: about your size. | main.js:1554 | toast once a game, 7 s | FEEDBACK | play: room && room.kind === 'corridor' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W294 | ARCADE {G.arcade.found.size} / {G.arcade.total} | main.js:1602 | callout (big, mid-screen), 2.2 s | FEEDBACK | play: G.arcade.justFound |  |  | keep as feedback | done (words pass): cut |
| W295 | [Lights on. \| Lights off.] | main.js:1651 | toast, 1.6 s | FEEDBACK | play: switchTap |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W296 | [{featNear.verb} \|\| LOOK] | main.js:1656 | panel / HUD text | FEEDBACK | play: featNear |  |  | keep as feedback | done (words pass): cut |
| W297 | You fit under the benches. Nobody else in here ever has. | main.js:1657 | toast once a game, 6 s | FEEDBACK | play: v.kind === 'car' && v.under |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W298 | A balloon, lost on a field trip. | main.js:1812 | toast once a game, 7 s | FEEDBACK | play: v.kind === 'drone' && v.pos.distanceTo(G.museum.balloonAt) &lt; 3 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W299 | A VIEW FROM UP HERE | main.js:1664 | callout (big, mid-screen), 2.2 s | FEEDBACK | play: !G.perched.has(key) |  |  | keep as feedback | done (words pass): cut |
| W300 | [{verb} \| look closer] | main.js:1688 | panel / HUD text | FEEDBACK | actPrompt | W143 W273 W522 W525 W619 |  | keep as feedback | open |
| W301 | {[ `GPU ${gpu}`, `canvas} | main.js:1799 | panel / HUD text | FEEDBACK | params.has('diag') |  |  | keep as feedback | open |
| W302 | {f} fps · {worst.toFixed(0)} ms worst[ · {TRY.label} \| ] | main.js:1826 | panel / HUD text | FEEDBACK | SHOW_FPS && !diag && !params.has('nofps') |  |  | keep as feedback | open |
| W303 | {this.title \|\| 'untitled'} - Paint | paint.js:238 | panel / HUD text | FEEDBACK | open |  |  | keep as feedback | open |
| W304 | Hung, in the Michigan Avenue lobby. | paint.js:261 | toast, 5 s | FEEDBACK | hang: this.say |  |  | keep as feedback | done (copy review 12-07, F): was “Hung. It is in the big frame in the Michigan Avenue lobby.” |
| W305 | [Bet \| Raise to] {money(Math.min(this.raiseTo, L} | poker.js:257 | panel / HUD text | FEEDBACK | _show: L |  |  | keep as feedback | open |
| W306 | A CAR! | presents.js:69 | callout (big, mid-screen), 2.2 s | FEEDBACK | open: what === 'car' |  |  | keep as feedback | open |
| W307 | [500 CHIPS \| 250 CHIPS] | presents.js (open) | callout (big, mid-screen), 2.2 s | FEEDBACK | open: what === 'chips' or 'chips250' |  |  | keep as feedback | open |
| W308 | Chips, for the card game. Somebody knows what you get up to. | presents.js:70 | toast, 8 s | FEEDBACK | open: what === 'chips' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W309 | A CHRISTMAS TREE FLAG | presents.js (open) | callout (big, mid-screen), 2.2 s | FEEDBACK | open: what === 'flag' (was A MAP: the owner, 2026-12-12, “How the hell do those work?”) |  |  | keep as feedback | open |
| W310 | Press [V \| LB \| SWAP] to switch cars. | presents.js (open) | toast, 7 s | FEEDBACK · HOW | open: what === 'car' (the owner, 2026-12-12, asked for it; was the crayon map's line) |  |  | keep (the owner's own) | open |
| W311 | Visit the museum gift shop. | presents.js (open) | toast, 6 s | FEEDBACK · WAY | open: chips (the owner, 2026-12-12, asked for it; was A PAPER CROWN) |  |  | keep (the owner's own) | open |
| W312 | COAL | presents.js:73 | callout (big, mid-screen), 2.2 s | FEEDBACK | open: what === 'crown' |  |  | keep as feedback | open |
| W313 | A lump of coal. Somebody has seen you driving on the stairs. | presents.js:73 | toast, 8 s | FEEDBACK | open: what === 'crown' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W314 | [{s.why} (W813) \| About {s.why} \| From Open Library] | reading.js (Card.show) | panel / HUD text | FEEDBACK | show: a book from the player's reading list says why it is there (2026-12-07) |  |  | keep as feedback | open |
| W315 | {c.callout} (e.g. ROBOTS OFF) | robotctl.js:282 | callout (big, mid-screen), 2.2 s | FEEDBACK | _end of the panel cutscene |  |  | keep as feedback | open |
| W316 | {c.line} | robotctl.js:283 | toast (jumps the queue), 4 s | FEEDBACK | _end of the panel cutscene |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W317 | LOVE OF WINTER | rooftops-east.js:111 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('roofrink') |  |  | keep as feedback | open |
| W318 | THE BEES ARE WELL | rooftops-east.js:169 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('roofbees') |  |  | keep as feedback | open |
| W319 | {this.tally.count} of {this.tally.total} hives. | rooftops-east.js:169 | toast, 5 s | FEEDBACK | update: this.tally.done |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W320 | POWER ON | rooftops-east.js:231 | callout (big, mid-screen), 2.2 s | FEEDBACK | finish: k.find('roofsolar') |  |  | keep as feedback | open |
| W321 | SPUN THE VANE | rooftops-high.js:65 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('roofvane') |  |  | keep as feedback | open |
| W322 | EVERYTHING IN VIEW | rooftops-high.js:142 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.tally.done && k.find('roofscope') |  |  | keep as feedback | open |
| W323 | PIGEONS UP | rooftops-high.js:259 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.tally.add(f.id) && this.tally.done && k.find('roofpigeon… |  |  | keep as feedback | open |
| W324 | A kite, caught in the sunshade. | rooftops-high.js:334 | toast once a game, 4 s | FEEDBACK | update: near2(p, this.home.x, this.home.z) &lt; 14 * 14 && Math.abs(p.y … |  |  | keep as feedback | open |
| W325 | HIGH AS A KITE | rooftops-high.js:344 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: K.y > 34 && k.find('roofkite') |  |  | keep as feedback | open |
| W326 | SNOWMAN | rooftops.js:113 | callout (big, mid-screen), 2.2 s | FEEDBACK | finish: k.find('roofsnowman') |  |  | keep as feedback | open |
| W327 | JINGLE BELLS | rooftops.js:182 | callout (big, mid-screen), 2.2 s | FEEDBACK | play: k.find('roofjingle') |  |  | keep as feedback | open |
| W328 | IN THE TUBE | rooftops.js:299 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('roofwave') |  |  | keep as feedback | open |
| W329 | THROUGH THE GLASS | rooftops.js:336 | callout (big, mid-screen), 2.2 s | FEEDBACK | start: this.tally.add(r.id) && this.tally.done && k.find('roofpeek') |  |  | keep as feedback | open |
| W330 | OVER THE ROOFTOPS | rooftops.js:396 | callout (big, mid-screen), 2.2 s | FEEDBACK · GOAL | onFinish: k.find('roofrun') |  | Clock board. | shorten | open |
| W331 | {t.toFixed(2)} s. Under {RUN_TARGET} for the secret. | rooftops.js:396 | toast, 5 s | FEEDBACK · GOAL | onFinish: t &lt; RUN_TARGET |  | Clock board. | shorten | open |
| W332 | That one has had its parcel. | rooftops.js:483 | toast once a game, 3 s | FEEDBACK · GOAL | update: this.tally.has(s.id) |  | That chimney stops smoking. | cut | done (copy review 12-07, C): was “That one has had its parcel. Another chimney.” |
| W333 | DOWN THE CHIMNEYS | rooftops.js:488 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('roofchimney') |  |  | keep as feedback | open |
| W334 | {this.tally.count} of {this.tally.total} chimneys. | rooftops.js:488 | toast, 5 s | FEEDBACK | update: this.tally.done |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W335 | {node.name} · editor | secdesk.js:397 | panel / HUD text | FEEDBACK | _edit |  |  | keep as feedback | open |
| W336 | Nothing to save. {this.clock()} | secdesk.js:404 | panel / HUD text | FEEDBACK | _saveEdit: !quiet && n && n.f.edit |  |  | keep as feedback | open |
| W337 | Saved at {this.clock()}. | secdesk.js:405 | panel / HUD text | FEEDBACK | _saveEdit |  |  | keep as feedback | open |
| W338 | YOUR CHIPS: {chips.toLocaleString()} | shop.js:143 | panel / HUD text | FEEDBACK | _draw |  |  | keep as feedback | open |
| W339 | PATTERN {this.round}[ OF {GOAL} \| ] · WATCH | simon.js:113 | Simon panel line | FEEDBACK | _next |  |  | keep as feedback | open |
| W340 | PATTERN {this.round} · YOUR TURN | simon.js:116 | Simon panel line | FEEDBACK · RULES | _next: this.on && this.run === run |  | Inside the Simon panel: keep, it is the game’s own state line. | keep | open |
| W341 | NOT QUITE. YOU GOT {this.round - 1} PATTERN[ \| S]. BEST {Math.max(this.best, this.round}. | simon.js:123 | Simon panel line | FEEDBACK | _press: i !== this.seq[this.i] |  |  | keep as feedback | open |
| W342 | YES. | simon.js:136 | Simon panel line | FEEDBACK | _press |  |  | keep as feedback | open |
| W343 | SUPPRESSION TEST: UNIT HALTED | systems.js:1148 | callout (big, mid-screen), 2.2 s | FEEDBACK | _guard: b.near |  |  | keep as feedback | open |
| W344 | MOISTURE DETECTED | systems.js:1166,1209 | callout (big, mid-screen), 2.2 s | FEEDBACK | _guard: b.near && Math.hypot(k.pos.x - b.x, k.pos.z - b.z) &lt; 30 |  |  | keep as feedback | open |
| W345 | OFF DUTY: DONUTS | systems.js:1192 | callout (big, mid-screen), 2.2 s | FEEDBACK | _donuts: !s.said && b.near |  |  | keep as feedback | open |
| W346 | OFF DUTY. DONUTS? | systems.js:1213 | callout (big, mid-screen), 2.2 s | FEEDBACK | _donuts: b.near |  |  | keep as feedback | open |
| W347 | NO DONUTS. BACK ON DUTY SOON | systems.js:1214 | callout (big, mid-screen), 2.2 s | FEEDBACK | _donuts: b.near |  |  | keep as feedback | open |
| W348 | A ROOM THE SIZE OF A SHOEBOX | thorne.js:289 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('thorne') |  |  | keep as feedback | open |
| W349 | EVERY ROOM SEARCHED | thorne.js:300 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('thorne:all') |  |  | keep as feedback | open |
| W350 | FOUND {fd.name.toUpperCase()} | thorne.js:300 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('thorne:all') |  |  | keep as feedback | open |
| W351 | FOUND {fd.name.toUpperCase()} · {n} / {this.rooms.length} | thorne.js:301 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: n >= this.rooms.length |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: “FOUND {name}”; no “· n / m” |
| W352 | {TIERS[t.tier].name}[ · earned {new Date(got).toLocaleDateString(undefin} \| ] | trophies.js:207 | panel / HUD text | FEEDBACK | render |  |  | keep as feedback | open |
| W353 | +{COIN} CHIPS | vending.js:140 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.callout |  |  | keep as feedback | open |
| W354 | THE FIZZ HAS GONE | vending.js:149 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.callout |  |  | keep as feedback | open |
| W355 | YOUR CHIPS: {chips.toLocaleString()} | vending.js:202 | panel / HUD text | FEEDBACK | _draw |  |  | keep as feedback | open |
| W356 | {POP} chips. Shaken, not opened: for {FIZZ} seconds the car hops half as high again. | vending.js:213 | panel / HUD text | FEEDBACK | _draw: s.kind === 'pop' |  |  | keep as feedback | open |
| W357 | [FIZZING \| [BUY \| NO CHIPS]] | vending.js:214 | panel / HUD text | FEEDBACK | _draw: s.kind === 'pop' |  |  | keep as feedback | open |
| W358 | [[WEARING \| WEAR] \| [BUY \| NO CHIPS]] | vending.js:219 | panel / HUD text | FEEDBACK | _draw: s.kind === 'pop' |  |  | keep as feedback | open |
| W359 | A party for guests from the stars. | welcome.js:504 | toast, 6 s | FEEDBACK | _readNote: story.add('party') |  |  | keep as feedback | done (copy review 12-07, B): was “A party for guests from the stars. And the fireworks are the welcome.” |
| W360 | A welcome party, and a note by the cake. | welcome.js:525 | toast once a game, 4 s | FEEDBACK | update: !story.has('party') && Math.abs(p.y - N.y) &lt; 0.8 && Math.hypo… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W361 | BRIDGEWAY SPRINT | wingplay.js:73 | callout (big, mid-screen), 2.2 s | FEEDBACK · GOAL | onFinish: k.find('bridgeway') |  | Clock board at the top. | shorten | open |
| W362 | {t.toFixed(2)} s to the top. Under 25 for the secret. | wingplay.js:73 | toast, 5 s | FEEDBACK · GOAL | onFinish: t &lt; 25 |  | Clock board at the top. | shorten | open |
| W363 | GOING UP | wingplay.js:284 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('goingup') |  |  | keep as feedback | open |
| W364 | THREADING THE BLADES | wingplay.js:318 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: k.find('blades') |  |  | keep as feedback | open |
| W365 | {n} of 3. | wingplay.js:319 | toast, 5 s | FEEDBACK | update: n === 3 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W366 | THE RESTORATION | wingplay.js:426 | callout (big, mid-screen), 2.2 s | FEEDBACK | _check: k.find('restoration') |  |  | keep as feedback | open |
| W367 | The needle is in the red. | boilerroom.js:113 | toast once a game, 3 s | STORY | update: warned |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W368 | Letting off steam. | boilerroom.js:135 | toast, 5 s | STORY | _turn: k.find('boilersteam') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W369 | Not much pressure yet. | boilerroom.js:136 | toast, 5 s | STORY | _turn: strong |  |  | keep as story | open |
| W370 | Facing you: {b.t}[, {b.by} \| ]. | bookshop.js:387 | toast (jumps the queue), 3.5 s | STORY | update: !rk.told && k.close(rk.at, 2.5, 1.5) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W371 | Toy track down the east side: a triple loop, and a ramp off the bridge. | bridgeplay.js:223 | toast once a game, 5 s | STORY | update: car && k.close(this.at, 3, 1.2) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W372 | THE LAST DONUT HAS LEFT THE DESK | donut.js:119 | toast, 2.2 s | STORY | begin: this.state === 'title' |  |  | keep as story | open |
| W373 | RADIO: "Unit 4. Where ARE you?" | donut.js:132 | toast, 2.4 s | STORY | update: !this.radioed && this.time &lt; 10 |  |  | keep as story | open |
| W374 | GOT IT | donut.js:147 | toast, 2.2 s | STORY | update: D.dash &lt;= 0 && Math.hypot(D.x - c.x, D.z - c.z) &lt; CATCH |  |  | keep as story | open |
| W375 | [RADIO: "Unit 4. Desk. NOW." \| THE MICE FINISHED IT] | donut.js:154 | toast, 99 s | STORY | _end |  |  | keep as story | open |
| W376 | It will not budge. | exhibits-egypt.js:393 | toast, 5 s | STORY | update: k.G.t - s.nag > 6 |  |  | keep as story | open |
| W377 | No move. | exhibits-egypt.js:559 | toast, 5 s | STORY | update: s.turn === 'you' |  |  | keep as story | open |
| W378 | The knight goes back to his stand. | feature-upstairs.js:165 | toast, 5 s | STORY | update: this.t > 40 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W379 | A clean hit. Down goes the knight. | feature-upstairs.js:179 | toast, 5 s | STORY | update: hit |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W380 | [The shadow sinks back into the floor. \| It snuffles past and never sees you.] | feature-upstairs.js:306 | toast, 5 s | STORY | update: rooms >= 3 \|\| this.still > 1.5 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W381 | The dragon tires and fades away. | feature-upstairs.js:310 | toast, 5 s | STORY | update: this.t > 90 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W382 | Twelve clocks, and no two agree. | feature-upstairs.js:398 | toast once a game, 3.5 s | STORY | update: k.inRoom('G231_233') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W383 | Midnight. A small brass key drops out of the tall clock. | feature-upstairs.js:406 | toast, 5 s | STORY | update: this.midT > 6 && this.midT &lt; 50 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W384 | A small brass key, but your hands are full. | feature-upstairs.js:410 | toast once a game, 3 s | STORY | update: k.carry.list.length >= k.carry.max |  |  | keep as story | done (words pass): now “Hands full.” |
| W385 | Reloading the tubes… | fireworks.js:161 | toast once, on pulling up (feature hint), 6 s | STORY | near: this.cool > 0 |  |  | keep as story | done (words pass): an action card now, “Reloading the tubes…” |
| W386 | Fire in the hole! | fireworks.js:189 | toast, 3.5 s | STORY | start |  |  | cut (the owner, 2026-12-09) | done |
| W387 | Welcome to Earth. | fireworks.js:214 | toast, 4 s | STORY | update: R.t > R.end |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W388 | [Four masks, all home. \| Four stands, three masks.] | galleries1.js:250 | toast once a game, 6 s | STORY | update: k.G.roomId === M.room.id |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W389 | Turns in sharply and holds a line on marble. | garage.js:79 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W390 | The art handlers’ van. Steady, and in no hurry. | garage.js:81 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W391 | Low, wide and far too fast for a museum. | garage.js:82 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W392 | Clears a path through the snow and shoves things aside. | garage.js:86 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W393 | Hauls a trailer. Swings wide in the turns. | garage.js:87 | garage card (title screen) | STORY |  |  |  | keep as story | done (copy review 12-07, C): was “Hauls a trailer. Mind it in the turns, and never back up in a hurry.” |
| W394 | Red, white and lit up like the tree it came from under. | garage.js:88 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W395 | Small and sharp. Quicker in every direction. | garage.js:92 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W396 | A ray in polished chrome. Everything round it slides across it. | garage.js:93 | garage card (title screen) | STORY |  |  |  | keep as story | open |
| W397 | A gold lion on red, for the two on the steps. | giftshop.js:51 | shop/room panel | STORY |  |  |  | keep as story | open |
| W398 | White on winter blue. | giftshop.js:52 | shop/room panel | STORY |  |  |  | keep as story | open |
| W399 | For the race. | giftshop.js:53 | shop/room panel | STORY |  |  |  | keep as story | open |
| W400 | Two blue stripes, four red stars. | giftshop.js:54 | shop/room panel | STORY |  |  |  | keep as story | open |
| W401 | A low winter sun on teal. | giftshop.js:55 | shop/room panel | STORY |  |  |  | keep as story | open |
| W402 | Six dabs of paint on a painter’s palette. | giftshop.js:56 | shop/room panel | STORY |  |  |  | keep as story | open |
| W403 | A little one of the lions out front. | giftshop.js:60 | shop/room panel | STORY |  |  |  | keep as story | open |
| W404 | Millefiori, like the ones upstairs. | giftshop.js:61 | shop/room panel | STORY |  |  |  | keep as story | open |
| W405 | Wind it up. It patrols your shelf. | giftshop.js:62 | shop/room panel | STORY |  |  |  | keep as story | open |
| W406 | Empty, for now. | giftshop.js:63 | shop/room panel | STORY |  |  |  | keep as story | open |
| W407 | A room in a box, an inch to the foot. | giftshop.js:64 | shop/room panel | STORY |  |  |  | keep as story | open |
| W408 | With marshmallows. Thirty seconds of extra pep. | giftshop.js:67 | shop/room panel | STORY |  |  |  | keep as story | open |
| W409 | A snow globe: {gb.def.name}. | giftshop.js:325 | toast once, on pulling up (feature hint), 6 s | STORY | near: k.close({ x: gb.x, y: this.y, z: gb.z - 0.55 }, 0.6, 1) |  |  | keep as story | done (words pass): an action card now, “A snow globe: {gb.def.name}.” |
| W410 | The hot chocolate wears off. | giftshop.js:397 | toast, 5 s | STORY | _boost: performance.now() > b.until \|\| car.spec !== b.spec |  |  | keep as story | open |
| W411 | Nothing in the showroom tonight. | giftshop.js:460 | panel / HUD text | STORY | _draw: !this.showcase.length |  |  | keep as story | open |
| W412 | [{note} \|\| [Chips: from the card game on the roof, and from handing in lost property. \| ]] | giftshop.js:462 | panel / HUD text | STORY | _draw |  |  | keep as story | open |
| W413 | No heist tonight. | heist.js:303 | toast, 5 s | STORY | brief: !p |  |  | keep as story | done (copy review 12-07, B): was “The console hums, and thinks better of it. No gallery will do tonight.” |
| W414 | [In case of heist · back for another go \| In case of heist · tonight's target] | heist.js:313 | panel / HUD text | STORY | _card: over |  |  | keep as story | open |
| W415 | ABOUT {Math.round(p.rt.len / 10) * 10} M AWAY · ON THE CLOCK &lt;b>{clock(P.total)}&lt;/b>&lt;br>PAR OUT {clock(P.out)} · THE ROOM {clock(P.in + P.leave)} · B… | heist.js:316 | panel / HUD text | STORY | _card |  |  | keep as story | open |
| W416 | start | heist.js:375 | _tell | STORY | go |  |  | keep as story | open |
| W417 | grab | heist.js:461 | _tell | STORY | _grab |  |  | keep as story | open |
| W418 | trip | heist.js:467 | _tell | STORY | _trip |  |  | keep as story | open |
| W419 | lose | heist.js:502,527,534 | _tell | STORY | _finishCaught |  |  | keep as story | open |
| W420 | win | heist.js:520 | _tell | STORY | _win |  |  | keep as story | open |
| W421 | “{this.art.work.t}”, out in {clock(time)}, not a beam touched.[ A new best for that room. \| ] | heist.js:522 | toast, 10 s | STORY | _win |  |  | keep as story | done (copy review 12-07, F): was ““{this.art.work.t}”, out of {roomName(this.target)} in {clock(time)}, with {clock(this.left)} still on the c…” |
| W422 | The clock ran out. | heist.js:529 | toast, 9 s | STORY | _lose |  |  | keep as story | done (copy review 12-07, F): was “The clock ran out. The lasers go dark, the copy goes back on its plinth, and the guards never knew.” |
| W423 | The heist is off. | heist.js:534 | toast, 6 s | STORY | abandon: !quiet |  |  | keep as story | done (copy review 12-07, F): was “The heist is off. The lasers go dark, and the guards never knew.” |
| W424 | His bedroom in Arles, at a toy’s size. The floor runs uphill, just as he painted it. | l2-bedroom.js:159 | toast, 5 s | STORY | update: k.find('bedroom') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W425 | The piano answers you, and its lamp comes up. | l2-gallery201.js:99 | toast, 5 s | STORY | heard |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W426 | End of summer: the room goes hazy and warm, and there is pollen in the air. | latergalleries.js:33 | shop/room panel | STORY | summer |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W427 | Autumn, the end of the day: the light goes long and amber. | latergalleries.js:34 | shop/room panel | STORY | autumn |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W428 | Sunset: the room turns rose. | latergalleries.js:35 | shop/room panel | STORY | sunset |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W429 | Snow, at sunset: the light goes violet, and it starts to snow. | latergalleries.js:36 | shop/room panel | STORY | snow |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W430 | Plop. Fished out at the edge of the pond, dripping. | latergalleries.js:139 | toast, 5 s | STORY | _splash |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W431 | Bravo! Encore? | latergalleries.js:241 | toast, 5 s | STORY | _dance: k.find('cancan') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W432 | Too slow for the ring. | latergalleries.js:259 | toast, 5 s | STORY | _laps: Math.abs(L.acc) > Math.PI |  |  | keep as story | done (copy review 12-07, C): was “Too slow for the ring: it wants a gallop.” |
| W433 | A birthday cake. Nobody blew the candles out. | level3-back.js:150 | toast once a game, 'A birthday cake. Nobody blew the candles out.' s | STORY | update: k.close(this.at, 3) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W434 | Snow has blown in across the terrace. | level3-terrace.js:93 | toast once a game, 'Snow has blown in across the terrace.' s | STORY | update |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W435 | Shards in the air. | level3.js:116 | toast once a game, 'Shards in the air. Somewhere they make a picture.' s | STORY | update |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W436 | Off the line. | level3.js:255 | toast, 5 s | STORY | update: !low \|\| !this.onLine(q) |  |  | keep as story | open |
| W437 | Three lemons have rolled off the plate. | level3.js:296 | toast once a game, 'Three lemons have rolled off the plate.' s | STORY | update: k.close(this.at, 4) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W438 | A brass egg. | level3.js:349 | toast once a game, 'A brass egg. It seems to want something to go round it.' s | STORY | update: k.close(this.at, 3.5) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W439 | A door on its own, with the night in it. | level3.js:428 | toast once a game, 'A door, standing on its own. With the night in it.' s | STORY | update: k.close(this.at, 4) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W440 | A clay pipe, still blowing bubbles. | level3.js:572 | toast once a game, 'A clay pipe, still blowing bubbles.' s | STORY | update: k.close(this.at, 3) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W441 | [{thanks}{set} Returned {this.items.length - left} of {this.items.length}. \| Every lost thing in the building is home. +{ALL_BONUS}!] | lostfound.js:146 | toast, 5 s | STORY | act |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: only the last, “Every lost thing in the building is home. +{ALL_BONUS}!”; no thank-you and “Returned n of m.” each time |
| W442 | Version {BUILD} | main.js:207 | panel / HUD text | STORY |  |  |  | keep as story | open |
| W443 | The blue car wakes up. First to five. | main.js:423 | toast, 6 s | STORY | boot: kind === 'wake' |  |  | cut in part (the owner, 2026-12-09: alerts purged) | done: “First to five.” (the rule, shown nowhere else); no “The blue car wakes up.” |
| W444 | The game is off. | main.js:423 | toast, 4 s | STORY | boot: kind === 'left' |  |  | keep as story | done (copy review 12-07, F): was “You have left the pond. The game is off.” |
| W445 | Back at the front. The doors are unlocked. {G.museum.seenCount} of {G.museum.arts.length} works seen. | main.js:542 | toast, 6 s | STORY | start: unlocked() |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W446 | You are on the furniture. Nobody saw. | main.js:1108 | toast once a game, 6 s | STORY | flight: !racing && v.on && !v.on.fixed && !v.on.hill && !v.on.roof &&… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W447 | Down the Grand Staircase without touching a step. | main.js:1109 | toast once a game, 6 s | STORY | flight: !racing && v.landed.air > 0.55 && G.roomId === 'G200' && v.la… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W448 | All the way round. | main.js:1114 | toast once a game, 6 s | STORY | flight: !racing |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W449 | It wants a longer run at it. | main.js:1115 | toast once a game, 6 s | STORY | flight: !racing |  |  | keep as story | open |
| W450 | [Read about it ↗ \| ] | main.js:1194 | panel / HUD text | STORY | lookAtEasel |  |  | keep as story | open |
| W451 | A frozen pond, two goals and a puck. | main.js:1628 | toast once a game, 7 s | STORY | play: rk && !G.roomId && Math.hypot(v.pos.x - rk.x, v.pos.z - rk.z) &lt;… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W452 | Every hoop in the building. Show-off. | main.js:1490 | toast, 8 s | STORY | play: n === all |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W453 | [PLAY \| [HEIST \| [TAKE \| [READ \| LOOK]]]] | main.js:1613 | panel / HUD text | STORY | play: !racing |  |  | keep as story | open |
| W454 | REPAIR | main.js:1647 | panel / HUD text | STORY | play: G.repairNear |  |  | keep as story | open |
| W455 | LIGHTS | main.js:1653 | panel / HUD text | STORY | play: G.switchNear |  |  | keep as story | open |
| W456 | The roofs of the museum under snow, and the city all round. | main.js:1659 | toast once a game, 7 s | STORY | play: v.kind === 'drone' && !room && v.pos.y > 21 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W457 | [★ You are here \| Show the way] | map.js:1168 | panel / HUD text | STORY | card |  |  | keep as story | open |
| W458 | Tonight: / - lock up / - feed the goldfish (we have no goldfish) / - check on the thing downstairs | officepc.js:20 | in-world note | STORY |  |  |  | keep as story | open |
| W459 | Every work has a number. / Some of them keep moving. / I have stopped asking. | officepc.js:24 | in-world note | STORY |  |  |  | keep as story | open |
| W460 | Robots: 9 / Floor polish: a lot / Donuts: see above | officepc.js:29 | in-world note | STORY |  |  |  | keep as story | open |
| W461 | Wall labels: reprint them. / The ink came out green again. | officepc.js:33 | in-world note | STORY |  |  |  | keep as story | open |
| W462 | Have you tried turning it / off and on again? / (The robots: yes. They came back on.) | officepc.js:37 | in-world note | STORY |  |  |  | keep as story | open |
| W463 | Deadline: Friday. / Mice: not our department. | officepc.js:41 | in-world note | STORY |  |  |  | keep as story | open |
| W464 | Staff of the month: / the night janitor, Jim. / (Again.) | officepc.js:45 | in-world note | STORY |  |  |  | keep as story | open |
| W465 | New members this month: 212 / Members who are mice: 0 (that we know of) | officepc.js:49 | in-world note | STORY |  |  |  | keep as story | open |
| W466 | Boiler: noisy, fine. / Pipes: knocking, fine. / Robots: scuffing the floors, NOT fine. | officepc.js:53 | in-world note | STORY |  |  |  | keep as story | open |
| W467 | Ask D. what is downstairs. / Ask again. / Stop asking. | officepc.js:57 | in-world note | STORY |  |  |  | keep as story | open |
| W468 | Light: 50 lux. / Damp: fine. / Green glow: under investigation. | officepc.js:60 | in-world note | STORY |  |  |  | keep as story | open |
| W469 | Still life, Thursday. / Bring your own fruit. / Do not feed it to anything. | officepc.js:64 | in-world note | STORY |  |  |  | keep as story | open |
| W470 | Out of office. / Back in the morning. | officepc.js:68 | in-world note | STORY |  |  |  | keep as story | open |
| W471 | &lt;path d="M9 6h30v36H9z" fill="#f7e36a" stroke="#8f7a20" stroke-width="2"/>&lt;path d="M14 16h20M14 23h20M14 30h12" stroke="#1f2b55" stroke-width="2.2"/> | officepc.js:99 | in-world note | STORY |  |  |  | keep as story | open |
| W472 | Yours. It is kept on this device and goes nowhere else. | paint.js:115 | in-world note | STORY | _show: this.saved |  |  | keep as story | open |
| W473 | paintings alive: the guard {out.map(r => r.error ? `${r.id} ${r.err} | paintlife.js:1130 | panel / HUD text | STORY | autoCheck |  |  | keep as story | open |
| W474 | The piano in the {P.name} | piano.js:157 | panel / HUD text | STORY | open |  |  | keep as story | open |
| W475 | Public domain: painted in 1903 for a calendar company, by an artist who died in 1934. Not in the Art Institute’s collection. | poker.js:61 | in-world note | STORY | work |  |  | keep as story | open |
| W476 | [ \| Pot {money(g.pot)}] | poker.js:245 | panel / HUD text | STORY | _show |  |  | keep as story | open |
| W477 | [Check \| [Call all in {money(L.call)} \| Call {money(L.call)}]] | poker.js:254 | panel / HUD text | STORY | _show: L |  |  | keep as story | open |
| W478 | A red car with candy canes, and a tree in the back. It is yours. | presents.js:69 | toast, 9 s | STORY | open: what === 'car' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W479 | A paper crown, and a joke that is not funny. | presents.js:72 | toast, 8 s | STORY | open: what === 'crown' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W480 | null | reading.js:256,276 | _line | STORY | update: this.fr && (k.G.state !== 'study' \|\| k.looking !== this.fr) |  |  | keep as story | open |
| W481 | A display of books in the reading room: real ones, about what is on the walls tonight. | reading.js:262 | toast once a game, 5 s | STORY | update: k.close(this.at, 4, 1.5) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W482 | [reviewed after {NEED - g.resolved} more \| belt ×{(g.speed / speedAt(0)).toFixed}] | repair.js:214 | panel / HUD text | STORY | _hud |  |  | keep as story | open |
| W483 | In the course of it you repaired {plural(s.repaired, 'blemish', }. {plural(s.paintings, 'painting'} left the belt spotless. [No blemishes \| {plural(s… | repair.js:224 | panel / HUD text | STORY | _end |  |  | keep as story | open |
| W484 | You are asked to return tomorrow for remedial training. | repair.js:227 | panel / HUD text | STORY | _end |  |  | keep as story | open |
| W485 | [{s.score} is the most you have repaired in one shift; this has been noted on your file. \| Your best shift on file remains {this.best}. ]Aprons are t… | repair.js:228 | panel / HUD text | STORY | _end |  |  | keep as story | open |
| W486 | Too hard. | rooftops-east.js:165 | toast, 5 s | STORY | update: close && sp > 2.2 && this.angry &lt;= 0 |  |  | keep as story | done (copy review 12-07, B C): was “Too hard. Gently.” |
| W487 | A parcel for a chimney. | rooftops.js:467 | toast once, on pulling up (feature hint), 6 s | STORY | near |  |  | keep as story | done (words pass): an action card now, “A parcel for a chimney.” |
| W488 | SECDESK-0{d.n}1 · nightshift | secdesk.js:242 | panel / HUD text | STORY | open |  |  | keep as story | open |
| W489 | [donut: MINE. (counted) \| the red button is NOT a drill] | secdesk.js:244 | panel / HUD text | STORY | open |  |  | keep as story | open |
| W490 | [ \| You may look.] | secdesk.js:397 | panel / HUD text | STORY | _edit |  |  | keep as story | open |
| W491 | [WRONG PASSWORD \| PASSWORD?] | secdesk.js:448 | panel / HUD text | STORY | _sl9Try |  |  | keep as story | open |
| W492 | Not saved. | secdesk.js:537 | panel / HUD text | STORY | _dom |  |  | keep as story | open |
| W493 | Not a work in the collection, and not a copy of one: an original picture, drawn for the stair hall. | setpieces.js:158 | in-world note | STORY | work: H > 3.5 |  |  | keep as story | open |
| W494 | An abstract of its own. The museum has a famous wall of blue windows near here; those are in copyright and are not shown or copied. | setpieces.js:224 | in-world note | STORY | work: br && bs |  |  | keep as story | open |
| W495 | [YOURS \| {v.shop.toLocaleString()}] | shop.js:152 | panel / HUD text | STORY | _draw |  |  | keep as story | open |
| W496 | [{note} \|\| [[Chips are won at the card table behind you. \| ] \| [Sold out. You have the lot. \| [Chips are won at the card table behind you. You sit do… | shop.js:159 | panel / HUD text | STORY | _draw |  |  | keep as story | open |
| W497 | [Hidden trophy \| {t.name}] | trophies.js:204 | panel / HUD text | STORY | render |  |  | keep as story | open |
| W498 | A can of pop | vending.js:212 | panel / HUD text | STORY | _draw: s.kind === 'pop' |  |  | keep as story | open |
| W499 | [[Yours, and on the toy you are driving. \| Yours. Put it on the toy you are driving?] \| {PRICE} chips a can. Yours for good, for any toy.] | vending.js:218 | panel / HUD text | STORY | _draw: s.kind === 'pop' |  |  | keep as story | open |
| W500 | [{note} \|\| [Chips are won at the card table on the roof. There is loose change on the café floor, too. \| ]] | vending.js:221 | panel / HUD text | STORY | _draw |  |  | keep as story | open |
| W501 | The last signature is in no alphabet at all. The ink is green, and still wet. | welcome.js:508 | toast, 6 s | STORY | _readBook: !this.bookRead |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W502 | The roof of the west pavilion. | wingplay.js:284 | toast, 5 s | STORY | update: k.find('goingup') |  |  | keep as story | open |
| W503 | Clean. The colours are back: a winter evening on the lake front. | wingplay.js:426 | panel / HUD text | STORY | _check: f >= 0.92 && !this.done |  |  | keep as story | open |
| W504 | A painting on an easel, half under old varnish. | wingplay.js:441 | toast once a game, 5 s | STORY | update: k.close(this.at, 4, 1.5) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W505 | The boiler / [The needle is in the red. \| A red handwheel: the pressure valve.] / turn it | boilerroom.js:121 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |
| W506 | Revolving book rack / {line} / spin the rack | bookshop.js:366 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |
| W507 | Fits under the benches. Leaves the floor if you find a ramp. | garage.js:77 | garage card (title screen) | CONTROL |  |  |  | keep | open |
| W507t | Our best friend forever | garage.js:77 (tag), drawn by showroom.js | the RC Car's card on its showroom table, under its name | STORY | always |  | the owner's words, 2026-12-08 | keep | open |
| W508 | [The cage got you in there. It is all as it was: the same room, the same beams. The \| Tonight’s] treasure is “{w.t}”[, {w.a} \| ]. A toy-sized copy of… | heist.js:314 | panel / HUD text | CONTROL · RULES | _card |  | The heist brief card: a menu, keep short. | shorten | open |
| W509 | (No sound yet: tap or press a key once, and look again.) | latergalleries.js:211 | toast, 5 s | CONTROL · CTRL | _strike: !c |  | A muted-speaker icon, not a sentence. | shorten | open |
| W510 | The Conservation Line — Paintings come down the belt. Mend what you can. — clock on | main.js:1647 | action card (foot of screen), while near | CONTROL | play: G.repairNear |  |  | keep | open |
| W511 | Light switch — {roomTitle(G.plan.byId[G.switch} · the lights are [on \| off] — [lights off \| lights on] | main.js:1653 | action card (foot of screen), while near | CONTROL | play: G.switchNear | W122 W136 W146 W287 W667 W683 |  | keep | open |
| W512 | [[To {state.target.label}[ ({levelText(tg.name)}) \| ]: about {Math.round(state.path.length)} m.[ There is a jump on the way. \| ] \| No way found to {s… | map.js:1086 | panel / HUD text | CONTROL | tabs |  |  | keep | open |
| W513 | [{p.name} \|\| An office] / A computer, left logged in. / use it | officepc.js:126 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |
| W514 | [Tap each blemish before its painting leaves the belt. A tap on a good bit counts against you. \| Click each blemish before its painting leaves the be… | repair.js:166 | panel / HUD text | CONTROL | open |  |  | keep | open |
| W515 | Robot patrol control · {fl} floor / {what} ROBOTS / press it | robotctl.js:188 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |
| W516 | The security desk / A computer, left logged in. / use it | secdesk.js:227 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |
| W517 | Not everything is in a gallery. | trophies.js:205 | panel / HUD text | CONTROL | render |  |  | keep | done (copy review 12-07, C): was “[Keep exploring. Not everything is in a gallery. \| {t.desc}]” |
| W518 | Wipe away the old varnish. {pct}% clean. | wingplay.js:427 | panel / HUD text | CONTROL · RULES | _check: !this.done |  | Inside the restoration panel: keep, shorten to the % only. | shorten | open |
| W519 | The left side is done. Drag across the rest to lift the varnish. {Math.round(this._clean() * 100}% clean. | wingplay.js:436 | panel / HUD text | CONTROL · RULES | open: !this.done |  | As above. | shorten | open |

| W810 | On your reading list: {title}. | reading.js (_lookEnd) | toast, 4 s, no more than once in 4 minutes | FEEDBACK | a look ends and a book has come new into the top three of the reading list (src/taste.js rank) |  |  | keep as feedback: the reading list answering what you lingered at (added 2026-12-07) | open |
| W815 | [For you \| Further reading] {book} ↗[ · {book} ↗] | reading.js (_line) | the label's last line, in a look | FEEDBACK | a look at a work with a book: For you when the first book is on the player's reading list (src/taste.js pickFor) |  |  | keep (added 2026-12-07) | open |
</details>

### The thread: green lamp, mice, robots, the file

99 lines, 37 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W520 | [Twenty to wake. One is lit already: the picture in the entrance hall. \| Twenty to wake.] | greenlamp.js:515 | green lamp caption/card | DIRECTION · WAY | _rowStep: this.capEl |  | The entrance-hall picture’s label already glows green; "Twenty to wake." is the story beat. (world does it: part) | shorten | done (words pass): now “Twenty to wake.” |
| W521 | Look at a picture. Hold &lt;kbd>{key}&lt;/kbd> to scan it. | greenlamp.js:546 | green lamp caption/card | DIRECTION · KEY | _card: on |  | The scan hologram (scanholo.js) already reads the work; a hold-ring glyph on the frame when you face it would do the rest. (world does it: part) | shorten | done (words pass): now “<kbd>${key}</kbd> held · scan” |
| W522 | A security robot! | guards.js:727 | toast once a game, 6 s | DIRECTION · DANGER | update: (p.x - b.x) ** 2 + (p.z - b.z) ** 2 &lt; 15 * 15 && sight(b.g, b… | W300 | The robot’s searchlight sweeping and its hum; the coat check is the obvious cover. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W523 | A security robot. | guards.js:731 | toast once a game, 4 s | DIRECTION · DANGER | update: b && sight(b.g, b.x, b.z, p.x, p.z, false) |  | The searchlight is the lesson; a soft alarm tone when its light touches you. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W524 | A security robot has seen you! | guards.js:797 | toast once a game (jumps the queue), 5 s | DIRECTION · DANGER | _step: !G.told.has('guards-seen') |  | Already: the robot’s voice "intruder", the light going red, the chase. In flux (lockdown helper). (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W525 | A green ? on the map: where to look next. | hud.js:126 | toast, 6 s | DIRECTION · WAY | update: this._tip('clue') | W287 W300 | The pulsing green ring round the radar already says "look here". (world does it: yes) | cut | done (topsecret helper): cut |
| W526 | A glowing mouse, right out in the open! Follow it home. | mice.js:433 | toast once a game (jumps the queue), 4 s | DIRECTION · WAY | _step: d &lt; SEE |  | The mouse running off and looking back IS the instruction: it is the guide mouse’s first appearance. In flux (begging mice). (world does it: part) | cut | done (topsecret helper): cut |
| W527 | It waits for you. Keep up! | mice.js:453 | toast once a game, 3 s | DIRECTION · WAY | _step: d > LAG && !m.alone |  | It sits up and squeaks while it waits (in flux). (world does it: part) | cut | done (topsecret helper): cut |
| W528 | It went into the vent. {k.key('OPEN')} to open. | mice.js:529 | toast once a game (jumps the queue), 5 s | DIRECTION · KEY | _home: this.tally.add(m.id) |  | The vent rattles and glows green where it went in. (world does it: part) | cut | done (topsecret helper): cut |
| W529 | Squeeze in. Something glows in there. | nests.js:529 | toast once a game, 4 s | DIRECTION · WAY | _open |  | The glow in the gap is the invitation. (world does it: yes) | cut | done (topsecret helper): cut |
| W530 | [null \| Something the mice have kept. E to read it.] | nests.js:611 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: v.item && this._inside(v, p) |  |  (world does it: yes) | cut | done (topsecret helper): hint cut |
| W531 | The vent the mouse went into. E to open it. | nests.js:617 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: mice.seenHome(n.wing) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (topsecret helper): hint cut |
| W532 | Stuck fast. Something small and green lives in there: see it home first. | nests.js:618 | toast, 5 s | DIRECTION · WAY | act: ahead > -0.05 && ahead &lt; 1.2 && Math.abs(along) &lt; 0.9 |  | A mouse squeaks behind the grille; the guide mouse is the one to follow first. (world does it: part) | shorten | done (topsecret helper): now “Stuck fast.” |
| W533 | [You have the Director’s key. Drive up to the desk to open it. \| The Director’s desk. Locked: it needs the Director’s key.] | nests.js:671 | toast (jumps the queue), 6 s | DIRECTION · WAY | update: !this.state.desk && !this.deskTold && Math.abs(p.y - D.at.y) … |  | The desk glows once you carry its key. (world does it: no) | cut | done (topsecret helper): cut (the desk card still names it) |
| W534 | It wants out. Herd it to the vent. | probe.js:690 | toast, 4 s | DIRECTION · WAY | _look: this.pt > Math.max(2.2, this.callLen \|\| 0) |  | The vent glows and the saucer bumps at it; the guide mouse can sit at the vent. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W535 | Off to the lake. To the harbour light. | probe.js:753 | toast, 5 s | DIRECTION · WAY | _fly: this.watched |  | The saucer flies off toward the harbour light; the light blinks. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W536 | [null \| A logbook, left open on the step. E to read it.] | probe.js:844 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: Math.hypot(p.x - A.x, p.z - A.z) &lt; 0.95 |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): an action card now, “[null \| A logbook, left open on the step.” |
| W537 | The mice came this way. | scavengers.js:784 | toast once a game, 4 s | DIRECTION · WAY | _inside: deep |  | Green footprints on the floor (already in places). (world does it: part) | cut | done (words pass): cut |
| W538 | Back up to leave. | scavengers.js:807 | toast, 3 s | DIRECTION · CTRL | _inside: !this.toldBack |  | Arrow on the grille behind you. (world does it: no) | cut | done (words pass): now “Back up to leave.” |
| W539 | [E to put it down. \| A note. E to read.] | staffnotes.js:121 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  |  (world does it: yes) | cut | done (topsecret helper): hint cut, card kept |
| W540 | Green motes rise round some of the frames. Go near one. | story.js:49 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause-screen file hint. The motes themselves draw you. Replace with the guide mouse. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W541 | Look at a few pictures, then go back to the entrance hall. Follow what comes in. | story.js:50 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause-screen file hint; the saucer coming in is the cue. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W542 | Watch the sky over the lake. | story.js:51 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W543 | Somebody is expecting visitors on the roof. | story.js:52 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W544 | Something has happened to a security robot, in a gallery on the second floor. | story.js:53 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W545 | Where did the light come down? | story.js:54 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W546 | Where do the penguins come from? | story.js:55 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W547 | The night shift keeps a log. Some of it needs clearance. | story.js:56 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W548 | Follow a glowing mouse home. | story.js:57 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint; the mice already run home. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W549 | “The way down is behind a painting.” — D. | story.js:58 | Green Cheese file (pause) + toast | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): now ““Nobody goes below.” — D.” |
| W550 | The mice have the Director’s key. | story.js:58 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W551 | The Director’s whiteboard names a picture. | story.js:59 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W552 | Behind the painting, a lift goes down. | story.js:60 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W553 | Something green races at night. | story.js:61 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W554 | A keycard, a blast door, a tunnel east. | story.js:62 | Green Cheese file (pause), dim hint | DIRECTION · WAY |  |  | Pause file hint. (world does it: part) | replace with guide | done (topsecret helper): file hint cut (guide mouse instead) |
| W555 | A page for the Green Cheese file. It is in the pause menu. | story.js:349 | toast, 5 s | DIRECTION · KEY | _found: n === 1 |  | The trophy-style card for the file page already shows; the pause menu’s file button pulses. (world does it: part) | cut | done (topsecret helper): cut |
| W556 | [null \| A note, signed D. E to read it.] | story.js:399 | Green Cheese file (pause), dim hint | DIRECTION · KEY | near: A && this.noteG && this.noteG.visible && Math.abs(p.y - A.y) &lt; … |  |  (world does it: yes) | cut | done (topsecret helper): hint cut |

<details><summary>Feedback, story and control lines (62)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W557 | [{E.spec.back} \|\| {cap(E.spec.name)} is back in its painting.] | escapes.js:240 | toast, 5 s | FEEDBACK | _arrive: how === 'toy' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W557.65916 | The orange disc is home. | escape/disc.js:238 (spec.back) | toast, 5 s | FEEDBACK | _arrive: how === 'toy' (Hartley's orange disc, herded home) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W557.28560 | The chair is home. | escape/chair.js (spec.back; said by escapes.js _arrive) | toast, 5 s | FEEDBACK | _arrive: how === 'toy' (van Gogh's yellow chair, herded home) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W557.81507 | The rooster is home. | escape/rooster.js (spec.back, said by escapes.js _arrive) | toast, 5 s | FEEDBACK | _arrive: how === 'toy' (Daubigny's cock, herded home to House of Mère Bazot, G222) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W557.30709 | The top hat is home. | escape/tophat.js (spec.back; said by escapes.js _arrive) | toast, 5 s | FEEDBACK | _arrive: how === 'toy' (Mount's beaver hat, herded home to Bar-room Scene, G161) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W558 | Lights off: harder to spot. | guards.js:720 | toast once a game, 3.5 s | FEEDBACK · DANGER | _step: lamp |  | The lights go dark; the robot slows: feedback, no words. | cut | in flux |
| W559 | INTRUDER ALERT | guards.js:753 | callout (big, mid-screen), 2.2 s | FEEDBACK | _step: now - b.seenAt &lt; 0.35 && !other |  |  | keep as feedback | open |
| W560 | WARNING! WARNING! | guards.js:764 | callout (big, mid-screen), 2.2 s | FEEDBACK | _step: b.seen && b.cool &lt;= 0 && this._dist3(b, p) &lt; BOT.reach |  |  | keep as feedback | open |
| W561 | SHAKEN OFF | guards.js:767 | callout (big, mid-screen), 2.2 s | FEEDBACK | _step: b.chaseT > 2.5 |  |  | keep as feedback | open |
| W562 | CAUGHT · Being escorted out of the building… | guards.js:918 | caught card | FEEDBACK | caught by a robot |  |  | keep as feedback | in flux |
| W563 | THROWN OUT | guards.js:989 | callout (big, mid-screen), 2.2 s | FEEDBACK | _sequence: u >= 1 |  |  | keep as feedback | open |
| W564 | Caged. The heist is off. | guards.js:1204 | toast once a game (jumps the queue), 8 s | FEEDBACK · WAY | _sequence: !G.told.has('binned-heist') |  | The bin and the vent hood are in front of you; cut the second half. In flux. | shorten | done (copy review 12-07, C F G): was “Caged, carried out and binned. It cost you nothing but the heist, and the room is waiting as you left it.[ T…” |
| W565 | You’re thrown out. | guards.js:996 | toast, 4 s | FEEDBACK | _sequence: S.why === 'vault' |  |  | keep as feedback | open |
| W566 | You’re thrown out.[ −{fine} chips. \| ] | guards.js:1220 | toast once a game (jumps the queue), 6 s | FEEDBACK · WAY | _sequence: !G.told.has('binned') |  | The vent hood glows. In flux. | shorten | done (copy review 12-07, C): was “You’re thrown out.[ −{fine} chips. \| ][ The vent hood is a way back in. \| ]” |
| W567 | You’re thrown out.[ −{fine} chips. \| ] | guards.js:1003 | toast, 4 s | FEEDBACK | _sequence: !G.told.has('binned') |  |  | keep as feedback | open |
| W568 | MICE {this.tally.count} / {this.tally.total} | mice.js:527 | callout (big, mid-screen), 2.2 s | FEEDBACK | _home: this.tally.add(m.id) |  |  | keep as feedback | open |
| W569 | THE DIRECTOR’S DESK KEY | nests.js:541 | callout (big, mid-screen), 2.2 s | FEEDBACK | _read: c.kind === 'key' |  |  | keep as feedback | open |
| W570 | NEST {got} / {this.list.length} | nests.js:542 | callout (big, mid-screen), 2.2 s | FEEDBACK | _read: c.kind === 'key' |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W571 | Locked. A little brass keyhole. The Director keeps the key somewhere. | nests.js:588 | toast, 5 s | FEEDBACK · WAY | _openDesk: !this.state.key |  | The keyhole card; "the Director keeps the key somewhere" points at the nests: the guide mouse can. | shorten | done (topsecret helper): now “Locked. A little brass keyhole.” |
| W572 | THE DIRECTOR’S DESK | nests.js:591 | callout (big, mid-screen), 2.2 s | FEEDBACK | _openDesk: k.find('deskkey') |  |  | keep as feedback | open |
| W573 | The key turns. There is a folder inside. | nests.js:592 | toast, 5 s | FEEDBACK | _openDesk |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W574 | [{WRONG_DESK} {E.where} \| Locked. A little brass keyhole.] | nests.js:630 | toast (jumps the queue), 6 s | FEEDBACK | act: E && Math.abs(p.y - E.y) &lt; 0.8 && Math.hypot(Math.max(E.top.x0 -… |  |  | keep as feedback | open |
| W575 | {NEED} of the guard’s notes read. | notes.js:177 | toast, 5 s | FEEDBACK | update: this.tally.count === NEED |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W576 | A note from the night guard. One of {this.list.length}. | notes.js:178 | toast once a game, 4 s | FEEDBACK | update: this.tally.count &lt; NEED |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W577 | SCANNING | scanholo.js:137 | scan hologram (in world) | FEEDBACK | scan: this.mode !== 'scan' |  |  | keep as feedback | open |
| W578 | NO ANOMALY DETECTED | scanholo.js:143 | scan hologram (in world) | FEEDBACK | miss |  |  | keep as feedback | open |
| W579 | CRYSTAL DETECTED | scanholo.js:147 | scan hologram (in world) | FEEDBACK | found |  |  | keep as feedback | open |
| W580 | MARKED FOR TRANSPORT | scanholo.js:151 | scan hologram (in world) | FEEDBACK | marked |  |  | keep as feedback | open |
| W581 | The grille gives. | scavengers.js:843 | toast (jumps the queue), 4 s | FEEDBACK | _inside: Math.abs(p.z - m.z) &lt; 0.7 && p.x &lt; m.x + 1.5 && Math.abs(p.y… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W582 | From under the snow: five notes, very faint. | story.js:234 | toast, 6 s | FEEDBACK | _ringTick: !story.has('ring') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W583 | {{ head: `The Green Cheese file · ${n} of} | story.js:348 | trophy/secret card (top left), 4 s | FEEDBACK | _found |  |  | keep as feedback | open |
| W584 | {story.count} OF {story.total} FOUND | story.js:387 | panel / HUD text | FEEDBACK | _openFile |  |  | keep as feedback | open |
| W585 | {E.spec.line} (a line for each escapee from a painting) | escapes.js:192 | toast once a game, 6 s | STORY | an escapee appears |  |  | keep as story | open |
| W585.65916 | The orange disc is out. | escape/disc.js:237 (spec.line) | toast once a game, 6 s | STORY | Hartley's orange disc gets out of Movement (G392) |  |  | keep as story | open |
| W585.28560 | A chair is out. | escape/chair.js (spec.line; said by escapes.js release) | toast once a game, 6 s | STORY | one of the yellow rush chairs gets out of van Gogh's The Bedroom (G241) |  |  | keep as story (added 2026-12-07) | open |
| W585.81507 | A rooster is out. | escape/rooster.js (spec.line, said by escapes.js release) | toast once a game, 6 s | STORY | Daubigny's cock gets out of House of Mère Bazot (G222). "Rooster", not the show's "cock": a line read alone, by the least charitable reader |  |  | keep as story (added 2026-12-07) | open |
| W585.30709 | A top hat is out. | escape/tophat.js (spec.line; said by escapes.js release) | toast once a game, 6 s | STORY | the hat off the floor gets out of Mount's Bar-room Scene (G161) |  |  | keep as story (added 2026-12-07) | open |
| W585.81507s | [Evening. The hens are going home. \| Evening. The hens are going home. The cock has not noticed.] | life/81507-house-of-mere-bazot.js:785 | toast, 5 s | STORY | the show's first line while its cock is out in the building (in place of its usual line, which says the cock has not noticed yet) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W585w1 | A ball of wool is out. | escape/wool.js (line, through escapes.js) | toast once a game, 6 s | STORY | Renoir's red ball of wool (14655) gets out |  |  | keep as story (added 2026-12-07) | open |
| W585w2 | The wool is home. | escape/wool.js (back, through escapes.js) | toast, 5 s | FEEDBACK | the toy brings the ball of wool home |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W586 | It got home without you. It will be back. | mice.js:523 | toast once a game, 4 s | STORY | _home: !m.followed |  |  | keep as story | open |
| W587 | Every nest found. | nests.js:548 | toast, 5 s | STORY | _read: got >= this.list.length && k.find('nests') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W588 | [The Director’s desk. You have its key. \| null] | nests.js:625 | toast once, on pulling up (feature hint), 6 s | STORY | near: !this.state.desk |  |  | keep as story | open |
| W589 | A mouse nest. Paper, fluff, and things that glow. | nests.js:662 | toast once a game, 4 s | STORY | update: !v.inTold |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W590 | Something is back in the entrance hall. | probe.js:607 | toast, 5 s | STORY | _due: k.room && !this._near(k) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W591 | Up, and gone. Not a sound. | probe.js:803 | toast, 4 s | STORY | _finale: t > 7.6 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W592 | A hut at the foot of the light. Something on the step. | probe.js:804 | toast, 5 s | STORY | _finale: !story.has('lighthouse') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W593 | Clarice. She watched the museum from out here. | probe.js:836 | toast, 5 s | STORY | _read: story.add('lighthouse') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W594 | They went into the duct. | scavengers.js:725 | toast (jumps the queue), 4 s | STORY | _end |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W595 | The vent over Sub-level 9. | scavengers.js:806 | toast, 3 s | STORY | _inside: this.lookKey !== key |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W596 | A mouse’s stash. | scavengers.js:841 | toast (jumps the queue), 4 s | STORY | _inside: !st.stash && this.stashAt && Math.hypot(p.x - this.stashAt.x… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W597 | Between the bars and gone. | scavengers.js:897 | toast, 4 s | STORY | _lead: Ld.through && Ld.s >= L + 1.5 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W598 | The saucer from the entrance hall came back, still scorched from the bolt, and gave the toy’s lamp its green. It wants the pictures awake. It cannot … | story.js:49 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | done (topsecret helper): now “The saucer gave the lamp its green. Each picture you wake, it copies for the visitors below. It showed twenty.” |
| W599 | The harbour keeper watched the museum at night. Crates going down. Five notes off the water. Then she was gone. | story.js:50 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W600 | A green light fell towards the park. Not a sound. | story.js:51 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W601 | A party on the roof for guests from the stars. “They’re coming back tonight. Keep the fireworks ready.” — D. | story.js:52 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W602 | Three mice took a security robot to pieces and left by a duct. It ends at a vent that does not open, over a store twelve metres down: a flying saucer… | story.js:53 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | done (topsecret helper): shortened, direction cut; now “Three mice took a robot apart and left by a duct. At its end, twelve metres down: a flying saucer, and robots going round it.” |
| W603 | Rings melted into Butler Field, five marks round them, five colours. The call again, under the snow. | story.js:54 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W604 | Pinned beside a hole in the air at the back of the Tuxedo Shop: “I don’t know what to do about these penguins.” — G. | story.js:55 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W605 | Security’s own log of the night it came down. It sang, five notes. The Director hummed them back, and it stopped. | story.js:56 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W606 | TOP SECRET pages the mice carried up from somewhere. {n} of 5 nests. | story.js:57 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | done (topsecret helper): now “TOP SECRET pages, carried up by the pets that got away. {n} of 5 nests.” |
| W607 | The wall turns, picture and all. Behind it, a way down. | story.js:59 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W608 | Twelve metres down and on nobody’s drawings. Jars. A star chart. A keycard. | story.js:60 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | done (topsecret helper): now “Twelve metres down and on nobody’s drawings. The visitors, in jars. A star chart. A keycard.” |
| W609 | Dropped by a racer that glowed. Warm, and it hums when it faces the park. | story.js:61 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W610 | A base under Butler Field. In the hangar, it is waiting. | story.js:62 | Green Cheese file (pause) + toast | STORY |  |  |  | keep as story | in flux |
| W611 | A green light, falling towards the park. Not a sound. | story.js:196 | toast, 6 s | STORY | _skyTick: S.seen && story.add('lights') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W612 | Rings melted into the snow. Five marks round them, five colours. | story.js:232 | toast, 6 s | STORY | _ringTick: !story.has('ring') |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W613 | A note on the floor, under a little saucer. | story.js:275 | toast once a game, 4 s | STORY | _office: !st.note && Math.hypot(p.x - this.noteAt.x, p.z - this.noteA… |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W614 | The Director. Whoever D. was, they meant to send it home. | story.js:433 | toast, 6 s | STORY | act: !st.note |  |  | keep as story | cut (copy review 12-07, F): the line is gone |
| W615 | Ten awake. Something is ready. | twenty.js:30 | toast, 7 s | STORY | the twentieth waking |  |  | keep as story | done (copy review 12-07, B): was “Twenty awake. Somewhere, something has room for exactly twenty.” |
| W616 | The Director’s desk / [You have its key. \| Locked. It needs the Director’s key.] / [open it \| try it] | nests.js:625 | action card (foot of screen), while near | CONTROL | near: !this.state.desk |  |  | keep | open |
| W617 | The Director’s desk / A folder in the drawer. / read it | nests.js:626 | action card (foot of screen), while near | CONTROL | near: D && Math.abs(p.y - D.at.y) &lt; 0.8 && Math.hypot(Math.max(D.top.… |  |  | keep | open |
| W618 | [null \| A note / {NOTES[n.id].by} / read it] | staffnotes.js:121 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |

</details>

### Sub-level 9

33 lines, 4 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W620 | [TAKE \| {KEY}] to take it. Nobody is looking. | main.js:1612 | toast once a game, 6 s | DIRECTION · KEY | play frame: G.ufoNear (the saucer on its pedestal) |  | The USE button already shows the verb, and the card at the foot of the screen names the thing and its verb; a glyph of the key on the object itself (as the scan hologram… (world does it: yes) | cut | done (words pass): cut |
| W621 | A goods lift. Drive in and stop: the doors close by themselves. | secret.js:408 | toast, 6 s | DIRECTION · WAY | update: !this.toldLift && room && room.id === 'X-pass' && this.lift.o… |  | The lift doors stand open and lit; they close when the toy stops inside (the doing is the lesson). (world does it: yes) | cut | done (coordinator, .133): cut |
| W622 | A flying saucer, turning on a pedestal. | secret.js:447 | toast, 8 s | DIRECTION · WAY | update: !this.taken && !this.told && !(this.G.vault && this.G.vault.w… |  | The saucer turning on its pedestal under a spotlight; cut "Go up to it." (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W623 | E to tap the glass. | specimens.js:482 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near |  | The card at the foot says "tap the glass". In flux (alien families). (world does it: yes) | cut | in flux · the channel cuts the direction on screen (shows nothing) |

<details><summary>Feedback, story and control lines (29)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W624 | SOMETHING IS MOVING | secret.js:167,169 | callout (big, mid-screen), 2.2 s | FEEDBACK | find: this.panelArt |  |  | keep as feedback | open |
| W625 | There is a way through, and it goes down. | secret.js:175 | toast, 7 s | FEEDBACK | find: this.panelArt |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W626 | SUB-LEVEL 9 | secret.js:287 | callout (big, mid-screen), 2.2 s | FEEDBACK | _arrive |  |  | keep as feedback | open |
| W627 | IT IS YOURS | secret.js:367 | callout (big, mid-screen), 2.2 s | FEEDBACK | take |  |  | keep as feedback | open |
| W628 | {this.count} OF {this.total} FOUND | secrets.js:62 | panel / HUD text | FEEDBACK | open |  |  | keep as feedback | open |
| W629 | INTRUDER ALERT | vaultguard.js:123 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.state === 'march' && inside && !taken && G.state === 'pl… |  |  | keep as feedback | open |
| W630 | WARNING! WARNING! | vaultguard.js:130 | callout (big, mid-screen), 2.2 s | FEEDBACK | update: this.spotT >= WARN - 0.9 && !this.warned |  |  | keep as feedback | open |
| W631 | Stone on stone. The wall the picture hangs on has turned, picture and all. | secret.js:167 | toast, 7 s | STORY | find: this.panelArt |  |  | keep as story | done (coordinator, .133): cut |
| W632 | Behind it, a passage, and at the end of it a goods lift. | secret.js:167 | toast, 7 s | STORY | find: this.panelArt |  |  | keep as story | done (coordinator, .133): cut |
| W633 | Stone on stone. A piece of the {wall} wall is turning aside. | secret.js:176 | toast, 8 s | STORY | find: this.panelArt |  |  | keep as story | cut (copy review 12-07, C F): the line is gone |
| W634 | Sub-level 9. | secret.js:283 | toast, 3 s | STORY | _arrive: this.arrived |  |  | keep as story | open |
| W635 | Twelve metres down, and on nobody’s drawings. | secret.js:290 | toast, 9 s | STORY | _arrive |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W636 | One your size is in your garage now. | secret.js:378 | toast, 10 s | STORY | take |  |  | keep as story | done (copy review 12-07, H F): was “It lifts off the pedestal, turns once, and hangs there. There is one your size on the title screen now, with…” |
| W637 | What do they want?? | specimens.js:41 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W638 | A wave. Every time, a wave. | specimens.js:41 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W639 | DO NOT TAP THE GLASS. | specimens.js:42 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W640 | It liked being tapped. | specimens.js:42 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W641 | It drew a mouse. Who told it about the mice? | specimens.js:42 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W642 | It watches the door. All night. | specimens.js:43 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W643 | Packing chips. A perfect spiral. Again. | specimens.js:43 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W644 | Hums when the lift comes down. | specimens.js:44 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W645 | A portrait. Of you, apparently. | specimens.js:44 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W646 | Asleep since we found it. Let it sleep. | specimens.js:45 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W647 | It made the tarp into a swan. Why a swan. | specimens.js:45 | jar clipboard card / toast | STORY |  |  |  | keep as story | open |
| W648 | It liked being tapped. | specimens.js:554 | toast (jumps the queue), 3 s | STORY | _tap: first && s.sp.id === 'bell' |  |  | keep as story | open |
| W649 | Five works, made for you. | specimens.js:619 | toast, 5 s | STORY | _playing: this.seen.size >= SPECIES.length && k.find('specimens') |  |  | keep as story | open |
| W650 | Watch. | specimens.js:480 | toast once, on pulling up (feature hint), 6 s | CONTROL | near: this.play && this.play.s === best |  |  | keep | in flux |
| W651 | {best.sp.title} / It is busy. / watch | specimens.js:480 | action card (foot of screen), while near | CONTROL | near: this.play && this.play.s === best |  |  | keep | in flux |
| W652 | {best.sp.title} / {note} / tap the glass | specimens.js:482 | action card (foot of screen), while near | CONTROL | near |  | The action card is the model: name, line, key and verb, only while near. | keep | open |

</details>

### The base run

*Lockdown branch (2026-12-05):* the blaster is gone and the run’s direction lines are cut (rows marked done below). New
lines, all FEEDBACK and a word or two, through `k.say` (one at a time, at once, at most one a second): "Pile-up!",
"Shut out!", "Shorted out!", "Buried!", "Flattened!" (a robot knocked out by the world) and "Shaken off!". The
callouts SECURITY ROBOTS (the reveal, once a game, in place of LOCKDOWN) and THROWN OUT (the SL9 bin).
*2026-12-09:* the knock-out lines ("Pile-up!" to "Knocked out!") are cut (the owner, 2026-12-09: alerts purged): the robot
is seen going down. "Shaken off!" stays.

*The redesign, "Simplify, keep the bones" (2026-12-07):* knock-out lines come only from something the player did:
"Buried!" (crates the toy smashed), "Shorted out!" (a breaker it threw), "Flattened!" (the loader it woke). "Pile-up!"
and "Shut out!" no longer happen (robots do not knock each other out, and a shutter coming down on its own stops a robot
without knocking it out). Every robot that chases comes with its own cut and callout, SECURITY ROBOTS (two) or SECURITY
ROBOT (one); LOCKDOWN is no longer said (the sirens and beacons say it). THE LOADER is cut (the cut shows it). THROUGH is
SMASHED OPEN. "The service way is open." is "The door is open." (nobody says "service way" anywhere else).

43 lines, 12 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W653 | Alarms. Drive! | baserun.js:401 | toast, 3 s | DIRECTION · DANGER | _alarmOn | W665 | Alarm siren, red lights, LOCKDOWN callout: "Drive!" adds nothing. (world does it: yes) | cut | done, lockdown branch: cut; LOCKDOWN alone (the first time, the reveal cut and SECURITY ROBOTS) |
| W654 | Stun it three times. | baserun.js:595 | toast, 4 s | DIRECTION · RULES | _wake |  | Blaster removed: the loader must be beaten by the world (in flux). (world does it: no) | cut | done, lockdown branch: gone with the blaster; the loader is dodged into its shutter |
| W655 | The shutter is down. Go! | baserun.js:614 | toast, 3 s | DIRECTION · WAY | _landed |  | The shutter crashing down is the go; cut "Go!". (world does it: yes) | shorten | done, lockdown branch: cut; THROUGH and the shutter crashing are the go |
| W656 | Shutter coming down! | baserun.js:625 | toast, 2.5 s | DIRECTION · DANGER | _tickShutters: s.state === 'up' && past && !beyond && this.alarm |  | The shutter’s klaxon and its stripes moving. (world does it: part) | cut | done, lockdown branch: cut; the shutter’s lamp flashes and a two-tone sounds |
| W657 | No power. Three breakers in the generator hall. | baserun.js:640 | toast once a game, 4 s | DIRECTION · WAY | _tickBreakers: s2 && Math.hypot(k.pos.x - (s2.o.x0 + s2.o.x1) / 2, k.… |  | The breakers glow red down the hall; the guide mouse runs to the first. (world does it: part) | replace with guide | done, lockdown branch: cut; the breakers’ lamps glow red down the hall (guide mouse: not done) |
| W658 | Faster! Or blast it. | baserun.js:669 | toast once a game, 2.5 s | DIRECTION · DANGER | _tickBreakables: !b.touch |  | Blaster removed; the robot’s light is the threat. (world does it: part) | cut | done, lockdown branch: cut; a thud says it did not break |
| W659 | A crystal blaster. E to take it. | baserun.js:709 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: k.close(B, 1.8, 1.4) |  | Blaster removed. (world does it: no) | cut | done, lockdown branch: gone with the blaster |
| W660 | Shut tight. Something in the lab? | baserun.js:711 | toast once a game, 3.5 s | DIRECTION · WAY | near: s1 && !s1.o.gate.off && k.close({ x: s1.o.x0, y: s1.ry, z: (s1.… |  | Blaster removed; the lab door glows. (world does it: no) | cut | done, lockdown branch: cut |
| W661 | {key} to fire. It stuns robots. | baserun.js:720 | toast, 4 s | DIRECTION · CTRL | _take |  | Blaster removed. (world does it: no) | cut | done, lockdown branch: gone with the blaster |
| W662 | A keycard on a stand. TAKE it. | finale.js:259 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.cardAt && !this.save.card && k.close(this.cardAt, 1.6, 1.3) |  | A keycard on a lit stand; the card at the foot says TAKE. (world does it: yes) | cut | done (topsecret helper): hint cut |
| W663 | Swipe the card. OPEN. | finale.js:261 | toast once, on pulling up (feature hint), 6 s | DIRECTION · KEY | near: this.save.card |  | The reader blinks red; the card at the foot says OPEN. (world does it: yes) | cut | done (topsecret helper): hint cut |
| W664 | A blast door, and a card reader. It wants a card. | finale.js:262 | toast once a game, 5 s | DIRECTION · WAY | near: this.readerAt && !this.save.door && k.close(this.readerAt, 2.0,… |  | The reader blinks red; the keycard on SL9 is under a spotlight. (world does it: part) | cut | done (topsecret helper): cut |

<details><summary>Feedback, story and control lines (31)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W665 | LOCKDOWN | baserun.js:401 | callout (big, mid-screen), 2.2 s | FEEDBACK | _alarmOn | W619 W653 |  | keep as feedback | done, lockdown branch: kept; nothing else is called out within 1.5 s of it (THE LOADER waits) |
| W666 | The alarm stops. | baserun.js:409 | toast, 3 s | FEEDBACK | _alarmOff: was |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W667 | Caught. Back to the checkpoint. | baserun.js:535 | toast, 3 s | FEEDBACK · DANGER | _caught | W287 W511 | Being replaced by the SL9 bin (THROWN OUT). | shorten | done, lockdown branch: cut; caught = the robot’s grip and bolt in the world, then the SL9 bin and THROWN OUT |
| W668 | THE LOADER | baserun.js:595 | callout (big, mid-screen), 2.2 s | FEEDBACK | _wake |  |  | cut | done, redesign (2026-12-07): cut; the loader's wake is a cut that shows it |
| W669 | THROUGH → SMASHED OPEN | baserun.js _landed | callout (big, mid-screen), 2.2 s | FEEDBACK | _landed |  |  | replace (plain words) | done, redesign (2026-12-07): SMASHED OPEN |
| W670 | POWER ON | baserun.js:649 | callout (big, mid-screen), 2.2 s | FEEDBACK | _throw: n >= 3 && !this.st.power |  |  | keep as feedback | open |
| W671 | ALIEN BLASTER | baserun.js:718 | callout (big, mid-screen), 2.2 s | FEEDBACK | _take |  |  | keep as feedback | done, lockdown branch: gone with the blaster |
| W672 | ACCESS GRANTED | finale.js:238 | callout (big, mid-screen), 2.2 s | FEEDBACK | _openBlast |  |  | keep as feedback | open |
| W673 | KEYCARD | finale.js:247 | callout (big, mid-screen), 2.2 s | FEEDBACK | _takeCard |  |  | keep as feedback | open |
| W674 | PROJECT GREEN CHEESE, it says. | finale.js:250 | toast, 7 s | FEEDBACK | _takeCard |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W675 | Five pads, dark. Nothing answers yet. | finale.js:266 | toast, 5 s | FEEDBACK | act: typeof c.onUse === 'function' |  |  | keep as feedback | in flux |
| W676 | PROJECT GREEN CHEESE | finale.js:804 | callout (big, mid-screen), 2.2 s | FEEDBACK | _arrive: first time in B-check | W143 |  | keep as feedback | in flux |
| W677 | THE HANGAR | finale.js:814 | callout (big, mid-screen), 2.2 s | FEEDBACK | _arrive: first time in B-hangar |  |  | keep as feedback | in flux |
| W678 | [One. \| Two.] | baserun.js:603,650 | toast, 1.5 s | STORY | _hitGiant: g.hits &lt; 3 |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W679 | Timber! | baserun.js:605 | toast, 2 s | STORY | _hitGiant |  |  | keep as story | open |
| W680 | The service way is open. → The door is open. | baserun.js _throw | toast, 3 s | FEEDBACK | _throw: n >= 3 && !this.st.power |  |  | replace (plain words) | done, redesign (2026-12-07): The door is open. |
| W681 | A tunnel runs east. | finale.js:241 | toast, 6 s | STORY | _openBlast |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W682 | Five keys. A mouse on top. | finale.js:266 | toast once, on pulling up (feature hint), 6 s | STORY | near: c && c.near(v) |  | Said again by the room line and the mouse in the chair (C3). | cut | done (topsecret helper): hint cut |
| W683 | Under the railway and Columbus Drive. | finale.js:387 | toast, 6 s | STORY | _tunnelTick: inside && !this.told('tunnel') | W511 |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W684 | Oh. Only a mouse. A glowing one, in the big chair. | finale.js:793 | toast, 5 s | STORY | _baseTick: this.chairTurn >= 1 | W287 |  | cut (the owner, 2026-12-09) | done |
| W685 | A base, under Butler Field. The guard on duty has not moved in years. | finale.js:804 | toast, 6 s | STORY | _arrive: first time in B-check | W287 |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W686 | Crystals in jars, glowing. One jar is empty, and something small chewed its way out. | finale.js:805 | toast, 6 s | STORY | _arrive: first time in B-labB |  | Contradicts the new story (the mice are the visitors’ pets, not made by crystals): being rewritten. | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W687 | A laboratory. Somebody left in a hurry. | finale.js:806 | toast, 6 s | STORY | _arrive: first time in B-labA |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W688 | Robots on their chargers. Most of them are asleep. | finale.js:807 | toast, 6 s | STORY | _arrive: first time in B-bay |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W689 | The mess. There is cheese. It is green. | finale.js:808 | toast, 6 s | STORY | _arrive: first time in B-mess |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W690 | Whatever this runs on, it is still running. | finale.js:809 | toast, 6 s | STORY | _arrive: first time in B-power |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W691 | The Director had another office. | finale.js:810 | toast, 6 s | STORY | _arrive: first time in B-office |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W692 | A table with the whole park on it, and a square in the ballfield marked SILO. | finale.js:811 | toast, 6 s | STORY | _arrive: first time in B-sit |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W693 | A console with five keys, and a mouse on it. | finale.js:812 | toast, 6 s | STORY | _arrive: first time in B-ctrl |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W694 | [Copies of the pictures you woke, on easels. RECOVERED, say the crates. \| Twenty easels. {n} hold copies of pictures you woke. \| Twenty easels, all empty. RECOVERED, say the crates.] | finale.js:911 | toast, 6 s | STORY | _arrive: first time in B-archive |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W695 | It is real, and it is full size. | finale.js:814 | toast, 6 s | STORY | _arrive: first time in B-hangar |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |

</details>

### Control room and launch

31 lines, 8 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W696 | CRAFT: AWAKE / USE TO CALL IT | finalelaunch.js:207 | in-world screen (control room) | DIRECTION · KEY | _hook: fin.save.state === 'played' |  | In-world screen. The console pads glow; the mouse sits by the first pad (it does now). (world does it: part) | cut | in flux |
| W697 | Down to the hangar floor, into the beam. | finalelaunch.js:250 | toast, 5 s | DIRECTION · WAY | use: this.run === 'cue' |  | The beam is the brightest thing in the hangar; the guide mouse runs down the stairs to it. (world does it: part) | replace with guide | cut (copy review 12-07, C): the line is gone |
| W698 | Wake them with the green lamp: hold E at a painting. | finalelaunch.js:276 | toast, 5 s | DIRECTION · KEY | _room: !this.toldLiving |  | The green motes on sleeping works, and the hold-ring on the frame. (world does it: part) | cut | cut (copy review 12-07, C): the line is gone |
| W699 | Your turn · {P.n} notes | finalelaunch.js:283 | tones panel line | DIRECTION · RULES | _call |  | Rhythm game: the notes coming down the lanes ARE "your turn". (world does it: no) | cut | gone (2026-12-09: no tone panel; the game is in the world) |
| W700 | YOUR TURN / {P.n} NOTES | finalelaunch.js:283 | in-world screen (control room) | DIRECTION · RULES | _call |  | Rhythm game: the notes coming down the lanes ARE "your turn". (world does it: no) | cut | in flux |
| W701 | YOUR TURN | finalelaunch.js:454 | callout (big, mid-screen), 2.2 s | DIRECTION · WAY | _cue | W722 | The beam brightening for you; the mouse waves. (world does it: part) | cut | in flux |
| W702 | It wants you too. | finalelaunch.js:612 | toast, 7 s | DIRECTION · WAY | _cue |  | As 213. (world does it: part) | cut (the owner, 2026-12-09: alerts purged) | done |
| W703 | [CRAFT: AWAKE / USE TO CALL IT \| CRAFT: ASLEEP / AWAITING TONES _] | finalelaunch.js:1245 | in-world screen (control room) | DIRECTION · KEY | reset |  | As 207. (world does it: part) | cut | in flux |

<details><summary>Feedback, story and control lines (23)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W704 | CRAFT: AWAY / LUNAR BASE | finalelaunch.js:208,658 | in-world screen (control room) | FEEDBACK | _hook: past(fin.save.state, 'launched') |  |  | keep as feedback | open |
| W705 | The craft is still loaded. Off it goes again. | finalelaunch.js:222 | toast, 5 s | FEEDBACK | use: s && s.stage === 'home' && !voyageFinished() && !G.voyage |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W706 | Five pads, dark. Nothing answers. | finalelaunch.js:225 | toast, 5 s | FEEDBACK | use: !this.consoleApi |  |  | keep as feedback | open |
| W707 | AWAKE ONLY | finalelaunch.js:272 | in-world screen (control room) | FEEDBACK | _room |  |  | keep as feedback | done (copy review 12-07, A): was “PICTURES {n} / {c.want} / LIVING WORKS ONLY” |
| W708 | The craft wants {WORDS[more] \|\| more} more pictures. | finalelaunch.js:275 | toast, 5 s | FEEDBACK · WAY | _room |  | The console’s PICTURES n / 20 already says it. | cut (the owner, 2026-12-09: alerts purged) | done |
| W709 | [Again, from where you were. \| Listen.] | finalelaunch.js:251 | tones panel line | FEEDBACK | openTones |  |  | keep as feedback | gone (2026-12-09: no tone panel; the game is in the world) |
| W710 | CRAFT: LISTENING / PHRASE {this.phrase}1 OF 3 | finalelaunch.js:252 | in-world screen (control room) | FEEDBACK | openTones |  |  | keep as feedback | open |
| W711 | Phrase {this.phrase}1 of 3 · listen | finalelaunch.js:277 | tones panel line | FEEDBACK | _call |  |  | keep as feedback | gone (2026-12-09: no tone panel; the game is in the world) |
| W712 | CRAFT: CALLING / PHRASE {this.phrase}1 OF 3 | finalelaunch.js:278 | in-world screen (control room) | FEEDBACK | _call |  |  | keep as feedback | open |
| W713 | Not quite. Again. | finalelaunch.js:293 | tones panel line | FEEDBACK | press: i !== want |  |  | keep as feedback | gone (2026-12-09: no tone panel; the game is in the world) |
| W714 | NOT QUITE / AGAIN | finalelaunch.js:294 | in-world screen (control room) | FEEDBACK | press: i !== want |  |  | keep as feedback | open |
| W715 | [It knows you. \| Yes.] | finalelaunch.js:309 | tones panel line | FEEDBACK | _answer |  |  | keep as feedback | gone (2026-12-09: no tone panel; the game is in the world) |
| W716 | [CRAFT: AWAKE / HELLO \| ANSWERED / PHRASE {this.phrase}2 OF 3] | finalelaunch.js:310 | in-world screen (control room) | FEEDBACK | _answer |  |  | keep as feedback | open |
| W717 | CRAFT: AWAKE / LOADING | finalelaunch.js:410 | in-world screen (control room) | FEEDBACK | startBeam |  |  | keep as feedback | open |
| W718 | It wakes. | finalelaunch.js:417 | toast, 5 s | FEEDBACK | startBeam |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W719 | PASSENGER / HANGAR FLOOR | finalelaunch.js:452 | in-world screen (control room) | FEEDBACK | _cue |  |  | keep as feedback | open |
| W720 | CRAFT: ASLEEP / AWAITING TONES _ | finalelaunch.js:1263 | in-world screen (control room) | FEEDBACK | fresh: this._artBack(0) |  |  | keep as feedback | open |
| W721 | The pads are dark. The craft is resting. | finalelaunch.js:223 | toast, 5 s | STORY | use: past(st, 'launched') |  |  | keep as story | open |
| W722 | [Five pads. You know this tune: the mice, the snow. \| Five pads. The craft has something to say.] | finalelaunch.js:255 | toast once a game, 5 s | STORY | openTones | W701 |  | shorten | in flux |
| W723 | Books from the reading room. | finalelaunch.js:440 | toast, 5 s | STORY | _cargoIn: books.length |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W724 | [And the lost thing you handed in. \| And the lost property you handed in.] | finalelaunch.js:441 | toast, 5 s | STORY | _cargoIn: items.length |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W725 | null | finalelaunch.js:479 | tones panel line | STORY | _take |  |  | keep as story | gone (2026-12-09: no tone panel; the game is in the world) |
| W726 | SKIP&lt;kbd data-key="Space" data-pad="X">[X \| Space]&lt;/kbd> | finalelaunch.js:902 | panel / HUD text | CONTROL · CTRL | _ui |  | SKIP button with its key: keep. | keep | in flux |
| W1087 | LEAVE · 1 2 3 4 5 (the keys' captions) | finalelaunch.js (_ui, the tone panel) | tone panel button and key caps | CONTROL | openTones |  | The pads in the world; Esc, a pad's B, or the pause button steps away | cut | gone (2026-12-09: no tone panel; the game is in the world) |

</details>

### Space, the Moon and the endings

42 lines, 6 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W727 | The Moon is yours. Fly home whenever you like. | voyage.js:335 | voyage caption (upper middle), 4–6 s | DIRECTION · KEY | _act: a === 'explore' |  | The FLY HOME button is on screen. (world does it: yes) | cut (the owner, 2026-12-09: alerts purged) | done |
| W728 | [Fly round the cabin. The craft flies itself. \| Drive round the cabin. The craft flies itself.] | voyage.js:371 | voyage key line (bottom), while set | DIRECTION · CTRL | _space |  | The autopilot chip says it; the cabin is the invitation. (world does it: yes) | cut | done: cut |
| W729 | [W S fly · A D turn · ↑ ↓ climb · the mice carry the art · into the dome when you are ready \| W A S D drive · Space jump (hold it: higher) · R back t… | voyage.js:509 | voyage key line (bottom), while set | DIRECTION · CTRL | _outOnTheMoon |  | A key list over the Moon. The mice carrying art and the lit dome door do it; keys go to Controls. (world does it: part) | cut | done: cut; a follower runs ahead to the dome porch and waits, waving, then leads in through the door (voyage.js _leadTick) |
| W730 | [null \| W S forward and back · A D turn · ↑ ↓ climb · C view · T auto pilot] | voyage.js:808 | voyage key line (bottom), while set | DIRECTION · CTRL | _wheel: on |  | Manual-control key list: show only in manual mode, as glyphs at the screen edge, or on Controls. (world does it: part) | shorten | kept: only while you hold the helm, which you chose (a panel opened on purpose) |
| W731 | [One-sixth gravity. Fly out: the mice will carry the art in. \| One-sixth gravity. Drive out: the mice will carry the art in.] | voyage.js:881 | voyage caption (upper middle), 4–6 s | DIRECTION · WAY | _frameMoon: this.ph > 3.4 |  | The ramp lowering and the mice streaming out lead you. (world does it: part) | shorten | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W732 | The mice built you a track. Through the arch to start. | voyage.js:926 | voyage caption (upper middle), 4–6 s | DIRECTION · GOAL | _trackTick: !this._trackSeen && toStart &lt; 26 |  | The arch is lit and the mice cheer at it. (world does it: part) | shorten | cut .137 (owner: no telling; the autopilot says TO THE MOON) |

<details><summary>Feedback, story and control lines (36)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W733 | The Moon · Lunar Base | voyage.js:335,489 | voyage stage line (top left), while set | FEEDBACK | _act: a === 'explore' |  |  | keep as feedback | open |
| W734 | [Back aboard. The art is safe on the walls. \| The Moon, ahead. The art is aboard.] | voyage.js:370 | voyage caption (upper middle), 4–6 s | FEEDBACK | _space |  |  | keep as feedback | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W735 | The Museum is Open, and the Moon is yours. | voyage.js:490 | voyage caption (upper middle), 4–6 s | FEEDBACK | _toMoon: stage === 'opened' |  |  | keep as feedback | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W736 | Back on the Moon. The mice have the art on their carts. | voyage.js:492 | voyage caption (upper middle), 4–6 s | FEEDBACK | _toMoon: stage === 'opened' |  |  | keep as feedback | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W737 | Back on Butler Field. Below you, the silo closes. | voyage.js:671 | toast, 6 s | FEEDBACK | end: G.features && G.features.kit && G.features.kit.say |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W738 | The ramp is going down. | voyage.js:876 | voyage caption (upper middle), 4–6 s | FEEDBACK | _frameMoon: this.ph >= T |  |  | keep as feedback | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W739 | THE MOUSE TRACK | voyage.js:926 | voyage big call, 3.5 s | FEEDBACK | _trackTick: !this._trackSeen && toStart &lt; 26 |  |  | keep as feedback | open |
| W740 | LAP {fmt(e.lap)} | voyage.js:930 | voyage big call, 3.5 s | FEEDBACK | _trackTick: e.kind === 'lap' |  |  | keep as feedback | open |
| W741 | Best lap. | voyage.js:930 | voyage caption (upper middle), 4–6 s | FEEDBACK | _trackTick: e.best |  |  | keep as feedback | open |
| W742 | THE MOUSE HANGAR | voyage.js:999 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's hangar |  |  | keep as feedback | open |
| W743 | THE CONTROL ROOM | voyage.js:1000 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's control |  |  | keep as feedback | open |
| W744 | FOR YOU | voyage.js:1001 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's monument |  |  | keep as feedback | open |
| W745 | THE SCULPTURE HALL | voyage.js:1002 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's hall |  |  | keep as feedback | open |
| W746 | THE MOON GARDEN | voyage.js:1003 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's garden |  |  | keep as feedback | open |
| W747 | THE LANDING PAD | voyage.js:1004 | voyage big call, 3.5 s | FEEDBACK | _arrive: first time in the base's pad |  |  | keep as feedback | open |
| W748 | The mice have noticed the lights. | voyage.js:1105 | voyage caption (upper middle), 4–6 s | FEEDBACK | _ending: t > 1.2 && !this._filed |  |  | keep as feedback | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W749 | Over the Earth · night side | voyage.js:368 | voyage stage line (top left), while set | STORY | _space |  |  | keep as story | open |
| W750 | Lunar Base, ahead. | voyage.js:448 | voyage caption (upper middle), 4–6 s | STORY | _autoMoon |  |  | keep as story | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W751 | Landing · Lunar Base | voyage.js:449 | voyage stage line (top left), while set | STORY | _autoMoon |  |  | keep as story | open |
| W752 | Lunar Base | voyage.js:480,492 | voyage stage line (top left), while set | STORY | _toMoon: stage === 'landing' |  |  | keep as story | open |
| W753 | The Moon. Lunar Base, and its museum, waiting. | voyage.js:481 | voyage caption (upper middle), 4–6 s | STORY | _toMoon: stage === 'landing' |  |  | keep as story | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W754 | Welcome to the Lunar Museum of Art. | voyage.js:519 | voyage caption (upper middle), 4–6 s | STORY | _deliver |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W755 | THE MUSEUM IS OPEN | voyage.js:566 | voyage big call, 3.5 s | STORY | _open |  |  | keep as story | open |
| W756 | [ \| Home, then.] | voyage.js:636 | voyage caption (upper middle), 4–6 s | STORY | _home |  |  | keep as story | open |
| W757 | [Nearing the Moon \| [Over the Earth · night side \| Between the Earth and the Moon]] | voyage.js:714 | voyage stage line (top left), while set | STORY | _frameSpace: this.phase === 'space' |  |  | keep as story | open |
| W758 | One-sixth gravity: a hop here lasts as long as six at home. | voyage.js:894 | voyage caption (upper middle), 4–6 s | STORY | _frameMoon: v.landed.air > 3 && !this._bigAir |  |  | keep as story | cut .137 (owner: no telling; the autopilot says TO THE MOON) |
| W759 | GO | voyage.js:928 | voyage big call, 3.5 s | STORY | _trackTick: e.kind === 'start' |  |  | keep as story | open |
| W760 | The Moon · {Z.name} | voyage.js:992 | voyage stage line (top left), while set | STORY | _baseTick: Z && Z.id !== this._zone |  |  | keep as story | open |
| W761 | [The Moon · Lunar Base \| Lunar Base] | voyage.js:994 | voyage stage line (top left), while set | STORY | _baseTick: !Z && this._zone |  |  | keep as story | open |
| W762 | A way down, under the cheese. The mice made it. | voyage.js:1502 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's mouth |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W763 | Mouse-sized saucers, home in their bays. | voyage.js:1503 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's hangar |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W764 | Every errand on the board. THE VISITOR: OUR FRIEND, it says. | voyage.js:1000 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's control |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W765 | Every toy you drove tonight, carved in cheese. | voyage.js:1505 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's monument |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W766 | Their own art: the lions, copies of famous pictures, a mouse with a saucer. | voyage.js:1506 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's hall |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W767 | [Moonfish, in a pond of light. You caught one on Monroe Harbor. \| Glowing plants, and moonfish in a pond of light.] | voyage.js:1507 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's garden |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W768 | Errands in, errands out, all day long. | voyage.js:1004 | voyage caption (upper middle), 4–6 s | STORY | _arrive: first time in the base's pad |  |  | cut (the owner, 2026-12-09: "These type of alerts need to be purged") | done |
| W792 | The whole world. | voyage.js (_portBegin) | toast through src/words.js, about 3 s, once a voyage | STORY | the first look through the saucer's porthole, as the view opens (2.4 s in) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W793 | The porthole · E look [on glass: LOOK, then BACK on the look button] | voyage.js (_label, _portBtn) | voyage label (top left), while the toy is near the door's port | CONTROL | _near: 'port' |  | The key and the verb on the label, as at the star map: keep. | keep (added 2026-12-08) | open |
| W795 | Thank you, friend. | moonvisit.js (SAY.thanks: talk) | toast through src/words.js, about 2.6 s | STORY | the first time you talk to one of the visitors in the Lunar Museum of Art (E, or the label tapped); and, once every gift is being painted, again |  | Telepathic: said in your head. | keep as story (added 2026-12-08) | open |
| W796 | A gift for you. | moonvisit.js (SAY.gift: talk) | toast, about 3 s | STORY | talking to one, while a gift is still to be painted (the apartment, the bedroom): it turns to an easel and paints |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W797 | Your home. | moonvisit.js (SAY.apartment: giftTick) | toast, about 3.5 s | STORY | the first gift (your apartment at night) reaches its wall by the door |  |  | cut (the owner, 2026-12-09) | done |
| W798 | Your room. | moonvisit.js (SAY.bedroom: giftTick) | toast, about 3.5 s | STORY | the second gift (your bedroom that night) reaches its wall |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W799 | For your car. | moonvisit.js (SAY.car: talk) | toast, about 3 s | STORY | talking to one for the third gift, driving the car |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W800 | For your drone. | moonvisit.js (SAY.drone: talk) | toast, about 3 s | STORY | the same, flying the drone |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W801 | Love and friendship. | moonvisit.js (SAY.loveCar: giftTick) | toast, about 3.5 s | STORY | the third gift (hearts and stars round your toy) reaches its wall |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W802 | And for you. | moonvisit.js (SAY.forYou: talk) | toast, about 3 s | STORY | talking to one for the last gift: the two paint it together |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W803 | A galaxy of art lovers. | moonvisit.js (SAY.you: giftTick) | toast, about 3.5 s | STORY | the last gift (you and the two of them hand in hand under a galaxy) reaches its wall |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W804 | We love art. And you. | moonvisit.js (SAY.after: talk) | toast, about 3 s | STORY | talking to one once every gift is given |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W805 | The elder · E talk / The young one · E talk [on glass: talk; the label tapped talks] | moonvisit.js (prompt) | voyage label (top left), while the toy is within about 3 m of one in the Moon museum and nothing else is on | CONTROL | canTalk |  | The name and the key and the verb, as at the star map and the porthole: keep. The picture's own placard and LOOK button step aside while it shows (body.vtalk). | keep (added 2026-12-08) | open |
| W806 | Your Apartment · The elder, on the Moon | moonvisit.js (GIFT, label) | label plate on the wall under the gift, once given | STORY | always, once given |  |  | keep (added 2026-12-08) | open |
| W807 | Your Bedroom · The young one, on the Moon | moonvisit.js (GIFT, label) | label plate on the wall under the gift | STORY | always, once given |  |  | keep (added 2026-12-08) | open |
| W808 | Love and Friendship, for Your Car [for Your Drone] · The elder, on the Moon | moonvisit.js (GIFT, label) | label plate on the wall under the gift | STORY | always, once given |  |  | keep (added 2026-12-08) | open |
| W809 | A Galaxy of Art Lovers, for You · The two of them, on the Moon | moonvisit.js (GIFT, label) | label plate on the wall under the gift | STORY | always, once given |  |  | keep (added 2026-12-08) | open |

</details>

### Menus and panels (UI)

17 lines, 0 of them directions.

**Directions**

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|

<details><summary>Feedback, story and control lines (17)</summary>

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W769 | {G.museum.seenCount} of {G.museum.arts.length} works seen | main.js:854 | panel / HUD text | FEEDBACK | openNotebook |  |  | keep as feedback | open |
| W770 | [{G.twenty.glyph(n)}No. {n} \| ] | main.js:1202 | panel / HUD text | FEEDBACK | numberLabel |  |  | keep as feedback | open |
| W771 | [ALT {(v.pos.y - (v.floor \|\| 0.07) +} M \| [{G.airMsg.text} \| [LIGHTS ON \| LIGHTS OFF]]] | main.js:1357 | panel / HUD text | FEEDBACK | hud: frame % 6 === 0 |  |  | keep as feedback | open |
| W772 | {d.toLocaleTimeString(undefined, { hour: }&lt;br>{d.toLocaleDateString(undefined, { month:} | main.js:1370 | panel / HUD text | FEEDBACK | hud: G.view === 'fpv' |  |  | keep as feedback | open |
| W773 | [Continue \| Start] | main.js:644 | panel / HUD text | STORY | titleButtons |  |  | keep as story | open |
| W774 | [Art viewed: {score.looked.toLocaleString()} \| {m.arts.length.toLocaleString()} works on view tonight] | main.js:646 | panel / HUD text | STORY | titleButtons |  |  | keep as story | open |
| W775 | {b(p)} patron[ has \| s have] enjoyed {b(w)} art piece[ \| s] &lt;span class="alltime">(all time)&lt;/span> | main.js:672 | panel / HUD text | STORY | admired: ask && ask.then |  |  | keep as story | open |
| W776 | [looked at once \| looked at {n} times] | main.js:870 | panel / HUD text | STORY | openNotebook |  |  | keep as story | open |
| W777 | See it at artic.edu ↗ | main.js:1237 | panel / HUD text | STORY | endStudy |  |  | keep as story | open |
| W778 | [[UFO \| DRONE] \| CAR] {String(kmh).padStart(2, ' ')} KM/H | main.js:1356 | panel / HUD text | STORY | hud: frame % 6 === 0 |  |  | keep as story | open |
| W779 | The building would not open: {err.message} | main.js:2068,2069 | panel / HUD text | STORY |  |  |  | keep as story | open |
| W780 | From the Art Institute of Chicago's collection, as of {month year}. Images are public domain; data is CC0. A fan project, not affiliated with the museum. The … | main.js:457 | panel / HUD text | CONTROL | boot |  |  | keep | open |
| W781 | [[fly \| [hold to go \| drive]] \| [climb · turn \| throttle]] | main.js:501 | panel / HUD text | CONTROL | setVehicle |  |  | keep | open |
| W782 | [fly \| steer] | main.js:502 | panel / HUD text | CONTROL | setVehicle |  |  | keep | open |
| W783 | Pull up to a work and look closer. It will be kept here. | main.js:863 | panel / HUD text | CONTROL · KEY | openNotebook: !G.seen.length && !learnt.length |  | The notebook’s empty state: keep, it is in a menu. | keep | done (words pass): kept, inside a panel the player opened |
| W784 | [TOUCH \| {KEY}] | main.js:1215 | panel / HUD text | CONTROL | setLabel: yes |  |  | keep | open |
| W785 | touch {sec.clue.part} | main.js:1215 | panel / HUD text | CONTROL | setLabel: yes |  |  | keep | open |
| W786 | [THROUGH THE SHELF \| OVER THE SHELF] | shelves.js (_trick) | callout (minor: dropped if a line is up), 2.2 s, once an air | FEEDBACK | the toy goes through a shelf unit's bay, or over it, in the air (src/shelves.js) |  |  | keep as feedback (added 2026-12-06) | open |
| W787 | [THROUGH {n} SHELVES \| OVER AND THROUGH {n} SHELVES \| THROUGH THE SHELF \| OVER THE SHELF] + the AIR line | shelves.js (_tricks) | stunt line at the foot, 3.5 s | FEEDBACK | on landing, after one or more shelves in that air |  |  | keep as feedback (added 2026-12-06) | open |
| W788 | Three ducks are out. | escape/ducks.js (line, said by escapes.js release) | toast once a game, 6 s | STORY | Hobbema's three ducks get out of The Watermill with the Great Red Roof (G213) |  |  | keep as story (added 2026-12-07) | open |
| W789 | The ducks are home. | escape/ducks.js (back, said by escapes.js _arrive) | toast, 5 s | FEEDBACK | the toy has herded them home |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W790 | A wheatstack is out. | escape/wheatstack.js (line; said by escapes.js) | toast once a game, 6 s | STORY | Monet's littlest stack of wheat gets out (W585's line for it) |  |  | keep as story (added 2026-12-07) | open |
| W791 | The wheatstack is home. | escape/wheatstack.js (back; said by escapes.js) | toast, 5 s | FEEDBACK | the toy brings it home (W557's line for it) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W794 | CART CRASH! | carts.js (_shelf) | callout (minor: dropped if a line is up), once in 3 s | FEEDBACK | a roll cage, trolley or dolly the toy pushed in the last 4 s runs into the shelving at over 2.2 m/s (src/carts.js) |  |  | keep as feedback (added 2026-12-08) | open |

| W811 | Reading | index.html (#nbTabs), main.js openNotebook | notebook tab | CONTROL | the notebook open, once the reading list has a book (src/taste.js) |  |  | keep (added 2026-12-07) | open |
| W812 | [1 book for you \| {n} books for you] | main.js (openNotebook: reading) | notebook heading | FEEDBACK | the Reading page open |  |  | keep as feedback (added 2026-12-07) | open |
| W813 | [You woke \| You scanned \| You lingered at \| You looked at] [{Surname}’s ]{title}[ and {n} more] | taste.js (rank: why), shown by reading.js readingPage and the reading room's card (W314) | notebook Reading page, under each book; the card's top line for a book from the list | FEEDBACK | the Reading page open; the card on a book from the list |  |  | keep as feedback: why the book is there, never a direction (added 2026-12-07) | open |
| W814 | {b.t} / {b.a}, {b.y} / Open Library ↗ | reading.js (readingPage) | notebook Reading page, each book a link out | CONTROL | the Reading page open |  |  | keep (added 2026-12-07) | open |
</details>

### The inventory (2026-12-09)

The owner, 2026-12-09: "where do I see my inventory slots for my car, and the number of credits I have? I feel like I should
be able to press "i" to see all of this in a frame?" One panel the player opens on purpose (I, the pad's D-pad down, the
bag by the pause button, Inventory in the pause menu): `#inv` in index.html, drawn by `src/inventory.js`. It names
things and reports; it never directs. (Ids from W1101, to keep clear of rows other work adds the same day.)

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W1101 | Inventory | index.html (#pause button, #invH, #bInv aria-label), controlscard.js (keys: I; glass: the bag) | pause menu button; the panel's title; the HUD bag's name; the controls card | CONTROL | always (the menu, the card); the panel open |  |  | keep (added 2026-12-09) | open |
| W1102 | Chips {n} | inventory.js (draw) | panel, at the top, big | FEEDBACK | the panel open |  |  | keep as feedback: the balance, as the shops show it (added 2026-12-09) | open |
| W1103 | Your toy · {toy name} | inventory.js (draw) | panel heading and line | FEEDBACK | the panel open |  |  | keep (added 2026-12-09) | open |
| W1104 | Flag [{flag name} \| None] · None (a button; each flag a button named for it) | inventory.js (draw) | panel line and choices | CONTROL | the panel open; the choices once a flag is owned |  |  | keep (added 2026-12-09) | open |
| W1105 | Paint [{paint name} \| Its own] (each can a swatch named for it; Its own paint) | inventory.js (draw) | panel line and choices | CONTROL | the panel open (not on the saucer); the swatches once a can is owned |  |  | keep (added 2026-12-09) | open |
| W1106 | Carrying {n} of {max} · Empty | inventory.js (draw) | panel heading and the empty slots | FEEDBACK | the panel open |  |  | keep (added 2026-12-09) | open |
| W1107 | {what is carried}: A Noh mask \| A tilting lance \| A small brass key \| A plate \| A parcel \| A postcard: {title} \| {a lost thing's name, capitalised} | inventory.js (draw); the names from galleries1.js, feature-upstairs.js, level3-terrace.js, rooftops.js, specimens.js, lostfound.js | panel, a slot each | FEEDBACK | the panel open, something carried |  |  | keep (added 2026-12-09) | open |
| W1108 | DROP | inventory.js (draw) | button on a slot | CONTROL | the panel open, a thing its feature can put down |  |  | keep (added 2026-12-09) | open |
| W1109 | [The lance is back where you found it. \| The key is back by the tall clock. \| The parcel is back in the sack. \| The plate is back on the pass. \| The postcard is back where you found it.] | feature-upstairs.js, rooftops.js, level3-terrace.js, specimens.js (put) | panel note, under the slots | FEEDBACK | DROP on a thing that goes back to its place (the lance and the key only out of their own rooms) |  |  | keep as feedback: where it went (added 2026-12-09) | open |
| W1110 | Your shelf {n} of 5 · {each thing's name} · Nothing yet. | inventory.js (draw) | panel heading and list | FEEDBACK | the panel open |  |  | keep (added 2026-12-09) | open |
| W1111 | Toys {n} · {each toy's name} | inventory.js (draw) | panel heading and list | FEEDBACK | the panel open |  |  | keep (added 2026-12-09) | open |
| W1112 | Close | index.html (#inv) | panel button | CONTROL | the panel open |  |  | keep (added 2026-12-09) | open |
| W1113 | D-pad  map · inventory | controlscard.js (padPicture) | the controls card, a pad | CONTROL | Controls, a pad in hand |  |  | keep: was “D-pad  map · lights” (the lights are on Y) | done (inventory 12-09) |

### Added by the copy review (2026-12-07)

238 lines the catalogue did not have, found by `.claude/skills/copy-review/scan.mjs` and read by eye: every caption a woken
painting says (`src/life`), every escapee's line out and its line home (`src/escape`), the whiteboards, the science-centre
exhibits, the action cards made from feature hints, and a handful of toasts and callouts. Rows the review rewrote say what
they were. Not listed: code-only strings (ids, CSS, dev readouts) and the files the books helper has open (`books.js`,
`reading.js`, `bookshop.js`).

**Woken paintings: each caption** (94)

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W816 | The magnolia opens. | life/100829-magnolias.js:365 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W817 | The pond has frozen. Everyone has brought their skates. | life/109780-love-of-winter.js:324 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W818 | Mondrian turned a square onto its point. | life/109819-lozenge-composition.js:258 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W819 | A hanging is hauled up the wall behind it. | life/109926-window-overlooking-the-woods.js:556 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W820 | A harp comes up out of the sea and plays. | life/110507-in-the-sea.js:560 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W821 | The ship makes for home. | life/110760-adventures-of-ulysses.js:548 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W822 | A ripe pear falls. | life/111059-flowers-and-fruit.js:1068 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W823 | He comes round to look at his portrait. | life/111317-comte-de-pastoret.js:721 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W824 | The potted trees come out, two by two. | life/111610-garden-of-palazzo-contarini.js:640 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W825 | The powder comes up in her brushstrokes. | life/11723-woman-at-her-toilette.js:552 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W826 | The glass lid comes down, and the shelf rings. | life/120154-strawberries-nuts.js:805 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W827 | The leaves fall; the slips stay tied. | life/127644-autumn-maples.js:444 | toast once a game (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W828 | At the gate, he turns back. | life/13954-visiting-dai-kui.js:1031 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W829 | Sun through the palm leaves, in spots on the floor. | life/144969-palm-house.js:429 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W830 | The bell over the shop door rings. | life/14572-millinery-shop.js:220 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W831 | A door comes ajar. The papers on the table lift. | life/14574-uncle-and-niece.js:355 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W832 | The wind takes the thistledown. | life/145807-thistles.js:857 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W833 | The leaves turn gold. | life/14586-poets-garden.js:613 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W834 | A leaf of the paper gets loose. | life/14591-woman-reading.js:576 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W835 | Hold on to your hat. The wind has got out of the picture. | life/14620-cliff-walk-at-pourville.js:592 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W836 | The bird takes a dip. | life/146701-mountain-brook.js:714 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W837 | The cattle come out. One lies down to chew the cud. | life/146953-two-cows-and-a-young-bull.js:619 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W838 | A strawberry falls from under the picture and takes root. | life/150054-mrs-beatty-and-susan.js:362 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W839 | A fan moves, and there she is. | life/153798-woman-in-a-garden.js:796 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W840 | The looking-glass has kept the whole room. | life/15401-at-mouquins.js:983 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W841 | Moonlight comes in at the window and lies on the floor. | life/154235-girl-by-the-window.js:231 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W842 | The band strikes up. A clown holds out the paper hoop. | life/16146-equestrienne-cirque-fernando.js:415 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W843 | Through the paper! | life/16146-equestrienne-cirque-fernando.js:515 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W844 | A whole country, in the window behind him. | life/16151-portrait-of-a-gentleman.js:810 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W845 | Red roofs on a blue sea, like a playing card. | life/16487-bay-of-marseille.js:367 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W846 | A shield topples. A cloud catches it. | life/16488-armida-encounters-rinaldo.js:496 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W847 | The shield fills with the light of the far shore. | life/16495-rinaldo-and-the-magus.js:846 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W848 | The haze is lifting. | life/16542-customs-house-varengeville.js:913 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W849 | The ship sets sail. | life/16545-brooklyn-bridge.js:1335 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W850 | The shadow on the sundial comes round to nine, and stays. | life/16551-beata-beatrix.js:315 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W851 | The Normandy train is in. | life/16571-arrival-normandy-train.js:713 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W852 | The rain is coming. | life/185185-coming-squall.js:764 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W853 | The orchestra is tuning. The dancers are waiting in the wings. | life/18951-yellow-dancers.js:236 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W854 | The garden is wrapped in straw against the mistral. | life/19339-arlesiennes-mistral.js:369 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W855 | The key winds the watch. | life/198905-ostrich-egg-cup.js:964 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W856 | RAIN INDOORS | life/20684-paris-street.js:210 | callout (big, mid-screen), 2.2 s | FEEDBACK | the painting wakes (paintlife.js), at its beat |  |  | keep as story | open (added by the copy review 12-07) |
| W857 | It has started to rain. In here. | life/20684-paris-street.js:210 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W858 | The lifted hand comes down. | life/210511-portrait-of-a-monkey.js:887 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W859 | The colour flies. | life/210513-holi-festival.js:778 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W860 | A goose upends. | life/212492-geese-on-a-riverbank.js:509 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W861 | He holds a stem of pinks: two flowers on one stalk. | life/218072-man-in-a-red-cap.js:357 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W862 | Perhaps one of a pair, with his wife’s portrait. | life/218072-man-in-a-red-cap.js:358 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W863 | The sun is on the stone. | life/220730-study-of-rocks.js:862 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W864 | The cameo turns upright: a woman in profile. | life/24684-francesco-de-medici.js:645 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W865 | The shutters open. | life/257286-breakfast-still-life.js:873 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W866 | The needle and thread David never painted. | life/27307-madame-de-pastoret.js:455 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W867 | A wedding portrait. | life/27987-jacques-and-berthe-lipchitz.js:863 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W868 | Painted in two days. Lipchitz paid for two weeks. | life/27987-jacques-and-berthe-lipchitz.js:864 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W869 | THE MONKEY | life/27992-la-grande-jatte.js:285 | callout (big, mid-screen), 2.2 s | FEEDBACK | the painting wakes (paintlife.js), at its beat |  |  | keep as story | open (added by the copy review 12-07) |
| W870 | It chatters, and looks up at the whiteboard. | life/27992-la-grande-jatte.js:286 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W871 | It has gone home to its picture. | life/27992-la-grande-jatte.js:296 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W872 | Back on its lead. | life/27992-la-grande-jatte.js:337 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W873 | The monkey bolts from under the bench. | life/27992-la-grande-jatte.js:351 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W874 | The monkey waits for you. | life/27992-la-grande-jatte.js:365 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W875 | The monkey goes back under its bench. | life/27992-la-grande-jatte.js:366 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W876 | She shuts her parasol and takes her bench. | life/28849-city-park.js:881 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W877 | The deer drink. | life/36610-joyous-banquet-guo-ziyi.js:337 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W878 | His pavement comes out, and his dog, as far as the tiles go. | life/4081-gian-lodovico-madruzzo.js:421 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W879 | THROUGH THE HOOP | life/44018-croquet-scene.js:460 | callout (big, mid-screen), 2.2 s | FEEDBACK | the painting wakes (paintlife.js), at its beat |  |  | keep as story | open (added by the copy review 12-07) |
| W880 | A lovely shot. The players are clapping. | life/44018-croquet-scene.js:460 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W881 | The goldfish swim out. | life/46472-wisteria-and-goldfish.js:849 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W882 | The crane comes down. | life/47089-plum-blossoms-crane.js:414 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W883 | The buyers row out and call a price across the water. | life/4796-fishing-boats-hucksters.js:787 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W884 | The clouds bring rain. | life/49195-bhim-singh-in-procession.js:225 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W885 | The sea goes still. | life/49702-richard-bill.js:664 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W886 | The moon is on the water. | life/56905-nocturne-blue-and-gold.js:308 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W887 | Vesuvius is erupting. | life/57996-eruption-of-vesuvius.js:891 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W888 | A steamer takes up its tow. | life/58984-landscape-along-the-seine.js:614 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W889 | The ribbon ties a bow. | life/59787-mrs-daniel-hubbard.js:345 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W890 | His quill is cut, and it draws the hill outside. | life/59891-young-artist.js:820 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W891 | The gas comes up, and the band strikes up Offenbach’s galop. | life/61128-at-the-moulin-rouge.js:248 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W892 | Perhaps traced from an earlier portrait: the blue outlines show. | life/62371-madame-cezanne-yellow-chair.js:428 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W893 | Two butterflies dance. | life/64029-bouquet-earthenware-vase.js:683 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W894 | The heron wades in the last light. | life/64724-home-of-the-heron.js:246 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W895 | The orange disc goes round the red one, to Bach. | life/65916-movement.js:379 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W896 | Now the white arrows trail you. | life/65916-movement.js:467 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W897 | The ice lets go. | life/72801-icebound.js:772 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W898 | The hawk flies down. | life/76816-young-emperor-akbar.js:195 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W899 | The herd gathers. | life/76869-royal-horse-inspection.js:293 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W900 | A lamp is lit. | life/81507-house-of-mere-bazot.js:786 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W901 | She looks up from her book. | life/81512-interrupted-reading.js:725 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W902 | Longchamp, 1866. Here they come. | life/81533-races-at-longchamp.js:394 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W903 | Past the post! The whole of Longchamp is cheering you. | life/81533-races-at-longchamp.js:473 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W904 | The village stands up out of its own reflection. | life/81539-bank-of-the-seine.js:974 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W905 | A red ear of corn! | life/81564-husking-bee.js:510 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W906 | Niagara goes over its edge, and the spray climbs. | life/90048-distant-view-of-niagara.js:781 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W907 | Two owls are talking. | life/92975-anushirwan-and-the-owls.js:567 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W908 | The horses are trotted out. | life/93781-study-for-horse-fair.js:257 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W909 | The monkey snatches some grapes. | life/94126-still-life-with-monkey.js:757 | toast (a woken painting's caption) | STORY | the painting wakes (paintlife.js), at its beat |  |  | cut (the owner, 2026-12-09: alerts purged) | done |

**Escapees: each line out and home** (70)

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W910 | A little dog is out. | escape/beachdog.js:26 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W911 | The little dog is home. | escape/beachdog.js:27 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W912 | A butterfly is out. | escape/butterfly.js:38 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W913 | The butterfly is home. | escape/butterfly.js:39 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W914 | The crane is out. | escape/crane.js:39 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W915 | The crane is home. | escape/crane.js:40 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W916 | A donkey is out. | escape/donkey.js:31 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W917 | The donkey is home. | escape/donkey.js:32 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W918 | A goldfish is out. | escape/goldfish.js:31 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W919 | The goldfish is home. | escape/goldfish.js:32 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W920 | A goose is out. | escape/goose.js:30 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W921 | The goose is home. | escape/goose.js:31 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W922 | The hats are out. | escape/hats.js:46 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | done (copy review 12-07, F): was “The hats are off their stands in Degas’s Millinery Shop, and out of the shop: a flock of five, on their bows.” |
| W923 | The hats are home. | escape/hats.js:47 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W924 | The hawk is out. | escape/hawk.js:40 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W925 | The hawk is home. | escape/hawk.js:41 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W926 | A hen is out. | escape/hen.js:30 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W927 | The hen is home. | escape/hen.js:31 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W928 | The heron is out. | escape/heron.js:35 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W929 | The heron is home. | escape/heron.js:36 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W930 | An ice floe is loose. | escape/icefloe.js:32 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W931 | The ice floe is home. | escape/icefloe.js:33 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W932 | A jasmine flower is out. | escape/jasmine.js:52 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W933 | The jasmine is home. | escape/jasmine.js:53 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W934 | A keg float is out. | escape/keg.js:30 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | done (copy review 12-07, F): was “Something red is afloat on the gallery floor: the keg float from Homer’s Herring Net, on a patch of its own se” |
| W935 | The keg float is home. | escape/keg.js:31 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W936 | A bird is out. | escape/kingfisher.js:30 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W937 | The bird is home. | escape/kingfisher.js:31 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W938 | Three lambs are out, and the boy after them. | escape/lambs.js:59 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | done (copy review 12-07, F): was “Three lambs have strayed out of Goya’s Boy on a Ram. The boy has ridden out after them.” |
| W939 | The lambs are home. | escape/lambs.js:60 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W940 | Gold leaves are loose. | escape/leaves.js:26 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W941 | The leaves are home. | escape/leaves.js:27 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W942 | A lizard is out. | escape/lizard.js:35 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W943 | The lizard is home. | escape/lizard.js:36 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W944 | A magnolia is out. | escape/magnolia.js:26 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W945 | The magnolia is home. | escape/magnolia.js:27 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W946 | The ship is out. | escape/merchantman.js:39 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W947 | The ship is home. | escape/merchantman.js:40 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W948 | The moonlight is out. | escape/moon.js:79 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W949 | The moonlight is home. | escape/moon.js:80 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W950 | The parasol is out. | escape/parasol.js:35 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | done (copy review 12-07, F): was “The orange parasol is off on the wind again: out of Monet’s Cliff Walk, and about Griffin Court.” |
| W951 | The parasol is home. | escape/parasol.js:36 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W952 | A peach is out. | escape/peach.js:63 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W953 | The peach is home. | escape/peach.js:64 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W954 | A rain cloud is out. | escape/raincloud.js:34 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W955 | The cloud is home. | escape/raincloud.js:35 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W956 | A ribbon is out. | escape/ribbon.js:27 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W957 | The ribbon is home. | escape/ribbon.js:28 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W958 | A grey horse is loose. | escape/safavidgrey.js:25 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W959 | The grey is home. | escape/safavidgrey.js:26 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W960 | The sailboat is out. | escape/sailboat.js:129 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W961 | The sailboat is home. | escape/sailboat.js:130 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W962 | A horse is loose. | escape/sketchhorse.js:22 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W963 | The horse is home. | escape/sketchhorse.js:23 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W964 | A poem slip has come untied. | escape/slip.js:45 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W965 | The slip is back on its bough. | escape/slip.js:46 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W966 | The snow is out. | escape/snowfall.js:79 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W967 | The snow is home. | escape/snowfall.js:80 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W968 | A stag is out. | escape/stag.js:37 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W969 | The stag is home. | escape/stag.js:38 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W970 | The engine’s steam is out. | escape/steam.js:37 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W971 | The steam is home. | escape/steam.js:38 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W972 | The steamer is out. | escape/steamer.js:33 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W973 | The steamer is home. | escape/steamer.js:34 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W974 | A patch of sun is loose. | escape/sunfleck.js:175 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W975 | The patch of sun is home. | escape/sunfleck.js:176 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W976 | Thistledown is loose. | escape/thistledown.js:115 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W977 | The thistledown is home. | escape/thistledown.js:116 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W978 | A patch of light is loose. | escape/watchlight.js:49 (spec.line) | toast once a game, 6 s | STORY | escapes.js release: it gets out |  |  | keep as story | open (added by the copy review 12-07) |
| W979 | The patch of light is home. | escape/watchlight.js:50 (spec.back) | toast, 5 s | STORY | escapes.js _arrive: it is back in its painting |  |  | cut (the owner, 2026-12-09: alerts purged) | done |

**Whiteboards: the title and what is written** (30)

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W1027 | The Director's whiteboard · MEMO | boardtext.js:20 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1028 | A whiteboard in the other Director's office · THIS WEEK / board dinner moved to Thursday / sign off the spring hang / tyre marks on my rug. SMALL ones. Who? / heating bill lists a "sub-level 9". / ask Facilities what that is / Facilities say there is no sub-level 9. | boardtext.js:21 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1029 | The security control room's whiteboard · SECURITY GUARD TO DO / seal ALL the vents / program the robots' routes / tell Franky and Lou they are no longer needed / that is us. The Director bought robots. / find the Director's desk key / a MOUSE ran off with it. On camera. Gross. | boardtext.js:23 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1030 | A whiteboard of incidents · INCIDENTS / 02:10 green light over the lake. Again. / 03:40 lift called to 3. By nobody. / roof: fairy lights ON, sound of cards / sent the new one up. He lost $40. / somebody keeps leaving plywood on the stairs | boardtext.js:25 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1031 | The canteen's whiteboard · PARTY tonight on the new wing's roof terrace. Theme: "Visitors from Space." Costumes, please. / password at the door: "Beam me up, Scotty." / Whoever left the tuna melt in the fridge: see HR. | boardtext.js:27 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1032 | The Registrar's whiteboard · IN / OUT / crate 14 back Tuesday / courier at the dock 07:30 sharp / condition reports BEFORE it is unpacked / every work on the wall has a number / count them. Somebody is. All night. | boardtext.js:29 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1033 | The IT office's whiteboard · TICKETS / "old monitor in the lab will not turn off" / same ticket, ten rooms, all four levels / they all have GAMES on them. Who? / do not unplug: people have high scores / the wifi password is NOT on this board | boardtext.js:31 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1034 | A conservation studio's whiteboard · BEFORE YOU TOUCH IT / photograph it / look under UV / solvent test: small, in a corner / write it down / write it down AGAIN / no coffee past the yellow line | boardtext.js:33 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1035 | The laboratory's whiteboard · SAMPLE QUEUE / 7: lead white. Fine. / 8: natural ultramarine. Lovely. / 9: "not on the periodic table" ?? re-run / re-ran it. Same answer. / Facilities took sample 9. Said forget it. | boardtext.js:35 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1036 | The X-ray room's whiteboard · X-RAY LOG / Tue: panel, two exposures / Wed: frame backing, north wall / CANCELLED by Facilities / Thu: same wall / CANCELLED by Facilities. Again. / why do Facilities care about a WALL | boardtext.js:37 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1037 | The paper studio's whiteboard · THIS WEEK / three prints to float-wash / hinges: wheat starch, NOT the tape / blotters are drying. Hands off. / humidity 50. Keep the door SHUT. / draughts come up from somewhere below | boardtext.js:39 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1038 | The curators' whiteboard · SPRING HANG / swap the two landscapes / label typo: "oil on canavs" !! / visitor asked what the lamps are for / they come on when you get near. Try it. | boardtext.js:41 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1039 | A whiteboard of things to do · TO DO / loan letters / wall text: 80 words. EIGHTY. / the pond in the courtyard: / who put hockey goals on it? And a puck? / the blue car out there is not ours either | boardtext.js:43 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1040 | The art handlers' whiteboard · HANDLERS / gloves ON / two people for anything bigger than you / van keys live on THIS hook / WHO is leaving ramps in the galleries / not funny.   (a bit funny.) | boardtext.js:45 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1041 | A studio whiteboard · TODAY: COLOUR / three primaries, then stop / mix a green you have never seen / paint the light, not the thing / wash your brushes or else | boardtext.js:47 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1042 | A studio whiteboard · LIFE DRAWING 6 PM / bring charcoal / two-minute poses, then twenty / draw what you SEE, not what you know / the model is a plaster cast. Be kind. | boardtext.js:49 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1043 | The exhibitions office's whiteboard · OPENING IN 9 DAYS / lighting / labels / cases: glass on LAST / somebody please count the hoops / why are there hoops | boardtext.js:51 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1044 | The engineers' whiteboard · PLANT / Sub-level 9 is a rumour. Seen anything? Tell the Director. / The green glow in the water is NORMAL. Calcium. Do not investigate. / The pipes play five notes. That is the copper. Probably. / Rings melted in the snow on Butler Field: "the sprinklers". Do not investigate. | boardtext.js:53 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1045 | The mail room's whiteboard · POST / Boxes for Facilities: by the lift. / DO NOT open crates marked "Director's eyes only." / Pink slips: to the security guards. All of them. | boardtext.js:55 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1046 | A whiteboard of reminders · REMINDERS / timesheets Friday / fire drill Tuesday (a real drill) / night staff: the building is EMPTY / if you see a toy car you are tired / go home | boardtext.js:57 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1047 | Housekeeping's whiteboard · FLOORS / Green crystals growing in the galleries. The engineers say: "old building". / The new security robots keep knocking over the wet floor signs. Leave NO water on the floors. / Somebody drives a toy car round at night. Scuff marks everywhere. Tell the Director. | boardtext.js:59 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1048 | The volunteers' whiteboard · AT THE DESK / smile / the lions are called "the lions" / the front doors are LOCKED at night / (the air vent beside them is not) / if asked: there is NOTHING under the building / and the lights over the lake are PLANES | boardtext.js:61 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1049 | The dye laboratory's whiteboard · DYE LOT 31 / madder: 40 min, not 45 / indigo vat is ALIVE. Feed it. / green sample from Facilities: do not match it / it glows. Dyes should not glow. | boardtext.js:63 | whiteboard (in the world; E reads it close up) | STORY | always, in its room |  |  | keep as story | open (added by the copy review 12-07) |
| W1050 | A whiteboard, twelve metres down · DAYS SINCE LAST INCIDENT / item 12 got out again. It likes the lift. / whoever taught item 12 poker: STOP | boardtext.js:66 | whiteboard (in the world; E reads it close up) | STORY | on Sub-level 9 or below |  |  | keep as story | open (added by the copy review 12-07) |
| W1051 | A whiteboard with a diagram on it · OBJECT 9 / recovered ========== / hull: unknown alloy / no engine. No fuel. No door. / it follows whoever goes near it / DO NOT SIT IN IT | boardtext.js:68 | whiteboard (in the world; E reads it close up) | STORY | on Sub-level 9 or below |  |  | keep as story | open (added by the copy review 12-07) |
| W1052 | A star chart · WHERE FROM / 39 light years, give or take / they ask to see "the picture" upstairs / which picture? Why THAT bit of it? / cover story: "the heating plant" | boardtext.js:70 | whiteboard (in the world; E reads it close up) | STORY | on Sub-level 9 or below |  |  | keep as story | open (added by the copy review 12-07) |
| W1053 | A whiteboard by the glass · SUBJECT 2 / show it a picture / it paints it. The paint MOVES. / upstairs: pictures move when it dreams / it waved. Log it. / nobody is to wave back | boardtext.js:72 | whiteboard (in the world; E reads it close up) | STORY | on Sub-level 9 or below |  |  | keep as story | open (added by the copy review 12-07) |
| W1054 | {name} / [Our best friend forever] / [YOURS \| DRIVING \| FLYING \| {price} CHIPS \| {lockText}] | showroom.js _show | card on the front of each showroom table (in the world) | CONTROL | always |  | what the toy is and where you stand with it | keep | done (showroom 12-08) |
| W1055 | THE SHOWROOM | showroom.js init | sign over the showroom tables (in the world) | SIGN | always |  |  | keep | done (showroom 12-08): was “YOUR GARAGE / PULL UP TO A BAY TO CHANGE TOYS” |
| W1056 | {name}: {price} chips. (BUY) | showroom.js near() | action card at a table of a toy sold in the shop | CONTROL | near |  |  | keep | done (showroom 12-08) |
| W1057 | The RC Drone is for sale in the Museum Shop. | main.js swap | toast, 3 s | STORY | V with only one toy, the drone not bought |  | a place, not a route: says why V did nothing | keep | done (showroom 12-08) |
| W1058 | {name}. | main.js useToy | toast, 2.5 s | STORY | changing toy (V, or a showroom table) |  |  | keep | done (showroom 12-08): was the garage scene's same line |
| W1059 | The {name} is yours. | giftshop.js _buy | shop panel note | STORY | a toy bought in the SHOWROOM tab |  |  | keep | done (showroom 12-08): was “…: it is parked in your garage, along the wall.” |
| W1060 | ★ / RC / TOYS | giftshop.js banner | hanging banner (in the world) | SIGN | always |  |  | keep | done (showroom 12-08): was “THE SHOWROOM →”, pointing at a corner that is gone |
| W1130 | MEMBER SERVICES | members.js (sign), memberfit.js msBack | sign over the members' desk in Member Services (in the world) | SIGN | always |  |  | keep | done (member services 12-09): the room had no sign |
| W1131 | [IMPRESSIONISM \| THE THORNE ROOMS \| ANCIENT EGYPT \| ARMS AND ARMOUR \| ARTS OF AFRICA \| THE MODERN WING \| THE CHAGALL WINDOWS] / THE MUSEUM | memberfit.js POSTERS, members.js poster | framed exhibition posters on Member Services' walls (in the world) | SIGN | always |  |  | keep | done (member services 12-09) |
| W1132 | MEMBERSHIP / MEMBER | members.js join | the poster on the membership stands in Member Services, and the member's card drawn on it (in the world) | SIGN | always |  |  | keep | done (member services 12-09) |

**Elsewhere: toasts, callouts, cards, panels and pages** (47)

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W980 | Shaken off! | baserun.js:697 | toast (now), 1.4 s | FEEDBACK | a chasing robot loses you in the lockdown |  |  | keep as feedback | open (added by the copy review 12-07) |
| W981 | SMASHED OPEN | baserun.js:1077 | callout (big, mid-screen), 2.2 s | FEEDBACK | the loader breaks a crate open |  |  | keep as feedback | open (added by the copy review 12-07) |
| W982 | The door is open. | baserun.js:1119 | toast, 3–4 s | FEEDBACK | the breakers are on (after POWER ON) |  |  | keep as feedback | open (added by the copy review 12-07) |
| W983 | Something has got out of the painting! | feature-upstairs.js:259 | toast (now), 3 s, after the RUN callout | STORY · DANGER | St George's dragon comes out |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W984 | A gust of dragon breath, and it is gone. | feature-upstairs.js:294 | toast, 4 s | STORY | the dragon catches you |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W985 | A small brass key. | feature-upstairs.js:411 | toast, 3 s | FEEDBACK | you pick up the clock key |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W986 | His ring of flames, on the floor. | galleries1.js:110 | toast, 3–4 s | STORY | Shiva’s ring is laid on the floor (G141) |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W987 | Where the floor was, a pond. | latergalleries.js:128 | toast, 3–4 s | STORY | Monet's pond room opens |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W988 | Sawdust, and a ring. | latergalleries.js:207 | toast, 3–4 s | STORY | the circus ring room opens |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W989 | The can-can! | latergalleries.js:213 | toast, 3–4 s | STORY | the can-can floor comes up |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W990 | Table for two. | level3-terrace.js:344 | toast, 3–4 s | FEEDBACK | the plate is served at the table |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W991 | Stuck fast. | nests.js:622 | toast, 4 s | FEEDBACK | a nest grille that will not open yet |  |  | keep as feedback | open (added by the copy review 12-07) |
| W992 | It wants out. | probe.js:691 | toast, 3 s | STORY | the saucer in the entrance hall |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W993 | Off to the lake. | probe.js:754 | toast, 3 s | STORY | the saucer leaves by the vent |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W994 | Got it. | rooftops-high.js:335 | toast, 2 s | FEEDBACK | the kite is caught |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W995 | Ten to wake. | greenlamp.js:529 | green lamp caption (#gcap) | STORY | the lamp scene shows its row of ten |  |  | keep as story | open (added by the copy review 12-07) |
| W996 | Two visitors, two pictures. | specimens.js:330 | toast, 3 s | STORY | both aliens have painted their card |  |  | cut (the owner, 2026-12-09: alerts purged) | done |
| W997 | EYES ONLY | topsecret.js:217 | callout (big, mid-screen), 2.2 s | FEEDBACK | every TOP SECRET item opened |  |  | keep as feedback | open (added by the copy review 12-07) |
| W998 | ALL ZONES | systems.js:536 | panel text (the security systems) | CONTROL | the systems panel, whole building |  |  | keep | open (added by the copy review 12-07) |
| W999 | [START · FINISH \| THE RIM TURN \| THE BOWL \| HOME] | moontrack.js:33 | signs on the Moon track | STORY | always (in the world) |  |  | keep | open (added by the copy review 12-07) |
| W1000 | Type a title or an artist. | map.js:1251 | panel text (the map search) | CONTROL | the map search, empty |  |  | keep | open (added by the copy review 12-07) |
| W1001 | [enter \| rub out \| no idea \| cancel] | secterm.js:261,262,300 | terminal chips (touch) | CONTROL | the security terminal on a touch screen |  |  | keep | open (added by the copy review 12-07) |
| W1002 | [The lamp’s green \| Clarice’s log \| Lights over the lake \| The welcome party \| Through the vent \| Rings in the snow \| The groundskeeper’s note \| The first night \| The chewed file \| The Director’s desk \| Behind the painting \| Sub-level 9 \| The green racer’s charm \| Project Green Cheese] | story.js:51–64 | Green Cheese file (pause), page titles | STORY | a page is found |  |  | keep as story | open (added by the copy review 12-07) |
| W1003 | The saucer gave the lamp its green. Each picture you wake, it copies for the visitors below. It showed ten. | story.js:51 | Green Cheese file (pause), page line | STORY | the green lamp powers up |  |  | keep as story | open (added by the copy review 12-07) |
| W1004 | Three mice took a robot apart and left by a duct. At its end, twelve metres down: a flying saucer, and robots going round it. | story.js:55 | Green Cheese file (pause), page line | STORY | the duct overlook (scavengers.js) |  |  | keep as story | open (added by the copy review 12-07) |
| W1005 | Twelve metres down and on nobody’s drawings. The visitors, in jars. A star chart. A keycard. | story.js:62 | Green Cheese file (pause), page line | STORY | arriving on Sub-level 9 |  |  | keep as story | open (added by the copy review 12-07) |
| W1006 | “Nobody goes below.”  — D. | story.js:60 | Green Cheese file (pause), page line | STORY | the Director’s desk |  |  | keep as story | open (added by the copy review 12-07) |
| W1007 | [PROJECT GREEN CHEESE · p.1 \| p.2 \| p.3 \| ACCESS \| A little painting \| DIRECTOR · DESK] and their lines | nests.js:49–55,82 | nest card (opened with E) | STORY | a nest is read |  |  | keep as story (the clue chain) | open (added by the copy review 12-07) |
| W1008 | [Deck the Hall \| We Wish You a Merry Christmas \| Joy to the World \| Hark! The Herald Angels Sing \| O Christmas Tree \| Good King Wenceslas] | carols.js:21–50 | song titles (the carol game) | CONTROL | the carol game |  |  | keep | open (added by the copy review 12-07) |
| W1009 | BLUE DANUBE | snowballsongs.js:27 | song title (the Snow Ball) | CONTROL | the Snow Ball |  |  | keep | open (added by the copy review 12-07) |
| W1010 | [State and Madison, Chicago \| The Enchanted Drawing \| Over Chicago by Airship \| Conservation Lab: An Unknown Girl \| Humorous Phases of Funny Faces \| Little Nemo \| Behind the Scenes at the Rijksmuseum \| Gertie the Dinosaur \| Protecting the Art, US Capitol] | cinema.js:27–56 | cinema programme (film titles) | STORY | the cinema |  |  | keep (real titles) | open (added by the copy review 12-07) |
| W1011 | [Tonight’s Hang \| How a Museum Runs at Night \| Chicago, 1893 to Now \| The Artists] | cinema.js:273–276 | cinema programme (reel names) | CONTROL | the cinema |  |  | keep | open (added by the copy review 12-07) |
| W1012 | [New England Bedroom, 1750–1850 \| English Bedroom of the Georgian Period, 1760–75 \| French Bedroom of the Henri IV Period \| English Roman Catholic Church in the Gothic Style, 1275–1300] | thorne.js:103–172 | Thorne Room names (the museum’s own titles) | STORY | the Thorne Rooms |  |  | keep (the museum’s titles) | open (added by the copy review 12-07) |
| W1013 | Haul a block · Heavy stones went on sledges. Wet sand halves the pull. | exhibits-egypt.js:32 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1014 | Write a king’s name · Signs for sounds. A loop of rope marks a king’s name. | exhibits-egypt.js:156 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1015 | Build a pyramid · Built course by course, up ramps. How the top was reached is still argued over. | exhibits-egypt.js:203 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1016 | Make a sheet of papyrus · Strips of papyrus stem, crossed in two layers and pressed, make a sheet. | exhibits-egypt.js:274 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1017 | Lift with a lever · A lever trades distance for force: the longer your side, the more it lifts. | exhibits-egypt.js:347 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1018 | Water a field · A bucket on one end of a pole, a weight on the other. The weight lifts the water. | exhibits-egypt.js:410 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1019 | Play senet · Cones against reels, moved by throwing sticks. The rules are a modern guess. | exhibits-egypt.js:488 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1020 | Stand an obelisk up · Nobody recorded how obelisks were raised. One idea: into a pit of sand, then pull. | exhibits-egypt.js:599 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1021 | Lift water with a screw · A turning screw lifts water, a pocketful a turn. It was worked by treading. | exhibits-egypt.js:668 | science-centre exhibit card | STORY | the Egypt galleries |  |  | keep | open (added by the copy review 12-07) |
| W1022 | Cast it in brass · Lost-wax casting, as in Benin City: brass takes the place of a wax model. | exhibits-africa.js:38 | science-centre exhibit card | STORY | the Africa galleries |  |  | keep | open (added by the copy review 12-07) |
| W1023 | Make the drum talk · Yorùbá is spoken high, middle and low. The dùndún follows those tones, so it talks. | exhibits-africa.js:118 | science-centre exhibit card | STORY | the Africa galleries |  |  | keep | open (added by the copy review 12-07) |
| W1024 | Weave a strip of kente · Asante and Ewe weavers make one long narrow strip, then sew lengths edge to edge. | exhibits-africa.js:178 | science-centre exhibit card | STORY | the Africa galleries |  |  | keep | open (added by the copy review 12-07) |
| W1025 | [Look through the telescope. \| Look down through the glass.] | rooftops-high.js:114, rooftops.js:325 | action card (the channel cuts both: the card falls back to the verb, LOOK / PEER) | CONTROL | near the telescope / a skylight |  |  | keep | open (added by the copy review 12-07) |
| W1026 | 240: the monkey is out of the painting AGAIN. under the bench. the robots can’t catch it. | notes.js:17 | a night guard's note (opened with E) | STORY | reading the note in Gallery 240 |  |  | keep as story | done (copy review 12-07, F): was “a monkey has come out of the painting in 240 AGAIN. it’s hiding under the bench. we can’t get it. the robots a…” |
| W1061 | Thank you! | secretmice.js:175 | toast, 2.4 s (once a shutter; dropped in the lockdown, as calm lines are) | STORY | the mice let out of a TOP SECRET alcove sit up round the toy |  | The mice sit up, squeak and a heart goes up over each: the line is their words. | keep as story | open (added with the TOP SECRET mice 12-09) |
| W1062 | TOP SECRET · Mice behind the glass. · let them out | topsecret.js:222 | action card | CONTROL | a shutter opened in a game from before there were mice in them, its mice still shut in |  |  | keep | open (added with the TOP SECRET mice 12-09) |
| W1123 | [SOLO \| VS MOUSE \| VS CAR] | bandshell.js:939 | the band shell's big screen (in the world), the Snow Ball picker | CONTROL | the Snow Ball picker |  | The rival chosen also comes on to the second pad on the stage, so the choice is seen there too. | keep | open (added with Snow Ball VS 12-09) |
| W1124 | [Q \| Y \| VS] (the rival's key, boxed, beside that row) | bandshell.js:948 | the band shell's big screen (in the world), the Snow Ball picker | CONTROL | the Snow Ball picker; the key as the controls in hand know it (keyboard, pad, glass) |  |  | keep | open (added with Snow Ball VS 12-09) |
| W1125 | VS | bandshell.js:791 | a button on the glass (touch), over the right-hand arrows | CONTROL | the Snow Ball picker, on a touch screen (hidden while dancing) |  |  | keep | open (added with Snow Ball VS 12-09) |
| W1126 | [EASY \| NORMAL \| HARD \| EXPERT] | bandshell.js:49 | the band shell's big screen (in the world), the Snow Ball picker's level row with a rival on | CONTROL | the Snow Ball picker, VS (the rival's level; EXPERT is new) |  |  | keep | open (added with Snow Ball VS 12-09) |
| W1127 | [YOU \| MOUSE \| CAR], each over its score and combo, and the rival's last [PERFECT \| GREAT \| GOOD \| MISS] | bandshell.js:955–963 | the band shell's big screen (in the world), either side of the arrows' lane | FEEDBACK | dancing VS |  |  | keep as feedback | open (added with Snow Ball VS 12-09) |
| W1128 | [YOU WIN \| MOUSE WINS \| CAR WINS \| DRAW] and YOU n · [MOUSE \| CAR] n · DRAWN n | bandshell.js:981,988 | the band shell's big screen (in the world), the end of a VS dance; the tally also in the picker (bandshell.js:940) | FEEDBACK | a VS dance ends; the picker with a rival on, once there is a tally |  | The winner cheers on its pad (the mouse sits up and squeaks, the car spins and honks; your toy spins). | keep as feedback | open (added with Snow Ball VS 12-09) |
| W1129 | [E TO START \| X TO START \| START] | bandshell.js:943 | the band shell's big screen (in the world), the Snow Ball picker | CONTROL | the Snow Ball picker (was always E TO START; now the key in hand) |  |  | keep | open (changed with Snow Ball VS 12-09) |

### The Director's files (2026-12-09)

The long cabinet in his office in the base (`src/dirfiles.js`; the words, `src/dirfiletext.js`): three drawers, a folder
laid open on the reading board on top, read in the world (no panel over the screen). Every word is story but the action
cards. Each file is long (the owner asked for long musings): its title, its header and its opening are listed here; the
rest is in the file, and the whole of each goes into the notebook's clues as it is read.

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W1063 | [THE VISITORS · Eyes only. \| STUDIES ORDERED · Stamped STUDY ORDERED. \| MY JOURNAL · Private. Not to be read.] · open it | dirfiles.js (near) | action card; OPEN on glass | CONTROL | the toy pulled up facing one of the three drawers |  |  | keep | open (added with the Director's files 12-09) |
| W1064 | [THE VISITORS \| STUDIES ORDERED \| MY JOURNAL] · {the file on the board} · put it back | dirfiles.js (near) | action card while a file is open; CLOSE on glass | CONTROL | a drawer open, its folder on the board |  |  | keep | open (added with the Director's files 12-09) |
| W1065 | [THE VISITORS \| STUDIES ORDERED \| MY JOURNAL] and a box for each file, filled once read | dirfiletext.js drawLabel | card on each drawer front (in the world) | STORY | always, in B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1066 | {drawer} · PROPERTY OF THE DIRECTOR · TOP SECRET · — D. | dirfiletext.js drawCover | the folder's cover (in the world) | STORY | a drawer opening |  |  | keep as story | open (added with the Director's files 12-09) |
| W1067 | {drawer} / {code} {title}, a tick by each file read | dirfiletext.js drawIndex | inside the folder's cover, left of the page (in the world) | STORY | a file open |  |  | keep as story | open (added with the Director's files 12-09) |
| W1068 | [CLEARANCE 9 · EYES ONLY \| PRIVATE · NOT TO BE READ] · FILE {code} · {title} (cont.) · page {n} of {m} · [continued ▸ \| END OF FILE · next ▸ \| END OF FILE] · stamps [EYES ONLY \| STUDY ORDERED \| PRIVATE] | dirfiletext.js drawPage | every page of a file (in the world) | STORY | a file open |  |  | keep as story | open (added with the Director's files 12-09) |
| W1069 | SUBJECT A ("BUBBLES") · HELD: Jar 1, Sub-level 9 (the store) / CAME: 19██, in Object 9 / HEIGHT: tall. Taller in the jar. / COLOUR: lavender-grey. It changes / when it is pleased. / EYES: amber. Two. (Counted twice.) / WEARS: a long teal robe, a gold scarf / DANGER: EXTREME (see my notes) · Night 3. It floats a hand above the bottom of the jar and never touches it. Lou says it is like a heron standing in a pond. (14 paragraphs in all, signed — D.) | dirfiletext.js:30 | a page in the folder, THE VISITORS drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1070 | SUBJECT B ("SMUDGE") · HELD: Jar 2, Observation 2 / CAME: 19██, in Object 9 / HEIGHT: smaller. Bigger head. / Much bigger eyes. / COLOUR: silver-blue. Pink when it / laughs, which is often. / WEARS: a painter's apron, a red beret / (it came in the beret) / FINGERS: four a hand. All of them painty. / DANGER: EXTREME. KEEP FROM PAINTINGS. · Night 2. It waved. Lou waved back before anybody could stop him. Lou has been spoken to. (15 paragraphs in all, signed — D.) | dirfiletext.js:51 | a page in the folder, THE VISITORS drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1071 | THE PETS (SUBJECTS C TO AG) · HELD: the cages. See ESCAPED. / COUNT: 31 / ESCAPED: 31 / SIZE: a mouse. They are mice. / Green ones. / GLOW: yes. Do not say so. · Thirty-one small green animals came out of Object 9 on the first night. We put them in cages beside the jars. They lie against the bars, as close… (9 paragraphs in all, signed — D.) | dirfiletext.js:73 | a page in the folder, THE VISITORS drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1072 | STUDY 1: "THE WAND" · FOUND: in Object 9, in a pot by the / door (it has no door: by where / a door would be) / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A thin silver rod, with soft bristles at one end that glow. Plainly a ray gun. Find out how far it fires, what it melts, and whether it can be… (8 paragraphs in all, signed — D.) | dirfiletext.js:94 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1073 | STUDY 2: "THE DISH" · FOUND: in Object 9, on a shelf / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A shallow dish with seven little wells, each with some dried colour in it. Poison, surely. Test every colour for venom, for mind control, and for… (8 paragraphs in all, signed — D.) | dirfiletext.js:109 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1074 | STUDY 3: "THE BOOK" · FOUND: in Object 9, under a seat / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A little book of blank pages, bound in something soft. Blank pages are how spies hide things. Read what is not written in it. (9 paragraphs in all, signed — D.) | dirfiletext.js:124 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1075 | STUDY 4: "THE CHALK" · FOUND: in Object 9, in a little / drawer marked with a smile / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · Five sticks of something like chalk, glowing faintly, in the five colours of that wretched tune. Markers. They will mark which of our buildings to… (9 paragraphs in all, signed — D.) | dirfiletext.js:140 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1076 | STUDY 5: "THE STAND" · FOUND: in Object 9, folded up / by the window / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A tall three-legged stand, of pale wood that is not wood. It hums. A transmitter, calling the rest of them. Find out what it is telling them. (9 paragraphs in all, signed — D.) | dirfiletext.js:156 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1077 | STUDY 6: "THE SPECTACLES" · FOUND: in Object 9, in a soft case / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · Spectacles with four lenses, for four eyes, which we have not got. Hypnosis. Find out what they make a person do. (8 paragraphs in all, signed — D.) | dirfiletext.js:172 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1078 | STUDY 7: "THE FRAME" · FOUND: in Object 9, hanging on / the wall, with nothing in it / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A small empty frame, gold-ish, as light as a leaf. A frame with nothing in it is a frame waiting for something to steal. This is the heart of… (10 paragraphs in all, signed — D.) | dirfiletext.js:187 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1079 | STUDY 8: "THE CROWN" · FOUND: in Object 9, on a hook / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A thin silver ring, for wearing on the head. Mind control, plainly. Find out whose minds, and how many at once. (9 paragraphs in all, signed — D.) | dirfiletext.js:204 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1080 | STUDY 9: "THE BOX" · FOUND: in Object 9, tucked in / beside the young one's seat / ORDERED: by the Director / BY: the laboratory (Dr. R. Amari) · A small box, warm, with a lid that will not stay shut. It ticks. It may be a bomb. Open it from behind a wall. (9 paragraphs in all, signed — D.) | dirfiletext.js:220 | a page in the folder, STUDIES ORDERED drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1081 | NIGHT 1, 19██ · FROM THE DESK OF THE DIRECTOR / On the night it came · Tonight something came down out of the sky over the lake and landed in the snow on Butler Field, as neatly as a cup on a saucer, and I was the… (7 paragraphs in all, signed — D.) | dirfiletext.js:241 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1082 | NIGHT 30 · FROM THE DESK OF THE DIRECTOR / On art, and who may have it · I have been thinking about what art is for, which is a thing a director is paid to do and is seldom given the time. (8 paragraphs in all, signed — D.) | dirfiletext.js:255 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1083 | NIGHT 31 · FROM THE DESK OF THE DIRECTOR / On their names · The night guards have started calling the visitors by names. Lou calls the tall one "Your Lordship". Franky calls the small one "Kiddo". This will… (5 paragraphs in all, signed — D.) | dirfiletext.js:270 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1084 | NIGHT 365 · FROM THE DESK OF THE DIRECTOR / The plan, as I understand it · A year. And I have worked it out, step by step, the whole of their plan: (13 paragraphs in all, signed — D.) | dirfiletext.js:282 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1085 | NIGHT ██ · FROM THE DESK OF THE DIRECTOR / The waving · Smudge waved at me tonight. It does this. I went into Observation 2 to show it a picture (for science), and it waved, and I am writing this down… (7 paragraphs in all, signed — D.) | dirfiletext.js:302 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |
| W1086 | NIGHT ██ (LATE) · FROM THE DESK OF THE DIRECTOR / Listening · It called again tonight. It calls every night: five notes, a question. (9 paragraphs in all, signed — D.) | dirfiletext.js:316 | a page in the folder, MY JOURNAL drawer (in the world); whole, in the notebook's clues | STORY | reading it at the Director's files, B-office |  |  | keep as story | open (added with the Director's files 12-09) |

### The noticeboards (2026-12-09)

The cork noticeboards in the back rooms (`src/noticeboards.js`; the words, `src/noticetext.js`): each is drawn with its notes on it (in the world), and read close up in the world when the toy pulls up in front of it and presses the action button (the camera stands in front of the board; left and right go close to each note in turn). Every word on them is story, but the action cards. The owner, 2026-12-09: "The bulletin board is boring, if there is one, I should be able to read it." A word written between tildes (~) is drawn struck through.

| id | text | file:line | channel | class | when it fires | collides with | replacement in the world | action | status |
|---|---|---|---|---|---|---|---|---|---|
| W1141 | {the board's name} · {its first note's heading} · read it | noticeboards.js (near) | action card; READ on glass | CONTROL | the toy pulled up facing a noticeboard |  |  | keep | open (added with the noticeboards 12-09) |
| W1142 | {the board's name} · [The whole board \| {the note close up: its heading, or its first line}] · stop reading | noticeboards.js (near) | action card while reading; CLOSE on glass | CONTROL | a noticeboard being read |  |  | keep | open (added with the noticeboards 12-09) |
| W1143 | [The stores’ noticeboard \| A noticeboard in the stores \| A noticeboard by the racking \| The loading dock’s noticeboard \| The security room’s noticeboard \| The staff noticeboard \| The canteen’s noticeboard \| The office noticeboard \| A noticeboard \| A corridor noticeboard] | noticetext.js BOARDS (title) | the action card (W1141, W1142) | STORY | as W1141 |  |  | keep | open (added with the noticeboards 12-09) |
| W1144 | The stores’ noticeboard: PLEASE RETURN THE PALLET TRUCK / The pallet truck lives HERE, by the racking. / Not in the lift. Not in the café. / Not in the Director’s parking space. / It has wheels so that it can come back. / — Stores · STORE ROTA · DECEMBER / Mon \| Pat \| dust the casts / Tue \| Sam \| count the boxes / Wed \| Pat \| dust the casts again / Thu \| Sam \| count the boxes again (they came out different) / Fri \| whoever lost the bet \| the top shelf · WHERE THINGS LIVE / a plan: racking, racking, crates, statues (GENTLY), kettle, pallet truck (in theory) · Our mouse, again. He has been here longer than some of the crates. / Please do not feed him crackers. Who keeps feeding him crackers? · FOUND IN THE STORE / one red mitten / one bus pass (expired) / one plaster nose. Not ours? Please check the casts. · The ladder is for the TOP shelves. / It is not a lookout tower. / — Health & Safety | noticetext.js:18 | a noticeboard (in the world), the stores (a partition wall in a general store: the north range, the other ranges); read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1145 | A noticeboard in the stores: HANDLE WITH CARE / The statues in the crating frames are plaster casts, waiting to go back to the sculpture store. / Plaster is not a toy. / Please walk round them. / — The Registrar · Stocktake Friday / Count everything once. / If you count it twice, write down the smaller number and stop worrying. / — Sam · Christmas jumper day. Winner: the forklift. / We put the jumper on it. It looked very happy. · LOST / one tape measure, yellow, 5 m / last seen measuring the big crate / if the big crate has it, please ask the big crate to give it back · WHO SWEEPS / Week 1 \| Sam / Week 2 \| Pat / Week 3 \| Jim (Jim says it is always his week) / Week 4 \| Jim · Kettle rules: / 1. Fill it. / 2. Boil it. / 3. Do not boil it empty and blame the mice. | noticetext.js:26 | a noticeboard (in the world), the stores (another board in a general store); read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1146 | A noticeboard by the racking: HOW WE SHELVE / Heavy things at the bottom. / Light things at the top. / Breakable things nowhere near the pallet truck. / — Stores · TEA ROUND / Mon \| Sam \| milk, no sugar / Tue \| Pat \| sugar, no milk / Wed \| Jim \| just hot water, thanks / Thu \| the mouse \| crumbs (we did not ask him) · Sam’s birthday in the stores. / The cake came in a crate marked FRAGILE. It still got squashed. · FOUND BY THE RACKING / one left boot / one right boot (a different boot) / one tiny wheel, very fast-looking · Who keeps moving the ladder? / It was by the racking. / Now it is by the kettle. / — Pat · Crate 14 / It says THIS WAY UP on two sides. / We have stood it on both. / It is still not happy. / — Sam | noticetext.js:34 | a noticeboard (in the world), the stores (another board in a general store); read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1147 | The loading dock’s noticeboard: COURIERS / Ring the bell ONCE. / The bell works. / We heard you the first time. / And the second. And the ninth. / — The dock · DELIVERIES THIS WEEK / Mon 07:30 \| paintings back from a loan / Wed 09:00 \| paper towels (a LOT of paper towels) / Fri 14:00 \| a crate marked THIS WAY UP, upside down · The forklift is twenty! It had a cake. / It did not eat the cake. We did. · The pallet truck is not a go-kart. / Yes, it goes faster downhill. / No, that is not the point. / — The Registrar · FOUND ON THE DOCK / one glove (left) / one sandwich (gone now, sorry) / one very small aerial off a very small car · The dock door sticks / Lift it, then push it. / Do not kick it. That is how it got stuck. / — Jim | noticetext.js:43 | a noticeboard (in the world), the loading dock, the receiving bays; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1148 | The security room’s noticeboard: NOTICE TO ALL NIGHT STAFF / From tonight our new robots will patrol at night. / They do not need tea breaks. / — The Director · Robots don’t need tea breaks. / Robots also can’t MAKE tea. / Just saying. / — L. · NIGHT ROTA / Mon \| Lou (struck out) robots / Tue \| Franky (struck out) robots / Wed \| Lou (struck out) robots / Thu \| Franky (struck out) robots / Fri \| robots (and a mouse, by the look of it) · Lou and Franky’s last night shift. / The cake says THANKS FOR NOTHING, ROBOTS. · FOUND IN THE CONTROL ROOM / one whistle / one torch with no batteries / one battery with no torch / ask Franky · Radio check / Say “over” at the end. / Do not say “over and out”. / It is one or the other. / Over. / — Dave | noticetext.js:52 | a noticeboard (in the world), security control; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1149 | The staff noticeboard: SIGN IN. SIGN OUT. / If you forget, the clock will guess. / The clock is a terrible guesser. / It thinks Pat has worked here since 1953. / — Human resources · Choir practice: Wednesdays in the stairwell. / The echo is free. / All voices welcome. Mostly. · Whose cat is this? / We do not have a museum cat. / It has been in crate 9 since Tuesday and seems very settled. · LOST AND FOUND / LOST: one blue umbrella / FOUND: eleven blue umbrellas / please come and choose yours · Bake sale! / We raised enough for a new kettle. / Thank you, everybody. / Whoever made the green cupcakes: what WAS that? / — Sam · Whoever drew the moustache on the safety poster: / it suits him. It can stay. | noticetext.js:61 | a noticeboard (in the world), the staff entrance, the lockers, the mess rooms, a service corridor; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1150 | The canteen’s noticeboard: THIS WEEK’S MENU / Mon \| soup / Tue \| soup / Wed \| a surprise (soup) / Thu \| soup with croutons (a treat) / Fri \| fish, or soup · PLEASE WASH YOUR MUG / Your mug has been in the sink so long it has its own mug. / — The kitchen · Fridge clear-out on Friday. / Anything left in will be thrown away, or named and adopted. · The summer picnic. / The goose in the middle was not invited. · FOUND UNDER A TABLE / one fork / just the one / it looks lonely · Quiz night, Thursday / Theme: famous paintings. / No looking at the walls. / — Pat | noticetext.js:70 | a noticeboard (in the world), the canteen, the mess rooms; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1151 | The office noticeboard: MEMO: THE DIRECTOR’S CHAIR / Staff are reminded that the Director’s chair is the Director’s chair. / It is not a “spinny chair”. / It does not spin. / Please stop spinning it. / — The Director · The printer on floor 2 is fixed! / (It is not fixed.) · Birthday card for Pat / In my top drawer. Sign it. / Do not eat the sweets taped to it. / I have counted them. / — Sam · MEETING ROOM / Mon 10:00 \| budget (bring biscuits) / Tue 14:00 \| budget again (more biscuits) / Thu 11:00 \| why did the budget go on biscuits · Team photo, summer outing. / The goose has asked for a copy. · FOUND / reading glasses, red / probably yours, if you can’t read this | noticetext.js:79 | a noticeboard (in the world), the offices, the front desks; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1152 | A noticeboard: VISITOR BADGES / Visitors must wear a badge at all times. / The badge must face outwards. / It is not a secret badge. / — Reception · Coffee machine: press the BIG button. / Not the little button. / The little button is for cleaning, and it will clean you. · Lift 2 / Lift 2 is slow. Please wait for it. / Shouting at it does not help. / — The building engineers · Spotted in the post tray at 9 o’clock. / If it is yours, it would like its crumbs back. · LOST / one stapler, red / answers to “Stapler” · A REMINDER / The Director’s portrait in the corridor is to be dusted, not decorated. / The paper hat has been removed. / Twice. / — The Director’s office | noticetext.js:87 | a noticeboard (in the world), the offices, the front desks; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |
| W1153 | A corridor noticeboard: FIRE DOORS / Keep them shut. / Do not prop them open with a mop bucket. / — Facilities · Trolleys: keep left. / Trolley drivers: no racing. / We have seen the skid marks. / — Jim · Wet floor signs / They live in my cupboard. / Not in the middle of the floor “just in case”. / — Jim · The shiniest floor in the building. / Three hours of polishing. Please walk on tiptoe. · THANK YOU / to whoever fixed the flickering light by the lift! / (it is flickering again) · CLEANING / Floors \| Jim / Windows \| Jim / Everything else \| Jim / Thanking Jim \| everybody, please | noticetext.js:96 | a noticeboard (in the world), the service corridors, the goods lift lobbies; read close up | STORY | always, near it; read close up when asked |  |  | keep as story | open (added with the noticeboards 12-09) |

### Cut 2026-12-09 with no row of their own (the owner, 2026-12-09: alerts purged)

The alerts purge cut these too. None had a row above. All are done.

- baserun.js: "Pile-up!", "Shut out!", "Shorted out!", "Buried!", "Flattened!", "Knocked out!" (a robot goes down).
- butlerfield.js: "Second base!", "Third base!" (W062's siblings).
- main.js: `{to.name}.` on getting into a toy; plan.js / eastside.js, under W072: "The courtyard tree. You fit under the
  lowest branches." and "The Columbus Drive entrance. Locked, like the other one." (the places stay in the list, for the
  planting, with no text).
- map.js: "Hop ahead: tap jump at the gap, at a good speed.", "Jump ahead: the arrows leave the floor. Take it at speed.",
  "You are here: {label}.".
- nests.js: the line under each nest's card (`_line`: its `say`, "Page one of a chewed-up file." and the rest, then where the
  next mouse is, or "You have the key to the Director’s desk already." and where the office is), and DESK.say, "The
  whiteboard, here in this office.".
- scavengers.js, at the vent over Sub-level 9: "So that is where they keep it.", "Sub-level 9, from above.", "…The robots are
  still going round it.", "The pedestal is empty.", "The saucer, and the robots dark round it." Only "This vent does not
  open." stays, before Sub-level 9 has been reached.
- specimens.js: "A postcard." / "A postcard. Somebody tried this one.", "It painted you.", "Home.", "It paints what it is shown.".
- toytrack.js: "A toy race track, the length of the room.".
- warminghut.js: "Toasty. The snow on your wheels hisses away." and the drone's lines, and "Warm at last. The stove ticks and pops.".
- topsecret.js: the plate's words, said again as a toast when a shutter opens.
- life/55706-cornelius-allerton.js: "The horse is saddled."; escape/saddledhorse.js: "The saddled horse is home.".
- The escapees' `back` lines are gone from src/escape/*.js (W557 and the rows for each), and with them escapes.js's
  "{Name} is back in its painting.".
| W1090 | Orange track  {t} s [   best {b} s \| (nothing)] | toytrack.js:284 | timer line (k.timer hud), while on the orange track | FEEDBACK | update: a lap under way (this.lap) and the toy on the deck |  |  | keep as feedback | open (added with the drivable track 12-09) |
| W1091 | Orange track  {t} s [  BEST \|    best {b} s] | toytrack.js:771 | timer line, held 3 s | FEEDBACK | _gate: over the start line having gone round by the loop, the south corner, the pretzel and the north corner |  |  | keep as feedback | open (added with the drivable track 12-09) |
| W1092 | ONE LAP | toytrack.js:773 | big callout | FEEDBACK | _gate: the first lap of a game |  |  | keep as feedback | open (added with the drivable track 12-09) |
| W1093 | [DOCK 1 \| DOCK 2 \| TRACK SECTIONS] | toytrackroom.js atlas() | stencilled on the walls of the orange track's room: over the two roller shutters, over the racking | STORY | always (in the world) |  |  | keep | open (added with the loading dock 12-09) |
| W1094 | [TRACK SECTIONS \| LOOPS \| CONNECTORS \| FRAGILE] | toytrackroom.js atlas() | printed on the boxes on the racking and by the half-built length of track | STORY | always (in the world) |  |  | keep | open (added with the loading dock 12-09) |
| W1095 | THIS WAY UP | toytrack.js:99 | printed on the box jump's boxes | STORY | always (in the world) |  |  | keep | open (on the boxes since the track was built, 12-08) |
| W1133 | [Dock 1 \| Dock 2] / A roller shutter. / [roll it up \| roll it down] | trackdock.js near | action card (foot of screen), while at a dock door's control box in the orange track's room; verb OPEN or CLOSE | CONTROL | near: the toy on the floor within 1.25 m of the box, not on the track |  |  | keep | open (added with the worked shutters 12-09) |

## The first two minutes of each run

Each run started from a ?at= jump (or the cold opening) and drove a fixed pattern for about two minutes: forward,
turns, a jump, the USE key, at 1280×720 (and 844×390 for the two phone runs). Every element with text was polled five
times a second. "Two or more up at once" counts the moments when two separate elements had text at the same time. The
jump itself adds a "Jumped to …" toast and a few trophy cards at the start that a real player would not see together.
The cold opening ran slowly headless: its first toasts came at about 222 s of game time, after the entrance-hall cutscene,
and the run ended before driving began.

<details><summary>The cold opening (no ?at, Start pressed): 4 lines, 0 moments with two or more up at once · NO PLAY</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 221.8 | #toast | W A S D or the arrows to drive | W127 |
| 226.0 | #toast | Locked. There is an air vent low in the wall, left of the doors. | W128 |
| 232.6 | #toast | Somebody has left ramps out. And a loop. | W129 |
| 240.0 | #toast | Space to jump. Steer in the air for tricks. | W130 |

</details>

<details><summary>?at=museum &amp;n=20: 22 lines, 19 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.7 | #toast | Jumped to museum: 20 awake. | W619 (jump only) |
| 1.5 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 2.5 | #room | MICHIGAN AVENUE LOBBY |  |
| 3.6 | #room | GALLERY 200 Rodin · Stati · Sullivan |  |
| 4.3 | #toast | A green ? on the map: where to look next. | W525 |
| 4.4 | #placard | Portrait of Mme Lisle and Mme Loubens Hilaire Germain Edgar Degas, c. 1867 E look closer | W300 |
| 5.9 | #trophyToast | TROPHY EARNED Way In |  |
| 10.0 | #toast | A museum map, by the doors. | W273 |
| 13.6 | #placard | Nocturne: Blue and Gold—Southampton Water James McNeill Whistler, 1872 E look closer | W300 |
| 13.8 | #toast | A security robot! Duck behind the coat check till it passes. | W522 |
| 14.9 | #placard | Portrait of Mme Lisle and Mme Loubens Hilaire Germain Edgar Degas, c. 1867 E look closer | W300 |
| 15.1 | #placard | Portrait of Charles Lawrence Hutchinson Julius Gari Melchers, c. 1902 E look closer | W300 |
| 15.3 | #placard | Sorrow Auguste Rodin, Modeled 1882, cast c. 1913–23 E look closer | W300 |
| 15.7 | #placard | Portrait of Charles Lawrence Hutchinson Julius Gari Melchers, c. 1902 E look closer | W300 |
| 16.4 | #placard | Sorrow Auguste Rodin, Modeled 1882, cast c. 1913–23 E look closer | W300 |
| 19.8 | #toast | Light switch by the door. | W143 |
| 27.8 | #trick | 1.3 SECONDS OF AIR | W287 |
| 28.4 | #room | MICHIGAN AVENUE LOBBY |  |
| 28.4 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 30.2 | #room | OUTSIDE It is snowing. |  |
| 58.7 | #trick | 1.3 SECONDS OF AIR | W287 |
| 89.3 | #trick | 1.3 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=museum &amp;n=3: 22 lines, 13 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.7 | #toast | Jumped to museum: 3 awake. | W619 (jump only) |
| 1.5 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 4.3 | #toast | A green ? on the map: where to look next. | W525 |
| 6.4 | #room | MICHIGAN AVENUE LOBBY |  |
| 6.8 | #trophyToast | TROPHY EARNED Way In |  |
| 7.5 | #room | GALLERY 200 Rodin · Stati · Sullivan |  |
| 10.1 | #toast | A museum map, by the doors. | W273 |
| 13.9 | #toast | Light switch by the door. | W143 |
| 14.7 | #placard | Nocturne: Blue and Gold—Southampton Water James McNeill Whistler, 1872 E look closer | W300 |
| 18.7 | #toast | A security robot! Duck behind the coat check till it passes. | W522 |
| 19.6 | #placard | Portrait of Mme Lisle and Mme Loubens Hilaire Germain Edgar Degas, c. 1867 E look closer | W300 |
| 19.8 | #placard | Portrait of Charles Lawrence Hutchinson Julius Gari Melchers, c. 1902 E look closer | W300 |
| 33.6 | #trick | 1.4 SECONDS OF AIR | W287 |
| 55.7 | #room | LOBBY, NORTH SIDE |  |
| 56.4 | #toast | A glowing mouse, right out in the open! Follow it home. | W526 |
| 65.6 | #trick | 1.4 SECONDS OF AIR | W287 |
| 70.6 | #placard | Light switch Lobby, north side · the lights are off E lights on | W511 |
| 70.8 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 87.7 | #room | OUTSIDE It is snowing. |  |
| 97.5 | #trick | 1.4 SECONDS OF AIR | W287 |
| 116.3 | #room | LOBBY, NORTH SIDE |  |
| 119.3 | #room | OUTSIDE It is snowing. |  |

</details>

<details><summary>?at=museum &amp;n=3 · phone 844×390: 23 lines, 16 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.6 | #toast | Jumped to museum: 3 awake. | W619 (jump only) |
| 1.6 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 3.5 | #trick | MICHIGAN AVENUE LOBBY · ALL 1 SEEN |  |
| 3.7 | #placard | Valley of Aosta: Snowstorm, Avalanche, and Thunderstorm Joseph Mallord William Turner, 1836–37 E look closer | W300 |
| 4.4 | #toast | A green ? on the map: where to look next. | W525 |
| 6.2 | #trophyToast | TROPHY EARNED Way In |  |
| 10.2 | #toast | A museum map, by the doors. | W273 |
| 10.8 | #trophyToast | TROPHY EARNED The Whole Room |  |
| 13.9 | #toast | A security robot! Duck behind the coat check till it passes. | W522 |
| 19.7 | #toast | Light switch by the door. | W143 |
| 24.6 | #toast | Lost & Found. Bring back what visitors dropped: 0 of 30 returned. | W125 |
| 26.9 | #trick | 1.3 SECONDS OF AIR | W287 |
| 58.4 | #trick | 1.4 SECONDS OF AIR | W287 |
| 75.6 | #placard | Light switch Michigan Avenue Lobby · the lights are off E lights on | W511 |
| 75.7 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 89.1 | #trick | 1.3 SECONDS OF AIR | W287 |
| 111.4 | #toast | The museum map. Open it to see the whole building. | W122 |
| 111.8 | #placard | Light switch Michigan Avenue Lobby · the lights are off E lights on | W511 |
| 112.4 | #placard | Light switch Michigan Avenue Lobby · the lights are on E lights off | W511 |
| 117.0 | #toast | Lights on. |  |
| 120.6 | #placard | Light switch Michigan Avenue Lobby · the lights are on E lights off | W511 |
| 120.6 | #trick | 1.3 SECONDS OF AIR | W287 |
| 121.6 | #room | OUTSIDE It is snowing. |  |

</details>

<details><summary>?at=sl9 &amp;n=20: 14 lines, 7 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.4 | #toast | Light switch by the door. | W143 |
| 0.4 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 3.8 | #trophyToast | TROPHY EARNED Way In |  |
| 5.0 | #toast | Jumped to sl9: 20 awake. | W619 (jump only) |
| 8.2 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 8.8 | #toast | A green ? on the map: where to look next. | W525 |
| 14.5 | #toast | A blast door, and a card reader. It wants a card. | W664 |
| 32.3 | #trick | 1.3 SECONDS OF AIR | W287 |
| 50.5 | #toast | A whiteboard somebody has left written on. E to read it. | W136 |
| 52.7 | #placard | Light switch Debriefing room · the lights are off E lights on | W511 |
| 56.1 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 63.1 | #trick | 1.3 SECONDS OF AIR | W287 |
| 83.6 | #trophyToast | SECRET 2 OF 123 A monitor left on, a long way down: Outpost Nine |  |
| 94.0 | #trick | 1.3 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=tunnel &amp;n=20: 27 lines, 6 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.1 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.6 | #toast | Jumped to tunnel: 20 awake. | W619 (jump only) |
| 3.0 | #trophyToast | TROPHY EARNED Way In |  |
| 4.2 | #toast | Under the railway, under Columbus Drive. The lights know you are coming. | W683 |
| 7.8 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 10.0 | #toast | A green ? on the map: where to look next. | W525 |
| 18.9 | #trick | LOCKDOWN | W665 |
| 19.3 | #toast | Alarms. Drive! | W653 |
| 25.6 | #toast | Caught. Back to the checkpoint. | W667 |
| 31.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 37.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 42.8 | #trick | 1.3 SECONDS OF AIR | W287 |
| 48.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 54.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 62.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 69.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 74.2 | #trick | 1.4 SECONDS OF AIR | W287 |
| 79.6 | #toast | Caught. Back to the checkpoint. | W667 |
| 86.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 92.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 100.6 | #toast | Caught. Back to the checkpoint. | W667 |
| 104.9 | #trick | 1.2 SECONDS OF AIR | W287 |
| 109.7 | #toast | Caught. Back to the checkpoint. | W667 |
| 116.3 | #toast | Caught. Back to the checkpoint. | W667 |
| 123.3 | #toast | Caught. Back to the checkpoint. | W667 |
| 130.7 | #toast | Caught. Back to the checkpoint. | W667 |
| 135.7 | #trick | 1.4 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=check &amp;n=20: 30 lines, 14 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.2 | #trick | LOCKDOWN | W665 |
| 0.2 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.4 | #toast | Light switch by the door. | W143 |
| 0.6 | #trick | PROJECT GREEN CHEESE | W676 |
| 3.8 | #trophyToast | TROPHY EARNED Way In |  |
| 5.0 | #toast | Jumped to check: 20 awake. | W619 (jump only) |
| 8.5 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 8.7 | #toast | Alarms. Drive! | W653 |
| 11.6 | #toast | Under the railway, under Columbus Drive. The lights know you are coming. | W683 |
| 12.8 | #trophyToast | THE GREEN CHEESE FILE · 4 OF 14 Project Green Cheese |  |
| 13.8 | #placard | Light switch Security checkpoint · the lights are off E lights on | W511 |
| 17.4 | #toast | A green ? on the map: where to look next. | W525 |
| 23.2 | #toast | A base, under Butler Field. The guard on duty has not moved in years. | W685 |
| 25.8 | #trick | 1.3 SECONDS OF AIR | W287 |
| 28.9 | #toast | Caught. Back to the checkpoint. | W667 |
| 31.7 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 56.9 | #trick | 1.3 SECONDS OF AIR | W287 |
| 57.1 | #toast | Caught. Back to the checkpoint. | W667 |
| 66.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 74.6 | #placard | Light switch Security checkpoint · the lights are off E lights on | W511 |
| 75.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 84.3 | #toast | Caught. Back to the checkpoint. | W667 |
| 87.3 | #trick | 1.3 SECONDS OF AIR | W287 |
| 93.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 102.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 105.6 | #room | TUNNEL |  |
| 107.7 | #room | SECURITY CHECKPOINT |  |
| 108.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 117.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 119.0 | #trick | 1.4 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=lab &amp;n=20: 19 lines, 10 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.3 | #trick | LOCKDOWN | W665 |
| 0.3 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.7 | #toast | Jumped to lab: 20 awake. | W619 (jump only) |
| 3.8 | #trophyToast | TROPHY EARNED Way In |  |
| 4.3 | #toast | Alarms. Drive! | W653 |
| 7.0 | #toast | A green ? on the map: where to look next. | W525 |
| 8.2 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 12.8 | #trophyToast | THE GREEN CHEESE FILE · 4 OF 14 Project Green Cheese |  |
| 12.9 | #toast | Shut tight. Something in the lab? | W660 |
| 26.5 | #trick | 1.3 SECONDS OF AIR | W287 |
| 36.4 | #toast | Light switch by the door. | W143 |
| 36.5 | #room | LABORATORY |  |
| 41.1 | #toast | A laboratory. Somebody left in a hurry. | W687 |
| 56.1 | #trick | 1.2 SECONDS OF AIR | W287 |
| 86.6 | #trick | 1.2 SECONDS OF AIR | W287 |
| 97.4 | #room | CONCOURSE |  |
| 97.4 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 108.0 | #room | LABORATORY |  |
| 118.4 | #trick | 1.4 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=crates &amp;n=20: 19 lines, 12 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.2 | #trick | LOCKDOWN | W665 |
| 0.2 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.6 | #toast | Jumped to crates: 20 awake. | W619 (jump only) |
| 3.8 | #trophyToast | TROPHY EARNED Way In |  |
| 4.2 | #toast | Alarms. Drive! | W653 |
| 7.0 | #toast | A green ? on the map: where to look next. | W525 |
| 8.1 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 12.6 | #trophyToast | THE GREEN CHEESE FILE · 4 OF 14 Project Green Cheese |  |
| 12.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 26.9 | #trick | 1.2 SECONDS OF AIR | W287 |
| 55.9 | #placard | Light switch Concourse · the lights are off E lights on | W511 |
| 56.1 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 57.5 | #placard | Light switch Concourse · the lights are off E lights on | W511 |
| 57.5 | #trick | 1.4 SECONDS OF AIR | W287 |
| 59.5 | #room | ROBOT BAY |  |
| 62.7 | #toast | Light switch by the door. | W143 |
| 67.5 | #toast | Robots on their chargers. Most of them are asleep. | W688 |
| 73.3 | #toast | The Light Run: through the arch to start the clock. | W013 |
| 91.3 | #trick | 1.4 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=power &amp;n=20: 14 lines, 8 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.3 | #trick | LOCKDOWN | W665 |
| 0.3 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.7 | #toast | Jumped to power: 20 awake. | W619 (jump only) |
| 3.4 | #trophyToast | TROPHY EARNED Way In |  |
| 4.2 | #toast | Alarms. Drive! | W653 |
| 7.0 | #toast | A green ? on the map: where to look next. | W525 |
| 8.0 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 12.5 | #trophyToast | THE GREEN CHEESE FILE · 4 OF 14 Project Green Cheese |  |
| 16.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 27.4 | #trick | 1.4 SECONDS OF AIR | W287 |
| 46.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 58.0 | #trick | 1.4 SECONDS OF AIR | W287 |
| 78.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 89.2 | #trick | 1.4 SECONDS OF AIR | W287 |

</details>

<details><summary>?at=way &amp;n=20: 27 lines, 12 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.1 | #trick | LOCKDOWN | W665 |
| 0.1 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.6 | #toast | Jumped to way: 20 awake. | W619 (jump only) |
| 3.4 | #trophyToast | TROPHY EARNED Way In |  |
| 4.2 | #toast | Alarms. Drive! | W653 |
| 7.0 | #toast | A green ? on the map: where to look next. | W525 |
| 8.0 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 12.7 | #trophyToast | THE GREEN CHEESE FILE · 4 OF 14 Project Green Cheese |  |
| 12.9 | #toast | Caught. Back to the checkpoint. | W667 |
| 20.3 | #toast | Caught. Back to the checkpoint. | W667 |
| 22.6 | #placard | Light switch Service way · the lights are off E lights on | W511 |
| 22.8 | #toast | A light switch, with a second one at skirting height for people your size. E works it. | W146 |
| 23.6 | #room | CONCOURSE |  |
| 24.1 | #room | SERVICE WAY |  |
| 35.2 | #trick | 1.3 SECONDS OF AIR | W287 |
| 41.4 | #placard | Light switch Service way · the lights are off E lights on | W511 |
| 46.2 | #toast | Caught. Back to the checkpoint. | W667 |
| 52.4 | #toast | Caught. Back to the checkpoint. | W667 |
| 66.4 | #trick | 1.3 SECONDS OF AIR | W287 |
| 85.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 92.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 97.5 | #trick | 1.3 SECONDS OF AIR | W287 |
| 98.5 | #toast | Caught. Back to the checkpoint. | W667 |
| 105.7 | #toast | Caught. Back to the checkpoint. | W667 |
| 112.0 | #toast | Caught. Back to the checkpoint. | W667 |
| 117.8 | #toast | Caught. Back to the checkpoint. | W667 |
| 124.0 | #toast | Caught. Back to the checkpoint. | W667 |

</details>

<details><summary>?at=console &amp;n=20: 15 lines, 10 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.2 | #toast | Light switch by the door. | W143 |
| 0.2 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 3.5 | #trophyToast | TROPHY EARNED Way In |  |
| 4.8 | #toast | Jumped to console: 20 awake. | W619 (jump only) |
| 8.2 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 8.8 | #toast | Five keys. A mouse on top. | W682 |
| 14.5 | #toast | A console with five keys, and a mouse on it. | W693 |
| 20.3 | #toast | A green ? on the map: where to look next. | W525 |
| 25.7 | #trick | 1.3 SECONDS OF AIR | W287 |
| 26.3 | #toast | Oh. Only a mouse. A glowing one, in the big chair. | W684 |
| 55.9 | #trick | 1.3 SECONDS OF AIR | W287 |
| 77.9 | #tones | LEAVE LISTEN. 1 2 3 4 5 |  |
| 78.1 | #toast | Five pads. The craft has something to say. | W722 |
| 78.8 | #tones | LEAVE PHRASE 1 OF 3 · LISTEN 1 2 3 4 5 |  |
| 80.9 | #tones | LEAVE YOUR TURN · 3 NOTES 1 2 3 4 5 | W701 |

</details>

<details><summary>?at=console &amp;n=20 · phone 844×390: 15 lines, 9 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.3 | #toast | Light switch by the door. | W143 |
| 0.3 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 3.9 | #trophyToast | TROPHY EARNED Way In |  |
| 4.9 | #toast | Jumped to console: 20 awake. | W619 (jump only) |
| 8.5 | #trophyToast | TROPHY EARNED Rise and Shine |  |
| 8.7 | #toast | Five keys. A mouse on top. | W682 |
| 14.5 | #toast | A console with five keys, and a mouse on it. | W693 |
| 20.3 | #toast | A green ? on the map: where to look next. | W525 |
| 26.3 | #toast | Oh. Only a mouse. A glowing one, in the big chair. | W684 |
| 26.7 | #trick | 1.3 SECONDS OF AIR | W287 |
| 57.1 | #trick | 1.2 SECONDS OF AIR | W287 |
| 79.7 | #tones | LEAVE LISTEN. 1 2 3 4 5 |  |
| 80.0 | #toast | Five pads. The craft has something to say. | W722 |
| 80.8 | #tones | LEAVE PHRASE 1 OF 3 · LISTEN 1 2 3 4 5 |  |
| 82.6 | #tones | LEAVE YOUR TURN · 3 NOTES 1 2 3 4 5 | W701 |

</details>

<details><summary>?at=space &amp;n=20: 20 lines, 1 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.2 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.2 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer Dri… | W728 |
| 0.9 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The… | W728 |
| 13.9 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The… | W734 |
| 14.5 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT The Moon, ahead. The art is aboard. | W734 |
| 16.9 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The… | W734 |
| 19.4 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The… | W734 |
| 26.7 | #voyage | OVER THE EARTH · NIGHT SIDE Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The… | W734 |
| 43.9 | #voyage | BETWEEN THE EARTH AND THE MOON Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer … | W734 |
| 44.3 | #voyage | BETWEEN THE EARTH AND THE MOON Auto pilot engaged MANUAL CONTROLT The Moon, ahead. The art is aboard. | W734 |
| 46.5 | #voyage | BETWEEN THE EARTH AND THE MOON Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer … | W734 |
| 49.3 | #voyage | BETWEEN THE EARTH AND THE MOON Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer … | W734 |
| 53.7 | #voyage | NEARING THE MOON Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The Moon, ahea… | W734 |
| 57.1 | #voyage | NEARING THE MOON Auto pilot engaged MANUAL CONTROLT Stacks of Wheat (Sunset, Snow Effect) Claude Monet, 1890–91 Elook closer The Moon, ahea… | W734 |
| 72.1 | #voyage | LANDING · LUNAR BASE Auto pilot engaged Lunar Base, ahead. | W750 |
| 80.2 | #voyage | LUNAR BASE Lunar Base, ahead. | W750 |
| 81.3 | #voyage | LUNAR BASE The Moon. Lunar Base, and its museum, waiting. | W753 |
| 89.2 | #voyage | LUNAR BASE The ramp is going down. | W738 |
| 92.6 | #voyage | LUNAR BASE One-sixth gravity. Drive out: the mice will carry the art in. W A S D drive · Space jump (hold it: higher) · R back to the ramp … | W729 |
| 106.6 | #voyage | LUNAR BASE One-sixth gravity. Drive out: the mice will carry the art in. | W731 |

</details>

<details><summary>?at=landed &amp;n=20: 5 lines, 1 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.3 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.3 | #voyage | LUNAR BASE W A S D drive · Space jump (hold it: higher) · R back to the ramp · the mice carry the art · into the dome when you are ready | W729 |
| 0.4 | #voyage | LUNAR BASE Back on the Moon. The mice have the art on their carts. W A S D drive · Space jump (hold it: higher) · R back to the ramp · the … | W729 |
| 13.6 | #voyage | LUNAR BASE Back on the Moon. The mice have the art on their carts. | W736 |
| 32.0 | #voyage | LUNAR BASE One-sixth gravity: a hop here lasts as long as six at home. | W758 |

</details>

<details><summary>?at=opened &amp;n=20: 4 lines, 1 moments with two or more up at once</summary>

| game time (s) | element | text | row |
|---|---|---|---|
| 0.2 | #trophyToast | SECRET 1 OF 121 Sub-level 9 |  |
| 0.2 | #voyage | THE MOON · LUNAR BASE FLY HOME |  |
| 0.3 | #voyage | THE MOON · LUNAR BASE FLY HOME The Museum is Open, and the Moon is yours. | W735 |
| 39.6 | #voyage | THE MOON · LUNAR BASE FLY HOME One-sixth gravity: a hop here lasts as long as six at home. | W758 |

</details>
