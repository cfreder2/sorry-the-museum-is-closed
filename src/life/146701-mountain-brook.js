// Albert Bierstadt, Mountain Brook (1863), Gallery 200. The word: plunge.
//
// A brook in the White Mountains, deep in a wood of birch and hemlock: the light comes down through the leaves from
// the upper left in long shafts, and finds a great lichened boulder in the middle of the picture, its top gone warm
// pink and cream; to the right of it the water comes over a dark ledge between mossy stones in one white thread and
// drops into a brown pool full of rounded cobbles, lit orange where the sun is on them; ferns, yellow-green, at the
// lower right. The museum's note is about the light: critics in 1863 praised his "contrast of light and shade". And
// over the fall, on the broken end of a pale branch that lies across the stones, in the brightest place in the shade,
// is the one living thing in the picture: a small bird, the museum says, singing. His few touches are a belted
// kingfisher's (a ragged crest, a slate-blue head, a white collar right round the neck, a dark band across a white
// breast, a dagger of a bill), standing up over the water as kingfishers do. The water plunges over the ledge; the
// bird above it is waiting to. So the word is plunge, and the show is the bird's.
//
// Look, and the brook comes out from under the picture over the floor: the brown pool spreads from the foot of the
// wall, and his stones come up out of it, the lichened boulder on the left with the sun on its crown, a dark ledge by
// the wall, mossy stones to the right; the pale broken branch lies over the boulder with its end out over the water;
// ferns unroll at the right; and the water starts to come over the ledge and fall into the pool. A dry rattle from
// behind the frame: the kingfisher comes out round the left side of it, swoops down over the boulder and lands on the
// broken end of the branch, flicking its tail. It looks about, then leans out and looks down into the pool (the
// moment before), and plunges: bill first, wings swept back, into the water, which closes over it in a ring of
// ripples. It bursts out again in a spray, wings beating hard, swings round over the pool and back to its branch, and
// shakes itself (a scatter of drops), puts its crest up and rattles. It does not fish: it bathes, as kingfishers do,
// so nothing is caught. While you keep looking it sits and looks about, and now and then dives again. When you stop,
// it flies off round the side of the frame, the stones go down into the floor and the water draws back under the
// picture.
//
// How it is made: three draw calls. (1) The brook: one sheet over the floor with one shader (the pool, brown and
// clear, its rings and the light running on it outwards, the room's own reflection in it; the shingle of rounded
// cobbles at the left in his pinks and oranges; the dark wet ground and moss round it all, its edge broken), and the
// fall over the ledge, a ribbon of falling white threads in the same mesh. (2) The stones and the branch: forms cast
// from the middle of each stone to a few planes with their corners rounded off, painted in their own shader (warm
// lichened granite for the boulder, the sun on its crown from the upper left as in his picture, lichen spots, cracks,
// moss on the tops of the others, all darker and glossy where they are wet; the branch silvery and grained, its
// broken end rust-red); over them a shell of his dabs, flat touches laid on the surface a little tilted, as Cotopaxi's rocks have,
// breaks their planes into paint and their edges into the ends of strokes; they rise through the floor and sink again. (3) Painted cards in one mesh (src/life/kingfisher.js):
// the kingfisher (his bird, as he paints it, a card for each way it can be seen, faded in as the last turns edge-on,
// so from every side there is a drawing of it and never a sliver), the ferns (two cards a frond, unrolling), and the
// drops of its splash and its shake. Nothing is solid: the toy drives through it all and rocks the pool. The boulder
// is 0.46 m, the branch's end 0.43 m, the bird's crest under 0.8 m, all well under the frame (its rail is at 0.96 m);
// the bird stands and dives 0.9 to 1.2 m out in the room (from a toy's eye on the floor it may stand in front of the
// picture, as a visitor would), and near the wall it only comes and goes beside the frame, never in front of the
// canvas. The build is in slices of a few milliseconds (the bird's sheet a cell a slice, then his three sheets of
// strokes, the stones one by one); a look that comes before it is done waits, the picture still. On a phone the
// sheets are half size.
//
// What gets out (src/escape/kingfisher.js): the kingfisher, loose in the rooms near by; while it is out, the branch is
// empty and the pool and its fall are all there is.
//
// The sounds are the brook's (a pool's murmur, the fall's hiss), the kingfisher's rattle, its wings, the splash. With
// "Reduce motion and flashing" on (read as the show runs) its wings beat at half the rate, the dive eases in more gently
// and the splash is quieter, the light on the water moves at half speed and the glints do not sparkle.
//
// It leaves out the trees, the shafts of sun and the sky, and the waterfall's upper falls; the bird never catches
// anything (a dive that took a fish would show an animal killed), and it never comes near the toy.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { lifeFor, ease, ramp, clamp01, lerp, flight } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { strokesJob } from './brush.js';
import { LOWMEM } from '../budget.js';
import { kingfisherAtlasJob, BirdCards, Kingfisher, birdPaint, POSE, wingbeat, KC } from './kingfisher.js';

const TAU = Math.PI * 2, sm = ease.smooth;
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---- the stage: u along the wall from the picture's middle (to the viewer's right), out from the canvas, y up from the floor
// The stones: u, out, top (m above the floor), radii along the wall, up, out; kind (0 lichened granite, 1 dark wet ledge,
// 2 mossy, 3 a cobble); seed.
const STONES = [
  // his boulder: a slab, its top flat and tilted to the light at the upper left, a sharp front edge over a steep face
  { u: -0.42, out: 0.55, top: 0.4, r: [0.52, 0.62, 0.42], kind: 0, seed: 3, crown: 0.6,
    slab: [[-0.3, 0.92, 0.22, 0.58], [0.04, 0.1, 1, 0.56], [0, 0.05, -1, 0.6], [-1, 0.12, 0.05, 0.56], [0.95, 0.08, 0.25, 0.52], [-0.62, 0.32, 0.72, 0.6], [0.55, 0.55, 0.5, 0.64]] },
  { u: 0.12, out: 0.33, top: 0.2, r: [0.17, 0.26, 0.13], kind: 1, seed: 7 },
  { u: 0.47, out: 0.44, top: 0.24, r: [0.19, 0.28, 0.17], kind: 2, seed: 11 },
  { u: 0.72, out: 0.8, top: 0.13, r: [0.12, 0.17, 0.11], kind: 2, seed: 19 },
  { u: -0.06, out: 0.1, top: 0.13, r: [0.13, 0.17, 0.1], kind: 2, seed: 41 },
  { u: 0.66, out: 0.12, top: 0.17, r: [0.15, 0.22, 0.11], kind: 0, seed: 43 },
  { u: 0.03, out: 1.13, top: 0.05, r: [0.08, 0.075, 0.065], kind: 3, seed: 23 },
  { u: -0.7, out: 1.05, top: 0.065, r: [0.095, 0.09, 0.08], kind: 3, seed: 29 },
  { u: -0.35, out: 1.22, top: 0.045, r: [0.065, 0.06, 0.055], kind: 3, seed: 31 },
];
// The broken branch: its root end down behind the boulder at the left, over the boulder's crown, its broken end out
// over the pool.
const BRANCH = [[-0.8, 0.015, 0.26], [-0.62, 0.3, 0.42], [-0.44, 0.41, 0.56], [-0.21, 0.405, 0.7], [0.07, 0.375, 0.86]];      // u, y (its middle), out
const BR = [0.036, 0.026];                                     // its radius, root to the break
const PERCH = [-0.04, 0.8];                                   // where the bird stands on it (u, out); the height is the branch's top there
const PLUNGE = [0.22, 1.0];                                   // where it goes into the water
const POOL = [0.08, 0.9, 0.52, 0.42];                         // the pool: its middle (u, out) and half sizes
const FALL = { u0: 0.07, u1: 0.18, back: 0.34, lip: 0.4, top: 0.205, foot: 0.5 };   // the fall over the ledge
const FERNS = [[0.66, 0.3, 0.2, 1.05], [0.8, 0.4, 0.75, 1.15], [0.9, 0.56, 1.25, 1.0], [0.6, 0.62, -0.2, 0.95], [0.86, 0.78, 1.7, 1.1], [0.95, 0.3, 0.6, 0.9], [0.62, 0.86, -0.6, 0.85], [-0.86, 0.5, -1.2, 0.9]];   // u, out, the way it leans (radians off straight out), size
const SIZE = 2.25;                                            // the bird: about 0.63 m bill to tail
const K0 = 1.15;                                              // and the whole stage (every measure above) made this much bigger

// ---- the timeline (seconds of show)
const T = {
  rattle: 2.0, in0: 2.35, in1: 3.6, dive: 5.3, period: 9.5,
  // in a dive cycle, from its start: lean out and look down, go, the water, under, out, back on the branch, shake, call
  lean: 0.55, go: 0.62, hit: 1.06, splash: 0.97, under: 1.3, up: 1.38, land: 2.48, shake0: 2.66, shake1: 3.14, call: 3.26,
};
const NDROP = 36;
let TOLD = false;

