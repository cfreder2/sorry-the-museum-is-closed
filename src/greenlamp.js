// The green lamp: how the living works are woken.
//
// Every living work (src/paintlife.js, one show each in src/life/) starts the game asleep, and a sleeping one gives
// itself away: green motes rising round its frame on the wall, plain to see across a room, the green the saucer left on
// the Turner in the entrance hall (src/entry.js). A tap of E on it shows the picture as any picture is shown, still, and
// the label says it is asleep.
//
//   * The first time the toy comes near a sparkling work (in its room, about 6 m off, in sight) and is free (not in a
//     race, the heist, a cutscene, a robot's grip, a look), the saucer comes in by the nearest doorway (a saucer of the
//     probe's own make, src/probe.js buildProbe: the same craft, the same green), takes the toy up in its beam, and gives
//     its headlamp the green. Nine seconds, skippable as the entrance hall's is (the button; Esc or P; a pad's B or Menu),
//     with one caption that teaches the hold. Kept with the game ('after-hours.greenlamp'); a new game takes it away again.
//     It is the saucer the robot shot at in the entrance hall: the bolt's scorch on its rim, a lamp out (src/probe.js
//     uScar), turned to the camera as it hovers. And as the lamp turns green it says what it wants, without a word: it
//     projects a row of twenty slots in its light, over the toy, in the visitors' numerals (src/glyphs.js), the first lit
//     for the Turner it woke itself; as the scene ends the same row is drawn out in the corner of the screen, where it
//     stays (src/hud.js settle(), src/twenty.js). The craft in the base takes twenty pictures. The Green Cheese file gets
//     its page ('greenlamp', src/story.js), saying why.
//   * From then on, at a sparkling work, the look button does two things (main.js hands the press here: press()). Tapped
//     (let go within HOLD seconds), a look, as ever: it opens as the key comes up, the length of a tap later than it used
//     to. Held: the scan. The toy brakes to a stop and turns to the picture, its headlamp throws the visitors' green on it
//     (the lamp itself, turned green and aimed at the work, and a cone of light to it), and the green climbs round the
//     frame as the charge fills, FILL seconds. Let go before it is full and the beam goes out, the charge drains, nothing
//     wakes. Full, the work wakes the way the Turner does: the light closes over the top of the frame and runs down to the
//     label, the label's ring comes up bright, the motes swirl round the frame and go out, and the show plays out into the
//     room, seen from wherever the player is (paintlife's wake, the same step() a look drives). From then on it is awake
//     (src/paintlife.js awaken): a look plays its show as every look did before, and its escapee, if it has one, may get
//     out (src/escapes.js). The scan wakes the one work the look prompt was for, nothing else.
//   * The headlamp is the toy's own white one the rest of the time: L (the lights button, the pad's) switches it on and
//     off, as it always has. It is green only while it scans.
//   * The placard says so: "hold E scan the anomaly" under the look prompt, with the key in your hands; on glass a tag
//     over the LOOK button.
//   * A robot's searchlight is a pool of light of its own (src/guards.js), not this lamp: it never wakes a work, nor puts
//     one to sleep.
//
// Nothing here is drawn on a picture. The motes, the charge round the frame, the beam to the picture and the saucer's
// glows are all light added with probe.js's artSafe() (weighted by the frame's alpha, which is 0 on a canvas); the
// saucer's hull and glass go through the kit's guard (paintlife.js protectArt, on a roaming key holding the room's
// canvases). The headlamp's green does not reach a picture either: src/finish.js keepTrue lights a work in the lamp's
// white whatever its colour (ART_LAMP).
//
// What it costs: one draw call for every mote in the building (THREE.Points, a few thousand vertices moved in the shader,
// written once); while a scan is on, one for the beam and one for the charge round the frame. All are drawn by the view
// alone, not again in the floor's reflection (layer VIEW, src/visible.js). The saucer is built only when a power-up is
// near, and drawn only while it plays.
//
// For tests: G.greenlamp = { given, at, woken, busy, T, beat, scanning, target, charge, hint(art), press(art), begin(art),
// skip(), give(), rate, onFrame }.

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
import * as TX from './textures.js';

