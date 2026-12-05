// The twenty: the craft's count, given to the player at the power-up and kept in sight from then on.
//
// The craft in the base has room for twenty pictures, and takes only living works that are awake (src/finale.js ROOM,
// choice(); src/finalelaunch.js waits for them). The player used to learn that only at the console. Now the saucer says
// it at the power-up (src/greenlamp.js projects a row of twenty empty slots in its light), without a word: the visitors'
// numerals (src/glyphs.js), one for each work woken, in the order woken. The row is then kept:
//   * on the HUD, by the pause button (src/hud.js): twenty slots and "7 / 20", filling as works wake; full, it breathes,
//     and a line says something is ready (once a game; telemetry 'twenty', with the play seconds);
//   * on the wall under each woken work's label, its numeral, in the green ring's light (one draw call for all of them;
//     never on the picture: on the wall, behind the canvas's plane, so the canvas hides it from any camera that has the
//     picture in front of it). A numeral that has just appeared flares, brighter and a little bigger for a second (Reduce
//     motion: only a little brighter), the waking's beat. The Turner's 1 appears as the saucer wakes it in the entrance
//     hall (src/entry.js, G.entry.woke), before anything else of the twenty is shown: the first of them, seen as it happens;
//   * in the look's label ("No. 7"), on the map and the radar (src/map.js: each woken work's numeral at its wall, a
//     sleeping one a green spark), and at the top of the pause screen.
// The count is the console's: every living work awake that the craft would take, which is the ones woken this game and
// the Turner in the entrance hall, woken by the saucer itself (src/entry.js) and so always the first. Nothing is shown
// before the power-up. A new game forgets it all (the order is the woken works', src/paintlife.js wokenOrder, which a
// new game empties).
//
// For tests: G.twenty = { given, count, order(), numberOf(art), marks(), reached, mesh }.

import * as THREE from 'three';
import { feature, features } from './features.js';
import { ROOM, ATLAS, atlas, glyphSVG } from './glyphs.js';
import { VIEW } from './visible.js';

const KEY = 'after-hours.twenty';          // { at: play seconds } once the count has reached twenty this game
const D = 0.1;                             // a numeral on the wall (its dark tag): this many metres across
const SAY = 'Twenty awake. Somewhere, something has room for exactly twenty.';

let st = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') return { at: s.at ?? null }; } catch { /* fresh */ } return { at: null }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* a private window: it lasts the visit */ } }

// The craft takes a picture as src/finale.js choice() does: public domain, an image, not an object, not a miniature.
const takes = a => a && a.work && !a.work.c && a.work.img && !a.obj && !a.mini && a.w > 0.2 && a.h > 0.2;

// The numerals on the walls: one quad each, its numeral picked out of the atlas (aG), green over a dark rim.
// aT: when it appeared (on uTime's clock): for a second after, it flares (uCalm: only a little brighter, no growing).
function wallMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uK: { value: 1 }, uTime: { value: 0 }, uCalm: { value: 0 }, uCol: { value: new THREE.Color(0.3, 1.0, 0.45) }, uRim: { value: new THREE.Color(0.012, 0.045, 0.025) } },
    vertexShader: /* glsl */`
      attribute float aG; attribute float aT; uniform float uTime; uniform float uCalm; varying vec2 vUv; varying float vF;
      void main() {
        float c = mod(aG, ${ATLAS.cols.toFixed(1)}), r = floor(aG / ${ATLAS.cols.toFixed(1)});
        vUv = vec2((c + uv.x) / ${ATLAS.cols.toFixed(1)}, 1.0 - (r + 1.0 - uv.y) / ${ATLAS.rows.toFixed(1)});
        float q = clamp((uTime - aT) / 1.1, 0.0, 1.0); vF = (1.0 - q) * (1.0 - q) * min(1.0, (uTime - aT) / 0.08 + 0.2);
        vec3 p = position * (1.0 + (1.0 - uCalm) * 0.45 * vF);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uK; uniform float uCalm; uniform vec3 uCol; uniform vec3 uRim; varying vec2 vUv; varying float vF;
      void main() { vec4 t = texture2D(uMap, vUv); if (t.a < 0.02) discard; gl_FragColor = vec4(mix(uRim, uCol * (1.25 + mix(2.2, 0.6, uCalm) * vF), t.r), t.a * mix(0.85, 1.0, max(uK, vF))); }`,
    transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
  });
}