lifeFor(146701, {
  title: /^Mountain Brook/,
  word: 'plunge',
  stage: { out: 1.75, half: 1.35, cam: { dist: 2.9, height: 0.8, side: 0.4, fov: 58, lookU: 0.0, lookOut: 0.9, lookH: 0.95, floorOut: 1.3 } },
  wake: 2, ret: 2.2,
  linger: { near: 3.5, max: 25 },

  // The build is long for one frame (the bird's sheet alone is twenty-odd painted cells), so it is done a slice at a
  // time (the kit's L.slices); a look that comes before it is done waits for it with the picture still.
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
      for (const m of [this.brook, this.stones, this.cards]) m.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, CC = new Map(), col = (h, a = 0.14) => { const k = h + '|' + a; let c = CC.get(k); if (!c) CC.set(k, c = P.near(h, a)); return c.clone(); };
    const W = (u, y, out, v = new THREE.Vector3()) => L.floor(u * K0, out * K0, v).setY(L.y + y * K0);
    this.W = W;
    this.v = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), X: new THREE.Vector3(), Y: new THREE.Vector3(), cr: new THREE.Vector3(), cu: new THREE.Vector3() };
    const axes = new THREE.Vector4(L.tx, L.tz, L.nx, L.nz), O = L.floor(0, 0);

    // ---------------------------------------------------------- the bird's sheet, a cell a slice
    const atlas = yield* kingfisherAtlasJob(LOWMEM);
    yield;
    // his paint, as sheets of short strokes: the granite (pink-tan, warm greys, cream), the moss, the wood's floor
    {
      const css = (h, a = 0.06) => '#' + col(h, a).getHexString(), cs = list => list.map(([c, w]) => [css(c), w]), any = (x, y, r) => r() * TAU;
      this.tStone = yield* strokesJob({ size: LOWMEM ? 256 : 512, seed: 146702, n: LOWMEM ? 800 : 2400, len: LOWMEM ? [5, 11] : [9, 20], width: LOWMEM ? [3, 6] : [4, 10], bend: 0.4, lift: 0.14, base: css('#8e7866'),
        colors: cs([['#a08672', 3], ['#b39780', 2], ['#87735f', 2.4], ['#c2a68a', 1.4], ['#9a938a', 1.6], ['#766b60', 1.4], ['#d0b694', 0.8], ['#9c855a', 0.6]]), angle: any });
      this.tMoss = yield* strokesJob({ size: 256, seed: 146703, n: 1300, len: [4, 9], width: [3, 6], bend: 0.5, lift: 0.25, base: css('#2f341a', 0.1),
        colors: cs([['#4a5224', 3], ['#5d652a', 2], ['#3b421e', 2.4], ['#767832', 1.2], ['#8c903e', 0.7]]), angle: any });
      this.tEarth = yield* strokesJob({ size: LOWMEM ? 256 : 512, seed: 146704, n: LOWMEM ? 700 : 1700, len: LOWMEM ? [8, 18] : [16, 36], width: LOWMEM ? [4, 9] : [8, 18], bend: 0.6, lift: 0.08, base: css('#2a2118', 0.1),
        colors: cs([['#382b1e', 3], ['#46351f', 2.4], ['#5a4127', 1.6], ['#2e291b', 2], ['#6a4c2c', 0.9], ['#414228', 1.2], ['#86663a', 0.35]]), angle: any });
    }
    yield;

    // ---------------------------------------------------------- (1) the brook: the pool, the shingle, the ground, and the fall
    {
      const u0 = -1.02, u1 = 1.06, o0 = -0.05, o1 = 1.32, pos = [], kind = [], fq = [];
      const quad = (a, b, c, d, k, qa, qb, qc, qd) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) kind.push(k); fq.push(...qa, ...qb, ...qc, ...qa, ...qc, ...qd); };
      const F = (u, o) => W(u, 0.012, o).toArray();
      quad(F(u0, o0), F(u1, o0), F(u1, o1), F(u0, o1), 0, [0, 0], [0, 0], [0, 0], [0, 0]);
      // the fall: from behind the ledge's crown, over its lip, down its face into the pool (its v runs down it)
      const N = 12, prof = [];
      for (let i = 0; i <= N; i++) {
        const s = i / N; let o, y;
        if (s < 0.15) { o = lerp(FALL.back, FALL.lip, s / 0.15); y = FALL.top + 0.004 - 0.008 * (s / 0.15); }
        else { const q = (s - 0.15) / 0.85; o = FALL.lip + (FALL.foot - FALL.lip) * Math.pow(q, 1.4); y = (FALL.top - 0.004) * (1 - q * q) + 0.012 * q; }
        prof.push([o, y, s]);
      }
      for (let i = 0; i < N; i++) {
        const [oa, ya, sa] = prof[i], [ob, yb, sb] = prof[i + 1], wa = 1 + 0.25 * sa, wb = 1 + 0.25 * sb, cu = (FALL.u0 + FALL.u1) / 2, hw = (FALL.u1 - FALL.u0) / 2;
        quad(W(cu - hw * wa, ya, oa).toArray(), W(cu + hw * wa, ya, oa).toArray(), W(cu + hw * wb, yb, ob).toArray(), W(cu - hw * wb, yb, ob).toArray(), 1, [0, sa], [1, sa], [1, sb], [0, sb]);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(fq, 2));
      const spots = STONES.map(s => { const k = s.slab ? 0.58 : (1 - Math.pow(1 - s.top / s.r[1], 2)) ** 0.5; return new THREE.Vector4(s.u, s.out, s.r[0] * k + 0.01, s.r[2] * k + 0.01); });
      const u = this.bu = {
        uO: { value: O }, uAx: { value: axes }, uT: { value: 0 }, uSpread: { value: 0 }, uFlow: { value: 0 }, uCalm: { value: 0 }, uRise: { value: 0 },
        uRing: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uBird: { value: new THREE.Vector4(0, 0, 1, 0) }, uSplash: { value: new THREE.Vector4(PLUNGE[0], PLUNGE[1], 0, 0) }, uSpots: { value: spots },
        uFallU: { value: new THREE.Vector4(FALL.u0, FALL.u1, FALL.foot, 0) },
        cDeep: { value: col('#100b07', 0.08) }, cWater: { value: col('#2c1f12', 0.12) }, cAmber: { value: col('#6a4a28', 0.12) }, cLight: { value: col('#b99a6e', 0.12) }, cFoam: { value: col('#ddd6c4', 0.08) },
        cEarth: { value: col('#33281b', 0.12) }, cLitter: { value: col('#5e4326', 0.14) }, cMoss: { value: col('#4b5423', 0.12) }, cMossL: { value: col('#7f8a36', 0.1) },
        cCob: { value: col('#a8836a', 0.12) }, cCobL: { value: col('#d0a67c', 0.1) }, cCobD: { value: col('#5b4535', 0.12) }, tEarth: { value: this.tEarth }, tMoss: { value: this.tMoss }, tStone: { value: this.tStone },
        tRefl: { value: null }, reflMatrix: { value: new THREE.Matrix4() }, reflOn: { value: 0 }, reflY: { value: L.y },
      };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = 'attribute float aKind; attribute vec2 aQ; varying float vKind; varying vec2 vQ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vKind = aKind; vQ = aQ;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform vec3 uO; uniform vec4 uAx; uniform float uT, uSpread, uFlow, uCalm, uRise; uniform vec4 uRing[6], uBird, uSplash, uSpots[${STONES.length}], uFallU;
