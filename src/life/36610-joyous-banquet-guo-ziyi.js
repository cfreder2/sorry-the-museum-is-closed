// Korea, Joyous Banquet of Guo Ziyi (곽분양행락도) (Joseon dynasty, 19th century), Gallery 105. The word: longevity.
//
// An eight-panel folding screen in ink and colour on silk. The museum says it shows the eightieth birthday of the
// seated figure at its centre, Guo Ziyi, an eighth-century Chinese general who lived a long life and had many children;
// that Joseon kings gave his portrait to officials at their retirements and promotions; and that screens like this were
// set up at weddings and birthdays, to add to the celebration. So the screen was made to stand in a room where someone
// was being wished a long life, and that is the word. The wish is all through the picture, in the things a Korean eye
// reads as long life: the old pines, the rocks, the blue-green mountains, the water, and, on the hill behind the garden
// wall at the left, by a red plum in flower, two deer, a stag and a hind, small and brown. Below their hill the
// waterfall comes down out of the mountains and runs as a stream, drawn in his fine wavering lines, past the pavilion
// on the water.
//
// Look at it and the stream comes out from under the screen: a thin pale wash spreads over the floor in front of the
// left half of it, and over the wash his lines of moving water draw themselves, fine, wavering and parallel, and go on
// moving along it, the way the picture's water goes, from left to right. The two deer are drawn in at the foot of the
// wall under their hill, as he drew them (the flat brown laid on first, the dapple, then the ink line round them), and
// step out, the stag to the near end of the water and the hind to the far one. They put their heads down and drink, and
// rings go out from their muzzles in short ink lines. The stag lifts his head, the water running off his muzzle, and
// turns it up to the picture, his ears forward, and stands looking up at the old man's birthday; the hind folds her
// legs and lies down on the bank, her head up. While you keep looking they stay, and after a while the hind gets up
// and they drink again. When you stop, the hind rises if she is lying, they walk back to the foot of the wall, the line
// goes first, then the dapple, then the colour, and the water draws back under the screen. The one line on the screen:
// "The deer drink."
//
// How it is made: three draw calls. (1) Both deer, one rig in the manner of the picture (src/life/banquet-deer.js on
// src/life/gongbi.js, drawn as his deer are: a flat dull brown with no light and shade on it (only the silk's grain), a pale
// belly and rump with a clean edge, a faint paler dapple, and a fine, even ink line round every form, the ears, the eye, the
// legs and hooves and the antlers; his proportions, a short neck, a small head with large ears, slender legs). Twenty parts
// each (body, three lengths of neck, head, two ears, tail, four legs of two lengths and a hoof), about 3,400 triangles a
// deer. (2) The water: one flat sheet with one shader (the wash, its broken edge, his moving lines, the rings). (3) Their
// soft shadows. Nothing is solid and nothing stays out after the look; the toy drives through. The deer are about 0.33 m
// at the shoulder (the toy is 0.5 m) and the stag's antlers reach about 0.62 m, under the screen's foot at 0.98 m, so
// from the look camera the guard has nothing to cut. The frame's work allocates nothing (sounds aside). The build is made
// in slices between frames (4 to 12 ms each), so the frame the toy comes into the next room is not lengthened; a look
// that comes before it is done holds the picture still until it is.
// With "Reduce motion and flashing" on (read as the show runs): the water's lines move at half speed and the rings are
// fainter; the lapping and chewing are gentler; every sound is quieter and eased in. Nothing flashes.
//
// Sound: the water and the deer, and nothing else (no tune: care rule 5, nothing added to say where the picture is from,
// and the sound rules, every sound has a source in the room): the stream's murmur, the hooves on the floor, the lapping,
// a soft snort.
//
// The stag is also what gets out (src/escape/stag.js); while he is out the hind comes down to drink alone.
//
// What it does not do: no figure of the banquet is brought out or moved (the old general is a figure of blessing in
// Korea and China, and the many small guests, musicians and children are the picture; the stag turns and looks up at
// them instead), nothing of the screen is lit, pointed at or covered, and no music is played, because the musicians are
// in the picture and stay there.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { noise, hump } from './stagecraft.js';
import { deerGeosJob, deerList, deerParts, showDeer, poseDeer, newDeerPose, DNECK, neckMix, neckAdd, pace, stand, deerPaint, lieDown, drinkDown, DEER_PARTS } from './banquet-deer.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const sine = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const lerpA = (a, b, k) => a + wrap(b - a) * k;
const trip = (x, a = 0.14) => { x = clamp01(x); return x < a ? (x * x) / (2 * a) / (1 - a) : x > 1 - a ? 1 - ((1 - x) * (1 - x)) / (2 * a) / (1 - a) : (x - a / 2) / (1 - a); };
const curve = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => V(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };

