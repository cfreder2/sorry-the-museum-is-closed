// The voyage: the finale's flight to the Moon and the museum that opens there (docs/FINALE.md, beats 7 to 10).
//
//   startVoyage(G, { cargo, toy })   takes over the game. cargo = { arts, books, items }: museum art (G.museum.arts
//                                    entries) or work records (with an image id), Open Library books (objects or
//                                    their keys in data/books.json), and lost property ({ kind, name }, kinds as in
//                                    src/lostfound.js). toy is 'car' (it rides along) or 'drone' (it docks).
//
// While it runs G.state is 'voyage' and main.js hands each frame to G.voyage.frame(dt). The city is not drawn, but
// nothing of it is touched: the voyage has its own two scenes (the sky, far away, and everything near), and the toy
// is lent to them with its plan swapped for the Moon's and its gravity for the Moon's. Flying home gives both back,
// puts the toy on Butler Field and throws the voyage's scenes away.
//
// It goes: the cabin, above the night side of the Earth, with the art on the walls; the AUTO PILOT flying it to the Moon
// while the toy is driven round the cabin (MANUAL CONTROL, T, a pad's left bumper or E at the panel: flown with the drone's
// controls, out to the planets if you like, until AUTO PILOT is pressed again); the porthole in the door at the passage's end
// (E there: through it to the whole Earth from orbit and a sunrise over its limb, the saucer's hum rising into the music:
// _portBegin, src/porthole.js); the Moon's pull and the approach; the landing beside the dome; the ramp; the toy out on the Moon at one-sixth gravity, the cargo floating
// after it; the cargo into the dome (pictures to the walls, books to the shelves, lost property to a cabinet); the
// glowing mice (src/moonmice.js) and their saucers (src/moonfleet.js), who unload the art onto hover carts and love you for
// it; their base under the cheese (src/moonbase.js); the lights, the sign; the credits; the night in numbers; and after it,
// the Moon to keep, or home.
//
// Saved at each stage in localStorage ('after-hours.voyage'), so a reload goes back to the stage it was at, and
// 'after-hours.moon' is set for good once the museum has opened (voyageFinished(), for the title screen).

import * as THREE from 'three';
import { GRAVITY, confine, groundAt } from './plan.js';
import { imageUrl } from './collection.js';
import { loadBooks } from './books.js';
import { KINDS } from './lostfound.js';
import { buildCraft, framedArt, CRAFT, cabinPlan, cabinOpen, inPassage, lidUnder } from './craft.js';
import { CABIN } from './cabinlayout.js';      // (the cabin's well, a show's room aboard: _cabKit)
import { moonPlan, buildMoon, moonH, Dust, TyreTracks, DOME, SAUCER, MOON_G } from './moon.js';
import { MoonMice, mouseFigure, NECK as MOUSE_NECK, TAIL_AT as MOUSE_TAIL } from './moonmice.js';
import { furMaterial } from './mice.js';
import { GreenMagic } from './moonmagic.js';
import { lifeElsewhere } from './paintlife.js';
import { earthFrame, fitBay, wearEarthFrame } from './moonframes.js';
import { frameLife } from './lookframe.js';      // (a look at a picture with a show, aboard: all of it in view)      // (the Moon's pictures in their Earth frames, fitted to their bays)
import { Fleet, makeCart } from './moonfleet.js';
import { MOUTH, PAD, SHAFT, PIECES, CAVE, inCave, inTunnel, TUN, zoneAt } from './moonbase.js';
import { Track, samples as trackSamples } from './moontrack.js';
import { LOWMEM } from './budget.js';
import { glowCaught } from './fishkit.js';
import { VEHICLES } from './garage.js';
import { makeStarfield, makeSun, makeEarth, makeMoonBall, makePlanet, dirAE, disposeAll } from './cosmos.js';
import { loadSpaceTextures, applySpaceTextures } from './spacetex.js';
import { CosmicMusic } from './cosmicmusic.js';
import { tonight } from './features.js';
import { MOTIF, motifVoice } from './motif.js';
import { cabinGuests, setFreed } from './guests.js';      // (the two visitors the mice freed, and two dozen of the mice, aboard)
import { OrbitView, makeInvite, PORT, RISE_AT, fovFor } from './porthole.js';      // (the view through the door's port, and the look through it: _portTick)

const SAVE = 'after-hours.voyage', DONE = 'after-hours.moon', BASE_SAVE = 'after-hours.moonbase';      // (BASE_SAVE: the places of the mice's base found)
const V3 = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ---- the solar system, as laid out for the voyage (metres, in its own frame; the craft starts at the origin)
const EARTH_C = new V3(0, -3000, 0), EARTH_R = 2600;
// How near the Earth the craft may come: its pictures (assets/space, 2048 texels round) hold up on screen to about one
// texel a pixel at 1080p, which is this far above it (the shader's fine layer, cosmos.js uDetail, carries it a little
// nearer). A soft limit the craft slides along, never a wall (_keepClear).
const MIN_ALT = 5000;
// Where the flight starts: over the Earth, at that height, facing the Moon, which is ahead and plain to see.
const START = new V3(0, EARTH_C.y + EARTH_R + MIN_ALT + 200, 0);
const MOON_C = new V3(0, START.y + 900, -7600), MOON_R = 800;
// The auto pilot's cruise: metres a second, the distance left to the Moon's pull over k, between min and max (_cruise).
const CRUISE = { k: 50, min: 80, max: 900 };
const SUN_DIR = dirAE(78, -16);
const PLANETS = [['mercury', 88, -6, 15000, 140], ['venus', 56, -3, 9000, 240], ['mars', -58, 9, 7600, 170], ['jupiter', -112, 20, 24000, 1150], ['saturn', 148, 17, 30000, 900], ['uranus', -158, 31, 42000, 520], ['neptune', 118, 38, 52000, 500]];
// on the Moon: the Sun low in the east, the Earth over the dome
const MOON_SUN = dirAE(100, 13), MOON_EARTH = dirAE(27, 15);      // (low over the horizon to the right of the dome as the toy comes down the ramp facing it, clear of the dome, never overhead)
// How big the Earth hangs over the Moon: cheated for wonder (the owner, 2026-12-05: "Shouldn't I be able to see Earth from the Moon, and it
// should be wonderful"), about eight degrees across its radius, so some thirty full Moons as seen from home, a lit crescent-half towards the Sun.
const MOON_EARTH_D = 60000, MOON_EARTH_R = MOON_EARTH_D * Math.tan(8 * Math.PI / 180);

// ---------------------------------------------------------------- saving --
export function voyageSaved() { try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); return s && ['space', 'landed', 'opened', 'home'].includes(s.stage) && s.cargo && typeof s.cargo === 'object' ? s : null; } catch { return null; } }      // (a stage the voyage itself writes, and a cargo: anything else truthy sent Continue straight into a voyage with nothing aboard)
export function voyageFinished() { try { return localStorage.getItem(DONE) === '1'; } catch { return false; } }
export function clearVoyage() { try { localStorage.removeItem(SAVE); localStorage.removeItem(BASE_SAVE); } catch { /* fine */ } }
function save(stage, v) {
  // A work hung in the museum tonight is saved as its id; any other (the base's archive, src/finalelaunch.js) as the little
  // the voyage needs of its record, since a reload could not find it by id.
  const hung = new Set((v.G.museum ? v.G.museum.arts : []).map(a => a.work && a.work.id));
  const art = a => hung.has(a.id) ? a.id : { id: a.id, t: a.work.t, a: a.work.a, d: a.work.d, img: a.work.img, w: a.work.w, h: a.work.h, iw: a.work.iw, ih: a.work.ih, k: a.work.k, c: '' };
  try { localStorage.setItem(SAVE, JSON.stringify({ stage, toy: v.toy, cargo: { arts: v.cargo.arts.map(art), books: v.cargo.books.map(b => b.k), items: v.cargo.items.map(i => i.kind) }, at: Date.now() })); } catch { /* fine */ }
}

/** Pick the voyage back up after a reload, if one is under way. Returns true if it did. */
export function resumeVoyage(G) {
  const s = voyageSaved(); if (!s || s.stage === 'home' || G.voyage) return false;
  startVoyage(G, { cargo: s.cargo, toy: s.toy, stage: s.stage });
  return true;
}

/** A cargo to test with: a dozen public-domain paintings from tonight's hang, a few books, a few lost things. */
export async function testCargo(G) {
  const local = a => !/artic\.edu/.test(imageUrl(a.work, 843));
  const pd = (G.museum ? G.museum.arts : []).filter(a => !a.obj && !a.mini && !a.work.c && a.work.img && a.w > 0.3 && a.h > 0.3);
  const pick = [...pd.filter(local), ...pd.filter(a => !local(a))].slice(0, 12);
  const B = await loadBooks();
  return { arts: pick, books: B ? B.all.slice(0, 9) : [], items: KINDS.slice(0, 6).map(k => ({ kind: k.id, name: k.name })) };
}

/** Take the game over. Returns the voyage (also G.voyage). */
export function startVoyage(G, { cargo = {}, toy = 'car', stage = 'space', intro = false } = {}) {
  if (G.voyage) return G.voyage;
  const v = G.voyage = new Voyage(G, cargo, toy === 'drone' ? 'drone' : 'car', stage, intro && stage === 'space');
  return v;
}

// ---- the cargo, whatever form it came in
function cargoOf(G, c) {
  const arts = [], seen = new Set();
  for (const x of c.arts || []) {
    let work = null, w = 0, h = 0;
    if (typeof x === 'number' || typeof x === 'string') { const a = G.museum && G.museum.arts.find(q => String(q.work.id) === String(x)); if (a) { work = a.work; w = a.w; h = a.h; } }
    else if (x && x.work) { work = x.work; w = x.w; h = x.h; }
    else if (x && (x.img || x.url)) { work = x; }
    if (!work || work.c || seen.has(work.id)) continue;            // public domain only
    seen.add(work.id);
    if (!(w > 0 && h > 0)) { const ar = work.iw && work.ih ? work.iw / work.ih : work.w && work.h ? work.w / work.h : 0.8; h = work.h ? work.h / 100 : 0.8; w = work.w ? work.w / 100 : h * ar; if (!(w > 0)) w = h * ar; }
    arts.push({ id: work.id, work, w, h, url: x.url || null });
  }
  const books = [], bookKeys = [];
  for (const b of c.books || []) { if (typeof b === 'string') bookKeys.push(b); else if (b && b.t) books.push({ k: b.k || b.t, t: b.t, a: b.a || '', y: b.y || '' }); }
  const items = [];
  for (const it of c.items || []) { const id = typeof it === 'string' ? it : it && (typeof it.kind === 'string' ? it.kind : it.kind && it.kind.id); const k = KINDS.find(q => q.id === id); if (k) items.push({ kind: k.id, name: (it && it.name) || k.name, K: k }); }
  return { arts, books, bookKeys, items };
}

// ------------------------------------------------------------------ styles --
const CSS = `
body.voyaging #hud > :not(#tx):not(#drive):not(#toast):not(#label):not(#placard):not(#studyBar) { display: none !important; }
body.voyaging:not(.vdomelook) #bLook { display: none !important; }
body.voyaging:not(.vdomelook) #placard .hint { display: none !important; }      /* (helper E, 2026-12-08: at a picture, its placard says "E look closer", as in the museum: the owner, "it doesn't say, you can press E") */
body.voyaging:not(.vdomestudy) #studyBar { display: none !important; }
body.vdomestudy #drive { display: none !important; }
body.vcine #hud, body.vcine #voyage .vhint { display: none !important; }
#voyage { position: fixed; inset: 0; pointer-events: none; z-index: 20; font-family: var(--serif); color: var(--cream); }
#voyage[hidden] { display: none; }
#voyage button { pointer-events: auto; }
#voyage .vtop { position: absolute; top: max(14px, env(safe-area-inset-top)); left: max(14px, env(safe-area-inset-left)); right: max(14px, env(safe-area-inset-right)); display: flex; gap: 12px; align-items: center; }
#voyage .vstage { font: 12px/1.4 var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--gilt); text-shadow: 0 1px 8px #000; flex: 1; }
#voyage .vst { flex: 1; min-width: 0; }
#voyage .vauto { display: block; margin-top: 4px; font: 700 14px/1.3 var(--mono); letter-spacing: .14em; color: #8dffb0; text-shadow: 0 1px 6px #000; }
#voyage .vauto::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin-right: 7px; vertical-align: 1px; box-shadow: 0 0 6px currentColor; }
#voyage .vauto.man { color: #ffcf7a; }
#voyage .vauto:empty { display: none; }
#voyage .vbtns { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
#voyage .vbtn { height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(226,205,148,.5); background: rgba(8,9,14,.62); color: var(--gilt); font: 700 12px var(--mono); letter-spacing: .12em; }
#voyage .vbtn.gold { background: rgba(226,205,148,.9); color: #14120c; border-color: #fff; box-shadow: 0 0 18px rgba(226,205,148,.45); }
#voyage .vbtn kbd { margin-left: 6px; font-size: 10px; padding: 1px 5px; }
.touch #voyage .vbtn kbd { display: none; }
#voyage .vcap { position: absolute; left: 0; right: 0; top: 24%; text-align: center; font-style: italic; font-size: clamp(18px, 2.6vw, 30px); text-shadow: 0 2px 18px #000, 0 0 3px #000; opacity: 0; transition: opacity 1.1s ease; padding: 0 20px; }
#voyage .vcap.on { opacity: 1; }
#voyage .vcall { position: absolute; left: 0; right: 0; top: 38%; text-align: center; font: 700 clamp(26px, 5vw, 60px) var(--serif); letter-spacing: .16em; color: var(--gilt); text-shadow: 0 0 34px rgba(226,205,148,.6), 0 2px 12px #000; opacity: 0; transition: opacity .8s ease; padding: 0 12px; }
#voyage .vcall.on { opacity: 1; }
#voyage .vhint { position: absolute; left: 0; right: 0; bottom: calc(max(16px, env(safe-area-inset-bottom)) + 130px); text-align: center; font: 12px var(--mono); letter-spacing: .08em; color: #cfc8b6; text-shadow: 0 1px 6px #000; opacity: 0; transition: opacity 1s; }
#voyage .vhint.on { opacity: .9; }
#voyage .vlabel { position: absolute; left: max(14px, env(safe-area-inset-left)); top: calc(max(14px, env(safe-area-inset-top)) + 52px); max-width: min(560px, 92vw); padding: 10px 16px; border-radius: 4px; border: 1px solid rgba(226,205,148,.45); background: rgba(10,12,18,.86); color: var(--cream); font: 15px var(--serif); text-align: left; pointer-events: auto; }
#voyage .vlabel[hidden] { display: none; }
#voyage .vlabel i { color: var(--gilt); } #voyage .vlabel small { display: block; margin-top: 3px; font: 11px var(--mono); letter-spacing: .1em; color: #cfc8b6; }
#voyage .vlabel kbd { font-size: 10px; padding: 1px 5px; margin-right: 6px; }
.touch #voyage .vlabel kbd { display: none; }
#voyage .vart { width: min(760px, 100%); text-align: center; }
#voyage .vart img { max-width: 100%; max-height: 62vh; display: block; margin: 0 auto 12px; box-shadow: 0 6px 30px rgba(0,0,0,.6); }
#voyage .vart h2 { font-size: 20px; letter-spacing: .04em; text-transform: none; font-style: italic; }
#voyage .vart p { margin: 4px 0 12px; color: #cfc8b6; }
#voyage .vart button { height: 36px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(226,205,148,.5); background: rgba(8,9,14,.62); color: var(--gilt); font: 700 12px var(--mono); letter-spacing: .12em; }
.touch #voyage .vhint { display: none; }
#voyage .vpanel { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(4,5,9,.72); pointer-events: auto; padding: 16px; }
#voyage .vpanel[hidden] { display: none; }
#voyage .vbox { width: min(560px, 100%); max-height: 100%; overflow: auto; background: rgba(10,12,18,.94); border: 1px solid rgba(226,205,148,.45); border-radius: 6px; padding: 22px 22px 18px; box-shadow: 0 10px 60px rgba(0,0,0,.6); }
#voyage .vsum { background: radial-gradient(ellipse at center, rgba(4,5,9,.9) 0%, rgba(4,5,9,.8) 55%, rgba(4,5,9,.66) 100%); }
#voyage .vsum .vbox { background: none; border: 0; box-shadow: none; }      /* (the night's summary: no frame round it, the owner 2026-12-09; the dimmed scene behind is its ground) */
#voyage .vbox h2 { margin: 0 0 4px; font-weight: 400; font-size: 24px; letter-spacing: .16em; text-transform: uppercase; color: var(--gilt); }
#voyage .vbox .over { font: 11px var(--mono); letter-spacing: .16em; text-transform: uppercase; color: var(--gilt-dim); margin-bottom: 14px; }
#voyage .vbox .col { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
#voyage .vbox .col button { text-align: left; padding: 12px 16px; border-radius: 4px; border: 1px solid rgba(226,205,148,.45); background: rgba(226,205,148,.1); }
#voyage .vbox .col button b { display: block; font-weight: 400; font-size: 19px; letter-spacing: .08em; color: var(--gilt); }
#voyage .vbox .col button span { display: block; font-size: 13px; color: #cfc8b6; margin-top: 3px; }
#voyage .vbox .col button:hover, #voyage .vbox .col button:focus-visible { background: rgba(226,205,148,.26); border-color: var(--gilt); }
#voyage .vbox dl { display: grid; grid-template-columns: 1fr auto; gap: 6px 18px; margin: 6px 0 4px; font-size: 15px; }
#voyage .vbox dt { color: #cfc8b6; } #voyage .vbox dd { margin: 0; text-align: right; font: 600 14px var(--mono); color: var(--cream); letter-spacing: .04em; }
#voyage .vbox .trophy { display: flex; gap: 10px; align-items: center; margin: 12px 0 2px; padding: 8px 12px; border-radius: 4px; background: rgba(241,200,75,.14); border: 1px solid rgba(241,200,75,.5); color: #f1c84b; font-size: 15px; }
#voyage .vfade { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity .7s ease; }
#voyage .vfade.white { background: #f6f8ff; }
#voyage .vcredits { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(90deg, rgba(0,0,0,.55), rgba(0,0,0,0) 45%); }
#voyage .vcredits[hidden] { display: none; }
#voyage .vtitle { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 400; font-size: clamp(34px, 7vw, 84px); letter-spacing: .1em; color: var(--gilt); text-shadow: 0 2px 18px #000, 0 0 40px rgba(0,0,0,.6); opacity: 0; transition: opacity 1.2s ease; pointer-events: none; }
#voyage .vtitle.on { opacity: 1; }
#voyage .roll { position: absolute; left: max(24px, 7vw); width: min(440px, 80vw); top: 100%; text-shadow: 0 2px 10px #000; }
#voyage .roll h3 { margin: 34px 0 6px; font: 11px var(--mono); letter-spacing: .2em; text-transform: uppercase; color: var(--gilt-dim); font-weight: 400; }
#voyage .roll h1 { margin: 0 0 10px; font-weight: 400; font-size: clamp(26px, 4vw, 40px); letter-spacing: .1em; color: var(--gilt); }
#voyage .roll p { margin: 3px 0; font-size: 16px; line-height: 1.4; }
#voyage .roll p i { color: #cfc8b6; }
#voyage .vskip { position: absolute; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); height: 40px; padding: 0 16px; border-radius: 8px; border: 1px solid rgba(226,205,148,.5); background: rgba(8,9,14,.62); color: var(--gilt); font: 700 12px var(--mono); letter-spacing: .12em; }
@media (max-width: 560px) { #voyage .vbtn { height: 36px; padding: 0 10px; font-size: 11px; } #voyage .vstage { font-size: 10px; } #voyage .vauto { font-size: 12px; } }
.reduce #voyage .roll { transition: transform 60s linear !important; }      /* (Reduce motion: the credits roll slowly, the 60 s _credits() asks for. It was 'none' here, which put the whole roll off the top of the screen at once: they could not be read at all.) */
/* Reduce motion: every fade here is a half-second dip to dark. Never a cut (style.css turns transitions off under .reduce, which made each one a hard flash), and never to white. */
.reduce #voyage .vfade { transition: opacity .5s linear !important; }
.reduce #voyage .vfade.white { background: #0a0c12; }
`;

// ---------------------------------------------------------------- voyage --
class Voyage {
  constructor(G, cargo, toy, stage, intro = false) {
    this.wantIntro = !!intro;      // (a fresh launch: the arrival in space is shown, _intro; a reload never shows it again)
    this.G = G; this.toy = toy; this.t = 0; this.cargo = cargoOf(G, cargo);
    this.phase = 'boot'; this.view = 'cabin'; this.ph = 0;            // ph: seconds in this phase
    this.k = { pos: new V3(0, 0, 0), vel: new V3(), yaw: 0, yawRate: 0, bank: 0, tilt: 0 };
    this.v = toy === 'drone' ? G.drone : G.car;
    this.was = { state: G.state, plan: this.v.plan, music: G.sound.musicOn };
    this.music = new CosmicMusic(G.sound);
    this.stats = { maxAir: 0, earthAir: 0.62 };
    this.lastAir = null; this.trail = []; this.items = [];
    this._ui();
    this._fade(1, this.wantIntro, 0);                                  // black while the scenes are built (white, out of the launch's flare)
    G.state = 'voyage';
    document.body.classList.add('voyaging');
    G.sound.musicOn = false;
    if (G.galleryMusic && G.galleryMusic._switch) { try { G.galleryMusic._switch(null); G.galleryMusic.key = null; } catch { /* fine */ } }
    this._onKey = e => this._key(e); addEventListener('keydown', this._onKey);
    // build next frame, so the black is up first
    requestAnimationFrame(() => setTimeout(() => { try { this._build(stage); } catch (e) { console.error('voyage (building)', e); try { this.end(); } catch (e2) { console.error('voyage (ending)', e2); } } }, 0));      // (a throw in the building left a black screen, and Continue walked back into it: flown home instead, as a voyage that throws in flight is)
  }