uniform vec3 cDeep, cWater, cAmber, cLight, cFoam, cEarth, cLitter, cMoss, cMossL, cCob, cCobL, cCobD; uniform sampler2D tEarth, tMoss, tStone;
uniform sampler2D tRefl; uniform mat4 reflMatrix; uniform float reflOn, reflY;
varying float vKind; varying vec2 vQ;
${GLSL}
vec3 fCol; float fA;`)
          .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy) / ${K0.toFixed(3)}, so = dot(lq, uAx.zw) / ${K0.toFixed(3)}; vec2 st = vec2(su, so);
  float tt = uT * mix(1.0, 0.5, uCalm);
  if (vKind > 0.5) {
    // ---- the fall: a glassy brown sheet over the lip, white threads running down it, ragged at its sides
    float x = vQ.x, v = vQ.y;
    float run = v * 2.6 - tt * 1.5;
    float th = vn(vec2(x * 18.0, run * 0.5)) * 0.6 + vn(vec2(x * 41.0 + 4.0, run * 1.2)) * 0.4;
    // (its edges ragged: the water breaking off its sides in strands and drops, more as it falls)
    float rag = 0.12 + 0.22 * v;
    float side = smoothstep(0.0, 0.1 + rag * vn(vec2(run * 5.0, x * 3.0 + 1.0)), x) * smoothstep(1.0, 0.9 - rag * vn(vec2(run * 5.0, x * 3.0 + 7.0)), x);
    side *= 1.0 - 0.6 * smoothstep(0.55, 0.85, vn(vec2(x * 30.0, run * 2.0))) * smoothstep(0.2, 0.6, v);
    float white = smoothstep(0.5, 0.82, th) * (0.35 + 0.65 * smoothstep(0.25, 0.75, v));
    vec3 c = mix(cDeep * 1.6, cAmber, 0.35 + 0.3 * vn(vec2(x * 9.0, run)));
    c = mix(c, cFoam, white * 0.9);
    c += cLight * 0.25 * smoothstep(0.3, 0.0, abs(v - 0.3)) * (1.0 - white);      // (the light along the glassy lip)
    fCol = c; fA = side * uFlow * (0.22 + 0.75 * white) * smoothstep(1.0, 0.88, v) * step(0.001, uFlow);
  } else {
    // ---- where there is anything: out from the wall as it spreads, its far edge broken
    float n1 = vn(st * 6.0), n2 = vn(st * 17.0 + 3.0);
    float ea = texture2D(tEarth, st / 0.62).a;
    float reach = uSpread * 1.42 - so - 0.1 * abs(su) - 0.1 * (n1 - 0.5) - 0.16 * (ea - 0.6);
    float sideE = 1.0 - smoothstep(0.84, 0.96, abs(su - 0.04) + 0.08 * (n1 - 0.5) + 0.12 * smoothstep(0.6, 1.3, so) + 0.14 * (ea - 0.6));
    float farE = 1.0 - smoothstep(1.1, 1.22, so + 0.08 * (n2 - 0.5) + 0.06 * abs(su) + 0.16 * (ea - 0.6));
    float a0 = smoothstep(0.0, 0.05, reach) * sideE * farE;
    if (a0 < 0.004) discard;
    // ---- the pool: from the fall's foot out, widening, its edge wandering
    vec2 pq = (st - vec2(${POOL[0]}, ${POOL[1]})) / vec2(${POOL[2]}, ${POOL[3]});
    float pool = 1.0 - length(pq) - 0.16 * (vn(st * 4.0 + 9.0) - 0.5);
    float chan = 1.0 - length((st - vec2(${(FALL.u0 + FALL.u1) / 2}, ${FALL.foot + 0.03})) / vec2(0.1, 0.14));
    pool = max(pool, chan);
    float pw = smoothstep(-0.02, 0.1, pool) * smoothstep(0.0, 0.1, reach + 0.06);
    // ---- the ground round it: his wood's floor (dark earth, fallen leaves), moss in drifts
    float lit = vn(st * 2.2 + 30.0);
    vec4 e1 = texture2D(tEarth, st / 0.62), e2 = texture2D(tEarth, st / 1.7 + 0.37);
    vec3 gc = mix(e1.rgb, e2.rgb, 0.35);
    float mz = smoothstep(0.5, 0.7, vn(st * 4.5 + 11.0)) * smoothstep(0.15, 0.4, abs(su - 0.05) + 0.3 * so);
    gc = mix(gc, texture2D(tMoss, st / 0.3).rgb, mz * 0.85);
    // a few rounded cobbles along the pool's front and at the left, his pinks in the light, dark in the gaps
    vec2 cq = st * vec2(8.0, 9.0) + (vec2(vn(st * 6.0), vn(st * 6.0 + 3.0)) - 0.5) * 0.7;
    vec3 cell = cobble(cq);
    float cobZone = smoothstep(0.62, 0.9, vn(st * 3.0 + 5.0) * 0.55 + smoothstep(0.05, -0.55, su) * 0.45 + smoothstep(0.62, 0.95, so) * 0.25);
    float stoneA = smoothstep(0.05, 0.15, cell.x + 0.08 * (vn(st * 40.0) - 0.5)) * cobZone;
    vec3 cc = texture2D(tStone, st / 0.2).rgb * mix(0.3, 0.95, cell.z) * (0.7 + 0.3 * cell.y);
    gc = mix(gc * (1.0 - 0.35 * smoothstep(0.0, 0.1, cell.x + 0.1) * cobZone), cc, stoneA);
    gc *= 0.62 + 0.4 * lit;
    // the stones' feet: dark and wet round each one
    float foot = 0.0;
    for (int i = 0; i < ${STONES.length}; i++) { vec4 s = uSpots[i]; vec2 d = (st - s.xy) / max(s.zw * mix(0.4, 1.0, uRise), vec2(1e-3)); float r = length(d); foot = max(foot, smoothstep(1.35, 0.95, r) * step(0.01, uRise)); }
    gc *= 1.0 - 0.5 * foot;
    // ---- the water: clear brown over its own stones, deep in the middle, amber in the shallows
    vec2 flow = vec2(0.0, -tt * 0.07);
    float d1 = vn((st + flow) * vec2(5.0, 2.2)), d2 = vn((st + flow * 1.6) * vec2(11.0, 4.0) + 7.0);
    // rings: a train of ripples from each place something broke the water
    float rip = 0.0; vec2 grad = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      vec4 Q = uRing[i]; if (Q.w <= 0.0) continue;
      vec2 dv = st - Q.xy; float r = length(dv) + 1e-4, x = r - (0.015 + 0.32 * Q.z), wd = 0.035 + 0.04 * Q.z;
      float env = exp(-x * x / (wd * wd)) * Q.w * exp(-Q.z * 1.6) * smoothstep(0.0, 0.06, Q.z);
      rip += env * cos(x * 70.0); grad += dv / r * env * (-sin(x * 70.0));
    }
    float depth = smoothstep(-0.02, 0.5, pool);
    vec3 under = mix(mix(cAmber * 0.8, cc * 0.7, stoneA * 0.7), cDeep, depth * 0.85);
    vec3 wc = mix(under, cWater, 0.35);
    // the light on it, running out from the fall in long streaks, and broken by the rings
    float streak = smoothstep(0.62, 0.9, vn(vec2(su * 7.0 + grad.x * 0.4, (so - tt * 0.09) * 1.6))) * smoothstep(0.35, 0.75, d1);
    wc += cLight * streak * 0.32 * (0.4 + 0.6 * lit);
    float glint = smoothstep(0.84, 0.97, vn(vec2(su * 26.0, (so - tt * 0.05) * 9.0)) * d2) * mix(0.6 + 0.4 * sin(uT * 3.1 + su * 40.0), 0.75, uCalm);
    wc += cFoam * glint * 0.45 * lit;
    // the room's reflection in it, bent by the rings, and the lit and dark faces of the ripples
    vec4 rp = reflMatrix * vec4(lifeP, 1.0); vec2 ruv = rp.xy / rp.w + grad * 0.02;
    float on = reflOn * (1.0 - step(0.08, abs(lifeP.y - reflY)));
    vec3 refl = min(texture2D(tRefl, ruv, 1.0).rgb, vec3(1.2));
    wc = mix(wc, wc * 0.7 + refl * 0.35, on * 0.6);
    float rl = dot(grad, vec2(-0.6, 0.8));
    wc += cFoam * max(rl, 0.0) * 0.5; wc *= 1.0 - 0.35 * clamp(-rl, 0.0, 1.0);
    // foam at the fall's foot, sliding out
    vec2 ff = (st - vec2((uFallU.x + uFallU.y) * 0.5, uFallU.z + 0.05)) / vec2(0.15, 0.12);
    float foam = exp(-dot(ff, ff)) * uFlow * (0.3 + 0.7 * smoothstep(0.25, 0.85, vn(st * 22.0 + vec2(0.0, -tt * 1.4)))) * 0.38;
    wc = mix(wc, cFoam, foam * 0.8);
    // the white water where it went in (and came out): a boil of foam, spreading and breaking up
    { vec2 sd = (st - uSplash.xy) / (0.07 + 0.12 * uSplash.w); float sp = exp(-dot(sd, sd) * 1.4) * uSplash.z * (0.35 + 0.65 * smoothstep(0.2, 0.85, vn(st * 26.0 + uSplash.w * 3.0)));
      wc = mix(wc, cFoam * 0.8, clamp(sp * 0.7, 0.0, 0.5)); }
    // the bird's own shadow on the water under it
    vec2 bd = (st - uBird.xy) / (0.07 + 0.1 * uBird.z); float bs = exp(-dot(bd, bd) * 1.6) * uBird.w * (1.0 - smoothstep(0.1, 0.7, uBird.z));
    wc *= 1.0 - 0.45 * bs;
    // the edge: a little sheen of wet where water meets ground
    float wet = smoothstep(-0.12, 0.0, pool) * (1.0 - pw);
    vec3 c = mix(gc * (1.0 - 0.35 * wet), wc, pw);
    fCol = c * 0.92; fA = a0 * 0.97;
  }
}`)
          .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'bierstadt-brook';
      this.brook = new THREE.Mesh(g, m); this.brook.renderOrder = 5; L.add(this.brook);
      Object.assign(u, L.mirrored(this.brook));
    }
    yield;

    // ---------------------------------------------------------- (2) the stones and the branch
    {
      const geos = [], R = L.rand;
      for (const S of STONES) { geos.push(this.stone(L, S, col)); yield; }
      geos.push(this.branch(L, col)); yield;
      // merged into one (position, normal, colour, and per vertex: kind, how far it sinks, seed; along the branch)
      let n = 0; for (const g of geos) n += g.attributes.position.count;
      const g = new THREE.BufferGeometry(), names = { position: 3, normal: 3, color: 3, aS: 4, aLoc: 3 };
      for (const [name, sz] of Object.entries(names)) { const a = new Float32Array(n * sz); let o = 0; for (const q of geos) { a.set(q.attributes[name].array, o); o += q.attributes[name].array.length; } g.setAttribute(name, new THREE.BufferAttribute(a, sz)); }
      const idx = []; let base = 0; for (const q of geos) { const ix = q.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + base); base += q.attributes.position.count; }
      g.setIndex(idx);
      const su = this.su = { uRise: { value: 0 }, uFloor: { value: L.y }, uSun: { value: new THREE.Vector3(-L.tx * 0.62 + L.nx * 0.3, 0.72, -L.tz * 0.62 + L.nz * 0.3).normalize() },
        uAx: { value: axes }, tStone: { value: this.tStone }, tMoss: { value: this.tMoss },
        cWarm: { value: col('#e6c39a', 0.05) }, cShade: { value: col('#2a2219', 0.1) }, cWet: { value: col('#1f1912', 0.1) }, cRust: { value: col('#6a3a22', 0.08) },
        cBark: { value: col('#5a5244', 0.1) }, cBarkL: { value: col('#a1977e', 0.08) }, cMossSun: { value: col('#b0ae4e', 0.06) } };
      // (unlit: the light on them is his, painted, from the upper left; the gallery's lamps do not change it)
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, fog: false });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, su);
        sh.vertexShader = 'attribute vec4 aS; attribute vec3 aLoc; varying vec4 vS; varying vec3 vLoc; varying vec3 vWN; uniform float uRise;\n' + sh.vertexShader
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vS = aS; vLoc = aLoc; transformed.y -= (1.0 - uRise) * aS.y; vWN = normalize(mat3(modelMatrix) * normal);');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform float uRise, uFloor; uniform vec3 uSun; uniform vec4 uAx; uniform sampler2D tStone, tMoss; uniform vec3 cWarm, cShade, cWet, cRust, cBark, cBarkL, cMossSun;
varying vec4 vS; varying vec3 vLoc; varying vec3 vWN;
${GLSL}`)
          .replace('#include <color_fragment>', `#include <color_fragment>
  if (lifeP.y < uFloor - 0.001) discard;
  // a dab of his paint laid on the stone (kind 10 and up): a few loaded strokes side by side, ragged at the ends
  float dab = step(9.5, vS.x), dj = 1.0, dl = 1.0;
  if (dab > 0.5) {
    vec2 dp = vColor.xy * 2.0 - 1.0;
    float e = length(dp * vec2(1.0, 1.15)) + 0.22 * (vn(dp * 2.6 + vS.z) - 0.5) + 0.25 * smoothstep(0.55, 1.0, abs(dp.y)) * (vn(vec2(dp.x * 9.0, vS.z)) - 0.5);
    float bristle = vn(vec2(dp.x * 11.0 + vS.z, dp.y * 1.2));
    if (e > 0.92 - 0.25 * (1.0 - bristle) * smoothstep(0.3, 0.9, abs(dp.y))) discard;
    dj = 0.97 + 0.06 * vColor.z; dl = 0.98 + 0.04 * smoothstep(-0.2, 0.9, dp.x) + 0.03 * (bristle - 0.5);
  }
  vec3 fn = normalize(cross(dFdx(lifeP), dFdy(lifeP))); if (dot(fn, vWN) < 0.0) fn = -fn;
  vec3 N = dab > 0.5 ? normalize(vWN) : normalize(normalize(vWN) + 0.35 * fn);
  float kind = vS.x - 10.0 * dab, h = lifeP.y - uFloor, sun = dot(N, uSun);
  vec3 q = vLoc;
  vec3 an = abs(vec3(dot(N.xz, uAx.xy), N.y, dot(N.xz, uAx.zw))); an = pow(an, vec3(3.0)); an /= (an.x + an.y + an.z);
  vec3 c;
  if (kind < 3.5) {
    // his stone, laid on from three sides; weathered in broad patches; lichen; the joints dark
    vec3 tx = texture2D(tStone, q.zy / 0.42).rgb * an.x + texture2D(tStone, q.xz / 0.42 + 0.37).rgb * an.y + texture2D(tStone, q.xy / 0.42 + 0.71).rgb * an.z;
    float n1 = vn3(q * 30.0), n2 = vn3(q * 8.0 + 4.0), n4 = vn3(q * 3.0 + 2.0), n5 = vn3(q * 16.0 + 9.0);
    // broad passages of his granite (pink-tan and grey), the strokes over them only a little
    vec3 st = mix(vec3(0.27, 0.18, 0.13), vec3(0.2, 0.19, 0.17), smoothstep(0.35, 0.65, n4)) * (0.78 + 0.35 * n2) * (0.9 + 0.2 * n5);      // (linear: his pink-tan and grey)
    st = mix(st, tx, 0.35);
    st = mix(st, st * vec3(0.86, 0.9, 0.98), 0.6 * smoothstep(0.45, 0.7, n4));
    float li = smoothstep(0.62, 0.72, vn3(q * 18.0 + 5.0) * 0.75 + n1 * 0.25) * (kind < 0.5 ? 1.0 : 0.4);
    st = mix(st, vec3(0.42, 0.42, 0.35), 0.2 * li);
    st = mix(st, vec3(0.34, 0.21, 0.06), 0.25 * smoothstep(0.7, 0.8, vn3(q * 11.0 + 8.0)) * (kind < 0.5 ? 1.0 : 0.0));
    // (his cracks: thin, jagged and broken into short lengths, never one smooth curve; a long arc on the slab's face
    // read as a closed eye or a little doorway)
    vec3 qw = q * 6.0 + 2.0 + (vec3(vn3(q * 31.0), vn3(q * 31.0 + 7.0), vn3(q * 31.0 + 3.0)) - 0.5) * 0.35;
    float crack = smoothstep(0.018, 0.0, abs(vn3(qw) - 0.5)) * smoothstep(0.3, 0.6, n2) * smoothstep(0.5, 0.65, vn3(q * 24.0 + 5.0)) * 0.8;
    st *= 1.0 - 0.6 * crack;
    if (kind > 2.5) st *= vec3(0.86, 0.74, 0.64);      // (the cobbles: his pinker, rounder stones, wet)
    if (kind > 0.5 && kind < 1.5) st *= 0.55;           // (the ledge: dark, always wet)
    // moss on the tops: his olive and yellow-green, dark between
    vec3 ms = texture2D(tMoss, q.xz / 0.12).rgb;
    float moss = smoothstep(0.42, 0.8, N.y + (vn3(q * 9.0 + 1.0) - 0.5) * 0.7) * (kind > 1.5 && kind < 2.5 ? 1.0 : kind > 0.5 && kind < 1.5 ? 0.7 : kind < 0.5 ? 0.5 : 0.0);
    moss *= smoothstep(0.02, 0.06, h);
    c = mix(st, ms, clamp(moss, 0.0, 1.0));
    // his light: the shade side deep, the faces to the upper left lit, the boulder's crown warm cream in the sun
    float lam = smoothstep(-0.3, 0.9, sun);
    c *= mix(0.18, 0.95, lam * lam * (3.0 - 2.0 * lam));
    float crown = smoothstep(0.55, 0.95, sun) * smoothstep(0.12, 0.3, h) * (kind < 0.5 ? 1.0 : 0.35);
    c = mix(c, mix(cWarm * (0.86 + 0.3 * n1), cMossSun, moss), crown * 0.38);
    c = mix(c, c * cShade * 3.0, smoothstep(0.1, -0.5, sun) * 0.4);
    // dark and glossy where the water wets them
    c = mix(c, cWet, clamp(smoothstep(0.06, 0.0, h) * 0.75 + (kind > 0.5 && kind < 1.5 ? 0.2 : 0.0), 0.0, 0.85));
    c *= (0.6 + 0.4 * smoothstep(0.0, 0.12, h)) * 0.88;
    if (kind < 0.5) c *= 0.45 + 0.55 * smoothstep(0.02, 0.26, h + 0.12 * max(N.y, 0.0));      // (his boulder's dark undercut)
    c *= dj * dl;
  } else {
    // the branch: grey-brown wood, its grain along it, paler where the light finds it; the break rust-brown
    float along = vS.w, ang = q.x;
    float grain = vn(vec2(along * 2.4, ang * 5.0)) * 0.55 + vn(vec2(along * 11.0, ang * 14.0)) * 0.45;
    c = mix(cBark, cBarkL, smoothstep(0.25, 0.85, grain));
    c *= 0.75 + 0.25 * vn(vec2(along * 0.9, ang * 1.5));
    c = mix(c, cRust * (0.75 + 0.4 * grain), smoothstep(4.5, 5.5, kind));
    float lam = smoothstep(-0.3, 0.9, sun);
    c *= mix(0.4, 1.1, lam);
    c = mix(c, cWarm, smoothstep(0.6, 0.95, sun) * 0.25);
  }
  diffuseColor.rgb = c;`);
      };
      m.customProgramCacheKey = () => 'bierstadt-stones';
      this.stones = new THREE.Mesh(g, m); L.add(this.stones);
    }
    yield;

    // ---------------------------------------------------------- (3) the cards: the bird, the ferns, the drops
    {
      const C = this.C = new BirdCards(12 + FERNS.length * 2 + NDROP);
      this.bird = new Kingfisher(C);
      this.fern = FERNS.map(() => [C.add([768, 384, 256, 128]), C.add([768, 256, 256, 128])]);
      const fernTint = [col('#cfd28a', 0.1), col('#b5bf72', 0.1), col('#e0d48c', 0.1)];
      this.fern.forEach((f, i) => { C.tint(f[0], fernTint[i % 3]); C.tint(f[1], fernTint[i % 3]); });
      this.drops = Array.from({ length: NDROP }, () => C.add('drop'));
      { const tints = [col('#c9cdc6', 0.06), col('#e2e0d6', 0.06), col('#a8b0aa', 0.06), col('#b9ab92', 0.1)]; this.drops.forEach((i, k) => C.tint(i, tints[(k * 7 + 3) % tints.length])); }
      // each drop's own launch: which burst (0 the dive, 1 coming out, 2 the shake), its speed and way
      const R = L.rand;
      // (the splash is a crown: most of them thrown up and out together the moment the bill goes in, big enough to read)
      this.dropV = this.drops.map((_, i) => { const b = i < 18 ? 0 : i < 26 ? 1 : 2, a = (b === 0 ? i / 18 * TAU + R() * 0.3 : R() * TAU), up = b === 2 ? 0.4 + R() * 0.8 : b === 0 ? 1.7 + R() * 1.1 : 1.3 + R() * 1.0, out = b === 2 ? 0.8 + R() * 0.7 : b === 0 ? 0.55 + R() * 0.45 : 0.25 + R() * 0.5; return { b, x: Math.cos(a) * out, z: Math.sin(a) * out, y: up, s: b === 0 ? 0.008 + R() * R() * 0.03 : b === 1 ? 0.01 + R() * 0.012 : 0.008 + R() * 0.01, d: R() * 0.1 }; });
      const m = birdPaint({ glow: 0.52, low: LOWMEM, map: atlas });
      this.cu = m.userData.u;
      this.cards = new THREE.Mesh(C.geo, m); this.cards.frustumCulled = false; this.cards.renderOrder = 6; L.add(this.cards);      // (after the water: its fades are blended)
      this.B = POSE(); this.B.size = SIZE; this.B2 = POSE(); this.B2.size = SIZE;
    }
    yield;

    // ---------------------------------------------------------- the ways it flies
    {
      const per = this.perch = this.branchTop(L, PERCH[0], PERCH[1], new THREE.Vector3());
      this.faceR = Math.atan2(L.tx * 1 + L.nx * 0.18, L.tz * 1 + L.nz * 0.18);          // facing along the wall to the right, a little to the room
      this.faceL = Math.atan2(-L.tx + L.nx * 0.18, -L.tz + L.nz * 0.18);
      const p = (u, y, o) => W(u, y, o);
      this.pIn = flight([p(-0.78, 1.02, 0.04), p(-0.95, 0.84, 0.42), p(-0.82, 0.64, 0.98), p(-0.5, 0.55, 1.12), p(-0.26, 0.5, 0.96), p(-0.13, per.y - L.y + 0.13, 0.85)], { closed: false });
      this.pOut = flight([p(PLUNGE[0] + 0.02, -0.3, PLUNGE[1] + 0.01), p(PLUNGE[0] + 0.05, -0.04, PLUNGE[1] + 0.05), p(0.36, 0.26, 1.1), p(0.32, 0.52, 1.28), p(0.04, 0.62, 1.3), p(-0.28, 0.54, 1.08), p(-0.15, per.y - L.y + 0.11, 0.85)], { closed: false });
      this.ex = p(-0.8, 1.04, 0.04);
      this.tmp = { P: new THREE.Vector3(), Q: new THREE.Vector3(), D: new THREE.Vector3(), F: new THREE.Vector3(), E: new THREE.Vector3() };
      this.wPlunge = p(PLUNGE[0], 0, PLUNGE[1]);
      // when its bill meets the water (the splash is then); and where its body sits on the branch (the shake's drops fly from there)
      const B = this.B2; this.tSplash = T.hit;
      for (let c = T.go; c < T.under; c += 0.004) { this.birdAt(L, T.dive + c, B, false); if (this.bird.bill(B, this.tmp.E).y <= L.y + 0.004) { this.tSplash = c; break; } }
      this.perched(B, 0, 0); this.perchBody = B.pos.clone();
    }
    this.hideAll();
  },

  // A stone: the rays from its middle to the planes of a block with its corners rounded off, roughened, sunk in the
  // floor; painted per vertex in its base colour (the shader does the rest).
  stone(L, S, col) {
    let s = S.seed * 9301 + 49297; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const g0 = mergeVertices(new THREE.IcosahedronGeometry(1, S.kind === 3 ? 2 : S.kind === 0 ? 4 : 3).deleteAttribute('normal').deleteAttribute('uv'));
    const p = g0.attributes.position, n = p.count, planes = [];
    // (in the stone's own measure: x along the wall, y up, z out into the room; each plane [nx, ny, nz, how far out])
    if (S.slab) planes.push(...S.slab);
    else {
      for (let i = 0; i < 11; i++) { const a = R() * TAU, z = R() * 1.7 - 0.85, q = Math.sqrt(1 - z * z); planes.push([Math.cos(a) * q, z, Math.sin(a) * q, (S.kind === 3 ? 0.8 : 0.64) + R() * 0.2]); }
      planes.push([0, 1, 0, 0.86 + R() * 0.08]);      // (a flattish crown)
    }
    for (const q of planes) { const l = Math.hypot(q[0], q[1], q[2]); q[0] /= l; q[1] /= l; q[2] /= l; }
    const v = new THREE.Vector3(), cy = S.top - S.r[1] * (S.crown || 1);
    const base = S.kind === 0 ? col('#8f7560', 0.12) : S.kind === 1 ? col('#3c3427', 0.12) : S.kind === 2 ? col('#5a4f3a', 0.12) : col('#a17e64', 0.12);
    const C = new Float32Array(n * 3), A = new Float32Array(n * 4), Lc = new Float32Array(n * 3), face = new Int16Array(n), clear = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(p, i).normalize();
      // soft minimum of the ellipsoid and the planes (sharp for his slab); and which plane it lies on, and how far inside it
      const K = S.kind === 3 ? 0.05 : S.slab ? 0.012 : 0.024; let acc = Math.exp(-1 / K), r1 = 1, r2 = 1e9, fi = -1;
      planes.forEach(([a, b, c, d], k) => { const dd = v.x * a + v.y * b + v.z * c; if (dd > 0.05) { const rr = d / dd; acc += Math.exp(-rr / K); if (rr < r1) { r2 = r1; r1 = rr; fi = k; } else if (rr < r2) r2 = rr; } });
      face[i] = fi; clear[i] = fi >= 0 ? r2 / r1 : 0;
      let r = -K * Math.log(acc);
      r *= 1 + (S.slab ? 0.012 : 0.05) * (Math.sin(v.x * 9 + S.seed) * Math.sin(v.y * 7 - S.seed) * Math.sin(v.z * 8 + 1.3)) + (S.slab ? 0.008 : 0.02) * Math.sin(v.x * 23 + v.z * 17 + S.seed) * Math.sin(v.y * 21 - S.seed);
      const x = v.x * r * S.r[0], y = v.y * r * S.r[1] + cy, o = v.z * r * S.r[2];
      const w = L.floor((S.u + x) * K0, (S.out + o) * K0, v).setY(L.y + y * K0);
      p.setXYZ(i, w.x, w.y, w.z);
      const k = 0.9 + 0.2 * R(); C[i * 3] = base.r * k; C[i * 3 + 1] = base.g * k; C[i * 3 + 2] = base.b * k;
      A[i * 4] = S.kind; A[i * 4 + 1] = (S.top + 0.02) * K0; A[i * 4 + 2] = S.seed * 1.7; A[i * 4 + 3] = 0;
      Lc[i * 3] = x + S.seed * 3.1; Lc[i * 3 + 1] = y; Lc[i * 3 + 2] = o;
    }
    g0.computeVertexNormals();
    // over its flat faces, his dabs (as Cotopaxi's rocks have them): long touches laid flat on the face they are on, down
    // the slope of a steep face and across a level one, each well inside its face, so the planes read as paint and the
    // edges stay the stone's own
    const nd = S.kind === 0 ? 900 : S.kind === 3 ? 0 : 260, pos = [], nor = [], dcol = [], aS = [], loc = [], idx = [];
    const P = new THREE.Vector3(), Nv = new THREE.Vector3(), Ns = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const fn = planes.map(([a, b, c]) => new THREE.Vector3(L.tx * a / S.r[0] + L.nx * c / S.r[2], b / S.r[1], L.tz * a / S.r[0] + L.nz * c / S.r[2]).normalize());
    let placed = 0;
    for (let d = 0; d < nd * 4 && placed < nd; d++) {
      const vi = Math.floor(R() * n); if (face[vi] < 0 || clear[vi] < (S.slab ? 1.22 : 1.2)) continue;      // (well inside its face: none past the outline)
      P.fromBufferAttribute(p, vi); if (P.y < L.y + 0.02) continue;
      Nv.copy(fn[face[vi]]); Ns.fromBufferAttribute(g0.attributes.normal, vi);      // (laid flat on its face; lit with the stone's own normal there, as the stone round it is)
      // its long way: down a steep face's slope; across a level face, along the wall, give or take
      if (Nv.y > 0.8) { const a = (R() - 0.5) * 0.6; T2.set(L.tx * Math.cos(a) + L.nx * Math.sin(a), 0, L.tz * Math.cos(a) + L.nz * Math.sin(a)); T2.addScaledVector(Nv, -T2.dot(Nv)).normalize(); }
      else { T2.copy(up).addScaledVector(Nv, -Nv.y).normalize(); const a = (R() - 0.5) * 0.5; T1.crossVectors(Nv, T2); T2.multiplyScalar(Math.cos(a)).addScaledVector(T1, Math.sin(a)).normalize(); }
      T1.crossVectors(T2, Nv).normalize();
      const w = (S.kind === 0 ? 0.006 + 0.006 * R() : 0.005 + 0.004 * R()) * K0, l = w * (2.5 + 0.5 * R()), j = R(), b = pos.length / 3;
      const lq = [(Lc[vi * 3]), Lc[vi * 3 + 1], Lc[vi * 3 + 2]];
      for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const tx = qx * w, ty = qy * l;
        pos.push(P.x + T1.x * tx + T2.x * ty + Nv.x * 0.003, P.y + T1.y * tx + T2.y * ty + Nv.y * 0.003, P.z + T1.z * tx + T2.z * ty + Nv.z * 0.003);
        nor.push(Ns.x, Ns.y, Ns.z); dcol.push((qx + 1) / 2, (qy + 1) / 2, j); aS.push(10 + S.kind, (S.top + 0.02) * K0, S.seed * 1.7 + d * 0.37, 0); loc.push(...lq);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3); placed++;
    }
    if (pos.length) {
      const n0 = n, all = (name, extra, sz) => { const a = g0.attributes[name].array, o = new Float32Array(a.length + extra.length); o.set(a); o.set(extra, a.length); g0.setAttribute(name, new THREE.BufferAttribute(o, sz)); };
      g0.setAttribute('color', new THREE.BufferAttribute(C, 3)); g0.setAttribute('aS', new THREE.BufferAttribute(A, 4)); g0.setAttribute('aLoc', new THREE.BufferAttribute(Lc, 3));
      all('position', pos, 3); all('normal', nor, 3); all('color', dcol, 3); all('aS', aS, 4); all('aLoc', loc, 3);
      g0.setIndex([...g0.index.array, ...idx.map(i => i + n0)]);
      return g0;
    }
    g0.setAttribute('color', new THREE.BufferAttribute(C, 3)); g0.setAttribute('aS', new THREE.BufferAttribute(A, 4)); g0.setAttribute('aLoc', new THREE.BufferAttribute(Lc, 3));
    return g0;
  },
  // The branch: a grey limb on its curve, knotted, thinning to the break, the break splintered and rust-red inside.
  branch(L, col) {
    // the limb's line, a little crooked between its points; and a short broken bough off it, pointing up and back
    let s = 77; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const pts = BRANCH.map(([u, y, o], i) => L.floor((u + (i % 2 ? 0.015 : -0.01)) * K0, (o + (i % 2 ? -0.012 : 0.01)) * K0, new THREE.Vector3()).setY(L.y + y * K0));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const pos = [], nor = [], C = [], A = [], Lc = [], idx = [], base = col('#6f6655', 0.1), rust = col('#6a3a22', 0.06);
    const P = new THREE.Vector3(), Tn = new THREE.Vector3(), Nn = new THREE.Vector3(), Bn = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const tube = (cv, NS, r0, r1, knot, seed) => {
      const NR = 10, b0 = pos.length / 3;
      for (let i = 0; i <= NS; i++) {
        const f = i / NS; cv.getPointAt(f, P); cv.getTangentAt(f, Tn);
        Nn.crossVectors(Tn, up).normalize(); Bn.crossVectors(Nn, Tn).normalize();
        // knots and swellings along it, and its bark not quite round
        const r = lerp(r0, r1, f) * (1 + knot * (0.16 * Math.sin(f * 31 + seed) * Math.sin(f * 11 + seed * 2) + 0.12 * Math.exp(-Math.pow((f - 0.42) / 0.05, 2))));
        for (let j = 0; j <= NR; j++) {
          const a = j / NR * TAU, ca = Math.cos(a), sa = Math.sin(a), bark = 1 + 0.07 * Math.sin(a * 3 + f * 9 + seed) + 0.04 * Math.sin(a * 7 + seed);
          // the break: the last rings torn, splinters standing out on one side, the wood frayed back on the other
          const tear = i === NS ? Math.max(0, Math.sin(a * 2 + seed)) * 0.05 + (j % 3 === 0 ? R() * 0.03 : 0) - 0.012 * R() : i === NS - 1 ? Math.max(0, Math.sin(a * 2 + seed)) * 0.012 : 0;
          const rr = r * bark * (i === NS ? 0.7 + 0.3 * R() : 1);
          pos.push(P.x + (Nn.x * ca + Bn.x * sa) * rr + Tn.x * tear, P.y + (Nn.y * ca + Bn.y * sa) * rr + Tn.y * tear, P.z + (Nn.z * ca + Bn.z * sa) * rr + Tn.z * tear);
          nor.push(Nn.x * ca + Bn.x * sa, Nn.y * ca + Bn.y * sa, Nn.z * ca + Bn.z * sa);
          const k = i === NS ? 1 : 0, c = k ? rust : base;
          C.push(c.r, c.g, c.b); A.push(4 + k * 1.2, (BRANCH[2][1] + 0.36) * K0, seed, f * cv.getLength() * 8); Lc.push(a, f, seed);
        }
      }
      for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = b0 + i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      // the broken end: a rough fan of the wood inside, rust-brown, a little sunk in from the splinters
      const c0 = pos.length / 3; cv.getPointAt(1, P); cv.getTangentAt(1, Tn);
      pos.push(P.x + Tn.x * 0.004, P.y + Tn.y * 0.004, P.z + Tn.z * 0.004); nor.push(Tn.x, Tn.y, Tn.z); C.push(rust.r, rust.g, rust.b); A.push(5.2, (BRANCH[2][1] + 0.36) * K0, seed, 4); Lc.push(0, 1, seed);
      for (let j = 0; j < NR; j++) idx.push(c0, b0 + NS * (NR + 1) + j, b0 + NS * (NR + 1) + j + 1);
    };
    tube(curve, 34, BR[0] * K0, BR[1] * K0, 1, 1.3);
    // the bough: off the limb a third of the way along, up and back, snapped short
    const f0 = 0.34, Q0 = curve.getPointAt(f0, new THREE.Vector3()), T0 = curve.getTangentAt(f0, new THREE.Vector3());
    const side = new THREE.Vector3(L.nx, 0, L.nz).multiplyScalar(-1);
    const Q1 = Q0.clone().addScaledVector(T0, 0.03 * K0).addScaledVector(up, 0.06 * K0).addScaledVector(side, 0.03 * K0), Q2 = Q0.clone().addScaledVector(T0, 0.05 * K0).addScaledVector(up, 0.11 * K0).addScaledVector(side, 0.05 * K0);
    Q0.addScaledVector(up, BR[0] * 0.4 * K0);
    tube(new THREE.CatmullRomCurve3([Q0, Q1, Q2]), 8, 0.017 * K0, 0.011 * K0, 0.5, 4.1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aLoc', new THREE.Float32BufferAttribute(Lc, 3)); g.setIndex(idx);
    this.branchCurve = curve;
    return g;
  },
  // The top of the branch at (u, out): where the bird's feet go.
  branchTop(L, u, out, into) {
    const c = this.branchCurve, P = this.v.a; let best = 0, bd = 1e9;
    for (let i = 0; i <= 200; i++) { c.getPointAt(i / 200, P); const q = L.local(P.x, P.z), d = (q.u / K0 - u) ** 2 + (q.out / K0 - out) ** 2; if (d < bd) { bd = d; best = i / 200; } }
    c.getPointAt(best, into); into.y += lerp(BR[0], BR[1], best) * 0.92 * K0;
    return into;
  },

  hideAll() {
    if (this.done !== true) return;
    this.brook.visible = false; this.stones.visible = false; this.cards.visible = false;
    this.bu.uSpread.value = 0; this.bu.uFlow.value = 0; this.su.uRise.value = 0; this.bu.uRise.value = 0;
    this.bird.hide(); for (const f of this.fern) { this.C.hide(f[0]); this.C.hide(f[1]); } for (const i of this.drops) this.C.hide(i);
    this.C.flush();
  },
  start(L) {
    this.off = 0; this.hideAll(); this.lastT = -1; this.lastShow = 0; this.leave = null;
    if (!this.brookS) { const v = L.voice(); this.brookS = v.loop({ lp: 1300, hp: 220 }); this.fallS = v.loop({ lp: 5200, hp: 1500 }); }
  },
  back(L) {
    // where the bird is now, so that it flies off from there
    if (!this.live() || !this.B) { this.leave = null; return; }
    // (gone into the water, or going: it stays in the water, and the pool goes in with it)
    const B = this.B; this.leave = B.k > 0.05 && this.doing !== 'dive' && this.doing !== 'under' && B.pos.y > L.y + 0.05 ? { pos: B.pos.clone(), yaw: B.yaw, pitch: B.pitch, fly: B.fly, under: false } : null;
  },
  end(L) { this.hideAll(); if (this.brookS) { this.brookS.set(0); this.fallS.set(0); } },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  // ---------------------------------------------------------------- the bird, as a function of show time
  // Fills B for time t; returns what it is doing ('in', 'perch', 'lean', 'dive', 'under', 'out', 'shake').
  // Perched on the branch's end: upright, facing right, its tail flicking now and then, its head turning; lean (0 to 1)
  // leans it out over the water, looking down into it.
  perched(B, tt, lean) {
    B.yaw = this.faceR; B.pitch = lerp(0.78, 0.12, lean);
    B.pitch += Math.max(0, Math.sin(Math.max(0, (tt % 3.1) - 2.6) / 0.5 * Math.PI)) * 0.12;
    this.bird.stand(B, this.perch);
    const look = ((tt % 6.3) + 6.3) % 6.3, room = sm(ramp(look, 0.6, 0.9)) * (1 - sm(ramp(look, 2.0, 2.3))), down = sm(ramp(look, 3.4, 3.7)) * (1 - sm(ramp(look, 4.2, 4.5)));
    B.hyaw = lerp(0.62 * room - 0.25 * down, 0, lean);
    B.hpitch = lerp(-0.08 - 0.12 * down, -0.75, lean);
  },
  birdAt(L, t, B, calm) {
    const tm = this.tmp;
    B.roll = 0; B.sweep = 0; B.fluff = 0; B.k = 1; B.hyaw = 0; B.hpitch = -0.08; B.beat = 0; B.fly = 0;
    const beatHz = calm ? 4 : 8;
    if (t < T.in0) { B.k = 0; return 'off'; }
    if (t < T.in1) {
      // in: out round the left of the frame, down over the boulder, onto the branch
      const q = (t - T.in0) / (T.in1 - T.in0), s = ease.inOut(Math.min(1, q / 0.9));
      const f = this.pIn; f.at(s, B.pos); f.dir(s, tm.D);
      B.yaw = Math.atan2(tm.D.x, tm.D.z); B.pitch = Math.asin(Math.max(-1, Math.min(1, tm.D.y))) * 0.6; B.roll = f.bank(s) * 0.5;
      B.fly = 1; B.beat = wingbeat(t * beatHz);
      B.k = sm(ramp(t, T.in0, T.in0 + 0.25));
      // landing: wings up and spread, body up, and the flight folds away onto the perch
      const land = sm(ramp(q, 0.78, 1.0));
      if (land > 0) {
        const P = tm.P.copy(B.pos), yaw = B.yaw; this.perched(B, 0, 0); tm.Q.copy(B.pos);
        B.pos.lerpVectors(P, tm.Q, land); B.yaw = yaw + wrapA(this.faceR - yaw) * land; B.pitch = lerp(B.pitch, 0.78, land) + 0.45 * hump(q, 0.8, 1.0);
        B.beat = lerp(B.beat, 1.0, land); B.fly = 1 - sm(ramp(q, 0.92, 1.0));
      }
      return 'in';
    }
    // the dive cycle: the first at T.dive, then every T.period
    const c = t < T.dive ? -1 : (t - T.dive) % T.period, settle = t - T.in1;
    if (c < 0 || c > T.call + 0.4) { this.perched(B, t < T.dive ? settle : c - T.call, 0); B.pitch += 0.18 * Math.exp(-settle * 6) * Math.sin(settle * 18) * (settle < 0.8 ? 1 : 0); return 'perch'; }
    if (c < T.go) { this.perched(B, 0.1, sm(ramp(c, 0, T.lean))); B.pos.y -= 0.012 * Math.sin(Math.PI * ramp(c, T.lean, T.go)); return 'lean'; }
    if (c < T.hit) {
      // the plunge: a little spring up and out, then down bill first, the wings swept back
      const q = (c - T.go) / (T.hit - T.go);
      this.perched(B, 0.1, 1); tm.P.copy(B.pos);
      const Pw = this.wPlunge; tm.Q.copy(Pw).setY(L.y + 0.03);
      B.pos.lerpVectors(tm.P, tm.Q, Math.pow(q, calm ? 1.6 : 2.2)); B.pos.y += 0.07 * Math.sin(Math.PI * Math.min(1, q * 1.6)) * (1 - q);
      B.yaw = Math.atan2(tm.Q.x - tm.P.x, tm.Q.z - tm.P.z);
      B.pitch = lerp(0.12, -1.25, sm(ramp(q, 0.05, 0.55))); B.hpitch = B.pitch - 0.1; B.hyaw = 0;
      B.fly = sm(ramp(q, 0, 0.25)); B.sweep = sm(ramp(q, 0.25, 0.7)); B.beat = lerp(wingbeat(c * beatHz), 0.5, B.sweep);
      return 'dive';
    }
    if (c < T.under) {
      // in: on along the dive's own line and at its own angle, through the surface (the clip there takes it, bill
      // first), slowing as the water takes it
      const tau = c - T.hit, e = calm ? 1.6 : 2.2;
      this.perched(B, 0.1, 1); tm.P.copy(B.pos); tm.Q.copy(this.wPlunge).setY(L.y + 0.03);
      tm.D.subVectors(tm.Q, tm.P); const v0 = tm.D.length() * e / (T.hit - T.go); tm.D.normalize();
      B.pos.copy(tm.Q).addScaledVector(tm.D, v0 * tau - 0.5 * v0 / (T.under - T.hit) * tau * tau);
      B.yaw = Math.atan2(tm.D.x, tm.D.z); B.pitch = -1.25; B.hpitch = -1.35; B.hyaw = 0;
      B.fly = 1; B.sweep = 1; B.beat = 0.5;
      return 'dive';
    }
    if (c < T.up) { B.k = 0; return 'under'; }
    if (c < T.land) {
      // out: up through the surface in a burst, wings hard at it, round over the pool and back onto the branch
      const q = (c - T.up) / (T.land - T.up), x = Math.min(1, q / 0.88), s = 1 - Math.pow(1 - x, 1.6), f = this.pOut;      // (quick up out of the water, easing in to the branch)
      f.at(s, B.pos); f.dir(s, tm.D);
      B.yaw = Math.atan2(tm.D.x, tm.D.z); B.pitch = Math.asin(Math.max(-1, Math.min(1, tm.D.y))) * 0.7 + 0.2 * (1 - sm(ramp(q, 0, 0.15))); B.roll = f.bank(s) * 0.55;
      B.fly = 1; B.beat = wingbeat(c * beatHz * 1.15); B.sweep = 0.6 * (1 - sm(ramp(q, 0, 0.12)));
      B.hpitch = lerp(0.45, -0.08, sm(ramp(q, 0.05, 0.3)));      // (its bill up as it comes out, not down)
      const land = sm(ramp(q, 0.8, 1.0));
      if (land > 0) {
        const yaw = B.yaw; tm.P.copy(B.pos); this.perched(B, 0, 0); tm.Q.copy(B.pos);
        B.pos.lerpVectors(tm.P, tm.Q, land); B.yaw = yaw + wrapA(this.faceR - yaw) * land; B.pitch = lerp(B.pitch, 0.78, land) + 0.45 * hump(q, 0.82, 1.0);
        B.beat = lerp(B.beat, 1.0, land); B.fly = 1 - sm(ramp(q, 0.93, 1.0));
      }
      return 'out';
    }
    // back on the branch: it shakes the water off (fluffed, a quick shiver), then calls
    this.perched(B, c - T.land, 0);
    const sh = ramp(c, T.shake0, T.shake1);
    if (sh > 0 && sh < 1) { const a = Math.sin(Math.PI * sh); B.fluff = a; B.roll = a * 0.22 * Math.sin(c * (calm ? 22 : 44)); B.hyaw += a * 0.25 * Math.sin(c * (calm ? 18 : 36) + 1); }
    if (c > T.call - 0.1 && c < T.call + 0.5) { const a = hump(c, T.call - 0.1, T.call + 0.5); B.hpitch += 0.12 * a; B.hyaw -= 0.15 * a; }
    return sh > 0 && sh < 1 ? 'shake' : 'perch';
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play' || ph === 'linger', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }
    const st = L.t - (this.off || 0);
    if (showing) this.lastShow = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastShow || 0), calm = L.calm, bu = this.bu, C = this.C, B = this.B, tm = this.tmp;
    const loose = this.loose != null && Math.abs(this.loose - L.t) < 0.6;
    bu.uT.value = L.t; bu.uCalm.value = calm ? 1 : 0;
    // ---- the brook out from under the picture; the stones up through it; the fall begins; all back at the end
    const out = (ease.out(ramp(t, 0.05, 1.6))) * (ret ? 1 - ease.inOut(ramp(r, 0.7, 2.15)) : 1);
    const rise = ease.out(ramp(t, 0.35, 1.75)) * (ret ? 1 - ease.inOut(ramp(r, 0.45, 1.6)) : 1);
    const flow = sm(ramp(t, 1.3, 2.0)) * (ret ? 1 - sm(ramp(r, 0.2, 0.9)) : 1);
    bu.uSpread.value = out; bu.uRise.value = rise; this.su.uRise.value = rise; bu.uFlow.value = flow;
    const on = out > 0.002;
    this.brook.visible = on; this.stones.visible = rise > 0.002; this.cards.visible = on;
    this.cu.uClip.value = L.y + 0.008;
    // ---- the ferns: they unroll as the ground comes; and roll up again
    const unf = ease.out(ramp(t, 0.9, 2.3)) * (ret ? 1 - ease.inOut(ramp(r, 0.3, 1.3)) : 1);
    for (let i = 0; i < FERNS.length; i++) this.poseFern(L, i, unf, t);
    // ---- the bird
    let doing = 'off';
    if (loose) B.k = 0;
    else if (!ret) doing = this.doing = this.birdAt(L, t, B, calm);
    else this.flyOff(L, r, B, calm);
    if (!loose && !ret && rise < 0.98 && doing !== 'in') B.k = 0;
    if (loose || B.k <= 0.001) this.bird.hide(); else this.bird.pose(B);
    // its shadow on the water
    { const dx = B.pos.x - L.cx, dz = B.pos.z - L.cz; bu.uBird.value.set((dx * L.tx + dz * L.tz) / K0, (dx * L.nx + dz * L.nz) / K0, Math.max(0, B.pos.y - L.y) / K0, B.k * on); }
    // ---- the rings: from the fall's foot, all the time; and where the bird went in and came out
    const R = bu.uRing.value, cyc = t < T.dive ? -9 : (t - T.dive) % T.period + (ret ? r : 0);      // (the water's own clock: in the Return its rings, its foam and the drops go on and die away)
    for (let i = 0; i < 3; i++) { const a = ((t + (ret ? r : 0)) * 0.9 + i / 3 * 2.2) % 2.2; R[i].set(lerp(FALL.u0, FALL.u1, 0.3 + 0.2 * i) , FALL.foot + 0.02, a, 0.35 * flow); }
    const hitA = cyc - this.tSplash, upA = cyc - T.up;
    { const sa = hitA > 0 && hitA < 1.6 ? Math.exp(-hitA * 2.2) * sm(hitA / 0.06) : 0, ua = upA > 0 && upA < 1.2 ? 0.6 * Math.exp(-upA * 3) * sm(upA / 0.05) : 0; bu.uSplash.value.set(PLUNGE[0], PLUNGE[1], loose ? 0 : Math.max(sa, ua), Math.max(0, sa >= ua ? hitA : upA)); }
    R[3].set(PLUNGE[0], PLUNGE[1], Math.max(0, hitA) * 0.7, !loose && hitA > 0 && hitA < 3.2 ? 1.1 : 0);
    R[4].set(PLUNGE[0] + 0.03, PLUNGE[1] + 0.02, Math.max(0, upA) * 0.75, !loose && upA > 0 && upA < 3 ? 0.8 : 0);
    // (the toy, rocking the pool as it drives through)
    { const v = L.k.G.vehicle, sp = v ? Math.hypot(v.vel.x, v.vel.z) : 0, q = this.toyQ || (this.toyQ = { u: 0, out: 0 }), ta = this.toyAt || (this.toyAt = [0, 0, -99]);
      if (v) { const dx = v.pos.x - L.cx, dz = v.pos.z - L.cz; q.u = dx * L.tx + dz * L.tz; q.out = dx * L.nx + dz * L.nz; }
      this.toyRing = Math.max(0, (this.toyRing || 0) - dt);
      if (v && on && sp > 0.15 && q.out > 0 && q.out < 1.3 * K0 && Math.abs(q.u) < 0.9 * K0 && this.toyRing <= 0 && Math.abs(v.pos.y - L.y) < 0.4) { this.toyRing = 0.45; ta[0] = q.u / K0; ta[1] = q.out / K0; ta[2] = L.t; }
      const a = L.t - ta[2]; R[5].set(ta[0], ta[1], Math.max(0, a) * 0.8, a >= 0 && a < 2.5 ? 0.7 : 0); }
    // ---- the drops: the splash as it goes in, the spray as it comes out, the shake
    this.poseDrops(L, cyc, B, loose, calm);
    C.flush();
    // ---- what you hear
    if (this.brookS) { this.brookS.set(on ? 0.012 * out : 0, 0.4); this.fallS.set(flow * 0.006, 0.3); }
    if (showing && !L.quiet && this.lastT >= 0 && !loose) {
      const t1 = this.lastT, v = L.voice();
      if ((t1 < T.rattle && t >= T.rattle)) this.rattle(L, 1.0);
      if (t > T.dive) {
        const c0 = (t1 - T.dive) % T.period, c1 = (t - T.dive) % T.period;
        if (t1 >= T.dive || (t1 < T.dive && t >= T.dive)) {
          if (this.crossed(c0, c1, this.tSplash)) { noise(v, 0, { d: 0.35, vol: calm ? 0.02 : 0.045, lp: 2400, attack: calm ? 0.04 : 0.006 }); noise(v, 0.05, { d: 0.5, vol: 0.016, bp: 900, q: 0.8, attack: 0.02 }); }
          if (this.crossed(c0, c1, T.up)) noise(v, 0, { d: 0.4, vol: calm ? 0.015 : 0.03, bp: 1800, q: 0.6, attack: 0.01 });
          if (this.crossed(c0, c1, T.shake0 + 0.05)) noise(v, 0, { d: 0.45, vol: 0.012, bp: 3200, q: 0.9, attack: 0.03 });
          if (this.crossed(c0, c1, T.call)) this.rattle(L, 0.8);
        }
      }
      // its wings, a soft flutter while it flies
      if ((doing === 'in' || doing === 'out') && ((t * (calm ? 4 : 8)) % 1) < ((t1 * (calm ? 4 : 8)) % 1)) noise(v, 0, { d: 0.06, vol: 0.004, bp: 700, q: 0.7, attack: 0.01 });
      // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },

  // (has a cycle's clock gone past x between two frames, c0 then c1, wrapping)
  crossed(c0, c1, x) { return (c0 < x && c1 >= x) || (c1 < c0 && x <= c1); },
  // Off the branch and away round the left side of the frame, from wherever it is when the look ends.
  flyOff(L, r, B, calm) {
    const lv = this.leave; if (!lv) { B.k = 0; this.bird.hide(); return; }
    const q = ramp(r, 0.05, 1.05), s = ease.inOut(q), tm = this.tmp;
    // a curve from where it was, out into the room and round to the exit
    const P0 = tm.P.copy(lv.pos); if (lv.under) P0.y = L.y + 0.02;
    const mid = this.W(-0.55, 0.78, 1.0, tm.Q), E = this.ex;
    const a = 1 - s, b = s; B.pos.set(a * a * P0.x + 2 * a * b * mid.x + b * b * E.x, a * a * P0.y + 2 * a * b * mid.y + b * b * E.y, a * a * P0.z + 2 * a * b * mid.z + b * b * E.z);
    tm.D.set(2 * a * (mid.x - P0.x) + 2 * b * (E.x - mid.x), 2 * a * (mid.y - P0.y) + 2 * b * (E.y - mid.y), 2 * a * (mid.z - P0.z) + 2 * b * (E.z - mid.z)).normalize();
    const yaw = Math.atan2(tm.D.x, tm.D.z), go = sm(ramp(q, 0, 0.18));
    B.yaw = lv.yaw + wrapA(yaw - lv.yaw) * go; B.pitch = lerp(lv.pitch, Math.asin(Math.max(-1, Math.min(1, tm.D.y))) * 0.6, go); B.roll = 0;
    B.fly = Math.max(lv.fly, go); B.beat = wingbeat(r * (calm ? 4 : 8)); B.sweep = 0; B.hyaw = 0; B.hpitch = -0.05; B.fluff = 0;
    B.k = 1 - sm(ramp(q, 0.82, 1.0));
    if (q >= 1) B.k = 0;
  },
  poseFern(L, i, unf, t) {
    const [u, o, lean, k] = FERNS[i], C = this.C, f = this.fern[i], v = this.v;
    if (unf <= 0.002) { C.hide(f[0]); C.hide(f[1]); return; }
    const len = 0.2 * k * K0, L1 = len * 0.52, L2 = len * 0.48, sway = 0.04 * Math.sin(t * 0.9 + i * 1.7);
    // which way it leans: out from the wall, turned by `lean`
    const du = Math.sin(lean), dout = Math.cos(lean), dx = L.tx * du + L.nx * dout, dz = L.tz * du + L.nz * dout;
    // its two halves: the stalk rising, then the blade arching over; curled up at first and unrolling
    const a1 = lerp(1.45, 0.95 - 0.05 * (i % 3), unf) + sway, a2 = lerp(-2.2, 0.12, unf) + sway * 1.5;
    const R0 = L.floor(u * K0, o * K0, v.a); R0.y += 0.004;
    v.X.set(-dz, 0, dx).multiplyScalar(0.082 * k * K0 * lerp(0.4, 1, unf));            // the blade's half width, across
    v.Y.set(dx * Math.cos(a1), Math.sin(a1), dz * Math.cos(a1)).multiplyScalar(L1 / 2 * lerp(0.6, 1, unf));
    // (tilted a little, so the blades turn to the room)
    v.X.y = 0.25 * v.X.length() * Math.sin(i * 2.1);
    v.b.copy(R0).add(v.Y); C.set(f[0], v.b, v.X, v.Y);
    v.c.copy(R0).addScaledVector(v.Y, 2);
    v.Y.set(dx * Math.cos(a1 + a2 * 0.5) , Math.sin(a1 - Math.max(0, a2) * 1.1 + Math.min(0, a2) * -0.6), dz * Math.cos(a1 + a2 * 0.5)).normalize().multiplyScalar(L2 / 2 * lerp(0.4, 1, unf));
    v.d.copy(v.c).add(v.Y); v.X.multiplyScalar(0.85); C.set(f[1], v.d, v.X, v.Y);
  },
  poseDrops(L, cyc, B, loose, calm) {
    const C = this.C, cam = L.k.G.camera, v = this.v, Pw = this.wPlunge;
    v.cr.setFromMatrixColumn(cam.matrixWorld, 0); v.cu.setFromMatrixColumn(cam.matrixWorld, 1);
    for (let i = 0; i < this.drops.length; i++) {
      const D = this.dropV[i], id = this.drops[i];
      const t0 = D.b === 0 ? this.tSplash : D.b === 1 ? T.up + 0.02 : T.shake0 + 0.08 + D.d * 3, tau = cyc - t0 - (D.b === 2 ? 0 : D.d * 0.15);
      if (loose || cyc < 0 || tau <= 0 || tau > 1.0) { C.hide(id); continue; }
      const sp = calm ? 0.7 : 1;
      if (D.b === 2) { v.a.copy(this.perchBody); v.a.y += 0.03; } else v.a.copy(Pw).setY(L.y + 0.01);
      v.a.x += (L.tx * D.x + L.nx * D.z) * 0.5 * tau * sp; v.a.z += (L.tz * D.x + L.nz * D.z) * 0.5 * tau * sp;
      v.a.y += D.y * tau * sp - 4.9 * tau * tau;
      if (v.a.y < L.y + 0.005) { C.hide(id); continue; }
      const s = D.s * (1 - 0.45 * tau) * (D.b === 0 ? 1 : 0.85);
      // drawn along the way it is going (a drop thrown is a short streak, not a bead), across the eye
      v.Y.set((L.tx * D.x + L.nx * D.z) * 0.5 * sp, D.y * sp - 9.8 * tau, (L.tz * D.x + L.nz * D.z) * 0.5 * sp);
      const spd = v.Y.length(); v.Y.multiplyScalar(1 / Math.max(1e-4, spd));
      v.d.subVectors(cam.position, v.a); v.X.crossVectors(v.Y, v.d); if (v.X.lengthSq() < 1e-8) v.X.copy(v.cr); v.X.normalize().multiplyScalar(s * 0.8);
      v.Y.multiplyScalar(s * (1.2 + Math.min(2.2, spd * 0.9)));
      C.set(id, v.a, v.X, v.Y);
    }
  },
  // The kingfisher's call: a loud dry rattle, a run of hard clicks; here quiet, a few metres off.
  rattle(L, k) {
    const v = L.voice(), calm = L.calm, n = 16 + Math.floor(L.rand() * 6), vol = (calm ? 0.01 : 0.016) * k;
    for (let i = 0; i < n; i++) { const at = i * 0.052 * (1 + 0.15 * Math.sin(i * 0.8)), f = 2600 + 500 * Math.sin(i * 0.5); noise(v, at, { d: 0.028, vol: vol * (0.7 + 0.3 * Math.sin(i * 1.3)) * (1 - i / (n * 1.6)), bp: f, q: 3, attack: 0.002 }); v.note(f * 0.75, 0.02, { at, vol: vol * 0.25, type: 'square', attack: 0.002 }); }
  },
});

// Noise, for the brook's shaders: value noise in 2D and 3D, and his cobbles (distance to the nearest of a jittered grid of
// rounded stones: .x how far inside one, .y its own shade, .z how much of its top is turned to his light).
const GLSL = /* glsl */`
float vh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(vh(i), vh(i + vec2(1.0, 0.0)), u.x), mix(vh(i + vec2(0.0, 1.0)), vh(i + vec2(1.0, 1.0)), u.x), u.y); }
float vh3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(vh3(i), vh3(i + vec3(1, 0, 0)), u.x), mix(vh3(i + vec3(0, 1, 0)), vh3(i + vec3(1, 1, 0)), u.x), u.y), mix(mix(vh3(i + vec3(0, 0, 1)), vh3(i + vec3(1, 0, 1)), u.x), mix(vh3(i + vec3(0, 1, 1)), vh3(i + vec3(1, 1, 1)), u.x), u.y), u.z); }
vec3 cobble(vec2 p) {
  vec2 i = floor(p), f = fract(p); float best = 9.0; vec2 bo = vec2(0.0), bc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(vh(i + g), vh(i + g + 7.3)) * 0.7 + 0.15; vec2 d = g + o - f; float r = length(d * vec2(1.0, 1.15)) * (0.85 + 0.3 * vh(i + g + 3.1)); if (r < best) { best = r; bo = d; bc = i + g; } }
  float inside = 0.5 - best; float shade = vh(bc + 1.7); float top = clamp(0.5 + dot(-bo, vec2(-0.6, 0.8)) * 1.6, 0.0, 1.0);
  return vec3(inside, shade, top);
}
`;
