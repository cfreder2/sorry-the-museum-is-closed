// George Inness, The Home of the Heron (1893), Gallery 289. The word: afterglow.
//
// A marsh in pine flatwoods at the end of the day, painted near the end of his life, when he had stopped drawing edges at
// all: everything is tone, umber going to black under the trees, and between their trunks the last of the light, an
// orange-gold that seems to burn from inside the canvas. The museum's words: "dim objects that seem bathed in an almost
// incandescent glow", "nature's stillness and mystery", "the solitary presence of the heron". The glow comes down out of
// the sky between the trunks into a strip of water that runs towards us through the marsh, and in that strip, small and
// dark, its neck up and its bill turned to the right, stands the heron. The sun is down; what lights it all is what the
// sky has left. That is the word, and the show is the heron in it.
//
// Look at it and his marsh comes out from under the picture onto the floor, from the place where his water meets the
// bottom of the canvas: dark ground in his scumbled umber, tufts of his brush along its edges, and the strip of water
// running out of the picture on the slant and opening into a small pool. The water is dark at first; then the afterglow comes into it from
// the wall end outward, the gold of his sky, a narrow uneven strip of it down the line of his water over dark umber, and in it lie long dark streaks, the reflections of his pine trunks,
// each one under the trunk it belongs to in the picture above. A low haze stands over it. The heron gathers out of the
// dusk at the foot of the wall, under the one he painted, as he painted it: a slim dark shape tipped tail down, its legs straight under it, its neck
// a short thick upright line, a small dark head and a short bill to the right. It lifts its head, and wades out: slow, each foot drawn up with its toes closed and set down again, a ring of
// light going out over the gold from every step, its reflection under it. Out in the pool it stops, turns to the room
// with its back to the light, draws itself up to its height, and opens its wings, wide, as a heron does to take the sun;
// the afterglow is at its strongest, the open wing is one dark shape against it, its feathers lost under soft dabs of his
// tone and no light on any of them, and a ring
// goes out from its feet over the whole pool. It holds them open a while, then folds them, turns slowly back to the
// right, settles, its legs straight under it, its neck short and upright, its small head and short bill to the right as it is in the picture, and stands; the light settles to a low glow and stays. While you keep looking
// nothing happens, which is the picture: the haze drifts, its head turns now and then, and now and then a ring opens
// somewhere on the water. When you stop looking the heron goes back into the dusk it came out of, the light leaves the
// water, and the marsh draws back under the wall.
//
// How it is made: two draw calls. (1) The marsh and its water: one flat sheet on the floor with one shader (his ground
// from a texture of short umber strokes, a ragged edge that runs out from the wall; the water's gold, its trunks'
// reflections, ripples, the rings). (2) Every mark, in one instanced mesh (src/life/inness-heron.js): the heron (about
// 180 soft cards on a small skeleton: a slim tapered body three times as long as it is deep (a dark core of five blots under small dabs), one mass from any
// side, under it too, with soft dabs facing the eye breaking its edge; soft strokes along its legs and bill, and its neck one dark stroke in one colour, thick at the shoulders (about 6.5 cm)
// and finer to the head; long feathers that lie in the wing's plane as it opens, each a little its own, with dabs of tone over them), the
// brush (dry mounds facing the eye and blades as strokes about their own length),
// the haze; and the reflections of the heron and the brush, every card's twin laid onto the water along the line from
// the eye. His heron has no outline and no drawn eye, and neither has this one; it is a dark thing in the glow, the
// edges of its body and head caught by the light behind it; its neck, legs and bill take none.
//
// Where it reaches: the marsh from 1.0 m left to 1.0 m right of the picture's middle, out to 1.6 m; the heron (about
// 0.85 m to its crown drawn up, about 0.68 m settled) between 0.2 m left and 0.24 m right of
// the middle and between 0.24 and 0.92 m out, its open wings 1.15 m across and 0.3 to 0.6 m up, everything far below the
// picture's foot (1.24 m) and its label. Where it opens its wings it is a metre out, so from the game's Low and Inside
// cameras near it on the floor it may stand in front of the picture as a visitor would; nothing within 40 cm of the wall
// rises above 0.55 m. It ends where it began, side on to the right as he painted it, so its profile is what the look
// keeps. Nothing is solid; the toy drives through. Nothing else in Gallery 289 is alive (his Lonely Farm, on the far
// wall 8 m away, is still).
// The sounds are the marsh's at dusk: a few crickets and a frog, far off; the water at each step; the air in its wings.
// There is no music: the picture is still and silent, and the marsh is enough.
// With "Reduce motion and flashing" (read as it runs) the rings are fewer and softer, the wings open and close more
// slowly, the ripples and the haze move half as fast, and the light swells more slowly; nothing flashes at any setting.
//
// The heron is also the escapee (src/escape/heron.js): out in the rooms it wades on a small pool of its own afterglow;
// while it is out, the show has the marsh, the light and the haze, and no heron.
//
// What it does not do: the heron is never shown catching anything (no strike, no fish), because nothing in the picture
// is killed and the museum's word for it is stillness; and nothing is added that is not in the picture (no moon, no
// other bird, no figure).
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { strokesJob } from './brush.js';
import { noise } from './stagecraft.js';
import { LOWMEM } from '../budget.js';
import { atlasJob, atlasTexture, cardMaterial, Cards, Heron, newPose, neckMix, gait, CELL, KIND, NECK } from './inness-heron.js';

