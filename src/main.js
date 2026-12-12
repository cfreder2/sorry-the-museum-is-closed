// Sorry, the Museum is Closed. The Art Institute of Chicago, by remote control.
// (Saved games keep the key names they were first given: they are players' saves, and are never renamed.)
// Never draw over a painting: effects go beside, below or in front of a work, in the room, never on the canvas.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FinishPass } from './finish.js';      // tone mapping, the grade, the vignette and the glow, kept off the works (src/finish.js)
import { LOWMEM, keepOnCard, watch, settle, settled } from './budget.js';
import { Streamer } from './stream.js';
import { Baker } from './bake.js';
import { buildPlan, roomAt, confine, onRoof, groundAt, stepLifts, wallAt, outsideShut, stripShut } from './plan.js';
import { outsideScav, ductAt } from './scavplan.js';
import { loadCollection, loadLocalImages, pageUrl, imageUrl } from './collection.js';
import { createMap } from './map.js';
import { Shop } from './shop.js';
import { Paint } from './paint.js';
import { Secrets } from './secrets.js';
import { Simon } from './simon.js';
import { Cinema } from './cinema.js';
import { Piano } from './piano.js';
import { Stage } from './stage.js';
import { Presents } from './presents.js';
import { LiveMirror } from './livemirror.js';
import { Museum } from './museum.js';
import { loadFrames } from './frames.js';
import { FloorMirror } from './reflect.js';
import { Car, Drone } from './vehicles.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Soundtrack } from './soundtrack.js';      // Sub-level 9's theme and the action cue, over the slow chords
import { Race, clockText, ordinal } from './race.js';
import { Props } from './props.js';
import { Poker } from './poker.js';
import { Hockey } from './hockey.js';
import { Telemetry } from './telemetry.js';
import { Opening } from './opening.js';      // the cold open before a new game
import { LoopHud } from './hud.js';           // secrets found and art viewed, in the corner while you play
import { Score } from './score.js';
import { Trophies, toast } from './trophies.js';
import { Garage } from './garage.js';
import { Arcade } from './arcade.js';
import { Heist } from './heist.js';
import { Lights } from './lights.js';
import { Repair } from './repair.js';
import { Whiteboards } from './whiteboards.js';
import { buildSigns } from './signs.js';
import { Secret } from './secret.js';
import { Traffic } from './traffic.js';
import { Loose } from './loose.js';
import { Vending } from './vending.js';
import { Inventory } from './inventory.js';      // chips, the toy's flag and paint, what it carries, your things (I)
import { startFeaturesInTurn, features as FEATURES } from './features.js';
import { startVoyage, testCargo, resumeVoyage, clearVoyage, voyageFinished } from './voyage.js';
import { jump } from './devstart.js';      // ?at=console&n=20: a new game begun at a step of the ending, with n pictures awake (src/devstart.js)      // the finale's flight to the Moon (docs/FINALE.md)
// Things to find and do: each lives in its own file and registers itself with features.js. Import them here.
import './thorne.js';
import './galleries1.js';
import './lostfound.js';
import './mice.js';
import './nests.js';
import './notes.js';
import './menuframe.js';      // the pause menu and the controls hang in a gilt picture frame
import './music.js';
import './latergalleries.js';
import './l2-galleries.js';
import './feature-upstairs.js';
import './parkplay.js';
import './sledhill.js';
import './wingplay.js';
import './rooftops.js';      // the roofs: snowman, vents, the snow wave, skylights, the run, chimneys, vane, telescope, stars, pigeons, kite, rink, bees, solar
import './level3.js';
import './fireworks.js';         // fireworks from the Modern Wing's roof terrace
import './terrace.js';           // what stands on that terrace: three sculptures and a party laid out
import './welcome.js';           // the party is a welcome for visitors from the stars: banners, balloons, cake, the Director's note
import './bridgeplay.js';      // the toy track down the Nichols Bridgeway: a triple loop, a launch off it into the park, rings
import './icefish.js';
import { readingPage, hasReading } from './reading.js';
import './guards.js';
import './staffvent.js';        // the bin yard round the back and the vent down to the staff entrance (src/ventplan.js)
import './lobby.js';
import './giftshop.js';
import './prints.js';      // the back rooms' pictures: real works in their frames (src/furnish.js picture, real)
import './members.js';      // Member Services: its name over the desk, its posters, the light under its lamps (src/memberfit.js)
import './showroom.js';      // the garage in the Museum Shop, the one place toys are changed
import './bookshop.js';          // the books in the shop's south room, and its revolving racks
import './butlerfield.js';
import './parkdress.js';
import './lightshow.js';
import './bandshell.js';        // the band shell on Butler Field, and Snow Ball, the dance game on its stage
import './finale.js';
import './finalelaunch.js';
import './baserun.js';          // the run to the ship: the lockdown, the tunnel's jumps and crash-throughs, the loader (src/baserunplan.js)      // the five notes, the tractor beam and the launch (docs/FINALE.md, phase 3)
import './robotbay.js';          // the robot bay's mouse game: drive a bay robot, zap the wind-up mice let out of their box (after baserun.js)
import './story.js';             // the Green Cheese file: the hooks that lead to all that, and the file that keeps them (after the finale: it reads it)
import './guide.js';             // the guide mouse: runs ahead to where the green ? is, when you seem lost (no words telling you where: src/words.js)
import './racespots.js';         // rival toys waiting about the building and the grounds, each with a course to race them round
import './probe.js';             // the little saucer, back in the entrance hall: herded out and away to the harbour light, and the keeper's log there
import './officepc.js';          // the office computers: each office's one desk with a screen, logged in (mail, a note)
import './boilerroom.js';        // the boiler room at work: firebox, gauge, the pressure valve and its steam
import './specimens.js';         // the two visitors in their cylinders on Sub-level 9, the pictures they paint, the postcards shown to one
import './dirfiles.js';          // the Director's files in his office in the base: three drawers, read on the board on top (the owner, 2026-12-09)
import './topsecret.js';         // TOP SECRET shutters on Sub-level 9 and in the base: E rolls one up, and behind the glass, what the Director studies them with
import './secdesk.js';           // the computers in the security control rooms: a terminal, the robot tracker, a donut game
import './shelves.js';           // shelving in a store that can be knocked over, and everything on it (src/shelfplan.js)
import './carts.js';             // what is on wheels in that store, and its crates and pallets: pushed about (src/carts.js)
import './statuefall.js';        // the statues in their crating frames in the stores: rocked, knocked over, broken (the owner, 2026-12-09)
import './noticeboards.js';      // the noticeboards in the back rooms, with notes on them to read (src/noticetext.js; the owner, 2026-12-09)
import './toytrack.js';          // the orange track in the Railway-side range: loop, pretzel, boosters, the box and glass jumps, the chrome skull (src/toytrackplan.js)
import { lifeOf } from './paintlife.js';      // (telemetry: was a look at a living work long enough to see it come alive)
import './life/index.js';        // paintings that come alive while you look at them (src/paintlife.js, docs/PAINTING-ANIMATIONS.md)
import './escapes.js';           // what gets out of a living painting and wanders the building till it is sent or led home (docs/ESCAPES.md)
import './systems.js';           // the building's systems, for the control room: sprinklers, the fire test, lights, lifts, doors, the PA (after guards.js: it takes robots over)
import './hydrants.js';         // fire hydrants that shear off when hit hard, and the jet that freezes into a fountain over the stub
import './entry.js';             // the first time in: a saucer found scanning the picture in the entrance hall, and the robot that sees it off (after guards.js, probe.js and the paintings: it uses all three)
import './greenlamp.js';         // the living works asleep, found by looking: the saucer gives the headlamp its green, and the lamp wakes them (after the paintings and the probe)
import './twenty.js';            // the twenty the craft takes, in the visitors' numerals: the HUD's row, the walls, the map (after the green lamp)
import './scavengers.js';        // a wrecked robot in Gallery 227, three mice at it, and the duct they leave by, down to a vent over Sub-level 9 (src/scavplan.js; after guards.js, mice.js and the story)
import './vaultguard.js';        // the three robots that march round the saucer on Sub-level 9, and take whoever comes for it (after guards.js)
import './robotctl.js';          // robot patrol control, in the security control rooms: SHUT DOWN ROBOTS (after guards.js, secdesk.js and vaultguard.js)
import './staffnotes.js';        // Jim the Janitor's note and Dave's, about the robots and their off switch (after scavengers.js and robotctl.js: it stands them beside both)
import { ROOM, rowSVG, countParts } from './glyphs.js';
import './exhibits-egypt.js';      // the hands-on exhibits in the Egyptian rooms (src/exhibits.js, docs/EXHIBITS.md): after everything dealt, which they must not move
import './exhibits-africa.js';     // and those in Gallery 227: brass casting, the talking drum, kente (clear of the scavengers' corner: after scavengers.js)
import { lessons } from './learned.js';
import { clues, forgetClues, bindClues, KINDS as CLUE_KINDS } from './cluelog.js';      // the notebook's clue log
import { scrapbookPage } from './scrapbook.js';      // ...and its Clues page, each clue drawn as it looked (after every feature: it draws with their drawers)
import { createWords, undirected } from './words.js';      // ONE channel for every line said on the screen: one at a time, read before replaced, no directions (src/words.js)
import { controlsCard } from './controlscard.js';      // the controls, drawn: the card at the start of a new game and the Controls screen
import { frameLife } from './lookframe.js';      // where a look at a living work stands: the whole work and its show in view
import { Seal } from './seal.js';        // nothing of the world above drawn while shut in down below      // what was learned at them, for the notebook
import './look.js';              // the look pass over the finished world: the snow's drifts, soft shadows under what moves (last: src/finish.js)

const $ = id => document.getElementById(id);
const canvas = $('view');
const params = new URLSearchParams(location.search);
const CULL = !params.has('nocull');      // what cannot be seen from where the camera is is not drawn: src/visible.js, data/pvs.json (tools/dev/pvs.mjs). On everywhere, phones too (it shares the layers with the streamer, src/stream.js); ?nocull turns it off. (?cull=table: the table alone, as before the walk through the doors; ?cull=portal: the floor's reflection culled too, not yet trusted.)

// ------------------------------------------------------------------ stage ---

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
keepOnCard(renderer);      // (a phone lets go of a canvas painted once when it is on the graphics card; with ?onecopy, of fixed vertices too. budget.js)
// If the graphics card is lost (a phone letting go, a driver reset, a GPU process killed), the page is loaded again when it
// is given back, from where it was saved (every few seconds of play). What a phone holds only on the card is gone with it
// (before, every frame after it threw), and elsewhere three's own restore left a black screen: its shaders no longer
// validated and its textures would not refill (the linux desktop build, .250).
canvas.addEventListener('webglcontextrestored', () => location.reload());
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03040a);
scene.fog = new THREE.FogExp2(0x060912, 0.0055);
scene.add(new THREE.HemisphereLight(0x8ea6dc, 0x2a2018, 0.42));
const camera = new THREE.PerspectiveCamera(72, 1, 0.03, 1400);
camera.position.set(8, 0.5, -2);

const mirror = new FloorMirror(0.5);
// For finding out on a phone what the graphics card is spending its frame on (its time is not in the frame counter: Safari
// draws in a process of its own, and a frame it has no time for is dropped without the game knowing). Each takes one cost
// away, from the start, for the whole visit: ?nomirror (the floors' reflection, a second drawing of the world), ?noglow,
// ?msaa=0|2|4 (the smoothing of edges; 4 as usual), ?pr=1|1.25|1.5 (pixels drawn per screen pixel; 1.75 at most as usual).
// What is in force is shown beside the frame counter.
const TRY = { nomirror: params.has('nomirror'), noglow: params.has('noglow'), msaa: params.has('msaa') ? Math.max(0, Math.min(8, +params.get('msaa') || 0)) : null, pr: params.has('pr') ? Math.max(0.5, Math.min(3, +params.get('pr') || 1)) : null };
// Waiting for the graphics card. Safari draws in a process of its own: the game hands it a frame and goes on, and a frame
// the card has not finished in time is dropped from the screen, with nothing in the game the wiser (the counter said 60
// while the opening's flight stood still and leapt). So at the end of the frame one pixel is read back, which waits until
// the card is done: no frame is dropped behind the game's back, the counter shows what a frame really costs, and the
// slow machine's governor sees it too. It costs the overlap of the two (a little speed), so by default only during a new
// game's opening on a phone, where a leap is worst. ?sync: always; ?nosync: never.
TRY.sync = params.has('nosync') ? 'never' : params.has('sync') ? 'always' : 'opening';
const _px = new Uint8Array(4);
function waitForCard() { if (TRY.sync === 'never' || !(TRY.sync === 'always' || (LOWMEM && G.state === 'opening'))) return; try { const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); } catch { /* not this frame */ } }
TRY.label = [TRY.sync === 'always' && 'sync', TRY.sync === 'never' && 'no sync', TRY.nomirror && 'no reflection', TRY.noglow && 'no glow', TRY.msaa != null && 'msaa ' + TRY.msaa, TRY.pr && 'pr ' + TRY.pr].filter(Boolean).join(' · ');
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: TRY.msaa != null ? TRY.msaa : 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.85, 0.2, 1.0);      // tight: the glow hugs what is bright, no smear
// A pixel that is not a number (a shader's pow of a hair below zero, an additive pile past half-float's 65504) went into the
// glow and was blurred out over its smaller levels into a black square, a frame or two at a time (the owner, 2026-12-09:
// "a black square flickers on the screen for a frame or 2" by the visitors' jars). Nothing that is not a finite number goes
// in now, and nothing brighter than 64. (Tested by its bits: fast maths may take x != x and isnan away.)
{ const m = bloom.materialHighPassFilter, at = 'vec4 texel = texture2D( tDiffuse, vUv );';
  if (m.fragmentShader.includes(at)) { m.fragmentShader = m.fragmentShader.replace(at, at + ' if (any(equal(floatBitsToUint(texel) & 0x7f800000u, uvec4(0x7f800000u)))) texel = vec4(0.0); texel.rgb = min(texel.rgb, vec3(64.0));'); m.needsUpdate = true; } }
if (TRY.noglow) bloom.enabled = false;
composer.addPass(bloom);
const finish = new FinishPass(bloom);
composer.addPass(finish);

// What a slow machine has been let off (govern, below): sharpness (soft), the glow, the floor's reflection, in `order` as they
// were given up (step is how many, for the readouts). busy: the frame function's own milliseconds, smoothed.
const quality = { step: 0, slow: 0, since: 0, fast: 0, wait: 12, gave: -99, busy: 0, soft: false, glow: true, floor: true, order: [] };
function resize() {
  // (A window that changes size, or goes full screen, does not give the sharpness back: only govern does.)
  const w = innerWidth, h = innerHeight, pr = quality.pr || TRY.pr || (quality.soft ? 1 : Math.min(devicePixelRatio || 1, 1.75));      // (quality.pr: set by hand from ?perf; TRY.pr from the address)
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  if (quality.soft) mirror.setSize(w * 0.8, h * 0.8); else mirror.setSize(w * pr, h * pr);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------- game ---

const input = new Input(canvas);
const sound = new Sound();
const soundtrack = new Soundtrack(sound);      // (G.soundtrack.action(key, level) / calm(key): the run to the ship asks for the action cue)
input.onGesture = () => sound.unlock();

// Settings, kept between visits. Reduced motion starts off everywhere, whatever the system says (the owner: always off; a
// phone set to reduce motion was given three still pictures for the opening's flight). It is still in the settings, to switch on.
const SETTINGS = 'after-hours.settings';
const set = { master: 0.8, motor: 0.5, music: 0.8, reduce: false, slowmo: true, big: false, hold: false, mirror: true, stats: true, gallerymusic: true, guards: true, escapes: true, gentle1: true, gentle: true,
  autogo: matchMedia('(pointer: coarse)').matches, assist: matchMedia('(pointer: coarse)').matches };      // on a phone the car drives itself and is helped round corners, unless switched off
try { Object.assign(set, JSON.parse(localStorage.getItem(SETTINGS) || '{}')); } catch { /* no storage */ }
if (!set.motion2) { set.reduce = false; set.motion2 = true; try { localStorage.setItem(SETTINGS, JSON.stringify(set)); } catch { /* fine */ } }      // (once: it was saved as on wherever the system asked for it; from now on only the player's own switch turns it on)
if (!set.steer2) { set.gentle = true; set.gentle1 = true; set.steer2 = true; try { localStorage.setItem(SETTINGS, JSON.stringify(set)); } catch { /* fine */ } }      // (once, 2026-12-06: every car steers gently as it comes, for those who had played before too; Settings, Driving, to switch it off)
for (const k of ['master', 'motor', 'music']) if (!(typeof set[k] === 'number' && set[k] >= 0 && set[k] <= 1)) set[k] = k === 'motor' ? 0.5 : 0.8;      // (a volume that is not a number stopped the sound being built, and then threw every frame)

const G = {
  set,
  state: 'loading', mode: 'explore', toy: 'car', view: 'chase',      // (Explore is the only mode: the races are found in the world, src/racespots.js)
  get racing() { return !!(this.race && this.race.active); },        // a race is being run, and the player is in it
  t: 0, plan: null, museum: null, race: null, car: null, drone: null, vehicle: null,
  roomId: null, facing: null, study: null, camYaw: 0, lampOn: false,
  seen: [], told: new Set(), allLit: false, perched: new Set(), perchTotal: 0,
  input, sound, camera, renderer, scene, mirror, settled,
};
const BUILD = '2026.12.12.252';          // the version: kept on every session and event recorded, so the numbers can be told apart. Bump it with every publish.
const tm = G.tm = new Telemetry({ build: BUILD });
tm.allowed = set.stats !== false; tm.open();      // a page opened: counted from the loading screen on, so leaving before Start is seen too
$('build').textContent = 'Version ' + BUILD;                 // on the title screen, so anybody can say which one they are looking at
// The test handle. Anything that reaches for it is not a person playing, and the telemetry is told so.
G.soundtrack = soundtrack;
Object.defineProperty(window, '__ah', { configurable: true, get() { tm.handleTouched = true; return G; } });
try { const s = JSON.parse(localStorage.getItem('after-hours.seen') || '[]'); if (Array.isArray(s)) G.seen = s.filter(w => w && typeof w === 'object' && w.id != null); } catch { /* no storage */ }      // (only what note() writes: a record of another shape threw at every look, and in the notebook)
bindClues(() => G.plan, () => G.roomId);      // (the clue log names the room a clue was read in)

// ---- art score, trophies and the garage (score.js, trophies.js, garage.js) ----
const note = w => { if (G.seen.some(s => s.id === w.id)) return; G.seen.push({ id: w.id, t: w.t, a: w.a, img: w.img }); try { localStorage.setItem('after-hours.seen', JSON.stringify(G.seen)); } catch { /* fine */ } };      // into the notebook
const score = G.score = new Score({
  tm,
  // A Stunt Look has caught a work: it is seen, lit and noted, like any other look.
  onCatch: art => { if (G.vehicle && G.vehicle.kind === 'car' && G.vehicle.air) slow.caught = art; if (art.wakeAt < 0) { art.wakeAt = G.museum.time; G.museum._waking.add(art); } G.museum.see(art); note(art.work); sound.gate(); },
  onCall: (c, big) => stuntCall(c, big),
});
const trophies = G.trophies = new Trophies();
// Standing in front of a thing to use it: the camera goes to it as it does to a painting (src/stage.js).
const stage = G.stage = new Stage(camera, on => { if (G.vehicle) { G.vehicle.group.visible = !on; G.car.shadow.visible = !on && G.vehicle.kind === 'car'; G.drone.shadow.visible = !on && G.vehicle.kind === 'drone'; } });
// Secrets: everything in the building that is not a room or a picture. Each one found is counted (src/secrets.js).
const secrets = G.secrets = new Secrets({ onFind: f => { toast({ head: `Secret ${f.count} of ${f.total}`, name: f.name, sound: () => sound.lap() }); tm.event('secret', f.id); } });
const garage = G.garage = new Garage();
const inv = new Inventory(G, garage);
trophies.onEarn = t => { toast({ tier: t.tier, head: t.tier === 'platinum' ? 'Platinum trophy earned' : 'Trophy earned', name: t.name, sound: () => (t.tier === 'platinum' ? sound.finish() : sound.perfect()), hold: t.tier === 'platinum' ? 6500 : 4200 }); tm.event('trophy', t.id, { tier: t.tier }); };
garage.onUnlock = v => { toast({ head: 'New toy', name: v.name, sound: () => sound.lap() }); tm.event('unlock', v.id); };      // (V or the inventory switches to it anywhere; it is parked in the shop's garage too: src/showroom.js)
function stuntCall(c, big) {
  const el = $('stunt');
  el.querySelector('.h').textContent = c.head + (c.tags ? '  \u00b7  ' + c.tags : '');
  el.querySelector('.t').textContent = c.title;
  el.querySelector('.p').textContent = c.pts ? '+' + c.pts.toLocaleString() : '';
  el.classList.remove('on', 'landed'); void el.offsetWidth; el.classList.add('on'); el.classList.toggle('landed', !!big);
  // Put away once it has been shown: left 'on', it would play again whenever the HUD comes back (after a look
  // closer), and with Reduce motion it would never go at all.
  clearTimeout(stuntCall.t); stuntCall.t = setTimeout(stuntDone, big ? 3400 : 2600);
  if (big) sound.lap();
}
function stuntDone() { clearTimeout(stuntCall.t); $('stunt').classList.remove('on', 'landed'); }
// Twice a second: has anything been earned, has anything unlocked?
function progress(quiet) {
  if (!G.museum || !G.vehicle) return;
  if (!quiet) trophies.check(trophies.snap(G, score));
  garage.check(score.looked, trophies.ids, quiet);      // toys unlock by works looked at closely, not by works driven past
}
// While the trophies are up the keys are theirs: nothing reaches the menu or the game underneath, and Esc shuts them.
addEventListener('keydown', e => { if (!trophies.isOpen) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); trophies.close(); } }, true);

const camLook = new THREE.Vector3(60, 5, 120);
const want = new THREE.Vector3();
const tmp = new THREE.Vector3();
const angDiff = (a, b) => { const d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); };

// The loading screen's bar. Each step is shown before the work behind it starts, so the screen gets a frame in between.
// While a step's work runs, the bar creeps on towards `to` (short of the next step) by itself: an animation the browser
// keeps playing off the main thread, so the bar never stands still even while a long step holds the page. (There was a
// light running along it as well, the length of the bar again and again: it read as a bar filling up and starting over.)
// The first BOOT_SHARE of the bar is the game's files arriving (index.html counts them in before this file runs); the steps
// here fill the rest, each step's per cent taken as a share of what is left, so it is one bar from empty to full.
const BOOT_SHARE = 40;
let barAt = 0, barAnim = null;
function loading(pct, step, to = pct) {
  const el = $('loading'); if (!el) return Promise.resolve();
  if (window.__bootBar) { try { window.__bootBar.disconnect(); } catch { /* gone */ } window.__bootBar = null; }
  const share = p => (p >= 100 ? 100 : BOOT_SHARE + p * (100 - BOOT_SHARE) / 100); pct = share(pct); to = share(to);
  const fill = $('lfill');
  let now = barAt; try { const m = new DOMMatrixReadOnly(getComputedStyle(fill).transform).a; if (m >= 0 && m <= 1) now = m; } catch { /* not read: from the last step */ }
  const a = Math.max(barAt, now, pct / 100), b = Math.max(a, Math.min(to, 99.5) / 100), end = pct >= 100 ? 1 : b;
  if (barAnim) barAnim.cancel();
  fill.style.transform = `scaleX(${end})`; el.querySelector('.lbar').setAttribute('aria-valuenow', Math.round(pct));
  if (fill.animate && !set.reduce) {
    fill.style.transition = 'none';                     // (the CSS one is only for a browser without this)
    barAnim = fill.animate(pct >= 100 || b <= a ? [{ transform: `scaleX(${now})` }, { transform: `scaleX(${end})` }]
      : [{ transform: `scaleX(${now})`, easing: 'ease-out' }, { transform: `scaleX(${a})`, offset: 0.06, easing: 'cubic-bezier(.15,.6,.35,1)' }, { transform: `scaleX(${end})` }],
    { duration: pct >= 100 || b <= a ? 350 : 5000, fill: 'forwards' });
  }
  barAt = a;
  if (step) $('lstep').textContent = step;
  if (pct >= 100) { el.classList.add('done'); setTimeout(() => { el.hidden = true; }, 900); return Promise.resolve(); }
  // (A frame, so the bar is seen to move; or a tenth of a second, whichever comes first: a tab in the background is given no frames, and the loading stood still until it was looked at again.)
  return new Promise(r => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 100); });
}

