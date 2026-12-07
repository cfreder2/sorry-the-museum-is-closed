// Eastman Johnson, Husking Bee, Island of Nantucket (1876), Gallery 262. The word: husk.
//
// A grey autumn afternoon on Nantucket, the centennial year. Across a stubble field, between the corn shocks and the
// farm, the neighbours sit in a long curve in the husks and strip the ears: men in black hats on chairs and on the
// ground, women in shawls and kerchiefs, children among them; a man at the back throws an ear up; two carry a basket
// of yellow corn off between them; and at the right, by the woman in white who stands, a girl holds up an ear that is
// red, which by the old custom (the museum says) let the finder kiss whom she chose. The whole near ground is husks:
// long pale strokes laid every way over the green, and the farm's hens and the cock pick about in them. The word is
// what they are all doing, and what the floor of the picture is made of: husk.
//
// Look at it and the husks come out first, tossed out from under the picture and settling over the boards in his long
// pale strokes, thick in the middle and thinning to single straws at the edge. A heap of unhusked ears gathers on them
// at the left, a basket half full of gold ones at the right (under the girl and her red ear), and the hens and the cock
// are painted in by the wall and step out into the husks to pick. Then the husking: an ear lifts off the heap, its husk
// splits and peels back leaf by leaf (a dry rip, three times), the leaves drop away into the rest, and the bare gold ear
// is thrown in a long arc into the basket, the next one already lifting; six of them, quickening to a rhythm, the leaves
// piling up round the heap. The last one rises higher and peels more slowly, and inside it is red. It turns once in the
// air; the hens' heads come up; the cock gives the food call; and the red ear goes up over the basket and stands on top
// of the gold, upright, under the girl in the picture holding up hers. "A red ear of corn!" From then on, as long as you
// look, the hens pick about, and now and then another ear is husked and thrown in. When you stop, the hens are painted
// out where they stand, the ears and the basket go to flakes, and the husks are drawn back in under the picture.
//
// Who is in it, and whose it is. The bee is a gathering of the painter's own island neighbours, children among them;
// nobody in it is shown as anything but themselves at work. None of them is built or moved: the figures stay in the
// picture, small and seated, and the show is their work and its world (the husks, the ears, the basket, the fowls), with
// the red ear set to send the eye up to the girl who holds hers. The museum's custom of the red ear (a kiss) is not acted
// or written: the caption says only what the show does. No music (nobody plays in the picture); the sounds are the
// husks, the ears landing in the basket, the hens' clucking and the cock's call. With Reduce motion (L.calm, read every
// frame) the ears are thrown in slower, lower arcs, the red ear turns at half speed, and every sound is softer.
//
// How it is made: three draw calls. The husks on the floor are one instanced mesh of some five hundred long thin
// strokes, curled and bent a little each, his straw colours, flown out from the wall and back by the vertex shader
// alone (the CPU does nothing for them a frame). The corn and the basket are one rig: ears (kernels painted face by
// face in his gold, the red one in red), husk leaves that wrap them, split, peel back and fall, a woven bushel basket
// and its heap. The hens are his drawings, not models (src/life/husking.js, shared with the hen that gets out): each
// pose painted once by the 2D canvas into one sheet, as fuzzy broken masses of short dabs the way the feathers lie,
// the husk's colour through them low down, the edge broken all round, comb a dab of red, the legs fading into a few
// straws at the feet; shown on flat cards turned to the eye. Within about 20 degrees of head on or tail on a bird
// shows its front or its back (from his own back-view hen), given back only outside 30; every change of drawing
// dissolves over a tenth of a second and is done, so nothing pops and no blend is held. Their soft shadows are cards in
// the same call. Their afternoon is planned ten minutes ahead; past that it begins again, painted out and in across
// the turn. The build is sliced (the
// kit's L.slices): the sheet a drawing at a time, then the husks, then the corn.
// What gets out (src/escape/hen.js): the white hen; while she is out the others pick about without her.
//
// It leaves out every person in the picture, the custom the red ear stands for, and any tune, because the people are
// the painter's neighbours at their own work and none of them is ours to move.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape, rng } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { makeAtlas, Cards, putHen, newLook } from './husking.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2, sm = x => ease.smooth(clamp01(x));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const past = (t1, t, T0) => t1 < T0 && t >= T0;

// ---- the stage: u along the wall from the picture's middle (to the viewer's right), out from the canvas plane; metres
const K = 1.4;                                        // the corn and the basket, at the show's scale (the toy is 0.5 m)
const HEAP = { u: -0.48, out: 0.72 };                  // the unhusked ears
const BASKET = { u: 0.25, out: 0.78, r0: 0.105, r1: 0.148, h: 0.155 };     // under the girl with the red ear (about u 0.25 in the picture); r0, r1, h its own
const HOVER = { u: -0.38, out: 0.8, y: 0.38 };         // where an ear is husked, in the air over the heap
const EAR = { len: 0.15, r: 0.021 }, LEAF = { len: 0.185, r: 0.025 };
const NE = 11;                                        // ears: six gold, the red one (6), four more gold for after
const RED = 6;
// The timeline (show seconds)
const T_SPREAD = [0.05, 1.8];                         // the husks out over the floor
const T_GATHER = [0.45, 1.6];                         // the heap and the basket gather
const T_EAR = [2.05, 2.62, 3.16, 3.67, 4.15, 4.6];    // the six gold ears begin (quickening)
const T_RED = 5.15;                                   // the red one begins
const T_MORE = [9.6, 12.4, 15.3, 18.1];               // and the rest, slowly, after
const GOLD_D = [0.3, 0.72, 1.3];                      // a gold ear: lifted by, peeled by, landed by (from its start)
const RED_D = [0.5, 1.25, 2.25, 3.05];                // the red one: lifted, peeled, turned, standing on the basket
const T_ALERT = T_RED + 1.0;                          // the hens look up at it
const SAY = T_RED + 1.3;