const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const past = (t1, t, T0) => t1 < T0 && t >= T0;

// ---- his trunks, where they stand in the picture (u: metres along the wall from its middle), for their reflections
const TRUNKS = [[-0.414, 0.016], [-0.295, 0.012], [-0.111, 0.018], [-0.076, 0.01], [-0.002, 0.014], [0.096, 0.012], [0.168, 0.011], [0.282, 0.024], [0.376, 0.012], [0.437, 0.01]];
// ---- the water and the ground (u along the wall, out from it): the strip of water out of the picture and the pool it opens into
const MASK = /* glsl */`
float smaxk(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }
float waterIn(vec2 q) {
  vec2 a = vec2(-0.215, -0.08), b = vec2(0.04, 0.6), pa = q - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float ch = 0.05 + 0.04 * h + 0.01 * sin(q.y * 23.0 + 1.3) - length(pa - ba * h);
  vec2 e = (q - vec2(0.12, 0.92)) / vec2(0.5, 0.28); float an = atan(e.y, e.x);
  float pool = (1.0 + 0.07 * sin(3.0 * an + 0.7) + 0.05 * sin(5.0 * an + 2.0) + 0.025 * sin(9.0 * an + 0.4) - length(e)) * 0.3;
  return smaxk(ch, pool, 0.12);
}`;
const groundIn = /* glsl */`
float groundIn(vec2 q, float n) {
  vec2 e = (q - vec2(-0.02, 0.78)) / vec2(1.0, 0.8); float an = atan(e.y, e.x);
  float g = (1.0 + 0.08 * sin(3.0 * an + 2.1) + 0.06 * sin(5.0 * an + 0.3) + 0.04 * sin(8.0 * an + 1.7) - length(e)) * 0.4;
  vec2 bq = (q - vec2(-0.15, 0.0)) / vec2(0.62, 0.3); float band = (1.0 - length(bq)) * 0.25;
  return smaxk(g, band, 0.1) + (n - 0.5) * 0.07;
}`;
// ---- the heron's way: out of the strip of water and into the pool (u, out)
const WAY = [[-0.2, 0.24], [-0.1, 0.36], [0.0, 0.48], [0.1, 0.62], [0.19, 0.78], [0.24, 0.92]];
const FACE = [-1.1, 1];                                   // the way it faces to open its wings: the room, a little left
// ---- the timeline (seconds of show)
const T = { spread: [0, 1.7], kindle: [0.5, 2.4], reeds: [0.3, 1.6], mist: [0.6, 2.6], form: [0.9, 2.2], alert: [2.0, 2.6],
  walk: [2.5, 5.4], turn: [5.3, 5.95], tall: [5.75, 6.3], open: [6.2, 7.1], peak: 7.0, fold: [8.3, 9.25], home: [9.0, 10.6], hunch: [9.4, 10.9], settle: [8.4, 11.0] };