const KEY = 'after-hours.greenlamp';
const LAMP_GREEN = new THREE.Color(0.2, 1, 0.34);      // the headlamp's colour once it has been given the green (linear)
const NEAR = 6;              // how near a sparkling work brings the saucer (metres)
const HOLD = 0.22;           // the look button held this long (seconds) is a scan, not a tap (a tap is about a tenth of a second)
const FILL = 1.5;            // seconds of the scan's light to wake one (after BEAM, the toy turning to it and the lamp coming up)
const BEAM = 0.35;
const SHOW = 14;             // seconds a show woken by the lamp plays with nobody looking (then it goes back as after a look)
const MOTES = LOWMEM ? 30 : 40;      // motes round each sleeping work's frame
// The power-up, in seconds from the moment it has you.
const T = { come: 2.6, beam: 2.5, lift: 3.0, up: 5.0, green: 5.1, say: 5.6, turn: 5.2, faced: 6.6, down: 6.7, set: 7.8, off: 7.6, leave: 7.9, gone: 9.4, end: 9.6,
  row: 5.25, rowIn: 0.9, lit: 6.45 };      // the projected row: begins, takes this long to draw itself out, its first slot lit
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
.bigtext #gcap { font-size: clamp(20px, 2.6vw, 28px); }
`;

// ---------------------------------------------------------------- the motes round every sleeping work
// One THREE.Points for the whole building. Each mote knows its work (the canvas's middle, which way the wall faces, the
// frame's half size), where round the frame it starts, its own phase, pace and size; the shader does the rest. Asleep:
// it rises a hand's breadth from the sides and the top of the frame (never from the bottom, where it would rise across
// the picture), a few centimetres out from the canvas's plane, and twinkles out. The work being charged: its motes come brighter and quicker. Just
// woken (aW.y: when, on the clock uTime): they swirl round the frame, closing in on it, and go out; then nothing is drawn
// for that work. The clock runs at half speed with Reduce motion, and half the motes are left out.
function moteMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, uMinPx: { value: 3.5 }, uCalm: { value: 0 }, uIdx: { value: -1 }, uCharge: { value: 0 }, uExtra: { value: 0 }, uK: { value: 1 }, uCol: { value: new THREE.Color(0.1, 1, 0.24) } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale; uniform float uMinPx; uniform float uCalm; uniform float uIdx; uniform float uCharge; uniform float uExtra;
      attribute vec4 aF; attribute vec4 aS; attribute vec2 aW;
      varying float vA;
      // a point round the frame, l metres from its bottom left corner, going up the left side, over the top, down the
      // right and back along the bottom; d metres outside it
      vec2 round1(float l, float W, float H, float d) {
        if (l < 2.0 * H) return vec2(-W - d, -H + l);
        l -= 2.0 * H; if (l < 2.0 * W) return vec2(-W + l, H + d);
        l -= 2.0 * W; if (l < 2.0 * H) return vec2(W + d, H - l);
        l -= 2.0 * H; return vec2(W - l, -H - d);
      }
      void main() {
        vA = 0.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        if (uCalm > 0.5 && fract(aS.y * 7.13) < 0.5) return;
        float W = aF.z, H = aF.w, side = 4.0 * H + 2.0 * W, P = side + 2.0 * W;
        float me = step(abs(aW.x - uIdx), 0.5), c = me * uCharge;
        float d = 0.035 + 0.085 * fract(aS.y * 3.7), off = 0.025 + 0.045 * fract(aS.y * 5.1);      // (out from the canvas's plane: nearer the wall, the frame's soft shadow there hid them)
        vec2 q; float a, k;
        if (aW.y < -0.5 && aW.y > -2.0) {
          // asleep: rising and twinkling out, over and over
          float f = fract((uTime + me * uExtra) * (0.16 + 0.12 * aS.z) + aS.y);
          q = round1(aS.x * side, W, H, d * (1.0 - 0.4 * c));
          q.y += f * (0.4 + 0.2 * c);
          q.x += sin(f * 8.2 + aS.y * 20.0) * 0.012;
          float tw = uCalm > 0.5 ? 1.0 : 0.6 + 0.4 * sin(uTime * 6.0 + aS.y * 40.0);
          a = pow(sin(3.14159 * f), 1.2) * tw; k = (uCalm > 0.5 ? 2.6 : 3.4) + 2.0 * c;
        } else {
          // woken: round the frame, closing in, and out
          float age = uTime - aW.y; if (age > 2.8 || age < 0.0) return;
          float l = mod(aS.x * side + (0.5 + 0.5 * aS.z) * P * 0.42 * age * age, P);
          q = round1(l, W, H, mix(d, 0.025, smoothstep(0.0, 1.4, age)));
          a = smoothstep(0.0, 0.2, age) * (1.0 - smoothstep(1.7, 2.8, age)); k = 3.2;
        }
        vec3 n = vec3(aF.x, 0.0, aF.y), t = vec3(aF.y, 0.0, -aF.x);
        vec3 w = position + t * q.x + vec3(0.0, q.y, 0.0) + n * off;
        vec4 mv = modelViewMatrix * vec4(w, 1.0);
        float z = max(0.05, -mv.z); if (z > 45.0) return;
        float px = (0.07 + 0.05 * aS.w) * uScale / z;
        vA = a * k * min(1.0, px / uMinPx + 0.55);      // (a mote too small to draw is drawn at the smallest, a little fainter: across a room it is still a spark)
        gl_PointSize = max(px, uMinPx) * (1.0 + 0.6 * c);
        gl_Position = projectionMatrix * mv;
        // (its depth taken 12 cm nearer the camera, where it is drawn unchanged: the frame's mouldings and the shading round
        // them, a few centimetres off, hid most of them; a wall between rooms still does)
        vec4 nearer = projectionMatrix * (mv + vec4(0.0, 0.0, 0.12, 0.0)); gl_Position.z = nearer.z / nearer.w * gl_Position.w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; uniform float uK; varying float vA;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;
        gl_FragColor = vec4((uCol * exp(-r * 3.0) + vec3(exp(-r * 28.0)) * 0.3) * vA * uK, 1.0);      // (a saturated green, and only a touch of white at the heart: on a lit cream wall a paler one read as white)
      }`,
  }));
}

// The light that climbs round the frame as the lamp fills it, on a sheet a centimetre off the wall behind the picture
// (as src/entry.js's does for the saucer's scan): uP, how far round it has got (0 the bottom middle, 1 over the top);
// uK, how strong; then a spot that runs down to the label (uLab: where it is on the sheet, and how big; uLabK).
function surroundMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uSize: { value: new THREE.Vector2(1, 1) }, uHalf: { value: new THREE.Vector2(0.5, 0.5) }, uP: { value: 0 }, uK: { value: 0 }, uLab: { value: new THREE.Vector3() }, uLabK: { value: 0 }, uTime: { value: 0 }, uCol: { value: GREEN.clone() } },
    vertexShader: 'uniform vec2 uSize; varying vec2 vP; void main() { vP = position.xy * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform vec2 uHalf; uniform float uP; uniform float uK; uniform vec3 uLab; uniform float uLabK; uniform float uTime; uniform vec3 uCol; varying vec2 vP;
      void main() {
        vec2 q = abs(vP) - uHalf; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        float band = exp(-d * d / 0.0065) * smoothstep(-0.06, 0.0, d);
        float s = atan(abs(vP.x) / uHalf.x, -vP.y / uHalf.y) / 3.14159265;
        float lit = 1.0 - smoothstep(uP - 0.035, uP + 0.01, s);
        float head = exp(-pow((s - uP) / 0.05, 2.0)) * step(0.001, uP) * (1.0 - step(1.04, uP));
        float shimmer = 0.85 + 0.15 * sin(s * 40.0 - uTime * 5.0);
        vec2 l = vP - uLab.xy; float lab = exp(-dot(l, l) / (uLab.z * uLab.z)) * uLabK;
        gl_FragColor = vec4(uCol * (band * (lit * 0.5 * shimmer + head * 0.9) * uK + lab), 1.0);
      }`,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }));
}

// A hint of the lamp's beam in front of the toy: a soft cone from the lamp along its aim, bright near the lamp and at its
// middle, nothing at its edges or its far end.
function beamMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uCol: { value: LAMP_GREEN.clone() } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }',
    fragmentShader: /* glsl */`
      uniform float uK; uniform vec3 uCol; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float along = clamp(vUv.y, 0.0, 1.0), edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.0);
        float a = pow(1.0 - along, 1.6) * smoothstep(0.0, 0.08, along) * edge;
        gl_FragColor = vec4(uCol * a * uK, 1.0);
      }`,
    side: THREE.DoubleSide,
  }));
}

// The row the saucer projects (rowCanvas: twenty slots; uLit brings in the filled ones' numerals): drawn out from the
// left (uP), lines of light running through it, brightest at the edge being drawn.
function rowMaterial(empty, full) {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uA: { value: empty }, uB: { value: full }, uP: { value: 0 }, uK: { value: 0 }, uLit: { value: 0 }, uTime: { value: 0 }, uCol: { value: GREEN.clone() } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D uA; uniform sampler2D uB; uniform float uP; uniform float uK; uniform float uLit; uniform float uTime; uniform vec3 uCol; varying vec2 vUv;
      void main() {
        float a = mix(texture2D(uA, vUv).a, texture2D(uB, vUv).a, uLit);
        float drawn = 1.0 - smoothstep(uP - 0.03, uP, vUv.x), edge = exp(-pow((vUv.x - uP) / 0.025, 2.0)) * step(uP, 1.02);
        float lines = 0.78 + 0.22 * sin(vUv.y * 90.0 - uTime * 7.0);
        gl_FragColor = vec4(uCol * (a * drawn * lines * 1.6 + edge * (0.25 + a)) * uK, 1.0);
      }`,
    side: THREE.DoubleSide,
  }));
}