// Everything the scene will draw with, made ready behind the loading screen, so the first frame drawn is not the one
// that pays for it: the shaders compiled (in parallel, where the browser can: KHR_parallel_shader_compile) as they
// will be drawn, into a target rather than the screen; and every texture sent to the graphics card, a few at a time.
async function prepare(from, to, step) {
  // Not on a phone: there, sending every texture and compiling every shader at once is the very peak that kills the page
  // as the bar reaches the end. What is in view is made ready when it is first drawn, and the rest when you get to it.
  if (LOWMEM) { await loading(to, step, to); return; }
  const was = renderer.getRenderTarget();
  renderer.setRenderTarget(composer.readBuffer);
  let compiled = null;
  try { compiled = renderer.compileAsync(scene, camera); } catch (e) { console.warn('compile', e); }
  renderer.setRenderTarget(was);
  const tex = new Set();
  const take = v => { if (v && v.isTexture && !v.isRenderTargetTexture && !v.isVideoTexture) tex.add(v); };
  scene.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { for (const k in m) take(m[k]); if (m.uniforms) for (const k in m.uniforms) take(m.uniforms[k] && m.uniforms[k].value); } });
  const list = [...tex]; let t = performance.now(), i = 0;
  for (const tx of list) {
    const im = tx.image; try { if (tx.version > 0 && im && im.complete !== false) renderer.initTexture(tx); } catch { /* sent when first drawn, then */ }
    if (++i < list.length && performance.now() - t > 30) { await loading(from + (to - from) * 0.5 * i / list.length, step, to); t = performance.now(); }
  }
  if (compiled) { await loading(from + (to - from) * 0.5, step, to); await Promise.race([compiled.catch(() => {}), new Promise(r => setTimeout(r, 8000))]); }
}

// Something built while the game is being played (one of the park's features on a phone: src/features.js, k.ready) has its
// shaders compiled before it is shown: as they will be drawn (into the composer's buffer, not the screen), and in the
// browser's own time. The promise is kept when they are ready.
// (Everything that warms its own shaders should come here: compiled with no target set, a shader is made for the screen,
// with the tone mapping in it, which the game never draws with; the probe, the entry and the living pictures did that,
// and paid for each shader twice, the second time in the frame it was first shown.)
// Compiled is not all of it. The first time three.js draws with a shader it asks the graphics side about it (its log and
// its uniforms: a round trip that waits for everything sent before it), and a picture is first sent up when it is first
// drawn. So a show's first frame sent up its pictures (and made their smaller sizes), then waited on that question for
// all of it to be done: 90-110 ms, on the Customs House, in the floor's reflection, which is drawn first. Both are done
// here instead, once the shaders are ready, about 3 ms of it a drawn frame: the questions first (nothing of ours queued
// in front of them), then the pictures, including those a shader patch hands in (found among its compiled uniforms).
// The promise is kept when it is all done.
G.warm = o => {
  const was = renderer.getRenderTarget(); let mats = null; renderer.setRenderTarget(composer.readBuffer); if (G.lampSlot) G.lampSlot();
  try { mats = renderer.compile(o, camera, scene); } catch (e) { console.warn('compile', e); }
  renderer.setRenderTarget(was);
  if (!mats || !mats.size) return Promise.resolve();
  return new Promise(done => {
    const P = renderer.properties, progs = [], tex = new Set(); let pi = 0, list = null, ti = 0;
    for (const m of mats) { const ps = P.get(m).programs; if (ps) for (const q of ps.values()) progs.push(q); }      // (a two-sided see-through material has two)
    const take = v => { if (Array.isArray(v)) { for (const x of v) take(x); return; } if (v && v.isTexture && !v.isRenderTargetTexture && !v.isVideoTexture && v.version > 0 && v.image && v.image.complete !== false && !P.get(v).__webglTexture) tex.add(v); };
    const step = () => {
      try {
        if (progs.some(q => q.program && !q.isReady())) { setTimeout(step, 10); return; }
        const t0 = performance.now();
        while (pi < progs.length && performance.now() - t0 < 3) { const q = progs[pi++]; if (q.program) { q.getUniforms(); q.getAttributes(); } }
        if (pi < progs.length) { requestAnimationFrame(() => setTimeout(step, 0)); return; }
        if (!list) { for (const m of mats) { for (const k in m) take(m[k]); const U = P.get(m).uniforms; if (U) for (const k in U) take(U[k] && U[k].value); } list = [...tex]; }
        while (list && ti < list.length && performance.now() - t0 < 3) renderer.initTexture(list[ti++]);
        if (!list || ti < list.length) { requestAnimationFrame(() => setTimeout(step, 0)); return; }      // (one step a drawn frame: steps queued as tasks run back to back, all in one frame)
      } catch (e) { console.warn('warm', e); }
      done(o);
    };
    step();
  });
};

async function boot() {
  await loading(8, 'Seeing the last visitors out');
  // The hang is always the saved copy (src/collection.js); ?remote ignores any offline image copy, which is only looked for when run locally.
  // The desktop builds (app://museum/) carry every picture and never go to the museum's server for one.
  const app = location.protocol === 'app:';
  const local = app || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || params.has('local');
  const [collection] = await Promise.all([loadCollection(), local && (app || !params.has('remote')) ? loadLocalImages(app) : null, loadFrames()]);      // (loadFrames: which frame each work hangs in, data/frames.json)
  await loading(30, 'Walking the galleries', 40);
  const plan = G.plan = buildPlan();
  await loading(42, 'Pulling down the blinds', 46);
  G.collection = collection;
  // The building goes up a part at a time, with a step of the bar for each. (G.museum is only set once it all stands.)
  const museum = new Museum(plan, collection, mirror, renderer.capabilities.getMaxAnisotropy(), true);
  for (const [pct, to, step] of [[47, 54, 'Clearing snow from the steps'], [55, 57, 'Covering the sculpture court'], [58, 64, 'Straightening the frames'], [65, 71, 'Stacking the chairs'], [72, 76, 'Putting the ramps away']]) {
    if (!museum.buildNext()) break;
    await loading(pct, step, to);
  }
  while (museum.buildNext());
  G.museum = museum;
  G.museum.renderer = renderer;
  scene.add(G.museum.group);
  G.museum.onWake = art => sound.lamp(art);
  G.museum.onRoomLit = () => sound.roomChord();
  // Art is the point. Each work seen counts, each room finished is announced.
  G.museum.onSeen = (art, st, complete) => {
    if (G.state !== 'play' && G.state !== 'study') return;
    sound.seen();
    if (complete) {
      const r = st.room, name = r.kind === 'hall' ? 'GRIFFIN COURT' : r.kind === 'corridor' ? 'GALLERY 11' : r.gallery.replace(/^Galleries /, 'Gallery ').toUpperCase();
      callout(`${name} \u00b7 ALL ${st.arts.length} SEEN`); sound.finish();
    }
    if (G.museum.seenCount === G.museum.arts.length) say('You have seen every work on view tonight.', 2, 10);
  };
  await loading(77, 'Locking the front doors', 80);
  G.perchTotal = new Set(plan.surfaces.filter(q => q.perch).map(q => q.perch + '@' + Math.round(q.x0) + ',' + Math.round(q.z0))).size;

  G.car = new Car(plan);
  G.drone = new Drone(plan);
  garage.toys = { car: G.car, drone: G.drone }; garage.recoat();      // whatever colour was last sprayed on it (vending.js)
  scene.add(G.car.group, G.car.shadow, G.drone.group, G.drone.shadow);
  // One real lamp, moved to whichever toy is in use, so swapping never recompiles a shader.
  G.lamp = G.car.lamp; G.lamp.intensity = G.lampOn ? 70 : 0;       // the headlamp starts switched off
  G.drone.group.remove(G.drone.lamp, G.drone.lamp.target);
  // And its place among the lights kept while the toy is put away. Hidden with the toy (a look, the stage, the poker table),
  // the scene had one spotlight fewer, and three.js made every shader in view again for the new count: the first look of a
  // game stood still for over half a second (106 shaders at once, 2026-12-06), and the first look in each new room again
  // for its own. A stand-in with no light in it takes the lamp's place whenever the lamp is not drawn, so the count never
  // changes and nothing looks any different.
  { const slot = new THREE.SpotLight(0xffffff, 0); slot.name = 'lamp slot'; slot.visible = false; scene.add(slot);
    G.lampSlot = () => { let o = G.lamp; while (o && o !== scene && o.visible) o = o.parent; slot.visible = o !== scene; };
    const before = scene.onBeforeRender; scene.onBeforeRender = function (...a) { G.lampSlot(); return before.apply(this, a); }; }
  G.race = new Race(scene, plan);
  G.props = new Props(plan);
  scene.add(G.props.group);
  await loading(81, 'Turning down the lights', 83);
  G.poker = new Poker(G.museum, plan, sound);
  // The colour pedestal in Griffin Court: five patterns right and the roof lets go (src/simon.js).
  // The screens in the auditoriums and lecture rooms, and what is showing on them (src/cinema.js).
  G.cinema = new Cinema(G, { museum: G.museum, plan, sound, stage, resume: () => act('resume'), onWatch: () => { secrets.find('cinema'); tm.event('cinema'); } });
  if (G.cinema.screens.length) secrets.add('cinema', 'The late showing');
  G.simon = new Simon(G, { museum: G.museum, plan, sound, stage, resume: () => act('resume'), calm: () => set.reduce, onWin: () => { callout('THE ROOF LETS GO'); tm.event('simon'); } });
  G.piano = new Piano(G, { museum: G.museum, plan, sound, stage, camera, secrets, resume: () => act('resume'), onPlay: () => tm.event('piano') });      // the grands in the recital rooms can be played (src/piano.js)
  // Your own picture: an easel in a studio, and the frame in the lobby it hangs in (src/paint.js).
  G.paint = new Paint(G, { museum: G.museum, plan, stage, resume: () => act('resume'), say, onHang: () => { tm.event('paint'); if (G.nav && G.nav.target && G.nav.target.paint) G.nav.clear(); } });
  // The stall beside the card table: two toys for sale, for chips won at it (src/shop.js).
  G.shop = new Shop(G, { museum: G.museum, plan, garage, poker: G.poker, sound, stage, resume: () => act('resume'), thumb: id => garage.thumbs[id],
    onBuy: v => { tm.event('buy', v.id); } });      // (a toy bought is parked in the garage, in the Museum Shop, and changed into there: src/showroom.js)
  await loading(84, 'Closing the café', 85);
  // The café: furniture that can be knocked about (src/loose.js), and the machines that sell paint (src/vending.js).
  G.loose = new Loose(G.museum, plan, sound); scene.add(G.loose.group);
  if (G.warm) Promise.resolve(G.warm(G.loose.group)).catch(() => {});      // (a room's furniture is one BatchedMesh, a shader of its own: compiled now, not on the way in)
  G.vending = new Vending(G, { museum: G.museum, plan, garage, poker: G.poker, sound, stage, resume: () => act('resume'), callout, secrets, trophies, onBuy: p => tm.event('paint-can', p.id) });
  if (G.vending.list.length) secrets.add('vending', 'The vending machines');
  G.hockey = new Hockey(G.museum, plan, sound);
  G.hockey.onEvent = (text, kind) => { if (text && /^GOAL|^YOU WIN/.test(text)) trophies.flag('goal'); if (text && /^YOU WIN/.test(text)) trophies.flag('pond'); if (text) { callout(text); tm.event('hockey', null, { you: G.hockey.you, bot: G.hockey.bot }); } else if (kind === 'wake') say('First to five.', 0, 6); else if (kind === 'left') say('The game is off.', 0, 4); };
  G.arcade = new Arcade(G.museum, plan, sound);            // the monitors with games on them (src/arcade.js)
  G.heist = new Heist(G, { say, callout });                // the button in the security control room (src/heist.js)
  // The parcels under the tree can be opened (src/presents.js): the Candy Cane Express, a flag, chips, and coal.
  G.presents = new Presents(G, { museum: G.museum, plan, garage, poker: G.poker, score, sound, say, callout, secrets });
  secrets.add('presents', 'The parcels under the tree');
  G.traffic = new Traffic(G.museum, plan);                 // cars, a bus, and the lights they stop at (src/traffic.js)
  if (plan.lakefront) secrets.add('harbour', 'Fly out to the light at the end of the breakwater');
  G.signs = buildSigns(G.museum, plan);                    // the plaques over the doors of the restroom blocks (src/signs.js)
  G.boards = new Whiteboards(G.museum, plan);              // the whiteboards the staff have left written on (src/whiteboards.js)
  G.secret = new Secret(G, { say, callout, endStudy: () => endStudy(true), trophies, boards: G.boards, canvas });      // and what one of them is about (src/secret.js)
  addEventListener('museum:board', e => { if (e.detail && e.detail.read >= 5) trophies.flag('boards'); });
  // What counts as a secret. (Anything added later, by anything, raises the total.)
  secrets.add('poker', 'The card game on the roof').add('dogs', 'A Friend in Need, on its easel').add('stall', 'The toy stall').add('hockey', 'The hockey pond')
    .add('heist', 'The big red button').add('easel', 'The easel in the studio').add('simon', 'The colour pedestal');
  for (const it of G.arcade.list) { if (it.bonus) continue; secrets.add('arcade:' + it.id, `A monitor left on: ${it.Game.title || it.id}`); if (G.arcade.found.has(it.id)) secrets.found.add('arcade:' + it.id); }
  addEventListener('museum:arcade', e => { const d = e.detail || {}; if (d.event === 'found') secrets.find('arcade:' + d.id); });
  // Mine: what is under the building, what stands on the pedestal there, the monitor nobody upstairs has, and the whiteboards (all of them, as one).
  secrets.add('boards', 'The whiteboards the staff left written on').add('vault', 'Sub-level 9').add('ufo', 'The thing on the pedestal').add('outpost', 'A monitor left on, a long way down: Outpost Nine');
  addEventListener('museum:board', () => secrets.find('boards'));
  if (G.secret.taken) secrets.keep('ufo');      // (taken on an earlier visit: the pedestal stays empty, so the secret stays found, without a word)
  addEventListener('museum:secret', e => { const d = e.detail || {}; if (d.event === 'ufo') secrets.find('ufo'); if (d.event === 'arrived') secrets.find('vault'); });
  addEventListener('museum:arcade', e => { const d = e.detail || {}; if (d.event === 'bonus' || d.event === 'bonus-found') secrets.find('outpost'); });
  // The side games earn trophies too.
  addEventListener('museum:arcade', e => { const d = e.detail || {}; if (d.event === 'played' || d.event === 'score') trophies.flag('arcade'); if (G.arcade && G.arcade.found && G.arcade.found.size >= G.arcade.total) trophies.flag('arcadeAll'); });
  await loading(86, 'Checking every switch', 88);
  // A light switch by every door (src/lights.js), and the conservation line in one of the studios (src/repair.js).
  G.lights = new Lights(G.museum, plan, sound, [G.paint && G.paint.art].filter(Boolean));      // (the frame in the lobby is on a wall too)
  G.lights.onCount = (off, on) => { const f = trophies.flags; if (off > (f.lightsOff || 0) || on > (f.lightsOn || 0)) { f.lightsOff = Math.max(f.lightsOff || 0, off); f.lightsOn = Math.max(f.lightsOn || 0, on); trophies.save(); } };
  G.repair = new Repair(G.museum, plan, sound, collection, stage);
  if (G.repair.at) secrets.add('repair', 'The conservation line');
  addEventListener('museum:repair', e => { const d = e.detail || {}; if (d.event !== 'end') return; tm.event('repair', null, { repaired: d.repaired, accuracy: Math.round(d.accuracy * 100), sent: !!d.sent }); if (d.repaired >= 50) trophies.flag('steady'); if (d.sent && d.repaired < 15) trophies.flag('remedial'); });
  addEventListener('museum:heist', e => { const d = e.detail || {}; if (d.event === 'win') { trophies.flag('heist'); if (d.ghost) trophies.flag('ghost'); } });
  // A sleeping painting woken (src/greenlamp.js): the most woken in one game is kept for the trophies (a new game puts them all to sleep again; the trophies stay).
  addEventListener('museum:wake', e => { const n = (e.detail && e.detail.n) || 0, f = trophies.flags; if (n > (f.woken || 0)) { f.woken = n; trophies.save(); } });
  G.props.onHit = (p, sp) => {
    if (p.def.type !== 'snowman') { sound.knock(sp, p.def.type === 'sign'); return; }
    sound.poof(sp);
    G.museum.winter.burst(p.pos.x, 0.2, p.pos.z, 60, 2.2 + sp * 0.35);
    const n = G.props.busted, all = G.props.snowmen;
    if (n === all) callout('EVERY SNOWMAN');      // (no SNOWMAN n / m for each: it is seen going up in snow. The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
  };

  // What never moves, drawn as one batch to a look (src/bake.js): what the features build is batched as each is built (k.ready),
  // and the rest once they all stand, behind the loading bar, before anything is warmed or counted; then looked over before
  // every drawing.
  { const art = new WeakSet(); for (const a of G.museum.arts || []) { if (a.mesh) art.add(a.mesh); if (a.obj && a.obj.traverse) a.obj.traverse(o => art.add(o)); }
    const bake = G.bake = new Baker(G.museum.group, plan, { skip: o => art.has(o) });
    mirror.cam.layers.enable(8);      // (what is too small to see from here is still in the floor's reflection: src/stream.js's applyLayers, src/visible.js's MIRROR)
    bake.onUndo = () => { G._reg = 599; };      // (what was in a batch undone is streamed from the next frame: src/stream.js)
    bake.onMade = () => { if (G.vis && G.vis.register) bake.filing(() => G.vis.register()); if (G.stream) G.stream.register(); };      // (filed at once by the culling and the streamer)
    const before = scene.onBeforeRender; scene.onBeforeRender = function (...a) { if (bake.fresh) { bake.fresh = false; bake.guard(); } return before.apply(this, a); }; }
  // Every registered feature (features.js) is started here, with the shared kit, the bar moving on as they start.
  await loading(89, 'Making the last rounds', 91);
  G.features = await startFeaturesInTurn({ G, THREE, secrets, say, once, callout, sound, stage, key: verb => (input.usedTouch ? verb || 'LOOK' : E()) }, (n, all) => loading(89 + 3 * n / all, 'Making the last rounds', 92));

  G.museum.group.updateMatrixWorld(true); G.bake.now();      // (the rest of the world, now it all stands)
  setVehicle('car');
  G.car.place(plan.spawn.x + 3, plan.spawn.z, plan.spawn.yaw);
  G.drone.group.visible = false; G.drone.shadow.visible = false;
  await loading(93, 'Polishing the toys', 94);
  garage.portraits(renderer);
  await loading(95, 'Turning off the lights', 99);
  await prepare(95, 99, 'Turning off the lights');
  // Streaming (stream.js): only what is near you is kept on the graphics card; a phone keeps a tighter circle.
  // On a computer nothing is streamed: it has the memory, and sending the building back up as you drive through it stalls the game.
  if (LOWMEM) { const art = new WeakSet(); for (const a of G.museum.arts || []) { if (a.mesh) art.add(a.mesh); if (a.obj) a.obj.traverse && a.obj.traverse(o => art.add(o)); }
    const P = G.plan, inRoom = (x, z, y) => { const r = roomAt(P, x, z, y + 0.3); return !!r; };
    G.stream = new Streamer(renderer, G.museum.group, { near: LOWMEM ? 70 : 170, far: LOWMEM ? 85 : 195, out: LOWMEM ? 220 : 900, skip: o => art.has(o),
      inside: b => inRoom((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, b.min.y) && b.max.x - b.min.x < 40 && b.max.z - b.min.z < 40,
      indoors: p => inRoom(p.x, p.z, p.y) || (p === camera.position && (!!G.roomId || !!G.ducted)) });      // (in the scavengers' duct, src/scavengers.js, the camera is in no room and is indoors all the same)
    G.stream.register(); watch(scene, true); }

  // (?cull) The table of what can be seen from where. Not with the streamer (a phone): the two would each have to know of the other.
  if (CULL) { try { const [m, r] = await Promise.all([import('./visible.js'), fetch('./data/pvs.json')]); if (r.ok) { G._pvs = await r.json(); G._Vis = m.Visibility; } else console.warn('visible: no data/pvs.json'); } catch (e) { console.warn('visible', e); } }      // (the code and the table are both fetched only with the word)

  $('status').textContent = '';
  // The bar's last stretch: the screen goes once the first frame has been drawn behind it (tick), since that frame
  // still has the most to do (the guard's notes and the mice find their places, the last few shaders), and is best
  // done while the bar is still seen to move.
  await loading(98, null, 99.5);
  $('source').innerHTML = `From the Art Institute of Chicago's collection, as of ${new Date(collection.fetched).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}.`
    + ` Images are public domain; data is CC0. A fan project, not affiliated with the museum. The grounds follow photographs and OpenStreetMap (\u00a9 OpenStreetMap contributors, ODbL).`;
  for (const b of document.querySelectorAll('button.big')) b.disabled = false;
  applySettings();
  trophies.setup(G.museum);
  progress(true);                                       // what an older save has already earned is unlocked without fuss
  // Come back with the toy you left with.
  const sv = saved();
  garage.chooseKind(sv ? sv.toy : garage.kind, pick);
  titleButtons();
  G.state = 'title';
  tm.reach('title');                                    // (how long the building took to open, for the page-open record)
  admired();
  if (shown === 'title' && !params.get('mode')) show('title');       // puts focus on Start, so Enter begins
  if (params.get('mode')) { G.toy = garage.fromParam(params.get('toy') || 'car', pick); start(); }      // ?mode=explore (the only mode there is) skips the title
  // ?voyage: straight to the voyage with a test cargo, or the one under way (=fresh starts it afresh; =landed or =opened, afresh at that stage)
  if (params.has('voyage')) {
    const how = params.get('voyage'); if (how) clearVoyage();
    G.toy = garage.fromParam(params.get('toy') || 'car', pick); if (G.state !== 'play') start();
    if (!G.voyage) testCargo(G).then(cargo => startVoyage(G, { cargo, toy: G.toy, stage: how === 'landed' || how === 'opened' ? how : 'space' }));
  }
  // ?at=<step>&n=<pictures>: a new game, jumped to a step of the ending (src/devstart.js lists them)
  if (params.has('at') && !params.has('voyage')) {
    G.toy = garage.fromParam(params.get('toy') || 'car', pick);
    jump(G, params.get('at'), parseInt(params.get('n') || params.get('paintings') || '20', 10), {
      features: FEATURES, newGame, start, say, startVoyage, clearVoyage,
      setUnlocked: () => { try { localStorage.setItem(IN, '1'); } catch { /* a private window */ } },
      cargoFor: async G => { const c = await testCargo(G), arts = G.twenty ? G.twenty.order().map(L => L.art).slice(0, 20) : []; return arts.length ? { ...c, arts } : c; },
    }).catch(e => console.error('jump', e));
  }
}

function setVehicle(kind) {
  const v = kind === 'drone' ? G.drone : G.car;
  G.vehicle = v;
  G.toy = kind;
  v.group.add(G.lamp, G.lamp.target);
  if (kind === 'drone') { G.lamp.position.set(0, 0, 0.1); G.lamp.target.position.set(0, -0.7, 4); G.lamp.color.set(0xe8f0ff); G.lamp.angle = 0.62; }
  else { G.lamp.position.set(0, 0.14, 0.2); G.lamp.target.position.set(0, 0.02, 4); G.lamp.color.set(0xfff0d0); G.lamp.angle = 0.5; }
  G.car.group.visible = kind === 'car';
  G.car.shadow.visible = kind === 'car';
  G.drone.group.visible = kind === 'drone';
  G.drone.shadow.visible = kind === 'drone';
  document.body.classList.toggle('flying', kind === 'drone');
  $('stickL').lastElementChild.textContent = input.usedTouch ? (kind === 'drone' ? 'fly' : set.autogo ? 'hold to go' : 'drive') : kind === 'drone' ? 'climb · turn' : 'throttle';
  $('stickR').lastElementChild.textContent = kind === 'drone' ? 'fly' : 'steer';
  if (G.features) G.features.kit.carry._mount();      // what is being carried rides on the toy in use
  input.latched = false;                              // 'hold my speed' is let go with the toy: latched in the car, the drone flew off forward
  garage.drove(garage.sel[kind]);                     // (remembered: the mice on the Moon make a statue of every toy you drove, src/moonbase.js)
}

// Into a toy you own, where you are: V (above, in the frame), or a table in the showroom (src/showroom.js). False if it is not yours or you are in it.
// From the inventory (src/inventory.js), which the game waits behind: the same, as if in play for the moment it takes.
G.toyFromInv = id => { if (G.state !== 'paused') return false; G.state = 'play'; try { return useToy(id); } finally { G.state = 'paused'; } };
function useToy(id) {
  const to = garage.get(id), from = G.vehicle;
  if (!to || !garage.isOpen(id) || G.state !== 'play' || G.racing || G.held) return false;
  if (from && from.kind === to.kind && garage.sel[to.kind] === id) return false;
  score.flush();
  const x = from.pos.x, z = from.pos.z, yaw = from.yaw, y = from.pos.y;
  garage.choose(id, pick);
  if (from.kind !== to.kind) setVehicle(to.kind);
  garage.apply(G.car, G.drone); garage.drove(id);
  endFlyby();
  if (to.kind === 'drone') G.drone.place(x, z, yaw, y + (from.kind === 'drone' ? 0 : 0.5)); else G.car.place(x, z, yaw, y);      // (out of the drone, the car drops to the floor)
  if (G.tm && G.tm.event) G.tm.event('toy', id, { was: from.kind });
  // (no line naming the toy: it was picked by name, and it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  sound.tick(0.1, 1200, 0.08);
  return true;
}

function start(fresh = false) {
  const isNew = fresh || !hasGame();                  // a new game (not Continue): it opens with the cold open, src/opening.js
  queueMicrotask(() => tm.begin({ mode: 'explore', toy: G.toy, resumed: resumed && !fresh, seen: G.museum.seenCount }));
  sound.unlock();
  if (G.arcade.on) G.arcade.leave(); G.heist.abandon(true); if (G.boards.on) { stage.leave(); G.museum.fitout.group.visible = true; G.boards.close(); }
  input.endFrame();                                    // the Enter that started the game is not also a press of LOOK (or PLAY, or HEIST)
  G.museum.sleep();
  if (G.repair.on) G.repair.leave();
  G.lights.begin();                                   // every room's lights as they were left
  G.allLit = false;
  endFlyby();
  G.props.reset(); if (G.loose) G.loose.reset(); if (G.vending) G.vending.reset(); if (G.features) G.features.reset();
  G.museum.winter.clear();
  G.museum.showHoops(true);
  G.race.stop();                                      // (any race under way is called off: features.reset has put the rivals home)
  prev.set(0, -99, 0);
  G.study = null; G.facing = null;
  $('label').hidden = true; $('placard').hidden = true; $('hud').classList.remove('studying');
  garage.apply(G.car, G.drone);
  setVehicle(G.toy);
  {
    // Carry on from where you were, or begin again on the avenue.
    const sv = fresh ? null : saved(), sp = sv || G.plan.spawn;
    if (G.toy === 'drone') G.drone.place(sp.x, sp.z, sp.yaw, sv ? (sv.y || 0) + (sv.toy === 'drone' ? 0 : 0.9) : 0.9); else G.car.place(sp.x, sp.z, sp.yaw, sv ? sv.y || 0 : 0);
    resumed = !!sv;
    G.perched.clear(); if (sv && Array.isArray(sv.perched)) for (const p of sv.perched) if (typeof p === 'string') G.perched.add(p);      // (the high places reached, kept with the place: Continue used to begin at 0 / 18 every time)
    // The doors stay locked until you have found your way in once.
    G.museum.setLocked(!unlocked(), true);
    G.outsideSince = G.t; G.hinted = 0;
    sound.musicOn = true;
    // Nothing is said on a first night about how to move or where to go (the owner, 2026-12-05): the keys are on the
    // pause screen, and the guide mouse (src/guide.js) runs to the vent if you are lost out in the snow.
    // (and nothing on coming back to a saved night: no "Back where you left off. n of m works seen." The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  }
  G.camYaw = G.vehicle.yaw;
  G.roomId = null;
  G.startedAt = G.t;
  G.state = 'play';
  chase(0, true);
  show(null);
  $('hud').hidden = false;
  $('race').hidden = true;
  $('tally').hidden = false;
  $('bSwap').hidden = garage.open.size < 2;
  $('pLeave').hidden = true;
  canvas.focus();
  if (!fresh) resumeVoyage(G);       // a voyage under way when the page was left picks up where it was
  // A new game opens on the museum at night (src/opening.js); the clock of everything said above waits for it.
  if (isNew && !G.voyage && !params.has('mode') && !params.has('voyage') && !params.has('at') && !params.has('noopen')) {
    G.state = 'opening'; $('hud').hidden = true;
    opening.begin(took => {
      words.shift(took);
      G.outsideSince += took; G.startedAt += took;
      G.state = 'play'; $('hud').hidden = false;
      input.endFrame(); chase(0, true); canvas.focus({ preventScroll: true });
      ctlCardShow();
    });
  } else ctlCardShow();
}

// ---- closed ----
const IN = 'after-hours.in';
function unlocked() { try { return localStorage.getItem(IN) === '1'; } catch { return false; } }
// The first time you are inside, the building gives up: every outside door unlocks and swings open.
// Which way in was it? Told from where the toy is when it first finds itself indoors.
function wayIn() {
  const v = G.vehicle, P = G.plan, x = v.pos.x, z = v.pos.z;
  if (v.kind === 'car' && (G.roofed || v.pos.y > 3)) return 'roof';
  if (v.kind === 'drone') return P.skylights.some(k => x > k.x0 - 2.5 && x < k.x1 + 2.5 && z > k.z0 - 2.5 && z < k.z1 + 2.5) ? 'skylight' : 'vent';
  const h = P.holes.find(d => Math.hypot((d.x0 + d.x1) / 2 - x, (d.z0 + d.z1) / 2 - z) < 6);
  return h ? h.kind : 'vent';
}
function letIn() {
  tm.inside(wayIn());
  G.museum.setLocked(false, false);
  try { localStorage.setItem(IN, '1'); } catch { /* fine */ }
  callout('YOU\u2019RE IN'); sound.finish();
  say('Every door is open now.', 1.5, 4);
}
// (Out in the snow a while: no nudging lines now. The guide mouse comes out and runs to the vent: src/guide.js.)
function hints() {}

// ---- one game at a time, kept between visits ----
// What is kept: the works seen, the rooms visited, the notebook, and where you were.
// A new game throws all of it away.
const SAVE = 'after-hours.save';
let resumed = false;
function saved() {
  try {
    const sv = JSON.parse(localStorage.getItem(SAVE) || 'null');
    // (A place kept from an older plan of the building is no use: the rooms have moved.)
    // (And one left standing in a room whose doors have since been shut, src/shut.js, is put down just outside its door: the plan
    // is the same plan, so nobody's place is thrown away for it.)
    if (sv && isFinite(sv.x) && isFinite(sv.z) && isFinite(sv.yaw) && sv.plan === G.plan.made) { const out = outsideScav(G.plan, sv) || outsideShut(G.plan, sv); return out ? { ...sv, ...out } : sv; }      // (nor is one left in the scavengers' duct, src/scavplan.js: outside its grille)
  } catch { /* no storage */ }
  return null;
}
function hasGame() { return G.museum && (G.museum.seenIds.size > 0 || G.museum.visited.size > 0 || !!saved()); }
let lastSave = 0;
function keep() {
  const v = G.vehicle;
  if (G.racing || G.state !== 'play' || G.t - lastSave < 3 || v.air || v.rail || G.held || G.ride) return;
  lastSave = G.t;
  try { localStorage.setItem(SAVE, JSON.stringify({ x: +v.pos.x.toFixed(2), y: +v.pos.y.toFixed(2), z: +v.pos.z.toFixed(2), yaw: +v.yaw.toFixed(3), toy: v.kind, plan: G.plan.made, perched: [...G.perched] })); } catch { /* fine */ }
}
function newGame() {
  G.museum.forget();
  score.reset();
  G.seen = []; forgetClues(); bestAir = 0; G.perched.clear(); G.told.clear(); G.poker.reset(); G.hockey.reset(); G.roofed = false;
  G.arcade.reset();
  G.lights.reset();
  G.arcade.reset(); G.secret.reset(); G.boards.reset(); G.heist.fresh();
  secrets.reset();
  G.presents.reset();
  if (G.features) G.features.fresh();
  // What a new game does not undo keeps its secret: a collection left finished (features.js, `kept`), and the saucer once taken.
  if (G.features) G.features.kept(); if (G.secret.taken) secrets.keep('ufo');
  garage.fresh(pick);                                 // her own red RC Car, whatever was last driven
  try { for (const k of [SAVE, IN, CTL_SEEN, 'after-hours.seen', 'after-hours.air', 'after-hours.voyage', 'after-hours.night', 'after-hours.escapes', 'after-hours.reading']) localStorage.removeItem(k); } catch { /* fine */ }
}
// The title screen offers Continue only when there is a game to continue.
function titleButtons() {
  const game = hasGame(), m = G.museum;
  $('startLabel').textContent = game ? 'Continue' : 'Start';
  // (No line under it, nor the museum's name over the title, nor the goal in a sentence: the owner, 2026-12-11, "We can't
  // mention the Art Institute of Chicago because it's not sponsored by this in any way ... all that subtext doesn't need to
  // be there or the color picker. Also, put the thing in a beautiful frame." The frame: style.css, #title .panel.)
  $('bNew').hidden = !game; void m;
  // A first visit: one big Start (the vehicle, the trophies and the secrets wait for a game to exist).
  $('title').classList.toggle('first', !game);
}

// A count short enough to sit in a sentence: 1, 10, 999, 1.5k, 12k, 999k, 1.2M.
export function short(n) {
  n = Math.max(0, Math.round(+n || 0));
  if (n < 1000) return String(n);
  const [div, unit] = n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : [1e3, 'k'], v = n / div;
  return (v < 10 ? String(Math.floor(v * 10) / 10).replace(/\.0$/, '') : String(Math.floor(v))) + unit;
}

// The title screen's tally of art admired: what you have looked at closely and come across, and,
// when the server answers, how many patrons have enjoyed how many pieces and which they go back to.
function admired() {
  const m = G.museum; if (!m) return;
  const b = n => `<b>${short(n)}</b>`;
  titleButtons();
  if (admired.asked && Date.now() - admired.asked < 600e3) return;
  admired.asked = Date.now();
  const ask = tm.totals ? tm.totals() : null;
  if (ask && ask.then) ask.then(t => {
    if (!t || !(+t.works > 0)) return;
    const p = Math.max(1, +t.patrons || 0), w = +t.works;
    $('paLine').innerHTML = `${b(p)} patron${p === 1 ? ' has' : 's have'} enjoyed ${b(w)} art piece${w === 1 ? '' : 's'} <span class="alltime">(all time)</span>`;
    $('patrons').hidden = false;
  }).catch(() => {});
}

function quit() {
  score.flush();
  if (G.poker.on) { G.poker.leave(); G.lamp.visible = G.lampWas !== false; }
  if (G.arcade.on) G.arcade.leave(); G.heist.abandon(true);
  if (G.repair.on) G.repair.leave();
  if (G.arcade.on) G.arcade.leave(); G.heist.abandon(true); if (G.boards.on) { stage.leave(); G.museum.fitout.group.visible = true; G.boards.close(); }
  $('hud').classList.remove('studying', 'atcards');
  G.race.stop(); if (G.features) G.features.reset();
  G.state = 'title';
  G.study = null;
  sound.musicOn = false;
  G.museum.sleep();
  setVehicle('car');
  G.car.place(G.plan.spawn.x + 3, G.plan.spawn.z, G.plan.spawn.yaw);
  G.museum.setLocked(true, true);                    // the title is the closed front door
  endFlyby();
  titleButtons();
  $('hud').hidden = true;
  show('title'); admired();
}

// ---------------------------------------------------------------- screens ---

let shown = 'title';
function show(name) {
  for (const id of ['title', 'pause', 'notebook', 'settings', 'controls', 'about', 'bigmap', 'inv']) $(id).hidden = id !== name;
  shown = name;
  document.body.classList.toggle('menu', !!name);      // (a note being read stays under the menu, not over it: style.css)
  document.body.classList.toggle('nb-open', name === 'notebook');      // (the notebook reads either way up: a phone turned upright to read it is not asked to turn back, style.css)
  document.body.classList.toggle('inv-open', name === 'inv');      // (and so does the inventory: src/inventory.js)
  sound.quiet(!!name);      // (a menu is up: the train, the traffic and every other sound that goes on in the world wait in silence, src/audio.js)
  if (name === 'title') $('titleMoon').hidden = !voyageFinished();      // a small Moon by the title once the museum on the Moon has opened
  // Keyboard and switch users land on the first control of whatever just opened.
  if (name) { const first = $(name).querySelector('[data-first]:not([disabled])') || $(name).querySelector('button:not([disabled]), input'); if (first) first.focus({ preventScroll: true }); }
  else canvas.focus({ preventScroll: true });
}

function applySettings(save) {
  sound.setVolumes(set);
  document.body.classList.toggle('reduce', set.reduce);
  document.body.classList.toggle('bigtext', set.big);
  mirror.enabled = set.mirror && quality.floor && !TRY.nomirror;      // (the player's switch, and the slow machine's: govern never touches the player's)
  input.hold = set.hold;
  input.autogo = !!set.autogo;
  document.body.classList.toggle('autogo', !!set.autogo);
  tm.allowed = set.stats !== false;
  tm.settings = { reduce: !!set.reduce, big: !!set.big, hold: !!set.hold, slowmo: !!set.slowmo, mirror: !!set.mirror, gentle: !!set.gentle, gentle1: !!set.gentle1 };
  if (G.museum) G.museum.calm = set.reduce;
  if (G.race) G.race.calm = set.reduce;
  if (G.car) G.car.calm = set.reduce;
  for (const el of document.querySelectorAll('[data-set]')) {
    const k = el.dataset.set;
    if (el.type === 'checkbox') el.checked = !!set[k];
    else { el.value = Math.round(set[k] * 100); el.setAttribute('aria-valuetext', Math.round(set[k] * 100) + ' percent'); }
  }
  if (save) try { localStorage.setItem(SETTINGS, JSON.stringify(set)); } catch { /* fine */ }
}
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.set;
  if (!k) return;
  sound.unlock();
  set[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value / 100;
  if (k === 'mirror' && !quality.floor) { quality.floor = true; quality.order = quality.order.filter(q => q !== 'floor'); quality.step = quality.order.length; quality.since = 0; }      // the player has spoken: govern lets go of it, and judges afresh
  applySettings(true);
  if (k === 'motor' || k === 'master') sound.preview('motor'); else if (k === 'music') sound.preview('music');
});
let settingsFrom = 'title', infoFrom = 'title', invFrom = null;
addEventListener('keydown', e => {
  // The map shuts with the key that opened it.
  if (shown === 'bigmap' && !e.repeat && (e.code === 'KeyM' || e.code === 'Tab' || e.code === 'KeyG') && !(e.target && e.target.tagName === 'INPUT')) { e.preventDefault(); act('resume'); input.queue.delete('map'); return; }      // (or the same press would open it again; not while a name is typed into the map's Find)
  if (e.code !== 'Escape') return;
  if (shown === 'settings') act('closeSettings');
  else if (shown === 'controls' || shown === 'about') act('closeInfo');
  else if (shown === 'notebook') act('closeNotebook');
  else if (shown === 'inv') act('closeInv');
  else return;
  input.queue.delete('pause');      // (Esc shut that screen and is not also Carry on: it landed on the pause menu or back in the game, by whether a slider or a button had the focus)
});
// The buttons under the right thumb are held, not tapped.
input.bind($('bJump'), 'jump'); input.bind($('bUp'), 'up'); input.bind($('bDown'), 'down'); input.bind($('bLook'), 'look'); input.bind($('bScan'), 'scan');      // (SCAN, in a look on glass, is held to scan: src/greenlamp.js)
// A phone held upright is asked to turn; the game waits while it does.
const upright = matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 820px)');
upright.addEventListener('change', () => { if (upright.matches && (G.state === 'play' || G.state === 'study') && !document.body.classList.contains('sd-open')) pause(); });      // (not at the security desk's computer, which works either way up, and is easier to type at upright: src/secdesk.js)
// Leaving (the tab hidden, the page put away): what is written a moment behind is written now. The works seen wait a second and a
// half and the score nearly half a second: close the tab inside that and the last work was unseen next time.
const leaving = () => { if (G.museum && G.museum.flush) G.museum.flush(); score.write(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); if (document.hidden && (G.state === 'play' || G.state === 'study')) pause(); });
addEventListener('pagehide', leaving);

