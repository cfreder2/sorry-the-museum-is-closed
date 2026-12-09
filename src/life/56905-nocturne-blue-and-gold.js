// James McNeill Whistler, Nocturne: Blue and Gold—Southampton Water (1872), Gallery 200. The word: glimmer.
//
// An inlet of the Channel at nightfall, almost nothing in it: a low dark shore across the picture a third of the way
// down, with a few masts and trees on it at the left; on the right the dark masses of big ships at anchor, "ghostly
// shapes, reduced to shadowy forms by the deepening twilight", the museum says; three or four small boats out on the
// water at the lower left, each a single dark smear with a thin line for a mast; and over everything his grey-green
// blue, laid on so thin that the canvas shows through it. The "Gold" of the title is very little: a row of small lights
// along the far shore, each with its short upright touch of reflection on the water below it; a red one by the ships;
// one on the nearest boat; and, low on the left, the moon, an orange disc cut across by level strokes, "the fragmented
// orb", with a broken touch of its orange on the water under it. The museum: "the only points of brightness come from
// the subtle reflections of lights and the fragmented orb of the moon"; the work is about "the stillness of evening",
// and he named it after music. What moves in it is light on water: a glimmer. That is the word, and the show.
//
// Look, and his water comes out from under the picture over the floor, laid in from the wall outwards in long level
// sweeps of the same thin grey-green, and on it, as it comes, the far shore at the foot of the wall, his ghost ships
// on the right and the three small boats, each one put in as a smear of the brush with its mast; a little haze lies
// along the far side. It is dusk: everything is grey-green. A ship's bell, two strokes, far off by the ships. The light
// goes, and the water and the haze go over to his blue, the boats darker in it. Then the gold: the lamps along the
// far shore come on one after another, each a small point with its reflection under it, a short upright of broken gold
// touches that shivers on the water; the ships' lights, the red one; and then the moon is on the water. From the foot
// of the wall, right under the moon in the picture, its orange comes out across the water towards you, touch by touch,
// level strokes broken and shifting, as he laid them, until it reaches nearly to your feet, with the nearest small boat
// lying dark across it. Last of all that boat's own light. While you look, that is all there is: the gold shivers, the
// boats ride, the haze drifts. Like a real moon's path, it runs to whoever is looking: from the toy's own camera it runs
// to the toy, and if the toy drives about on the water it follows, and the toy's ripples break it up.
// When you stop, the lights go out, the moon's path draws back to the wall, the boats and the ships go back into the
// dusk and the water is taken up again, sweep by sweep, into the foot of the wall.
//
// How it is made: two draw calls. (1) The water: one sheet on the floor with one shader, his sweeps from a texture of
// long level strokes painted once (src/life/whistler.js), going from his dusk grey-green to his night blue; the
// reflections of every light worked out in the shader from where the light is and where the eye is (so they are right
// from every camera: the light's own height sets where its gold lies), and the moon's path, his touches laid across the
// line from its foot to the eye. (2) Painted cards in one instanced mesh, on one sheet painted once in his manner (thin,
// soft, dragged): the far shore, two ghost ships, the three boats, the haze, the small points of the lights; and the
// shore's, the ships' and the boats' reflections, each card's twin laid onto the water along the line from the eye, so it
// hangs under its card from every height, broken by the ripples. The boats are his: a smear and a line, which is all they
// are in his picture, and the cards turn to the eye so they never go edge-on. Nothing is solid; nothing stands more than
// 0.5 m above the floor (the frame's rail is at 1.29 m), and everything within 0.4 m of the wall is under 0.45 m, so the
// guard has nothing to cut. The build goes a slice at a time (the kit's L.slices): the card sheet a cell a slice, the
// water's strokes in their own slices; on a phone both sheets are half size.
//
// What gets out (src/escape/moon.js): the moonlight on the water, a little round of his night water with the broken
// orange moon lying in it, loose in the rooms near by. While it is out the show plays without the moon: the lights come on,
// and nothing comes across the water.
//
// Sound: the water lapping, now and then a lap at the boats, and the ship's bell (two strokes) from the ships before the
// lights. With "Reduce motion and flashing" on (read as the show runs): the gold does not flicker, the shimmer and the
// ripples go at half speed and the bell is softer.
//
// What it leaves out: there are no people (the picture has none, and nobody is put in a boat or on the shore); the moon in
// the picture is never touched or copied beside it, only its light on the water; and no music is played, though he named
// it after music: the picture is quiet, and so is the show.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, rng } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { LOWMEM } from '../budget.js';
import { waterSheetJob, MOON_GLSL } from './whistler.js';

const TAU = Math.PI * 2, sm = ease.smooth;