const S = 0.82;                                   // the deer's size (0.33 m at the shoulder)
// [along, out]: 0 the stag, 1 the hind. Drawn in at the wall's foot, the way each walks out, and where each drinks.
const WAY = [[[-1.02, 0.14], [-1.12, 0.42], [-1.24, 0.7], [-1.2, 0.86]], [[0.36, 0.14], [0.48, 0.4], [0.62, 0.62], [0.6, 0.78]]];
const DRINK = [[-0.9, 0.82], [0.32, 0.72]];       // the way each one faces at the water
const MUZZLE = [[-1.11, 0.85], [0.51, 0.76]];     // and where its muzzle meets the water, drinking (measured off the pose)
const T_SPREAD = [0.0, 1.8];                      // the water comes out from under the screen
const T_DRAW = [0.5, 1.4];                        // the deer drawn in at the wall's foot
const T_WALK = [[1.35, 3.3], [1.6, 3.5]];
const C0 = 3.7, PERIOD = 10.5;                    // a round: drink, look up / lie down, get up; and again
const PIC = [-0.14, -0.2];                        // the old man's pavilion, above: where the stag looks up to
const STRIDE = 0.24;
const NR = 10, RING_LIFE = 2.2;
const HIND_LAG = 0.4;                             // the hind drinks this much after the stag
let TOLD = false;