// Every line the game says goes through one channel (src/words.js): one line on the screen at a time, nothing replaced
// before it is read, stale lines dropped, and no directions (the action card, the USE button and the guide mouse say those).
// `now`: it cannot wait its turn (a robot has just seen you): it goes up as soon as what is showing has been read.
const words = G.words = createWords(G, { toastEl: $('toast'), callEl: $('trick'), alarm: () => !!(G.baserun && G.baserun.alarm) });
function say(text, delay = 0, hold = 5, now = false, o) { words.say(text, delay, hold, now, o); }
function once(key, text, hold = 6, now = false, o) { if (G.told.has(key)) return; G.told.add(key); say(text, 0, hold, now, o); }

let roomUntil = 0;
function announce(room) {
  const el = $('room'), set = room && G.collection.rooms[room.id];
  let num = '', names = '';
  if (!room) { num = 'Outside'; names = 'It is snowing.'; }
  else if (room.kind === 'corridor') { num = 'Gallery 11'; names = 'The Thorne Miniature Rooms'; }
  else if (room.kind === 'hall') { num = 'Griffin Court'; names = 'the Modern Wing'; }
  else { num = room.gallery.replace(/^Galleries /, 'Gallery '); names = set && set.names.length ? set.names.join('  ·  ') : room.gallery === 'Gallery 200' ? 'the Grand Staircase' : ''; }
  el.firstElementChild.textContent = num;
  el.lastElementChild.textContent = names;
  el.classList.add('on');
  roomUntil = G.t + 3.6;
}

// On glass the game's own buttons answer the moment they are touched. (A phone makes no click from
// a tap while another finger is down, and a thumb is down the whole time you are driving.)
document.addEventListener('touchstart', e => {
  const b = e.target.closest && e.target.closest('#pads button[data-act], #studyBar button[data-act], #drive button[data-act], #repair button[data-act]');
  if (!b) return;
  e.preventDefault();                                   // and no click follows
  sound.unlock();
  act(b.dataset.act);
}, { passive: false });
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  sound.unlock();
  if (b.dataset.act) act(b.dataset.act);
});

// The title screen shows the toy you are driving, and nothing to choose: toys are changed in the garage, in the Museum
// Shop (src/showroom.js; the owner, 2026-12-04). (There is one way to play: the races are found in the building, src/racespots.js.)
const pick = G.pick = { toy: 'car' };
function choose() { garage.chooseKind(garage.kind, pick); if (G.museum) titleButtons(); }
choose();

function act(a) {
  switch (a) {
    case 'secrets': if (G.museum) secrets.open(); break;
    case 'trophies': if (G.museum) { trophies.last = trophies.snap(G, score); trophies.open(); } break;
    case 'closeTrophies': trophies.close(); break;
    case 'start': if (G.state === 'title' && !garage.ready()) break; if (G.state === 'title') { G.toy = pick.toy; start(); } break;
    case 'newgame': if (G.state === 'title' && !garage.ready()) break; if (G.state === 'title') { newGame(); G.toy = pick.toy; start(true); } break;      // no questions: asked for, done
    case 'pause': if (G.state === 'play' || G.state === 'study') pause(); break;
    case 'resume': G.state = G.study ? 'study' : 'play'; show(null); input.endFrame(); break;      // (the Enter that pressed Carry on is not also a press of LOOK: as in start())
    case 'way': if (G.wayOffer && G.nav) { const ok = G.nav.goTo(G.wayOffer); if (!ok) say(`No way found to the ${G.wayOffer.label}.`, 0, 6); G.wayOffer = null; $('bWay').hidden = true; endStudy(); } break;
    case 'leaveRace': if (G.raceSpots) G.raceSpots.quit(); act('resume'); break;
    case 'quit': quit(); break;
    case 'repairAgain': if (G.repair) G.repair.press('again'); break;
    case 'repairLeave': if (G.repair) G.repair.press('leave'); break;
    case 'abandonHeist': G.heist.abandon(); G.state = G.study ? 'study' : 'play'; show(null); break;
    case 'notebook': openNotebook(); break;
    case 'greenfile': if (G.story) G.story.open(); break;
    case 'closeNotebook': show(G.state === 'title' ? 'title' : 'pause'); break;
    // The inventory (src/inventory.js): from the game (I, the pad's D-pad down, the bag by the pause button) it closes back to
    // the game; from the pause menu, back to the pause menu.
    case 'inventory': if (!G.museum || !(G.state === 'play' || shown === 'pause')) break; invFrom = shown === 'pause' ? 'pause' : null; G.state = 'paused'; inv.draw(); show('inv'); break;
    case 'closeInv': if (invFrom === 'pause') show('pause'); else act('resume'); break;
    case 'settings': settingsFrom = G.state === 'title' ? 'title' : 'pause'; applySettings(); show('settings'); break;
    case 'closeSettings': show(settingsFrom); break;
    case 'controls': case 'about': infoFrom = shown === 'settings' ? 'settings' : G.state === 'title' ? 'title' : 'pause'; controlsList(); show(a); break;
    case 'closeInfo': show(infoFrom); break;
    case 'closeBoard': endBoard(); break;
    case 'sound': sound.setMuted(!sound.muted); say(sound.muted ? 'Sound off.' : 'Sound on.', 0, 2); break;
    default: input.press(a);
  }
}

// The counts are kept off the screen while you drive, and read here. The story first: the Green Cheese file (offered once
// it has a page), and in it the twenty (src/twenty.js), under Carry on; the counts of the rest below the buttons.
function pause() {
  G.state = 'paused'; $('pauseStats').innerHTML = $('tally').innerHTML; $('pFile').hidden = !(G.story && G.story.count);
  const T = G.twenty, tw = $('pTw'); tw.hidden = !(T && T.given);
  if (!tw.hidden) { tw.innerHTML = `<span class="tw20">${rowSVG(T.count)}</span><b>${countParts(T.count)[0]}</b> ${countParts(T.count)[1]}`; tw.setAttribute('aria-label', `${T.count} of ${ROOM} pictures woken`); }
  show('pause');
}