feature({
  id: 'twenty',

  init(k) {
    this.k = k; this.key = ''; this.t = 0; this.checkT = 0; this.last = -1;
    const pl = this.pl = features.find(f => f.id === 'paintlife');
    const me = this, G = k.G;
    G.twenty = {
      ROOM,
      get given() { return !!(G.greenlamp && G.greenlamp.given) && !me.off; },
      get count() { return me.list().length; },
      get reached() { return st.at != null; },
      order: () => this.list(),
      numberOf: art => this.numberOf(art),
      marks: () => this.marks(),
      glyph: (n, cls) => glyphSVG(n, cls),
      get mesh() { return me.mesh; },
      poke: () => { me.checkT = 0; },      // (something has woken: look again now, not in a third of a second)
    };
    if (!pl || !pl.lives || !pl.lives.length) { this.off = true; return; }
    // The walls' numerals: as many quads as there are living works, laid out as they wake.
    const tex = new THREE.CanvasTexture(atlas(96)); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(pl.lives.length), 1));
    geo.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(pl.lives.length).fill(-100), 1));
    this.born = new Map();      // work id -> when its numeral appeared (twenty's clock); none flare on the first laying out
    const m = this.mesh = new THREE.InstancedMesh(geo, wallMaterial(tex), pl.lives.length);
    m.count = 0; m.visible = false; m.frustumCulled = false; m.renderOrder = 6; m.name = 'twenty-numerals'; m.userData.always = true;
    m.layers.set(VIEW);      // (the view's alone: not drawn again in the floor's reflection)
    k.museum.group.add(m);
    this.M = new THREE.Matrix4(); this.P = new THREE.Vector3(); this.Q = new THREE.Quaternion(); this.S = new THREE.Vector3(); this.E = new THREE.Euler();
    window.addEventListener('museum:wake', () => { this.checkT = 0; });
  },

  // The works the craft would take, awake, in the order they woke: the Turner first (the saucer's own), then the player's.
  list() {
    if (this.off) return [];
    const out = [];
    for (const L of this.pl.lives) if (L.art.entry && L.awake && takes(L.art)) out.push(L);
    for (const L of this.pl.wokenOrder) if (!out.includes(L) && takes(L.art)) out.push(L);
    return out;
  },
  numberOf(art) { if (this.off || !this.k.G.twenty.given) return 0; const i = this.list().findIndex(L => L.art === art); return i + 1; },
  // For the map: every living work on its wall, with its numeral (n > 0) or asleep (n 0). Nothing before the power-up.
  marks() {
    if (this.off || !this.k.G.twenty.given) return [];
    const list = this.list(), out = [];
    for (const L of this.pl.lives) { const a = L.art, n = list.indexOf(L) + 1; if (!n && L.awake) continue; out.push({ x: a.x + a.nx * 0.9, y: L.y || 0, z: a.z + a.nz * 0.9, n, room: a.room }); }
    return out;
  },

  active() { return !this.off; },
  update(dt, k) {
    this.t += dt;
    const G = k.G, on = G.twenty.given;
    if (this.mesh) {
      // (in step with the labels' own green: src/paintlife.js breathes it)
      const ex = this.pl.exposed, U = this.mesh.material.uniforms; U.uK.value = ex ? Math.min(1, ex.material.opacity / (ex.userData.glow || 0.9)) : 1;
      U.uTime.value = this.t; U.uCalm.value = k.museum.calm ? 1 : 0;
    }
    if ((this.checkT -= dt) > 0) return;
    this.checkT = 0.3;
    // (before the power-up, only the Turner's 1, once the saucer has woken it: src/entry.js)
    const early = !on && !!(G.entry && G.entry.woke);
    const list = on ? this.list() : early ? this.list().filter(L => L.art.entry) : [], key = (on ? 'on:' : 'early:') + list.map(L => L.id).join(',');
    if (key === this.key) return;
    this.key = key;
    this._walls(k, list);
    if (!on) return;
    const n = list.length, was = this.last; this.last = n;
    // Twenty: said once a game, and told to the statistics. (A game that was already there when it was loaded is not told again.)
    if (n >= ROOM && st.at == null) {
      st.at = Math.round((G.tm && G.tm.play) || 0); save();
      if (was >= 0 && was < ROOM && G.state === 'play') {
        if (G.tm) G.tm.event('twenty', String(n), { play: st.at });
        k.say(SAY, 2.2, 7);
      }
    }
  },
  // Each numbered work's numeral, on the wall under its label (or under where the label would be, if it has none).
  _walls(k, list) {
    const m = this.mesh; if (!m) return;
    const cards = k.museum.cards, A = m.geometry.attributes.aG, { M, P, Q, S, E } = this;
    let i = 0;
    for (const L of list) {
      const a = L.art, n = list.indexOf(L) + 1;
      if (n > ATLAS.n) continue;
      let y;
      if (cards && a.i != null) { cards.getMatrixAt(a.i, M); M.decompose(P, Q, S); }
      if (!cards || S.x < 0.01) { P.set(a.x - a.nx * 0.03, a.y - a.h / 2 - (a.frame || 0.1) - 0.2, a.z - a.nz * 0.03); S.set(0.16, 0.11, 1); }
      y = P.y - S.y / 2 - 0.022 - D / 2;
      if (y < (L.y || 0) + 0.3) y = P.y + S.y / 2 + 0.022 + D / 2;      // (a label low on the wall: over it instead)
      P.set(P.x - a.nx * 0.0085, y, P.z - a.nz * 0.0085);      // (on the wall itself, 1.5 mm off it: the label's board stands 1 cm out, and a tag out level with its face hung in the air)
      Q.setFromEuler(E.set(0, Math.atan2(a.nx, a.nz), 0));
      m.setMatrixAt(i, M.compose(P, Q, S.set(D, D, 1)));
      A.setX(i, n - 1);
      if (!this.born.has(L.id)) this.born.set(L.id, this.laid ? this.t : -100);      // (new since the last laying out: it flares)
      m.geometry.attributes.aT.setX(i, this.born.get(L.id)); i++;
    }
    this.laid = true;
    m.count = i; m.visible = i > 0; m.instanceMatrix.needsUpdate = true; A.needsUpdate = true; m.geometry.attributes.aT.needsUpdate = true;
  },

  reset() { },
  fresh() { st = { at: null }; save(); this.key = null; this.last = -1; this.born && this.born.clear(); if (this.mesh) { this.mesh.count = 0; this.mesh.visible = false; } },
});