// A deer's pose for one moment of a round (tau seconds in), into P; st.th its heading. i: 0 stag, 1 hind.
function rest(P) { P.lift = 0; P.fwd = 0; P.pitch = 0; P.roll = 0; P.neckYaw = 0; P.headYaw = 0; P.headRoll = 0; P.tail = 0; for (let k = 0; k < 2; k++) { P.ears[k].turn = 0; P.ears[k].droop = 0; } stand(P); neckMix(P, DNECK.rest, DNECK.rest, 0); return P; }
lifeFor(36610, {
  title: /^Joyous Banquet of Guo Ziyi/,
  word: 'longevity',
  stage: { out: 1.4, half: 1.6, cam: { dist: 2.75, side: -0.3, height: 0.6, fov: 57, lookU: -0.3, lookOut: 0.9, lookH: 0.86 } },
  wake: 2, ret: 3.0,

  // The build is done a little at a time, in slices between frames (about 4 ms each, more while a look is waiting for
  // it), from when the toy comes into the next room: so that frame, busy with the room, is not made longer by it. A look
  // that comes before it is done waits for it, the picture still; only a test posing it finishes it at once.
  build(L) {
    this.done = false; this.ready = false; this.stepMs = [];
    const job = this.job = this.make(L);
    let end = 0, frame = 16;
    const step = () => {
      if (this.job !== job || this.done) return;
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = this.hurry ? Math.max(10, frame * 0.65) : Math.min(12, Math.max(4, frame * 0.12));
      let r; do r = job.next(); while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); this.stepMs.push(end - t0);
      if (r.done) this.finished(L); else next();
    };
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    next();
  },
  // done: hidden, and its shaders made ready off the main thread where the browser can
  finished(L) {
    this.done = true; this.ready = true; this.hideAll();
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && r.compileAsync && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true; this.pool.visible = true;
      for (let i = 0; i < 2; i++) showDeer(this.rig, this.D[i], true);
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      this.hideAll(); L.group.visible = was;
    }
  },
  live() { return this.done === true && this.ready !== false; },
  *make(L) {
    const c = (h, k = 0.1) => L.pal.near(h, k);
    this.v = V(); this.w = V();
    const mat = this.mat = deerPaint();
    yield;
    const stag = deerList(yield* deerGeosJob(c, { stag: true })), hind = deerList(yield* deerGeosJob(c, { stag: false, seed: 23 }));
    // (the hind is the stag's shapes but for her head, which has no antlers)
    const all = [...stag, hind[4]];
    for (let i = 0; i < hind.length; i++) if (i !== 4) hind[i].dispose();
    let verts = 0; for (const g of all) verts += g.attributes.position.count;
    const rig = this.rig = L.rig(DEER_PARTS * 2 + 2, verts + 16, mat), ids = [];
    for (let i = 0; i < all.length; i++) { ids.push(rig.geo(all[i])); all[i].dispose(); if (i % 4 === 3) yield; }
    const hindIds = ids.slice(0, stag.length); hindIds[4] = ids[stag.length];
    this.D = [deerParts(id => rig.add(id), ids), deerParts(id => rig.add(id), hindIds)];
    yield;
    this.P = [newDeerPose(), newDeerPose()]; this.st = [{ u: 0, o: 0, th: 0 }, { u: 0, o: 0, th: 0 }];
    this.kst = [{ u: 0, o: 0, th: 0, lie: 0, neck: [0, 0, 0, 0], pitch: 0 }, { u: 0, o: 0, th: 0, lie: 0, neck: [0, 0, 0, 0], pitch: 0 }];
    this.way = WAY.map(curve); this.wayLen = this.way.map(w => w.getLength());
    this.wayEnd = this.way.map(w => { const a = w.getPointAt(0.995), b = w.getPointAt(1); return [b.x, b.z, Math.atan2(b.x - a.x, b.z - a.z)]; });
    this.shadow = L.blobs(4, { fade: true });
    this.buildWater(L, c);
    this.lap = L.voice().loop({ lp: 700, hp: 160 });
  },
  hideAll() { if (!this.done) return; showDeer(this.rig, this.D[0], false); showDeer(this.rig, this.D[1], false); this.shadow.count = 0; this.pool.visible = false; },

  // ---------------------------------------------------------------- the water: a thin wash, his moving lines, the rings
  buildWater(L, c) {
    const u = this.u = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uSpread: { value: 0 }, uT: { value: 0 }, uFlow: { value: 1 },
      uRing: { value: this.ringU = Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, 0)) },
      cWash: { value: c('#34474a', 0.1) }, cDeep: { value: c('#27393d', 0.1) }, cLine: { value: c('#121c1e', 0.04) }, cEdge: { value: c('#221d16', 0.03) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', /* glsl */`#include <common>
uniform vec3 uO, cWash, cDeep, cLine, cEdge; uniform vec4 uAx; uniform float uSpread, uT, uFlow; uniform vec4 uRing[${NR}];
float gw(vec2 p) { return 0.5 + 0.5 * sin(p.x + 1.7 * sin(p.y * 0.83 + 0.6)) * sin(p.y * 1.13 + 1.5 * sin(p.x * 0.71 + 2.1)); }
float blob(vec2 st, vec2 c, vec2 r) { return length((st - c) / r); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }`)
        .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; vec2 st = vec2(dot(lq, uAx.xy), dot(lq, uAx.zw));
  float n1 = gw(st * 5.1 + 1.3), n2 = gw(st.yx * 13.0 + 4.7), n3 = fract(n1 * 7.13 + n2 * 3.71);
  // where the water lies: a long pool along the foot of the wall under the left half of the screen, wider where the
  // deer drink at either end of it
  float edge = smin(smin(blob(st, vec2(-0.38, 0.38), vec2(0.86, 0.46)), blob(st, vec2(-0.95, 0.68), vec2(0.36, 0.3)), 0.25), blob(st, vec2(0.3, 0.6), vec2(0.38, 0.26)), 0.25);
  edge += (n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.08;
  // how far it has come out from under the screen
  float front = uSpread * 1.35 - (st.y * 1.1 + abs(st.x + 0.38) * 0.35 + (n1 - 0.5) * 0.2 + (n2 - 0.5) * 0.06);
  float shown = smoothstep(0.0, 0.08, front);
  if (shown <= 0.0 || edge > 1.0) discard;                                        // (most of the sheet: nothing to work out)
  float body = (1.0 - smoothstep(0.975, 0.99, edge)) * shown;
  // thin in the middle, so the floor and its reflections show through; a little fuller towards the bank
  float a = body * (0.34 + 0.08 * n1 + 0.04 * n2 + 0.2 * smoothstep(0.55, 0.97, edge));
  vec3 col = mix(cWash, cDeep, 0.5 * (1.0 - edge) + 0.2 * n2) * (0.96 + 0.06 * n3);
  // the bank: his fine, even line where the water stops, broken: it comes and goes along the edge
  float ew = fwidth(edge) * 0.6 + 0.0022;
  float bank = (1.0 - smoothstep(ew * 0.6, ew * 1.6, abs(edge - 0.982))) * shown * smoothstep(0.42, 0.52, fract(n1 * 3.3 + 0.37) * 0.75 + n3 * 0.25);
  col = mix(col, cEdge, bank); a = max(a, 0.85 * bank);
  // his lines of moving water: few, fine and light, wavering side by side along the stream and moving with it from left
  // to right, in short runs that come and go (lost and found), none near the bank
  float yq = st.y * 11.0 + 0.5 * sin(st.x * 5.3 - uT * 1.5 * uFlow + st.y * 3.0) + 0.22 * sin(st.x * 11.0 - uT * 2.3 * uFlow + 1.7);
  float lw = fwidth(yq) * 0.9 + 0.018;
  float ln = 1.0 - smoothstep(lw * 0.5, lw * 1.4, abs(fract(yq) - 0.5));
  float run = smoothstep(0.55, 0.85, gw(vec2(st.x * 2.4 - uT * 0.35 * uFlow, floor(yq) * 1.7)) + 0.2 * n3);
  float ink = ln * run * (1.0 - smoothstep(0.5, 0.85, edge)) * 0.45;
  // and the rings round a muzzle: short curved strokes, not whole circles (skipped where this pixel is outside one)
  for (int i = 0; i < ${NR}; i++) {
    vec4 R = uRing[i]; if (R.w <= 0.0) continue;
    vec2 d = st - R.xy; float dl = length(d * vec2(1.0, 1.3)), r = 0.025 + 0.18 * R.z; if (dl > r + 0.02) continue;
    float w = 0.004 + 0.003 * R.z;
    float arcs = smoothstep(-0.35, 0.3, sin(atan(d.y, d.x) * 2.0 + R.x * 29.0 + R.y * 13.0));
    ink += R.w * arcs * ((1.0 - smoothstep(w * 0.5, w * 1.4, abs(dl - r))) + 0.5 * (1.0 - smoothstep(w * 0.4, w * 1.2, abs(dl - r * 0.6))));
  }
  ink = clamp(ink, 0.0, 0.8) * body;
  col = mix(col, cLine, ink); a = max(a, ink * 0.8);
  if (a < 0.004) discard;
  diffuseColor = vec4(col, a);
}`);
    };
    m.customProgramCacheKey = () => 'life36610water';
    this.pool = L.decal({ w: 2.3, d: 1.25, u: -0.38, out: 0.58, material: m }); this.pool.position.y = L.y + 0.013; this.pool.renderOrder = 5;
  },
  ring(te, uu, oo, amp) {
    const age = this.rt - te; if (age < 0 || age >= RING_LIFE || this.rn >= NR) return;
    const g = age + this.rrr; this.ringU[this.rn++].set(uu, oo, g, amp * Math.pow(1 - Math.min(1, g / RING_LIFE), 1.3) * sm(age / 0.12) * (1 - this.rk));
  },

  // ---------------------------------------------------------------- where each is, and how it holds itself, at show-time t
  deer(i, t, calm, P, st) {
    rest(P);
    const w0 = T_WALK[i][0], w1 = T_WALK[i][1], x = ramp(t, w0, w1), s = trip(x, 0.14), way = this.way[i];
    if (t < w1) { way.getPointAt(Math.min(s, 0.995), this.v); way.getPointAt(Math.min(s, 0.995) + 0.005, this.w); st.u = this.v.x; st.o = this.v.z; st.th = Math.atan2(this.w.x - this.v.x, this.w.z - this.v.z); }
    else { const e = this.wayEnd[i]; st.u = e[0]; st.o = e[1]; st.th = e[2]; }
    const dr = DRINK[i], face = Math.atan2(dr[0] - st.u, dr[1] - st.o);
    if (t < w1) {
      const go = x > 0 && x < 1 ? clamp01(Math.min(x / 0.08, (1 - x) / 0.12)) : 0;
      const nod = pace(P, s * this.wayLen[i] / STRIDE, STRIDE, go, calm);
      neckMix(P, DNECK.rest, DNECK.walk, go); P.neck[0] += 0.05 * nod * go; P.head -= 0.04 * nod * go;
      return;
    }
    // at the water: turned to it, and a round of drinking, looking up, lying down, getting up
    const settle = sm((t - w1) / 0.5); st.th = lerpA(st.th, face, settle);
    if (settle < 1) pace(P, (t - w1) * 1.6, 0.06, 1 - settle, calm);
    if (t < C0) return;
    const tau = (t - C0) % PERIOD, stag = i === 0;
    // the drink: the head goes down to the water, and comes up again
    // (the hind a little behind him, and in a stance of her own, so they are not in step)
    const lag = stag ? 0 : HIND_LAG, drink = sm(ramp(tau, lag, lag + 0.9)) * (1 - sm(ramp(tau, stag ? 2.6 : 2.9, stag ? 3.3 : 3.6)));
    drinkDown(P, drink, i);      // (the body down, the forelegs a little apart, the face reaching forward: src/life/banquet-deer.js)
    if (drink > 0.9) { P.head += 0.025 * Math.sin(tau * 9) * (calm ? 0.5 : 1); }       // (lapping)
    // the ears: they turn about while it drinks, and come forward as it looks
    const flick = Math.max(0, Math.sin(tau * 1.7 + i * 2)) ** 6; P.ears[0].turn = 0.5 * flick; P.ears[1].turn = 0.4 * Math.max(0, Math.sin(tau * 1.3 + 1 + i)) ** 6;
    if (stag) {
      // he lifts his head and turns it up to the picture, ears forward, and stands looking up at it
      const up = sm(ramp(tau, 3.3, 4.4)) * (1 - sm(ramp(tau, 8.7, 9.5)));
      if (up > 0) { const look = Math.atan2(PIC[0] - st.u, PIC[1] - st.o), turn = wrap(look - st.th); st.th = lerpA(st.th, look, 0.35 * up); P.neckYaw = turn * 0.6 * up; neckAdd(P, DNECK.look, up); P.ears[0].turn -= 0.35 * up; P.ears[1].turn -= 0.35 * up; P.headRoll = 0.1 * up; }
      if (up > 0 && up < 1 && tau < 4.4) { const step = hump(tau, 3.4, 4.2); if (step > 0) pace(P, tau * 1.8, 0.05, step, calm); }
    } else {
      // she folds her legs and lies down on the bank, her head up; later she gets up again
      const down = ramp(tau, 3.7, 5.4), getUp = ramp(tau, 8.6, 9.7);
      const k = getUp > 0 ? 1 - getUp : down;
      if (k > 0) { lieDown(P, sine(k), getUp > 0); }
      if (down >= 1 && getUp <= 0) P.head += 0.03 * Math.sin(tau * 2.6) * (calm ? 0.5 : 1);      // (chewing)
    }
  },

  // ---------------------------------------------------------------- the lifecycle
  start(L) { this.hideAll(); this.lastT = -1; this.lastShow = 0; this.from = null; this.aOut = false; this.off = 0; this.shown = false; },
  back(L) {
    this.hurry = false; if (!this.shown) return;
    // where they stand as the look ends: from there, the hind rises if she is down, and both walk back to the wall's foot
    this.from = { show: this.mat.userData.u.uShow.value, spread: this.u.uSpread.value };
    for (let i = 0; i < 2; i++) { const k = this.kst[i], st = this.st[i], P = this.P[i]; k.u = st.u; k.o = st.o; k.th = st.th; k.lift = P.lift; k.pitch = P.pitch; for (let j = 0; j < 3; j++) k.neck[j] = P.neck[j]; k.neck[3] = P.head; k.lie = clamp01(-P.lift / 0.25); }
  },
  end(L) { this.hurry = false; this.hideAll(); if (this.lap) this.lap.set(0); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.end(L); },

  // The way back: up if lying, turned to the wall, and walked to its foot.
  home(i, rr, calm, P, st) {
    const k0 = this.kst[i], IN0 = WAY[i][0];
    rest(P);
    const rise = k0.lie > 0.02 ? ramp(rr, 0, 0.8) : 1, settle = sm(rr / 0.5);
    if (rise < 1) lieDown(P, sine(k0.lie * (1 - rise)), true);
    else { P.pitch = k0.pitch * (1 - settle); neckMix(P, k0.neck, DNECK.walk, settle); }
    const t0 = k0.lie > 0.02 ? 0.8 : 0.3, du = IN0[0] - k0.u, dO = IN0[1] - k0.o, dist = Math.hypot(du, dO), toWall = Math.atan2(du, dO);
    const x = ramp(rr, t0, 2.4), s = trip(x, 0.15), go = x > 0 && x < 1 ? clamp01(Math.min(x / 0.08, (1 - x) / 0.12)) : 0;
    st.u = k0.u + du * s; st.o = k0.o + dO * s; st.th = lerpA(k0.th, toWall, sm(ramp(rr, t0 - 0.3, t0 + 0.3)));
    if (dist > 0.02 && go > 0) { const nod = pace(P, s * dist / STRIDE, STRIDE, go, calm); neckAdd(P, DNECK.walk, go); P.neck[0] += 0.05 * nod * go; }
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    // (a look before the build is done: the picture stays still, the build hurries, and the show's clock starts when it is ready)
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return', calm = L.calm;
    if (ret && !this.shown) { this.hideAll(); return; }
    if (showing) this.shown = true;
    const t = showing ? L.t - (this.off || 0) : this.lastShow || 0; if (showing) this.lastShow = t;
    const rr = ret ? L.r : 0, rig = this.rig, mu = this.mat.userData.u, from = this.from, u = this.u;
    const aOut = this.aOut; this.aOut = false;                    // (the stag is out in the building: src/escape/stag.js)
    const rk = ret ? clamp01(rr / 3.0) : 0;
    // the water out from under the screen, and back; the deer drawn in at the wall's foot, and out again
    const spread = showing ? ease.out(ramp(t, T_SPREAD[0], T_SPREAD[1])) : ret && from ? from.spread * (1 - ease.inOut(ramp(rr, 2.2, 3.0))) : 0;
    const draw = showing ? ramp(t, T_DRAW[0], T_DRAW[1]) : ret && from ? from.show * (1 - ramp(rr, 2.3, 2.85)) : 0;
    u.uSpread.value = spread; const rate = calm ? 0.5 : 1, clk = t + rr; if (rate !== this.rate) { this.flowOff = (this.flowOff || 0) + clk * ((this.rate || rate) - rate); this.rate = rate; } u.uT.value = clk * rate + (this.flowOff || 0); u.uFlow.value = 1; this.pool.visible = spread > 0.002;      // (the water's flow: a phase that changes pace without a jump when Reduce motion is switched)
    mu.uShow.value = draw;
    const on = draw > 0.001;
    for (let i = 0; i < 2; i++) {
      const P = this.P[i], st = this.st[i], vis = on && !(i === 0 && aOut);
      showDeer(rig, this.D[i], vis);
      if (!vis) continue;
      if (ret && from) this.home(i, rr, calm, P, st); else this.deer(i, t, calm, P, st);
      L.floor(st.u, st.o, this.v); P.x = this.v.x; P.y = L.y; P.z = this.v.z; P.yaw = L.yawOf(Math.sin(st.th), Math.cos(st.th)); P.s = S;
      poseDeer(rig, this.D[i], P);
    }
    // their shadows: soft, one under the fore and one under the hind quarters
    let n = 0;
    for (let i = 0; i < 2; i++) {
      if (!on || (i === 0 && aOut)) continue;
      const P = this.P[i], c = Math.cos(P.yaw), s = Math.sin(P.yaw), k = 0.5 * draw;
      this.shadow.set(n++, P.x + s * 0.1, P.z + c * 0.1, 0.11, k); this.shadow.set(n++, P.x - s * 0.12, P.z - c * 0.12, 0.11, k);
    }
    this.shadow.count = n;
    // the rings: where a muzzle is in the water (from the clock, so any moment can be posed)
    this.rt = t; this.rrr = rr; this.rk = rk; this.rn = 0;
    if (on && showing && t >= C0) {
      const k1 = Math.floor((t - C0) / PERIOD);
      for (let k = Math.max(0, k1 - 1); k <= k1; k++) {
        const c = C0 + k * PERIOD;
        for (let i = 0; i < 2; i++) {
          if (i === 0 && aOut) continue;
          const d = MUZZLE[i], end = i ? 2.9 : 2.6;
          const lg = i ? HIND_LAG : 0; for (let j = 0; j < 4; j++) this.ring(c + lg + 0.9 + j * 0.45, d[0], d[1], 0.7 - 0.1 * j);
          this.ring(c + end + 0.15, d[0], d[1], 0.9);                                   // (the head comes up)
          if (i === 0) for (let j = 0; j < 3; j++) this.ring(c + end + 0.4 + j * 0.3, d[0] + 0.02, d[1] - 0.02, 0.35);   // (the drops off his muzzle)
        }
      }
    }
    for (let i = this.rn; i < NR; i++) this.ringU[i].w = 0;
    if (calm) for (let i = 0; i < this.rn; i++) this.ringU[i].w *= 0.6;

    // ---- sounds, as they happen
    this.lap.set((calm ? 0.003 : 0.0055) * spread);
    if (showing && !L.quiet && this.lastT >= 0) {
      const was = this.lastT, soft = calm ? 0.55 : 1, v = L.voice(), at = calm ? 0.05 : 0.01;
      // hooves on the floor, walking out
      for (let i = 0; i < 2; i++) { if (i === 0 && aOut) continue; const w0 = T_WALK[i][0], w1 = T_WALK[i][1]; for (let k = 1; k < 10; k++) { const tk = w0 + (w1 - w0) * k / 10; if (was < tk && t >= tk) noise(v, 0, { d: 0.04, vol: 0.005 * soft, bp: 1400, q: 2, attack: at }); } }
      if (t >= C0) {
        const r0 = Math.floor((Math.max(was, C0) - C0) / PERIOD);
        for (let j = 0; j < 2; j++) {
          const c = C0 + (r0 + j) * PERIOD, a = was - c, b = t - c;
          for (let k = 0; k < 6; k++) { const x = 1.0 + k * 0.32; if (a < x && b >= x) noise(v, 0, { d: 0.06, vol: 0.004 * soft, bp: 2200, q: 1.5, attack: at }); }      // (lapping)
          if (!aOut && a < 3.4 && b >= 3.4) noise(v, 0, { d: 0.18, vol: 0.006 * soft, lp: 1200, hp: 300, attack: calm ? 0.04 : 0.015 });      // (a soft snort as he lifts his head)
          if (a < 4.9 && b >= 4.9) noise(v, 0, { d: 0.25, vol: 0.006 * soft, lp: 400, hp: 60, attack: calm ? 0.08 : 0.03 });       // (she settles on the bank)
        }
        // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
      }
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
});