// The Field-trip notebook (the owner, 2026-12-06): three pages. Clues: every clue read, in the order found (src/cluelog.js),
// as a scrapbook: each one a picture of the thing as it looked, stuck in, where it was found under it; tapped, it opens
// large with its words in full (src/scrapbook.js). Paintings: the works looked at, each marked if it carries an anomaly (a work the visitors' dreaming
// can wake, src/paintlife.js: asleep, or already woken), with a filter: All, Anomalies, No anomaly. Exhibits: what was
// learned at the hands-on exhibits (src/learned.js), shown only once there is some. Reading: the books on what you have lingered
// with most, each with why (src/taste.js, src/reading.js readingPage), shown only once there are some. Every entry is a button, so a pad's
// d-pad walks down the page and the page scrolls with it; choosing one does nothing more.
const nb = { tab: null, filter: 'all' };
function nbAnomalies() {
  const pl = FEATURES.find(f => f.id === 'paintlife'), m = new Map();
  for (const L of (pl && pl.lives) || []) if (L.art && L.art.work) m.set(L.art.work.id, { awake: !!L.awake, work: L.art.work });
  return m;
}
const nbEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function openNotebook(tab) {
  const found = clues(), learnt = lessons(), reading = hasReading();
  if (tab) nb.tab = tab;
  if (!nb.tab || (nb.tab === 'learned' && !learnt.length) || (nb.tab === 'reading' && !reading)) nb.tab = found.length || !G.seen.length ? 'clues' : 'art';
  for (const b of document.querySelectorAll('#nbTabs [data-nb]')) {
    const on = b.dataset.nb === nb.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.hidden = (b.dataset.nb === 'learned' && !learnt.length) || (b.dataset.nb === 'reading' && !reading);
  }
  $('nbFilter').hidden = nb.tab !== 'art';
  const grid = $('nbGrid');
  grid.textContent = ''; grid.className = 'nb-' + nb.tab; grid.scrollTop = 0;
  if (nb.tab === 'clues') {
    $('nbCount').textContent = found.length === 1 ? '1 clue found' : `${found.length} clues found`;
    if (!found.length) grid.append(nbEl('div', 'empty', 'No clues yet. Notes, files and boards you read are kept here.'));
    scrapbookPage(grid, found, CLUE_KINDS);
    return show('notebook');
  }
  if (nb.tab === 'learned') {
    $('nbCount').textContent = `${learnt.length} learned at the exhibits`;
    for (const e of learnt) { const d = nbEl('button', 'lesson'); d.type = 'button'; d.append(nbEl('b', '', e.title), nbEl('small', '', e.where || ''), nbEl('p', '', e.text)); grid.append(d); }
    return show('notebook');
  }
  if (nb.tab === 'reading') {
    const n = readingPage(grid);
    $('nbCount').textContent = n === 1 ? '1 book for you' : `${n} books for you`;
    return show('notebook');
  }
  // Paintings: the works looked at, newest first, and any woken work that somehow is not among them.
  const anom = nbAnomalies(), list = [...G.seen].reverse();
  for (const [id, a] of anom) if (a.awake && !list.some(w => w.id === id)) list.push({ id, t: a.work.t, a: a.work.a, img: a.work.img });
  const nA = list.filter(w => anom.has(w.id)).length, counts = { all: list.length, anom: nA, plain: list.length - nA };
  for (const b of document.querySelectorAll('#nbFilter [data-nbf]')) {
    const f = b.dataset.nbf, on = f === nb.filter; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = `${{ all: 'All', anom: 'Anomalies', plain: 'No anomaly' }[f]} ${counts[f]}`;
  }
  $('nbCount').textContent = `${G.museum.seenCount} of ${G.museum.arts.length} works seen`;
  const shown = list.filter(w => nb.filter === 'all' || (nb.filter === 'anom') === anom.has(w.id));
  if (!shown.length) grid.append(nbEl('div', 'empty', !list.length ? 'Pull up to a work and look closer. It will be kept here.' : nb.filter === 'anom' ? 'No anomalies among the works seen yet.' : 'Every work seen so far has an anomaly.'));
  for (const w of shown) {
    const f = nbEl('button', 'art'); f.type = 'button';
    const img = document.createElement('img'), c = nbEl('span', 'cap');
    img.loading = 'lazy'; img.alt = w.t; img.src = imageUrl(w, 200);
    c.textContent = w.t + (w.a ? ', ' + w.a : '');
    const a = anom.get(w.id);
    if (a) c.append(nbEl('small', 'anom' + (a.awake ? ' awake' : ''), a.awake ? 'Anomaly · woken' : 'Anomaly · asleep'));
    { const n = score.viewsOf(w.id); if (n) c.append(nbEl('small', '', n === 1 ? 'looked at once' : `looked at ${n} times`)); }
    f.append(img, c); grid.append(f);
  }
  show('notebook');
}
for (const b of document.querySelectorAll('#nbTabs [data-nb]')) b.addEventListener('click', () => { openNotebook(b.dataset.nb); b.focus({ preventScroll: true }); });
for (const b of document.querySelectorAll('#nbFilter [data-nbf]')) b.addEventListener('click', () => { nb.filter = b.dataset.nbf; openNotebook('art'); b.focus({ preventScroll: true }); });

// The button a prompt names is the one on whatever is in your hands: E on a keyboard, A on a gamepad.
const E = () => (input.pad ? 'X' : 'E');      // (the pad's look-closer button: src/input.js, PAD)
// A feature writes its hint for a keyboard ("A piano. E to play."): shown, the key is the one in your hands, as in the prompts here.
const keyed = (text, verb) => text.replace(/\bE(?= to\b)/, input.usedTouch ? verb || 'LOOK' : E());
function keycaps() {
  if (input.pad === keycaps.pad) return;
  keycaps.pad = input.pad;
  document.body.classList.toggle('pad', input.pad);
  if (input.pad) document.body.classList.remove('touch');
  for (const k of document.querySelectorAll('kbd[data-pad]')) k.textContent = input.pad ? k.dataset.pad : k.dataset.key;
}

// The controls, drawn, for whatever is in your hands (src/controlscard.js): the Controls screen, from the title, the pause
// menu and Settings.
const ctlKind = () => (input.pad ? 'pad' : input.usedTouch || matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys');
function controlsList() {
  $('ctlList').replaceChildren(controlsCard(ctlKind(), { autogo: !!set.autogo }));
}

// The card at the start of a new game (the owner, 2026-12-06: "nobody really knows how they work"). Over the play, once per
// new game; gone at the first key, tap, click or pad button, or as soon as the toy moves. A pad press while it shows the
// keyboard first turns it to the pad's buttons. ?ctl shows it on any start (for checking it); a jump (?at=) skips it.
const CTL_SEEN = 'after-hours.controls-seen';
const ctlCard = { on: false, kind: null, t: 0, busy: false };
function ctlSeen() { try { return localStorage.getItem(CTL_SEEN) === '1'; } catch { return false; } }
function ctlCardShow() {
  if (ctlCard.on || (!params.has('ctl') && (ctlSeen() || params.has('at')))) return;
  try { localStorage.setItem(CTL_SEEN, '1'); } catch { /* fine */ }
  ctlCard.on = true; ctlCard.t = 0; ctlCard.kind = null; ctlCard.busy = true;
  const el = $('ctlCard'); el.classList.remove('going'); el.hidden = false;
  ctlCardDraw();
  const go = () => ctlCardHide();
  ctlCard.off = () => { removeEventListener('keydown', go, true); document.removeEventListener('touchstart', go, true); document.removeEventListener('mousedown', go, true); };
  setTimeout(() => { if (!ctlCard.on) return; addEventListener('keydown', go, true); document.addEventListener('touchstart', go, { capture: true, passive: true }); document.addEventListener('mousedown', go, true); }, 350);      // (not the key that started the game)
}
function ctlCardDraw() {
  const k = ctlKind(); if (k === ctlCard.kind) return; ctlCard.kind = k;
  $('ccBody').replaceChildren(controlsCard(k, { autogo: !!set.autogo, foot: k === 'pad' ? 'Any button' : k === 'touch' ? 'Tap to start' : 'Any key to start' }));
}
function ctlCardHide() {
  if (!ctlCard.on) return; ctlCard.on = false; if (ctlCard.off) ctlCard.off();
  const el = $('ctlCard'); el.classList.add('going'); setTimeout(() => { if (!ctlCard.on) el.hidden = true; }, set.reduce ? 0 : 360);
}
// Once a frame while it is up (tick): the pad, and the toy moving.
function ctlCardTick(dt) {
  if (!ctlCard.on) return;
  ctlCard.t += dt;
  if (G.state !== 'play') { if (G.state === 'title') ctlCardHide(); return; }
  const was = ctlCard.kind; ctlCardDraw();
  const busy = !!input._busy;
  if (busy && !ctlCard.busy && was === 'pad' && ctlCard.t > 0.35) ctlCardHide();
  ctlCard.busy = busy;
  if (ctlCard.t > 0.6 && Math.abs(G.vehicle.speed || 0) > 0.8) ctlCardHide();
}
for (const b of document.querySelectorAll('button.big')) b.disabled = true;
applySettings();

// ----------------------------------------------------------------- camera ---

// Three cameras (the owner, 2026-12-06, a player's wish: below the car, above it, inside it). C, the pad's B or CAM goes
// round them; the choice is kept in Settings. HIGH stands behind and above and looks down on the toy and the room (the
// old chase camera, raised: the easy one to drive with, and the one a new game starts with). LOW is a hand's breadth off
// the floor, close behind, looking up past the toy: the pictures tower. INSIDE is the driver's seat (G.view 'fpv').
// G.view stays 'chase' or 'fpv', which is all anything else asks; G.cam says which of the chase cameras.
// d, u: how far back and how high; l: how high the point looked at, 2.2 m ahead; dd, du, dl: the drone's.
const CAMS = {
  high: { d: 1.5, u: 0.78, l: 0.24, dd: 1.55, du: 0.72, dl: -0.12, fov: 70, name: 'High camera' },
  low: { d: 1.0, u: 0.1, l: 0.66, dd: 1.05, du: -0.32, dl: 0.3, fov: 76, name: 'Low camera' },
};
const CAM_ORDER = ['high', 'low', 'inside'];
function applyCam() {
  if (!CAM_ORDER.includes(set.cam)) set.cam = 'high';
  G.cam = set.cam === 'low' ? 'low' : 'high'; G.view = set.cam === 'inside' ? 'fpv' : 'chase';
  G.look.yaw = G.look.pitch = 0;
}
// Free look (src/input.js, look): yaw turns the camera round the toy (or the head, inside), pitch tips it (positive: from
// higher, looking down). Let go, and once the toy is moving it eases back behind it; standing still it stays where it was put.
G.look = { yaw: 0, pitch: 0, idle: 9 };
applyCam();
function freeLook(dt, v) {
  const L = G.look, d = input.look(dt);
  if (v.rail || G.ducted || (G.features && G.features.kit.camClose)) { L.yaw = L.pitch = 0; return; }
  if (d.x || d.y) { L.yaw = angDiff(L.yaw - d.x, 0); L.pitch = Math.max(-0.55, Math.min(0.85, L.pitch + d.y)); }
  L.idle = d.held || d.x || d.y ? 0 : L.idle + dt;
  if (L.idle > 0.8 && Math.abs(v.speed || 0) > 0.4) { const k = 1 - Math.exp(-dt * 2.4); L.yaw -= L.yaw * k; L.pitch -= L.pitch * k; }
}
// The name of the camera, a moment, when it is changed.
function camChip() {
  let c = $('camName');
  if (!c) { c = document.createElement('div'); c.id = 'camName'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); }
  c.textContent = set.cam === 'inside' ? 'Inside' : CAMS[G.cam].name; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  clearTimeout(camChip.t); camChip.t = setTimeout(() => c.classList.remove('on'), 1300);
}

function chase(dt, snap) {
  const v = G.vehicle, drone = v.kind === 'drone';
  if (snap) { G.look.yaw = G.look.pitch = 0; input.look(0); } else if (G.state === 'play') freeLook(dt, v);
  G.camYaw += angDiff(v.yaw, G.camYaw) * (snap ? 1 : Math.min(1, dt * (drone ? 6 : 4.2)));
  const DC = !drone && v.deckCam;      // (on the orange track: the way the toy points and its up, eased, src/toytrack.js _camAim)
  if (G.view === 'fpv' && DC) {
    camera.position.set(v.pos.x + DC.f.x * 0.25 + DC.u.x * 0.17, v.pos.y + DC.f.y * 0.25 + DC.u.y * 0.17, v.pos.z + DC.f.z * 0.25 + DC.u.z * 0.17);
    camLook.set(v.pos.x + DC.f.x * 3 + DC.u.x * 0.3, v.pos.y + DC.f.y * 3 + DC.u.y * 0.3, v.pos.z + DC.f.z * 3 + DC.u.z * 0.3);
    camera.up.copy(DC.u); camera.lookAt(camLook);
  } else if (G.view === 'fpv') {
    // A car on a slope looks along it (its tilt, nose down positive): looking level from a steep ramp or the scavengers' duct
    // slides, the view went straight through the floor or the duct's lining and out under the building. In the air it stays level.
    const tl = drone || v.air || v.rail ? 0 : Math.max(-0.9, Math.min(0.9, v.tilt || 0)), ct = Math.cos(tl), st = Math.sin(tl);
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), ahead = drone ? 0.12 : 0.25 * ct + 0.17 * st, upk = drone ? 0 : 0.17 * ct - 0.25 * st;
    camera.position.set(v.pos.x + fx * ahead, v.pos.y + upk, v.pos.z + fz * ahead);
    const ly = v.yaw + G.look.yaw, lx = Math.sin(ly), lz = Math.cos(ly), lp = Math.tan(Math.max(-0.5, Math.min(0.75, G.look.pitch))) * 3;      // (free look: the head turns, the car does not)
    camLook.set(v.pos.x + lx * 3 * ct, v.pos.y + (drone ? -0.25 - (set.reduce ? 0 : v.pitch * 2) : 0.3 * ct - 3 * st) - lp, v.pos.z + lz * 3 * ct);      // (Reduce motion: the view does not nod with every push, as it does not roll, two lines down)
    camera.up.set(0, 1, 0);
    camera.lookAt(camLook);
    if (!set.reduce) camera.rotateZ(-(v.roll || 0) * (drone ? 0.9 : 1.4));
  } else {
    const P = CAMS[G.cam] || CAMS.high, cy0 = G.camYaw + G.look.yaw, fx = Math.sin(cy0), fz = Math.cos(cy0);
    // (G.camPull, 0 to 1: the base's lockdown, src/baserun.js, stands it further back and higher, so a robot on your tail is in the picture)
    const pull = G.camPull || 0, d0 = (drone ? P.dd : P.d) * (1 + 0.75 * pull), u0 = (drone ? P.du : P.u) + 0.55 * pull;      // (high enough to see over one on the toy's tail)
    // (free look tips the camera round the toy: higher looking down, or lower looking up)
    const r0 = Math.hypot(d0, u0), el = Math.max(-0.3, Math.min(1.3, Math.atan2(u0, d0) + G.look.pitch)), dist = r0 * Math.cos(el), up = r0 * Math.sin(el);
    want.set(v.pos.x - fx * dist, v.pos.y + up, v.pos.z - fz * dist);
    const ay = v.yaw + G.look.yaw;
    tmp.set(v.pos.x + Math.sin(ay) * 2.2, v.pos.y + (drone ? P.dl : P.l) - 0.9 * Math.sin(G.look.pitch), v.pos.z + Math.cos(ay) * 2.2);
    let rate = 10;
    if (DC) {
      // On the orange track: behind along the way it points and up by its up, so round the loop the room turns about it.
      // (G.camYaw kept with it, so that off the track the camera carries on from where it is.)
      // (DC.close, 0 to 1: through the chrome skull, in close and low behind it, so the camera is not left inside the skull.)
      const f = DC.f, u = DC.u, cl = 1 - 0.62 * (DC.close || 0), cu = 1 - 0.8 * (DC.close || 0);
      want.set(v.pos.x - f.x * dist * cl + u.x * up * cu, v.pos.y - f.y * dist * cl + u.y * up * cu, v.pos.z - f.z * dist * cl + u.z * up * cu);
      const l = drone ? P.dl : P.l; tmp.set(v.pos.x + f.x * 2.2 + u.x * l, v.pos.y + f.y * 2.2 + u.y * l, v.pos.z + f.z * 2.2 + u.z * l);
      if (Math.hypot(f.x, f.z) > 0.3) G.camYaw = Math.atan2(f.x, f.z);
      rate = 12 + 28 * (DC.tight || 0);      // (through the pretzel, kept in step with the deck as it turns over: src/toytrack.js _camAim)
    } else if (v.rail) {
      // On the loop: stand back and to one side, and watch it go round.
      const L = v.rail.L;
      want.set(L.x - v.rail.way * (L.r + 2.5), L.r * 1.05, L.z - 2.4);
      tmp.set((v.pos.x + L.x) / 2, (v.pos.y + L.r) / 2, v.pos.z);
      rate = 5;
    } else if (slow.cine > 0.02 && slow.eye) {
      // A work caught in the air: the camera stays with the car, swings round it away from the work (so the car is
      // seen against it), and turns to look between the two, mostly at the work. The car flies on regardless.
      const a = slow.eye, k = slow.cine;
      const off = angDiff(Math.atan2(a.x - v.pos.x, a.z - v.pos.z), G.camYaw), m = Math.abs(off);
      const swing = Math.sign(off) * Math.min(m * 0.75, 1.2) * Math.min(1, (Math.PI - m) / 0.7) * k;      // and back behind once the work is well past
      const cy = G.camYaw + swing, back = dist * (1 + 0.3 * k);
      want.set(v.pos.x - Math.sin(cy) * back, v.pos.y + up + 0.12 * k, v.pos.z - Math.cos(cy) * back);
      // From where the camera is: as far round to the work as keeps the car within 0.6 rad of the middle.
      const cp = camera.position;
      camTry.set(v.pos.x - cp.x, v.pos.y + 0.15 - cp.y, v.pos.z - cp.z); const dc = camTry.length() || 1; camTry.divideScalar(dc);
      camHit.set(a.x - cp.x, a.y - cp.y, a.z - cp.z).normalize();
      const th = Math.acos(Math.max(-1, Math.min(1, camTry.dot(camHit)))), t = th > 2.8 ? 0 : Math.min(0.7, 0.6 / Math.max(th, 1e-3));
      if (th > 1e-3 && t > 0) { const sn = Math.sin(th); camTry.multiplyScalar(Math.sin((1 - t) * th) / sn).addScaledVector(camHit, Math.sin(t * th) / sn); }
      cine.copy(cp).addScaledVector(camTry, Math.max(dc, 1.5));
      tmp.lerp(cine, k);
      rate = 10 - 3 * k;
    }
    // The camera stays in the same space as the toy: it is walked out from the toy towards where it wants to be, and
    // stops at the first wall in the way. (Just being inside some room is not enough: that lets it sit in the room
    // next door, or out in the street, looking in through the wall.)
    {
      if (DC) camFrom.set(v.pos.x + DC.u.x * 0.22, v.pos.y + DC.u.y * 0.22, v.pos.z + DC.u.z * 0.22); else camFrom.set(v.pos.x, v.pos.y + 0.22, v.pos.z);
      const D = camFrom.distanceTo(want), n = Math.max(1, Math.ceil(D / 0.1)); let good = 0;
      const solid = camSolids(camFrom, want, v.pos);      // (and the solid things confine() leaves out for it: a plinth, a planter, the front of a building seen from outside)
      // Tall furniture stops it too, as a wall does (shelving, cases, booths, the snow wave on the roof: anything in
      // plan.obstacles standing over 0.6 m), so it never ends up inside one with the toy hidden. Picked out once a frame
      // from those near the line it walks out along.
      camObs.length = 0;
      { const P = 0.12, x0 = Math.min(camFrom.x, want.x) - P, x1 = Math.max(camFrom.x, want.x) + P, z0 = Math.min(camFrom.z, want.z) - P, z1 = Math.max(camFrom.z, want.z) + P, y0 = Math.min(camFrom.y, want.y) - P, y1 = Math.max(camFrom.y, want.y) + P;
        for (const o of G.plan.obstacles) if (o.y1 - o.y0 > 0.6 && o.x1 > x0 && o.x0 < x1 && o.z1 > z0 && o.z0 < z1 && o.y1 > y0 && o.y0 < y1 && !(o.gate && o.gate.off) && !(DC && o.toytrack)) camObs.push(o); }
      const inObs = p => { for (const o of camObs) if (p.x > o.x0 - 0.1 && p.x < o.x1 + 0.1 && p.z > o.z0 - 0.1 && p.z < o.z1 + 0.1 && p.y > o.y0 - 0.05 && p.y < o.y1 + 0.1) return true; return false; };
      for (let i = 1; i <= n; i++) {
        camTry.lerpVectors(camFrom, want, i / n); camHit.copy(camTry);
        if (confine(G.plan, camHit, 0.14, true, null, true) && camHit.distanceToSquared(camTry) > 0.0009) break;
        if (camObs.length && inObs(camTry)) break;
        if (solid.length && inSolid(solid, camTry, 0.1)) break;
        good = i;
      }
      if (good < n) {
        const f = good / n; want.lerpVectors(camFrom, want, f);
        want.y += (1 - f) * 0.55;                         // pressed up against the toy: come up and look down on it instead
        camTry.set(v.pos.x + Math.sin(v.yaw) * 0.3, v.pos.y + 0.1, v.pos.z + Math.cos(v.yaw) * 0.3); tmp.lerp(camTry, Math.min(1, (1 - f) * 1.4));
        confine(G.plan, want, 0.14, true, null, true); rate = Math.max(rate, 18);
      }
    }
    // Never under the floor: whichever floor that is, on this level.
    // (Out of doors the ground is hills and drifts: the highest of the ground under it and just round it, and well clear,
    // or the snow a hand's breadth in front of the lens is cut away by the near plane.)
    // (A toy riding a lift: the landing it is on its way up to, or has just left, is not the camera's floor. Looked for from
    // 0.3 m under it, the landing threw the camera up over itself, half a metre in one frame, with the toy still below; and
    // on the way down it held the camera there while the toy sank metres under it. On a lift no floor above the toy counts.)
    const out = !G.roomId && !G.ducted, lifted = out && onLift(v);      // (in the scavengers' duct, src/scavengers.js, there is no room and no open ground either: the camera is where that file stands it)
    { const top = lifted ? v.pos.y + 0.05 : Math.max(want.y, v.pos.y) + 0.3, gy = out ? groundRound(want, 0.4, top) : groundAt(G.plan, want.x, want.z, top, 0), up = out ? 0.26 : 0.1; if (want.y < gy + up) want.y = gy + up; }
    const cc = G.features && G.features.kit.camClose;
    if (cc) { want.set(cc.at.x, cc.at.y, cc.at.z); tmp.set(cc.look.x, cc.look.y, cc.look.z); rate = 6; }      // a feature can stand the camera somewhere (features.js k.camClose)
    // (hard: stood there as it is, with no easing: in a duct, src/ductcam.js, the feature has eased it already, and kept it inside;
    // eased again from here it cut through the duct's shell, and out of doors the ground under the street lifted it out of the staff vent onto the street)
    const hard = !!(cc && cc.hard), cut = !!(cc && cc.cut);      // (cut: a cut to somewhere else, where and what it looks at both at once: src/guards.js, the toy carried to the bin)
    camera.position.lerp(want, snap || hard || cut ? 1 : 1 - Math.exp(-dt * rate));
    // ...and where it actually is, on its way there, as well as where it is going: it must not cut the corner through a crest.
    if (out && !hard) { const gy = groundRound(camera.position, 0.4, lifted ? v.pos.y + 0.05 : Math.max(camera.position.y, v.pos.y) + 0.3); if (camera.position.y < gy + 0.22) camera.position.y = gy + 0.22; }
    camLook.lerp(tmp, snap || cut ? 1 : 1 - Math.exp(-dt * (14 + (DC ? 26 * (DC.tight || 0) : 0))));
    if (DC && !cc) camera.up.copy(DC.u); else camera.up.set(0, 1, 0);
    camera.lookAt(camLook);
  }
  const ccFov = G.features && G.features.kit.camClose && G.features.kit.camClose.fov;      // (a feature standing the camera somewhere can narrow it too)
  const fov = ccFov || (G.view === 'fpv' ? 84 : (CAMS[G.cam] || CAMS.high).fov) + (set.reduce ? 0 : Math.min(14, Math.abs(v.speed) * 1.1)) + (G.view === 'fpv' ? 0 : 6 * (G.camPull || 0)) + (set.reduce || !v.deckCam ? 0 : 12 * (v.deckCam.kick || 0));      // (a booster on the orange track kicks the view wide: src/toytrack.js)
  camera.fov += (fov - camera.fov) * (snap ? 1 : Math.min(1, dt * 5));
  camera.updateProjectionMatrix();
}

// ------------------------------------------------------------------- air ---