feature({
  id: 'greenlamp',

  init(k) {
    this.k = k; this.t = 0; this.clock = 0; this.run = null; this.scan = null; this.fade = null; this.drain = null; this.shows = [];
    const pl = this.pl = features.find(f => f.id === 'paintlife'), G = k.G;
    this.probe = features.find(f => f.id === 'probe');
    const me = this;
    G.greenlamp = {
      get given() { return st.given; }, get at() { return st.at; }, get woken() { return me.pl ? me.pl.wokenCount : 0; },
      get busy() { return !!me.run; }, get T() { return me.run ? me.run.T : -1; }, get beat() { return me.run ? me.run.beat : null; },
      get scanning() { return me.scan ? me.scan.phase : null; }, get target() { return me.scan ? me.scan.L.id : null; }, get charge() { return me.scan ? me.scan.charge : me.drain ? me.drain.charge : 0; },
      hint: art => me.hint(art), press: art => me.press(k, art), begin: art => me.begin(k, art), skip: () => me.skip(), give: () => me.give(k),
      rate: 0, onFrame: null,
    };
    if (!pl || !pl.lives || !pl.lives.length) { this.off = true; return; }
    this.lives = pl.lives;
    pl.onAwake = (L, how) => this.awoke(L, how);
    this._motes(k);
    // the charge round a frame, and the beam in front of the toy
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), surroundMaterial()); this.ring.renderOrder = 4; this.ring.visible = false; this.ring.frustumCulled = false; this.ring.userData.always = true; this.ring.layers.set(VIEW); k.group.add(this.ring);
    const cone = new THREE.CylinderGeometry(0.4, 0.025, 1, 24, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2);      // (narrow at the lamp, along +z)
    this.beam = new THREE.Mesh(cone, beamMaterial()); this.beam.renderOrder = 4; this.beam.visible = false; this.beam.frustumCulled = false; this.beam.userData.always = true; this.beam.layers.set(VIEW);
    this.hum = k.loop({ type: 'sine', freq: 146.8 });
    this.v1 = new THREE.Vector3(); this.v2 = new THREE.Vector3(); this.v3 = new THREE.Vector3(); this.Z = new THREE.Vector3(0, 0, 1);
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
  },
  // One work's motes: asleep (-1), swirling from `when` on the motes' clock, or gone for good (-1e5).
  _mark(L, when) {
    const W = this.wake.array, j = L.moteI; if (j == null) return;
    for (let m = 0; m < MOTES; m++) W[(j * MOTES + m) * 2 + 1] = when;
    this.wake.needsUpdate = true;
  },

  // ---------------------------------------------------------------- the label's line, as a look begins (main.js)
  hint(art) {
    if (this.off || !this.pl) return '';
    const L = this.pl.lifeOf(art); if (!L || L.awake) return '';
    return st.given ? `It is asleep. Hold ${this._key()} at it to scan the anomaly.` : 'Something is sleeping in this one.';
  },
  // The look button, by the name of what is in your hands (as main.js's prompts name it).
  _key() { const I = this.k.G.input; return I && I.pad ? 'X' : I && I.usedTouch ? 'LOOK' : 'E'; },

  // ---------------------------------------------------------------- each frame
  active() { return !this.off; },
  update(dt, k) {
    this.t += dt;
    const G = k.G, calm = !!k.museum.calm;
    if (G.camera && !G.camera.layers.isEnabled(VIEW)) G.camera.layers.enable(VIEW);      // (src/visible.js tells the view's camera to draw VIEW; with ?nocull nobody does)
    this.clock += dt * (calm ? 0.5 : 1);
    const U = this.motes.material.uniforms; U.uTime.value = this.clock; U.uCalm.value = calm ? 1 : 0;
    { const r = G.renderer, c = G.camera; if (r && c) { const h = r.getContext().drawingBufferHeight; U.uScale.value = h / (2 * Math.tan(c.fov * Math.PI / 360)); U.uMinPx.value = Math.max(3.5, Math.min(10, 5 * h / 720)); } }      // (the smallest a mote is drawn: 5 px of a 720-line picture, however far: plain across a 20 m gallery)
    if (this.run) return this._play(dt, k);
    this._shows(dt, k);
    this._prompt(k);
    if (!st.given) return this._due(dt, k);
    this._scanStep(dt, k);
  },

  // "hold E scan the anomaly", under the look prompt at a sparkling work, once the saucer has been (and over LOOK on glass).
  _prompt(k) {
    const G = k.G, f = G.facing, L = f && this.pl.lifeOf(f);
    const on = st.given && G.state === 'play' && !!L && !L.awake && !this.scan;
    if (on === this.prompted) return;
    this.prompted = on;
    const a = document.querySelector('#placard .scan'), b = document.querySelector('#bLook .scantag');
    if (a) a.hidden = !on; if (b) b.hidden = !on;
  },

  // The headlamp while it scans: from its own white (w, as it was when the scan began) to the visitors' green by q; and a
  // work is lit in the lamp's white whatever its colour (finish.js ART_LAMP).
  _lamp(G, q, w) {
    const L = G.lamp; if (!L) return;
    L.color.copy(w).lerp(LAMP_GREEN, q);
    ART_LAMP.value.setRGB(w.r / Math.max(1e-3, L.color.r), w.g / Math.max(1e-3, L.color.g), w.b / Math.max(1e-3, L.color.b));
  },
  // The beam: a cone of the green from the lamp to the middle of the picture (in the toy's own terms, as the lamp is).
  _beamTo(G, art, k) {
    const v = G.vehicle, L = G.lamp, b = this.beam; if (!v || !L) return;
    if (b.parent !== v.group) v.group.add(b);
    v.group.updateMatrixWorld();
    const to = v.group.worldToLocal(this.v1.set(art.x, art.y, art.z)), a = L.position, d = this.v2.copy(to).sub(a), len = Math.max(0.3, d.length() - 0.06);
    d.normalize();
    const r = Math.min(0.5, Math.max(art.w, art.h) * 0.3) / 0.4;      // (the cone's far end about the picture's middle, never wider than half a metre)
    b.position.copy(a); b.quaternion.setFromUnitVectors(this.Z, d); b.scale.set(r, r, len);
    b.material.uniforms.uK.value = 0.32 * k; b.visible = k > 0.01;
  },

  // Is the toy free for a scene? Not in a race, the heist, a look, a cutscene, a robot's grip, a ride, the air.
  _free(k) {
    const G = k.G, v = G.vehicle, P = G.probe, E = G.entry;
    return G.state === 'play' && !G.racing && G.mode !== 'race' && !k.plan.racing && !G.ride && !G.held && !G.study && !G.cutscene && !G.cineEye
      && !(G.heist && G.heist.active) && !(E && E.busy) && !(P && ['rise', 'come', 'pass', 'look', 'herd', 'takeoff', 'fly', 'finale'].includes(P.phase))
      && !!v && !v.air && !v.rail;
  },
  // The nearest sparkling work in the toy's room within `reach` that the toy is in front of (and, seen: on the screen).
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
  // Before the power-up: the saucer made ready when a sparkling work is about, and brought in when one is near and in sight.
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
    if (r && G.camera) for (const o of [M.group, this.pool, this.ring, this.beam, this.proj]) { const was = o.visible; o.visible = true; (G.warm ? G.warm(o) : r.compileAsync(o, G.camera, G.scene)).catch(() => {}); o.visible = was; }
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
    const G = k.G, v = G.vehicle, p = v.pos, R = k.plan.byId[G.roomId] || k.plan.byId[L.art.room], y0 = R ? R.y : L.y, a = L.art;
    this._build(k); this._ui();
    st = { given: true, at: Math.round((G.tm && G.tm.play) || 0) }; save();          // from here on it has been given: leave now and the lamp is green next time
    if (G.tm) G.tm.event('greenlamp', a.work.id, { play: st.at, room: G.roomId || a.room });
    const calm = !!(G.set && G.set.reduce) || !!k.museum.calm;
    // Where it hovers: over the toy, under the ceiling; where it comes from: the nearest doorway of the room, through it.
    const ceil = R ? R.y + (R.h || 4) - 0.4 : p.y + 3, drone = v.kind === 'drone';
    const H = new THREE.Vector3(p.x, Math.min(ceil, drone ? p.y + 1.3 : y0 + 1.45), p.z), lift = drone ? H.y - 0.95 : y0 + 0.5;
    let way;
    const doors = (R ? k.plan.doorsOf(R.id) : []).filter(d => !d.vent && !d.hidden && !d.shut && !d.out && (d.h || 2) >= 1.6 && Math.abs((d.y ?? y0) - y0) < 0.2);
    const dc = d => ({ x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2 });
    doors.sort((d1, d2) => { const c1 = dc(d1), c2 = dc(d2); return Math.hypot(c1.x - p.x, c1.z - p.z) - Math.hypot(c2.x - p.x, c2.z - p.z); });
    const door = doors.find(d => { const c = dc(d); return Math.hypot(c.x - p.x, c.z - p.z) > 2.2; }) || doors[0];
    if (door && R) {
      const c = dc(door), ax = door.along === 'x', rc = ax ? (R.x0 + R.x1) / 2 - c.x : (R.z0 + R.z1) / 2 - c.z, s = Math.sign(rc) || 1;
      const at = (o, h) => new THREE.Vector3(c.x + (ax ? o * s : 0), h, c.z + (ax ? 0 : o * s));
      const hy = Math.min(y0 + 1.1, y0 + (door.h || 2) - 0.35);
      way = [at(-3.2, hy + 0.3), at(-0.9, hy), at(0, hy), at(1.3, Math.min(H.y, hy + 0.15))];
    } else {
      // (no doorway to come in by: from the far side of the room, high)
      const fx = R ? (p.x < (R.x0 + R.x1) / 2 ? R.x1 - 1 : R.x0 + 1) : p.x + 6;
      way = [new THREE.Vector3(fx, H.y + 0.4, p.z + 0.5), new THREE.Vector3((fx + p.x) / 2, H.y + 0.2, p.z)];
    }
    way.push(H.clone());
    const path = new THREE.CatmullRomCurve3(way, false, 'centripetal'); path.arcLengthDivisions = 200;
    // The guard: every canvas in this room and the one the saucer comes through, the nearest first.
    if (this.key) {
      const rooms = [G.roomId || a.room]; if (door) rooms.push(door.a === rooms[0] ? door.b : door.a);
      const arts = []; for (const id of rooms) for (const q of (k.museum.rooms[id] && k.museum.rooms[id].arts) || []) if (q.mesh && !q.obj && !arts.includes(q)) arts.push(q);
      arts.sort((q1, q2) => Math.hypot(q1.x - p.x, q1.z - p.z) - Math.hypot(q2.x - p.x, q2.z - p.z));
      placeRoam(this.key, arts.slice(0, GUARD_MAX));
    }
    // The camera: low, beside the toy, with the doorway beyond it (the saucer comes in towards you); a clear line to the toy.
    const from = way[0], awayX = p.x - from.x, awayZ = p.z - from.z, al = Math.hypot(awayX, awayZ) || 1, base = Math.atan2(awayX / al, awayZ / al);
    let eye = null;
    for (const off of [0.55, -0.55, 0.9, -0.9, 0.25, -0.25, 1.3, -1.3, 1.9, -1.9, Math.PI]) for (const dist of [2.7, 2.1, 1.6]) {
      if (eye) break;
      const ang = base + off, at = new THREE.Vector3(p.x + Math.sin(ang) * dist, (drone ? lift : y0) + 0.55, p.z + Math.cos(ang) * dist);
      if (this._clear(k, p, at, drone ? lift : y0 + 0.55)) eye = at;
    }
    if (!eye) { eye = new THREE.Vector3(p.x - Math.sin(v.yaw) * 1.6, (drone ? lift : y0) + 0.6, p.z - Math.cos(v.yaw) * 1.6); confine(k.plan, eye, 0.12, true, null, true); }
    const look = new THREE.Vector3(p.x, (drone ? lift : y0) + 0.75, p.z);
    const cam = G.camera, l0 = cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(4).add(cam.position);
    // Which way the toy ends up facing: the sparkling work.
    const tx = a.x - p.x, tz = a.z - p.z;
    // As it hovers it turns its front (and the bolt's scorch, src/probe.js uScar) to the camera.
    const ex = eye.x - p.x, ez = eye.z - p.z, el = Math.hypot(ex, ez) || 1;
    this.run = {
      T: 0, beat: 'come', calm, L, fired: {}, skip: null, path, H, y0, lift, py: p.y, yaw0: v.yaw, yaw1: Math.atan2(tx, tz), drone,
      c0: cam.position.clone(), l0, fov0: cam.fov, eye, look, white: G.lamp ? G.lamp.color.clone() : new THREE.Color(1, 1, 1),
      lampOn: !!G.lampOn, pos: way[0].clone(), face: new THREE.Vector3(p.x + ex / el * 4, 0, p.z + ez / el * 4), eyeObj: { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: cam.fov },
      row: null,
    };
    this._row(k, p, eye, lift);
    this.held = k.hold(() => {});
    v.vel.set(0, 0, 0);
    G.cutscene = inp => { if (this.run && this.run.T > 0.5 && (inp.took('pause') || inp.took('back'))) this.skip(); inp.queue.clear(); };
    const gd = features.find(f => f.id === 'guards'); if (gd) { this.gd = gd; this.grace0 = gd.grace; gd.grace = Math.max(gd.grace || 0, G.t + 1e6); }      // (no robot takes the toy in the middle of this)
    document.body.classList.add('gcine'); this.skipEl.hidden = false;
    this.ring.visible = false; this.beam.visible = false;
    if (this.probe && this.probe._whoosh) this.probe._whoosh(false, 0.02);
    return true;
  },
  // The row of twenty slots: over the toy in the saucer's light, a little towards the camera, square to it; the numerals of
  // the works already awake (the Turner, woken by the saucer itself) lit in it a moment after it is drawn out.
  _row(k, p, eye, lift) {
    const P = this.proj, U = P.material.uniforms, G = k.G, n = Math.min(ROOM, G.twenty ? G.twenty.count : 0);
    for (const t of [U.uA.value, U.uB.value]) if (t) t.dispose();
    const A = rowCanvas(0), B = rowCanvas(n);
    U.uA.value = new THREE.CanvasTexture(A.canvas); U.uB.value = new THREE.CanvasTexture(B.canvas);
    const W = A.canvas.width, H = A.canvas.height, h = SLOT * H / A.cell, w = h * W / H;
    const dx = eye.x - p.x, dz = eye.z - p.z, d = Math.hypot(dx, dz) || 1;
    P.position.set(p.x + dx / d * 0.3, lift + 0.42, p.z + dz / d * 0.3); P.rotation.set(0, Math.atan2(dx, dz), 0); P.scale.set(w, h, 1); P.updateMatrixWorld();
    this.run.row = { n, drawn: false };
    U.uP.value = 0; U.uK.value = 0; U.uLit.value = 0;
  },
  // The row this frame: drawn out, its numerals lit, faded with the scene.
  _rowStep(k, t) {
    const r = this.run, R = r.row, P = this.proj, U = P.material.uniforms; if (!R) return;
    const K = ease(span(t, T.row, T.row + 0.25)) * (1 - 0.7 * span(t, T.gone, T.end));
    P.visible = K > 0.001; U.uK.value = K; U.uTime.value = this.t;
    U.uP.value = r.calm ? (t >= T.row ? 1.05 : 0) : span(t, T.row, T.row + T.rowIn) * 1.05;
    U.uLit.value = ease(span(t, T.lit, T.lit + 0.35));
    this._once('lit', T.lit, () => { if (R.n) { const Pr = this.probe; if (Pr && Pr._note) Pr._note(4, { gain: 0.03, dur: 0.8 }); } });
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
  },
  skip() { const r = this.run; if (!r || r.skip != null) return false; r.skip = 0; if (this.fadeEl) this.fadeEl.style.opacity = '1'; return true; },
  // (a test aid: given at once, with no scene)
  give(k) { if (this.run) return this.skip(); st = { given: true, at: Math.round((k.G.tm && k.G.tm.play) || 0) }; save(); return true; },

  // ---------------------------------------------------------------- each frame of it
  _once(key, at, fn) { const r = this.run; if (r.T >= at && !r.fired[key]) { r.fired[key] = true; fn(); } },
  _play(dt, k) {
    const r = this.run, G = k.G, v = G.vehicle; if (G.greenlamp.rate) dt *= G.greenlamp.rate;
    r.T += dt;
    if (r.skip != null && (r.skip += dt) > 0.24) return this._end(k);
    const t = r.T, calm = r.calm;
    r.beat = t < T.beam ? 'come' : t < T.green ? 'lift' : t < T.down ? 'green' : t < T.leave ? 'down' : 'leave';
    // the saucer: in by the doorway, over the toy, and away the way it came
    const pos = r.pos;
    if (t < T.leave) { r.path.getPointAt(ease(span(t, 0, T.come)), pos); if (t > T.come) pos.y += Math.sin((t - T.come) * 1.9) * 0.02; }
    else { r.path.getPointAt(1 - Math.pow(span(t, T.leave, T.gone), 1.6), pos); pos.y += 0.5 * span(t, T.leave, T.gone); }
    const beam = ease(span(t, T.beam, T.beam + 0.5)) * (1 - ease(span(t, T.off, T.off + 0.4)));
    if (t < T.gone) this._saucer(dt, pos, t < T.come - 0.3 ? r.path.getPointAt(Math.min(1, ease(span(t, 0, T.come)) + 0.05), this.v1) : (r.T > T.leave ? r.path.getPointAt(0, this.v1) : r.face), r.y0, beam, t < T.come ? 0.18 * (1 - span(t, T.come - 0.8, T.come)) : 0);
    else this._hideSaucer();
    this.hum.set(t < T.gone ? 0.016 * (1 - span(t, T.leave, T.gone)) : 0);
    this._once('hello', 0.6, () => { const P = this.probe; if (P && P._note) { P._note(0, { gain: 0.02, dur: 0.5 }); P._note(1, { gain: 0.02, dur: 0.5, at: 0.3 }); } });
    // the toy: up in the beam, turning slowly; given the green; turned to the work; set down
    const up = ease(span(t, T.lift, T.up)) * (1 - ease(span(t, T.down, T.set)));
    const y = r.py + (r.lift - r.py) * up;
    const turnK = ease(span(t, T.turn, T.faced));
    const spin = calm ? 0 : Math.sin(Math.PI * span(t, T.lift, T.turn)) * 0.9;
    v.pos.y = y; v.vel.set(0, 0, 0); v.yaw = r.yaw0 + wrap(r.yaw1 - r.yaw0) * turnK + spin * (1 - turnK);
    if (v.speed !== undefined) v.speed = 0;
    v.sync(0);
    if (!calm && up > 0.01) { v.group.rotation.z = 0.05 * Math.sin(t * 2.1) * up; v.group.rotation.x = 0.04 * Math.cos(t * 1.7) * up; }
    // the green: the lamp comes on, and its white turns to the visitors' green
    const lamp = G.lamp;
    if (lamp && t >= T.green) {
      const q = ease(span(t, T.green, T.green + (calm ? 1.2 : 0.5)));
      lamp.color.copy(r.white).lerp(LAMP_GREEN, q);
      ART_LAMP.value.setRGB(r.white.r / lamp.color.r, r.white.g / lamp.color.g, r.white.b / lamp.color.b);
      const pulse = calm ? 1 : 1 + 0.8 * Math.sin(Math.PI * span(t, T.green, T.green + 0.6));
      if (!G.lampOn) { G.lampOn = true; const b = document.getElementById('bLights'); if (b) b.setAttribute('aria-pressed', 'true'); }
      lamp.intensity = 70 * pulse * Math.min(1, span(t, T.green, T.green + 0.25) * 4);
      this._beamHint(G, q * (calm ? 1 : pulse));
    } else if (lamp && r.lampOn) lamp.intensity = 70 * (1 - span(t, 0, 0.6) * 0.8);       // (dipped while the saucer comes in: the glare down the room)
    this._once('green', T.green, () => { this.flash = 1; const P = this.probe; if (P && P._call) P._call(0.16, 0.026, 12); else k.synth.chime([1568, 1976, 2349], { gap: 0.07, dur: 0.3, vol: 0.04 }); });
    this._once('say', T.say, () => { if (this.capEl) { const key = this._key(); this.capEl.textContent = `It has given your lamp its light. Hold ${key} at a picture that glitters, and scan the anomaly.`; this.capEl.classList.add('on'); } });
    this._once('leave', T.leave, () => { const P = this.probe; if (P && P._whoosh) P._whoosh(true, 0.03); });
    this._rowStep(k, t);
    this._camera(dt, k, t);
    if (G.greenlamp.onFrame) G.greenlamp.onFrame(t);
    if (t >= T.end) this._end(k);
  },
  // the beam in front of the toy while it is given the green
  _beamHint(G, k) {
    const v = G.vehicle, L = G.lamp, b = this.beam; if (!L || !v) return;
    if (b.parent !== v.group) v.group.add(b);
    const a = L.position, d = this.v1.copy(L.target.position).sub(a).normalize();
    b.position.copy(a); b.quaternion.setFromUnitVectors(this.Z, d); b.scale.set(1, 1, 2.3);
    b.material.uniforms.uK.value = 0.16 * k; b.visible = k > 0.01;
  },
  // The camera: from the chase across to beside the toy; then still, drawing in a little (Reduce motion: a cut, and still).
  _camera(dt, k, t) {
    const r = this.run, e = r.eyeObj, G = k.G;
    const into = r.calm ? 1 : ease(span(t, 0, 1.1)), drift = r.calm ? 0 : 0.12 * ease(span(t, 1.1, T.end));
    const at = this.v2.copy(r.eye).lerp(r.look, drift);
    e.at.lerpVectors(r.c0, at, into); e.look.lerpVectors(r.l0, this.v3.copy(r.look).setY(r.look.y + 0.25 * ease(span(t, T.lift, T.up)) * (1 - ease(span(t, T.down, T.set)))), into);
    e.fov = r.fov0 + (56 - r.fov0) * into;
    G.cineEye = e;
  },

  // ---------------------------------------------------------------- it is over (played out, or skipped): everything where the end leaves it
  _end(k, quiet = false) {
    const r = this.run, G = k.G, v = G.vehicle; if (!r) return;
    this.run = null; G.cineEye = null; G.cutscene = null;
    if (this.held) { k.hold(null); this.held = null; }
    document.body.classList.remove('gcine'); if (this.skipEl) this.skipEl.hidden = true; if (this.fadeEl) this.fadeEl.style.opacity = '0';
    if (this.capEl) this.capEl.classList.remove('on');
    this._hideSaucer(); this.hum.set(0, 0.1);
    const row = r.row; if (this.proj) this.proj.visible = false;
    // the toy: down where it was, facing the work; its headlamp its own white again, on or off as it was (the green is
    // the scan's: it comes back while E is held at a sparkling work)
    v.pos.y = r.py; v.vel.set(0, 0, 0); v.yaw = r.yaw1; if (v.speed !== undefined) v.speed = 0;
    if (v.kind === 'car') { v.air = false; v.airT = 0; v.vy = 0; v.rail = null; v.flip = 0; v.spin = 0; }
    v.sync(0); G.camYaw = v.yaw;
    if (G.lamp) { G.lamp.color.copy(r.white); G.lampOn = r.lampOn; G.lamp.intensity = r.lampOn ? 70 : 0; const b = document.getElementById('bLights'); if (b) b.setAttribute('aria-pressed', String(r.lampOn)); }
    ART_LAMP.value.setRGB(1, 1, 1); this.beam.visible = false;
    if (this.gd) { this.gd.grace = G.t + (quiet ? 20 : 8); this.gd = null; }
    if (quiet) return;
    if (G.renderer && G.renderer.domElement) G.renderer.domElement.focus({ preventScroll: true });
    // the row drawn out again in the corner of the screen, where it stays (src/hud.js); and the file has its page
    if (G.loop && G.loop.settle) G.loop.settle(!!row && row.drawn && r.skip == null);
    story.add('greenlamp');
    const key = this._key();
    k.say(`Tap ${key} to look closer, as ever. Hold ${key} at a picture that glitters to scan it.`, 0.6, 7);
  },

  // ---------------------------------------------------------------- the scan
  // The look button pressed at a sparkling work, once the saucer has been (main.js asks, as it takes the press): ours to
  // judge. Let go within HOLD seconds, a look, as ever (opened as the key comes up); held, the scan. Anything else, not ours.
  press(k, art) {
    if (this.off || this.run || this.scan || !st.given) return false;
    const G = k.G, L = this.pl.lifeOf(art); if (!L || L.awake || !G.input || G.state !== 'play') return false;
    this.scan = { L, art, t: 0, phase: 'wait', charge: 0 };
    return true;
  },
  _scanStep(dt, k) {
    const G = k.G, s = this.scan, U = this.motes.material.uniforms;
    if (s && s.phase === 'wait') {
      s.t += dt;
      if (G.state !== 'play' || G.held || G.cutscene) { this.scan = null; return; }
      if (!G.input.held('look')) { this.scan = null; if (G.shell && G.shell.look) G.shell.look(s.art); return; }      // a tap: look closer
      if (s.t >= HOLD) this._scanBegin(k, s); else return;
    }
    if (s && s.phase === 'scan') {
      s.t += dt;
      const v = G.vehicle, a = s.art;
      if (!G.input.held('look') || G.state !== 'play' || G.held || G.cutscene || !v) { this._scanEnd(k, s, false); return this._scanStep(0, k); }
      // the lamp comes up green on the picture as the toy settles; then the charge
      const up = ease(span(s.t, 0, BEAM));
      this._lamp(G, up, s.white);
      if (G.lamp) { G.lamp.target.position.copy(v.group.worldToLocal(this.v3.set(a.x, a.y, a.z))); G.lamp.intensity = 70 * up; }
      this._beamTo(G, a, up);
      if (s.t > BEAM * 0.6) s.charge = Math.min(1, s.charge + dt / FILL);
      if ((this.tick = (this.tick || 0) - dt) <= 0 && s.t > BEAM * 0.6) { this.tick = 0.17; k.synth.note(700 + 1000 * s.charge, 0.05, { type: 'sine', vol: 0.011 }); }
      this._ringOn(k, a);
      const W = this.ring.material.uniforms; W.uTime.value = this.t; W.uP.value = s.charge; W.uK.value = Math.min(1, s.charge * 3 + 0.2 * up); W.uLabK.value = 0;
      U.uIdx.value = s.L.moteI; U.uCharge.value = Math.max(s.charge, 0.25 * up); U.uExtra.value += dt * 1.5 * U.uCharge.value;
      if (s.charge >= 1) { this._scanEnd(k, s, true); this._wake(k, s.L); }
      return;
    }
    // after a scan: the lamp back to its own white and its own state, the beam out; a charge let go drains back round the frame
    const f = this.fade;
    if (f) {
      f.t += dt; const q = 1 - ease(span(f.t, 0, 0.45));
      this._lamp(G, q, f.white);
      if (G.lamp) G.lamp.intensity = G.lampOn ? 70 : 70 * q;      // (L pressed in the middle of a scan counts: the switch is the player's)
      if (f.art && G.vehicle) this._beamTo(G, f.art, q); else this.beam.visible = false;
      if (f.t >= 0.45) {
        if (G.lamp) { G.lamp.color.copy(f.white); G.lamp.target.position.copy(f.aim); G.lamp.intensity = G.lampOn ? 70 : 0; }
        ART_LAMP.value.setRGB(1, 1, 1); this.beam.visible = false; this.fade = null;
      }
    }
    const d = this.drain;
    if (d) {
      d.charge = Math.max(0, d.charge - dt / 0.6);
      const W = this.ring.material.uniforms; this._ringOn(k, d.art); W.uTime.value = this.t; W.uP.value = d.charge; W.uK.value = Math.min(1, d.charge * 3); W.uLabK.value = 0;
      U.uIdx.value = d.L.moteI; U.uCharge.value = d.charge;
      if (d.charge <= 0) { this.drain = null; U.uIdx.value = -1; if (!this.after) this.ring.visible = false; }
    }
    // the light round the frame of a work just woken: over the top, down to the label, and back into the wall
    if (this.after) {
      const a = this.after; a.t += dt; const W = this.ring.material.uniforms;
      this._ringOn(k, a.L.art);
      W.uTime.value = this.t; W.uP.value = 1.0 + 0.08 * ease(span(a.t, 0, 0.3)); W.uK.value = 1 - ease(span(a.t, 0.6, 2.2));
      W.uLabK.value = 0.7 * ease(span(a.t, 0.1, 0.5)) * (1 - ease(span(a.t, 0.5, 1.4)));
      if (a.t > 2.2) { this.after = null; this.ring.visible = false; }
    }
  },
  // Held past HOLD: the scan. The toy is taken over (G.ride): it brakes to a stop (its own brakes, its own walls) and turns
  // on the spot to face the picture.
  _scanBegin(k, s) {
    const G = k.G, v = G.vehicle, a = s.art;
    s.phase = 'scan'; s.t = 0; s.white = G.lamp ? G.lamp.color.clone() : new THREE.Color(1, 1, 1); s.aim = G.lamp ? G.lamp.target.position.clone() : new THREE.Vector3(0, 0, 4); s.lampOn = !!G.lampOn;
    if (this.fade) { s.white.copy(this.fade.white); s.aim.copy(this.fade.aim); s.lampOn = this.fade.lampOn; this.fade = null; }      // (scanned again before the last one's lamp had gone back)
    this.drain = null; this.after = null;
    if (G.tm) G.tm.event('scan', a.work.id, { t: String(a.work.t || '').slice(0, 80) });
    const yaw1 = Math.atan2(a.x - v.pos.x, a.z - v.pos.z), drone = v.kind === 'drone';
    const ride = (dt) => {
      const fwd = v.vel.x * Math.sin(v.yaw) + v.vel.z * Math.cos(v.yaw), sp = Math.hypot(v.vel.x, v.vel.z);
      if (sp > 0.25) v.update(dt, drone ? { pitch: 0, roll: 0, yaw: 0, climb: 0 } : { throttle: fwd > 0.1 ? -1 : fwd < -0.1 ? 1 : 0, steer: 0 });      // (the brakes, against whichever way it is rolling)
      else { v.vel.x = v.vel.z = 0; if (v.speed !== undefined) v.speed = 0; }
      const d = wrap(yaw1 - v.yaw); v.yaw += d * Math.min(1, dt * 5);
      if (sp <= 0.25 || drone) v.sync(dt);
    };
    ride._k = k; this.ride = ride; G.ride = ride;
  },
  _scanEnd(k, s, done) {
    const G = k.G;
    this.scan = null;
    if (G.ride === this.ride) G.ride = null; this.ride = null;
    this.fade = { t: 0, white: s.white, aim: s.aim, lampOn: s.lampOn, art: s.art };
    if (!done) {
      this.drain = { L: s.L, art: s.art, charge: s.charge };
      if (G.tm) G.tm.event('scan-cancel', s.art.work.id, { charge: Math.round(s.charge * 100) / 100 });
    }
  },
  // The sheet behind a frame, put on that work.
  _ringOn(k, art) {
    const R = this.ring, W = R.material.uniforms;
    if (R.userData.art !== art) {
      R.userData.art = art;
      const m = 0.36, fw = Math.max(0.05, art.frame || 0.1), hw = art.w / 2 + fw, hh = art.h / 2 + fw;
      W.uHalf.value.set(hw, hh); W.uSize.value.set(2 * (hw + m), 2 * (hh + m));
      R.position.set(art.x - art.nx * 0.028, art.y, art.z - art.nz * 0.028); R.rotation.set(0, Math.atan2(art.nx, art.nz), 0); R.updateMatrixWorld();
      // the label: where its card is, in the sheet's own terms
      const cards = k.museum.cards; W.uLab.value.set(0, -hh - 0.2, 0.11);
      if (cards) { const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); cards.getMatrixAt(art.i, M); M.decompose(p, q, s); if (s.x > 0.01) { const l = R.worldToLocal(p); W.uLab.value.set(l.x, l.y, 0.11); } }
    }
    R.visible = true;
  },
  _wake(k, L) {
    const a = L.art;
    this.drain = null; this.after = { L, t: 0 };
    this.pl.awaken(a, 'lamp');
    const P = this.probe; if (P && P._note) { P._note(4, { gain: 0.035, dur: 0.9 }); P._call(0.2, 0.022, 12); }
    k.museum.spotlight(a, 0); k.museum.spotlight(null);      // (the picture's own lamp comes on, as when it is looked at)
    this.pl.wake(a, true); L.lampShow = true;
    this.shows = this.shows.filter(s => s.L !== L); this.shows.push({ L, t: 0 });
    if (!this.toldWake) { this.toldWake = true; k.say(`Awake. ${this._key()} at it any time, and it plays again.`, 3.5, 6); }
  },
  // Told by the kit when a work wakes (by the lamp, or by the monkey's touch): its motes swirl and go out; it is counted.
  awoke(L, how) {
    this._mark(L, this.clock);
    this.pl.flare(L.art);
    // its slot in the twenty fills (src/hud.js) to the call's last note (the lamp's own waking, _wake, has it already)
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
    this.shows = []; this.after = null; this.drain = null; if (this.ring) this.ring.visible = false;
    // (a scan, or its lamp still going back: the lamp as it was, the toy let go)
    const sc = this.scan;
    if (sc && sc.phase === 'scan') this._scanEnd(k, sc, true); else this.scan = null;
    const f = this.fade, G = k.G;
    if (f && G.lamp) { G.lamp.color.copy(f.white); G.lamp.target.position.copy(f.aim); G.lamp.intensity = G.lampOn ? 70 : 0; }
    this.fade = null; ART_LAMP.value.setRGB(1, 1, 1); if (this.beam) this.beam.visible = false;
    if (this.motes) this.motes.material.uniforms.uIdx.value = -1;
  },
  fresh(k) {
    st = { given: false, at: null }; save();
    if (this.off) return;
    this.reset(k);
    this.toldWake = false;
    for (const L of this.lives) this._mark(L, L.awake ? -1e5 : -1);
  },
});