// ---------------------------------------------------------------- the place: u along the wall from the picture's middle
// (to the viewer's right), o out from the canvas, y up from the water; metres
const WY = 0.012;                                             // the water's height above the floor
const WATER_U = 1.3, WATER_O = 1.78;                          // its half width, and how far out it comes
const MOON_X = 263 / 843;                                     // where the moon is across the picture (from his canvas)
// The cards: [cell, u, o, half width, half height, kind]  (kind: 0 the shore, 1 a ship, 2 a boat)
const SHORE = { u: -0.5, o: 0.075, hw: 0.82, hh: 0.17 };
const SHIPS = [{ cell: 'shipA', u: 0.62, o: 0.22, hw: 0.5, hh: 0.25 }, { cell: 'shipB', u: 1.04, o: 0.1, hw: 0.3, hh: 0.15 }];
const BOATS = [{ cell: 'boatA', u: -0.86, o: 0.98, hw: 0.26, hh: 0.26 }, { cell: 'boatB', u: -0.42, o: 0.62, hw: 0.19, hh: 0.19 }, { cell: 'boatC', u: 0.02, o: 0.74, hw: 0.21, hh: 0.21 }];
// The haze: [u, o, half width, half height]
const MIST = [[-1.0, 0.2, 0.46, 0.12], [-0.42, 0.3, 0.5, 0.11], [0.2, 0.17, 0.46, 0.12], [0.78, 0.36, 0.5, 0.13], [1.06, 0.2, 0.34, 0.1], [-0.72, 0.5, 0.4, 0.08], [0.36, 0.5, 0.44, 0.09], [-0.1, 0.1, 0.6, 0.14]];
// The lights: [u, y, o, red?, size, when (s)]; the shore's from the left, then the ships', and the boat's last
const LIGHTS = [
  [-1.18, 0.035, 0.085, 0, 0.016, 3.95], [-0.98, 0.052, 0.085, 0, 0.018, 4.15], [-0.79, 0.03, 0.085, 0, 0.015, 4.35], [-0.6, 0.046, 0.085, 0, 0.018, 4.55],
  [-0.39, 0.03, 0.085, 0, 0.015, 4.72], [-0.22, 0.05, 0.085, 0, 0.017, 4.9], [-0.03, 0.03, 0.09, 0, 0.015, 5.05],
  [0.3, 0.31, 0.23, 0, 0.02, 5.35], [0.5, 0.065, 0.23, 1, 0.02, 5.55], [1.1, 0.21, 0.11, 0, 0.016, 5.75],
  [0.07, 0.055, 0.75, 0, 0.011, 7.6],
];
const NL = 12;                                                // (the shader's array: one spare)
const T = { night0: 2.4, night1: 5.0, bell: 3.3, moon0: 5.7, moon1: 7.5 };
const CELLS = {                                               // where each painting is on the sheet (fractions of it), and its waterline (from its bottom)
  boatA: [0, 0, 0.25, 0.25, 0.14], boatB: [0.25, 0, 0.25, 0.25, 0.14], boatC: [0.5, 0, 0.25, 0.25, 0.14], glow: [0.75, 0, 0.25, 0.25, 0.5],
  shipA: [0, 0.25, 0.5, 0.25, 0.1], shipB: [0.5, 0.25, 0.5, 0.25, 0.1],
  shore: [0, 0.5, 1, 0.25, 0.08], mistA: [0, 0.75, 0.5, 0.25, 0.04], mistB: [0.5, 0.75, 0.5, 0.25, 0.04],
};
let TOLD = false;
// (in the Return: how much of a thing is still there, going from k seconds in over 0.8 s; and a card's show and brush)
const gone = (ret, r, k) => (ret ? 1 - sm(ramp(r, k, k + 0.8)) : 1);
const setA = (A, i, a, w) => { A[i * 2] = a; A[i * 2 + 1] = w; };