const movers = [], prev = new THREE.Vector3(0, -99, 0), here = new THREE.Vector3();
const camFrom = new THREE.Vector3(), camTry = new THREE.Vector3(), camHit = new THREE.Vector3();
// The highest ground under a point and at four places `r` round it (at or below `top`).
const _ROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
// Is the toy standing on (or over) the floor of a lift?
function onLift(v) { const u = G.plan.under; groundAt(G.plan, v.pos.x, v.pos.z, v.pos.y + 0.05, 0); const s = G.plan.under; G.plan.under = u; return !!(s && s.lift); }
function groundRound(p, r, top) { const u = G.plan.under; let g = -1e9; for (const [dx, dz] of _ROUND) { const y = groundAt(G.plan, p.x + dx * r, p.z + dz * r, top, 0); if (y > g) g = y; } G.plan.under = u; return g; }
// What the chase camera's boom must also stop at out of doors, besides the walls confine() finds: solid blocks taller
// than 0.6 m and at least half a metre across (a lion's plinth, a planter: not a lamp post or a railing, which it may
// pass), and the buildings (the front of the museum is a room's edge to confine(), and the camera went through it).
// Gathered once a frame from round the boom, then each step along it is tested against those few.
const _solids = [];
function camSolids(a, b, toy) {
  _solids.length = 0;
  const P = G.plan, x0 = Math.min(a.x, b.x) - 0.3, x1 = Math.max(a.x, b.x) + 0.3, z0 = Math.min(a.z, b.z) - 0.3, z1 = Math.max(a.z, b.z) + 0.3;
  if (!P.masses.some(m => toy.x > m.x0 && toy.x < m.x1 && toy.z > m.z0 && toy.z < m.z1)) {      // (out of doors only: indoors is the rooms' business)
    for (const o of P.obstacles) {
      if (o.x1 < x0 || o.x0 > x1 || o.z1 < z0 || o.z0 > z1 || o.train || (o.gate && o.gate.off)) continue;
      if (o.y1 - o.y0 > 0.6 && Math.min(o.x1 - o.x0, o.z1 - o.z0) >= 0.5) _solids.push(o);
    }
    for (const m of P.masses) if (!(m.x1 < x0 || m.x0 > x1 || m.z1 < z0 || m.z0 > z1) && toy.y < m.top - 0.4) _solids.push({ x0: m.x0 - 0.25, x1: m.x1 + 0.25, z0: m.z0 - 0.25, z1: m.z1 + 0.25, y0: -50, y1: m.top });      // (a little wide: plinths and pilasters stand proud of a building's line)
  }
  return _solids;
}
function inSolid(list, p, r) { for (const o of list) if (p.x > o.x0 - r && p.x < o.x1 + r && p.z > o.z0 - r && p.z < o.z1 + r && p.y > o.y0 && p.y < o.y1 + r) return true; return false; }
const camObs = [];                                         // (the tall obstacles near the camera's line this frame)

// A word or two in the middle of the screen when you pull something off.
let calloutUntil = 0, calloutHeld = 0;
function callout(text, o = {}) {
  if (G.t < calloutHeld) return;                       // a lap or the finish is on screen: a trick can wait
  words.callout(text, o);                              // (the channel puts it up, and the toast steps aside: src/words.js)
}

// What the race has to say: a lap done, the finish, a place gained or lost. Big, short, and held long enough to read.
function raceNews(e) {
  if (e.type === 'place') {
    const el = $('rFlash');
    el.textContent = `${e.up ? '↑' : '↓'} ${ordinal(e.place)}`;
    el.className = e.up ? 'up' : 'down'; void el.offsetWidth; el.classList.add('on');
    clearTimeout(raceNews.t); raceNews.t = setTimeout(() => el.classList.remove('on'), 1500);      // (put away once shown: with Reduce motion nothing else would ever take it off. As the stunt call.)
    return;
  }
  const el = $('trick'), big = e.type === 'finish' ? `FINISH — ${ordinal(e.place)}` : e.final ? `LAP ${e.lap} — FINAL LAP` : `LAP ${e.lap} / ${e.laps}`;
  const small = e.type === 'finish' ? `LAP ${e.laps}  ${clockText(e.split)}  ·  TOTAL ${clockText(e.total)}` : `LAP ${e.n}  ${clockText(e.split)}`;
  el.innerHTML = ''; el.append(big); const s = document.createElement('small'); s.textContent = small; el.append(s);
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  calloutUntil = G.t + 2.2; calloutHeld = G.t + 2; words.occupy(2.2);
}

function trickName(l) {
  const parts = [];
  if (l.flips) parts.push((Math.abs(l.flips) > 1 ? ['', '', 'DOUBLE ', 'TRIPLE ', 'QUAD '][Math.min(4, Math.abs(l.flips))] : '') + (l.flips < 0 ? 'BACKFLIP' : 'FRONT FLIP'));
  if (l.spins) parts.push(`${l.spins * 180}`);
  return parts.join(' + ');
}

// Slow motion. Leave a ramp with a picture alongside and the world drops to
// half speed, the camera turns to the work, and that one work is lit up and
// named until the wheels are down again. The car keeps all its speed.
const slow = G.slow = { k: 1, target: 1, art: null, live: false, boost: 0, cine: 0, until: 0, caught: null, eye: null };      // caught: a Stunt Look's work this air; eye: the work the camera turns to
const cine = new THREE.Vector3();
let bestAir = 0;
try { bestAir = +localStorage.getItem('after-hours.air') || 0; } catch { /* no storage */ }

// With slow motion off (or motion reduced) a jump still lights the work and names it; time and camera stay put.
const calmAir = () => set.reduce || !set.slowmo;

function endFlyby() {
  slow.k = slow.target = 1; slow.live = false; slow.boost = slow.cine = 0; slow.until = 0; slow.caught = slow.eye = null;
  if (slow.art && G.museum) G.museum.spotlight(slow.art, 0);
  slow.art = null;
  renderer.toneMappingExposure = 1.15;
  document.body.classList.remove('flyby', 'cine');
  sound.setSlow(1);
}

function flight(v, real, racing) {
  if (v.kind === 'car') {
    if (v.jumped) { v.jumped = false; sound.boing(); }
    // A hop off the flat is just a hop; it takes a ramp, or real height, to stop time.
    if (v.launched > 0.42 && (!v.fromHop || v.launched > 1.0)) {
      const art = G.museum.beside(v.pos, v.vel, v.launched, G.roomId);
      if (art) {
        if (slow.art && slow.art !== art) G.museum.spotlight(slow.art, 0);
        slow.art = art; slow.live = true; slow.target = !calmAir() ? 0.5 : 1;
        const el = $('flyby');
        el.querySelector('.t').textContent = art.work.t;
        el.querySelector('.a').textContent = [art.work.a, art.work.d].filter(Boolean).join(', ');
        sound.swell();
      }
    }
    if (v.landed) {
      sound.bump(1.5 + v.landed.impact * 0.8);
      const trick = trickName(v.landed);
      if (v.landed.crash) callout('WRONG WAY UP', { minor: true });
      else if (v.landed.perfect) { callout('PERFECT LANDING!\n' + trick); sound.perfect(); }
      else if (trick) { callout(trick, { minor: true }); sound.lap(); }
      else if (v.landed.air > 1.1) callout(`${v.landed.air.toFixed(1)} SECONDS OF AIR`, { minor: true });      // (minor: dropped if a line is up: the stunt line says it too)
      if (v.landed.air > 0.35) {
        const best = v.landed.air > bestAir + 0.005;
        if (best) { bestAir = v.landed.air; try { localStorage.setItem('after-hours.air', bestAir.toFixed(2)); } catch { /* fine */ } }
        G.airMsg = { text: `AIR ${v.landed.air.toFixed(2)} S  ${v.landed.dist.toFixed(1)} M${best ? ' *' : ''}`, until: G.t + 3.5 };
      }
      // (no "You are on the furniture. Nobody saw." nor "Down the Grand Staircase without touching a step.": the air line says it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    if (slow.live && !v.air) { slow.live = false; slow.until = G.t + 1.1; }
    if (v.rail) slow.target = v.rail.top && v.rail.th < Math.PI * 1.5 && !calmAir() ? 0.4 : 1;
    else if (!slow.live) slow.target = 1;
    if (v.looped) { v.looped = false; sound.lap(); G.airMsg = { text: 'LOOP', until: G.t + 3 }; }
    if (v.fellOff) { v.fellOff = false; if (!racing) once('fell', 'It wants a longer run at it.'); }
  } else if (slow.live) { slow.live = false; slow.target = 1; }
  slow.k += (slow.target - slow.k) * Math.min(1, real * (slow.target < slow.k ? 12 : 4));
  const on = slow.live ? 1 : 0;
  slow.boost += (on - slow.boost) * Math.min(1, real * (on ? 8 : 2.5));
  // The camera turns to the work while the car is in the air, and back to the chase once it is down.
  if (v.kind !== 'car' || !v.air) slow.caught = null;
  const eye = v.kind === 'car' && v.air && !racing && G.view === 'chase' && !calmAir() ? slow.caught || (slow.live ? slow.art : null) : null;
  if (eye) slow.eye = eye;
  slow.cine += ((eye ? 1 : 0) - slow.cine) * Math.min(1, real * (eye ? 4 : 1.8));
  if (!eye && slow.cine < 0.02) { slow.cine = 0; slow.eye = null; }
  if (slow.art) {
    G.museum.spotlight(slow.art, slow.boost);
    if (!slow.live && slow.boost < 0.02) { G.museum.spotlight(slow.art, 0); slow.art = null; }
  }
  renderer.toneMappingExposure = 1.15 - 0.3 * slow.boost;
  const showing = slow.live || G.t < slow.until;
  document.body.classList.toggle('flyby', showing);
  document.body.classList.toggle('cine', (showing && !racing && !calmAir()) || !!G.hideHud);      // (G.hideHud: a cut of a feature's own, src/baserun.js's reveal)
  sound.setSlow(slow.k);
}

// Leave the toy where it is and stand in front of the work like a person.
function beginStudy(art) {
  if (G.features) G.features.look(art);
  tm.event('look', art.work.id, { t: String(art.work.t || '').slice(0, 80), room: art.room });
  tm.looks = (tm.looks || 0) + 1;
  endFlyby();
  // On a phone the label would sit on the work, so it says its piece and fades; INFO brings it back.
  const brief = input.usedTouch || innerHeight <= 520;
  G.study = { art, t: 0, at: performance.now(), life: lifeOf(art.work.id) || null, played: 0, from: camera.position.clone(), look: camLook.clone(), fov: camera.fov, label: true, wide: innerWidth > 720 ? 0.72 : 1, brief, hideAt: brief ? 6 : Infinity };
  setLabel(true);
  G.lamp.intensity = G.lampOn ? 14 : 0;                  // dip the headlamp while you look
  words.clear();
  G.state = 'study';
  stuntDone();                                           // a stunt's score still up is not to come back after the look
  art.focus = true;
  G.museum.see(art);
  // Nothing between you and the work: the toy and the stunt kit are put away while you look.
  G.vehicle.group.visible = false; G.car.shadow.visible = G.drone.shadow.visible = false; G.museum.kit.visible = false; G.props.group.visible = false;
  if (art.obj) { const dx = G.vehicle.pos.x - art.x, dz = G.vehicle.pos.z - art.z, d = Math.hypot(dx, dz) || 1; art.nx = dx / d; art.nz = dz / d; art.rot = Math.atan2(art.nx, art.nz); }
  if (art.wakeAt < 0) { art.wakeAt = G.museum.time; G.museum._waking.add(art); }
  const w = art.work, el = $('label');
  if (!G.seen.some(s => s.id === w.id)) {
    G.seen.push({ id: w.id, t: w.t, a: w.a, img: w.img });
    try { localStorage.setItem('after-hours.seen', JSON.stringify(G.seen)); } catch { /* fine */ }
  }
  score.look(art);
  fillLabel(art);
  el.hidden = false;
  $('placard').hidden = true;
  $('hud').classList.add('studying');
  sound.bell(293.66, 0, 0.05, 3.5);
}
// The label card's words for a work (a museum art): the look's, here; and the Moon museum's (src/voyage.js), the same card.
function fillLabel(art) {
  const el = $('label'), w = art.work;
  // How often you have looked at it, and, when the server can say, how often everybody has.
  { const line = el.querySelector('.v'); line.textContent = score.yours(w.id); score.everyone(w.id).then(n => { if (n > 0 && G.study && G.study.art === art) line.textContent = `${score.yours(w.id)} \u00b7 Seen ${n.toLocaleString()} time${n === 1 ? '' : 's'} by everyone`; }).catch(() => {}); }
  el.querySelector('.t').textContent = w.t;
  el.querySelector('.a').textContent = [w.a, w.d].filter(Boolean).join(', ');
  el.querySelector('.m').textContent = w.m;
  el.querySelector('.alt').textContent = w.alt || '';
  el.querySelector('.g').textContent = [art.fill ? 'Not on view at the museum; brought up from its stores for this room' : art.store ? 'Not on view at the museum; shown here so this room has a painting' : w.lent ? `Hangs in ${w.g}; shown here because this room had nothing on view` : w.g, art.mini ? 'one inch to the foot' : art.obj ? `${Math.round(art.h * 100)} cm tall` : `${Math.round(art.w * 100)} × ${Math.round(art.h * 100)} cm on the wall`].filter(Boolean).join(' · ');
  el.querySelector('.c').textContent = w.c ? `${w.c}. Image: Art Institute of Chicago, shown for non-commercial use.` : '';
  el.querySelector('.z').textContent = '';
  numberLabel(art);
  el.querySelector('a').href = pageUrl(w);
}
G.fillLabel = fillLabel;

// The dogs at their poker, on the roof: looked at like any other picture, but it is not one of the
// museum's, so nothing about it is counted, kept in the notebook or sent anywhere.
function lookAtEasel(art) {
  endFlyby();
  const brief = input.usedTouch || innerHeight <= 520, w = art.work;
  G.study = { art, t: 0, from: camera.position.clone(), look: camLook.clone(), fov: camera.fov, label: true, wide: innerWidth > 720 ? 0.72 : 1, brief, hideAt: brief ? 6 : Infinity };
  setLabel(true);
  G.lamp.intensity = G.lampOn ? 14 : 0;
  words.clear();
  G.state = 'study';
  G.vehicle.group.visible = false; G.car.shadow.visible = G.drone.shadow.visible = false; G.museum.kit.visible = false; G.props.group.visible = false;
  const el = $('label'), put = (q, text) => { const n = el.querySelector(q); if (n) n.textContent = text; };
  put('.v', ''); put('.z', ''); $('label').querySelector('.no').hidden = true; put('.t', w.t); put('.a', `${w.a}, ${w.d}`); put('.m', w.m); put('.alt', w.alt); put('.g', w.g); put('.c', w.note);
  el.querySelector('a').href = w.url || '#'; el.querySelector('a').textContent = w.url ? 'Read about it \u2197' : ''; put('.a', [w.a, w.d].filter(Boolean).join(', '));
  el.hidden = false; $('placard').hidden = true; $('hud').classList.add('studying');
  sound.bell(293.66, 0, 0.05, 3.5);
}

// A woken work's number among the twenty, in the visitors' numerals, on its label ("No. 7": src/twenty.js).
function numberLabel(art) {
  const el = $('label').querySelector('.no'), n = G.twenty ? G.twenty.numberOf(art) : 0;
  el.hidden = !n; el.innerHTML = n ? `${G.twenty.glyph(n)}No. ${n}` : '';
  if (n) el.setAttribute('aria-label', `Number ${n} of the ${ROOM} woken`);
}
G.numberLabel = numberLabel;
G.showLabel = () => setLabel(true);      // (the label brought back up: for anything that has something to say on it)

function setLabel(on) {
  const s = G.study;
  if (!s) return;
  s.label = on;
  // The picture the Director's whiteboard names, once the board has been read: E (a pad's A, TOUCH on glass) touches the part
  // it says, and Esc (B) steps back instead (src/secret.js, wants). Said here, on the label.
  { const tk = $('touchKey'), bk = $('backKey').firstElementChild, sec = G.secret, yes = !!(sec && sec.wantsFor(s.art)); tk.hidden = !yes;
    if (yes) { tk.firstElementChild.textContent = input.usedTouch ? 'TOUCH' : E(); tk.lastElementChild.textContent = 'touch ' + sec.clue.part; }
    bk.dataset.key = yes ? 'Esc' : 'E'; bk.dataset.pad = yes ? 'B' : 'X'; bk.textContent = input.pad ? bk.dataset.pad : bk.dataset.key; }
  if (on && s.brief) s.hideAt = s.t + 7;
  $('label').classList.toggle('away', !on);
  $('bInfo').setAttribute('aria-pressed', on);
}

function endStudy(force) {
  if (!G.study) return;
  if (!force && G.secret && G.secret.holding) return;      // (the Seurat's show, and the wall turning after it, cannot be stopped: src/secret.js)
  if (G.study.at) { // How long the look was, and for a living work how long it was seen alive (its show past the wake: src/paintlife.js). (Not the dogs' easel: lookAtEasel.)
    const S = G.study, secs = Math.round((performance.now() - S.at) / 100) / 10, w = S.art.work;
    tm.lookSecs = (tm.lookSecs || 0) + secs;
    if (S.life) { tm.lifeLooks = (tm.lifeLooks || 0) + 1; tm.lifeSecs = (tm.lifeSecs || 0) + S.played; if (S.played >= 4) (tm.lifeSeen || (tm.lifeSeen = new Set())).add(w.id); }
    tm.event('lookend', w.id, { t: String(w.t || '').slice(0, 80), s: secs, life: S.life ? 1 : 0, alive: Math.round(S.played * 10) / 10 });
  }
  G.wayOffer = null; $('bWay').hidden = true;
  G.study.art.focus = false;
  G.study = null;
  G.vehicle.group.visible = true; G.car.shadow.visible = G.vehicle.kind === 'car'; G.drone.shadow.visible = G.vehicle.kind === 'drone'; G.museum.kit.visible = true; G.props.group.visible = true;
  G.lamp.intensity = G.lampOn ? 70 : 0;
  G.state = 'play';
  $('label').hidden = true;
  $('label').querySelector('a').textContent = 'See it at artic.edu \u2197';
  $('hud').classList.remove('studying');
}

function studyCam(dt) {
  const s = G.study, a = s.art;
  s.t += dt;
  // Leave room for the label beside the work while it is up; once it has gone, the work takes the middle.
  s.wide += ((s.label && innerWidth > 720 ? 0.72 : 1) - s.wide) * Math.min(1, dt * 2.5);
  const fc = studyPose(a, s, camera.aspect, G.plan, want, tmp);
  const k = Math.min(1, s.t / 1.7), e = k * k * (3 - 2 * k);
  camera.position.lerpVectors(s.from, want, e);
  camLook.lerpVectors(s.look, tmp, e);
  // (a glance away for a moment, asked for by a feature: s.peek = { at, look, fov, k }; the green lamp's meld, down to the toy)
  const pk = s.peek; if (pk && pk.k > 0) { camera.position.lerp(pk.at, pk.k); camLook.lerp(pk.look, pk.k); }
  camera.up.set(0, 1, 0);
  camera.lookAt(camLook);
  // (and wider for a moment while the green lamp's readout hangs under the work and needs the room: src/scanholo.js zoomFov)
  const base = s.fov + (((fc && fc.fov) || 46) - s.fov) * e;
  s.zk = (s.zk || 0) + (Math.max(0, (s.zoomFov || 0) - base) - (s.zk || 0)) * Math.min(1, dt * 4);
  camera.fov = base + s.zk;
  if (pk && pk.k > 0) camera.fov += (pk.fov - camera.fov) * pk.k;
  camera.updateProjectionMatrix();
}
// Where the look stands and what it looks at, for a work at s.t into the look (s.wide: the room left for the label): into
// at and look; returns the work's own look camera, if it has one (a living work's: its fov). The museum's looks, and the
// Moon museum's (src/voyage.js), the same framing.
function studyPose(a, s, aspect, plan, at, look) {
  const fov = 46, tan = Math.tan(fov * Math.PI / 360), wide = s.wide;
  let dist = Math.max(a.h * 1.3 / (2 * tan), a.w * 1.3 / (2 * tan * aspect * wide), a.mini ? 0.75 : a.obj ? a.half + 0.5 : 1.1);
  dist *= 1 - 0.07 * Math.min(1, s.t / 30);          // and drift in, very slowly
  // On a wide screen, stand a little to one side so the label does not cover the work,
  // but stay square to the wall.
  const side = (a.w * 0.2 + 0.1) * (1 - wide) / 0.28, tx = Math.cos(a.rot), tz = -Math.sin(a.rot);
  // A work with something happening on the floor in front of it (a.floorFrame = { y, out, half, above? }: the floor, how
  // far out from the wall and how far either side, and room to leave over the work; src/paintlife.js) is framed with that floor below it, from a
  // person's eye height, looking a little down. (Never by drawing on the work: the floor is the stage.)
  const fl = a.floorFrame;
  let eyeY = a.y, lookY = a.y;
  if (fl) {
    const ch = fl.y + 1.45, top = a.y + a.h / 2 + (fl.above || 0.12) - ch, low = fl.y - ch, half = Math.max(a.w / 2 + 0.15, fl.half), room = tan * aspect * wide * 0.92;
    let d = dist;
    for (; d < 12; d += 0.05) if (Math.atan2(top, d) - Math.atan2(low, d - fl.out) <= fov * Math.PI / 180 * 0.9 && half / (d - fl.out) <= room * 1.4 && half / d <= room) break;
    dist = d * (1 - 0.07 * Math.min(1, s.t / 30));
    eyeY = ch; lookY = ch + Math.tan((Math.atan2(top, dist) + Math.atan2(low, dist - fl.out)) / 2) * dist;
  }
  // A work that comes alive (src/paintlife.js) may say exactly where to stand instead (fl.cam = { dist, side, height,
  // lookU, lookOut, lookH, fov }: out from the wall, along it, above the floor; and the point looked at): low, near, a little
  // to one side, so what comes out onto the floor fills the view and the work is still there above it.
  const fc = fl && fl.cam;
  // (since 2026-12-09 that camera is not stood at as it was: the look stands where the whole work and its show are in view,
  // src/lookframe.js, and fc says only that the work has a show)
  if (fc) return { fov: frameLife(a, fl, aspect, wide, s.t, at, look, plan ? p => confine(plan, p, 0.25, true, null, true) : null) };
  if (fc) at.set(a.x + a.nx * fc.dist * (1 - 0.05 * Math.min(1, s.t / 30)) + tx * fc.side, fl.y + fc.height, a.z + a.nz * fc.dist * (1 - 0.05 * Math.min(1, s.t / 30)) + tz * fc.side);
  else at.set(a.x + a.nx * dist - tx * side, eyeY, a.z + a.nz * dist - tz * side);
  if (plan) confine(plan, at, 0.25, true, null, true);
  if (a.obj) at.y = a.y;
  if (fc) look.set(a.x + a.nx * fc.lookOut + tx * fc.lookU, fl.y + fc.lookH, a.z + a.nz * fc.lookOut + tz * fc.lookU);
  else look.set(at.x - a.nx * dist, lookY, at.z - a.nz * dist);
  return fc || null;
}
G.studyPose = studyPose;

function attract(dt) {
  // Out on the avenue in the snow, drifting towards the front door and the lions.
  const sp = G.plan.spawn, k = 0.5 + 0.5 * Math.sin(G.t * 0.05 - 1.3);
  camera.position.set(sp.x - 13 + k * 5, (G.plan.street ? G.plan.street.y : 0) + 0.6 + 0.12 * Math.sin(G.t * 0.11), sp.z + 3.4 - k * 1.2);
  camLook.set(sp.x + 14, 3.6, sp.z - 0.6);
  camera.up.set(0, 1, 0);
  camera.lookAt(camLook);
  if (camera.fov !== 60) { camera.fov = 60; camera.updateProjectionMatrix(); }
  G.car.sync(dt);
}

// -------------------------------------------------------------------- HUD ---

// The map is its own module: a round radar in the corner and the whole building behind it.
const nav = createMap(G, { radarEl: $('map'), show, resume: () => act('resume'), say, THREE, scene, wallAt });
// Where everything to find and do is, for debugging how thickly the building is seeded: `secret` entries are counted on the
// Secrets screen (some stand at several places); `todo` entries are things to use that are not counted one by one.
// With ?secrets in the address they are all marked on the radar and the big map.
G.spots = () => {
  const P = G.plan, out = [], put = (kind, id, name, x, y, z) => { if (x != null && z != null) out.push({ kind, id, name, x, y: y || 0, z }); };
  const lv = y => y, tx = P.terrace;
  if (tx) { put('secret', 'poker', 'Card game on the roof', tx.x, tx.top, tx.z); { const e = G.poker.easel && G.poker.easel.x != null ? G.poker.easel : G.poker.art; if (e) put('secret', 'dogs', 'A Friend in Need, on its easel', e.x, e.fy, e.z); } }
  if (G.shop && G.shop.at) put('secret', 'stall', 'Toy stall', G.shop.at.x, G.shop.at.y, G.shop.at.z);
  if (P.rink) put('secret', 'hockey', 'Hockey pond', P.rink.x, 0, P.rink.z);
  for (const c of P.heistConsoles || []) put('secret', 'heist', 'Big red button', c.x, c.y, c.z);
  if (G.paint && G.paint.spot) put('secret', 'easel', 'Easel in the studio', G.paint.spot.x, G.paint.spot.y, G.paint.spot.z);
  if (G.simon && G.simon.at) put('secret', 'simon', 'Colour pedestal', G.simon.at.x, G.simon.at.y, G.simon.at.z);
  for (const a of G.arcade.list) put('secret', a.bonus ? 'outpost' : 'arcade:' + a.id, 'Monitor: ' + (a.Game && a.Game.title || a.id), a.x, a.y, a.z);
  if (P.grounds.tree) put('secret', 'presents', 'Parcels under the tree', P.grounds.tree.x, 0, P.grounds.tree.z);
  if (P.lakefront) put('secret', 'harbour', 'Breakwater light (drone)', P.lakefront.light.x, 0, P.lakefront.light.z);
  if (P.repair) put('secret', 'repair', 'Conservation line', P.repair.x, P.repair.y, P.repair.z);
  for (const b of G.boards.list) put(b.id === 'clue' ? 'secret' : 'todo', b.id === 'clue' ? 'boards' : 'board', b.id === 'clue' ? 'Director\u2019s whiteboard (the clue)' : 'Whiteboard', b.x, b.y - 1.6, b.z);
  for (const r of P.rooms) if (r.secret && /vault|storage/i.test(r.gallery)) { put('secret', 'vault', 'Sub-level 9', (r.x0 + r.x1) / 2, r.y, (r.z0 + r.z1) / 2); put('secret', 'ufo', 'The thing on the pedestal', (r.x0 + r.x1) / 2 + 2, r.y, (r.z0 + r.z1) / 2); }
  if (G.secret && G.secret.door) put('todo', 'hidden-door', 'Hidden door', G.secret.door.x != null ? G.secret.door.x : (G.secret.door.x0 + G.secret.door.x1) / 2, G.secret.door.y, G.secret.door.z != null ? G.secret.door.z : (G.secret.door.z0 + G.secret.door.z1) / 2);
  for (const p of (G.piano && G.piano.list) || []) put('secret', p.id, 'Piano', p.O.x, Math.round(p.O.y - 0.7), p.O.z);
  for (const m of (G.vending && G.vending.list) || []) put('todo', 'vending', 'Vending machine', m.x, m.y, m.z);
  if (G.vending && G.vending.list && G.vending.list[0]) { const m = G.vending.list[0]; put('secret', 'vending', 'Vending machines (any)', m.x, m.y, m.z); }
  for (const c of (G.cinema && G.cinema.screens) || []) put('todo', 'cinema', 'Film screen', c.x, c.room.y, c.z);
  if (G.cinema && G.cinema.screens[0]) { const c = G.cinema.screens[0]; put('secret', 'cinema', 'The late showing (any screen)', c.x, c.room.y, c.z); }
  put('secret', 'traffic', 'Stop the traffic', -11, (P.street || {}).y || 0, P.facade.cz);
  if (P.cut) put('secret', 'train', 'Watch a train from the footbridge', (P.grounds.rail.x0 + P.grounds.rail.x1) / 2, 0, P.cut.open[0] ? P.cut.open[0].z1 + 2 : 18);
  if (G.features) out.push(...G.features.spots());
  void lv; return out;
};
if (params.has('secrets')) setTimeout(function mark() { if (!G.museum || !G.plan || !G.poker || !G.boards || !G.arcade || G.state === 'title' && !G.vehicle) return setTimeout(mark, 500); try { G.mapMarks = G.spots().filter(q => !q.unseen).map(q => ({ x: q.x, y: q.y, z: q.z, colour: q.kind === 'secret' ? '#ff4d6d' : '#4dd2ff', ring: q.kind === 'secret' })); } catch (e) { console.error(e); } }, 500);
// The secrets you have found, where they are, for the big map (a gold star on each, as it is found; never the ones still to find).
G.foundSpots = () => { try { return G.spots().filter(q => q.kind === 'secret' && secrets.has(q.id)); } catch { return []; } };
const opening = G.opening = new Opening(G, { THREE, scene, camera, sound });
// Where in the opening a player is (telemetry): each card, the night, the flight, and the hand-over or the skip. (The
// first card comes before the session row exists, so each is sent a moment later, once it does.)
opening.onStage = (stage, data = {}) => { tm.opening = stage; queueMicrotask(() => tm.event('opening', stage, data)); };
const loop = G.loop = new LoopHud(G, { secrets, score, say });
G.nav = nav;                                         // G.nav.goTo({ x, y, z, label }) lights the way to a spot; G.mapMarks = [{ x, y, z, colour, ring }] puts marks on it

const knobL = $('stickL').firstElementChild, knobR = $('stickR').firstElementChild;
let frame = 0;
function hud() {
  const v = G.vehicle, st = input.sticks, k = input.usedTouch ? 38 : 30;
  const th = input.thumb, sl = $('stickL');
  if (input.usedTouch) {
    // The thumbstick is drawn where the thumb came down.
    knobL.style.transform = `translate(${th.x * k}px,${-th.y * k}px)`;
    sl.classList.toggle('live', th.on);
    if (th.on) { sl.style.left = th.ox - 64 + 'px'; sl.style.top = th.oy - 64 + 'px'; sl.style.bottom = 'auto'; } else { sl.style.left = sl.style.top = sl.style.bottom = ''; }
  } else knobL.style.transform = `translate(${st.lx * k}px,${-st.ly * k}px)`;
  knobR.style.transform = `translate(${st.rx * k}px,${-st.ry * k}px)`;
  if (frame % 6 === 0) {
    document.body.classList.toggle('touch', input.usedTouch);
    const kmh = Math.round(Math.hypot(v.vel.x, v.vel.z) * 3.6);
    $('lcdA').textContent = `${v.kind === 'drone' ? (garage.on.drone === 'ufo' ? 'UFO' : 'DRONE') : 'CAR'}  ${String(kmh).padStart(2, ' ')} KM/H`;
    $('lcdB').textContent = v.kind === 'drone' ? `ALT ${(v.pos.y - (v.floor || 0.07) + 0.07).toFixed(1)} M`
      : G.airMsg && G.t < G.airMsg.until ? G.airMsg.text : (G.lampOn ? 'LIGHTS ON' : 'LIGHTS OFF');
    if (!G.racing) {
      const m = G.museum;
      const here = G.roomId && m.rooms[G.roomId], rooms = m.galleries;
      $('tally').innerHTML = `<span class="art">ART SEEN <b>${m.seenCount}</b> / ${m.arts.length}</span><span class="pts">ART SCORE <b>${score.score.toLocaleString()}</b></span><br>`
        + (here && here.arts.length ? `THIS ROOM <b>${here.seen}</b> / ${here.arts.length}` : 'OUTSIDE') + ` \u00b7 ROOMS <b>${rooms.filter(r => r.done).length}</b> / ${rooms.length}<br>`
        + `<span class="minor">hoops ${m.hoopsDone} / ${m.hoops.length} \u00b7 high places ${G.perched.size} / ${G.perchTotal} \u00b7 snowmen ${G.props.busted} / ${G.props.snowmen}</span>`;
      $('tally').lastElementChild.append(` \u00b7 secrets ${secrets.count} / ${secrets.total}`);
    }
    $('fpv').hidden = G.view !== 'fpv' || G.state !== 'play';
    if (G.view === 'fpv') {
      const d = new Date();
      $('fpv').querySelector('.stamp').innerHTML = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).toUpperCase()
        + '<br>' + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
    }
    nav.radar();                                       // every frame: it only turns a picture it already has
  }
  // The race display is up while a race is run (src/racespots.js starts them), in place of the tally.
  if ($('race').hidden === G.racing) { $('race').hidden = !G.racing; $('tally').hidden = G.racing; $('pLeave').hidden = !G.racing; }
  { const b = $('bSwap'), off = G.racing || garage.open.size < 2; if (b.hidden !== off) b.hidden = off; }      // (SWAP: once there is a second toy to go to)
  if (G.racing) {
    const R = G.race, b = R.bearing();
    // Every frame, so a place won or lost shows the moment it happens. (Only what has changed is written.)
    const put = (id, text) => { const el = $(id); if (el.textContent !== text) el.textContent = text; };
    put('rLap', `LAP ${Math.min(R.lap, R.laps)} / ${R.laps}`);
    put('rTime', clockText(R.finished ? R.lapTimes[R.lapTimes.length - 1] : Math.max(0, R.clock - R.lapStart)));
    const pl = $('rPlace');
    if (pl.dataset.v !== R.place + '/' + (R.bots.length + 1)) { pl.dataset.v = R.place + '/' + (R.bots.length + 1); pl.innerHTML = `<b>${ordinal(R.place)}</b> of ${R.bots.length + 1}`; }
    $('arrow').firstElementChild.style.transform = `rotate(${b.angle}rad)`;
    $('arrow').classList.toggle('lost', b.off && !R.finished);
    put('rDist', R.finished ? '' : b.off ? 'OFF THE TRACK' : `${Math.round(b.dist)} m`);
    const c = $('count');
    if (R.state === 'countdown') { const n = Math.ceil(-R.clock); c.textContent = n <= 3 ? n : ''; c.style.opacity = n <= 3 ? 1 : 0; c.dataset.n = n <= 3 ? n : ''; }
    else if (R.clock < 1) { c.textContent = 'GO'; c.style.opacity = 1 - R.clock; c.dataset.n = 'go'; }
    else c.style.opacity = 0;
  } else $('count').style.opacity = 0;
  loop.update();
  if (G.t > roomUntil) $('room').classList.remove('on');
  if (calloutUntil && G.t > calloutUntil) { $('trick').classList.remove('on'); calloutUntil = 0; }      // (the race's lap board; every other callout is the channel's)
  words.run();
}

