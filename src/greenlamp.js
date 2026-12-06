// The green lamp: how the living works are woken.
//
// Every living work (src/paintlife.js, one show each in src/life/) starts the game asleep, and nothing gives it away across
// a room (the owner, 2026-12-04: green marks on the sleeping ones had players look at those and nothing else). It is found
// by looking: a tap of E shows any picture, still, and round the frame of a sleeping one green crystals glint now and then.
//
//   * The first time the toy comes near a sleeping work (in its room, about 6 m off, in sight) and is free, the saucer
//     comes to give its headlamp the green. Free: not in a race, the heist, a cutscene, a robot's grip, a ride, a look, the
//     air; and not in the middle of any story errand (on a glowing mouse's tail, herding the little saucer out, the
//     Seurat's monkey leading the way, an escapee being led home, a robot after the toy, something being carried: _errand),
//     nor for AFTER seconds after one is over or given up. It is a gift, and it is made to read as one: the toy turns to the
//     open room; the saucer (a saucer of the probe's own make, src/probe.js buildProbe: the same craft, the same green,
//     still scorched from the robot's bolt in the entrance hall, uScar) comes down slowly in front of it; its light pours
//     into the headlamps (the entrance hall's own beam, src/wakelight.js) and the lamp flares green with the five notes;
//     it projects the row of twenty slots in the visitors' numerals (src/glyphs.js), the first already lit, for the Turner
//     it woke itself, and picks that one out ("Twenty to wake. One is lit already: the picture in the entrance hall."); it
//     rises away; the toy turns to the sleeping work; and a card says what has been given: THE GREEN LAMP, "Look at a
//     picture. Hold E to scan it." (the button named for what is in your hands). The toy is left facing the work. About
//     ten seconds, skippable as the entrance hall's is (the button; Esc or P; a pad's B or
//     Menu), the card shown skipped or not; Reduce motion: still cameras, cut, no flash. Its camera is low, beside the toy
//     and the saucer, and chosen so that no picture lies behind the saucer on the screen. The row is then drawn out again
//     in the corner of the screen, where it stays (src/hud.js settle(), src/twenty.js); the Green Cheese file gets its page
//     ('greenlamp', src/story.js). Kept with the game ('after-hours.greenlamp'); a new game takes it away again.
//   * From then on, in a look at any picture (not one already awake), a line says "Hold E · scan" (on glass a
//     SCAN button in the look's bar, held). E there does two things (main.js hands the press here: lookPress()). Tapped
//     (let go within HOLD seconds), a step back, as ever. Held: the scan, every picture alike: the very light the saucer
//     woke the Turner with (src/wakelight.js, shared with src/entry.js) climbs round the frame on the charge (only while
//     the button is held). Let go before it has closed over the top and the light drains back round the frame. Closed over
//     the top: at a living work it runs down to the label as its numeral appears beneath it and flares (src/twenty.js),
//     the call, the crystals swirl round the frame and go out, and the show plays there in the look (paintlife's update
//     sees it woken and frames its floor). From then on it is awake (src/paintlife.js awaken), and its escapee, if it has
//     one, may get out (src/escapes.js). At any other picture the light drains away. What the scan finds is said by a readout
//     the toy throws up under the picture (src/scanholo.js): SCANNING, then NO ANOMALY DETECTED, or CRYSTAL DETECTED and
//     MARKED FOR TRANSPORT.
//   * A robot's searchlight is a pool of light of its own (src/guards.js), not this lamp: it never wakes a work, nor puts
//     one to sleep.
//
// Nothing here is drawn on a picture or its frame. The crystals, the charge round the frame and the saucer's glows are all
// light added with probe.js's artSafe() (weighted by the frame's alpha, which is 0 on a canvas), the crystals a few
// centimetres clear of the frame, on its sides and top only (the label is low beside it); the saucer's hull and glass go
// through the kit's guard (paintlife.js protectArt, on a roaming key holding the room's canvases).
//
// What it costs: one draw call for the crystals of every living work (THREE.Points, a few thousand vertices, written once;
// all but the looked-at work's thrown away in the vertex shader); while a scan is on, the band round the frame
// (src/wakelight.js). All are drawn by the view alone, not again in the floor's reflection (layer VIEW, src/visible.js).
// The saucer is built only when a power-up is near, and drawn only while it plays.
//
// For tests: G.greenlamp = { given, at, woken, busy, T, beat, scanning, scanT, target, charge, missed, errand,
// lookPress(art, now), begin(art), skip(), give(), rate (the scene's and a scan's clock: 1e-6 holds it still), onFrame }.

import * as THREE from 'three';
import { feature, features } from './features.js';
import { confine } from './plan.js';
import { GREEN, artSafe, buildProbe } from './probe.js';
import { protectArt, roamGuard, placeRoam, guardBlock, GUARD_MAX } from './paintlife.js';
import { ART_LAMP } from './finish.js';
import { LOWMEM } from './budget.js';
import { VIEW } from './visible.js';
import { ROOM, rowCanvas } from './glyphs.js';
import { story } from './story.js';
import { mice } from './mice.js';
import { WakeLight, WAKE } from './wakelight.js';
import { ScanHolo } from './scanholo.js';
import * as TX from './textures.js';

const KEY = 'after-hours.greenlamp';
const LAMP_GREEN = new THREE.Color(0.2, 1, 0.34);      // the headlamp's colour once it has been given the green (linear)
const NEAR = 6;              // how near a sleeping work brings the saucer (metres)
const HOLD = 0.3;            // E held this long (seconds) in a look is a scan, not a step back (a tap is about a tenth of a second)
const AFTER = 2.5;           // seconds after a story errand is over (or given up) before the saucer may come
const SHOW = 14;             // seconds a show woken by the lamp plays with nobody looking (then it goes back as after a look)
const MOTES = LOWMEM ? 30 : 40;      // crystals round each sleeping work's frame (and motes when it wakes)
// The power-up, in seconds from the moment it has you. A gift, not an abduction: the toy turns to the open room, the saucer
// comes down slowly in front of it, its light pours into the headlamps, the lamp flares green, it shows the twenty (the
// first already lit), it rises away, the toy turns to the sleeping work, and the card says what it has been given.
const T = { turn: [0.2, 1.4], come: [0.5, 3.0], pour: [3.1, 5.4], flare: 4.7, row: 5.4, rowIn: 0.8, hi: 6.3, rise: [7.3, 9.0], face: [7.5, 8.8], card: 8.6, end: 10.2 };
const SLOT = 0.07;           // a slot of the projected row, in metres
const ease = q => { q = q < 0 ? 0 : q > 1 ? 1 : q; return q * q * (3 - 2 * q); };
const span = (t, a, b) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

let st = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return { given: !!s.given, at: s.at ?? null }; } catch { /* fresh */ } return { given: false, at: null }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* a private window: it lasts the visit */ } }

const CSS = `
body.gcine #hud > :not(#gskip) { display: none !important; }
#gskip { position: absolute; right: max(18px, env(safe-area-inset-right)); top: max(18px, env(safe-area-inset-top)); z-index: 3; pointer-events: auto; cursor: pointer; font: clamp(12px, 1.1vw, 14px) var(--mono, monospace); letter-spacing: .14em; text-transform: uppercase; color: var(--gilt-dim, #a8966a); background: rgba(10,11,16,.5); border: 1px solid rgba(168,150,106,.4); border-radius: 3px; padding: 11px 16px; min-height: 40px; }
#gskip:hover { color: var(--gilt, #e2cd94); border-color: var(--gilt, #e2cd94); }
#gskip[hidden] { display: none; }
#gfade { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; transition: opacity .2s ease; z-index: 24; }
.reduce #gfade { transition: opacity .2s linear !important; }
#gcap { position: fixed; left: 0; right: 0; bottom: 15%; text-align: center; font-style: italic; font-size: clamp(15px, 2vw, 21px); color: var(--cream, #efe6d0); text-shadow: 0 2px 16px #000, 0 0 3px #000; opacity: 0; transition: opacity 1s ease; padding: 0 20px; pointer-events: none; z-index: 23; }
#gcap.on { opacity: 1; }
/* the card at the end: what has been given, in the style the game says big things in (#trick: YOU'RE IN) */
#gcard { position: fixed; left: 0; right: 0; top: 14%; text-align: center; pointer-events: none; z-index: 23; opacity: 0; transform: translateY(8px); transition: opacity .6s ease, transform .6s ease; padding: 0 20px; }
#gcard.on { opacity: 1; transform: none; }
body:has(#gcard.on) #room { opacity: 0 !important; }      /* (the room's name sits at 15%, the card at 14%: one at a time) */
#gcard .t { font: 700 clamp(26px, 5vw, 58px) var(--serif, Georgia, serif); letter-spacing: .16em; color: var(--gilt, #e2cd94); text-shadow: 0 0 34px rgba(125,255,160,.55), 0 2px 12px #000; }
#gcard .s { margin-top: .6em; font: 600 clamp(13px, 1.5vw, 18px) var(--mono, monospace); letter-spacing: .08em; color: #c9ffd6; text-shadow: 0 1px 8px #000, 0 0 2px #000; }
#gcard kbd { font: inherit; color: #0c1a10; background: #9cf5b0; border-radius: 3px; padding: 0 .4em; margin: 0 .15em; }
.reduce #gcard { transition: opacity .6s linear !important; transform: none; }
.bigtext #gcap { font-size: clamp(20px, 2.6vw, 28px); }
`;