lifeFor(56905, {
  title: /^Nocturne: Blue and Gold/,
  word: 'glimmer',
  stage: { out: 1.8, half: 1.35, cam: { dist: 2.75, height: 1.6, side: 0.3, fov: 60, lookU: 0.0, lookOut: 0.6, lookH: 0.5, floorOut: 1.35 } },
  wake: 2, ret: 2.0,
  linger: { near: 3.5, max: 25 },

  // A slice at a time (the kit's L.slices): his sheet of cards a cell a slice, the water's strokes in theirs; a look that
  // comes before it is done waits, the picture still.
  build(L) {
    this.done = false; this.ready = false; this.off = 0;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;
      this.water.visible = true; this.cards.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = (h, a = 0.12) => P.near(h, a), css = (h, a = 0.08) => '#' + col(h, a).getHexString();
    const O = L.floor(0, 0), axes = new THREE.Vector4(L.tx, L.tz, L.nx, L.nz);
    this.W = (u, y, o, v = new THREE.Vector3()) => L.floor(u, o, v).setY(L.y + y);

    // ---------------------------------------------------------- his sheet of cards, a cell a slice
    const S = LOWMEM ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d', { willReadFrequently: true });
    for (const step of paintSheet(g, S)) { step(); g.getImageData(0, 0, 1, 1); yield; }      // (read back a pixel: so the cell is drawn now, in its own slice)
    const tAtlas = new THREE.CanvasTexture(cv); tAtlas.colorSpace = THREE.NoColorSpace; tAtlas.generateMipmaps = true; tAtlas.minFilter = THREE.LinearMipmapLinearFilter; tAtlas.anisotropy = 4;
    yield;
    // ---------------------------------------------------------- his water's sweeps
    const tWater = yield* waterSheetJob({ size: LOWMEM ? 256 : 512, near: h => css(h, 0.08) });
    tWater.wrapS = tWater.wrapT = THREE.RepeatWrapping; tWater.anisotropy = 4; tWater.needsUpdate = true;
    yield;

    // ---------------------------------------------------------- (1) the water
    {
      const c = [[-WATER_U - 0.15, -0.02], [WATER_U + 0.15, -0.02], [WATER_U + 0.15, WATER_O + 0.15], [-WATER_U - 0.15, WATER_O + 0.15]].map(([u, o]) => this.W(u, WY, o));
      const g2 = new THREE.BufferGeometry().setFromPoints([c[0], c[1], c[2], c[0], c[2], c[3]]);
      const u = this.wu = {
        uO: { value: O }, uAx: { value: axes }, uT: { value: 0 }, uCalm: { value: 0 }, uLay: { value: 0 }, uTake: { value: 0 }, uNight: { value: 0 },
        uMoon: { value: new THREE.Vector4((MOON_X - 0.5) * 2 * L.hw, 0, 0, 0) }, uLt: { value: Array.from({ length: NL }, () => new THREE.Vector4()) },
        uRing: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, tWater: { value: tWater },
        cNight: { value: new THREE.Vector3(0.85, 0.86, 1.05) }, cMean: { value: col('#565950', 0.1) }, uDim: { value: 0.62 }, cHazeD: { value: col('#73776c', 0.1) }, cHazeN: { value: col('#4c5960', 0.06) },
        cGold: { value: col('#e8c57a', 0.04) }, cRed: { value: col('#d8693a', 0.04) }, cMoonL: { value: col('#c4925c', 0.05) }, cMoonD: { value: col('#9a7652', 0.06) },
      };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform vec3 uO; uniform vec4 uAx; uniform float uT, uCalm, uLay, uTake, uNight; uniform vec4 uMoon, uLt[${NL}], uRing[3];
uniform sampler2D tWater; uniform float uDim; uniform vec3 cMean, cNight, cHazeD, cHazeN, cGold, cRed, cMoonL, cMoonD;
${MOON_GLSL}`)
          .replace('#include <map_fragment>', WATER_FRAG);
      };
      m.customProgramCacheKey = () => 'nocturne-water';
      this.water = new THREE.Mesh(g2, m); this.water.renderOrder = 5; L.add(this.water);
    }
    yield;

    // ---------------------------------------------------------- (2) the cards
    {
      const list = this.list = [];
      const card = (cell, u, o, hw, hh, mode, o2 = {}) => { const k = list.length; list.push({ cell, u, o, hw, hh, mode, refl: 0, add: 0, seed: (k * 0.618) % 1, roll: 0, ...o2 }); return k; };
      // the reflections first (they lie on the water, under everything that stands), then the far things, the haze, the
      // boats, and the lights' points last (added light)
      this.rShore = card('shore', SHORE.u, SHORE.o, SHORE.hw, SHORE.hh, 1, { refl: 1 });
      this.rShips = SHIPS.map(s => card(s.cell, s.u, s.o, s.hw, s.hh, 0, { refl: 1 }));
      this.rBoats = BOATS.map(s => card(s.cell, s.u, s.o, s.hw, s.hh, 0, { refl: 1 }));
      this.cShore = card('shore', SHORE.u, SHORE.o, SHORE.hw, SHORE.hh, 1);
      this.cShips = SHIPS.map(s => card(s.cell, s.u, s.o, s.hw, s.hh, 0));
      this.cMist = MIST.map(([u, o, hw, hh], i) => card(i % 2 ? 'mistB' : 'mistA', u, o, hw, hh, 0));
      this.cBoats = BOATS.map(s => card(s.cell, s.u, s.o, s.hw, s.hh, 0));
      this.cLights = LIGHTS.map(([u, y, o, red, size]) => card('glow', u, o, size * 2.8, size * 2.8, 2, { y, add: 1, red }));
      const n = list.length, base = new THREE.PlaneGeometry(2, 2), geo = new THREE.InstancedBufferGeometry();
      geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.instanceCount = n;
      const f = k => new Float32Array(n * k);
      const aP = f(3), aS = f(4), aUV = f(4), aF = f(4), aT = f(2); this.aA = f(2);
      list.forEach((c, i) => {
        const p = this.W(c.u, WY + (c.y || 0), c.o), cl = CELLS[c.cell];
        aP.set([p.x, p.y, p.z], i * 3);
        aS.set([c.hw, c.hh, 0, c.mode === 2 ? 0.5 : cl[4]], i * 4);
        aUV.set([cl[0], 1 - cl[1] - cl[3], cl[2], cl[3]], i * 4);
        aF.set([c.mode, c.refl, c.add, c.seed], i * 4);
        // how far it may turn from along the wall (the sine), so its end stays 3 cm clear of the wall's face; and how far it
        // leans back to an eye above it (only those well out from the wall lean)
        aT.set([c.mode === 0 ? Math.min(1, Math.max(0, (c.o - 0.03) / c.hw)) : 1, c.o > 0.5 ? 0.75 : 0], i * 2);
      });
      // colours: dusk and night, mixed in the shader by uNight
      this.colDusk = f(3); this.colNight = f(3);
      const put = (i, d, nn) => { const a = col(d, 0.1), b = col(nn, 0.06); this.colDusk.set([a.r, a.g, a.b], i * 3); this.colNight.set([b.r, b.g, b.b], i * 3); };
      for (const i of [this.rShore, this.cShore]) put(i, '#2f322c', '#171c1f');
      this.cShips.forEach((i, j) => put(i, j ? '#363932' : '#2b2e29', j ? '#222a2e' : '#151a1d'));
      this.rShips.forEach((i, j) => put(i, j ? '#363932' : '#2b2e29', j ? '#222a2e' : '#151a1d'));
      for (const i of [...this.cBoats, ...this.rBoats]) put(i, '#2a2d28', '#13181b');
      for (const i of this.cMist) put(i, '#6f7369', '#4b5860');
      this.cLights.forEach(i => { const c = list[i], a = col(c.red ? '#e07444' : '#f0d08a', 0.03); this.colDusk.set([a.r, a.g, a.b], i * 3); this.colNight.set([a.r, a.g, a.b], i * 3); });
      geo.setAttribute('aP', new THREE.InstancedBufferAttribute(aP, 3));
      geo.setAttribute('aS', this.aSattr = new THREE.InstancedBufferAttribute(aS, 4));
      geo.setAttribute('aUV', new THREE.InstancedBufferAttribute(aUV, 4));
      geo.setAttribute('aCd', new THREE.InstancedBufferAttribute(this.colDusk, 3));
      geo.setAttribute('aCn', new THREE.InstancedBufferAttribute(this.colNight, 3));
      geo.setAttribute('aF', new THREE.InstancedBufferAttribute(aF, 4));
      geo.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 2));
      geo.setAttribute('aA', this.aAattr = new THREE.InstancedBufferAttribute(this.aA, 2));
      this.aAattr.setUsage(THREE.DynamicDrawUsage); this.aSattr.setUsage(THREE.DynamicDrawUsage);
      const u = this.cu = { tAtlas: { value: tAtlas }, uT: { value: 0 }, uCalm: { value: 0 }, uNight: { value: 0 }, uWY: { value: L.y + WY }, uC: { value: new THREE.Vector2(O.x, O.z) }, uTx: { value: new THREE.Vector2(L.tx, L.tz) }, uNx: { value: new THREE.Vector2(L.nx, L.nz) } };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', `#include <common>
attribute vec3 aP, aCd, aCn; attribute vec4 aS, aUV, aF; attribute vec2 aA, aT;
uniform float uT, uCalm, uNight, uWY; uniform vec2 uTx, uNx, uC;
varying vec2 vUv, vQ; varying vec3 vCol; varying vec4 vF; varying vec2 vA;`)
          .replace('#include <begin_vertex>', CARD_VERT);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform sampler2D tAtlas; uniform float uT, uCalm;
varying vec2 vUv, vQ; varying vec3 vCol; varying vec4 vF; varying vec2 vA;
float ch(float n) { return fract(sin(n * 91.7 + 17.3) * 43758.5453); }`)
          .replace('#include <map_fragment>', CARD_FRAG)
          .replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\n  if (vF.z > 0.5) gl_FragColor.a = 0.0;');      // (the lights' points: added light)
      };
      m.customProgramCacheKey = () => 'nocturne-cards';
      this.cards = new THREE.Mesh(geo, m); this.cards.renderOrder = 6; L.add(this.cards);
    }
    // the toy's ripples: where and when the last few began
    this.rings = [[0, 0, -99], [0, 0, -99], [0, 0, -99]]; this.ringI = 0; this.ringWait = 0;
    this.hideAll();
  },

  hideAll() {
    if (this.done !== true) return;
    this.water.visible = false; this.cards.visible = false;
    this.wu.uLay.value = 0;
    this.aA.fill(0); this.aAattr.needsUpdate = true;
  },
  start(L) {
    this.off = 0; this.hideAll(); this.lastT = -1; this.lastShow = 0; this.nextLap = 1.2;
    if (!this.lapS) this.lapS = L.voice().loop({ lp: 520, hp: 110 });
  },
  back(L) { },
  end(L) { this.hideAll(); if (this.lapS) this.lapS.set(0); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play' || ph === 'linger', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }
    const st = L.t - (this.off || 0);
    if (showing) this.lastShow = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastShow || 0), calm = L.calm;
    const away = this.moonOut != null && Math.abs(this.moonOut - L.t) < 0.6;
    const wu = this.wu, cu = this.cu, A = this.aA;
    const tt = L.t;                                                   // (the water's own clock: it goes on in the Return)
    wu.uT.value = tt; cu.uT.value = tt; wu.uCalm.value = calm ? 1 : 0; cu.uCalm.value = calm ? 1 : 0;

    // ---- the water: laid in from the wall outwards, taken up again from the near edge back
    const lay = t, take = ret ? ease.inOut(ramp(r, 0.55, 1.95)) : 0;
    wu.uLay.value = lay; wu.uTake.value = take;
    const on = lay > 0.02 && take < 0.999;
    this.water.visible = on; this.cards.visible = on;
    // ---- night falls (and in the Return, dusk comes back over it as it goes)
    const night = sm(ramp(t, T.night0, T.night1)) * (ret ? 1 - 0.5 * sm(ramp(r, 0.2, 1.4)) : 1);
    wu.uNight.value = night; cu.uNight.value = night;
    // ---- the cards: the far shore, the ships, the boats, each put in left to right with one sweep of the brush; the haze
    // (plain loops and no closures: nothing is made a frame)
    const shore = ramp(t, 0.55, 1.5) * gone(ret, r, 0.9), shoreA = sm(ramp(t, 0.5, 0.9)) * gone(ret, r, 0.9);
    setA(A, this.cShore, shoreA, shore); setA(A, this.rShore, shoreA * 0.42, shore);
    for (let j = 0; j < SHIPS.length; j++) { const g = gone(ret, r, 0.7), w = ramp(t, 1.0 + 0.3 * j, 2.1 + 0.3 * j) * g, a = (j ? 0.8 : 0.95) * sm(ramp(t, 1.0 + 0.3 * j, 1.5 + 0.3 * j)) * g; setA(A, this.cShips[j], a, w); setA(A, this.rShips[j], a * 0.4, w); }
    for (let j = 0; j < BOATS.length; j++) { const t0 = 1.45 + 0.32 * j, g = gone(ret, r, 0.45 + 0.1 * j), w = ramp(t, t0, t0 + 0.55) * g, a = sm(ramp(t, t0, t0 + 0.25)) * g; setA(A, this.cBoats[j], 0.92 * a, w); setA(A, this.rBoats[j], 0.34 * a, w); }
    for (let j = 0; j < MIST.length; j++) setA(A, this.cMist[j], 0.5 * sm(ramp(t, 1.2 + 0.12 * j, 2.6 + 0.12 * j)) * gone(ret, r, 0.2), 1);
    // the boats ride: a slow roll each, out of step (a third as much with "Reduce motion")
    { const S = this.aSattr.array, k = calm ? 0.35 : 1;
      for (let j = 0; j < BOATS.length; j++) { const ro = k * (0.035 * Math.sin(tt * 0.9 + j * 2.1) + 0.015 * Math.sin(tt * 1.7 + j)); S[this.cBoats[j] * 4 + 2] = ro; S[this.rBoats[j] * 4 + 2] = ro; }
      this.aSattr.needsUpdate = true; }
    // ---- the gold: each light comes on over a third of a second, in its turn; out again in the Return, the last first
    const Lt = wu.uLt.value;
    for (let i = 0; i < NL; i++) {
      if (i >= LIGHTS.length) { Lt[i].set(0, 0, 0, 0); continue; }
      const Li = LIGHTS[i], when = Li[5];
      const k = sm(ramp(t, when, when + 0.35)) * (ret ? 1 - sm(ramp(r, 0.1 + 0.04 * (LIGHTS.length - i), 0.45 + 0.04 * (LIGHTS.length - i))) : 1);
      Lt[i].set(Li[0], Li[2], Li[1] + WY, Li[3] ? -k : k);
      setA(A, this.cLights[i], k, 1);
    }
    // ---- the moon on the water: out from the foot of the wall under the moon, touch by touch, towards the eye
    const moon = ease.inOut(ramp(t, T.moon0, T.moon1)) * (ret ? 1 - ease.inOut(ramp(r, 0.0, 1.0)) : 1);
    this.moonW = this.moonW == null ? (away ? 0 : 1) : this.moonW + ((away ? 0 : 1) - this.moonW) * Math.min(1, dt * 1.5);      // (eased: it fades, it never pops)
    wu.uMoon.value.z = moon; wu.uMoon.value.w = L.quiet ? (away ? 0 : 1) : this.moonW;
    this.aAattr.needsUpdate = true;
    // ---- the toy, on the water: its ripples
    { const v = L.k.G.vehicle, R = wu.uRing.value;
      this.ringWait = Math.max(0, this.ringWait - dt);
      if (v && on && !L.quiet) {
        const dx = v.pos.x - L.cx, dz = v.pos.z - L.cz, qu = dx * L.tx + dz * L.tz, qo = dx * L.nx + dz * L.nz, sp = Math.hypot(v.vel.x, v.vel.z);
        if (sp > 0.15 && qo > 0 && qo < WATER_O && Math.abs(qu) < WATER_U && Math.abs(v.pos.y - L.y) < 0.4 && this.ringWait <= 0) { const q = this.rings[this.ringI]; q[0] = qu; q[1] = qo; q[2] = tt; this.ringI = (this.ringI + 1) % 3; this.ringWait = 0.4; }
      }
      for (let i = 0; i < 3; i++) { const q = this.rings[i], a = tt - q[2]; R[i].set(q[0], q[1], Math.max(0, a) * (calm ? 0.3 : 0.55), a >= 0 && a < 2.4 ? 1 - a / 2.4 : 0); }
    }
    // ---- what you hear: the water lapping, a lap at the boats now and then, the ship's bell before the lights
    if (this.lapS) this.lapS.set(on ? 0.008 * clamp01(lay / 1.5) * (1 - take) : 0, 0.5);
    if (showing && !L.quiet) {
      const v = L.voice(), t1 = this.lastT;
      if (t1 >= 0 && t1 < T.bell && t >= T.bell) { const vol = calm ? 0.012 : 0.022; v.bell(1180, 0, vol, 2.6); v.bell(1180, 0.42, vol * 0.9, 2.6); }
      if (t > this.nextLap) { this.nextLap = t + 1.6 + 1.8 * L.rand(); noise(v, 0, { d: 0.35, vol: calm ? 0.004 : 0.006, lp: 650, hp: 140, attack: 0.04 }); }
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});