// The fowls: kind, where each comes out by the wall, the ground it keeps to, scale, when it is painted in
const HENS = [
  { kind: 'cock', at: [-0.8, 0.3], zone: [-1.0, -0.78, 0.8, 1.08], s: 1.2, tin: 0.7 },
  { kind: 'brown', at: [-0.95, 0.15], zone: [-1.0, -0.75, 0.3, 0.55], s: 1.12, tin: 0.95 },
  { kind: 'white', at: [0.75, 0.35], zone: [0.62, 0.98, 0.78, 1.08], s: 1.12, tin: 1.15 },
  { kind: 'grey', at: [0.5, 0.12], zone: [0.62, 0.95, 0.3, 0.55], s: 1.08, tin: 1.35 },
];
// (their afternoon is planned ten minutes ahead, longer than any look; past that it begins again, the birds painted
// out and in again across the turn, so none of them jumps)
const WHITE = 2, PERIOD = 600, WRAP = 0.6;

let TOLD = false;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

lifeFor(81564, {
  title: /^Husking Bee/,
  word: 'husk',
  stage: { out: 1.3, half: 1.15, cam: { dist: 2.3, height: 0.62, side: 0.08, fov: 62, lookU: -0.02, lookOut: 0.7, lookH: 0.68 } },
  wake: 2, ret: 2.2,

  // A sliced build (the kit's L.slices, as 94126 does): the sheet of drawings one at a time, then the husks, then the
  // corn. A look that comes before it is done waits for it, the picture still, and the show's time starts when it is.
  build(L) {
    this.done = false; this.ready = false; this.off = 0; this.whiteOut = 0;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;
      this.cards.flush(0, 0);
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },
  // the white hen is out (src/escape/hen.js calls it, through hide, every frame of the show while she is): her cards off
  dropWhite(L) {
    this.whiteOut = 2; if (this.done !== true) return;
    const C = this.cards, cam = L.k.G.camera.position; C.off(WHITE * 2); C.off(WHITE * 2 + 1); C.off(8 + WHITE); C.flush(cam.x, cam.z);
  },

  *make(L) {
    const P = L.pal, CC = new Map(), col = (h, a = 0.12) => { const k = h + '|' + a; let c = CC.get(k); if (!c) CC.set(k, c = P.near(h, a)); return c.clone(); };
    const R = rng(81564);
    this.s = { m: new THREE.Matrix4(), m2: new THREE.Matrix4(), m3: new THREE.Matrix4(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, 'YXZ'), v: V3(), v2: V3(), sc: V3(1, 1, 1), up: V3(0, 1, 0), o: { x: 0, y: 0, z: 0, hx: 0, hz: 1, scale: 1, show: 1 } };
    const W = (u, out, y = 0, into) => { const p = L.floor(u, out, into); p.y += y; return p; };
    this.W = W;

    // ---------------------------------------------------------- his hens, drawn (a drawing a slice)
    const gen = makeAtlas(h => col(h, 0.1), { low: LOWMEM }); let r;
    while (!(r = gen.next()).done) yield;
    this.atlas = r.value; L.spec.atlas = this.atlas;      // (the hen that gets out shares it)
    this.cards = new Cards(4 * 2 + 4 + 4, this.atlas.tex);
    L.add(this.cards.mesh);
    yield;

    // ---------------------------------------------------------- the husks on the floor: his long pale strokes
    {
      const N = LOWMEM ? 420 : 640;
      const cols = [['#c6b183', 3], ['#b39a68', 3], ['#d6c59c', 1.6], ['#9c845b', 2.2], ['#8f7a54', 1.8], ['#7d6c4b', 1.0], ['#ad9e78', 2], ['#7f7a50', 0.6], ['#e2d4b0', 0.5]].map(([h, w]) => [col(h, 0.1), w]);
      let tw = 0; for (const c of cols) tw += c[1];
      const pick = () => { let x = R() * tw; for (const c of cols) if ((x -= c[1]) <= 0) return c[0]; return cols[0][0]; };
      // where they lie: thick round the heap and the basket and along the middle, thinning to single straws at the edge
      const blobs = [[HEAP.u, HEAP.out, 0.38, 0.3, 3], [BASKET.u, BASKET.out, 0.36, 0.3, 2.4], [-0.1, 0.8, 0.75, 0.36, 3], [0.0, 0.45, 0.9, 0.36, 2.4], [-0.8, 0.8, 0.4, 0.4, 1.2], [0.8, 0.8, 0.4, 0.4, 1.2], [0.0, 1.1, 0.85, 0.25, 1]];
      let bw = 0; for (const b of blobs) bw += b[4];
      const geo = new THREE.InstancedBufferGeometry(); const plane = new THREE.PlaneGeometry(1, 1, 8, 1);
      geo.index = plane.index; geo.setAttribute('position', plane.attributes.position); geo.setAttribute('uv', plane.attributes.uv); geo.setAttribute('normal', plane.attributes.normal);
      const aPose = new Float32Array(N * 4), aDim = new Float32Array(N * 4), aAnim = new Float32Array(N * 4), aCol = new Float32Array(N * 3);
      const gauss = () => (R() + R() + R() - 1.5) / 0.5;
      for (let i = 0; i < N; i++) {
        let u, o;
        for (let tries = 0; ; tries++) {
          if (i < N * 0.9) { let x = R() * bw, b = blobs[0]; for (const q of blobs) if ((x -= q[4]) <= 0) { b = q; break; } u = b[0] + gauss() * b[2] * 0.5; o = b[1] + gauss() * b[3] * 0.5; }
          else { u = -1.15 + R() * 2.3; o = 0.05 + R() * 1.3; }      // (the strays, out at the edge)
          if (o > 0.03 && o < 1.4 && Math.abs(u) < 1.2) break;
          if (tries > 20) { u = 0; o = 0.5; break; }
        }
        const p = W(u, o), len = 0.07 + Math.pow(R(), 1.7) * 0.24, wid = 0.006 + Math.pow(R(), 1.5) * 0.012;
        aPose.set([p.x, p.z, R() * TAU, 0], i * 4);
        aDim.set([len, wid, (R() - 0.5) * 0.5, 0.004 + Math.pow(R(), 2) * 0.03], i * 4);
        // (out from the wall: the near ones first, the far ones later; each flies its own arc and turns as it comes)
        aAnim.set([T_SPREAD[0] + o * 0.6 + R() * 0.35, o + 0.04, 0.05 + R() * 0.18, (R() - 0.5) * 3], i * 4);
        const c = pick(), k = 0.9 + R() * 0.18; aCol.set([c.r * k, c.g * k, c.b * k], i * 3);
      }
      geo.setAttribute('aPose', new THREE.InstancedBufferAttribute(aPose, 4)); geo.setAttribute('aDim', new THREE.InstancedBufferAttribute(aDim, 4));
      geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(aAnim, 4)); geo.setAttribute('color', new THREE.InstancedBufferAttribute(aCol, 3));
      geo.instanceCount = N;
      // a stroke: full along its length, split by the bristles at both ends; a paler ridge down the middle
      const tex = (() => {
        const w = 32, h = 128, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h), Rr = rng(7);
        const split = Array.from({ length: w }, () => [Rr() * 0.22, 1 - Rr() * 0.22]);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h, o = (y * w + x) * 4, [s0, s1] = split[x];
          const edge = 1 - Math.abs(u) * (0.85 + 0.15 * Math.sin(v * 37 + x)), inside = v > s0 && v < s1 && edge > 0.08;
          const tone = 0.82 + 0.18 * (1 - Math.abs(u)) + 0.06 * Math.sin(x * 2.1 + v * 9);
          img.data[o] = img.data[o + 1] = img.data[o + 2] = Math.round(255 * Math.min(1, tone)); img.data[o + 3] = inside ? 255 : 0;
        }
        g.putImageData(img, 0, 0);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
      })();
      const u = this.hu = { uT: { value: -9 }, uAx: { value: new THREE.Vector4(L.nx, L.nz, L.y, 0) } };
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.85, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.22, side: THREE.DoubleSide, alphaTest: 0.5 });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = 'uniform float uT; uniform vec4 uAx; attribute vec4 aPose; attribute vec4 aDim; attribute vec4 aAnim;\n' + sh.vertexShader
          .replace('#include <beginnormal_vertex>', `
  float hq = position.x * 2.0;
  float he = clamp((uT - aAnim.x) / 0.55, 0.0, 1.0); he = he * he * (3.0 - 2.0 * he);
  float hyaw = aPose.z + aAnim.w * (1.0 - he);
  float hcs = cos(hyaw), hsn = sin(hyaw);
  // (its curl: the ends lifted; the normal leans with the slope)
  float hdy = aDim.w * 2.0 * hq * 2.0 / max(aDim.x, 0.01);
  vec3 objectNormal = normalize(vec3(-hdy * hcs, 1.0, hdy * hsn));`)
          .replace('#include <begin_vertex>', `
  float hlx = position.x * aDim.x, hlz = -position.y * aDim.y + aDim.z * (1.0 - hq * hq) * aDim.x * 0.22;
  float hly = aDim.w * hq * hq + 0.0035 + 0.006 * (1.0 - hq * hq) * step(0.02, aDim.w);
  vec3 transformed = vec3(hcs * hlx + hsn * hlz, hly, -hsn * hlx + hcs * hlz) * mix(0.3, 1.0, he) * step(0.001, he);
  transformed += vec3(aPose.x, uAx.z, aPose.y) - vec3(uAx.x, 0.0, uAx.y) * aAnim.y * (1.0 - he);
  transformed.y += aAnim.z * 4.0 * he * (1.0 - he);`)
          .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>');
        // (lit as the floor is, whichever side of a curled end is seen: never a dark underside)
        sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;');
      };
      m.customProgramCacheKey = () => 'husking-husks';
      const mesh = this.husks = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = 5; L.add(mesh);
    }
    yield;

    // ---------------------------------------------------------- the corn and the basket: one rig
    const gu = this.gu = { uGather: { value: 0 }, uFloor: { value: L.y } };
    const rm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.3, side: THREE.DoubleSide });
    rm.onBeforeCompile = sh => {
      sh.uniforms.uGather = gu.uGather; sh.uniforms.uFloor = gu.uFloor;
      sh.fragmentShader = 'uniform float uGather; uniform float uFloor;\n' + sh.fragmentShader
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;')
        .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
  // (gathering up out of the floor in flakes, a ragged level rising; and going down again)
  if (uGather < 1.0) { vec3 fq = floor(lifeP * 60.0); float fh = fract(sin(dot(fq, vec3(12.9898, 78.233, 37.719))) * 43758.5453); if (0.7 * clamp((lifeP.y - uFloor) / 0.3, 0.0, 1.0) + 0.3 * fh > uGather) discard; }`);
    };
    rm.customProgramCacheKey = () => 'husking-corn';
    const own = (g, c) => {
      g = g.index ? g.toNonIndexed() : g;
      for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
      if (!g.attributes.normal) g.computeVertexNormals();      // (a lathe keeps its own smooth normals: nothing faceted)
      const a = new Float32Array(g.attributes.position.count * 3), cc = new THREE.Color(c);
      for (let i = 0; i < a.length; i += 3) { a[i] = cc.r; a[i + 1] = cc.g; a[i + 2] = cc.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
    };
    // an ear: kernels in rows, face by face, a little lighter toward the light; butt at 0, tip up +y
    const earProf = (s = 1) => [[0.001, -0.004], [0.013, -0.003], [0.019, 0.006], [0.021, 0.03], [0.0212, 0.06], [0.02, 0.09], [0.0175, 0.115], [0.013, 0.134], [0.007, 0.146], [0.001, 0.151]].map(([r, y]) => new THREE.Vector2(r * s, y));
    const earGeo = (cK, cL, cD, seg = 18, rows = 22, s = 1) => {
      const pr = earProf(s), fine = []; for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < 3; j++) fine.push(pr[i].clone().lerp(pr[i + 1], j / 3)); fine.push(pr[pr.length - 1]);
      const g = own(new THREE.LatheGeometry(fine, seg), '#fff');
      // (by vertex, not by face: rows of kernels straight down the ear and a touch along each, a few catching the
      // light; the butt and the tip darker. Neighbouring faces share their corners' colours, so it reads as paint, not tiles.)
      { const P = g.attributes.position, Cc = g.attributes.color, c = new THREE.Vector3();
        for (let i = 0; i < P.count; i++) { c.fromBufferAttribute(P, i);
          const a = Math.atan2(c.x, c.z), row = Math.cos(a * seg / 2) * 0.5 + 0.5, kr = 0.5 + 0.5 * Math.cos(c.y / 0.0085 * Math.PI + a * 3), hq = Math.sin(c.x * 917.1 + c.y * 311.7 + c.z * 577.3) * 43758.5453, r = hq - Math.floor(hq);
          const base = cK.clone().lerp(cD, 0.18 * row).lerp(cL, 0.25 * kr * (1 - row) + (r < 0.15 ? 0.3 : 0));
          base.lerp(cD, 0.5 * Math.max(clamp01((c.y - 0.128) / 0.02), clamp01((0.012 - c.y) / 0.014)));
          Cc.setXYZ(i, base.r, base.g, base.b); } }
      return g;
    };
    const gold = earGeo(col('#d8a535', 0.08), col('#f0cc62', 0.06), col('#9a6c1f', 0.08));
    const red = earGeo(new THREE.Color('#ad3326'), new THREE.Color('#d65a42'), new THREE.Color('#5e1610'));
    yield;
    // a husk leaf: a curved blade that wraps the ear, its base at 0 (on the ear's +z side), out along +y; veins along it
    const leafGeo = (c0, c1, k) => {
      const g = new THREE.BufferGeometry(), pos = [], nA = 5, nL = 10, Rr = rng(k * 7 + 3), tw = (k - 1.5) * 0.25;
      const P = (i, j) => { const q = j / nL, a = (i / (nA - 1) - 0.5) * 1.05 * (1 - 0.8 * q * q) + tw * q, r = LEAF.r * (1 + 0.2 * q); return [Math.sin(a) * r, q * LEAF.len, Math.cos(a) * r - LEAF.r + 0.028 * q * q * q]; };
      for (let j = 0; j < nL; j++) for (let i = 0; i < nA - 1; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      own(g, '#fff');
      { const P = g.attributes.position, Cc = g.attributes.color, c = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { c.fromBufferAttribute(P, i); const q = c.y / LEAF.len, vein = 0.5 + 0.5 * Math.sin(Math.atan2(c.x, c.z + LEAF.r) * 26 + k), hq = Math.sin(c.x * 917.1 + c.y * 311.7 + c.z * 577.3 + k) * 43758.5453, r = hq - Math.floor(hq); const k2 = c0.clone().lerp(c1, clamp01(0.3 * vein + 0.45 * q + (r - 0.5) * 0.3)); Cc.setXYZ(i, k2.r, k2.g, k2.b); } }      // (by vertex)
      return g;
    };
    const leafCols = [['#c2b083', '#8f7d55'], ['#cdbd92', '#9c8a60'], ['#b5aa78', '#878056'], ['#c8b98b', '#937f56']].map(([a, b]) => [col(a, 0.08), col(b, 0.08)]);
    const leaves = leafCols.map(([a, b], k) => leafGeo(a, b, k));
    yield;
    // the basket: a woven bushel basket of split oak, staves and two bands, a rolled rim, two handles; and its heap
    const basket = yield* (function* () {
      const pr = [], B = BASKET;
      for (let i = 0; i <= 8; i++) { const q = i / 8; pr.push(new THREE.Vector2(lerp(B.r0, B.r1, q) + 0.004 * Math.sin(q * Math.PI), q * B.h)); }
      const fine = []; for (let i = 0; i <= 32; i++) { const q = i / 32; fine.push(new THREE.Vector2(lerp(B.r0, B.r1, q) + 0.004 * Math.sin(q * Math.PI) + 0.0012 * Math.sin(i * 1.9), q * B.h)); }
      const outer = own(new THREE.LatheGeometry(fine, 60), '#fff');
      const inner = own(new THREE.LatheGeometry(pr.map(v => new THREE.Vector2(v.x - 0.006, v.y)).reverse(), 40), '#fff');
      const floorG = own(shape.move(new THREE.CircleGeometry(B.r0, 24), 0, 0.006, 0, -Math.PI / 2), '#fff');
      const rim = own(shape.move(new THREE.TorusGeometry(B.r1 - 0.002, 0.007, 6, 40), 0, B.h, 0, Math.PI / 2), '#fff');
      const hs = [-1, 1].map(s => own(shape.move(new THREE.TorusGeometry(0.03, 0.005, 5, 12, Math.PI), s * (B.r1 - 0.005), B.h - 0.012, 0, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0), '#fff'));
      const stave = col('#7d5a34', 0.1), gapC = col('#3c2816', 0.1), band = col('#5a3d21', 0.1), lightS = col('#a2804f', 0.1);
      const Rr = rng(262);
      // (his basket is a dark brown mass with a few lighter splints catching the light: rows of split oak of uneven
      // width, each splint its own tone and streaked along its length, the staves a darker line here and there where the
      // weave dips; a darker band at the foot and under the rim. Nothing repeats.)
      const rows = []; { let y = 0.09; while (y < 0.9) { const h = 0.045 + Rr() * 0.05; rows.push([y, y + h, Rr(), Rr() * 40]); y += h; } }
      // (a colour for every point of it, not every face: neighbouring faces share their corners' colours, so it reads as
      // paint laid over a form, not as tiles)
      const nz = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
      const woven = (c) => {
        const a = Math.atan2(c.x, c.z), q = (a / TAU + 0.5) * 40, y = c.y / BASKET.h;
        if (y < 0.09 || y > 0.9) return band.clone().lerp(lightS, 0.12 * Math.sin(q * 3.1) + 0.1).lerp(gapC, 0.15 + 0.1 * Math.sin(q * 1.7));
        let row = rows[rows.length - 1]; for (const r of rows) if (y < r[1]) { row = r; break; }
        const tone = row[2], mid = Math.sin(Math.PI * clamp01((y - row[0]) / (row[1] - row[0]))), streak = nz(Math.floor(q * 6 + row[3]), Math.floor(y * 60)), dip = Math.max(0, Math.cos((q + row[3]) * TAU / 5) - 0.6) * 2.2;
        const base = stave.clone().lerp(tone > 0.6 ? lightS : gapC, tone > 0.6 ? (tone - 0.6) * 1.1 : (0.6 - tone) * 0.5);
        return base.lerp(gapC, clamp01(dip * 0.35 + (1 - mid) * 0.35)).lerp(lightS, streak * 0.12 * mid);
      };
      // (by vertex)
      const vpaint = (g, f) => { const p = g.attributes.position, c = g.attributes.color, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = f(v); c.setXYZ(i, k.r, k.g, k.b); } };
      yield; vpaint(outer, woven); yield; vpaint(inner, (c) => woven(c).multiplyScalar(0.62)); shape.paint(floorG, () => gapC.clone());
      shape.paint(rim, () => band.clone().lerp(lightS, Rr() * 0.4)); for (const h of hs) shape.paint(h, () => band.clone());
      return shape.merge([outer, inner, floorG, rim, ...hs]);
    })();
    yield;
    const heapG = (() => {
      const list = [], Rr = rng(1876), lowGold = earGeo(col('#d8a535', 0.08), col('#f0cc62', 0.06), col('#9a6c1f', 0.08), 14, 12);
      for (let i = 0; i < 11; i++) {
        const a = Rr() * TAU, rr = Math.sqrt(Rr()) * 0.085, g = shape.move(lowGold.clone(), 0, -EAR.len * 0.5, 0);
        shape.move(g, Math.cos(a) * rr, BASKET.h - 0.02 + Rr() * 0.025 + (0.085 - rr) * 0.25, Math.sin(a) * rr, Math.PI / 2 + (Rr() - 0.5) * 0.4, Rr() * TAU, 0);
        list.push(g);
      }
      return shape.merge(list);
    })();
    yield;
    let verts = 0; for (const g of [gold, red, basket, heapG, ...leaves]) verts += g.attributes.position.count;
    const rig = this.rig = L.rig(NE * 5 + 4, verts + 64, rm);
    const gid = { gold: rig.geo(gold), red: rig.geo(red), leaves: leaves.map(g => rig.geo(g)), basket: rig.geo(basket), heap: rig.geo(heapG) };
    this.I = { basket: rig.add(gid.basket), heap: rig.add(gid.heap), ears: [], leaves: [] };
    for (let e = 0; e < NE; e++) {
      this.I.ears.push(rig.add(e === RED ? gid.red : gid.gold));
      const ls = []; for (let k = 0; k < 4; k++) ls.push(rig.add(gid.leaves[(e + k) % 4])); this.I.leaves.push(ls);
    }
    rig.mesh.renderOrder = 5;
    yield;

    // ---------------------------------------------------------- the plan of it: where each ear lies, flies and lands
    const Rp = rng(1865);
    const ears = this.E = [];
    // the heap: ears lying across each other, the first to go on top
    const order = [5, 3, 1, 0, 2, 4, 6, 7, 8, 9, 10];
    for (let e = 0; e < NE; e++) {
      const k = order.indexOf(e), layer = k < 4 ? 1 : 0, a = (k / NE) * TAU * 1.7 + Rp(), rr = 0.05 + (k % 3) * 0.04;
      const u = HEAP.u + Math.cos(a) * rr * 1.2 * K, o = HEAP.out + Math.sin(a) * rr * 0.8 * K;
      const start = e < 6 ? T_EAR[e] : e === RED ? T_RED : T_MORE[e - 7];
      const yawW = Rp() * TAU;
      // its basket place: on top of the heap in the basket, lying, each a little higher
      const bi = e < RED ? e : e - 1, ba = bi * 2.3 + 0.5, br = (0.03 + (bi % 3) * 0.022) * K;
      ears.push({
        start, u, o, y: (LEAF.r + 0.002 + layer * 0.036) * K, yaw: yawW, roll: (Rp() - 0.5) * 0.3,
        bu: BASKET.u - 0.02 + Math.cos(ba) * br, bo: BASKET.out + Math.sin(ba) * br * 0.8, by: (BASKET.h + 0.03 + 0.008 * Math.min(5, bi)) * K, byaw: Rp() * TAU, bt: (Rp() - 0.5) * 0.25,
        spin: (Rp() < 0.5 ? -1 : 1) * (1.4 + Rp()),
        // where its four leaves come to lie on the floor round the heap
        fall: [0, 1, 2, 3].map(j => { const fa = Rp() * TAU, fr = (0.1 + Rp() * 0.22) * K; return { u: HOVER.u + Math.cos(fa) * fr * 1.3, o: HOVER.out + Math.sin(fa) * fr * 0.9, yaw: Rp() * TAU, roll: (Rp() - 0.5) * 1.4, d: 0.04 * j + Rp() * 0.05, flut: Rp() * TAU }; }),
      });
    }
    // the fowls' doings, worked out once, so any moment of the show can be posed: segments and drawings by time
    this.H = HENS.map((h, i) => this.plan(h, i, rng(500 + i * 17)));
    this.looks = HENS.map(() => newLook());
    yield;
  },

  // ---------------------------------------------------------------- a hen's afternoon, planned
  // segs: { t0, t1, kind ('walk' | 'stay'), u0, o0, u1, o1, h0, h1 (headings, along the wall's terms) }; keys: { t, pose }
  plan(h, i, R) {
    const segs = [], keys = [], zone = h.zone;
    let t = 0, u = h.at[0], o = h.at[1], hd = Math.PI / 2 + (R() - 0.5) * 0.8;       // (heading: an angle in (u, out): 0 is along +u, pi/2 straight out)
    const key = (tt, pose) => { if (!keys.length || keys[keys.length - 1].pose !== pose) keys.push({ t: tt, pose }); };
    const stay = (d, pose) => { segs.push({ t0: t, t1: t + d, kind: 'stay', u0: u, o0: o, u1: u, o1: o, h0: hd, h1: hd }); t += d; };
    const walkTo = (u1, o1, speed) => {
      const d = Math.hypot(u1 - u, o1 - o), h1 = Math.atan2(o1 - o, u1 - u), turn = Math.abs(wrap(h1 - hd)) * 0.18, dur = d / speed;
      // (a turn first, standing; then the walk, a step every 6 cm, the drawings keyed to the steps)
      if (turn > 0.03) { segs.push({ t0: t, t1: t + turn, kind: 'stay', u0: u, o0: o, u1: u, o1: o, h0: hd, h1 }); key(t, 'stand'); t += turn; }
      segs.push({ t0: t, t1: t + dur, kind: 'walk', u0: u, o0: o, u1, o1, h0: h1, h1 });
      const steps = Math.max(1, Math.round(d / 0.06)); for (let s = 0; s < steps; s++) key(t + dur * s / steps, s % 2 ? 'walkB' : 'walkA');
      t += dur; u = u1; o = o1; hd = h1; key(t, 'stand');
    };
    const peck = d => { const t1 = t + d; let tt = t; while (tt < t1 - 0.2) { key(tt, 'peck'); tt += 0.55 + R() * 0.6; if (tt < t1 - 0.25) { key(tt, R() < 0.3 ? 'scratch' : 'stand'); tt += 0.18 + R() * 0.15; } } key(t1, 'stand'); stay(d); };
    const scratch = () => { key(t, 'scratch'); key(t + 0.22, 'stand'); key(t + 0.4, 'scratch'); key(t + 0.62, 'stand'); stay(0.8); const back = 0.07, bu = Math.max(zone[0], Math.min(zone[1], u - Math.cos(hd) * back)), bo = Math.max(zone[2], Math.min(zone[3], o - Math.sin(hd) * back)); segs.push({ t0: t, t1: t + 0.3, kind: 'walk', u0: u, o0: o, u1: bu, o1: bo, h0: hd, h1: hd }); key(t, 'walkA'); key(t + 0.15, 'walkB'); t += 0.3; u = bu; o = bo; key(t, 'peck'); key(t + 0.5, 'stand'); stay(0.7); };
    const inZone = () => [zone[0] + R() * (zone[1] - zone[0]), zone[2] + R() * (zone[3] - zone[2])];
    // out from the wall, painted in standing, to its first place
    key(0, 'stand'); stay(h.tin + 0.75);
    { const [u1, o1] = inZone(); walkTo(u1, o1, 0.22); }
    let alerted = false;
    while (t < PERIOD) {
      if (!alerted && t > T_ALERT - 1.2) {
        // the red ear: every head comes up and turns to it; the cock goes a few steps toward it, calling
        const tw = Math.max(t, T_ALERT - 0.1); stay(tw - t);
        const hb = Math.atan2(BASKET.out - o, BASKET.u - u); segs.push({ t0: t, t1: t + 0.35, kind: 'stay', u0: u, o0: o, u1: u, o1: o, h0: hd, h1: hb }); hd = hb; key(t, 'alert'); t += 0.35;
        stay(1.1);
        if (h.kind === 'cock') { const d = Math.min(0.22, Math.hypot(BASKET.u - u, BASKET.out - o) - 0.32); if (d > 0.04) walkTo(u + Math.cos(hd) * d, o + Math.sin(hd) * d, 0.2); key(t, 'alert'); stay(0.9); key(t, 'peck'); stay(0.5); }
        alerted = true; continue;
      }
      const r = R();
      if (r < 0.45) peck(1.2 + R() * 1.6);
      else if (r < 0.62) scratch();
      else if (r < 0.75) { key(t, 'stand'); stay(0.5 + R() * 0.7); }
      else { const a = R() * TAU, d = 0.15 + R() * 0.3; let u1 = u + Math.cos(a) * d, o1 = o + Math.sin(a) * d; u1 = Math.max(zone[0], Math.min(zone[1], u1)); o1 = Math.max(zone[2], Math.min(zone[3], o1)); walkTo(u1, o1, 0.16 + R() * 0.08); }
    }
    return { segs, keys, si: 0, ki: 0 };
  },
  // where a hen is at show time t: into o (u, out, heading); its drawing, the one before, and how far it has come
  henAt(H, t, o) {
    const S = H.segs;
    let i = H.si; if (S[i].t0 > t) i = 0; while (i < S.length - 1 && S[i].t1 <= t) i++; H.si = i;
    const s = S[i], q = s.t1 > s.t0 ? clamp01((t - s.t0) / (s.t1 - s.t0)) : 1;
    const e = s.kind === 'walk' ? q : 0;
    o.u = lerp(s.u0, s.u1, e); o.o = lerp(s.o0, s.o1, e);
    o.h = s.h0 + wrap(s.h1 - s.h0) * (s.kind === 'walk' ? 1 : sm(q));
    const K = H.keys; let k = H.ki; if (K[k].t > t) k = 0; while (k < K.length - 1 && K[k + 1].t <= t) k++; H.ki = k;
    o.pose = K[k].pose;
    return o;
  },

  hideAll() {
    if (this.done !== true) return;
    this.cards.allOff(); this.cards.flush(0, 0);
    for (let i = 0; i < this.rig.count; i++) this.rig.show(i, false);
    this.hu.uT.value = -9; this.husks.visible = false; this.gu.uGather.value = 0; this.rigOn = false;
  },
  start(L) { this.lastT = -1; this.hideAll(); if (this.looks) for (let i = 0; i < this.looks.length; i++) this.looks[i] = newLook(); },
  back(L) { },
  end(L) { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  // ---------------------------------------------------------------- an ear, at show time t
  // Every pose of an ear is of its middle (the pivot: half a length up from the butt), so nothing jumps as it goes from
  // lying, to upright, to thrown. Into the rig: the ear, and its four leaves (closed on it, peeling, falling, lying).
  earPose(e, s, calm, m) {
    const S = this.s, E = this.E[e], W = this.W, isRed = e === RED, D = isRed ? RED_D : GOLD_D, q = S.q, spinK = calm ? 0.5 : 1;
    const hov = W(HOVER.u + (e % 3 - 1) * 0.05, HOVER.out, isRed ? 0.34 : HOVER.y, S.v3 || (S.v3 = V3())), heap = W(E.u, E.o, E.y, S.v4 || (S.v4 = V3()));
    const lyingQ = q2 => q2.setFromEuler(S.e.set(Math.PI / 2, E.yaw, E.roll, 'YXZ'));
    const upQ = (q2, yaw, tilt = 0, roll = 0) => q2.setFromEuler(S.e.set(tilt, yaw, roll, 'YXZ'));
    let px, py, pz;
    if (s <= 0) { px = heap.x; py = heap.y; pz = heap.z; lyingQ(q); }
    else if (s < D[0]) {
      // lifted off the heap, standing up as it rises, beginning to turn
      const k = ease.inOut(s / D[0]); px = lerp(heap.x, hov.x, k); py = lerp(heap.y, hov.y, k) + 0.03 * hump(s, 0, D[0]); pz = lerp(heap.z, hov.z, k);
      lyingQ(S.q2); upQ(q, E.yaw + E.spin * s * spinK); q.slerp(S.q2, 1 - k);
    } else if (!isRed) {
      if (s < D[1]) { px = hov.x; py = hov.y + 0.005 * Math.sin(s * 30) * hump(s, D[0], D[1]); pz = hov.z; upQ(q, E.yaw + E.spin * s * spinK); }
      else {
        // thrown: a parabola from the hover to its place in the basket, turning over to lie as it lands, a small bounce
        // (Reduce motion: a lower arc, and the same landing)
        const k = clamp01((s - D[1]) / (D[2] - D[1])), b = W(E.bu, E.bo, E.by, S.v2), hgt = calm ? 0.1 : 0.2;
        px = lerp(hov.x, b.x, k); pz = lerp(hov.z, b.z, k); py = lerp(hov.y, b.y, k) + hgt * 4 * k * (1 - k);
        const land = s - D[2]; if (land > 0) py += 0.012 * Math.exp(-land * 14) * Math.abs(Math.sin(land * 26));
        S.q2.setFromEuler(S.e.set(Math.PI / 2 + E.bt, E.byaw, 0, 'YXZ'));
        upQ(q, E.yaw + E.spin * D[1] * spinK); q.slerp(S.q2, ease.inOut(k));
      }
    } else {
      // the red one: held turning in the air, then carried up over the basket to stand upright on its heap
      const turn = (Math.min(s, D[3]) - D[0]) * 0.9 * spinK, k = ease.inOut(clamp01((s - D[2]) / (D[3] - D[2])));
      const b = W(BASKET.u - 0.01, BASKET.out - 0.01, (BASKET.h + 0.03 + EAR.len * 0.5) * K, S.v2);
      px = lerp(hov.x, b.x, k); pz = lerp(hov.z, b.z, k); py = lerp(hov.y, b.y, k) + (calm ? 0.05 : 0.1) * Math.sin(Math.PI * k) + 0.006 * Math.sin(s * 2.2) * (1 - k);
      upQ(q, E.yaw + turn, -0.1 * k, 0.05 * k);
    }
    m.compose(S.v.set(px, py, pz), q, S.sc.set(K, K, K)); S.m2.makeTranslation(0, -EAR.len * 0.5, 0); m.multiply(S.m2);
    return m;
  },
  // a leaf j of an ear whose matrix is em, opened phi (radians, back from its tip), into M
  leafOn(em, j, phi, M) { const S = this.s; M.copy(em); S.m2.makeRotationY(j * Math.PI / 2 + 0.3); M.multiply(S.m2); S.m2.makeTranslation(0, -0.006, LEAF.r); M.multiply(S.m2); S.m2.makeRotationX(phi); return M.multiply(S.m2); },
  ear(L, e, t, calm) {
    const S = this.s, E = this.E[e], rig = this.rig, I = this.I, isRed = e === RED, D = isRed ? RED_D : GOLD_D;
    if (!this.rigOn) { rig.show(I.ears[e], false); for (const li of I.leaves[e]) rig.show(li, false); return; }
    const s = t - E.start, m = this.earPose(e, s, calm, S.m);
    rig.show(I.ears[e], true); rig.mat(I.ears[e], m);
    // the leaves: closed round it, then splitting and peeling back one after another, then each coming away and
    // fluttering down to lie in the husks round the heap
    const pe0 = D[0] - 0.04, pe1 = D[1], PHI = isRed ? 1.7 : 2.3;      // (peeled right back: they hang from the butt, as husks do)
    for (let j = 0; j < 4; j++) {
      const li = I.leaves[e][j], F = E.fall[j], open = s <= pe0 ? 0 : ease.out(clamp01((s - pe0 - j * 0.06) / (pe1 - pe0 - 0.2)));
      const td = isRed ? pe0 + 0.24 + j * 0.08 + F.d * 0.4 : pe1 - 0.16 + F.d, drop = s - td;      // (when it comes away, and how long since: the red one's fall as they open, never hanging under it)
      rig.show(li, true);
      if (drop <= 0) { rig.mat(li, this.leafOn(m, j, PHI * open + 0.04 * open * (1 - open) * Math.sin(s * 23 + j), S.m3)); continue; }
      // where it came away: as it was then (worked out again for that moment, so any time can be posed)
      this.leafOn(this.earPose(e, td, calm, S.m4 || (S.m4 = new THREE.Matrix4())), j, PHI, S.m3);
      const from = S.vf || (S.vf = V3()), fq = S.qf || (S.qf = new THREE.Quaternion()); S.m3.decompose(from, fq, S.sc);
      const k = clamp01(drop / 0.48), kk = ease.inOut(k), lie = this.W(F.u, F.o, 0.008 * K, S.v2);
      // (lying: its curve up, the edges on the floor; it is a blade bent round an ear, so its middle stands a little off)
      S.q2.setFromEuler(S.e.set(-Math.PI / 2, F.yaw, F.roll, 'YXZ')); fq.slerp(S.q2, kk);
      S.v.set(lerp(from.x, lie.x, kk) + 0.025 * Math.sin(F.flut + drop * 9) * (1 - k), lerp(from.y, lie.y, ease.in(k) * 0.7 + kk * 0.3), lerp(from.z, lie.z, kk) + 0.02 * Math.cos(F.flut + drop * 7) * (1 - k));
      rig.mat(li, S.m3.compose(S.v, fq, S.sc.set(K, K, K)));
    }
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }      // (not built yet: the picture still, and the show's time starts when it is)
    const st = L.t - (this.off || 0);
    if (showing) this.lastShow = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastShow || 0), calm = L.calm, S = this.s, W = this.W;
    // ---- the husks: out from under the picture; back in at the end, last
    const back = ret ? ease.inOut(ramp(r, 0.6, 2.1)) : 0;
    this.hu.uT.value = showing ? t : ret ? lerp(Math.min(t, 2.8), -0.1, back) : -9;
    this.husks.visible = showing || (ret && back < 0.999);
    // ---- the corn and the basket gather out of flakes; and go to flakes again first, as the look ends
    const g = (showing || ret ? sm(ramp(t, T_GATHER[0], T_GATHER[1])) : 0) * (ret ? 1 - sm(ramp(r, 0.05, 0.9)) : 1);
    this.gu.uGather.value = g >= 0.999 ? 1 : g * 1.02;
    const on = g > 0.002;
    this.rigOn = on;
    this.rig.show(this.I.basket, on); this.rig.show(this.I.heap, on);
    if (on) { const b = W(BASKET.u, BASKET.out, 0, S.vb || (S.vb = V3())); this.rig.put(this.I.basket, b.x, b.y, b.z, L.yawOut + 0.3, 0, 0, K); this.rig.put(this.I.heap, b.x, b.y, b.z, L.yawOut + 0.3, 0, 0, K); }
    for (let e = 0; e < NE; e++) this.ear(L, e, t, calm);
    // ---- the fowls
    const C = this.cards, cam = L.k.G.camera.position, o = S.o, hs = this.hs || (this.hs = { u: 0, o: 0, h: 0, pose: 'stand' });
    const outGo = ret ? 1 - sm(ramp(r, 0.1, 1.3)) : 1;
    // (past the end of their plan it begins again from 8 s: the birds are painted out before the turn and in after it)
    let tw = t, fade = 1;
    if (t > PERIOD - WRAP) { const c = PERIOD - 8, x = t - PERIOD, m = ((x % c) + c) % c; fade = sm(Math.min(m, c - m) / WRAP); tw = x < 0 ? t : 8 + m; }
    for (let i = 0; i < HENS.length; i++) {
      const h = HENS[i];
      if (i === WHITE && this.whiteOut > 0) { C.off(i * 2); C.off(i * 2 + 1); C.off(8 + i); continue; }
      const show = (showing || ret ? sm(ramp(t, h.tin, h.tin + 0.8)) : 0) * outGo * fade;
      if (show <= 0.002) { C.off(i * 2); C.off(i * 2 + 1); C.off(8 + i); continue; }
      this.henAt(this.H[i], tw, hs);
      const p = W(hs.u, hs.o, 0, S.vh || (S.vh = V3()));
      o.x = p.x; o.y = p.y; o.z = p.z; o.hx = L.tx * Math.cos(hs.h) + L.nx * Math.sin(hs.h); o.hz = L.tz * Math.cos(hs.h) + L.nz * Math.sin(hs.h); o.scale = h.s; o.show = show;
      putHen(C, i * 2, this.atlas.F, h.kind, hs.pose, this.looks[i], dt, o, cam.x, cam.z);
      C.flat(8 + i, p.x, p.y + 0.003, p.z, Math.atan2(o.hx, o.hz) + Math.PI / 2, 0.2 * h.s, 0.11 * h.s, 0.42 * show);
    }
    // the soft shadows of the basket and the heap, and of the thickest husk
    { const sh = g * 0.5, b = W(BASKET.u, BASKET.out + 0.02, 0, S.vb || (S.vb = V3())), hp = W(HEAP.u, HEAP.out, 0, S.vp || (S.vp = V3())); C.flat(12, b.x, b.y + 0.002, b.z, L.yawOut, 0.42 * K, 0.36 * K, sh); C.flat(13, hp.x, hp.y + 0.002, hp.z, L.yawOut + 0.4, 0.5 * K, 0.36 * K, sh * 0.8);
      const sp = (showing || ret ? sm(ramp(t, 0.4, 1.9)) : 0) * (1 - back) * 0.22, m1 = W(-0.1, 0.7, 0, S.vm || (S.vm = V3())); C.flat(14, m1.x, m1.y + 0.0015, m1.z, L.yawOut, 1.6, 0.8, sp); C.flat(15, m1.x, m1.y + 0.0015, m1.z, L.yawOut, 0.95, 0.5, sp); }
    C.flush(cam.x, cam.z);
    // ---- what you hear
    if (showing && !L.quiet && this.lastT >= 0) this.sounds(L, this.lastT, t, calm);
    if (showing && !L.quiet && !TOLD && past(this.lastT, t, SAY)) { TOLD = true; L.k.say('A red ear of corn!', 3); }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
    if (this.whiteOut > 0) this.whiteOut--;
  },

  sounds(L, t1, t, calm) {
    const v = L.voice(), k = calm ? 0.5 : 1;
    if (past(t1, t, 0.1)) noise(v, 0, { d: 1.6, vol: 0.012 * k, lp: 2200, attack: 0.45 });       // the husks, tossed out
    for (let e = 0; e < NE; e++) {
      const E = this.E[e], red = e === RED, D = red ? RED_D : GOLD_D, s0 = t1 - E.start, s1 = t - E.start;
      if (past(s0, s1, 0.02)) noise(v, 0, { d: 0.22, vol: 0.006 * k, bp: 1800, q: 0.6, attack: 0.03 });     // lifted off the heap
      for (let j = 0; j < 3; j++) if (past(s0, s1, D[0] + (red ? 0.12 : 0.03) + j * (red ? 0.2 : 0.11))) noise(v, 0, { d: red ? 0.12 : 0.08, vol: (0.016 - j * 0.002) * k, bp: 2900 - j * 300, q: 0.9, attack: 0.004 });      // the rip of the husk
      if (!red && past(s0, s1, D[2])) { v.note(150, 0.09, { vol: 0.02 * k, type: 'sine', to: 105, attack: 0.003 }); noise(v, 0, { d: 0.07, vol: 0.012 * k, bp: 1100, q: 1, attack: 0.002 }); noise(v, 0.05, { d: 0.05, vol: 0.004 * k, bp: 2600, attack: 0.002 }); }      // into the basket
      if (red && past(s0, s1, D[1])) noise(v, 0, { d: 0.7, vol: 0.004 * k, hp: 4500, attack: 0.2 });       // the silk
      if (red && past(s0, s1, D[3])) { v.note(170, 0.08, { vol: 0.012 * k, type: 'sine', to: 120, attack: 0.004 }); noise(v, 0, { d: 0.05, vol: 0.006 * k, bp: 1200, attack: 0.002 }); }
    }
    // the cock's food call as the red one turns; the hens' soft clucks now and then
    if (past(t1, t, T_ALERT + 0.35)) for (let i = 0; i < 4; i++) v.note(300 - i * 6, 0.07, { at: i * 0.13, vol: 0.011 * k, type: 'triangle', to: 250, attack: 0.008 });
    const cl = [2.6, 4.4, 7.9, 9.3, 11.8, 14.2, 16.9, 19.5];
    for (let j = 0; j < cl.length; j++) if (past(t1, t, cl[j])) { const f = 420 + (j % 3) * 40, n = 2 + (j % 2); for (let i = 0; i < n; i++) v.note(f - i * 12, 0.06, { at: i * 0.14, vol: 0.006 * k, type: 'triangle', to: f * 0.82, attack: 0.006 }); }
  },
});