// ---------------------------------------------------------------- the crystals round the sleeping works
// One THREE.Points for the whole building. Each point knows its work (the canvas's middle, which way the wall faces, the
// frame's half size), where round the frame it sits, its own phase, pace, size and tilt; the shader does the rest.
// Asleep: small long crystals of the visitors' green sit on the wall a few centimetres clear of the frame, up the sides from
// a quarter of the way up and along the top (never the bottom, nor low on the sides, where the label is). Before the lamp is
// given, only round the work being looked at (uIdx). Once given (uAll), round every sleeping work: faint, with glimmers
// often enough, and drawn big enough, to catch the eye driving by (the owner, 2026-12-04). In a look a glint also runs
// round them; charged by a scan (uCharge), they come brighter and glint faster. Reduce motion: only a slow brightening here
// and there. Woken: nothing is drawn (the owner: no green balls after the scan, just play the animation).
// 2026-12-05 the owner: make them more visible. Driving by they are now twice the size, always lit (not faint between
// glimmers), the whole frame's crystals breathe together, and each sits on a soft shadow (the same points drawn first
// with uHalo, subtracting): green added to a lit cream wall barely shows; green on a darkened patch of it does.
function moteMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, uMinPx: { value: 3.5 }, uCalm: { value: 0 }, uIdx: { value: -1 }, uCharge: { value: 0 }, uAll: { value: 0 }, uK: { value: 1 }, uCol: { value: new THREE.Color(0.1, 1, 0.24) }, uHalo: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale; uniform float uMinPx; uniform float uCalm; uniform float uIdx; uniform float uCharge; uniform float uAll; uniform float uHalo;
      attribute vec4 aF; attribute vec4 aS; attribute vec2 aW;
      varying float vA; varying float vG; varying float vM; varying float vR; varying float vS;
      // a point round the frame, l metres from its bottom left corner, going up the left side, over the top, down the
      // right and back along the bottom; d metres outside it
      vec2 round1(float l, float W, float H, float d) {
        if (l < 2.0 * H) return vec2(-W - d, -H + l);
        l -= 2.0 * H; if (l < 2.0 * W) return vec2(-W + l, H + d);
        l -= 2.0 * W; if (l < 2.0 * H) return vec2(W + d, H - l);
        l -= 2.0 * H; return vec2(W - l, -H - d);
      }
      void main() {
        vA = 0.0; vG = 0.0; vM = 0.0; vR = 0.0; vS = 1.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        float W = aF.z, H = aF.w, side = 4.0 * H + 2.0 * W, P = side + 2.0 * W;
        float me = step(abs(aW.x - uIdx), 0.5), c = me * uCharge;
        float off = 0.025 + 0.045 * fract(aS.y * 5.1);      // (out from the canvas's plane: nearer the wall, the frame's soft shadow there hid them)
        vec2 q; float a, size, glint = 0.0;
        if (aW.y < -0.5 && aW.y > -2.0) {
          // asleep: the work being looked at; once the lamp is given (uAll), every sleeping one, glimmering as you go by
          if (me < 0.5 && uAll < 0.5) return;
          float s1 = 1.5 * H, run = 2.0 * s1 + 2.0 * W, l = aS.x * run, d = (me > 0.5 ? 0.045 : 0.07) + 0.05 * fract(aS.y * 3.7);
          q = l < s1 ? vec2(-W - d, -0.5 * H + l) : l < s1 + 2.0 * W ? vec2(-W + (l - s1), H + d) : vec2(W + d, H - (l - s1 - 2.0 * W));
          float g;
          float breath = uCalm > 0.5 ? 0.5 : 0.5 + 0.5 * sin(uTime * 1.7 + aW.x * 2.3);      // (driving by: the frame's crystals brighten and dim together, which the eye catches across a room)
          if (uCalm > 0.5) g = 0.6 * pow(max(0.0, sin(uTime * (0.25 + 0.2 * aS.z) + aS.y * 40.0)), 6.0);
          else if (me < 0.5) g = pow(max(0.0, sin(uTime * (1.3 + 1.4 * aS.z) + aS.y * 40.0)), 10.0);      // (driving by: no sweep, only glimmers, plenty of them)
          else {
            float lap = mix(4.6, 1.4, c), h = fract(uTime / lap + 0.37) * 1.9 - 0.3;      // the glint running round (past the end: a rest)
            float sweep = exp(-pow((aS.x - h) / 0.045, 2.0));
            float tw = pow(max(0.0, sin(uTime * (0.8 + 0.9 * aS.z) * (1.0 + 2.5 * c) + aS.y * 40.0)), 36.0);
            g = max(sweep, tw);
          }
          a = (me > 0.5 ? 0.6 : 0.85 + 0.5 * breath) + 0.45 * c + (me > 0.5 ? 1.1 : 1.6) * g; vG = g; vM = 1.0; vR = (aS.w - 0.5) * 0.9; vS = 1.0 + (me > 0.5 ? 1.3 : 1.6) * g;
          float base = me > 0.5 ? 0.034 + 0.02 * aS.w : 0.055 + 0.03 * aS.w;
          size = base * vS; glint = (1.0 - me) * g;
          if (uHalo > 0.5) { a = 0.75 + 0.2 * breath * (1.0 - me); size = base * 2.4; glint = 0.0; }      // (its shadow: steady, wider than the crystal)
        } else {
          // woken: nothing (the owner, 2026-12-04: no green balls round it after the scan, just play the animation)
          return;
        }
        vec3 n = vec3(aF.x, 0.0, aF.y), t = vec3(aF.y, 0.0, -aF.x);
        vec3 w = position + t * q.x + vec3(0.0, q.y, 0.0) + n * off;
        vec4 mv = modelViewMatrix * vec4(w, 1.0);
        float z = max(0.05, -mv.z); if (z > 45.0) return;
        float px = size * uScale / z;
        vA = a * min(1.0, px / uMinPx + 0.55);      // (one too small to draw is drawn at the smallest, a little fainter)
        gl_PointSize = max(px, uMinPx * (1.0 + (1.0 - me) * (uHalo > 0.5 ? 1.8 : 0.6)) + 10.0 * glint);      // (a glimmer from across the room is drawn big enough to catch the eye)
        gl_Position = projectionMatrix * mv;
        // (its depth taken 12 cm nearer the camera, where it is drawn unchanged: the frame's mouldings and the shading round
        // them, a few centimetres off, hid most of them; a wall between rooms still does)
        vec4 nearer = projectionMatrix * (mv + vec4(0.0, 0.0, 0.12, 0.0)); gl_Position.z = nearer.z / nearer.w * gl_Position.w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; uniform float uK; uniform float uHalo; varying float vA; varying float vG; varying float vM; varying float vR; varying float vS;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        if (uHalo > 0.5) { float r = dot(q, q); if (r > 1.0 || vM < 0.5) discard; gl_FragColor = vec4(vec3(0.78, 0.5, 0.74) * exp(-r * 2.6) * vA * uK, 1.0); return; }      // (the shadow, taken away from the wall: a little more red and blue than green, so what is left leans green)
        if (vM < 0.5) {
          float r = dot(q, q); if (r > 1.0) discard;
          gl_FragColor = vec4((uCol * exp(-r * 3.0) + vec3(exp(-r * 28.0)) * 0.3) * vA * uK, 1.0);      // (a saturated green, and only a touch of white at the heart: on a lit cream wall a paler one read as white)
          return;
        }
        // a crystal: a long diamond, tilted a little, its faces lit differently, a brighter rim; at a glint, a white heart
        // and four fine rays (the point is drawn bigger then, vS, the crystal not)
        float cs = cos(vR), sn = sin(vR); vec2 p = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y) * vS;
        float e = abs(p.x) * 2.2 + abs(p.y);
        float body = 1.0 - smoothstep(0.86, 1.0, e);
        float face = (p.x < 0.0 ? 0.5 : 1.0) * (p.y > 0.0 ? 1.0 : 0.72);
        float rim = smoothstep(0.55, 0.92, e) * body;
        vec3 col = uCol * (face * 0.75 + rim * 0.55) * body * vA;
        float rays = (exp(-abs(q.x) * 36.0) * (1.0 - abs(q.y)) + exp(-abs(q.y) * 36.0) * (1.0 - abs(q.x))) * vG;
        float core = exp(-dot(p, p) * 9.0) * vG;
        gl_FragColor = vec4((col + vec3(0.55, 1.0, 0.66) * (core * 1.1 + rays * 0.7)) * uK, 1.0);      // (the glint green too: on a lit cream wall a white one is only a lamp's sparkle)
      }`,
  }));
}

// The row the saucer projects (rowCanvas: twenty slots; uLit brings in the filled ones' numerals): drawn out from the
// left (uP), lines of light running through it, brightest at the edge being drawn.
// uHi picks out the first slot (uS1: where it is along the row), the one already lit: one of twenty.
function rowMaterial(empty, full) {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uA: { value: empty }, uB: { value: full }, uP: { value: 0 }, uK: { value: 0 }, uLit: { value: 0 }, uHi: { value: 0 }, uS1: { value: new THREE.Vector2(0, 0.05) }, uTime: { value: 0 }, uCol: { value: GREEN.clone() } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D uA; uniform sampler2D uB; uniform float uP; uniform float uK; uniform float uLit; uniform float uHi; uniform vec2 uS1; uniform float uTime; uniform vec3 uCol; varying vec2 vUv;
      void main() {
        float a = mix(texture2D(uA, vUv).a, texture2D(uB, vUv).a, uLit);
        float drawn = 1.0 - smoothstep(uP - 0.03, uP, vUv.x), edge = exp(-pow((vUv.x - uP) / 0.025, 2.0)) * step(uP, 1.02);
        float lines = 0.78 + 0.22 * sin(vUv.y * 90.0 - uTime * 7.0);
        float c = (uS1.x + uS1.y) * 0.5, w = (uS1.y - uS1.x) * 0.5, inS1 = 1.0 - smoothstep(w, w * 1.15, abs(vUv.x - c));
        float glow = exp(-pow((vUv.x - c) / (w * 1.6), 2.0)) * exp(-pow((vUv.y - 0.5) / 0.6, 2.0));      // a halo round the first slot
        float dim = mix(1.0, mix(0.45, 1.0, inS1), uHi);      // (the rest of the row steps back while it is picked out)
        gl_FragColor = vec4(uCol * (a * drawn * lines * 1.6 * dim * (1.0 + 1.4 * uHi * inS1) + edge * (0.25 + a) + glow * uHi * 0.5 * drawn) * uK, 1.0);
      }`,
    side: THREE.DoubleSide,
  }));
}