// ---------------------------------------------------------------- the water's shader
// st: where the pixel is on the stage (u, o); e: the eye there, and its height (from the camera drawing it, so every
// camera, the checks' and the floor's reflection's too, sees the gold where it should)
const WATER_FRAG = /* glsl */`
{
  vec2 lq = lifeP.xz - uO.xz; vec2 st = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
  vec2 eq = cameraPosition.xz - uO.xz; vec2 e = vec2(dot(eq, uAx.xy), dot(eq, uAx.zw)); float hE = max(0.05, cameraPosition.y - uO.y);
  float tt = uT * mix(1.0, 0.5, uCalm);
  // the toy's ripples: rings that push the touches about
  vec2 sq = st;
  for (int i = 0; i < 3; i++) { vec4 R = uRing[i]; if (R.w <= 0.0) continue; vec2 d = st - R.xy; float rr = length(d); float wv = sin((rr - R.z) * 70.0) * exp(-pow((rr - R.z) / 0.06, 2.0)) * R.w; sq += d / max(rr, 1e-3) * wv * 0.018; }
  // his sweeps: rows of long level strokes, laid from the wall outwards, each row left to right
  float row = floor(st.y / 0.034), hr = wh1(row * 3.7 + 1.0);
  vec4 tx = texture2D(tWater, vec2(sq.x * 0.42 + tt * 0.0035, sq.y * 0.95));
  float tr = 0.05 + st.y / ${WATER_O.toFixed(2)} * 1.15 + hr * 0.14;
  float sweep = clamp((uLay - tr) / 0.42, 0.0, 1.0);
  float laid = step((st.x + ${(WATER_U + 0.15).toFixed(2)}) / ${(2 * WATER_U + 0.3).toFixed(2)}, sweep * 1.12 + (tx.a - 0.6) * 0.12 - 0.04);
  // its edge: the sides and the near edge are the ends of his strokes, the near rows shorter, ragged
  // its outline: no rectangle. Straight along the wall (the far shore), then the sides swing in and out and round into
  // the near edge (a rounded, lobed end, no corners), and every edge is the ends of his strokes
  float ue = ${WATER_U.toFixed(2)} * (1.0 + 0.35 * (wn(vec2(st.y * 1.5, 2.0)) - 0.5)) + 0.03 * (wn(vec2(st.y * 9.0, 7.0)) - 0.5) - 0.01 * hr;
  float oe = ${(WATER_O - 0.04).toFixed(2)} - 0.35 * wn(vec2(st.x * 1.0, 5.0)) - 0.025 * wn(vec2(st.x * 9.0, 3.0));
  oe = mix(oe, -0.05, uTake) + 0.1 * uTake * (hr - 0.5);
  float y0 = 0.3 * oe, ny = max(st.y - y0, 0.0) / max(oe - y0, 0.05), nx = abs(st.x) / ue;
  float qd = pow(pow(nx, 2.4) + pow(ny, 2.2), 1.0 / 2.3);
  float de = min((1.0 - qd) * min(ue, max(oe - y0, 0.05)) * 0.7, st.y + 0.03) + (tx.a - 0.62) * 0.07;
  float alpha = smoothstep(0.0, 0.07, de) * laid;
  // his colour: the grey-green of dusk going to the blue of night; the sky's light on the far water, darker near
  vec3 c = mix(cMean, tx.rgb, 0.28) * uDim;      // (his water is a thin, nearly even wash: the sweeps only just show)
  c = mix(c, c * cNight, uNight);
  c *= mix(1.1, 0.84, smoothstep(0.0, 1.6, st.y));
  c = mix(c, mix(cHazeD, cHazeN, uNight), 0.34 * (1.0 - smoothstep(0.04, 0.55, st.y)));
  // the lights' reflections: for each, a short upright of broken gold on the water, between its foot and the eye, where
  // the light's height puts it
  vec3 gold = vec3(0.0);
  for (int i = 0; i < ${NL}; i++) {
    vec4 Lt = uLt[i]; float k = abs(Lt.w); if (k < 0.002) continue;
    vec2 F = Lt.xy; vec2 dv = e - F; float D = length(dv); vec2 dd = dv / max(D, 1e-3), nr = vec2(-dd.y, dd.x);
    vec2 q = sq - F; float a = dot(q, dd), b = dot(q, nr);
    if (abs(b) > 0.03 || a < -0.02) continue;
    float h = Lt.z, cc = D * h / (h + hE), len = 0.07 + 0.35 * h;
    float rw = floor(a / 0.016 + float(i) * 0.37), ph = tt * 1.3 + wh1(rw), pf = floor(ph);
    float pr = mix(step(0.32, wh1(rw * 1.3 + float(i) * 7.1 + pf * 0.71)), step(0.32, wh1(rw * 1.3 + float(i) * 7.1 + (pf + 1.0) * 0.71)), smoothstep(0.55, 1.0, ph - pf));      // (each touch fades from one state to the next)
    float wid = 0.006 + 0.005 * wh1(rw * 3.1 + float(i));
    float wob = 0.0025 * sin(a * 30.0 + tt * 1.6 + float(i) * 1.7);
    float s = pr * (1.0 - smoothstep(wid * 0.5, wid, abs(b - wob))) * exp(-pow((a - cc) / len, 2.0) * 1.6) * smoothstep(-0.015, 0.01, a);
    gold += (Lt.w < 0.0 ? cRed : cGold) * s * k * 0.55;
  }
  // the moon on the water: his level touches of orange across the line from its foot to the eye, thinning as they come
  float mk = uMoon.z * uMoon.w;
  if (mk > 0.001) {
    vec2 M = vec2(uMoon.x, 0.03); vec2 dv = e - M; float D = length(dv); vec2 dd = dv / max(D, 1e-3), nr = vec2(-dd.y, dd.x);
    vec2 q = sq - M; float a = dot(q, dd), b = dot(q, nr);
    float reach = max(0.2, min(D - 0.35, ${(WATER_O - 0.1).toFixed(2)}));
    float w = 0.085 + 0.06 * a;
    if (abs(b) < w * 1.8 + 0.04 && a > -0.03) {
      float front = reach * mk;
      vec2 mb = moonBars(a, b, w, 0.06, tt, 0.0);
      float env = (0.55 + 0.45 * exp(-a * 1.2)) * smoothstep(-0.03, 0.02, a) * (1.0 - smoothstep(front - 0.12, front, a));
      vec3 mc = mix(cMoonD, cMoonL, mb.y);
      c = mix(c, mc, clamp(mb.x * env * 0.75, 0.0, 1.0));
      c += cMoonD * 0.05 * exp(-b * b / (w * w * 2.2)) * env;
    }
  }
  c += gold;
  diffuseColor = vec4(c, 0.95 * alpha);
}
`;