const K = 1.3, STRIDE = 0.25, RING = 2.6;
// ---- the brush: clumps of his marsh grass along the edges of the water [u, out, tufts, height]
const BRUSH = [[-0.43, 0.16, 4, 0.2], [0.02, 0.22, 3, 0.15], [-0.48, 0.78, 5, 0.24], [-0.3, 1.14, 3, 0.15], [0.66, 0.8, 4, 0.2], [0.56, 1.13, 3, 0.15], [0.26, 1.27, 3, 0.1], [0.4, 0.5, 3, 0.13], [-0.08, 1.24, 2, 0.09]];
const MIST = [[0.24, 0.96, 0.05, 0.55, 0.09, 0.24], [-0.5, 0.62, 0.07, 0.8, 0.12, 0.2], [0.1, 0.7, 0.05, 0.95, 0.11, 0.18], [0.45, 0.95, 0.09, 0.7, 0.12, 0.16], [-0.25, 1.05, 0.12, 0.85, 0.14, 0.14], [0.25, 1.22, 0.06, 0.8, 0.1, 0.16], [-0.55, 0.32, 0.1, 0.6, 0.12, 0.12], [0.0, 0.32, 0.16, 0.7, 0.13, 0.1]];
let TOLD = false;

lifeFor(64724, {
  title: /^The Home of the Heron/,
  word: 'afterglow',
  stage: { out: 1.6, half: 1.1, cam: { dist: 2.45, side: -0.45, height: 0.62, fov: 58, lookU: -0.12, lookOut: 0.5, lookH: 0.75, floorOut: 1.15 } },
  wake: 2, ret: 2.2,

  // A build a slice at a time (the kit's L.slices): the atlas of his marks a cell a step, the ground's strokes a hundred at a
  // time, then the cards. A look that comes before it is done waits for it, the picture still; its time starts when it is.
  build(L) {
    this.done = false; this.ready = false; this.off = 0; this.out = false;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },
  *make(L) {
    const P = L.pal, col = (h, a = 0.2) => P.near(h, a), low = LOWMEM, R = () => L.rand();
    // the atlas of his marks
    const aj = atlasJob(low); for (let r = aj.next(); !r.done; r = aj.next()) yield;
    // his ground: short umber strokes, laid every way, a little olive in them
    const css = (h, a = 0.15) => '#' + col(h, a).getHexString();
    const earth = yield* strokesJob({ size: low ? 128 : 256, seed: 64724, n: low ? 500 : 1400, len: [4, 11], width: [3, 7], bend: 0.4, lift: 0.04, base: css('#2e1c08'),
      colors: [['#2b1904', 3], ['#3b2208', 3], ['#4a2c0c', 2], ['#5a3610', 1.2], ['#3a3214', 1.4], ['#24160a', 2], ['#6a4416', 0.5]].map(([h, w]) => [css(h), w]),
      angle: (x, y, rr) => (rr() - 0.5) * 2.4 });
    // ---- the marsh and its water: one sheet on the floor
    {
      const F = (u, o) => L.floor(u, o).toArray(), a = F(-1.15, -0.06), b = F(1.1, -0.06), c = F(1.1, 1.7), d = F(-1.15, 1.7);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
      const u = this.wu = { tEarth: { value: earth }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uSpread: { value: 0 }, uKindle: { value: 0 }, uGlow: { value: 0 }, uT: { value: 0 }, uRip: { value: 1 },
        uRing: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uGold: { value: col('#b0722e', 0.2) }, uDeep: { value: col('#140b04', 0.1) }, uDusk: { value: col('#2e1b0c', 0.15) } };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      const trunks = TRUNKS.map(([tu, w], i) => { const k = 0.3 + 0.45 * ((i * 0.618) % 1), reach = 0.7 + 0.8 * ((i * 0.377 + 0.2) % 1); return `tr *= 1.0 - ${k.toFixed(3)} * smoothstep(${(w * 1.6).toFixed(4)}, ${(w * 0.25).toFixed(4)}, abs(q.x + wob - (${tu.toFixed(3)}))) * smoothstep(${reach.toFixed(2)}, 0.15, q.y);`; }).join('\n    ');
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = 'uniform sampler2D tEarth; uniform vec3 uO, uGold, uDeep, uDusk; uniform vec4 uAx; uniform float uSpread, uKindle, uGlow, uT, uRip; uniform vec4 uRing[6];\nvarying vec3 vW; vec3 hCol; float hA;\n' + MASK + groundIn + sh.fragmentShader
          .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
  {
    vec2 lq = vW.xz - uO.xz, q = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
    vec4 e1 = texture2D(tEarth, q / 0.55), e2 = texture2D(tEarth, q / 1.45 + 0.31);
    float gi = groundIn(q, e1.a), wi = waterIn(q);
    // out from under the wall: its front runs out, ragged, a stroke at a time
    float front = uSpread * 1.9 - q.y - (e1.a - 0.5) * 0.2;
    float ga = smoothstep(0.0, 0.05, gi) * smoothstep(0.0, 0.06, front);
    vec3 ground = mix(e1.rgb, e2.rgb, 0.35) * (1.0 - 0.4 * smoothstep(-0.07, 0.0, wi));      // (darker where it is wet, at the water's edge)
    float wa = smoothstep(0.0, 0.016, wi + (e1.a - 0.5) * 0.012) * smoothstep(0.04, 0.1, front);
    // the water: dark, and the sky in it once the light has come (from the wall end outward), his gold, brightest across
    // the middle of the pool, the reflections of his trunks across it, the ripples; more of it the lower the eye
    vec3 V = normalize(cameraPosition - vW); float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 1.5);
    float wob = 0.004 * sin(q.y * 55.0 + uT * 1.1 * uRip) + 0.003 * sin(q.y * 23.0 - uT * 0.7 * uRip);
    float tr = 1.0;
    ${trunks}
    float rip = 0.93 + 0.07 * sin(q.y * 97.0 + 4.0 * sin(q.x * 5.0 + q.y * 3.0 + uT * 0.45 * uRip) + uT * 1.3 * uRip);
    vec2 sl = vec2(0.2, 1.0) - vec2(-0.215, 0.0), sq = q - vec2(-0.215, 0.0); float sd = length(sq - sl * clamp(dot(sq, sl) / dot(sl, sl), 0.0, 1.0));
    float band = (0.12 + 0.88 * exp(-pow(sd / (0.09 + 0.05 * e2.a), 2.0))) * (0.6 + 0.4 * exp(-pow((q.y - 0.6) / 0.5, 2.0)));
    float kin = smoothstep(0.0, 0.3, uKindle * 2.4 - q.y);
    float gl = uGlow * kin * band * tr * rip * (0.3 + 0.7 * fres) * (0.7 + 0.6 * (e1.a - 0.5));
    vec3 water = mix(mix(uDeep, uDusk, e2.a * 0.5), uGold, clamp(gl * 0.95, 0.0, 1.0));
    for (int i = 0; i < 6; i++) { vec4 R = uRing[i]; if (R.w <= 0.0) continue; vec2 rq = q - R.xy; float d = length(rq) - R.z, an = atan(rq.y, rq.x); float brk = 0.45 + 0.55 * smoothstep(-0.3, 0.8, sin(an * 3.0 + R.x * 17.0) * 0.6 + sin(an * 5.0 + R.y * 11.0) * 0.4); water += uGold * R.w * brk * (exp(-pow(d / 0.0045, 2.0)) * 0.6 - exp(-pow((d + 0.011) / 0.007, 2.0)) * 0.25); }
    water += uGold * 0.14 * uGlow * kin * exp(-pow(wi / 0.007, 2.0));      // (the light along its edge)
    hCol = mix(ground, water, wa); hA = max(ga * 0.95, wa);
  }`)
          .replace('#include <opaque_fragment>', '  outgoingLight = hCol; diffuseColor.a = hA;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'inness-marsh';
      this.marsh = new THREE.Mesh(g, m); this.marsh.position.y = 0.012; this.marsh.renderOrder = 5; L.add(this.marsh);
    }
    yield;
    // ---- the marks: the heron, the brush, the haze, and the reflections
    const nB = BRUSH.reduce((n, b) => n + b[2], 0), H0 = low ? 160 : 200, n = 2 * H0 + 2 * nB + MIST.length;
    const mat = this.mat = cardMaterial({ map: atlasTexture(), mask: MASK });
    const mu = mat.userData.u; mu.uFloor.value = L.y; mu.uMaskO.value.copy(L.floor(0, 0)); mu.uAx.value.set(L.tx, L.tz, L.nx, L.nz);
    mu.uLight.value.set(-L.nx, 0.25, -L.nz).normalize(); mu.uGold.value.copy(col('#e0a048', 0.2)); mu.uWaterTone.value.copy(col('#1c1007', 0.15));
    const C = this.cards = new Cards(n, mat, low); C.floorY = L.y;
    const um = col('#24150a', 0.1), hc = { body: um, back: um, belly: um, plume: um, bill: col('#4a3418', 0.15), leg: um, wing: um };      // (one dark umber, as his heron is one dark blot; the bill a little warmer)
    this.heron = new Heron(C, { K, colors: hc, low, seed: 64724 });
    yield;
    // the brush, as he paints it: dark soft mounds with a few blades standing out of them; and their reflections
    this.tufts = [];
    for (const [bu, bo, k, h] of BRUSH) for (let i = 0; i < k; i++) {
      const blade = i % 2 === 1, c = col(blade ? '#2a1d0c' : (i % 3 ? '#2a1a0b' : '#34230f'), 0.1).offsetHSL(0, 0, (R() - 0.5) * 0.02);
      const id = C.take(blade ? CELL.tuft : CELL.scrub, blade ? 1 : 2, blade ? 0.5 : 0.35, KIND.reed, blade ? R() : (R() - 0.5) * 0.02, c); C.pair(id, KIND.reedMirror);      // (a mound is not turned: it sits on its flat foot)
      const a = R() * 6.283, rr = 0.03 + 0.05 * R();
      this.tufts.push({ id, blade, u: bu + Math.cos(a) * rr, out: bo + Math.sin(a) * rr * 0.7, h: h * (blade ? 1.1 : 0.62) * (0.75 + 0.4 * R()), lean: (R() - 0.5) * 0.4, lo: (R() - 0.5) * 0.3, w: blade ? 0.6 + 0.3 * R() : 1.5 + 0.6 * R(), d: R() * 0.5 });
    }
    // the haze, low over the water, last
    this.mist = MIST.map(([mu2, mo, y, w, h, a]) => ({ id: C.take(CELL.mist, 2, a, KIND.mist, 0, col('#9a7448', 0.15)), u: mu2, out: mo, y, w, h, ph: R() * 6.283 }));
    C.mesh.count = C.used; C.done(); C.mesh.renderOrder = 6; L.add(C.mesh);
    this._p = new THREE.Vector3(); this._q = new THREE.Vector3();
    // ---- the way, as a table of points by distance (nothing to allocate later)
    {
      const pts = WAY.map(([u, o]) => new THREE.Vector3(u, 0, o)), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), N = 120;
      this.way = { u: new Float32Array(N + 1), o: new Float32Array(N + 1), len: 0, N };
      for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N); this.way.u[i] = p.x; this.way.o[i] = p.z; }
      this.way.len = curve.getLength();
    }
    this.P = newPose(); this.at = { u: 0, out: 0, du: 0, dout: 1 };
    // the rings: one from each footfall (found by walking it once now), one from its feet as the wings open, and a few
    // on the water afterwards, now and then
    this.rings = [];
    {
      const last = [0, 1].map(j => Math.floor(this.dist(T.walk[0]) / STRIDE + j * 0.5));
      for (let t = T.walk[0]; t <= T.walk[1] + 0.4; t += 1 / 60) {
        const d = this.dist(t);
        for (let j = 0; j < 2; j++) {
          const n = Math.floor(d / STRIDE + j * 0.5); if (n <= last[j]) continue; last[j] = n;
          if (this.going(t) < 0.5) continue;
          this.wayAt(d + 0.25 * STRIDE, this.at); this.rings.push({ t, u: this.at.u, out: this.at.out, s: 0.7, big: 0 });
        }
      }
      this.rings.push({ t: T.open[0] + 0.25, u: WAY[5][0], out: WAY[5][1], s: 0.7, big: 1 });
    }
    this.ringU = this.wu.uRing.value;
  },

  // how far along its way the heron has gone at show time t (a gentle start and stop)
  dist(t) {
    const a = T.walk[0], b = T.walk[1], D = this.way.len, x = clamp01((t - a) / (b - a)), e = 0.16;
    const v = 1 / (1 - e);      // (a trapezoid of speed: up over e, steady, down over e)
    const s = x < e ? v * x * x / (2 * e) : x > 1 - e ? 1 - v * (1 - x) * (1 - x) / (2 * e) : v * (x - e / 2);
    return D * clamp01(s);
  },
  going(t) { return sm(t, T.walk[0], T.walk[0] + 0.3) * (1 - sm(t, T.walk[1] - 0.25, T.walk[1] + 0.15)); },
  wayAt(d, o) {
    const W = this.way, f = clamp01(d / W.len) * W.N, i = Math.min(W.N - 1, Math.floor(f)), k = f - i;
    o.u = lerp(W.u[i], W.u[i + 1], k); o.out = lerp(W.o[i], W.o[i + 1], k); o.du = W.u[i + 1] - W.u[i]; o.dout = W.o[i + 1] - W.o[i];
    return o;
  },

  hideAll() {
    if (this.done !== true) return;
    const C = this.cards; this.heron.hide(); for (const tf of this.tufts) C.off(tf.id); for (const m of this.mist) C.off(m.id); C.flush();
    this.wu.uSpread.value = 0; this.wu.uGlow.value = 0; this.wu.uKindle.value = 0; this.marsh.visible = false; this.cards.mesh.visible = false;
  },
  start(L) {
    this.off = 0; this.lastT = -1; this.lastShow = 0; this.back0 = null;
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  back(L) { this.back0 = { wing: this.P.wing }; },
  end(L) { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }
    const away = this.out; this.out = false;
    const st = L.t - (this.off || 0);
    if (showing) this.lastShow = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastShow || 0), calm = L.calm, C = this.cards, wu = this.wu, mu = this.mat.userData.u;
    // ---- the marsh out from under the wall; the light into its water; the haze
    const spread = sm(t, T.spread[0], T.spread[1]) * (ret ? 1 - sm(r, 0.7, 2.2) : 1);
    const kindle = sm(t, T.kindle[0], T.kindle[1]) * (ret ? 1 - sm(r, 0.1, 1.2) : 1);
    // the afterglow: up to a low glow, swelling to its strongest as the wings open, settling after; it breathes, slowly
    const swell = (calm ? sm(t, T.tall[0] - 0.3, T.peak + 0.4) : sm(t, T.tall[0], T.peak)) * (1 - 0.55 * sm(t, T.settle[0], T.settle[1]));
    const glow = 0.62 + 0.38 * swell + (t > T.settle[1] ? 0.05 * Math.sin((t - T.settle[1]) * 0.55) : 0);
    wu.uSpread.value = spread; wu.uKindle.value = kindle; wu.uGlow.value = glow; this.marsh.visible = spread > 0.002;
    const clock = L.quiet ? t : (this.clock = (this.clock || 0) + dt);
    wu.uT.value = clock * (calm ? 0.5 : 1); mu.uT.value = wu.uT.value; wu.uRip.value = 1;
    mu.uGlow.value = glow * kindle; mu.uMist.value = sm(t, T.mist[0], T.mist[1]) * (ret ? 1 - sm(r, 0, 1.0) : 1);
    C.mesh.visible = spread > 0.002;
    // ---- the rings
    let nr = 0; const RU = this.ringU, rl = calm ? 1.6 : 1;
    for (let i = this.rings.length - 1; i >= 0 && nr < 6; i--) {
      const g = this.rings[i], age = t - g.t; if (age < 0 || age > RING * rl || away) continue;      // (no heron, no rings from its steps)
      const k = age / (RING * rl), rad = (g.big ? 0.5 : 0.24) * Math.pow(k, 0.6) + 0.01;
      RU[nr++].set(g.u, g.out, rad, g.s * (1 - k) * (1 - k) * (calm ? 0.55 : 1) * kindle * Math.min(1, age * 8));
    }
    // now and then, a ring somewhere on the still water
    if (t > T.settle[1]) { const per = calm ? 9 : 6, n0 = Math.floor((t - T.settle[1]) / per), age = t - T.settle[1] - n0 * per; if (nr < 6 && age < RING) { const h = Math.sin(n0 * 12.9898) * 43758.5453, f = h - Math.floor(h); RU[nr++].set(-0.35 + 0.7 * f, 0.62 + 0.4 * ((f * 7.3) % 1), 0.22 * Math.pow(age / RING, 0.6) + 0.01, 0.45 * (1 - age / RING) ** 2 * kindle * (calm ? 0.6 : 1)); } }
    for (; nr < 6; nr++) RU[nr].w = 0;
    // ---- the brush: grown up out of the ground; down again at the end
    const grow = sm(t, T.reeds[0], T.reeds[1]) * (ret ? 1 - sm(r, 0.4, 1.5) : 1);
    for (const tf of this.tufts) {
      const g = sm(grow, tf.d * 0.5, tf.d * 0.5 + 0.5); if (g < 0.01) { C.off(tf.id); continue; }
      const h = tf.h * g, p = L.floor(tf.u, tf.out, this._p);
      if (!tf.blade) { C.facing(tf.id, p.x, p.y + h * 0.36, p.z, h * tf.w, h, -L.nx, 0.5, -L.nz); continue; }
      const sway = calm ? 0 : 0.03 * Math.sin(clock * 0.8 + tf.d * 9);
      const dx = L.tx * (tf.lean + sway) + L.nx * tf.lo, dz = L.tz * (tf.lean + sway) + L.nz * tf.lo, dl = Math.hypot(dx, 1, dz);
      C.axial(tf.id, p.x + dx / dl * h * 0.5, p.y + h * 0.5 / dl, p.z + dz / dl * h * 0.5, dx / dl, 1 / dl, dz / dl, h, h * 0.62 * tf.w, -L.nx, 0.3, -L.nz);
    }
    // ---- the haze, drifting along the wall
    for (const m of this.mist) { const p = L.floor(m.u + (calm ? 0.5 : 1) * 0.05 * Math.sin(clock * 0.12 + m.ph), m.out, this._p); C.facing(m.id, p.x, p.y + m.y, p.z, m.w, m.h); }
    // ---- the heron
    if (away) this.heron.hide(); else this.poseHeron(L, t, r, ret, calm);
    C.flush();
    // ---- what you hear
    if (showing && !L.quiet && this.lastT >= 0) this.sound(L, this.lastT, t, calm, away);
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },

  poseHeron(L, t, r, ret, calm) {
    const P = this.P, H = this.heron, mu = this.mat.userData.u, at = this.at;
    // gathering out of the dusk, and going back into it
    mu.uForm.value = sm(t, T.form[0], T.form[1]) * (ret ? 1 - sm(r, 0.15, 1.05) : 1);
    if (mu.uForm.value < 0.003) { H.hide(); return; }
    // where it is along its way, and which way it faces: the picture's (to the right) at first, along its way as it
    // walks, then round to the room to open its wings
    const d = this.dist(t); this.wayAt(d, at);
    const yRight = L.yawOf(1, 0), yWay = L.yawOf(at.du, at.dout), yFace = L.yawOf(FACE[0], FACE[1]);
    const wk = sm(t, T.walk[0] - 0.35, T.walk[0] + 0.25), tn = calm ? sm(t, T.turn[0], T.turn[1] + 0.25) : sm(t, T.turn[0], T.turn[1]);
    const hm = calm ? sm(t, T.home[0], T.home[1] + 0.3) : sm(t, T.home[0], T.home[1]);
    let yaw = angLerp(angLerp(angLerp(yRight, yWay, wk), yFace, tn), yRight, hm);      // (and back to the picture's, to the right, to stand as it is painted)
    const p = L.floor(at.u, at.out, this._q || (this._q = new THREE.Vector3()));
    P.x = p.x; P.z = p.z; P.y = L.y; P.yaw = yaw;
    // walking: its feet, the bob, the nod of its head with each step
    const go = this.going(t);
    const bob = gait(P, d, go, STRIDE, K);
    // its neck: the picture's (drawn down), lifted, out in front as it walks, drawn up to its height, down again
    const alert = sm(t, T.alert[0], T.alert[1]), tall = sm(t, T.tall[0], T.tall[1]) * (1 - sm(t, T.hunch[0], T.hunch[1] - 0.4)), hunch = sm(t, T.hunch[0], T.hunch[1]);
    const wW = go * (1 - tall), wT = tall, wH = Math.max(0, (1 - alert) + hunch * (1 - tall)) * (1 - go), wS = Math.max(0.001, 1 - wW - wT - wH);
    neckMixW(P, wH, wS, wW, wT);
    const nod = go * Math.sin((d / STRIDE) * Math.PI * 2 * 2 - 0.6);      // (the head goes forward, then holds, with each step)
    P.neck[4] -= 0.1 * nod; P.neck[5] -= 0.06 * nod;
    P.head = -0.05 + 0.08 * tall - 0.04 * go;
    // as he painted it, before and after: settled, its body tipped tail down, its legs straight under it, its neck short
    const squat = Math.max(1 - alert, hunch) * (1 - tall) * (1 - go);
    P.pitch = lerp(0.42, 0.32, alert) * (1 - squat) * (1 - tall) + 0.35 * squat + 0.7 * tall * (1 - hunch) - 0.08 * go;      // (nose up: about 20 degrees tail down, as a heron stands)
    P.fluff = Math.max(1 - alert, hunch) * (1 - go); P.short = squat;
    P.by = lerp(0.3, 0.315, alert) + 0.008 * squat + 0.012 * tall + bob / K;      // (settled, high enough that the legs stand nearly straight)
    P.plant = squat;      // (settled, its feet under it and its legs nearly straight)
    // the wings: open wide in the light, a while; then folded
    const oT = calm ? [T.open[0], T.open[1] + 0.5] : T.open, fT = calm ? [T.fold[0], T.fold[1] + 0.5] : T.fold;
    let wing = sm(t, oT[0], oT[1]) * (1 - sm(t, fT[0], fT[1]));
    if (ret && this.back0) wing = Math.min(wing, this.back0.wing * (1 - sm(r, 0, 0.6)));
    P.wing = wing; this.mat.userData.u.uOpen.value = wing; P.fan = sm(t, oT[0] + 0.15, oT[1]) * (1 - sm(t, fT[0], fT[0] + 0.5));
    P.droop = 0.12 * sm(t, T.peak, T.peak + 0.8) + (calm ? 0 : 0.03 * Math.sin(t * 2.1)) * wing;
    P.breathe = Math.sin(t * 1.7);
    // its head: still, mostly; afterwards it turns now and then to look along the water (never at the eye looking at it)
    let ny = 0.25 * alert * (1 - wk);
    if (t > T.settle[1]) { const q = (t - T.settle[1]) % 11; ny = 0.5 * sm(q, 2, 3.4) * (1 - sm(q, 5.2, 6.6)) - 0.35 * sm(q, 7, 8.2) * (1 - sm(q, 9.4, 10.6)); }
    P.nYaw = ny;
    H.pose(P);
  },

  sound(L, t1, t, calm, away) {
    const v = L.voice(), k = calm ? 0.6 : 1;
    // far off: crickets, and a frog now and then
    if (t > 1.2) { const per = 0.62; if (Math.floor(t1 / per) !== Math.floor(t / per) && Math.floor(t / per) % 5 !== 3) for (let i = 0; i < 3; i++) v.note(4650 + 60 * (i % 2), 0.03, { at: i * 0.055, vol: 0.0016 * k, type: 'sine', attack: 0.004 }); }
    if (Math.floor(t1 / 4.3) !== Math.floor(t / 4.3) && t > 2) { v.note(196, 0.11, { vol: 0.006 * k, type: 'triangle', attack: 0.01 }); v.note(174, 0.13, { at: 0.18, vol: 0.005 * k, type: 'triangle', attack: 0.01 }); }
    // the water, as it comes
    if (past(t1, t, 0.3)) noise(v, 0, { d: 1.6, vol: 0.006 * k, lp: 520, attack: 0.6 });
    // each step: the foot drawn out of the water and set down again
    if (!away) for (const g of this.rings) if (!g.big && past(t1, t, g.t)) { v.note(760, 0.09, { vol: 0.007 * k, type: 'sine', to: 420, attack: 0.006 }); noise(v, 0, { d: 0.07, vol: 0.004 * k, bp: 1400, q: 0.8, attack: 0.004 }); }
    // the air in its wings, as they open and as they fold
    if (!away && past(t1, t, T.open[0])) noise(v, 0, { d: 0.75, vol: 0.016 * k, lp: 520, attack: calm ? 0.3 : 0.12 });
    if (!away && past(t1, t, T.open[0] + 0.25)) noise(v, 0, { d: 1.1, vol: 0.005 * k, bp: 900, q: 0.7, attack: 0.05 });
    if (!away && past(t1, t, T.fold[0])) noise(v, 0, { d: 0.55, vol: 0.01 * k, lp: 450, attack: calm ? 0.25 : 0.1 });
  },
});

// the shortest way round from angle a to b, k of the way
function angLerp(a, b, k) { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; }
// the neck's shape from four weights: hunched (the picture's), standing, walking, tall
function neckMixW(P, wH, wS, wW, wT) { neckMix(P, 'hunch', wH, 'stand', wS, 'walk', wW); if (wT > 0) { const s = wH + wS + wW; for (let j = 0; j < 6; j++) P.neck[j] = (P.neck[j] * s + NECK.tall[j] * wT) / (s + wT); } }