feature({
  id: 'greenlamp',

  init(k) {
    this.k = k; this.t = 0; this.clock = 0; this.run = null; this.scan = null; this.drain = null; this.shows = []; this.missed = null; this.missUntil = 0;
    const pl = this.pl = features.find(f => f.id === 'paintlife'), G = k.G;
    this.probe = features.find(f => f.id === 'probe');
    const me = this;
    G.greenlamp = {
      get given() { return st.given; }, get at() { return st.at; }, get woken() { return me.pl ? me.pl.wokenCount : 0; },
      get busy() { return !!me.run; }, get T() { return me.run ? me.run.T : -1; }, get beat() { return me.run ? me.run.beat : null; },
      get scanning() { return me.scan ? me.scan.phase : null; }, get errand() { return me._errand(k); }, get scanT() { return me.scan ? me.scan.t : -1; }, get target() { return me.scan && me.scan.L ? me.scan.L.id : null; }, get charge() { return me.scan ? me.scan.charge : me.drain ? me.drain.charge : 0; },
      get missed() { return me.missed ? me.missed.work.id : null; },
      lookPress: (art, now) => me.lookPress(k, art, now), begin: art => me.begin(k, art), skip: () => me.skip(), give: () => me.give(k),
      rate: 0, onFrame: null,
    };
    if (!pl || !pl.lives || !pl.lives.length) { this.off = true; return; }
    this.lives = pl.lives;
    pl.onAwake = (L, how) => this.awoke(L, how);
    this._motes(k);
    // The scan's light, and the saucer's beam into the headlamps at the power-up: the very look of the entrance hall's
    // waking (src/wakelight.js, shared with src/entry.js), on a clock of its own, drawn by the view alone.
    this.U = { uTime: { value: 0 } };
    this.wl = new WakeLight(this.U, { layer: VIEW }); k.group.add(this.wl.group);
    this.ring = this.wl.wall; this.beam = this.wl.beam;      // (for the cost and the checks: what is drawn)
    this.hum = k.loop({ type: 'sine', freq: 146.8 });
    this.v1 = new THREE.Vector3(); this.v2 = new THREE.Vector3(); this.v3 = new THREE.Vector3(); this.v4 = new THREE.Vector3();
    this.hintEl = document.querySelector('#label .z'); this.scanBtn = document.getElementById('bScan');
    this.holo = new ScanHolo(k);      // what the scan says, as a readout in the room (src/scanholo.js), not on the label
  },

  // ---------------------------------------------------------------- the motes
  _motes(k) {
    const list = this.lives, n = list.length * MOTES;
    const pos = new Float32Array(n * 3), F = new Float32Array(n * 4), S = new Float32Array(n * 4), W = new Float32Array(n * 2);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;      // (its own stream: nothing dealt with the game's seed moves)
    list.forEach((L, j) => {
      const a = L.art, fw = Math.max(0.05, a.frame || 0.1);
      L.moteI = j;
      for (let m = 0; m < MOTES; m++) {
        const i = j * MOTES + m;
        pos[i * 3] = a.x; pos[i * 3 + 1] = a.y; pos[i * 3 + 2] = a.z;
        F[i * 4] = a.nx; F[i * 4 + 1] = a.nz; F[i * 4 + 2] = a.w / 2 + fw; F[i * 4 + 3] = a.h / 2 + fw;
        S[i * 4] = (m + rnd() * 0.8) / MOTES; S[i * 4 + 1] = rnd(); S[i * 4 + 2] = rnd(); S[i * 4 + 3] = rnd();
        W[i * 2] = j; W[i * 2 + 1] = L.awake ? -1e5 : -1;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.BufferAttribute(F, 4)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4));
    this.wake = new THREE.BufferAttribute(W, 2); g.setAttribute('aW', this.wake);
    const m = this.motes = new THREE.Points(g, moteMaterial());
    m.frustumCulled = false; m.renderOrder = 4; m.name = 'sleeping-motes'; m.userData.always = true;      // (scattered over the whole building: never culled by src/stream.js)
    m.layers.set(VIEW);      // (the view's alone: not drawn a second time in the floor's reflection)
    k.museum.group.add(m);
    // Their shadows: the same points, drawn first, taking a soft patch of light off the wall round each crystal (weighted
    // like the crystals by the surface's alpha, so never on a canvas). A child, so it shows and hides with them.
    const hm = moteMaterial(); hm.uniforms = { ...m.material.uniforms, uHalo: { value: 1 } }; hm.blendEquation = THREE.ReverseSubtractEquation;
    const sh = this.moteShadow = new THREE.Points(g, hm);
    sh.frustumCulled = false; sh.renderOrder = 3; sh.name = 'sleeping-motes-shadow'; sh.userData.always = true; sh.layers.set(VIEW);
    m.add(sh);
  },
  // One work's motes: asleep (-1), swirling from `when` on the motes' clock, or gone for good (-1e5).
  _mark(L, when) {
    const W = this.wake.array, j = L.moteI; if (j == null) return;
    for (let m = 0; m < MOTES; m++) W[(j * MOTES + m) * 2 + 1] = when;
    this.wake.needsUpdate = true;
  },

  // The look button, by the name of what is in your hands (as main.js's prompts name it); in a look on glass, SCAN.
  _key(look) { const I = this.k.G.input; return I && I.pad ? 'X' : I && I.usedTouch ? (look ? 'SCAN' : 'LOOK') : 'E'; },
  // A picture of the museum's, hung tonight (not the dogs' easel, a sculpture or a model room's miniature): one that can be scanned.
  _scannable(a) { const A = this.k.museum.arts; return !!a && !a.obj && !a.mini && a.nx != null && a.i != null && (A[a.i] === a || A.includes(a)); },

  // ---------------------------------------------------------------- each frame
  active() { return !this.off; },
  update(dt, k) {
    this.t += dt;
    const G = k.G, calm = !!k.museum.calm;
    if (G.camera && !G.camera.layers.isEnabled(VIEW)) G.camera.layers.enable(VIEW);      // (src/visible.js tells the view's camera to draw VIEW; with ?nocull nobody does)
    this.clock += dt * (calm ? 0.5 : 1); this.U.uTime.value = this.t;
    const U = this.motes.material.uniforms; U.uTime.value = this.clock; U.uCalm.value = calm ? 1 : 0;
    { const r = G.renderer, c = G.camera; if (r && c) { const h = r.getContext().drawingBufferHeight; U.uScale.value = h / (2 * Math.tan(c.fov * Math.PI / 360)); U.uMinPx.value = Math.max(3.5, Math.min(10, 5 * h / 720)); } }      // (the smallest a mote is drawn: 5 px of a 720-line picture, however far: plain across a 20 m gallery)
    if (this.run) return this._play(dt, k);
    // the crystals: the sleeping work being looked at (or scanned), and how far the scan has charged it
    { const S = G.study, Ls = S && this.pl.lifeOf(S.art), sc = this.scan && this.scan.L, d = this.drain && this.drain.L;
      U.uAll.value = st.given ? 1 : 0;
      U.uIdx.value = sc ? sc.moteI : Ls && !Ls.awake ? Ls.moteI : d ? d.moteI : -1;
      U.uCharge.value = this.scan ? this.scan.charge : this.drain ? this.drain.charge : 0; }
    this._shows(dt, k);
    this._prompt(k);
    if (!st.given) return this._due(dt, k);
    this._scanStep(dt, k);
    this.holo.update(dt, k);
  },

  // In a look at a picture that can be scanned, once the saucer has been: "Hold E · scan", a line of the label (never on
  // the screen over the picture; on glass also the SCAN button in the look's bar, held). Not while it scans, nor at a work
  // already awake. After a scan that found nothing (the readout says so, src/scanholo.js), it is not offered again in that
  // look.
  _prompt(k) {
    const G = k.G, S = G.state === 'study' && G.study, a = S && S.art, can = st.given && !!S && this._scannable(a);
    const L = can && this.pl.lifeOf(a), open = can && !(L && L.awake);
    if (this.missed && (!S || a !== this.missed)) this.missed = null;      // (a new look, a new chance)
    let html = '';
    if (open && !this.scan && a !== this.missed && S.t > 0.6) { const key = this._key(true); html = key === 'SCAN' ? 'Hold <kbd>SCAN</kbd>' : `Hold <kbd>${key}</kbd> · scan`; }      // (what a scan finds is said by its readout, src/scanholo.js)
    if (html !== this.shown || (S && S.art !== this.shownFor)) { this.shown = html; this.shownFor = S ? S.art : null; const el = this.hintEl; if (el && S) el.innerHTML = html; }
    const btn = open && !!(G.input && G.input.usedTouch);
    if (btn !== this.btnOn) { this.btnOn = btn; if (this.scanBtn) this.scanBtn.hidden = !btn; }
  },

  // Is the toy free for a scene? Not in a race, the heist, a look, a cutscene, a robot's grip, a ride, the air; and not
  // in the middle of any story errand (_errand); and not until AFTER seconds after one is over or given up.
  _free(k) {
    const G = k.G, v = G.vehicle;
    const busy = G.state !== 'play' || G.racing || G.mode === 'race' || k.plan.racing || !!G.ride || G.held || !!G.study || !!G.cutscene || !!G.cineEye
      || !!(G.heist && G.heist.active) || !v || v.air || v.rail;
    const errand = this._errand(k);
    if (busy || errand) { this.errand = errand || this.errand; this.freeAt = this.t + AFTER; return false; }
    return this.t >= (this.freeAt || 0);
  },
  // What story errand the player is in, or null. Everything that has them going somewhere with something, or after it:
  //   'entry'    the saucer's scene in the entrance hall is still to come or playing (src/entry.js)
  //   'scavengers'  in Gallery 227 with the mice's scene there still to play, or playing (src/scavengers.js)
  //   'visitor'  the little saucer back in the hall, being herded out to the vent, or flying off (src/probe.js)
  //   'mouse'    on a glowing mouse's tail, or it waiting for the toy, or going in at its grille with the toy there (src/mice.js)
  //   'monkey'   the Seurat's monkey out of its picture, leading the toy to the whiteboard or home (src/life/27992-*.js)
  //   'herding'  an escapee being led home by the toy (src/escapes.js)
  //   'robot'    a security robot after the toy, or about to be (src/guards.js)
  //   'carrying' something on the toy to be taken somewhere (k.carry: the lance, lost things)
  _errand(k) {
    const G = k.G, P = G.probe, E = G.entry;
    if (E && E.busy) return 'entry';
    if (G.scav && (G.scav.due || G.scav.busy)) return 'scavengers';      // (the mice at the wreck in Gallery 227, still to be seen or being seen: src/scavengers.js goes first)
    if (P && ['rise', 'come', 'pass', 'look', 'herd', 'takeoff', 'fly', 'finale'].includes(P.phase)) return 'visitor';
    for (const m of (mice && mice.list) || []) if ((m.state === 'run' || m.state === 'sit' || m.state === 'wait' || m.state === 'duck' || m.state === 'home') && !m.alone) return 'mouse';      // (gone on alone: given up)
    for (const L of this.lives) if (L.abroad) return 'monkey';
    const esc = this.esc || (this.esc = features.find(f => f.id === 'escapes'));
    if (esc && esc.list0) for (const x of esc.list0) if (x.state !== 'home' && x.led > 0) return 'herding';
    const gd = this.gdF || (this.gdF = features.find(f => f.id === 'guards'));
    if (gd && gd.bots) for (const b of gd.bots) if (b.mode === 'chase' || b.mode === 'charge' || b.mode === 'alert') return 'robot';
    if (k.carry && k.carry.list && k.carry.list.length) return 'carrying';
    return null;
  },
  // The nearest sleeping work in the toy's room within `reach` that the toy is in front of (and, seen: on the screen).
  _near(k, reach, seen) {
    const G = k.G, p = G.vehicle.pos, rid = G.roomId; if (!rid) return null;
    const cam = G.camera, list = this.pl.byRoom.get(rid) || []; let best = null, bd = Infinity;
    for (const L of list) {
      if (L.awake) continue;
      const a = L.art, rx = p.x - a.x, rz = p.z - a.z, out = rx * a.nx + rz * a.nz, d = Math.hypot(rx, rz);
      if (out < 0.3 || d > reach || Math.abs(p.y - (L.y || 0)) > 2.6) continue;
      if (seen) { const q = this.v2.set(a.x, a.y, a.z).project(cam); if (q.z > 1 || Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95) continue; }
      if (d < bd) { bd = d; best = L; }
    }
    return best;
  },
  // Before the power-up: the saucer made ready when a sleeping work is about, and brought in when one is near and in sight.
  _due(dt, k) {
    if ((this.dueT = (this.dueT || 0) - dt) > 0) return;
    this.dueT = 0.25;
    const G = k.G; if (G.state !== 'play' || !G.vehicle) return;
    if (!this.m && this._near(k, 16, false)) this._build(k);
    if (!this._free(k)) return;
    const L = this._near(k, NEAR, true);
    if (L) this.begin(k, L);
  },

  // ---------------------------------------------------------------- the saucer
  _build(k) {
    if (this.m) return;
    const M = this.m = buildProbe(); M.group.visible = false; M.group.name = 'greenlamp-saucer'; M.group.userData.always = true; k.group.add(M.group);
    M.U.uScar.value = 1;      // the one the robot shot at in the entrance hall (src/entry.js): its scorch, a lamp out
    // The row of twenty it projects: one quad, its two pictures (empty slots; the filled ones) made when it begins.
    this.proj = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), rowMaterial(null, null)); this.proj.visible = false; this.proj.renderOrder = 5; this.proj.frustumCulled = false; this.proj.userData.always = true; this.proj.layers.set(VIEW); k.group.add(this.proj);
    // Its hull and glass are things in the room, and might be seen in front of a picture from the scene's camera: the guard
    // throws away any pixel of them that would be (the roaming key is given the room's canvases as the scene begins).
    this.key = roamGuard(); const gb = guardBlock(this.key), vp = new THREE.Vector4();
    M.body.traverse(o => {
      if (!o.isMesh || o === M.field) return;
      for (const m of [].concat(o.material)) protectArt(m, this.key, { soft: m.transparent ? 0.08 : 0.05 });
      o.onBeforeRender = (r, sc, cam) => { r.getCurrentViewport(vp); gb.uLifePx.value = Math.max(1, vp.w * cam.projectionMatrix.elements[5] * 0.5); };
    });
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), artSafe(new THREE.MeshBasicMaterial({ map: TX.radial(0, 1.4), color: GREEN.clone() })));
    this.pool.renderOrder = 3; this.pool.visible = false; this.pool.userData.always = true; k.group.add(this.pool);
    const G = k.G, r = G.renderer;
    if (r && G.camera) for (const o of [M.group, this.pool, this.wl.group, this.proj]) { const was = o.visible; o.visible = true; (G.warm ? G.warm(o) : r.compileAsync(o, G.camera, G.scene)).catch(() => {}); o.visible = was; }
  },
  // The saucer drawn at pos, facing `face`; beam: how strong the light under it is (0.15 idling, 1 lifting).
  _saucer(dt, pos, face, floor, beam, tilt = 0) {
    const M = this.m, g = M.group, U = M.U, t = this.t;
    g.visible = true; g.position.copy(pos);
    if (face) { const want = Math.atan2(face.x - pos.x, face.z - pos.z); g.rotation.y += wrap(want - g.rotation.y) * Math.min(1, dt * 6); }
    const calm = this.run && this.run.calm;
    M.body.rotation.x = (calm ? 0.02 : 0.06) * Math.sin(t * 2.3) + tilt; M.body.rotation.z = (calm ? 0.02 : 0.06) * Math.cos(t * 1.9);
    this.flash = Math.max(0, (this.flash || 0) - dt * 2.2);
    U.uTime.value = t; U.uFlash.value = calm ? Math.min(0.3, this.flash) : this.flash; U.uFlashI.value = 0; U.uFlashC.value.copy(GREEN);
    M.halo.material.color.copy(GREEN).multiplyScalar(0.05 + 0.1 * beam); M.halo.scale.setScalar(1.4);
    const h = Math.max(0.04, pos.y - floor - 0.088 - 0.03);
    M.field.visible = true; M.field.scale.set(1 + 0.25 * beam, h, 1 + 0.25 * beam);
    M.field.material.uniforms.uCol.value.copy(GREEN); M.field.material.uniforms.uK.value = (0.15 + 0.65 * beam) * Math.min(1, h / 0.2);
    const P = this.pool; P.visible = true; P.position.set(pos.x, floor + 0.014, pos.z); P.scale.setScalar(1.1 + 0.5 * beam);
    P.material.color.copy(GREEN).multiplyScalar((0.25 + 0.75 * beam) / (0.5 + Math.max(0, pos.y - floor) * 0.8));
  },
  _hideSaucer() { if (this.m) this.m.group.visible = false; if (this.pool) this.pool.visible = false; },

  // ---------------------------------------------------------------- the power-up begins
  begin(k, L) {
    if (this.off || this.run || !L) return false;
    if (typeof L === 'number') L = this.lives.find(q => q.id === L);
    if (!L) return false;
    const G = k.G, v = G.vehicle, p = v.pos.clone(), R = k.plan.byId[G.roomId] || k.plan.byId[L.art.room], y0 = R ? R.y : L.y, a = L.art;
    this._build(k); this._ui();
    st = { given: true, at: Math.round((G.tm && G.tm.play) || 0) }; save();          // from here on it has been given: leave now and the lamp is green next time
    if (G.tm) G.tm.event('greenlamp', a.work.id, { play: st.at, room: G.roomId || a.room });
    const calm = !!(G.set && G.set.reduce) || !!k.museum.calm, drone = v.kind === 'drone';
    // The way the toy turns to receive it: into the open room, its back to the picture's wall if it can, and where the
    // saucer is to hover (1.25 m in front, at the height of a person's knee over the lamps) is clear of walls and furniture.
    const toArt = Math.atan2(a.x - p.x, a.z - p.z), base = drone ? p.y : y0;
    let gift = null, F = null;
    for (const off of [Math.PI, Math.PI * 0.75, -Math.PI * 0.75, Math.PI / 2, -Math.PI / 2, Math.PI * 0.35, -Math.PI * 0.35]) {      // (into the room first: away from the picture's wall)
      const g = toArt + off, f = new THREE.Vector3(p.x + Math.sin(g) * 1.25, base + 0.9, p.z + Math.cos(g) * 1.25);
      if (!this._clear(k, p, f, base + 0.5)) continue;
      const q = f.clone(); confine(k.plan, q, 0.5, true, null, true); if (q.distanceTo(f) > 0.05) continue;
      gift = g; F = f; break;
    }
    if (gift == null) { gift = toArt + Math.PI; F = new THREE.Vector3(p.x + Math.sin(gift) * 1.2, base + 0.95, p.z + Math.cos(gift) * 1.2); confine(k.plan, F, 0.45, true, null, true); }
    const ceil = R ? R.y + (R.h || 4) - 0.45 : F.y + 2.5;
    const top = new THREE.Vector3(F.x, Math.max(F.y + 0.6, Math.min(ceil, F.y + 2.6)), F.z);      // (it comes down from up under the ceiling)
    // The guard: every canvas in this room, the nearest first.
    if (this.key) {
      const arts = []; for (const q of (k.museum.rooms[G.roomId || a.room] && k.museum.rooms[G.roomId || a.room].arts) || []) if (q.mesh && !q.obj) arts.push(q);
      arts.sort((q1, q2) => Math.hypot(q1.x - p.x, q1.z - p.z) - Math.hypot(q2.x - p.x, q2.z - p.z));
      placeRoam(this.key, arts.slice(0, GUARD_MAX));
    }
    // The cameras. The gift: low, to one side, the toy and the saucer both in view, the light between them. Then behind the
    // toy as it turns to the picture, where the chase camera will take over.
    const mid = new THREE.Vector3((p.x + F.x) / 2, base + 0.45, (p.z + F.z) / 2);
    const eye = this._view(k, G, mid, F, top, gift, base, G.roomId || a.room);
    const look = mid.clone().setY(base + 0.62);
    const back = new THREE.Vector3(p.x - Math.sin(toArt) * 1.9, base + 0.85, p.z - Math.cos(toArt) * 1.9); confine(k.plan, back, 0.15, true, null, true);
    const backLook = new THREE.Vector3(p.x + Math.sin(toArt) * 3, Math.min(a.y, base + 1.2), p.z + Math.cos(toArt) * 3);
    const cam = G.camera, l0 = cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(4).add(cam.position);
    this.run = {
      T: 0, beat: 'turn', calm, L, fired: {}, skip: null, p, F, top, y0, py: v.pos.y, base, yaw0: v.yaw, yawG: gift, yaw1: toArt, drone,
      c0: cam.position.clone(), l0, fov0: cam.fov, eye, look, back, backLook, white: G.lamp ? G.lamp.color.clone() : new THREE.Color(1, 1, 1),
      lampOn: !!G.lampOn, pos: top.clone(), eyeObj: { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: cam.fov }, row: null, card: false,
    };
    this._row(k, p, eye, base + 0.35);
    this.held = k.hold(() => {});
    v.vel.set(0, 0, 0);
    G.cutscene = inp => { if (this.run && this.run.T > 0.5 && (inp.took('pause') || inp.took('back'))) this.skip(); inp.queue.clear(); };
    const gd = features.find(f => f.id === 'guards'); if (gd) { this.gdHold = gd; gd.grace = Math.max(gd.grace || 0, G.t + 1e6); }      // (no robot takes the toy in the middle of this)
    document.body.classList.add('gcine'); this.skipEl.hidden = false;
    this.wl.hide(); this.scan = null; this.drain = null; this.after = null;
    return true;
  },
  // The gift's camera: low (half a metre up), 1.45 to 2.4 m from between the toy and the saucer, a clear line to them; and
  // from where no picture in the room lies behind the saucer on the screen, anywhere on its way down (its hull goes through
  // the kit's guard, and a picture behind it would cut it out). Side-on first; then round the compass.
  _view(k, G, mid, F, top, gift, base, rid) {
    const cam = this.vcam || (this.vcam = new THREE.PerspectiveCamera(52, 16 / 9, 0.05, 200)), arts = ((k.museum.rooms[rid] && k.museum.rooms[rid].arts) || []).filter(q => q.mesh && !q.obj);
    cam.aspect = G.camera.aspect || 16 / 9; cam.updateProjectionMatrix();
    const box = (pts) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of pts) { const v = this.v1.copy(q).project(cam); if (v.z > 1) return null; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1]; };
    const sx = Math.cos(gift) * 0.45, sz = -Math.sin(gift) * 0.45, saucer = [];
    for (const h of [0, 0.5, 1].map(f => F.y + (top.y - F.y) * f)) for (const [dx, dz, dy] of [[sx, sz, 0.18], [-sx, -sz, 0.18], [sx, sz, -0.12], [-sx, -sz, -0.12], [0, 0, 0.2]]) saucer.push(new THREE.Vector3(F.x + dx, h + dy, F.z + dz));
    const offs = [Math.PI / 2, -Math.PI / 2, Math.PI * 0.35, -Math.PI * 0.35, Math.PI * 0.65, -Math.PI * 0.65, Math.PI * 0.15, -Math.PI * 0.15, Math.PI * 0.85, -Math.PI * 0.85, 0, Math.PI];
    let fallback = null;
    for (const off of offs) for (const dist of [2.0, 1.7, 2.4, 1.45]) {
      const g = gift + off, at = new THREE.Vector3(mid.x + Math.sin(g) * dist, base + 0.5, mid.z + Math.cos(g) * dist);
      if (!this._clear(k, mid, at, base + 0.5)) continue;
      if (!fallback) fallback = at;
      cam.position.copy(at); cam.lookAt(mid.x, base + 0.62, mid.z); cam.updateMatrixWorld();
      const S = box(saucer); if (!S) continue;
      let hit = false;
      for (const q of arts) {
        const hw = q.w / 2, hh = q.h / 2, tx = q.nz, tz = -q.nx;
        const B = box([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => new THREE.Vector3(q.x + tx * hw * u, q.y + hh * v, q.z + tz * hw * u)));
        if (B && B[0] < S[1] && B[1] > S[0] && B[2] < S[3] && B[3] > S[2]) { hit = true; break; }
      }
      if (!hit) return at;
    }
    if (fallback) return fallback;
    const at = new THREE.Vector3(mid.x - Math.sin(gift) * 2, base + 0.6, mid.z - Math.cos(gift) * 2); confine(k.plan, at, 0.12, true, null, true); return at;
  },
  // The row of twenty slots: over the toy in the saucer's light, a little towards the camera, square to it; the numerals of
  // the works already awake lit in it from the first (the Turner: the saucer's own, No. 1), and the first slot picked out a
  // moment after it is drawn: one of twenty.
  _row(k, p, eye, lift) {
    const P = this.proj, U = P.material.uniforms, G = k.G, n = Math.min(ROOM, G.twenty ? G.twenty.count : 0);
    for (const t of [U.uA.value, U.uB.value]) if (t) t.dispose();
    const A = rowCanvas(0), B = rowCanvas(n);
    U.uA.value = new THREE.CanvasTexture(A.canvas); U.uB.value = new THREE.CanvasTexture(B.canvas);
    const W = A.canvas.width, H = A.canvas.height, h = SLOT * H / A.cell, w = h * W / H;
    U.uS1.value.set(4 / W, (4 + A.cell) / W);
    const dx = eye.x - p.x, dz = eye.z - p.z, d = Math.hypot(dx, dz) || 1;
    P.position.set(p.x + dx / d * 0.3, lift + 0.42, p.z + dz / d * 0.3); P.rotation.set(0, Math.atan2(dx, dz), 0); P.scale.set(w, h, 1); P.updateMatrixWorld();
    this.run.row = { n, drawn: false };
    U.uP.value = 0; U.uK.value = 0; U.uLit.value = 1; U.uHi.value = 0;
  },
  // The row this frame: drawn out (its first slot lit already), the first picked out, faded with the scene.
  _rowStep(k, t) {
    const r = this.run, R = r.row, P = this.proj, U = P.material.uniforms; if (!R) return;
    const K = ease(span(t, T.row, T.row + 0.25)) * (1 - ease(span(t, T.rise[0], T.rise[0] + 1.0)));
    P.visible = K > 0.001; U.uK.value = K; U.uTime.value = this.t;
    U.uP.value = r.calm ? (t >= T.row ? 1.05 : 0) : span(t, T.row, T.row + T.rowIn) * 1.05;
    U.uHi.value = R.n ? (r.calm ? ease(span(t, T.hi, T.hi + 0.8)) : ease(span(t, T.hi, T.hi + 0.3)) * (0.75 + 0.25 * Math.cos((t - T.hi) * 5))) : 0;
    this._once('hi', T.hi, () => {
      if (R.n) { const Pr = this.probe; if (Pr && Pr._note) Pr._note(4, { gain: 0.03, dur: 0.8 }); }
      if (this.capEl) { this.capEl.textContent = 'Twenty to wake.'; this.capEl.classList.add('on'); }
    });
    if (t >= T.row + T.rowIn) R.drawn = true;
  },
  // Is the straight line from the toy to the camera clear of walls (sampled every 0.3 m)?
  _clear(k, p, at, y) {
    const n = Math.ceil(p.distanceTo(at) / 0.3), q = this.v3;
    for (let i = 1; i <= n; i++) {
      const f = i / n; q.set(p.x + (at.x - p.x) * f, y, p.z + (at.z - p.z) * f); const x = q.x, z = q.z;
      confine(k.plan, q, i === n ? 0.18 : 0.1, true, null, true);
      if (Math.abs(q.x - x) + Math.abs(q.z - z) > 0.01) return false;
    }
    return true;
  },
  _ui() {
    if (this.skipEl) return;
    const stl = document.createElement('style'); stl.textContent = CSS; document.head.append(stl);
    const b = this.skipEl = document.createElement('button'); b.id = 'gskip'; b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.textContent = 'Skip';
    // (No preventDefault on the pointerdown: it would cancel the focus a click gives, and in itch's frame the keys would never arrive.)
    b.addEventListener('pointerdown', () => this.skip());
    (document.getElementById('hud') || document.body).append(b);
    const f = this.fadeEl = document.createElement('div'); f.id = 'gfade'; document.body.append(f);
    const c = this.capEl = document.createElement('div'); c.id = 'gcap'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); document.body.append(c);
    const d = this.cardEl = document.createElement('div'); d.id = 'gcard'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
    d.innerHTML = '<div class="t">THE GREEN LAMP</div><div class="s"></div>'; document.body.append(d);
  },
  skip() { const r = this.run; if (!r || r.skip != null) return false; r.skip = 0; if (this.fadeEl) this.fadeEl.style.opacity = '1'; return true; },
  // The card: what has been given, and how to use it, with the button named for what is in your hands. (Shown at the end of
  // the scene, skipped or not, and for a few seconds after it, over the toy facing the picture with the prompt up.)
  _card(on) {
    const el = this.cardEl; if (!el) return;
    if (on) { const key = this._key(); el.querySelector('.s').innerHTML = `<kbd>${key}</kbd> held · scan`; el.classList.add('on'); clearTimeout(this.cardT); this.cardT = setTimeout(() => el.classList.remove('on'), 4200); }
    else { clearTimeout(this.cardT); el.classList.remove('on'); }
  },
  // (a test aid: given at once, with no scene)
  give(k) { if (this.run) return this.skip(); st = { given: true, at: Math.round((k.G.tm && k.G.tm.play) || 0) }; save(); return true; },

  // ---------------------------------------------------------------- each frame of it
  _once(key, at, fn) { const r = this.run; if (r.T >= at && !r.fired[key]) { r.fired[key] = true; fn(); } },
  _play(dt, k) {
    const r = this.run, G = k.G, v = G.vehicle, wl = this.wl; if (G.greenlamp.rate) dt *= G.greenlamp.rate;
    r.T += dt;
    if (r.skip != null && (r.skip += dt) > 0.24) return this._end(k);
    const t = r.T, calm = r.calm;
    r.beat = t < T.come[1] ? 'come' : t < T.flare ? 'pour' : t < T.hi ? 'green' : t < T.rise[0] ? 'twenty' : t < T.card ? 'rise' : 'card';
    // the saucer: down slowly in front of the toy, hovering there while it gives, and up and away
    const pos = r.pos, F = r.F;
    if (t < T.rise[0]) { pos.lerpVectors(r.top, F, ease(span(t, T.come[0], T.come[1]))); pos.y += Math.sin(t * 1.9) * 0.02 * span(t, T.come[1] - 0.5, T.come[1]); }
    else { const q = span(t, T.rise[0], T.rise[1]); pos.copy(F); pos.y += (r.top.y - F.y + 1.5) * q * q; }
    const glow = 0.3 + 0.5 * ease(span(t, T.pour[0], T.pour[0] + 0.5)) * (1 - ease(span(t, T.pour[1], T.pour[1] + 0.5)));
    if (t < T.rise[1]) this._saucer(dt, pos, r.p, r.base, glow * span(t, T.come[0], T.come[0] + 0.8) * (1 - span(t, T.rise[0], T.rise[1])), 0);
    else this._hideSaucer();
    this.hum.set(t < T.rise[1] ? 0.016 * span(t, 0, 0.8) * (1 - span(t, T.rise[0], T.rise[1])) : 0);
    this._once('hello', T.come[0] + 0.2, () => { const P = this.probe; if (P && P._note) { P._note(0, { gain: 0.02, dur: 0.5 }); P._note(1, { gain: 0.02, dur: 0.5, at: 0.3 }); } });
    // the toy: turns to the open room to receive it; then to the picture
    const yawA = r.yaw0 + wrap(r.yawG - r.yaw0) * ease(span(t, T.turn[0], T.turn[1]));
    v.yaw = yawA + wrap(r.yaw1 - yawA) * ease(span(t, T.face[0], T.face[1]));
    v.pos.y = r.py; v.vel.set(0, 0, 0); if (v.speed !== undefined) v.speed = 0; v.sync(0);
    // the light pours from the saucer into the headlamps (the entrance hall's beam, src/wakelight.js), the lamps glow with it,
    // and flare green
    const lamp = G.lamp, lampAt = v.group.localToWorld(this.v4.copy(lamp ? lamp.position : this.v4.set(0, 0.14, 0.2)));
    const pour = ease(span(t, T.pour[0], T.pour[0] + WAKE.beamIn)) * (1 - ease(span(t, T.pour[1], T.pour[1] + WAKE.beamIn)));
    if (pour > 0.002) { const from = this.v1.copy(pos); from.y -= 0.088; wl.aim(from, lampAt, pour); wl.spot.scale.setScalar(0.09 + 0.12 * ease(span(t, T.pour[0], T.flare))); } else wl.aim(null, null, 0);
    if (lamp) {
      // green as the light pours in, flaring as it takes (Reduce motion: no flash, it comes up and stays); green still as the
      // toy turns to the picture; its own white again, and as it was, on or off, by the end
      const back = ease(span(t, T.card, T.end)), q = ease(span(t, T.flare - 0.6, T.flare + (calm ? 0.8 : 0.25))) * (1 - back);
      lamp.color.copy(r.white).lerp(LAMP_GREEN, q);
      ART_LAMP.value.setRGB(r.white.r / lamp.color.r, r.white.g / lamp.color.g, r.white.b / lamp.color.b);
      const flare = calm ? 0 : Math.max(0, 1 - Math.abs(t - T.flare) / 0.35) * 2.2;
      const on = 70 * ease(span(t, T.pour[0] + 0.3, T.flare)) * (1 + flare);
      lamp.intensity = t < T.pour[0] ? (r.lampOn ? 70 * (1 - 0.8 * span(t, 0, 0.6)) : 0) : on + ((r.lampOn ? 70 : 0) - on) * back;      // (dipped while the saucer comes down: the glare)
    }
    this._once('flare', T.flare, () => { this.flash = calm ? 0.3 : 1; const P = this.probe; if (P && P._call) P._call(0.16, 0.026, 12); else k.synth.chime([1568, 1976, 2349], { gap: 0.07, dur: 0.3, vol: 0.04 }); });
    this._once('rise', T.rise[0], () => { const P = this.probe; if (P && P._whoosh) P._whoosh(true, 0.025); if (this.capEl) this.capEl.classList.remove('on'); });
    this._once('card', T.card, () => { r.card = true; this._card(true); });
    this._rowStep(k, t);
    this._camera(dt, k, t);
    if (G.greenlamp.onFrame) G.greenlamp.onFrame(t);
    if (t >= T.end) this._end(k);
  },
  // The camera: from the chase across to the side of the gift, drawing in a little; then round behind the toy as it turns
  // to the picture (Reduce motion: cuts, and still).
  _camera(dt, k, t) {
    const r = this.run, e = r.eyeObj, G = k.G;
    if (r.calm) {
      const c = t < T.face[0] ? [r.eye, r.look, 52] : [r.back, r.backLook, 56];
      e.at.copy(c[0]); e.look.copy(c[1]); e.fov = c[2];
    } else {
      const into = ease(span(t, 0, 1.2)), drift = 0.1 * ease(span(t, 1.2, T.rise[0])), round = ease(span(t, T.face[0], T.face[1] + 0.3));
      const at = this.v2.copy(r.eye).lerp(r.look, drift), lk = this.v3.copy(r.look);
      at.lerp(r.back, round); lk.lerp(r.backLook, round);
      e.at.lerpVectors(r.c0, at, into); e.look.lerpVectors(r.l0, lk, into);
      e.fov = r.fov0 + (52 + 4 * round - r.fov0) * into;
    }
    G.cineEye = e;
  },

  // ---------------------------------------------------------------- it is over (played out, or skipped): everything where the end leaves it
  _end(k, quiet = false) {
    const r = this.run, G = k.G, v = G.vehicle; if (!r) return;
    this.run = null; G.cineEye = null; G.cutscene = null;
    if (this.held) { k.hold(null); this.held = null; }
    document.body.classList.remove('gcine'); if (this.skipEl) this.skipEl.hidden = true; if (this.fadeEl) this.fadeEl.style.opacity = '0';
    if (this.capEl) this.capEl.classList.remove('on');
    this._hideSaucer(); this.hum.set(0, 0.1); this.wl.hide();
    const row = r.row; if (this.proj) this.proj.visible = false;
    // the toy: down where it was, facing the work; its headlamp its own white again, on or off as it was
    v.pos.y = r.py; v.vel.set(0, 0, 0); v.yaw = r.yaw1; if (v.speed !== undefined) v.speed = 0; v.group.rotation.x = v.group.rotation.z = 0;
    if (v.kind === 'car') { v.air = false; v.airT = 0; v.vy = 0; v.rail = null; v.flip = 0; v.spin = 0; }
    v.sync(0); G.camYaw = v.yaw;
    if (G.lamp) { G.lamp.color.copy(r.white); G.lampOn = r.lampOn; G.lamp.intensity = r.lampOn ? 70 : 0; const b = document.getElementById('bLights'); if (b) b.setAttribute('aria-pressed', String(r.lampOn)); }
    ART_LAMP.value.setRGB(1, 1, 1);
    if (this.gdHold) { this.gdHold.grace = G.t + (quiet ? 20 : 8); this.gdHold = null; }
    if (quiet) { this._card(false); return; }
    if (!r.card) this._card(true);      // (skipped: the card all the same: the gift must not be missed)
    if (G.renderer && G.renderer.domElement) G.renderer.domElement.focus({ preventScroll: true });
    // the row drawn out again in the corner of the screen, where it stays (src/hud.js); and the file has its page
    if (G.loop && G.loop.settle) G.loop.settle(!!row && row.drawn && r.skip == null);
    setTimeout(() => { if (st.given) story.add('greenlamp'); }, 4300);      // (its page's toast once the card has had the screen)
  },

  // ---------------------------------------------------------------- the scan
  // E pressed in a look at a picture that can be scanned, once the saucer has been (main.js asks, as it takes the press):
  // ours to judge. Let go within HOLD seconds, a step back, as ever; held, the scan. now: the SCAN button on glass, which
  // has nothing else to mean, so the scan begins at once. Anything else, not ours.
  lookPress(k, art, now = false) {
    if (this.off || this.run || this.scan || !st.given || !this._scannable(art)) return false;
    const G = k.G, L = this.pl.lifeOf(art) || null; if ((L && L.awake) || G.state !== 'study' || !G.study || G.study.art !== art) return false;
    this.scan = { L, art, t: 0, phase: 'wait', charge: 0 };
    if (now) this._scanBegin(k, this.scan);
    return true;
  },
  _held(G) { return !!G.input && (G.input.held('look') || G.input.held('scan')); },
  _scanStep(dt, k) {
    if (k.G.greenlamp.rate && this.scan && this.scan.phase === 'scan') dt *= k.G.greenlamp.rate;      // (a test aid: the scan held still at a moment, to be photographed)
    const G = k.G, s = this.scan, wl = this.wl;
    const inLook = s && G.state === 'study' && G.study && G.study.art === s.art;
    if (s && s.phase === 'wait') {
      s.t += dt;
      if (!inLook) { this.scan = null; return; }
      if (!this._held(G)) { this.scan = null; if (G.shell && G.shell.endLook) G.shell.endLook(); return; }      // a tap: step back
      if (s.t >= HOLD) this._scanBegin(k, s); else return;
    }
    if (s && s.phase === 'scan') {
      s.t += dt;
      // let go (or the look over) before the light has closed over the top: nothing wakes. (Once it has, it is done.)
      if (!s.full && (!this._held(G) || !inLook)) { this._scanEnd(k, s, false); return this._scanStep(0, k); }
      // the climb: on the charge, at the entrance hall's pace
      if (!s.full && s.t > 0.15) s.charge = Math.min(1, s.charge + dt / (WAKE.top - WAKE.climb));
      if (s.full) s.sinceTop += dt;
      wl.frame(s.charge, s.full ? s.sinceTop : null, this.t); wl.tick(k.synth, dt, s.full ? 1 : s.charge);
      if (!s.full) this.holo.scan(s.charge);
      if (!s.full && s.charge >= 1) { if (!s.L) return this._miss(k, s); s.full = true; s.sinceTop = 0; this.holo.found(); }
      if (s.full && s.sinceTop >= WAKE.label - WAKE.top && !s.labelled) { s.labelled = true; this._label(k, s.L); }
      if (s.full && s.sinceTop >= WAKE.wake - WAKE.top) { this._scanEnd(k, s, true); this._wake(k, s.L); this.after = { L: s.L, sinceTop: s.sinceTop }; }
      return;
    }
    // after a scan: a charge let go, or one that found nothing, drains back round the frame
    const d = this.drain;
    if (d) {
      d.charge = Math.max(0, d.charge - dt / 0.6);
      wl.place(d.art, k.museum.cards); wl.frame(d.charge, null, this.t);
      if (d.charge <= 0) { this.drain = null; if (!this.after) wl.band(0, 0, 0, this.t); }
    }
    // the light round the frame of a work just woken: the label's spot, then back into the wall (as in the entrance hall)
    const A = this.after;
    if (A) {
      A.sinceTop += dt; wl.place(A.L.art, k.museum.cards); wl.frame(1, A.sinceTop, this.t);
      if (A.sinceTop > WAKE.wake - WAKE.top + WAKE.fade[1]) { this.after = null; wl.hide(); }
    }
  },
  // Held past HOLD: the scan. The light gathers round the frame (the toy is put away while you look: no beam).
  _scanBegin(k, s) {
    const G = k.G, a = s.art;
    s.phase = 'scan'; s.t = 0;
    this.drain = null; this.after = null; this.wl.place(a, k.museum.cards); this.wl.aim(null, null, 0);
    this.holo.scan(0);
    if (G.tm) G.tm.event('scan', a.work.id, { t: String(a.work.t || '').slice(0, 80), alive: s.L ? 1 : 0 });
  },
  _scanEnd(k, s, done) {
    const G = k.G;
    this.scan = null;
    if (!done) {
      this.drain = { L: s.L, art: s.art, charge: s.charge }; this.holo.cancel();
      if (G.tm) G.tm.event('scan-cancel', s.art.work.id, { charge: Math.round(s.charge * 100) / 100 });
    }
  },
  // Closed over the top of a picture with nothing asleep in it: the light drains away; the readout, NO ANOMALY DETECTED,
  // with the two low notes and a buzz (src/scanholo.js).
  _miss(k, s) {
    this.scan = null; this.drain = { L: null, art: s.art, charge: 1 };
    this.missed = s.art; this.missUntil = this.t + 3;
    this.holo.miss();
    if (k.G.tm) k.G.tm.event('scan-miss', s.art.work.id, { t: String(s.art.work.t || '').slice(0, 80) });
  },
  // The light reaches the label: the work is woken (counted, its numeral on the wall, its label's ring flaring, its
  // crystals swirling out: awoke(), below), and the label's note.
  _label(k, L) {
    this.pl.awaken(L.art, 'lamp');
    this.wl.labelNote(this.probe);
  },
  // The work wakes: the call. In the look (where a scan is) the look plays its show, as for any work awake; a look left
  // after the light had closed over the top, its show plays into the room with nobody looking.
  _wake(k, L) {
    const a = L.art, G = k.G;
    this.drain = null;
    this.wl.wakeCall(this.probe);
    if (G.study && G.study.art === a) return;
    this.pl.wake(a, true); L.lampShow = true;
    this.shows = this.shows.filter(s => s.L !== L); this.shows.push({ L, t: 0 });
  },
  // Told by the kit when a work wakes (by the lamp, or by the monkey's touch): its motes swirl and go out; it is counted.
  awoke(L, how) {
    this._mark(L, this.clock);
    this.pl.expose(L.art, true); this.pl.flare(L.art);
    // its slot in the twenty fills (src/hud.js) to the call's last note (the lamp's own waking, _label, has it already)
    if (how !== 'lamp' && st.given) { const P = this.probe; if (P && P._note) P._note(4, { gain: 0.03, dur: 0.9 }); }
    const S = this.k.G.study; if (S && S.art === L.art) { const z = document.querySelector('#label .z'); if (z) z.textContent = ''; if (this.k.G.numberLabel) this.k.G.numberLabel(L.art); }      // (woken in the middle of a look, by the monkey's touch: no longer asleep, and numbered)
    const tm = this.k.G.tm; if (tm) { tm.event('wake', L.id, { t: String(L.art.work.t || '').slice(0, 80), how, n: this.pl.wokenCount }); }
    // (the trophies: main.js keeps the most woken in one game, src/trophies.js)
    try { window.dispatchEvent(new CustomEvent('museum:wake', { detail: { id: L.id, how, n: this.pl.wokenOwn } })); } catch { /* fine */ }
  },
  // Shows woken by the lamp, playing with nobody looking: let go after a while, or when the toy has gone, or when a look
  // takes over (the look then drives it, as any look does).
  _shows(dt, k) {
    if (!this.shows.length) return;
    const G = k.G, p = G.vehicle.pos;
    this.shows = this.shows.filter(s => {
      s.t += dt;
      const a = s.L.art, far = Math.hypot(p.x - a.x, p.z - a.z) > 14 || Math.abs(p.y - a.y) > 3, looked = k.looking === a;
      if (s.t > SHOW || far || looked) { this.pl.wake(a, false); s.L.lampShow = false; return false; }
      return true;
    });
  },

  // ---------------------------------------------------------------- a new night, a new game
  reset(k) {
    if (this.off) return;
    if (this.run) this._end(k, true);
    for (const s of this.shows) { this.pl.wake(s.L.art, false); s.L.lampShow = false; }
    this.shows = []; this.after = null; this.drain = null; if (this.wl) this.wl.hide();
    this.scan = null; this.missed = null; if (this.holo) this.holo.hide();
    if (this.motes) this.motes.material.uniforms.uIdx.value = -1;
  },
  fresh(k) {
    st = { given: false, at: null }; save();
    if (this.off) return;
    this.reset(k);
    this.freeAt = 0; this.errand = null; this._card(false);
    for (const L of this.lives) this._mark(L, L.awake ? -1e5 : -1);
  },
});