// ---------------------------------------------------------------- the cards' shaders
// aP: the card's foot (on the water) or a light's middle; aS: half width, half height, roll, waterline (from its bottom);
// aF: how it turns (0 to the eye about the upright, 1 along the wall, 2 to the eye: a light's point), reflection, added
// light, seed; aA: how much of it shows, and how far the brush has put it in (left to right).
const CARD_VERT = /* glsl */`
  vec3 toE = cameraPosition - aP;
  vec3 X, Y = vec3(0.0, 1.0, 0.0);
  if (aF.x < 0.5) {
    // turned to the eye about the upright, but never further from along the wall than its end can go without reaching the
    // wall (aT.x, the sine of that); and leaning back to an eye above it, about its foot, so a card seen from over it is
    // not foreshortened to a sliver (aT.y: only those well out from the wall)
    vec2 h = normalize(toE.xz + vec2(1e-5, 0.0)); vec2 xd = vec2(h.y, -h.x);
    vec2 tw = uTx * sign(dot(xd, uTx) + 1e-4);
    float ang = clamp(atan(dot(xd, uNx), dot(xd, tw)), -asin(aT.x), asin(aT.x));
    xd = tw * cos(ang) + uNx * sin(ang); X = vec3(xd.x, 0.0, xd.y);
    Y = normalize(mix(Y, vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), aT.y));
  }
  else if (aF.x < 1.5) { X = vec3(uTx.x, 0.0, uTx.y); }
  else { X = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); }
  float cr = cos(aS.z), sr = sin(aS.z);
  vec3 X2 = X * cr + Y * sr, Y2 = Y * cr - X * sr;
  vec2 q = position.xy;                                  // -1..1
  vec3 P;
  if (aF.x > 1.5) P = aP + (X * q.x + Y * q.y) * aS.x;
  else { float vy = (q.y * 0.5 + 0.5) - aS.w; P = aP + X2 * q.x * aS.x + Y2 * vy * 2.0 * aS.y; }
  { float po = dot(P.xz - uC, uNx); if (po < 0.02) P.xz += uNx * (0.02 - po); }      // (and never behind the canvas's plane, whatever the eye)
  if (aF.y > 0.5) {
    // the reflection: mirrored in the water, and laid onto it along the line from the eye
    P.y = 2.0 * uWY - P.y;
    float kk = (cameraPosition.y - uWY) / max(cameraPosition.y - P.y, 1e-3);
    P = cameraPosition + (P - cameraPosition) * kk; P.y = uWY + 0.002;
  }
  vec3 transformed = P;
  vUv = aUV.xy + (q * 0.5 + 0.5) * aUV.zw; vQ = q * 0.5 + 0.5;
  vCol = mix(aCd, aCn, uNight); vF = aF; vA = aA;
  vA.x *= aF.x > 1.5 ? 1.0 : smoothstep(0.3, 0.75, length(toE.xz));      // (a boat the toy is right on top of thins away, its reflection too, rather than fill the eye)
`;
const CARD_FRAG = /* glsl */`
  vec2 uv = vUv;
  float tt = uT * mix(1.0, 0.5, uCalm);
  if (vF.y > 0.5) uv.x += sin(vQ.y * 90.0 + tt * 1.6 + vF.w * 30.0) * 0.006 * (1.0 - vQ.y);      // (the reflection, rippled)
  vec4 tx = texture2D(tAtlas, uv);
  float a = tx.a * vA.x;
  // put in with one sweep of the brush, left to right, its front ragged
  float front = vA.y * 1.3 - 0.15 + 0.12 * (ch(floor(vQ.y * 36.0) + vF.w * 13.0) - 0.5);
  a *= 1.0 - smoothstep(front - 0.14, front, vQ.x);
  vec3 c = vCol * tx.rgb;
  if (vF.y > 0.5) a *= (0.6 + 0.4 * smoothstep(-0.4, 0.7, sin(vQ.y * 150.0 + tt * 1.2 + vF.w * 9.0))) * (1.0 - 0.75 * smoothstep(0.1, 0.9, vQ.y));      // (broken by the ripples, and fainter the further it hangs from the waterline)
  if (vF.z > 0.5) c *= 0.95 * (1.0 + 0.12 * (1.0 - uCalm) * sin(tt * 6.0 + vF.w * 40.0));      // (a light's point: a faint flicker, none with "Reduce motion")
  diffuseColor = vec4(c, a);
`;