  // ------------------------------------------------------------- building --
  _build(stage) {
    const G = this.G, R = G.renderer, px = R.getPixelRatio();
    this.sky = new THREE.Scene(); this.sky.background = new THREE.Color(0x000000);
    this.near = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 6000);
    this.skyCam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 20, 1.2e6);
    // the sky
    this.stars = makeStarfield(800000, px); this.sky.add(this.stars);
    this.sun = makeSun(36000); this.sun.position.copy(SUN_DIR).multiplyScalar(300000); this.sky.add(this.sun);
    this.earth = makeEarth(EARTH_R, SUN_DIR); this.earth.position.copy(EARTH_C); this.sky.add(this.earth);
    this.moonBall = makeMoonBall(MOON_R); this.moonBall.position.copy(MOON_C); this.moonBall.rotation.y = 2.2; this.sky.add(this.moonBall);
    this.planets = PLANETS.map(([k, az, el, d, r]) => { const p = makePlanet(k, r); p.userData.kind = k; p.position.copy(dirAE(az, el)).multiplyScalar(d); p.userData.r = r; this.sky.add(p); return p; });
    this.skySun = new THREE.DirectionalLight(0xfff4e6, 3.2); this.skySun.position.copy(SUN_DIR); this.sky.add(this.skySun, new THREE.HemisphereLight(0x50607a, 0x101010, 0.55));
    // what is near: the craft, its light
    this.craft = buildCraft(); this.near.add(this.craft.group);
    this.sunLight = new THREE.DirectionalLight(0xfff4e6, 2.8); this.sunLight.position.copy(SUN_DIR); this.near.add(this.sunLight, this.sunLight.target);
    this.hemi = new THREE.HemisphereLight(0x5c6f90, 0x15161a, 0.45); this.near.add(this.hemi);
    // the cargo aboard: pictures on the cabin wall, books strapped in, lost things in a net
    this._loadArt();
    this._cargoAboard();
    this._dockToy();
    this._guests();
    // the generated pictures of the Earth, the Moon and the rest, if they are there (assets/space): they replace the
    // painted ones as they arrive
    loadSpaceTextures(this).catch(() => {});
    if (this.cargo.bookKeys.length) loadBooks().then(B => { if (!B) return; for (const k of this.cargo.bookKeys) { const b = B.all.find(q => q.k === k); if (b) this.cargo.books.push(b); } this._booksAboard(); }).catch(() => {});
    // and off
    if (stage === 'landed' || stage === 'opened') this._toMoon(stage);
    else this._space(stage === 'space' && !this.wantIntro && voyageSaved(), this.wantIntro);
    this._fade(0, this.wantIntro, this.wantIntro ? 1.6 : 1.2);
  }

  _loadArt() {
    for (const a of this.cargo.arts) {
      const t = a.tex = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
      const put = img => { t.image = img; t.needsUpdate = true; };
      if (a.work.lq) { const q = new Image(); q.onload = () => { if (!a.full) put(q); }; q.src = a.work.lq; }
      const img = new Image(); img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer';
      img.onload = () => { a.full = true; put(img); }; img.onerror = () => { a.failed = true; };
      img.src = a.url || imageUrl(a.work, 843);
    }
  }

  _cargoAboard() {
    const C = this.craft, arts = this.cargo.arts;
    // the pictures in the cabin's frames (src/craft.js gallery: laid out for these, each its lamp and its plate)
    C.gallery.lay(Math.max(1, arts.length), arts.map(a => [a.w, a.h]));
    arts.forEach((a, i) => {
      // (in the frame it wears at home, as it will on the Moon: src/moonframes.js)
      const F = earthFrame(a), obj = C.gallery.hang(i, a.tex, a.w, a.h, F.reach); wearEarthFrame(obj, a, F);
      this.items.push({ kind: 'art', a, obj, state: 'aboard', home: { obj: C.cabin, pos: obj.position.clone(), rot: obj.rotation.y }, i });
    });
    // the books on the shelves let into the passage's wall; the lost things strapped in the bay across from them
    const rack = this.rack = C.shelf, net = this.net = C.bay;
    this.cargo.items.forEach((it, i) => {
      const geo = this._itemGeo(it), obj = new THREE.Mesh(geo, ITEM_MAT);
      const bb = geo.boundingBox, size = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, bb.max.y - bb.min.y);
      obj.scale.setScalar(Math.min(1.6, 0.24 / size)); obj.userData.base = obj.scale.x;
      obj.position.set(-0.36 + (i % 6) * 0.145, 0.03 + Math.floor(i / 6) % 3 * 0.19 - bb.min.y * obj.scale.x, -0.17); obj.rotation.y = i; net.add(obj);
      this.items.push({ kind: 'item', it, obj, state: 'aboard', home: { obj: net, pos: obj.position.clone(), rot: i }, i });
    });
    this._booksAboard();
  }
  _itemGeo(it) { const g = it.K._geo || (it.K._geo = mergeGeos(it.K.make())); g.computeBoundingBox(); return g; }
  _booksAboard() {
    const done = new Set(this.items.filter(q => q.kind === 'book').map(q => q.b.k));
    let n = done.size;
    for (const b of this.cargo.books) {
      if (done.has(b.k)) continue; done.add(b.k);
      const rows = this.rack.userData.rows || [0, 0.4], per = 19, obj = bookMesh(b, n);
      obj.position.set(-0.63 + (n % per) * 0.066, rows[Math.floor(n / per) % rows.length], -0.16); obj.rotation.y = -Math.PI / 2;      // (spines out)
      this.rack.add(obj);
      this.items.push({ kind: 'book', b, obj, state: 'aboard', home: { obj: this.rack, pos: obj.position.clone(), rot: -Math.PI / 2 }, i: n });
      n++;
    }
    // (books that arrive once the craft has landed: to the shelves if the rest is there already, or out after the toy)
    if (this.moonW && this.where === 'moon') for (const q of this.items) if (q.kind === 'book' && q.state === 'aboard') { if (this.delivered) this._place(q, true); else if (this.carts) this._toCart(q, true); }
  }

  // The toy, aboard: on the cabin floor, to be driven (or flown) round it, the art on the walls, the control panel in the
  // middle (the owner, 2026-12-04: "You should be able to drive around the saucer, or take the wheel"). Its plan is the
  // cabin's (src/craft.js cabinPlan) and its gravity the craft's own, Earth's; it lives in the cabin's frame, so it goes
  // where the craft goes.
  _dockToy() {
    const v = this.v, C = this.craft, P = this.cabinP = cabinPlan(), s = P.spawn;
    v.group.visible = true; if (v.shadow) v.shadow.visible = false;
    C.cabin.add(v.group); v.group.scale.setScalar(1);
    v.plan = P; v.gravity = GRAVITY;
    if (v.kind === 'drone') v.place(s.x, s.z, s.yaw, 0.6); else v.place(s.x, s.z, s.yaw, s.y);
    this.helm = false; this.tcam = null;
    if (this.G.lamp) this.G.lamp.intensity = 0;
    this._pilotMouse(0);
  }
  // The guests aboard (src/guests.js): the two visitors at their places, round them the mice who freed them; the toy drives
  // round them. Landed, the two go to their places in the dome among the pictures. (A voyage means they are free: Sub-level 9
  // keeps its cylinders broken from now on, src/freeing.js.)
  _guests() {
    const G = this.G, v = this.v, synth = G.features && G.features.kit ? G.features.kit.synth : null;
    if (G.freeing && G.freeing.mark) G.freeing.mark(); else setFreed(true);
    try {
      this.guests = cabinGuests(this.craft.cabin, { synth, reduce: () => !!G.set.reduce, toy: () => (this.where === 'space' ? { x: v.pos.x, y: v.pos.y, z: v.pos.z, yaw: v.yaw, speed: Math.hypot(v.vel.x, v.vel.z), kind: v.kind } : null) });
      this.cabinP.obstacles.push(...this.guests.boxes);
    } catch (e) { console.error('voyage: guests', e); this.guests = null; }
  }
  // The auto pilot: one of the mice, glowing, on the helm's ledge at the controls; it steps aside when you take the wheel.
  _pilotMouse(dt) {
    const C = this.craft, P = C.pilot; if (!P) return;
    if (!this.mouse) {
      const F = mouseFigure(), m = new THREE.Mesh(mergeGeometries([F.body, F.head.clone().translate(...MOUSE_NECK), F.tail.clone().translate(...MOUSE_TAIL)]), furMaterial());
      const g = this.mouse = new THREE.Group(); m.scale.setScalar(2.6); g.add(m); C.cabin.add(g); g.userData.u = 0;
    }
    const g = this.mouse, man = this.helm && this.where === 'space', u = g.userData.u = clamp(g.userData.u + (man ? dt : -dt) * 1.6, 0, 1), e = u * u * (3 - 2 * u);
    g.position.lerpVectors(P.at, P.aside, e); g.position.y += Math.sin(Math.PI * e) * 0.12 + (e === 0 || e === 1 ? 0.004 * Math.sin((this.t || 0) * 5) : 0);
    const turn = Math.atan2(Math.sin(P.asideYaw - P.yaw), Math.cos(P.asideYaw - P.yaw));
    g.rotation.y = P.yaw + turn * e;
  }

  // ------------------------------------------------------------- the UI --
  _ui() {
    if (!document.getElementById('voyageCss')) { const st = document.createElement('style'); st.id = 'voyageCss'; st.textContent = CSS; document.head.append(st); }
    const el = this.el = document.createElement('div'); el.id = 'voyage';
    el.innerHTML = `<div class="vtop"><button class="chip" data-v="menu" aria-label="Menu">II</button><div class="vst"><div class="vstage" role="status"></div><div class="vauto" role="status"></div></div><div class="vbtns">
      <button class="vbtn" data-v="view" hidden>VIEW<kbd>C</kbd></button><button class="vbtn" data-v="pilot" hidden>MANUAL CONTROL<kbd>T</kbd></button><button class="vbtn" data-v="home" hidden>FLY HOME</button></div></div>
      <button class="vlabel" data-v="label" hidden></button>
      <div class="vcap" role="status" aria-live="polite"></div><div class="vcall" aria-live="assertive"></div><div class="vhint"></div>
      <section class="vpanel vlook" hidden role="dialog" aria-modal="true" aria-label="A picture" data-v="close"><div class="vbox vart"><img alt=""><h2></h2><p></p><button data-v="close" data-first>BACK<kbd>E</kbd></button></div></section>
      <section class="vpanel vpause" hidden role="dialog" aria-modal="true" aria-label="Paused"><div class="vbox"><div class="over">Paused</div><h2>The voyage</h2><div class="col">
        <button data-v="resume" data-first><b>Resume</b></button><button data-v="home"><b>Fly home</b><span>Back to Butler Field. The night carries on.</span></button><button data-v="new"><b>New game</b><span>Start the night over.</span></button></div></div></section>
      <div class="vcredits" hidden><div class="vtitle">The Museum is Open</div><div class="roll"></div><button class="vskip" data-v="skip">SKIP</button></div>
      <button class="vskip vintro" data-v="skipintro" hidden>SKIP<kbd>Space</kbd></button>
      <section class="vpanel vsum" hidden role="dialog" aria-modal="true" aria-label="Your night"><div class="vbox"></div></section>
      <div class="vfade"></div>`;
    document.body.append(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) this._act(b.dataset.v); });
    this.$ = s => el.querySelector(s);
  }
  _act(a) {
    const G = this.G;
    G.sound.unlock && G.sound.unlock();
    if (a === 'pilot') this._wheel(!this.helm);
    else if (a === 'label') this._use();
    else if (a === 'close' || a === 'resume') this._menu(null);
    else if (a === 'menu') this._menu(this.open === 'vpause' ? null : 'vpause');
    else if (a === 'view') this.view = this.view === 'cabin' ? 'outside' : 'cabin';
    else if (a === 'home') { if (!this.opened) return; this._menu(null); this._home(false); }      // (not before the Moon museum has opened: see _menu)
    else if (a === 'new') { this._menu(null); this._home(true); }
    else if (a === 'skip') { if (this.phase === 'credits') this._summary(); }
    else if (a === 'skipintro') { if (this.phase === 'intro') this._introEnd(); else if (this.phase === 'ramp') this._famSkip(); }
    else if (a === 'explore') { this.$('.vsum').hidden = true; this.open = null; this._setPhase('explore'); this._stage('The Moon · Lunar Base'); this.$('[data-v="home"]').hidden = false; /* (cut: the owner, 2026-12-09, alerts purged) */ }      // (FLY HOME is on the screen: docs/ON-SCREEN-WORDS.md W727)
  }
  _menu(name) {
    for (const n of ['vlook', 'vpause']) this.$('.' + n).hidden = n !== name;
    // Fly home is offered once the museum on the Moon has opened, here as in the top bar. Taken sooner it saved the voyage as
    // over with the ending not reached, and nothing started one again.
    if (name === 'vpause') this.$('.vpause [data-v="home"]').hidden = !this.opened;
    this.open = name;
    if (name) { const f = this.$('.' + name + ' [data-first]'); if (f) f.focus({ preventScroll: true }); }
    else this.G.renderer.domElement.focus({ preventScroll: true });
  }
  _key(e) {
    if (!this.on() || e.repeat) return;
    if (e.code === 'KeyT' && this.phase === 'space' && !this.open) { e.preventDefault(); this._wheel(!this.helm); }      // (manual control, or the auto pilot back)
    if (this.phase === 'intro' && !this.open && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) { e.preventDefault(); this._introEnd(); }      // (the arrival skipped)
    if (this.phase === 'ramp' && !this.open && this.guests && this.guests.greeting && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) { e.preventDefault(); this._famSkip(); }      // (the family's greeting skipped)
  }
  on() { return this.G.voyage === this; }
  _stage(text) { const s = this.$('.vstage'); if (s.textContent !== text) s.textContent = text; }
  _cap(text, hold = 4, at = 0) {
    clearTimeout(this._capT); clearTimeout(this._capT2);
    this._capT2 = setTimeout(() => { const c = this.$('.vcap'); c.textContent = text; c.classList.add('on'); this._capT = setTimeout(() => c.classList.remove('on'), hold * 1000); }, at * 1000);
  }
  _call(text, hold = 3.5) { const c = this.$('.vcall'); c.textContent = text; c.classList.add('on'); clearTimeout(this._callT); this._callT = setTimeout(() => c.classList.remove('on'), hold * 1000); }
  _hint(text) { const h = this.$('.vhint'); h.textContent = text || ''; h.classList.toggle('on', !!text); }
  // to black (or white) and back: k 1 covered, 0 clear, over `s` seconds
  _fade(k, white = false, s = 0.7) { const f = this.$('.vfade'); f.classList.toggle('white', white); f.style.transition = `opacity ${s}s ease`; f.style.opacity = k; }
  _setPhase(p) { this.phase = p; this.ph = 0; }
  // the ramp down (the ramp phase's clock), and the family's greeting at its foot cut short (SKIP, Space, Enter, E) or over
  _rampDownAt() { return (this.G.set.reduce ? 2 : 2.8) + 3.2; }
  _famSkip() { const f = this.guests && this.guests.greeting; if (this.phase !== 'ramp' || !f) return; f.skip(); this.ph = Math.max(this.ph, this._rampDownAt() + f.hold); }
  _famEnd() { if (!this.$('.vintro').hidden && this.phase === 'ramp') { this.$('.vintro').hidden = true; document.body.classList.remove('vcine'); } }

  // ---------------------------------------------------------------- space --
  _space(resumed, intro = false) {
    const k = this.k; k.pos.copy(START); k.vel.set(0, 0, -30); k.yaw = 0;      // (facing the Moon, -z)
    this.where = 'space'; this._setPhase('space'); this.view = 'cabin'; this.helm = false; this._pilotLine();
    this._skyFor('space');
    this.music.setMode('space');
    this._stage('Over the Earth · night side');
    document.body.classList.add('flying');
    save('space', this);
    this._sharpenAll();      // (every picture aboard, its real image)
    this._portBuild();
    if (intro) return this._intro();
    this._aboard(resumed);
  }
  // The first words aboard, and how to drive round the cabin.
  _aboard(resumed) {
    // (no words: the owner, 2026-12-05, of "The Moon, ahead. The art is aboard.": "That is again, telling the player. We just
    // show the player in game. We are clearly going to the Moon, the autopilot console should tell us." It does: the chip and
    // the star map say AUTO PILOT, TO THE MOON)
    this._hint(null); clearTimeout(this._hintT);      // (no key line: the autopilot chip says it, the cabin is the invitation; W728)
    this._hintT = setTimeout(() => { if (this.phase === 'space') this._hint(null); }, 14000);
  }

  // ---- the arrival (the owner, 2026-12-05: "You can't see Earth, you can't see the Moon, you can't see your ship, none of the
  // wonder of space is possible in the current transition"). Out of the launch's white flare, three shots, no words:
  //   1. over the Earth: the craft climbing, the night side's cities filling the bottom of the frame, its blue limb;
  //   2. round the craft as it turns for the Moon, closing to a long lens, the Moon big beyond it;
  //   3. up over the dome and down through the glass to the toy in the cabin, where the cabin's own camera takes over.
  // About thirteen seconds; SKIP, Space, Enter or E ends it. Reduce motion: the first two held still, cut between, then
  // the cabin. Only on a fresh launch (and ?at=space): a reload mid-flight never shows it again.
  _intro() {
    const k = this.k, red = !!this.G.set.reduce;
    this.intro = { red, T: red ? 8 : 13.5, p0: START.clone().add(new V3(-420, -160, 160)), y0: -1.45, qA: new THREE.Quaternion(), qB: new THREE.Quaternion(), pA: new V3(), pB: new V3(), m: new THREE.Matrix4() };
    k.pos.copy(this.intro.p0); k.yaw = this.intro.y0; k.vel.set(30, 12, 0); k.bank = 0; k.tilt = 0;
    this._setPhase('intro'); this.view = 'cabin'; this.tcam = null;
    document.body.classList.add('vcine'); this.$('.vintro').hidden = false;
    this._buttons(); this._pilotLine();
    // the music swells as the white clears: the call's own notes, low and wide
    const m = this.music;
    if (m.ctx && m.out) { const t = m.ctx.currentTime + 0.2; m.pad([MOTIF[0].midi - 12, MOTIF[2].midi - 12, MOTIF[4].midi - 12, MOTIF[2].midi], t, 9, 0.026, 2.2); m.bass(MOTIF[0].midi - 24, t, 8, 0.05); for (let i = 0; i < 5; i++) m.bell(MOTIF[i].midi + 12, t + 1.2 + i * 0.32, 0.024, 2.8, 0.45); }
  }
  // A camera pose: at `at`, looking at `look`, with the world's up (written into p and q).
  _pose(at, look, p, q) { const I = this.intro; p.copy(at); I.m.lookAt(at, look, UP); q.setFromRotationMatrix(I.m); }
  _introTick(dt) {
    const I = this.intro, k = this.k, t = this.ph, cam = this.cam, C = this.craft;
    // the craft: climbing over the Earth and turning for the Moon, onto its course by the time the camera goes aboard
    const e = ease(t / (I.red ? 5 : 9.5)), prev = k.pos.clone();
    k.pos.lerpVectors(I.p0, START, e); k.vel.copy(k.pos).sub(prev).divideScalar(Math.max(dt, 1e-3));
    const yw = I.y0 * (1 - e); k.yawRate = angDiff(yw, k.yaw) / Math.max(dt, 1e-3); k.yaw = yw;
    k.bank += (clamp(-k.yawRate * 0.55, -0.32, 0.32) - k.bank) * Math.min(1, dt * 2); k.tilt += ((e < 1 ? -0.07 : 0) - k.tilt) * Math.min(1, dt * 2);
    this.thrust = 0.9;
    this._placeCraftSpace(); C.group.updateMatrixWorld(true);
    // the two outside poses, from where the craft is now
    const p = k.pos, f = new V3(-Math.sin(k.yaw), 0, -Math.cos(k.yaw)), side = new V3(Math.cos(k.yaw), 0, -Math.sin(k.yaw)), md = MOON_C.clone().sub(p).normalize();
    const drift = I.red ? 0 : Math.min(t, 6);
    // A: high over the craft's shoulder, looking down past it to the Earth's night side and its limb
    const aAt = p.clone().addScaledVector(side, 22 - drift * 0.8).addScaledVector(UP, 24 + drift * 1.2).addScaledVector(f, -16 + drift * 1.5);
    this._pose(aAt, p.clone().addScaledVector(f, 14).addScaledVector(UP, -34), I.pA, I.qA);
    // B: behind it and over it on the line to the Moon, a long lens: the craft low in the frame, the Moon big above it
    const bAt = p.clone().addScaledVector(md, -30).addScaledVector(UP, 9);
    this._pose(bAt, p.clone().addScaledVector(md, 40), I.pB, I.qB);
    let fov;
    if (t < (I.red ? 4 : 4.5)) { cam.position.copy(I.pA); cam.quaternion.copy(I.qA); fov = 64; }
    else if (I.red || t < 9) {
      if (I.red && t >= I.T) return this._introEnd();
      const s = I.red ? 1 : ease((t - 4.5) / 4.5), oa = I.pA.clone().sub(p), ob = I.pB.clone().sub(p), la = oa.length(), lb = ob.length();
      cam.position.copy(p).add(oa.divideScalar(la).lerp(ob.divideScalar(lb), s).normalize().multiplyScalar(la + (lb - la) * s));
      cam.quaternion.slerpQuaternions(I.qA, I.qB, s); fov = 64 + (44 - 64) * s;
    } else {
      // over the dome and in through the glass: the cabin's own camera, worked out where it will be, is where this ends
      if (t >= I.T) return this._introEnd();
      if (!I.inT) { I.inT = true; this.tcam = null; }
      this._camCabin(dt); const pc = cam.position.clone(), qc = cam.quaternion.clone(), fc = cam.fov;
      const s = ease((t - 9) / (I.T - 9)), top = C.group.localToWorld(new V3(0, CRAFT.SILL + 7, 1.5)), a = 1 - s;
      cam.position.set(0, 0, 0).addScaledVector(I.pB, a * a).addScaledVector(top, 2 * a * s).addScaledVector(pc, s * s);
      cam.quaternion.slerpQuaternions(I.qB, qc, ease(clamp((s - 0.15) / 0.85, 0, 1))); fov = 44 + (fc - 44) * s;
    }
    cam.up.set(0, 1, 0); cam.fov = fov;
    this.skyAt = cam.position; this._chart(dt);
    { const alt = cam.position.distanceTo(EARTH_C) - EARTH_R, u = this.earth.userData.mat.uniforms; if (u.uDetail) u.uDetail.value = 1 - clamp((alt - MIN_ALT * 0.85) / (MIN_ALT * 1.4), 0, 1); }
  }
  // Aboard: the craft on its course, the toy the player's, the auto pilot's line, and the first words.
  _introEnd() {
    if (this.phase !== 'intro') return;
    const k = this.k; k.pos.copy(START); k.yaw = 0; k.yawRate = 0; k.bank = 0; k.tilt = 0; k.vel.set(0, 0, -30);
    this.intro = null; this._setPhase('space'); this.view = 'cabin';
    document.body.classList.remove('vcine'); this.$('.vintro').hidden = true;
    this._pilotLine(); this._buttons();
    this._aboard(false);
  }
  _skyFor(where) {
    const solar = where === 'space';
    this.earth.visible = true; this.moonBall.visible = solar; for (const p of this.planets) p.visible = solar;
    const E = this.earth.userData;
    if (where === 'moon') {
      this.earth.position.copy(MOON_EARTH).multiplyScalar(MOON_EARTH_D); this.earth.scale.setScalar(MOON_EARTH_R / EARTH_R);
      E.mat.uniforms.uSun.value.copy(MOON_SUN);
      this.sun.position.copy(MOON_SUN).multiplyScalar(300000);
      this.sunLight.position.copy(MOON_SUN); this.sunLight.intensity = 3.0; this.hemi.intensity = 0.25; this.hemi.color.set(0x6a7894);      // (little fill: hard lunar light, the shadow sides dark)
      this.earth.userData.earth.rotation.x = -0.4;
    } else {
      this.earth.position.copy(EARTH_C); this.earth.scale.setScalar(1); E.mat.uniforms.uSun.value.copy(SUN_DIR);
      this.sun.position.copy(SUN_DIR).multiplyScalar(300000); this.sunLight.position.copy(SUN_DIR); this.sunLight.intensity = 2.8; this.hemi.intensity = 0.45;
    }
  }

  _pilot(dt, inp) {
    const k = this.k, s = Math.sin(k.yaw), c = Math.cos(k.yaw);
    const f = new V3(-s, 0, -c), r = new V3(c, 0, -s);
    k.vel.addScaledVector(f, inp.pitch * 70 * dt).addScaledVector(r, inp.roll * 45 * dt); k.vel.y += inp.climb * 40 * dt;
    k.vel.multiplyScalar(Math.exp(-0.12 * dt));
    if (k.vel.length() > 900) k.vel.setLength(900);
    k.yawRate += (-inp.yaw * 0.9 - k.yawRate) * Math.min(1, dt * 2.5); k.yaw += k.yawRate * dt;
    k.pos.addScaledVector(k.vel, dt);
    this._keepClear();
    k.bank += ((-k.yawRate * 0.35 - inp.roll * 0.14) - k.bank) * Math.min(1, dt * 3);
    k.tilt += ((-inp.pitch * 0.06 + inp.climb * 0.05) - k.tilt) * Math.min(1, dt * 3);
    this.thrust = Math.min(1, 0.3 + Math.abs(inp.pitch) * 0.5 + Math.abs(inp.climb) * 0.3 + Math.abs(inp.roll) * 0.2);
  }
  // The auto pilot (the owner, 2026-12-05: a twelve-year-old would not fly a saucer to the Moon herself: it flies itself, and
  // she drives the toy round the cabin). The craft turns onto the Moon and cruises, a little quicker while it is far off,
  // easing its speed onto the course, so that from the start over the Earth it is about a minute and a quarter to the Moon's
  // pull (then _autoMoon's approach); handed back from MANUAL CONTROL out among the planets, it turns and comes on from there.
  _cruise(dt) {
    const k = this.k, to = MOON_C.clone().sub(k.pos), dist = to.length() || 1;
    to.divideScalar(dist);
    const speed = clamp((dist - MOON_R * 1.9) / CRUISE.k, CRUISE.min, CRUISE.max);
    const dy = angDiff(Math.atan2(-to.x, -to.z), k.yaw);
    k.yawRate += (clamp(dy * 0.8, -0.6, 0.6) - k.yawRate) * Math.min(1, dt * 2); k.yaw += k.yawRate * dt;
    k.vel.lerp(to.multiplyScalar(speed), 1 - Math.exp(-dt * 0.6));
    k.pos.addScaledVector(k.vel, dt);
    this._keepClear();
    k.bank += (-k.yawRate * 0.35 - k.bank) * Math.min(1, dt * 3);
    k.tilt += (-0.03 - k.tilt) * Math.min(1, dt * 2);
    this.thrust = 0.55;
  }
  // Not into the Earth, the Moon or a planet: pushed out to just above it, and what was going inwards is lost.
  _keepClear() {
    const k = this.k, bodies = this.planets.map(p => [p.position, p.userData.r * 1.15]);
    // the Earth: a soft limit MIN_ALT over it (its pictures smear any nearer): pushed gently back out, and whatever was
    // going down towards it eased away, so the craft slides along the limit rather than bumping it
    { const d = k.pos.clone().sub(EARTH_C), l = d.length() || 1, low = EARTH_R + MIN_ALT - l;
      if (low > 0) { d.divideScalar(l); const dt = this._dt || 1 / 60; k.pos.addScaledVector(d, low * Math.min(1, dt * 2.5)); const into = k.vel.dot(d); if (into < 0) k.vel.addScaledVector(d, -into * Math.min(1, dt * 5)); if (low > 600) k.pos.addScaledVector(d, low - 600); } }
    if (this.phase === 'space') bodies.push([MOON_C, MOON_R * 1.2]);
    for (const [c, R] of bodies) {
      const d = k.pos.clone().sub(c), l = d.length();
      if (l < R) { d.divideScalar(l || 1); k.pos.copy(c).addScaledVector(d, R); const into = k.vel.dot(d); if (into < 0) k.vel.addScaledVector(d, -into); }
    }
  }
  _placeCraftSpace() {
    const k = this.k, g = this.craft.group;
    g.position.copy(k.pos); g.rotation.set(k.tilt, k.yaw, k.bank, 'YXZ');
  }

  // Into the Moon's pull: the autopilot takes it in on a long curve, and the Moon comes up to fill the window.
  _autoMoon() {
    if (this.phase !== 'space') return;
    const k = this.k, from = k.pos.clone(), dist = from.distanceTo(MOON_C);
    const n = from.clone().sub(MOON_C).normalize().lerp(new V3(0, 1, 0), 0.35).normalize();
    const Q = MOON_C.clone().addScaledVector(n, MOON_R * 1.22);
    const fwd = k.vel.lengthSq() > 100 ? k.vel.clone().normalize() : new V3(-Math.sin(k.yaw), 0, -Math.cos(k.yaw));
    this.path = { p0: from, p1: from.clone().addScaledVector(fwd, dist * 0.3), p2: Q.clone().addScaledVector(n, dist * 0.28), p3: Q, T: clamp(dist / 900, 8, 15) };
    this._setPhase('auto'); this._menu(null); this._hint(null);
    this.helm = false; this.nearIs = null; this._label(null); this._buttons();      // (the toy stays where it is; the autopilot has the craft)
    this._stage('Landing · Lunar Base'); this._pilotLine();
    G_bell(this, 2);
  }
  _bez(u, out, d) {
    const { p0, p1, p2, p3 } = this.path, a = 1 - u;
    out.set(0, 0, 0).addScaledVector(p0, a * a * a).addScaledVector(p1, 3 * a * a * u).addScaledVector(p2, 3 * a * u * u).addScaledVector(p3, u * u * u);
    if (d) d.set(0, 0, 0).addScaledVector(p1.clone().sub(p0), 3 * a * a).addScaledVector(p2.clone().sub(p1), 6 * a * u).addScaledVector(p3.clone().sub(p2), 3 * u * u);
  }

  // ------------------------------------------------------------- the Moon --
  _toMoon(stage = 'landing') {
    const G = this.G;
    this.where = 'moon';
    if (!this.moonW) {
      const n = this.cargo.arts.length;
      // the toys you drove tonight (the mice carve one of each: src/garage.js driven), or, if that was never kept, the ones you own
      const Gg = G.garage, ids = Gg ? [...(Gg.driven && Gg.driven.size ? Gg.driven : Gg.open || [])].filter(id => VEHICLES.some(q => q.id === id && !(q.secret && !Gg.open.has(id)))) : [];
      const mine = Gg && Gg.sel ? Gg.sel[this.v.kind] : null; if (mine && !ids.includes(mine)) ids.unshift(mine);
      this.driven = ids.slice(0, 12); this.caught = glowCaught();
      this.P = G.moonPlan = moonPlan(n, { monument: this.driven.length }); this.moonW = buildMoon(this.P, n, { lowmem: LOWMEM, driven: this.driven, caught: this.caught, books: this.cargo.books.length, items: this.cargo.items.length }); this.near.add(this.moonW.group);
      { const R = G.renderer; if (R.compileAsync && this.moonW.fresh) R.compileAsync(this.moonW.group, this.cam, this.near).catch(() => {}); }      // (the Moon's new looks warmed, as the voyage draws them: to the screen, with its own lights)
      this._miceAndSaucers();
      this.dust = new Dust(900, G.renderer.getPixelRatio()); this.near.add(this.dust.points);
      this.tyres = new TyreTracks(LOWMEM ? 3000 : 8000); this.near.add(this.tyres.mesh);      // (the car's tracks in the regolith: they stay)
      applySpaceTextures(this);
    }
    this._skyFor('moon');
    const C = this.craft, g = C.group;
    g.rotation.set(0, SAUCER.yaw, 0, 'YXZ');
    this.music.setMode('moon');
    document.body.classList.toggle('flying', this.v.kind === 'drone');
    if (stage === 'landing') {
      g.position.set(SAUCER.x + 40, CRAFT.LEG + 70, SAUCER.z + 30); C.setLegs(0); C.setRamp(0);
      this._setPhase('landing'); this._stage('Lunar Base');
    } else {
      g.position.set(SAUCER.x, CRAFT.LEG, SAUCER.z); C.setLegs(1); C.setRamp(1); this.P.rampOn(true);
      this._outOnTheMoon(true);
      if (stage === 'opened') {
        for (const q of this.items) this._place(q, true);
        this.delivered = true; this.opened = true;
        for (const c of this.carts || []) this._cartPark(c, true);
        this.moonW.setSign(1); this.moonW.setLights(1); this.mice.settle(this.moonW.layout.slots, DOME); this.mice.gather(this.v.pos);
        this._setPhase('explore'); this._stage('The Moon · Lunar Base'); this.$('[data-v="home"]').hidden = false;
        this._hint(null);
        this.v.place(DOME.x + 3, DOME.z + DOME.OUT + DOME.PORCH + 4, Math.PI * 0.85);
      } else this._stage('Lunar Base');
    }
    this.$('[data-v="pilot"]').hidden = true; this.$('[data-v="view"]').hidden = true; this.$('.vlabel').hidden = true; this.helm = false; this._pilotLine();
  }

  // The toy is let out: its plan and its gravity are the Moon's from now until it flies home.
  _outOnTheMoon(resumed) {
    this._sharpQ = false; this._sharpenAll();      // (on the Moon they hang large: the sharpest there is)
    const v = this.v, P = this.P, s = P.spawn;
    this.near.add(v.group); if (v.shadow) { this.near.add(v.shadow); v.shadow.visible = true; }
    v.group.rotation.set(0, 0, 0); v.group.scale.setScalar(1);
    v.plan = P; v.gravity = MOON_G;
    if (v.kind === 'drone') v.place(s.x, s.z, s.yaw, s.y + 0.6); else v.place(s.x, s.z, s.yaw, s.y);
    this.G.camYaw = v.yaw; this.camYaw = v.yaw;
    this._setPhase('moon'); this.trail = [];
    // the mice come out to meet you; their saucers unload the art onto hover carts
    if (resumed) this.mice.gather(v.pos); else this.mice.arrive({ x: MOUTH.x, z: MOUTH.z }, v.pos);
    this._unload(resumed);
    // (no key line over the Moon: the mice carrying the art lead you, and one runs ahead to the dome's door, _leadTick; W729)
    this._hint(null); this._led = false;
    save('landed', this);
    clearTimeout(this._hintT); this._hintT = setTimeout(() => this._hint(null), 14000);
  }

  // Into the dome, everything goes to its place: pictures to the wall, books to the shelves, lost things to the cabinet. The
  // mice move them by green magic (the owner, 2026-12-05): a mouse runs to stand below a picture's place, sits up and raises
  // its paws, and green light streams from them to the picture, which lifts off its cart, floats round to face the room,
  // and settles on the wall, a soft glow round it fading as it does. Books and the lost property go the same way, quicker.
  _deliver() {
    if (this.delivered) return;
    this.delivered = true; this._setPhase('deliver');
    let delay = 0.4, note = 0;
    // (no welcome line: THE MUSEUM IS OPEN says it. The owner, 2026-12-09: alerts purged)
    const calm = !!this.G.set.reduce;
    for (const q of this.items) {
      if (q.state === 'placed') continue;
      const to = this._slotFor(q), art = q.kind === 'art';
      q.fly = { from: this._worldPos(q), to, t: -delay, T: art ? (calm ? 4.2 : 3.2) : q.kind === 'book' ? 1.1 : 1.5, note: art ? note++ : -1, fromQ: q.obj.getWorldQuaternion(new THREE.Quaternion()), wait: 0 };
      q.state = 'fly';
      if (q.obj.parent !== this.near) this.near.attach(q.obj);
      if (art) this._clean(q.obj, true);      // (drawn after the magic: no green ever over the picture)
      delay += art ? 0.7 : q.kind === 'book' ? 0.16 : 0.3;
    }
  }
  _worldPos(q) { return q.obj.getWorldPosition(new V3()); }
  // Where a thing goes: { pos, rot, scale } and, for a picture, how big it hangs (q.disp: its canvas and frame, metres).
  // A picture hangs half as big again as it is, or a metre and a half tall if it is smaller, where it fits its bay (this is a
  // big room, and the owner wanted the art to hold its walls),
  // in the middle of its bay on the line.
  _slotFor(q) {
    const M = this.moonW;
    if (q.kind === 'art') {
      const s = M.layout.slots[q.i], a = q.a;
      // (in the frame it wears at home, and, frame and all, inside its bay: a little smaller if it must be, src/moonframes.js)
      if (!q.scaled) { const F = q.frame = earthFrame(a), k = fitBay(s, a, F, Math.min(s.tall / a.h, s.room / a.w, Math.max(1.45, 1.55 / a.h))), h = this.craft.hangAt(this.cargo.arts.length)[q.i], kc = q.obj.userData.w ? q.obj.userData.w / a.w : Math.min(h.tall / a.h, h.room / a.w, 1); q.scaleTo = k / kc; q.disp = { w: a.w * k, h: a.h * k, f: F.reach * k }; q.scaled = true; wearEarthFrame(q.obj, a, F, q.scaleTo); }
      return { pos: new V3(s.x, s.y, s.z), rot: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.rot, 0)), scale: q.scaleTo };
    }
    if (q.kind === 'book') {
      const sp = M.shelfSpots[q.i];
      if (sp) return { pos: sp.pos.clone(), rot: sp.rot.clone(), scale: 1 };
      const L = M.shelfSpots[M.shelfSpots.length - 1];      // (more than the case was made for: lying on the top, in a pile)
      return { pos: L.pos.clone().add(new V3(0, 0.62 + (q.i - M.shelfSpots.length) * 0.04, 0)), rot: L.rot.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2))), scale: 1 };
    }
    const sp = M.cabSpots[q.i % M.cabSpots.length], j = Math.floor(q.i / M.cabSpots.length);
    return { pos: sp.pos.clone().add(new V3(0, 0, -j * 0.12)), rot: sp.rot.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), q.i * 0.9)), scale: 1.5 };
  }
  // Straight to its place (a game picked up later).
  _place(q, quick) {
    const to = this._slotFor(q);
    if (q.obj.parent !== this.near) this.near.attach(q.obj);
    q.obj.position.copy(to.pos); q.obj.quaternion.copy(to.rot); if (to.scale && to.scale !== 1) q.obj.scale.multiplyScalar(to.scale);
    q.state = 'placed'; void quick;
    if (q.kind === 'art') this._hung(q);
  }
  // A picture on its wall: its light, its label, the glow round it (src/moondome.js hang)
  _hung(q) {
    const H = this.moonW.hang; if (!H || !q.disp) return;
    H.put(q.i, q.disp, q.a.work);
    // its picture light is solid, as everything drawn here is: short boxes along the bar, out from the wall (the drone)
    if (q.solid) return; q.solid = true;
    const s = this.moonW.layout.slots[q.i], D = DOME, a = s.a, w = Math.min(1.3, Math.max(0.32, q.disp.w * 0.6)), y = s.y + q.disp.h / 2 + q.disp.f + 0.14, r = D.IN - 0.12, rx = -Math.cos(a), rz = Math.sin(a);
    for (let k = 0, n = Math.max(1, Math.round(w / 0.4)); k < n; k++) { const u = (k + 0.5) / n * w - w / 2, x = D.x + Math.sin(a) * r + rx * u, z = D.z + Math.cos(a) * r + rz * u; this.P.obstacles.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2, y0: y - 0.1, y1: y + 0.08 }); }
  }
  // A picture's frame, in the world: the point on its edge nearest p (for a stream to end at), and a point on it at random
  // (for a sparkle), never on the canvas.
  _edge(q, p, out) {
    const o = q.obj, w = o.userData.w, h = o.userData.h, f = q.disp ? q.disp.f / (q.scaleTo || 1) : 0.06, L = o.worldToLocal(out.copy(p));
    const x = clamp(L.x, -w / 2 - f, w / 2 + f), y = clamp(L.y, -h / 2 - f, h / 2 + f), inX = Math.abs(L.x) < w / 2, inY = Math.abs(L.y) < h / 2;
    if (inX && inY) L.set(x, -h / 2 - f * 0.6, 0.03);
    else L.set(inX ? x : Math.sign(L.x) * (w / 2 + f * 0.6), inY ? y : Math.sign(L.y) * (h / 2 + f * 0.6), 0.03);
    return o.localToWorld(L);
  }
  _rim(q, out) {
    const o = q.obj, w = o.userData.w, h = o.userData.h, f = q.disp ? q.disp.f / (q.scaleTo || 1) : 0.06, u = Math.random() * 2 * (w + h), off = f * (0.4 + Math.random() * 1.4);
    if (u < w) out.set(-w / 2 + u, -h / 2 - off, 0.03); else if (u < 2 * w) out.set(-w / 2 + u - w, h / 2 + off, 0.03); else if (u < 2 * w + h) out.set(-w / 2 - off, -h / 2 + u - 2 * w, 0.03); else out.set(w / 2 + off, -h / 2 + u - 2 * w - h, 0.03);
    return o.localToWorld(out);
  }
  // Where a mouse stands to move something by magic: on the floor in front of it, a little to one side
  _standFor(q, to) {
    const D = DOME;
    if (q.kind === 'art') { const s = this.moonW.layout.slots[q.i], a = s.a + (q.i % 2 ? 0.05 : -0.05), r = D.IN - 2.1; return { x: D.x + Math.sin(a) * r, z: D.z + Math.cos(a) * r }; }
    const dx = to.pos.x - D.x, dz = to.pos.z - D.z, r = Math.hypot(dx, dz), k = Math.max(0, r - (q.kind === 'book' ? 2.2 : 2.0)) / r;
    return { x: D.x + dx * k + (q.kind === 'book' ? 0.35 : -0.35), z: D.z + dz * k };
  }
  // A mouse for the work: a follower not already at some, the nearest to where it must stand; one keeps to the books, one
  // to the cabinet, the others share the pictures.
  _caster(q, stand) {
    const busy = new Set(this.items.filter(o => o.caster).map(o => o.caster));
    if (q.kind !== 'art') { const keep = q.kind === 'book' ? this._bookMouse : this._itemMouse; if (keep && !keep.hidden) return keep; }
    let best = null, bd = 1e9;
    for (const m of this.mice.list) { if (m.role !== 'follow' && m.role !== 'gallery' || m.hidden || busy.has(m) || m === this._bookMouse && q.kind === 'art' || m === this._itemMouse && q.kind === 'art') continue; const d = Math.hypot(m.x - stand.x, m.z - stand.z); if (d < bd) { bd = d; best = m; } }
    if (best && q.kind === 'book') this._bookMouse = best; else if (best && q.kind === 'item') this._itemMouse = best;
    return best;
  }

  // The opening: lights, visitors, the sign, the motif in full, and then the credits.
  _open() {
    const G = this.G;
    this.opened = true;
    this.moonW.setSign(0);
    save('opened', this);
    try { localStorage.setItem(DONE, '1'); } catch { /* fine */ }
    try { G.trophies.flag('moonOpen'); G.trophies.check(G.trophies.snap(G, G.score)); } catch (e) { console.warn('trophy', e); }
    if (G.tm && G.tm.event) try { G.tm.event('moon', 'open'); } catch { /* fine */ }
    this.music.setMode('finale');
    this._call('THE MUSEUM IS OPEN', 5);
  }

  // ----------------------------------------------------------- the ending --
  _credits() {
    this._setPhase('credits');
    const c = this.$('.vcredits'), roll = this.$('.roll');
    const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const arts = this.cargo.arts.map(a => `<p>${esc(a.work.t)}<br><i>${esc(a.work.a || 'Unknown maker')}${a.work.d ? ', ' + esc(a.work.d) : ''}</i></p>`).join('');
    const books = this.cargo.books.slice(0, 20).map(b => `<p>${esc(b.t)}<br><i>${esc(b.a || '')}</i></p>`).join('');
    const items = this.cargo.items.map(i => `<p>${esc(i.name.replace(/^(a|an|somebody’s) /i, s => s[0].toUpperCase() + s.slice(1)))}</p>`).join('');
    // First the one line, alone and large; then the credits roll (the owner, 2026-12-05: "This should just say 'The Museum
    // is Open' and then roll credits").
    roll.innerHTML = `<h3>The collection on the Moon</h3>${arts || '<p>The walls are waiting.</p>'}
      ${books ? `<h3>On the shelves</h3>${books}` : ''}${items ? `<h3>Curiosities from Earth</h3>${items}` : ''}
      <h3>The art</h3><p>The Art Institute of Chicago's open-access collection.</p><p><i>Images are public domain; data is CC0.</i></p>
      <h3>The books</h3><p>Book data from Open Library</p>
      <h3>The city</h3><p><i>Streets, gardens and trees</i> © OpenStreetMap contributors, ODbL</p>
      <h3>The films</h3><p>Wikimedia Commons. Each is credited on its screen.</p>
      <h3>The engine</h3><p>three.js, MIT licence</p>
      <h3>The music</h3><p>Synthesised in the game, note by note.</p><p><i>The craft's five-note call is our own.</i></p>
      <h3>The mice</h3><p>Themselves</p>
      <h3>&nbsp;</h3><p>© 2026 Snabbles Games, LLC</p><p><i>Not affiliated with or endorsed by the Art Institute of Chicago.</i></p><p>Thank you for visiting.</p><p style="height:40vh"></p>`;
    c.hidden = false;
    const dur = this.G.set.reduce ? 60 : 44, TITLE = 5.5, title = this.$('.vtitle');
    roll.style.transition = 'none'; roll.style.transform = 'translateY(0)';
    void roll.offsetHeight;
    title.classList.add('on');
    this.roll = { title, roll, dur, TITLE, off: false, on: false };      // (on the phase's clock, _rollTick: it stands still in the pause menu)
    this.creditsT = dur + TITLE;
  }

  // The title alone for TITLE seconds (fading out over the last 1.3), then the roll.
  _rollTick() {
    const R = this.roll; if (!R) return;
    if (!R.off && this.ph > R.TITLE - 1.3) { R.off = true; R.title.classList.remove('on'); }
    if (!R.on && this.ph > R.TITLE) { R.on = true; R.roll.style.transition = `transform ${R.dur}s linear`; R.roll.style.transform = 'translateY(calc(-100% - 100vh))'; }
  }

  _summary() {
    if (this.phase === 'summary') return;
    const G = this.G;
    this._setPhase('summary'); this.$('.vcredits').hidden = true;
    const m = G.museum, sc = G.secrets, F = G.finale && G.finale.stats || {};
    const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
    const secs = Math.round((G.tm && G.tm.play) || G.t || 0), time = secs >= 3600 ? `${Math.floor(secs / 3600)} h ${Math.floor(secs % 3600 / 60)} min` : `${Math.floor(secs / 60)} min ${secs % 60} s`;
    const has = id => sc && sc.has && sc.has(id);
    // Tonight's ornaments and home runs (kept by lightshow.js and ballpark.js in features.js tonight()).
    const N = tonight();
    const orn = F.ornaments != null ? String(F.ornaments) : N.ornaments ? (N.ornamentsBest ? `${N.ornamentsBest} of ${N.ornamentsOf || 12} in one Light Run` : String(N.ornaments)) : has('ornaments') ? 'every one, in one run' : 'none yet';
    const hr = F.homeRuns != null ? String(F.homeRuns) : N.homeRuns ? `${N.homeRuns} (best round ${N.bestRound || N.homeRuns})` : has('derbyhr') || has('homerun') ? 'yes' : 'none yet';
    const a = this.cargo.arts.length, b = this.cargo.books.length, it = this.cargo.items.length;
    const box = this.$('.vsum .vbox');
    box.innerHTML = `<div class="over">The Lunar Museum of Art</div><h2>Your night</h2><dl>
      ${m ? row('Works seen', `${Math.max(m.seenCount, m.arts.filter(x => x.seen || (G.score && x.work && G.score.viewsOf(x.work.id) > 0)).length).toLocaleString()} of ${m.arts.length.toLocaleString()}`) : ''}
      ${G.score ? row('Looked at closely', G.score.looked.toLocaleString()) : ''}
      ${sc ? row('Secrets found', `${sc.count} of ${sc.total}`) : ''}
      ${row('Time', time)}${row('Ornaments', orn)}${row('Home runs', hr)}
      ${row('Art brought to the Moon', a)}${row('Books on its shelves', b)}${row('Curiosities in its cabinet', it)}
      ${this.baseSeen ? row('Places in the mice’s base', `${this.basePlaces.n} of ${this.basePlaces.of}`) : ''}
      ${this.stats.maxAir > 0 ? row('Longest air on the Moon', this.stats.maxAir.toFixed(1) + ' s') : ''}</dl>
      <div class="trophy">★ Trophy: <b>The Museum is Open</b></div>
      <div class="col"><button data-v="explore" data-first><b>Keep exploring the Moon</b><span>One-sixth gravity, the mice’s base under the cheese, the crater jump park.</span></button>
      <button data-v="home"><b>Fly home</b><span>Back to Butler Field. The night carries on.</span></button>
      <button data-v="new"><b>New game</b><span>Start the night over.</span></button></div>`;
    this.$('.vsum').hidden = false; this.open = 'vsum';
    const f = box.querySelector('[data-first]'); if (f) f.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------- going home --
  _home(fresh) {
    if (this.leaving) return; this.leaving = true;
    // (no 'Home, then.': the owner, 2026-12-09, alerts purged)
    this._fade(1, false, 0.8);
    setTimeout(() => { this.end(fresh); }, 850);
  }

  /** Give everything back: the city drawn again, the toy on Butler Field with Earth's plan and gravity. */
  end(fresh = false) {
    const G = this.G, v = this.v;
    if (!this.on()) return;
    if (!fresh) { const s = voyageSaved(); if (s) { s.stage = 'home'; try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { /* fine */ } } }
    removeEventListener('keydown', this._onKey);
    clearTimeout(this._capT); clearTimeout(this._capT2); clearTimeout(this._callT); clearTimeout(this._hintT);
    this.music.stop();
    for (const t of [G.car, G.drone]) { if (!t) continue; t.plan = G.plan; t.gravity = GRAVITY; G.scene.add(t.group); if (t.shadow) G.scene.add(t.shadow); t.group.scale.setScalar(1); }
    G.renderer.autoClear = true;
    if (this.dlook) this._endLook();
    this._facing(null);
    document.body.classList.remove('voyaging', 'vcine', 'vdomelook', 'vdomestudy');
    if (this.plook) this._portEnd();
    if (this._orbit) { this._orbit.dispose(); this._orbit = null; } if (this._invite) { this._invite.dispose(); this._invite = null; }
    G.sound.musicOn = this.was.music !== false;
    G.voyage = null; G.moonPlan = null;
    G.state = 'play';
    if (G.shell && G.shell.setVehicle) G.shell.setVehicle(v.kind);
    if (G.lamp) G.lamp.intensity = G.lampOn ? 70 : 0;      // (put out while the toy was docked, _dockToy: back as the Lights button says)
    const L = G.plan.lakefront, S = G.plan.grounds && G.plan.grounds.silo;
    const at = S ? { x: (S.x0 + S.x1) / 2 - 22, z: (S.z0 + S.z1) / 2 } : L ? { x: 381, z: 110 } : G.plan.spawn;
    const yaw = S ? Math.PI / 2 : -Math.PI / 2;      // facing the silo, to watch it close
    if (v.kind === 'drone') v.place(at.x, at.z, yaw, 1.2); else v.place(at.x, at.z, yaw, 0);
    G.camYaw = v.yaw;
    if (G.shell && G.shell.chase) G.shell.chase();
    // the voyage's scenes go
    for (const s of [this.sky, this.near]) if (s) { disposeAll(s); s.clear(); }
    for (const a of this.cargo.arts) if (a.tex) a.tex.dispose();
    this.el.remove();
    if (fresh && G.shell && G.shell.newGame) { clearVoyage(); G.shell.newGame(); }
    else {
      // The craft is home below: the silo stands open beside you, and closes over it (src/finale.js hangar.doors).
      try { const h = G.finale && G.finale.hangar; if (h && h.doors) { h.doors.set(1); setTimeout(() => h.doors.close(6), 1200); } } catch (e) { console.warn('silo doors', e); }
      // (no line on landing back on Butler Field: it is seen. The owner, 2026-12-09, alerts purged)
    }
  }

  // ------------------------------------------------------------- per frame --
  frame(dt) {
    const G = this.G; this.t += dt; this.ph += dt;
    if (G.tm) G.tm.play += dt;
    G.input.capture = !this.open;
    if (!this.near) { G.renderer.setRenderTarget(null); G.renderer.clear(); return; }
    this._dt = dt;
    if (this.where === 'space') this._cabLooks(dt);      // (a picture's look first: its LOOK, INFO and BACK are taken here; E at the panel is still the wheel)
    if (this.where === 'space') this._portTick(dt);      // (then the porthole's: in a look, E, B and Escape take you back)
    // (the keys first: one of them can take or leave the wheel, and what is read below is the toy's or the craft's)
    if (G.input.took('pause')) { if (this.open === 'vsum') { /* stays */ } else if (this.open === 'vlook') this._menu(null); else if (!this.open && this.helm && this.phase === 'space') this._wheel(false); else this._menu(this.open ? null : 'vpause'); }
    if (G.input.took('back') && this.helm && this.phase === 'space' && !this.open) this._wheel(false);
    if (G.input.took('camera') && this.where === 'space' && this.phase === 'space') this.view = this.view === 'cabin' ? 'outside' : 'cabin';      // (on the auto pilot too: out to see the craft, the Earth and the Moon)
    if (G.input.took('swap') && this.phase === 'space' && !this.open) this._wheel(!this.helm);      // (a pad's left bumper: no toys to swap up here)
    if (this.where === 'space' && this.phase === 'space' && G.input.took('look')) { if (this.open === 'vlook') this._menu(null); else if (!this.open) this._use(); }
    const driving = this.where === 'space' && this.phase === 'space' && !this.helm;      // (the toy, round the cabin)
    const inp0 = G.input.read(this.where === 'moon' || driving ? this.v.kind === 'drone' : true);
    let inp = G.testInput || inp0;
    if (this.open) inp = (this.where === 'moon' || driving) && this.v.kind === 'car' ? { throttle: 0, steer: 0 } : { pitch: 0, roll: 0, yaw: 0, climb: 0 };
    const reset = G.input.took('reset');
    const k = this.k, C = this.craft;
    C.animate(this.t, this.lit != null ? this.lit : -1, 1);
    if (this.guests) this.guests.tick(dt, this.cam, this.where === 'moon' && this.moonW && this.phase !== 'landing' ? { layout: this.moonW.layout, ground: (x, z) => groundAt(this.P, x, z, 5, 0.3), parent: this.near, voyage: this, arrive: this.phase === 'ramp', rampT: this.phase === 'ramp' ? this.ph - this._rampDownAt() : Infinity } : null);      // (arrive, rampT: the coming home down the ramp, src/moonfamily.js)      // (voyage: helper F's hook, 2026-12-08: the visitors on the Moon wake the pictures, talk and paint, src/moonvisit.js)
    if (this.where === 'space') this._frameSpace(dt, inp);
    else this._frameMoon(dt, inp, reset);
    if (this.where === 'moon' && this.earth.userData.earth) this.earth.userData.earth.rotation.y += dt * 0.012;      // (the Earth over the Moon, turning slowly)
    this.music.update();
    // the motor: the saucer's hum in space, the toy's own on the Moon
    // (at the porthole the toy is still and put away, and what is heard is the saucer's hum, slid down onto D: the porthole's
    // music grows out of it, src/cosmicmusic.js wonder)
    const hum = this.where === 'space' && (!driving || !!this.plook) || this.phase === 'landing' || this.phase === 'ramp';
    if (this.plook) this._portHum += (PORT_HUM_D - this._portHum) * Math.min(1, dt * 1.3);
    G.sound.update(hum ? { kind: 'drone', spec: { hum: 'ufo' }, thrust: this.plook ? this._portHum : this.thrust || 0.4, landed: false, vel: k.vel } : this.v, !this.open && this.phase !== 'summary');
    if (this._wordsUntil > this.t && G.words) G.words.run();      // (the porthole's one line: the words channel is not run by the city's HUD while the voyage has the screen)
    this._lcd(inp0);
    this._render();
    void V3;
  }

  _frameSpace(dt, inp) {
    const k = this.k, C = this.craft, G = this.G;
    const ph = this.phase;
    if (ph === 'intro') return this._introTick(dt);
    if (ph === 'space') {
      // at the wheel, flown as before; else the craft holds its course (slowing, as it does with nothing pushed) and the toy
      // is driven round the cabin
      if (this.helm) this._pilot(dt, inp.pitch === undefined ? STILL : inp); else { this._cruise(dt); this._driveCabin(dt, inp.throttle === undefined && this.v.kind === 'car' ? { throttle: 0, steer: 0 } : inp); }
      if (k.pos.distanceTo(MOON_C) < MOON_R * 1.9) this._autoMoon();
      if (this.phase === 'space') this._stage(k.pos.distanceTo(MOON_C) < 3000 ? 'Nearing the Moon' : k.pos.distanceTo(EARTH_C) < EARTH_R + MIN_ALT + 1500 ? 'Over the Earth · night side' : 'Between the Earth and the Moon');
      this._buttons();
    } else if (ph === 'auto') {
      const P = this.path, u = ease(this.ph / P.T), d = new V3();
      this._bez(u, k.pos, d);
      if (d.lengthSq() > 1) { const yw = Math.atan2(-d.x, -d.z); k.yawRate = angDiff(yw, k.yaw) / Math.max(dt, 1e-3) * 0.1; k.yaw += angDiff(yw, k.yaw) * Math.min(1, dt * 3); }
      k.bank += (-clamp(k.yawRate, -1, 1) * 0.3 - k.bank) * Math.min(1, dt * 2); k.tilt += (clamp(-d.y / Math.max(1, d.length()), -0.3, 0.3) * 0.5 - k.tilt) * Math.min(1, dt * 2);
      k.vel.copy(d).divideScalar(P.T);
      this.thrust = 0.8;
      if (this.ph > P.T - 1.0 && !this._white) { this._white = true; this._fade(1, true, 0.9); }
      if (this.ph >= P.T) { this._white = false; this._toMoon('landing'); this._fade(0, true, 1.4); return this._placeCraftSpace && null; }
    }
    this._placeCraftSpace();
    this._camSpace(dt);
  }

  _camSpace(dt) {
    const k = this.k, C = this.craft, cam = this.cam;
    C.group.updateMatrixWorld(true);
    const want = new V3(), look = new V3();
    this._chart(dt);
    const wonder = this.phase === 'space' && !this.helm && this.view === 'outside';
    if (!wonder) this._wonInit = false;
    if (this.plook) this._portCam(dt);
    else if (this.dlook && this.dlook.cab) this._cabLookCam(dt);
    else if (wonder) this._camWonder(dt);
    else if (this.phase === 'space' && !this.helm) this._camCabin(dt);
    else if (this.view === 'cabin' && this.phase !== 'auto') {
      want.set(0, 1.95, 2.15); C.group.localToWorld(want);      // (in the well under the dome, between the two seats)
      look.set(0, 1.2, -8); C.group.localToWorld(look);
      cam.position.copy(want); cam.up.set(0, 1, 0); cam.lookAt(look);
      cam.fov += (72 - cam.fov) * Math.min(1, dt * 3);
    } else {
      // outside: behind and above, swinging round the craft on the autopilot's curve
      const swing = this.G.set.reduce ? 0 : this.phase === 'auto' ? Math.sin(this.ph * 0.35) * 0.9 : 0;      // (Reduce motion: straight behind, no swing)
      const a = k.yaw + swing, back = this.phase === 'auto' ? 34 : 30;
      want.set(k.pos.x + Math.sin(a) * back, k.pos.y + 8, k.pos.z + Math.cos(a) * back);
      look.set(k.pos.x - Math.sin(k.yaw) * 14, k.pos.y + 1.5, k.pos.z - Math.cos(k.yaw) * 14);
      if (!this._camInit || this._snap) { cam.position.copy(want); this._camInit = true; this._snap = false; }
      else cam.position.lerp(want, 1 - Math.exp(-dt * 4));
      cam.up.set(0, 1, 0); cam.lookAt(look);
      cam.fov += (66 - cam.fov) * Math.min(1, dt * 3);
    }
    this.skyAt = cam.position;
    // the Earth's fine layer, in as the camera comes down towards the limit
    { const alt = cam.position.distanceTo(EARTH_C) - EARTH_R, u = this.earth.userData.mat.uniforms; if (u.uDetail) u.uDetail.value = 1 - clamp((alt - MIN_ALT * 0.85) / (MIN_ALT * 1.4), 0, 1); }
  }

  // VIEW on the auto pilot: outside, a slow drift round the craft that looks down past it to the Earth, then round
  // behind it to the Moon beyond, and back (about forty seconds a turn). Reduce motion: held behind it, the Moon ahead.
  _camWonder(dt) {
    const k = this.k, cam = this.cam, p = k.pos, red = !!this.G.set.reduce;
    const md = MOON_C.clone().sub(p).normalize(), ed = EARTH_C.clone().sub(p).normalize(), f = new V3(-Math.sin(k.yaw), 0, -Math.cos(k.yaw)), side = new V3(Math.cos(k.yaw), 0, -Math.sin(k.yaw));
    if (!this._wonInit) this._wonT = 0;      // (each time out: from the Earth first)
    this._wonT += dt;
    const s = red ? 1 : 0.5 - 0.5 * Math.cos(this._wonT * Math.PI * 2 / 40);      // 0: the Earth; 1: the Moon
    // A: over the craft's shoulder on the far side from the Earth, looking down past it to the Earth; B: behind it on the line
    // to the Moon, the Moon beyond it. Held as offsets from the craft (it is doing a hundred metres a second: a camera chasing
    // a point lags thirty metres behind it).
    const oa = side.clone().multiplyScalar(20).addScaledVector(ed, -22).addScaledVector(f, -12), aLook = ed.clone().multiplyScalar(30).addScaledVector(f, 10);
    const ob = md.clone().multiplyScalar(-30).addScaledVector(UP, 9), bLook = md.clone().multiplyScalar(40);
    const la = oa.length(), lb = ob.length();
    const off = oa.divideScalar(la).lerp(ob.divideScalar(lb), s).normalize().multiplyScalar(la + (lb - la) * s);
    if (!this._wonInit || this._snap) { this._wonOff = off.clone(); this._wonInit = true; this._snap = false; } else this._wonOff.lerp(off, 1 - Math.exp(-dt * 3));
    cam.position.copy(p).add(this._wonOff);
    cam.up.set(0, 1, 0); cam.lookAt(p.clone().add(aLook.lerp(bLook, s)));
    cam.fov += ((64 + (46 - 64) * s) - cam.fov) * Math.min(1, dt * 3);
  }

  // ---- aboard: the toy in the cabin, the wheel, the panel ----------------------------------------------------------------
  _driveCabin(dt, inp) {
    const v = this.v;
    if (this.open || this.dlook || this.plook) inp = v.kind === 'car' ? { throttle: 0, steer: 0 } : { pitch: 0, roll: 0, yaw: 0, climb: 0 };
    else if (v.kind === 'car' && inp.coast && !this.G.testInput) { const vf = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw); inp = { ...inp, throttle: vf > 0.4 ? -0.45 : 0 }; }
    v.update(dt, inp);
    if (v.jumped) v.jumped = false;
    // (fallen out somehow: back on its spot)
    if (v.pos.y < -3 || Math.hypot(v.pos.x, v.pos.z) > CRAFT.HINGE + 1) { const s = this.cabinP.spawn; v.place(s.x, s.z, s.yaw, v.kind === 'drone' ? 0.6 : 0); }
    const n = this.dlook || this.plook ? null : this._near();
    if (n !== this.nearIs) { this.nearIs = n; this._label(n); }
  }
  // What the toy has pulled up to: the control panel, or nothing (a picture has its placard and LOOK: _cabFace).
  _near() {
    const v = this.v, p = v.pos, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
    if (Math.hypot(v.vel.x, v.vel.z) > 3 || this._face) return null;
    // the helm: pulled up to the desk at the front, facing it
    const hx = 0 - p.x, hz = -2.9 - p.z, hd = Math.hypot(hx, hz);
    if (hd < 1.55 && (hx * fx + hz * fz) / (hd || 1) > 0.35) return 'panel';
    // the porthole: in the passage near the door, or a little further off and facing it (src/craft.js buildDoor: its glass at
    // the passage's end, -x, a toy's eye high)
    const D = this.craft.door;
    if (D && D.group.visible && this._orbit) { const gx = D.centre.x - p.x, gz = D.centre.z - p.z, gd = Math.hypot(gx, gz), f = (gx * fx + gz * fz) / (gd || 1); if (gd < 1.3 || gd < 2.6 && f > 0.5) return 'port'; }
    return null;
  }
  _label(n) {
    this._portBtn(n === 'port' ? 'LOOK' : null);      // (on glass: the LOOK button, as at a picture)
    const L = this.$('.vlabel'), esc = t => String(t || '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    if (!n) { L.hidden = true; return; }
    if (n === 'panel') L.innerHTML = '<i>The star map</i><small><kbd>E</kbd>manual control</small>';
    if (n === 'port') L.innerHTML = '<i>The porthole</i><small><kbd>E</kbd>look</small>';
    L.hidden = false;
  }
  // E (or the label tapped): the wheel taken (or let go). (A picture: _cabLooks.)
  _use() {
    if (this.helm) return this._wheel(false);
    const n = this.nearIs;
    if (n === 'panel') return this._wheel(true);
    if (n === 'port') return this._portBegin();
  }
  // MANUAL CONTROL: the wheel taken, the craft flown as before (its controls, its two views, out to the planets); AUTO PILOT
  // (or E, Escape, B) hands it back, the toy is driven again, and the craft turns for the Moon from wherever it is (_cruise).
  _wheel(on) {
    if (this.phase !== 'space' || !!on === !!this.helm) return;
    if (on && this.dlook) this._endLook();
    if (on && this.plook) this._portEnd();
    this.helm = !!on; this.view = 'cabin'; this._label(null); this.nearIs = null;
    if (on) { this.v.vel.set(0, 0, 0); this._hint(this.G.input.usedTouch ? null : 'W S forward and back · A D turn · ↑ ↓ climb · C view · T auto pilot'); }
    else this._hint(null);
    this._pilotLine();
    clearTimeout(this._hintT); if (on) this._hintT = setTimeout(() => { if (this.phase === 'space') this._hint(null); }, 12000);
    G_bell(this, on ? 2 : 1);
    this._buttons();
  }
  _buttons() {
    const b = this.$('[data-v="pilot"]'), sp = this.phase === 'space';
    const t = this.helm ? 'AUTO PILOT' : 'MANUAL CONTROL';
    if (b.firstChild.nodeValue !== t) b.firstChild.nodeValue = t;
    b.classList.toggle('gold', this.helm);
    b.hidden = !sp; this.$('[data-v="view"]').hidden = !sp;
  }
  // The steady line under the stage: who is flying.
  _pilotLine() {
    const el = this.$('.vauto'), sp = this.where === 'space' && (this.phase === 'space' || this.phase === 'auto');
    const t = !sp ? '' : this.helm ? 'Manual control' : 'Auto pilot · to the Moon';
    if (el.textContent !== t) el.textContent = t;
    el.classList.toggle('man', !!this.helm);
  }
  // The camera, with the toy in the cabin: behind it and a little over it, in the cabin's own frame, turned with the craft;
  // never in a wall, the helm or the hull (src/craft.js cabinOpen): drawn in along the line from the toy to where it is clear.
  _camCabin(dt) {
    const v = this.v, C = this.craft, cam = this.cam, p = v.pos, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), drone = v.kind === 'drone';
    const want = new V3(p.x - fx * (drone ? 1.25 : 1.4), p.y + (drone ? 0.45 : 0.7), p.z - fz * (drone ? 1.25 : 1.4));
    const pad = 0.14, from = new V3(p.x, Math.max(p.y + 0.3, pad + 0.02), p.z), q = new V3();
    for (let i = 0; i < 8 && !cabinOpen(from.x, from.y, from.z, pad) && from.y > p.y + 0.02; i++) from.y -= 0.05;      // (a drone up under the passage's ceiling: the camera's start under it too, not in it)
    if (!cabinOpen(want.x, want.y, want.z, pad)) {
      let ok = 0; for (let i = 1; i <= 16; i++) { q.lerpVectors(from, want, i / 16); if (cabinOpen(q.x, q.y, q.z, pad)) ok = i / 16; else break; }
      want.lerpVectors(from, want, ok);
    }
    if (!this.tcam) this.tcam = want.clone(); else this.tcam.lerp(want, 1 - Math.exp(-dt * 6));
    if (!cabinOpen(this.tcam.x, this.tcam.y, this.tcam.z, pad * 0.5)) this.tcam.copy(want);      // (the smoothing cut a corner)
    const look = new V3(p.x + fx * 1.3, p.y + 0.3, p.z + fz * 1.3);
    const w = C.cabin.localToWorld(this.tcam.clone()), l = C.cabin.localToWorld(look);
    cam.position.copy(w); cam.up.set(0, 1, 0).applyQuaternion(C.group.quaternion); cam.lookAt(l);
    cam.fov += (70 - cam.fov) * Math.min(1, dt * 3);
  }
  // The star map on the pedestal's top: the Earth, the Moon, the craft between them, heading up; the autopilot's course.
  _chart(dt) {
    this._pilotMouse(dt);
    this._chartT = (this._chartT || 0) - dt; if (this._chartT > 0) return; this._chartT = 0.2;
    const ch = this.craft.chart; if (!ch) return;
    const c = ch.ctx, W = ch.w, k = this.k, cy = Math.cos(k.yaw), sy = Math.sin(k.yaw);
    const mid = EARTH_C.clone().lerp(MOON_C, 0.5), span = Math.hypot(MOON_C.x - EARTH_C.x, MOON_C.z - EARTH_C.z) + 2 * EARTH_R + 1500, sc = W * 0.8 / span;
    // world (x, z) to the chart: about the midpoint, turned so the craft's heading (its -z) is up
    const at = (x, z) => { const dx = x - mid.x, dz = z - mid.z, rx = dx * cy - dz * sy, rz = dx * sy + dz * cy; return [W / 2 + rx * sc, W / 2 + rz * sc]; };
    c.fillStyle = '#000000'; c.fillRect(0, 0, W, W);
    c.strokeStyle = 'rgba(120,255,190,.3)'; c.lineWidth = 2; for (const r of [0.16, 0.3, 0.44]) { c.beginPath(); c.arc(W / 2, W / 2, r * W, 0, 7); c.stroke(); }
    const [ex, ez] = at(EARTH_C.x, EARTH_C.z), [mx, mz] = at(MOON_C.x, MOON_C.z), [px, pz] = at(k.pos.x, k.pos.z);
    c.setLineDash([10, 10]); c.strokeStyle = 'rgba(226,205,148,.45)'; c.beginPath(); c.moveTo(ex, ez); c.lineTo(mx, mz); c.stroke(); c.setLineDash([]);
    if (this.phase === 'auto' && this.path) { c.strokeStyle = 'rgba(120,255,190,.8)'; c.lineWidth = 4; c.beginPath(); const q = new V3(); for (let i = 0; i <= 24; i++) { this._bez(i / 24, q); const [x, z] = at(q.x, q.z); if (i) c.lineTo(x, z); else c.moveTo(x, z); } c.stroke(); }
    c.fillStyle = '#2d6fd8'; c.beginPath(); c.arc(ex, ez, EARTH_R * sc, 0, 7); c.fill();
    c.fillStyle = '#e8c86a'; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = EARTH_R * sc * (0.2 + 0.6 * ((i * 37) % 10) / 10); c.fillRect(ex + Math.cos(a) * r, ez + Math.sin(a) * r, 3, 3); }
    c.fillStyle = '#c9c4b4'; c.beginPath(); c.arc(mx, mz, Math.max(10, MOON_R * sc), 0, 7); c.fill();
    c.font = 'bold 26px monospace'; c.textAlign = 'center'; c.fillStyle = '#e2cd94'; c.fillText('EARTH', ex, ez + EARTH_R * sc + 30); c.fillText('MOON', mx, mz - Math.max(10, MOON_R * sc) - 14);
    c.save(); c.translate(px, pz); c.fillStyle = '#7dffb0'; c.beginPath(); c.moveTo(0, -18); c.lineTo(12, 12); c.lineTo(0, 5); c.lineTo(-12, 12); c.closePath(); c.fill(); c.restore();      // (heading up, always)
    c.fillStyle = 'rgba(0,0,0,.78)'; c.fillRect(W * 0.16, W * 0.85 - 40, W * 0.68, this.helm ? 56 : 92);      // (the readout on its own plate: the Earth sits under it early on)
    c.font = 'bold 40px monospace'; c.fillStyle = this.helm ? '#e2cd94' : '#7dffb0'; c.fillText(this.helm ? 'MANUAL' : 'AUTO PILOT', W / 2, W * 0.85);      // (who is flying)
    if (!this.helm) { c.font = 'bold 28px monospace'; c.fillText('TO THE MOON', W / 2, W * 0.85 + 40); }      // (where to: the autopilot says it, no caption does)
    ch.tex.needsUpdate = true;
  }


  _frameMoon(dt, inp, reset) {
    const G = this.G, C = this.craft, v = this.v, M = this.moonW, ph = this.phase;
    if (ph === 'landing') {
      const T = 9, u = ease(this.ph / T), g = C.group;
      g.position.set(SAUCER.x + 40 * (1 - u) * (1 - u), CRAFT.LEG + 70 * Math.pow(1 - u, 1.6), SAUCER.z + 30 * (1 - u) * (1 - u));
      g.rotation.y = SAUCER.yaw + (1 - u) * 0.9; g.rotation.z = this.G.set.reduce ? 0 : Math.sin(this.ph * 1.7) * 0.03 * (1 - u);
      C.setLegs(ease((this.ph - 5) / 3));
      const alt = g.position.y - CRAFT.LEG;
      if (alt < 14 && this.dust) for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 6, s = 3 + (14 - alt) * 0.6; this.dust.puff(g.position.x + Math.cos(a) * r, moonH(g.position.x, g.position.z) + 0.05, g.position.z + Math.sin(a) * r, Math.cos(a) * s, 0.4 + Math.random() * 1.5, Math.sin(a) * s, 0.25 + Math.random() * 0.3, 2.5); }
      this.thrust = 0.6;
      if (this.ph >= T) { G.sound.bump && G.sound.bump(5); this._setPhase('ramp'); save('landed', this); G.sound.grind && G.sound.grind(3); }
      this._camShot(new V3(SAUCER.x + 42, 8, SAUCER.z + 52), C.group.position.clone().lerp(new V3(SAUCER.x, 0, SAUCER.z), 0.55), dt, 1.5);
    } else if (ph === 'ramp') {
      // Earthrise: down, the dust settling, the camera low on the ground holds on the Earth over the horizon a moment; then
      // round to the ramp coming down.
      const ER = this.G.set.reduce ? 2 : 2.8, DOWN = this._rampDownAt(), fam = this.guests && this.guests.greeting;
      if (this.ph < ER) { if (!this._er) { this._er = 1; this._shot = false; } const at = new V3(SAUCER.x + 6, 1.15, SAUCER.z - 16); this._camShot(at, at.clone().addScaledVector(MOON_EARTH, 100).add(new V3(0, -8, 0)), dt, 0.6); }
      else if (fam && this.ph > DOWN - 1.2) { const at = this._famAt || (this._famAt = new V3()), lk = this._famLook || (this._famLook = new V3()); fam.shot(this.ph - DOWN, at, lk); this._camShot(at, lk, dt, 1.1); if (this.$('.vintro').hidden) { this.$('.vintro').hidden = false; document.body.classList.add('vcine'); } }
      else { if (this._er === 1) { this._er = 2; this._shot = false; } this._camShot(new V3(SAUCER.x + 14, 3.4, SAUCER.z - 12), new V3(SAUCER.x, 2, SAUCER.z - 6), dt, 1.2); }
      C.setRamp(ease((this.ph - ER) / 3.2));
      // (the two going down it, and their children come to meet them: held on while they greet, src/moonfamily.js; SKIP)
      if (this.ph > DOWN + (fam ? fam.hold : 0.2)) { this._famEnd(); this.P.rampOn(true); this._outOnTheMoon(false); }
    } else {
      // driving (or flying) on the Moon
      const cine = ph === 'ending' || ph === 'credits' || ph === 'summary';
      let i = inp;
      document.body.classList.toggle('vcine', cine);
      if (cine) { const vf = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw); i = v.kind === 'drone' ? { pitch: 0, roll: 0, yaw: 0, climb: 0 } : { throttle: Math.abs(vf) > 0.3 ? -Math.sign(vf) * 0.5 : 0, steer: 0 }; }
      else if (v.kind === 'car' && i.coast && !G.testInput) { const vf = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw); i = { ...i, throttle: vf > 0.4 ? -0.45 : 0 }; }
      if (reset && !cine) { const s = this.P.reset || this.P.spawn; v.vel.set(0, 0, 0); if (v.kind === 'drone') v.place(s.x, s.z, Math.PI, 1.5); else v.place(s.x, s.z, Math.PI, 0); }
      if (this.dlook || cine) this._endLookIf(cine);
      if (this.dlook) i = v.kind === 'drone' ? STILL : { throttle: 0, steer: 0 };
      v.update(dt, i);
      this._domeKeep();
      if (v.kind === 'car') {
        if (v.landed && v.landed.air > 0.25) {
          this.lastAir = v.landed; this.stats.maxAir = Math.max(this.stats.maxAir, v.landed.air); this.airShow = this.t + 3.5;
          if (v.landed.air > 3 && !this._bigAir) { this._bigAir = true; }
          if (this.dust && this._onDust(v)) this.dust.burst(v.pos.x, v.pos.y, v.pos.z, Math.min(60, 12 + v.landed.impact * 10), 0.8 + v.landed.impact * 0.35, 0.12);
          if (v.landed.impact > 1.5) G.sound.bump(v.landed.impact * 0.5);
        }
        if (v.jumped) { v.jumped = false; G.sound.boing && G.sound.boing(); }
        const sp = Math.hypot(v.vel.x, v.vel.z);
        if (!v.air && sp > 1.2 && this.dust && this._onDust(v)) {
          const n = Math.min(4, sp * dt * 9 + Math.random()), fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
          for (let j = 0; j < n; j++) { const side = Math.random() < 0.5 ? -1 : 1; this.dust.puff(v.pos.x - fx * 0.16 + fz * side * 0.1, v.pos.y + 0.03, v.pos.z - fz * 0.16 - fx * side * 0.1, -v.vel.x * 0.25 + (Math.random() - 0.5) * 1.2, 0.6 + Math.random() * sp * 0.22, -v.vel.z * 0.25 + (Math.random() - 0.5) * 1.2, 0.05 + Math.random() * 0.06, 2.4); }
        }
        if (this.tyres) this.tyres.update(v);
      } else if (this.dust) {
        const h = v.pos.y - moonH(v.pos.x, v.pos.z);
        if (h < 1.4 && !this._inDome(v.pos) && Math.random() < 0.7) { const a = Math.random() * Math.PI * 2, s = 1.5 * (1.4 - h); this.dust.puff(v.pos.x, moonH(v.pos.x, v.pos.z) + 0.02, v.pos.z, Math.cos(a) * s, 0.3, Math.sin(a) * s, 0.06, 1.5); }
      }
      this._unloadTick(dt); this._baseTick(dt); this._trackTick(dt); this._leadTick();
      if (!this.delivered && this._inDome(v.pos, 1.2) && v.pos.y < 3) this._deliver();
      if (ph === 'deliver' && this.items.every(q => q.state === 'placed') && this.ph > 1) { this._setPhase('ending'); this.endT = 0; }
      if (ph === 'ending') this._ending(dt);
      else if (ph === 'credits') { this._creditsCam(dt); this._rollTick(); if (this.ph > this.creditsT + 1) this._summary(); }
      else if (ph === 'summary') this._creditsCam(dt);
      else if (this.dlook) this._lookCam(dt);
      else this._camMoon(dt);
      if (!cine) this._looksTick(dt);
    }
    if (this.mice && this.where === 'moon') this._miceTick(dt);
    if (this.dust) this.dust.update(dt);
    this.skyAt = ORIGIN;
  }
  // ---- the mice's track: the lap and the best, the board, the crowd, three saucers pacing you round ---------------------------
  _trackTick(dt) {
    const T = this.track, v = this.v, p = v.pos, ph = this.phase;
    if (!T || !this.moonW || !(ph === 'moon' || ph === 'deliver' || ph === 'explore')) return;
    T.update(dt, p.x, p.z, p.y - moonH(p.x, p.z));
    const S0 = trackSamples()[0], toStart = Math.hypot(p.x - S0.x, p.z - S0.z), fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
    if (!this._trackSeen && toStart < 26) { this._trackSeen = true; this._call('THE MOUSE TRACK', 3); this._cheer(); }
    for (const e of T.events.splice(0)) {
      if (e.kind === 'start') { this._call('GO', 1.4); this._chime(0); this._cheer(); }
      else if (e.kind === 'gate') { this._chime(e.n); if (this.mice) this.mice.squeak(2, 0.012); }
      else if (e.kind === 'lap') { this._call(`LAP ${fmt(e.lap)}`, 4); if (e.best) this._cap('Best lap.', 3, 0.6); this._chime(4); this._cheer(); }
    }
    this.moonW.track.show(T.on ? T.t : T.last, T.best, T.on);
    // three of the mice's saucers pace you round while you are on a lap, a little ahead and up, then go back to their errands
    if (T.on && this.fleet && !this.pacers) this.pacers = this.fleet.crew(3);
    if (this.pacers) {
      if (!T.on) { this._paceOff = (this._paceOff || 0) + dt; if (this._paceOff > 3) { for (const s of this.pacers) this.fleet.release(s); this.pacers = null; this._paceOff = 0; } }
      else this._paceOff = 0;
      if (this.pacers) this.pacers.forEach((s, j) => { const q = T.pace(1.4 + j * 0.9), side = (j - 1) * 2.2; s.target.set(q.x - q.tz * side, moonH(q.x, q.z) + 4.5 + j * 0.8, q.z + q.tx * side); });
    }
  }
  _cheer() { if (!this.crowd) return; for (const m of this.crowd) { m.cheer = 2.5; this.mice.hop(m, 1.3); } this.mice.squeak(4, 0.016); }
  // ---- the dome is solid from inside: the toy (and the camera behind it) stays under it. The plan has its ceiling as a slab
  // (src/moon.js); this is the last word, on the sphere itself, for a toy that comes at it fast (the owner: no flying through).
  _domeKeep() {
    const D = DOME, v = this.v, p = v.pos, dx = p.x - D.x, dz = p.z - D.z, dy = p.y - D.WALL, hd = Math.hypot(dx, dz), r = Math.hypot(hd, dy), lim = D.IN - 0.4;
    if (dy > 0 && (this._wasIn || r < D.IN) && r > lim) {
      const nx = dx / r, ny = dy / r, nz = dz / r, car = v.kind === 'car', vy = car ? v.vy : v.vel.y, vn = v.vel.x * nx + vy * ny + v.vel.z * nz;
      p.set(D.x + nx * lim, D.WALL + ny * lim, D.z + nz * lim);
      if (vn > 0) { v.vel.x -= nx * vn; v.vel.z -= nz * vn; if (car) v.vy -= ny * vn; else v.vel.y -= ny * vn; }
      if (v.group) v.group.position.copy(p);
    }
    const h2 = Math.hypot(p.x - D.x, p.z - D.z), y2 = p.y - D.WALL;
    this._wasIn = y2 <= 0 ? h2 < D.IN : Math.hypot(h2, y2) < D.IN + 0.01;
  }
  // with the toy in the craft's passage, the camera under its ceiling (src/cabinlayout.js passRoof: the owner, 2026-12-09, "I
  // don't like how there is no ceiling here"; on the Moon the camera keeps out of walls, and knows no ceilings)
  _underLid(q) {
    const C = this.craft, v = this.v; if (!C || !C.cabin || Math.abs(v.pos.x - SAUCER.x) + Math.abs(v.pos.z - SAUCER.z) > 14) return;
    const t = this._ul || (this._ul = new V3()); C.cabin.updateWorldMatrix(true, false);
    C.cabin.worldToLocal(t.copy(v.pos)); if (!inPassage(t.x, t.y + 0.05, t.z)) return;
    C.cabin.worldToLocal(t.copy(q)); const top = lidUnder(t.x, t.z, 0.12); if (t.y <= top) return;
    t.y = top; C.cabin.localToWorld(q.copy(t));
  }
  _inShell(q, m) {
    const D = DOME, dx = q.x - D.x, dy = q.y - D.WALL, dz = q.z - D.z, r = Math.hypot(dx, dy, dz), lim = D.IN - m;
    if (dy > 0 && r > lim) { const k = lim / r; q.set(D.x + dx * k, D.WALL + dy * k, D.z + dz * k); }
    const hd = Math.hypot(q.x - D.x, q.z - D.z); if (q.y > D.WALL - 0.5 && hd > lim) { const k = lim / hd; q.x = D.x + (q.x - D.x) * k; q.z = D.z + (q.z - D.z) * k; }
  }

  // ---- looks in the Moon museum (the owner, 2026-12-05: "I should be able to look at the paintings in the Moon museum, and
  // see the animation"). The museum's look, the same: E (a pad's X, LOOK on glass) at a picture, the label card, the look's
  // camera (main.js studyPose), INFO and BACK; and a living work's show (src/paintlife.js lifeElsewhere), on the wall here.
  _domeArts() {
    if (this._arts && this._arts.n === this.items.length) return this._arts;
    const D = DOME, list = [];
    for (const q of this.items) {
      if (q.kind !== 'art' || q.state !== 'placed' || !q.disp) continue;
      const s = this.moonW.layout.slots[q.i], c = q.obj.localToWorld(new V3(0, 0, 0.035)), nx = Math.sin(s.rot), nz = Math.cos(s.rot);
      list.push({ x: c.x, y: c.y, z: c.z, w: q.disp.w, h: q.disp.h, frame: q.disp.f, rot: s.rot, nx, nz, work: q.a.work, room: 'moon:dome', fy: this._floorY(), roam: true, arts: [], mesh: null, q });
    }
    for (const a of list) a.arts = [a, ...list.filter(b => b !== a).sort((b, c) => ((b.x - a.x) ** 2 + (b.z - a.z) ** 2) - ((c.x - a.x) ** 2 + (c.z - a.z) ** 2))].slice(0, 8);
    list.n = list.length === this.items.filter(q => q.kind === 'art').length ? this.items.length : -1;      // (until every one is up: asked again)
    void D;
    return (this._arts = list);
  }
  _floorY() { if (this._fy == null) this._fy = groundAt(this.P, DOME.x + 9, DOME.z, 2, 0.3); return this._fy; }
  // the picture the toy is at, stopped and facing it: its placard, and LOOK
  _faceArt() {
    const v = this.v; if (!this.delivered || !this._inDome(v.pos) || Math.hypot(v.vel.x, v.vel.z) > 2.5 || v.air) return null;
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); let best = null, bs = 0;
    for (const a of this._domeArts()) {
      const dx = v.pos.x - a.x, dz = v.pos.z - a.z, out = dx * a.nx + dz * a.nz, along = Math.abs(dx * a.nz - dz * a.nx);
      if (out < 0.3 || out > 4.2 || along > a.w / 2 + 0.7 || v.pos.y > a.y + a.h / 2 + 0.5) continue;
      const f = -(fx * a.nx + fz * a.nz); if (f < 0.55) continue;
      const sc = f / (0.5 + out); if (sc > bs) { bs = sc; best = a; }
    }
    return best;
  }
  _facing(a) {
    if (a === this._face) return; this._face = a;
    const pl = document.getElementById('placard'), bl = document.getElementById('bLook'); if (!pl || !bl) return;
    pl.hidden = !a; bl.hidden = !a; document.body.classList.toggle('vdomelook', !!a);
    if (a) { pl.querySelector('.t').textContent = a.work.t; pl.querySelector('.a').textContent = [a.work.a, a.work.d].filter(Boolean).join(', '); bl.classList.remove('locked'); bl.lastElementChild.textContent = 'LOOK'; }
  }
  _looksTick(dt) {
    const G = this.G, I = G.input;
    if (!this.dlook) {
      const a = this.phase === 'explore' || this.phase === 'deliver' && this.items.every(q => q.state === 'placed') ? this._faceArt() : null;
      this._facing(a);
      if (a && I.took('look')) this._beginLook(a);
    } else {
      const s = this.dlook; s.t += dt;
      if (I.took('info')) this._lookLabel(!s.label); else if (s.label && s.t > s.hideAt) this._lookLabel(false);
      const st = I.sticks, lk = I.took('look'), bk = I.took('back');
      if (lk || bk || Math.abs(st.ly) + Math.abs(st.rx) + Math.abs(st.lx) + Math.abs(st.ry) > 0.6 && s.t > 0.8) this._endLook();
    }
    // the shows: the one looked at, and any still going back into its picture
    for (const L of this._lives ? this._lives.values() : []) { if (!L) continue; const on = !!this.dlook && this.dlook.life === L; if (L.state !== 'off' || on) L.step(dt, on); L.tended(dt); }
  }
  _beginLook(a) {
    const G = this.G, cam = this.cam, brief = G.input.usedTouch || innerHeight <= 520;
    this._facing(null);
    this.dlook = { art: a, q: a.q, t: 0, from: cam.position.clone(), look: (this._look || cam.position).clone(), fov: cam.fov, label: true, wide: innerWidth > 720 ? 0.72 : 1, brief, hideAt: brief ? 6 : Infinity, life: this._lifeFor(a) };
    this._studyUI(a);
    if (this.mice) this.mice.group.visible = true;
  }
  // the look's card, keys and buttons (the Moon's and the cabin's), the toy put out of the picture, the bell
  _studyUI(a) {
    const G = this.G;
    this._sharpen(a.q.a);
    try { G.fillLabel(a.q.a); } catch (e) { console.error('look label', e); }
    { const vl = document.getElementById('label').querySelector('.v'); if (vl) vl.textContent = ''; }      // (how often looked at: the museum's count, not kept here)
    const el = document.getElementById('label'); el.hidden = false;
    for (const id of ['bWay', 'bScan', 'bPoke', 'touchKey']) { const b = document.getElementById(id); if (b) b.hidden = true; }
    const bk = document.getElementById('backKey'); if (bk) { const kb = bk.firstElementChild; kb.dataset.key = 'E'; kb.dataset.pad = 'X'; kb.textContent = G.input.pad ? 'X' : 'E'; }
    this._lookLabel(true);
    document.getElementById('hud').classList.add('studying'); document.body.classList.add('vdomestudy');
    const v = this.v; v.vel.set(0, 0, 0); if (v.kind === 'car') v.vy = Math.min(0, v.vy || 0);
    v.group.visible = false; if (v.shadow) v.shadow.visible = false;
    G.sound.bell && G.sound.bell(293.66, 0, 0.05, 3.5);
  }
  // A picture looked at closely: the museum's sharpest image of it (1686 px) in place of the 843 it was hung with, once
  // (the Moon's look and the cabin's share it). Not on a phone short of memory.
  _sharpen(a, px = 1686) {
    if (!a || !a.tex || a.url || (a.vPx || 0) >= px || a.vBusy || (LOWMEM && px > 843)) return Promise.resolve(); a.vBusy = true;
    const img = new Image(); img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer';
    img.src = imageUrl(a.work, px);
    return img.decode().then(() => { a.vBusy = false; if ((a.vPx || 0) >= px) return; a.vPx = px; a.full = px >= 1686; a.hi = true; a.tex.dispose(); a.tex.image = img; a.tex.needsUpdate = true; }, () => { a.vBusy = false; });      // (decoded off the frame; a new size, so a new texture. Failed: asked again later.)
  }
  // Every picture carried, sharp (the owner, 2026-12-05: "I'm still seeing blurry things"): the museum streams a picture's
  // real image only near it, so most came aboard as their small stand-in. Aboard and on the Moon each is fetched in turn,
  // one at a time (843 px; 1686 on a computer once on the Moon, where they hang large).
  _sharpenAll() {
    if (this._sharpQ) return;
    const px = LOWMEM ? 843 : this.where === 'moon' ? 1686 : 843;
    const list = this.items.filter(q => q.kind === 'art' && q.a && q.a.tex && (q.a.vPx || 0) < px).map(q => q.a);
    if (!list.length) return;
    this._sharpQ = true;
    const next = () => {
      const a = list.shift();
      if (!a || !this.items) {      // (done: any that failed, asked again in a while, three times at most)
        this._sharpQ = false;
        if (this.items && this.items.some(q => q.kind === 'art' && q.a && q.a.tex && !q.a.url && (q.a.vPx || 0) < px) && (this._sharpTries = (this._sharpTries || 0) + 1) <= 3) setTimeout(() => this._sharpenAll(), 15000);
        return;
      }
      this._sharpen(a, px).then(next, next);
    };
    next();
  }
  _lookLabel(on) { const s = this.dlook; if (!s) return; s.label = on; if (on && s.brief) s.hideAt = s.t + 7; document.getElementById('label').classList.toggle('away', !on); document.getElementById('bInfo').setAttribute('aria-pressed', on); }
  _endLookIf(cine) { if (cine) this._endLook(); }
  _endLook() {
    const s = this.dlook; if (!s) return;
    this.dlook = null;
    const el = document.getElementById('label'); el.hidden = true; el.classList.remove('away');
    document.getElementById('hud').classList.remove('studying'); document.body.classList.remove('vdomestudy');
    const v = this.v; v.group.visible = true; if (v.shadow) v.shadow.visible = true;
    if (s.cab) { this.tcam = s.posNow ? s.posNow.clone() : null; return; }      // (the chase camera eases back from where the look was)
    this._moonCam = true; this._look = s.lookNow ? s.lookNow.clone() : this._look;
    this._trimLives();
  }
  // ---- looks in the cabin (the owner, 2026-12-05: "you should be able to view all the art on the ship"): the Moon's look,
  // at any picture hung aboard, worked out in the cabin's own frame (the craft is moving) and placed in the world each frame
  _cabArts() {
    const list = this._cabL || (this._cabL = []); list.length = 0;
    for (const q of this.items) {
      const o = q.obj; if (q.kind !== 'art' || q.state !== 'aboard' || o.parent !== this.craft.cabin || !o.userData.size) continue;
      const a = q.cab || (q.cab = { q, work: q.a.work, room: 'craft', arts: [] }), rot = o.rotation.y, nx = Math.sin(rot), nz = Math.cos(rot);
      a.rot = rot; a.nx = nx; a.nz = nz; a.x = o.position.x + nx * 0.035; a.y = o.position.y; a.z = o.position.z + nz * 0.035; a.w = o.userData.size.w; a.h = o.userData.size.h;
      list.push(a);
    }
    return list;
  }
  // the picture the toy has pulled up to, slowed and facing it: its placard, and LOOK
  _cabFace() {
    const v = this.v; if (Math.hypot(v.vel.x, v.vel.z) > 2.5 || v.air) return null;
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); let best = null, bs = 0;
    for (const a of this._cabArts()) {
      const dx = v.pos.x - a.x, dz = v.pos.z - a.z, out = dx * a.nx + dz * a.nz, along = Math.abs(dx * a.nz - dz * a.nx);
      if (out < 0.2 || out > 1.9 || along > a.w / 2 + 0.5) continue;
      const f = -(fx * a.nx + fz * a.nz); if (f < 0.5) continue;
      const sc = f / (0.5 + out); if (sc > bs) { bs = sc; best = a; }
    }
    return best;
  }
  // each frame in space, before the keys are read for anything else: LOOK at a picture takes it; in a look, INFO, LOOK, BACK
  _cabLooks(dt) {
    this._stepLives(dt);
    const I = this.G.input, s = this.dlook, aboard = this.where === 'space' && this.phase === 'space' && !this.helm;
    if (!s) {
      const a = aboard && !this.open && !this.plook ? this._cabFace() : null;
      this._facing(a);
      if (a && I.took('look')) this._beginCabLook(a);
      return;
    }
    if (!s.cab) return;
    if (!aboard) return this._endLook();
    if (this.open) return;
    s.t += dt;
    if (I.took('info')) this._lookLabel(!s.label); else if (s.label && s.t > s.hideAt) this._lookLabel(false);
    const st = I.sticks, lk = I.took('look'), bk = I.took('back');
    if (lk || bk || Math.abs(st.ly) + Math.abs(st.rx) + Math.abs(st.lx) + Math.abs(st.ry) > 0.6 && s.t > 0.8) this._endLook();
  }
  _beginCabLook(a) {
    const cam = this.cam, v = this.v, p = v.pos, brief = this.G.input.usedTouch || innerHeight <= 520;
    this._facing(null); this._label(null); this.nearIs = null;
    const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw);
    this.dlook = { cab: true, art: a, q: a.q, t: 0, from: (this.tcam || new V3(p.x, p.y + 0.7, p.z)).clone(), look: new V3(p.x + fx * 1.3, p.y + 0.3, p.z + fz * 1.3), fov: cam.fov, label: true, wide: innerWidth > 720 ? 0.72 : 1, brief, hideAt: brief ? 6 : Infinity, life: this._lifeFor(a, true) };      // (its show plays here too: the owner, 2026-12-05, "Life paintings should probably still play in this UFO")
    this._studyUI(a);
  }
  // the look's camera, in the cabin: a metre out from the picture, square to it, never in the hull or the helm (drawn in
  // towards the picture until clear); the lens narrowed until the picture and a little of its frame fill the screen (these
  // are half a metre across: the museum's look, which stands back, would leave them small), and on a wide screen the picture
  // to the right of the card. Eased in from the chase camera, then carried with the craft. (No drift: it holds still.)
  _cabLookCam(dt) {
    const s = this.dlook, a = s.art, cam = this.cam, C = this.craft, want = this._lw || (this._lw = new V3()), at = this._la || (this._la = new V3());
    s.wide += ((s.label && innerWidth > 720 ? 0.72 : 1) - s.wide) * Math.min(1, dt * 2.5);
    const tx = Math.cos(a.rot), tz = -Math.sin(a.rot), c = new V3(a.x + a.nx * 0.35, a.y, a.z + a.nz * 0.35), q = new V3();
    // (drawn in towards the picture until clear of the hull and the helm)
    const clear = p => { if (cabinOpen(p.x, p.y, p.z, 0.1)) return; c.y = p.y; const to = q.copy(p); let ok = 0; for (let i = 1; i <= 24; i++) { if (cabinOpen(c.x + (to.x - c.x) * i / 24, p.y, c.z + (to.z - c.z) * i / 24, 0.1)) ok = i / 24; else break; } p.lerpVectors(c, to, ok); };
    let fov;
    // a picture with a show (the owner, 2026-12-09: "when on the ship and you view art, you view it too close so you can't see
    // any animation"): stood back, the whole of it and the floor its show plays on in view (src/lookframe.js)
    const fl = s.life && s.life.made === true && a.floorFrame;
    if (fl) fov = frameLife(a, fl, cam.aspect, s.wide, s.t, want, at, clear);
    else {
      want.set(a.x + a.nx * 1.1, a.y, a.z + a.nz * 1.1);
      clear(want);
      const d = Math.max(0.3, (want.x - a.x) * a.nx + (want.z - a.z) * a.nz), hh = (a.h / 2 + 0.07) * 1.06, hw = (a.w / 2 + 0.07) * 1.06;
      const tv = Math.max(hh / d, hw / (d * cam.aspect * s.wide)), side = (1 - s.wide) * d * tv * cam.aspect;
      fov = Math.min(46, 2 * Math.atan(tv) * 180 / Math.PI);
      want.x -= tx * side; want.z -= tz * side;
      at.set(want.x - a.nx * d, a.y, want.z - a.nz * d);
    }
    const k = Math.min(1, s.t / 1.7), e = k * k * (3 - 2 * k);
    const pos = s.posNow || (s.posNow = new V3()), look = s.lookNow || (s.lookNow = new V3());
    pos.lerpVectors(s.from, want, e); look.lerpVectors(s.look, at, e);
    const w = this._cw || (this._cw = new V3()), l = this._cl || (this._cl = new V3());
    cam.position.copy(C.cabin.localToWorld(w.copy(pos))); cam.up.set(0, 1, 0).applyQuaternion(C.group.quaternion); cam.lookAt(C.cabin.localToWorld(l.copy(look)));
    cam.fov = s.fov + (fov - s.fov) * e;
  }
  // the look's camera: where main.js's look would stand for this picture, eased in from where the camera was
  _lookCam(dt) {
    const s = this.dlook, a = s.art, cam = this.cam, want = this._lw || (this._lw = new V3()), at = this._la || (this._la = new V3());
    s.wide += ((s.label && innerWidth > 720 ? 0.72 : 1) - s.wide) * Math.min(1, dt * 2.5);
    const fc = this.G.studyPose ? this.G.studyPose(a, s, cam.aspect, null, want, at) : null;
    if (!this.G.studyPose) { want.set(a.x + a.nx * 2.4, a.y, a.z + a.nz * 2.4); at.set(a.x, a.y, a.z); }
    this._inShell(want, 0.3);
    const k = Math.min(1, s.t / 1.7), e = k * k * (3 - 2 * k);
    cam.position.lerpVectors(s.from, want, e);
    const look = s.lookNow || (s.lookNow = new V3()); look.lerpVectors(s.look, at, e);
    cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = s.fov + (((fc && fc.fov) || 46) - s.fov) * e;
  }
  // A picture's show, here: one Life of its own per work (lifeElsewhere), built the first time it is looked at; on a
  // phone at most three kept built (the rest let go as they finish).
  _lifeFor(a, cab = false) {
    const id = a.work.id, key = (cab ? 'cab:' : '') + id, M = this._lives || (this._lives = new Map());
    if (M.has(key)) { const L = M.get(key); if (L && L.made === false) L.prepare(); return L; }
    let L = null;
    try { const k = cab ? this._cabKit() : this._lookKit(); L = k ? lifeElsewhere(id, a, k) : null; if (L) L.prepare(); } catch (e) { console.error((cab ? 'cabin' : 'dome') + ' life ' + id, e); L = null; }
    M.set(key, L);
    return L;
  }
  // the shows' ticks, wherever they are: the one looked at plays, any still going back into its picture finishes
  _stepLives(dt) { for (const L of this._lives ? this._lives.values() : []) { if (!L) continue; const on = !!this.dlook && this.dlook.life === L; if (L.state !== 'off' || on) L.step(dt, on); L.tended(dt); } }
  // the kit for a show aboard: as the dome's (_lookKit), but built into the cabin's own group and frame (the craft is moving:
  // a show left in the world would be left behind), the cabin's well its room
  _cabKit() {
    if (this._k3 !== undefined) return this._k3;
    const R = CABIN.PIT;
    return (this._k3 = this._kitFor({ id: 'craft', virtual: true, x0: -R, x1: R, z0: -R, z1: R, y: 0, h: 2.2, ceil: 2.2, arts: [] }, this.craft.cabin));
  }
  _trimLives() {
    if (!this._lives) return;
    const keep = LOWMEM ? 3 : 8, made = [...this._lives.values()].filter(L => L && L.made === true).sort((p, q) => (q.usedAt || 0) - (p.usedAt || 0));
    for (const L of made.slice(keep)) L.release();
  }
  // the kit a show is given here: the museum's own (src/features.js), with this scene, this camera, this look, and a stand-in
  // for the gallery it hangs in at home (a room marked virtual, no doors, no benches, no other works)
  _lookKit() {
    if (this._k2 !== undefined) return this._k2;
    if (!(this.G.features && this.G.features.kit)) return (this._k2 = null);
    const D = DOME, fy = this._floorY();
    return (this._k2 = this._kitFor({ id: 'moon:dome', virtual: true, x0: D.x - D.IN, x1: D.x + D.IN, z0: D.z - D.IN, z1: D.z + D.IN, y: fy, h: D.WALL, ceil: D.WALL, arts: [] }, this.near));
  }
  _kitFor(room, group) {
    const G = this.G, V = this, base = G.features && G.features.kit;
    if (!base) return null;
    const plan = { byId: { [room.id]: room }, doorsOf: () => [], obstacles: [], benches: [], rooms: [room], slabs: [], surfaces: [] };
    const museum = Object.create(G.museum, { floors: { value: [], writable: true }, arts: { value: [] }, cards: { value: null }, rooms: { value: {} } });
    const G2 = Object.create(G, {
      camera: { get: () => V.cam }, scene: { get: () => V.near }, study: { get: () => V.dlook }, state: { get: () => (V.dlook ? 'study' : 'voyage') },
      mirror: { value: null }, museum: { value: museum }, plan: { value: plan }, roomId: { value: null }, secret: { value: null }, boards: { value: null },
      warm: { value: o => (G.renderer.compileAsync ? G.renderer.compileAsync(o, V.cam, V.near) : Promise.resolve()) },
    });
    const none = () => false;
    return Object.create(base, {
      G: { value: G2 }, plan: { value: plan }, museum: { value: museum }, group: { value: group },
      looking: { get: () => (V.dlook ? V.dlook.art : null) }, room: { get: () => null }, inRoom: { value: none },
      say: { value: () => {} }, once: { value: none }, callout: { value: () => {} }, find: { value: none },
    });
  }
  // A mouse leads the way to the museum (the owner, 2026-12-05: the mice guide the player, not words): once the art is in the
  // dome (a cart parked there) or a while has gone by, one of the followers runs to the dome's porch and waits there, turned
  // to the toy, waving now and then; the toy near, it goes in through the door, and stops just inside. Done when you are in.
  _leadTick() {
    if (!this.mice || this.where !== 'moon') return;
    const want = !this.delivered && this.phase === 'moon' && (!!(this.carts && this.carts.some(c => c.state === 'parked')) || this.ph > 20);
    let m = this._leader;
    if (!want) { if (m) { m.lead = null; this._leader = null; } return; }
    if (!m || m.hidden) { m = this._leader = this.mice.of('follow').find(q => !q.hidden && !q.cast); if (!m) return; }
    const D = DOME, v = this.v, out = { x: D.x + 0.7, z: D.z + D.OUT + D.PORCH + 1.4 }, inn = { x: D.x + 0.5, z: D.z + D.IN - 2.6 };
    if (!this._led && Math.hypot(v.pos.x - out.x, v.pos.z - out.z) < 5) this._led = true;
    m.lead = this._led ? inn : out;
  }
  // Is the toy down on the Moon's own ground, where it kicks up dust: not in the craft, on its ramp or in the dome (the owner,
  // 2026-12-05: "When you're on the ship on the Moon, it still kicks up moon dust")
  _onDust(v) { const p = v.pos; return !this._inDome(p) && (!v.on || v.on.skin === 'regolith') && p.y < moonH(p.x, p.z) + 0.5; }
  _inDome(p, margin = 0) { return Math.hypot(p.x - DOME.x, p.z - DOME.z) < DOME.IN - margin; }

  // ---- the mice and their saucers ------------------------------------------------------------------------------------
  _miceAndSaucers() {
    const G = this.G, low = LOWMEM, P = this.P, synth = G.features && G.features.kit ? G.features.kit.synth : null;
    const ground = (x, z, y) => groundAt(P, x, z, y, 0.3);
    this.mice = new MoonMice({ max: low ? 36 : 60, ground, synth, reduce: () => !!G.set.reduce, inDome: (x, z) => Math.hypot(x - DOME.x, z - DOME.z) < DOME.OUT + 0.5 });
    for (let i = 0; i < (low ? 8 : 10); i++) this.mice.add('follow');
    for (let i = 0; i < (low ? 8 : 16); i++) this.mice.add('gallery');
    for (const st of this.moonW.base.stations) { const m = this.mice.add('work'); if (m) this.mice.work(m, st); }
    // the crowd at the track's start, on the stands either side of the arch (src/moontrack.js)
    this.track = new Track(); this.crowd = [];
    for (const st of this.moonW.track.stands) for (let k = 0; k < (low ? 2 : 4); k++) { const m = this.mice.add('work'); if (!m) break; const o = (k - 1.5) * 0.75, a = Math.atan2(st.face.x - st.x, st.face.z - st.z); this.mice.work(m, [{ x: st.x + Math.cos(a) * o, z: st.z - Math.sin(a) * o, wait: 1e6, face: st.face, up: 0.35 }]); this.crowd.push(m); }
    this.near.add(this.mice.group);
    this.magic = new GreenMagic({ lowmem: low, max: 10 }); this.near.add(this.magic.group);
    const bays = PIECES.bays.map(b => ({ x: b.x, z: b.z, y: CAVE.y + 0.06 }));
    this.fleet = new Fleet({ n: low ? 14 : 36, synth, reduce: () => !!G.set.reduce, places: { mouth: MOUTH, pad: { ...PAD, y: 0.1 }, dome: { x: DOME.x, y: DOME.WALL + DOME.OUT, z: DOME.z }, lawn: { x: DOME.x + 13, z: DOME.z + 16, ground: (x, z) => groundAt(P, x, z, 5, 0.3) }, craft: { x: SAUCER.x, y: 9, z: SAUCER.z }, park: { x: 96, y: 4, z: 2 }, shaft: SHAFT, bays } });
    this.near.add(this.fleet.group);
    this.baseSeen = new Set(); try { for (const id of JSON.parse(localStorage.getItem(BASE_SAVE) || '[]')) this.baseSeen.add(id); } catch { /* none */ }
  }
  // a point d metres back along the way the toy came
  _trailAt(d) {
    const v = this.v, tr = this.trail, p = v.pos;
    let acc = 0; for (let i = 1; i < tr.length; i++) { const s = tr[i].distanceTo(tr[i - 1]); if (acc + s >= d) return tr[i - 1].clone().lerp(tr[i], (d - acc) / s); acc += s; }
    const end = tr.length ? tr[tr.length - 1] : p; return new V3(end.x - Math.sin(v.yaw) * (d - acc), end.y, end.z - Math.cos(v.yaw) * (d - acc));
  }
  _miceTick(dt) {
    const v = this.v, tr = this.trail, p = v.pos, sp = Math.hypot(v.vel.x, v.vel.z);
    if (!tr.length || tr[0].distanceTo(p) > 0.3) { tr.unshift(p.clone()); if (tr.length > 260) tr.pop(); }
    this.still = sp < 0.3 && this.phase !== 'landing' && this.phase !== 'ramp' ? (this.still || 0) + dt : 0;
    const toy = this._toyCtx || (this._toyCtx = { at: d => this._trailAt(d) });
    Object.assign(toy, { x: p.x, y: this.phase === 'landing' || this.phase === 'ramp' ? CRAFT.LEG : p.y, z: p.z, yaw: v.yaw, speed: sp, kind: v.kind, still: this.still });
    this.mice.update(dt, toy, this.cam);
    this.fleet.update(dt, { toy: this.phase === 'landing' ? null : toy, escort: this.phase === 'landing' ? this.craft.group.position : null, cam: this.cam });
    // into the dome once it is open: every mouse in it turns to you
    const inD = this._inDome(p) && p.y < 4;
    if (inD && !this._wasIn && this.opened && this.phase === 'explore') this.mice.welcome(toy);
    this._wasIn = inD;
  }
  // The base: what is drawn where the camera is, and each place the first time you come to it.
  _baseTick(dt) {
    const B = this.moonW.base, c = this.cam.position, v = this.v;
    const under = c.y < -1.4 && (inCave(c.x, c.z) || inTunnel(c.x, c.z)), nearHole = Math.hypot(c.x - (TUN.x1 + TUN.open) / 2, c.z - 7) < 34 || Math.hypot(c.x - SHAFT.x, c.z - SHAFT.z) < 26;
    B.cave.visible = under || nearHole || v.pos.y < -1.5;
    const deep = under && c.x < TUN.open - 3;      // (well under the cheese: the plain's heavy pieces are not drawn)
    if (deep !== this._deep) { this._deep = deep; for (const m of this.moonW.heavy) m.visible = !deep; this.moonW.dome.visible = !deep; }
    B.update(dt, this.t, !!this.G.set.reduce);
    if (this.moonW.update) this.moonW.update(dt, this.t, !!this.G.set.reduce, this.cam, this.G.renderer.domElement.height);      // (the searchlights over the museum, src/moon.js)
    if (this.phase === 'ending' || this.phase === 'credits' || this.phase === 'summary') return;
    const Z = zoneAt(v.pos.x, v.pos.z, v.pos.y);
    if (Z && Z.id !== this._zone) {
      this._zone = Z.id; this._stage('The Moon · ' + Z.name);
      if (!this.baseSeen.has(Z.id)) { this.baseSeen.add(Z.id); try { localStorage.setItem(BASE_SAVE, JSON.stringify([...this.baseSeen])); } catch { /* fine */ } this._arrive(Z.id); }
    } else if (!Z && this._zone) { this._zone = null; this._stage(this.opened ? 'The Moon · Lunar Base' : 'Lunar Base'); }
  }
  _arrive(id) {
    const caught = this.caught > 0, L = {
      mouth: [null, 'A way down, under the cheese. The mice made it.'],
      hangar: ['THE MOUSE HANGAR', 'Mouse-sized saucers, home in their bays.'],
      control: ['THE CONTROL ROOM', 'Every errand on the board. THE VISITOR: OUR FRIEND, it says.'],
      monument: ['FOR YOU', 'Every toy you drove tonight, carved in cheese.'],
      hall: ['THE SCULPTURE HALL', 'Their own art: the lions, copies of famous pictures, a mouse with a saucer.'],
      garden: ['THE MOON GARDEN', caught ? 'Moonfish, in a pond of light. You caught one on Monroe Harbor.' : 'Glowing plants, and moonfish in a pond of light.'],
      pad: ['THE LANDING PAD', 'Errands in, errands out, all day long.'],
    }[id];
    if (!L) return;
    // (the place's name, and no line under it saying what is there: the owner, 2026-12-09, of "Every errand on the board...":
    // "These type of 'alerts' need to be purged". What is there is seen.)
    if (L[0]) this._call(L[0], 3);
    const m = this.music;
    if (m.ctx && m.out) { const t = m.ctx.currentTime + 0.05, n = id === 'monument' ? 5 : 3; for (let i = 0; i < n; i++) motifVoice(m.ctx, m.out, MOTIF[i].midi + (id === 'monument' ? 0 : 12), t + i * (id === 'monument' ? 0.32 : 0.16), id === 'monument' && i === 4 ? 1.4 : 0.4, 0.045); if (id === 'monument') for (let i = 0; i < 5; i++) motifVoice(m.ctx, m.out, MOTIF[i].midi - 12, t + i * 0.32, 0.5, 0.025); m.played++; }      // (a little fanfare of the call at the monument)
    if (id === 'monument' || id === 'mouth') { for (const q of this.mice.of('follow')) { q.cheer = 2.5; this.mice.hop(q, 1.2); } this.mice.squeak(4, 0.018); }
  }
  /** How many of the base's places have been found, and of how many. */
  get basePlaces() { return { n: this.baseSeen ? this.baseSeen.size : 0, of: 7 }; }

  // ---- unloading: the mice's saucers lift the cargo out of the carrier on green beams and set it on hover carts, which
  // glide into the dome. Anything still on its way when you get to the dome goes straight up on the walls (_deliver).
  _unload(resumed) {
    const C = this.carts = [];
    const arts = this.items.filter(q => q.kind === 'art'), nArt = Math.max(1, Math.ceil(arts.length / 5));
    for (let i = 0; i < nArt + 1; i++) {
      const g = makeCart(), at = new V3(SAUCER.x + 4.2 + (i % 2) * 1.9, 0, SAUCER.z - 9 - Math.floor(i / 2) * 2.4);
      at.y = groundAt(this.P, at.x, at.z, 1, 0.3) + 0.38; g.position.copy(at); g.rotation.y = Math.PI; this.near.add(g);
      const rider = this.mice.add('ride'); if (rider) { rider.ride = g; rider.hidden = false; }
      C.push({ g, at, n: 0, want: 0, state: 'wait', path: null, i });
    }
    // what goes on which cart: five pictures to a cart; the books, and the lost property, on the last
    arts.forEach((q, j) => { q.cart = C[Math.min(nArt - 1, Math.floor(j / 5))]; q.cartK = j % 5; q.cart.want++; });
    const books = this.items.filter(q => q.kind === 'book'), things = this.items.filter(q => q.kind === 'item'), last = C[C.length - 1];
    this.jobs = arts.slice();
    for (const [list, name] of [[books, 'books'], [things, 'things']]) if (list.length) { const b = new THREE.Group(); b.name = name; this.near.add(b); const at = new V3(); list[0].obj.getWorldPosition(at); b.position.copy(at); for (const q of list) { b.attach(q.obj); q.bundle = b; q.cart = last; } last.want++; this.jobs.push({ bundle: b, list, cart: last, cartK: name === 'books' ? 0 : 1, kind: 'bundle' }); }
    if (resumed || this.delivered) { for (const j of this.jobs) this._toCart(j, true, false); this.jobs = []; for (const c of C) this._cartGo(c); return; }
    this.crew = this.fleet.crew(3).map(s => ({ s, job: null, ph: null, t: 0 }));
  }
  _jobObj(j) { return j.bundle || j.obj; }
  // where on its cart a load rides: pictures stood in a rack along it, the books and the box of lost things at the front
  _cartSpot(j) {
    if (j.kind === 'bundle') return { pos: new V3(j.cartK ? 0.35 : -0.35, 0.12, 0.1), rot: 0 };
    return { pos: new V3(0, 0.12 + ((j.obj.userData && j.obj.userData.h) || 0.6) / 2, -0.36 + j.cartK * 0.18), rot: 0 };
  }
  _toCart(j, now, go = true) {
    const obj = this._jobObj(j), c = j.cart, sp = this._cartSpot(j);
    c.g.attach(obj); if (now) { obj.position.copy(sp.pos); obj.rotation.set(0, sp.rot, 0); }
    if (j.kind === 'bundle') for (const q of j.list) q.state = 'cart'; else j.state = 'cart';
    if (!j.counted) { j.counted = true; c.n++; }
    if (c.n >= c.want && c.state === 'wait' && go) this._cartGo(c);      // (full: off it glides, into the dome)
  }
  _cartGo(c) {
    const D = DOME, k = c.i - (this.carts.length - 1) / 2, porch = D.z + D.OUT + D.PORCH + 2.5;
    c.state = 'go'; c.path = [new V3(c.g.position.x, 0, c.g.position.z - 3), new V3(D.x + k * 1.0 + 3, 0, porch + 2), new V3(D.x + k * 0.9, 0, porch), new V3(D.x + k * 0.9, 0, D.z + D.IN - 3.2), new V3(D.x + k * 1.5, 0, D.z + D.IN - 5.5 - Math.abs(k) * 0.4)];
  }
  // Out of the dome, the work done: in a row beside the porch, outside (now: straight there)
  _cartPark(c, now) {
    const D = DOME, k = c.i - (this.carts.length - 1) / 2, porch = D.z + D.OUT + D.PORCH + 2.5, end = new V3(D.x + 7.5 + c.i * 1.7, 0, porch + 1.5);
    if (now) { c.g.position.set(end.x, groundAt(this.P, end.x, end.z, 3, 0.3) + 0.38, end.z); c.g.rotation.y = 0; c.state = 'away'; c.path = []; return; }
    c.state = 'out'; c.path = [new V3(D.x + k * 0.9, 0, D.z + D.IN - 3.2), new V3(D.x + k * 0.9, 0, porch), end];
  }
  // into the dome: each thing on its way from wherever it was to its place on the wall, the shelves, the cabinet, by the
  // mice's green magic. A picture waits on its cart until its mouse is there with its paws up (a little while at most).
  _flyTick(dt) {
    const m0 = q => !!(q.caster && this.mice);
    const calm = !!this.G.set.reduce, MG = this.magic, H = this.moonW && this.moonW.hang, paw = this._pawV || (this._pawV = new V3()), e = this._edgeV || (this._edgeV = new V3());
    if (MG) MG.begin();
    for (const q of this.items) {
      if (q.state === 'placed') {
        // settled: the glow round it fades; then it is drawn as any picture is again
        if (q.glowT > 0) { q.glowT = Math.max(0, q.glowT - dt / (calm ? 3.5 : 2.4)); if (H) H.glow(q.i, q.glowT * q.glowT); if (q.glowT === 0 && q.kind === 'art') this._clean(q.obj, false); }
        continue;
      }
      if (q.state !== 'fly') continue;
      const f = q.fly; f.t += dt; if (f.t < 0) continue;
      if (!f.stand) {
        f.stand = this._standFor(q, f.to); q.caster = this.mice ? this._caster(q, f.stand) : null;
        // (still outside, on a cart or in the saucer: in through the door first, past the porch, low; then the magic)
        const D = DOME, p0 = f.from;
        if (Math.hypot(p0.x - D.x, p0.z - D.z) > D.IN - 1) { const to = new V3(D.x + ((q.i % 5) - 2) * 0.45, 1.3 + (q.i % 3) * 0.25, D.z + D.IN - 2.2), c = new V3(D.x + ((q.i % 5) - 2) * 0.3, 1.6, D.z + D.OUT + D.PORCH + 3); f.pre = { from: p0.clone(), c, to, t: 0, T: 0.8 + (p0.distanceTo(c) + c.distanceTo(to)) / (calm ? 9 : 14) }; f.from = to.clone(); }
      }
      if (f.pre && f.pre.t < f.pre.T) {
        const P = f.pre; P.t += dt; const u = ease(Math.min(1, P.t / P.T)), a = 1 - u;
        q.obj.position.set(0, 0, 0).addScaledVector(P.from, a * a).addScaledVector(P.c, 2 * a * u).addScaledVector(P.to, u * u);
        if (!calm && q.kind === 'art') q.obj.rotateY(dt * 0.6 * (1 - u));
        f.t = 0; f.fromQ.copy(q.obj.quaternion);
        if (m0(q)) this.mice.cast(q.caster, q.kind === 'art' ? { x: f.to.pos.x, y: f.to.pos.y, z: f.to.pos.z } : q.obj.position, f.stand);
        continue;
      }
      const m = q.caster;
      if (m) this.mice.cast(m, q.kind === 'art' ? { x: f.to.pos.x, y: f.to.pos.y, z: f.to.pos.z } : q.obj.position, f.stand);
      // (it waits for its mouse: up to a couple of seconds)
      if (m && !m.casting && f.wait < 3) { f.wait += dt; f.t = 0; f.fromQ.copy(q.obj.quaternion); continue; }
      const u = ease(f.t / f.T), lift = q.kind === 'art' ? 1.1 : 0.5;
      // the way: up off the cart, out in front of its place, and in to it; a turn on the way round to face the room
      const p0 = f.from, p3 = f.to.pos, n = new V3(0, 0, 1).applyQuaternion(f.to.rot), a = 1 - u;
      const p1 = p0.clone().add(new V3(0, lift, 0)), p2 = p3.clone().addScaledVector(n, q.kind === 'art' ? 1.4 : 0.5).add(new V3(0, q.kind === 'art' ? 0.35 : 0.15, 0));
      const pos = new V3().addScaledVector(p0, a * a * a).addScaledVector(p1, 3 * a * a * u).addScaledVector(p2, 3 * a * u * u).addScaledVector(p3, u * u * u);
      q.obj.position.copy(pos);
      q.obj.quaternion.copy(f.fromQ).slerp(f.to.rot, ease(u * 1.15)); if (!calm && q.kind === 'art') q.obj.rotateZ(Math.sin(u * Math.PI) * 0.08 * Math.sin(f.t * 2.2));
      if (f.to.scale && f.to.scale !== 1) { const s0 = q.s0 || (q.s0 = q.obj.scale.x); q.obj.scale.setScalar(s0 * (1 + (f.to.scale - 1) * u)); }
      // the magic: from the mouse's paws to the edge of the frame (or to the book, the thing), sparkles round the frame
      if (m && MG) { this.mice.paw(m, paw); const end = q.kind === 'art' ? this._edge(q, paw, e) : e.copy(q.obj.position); MG.stream(paw, end, Math.min(1, f.t * 3) * (1 - ease((u - 0.85) / 0.15) * 0.6), q.i + (q.kind === 'book' ? 50 : q.kind === 'item' ? 90 : 0), calm);
        if (q.kind === 'art' && !calm && Math.random() < dt * 14) { const r = this._rim(q, e); MG.sparkle(r.x, r.y, r.z, 1, 0.02); } }
      if (u >= 1) {
        q.state = 'placed'; if (m) this.mice.cast(m, null); q.caster = null;
        if (f.note >= 0) this._chime(f.note); else if (q.kind === 'item') this.G.sound.tick(0.05, 2600); else this.G.sound.tick && this.G.sound.tick(0.03, 3200);
        if (q.kind === 'art') { this._hung(q); q.glowT = 1; if (H) H.glow(q.i, 1); if (MG && !calm) for (let j = 0; j < 22; j++) { const r = this._rim(q, e); MG.sparkle(r.x, r.y, r.z, 1, 0.02); } }
      }
    }
    if (this.opened) this._tendTick(dt);
    if (MG) MG.end(dt, this.cam, this.G.renderer.domElement.height, calm);
  }
  // After the opening, now and then a mouse sees a frame a hair out of true and puts it straight: up on its haunches below
  // it, a small green flicker at the frame's edge, the frame eased level (Reduce motion: gentler, and no flicker).
  _tendTick(dt) {
    const T = this._tend, calm = !!this.G.set.reduce, v = this.v;
    if (!T) {
      this._tendIn = (this._tendIn ?? 6) - dt;
      if (this._tendIn > 0 || this.phase !== 'explore' || !this._inDome(v.pos)) return;
      this._tendIn = 12 + Math.random() * 14;
      const arts = this.items.filter(q => q.kind === 'art' && q.state === 'placed' && !(q.glowT > 0) && (!this.dlook || this.dlook.q !== q));
      // one the toy can see: in front of it, not too far
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), seen = arts.filter(q => { const dx = q.obj.position.x - v.pos.x, dz = q.obj.position.z - v.pos.z, d = Math.hypot(dx, dz); return d < 14 && d > 3 && (dx * fx + dz * fz) / d > 0.4; });
      const q = seen[Math.floor(Math.random() * seen.length)]; if (!q) return;
      const stand = this._standFor(q, { pos: q.obj.position }), m = this.mice.nearest('gallery', stand.x, stand.z) || this.mice.nearest('follow', stand.x, stand.z);
      if (!m || Math.hypot(m.x - stand.x, m.z - stand.z) > 9) return;
      this._tend = { q, m, stand, t: 0, tilt: (Math.random() < 0.5 ? -1 : 1) * (calm ? 0.012 : 0.03), base: q.obj.quaternion.clone() };
      return;
    }
    const { q, m, stand } = T; T.t += dt;
    this.mice.cast(m, { x: q.obj.position.x, y: q.obj.position.y, z: q.obj.position.z }, stand);
    if (!m.casting && T.t < 6) { q.obj.quaternion.copy(T.base).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), T.tilt * Math.min(1, T.t))); return; }      // (a hair out of true, as it comes)
    if (!T.go) { T.go = T.t; this._clean(q.obj, true); }
    const u = ease((T.t - T.go) / (calm ? 2.6 : 1.6));
    q.obj.quaternion.copy(T.base).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), T.tilt * (1 - u) + (calm ? 0 : Math.sin(u * Math.PI * 3) * 0.004 * (1 - u))));
    const paw = this._pawV, e = this._edgeV;
    if (this.magic) { this.mice.paw(m, paw); this.magic.stream(paw, this._edge(q, paw, e), (calm ? 0.35 : 0.7) * Math.sin(Math.min(1, u * 1.2) * Math.PI), 7, calm); if (!calm && Math.random() < dt * 10) { const r = this._rim(q, e); this.magic.sparkle(r.x, r.y, r.z, 1, 0.02); } }
    if (u >= 1) { q.obj.quaternion.copy(T.base); this.mice.cast(m, null); this._clean(q.obj, false); this._tend = null; }
  }
  _unloadTick(dt) {
    this._flyTick(dt);
    if (!this.carts) return;
    const calm = !!this.G.set.reduce, F = this.fleet, top = new V3(SAUCER.x, CRAFT.LEG + 5.4, SAUCER.z);
    // the carts: waiting, or gliding in a line into the dome, a mouse riding each
    for (const c of this.carts) {
      const g = c.g, hov = 0.36 + 0.04 * Math.sin(this.t * 2.2 + c.i);
      if (c.state === 'parked' && this.delivered && this.items.every(q => q.state === 'placed' || q.kind !== 'art')) this._cartPark(c, false);
      // In single file: one waits while the cart ahead of it (the higher number: those start nearer the dome, and nothing waits
      // on a lower one, so no two wait on each other) is within 2 m. Side by side, 0.9 m apart, they drove through each other.
      const queued = (c.state === 'go' || c.state === 'out') && this.carts.some(o => o.i > c.i && o.state === c.state && Math.hypot(o.g.position.x - g.position.x, o.g.position.z - g.position.z) < 2);
      if ((c.state === 'go' || c.state === 'out') && c.path.length && !queued) {
        const p = c.path[0], dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz), st = Math.min(d, (calm ? 1.4 : 2.4) * dt);
        // nose first: its lamps are at its +x (src/moonfleet.js makeCart); it went broadside, all 1.5 m of it across the way
        if (d < 0.15) c.path.shift(); else { g.position.x += dx / d * st; g.position.z += dz / d * st; const a = Math.atan2(dx, dz) - Math.PI / 2; g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 3); }
        if (!c.path.length) c.state = c.state === 'out' ? 'away' : 'parked';
      }
      g.position.y = groundAt(this.P, g.position.x, g.position.z, g.position.y + 0.5, 0.3) + hov;
    }
    if (!this.crew) return;
    // the three saucers: over the carrier, the load up its beam, across to its cart, down onto it
    this.crew.forEach((w, j) => {
      const s = w.s;
      if (this.delivered && w.job) { this._clean(this._jobObj(w.job), false); w.job = null; }      // (you got to the dome first: what it held has gone up on the walls)
      if (!w.job) { if (this.delivered || !this.jobs.length) { if (!w.done) { w.done = true; F.beam(j, s.p, s.p, 0, dt); F.release(s); } return; } w.job = this.jobs.shift(); w.ph = 'reach'; w.t = 0; }
      const J = w.job, obj = this._jobObj(J), over = top.clone().add(new V3((j - 1) * 2.2, 3.4, (j - 1) * 0.8)), port = s.p.clone().add(new V3(0, -0.14, 0));
      w.t += dt;
      if (w.ph === 'reach') { s.target.copy(over); if (s.p.distanceTo(over) < 0.6 || w.t > 6) { w.ph = 'lift'; w.t = 0; this.near.attach(obj); w.from = obj.position.clone(); this._clean(obj, true); this._squeakSoon(); } }
      else if (w.ph === 'lift') { const u = ease(w.t / (calm ? 2.6 : 1.5)); obj.position.copy(w.from).lerp(port.clone().add(new V3(0, -1.2, 0)), u); obj.rotation.y += dt * 0.3; if (u >= 1) { w.ph = 'carry'; w.t = 0; } }
      else if (w.ph === 'carry') { const sp = this._cartSpot(J), cp = J.cart.g.localToWorld(sp.pos.clone()); s.target.copy(cp).add(new V3(0, 3.0, 0)); obj.position.lerp(port.clone().add(new V3(0, -1.2, 0)), 1 - Math.exp(-dt * 6)); obj.quaternion.slerp(J.cart.g.quaternion, 1 - Math.exp(-dt * 2)); if (s.p.distanceTo(s.target) < 0.5 || w.t > 7) { w.ph = 'lower'; w.t = 0; w.from = obj.position.clone(); } }
      else if (w.ph === 'lower') { const sp = this._cartSpot(J), cp = J.cart.g.localToWorld(sp.pos.clone()), u = ease(w.t / (calm ? 2.2 : 1.2)); obj.position.copy(w.from).lerp(cp, u); obj.quaternion.slerp(J.cart.g.quaternion, Math.min(1, u * 2)); if (u >= 1) { this._clean(obj, false); this._toCart(J, true); w.job = null; this.G.sound.tick && this.G.sound.tick(0.04, 1800); } }
      F.beam(j, port, w.job && w.ph !== 'reach' ? obj.position : port, w.job && w.ph !== 'reach' ? 1 : 0, dt);
    });
  }
  // A picture in a beam is drawn after the beam, so no green is laid over the painting (the beam is round it, not on it).
  _clean(obj, on) { obj.traverse(o => { if (!o.isMesh) return; o.renderOrder = on ? 9 : 0; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || m.isShaderMaterial || m.blending === THREE.AdditiveBlending) continue; m.userData = m.userData || {}; if (on && !m.transparent) { m.transparent = true; m.userData._wasOpaque = true; m.needsUpdate = true; } else if (!on && m.userData._wasOpaque) { m.transparent = false; m.userData._wasOpaque = false; m.needsUpdate = true; } } }); }
  _squeakSoon() { if (this.mice && Math.random() < 0.35) this.mice.squeak(2, 0.01); }
  _chime(i) {
    const m = this.music; this.lit = i % 5;
    if (m.ctx && m.out) { motifVoice(m.ctx, m.out, MOTIF[i % 5].midi + 12, m.ctx.currentTime + 0.02, 0.6, 0.045); m.played++; }
    clearTimeout(this._litT); this._litT = setTimeout(() => { this.lit = null; }, 500);
  }

  // The opening, as a little film: the lights, the line of visitors, the sign, the walls full.
  _ending(dt) {
    const M = this.moonW, t = this.ph, D = DOME;
    M.setLights(ease(t / 4));
    if (t > 1.2 && !this._filed) { this._filed = true; const door = { x: D.x, z: D.z + D.OUT + D.PORCH + 1 }; this.mice.fileIn(M.layout.slots, [{ x: MOUTH.x + 3, z: MOUTH.z + 4 }, { x: -14, z: door.z + 1.5 }, door, { x: D.x, z: D.z + D.IN - 2 }], D); }
    const gal = this.mice.of('gallery'), first = gal.reduce((m, q) => Math.min(m, Math.hypot(q.x - D.x, q.z - (D.z + D.OUT + D.PORCH))), 99);
    if (!this.flipAt && t > 5 && (first < 3 || t > 14)) { this.flipAt = t; this._open(); }
    if (this.flipAt) M.setSign(ease((t - this.flipAt) / 1.8));
    const porch = new V3(D.x, D.DOOR_H + 1.3, D.z + D.OUT + D.PORCH);
    if (t < 5) this._camShot(new V3(D.x + 4, 2.1, D.z + 7), new V3(D.x - 6 + t, 1.8, D.z - 10), dt, 2);
    else if (!this.flipAt || t < this.flipAt + 4) { const lead = gal[0] || { x: D.x, z: D.z + 19 }; this._camShot(new V3(D.x - 2, 1.6, D.z + 31), new V3(lead.x * 0.6 + D.x * 0.4, 1.2, lead.z * 0.6 + (D.z + 19) * 0.4), dt, 1.2); }
    else if (t < this.flipAt + 9) this._camShot(new V3(D.x + 3.5, 3.6, porch.z + 7), porch, dt, 2);
    else this._camShot(new V3(D.x - 5, 3, D.z + 6), new V3(D.x + 6, 1.6, D.z - 9), dt, 1.5);
    if (this.flipAt && t > this.flipAt + 14) this._credits();
  }
  _creditsCam(dt) {
    // (round the porch side, the gaze turning through the Earth over the horizon as it goes: it looks along az -a, MOON_EARTH is az 27)
    const D = DOME, a = -0.15 - this.ph * 0.012, r = 46 + Math.min(30, this.ph * 0.6), h = 9 + Math.min(16, this.ph * 0.3);      // (a lower crane than it was, its gaze lifting: the Earth kept in the top of the frame)
    this._camShot(new V3(D.x + Math.sin(a) * r, h, D.z + Math.cos(a) * r), new V3(D.x, 6 + Math.min(8, this.ph * 0.25), D.z), dt, 0.8);
  }
  _camShot(at, look, dt, rate = 2) {
    const cam = this.cam;
    if (!this._shot) { cam.position.copy(at); this._shotLook = look.clone(); this._shot = true; }
    cam.position.lerp(at, 1 - Math.exp(-dt * rate)); this._shotLook.lerp(look, 1 - Math.exp(-dt * rate * 1.5));
    cam.up.set(0, 1, 0); cam.lookAt(this._shotLook); cam.fov += (62 - cam.fov) * Math.min(1, dt * 2);
  }
  // behind the toy, a little further back than at home (the jumps are bigger), kept out of walls and off the ground
  _camMoon(dt) {
    const v = this.v, cam = this.cam, drone = v.kind === 'drone';
    this._shot = false;
    this.camYaw = (this.camYaw ?? v.yaw) + angDiff(v.yaw, this.camYaw ?? v.yaw) * Math.min(1, dt * (drone ? 6 : 4));
    const fx = Math.sin(this.camYaw), fz = Math.cos(this.camYaw), dist = drone ? 1.6 : 1.75 + (v.air ? 0.6 : 0), up = drone ? 0.42 : 0.55 + (v.air ? 0.25 : 0);
    const want = new V3(v.pos.x - fx * dist, v.pos.y + up, v.pos.z - fz * dist);
    const from = new V3(v.pos.x, v.pos.y + 0.22, v.pos.z), step = new V3(), hit = new V3();
    const D = from.distanceTo(want), n = Math.max(1, Math.ceil(D / 0.1)); let good = 0;
    for (let i = 1; i <= n; i++) { step.lerpVectors(from, want, i / n); hit.copy(step); if (confine(this.P, hit, 0.14, true, null, false) && hit.distanceToSquared(step) > 0.0009) break; good = i; }
    if (good < n) { want.lerpVectors(from, want, good / n); want.y += (1 - good / n) * 0.5; }
    const gy = groundAt(this.P, want.x, want.z, Math.max(want.y, v.pos.y) + 0.3, 0); if (want.y < gy + 0.12) want.y = gy + 0.12;
    const look = new V3(v.pos.x + Math.sin(v.yaw) * 2.2, v.pos.y + (drone ? 0 : 0.4), v.pos.z + Math.cos(v.yaw) * 2.2);
    if (!this._moonCam) { cam.position.copy(want); this._look = look.clone(); this._moonCam = true; }
    cam.position.lerp(want, 1 - Math.exp(-dt * 9)); this._look.lerp(look, 1 - Math.exp(-dt * 14));
    if (this._wasIn) this._inShell(cam.position, 0.3);
    this._underLid(cam.position);
    cam.up.set(0, 1, 0); cam.lookAt(this._look);
    const fov = 70 + Math.min(14, Math.abs(v.speed || 0) * 1.1); cam.fov += (fov - cam.fov) * Math.min(1, dt * 5);
  }

  _lcd(inp) {
    const G = this.G, a = document.getElementById('lcdA'), b = document.getElementById('lcdB');
    if (!a || this.G.t % 0.1 > 0.05) return;
    let A, B;
    if (this.where === 'space') { A = `SAUCER ${Math.round(this.k.vel.length() * 3.6).toLocaleString()} KM/H`; B = this.phase === 'space' ? `MOON ${Math.max(0, (this.k.pos.distanceTo(MOON_C) - MOON_R) / 1000).toFixed(1)} KM` : 'AUTOPILOT'; }
    else { const v = this.v; A = `${v.kind === 'drone' ? 'DRONE' : 'CAR'} ${Math.round(Math.hypot(v.vel.x, v.vel.z) * 3.6)} KM/H · 1/6 G`; B = this.track && this.track.on ? `LAP ${Math.floor(this.track.t / 60)}:${(this.track.t % 60).toFixed(1).padStart(4, '0')}` : this.lastAir && this.t < this.airShow ? `AIR ${this.lastAir.air.toFixed(2)} S  ${this.lastAir.dist.toFixed(1)} M` : v.kind === 'drone' ? `ALT ${(v.pos.y - moonH(v.pos.x, v.pos.z)).toFixed(1)} M` : 'LUNAR BASE'; }
    if (a.textContent !== A) a.textContent = A; if (b.textContent !== B) b.textContent = B;
    // the sticks drawn as they are held
    const st = G.input.sticks, kk = G.input.usedTouch ? 38 : 30, kl = document.querySelector('#stickL i'), kr = document.querySelector('#stickR i');
    if (kl) kl.style.transform = `translate(${st.lx * kk}px,${-st.ly * kk}px)`; if (kr) kr.style.transform = `translate(${st.rx * kk}px,${-st.ry * kk}px)`;
    void inp;
  }

  _render() {
    const R = this.G.renderer, cam = this.cam, sc = this.skyCam, w = innerWidth, h = innerHeight;
    const te = this.G.testEye; if (te) { cam.position.fromArray(te.at); cam.up.set(0, 1, 0); cam.lookAt(te.look[0], te.look[1], te.look[2]); if (te.fov) cam.fov = te.fov; }      // (a test aid, as main.js's: look from here, at there)
    cam.aspect = w / h; cam.near = this.where === 'space' && (this.view === 'outside' || (this.phase === 'intro' && this.ph < 9)) ? 0.5 : 0.05; cam.far = this.where === 'space' ? 9000 : 6000; cam.updateProjectionMatrix();
    sc.aspect = cam.aspect; sc.fov = cam.fov; sc.position.copy(this.skyAt || ORIGIN); sc.quaternion.copy(cam.quaternion); sc.updateProjectionMatrix();
    this.stars.position.copy(sc.position);
    R.autoClear = false; R.setRenderTarget(null); R.clear();
    const s = this.plook;
    if (s && this._orbit && (s.ph === 'out' || s.ph === 'outback')) { this._orbit.draw(R, this._oq, this._ofov, cam.aspect, null); return; }      // (through the port: only the view)
    R.render(this.sky, sc);
    if (this.where === 'space') this._portView(!!s);
    R.clearDepth(); R.render(this.near, cam);
  }
  // ---- the porthole (the owner, 2026-12-05: "the ship's door should let you see earth"; 2026-12-08: "I should be able to look
  // at the port, with 'E' to see the world, and it should be breathtaking. music should reflect that.").
  // What the port in the door at the passage's end shows is src/porthole.js's view: the Earth from orbit, its night side, the
  // Sun about to come up over its limb. It is drawn as if at infinity, so a window onto it is only a turn of the direction
  // looked in: the turn that makes looking straight out through the port see the view's own framing. The port's glass is
  // a hole in the cabin (it writes depth, not colour, and is drawn first), and the view is drawn into the port's square of the
  // screen before the cabin, only while the port is on the screen.
  // E at the port (or LOOK on glass) is a look: the camera eases past the toy to the glass and through it (the port fills the
  // screen just as the cabin stops being drawn), the view opens out to its own lens and drifts with the craft, the Sun comes
  // round over some eighteen seconds (Reduce motion: thirty, no flare), and the saucer's hum rises into the music
  // (src/cosmicmusic.js wonder). E, B, Escape, a push on the stick or BACK eases back to the toy; C, T or the Moon's pull end
  // it at once.
  _portBuild() {
    if (this._orbit || !this.craft || !this.craft.door) return;
    this._rise = 0; this._portHum = 0.55; this._oq = new THREE.Quaternion(); this._ofov = PORT.FOV_AT;
    try {
      this._orbit = new OrbitView(this); this._orbit.warm(this.G);
      this._invite = makeInvite(this.craft.door); if (this.G.warm) try { this.G.warm(this._invite.sprite); } catch { /* fine */ }
    } catch (e) { console.error('voyage: the porthole', e); this._orbit = null; }
  }
  _portBtn(text) {
    if (this._pBtn === text) return;
    const bl = document.getElementById('bLook'); if (!bl) return;
    if (text) { this._pBtn = text; bl.hidden = false; bl.classList.remove('locked'); bl.lastElementChild.textContent = text; document.body.classList.add('vdomelook'); }
    else { this._pBtn = null; if (!this._face) { bl.hidden = true; document.body.classList.remove('vdomelook'); } }
  }
  // each frame in space: the view's own time; the glint round the ring; in a look, its keys
  _portTick(dt) {
    const O = this._orbit; if (!O) return;
    const s = this.plook, G = this.G, red = !!G.set.reduce, I = G.input;
    // the Sun comes round while you look; slowly back behind the limb when you do not
    if (s && s.ph !== 'back' && s.ph !== 'outback') this._rise = Math.min(1, this._rise + dt / (red ? PORT.RISE_RED : PORT.RISE));
    else this._rise = Math.max(0, this._rise - dt / 9);
    O.step(dt, { rise: this._rise, speed: this.k.vel.length(), reduce: red, look: s ? 1 : 0 });
    if (this._invite) { const v = this.v, D = this.craft.door; this._invite.tick(dt, !s && this.phase === 'space' && !this.helm && D.group.visible && Math.hypot(v.pos.x - D.centre.x, v.pos.z - D.centre.z) < 5.2, red); }
    if (!s) return;
    s.t += dt;
    if (this.where !== 'space' || this.phase !== 'space' || this.helm) return this._portEnd();      // (the Moon's pull, or the wheel taken: back at once)
    if (this.open || s.ph === 'back' || s.ph === 'outback') return;
    if (I.took('camera')) { this._portEnd(); this.view = 'outside'; return; }      // (C: out to see the craft, as ever)
    const st = I.sticks;
    if (I.took('look') || I.took('back') || I.took('pause') || s.t > 1.5 && Math.abs(st.ly) + Math.abs(st.lx) + Math.abs(st.rx) + Math.abs(st.ry) > 0.6) this._portLeave();
  }
  _portBegin() {
    if (this.plook || this.phase !== 'space' || this.helm || this.open || !this._orbit) return;
    const v = this.v, p = v.pos, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), cam = this.cam, red = !!this.G.set.reduce;
    this._label(null); this.nearIs = null; this._facing(null);
    const from = (this.tcam || new V3(p.x, p.y + 0.7, p.z)).clone(), look = new V3(p.x + fx * 1.3, p.y + 0.3, p.z + fz * 1.3);
    this.plook = { t: 0, k: 0, ph: 'in', from, look, fov: cam.fov, pos: from.clone(), at: look.clone(), f: cam.fov };
    v.vel.set(0, 0, 0); if (v.kind === 'car') v.vy = Math.min(0, v.vy || 0);
    v.group.visible = false;      // (the camera goes past it, to the glass)
    this._portBtn('BACK');
    this._portHum = this.thrust || 0.55;
    // the music swells to the moment the Sun clears the limb
    this.music.wonder(true, { riseAt: Math.max(4, (RISE_AT - this._rise) * (red ? PORT.RISE_RED : PORT.RISE)), reduce: red });
    if (!this._portSaid && this.G.words) { this._portSaid = true; /* (no 'The whole world.': the view says it. The owner, 2026-12-09, alerts purged) */ }      // (once a voyage, as the view opens: docs/ON-SCREEN-WORDS.md W792)
  }
  _portLeave() {
    const s = this.plook; if (!s || s.ph === 'back' || s.ph === 'outback') return;
    this.music.wonder(false); this._portBtn(null);
    s.k = 0;
    if (s.ph === 'out') { s.ph = 'outback'; s.q0 = this._oq.clone(); s.f0 = this._ofov; }
    else { s.ph = 'back'; s.b0 = { pos: s.pos.clone(), at: s.at.clone(), f: s.f }; }
  }
  _portEnd() {
    const s = this.plook; if (!s) return;
    this.plook = null;
    this.music.wonder(false); this._portBtn(null);
    this.v.group.visible = true;
    this.tcam = s.from.clone();      // (the chase camera from where it was: the toy has not moved)
  }
  // the look's camera: in the cabin's frame from behind the toy, past it, to the glass (A2: where the port just fills the
  // screen); through, the view's camera; and back the same way
  _portCam(dt) {
    const s = this.plook, cam = this.cam, C = this.craft, D = C.door, O = this._orbit, red = !!this.G.set.reduce;
    const g = D.centre, asp = innerWidth / innerHeight, fT = PORT.FOV_AT;
    const dT = D.r / (Math.tan(fT * Math.PI / 360) * Math.sqrt(1 + asp * asp) * 1.04);
    const A1 = this._pa1 || (this._pa1 = new V3()), A2 = this._pa2 || (this._pa2 = new V3()), out = this._pa3 || (this._pa3 = new V3());
    A1.set(g.x + 0.9, g.y + 0.06, g.z); A2.set(g.x + dT, g.y, g.z); out.set(g.x - 1, g.y, g.z);
    if (s.ph === 'in') {
      const u = ease(s.t / PORT.IN), a = 1 - u;
      s.pos.set(0, 0, 0).addScaledVector(s.from, a * a).addScaledVector(A1, 2 * a * u).addScaledVector(A2, u * u);
      s.at.lerpVectors(s.look, out, ease(s.t / PORT.IN * 1.6));
      s.f = s.fov + (fT - s.fov) * u;
      // (through: this frame is drawn as the view alone (_render), with _oq and _ofov, so they are set here, as the glass
      // showed it. They were left to the next frame, and the one frame drawn between used whatever they last were: on the
      // first look of a voyage nothing at all, the Earth straight ahead, square in the middle. The owner, 2026-12-09: "for
      // about 1 frame at the beginning the earth flashes in the wrong spot".)
      if (s.t >= PORT.IN) { s.ph = 'out'; s.k = 0; this._oq.copy(O.portFrame); this._ofov = fT; }
    } else if (s.ph === 'back') {
      s.k += dt; const u = ease(s.k / PORT.BACK);
      s.pos.lerpVectors(s.b0.pos, s.from, u); s.at.lerpVectors(s.b0.at, s.look, u); s.f = s.b0.f + (s.fov - s.b0.f) * u;
      if (u > 0.55) this.v.group.visible = true;      // (the camera is back past it)
      if (s.k >= PORT.BACK) { this._portEnd(); return this._camCabin(dt); }
    } else if (s.ph === 'outback') {
      s.k += dt; const u = ease(s.k / 0.9);
      this._oq.slerpQuaternions(s.q0, O.portFrame, u); this._ofov = s.f0 + (fT - s.f0) * u;
      if (s.k >= 0.9) { s.ph = 'back'; s.k = 0; s.b0 = { pos: A2.clone(), at: out.clone(), f: fT }; s.pos.copy(A2); s.at.copy(out); s.f = fT; }
    } else {      // through: the view turning down from the limb to the whole Earth, opening out to its own lens, moving with the craft
      s.k += dt; const e = ease(s.k / PORT.OPEN), q = this._oq2 || (this._oq2 = new THREE.Quaternion());
      this._ofov = fT + (fovFor(asp) - fT) * e;
      this._oq.slerpQuaternions(O.portFrame, q.copy(O.frame).multiply(O.sway(this.k, this.t, red)), e);
    }
    const w = this._cw || (this._cw = new V3()), l = this._cl || (this._cl = new V3());
    cam.position.copy(C.cabin.localToWorld(w.copy(s.pos))); cam.up.set(0, 1, 0).applyQuaternion(C.group.quaternion); cam.lookAt(C.cabin.localToWorld(l.copy(s.at)));
    cam.fov = s.f;
  }
  // The view, where the port's glass is on the screen (`full`: all of the screen, in a look, the glass a hole onto it)
  _portView(full) {
    const D = this.craft && this.craft.door, O = this._orbit, R = this.G.renderer, cam = this.cam;
    if (!D) return;
    const glass = D.glass;
    if (!glass.userData.hole) { glass.material.dispose(); glass.material = new THREE.MeshBasicMaterial({ color: 0x000000 }); glass.renderOrder = -1; glass.userData.hole = true; }      // (black where the view is not drawn; a hole where it is)
    const S = this._pv || (this._pv = { c: new V3(), q: new THREE.Quaternion(), t: new THREE.Quaternion(), v: new V3(), size: new THREE.Vector2(), rect: { x: 0, y: 0, w: 0, h: 0 } });
    let ok = !!(O && O.ready && D.group.visible), rect = null;
    if (ok && !full) {
      glass.updateWorldMatrix(true, false); glass.getWorldPosition(S.c);
      if (S.c.distanceTo(cam.position) > 14) ok = false;
      else {
        glass.getWorldQuaternion(S.q); R.getSize(S.size);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, front = 0;
        for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          S.v.set(a * D.r * 1.05, b * D.r * 1.05, 0).applyQuaternion(S.q).add(S.c).project(cam);
          if (S.v.z < 1) front++;
          x0 = Math.min(x0, S.v.x); x1 = Math.max(x1, S.v.x); y0 = Math.min(y0, S.v.y); y1 = Math.max(y1, S.v.y);
        }
        const W = S.size.x, H = S.size.y, px = q => Math.max(0, Math.min(1, q * 0.5 + 0.5));
        if (front < 4 || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) ok = false;      // (a corner behind the lens, or off the screen)
        else { rect = S.rect; rect.x = Math.floor(px(x0) * W) - 2; rect.y = Math.floor(px(y0) * H) - 2; rect.w = Math.ceil(px(x1) * W) - rect.x + 4; rect.h = Math.ceil(px(y1) * H) - rect.y + 4; if (rect.w < 2 || rect.h < 2) ok = false; }
      }
    }
    glass.material.colorWrite = !ok;
    if (!ok) return;
    // the turn: from a camera looking straight out through the port (the cabin's, turned to -x) to the view's framing
    this.craft.cabin.getWorldQuaternion(S.t).multiply(QY90).invert().premultiply(O.portFrame).multiply(cam.quaternion);
    O.draw(R, S.t, cam.fov, cam.aspect, rect);
  }
}
const ORIGIN = new V3(), UP = new V3(0, 1, 0);
const QY90 = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2);      // (a camera turned to look along -x: out through the door's port)
const PORT_HUM_D = (73.416 - 58) / 46;      // (the thrust at which the saucer's hum, src/audio.js, sounds D: the porthole's music starts on it)
const STILL = { pitch: 0, roll: 0, yaw: 0, climb: 0 };
const ITEM_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, emissive: 0x202020, emissiveIntensity: 0.4 });
function G_bell(v, n) { const m = v.music; if (!m.ctx || !m.out) return; const t = m.ctx.currentTime; for (let i = 0; i < n; i++) m.bell(MOTIF[i % 5].midi + 12, t + i * 0.18, 0.03, 1.6, 0.3); }
function mergeGeos(list) { return mergeGeometries(list.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); return q; })); }
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A book: a cloth binding in one of a few colours, its title in gilt down the spine.
const CLOTH = ['#6b1f24', '#1f3b5a', '#2f4a2a', '#4a3423', '#3a2a4a', '#5a4a1a', '#20262e', '#7a5a2a'];
function bookMesh(b, i) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 384; const x = c.getContext('2d');
  x.fillStyle = CLOTH[i % CLOTH.length]; x.fillRect(0, 0, 64, 384);
  x.fillStyle = '#e2cd94'; x.fillRect(0, 18, 64, 3); x.fillRect(0, 363, 64, 3);
  x.save(); x.translate(32, 192); x.rotate(Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle';
  const t = (b.t || '').slice(0, 48); let s = 26; do { x.font = `600 ${s}px Georgia, serif`; s -= 1; } while (x.measureText(t).width > 320 && s > 10);
  x.fillText(t, 0, -6); x.font = `italic 15px Georgia, serif`; x.globalAlpha = 0.8; x.fillText((b.a || '').slice(0, 34), 0, 18); x.restore();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const h = 0.22 + (i * 37 % 9) / 100, w = 0.035 + (i * 13 % 4) / 100, d = 0.17;
  const cloth = new THREE.MeshStandardMaterial({ color: CLOTH[i % CLOTH.length], roughness: 0.85 }), paper = new THREE.MeshStandardMaterial({ color: 0xe9e1cc, roughness: 0.9 });
  const spine = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.15 });
  // the spine faces +x, so a book stood on a shelf (turned a quarter) shows it
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), [cloth, cloth, paper, paper, cloth, cloth]);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(d, h).rotateY(Math.PI / 2).translate(w / 2 + 0.003, h / 2, 0), spine);      // (3 mm off the cloth: at 1 it fought it)
  // (the plane's own +x along the book's depth: turn the texture to run up the spine)
  const uv = sp.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k), uv.getY(k));
  const g = new THREE.Group(); g.add(m, sp); return g;
}