// ------------------------------------------------------------------- loop ---

// Steering help. Three feelers reach out ahead of the car, further the faster it goes. Where one
// finds a wall the wheel is eased the other way, unless the driver is already turning hard. And a
// car held nose-first against something for most of a second backs itself out and turns away.
const _probe = { x: 0, y: 0, z: 0 }, _push = { x: 0, y: 0, z: 0 }, help = { stuck: 0, back: 0, turn: 1 };
function steerHelp(v, inp, dt) {
  if (v.air || v.rail || G.ride) { help.stuck = 0; return; }
  // Not on a flight of stairs, a ramp or anything else that slopes, nor at the foot or head of one:
  // the steps and the rails either side are not walls to be steered away from or backed out of.
  {
    const p = v.pos, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), g = groundAt(G.plan, p.x, p.z, p.y + 0.3);
    const slope = Math.abs(groundAt(G.plan, p.x + fx * 0.9, p.z + fz * 0.9, p.y + 0.6) - g) > 0.05 || Math.abs(groundAt(G.plan, p.x - fx * 0.6, p.z - fz * 0.6, p.y + 0.6) - g) > 0.05;
    const near = (q, m) => p.x > q.x0 - m && p.x < q.x1 + m && p.z > q.z0 - m && p.z < q.z1 + m;
    if (slope || G.plan.ramps.some(q => near(q, 2.5) && p.y > Math.min(q.y0, q.y1) - 0.5 && p.y < Math.max(q.y0, q.y1) + 0.8) || G.plan.lifts.some(q => near(q, 2.5))) { help.stuck = 0; help.back = 0; return; }
  }
  const sp = Math.hypot(v.vel.x, v.vel.z), vf = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw), reach = 0.55 + sp * 0.42;
  // A pitched roof ahead (the glass and metal slopes up there: src/roofscape.js) stands taller than a wheel climbs a metre
  // off, and is still no wall if the car can drive up onto it: the way to it is walked as the car walks it, carrying the
  // height along. (Its kerb, or the glass face at its back, is still a wall.)
  const climbs = (sx, sz, d) => {
    const P = G.plan, was = P.under, x0 = v.pos.x, z0 = v.pos.z;
    groundAt(P, x0 + sx * d, z0 + sz * d, v.pos.y + 5);
    let ok = !!(P.under && P.under.pitched);
    for (let i = 1, n = Math.ceil(d / 0.1), yy = v.pos.y; ok && i <= n; i++) {
      const px = x0 + sx * d * i / n, pz = z0 + sz * d * i / n;
      if (wallAt(P, px, pz, yy)) ok = false; else yy = Math.max(yy, groundAt(P, px, pz, yy));
    }
    P.under = was; return ok;
  };
  const feel = a => {
    const sx = Math.sin(v.yaw + a), sz = Math.cos(v.yaw + a);
    for (const t of [0.35, 0.6, 0.8, 1]) {
      _probe.x = v.pos.x + sx * reach * t; _probe.y = v.pos.y + 0.1; _probe.z = v.pos.z + sz * reach * t;
      if ((wallAt(G.plan, _probe.x, _probe.z, v.pos.y) && !climbs(sx, sz, reach * t)) || confine(G.plan, _probe, 0.12, false, _push)) return t;
    }
    return 2;
  };
  const left = feel(0.5), right = feel(-0.5);
  if (help.back > 0) { help.back -= dt; inp.throttle = -1; inp.steer = -help.turn; return; }
  if (inp.throttle > 0.3 && sp < 0.25) help.stuck += dt; else help.stuck = 0;
  if (help.stuck > 0.7) { help.stuck = 0; help.back = 0.75; help.turn = left < right ? 1 : left > right ? -1 : (inp.steer >= 0 ? 1 : -1); return; }
  if (vf < 0.8 || inp.throttle <= 0) return;
  const near = Math.min(left, right);
  if (near > 1) return;
  const away = left < right ? 1 : right < left ? -1 : feel(0) <= 1 ? (inp.steer >= 0 ? 1 : -1) : 0;      // steer > 0 turns right
  if (!away || (Math.abs(inp.steer) > 0.6 && Math.sign(inp.steer) !== away)) return;                    // the driver means it
  inp.steer = Math.max(-1, Math.min(1, inp.steer + away * (1.25 - near) * 0.9));
}