// ---------------------------------------------------------------- his sheet of cards, painted once
// White paint on nothing: its light and dark are the paint's own, and the card's colour is put on it in the shader. Every
// mark is laid as he laid his: thin, a broad soft brush dragged, a few bristles' lines in it, edges lost. Each step is one
// cell (a slice of the build).
function paintSheet(g, S) {
  const R = rng(56905), r = () => R();
  const px = f => f * S;
  // a dragged stroke of a broad soft brush from (x0, y0) to (x1, y1) (sheet pixels), w wide; lum its light
  const drag = (x0, y0, x1, y1, w, alpha, lum = 255, n = 9, dry = 0.3) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const s = (i / Math.max(1, n - 1) - 0.5) * w, e = Math.pow(Math.abs(s) / (w * 0.5 + 1e-3), 2), v = Math.round(lum * (0.8 + 0.2 * r()));
      const a0 = (e * 0.18 + r() * dry * 0.4), a1 = 1 - (e * 0.22 + r() * dry);
      g.strokeStyle = `rgba(${v},${v},${v},${alpha * (0.45 + 0.55 * r()) * (1 - 0.6 * e)})`;
      g.lineWidth = Math.max(1, w / n * (1.3 + r()));
      g.beginPath(); g.moveTo(x0 + dx * a0 + nx * s, y0 + dy * a0 + ny * s);
      g.quadraticCurveTo(x0 + dx * 0.5 + nx * (s + (r() - 0.5) * w * 0.15), y0 + dy * 0.5 + ny * (s + (r() - 0.5) * w * 0.15), x0 + dx * a1 + nx * s, y0 + dy * a1 + ny * s);
      g.stroke();
    }
  };
  // a soft blot (a scumble of dabs), for the masses
  const blot = (x, y, rx, ry, alpha, lum = 255, n = 14) => {
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), cx = x + Math.cos(a) * d * rx * 0.7, cy = y + Math.sin(a) * d * ry * 0.7, rr = (0.35 + 0.4 * r()) * Math.max(rx, ry) * 0.6;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr), v = Math.round(lum * (0.82 + 0.18 * r()));
      gr.addColorStop(0, `rgba(${v},${v},${v},${alpha * (0.5 + 0.5 * r())})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.save(); g.translate(cx, cy); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-cx, -cy); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill(); g.restore();
    }
  };
  // a thin line, his mast or spar: a fine brush, a little broken
  const line = (x0, y0, x1, y1, w, alpha, lum = 255) => {
    const n = 6;
    for (let i = 0; i < n; i++) {
      if (r() < 0.18) continue;
      const a = i / n, b = (i + 1) / n;
      g.strokeStyle = `rgba(${lum},${lum},${lum},${alpha * (0.6 + 0.4 * r())})`; g.lineWidth = w * (0.8 + 0.4 * r()); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * b + (r() - 0.5) * w * 0.4, y0 + (y1 - y0) * b); g.stroke();
    }
  };
  // the dark mass of a ship's top hamper, rigging and furled canvas: level drags laid one over another, each shorter than
  // the one under it, so it thins upwards into the dark (no dabs: a round touch there read as a cluster of spots)
  const mass = (cx, base, w, h, alpha) => {
    for (let i = 0; i < 14; i++) { const q = i / 13, ww = w * (1 - 0.7 * q) * (0.75 + 0.25 * r()), yy = base - h * q * (0.85 + 0.15 * r()), xx = cx + (r() - 0.5) * w * 0.15; drag(xx - ww / 2, yy, xx + ww / 2, yy + (r() - 0.5) * 3, h * 0.1, alpha * (1 - 0.5 * q), 230, 8, 0.6); }
  };
  const cell = (key, fn) => () => {
    const [cx, cy, cw, chh, foot] = CELLS[key], x0 = px(cx), y0 = px(cy), w = px(cw), h = px(chh), wl = y0 + h * (1 - foot);      // wl: the waterline
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); fn(x0, y0, w, h, wl); g.restore();
  };
  const k = S / 1024;                                                              // (strokes in sheet pixels, at either size)
  return [
    // his long low boat at the left: one dragged smear, thicker in the middle, its mast a fine line leaning a little
    cell('boatA', (x, y, w, h, wl) => {
      blot(x + w * 0.5, wl - h * 0.05, w * 0.34, h * 0.045, 0.7, 235, 16);
      drag(x + w * 0.06, wl - h * 0.045, x + w * 0.94, wl - h * 0.065, h * 0.12, 0.95, 245, 14, 0.35);
      drag(x + w * 0.18, wl - h * 0.02, x + w * 0.8, wl - h * 0.03, h * 0.05, 0.8, 200, 8, 0.3);
      blot(x + w * 0.5, wl - h * 0.045, w * 0.3, h * 0.035, 0.5, 220, 10);
      line(x + w * 0.44, wl - h * 0.08, x + w * 0.415, y + h * 0.12, 4.8 * k, 0.65, 235);
    }),
    // the smaller one, tipped (in his picture it lies askew), a short stubby smear with its mast
    cell('boatB', (x, y, w, h, wl) => {
      blot(x + w * 0.5, wl - h * 0.06, w * 0.3, h * 0.05, 0.7, 235, 14);
      drag(x + w * 0.12, wl - h * 0.03, x + w * 0.88, wl - h * 0.11, h * 0.13, 0.95, 245, 14, 0.4);
      blot(x + w * 0.55, wl - h * 0.07, w * 0.2, h * 0.05, 0.55, 225, 10);
      line(x + w * 0.6, wl - h * 0.1, x + w * 0.63, y + h * 0.2, 4.4 * k, 0.55, 235);
    }),
    // the nearest, low and level, a little cabin's hump at its stern (its light is put on in the room)
    cell('boatC', (x, y, w, h, wl) => {
      blot(x + w * 0.5, wl - h * 0.045, w * 0.34, h * 0.04, 0.7, 235, 16);
      drag(x + w * 0.08, wl - h * 0.045, x + w * 0.92, wl - h * 0.05, h * 0.11, 0.95, 245, 14, 0.3);
      drag(x + w * 0.58, wl - h * 0.075, x + w * 0.82, wl - h * 0.07, h * 0.06, 0.8, 230, 7, 0.4);
      line(x + w * 0.34, wl - h * 0.06, x + w * 0.35, y + h * 0.16, 4.4 * k, 0.6, 235);
    }),
    // a light's point: small, warm, a little taller than wide, as his are (a dab, with a breath of glow about it)
    cell('glow', (x, y, w, h) => {
      const cx = x + w / 2, cy = y + h / 2;
      let gr = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5); gr.addColorStop(0, 'rgba(255,255,255,0.14)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.035)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.save(); g.translate(cx, cy); g.scale(0.62, 1);
      gr = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w * 0.16, 0, TAU); g.fill(); g.restore();
    }),
    // the great ship: a long dark hull, the mass of her hamper over it, three masts going up into the dark, a yard or two
    cell('shipA', (x, y, w, h, wl) => {
      blot(x + w * 0.5, wl - h * 0.08, w * 0.42, h * 0.07, 0.75, 235, 24);
      drag(x + w * 0.04, wl - h * 0.05, x + w * 0.96, wl - h * 0.07, h * 0.14, 0.95, 240, 16, 0.25);
      drag(x + w * 0.1, wl - h * 0.12, x + w * 0.9, wl - h * 0.13, h * 0.08, 0.6, 225, 10, 0.4);
      // the mass of her: rigging, furled canvas, the dark between her masts, thinning upwards
      mass(x + w * 0.5, wl - h * 0.12, w * 0.74, h * 0.5, 0.2);
      for (const [mx, top] of [[0.28, 0.06], [0.5, 0.03], [0.7, 0.1]]) {
        line(x + w * mx, wl - h * 0.12, x + w * (mx - 0.005), y + h * top, 5.2 * k, 0.6, 235);
        for (const yy of [0.25, 0.42]) if (r() < 0.75) line(x + w * (mx - 0.05), y + h * (top + yy), x + w * (mx + 0.05), y + h * (top + yy + 0.01), 1.8 * k, 0.35, 230);
      }
      line(x + w * 0.5, y + h * 0.05, x + w * 0.93, wl - h * 0.14, 1.4 * k, 0.2, 230);
      line(x + w * 0.28, y + h * 0.08, x + w * 0.05, wl - h * 0.12, 1.4 * k, 0.2, 230);
    }),
    // the far ship, fainter: three bare masts over a lower mass
    cell('shipB', (x, y, w, h, wl) => {
      blot(x + w * 0.5, wl - h * 0.06, w * 0.4, h * 0.05, 0.6, 235, 20);
      drag(x + w * 0.06, wl - h * 0.04, x + w * 0.94, wl - h * 0.05, h * 0.12, 0.9, 240, 14, 0.3);
      drag(x + w * 0.3, wl - h * 0.12, x + w * 0.7, wl - h * 0.12, h * 0.07, 0.5, 225, 8, 0.4);
      line(x + w * 0.5, wl - h * 0.1, x + w * 0.505, y + h * 0.1, 4.4 * k, 0.5, 235);
      line(x + w * 0.3, wl - h * 0.1, x + w * 0.29, y + h * 0.14, 4.4 * k, 0.5, 235);
      line(x + w * 0.72, wl - h * 0.1, x + w * 0.72, y + h * 0.2, 4.4 * k, 0.5, 235);
      mass(x + w * 0.5, wl - h * 0.1, w * 0.6, h * 0.34, 0.16);
    }),
    // the far shore: a low dark band, heavier at the left, with the few things that stand up on it (trees, masts, a
    // chimney), going thin and pale towards the right, its foot lost in the haze
    cell('shore', (x, y, w, h, wl) => {
      for (let i = 0; i < 9; i++) {
        const y1 = wl - h * (0.05 + 0.1 * r()), x0 = x + w * (0.0 + 0.05 * r()), x1 = x + w * (0.72 + 0.26 * r());
        drag(x0, y1, x1, y1 + (r() - 0.5) * h * 0.04, h * (0.08 + 0.06 * r()), 0.5 + 0.25 * r(), 235, 10, 0.4);
      }
      // it thins to the right
      g.save(); g.globalCompositeOperation = 'destination-out';
      const gr = g.createLinearGradient(x + w * 0.55, 0, x + w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.9)');
      g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore();
      // trees and the things that stand up, at the left
      for (const [tx, th, kind] of [[0.06, 0.32, 0], [0.11, 0.24, 0], [0.2, 0.42, 1], [0.27, 0.2, 0], [0.33, 0.38, 1], [0.41, 0.26, 2], [0.5, 0.18, 0], [0.58, 0.3, 1], [0.66, 0.14, 0]]) {
        if (kind === 0) for (let j = 0; j < 4; j++) { const xx = x + w * (tx + (r() - 0.5) * 0.02); drag(xx, wl - h * 0.08, xx + (r() - 0.5) * w * 0.006, wl - h * (0.1 + th * (0.6 + 0.4 * r())), w * (0.01 + 0.008 * r()), 0.4, 230, 5, 0.5); }
        else if (kind === 1) line(x + w * tx, wl - h * 0.1, x + w * (tx - 0.002), wl - h * (0.1 + th), 2.0 * k, 0.5, 230);
        else drag(x + w * tx, wl - h * 0.1, x + w * tx, wl - h * (0.1 + th), w * 0.008, 0.45, 230, 5, 0.2);
      }
      // its foot lost in the haze
      g.save(); g.globalCompositeOperation = 'destination-out';
      const gf = g.createLinearGradient(0, wl - h * 0.06, 0, wl + 2); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,0.65)');
      g.fillStyle = gf; g.fillRect(x, wl - h * 0.06, w, h); g.restore();
    }),
    // the haze: thin level wisps, thickest low, gone above
    cell('mistA', (x, y, w, h, wl) => {
      for (let i = 0; i < 16; i++) { const yy = wl - h * Math.pow(r(), 1.6) * 0.7, x0 = x + w * (0.05 + 0.25 * r()), x1 = x + w * (0.7 + 0.25 * r()); drag(x0, yy, x1, yy + (r() - 0.5) * 4 * k, h * (0.06 + 0.1 * r()), 0.12 + 0.1 * r(), 250, 8, 0.5); }
      edgesOut(g, x, y, w, h, wl);
    }),
    cell('mistB', (x, y, w, h, wl) => {
      for (let i = 0; i < 14; i++) { const yy = wl - h * Math.pow(r(), 1.4) * 0.6, x0 = x + w * (0.02 + 0.3 * r()), x1 = x + w * (0.6 + 0.35 * r()); drag(x0, yy, x1, yy + (r() - 0.5) * 4 * k, h * (0.05 + 0.12 * r()), 0.1 + 0.1 * r(), 250, 8, 0.5); }
      edgesOut(g, x, y, w, h, wl);
    }),
  ];
}
// (a wisp's ends and its foot go to nothing: no straight edge where it stands on the water)
function edgesOut(g, x, y, w, h, wl) {
  g.save(); g.globalCompositeOperation = 'destination-out';
  let gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.18, 'rgba(0,0,0,0)'); gr.addColorStop(0.82, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  gr = g.createLinearGradient(0, wl - h * 0.12, 0, wl); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(x, wl - h * 0.12, w, h * 0.2); g.restore();
}