function play(dt, real) {
  const v = G.vehicle, R = G.race, racing = G.racing, bots = R.bots.length > 0;      // (bots: rivals out on a course, in a race or just after one)
  let inp = input.read(v.kind === 'drone');
  if (G.cutscene) { try { G.cutscene(input); } catch (e) { console.error('cutscene', e); G.cutscene = null; } }      // a cutscene has the controls (src/entry.js): it takes what was pressed, to be skipped by it or to ignore it      // (one that throws is over: left on, it threw every frame before anything was drawn)
  if (G.auto && racing) inp = autopilot(v, R, dt);
  if (G.testInput) inp = G.testInput;
  G.inp = inp;      // (what was asked of the toy this frame, before a robot's grip takes it: src/baserun.js reads the steering that shakes one off)
  if (v.kind === 'car') {
    if (inp.coast && !G.testInput && !G.ride) { const vf = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw); inp.throttle = vf > 0.4 ? -0.45 : 0; }      // thumb off: it pulls up
    v.gentle = !!(garage.sel.car === 'buggy' ? set.gentle1 : set.gentle);      // every car is gentle as it comes (Settings, Driving), the red RC Car on its own switch
    if (set.assist && !(G.auto && racing) && !G.ride) steerHelp(v, inp, dt);
  }
  if (G.held) input.latched = false;      // (and by a robot's grip: set down by the bin, the car drove off)
  if ((racing && R.locked) || G.held) inp = v.kind === 'drone' ? { pitch: 0, roll: 0, yaw: 0, climb: 0 } : { throttle: 0, steer: 0 };      // (G.held: a security robot has the toy, src/guards.js)
  stepLifts(G.plan, dt, [v.pos]);
  if (G.held) { v.landed = null; v.launched = 0; v.bump = 0; } else if (G.ride) { try { G.ride(dt, inp); } catch (e) { console.error('ride', e); G.ride = null; } } else v.update(dt, inp);      // (held: src/guards.js moves the toy itself; G.ride: something else carries it, a sled say, src/sledhill.js)
  if (v.bump > 1.2) sound.bump(v.bump);
  flight(v, real, racing);
  if (!racing) score.update(G.museum, v, dt, G.roomId, slow.live);       // Stunt Looks: a work in view while the car is in the air

  // Loose things, and whatever is ploughing into them.
  movers.length = 0;
  movers.push({ x: v.pos.x, y: v.pos.y - (v.kind === 'drone' ? 0.1 : 0), z: v.pos.z, vx: v.vel.x, vz: v.vel.z, r: v.radius });
  if (v.extraMovers) v.extraMovers(movers);                  // a plough's blade, a trailer (vehicles.js)
  if (G.carts && G.carts.awake.length) G.carts.movers(movers);      // a roll cage on the move in a shelving store (src/carts.js)
  if (bots) for (const b of R.bots) movers.push({ x: b.x, y: b.y || 0, z: b.z, vx: (b.x - (b.px ?? b.x)) / Math.max(dt, 1e-3), vz: (b.z - (b.pz ?? b.z)) / Math.max(dt, 1e-3), r: 0.19 });
  if (bots) for (const b of R.bots) { b.px = b.x; b.pz = b.z; }
  G.props.update(dt, movers);
  if (G.loose) G.loose.update(dt, movers, v);
  if (!racing) G.hockey.update(dt, v);      // (no line on coming near the pond: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  // Outdoors: tyre tracks, and a word about whatever sculpture you have just come up to.
  G.museum.winter.update(dt, G.t, camera.position, v.kind === 'car' && !v.air && !v.rail && !G.ride && (v.on ? v.on.hill : Math.abs(v.pos.y) < 0.03) ? v : null, set.reduce);
  if (!racing && !G.roomId) for (const a of G.plan.outdoorArt) if (a.text && (v.pos.x - a.x) ** 2 + (v.pos.z - a.z) ** 2 < a.r * a.r) once('out:' + a.text, a.text, 6);      // (a work's name; an empty text is a place kept clear of planting, and says nothing)

  // Hoops.
  here.set(v.pos.x, v.pos.y + (v.kind === 'car' ? 0.12 : 0), v.pos.z);
  if (!racing && prev.y > -50 && prev.distanceToSquared(here) < 4) {
    const h = G.museum.hoopHit(prev, here);
    if (h) {
      const n = G.museum.hoopsDone, all = G.museum.hoops.length;
      sound.hoop(n);
      score.hoop(G.museum, v, G.roomId);
      if (n === all) callout('EVERY HOOP');      // (no HOOP n / m for each, nor "Every hoop in the building. Show-off.": the hoop's chime is the news. The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
    }
  }
  prev.copy(here);

  if (input.took('camera')) { set.cam = CAM_ORDER[(CAM_ORDER.indexOf(set.cam) + 1) % CAM_ORDER.length]; applyCam(); applySettings(true); camChip(); }
  if (input.took('lights')) { G.lampOn = !G.lampOn; G.lamp.intensity = G.lampOn ? 70 : 0; $('bLights').setAttribute('aria-pressed', G.lampOn); sound.tick(0.08, 2200, 0.03); }
  if (input.took('notebook')) { pause(); openNotebook(); }
  if (input.took('map')) nav.open();
  if (input.took('pause')) pause();
  else if (input.took('inventory')) act('inventory');
  if (racing && input.took('look') && G.raceSpots) G.raceSpots.quit();      // E again gives the race up
  if (input.took('reset')) { if (racing) R.reset(); else { v.vel.set(0, 0, 0); } }
  if (input.took('swap') && !racing && !G.held) {      // (not while a robot has the toy: the one swapped out kept the zap's roll and pitch for the session)
    // V goes round every toy you own, cars and drones alike, in the garage's order (the owner, 2026-12-08)
    const own = garage.owned(), i = own.findIndex(q => q.id === garage.sel[v.kind]);
    if (own.length > 1) useToy(own[(i + 1) % own.length].id);
    else if (!garage.isOpen('quad')) say('The RC Drone is for sale in the Museum Shop.', 0, 3, true);
  }

  // Bump the rivals aside, and be bumped (they have shoved themselves clear of you already: this is what is left).
  if (racing || bots) {
    R.update(dt, G.t);
    for (const e of R.events.splice(0)) raceNews(e);
    for (const b of R.bots) {
      const dx = v.pos.x - b.x, dz = v.pos.z - b.z, dy = v.pos.y - (b.y || 0), d = Math.hypot(dx, dz), near = v.radius + b.v.radius + 0.04;
      if (d < near && d > 1e-4 && Math.abs(dy) < 0.3) {
        const k = (near - d) / d;
        v.pos.x += dx * k; v.pos.z += dz * k; v.vel.x += dx / d * 1.5; v.vel.z += dz / d * 1.5;
        confine(G.plan, v.pos, v.radius, v.kind === 'drone');           // (never into a wall)
        if (!b.hitT || G.t - b.hitT > 0.4) { sound.bump(2); b.hitT = G.t; }
      }
    }
  }

  // On a roof you are over a room, not in it.
  // (Under a room's own ceiling you are in that room, whatever lower roof happens to lie beneath it. And in the thickness
  // of a wall or a doorway between two rooms you are still indoors: you stay in the room you were last in.)
  // (In the scavengers' duct, src/scavplan.js, the toy is in no room, whatever room the duct is passing under, over or through
  // the floor of; and it is not out of doors: nothing is announced, no snow falls, and nothing below takes it for outside.)
  const ducted = G.ducted = ductAt(G.plan, v.pos);
  let room = ducted ? null : roomAt(G.plan, v.pos.x, v.pos.z, v.pos.y);
  const aloft = ducted || (room && v.pos.y < room.top - 0.3) ? null : onRoof(G.plan, v.pos.x, v.pos.z, v.pos.y);
  if (aloft) room = null;
  else if (!room && !ducted) {
    // A doorway through a thick wall can be four metres long. In it you are in the room you came from (or, failing that, one of the two it joins).
    const x = v.pos.x, z = v.pos.z, y = v.pos.y;
    const d = G.plan.doors.find(q => !q.out && x >= q.x0 - 0.2 && x <= q.x1 + 0.2 && z >= q.z0 - 0.2 && z <= q.z1 + 0.2 && y >= q.y - 0.3 && y <= q.y + Math.max(q.h, 2.6) + 0.3);
    if (d) room = (G.roomId === d.a || G.roomId === d.b ? G.plan.byId[G.roomId] : null) || G.plan.byId[d.a] || G.plan.byId[d.b] || null;
  }
  if (!aloft && !room && G.roomId && !ducted) {
    const was = G.plan.byId[G.roomId], x = v.pos.x, z = v.pos.z, y = v.pos.y;
    if (was && x > was.x0 - 1.2 && x < was.x1 + 1.2 && z > was.z0 - 1.2 && z < was.z1 + 1.2 && y > was.y - 0.4 && y < was.top + 0.3
      && G.plan.masses.some(m => x > m.x0 - 0.3 && x < m.x1 + 0.3 && z > m.z0 - 0.3 && z < m.z1 + 0.3 && y < m.top - 0.3)) room = was;
  }
  G.floorY = room ? room.y : 0;                      // the floor of the level you are on: the polish is laid on it, and the map drawn for it
  if (aloft && v.kind === 'car' && !v.air && !G.roofed) { G.roofed = true; tm.event('roof', G.plan.scaffold && Math.hypot(v.pos.x - G.plan.scaffold.x, v.pos.z - G.plan.scaffold.z) < 16 ? 'scaffold' : G.plan.skiJump && Math.hypot(v.pos.x - G.plan.skiJump.x, v.pos.z - G.plan.skiJump.z1) < 16 ? 'skijump' : 'other'); callout('ON THE ROOF'); sound.lap(); }
  if ((room ? room.id : null) !== G.roomId) {
    const before = G.plan.byId[G.roomId];
    G.roomId = room ? room.id : null;
    G.museum.playerIndoors = !!room || ducted;      // no snow falls where the toy is indoors, wherever the camera has got to
    if (!racing && !ducted && G.t - G.startedAt > 2 && !(before && room && before.gallery === room.gallery)) {      // (not for a room of the same name: the goods lift's two cars, src/secretlift.js)
      announce(room); if (room) tm.room(room.id);
      // (no Thorne line in its corridor: the room's name card says where you are. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
  }
  G.museum.update(dt, v.pos, G.roomId, camera.position);
  G.lights.update(real, camera.position);
  if (room && G.plan.locked) letIn();
  if (!ducted) hints(v, room);

  if (!racing) {
    const calm = Math.hypot(v.vel.x, v.vel.z) < 5 && !v.air && !v.rail && !G.held;
    // (Inside a mouse's run, in the wall, nothing is faced: the pictures hang on the other side of it. src/nests.js)
    const art = calm && !(G.nestIn != null && G.t - G.nestIn < 0.25) ? G.museum.facing(v.pos, v.yaw, G.roomId) : null;
    if (art !== G.facing) {
      G.facing = art;
      const el = $('placard');
      el.hidden = !art; $('bLook').hidden = !art;
      if (art) {
        el.querySelector('.t').textContent = art.work.t;
        el.querySelector('.a').textContent = [art.work.a, art.work.d].filter(Boolean).join(', ');
      }
    }
    // On the roof, by the card table, the same button sits you down at it.
    // On the roof: the toy stall, and the picture on the easel. Asked for before anything else can take the press.
    const stallNear = !!G.shop && !G.poker.near(v) && G.shop.near(v);
    const easelNear = !stallNear && !G.poker.near(v) && G.poker.facingEasel(v);
    const shopTap = stallNear && input.took('look'), easelTap = easelNear && input.took('look');
    const setNear = !stallNear && !easelNear && G.museum.setpieces ? G.museum.setpieces.near(v) : null, setTap = setNear && input.took('look');      // the stair window, the blue wall (setpieces.js)
    // Indoors: the easel you paint at, and the frame your picture hangs in.
    const paintNear = !!G.paint && G.paint.near(v), frameNear = !!G.paint && !paintNear && !G.facing && G.paint.facing(v);
    const paintTap = (paintNear || frameNear) && input.took('look');
    // The features (features.js) come first: each is a particular spot, so whichever is near takes the button.
    const featNear = G.features ? G.features.near(v) : null, featTap = !!featNear && input.took('look');
    const simonNear = !featNear && !!G.simon && G.simon.near(v), simonTap = simonNear && input.took('look');
    const pianoNear = G.piano && !simonNear ? G.piano.near(v) : null, pianoTap = !!pianoNear && input.took('look');       // (taken here, before anything else can use the press up)
    const filmNear = !!G.cinema && !G.facing && !pianoNear && G.cinema.near(v), filmTap = filmNear && input.took('look');      // the screen in an auditorium (cinema.js)
    const vendNear = G.vending ? G.vending.near(v) : null, vendTap = !!vendNear && input.took('look');      // a vending machine (vending.js)
    const giftNear = G.presents ? G.presents.near(v) : null, giftTap = giftNear != null && input.took('look');
    // The conservation line's bench, and the light switches (src/repair.js, src/lights.js). A switch is the last thing to have the button:
    // after anything you have pulled up to, and after a picture to look at, unless the toy's nose is plainly at the plate.
    G.repairNear = !stallNear && !easelNear && !paintNear && !simonNear && !G.poker.near(v) ? G.repair.near(v) : null;
    G.switchNear = calm && !(G.baserun && G.baserun.alarm) && !(stallNear || easelNear || paintNear || frameNear || simonNear || G.repairNear || G.poker.near(v) || G.arcade.near(v) || G.heist.near(v)) ? G.lights.near(v, G.roomId) : null;      // (no light switch in the base's lockdown: at the generator hall's door its card pulled a child to the wrong job)
    if (G.switchNear && G.facing && !G.switchNear.facing) G.switchNear = null;
    const repairTap = !!G.repairNear && input.took('look'), switchTap = !!G.switchNear && input.took('look');
    G.pokerNear = G.poker.near(v);
    // What is near says what it is on the card at the foot of the screen, with its key: no line in the middle of the screen
    // telling you to press it (the owner, 2026-12-05). nearCard is put up below, where the card is decided.
    let nearCard = null;
    if (G.pokerNear) nearCard = ['Texas hold\u2019em', 'An empty place at the table.', 'sit in'];
    // A monitor with a game on it, or the button in the security control room, takes the same button.
    G.arcadeNear = G.pokerNear ? null : G.arcade.near(v);
    G.heistNear = G.pokerNear || G.arcadeNear ? null : G.heist.near(v);
    if (G.arcade.justFound) { const a = G.arcade.justFound; G.arcade.justFound = null; if (G.arcade.found.size >= G.arcade.total) callout(`ARCADE ${G.arcade.found.size} / ${G.arcade.total}`); sound.lap(); }      // (the count only when it is the last: The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
    if (G.arcadeNear) nearCard = [G.arcadeNear.Game && G.arcadeNear.Game.title || 'An old monitor', 'Left running.', 'play'];
    if (G.heistNear) nearCard = ['IN CASE OF HEIST', 'A big red button.', 'press it'];
    // So does the thing on the pedestal, and a whiteboard somebody has left written on.
    const busy = G.pokerNear || G.arcadeNear || G.heistNear;
    G.ufoNear = !busy && G.secret.nearUfo(v);
    G.boardNear = busy || G.ufoNear || paintNear || simonNear || stallNear ? null : G.boards.near(v);
    const ufoTap = G.ufoNear && input.took('look'), boardTap = !!G.boardNear && input.took('look');      // asked for now, before a picture on the wall beside it can take the press
    // The headlamp is dipped while you are pulled up at a board, or the glare off it is all you would see.
    { const dip = !!G.boardNear; if (dip || G.dipped) { const to = G.lampOn ? (dip ? 14 : 70) : 0, at = G.lamp.intensity === G.lampSet ? (G.lampRaw ?? G.lamp.intensity) : G.lamp.intensity; G.lampRaw = at + (to - at) * Math.min(1, real * 6); G.dipped = dip || Math.abs(G.lampRaw - to) > 0.5; if (!G.dipped) G.lampRaw = to; G.lamp.intensity = G.lampSet = G.lampRaw * (G.lampK ?? 1); } }      // (on its own strength, G.lampRaw: lampNear turns it down by a wall)
    if (G.boardNear) nearCard = ['A whiteboard', 'Somebody has left it written on.', 'read it'];
    if (G.ufoNear) nearCard = ['On the pedestal', G.vault && G.vault.watching ? 'Watched.' : 'Nobody is looking.', 'take it'];      // (watching: the robots round it are running, src/vaultguard.js)
    $('bLook').hidden = !(G.facing || busy || G.ufoNear || G.boardNear); $('bLook').classList.remove('locked'); $('bLook').lastElementChild.textContent = G.pokerNear || G.arcadeNear ? 'PLAY' : G.heistNear ? 'HEIST' : G.ufoNear ? 'TAKE' : G.boardNear ? 'READ' : 'LOOK';
    // (At a sleeping living work, once the saucer has been, the press is the green lamp's to judge: let go at once, a look;
    // held, the scan. src/greenlamp.js press.)
    if (input.took('look')) { if (G.pokerNear) beginPoker(); else if (G.arcadeNear) beginArcade(G.arcadeNear); else if (G.heistNear) beginHeist(G.heistNear); else if (G.facing) beginStudy(G.facing); }
    if (ufoTap) G.secret.take(); else if (boardTap) beginBoard(G.boardNear);
    G.heist.update(dt, v);
    // The toy stall on the roof.
    if (stallNear) {
      nearCard = ['A toy stall', 'Two for sale, 2,000 chips each.', 'look'];
      $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'SHOP';
      if (shopTap) G.shop.open();
    }
    if (filmNear) { nearCard = ['The projector', 'Left running.', 'sit down']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'WATCH'; if (filmTap) G.cinema.open(); }
    if (vendNear) { nearCard = ['A vending machine', 'Spray paint, for chips.', 'look']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'VEND'; if (vendTap) G.vending.open(vendNear); }
    if (simonNear) { nearCard = ['Four lit pads', 'Under the coloured roof.', 'play']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'PLAY'; if (simonTap) G.simon.open(); }
    if (pianoNear) { nearCard = ['A grand piano', 'Lid up, stool out.', 'play']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'PLAY'; if (pianoTap) G.piano.open(pianoNear); }
    if (giftNear != null) { nearCard = ['A parcel', 'Nobody\u2019s name on it.', 'open it']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'OPEN'; if (giftTap) { const what = G.presents.open(giftNear); tm.event('present', what); } }
    // Secrets are found by coming across them.
    {
      if (G.arcadeNear && G.arcadeNear.bonus) secrets.find('outpost');
      if (G.pokerNear) secrets.find('poker'); if (stallNear) secrets.find('stall'); if (G.heistNear) secrets.find('heist'); if (paintNear) secrets.find('easel'); if (simonNear) secrets.find('simon');
      { const lf = G.plan.lakefront; if (lf && !G.roomId && v.kind === 'drone' && Math.hypot(v.pos.x - lf.light.x, v.pos.z - lf.light.z) < 12) secrets.find('harbour'); }      // (flown out to; a car that gets there across the floes has its own: harbour.js)
      const rk = G.plan.rink; if (rk && !G.roomId && Math.hypot(v.pos.x - rk.x, v.pos.z - rk.z) < 16) secrets.find('hockey');
    }
    if (paintNear) { nearCard = ['An easel, and paint', 'What you make hangs in the lobby.', 'paint']; $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'PAINT'; if (paintTap) G.paint.open(); }
    if (frameNear) {
      $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'LOOK';
      if (paintTap) { lookAtEasel(G.paint.art); const to = !G.paint.done && G.paint.studioSpot; G.wayOffer = to && G.nav ? { ...to, paint: true } : null; $('bWay').hidden = !G.wayOffer; if (G.wayOffer) $('bWayText').textContent = to.label; }      // an empty frame offers the way to the studio: a map button naming the room, and the path only if it is pressed
    }
    if (setNear) { $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'LOOK'; if (setTap) lookAtEasel(setNear); }
    if (easelNear) { $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'LOOK'; if (easelTap) { secrets.find('dogs'); lookAtEasel(G.poker.easel); } }
    if (G.repairNear) {
      secrets.find('repair');
      $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'REPAIR'; actPrompt('The Conservation Line', 'Paintings come down the belt. Mend what you can.', 'clock on');
      if (repairTap) beginRepair();
    } else if (G.switchNear) {
      if (switchTap) G.lights.toggle(G.switchNear);      // (no "Lights on.": they are seen, and the card says it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
      const lit = G.lights.isOn(G.switchNear.room);
      $('bLook').hidden = false; $('bLook').lastElementChild.textContent = 'LIGHTS'; actPrompt('Light switch', `${roomTitle(G.plan.byId[G.switchNear.room])} \u00b7 the lights are ${lit ? 'on' : 'off'}`, lit ? 'lights off' : 'lights on');
    } else actPrompt(...(nearCard || []));
    // A feature's verb is set last, so that nothing else nearby relabels the button it has taken.
    if (featNear) { { const fc = featNear.card || (featNear.hint ? hintCard(featNear.hint, featNear.verb) : null); if (fc) actPrompt(...fc); } $('bLook').hidden = false; $('bLook').classList.toggle('locked', !!featNear.lock); $('bLook').lastElementChild.textContent = featNear.verb || 'LOOK'; if (featTap) featNear.act(); }      // (card: [title, line, verb] for the card at the foot of the screen)
    // (no line under the benches, at the balloon, or over the roofs: each is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    // Somewhere high to stop and look from.
    const on = v.kind === 'car' && !v.air ? v.on : null;
    if (on && on.perch && Math.abs(v.speed) < 2.5) {
      const key = on.perch + '@' + Math.round(on.x0) + ',' + Math.round(on.z0);
      if (!G.perched.has(key)) { G.perched.add(key); lastSave = -9; }      // (lastSave: kept at once, with the place, by keep() below.) Counted for the tally, and no more: "A VIEW FROM UP HERE" went up on running into a wall by a low ledge, "who cares? what achievement is that" (the owner, 2026-12-08)
    }
  }
  keep();
  chase(real, false);
  G.arcade.update(real, G.t, camera.position, set.reduce);
  G.boards.update(camera.position);
  G.secret.update(real, v, G.roomId, camera.position);
}

// A go on one of the monitors: the world waits while you play (src/arcade.js runs the game).
function beginArcade(a) { endFlyby(); G.state = 'arcade'; $('hud').classList.add('studying', 'atcards'); $('placard').hidden = true; G.arcade.open(a); stage.enter(G.arcade.surface(a), { el: $('arcScreen'), fill: 0.74 }); $('arcade').classList.add('inworld'); tm.event('arcade', a.id); }
function endArcade() { stage.leave(); $('arcade').classList.remove('inworld'); G.state = 'play'; $('hud').classList.remove('studying', 'atcards'); canvas.focus({ preventScroll: true }); }
// While the action button belongs to a light switch or to the conservation line, the card at the foot of the screen says so
// (it is what a keyboard player reads to know what E will do); afterwards it goes back to the work in front of you, if there is one.
const roomTitle = r => (r.kind === 'hall' ? 'Griffin Court' : r.kind === 'corridor' ? 'Gallery 11' : String(r.gallery || 'This room').replace(/^Galleries /, 'Gallery '));
// A feature's old hint ("A piano. E to play.") is not said: it becomes the card at the foot of the screen, which names the
// thing and the key (the owner, 2026-12-05: no words telling you what to press; src/words.js).
function hintCard(hint, verb) {
  const left = undirected(hint), parts = left.split(/(?<=[.!?])\s+/).filter(Boolean);
  const title = (parts.shift() || (verb ? verb[0] + verb.slice(1).toLowerCase() : '')).replace(/[.]$/, '');
  const sub = parts.join(' ').slice(0, 90);
  return [title, sub, (verb || 'look').toLowerCase()];
}
function actPrompt(title, sub, verb) {
  const art = G.facing, key = title ? `${title}|${sub}|${verb}|${art ? art.i : ''}` : '';
  if (key === (G.actKey || '')) return;
  G.actKey = key;
  const el = $('placard');
  el.hidden = !(title || art);
  el.querySelector('.t').textContent = title || (art ? art.work.t : '');
  el.querySelector('.a').textContent = title ? sub : art ? [art.work.a, art.work.d].filter(Boolean).join(', ') : '';
  el.querySelector('.hint span').textContent = title ? verb : 'look closer';
}
// A shift on the conservation line: the world waits here too (src/repair.js runs it).
// Like the monitors, it is played on the thing itself: the camera stands over the bench and the belt is the bench's top.
function beginRepair() { endFlyby(); actPrompt(); G.state = 'repair'; $('hud').classList.add('studying', 'atcards'); $('placard').hidden = true; G.repair.open(); tm.event('repairline'); }
function endRepair() { G.state = 'play'; $('hud').classList.remove('studying', 'atcards'); canvas.focus({ preventScroll: true }); }
// Reading a whiteboard: the camera goes and stands in front of it, and the world waits (src/whiteboards.js).
function beginBoard(b) { endFlyby(); G.state = 'board'; $('hud').classList.add('studying', 'atcards'); $('placard').hidden = true; $('bLook').hidden = true; G.boards.open(b); G.museum.fitout.group.visible = false; stage.enter(G.boards.surface(b), { fill: 0.84 }); }      // (the furniture is put away while you read, as the toy is: a filing cabinet may stand between you and the board)
function endBoard() { if (G.state !== 'board') return; stage.leave(); G.museum.fitout.group.visible = true; G.boards.close(); $('hud').classList.remove('studying', 'atcards'); input.endFrame(); G.state = 'play'; G.camYaw = G.vehicle.yaw; canvas.focus({ preventScroll: true }); }
// The button in the security control room: the world waits while the job is explained (src/heist.js).
function beginHeist(c) { endFlyby(); if (G.heist.brief(c)) { G.state = 'heist'; $('placard').hidden = true; } }

// Sitting in at the card game on the roof: the toy takes the empty place and the camera stands back to watch.
function beginPoker() {
  const v = G.vehicle, s = G.pokerSeat = G.poker.seat();
  endFlyby();
  v.place(s.x, s.z, s.yaw, v.kind === 'drone' ? s.y + 0.6 : s.y);
  trophies.flag('cards');
  G.state = 'poker'; $('hud').classList.add('studying', 'atcards'); $('placard').hidden = true;
  G.lampWas = G.lamp.visible; G.lamp.visible = false;                 // headlamps off at the table: they dazzle the cards
  G.poker.sit();
}
function endPoker() { if (G.poker.game) tm.event('poker', null, { hands: G.poker.game.hand, stack: G.poker.game.p[0].stack }); if (G.poker.on) G.poker.leave(); G.state = 'play'; $('hud').classList.remove('studying', 'atcards'); G.lamp.visible = G.lampWas !== false; G.camYaw = G.vehicle.yaw; }
addEventListener('keydown', e => { if (G.state === 'poker' && !e.repeat && G.poker.key(e.code)) e.preventDefault(); });

// A plain follow-the-line driver, for testing that a lap can be finished (?auto). Nose in to something, it backs off as the rivals do.
const ap = { stuck: 0, back: 0, a: 0, x: 0, z: 0 };
function autopilot(v, R, dt) {
  R._progress();
  const look = R.aim(v.pos, R.sP, 1.6 + Math.abs(v.speed) * 0.32), here = R.at(R.sP + 2);
  let k = 0;
  for (let d = 0; d < 3 + Math.abs(v.speed); d += 1) k = Math.max(k, R.at(R.sP + d).k);
  const vt = Math.min(11.5, Math.sqrt(6.4 / Math.max(k, 0.004)));
  const a = angDiff(Math.atan2(look.x - v.pos.x, look.z - v.pos.z), v.yaw);
  const sp = Math.hypot(v.vel.x, v.vel.z);
  if (v.kind === 'drone') {
    const yawErr = angDiff(Math.atan2(here.tx, here.tz), v.yaw);
    return { pitch: sp < vt ? 1 : -0.4, roll: Math.max(-1, Math.min(1, -a * 2.2)), yaw: Math.max(-1, Math.min(1, -(a + yawErr) * 2.5)), climb: Math.max(-1, Math.min(1, (look.y - v.pos.y) * 2.5)) };
  }
  if (R.locked || v.air || ap.back > 0 || Math.hypot(v.pos.x - ap.x, v.pos.z - ap.z) > 0.25) { ap.x = v.pos.x; ap.z = v.pos.z; ap.stuck = 0; } else ap.stuck += dt;
  if (ap.stuck > 0.7) { ap.stuck = 0; ap.back = 0.75; ap.a = a; }
  if (ap.back > 0) { ap.back -= dt; return { throttle: -1, steer: Math.sign(ap.a) || 1 }; }
  return { throttle: sp < vt ? 1 : sp > vt + 1.5 ? -0.6 : 0, steer: Math.max(-1, Math.min(1, -a * 3)) };
}
G.auto = params.has('auto');

// If the machine cannot keep up (under 38 frames a second for three seconds), it is let off one thing at a time, whichever
// buys the most for the side that is slow. The frame function's own time is set against the whole frame's: if it is most of
// it, the processor is what is slow, and the floor's reflection goes first (the scene drawn a second time: 40% of the
// frame function, where sharpness is worth a tenth of that and the glow nothing); then sharpness, then the glow. If the
// frame function is the lesser part, it is the graphics card: sharpness first (two thirds of the pixels), the glow, then
// the reflection.
// And they come back, last given up first, when there has been room for a while: 55 frames a second or better for `wait`
// seconds (and, for the reflection, a frame function that would still be under 22 ms with the scene drawn twice: it is
// near enough twice the work). If what came back has to go again within half a minute, the room was not there: the wait
// doubles (12 s, 24, 48... to four minutes), so nothing flickers on and off; given up later than that, it is a heavier
// place, and the wait starts again at 12.
// None of this is the player's settings, and none of it is saved: the reflection is drawn only if the player's switch and
// this both say so, and a thing the player has turned off is not this function's to give up or give back.
const LEVERS = { floor: on => { quality.floor = on; applySettings(); }, soft: on => { quality.soft = !on; resize(); }, glow: on => { quality.glow = on; bloom.enabled = on && !TRY.noglow; } };
function govern(dt) {
  // (And in the cold open: it was let off nothing there, and a phone dropped frames at her window for the whole of it. Until
  // the flight the floor's reflection is not drawn at all (the end of tick), so giving it up then would buy nothing.)
  const cold = G.state === 'opening', noFloor = cold && opening.phase !== 'fly';
  if ((G.state !== 'play' && !cold) || document.hidden || quality.hold) return;      // (held still while the ?perf panel is open)
  if (!LOWMEM) return;      // (phones only: on a computer near the line, the floor's reflection came and went over and over, which jarred. A computer keeps what it has: the owner, 2026-12-06)
  const Q = quality;
  Q.since += dt;
  if (Q.since < 4) return;                             // (what was changed last is given time to show)
  if (G.fps < 38) {
    Q.fast = 0;
    if ((Q.slow += dt) < 3) return;
    const cpu = Q.busy > 0.5 * 1000 / G.fps, k = (cpu ? ['floor', 'soft', 'glow'] : ['soft', 'glow', 'floor']).find(q => !Q.order.includes(q) && (q !== 'floor' || set.mirror && !noFloor));
    if (!k) return;
    Q.wait = G.t - Q.gave < 30 ? Math.min(240, Q.wait * 2) : 12;
    Q.order.push(k); Q.step = Q.order.length; Q.slow = 0; Q.since = 0; LEVERS[k](false);
    return;
  }
  Q.slow = 0;
  Q.fast = G.fps >= 55 ? Q.fast + dt : 0;
  const k = Q.order[Q.order.length - 1];
  if (!k || Q.fast < Q.wait || (k === 'floor' && Q.busy * 2 > 22)) return;
  Q.order.pop(); Q.step = Q.order.length; Q.fast = 0; Q.since = 0; Q.gave = G.t; LEVERS[k](true);
}

// ?perf: a panel for finding out on the device what a frame is spent on, and switching things off to see (src/perfpanel.js).
// Fetched only with the word.
if (params.has('perf')) import('./perfpanel.js').then(m => { G.perf = m.perfPanel(G, { quality, bloom, composer, resize, renderer, scene }); }).catch(e => console.warn('perf', e));

// ?diag: what this machine is really being given, in a corner of the screen, for when the game feels slow on something
// we cannot hold ourselves. The graphics chip the browser is using, how many pixels are drawn, what the quality steps
// have given back, how even the frames are, and what the machine was taken for. Click or tap it to copy it.
const diag = params.has('diag') ? (() => {
  const el = document.createElement('pre');
  el.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99;margin:0;padding:6px 8px;font:11px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#cfe;background:rgba(0,0,0,.8);border-radius:4px;white-space:pre-wrap;max-width:calc(100vw - 12px);cursor:copy;user-select:text';
  document.body.append(el);
  el.addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText(el.textContent).catch(() => {}); });
  const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  // How fast plain JavaScript runs: a browser told to run it without its compiler (a security setting) is many times slower.
  // (The best of five goes, once the game is up, so that a compiler that is there has had the chance to do its work.)
  const spin = () => { const t0 = performance.now(); let x = 0; for (let i = 0; i < 3e6; i++) x = (Math.imul(x, 31) + i) | 0; return performance.now() - t0 + (x & 0); };
  const mq = q => matchMedia(q).matches, ft = [], why = [mq('(pointer: coarse)') && 'coarse pointer', Math.min(screen.width, screen.height) < 600 && 'screen under 600', navigator.deviceMemory <= 4 && 'memory', params.has('lowmem') && '?lowmem'].filter(Boolean);
  let hz = 0, hitches = 0, since = 0, js = 0;
  renderer.info.autoReset = false;      // (so a frame's draw calls are all of its passes, not the last one)
  return ms => {
    ft.push(ms); if (ft.length > 240) ft.shift(); if (ms > 50) hitches++;
    const calls = renderer.info.render.calls, tris = renderer.info.render.triangles; renderer.info.reset();
    if ((since += ms) < 500) return;
    since = 0;
    if (!js && G.state !== 'loading' && G.state !== 'title') js = Math.min(spin(), spin(), spin(), spin(), spin());
    const t = ft.slice().sort((a, b) => a - b), at = q => t[Math.min(t.length - 1, Math.floor(t.length * q))], pad = (navigator.getGamepads ? Array.from(navigator.getGamepads()) : []).find(g => g && g.connected);
    hz = Math.max(hz, Math.round(1000 / at(0.05)));
    el.textContent = [
      `GPU      ${gpu}`,
      `canvas   ${canvas.width}x${canvas.height} · pixel ratio ${renderer.getPixelRatio()} (device ${devicePixelRatio}) · window ${innerWidth}x${innerHeight} · screen ${screen.width}x${screen.height}`,
      `frames   ${Math.round(1000 / at(0.5))} a second · ${at(0.5).toFixed(1)} ms usual · ${at(0.95).toFixed(1)} ms one in twenty · ${at(1).toFixed(0)} ms worst · ${hitches} over 50 ms · display at least ${hz} Hz`,
      `drawn    ${calls} calls · ${(tris / 1e6).toFixed(2)} M triangles`,
      `quality  step ${quality.step} of 3 · glow ${bloom.enabled ? 'on' : 'off'} · floor reflections ${mirror.enabled ? 'on' : 'off'}`,
      `budget   ${LOWMEM ? 'phone (' + why.join(', ') + ')' : 'computer'} · memory reported ${navigator.deviceMemory || '?'} GB${LOWMEM ? ((q => ` · held on the card only: ${(q.vertices / 1048576).toFixed(0)} MB of vertices, ${(q.canvas / 1048576).toFixed(0)} MB of canvas (read back ${q.readBack} times)`)(settled())) : ''}`,
      `input    pointer ${mq('(pointer: coarse)') ? 'coarse' : 'fine'}${mq('(any-pointer: coarse)') ? ', a touchscreen' : ''}${mq('(any-pointer: fine)') ? ', a mouse' : ''} · thumb controls ${input.usedTouch ? 'on' : 'off'} · gamepad ${pad ? pad.id + ' [' + (pad.mapping || 'not standard') + ']' : 'none seen (press a button on it)'}`,
      `script   ${js.toFixed(1)} ms for the test loop${js > 45 ? ' (slow: is the browser running JavaScript without its compiler?)' : ''}`,
      `state    ${G.state} · ${G.roomId || 'outdoors'} · ${G.vehicle ? G.vehicle.kind : ''}`,
    ].join('\n');
  };
})() : null;

// The frame rate, on screen at all times while the game is being made (the owner's wish): frames a second over the last
// half second, and the longest frame in it. Green at 55 and over, amber at 30, red under. ?nofps takes it off (for stills
// and films); with ?diag it is in that readout already. To take it off for players, make SHOW_FPS false.
const SHOW_FPS = true;
const fpsMeter = SHOW_FPS && !diag && !params.has('nofps') ? (() => {
  const el = document.createElement('div'); el.id = 'fps'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;left:50%;top:5px;transform:translateX(-50%);z-index:98;padding:2px 7px;font:11px/1.3 ui-monospace,Menlo,Consolas,monospace;color:#9f9;background:rgba(0,0,0,.55);border-radius:4px;pointer-events:none;white-space:nowrap';
  document.body.append(el);
  let n = 0, sum = 0, worst = 0;
  return ms => {
    n++; sum += ms; if (ms > worst) worst = ms;
    if (sum < 500) return;
    const f = Math.round(1000 * n / sum);
    el.textContent = `${f} fps · ${worst.toFixed(0)} ms worst` + (TRY.label ? ' · ' + TRY.label : ''); el.style.color = f >= 55 ? '#9f9' : f >= 30 ? '#fd6' : '#f77';
    n = 0; sum = 0; worst = 0;
  };
})() : null;

// The voyage's frame. One that throws thirty frames running is ended and the game handed back: a throw there came before
// anything was drawn, every frame, and the picture stood still for good.
let voyageBad = 0;
function voyageFrame(dt) {
  try { G.voyage.frame(dt); voyageBad = 0; return; } catch (e) { console.error('voyage', e); if (++voyageBad < 30) return; }
  voyageBad = 0; const V = G.voyage;
  try { V.end(false); } catch (e) { console.error('voyage (ending it)', e); try { V.el.remove(); } catch { /* not built */ } document.body.classList.remove('voyaging', 'vcine'); G.voyage = null; G.state = 'play'; }
}

let last = performance.now();
const selfMoved = [];      // (what has an onBeforeRender of its own: see the end of tick)
function tick(now) {
  requestAnimationFrame(tick);
  const began = performance.now();
  if (diag) diag(now - last);
  if (fpsMeter) fpsMeter(now - last);
  G.fps = (G.fps || 60) * 0.95 + 0.05 * 1000 / Math.max(1, now - last);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frame++;
  if (frame === 2) loading(100);                         // the first frame is drawn: the loading screen can go (boot)
  if (G.state === 'loading') { renderer.render(scene, camera); return; }
  if (G.state !== 'paused') G.t += dt;
  govern(dt);
  if (G.vis && G.state !== 'play' && G.state !== 'study') G.vis.update(camera.position, null, true, null, false);      // (?cull) anywhere but in play (or stepped up to a picture), everything is drawn

  input.capture = G.state === 'play' || G.state === 'study';
  input.poll(input.capture || (G.state === 'voyage' && G.voyage && !G.voyage.open));      // a gamepad: its buttons drive here, and are keys everywhere else (src/input.js)
  keycaps();
  ctlCardTick(dt);
  // The key that skips the opening is not also a key pressed in the game: Esc (or a pad's Menu) skipped it and then paused.
  if (G.state !== tick.was) { if (tick.was === 'opening') input.endFrame(); tick.was = G.state; }
  if (G.state === 'voyage' && G.voyage) { voyageFrame(dt); input.endFrame(); return; }      // the voyage draws its own frame (src/voyage.js)
  // What the telemetry will say next time it reports: brought up to date once a second.
  if (G.state === 'play' || G.state === 'study' || G.state === 'poker' || G.state === 'arcade') tm.play += dt;
  if (G.study && G.study.life && G.study.life.phase === 'play') G.study.played += dt;      // (seen alive, not just waking)
  if (G.state === 'play' && !tm.drove && G.vehicle && Math.hypot(G.vehicle.vel.x, G.vehicle.vel.z) > 0.6) { tm.drove = true; tm.event('drive', G.vehicle.kind, { touch: input.usedTouch ? 1 : 0 }); }
  if (frame % 30 === 0 && (G.state === 'play' || G.state === 'study' || G.state === 'poker' || G.state === 'arcade')) progress();
  if (G.museum && G.vehicle && frame % 60 === 0) {
    tm.seen = G.museum.seenCount; tm.toy = G.vehicle.kind; tm.input = input.usedTouch ? 'touch' : 'keys';
    tm.stats = { hoops: G.museum.hoopsDone, high: G.perched.size, snowmen: G.props.busted, roof: !!G.roofed, poker: G.poker.game ? G.poker.game.hand : 0, hockey: [G.hockey.you, G.hockey.bot],
      fps: Math.round(G.fps), q: quality.step, at: G.roomId || 'out', x: Math.round(G.vehicle.pos.x), z: Math.round(G.vehicle.pos.z),
      // engagement (tools/telemetry.mjs): how far into the opening, whether they drove, works lit and looked at, living works
      // seen alive, the mystery's pages, the secrets
      op: tm.opening || null, drove: !!tm.drove, lit: G.museum.litCount, looks: tm.looks || 0, lookSecs: Math.round(tm.lookSecs || 0),
      lifeLooks: tm.lifeLooks || 0, lifeSecs: Math.round(tm.lifeSecs || 0), lifeSeen: tm.lifeSeen ? tm.lifeSeen.size : 0,
      // the green lamp (src/greenlamp.js): given yet, at how many seconds of play, and how many living works are awake
      lamp: G.greenlamp && G.greenlamp.given ? 1 : 0, lampAt: G.greenlamp ? G.greenlamp.at : null, woken: G.greenlamp ? G.greenlamp.woken : 0,
      story: G.story ? G.story.count : 0, secrets: secrets.count };
  }
  if (G.state === 'title') {
    attract(dt);
    G.museum.update(dt, camera.position, null, camera.position);
    G.museum.winter.update(dt, G.t, camera.position, null, set.reduce);
    sound.update(null, false);
  } else if (G.state === 'opening') {
    opening.frame(dt);
  } else if (G.state === 'play') {
    play(dt * slow.k, dt);
    sound.update(G.vehicle, !(G.cineEye || G.cutscene || G.held));      // (a cutscene or a robot's grip has the toy: its speed is frozen where it was, and the motor held that note: the owner, 2026-12-06)
    hud();
  } else if (G.state === 'study') {
    input.read(G.vehicle.kind === 'drone');
    const st = input.sticks;
    if (input.took('info')) setLabel(!G.study.label);
    else if (G.study.label && G.study.t > G.study.hideAt) setLabel(false);
    if (G.secret.wants && (input.took('look') || input.took('poke'))) G.secret.press();      // (E, a pad's A, TOUCH on glass: the part of the clue picture, and then the monkey's show: src/secret.js; see setLabel)
    // (A finger put down on the picture itself and not moved is a touch on the picture, not a push on the stick: src/secret.js.)
    if (G.state !== 'study') { /* the key found it, and the look is over: the wall is sliding */ }
    else {
      // E in a look at a picture the green lamp can scan: tapped, a step back; held, the scan (src/greenlamp.js). SCAN on glass: the scan.
      const lk = input.took('look'), sc = input.took('scan'), lamp = G.greenlamp && ((sc && G.greenlamp.lookPress(G.study.art, true)) || (lk && G.greenlamp.lookPress(G.study.art)));
      const scanning = !!(G.greenlamp && G.greenlamp.scanning);
      if (!lamp && (lk || input.took('pause') || input.took('back') || !scanning && Math.abs(st.ly) + Math.abs(st.rx) + Math.abs(st.lx) + Math.abs(st.ry) > 0.6 && G.study.t > 0.8 && !G.secret.tapping)) endStudy();
      else { studyCam(dt); G.museum.update(dt, G.vehicle.pos, G.roomId, camera.position); }
    }
    G.secret.update(dt, G.vehicle, G.roomId, camera.position);
    sound.update(G.vehicle, false);
    hud();
  } else if (G.state === 'poker') {
    if (!G.poker.on) endPoker();
    else {
      const s = G.pokerSeat, k = 1 - Math.exp(-dt * 3);
      camera.position.lerp(s.cam, k); camLook.lerp(s.look, k); camera.lookAt(camLook);
      G.museum.update(dt, G.vehicle.pos, null, camera.position);
      G.museum.winter.update(dt, G.t, camera.position, null, set.reduce);
    }
    sound.update(G.vehicle, false);
  } else if (G.state === 'arcade') {
    if (!G.arcade.on) endArcade(); else { G.arcade.frame(dt); G.arcade.show(); }
    sound.update(G.vehicle, false);
  } else if (G.state === 'repair') {
    if (!G.repair.on) endRepair(); else G.repair.frame(dt);
  } else if (G.state === 'board') {
    if (!G.boards.on) endBoard(); else if (input.took('look') || input.took('pause')) endBoard();
    sound.update(G.vehicle, false);
  } else if (G.state === 'heist') {
    if (!G.heist.briefing) { G.state = 'play'; canvas.focus({ preventScroll: true }); }
    sound.update(G.vehicle, false);
  } else if (G.state === 'paused') {
    if (shown === 'inv' && input.took('inventory')) act('closeInv');      // (I shuts it again)
    else if (input.took('pause') && shown) act('resume');      // (only from the game's own menus: the stall, a till, a vending machine, the film, the pads and the rest pause the game for a screen of their own, and P there started the game again under it)
    sound.update(G.vehicle, false);
  }
  input.endFrame();
  soundtrack.tick(G);
  if (G.poker && G.state !== 'paused') G.poker.update(dt, G.t, set.reduce);
  if (G.shop) G.shop.update(dt);
  if (G.museum && G.museum.trains && G.state !== 'paused') G.museum.trains.update(dt, G, sound, secrets);
  if (G.traffic && G.state !== 'paused') G.traffic.update(dt, G, sound, secrets);                             // the streets (traffic.js)      // the railway (railway.js)
  if (G.simon) G.simon.update(dt, G.t);
  if (G.cinema) G.cinema.update(dt, G, sound);
  // (a test eye, below, is put in place before the features update as well, so that a show or an escapee that reads the camera
  // works for the camera the picture is taken from, not the game's own: tools/lifesheet.mjs, tools/dev/escapes.mjs)
  if (G.testEye) { camera.position.fromArray(G.testEye.at); camera.up.set(0, 1, 0); camera.lookAt(G.testEye.look[0], G.testEye.look[1], G.testEye.look[2]); camera.updateMatrixWorld(); }
  if (G.features && (G.state === 'play' || G.state === 'study')) G.features.update(dt);
  // The shut rooms (src/shut.js) leave the plan once the last things dealt across every room have been dealt (src/plan.js, buildPlan and
  // stripShut): lost property, the guards' notes and the mice find their places in their first frame of play.
  if (G.features && !G.plan.stripped && ['lostfound', 'notes', 'mice'].every(id => { const f = FEATURES.find(q => q.id === id); return !f || f._broken || f.placed; })) stripShut(G.plan);
  if (G.piano) G.piano.update(dt);
  if (G.vending) G.vending.update(dt, G.t);
  if (G.presents) G.presents.update(dt);
  if (G.paint && G.paint.on) G.paint.update();
  // Jingle Bells from the courtyard tree, louder as you come nearer: out of doors only (indoors it came through the walls as a ticking).
  if (G.plan && G.state !== 'paused') { const tr = G.plan.grounds.tree, lp = G.state === 'title' ? camera.position : G.vehicle.pos; sound.carol((G.racing || G.museum.playerIndoors || lp.y < -2) && G.state !== 'title' ? 999 : Math.hypot(lp.x - tr.x, lp.z - tr.z) + Math.max(0, lp.y - 12)); }
  // A game being played on something in the building (or a whiteboard being read): the camera stands in front of it, and the building is drawn round it.
  if (stage.on && (G.state === 'arcade' || G.state === 'repair' || G.state === 'board' || G.state === 'paused')) { stage.update(dt); if (camera.near !== 0.03) { camera.near = 0.03; camera.updateProjectionMatrix(); } composer.render(); return; }
  if (G.state === 'arcade' || G.state === 'repair') return;
  if (G.state === 'paused') { composer.render(); return; }
  if (G.testEye) { camera.position.fromArray(G.testEye.at); camera.up.set(0, 1, 0); camera.lookAt(G.testEye.look[0], G.testEye.look[1], G.testEye.look[2]); }      // a test aid, like testInput: look from here, at there
  else if (G.cineEye && G.state === 'play') { const e = G.cineEye; camera.position.copy(e.at); camera.up.set(0, 1, 0); camera.lookAt(e.look); if (e.fov && Math.abs(camera.fov - e.fov) > 0.01) { camera.fov = e.fov; camera.updateProjectionMatrix(); } }      // a feature's cinematic camera, held exactly ({ at, look: Vector3, fov }: src/finalelaunch.js)
  // (?cull) Made once the shut rooms have left the plan (the table is for the plan as it is played). Here, where the camera is where it will be drawn from and before anything is
  // drawn from it (the chrome toy's mirror is next). Whatever has been built since last time is looked at twice a second: until then it is simply drawn.
  if (G._pvs && G.plan.stripped && (G.state === 'play' || G.state === 'study')) {
    if (!G.vis) G.makeVis();
    else if ((G._vreg = (G._vreg || 0) + 1) % 30 === 0) G.bake.filing(() => G.vis.register());      // (the batched pieces filed as they are: src/bake.js)
    camera.updateMatrixWorld();
    G.vis.update(camera.position, G.vehicle && G.vehicle.pos, !!G.cineEye || !!G.cutscene || stage.on, mirror.enabled && !(G.seal && G.seal.sealed(G, camera.position)) ? G.floorY || 0 : null, !!(G.live && G.live.live));      // (shut in down below, the floor's reflection sees no further than the view: what the view cannot see is hidden from both)
  }
  // The chrome toy shows the room it is in, when there are frames to spare (src/livemirror.js).
  if (G.state === 'play' && G.vehicle) { const live = G.live || (G.live = new LiveMirror(renderer, scene)); const chrome = G.vehicle.kind === 'drone' && garage.on.drone === 'manta'; if (live.onToy !== garage.on.drone) { live.reset(); live.onToy = garage.on.drone; } live.update(dt, G.fps || 0, G.vehicle.group, G.vehicle.pos, chrome); }
  lampNear(dt);
  fitNear();
  if (G.bake) { G.bake.fresh = true; G.bake.state = G.state; if (G.state === 'play' && !G.cineEye && !G.cutscene && !stage.on && (!G._pvs || G.vis)) G.bake.specksAt(camera, renderer.domElement.height); else G.bake.specksAll(); }      // (what is too small to see: in play only)
  if (G.stream) { G.stream.update(dt, camera.position); if ((G._reg = (G._reg || 0) + 1) % 600 === 0) { G.stream.register(); watch(scene); } }      // (and whatever was built since; budget.js looks for new canvases a little at a time, in play only)
  if (G.state === 'play') settle(renderer, dt);      // (a phone lets go of its copies of what has gone up to the graphics card: budget.js. Never in the opening or a load: nothing let go can then be asked for again there)
  // The world's matrices are brought up to date once a frame, here, not once for each time the scene is drawn (three.js walks
  // every object and works its matrix out again at every drawing: twice a frame, the floor's reflection and then the view).
  // Nothing is moved between the two but what moves itself as it is drawn (an onBeforeRender of its own: a mouse's halo steps
  // back from whichever camera is looking), and those are put back in between. (They are looked for twice a second, and in the
  // frame the game changes state or the mice take their places. The flag goes back in the finally: a throw in either drawing
  // must not leave the world's matrices switched off for the title, a pause, or a feature's own picture of the scene.)
  if (frame % 30 === 0 || selfMoved.key !== (selfMoved.key = G.state + (G.plan.stripped ? 1 : 0))) { selfMoved.length = 0; scene.traverse(o => { if (o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) selfMoved.push(o); }); }
  scene.updateMatrixWorld(); scene.matrixWorldAutoUpdate = false;
  (G.seal || (G.seal = new Seal(scene))).begin(G, camera.position, frame);      // (deep in the tunnel or the base: nothing of the world above is drawn, src/seal.js)
  try {
    // (Not while the opening is in her bedroom: the floors it mirrors are the museum's own, and none is in sight from her window. It was
    // half of that frame, the whole scene drawn a second time for nothing: 30 frames a second at the window where the close-ups ran at 100.)
    // (Nor deep in the scavengers' duct, src/scavengers.js: sheet steel all round, and no floor of the museum's in sight.)
    const was = mirror.enabled; if ((G.state === 'opening' && opening.phase !== 'fly') || (G.scav && G.scav.sealed)) mirror.enabled = false;
    try { mirror.render(renderer, scene, camera, G.museum.floors, G.state === 'title' ? 0 : G.floorY || 0); } finally { mirror.enabled = was; }
    for (const o of selfMoved) o.updateWorldMatrix(false, false);
    composer.render();
    waitForCard();
  } finally { scene.matrixWorldAutoUpdate = true; G.seal.end(); }
  quality.busy += (performance.now() - began - quality.busy) * 0.05;      // (for govern: how much of the frame is this function's)
}

// (?cull) The table's side of the game, made once: on the first frame of play, or sooner, while a new game's opening is still
// in her room (src/opening.js asks): filing every thing in the world was most of a frame of 90 ms as the flight came down.
// Until play it only draws everything (the call at the top of the frame).
G.makeVis = () => {
  if (G.vis || !G._pvs || G._pvs === true || !G._Vis || !G.plan.stripped) return;
  G.vis = new G._Vis(G.museum.group, G.plan, G._pvs, mirror.cam, renderer); G._pvs = true; G.bake.filing(() => G.vis.register());
  // (on a phone the park's big features are built only when you come near, and their walls are missing till then: see _sweep)
  G.vis.excuse = cam => { const L = G.features ? G.features.pending() : []; return L.length > 0 && L.every(q => Math.hypot(cam.x - q.x, cam.z - q.z) > q.r + 40); };
  // (the walk through the doors looks from the camera itself, and from the reflection's; and what the table says can be seen from where you are is made ready to draw a few a frame)
  G.vis.camera = camera; G.vis.mirror = mirror; G.vis.warm = G.warm;
};

// The headlamp up against something. Its light falls off with distance, so a wall a hand in front of it took dozens of
// times what a wall two metres off does, burnt to white and bloomed over the whole frame. So the lamp is turned down as
// whatever is in front of it comes within 1.6 m, just enough that what it lights stays as bright as it was at 1.6 m;
// beyond that it is at full strength. What is in front is found once every three frames, with the
// plan's own solids (walls, buildings, furniture): six points out along the beam. Whatever set the lamp's strength last
// (the switch, the dip at a board, a test) is its strength before this; G.lampRaw keeps it.
const _lp = new THREE.Vector3();
function lampNear(dt) {
  const L = G.lamp, v = G.vehicle; if (!L || !v) return;
  if (L.intensity !== G.lampSet) G.lampRaw = L.intensity;              // set from outside since the last frame: that is the lamp's strength now
  const raw = G.lampRaw || 0;
  if (G.lampK == null) G.lampK = 1;
  if (raw > 0 && G.state === 'play' && (G.lampTick = ((G.lampTick || 0) + 1) % 3) === 0) {
    const s = Math.sin(v.yaw), c = Math.cos(v.yaw), y = v.pos.y + (v.kind === 'drone' ? 0 : 0.14), nose = v.kind === 'drone' ? 0.1 : 0.2;
    let d = 99;
    for (const t of [0.12, 0.3, 0.55, 0.85, 1.2, 1.6]) {
      _lp.set(v.pos.x + s * (nose + t), y, v.pos.z + c * (nose + t));
      const x0 = _lp.x, z0 = _lp.z;
      confine(G.plan, _lp, 0.02, true);
      if ((_lp.x - x0) ** 2 + (_lp.z - z0) ** 2 > 1e-4) { d = t; break; }
    }
    G.lampWant = Math.max(0.1, Math.min(1, (d / 1.6) ** 1.6));
  } else if (raw <= 0) G.lampWant = 1;
  const want = G.lampWant ?? 1;
  G.lampK += (want - G.lampK) * Math.min(1, dt * (want < G.lampK ? 12 : 5));
  L.intensity = raw * G.lampK; G.lampSet = L.intensity;
}

// The near plane of the camera, as far out as it can safely go. The depth buffer's precision is shared out by the ratio
// of far to near: at 3 cm, things a few centimetres apart fifty metres off (a door surround and the stone round it, a
// pane and the wall behind it) cannot be told apart, and flicker as the camera moves. Out in the open it stands up to
// 40 cm off; only when the camera is pressed up against a wall, or close to the toy, does it come back in to 3 cm.
const _np = new THREE.Vector3();
function fitNear() {
  let n = 0.03;
  if (G.plan && G.vehicle && G.state === 'play' && G.view !== 'fpv') {
    const p = camera.position; let clear = 0;
    for (const m of [1.0, 0.6, 0.35]) { _np.copy(p); confine(G.plan, _np, m, true, null, true); if (_np.distanceToSquared(p) < 1e-6) { clear = m; break; } }
    n = Math.min(clear / 2.5, 0.3 * p.distanceTo(G.vehicle.pos));
    if (!G.roomId && !G.ducted) n = Math.min(n, 0.4 * (p.y - groundRound(p, 0.45, p.y + 0.3)));      // (and no further off than the ground it is skimming: the near plane must not slice a drift)
    const cc = G.features && G.features.kit.camClose; if (cc && cc.near) n = Math.min(n, cc.near);      // (a feature standing it somewhere tight: a duct, src/ductcam.js, whose walls are a hand's breadth off)
  } else if (G.state === 'title') n = 0.4;
  n = Math.max(0.03, Math.min(0.4, n));
  if (Math.abs(camera.near - n) > 0.003) { camera.near = n; camera.updateProjectionMatrix(); }
}

// ?probe reports what loaded to the page's own server after a few seconds (a test aid).
if (params.has('probe')) setTimeout(() => {
  const t = [0, 0, 0, 0]; let remote = 0;
  for (const a of G.museum.arts) { t[a.tier]++; if (a.url && a.url.includes('artic.edu')) remote++; }
  fetch('/report', { method: 'POST', referrerPolicy: 'origin', body: JSON.stringify({ live: G.collection.live, works: G.museum.arts.length, tiers: t, fromMuseum: remote, fps: Math.round(G.fps), quality: quality.step, state: G.state, room: G.roomId, lit: G.museum.litCount, seen: G.museum.seenCount, rooms: G.plan.rooms.length }) }).catch(() => {});
}, 14000);

// What the voyage needs of this file, to hand the game back when it is over.
G.shell = { setVehicle, toy: useToy, chase: () => chase(0, true), newGame: () => { quit(); newGame(); G.toy = pick.toy; start(true); },
  look: art => beginStudy(art), endLook: () => endStudy() };      // (look and endLook: test aids, tools/lifesheet.mjs)

boot().then(() => requestAnimationFrame(tick)).catch(err => {
  console.error(err);
  $('status').textContent = 'The building would not open: ' + err.message;
  { const el = $('loading'); if (el) { el.classList.add('failed'); $('lstep').textContent = 'The building would not open: ' + err.message; } }
});
